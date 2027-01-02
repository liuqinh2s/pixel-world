import {at,key,xy,pathTo,solid,wouldTrapPlayer} from './world.js'
import {DAY} from './seasons.js'
import {running} from './tide.js'

// Only the frame survives a fire. A repaired machine can never return
// more materials than went into the repair, even after another fire.
export const repairs={
 chest:{wood:3},bench:{wood:2,stone:2},lab:{wood:4,stone:3,gold:1},
 lamp:{wood:2,stone:2,firefly:1},tent:{wood:3,fiber:2,rush:2},
 bed:{wood:1,fiber:1},rack:{fiber:2,wood:1},trap:{stick:1,rush:1,fiber:2},cage:{wood:2,stone:2,rush:1}
}
export const ruin=o=>o?.t==='stump'&&o.charred&&repairs[o.tree]?o.tree:null
const camp=o=>o&&(repairs[o.t]||['cellar','altar','vault','pot','fire','sprinkler','apiary'].includes(o.t))
export function threatens(w,a){
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(camp(at(w,a.x+i,a.y+j)))return true
 return false
}
export const reach=4.5
export function relief(data,eco,burning,{msg,sound,fx}){
 const {w,p,loot}=data,e=w.eco
 function alarm(){
  let best,priority=-1
  for(const o of burning.active){
   if(!o.burn||!threatens(w,o))continue
   const score=(o.burn.lit?2:0)+(camp(o)?1:0)
   if(score>priority){priority=score;best=o}
  }
  return best
 }
 function source(){
  let best,score=0
  for(const k of Object.keys(e.cuts)){
   const c=e.cuts[k]
   if(!running(w,c)||c.refill>data.time)continue
   const [x,y]=xy(+k)
   let n=0
   for(const a of burning.active)if(Math.hypot(a.x-x,a.y-y)<=reach&&threatens(w,a))
    n+=(camp(a)?3:1)*(a.burn.lit?2:1)
   if(n<=score)continue
   const route=pathTo(w,p,x,y,true)
   if(route){score=n;best={x,y,route}}
  }
  return best
 }
 function flush(x,y){
  const c=e.cuts[key(x,y)]
  if(!running(w,c)||c.refill>data.time||Math.hypot(x-p.x,y-p.y)>1.57||p.aboard||data.dead)return msg('水沟还没蓄好水，试试浇水壶')
  let n=0
  for(const a of burning.active)if(Math.hypot(a.x-x,a.y-y)<=reach){
   burning.douse(a,true);n++
   fx('burst',{x:a.x,y:a.y,t:'water'})
  }
  if(!n)return msg('沟岸四格内已经没有火情')
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(Math.hypot(i,j)<=reach&&at(w,x+i,y+j))eco.patch(x+i,y+j).wet=100
  data.stats.doused=(data.stats.doused||0)+n
  c.refill=data.time+60
  sound('quench');msg('引水扑灭 '+n+' 处火情 · 沟岸已浸湿');fx('save')
 }
 function restore(o){
  const type=ruin(o)
  if(!type||o.burn||data.dead||p.aboard||Math.hypot(p.x-o.x,p.y-o.y)>1.57||at(w,o.x,o.y)!==o)return false
  if(solid(type)&&wouldTrapPlayer(data,o.x,o.y))return false
  const cost={...repairs[type]}
  if(!Object.entries(cost).every(([k,n])=>data.inv[k]>=n))return false
  for(const [k,n] of Object.entries(cost))data.inv[k]-=n
  const {x,y,frame}=o
  delete o.tree;delete o.charred;delete o.frame;delete o.rot
  Object.assign(o,{t:type,paid:cost})
  if(type==='trap')o.again=data.time+DAY/2
  if(type==='bench')o.unit={left:frame?.left||6,water:0}
  if(type==='bed')Object.assign(o,{growth:0,moist:0})
  if(type==='tent')data.home=key(x,y)
  if(type==='chest'){
   o.contents=[]
   // Only rebox intact stacks spilled by this crate, never manually
   // discarded equipment on the same cell or items in a grave.
   for(const a of [...loot]){
    if(a.manual&&!a.loose&&!a.spill&&!a.grave&&!a.cargo&&a.ox===x&&a.oy===y&&a.x===x&&a.y===y&&
       (frame?.when==null||frame.when===a.start)&&a.n>0&&o.contents.length<10){
     const row={id:a.id,n:a.n,fresh:a.fresh}
     if(a.unit)row.unit=a.unit
     if(a.units)row.units=a.units
     o.contents.push(row);loot.splice(loot.indexOf(a),1)
    }
   }
  }
  if(type==='lamp'&&frame?.prism)o.prism=true
  eco.patch(x,y).wet=80
  data.stats.restored=(data.stats.restored||0)+1
  sound('hammer');fx('burst',{x,y,t:'perfect'});fx('save')
  return true
 }
 return {source,alarm,flush,restore}
}
