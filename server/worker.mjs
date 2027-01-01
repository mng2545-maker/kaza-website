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
    const body = Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
    // Safari only plays video from a server that can send part of a file.
    if (type.startsWith('video/')) {
      headers['Accept-Ranges'] = 'bytes';
      const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '') || [];
      if (from || to) {
        const start = from ? Number(from) : Math.max(0, body.length - Number(to));
        const end = from && to ? Math.min(Number(to), body.length - 1) : body.length - 1;
        if (start > end) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${body.length}`}});
        headers['Content-Range'] = `bytes ${start}-${end}/${body.length}`;
        return new Response(request.method==='HEAD'?null:body.subarray(start,end+1),{status:206,headers});
      }
    }
    return new Response(request.method==='HEAD'?null:body,{headers});
  }
};
