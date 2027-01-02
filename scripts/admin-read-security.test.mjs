import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { handleAdminRead } from '../functions/admin/api/read.js';
if (!globalThis.crypto) globalThis.crypto = webcrypto;
const issuer = 'https://test-team.cloudflareaccess.com', aud = 'test-aud', mail = 'owner@example.test';
const enc = s => Buffer.from(JSON.stringify(s)).toString('base64url');
const keys = await crypto.subtle.generateKey(
  { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) },
  true, ['sign', 'verify']);
const jwk = { ...await crypto.subtle.exportKey('jwk', keys.publicKey), kid: 'key1' };
async function jwt(changes = {}) {
  const a = enc({ alg: 'RS256', kid: 'key1' });
  const b = enc({ iss: issuer, aud: [aud], email: mail, exp: Math.floor(Date.now() / 1000) + 3600, ...changes });
  const signed = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keys.privateKey, new TextEncoder().encode(a + '.' + b));
  return a + '.' + b + '.' + Buffer.from(signed).toString('base64url');
}
const ROWS = [
  { id: 'S1', full_name: 'المالك', access_email: mail, role: 'OWNER', status: 'ACTIVE', created_at: '2026-01-01T00:00:00Z' },
  { id: 'S2', full_name: 'كاشير', access_email: 'cashier@example.test', role: 'CASHIER', status: 'INVITED', created_at: '2026-01-02T00:00:00Z' },
];
const staffDb = (role = 'OWNER', status = 'ACTIVE') => ({
  prepare(sql) {
    return {
      bind() { return this; },
      async first() {
        assert.match(sql, /WHERE lower\(access_email\)/);
        return { full_name: 'المالك', role, status };
      },
      async all() {
        assert.match(sql, /FROM staff_accounts ORDER BY/);
        return { results: ROWS };
      },
    };
  },
});
const env = (role, status) => ({
  STAFF_DB: staffDb(role, status),
  ACCESS_TEAM_DOMAIN: issuer,
  ACCESS_AUD: aud,
});
const fetcher = async url => {
  assert.ok(String(url).endsWith('/cdn-cgi/access/certs'));
  return Response.json({ keys: [jwk] });
};
const req = (token, action = 'employees', method = 'GET') =>
  new Request(`https://omrantoys.store/admin/api/read?action=${action}`, {
    method,
    headers: { 'cf-access-jwt-assertion': token || '' },
  });

test('active owner reads real employee rows', async () => {
  const r = await handleAdminRead(req(await jwt()), env(), fetcher);
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.equal(body.status, 'live');
  assert.equal(body.employees.length, 2);
  assert.equal(body.employees[1].role, 'CASHIER');
  assert.equal(body.employees[0].mobile, null);
  assert.match(r.headers.get('cache-control'), /no-store/);
});

test('missing or forged JWT fails closed with 401', async () => {
  assert.equal((await handleAdminRead(req(''), env(), fetcher)).status, 401);
  const forged = await jwt({ email: 'attacker@example.test' });
  const tampered = forged.slice(0, -4) + 'AAAA';
  assert.equal((await handleAdminRead(req(tampered), env(), fetcher)).status, 401);
});

test('non-admin staff and inactive owner are forbidden', async () => {
  const token = await jwt();
  assert.equal((await handleAdminRead(req(token), env('CASHIER'), fetcher)).status, 403);
  assert.equal((await handleAdminRead(req(token), env('OWNER', 'INVITED'), fetcher)).status, 403);
});

test('unconfigured actions stay honest 501, unknown action 400, POST 405', async () => {
  const token = await jwt();
  for (const action of ['customers', 'inventory', 'audit_log']) {
    const r = await handleAdminRead(req(token, action), env(), fetcher);
    assert.equal(r.status, 501);
    assert.equal((await r.json()).status, 'not_configured');
  }
  assert.equal((await handleAdminRead(req(token, 'nope'), env(), fetcher)).status, 400);
  assert.equal((await handleAdminRead(req(token, 'employees', 'POST'), env(), fetcher)).status, 405);
});

test('missing bindings fail closed with 503', async () => {
  const r = await handleAdminRead(req(await jwt()), {}, fetcher);
  assert.equal(r.status, 503);
});
