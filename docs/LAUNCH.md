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

## The switch — DONE 2026-11-28 (nameservers → Vercel)
The live DNS was on HostGator's legacy zone behind ns1–ns4.launchpad.com
(registrar Launchpad.com/eNom; zone serial 2023072305). HostGator's new
"Manage Advanced DNS Records" screen edits a *different*, unused zone (it
shows "Your domain uses third-party nameservers"), so editing records there
does nothing. Instead the domain's nameservers were changed in HostGator →
Domains → floridahealthychef.com → Nameservers → CHANGE NAMESERVERS to:

- `ns1.vercel-dns.com`
- `ns2.vercel-dns.com`

Vercel DNS now answers for the domain (A records for @ and www, no MX —
same as before; the domain had no email). Registry + resolver caches take
minutes to 48 hours; during that window some visitors still get Webflow.

## Check after the switch (5–60 minutes)
```
dig +short NS floridahealthychef.com         # ns1/ns2.vercel-dns.com
dig +short A floridahealthychef.com          # Vercel IPs (216.150.x.x)
dig +short A www.floridahealthychef.com      # Vercel IPs (216.150.x.x)
curl -sI https://floridahealthychef.com      # 308 → https://www.floridahealthychef.com/
curl -sI https://www.floridahealthychef.com  # 200, server: Vercel
curl -sI https://www.floridahealthychef.com/blog-articles/whats-a-personal-chef  # 308 → /blog/…
```
Vercel issues the HTTPS certificates automatically once DNS points at it.
Then: send one test through /contact, open /admin, open /creator.

## Search Console (same day)
1. Add a Domain property `floridahealthychef.com` (Beth's Google account).
2. Google shows a TXT record `google-site-verification=…` → add it in
   Vercel → Domains → floridahealthychef.com → DNS Records (`@`, TXT). Verify.
3. Sitemaps → submit `https://www.floridahealthychef.com/sitemap.xml`.
4. Optional: set `GSC_*` env vars on Vercel so /creator/search reads it.

## Rollback (one step)
HostGator → floridahealthychef.com → Nameservers → CHANGE NAMESERVERS → set
back to `ns1.launchpad.com`, `ns2.launchpad.com`, `ns3.launchpad.com`,
`ns4.launchpad.com`. That zone was not touched and still holds the Webflow
records (A @ 75.2.70.75 + 99.83.190.102, CNAME www → proxy-ssl.webflow.com,
TXT proxy-ssl.webflow.com). Keep the Webflow plan active for two weeks.

New DNS records (e.g. Google Search Console TXT) now go in Vercel →
Domains → floridahealthychef.com, not HostGator.

## Still open
- Newsletter signups save to the site database only; connecting them to
  Beth's Mailchimp list needs a Mailchimp API key from her account.
- Vercel Hobby plan: non-commercial use, and the team was paused for traffic
  on 2026-11-11. Consider Pro before launch.
- Spring 2026 newsletter images (ImageKit) return 403 for everyone.
