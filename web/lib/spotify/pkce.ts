import crypto from "crypto";

function base64url(buf: Buffer) {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function randomString(bytes = 32) {
  return base64url(crypto.randomBytes(bytes));
}

export function codeChallenge(verifier: string) {
  return base64url(crypto.createHash("sha256").update(verifier).digest());
}

export function sign(value: string) {
  const secret = process.env.APP_SECRET || "platter-dev-secret-change-me";
  const sig = base64url(crypto.createHmac("sha256", secret).update(value).digest());
  return `${value}.${sig}`;
}

export function verify(signed: string | undefined) {
  if (!signed) return null;
  const i = signed.lastIndexOf(".");
  if (i < 0) return null;
  const value = signed.slice(0, i);
  return sign(value) === signed ? value : null;
}