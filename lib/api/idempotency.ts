// One Idempotency-Key per logical attempt (contracts/tenant-api.md "Idempotency contract"):
//  - the same body again (automatic or manual retry) reuses the key, so the server replays instead of duplicating;
//  - a different body gets a fresh key (same key + different body would fail with IDEMPOTENCY_KEY_REUSED);
//  - after a success the key is dropped, so the next real action starts clean.

export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

export class IdempotencyAttempt {
  private last: { fingerprint: string; key: string } | null = null;

  keyFor(body: unknown): string {
    const fingerprint = JSON.stringify(body);
    if (this.last?.fingerprint === fingerprint) return this.last.key;
    this.last = { fingerprint, key: newIdempotencyKey() };
    return this.last.key;
  }

  clear(): void {
    this.last = null;
  }
}
