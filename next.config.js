/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['api.meetingmaker.tech', 'meetingmaker.tech'],
  },
  // NOTE: a global `X-Robots-Tag: index, follow` header was removed — it forced
  // "index, follow" onto 404s and the internal /{clientId} duplicate paths.
  // Indexing is now controlled per-page (canonicals) and by the middleware's
  // noindex header on ObjectId-path responses.
};

module.exports = nextConfig;