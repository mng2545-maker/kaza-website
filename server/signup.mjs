// Write-only forms. No read API or public registration list.
function reply(status){
  return Response.json({saved:status===200},{status,headers:{'Cache-Control':'no-store'}});
}
export async function signup(request,env){
  if(request.method!=='POST')return reply(405);
  const origin=request.headers.get('Origin');
  if(origin && origin!==new URL(request.url).origin)return reply(403);
  const support=new URL(request.url).pathname==='/api/request';
  const type=request.headers.get('Content-Type')?.split(';')[0].trim();
  // Also accept the native help form when scripting is unavailable.
  const native=support && type==='application/x-www-form-urlencoded' && origin;
  if(type!=='application/json' && !native)return reply(415);
  const size=Number(request.headers.get('Content-Length'));
  if(size>8192)return reply(413);
  let data;
  try{
    const reader=request.body?.getReader();
    if(!reader)return reply(400);
    const buffer=new Uint8Array(8192);
    let length=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done) break;
      if(length+value.length>buffer.length){await reader.cancel();return reply(413);}
      buffer.set(value,length);
      length+=value.length;
    }
    const text=new TextDecoder().decode(buffer.subarray(0,length));
    data=native ? Object.fromEntries(new URLSearchParams(text)) : JSON.parse(text);
  }catch{return reply(400);}
  if(!data || data.website)return reply(400);
  const field=key=>typeof data[key]==='string'?data[key].trim():'';
  const email=field('email').toLowerCase(),name=field('name');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return reply(400);
  if(support){
    if(!['accessibility','removal','privacy'].includes(data.topic))return reply(400);
    try{
      const result=await env.DB.prepare(
        "INSERT INTO requests (email,topic) SELECT ?,? WHERE NOT EXISTS (SELECT 1 FROM requests WHERE email=? AND topic=? AND created_at>=datetime('now','-1 hour'))"
      ).bind(email,data.topic,email,data.topic).run();
      if(!result.success)return reply(503);
      if(native)return new Response('Request received for manual review. No waitlist entry has been changed.',{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
      return reply(200);
    }catch{return reply(503);}
  }
  if(!['user','partner'].includes(data.who))return reply(400);
  const user=data.who==='user';
  const city=user?field('city'):'', interest=user?field('interest'):'', note=user?'':field('note');
  if(name.length>60||city.length>80
    ||(user?!['both','plans','roommates'].includes(interest):(!note||note.length>1000)))return reply(400);
  try{
    const result=await env.DB.prepare(
      'INSERT INTO signups (email, kind, name, city, interest, proposal) VALUES (?,?,?,?,?,?) ON CONFLICT(email,kind,proposal) DO NOTHING'
    ).bind(email,data.who,name,city,interest,note).run();
    return reply(result.success?200:503);
  }catch{
    return reply(503);
  }
}
