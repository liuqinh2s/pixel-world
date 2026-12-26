import {random,clamp} from './world.js'
import {paint,surface} from './pixels.js'
const colors=s=>s.split(' ').map(k=>'#'+k)
const spring=colors('132e38 123e41 185441 22684b 338246 569f46 86bb42 b6d74d e5ee7a fffab4')
const fern=colors('132438 183741 145245 1e6550 228149 379347 5baf48 91c84b bbd95b f5ef85')
const summer=colors('112939 0d3e42 12534e 176854 258554 3c9854 60ba50 99d753 d4ed70 fff4a8')
const scarlet=colors('402237 631f3d 8d2f39 af3630 d94827 f26125 ff8530 ffa439 ffcc51 fff299')
const birch=colors('1f3444 264744 3d6443 547840 69953f 94b344 bcd543 dcea66 f4f78e fffcc7')
const autumn=colors('522233 6f3230 8f3e26 ab5724 cd6c1f e89128 f6b52b ffd54b ffec78 fff9ad')
const plum=colors('3f233c 612b49 833558 a44b67 cf5e72 e78282 f99f92 ffbba9 ffdaca fff3c7')
const pine=colors('142638 153342 17444a 195553 22675b 277f61 419766 5bb56b 8acd71 c7e474')
const snow=colors('182838 1f384b 305571 46718a 6c91a7 80aebe 9bcad4 c5e4e5 e0f2ef fffff5')
const bark=colors('271c30 3d2431 572e33 783e36 925232 b26433 d18440 f1a652 ffd06e fff0b7')
const white=colors('352336 50343b 6a4540 8c5b4d b87e63 d29875 eaba88 ffd496 ffecc6 fffbe9')
function limb(g,a,b,r,p){
 const [x,y]=a,[u,v]=b
 for(let i=0;i<4;i++){
  const d=i===0?r+2:i===1?r:i===2?r*.62:1
  g.line(x-r/2+(i===0?-1:0),y-r/2,u-r/2+(i===0?-1:0),v-r/2,p[[0,2,4,6][i]],d)
 }
}
function wood(g,r,h,type,flip){
 const p=type==='birch'?white:bark,{line,poly,box,dot,ellipse}=g
 const b=type==='birch'||type==='pine'?3:5,a=flip*3
 for(let i of [-1,1])for(let j=0;j<3;j++){
  const x=i*(b+j*3),y=j===2?-2:j===1?2:0
  limb(g,[i*2,-8],[x,y],4-j,p)
 }
 poly([-b-2,0,-b,-6,-b,-13,a-b,-24,-2,-h,a+b,-h,a+b,-21,b,-9,b,-3,b+3,1,1,2],p[2],p[0])
 poly([-b-2,0,1,-5,1,-11,a+2,-24,a,-h,a-b+1,-23,-b+1,-11],p[4])
 for(let i=-b;i<=b;i++){
  const y=-4-r()*5,l=-10-r()*9,j=i<0?5:3
  line(i,y,i+a*.45,l,p[j+(i%2===0?1:-1)])
  if(i===-b+1||i===1)line(i,y+1,i+a*.5,l-2,p[7])
 }
 if(type==='birch'){
  box(-2,-15,4,10,white[7])
  for(let i=4;i<24;i+=4)box(r()*5-3,-i,2+r()*2,1,p[1])
 }else{
  ellipse(-1,-11,2,3,p[2]);box(-2,-12,1,4,p[6]);box(-1,-12,1,2,p[0])
 }
 for(let i=0;i<11;i++){
  const x=r()*18-9,y=3-r()*4
  line(x,y,x+r()*4-2,y-2-r()*2,'#265941',2)
  box(x,y-2,2,1,'#81b13a')
 }
 if(r()<.66){box(b,-6,4,2,'#eb6833');box(b,-6,3,1,'#ffd484');box(b,-9,2,1,'#ffa444')}
}
// A crown is a canopy of stepped leaf masses. Each mass has its own light plane.
function mass(g,r,x,y,w,h,p,light,hang){
 const {ellipse,box,line,dot}=g
 const n=Math.max(0,Math.min(6,light))
 const col=i=>p[clamp(i,0,9)]
 ellipse(x,y,w-1,h-1,col(n-1))
 for(let j=0;j<17;j++){
  const a=j*2.4,u=Math.cos(a)*.84,v=Math.sin(a)*.78
  const size=2+r()*3
  ellipse(x+u*w,y+v*h,size,size*.85,col(n-1+(v+u*.42<0?1:0)))
 }
 for(let j=0;j<38;j++){
  let a=j*2.4,l=Math.sqrt(r())*.96,u=Math.cos(a)*l,v=Math.sin(a)*l
  const dx=x+w*u,dy=y+h*v,level=n+Math.floor(1.3-v*1.1-u*.8+r()*.76)
  let size=1+r()*3.2
  ellipse(dx,dy,size,size*.69,col(level-1))
  box(dx-size,dy-1,size+1,1,col(level));box(dx-1,dy-2,2,1,col(level))
  if(j%3===1){box(dx+1,dy+1,2,2,col(level-2));dot(dx+3,dy,col(level+1))}
 }
 if(hang)for(let j=0;j<3;j++){
  let x0=x+(r()-.5)*w*1.56,y0=y+h*.65,l=2+r()*7
  line(x0,y0,x0,y0+l,col(n))
  for(let i=0;i<l;i+=3){box(x0-1,y0+i,2,2,col(n+1));dot(x0+1,y0+i+1,col(n+2))}
 }
 for(let j=0;j<7;j++){
  const u=r()*1.54-.87,v=-.8+r()*.6
  if(u*u+v*v>1)continue
  box(x+u*w,y+v*h,3,1,col(n+3));dot(x+u*w+1,y+v*h-1,col(n+4))
 }
}
export function woodland(g,r,t,v,season){
 const snowing=season===3,slim=t==='birch',fir=t==='pine',flip=v%2?1:-1
 let p=fir?pine:snowing?snow:season===2?(t==='maple'?scarlet:autumn):t==='maple'?season===0&&v%3===1?plum:scarlet:slim?birch:season===1?summer:v%3?spring:fern
 const h=(fir?70:slim?53:45)+Math.round(r()*9)+v%4*2
 wood(g,r,h*.62,t,flip)
 const {line,poly,box,dot}=g
 if(fir){
  // Each bough starts on the trunk and fans into tapered outer needles.
  for(let j=0;j<8;j++){
   const y=-14-j*(h-30)/7,w=24-j*2.73
   for(let i of [-1,1]){
    const z=y+r()*4-2,x=i*w*(.89+r()*.22),top=y-22+j
    poly([0,top,x*.63,z-9,x*.79,z-5,x,z,x*.66,z-1,x*.69,z+3,x*.28,z,0,z+4],p[1],p[0])
    for(let l=0;l<5;l++){
     let a=top+3+l*2,bx=x*(1-l*.13),by=z+r()*5-l*.2
     let val=(i===-1?3:1)+Math.round(j*.4)+Math.floor(r()*2)
     poly([0,a,bx*.66,by-7,bx,by,bx*.51,by-3,bx*.6,by,0,by-4],p[val])
     for(let m=0;m<12;m++){
      const s=r(),u=bx*s,b=a+(by-a)*s+r()*4-2
      let col=snowing&&m%3?snow[6+(m%4)]:p[clamp(val+(m%3),0,9)]
      line(u,b,u+i*2,b+2,col,m%3===0?2:1)
     }
    }
   }
  }
  line(0,-h+3,0,-h-1,snowing?snow[9]:p[8]);return
 }
 const scale=slim?.75:.86+r()*.18
 // Side limbs fork at different heights, with a short spur on the shaded side.
 const timber=slim?white:bark
 for(let i of [-1,1]){
  const major=i===flip,branch=-(major?12:17)-r()*7
  let x=i*(6+r()*6)*scale,y=branch-4-r()*4
  limb(g,[flip*2,branch],[x,y],major?4:3,timber)
  limb(g,[x,y],[x+i*(major?9:4),y-13-r()*5],major?3:2,timber)
  line(x,y,x+i*5,y-1,timber[2],2);line(x+i*5,y-1,x+i*7,y-5,timber[1])
  if(major&&v%3!==1){
   const end=y+(v%2?1:3)
   mass(g,r,x+i*5,end,slim?5:7,4,p,2,false)
   for(let j=0;j<4;j++)box(x+i*6+r()*6-3,end-4-r()*2,2,1,p[6])
  }
 }
 const crown=slim?
 [[-11,11,7,10,1],[12,9,8,11,1],[2,13,10,12,2],[6,-3,11,13,3],[-8,-3,9,11,4],[-1,-13,8,12,5]]:
 [[-19,11,10,9,1],[14,12,13,10,1],[1,13,12,10,1],[21,3,12,10,2],[-22,0,12,11,3],[4,6,15,11,2],[-9,4,12,10,3],[14,-9,13,10,3],[-10,-12,14,11,4],[-2,-6,12,9,4],[3,-16,11,9,5]]
 for(const [u,v,w,z,l] of crown){
  let dx=(u*flip+r()*7-3)*scale,dy=v-h+r()*8-4+u*flip*.14
  mass(g,r,dx,dy,w*scale,z,p,l+(dx< -10?1:0),v>5)
  if(!snowing&&season===0&&p===plum)for(let a=0;a<3;a++){
   let x=dx+(r()-.5)*w*1.4,y=dy+(r()-.5)*z
   box(x-1,y,3,1,'#fff0cc');box(x,y-1,1,3,'#fff1d9');dot(x,y,'#ffb64a')
  }
 }
}
const scatterCache=new Map()
export function shrub(g,x,y,variant,season,grass,rich){
 const id=[variant,season,grass,rich].join('.')
 let can=scatterCache.get(id)
 if(!can){
  const c=surface(29,24),d=paint(c,14,20),r=random(variant*57+111)
  const p=season===3?snow:season===2?autumn:grass?birch:fern
  if(rich&&!grass)mass(d,r,0,-4,8,4,p,2,false)
  for(let i=0;i<(grass?12:7);i++){
   let a=r()*18-9,b=r()*4-2,h=r()*6+3
   if(!grass){a*=.78;h+=2}
   let q=a*.6+r()*4-2
   d.line(a,b,a+q*.45,b-h*.68,p[2],2)
   d.line(a+q*.45,b-h*.68,a+q,b-h,p[4],2)
   d.line(a,b-1,a+q,b-h,p[6])
   d.dot(a+q,b-h,p[8])
   if(rich&&i%4===0&&season!==3){
    d.box(a+q-1,b-h-1,3,2,variant%2?'#fff6c3':'#ff9057');d.dot(a+q,b-h-2,'#fffdb1')
   }
  }
  can=c.canvas;scatterCache.set(id,can)
 }
 g.c.drawImage(can,x-14,y-20)
}
