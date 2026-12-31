import {localAnimal,hasProduct,interpolate} from './wilds.js'
import {hash,key,clamp,iso,project} from './world.js'
import {ripples} from './harbor.js'
const ink='#31253c',cream='#fff5ce'
const frog={k:'#203637',g:'#509051',l:'#a6d840',w:'#ffe6a8',b:'#305d4b',f:'#e98c63',c:'#fff8c6'}
const frogRest=['...kk..kk...','..kclkkclk..','..klkllklk..','.kgllllllgk.','.kflgggglfk.','kggwwwwwwggk','klgbwwwwbglk','.kkgk..kgkk.','..kk....kk..']
const frogHop=['....kk..kk...','...kllkkllk..','..kglkllklk..','..kflgggglfk.','..kgwwwwwwgk.','..kglwwwwlgk.','.kgbgkkkkbgk.','kgkk.k..k.kkg','kk..........k']
const helix=['......k.k','..kkk.k.k','..kackkbk','.kakokgck','.kokagggk','kggwwwwwk','.kkkkkkk.']
const bee={k:'#442536',b:'#b57047',a:'#fd9d35',o:'#783c39',c:'#fff3a7',g:'#c99b5a',w:'#f6df8e'}
const dew={p:'#493678',r:'#8965d7',l:'#caa3ff',w:'#fff1dd',s:'#f8a5eb'}
const leap=['......ppp....','...pprrrpp..r','..prllllrrprl','.prwlllllrrrl','.pwpswwwsrrrl','..pwwwwrpp..r','....pppp.....']
export function signs(g,w,i,j,x,y,sky,tm){
 const {dot,box,line,ellipse}=g,k=key(i,j),e=w.eco,h=e.soil[k],d=e.cuts[k]
 const seed=hash(i,j,54)
 if(!w.tiles[k]&&e.ice){
  if(e.holes[k]){
   ellipse(x,y,9,5,'#fff8e7');ellipse(x,y-1,8,4,'#47698a');ellipse(x,y,7,3,'#225776')
   box(x-6,y,5,1,'#6ebacb');dot(x+3,y+1,'#b2edf1')
  }
  return
 }
 if(d&&w.tiles[k]!==8){
  if(!d.water){
   ellipse(x,y,9,5,'#6d3931');ellipse(x,y+1,8,4,'#a95e3c')
   line(x-7,y+3,x,y+4,'#eea850');box(x-4,y-2,5,1,'#7e4833')
   dot(x+3,y,'#eda056')
  }else if(d.linked){
   const a=tm*1.12+seed*9,u=a%1
   box(x-8+u*12,y+1,Math.round(1+Math.sin(u*Math.PI)*4),1,'#befff1')
   dot(x-6+u*14,y-1,'#dcfff1')
  }else{ellipse(x,y,6,2,'#48998e');box(x-5,y,5,1,'#8edef0')}
 }
 if(!h||!w.tiles[k])return
 if(h.wet>46&&!e.ice){
  ellipse(x,y+1,10,5,'#34243936')
  box(x-7,y+2,5,1,'#daf0c682');dot(x+5,y-2,'#faf5df')
 }else if(sky.hot&&h.tended&&!h.wet&&!d&&w.tiles[k]!==4){
  line(x-6,y-3,x-1,y,'#90522e83');line(x-1,y,x-3,y+3,'#8055309a');line(x-1,y,x+5,y+1,'#8055309a')
 }
 if(h.leaves||h.humus){
  for(let q=0;q<7;q++){
   const xx=x-10+Math.floor(hash(q,i,j)*19),yy=y-4+Math.floor(hash(q,j,i)*9)
   box(xx,yy,3,1,h.leaves?'#ac522d':'#7a522fc4')
   box(xx+1,yy-1,2,1,h.leaves?(q%2?'#e98934':'#ffe378'):'#986837b8')
  }
 }
}
export function colony(g,o,x,y,time,sky){
 const {box,line,dot,ellipse}=g
 if(hasProduct(o,time,sky)){
  if(o.t==='hive'||o.t==='apiary'){
   box(x+2,y-8,2,4,'#ffb525');ellipse(x+3,y-4,2,2,ink);ellipse(x+3,y-4,1,2,'#ffab19');dot(x+3,y-5,cream)
  }
  if(o.t==='saltLick')for(let i=-2;i<3;i++)ellipse(x+2*i,y-9-(i&1),2,2,i%2?'#ddba96':cream)
  if(o.t==='moleHole'||o.t==='cave'){ellipse(x+6,y,3,2,ink);ellipse(x+6,y-1,2,1,'#9697ae');box(x+5,y-2,2,1,cream)}
  if((time+o.x*13+o.y*8+3000)%3<.65){box(x+6,y-13,5,1,cream);box(x+8,y-15,1,5,cream)}
 }
 if(o.t==='lamp'&&o.off){box(x+2,y-19,7,9,ink);box(x+3,y-18,5,6,'#546173');box(x+4,y-17,1,4,'#85908c')}
 if(o.t==='lamp'&&o.beam){
  let [a,b]=project(...o.beam),l=Math.hypot(a,b)||1
  line(x+5,y-14,x+5+6*a/l,y-14+6*b/l,'#ffce63',2)
  box(x+4+7*a/l,y-15+7*b/l,3,3,cream)
 }
 if(o.t==='stump'||o.t==='fungus'){
  if(o.rot>=16||o.spore){
   box(x-6,y-3,4,2,'#5a7f35');box(x-5,y-4,3,1,'#b0bd4d');box(x+2,y-2,4,1,'#7c9833')
  }
  if(o.spore||o.mycelium)for(let i of [-3,0,2]){dot(x+i,y-6,cream);dot(x+i+1,y-5,cream)}
 }
 if(o.pollinated&&o.t!=='bush'){
  for(let [u,v] of [[-6,-7],[6,-5]]){
   box(x+u-2,y+v,5,1,cream);box(x+u,y+v-2,1,5,cream);dot(x+u,y+v,'#ffae29')
  }
 }
}
function glow(g,x,y,r,color='#d9ff62'){
 g.ellipse(x,y,r,r,color+'15');g.ellipse(x,y,r*.63,r*.63,color+'2a')
 g.box(x-1,y-1,3,3,color+'63');g.box(x,y-1,1,2,'#ffffa2');g.dot(x+1,y-1,'#ffffe6')
}
function swimmer(g,x,y,t,salt){
 let u=(t*.24+salt)%1,dx=Math.sin(t*1.6+salt),left=Math.cos(t*1.6+salt)>0
 const {box,line,ellipse,grid,dot}=g
 if(u<.73){
  const a=x+dx*6,b=y+Math.cos(t)*2
  ellipse(a,b,6,2,'#403f9cb5')
  box(a-3,b-1,6,1,'#beb6fc');box(a-2,b,4,1,'#c6f0ff')
  line(a+(left?3:-3),b,a+(left?8:-8),b+Math.sin(t*10)*2,'#a793ff',2)
  box(a-4,b+3,6,1,'#b5eaea97');dot(a+(left?-4:4),b-1,'#fff0ff')
  return
 }
 const f=(u-.73)/.27
 if(f<.66){
  const j=f/.66,h=18*4*j*(1-j)
  ellipse(x,y,6,1,'#23397887')
  grid(x+1-j*13,y-h-4,leap,dew)
  for(let i=1;i<=3;i++)dot(x+7+j*i,y-h/i+2,'#e5fffe')
 }else{
  ripples(g,x-5,y,(f-.66)*2.93,12,'#eafaff')
  for(let i=-2;i<=2;i++)box(x-4+i*(f-.6)*12,y-(1-f)*22+Math.abs(i),1,2,'#c4fcff')
 }
}
// The shoulders stay fixed on the breast. Separate wing shapes open during approach.
function egret(g,x,y,a,now,t,u){
 const leave=a.leaving?clamp((now-a.leaving)/3,0,1):0,land=a.leaving?0:clamp(1-(now-a.since)/4,0,1),flight=leave+land
 const {box,ellipse,line,poly,dot}=g
 const white='#fff9dd',blue='#b8dae0',leg='#4b4360'
 x+=Math.round(145*land*land-118*leave*leave)
 ellipse(x,y+1,10,2,'#30566068')
 if(!flight)ripples(g,x,y+1,t%1,9,'#a6ece0')
 y-=Math.round(flight*74)
 const p=now-a.meal,dip=p>=0&&p<1?Math.sin(p*3.14159):0
 const step=u<1?Math.round(2*Math.sin(u*12)):0
 const hx=x-7-Math.round(dip*4),hy=y-20+Math.round(dip*18)+Math.round(Math.sin(t*1.1))
 for(let i of [-1,1]){
  const foot=x+i*2+Math.round(12*flight)
  line(x+i*2,y-10,foot,y-1-i*step,leg)
  box(foot-2,y-i*step,3,1,'#ebad49')
 }
 poly([x-7,y-9,x-4,y-15,x+1,y-15,x+12,y-9,x+7,y-9,x+8,y-7,x-2,y-6],blue,leg)
 ellipse(x,y-11,6,3,white);box(x-5,y-10,9,1,blue)
 if(flight){
  const flap=[-5,-10,-14,-11,-5,1,6,3][Math.floor(t*9)%8]
  poly([x-4,y-12,x+2,y-13+flap,x+12,y-11+flap,x+9,y-9+flap,x+5,y-9+flap*.45,x+3,y-11],white,blue)
 }
 line(x-5,y-11,hx+2,hy+1,leg,4);line(x-4,y-11,hx+3,hy+1,white,2)
 ellipse(hx,hy,4,3,leg);ellipse(hx,hy,3,2,white)
 line(hx+2,hy-1,hx+6,hy,white)
 box(hx-9,hy+1,6,1,'#ba6c37');box(hx-8,hy,5,1,'#ffba36')
 dot(hx-2,hy,ink)
 if(p>1&&p<2.2)box(hx-6,hy,2,4,'#73c6e2')
}
// Draw the grounded visitors before the night tint. Only luminous insects and fish cross it.
export function wildlife(g,sim,screen,tm,emissive,reduced,spots=[]){
 const {w,time}=sim.data,{c,box,line,ellipse,dot,grid}=g
 for(const a of w.eco.visitors){
  if(localAnimal(a.kind))continue
  if((a.kind==='flies'||a.kind==='moth')!==emissive)continue
  const [tx,ty,u]=interpolate(a,time),salt=hash(a.home.x,a.home.y,161)
  let [x,y]=screen(tx,ty)
  if(x<-65||y<-58||x>c.canvas.width+62||y>c.canvas.height+65)continue
  const leaving=a.leaving?clamp((time-a.leaving)/(a.until-a.leaving),0,1):0
  const t=(reduced?0:tm)+salt*12
  c.globalAlpha=(1-leaving)*clamp((time-a.since)*1.8+.25,0,1)
  if(a.kind==='egret')egret(g,x,y,a,time,t,u)
  else if(a.kind==='flies'){
   const {x:wx,y:wy}=a.food,[fx,fy]=screen(wx,wy)
   if(sim.eco.fish(wx,wy,sim.sky)&&!sim.fishing)swimmer(g,fx,fy,t,salt)
   for(let i=0;i<10;i++){
    const v=hash(i,a.home.y,84),f=t*(.58+v*.41)+i*2.4,r=(1+Math.sin(i*3.81+t*.53+salt))*.5
    const ax=x+(fx-x)*r+Math.cos(f)*(7+i)+leaving*(i%2?20:-20)
    const ay=y+(fy-y)*r-6-Math.sin(f*1.41)*8-v*18-leaving*17
    c.globalAlpha=(1-leaving)*(.68+.32*Math.sin(t*2+i*1.18))
    if(!a.leaving)spots.push({x:ax,y:ay,bug:a})
    glow(g,ax,ay,3+Math.round((1+Math.sin(t*3.2+i*1.2))*2))
    if(i%3===0)box(fx+Math.cos(f)*7,fy+i-5,2,1,'#fff99997')
   }
  }else if(a.kind==='frog'){
   const z=4*u*(1-u),h=Math.round(z*9)
   ellipse(x,y,6,2,'#1b3b406b')
   if(a.meal&&time-a.meal<.34)line(x,y-h-3,x+(1-u)*9,y-1,'#ff9982',2)
   grid(x-6,y-h-8,h>1?frogHop:frogRest,frog)
   if(!w.tiles[key(a.x,a.y)]&&u===1)ripples(g,x,y+1,t%1,8,'#c7ffde')
  }else if(a.kind==='snail'){
   grid(x+Math.sin(t*.7)*4+1,y-5,helix,bee)
  }else if(a.kind==='moth'){
   for(let i=0;i<3;i++){
    const r=t*(2+i*.25)+i*5,xx=x+4+Math.sin(r)*11,yy=y-17+Math.cos(r*1.7)*7
    box(xx-1,yy,3,1,'#b7846b');box(xx-2,yy-1,Math.sin(t*18)>0?4:2,1,cream)
   }
  }else if(a.kind==='bee'||a.kind==='butterfly'){
   const ax=x+Math.sin(t*3.1)*5,ay=y-13+Math.cos(t*2.7)*3-6*Math.sin(Math.PI*u)-leaving*15
   ellipse(ax,y,3,1,'#352c3944')
   if(!a.leaving)spots.push({x:ax,y:ay,bug:a})
   if(a.kind==='butterfly'){
    const open=Math.sin(t*15)>-.25
    grid(ax-(open?6:3),ay-5,open?['.kkk.....kkk.','kwwck.k.kcwwk','kcllck.kcllck','kcllvvkvvllck','.kcvvvkvvvck.','..kkkkkkkkk..','..ksvvkvvsk..','..kwsk.kswk..','...kk...kk...']:['..kkk..','.kwcck.','.kclvk.','..kvvk.','.kkvkk.','..ksk..','..ksk..','...k...'],{k:ink,w:'#fffaeb',c:'#92f4ef',l:'#50c1eb',v:'#7a73d4',s:'#ff90b6'})
    c.globalAlpha=1;continue
   }
   box(ax-2,ay-1,6,3,ink);box(ax-1,ay-2,4,5,ink);box(ax-1,ay-1,2,3,'#ffbc24');box(ax+2,ay-1,1,2,'#ffe46a')
   dot(ax+3,ay-1,cream)
   if(Math.sin(t*30)>0){box(ax-3,ay-4,3,2,'#e4fbff');box(ax+1,ay-4,2,2,'#fff2cf')}else box(ax-4,ay-2,4,1,cream)
   if(a.from&&u<1)for(let i=0;i<4;i++)dot(ax-4+i,ay+2+((t*7+i*3)%9),'#ffe779')
  }
  c.globalAlpha=1
 }
}
export function iris(c,x,y,beam){
 if(!beam)return
 const [vx,vy]=beam,nx=iso?(vx-vy):vx,ny=iso?2*(vx+vy):vy
 const a=nx*900,b=ny*900
 c.save();c.beginPath();c.moveTo(x-b,y+a);c.lineTo(x+b,y-a);c.lineTo(x+b+a,y-a+b);c.lineTo(x-b+a,y+a+b);c.closePath();c.clip()
}
