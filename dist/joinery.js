// Dimensions are in floor pixels (32 per cell), heights rise from the floor.
// Draw solid furniture from its footprint in either projection, then keep the
// sprite and its silhouette together for picking raised edges and chair backs.
import {paint,surface,bark as B,tan as T,slate as S} from './pixels.js'
import {pigments} from './terrain.js'

const [ink,edge,dark,oak,honey,sun]=B,glint=T[5],wood=pigments.plank[4]
const cream=T[6],linen=pigments.sand[4],fold='#c5946a'
const {lake,fir}=pigments
const atlas=new Map()
export function woodwork(id,R,dir,iso){
 const key=[id,R[0],dir,iso].join()
 if(atlas.has(key))return atlas.get(key)
 const w=id==='chair'?52:116,h=id==='chair'?62:100,cx=w/2,cy=h-(id==='chair'?22:39)
 const main=surface(w,h),rail=id==='chair'&&(dir===2||iso&&dir===1)?surface(w,h):null
 let g=paint(main)
 const P=(x,y,z=0)=>[cx+Math.round(iso?(x-y)*.75:x),cy+Math.round(iso?(x+y)*.375:y)-z]
 const line=(a,b,col,n)=>g.line(...P(...a),...P(...b),col,n)
 function panel(x,y,u,v,lo,hi,col,stroke){
  g.poly([...P(x,y,lo),...P(u,v,lo),...P(u,v,hi),...P(x,y,hi)],col,stroke)
 }
 function flat(x,y,u,v,z,col,stroke){
  g.poly([...P(x,y,z),...P(u,y,z),...P(u,v,z),...P(x,v,z)],col,stroke)
 }
 function block(x,y,u,v,lo,hi,col=honey,front=wood,side=oak,stroke=ink){
  if(iso)panel(u,y,u,v,lo,hi,side,stroke)
  panel(x,v,u,v,lo,hi,front,stroke)
  flat(x,y,u,v,hi,col,stroke)
 }
 const foot=(x,y,z)=>{
  block(x-2,y-2,x+2,y+2,0,z,honey,oak,dark)
  line([x-1,y+2,2],[x-1,y+2,z-1],honey)
  line([x-1,y+2,3],[x+1,y+2,3],sun)
 }
 const spindles=(a,b,z)=>{for(const x of [-a,a])for(const y of [-b,b])foot(x,y,z)}
 const round=(x,y,z,u,v,col)=>g.ellipse(...P(x,y,z),u,v,col)
 if(id==='bunk'){
  spindles(27,26,10)
  block(-29,-28,29,28,3,9,wood,oak,dark)
  // Board ends and a pegged curved headboard, cut from camp timber.
  block(-28,-30,28,-27,8,21,wood,oak,dark)
  panel(-25,-27,25,-27,10,19,wood)
  for(const a of [-24,-14,-4,6,16]){
   line([a,-27,12],[a,-27,20],oak)
   line([a+1,-27,14],[a+1,-27,19],honey)
  }
  for(const a of [-20,20]){
   round(a,-27,16,2,2,edge);round(a,-27,17,1,1,sun)
  }
  for(let i=-27;i<=27;i++){
   const h=23+Math.round(3*(1-i*i/729))
   line([i,-27,h-4],[i,-27,h+1],edge)
   line([i,-27,h-3],[i,-27,h],honey)
   line([i,-27,h-2],[i,-27,h-1],wood)
   if(i<6||i>15)line([i,-27,h],[i,-27,h],sun)
  }
  for(const x of [-28,28]){
   foot(x,-27,24)
   block(x-3,-30,x+3,-24,21,25,honey,wood,oak)
   round(x,-27,26,2,2,edge);round(x-1,-27,26,1,1,sun)
  }
  block(-27,-25,27,26,8,12,linen,fold,fold,edge)
  flat(-26,-24,26,25,12,cream)
  function cloth(points,z,col){
   g.poly(points.flatMap(([x,y])=>P(x,y,z)),col)
  }
  // Two down pillows. The seams turn towards the light at the corners.
  for(const [x,y,s] of [[-24,-23,1],[1,-22,-1]]){
   const patch=(points,col)=>cloth(points.map(([u,v])=>[x+u,y+v]),14,col)
   patch([[0,1],[19,0],[23,3],[23,12],[20,14],[5,14],[1,12]],fold)
   patch([[1,0],[19,0],[22,2],[22,11],[18,13],[2,12],[0,8]],linen)
   patch([[1,2],[5,1],[18,0],[21,3],[19,8],[20,10],[8,11],[3,9],[1,10],[2,6]],cream)
   patch([[3,3],[9,1],[15,1],[17,3],[10,3],[6,5]],'#fffdef')
   for(const [u,v] of [[1,2],[21,2],[2,10],[20,10]])
    line([x+u,y+v,14],[x+u+(u<10?3:-3),y+v+(v<5?1:-1),14],linen)
   line([x+11,y+6,14],[x+11+s*3,y+5,14],'#f6dfb0')
  }
  // Large folds turn from warm light to the deeper upholstery colour.
  block(-28,-9,28,25,7,13,R[2],R[1],R[0],edge)
  flat(-27,-7,26,23,13,R[3])
  const quilt=(p,c)=>cloth(p,13,R[c])
  quilt([[-27,-6],[-21,-5],[-23,2],[-23,11],[-25,14],[-23,21],[-26,24],[-27,22]],4)
  quilt([[-17,-5],[14,-5],[11,-2],[7,0],[-9,1],[-16,4],[-14,0]],4)
  quilt([[26,-5],[25,6],[26,18],[23,24],[19,24],[22,10],[21,6]],2)
  quilt([[-27,17],[-20,21],[-7,21],[0,20],[14,22],[24,17],[27,14],[27,25],[-27,25]],2)
  quilt([[-18,-3],[-14,0],[-17,7],[-16,11],[-18,9]],2)
  quilt([[9,20],[13,13],[17,11],[12,19],[13,22]],4)
  quilt([[16,-4],[20,-3],[15,1],[14,6]],2)
  for(let x=-26;x<=25;x++){
   const y=16+Math.round(Math.sin(.21*x)+Math.sin(.43*x)*.6)
   line([x,y,13],[x,y+1,13],x>20?R[4]:R[5])
   line([x,y+3,13],[x,y+3,13],x<0?R[4]:R[3])
   if((x+26)%6===0)line([x,y,13],[x+1,y,13],linen)
  }
  for(const [x,y] of [[-10,9],[-2,4],[5,10],[12,6]]){
   line([x,y,13],[x+2,y-2,13],R[5])
   flat(x-2,y-2,x,y,13,linen)
   flat(x+1,y,x+3,y+2,13,R[4])
  }
  cloth([[-28,-9],[25,-9],[27,-6],[26,-3],[7,-4],[-4,-3],[-16,-2],[-27,-3]],14,R[1])
  cloth([[-28,-10],[21,-10],[27,-8],[26,-4],[6,-5],[-15,-3],[-28,-5]],14,linen)
  cloth([[-27,-10],[21,-10],[25,-8],[11,-6],[-3,-6],[-17,-4],[-26,-6]],14,cream)
  for(const x of [-23,-8,4,18])line([x,-6,14],[x+2,-8,14],linen)
  block(-28,25,28,29,3,10,honey,oak,dark)
  panel(-24,29,24,29,5,8,wood)
  line([-24,29,9],[14,29,9],sun)
  line([-8,29,6],[0,29,6],honey)
  for(const x of [-21,20])round(x,29,7,1,1,glint)
  for(const x of [-28,28]){foot(x,27,12);block(x-3,24,x+3,30,10,14,honey,wood,oak)}
 }else if(id==='table'){
  spindles(38,10,13)
  block(-40,-11,40,11,8,13,wood,oak,dark)
  block(-44,-14,44,14,12,16,honey,wood,oak)
  line([-43,14,15],[18,14,15],glint)
  for(const [j,k] of [[-13,1],[-6,4],[1,0],[7,3]]){
   flat(-42,j,42,j+5,16,k%2?T[3]:honey)
   line([-42,j+5,16],[42,j+5,16],oak)
   line([-42,j,16],[39-k*4,j,16],sun)
   for(const i of [-39,-21,12,27]){
    line([i+k,j+1,16],[i+8,j+1,16],sun)
    line([i+1,j+2,16],[i+3+k,j+2,16],wood)
   }
  }
  for(const x of [-42,42])for(const y of [-12,11])round(x,y,16,1,1,oak)
  // A short linen runner and a small, unevenly stacked pile of books.
  flat(-6,-14,13,14,16,linen,oak)
  panel(-6,14,13,14,8,16,fold,edge)
  panel(-5,14,11,14,10,16,linen)
  for(const a of [-4,10]){
   line([a,-13,16],[a,14,16],fir[2],2)
   line([a,14,9],[a,14,15],fir[1],2)
  }
  line([-3,14,11],[10,14,11],fir[2])
  for(let i=-5;i<=12;i+=3)line([i,14,6],[i,14,8],T[5])
  block(-35,-10,-18,3,16,19,lake[0],linen,lake[0])
  block(-33,-11,-17,1,19,22,fir[1],cream,fir[0])
  flat(-32,-10,-30,0,22,fir[3])
  line([-27,-9,22],[-20,-9,22],glint)
  line([-27,-7,22],[-24,-7,22],fir[4])
  line([-23,-6,22],[-21,-5,22],fir[3])
  line([-22,1,21],[-22,5,21],T[1],2)
  line([-22,1,21],[-22,5,21],T[3])
  // Turned mug with a high rim. Handles show on the lit side.
  const mug=(x,y)=>{
   round(x+2,y+1,16,6,3,oak)
   round(x+4,y,20,2,3,linen);round(x+4,y,20,1,1,oak)
   round(x,y,18,4,3,edge);round(x,y,19,4,3,lake[1])
   round(x,y,21,4,3,lake[4]);round(x,y,22,4,2,cream)
   round(x,y,22,3,1,dark);round(x-2,y,20,1,1,lake[6])
  }
  mug(-14,6);mug(34,-6)
  // The produce bowl uses the colours of ripe field crops.
  round(3,-2,16,10,iso?4:6,oak);round(3,-2,18,9,5,edge)
  round(3,-2,20,9,4,linen);round(3,-2,21,9,3,cream)
  round(3,-2,21,7,2,oak)
  for(const [x,z,shade,col] of [[3,24,fir[0],'#9fbf41'],[-2,23,'#8a3529','#ed5225'],[7,23,'#a53c1f','#ffa72e'],[2,21,'#92352e','#e65527']]){
   round(x,-2,z,3,3,shade);round(x-1,-2,z+1,2,2,col);round(x-1,-2,z+2,1,1,glint)
  }
  line([3,-2,27],[6,-2,29],fir[0],2);line([1,-2,27],[-2,-2,28],fir[4],2)
  const dish=(x,y,z,w,h,col)=>round(x,y,z,w,iso?Math.ceil(h*.59):h,col)
  dish(25,3,16,10,8,oak);dish(25,3,17,9,8,edge)
  dish(25,3,18,9,8,cream);dish(25,3,18,7,6,lake[1])
  dish(25,3,18,6,5,linen);dish(25,2,19,5,4,cream)
  dish(25,2,19,5,3,wood);dish(24,2,21,5,3,T[3])
  for(const a of [21,24,27])line([a,2,21],[a+1,2,23],T[5])
  line([37,0,17],[37,9,17],oak,2);line([37,0,18],[37,9,18],S[5])
  round(37,0,18,1,2,cream)
 }else{
  spindles(8,8,9)
  block(-10,-10,10,10,6,9,wood,oak,dark)
  block(-9,-9,9,9,9,11,R[2],R[1],R[0],edge)
  flat(-8,-7,7,7,11,R[3])
  flat(-6,-8,6,-6,11,R[4])
  line([-7,-5,11],[-7,3,11],R[5])
  line([-7,6,11],[1,6,11],R[2])
  for(const a of [-4,4])for(const b of [-4,4]){
   round(a,b,11,1,1,R[2]);round(a-1,b+1,11,1,0,R[4])
  }
  if(rail)g=paint(rail)
  const rotate=([a,b])=>[[a,b],[-b,a],[-a,-b],[b,-a]][dir]
  const bar=(a,b,z,t,col=wood)=>{
   const [u,v]=rotate([a,-11]),[x,y]=rotate([b,-8])
   block(Math.min(x,u),Math.min(y,v),Math.max(x,u),Math.max(y,v),z,t,honey,col,oak)
  }
  for(const a of [-10,7])bar(a,a+3,8,26)
  for(const a of [-4,2])bar(a,a+2,11,22,honey)
  bar(-10,10,20,25);bar(-11,11,24,26,honey)
  for(const end of [-9,9]){
   const [a,b]=rotate([end,-10])
   round(a,b,26,2,2,ink);round(a,b,26,1,1,sun)
  }
  if(iso||dir%2===0){
   const [a,b]=rotate([0,-9])
   round(a,b+(dir===0?1:-1),23,2,1,sun)
  }
 }
 function layer(c){
  const rgba=c.getImageData(0,0,w,h).data
  return {img:c.canvas,hit:(u,v)=>u>=0&&u<w&&v>=0&&v<h&&rgba[4*(u+v*w)+3]>120}
 }
 const base=layer(main),top=rail&&layer(rail)
 const sprite={cx,cy,img:base.img,front:top?.img,hit(x,y){
  const u=Math.round(x)+cx,v=Math.round(y)+cy
  return base.hit(u,v)||!!top?.hit(u,v)
 }}
 atlas.set(key,sprite)
 return sprite
}
