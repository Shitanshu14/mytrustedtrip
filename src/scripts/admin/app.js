import * as db from "./store.js";
import { makePdf } from "./pdf.js";
import { visitsView, downloadCsv } from "./extras.js";
import { price, autoPlan, fitPlan, fitVehicle, newTrip, PLACES, HOTELS, ROUTE_NAMES } from "./price.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// every value coming from the database or a form goes through esc() before it reaches innerHTML
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const inr = (v) => "₹" + Math.round(v || 0).toLocaleString("en-IN");
const day = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-");
const waNum = (p) => { const d = String(p || "").replace(/\D/g, "").replace(/^0+/, ""); return d.length === 10 ? "91" + d : d; };
const placeNames = (t) => PLACES.filter(([k]) => t.places.includes(k)).map(([, l]) => l).join(" → ");

const LEAD_ST = ["new", "called", "booked", "closed"];
const QUOTE_ST = ["draft", "sent", "booked", "cancelled"];
const state = { leads: [], quotes: [], pkgs: [], visits: [], visitsError: "", rates: null, view: "home", trip: newTrip(), editId: null, dirty: false, saving: false, q: "", filter: "all", pkgEdit: null };

let toastT;
function toast(msg, bad) {
  const t = $("#toast"); t.textContent = msg; t.className = "toast show" + (bad ? " bad" : "");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200);
}
const guard = async (fn) => { try { await fn(); } catch (e) { toast(e.message || "Something went wrong", true); } };

async function loadAll() {
  [state.leads, state.quotes, state.pkgs, state.rates] = await Promise.all([db.list("leads"), db.list("quotes"), db.list("site_packages"), db.getRates()]);
  // visitor history must not block the dashboard if its table is not set up yet
  state.visitsError = "";
  try { state.visits = await db.listVisits(); } catch { state.visits = []; state.visitsError = "Visitor history is not set up. Run the latest supabase/setup.sql."; }
}

const statusSelect = (list, val, act, id) => `<select class="st st-${esc(val)}" data-change="${act}" data-id="${id}" aria-label="Status">${list.map((s) => `<option ${s === val ? "selected" : ""}>${s}</option>`).join("")}</select>`;
const empty = (icon, text, btn = "") => `<div class="none"><i>${icon}</i><p>${text}</p>${btn}</div>`;

/* ---------- views ---------- */
const views = {
  visits: () => visitsView(state.visits, state.visitsError),

  home() {
    const open = state.quotes.filter((q) => q.status === "sent" || q.status === "draft");
    const booked = state.quotes.filter((q) => q.status === "booked");
    const sum = (a) => a.reduce((s, q) => s + +q.total, 0);
    const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); return d; });
    const counts = months.map((m) => state.quotes.filter((q) => { const d = new Date(q.created_at); return d.getMonth() === m.getMonth() && d.getFullYear() === m.getFullYear(); }).length);
    const max = Math.max(1, ...counts);
    const kpi = (icon, label, val, sub, go) => `<button class="kpi" data-act="go" data-view="${go}"><i>${icon}</i><span>${label}</span><b>${val}</b><small>${sub}</small></button>`;
    return `<div class="kpis">
      ${kpi("📩", "New enquiries", state.leads.filter((l) => l.status === "new").length, `${state.leads.length} total`, "leads")}
      ${kpi("🧳", "Open packages", open.length, inr(sum(open)) + " value", "quotes")}
      ${kpi("✅", "Booked", booked.length, inr(sum(booked)) + " value", "quotes")}
      ${kpi("🌐", "Live on website", state.pkgs.filter((p) => p.published).length, `${state.pkgs.length} packages`, "site")}
    </div>
    <div class="cols">
      <section class="box"><h3>Packages created (last 6 months)</h3><div class="bars">${months.map((m, i) => `<div><em>${counts[i]}</em><span style="height:${(counts[i] / max) * 100}%"></span><small>${m.toLocaleDateString("en-IN", { month: "short" })}</small></div>`).join("")}</div></section>
      <section class="box"><h3>Needs follow-up</h3>${state.leads.filter((l) => l.status === "new").slice(0, 5).map((l) => `<div class="mini"><div><b>${esc(l.name)}</b><small>${esc(l.destination || "")} · ${day(l.created_at)}</small></div><button class="b sm" data-act="fromLead" data-id="${l.id}">Create package</button></div>`).join("") || empty("🎉", "No new enquiries pending.")}</section>
    </div>`;
  },

  leads() {
    const q = state.q.toLowerCase();
    const rows = state.leads.filter((l) => (state.filter === "all" || l.status === state.filter) && `${l.name} ${l.phone} ${l.destination}`.toLowerCase().includes(q));
    return `${toolbar(["all", ...LEAD_ST])}
    <div class="list">${rows.map((l) => `<article class="box row">
      <div class="grow"><b>${esc(l.name)}</b> ${l.senior ? '<span class="pill">Senior care</span>' : ""}<small>${[day(l.created_at), l.destination, l.dates, l.travellers && l.travellers + " travellers", l.pickup].filter(Boolean).map(esc).join(" · ")}</small>${l.message ? `<p>${esc(l.message)}</p>` : ""}</div>
      <div class="acts"><a class="b ghost sm" href="tel:${esc(l.phone)}">📞 ${esc(l.phone)}</a><a class="b ghost sm" target="_blank" rel="noopener" href="https://wa.me/${waNum(l.phone)}">WhatsApp</a>${statusSelect(LEAD_ST, l.status, "leadStatus", l.id)}<button class="b sm" data-act="fromLead" data-id="${l.id}">Create package</button></div>
    </article>`).join("") || empty("📭", "No enquiries found.")}</div>`;
  },

  builder() {
    const t = state.trip, r = ratesFor();
    if (!r.vehicles.some((v) => v.name === t.vehicle)) t.vehicle = r.vehicles[0].name;
    const inp = (k, label, type = "text", extra = "") => `<label class="f"><span>${label}</span><input data-k="${k}" type="${type}" value="${esc(t[k])}" ${extra}/></label>`;
    const sel = (k, label, opts) => `<label class="f"><span>${label}</span><select data-k="${k}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === t[k] ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
    const tog = (k, label) => `<label class="tog"><input type="checkbox" data-k="${k}" ${t[k] ? "checked" : ""}/><span>${label}</span></label>`;
    return `<div class="build"><form id="trip" onsubmit="return false">
      <section class="box"><h3><em>1</em> Customer</h3><div class="fg">${inp("name", "Customer name *")}${inp("phone", "Mobile number", "tel", 'inputmode="tel"')}${inp("pickup", "Pickup address")}${inp("date", "Travel date", "date")}</div></section>
      <section class="box"><h3><em>2</em> Destinations</h3><div class="places">${PLACES.map(([k, l]) => `<label class="place p-${k}"><input type="checkbox" data-place="${k}" ${t.places.includes(k) ? "checked" : ""}/><span><b>${l}</b><small>${k === "prayagraj" ? "Sangam & local" : k === "varanasi" ? "Kashi & aarti" : "Ram Mandir"}</small></span></label>`).join("")}</div>
        <div class="fg">${inp("days", "Number of days", "number", 'min="1" max="30"')}${inp("persons", "Travellers", "number", 'min="1" max="100"')}</div></section>
      <section class="box"><h3><em>3</em> Vehicle and services</h3><div class="fg">${sel("vehicle", "Vehicle", r.vehicles.map((v) => [v.name, `${v.name} (${v.cap} seat, ₹${v.rate}/km)`]))}${inp("cars", "Number of vehicles", "number", 'min="1" max="10"')}${sel("hotel", "Hotel", HOTELS)}${inp("rooms", "Rooms", "number", 'min="1" max="50"')}</div>
        <div class="togs">${tog("meals", "🍽️ Meals")}${tog("guide", "🧭 Local guide")}${tog("helper", "♿ Senior helper")}</div>
        <div class="fg">${inp("extra", "Extra charges ₹", "number", 'min="0"')}${inp("discount", "Discount ₹", "number", 'min="0"')}</div></section>
      <section class="box"><h3><em>4</em> Day-wise plan</h3><div id="plan"></div><button type="button" class="b ghost sm" data-act="replan">↻ Regenerate plan</button>
        <label class="f" style="margin-top:14px"><span>Note for the customer</span><textarea data-k="notes" rows="3">${esc(t.notes)}</textarea></label></section>
    </form><aside class="bill" id="bill" aria-live="polite"></aside></div>`;
  },

  quotes() {
    const q = state.q.toLowerCase();
    const rows = state.quotes.filter((x) => (state.filter === "all" || x.status === state.filter) && `${x.name} ${x.phone}`.toLowerCase().includes(q));
    return `${toolbar(["all", ...QUOTE_ST])}<div class="list">${rows.map((x) => `<article class="box row">
      <div class="grow"><b>${esc(x.name)}</b><small>MTT-${String(x.id).slice(-5)} · ${esc(placeNames(x.data))} · ${esc(x.data.days)} days · ${esc(x.data.persons)} travellers · Travel: ${day(x.data.date)}</small></div>
      <strong class="amt">${inr(x.total)}</strong>
      <div class="acts">${statusSelect(QUOTE_ST, x.status, "quoteStatus", x.id)}<button class="b ghost sm" data-act="edit" data-id="${x.id}">Edit</button><button class="b ghost sm" data-act="copy" data-id="${x.id}">Copy</button><button class="b ghost sm" data-act="printSaved" data-id="${x.id}">PDF</button><button class="b ghost sm" data-act="waSaved" data-id="${x.id}">WhatsApp PDF</button><button class="b del sm" data-act="delQuote" data-id="${x.id}" aria-label="Delete">🗑</button></div>
    </article>`).join("") || empty("🧳", "No packages yet.", '<button class="b" data-act="new">Create your first package</button>')}</div>`;
  },

  site() {
    const p = state.pkgEdit || { title: "", duration: "", price: "", cities: [], points: "", published: true };
    return `<div class="cols">
      <form class="box" id="pkgForm"><h3>${p.id ? "Edit package" : "New website package"}</h3>
        <label class="f"><span>Name *</span><input name="title" required maxlength="100" value="${esc(p.title)}" placeholder="Kashi Darshan Special"/></label>
        <div class="fg"><label class="f"><span>Duration *</span><input name="duration" required maxlength="30" value="${esc(p.duration)}" placeholder="2N/3D"/></label><label class="f"><span>Price per person ₹ (blank = on request)</span><input name="price" type="number" min="0" value="${esc(p.price)}"/></label></div>
        <div class="togs">${[...PLACES.map(([k]) => k), "magh-mela"].map((k) => `<label class="tog"><input type="checkbox" name="city" value="${k}" ${p.cities.includes(k) ? "checked" : ""}/><span>${k}</span></label>`).join("")}</div>
        <label class="f"><span>Highlights (one per line) *</span><textarea name="points" rows="5" required maxlength="1000">${esc(p.points)}</textarea></label>
        <label class="tog"><input type="checkbox" name="published" ${p.published ? "checked" : ""}/><span>Show on website</span></label>
        <div class="acts" style="margin-top:14px"><button class="b">Save</button>${p.id ? '<button type="button" class="b ghost" data-act="pkgCancel">Cancel</button>' : ""}</div></form>
      <div class="list">${state.pkgs.map((x) => `<article class="box row"><div class="grow"><b>${esc(x.title)}</b> <span class="pill ${x.published ? "ok" : ""}">${x.published ? "Live" : "Hidden"}</span><small>${esc(x.duration)} · ${x.price ? inr(x.price) + " / person" : "Price on request"}</small></div><div class="acts"><button class="b ghost sm" data-act="pkgEdit" data-id="${x.id}">Edit</button><button class="b ghost sm" data-act="pkgToggle" data-id="${x.id}">${x.published ? "Hide" : "Publish"}</button><button class="b del sm" data-act="pkgDel" data-id="${x.id}" aria-label="Delete">🗑</button></div></article>`).join("") || empty("🌐", "Packages you publish here appear on the website's Packages page.")}</div>
    </div>`;
  },

  rates() {
    const r = state.rates, own = db.user().role === "owner", dis = own ? "" : "disabled";
    const num = (name, val, label) => `<label class="f"><span>${label}</span><input type="number" min="0" step="any" name="${name}" value="${esc(val)}" ${dis}/></label>`;
    return `<form id="ratesForm">${own ? "" : '<p class="note">Only the owner can change rates.</p>'}
      <section class="box"><h3>Vehicles</h3>${r.vehicles.map((v, i) => `<div class="fg three"><label class="f"><span>Vehicle</span><input name="vn${i}" value="${esc(v.name)}" required ${dis}/></label>${num("vc" + i, v.cap, "Seat")}${num("vr" + i, v.rate, "₹ per km")}</div>`).join("")}</section>
      <section class="box"><h3>Route</h3>${Object.entries(ROUTE_NAMES).map(([k, l]) => `<div class="fg three"><label class="f"><span>Route</span><input value="${l}" disabled/></label>${num("km_" + k, r.routes[k].km, "Km")}${num("toll_" + k, r.routes[k].toll, "Toll + parking ₹")}</div>`).join("")}</section>
      <section class="box"><h3>Charges</h3><div class="fg">${num("margin", r.margin, "Margin %")}${num("night", r.night, "Driver night charge ₹")}${num("roundTo", r.roundTo, "Round up ₹")}${num("minKmDay", r.minKmDay, "Minimum km per day (0 = off)")}</div></section>
      <section class="box"><h3>Add-on rates</h3><div class="fg">${num("h_budget", r.hotel.budget, "Budget hotel ₹ / room / night")}${num("h_standard", r.hotel.standard, "Standard hotel ₹ / room / night")}${num("h_premium", r.hotel.premium, "Premium hotel ₹ / room / night")}${num("meal", r.meal, "Meals ₹ / person / day")}${num("guide", r.guide, "Guide ₹ / day")}${num("helper", r.helper, "Helper ₹ / day")}</div></section>
      ${own ? '<button class="b">Save rates</button>' : ""}</form>`;
  }
};
const toolbar = (opts) => `<div class="tools"><input id="search" type="search" placeholder="Search by name or mobile" value="${esc(state.q)}"/><button class="b ghost sm" data-act="${state.view === "leads" ? "csvLeads" : "csvQuotes"}">Export CSV</button><div class="chips">${opts.map((o) => `<button class="chip ${state.filter === o ? "on" : ""}" data-act="filter" data-f="${o}">${o}</button>`).join("")}</div></div>`;

const TITLES = { home: "Dashboard", leads: "Enquiries", builder: "Package builder", quotes: "Saved packages", site: "Website packages", rates: "Rates", visits: "Visitor history" };
function render() {
  $("#title").textContent = state.view === "builder" && state.editId ? "Edit package" : TITLES[state.view];
  $("#view").innerHTML = views[state.view]();
  $$("#side [data-view]").forEach((b) => b.setAttribute("aria-current", b.dataset.view === state.view ? "page" : "false"));
  if (state.view === "builder") { paintPlan(); paintBill(); }
}
function go(view) {
  if (view === "builder" && !state.trip.plan.length) state.trip.plan = autoPlan(state.trip.places, state.trip.days);
  state.view = view; state.q = ""; state.filter = "all"; state.pkgEdit = null; render(); scrollTo(0, 0); }

/* ---------- builder ---------- */
function startTrip(patch = {}, id = null) {
  if (state.dirty && !confirm("The current package is not saved. Continue anyway?")) return;
  state.dirty = false;
  state.trip = { ...newTrip(), ...patch }; state.editId = id;
  if (!state.trip.plan.length) state.trip.plan = autoPlan(state.trip.places, state.trip.days);
  go("builder");
}
function paintPlan() {
  $("#plan").innerHTML = state.trip.plan.map((t, i) => `<label class="f day"><span>Day ${i + 1}</span><textarea data-day="${i}" rows="2">${esc(t)}</textarea></label>`).join("");
}
// while editing a saved package we keep its saved rates, so an old price does not change silently
const ratesFor = () => state.trip.rates || state.rates;
function paintBill() {
  const t = state.trip, p = price(t, ratesFor());
  const open = $("#bill details")?.open ? "open" : "";
  const past = t.date && t.date < new Date().toLocaleDateString("en-CA");
  if (past) p.warnings.push("The travel date has passed.");
  $("#bill").innerHTML = `<small>Total package price</small><div class="total">${p.error ? "—" : inr(p.total)}</div>
    <div class="pp">${p.error ? "" : `${inr(p.perPerson)} per person`}</div>
    <div class="meta"><span>${p.days} day${p.days > 1 ? "s" : ""} / ${p.nights} night${p.nights === 1 ? "" : "s"}</span><span>${p.km} km</span></div>
    ${p.error ? `<p class="alert">${p.error}</p>` : ""}${p.warnings.map((w) => `<p class="warn">${w}</p>`).join("")}
    <details ${open}><summary>Cost breakdown (team only)</summary>${p.lines.map(([l, a]) => `<div class="ln"><span>${esc(l)}</span><b>${inr(a)}</b></div>`).join("")}<div class="ln sum"><span>Cost</span><b>${inr(p.cost)}</b></div><div class="ln"><span>Margin</span><b>${p.error ? "—" : inr(p.margin)}</b></div></details>
    ${t.rates && JSON.stringify(t.rates) !== JSON.stringify(state.rates) ? '<p class="warn">Using the older saved rates. <button type="button" class="link" data-act="freshRates">Use current rates</button></p>' : ""}
    <button class="b wide" data-act="save" ${p.error || state.saving ? "disabled" : ""}>💾 Save package</button>
    <div class="two"><button class="b light" data-act="waNow" ${p.error ? "disabled" : ""}>Send PDF on WhatsApp</button><button class="b light" data-act="printNow" ${p.error ? "disabled" : ""}>Print</button></div>
    <button class="b light wide" data-act="pdfNow" ${p.error ? "disabled" : ""}>Download / share PDF</button>
    <button class="link" data-act="new">New blank package</button>`;
}
async function save() {
  if (state.saving) return;
  const t = state.trip, rates = ratesFor(), p = price(t, rates);
  if (p.error) return toast(p.error, true);
  if (!t.name.trim()) { $('[data-k="name"]').focus(); return toast("Enter the customer name.", true); }
  const { rates: _, ...data } = t;
  Object.assign(data, { days: p.days, persons: Math.floor(+t.persons), cars: Math.max(1, Math.floor(+t.cars || 1)) });
  const row = { name: t.name.trim(), phone: t.phone, total: p.total, data: { ...data, rates } };
  state.saving = true; paintBill();
  try {
    if (state.editId) await db.update("quotes", state.editId, row);
    else state.editId = (await db.insert("quotes", { ...row, status: "draft" })).id;
    state.trip.rates = rates; state.dirty = false;
    state.quotes = await db.list("quotes"); toast("Package saved ✓");
  } finally { state.saving = false; if (state.view === "builder") paintBill(); }
}

/* ---------- share / print (customer never sees cost or margin) ---------- */
function summary(t, rates) {
  const p = price(t, rates);
  const inc = [`${t.vehicle}${t.cars > 1 ? ` × ${t.cars}` : ""} with driver`, t.hotel !== "none" && p.nights && `${t.hotel} hotel (${t.rooms} room)`, t.meals && "Meals", t.guide && "Local guide", t.helper && "Senior helper", "Toll and parking"].filter(Boolean);
  return { p, inc };
}
const pdfFor = (t, rates, id) => {
  const { p, inc } = summary(t, rates);
  return makePdf({ t, p, inc, route: placeNames(t), date: day(t.date), ref: id ? `MTT-${String(id).slice(-5)}` : "", contact: $("#app").dataset.contact });
};
const pdfName = (t) => `MyTrustedTrip-${(t.name || "package").trim().replace(/[^a-z0-9]+/gi, "-")}.pdf`;
const download = (blob, name) => { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); };
// opens the customer's own chat with the message and PDF link typed in; the team member presses Send
async function shareWA(t, rates, id) {
  const num = waNum(t.phone);
  if (!/^\d{11,15}$/.test(num)) return toast("Enter a valid customer mobile number.", true);
  const win = window.open("", "_blank"); // must open during the click, or the browser blocks it
  if (win) win.opener = null;
  try {
    const { p } = summary(t, rates), blob = await pdfFor(t, rates, id);
    let link = "";
    if (db.DEMO) { download(blob, pdfName(t)); toast("Demo mode: PDF downloaded. Attach it in the chat."); }
    else link = await db.uploadPdf(blob);
    const msg = [`Hello ${t.name || ""},`.replace(" ,", ","), `Here is your My Trusted Trip package: ${placeNames(t)}, ${p.days} day${p.days > 1 ? "s" : ""} / ${p.nights} night${p.nights === 1 ? "" : "s"}.`, `Total: ${inr(p.total)} (${inr(p.perPerson)} per person)`, link && `View your PDF: ${link}`].filter(Boolean).join("\n");
    const url = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    if (win) win.location.href = url; else location.href = url;
  } catch (e) { win?.close(); throw e; }
}
async function sharePdf(t, rates, id) {
  const blob = await pdfFor(t, rates, id), file = new File([blob], pdfName(t), { type: "application/pdf" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  download(blob, file.name);
}
function printQuote(t, rates, id) {
  const { p, inc } = summary(t, rates);
  $("#sheet").innerHTML = `<header><img src="/img/logo.jpg" alt=""/><div><b>My Trusted Trip</b><span>Prayagraj · Varanasi · Ayodhya<br/>${esc($("#app").dataset.contact)}</span></div></header>
    <h1>${esc(placeNames(t))}</h1><p>${p.days} day${p.days > 1 ? "s" : ""} / ${p.nights} night${p.nights === 1 ? "" : "s"}${id ? ` · Ref MTT-${String(id).slice(-5)}` : ""} · ${day(new Date())}</p>
    <table><tr><th>Customer</th><td>${esc(t.name || "-")}</td><th>Mobile</th><td>${esc(t.phone || "-")}</td></tr><tr><th>Pickup</th><td>${esc(t.pickup || "-")}</td><th>Travel date</th><td>${day(t.date)}</td></tr><tr><th>Travellers</th><td>${esc(t.persons)}</td><th>Vehicle</th><td>${esc(t.vehicle)}${t.cars > 1 ? ` × ${esc(t.cars)}` : ""}</td></tr></table>
    <h2>Day-wise plan</h2><ol>${t.plan.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
    <h2>Included in the package</h2><p>${esc(inc.join(" · "))}</p>${t.notes ? `<p>${esc(t.notes)}</p>` : ""}
    <div class="pt"><span>Total price</span><b>${inr(p.total)}</b><small>${inr(p.perPerson)} per person</small></div>
    <p class="fine">Km and toll are estimates and will be confirmed before booking.</p>`;
  const img = $("#sheet img");
  img.complete ? print() : (img.onload = img.onerror = () => print());
}

/* ---------- events ---------- */
const byId = (list, id) => list.find((x) => String(x.id) === String(id));
const actions = {
  go: (el) => go(el.dataset.view),
  filter: (el) => { state.filter = el.dataset.f; render(); },
  new: () => startTrip(),
  fromLead: (el) => {
    const l = byId(state.leads, el.dataset.id), d = (l.destination || "").toLowerCase();
    const places = PLACES.map(([k]) => k).filter((k) => d.includes(k));
    const pax = parseInt(l.travellers) || 2, car = fitVehicle(state.rates.vehicles, pax);
    startTrip({ cars: Math.ceil(pax / car.cap) || 1, name: l.name, phone: l.phone, pickup: l.pickup || "", persons: parseInt(l.travellers) || 2, places: places.length ? places : ["prayagraj"], vehicle: car.name, rooms: Math.ceil((parseInt(l.travellers) || 2) / 2), days: places.includes("varanasi") && places.includes("ayodhya") ? 3 : Math.max(1, places.length), helper: !!l.senior, notes: l.dates ? `Dates: ${l.dates}` : "" });
  },
  edit: (el) => { const q = byId(state.quotes, el.dataset.id); startTrip(structuredClone(q.data), q.id); },
  copy: (el) => { const q = byId(state.quotes, el.dataset.id); const { rates, ...d } = structuredClone(q.data); startTrip({ ...d, name: "", phone: "", date: "" }); },
  replan: () => { if (state.trip.edited && !confirm("Your edited plan will be replaced. Create a new one?")) return; state.trip.edited = false; state.dirty = true; state.trip.plan = autoPlan(state.trip.places, state.trip.days); paintPlan(); },
  freshRates: () => { state.dirty = true; delete state.trip.rates; render(); },
  save: () => save(),
  waNow: () => shareWA(state.trip, ratesFor(), state.editId),
  pdfNow: () => sharePdf(state.trip, ratesFor(), state.editId),
  csvLeads: () => downloadCsv("enquiries", ["created_at", "name", "phone", "destination", "dates", "travellers", "pickup", "senior", "status", "message"], state.leads),
  csvQuotes: () => downloadCsv("packages", ["created_at", "name", "phone", "total", "status"], state.quotes),
  printNow: () => printQuote(state.trip, ratesFor(), state.editId),
  waSaved: (el) => { const q = byId(state.quotes, el.dataset.id); return shareWA(q.data, q.data.rates, q.id); },
  printSaved: (el) => { const q = byId(state.quotes, el.dataset.id); printQuote(q.data, q.data.rates, q.id); },
  delQuote: async (el) => { const q = byId(state.quotes, el.dataset.id); if (!confirm(`Delete the package for ${q.name}?`)) return; await db.remove("quotes", q.id); state.quotes = await db.list("quotes"); if (state.editId === q.id) { state.editId = null; state.trip = newTrip(); state.dirty = false; } render(); },
  pkgEdit: (el) => { const x = byId(state.pkgs, el.dataset.id); state.pkgEdit = { ...x, cities: x.cities.split(" "), price: x.price ?? "" }; render(); scrollTo(0, 0); },
  pkgCancel: () => { state.pkgEdit = null; render(); },
  pkgToggle: async (el) => { const x = byId(state.pkgs, el.dataset.id); await db.update("site_packages", x.id, { published: !x.published }); state.pkgs = await db.list("site_packages"); render(); },
  pkgDel: async (el) => { const x = byId(state.pkgs, el.dataset.id); if (!confirm(`Delete "${x.title}"?`)) return; await db.remove("site_packages", x.id); state.pkgs = await db.list("site_packages"); state.pkgEdit = null; render(); },
  logout: () => { if (state.dirty && !confirm("The package is not saved. Log out?")) return; state.dirty = false; db.logout(); location.reload(); },
  refresh: async () => { await loadAll(); render(); toast("Data refreshed"); }
};
const app = $("#app");
app.addEventListener("click", (e) => { const el = e.target.closest("[data-act]"); if (el && !el.disabled) guard(() => actions[el.dataset.act](el)); });
app.addEventListener("input", (e) => {
  const el = e.target, t = state.trip;
  if (el.id === "search") { state.q = el.value; const pos = el.selectionStart; render(); const s = $("#search"); s.focus(); try { s.setSelectionRange(pos, pos); } catch {} return; }
  if (state.view !== "builder") return;
  state.dirty = true;
  if (el.dataset.day !== undefined) { t.plan[+el.dataset.day] = el.value; t.edited = true; return; }
  if (el.dataset.place) { t.places = $$("[data-place]").filter((x) => x.checked).map((x) => x.dataset.place); if (!t.edited) { t.plan = autoPlan(t.places, t.days); paintPlan(); } else toast("Destinations changed. Press 'Regenerate plan' to update the plan."); }
  else if (el.dataset.k) {
    const k = el.dataset.k;
    t[k] = el.type === "checkbox" ? el.checked : el.type === "number" ? Math.max(0, +el.value || 0) : el.value;
    if (k === "persons") { t.rooms = Math.max(1, Math.ceil(t.persons / 2)); const r = $('[data-k="rooms"]'); if (r) r.value = t.rooms; }
  }
  paintBill();
});
app.addEventListener("change", (e) => {
  const el = e.target, act = el.dataset.change, t = state.trip;
  // resize the plan after typing is finished, so typing "12" does not cut the plan down to 1 day first
  if (state.view === "builder" && el.dataset.k === "days") { t.days = Math.min(30, Math.max(1, Math.floor(+el.value || 1))); el.value = t.days; t.plan = t.edited ? fitPlan(t.plan, t.days) : autoPlan(t.places, t.days); paintPlan(); paintBill(); return; }
  if (!act) return;
  guard(async () => {
    const table = act === "leadStatus" ? "leads" : "quotes", key = act === "leadStatus" ? "leads" : "quotes";
    const row = byId(state[key], el.dataset.id);
    try { await db.update(table, row.id, { status: el.value }); } catch (err) { el.value = row.status; throw err; }
    row.status = el.value; el.className = "st st-" + el.value; toast("Status saved");
  });
});
app.addEventListener("submit", (e) => {
  e.preventDefault(); const f = e.target;
  const btn = $("button:not([type=button])", f);
  if (btn?.disabled) return;
  const once = (fn) => { if (btn) btn.disabled = true; guard(fn).finally(() => { if (btn) btn.disabled = false; }); };
  if (f.id === "pkgForm") once(async () => {
    const d = new FormData(f), cities = d.getAll("city");
    if (!cities.length) return toast("Choose at least one city.", true);
    const row = { title: d.get("title").trim(), duration: d.get("duration").trim(), price: d.get("price") ? +d.get("price") : null, cities: cities.join(" "), points: d.get("points").trim(), published: d.has("published") };
    if (state.pkgEdit?.id) await db.update("site_packages", state.pkgEdit.id, row); else await db.insert("site_packages", row);
    state.pkgs = await db.list("site_packages"); state.pkgEdit = null; render(); toast("Package saved ✓");
  });
  if (f.id === "ratesForm") once(async () => {
    const d = new FormData(f), num = (k) => Math.max(0, +d.get(k) || 0), r = structuredClone(state.rates);
    r.vehicles = r.vehicles.map((_, i) => ({ name: d.get("vn" + i).trim(), cap: num("vc" + i), rate: num("vr" + i) }));
    Object.keys(ROUTE_NAMES).forEach((k) => (r.routes[k] = { km: num("km_" + k), toll: num("toll_" + k) }));
    ["margin", "night", "roundTo", "minKmDay", "meal", "guide", "helper"].forEach((k) => (r[k] = num(k)));
    r.hotel = { budget: num("h_budget"), standard: num("h_standard"), premium: num("h_premium") };
    if (r.vehicles.some((v) => !v.name || !v.cap || !v.rate) || new Set(r.vehicles.map((v) => v.name)).size !== r.vehicles.length) return toast("Each vehicle needs a unique name, seats and a rate.", true);
    await db.saveRates(r); state.rates = r; toast("Rates saved ✓");
  });
});

// warn before closing the tab with unsaved package work
addEventListener("beforeunload", (e) => { if (state.dirty) { e.preventDefault(); e.returnValue = ""; } });
addEventListener("afterprint", () => { $("#sheet").innerHTML = ""; });

/* ---------- login ---------- */
async function enter() {
  if (!db.DEMO) try { localStorage.setItem("mtt-team", "1"); } catch {}
  await loadAll();
  const u = db.user();
  $("#gate").hidden = true; app.hidden = false;
  $("#who").textContent = u.email; $("#role").textContent = db.DEMO ? "Demo mode" : u.role;
  $("#demo-bar").hidden = !db.DEMO;
  render();
}
const lf = $("#login");
if (db.DEMO) { $("#demo-note").hidden = false; $$("input", lf).forEach((i) => (i.required = false)); $("#go").textContent = "Open demo dashboard"; }
$("#eye").addEventListener("click", () => { const p = $("#p"); p.type = p.type === "password" ? "text" : "password"; });
lf.addEventListener("submit", async (e) => {
  e.preventDefault(); const b = $("#go"), label = b.textContent; $("#msg").textContent = ""; b.disabled = true; b.textContent = "Please wait…";
  try { await db.login($("#e").value.trim(), $("#p").value); await enter(); }
  catch (err) { db.logout(); $("#msg").textContent = err.message; }
  b.disabled = false; b.textContent = label;
});
if (db.user()) enter().catch((err) => { db.logout(); $("#gate").hidden = false; $("#msg").textContent = err.message; });
