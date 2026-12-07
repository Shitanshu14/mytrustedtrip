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

  // hero background video: live place caption, pause control, saves battery when off-screen
  const hv = $("#heroVid"), hcap = $("#hcap"), hpp = $("#hpp");
  if (hv) {
    const marks = [[0, "Triveni Sangam, Mahakumbh"], [3.6, "Boats at the Sangam"], [7, "Evening Ganga aarti"], [10.2, "Bade Hanuman Ji Mandir"], [14.8, "Ghats at dusk"], [17.8, "Adi Shankar Viman Mandapam"], [21.4, "Akbar Fort"], [24.6, "Heritage gateway"], [27.6, "Ancient temples"], [31, "Mughal-era monument"], [34, "Allahabad Museum"], [37, "Lalita Devi Mandir"]];
    let cur = 0, userPaused = false;
    hv.addEventListener("timeupdate", () => {
      let n = 0; for (let i = 0; i < marks.length; i++) if (hv.currentTime >= marks[i][0]) n = i;
      if (n === cur || !hcap) return; cur = n;
      hcap.parentElement.classList.add("sw");
      setTimeout(() => { hcap.textContent = marks[n][1]; hcap.parentElement.classList.remove("sw"); }, 180);
    });
    const setPaused = (p) => { userPaused = p; p ? hv.pause() : hv.play().catch(() => {}); hpp?.setAttribute("aria-pressed", p); hpp?.setAttribute("aria-label", p ? "Play background video" : "Pause background video"); };
    hpp?.addEventListener("click", () => setPaused(!userPaused));
    if (still || navigator.connection?.saveData) { hv.removeAttribute("autoplay"); hv.pause(); userPaused = true; }
    new IntersectionObserver(([e]) => { if (userPaused) return; e.isIntersecting ? hv.play().catch(() => {}) : hv.pause(); }, { threshold: 0.05 }).observe(hv);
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

// places search (works together with the category chips)
export function initPlaces() {
  const q = document.getElementById("psearch"); if (!q) return;
  const cards = [...document.querySelectorAll(".pgrid [data-q]")], empty = document.getElementById("pempty"), cnt = document.getElementById("fcount");
  const run = () => {
    const v = q.value.trim().toLowerCase(), cat = document.querySelector(".ptool .chip.on")?.dataset.v || "all"; let n = 0;
    cards.forEach((c) => { const ok = (cat === "all" || c.dataset.c === cat) && (!v || c.dataset.q.includes(v)); c.hidden = !ok; if (ok) n++; });
    if (cnt) cnt.textContent = n; empty?.classList.toggle("on", n === 0); window.ScrollTrigger?.refresh();
  };
  q.addEventListener("input", run);
  document.querySelectorAll(".ptool .chip").forEach((b) => b.addEventListener("click", () => setTimeout(run, 0)));
}
export function initTabs() {
  document.querySelectorAll("[data-tabs]").forEach((box) => {
    const btns = [...box.querySelectorAll("[role=tab]")], panes = [...box.querySelectorAll(".plan")];
    btns.forEach((b, i) => b.addEventListener("click", () => { btns.forEach((x, j) => x.setAttribute("aria-selected", j === i)); panes.forEach((p, j) => p.classList.toggle("on", j === i)); window.ScrollTrigger?.refresh(); }));
  });
}

// lazy, in-view-only video (saves data; honours reduced motion and Save-Data)
export function initLazyVideo() {
  const vids = [...document.querySelectorAll("[data-lazyvid]")]; if (!vids.length) return;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches || navigator.connection?.saveData;
  if (reduce) return; // poster stays
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src) { v.src = innerWidth <= 720 ? v.dataset.srcM : v.dataset.src; v.load(); }
      v.play().catch(() => {});
    } else v.pause();
  }), { rootMargin: "200px 0px", threshold: 0.15 });
  vids.forEach((v) => io.observe(v));
}
