// Single source of truth for brand, contact and SEO settings.
export const SITE = {
  name: "My Trusted Trip",
  tagline: "Complete Prayagraj · Varanasi · Ayodhya tours, planned with care",
  url: "https://mytrustedtrip.com",
  phone: "919450500959",
  phoneDisplay: "9450500959",
  phone2: "917380695747",
  phone2Display: "7380 69 57 47",
  email: "Mytrustedtrip@gmail.com",
  city: "Prayagraj",
  region: "Uttar Pradesh",
  country: "IN",
  ogImage: "/img/og-image.jpg",
  hours: "Daily, 8:00 AM – 9:00 PM",
  geo: { lat: 25.4358, lng: 81.8463 }
};
export const wa = (t) => `https://wa.me/${SITE.phone}?text=${encodeURIComponent(t)}`;
export const abs = (path = "/") => new URL(path, SITE.url).href;
export const NAV = [
  { href: "/prayagraj", label: "Prayagraj" },
  { href: "/varanasi", label: "Varanasi" },
  { href: "/ayodhya", label: "Ayodhya" },
  { href: "/magh-mela", label: "Magh Mela" },
  { href: "/packages", label: "Packages" },
  { href: "/senior-care", label: "Senior care" },
  { href: "/about", label: "About" }
];
