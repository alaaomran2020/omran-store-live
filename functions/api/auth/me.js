// Same-origin session probe (fail-closed).
// There is no server session on this static storefront; return an explicit
// 401 JSON instead of the dead Worker route's HTTP 530 so clients can treat
// the visitor as signed out without an infrastructure error.
export function onRequest() {
  return new Response(
    JSON.stringify({ authenticated: false, user: null }),
    {
      status: 401,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "private, no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  );
}
