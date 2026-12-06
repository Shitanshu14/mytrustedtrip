const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wa = (t) => `https://wa.me/${window.PH}?text=${encodeURIComponent(t)}`;
const inr = (x) => "₹" + (Math.round(x / 500) * 500).toLocaleString("en-IN");

export function initTools() {
  // cost estimator (sample rates)
  const e1 = $("#e1"); if (e1) {
    const e2 = $("#e2"), e3 = $("#e3"), out = $("#eo"), link = $("#ew");
    const calc = () => {
      const n = +e1.value, d = +e2.value, h = +e3.value;
      $("#o1").textContent = n; $("#o2").textContent = d;
      const t = Math.ceil(n / 2) * d * h + Math.ceil(n / 4) * (d + 1) * 2200 + n * 800 * (d + 1);
      out.textContent = `${inr(t * .9)} – ${inr(t * 1.15)}`;
      link.href = wa(`Hello! Estimate for ${n} travellers, ${d} nights, hotel rate ₹${h}/room/night: ${out.textContent}. Please send an exact quote.`);
    };
    [e1, e2, e3].forEach((x) => x.addEventListener("input", calc)); calc();
  }

  // WhatsApp chat demo
  const chat = $("[data-chat]"); if (chat) {
    const msgs = $$(".msg", chat); let timers = [];
    const play = () => {
      timers.forEach(clearTimeout); timers = []; msgs.forEach((m) => m.classList.remove("in")); $(".typing-row", chat)?.remove();
      let t = 400;
      msgs.forEach((m) => {
        if (m.classList.contains("bot")) {
          timers.push(setTimeout(() => { const ty = document.createElement("div"); ty.className = "msg bot typing-row in"; ty.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; m.before(ty); }, t));
          t += 1100; timers.push(setTimeout(() => { $(".typing-row", chat)?.remove(); m.classList.add("in"); }, t));
        } else timers.push(setTimeout(() => m.classList.add("in"), t));
        t += 1200;
      });
    };
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { play(); o.disconnect(); } }, { threshold: .4 }).observe(chat);
    $("#replay")?.addEventListener("click", play);
  }
}
