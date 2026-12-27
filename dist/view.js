import {paint,surface} from './pixels.js'
import {terrain,shadow,tileMark as diamond} from './terrain.js'
import {hero,spectre,rabbit} from './actors.js'
import {sprite} from './objects.js'
import {project,unproject,hash,key,at,pass,clamp,treeTypes,R,iso,TILE} from './world.js'
import {DUSK,NIGHT,DAY} from './game.js'
import {feedback,drawDrop,bounce,drawTreeFall,fallPose,farm,kettle,atmosphere} from './effects.js'
import {vessel} from './lake.js'
import {hull,boat,boatWater,lure,fishIcon} from './harbor.js'
import {birds,groundLife,daylight,gustAt} from './meadow.js'
import {treeSeeds} from './seasons.js'
// Give notable trees stable forms in both the standing and falling passes.
const variety=(x,y,t,seed)=>t==='maple'&&y===1&&x===4?0:t==='maple'&&y===3&&x===5?9:
 t==='oak'&&x===-2&&y===-1?4:t==='oak'&&x===3&&y===-1?3:
 Math.floor(hash(x,y,seed)*(treeTypes.includes(t)?10:3))
const smallTargets=new Set(['stone','twig','flower','mush','berry','grass','reed','stump','ripe'])
const foliage=new Set([...treeTypes,'grass','reed','flower','berry','bush'])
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
   if(Math.abs(x)>48||y>13||y< -105)continue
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
// Probe the live sprite silhouette. A nearby drop behind a transparent gap
// leaves the tree untouched. Use the actual bounce height, not the final tile.
export function coversHarvest(it,points){
 const {x,y,art,shift,split}=it
 for(const p of points){
  if(y<p.base||Math.abs(x-p.x)>41||y-p.y>101)continue
  const dy=p.y-y,dx=p.x-x-(dy<split?shift:0)
  if(art.opaque(dx,dy)||art.opaque(dx-3,dy)||art.opaque(dx+3,dy))return true
 }
 return false
}
export function createView(canvas,sim){
 const c=canvas.getContext('2d',{alpha:false}),g=paint(c),land=terrain(),veil=surface(2,2),{w,p}=sim.data
 let t=0,offset=[0,0],cam=project(p.x,p.y),items=[],animals=[],pointer,mode='hand',reduce=false
 let W=0,H=0,caught=null,shock=0,flash=0
 const fx=feedback(g,sim)
 function recenter(){cam=project(p.x,p.y);items=[];land.reset();fx.reset()}
 function burst(o){
  fx.burst(o)
  if(o.t==='perfect'||o.t==='rock'||treeTypes.includes(o.t)){shock=o.t==='perfect'?.22:.113;flash=o.t==='perfect'?1:0}
  if(o.t==='rock'||treeTypes.includes(o.t)){
   for(let b of animals)if(Math.hypot(b.x-o.x,b.y-o.y)<4){
    const a=Math.atan2(b.y-o.y,b.x-o.x)
    Object.assign(b,{dx:Math.cos(a),dy:Math.sin(a),timer:1.15,running:true,fright:true})
   }
  }
 }
 const screen=(x,y)=>{let [a,b]=project(x,y);return [offset[0]+Math.round(a),offset[1]+Math.round(b)]}
 function resize(width,height,zoom){
  const base=Math.max(1,Math.round(Math.min(Math.max(width,height)/400,Math.min(width,height)/240)))
  const factor=clamp((width<550&&height>470?width/302:height<510?height/238:base)*zoom,Math.max(1,width/950,height/700),8)
  W=canvas.width=Math.ceil(width/factor);H=canvas.height=Math.ceil(height/factor);c.imageSmoothingEnabled=false
  veil.canvas.width=W;veil.canvas.height=H
 }
 function pick(u,v,tool=mode){
  if(tool==='hand'){
   const drop=items.find(a=>a.d&&Math.hypot(a.x-u,a.y-a.height-4-v)<9)
   if(drop)return {x:drop.d.x,y:drop.d.y,t:drop.d.id,drop:drop.d}
   const bunny=items.find(it=>it.rabbit&&Math.abs(it.x-u)<15&&v<=it.y+3&&v>it.y-(sim.data.inv.fruit&&!sim.data.log.pet?42:29))
   if(bunny&&!items.some(it=>it.big&&it.y>bunny.y&&!it.fade&&it.art?.opaque(u-it.x,v-it.y)))
    return {x:bunny.rabbit.x,y:bunny.rabbit.y,rabbit:bunny.rabbit,t:'rabbit'}
   const picked=pickSprite(items,u,v)
   if(picked)return picked
   const [u0,v0]=screen(vessel.x,vessel.y)
   const art=hull(sim.data.log.tier,sim.sky.season)
   if(art.opaque(u-u0,v-v0))return {...vessel,t:'sail'}
  }
  let [x,y]=unproject(u-offset[0],v-offset[1]);x=Math.round(x);y=Math.round(y)
  return (tool==='hand'&&at(w,x,y))||{x,y}
 }
 function drawWorld(dt){
  const sky=sim.sky,season=sky.season
  const objects=[],lights=[],range=iso?Math.ceil(W/48+H/24)+6:Math.ceil(Math.max(W,H)/(TILE*2))+6
  let focus=pointer&&pick(...pointer)
  for(let j=Math.floor(p.y-range);j<=p.y+range;j++)for(let i=Math.floor(p.x-range);i<=p.x+range;i++){
   if(i < -R||i>R||j < -R||j>R)continue
   const [x,y]=screen(i,j)
   if(x<-120||y<-120||x>W+120||y>H+120)continue
   const gust=gustAt(sky,t,i,j,reduce)
   if(x>=-30&&x<=W+30&&y>=-16&&y<=H+25)groundLife(g,w,i,j,x,y,t,sky,gust)
   const o=at(w,i,j);if(!o)continue
   let k=key(i,j),v=variety(i,j,o.t,w.seed),big=treeTypes.includes(o.t)
   if(o.t==='fire'&&o.fuel>0)lights.push([x,y-6,118])
   if(o.t==='pot'&&o.finish>sim.data.time)lights.push([x,y,41])
   if(o.t==='lamp')lights.push([x+5,y-14,80])
   if(x<-52||y<-17||x>W+52||y>H+108)continue
   shadow(g,x,y,o.t);objects.push({x,y,obj:o,v,big,k,gust})
  }
  const [bx,by]=screen(vessel.x,vessel.y),tier=sim.data.log.tier
  if(bx>-65&&by>-60&&bx<W+65&&by<H+100){
   const art=hull(tier,season)
   boatWater(g,bx,by,art,t)
   objects.push({x:bx,y:by,boat:true})
   if(tier>=2){lights.push([bx-30,by-27,118]);lights.push([bx+14,by-50,105])}
  }
  if(mode!=='hand'){
   for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
    let i=Math.round(p.x)+a,j=Math.round(p.y)+b,[x,y]=screen(i,j)
    if(!sim.check(i,j,mode))diamond(c,x,y,'#fffad370')
   }
  }
  let aim=sim.target||focus
  if(aim?.visit||aim?.bob||aim?.t==='sail'||aim?.rabbit||aim?.drop)aim=null
  if(aim){
   const [x,y]=screen(aim.x,aim.y),no=sim.check(aim.x,aim.y,mode)
   if(mode!=='hand'||!aim.t||sim.target){
    diamond(c,x,y,no?'#ff453650':'#fff7b83a',true);diamond(c,x,y,no?'#ff7451':'#fff8bf')
   }
   if(!no&&['fire','tent','lamp','bed','pot'].includes(mode)||treeSeeds[mode]&&!no){
    let art=sprite(treeSeeds[mode]?'sapling':mode);c.globalAlpha=.6;c.drawImage(art.img,x-art.cx,y-art.cy);c.globalAlpha=1
   }
  }
  const visibleHarvest=[]
  for(const f of sim.data.falls){
   const [x,y]=screen(f.x,f.y)
   const angle=fallPose(f,sim.data.time),u=Math.sin(angle)*40
   if(Math.hypot(p.x-f.x,p.y-f.y)<4.5){
    for(const h of [9,24,42,58,70])visibleHarvest.push({x:x+Math.sin(angle)*h,y:y-5-Math.cos(angle)*h,base:y+.1})
   }
   g.line(x,y,x+u,y+4,'#12223955',3)
   g.ellipse(x+u,y+4,17,6,'#0c312e4c')
   objects.push({x,y:y+.1,f,v:variety(f.x,f.y,f.t,w.seed)})
  }
  for(const d of sim.data.loot){
   const age=sim.data.time-d.start,[height,r]=bounce(age-d.slot*.036)
   const [x,y]=screen(d.ox+(d.x-d.ox)*r,d.oy+(d.y-d.oy)*r)
   if(x<-16||y<-16||x>W+16||y>H+40)continue
   g.ellipse(x,y+1,5,2,'#14253966')
   objects.push({x,y,d,age,height:Math.round(height)})
   if(Math.hypot(p.x-d.x,p.y-d.y)<4.5){
    visibleHarvest.push({x,y:y-height-4,base:y})
    if(age<1.4){
     const [a,b]=screen(d.x,d.y)
     visibleHarvest.push({x:a,y:b-4,base:b})
    }
   }
  }
  const [px,py]=screen(p.x,p.y)
  for(let dx of [-7,0,7])visibleHarvest.push({x:px+dx,y:py-23,base:py+1})
  shadow(g,px,py,'hero');objects.push({x:px,y:py,player:true})
  if(p.torch>0)lights.push([px,py-15,103])
  const pet=sim.data.log.pet
  if(pet){
   const [x,y]=screen(pet.x,pet.y)
   shadow(g,x,y,'rabbit');objects.push({x,y,rabbit:pet});visibleHarvest.push({x,y:y-8,base:y+1})
  }
  if(!animals.length&&!pet){
   for(const [x,y] of [[1,2],[2,2],[-2,1],[3,2]])if(pass(w,Math.round(p.x)+x,Math.round(p.y)+y)){
    animals.push({x:Math.round(p.x)+x,y:Math.round(p.y)+y,seed:7,hop:0,timer:2.3,left:true})
    break
   }
  }
  for(let b of animals){
   b.timer-=dt;let d=Math.hypot(p.x-b.x,p.y-b.y)
   const interested=!pet&&(sim.data.inv.fruit||sim.data.inv.veg)&&d<4.75&&!b.fright
   if(interested&&d>1.25&&d<3.9){
    b.left=iso?p.x-b.x<p.y-b.y:p.x<b.x
    b.running=false;b.hop=0;b.timer=1.6
   }
   if(b.timer<=0||d<1.2&&!b.running){
    let a=d<1.8?Math.atan2(b.y-p.y,b.x-p.x):interested?Math.atan2(p.y-b.y,p.x-b.x):Math.random()*6.28
    b.running=!b.running||d<1.6;b.timer=b.running?.56+Math.random()*.53:1.5+Math.random()*3
    b.dx=Math.cos(a);b.dy=Math.sin(a);b.fright=d<1.8;b.hop=0
   }
   if(b.running){
    b.left=iso?b.dx<b.dy:b.dx<0
    const prev=b.hop;b.hop=(b.hop+dt*(b.fright?3.05:2.3))%1
    if(prev>b.hop)fx.burst({x:b.x,y:b.y,t:'step'})
    const speed=dt*(b.fright?4.5:2.6)*Math.sin(b.hop*Math.PI)
    let x=b.x+b.dx*speed,y=b.y+b.dy*speed
    if(pass(w,x,y)){b.x=x;b.y=y}else b.timer=0
   }
   let [x,y]=screen(b.x,b.y);shadow(g,x,y,'rabbit');objects.push({x,y,rabbit:b})
  }
  animals=animals.filter(b=>Math.hypot(p.x-b.x,p.y-b.y)<15)
  if(animals.length<4&&dt>0){
   let x=Math.round(p.x+Math.random()*18-9),y=Math.round(p.y+Math.random()*18-9)
   if(pass(w,x,y)&&Math.hypot(p.x-x,p.y-y)>5)animals.push({x,y,timer:1,seed:Math.random()*12,hop:0})
  }
  objects.sort((a,b)=>a.y-b.y||a.x-b.x);items=objects
  for(let it of objects){
   let {x,y,obj:o,v,big,k,gust}=it
   if(it.boat){
    if(y>py&&hull(tier,season).opaque(px-x,py-y-17))c.globalAlpha=.38
    boat(g,x,y,t,tier,season,sky.wind&&!reduce,reduce?0:sim.flourish);c.globalAlpha=1;continue
   }
   if(it.f){drawTreeFall(g,x,Math.round(y),it.f,sim.data.time,season,v);continue}
   if(it.d){drawDrop(g,it,t);continue}
   if(it.player){hero(g,x,y,p,t,sim.job,sim.fishing,sim.repel,sky.wet,sim.data.time-pet?.since);continue}
   if(it.rabbit){
    rabbit(g,x,y,it.rabbit,t,sim.data.time)
    if(!pet&&sim.data.inv.fruit&&!it.rabbit.running&&Math.hypot(p.x-it.rabbit.x,p.y-it.rabbit.y)<4){
     const j=y-35+Math.round(Math.sin(t*4))
     g.ellipse(x,j,6,6,'#352132');g.ellipse(x,j,5,5,'#fff2bd');g.box(x-1,j+4,2,3,'#fff2bd')
     g.ellipse(x,j+1,3,2,'#cc2540');g.box(x-1,j-2,3,1,'#348440');g.dot(x-1,j,'#fff5da')
    }
    continue
   }
   if(o.t==='pot')v=o.dish?(o.finish<=sim.data.time?4:1+Math.floor(t*6)%3):0
   if(o.t==='sapling')v=Math.min(2,Math.floor((sim.data.time-o.planted)/98))
   const kind=o.t==='fire'&&o.fuel<=0?'ashes':o.t
   const art=it.art=sprite(kind,kind==='fire'?Math.floor(t*9)%3:v,season)
   const sway=foliage.has(o.t)?Math.round(gust):0
   const elapsed=fx.since(k),dx=elapsed<.29?Math.round(Math.sin(elapsed*38)*(big?4:2)*(1-elapsed/.29)):0
   it.fade=y>py+1&&y-py<art.cy-3&&Math.abs(x-px)<(big||o.t==='tent'?25:10)&&(big||o.t==='tent'||y-py<14)
   it.split=big?-15:-4
   it.shift=sway+dx
   const covers=(big||o.t==='tent')&&visibleHarvest.length&&coversHarvest(it,visibleHarvest)
   if(covers)it.fade=true
   if(it.fade)c.globalAlpha=covers?.24:.36
   const img=art.img,ax=x-art.cx,ay=y-art.cy
   if(o===focus&&!it.fade&&mode==='hand')c.filter='brightness(1.28) saturate(1.1)'
   if(it.shift){
    const h=art.cy+it.split
    c.drawImage(img,0,0,img.width,h,ax+it.shift,ay,img.width,h)
    c.drawImage(img,0,h,img.width,img.height-h,ax,ay+h,img.width,img.height-h)
   }else c.drawImage(img,ax,ay)
   c.globalAlpha=1;if(o===focus)c.filter='none'
   if(o.t==='pot')kettle(g,x,y,o,t,sim.data.time)
   if(['bed','ripe'].includes(o.t))farm(g,x,y,o,sky,gust)
   if(o.hits&&big){
    g.box(x-4,y-7,4+o.hits,2,'#482537');g.line(x-4,y-7,x-1+o.hits,y-8,'#ffcc74')
   }
   if(o.t==='rock'&&o.hits){
    g.line(x-4,y-13,x,y-8,'#353248');g.line(x,y-8,x-2,y-4,'#353248')
    if(o.hits>1){g.line(x,y-8,x+6,y-11,'#363143');g.line(x-2,y-4,x+3,y,'#383344')}
   }
   if(o.t==='fire'&&o.fuel>0&&!reduce){
    for(let i=0;i<4;i++){
     const s=(t*.54+i*.25)%1
     c.globalAlpha=.36*(1-s)
     g.ellipse(x+Math.sin(s*9+i)*3+s*(sky.wind?24:5),y-15-s*29,1+s*4,2+s*3,'#e9ded0')
    }
    c.globalAlpha=1
   }
   if(o.t==='fire'&&o.fuel>0)for(let j=0;j<6;j++){
    const h=(t*(9+j)+j*4)%29
    g.box(x+Math.sin(h*.4+j)*5,y-7-h,1,1,h<16?'#ffe67c':'#efa463')
   }
   if(o.t==='lamp')g.box(x+4,y-17,3,4,'#fff9af')
   if(big&&o.t!=='pine'&&sky.wind&&!reduce&&season!==3){
    let f=(t*.19+hash(o.x,o.y,w.seed))%1
    if(f<.65)g.box(x+Math.cos(f*16+v)*17+f*12,y-38+f*60,2,1,season===2||o.t==='maple'?'#ffb83a':'#e1e75c')
   }
  }
  if(!reduce&&season!==3&&!sky.wet)for(let i=0;i<27;i++){
   let a=(i*143+offset[0]+Math.sin(i+t*.52)*11)%W,b=(i*127+offset[1]+Math.cos(i+t*.73)*8)%H
   let x=(a+W)%W,y=(b+H)%H
   if(i%7===0&&!sim.dark()){
    let flap=Math.floor(t*7+i)%2
    g.box(x-2,y-flap,2,flap+1,'#fff9dc');g.box(x+1,y+flap,2,1,'#fffefa');g.dot(x,y,'#ce714a')
   }else if(Math.sin(i+t*1.4)>.24)g.dot(x,y,'#fff6bf')
  }
  if(!sim.dark()&&!reduce)birds(g,W,H,t,offset,sky)
  if(pet&&sim.data.time-pet.since<.52){
   const [x,y]=screen(pet.x,pet.y),u=(sim.data.time-pet.since)/.52
   const xx=px+(x+(pet.left?-12:12)-px)*u,yy=py+(y-py)*u-11-19*Math.sin(Math.PI*u)
   g.ellipse(xx,yy,4,3,'#351e31');g.ellipse(xx,yy,3,2,pet.treat==='fruit'?'#ed3050':'#ff8832')
   g.box(xx+1,yy-4,3,2,'#b0ee49');g.box(xx-2,yy-1,2,1,'#fffbb0')
  }
  if(sim.fishing)lure(g,px,py,sim.fishing,t,reduce)
  fx.draw(dt,offset)
  if(caught){
   const [x,y]=screen(caught.bob.x,caught.bob.y),u=(t-caught.start)/.72
   if(u>=1)caught=null
   else fishIcon(g,Math.round(x+(px-x)*u),Math.round(y+(py-y)*u-42*Math.sin(Math.PI*u)-8*u),caught.fish)
  }
  if(!sim.dark())daylight(c,W,H,t,offset,sky,reduce)
  atmosphere(g,W,H,sky,t,reduce,offset,sim.data.time)
  const tm=sim.timeOfDay(),dawn=clamp((DAY-tm)/10,0,1)
  const dusk=clamp((tm-DUSK+10)/24,0,1),night=clamp((tm-NIGHT+13)/21,0,1)*dawn,red=dusk*(1-night)*dawn
  if(dusk>0){
   veil.globalCompositeOperation='source-over';veil.clearRect(0,0,W,H)
   veil.fillStyle='rgba(177,54,29,'+red*.34+')';veil.fillRect(0,0,W,H)
   veil.fillStyle='rgba(9,22,73,'+night*.76+')';veil.fillRect(0,0,W,H)
   veil.globalCompositeOperation='destination-out'
   for(let [x,y,r] of [...lights,[px,py-12,36]]){
    let grad=veil.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,'#000e');grad.addColorStop(.45,'#0009');grad.addColorStop(1,'#0000')
    veil.fillStyle=grad;veil.fillRect(x-r,y-r,r*2,r*2)
   }
   if(night>.01){
    c.globalCompositeOperation='luminosity'
    c.fillStyle='rgba(22,53,114,'+night*.36+')';c.fillRect(0,0,W,H)
    c.globalCompositeOperation='source-over'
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
  if(sim.job&&['axe','pick'].includes(sim.job.tool)){
   const j=sim.job,[x,y]=screen(j.x,j.y)
   const ready=j.progress>=.43&&!j.perfect&&(!j.hit||j.count>1)
   if(ready){
    g.ellipse(x,y-8,5,5,'#542338');g.ellipse(x,y-8,4,4,'#ffae26');g.ellipse(x,y-8,2,2,'#fffedc')
    for(const s of [-1,1])g.box(x+7*s,y-9,2,3,'#fff795')
   }
  }
  if(sim.repel>.82){
   let a=(1.12-sim.repel)/.30
   for(let i=0;i<64;i++)g.box(px+Math.sin(i*.099)*65*a,py-12+Math.cos(i*.099)*43*a,2,2,i%2?'#ffbe41':'#fffcc1')
  }
  if(sim.target&&!sim.target.action){let [x,y]=screen(sim.target.x,sim.target.y);g.ellipse(x,y,3,2,'#ffea91')}
 }
 function frame(dt,m,reduced){
  mode=m;reduce=reduced;t+=dt
  const q=project(p.x,p.y)
  for(let j=0;j<2;j++)cam[j]+=Math.abs(cam[j]-q[j])>110?q[j]-cam[j]:(q[j]-cam[j])*(1-Math.exp(-dt*19))
  let [sx,sy]=fx.step(dt,reduced)
  shock=Math.max(0,shock-dt)
  if(!reduced&&shock){
   const a=shock*13
   sx+=Math.round(Math.cos(66*shock)*a);sy+=Math.round(Math.sin(94*shock)*a)
  }
  offset=[Math.round(W*.5-cam[0])+sx,Math.round(H*(H<268?.48:.505)-cam[1])+sy]
  land.draw(c,w,offset[0],offset[1],t,sim.sky.season)
  fx.ground(offset)
  drawWorld(dt)
 }
 function nearbyRabbit(){
  let nearest,dist=5.4
  for(let b of animals){
   const d=Math.hypot(p.x-b.x,p.y-b.y)
   if(d<dist){dist=d;nearest=b}
  }
  return nearest
 }
 return {frame,nearbyRabbit,befriend:o=>{animals=animals.filter(b=>b!==o.b)},catchFish:o=>{caught={...o,start:t}},resize,screen,pick,burst,recenter,reset:land.reset,hover:a=>pointer=a,
  get focus(){return pointer?pick(...pointer):null}}
}
