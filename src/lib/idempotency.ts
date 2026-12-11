interface IdempotencyRecord {
  status: number;
  body: unknown;
  expiresAt: number;
}

const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_ENTRIES = 5000;
const idempotencyStore = new Map<string, IdempotencyRecord>();

export function getIdempotentResponse(key: string): IdempotencyRecord | null {
  const record = idempotencyStore.get(key);
  if (!record) return null;
  if (record.expiresAt < Date.now()) {
    idempotencyStore.delete(key);
    return null;
  }
  return record;
}

export function saveIdempotentResponse(key: string, status: number, body: unknown): void {
  if (idempotencyStore.size >= MAX_ENTRIES) {
    const oldestKey = idempotencyStore.keys().next().value;
    if (oldestKey) idempotencyStore.delete(oldestKey);
  }
  idempotencyStore.set(key, {
    status,
    body,
    expiresAt: Date.now() + TTL_MS,
  });
}
