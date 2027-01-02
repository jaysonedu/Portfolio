const COOKIE = "portfolio_admin";
const encoder = new TextEncoder();

const toHex = (buffer) =>
  [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

const hmac = async (secret, value) => {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
};

const safeEqual = (left, right) => {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i += 1) {
    mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return mismatch === 0;
};

const readCookie = (request, name) => {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
};

export const passwordsMatch = (given, expected) => {
  if (!given || !expected) return false;
  return safeEqual(String(given), String(expected));
};

export const createSessionCookie = async (request, env) => {
  const expires = Date.now() + 1000 * 60 * 60 * 24 * 14;
  const payload = String(expires);
  const signature = await hmac(env.SESSION_SECRET, payload);
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${payload}.${signature}; HttpOnly; SameSite=Strict; Path=/; Max-Age=1209600${secure}`;
};

export const clearSessionCookie = (request) => {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`;
};

export const isAdmin = async (request, env) => {
  if (!env.SESSION_SECRET) return false;
  const cookie = readCookie(request, COOKIE);
  const [payload, signature] = cookie.split(".");
  if (!payload || !signature) return false;
  if (Number(payload) < Date.now()) return false;
  const expected = await hmac(env.SESSION_SECRET, payload);
  return safeEqual(signature, expected);
};

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
