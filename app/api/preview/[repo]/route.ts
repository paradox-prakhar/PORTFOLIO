import { getPortfolio } from "@/lib/github";
import { site } from "@/data/site-config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { z } from "zod";

export const revalidate = 3600;
export const dynamic = "force-static";
const send = (bytes: Buffer) =>
  new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ repo: string }> },
) {
  const { repo } = await params;
  const project = (await getPortfolio()).projects.find((p) => p.repo === repo);
  if (!project) return new Response(null, { status: 404 });
  try {
    return send(
      await readFile(path.join(process.cwd(), "public", project.image)),
    );
  } catch {
    /* Try public preview services. */
  }
  const sources = [
    "https://opengraph.githubassets.com/1/" + site.handle + "/" + repo,
  ];
  if (project.live)
    sources.unshift("https://image.thum.io/get/width/960/" + project.live);
  for (const src of sources) {
    try {
      const res = await fetch(src, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) continue;
      z.string()
        .regex(/^image\/(png|jpeg|webp|gif)/i)
        .parse(res.headers.get("content-type"));
      const bytes = z
        .instanceof(ArrayBuffer)
        .refine((v) => v.byteLength > 500 && v.byteLength < 6000000)
        .parse(await res.arrayBuffer());
      return send(
        await sharp(bytes, { limitInputPixels: 16000000 })
          .resize({ width: 1200, withoutEnlargement: true })
          .webp({ quality: 86 })
          .toBuffer(),
      );
    } catch {
      /* Keep the next source available even when offline. */
    }
  }
  const art =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="580"><rect width="100%" height="100%" fill="#0a0a0a"/><g transform="rotate(-4 550 290)"><rect x="60" y="192" width="980" height="200" fill="#ffd02f"/><text x="550" y="330" text-anchor="middle" font-size="105" font-weight="bold" font-family="sans-serif">' +
    repo +
    "</text></g></svg>";
  return send(await sharp(Buffer.from(art)).webp().toBuffer());
}
