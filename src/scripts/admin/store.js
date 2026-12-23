// Data layer. Uses Supabase when keys are set, otherwise a demo mode that keeps data only in this browser.
import { DEFAULT_RATES } from "./price.js";
const U = import.meta.env.PUBLIC_SUPABASE_URL, K = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
export const DEMO = !U || !K;
const SKEY = "mtt-session";
const mem = {};
const read = (s, k, d) => { try { return JSON.parse(window[s].getItem(k)) ?? d; } catch { return mem[k] ?? d; } };
const write = (s, k, v) => { mem[k] = v; try { window[s].setItem(k, JSON.stringify(v)); } catch {} };
const drop = (s, k) => { delete mem[k]; try { window[s].removeItem(k); } catch {} };

let session = read("sessionStorage", SKEY, null);
export const user = () => session && { email: session.email, role: session.role };
export function logout() { session = null; drop("sessionStorage", SKEY); }

async function auth(grant, body) {
  const r = await fetch(`${U}/auth/v1/token?grant_type=${grant}`, { method: "POST", headers: { apikey: K, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) return null;
  return r.json();
}
async function api(path, opt = {}, retry = true) {
  const r = await fetch(`${U}/rest/v1/${path}`, { ...opt, headers: { apikey: K, Authorization: `Bearer ${session?.token || K}`, "Content-Type": "application/json", Prefer: "return=representation", ...opt.headers } });
  if (r.status === 401 && retry && session?.refresh) {
    const t = await auth("refresh_token", { refresh_token: session.refresh });
    if (t) { session = { ...session, token: t.access_token, refresh: t.refresh_token }; write("sessionStorage", SKEY, session); return api(path, opt, false); }
    logout(); location.reload();
  }
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `Error ${r.status}`);
  return r.status === 204 ? [] : r.json();
}

export async function login(email, password) {
  if (DEMO) { session = { email: "demo@team", role: "owner" }; write("sessionStorage", SKEY, session); return; }
  const t = await auth("password", { email, password });
  if (!t) throw new Error("Email ya password galat hai.");
  session = { email: t.user.email, token: t.access_token, refresh: t.refresh_token, role: "staff" };
  const me = await api("admins?select=role");
  if (!me.length) { logout(); throw new Error("Is email ko team access nahi mila hai."); }
  session.role = me[0].role; write("sessionStorage", SKEY, session);
}

const dkey = (t) => "mtt-demo-" + t;
const demoRows = (t) => read("localStorage", dkey(t), []);
export async function list(table) {
  if (DEMO) return demoRows(table).slice().sort((a, b) => b.created_at.localeCompare(a.created_at));
  return api(`${table}?select=*&order=created_at.desc&limit=500`);
}
export async function insert(table, row) {
  if (DEMO) { const x = { ...row, id: Date.now(), created_at: new Date().toISOString() }; write("localStorage", dkey(table), [...demoRows(table), x]); return x; }
  return (await api(table, { method: "POST", body: JSON.stringify(row) }))[0];
}
export async function update(table, id, patch) {
  if (DEMO) { write("localStorage", dkey(table), demoRows(table).map((x) => (x.id === id ? { ...x, ...patch } : x))); return; }
  const rows = await api(`${table}?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(patch) });
  if (!rows.length) throw new Error("Save nahi hua (permission check karein).");
}
export async function remove(table, id) {
  if (DEMO) { write("localStorage", dkey(table), demoRows(table).filter((x) => x.id !== id)); return; }
  const rows = await api(`${table}?id=eq.${id}`, { method: "DELETE" });
  if (!rows.length) throw new Error("Delete nahi hua.");
}
export async function getRates() {
  const saved = DEMO ? read("localStorage", dkey("rates"), null) : (await api("settings?select=rates&id=eq.1"))[0]?.rates;
  return { ...structuredClone(DEFAULT_RATES), ...(saved || {}) };
}
export async function saveRates(rates) {
  if (DEMO) return write("localStorage", dkey("rates"), rates);
  await api("settings?on_conflict=id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify({ id: 1, rates }) });
}
