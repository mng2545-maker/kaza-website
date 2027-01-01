// Copies only the public files into dist/ for Cloudflare. Never serve the source tree.
import {readFileSync, readdirSync, mkdirSync, rmSync, writeFileSync, cpSync} from 'node:fs';
// Same archived files that server/build.mjs leaves out.
const archived=/^(?:nyc(?:-tall)?|sunset|rooftop|about|hall|movein|home(?:-tall)?|st-louis|river|stop-[a-z]+)\./;
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist/assets',{recursive:true});
for(const page of readdirSync('.').filter(f=>f.endsWith('.html'))) cpSync(page,'dist/'+page);
for(const name of readdirSync('assets'))
  if(!archived.test(name)) cpSync('assets/'+name,'dist/assets/'+name,{recursive:true});

// Reuse the security policy from server/worker.mjs, without the ChatGPT-only entries.
const policy=readFileSync('server/worker.mjs','utf8').match(/'Content-Security-Policy': "([^"]+)"/)?.[1];
if(!policy) throw Error('Content-Security-Policy not found in server/worker.mjs');
writeFileSync('dist/_headers',`/*
  Content-Security-Policy: ${policy.replace(/ https:\/\/(\*\.)?chatgpt\.com/g,'')}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), camera=(), microphone=()

/assets/*
  Cache-Control: public, max-age=3600
`);
