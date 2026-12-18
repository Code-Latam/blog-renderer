import { MetadataRoute } from 'next';

// Allow all crawlers. Sitemaps are per-client-host: the middleware rewrites
// /sitemap.xml and /robots.txt on each client domain to the clientId-scoped
// routes (app/[clientId]/sitemap.xml/route.ts and .../robots.txt/route.ts).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
  };
}