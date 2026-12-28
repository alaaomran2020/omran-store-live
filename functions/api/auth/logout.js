// POST /api/auth/logout — fail-closed (no session service configured).
// There is no server session to revoke and no cookie was ever set by this
// gateway; 501 states that honestly instead of faking a successful logout
// of a session that cannot exist. The client ignores logout failures.
import { methodNotAllowed, notConfigured } from "./_fail-closed.js";

export function onRequest({ request }) {
  return methodNotAllowed(request, "POST") ?? notConfigured("session_service_not_configured");
}
