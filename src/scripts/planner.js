import { DESTINATIONS } from "../data/destinations.js";
const NAME = Object.fromEntries(DESTINATIONS.map((d) => [d.slug, d.name]));
const HOURS = { "prayagraj varanasi": 3, "ayodhya varanasi": 4, "ayodhya prayagraj": 4 };
const STOPS = Object.fromEntries(DESTINATIONS.map((d) => [d.slug, d.stops]));
const $ = (s) => document.querySelector(s);
const root = $("[data-planner]"), form = root.querySelector("form");
const el = (tag, text, cls = "") => Object.assign(document.createElement(tag), { textContent: text, className: cls });
const hours = (a, b) => HOURS[[a, b].sort().join(" ")];
const leg = (a, b) => (hours(a, b) ? `about ${hours(a, b)} hrs by road` : "train or flight");
const boxes = [...form.querySelectorAll("[name=city]")];

// restore a shared plan from the link, e.g. #c=prayagraj.ayodhya&d=3&p=4&s=easy&r=1
const q = new URLSearchParams(location.hash.slice(1));
if (q.get("c")) {
  boxes.forEach((b) => (b.checked = q.get("c").split(".").includes(b.value)));
  form.days.value = q.get("d") || 4; form.pax.value = q.get("p") || 4;
  form.pace.value = q.get("s") === "easy" ? "easy" : "full"; form.reverse.checked = q.get("r") === "1";
}

function update() {
  let cities = boxes.filter((b) => b.checked).map((b) => b.value);
  if (!cities.length) { boxes[0].checked = true; cities = ["prayagraj"]; }
  if (cities.length > 6) cities = cities.slice(0, 6); // keeps a trip within the day limit
  if (form.reverse.checked) cities.reverse();
  boxes.forEach((b) => (b.disabled = !b.checked && cities.length >= 6));
  form.days.min = cities.length;
  const days = Math.max(cities.length, +form.days.value), easy = form.pace.value === "easy";
  const pax = Math.min(60, Math.max(1, Math.floor(+form.pax.value) || 1));
  form.days.value = days; $("#pl-dv").textContent = days;

  const share = cities.map(() => 1);
  for (let i = 0; i < days - cities.length; i++) share[i % cities.length]++;

  const route = [], list = [], text = [];
  cities.forEach((c, i) => {
    if (i) route.push(el("li", leg(cities[i - 1], c), "leg"));
    const li = el("li", ""); li.append(el("b", NAME[c]), el("div", `${share[i]} day${share[i] > 1 ? "s" : ""}`)); route.push(li);
    for (let d = 0; d < share[i]; d++) {
      let [m, a, e] = STOPS[c][d] || ["Free morning", "Shopping or a place of your choice", "Relaxed evening"];
      if (i && !d) [m, a] = [`Travel from ${NAME[cities[i - 1]]} (${leg(cities[i - 1], c)})`, m];
      else if (easy) a = "Rest at the hotel";
      const n = list.length + 1, day = el("li", ""), dl = el("dl", "");
      [["Morning", m], ["Afternoon", a], ["Evening", e]].forEach(([k, v]) => dl.append(el("dt", k), el("dd", v)));
      day.append(el("h3", `Day ${n}: ${NAME[c]}`), dl); list.push(day);
      text.push(`Day ${n} (${NAME[c]}): ${m}; ${a}; ${e}`);
    }
  });
  $("#pl-route").replaceChildren(...route); $("#pl-days").replaceChildren(...list);

  const title = `${cities.map((c) => NAME[c]).join(" to ")}, ${days} day${days > 1 ? "s" : ""}, ${easy ? "easy pace" : "full days"}`;
  $("#pl-wa").href = `https://wa.me/${root.dataset.ph}?text=${encodeURIComponent([`Hello! Please share a price for this trip: ${title}, ${pax} traveller(s).`, ...text].join("\n"))}`;
  const up = ["prayagraj", "varanasi", "ayodhya"].filter((c) => cities.includes(c)).map((c) => NAME[c]);
  const dest = cities.length === 1 ? NAME[cities[0]] : up.length !== cities.length ? "Multiple places" : up.length === 3 ? "Prayagraj, Varanasi & Ayodhya" : up.join(" & ");
  $("#pl-ask").href = `/contact?${new URLSearchParams({ destination: dest, travellers: pax, package: title })}`;
  history.replaceState(null, "", `#c=${cities.join(".")}&d=${days}&p=${pax}&s=${form.pace.value}&r=${form.reverse.checked ? 1 : 0}`);
}
form.addEventListener("input", update);
form.addEventListener("submit", (e) => e.preventDefault());
$("#pl-copy").addEventListener("click", async (e) => {
  try { await navigator.clipboard.writeText(location.href); e.target.textContent = "Link copied"; } catch { e.target.textContent = "Copy it from the address bar"; }
});
update();
