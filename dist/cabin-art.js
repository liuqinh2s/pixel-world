// Cutaway of the lodge. All dimensions here are in native, unzoomed pixels.
// The wall strips use the same shingle courses and walnut beams as the facade.
import {paint,surface} from './pixels.js'
import {hash,iso} from './world.js'
import {flowers,tiles,timber,shingleRow} from './lodge-art.js'
import {sprite} from './objects.js'

const {dark,ink,wood,bark,honey,sand,milk}=timber
const teal=['#143446','#20505a','#26756e','#4e9a79','#94c284','#e4e599']
const boards=['#bd7948','#c58249','#d39051','#cf8a4d','#db9956','#cc864e','#c78149','#d59353']
const lime=['#1d413b','#3f6839','#70923c','#a6c443','#d7de65']

function ivy(g,x,y,dir,len){
 const {line,box,poly}=g
 for(let i=0;i<len;i++){
  const a=x+dir*Math.round(2*Math.sin(i*.8)),b=y+i*3
  line(a,b,a-dir,b+4,lime[0],2)
  const s=i%2?dir:-dir,u=a+4*s
  poly([a,b+1,u,b-1,u+s,b+1,u,b+5,a,b+3],lime[0],lime[0])
  box(Math.min(a,u),b,4,3,lime[i%3?1:2])
  box(Math.min(a,u),b-1,3,2,lime[i%3?2:3])
  box(u,b,1,1,lime[4])
 }
}
function windowArt(g,x,R,sky,night,variant){
 const {box,line,ellipse,poly}=g,season=sky.season
 const left=x-18,top=-38,wet=sky.wet||sky.snow||sky.weather==='cloud'
 const blue=night?'#253553':wet?'#8cabb9':'#79c7db'
 box(x-25,-42,51,40,'#51243559')
 box(x-22,-42,45,36,dark);box(x-21,-41,43,34,bark)
 box(x-20,-40,41,32,sand);box(x-19,-39,39,31,ink)
 box(left,top,37,29,blue)
 box(left,-28,37,13,night?'#385577':wet?'#bfd5d1':'#c7ecdc')
 if(night&&!wet){
  ellipse(x+7,-32,4,4,'#fff3b3');ellipse(x+5,-34,4,4,blue)
  for(const [a,b] of [[-11,-32],[-7,-35],[-3,-29],[13,-34],[3,-26]])box(x+a,b,1,1,milk)
 }else if(!wet){
  box(x-14,-31,10,2,'#fff9d8');box(x-11,-33,4,2,'#f4f7db')
  box(x+6,-35,7,1,'#ecf6da')
 }
 // The crowns seen through the glass are crops of the actual seasonal sprites.
 for(const [i,dx,sy] of [[0,variant?9:26,-25],[1,variant?29:6,-28],[2,variant?17:16,-21]]){
  const art=sprite(i===1?'pine':variant?'oak':'maple',i===1?2:i+variant,season)
  let first=0
  while(first<art.cy&&!art.opaque(0,first-art.cy))first++
  const u=Math.min(dx,art.cx),h=-9-sy
  g.blit(art.img,left+dx-u,sy,art.cx-u,Math.max(0,first-1),Math.min(37-dx+u,art.img.width-art.cx+u),h)
 }
 box(left,-14,37,5,season===3?'#e0eff8':season===2?'#f5a442':'#b6cd5b')
 if(night||wet)box(left,-29,37,20,night?'#11244891':'#4b739840')
 for(const a of (night?[-15]:[-15,3])){
  line(x+a,-27,x+a+6,-35,'#f0fff059',2)
  line(x+a+3,-27,x+a+7,-32,'#f0fff062')
 }
 box(x-1,-39,3,31,ink);box(x,-38,1,29,honey)
 box(left,-26,37,3,ink);box(left,-26,37,1,honey)
 box(x-26,-44,53,3,dark);box(x-25,-44,51,1,sand)
 for(const s of [-1,1]){
  const u=x+s*21
  ellipse(u+6*s,-43,2,2,ink);ellipse(u+5*s,-44,1,1,sand)
  poly([u+s*2,-42,u-s*10,-42,u-s*8,-35,u-s*4,-29,u-s,-22,u-s*4,-10,u+s*4,-10,u+s*2,-22],R[1],dark)
  poly([u-s*2,-41,u-s*8,-41,u-s*4,-31,u,-24,u+s,-26],R[3])
  line(u-s*7,-40,u-s*2,-30,R[4]);line(u,-41,u+s,-30,R[2],2)
  line(u,-21,u-s*2,-12,R[3],2)
  box(u-2,-24,6,3,ink);box(u-2,-24,5,2,honey);box(u-2,-24,3,1,sand)
  box(u-3,-12,7,1,R[5])
 }
 box(x-25,-10,51,5,dark);box(x-24,-10,49,3,bark)
 box(x-24,-10,49,1,sand);box(x-23,-9,35,1,honey)
 flowers(g,x-13,-10,4);flowers(g,x+6,-10,3)
 if(season===3)for(let i of [-12,-6,7,12])box(x+i,-15,5,2,'#e3f6fa')
}
function cuckoo(g,x,R){
 const {box,line,ellipse,poly}=g
 box(x-6,-29,14,23,ink);box(x-5,-26,11,18,bark);box(x-3,-20,7,11,dark)
 box(x,-17,1,6,honey);ellipse(x,-11,2,2,honey);box(x-1,-12,2,1,milk)
 poly([x-11,-21,x-11,-33,x,-43,x+11,-33,x+11,-21],wood,ink)
 for(const s of [-1,1]){
  line(x-1,-45,x+s*14-1,-33,dark,4)
  line(x,-44,x+s*14,-32,R[3],2);line(x,-44,x+s*14,-32,R[5])
 }
 ellipse(x,-27,10,10,dark);ellipse(x,-27,9,9,honey);ellipse(x,-27,8,8,wood);ellipse(x,-27,7,7,milk)
 for(const s of [-1,1]){box(x+s*6,-27,1,1,wood);box(x,-27+s*6,1,1,wood)}
 line(x,-27,x+4,-30,dark);line(x,-27,x-2,-30,dark);box(x,-27,2,2,bark)
}
function rack(g,x,kitchen,variant){
 const {box,ellipse,line}=g
 const y=kitchen?-31:-20
 box(x-16,y+1,35,6,'#71332d66')
 for(const s of [-1,1]){box(x+s*12-2,y+1,4,7,wood);line(x+s*12,y+6,x+s*12+3*s,y+1,ink,2)}
 box(x-18,y-2,37,5,dark);box(x-17,y-2,35,3,bark);box(x-17,y-2,35,1,sand)
 if(kitchen){
  for(const [a,r] of [[-11,5],[0,7],[12,5]]){
   const u=x+a,b=y+10+r
   box(u-1,y+1,3,10,dark);box(u,y+2,1,7,honey)
   ellipse(u,b,r,r,ink);ellipse(u,b,r-1,r-1,honey);ellipse(u,b,r-2,r-2,a?bark:'#464252')
   box(u-r+2,b-2,2,2,a?sand:'#989599');box(u-2,b-r+1,4,1,sand)
  }
 }else{
  const left=variant?x-14:x+2
  for(let i=0;i<4;i++){
   const h=6+(i*5+variant)%4,u=left+i*3
   box(u,y-2-h,3,h,dark);box(u,y-2-h,2,h-1,[teal[2],honey,'#bf5040',teal[1]][i]);box(u,y-h,2,1,sand)
  }
 }
 const q=x+(variant?10:-9)
 if(!kitchen){
  ellipse(q,y-6,5,4,ink);ellipse(q,y-6,4,4,teal[2]);box(q-3,y-7,2,3,teal[4])
  flowers(g,q-5,y-10,4);ivy(g,q+(variant?6:-6),y-10,variant?1:-1,5)
 }else for(const a of [-12,-4,6,12]){
  box(x+a-2,y-9,6,7,dark);box(x+a-1,y-8,4,5,a>0?teal[2]:wood)
  box(x+a-2,y-10,6,2,honey);box(x+a-1,y-7,3,2,milk)
 }
}
// Copy a vertical strip at integer offsets. In the diamond view even the
// windows, shelves and cornice follow the wall's exact two-to-one pitch.
function strip(c,src,x,y,slope){
 if(!slope){c.drawImage(src,x,y);return}
 for(let i=0;i<src.width;i++)c.drawImage(src,i,0,1,src.height,x+i,y+Math.round(i*slope),1,src.height)
}
function beam(g,u){
 const {box}=g
 box(u-4,-46,9,48,dark);box(u-3,-45,7,46,wood);box(u-3,-45,4,44,bark)
 box(u-3,-43,1,42,honey);box(u,-31,1,12,wood)
 for(const y of [-45,-8]){
  box(u-5,y,11,6,ink);box(u-4,y+1,9,3,bark);box(u-4,y+1,9,1,honey)
  box(u+1,y+2,2,2,dark);box(u+1,y+2,1,1,sand)
 }
}
function wall(g,x,y,w,slope,R,sky,night,large,west){
 const ctx=surface(w+15,65),d=paint(ctx,7,60),{box,line}=d
 box(0,-48,w+1,51,dark)
 for(let j=0;j<9;j++){
  const b=-44+j*5
  box(0,b,w+1,5,'#ac633f');box(0,b,w+1,4,j%2?'#e69b54':'#edaa5b')
  box(0,b,w+1,1,j%2?'#f4bd6a':'#ffd281')
  for(let i=0;i<w-20;i+=20){
   const a=i+Math.floor(hash(i,j,33)*11)
   box(a,b+2,3+hash(i,j)*8,1,'#cf794b');box(a-1,b+1,5,1,'#f9be6b')
  }
 }
 box(0,-46,w,11,'#591e315e');box(0,-46,w,7,'#361c326e')
 box(0,-6,w,8,dark);box(0,-5,w,5,wood);box(0,-5,w,1,honey);box(0,-3,w,1,bark)
 const windows=iso?[Math.round(w*(west?.72:.29))]:[Math.round(w*.254),Math.round(w*.746)]
 for(const u of windows){
  for(const s of [-1,1])beam(d,u+s*31)
  windowArt(d,u,R,sky,night,u>w/2?1:0)
 }
 for(const [u,s] of [[0,1],[w,-1]]){
  line(u,-19,u+s*25,-45,ink,5);line(u,-20,u+s*24,-45,bark,3)
  line(u,-20,u+s*23,-44,honey)
  beam(d,u)
 }
 if(!iso){
  cuckoo(d,w/2,R)
  if(!large){
   // Short hanging baskets clear the bedposts and the curtains in a 9×7 room.
   for(const [u,sign] of [[26,-1],[w-26,1]]){
    line(u,-44,u-7,-30,ink);line(u,-44,u+7,-30,ink)
    d.ellipse(u,-29,8,6,ink);d.ellipse(u,-29,7,5,wood)
    box(u-6,-28,12,2,honey);flowers(d,u-7,-30,6)
    ivy(d,u+sign*5,-31,sign,4)
   }
  }else{
   rack(d,Math.round(w*.122),false,false)
   rack(d,Math.round(w*.878),true,true)
   rack(d,w/2-51,false,true)
   // A framed landscape with the same spruce silhouettes seen across the lake.
   const a=w/2+49
   box(a-16,-36,33,23,ink);box(a-15,-35,31,21,sand);box(a-14,-34,29,19,wood)
   box(a-13,-33,27,17,'#7bb1bd');d.ellipse(a+4,-27,4,4,'#ffdd7b')
   d.poly([a-13,-22,a-4,-30,a+6,-21,a+12,-28,a+13,-17,a-13,-17],'#50667a')
   box(a-13,-21,27,5,teal[2]);box(a+1,-20,6,1,sand);box(a+3,-18,3,1,honey)
   for(let i of [-10,-5,9,12])d.poly([a+i-3,-17,a+i,-25+i%3,a+i+2,-17],'#21494c')
  }
 }else if(west)rack(d,Math.round(w*.31),false,false)
 else if(large)rack(d,Math.round(w*.79),true,true)
 else cuckoo(d,Math.round(w*.72),R)
 box(-6,-60,w+13,16,dark)
 shingleRow(d,-4,w+4,-58,0,R,sky.season===3);shingleRow(d,-5,w+5,-52,1,R,false)
 box(-5,-46,w+11,2,ink);box(-4,-46,w+9,1,wood)
 for(const a of [1,w-2])ivy(d,a,-47,a===1?1:-1,5)
 strip(g.c,ctx.canvas,x-7,y-60-Math.round(7*slope),slope)
}
function foundation(g,x,y,w,slope,R,winter,door){
 const ctx=surface(w+15,29),p=paint(ctx,7,3),{box,line}=p
 box(-4,0,w+9,20,dark)
 box(-2,9,w+4,10,ink)
 for(let i=0;i<w;i+=12){
  const u=Math.min(11,w-i)
  box(i,11,u,6,i%24?'#92716a':'#805b54');box(i,12,u-2,3,'#ad896a');box(i,11,u-2,1,'#d5ad7e')
 }
 box(-5,-2,w+11,13,dark)
 box(-4,-1,w+9,5,bark);box(-4,-1,w+9,1,sand);box(-4,0,w+9,1,honey)
 shingleRow(p,-4,w+4,3,0,R,winter)
 for(const u of [-1,w+1,...(door?[w/2-26,w/2+26]:[])]){
  box(u-4,-2,9,18,dark);box(u-3,-1,7,15,bark);box(u-3,-1,2,14,honey)
  box(u-5,-3,11,6,ink);box(u-4,-2,9,3,honey);box(u-4,-2,8,1,sand)
  if(winter)box(u-4,-2,8,2,'#fff9e8')
  else flowers(p,u-4,11,4)
 }
 if(!winter&&w>90)for(const [a,s] of [[8,1],[w-8,-1]]){
  // Flower boxes wrap the exposed sill without entering a walkable cell.
  const u=a+(s===1?0:-18)
  box(u-2,11,23,9,dark);box(u-1,12,21,6,wood)
  box(u,14,19,3,bark);box(u,14,19,1,honey);flowers(p,u,10,7)
  ivy(p,a+17*s,10,s,3)
 }
 if(door){
  const mid=w/2
  box(mid-20,-2,41,18,ink);box(mid-19,-2,39,5,teal[1]);box(mid-17,-2,35,3,teal[2])
  for(let i=0;i<4;i++){
   const u=mid-17-i*2,b=i*5+2
   box(u-1,b,2*(mid-u)+3,6,dark);box(u,b,2*(mid-u)+1,4,bark)
   box(u,b,2*(mid-u)+1,2,i%2?honey:'#e8a055');box(u+2,b,6,1,sand)
   box(mid+6,b+1,6,1,'#ffc46b')
  }
  line(mid-5,6,mid,11,ink,3);line(mid,11,mid+5,6,ink,3)
  line(mid-5,5,mid,10,milk,2);line(mid,10,mid+5,5,milk,2)
 }
 strip(g.c,ctx.canvas,x-7,y-3-Math.round(7*slope),slope)
}

// Work in a flat 32-pixel grid before projecting. Keep the grain on the
// boards, so walking, zooming and placing objects never change its pattern.
function floor(g,m,R,sky,night,large){
 const {map,l,h}=m,A=-l-.5,B=l+.5,C=-h-.5,D=.5
 const plane=(a,b,c,d,col,edge)=>g.poly([...map(a,b),...map(c,b),...map(c,d),...map(a,d)],col,edge)
 const dash=(x,y,w,col)=>g.line(...map(x,y),...map(x+w,y),col)
 plane(A,C,B,D,wood,dark)
 for(let j=0;j<(h+1)*3;j++){
  const b=C+j/3,end=C+(j+1)/3
  for(let a=A,i=0;a<B;i++){
   const rnd=k=>hash(i+33*j,k,317)
   const u=Math.min(B,a+(i===0?.63:1.43)+rnd(2)*1.36)
   plane(a,b,u,end,boards[Math.floor(rnd(5)*boards.length)],'#a86742')
   dash(a+.03,b+.04,u-a-.06,'#f3b86794')
   if(u-a>.55){
    for(let k=0;k<5;k++){
     const x=a+.09+rnd(11+k)*(u-a-.44),y=b+.09+rnd(31+k)*.18
     dash(x,y,.07+rnd(21+k)*.26,k%2?'#88432e36':'#ffe09957')
     if(k===0&&rnd(4)<.41){
      dash(x-.02,y+.03,.15,'#96513985');dash(x+.09,y+.06,.19,'#ffcf7969')
      g.box(...map(x+.07,y),2,1,'#8e50398c')
     }
    }
    if(rnd(41)<.6)g.dot(...map(a+.09,b+.18),'#774339b0')
   }
   a=u
  }
 }
 function rug(x,y,w,d,colors){
  const a=x-w/2,b=x+w/2,p=y-d/2,q=y+d/2
  plane(a+.04,p+.08,b+.06,q+.08,'#6331347d')
  for(let [r,col] of [[0,colors[0]],[.05,colors[1]],[.11,colors[4]],[.15,colors[1]],[.31,colors[4]],[.35,colors[1]],[.41,colors[2]]])
   plane(a+r,p+r,b-r,q-r,col)
  for(let s of [-1,1]){
   for(let i=0;i<d*8-1;i++){
    const v=p+.11+i*.125,u=s<0?a:b
    dash(u,v,s*(.08+.06*hash(i,s)),i%2?sand:'#e2a058')
   }
   const z=s<0?p+.23:q-.23,n=Math.round(w*3)-1
   for(let i=0;i<=n;i++){
    const u=a+.23+(w-.46)*i/n
    g.poly([...map(u-.102,z),...map(u,z-.075),...map(u+.102,z),...map(u,z+.075)],i%2?colors[4]:'#ffd786')
   }
   for(let i=1;i<d*2-1;i++){
    const u=s<0?a+.23:b-.23,v=p+.27+i*.45
    g.poly([...map(u-.08,v),...map(u,v-.12),...map(u+.08,v),...map(u,v+.12)],colors[5])
   }
  }
  for(let i=0;i<w*d*13;i++){
   const u=a+.43+hash(i,6)*(w-.98),v=p+.46+hash(i,8)*(d-.93)
   dash(u,v,.03+hash(i,7)*.09,i%2?'#6020382e':'#ffd37925')
  }
  // A cross-stitch band either side of the central table or bed.
  for(let s of [-1,1])for(let u=-1;u<=1;u++){
   const v=y+s*(d*.5-.58),a=x+u*.68
   for(let j of [-1,1])g.line(...map(a+j*.22,v),...map(a,v+s*.11),colors[3])
   g.poly([...map(a-.09,v),...map(a,v-.07),...map(a+.09,v),...map(a,v+.07)],colors[4])
  }
 }
 if(large){
  // Staggered flagstones in the kitchen. Keep the joints quieter than the stove.
  const a=3.5,b=-5.5
  plane(a-.08,C,B,b+.07,wood,ink)
  for(let j=0;j<5;j++)for(let x=a-(j%2)*.46;x<B;x+=.91){
   const u=Math.max(a,x),v=Math.min(B,x+.91),y=C+j*.6
   if(v-u<.05)continue
   const col=['#b68a70','#b9977b','#cb9c78','#c79c81'][Math.floor(hash(j,x*100)*4)]
   plane(u,y,v,y+.6,col,'#8a5c52')
   dash(u+.03,y+.045,v-u-.06,'#e7bc8c')
   if(v-u>.43){dash(u+.1,y+.48,.13,'#ab7e65');dash(u+.16,y+.43,.21,'#d8ad83')}
  }
  rug(-3.5,-5.82,3.54,2.89,teal)
 }
 rug(0,-3,5.72,2.55,R)
 for(let i=0;i<4;i++){
  plane(A,C,B,C+.76-i*.17,'#37152b21')
  plane(A,C,A+.59-i*.14,D,'#34193120')
  if(!iso)plane(B-.55+i*.13,C,B,D,'#351b3221')
 }
 // Four patches of sunlight per window, interrupted by the mullions and
 // broken into short runs along the shaded edge as on the outdoor paths.
 if(!night&&sky.weather==='sun'){
  const beam=(u,v,side)=>{
   const pt=(a,b)=>side?map(u+b,v+a+b*.28):map(u+a+b*.32,v+b)
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const a=(i-1)*.61+.04,b=.18+j*1.02
    for(let k=0;k<30;k++){
     const z=b+k*.031,r=hash(i+j*13,k)
     const fade=j&&k>14?(k-14)*.022:0
     const start=a+fade*r,end=a+.53-fade*hash(k,i,13)
     if(start<end)g.line(...pt(start,z),...pt(end,z),j?k>15?'#ffe4942a':'#ffe5944e':'#ffe49758')
    }
   }
  }
  if(iso){beam(A+2*B*.29,C,false);beam(A,C+(h+1)*.28,true)}
  else for(const s of [-1,1])beam(s*B*.492,C,false)
 }
 // Match the teal front door and brass handle on the other side.
 plane(-.66,-.25,.66,D,teal[0],dark);plane(-.59,-.19,.59,D,teal[2],teal[4])
 for(const u of [-.45,.45])g.line(...map(u,-.18),...map(u,D),teal[3],2)
 const u=.15,v=.12
 g.poly([...map(-u,v),...map(0,v-u),...map(u,v),...map(0,v+u)],sand,teal[1])
 g.box(...map(-.03,v-.03),2,2,teal[2])
}
export function cabin(g,o,m,sky,night){
 const {map,l,h}=m,A=-l-.5,B=l+.5,C=-h-.5,D=.5
 const R=tiles[o.style],large=o.level===2,winter=sky.season===3
 const [x,y]=map(A,C),[left,bottom]=map(A,D),[right]=map(B,C)
 const corners=[...map(A,C),...map(B,C),...map(B,D),...map(A,D)]
 for(let i=0;i<3;i++)g.poly(corners.map((v,j)=>v+(j%2?23-i*4:11-i*3)),'#20183140')
 floor(g,m,R,sky,night,large)
 if(iso)wall(g,left,bottom,x-left,-.5,R,sky,night,large,true)
 wall(g,x,y,right-x,iso?.5:0,R,sky,night,large,false)
 if(!iso){
  for(const [u,d] of [[x,-1],[right,1]]){
   const a=d<0?u-12:u-2
   g.box(a,y-56,15,bottom-y+66,dark)
   g.box(a+2,y-54,11,bottom-y+62,wood)
   g.box(a+3,y-53,7,bottom-y+58,bark)
   g.box(a+3,y-53,2,bottom-y+58,honey)
   for(let j=y-52;j<bottom;j+=32){
    g.box(a+1,j,13,4,dark);g.box(a+2,j,11,2,'#624048');g.box(a+4,j,2,1,sand)
    g.box(a+7,j+9,1,11,wood)
   }
   for(const b of [y-52,bottom-47])ivy(g,u+d*9,b,d,6)
  }
 }else{
  const [u,v]=map(B,D)
  foundation(g,u,v,right-u,-.5,R,winter,false)
 }
 foundation(g,left,bottom,map(B,D)[0]-left,iso?.5:0,R,winter,true)
}
