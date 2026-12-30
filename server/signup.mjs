// Single-purpose, write-only form. No read API or public registration list.
function reply(status){
  return Response.json({saved:status===200},{status,headers:{'Cache-Control':'no-store'}});
}
export async function signup(request,env){
  if(request.method!=='POST')return reply(405);
  const origin=request.headers.get('Origin');
  if(origin && origin!==new URL(request.url).origin)return reply(403);
  if(request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return reply(415);
  const size=Number(request.headers.get('Content-Length'));
  if(size>8192)return reply(413);
  const data=await request.json().catch(()=>null);
  if(!data || data.website || !['user','partner'].includes(data.who))return reply(400);
  const field=key=>typeof data[key]==='string'?data[key].trim():'';
  const email=field('email').toLowerCase(),name=field('name');
  const user=data.who==='user';
  const city=user?field('city'):'', interest=user?field('interest'):'', note=user?'':field('note');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||name.length>60||city.length>80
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
