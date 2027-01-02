import {beside} from './homestead.js'
import {pull,changeTemp,datesFor,stock} from './pantry.js'
import {treeSeeds} from './seasons.js'
import {life,take,storeItem,placeable,putAwayTorch} from './gear.js'
import {armor,boxSize} from './arsenal.js'
import {at,pass,cell,key} from './world.js'
export const baseSize=15
export const capacity=d=>baseSize+(armor[d.p?.worn?.body?.id]?.space||0)
export const limit=id=>life(id)||boxSize[id]||['pump','rotor','sprayer','reaper','pigHouse','hareHouse','rack','altar','lab','tent','fire','campfire','cage','sprinkler','pot','apiary'].includes(id)?1:
 ['meat','darkMeat','roast','bird','bee','butterfly','firefly','fish','perch','carp','moonfish'].includes(id)?8:
 ['wood','stone','flint','gold','arrow','stick','fiber'].includes(id)?30:16
export const used=inv=>Object.keys(inv).reduce((n,id)=>n+Math.ceil((inv[id]||0)/limit(id)),0)
// The simulation consumes totals. Only user-arranged stacks need a partition.
// Reconcile it with the real pantry after harvesting, eating or spoiling.
// The pantry remains the source of truth for every expiry date.
const order=(a,b)=>a-b
function reconcile(d){
 const groups=d.p?.stacks
 if(!groups)return
 for(const [id,rows] of Object.entries(groups)){
  const size=limit(id),total=d.inv[id]||0
  if(!total||size===1||!Array.isArray(rows)||rows.length>capacity(d)||
    rows.some(r=>!Number.isInteger(r?.n)||r.n<1||r.n>size)){delete groups[id];continue}
  const dates=stock(d,id)
  let add=total-rows.reduce((n,r)=>n+r.n,0),extra
  if(dates){
   const left=new Map()
   for(const t of dates)left.set(t,(left.get(t)||0)+1)
   for(const r of rows){
    const kept=[]
    for(const t of Array.isArray(r.fresh)?r.fresh:[])if(left.get(t)&&kept.length<size){kept.push(t);left.set(t,left.get(t)-1)}
    r.fresh=kept;r.n=kept.length
   }
   extra=[]
   for(const [date,n] of left)for(let i=0;i<n;i++)extra.push(date)
   add=extra.length
  }
  for(let i=rows.length-1;add<0&&i>=0;i--){
   const k=Math.min(-add,rows[i].n)
   rows[i].n-=k;add+=k
  }
  for(let i=0;add>0;i++){
   const r=rows[i]??={n:0}
   const k=Math.min(add,size-r.n)
   r.n+=k;add-=k
   if(extra)(r.fresh??=[]).push(...extra.splice(0,k))
   r.fresh?.sort(order)
  }
  // Remove the corresponding visual cell, not another stack of that item.
  let i=0
  for(let j=0;j<d.slots.length;j++)if(d.slots[j]===id&&rows[i++]?.n===0)d.slots[j]=''
  groups[id]=rows.filter(r=>r.n)
  if(groups[id].length<=1)delete groups[id]
 }
 if(!Object.keys(groups).length)delete d.p.stacks
}
const countFor=(d,id)=>d.p?.stacks?.[id]?.length??Math.ceil((d.inv[id]||0)/limit(id))
export function occupied(d){
 reconcile(d)
 return Object.keys(d.inv).reduce((sum,id)=>sum+countFor(d,id),0)
}
export function free(d,id){
 const size=limit(id)
 return Math.max(0,(capacity(d)-occupied(d)+countFor(d,id))*size-(d.inv[id]||0))
}
export function fits(d,id,r){
 const inv={...d.inv}
 for(const k in r.cost)inv[k]=(inv[k]||0)-r.cost[k]
 inv[id]=(inv[id]||0)+(r.qty||1)
 reconcile(d)
 let count=used(inv)
 for(const [k,rows] of Object.entries(d.p?.stacks||{})){
  let spent=r.cost[k]||0,rest=0
  for(const row of [...rows].reverse()){if(row.n>spent)rest++;spent=Math.max(0,spent-row.n)}
  count+=Math.max(0,rest-Math.ceil(inv[k]/limit(k)))
 }
 return count<=capacity(d)
}
export function organize(d){
 const a=d.slots,need={}
 const cap=d.p?capacity(d):Math.max(a.length,baseSize)
 if(occupied(d)>cap&&d.p)delete d.p.stacks
 for(const k in d.inv)if(d.inv[k])need[k]=countFor(d,k)
 for(let i=0;i<a.length;i++){
  if(need[a[i]]>0&&i<cap)need[a[i]]--
  else a[i]=''
 }
 while(a.length&&!a.at(-1))a.pop()
 for(const id of Object.keys(need))while(need[id]-->0){
  const i=a.indexOf('')
  if(i<0&&a.length>=cap)break
  a[i<0?a.length:i]=id
 }
}
export function stackAt(d,i){
 const id=d.slots[i],size=limit(id),index=d.slots.slice(0,i).filter(k=>k===id).length
 const unit=d.kit?.[id]?.[index],part=d.p?.stacks?.[id]?.[index]
 const n=part?.n??Math.max(0,Math.min(size,(d.inv[id]||0)-index*size))
 const fresh=part?.fresh??(id?stock(d,id)?.slice(index*size,index*size+n):undefined)
 return {id,index,unit,expires:fresh?.[0],fresh,n}
}
// Stacks carry their own wear. No object storing units aliases the live kit.
function remove(d,id,n,index=0){
 const r={id,n}
 if(life(id)){
  if(id==='can')d.kit.can[0].water=d.p.water
  if(id==='torch'&&index){d.inv.torch--;r.unit=d.kit.torch.splice(index,1)[0];return r}
  if(index)d.kit[id].unshift(...d.kit[id].splice(index,1))
  r.unit=take(d,id)
 }else{
  const rows=d.p?.stacks?.[id],part=rows?.[index]
  if(part){
   const dates=stock(d,id)
   r.fresh=part.fresh?.splice(0,n)
   for(const t of r.fresh||[])dates.splice(dates.indexOf(t),1)
   if(!(part.n-=n))rows.splice(index,1)
   if(rows.length<=1)delete d.p.stacks[id]
  }else r.fresh=pull(d,id,n,index*limit(id))
  d.inv[id]-=n
 }
 return r
}

// Keep contents dense for fire, spoilage, repair and old saves. 'cell' is
// the position in the grid, independent of the object's index in contents.
export const BOX=32
export function chestGrid(o){
 const rows=Array(boxSize[o.t]).fill(null),later=[]
 for(const row of o.contents||[]){
  const i=row.cell
  if(Number.isInteger(i)&&i>=0&&i<rows.length&&!rows[i])rows[i]=row
  else later.push(row)
 }
 for(const row of later){const i=rows.indexOf(null);if(i>=0)rows[i]=row}
 return rows
}
function bagGrid(d){
 organize(d)
 return Array.from({length:capacity(d)},(_,i)=>{
  const {id,n,unit,fresh}=stackAt(d,i)
  if(!n)return null
  return {id,n,...(unit?{unit:{...unit,...(id==='can'&&!d.slots.slice(0,i).includes('can')?{water:d.p.water}:{})}}:{}),
   ...(fresh?{fresh:[...fresh]}:{})}
 })
}
function writeBag(d,bag){
 const inv={},kit={},pantry={},parts={}
 d.slots.length=0
 for(const row of bag){
  d.slots.push(row?.id||'')
  if(!row)continue
  const {id,n,unit,fresh}=row
  inv[id]=(inv[id]||0)+n
  if(life(id))(kit[id]??=[]).push(unit||{left:life(id),water:0})
  if(fresh)(pantry[id]??=[]).push(...fresh)
  if(limit(id)>1)(parts[id]??=[]).push({n,...(fresh?{fresh} :{})})
 }
 for(const id of Object.keys(d.inv)){
  d.inv[id]=0
  if(d.kit[id])d.kit[id]=[]
  if(d.log.pantry?.[id])d.log.pantry[id]=[]
 }
 Object.assign(d.inv,inv);Object.assign(d.kit,kit)
 for(const [id,a] of Object.entries(pantry))(d.log.pantry??={})[id]=a.sort(order)
 for(const id in parts)if(parts[id].length<2)delete parts[id]
 d.p.stacks=parts
 d.p.water=kit.can?.[0]?.water||0
 if(!inv.lantern)d.p.lantern=false
 if(!inv.umbrella)d.p.umbrella=false
}
function fold(rows){
 const result=[]
 for(const r of rows.filter(Boolean)){
  if(!life(r.id))for(const b of result){
   if(b.id!==r.id)continue
   const k=Math.min(limit(b.id)-b.n,r.n)
   if(!k)continue
   b.n+=k;r.n-=k
   if(b.fresh){b.fresh.push(...r.fresh.splice(0,k));b.fresh.sort(order)}
  }
  if(r.n)result.push(r)
 }
 const rank=r=>life(r.id)?0:boxSize[r.id]||placeable.includes(r.id)?1:r.fresh||r.id==='honey'?2:3
 result.sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id,'en')||b.n-a.n)
 return result.concat(Array(rows.length-result.length).fill(null))
}
// Execute on private rows. Failed validation, no space, cancellation or
// partial swaps never leave a debit on one side without the matching credit.
function arrangeRows(d,o,op,from,to,qty){
 const cold=o?.t==='cellar'
 let bag=bagGrid(d),box=o?chestGrid(o).map(r=>{
  if(!r)return null
  const copy={...r};delete copy.cell
  const dates=datesFor(d,copy,cold)
  if(dates)copy.fresh=[...dates]
  return copy
 }):[]
 if(o&&box.filter(Boolean).length!==(o.contents?.length||0))return 0
 const burning=d.p.torchHeld&&bag.find(a=>a?.id==='torch')?.unit
 const grid=i=>i>=BOX?box:bag
 const index=i=>i>=BOX?i-BOX:i
 const valid=i=>Number.isInteger(i)&&i>=0&&index(i)<grid(i).length
 const get=i=>grid(i)[index(i)]
 const set=(i,r)=>grid(i)[index(i)]=r
 function convert(r,i,j){
  if(cold&&grid(i)!==grid(j)&&r.fresh)r.fresh=changeTemp(d,r.fresh,j>=BOX?4:.25)
  return r
 }
 function move(i,j,wanted,swap){
  if(!valid(i)||!valid(j)||i===j)return 0
  const a=get(i),b=get(j)
  if(!a)return 0
  if(b&&(a.id!==b.id||life(a.id))){
   if(!swap||wanted<a.n)return 0
   set(i,convert(b,j,i));set(j,convert(a,i,j))
   return a.n
  }
  const n=Math.min(a.n,wanted,limit(a.id)-(b?.n||0))
  if(n<=0)return 0
  const r=convert({...a,n,...(a.fresh?{fresh:a.fresh.splice(0,n)}:{})},i,j)
  if(b){
   b.n+=n
   if(b.fresh){b.fresh.push(...r.fresh);b.fresh.sort(order)}
  }else set(j,r)
  if(!(a.n-=n))set(i,null)
  return n
 }
 function quick(i,wanted,existingOnly=false){
  if(!o||!valid(i)||!get(i))return 0
  const dst=i>=BOX?bag:box,base=i>=BOX?0:BOX
  let n=0
  for(const fill of [true,false]){
   if(!fill&&existingOnly)break
   for(let j=0;j<dst.length&&get(i)&&n<wanted;j++)
    if(!!dst[j]===fill)n+=move(i,j+base,wanted-n,false)
  }
  return n
 }
 if(!Number.isSafeInteger(qty)||qty<0||qty>30)return 0
 const wanted=qty||Infinity
 let moved=0
 if(op==='move')moved=move(from,to,wanted,true)
 else if(op==='quick')moved=quick(from,wanted)
 else if(op==='bag'){bag=fold(bag);moved=1}
 else if(!o)return 0
 else if(op==='box'){box=fold(box);moved=1}
 else if(op==='all'){
  for(let i=0;i<box.length;i++)moved+=quick(BOX+i,Infinity)
 }else if(op==='match'||op==='earth'){
  const types=new Set(box.filter(Boolean).map(r=>r.id))
  const matches=r=>r&&(op==='match'?types.has(r.id)&&limit(r.id)>1:treeSeeds[r.id]||r.id.startsWith('sod')||r.id==='cube')
  // Fill partial stacks across the whole box before using any empty cells.
  for(const partial of [true,false])for(let i=0;i<bag.length;i++)if(matches(bag[i]))moved+=quick(i,Infinity,partial)
 }
 if(!moved)return 0
 if(burning&&burning!==bag.find(a=>a?.id==='torch')?.unit)putAwayTorch(d)
 writeBag(d,bag)
 if(o)o.contents=box.flatMap((r,cell)=>r?[{...r,cell}]:[])
 return moved
}
// Ground piles have no slot cap. Equipment and loaded bags are still
// individual records, and a burned crate retains ownership of its contents.
export function pileAt(d,a){
 if(!a.manual)return [a]
 const k=key(a.x,a.y)
 return d.loot.filter(b=>b.manual&&key(b.x,b.y)===k)
}
export function ground(d,stack,x,y){
 const {w,p}=d
 const dry=(a,b)=>pass(w,a,b)&&cell(w,a,b)
 const px=Math.round(p.x),py=Math.round(p.y)
 if(x==null){
  const side=p.flip?-1:1
  const spot=[[side,0],[0,1],[-side,0],[0,0],[0,-1]].find(([i,j])=>dry(px+i,py+j)&&!at(w,px+i,py+j))
  x=px+(spot?.[0]||0);y=py+(spot?.[1]||0)
 }
 if(!dry(x,y)){
  outer:for(let r=1;r<=220;r++)for(let a=-r;a<=r;a++)for(const [i,j] of [[a,-r],[a,r],[-r,a],[r,a]]){
   if(dry(x+i,y+j)){x+=i;y+=j;break outer}
  }
 }
 const drop={x,y,ox:p.x,oy:p.y,start:d.time,manual:true,loose:true,slot:0,n:1,...stack}
 if(life(drop.id)&&!drop.unit&&!drop.units)drop.unit={left:life(drop.id),water:0}
 const dates=datesFor(d,drop)
 if(limit(drop.id)>1&&!drop.unit&&!drop.units&&!drop.cargo){
  const old=d.loot.find(b=>b.manual&&b.id===drop.id&&!b.cargo&&!b.unit&&!b.units&&
   (b.loose||b.grave||b.spill||b.n==null)&&key(b.x,b.y)===key(x,y))
  if(old){
   if(dates){const arr=datesFor(d,old);arr.push(...dates);arr.sort((a,b)=>a-b)}
   old.loose=true;old.n=(old.n||1)+drop.n
   if(drop.grave)old.grave=drop.grave
   if(drop.spill)old.spill=true
   return old
  }
 }
 d.loot.push(drop);return drop
}
export function putDown(d,id,slot,spot){
 organize(d)
 const i=slot??d.slots.indexOf(id)
 if(i<0||!Number.isInteger(i)||d.slots[i]!==id)return
 const row=stackAt(d,i)
 if(!row.n)return
 const stack=remove(d,id,row.n,row.index)
 d.slots[i]=''
 organize(d)
 return {drop:ground(d,stack,spot.x,spot.y),n:row.n}
}
function overflow(d,capacity,rows){
 let excess=used(d.inv)-capacity
 if(excess<=0)return
 for(const id of [...new Set([...Object.keys(d.inv),...d.slots].reverse())]){
  if(!id)continue
  while(d.inv[id]>0&&excess>0){
   const n=(d.inv[id]-1)%limit(id)+1
   rows.unshift(remove(d,id,n,life(id)?d.inv[id]-1:0));excess--
  }
  if(!excess)break
 }
}
export function migratePack(d){
 d.p.worn??={}
 for(const slot of ['head','body']){
  const a=d.p.worn[slot]
  if(a&&(armor[a.id]?.slot!==slot||!(a.left>0&&a.left<=life(a.id))))throw Error('bad outfit')
 }
 if(used(d.inv)>capacity(d))overflow(d,capacity(d),d.p.savedCargo??=[])
}
export function inventory(d,{msg,fx,sound,stop,name}){
 const {p,w}=d
 function commit(){
  organize(d);sound('shift');fx('save')
 }
 function stow(id,n=1,unit,fresh){
  const got=Math.min(n,free(d,id))
  if(got){storeItem(d,id,got,unit,fresh);fx('gain',{id,n:got})}
  if(got<n){ground(d,{id,n:n-got,unit,fresh:fresh?.slice(got),spill:true});msg('背包满了，余下的'+name(id)+'留在脚边')}
  return got
 }
 function removeWear(slot,defer=false){
  const worn=p.worn[slot]
  if(!worn)return
  const {id,...unit}=worn
  if(armor[id].space){
   organize(d)
   const cargo=[]
   for(let i=d.slots.length-1;i>=baseSize;i--){
    const r=stackAt(d,i)
    if(r.n)cargo.unshift({...remove(d,r.id,r.n,r.index),pocket:i})
    d.slots.pop()
   }
   delete p.worn[slot]
   overflow(d,baseSize,cargo)
   ground(d,{id,n:1,unit,cargo})
   msg(name(id)+'放在脚边'+(cargo.length?' · 含 '+cargo.length+' 格物品':''))
  }else{delete p.worn[slot];if(defer)return {id,unit};stow(id,1,unit)}
 }
 function equip(id,drop){
  if(d.dead||p.aboard||!armor[id]||(drop?(!d.loot.includes(drop)||drop.id!==id||Math.hypot(drop.x-p.x,drop.y-p.y)>1.85):!d.inv[id]))return false
  stop()
  const slot=armor[id].slot,unit=drop?drop.unit:take(d,id)
  if(drop)d.loot.splice(d.loot.indexOf(drop),1)
  const removed=removeWear(slot,!!armor[id].space)
  if(slot==='head'&&p.veil>0){stow('veil');p.veil=0}
  p.worn[slot]={id,...unit}
  if(drop){
   organize(d)
   for(const r of drop.cargo||[]){
    const old=used(d.inv)
    stow(r.id,r.n,r.unit,r.fresh)
    if(used(d.inv)>old&&r.pocket>=baseSize&&r.pocket<capacity(d)&&!d.slots[r.pocket]){
     while(d.slots.length<=r.pocket)d.slots.push('')
     d.slots[r.pocket]=r.id
    }
   }
  }
  // Restoring the previous armor before the new bag is attached can
  // spill it onto the ground despite free extension slots.
  if(removed)stow(removed.id,1,removed.unit)
  sound('equip');commit();return true
 }
 function unequip(slot){
  if(d.dead||p.aboard||!p.worn[slot])return
  stop();removeWear(slot);commit()
 }
 function arrange(o,op,from=-1,to=-1,qty=0){
  if(o&&(p.inside||o.t==='lodge')&&!beside(d,o,'cupboard'))return 0
  if(d.dead||o&&(p.aboard||!boxSize[o.t]||o.burn||at(w,o.x,o.y)!==o||Math.hypot(o.x-p.x,o.y-p.y)>1.6))return 0
  const moved=arrangeRows(d,o,op,from,to,qty)
  if(moved)commit()
  return moved
 }
 // Traditional transfer() accepts a dense row index, including legacy cargo.
 function transfer(o,into,index,n=Infinity){
  if(d.dead||p.aboard||!Number.isInteger(index)||index<0||!(n>0)||n!==Math.floor(n)||!o)return 0
  if(o!==p.savedCargo){
   if(!boxSize[o.t]||(!into&&!o.contents?.[index])||(into&&index>=capacity(d)))return 0
   const pos=into?index:BOX+chestGrid(o).indexOf(o.contents[index])
   return arrange(o,'quick',pos,-1,n===Infinity?0:Math.min(30,n))
  }
  if(into||!o[index])return 0
  const r=o[index]
  n=Math.min(n,r.n,free(d,r.id))
  if(!n)return 0
  storeItem(d,r.id,n,r.unit,datesFor(d,r)?.splice(0,n))
  if(!(r.n-=n))o.splice(index,1)
  commit();return n
 }
 function acquire(b){
  if(!d.loot.includes(b))return false
  if(b.cargo&&armor[b.id]?.space)return equip(b.id,b)
  const total=b.n||1,got=Math.min(total,free(d,b.id))
  if(!got)return false
  if(b.units)for(const u of b.units.splice(0,got))storeItem(d,b.id,1,u)
  else storeItem(d,b.id,got,b.unit,datesFor(d,b)?.splice(0,got))
  if(got===total)d.loot.splice(d.loot.indexOf(b),1)
  else b.n=total-got
  fx('gain',{id:b.id,n:got})
  return got===total
 }
 function wearDown(slot,wear){
  const r=p.worn[slot]
  if(!r||armor[r.id].space)return
  r.left-=wear
  if(wear>=1)fx('condition',{id:r.id})
  if(r.left<=0){
   delete p.worn[slot];sound('break');msg(name(r.id)+'损坏了');fx('broken',{id:r.id})
  }
 }
 function absorb(raw){
  let rem=raw
  for(const slot of ['body','head']){
   const g=armor[p.worn[slot]?.id]?.guard
   if(!g)continue
   const absorbed=Math.max(0,Math.min(rem*g,p.worn[slot].left,rem-raw*.2))
   rem-=absorbed;wearDown(slot,absorbed)
  }
  if(raw-rem>1)sound('snap')
  return Math.max(1,Math.ceil(raw*.2),Math.round(rem))
 }
 return {stow,equip,unequip,arrange,transfer,acquire,wearDown,absorb}
}
// Compact state tag for concurrent gestures. Never trust item data sent by
// a guest. A changed chest or inventory invalidates the whole gesture.
export function storageTag(d,o){
 organize(d)
 // Light and rain protection tick on the host while the guest is dragging.
 // Their changing wear is not a slot change. Move the current host unit.
 const items=[...new Set(d.slots)].map(id=>{
  const kit=d.kit[id]
  const units=id==='lantern'||id==='umbrella'||id==='torch'?kit?.slice(1):kit
  return [d.inv[id],units,d.log.pantry?.[id]]
 })
 const state=JSON.stringify([d.slots,d.p.water,d.p.stacks,items,o?.contents])
 let n=0
 for(let i=0;i<state.length;i++)n=(Math.imul(n,31)+state.charCodeAt(i))|0
 return n
}
