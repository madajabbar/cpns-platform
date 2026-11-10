import type { MetadataRoute } from "next";
import { SITE_URL, getJurusanSeo, getInstansiSeo } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/formasi`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/dunia`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/dunia/utbk`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/premium`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const instansi: MetadataRoute.Sitemap = getInstansiSeo().map((i) => ({
    url: `${SITE_URL}/formasi/instansi/${i.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const jurusan: MetadataRoute.Sitemap = getJurusanSeo().map((j) => ({
    url: `${SITE_URL}/formasi/jurusan/${j.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...instansi, ...jurusan];
}
