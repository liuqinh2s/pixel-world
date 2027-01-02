import {at,key,cell,dirs,hash,pass,project} from './world.js'
import {observers,closest,wary} from './wilds.js'
import {scatterWildlife} from './avoidance.js'
import {DAY} from './seasons.js'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const neighbors=(a,r)=>{
 const out=[]
 for(let y=Math.round(a.y)-r;y<=a.y+r;y++)for(let x=Math.round(a.x)-r;x<=a.x+r;x++)out.push({x,y})
 return out
}
const point=a=>({x:a.x,y:a.y})
export function animals(data,{sound,msg}){
 const {w,p,loot}=data,e=w.eco
 const grass=a=>cell(w,a.x,a.y)===1&&pass(w,a.x,a.y)&&!at(w,a.x,a.y)?.burn
 // Starting coordinates are discarded after generation. Animals belong to
 // other members of the herd, never to a tile or a harvestable structure.
 if(!e.herds){
  e.herds=[]
  for(const o of w.herdStarts||[]){
   const spots=neighbors(o,2).filter(grass).sort((a,b)=>dist(o,a)-dist(o,b))
   if(spots.length<3)continue
   const herd=key(o.x,o.y),size=3+Math.floor(hash(o.x,o.y,w.seed)*3)
   for(const a of spots.slice(0,size))e.herds.push({...a,herd,kind:'yak',seed:hash(a.x,a.y,w.seed)*12})
  }
 }
 e.birds??=[]
 e.swarm??=[];for(const a of e.swarm)a.kind='guard'
 const drop=(o,id,n=1)=>loot.push({manual:true,x:o.x,y:o.y,id,n,ox:o.x,oy:o.y,start:data.time,slot:0,wild:true})
 function graze(now){
  const people=observers(data)
  e.herds=e.herds.filter(a=>!a.leaving||a.until>data.time)
  const taken=new Set(e.herds.map(a=>key(a.x,a.y)))
  let leader
  for(const a of e.herds){
   const lead=!leader||leader.herd!==a.herd
   if(lead)leader=a
   a.asleep=now%DAY>=148
   if(a.leaving||a.wait>data.time||a.asleep||!people.some(q=>dist(a,q)<=28)||a.stop>now||now%3)continue
   const r=hash(a.x,a.y,now+w.seed+a.seed*50)
   if(lead&&r<.36)a.turn=Math.floor(r*23)%8
   const dir=dirs[leader.turn??Math.floor(leader.seed)%8]
   const head={x:leader.x+dir[0],y:leader.y+dir[1]}
   const options=dirs.map(([x,y])=>({x:a.x+x,y:a.y+y})).filter(b=>grass(b)&&!taken.has(key(b.x,b.y))&&pass(w,a.x,b.y)&&pass(w,b.x,a.y)&&!wary(a,people,b.x,b.y))
   const score=b=>dist(head,b)+hash(b.x,b.y,now+a.seed*100)*(lead?.8:2)
   options.sort((a,b)=>score(a)-score(b))
   if(lead&&(!options.length||dist(head,options[0])>1))leader.turn=Math.floor(r*8)
   if(lead&&people.some(q=>dist(a,q)<16)&&!(a.dung>now)&&r<.28&&!at(w,a.x,a.y)&&!loot.some(b=>b.id==='manure'&&dist(b,a)<4)){
    drop(a,'manure');a.dung=now+40
   }
   if(!options.length||!lead&&dist(leader,a)<2&&r<.48)continue
   taken.delete(key(a.x,a.y));a.from=point(a);Object.assign(a,options[0])
   taken.add(key(a.x,a.y));a.move=now;a.stop=now+1.76
  }
 }
 function birds(now,sky,sleeping,people=observers(data),alert=false){
  for(let i=e.birds.length-1;i>=0;i--){
   const a=e.birds[i]
   if(a.up!=null){
    if(data.time-a.up>=1.6)e.birds.splice(i,1)
    continue
   }
   const o=at(w,a.x,a.y)
   if(now<a.land)continue
   const q=closest(people,a.x,a.y),startled=q&&dist(q,a)<2.7
   if(alert&&!startled)continue
   if(!startled&&o?.t==='trap'&&!o.bird&&!o.burn&&now>=a.land+1){
    o.bird=true;delete o.bait;e.birds.splice(i,1)
    if(!sleeping&&dist(p,a)<9){sound('snap');msg('陷阱合上了 · 空手取鸟')}
    continue
   }
   if(!a.fed&&!startled&&now>=a.land+1){
    const j=loot.findIndex(b=>b.id==='seed'&&!b.grave&&dist(a,b)<.6)
    if(j>=0){loot.splice(j,1);a.fed=true}
   }
   if(now>=a.leave||startled||sky.wet||now%DAY>=121||o?.burn){
    a.up=data.time
    if(startled)a.side=project(a.x-q.x,a.y-q.y)[0]>=0?1:-1
    if(!sky.cold&&!sky.wet&&!o&&cell(w,a.x,a.y)&&a.roll<.64&&!loot.some(b=>b.id==='seed'&&dist(b,a)<1)){
     drop(a,'seed')
     if(dist(a,p)<8&&!sleeping&&!data.stats.seedSeen){data.stats.seedSeen=true;msg('小雀落下一颗种子 · 捡起来试种')}
    }
    if(!sleeping&&dist(p,a)<7)sound('wings')
   }
  }
  if(alert||!people.length||sleeping||sky.wet||now%DAY>=116||e.nextBird>now||e.birds.length>=3)return
  const r=hash(now,22,w.seed)
  e.nextBird=now+7+Math.floor(r*6)
  const focus=people[Math.floor(r*people.length)]
  const spots=neighbors(focus,5).filter(a=>people.every(q=>dist(q,a)>2.85)&&dist(focus,a)<5.7&&cell(w,a.x,a.y)&&cell(w,a.x,a.y)!==8&&pass(w,a.x,a.y)&&!e.birds.some(b=>dist(a,b)<1.5))
  const trap=spots.find(a=>{const o=at(w,a.x,a.y);return o?.t==='trap'&&!o.bird&&!o.burn&&(o.bait||r<.24)})
  const free=spots.filter(a=>!at(w,a.x,a.y))
  const target=trap||free.find(a=>loot.some(b=>b.id==='seed'&&!b.grave&&dist(a,b)<.6)&&r<.32)||free[Math.floor(r*free.length)]
  if(!target)return
  e.birds.push({...target,since:data.time,land:now+2,leave:now+5+Math.floor(r*3),roll:hash(now,w.seed,902),side:r<.5?-1:1})
 }
 function upset(o,n){
  if(e.swarm.length)return
  for(let i=0;i<n;i++)e.swarm.push({kind:'guard',...point(o),start:data.time+i*.23,until:data.time+10+i*.4,seed:i*2.4})
  sound('buzz');msg('护巢蜂追来了 · 跑远甩开它们！')
 }
 function chase(dt){
  let contact=false
  for(let i=e.swarm.length-1;i>=0;i--){
   const a=e.swarm[i],d=dist(a,p)
   if(a.until<data.time||d>9){e.swarm.splice(i,1);continue}
   if(a.start>data.time)continue
   if(d>.5){const f=Math.min(1,(2.14+i*.1)*dt/d);a.x+=(p.x-a.x)*f;a.y+=(p.y-a.y)*f}
   if(d<1)contact=true
  }
  return contact
 }
 let last=-1
 function avoid(sky,engaged){
  const elapsed=data.time-last
  if(elapsed>=0&&elapsed<.049)return
  last=data.time
  const people=observers(data)
  scatterWildlife(data,people,engaged,Math.min(.1,Math.max(.05,elapsed)))
  birds(data.time,sky,false,people,true)
 }
 return {avoid,step(sky,sleeping){
  const now=Math.floor(data.time)
  graze(now);birds(now,sky,sleeping)
  if(sleeping)e.swarm=[]
  for(let i=loot.length-1;i>=0;i--)if(loot[i].wild&&now-loot[i].start>DAY*2)loot.splice(i,1)
 },upset,chase}
}
