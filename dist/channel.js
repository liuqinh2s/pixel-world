// The same path works for cellular, Wi-Fi and desktop. No game port, account,
// third-party signalling service or direct exposure of player IPs is needed.
const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('')
export const codeOf=s=>String(s||'').toUpperCase().split('#CAMP=').pop().replace(/[\s-]/g,'')
export const isCode=s=>/^[A-HJ-NP-Z2-9]{10}$/.test(s)
export function deviceKey(nick){
 const key='pixelworld.friend.'+nick
 let v=hex(16)
 try{
  const prev=localStorage.getItem(key)
  if(/^[0-9a-f]{32}$/.test(prev))return prev
  localStorage.setItem(key,v)
 }catch{}
 return v
}
export async function exchange(op,body){
 const res=await fetch('/camp/'+op,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),
  signal:AbortSignal.timeout(7000),cache:'no-store',credentials:'omit',keepalive:op==='leave'||op==='end'})
 if(!res.ok){
  const e=Error('room')
  e.kind=({409:'full',410:'closed',413:'large',400:'invalid',404:'unsupported',403:'rejected'})[res.status]||'offline'
  throw e
 }
 return res.json()
}
export async function encodeFrame(frame){
 const raw=JSON.stringify(frame,(key,value)=>typeof value==='number'&&!Number.isInteger(value)?Math.round(value*10000)/10000:value)
 if(!globalThis.CompressionStream)return 'j'+raw
 const data=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
 const b=new Uint8Array(data)
 if(b.toBase64)return 'z'+b.toBase64()
 let s=''
 for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384))
 return 'z'+btoa(s)
}
function safe(k,v){
 if(k==='__proto__'||k==='constructor'||k==='prototype'||/[<>&"'\\]/.test(k))throw Error('unsafe key')
 if(typeof v==='string'&&/[<>"'\\]/.test(v))throw Error('unsafe value')
 return v
}
export async function decodeFrame(frame){
 let raw=frame.slice(1)
 if(frame[0]==='z'){
  let bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(raw)
  else{
   const decoded=atob(raw);bytes=new Uint8Array(decoded.length)
   for(let i=0;i<bytes.length;i++)bytes[i]=decoded.charCodeAt(i)
  }
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
  const blocks=[]
  for(let n=0;;){
   const {done,value}=await reader.read()
   if(done)break
   if((n+=value.length)>2400000){await reader.cancel();throw Error('frame too long')}
   blocks.push(value)
  }
  raw=blocks.length===1?new TextDecoder().decode(blocks[0]):await new Blob(blocks).text()
 }
 // A JSON reviver visits every number as a separate JS callback. Validate
 // each key and string before admitting the packet to the live mirror.
 const parsed=JSON.parse(raw),todo=[parsed]
 while(todo.length){
  const obj=todo.pop()
  if(obj==null||typeof obj!=='object')continue
  for(const k of Object.keys(obj)){
   const v=safe(k,obj[k])
   if(v&&typeof v==='object')todo.push(v)
  }
 }
 if(parsed?.v!==1||!Array.isArray(parsed.players)||parsed.players.length>4||!Array.isArray(parsed.world?.seen?.runs))throw Error('frame')
 return parsed
}
export async function createRoom(){
 const secret=hex(16)
 const {code}=await exchange('create',{secret})
 return {secret,code}
}
// One in-flight request per device. The owner acknowledges monotonically
// numbered actions. Retries never replay a craft, deposit or attack.
export function channel({code,secret,owner,name,input,receive,frame,status,ended}){
 const run=hex(8)
 let since=-1,seen=0,seq=0,ops=[],timer,stopped=false,busy=false,pending=false,fail=0,hasGuests=false
 let lastGood=performance.now(),known=false,due=Infinity
 // A late browser timer need not stall a foreground client that is still
 // drawing frames. Both callbacks share one deadline and one request.
 function schedule(ms){
  clearTimeout(timer);due=performance.now()+ms
  timer=setTimeout(poll,ms)
 }
 function pump(){
  if(!stopped&&!busy&&performance.now()>=due)poll()
 }
 const call=(op,extra={})=>exchange(op,{code,secret,...extra})
 const kick=()=>{
  if(stopped)return
  if(busy){pending=true;return}
  schedule(0)
 }
 function stop(notify=true){
  if(stopped)return
  stopped=true;clearTimeout(timer)
  if(notify)call(owner?'end':'leave').catch(()=>{})
 }
 async function poll(){
  if(busy||stopped)return
  clearTimeout(timer);due=Infinity;busy=true;pending=false
  const before=performance.now()
  try{
   if(owner){
    const state=hasGuests?await encodeFrame(frame()):''
    const r=await call('host',{frame:state})
    if(stopped)return
    // A command just reached the host. Return its result without waiting
    // another full polling interval. Retries have already been filtered.
    if(receive(r.guests,before))pending=true
    if(!hasGuests&&r.guests.length)pending=true
    hasGuests=!!r.guests.length
   }else{
    const packet={v:1,name,run,seen,ops,...input()}
    const r=await call('guest',{packet,since})
    if(stopped)return
    if(r.age>4200){status('retry');fail=1;return}
    if(r.frame&&r.revision>since){
     const data=await decodeFrame(r.frame)
     if(stopped)return
     const state=data.states[r.id]
     if(state?.run===run){
      seen=receive(data,r.id,send)
      ops=ops.filter(([i])=>i>state.ack)
      known=true
     }
    }
    since=r.revision
   }
   lastGood=performance.now();fail=0;status(owner||known?'ok':'joining')
  }catch(e){
   if(stopped)return
   if(e.kind&&e.kind!=='offline'||performance.now()-lastGood>(known||owner?32000:14500)){
    stop(!owner||e.kind==='large');ended(e.kind||'offline');return
   }
   fail++
   if(fail>=2)status('retry')
  }finally{
   busy=false
   if(!stopped){
    const delay=fail?Math.min(3200,420*fail):pending?5:owner&&!hasGuests?620:Math.max(18,135-(performance.now()-before))
    schedule(delay)
   }
  }
 }
 function send(cmd){
  if(stopped||ops.length>=72)return 0
  ops.push([++seq,cmd]);kick();return seq
 }
 kick()
 return {send,kick,stop,pump}
}
