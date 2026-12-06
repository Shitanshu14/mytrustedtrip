# My Trusted Trip - Phase 1 website (Astro + Netlify)

## Local run
    npm install
    npm run dev        # http://localhost:4321
    npm run build      # output in dist/

## Edit content
- Phone, email, packages, destinations: `src/data/data.js`
- WhatsApp number also in `src/layouts/Base.astro` (window.PH) and `public/site.js` uses it
- Photos and logo: `public/img/`
- Colours and animations: `src/styles/global.css`
- Domain: `astro.config.mjs` (site)

## GitHub par daalna
1. github.com par New repository banao: name `mytrustedtrip`, Private, README/gitignore mat add karo.
2. Is folder me terminal kholo:
       git init
       git add .
       git commit -m "Phase 1 website"
       git branch -M main
       git remote add origin https://github.com/YOUR-USERNAME/mytrustedtrip.git
       git push -u origin main

## Netlify par deploy
1. app.netlify.com > Add new site > Import an existing project > GitHub > repo `mytrustedtrip`.
2. Build command `npm run build`, Publish directory `dist` (netlify.toml me already hai). Deploy dabao.
3. Domain: Site configuration > Domain management > Add domain `mytrustedtrip.com`.
   Domain registrar me DNS: `A` record `@` -> `75.2.60.5` (ya Netlify DNS ke nameservers use karo), `CNAME` `www` -> `YOUR-SITE.netlify.app`.
4. HTTPS: Domain management > HTTPS > Verify DNS / Provision certificate (free, automatic).
5. Har `git push` par site apne aap update ho jati hai.

## Phase 2 (baad me)
Supabase (leads, clients, itineraries, admin login) + Netlify Functions + /admin dashboard + PDF itinerary.
