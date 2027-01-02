import {putAwayTorch} from './gear.js'
import {at,R} from './world.js'
import {available,promote} from './backpack.js'
import {capacity,organize,storageTag} from './packs.js'
import {readLook} from './looks.js'
import {recipes} from './game.js'

// The wire format consists of intents. References are resolved against the
// authoritative world, never accepted as player/item objects from a guest.
export const intents=new Set(('indoor trackQuest claimQuest order approach stop equip unequip discard transfer arrange craft assembly attack collect shear catchBug stalk cast reel accent dodge useWild lightTorch eat repelNight feed takeBird withdraw rush inlay turnLamp toggleMachine repair clearRuin fuel brew serve trace grove').split(' '))
export const chores=new Set('lure install call windUp stew reclaim build send'.split(' '))
const point=a=>a&&[a.x,a.y]
const ref=a=>a?.source?.linkId??a?.linkId
const unit=a=>a&&[a.x,a.y,a.t]
const boxes=new Set('takeBird serve toggleMachine repair clearRuin inlay turnLamp fuel brew stalk'.split(' '))
const validKey=s=>typeof s==='string'&&/^[a-zA-Z][a-zA-Z0-9_-]{0,35}$/.test(s)&&!(s in Object.prototype)
const within=n=>Number.isInteger(n)&&Math.abs(n)<=R
const pos=a=>Array.isArray(a)&&within(a[0])&&within(a[1])
const slot=n=>Number.isInteger(n)&&n>=0&&n<64
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const actors=d=>[...d.w.eco.visitors,...d.w.eco.herds,...d.w.eco.swarm,...d.log.dens.pack]
export function encode(d,op,args){
 const [a,b,c,e]=args
 if(boxes.has(op))return [op,unit(a),b]
 switch(op){
 case 'collect':return [op,ref(a),b?.map(ref),c?.map(ref)]
 case 'arrange':return [op,unit(a),b,[c??-1,e??-1,args[4]??0],storageTag(d,a)]
 case 'transfer':return [op,unit(a),b,c,e===1,(b?d.slots[c]:a.contents?.[c]?.id)]
 case 'attack':return [op,ref(a),b,c,['rack','web','hive'].includes(a?.t)?unit(a):null]
 case 'catchBug':case 'feed':case 'shear':return [op,ref(a),b]
 case 'cast':return [op,point(a)]
 case 'craft':case 'assembly':return [op,a]
 case 'grove':case 'trace':return [op,a.map(point).slice(0,64),b]
 default:return [op,...args]
 }
}
export function applyOrder(sim,line){
 if(!Array.isArray(line)||line.length>6)return
 const [op,a,b,c,e,id]=line,d=sim.data,p=d.p
 const active=k=>validKey(k)&&(k==='hand'||available(d,k))
 const find=n=>Number.isSafeInteger(n)?actors(d).find(x=>x.linkId===n):null
 const node=k=>{if(!pos(k))return;const o=at(d.w,k[0],k[1]);if(o&&o.t===k[2])return o}
 const item=k=>validKey(k)&&d.inv[k]>0
 if(d.dead){
  if(op==='revive'&&p.spirit?.age>=2.3)p.spirit.returning=true
  return
 }
 if(op==='indoor'){
  if(p.inside&&typeof a==='string')return sim.indoor(a,b,c,e,id)
  return
 }
 if(p.inside&&!['hand','look','arrange','transfer','swap','promote','equip','unequip','brew','serve','craft','assembly','stop','eat','useWild','trackQuest','claimQuest','lightTorch'].includes(op))return
 if(boxes.has(op)){
  const o=node(a)
  if(!o||op!=='stalk'&&distance(p,o)>1.85)return
  if(op==='turnLamp'&&o.t==='lamp'&&(b==='off'||b==='all'||Array.isArray(b)&&b.length===2&&b.every(n=>Number.isFinite(n)&&Math.abs(n)<=1)))return sim.turnLamp(o,b)
  if(op==='fuel'&&item(b))return sim.fuel(o,b)
  if(op==='brew'&&Array.isArray(b)&&b.length>=2&&b.length<=4&&b.every(item))return sim.brew(o,b)
  if(op==='stalk'&&o.t==='web'||op==='takeBird'&&['trap','cage'].includes(o.t)||op==='serve'&&(o.t==='pot'||o.t==='lodge')||op==='toggleMachine'&&o.t==='sprinkler'||op==='inlay'&&o.t==='lamp'||['repair','clearRuin'].includes(op))return sim[op](o)
  return
 }
 const w=sim.watch
 switch(op){
 case 'trackQuest':case 'claimQuest':if(validKey(a))return sim[op](a);break
 case 'hand':
  p.hand=active(a)?a:'hand';if(p.hand!=='torch')putAwayTorch(d);p.lantern=p.hand==='lantern';p.umbrella=p.hand==='umbrella';sim.eco.shield(p.hand==='net');break
 case 'look':p.look=readLook(a);break
 case 'swap':case 'promote':{
  organize(d)
  if(!slot(a)||a>=capacity(d))return
  if(op==='promote')return promote(d,a)
  if(!slot(b)||b>=capacity(d))return
  while(d.slots.length<=Math.max(a,b))d.slots.push('')
  ;[d.slots[a],d.slots[b]]=[d.slots[b],d.slots[a]];break
 }
 case 'order':case 'approach':case 'withdraw':
  if(!within(a)||!within(b))return
  if(op==='order'){
   if(active(c??'hand'))sim.order(a,b,c??'hand')
  }else sim[op](a,b)
  break
 case 'craft':case 'assembly':if(validKey(a)&&Object.hasOwn(recipes,a))return op==='craft'?sim.craft(a):sim.assembly(a,sim.benchNear(),true);break
 case 'stew':case 'windUp':case 'reclaim':return w[op]()
 case 'lure':if(['meat','fruit'].includes(a))return w.lure(a);break
 case 'install':case 'call':if(validKey(a))return w[op](a);break
 case 'build':return w.tower.build()
 case 'send':if(validKey(a))return w.tower.send(a);break
 case 'discard':if(item(a)&&within(b)&&within(c)&&slot(e))return sim.discard(a,b,c,e);break
 case 'equip':case 'eat':case 'useWild':if(item(a))return sim[op](a);break
 case 'unequip':if(a==='head'||a==='body')return sim.unequip(a);break
 case 'arrange':{
  const o=a==null?null:node(a)
  if(a!=null&&!o||!Array.isArray(c)||c.length!==3||!c.every(Number.isSafeInteger)||storageTag(d,o)!==e)return 0
  return sim.arrange(o,b,...c)
 }
 case 'transfer':{
  const o=node(a)
  organize(d)
  // Check the displayed row before committing. Another player might
  // already have taken it, moving a different item into that slot.
  if(!o||!slot(c)||typeof b!=='boolean'||!validKey(id)||(b?d.slots[c]:o.contents?.[c]?.id)!==id)return 0
  return sim.transfer(o,b,c,e?1:Infinity)
 }
 case 'collect':{
  const drop=i=>Number.isSafeInteger(i)&&d.loot.find(x=>x.linkId===i)
  const list=ids=>Array.isArray(ids)?ids.slice(0,128).map(drop).filter(Boolean):[]
  const target=drop(a)
  if(target)return sim.collect(target,list(b),c?list(c):undefined)
  break
 }
 case 'attack':{
  const foe=e?node(e):find(a)
  if(active(b)&&(foe||a==null))return sim.attack(foe||null,b,!!c)
  break
 }
 case 'shear':case 'feed':case 'catchBug':{
  const animal=find(a)
  if(!animal)return
  if(op==='shear'&&animal.kind==='yak')return sim.shear(animal)
  if(op==='feed'&&animal.kind==='rabbit'&&item(b))return sim.feed(animal,b)
  if(op==='catchBug')return sim.catchBug(animal)
  break
 }
 case 'cast':if(pos(a))return sim.cast({x:a[0],y:a[1]});break
 case 'reel':return sim.reel(!!a)
 case 'grove':case 'trace':
  if(Array.isArray(a)&&a.length<=64&&a.every(pos)&&(op==='trace'||item(b)))return sim[op](a.map(([x,y])=>({x,y})),b)
  break
 case 'stop':case 'accent':case 'repelNight':case 'rush':case 'lightTorch':case 'dodge':return sim[op]()
 }
}
