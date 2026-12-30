import { buildLogoutCookieHeader, jsonResponse } from '../_auth.js';

export async function onRequestPost(context) {
  return jsonResponse(
    { ok: true },
    200,
    { 'Set-Cookie': buildLogoutCookieHeader(context.request) }
  );
}
