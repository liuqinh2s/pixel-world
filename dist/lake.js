import {cell,key,pass,at,pathTo,hash,project,clamp} from './world.js'

export const catchNames={perch:'花鲈',carp:'赤鳞鲤',moonfish:'月光鱼'}
export const species=Object.keys(catchNames)
export const vessel={x:-3.28,y:2.94}
export const repairs=[
 {title:'补好船板',cost:{wood:4,fiber:2},item:'bridge',reward:'装起钓台。钓鱼时更容易收线，获得 2 块木材。'},
 {title:'点亮桅灯',cost:{stone:4,wood:3},item:'lamp',reward:'整夜照亮船边和出生地，能驱散夜魇，冬天还可以取暖。'},
 {title:'升起风帆',cost:{fish:3,herb:2,fiber:3},item:'sail',reward:'打开船舱，获得精钢工具和每日补给。砍树和采矿只需两击。'}
]
export const newLog=()=>({tier:0,landed:0,best:0,record:{},delivered:0,day:-1})
export const catchCount=inv=>species.reduce((v,k)=>v+(inv[k]||0),0)
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function mooring(w,p,water=null){
 // Try shoreline cells near the selected fishing spot, then walk the route.
 const near=p,reach=18,candidates=[]
 if(water){
  const bob={x:Math.round(water.x),y:Math.round(water.y)}
  if(cell(w,bob.x,bob.y))return
  for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])for(let n=1;n<=2;n++){
   const x=bob.x+i*n,y=bob.y+j*n
   if(pass(w,x,y)&&(cell(w,x,y)||w.eco?.ice)){
    const shore={x,y}
    candidates.push({shore,bob,score:distance(shore,p)+n*.05})
   }
   if(cell(w,x,y)&&!pass(w,x,y))break
  }
 }
 if(!water)
 for(let x=Math.round(near.x)-reach;x<=Math.round(near.x)+reach;x++){
  for(let y=Math.round(near.y)-reach;y<=Math.round(near.y)+reach;y++){
   if(!pass(w,x,y)||!cell(w,x,y)||at(w,x,y)?.t==='stump')continue
   for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(cell(w,x+i,y+j)||Math.abs(x+i)>46||Math.abs(y+j)>46)continue
    let shore={x,y},bob={x:x+i,y:y+j}
    if(!cell(w,x+2*i,y+2*j)&&distance({x:x+2*i,y:y+2*j},vessel)>1.42)bob={x:x+2*i,y:y+2*j}
    if(w.eco?.cuts[key(bob.x,bob.y)]&&!w.eco.cuts[key(bob.x,bob.y)].linked)continue
    const score=distance(shore,p)+(distance(bob,vessel)<1.34?7:0)
    candidates.push({shore,bob,score})
   }
  }
 }
 candidates.sort((a,b)=>a.score-b.score)
 for(const c of candidates) {
  const steps=pathTo(w,p,c.shore.x,c.shore.y)
  if(steps)return {...c,steps}
 }
}
export function berth(w,p){
 const options=[]
 for(let x=-4;x<=1;x++)for(let y=-1;y<=5;y++){
  if(pass(w,x,y))options.push({x,y})
 }
 options.sort((a,b)=>distance(a,vessel)-distance(b,vessel)||distance(a,p)-distance(b,p))
 for(let a of options){
  const steps=pathTo(w,p,a.x,a.y)
  if(steps)return {...a,steps}
 }
}
export function boatEnabled(d){
 return d.log.tier>=2&&!d.log.off&&(!d.log.beam||(d.p.x-vessel.x)*d.log.beam[0]+(d.p.y-vessel.y)*d.log.beam[1]>=-.02)&&distance(d.p,vessel)<5.7
}
export function startFishing(data,sky,bob,dark,habitat=null){
 const roll=hash(Math.round(data.time*3),key(bob.x,bob.y),data.w.seed)
 const moon=habitat?habitat.fish(bob.x,bob.y,sky)||(!habitat.bright(bob.x,bob.y)&&roll<(dark?.19:sky.wet?.11:0)):dark&&roll<.77||sky.wet&&roll<.33
 const fish=moon?'moonfish':roll>.57?'carp':'perch'
 const [dx,dy]=project(bob.x-data.p.x,bob.y-data.p.y)
 return {bob,dx,dy,fish,roll,t:0,bite:1.3+roll*1.5,level:.31,goal:.5,held:false,phase:'cast',amount:.16,
  size:Math.round(16+roll*34+(fish==='moonfish'?26:fish==='carp'?14:0)),zone:data.log.tier?.225:.178}
}
export function fishingTick(f,dt){
 f.t+=dt
 if(f.phase==='cast'&&f.t>=f.bite){f.phase='bite';return 'bite'}
 if(f.phase==='bite'&&f.t-f.bite>2.15)return 'gone'
 if(f.phase==='fight'){
  const speed=f.fish==='moonfish'?1.8:f.fish==='carp'?1.53:1.26
  f.goal=.51+Math.sin((f.t-f.bite)*speed+f.roll)*.21+Math.sin(f.t*3.2)*.078
  f.level=clamp(f.level+dt*(f.held?.68:-.48),0,1)
  const ok=Math.abs(f.goal-f.level)<=f.zone
  f.amount=clamp(f.amount+dt*(ok?.39:-.105),0,1)
  if(f.amount>=1)return 'land'
  if(f.amount===0||f.t>19)return 'gone'
 }
}
export function repairCost(d){
 const offer=repairs[d.log.tier]
 if(!offer)return null
 const cost={...offer.cost}
 if(cost.fish){
  let left=cost.fish;delete cost.fish
  for(const k of species){
   const n=Math.min(left,d.inv[k]||0)
   if(n)cost[k]=n
   left-=n
  }
  if(left)cost.fish=left
 }
 return cost
}
