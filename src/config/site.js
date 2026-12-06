// Single source of truth for brand, contact and SEO settings.
export const SITE = {
  name: "My Trusted Trip",
  tagline: "Your Trusted Travel Partner in Prayagraj",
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
  { href: "/", label: "Home" },
  { href: "/prayagraj", label: "Prayagraj", mega: true },
  { href: "/packages", label: "Packages" },
  { href: "/destinations", label: "Destinations" },
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" }
];
