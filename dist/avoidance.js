import {DAY} from './seasons.js'
import {key,at,cell,pass,dirs,project,R} from './world.js'
import {interpolate,flight,closest} from './wilds.js'

const drift={bee:.82,butterfly:.9,flies:.87,moth:.86,snail:.48}
const distance=(x,y,p)=>Math.hypot(x-p.x,y-p.y)
function step(w,a,people,busy,x,y){
 const ax=Math.round(x),ay=Math.round(y),frog=a.kind==='frog'
 const free=(i,j)=>(cell(w,i,j)?pass(w,i,j):frog&&Math.abs(i)<R&&Math.abs(j)<R)&&!at(w,i,j)?.burn
 const can=(i,j,u,v)=>free(i+u,j+v)&&(!u||!v||free(i+u,j)&&free(i,j+v))
 let best=-Infinity,next
 for(const [u,v] of dirs){
  const i=ax+u,j=ay+v
  if(!can(ax,ay,u,v)||busy.has(key(i,j)))continue
  const d=distance(i,j,closest(people,i,j))
  if(d<.84)continue
  // Keep a way out at a shoreline or fence. Avoid doubling back into a
  // second player and don't prefer a diagonal just for its longer stride.
  let exits=0
  for(const [du,dv] of dirs)if((du!==-u||dv!==-v)&&can(i,j,du,dv)&&!busy.has(key(i+du,j+dv)))exits++
  const score=d-.76*(Math.hypot(i-x,j-y)-1)+(exits?Math.min(3,exits)*.12:-1.25)
   -(a.from&&distance(i,j,a.from)<.6?.65:0)
  if(score>best){best=score;next={x:i,y:j}}
 }
 return next
}
// Tiny visitors dodge to the far side of their flower, reed or lamp. The
// net uses this displaced position too. Keep the nectar / feeding target.
function shy(a,p,dt){
 const dx=a.x-p.x,dy=a.y-p.y,r=Math.hypot(dx,dy),reach=drift[a.kind]
 if(!a.offset&&r>=1.75)return
 const offset=a.offset??={x:0,y:0}
 const m=reach*Math.min(1,Math.max(0,(1.75-r)*1.3)),k=1-Math.exp(-dt*(a.kind==='snail'?2:9))
 offset.x+=((r?dx/r:1)*m-offset.x)*k
 offset.y+=((r?dy/r:0)*m-offset.y)*k
 if(!m&&Math.abs(offset.x)+Math.abs(offset.y)<.015)delete a.offset
}
export function scatterWildlife(data,people,engaged,dt){
 const {time,w}=data,{visitors,herds}=w.eco
 if(!people.length)return
 const busy=new Set()
 for(const a of [...visitors,...herds])if(flight[a.kind]&&!a.leaving)busy.add(key(a.x,a.y))
 function react(a){
  const k=a.kind,rule=flight[k]
  if(a.leaving!=null||a.asleep||a.hp===0||a.warn!=null)return
  if(drift[k]){
   if(k!=='bee'||at(w,a.home.x,a.home.y)?.t!=='apiary')shy(a,closest(people,a.x,a.y),dt)
   return
  }
  if(!rule&&k!=='egret')return
  const [x,y]=interpolate(a,time),q=closest(people,x,y),r=distance(x,y,q)
  if(k==='egret'){
   if(r<2.65&&time-a.since>2.5){
    a.leaving=time;a.until=time+3;a.side=project(x-q.x,y-q.y)[0]>=0?1:-1
   }
   return
  }
  const running=a.dash>time
  if(r>=(running?rule[1]:rule[0])||engaged(a))return
  // Interrupt a slow grazing step at its actual drawn position. Finish
  // a fast stride before re-evaluating the escape heading.
  if(running&&a.stop>time)return
  if(!running&&a.stop>time&&a.stop-time<.35&&distance(a.x,a.y,q)>r)return
  const next=step(w,a,people,busy,x,y)
  if(!next)return
  // A single trail per deer. Follow the tracks instead of chasing a moving hitbox.
  if(k==='yak'&&!a.shed&&!(a.shorn>time)&&time%DAY<121)a.shed={x:a.x,y:a.y}
  if(k==='turkey'&&a.home){
   const bank=at(w,a.home.x,a.home.y)
   if(bank?.t==='shellBed'&&!(bank.moltAt>time)){
    bank.moltAt=time+DAY
    data.loot.push({x:a.x,y:a.y,ox:a.x,oy:a.y,start:time,id:'feather',n:1,slot:0,wild:true,manual:true})
   }
  }
  busy.delete(key(a.x,a.y));busy.add(key(next.x,next.y))
  a.from={x,y};a.x=next.x;a.y=next.y;a.move=time
  a.stop=time+distance(x,y,next)/rule[2]
  a.dash=a.stop+.25;a.wait=a.stop+1.6
 }
 for(const a of visitors)react(a)
 for(const a of herds)react(a)
}
