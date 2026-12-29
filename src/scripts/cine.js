const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const slow = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || "");
const bar = document.body.appendChild(Object.assign(document.createElement("div"), { className: "cine-bar" }));
addEventListener("scroll", () => { bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; }, { passive: true });

// hero video loads only after the page is ready, so the poster paints first
const v = document.querySelector("video[data-hero]");
if (v && !calm && !slow && innerWidth <= 900) {
  v.addEventListener("playing", () => v.classList.add("on"));
  const go = () => { v.src = innerWidth <= 720 ? v.dataset.srcM : v.dataset.src; v.muted = true; v.play().catch(() => {}); };
  document.readyState === "complete" ? go() : addEventListener("load", go, { once: true });
}

// floating diya embers, drawn only while the hero is visible
const c = document.querySelector("[data-embers]");
if (c && !calm && !slow) {
  const x = c.getContext("2d"); let w, h, id = 0;
  const size = () => { w = c.width = c.clientWidth; h = c.height = c.clientHeight; };
  size(); addEventListener("resize", size);
  const p = Array.from({ length: innerWidth < 720 ? 22 : 55 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + .6, s: Math.random() * .0012 + .0004 }));
  const draw = (t) => {
    x.clearRect(0, 0, w, h); x.fillStyle = "#ffc46b";
    for (const e of p) { e.y -= e.s; if (e.y < 0) e.y = 1; x.globalAlpha = e.y * .8; x.beginPath(); x.arc(e.x * w + Math.sin(t / 900 + e.r * 9) * 12, e.y * h, e.r, 0, 7); x.fill(); }
    id = requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => { cancelAnimationFrame(id); if (e.isIntersecting) id = requestAnimationFrame(draw); }).observe(c);
}
