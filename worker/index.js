// Short-lived, same-origin mailbox. The room owner simulates the world.
// Only the latest frame and the latest outstanding input batch are kept.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),v=>alphabet[v&31]).join('')
const tokenId=async key=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),v=>v.toString(16).padStart(2,'0')).join('')
const reply=(v,status=200)=>Response.json(v,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}})
const error=(why,status)=>reply({error:why},status)
const dead=()=>error('closed',410)
const LIMIT=640000
const pattern=/^[A-HJ-NP-Z2-9]{10}$/
export async function roomAPI(req,env,now=Date.now()){
 const url=new URL(req.url),op=url.pathname.split('/').at(-1)
 const origin=req.headers.get('origin')
 if(req.method!=='POST'||origin&&origin!==url.origin||req.headers.get('sec-fetch-site')==='cross-site')return error('origin',403)
 if(!req.headers.get('content-type')?.startsWith('application/json'))return error('type',415)
 const cap=op==='host'?LIMIT+256:24576
 if(Number(req.headers.get('content-length'))>cap)return error('large',413)
 const raw=await req.text()
 if(raw.length>cap)return error('large',413)
 let body
 try{body=JSON.parse(raw)}catch{return error('invalid',400)}
 const {secret,code,frame,packet,since}=body||{}
 if(typeof secret!=='string'||!/^[0-9a-f]{32}$/.test(secret))return error('auth',401)
 const who=await tokenId(secret),db=env.DB,sql=(q,...args)=>db.prepare(q).bind(...args)
 const live=now-35000,active=now-13000
 if(op==='create'){
  const key=randomCode()
  await db.batch([
   sql('DELETE FROM camp_room WHERE code IN (SELECT code FROM camp_room WHERE beat < ? LIMIT 40)',live),
   sql('INSERT INTO camp_room(code,owner,beat) VALUES(?,?,?)',key,who,now)
  ])
  return reply({code:key})
 }
 if(typeof code!=='string'||!pattern.test(code))return error('invalid',400)
 if(op==='end'){
  await sql('DELETE FROM camp_room WHERE code=? AND owner=?',code,who).run()
  return reply({left:true})
 }
 if(op==='leave'){
  await sql('DELETE FROM camp_guest WHERE code=? AND identity=?',code,who).run()
  return reply({left:true})
 }
 if(op==='host'){
  if(typeof frame!=='string'||frame.length>LIMIT)return error('large',413)
  const [r,g]=await db.batch([
   frame?sql('UPDATE camp_room SET beat=?,revision=revision+1,frame=? WHERE code=? AND beat>=? AND owner=?',now,frame,code,live,who):
    sql('UPDATE camp_room SET beat=? WHERE code=? AND beat>=? AND owner=?',now,code,live,who),
   sql('SELECT identity,packet,beat FROM camp_guest WHERE code=? AND beat>=? ORDER BY identity',code,active)
  ])
  if(!r.meta.changes)return dead()
  return reply({guests:g.results.map(g=>({id:g.identity,packet:JSON.parse(g.packet),age:Math.max(0,now-g.beat)}))})
 }
 if(op!=='guest'||!packet||typeof packet!=='object')return error('invalid',400)
 // Validate and take a seat in one statement, including concurrent last-seat joins.
 const [r,f]=await db.batch([
  sql('INSERT INTO camp_guest(code,identity,beat,packet) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM camp_room WHERE code=? AND beat>=?) AND (SELECT COUNT(*) FROM camp_guest WHERE code=? AND beat>=? AND identity<>?)<3 ON CONFLICT(code,identity) DO UPDATE SET beat=excluded.beat,packet=excluded.packet',
   code,who,now,JSON.stringify(packet),code,live,code,active,who),
  sql("SELECT revision,beat,CASE WHEN revision=? THEN '' ELSE frame END AS frame FROM camp_room WHERE code=? AND beat>=?",Number.isSafeInteger(since)?since:-1,code,live),
  ...(since===-1?[sql('DELETE FROM camp_guest WHERE code=? AND beat<?',code,active)]:[])
 ])
 if(!f.results.length)return dead()
 if(!r.meta.changes)return error('full',409)
 const row=f.results[0]
 return reply({id:who,revision:row.revision,age:Math.max(0,now-row.beat),frame:row.frame})
}
export default {
 async fetch(req,env){
  const u=new URL(req.url)
  if(u.pathname.startsWith('/camp/')){
   try{return await roomAPI(req,env)}catch{return error('busy',503)}
  }
  if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405})
  return asset(u,req.method==='HEAD')
 }
}
