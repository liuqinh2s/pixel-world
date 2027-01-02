import {inventoryCanvas} from './icons.js'
import {ceiling} from './umbrella.js'
import {project,key,hash,clamp,treeTypes} from './world.js'
import {sprite,vegetable} from './objects.js'
import {FALL} from './game.js'
import {bark,slate,greens,ochre} from './pixels.js'

const leafPalette=(t,season)=>season===3?['#e7faf6','#cfedff','#8ca8c7','#a4c8da','#fbffff']:season===2||t==='maple'?ochre:greens
const TAU=Math.PI*2
export function bounce(age){
 // Each successive arc loses height and horizontal momentum.
 const u=age/.55
 if(u<0)return [0,0]
 if(u<1)return [4*u*(1-u)*16+(1-u)*5,u*.76]
 if(u<1.6)return [Math.sin((u-1)/.6*Math.PI)*6,.76+(u-1)*.3]
 if(u<1.98)return [Math.sin((u-1.6)/.38*Math.PI)*2,.94+(u-1.6)*.06/.38]
 return [0,1]
}
const smallDigits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717']
function countBadge(g,x,y,n,mixed){
 const label=String(n),width=label.length*4+2
 g.box(x-width+1,y-1,width+1,7,'#221c32')
 for(let i=0;i<label.length;i++){
  const rows=smallDigits[label[i]]
  for(let j=0;j<5;j++)for(let u=0;u<3;u++)if(rows[j]&(4>>u))g.box(x-width+2+i*4+u,y+j,1,1,mixed?'#ffdc84':'#fff7df')
 }
}
export function drawDrop(g,it,t){
 const {x,y,height,d,age}=it,{c}=g
 c.save();c.translate(x,y-height)
 if(height)c.rotate(Math.round(Math.sin(age*11+d.slot)*height*.48)*.09)
 const stacked=it.pile?.length>1
 if(stacked){
  c.drawImage(inventoryCanvas(it.pile[1].id),-12,-18,16,16)
  c.translate(3,0)
 }
 if(d.manual||!['wood','stone','acorn','cone','wing','catkin'].includes(d.id))c.drawImage(inventoryCanvas(d.id),-9,-15,18,18)
 else{
  const a=sprite(d.id)
  c.drawImage(a.img,-a.cx,-a.cy)
 }
 c.restore()
 if(!height&&d.manual&&(stacked||d.n>1))countBadge(g,x+9,y-3,stacked?it.pile.length:d.n,stacked)
 if(!height&&Math.sin(t*3+d.slot*2)>.90){
  g.box(x+3,y-12,1,5,'#fffdd3');g.box(x+1,y-10,5,1,'#fffdd3')
 }
}
export function fallPose(f,time){
 const r=clamp((time-f.start)/FALL,0,1)
 return f.sign*(r*r*r*1.42+r*.15+Math.sin(r*15)*.035*(1-r))
}
export function drawTreeFall(g,x,y,f,time,season,variant){
 const {c}=g,angle=fallPose(f,time),a=sprite(f.t,variant,season)
 c.save();c.translate(x,y-5)
 c.rotate(angle)
 // Crop below the cut. The rooted stump remains under the hinge.
 c.drawImage(a.img,0,0,a.img.width,a.cy-4,-a.cx,5-a.cy,a.img.width,a.cy-4)
 c.restore()
}
export function farm(g,x,y,o,sky){
 if(o.moist>0||sky.wet){
  g.ellipse(x,y,11,8,'#381c3366')
  g.box(x-6,y+5,3,1,'#e4b289');g.dot(x+5,y-5,'#fff2c2')
 }
 if(!o.crop)return
 const stage=o.t==='ripe'?3:o.growth>.52?2:o.growth>.13?1:0
 for(const [a,b] of [[0,-5],[-6,5],[6,5]])vegetable(g,x+a,y+b,o.crop,stage)
 if(!o.moist&&!sky.wet&&stage<3){
  const h=y-(stage===2?21:14)
  g.grid(x-3,h,['...k...','..kbk..','.kbwbk.','kbwbbbk','kbbaabk','.kaaak.','..kkk..'],{k:'#32203b',b:'#63dfff',w:'#f6fffc',a:'#3280c5'})
 }
 if(stage===3){
  g.box(x+8,y-20,1,5,'#ffeb72');g.box(x+6,y-18,5,1,'#fff8bd')
 }
}
export function kettle(g,x,y,o,t,time){
 if(!o.dish)return
 const done=time>=o.finish
 for(let i=0;i<(done?2:5);i++){
  const u=(t*.82+i*.24)%1
  g.c.globalAlpha=(1-u)*.8
  g.ellipse(x+Math.sin(7*u+i)*3+i*3-5,y-17-u*19,1+Math.floor(u*3),2,'#fff9df')
  g.c.globalAlpha=1
  if(!done&&u<.52)g.ellipse(x+Math.sin(i+t*4)*7,y-16-u*5,1,1,'#ffed9a')
 }
 if(done){
  const v=y-35
  g.ellipse(x,v,6,6,'#4e2932');g.ellipse(x,v,5,5,'#ffd464')
  g.line(x-3,v,x-1,v+2,'#4c2728',2);g.line(x-1,v+2,x+2,v-2,'#4c2728',2)
 }
}
export function feedback(g,sim){
 const bits=[],tracks=[],hit=new Map()
 let clock=0,reduce=false
 function burst({x,y,t,mode,last,land,dx,dy,foot}){
  let [X,Y]=project(x,y)
  // Pouring and launching the boat already emit a water burst at contact.
  if(mode==='pour'||mode==='boat'||['acorn','cone','catkin','wing'].includes(mode))return
  const rock=t==='rock'||t==='plug',tree=treeTypes.includes(t),walk=t==='step'||t==='wade',water=t==='water'||t==='wade',sparkle=t==='collect'||t==='ripe'
  const season=sim.sky.season
  if(tree&&(mode==='hand'||mode==='axe')||rock&&(mode==='hand'||mode==='pick'))hit.set(key(x,y),clock)
  if(reduce&&walk)return
  if(!reduce&&(water||season===3&&walk)){
   const len=Math.hypot(dx||0,dy||0)||1,f=foot===undefined?0:foot?2:-2
   tracks.push({x:X-f*(dy||0)/len,y:Y+f*(dx||0)/len,side:Math.abs(dx)>Math.abs(dy),water,stamp:clock,life:water?.58:6.4})
   if(tracks.length>55)tracks.shift()
  }
  const add=(shape,u,v,vx,vy,h,vz,col,life,alt)=>{
   bits.push({shape,u:X+u,v:Y+v,vx,vy,h,vz,col,alt,life,age:0,r:Math.random()*TAU})
  }
  const rnd=Math.random
  if(mode==='breakHome'){
   hit.set(key(x,y),clock)
   const pal=t==='web'?['#b1a9cf','#fff4ef','#e3ebff']:t==='hive'?['#f08e22','#ffc942','#fff3a7']:['#a25b34','#e6a356','#ffe49e']
   for(let i=0;i<(reduce?3:last?25:9);i++){
    const a=i*2.4,s=25+rnd()*(last?78:39)
    add(t==='hive'?'chip':'splinter',rnd()*9-4,0,Math.cos(a)*s,Math.sin(a)*s*.45,t==='web'?7:14,rnd()*64+20,pal[i%3],.34+rnd()*.4,pal[2])
   }
   return
  }
  if(t==='perfect'||t==='repel'){
   for(let i=0;i<(reduce?4:18);i++)add('star',0,0,Math.sin(i*2.4)*83,Math.cos(i*2.4)*73,10,rnd()*48,i%2?'#ffbd41':'#ffffe2',.26+rnd()*.26)
   return
  }
  if(t==='cinder'){
   for(let i=0;i<(reduce?4:18);i++)add('small',rnd()*10-5,0,rnd()*34-17,rnd()*14-7,6,15+rnd()*38,i%4?'#50454a':'#f79c2a',.42+rnd()*.45)
   return
  }
  if(t==='ignite'){
   for(let i=0;i<16;i++)add('ember',rnd()*12-6,0,rnd()*32-16,0,4,26+rnd()*59,i%3?'#ffb52b':'#fff6a2',.3+rnd()*.5)
   return
  }
  if(t==='bite'){
   // Keep the face readable. Crumbs leave the lips in two short outward arcs.
   for(let i=0;i<(reduce?2:6);i++){
    const sign=i%2?-1:1
    add('crumb',sign*2,0,sign*(21+i*4),0,17,14+5*(i%3),['#fff2ad','#ffb439','#ff8845'][i%3],.27+.04*(i%3))
   }
   return
  }
  if(tree){
   const pal=leafPalette(t,season)
   for(let i=0;i<(reduce?4:land?33:10);i++){
    const a=land?land*(23+rnd()*42):rnd()*32-16
    add('leaf',a,rnd()*15-7,(rnd()-.5)*37+(land||0)*19,rnd()*8-4,land?5+rnd()*10:36+rnd()*32,
        land?27+rnd()*39:rnd()*28,pal[2+(rnd()*(pal.length-2)|0)],1.75+rnd()*1.35,pal[1])
   }
  }
  if(rock){
   const u=-Math.sign(dx)*6,v=-Math.sign(dy)*5
   if(!reduce)add('flash',u,v,0,0,9,0,'#fff9bc',.105)
   for(let i=0;i<(reduce?3:last?19:11);i++){
    const a=(i+Math.random()*.8)*2.4,s=68+rnd()*83
    add('spark',u,v,Math.cos(a)*s,Math.sin(a)*s*.5,9,Math.sin(a)*s*.7+45,'#fffbd0',.15+rnd()*.18,'#ff9223')
   }
  }
  const soil=['dig','channel','fill','spore','logBed','reedRoot','daisy','berrySeed'].includes(mode)||mode?.startsWith('sod')||t==='plant',building=mode&&!soil&&mode!=='hand'&&!rock&&!tree
  const n=reduce?2:walk?3:sparkle?8:land?24:last&&rock?23:rock?9:10
  const p=tree?bark:rock?slate:building?['#e0933e','#ffcb72','#f0b65b','#fee19c']:soil?['#844428','#c17942','#efb55c']:water?['#a5e6ec','#e9fdff','#7ac2e6']:
   sparkle?['#ffe952','#fffbc3','#ffb141']:walk?['#deca89','#ebd493','#fff8c5']:t==='berry'?['#eb4854','#ffe792','#83ac36']:greens
  for(let i=0;i<n;i++){
   const u=land?land*rnd()*44:walk?rnd()*6-3:0
   add(sparkle?'star':water?'splash':walk?'dust':rock?'chip':building?'splinter':tree?'splinter':'small',
    u,rnd()*6-3,(rnd()-.5)*(walk?21:rock?90:62),rnd()*30-15,
    walk||water?0:rock?9:5,(walk?6:16)+rnd()*(walk?10:52),p[Math.floor(rnd()*p.length)],walk?.27:.48+rnd()*.4,p.at(-1))
  }
  if(bits.length>330)bits.splice(0,bits.length-330)
 }
 function step(dt,reduced){clock+=dt;reduce=reduced}
 function ground(offset){
  for(let i=tracks.length-1;i>=0;i--){
   const a=tracks[i],u=(clock-a.stamp)/a.life
   if(u>=1){tracks.splice(i,1);continue}
   const x=a.x+offset[0],y=a.y+offset[1]
   g.c.globalAlpha=Math.min(1,(1-u)*1.6)
   if(a.water){
    const r=Math.round(1+Math.sqrt(u)*8),h=Math.round(r*.45)
    for(let s of [-1,1]){
     g.box(x-r*.43,y+s*h,r*.86,1,'#d9f6eea6')
     g.box(x+s*r-1,y-1,2,2,'#bde6ebaa')
     g.dot(x+s*(r-2),y+h-1,'#ecfffdc5')
    }
   }else{
    g.ellipse(x,y+1,a.side?2:1,a.side?1:2,'#eef9f9b8')
    g.ellipse(x,y,a.side?2:1,a.side?1:2,'#7899b59c')
   }
   g.c.globalAlpha=1
  }
 }
 function reset(){bits.length=0;tracks.length=0;hit.clear()}
 function draw(dt,offset){
  for(let i=bits.length-1;i>=0;i--){
   const b=bits[i],{shape,col,alt}=b
   const leaf=shape==='leaf',spark=shape==='spark'
   b.age+=dt
   if(b.age>b.life){bits.splice(i,1);continue}
   if(!b.stop){
    b.u+=b.vx*dt;b.v+=b.vy*dt
    b.vz=Math.max(leaf?-30:-140,b.vz-dt*(leaf?82:shape==='ember'?85:222))
    b.h+=b.vz*dt
    if(b.h<0){
     b.h=0
     if(!leaf&&b.vz< -18&&shape!=='dust'){
      b.vz*=-.32;b.vx*=.6;b.vy*=.6
     }else b.stop=true
    }
   }
   const q=b.age*8+b.r
   let x=b.u+offset[0]+(leaf?Math.sin(q)*3:0),y=b.v+offset[1]-b.h
   const left=b.life-b.age
   if(leaf){
    if(left<.3)g.c.globalAlpha=left/.3
    let a=Math.round(Math.cos(q)*2),v=Math.round(Math.sin(q)*1.3)
    g.line(x-a,y-v+1,x+a,y+v+1,alt);g.line(x-a,y-v,x+a,y+v,col);g.dot(x,y-1,col);g.c.globalAlpha=1
   }else if(shape==='crumb'){
    g.box(x,y,left>.19?2:1,1,col)
   }else if(shape==='flash'){
    const r=Math.max(1,Math.round(left*86))
    g.line(x-r,y,x+r,y,'#ffba42');g.line(x,y-r,x,y+r,col)
    g.box(x-2,y-2,5,5,col)
   }else if(shape==='ember'){
    g.box(x,y,1,left>.22?3:1,col)
   }else if(spark){
    g.line(x,y,x-b.vx*.063,y+(b.vz-b.vy)*.055,alt);g.box(x,y,2,1,col)
   }else if(shape==='chip'){
    g.ellipse(x,y,left>.22?2:1,1,slate[0]);g.box(x-1,y-1,2,2,col);g.dot(x,y-1,alt)
   }else if(shape==='star'){
    g.box(x-1,y,3,1,col);g.box(x,y-1,1,3,col)
   }else if(shape==='splinter'){
    g.line(x,y,x+Math.sin(q)*3,y+Math.cos(q)*3,col,2);g.dot(x,y,'#ffda7f')
   }else{
    g.c.globalAlpha=Math.min(1,left*4)*(shape==='dust'?.45:1)
    g.box(x,y,left>.2?2:1,shape==='splash'?2:1,col);g.c.globalAlpha=1
   }
  }
  for(let [k,start] of hit)if(clock-start>.4)hit.delete(k)
 }
 return {burst,step,draw,ground,reset,since:k=>clock-hit.get(k)}
}

export function atmosphere(g,W,H,sky,t,reduce,offset,gameTime,cover){
 const {weather,wet,snow}=sky
 const {box,dot,line}=g
 if(wet){
  // Dim the existing palette under clouds. A color blend replaces the scene's hues.
  const storm=weather==='storm'
  g.c.globalCompositeOperation='multiply'
  box(0,0,W,H,storm?'#aebfdb':'#d4e1f0')
  g.c.globalCompositeOperation='source-over'
  const fog=g.c.createLinearGradient(0,0,0,H*.67)
  fog.addColorStop(0,storm?'#a2d3df20':'#a2d3df14');fog.addColorStop(1,'#a2d3df00')
  g.c.fillStyle=fog;g.c.fillRect(0,0,W,H)
 }else if(weather==='cloud'||snow)box(0,0,W,H,snow?'#abc8e923':'#29335d2b')
 if(weather==='storm'&&!reduce&&gameTime%42<.22)box(0,0,W,H,'#e6f6ff42')
 if(!wet&&!snow)return
 const n=Math.min(440,Math.ceil(W*H/(wet?520:weather==='heavySnow'?620:1000)))*(reduce?.3:1)
 const wrap=(n,d)=>(n%d+d)%d
 for(let i=0;i<n;i++){
  const r=hash(i,7,4),s=hash(i,5,13),d=hash(i,9,4)
  const x=wrap(r*W+offset[0],W),y=wrap(s*H+offset[1]+t*(wet?137:21)*(1+d),H)
  if(wet){
   if(i%5){
    const last=cover&&y<=cover.feet?Math.min(y+4+3*d,ceiling(cover,x)-1):y+4+3*d
    if(last>=y)line(x,y,x,last,i%3?'#b5e0ef8c':'#dff7fbab')
   }
   else {
    let v=t*2+r,k=Math.floor(v),a=hash(i,k,1)*W,b=hash(i,k,2)*H,f=v-k
    if(f<.44&&(!cover||b>cover.feet||b<ceiling(cover,a))){box(a-5*f,b,2,1,'#c3e3e7be');box(a+5*f,b,2,1,'#c3e3e7be');dot(a,b-3*f,'#defbff')}
   }
  }else if(!cover||y>cover.feet||y<ceiling(cover,x))box(x,y,d>.7?2:1,d>.7?2:1,d>.5?'#fffefe':'#e4faffbc')
 }
}
