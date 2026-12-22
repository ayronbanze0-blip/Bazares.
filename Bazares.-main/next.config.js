// Site estático (output: 'export') → Cloudflare Workers/Pages, pasta `out`.
module.exports = { reactStrictMode: true, output: 'export', trailingSlash: false, images: { unoptimized: true } };
