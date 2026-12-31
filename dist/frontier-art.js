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
  poly([-11,-1,1,-5,12,-1,0,4],b[2],b[0])
  for(const i of [-8,-4,0,4,8])line(i,-3,i+1,1,y[4])
  line(8,0,7,-11,y[4],2)
  for(const i of [-10,-5,0,5,10])line(i,-10,i-1,-6,y[3])
  for(const d of [-10,-6]){box(-11,d,23,2,b[1]);box(-11,d,22,1,b[4])}
  break
 case 'cage':
  ellipse(0,-1,10,4,b[0]);ellipse(0,-2,10,3,y[3]);ellipse(0,-3,9,2,b[2])
  for(let i=-8;i<=8;i+=4){
   box(i,-17,1,15,b[1]);box(i+1,-18,1,14,y[4]);line(i,-18,i*.5,-23,y[4])
  }
  box(-9,-18,19,2,y[3]);box(-9,-18,12,1,y[5]);box(-7,-7,15,1,y[2])
  ellipse(0,-23,5,2,b[3]);ellipse(0,-24,4,1,y[5]);ellipse(0,-27,2,2,y[3]);dot(0,-27,k)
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
  line(4,19,16,6,b[1],3);line(5,19,16,7,y[3]);poly([4,12,12,3,19,5,10,14],s[3],k);line(10,13,17,6,w,2);dot(6,19,w);break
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
export function machine(g,x,y,o,time,screen){
 const {box,ellipse}=g
 box(x+7,y-13,3,5,blue);box(x+8,y-12,2,3,!o.fuel||o.off?red:'#a2ff82')
 if(!o.shot)return
 const v=clamp((time-o.shot.start)/.52,0,1),[a,h]=screen(o.shot.x,o.shot.y)
 for(let j=3;j>=0;j--){
  const u=Math.max(0,v-j*.05),px=x+10+(a-x-10)*u,py=y-30+(h-y+22)*u-15*4*u*(1-u)
  ellipse(px,py,3-j,3-j,j?'#98d7ee':'#e9ffff')
  if(!j)box(px-2,py-1,2,1,w)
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
  box(i-3,j-2,7,5,k);box(i-2,j-1,5,3,yellow);box(i-1,j-1,2,3,k);box(i+2,j-1,1,1,red)
  line(i,j-2,i+Math.sin(t*30)*4,j-5,w,2)
 }
}
const ghost=['.....mmmmmm.....','...mwwwwwwwm....','..mwwwccccccm...','.mwwcccccccccm..','.mwccccccccccm..','mwccccccccccccm.','mwcckkcccckkccm.','mwcckkcccckkccm.','mcccbbccccbbccm.','mcccccppppccccm.','mcsccccccccccsm.','mcssccccccccssm.','.mssccccccccsm..','.msssssccsssm...','..mssssssssm....','..mmssssssm.....','....msssm.......','....msm.........']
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
 const f=clamp((age-1)/1.25,0,1),u=x+Math.round(Math.sin(t*2)*2),v=y-4-Math.round(15*f+2*Math.sin(t*3))
 c.save()
 c.globalAlpha=f*.85
 for(const i of [19,14,11])ellipse(u,v-3,i,i,'#789de626')
 grid(u-8,v-11,ghost,{m:'#6788bf',w:'#fffdf0',c:'#c6fff3',k:blue,p:'#836793',b:'#e58e94',s:'#87cde0'},p.flip)
 for(const i of [-1,1])ellipse(u+i*9,v+Math.sin(t*4+i)*2,2,3,'#dcfffa')
 for(let j=0;j<8;j++){
  const q=(j*.133+t*.41)%1
  box(x+Math.sin(3*j+t)*15,y-40*q,1,2,q<.6?aqua:blue)
 }
 c.restore()
}
