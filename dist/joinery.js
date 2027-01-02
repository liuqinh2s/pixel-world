// Dimensions are in floor pixels (32 per cell), heights rise from the floor.
// Draw solid furniture from its footprint in either projection, then keep the
// sprite and its silhouette together for picking raised edges and chair backs.
import {paint,surface} from './pixels.js'
import {timber} from './lodge-art.js'

const {dark:ink,ink:edge,wood:dark,bark:oak,honey,sand:glint}=timber
const wood='#b96939',sun='#ffbe65'
const cream='#fff3ce',linen='#f8cf93',fold='#d59069',leaf='#247373',mint='#6ac1a2'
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
  // Framed cherry headboard with an inlaid honey-coloured diamond.
  block(-28,-30,28,-27,8,22,wood,oak,dark)
  panel(-24,-27,24,-27,11,20,wood,edge)
  for(const a of [-22,7])panel(a,-27,a+15,-27,13,18,oak,honey)
  g.poly([...P(-4,-27,16),...P(0,-27,20),...P(4,-27,16),...P(0,-27,12)],sun,edge)
  block(-27,-30,27,-26,21,24,sun,honey)
  line([-25,-26,23],[25,-26,23],glint)
  for(const x of [-20,20]){
   round(x,-27,16,2,2,edge);round(x,-27,17,1,1,sun)
  }
  for(const x of [-28,28]){
   foot(x,-27,25)
   block(x-3,-30,x+3,-24,22,26,sun,honey,oak)
   round(x,-27,27,2,2,glint)
  }
  block(-27,-25,27,26,8,12,linen,fold,fold,edge)
  flat(-26,-24,26,25,12,cream)
  for(const x of [-24,2]){
   // Sewn corners, a shaded gusset, and the brighter ridge along the top.
   flat(x,-23,x+22,-9,12,fold)
   flat(x,-22,x+21,-11,13,linen)
   flat(x+1,-21,x+21,-12,14,cream)
   flat(x+3,-22,x+18,-12,14,cream)
   flat(x+3,-21,x+16,-19,14,'#fffce7')
   for(const s of [1,-1]){
    const a=s>0?x:x+21
    line([a,-22,14],[a+s*3,-20,14],linen)
    line([a,-12,14],[a+s*3,-14,14],linen)
    line([a,-18,14],[a+s*2,-17,14],linen)
   }
   line([x+4,-12,14],[x+16,-12,14],'#ffe5af')
  }
  // Piped quilt, turned sheet and a stitched sunburst.
  block(-28,-8,28,25,7,13,R[2],R[1],R[0],edge)
  flat(-26,-6,26,23,13,R[3])
  for(const i of [-26,-25,24,25,26])line([i,-3,13],[i,22,13],i>0?R[1]:R[4])
  for(const x of [-16,-10,10,16]){
   line([x,-3,13],[x+1,3,13],R[2])
   line([x,17,13],[x-1,22,13],R[2])
  }
  line([-24,21,13],[24,21,13],R[2]);line([-24,22,13],[24,22,13],R[1])
  for(const x of [-23,-19,19,23])line([x,-7,13],[x,23,13],R[5])
  for(const x of [-21,21])for(let y=-1;y<=21;y+=5)flat(x-1,y,x+1,y+2,13,cream)
  const star=['....g....','..g.g.g..','.gcgcgcg.','..gcrcg..','ggcrcrcgg','..gcrcg..','.gcgcgcg.','..g.g.g..','....g....']
  star.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(v!=='.')flat(i*2-9,j*2+1,i*2-7,j*2+3,13,v==='g'?R[5]:v==='c'?cream:R[1])
  }))
  for(const x of [-13,13])for(const y of [5,14]){
   flat(x-1,y-2,x+1,y+2,13,R[5]);flat(x-2,y-1,x+2,y+1,13,cream)
  }
  flat(-28,-9,28,-4,14,linen)
  flat(-27,-9,26,-6,14,cream)
  flat(-23,-9,-11,-5,14,cream);flat(7,-9,19,-5,14,cream)
  line([-27,-8,14],[-17,-8,14],'#fffce6')
  for(const x of [-25,-8,3,22])line([x,-6,14],[x+2,-8,14],linen)
  line([-27,-4,14],[27,-4,14],R[1])
  block(-28,25,28,29,3,11,honey,oak,dark)
  panel(-24,29,24,29,5,9,wood,edge)
  line([-24,29,10],[24,29,10],sun)
  for(const x of [-21,20])round(x,29,7,1,1,glint)
  for(const x of [-28,28]){foot(x,27,13);block(x-3,24,x+3,30,11,15,sun,wood,oak)}
 }else if(id==='table'){
  spindles(38,10,13)
  block(-40,-11,40,11,8,13,wood,oak,dark)
  block(-44,-14,44,14,12,16,honey,wood,oak)
  line([-43,14,15],[43,14,15],sun)
  for(const [j,k] of [[-12,1],[-6,4],[1,0],[7,3]]){
   flat(-42,j,42,j+4,16,k%2?'#e79950':'#e89d53')
   line([-42,j+4,16],[42,j+4,16],wood)
   for(const i of [-39,-21,12,27]){
    line([i+k,j+1,16],[i+8,j+1,16],sun)
    line([i+1,j+2,16],[i+3+k,j+2,16],'#c57945')
   }
  }
  for(const x of [-42,42])for(const y of [-12,11])round(x,y,16,1,1,oak)
  flat(-11,-14,11,14,16,leaf,ink)
  panel(-11,14,11,14,7,16,'#235360',ink)
  for(const a of [-8,8]){
   line([a,-13,16],[a,14,16],mint)
   line([a,14,8],[a,14,15],mint)
  }
  for(let i=-5;i<6;i+=5){
   line([i-2,9,16],[i,11,16],mint)
   line([i,11,16],[i+2,9,16],glint)
  }
  line([-10,14,10],[10,14,10],glint)
  for(let i=-9;i<=10;i+=3)line([i,14,6],[i,14,8],linen)
  for(const sign of [-1,1]){
   const x=sign*29
   round(x,1,16,8,iso?5:8,oak);round(x,0,17,7,iso?4:7,cream)
   round(x,0,17,5,iso?3:5,leaf);round(x,0,17,4,iso?2:4,linen)
   round(x,0,18,4,iso?2:4,'#fffde7')
   const a=sign*18
   round(a,-6,16,4,3,oak);round(a+2,-6,19,2,2,cream)
   round(a,-6,19,3,3,linen);round(a,-6,21,3,2,cream);round(a,-6,21,2,1,dark)
   line([sign*39,-3,17],[sign*39,5,17],edge,2)
   line([sign*39,-4,17],[sign*39,4,17],cream)
   round(sign*39,-5,17,1,2,cream)
  }
  round(0,1,17,8,5,ink);round(0,1,18,8,4,fold)
  round(0,1,20,8,3,cream);round(0,1,20,6,2,oak)
  for(const [x,z,col] of [[0,23,'#9fbf41'],[-4,22,'#eb532c'],[4,22,'#ffae2b'],[0,21,'#c53332']]){
   round(x,0,z,3,3,dark);round(x,0,z,2,2,col);round(x-1,0,z+1,1,1,glint)
  }
  line([-2,0,26],[2,0,24],'#477435',2)
 }else{
  spindles(8,8,9)
  block(-10,-10,10,10,6,9,wood,oak,dark)
  block(-9,-9,9,9,9,11,R[4],R[2],R[1],edge)
  flat(-7,-7,7,7,11,R[3],R[5])
  for(const a of [-4,4])for(const b of [-4,4])round(a,b,11,1,1,R[2])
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
