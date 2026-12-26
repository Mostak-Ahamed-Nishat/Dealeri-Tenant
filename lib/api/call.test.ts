import { describe, expect, it, vi } from "vitest";
import { retryOnNetworkError, unwrap } from "./call";
import { ApiError } from "./errors";

const res = (status: number) => new Response(null, { status });

describe("unwrap", () => {
  it("removes the { success, data } envelope", async () => {
    const data = { success: true, data: { a: 1 } } as never;
    await expect(unwrap(Promise.resolve({ data, response: res(200) }))).resolves.toEqual({ a: 1 });
  });

  it("throws the typed error of a failed response", async () => {
    const error = { success: false, error: { code: "PLAN_NOT_AVAILABLE", messageKey: "k", requestId: "r" } };
    await expect(unwrap(Promise.resolve({ error, response: res(409) }))).rejects.toMatchObject({
      code: "PLAN_NOT_AVAILABLE",
      status: 409,
    });
  });

  it("turns a thrown fetch failure into NETWORK", async () => {
    await expect(unwrap(Promise.reject(new TypeError("Failed to fetch")))).rejects.toMatchObject({
      code: "NETWORK",
      status: 0,
    });
  });
});

describe("retryOnNetworkError", () => {
  it("retries once after NETWORK", async () => {
    const fn = vi.fn().mockRejectedValueOnce(new ApiError("NETWORK", 0)).mockResolvedValueOnce("ok");
    await expect(retryOnNetworkError(fn)).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("does not retry a server answer", async () => {
    const fn = vi.fn().mockRejectedValue(new ApiError("CAPTCHA_FAILED", 400));
    await expect(retryOnNetworkError(fn)).rejects.toMatchObject({ code: "CAPTCHA_FAILED" });
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
