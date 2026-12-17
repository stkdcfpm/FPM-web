# Version History

| Version | Highlights |
|---|---|
| v1.1.8 | Docs only: `docs/operations.md` added, recording hosting, Search Console, analytics and maintenance notes. |
| v1.1.7 | Optional "How did you hear about us?" question on the enquiry form, included in the enquiry email and listed in the privacy notice. |
| v1.1.6 | Cloudflare Web Analytics (cookieless) added to `index.html`; privacy notice updated to v1.1 to disclose it. |
| v1.1.5 | Google Search Console verification file (`googled82ac793fe416567.html`). Keep it in the repo root to stay verified. |
| v1.1.4 | SEO basics: new title and description, STACKD by FPM and China in the copy, canonical URL, share preview image, Organization structured data, `robots.txt` and `sitemap.xml`. Chat panel excluded from search snippets. |
| v1.1.3 | Assistant instructions, model and token limit moved from the page to the Cloudflare Worker. Worker now handles chat only. Worker source brought in line with the deployed version. |
| v1.1.2 | Enquiry form (added with site copy refresh) now posts directly to Web3Forms. Submissions relayed through the Worker were being rejected with HTTP 429. |
| v1.1.1 | Cloudflare Worker redeployed with per-IP rate limiting on `/api/chat` (10 req / 60s). AI-GAP-001 partially resolved. |
| v1.1.0 | AI presales chat panel in Contact section. Cloudflare Worker extended with `/api/chat` → Anthropic endpoint. ANTHROPIC_API_KEY stored as Worker secret. Privacy policy page (`privacy.html`) added. Cloudflare Worker deployed and live at `https://holy-smoke-922f.cachafpm.workers.dev`. |
| v1.0.0 | Initial site build — hero, services, how it works, products, corridors, about, contact sections. Contact form via Cloudflare Worker → Web3Forms. CNAME for fpmsg.co.uk. Rajdhani + JetBrains Mono brand type. Responsive mobile nav. Fade-in scroll animations. Agent governance framework added (build-gate, requirements-gate, spec-gate, security-gate, llm-council). |
