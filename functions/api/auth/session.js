// GET /api/auth/session — fail-closed session probe.
// No server session exists on this static storefront, so every visitor is
// explicitly signed out (401 JSON, CustomerSessionResult shape) instead of
// the dead legacy Worker route's HTTP 530.
import { jsonResponse, methodNotAllowed } from "./_fail-closed.js";

export function onRequest({ request }) {
  return (
    methodNotAllowed(request, "GET") ??
    jsonResponse(401, { authenticated: false, customer: null })
  );
}
