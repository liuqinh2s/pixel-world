import {dirs,at,project,iso} from './world.js'
const ink='#302036',shade='#623641',iron='#41617d',silver='#9bc3cb',light='#fff1bc',gold='#ffba45',copper='#c36536',blue='#33c4ee',foam='#b6fffb',teal='#0f6179'
const field=t=>t==='bed'||t==='ripe'
// The soil is painted on the ground plane. Only exposed edges have a lip.
export function till(g,w,x,y,o){
 const {box,dot,line,poly}=g,wet=o.moist>0
 const [soil,furrow,top,speck]=wet?['#805044','#4c3037','#a96648','#c08051']:['#b87544','#824332','#dd9958','#ffd57e']
 const a=iso?[[0,-12],[24,0],[0,12],[-24,0]]:[[-14,-14],[14,-14],[14,14],[-14,14]]
 if(iso)poly(a.flatMap(([u,v])=>[x+u,y+v]),soil,soil)
 else box(x-14,y-14,28,28,soil)
 for(let i=-10;i<=11;i+=7){
  const [u,v]=project(-.44,i/28),[r,s]=project(.44,i/28)
  line(x+u,y+v,x+r,y+s,furrow,2);line(x+u,y+v+2,x+r,y+s+2,top)
  for(let l=0;l<3;l++){
   const q=((o.x*23+o.y*17+l*7+i*9)&31)/32
   box(x+u+(r-u)*q,y+v+(s-v)*q+3,2,1,l?top:speck)
  }
 }
 for(const [index,b] of [3,0,2,1].entries()){
  const [i,j]=dirs[b]
  if(field(at(w,o.x+i,o.y+j)?.t))continue
  const [u,v]=a[index],[r,s]=a[(index+1)%4]
  line(x+u,y+v,x+r,y+s,furrow,2);line(x+u,y+v-1,x+r,y+s-1,index===0||index===3?top:soil)
 }
 if(wet){box(x-7,y+3,4,1,'#a79886');dot(x+5,y-3,foam)}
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
