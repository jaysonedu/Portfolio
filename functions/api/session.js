import { isAdmin, json } from "../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  return json({
    available: Boolean(env.CONTENT && env.ADMIN_PASSWORD && env.SESSION_SECRET),
    admin: await isAdmin(request, env),
  });
}
