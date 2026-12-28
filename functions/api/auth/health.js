// GET /api/auth/health — honest provider probe for the admin settings page.
// 503 + configured:false until a real OTP provider is wired server-side;
// isAuthProviderConfigured() already treats any non-OK response as false.
import { jsonResponse, methodNotAllowed } from "./_fail-closed.js";

export function onRequest({ request }) {
  return (
    methodNotAllowed(request, "GET") ??
    jsonResponse(503, {
      status: "not_configured",
      configured: false,
      error: "otp_provider_not_configured",
    })
  );
}
