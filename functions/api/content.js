import { EDITABLE_IDS } from "../_lib/ids.js";
import { isAdmin, json } from "../_lib/auth.js";
import { sanitizeContent } from "../_lib/sanitize.js";

const readStored = async (env) => {
  if (!env.CONTENT) return {};
  return (await env.CONTENT.get("site-content", "json")) || {};
};

export async function onRequestGet({ env }) {
  return json(await readStored(env));
}

export async function onRequestPut({ request, env }) {
  if (!(await isAdmin(request, env))) {
    return json({ error: "Sign in as admin to save." }, 401);
  }
  if (!env.CONTENT) {
    return json({ error: "Content storage is not configured." }, 500);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Send the edited text as JSON." }, 400);
  }

  const clean = sanitizeContent(payload, EDITABLE_IDS);
  if (!clean) {
    return json({ error: "The edited text could not be saved." }, 400);
  }

  const next = { ...(await readStored(env)), ...clean };
  await env.CONTENT.put("site-content", JSON.stringify(next));
  return json({ ok: true, content: next });
}
