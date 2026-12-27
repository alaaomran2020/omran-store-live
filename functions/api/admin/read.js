// Trusted same-origin admin read gateway (fail-closed).
// No authenticated upstream is configured on this static storefront, so this
// endpoint never returns employee/customer/inventory data. It replaces the
// dead Worker route (HTTP 530) with an explicit 501 the admin UI already
// maps to its honest "not_configured" empty state. Wire a real authenticated
// upstream here (server-side secret + session check) before returning data.
export function onRequest() {
  return new Response(
    JSON.stringify({ status: "not_configured", error: "admin_read_not_configured" }),
    {
      status: 501,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "private, no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  );
}
