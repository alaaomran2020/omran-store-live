// POST /api/auth/otp/request — fail-closed (no OTP provider configured).
// Never generates or sends a code and never returns a challenge_id; the
// client maps 501 to PROVIDER_NOT_CONFIGURED and shows its honest state.
// Real activation needs a sending provider + server secret + challenge/rate
// store implementing shared/otp.ts policy (TTL, attempts, rate limits).
import { methodNotAllowed, notConfigured } from "../_fail-closed.js";

export function onRequest({ request }) {
  return methodNotAllowed(request, "POST") ?? notConfigured("otp_provider_not_configured");
}
