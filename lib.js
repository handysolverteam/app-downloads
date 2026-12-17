import { config } from "./config.js";

export const demo = !config.supabaseUrl || !config.supabaseKey;

const FIELDS = ["name", "description", "version", "windows_url", "mac_arm_url", "mac_intel_url", "linux_deb_url", "linux_appimage_url", "instructions", "published", "sort_order"];
export const URL_FIELDS = ["windows_url", "mac_arm_url", "mac_intel_url", "linux_deb_url", "linux_appimage_url"];

/* ---------- helpers ---------- */
export const $ = (sel, root = document) => root.querySelector(sel);
export function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? "" : v);
  }
  kids.flat().forEach((c) => c != null && n.append(c));
  return n;
}
/** Only https links are ever used as a link target. */
export const safeUrl = (u) => (typeof u === "string" && /^https:\/\/[^\s]+$/.test(u) ? u : null);

export function detectOS() {
  const p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  const ua = navigator.userAgent || "";
  if (/win/i.test(p) || /Windows/.test(ua)) return "windows";
  if (/mac/i.test(p) || /Macintosh/.test(ua)) return "mac";
  if (/Android|iPhone|iPad/.test(ua)) return "other";
  if (/linux|x11/i.test(p) || /Linux|X11/.test(ua)) return "linux";
  return "other";
}

/* ---------- data: real (Supabase) ---------- */
let sbPromise = null;
function sb() {
  if (!sbPromise) {
    sbPromise = import("https://esm.sh/@supabase/supabase-js@2").then((m) =>
      m.createClient(config.supabaseUrl, config.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true } }),
    );
  }
  return sbPromise;
}
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

/* ---------- data: demo (this browser only) ---------- */
const DEMO_KEY = "app-downloads-demo";
const demoSeed = () => [{
  id: "demo-1", name: "Clockwork", description: "Time and screenshot tracking that keeps working offline and syncs when your internet is back.",
  version: "0.1.0", windows_url: "https://example.com/Clockwork-0.1.0-win-x64.exe", mac_arm_url: "https://example.com/Clockwork-0.1.0-mac-arm64.dmg",
  mac_intel_url: "https://example.com/Clockwork-0.1.0-mac-x64.dmg", linux_deb_url: "https://example.com/Clockwork-0.1.0-linux-amd64.deb",
  linux_appimage_url: null, instructions: "Run the installer and sign in with your Clockwork account.\nOn Windows, if you see \"Windows protected your PC\", click More info, then Run anyway.",
  published: true, sort_order: 10, app_key: "clockwork", force_update: false,
}];
const demoLoad = () => { try { return JSON.parse(localStorage.getItem(DEMO_KEY)) || demoSeed(); } catch { return demoSeed(); } };
const demoSave = (list) => localStorage.setItem(DEMO_KEY, JSON.stringify(list));


/* ---------- password reset ---------- */
/** True when this page was opened from the link in a password-reset email. */
export const recoveryAtLoad = /type=recovery/.test(location.hash);
/** An error passed back by Supabase in the address (for example an expired reset link). */
export const authErrorAtLoad = (() => { const m = location.hash.match(/error_description=([^&]+)/); return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : null; })();
export const clearHash = () => history.replaceState(null, "", location.pathname + location.search);

/**
 * Asks Supabase to email a reset link. Supabase only sends it when the email belongs to an existing user,
 * and it never says whether it does, so the screen shows the same message either way.
 */
export async function sendReset(email) {
  if (demo) return;
  const { error } = await (await sb()).auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/admin" });
  if (error && /rate|limit|seconds|too many/i.test(error.message)) throw new Error("Too many requests. Please wait a few minutes and try again.");
}
export async function setNewPassword(password) {
  if (demo) return;
  const { error } = await (await sb()).auth.updateUser({ password });
  if (error) throw new Error(error.message);
}

/* ---------- API used by the screens ---------- */
const byOrder = (a, b) => (a.sort_order ?? 100) - (b.sort_order ?? 100) || String(a.name).localeCompare(String(b.name));

/** Public screen: published apps only (the database enforces it for visitors). */
export async function listApps() {
  if (demo) return demoLoad().filter((a) => a.published).sort(byOrder);
  return must(await (await sb()).from("apps").select("*").eq("published", true).order("sort_order").order("name"));
}
/** Admin screen: everything. */
export async function listAllApps() {
  if (demo) return demoLoad().sort(byOrder);
  return must(await (await sb()).from("apps").select("*").order("sort_order").order("name"));
}

export async function currentAdmin() {
  if (demo) return localStorage.getItem(DEMO_KEY + "-in") ? { email: "demo (not a real login)" } : null;
  const c = await sb();
  const { data } = await c.auth.getSession();
  const user = data.session && data.session.user;
  if (!user) return null;
  const row = must(await c.from("admins").select("user_id").eq("user_id", user.id).maybeSingle());
  return row ? { email: user.email } : { email: user.email, notAdmin: true };
}
export async function signIn(email, password) {
  if (demo) { localStorage.setItem(DEMO_KEY + "-in", "1"); return; }
  const { error } = await (await sb()).auth.signInWithPassword({ email, password });
  if (error) throw new Error("Wrong email or password.");
}
export async function signOut() {
  if (demo) { localStorage.removeItem(DEMO_KEY + "-in"); return; }
  await (await sb()).auth.signOut();
}

function clean(app) {
  const out = {};
  for (const k of FIELDS) out[k] = app[k];
  out.name = String(out.name || "").trim();
  out.description = String(out.description || "").trim();
  out.version = String(out.version || "").trim();
  out.instructions = String(out.instructions || "").trim();
  out.sort_order = Number.isFinite(+out.sort_order) ? Math.round(+out.sort_order) : 100;
  out.published = !!out.published;
  for (const k of URL_FIELDS) {
    const v = String(out[k] || "").trim();
    if (v && !safeUrl(v)) throw new Error("Links must start with https://");
    out[k] = v || null;
  }
  // Only sent when the form showed the switch, so saving still works before sql/force-update.sql has been run.
  if (app.force_update !== undefined) out.force_update = !!app.force_update;
  if (!out.name) throw new Error("Give the app a name.");
  return out;
}
export async function saveApp(app) {
  const row = clean(app);
  if (demo) {
    const list = demoLoad();
    if (app.id) { const i = list.findIndex((a) => a.id === app.id); if (i >= 0) list[i] = { ...list[i], ...row }; }
    else list.push({ id: "demo-" + Date.now(), ...row });
    demoSave(list); return;
  }
  const c = await sb();
  const stamped = { ...row, updated_at: new Date().toISOString() };
  if (app.id) must(await c.from("apps").update(stamped).eq("id", app.id));
  else must(await c.from("apps").insert(stamped));
}
export async function deleteApp(id) {
  if (demo) { demoSave(demoLoad().filter((a) => a.id !== id)); return; }
  must(await (await sb()).from("apps").delete().eq("id", id));
}
