// Cloudflare serves the website and sends /api to the backend, so the browser sees only one address.
const problem = (code, message) => Response.json({ code, message }, { status: 502 });

// Accepts small typing mistakes: spaces, quotes and a missing https://
function backendAddress(value) {
  const text = String(value ?? '').trim().replace(/^["']|["']$/g, '');
  const address = /^https?:\/\//.test(text) ? text : `https://${text}`;
  return text && URL.canParse(address) ? new URL(address).origin : null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });

    if (!env.API_ORIGIN) return problem('API_ORIGIN_MISSING', 'API_ORIGIN is not set in the Cloudflare settings of this website.');
    const backend = backendAddress(env.API_ORIGIN);
    if (!backend) return problem('API_ORIGIN_WRONG', 'API_ORIGIN in the Cloudflare settings is not a correct address.');
    if (backend === url.origin) return problem('API_ORIGIN_WRONG', 'API_ORIGIN must be the backend address, not the address of this website.');

    const headers = new Headers(request.headers);
    headers.set('X-Proxy-Secret', String(env.PROXY_SECRET ?? '').trim());
    headers.set('X-Client-IP', request.headers.get('CF-Connecting-IP') ?? '');
    try {
      // Photos and bills need a login, so Cloudflare must not keep copies of them.
      return await fetch(new URL(url.pathname + url.search, backend), {
        method: request.method, headers, body: request.body, redirect: 'manual', cache: 'no-store',
      });
    } catch (error) {
      console.error(error);
      return problem('SERVER_NOT_REACHED', `The backend could not be reached: ${error.message}`);
    }
  },
};
