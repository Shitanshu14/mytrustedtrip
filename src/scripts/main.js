const $ = (s, r = document) => r.querySelector(s);
const b = $("#burger"), m = $("#menu");
b?.addEventListener("click", () => { const o = m.classList.toggle("open"); b.setAttribute("aria-expanded", o); });
const form = $("[data-form]");
if (form) {
  const qp = new URLSearchParams(location.search); const dest = qp.get("destination"), pax = qp.get("travellers"); if (dest) form.elements.destination.value = dest; if (pax) form.elements.travellers.value = pax;
  const err = (el, msg) => { const f = el.closest(".field"); f.classList.toggle("err", !!msg); const e = $(".em", f); if (e) e.textContent = msg; return !msg; };
  const ok = (el) => err(el, el.required && !el.value.trim() ? "Required" : el.name === "phone" && !/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(el.value.replace(/[\s-]/g, "")) ? "Enter a valid 10-digit mobile number" : "");
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (form.elements["bot-field"].value) return;
    const bad = ["name", "phone"].map((n) => form.elements[n]).filter((el) => !ok(el)); if (bad.length) return bad[0].focus();
    const btn = $("button[type=submit]", form); btn.disabled = true; btn.textContent = "Sending…";
    const d = Object.fromEntries(new FormData(form));
    try { await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(d).toString() }); } catch {}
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
  v.muted = true; v.defaultMuted = true;
  const b = v.parentElement.querySelector("[data-snd]");
  b?.addEventListener("click", () => { v.muted = !v.muted; b.textContent = v.muted ? "🔇" : "🔊"; if (v.paused) v.play().catch(() => {}); });
  if (saver) { v.controls = true; v.style.pointerEvents = "auto"; v.src = v.dataset.src; b?.remove(); } else vio.observe(v);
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

// scroll-reveal
if ("IntersectionObserver" in window) {
  const rv = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  document.querySelectorAll(".head,.card,.it,.steps>div,details,.vt,.fcard,.band .row,.stat,.rt").forEach((el) => { el.style.setProperty("--d", [...el.parentElement.children].indexOf(el) % 4); el.setAttribute("data-rv", ""); rv.observe(el); });
}
