// Shared fail-closed helpers for the OTP/account gateway (Pages Functions).
//
// BLOCKED (real provider): no OTP sending provider, server secret, challenge
// store (KV/D1) or session store is configured for this static storefront,
// so these endpoints must never generate/verify a code, never authenticate
// anyone and never return customer/employee data. They exist only to replace
// the dead legacy Worker route (HTTP 530 Origin DNS error on /api/*) with a
// clean, explicit JSON contract the existing client already maps to its
// honest "provider not configured" state (client/src/lib/auth/authClient.ts:
// 501 -> PROVIDER_NOT_CONFIGURED / NOT_CONFIGURED, health !ok -> false).
//
// Safety invariants:
//   - The request body is never read, so mobile numbers / OTP codes sent by
//     a client are never logged, stored or echoed.
//   - No environment variable or secret is read; setting one later does NOT
//     silently enable auth. A real provider must replace these handlers in
//     a separately reviewed change (see docs/OTP-ACCOUNT-GATEWAY-FAIL-CLOSED.md).
//   - No cookie is ever set and no session is ever created.
//   - Responses are private/no-store and noindex, like /api/auth/me and
//     /api/admin/read.
//
// The leading underscore keeps this file from becoming a route itself.

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export function jsonResponse(status, body, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...HEADERS, ...extraHeaders },
  });
}

/** Returns a 405 response when the method is not allowed, otherwise null. */
export function methodNotAllowed(request, allowedMethod) {
  if (request.method === allowedMethod) return null;
  return jsonResponse(
    405,
    { status: "method_not_allowed", error: "method_not_allowed" },
    { Allow: allowedMethod }
  );
}

/** Clean 501 for an endpoint whose real provider is not configured. */
export function notConfigured(error) {
  return jsonResponse(501, {
    status: "not_configured",
    configured: false,
    error,
  });
}
