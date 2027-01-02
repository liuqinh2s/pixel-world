import {guardBee} from './meadow-fauna.js'
import {dark as k,bark as b,slate as s,tan as y} from './pixels.js'
import {vein} from './materials.js'
import {clamp} from './world.js'
import {hero} from './actors.js'
const w='#fff6db',aqua='#86eee5',teal='#167089',blue='#393f67',red='#d14c34'
const sparrow=['.....kkkk...','....kwwyyk..','...kbaywkkk.','..kkkaaakkoy','kkbbooocck..','.kbaoocwwk..','..kkbbcck...','....kkkk....']
const plumage={k,b:b[1],a:b[4],w,y:y[4],c:y[5],o:b[3]}
export function outdoorArt(g,id){
 const {line,box,ellipse,poly,dot,grid}=g
 switch(id){
 case 'sprinkler':
  for(const i of [-8,5]){box(i,-5,5,8,b[1]);box(i+1,-4,2,6,b[4])}
  ellipse(0,-4,12,4,blue);box(-11,-15,23,12,teal);box(-9,-14,5,12,'#41b5b0')
  for(const v of [-16,-6]){box(-12,v,25,3,b[2]);box(-12,v,21,1,y[4]);box(-8,v,3,1,w)}
  ellipse(0,-17,12,4,s[1]);ellipse(-1,-18,10,3,s[4]);ellipse(0,-19,7,2,blue)
  box(-4,-26,8,7,teal);box(-3,-25,3,6,aqua)
  poly([-4,-24,-7,-29,8,-34,11,-25,1,-22],blue,k)
  line(-5,-28,7,-32,s[4],2);ellipse(10,-30,4,6,teal);ellipse(10,-30,3,5,aqua);ellipse(11,-30,2,4,blue);box(9,-33,2,1,w)
  ellipse(1,-10,5,5,blue);ellipse(1,-10,4,4,w);line(1,-10,3,-12,red);dot(1,-10,k)
  break
 case 'lab':
  for(const i of [-12,9]){box(i,-16,5,20,b[1]);box(i,-14,3,15,b[3]);box(i,-7,4,2,y[3])}
  box(-12,-12,24,9,blue);box(-8,-10,16,6,b[3]);box(-7,-9,13,3,b[2]);box(-3,-9,5,2,y[4])
  box(-15,-17,31,4,b[1]);box(-14,-17,28,2,y[2]);box(-14,-17,18,1,y[5])
  poly([-15,-18,-7,-23,12,-23,15,-18],b[4],b[1])
  box(-10,-29,5,11,teal);box(-9,-28,2,10,aqua);box(-11,-30,7,3,y[3])
  line(-9,-31,0,-36,b[2],2);line(-8,-31,1,-36,y[4])
  ellipse(3,-28,8,8,b[0]);ellipse(3,-28,7,7,y[3]);ellipse(3,-28,5,5,blue);ellipse(2,-29,4,4,teal);line(1,-31,4,-28,aqua,2);box(1,-31,2,1,w)
  box(7,-23,6,6,s[2]);box(8,-22,4,3,red)
  break
 case 'trap':
  for(const i of [-9,8]){box(i,-22,3,24,b[1]);box(i,-22,1,22,y[3]);ellipse(i+1,-22,2,2,y[4])}
  for(let i=0;i<5;i++){
   line(-8,-21+i*3,0,-16+i*3,'#f2d594');line(0,-16+i*3,8,-21+i*3,'#f2d594')
   line(-6+i*3,-19,-4+i*2,-6,b[3])
  }
  poly([-8,-23,7,-26,7,-21,0,-22,-4,-20],red,b[1]);line(-6,-23,6,-25,y[4])
  ellipse(0,-4,7,4,b[1]);ellipse(0,-5,7,2,y[3]);ellipse(0,-5,5,1,b[2])
  break
 case 'cage':
  for(const i of [-9,6]){box(i,-9,4,12,b[1]);box(i,-8,2,10,b[3])}
  box(-10,-12,21,10,teal);box(-9,-8,19,1,aqua)
  ellipse(0,-12,12,5,b[1]);ellipse(0,-13,12,4,y[3]);ellipse(0,-13,10,3,teal);ellipse(0,-13,9,2,aqua)
  for(let i=-6;i<=7;i+=3){line(i-1,-14,i+2,-12,w);dot(i,-13,b[2])}
  box(6,-22,4,10,b[2]);box(7,-22,2,9,y[4]);box(-1,-23,11,3,s[1]);box(-1,-23,10,1,s[4])
  box(0,-20,2,6,'#52cfff');dot(0,-18,w);box(-4,-9,6,6,b[1]);box(-3,-8,4,4,y[4])
  break
 case 'deck':box(-9,-1,19,3,b[1]);box(-8,-1,18,1,b[4]);break
 default:return false
 }
 return true
}
export function newIcon(g,id){
 const {line,box,poly,ellipse,dot,grid}=g
 switch(id){
 case 'razor':
  line(4,21,15,9,b[1],3);line(4,20,15,8,y[3])
  for(let j=0;j<5;j++)line(10+j*2,4+j*2,7+j*2,7+j*2,s[4],2)
  line(9,3,20,14,b[2],3);line(10,3,20,13,y[4]);break
 case 'stick':case 'rush':
  for(let i=0;i<3;i++){
   const u=3+4*i,v=18+i
   line(u,v,u+8,4+i,b[2],2);line(u,v,u+8,4+i,id==='rush'?y[4]:b[4])
   if(id==='stick')line(u+4,v-8,u+3,v-12,b[2],2)
   else ellipse(u+8,5+i,1,3,b[3])
  }
  line(6,10,15,15,b[0],2);line(6,10,15,15,y[5]);break
 case 'seed':
  for(const [x,z] of [[7,13],[14,16],[15,8]]){
   ellipse(x,z,3,3,b[2]);ellipse(x,z-1,3,2,y[4]);box(x-2,z-2,2,2,y[6]);line(x,z,x+3,z-4,y[2])
  }break
 case 'bird':grid(6,7,sparrow,plumage);line(11,15,9,17,b[2],2);line(14,15,15,17,b[2],2);break
 case 'gear':
  for(let j=0;j<8;j++)box(10+7*Math.cos(j*.785),10+7*Math.sin(j*.785),4,4,b[3])
  ellipse(12,12,7,7,b[1]);ellipse(12,11,6,6,y[3]);ellipse(12,12,4,4,b[2]);ellipse(12,12,2,2,blue);box(8,7,4,2,y[5]);break
 case 'manure':
  for(const [x,z,r] of [[12,16,8],[11,12,6],[13,8,4],[11,5,2]]){ellipse(x,z,r,3,b[1]);ellipse(x,z-1,r-1,2,b[2]);box(x-r+2,z-2,3,1,b[4])}
  break
 case 'veil':ellipse(12,12,7,8,s[2]);box(7,11,10,6,blue);ellipse(12,8,10,3,y[3]);ellipse(12,6,6,4,y[4]);box(8,4,4,2,w)
  for(let i=8;i<18;i+=3)line(i,12,i,18,s[4]);box(7,15,10,1,s[3]);break
 case 'comb':
  for(const [x,z] of [[7,11],[12,7],[12,15],[17,11]]){ellipse(x,z,4,4,y[2]);ellipse(x,z-1,4,3,y[4]);ellipse(x,z-1,2,2,'#c26418');box(x-2,z-4,3,1,w)}
  box(15,15,2,5,y[4]);break
 case 'flint':case 'ice':case 'gold':{
  const [edge,mid,light]=id==='flint'?[s[1],s[2],s[4]]:id==='gold'?[y[2],'#f6ad1e','#fff076']:[teal,'#69c8e3','#c5ffff']
  poly([3,16,6,9,13,3,19,6,21,14,14,20,7,19],edge)
  poly([3,15,6,9,13,3,16,7,12,15,7,18],mid)
  poly([6,11,13,3,12,9,8,13],light);line(14,15,18,7,mid,2);box(10,7,3,1,w);break
 }
 case 'board':case 'cut':case 'paper':
  for(let i=0;i<2;i++){
   const v=18-i*6,wood=id==='board',paper=id==='paper'
   poly([3,v-4,14,v-8,21,v-5,21,v,9,v+3,3,v],wood?b[3]:paper?y[4]:s[2],k)
   poly([3,v-4,14,v-8,21,v-5,9,v-1],wood?y[3]:paper?w:s[4]);line(4,v-4,9,v-1,paper?w:y[5])
   if(wood)line(11,v-4,15,v-6,b[3])
  }break
 case 'rope':
  for(let i=0;i<4;i++){ellipse(12,16-i*3,8,4,b[1]);ellipse(12,15-i*3,7,3,y[3]);ellipse(12,15-i*3,5,1,b[2]);box(6,15-i*3,3,1,y[5])}
  line(16,11,19,19,y[4],2);break
 case 'circuit':
  box(4,8,16,12,blue);box(5,8,14,9,teal)
  for(let i=6;i<=17;i+=5){box(i,11,3,6,y[4]);line(i,12,i+2,5,w,2);box(i,4,4,3,y[3])}
  break
 case 'deck':box(4,7,16,11,b[2]);for(let i=5;i<20;i+=4)box(i,6,3,11,b[4]);break
 default:return false
 }
 return true
}
export function mineral(g,wld,o,x,y){
 const t=vein(wld,o.x,o.y),{box,line,ellipse}=g
 if(t==='gear'){
  for(const [dx,dy] of [[0,-5],[0,4],[-5,0],[4,0]])box(x+dx-1,y+dy-10,3,3,b[3])
  ellipse(x,y-9,4,4,b[1]);ellipse(x,y-10,4,3,yellow);ellipse(x,y-9,2,2,s[1]);return
 }
 const col=t==='gold'?'#ffbe2c':t==='ice'?'#8aeaff':'#817b9e'
 for(const [i,j] of [[-6,-11],[1,-8],[5,-12]]){
  line(x+i,y+j,x+i+3,y+j-4,k,2);line(x+i+1,y+j,x+i+3,y+j-3,col,2)
  box(x+i+2,y+j-3,2,1,w)
 }
}
const yellow='#dc8e42'
export function machine(g,x,y,o,time,screen,water=false){
 const {box,ellipse}=g
 box(x+7,y-13,3,5,blue);box(x+8,y-12,2,3,!water&&!o.fuel||o.off?red:'#a2ff82')
 if(!o.shot)return
 const v=clamp((time-o.shot.start)/.52,0,1),[a,h]=screen(o.shot.x,o.shot.y)
 for(let j=0;j<15;j++){
  const u=Math.max(0,v-j*.021),px=x+10+(a-x-10)*u,py=y-30+(h-y+25)*u-9*4*u*(1-u)
  box(px+Math.sin(j*7)*u*5,py+Math.cos(j*5)*u*4,2,2,j%2?'#67d0ff':'#d2fffb')
 }
}
export function perched(g,x,y,left=false){g.grid(x-6,y-8,sparrow,plumage,left)}
export function flockArt(g,e,time,t,screen){
 const {box,line,ellipse}=g
 for(const a of e.birds){
  const [x,y]=screen(a.x,a.y),age=time-a.since
  const u=a.up==null?Math.max(0,1-age/1.8):clamp((time-a.up)/1.6,0,1)
  const v=age%1.25,lift=Math.max(0,1-Math.abs(v-.14)/.14)*3
  const i=x+(a.up==null?-1:1)*a.side*110*u,j=y-91*u*u-24*u-lift
  ellipse(i,y,4,1,'#22263f66')
  perched(g,i,j,a.side<0)
  if(u>0){
   const k=5*Math.sin(t*26)
   line(i,j-5,i-5*a.side,j-8+k,b[1],2);line(i,j-6,i-4*a.side,j-8+k,yellow)
  }else if(v>.69&&v<.9){box(x+4*a.side,y-5,2,4,b[1]);box(x+5*a.side,y-2,2,1,yellow)}
 }
 for(const a of e.swarm){
  if(a.start>time)continue
  const [x,y]=screen(a.x,a.y),i=x+Math.cos(a.seed+t*7)*9,j=y-16+Math.sin(t*9+a.seed)*6
  guardBee(g,i,j,t,a.seed)
 }
}
export function spiritArt(g,p,screen,t){
 const {c,ellipse,box,grid}=g,{age}=p.spirit
 const [x,y]=screen(p.x,p.y)
 const r=clamp((age-.07)/.42,0,1),dir=p.flip?1:-1
 if(age<2){
  c.save()
  c.globalAlpha=clamp(1-(age-1.07)/.82,0,1)
  const h=age>.49?Math.max(0,1-(age-.49)*5)*Math.abs(Math.sin((age-.49)*17))*3:0
  c.translate(Math.round(x+dir*(r*8-8)),Math.round(y-3*r-8*Math.sin(Math.PI*r)-h))
  c.rotate(dir*r*r*1.52)
  hero(g,0,0,{...p,face:1},t,null,null,0,false,-1,{wince:true})
  c.restore()
  if(r<.8)for(let j=0;j<7;j++)box(x+Math.cos(j*6.28/7)*r*23,y-14+Math.sin(j*6.28/7)*r*15,2,2,j%2?'#ff7752':w)
 }
 if(age<1)return
 const f=clamp((age-1)/1.25,0,1),u=x+Math.round(Math.sin(t*2)*2),v=y-6-Math.round(6*f+2*Math.sin(t*3))
 c.save();c.globalAlpha=f
 ellipse(x,y,9,3,'#21213969')
 for(const i of [-1,1])g.line(u+i*8,v-20,u+i*5,v,b[1],2)
 ellipse(u,v-26,12,13,k);ellipse(u,v-27,11,12,red);ellipse(u,v-26,7,12,y[4])
 ellipse(u,v-26,4,12,'#ff763b');box(u-7,v-35,3,2,w)
 box(u-5,v-28,11,3,w);box(u-1,v-32,3,11,w)
 box(u-5,v-15,11,4,b[1]);box(u-4,v-15,9,1,y[5]);box(u-1,v-11,3,3,y[4])
 ellipse(u,v-5,5,5,k);ellipse(u,v-5,4,4,'#efae77');box(u-4,v-8,9,2,w);box(u-2,v-5,5,1,b[1])
 box(u-7,v-4,15,8,k);box(u-6,v-3,13,6,b[3]);box(u-6,v-2,13,2,y[4]);box(u-2,v-3,5,4,teal)
 c.restore()
}
