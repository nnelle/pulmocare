
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/api/",
        "/profile/",
        "/test-auth/",
      ],
    },
    sitemap: "https://navaldoctors.vercel.app/sitemap.xml",
  };
}
