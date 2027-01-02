// Room wood is cut from the same warm ramp as the camp bench. Pigments
// come from the island. Only the interiors of the four walls are drawn.
import {paint,surface,bark as B,tan as T,sage as G,dark} from './pixels.js'
import {clamp,hash,iso,noise} from './world.js'
import {flowers,tiles} from './lodge-art.js'
import {pigments} from './terrain.js'
const {lake,plank,sand:straw,fir,slate}=pigments
const [,ink,wood,bark,honey,sand]=B,milk=T[6]

// Ivy trails down from a clay pot. Paint clusters of overlapping leaves,
// leaving the stem in shadow where one cluster tucks under another.
function ivy(g,x,y,dir,n){
 for(let j=0;j<n;j++){
  const u=x+dir*Math.round(Math.sin(j)*2),v=y+j*3
  g.line(u,v,u-dir,v+4,fir[0])
  for(let s of [-1,1]){
   const a=u+s*(j+1===n?1:3),b=v+(s>0?2:0)
   g.ellipse(a,b,3,2,fir[0]);g.ellipse(a-1,b-1,2,2,fir[2+j%2])
   g.box(a-2,b-2,2,2,G[3+(j+1)%2]);g.dot(a-2,b-2,G[5])
  }
 }
}
function windowArt(g,x,R,sky,night,west){
 const {box,line,ellipse,poly}=g
 // Each pane has a cool upper shadow and a few broken reflections.
 const glass=night?['#152038','#233351','#365375','#507489','#94bcc2']:
  sky.weather==='sun'?[lake[1],lake[3],lake[5],lake[6],'#f5ffdb']:
  ['#355169','#527c92','#89aeb0','#afcfc4','#d8e4cf']
 box(x-24,-42,51,41,'#482d3e66')
 box(x-22,-43,45,38,ink);box(x-21,-42,43,35,bark)
 box(x-20,-41,41,34,sand);box(x-19,-40,39,32,dark)
 for(const a of [-18,1])for(const b of [-39,-23]){
  const u=x+a
  box(u,b,17,14,glass[0]);box(u+1,b+1,16,12,glass[1])
  box(u+1,b+4,16,10,glass[2]);box(u+1,b+8,16,6,glass[3])
  box(u+1,b+10,16,4,glass[2]);box(u+2,b+9,13,2,glass[3])
  const off=(a>0?2:0)+(b===-23?0:1)
  for(let j=0;j<8;j++)box(u+2+j+off,b+10-j,2+(j<4?2:0),1,glass[4])
  line(u+6+off,b+11,u+10+off,b+7,glass[4])
 }
 box(x,-39,1,30,honey);box(x-18,-25,37,1,sand)
 box(x-26,-45,53,3,ink);box(x-25,-45,51,1,sand)
 for(const s of [-1,1]){
  const u=x+s*21
  ellipse(u+5*s,-44,2,2,ink);box(u+s*5-1,-45,2,2,T[4])
  poly([u+s*3,-43,u-s*12,-43,u-s*10,-36,u-s*4,-29,u-s*2,-23,u-s*6,-11,u-s*3,-10,u+s*2,-11,u+s*4,-12,u+s*2,-23],R[1],ink)
  poly([u+s*2,-42,u-s*10,-42,u-s*5,-31,u,-24,u+s*2,-32],R[3])
  line(u-s*8,-42,u-s*4,-34,R[4],2);line(u-s*3,-42,u,-32,R[2],2)
  line(u,-21,u-s*3,-13,R[3],2);line(u-s,-17,u-s*4,-12,R[4])
  box(u-3,-24,7,3,ink);box(u-2,-24,5,2,honey);box(u-2,-24,3,1,T[5])
 }
 box(x-25,-10,51,5,ink);box(x-24,-10,49,3,bark)
 box(x-24,-10,49,1,straw[4]);box(x-23,-9,35,1,honey)
 // A sprig in a bottle sits on the inside sill.
 if(west)return
 box(x+8,-15,6,5,lake[0]);box(x+9,-14,3,4,lake[3]);box(x+9,-14,1,2,lake[5])
 box(x+10,-17,2,2,lake[1]);line(x+11,-17,x+9,-21,fir[0])
 ellipse(x+8,-21,2,1,G[3]);box(x+11,-20,3,2,G[4])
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
   box(u,y-2-h,3,h,dark);box(u,y-2-h,2,h-1,[lake[2],honey,'#bf5040',lake[1]][i]);box(u,y-h,2,1,sand)
  }
 }
 const q=x+(variant?10:-9)
 if(!kitchen){
  ellipse(q,y-6,5,4,ink);ellipse(q,y-6,4,4,lake[2]);box(q-3,y-7,2,3,lake[4])
  flowers(g,q-5,y-10,4);ivy(g,q+(variant?6:-6),y-10,variant?1:-1,5)
 }else for(const a of [-12,-4,6,12]){
  box(x+a-2,y-9,6,7,dark);box(x+a-1,y-8,4,5,a>0?lake[2]:wood)
  box(x+a-2,y-10,6,2,honey);box(x+a-1,y-7,3,2,milk)
 }
}
// Copy a vertical strip at integer offsets. In the diamond view even the
// windows, shelves and cornice follow the wall's exact two-to-one pitch.
function strip(c,src,x,y,slope){
 if(!slope){c.drawImage(src,x,y);return}
 for(let i=0;i<src.width;i++)c.drawImage(src,i,0,1,src.height,x+i,y+Math.round(i*slope),1,src.height)
}
function beam({box},u){
 box(u-4,-49,9,51,ink);box(u-3,-48,6,47,wood);box(u-3,-44,4,43,bark)
 box(u-3,-41,1,31,honey);box(u-2,-32,1,7,honey)
 for(const y of [-47,-8]){
  box(u-5,y,11,6,ink);box(u-4,y+1,8,3,wood);box(u-4,y+1,7,1,honey)
  box(u+1,y+2,2,2,dark);box(u+1,y+2,1,1,sand)
 }
}
function lintel({box},u,v,w){
 box(u,v,w,11,dark);box(u+1,v+1,w-2,8,wood);box(u+1,v+1,w-3,4,bark)
 box(u+1,v+1,w-3,1,honey)
 for(let j=2;j<w-15;j+=21){
  const a=j+u+Math.floor(hash(j,w)*6)
  box(a,v+2,5+hash(w,j,3)*9,1,honey);box(a+6,v+3,6,1,honey)
  box(a+5,v+5,9,1,bark);box(a-1,v+6,7,1,bark)
  if(hash(w,j,5)<.42){box(a+1,v+4,4,2,wood);box(a+2,v+4,2,1,ink)}
 }
}
function wall(g,x,y,w,slope,R,sky,night,large,west){
 const ctx=surface(w+15,65),d=paint(ctx,7,60),{box,line}=d
 box(0,-50,w+1,53,dark)
 // Limewashed upper wall. Mottle the plaster in little stepped islands,
 // with larger areas in shade under the beam and near the end posts.
 for(let j=0;j<35;j++)for(let i=0;i<w;){
  const span=1+Math.floor(hash(i,j,724)*4)
  const z=noise(i/28,j/15,33)*2.3+noise(i/9,j/5,20)*1.3+1.8
      -(j<6?(6-j)*.52:0)-(i<10||i>w-10?.89:0)-(west?.8:0)
  box(i,j-49,Math.min(w-i,span),1,straw[clamp(Math.floor(z),0,5)])
  i+=span
 }
 box(0,-16,w,15,wood)
 for(let i=0;i<w;i+=8){
  const q=Math.min(7,w-i)
  box(i,-14,q,12,hash(i,w,9)>.52?bark:plank[3])
  box(i,-14,1,11,honey);box(i+3,-13,1,hash(w,i)*8,plank[4])
 }
 box(0,-17,w,4,ink);box(0,-17,w,2,bark);box(0,-17,w,1,sand)
 box(0,-5,w,7,dark);box(0,-5,w,4,wood);box(0,-5,w,1,honey)
 box(0,-50,w,8,'#55232c6b');box(0,-50,w,5,'#49263778')
 const windows=iso?[Math.round(w*(west?.72:.29))]:[Math.round(w*.254),Math.round(w*.746)]
 for(const u of windows){
  for(const s of [-1,1])beam(d,u+s*31)
  windowArt(d,u,R,sky,night,west||!iso&&u<w/2)
 }
 for(const [u,s] of [[0,1],[w,-1]]){
  line(u,-25,u+s*20,-47,ink,5);line(u,-24,u+s*20,-46,bark,3)
  line(u,-23,u+s*20,-45,honey)
  beam(d,u)
 }
 if(!iso){
  cuckoo(d,w/2,R)
  if(large){
   rack(d,Math.round(w*.122),false,false)
   rack(d,Math.round(w*.878),true,true)
   // Two bundles of herbs on pegs by the stove.
   for(const a of [-40,39]){
    const u=w/2+a
    box(u-6,-41,14,3,wood);box(u-5,-41,12,1,honey)
    for(const s of [-1,1]){
     const b=u+s*4,v=-31+(s<0?3:0)
     line(b,-40,b,v,ink);line(b+1,-39,b+1,v,bark)
     if(a<0)ivy(d,b,v,s,3)
     else for(let i=-1;i<=1;i++){
      const q=b+i*2
      line(b,v-3,q,v+3,wood);d.ellipse(q,v+4,2,3,honey)
      box(q-1,v+2,2,3,straw[4]);box(q-1,v+4,1,4,straw[2])
     }
     box(b-2,v-2,5,2,honey);box(b-1,v-2,2,1,T[5])
    }
   }
  }else{
   const u=24
   line(u,-48,u-7,-34,ink);line(u,-48,u+7,-34,ink)
   d.ellipse(u,-33,8,6,ink);d.ellipse(u,-33,7,5,wood)
   box(u-6,-32,12,2,honey);flowers(d,u-7,-34,6);ivy(d,u-5,-34,-1,4)
   rack(d,w-24,false,true)
  }
 }else if(west)rack(d,Math.round(w*.31),false,false)
 else if(large)rack(d,Math.round(w*.79),true,true)
 else cuckoo(d,Math.round(w*.72),R)
 lintel(d,-5,-57,w+11)
 for(const a of [0,w]){
  box(a-6,-59,13,14,dark);box(a-5,-58,11,9,wood);box(a-5,-58,10,6,bark)
  box(a-4,-58,8,1,sand);box(a-3,-55,4,1,wood)
  box(a+2,-51,2,2,ink);box(a+2,-51,1,1,T[5])
 }
 strip(g.c,ctx.canvas,x-7,y-60-Math.round(7*slope),slope)
}
function threshold(g,x,y,w,slope,door){
 const ctx=surface(w+15,29),d=paint(ctx,7,4),{box,line}=d
 box(-5,-1,w+11,15,'#1a1623')
 lintel(d,-5,-2,w+11)
 for(const u of [0,w,...(door?[w/2-24,w/2+24]:[])]){
  box(u-5,-3,11,15,dark);box(u-4,-2,9,10,wood);box(u-4,-2,8,7,bark)
  box(u-4,-2,8,2,honey);box(u-3,-2,5,1,sand);box(u-1,2,3,1,wood)
 }
 if(door){
  const mid=w/2
  box(mid-18,-3,37,23,dark)
  for(let i=0;i<3;i++){
   const u=mid-17+i,b=-2+i*6
   box(u,b,2*(mid-u)+1,5,wood);box(u,b,2*(mid-u)+1,3,i===0?honey:bark)
   box(u+1,b,2*(mid-u)-2,1,i===0?sand:honey)
  }
  for(const s of [-1,1]){
   line(mid,12,mid+s*5,7,ink,3);line(mid,11,mid+s*5,6,milk,2)
  }
 }
 strip(g.c,ctx.canvas,x-7,y-4-Math.round(7*slope),slope)
}

// The same bands of pigment and patches of wear as the dock and the
// footpaths. Work backwards from the screen pixel so there are no cracks
// between neighbouring planks in either projection.
const oak=[ink,wood,plank[2],plank[3],plank[4],'#ce884b',plank[5],plank[6],straw[1],straw[2],straw[3],straw[4],straw[5],straw[6]].map(a=>parseInt(a.slice(1),16))
function decking(g,m,sun){
 const {map,l,h}=m,[left,top]=map(-l-.5,-h-.5),[start]=map(-l-.5,.5)
 const w=(2*l+1)*32,d=(h+1)*32,ctx=g.c,{width,height}=ctx.canvas
 const img=ctx.createImageData(width,height),a=img.data
 const lightPatch=(x,y)=>{
  const u=Math.abs(x-y*.39),v=y+3
  const edge=Math.min(24-u,u-1,v-7,88-v,Math.abs(v-43)-2)
  return edge<0?0:Math.min(1,edge*.5)*clamp((99-v)/48,0,1)
 }
 const slats=[]
 for(let j=0;j<d;j+=12){
  const row=new Array(w)
  let u=0
  while(u<w){
   const len=44+Math.floor(hash(u,j,727)*52),end=Math.min(w,u+len+(u===0?-26:0))
   const v=w-end<14?w:end
   const knot=hash(u,j,927)<.35&&v-u>33
   const board={start:u,end:v,j,value:hash(u,j,18)*1.02-.52,knot:knot?Math.floor((v+u)*.5):null}
   row.fill(board,u,v)
   u=v
  }
  slats.push(row)
 }
 for(let py=top;py<top+m.height;py++)for(let px=start;px<start+m.width;px++){
  const X=px-left,Y=py-top
  const x=iso?Math.floor((X+Y*2)*2/3):X,y=iso?Math.floor((Y*2-X)*2/3):Y
  if(x<0||x>=w||y<0||y>=d)continue
  const board=slats[Math.floor(y/12)][x],r=y-board.j,q=x-board.start
  const grain=noise(x/14,y/2.4,91),patch=noise(x/45,y/32,98),stain=noise(x/19,y/12,325)
  const edge=Math.min(x,w-x,y,d-y+6)
  const glow=sun?(iso?lightPatch(x-w*.29,y)+lightPatch(y-d*.28,x):lightPatch(x-w*.254,y)+lightPatch(x-w*.746,y)):0
  let tone=4.6+board.value+patch*2.4+stain*1.5+(grain-.5)*1.8
  tone+=glow*(4.6+stain*.8)
  tone-=clamp((25-edge)/25,0,1)*(2.45+stain)
  if(q===0||r===0)tone-=grain<.42?.85:1.86
  else if(r===1&&grain>.47||q===1&&r<7)tone+=1.2
  else if((q===3||x===board.end-4)&&r===5&&stain>.56)tone-=3
  else if(r===10&&grain<.4)tone-=.52
  if(board.knot!==null){
   const i=Math.abs(x-board.knot),j=Math.abs(r-6)
   if(i<=2&&j<1)tone-=2.6
   else if(i+j*3===8||i+j*3===9)tone+=r>5?.81:-1.12
  }
  const k=4*(py*width+px),color=oak[clamp(Math.floor(tone),0,oak.length-1)]
  a[k]=color>>16;a[k+1]=(color>>8)&255;a[k+2]=color&255;a[k+3]=255
 }
 ctx.putImageData(img,0,0)
}

function floor(g,m,R,large){
 const {map,l,h}=m,A=-l-.5,B=l+.5,C=-h-.5,D=.5
 const plane=(a,b,c,d,col,edge)=>g.poly([...map(a,b),...map(c,b),...map(c,d),...map(a,d)],col,edge)
 const dash=(x,y,w,col)=>g.line(...map(x,y),...map(x+w,y),col)
 // Rounded dyed rushes. Each course follows the last all the way around.
 // Change the yarn near a bend, so the silhouette breaks in short tufts.
 function rug(cx,cy,w,d,k){
  const end=Math.min(d*.43,w*.35),straight=w/2-end
  function ring(inset,drop,color,stitch){
   const points=[]
   const radius=end-inset,depth=d/2-inset
   for(const side of [1,-1]){
    for(let i=-16;i<=16;i++){
     const angle=i*Math.PI/32
     const x=cx+side*(straight+radius*Math.cos(angle))
     const y=cy+drop+side*depth*Math.sin(angle)
     points.push(...map(x,y))
     if(stitch&&i%2===0){
      const r=.025+hash(i,side)*.035
      g.line(...map(x,y),...map(x+side*r*Math.cos(angle),y+side*r*Math.sin(angle)),i%4?k[1]:k[3])
     }
    }
   }
   g.poly(points,color)
  }
  ring(0,.08,'#48273177');ring(0,0,k[0],true)
  for(const [i,col] of [[.055,k[2]],[.11,k[4]],[.18,k[1]],[.23,straw[2]],[.26,k[1]],[.31,k[2]]])ring(i,0,col)
  for(let j=0;j<d*16-11;j++){
   const y=cy-d/2+.36+j*.0625
   for(let i=0;i<w*6-4;i++){
    const x=cx-w/2+.32+i/6+.065*(j%2),light=noise(i*.22,j*.21,17)+hash(j,i,2)*.41
    const off=Math.max(0,Math.abs(x-cx)-straight)
    if((off/(end-.41))**2+((y-cy)/(d/2-.38))**2>1)continue
    if(light>.8||light<.52)dash(x-.07,y,.05+hash(i,j)*.087,(light>.8?k[4]:k[1])+'73')
   }
  }
  for(let s of [-1,1]){
   const y=cy+s*(d/2-.155)
   for(let x=-straight;x<straight-.1;x+=.18)dash(cx+x,y,.082,hash(x*79,s)>.33?k[5]:k[3])
  }
 }
 if(large){
  // Each hearth stone gets a light-catching shoulder and a chipped corner.
  const a=3.5,b=-5.5
  plane(a-.04,C,B,b+.03,slate[0],ink)
  for(let j=0;j<5;j++)for(let x=a-(j%2)*.5;x<B;x++){
   const u=Math.max(a,x),v=Math.min(B,x+1),y=C+j*.6
   const col=slate[2+Math.floor(hash(j,x*100)*2)]
   plane(u,y,v,y+.6,col,slate[1])
   plane(u+.04,y+.065,v-.09,y+.495,slate[4])
   dash(u+.04,y+.04,v-u-.19,slate[6])
   dash(u+.07,y+.10,.17,slate[5]);dash(v-.25,y+.36,.18,slate[3])
   dash(u+.04,y+.43,.15,col)
  }
  rug(-3.5,-5.72,3.44,2.85,fir)
 }
 rug(0,-3,5.86,2.47,lake)
 // Deepest shadow lies directly under the baseboards.
 for(const n of [.23,.1]){
  plane(A,C,B,C+n,'#4621334d');plane(A,C,A+n,D,'#46213344')
  if(!iso)plane(B-n,C,B,D,'#46213344')
 }
 // The door mat picks up the chosen upholstery.
 plane(-.65,-.26,.65,D,R[0],ink);plane(-.59,-.21,.59,D,R[2])
 for(const u of [-.47,.47])g.line(...map(u,-.18),...map(u,D),straw[2],2)
 for(let j=0;j<4;j++)dash(-.32,-.11+j*.15,.64,R[3])
}
export function cabin(g,o,m,sky,night){
 const {map,l,h}=m,A=-l-.5,B=l+.5,C=-h-.5,D=.5
 const R=tiles[o.style],large=o.level===2
 const [x,y]=map(A,C),[left,bottom]=map(A,D),[right]=map(B,C)
 decking(g,m,!night&&sky.weather==='sun')
 floor(g,m,R,large)
 if(iso)wall(g,left,bottom,x-left,-.5,R,sky,night,large,true)
 wall(g,x,y,right-x,iso?.5:0,R,sky,night,large,false)
 if(!iso){
  for(const [u,d] of [[x,-1],[right,1]]){
   const a=d<0?u-11:u-2
   g.box(a,y-55,14,bottom-y+61,dark);g.box(a+2,y-53,10,bottom-y+58,wood)
   g.box(a+3,y-52,6,bottom-y+55,bark)
   g.box(a+3,y-51,1,bottom-y+54,honey)
   for(let j=y-51;j<bottom;j+=41){
    g.box(a+1,j,12,6,ink);g.box(a+2,j,10,3,bark);g.box(a+3,j,9,1,honey)
    g.box(a+3,j+2,1,1,sand);g.box(a+5,j+9,1,12,honey);g.box(a+7,j+19,2,12,wood)
   }
  }
 }else{
  const [u,v]=map(B,D)
  // Square off the cut end of the post where the two sloped walls meet.
  g.box(x-7,y-61,15,11,dark);g.box(x-6,y-60,13,9,wood)
  g.box(x-5,y-60,11,5,honey);g.box(x-4,y-59,9,3,bark);g.box(x-2,y-58,5,1,wood)
  threshold(g,u,v,right-u,-.5,false)
 }
 threshold(g,left,bottom,map(B,D)[0]-left,iso?.5:0,true)
}
