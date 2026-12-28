// Pointer coordinates and gesture ownership stay in the same space after rotation.
export const coordinates=(x,y,width,rotated)=>rotated?[y,width-x]:[x,y]
export function gestures({point,move,tap,zoom,getZoom,commitZoom,trace,finishTrace}){
 const points=new Map()
 let first,state,startDist,initialZoom
 function span(){
  const [a,b]=points.values()
  return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))
 }
 function reset(){
  points.clear();first=null;state=null;move(null)
 }
 function down(e){
  const a=point(e.clientX,e.clientY)
  points.set(e.pointerId,a)
  if(points.size===1){first=a;state='tap'}
  else if(points.size===2){
   state='pinch';initialZoom=getZoom();startDist=span();move(null)
  }
 }
 function drag(e){
  if(!points.has(e.pointerId))return
  const [x,y]=point(e.clientX,e.clientY)
  points.set(e.pointerId,[x,y])
  // A pinch owns both fingers until all are lifted. The remaining finger
  // cannot accidentally harvest or place anything, even if it moves.
  if(state==='pinch'){
   if(points.size===2)zoom(initialZoom*span()/startDist)
   return
  }
  if(!first)return
  const a=x-first[0],b=y-first[1],d=Math.hypot(a,b)
  if(d>10)state='stick'
  if(state==='stick'&&!trace?.(first,[x,y]))move(first,a,b,d)
 }
 function up(e){
  if(!points.has(e.pointerId))return
  if(state==='tap')tap(e)
  if(state==='stick')finishTrace?.()
  points.delete(e.pointerId)
  if(!points.size){if(state==='pinch')commitZoom();reset()}
 }
 return {down,drag,up,reset}
}

// Keep ownership through the last held press and an immediate follow-up tap.
export function reelGuard(){
 const fingers=new Set()
 let until=0,ending=false
 return {
  down(id){fingers.add(id)},
  up(id,now){if(fingers.delete(id)&&ending)until=Math.max(until,now+300)},
  finish(now){ending=true;until=now+350},
  pending(now){return ending&&(fingers.size>0||now<until)},
  reset(){fingers.clear();until=0;ending=false}
 }
}

// Keep channels four-connected even on fast diagonals. Retracing shortens the line.
export function pencil(line,point){
 const {x,y}=point
 if(!line.length)line.push({x,y})
 let a=line.at(-1)
 while(a.x!==x||a.y!==y){
  const dx=x-a.x,dy=y-a.y
  a=Math.abs(dx)>=Math.abs(dy)?{x:a.x+Math.sign(dx),y:a.y}:{x:a.x,y:a.y+Math.sign(dy)}
  const i=line.findIndex(o=>o.x===a.x&&o.y===a.y)
  if(i>=0)line.length=i+1
  else if(line.length<64)line.push(a)
  else break
 }
 return line
}
