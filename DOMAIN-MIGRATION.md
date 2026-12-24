# Say It Loud domain change

Keep https://dssconfessions.vercel.app active. No redirect is enabled.
Until a new primary origin is approved, leave VITE_SITE_URL unset or set to the current origin.

1. Attach and verify the approved domain on the existing Vercel project. Keep both hosts on the same deployment and a single canonical origin.
2. Set VITE_SITE_URL to the confirmed HTTPS origin without a trailing slash for both the build and server functions. Use the same value locally for `npm run brand:build` to update the printed domain on both social images. Commit those images. Run `npm run build`, `npm run seo:check` and `npm run seo:verify`.
3. After confirming the new host serves all routes, merge the following template into vercel.json, replacing PRIMARY_HOST with the verified hostname. Keep the existing rewrites. This rule targets public pages on the old host only, leaving APIs, cron jobs and assets alone.

```json
{
  "redirects": [
    {
      "source": "/",
      "has": [{ "type": "host", "value": "dssconfessions.vercel.app" }],
      "destination": "https://PRIMARY_HOST/",
      "statusCode": 301
    },
    {
      "source": "/:page(browse|confess|about|faq|privacy|dssc-confessions)",
      "has": [{ "type": "host", "value": "dssconfessions.vercel.app" }],
      "destination": "https://PRIMARY_HOST/:page",
      "statusCode": 301
    },
    {
      "source": "/guides/:slug",
      "has": [{ "type": "host", "value": "dssconfessions.vercel.app" }],
      "destination": "https://PRIMARY_HOST/guides/:slug",
      "statusCode": 301
    },
    {
      "source": "/confession/:id",
      "has": [{ "type": "host", "value": "dssconfessions.vercel.app" }],
      "destination": "https://PRIMARY_HOST/confession/:id",
      "statusCode": 301
    }
  ]
}
```

4. Verify a single 301 hop for each old public path, including the homepage, a shared confession and a browse query. Confirm query preservation, no redirect loop, working song search, and noindex on private routes. Inspect canonical, hreflang, Open Graph, robots.txt and sitemap.xml on the new host. Submit the new sitemap and monitor both properties in Search Console.
