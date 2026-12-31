// Spring thaw. Gaps are temporary overlays, never replacements for farmland,
// buildings, or the player's own channels. Their fill timers travel with the save.
import {pass,at,xy,key,pathTo} from './world.js'
import {towerAt} from './voyage.js'
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function freshet(d,r,{fx,eco,stow,msg,sound,notify}){
 const {p,w}=d
 const camp=()=>towerAt(d)||w.nodes[d.home]||{x:Math.round(p.x),y:Math.round(p.y)}
 function drains(){
  const center=camp()
  return Math.min(2,Object.entries(w.eco.cuts).filter(([k,c])=>{
   const [x,y]=xy(+k)
   return c.linked&&c.water>0&&!w.eco.ice&&distance({x,y},center)<=7
  }).length)
 }
 function start(){
  const center=camp()
  r.center={x:center.x,y:center.y};r.gaps=[];r.running=true;r.end=d.time+39
  r.diverted=drains()
  for(let i=0;i<72&&r.gaps.length<3-r.diverted;i++){
   const a=(i+r.wave)*2.4,rad=3+i%4
   const x=center.x+Math.round(Math.cos(a)*rad),y=center.y+Math.round(Math.sin(a)*rad)
   const point={x,y}
   if(!pass(w,x,y)||at(w,x,y)||r.gaps.some(b=>distance(point,b)<3))continue
   const route=pathTo(w,center,x,y)
   if(route&&route.length<=12)r.gaps.push({x,y,seal:0})
  }
  notify('春汛 · '+r.diverted+' 处已分流，靠近水柱 1 秒堵漏','splash')
 }
 const next=()=>r.gaps?.slice().sort((a,b)=>distance(p,a)-distance(p,b))[0]
 function step(dt){
  if(!r.running||r.type!=='flood')return
  const a=next()
  if(a&&distance(p,a)<1.45&&!p.aboard&&!d.dead){
   a.seal+=dt
   if(a.seal>=1){
    r.gaps.splice(r.gaps.indexOf(a),1)
    eco.patch(a.x,a.y).wet=100
    fx('burst',{...a,t:'water'});sound('hammer')
    if(r.gaps.length)msg('堵住了 · 还剩 '+r.gaps.length+' 处')
   }
  }
  if(r.gaps.length&&d.time<r.end)return
  const lost=r.gaps.length
  r.running=false;r.gaps=[];r.losses=lost
  if(lost){
   for(const o of Object.values(w.nodes)){
    if(distance(o,r.center)>7)continue
    if(o.t==='fire'||o.t==='campfire')o.fuel=0
    if(o.crop){o.moist=100;o.growth=Math.max(0,o.growth-.25*lost);if(o.t==='ripe')o.t='bed'}
   }
   if(distance(p,r.center)<=7){p.wet=100;p.heat=Math.max(0,p.heat-20)}
  }else{
   d.stats.floods=(d.stats.floods||0)+1
   stow('gold',1);stow('gear',1)
  }
  r.last='第 '+r.wave+' 天 · 春汛分流 '+r.diverted+' 处 · '+(lost?'漏水 '+lost+' 处，火堆熄灭，作物倒伏':'堤岸稳住了 · 金块和齿轮各 1')
  notify(r.last,lost?'splash':'relief')
 }
 return {drains,start,next,step}
}
export function springArt(g,x,y,amount,t){
 const stroke='#242d49'
 g.ellipse(x,y+2,13,6,stroke);g.ellipse(x,y+1,12,5,'#377ba6')
 g.ellipse(x,y,10,4,'#9af2ff');g.ellipse(x,y,8,3,'#2477a5')
 for(let j=-1;j<=1;j++){
  const u=x+4*j,h=(j?9:17)+Math.round(2*Math.sin(t*8+j))
  g.box(u-2,y-h,5,h,'#2e9ac7');g.box(u-2,y-h,2,h,'#70f1f5')
  g.box(u-2,y-h-2,4,3,'#c8fffd');g.box(u-1,y-h-6,2,2,'#edffff')
  g.box(u+4*j,y-h+2,2,3,'#68dbef')
 }
 g.box(x-11,y-31,22,5,stroke);g.box(x-10,y-30,20,3,'#be673c')
 g.box(x-10,y-30,Math.round(20*amount),3,'#9cf987')
}
