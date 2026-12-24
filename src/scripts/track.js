// Anonymous visitor history: page, traffic source and device type. No name, phone or IP is stored by this script.
const U = import.meta.env.PUBLIC_SUPABASE_URL, K = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
try {
  if (navigator.doNotTrack !== "1" && !navigator.webdriver && !localStorage.getItem("mtt-team")) {
    let visitor = localStorage.getItem("mtt-visitor");
    if (!visitor) localStorage.setItem("mtt-visitor", (visitor = crypto.randomUUID()));
    let source = new URLSearchParams(location.search).get("utm_source") || "";
    if (!source && document.referrer) { const h = new URL(document.referrer).hostname; if (h !== location.hostname) source = h; else source = "Within site"; }
    const row = { visitor, page: location.pathname.slice(0, 200), source: source.slice(0, 100), device: innerWidth <= 720 ? "Mobile" : innerWidth <= 1100 ? "Tablet" : "Desktop" };
    if (U && K) fetch(`${U}/rest/v1/visits`, { method: "POST", keepalive: true, headers: { apikey: K, Authorization: `Bearer ${K}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }).catch(() => {});
    else {
      const rows = JSON.parse(localStorage.getItem("mtt-demo-visits") || "[]");
      rows.push({ ...row, id: Date.now(), created_at: new Date().toISOString() });
      localStorage.setItem("mtt-demo-visits", JSON.stringify(rows.slice(-300)));
    }
  }
} catch {}
