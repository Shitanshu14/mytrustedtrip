import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initMotion() {
  const root = document.documentElement;
  if (root.classList.contains("reduced")) return; // CSS already shows everything
  gsap.registerPlugin(ScrollTrigger); window.ScrollTrigger = ScrollTrigger;

  // smooth scroll, wired to ScrollTrigger
  const lenis = new Lenis({ duration: 1.1, smoothWheel: true, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  const drawer = document.getElementById("drawer");
  if (drawer) new MutationObserver(() => (drawer.classList.contains("open") ? lenis.stop() : lenis.start())).observe(drawer, { attributes: true, attributeFilter: ["class"] });

  // hero intro: home has line-by-line h1; every other page just fades its [data-h] blocks in
  const lines = $$(".hero h1 .ln > span");
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  if (lines.length) tl.to(lines, { y: 0, duration: 1.1, stagger: .14 }, .1);
  if ($$("[data-h]").length) tl.to("[data-h]", { opacity: 1, y: 0, duration: .9, stagger: .1 }, lines.length ? .35 : .05);

  // scroll reveals via IntersectionObserver (robust to jumps, anchors and pinned sections)
  $$(".steps > *").forEach((el) => el.setAttribute("data-rv", ""));
  const io = new IntersectionObserver((es) => {
    const vis = es.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!vis.length) return; vis.forEach((t) => io.unobserve(t));
    gsap.to(vis, { opacity: 1, x: 0, y: 0, scale: 1, duration: .95, ease: "power3.out", stagger: .09, overwrite: true, clearProps: "transform,opacity", onComplete: () => vis.forEach((t) => t.classList.add("rvd")) });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
  $$("[data-rv]").forEach((el) => io.observe(el));
  setTimeout(() => $$("[data-rv]").forEach((el) => { if (getComputedStyle(el).opacity === "0" && el.getBoundingClientRect().top < innerHeight) el.classList.add("rvd"); }), 3500);

  // counters
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suf || "", o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v) + suf) });
  }), { threshold: .4 });
  $$("[data-count]").forEach((el) => cio.observe(el));

  // parallax images
  $$("[data-parallax]").forEach((img) => gsap.fromTo(img, { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));

  // cinematic video frame opens up as you scroll into it
  $$(".cine-frame").forEach((f) => gsap.fromTo(f, { clipPath: "inset(9% 7% round 32px)" }, { clipPath: "inset(0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: f, start: "top 88%", end: "top 20%", scrub: true } }));

  // pinned horizontal gallery (desktop); native swipe carousel on mobile
  ScrollTrigger.matchMedia({
    "(min-width: 1024px)": () => {
      $$(".hs").forEach((sec) => {
        const track = sec.querySelector(".car"); if (!track) return;
        const dist = () => Math.max(0, track.scrollWidth - sec.querySelector(".w").clientWidth + 40);
        if (dist() < 40) return;
        gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: sec, start: "top top+=72", end: () => "+=" + dist(), pin: true, scrub: .7, invalidateOnRefresh: true, anticipatePin: 1 } });
      });
    }
  });

  addEventListener("load", () => ScrollTrigger.refresh());
}
