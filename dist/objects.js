import {surface,paint,border,bark as B,dark,greens as G,pine as P,sage as S,ochre as O,slate as R,tan as T} from './pixels.js'
import {random,treeTypes} from './world.js'

const cache=new Map()
function leaves(d,r,x,y,w,h,p,l=0){
 const {box,ellipse,dot}=d
 ellipse(x,y,w-1,h-1,p[l])
 const size=Math.max(3,w*.36)
 for(let i=0;i<13;i++){
  let a=i*2.4,u=Math.cos(a)*w*.76,v=Math.sin(a)*h*.72,rad=size*(.65+r()*.62)
  ellipse(x+u,y+v,rad,rad*.78,p[l+(v+u*.38<0?1:0)])
 }
 for(let i=0;i<2*w;i++){
  let u=r()*1.8-.9,v=r()*1.6-.8
  if(u*u+v*v>.77)continue
  let b=Math.max(1,Math.min(3,Math.round(1.55-v-u*.66+r()*.9)))
  ellipse(x+u*w,y+v*h-1,1.3+r()*size,1.3+r()*size*.6,p[l+b])
 }
 for(let i=0;i<w*3.7;i++){
  let u=r()*2-1,v=r()*2-1
  if(u*u+v*v>1.12)continue
  let a=x+u*w,b=y+v*h-1
  const n=Math.min(6,Math.max(1,Math.round(2.8+l-v*1.65-u*.94+(r()-.5)*2.3)))
  box(a-1,b,2+r()*2,1,p[n]);box(a,b-1,1+r(),1,p[n])
  if(r()<.3){dot(a+2,b-2,p[n]);dot(a-1,b+1,p[n-1])}
 }
}
function trunk(d,h,a,birch){
 const {box,poly,line,dot}=d,p=birch?['#463642','#705452','#ad8d79','#dec8a0','#fff3c4','#fffae3']:B
 poly([-a,-h,a-1,-h,a,-6,a+4,0,a+1,-1,0,1,-a,0,-a-4,1,-a,-6],p[2],p[0])
 poly([-a+1,-h,-1,-h,-2,-6,-a-2,0,-a,-8],p[4])
 line(-a+2,-9,-2,-3,p[3]);line(0,-h,0,-6,p[1]);line(1,-8,a+2,-1,p[1])
 line(-2,-5,-4,0,p[5]);box(-1,-6,1,5,p[3]);line(1,-4,2,0,p[1])
 for(let s of [-1,1]){
  line(0,-13,s*8,-21,p[1],2);line(0,-15,s*8,-22,p[3]);line(s*8,-21,s*11,-28,p[2],2)
 }
 if(birch)for(let j=3;j<h;j+=4)box(-2+j%3,-j,j%2+2,1,p[1])
 else{line(-2,-11,-2,-7,p[2]);dot(-2,-12,p[5]);box(2,-11,1,3,p[3])}
}
function broadleaf(d,r,type,v){
 const birch=type==='birch',p=type==='maple'?O:birch?S:G,h=(birch?42:38)+v*3
 trunk(d,h,birch?2:4,birch)
 const crown=birch?[[0,-4,10,10],[8,11,8,8],[-7,12,7,7],[1,9,8,8],[-5,2,7,8],[4,-4,8,9],[-2,-12,7,8]]:
 [[-12,11,10,9],[12,11,10,9],[1,8,12,10],[-9,5,13,11],[15,2,10,10],[8,-6,13,11],[-6,-9,12,10],[-16,1,9,8],[3,4,11,9],[-4,-5,10,9]]
 for(let i=0;i<crown.length;i++){
  let [x,y,w,a]=crown[i]
  leaves(d,r,x+(r()-.5)*4,y-h+(r()-.5)*5,w+r()*1.2,a,p,i>crown.length-4?1:0)
 }
 if(!birch)for(let i=0;i<34;i++){
  const x=r()*46-23,y=r()*32-17-h
  if(x*x/640+(y+h)**2/380>1)continue
  d.box(x,y,2,1,p[6]);d.dot(x-1,y+1,p[5])
 }
}
function conifer(d,r,v){
 const {line,poly,box}=d,h=62+v*6
 trunk(d,27,3,false)
 for(let level=0;level<6;level++){
  let w=20-level*2.7,y=-13-level*(h-25)/5
  poly([0,y-22+level,-w*.58,y-11,-w*.68,y-7,-w,y-3,-w*.65,y-4,-w*.84,y,-w*.31,y-3,-w*.34,y,-1,y+2,4,y-1,w*.6,y+1,w*.53,y-4,w,y-2,w*.64,y-8,w*.77,y-8],P[1],P[0])
  for(let i=0;i<10;i++){
   let u=i/9*2-1,x=u*w*.92,b=y-3-Math.abs(u)*2+r()*3
   let l=1+(u<.4?1:0)+(level>=4?1:0)
   poly([u*w*.46,y-15,x-w*.2,b-2,x,b,x+w*.13,b-4],P[l])
   for(let t=0;t<6;t++){
    let v=r()*.84,q=x*(1-v*.6),j=b-v*13
    line(q,j,q+u*3-1,j+2,P[Math.min(6,l+(r()<.5?0:1)+(u<0?1:0))],r()<.35?2:1)
   }
  }
  line(-1,y-18,-w*.63,y-8,P[level>2?5:4]);box(-w*.5,y-7,3,1,P[4])
 }
 line(0,-h+10,0,-h,P[4]);box(-1,-h+3,1,4,P[6])
}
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
function tuft(d,r,h,reed){
 for(let i=0;i<12;i++){
  const u=(r()-.5)*15,b=-r()*2,q=(.38+r()*.66)*h,p=i%2?S:T,k=i<5?0:1
  d.line(u*.38,b,u,b-q,p[k+1],2);d.line(u*.38,b-1,u,b-q,p[3+k]);d.line(u,b-q,u*1.44,b-q-2,p[5])
 }
 if(reed)for(let j=-1;j<=1;j++){
  d.line(j*3,0,j*5,-17+j*2,S[2]);d.box(j*5-1,-22+j*2,3,6,B[2]);d.box(j*5-1,-21+j*2,1,4,T[3])
 }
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
function draw(d,r,t,v){
 const {box,dot,line,ellipse,poly}=d
 switch(t){
 case 'oak':case 'birch':case 'maple':broadleaf(d,r,t,v);break
 case 'pine':conifer(d,r,v);break
 case 'rock':stone(d,r,1,-1,11+v,13+v*2);stone(d,r,-8,1,5,6);stone(d,r,9,1,4,4);break
 case 'stone':stone(d,r,-2,0,5,5);stone(d,r,4,1,2,3);break
 case 'twig':
  for(let j=-1;j<2;j++){let a=2*j;line(-8+a,0,5+a,-6,B[1],3);line(-8+a,0,5+a,-6,B[4]);box(-8+a,1,2,2,T[4])}
  line(0,-4,1,-8,B[2],2);dot(1,-8,T[5]);break
 case 'stump':
  box(-5,-6,11,7,B[2]);for(let a of [-4,-2,1,3])box(a,-4,1,5,a<0?B[4]:B[1])
  ellipse(0,-6,5,2,B[5]);ellipse(0,-6,3,1,B[3]);box(-1,-6,2,1,T[5]);break
 case 'berry':case 'bush':
  line(0,0,-6,-8,B[1],2);line(0,0,4,-9,B[2],2)
  leaves(d,r,0,-7,11,6,P);leaves(d,r,-2,-10,8,5,G)
  if(t==='berry')for(let [a,b] of [[-8,-9],[-4,-13],[0,-10],[5,-12],[7,-6],[-4,-6],[3,-5]]){
   ellipse(a,b,2,2,'#78243a');box(a-1,b-1,3,3,'#e2353e');box(a,b-2,1,2,'#fe6a42');dot(a-1,b-1,'#ffdb91')
  }break
 case 'grass':case 'reed':tuft(d,r,t==='reed'?18:11,t==='reed');break
 case 'mush':
  for(let [a,b,w] of [[-3,0,5],[4,1,3]]){
   box(a-1,b-5,3,6,T[5]);box(a+1,b-4,1,5,T[3]);ellipse(a,b-w-1,w,w*.8,'#992a32')
   ellipse(a-1,b-w-2,w-1,w*.62,'#e7402d');box(a-3,b-w-3,2,2,'#fff2bb');dot(a+1,b-w-2,T[6])
  }break
 case 'flower':
  for(let [a,b] of [[-4,-6],[1,-10],[4,-5]]){
   line(a*.7,0,a,b,G[1]);line(0,-1,a*1.7,-4,G[3],2)
   box(a-3,b-1,7,3,'#fff6cf');box(a-1,b-3,3,7,'#fffdf4');box(a-1,b-1,3,3,'#ffb12b');dot(a,b,'#f66c27')
  }break
 case 'fire':case 'ashes':
  ellipse(0,0,11,5,B[0])
  for(let j=0;j<10;j++){let a=j*.628;stone(d,r,Math.cos(a)*10,Math.sin(a)*5,3,4)}
  for(let i of [-1,1]){line(-6,i*3,5,-i*4,B[1],3);line(-6,i*3,5,-i*4,B[4]);box(-6,i*3,2,2,T[4])}
  if(t==='fire'){
   for(let i=0;i<5;i++){
    const a=i*2-5,h=6+Math.floor(r()*8)+(i===2?6:0)
    poly([a-3,-2,a-1,-h*.63,a+v-1,-h,a+3,-h*.35,a+3,-2],i%2?'#ff7b19':'#ff5125')
   }
   ellipse(0,-4,5,4,'#ffaf25');poly([-5,-3,-2,-11,0,-8,3,-13,4,-2],'#ffe445');ellipse(0,-4,3,3,'#fff4a6')
  }break
 case 'tent':tent(d);break
 case 'bed':case 'ripe':
  poly([-19,0,-1,-10,19,0,0,10],B[2],B[0])
  for(let j=-2;j<3;j++){
   line(-10+j*4,4+j*2,9+j*4,-5+j*2,B[4],2)
   for(let a=-1;a<=1;a++){let x=j*4+a*4,y=j*2-a*2;line(x,y,x-2,y-4,G[4],2);line(x,y,x+2,y-3,G[3]);if(t==='ripe')box(x,y-2,2,3,'#ff9c2f')}
  }break
 case 'lamp':
  box(-1,-24,3,25,B[1]);box(-1,-23,1,23,B[5]);box(-3,-24,12,2,B[3])
  line(5,-24,5,-19,B[0]);box(2,-19,7,9,T[1]);box(3,-18,5,6,T[4]);box(4,-17,3,4,T[6]);break
 }
}
export function sprite(t,v=0){
 const id=t+v;if(cache.has(id))return cache.get(id)
 const big=treeTypes.includes(t),w=big?72:60,h=big?98:62
 const c=surface(w,h),cx=w/2,cy=h-13
 draw(paint(c,cx,cy),random(100*t.charCodeAt(0)+v),t,v)
 border(c,big?'#1b3532':['flower','grass','reed','berry','bush'].includes(t)?'#30462f':dark)
 const data=c.getImageData(0,0,w,h).data
 const o={img:c.canvas,cx,cy,opaque:(x,y)=>x>=-cx&&x<cx&&y>=-cy&&y<h-cy&&data[((Math.floor(y)+cy)*w+Math.floor(x)+cx)*4+3]>0}
 cache.set(id,o);return o
}
