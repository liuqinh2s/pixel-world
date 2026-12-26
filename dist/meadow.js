import {noise,cell,hash,at} from './world.js'
import {shrub} from './forest.js'
import {surface} from './pixels.js'
import {ripples} from './harbor.js'

let veil=null
function clouds(){
 if(veil)return veil
 const c=surface(320,224),img=c.createImageData(320,224)
 for(let j=0;j<224;j++)for(let i=0;i<320;i++){
  const x=i/52,y=j/43
  const shade=(a,b)=>noise(a,b,51)*.83+.17*noise(a*2,b*2,155)
  const a=i/320,b=j/224
  const val=(shade(x,y)*(1-a)+a*shade(x-320/52,y))*(1-b)+(shade(x,y-224/43)*(1-a)+a*shade(x-320/52,y-224/43))*b
  const index=(i+j*320)*4,alpha=Math.max(0,Math.min(6,Math.round((val-.40)*14)))
  img.data.set([12,42,73,alpha*9],index)
 }
 c.putImageData(img,0,0)
 return veil=c.canvas
}
export function daylight(c,W,H,t,off,sky,reduced){
 const x=(off[0]+Math.floor(t*(reduced?0:sky.wind?9:3)))%320,y=(off[1]+Math.floor(t*(reduced?0:1.4)))%224
 let img=clouds()
 for(let i=x-320;i<W;i+=320)for(let j=y-224;j<H;j+=224)c.drawImage(img,i,j)
 if(!sky.wet&&!sky.snow){
  c.globalCompositeOperation='screen'
  let a=c.createLinearGradient(0,0,W*.75,H*.8)
  a.addColorStop(0,'#ffcc5838');a.addColorStop(.52,'#ffec8a09');a.addColorStop(1,'#ed6b3605')
  c.fillStyle=a;c.fillRect(0,0,W,H)
  c.globalCompositeOperation='source-over'
 }
}
export function groundLife(g,w,i,j,x,y,tm,sky){
 const k=cell(w,i,j)
 if(k>=7)return
 const {dot,box,ellipse,line}=g
 const a=hash(i,j,w.seed+199),b=hash(i,j,w.seed+23)
 const v=a*11|0
 if(k===0){
  if(a<.075&&b>.3){
   const X=x+Math.sin(tm*.58+b*10)*8,Y=y+Math.cos(tm*.75)*2,side=Math.cos(tm*.58+b*10)>0?1:-1
   ellipse(X,Y,5,2,'#104d6f9b')
   line(X-5*side,Y,X-7*side,Y+Math.sin(tm*6)*2,'#16445d7e',2)
   box(X+side*2,Y-1,2,1,'#b2d8bc8a')
   if(Math.sin(1.6*tm+i+j)>.89)ripples(g,x,y,tm,7,'#abfff29a')
  }
  if(a>.93&&b>.44){
   const u=(tm*.54+v*.31)%1
   if(u<.48){box(x-2,y,5,1,'#a8f6ea');box(x,y-2,1,5,'#e1fff5')}
  }
  return
 }
 if(k>4)return
 const tree=at(w,i,j)?.t
 const bank=!cell(w,i+1,j)||!cell(w,i-1,j)||!cell(w,i,j+1)||!cell(w,i,j-1)
 const weight=noise(i*.45,j*.45,w.seed+15)
 if(bank||['oak','birch','maple','pine'].includes(tree)||!tree&&a<.065&&weight>.45){
  let u=x+(b<.5?-1:1)*(7+Math.floor(a*4)),h=y+Math.round(b*12)-3
  if(k===3)shrub(g,u,h,v,sky.season===3?3:2,true,b>.58)
  else shrub(g,u,h,v,sky.season,bank||a>.66,b>.52)
  if(bank&&a>.62){
   for(let z=0;z<3;z++){
    let X=x-9+z*5,Y=y+7+Math.round(2*Math.sin(z*4))
    ellipse(X,Y,3,2,'#334746');box(X-2,Y-1,4,1,'#90a58c');dot(X-1,Y-2,'#ece3ad')
   }
  }
 }
 if(!tree&&weight>.49&&b<.69&&sky.season!==3){
  for(let q=0;q<4;q++){
   let u=x+Math.round((hash(i,j,q)-.5)*24),z=y+Math.round((hash(i,j,q+4)-.5)*18)
   const lean=Math.round(Math.sin(tm*(sky.wind?4:2)+x*.07)*1.45)
   line(u,z,u-1+lean,z-3,'#578f42')
   line(u+1,z,u+2+lean,z-2,'#70aa39')
   dot(u-1+lean,z-3,'#e3ec71')
   if(b<.12){box(u-1+lean,z-5,2,2,v%2?'#ff9365':'#fffde0');dot(u-1+lean,z-4,'#ffd141')}
  }
 }
}
export function birds(g,W,H,tm,off,sky){
 if(sky.wet||sky.weather==='blizzard')return
 const {line,dot,box,ellipse}=g
 for(let i=0;i<3;i++){
  let x=(W+210+(tm*37+off[0]*.16)%(W+600))%(W+600)-210-i*16
  let y=H*.32+Math.sin(tm*.54)*14-i*6+off[1]*.09
  let f=Math.round(Math.sin(tm*7+i)*3)
  ellipse(x+4,y+43,5,1,'#17314644')
  line(x-6,y-f,x,y+1,'#284254',2);line(x,y+1,x+6,y-f,'#284254',2)
  line(x-6,y-f,x,y,'#fff3c3');line(x,y,x+5,y-f,'#fffdde')
  box(x-1,y,5,2,'#fff7df');dot(x+4,y,'#ff9843')
 }
}
