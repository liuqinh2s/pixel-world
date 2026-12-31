// Absolute in-game expiry per serving. Stacks can mix harvests without making
// old food new. Moving between temperatures rescales only the time left.
import {DAY,dishes,ingredients} from './seasons.js'
const raw=new Set([...ingredients,'meat','darkMeat'])
const cooked=new Set(['meal','roast',...Object.keys(dishes)])
export const shelf=id=>raw.has(id)?5:cooked.has(id)?8:0
const order=(a,b)=>a-b
export function stock(d,id){
 if(!shelf(id)||!d.log)return
 const bins=d.log.pantry??={},a=bins[id]??=[],n=d.inv[id]||0
 // Crafting, eating and gifts use the oldest serving first.
 if(a.length>n)a.splice(0,a.length-n)
 while(a.length<n)a.push(d.time+shelf(id)*DAY)
 return a
}
export function pull(d,id,n=1,start=0){
 return stock(d,id)?.splice(start,n)
}
export function addFood(d,id,n,dates){
 const a=stock(d,id)
 if(!a)return
 for(let i=0;i<n;i++)a.push(dates?.[i]??d.time+shelf(id)*DAY)
 a.sort(order)
}
export function datesFor(d,r,cold=false){
 if(!shelf(r.id))return
 return r.fresh??=Array(r.n||1).fill(d.time+shelf(r.id)*DAY*(cold?4:1))
}
export const changeTemp=(d,a,k)=>a?.map(v=>d.time+(v-d.time)*k)
export function remaining(d,id,expiry){
 if(id==='honey')return '永久保鲜'
 const date=expiry??stock(d,id)?.[0]
 return date==null?'':'余 '+Math.max(.1,Math.ceil((date-d.time)*10/DAY)/10)+' 天'
}
// Food color measures the fraction left, not calendar days. The same
// berry keeps its fill level across ice-cellar transfers.
export function freshness(d,id,expires,cold=false){
 const days=shelf(id)
 if(!days||expires==null)return
 const ratio=(expires-d.time)/(days*DAY*(cold?4:1))
 const fill=Math.max(1,Math.min(100,Math.ceil(ratio*100)))
 const [tone,label]=ratio>.5?['good','新鲜']:ratio>.2?['aging','尚可']:['soon','即将变质']
 return {fill,tone,label}
}
export function freshnessBar(f){
 return f?'<span class="freshMeter '+f.tone+'" aria-hidden="true"><span style="height:'+f.fill+'%"></span></span>':''
}
export function staleStack(d,r,cold=false){
 const a=datesFor(d,r,cold)
 if(!a||a[0]>d.time)return 0
 const old=a.length
 while(a.length&&a[0]<=d.time)a.shift()
 if(!a.length){r.id='manure';delete r.fresh}
 else r.n=a.length
 return a.length?old-a.length:0
}
export function tendPantry(d,stow,msg){
 let losses=0
 for(const id of Object.keys(d.inv)){
  if(!d.inv[id]||!shelf(id))continue
  const a=stock(d,id)
  while(a.length&&a[0]<=d.time){a.shift();d.inv[id]--;losses++}
 }
 if(losses){
  stow('manure',losses);msg(losses+' 份食物腐熟成粪肥 · 可给菜圃施肥')
  d.stats.spoiled=(d.stats.spoiled||0)+losses
 }
 // A spoiled serving breaks up the bait. Remaining fruit keeps its own dates.
 const baits=d.log?.dens?.bait
 if(baits)for(let i=baits.length-1;i>=0;i--){
  const b=baits[i]
  b.fresh??=Array(b.id==='fruit'?3:1).fill(d.time+shelf(b.id)*DAY)
  if(!(b.fresh[0]<=d.time))continue
  baits.splice(i,1)
  const fresh=b.fresh.filter(t=>t>d.time)
  compost(d,b,b.fresh.length-fresh.length)
  if(fresh.length)d.loot.push({x:b.x,y:b.y,ox:b.x,oy:b.y,id:b.id,n:fresh.length,fresh,manual:true,spill:true,bait:true,slot:0,start:d.time})
  msg('诱饵失效 · 变质的食物已成粪肥'+(fresh.length?'，新鲜浆果可捡回':''))
 }
 for(const a of d.loot){
  let n=staleStack(d,a)
  for(const r of a.cargo||[])n+=staleStack(d,r)
  if(n)compost(d,a,n)
 }
 for(const r of d.p.savedCargo||[]){
  const n=staleStack(d,r)
  if(n)compost(d,d.p,n)
 }
}
export function compost(d,o,n){
 const {x,y}=o
 d.loot.push({x,y,ox:x,oy:y,id:'manure',n,manual:true,spill:true,compost:true,slot:0,start:d.time})
}
