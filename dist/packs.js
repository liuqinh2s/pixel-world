import {pull,changeTemp,datesFor,stock} from './pantry.js'
import {life,take,storeItem} from './gear.js'
import {armor,boxSize} from './arsenal.js'
import {at,pass,cell,key} from './world.js'
export const baseSize=15
export const capacity=d=>baseSize+(armor[d.p?.worn?.body?.id]?.space||0)
export const limit=id=>life(id)||boxSize[id]||['rack','altar','lab','tent','fire','campfire','cage','sprinkler','pot','apiary'].includes(id)?1:
 ['meat','darkMeat','roast','bird','bee','butterfly','firefly','fish','perch','carp','moonfish'].includes(id)?8:
 ['wood','stone','flint','gold','arrow','stick','fiber'].includes(id)?30:16
export const used=inv=>Object.keys(inv).reduce((n,id)=>n+Math.ceil((inv[id]||0)/limit(id)),0)
export function free(d,id){
 const size=limit(id),n=d.inv[id]||0
 return Math.max(0,(capacity(d)-used(d.inv)+Math.ceil(n/size))*size-n)
}
export function fits(d,id,r){
 const inv={...d.inv}
 for(const k in r.cost)inv[k]=(inv[k]||0)-r.cost[k]
 inv[id]=(inv[id]||0)+(r.qty||1)
 return used(inv)<=capacity(d)
}
export function organize(d){
 const a=d.slots,need={}
 const cap=d.p?capacity(d):Math.max(a.length,baseSize)
 for(const k in d.inv)if(d.inv[k])need[k]=Math.ceil(d.inv[k]/limit(k))
 if(d.p?.torch>0&&!need.torch&&used(d.inv)<cap)need.torch=1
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
 const unit=d.kit?.[id]?.[index]
 const expires=id?stock(d,id)?.[index*size]:undefined
 return {id,index,unit,expires,n:Math.max(0,Math.min(size,(d.inv[id]||0)-index*size))}
}
// Stacks carry their own wear. No object storing units aliases the live kit.
function remove(d,id,n,index=0){
 const r={id,n}
 if(life(id)){
  if(id==='can')d.kit.can[0].water=d.p.water
  if(index)d.kit[id].unshift(...d.kit[id].splice(index,1))
  r.unit=take(d,id)
 }else{r.fresh=pull(d,id,n,index*limit(id));d.inv[id]-=n}
 return r
}
function insert(d,container,stack,cap,cold){
 const {id}=stack
 if(!stack.unit){
  for(const row of container)if(row.id===id){
   const k=Math.min(stack.n,limit(id)-row.n)
   if(k&&stack.fresh){const a=datesFor(d,row,cold);a.push(...stack.fresh.splice(0,k));a.sort((a,b)=>a-b)}
   row.n+=k;stack.n-=k
   if(!stack.n)return
  }
 }
 if(container.length<cap&&stack.n){container.push({...stack});stack.n=0}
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
 function transfer(o,into,index,n=Infinity){
  if(d.dead||p.aboard||!Number.isInteger(index)||index<0||!(n>0)||n!==Math.floor(n))return 0
  const legacy=o===p.savedCargo&&!!o
  if(!legacy&&(!boxSize[o?.t]||o.burn||at(w,o.x,o.y)!==o||Math.hypot(o.x-p.x,o.y-p.y)>1.6))return 0
  const list=legacy?o:(o.contents??=[])
  if(into){
   if(legacy)return 0
   organize(d)
   const row=stackAt(d,index)
   if(!row.n)return 0
   const id=row.id,space=(boxSize[o.t]-list.length)*limit(id)+list.reduce((a,k)=>a+(k.id===id?limit(id)-k.n:0),0)
   n=Math.min(space,n,row.n)
   if(!(n>0))return 0
   const removed=remove(d,id,n,row.index)
   if(n===row.n)d.slots[index]=''
   if(o.t==='cellar')removed.fresh=changeTemp(d,removed.fresh,4)
   insert(d,list,removed,boxSize[o.t],o.t==='cellar')
  }else{
   const r=list[index];if(!r)return 0
   n=Math.min(r.n,free(d,r.id),n)
   if(!n)return 0
   const fresh=datesFor(d,r,o.t==='cellar')?.splice(0,n)
   storeItem(d,r.id,n,r.unit,o.t==='cellar'?changeTemp(d,fresh,.25):fresh)
   if(!(r.n-=n))list.splice(index,1)
  }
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
 return {stow,equip,unequip,transfer,acquire,wearDown,absorb}
}
