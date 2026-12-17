# Known Gaps — FPM International Website

Items identified but deferred. Review before each release.

---

## Forms & Integration

### FORM-GAP-001 — Formspree replaced by Cloudflare Worker + Web3Forms
**Area:** Contact form  
**Logged:** v1.0.0  
**Status:** Resolved — form now submits via Cloudflare Worker to Web3Forms. Worker URL and Web3Forms access key are in hidden inputs in the form. No placeholder remains.

---

## Legal & Compliance

### LEGAL-GAP-001 — No privacy policy page
**Area:** GDPR — visitor data handling disclosure  
**Logged:** v1.0.0  
**Status:** Resolved v1.1.0 — `privacy.html` added covering contact form and AI chat data flows.

### LEGAL-GAP-002 — No cookie notice
**Area:** GDPR — cookie consent  
**Logged:** v1.0.0  
**Detail:** Google Fonts loads from `fonts.googleapis.com` and `fonts.gstatic.com`, which may transmit IP addresses to Google. If analytics or tracking is added in future, a cookie consent mechanism is required.  
**Decision:** Low risk while no analytics or tracking is present. Review if any tracking scripts are added.  
**Update v1.1.6:** Cloudflare Web Analytics added (cookieless, aggregate only), disclosed in `privacy.html` with an opt-out route. No consent banner added. Re-assess against current ICO guidance, and before adding any cookie-based tool (e.g. GA4, Clarity).

---

## AI Chat

### AI-GAP-001 — No rate limiting on `/api/chat` endpoint
**Area:** Cloudflare Worker — AI chat  
**Logged:** v1.1.0  
**Status:** Partially resolved v1.1.1 — in-Worker per-IP rate limiter added (10 req / 60s). Resets per-isolate, not globally. Sufficient to deter casual abuse. Upgrade to Cloudflare native rate limiting rule before high-traffic promotion for global enforcement.

### AI-GAP-003 — GDPR notice delivery relies on AI model compliance, no client-side enforcement
**Area:** AI chat — GDPR / data collection  
**Logged:** v1.1.2  
**Detail:** The GDPR data notice (required under AC-NFR-004.1 before personal data is requested) is delivered via system prompt instruction. The client sets `gdprAcknowledged = true` when the AI emits `[CONTACT_READY]`, but does not verify that the notice text was actually rendered in that response. If the model truncates or omits the notice, name/email collection still proceeds. No deterministic enforcement exists at the client layer.  
**Risk level:** Low — system prompt instruction is clear; Anthropic model compliance is high. Architecture is sound.  
**Decision:** Accepted for v1. Log as known control weakness. Operator should monitor chat transcripts for notice omissions.

### AI-GAP-004 — Minor spec deviations deferred to v3.0
**Area:** AI chat — code structure vs SPEC-001  
**Logged:** v1.2.0  
**Detail:** Four minor deviations from SPEC-001 identified by build-gate review, accepted as functionally benign and deferred:
- `renderMessage('user', text)` is called in `handleSend` rather than `sendMessage` (§5.2/§5.3). Zero user-visible impact.
- `state.lead.submittedAt` is set in `submitTranscript` rather than `buildLeadPayload` (§5.7). Value is always present before payload is built.
- `extractLeadData()` is dead code — defined but never called. No runtime impact.
- `showFallback` excludes `escalation` phase from input re-enable; spec only excludes `closed`. Correct UX behaviour for this site.
**Risk level:** None — no user-visible or data-integrity impact.  
**Resolution:** Resolve as part of any future chat refactor before v3.0. If the spec is updated to reflect actual implementation, these gaps close automatically.

### AI-GAP-002 — Conversation history held client-side only
**Area:** AI chat — session continuity  
**Logged:** v1.1.0  
**Detail:** Chat history lives in a JS array in the page. Refreshing the page clears history. No server-side session store.  
**Decision:** Accepted — stateless design is intentional for a marketing chat widget. Not a gap to fix.

---

## Content

### COPY-GAP-001 — Stat figures are aspirational, not verified
**Area:** Hero section — stat bar  
**Logged:** v1.0.0  
**Detail:** Hero stats display "9+ Verified Suppliers", "2 Active Corridors", "30+ Product Categories". These should be reviewed against actual operational data before the site goes live and updated as the business grows.  
**Decision:** Update at launch-readiness review.
