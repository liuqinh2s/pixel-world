import {surface} from './pixels.js'
import {dirs,at,key,project,iso,hash} from './world.js'
const ink='#302036',shade='#623641',iron='#41617d',silver='#9bc3cb',light='#fff1bc',gold='#ffba45',copper='#c36536',blue='#33c4ee',foam='#b6fffb',teal='#0f6179'
const field=t=>t==='bed'||t==='ripe'
// Sample one continuous field in world pixels. A missing diagonal cuts a
// concave corner. An exposed pair of sides rounds off a convex corner.
// Connected plots never have a frame or a one-pixel crack between them.
const plots=new Map()
const soilPalettes=[
 [0x61372f,0x83442d,0xa65b35,0xbf7140,0xd48549,0xe69b56,0xffbf70,0x925131],
 [0x432737,0x593039,0x703e38,0x87503e,0x9f6445,0xb27a53,0xd1996a,0x69403b]
]
// The edge of a soaked patch can run through an unbroken strip of soil.
// Interpolate the four nearest moisture samples in ground coordinates. The
// same ripple and clod span both sides of a shared edge, in either view.
const damp=[0x52302e,0x703936,0x904d39,0x9e573f,0xb66c47,0xce804d,0xecab65,0x804434]
const soak=t=>t*t*(3-2*t)
function wetTone(u,v,X,Y,wet,neighbors,ink,p,n){
 if(!neighbors&&!wet)return soilPalettes[0][ink]
 const a=neighbors&(u<0?2:1)?1:0,b=neighbors&(v<0?8:4)?1:0
 const corner=neighbors&(v<0?(u<0?128:32):(u<0?64:16))?1:0
 if(wet&&a&&b&&corner)return soilPalettes[1][ink]
 if(!wet&&!a&&!b&&!corner)return soilPalettes[0][ink]
 const x=soak(Math.abs(u)/28),y=soak(Math.abs(v)/28)
 const water=((wet?1-x:0)+a*x)*(1-y)+(b*(1-x)+corner*x)*y
 // A slight bias towards dry earth keeps two diagonal splashes apart.
 const grain=Math.sin(X*.34+Y*.14)*.75+Math.sin(Y*.51-X*.11)*.68+(p-.5)*1.9+(n-.5)*.6
 const edge=(water-.59)*19+grain
 return edge<-.68?soilPalettes[0][ink]:edge<.66?damp[ink]:soilPalettes[1][ink]
}
export function soilPixels(col,row,mask,wet,skew,neighbors=0){
 const width=skew?48:28,height=skew?24:28
 const data=new Uint8ClampedArray(width*height*4)
 const turn=skew?1:0
 // The same integer sample is shared by either end of a long furrow.
 const uneven=(a,b)=>1.35+hash(a>>2,b>>2,231)*1.9+hash(a>>1,b>>1,53)*1.5
 function depth(u,v,X,Y){
  const left=u<0,up=v<0,side=mask&(left?2:1),end=mask&(up?8:4)
  const dx=14-Math.abs(u),dy=14-Math.abs(v)
  const rim=uneven(X,Y)+.58*Math.sin(X*.27+Y*.11)+.5*Math.sin(Y*.25-X*.13)
  if(!side&&!end){
   const radius=12.5+1.2*hash(col,row,65)
   const a=Math.min(0,dx-radius),b=Math.min(0,dy-radius)
   return radius-Math.hypot(a,b)-rim
  }
  // Arc the exposed edge slightly inwards as it meets an inside bend.
  if(!side)return dx-rim-(mask&(up?(left?128:32):(left?64:16))?Math.max(0,4-dy)*.38:0)
  if(!end)return dy-rim-(mask&(up?(left?128:32):(left?64:16))?Math.max(0,4-dx)*.38:0)
  if(mask&(up?(left?128:32):(left?64:16)))return 20
  return Math.hypot(dx,dy)-rim-1.5
 }
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const x=i+.5-width/2,y=j+.5-height/2
  const u=skew?x*7/12+y*7/6:x,v=skew?-x*7/12+y*7/6:y
  if(u< -14||u>=14||v< -14||v>=14)continue
  const X=Math.floor(u)+col*28,Y=Math.floor(v)+row*28
  const z=depth(u,v,X,Y),p=hash(X>>1,Y>>1,11),n=hash(X,Y,17)
  const face=v+(turn?u:0)
  let ink
  if(z<0){
   // Loose earth just outside the edge, with occasional blades of grass.
   if(z< -2.5||p<.8||n<.25)continue
   ink=n>.73?5:2
  }else if(z<1.05)ink=face>0?0:1
  else if(z<2.25)ink=face>0?1:p>.42?5:4
  else{
   const band=Math.floor((Y+14)/7)
   const meander=Math.sin(X*.19+band*4)*.9+Math.sin(X*.47+band)*.47
   const m=Math.floor(Y+4200+meander)%7,clod=hash(X>>2,band,74)
   ink=[2,2,3,4,4,3,3][m]
   if(m<2&&clod<.16)ink=3
   if(m===0&&clod>.47&&n>.14)ink=1
   if((m===3||m===4)&&p>.62)ink=5
   if(p>.82&&n>.77)ink=6
   else if(p<.12&&n<.57)ink=7
   if(z<3&&p>.56)ink=3
  }
  const tone=wetTone(u,v,X,Y,wet,neighbors,ink,p,n),k=4*(j*width+i)
  data[k]=tone>>16;data[k+1]=tone>>8&255;data[k+2]=tone&255;data[k+3]=255
 }
 return {data,width,height}
}
export function till(g,w,x,y,o){
 let mask=0,neighbors=0
 for(let i=0;i<8;i++){
  const other=at(w,o.x+dirs[i][0],o.y+dirs[i][1])
  if(!field(other?.t))continue
  mask|=1<<i
  if(other.moist>0)neighbors|=1<<i
 }
 const wet=o.moist>0
 // Two independent eight-way masks, plus the centre and projection bits.
 // Keep the world key out of 32-bit operations on large maps.
 const id=key(o.x,o.y)*262144+mask+neighbors*256+(wet?65536:0)+(iso?131072:0)
 let img=plots.get(id)
 if(!img){
  const {width,height,data}=soilPixels(o.x,o.y,mask,wet,iso,neighbors)
  const ctx=surface(width,height),map=ctx.createImageData(width,height)
  map.data.set(data);ctx.putImageData(map,0,0);img=ctx.canvas
  if(plots.size>=768)plots.delete(plots.keys().next().value)
  plots.set(id,img)
 }
 g.c.drawImage(img,Math.round(x-img.width/2),Math.round(y-img.height/2))
}
// Aiming and queued pours use broken water rings. Full tile highlights
// obscure which furrows are already wet, especially with the can equipped.
export function waterRing(g,x,y,ok){
 const r=iso?15:11,h=iso?7:10
 const color=ok?'#baffff':'#ff9275'
 g.ellipse(x,y,r,h,ok?'#6be4f62e':'#ff67392e')
 g.box(x-4,y-h,9,1,color);g.box(x-4,y+h,9,1,color)
 for(const side of [-1,1]){
  g.box(x+r*side,y-2,1,5,color)
  for(const sign of [-1,1]){
   g.box(x+(r-1)*side,y+(sign<0?-4:3),1,2,color)
   g.box(x+(side<0?-7:5),y+(h-1)*sign,3,1,color)
  }
 }
}
export function device(g,t,v){
 const {box:b,line:l,ellipse:e,dot,poly}=g
 const bolt=(x,y)=>{e(x,y,2,2,shade);b(x-1,y-1,3,3,gold);dot(x-1,y-1,light)}
 if(t==='pipe'){
  b(-5,-4,11,8,shade);b(-5,-4,11,5,copper);b(-5,-4,11,1,gold)
  for(const x of [-5,3]){b(x,-5,3,9,iron);b(x,-5,2,4,silver);dot(x,-5,light)}
  b(-2,-2,5,3,ink);b(-1,-2,3,2,silver);return true
 }
 if(t==='pump'){
  // Turquoise cast-iron body, brass flanges and a moving wooden paddle wheel.
  b(-11,-4,23,6,shade);b(-10,-3,22,3,copper);b(-10,-3,22,1,gold)
  b(0,-20,10,17,ink);b(1,-20,8,16,teal);b(2,-19,2,14,blue)
  for(const y of [-19,-8]){b(-1,y,12,3,shade);b(-1,y,12,2,copper);b(0,y,5,1,gold)}
  b(2,-25,6,6,shade);b(2,-25,4,5,copper);b(2,-25,1,5,gold)
  b(-6,-26,15,4,shade);b(-6,-26,15,2,gold);b(-5,-26,7,1,light);b(-7,-26,3,6,copper)
  b(-7,-22,3,1,gold);e(-4,-10,9,9,ink);e(-4,-10,8,8,copper);e(-4,-10,6,6,shade)
  for(let j=0;j<8;j++){
   const a=(j+v/5)*Math.PI/4,u=Math.cos(a),q=Math.sin(a)
   l(-4,-10,-4+u*7,-10+q*7,copper,2)
   b(-5+u*8,-11+q*8,3,3,gold);b(-5+u*8,-11+q*8,2,1,light)
  }
  bolt(-4,-10);return true
 }
 if(t==='sprayer'||t==='rotor'){
  const big=t==='rotor',r=big?10:7
  e(0,0,7,3,ink);e(0,-1,6,2,iron);e(0,-2,6,2,big?gold:silver)
  b(-2,-12,5,11,teal);b(-1,-12,2,10,blue);b(-3,-6,7,2,copper);b(-3,-6,4,1,gold)
  for(const dir of [-1,1]){
   const x=dir*r*Math.cos(v*Math.PI/8),y=dir*r*Math.sin(v*Math.PI/8)*.46-12
   l(0,-12,x,y,shade,3);l(0,-12,x,y,big?gold:silver,2)
   b(x-1,y-2,4,4,iron);b(x-1,y-2,3,2,light)
  }
  bolt(0,-13);return true
 }
 if(t==='reaper'){
  b(-10,-10,21,11,ink);b(-11,-17,23,14,shade);b(-10,-16,21,12,copper)
  b(-10,-16,21,3,gold);b(-8,-15,10,1,light);b(6,-12,4,8,'#9f3833')
  poly([-10,-24,1,-24,-1,-17,-8,-17],iron,ink);b(-11,-24,14,3,silver);b(-10,-24,12,1,light)
  for(const x of [-8,-4,0]){l(x,-3,x-1,-10,gold,2);l(x-2,-9,x,-7,light)}
  b(4,-21,5,5,ink);b(5,-20,3,4,teal)
  b(-12,-5,25,4,iron);b(-11,-5,23,1,silver)
  for(let i=-10;i<12;i+=4){b(i,-4,2,6,silver);b(i,-4,1,5,light)}
  bolt(7,-9);return true
 }
 return false
}
export function plumbing(g,o,x,y,t){
 for(let i=0;i<4;i++){
  if(!(o.mask&1<<i))continue
  const [u,v]=project(...dirs[i]),a=x+u/2,b=y+v/2
  for(const [k,n,c] of [[-3,7,ink],[-2,5,copper],[-2,2,gold],[-1,3,o.flow?teal:shade],[-1,2,o.flow?blue:iron]])
   g.line(x+k,y+k,a+k,b+k,c,n)
  if(o.flow){const q=t*1.8%1;g.box(x+u*q/2,y+v*q/2-1,2,1,foam)}
 }
}
export function machineMotion(g,o,x,y,t){
 const {box,dot,line}=g
 if(o.t==='reaper'){
  box(x+5,y-20,3,3,o.state==='full'||o.state==='box'?'#ff6050':'#aafa5d')
  if(o.state==='run')for(let i=0;i<5;i++)dot(x-9+i*4,y-5+(t*12+i)%4,light)
  return
 }
 if(o.t==='pipe'){box(x-1,y-2,3,2,o.flow?blue:iron);return}
 if(o.t==='pump'){if(o.flow)box(x-6,y-19+Math.floor(t*6)%3,2,2,foam);return}
 if(o.t!=='sprayer'&&o.t!=='rotor')return
 if(!o.flow){box(x-1,y-14,3,3,'#ff663d');return}
 const r=o.t==='rotor'?2.15:1.15
 for(let j=0;j<16;j++){
  const f=(t*1.64+j/8)%1,a=(t-f/1.64)*Math.PI+(j<8?0:Math.PI)
  const [u,v]=project(Math.cos(a)*r,Math.sin(a)*r)
  const dx=x+u*(.24+.76*f),dy=y+v*(.24+.76*f)-13*(1-f)-37*f*(1-f)
  box(dx,dy,2,2,'#39caf1c0');dot(dx,dy,foam)
  if(f>.9)line(dx-2,dy+2,dx+2,dy+2,'#cefff6ba')
 }
}
