import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aseventmanagement.in";
  const routes = [
    "",
    "/about",
    "/services",
    "/menu",
    "/packages",
    "/gallery",
    "/contact",
    "/booking",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/menu" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/menu" || route === "/booking" ? 0.9 : 0.8,
  }));
}
