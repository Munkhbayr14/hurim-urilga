import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Messenger, Viber зэрэг апп линкний зураг, гарчгийг зөвхөн <head>-ээс уншдаг. Бүгдийг нь нэрээр нь таних боломжгүй тул үргэлж тэнд гаргана.
  htmlLimitedBots: /.*/,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Засварлах линк хаягтаа нууц түлхүүртэй тул гадагш дамжуулахгүй.
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;

initOpenNextCloudflareForDev();
