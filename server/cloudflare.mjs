// Cloudflare entry point. Cloudflare serves the files in dist/ itself, so this code
// only sees the home page address, the two forms and addresses with no file.
import {signup} from './signup.mjs';
import {schema} from './schema.mjs';

let tables;
function createTables(db){
  tables ||= db.batch(schema.map(sql=>db.prepare(sql))).catch(error=>{tables=undefined;throw error;});
  return tables;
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
    if (path === '/') return env.ASSETS.fetch(new Request(new URL('/index.html',request.url),request));
    return new Response('Page not found',{status:404});
  }
};
