import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({ site: 'https://mytrustedtrip.com', trailingSlash: "ignore", build: { format: "directory" }, integrations: [sitemap({ filter: (p) => !p.includes("/thanks") && !p.includes("/admin") })] });
