// Indoor props share pigments, wildflowers, fire and cookware with the camp.
import {surface,paint,bark as B,slate as S,tan as T,dark} from './pixels.js'
import {sprite,cauldron} from './objects.js'
import {blaze} from './flames.js'
import {flowers} from './lodge-art.js'
import {indoorTree} from './lake-art.js'

const enamel=['#1b3945','#25505b','#257471','#4b9d8b','#91cfad','#d5f0c7']
const archive=new Map()
function draw(g,id,R,phase,food,cx,cy){
 const {box,ellipse,line,poly}=g
 const rail=(x,y,w)=>{
  box(x,y,w,5,dark);box(x+1,y,w-2,4,B[2]);box(x+1,y,w-3,2,B[4])
  box(x+2,y,w-6,1,B[5]);box(x+w-5,y+1,3,1,B[3])
 }
 const cabinet=(h,w)=>{
  for(const a of [-w+1,w-4]){
   box(a,-5,5,9,dark);box(a+1,-4,3,6,B[3]);box(a+1,-4,1,5,B[5])
  }
  box(-w,-h,2*w+1,h+1,dark);box(1-w,1-h,2*w-1,h-1,B[2])
  box(1-w,1-h,2,h-2,B[4]);box(3-w,2-h,2*w-7,h-5,B[0])
  rail(-w,-4,w*2+1)
 }
 const pull=(u,v)=>{
  ellipse(u,v,2,2,dark);ellipse(u,v-1,1,1,'#f4a834');box(u-1,v-2,2,1,T[6])
 }
 const bottle=(x,y,k)=>{
  box(x-1,y-9,3,6,dark);box(x-2,y-9,5,2,k[2]);box(x-2,y-9,4,1,k[4])
  box(x-3,y-6,7,6,dark);box(x-2,y-6,5,5,k[2]);box(x-2,y-5,2,3,k[4])
  box(x-2,y-4,5,2,T[5]);box(x-1,y-4,2,1,T[6])
 }
 if(id==='cupboard'){
  cabinet(21,13)
  for(const y of [-16,-10])for(const x of [-10,1]){
   box(x,y,10,6,B[1]);box(x+1,y,8,5,B[3]);box(x,y,9,1,B[4]);box(x+1,y+1,4,1,B[5])
   pull(x+5,y+3)
  }
  rail(-14,-22,29);box(-12,-24,25,3,dark);box(-11,-23,23,2,B[4])
  for(let j=0;j<2;j++){
   const u=-11+j,v=-27-3*j
   box(u,v,11,4,dark);box(u+1,v,9,3,j?'#b73b34':enamel[2]);box(u+3,v+1,7,1,T[5])
  }
  bottle(7,-23,enamel)
  box(-2,-15,5,6,dark);box(-1,-14,3,3,T[4]);box(0,-13,1,3,B[0])
 }else if(id==='closet'){
  cabinet(23,11)
  ellipse(0,-27,12,12,dark);ellipse(0,-27,11,11,B[3]);ellipse(-1,-28,9,9,B[5])
  box(-12,-27,25,22,dark);box(-11,-27,23,21,B[3]);box(-10,-28,2,23,B[5])
  ellipse(0,-27,9,9,B[1]);box(-9,-27,19,18,B[1])
  ellipse(0,-27,8,8,enamel[0]);box(-8,-27,17,16,enamel[0])
  ellipse(0,-26,7,7,'#538496');box(-7,-26,15,14,'#6eafaf');box(-7,-18,15,6,'#a6d6c5')
  for(const a of [0,4,6])line(-7,-20+a,5,-32+a,'#d4f1d7',a===0?2:1)
  box(-1,-39,3,4,T[4]);box(-2,-38,5,2,T[5]);box(0,-38,1,1,T[6])
  rail(-12,-10,25);box(-8,-6,17,3,B[3]);pull(0,-5)
 }else if(id==='books'){
  cabinet(35,13)
  for(let j=0;j<3;j++){
   const y=j*9-23
   box(-10,y-8,21,9,'#462634')
   for(let i=0;i<[4,3,5][j];i++){
    const h=5+(j+i*2)%3,x=i*3-9
    box(x,y-h,3,h,B[0]);box(x,y-h,2,h,['#24616b','#ca5231','#668336','#d78b40','#447a88','#a64d51'][(j*3+i)%6])
    box(x,y-h+1,2,1,T[5]);box(x,y-1,2,1,B[2])
   }
   box(-10,y,21,2,B[2]);box(-10,y,20,1,B[5])
  }
  line(3,-29,6,-24,enamel[3],2);line(7,-28,9,-24,B[4])
  for(let i=0;i<3;i++){box(2,-16-i*2,8,2,i===1?enamel[2]:B[3]);box(3,-16-i*2,6,1,T[5])}
  box(7,-10,3,5,T[4]);box(7,-9,3,1,T[6])
  rail(-14,-36,29);box(-10,-38,21,2,dark);box(-10,-37,21,1,B[4])
 }else if(id==='lampstand'){
  ellipse(0,0,8,4,dark);ellipse(0,-1,7,3,B[3]);ellipse(-1,-2,5,2,B[5]);ellipse(0,-3,4,2,B[1])
  box(-2,-23,5,22,dark);box(-1,-21,3,18,B[3]);box(-1,-19,1,15,T[4])
  for(const y of [-7,-17]){box(-3,y,7,3,B[0]);box(-2,y,5,1,T[5])}
  ellipse(0,-32,4,4,dark);ellipse(0,-32,3,3,T[3]);ellipse(0,-32,2,2,B[1])
  box(-7,-30,15,14,dark);box(-6,-29,13,12,'#c05426');box(-5,-28,11,10,'#ff9e1e')
  box(-4,-27,8,9,'#ffde52');box(-3,-26,5,7,'#fff8b5');box(-2,-26,2,6,'#fffde2')
  for(const u of [-5,4])box(u,-28,1,11,'#924126')
  poly([-9,-28,-5,-33,4,-33,9,-28],R[1],dark)
  line(-7,-29,-4,-32,R[4]);box(-4,-32,8,1,R[3]);box(-7,-29,14,1,R[4]);box(-6,-29,6,1,R[5])
  box(-8,-18,17,3,dark);box(-7,-18,14,1,T[4]);box(-6,-17,12,1,B[3])
 }else if(id==='fern'||id==='bouquet'){
  const tree=id==='fern',art=tree?indoorTree():sprite('flower',2)
  const k=tree?T:enamel
  ellipse(0,0,8,3,dark);ellipse(0,-1,7,2,k[2])
  poly([-9,-10,9,-10,6,0,-6,0],k[1],dark)
  poly([-8,-10,5,-10,4,-1,-5,-1],k[2]);box(-5,-8,3,6,k[3]);box(-5,-6,1,3,k[4])
  box(-7,-4,15,1,T[4]);box(-6,-4,5,1,T[6])
  ellipse(0,-10,10,4,dark);ellipse(0,-11,9,3,k[3]);ellipse(0,-11,8,2,B[1])
  line(-7,-10,-4,-9,k[5])
  if(!tree)flowers(g,-7,-12,6)
  g.blit(art.img,-art.cx,-10-art.cy)
 }else if(id==='sink'){
  cabinet(21,13)
  for(const u of [-10,1]){
   box(u,-15,10,11,enamel[2]);box(u+1,-14,8,9,enamel[1])
   box(u+1,-13,7,7,enamel[2]);box(u+1,-6,8,1,enamel[3])
   pull(u+(u<0?7:2),-12)
  }
  box(-15,-25,31,10,dark);box(-14,-24,29,8,'#cbb89d');box(-14,-24,29,6,T[6])
  box(-12,-24,19,6,B[2]);box(-11,-23,17,5,enamel[1]);box(-10,-21,15,3,'#468e9c')
  box(-8,-20,6,1,'#abe9cd');box(1,-21,3,1,'#82c9c6')
  box(-9,-30,4,9,dark);box(-7,-33,8,4,dark);box(0,-31,4,6,dark)
  box(-8,-31,2,9,T[3]);box(-7,-32,9,2,T[4]);box(1,-31,2,5,T[3])
  box(-8,-30,1,7,T[6]);box(-6,-32,5,1,T[6]);box(0,-27,4,1,T[4])
  bottle(10,-21,enamel)
 }else if(id==='range'){
  box(-14,-23,29,26,dark);box(-13,-21,27,22,B[1])
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const u=-13+7*i,v=-16+4*j
   box(u,v,6,3,(j+i)%3?'#9c5741':'#b36344');box(u,v,5,1,'#d3895f')
  }
  ellipse(0,-9,9,7,dark);box(-9,-9,19,10,dark);ellipse(0,-7,7,7,'#83282a');box(-7,-6,15,6,'#77202b')
  box(-6,-4,13,4,'#c44426');blaze(g,0,-1,1,phase)
  for(const u of [-6,-2,2,6])box(u,-5,1,5,dark)
  box(-10,0,21,2,S[1]);box(-9,0,16,1,S[3])
  box(-15,-22,31,6,dark);box(-14,-21,29,4,S[2]);box(-14,-21,29,2,S[4]);box(-12,-21,12,1,S[6])
  drawPot(g,food,phase,cx,cy)
 }
}
function drawPot(g,food,phase,cx,cy){
  const {box,ellipse,line}=g
  cauldron(paint(g.c,cx,cy-14),food===2?4:food?1+(phase%3):0)
  if(food===2){
   ellipse(0,-42,6,6,dark);ellipse(0,-42,5,5,'#53933a')
   line(-3,-42,-1,-40,T[6],2);line(-1,-40,2,-44,T[6],2)
  }else if(food)for(let i=0;i<3;i++){
   const h=(phase+i*3)%8
   box(i*5-5+(h>2&&h<6?1:0),-35-h,2,3,'#fffde1bd')
  }
}
// Raised cabinetry follows the floor axes too. Lay out the fronts and the
// counter in world pixels and leave round objects upright on the counter.
function angled(g,id,phase,food,cx,cy){
 const {box,poly,line,ellipse}=g
 const pt=(x,y,z)=>[Math.round((x-y)*.75),Math.round((x+y)*.375)-z]
 const side=(x,y,u,v,z,h,k,edge)=>poly([...pt(x,y,z),...pt(u,v,z),...pt(u,v,z+h),...pt(x,y,z+h)],k,edge)
 const top=(x,y,u,v,z,k,edge)=>poly([...pt(x,y,z),...pt(u,y,z),...pt(u,v,z),...pt(x,v,z)],k,edge)
 const range=id==='range',sink=id==='sink',mirror=id==='closet',books=id==='books'
 const w=mirror?12:14,d=mirror?4:books?7:range||sink?13:9,h=books?34:mirror?27:20
 const front=(x,z,width,height,k,edge)=>side(x,d,x+width,d,z,height,k,edge)
 const trim=(z,k,n=1)=>line(...pt(-w,d,z),...pt(w,d,z),k,n)
 const pin=(x,z)=>{const [a,b]=pt(x,d,z);ellipse(a,b,2,2,dark);box(a-1,b-1,2,2,T[4]);box(a-1,b-1,1,1,T[6])}
 const corner=(x,y,z,r,v,k)=>{
  const [a,b]=pt(x,y,z);box(a-r,b-v,2*r+1,v,k)
 }
 for(const x of [-w+2,w-2])for(const y of [-d+2,d-2]){
  corner(x,y,0,2,6,dark);corner(x,y,1,1,5,B[3])
 }
 const mat=range?S:B
 front(-w,2,w*2,h-2,range?'#864338':B[2],dark)
 side(w,-d,w,d,2,h-2,range?'#643444':B[1],dark)
 side(w,-d+2,w,d-2,4,h-7,range?'#753d39':B[2],B[0])
 line(...pt(w,d-2,4),...pt(w,d-2,h-3),B[3])
 trim(3,mat[4])
 if(mirror){
  // Curved crown on the freestanding looking glass.
  for(let i=-w;i<=w;i++){
   const rise=Math.round(Math.sqrt(w*w-i*i))
   const [a,b]=pt(i,d,h+rise)
   line(a,b,a,b+rise,dark)
   if(Math.abs(i)<w-1)line(a,b+2,a,b+rise+1,B[4])
  }
  front(-9,10,18,20,enamel[1],dark)
  front(-8,11,16,18,'#79bfbe')
  for(const i of [0,4])line(...pt(-7,d,15-i),...pt(6,d,28-i),'#d6f5da',i?1:2)
  pin(0,37);trim(8,B[4],2);pin(0,5)
  return
 }
 if(books){
  front(-11,5,22,27,'#402531',B[1])
  for(let row=0;row<3;row++){
   const z=5+row*9
   for(let i=0;i<5;i++){
    const a=-10+i*4,t=5+(i+row)%3
    front(a,z,3,t,[enamel[3],B[4],'#b54939','#778d47',enamel[2]][(row+i)%5])
    front(a,z+t-2,2,1,T[5])
   }
   trim(z,B[4]);trim(z-1,B[1])
  }
 }else if(range){
  front(-10,4,20,13,'#542630',dark);front(-8,5,16,9,'#ba3c22')
  blaze(g,...pt(0,d,5),1,phase)
  for(const x of [-7,-2,3,8])line(...pt(x,d,4),...pt(x,d,8),dark)
 }else{
  for(let x of [-12,1]){
   front(x,5,11,12,sink?enamel[2]:B[3],B[0])
   front(x+1,15,9,1,sink?enamel[3]:B[5])
   if(!sink){front(x,10,11,1,B[1]);pin(x+5,7)}
   pin(x+5,sink?13:14)
  }
 }
 trim(h-1,mat[4],2)
 top(-w-1,-d-1,w+1,d+1,h+1,sink?T[6]:mat[4],dark)
 if(range){drawPot(paint(g.c,cx,cy-2),food,phase,cx,cy-2);return}
 for(const y of [-d+2,0,d-2])line(...pt(-w+1,y,h+1),...pt(w-1,y,h+1),sink?'#e5cca4':B[5])
 if(sink){
  top(-12,-8,7,9,22,enamel[0],B[1]);top(-10,-6,6,8,22,'#468e9c')
  line(...pt(-8,3,22),...pt(-2,3,22),enamel[4])
  const [u,v]=pt(-8,-9,22)
  for(const [col,n] of [[dark,3],[T[4],1]]){
   line(u,v,u,v-10,col,n);line(u,v-10,u+6,v-7,col,n);line(u+6,v-7,u+6,v-4,col,n)
  }
  corner(11,-6,22,2,6,enamel[0]);corner(11,-6,23,1,3,enamel[4])
 }else if(!books){
  for(let i=0;i<3;i++)top(-11,-4,1,5,23+i*2,[enamel[1],T[5],'#9d3938'][i],B[1])
  corner(8,-3,22,3,6,enamel[0]);corner(8,-3,23,2,4,enamel[3]);corner(8,-3,28,1,3,enamel[1])
 }
}
// Cache the outline with the visual frame, so raised corners, leaves and
// handles are selectable without turning the whole bounding box into a hit.
export function fixture(id,R,t=0,food=0,iso=false){
 const projected=iso&&['cupboard','closet','books','sink','range'].includes(id)
 const phase=id==='range'?Math.floor(t*9)%8:0
 const key=(projected?'iso-':'')+(id==='range'?[id,phase,food].join():id==='lampstand'?id+R[0]:id)
 if(archive.has(key))return archive.get(key)
 const c=surface(48,64),cx=24,cy=50,g=paint(c,cx,cy)
 if(projected)angled(g,id,phase,food,cx,cy)
 else draw(g,id,R,phase,food,cx,cy)
 const pixels=c.getImageData(0,0,48,64).data
 const obj={cx,cy,img:c.canvas,hit(x,y){
  const u=cx+Math.round(x),v=cy+Math.round(y)
  return u>=0&&u<48&&v>=0&&v<64&&pixels[(u+v*48)*4+3]>100
 }}
 archive.set(key,obj)
 return obj
}
