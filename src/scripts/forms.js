const $ = (s, r = document) => r.querySelector(s);
const waLink = (t) => `https://wa.me/${window.PH}?text=${encodeURIComponent(t)}`;
export function initForms() {
  const form = $("[data-form]"); if (!form) return;
  const qp = new URLSearchParams(location.search);
  ["destination", "travellers"].forEach((k) => { if (qp.get(k) && form.elements[k]) form.elements[k].value = qp.get(k); });
  const setErr = (el, msg) => { const f = el.closest(".field"); f.classList.toggle("err", !!msg); const em = $(".em", f); if (em && msg) em.textContent = msg; };
  const check = (el) => {
    const v = el.value; let msg = "";
    if (el.required && !v.trim()) msg = "This field is required";
    else if (el.name === "phone" && v && !/^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ""))) msg = "Enter a valid 10-digit mobile number";
    else if (el.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "Enter a valid email";
    setErr(el, msg); return !msg;
  };
  [...form.elements].forEach((el) => el.name && el.addEventListener("blur", () => check(el)));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.elements["bot-field"]?.value) return; // honeypot
    const fields = [...form.elements].filter((el) => el.name && !["bot-field", "form-name"].includes(el.name) && el.type !== "submit");
    const bad = fields.filter((el) => !check(el)); if (bad.length) { bad[0].focus(); return; }
    const btn = $("button[type=submit]", form); btn.disabled = true; btn.textContent = "Sending…";
    const d = Object.fromEntries(fields.map((el) => [el.name, el.value.trim()]));
    const text = [`Hello! ${form.dataset.intro || "Trip enquiry"}:`, `Name: ${d.name}`, d.destination && `Destination: ${d.destination}`, d.dates && `Dates: ${d.dates}`, d.travellers && `Travellers: ${d.travellers}`, d.budget && `Budget: ${d.budget}`, d.message && `Notes: ${d.message}`, `Phone: ${d.phone}`].filter(Boolean).join("\n");
    try { // stores the lead in Netlify Forms (works once deployed on Netlify)
      await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(form)).toString() });
    } catch (_) { /* WhatsApp fallback below still works */ }
    form.hidden = true; const ok = $("#ok"); ok.classList.add("show"); $("#okwa").href = waLink(text); ok.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
