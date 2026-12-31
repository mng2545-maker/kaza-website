// The build appends a fixed allowlist of public files. Never serve the source tree.
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/signup' || path === '/api/request') return signup(request,env);
    if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
    const resource = files[path === '/' ? '/index.html' : path];
    if (!resource) return new Response('Page not found',{status:404});
    const [type, bytes] = resource;
    const headers = {
      'Content-Type': type,
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; worker-src 'self' blob:; connect-src 'self' https://tiles.openfreemap.org; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://tiles.openfreemap.org; base-uri 'none'; object-src 'none'; form-action 'self'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'geolocation=(), camera=(), microphone=()',
      'Cache-Control': path.startsWith('/assets/')?'public, max-age=3600':'no-cache'
    };
    return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)),{headers});
  }
};
