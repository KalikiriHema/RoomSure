import fs from "node:fs";
import path from "node:path";

export interface AuditEvent {
  timestamp: string;
  actorId: string;
  actorRole: string;
  action: string;
  resource: string;
  resourceId?: string;
  ip?: string;
  metadata?: Record<string, unknown>;
}

const AUDIT_LOG_FILE = path.join(process.cwd(), ".roomsure-audit.jsonl");

export function recordAuditLog(event: Omit<AuditEvent, "timestamp">): void {
  const entry: AuditEvent = {
    timestamp: new Date().toISOString(),
    ...event,
  };

  try {
    fs.appendFileSync(AUDIT_LOG_FILE, JSON.stringify(entry) + "\n", "utf8");
  } catch {
    console.info("[AUDIT]", JSON.stringify(entry));
  }
}
