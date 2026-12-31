import type { MetadataRoute } from "next";

// Web app manifest: makes On Old Ground installable as a standalone app.
// Name, description and colors mirror the site's own identity — the
// description matches SITE_DESCRIPTION in lib/seo.ts and the colors are the
// header/palette values from app/globals.css (charcoal #24272c on the
// paper background #f6f1e5). Icons are rendered at runtime by
// lib/iconArt.tsx through the /icons/* routes below.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "On Old Ground — History Travel",
    short_name: "On Old Ground",
    description:
      "A historical road trip reference built from primary sources — researched deep, honest about its gaps, with a scavenger hunt layered on the record.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f1e5",
    theme_color: "#24272c",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
