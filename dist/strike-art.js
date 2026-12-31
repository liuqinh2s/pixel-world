import {weapons} from './arsenal.js'
import {beasts} from './combat.js'
import {clamp,project} from './world.js'
const K='291f34',wood='bd6c38',gold='ffd272',shine='fff3c2',blue='b4e3d9'
export function handStrike(put,f,pose,id){
 const [x,y]=f.hand,cut=pose.strike,kind=weapons[id]
 if(!kind)return
 const [dx,dy]=pose.aim||[8,-16],D=Math.hypot(dx,dy+7)||1
 const forward=Math.atan2(dy-8-y,Math.max(0,Math.abs(dx)-x))
 const n=cut?f.phase:0
 const amt=[0,0,0,0,.04,.34,.73,1,.98,.43,0][n]
 const thrust=['spear','hand','bow','sling','ember'].includes(id)
 let theta=thrust?(-1.16+forward*0.2)*(1-amt)+forward*amt:
     [-1.2,-1.43,-1.93,-2.1,-1.83,-1.15,-.47,0,.43,.24,-1.17][n]+amt*forward
 if(id==='bow'||id==='sling')theta=cut?forward:-.4
 const cs=Math.cos(theta),sn=Math.sin(theta),px=Math.round,py=Math.round
 const pt=(a,b,col)=>put(px(x+cs*a-sn*b),py(y+sn*a+cs*b),col)
 function shaft(a,z,r,color){
  for(let i=a;i<=z;i+=.5)for(let j=-r;j<=r;j+=.5)pt(i,j,color)
 }
 function disk(a,b,r,col){
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(i*i+j*j<=r*r)pt(a+i,b+j,col)
 }
 if(id==='hand'){
  const end=Math.round(amt*Math.min(11,Math.max(1,D-11)))
  shaft(0,end,2,K);shaft(0,end,1,'cb7252')
  disk(end+1,0,3,K);disk(end+1,0,2,'ffb87c');pt(end+1,-1,shine);pt(end,0,'ef8557')
  return
 }
 if(id==='bow'){
  for(const sign of [-1,1])for(let i=0;i<=10;i+=.35){
   const d=3-.076*i*i
   disk(d,sign*i,1,K);pt(d,i*sign,i>8?gold:wood)
   if(n<7)pt(-5-(1-i/10)*(cut?7:0),sign*i,'f1e6bc')
   else pt(-i*.46,sign*i,'f1e6bc')
  }
  if(n>1&&n<7){shaft(-10,10,.5,gold);disk(10,0,1,blue)}
  return
 }
 if(id==='sling'){
  shaft(-3,4,1.65,K);shaft(-3,4,.65,wood)
  for(const sign of [-1,1])for(let i=0;i<5;i+=.5){
   disk(i+3,sign*i,1,K);pt(i+3,sign*i,gold)
   pt(7-i*2.5,sign*(4-i),'e9c589')
  }
  if(n<7)disk(-5,0,2,'7e9eb7')
  return
 }
 const length=({club:14,spear:24,sabre:17,thorn:19,ember:19,shovel:17})[id]||17
 const end=Math.round(length+(Math.min(id==='spear'?38:id==='thorn'?44:25,Math.max(length,Math.hypot(Math.abs(dx)-x,dy-8-y)))-length)*amt)
 shaft(-5,end,1.6,K);shaft(-4,end-1,.65,wood)
 for(let i=3;i<=end-2;i++)pt(i,-1,i%5?gold:wood)
 disk(-4,0,1,gold)
 if(id==='spear'||id==='sabre'){
  const l=id==='sabre'?end-3:8
  for(let i=0;i<=l;i+=.5){
   const w=id==='sabre'?Math.min(2.5,(l-i)*.6):Math.min(2.6,(l-i)*.48,i+1)
   for(let h=-w-1;h<=w+1;h+=.45)pt(end-l+i,h,Math.abs(h)>w?K:h<0?shine:id==='sabre'?'fc9647':'66a4bc')
  }
  for(let j=-3;j<=3;j++)pt(end-l,j,j%2?'db5741':gold)
 }else if(id==='ember'){
  disk(end,0,5,K);disk(end,0,4,'418acc');disk(end,0,3,'51ddec');disk(end,-1,1,'fffddb')
 }else{
  for(let i=5;i<=end;i++){
   const r=Math.min(4,Math.round((i-1)*.35))
   disk(i,0,r,K);disk(i,0,r-1,id==='thorn'?'76427c':'97442e')
  }
  for(let i=6;i<=end;i++){
   pt(i,-1,id==='thorn'?'ec80a6':'e49246')
   if(i%4===0)for(const sign of [-1,1])for(let j=1;j<5;j++)pt(i+j*.4,j*sign,id==='thorn'?j===4?K:shine:'66332c')
  }
 }
}
const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717']
function number(g,x,y,n,col){
 const a=String(n)
 x-=a.length*2
 for(const w of [1,0])for(let i=0;i<a.length;i++)for(let j=0;j<5;j++)for(let b=0;b<3;b++)if(+digits[+a[i]][j]&(4>>b))g.box(x+i*4+b-w,y+j-w,1+2*w,1+2*w,w?'#2b1834':col)
}
export function hpBar(g,x,y,a,focus){
 const spec=beasts[a.kind]
 if(!spec||a.leaving||!focus&&!a.warn&&(!a.hp||a.hp>=(a.maxHp||spec[0])))return
 y-=({kite:51,frost:49,badger:a.elder?37:32,hare:44,pig:35,fin:35,webSpider:21,arm:38,bat:35,yak:28,turkey:25})[a.kind]||20
 g.box(x-10,y,21,4,'#2b1c30');g.box(x-9,y+1,Math.max(1,Math.round(19*(a.hp??spec[0])/(a.maxHp||spec[0]))),2,a.warn?'#ffc340':'#f06151')
 if(a.armor)for(let i=0;i<a.armor;i++)g.box(x-9+i*10,y+4,9,2,'#9cfeff')
 if(a.warn){
  g.box(x-1,y-9,3,8,'#2b1c30');g.box(x,y-8,1,4,'#ffdc65');g.dot(x,y-3,'#ff914e')
 }
}
export function combatArt(g,sim,screen,reduce){
 const {shots,marks}=sim.combat,t=sim.data.time
 for(const s of shots){
  const u=clamp((t-s.start)/s.duration,0,1),[x,y]=screen(s.from.x*(1-u)+s.x*u,s.from.y*(1-u)+s.y*u)
  const [dx,dy]=project(s.x-s.from.x,s.y-s.from.y),d=Math.hypot(dx,dy)||1
  const Y=y-11-10*u*(1-u)
  if(s.id==='bow'){
   g.line(x-10*dx/d,Y-10*dy/d,x,Y,'#241e2a',2);g.line(x-10*dx/d,Y-10*dy/d,x,Y,goldHex);g.box(x-1,Y-1,3,3,'#e9fff4')
  }else if(s.id==='ember'){
   for(let i=5;i>=0;i--)g.ellipse(x-i*3*dx/d,Y-i*3*dy/d,3-i*.45,3-i*.45,i?'#41bdfb':'#e0ffff')
  }else{g.ellipse(x,Y,3,3,'#281e33');g.ellipse(x,Y-1,2,2,'#adc8d9')}
 }
 for(const m of marks){
  const u=(t-m.start)/.57,[x,y]=screen(m.x,m.y)
  if(u<0||u>1)continue
  if(m.how==='miss'){
   if(!reduce&&u<.6)for(let i=-2;i<=2;i++)g.box(x+Math.round(6*i*u),y-7*Math.sin(u*5),2,1,'#dfbb7d')
   continue
  }
  const col=m.how==='hurt'?'#ff8572':m.how==='counter'?'#9cfff5':'#ffe584'
  if(!reduce&&u<.46)for(let i=0;i<7;i++){
   const theta=i*6.28/7,r=4+u*25,dx=Math.cos(theta),dy=Math.sin(theta)
   g.line(x+dx*r,y-9+dy*r,x+dx*(r+4-u*7),y-9+dy*(r+4-u*7),i%2?col:'#fffceb',i%3?1:2)
  }
  number(g,x+4,y-22-(reduce?4:Math.round(11*Math.sin(u*2))),m.n,col)
 }
}
const goldHex='#ffd784'

// Project a real world-space radius, including when the map is tilted.
function ring(g,screen,x,y,r,u,outer,inner){
 let prev
 for(let j=0;j<=72;j++){
  const a=(j/72-.25)*Math.PI*2
  const p=screen(x+Math.cos(a)*r,y+Math.sin(a)*r)
  if(prev&&j%6!==1){
   g.line(...prev,...p,'#402037',2)
   g.line(...prev,...p,j<=72*u?inner:outer)
  }
  prev=p
 }
}
export function bogSignals(g,sim,screen,reduce){
 const t=sim.data.time
 for(const [a,s] of sim.combat.tells){
  if(a.kind!=='arm'){
   const f=(t-s.start)/beasts[a.kind][3]
   if(f<1)ring(g,screen,s.x,s.y,.92,f,a.kind==='frost'?'#316fab':'#e16831',a.kind==='frost'?'#9bfaff':'#ffda69')
   else if(a.stun>t)ring(g,screen,a.x,a.y,.65,Math.min(1,(a.stun-t)/beasts[a.kind][4]),'#295e6e','#61ffea')
   continue
  }
  const wind=beasts.arm[3],elapsed=t-s.start,second=elapsed>wind+.125
  const f=elapsed-wind-(second?.25:0),progress=clamp(1+f/(second?.125:wind),0,1)
  const [x,y]=screen(s.x,s.y)
  if(elapsed<wind+.38){
   ring(g,screen,s.x,s.y,.92,progress,'#db593f',second?'#ffeeb8':'#ffa744')
   if(!reduce&&f<0)for(let n=0;n<6;n++){
    const angle=n*1.047+t*.68,r=.87-.59*progress
    const [u,v]=screen(s.x+r*Math.cos(angle),s.y+r*Math.sin(angle))
    g.box(u-1,v-1,3,3,'#622744');g.dot(u,v,'#ffcf79')
   }
   if(s.breach){
    const [bx,by]=screen(a.x,a.y)
    const r=clamp(elapsed/wind*1.3,0,1)
    for(let i=0;i<6;i++){
     const u=Math.max(0,r-i*.065)
     const X=bx+(x-bx)*u,Y=by+(y-by)*u+(i%2?1:-1)
     g.ellipse(X,Y,4-i*.42,2,'#493047');g.box(X-1,Y-2,2,2,'#e88771')
    }
    const height=Math.round(23*clamp(1-Math.abs(f-.02)*8,0,1))
    for(let j=0;j<height;j++){
     const w=Math.floor(5*(1-j/height)),X=Math.round(x+Math.sin(j*.16)*3)
     g.box(X-w-1,y-j,w*2+3,1,'#361e34')
     g.box(X-w,y-j,w*2+1,1,j>height-5?'#ffce88':'#ae4461')
     if(w>1)g.box(X-w+1,y-j,2,1,'#ff9271')
    }
   }
   if(!reduce&&f>=0)for(let i=0;i<10;i++){
    const r=6+f*123,dx=Math.cos(i*2.513),dy=Math.sin(i*2.513)
    g.line(x+r*dx,y+r*.65*dy-4,x+(r+6)*dx,y+(r+6)*.65*dy-4,i%2?'#ffd596':'#ec775a',2)
   }
  }
  if(s.second&&!s.connected&&s.victim===sim.data.p){
   const [bx,by]=screen(a.x,a.y)
   for(const d of [-1,1]){
    const X=bx+d*(reduce?12:Math.round(13+Math.sin(t*12)*2))
    for(let i=-1;i<=1;i++)g.line(X+d*4,by-12+i,X,by-8+i,i?'#17546b':'#94fff4',2)
    g.line(X,by-8,X+d*4,by-4,'#94fff4',2)
   }
  }
 }
}
