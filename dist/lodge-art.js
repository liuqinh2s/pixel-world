import {paint,surface,border} from './pixels.js'
import {iso,hash} from './world.js'
const dark='#2b2031',ink='#4a2630',wood='#723638',bark='#9a4b32',honey='#e18c44',sand='#ffd281',milk='#fff3bf'
export const timber={dark,ink,wood,bark,honey,sand,milk}
export const tiles=[
 ['#571f36','#882a38','#b7373b','#dc5138','#f47742','#ffac5d'],
 ['#143249','#1c4751','#196467','#258077','#51b283','#a4d78a'],
 ['#28274d','#353068','#454589','#5658af','#7886da','#bdb9fa']
]
export function flowers(g,x,y,n=6){
 const {box,ellipse}=g
 for(let i=0;i<n;i++){
  const a=x+i*3,b=y-((i*5)%3)
  ellipse(a,b,3,3,'#294635');ellipse(a,b-1,2,2,i%2?'#709536':'#47853b')
  box(a-1,b-3,2,2,'#afd747')
  if(i%3!==1){box(a+1,b-3,3,3,i%2?'#ff6455':'#fffbe2');box(a+2,b-2,1,1,'#ffad22')}
 }
}
function chimney(g,x,y){
 const {box}=g
 box(x,y,12,25,dark);box(x+1,y+1,10,23,'#78464b')
 for(let j=0;j<6;j++){
  box(x+2,y+2+j*4,7,3,j%2?'#bd6641':'#cb7950');box(x+3+j%2*3,y+2+j*4,1,3,wood)
 }
 box(x-2,y,16,6,dark);box(x-1,y+1,14,3,'#b06c56');box(x,y+1,10,1,'#ffb277')
 box(x+2,y+2,8,1,ink)
}
function windowPane(g,x,y,night,flowersToo=true){
 const {box}=g
 box(x-9,y-10,18,21,wood);box(x-8,y-9,16,19,sand);box(x-7,y-8,14,17,dark)
 for(let i of [-6,1])for(let j of [-7,1]){
  box(x+i,y+j,5,6,night?'#ffa82d':'#4d889d')
  box(x+i,y+j+2,5,4,night?'#ffe778':'#99ced3')
  box(x+i+1,y+j+3,2,2,night?'#fff9bb':'#e9ffdf')
 }
 box(x-11,y+8,22,4,dark);box(x-10,y+8,20,2,honey)
 if(flowersToo){flowers(g,x-8,y+7);box(x-9,y+8,19,4,wood);box(x-9,y+8,18,2,'#c06b30')}
}
function gable(g,x,y,R,night,w=19){
 const {poly,box,line,ellipse}=g
 poly([x-w,y,x,y-w,x+w,y,x+w-4,y+12,x-w+4,y+12],wood,dark)
 for(let i=0;i<6;i++)box(x-w+5,y-4+i*3,w*2-9,2,i%2?honey:'#c46a37')
 for(let d of [-1,1]){
  line(x,y-w,x+d*w,y,dark,5);line(x,y-w+1,x+d*w,y+1,R[3],3)
  line(x,y-w,x+d*w,y,R[5],1);line(x,y-w+5,x+d*(w-3),y+2,ink,2)
 }
 ellipse(x,y,8,8,ink);ellipse(x,y,7,7,sand);ellipse(x,y,6,6,dark)
 ellipse(x,y,5,5,night?'#ffdb53':'#609aa2');box(x-1,y-5,2,11,wood);box(x-5,y,11,1,wood)
 box(x-3,y-3,2,2,milk)
}
function doorstep(g,x,y,roof,night){
 const {box,ellipse,line,poly}=g
 box(x-13,y-28,26,30,ink);box(x-11,y-27,22,27,'#f6b258')
 box(x-9,y-26,18,27,dark);box(x-8,y-25,16,25,'#14545d')
 for(let i=-7;i<8;i+=4){box(x+i,y-23,3,22,'#29847b');box(x+i,y-12,1,11,'#5fa880')}
 box(x-6,y-23,12,10,dark)
 for(let a of [-5,1])for(let b of [-22,-18])box(x+a,y+b,4,3,night?'#ffdb62':'#ade2d5')
 box(x+4,y-10,4,4,dark);box(x+4,y-10,3,3,'#ffa541');box(x+4,y-10,2,1,milk)
 box(x-16,y-30,32,4,ink);box(x-15,y-30,30,2,sand)
 for(let i=0;i<3;i++){
  box(x-13-i*2,y+i*3,26+i*4,4,ink);box(x-12-i*2,y+i*3,24+i*4,2,i%2?honey:'#e8a055')
  box(x-10,y+i*3,6,1,sand)
 }
 line(x+13,y-24,x+17,y-24,dark,2);box(x+16,y-23,1,4,ink)
 box(x+13,y-20,7,10,dark);box(x+14,y-19,5,7,'#fd8d2c');box(x+15,y-18,3,5,'#fff373')
 poly([x+12,y-20,x+16,y-23,x+20,y-20],roof[0],dark)
 ellipse(x-1,y-30,3,3,'#ffb037');box(x-2,y-32,2,2,milk)
}
export function shingleRow({box},left,right,v,i,R,snow){
  box(left,v,right-left+1,7,R[0])
  for(let a=left;a<=right;){
   const w=Math.min(a===left&&i%2?5:10,right-a+1)
   const tone=hash(a,i,42)
   box(a,v,w-1,5,R[tone<.2?2:tone>.62?4:3]);box(a,v,w-1,1,R[4])
   if(w>3){box(a+1,v+1,Math.min(w-2,5),1,tone>.3?R[5]:R[4]);box(a+1,v+5,w-3,1,R[1])}
   if(snow&&i%3===0)box(a,v,w,2,'#fff9e2')
   a+=w
  }
}
function cottage(g,R,large,night,snow){
 const {box,line,poly,ellipse}=g
 box(-40,-40,81,49,dark);box(-38,-38,77,45,'#c77c47')
 for(let i=0;i<11;i++){
  box(-37,-37+4*i,75,3,i%2?'#eda856':'#f4b863')
  box(-35+i*13%53,-36+i*4,8,1,'#ffd583')
 }
 box(-39,2,79,7,ink)
 for(let i=0;i<10;i++){box(-38+i*8,3,7,4,i%2?'#90736a':'#a98668');box(-38+i*8,3,6,1,'#d9ae7b')}
 for(let x of [-38,-16,14,36]){
  box(x-1,-37,5,41,ink);box(x,-37,3,39,bark);box(x,-37,1,38,honey)
 }
 for(const x of [-27,27]){windowPane(g,x,-13,night);line(x-7,-28,x+6,-28,ink,3)}
 box(-42,-37,85,11,'#542734aa')
 chimney(g,24,-78-(large?8:0))
 const y=large?-75:-67,rows=large?8:6
 poly([-47,-32,-36,y,36,y,47,-32],R[1],dark)
 for(let i=0;i<rows;i++){
  const v=y+i*6,u=35+Math.floor((i+1)*11/rows)
  shingleRow(g,-u,u,v,i,R,snow)
 }
 for(let i of [-1,1]){line(35*i,y-2,46*i,-32,ink,3);line(35*i,y-2,46*i,-32,R[5],1)}
 box(-38,y-3,77,6,R[0]);box(-38,y-2,76,3,R[4]);box(-37,y-2,74,1,snow?'#eff7fa':R[5])
 box(-47,-32,95,4,ink);box(-46,-32,93,2,R[2])
 if(large){
  for(let x of [-26,26]){gable(g,x,-52,R,night,12);box(x-11,-40,23,3,R[1])}
 }
 gable(g,-1,-42,R,night,20)
 doorstep(g,0,3,R,night)
 for(const x of [-39,34]){box(x,1,7,8,wood);box(x+1,3,5,4,honey);flowers(g,x-1,1,3)}
 for(let i=0;i<4;i++)ellipse(-40+i%2*2,-30+i*3,2,3,i%2?'#428143':'#80ad42')
}
function angled(g,R,large,night,snow){
 const {poly,line,box}=g
 // Facets are parallel to the two isometric terrain axes. Door at (0,+.5).
 const e=large?-46:-36
 poly([-47,-18,24,18,72,-6,72,e-6,24,e+18,-47,e-18],'#9e4935',ink)
 poly([-47,-18,24,18,24,e+18,-47,e-18],'#e2994c',ink)
 for(let j=4;j< -e;j+=4){
  line(-46,-18-j,23,17-j,honey,2);line(25,17-j,70,-6-j,'#bf6539',2)
 }
 for(let j of [0,4]){line(-47,-19-j,24,17-j,'#594759',3);line(24,17-j,70,-6-j,'#76616a',3)}
 for(const [x,y] of [[-47,-18],[23,17],[69,-6],[0,5]]){box(x,y+e,4,-e,ink);box(x+1,y+e,1,-e,bark)}
 windowPane(g,-34,-29,night);windowPane(g,11,-8,night);windowPane(g,46,-14,night)
 chimney(g,42,e-52)
 poly([24,e+18,48,e-21,72,e-6],bark,ink)
 poly([24,e+18,48,e-21,-24,e-57,-50,e-18],R[1],dark)
 for(let i=0;i<7;i++){
  const x=-24-i*4,y=e-57+i*6
  line(x,y,x+74,y+37,R[1],6)
  for(let k=0;k<9;k++){
   const a=x+8*k,b=y+4*k
   line(a,b,a+7,b+3,R[(i+k)%4===1?3:2],5);line(a,b,a+7,b+3,R[4],2)
   line(a,b,a+4,b+2,R[5])
  }
 }
 line(-25,e-58,49,e-21,dark,4);line(-25,e-58,49,e-21,snow?'#fcf7dc':R[5],2)
 line(48,e-21,73,e-5,dark,4);line(48,e-21,73,e-5,R[4],2)
 line(48,e-21,23,e+20,dark,5);line(48,e-21,23,e+20,R[4],3)
 line(-52,e-16,24,e+22,ink,4);line(-52,e-16,24,e+22,snow?'#fffbef':R[5],1)
 if(large)gable(g,12,e-17,R,night,11)
 gable(g,-13,-39,R,night,16);doorstep(g,-13,3,R,night)
 flowers(g,22,10,5)
}
export function lodgeArt(v,season){
 const c=surface(160,144),cx=80,cy=116
 const R=tiles[v%3],night=v>=6,large=v%6>=3
 ;(iso?angled:cottage)(paint(c,cx,cy),R,large,night,season===3)
 border(c,dark)
 const data=c.getImageData(0,0,160,144).data
 return {img:c.canvas,cx,cy,opaque:(x,y)=>x>=-cx&&x<cx&&y>=-cy&&y<28&&data[((Math.floor(y)+cy)*160+Math.floor(x)+cx)*4+3]>0}
}
export function iconHouse(g){
 const {box,poly,line}=g
 box(4,11,16,10,honey);box(5,13,14,5,sand)
 box(16,4,3,7,wood);box(15,3,5,2,'#cf6441')
 poly([2,12,11,3,21,12,18,13,11,7,4,13],'#cc3936',ink)
 line(3,11,11,3,'#ff9b51',2);line(12,4,20,12,'#f46a39')
 box(10,13,5,8,ink);box(11,14,3,7,'#257972');box(13,17,1,1,milk)
 for(let x of [5,16]){box(x,14,3,4,ink);box(x+1,15,2,2,milk)}
 box(8,20,8,2,wood)
}
