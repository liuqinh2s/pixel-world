// Local integer coordinates. The base of a den is (0,0), like every other field prop.
import {dark as K,bark as B,tan as T,slate as S,greens as G} from './pixels.js'
const cream='#fff3c4',gold='#ffbf32',sea='#288586',rose='#ee7966'
const roofs={
 pigHouse:['#772e31','#ac3926','#e06328','#ff9c41','#ffcf65'],
 hareHouse:['#575030','#897435','#bb9f48','#e9bf4e','#ffe18d'],
 fishHouse:['#243b54','#24596a','#28878b','#44ad95','#87dfb9']
}
function hut({box,line,ellipse,poly,dot},t,v){
 const colors=roofs[t],fish=t==='fishHouse',hare=t==='hareHouse'
 // Raised timber floor, staves, recessed door and lit lattice window.
 for(const x of [-12,8,13]){box(x,-10,4,12,B[1]);box(x,-7,2,8,B[4])}
 box(-14,-22,30,19,B[1])
 for(let i=0;i<7;i++){
  const x=-13+i*4
  box(x,-21,3,17,B[3+(i+v)%2]);box(x,-19,1,13,B[4]);dot(x+1,-5,B[1])
 }
 box(10,-20,6,17,B[2]);box(12,-19,1,15,B[1])
 box(-15,-6,31,3,B[1]);box(-14,-6,29,1,B[5])
 ellipse(-5,-13,6,6,B[1]);box(-11,-13,13,10,B[1])
 ellipse(-5,-12,4,5,K);box(-9,-12,9,9,K);box(-9,-13,2,10,B[2])
 box(-8,-11,1,8,B[4]);dot(-7,-7,gold)
 for(let i=0;i<2;i++){box(-11-i,-4+i*3,13+2*i,3,B[2]);box(-11-i,-4+i*3,13+2*i,1,B[5])}
 box(1,-16,8,9,B[1]);box(2,-15,6,6,T[4]);box(2,-15,6,2,cream)
 box(4,-15,1,6,B[2]);box(2,-13,6,1,B[2]);box(0,-9,10,2,B[4])
 if(hare){
  for(const x of [-8,2]){
   const d=x<0?-1:1
   line(x,-31,x+3*d,-43,B[1],6);line(x+1,-31,x+3*d+1,-43,cream,4)
   line(x+2,-35,x+3*d+2,-41,rose,2)
  }
 }else if(!fish){
  box(6,-37,6,14,B[1]);box(7,-36,4,12,B[3]);box(5,-37,8,3,B[2]);box(5,-37,8,1,B[5])
 }
 // Four staggered courses, broken edges on straw and rounded ends on tile.
 for(let j=3;j>=0;j--){
  const y=-35+j*5,r=6+j*4
  poly([-r+4,y-5,r-4,y-5,r,y,-r,y],colors[0])
  for(let x=-r+2,i=0;x<r;x+=4,i++){
   const h=(j+i+v)%3
   if(hare){
    line(x,y-4,x-2,y+1+h,colors[0],3)
    line(x,y-4,x-2,y+h,colors[2+h%2],2)
    dot(x-1,y-1,colors[4])
   }else{
    ellipse(x,y,2,2,colors[0]);box(x-2,y-4,4,5,colors[2])
    box(x-2,y-3,1,4,colors[1]);box(x-1,y-3,2,3,colors[3])
    box(x-1,y,2,1,colors[4])
   }
  }
 }
 box(-5,-40,10,3,colors[1]);box(-5,-40,10,1,colors[4])
 if(fish){
  box(0,-44,1,5,K);poly([-8,-46,-8,-40,-3,-43],gold,B[1]);ellipse(1,-43,5,3,B[1])
  ellipse(1,-43,4,2,'#79daba');dot(3,-44,K);box(0,-42,4,1,cream)
 }else if(hare){
  line(-4,-26,0,-24,G[2],3);line(1,-24,4,-27,G[3],2)
  poly([-4,-23,3,-24,1,-16],'#f8812a',B[1]);box(-2,-22,3,1,T[5])
 }else{
  ellipse(-1,-23,6,4,B[1]);ellipse(-1,-23,5,3,'#fa9982')
  box(-4,-25,6,1,'#ffcca3');box(-4,-23,2,3,B[1]);box(1,-23,2,3,B[1])
 }
}
export function homeArt(d,t,v){
 const {box,dot,ellipse,line,poly}=d
 if(Object.hasOwn(roofs,t)){hut(d,t,v);return true}
 switch(t){
 case 'moleHole':case 'burrow':{
  const mole=t==='moleHole',b=mole?-4:-2
  ellipse(0,b,9,mole?6:4,B[1]);ellipse(-1,b,8,mole?5:3,B[3])
  ellipse(0,b+1,6,3,K);box(-4,b+3,8,1,B[2])
  for(const [x,y] of [[-9,-2],[-7,1],[6,-1],[3,2],[-3,2]]){
   box(x,y,4,2,B[2]);box(x,y-1,3,2,mole?B[3]:T[3]);dot(x+1,y-1,T[5])
  }
  if(mole){box(-6,-8,4,2,S[3]);box(-5,-9,3,1,S[5]);box(7,-6,3,2,S[3])}
  else for(const x of [-8,6]){line(x,-2,x-2,-6,G[2],2);line(x,-2,x+2,-7,G[3]);box(x,-6,1,4,G[5])}
  break
 }
 case 'hive':
  line(-7,-1,-9,-21,B[1],4);line(-6,-2,-8,-20,B[4])
  line(-8,-20,6,-24,B[1],3);line(-7,-20,6,-24,B[4]);box(1,-23,2,5,B[2])
  ellipse(-6,-24,4,2,G[3]);ellipse(-9,-26,3,1,G[4]);box(-8,-25,3,1,G[5])
  for(let j=0;j<5;j++){
   const r=[4,6,7,6,4][j],y=-19+j*3
   ellipse(2,y,r,3,B[2]);ellipse(1,y-1,r-1,2,'#ed9222');box(2-r,y-2,r+2,2,gold);box(3-r,y-2,3,1,T[5])
  }
  ellipse(4,-11,2,2,B[1]);box(3,-12,3,2,K);break
 case 'apiary':
  box(-9,-13,3,14,B[1]);box(6,-13,3,14,B[1])
  for(let i=0;i<3;i++){
   const y=-19+i*5
   box(-10,y,21,5,B[1]);box(-9,y,18,4,T[3]);box(-8,y,16,1,T[5]);box(6,y,3,4,T[2]);dot(-7,y+2,B[1])
  }
  poly([-12,-19,-3,-26,6,-26,12,-19],G[2],K)
  line(-11,-20,-3,-26,G[5]);box(-10,-21,19,1,G[3]);box(-4,-9,10,2,K)
  box(-6,-7,14,2,B[4]);box(-6,-7,13,1,cream);break
 case 'pond':
  ellipse(0,-1,14,7,'#475341');ellipse(-1,-2,13,6,'#6a9461')
  ellipse(0,-1,12,5,'#244661');ellipse(0,0,11,4,sea);box(-6,2,8,1,'#58d4c7')
  for(const x of [-10,7,9]){line(x,-3,x-2,-11,G[2],2);line(x,-3,x+2,-9,G[4]);box(x-2,-12,2,4,T[2])}
  ellipse(-5,-1,4,2,G[2]);ellipse(-6,-2,3,1,G[5]);box(-6,-2,3,1,sea)
  ellipse(5,1,3,1,G[4]);box(3,-2,5,2,'#ff9cb7');box(4,-3,3,2,'#fff6d6');dot(5,-2,gold)
  break
 case 'web':
  for(const [x,y] of [[-9,-12],[0,-17],[9,-10]])line(x,0,x,y,B[1],2)
  ellipse(0,-4,8,5,'#535064');ellipse(1,-4,5,3,K)
  for(const [x,y] of [[-9,-12],[0,-17],[9,-10],[11,0],[0,2],[-10,0]])line(x,y,0,-7,'#9ea6cf')
  for(const r of [4,8])for(const a of [-1,1]){
   line(a*r,-7-r/2,a*r/2,-7-r/2,'#e9e4e1');line(a*r/2,-7-r/2,0,-7-r,'#f7efda')
   line(a*r,-7-r/2,a*r+1,-7+r*.72,'#afb9df');line(a*r+1,-7+r*.72,0,-7+r*.94,'#e6dfef')
  }
  box(-2,-5,6,4,K);dot(-1,-4,rose);dot(2,-4,rose);break
 case 'mudVent':
  ellipse(0,0,10,4,'#633c64');ellipse(-1,-1,8,3,'#96647a');ellipse(1,-1,5,2,K)
  ellipse(-6,-4,2,2,'#bf7392');dot(-7,-5,cream);box(4,1,5,1,'#e49390');break
 case 'saltLick':case 'plug':case 'cave':{
  const salt=t==='saltLick',cave=t==='cave',b=salt?-13:-17
  poly([-12,0,-9,b+6,-4,b,5,b+2,10,-8,12,0,5,2,-6,2],salt?'#ab7967':S[2])
  poly([-11,-2,-8,b+6,-4,b,4,b+2,1,-6,-5,0],salt?'#cea18b':S[3])
  poly([-9,b+7,-4,b,5,b+2,1,b+5],salt?'#edc9a6':S[4]);line(-7,b+4,-4,b+1,S[5])
  if(cave){
   ellipse(0,-4,8,7,S[1]);ellipse(0,-3,7,6,K);box(-7,0,15,3,K);box(-5,1,10,1,S[1])
  }else if(salt){line(-9,-4,3,-8,cream,2);box(4,-6,4,2,S[5])}
  else{
   for(const [x,y] of [[4,-16],[-7,-11],[6,-2]])line(x,y,0,-8,S[0],2)
   line(0,-7,-3,0,K,2);line(-6,-10,-2,-7,'#a2d4e1');box(-2,-8,2,1,cream)
  }
  box(7,-2,5,3,S[3]);box(7,-3,3,1,S[5]);break
 }
 case 'shellBed':
  ellipse(0,0,10,3,'#c3855b');ellipse(-1,-1,9,2,T[4])
  for(const [x,y,r] of [[-6,0,3],[0,-2,4],[6,1,3]]){
   ellipse(x,y-r,r,r,'#bd575e')
   for(const i of [-1,0,1])line(x,y-1,x+i*(r-1),y-2*r+1,'#ffb399',2)
   box(x-1,y-2*r,3,1,cream);box(x-1,y,3,1,T[5])
  }
  break
 default:return false
 }
 return true
}

// Backpack icons at 24 × 24, drawn separately from the scene silhouettes.
export function inventoryArt({box,dot,ellipse,line,poly},id){
 switch(id){
 case 'net':
  line(3,20,12,10,B[2],3);line(3,20,12,10,T[4]);ellipse(14,8,7,6,'#5f87a7')
  ellipse(14,7,6,5,'#9dd6e3');ellipse(14,6,5,3,'#4489ac')
  for(let i=0;i<3;i++){line(8+i*3,6,12+i*3,12,'#d9faff');line(12+i*3,6,9+i*3,11,'#cee6e0')}
  box(10,3,9,1,cream);box(6,15,3,2,B[1]);break
 case 'lantern':
  box(8,2,8,2,S[2]);for(let x of [7,15])box(x,3,2,6,S[3])
  box(6,8,12,11,B[2]);box(7,9,10,9,'#ff9e26');box(8,9,7,8,'#ffe555');box(10,9,3,7,'#fffee2')
  for(let y of [6,18]){box(5,y,14,3,B[1]);box(6,y,11,1,T[3]);box(7,y,4,1,T[5])}
  break
 case 'apiary':
  box(5,8,14,12,T[3]);for(let y of [8,12,16]){box(5,y,14,1,B[1]);box(6,y+1,11,1,T[5])}
  poly([3,9,10,3,15,3,21,9],G[3],K);box(8,14,8,2,K);box(9,5,7,1,G[5]);break
 case 'salve':case 'honey':
  ellipse(12,14,7,7,id==='salve'?S[4]:T[2]);box(6,9,12,8,id==='salve'?cream:gold)
  box(7,4,10,5,B[2]);box(6,6,12,2,T[4]);box(8,4,7,1,cream)
  if(id==='salve'){box(8,12,8,3,rose);box(11,10,3,7,rose)}
  else{box(9,12,7,5,T[3]);box(10,12,5,4,cream);box(7,10,1,4,cream)}
  break
 case 'lining':
  poly([3,18,6,9,12,5,18,8,21,18,12,20],B[2],B[1])
  for(let i=0;i<5;i++){ellipse(6+i*3,7+Math.min(i,4-i),3,3,'#deba9a');ellipse(6+i*3,6+Math.min(i,4-i),2,2,cream)}
  box(10,12,4,3,gold);line(9,14,8,18,T[4]);line(14,14,16,18,T[4]);break
 case 'lure':
  ellipse(11,6,3,3,S[4]);box(10,5,3,2,K);line(13,8,17,16,S[4],2);line(17,17,12,20,S[4],2);line(12,20,9,17,cream,2)
  ellipse(9,11,6,4,rose);box(5,9,8,2,T[5]);dot(11,11,K);box(4,14,3,2,sea);break
 case 'bee':case 'firefly':case 'butterfly':{
  const large=id==='butterfly'
  for(const s of [-1,1]){
   const x=12+5*s
   ellipse(x,8,4,large?6:4,large?'#685bb1':'#70baca')
   ellipse(x,7,3,large?4:3,'#8ee7eb');box(x-1,5,2,2,cream)
   if(large){ellipse(x,15,3,4,'#7953aa');ellipse(x,15,2,2,'#fb8bb4')}
   line(12,9,12+3*s,4,K)
  }
  ellipse(12,13,large?2:4,6,K);box(11,8,2,1,cream)
  if(id==='bee')for(let y of [11,15])box(9,y,7,2,gold)
  if(id==='firefly'){ellipse(12,17,4,4,'#8ccb3c');ellipse(12,17,3,3,'#e5ff69');box(11,15,3,2,cream)}
  break
 }
 case 'shell':
  ellipse(12,10,9,7,'#cc5161')
  for(let i=-2;i<=2;i++){line(11+i,18,11+4*i,5+i*i,rose,3);line(11+i,17,11+4*i,5+i*i,cream)}
  box(9,18,7,2,T[4]);break
 case 'silk':case 'wool':
  ellipse(12,13,8,7,S[4])
  if(id==='silk')for(let i=-2;i<=2;i++)line(9+3*i,14-i,15+3*i,10-i,cream,2)
  else for(const [x,y] of [[7,10],[11,7],[16,9],[16,13],[10,14],[6,13]]){
   ellipse(x,y,4,4,'#d5af8c');ellipse(x,y-1,3,3,cream)
  }
  box(9,7,6,2,'#fffce5');break
 case 'feather':
  poly([5,17,6,10,12,4,20,3,19,10,13,16],B[2])
  for(let i=0;i<3;i++)line(7+3*i,11-3*i,12+3*i,16-3*i,i===1?rose:gold,2)
  line(3,20,17,6,cream);break
 default:return false
 }
 return true
}
