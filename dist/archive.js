// Keep both revisions under one key in IndexedDB. Compare the revision read
// at load time before rotating a backup or writing a slot.
function database(factory){
 return new Promise((resolve,reject)=>{
  const open=factory.open('pixelworld.saves',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('slots')
  open.onsuccess=()=>{const db=open.result;db.onversionchange=()=>db.close();resolve(db)}
  open.onerror=()=>reject(open.error)
  open.onblocked=()=>reject(Error('busy'))
 })
}
function record(db,key,change){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('slots',change?'readwrite':'readonly')
  const store=tx.objectStore('slots'),req=store.get(key)
  let failure,result
  req.onsuccess=()=>{
   try{
    result=change?change(req.result):req.result
    if(change)store.put(result,key)
   }catch(e){failure=e;tx.abort()}
  }
  tx.oncomplete=()=>resolve(result)
  tx.onabort=()=>reject(failure||tx.error)
 })
}
export class SlotChanged extends Error{}
export async function openSlot(key,decode,scope=globalThis){
 let db,local,stored,old,backup,broken=false,data,recovered=false
 try{db=await database(scope.indexedDB);stored=await record(db,key)}catch{db=null}
 try{local=scope.localStorage;old=local.getItem(key);backup=local.getItem(key+'.bak')}catch{local=null}
 let useDB=!!stored||!!db&&!old&&!backup
 const candidates=[stored?.current,stored?.backup,old,backup]
 let good=null
 for(const raw of candidates){
  if(!raw)continue
  try{
   data=decode(raw);good=raw;recovered=broken||raw!==(stored?.current||old);break
  }catch{broken=true}
 }
 // Older worlds stay in localStorage until space runs out. Never remove a
 // different slot or rotate an unreadable primary over the working backup.
 let last=good,pending
 function commit(raw){
  return record(db,key,current=>{
   if(current?.current!==stored?.current&&current?.current!==raw)throw new SlotChanged()
   return {current:raw,backup:last&&last!==raw?last:current?.backup}
  }).then(result=>{stored=result;last=raw;recovered=false;return true})
 }
 function write(raw){
  if(raw===last&&!recovered&&!pending)return true
  if(!useDB&&local){
   try{
    const current=local.getItem(key)
    if(current!==old&&current!==raw)throw new SlotChanged()
    if(last&&last!==raw)local.setItem(key+'.bak',last)
    local.setItem(key,raw);last=old=raw;recovered=false;return true
   }catch(err){if(!db||err instanceof SlotChanged)throw err}
  }
  if(!db)throw Error('storage unavailable')
  useDB=true
  const next=pending?pending.then(()=>commit(raw)):commit(raw)
  pending=next
  const done=()=>{if(pending===next)pending=null}
  next.then(done,done)
  return next
 }
 return {data,broken:broken&&!data,recovered,write,get external(){return useDB}}
}
