// Pricing logic. Same as the team's Excel sheet: (km x rate + toll + nights x night charge) x (1 + margin), rounded up.
// Hotel, meals, guide and helper are optional add-ons; their rates stay 0 until the owner fills them in "Rates".
export const DEFAULT_RATES = {
  vehicles: [{ name: "Swift", cap: 4, rate: 10 }, { name: "Ertiga", cap: 7, rate: 13 }, { name: "17-Seater Traveller", cap: 17, rate: 22 }],
  routes: {
    prayagraj: { km: 20, toll: 0 }, varanasi: { km: 280, toll: 800 },
    ayodhya: { km: 370, toll: 800 }, both: { km: 540, toll: 1500 }
  },
  margin: 20, night: 250, roundTo: 50, minKmDay: 0,
  hotel: { budget: 0, standard: 0, premium: 0 }, meal: 0, guide: 0, helper: 0
};
export const ROUTE_NAMES = { prayagraj: "Prayagraj Local", varanasi: "Varanasi", ayodhya: "Ayodhya", both: "Varanasi + Ayodhya" };
export const PLACES = [["prayagraj", "Prayagraj Local"], ["varanasi", "Varanasi"], ["ayodhya", "Ayodhya"]];
export const HOTELS = [["none", "No hotel"], ["budget", "Budget"], ["standard", "Standard"], ["premium", "Premium"]];

export const newTrip = () => ({
  name: "", phone: "", pickup: "", date: "", places: ["prayagraj"], vehicle: "Swift", cars: 1,
  persons: 2, days: 1, hotel: "none", rooms: 1, meals: false, guide: false, helper: false,
  extra: 0, discount: 0, notes: "", plan: [], edited: false
});

const n = (v) => (Number.isFinite(+v) && +v > 0 ? +v : 0);

export function price(trip, rates = DEFAULT_RATES) {
  const r = { ...DEFAULT_RATES, ...rates };
  const has = (p) => trip.places.includes(p);
  const days = Math.min(30, Math.max(1, Math.floor(n(trip.days)))), nights = days - 1;
  const persons = Math.floor(n(trip.persons)), cars = Math.max(1, Math.floor(n(trip.cars)));
  const v = r.vehicles.find((x) => x.name === trip.vehicle) || r.vehicles[0];
  const legs = [];
  if (has("prayagraj")) legs.push(r.routes.prayagraj);
  if (has("varanasi") && has("ayodhya")) legs.push(r.routes.both);
  else if (has("varanasi")) legs.push(r.routes.varanasi);
  else if (has("ayodhya")) legs.push(r.routes.ayodhya);
  const routeKm = legs.reduce((s, l) => s + n(l.km), 0), toll = legs.reduce((s, l) => s + n(l.toll), 0);
  const km = legs.length ? Math.max(routeKm, n(r.minKmDay) * days) : 0;

  const lines = [
    [`Vehicle: ${km} km × ₹${v.rate}${cars > 1 ? ` × ${cars}` : ""}`, km * n(v.rate) * cars],
    ["Toll + parking", toll * cars],
    [`Driver night charge (${nights} nights)`, nights * n(r.night) * cars],
    ["Hotel", trip.hotel !== "none" ? n(r.hotel[trip.hotel]) * n(trip.rooms) * nights : 0],
    ["Meals", trip.meals ? n(r.meal) * persons * days : 0],
    ["Guide", trip.guide ? n(r.guide) * days : 0],
    ["Helper / wheelchair", trip.helper ? n(r.helper) * days : 0],
    ["Extra charges", n(trip.extra)]
  ].filter(([, amt]) => amt > 0);
  const cost = lines.reduce((s, [, amt]) => s + amt, 0);
  const step = n(r.roundTo) || 1;
  const gross = Math.ceil((cost * (1 + n(r.margin) / 100)) / step - 1e-9) * step;
  const total = Math.max(0, gross - n(trip.discount));

  let error = "";
  if (!legs.length) error = "Choose at least one destination.";
  else if (!persons) error = "Enter the number of travellers.";
  else if (persons > n(v.cap) * cars) error = "Too many travellers. Choose a bigger vehicle or add more vehicles.";
  else if (has("varanasi") && has("ayodhya") && days < 3) error = "Plan at least 3 days to cover both cities.";

  else if (trip.hotel !== "none" && nights && !n(trip.rooms)) error = "Enter the number of hotel rooms.";

  const warnings = [];
  if (trip.hotel !== "none" && nights && !n(r.hotel[trip.hotel])) warnings.push("Hotel rate is not set, so it is not included in the price.");
  if (trip.meals && !n(r.meal)) warnings.push("Meal rate is not set, so it is not included in the price.");
  if (trip.guide && !n(r.guide)) warnings.push("Guide rate is not set, so it is not included in the price.");
  if (trip.helper && !n(r.helper)) warnings.push("Helper rate is not set, so it is not included in the price.");

  if (!error && n(trip.discount) > gross - cost) warnings.push("The discount is higher than the margin. This package will make a loss.");

  return { days, nights, km, cost, lines, total, margin: total - cost, perPerson: persons ? Math.ceil(total / persons) : 0, error, warnings };
}

const PLAN = {
  prayagraj: ["Triveni Sangam boat ride, Bade Hanuman Ji darshan, evening ghat", "Akbar Fort, Shankar Viman Mandapam, Lalita Devi darshan"],
  varanasi: ["Drive to Varanasi, Kashi Vishwanath darshan, Dashashwamedh Ghat aarti", "Sunrise boat ride, Sarnath, local market"],
  ayodhya: ["Drive to Ayodhya, Shri Ram Janmabhoomi darshan, Saryu aarti", "Hanuman Garhi, Kanak Bhawan"]
};
// Keeps the team's own wording when the number of days changes.
export function fitPlan(plan, days) {
  const d = Math.max(1, Math.min(30, Math.floor(+days) || 1));
  const out = plan.slice(0, d);
  while (out.length < d) out.push("Free day / local darshan as per your wish");
  return out;
}
export const fitVehicle = (vehicles, persons) => [...vehicles].sort((a, b) => a.cap - b.cap).find((v) => v.cap >= persons) || [...vehicles].sort((a, b) => b.cap - a.cap)[0];

// Day-wise draft: every chosen city gets a day first, spare days are shared out after that.
export function autoPlan(places, days) {
  const order = PLACES.map(([k]) => k).filter((k) => places.includes(k));
  if (!order.length) return [];
  const d = Math.max(1, Math.min(30, Math.floor(+days) || 1));
  let slots = order.map((k) => [k, 0]);
  if (d > order.length) {
    const extra = order.flatMap((k) => [[k, 1]]).slice(0, d - order.length);
    slots = order.flatMap((k) => [[k, 0], ...extra.filter(([x]) => x === k)]);
  }
  const out = slots.slice(0, d).map(([k, i]) => PLAN[k][i]);
  if (d < order.length) out[d - 1] = order.slice(d - 1).map((k) => PLAN[k][0]).join("; ");
  while (out.length < d) out.push("Free day / local darshan as per your wish");
  out[0] = "Pickup. " + out[0];
  out[d - 1] += ". Drop.";
  return out;
}
