// Cloudflare serves the website and sends /api to the backend, so the browser sees only one address.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });

    const headers = new Headers(request.headers);
    headers.set('X-Proxy-Secret', env.PROXY_SECRET ?? '');
    headers.set('X-Client-IP', request.headers.get('CF-Connecting-IP') ?? '');
    try {
      const target = new URL(url.pathname + url.search, env.API_ORIGIN);
      // Photos and bills need a login, so Cloudflare must not keep copies of them.
      // The signal ends the live phone connection as soon as the computer leaves the bill screen.
      return await fetch(target, { method: request.method, headers, body: request.body, signal: request.signal,
        redirect: 'manual', cache: 'no-store' });
    } catch {
      return Response.json({ code: 'SERVER_NOT_REACHED', message: 'The server could not be reached. Please try again.' }, { status: 502 });
    }
  },
};
