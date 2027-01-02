import { createSessionCookie, json, passwordsMatch } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return json({ error: "Admin login is not configured." }, 500);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Enter the admin password." }, 400);
  }

  if (!passwordsMatch(payload?.password, env.ADMIN_PASSWORD)) {
    return json({ error: "That password did not match." }, 401);
  }

  return json(
    { ok: true },
    200,
    { "Set-Cookie": await createSessionCookie(request, env) }
  );
}
