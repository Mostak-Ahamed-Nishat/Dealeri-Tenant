import { describe, expect, it } from "vitest";
import messagesEn from "../../messages/en/errors.json";
import messages from "../../messages/bn/errors.json";
import { ApiError, errorMessageKey, fieldIssues, parseApiError } from "./errors";

const envelope = (code: string, details?: unknown) => ({
  success: false,
  error: { code, messageKey: `errors.${code}`, details, requestId: "r1" },
});

describe("parseApiError", () => {
  it("reads code, status, details and request id from the D-028 envelope", () => {
    const err = parseApiError(400, envelope("AUTH_OTP_INVALID", { attemptsLeft: 2 }));
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ code: "AUTH_OTP_INVALID", status: 400, requestId: "r1" });
    expect(err.details.attemptsLeft).toBe(2);
  });

  it("exposes retryAfterSec, reason and currentStep", () => {
    expect(
      parseApiError(423, envelope("PAYMENT_SUBMISSION_LOCKED", { reason: "duplicate_lock", retryAfterSec: 90 })).details,
    ).toEqual({ reason: "duplicate_lock", retryAfterSec: 90 });
    expect(parseApiError(409, envelope("ONBOARDING_STEP_INVALID", { currentStep: "payment" })).details.currentStep).toBe(
      "payment",
    );
  });

  it("ignores details of the wrong type", () => {
    expect(parseApiError(400, envelope("X", { attemptsLeft: "3", reason: 5 })).details).toEqual({});
  });

  it("turns anything that is not the envelope into UNKNOWN", () => {
    for (const body of [undefined, "<html>502</html>", null, { error: "x" }, { success: false, error: { code: 5 } }]) {
      expect(parseApiError(502, body)).toMatchObject({ code: "UNKNOWN", status: 502 });
    }
  });
});

describe("errorMessageKey", () => {
  const key = (code: string, status: number, details?: unknown) =>
    errorMessageKey(parseApiError(status, envelope(code, details)));

  it("maps known codes to themselves and unknown ones to UNKNOWN", () => {
    expect(key("AUTH_OTP_LOCKED", 429)).toBe("AUTH_OTP_LOCKED");
    expect(key("SOMETHING_NEW", 400)).toBe("UNKNOWN");
  });

  it("refines by details.reason", () => {
    expect(key("AUTH_SIGNUP_EXPIRED", 410, { reason: "completed" })).toBe("AUTH_SIGNUP_COMPLETED");
    expect(key("AUTH_SIGNUP_EXPIRED", 410)).toBe("AUTH_SIGNUP_EXPIRED");
    expect(key("PAYMENT_SUBMISSION_LOCKED", 423, { reason: "duplicate_lock" })).toBe("PAYMENT_LOCKED_DUPLICATE");
    expect(key("PAYMENT_SUBMISSION_LOCKED", 423, { reason: "daily_cap" })).toBe("PAYMENT_LOCKED_CAP");
    expect(key("SERVICE_UNAVAILABLE", 503, { reason: "billing_mode_unavailable" })).toBe("BILLING_MODE_UNAVAILABLE");
  });

  it("every key it can return has a bn and an en message", () => {
    const keys = [
      key("AUTH_OTP_INVALID", 400),
      key("RATE_LIMITED", 429),
      key("PAYMENT_TRXID_DUPLICATE", 409),
      key("PAYMENT_SUBMISSION_LOCKED", 423),
      key("PAYMENT_SUBMISSION_LOCKED", 423, { reason: "lifetime_cap" }),
      key("AUTH_SIGNUP_EXPIRED", 410, { reason: "completed" }),
      key("SERVICE_UNAVAILABLE", 503, { reason: "billing_mode_unavailable" }),
      key("ZZZ", 400),
      errorMessageKey(new ApiError("NETWORK", 0)),
    ];
    for (const k of keys) {
      expect(messages).toHaveProperty(k);
      expect(messagesEn).toHaveProperty(k);
    }
    expect(Object.keys(messages).sort()).toEqual(Object.keys(messagesEn).sort());
  });
});

describe("fieldIssues", () => {
  it("maps VALIDATION_FAILED paths to rule ids, first rule wins", () => {
    const err = parseApiError(
      422,
      envelope("VALIDATION_FAILED", {
        errors: [
          { path: "password", rule: "password_common" },
          { path: "password", rule: "too_small" },
          { path: "address.district", rule: "district_not_in_division" },
        ],
      }),
    );
    expect(fieldIssues(err)).toEqual({ password: "password_common", "address.district": "district_not_in_division" });
  });

  it("is empty for other errors", () => {
    expect(fieldIssues(parseApiError(400, envelope("AUTH_OTP_INVALID")))).toEqual({});
    expect(fieldIssues(new Error("x"))).toEqual({});
  });
});
