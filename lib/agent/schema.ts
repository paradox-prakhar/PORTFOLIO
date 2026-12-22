import { site } from "@/data/site-config";
import { z } from "zod";
export const requestSchema = z
  .object({
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().min(1).max(500),
        }),
      )
      .min(1)
      .max(10),
  })
  .refine((v) => v.messages.at(-1)?.role === "user");
export const chunkSchema = z.object({
  delta: z.string().max(8192),
  reset: z.boolean().optional(),
});
export const failure =
  "My circuits hiccuped — email Prakhar instead at " + site.email + ".";
