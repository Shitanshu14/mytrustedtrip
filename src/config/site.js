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
  geo: { lat: 25.4358, lng: 81.8463 },
  social: {
    instagram: "https://www.instagram.com/mytrustedtrip?avpt=MWl0NnphcndwenVheA==",
    facebook: "https://www.facebook.com/share/1Ff3DLpetu/?mibextid=wwXIfr",
    twitter: "https://x.com/mytrustedtrip?s=11",
    linkedin: "https://www.linkedin.com/company/mytrustedtrip/",
    map: "https://maps.app.goo.gl/sdfT4AHULe5hVEkn6?g_st=ic"
  }
};
export const SOCIALS = [
  { key: "instagram", label: "Instagram", href: SITE.social.instagram, d: "M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.2-3.2a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" },
  { key: "facebook", label: "Facebook", href: SITE.social.facebook, d: "M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8S15.600 3.600 14.400 3.600c-2.600 0-4.300 1.600-4.300 4.400v2.500H7.300v3.300h2.800V22h3.400Z" },
  { key: "twitter", label: "X (Twitter)", href: SITE.social.twitter, d: "M17.800 3h3.200l-7 8 8.200 10.800h-6.400l-5-6.500L5 21.800H1.800l7.500-8.600L1.500 3h6.600l4.500 6 5.200-6Zm-1.100 16.900h1.800L7.100 4.800H5.200l11.500 15.100Z" },
  { key: "linkedin", label: "LinkedIn", href: SITE.social.linkedin, d: "M4.500 3A2.500 2.500 0 1 1 4.500 8 2.500 2.500 0 0 1 4.500 3ZM2.300 9.600h4.400V22H2.300V9.600Zm7.200 0h4.200v1.700h.1c.6-1.100 2-2 4.100-2 4.400 0 5.200 2.900 5.200 6.600V22h-4.400v-5.300c0-1.300 0-2.900-1.800-2.900s-2 1.400-2 2.800V22H9.500V9.600Z" },
  { key: "map", label: "Google Maps", href: SITE.social.map, d: "M12 2a7 7 0 0 0-7 7c0 5.200 7 13 7 13s7-7.800 7-13a7 7 0 0 0-7-7Zm0 9.500A2.500 2.500 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5Z" }
];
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
