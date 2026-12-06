import { SITE, wa } from "../config/site.js";
export { wa };
export const PHONE = SITE.phone, EMAIL = SITE.email;
export const inr = (n) => "₹" + n.toLocaleString("en-IN");
export const IM = { hero:"/img/hero.jpg", ghat:"/img/ghat.jpg", sangam:"/img/places/triveni-1.jpg", sangam2:"/img/places/triveni-2.jpg", hanuman:"/img/places/bade-hanuman.jpg", shankar:"/img/places/shankar-viman.jpg", fort:"/img/places/fort-gate.jpg", lalita:"/img/places/lalita-devi.jpg", p1:"/img/places/triveni-2.jpg", p2:"/img/places/bade-hanuman.jpg", p3:"/img/places/shankar-viman.jpg" };
export const D = [
{id:"prayagraj",n:"Prayagraj",e:"🛕",t:"India",img:"ghat",best:"Oct–Mar (Magh Mela and Kumbh seasons are special)",days:"1–3 days",h:"Triveni Sangam boat ride, Lete Hanuman Ji Mandir, Sangam Ghat"},
{id:"kashi",n:"Varanasi & Ayodhya",e:"🪔",t:"India",img:"hero",best:"Oct–Mar",days:"4–5 days",h:"Ganga aarti, Kashi Vishwanath, Ram Mandir"},
{id:"kashmir",n:"Kashmir",e:"🏔️",t:"India",best:"Apr–Oct, snow in Dec–Feb",days:"6–7 days",h:"Dal Lake shikara, Gulmarg, Pahalgam"},
{id:"goa",n:"Goa",e:"🏖️",t:"India",best:"Nov–Feb",days:"4–5 days",h:"Beaches, Old Goa, sunset cruise"},
{id:"kerala",n:"Kerala",e:"🌴",t:"India",best:"Sep–Mar",days:"6–7 days",h:"Munnar, Alleppey houseboat, Thekkady"},
{id:"dubai",n:"Dubai",e:"🌆",t:"International",best:"Nov–Mar",days:"5 days",h:"Burj Khalifa, desert safari, marina cruise"}];
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const P = [
["prayagraj","Prayagraj One-Day Darshan","1 Day","family",2499,"ghat",["ghat","sangam","hanuman","hero"],["Pickup from your hotel or station","Triveni Sangam boat ride and holy dip","Lete Hanuman Ji Mandir darshan","Sangam Ghat evening, drop-off"]],
["prayagraj","Prayagraj Heritage & Spiritual (2 Days)","1N/2D","pilgrim",5999,"hanuman",["hanuman","ghat","sangam","hero"],["Arrival, hotel check-in, Sangam boat ride","Local temples, heritage sites and guided city tour","Departure with local shopping stop"]],
["prayagraj","Prayagraj Family Tour","2N/3D","family",8999,"sangam",["sangam","hanuman","ghat","hero"],["Arrival and Triveni Sangam sunset","Full-day sightseeing with expert local guide","Free morning, check-out and drop"]],
["kashi","Prayagraj–Varanasi–Ayodhya Yatra","4N/5D","pilgrim",14999,"hero",["hero","ghat","hanuman","sangam"],["Prayagraj: Sangam and Lete Hanuman Ji","Drive to Varanasi, evening Ganga aarti","Kashi Vishwanath and ghats","Drive to Ayodhya, Ram Mandir darshan","Departure"]],
["kashmir","Kashmir Paradise","6N/7D","honeymoon",32999,0,[],["Arrival in Srinagar, Dal Lake shikara","Srinagar sightseeing","Gulmarg gondola","Pahalgam valley","Sonmarg day trip","Leisure and shopping"]],
["kerala","Kerala Backwaters","5N/6D","honeymoon",24999,0,[],["Arrival in Kochi","Munnar tea gardens","Thekkady wildlife","Alleppey houseboat stay","Leisure beach day"]],
["goa","Goa Friends Getaway","4N/5D","group",14999,0,[],["Arrival and North Goa beaches","Old Goa and South Goa","Water sports and sunset cruise","Free day"]],
["dubai","Dubai Delight","4N/5D","budget",49999,0,[],["Arrival and marina cruise","City tour and Burj Khalifa","Desert safari with dinner","Shopping day"]]
].map(([d,n,du,c,p,im,g,it]) => ({slug:slug(n),d,n,du,c,p,im,g,it}));
export const dest = (id) => D.find((x) => x.id === id);
export const svc = [["🚕","Taxi & Car Rental","Clean cars, verified drivers"],["🏨","Hotel Booking","Stays for every budget"],["📍","Prayagraj Tour Guide","Local stories, no rush"],["🗺️","Custom Itinerary","Planned around you"],["🧳","Travel Packages","India and abroad"]];
export const faqs = [["How fast will I get a quote?","Share your details on WhatsApp and we send a day-wise itinerary within 24 hours."],["How do I pay?","Once you like the itinerary, we confirm on WhatsApp and you pay by bank transfer or UPI. There is no online payment on this site."],["Do you offer taxi and hotel booking in Prayagraj?","Yes. Taxi and car rental, hotel booking, local guides and custom itineraries are all available."],["Can I customise a package?","Absolutely. Hotels, dates and activities can all be changed to suit your budget."]];

export const sm = (src) => (src && src.includes("/places/") ? src.replace(".jpg", "-sm.webp") : src);
