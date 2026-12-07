const $ = (s, r = document) => r.querySelector(s);
const b = $("#burger"), m = $("#menu");
b?.addEventListener("click", () => { const o = m.classList.toggle("open"); b.setAttribute("aria-expanded", o); });
const form = $("[data-form]");
if (form) {
  const qp = new URLSearchParams(location.search); const dest = qp.get("destination"); if (dest) form.elements.destination.value = dest;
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

// autoplay videos only while on screen (muted, looped); data-saver / reduced motion gets controls instead
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches || navigator.connection?.saveData;
const vio = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) { if (!v.src) { v.src = innerWidth <= 720 ? v.dataset.srcM : v.dataset.src; v.load(); } v.play().catch(() => {}); } else v.pause();
}), { rootMargin: "120px 0px", threshold: 0.2 });
document.querySelectorAll("video[data-auto]").forEach((v) => { if (calm) { v.controls = true; v.src = v.dataset.src; v.style.pointerEvents = "auto"; } else vio.observe(v); });
// scroll-reveal animation
if (!matchMedia("(prefers-reduced-motion:reduce)").matches && "IntersectionObserver" in window) {
  const rv = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  document.querySelectorAll(".head,.card,.it,.steps>div,details,.vt,.fcard,.band .row").forEach((el) => { const sib = [...el.parentElement.children].indexOf(el); el.style.setProperty("--d", sib % 4); el.setAttribute("data-rv", ""); rv.observe(el); });
}
