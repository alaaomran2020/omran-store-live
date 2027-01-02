// Trusted same-origin admin read gateway (real data, fail-closed).
//
// Served under /admin* so Cloudflare Access ("Omran Store Admin") gates it at
// the edge and injects the Access JWT; this function additionally verifies
// the JWT signature server-side (same verifier as product-intake) and checks
// the caller against the real staff directory (STAFF_DB.staff_accounts).
// Only ACTIVE OWNER/ADMIN staff may read employee records (they contain
// access emails). Customers/inventory/audit have no real source yet, so
// those actions stay an explicit 501 the admin UI maps to its honest
// "not_configured" empty state — never invented rows.
// The public /api/admin/read stub remains 501 with no data.
import { verifyAccessJWT } from "./product-intake.js";

const reply = (status, data) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "private, no-store, max-age=0",
      "x-content-type-options": "nosniff",
      "x-robots-tag": "noindex, nofollow",
    },
  });
const fail = (status, code) => reply(status, { status: "error", error: code });

const READ_ROLES = ["OWNER", "ADMIN"];
const UNCONFIGURED_ACTIONS = ["customers", "inventory", "audit_log"];

async function actor(env, email) {
  const row = await env.STAFF_DB.prepare(
    "SELECT full_name, role, status FROM staff_accounts WHERE lower(access_email) = ?"
  )
    .bind(email)
    .first();
  if (!row || row.status !== "ACTIVE" || !READ_ROLES.includes(row.role)) return null;
  return row;
}

export async function handleAdminRead(request, env, fetcher = fetch) {
  if (request.method !== "GET") return fail(405, "method_not_allowed");
  if (!env?.STAFF_DB || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
    return fail(503, "not_configured");
  }
  const identity = await verifyAccessJWT(request, env, fetcher);
  if (!identity) return fail(401, "unauthenticated");
  let caller;
  try {
    caller = await actor(env, identity.email);
  } catch {
    return fail(503, "staff_directory_unavailable");
  }
  if (!caller) return fail(403, "forbidden");

  const action = new URL(request.url).searchParams.get("action") || "";
  if (UNCONFIGURED_ACTIONS.includes(action)) {
    return reply(501, { status: "not_configured", error: "admin_read_not_configured" });
  }
  if (action !== "employees") return fail(400, "unknown_action");

  try {
    const { results } = await env.STAFF_DB.prepare(
      "SELECT id, full_name, access_email, role, status, created_at " +
        "FROM staff_accounts ORDER BY created_at ASC LIMIT 500"
    ).all();
    const employees = (results || []).map(row => ({
      employee_id: row.id,
      full_name: row.full_name,
      mobile: null,
      access_email: row.access_email ?? null,
      role: row.role,
      status: row.status,
      mobile_verified_at: null,
      last_login_at: null,
      created_at: row.created_at,
    }));
    return reply(200, { status: "live", employees });
  } catch {
    return fail(503, "staff_directory_unavailable");
  }
}

export function onRequest(context) {
  return handleAdminRead(context.request, context.env);
}
