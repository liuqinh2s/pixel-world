import {noise,cell,hash,at} from './world.js'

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
  img.data.set([12,42,73,alpha*4],index)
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
  a.addColorStop(0,'#ffda6818');a.addColorStop(.52,'#ffec8a07');a.addColorStop(1,'#ed6b3605')
  c.fillStyle=a;c.fillRect(0,0,W,H)
  c.globalCompositeOperation='source-over'
 }
}
// Shared by the ground, canopy and crops, so a gust only passes a spot once.
export function gustAt(sky,t,i,j,reduced=false){
 if(!sky.wind||reduced)return 0
 const dir=sky.wet?-1:1
 const phase=t*2.1-dir*i*.52-j*.24
 return dir*(.5+.32*Math.sin(phase)+.18*Math.sin(phase*.61))
}
export function groundLife(g,w,i,j,x,y,tm,sky,gust=0){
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
 const occ=at(w,i,j)?.t
 const bank=!cell(w,i+1,j)||!cell(w,i-1,j)||!cell(w,i,j+1)||!cell(w,i,j-1)
 const winter=sky.season===3,fall=sky.season===2||k===3
 const pale=winter?'#f5ffff':fall?'#fff4b3':'#eff595'
 const straw=winter?'#a2adc2':fall?'#df913a':k===2?'#687334':'#8e9c39'
 const shade=winter?'#8e8ba2':fall?'#a65e2e':'#6d7529'
 const breeze=gust*.18
 function spray(u,z,ht,l,n,col){
  for(let q=0;q<n;q++){
   const h=ht*(.35+hash(i+q,j,l)*.68),X=u+l*(hash(i,j-q,56)-.5)
   line(X,z,X+h*(breeze+hash(i+q,j,12)-.61),z-h,col)
  }
 }
 const weight=noise(i*.5,j*.5,w.seed+15)
 if(bank||!occ&&a<.24&&weight>.34){
  let u=x+(b-.5)*18,z=y+5+Math.round((a-.5)*11)
  const size=(bank?6:3)+b*(bank?6:4)
  spray(u,z,size,14,10,bank?shade:straw)
  spray(u-1,z-1,size*.91,14,7,bank?straw:pale)
  if(bank&&a>.45){
   ellipse(u-4,z+2,4,2,shade);ellipse(u-5,z+1,3,2,'#d68c50')
   box(u-6,z,3,1,'#ffe693')
  }
 }
 if(winter||occ)return
 const patch=j===-1&&i===-3||j===-2&&(i===1||i===6)||j===2&&i===2
 if(weight>.44&&b<.25||patch){
  const total=(patch?20:11)+(a*19|0)
  for(let q=0;q<total;q++){
   const r=hash(i+q,j,16),h=hash(i,j-q,68)
   const u=x+(r-.5)*36,z=y+(h-.5)*10-r*5
   const dx=breeze*(h*4+3),c=['#3979a0','#548bb9','#6fb3d1','#fffad2','#ffeba0'][q%5]
   if(q%3===0)line(u,z,u+dx,z-3,straw)
   box(u+dx,z-4,1+(q%2),q%4?1:2,c)
  }
 }else if(b<.54)spray(x+12*a,y-5,3+3*b,10,4,b<.27?pale:straw)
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
