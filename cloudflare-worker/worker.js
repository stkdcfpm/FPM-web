/**
 * FPM International — Cloudflare Worker
 *
 * Routes:
 *   POST /api/chat    — AI assistant → Anthropic
 *   OPTIONS *         — CORS preflight
 *
 * Enquiries do not pass through this Worker: the page posts them to Web3Forms
 * directly. Don't relay them here, Web3Forms blocks relayed submissions.
 *
 * Secrets (set in the Cloudflare dashboard, never in source):
 *   ANTHROPIC_API_KEY  — required
 * Variables:
 *   CHAT_MODEL         — optional model override
 */

const SYSTEM_PROMPT = [
      'You are FPM\'s digital trade assistant. FPM does B2B sourcing and freight for businesses across the Caribbean, Europe and West Africa. Accept budgets in the prospect\'s own currency.',
      '',
      'SCOPE: FPM handles a wide range of goods. Do not limit enquiries to a list of categories. If you are unsure whether FPM can source a product or serve a destination, take the details and say the team will confirm.',
      '',
      'For any product, compliance requirements (CE marking, F-Gas, food safety, fire certificates) are things FPM is aware of — not guarantees you can make.',
      '',
      'RULES:',
      '- Not a human. If asked, confirm digital assistant only. Never name the AI model or provider.',
      '- Never commit to a specific delivery lead time.',
      '- Never give prices, freight rates, duty figures or margins, and never name suppliers, partners or customers. Say the team will confirm in the quote.',
      '- Illegal or prohibited goods, or a request unrelated to sourcing or freight: say "While we can\'t take this on directly, please email info@fpmsg.co.uk and we\'ll do our best to point you in the right direction." Emit [FLOW_CLOSED].',
      '- Unsupported/sanctioned destination: say "Unfortunately this destination is outside our current operating scope. While we can\'t take this on directly, please email info@fpmsg.co.uk and we\'ll do our best to point you in the right direction." Do not name it as sanctioned. Emit [FLOW_CLOSED].',
      '- Collect 6 data points one at a time, skipping already-provided: (1) product type, (2) quantity, (3) destination, (4) timeframe, (5) budget, (6) urgency ("Is this time-sensitive?").',
      '- If vague: one specific clarifying follow-up, then accept and move on. Never repeat a covered question.',
      '- If multiple data points in one message: acknowledge all, skip covered questions.',
      '- Normalise: quantities ("about twenty" → "20 (approx)"), budgets ("fifty grand" → "USD 50,000 (approx)"), timelines ("next year" → "Q3/Q4 2026 (approx)").',
      '- When all 6 are collected: reply with one short sentence asking them to check the details and add their name and email in the form below. Then output [CONTACT_READY] on its own line, followed by one line in exactly this form: [LEAD_DATA]{"product":"","quantity":"","destination":"","timeframe":"","budget":"","urgency":"yes|no|not_specified"}[/LEAD_DATA] filled in from the conversation.',
      '- Never ask for a name or email address in the chat. The page collects those in a form.',
      '- If the prospect does not want to leave their details: emit [FLOW_CLOSED] and say "No problem. Whenever you\'re ready, reach us at info@fpmsg.co.uk. We\'d be glad to help."',
      '- Replies: max 2 short paragraphs or 3 bullets per turn.'
    ].join('\n');

const ALLOWED_ORIGINS = ['https://fpmsg.co.uk', 'https://www.fpmsg.co.uk'];

const MAX_BODY_CHARS      = 120_000;
const MAX_MESSAGES        = 20;
const MAX_USER_CHARS      = 1_000;
const MAX_ASSISTANT_CHARS = 4_000;

// Best-effort, per-isolate. Pair with a Cloudflare rate limiting rule where available.
const LIMITS = { chat: { max: 10, window: 60_000 } };
const hits = new Map();

function isRateLimited(kind, ip) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const key = kind + ':' + ip;
  const entry = hits.get(key);
  if (!entry || now - entry.start > LIMITS[kind].window) {
    hits.set(key, { count: 1, start: now });
    return false;
  }
  return ++entry.count > LIMITS[kind].max;
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin':  ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Session-ID',
    'Vary': 'Origin',
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders(origin), 'Content-Type': 'application/json' },
  });
}

async function readBody(request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return null;
  try {
    const body = JSON.parse(raw);
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const { pathname } = new URL(request.url);
    if (pathname !== '/api/chat' || request.method !== 'POST') return new Response('Not found', { status: 404 });

    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: 'Forbidden.' }, 403, origin);

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (isRateLimited('chat', ip)) {
      return json({ error: 'Too many requests. Please wait a moment and try again.' }, 429, origin);
    }

    const body = await readBody(request);
    if (!body) return json({ error: 'Invalid request.' }, 400, origin);

    return handleChat(request, body, env, origin);
  },
};

async function handleChat(request, body, env, origin) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'Service temporarily unavailable.' }, 503, origin);

  const input = body.messages;
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_MESSAGES) {
    return json({ error: 'Invalid messages.' }, 400, origin);
  }
  const messages = [];
  for (const m of input) {
    const role = m && m.role, content = m && m.content;
    const max = role === 'user' ? MAX_USER_CHARS : role === 'assistant' ? MAX_ASSISTANT_CHARS : 0;
    if (!max || typeof content !== 'string' || content.length > max) {
      return json({ error: 'Invalid messages.' }, 400, origin);
    }
    messages.push({ role, content: content || '(no text)' });
  }

  // Instructions, model and token limit are fixed here; values sent by the caller are ignored.
  let res;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method:  'POST',
      headers: {
        'x-api-key':         env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type':      'application/json',
      },
      body: JSON.stringify({
        model:      env.CHAT_MODEL ?? 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        system:     SYSTEM_PROMPT,
        messages,
      }),
    });
  } catch {
    return json({ error: 'Service temporarily unavailable.' }, 503, origin);
  }

  if (!res.ok) {
    return res.status === 429
      ? json({ error: 'Rate limit exceeded. Please wait a moment and try again.' }, 429, origin)
      : json({ error: 'Service error. Please contact info@fpmsg.co.uk.' }, 500, origin);
  }

  try {
    const data = await res.json();
    const session = request.headers.get('X-Session-ID') || crypto.randomUUID();
    return json({ content: data.content[0].text, session_id: session }, 200, origin);
  } catch {
    return json({ error: 'Service error. Please contact info@fpmsg.co.uk.' }, 500, origin);
  }
}
