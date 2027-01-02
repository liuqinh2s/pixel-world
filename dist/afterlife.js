import {pull} from './pantry.js'
import {ground} from './packs.js'
import {R,cell,pass,clamp,key} from './world.js'
import {armor} from './arsenal.js'
import {life,take} from './gear.js'

// Commit the inventory transfer before saving. The bounce is purely visual,
// so closing the page during the fall never duplicates the dropped tools.
export function fall(data,reason){
 const {w,p,inv}=data
 if(data.dead)return
 const serial=data.stats.deaths=(data.stats.deaths||0)+1
 const grave=data.group?data.member+'-'+serial:serial
 delete p.inside
 const {x,y}=p,ox=Math.round(x),oy=Math.round(y)
 const nearBank=(a,b)=>cell(w,a,b)&&pass(w,a,b)
 let center
 for(let r=0;!center&&r<2*R;r++)for(let a=ox-r;!center&&a<=ox+r;a++)for(let b=oy-r;b<=oy+r;b++){
  if(Math.max(Math.abs(a-ox),Math.abs(b-oy))===r&&nearBank(a,b)){center={x:a,y:b};break}
 }
 center??={x:ox,y:oy}
 // All equipment and provisions land on the same reachable tile.
 const spirit={x,y,grave,age:0}
 // A lit prism gives the airship a closer landing point. Lock it on collapse
 // so the target cannot switch as the basket moves across the world.
 let distance=24
 for(const lamp of Object.values(w.nodes)){
  if(lamp.t!=='lamp'||!lamp.prism||lamp.off||lamp.burn)continue
  const gap=Math.hypot(lamp.x-x,lamp.y-y)
  if(gap<=distance){distance=gap;spirit.beacon=key(lamp.x,lamp.y)}
 }
 data.dead=reason||'倒下了'
 let n=0
 for(const slot of ['body','head']){
  if(!p.worn?.[slot])continue
  const {id,...unit}=p.worn[slot];delete p.worn[slot]
  ground(data,{id,grave,unit,...(armor[id].space?{cargo:[]}:{}),slot:n++},center.x,center.y)
 }
 delete p.stacks
 delete p.hand;delete p.torchHeld;delete p.rescueLight
 for(const [id,count] of Object.entries(inv)){
  if(count<1)continue
  const d={id,n:count,grave,slot:n++%10}
  if(life(id))d.units=Array.from({length:count},()=>take(data,id))
  else{d.fresh=pull(data,id,count);inv[id]=0}
  ground(data,d,center.x,center.y)
 }
 Object.assign(p,{spirit,hp:0,walking:false,aboard:false,umbrella:false,lantern:false,torch:0,bait:0,wrap:0,veil:0})
}
export function landing(d){
 const lamp=d.w.nodes[d.p.spirit?.beacon]
 if(lamp?.t==='lamp'&&lamp.prism&&!lamp.off&&!lamp.burn)return lamp
 const tent=d.w.nodes[d.home]
 if(tent?.t==='lodge')return {x:tent.x,y:tent.y+1,t:'lodge'}
 return tent?.t==='tent'&&!tent.burn?tent:{x:0,y:0}
}
export function drift(data,dt,input,revive,sound){
 const p=data.p,s=p.spirit
 const age=s.age;s.age+=dt
 if(age<.42&&s.age>=.42)sound('spill')
 if(age<1.14&&s.age>=1.14)sound('bell')
 delete s.goal
 if(s.age<2.3||!s.returning)return
 const to=landing(data),dx=to.x-p.x,dy=to.y-p.y,d=Math.hypot(dx,dy)
 if(d<.08)return revive()
 const f=Math.min(1,dt*Math.max(7,d*1.6)/d)
 p.x=clamp(p.x+dx*f,-R,R);p.y=clamp(p.y+dy*f,-R,R)
 p.flip=dx<0
}
