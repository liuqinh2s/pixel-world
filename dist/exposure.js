import {surface,paint} from './pixels.js'
import {hash,noise,clamp} from './world.js'

const unit=x=>clamp(x,0,1)
export function exposure(p){
 const cold=unit((39-p.heat)/32),hot=unit((p.heat-65)/30)
 const freezing=p.heat<12,scorching=p.heat>88
 return {cold,hot,chill:unit((33-p.heat)/24),freezing,scorching,
  danger:freezing||scorching||p.hunger===0||p.mind===0,low:unit((26-p.hp)/26)}
}
export const beatLength=1.18
export function warning(status,hurt,clock,reduced){
 const {danger,low}=status
 const impact=unit(hurt/.35)
 if(reduced)return danger?.38:low*.29
 // A brief contraction followed by a much longer release. Nothing
 // flashes over the player or the centre of the field of view.
 const phase=(clock%beatLength)/beatLength
 const beat=Math.exp(-((phase-.14)**2)/.016)+.32*Math.exp(-((phase-.4)**2)/.015)
 return unit(Math.max(impact,(danger?.14:0)+low*.14+beat*((danger?.68:0)+.38*low)))
}
function vignette(w,h,palette,depth){
 const c=surface(w,h)
 for(const [x,y,a,b]of [[0,0,depth,0],[w,0,w-depth,0],[0,0,0,depth],[0,h,0,h-depth]]){
  const gr=c.createLinearGradient(x,y,a,b)
  palette.forEach(([k,col])=>gr.addColorStop(k,col))
  c.fillStyle=gr;c.fillRect(0,0,w,h)
 }
 return c.canvas
}
const frostColors=[[0,'#509bd1ed'],[.19,'#7ac9efd9'],[.55,'#c6f6ff55'],[1,'#caf8ff00']]
const heatColors=[[0,'#fb6123db'],[.26,'#ff902ea1'],[.62,'#ffc65142'],[1,'#ffdf6e00']]
const bloodColors=[[0,'#9e001efa'],[.11,'#ed0e2eed'],[.36,'#ef1f379a'],[.69,'#ed27383a'],[1,'#d4143100']]

// A stable seed and rooted branches let the same crystals grow and
// retreat. Coordinates are native game pixels, independent of camera zoom.
function crystals(w,h,cold){
 const scale=clamp(Math.min(w,h)/265,.8,1.7),depth=scale*(6+28*cold)
 const frost=vignette(w,h,frostColors,depth),ctx=frost.getContext('2d'),g=paint(ctx)
 for(let side=0;side<4;side++){
  ctx.save()
  const len=side%2?h:w
  if(side===1)ctx.setTransform(0,1,-1,0,w,0)
  if(side===2)ctx.setTransform(-1,0,0,-1,w,h)
  if(side===3)ctx.setTransform(0,-1,1,0,0,h)
  const rnd=(i,s)=>hash(i,s,side+81)
  const corner=x=>1+1.45*(1-unit(Math.min(x,len-x)/(len*.24)))**2
  const lip=x=>Math.floor((.32+noise(x/26,side,44)*.68)*corner(x)*cold*depth*.55)
  // A layer of translucent, alternating blue and white facets under the frost.
  if(cold>.28)for(let j=0;j<len;){
   const next=j+8+Math.round(20*rnd(j,0))
   const x=Math.round(j+(next-j)*rnd(j,2)),y=lip(x),rise=Math.round(y*(.5+.6*rnd(j,3)))
   g.poly([j,0,next,0,x,rise],rnd(j,1)<.5?'#427cce75':'#c5efff86')
   g.poly([x,0,next,0,x,rise],'#e4fcff68')
   g.line(x,rise,next,0,'#f0ffff98')
   if(side===0&&cold>.65&&rnd(j,5)>.46){
    const k=rise+Math.round((cold-.65)*depth*(.7+1.3*rnd(j,8)))
    g.poly([x-3,0,x+3,0,x,k],'#a1e8ffdb')
    g.line(x-2,1,x,k,'#faffffdd')
   }
   j=next
  }
  for(let i=0;i<len;i+=7){
   const x=i+Math.floor(rnd(i,7)*7)
   const size=scale*corner(x)*(4+19*rnd(i,4))*unit((cold-.48*rnd(i,6))*1.55)
   if(size<2)continue
   const sign=rnd(i,1)>.5?1:-1
   const dx=sign*(.18+.9*rnd(i,8)),dy=1/Math.hypot(1,dx)
   const stem=(u,v,k,col)=>g.line(u,v,u+dx*dy*k,v+dy*k,col)
   const length=Math.round(size)
   stem(x+1,0,length,'#5dbbeba8');stem(x,0,length,'#f2ffffe0')
   for(let j=3;j<length-1;j+=3){
    const u=x+dx*dy*j,v=dy*j
    for(let dir of [-1,1]){
     const branch=Math.min(j*.76,(length-j)*.77)*(rnd(i,j+dir)*.65+.63)
     const a=u+dy*(dx*.38+dir)*branch,b=v+dy*(.38-dir*dx)*branch
     g.line(u,v,a,b,'#e6ffffca')
     if(branch>3)stem((a+u)/2,(b+v)/2,branch*.42,'#ecffffbb')
    }
   }
   const tip=x+length*dx*dy,y=length*dy
   g.dot(tip+2*sign,y+1,'#ffffffd9')
   if(size>17&&rnd(i,10)>.46){
    g.line(tip-1,y,tip+1,y,'#ffffff');g.line(tip,y-2,tip,y+2,'#ffffff')
   }
  }
  ctx.restore()
 }
 return frost
}
export function makeExposure(){
 let key='',rim,fire,ice,layer=-1,clouds=[],wait=.18,next=0,air=0
 function breath(g,p,sky,state,mouth,offset,dt,reduce,blocked,onBreath){
  wait-=dt;air=Math.max(0,air-dt)
  if(reduce){clouds=[];air=0;return}
  if((sky.cold||state.cold>0)&&wait<=0&&!blocked){
   const dir=p.flip?-1:1,k=next++
   wait=2.65-state.chill*.98+.3*hash(k,1)
   if(state.chill>.36)onBreath?.()
   air=.26
   const [u,v]=mouth
   for(let i=0;i<6;i++)clouds.push({a:-i*.065,x:u-offset[0],y:v-offset[1],dir,
    speed:14+hash(i,k)*10,up:6+hash(k,i,4)*10,r:1.6+hash(k,i,3)*1.65})
  }
  g.c.save()
  for(const b of clouds){
   b.a+=dt
   if(b.a<0||b.a>1.05)continue
   // Leave the lips horizontally before lifting, so the plume clears the eyes.
   const x=b.x+offset[0]+b.dir*(1+b.a*b.speed),y=b.y+offset[1]+Math.min(1,b.a*6)-Math.max(0,b.a-.21)**1.4*b.up
   const r=Math.round(1+b.r*b.a*1.9)
   g.c.globalAlpha=.86*(1-b.a/1.05)**1.15
   g.ellipse(x,y+1,r,Math.max(1,r-1),'#8ec8e366')
   g.ellipse(x,y,r,Math.max(1,r-1),'#faffff')
  }
  clouds=clouds.filter(b=>b.a<1.05);g.c.restore()
  if(state.hot>.35&&!blocked){
   const f=(-wait%1.36+1.36)%1.36
   if(f<.88){
    const x=mouth[0]+(p.flip?6:-6),y=mouth[1]-6+Math.round(f*f*12)
    g.box(x-1,y,3,3,'#427ba8');g.box(x,y-1,1,3,'#eaffff')
   }
  }
 }
 function edges(c,w,h,status,hurt,t,reduced){
  const alpha=warning(status,hurt,t,reduced)
  if(!status.cold&&!status.hot&&!alpha)return
  if(key!==w+'x'+h){
   key=w+'x'+h;layer=-1
   const d=clamp(Math.min(w,h)*.133,24,72)
   rim=vignette(w,h,bloodColors,d);fire=vignette(w,h,heatColors,d)
  }
  c.save()
  if(status.cold){
   const n=Math.ceil(status.cold*36)
   if(layer!==n){ice=crystals(w,h,n/36);layer=n}
   c.globalAlpha=unit(status.cold*1.58);c.drawImage(ice,0,0)
  }
  if(status.hot){c.globalAlpha=status.hot;c.drawImage(fire,0,0)}
  if(alpha){c.globalAlpha=alpha;c.drawImage(rim,0,0)}
  c.restore()
 }
 return {breath,edges,get exhale(){return air>0}}
}

// Match the viewport, never the zoomed terrain buffer. Only orientation or
// a window resize can change the scale and seed positions of the rim.
export function screenRim(canvas){
 const c=canvas.getContext('2d')
 let active=true
 function resize(width,height){
  const scale=clamp(Math.min(width,height)/250,1,4)
  const w=Math.ceil(width/scale),h=Math.ceil(height/scale)
  if(canvas.width===w&&canvas.height===h)return
  canvas.width=w;canvas.height=h;c.imageSmoothingEnabled=false;active=false
 }
 function paint(fx,state,hurt,time,reduced){
  const {width:w,height:h}=canvas
  if(active)c.clearRect(0,0,w,h)
  active=!!(state.cold||state.hot||warning(state,hurt,time,reduced))
  if(active)fx.edges(c,w,h,state,hurt,time,reduced)
 }
 return {resize,paint}
}
