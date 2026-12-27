// POST /api/auth/otp/verify — fail-closed (no OTP provider configured).
// Never authenticates anyone and never sets a session cookie, whatever code
// is submitted. The client maps 501 to PROVIDER_NOT_CONFIGURED.
import { methodNotAllowed, notConfigured } from "../_fail-closed.js";

export function onRequest({ request }) {
  return methodNotAllowed(request, "POST") ?? notConfigured("otp_provider_not_configured");
}
