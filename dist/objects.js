import {lodgeArt} from './lodge-art.js'
import {device} from './farm-art.js'
import {settlement} from './settlement.js'
import {outdoorArt} from './frontier-art.js'
import {blaze} from './flames.js'
import {homeArt} from './field-art.js'
import {surface,paint,border,bark as B,dark,greens as G,pine as P,sage as S,ochre as O,slate as R,tan as T} from './pixels.js'
import {random,treeTypes,iso} from './world.js'

import {fieldArt} from './forest.js'
const cache=new Map()
function stone(d,r,x,y,w,h){
 const {poly,line,box,dot}=d
 const f=a=>a.map((q,i)=>i%2?y+q*h:x+q*w),j=r()*.4-.2
 poly(f([-1,-.18,-.82,-.61,-.35,-.94,.28,-1,.74,-.8,1,-.24,.7,0,-.22,.08,-.76,.02]),R[2],R[0])
 poly(f([-.93,-.22,-.72,-.6,-.35,-.92,.26,-.96,.7,-.77,j+.29,-.49,-.48,-.43]),R[4])
 poly(f([-.95,-.22,-.49,-.44,j+.27,-.48,.12,-.1,-.31,.01,-.75,-.04]),R[3])
 poly(f([.16,-.11,.3+j,-.48,.69,-.75,.87,-.27,.55,-.06]),R[1])
 line(x-w*.67,y-h*.67,x-w*.34,y-h*.9,R[6]);line(x-w*.3,y-h*.92,x+w*.16,y-h*.95,R[5])
 if(w>7){box(x-w*.52,y-h*.37,3,1,R[5]);dot(x-2,y-h*.16,R[2]);line(x+w*.25,y-h*.62,x+w*.07,y-h*.46,R[2])}
}
function tent({box,line,poly}){
 poly([-25,0,-11,-28,5,-36,24,-9,11,4,-8,10],T[1],dark)
 poly([-24,0,-11,-28,7,8,-7,10],T[4],B[1])
 poly([-20,1,-11,-22,-2,7],B[1]);poly([-17,1,-11,-20,-7,6],dark)
 poly([-11,-28,5,-36,24,-9,7,8],T[2],B[1])
 poly([-11,-28,4,-35,21,-10,5,3],T[3])
 for(let i=0;i<3;i++)line(-10+i*5,-27-i*2.5,6+i*5,3-i*4,T[4])
 line(-12,-28,6,-37,T[5]);line(-24,-1,-11,-27,T[6]);line(-11,-26,5,5,T[5])
 line(-13,-32,8,9,B[2],2);line(-13,-32,6,7,T[4]);line(-11,-30,-24,1,B[2])
 line(-10,-30,7,-38,B[1],2);line(-10,-31,8,-40,T[4])
 line(-8,-30,-1,-20,'#a33727',2);line(-2,-21,10,-26,'#c93b28',3)
 line(12,-27,5,-36,'#9a2d28',2)
 box(4,4,5,4,B[1]);box(4,3,5,1,B[5]);line(9,-14,25,0,T[5]);box(24,-2,2,4,B[1])
 box(-24,-4,2,6,B[1]);box(-24,-4,2,1,T[5])
}
function pot(d,v){
 const {line,box,ellipse,poly}=d
 for(let i of [-1,1]){
  line(i*7,-8,i*10,2,R[0],3);line(i*7,-7,i*10,1,R[3])
  line(-8,1+i*2,7,1-i*2,B[1],3);line(-8,1+i*2,7,1-i*2,B[4])
 }
 if(v>0&&v<4)for(let i=-1;i<=1;i++){
  let x=i*4
  ellipse(x,0,3,4,'#ef5028');ellipse(x-1,-1,2,v===i+2?6:3,'#ffb42e');box(x-1,-2,2,4,'#fff494')
 }
 cauldron(d,v)
}
export function cauldron({line,box,ellipse},v){
 for(let i of [-1,1]){
  ellipse(i*11,-14,4,3,R[0]);ellipse(i*11,-14,3,2,T[3]);ellipse(i*11,-14,2,1,R[1])
 }
 ellipse(0,-10,11,8,R[0]);ellipse(-1,-10,9,7,'#384357')
 ellipse(-3,-11,7,6,'#5d7383');ellipse(1,-10,6,6,'#3b475e')
 line(-10,-15,9,-15,R[1],2);box(-8,-10,2,4,'#9eb0b6');box(-7,-7,2,1,R[4])
 ellipse(0,-15,12,5,R[0]);ellipse(0,-16,11,4,'#b1bbba');ellipse(0,-16,10,3,R[1])
 if(v){
  ellipse(0,-16,9,3,v===4?'#ffb22d':'#c55c28')
  for(let i=0;i<5;i++){const x=i*3-6,y=-16+Math.sin(i*3+v)*1.5;box(x,y,2,2,[T[5],G[5],'#ff562a'][i%3])}
 }else{
  ellipse(0,-17,10,3,'#778b98');box(-7,-18,6,1,'#d3ddd6');box(-3,-21,7,4,R[0]);box(-2,-21,5,2,T[3])
 }
}
// Joiner's bench. A board clamped to the apron and the hanging square
// mirror the blue tool roll in the inventory icon.
function bench({box,line,poly,dot}){
 const steel='#b1d0ce',shade='#365067',blue='#367687'
 for(const [x,y] of [[-10,-4],[11,-4],[-13,3],[7,3]]){
  box(x,y-15,5,16,B[0]);box(x+1,y-13,3,13,B[2]);box(x+1,y-13,1,12,B[4])
  box(x+1,y-4,3,1,B[1])
 }
 box(-9,-5,17,3,B[1]);box(-9,-5,16,1,B[4]);box(-9,-4,11,1,B[2])
 poly([-15,-14,-10,-22,15,-22,15,-16,10,-9,-15,-9],B[1],B[0])
 box(-15,-14,26,5,B[2]);box(-15,-13,26,2,B[3])
 for(let i=0;i<3;i++){
  const x=-15+i*2,y=-15-i*3
  poly([x,y,x+2,y-3,x+26,y-3,x+24,y],T[3],B[1])
  box(x+1,y-1,24,1,B[5]);box(x+3,y-2,6,1,T[4])
 }
 box(-15,-15,25,1,'#ffe295');box(-11,-12,6,1,B[2])
 for(const i of [-13,8]){box(i,-13,2,2,B[1]);dot(i,-13,R[5])}
 // A mallet rests upright against a small wooden tool caddy.
 box(-11,-24,10,6,B[1]);box(-10,-23,8,4,B[4])
 line(-8,-21,-10,-29,B[0],3);line(-7,-22,-9,-29,T[3])
 box(-13,-31,9,5,B[0]);box(-12,-30,7,3,shade);box(-12,-30,5,1,steel)
 box(-12,-30,2,3,R[4]);box(-12,-30,2,1,R[6])
 line(-5,-22,-2,-28,R[1],2);line(-5,-22,-2,-28,steel);box(-2,-29,2,3,B[4])
 box(-12,-23,11,5,B[1]);box(-11,-22,9,3,B[3]);box(-11,-22,9,1,B[5]);dot(-10,-20,B[0])
 // A folded drawing with a narrow ivory edge and a metal square.
 poly([0,-14,3,-19,10,-19,7,-14],blue,shade);box(1,-18,7,2,'#66adab')
 box(-1,-15,9,8,shade);box(0,-15,7,7,blue);box(0,-15,7,1,'#a0e6c9')
 box(1,-13,1,5,steel);box(1,-13,4,1,steel);dot(4,-10,'#8ecabd')
 box(-12,-12,5,5,B[0]);box(-12,-12,4,4,R[2]);dot(-11,-11,R[5]);box(-14,-10,8,1,R[4])
}
function bed(d,r){
 const {box,line,poly}=d
 if(iso){
  poly([-19,0,-1,-10,19,0,0,10],B[2],B[0])
  for(let j=-2;j<3;j++)line(-10+j*4,4+j*2,9+j*4,-5+j*2,B[4],2)
  return
 }
 box(-13,-11,26,23,B[1]);box(-12,-10,24,20,B[2]);box(-12,9,24,2,B[4])
 for(let j=-8;j<10;j+=5){
  box(-11,j,22,2,B[3]);box(-11,j+2,22,1,B[1])
  for(let i=0;i<6;i++)box(r()*19-10,j-1,2,1,B[4])
 }
 for(let i of [-12,11])for(let j of [-11,8]){box(i,j,2,4,B[1]);box(i,j,2,2,T[4])}
}
export function vegetable(d,x,y,id,stage){
 const {ellipse,line,box,dot}=d
 if(!stage){box(x-1,y-1,3,2,B[0]);dot(x,y-1,T[4]);return}
 const tall=id==='tomato'||id==='corn',h=stage===1?3:tall?stage*5:stage*2
 line(x,y,x,y-h,G[0],2);line(x,y,x,y-h,G[4])
 for(let sign of [-1,1]){
  const a=x+sign*(stage+1),b=y-h+(sign===1?2:0)
  line(x,y-h*.38,a,b,G[0],2);ellipse(a,b,stage>1?3:2,2,G[1]);ellipse(a,b-1,stage>1?2:1,1,G[4]);dot(a-1,b-2,G[6])
 }
 if(stage<3)return
 if(id==='corn'){
  line(x,y-h,x-1,y-h-3,T[4],2);line(x-2,y-h+2,x+3,y-h-2,T[5])
  ellipse(x-2,y-7,3,5,G[1]);ellipse(x-2,y-8,2,4,'#eda023');box(x-3,y-11,2,5,'#ffe253');box(x-2,y-10,2,1,T[6])
 }else if(id==='tomato'){
  for(let i of [-1,1]){let a=x+i*3,b=y-8-i*2;ellipse(a,b,3,3,'#782b32');ellipse(a,b-1,2,2,'#f44525');dot(a-1,b-2,T[6]);box(a-1,b-4,3,1,G[2])}
 }else if(id==='pumpkin'){
  ellipse(x,y-1,6,4,B[1]);for(let j of [-3,3,0]){ellipse(x+j,y-2,2,4,'#df5822');ellipse(x+j,y-3,1,3,'#ff9a21');dot(x+j-1,y-5,'#ffd95b')}
  box(x,y-8,2,3,G[2])
 }else{
  ellipse(x,y-1,4,3,id==='veg'?B[2]:'#70506d');ellipse(x,y-1,3,2,id==='veg'?'#ff8027':'#fff3ce');box(x-2,y-3,3,1,id==='veg'?'#ffc04c':'#eca3c5')
 }
}
function draw(d,r,t,v,season){
 if(device(d,t,v)||settlement(d,t,v)||outdoorArt(d,t)||homeArt(d,t,v))return
 const {box,dot,line,ellipse,poly}=d
 switch(t){
 case 'pot':pot(d,v);break
 case 'bench':bench(d);break
 case 'shoot':
  ellipse(0,0,5,2,'#864639');box(-2,-1,4,1,'#af7e46')
  for(let i of [-1,0,1]){
   const h=4+v*2+i
   line(i,-1,i*4,-h,'#35562e',2);line(i,-2,i*4,-h,'#a1cd4d')
   if(v>0)box(i*4,-h,2,1,'#edee79')
  } break
 case 'fungus':
  box(-5,-6,11,7,B[1]);ellipse(0,-6,6,2,T[3]);box(-3,-4,1,3,B[4])
  for(let [x,y] of [[-3,-8],[3,-6],[0,-10]]){
   box(x,y,2,4,T[6]);ellipse(x,y,3,2,'#8a3529');ellipse(x,y-1,2,1,'#e66739');dot(x-1,y-1,'#fff1cd')
  }break
 case 'sapling':
  line(0,0,0,-7-v*4,B[2],2);line(0,0,0,-7-v*4,B[4])
  for(let i=0;i<3+v;i++){let x=(i%2?1:-1)*4,y=-5-i*(2+v)
   line(0,y+3,x,y,G[1]);ellipse(x,y,3+v,2+v,G[2]);ellipse(x-1,y-1,2+v,1+v,G[4]);box(x-2,y-2,2,1,G[6])}
  break
 case 'acorn':case 'cone':case 'wing':case 'catkin':
  ellipse(0,-3,3,3,T[2]);ellipse(-1,-4,2,2,T[4]);ellipse(0,-6,4,1,B[2]);line(0,-6,2,-9,B[3])
  ellipse(3,-8,2,1,t==='wing'?O[4]:G[4]);box(1,-9,3,1,T[6]);box(-2,-4,2,1,T[6])
  if(t==='cone')for(let j=0;j<3;j++)box(j%2-2,-5+j*2,4,1,B[2])
  break
 case 'charred':
  ellipse(0,0,8,3,'#392d35')
  poly([-6,0,-5,-8,-3,-6,-2,-11,1,-8,5,-10,6,0],'#322934')
  box(-5,-5,2,5,'#625360');box(1,-7,2,6,'#4c4355')
  line(-3,-6,-2,-9,'#a99b93');line(2,-7,5,-9,'#857983')
  box(-1,-3,1,2,'#ed692a');dot(4,0,'#efa24a');dot(-4,-1,'#aea295')
  break
 case 'fire':case 'campfire':case 'ashes':
  ellipse(0,0,11,5,B[0])
  // The fire and ash sprites share one stone rim, independent of the flame frame.
  const rim=random(10200)
  if(t!=='campfire')for(let j=0;j<10;j++){let a=j*.628;stone(d,rim,Math.cos(a)*10,Math.sin(a)*5,3,4)}
  for(let i of [-1,1]){line(-6,i*3,5,-i*4,B[1],3);line(-6,i*3,5,-i*4,B[4]);box(-6,i*3,2,2,T[4])}
  if(t==='fire'||t==='campfire')blaze(d,0,0,Math.floor(v/8)||3,v%8)
  else{ellipse(0,-2,6,2,'#453940');box(-4,-3,6,1,'#8c7c7a');dot(3,-2,'#b5a39a')}
  break
 case 'tent':tent(d);break
 case 'bed':case 'ripe':bed(d,r);break
 case 'lamp':
  box(-1,-24,3,25,B[1]);box(-1,-23,1,23,B[5]);box(-3,-24,12,2,B[3])
  line(5,-24,5,-19,B[0]);box(2,-19,7,9,T[1]);box(3,-18,5,6,T[4]);box(4,-17,3,4,T[6]);break
 }
}
export function sprite(t,v=0,season=0){
 const id=t+v+':'+season+':'+iso;if(cache.has(id))return cache.get(id)
 if(t==='lodge'){const o=lodgeArt(v,season);cache.set(id,o);return o}
 const wild=fieldArt(t,v,season)
 if(wild){cache.set(id,wild);return wild}
 const big=false,w=60,h=62
 const c=surface(w,h),cx=w/2,cy=h-13
 draw(paint(c,cx,cy),random(100*t.charCodeAt(0)+v),t,v,season)
 border(c,big?'#192937':['flower','grass','reed','berry','bush'].includes(t)?'#30462f':dark)
 const data=c.getImageData(0,0,w,h).data
 const o={img:c.canvas,cx,cy,opaque:(x,y)=>x>=-cx&&x<cx&&y>=-cy&&y<h-cy&&data[((Math.floor(y)+cy)*w+Math.floor(x)+cx)*4+3]>0}
 cache.set(id,o);return o
}
