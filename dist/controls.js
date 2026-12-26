// Pointer coordinates and gesture ownership stay in the same space after rotation.
export const coordinates=(x,y,width,rotated)=>rotated?[y,width-x]:[x,y]
export function gestures({point,move,tap,zoom,getZoom,commitZoom}){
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
  if(state==='stick')move(first,a,b,d)
 }
 function up(e){
  if(!points.has(e.pointerId))return
  if(state==='tap')tap(e)
  points.delete(e.pointerId)
  if(!points.size){if(state==='pinch')commitZoom();reset()}
 }
 return {down,drag,up,reset}
}
