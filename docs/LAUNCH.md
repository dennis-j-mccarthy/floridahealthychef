# Launch: floridahealthychef.com → the new Vercel site

Prepared 2026-11-28. Everything on the Vercel side is done; the switch is two
DNS edits at HostGator.

## Already done
- Vercel project `floridahealthychef` (team denwah) has both domains:
  - `www.floridahealthychef.com` — the main address (verified)
  - `floridahealthychef.com` — 308 redirect to www (verified)
- Site canonical, sitemap, robots and structured data use
  `https://www.floridahealthychef.com` (src/lib/seo.ts `SITE_URL`).
- All 133 Webflow sitemap URLs resolve on the new site (44 direct, 89 via
  permanent redirects in next.config.ts).
- Page titles carry the Webflow keyword titles (template "Diet X" titles dropped).
- Contact form emails Beth (Resend, from inquiries@joyfulwellnesswithbeth.com
  to CONTACT_TO_EMAIL); every inquiry is also saved and shown in /admin.
- Services PDF self-hosted at /docs/spk-taste.pdf (no Webflow CDN dependency).
- The domain has no MX records (Beth's email is @mac.com): the switch cannot
  affect email.

## The switch (HostGator → DNS zone for floridahealthychef.com)
Nameservers stay ns1–ns4.launchpad.com. Change only these:

| Host | Type | Now (Webflow) — keep for rollback | Set to (Vercel) |
|---|---|---|---|
| `@` (floridahealthychef.com) | A | `75.2.70.75` and `99.83.190.102` | one A record: `76.76.21.21` (delete both old A records) |
| `www` | CNAME | `proxy-ssl.webflow.com` | delete the CNAME, add A `76.76.21.21` |
| `@` | TXT | `proxy-ssl.webflow.com` | leave or delete (harmless) |

Set TTL as low as HostGator allows (e.g. 300) on the new records.

## Check after the switch (5–60 minutes)
```
dig +short A floridahealthychef.com          # 76.76.21.21
dig +short A www.floridahealthychef.com      # 76.76.21.21
curl -sI https://floridahealthychef.com      # 308 → https://www.floridahealthychef.com/
curl -sI https://www.floridahealthychef.com  # 200, server: Vercel
curl -sI https://www.floridahealthychef.com/blog-articles/whats-a-personal-chef  # 308 → /blog/…
```
Vercel issues the HTTPS certificates automatically once DNS points at it.
Then: send one test through /contact, open /admin, open /creator.

## Search Console (same day)
1. Add a Domain property `floridahealthychef.com` (Beth's Google account).
2. Google shows a TXT record `google-site-verification=…` → add it at
   HostGator (`@`, TXT). Verify.
3. Sitemaps → submit `https://www.floridahealthychef.com/sitemap.xml`.
4. Optional: set `GSC_*` env vars on Vercel so /creator/search reads it.

## Rollback (one minute)
Put back the two Webflow A records on `@` and the `www` CNAME to
`proxy-ssl.webflow.com`. Keep the Webflow plan active for two weeks after launch.

## Still open
- Newsletter signups save to the site database only; connecting them to
  Beth's Mailchimp list needs a Mailchimp API key from her account.
- Vercel Hobby plan: non-commercial use, and the team was paused for traffic
  on 2026-11-11. Consider Pro before launch.
- Spring 2026 newsletter images (ImageKit) return 403 for everyone.
