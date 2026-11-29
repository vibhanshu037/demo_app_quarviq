import fs from "node:fs";
import path from "node:path";
import pino from "pino";

// Standard structured logging (12-factor): JSON lines to stdout by default, level
// from LOG_LEVEL (dev defaults to debug, production to info), LOG_LEVEL=off silences
// everything, LOG_TARGET=file appends to LOG_FILE instead of the terminal.
const level = process.env.LOG_LEVEL
  ? (process.env.LOG_LEVEL === "off" ? "silent" : process.env.LOG_LEVEL)
  : (process.env.NODE_ENV === "production" ? "info" : "debug");

function destination() {
  if (process.env.LOG_LEVEL === "off") return pino.destination({ dest: 1, sync: true });
  if (process.env.LOG_TARGET === "file") {
    const file = process.env.LOG_FILE || "logs/app.log";
    fs.mkdirSync(path.dirname(file), { recursive: true });
    return pino.destination({ dest: file, sync: false, mkdir: true });
  }
  return pino.destination({ dest: 1, sync: false });
}

export const logger = pino({
  level,
  base: { service: "lead-preview" },
  // Defense in depth: even if a future call site logs one of these by accident,
  // pino replaces the value. Personal data must never reach logs or log files.
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie", "password", "passwordHash", "token", "phone", "email", "ip", "rawIp"],
    censor: "[redacted]",
  },
}, destination());

export function requestLog(request: Request, route: string) {
  const startedAt = Date.now();
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
  logger.debug({ event: "request.enter", requestId, route, method: request.method }, "Request entered");
  return {
    requestId,
    finish(status: number, fields: Record<string, unknown> = {}) {
      logger.info({ event: "request.exit", requestId, route, method: request.method, status, durationMs: Date.now() - startedAt, ...fields }, "Request completed");
    },
    fail(error: unknown, fields: Record<string, unknown> = {}) {
      logger.error({ event: "request.error", requestId, route, method: request.method, durationMs: Date.now() - startedAt, err: error, ...fields }, "Request failed");
    },
  };
}
