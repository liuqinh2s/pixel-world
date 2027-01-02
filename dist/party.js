import {DAY,NIGHT,newGame,session,saveData,loadData,worldState} from './game.js'
import {actors,applyOrder} from './orders.js'
import {pass,cell,at,pathTo} from './world.js'
import {restoreTools} from './gear.js'
import {organize} from './packs.js'
import {readLook,sets} from './looks.js'
import {available} from './backpack.js'
export const nick=(s,fallback='旅人')=>typeof s==='string'&&s.replace(/[^\p{L}\p{N}·_-]/gu,'').slice(0,8)||fallback
export const palette=['#ffe079','#6defcd','#ff9f8e','#9fcaff']
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const limitKeys=(data,keys)=>Object.fromEntries(keys.map(k=>[k,data[k]]))
const unpack=d=>limitKeys(d,['p','inv','kit','slots','stats','home','dead'])
function personal(d){
 const {dens,lightship,...log}=d.log
 return {...unpack(d),log}
}
// Meet on a free neighbouring tile. Leave the destination player's own
// square free so a tap on their name never hides either character.
export function meet(sim,friend){
 if(sim.data.p.inside){
  if(friend.inside?.site!==sim.data.p.inside.site)return false
  sim.indoor('go',Math.round(friend.inside.x),Math.round(friend.inside.y));return true
 }
 if(friend.inside){const o=sim.data.w.nodes[friend.inside.site];if(o?.t!=='lodge')return false;sim.order(o.x,o.y,'hand');return true}
 const {p,w}=sim.data,x=Math.round(friend.x),y=Math.round(friend.y)
 const busy=sim.data.group.others(p)
 const choices=[]
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
  const a={x:x+dx,y:y+dy}
  if(!dx&&!dy||busy.some(q=>gap(q,a)<.74)||!pass(w,a.x,a.y)||at(w,a.x,a.y))continue
  choices.push(a)
 }
 choices.sort((a,b)=>gap(a,p)-gap(b,p))
 const dest=choices.find(a=>pathTo(w,p,a.x,a.y))
 if(!dest)return false
 sim.approach(dest.x,dest.y)
 return true
}
function companion(d,who,n,old){
 // Companion inventories and food clocks belong to this world only.
 let rec=old
 if(!rec){
  const a=d.p
  const p={...limitKeys(a,['x','y','heat']),look:readLook(sets[n%sets.length]?.look),worn:{},hp:100,hunger:76,mind:92,
   wet:0,warm:0,cool:0,water:0,torch:d.time%DAY>=NIGHT?30:0,rescueLight:d.time%DAY>=NIGHT,face:0,step:0,flip:false,walking:false}
  rec={p,inv:{},kit:{},slots:[],log:{record:{},best:0,landed:0},home:d.home,dead:false,stats:{eaten:0,laid:0,digs:0,fires:0}}
 }
 if(old){restoreTools(rec);rec.p.look=readLook(rec.p.look)}
 const p=rec.p,w=d.w
 if(!rec.dead&&!p.aboard&&(!old||!pass(w,p.x,p.y))){
  const x=Math.round(p.x),y=Math.round(p.y)
  outer:for(let r=1;r<=170;r++)for(let i=-r;i<=r;i++)for(const [a,b] of [[i,r],[r,i],[i,-r],[-r,i]]){
   if(cell(w,x+a,y+b)&&pass(w,x+a,y+b)&&!at(w,x+a,y+b)&&!d.group.others(p).some(q=>gap(q,{x:x+a,y:y+b})<.65)){
    p.x=x+a;p.y=y+b;break outer
   }
  }
 }
 Object.assign(rec.log,{dens:d.log.dens,lightship:d.log.lightship})
 return {...rec,w,member:who,follower:true,group:d.group,loot:d.loot,falls:d.falls,guide:9,time:d.time,started:true,firstSeason:d.firstSeason}
}
export function readCamp(str){
 const {world,players}=JSON.parse(str)
 if(!world||!Array.isArray(players))throw Error('invalid camp')
 return {world:loadData(world),players}
}
export function copyCamp(d){
 const world=loadData(saveData(d,true))
 if(world.dead)return {world:newGame(d.w.seed,d.firstSeason),players:[]}
 return {world,players:[]}
}
function actorState(s){
 const d=s.data,p=d.p
 const j=s.job&&limitKeys(s.job,['x','y','mode','item','tool','progress','dx','dy','count','length','perfect','hit','filling'])
 const swing=s.combat.swing&&limitKeys(s.combat.swing,['id','start','progress','dx','dy','x','y'])
 return {indoorGoal:s.indoorGoal,p:limitKeys(p,['x','y','look','flip','walking','step','face','worn','hand','umbrella','lantern','torch','aboard','inside','spirit','hp','heat','wet','veil']),
  leg:s.leg,job:j,swing,repel:s.repel,fishing:s.fishing,hurt:s.hurt}
}
export function hostParty(save,name,handle,changed=()=>{}){
 const d=save.world,roster=new Map(),rest=new Map(save.players),resumes=new Map()
 const hub={root:d,steered:new Set(),marks:[],brains:new WeakMap(),tells:new Map(),
  others:p=>[...roster.values()].map(a=>a.sim.data.p).filter(q=>q!==p),
  driver(a,j){
   const all=[...roster.values()].map(r=>r.sim.data.p).filter(p=>!p.spirit&&!p.aboard)
   const locked=j.attack?.victim||j.angry>d.time&&j.foe
   if(all.includes(locked)&&!locked.inside)return locked
   return all.sort((p,q)=>Number(!!p.inside)-Number(!!q.inside)||gap(a,p)-gap(a,q))[0]
  }
 }
 Object.assign(d,{group:hub,member:'host',guide:9,started:true})
 const sim=session(d,handle)
 roster.set('host',{id:'host',sim,n:0,name:nick(name,'房主')})
 let serial=0
 for(const a of [...actors(d),...d.loot])serial=Math.max(serial,a.linkId||0)
 function assign(){
  for(const a of [...actors(d),...d.loot])a.linkId??=++serial
 }
 function write(){
  for(const [id,r] of roster)if(id!=='host'){rest.delete(id);rest.set(id,personal(r.sim.data))}
  return JSON.stringify({world:saveData(d,true),players:[...rest].slice(-32)})
 }
 function notify(r,type,o){
  if(type==='save'){changed();return}
  if(!['fixture','use','note','gain','say','terrain','catch','broken','sound','resetMode','burst','impact'].includes(type))return
  if(type==='use')o={x:o.x,y:o.y,t:o.t}
  if(type==='burst')o=limitKeys(o,['x','y','t','dx','dy','perfect','mode','last','n'])
  if(type==='terrain')handle(type,o)
  if(type==='burst'&&gap(d.p,o)<7)handle(type,o)
  if(type==='say')o={text:o.text}
  r.events.push([++r.event,type,o]);if(r.events.length>24)r.events.shift()
 }
 function connect(id,packet){
  const n=[1,2,3].find(n=>![...roster.values()].some(a=>a.n===n))
  if(!n)return
  let name=nick(packet.name,'旅人')
  if([...roster.values()].some(r=>r.name===name))name=name.slice(0,6)+'·'+(n+1)
  const peer={n,id,name,ack:0,events:[],event:0}
  const saved=resumes.get(id)
  if(saved?.run===packet.run)Object.assign(peer,saved)
  resumes.delete(id)
  const g=companion(d,id,n,rest.get(id))
  peer.sim=session(g,(t,o)=>notify(peer,t,o))
  g.p.hand=available(g,g.p.hand)?g.p.hand:'hand'
  roster.set(id,peer);handle('note',{text:peer.name+' 加入营地'});changed();return peer
 }
 function disconnect(id){
  if(id==='host')return
  const r=roster.get(id);if(!r)return
  const a=r.sim.data;a.p.walking=false
  resumes.set(id,{run:r.run,ack:r.ack,event:r.event})
  rest.delete(id);rest.set(id,personal(a));roster.delete(id)
  if(rest.size>32){const first=rest.keys().next().value;resumes.delete(first);rest.delete(first)}
  handle('note',{text:r.name+' 离开了营地'});changed()
 }
 function receive(guests,now,paused=false){
  let changedInput=false
  for(const id of roster.keys())if(!guests.some(r=>r.id===id))disconnect(id)
  for(const {id,packet:p,age} of guests){
   if(!/^[a-f0-9]{64}$/.test(id)||!p||p.v!==1||!Array.isArray(p.ops)||typeof p.run!=='string'||!/^[a-f0-9]{16}$/.test(p.run))continue
   const r=roster.get(id)||connect(id,p)
   if(!r)continue
   if(r.run!==p.run){changedInput=true;r.run=p.run;r.ack=0;r.events=[];r.event=0;r.sim.stop()}
   r.events=r.events.filter(([i])=>i>p.seen)
   r.last=now-age;r.dir=Array.isArray(p.dir)&&p.dir.length===2&&p.dir.every(v=>Number.isFinite(v)&&Math.abs(v)<10000)?p.dir:null
   r.gather=p.gather!==false;r.hold=!!p.hold
   if(paused||age>5000){r.dir=r.tap=null;r.hold=false;continue}
   for(const action of p.ops.slice(0,32)){
    if(!Array.isArray(action)||action[0]!==r.ack+1)continue
    r.ack=action[0];changedInput=true
    try{
     const cmd=action[1]
     if(Array.isArray(cmd)&&cmd[0]==='step'&&cmd.length===3&&cmd.slice(1).every(n=>Number.isFinite(n)&&Math.abs(n)<=10000)){
      r.tap=cmd.slice(1);r.left=.085
      continue
     }
     if(!['hand','look'].includes(cmd?.[0]))r.tap=null
     const result=applyOrder(r.sim,cmd)
     if(result===0&&['arrange','transfer'].includes(cmd[0]))notify(r,'note',{text:'格子已变化，请重新查看'})
    }catch{notify(r,'note',{text:'操作没有完成，请重试'})}
   }
   organize(r.sim.data)
  }
  return changedInput
 }
 function tick(dt,dir,now){
  hub.steered.clear()
  sim.tick(dt,dir)
  for(const [id,r] of roster)if(id!=='host'){
   const live=now-r.last<900
   const s=r.sim
   if(live&&r.hold&&!r.dir)s.attack(null,s.data.p.hand||'hand',false)
   const move=live&&(r.dir||r.tap)
   s.tick(dt,move||null)
   if(r.tap&&(r.left-=dt)<=0)r.tap=null
   if(r.gather&&d.loot.length)s.gatherNearby()
   if(!available(s.data,s.data.p.hand))s.data.p.hand='hand'
  }
 }
 function renderList(){
  return [...roster.values()].map(r=>({id:r.id,n:r.n,name:r.name,...actorState(r.sim)}))
 }
 function frame(paused){
  assign()
  const players=renderList(),states={}
  const world=worldState(d,true)
  for(const k of ['p','inv','stats','home','dead','kit','slots'])delete world[k]
  world.log={dens:d.log.dens,lightship:d.log.lightship}
  for(const [id,r] of roster)if(id!=='host'){
   const s=r.sim
   organize(s.data)
   const rec=personal(s.data)
   rec.p={...rec.p};delete rec.p.closet
   states[id]={...rec,ack:r.ack,run:r.run,events:r.events,shades:s.shades,warning:!!s.warning(),counter:s.counter,
    target:s.target&&limitKeys(s.target,['x','y','action'])}
  }
  const tells=[...hub.tells].map(([a,t])=>[a.linkId,limitKeys(t,['start','x','y','second','breach','connected','evaded']),[...roster.values()].find(r=>r.sim.data.p===t.victim)?.id])
  return {v:1,players,states,paused,world,tells,marks:hub.marks,poses:actors(d).filter(a=>a.warn!=null||a.hp!=null).map(a=>[a.linkId,sim.combat.pose(a)])}
 }
 return {sim,receive,write,tick,frame,roster,renderList}
}
