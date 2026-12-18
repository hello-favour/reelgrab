import "dotenv/config";
import { z } from "zod";

const booleanFromString = z.enum(["true", "false"]).transform((value) => value === "true");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  TRUST_PROXY: booleanFromString.default(false),
  FRONTEND_ORIGINS: z.string().default("http://localhost:3000").transform((value, context) => {
    const origins = value.split(",").map((origin) => origin.trim()).filter(Boolean);
    if (origins.length === 0) {
      context.addIssue({ code: "custom", message: "Provide at least one FRONTEND_ORIGINS value." });
      return z.NEVER;
    }
    for (const origin of origins) {
      try {
        const url = new URL(origin);
        if (!/^https?:$/.test(url.protocol) || url.pathname !== "/" || url.search || url.hash) {
          throw new Error("invalid origin");
        }
      } catch {
        context.addIssue({ code: "custom", message: `Invalid FRONTEND_ORIGINS entry: ${origin}` });
        return z.NEVER;
      }
    }
    return origins;
  }),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).max(3_600_000).default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(10_000).default(60),
  MAX_JSON_BODY: z.string().regex(/^\d+(kb|mb|b)$/i, "Use a byte value such as 16kb or 1mb.").default("16kb"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type Environment = z.output<typeof envSchema>;

export function loadEnvironment(values: NodeJS.ProcessEnv = process.env): Environment {
  const result = envSchema.safeParse(values);
  if (!result.success) {
    const messages = result.error.issues.map((issue) => `${issue.path.join(".") || "environment"}: ${issue.message}`);
    throw new Error(`Invalid environment configuration: ${messages.join("; ")}`);
  }
  return result.data;
}
