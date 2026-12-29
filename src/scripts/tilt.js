if (matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches)
  document.querySelectorAll("a.card:not(.hp-c a)").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 5 + "deg");
      c.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 5 + "deg");
      c.classList.add("tilt");
    });
    c.addEventListener("pointerleave", () => c.classList.remove("tilt"));
  });
