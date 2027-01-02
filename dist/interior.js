import {paint,surface} from './pixels.js'
import {DUSK} from './game.js'
import {iso,clamp,hash} from './world.js'
import {woodwork} from './joinery.js'
import {limits,arrangeError,currentHouse,pieceAt,shape,facing} from './homestead.js'
import {flowers,tiles} from './lodge-art.js'
import {hero} from './actors.js'

const ink='#281c2b',deep='#4a2430',dark='#693335',oak='#91432f',mid='#bd6735',light='#de9046',gold='#ffbf65',cream='#fff1c4'
const teal='#227275',mint='#78caaf'
const floor=['#be693e','#cd7741','#b96038','#c8713c','#dd8647','#c16a3c']
const wall=['#cd8455','#aa573e','#bd693d','#9d4b37']
const blue=['#265662','#326d70','#49a193','#88d7a7']
function glow(c,x,y,r,col){
 const a=c.createRadialGradient(x,y,0,x,y,r)
 a.addColorStop(0,col);a.addColorStop(1,'#ffb04000');c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2)
}
function windowArt(g,x,y,season,night,R){
 const {box,ellipse,poly,line}=g
 box(x-15,y-16,31,34,deep);box(x-14,y-15,29,30,light)
 box(x-13,y-14,27,28,dark);box(x-12,y-13,25,25,night?'#2c345d':'#76d8ec')
 if(night){
  ellipse(x+6,y-8,3,3,'#ffed9f');ellipse(x+5,y-9,3,3,'#2c345d')
  for(let i=0;i<6;i++)box(x-10+i*3,y-12+(i*3)%7,1,1,cream)
 }else{
  box(x-12,y-4,25,9,'#dcf1d3')
  box(x-9,y-9,7,2,'#fffbdf');box(x-7,y-10,3,1,cream)
 }
 for(let i=0;i<5;i++){
  const a=x-10+i*5,b=y+4-(i*7)%5
  poly([a-3,y+10,a,b-5,a+3,y+10],night?'#264759':['#62a55b','#319059','#e08338','#879fcc'][season])
 }
 box(x-12,y+8,25,4,night?'#447471':season===3?'#f5f6ff':'#9adb66')
 box(x-1,y-13,3,26,deep);box(x,y-13,1,26,light);box(x-12,y-3,25,2,dark)
 box(x-19,y-17,39,2,deep);box(x-18,y-17,37,1,gold)
 for(let s of [-1,1]){
  const u=x+s*15
  poly([u,y-15,u-s*7,y-15,u-s*4,y-10,u-s,y+2,u-s*4,y+13,u+s*2,y+13,u+s,y],R[3],R[0])
  line(u-s*4,y-14,u,y-2,R[5],2);box(u-2,y+2,5,2,gold)
  box(u-1,y-17,2,2,cream)
 }
 box(x-17,y+14,35,4,deep);box(x-16,y+14,33,2,gold)
}
function shelf(g,x,y){
 const {box,ellipse}=g
 box(x-12,y-2,25,5,deep);box(x-12,y-2,25,2,light)
 for(let i=0;i<5;i++){
  const h=4+i*3%5
  box(x-10+i*3,y-h-2,3,h,deep)
  box(x-10+i*3,y-h-2,2,h-1,[teal,'#eea443','#c64440',mint,'#7866a1'][i])
  box(x-10+i*3,y-h,2,1,cream)
 }
 ellipse(x+8,y-5,3,3,'#b8cc8a');box(x+7,y-10,3,4,'#559878');box(x+6,y-10,5,1,cream)
}
function wallClock(g,x,y){
 const {box,ellipse,line}=g
 box(x-4,y,9,15,ink);box(x-3,y,7,14,mid);box(x-2,y,5,12,dark)
 box(x,y+6,1,5,gold);ellipse(x,y+11,1,2,gold)
 ellipse(x,y,9,9,deep);ellipse(x,y,8,8,light);ellipse(x,y,7,7,oak);ellipse(x,y,6,6,cream)
 box(x,y-5,1,2,dark);box(x,y+4,1,2,dark)
 line(x,y,x+3,y-2,dark);line(x,y,x-2,y-3,dark)
}
const model=(id,R,dir=0,skew=iso)=>['bunk','table','chair'].includes(id)?woodwork(id,R,dir,skew):null
export function furnitureIcon(c,id,R,dir){
 const t=model(id,R,dir,false)
 if(!t)return furniture(paint(c),17,36,id,R)
 const scale=id==='table'?.36:id==='bunk'?.46:1
 c.imageSmoothingEnabled=false
 for(const img of [t.img,t.front])if(img)c.drawImage(img,Math.round(17-t.cx*scale),Math.round(22-(t.cy-(id==='chair'?12:7))*scale),Math.round(img.width*scale),Math.round(img.height*scale))
}
function furniture(g,x,y,id,R=tiles[0],time=0,food=0){
 const {box,ellipse,poly,line}=g
 const B=(a,b,w,h,c)=>box(a+x,b+y,w,h,c)
 const E=(a,b,w,h,c)=>ellipse(x+a,y+b,w,h,c)
 const plank=(a,b,w,h)=>{
  B(a,b,w,h,ink);B(a+1,b+1,w-2,h-2,oak);B(a+1,b+1,w-2,2,light);B(a+2,b+1,w-6,1,gold)
 }
 const legs=w=>{for(let a of [-w,w-3]){B(a,-8,4,11,ink);B(a+1,-8,2,9,mid)}}
 if(id==='cupboard'){
  legs(11);plank(-12,-20,25,21)
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   const u=i*11-10,v=-15+j*7
   B(u,v,10,6,dark);B(u+1,v,8,5,mid);B(u+1,v,8,1,light);B(u+4,v+2,3,2,gold)
  }
  plank(-13,-22,27,6);B(-1,-12,3,6,ink);B(0,-10,1,2,gold)
  B(-8,-25,8,3,'#416f6c');B(-9,-27,9,2,cream);E(7,-25,3,3,'#bc4c32');B(7,-29,1,3,'#5c7a30')
 }else if(id==='closet'){
  legs(9);plank(-10,-33,21,33);plank(-12,-34,25,5)
  B(-8,-28,17,21,deep);B(-6,-27,13,19,'#426379');B(-5,-25,11,16,'#85cccb')
  for(let i of [-4,0,2])line(x-5,y-15+i,x+4,y-24+i,'#daf9df',i===2?1:2)
  B(-7,-5,15,3,light);B(-1,-5,3,2,gold)
 }else if(id==='books'){
  plank(-12,-32,25,35);B(-10,-29,21,28,deep)
  for(let i=0;i<3;i++){
   for(let j=0;j<6;j++){
    const z=6+(j+i*2)%3,a=-9+j*3,b=i*9-21-z
    B(a,b,2,z,[teal,'#d65738','#8c8852','#e8a850','#578b90','#d2807f'][(j+i)%6]);B(a,b+1,2,1,gold)
   }
   B(-10,i*9-21,21,1,light)
  }
  plank(-13,-34,27,5)
 }else if(id==='lampstand'){
  E(0,0,7,3,ink);E(0,-1,5,2,mid);B(-2,-26,5,26,deep);B(-1,-25,2,24,light);B(0,-25,1,21,gold)
  E(0,-30,2,3,mid)
  poly([x-9,y-15,x-5,y-29,x+5,y-29,x+9,y-15],'#ff9f37',dark)
  poly([x-5,y-16,x-3,y-28,x+3,y-28,x+5,y-16],'#ffeb83')
  B(-8,-16,17,2,cream);B(6,-14,1,5,deep);B(5,-10,3,2,gold)
 }else if(id==='fern'||id==='bouquet'){
  E(0,-2,7,4,deep);B(-6,-10,13,10,'#ab462d');B(-4,-9,7,8,'#e07135');B(-4,-6,7,2,gold)
  plank(-8,-11,17,4)
  if(id==='fern')for(let i=0;i<7;i++){
   const a=i*3-9,b=-13-Math.round(Math.sin(i*.52)*10)
   line(x,y-10,x+a,y+b,'#35633f',2);E(a,b,3,5,'#285b40');E(a-1,b-1,2,4,i%2?'#539539':'#82aa33');B(a-2,b-4,2,3,'#b7db55')
  }
  else{flowers(g,x-9,y-14,7);flowers(g,x-6,y-18,5)}
 }else if(id==='sink'){
  legs(12);plank(-13,-21,27,22);B(-11,-13,23,13,deep)
  for(const a of [-10,1]){
   B(a,-12,10,11,teal);B(a,-12,10,2,mint);B(a+1,-9,8,7,blue[0]);B(a+3,-10,4,1,gold)
  }
  B(-14,-23,29,10,ink);B(-13,-22,27,7,'#faf0b9');B(-11,-22,18,6,oak)
  B(-10,-21,16,5,blue[0]);B(-9,-19,14,3,'#4897a3');B(-7,-18,7,1,'#92e8d8')
  B(-7,-29,3,10,deep);B(-7,-30,9,3,deep);B(0,-29,3,5,deep)
  B(-6,-29,1,9,gold);B(-5,-29,7,1,cream);B(1,-28,1,3,gold)
  B(8,-26,5,8,teal);B(9,-27,3,2,deep);B(8,-23,4,3,mint)
 }else if(id==='range'){
  legs(12);plank(-13,-25,27,27)
  B(-11,-22,23,22,'#675364');B(-9,-14,19,14,ink);B(-7,-12,15,11,'#9b362c')
  for(let i=0;i<5;i++){
   const h=4+Math.round(Math.sin(time*9+i*4)*2)
   B(i*3-7,-h-1,3,h,'#ff7226');B(i*3-7,-h+1,2,h-2,'#ffdd53')
  }
  B(-13,-21,27,5,ink);B(-12,-20,25,2,'#ab9e90');E(0,-25,8,5,ink);E(0,-26,7,4,teal)
  B(-10,-27,21,2,ink);B(-7,-29,15,2,mint);B(-2,-31,5,2,ink)
  if(food===2){E(0,-40,6,6,deep);E(0,-40,5,5,'#74bf54');line(x-3,y-40,x-1,y-38,cream,2);line(x-1,y-38,x+2,y-42,cream,2)}
  else if(food)for(let i=0;i<3;i++)B(i*4-5+Math.sin(time*3+i),-32-(time*11+i*4)%11,2,3,'#fffcdfaa')
 }
}
// One coordinate system for the floor, sprites and hit tests. The world
// canvas already supplies zoom. A larger room adds tiles at the same scale.
function floorMap(s,v,h,cx,cy){
 return (x,y)=>[cx+Math.round((iso?x-y-h*.5:x)*s),cy+Math.round((iso?x+y+h*.5:y+h*.5)*v)]
}
export function roomGeometry(W,H,o,pos){
 const [l,h]=limits(o),s=iso?24:32,v=iso?12:32
 const width=(iso?2*l+h+2:2*l+1)*s,height=(iso?2*l+h+2:h+1)*v
 // Keep small rooms centered. In a close-up the camera can follow the
 // player to the edges, leaving space for the rear wall and the doorstep.
 const place=(viewport,span,player,before,after)=>{
  const center=(viewport+before-after)*.5
  const travel=Math.max(0,(span+before+after-viewport)*.5)
  // Don't pull the room sideways on zoom while the player is near center.
  const zone=Math.max(0,Math.min(viewport*.18,(viewport-before-after)*.5))
  const follow=player-clamp(player,-zone,zone)
  return Math.round(center-clamp(follow,-travel,travel))
 }
 const [px,py]=floorMap(s,v,h,0,0)(pos.x,pos.y)
 const cx=place(W,width,px,28,18),cy=place(H,height,py,59,27)
 const map=floorMap(s,v,h,cx,cy)
 const pick=(x,y)=>{
  const a=(x-cx)/s,b=(y-cy)/v
  return [Math.round(iso?(a+b)/2:a),Math.round(iso?(b-a-h)/2:b-h/2)]
 }
 return {map,pick,l,h,s,v,cx,cy,width,height}
}
function tile(g,map,x,y,r,col,edge){
 g.poly([...map(x-r,y-r),...map(x+r,y-r),...map(x+r,y+r),...map(x-r,y+r)],col,edge)
}
function interior(g,o,m,sky,night){
 const {map,l,h,s}=m,{box,ellipse,poly,line}=g,R=tiles[o.style]
 const A=-l-.5,B=l+.5,C=-h-.5,D=.5
 const plane=(a,b,c,d,col,edge)=>poly([...map(a,b),...map(c,b),...map(c,d),...map(a,d)],col,edge)
 const side=(a,b,c,d,base,top,col,edge)=>{
  const [x,y]=map(a,b),[u,v]=map(c,d)
  poly([x,y+base,u,v+base,u,v+top,x,y+top],col,edge)
 }
 side(A,D,B,D,11,0,deep,ink);side(B,C,B,D,11,0,ink)
 side(A,D,B,D,7,2,oak);side(B,C,B,D,7,2,dark)
 plane(A,C,B,D,deep,ink)
 // Staggered tongue-and-groove planks, seams in both projections.
 for(let j=0;j<(h+1)*2;j++){
  const b=C+j*.5
  for(let a=A-(j%3)*.67;a<B;a+=2.03){
   const i=Math.max(A,a),k=Math.min(a+2.03,B),r=hash(j,Math.round(a*9),37)
   plane(i,b,k,b+.5,floor[Math.floor(r*6)],'#985035')
   let [x,y]=map(i,b+.09),[u,q]=map(k,b+.09)
   line(x,y,u,q,'#ffbc626e')
   if(k-i>1){[x,y]=map(i+.2,b+.28);[u,q]=map(i+.36+r*.44,b+.28);line(x,y,u,q,'#86432d66');box(x-2,y,1,1,'#76322a')}
  }
 }
 if(o.level===2){
  // Fired tiles under the range and a second woven rug in the sleeping alcove.
  const a=3.53,b=-5.5
  plane(a-.12,C,B,b+.12,dark,deep)
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
   const x=a+i*.49,y=C+j*.5
   plane(x,y,x+.48,y+.49,(i+j)%2?'#edc388':'#8a4436','#ce915e')
   if((i+j)%2){
    const [u,z]=map(x+.245,y+.25)
    poly([u-3,z,u,z-2,u+3,z,u,z+2],'#c27753')
   }
  }
  for(const [r,col] of [[0,deep],[.07,mid],[.13,'#37605b'],[.23,'#e7bb82'],[.29,'#497a69']])
   plane(-5.31+r,-7.14+r,-1.69-r,-4.53-r,col)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const [x,y]=map(-4.77+i*.51,-6.56+j*.72)
   poly([x-4,y,x,y-3,x+4,y,x,y+3],(i+j)%2?'#638976':'#9fb082')
   box(x-1,y-1,2,2,'#335651')
  }
 }
 if(!night){
  // Window mullions cast four slanted patches of morning light.
  for(const x of (iso?[A+B*.5]:[A+B*.5,A+B*1.48])){
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const u=x-.43+i*.47+j*.4,v=C+.08+j*1.03
    poly([...map(u,v),...map(u+.41,v),...map(u+.78,v+.95),...map(u+.37,v+.95)],'#ffe79d33')
   }
  }
 }
 for(let i=0;i<3;i++){
  plane(A,C,B,C+.7-i*.19,'#3511222b')
  plane(A,C,A+.66-i*.18,D,'#32132b26')
  if(!iso)plane(B-.66+i*.18,C,B,D,'#32132b26')
 }
 // Woven kilim with a double border and corner motifs.
 for(const [r,color] of [[0,deep],[.07,R[1]],[.16,gold],[.23,R[2]],[.38,R[0]],[.46,R[2]]])
  plane(-2.82+r,-4.43+r,2.82-r,-1.57-r,color)
 for(let i=-5;i<=5;i++)for(let d of [-1,1]){
  const a=2.82*d,b=-3+i*.241
  const [x,y]=map(a,b),[u,w]=map(a+d*.11,b)
  line(x,y,u,w,'#ffc780')
 }
 for(let a of [-2.18,2.18])for(let b of [-4.01,-1.99]){
  const [x,y]=map(a,b);ellipse(x,y,4,3,gold);ellipse(x,y,2,2,R[0]);box(x,y,1,1,cream)
 }
 for(let a=-1.75;a<=1.75;a+=.5)for(const b of [-4.01,-1.99]){
  const [x,y]=map(a,b);box(x-1,y-1,3,3,R[4])
 }
 for(const [a,b,c,d] of [[A,C,B,C],...(iso?[[A,C,A,D]]:[])]){
  side(a,b,c,d,1,-48,ink,ink)
  for(let i=0;i<7;i++){
   side(a,b,c,d,-i*6,-i*6-5,wall[i%4])
   side(a,b,c,d,-i*6-4,-i*6-5,'#eb9f55')
  }
  for(const [j,k,col] of [[2,-5,deep],[-4,-6,light],[-40,-47,deep],[-44,-46,mid],[-46,-47,gold]])side(a,b,c,d,j,k,col)
  const n=a===c?h+1:l*2+1
  for(const i of [0,n]){
   const [x,y]=map(a+(c-a)*i/n,b+(d-b)*i/n)
   box(x-4,y-48,9,52,ink);box(x-3,y-47,6,49,oak);box(x-3,y-47,2,47,light)
   box(x-5,y-49,11,6,deep);box(x-4,y-49,9,2,gold)
  }
  for(let i of [.25,.74]){
   const [x,y]=map(a+(c-a)*i,b+(d-b)*i)
   if(iso&&i>.5&&a!==c)wallClock(g,x,y-26)
   else if(iso&&i>.5)shelf(g,x,y-20)
   else windowArt(g,x,y-22,sky.season,night,R)
   if(!night)glow(g.c,x,y,37,'#ffdb6529')
  }
  if(!iso){
   const [x,y]=map(0,C)
   const reach=Math.round(s*(l-.67))
   wallClock(g,x,y-25);shelf(g,x-reach,y-18)
   if(o.level===1)shelf(g,x+reach,y-18)
   else{
    // Copper pans above the kitchen, hanging tools and a small spice shelf.
    const u=x+reach-6
    box(u-23,y-36,47,5,deep);box(u-22,y-35,45,2,gold)
    for(let j=-1;j<=1;j++){
     const a=u+j*15,b=y-18-Math.abs(j)*5
     box(a-1,y-33,3,b-y+28,ink);box(a,y-32,1,b-y+27,light)
     ellipse(a,b,7,7,deep);ellipse(a,b,6,6,light)
     ellipse(a,b+1,5,5,j===0?'#534258':oak);box(a-4,b-4,6,1,cream)
    }
    for(const t of [-1,1])shelf(g,x+t*Math.round(s*1.55),y-23)
   }
   for(let j of [-1,1]){
    const [u,bottom]=map(j*B,D),[,top]=map(j*B,C)
    box(u-4,top-48,9,bottom-top+56,ink);box(u-3,top-46,7,bottom-top+50,dark);box(u-2,top-46,3,bottom-top+47,mid)
    for(let i=top;i<bottom;i+=24)box(u-3,i,7,3,deep)
    box(u-5,bottom-9,11,14,ink);box(u-4,bottom-8,9,8,mid);box(u-3,bottom-8,7,2,gold)
   }
  }
 }
 plane(A,D-.09,-.59,D,gold,deep);plane(.59,D-.09,B,D,gold,deep)
 if(iso)plane(B-.1,C,B,D,light,deep)
 plane(-.65,-.31,.65,.47,blue[0],deep);plane(-.52,-.21,.52,.39,blue[1],blue[3])
 for(let i=0;i<3;i++)plane(-.56-i*.09,.5+i*.13,.56+i*.09,.63+i*.13,i%2?mid:gold,oak)
 const [u,q]=map(0,.6)
 for(let j of [-1,1])line(u+j*4,q+3,u,q+7,cream,2)
}
// Paint once in room space. Moving the camera or changing canvas resolution
// only changes which part of the finished floor and walls is visible.
function roomLayer(o,m,sky,night){
 const x=m.width/2+10,y=m.height/2+54
 const layer=surface(m.width+20,m.height+76)
 interior(paint(layer),o,{...m,map:floorMap(m.s,m.v,m.h,x,y)},sky,night)
 return {img:layer.canvas,x,y}
}
export function roomScene(c){
 let cache,m,entities=[],room,poses=new Map()
 // Occupancy changes immediately on the host. Ease the single step between
 // the walkable neighbour and the seat in room space, even during zoom.
 function seating(people,time,reduced){
  const next=new Map()
  for(const a of people){
   const r=a.p.inside,old=poses.get(a.id)
   let start=old?.start
   if(reduced||r.serial!==old?.serial)start=null
   else if(r.seat!==old.seat)start=Math.hypot(old.x-r.x,old.y-r.y)<1.9?{x:old.x,y:old.y,time}:null
   const t=start?Math.min(1,(time-start.time)/.18):1
   const k=(1-t)**2
   const x=r.x+((start?.x??r.x)-r.x)*k,y=r.y+((start?.y??r.y)-r.y)*k
   const pose={x,y,seat:r.seat,serial:r.serial,start:t<1?start:null,lift:Math.round(Math.sin(Math.PI*t)*4),bent:t>.48}
   next.set(a.id,pose)
  }
  poses=next
 }
 function hit(u,v,tilesOnly=false){
  if(!m)return
  const [x,y]=m.pick(u,v)
  if(!tilesOnly){
   for(let i=entities.length-1;i>=0;i--){
    const a=entities[i]
    if(!a.id)continue
    const dx=u-a.sx,dy=v-a.sy
    const visible=a.sprite?a.sprite.hit(dx,dy):Math.abs(dx)<=12&&dy>=-a.height&&dy<=3
    if(visible||a.sitter&&Math.abs(dx)<=10&&dy>=-35&&dy<=4)return {x:a.x,y:a.y,t:a.id,index:a.index}
   }
   const index=pieceAt(room,x,y)
   if(index>=0){
    const [t,a,b]=room.pieces[index]
    return {x:a,y:b,t,index}
   }
   if(!x&&y>=0&&y<=1)return {x:0,y:0,t:'exit'}
  }
  const [a,b]=tilesOnly?.grab||[0,0]
  return {x:x-a,y:y-b}
 }
 function piece(map,R,id,x,y,index,dir){
  const [sx,sy]=id==='bunk'?map(x-.5,y-.5):map(x,y)
  return {id,x,y,sx,sy,index,dir,sprite:model(id,R,dir),height:({fern:28,bouquet:22,cupboard:27,sink:30})[id]||35}
 }
 function drawPiece(g,a,R,clock,dish,now,reduced){
  const {sx:x,sy:y,sprite:t,sitter}=a
  if(!t)return furniture(g,x,y,a.id,R,clock,dish)
  c.drawImage(t.img,x-t.cx,y-t.cy)
  if(sitter){
   const dir=a.dir,[dx,dy]=facing[dir],f=sitter.p
   const face=dx?1:dy<0?2:0,flip=dx<0||iso&&dy>0
   const pose=poses.get(sitter.id),[u,v]=m.map(pose.x,pose.y)
   hero(g,u+(iso?dy-dx:-dx),v-(dir===0?1:4)-pose.lift,{...f,walking:false,umbrella:false,face,flip},now,sitter.job,null,0,false,Infinity,{reduce:reduced,sitting:pose.bent})
  }
  if(t.front)c.drawImage(t.front,x-t.cx,y-t.cy)
 }
 function draw(sim,W,H,time,move,pointer,reduced){
  const d=sim.data,p=d.p,o=currentHouse(d),r=p.inside
  if(!o)return
  const people=[{id:'local',p,job:sim.job},...(d.friends||[]).filter(a=>a.p.inside?.site===r.site)]
  seating(people,time,reduced)
  m=roomGeometry(W,H,o,poses.get('local'))
  const {map,cx,cy}=m,g=paint(c),night=sim.timeOfDay()>=DUSK
  const token=[iso,o.level,o.style,sim.sky.season,night].join()
  if(cache?.token!==token)cache={token,...roomLayer(o,m,sim.sky,night)}
  g.box(0,0,W,H,'#151829')
  glow(c,cx,cy,Math.max(m.width,m.height)*.85,'#6d3643aa')
  c.drawImage(cache.img,cx-cache.x,cy-cache.y)
  if(night)g.box(0,0,W,H,'#190f4447')
  room=o
  const R=tiles[o.style],selected=move?.index,held=o.pieces[selected]
  entities=o.pieces.map(([id,x,y,dir],i)=>piece(map,R,id,x,y,i,i===selected?move.dir:dir))
  for(const a of people){
   const pos=poses.get(a.id)
   const chair=entities[pos.seat]
   if(chair?.id==='chair'){chair.sitter=a;continue}
   const [sx,sy]=map(pos.x,pos.y)
   entities.push({actor:a,sx:sx+(a.shift||0),sy,lift:pos.lift})
  }
  entities.sort((a,b)=>a.sy-b.sy||a.sx-b.sx)
  const focus=pointer?hit(...pointer,held?move:false):null
  const highlight=(id,x,y,fill,stroke)=>{
   for(const [a,b] of shape(id))tile(g,map,x+a,y+b,.47,fill,stroke)
  }
  let ghost,invalid=false
  if(held){
   const [id,x,y]=held
   for(let j=-m.h;j<=0;j++)for(let i=-m.l;i<=m.l;i++){
    if(pieceAt(o,i,j)>=0||!i&&j>=-1)continue
    tile(g,map,i,j,.45,'#faffea1c','#fffbc164')
   }
   highlight(id,x,y,'#ffda623b','#ffdf77')
   if(focus&&(focus.x!==x||focus.y!==y)){
    const fail=arrangeError(d,o,selected,focus.x,focus.y)
    invalid=!!fail
    highlight(id,focus.x,focus.y,fail?'#f835547f':'#67e7a497',fail?'#ff9683':cream)
    if(!fail)ghost=piece(map,R,id,focus.x,focus.y,selected,move.dir)
   }
  }else if(sim.indoorGoal||focus){
   const a=sim.indoorGoal||focus,b=o.pieces[pieceAt(o,a.x,a.y)]
   if(b)highlight(...b.slice(0,3),'#ffe27842','#ffe798')
   else if(Math.abs(a.x)<=m.l&&a.y<=0&&a.y>=-m.h)tile(g,map,a.x,a.y,.45,'#ffe27842','#ffe798')
  }
  const dish=o.dish?o.finish<=d.time?2:1:0
  for(const a of entities)if(!a.sprite)g.ellipse(a.sx,a.sy,a.actor?8:11,4,'#43182d66')
  for(const a of entities){
   const x=a.sx,y=a.sy
   if(a.actor){
    hero(g,x,y-a.lift,{...a.actor.p,umbrella:false},time,a.actor.job,null,0,false,Infinity,{reduce:reduced})
    continue
   }
   if(night&&(a.id==='lampstand'||a.id==='range'))glow(c,x,y-13,59,'#ffb53462')
   if(ghost&&a.index===selected)c.globalAlpha=.35
   drawPiece(g,a,R,reduced?0:time,dish,time,reduced)
   c.globalAlpha=1
   if(a.id==='lampstand')glow(c,x,y-22,21,'#ffc02d48')
  }
  if(ghost){
   c.globalAlpha=.84;drawPiece(g,ghost,R,0,dish,time,reduced);c.globalAlpha=1
  }
  // Four corner ticks on each occupied cell stay visible over bulky pieces.
  if(held){
   const [id,ox,oy]=held,x=focus?.x??ox,y=focus?.y??oy
   const edge=invalid?'#ff5b64':ghost?'#7affba':'#ffe481'
   for(const [i,j] of shape(id))for(const u of [-1,1])for(const v of [-1,1]){
    const pt=(a,b)=>map(x+i+a*u,y+j+b*v)
    for(const [a,b] of [[.31,.46],[.46,.31]]){
     const start=pt(.46,.46),end=pt(a,b)
     g.line(...start,...end,'#391e32',2)
     g.line(...start,...end,edge)
    }
   }
  }
  if(held?.[0]==='chair'){
   const [x,y]=ghost?[ghost.x,ghost.y]:held.slice(1),[i,j]=facing[move.dir]
   const pt=(u,v)=>map(x+i*u-j*v,y+j*u+i*v)
   g.poly([...pt(.42,-.14),...pt(.67,0),...pt(.42,.14)],'#ffec80',ink)
  }
 }
 return {hit,draw,screen:pos=>m?m.map(pos.x,pos.y):[0,0]}
}
