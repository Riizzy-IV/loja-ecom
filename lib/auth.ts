// Sessão de admin via cookie assinado (HMAC). Compatível com o middleware (edge).
export const COOKIE = "admin_session";

async function hmac(data: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(process.env.AUTH_SECRET ?? "dev"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createToken() {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7;
  return `${exp}.${await hmac(String(exp))}`;
}

export async function verifyToken(token?: string) {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return (await hmac(exp)) === sig;
}
