import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Express, Request, Response } from "express";
import { ADMIN_LOGIN_ID } from "../shared/adminLogin";

const COOKIE = "automajorel_admin_session";
const USERNAME = ADMIN_LOGIN_ID;
// Never fall back to a credential embedded in source code; configure this as a private server secret.
const configuredPassword = () => process.env.ADMIN_PASSWORD || "";
const secret = () => process.env.ADMIN_SESSION_SECRET || createHash("sha256").update(configuredPassword()).digest("hex");

function hash(value: string) { return createHash("sha256").update(value).digest("hex"); }
function signature(value: string) { return createHmac("sha256", secret()).update(value).digest("base64url"); }
function tokenFor(now = Date.now()) {
  const payload = `${USERNAME}.${now}.${now + 8 * 60 * 60 * 1000}`;
  return `${payload}.${signature(payload)}`;
}
export function isDirectAdminRequest(req: Request) {
  const raw = req.headers.cookie?.split(";").map(v => v.trim()).find(v => v.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!raw) return false;
  const [username, issued, expires, provided] = raw.split(".");
  if (username !== USERNAME || !issued || !expires || !provided || Number(expires) < Date.now()) return false;
  const payload = `${username}.${issued}.${expires}`;
  const expected = signature(payload);
  try { return timingSafeEqual(Buffer.from(provided), Buffer.from(expected)); } catch { return false; }
}
export function setAdminCookie(res: Response) {
  res.setHeader("Set-Cookie", `${COOKIE}=${tokenFor()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
}
export function clearAdminCookie(res: Response) {
  res.setHeader("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`);
}
export function attachAdminAuthRoutes(app: Express) {
  app.post("/api/admin/login", (req, res) => {
    const username = typeof req.body?.username === "string" ? req.body.username.trim().toLowerCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const adminPassword = configuredPassword();
    if (!adminPassword || username !== USERNAME || hash(password) !== hash(adminPassword)) return res.status(401).json({ error: "Identifiant ou mot de passe incorrect." });
    setAdminCookie(res);
    return res.status(200).json({ ok: true, username: "AutoMajorel" });
  });
  app.post("/api/admin/logout", (_req, res) => { clearAdminCookie(res); return res.status(200).json({ ok: true }); });
  app.get("/api/admin/session", (req, res) => res.status(200).json({ authenticated: isDirectAdminRequest(req) }));
}
