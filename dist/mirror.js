import {loadData,session} from './game.js'
import {at,playable} from './world.js'
import {intents,chores,encode,actors} from './orders.js'
import {organize} from './packs.js'

// Never run a second copy of the simulation on the network client. Interpolate
// the actor poses locally and keep object identity for open menus and tools.
function replace(dst,src){
 for(const k of Object.keys(dst))if(!Object.hasOwn(src,k))delete dst[k]
 Object.assign(dst,src)
}
function list(dst,src){
 const byId=new Map(dst.filter(a=>a.linkId).map(a=>[a.linkId,a]))
 dst.length=0
 for(const a of src){
  const old=byId.get(a.linkId)
  if(old)replace(old,a)
  dst.push(old||a)
 }
}
function syncLog(log,frame,state){
 const {dens,lightship}=log
 const pack=dens.pack
 list(pack,frame.log.dens.pack)
 replace(dens,{...frame.log.dens,pack})
 replace(lightship,frame.log.lightship)
 replace(log,{...state.log,dens,lightship})
}
const optimistic=new Set(['trackQuest','claimQuest','lightTorch','craft','assembly','equip','unequip','discard','arrange','transfer','fuel','inlay'])
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function mirror(first,id,handle,send){
 const start=first.states[id],f=first.world
 const d=loadData(JSON.stringify({...f,...start,log:{...start.log,...f.log}}))
 d.member=id;d.follower=true;d.guide=9;d.started=true
 let players=[],self={},state={},pose=new Map(),destination,lag=0,block=0,applied=0
 d.group={others:p=>players.filter(a=>a.id!==id).map(a=>a.p)}
 const {w,p}=d,base=session(d,(t,o)=>{if(t==='note')handle(t,o)})
 let keys=new Set(Object.keys(f.nodes)),edits=JSON.stringify(f.edits)
 function order(op,args,run){
  const n=send(encode(d,op,args))
  if(!n)return false
  if(run){block=n;return run()}
  return true
 }
 d.syncSlot=(...args)=>{block=send(args)||block}
 function remoteWatch(obj){
  return new Proxy(obj,{get(target,k){
   if(k==='tower')return remoteWatch(target.tower)
   if(chores.has(k))return (...args)=>order(k,args,()=>target[k](...args))
   return target[k]
  }})
 }
 const watch=remoteWatch(base.watch)
 const combat=new Proxy(base.combat,{get(target,k){
  if(k==='swing')return self.swing
  if(k==='pose')return a=>pose.get(a.linkId)||target.pose(a)
  return target[k]
 }})
 const sim=new Proxy(base,{get(target,k){
  if(k==='watch')return watch
  if(k==='combat')return combat
  if(k==='warning')return ()=>state.warning
  if(['job','fishing','hurt','repel'].includes(k))return self[k]
  if(['target','counter','shades'].includes(k))return state[k]
  if(intents.has(k))return (...args)=>{
   if(k==='assembly'&&!args[2])return base.assembly(...args)
   if(k==='reel'&&!self.fishing||k==='stop'&&!self.job&&!self.fishing&&!state.target&&!p.walking&&!self.swing)return
   if(k==='attack'&&args[2]===false)return false
   return order(k,args,optimistic.has(k)?()=>base[k](...args):null)
  }
  return target[k]
 }})
 function apply(packet,initial=false){
  const world=packet.world,s=packet.states[id]
  if(!s||world.seed!==w.seed)return
  const wasDead=d.dead
  const actor=packet.players.find(a=>a.id===id)
  let rebuild=initial
  const full=s.ack>=block
  if(full){
   const closet=p.closet
   const prev={x:p.x,y:p.y,step:p.step}
   replace(p,s.p)
   p.closet=closet
   destination={x:p.x,y:p.y,step:p.step}
   if(!initial&&dist(prev,p)<2.4&&!p.spirit&&!wasDead)Object.assign(p,prev)
   replace(d.inv,s.inv);replace(d.kit,s.kit);replace(d.stats,s.stats)
   d.slots.splice(0,d.slots.length,...s.slots);d.home=s.home;d.dead=s.dead
   syncLog(d.log,world,s)
   list(d.loot,world.loot);d.falls.splice(0,d.falls.length,...world.falls)
   for(const k of keys)if(!(k in world.nodes)&&w.nodes[k]){
    const o=w.nodes[k];w.nodes[k]={x:o.x,y:o.y,t:o.t}
   }
   keys=new Set(Object.keys(world.nodes))
   for(const [k,o] of Object.entries(world.nodes)){
    if(o&&w.nodes[k]?.t===o.t)replace(w.nodes[k],o)
    else if(o||w.nodes[k]){
     if(o)w.nodes[k]=o
     else delete w.nodes[k]
     rebuild=true
    }
   }
   const stamp=JSON.stringify(world.edits)
   if(stamp!==edits){
    edits=stamp
    for(const [k,n] of Object.entries(world.edits))w.tiles[k]=n
    replace(w.edits,world.edits)
    handle('terrain',undefined)
   }
   const runs=world.seen.runs
   for(let i=0;i<runs.length;i+=2)w.seen.fill(1,runs[i],runs[i]+runs[i+1])
   for(const [k,x] of Object.entries(world.eco)){
    const cur=w.eco[k]
    if(['visitors','herds','swarm'].includes(k))list(cur,x)
    else if(['soil','cuts'].includes(k))replace(cur,x)
    else w.eco[k]=x
   }
   organize(d)
   state=s;self=actor
  }
  d.time=world.time;lag=0
  players=packet.players
  base.refreshMirror(rebuild)
  pose=new Map(packet.poses)
  const c=base.combat,byId=new Map(actors(d).map(a=>[a.linkId,a]))
  c.tells.clear()
  for(const [i,t,v] of packet.tells)if(byId.has(i))c.tells.set(byId.get(i),{...t,victim:v===id?p:null})
  c.marks.splice(0,c.marks.length,...packet.marks)
  if(!initial&&!!d.dead!==!!wasDead)handle(d.dead?'death':'return',{})
  for(const [seq,type,o] of s.events){
   if(seq<=applied)continue
   applied=seq
   if(type==='use'){
    const obj=at(w,o.x,o.y)
    if(obj&&dist(p,obj)<2.5)handle(type,obj)
    else if(o.t==='pan')handle(type,o)
   }else if(['note','gain','say','terrain','catch','broken','sound','resetMode','burst','impact'].includes(type))handle(type,o)
  }
 }
 function smooth(dt,dir){
  if(!destination||d.dead)return
  const k=1-Math.exp(-dt*17)
  lag+=dt
  if(lag<.28)d.time+=dt
  let dx=destination.x-p.x,dy=destination.y-p.y
  if(dir&&lag<.35&&!p.aboard){
   const r=Math.hypot(...dir)||1
   const x=dir[0]/r*dt*3.9,y=dir[1]/r*dt*3.9
   if(playable(w,p.x+x,p.y+y)&&dist(p,destination)<1.1){
    p.x+=x;p.y+=y;p.walking=true;p.step+=dt*6.43
    // Do not pull a moving guest towards an earlier server sample.
    dx=destination.x-p.x;dy=destination.y-p.y
    if(dx*dir[0]+dy*dir[1]<=0&&Math.hypot(dx,dy)<1.16)return
   }
  }
  p.x+=dx*k;p.y+=dy*k
  if(dist(p,destination)<.008){p.x=destination.x;p.y=destination.y}
  p.step+=(destination.step-p.step)*k
 }
 apply(first,true)
 return {sim,apply,smooth,get seen(){return applied}}
}
