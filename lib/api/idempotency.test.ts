import { describe, expect, it } from "vitest";
import { IdempotencyAttempt, newIdempotencyKey } from "./idempotency";

describe("IdempotencyAttempt", () => {
  const body = { planId: "p1", billingPeriod: "monthly" };

  it("creates UUID keys", () => {
    expect(newIdempotencyKey()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("reuses the key for a retry of the same body", () => {
    const attempt = new IdempotencyAttempt();
    expect(attempt.keyFor(body)).toBe(attempt.keyFor({ ...body }));
  });

  it("uses a fresh key when the body changes (same key + other body would be IDEMPOTENCY_KEY_REUSED)", () => {
    const attempt = new IdempotencyAttempt();
    const first = attempt.keyFor(body);
    expect(attempt.keyFor({ ...body, billingPeriod: "yearly" })).not.toBe(first);
  });

  it("starts clean after a success", () => {
    const attempt = new IdempotencyAttempt();
    const first = attempt.keyFor(body);
    attempt.clear();
    expect(attempt.keyFor(body)).not.toBe(first);
  });

  it("keeps separate attempts independent", () => {
    expect(new IdempotencyAttempt().keyFor(body)).not.toBe(new IdempotencyAttempt().keyFor(body));
  });
});
