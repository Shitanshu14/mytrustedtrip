# Enhanced version: what changed

**Packages page**: city filter chips (All / Prayagraj / Varanasi / Ayodhya / Magh Mela), live count, `?city=` links, short highlights on each card, ItemList schema.
**Package page**: "Ask on WhatsApp" with the package name, Share button, "Similar plans", enquiry form pre-filled with the package and city, TouristTrip + price schema.
**City pages**: TouristDestination schema (attractions), "See all packages" link.
**Travel guide**: sticky in-page menu, saved packing checklist, trip-length picker, FAQ + FAQ schema.
**Form**: draft remembered on the device, validation on blur, accessible errors, no double submit.
**Mobile**: menu closes on tap / Esc / outside tap; floating WhatsApp and call bar hide while the form is on screen.
**Fixes and tidy-up**: 404 colour bug, manifest text and shortcuts, README, HSTS header, robots (`/thanks`), reduced-motion handling, preconnect to Wikimedia.

Changed files: `src/data/data.js`, `src/styles/site.css`, `src/scripts/main.js`, `src/layouts/Base.astro`, `src/components/{Cta,TripForm,Footer}.astro`, `src/pages/{packages/index,packages/[slug],[city],travel-guide,404}.astro`, `public/{manifest.webmanifest,robots.txt}`, `netlify.toml`, `README.md`.

## v12
New `/how-to-book` page and a 7-step animated booking journey (English + Hindi headings) on Home; "How to book" menu link; hover and open animations in `src/styles/motion.css`.

## v13
Day-wise sample plan page for all 14 tours (`/tours/...`, data in `src/data/tourPlans.js`); smoother card animations; fixed heart button separating from its card on hover.

## v14
Scroll journey (`ScrollStory.astro`) on city and India destination pages; soft page-to-page transition.

## v15
Cinematic scroll journey on every tour and package page (`src/data/wiki.js` picks photos).
