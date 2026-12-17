# Operations — fpmsg.co.uk

How the live site is set up and looked after. State as of 17 December 2026 (v1.1.8).

This repository is public. Do not add credentials, client or supplier details, leads, pricing or commercial strategy to it.

## Where things live

| Concern | Where |
|---|---|
| Hosting | GitHub Pages, from `main` of this repo. Merging to `main` deploys within a minute or two |
| Custom domain | `fpmsg.co.uk` (see `CNAME`) |
| DNS and email | Freeola. Email runs through the same provider, so do not change nameservers without planning for email |
| Chat backend | Cloudflare Worker, source in `cloudflare-worker/worker.js`. **Not deployed by merging a PR**: Worker changes must be deployed separately |
| Enquiry delivery | Web3Forms, posted directly from the browser |
| Search | Google Search Console, URL-prefix property `https://fpmsg.co.uk/`, `sitemap.xml` submitted 17 Dec 2026 |
| Analytics | Cloudflare Web Analytics, JS snippet at the bottom of `index.html`. The domain itself is not on Cloudflare DNS |

## Do not remove

- `googled82ac793fe416567.html` — keeps Search Console verified
- `CNAME` — keeps the custom domain attached
- `robots.txt`, `sitemap.xml`, `og-image.png` — search indexing and link previews
- `data-nosnippet` on `#chat-panel` — stops Google quoting the chatbot as the site description

## When changing things

- New page: add it to `sitemap.xml`.
- New form field: add it to the field list in `submitTranscript`, the email body in `buildLeadPayload`, and `privacy.html`.
- New third-party script or data collection: security review, and update `privacy.html` in the same PR. See LEGAL-GAP-002 before adding anything that sets cookies.
- Copy that mentions delivery: the usual terms are EXW or FOB, with DAP or DDP by arrangement. Do not imply delivered terms by default.
- Positioning: a broad range of goods, for buyers in the Caribbean, Europe and West Africa. Speak as a team.

## Measuring

- Visits, referrers, countries: Cloudflare Web Analytics
- Search queries and clicks: Search Console
- Enquiry source: the optional "How did you hear about us?" answer, shown as `Heard via:` in each enquiry email

## Open items

- `docs/known-gaps.md` holds the deferred technical and legal items.
- Search Console has a second, unverified Domain property for `fpmsg.co.uk` from a first setup attempt. It is unused.
