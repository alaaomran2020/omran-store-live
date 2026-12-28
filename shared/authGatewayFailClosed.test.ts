import { describe, expect, it } from "vitest";
// @ts-expect-error Pages Functions are plain JS without type declarations.
import { onRequest as otpRequest } from "../functions/api/auth/otp/request.js";
// @ts-expect-error Pages Functions are plain JS without type declarations.
import { onRequest as otpVerify } from "../functions/api/auth/otp/verify.js";
// @ts-expect-error Pages Functions are plain JS without type declarations.
import { onRequest as session } from "../functions/api/auth/session.js";
// @ts-expect-error Pages Functions are plain JS without type declarations.
import { onRequest as logout } from "../functions/api/auth/logout.js";
// @ts-expect-error Pages Functions are plain JS without type declarations.
import { onRequest as accountAction } from "../functions/api/auth/account/action.js";
// @ts-expect-error Pages Functions are plain JS without type declarations.
import { onRequest as health } from "../functions/api/auth/health.js";

/**
 * Fail-closed OTP/account gateway contract.
 *
 * No real OTP provider/secret/store is configured, so every endpoint must
 * answer clean JSON (501/503/401) — never the dead legacy Worker's 530,
 * never a challenge, never an authenticated session, never account data,
 * and never echo the mobile/code from the request body.
 * Rate-limit/expiry/attempt policy itself lives in shared/otp.ts and is
 * covered by shared/otp.test.ts; it only becomes enforceable once a real
 * provider + challenge store replace these handlers.
 */

type Handler = (ctx: { request: Request }) => Response;

function call(handler: Handler, method: string, path: string, body?: unknown): Response {
  return handler({
    request: new Request(`https://omrantoys.store${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  });
}

async function expectCleanJson(response: Response, status: number) {
  expect(response.status).toBe(status);
  expect(response.status).not.toBe(530);
  expect(response.headers.get("content-type")).toContain("application/json");
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.headers.get("x-robots-tag")).toContain("noindex");
  expect(response.headers.get("set-cookie")).toBeNull();
  return response.json();
}

describe("OTP endpoints fail closed without a provider", () => {
  it("POST /api/auth/otp/request -> 501, no challenge issued, mobile not echoed", async () => {
    const body = await expectCleanJson(
      call(otpRequest, "POST", "/api/auth/otp/request", { domain: "CUSTOMER", mobile: "+201012345678" }),
      501
    );
    expect(body).toEqual({
      status: "not_configured",
      configured: false,
      error: "otp_provider_not_configured",
    });
    expect(JSON.stringify(body)).not.toContain("201012345678");
    expect(body.challenge_id).toBeUndefined();
  });

  it("POST /api/auth/otp/verify -> 501, never authenticates, code not echoed", async () => {
    const body = await expectCleanJson(
      call(otpVerify, "POST", "/api/auth/otp/verify", {
        domain: "CUSTOMER",
        challenge_id: "anything",
        code: "123456",
      }),
      501
    );
    expect(body.error).toBe("otp_provider_not_configured");
    expect(body.authenticated).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain("123456");
  });

  it("rejects wrong methods with 405 + Allow", async () => {
    const get = call(otpRequest, "GET", "/api/auth/otp/request");
    await expectCleanJson(get, 405);
    expect(get.headers.get("allow")).toBe("POST");
    const put = call(otpVerify, "PUT", "/api/auth/otp/verify", {});
    await expectCleanJson(put, 405);
    expect(put.headers.get("allow")).toBe("POST");
  });
});

describe("session/account endpoints fail closed", () => {
  it("GET /api/auth/session -> 401 signed-out shape", async () => {
    const body = await expectCleanJson(
      call(session, "GET", "/api/auth/session?domain=CUSTOMER"),
      401
    );
    expect(body).toEqual({ authenticated: false, customer: null });
  });

  it("POST /api/auth/logout -> 501 (no session service to revoke)", async () => {
    const body = await expectCleanJson(
      call(logout, "POST", "/api/auth/logout", { domain: "CUSTOMER" }),
      501
    );
    expect(body.error).toBe("session_service_not_configured");
  });

  it("POST /api/auth/account/action -> 501, payload never echoed or accepted", async () => {
    const body = await expectCleanJson(
      call(accountAction, "POST", "/api/auth/account/action", {
        action: "update_profile",
        payload: { name: "Secret Name", phone: "+201012345678" },
      }),
      501
    );
    expect(body.error).toBe("account_gateway_not_configured");
    expect(JSON.stringify(body)).not.toContain("Secret Name");
    expect(JSON.stringify(body)).not.toContain("201012345678");
  });

  it("GET /api/auth/health -> 503 configured:false", async () => {
    const body = await expectCleanJson(call(health, "GET", "/api/auth/health"), 503);
    expect(body).toEqual({
      status: "not_configured",
      configured: false,
      error: "otp_provider_not_configured",
    });
  });

  it("rejects wrong methods on session/health/logout/action", async () => {
    for (const [handler, method, path, allow] of [
      [session, "POST", "/api/auth/session", "GET"],
      [health, "POST", "/api/auth/health", "GET"],
      [logout, "GET", "/api/auth/logout", "POST"],
      [accountAction, "GET", "/api/auth/account/action", "POST"],
    ] as const) {
      const response = call(handler as Handler, method, path, method === "POST" ? {} : undefined);
      await expectCleanJson(response, 405);
      expect(response.headers.get("allow")).toBe(allow);
    }
  });
});
