// Cloudflare entry point. Cloudflare serves the files in dist/ itself, so this code
// only sees the home page address, the two forms, the video and addresses with no file.
import {signup} from './signup.mjs';
import {schema} from './schema.mjs';

let tables;
function createTables(db){
  tables ||= db.batch(schema.map(sql=>db.prepare(sql))).catch(error=>{tables=undefined;throw error;});
  return tables;
}

// Safari only plays video from a server that can send part of a file, and
// Cloudflare's own file serving always sends the whole thing.
async function video(request, env) {
  const whole = await env.ASSETS.fetch(new Request(request.url));
  if (!whole.ok) return new Response('Page not found',{status:404});
  const headers = new Headers(whole.headers);
  headers.set('Accept-Ranges','bytes');
  const head = request.method === 'HEAD';
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '') || [];
  if (!from && !to) return new Response(head ? null : whole.body,{status:200,headers});
  const body = new Uint8Array(await whole.arrayBuffer());
  const start = from ? Number(from) : Math.max(0, body.length - Number(to));
  const end = from && to ? Math.min(Number(to), body.length - 1) : body.length - 1;
  if (start > end) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${body.length}`}});
  headers.set('Content-Range',`bytes ${start}-${end}/${body.length}`);
  headers.set('Content-Length',String(end - start + 1));
  headers.delete('Content-Encoding');
  return new Response(head ? null : body.subarray(start, end + 1),{status:206,headers});
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/signup' || path === '/api/request') {
      if (request.method === 'POST') {
        try { await createTables(env.DB); }
        catch { return Response.json({saved:false},{status:503,headers:{'Cache-Control':'no-store'}}); }
      }
      return signup(request,env);
    }
    if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
    if (path.startsWith('/assets/') && path.endsWith('.mp4')) return video(request,env);
    if (path === '/') return env.ASSETS.fetch(new Request(new URL('/index.html',request.url),request));
    return new Response('Page not found',{status:404});
  }
};
