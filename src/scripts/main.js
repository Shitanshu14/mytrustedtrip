import "./track.js";
const $ = (s, r = document) => r.querySelector(s);
const b = $("#burger"), m = $("#menu");
const setMenu = (open) => { if (!b || !m) return; m.classList.toggle("open", open); b.setAttribute("aria-expanded", String(open)); };
b?.addEventListener("click", () => setMenu(!m.classList.contains("open")));
// close the mobile menu on link tap, Escape, or tap outside
m?.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && m?.classList.contains("open")) { setMenu(false); b.focus(); } });
document.addEventListener("click", (e) => { if (m?.classList.contains("open") && !e.target.closest("#menu, #burger")) setMenu(false); });
// keep the browser theme-color in sync with the saved theme
try { if (document.documentElement.dataset.theme === "dark") document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#070b1d"); } catch {}

const form = $("[data-form]");
if (form) {
  const qp = new URLSearchParams(location.search); const dest = qp.get("destination"), pax = qp.get("travellers"), pkg = qp.get("package");
  if (dest) { const o = [...form.elements.destination.options].find((x) => x.value === dest || x.text === dest); if (o) form.elements.destination.value = o.value; }
  if (pax) form.elements.travellers.value = pax;
  if (pkg && form.elements.message && !form.elements.message.value) form.elements.message.value = `Interested in: ${pkg}`;
  // remember the draft on this device so a refresh or accidental back does not lose it
  const KEY = "mtt-draft", fields = ["name", "phone", "dates", "travellers", "pickup", "message"];
  try { const s = JSON.parse(localStorage.getItem(KEY) || "{}"); fields.forEach((n) => { const el = form.elements[n]; if (el && s[n] && !el.value) el.value = s[n]; }); } catch {}
  form.addEventListener("input", () => { try { const s = {}; fields.forEach((n) => { const el = form.elements[n]; if (el && el.value) s[n] = el.value; }); localStorage.setItem(KEY, JSON.stringify(s)); } catch {} });
  const err = (el, msg) => { const f = el.closest(".field"); f.classList.toggle("err", !!msg); el.setAttribute("aria-invalid", msg ? "true" : "false"); const e = $(".em", f); if (e) { e.textContent = msg; e.setAttribute("role", "alert"); } return !msg; };
  const ok = (el) => err(el, el.required && !el.value.trim() ? "Required" : el.name === "phone" && !/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(el.value.replace(/[\s-]/g, "")) ? "Enter a valid 10-digit mobile number" : "");
  ["name", "phone"].forEach((n) => form.elements[n].addEventListener("blur", (e) => { if (e.target.value || e.target.closest(".field").classList.contains("err")) ok(e.target); }));
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (form.elements["bot-field"].value) return;
    const bad = ["name", "phone"].map((n) => form.elements[n]).filter((el) => !ok(el)); if (bad.length) return bad[0].focus();
    const btn = $("button[type=submit]", form); if (btn.disabled) return; btn.disabled = true; btn.textContent = "Sending…";
    const d = Object.fromEntries(new FormData(form));
    const U = import.meta.env.PUBLIC_SUPABASE_URL, K = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
    const post = (url, headers, body) => fetch(url, { method: "POST", headers, body }).then((r) => r.ok, () => false);
    const lead = { name: d.name, phone: d.phone, destination: d.destination, dates: d.dates, travellers: d.travellers, pickup: d.pickup, senior: !!d.senior, message: d.message, page: location.pathname };
    const saved = (await Promise.all([
      post("/", { "Content-Type": "application/x-www-form-urlencoded" }, new URLSearchParams(d).toString()),
      U && K ? post(`${U}/rest/v1/leads`, { apikey: K, Authorization: `Bearer ${K}`, "Content-Type": "application/json" }, JSON.stringify(lead)) : false
    ])).some(Boolean);
    if (saved) try { localStorage.removeItem(KEY); } catch {}
    else { $("#ok h3").textContent = "We could not save your enquiry."; $("#ok p").textContent = "Please send it on WhatsApp using the button below."; }
    const t = [`Hello! ${form.dataset.intro}:`, `Name: ${d.name}`, `Cities: ${d.destination}`, d.dates && `Dates: ${d.dates}`, d.travellers && `Travellers: ${d.travellers}`, d.pickup && `Pickup: ${d.pickup}`, d.senior && "Elders in group: senior care needed", d.message && `Note: ${d.message}`].filter(Boolean).join("\n");
    $("#okwa").href = `https://wa.me/${window.PH}?text=${encodeURIComponent(t)}`; form.hidden = true; $("#ok").classList.add("show"); $("#ok").scrollIntoView({ block: "center" });
  });
}


// header shadow on scroll
const hd = $(".site-header"); addEventListener("scroll", () => hd?.classList.toggle("sm", scrollY > 40), { passive: true });

// videos: autoplay (muted, looped) while on screen, pause when off screen. Works even with OS "reduce motion".
const saver = navigator.connection?.saveData;
const vio = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) {
    if (!v.getAttribute("src")) { v.src = innerWidth <= 720 ? v.dataset.srcM : v.dataset.src; v.load(); }
    const pr = v.play(); if (pr) pr.catch(() => { v.controls = true; v.style.pointerEvents = "auto"; });
  } else v.pause();
}), { rootMargin: "100px 0px", threshold: 0.15 });
document.querySelectorAll("video[data-auto]").forEach((v) => {
  // background video stays on its poster for people who ask for less motion
  if (v.hasAttribute("data-calm") && matchMedia("(prefers-reduced-motion:reduce)").matches) { document.querySelector("[data-pause]")?.remove(); return; }
  // desktop shows the poster photo only
  if (matchMedia("(min-width:901px)").matches) { v.parentElement.querySelector("[data-snd]")?.remove(); document.querySelector("[data-pause]")?.remove(); return; }
  v.muted = true; v.defaultMuted = true;
  const b = v.parentElement.querySelector("[data-snd]");
  b?.addEventListener("click", () => { v.muted = !v.muted; b.textContent = v.muted ? "🔇" : "🔊"; if (v.paused) v.play().catch(() => {}); });
  if (saver) { v.controls = true; v.style.pointerEvents = "auto"; v.src = innerWidth <= 720 ? v.dataset.srcM : v.dataset.src; b?.remove(); } else vio.observe(v);
});

// rotating photos in tiles and cards
document.querySelectorAll(".ph[data-slides]").forEach((box, n) => {
  const imgs = [...box.querySelectorAll("img")]; if (imgs.length < 2) return;
  let i = 0;
  setTimeout(() => setInterval(() => {
    if (document.hidden) return;
    imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on");
  }, 4800), 900 + n * 650);
});

// count-up numbers
const cio = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, end = +el.dataset.count, suf = el.dataset.suf || ""; let t0;
  const step = (t) => { t0 ??= t; const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: 0.5 });
document.querySelectorAll("[data-count]").forEach((el) => cio.observe(el));

// pause / play for the home background video
const pause = $("[data-pause]");
pause?.addEventListener("click", () => {
  const v = $(".cine video"), stop = pause.getAttribute("aria-pressed") !== "true";
  pause.setAttribute("aria-pressed", String(stop)); pause.textContent = stop ? "Play video" : "Pause video";
  if (stop) { vio.unobserve(v); v.pause(); } else { vio.observe(v); v.play().catch(() => {}); }
});

// theme toggle (light / dark), remembered
const tb = $("#theme");
tb?.addEventListener("click", () => {
  const n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = n;
  try { localStorage.setItem("theme", n); } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", n === "dark" ? "#070b1d" : "#071427");
});

// scroll progress bar + back-to-top
const pg = $("#progress");
const up = document.createElement("button"); up.className = "totop"; up.type = "button"; up.setAttribute("aria-label", "Back to top"); up.textContent = "↑";
up.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" })); document.body.append(up);
let tick = false;
const onScroll = () => {
  if (tick) return; tick = true;
  requestAnimationFrame(() => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (pg) pg.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    up.classList.toggle("show", scrollY > 700); tick = false;
  });
};
addEventListener("scroll", onScroll, { passive: true }); onScroll();

// gentle 3D tilt on hero tiles (mouse only)
if (matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
  document.querySelectorAll(".mosaic .tile").forEach((t) => {
    t.addEventListener("mousemove", (e) => {
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      t.style.transform = `perspective(700px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    });
    t.addEventListener("mouseleave", () => { t.style.transform = ""; });
  });
}

// rotating words in hero badge
const rot = $("[data-rot]");
if (rot && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
  const w = rot.dataset.rot.split("|"); let k = 0;
  setInterval(() => { rot.classList.add("out"); setTimeout(() => { k = (k + 1) % w.length; rot.textContent = w[k]; rot.classList.remove("out"); }, 350); }, 2600);
}

// package filter chips (packages page)
const chips = document.querySelectorAll("[data-filter]");
if (chips.length) {
  const none = $("#no-pkg"), cnt = $("#pkg-count");
  let current = "all";
  const apply = (f, push) => {
    let n = 0; current = f;
    const cards = document.querySelectorAll("[data-city]");
    cards.forEach((c) => { const show = f === "all" || c.dataset.city.split(" ").includes(f); c.hidden = !show; if (show) n++; });
    chips.forEach((x) => { const on = x.dataset.filter === f; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
    if (none) none.hidden = n > 0;
    if (cnt) cnt.textContent = `${n} package${n === 1 ? "" : "s"}`;
    if (push) { const u = new URL(location.href); f === "all" ? u.searchParams.delete("city") : u.searchParams.set("city", f); history.replaceState(null, "", u); }
  };
  chips.forEach((x) => x.addEventListener("click", () => apply(x.dataset.filter, true)));
  document.addEventListener("mtt:packages", () => apply(current, false));
  const q = new URLSearchParams(location.search).get("city"); apply([...chips].some((x) => x.dataset.filter === q) ? q : "all", false);
}

// share button (native share sheet on phones, copy link elsewhere)
document.querySelectorAll("[data-share]").forEach((btn) => btn.addEventListener("click", async () => {
  const data = { title: btn.dataset.title || document.title, text: btn.dataset.text || "", url: location.href.split("#")[0] };
  const label = btn.textContent;
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.url); btn.textContent = "✓ Link copied"; setTimeout(() => { btn.textContent = label; }, 2200); }
  } catch {}
}));

// packing checklist (travel guide), remembered on this device
const cl = $("[data-checklist]");
if (cl) {
  const boxes = [...cl.querySelectorAll("input[type=checkbox]")], out = $("#cl-done"), reset = $("#cl-reset");
  let saved = []; try { saved = JSON.parse(localStorage.getItem("mtt-checklist") || "[]"); } catch {}
  const paint = () => { const n = boxes.filter((x) => x.checked).length; if (out) out.textContent = `${n} of ${boxes.length} packed`; boxes.forEach((x) => x.closest("label").classList.toggle("done", x.checked)); };
  const save = () => { try { localStorage.setItem("mtt-checklist", JSON.stringify(boxes.filter((x) => x.checked).map((x) => x.value))); } catch {} paint(); };
  boxes.forEach((x) => { x.checked = saved.includes(x.value); x.addEventListener("change", save); });
  reset?.addEventListener("click", () => { boxes.forEach((x) => { x.checked = false; }); save(); });
  paint();
}

// in-page nav highlight (travel guide)
const tocLinks = [...document.querySelectorAll("[data-toc] a")];
if (tocLinks.length && "IntersectionObserver" in window) {
  const map = new Map(tocLinks.map((a) => [a.hash.slice(1), a]));
  const tio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { tocLinks.forEach((a) => a.classList.remove("on")); map.get(e.target.id)?.classList.add("on"); } }), { rootMargin: "-30% 0px -60% 0px" });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) tio.observe(s); });
}

// hide the floating WhatsApp / call bar while the form is on screen, so it never covers the submit button
const formEl = $("[data-form], .planner");
if (formEl && "IntersectionObserver" in window) {
  const fio = new IntersectionObserver(([e]) => document.body.classList.toggle("form-in", e.isIntersecting), { threshold: 0.2 });
  fio.observe(formEl);
}
