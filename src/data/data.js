import { SITE, wa } from "../config/site.js";
export { wa };
// Photos from Wikimedia Commons (free licences, credited in the footer). Swap any with your own file path later.
const WM = (f, w = 1400) => "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(f.replace(/ /g, "_")) + "?width=" + w;
const L = (k) => `/img/places/${k}-lg.webp`;
const V = { sun: WM("Varanasi Sunrise.jpg"), boats: WM("Boats of Varanasi 01.jpg"), scindia: WM("Scindia Ghat in morning, Varanasi, Uttar Pradesh, India (2012).jpg"), sunset: WM("Varanasi, India, Ganges before sunset.jpg"), aarti: WM("Ganga aarati Varanasi.jpg"), assi: WM("Morning view of Assi Ghat in Varanasi.jpg"), assi2: WM("Assi ghat01.jpg"), kv: WM("Annapurna Entrance of kashi vishwanath temple.jpg"), sarnath: WM("Dhamek Stupa 4.JPG"), food: WM("Litti 01.jpg") };
const A = { ram: WM("Ram Janmbhoomi Mandir, Ayodhya Dham.jpg", 1000), kanak: WM("Kanak Bhawan.jpg", 1000), saryu: WM("Sarayu River night view, Ayodhya 001.jpg") };
export const SLIDES = { prayagraj: [L("fort-river"), L("triveni-1"), L("saraswati-ghat"), L("anand-bhawan"), L("khusro-bagh"), L("shankar-viman")], varanasi: [V.sun, V.boats, V.scindia, V.sunset, V.aarti], ayodhya: [A.ram, A.saryu, A.kanak], magh: [L("triveni-1"), L("ganga-aarti"), L("saraswati-ghat"), L("fort-river")] };
export const IMG = { V, A, L };
export const inr = (n) => (n ? "₹" + n.toLocaleString("en-IN") : "Price on request");
// Photos: Prayagraj/Magh Mela use existing files. Drop real Varanasi/Ayodhya photos at the paths below (see README); until then a styled placeholder shows.
export const CITIES = [
{ id:"prayagraj", n:"Prayagraj", tag:"Sangam · Magh Mela · Heritage", g:"p", img:"/img/places/fort-river-lg.webp", slides:SLIDES.prayagraj,
  intro:"Where the Ganga, Yamuna and the unseen Saraswati meet. Our home city, so our team knows the best hours, quiet corners and the right guide.",
  spots:[["Triveni Sangam boat ride","Sunrise or afternoon boat to the holy confluence and bathing point.",L("triveni-1")],["Bade Hanuman Ji Mandir","The famous reclining Hanuman near the Sangam.",L("bade-hanuman")],["Adi Shankar Viman Mandapam","Tall South-Indian style temple with a beautiful dusk view.",L("shankar-viman")],["Akbar Fort & Patalpuri","Riverside Mughal fort and the ancient Akshayavat area.",L("fort-gate")],["Lalita Devi Shaktipeeth","A calm, much-loved temple of the Devi.",L("lalita-devi")],["Evening Ganga aarti","Lamps and bells on the ghat, a quiet end to the day.",L("ganga-aarti")]] },
{ id:"varanasi", n:"Varanasi", tag:"Kashi · Ganga aarti · Ghats", g:"v", img:V.sun, slides:SLIDES.varanasi,
  intro:"Kashi, the city of Shiva. Sunrise boat on the ghats, the grand Kashi Vishwanath Dham and the evening Ganga aarti, with a guide who explains what you see.",
  spots:[["Kashi Vishwanath Dham","Darshan with timings planned around crowds and a helper for elders.",V.kv],["Dashashwamedh Ghat aarti","The evening Ganga aarti, seated viewing arranged where possible.",V.aarti],["Sunrise boat ride","A calm morning boat along Assi to Manikarnika ghats.",V.assi],["Sarnath","Where the Buddha gave his first sermon; peaceful and easy to walk.",V.sarnath],["Sankat Mochan & Kal Bhairav","Two of Kashi's most visited temples.",V.assi2],["Kashi lanes & food","Kachori-sabzi, lassi, malaiyyo (in winter) and silk shopping.",V.food]] },
{ id:"ayodhya", n:"Ayodhya", tag:"Ram Mandir · Saryu · Hanuman Garhi", g:"a", img:A.ram, slides:SLIDES.ayodhya,
  intro:"The birthplace of Shri Ram. Darshan at the grand Ram Mandir, the Saryu ghats and Hanuman Garhi, planned at an easy pace with entry and queue guidance.",
  spots:[["Shri Ram Janmabhoomi Mandir","Darshan guidance: timings, entry rules and what you can carry.",A.ram],["Hanuman Garhi","The hill temple of Hanuman; steps, so we plan help for elders.",A.saryu],["Kanak Bhawan","A beautiful, quiet palace-temple of Sita-Ram.",A.kanak],["Saryu Ghat & Ram ki Paidi","Evening aarti and a peaceful walk by the river.",A.saryu],["Nageshwarnath Temple","One of Ayodhya's oldest Shiva temples.",A.kanak],["Local meals","Simple sattvic thalis and sweets near the temple area.",A.ram]] }
];
export const city = (id) => CITIES.find((c) => c.id === id);
export const SERVICES = [
["🏨","Hotels","Clean, well-located stays matched to your budget. Lift or ground-floor rooms for elders on request."],
["🚗","Car & driver","AC sedan, SUV or tempo traveller with a verified driver for the full trip, pickup to drop."],
["🧭","Local guide","A guide at each city who explains the stories, timings and rules. Optional, and you can skip it."],
["🍽️","Meals","Pure-veg meals planned on the way: sattvic, Jain or no onion-garlic on request."],
["🎟️","Darshan help","Entry rules, timings, best hours and queue guidance for every temple and ghat."],
["📞","Support on call","One number from first message to drop-off. If plans change on the road, we sort it out."]];
export const ELDER = [
["Easy-entry AC cars","Higher-seat or easy-boarding cars; the driver helps with getting in and out and with luggage."],
["A relaxed pace","Shorter days, rest breaks and no rushed darshan. We plan the timing, not the crowd."],
["Wheelchair & helper","Wheelchair, porter or e-rickshaw help at temples and ghats, arranged on request."],
["Boat & ghat assistance","A helper for steps and boats, and the calmest hours chosen for the ghats."],
["Simple, safe meals","Hot veg meals, sattvic or Jain options, and water and snack stops built into the day."],
["Comfortable stays","Ground-floor or lift rooms near the temple area, so there is less walking."],
["Hospital and pharmacy info","Nearest hospital and pharmacy details shared for each city before you travel."],
["A coordinator on call","One person who knows your plan. Family at home can also be kept updated."]];
export const PKGS = [
{slug:"prayagraj-one-day",c:"prayagraj",n:"Prayagraj One-Day Darshan",du:"1 Day",p:2499,img:L("fort-river"),pts:["Pickup from your hotel or station","Triveni Sangam boat ride","Bade Hanuman Ji darshan","Evening ghat visit and drop"]},
{slug:"prayagraj-heritage-2d",c:"prayagraj",n:"Prayagraj Heritage & Spiritual",du:"1N/2D",p:5999,img:L("bade-hanuman"),pts:["Hotel check-in and Sangam boat ride","Temples, fort and city tour with guide","Local meals and drop"]},
{slug:"varanasi-3d",c:"varanasi",n:"Varanasi Ghats & Kashi Darshan",du:"2N/3D",p:null,img:V.assi,pts:["Arrival, hotel and evening Ganga aarti","Sunrise boat, Kashi Vishwanath and Sarnath","Meals, guide and drop"]},
{slug:"ayodhya-2d",c:"ayodhya",n:"Ayodhya Ram Darshan",du:"1N/2D",p:null,img:A.ram,pts:["Ram Mandir darshan with entry guidance","Hanuman Garhi, Kanak Bhawan, Saryu aarti","Hotel, meals and car with driver"]},
{slug:"kashi-ayodhya-4d",c:"varanasi",n:"Varanasi & Ayodhya Yatra",du:"3N/4D",p:null,img:V.aarti,pts:["Varanasi: ghats, aarti and Kashi Vishwanath","Drive to Ayodhya, Ram Mandir and Saryu","Hotels, guide, meals and drop"]},
{slug:"triveni-yatra-5d",c:"prayagraj",n:"Prayagraj–Varanasi–Ayodhya Yatra",du:"4N/5D",p:14999,img:L("triveni-1"),pts:["Prayagraj: Sangam and Lete Hanuman Ji","Drive to Varanasi, aarti and Kashi Vishwanath","Drive to Ayodhya, Ram Mandir and drop"]},
{slug:"magh-mela-stay",c:"prayagraj",n:"Magh Mela Stay & Snan",du:"2N/3D",p:null,img:L("saraswati-ghat"),pts:["Stay close to the Sangam area","Car and helper for snan day, planned early","Meals, guide and a calm itinerary for elders"]}
];
export const FAQ = [
["Which cities do you cover?","Prayagraj, Varanasi and Ayodhya, together or one at a time. Pickup and drop can be from Prayagraj, Varanasi, Ayodhya, Lucknow or any station and airport."],
["What is included in a package?","Hotel, car with driver, a local guide, meals and a day-wise plan. You tell us what you want included and we price exactly that."],
["Do you help elderly travellers?","Yes. We plan a slower pace, easy-entry cars, wheelchair or helper support at temples and ghats on request, and simple meals. See our senior care page."],
["How soon do I get a plan?","Share your dates and group on WhatsApp and a planner sends a day-wise plan within 24 hours. You pay only after you approve it."],
["When is Magh Mela?","Magh Mela is held at the Sangam every year, usually from Paush Purnima in January to Maha Shivratri. We confirm the bathing dates for your year before you book."]];
export const STEPS = [["Tell us","Cities, dates, group size and any elders."],["Get a plan","Day-wise plan with hotel, car, guide and meals in 24 hours."],["Approve & pay","Pay only when you are happy with the plan."],["Travel with support","One coordinator on call through the trip."]];
