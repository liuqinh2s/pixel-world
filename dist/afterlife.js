import {pull} from './pantry.js'
import {R,cell,pass,pathTo,clamp} from './world.js'
import {armor} from './arsenal.js'
import {life,take} from './gear.js'

// Commit the inventory transfer before saving. The bounce is purely visual,
// so closing the page during the fall never duplicates the dropped tools.
export function fall(data,reason){
 const {w,p,loot,inv}=data
 if(data.dead)return
 const grave=data.stats.deaths=(data.stats.deaths||0)+1
 const {x,y}=p,ox=Math.round(x),oy=Math.round(y)
 const nearBank=(a,b)=>cell(w,a,b)&&pass(w,a,b)
 let center
 for(let r=0;!center&&r<2*R;r++)for(let a=ox-r;!center&&a<=ox+r;a++)for(let b=oy-r;b<=oy+r;b++){
  if(Math.max(Math.abs(a-ox),Math.abs(b-oy))===r&&nearBank(a,b)){center={x:a,y:b};break}
 }
 center??={x:ox,y:oy}
 const spots=[]
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const u=center.x+i,v=center.y+j
  if(Math.hypot(i,j)<=2.35&&nearBank(u,v)&&pathTo(w,center,u,v))spots.push({x:u,y:v})
 }
 const spirit={x,y,grave,age:0}
 data.dead=reason||'倒下了'
 let n=0
 for(const slot of ['body','head']){
  if(!p.worn?.[slot])continue
  const {id,...unit}=p.worn[slot];delete p.worn[slot]
  loot.push({...center,id,ox:x,oy:y,manual:true,n:1,grave,unit,...(armor[id].space?{cargo:[]}:{}),start:data.time,slot:n++})
 }
 delete p.hand
 for(const [id,count] of Object.entries(inv)){
  if(count<1)continue
  const angle=2.4*n,px=center.x+Math.cos(angle)*1.5,py=center.y+Math.sin(angle)*1.5
  const distance=o=>Math.hypot(o.x-px,o.y-py)
  spots.sort((a,b)=>distance(a)-distance(b))
  const spot=spots.shift()||center
  const d={...spot,id,ox:x,oy:y,manual:true,n:count,grave,start:data.time,slot:n++%10}
  if(life(id))d.units=Array.from({length:count},()=>take(data,id))
  else{d.fresh=pull(data,id,count);inv[id]=0}
  loot.push(d)
 }
 Object.assign(p,{spirit,hp:0,walking:false,aboard:false,umbrella:false,lantern:false,torch:0,bait:0,wrap:0,veil:0})
}
export const shrine=d=>d.w.nodes[d.home]?.t==='tent'?d.w.nodes[d.home]:{x:0,y:0}
export function drift(data,dt,input,revive,sound){
 const p=data.p,s=p.spirit
 const age=s.age;s.age+=dt
 if(age<.42&&s.age>=.42)sound('spill')
 if(age<1.14&&s.age>=1.14)sound('ghost')
 if(s.age<2.3)return
 if(input&&(input[0]||input[1])){
  delete s.returning;delete s.goal
  const len=Math.hypot(...input)
  s.goal={x:p.x+input[0]/len,y:p.y+input[1]/len}
 }
 const to=s.returning?shrine(data):s.goal
 if(!to)return
 const dx=to.x-p.x,dy=to.y-p.y,d=Math.hypot(dx,dy)
 if(d<.08){
  if(s.returning)revive()
  else delete s.goal
  return
 }
 const f=Math.min(1,dt*(s.returning?Math.max(7,d*1.6):5)/d)
 p.x=clamp(p.x+dx*f,-R+1,R-1);p.y=clamp(p.y+dy*f,-R+1,R-1)
 p.flip=dx<0
}
