const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const count = (rows, key) => Object.entries(rows.reduce((m, r) => ((m[r[key] || "Direct"] = (m[r[key] || "Direct"] || 0) + 1), m), Object.create(null))).sort((a, b) => b[1] - a[1]).slice(0, 8);
const table = (title, rows) => `<section class="box"><h3>${title}</h3>${rows.map(([k, n]) => `<div class="mini"><span>${esc(k)}</span><b>${n}</b></div>`).join("") || "<p>No data yet.</p>"}</section>`;

export function visitsView(visits, error) {
  if (error) return `<p class="note">${esc(error)}</p>`;
  const today = new Date().toDateString(), week = Date.now() - 7 * 864e5;
  const kpi = (label, rows) => `<div class="kpi"><span>${label}</span><b>${new Set(rows.map((v) => v.visitor)).size}</b><small>visitors, ${rows.length} page views</small></div>`;
  return `<div class="kpis">${kpi("Today", visits.filter((v) => new Date(v.created_at).toDateString() === today))}${kpi("Last 7 days", visits.filter((v) => Date.parse(v.created_at) >= week))}${kpi("Last 30 days", visits)}</div>
  <div class="cols">${table("Top pages", count(visits, "page"))}${table("Where visitors came from", count(visits, "source"))}${table("Devices", count(visits, "device"))}
  <section class="box"><h3>Recent visits</h3>${visits.slice(0, 25).map((v) => `<div class="mini"><div><b>${esc(v.page)}</b><small>${esc(v.source || "Direct")} · ${esc(v.device)}</small></div><small>${new Date(v.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small></div>`).join("") || "<p>No visits yet.</p>"}</section></div>`;
}

export function downloadCsv(name, cols, rows) {
  // a leading = + - @ would run as a formula in Excel, so it is prefixed with an apostrophe
  const cell = (v) => { const s = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; };
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })), download: `${name}.csv` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
