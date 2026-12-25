import {paint,surface} from './pixels.js'
import {terrain,shadow,diamond} from './terrain.js'
import {hero,spectre,rabbit} from './actors.js'
import {sprite} from './objects.js'
import {project,unproject,hash,key,at,pass,clamp,treeTypes,R} from './world.js'
import {DUSK,NIGHT,DAY} from './game.js'
const smallTargets=new Set(['stone','twig','flower','mush','berry','grass','reed','stump','ripe'])
const edgeSamples=[[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2],[-2,2],[2,2]]

// Sample the exact pixels displayed, including the wind offset of the crown.
// A small exposed object gets a narrow margin at foliage edges. Trunks and
// completely covered objects keep their normal front-to-back order.
export function pickSprite(items,u,v){
 function visibleAt(a,b){
  for(let i=items.length-1;i>=0;i--){
   const it=items[i]
   if(!it.art||it.fade)continue
   const x=a-it.x,y=b-it.y
   if(Math.abs(x)>40||y>13||y< -86)continue
   const shift=y<it.split?it.shift:0
   if(it.art.opaque(x-shift,y))return it
  }
 }
 const front=visibleAt(u,v)
 if(!front?.big||front.y-v<15)return front?.obj
 for(const [dx,dy] of edgeSamples){
  const other=visibleAt(u+dx,v+dy)
  if(other&&smallTargets.has(other.obj.t))return other.obj
 }
 return front.obj
}
export function createView(canvas,sim){
 const c=canvas.getContext('2d',{alpha:false}),g=paint(c),land=terrain(),veil=surface(2,2),{w,p}=sim.data
 let t=0,offset=[0,0],cam=project(p.x,p.y),items=[],motes=[],animals=[],hit={},pointer,mode='hand',reduce=false
 let W=0,H=0
 const screen=(x,y)=>{let [a,b]=project(x,y);return [offset[0]+Math.round(a),offset[1]+Math.round(b)]}
 function resize(width,height,zoom){
  const base=Math.max(1,Math.round(Math.min(Math.max(width,height)/430,Math.min(width,height)/246)))
  const factor=clamp(Math.max(base,width<550&&height>470?width/224:0)*zoom,Math.max(1,width/950,height/700),8)
  W=canvas.width=Math.ceil(width/factor);H=canvas.height=Math.ceil(height/factor);c.imageSmoothingEnabled=false
  veil.canvas.width=W;veil.canvas.height=H
 }
 function pick(u,v,tool=mode){
  if(tool==='hand'){
   const picked=pickSprite(items,u,v)
   if(picked)return picked
  }
  let [x,y]=unproject(u-offset[0],v-offset[1]);x=Math.round(x);y=Math.round(y)
  return (tool==='hand'&&at(w,x,y))||{x,y}
 }
 function burst({x,y,t:kind,mode:m}){
  let [a,b]=project(x,y);hit[key(x,y)]=t
  const colors=m==='dig'?['#8a4228','#cf8743','#684732']:kind==='rock'?['#b3b8c4','#faf3c7','#757882']:treeTypes.includes(kind)?['#ffdb77','#cc7731','#9dc843']:['#def476','#fff5a6','#c1ec53']
  for(let j=0;j<10;j++)motes.push({x:a,y:b-6,vx:Math.random()*55-27,vy:-Math.random()*44-9,life:.3+Math.random()*.4,col:colors[j%3]})
 }
 function drawWorld(dt){
  const objects=[],lights=[],range=Math.ceil(W/48+H/24)+6
  let focus=pointer&&pick(...pointer)
  for(let j=Math.floor(p.y-range);j<=p.y+range;j++)for(let i=Math.floor(p.x-range);i<=p.x+range;i++){
   if(i < -R||i>R||j < -R||j>R)continue
   const o=at(w,i,j);if(!o)continue
   const [x,y]=screen(i,j)
   if(x<-120||y<-120||x>W+120||y>H+120)continue
   let k=key(i,j),v=hash(i,j,w.seed)*3|0,big=treeTypes.includes(o.t)
   if(o.t==='fire'&&o.fuel>0)lights.push([x,y-6,118])
   if(o.t==='lamp')lights.push([x+5,y-14,80])
   if(x<-46||y<-17||x>W+46||y>H+86)continue
   shadow(g,x,y,o.t);objects.push({x,y,obj:o,v,big,k})
  }
  if(mode!=='hand'){
   for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
    let i=Math.round(p.x)+a,j=Math.round(p.y)+b,[x,y]=screen(i,j)
    if(!sim.check(i,j,mode))diamond(c,x,y,'#fffad370')
   }
  }
  let aim=sim.target||focus
  if(aim){
   const [x,y]=screen(aim.x,aim.y),no=sim.check(aim.x,aim.y,mode)
   if(mode!=='hand'||!aim.t||sim.target){
    diamond(c,x,y,no?'#ff453650':'#fff7b83a',true);diamond(c,x,y,no?'#ff7451':'#fff8bf')
   }
   if(!no&&['fire','tent','lamp','bed'].includes(mode)){
    let art=sprite(mode);c.globalAlpha=.6;c.drawImage(art.img,x-art.cx,y-art.cy);c.globalAlpha=1
   }
  }
  const [px,py]=screen(p.x,p.y)
  shadow(g,px,py,'hero');objects.push({x:px,y:py,player:true})
  if(p.torch>0)lights.push([px,py-15,103])
  for(let b of animals){
   b.timer-=dt;let d=Math.hypot(p.x-b.x,p.y-b.y)
   if(b.timer<=0||d<1.45&&!b.running){
    let a=d<1.8?Math.atan2(b.y-p.y,b.x-p.x):Math.random()*6.28
    b.running=!b.running||d<1.6;b.timer=b.running?.56+Math.random()*.53:1.5+Math.random()*3
    b.dx=Math.cos(a);b.dy=Math.sin(a);b.left=b.dx<b.dy
   }
   if(b.running){
    let x=b.x+b.dx*dt*2.05,y=b.y+b.dy*dt*2.05
    if(pass(w,x,y)){b.x=x;b.y=y}else b.timer=0
   }
   let [x,y]=screen(b.x,b.y);shadow(g,x,y,'rabbit');objects.push({x,y,rabbit:b})
  }
  animals=animals.filter(b=>Math.hypot(p.x-b.x,p.y-b.y)<15)
  if(animals.length<4&&dt>0){
   let x=Math.round(p.x+Math.random()*18-9),y=Math.round(p.y+Math.random()*18-9)
   if(pass(w,x,y)&&Math.hypot(p.x-x,p.y-y)>5)animals.push({x,y,timer:1})
  }
  objects.sort((a,b)=>a.y-b.y||a.x-b.x);items=objects
  for(let it of objects){
   let {x,y,obj:o,v,big,k}=it
   if(it.player){hero(g,x,y,p,t,sim.job);continue}
   if(it.rabbit){rabbit(g,x,y,it.rabbit,t);continue}
   let art=it.art=sprite(o.t==='fire'&&o.fuel<=0?'ashes':o.t,o.t==='fire'?Math.floor(t*9)%3:v)
   const moving=big||['grass','reed','flower','berry','bush'].includes(o.t)
   const sway=moving&&Math.sin(t*2.4+(o.x-o.y)*.44+v)>.65?1:0
   const elapsed=t-hit[k],dx=elapsed<.18?Math.round(Math.sin(elapsed*36)*2):0
   it.fade=y>py+1&&y-py<art.cy-3&&Math.abs(x-px)<(big||o.t==='tent'?25:10)&&(big||o.t==='tent'||y-py<14)
   if(it.fade)c.globalAlpha=.36
   const img=art.img,ax=x-art.cx,ay=y-art.cy
   if(o===focus&&!it.fade&&mode==='hand')c.filter='brightness(1.28) saturate(1.1)'
   it.split=big?-15:-4
   it.shift=sway+dx
   if(it.shift){
    const h=art.cy+it.split
    c.drawImage(img,0,0,img.width,h,ax+it.shift,ay,img.width,h)
    c.drawImage(img,0,h,img.width,img.height-h,ax,ay+h,img.width,img.height-h)
   }else c.drawImage(img,ax,ay)
   c.globalAlpha=1;if(o===focus)c.filter='none'
   if(o.t==='fire'&&o.fuel>0)for(let j=0;j<6;j++){
    const h=(t*(9+j)+j*4)%29
    g.box(x+Math.sin(h*.4+j)*5,y-7-h,1,1,h<16?'#ffe67c':'#efa463')
   }
   if(o.t==='lamp')g.box(x+4,y-17,3,4,'#fff9af')
   if(big&&o.t!=='pine'&&!reduce){
    let f=(t*.19+hash(o.x,o.y,w.seed))%1
    if(f<.65)g.box(x+Math.cos(f*16+v)*17+f*12,y-38+f*60,2,1,o.t==='maple'?'#ffb83a':'#e1e75c')
   }
  }
  if(!reduce)for(let i=0;i<27;i++){
   let a=(i*143+offset[0]+Math.sin(i+t*.52)*11)%W,b=(i*127+offset[1]+Math.cos(i+t*.73)*8)%H
   let x=(a+W)%W,y=(b+H)%H
   if(i%7===0&&!sim.dark()){
    let flap=Math.floor(t*7+i)%2
    g.box(x-2,y-flap,2,flap+1,'#fff9dc');g.box(x+1,y+flap,2,1,'#fffefa');g.dot(x,y,'#ce714a')
   }else if(Math.sin(i+t*1.4)>.24)g.dot(x,y,'#fff6bf')
  }
  for(let m of motes){
   m.x+=m.vx*dt;m.y+=m.vy*dt;m.vy+=129*dt;m.life-=dt
   g.box(m.x+offset[0],m.y+offset[1],m.life>.22?2:1,1,m.col)
  }
  motes=motes.filter(m=>m.life>0)
  const tm=sim.timeOfDay(),dawn=clamp((DAY-tm)/10,0,1)
  const dusk=clamp((tm-DUSK+10)/24,0,1),night=clamp((tm-NIGHT+13)/21,0,1)*dawn,red=dusk*(1-night)*dawn
  if(dusk>0){
   veil.globalCompositeOperation='source-over';veil.clearRect(0,0,W,H)
   veil.fillStyle='rgba(177,54,29,'+red*.34+')';veil.fillRect(0,0,W,H)
   veil.fillStyle='rgba(11,16,60,'+night*.79+')';veil.fillRect(0,0,W,H)
   veil.globalCompositeOperation='destination-out'
   for(let [x,y,r] of [...lights,[px,py-12,36]]){
    let grad=veil.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,'#000e');grad.addColorStop(.45,'#0009');grad.addColorStop(1,'#0000')
    veil.fillStyle=grad;veil.fillRect(x-r,y-r,r*2,r*2)
   }
   c.drawImage(veil.canvas,0,0)
  }
  c.globalCompositeOperation='screen'
  for(let [x,y,r] of lights){
   const rad=r*(.55+night*.45+.027*Math.sin(t*11))
   let grd=c.createRadialGradient(x,y,0,x,y,rad)
   grd.addColorStop(0,'#ffb437ad');grd.addColorStop(.32,'#f5862b61');grd.addColorStop(1,'#f1710300')
   c.fillStyle=grd;c.fillRect(x-r*2,y-r*2,r*4,r*4)
   if(night>.2)for(let i=0;i<14;i++)g.box(x+Math.sin(t*.4+i*6.11)*r*.82,y-r*.2+Math.cos(t+i*2.12)*r*.45,1,1,'#fff675')
  }
  c.globalCompositeOperation='source-over'
  for(let s of sim.shades){let [x,y]=screen(s.x,s.y);spectre(g,x,y+Math.sin(t*4)*2,t)}
  if(sim.hurt>0&&!reduce){c.fillStyle='rgba(244,62,45,'+sim.hurt*.65+')';c.fillRect(0,0,W,H)}
  if(sim.job){g.box(px-10,py-37,20,4,'#332132');g.box(px-9,py-36,Math.round(18*sim.job.progress),2,'#ffe078')}
  if(sim.target&&!sim.target.action){let [x,y]=screen(sim.target.x,sim.target.y);g.ellipse(x,y,3,2,'#ffea91')}
 }
 function frame(dt,m,reduced){
  mode=m;reduce=reduced;t+=dt
  const q=project(p.x,p.y)
  for(let j=0;j<2;j++)cam[j]+=Math.abs(cam[j]-q[j])>110?q[j]-cam[j]:(q[j]-cam[j])*(1-Math.exp(-dt*19))
  offset=[Math.round(W*.5-cam[0]),Math.round(H*.529-cam[1])]
  land.draw(c,w,offset[0],offset[1],t)
  drawWorld(dt)
 }
 return {frame,resize,screen,pick,burst,reset:land.reset,hover:a=>pointer=a,
  get focus(){return pointer?pick(...pointer):null}}
}
