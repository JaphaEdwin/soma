/**
 * Soma BrainHive — "Brainy" AI Worker (Cloudflare Workers)
 * ---------------------------------------------------------
 * A tiny backend that keeps the AI key OFF the public website.
 * The game POSTs { system, user, max, json } to this Worker; the Worker
 * calls the AI provider with a key stored as a secret, runs a light
 * child-safety check, and returns { text }.
 *
 * DEPLOY: Follow the repository README. Configure the public site origin in
 * worker/wrangler.jsonc, deploy with Wrangler, then set GEMINI_KEY as a
 * Cloudflare secret. In BrainHive's grown-up settings, choose "Soma backend"
 * and paste the deployed Worker URL. ALLOW_ORIGIN controls browser CORS, not
 * authentication.
 *
 * RATE LIMITING (recommended before going public):
 *   Bind a KV namespace called RL (Settings → Variables → KV Namespace
 *   Bindings) and this Worker will cap requests per IP per minute.
 *   Without RL bound, it still works but does not rate-limit. KV counters
 *   are approximate under concurrent requests; use a stronger limit for
 *   a high-traffic public launch.
 */

const DEFAULT_MAX_PER_MIN = 20;

// Light safety net for selected topics. The game removes common email and
// phone patterns, but neither filter guarantees removal of personal details.
const BLOCK = /\b(sex|sexual|porn|nude|naked|suicide|kill myself|self[-\s]?harm|drugs|weapon|gun|bomb)\b/i;

export default {
  async fetch(request, env) {
    const origin = env.ALLOW_ORIGIN || '*';
    if (request.method === 'OPTIONS') return cors(new Response(null, { status: 204 }), origin);
    if (request.method !== 'POST') return cors(json({ error: 'POST only' }, 405), origin);

    // Optional per-IP rate limit (needs a KV binding named RL)
    if (env.RL) {
      const ip = request.headers.get('CF-Connecting-IP') || 'anon';
      const key = 'rl:' + ip + ':' + Math.floor(Date.now() / 60000);
      const n = parseInt((await env.RL.get(key)) || '0', 10) + 1;
      await env.RL.put(key, String(n), { expirationTtl: 70 });
      const cap = parseInt(env.MAX_PER_MIN || DEFAULT_MAX_PER_MIN, 10);
      if (n > cap) return cors(json({ error: 'rate' }, 429), origin);
    }

    let body;
    try { body = await request.json(); } catch { return cors(json({ error: 'bad json' }, 400), origin); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return cors(json({ error: 'bad json' }, 400), origin);
    }
    const system = String(body.system || '').slice(0, 4000);
    const user = String(body.user || '').slice(0, 2000);
    const max = Math.max(1, Math.min(parseInt(body.max, 10) || 800, 1200));
    const wantJson = !!body.json;
    if (!user.trim()) return cors(json({ error: 'empty' }, 400), origin);

    // Safety: if the child's text trips the filter, answer kindly without calling the model.
    if (BLOCK.test(user)) {
      return cors(json({ text: "Let's keep to our learning challenge. Give it your best try!" }), origin);
    }

    const provider = (env.PROVIDER || 'gemini').toLowerCase();
    try {
      const text = await callAI(provider, env, system, user, max, wantJson);
      return cors(json({ text }), origin);
    } catch (e) {
      return cors(json({ error: String((e && e.message) || e).slice(0, 200) }, 502), origin);
    }
  }
};

async function callAI(provider, env, system, user, max, wantJson) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 22000);
  try {
    if (provider === 'gemini') {
      const key = env.GEMINI_KEY;
      if (!key) throw new Error('GEMINI_KEY not set');
      const model = env.AI_MODEL || 'gemini-2.5-flash';
      const r = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent',
        {
          method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: 'user', parts: [{ text: user }] }],
            generationConfig: Object.assign({ maxOutputTokens: max, temperature: 0.8 },
              wantJson ? { responseMimeType: 'application/json' } : {})
          })
        });
      if (!r.ok) throw new Error('gemini http ' + r.status + ' ' + (await r.text()).slice(0, 160));
      const d = await r.json();
      return ((d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [])
        .map(x => x.text || '').join('').trim();
    }

    // OpenAI-style (Groq, OpenRouter, OpenAI, or any compatible service)
    const base = (env.AI_BASE || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const key = env.AI_KEY;
    const model = env.AI_MODEL || 'gpt-4o-mini';
    const headers = { 'Content-Type': 'application/json' };
    if (key) headers.Authorization = 'Bearer ' + key;
    const r = await fetch(base + '/chat/completions', {
      method: 'POST', signal: ctl.signal, headers,
      body: JSON.stringify({
        model, temperature: 0.8, max_tokens: max, stream: false,
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }]
      })
    });
    if (!r.ok) throw new Error('ai http ' + r.status + ' ' + (await r.text()).slice(0, 160));
    const d = await r.json();
    return (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content || '').trim();
  } finally {
    clearTimeout(timer);
  }
}

function cors(resp, origin) {
  resp.headers.set('Access-Control-Allow-Origin', origin);
  resp.headers.set('Access-Control-Allow-Headers', 'Content-Type');
  resp.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  resp.headers.set('Vary', 'Origin');
  return resp;
}
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
}
