import {signup} from './signup.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {schema} from './schema.mjs';

const plain=sql=>sql.replace('IF NOT EXISTS ','').replace(/;\s*$/,'').replace(/\s+/g,' ').trim();
assert.deepEqual(schema.map(plain),['drizzle/0000_signups.sql','drizzle/0001_requests.sql'].map(file=>plain(readFileSync(file,'utf8'))));

const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_signups.sql','utf8'));
const env={DB:{prepare:sql=>({bind:(...vals)=>({run:()=>({success:db.prepare(sql).run(...vals).changes>=0})})})}};
const user={who:'user',email:'X@example.org',interest:'both',city:'Chicago'};
function post(data,origin='https://example.org',options=env){
  const body=JSON.stringify(data);
  return signup(new Request('https://example.org/api/signup',{method:'POST',headers:{origin,
    'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))},body}),options);
}
assert.equal((await post(user)).status,200);
assert.equal((await post({...user,email:'x@EXAMPLE.org'})).status,200);
assert.equal((await post({...user,email:'invalid'})).status,400);
assert.equal((await post({...user,website:'junk'})).status,400);
assert.equal((await post({...user,who:'partner'})).status,400);
assert.equal((await post({...user,who:'partner',note:'A beginner class'})).status,200);
assert.equal((await post(user,'https://example.net')).status,403);
assert.equal((await post(user,undefined,{})).status,503);
assert.equal((await signup(new Request('https://example.org/api/signup'),env)).status,405);
assert.equal(db.prepare('select count(*) n from signups').get().n,2);
assert.equal(db.prepare("select city from signups where kind='user'").get().city,'Chicago');
console.log('Passed signup and partner storage, validation, duplicates, private reads and failure handling');

db.exec(readFileSync('drizzle/0001_requests.sql','utf8'));
const requestHelp=(payload,headers={})=>signup(new Request('https://example.org/api/request',{
  method:'POST',headers:{'Content-Type':'application/json', ...headers}, body:JSON.stringify(payload)
}),env);
const contact={email:user.email,topic:'removal'};
for(const topic of ['removal','removal','accessibility','privacy']){
  const response=await requestHelp({...contact,topic});
  assert.deepEqual(await response.json(),{saved:true});
}
assert.equal((await requestHelp({...contact,topic:'other'})).status,400);
assert.equal((await requestHelp(contact,{origin:'https://example.net'})).status,403);
assert.equal((await requestHelp({...contact,email:'abc'})).status,400);
assert.equal((await requestHelp({...contact,website:'spam'})).status,400);
assert.equal((await requestHelp({...contact,x:'a'.repeat(8200)})).status,413);
assert.equal((await signup(new Request('https://example.org/api/request'),env)).status,405);
assert.equal(db.prepare('select count(*) n from requests').get().n,3);
assert.equal(db.prepare('select count(*) n from signups').get().n,2);
console.log('Passed request isolation, private responses, duplicate handling and body limits');
