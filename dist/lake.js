import {R,N,xy,dirs,cell,key,pass,at,pathTo,hash,project,clamp} from './world.js'

export const catchNames={perch:'花鲈',carp:'赤鳞鲤',moonfish:'月光鱼'}
export const species=Object.keys(catchNames)
export const newLog=()=>({landed:0,best:0,record:{}})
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
    if(cell(w,x+i,y+j)||Math.abs(x+i)>R-1||Math.abs(y+j)>R-1)continue
    let shore={x,y},bob={x:x+i,y:y+j}
    if(!cell(w,x+2*i,y+2*j)&&Math.max(Math.abs(x+2*i),Math.abs(y+2*j))<R)bob={x:x+2*i,y:y+2*j}
    if(w.eco?.cuts[key(bob.x,bob.y)]&&!w.eco.cuts[key(bob.x,bob.y)].linked)continue
    const score=distance(shore,p)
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
export function startFishing(data,sky,bob,dark,habitat=null){
 const roll=hash(Math.round(data.time*3),key(bob.x,bob.y),data.w.seed)
 const moon=habitat?habitat.fish(bob.x,bob.y,sky)||(!habitat.bright(bob.x,bob.y)&&roll<(dark?.19:sky.wet?.11:0)):dark&&roll<.77||sky.wet&&roll<.33
 const fish=moon?'moonfish':roll>.57?'carp':'perch'
 const [dx,dy]=project(bob.x-data.p.x,bob.y-data.p.y)
 return {bob,dx,dy,fish,roll,t:0,bite:1.3+roll*1.5,level:.31,goal:.5,held:false,phase:'cast',amount:.16,
  size:Math.round(16+roll*34+(fish==='moonfish'?26:fish==='carp'?14:0)),zone:.2}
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

// A boat travels on contiguous open water only. A shore click finds the closest
// reachable landing on that bank. Never path through a peninsula.
export function afloat(w,x,y){
 return Math.max(Math.abs(x),Math.abs(y))<R-.5&&!cell(w,x,y)&&!w.eco.ice&&!w.eco.cuts[key(x,y)]
}
export function sailTo(w,p,x,y){
 const beach=!!cell(w,x,y)
 if(beach&&!pass(w,x,y)||!beach&&!afloat(w,x,y))return null
 const start=key(p.x,p.y),queue=[start],back=new Int32Array(N*N).fill(-1)
 back[start]=-2
 let found=-1,best=Infinity,xLanding
 for(let i=0;i<queue.length;i++){
  const k=queue[i],[a,b]=xy(k)
  if(!beach&&a===x&&b===y){found=k;break}
  for(const [u,v] of dirs.slice(0,4)){
   const tx=a+u,ty=b+v,j=key(tx,ty)
   if(beach&&cell(w,tx,ty)&&pass(w,tx,ty)){
    const dist=(tx-x)**2+(ty-y)**2
    if(dist<=16&&dist<best){best=dist;found=k;xLanding=[tx,ty]}
   }
   if(back[j]===-1&&afloat(w,tx,ty)){back[j]=k;queue.push(j)}
  }
  if(!best)break
 }
 if(found<0)return null
 const steps=[]
 for(let k=found;k!==start;k=back[k])steps.push(xy(k))
 if(Math.hypot(p.x-Math.round(p.x),p.y-Math.round(p.y))>.001)steps.push(xy(start))
 return {steps:steps.reverse(),landing:xLanding}
}
