// Run from the website root with an output directory for the Worker.
import {readFileSync, readdirSync, mkdirSync,writeFileSync,cpSync} from 'node:fs';
import {extname,join} from 'node:path';
const output=process.argv[2];
if(!output) throw Error('Pass an output directory.');
const types={'.svg':'image/svg+xml','.css':'text/css','.js':'text/javascript','.png':'image/png',
  '.html':'text/html; charset=utf-8','.woff2':'font/woff2','.webp':'image/webp','.mp4':'video/mp4','.txt':'text/plain'};
const text=path=>readFileSync(path,'utf8');
const files={};
function add(path){
  const type=types[extname(path)];
  if(!type)throw Error(path);
  files['/'+path]=[type,readFileSync(path,'base64')];
}
for(const path of readdirSync('.').filter(f=>f.endsWith('.html'))) add(path);
for(const name of readdirSync('assets')){
  if(name==='fonts'){
    for(const font of readdirSync('assets/fonts'))add('assets/fonts/'+font);
  }else if(!/^(?:nyc(?:-tall)?|sunset|rooftop|about|hall|movein|home(?:-tall)?|st-louis|river|stop-[a-z]+)\./.test(name)){
    add('assets/'+name);
  }
}
mkdirSync(join(output,'server'),{recursive:true});
writeFileSync(join(output,'server/index.js'), text('server/signup.mjs').replace('export async','async')+
  '\nconst files='+JSON.stringify(files)+';\n'+text('server/worker.mjs'));
cpSync('drizzle',join(output,'drizzle'),{recursive:true});
