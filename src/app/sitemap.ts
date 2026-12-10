import type { MetadataRoute } from "next";

const BASE_URL = "https://barrierefreies-trier.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/sehhilfe",
    "/melden",
    "/ueber",
    "/notfall",
    "/barrierefreiheit",
    "/impressum",
    "/datenschutz",
  ];

  return staticRoutes.map((route) => ({
    url: `${BASE_URL}${route}`,
    changeFrequency: route === "" ? "daily" : "monthly",
    priority: route === "" ? 1.0 : 0.7,
  }));
}
