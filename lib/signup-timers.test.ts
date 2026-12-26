import { describe, expect, it } from "vitest";
import { secondsUntil } from "./signup-timers";

describe("secondsUntil", () => {
  const now = Date.parse("2026-12-26T10:00:00.000Z");

  it("rounds up whole seconds", () => {
    expect(secondsUntil("2026-12-26T10:00:30.100Z", now)).toBe(31);
  });

  it("is 0 when passed, missing or unparsable", () => {
    expect(secondsUntil("2026-12-26T09:59:00.000Z", now)).toBe(0);
    expect(secondsUntil(undefined, now)).toBe(0);
    expect(secondsUntil("nope", now)).toBe(0);
  });
});
