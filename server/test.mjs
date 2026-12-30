import {signup} from './signup.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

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
