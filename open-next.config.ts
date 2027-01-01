import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

const config = {
  ...defineCloudflareConfig({
    incrementalCache: staticAssetsIncrementalCache,
    // Бэлэн хуудсыг (нүүр, загварууд) Next.js серверийг ажиллуулалгүй шууд өгнө.
    enableCacheInterception: true,
  }),
  // `npm run build` нь OpenNext-ийг ажиллуулдаг тул Next.js-ийг энд шууд дуудна.
  buildCommand: "npx next build",
};

export default config;
