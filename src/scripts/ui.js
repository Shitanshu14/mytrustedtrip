const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
const still = document.documentElement.classList.contains("reduced");

export function initUI() {
  // header shrink + progress bar
  const hd = $("#hd"), pg = $("#pg");
  const onScroll = () => {
    hd?.classList.toggle("sm", scrollY > 60);
    const h = document.documentElement; const max = h.scrollHeight - h.clientHeight || 1;
    if (pg) pg.style.transform = `scaleX(${Math.min(1, scrollY / max)})`;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // mobile drawer
  const burger = $("#burger"), drawer = $("#drawer");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.classList.toggle("open", open); drawer.setAttribute("aria-hidden", !open);
    document.documentElement.style.overflow = open ? "hidden" : "";
  };
  burger?.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", drawer).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
  matchMedia("(min-width:981px)").addEventListener("change", (m) => m.matches && setMenu(false));

  // generic filters: <button data-filter="attr" data-v="value">
  $$("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    const attr = b.dataset.filter, v = b.dataset.v;
    b.parentNode.querySelectorAll(".chip").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    $$(`[${attr}]`).forEach((c) => { if (c.classList.contains("chip")) return; c.hidden = !(v === "all" || c.getAttribute(attr) === v); });
    const cnt = $("#fcount"); if (cnt) cnt.textContent = $$(`[${attr}]:not(.chip):not([hidden])`).length;
    window.ScrollTrigger?.refresh();
  }));
  const qc = new URLSearchParams(location.search).get("c");
  if (qc) $(`.chip[data-v="${CSS.escape(qc)}"]`)?.click();

  // gallery swap
  $$("[data-gallery]").forEach((g) => {
    const main = $(".main-img", g);
    $$(".thumbs img", g).forEach((t) => t.addEventListener("click", () => {
      main.src = t.dataset.full || t.src; main.alt = t.alt;
      $$(".thumbs img", g).forEach((x) => x.classList.toggle("on", x === t));
    }));
  });

  // hero slider
  const slides = $$(".sl"), cap = $("#cap"), dots = $$(".dots i");
  if (slides.length) {
    let i = 0;
    const show = (n) => { i = n; slides.forEach((s, j) => s.classList.toggle("on", j === n)); dots.forEach((d, j) => d.classList.toggle("on", j === n)); if (cap) cap.textContent = slides[n].dataset.c; };
    show(0); if (!still) setInterval(() => show((i + 1) % slides.length), 5200);
    dots.forEach((d, j) => d.addEventListener("click", () => show(j)));
  }

  // spotlight cards
  $$(".bt").forEach((c) => c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }));

  // cursor glow + magnetic buttons + tilt (fine pointers only)
  if (fine && !still) {
    const glow = $("#glow");
    if (glow) addEventListener("pointermove", (e) => { glow.style.opacity = 1; glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
    $$(".mag").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px)`; });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
    $$(".tilt").forEach((t) => {
      t.addEventListener("pointermove", (e) => { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`; });
      t.addEventListener("pointerleave", () => (t.style.transform = ""));
    });
  }
  // WhatsApp quick planner in hero -> prefilled custom form
  $("#quick")?.addEventListener("submit", (e) => {
    e.preventDefault(); const f = e.target; const q = new URLSearchParams({ destination: f.dest.value.trim(), travellers: f.pax.value.trim() });
    location.href = "/custom?" + q;
  });
}
