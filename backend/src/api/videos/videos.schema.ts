import { z } from "zod";

export const resolveVideoSchema = z.object({
  url: z.string().trim().min(1, "A video URL is required.").max(2_048, "URL is too long."),
}).strict();
