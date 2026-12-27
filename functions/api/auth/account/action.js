// POST /api/auth/account/action — fail-closed (no account gateway).
// Customer profile/address writes need an authenticated session first;
// without one this never accepts, stores or echoes any account data.
// The client maps 501 to NOT_CONFIGURED.
import { methodNotAllowed, notConfigured } from "../_fail-closed.js";

export function onRequest({ request }) {
  return methodNotAllowed(request, "POST") ?? notConfigured("account_gateway_not_configured");
}
