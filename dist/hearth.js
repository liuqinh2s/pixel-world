import {at,key,cell,put,treeTypes,hash} from './world.js'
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
export const fireRadius=o=>o?.t==='fire'?levels[fireLevel(o.fuel)].radius:
 o?.burn?.lit?(treeTypes.includes(o.t)?3.4:1.9):0
export const fuelValues={
 wood:105,charcoal:150,fiber:22,reedRoot:14,herb:9,feather:8,silk:12,wool:26,
 acorn:18,cone:32,wing:10,catkin:9,daisy:5,spore:4,berrySeed:16,
 carrotSeed:6,tomatoSeed:5,cornSeed:9,pumpkinSeed:8,turnipSeed:6,
 sod1:16,sod2:21,sod3:18,sod4:8,logBed:90,torch:78,
 study:34,lantern:48,lure:5,lamp:64,apiary:90,lining:52,salve:11,bridge:138,bed:160,tent:220,
 axe:25,pick:28,shovel:38,bench:215,rod:75,can:38,umbrella:76,net:45,boat:250
}
// Reusable equipment and finished objects require an explicit choice at
// the hearth. An accidental tap with an axe must never destroy the axe.
export const quickFuel=id=>!!fuelValues[id]&&!life(id)&&!['torch','study','lure','lamp','apiary','lining','salve','bridge','bed','tent'].includes(id)
export function worth(data,id){
 const base=fuelValues[id]||0
 return life(id)?Math.ceil(base*condition(data,id)/life(id)):base
}
export const kindling=t=>treeTypes.includes(t)||['grass','reed','twig','sapling','flower','berry','bush','shoot','stump'].includes(t)
export const onFire=o=>!!o?.burn?.lit

// Keep active fires on the plants themselves. Only the small runtime index
// needs to be rebuilt when loading an existing world.
export function vegetationFire(data,lights,eco,{sound,fx,msg,removeHost}){
 const {w,p}=data,e=w.eco
 const active=new Set(Object.values(w.nodes).filter(o=>o.burn))
 for(const o of active)if(onFire(o))lights.push(o)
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
  eco.patch(o.x,o.y).wet=100
  if(!silent&&distance(o)<8){
   sound('quench');fx('burst',{x:o.x,y:o.y,t:'water'});msg('火灭了')
  }
 }
 function ignite(o,silent=false){
  const {x,y,t}=o
  o.burn={lit:true,start:data.time,until:data.time+(treeTypes.includes(t)?14:t==='stump'?9:t==='grass'?5:7)}
  active.add(o);lights.push(o)
  if(!silent&&distance(o)<9){
   fx('burst',{x,y,t:'ignite'});sound('ignite')
   msg('着火了 · 用浇水壶扑灭')
  }
 }
 function spent(o,silent){
  const {x,y,t}=o,k=key(x,y),g=cell(w,x,y)
  clear(o);removeHost(o)
  delete w.nodes[k]
  const soil=eco.patch(x,y)
  soil.humus=Math.max(soil.humus||0,18)
  if(treeTypes.includes(t))put(w,x,y,'stump',{tree:t,charred:true})
  else if(t==='reed'&&g===4)put(w,x,y,'shoot',{kind:'reed',age:-60})
  else if(['grass','twig'].includes(t))e.regrow[k]={x,y,g,t,when:data.time+DAY}
  if(!silent&&distance(o)<8){
   fx('burst',{x,y,t:'cinder'});sound('fireOut')
   if(treeTypes.includes(t))msg('点焦树桩收取木炭')
  }
 }
 function step(sky,silent=false){
  for(const o of active){
   if(at(w,o.x,o.y)!==o){clear(o);continue}
   if(sky.wet||sky.snow||(!o.burn.lit&&!sky.hot))douse(o,silent)
   else if(data.time>=o.burn.until){
    if(o.burn.lit)spent(o,silent)
    else ignite(o,silent)
   }
  }
 }
 function sun(sky,dt,sleeping){
  // Only the sun can start a new fire. Never silently ignite a distant
  // garden or start a new fire while a day is being skipped in a tent.
  if(sleeping||!sky.hot||sky.wet){e.sunTime=0;return}
  const day=Math.floor(data.time/DAY)
  if(e.fireDay===day)return
  e.sunTime=(e.sunTime||0)+dt
  if(e.sunTime<32||active.size)return
  let choice,best=-1
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const x=Math.round(p.x)+i,y=Math.round(p.y)+j,o=at(w,x,y)
   if(!o||!(treeTypes.includes(o.t)||o.t==='grass'||o.t==='twig')||o.planted!=null||distance(o)<1.6||distance(o)>4.6)continue
   const s=eco.survey(x,y,sky)
   if(s.wetland||s.moist>=40||s.shore||s.shade>.6)continue
   const score=hash(x,y,w.seed+day)+(o.t==='grass'?.65:0)-s.moist/60
   if(score>best){best=score;choice=o}
  }
  if(!choice)return
  choice.burn={lit:false,start:data.time,until:data.time+7}
  active.add(choice);e.fireDay=day
  sound('smoke');msg('草木冒烟了 · 赶快浇水')
 }
 function danger(){
  for(const o of active)if(onFire(o)&&distance(o)<.84)return true
  return false
 }
 return {ignite,douse,step,sun,danger}
}
