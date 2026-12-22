import { createGateway } from "@ai-sdk/gateway";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { requestSchema, chunkSchema, failure } from "@/lib/agent/schema";
import { allowed } from "@/lib/agent/limit";
import { knowledge, answer, systemPrompt } from "@/lib/agent/knowledge";

const encoder = new TextEncoder();
function encode(delta: string, reset = false) {
  return encoder.encode(
    JSON.stringify(chunkSchema.parse({ delta, reset })) + "\n",
  );
}
const headers = {
  "Content-Type": "application/x-ndjson; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};
export async function POST(req: Request) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 32768
  )
    return new Response(null, { status: 400 });
  const body = requestSchema.safeParse(await req.json().catch(() => null));
  if (!body.success)
    return new Response(
      encode("Please keep your question under 500 characters."),
      { status: 400, headers },
    );
  const ip = (
    req.headers.get("x-vercel-forwarded-for") ??
    req.headers.get("x-forwarded-for") ??
    "local"
  )
    .split(",")[0]
    .trim();
  if (!allowed(ip))
    return new Response(
      encode("Slow down! Try again in an hour or email Prakhar directly."),
      { status: 429, headers },
    );
  const { messages } = body.data;
  const {
    AI_MODEL: model,
    AI_API_KEY: apiKey,
    AI_BASE_URL: baseURL,
  } = process.env;
  let cancelled = false;
  return new Response(
    new ReadableStream<Uint8Array>({
      cancel() {
        cancelled = true;
      },
      async start(controller) {
        try {
          const facts = await knowledge();
          const canned = answer(
            messages[messages.length - 1].content,
            facts,
            !apiKey || !model,
          );
          if (canned) {
            await new Promise((resolve) => setTimeout(resolve, 320));
            for (const part of canned.match(/.{1,8}/gs) ?? []) {
              if (cancelled || req.signal.aborted) return;
              controller.enqueue(encode(part));
              await new Promise((resolve) => setTimeout(resolve, 32));
            }
          } else if (apiKey && model) {
            const provider = baseURL
              ? createOpenAI({ apiKey, baseURL }).chat(model)
              : createGateway({ apiKey })(model);
            const result = streamText({
              model: provider,
              messages,
              system: systemPrompt(facts),
              maxOutputTokens: 300,
              maxRetries: 0,
              abortSignal: AbortSignal.any([
                req.signal,
                AbortSignal.timeout(30000),
              ]),
              onError: () => console.error("TENZ provider failed"),
            });
            let received = false;
            for await (const part of result.fullStream) {
              if (cancelled || req.signal.aborted) return;
              if (part.type === "error" || part.type === "abort")
                throw Error("Provider unavailable");
              if (part.type === "text-delta") {
                controller.enqueue(encode(part.text));
                received = true;
              }
            }
            if (!received) throw Error("Empty reply");
          }
        } catch {
          console.error("TENZ could not finish a reply");
          if (!cancelled) controller.enqueue(encode(failure, true));
        } finally {
          if (!cancelled) controller.close();
        }
      },
    }),
    { headers },
  );
}
