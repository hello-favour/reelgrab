type LogLevel = "debug" | "info" | "warn" | "error";
type LogValue = Record<string, unknown>;

const sensitiveKeys = /authorization|cookie|password|secret|token|api[-_]?key|client[-_]?secret/i;

export function redactSensitiveData(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redactSensitiveData);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, item]) => [key, sensitiveKeys.test(key) ? "[REDACTED]" : redactSensitiveData(item)]));
  }
  return value;
}

export class Logger {
  constructor(private readonly minimumLevel: LogLevel) {}

  log(level: LogLevel, event: string, fields: LogValue = {}): void {
    const weight: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };
    if (weight[level] < weight[this.minimumLevel]) return;
    const line = JSON.stringify({ timestamp: new Date().toISOString(), level, event, ...(redactSensitiveData(fields) as LogValue) });
    if (level === "error") console.error(line); else if (level === "warn") console.warn(line); else console.log(line);
  }

  info(event: string, fields?: LogValue): void { this.log("info", event, fields); }
  warn(event: string, fields?: LogValue): void { this.log("warn", event, fields); }
  error(event: string, fields?: LogValue): void { this.log("error", event, fields); }
}
