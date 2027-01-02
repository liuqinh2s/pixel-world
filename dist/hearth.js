import {supplied} from './farm.js'
import {repairs} from './relief.js'
import {running} from './tide.js'
import {at,key,cell,put,treeTypes,hash,dirs} from './world.js'
import {DAY} from './seasons.js'
import {life,condition} from './gear.js'

// A second of fuel is a second of world time. The same bands drive the
// sprite, the map-space light test, the heater and the fire's audio.
export const capacity=330
export const levels=[
 {min:0,title:'熄灭',radius:0},
 {min:1,title:'微火',radius:1.65},
 {min:30,title:'小火',radius:2.45},
 {min:85,title:'中火',radius:3.2},
 {min:150,title:'旺火',radius:4},
 {min:240,title:'烈火',radius:4.8}
]
export function fireLevel(seconds){
 if(!(seconds>0))return 0
 let n=1
 while(n+1<levels.length&&seconds>=levels[n+1].min)n++
 return n
}
export const isHearth=t=>t==='fire'||t==='campfire'
export const burnRate=sky=>sky.weather==='storm'?2.25:sky.wet?1.5:1
export const maxFuel=o=>o.t==='campfire'?135:o.t==='sprinkler'?420:capacity
export const range=4
export const fireRadius=o=>isHearth(o?.t)?levels[fireLevel(o.fuel)].radius:
 o?.burn?.lit?(treeTypes.includes(o.t)?3.4:1.9):0
export const fuelValues={
 stick:24,rush:22,lab:295,rope:60,board:245,paper:65,seed:6,manure:38,comb:30,trap:75,cage:60,razor:16,veil:52,campfire:110,
 wood:105,charcoal:150,fiber:22,reedRoot:14,herb:9,feather:8,silk:12,wool:26,
 acorn:18,cone:32,wing:10,catkin:9,daisy:5,spore:4,berrySeed:16,
 carrotSeed:6,tomatoSeed:5,cornSeed:9,pumpkinSeed:8,turnipSeed:6,
 sod1:16,sod2:21,sod3:18,sod4:8,logBed:90,torch:78,
 study:34,lantern:48,lure:5,lamp:64,apiary:90,lining:52,salve:11,bridge:138,bed:160,tent:220,
 axe:25,pick:28,shovel:38,bench:215,rod:75,can:38,umbrella:76,net:45,boat:250
}
// Reusable equipment, rare materials and finished objects need confirmation at
// the hearth. An accidental tap with an axe must never destroy the axe.
export const quickFuel=id=>!!fuelValues[id]&&!life(id)&&!['torch','study','lure','lamp','apiary','lining','salve','bridge','bed','tent','trap','cage','campfire','veil','lab','comb','board','rope','paper','wool','silk','feather'].includes(id)
export function worth(data,id){
 const base=fuelValues[id]||0
 return life(id)?Math.ceil(base*condition(data,id)/life(id)):base
}
export const structures=['chest','rack','tent','web','apiary','hive','bench','lab','bed','ripe','lamp','pigHouse','hareHouse','fishHouse','trap','cage','deck']
export const kindling=t=>treeTypes.includes(t)||structures.includes(t)||['grass','reed','twig','sapling','flower','berry','bush','shoot','stump','fungus'].includes(t)
export const onFire=o=>!!o?.burn?.lit

// The burn, wet soil, machine charge, and any snowball in flight survive a save.
// Rebuild only the runtime indices. No frame-by-frame scan of the whole island.
export function vegetationFire(data,lights,eco,{sound,fx,msg,removeHost,edit}){
 const {w,p}=data,e=w.eco
 const active=new Set(),machines=new Set()
 for(const o of Object.values(w.nodes)){
  if(o.t==='sprinkler')machines.add(o)
  if(o.burn){active.add(o);if(onFire(o)&&!lights.includes(o))lights.push(o)}
 }
 const distance=o=>Math.hypot(p.x-o.x,p.y-o.y)
 function clear(o){
  active.delete(o)
  const i=lights.indexOf(o)
  if(i>=0)lights.splice(i,1)
  delete o.burn
 }
 function douse(o,silent=false){
  if(!o?.burn)return
  clear(o)
  if(o.t==='deck')delete w.nodes[key(o.x,o.y)]
  if(o.t==='lamp')lights.push(o)
  eco.patch(o.x,o.y).wet=100
  if(!silent&&distance(o)<8){
   sound('quench');fx('burst',{x:o.x,y:o.y,t:'water'});msg('火灭了')
  }
 }
 const dry=o=>o&&!o.burn&&!o.charred&&kindling(o.t)&&!(['bed','ripe'].includes(o.t)&&o.moist>0)&&(e.soil[key(o.x,o.y)]?.wet||0)<=40
 function smoke(o,cause,silent){
  if(!dry(o))return
  // Moving water wets both banks. Rain pools and winter ice cannot
  // protect a whole base and a deliberate torch remains dangerous.
  if(dirs.some(([dx,dy])=>running(w,e.cuts[key(o.x+dx,o.y+dy)])))return
  const wait=cause==='sun'?7:3+hash(o.x,o.y,w.seed)*1.5
  o.burn={lit:false,cause,start:data.time,until:data.time+wait}
  active.add(o)
  if(!silent&&distance(o)<9&&data.time>=(e.warning||0)){
   e.warning=data.time+3;sound('smoke')
   msg((cause==='sun'?'高温自燃':'火星飞溅')+' · 浇水或空手拍灭烟点')
  }
 }
 function spread(o,silent){
  for(const [i,j] of dirs){
   const x=o.x+i,y=o.y+j
   let target=at(w,x,y)
   if(!target&&cell(w,x,y)===8&&!(e.soil[key(x,y)]?.wet>40))target=put(w,x,y,'deck')
   smoke(target,'spread',silent)
  }
 }
 function ignite(o,silent=false){
  const {x,y,t}=o
  const duration=treeTypes.includes(t)||structures.includes(t)?14:t==='stump'?9:t==='grass'?5:7
  o.burn={lit:true,start:data.time,until:data.time+duration,next:data.time+1.8}
  active.add(o);if(!lights.includes(o))lights.push(o)
  if(!silent&&distance(o)<9){
   fx('burst',{x,y,t:'ignite'});sound('ignite')
   if(!(data.time<e.alarm)){msg('着火了 · 泼水、冰块或粪肥能灭火');e.alarm=data.time+4}
  }
 }
 function spent(o,silent){
  const {x,y,t}=o,k=key(x,y),g=cell(w,x,y)
  clear(o);removeHost(o)
  if(o.contents)for(const s of o.contents)data.loot.push({...s,x:o.x,y:o.y,ox:o.x,oy:o.y,start:data.time,slot:0,manual:true})
  delete w.nodes[k]
  if(data.home===k)data.home=null
  const soil=eco.patch(x,y)
  soil.humus=Math.max(soil.humus||0,18)
  if(t==='deck'){
   edit(x,y,e.cuts[k]&&!e.cuts[k].water?7:0)
   if(!cell(w,x,y)&&key(p.x,p.y)===k&&!p.aboard)eco.rescue()
  }
  else if(treeTypes.includes(t)||structures.includes(t))put(w,x,y,'stump',{tree:t,charred:true,...(structures.includes(t)?{frame:{when:data.time,left:o.unit?.left,prism:o.prism}}:{})})
  else if(t==='reed'&&g===4)put(w,x,y,'shoot',{kind:'reed',age:-60})
  else if(['grass','twig'].includes(t))e.regrow[k]={x,y,g,t,when:data.time+DAY}
  if(!silent&&distance(o)<8){
   fx('burst',{x,y,t:'cinder'});sound('fireOut')
   if(repairs[t])msg('留下了残骸 · 点选修缮或取炭')
   else if(treeTypes.includes(t)||structures.includes(t))msg('地上留下了木炭')
  }
 }
 function defend(o,silent,water){
  if(at(w,o.x,o.y)!==o){machines.delete(o);return}
  if(o.shot){
   if(o.shot.until>data.time)return
   const {x,y}=o.shot
   delete o.shot
   const target=at(w,x,y)
   if(target?.burn){
    data.stats.snowStops=(data.stats.snowStops||0)+1
    douse(target,silent)
   }
   eco.patch(x,y).wet=100
  }
  if(o.off||!water&&o.fuel<=0||o.reload>data.time)return
  let first
  for(const a of active){
   if(Math.hypot(o.x-a.x,o.y-a.y)>range)continue
   if([...machines].some(b=>b.shot?.x===a.x&&b.shot?.y===a.y))continue
   if(!first||a.burn.until<first.burn.until)first=a
  }
  if(!first)return
  o.shot={x:first.x,y:first.y,start:data.time,until:data.time+.52}
  o.reload=data.time+1.25
  if(!silent&&distance(o)<9)sound('swoosh')
 }
 function step(sky,silent=false,dt=0){
  for(const m of machines){
   const water=supplied(w,m)
   if(!m.off&&!water&&m.fuel>0){
    m.fuel=Math.max(0,m.fuel-dt)
    if(!m.fuel&&!silent&&distance(m)<9)msg('水雾塔没燃料了！')
   }
   defend(m,silent,water)
  }
  for(const o of active){
   if(at(w,o.x,o.y)!==o){clear(o);continue}
   const b=o.burn
   if(sky.wet||sky.snow||(!b.lit&&b.cause==='sun'&&!sky.hot))douse(o,silent)
   else if(data.time>=b.until){
    if(b.lit)spent(o,silent)
    else ignite(o,silent)
   }else if(b.lit&&data.time>=(b.next??b.start+1.8)){
    b.next=data.time+4;spread(o,silent)
   }
  }
  for(let i=lights.length-1;i>=0;i--){
   const f=lights[i]
   if(!isHearth(f.t))continue
   const before=f.fuel
   f.fuel=Math.max(0,f.fuel-dt*burnRate(sky))
   if(f.banked&&f.fuel<100)delete f.banked
   if(f.t==='campfire'&&!f.banked&&f.fuel>=100&&!sky.wet&&!sky.snow&&!(f.spark>data.time)){
    spread(f,silent);f.spark=data.time+4
   }
   if(!f.fuel){
    if(before&&!silent&&distance(f)<6)sound('fireOut')
    if(f.t==='campfire'){lights.splice(i,1);delete w.nodes[key(f.x,f.y)]}
   }
  }
 }
 function sun(sky,dt,sleeping){
  if(sleeping||!sky.hot||sky.wet){e.sunTime=0;return}
  e.sunTime=(e.sunTime||0)+dt
  if(e.sunTime<32)return
  e.sunTime=0
  let choice,best=-Infinity
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
   const x=Math.round(p.x)+i,y=Math.round(p.y)+j,o=at(w,x,y)
   if(!dry(o)||distance(o)>5)continue
   const s=eco.survey(x,y,sky)
   if(s.wetland||s.moist>=40||s.shore||s.shade>.6)continue
   const score=hash(x,y,w.seed+Math.floor(data.time))+(o.t==='grass'?.35:0)-s.moist/60
   if(score>best){best=score;choice=o}
  }
  if(choice)smoke(choice,'sun',false)
 }
 function danger(){
  for(const o of active)if(onFire(o)&&distance(o)<.84)return true
  return false
 }
 return {ember(o){smoke(o,'kite',false);if(o.burn?.cause==='kite'){o.burn.until=data.time+7;return true}},ignite,douse,step,sun,danger,machines,active}
}
