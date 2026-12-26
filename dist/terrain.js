import {hash,noise,cell,project,clamp,treeTypes,iso,TILE} from './world.js'
import {paint,surface} from './pixels.js'
const spring=[
 '17466e 155787 167c9c 159cb0 28c3bf 67dfc4 c2ffd5',
 '46864c 62a34c 79b74c 95c74f aed359 c7df67 e5ed87',
 '204f49 256556 357d59 459357 62a955 87bf59 9ddd76',
 'b06332 bf7835 d48b37 df9e40 eab144 f4c655 f5da74',
 '356f60 428970 57a073 64b279 78bf79 9acd76 bad578',
 '656579 787888 898799 9895a0 aaa6a4 bcb8ac d5cfb4',
 'c38c56 d9a969 e3b971 f3ca7d f4d688 f5df9b ffe9bb',
 '753b2c 8a4d30 9e5e38 ac6e40 bd7c45 d58c4f df9959',
 '542e2e 713f30 995433 ae6437 c17b46 d89754 efb56b'
].map(s=>s.split(' ').map(x=>'#'+x))
const palettes=[spring,...[
 ['49894b 60a344 77b440 8abe42 9acc49 b6d750 cfe465','244f46 2c6746 37794b 45894e 589c54 78aa4b a2cb5b','997039 b58439 c99c42 dbad4e e4bd50 f3ce61 f9e492'],
 ['98512e b56935 c4823d d59b48 e8ad50 f4c761 fddd89','485740 546947 707947 898443 a09243 c1ae51 d9c463','93422f a85433 b96534 ca773a da893c ecaa49 f9c967','636d55 727e5a 85945e 959f6b a8ac71 c0bc7c d5d483'],
 ['8299b8 a8bcd0 bbcfe2 cbdfec dcedf6 e9f6fa fffdf2','546782 637e93 7494a7 90abbd abc4d0 c1d9e5 dbeaeb','9290a8 a9a9be bcbdd2 d8d6e0 e9e5e8 f1f0ef fff7e8','52718d 7196ad 84adc3 9dbfce b7dcdc c8ecee eaf8f1','505772 697795 8592ac 99acc7 acbfd3 cedee4 e9eee8']
].map(rows=>{
 const p=spring.slice()
 rows.forEach((row,i)=>p[i+1]=row.split(' ').map(x=>'#'+x))
 return p
})]
const paletteRGB=palettes.map(p=>p.map(row=>row.map(x=>parseInt(x.slice(1),16))))
const soil=[0x332c38,0x563738,0x784439,0x9a5737,0xb97544,0xe39c52]
const W=160,H=120
// Bilinear votes round the corner of an isolated cell without blurring the pixels.
// The domain warp stays in world space. Only bridge planks have hard straight edges.
function natural(w,a,b){
 const x=Math.floor(a),y=Math.floor(b),u=a-x,v=b-y
 const nw=cell(w,x,y),ne=cell(w,x+1,y),sw=cell(w,x,y+1),se=cell(w,x+1,y+1)
 if(nw===ne&&nw===sw&&nw===se)return nw
 const A=(1-u)*(1-v),B=u*(1-v),C=(1-u)*v,D=u*v
 const vote=t=>(t===nw?A:0)+(t===ne?B:0)+(t===sw?C:0)+(t===se?D:0)
 let best=nw,m=vote(nw)
 if(vote(ne)>m){best=ne;m=vote(ne)}
 if(vote(sw)>m){best=sw;m=vote(sw)}
 return vote(se)>m?se:best
}
function bake(w,bx,by,season){
 const colors=palettes[season],rgb=paletteRGB[season]
 const c=surface(W,H),{box,dot,line}=paint(c),img=c.createImageData(W,H),data=img.data
 const ox=bx*W,oy=by*H,s=w.seed,water=[],brush=[]
 const ww=W+36,hh=H+54,biomes=new Uint8Array(ww*hh),elev=new Uint8Array(ww*hh)
 for(let v=0;v<hh;v++)for(let u=0;u<ww;u++){
  const k=u+v*ww,i=u+ox-18,j=v+oy-27,x=iso?i/48+j/24:i/TILE,y=iso?j/24-i/48:j/TILE
  const g=cell(w,x,y)
  // The shovel uses the same stitched boundary as natural patches of meadow.
  const a=x+(noise(i/14,j/12,s)-.5)*.54+(hash(i,j,20)-.5)*.11
  const b=y+(noise(i/9,j/9,s+1)-.5)*.44+(hash(i,j,90)-.5)*.1
  const n=iso?cell(w,a,b):natural(w,a,b)
  biomes[k]=g===8||n===8?g:n
  elev[k]=biomes[k]!==0&&biomes[k]!==8?1:0
 }
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){
  const k=u+18+(v+27)*ww,i=u+ox,j=v+oy,p=(u+v*W)*4
  const g=biomes[k],a=hash(i,j,s),l=noise(i/32,j/19,s+4),m=noise(i/12,j/7,s-7),h=noise(i/5,j/3,s+24)
  let col,shade=clamp(Math.floor(l*2.8+m*2.1+h*1.1+a*.36+.06),0,6)
  if(!g){
   let dep=1
   while(dep<10&&!elev[k-dep*ww])dep++
   if(dep<=7){
    const t=noise(i/5,j/12,s),streak=hash(Math.floor(i/2),Math.floor(j/4),s)
    col=dep===1?rgb[biomes[k-ww]][0]:dep===2&&a<.5?soil[1]:soil[clamp(Math.floor(1.15+t*2+streak*1.7+a*.51-dep*.18),0,5)]
   }else{
    const near=elev[k+ww*3]||elev[k-ww*11]||elev[k+5-5*ww]||elev[k-5-5*ww]
    const mid=near||elev[k+ww*9]||elev[k-ww*18]||elev[k+13-8*ww]||elev[k-13-8*ww]
    col=rgb[0][clamp(Math.floor((near?3.48:mid?2.65:1.04)+noise(i/15,j/2,s+88)*.94+l*1.56+h*.24),0,6)]
    if((dep===8||elev[k+ww])&&a>.12)col=0xc0fff0
    else if((dep===9||elev[k+2*ww])&&a>.44)col=rgb[0][6]
    if(a<.006)water.push([u,v,hash(i,j,s+1),near])
   }
  }else if(g===8){
   const z=iso?((i+2*j)%8+8)%8:((j+14)%7+7)%7
   col=rgb[8][z<1?0:z<2?6:noise(i/10,j/5,s)>.6?4:3]
  }else{
   if(g===7){
    if(biomes[k-ww]!==7||biomes[k-ww*2]!==7)shade=0
    if(biomes[k+ww]!==7)shade=5
   }else if(!elev[k+ww])shade=5
   else if(!elev[k-ww]||!elev[k-ww*2])shade=g===6?2:1
   else if(biomes[k-ww]!==g&&g!==6)shade=Math.max(0,shade-1)
   col=rgb[g][shade]
   if(a<.023&&biomes[k+ww]===g&&biomes[k-ww*2]===g&&biomes[k-3]===g&&biomes[k+3]===g)brush.push([u,v,g,shade,hash(i,j,s+735)])
  }
  data[p]=col>>16;data[p+1]=col>>8&255;data[p+2]=col&255;data[p+3]=255
 }
 c.putImageData(img,0,0)
 for(let [u,v,g,n,b] of brush){
  const p=colors[g],low=p[Math.max(0,n-2)],hi=p[Math.min(n+2,6)],r=hash(u+ox,v+oy,78)
  if(g>=5||b<.64||season===3){box(u,v,r>.8?3:2,1,b<.45?hi:low);if(r>.6)dot(u+2,v-1,hi)}
  else if(b<.955){
   line(u-2,v-1,u-1,v,low);line(u,v,u+1,v-2,low);box(u-1,v-2,1,2,hi);dot(u+2,v-3,hi)
   if(r>.7){dot(u+2,v,low);box(u+4,v-1,1,2,hi)}
  }else{
   box(u,v-2,1,3,p[0]);box(u+1,v-1,1,1,p[1])
   const a=g===3?'#e54c27':g===2?'#d5dafa':g===4?'#f7a8ca':r<.4?'#fff0a2':'#fffbe1'
   box(u-1,v-3,3,1,a);box(u,v-4,1,3,a);dot(u,v-3,'#f4a12f')
   if(r<.48){dot(u+3,v+1,a);dot(u+5,v-1,'#fce379')}
  }
 }
 return {img:c.canvas,water}
}
export function terrain(){
 const cache=new Map()
 let stamp=''
 function reset(o){
  if(!o)return cache.clear()
  let [x,y]=project(o.x,o.y)
  for(let i=Math.floor((x-72)/W);i<=Math.floor((x+72)/W);i++)for(let j=Math.floor((y-66)/H);j<=Math.floor((y+66)/H);j++)cache.delete(i+','+j)
 }
 function draw(c,w,cx,cy,t,season=0){
  const current=season+'-'+iso
  if(current!==stamp){cache.clear();stamp=current}
  const {box,ellipse}=paint(c),chunks=[]
  for(let i=Math.floor(-cx/W);i<=Math.floor((c.canvas.width-cx)/W);i++)
  for(let j=Math.floor(-cy/H);j<=Math.floor((c.canvas.height-cy)/H);j++){
   let id=i+','+j,chunk=cache.get(id)
   if(!chunk){chunk=bake(w,i,j,season);if(cache.size>=120)cache.delete(cache.keys().next().value)}
   else cache.delete(id)
   cache.set(id,chunk)
   const x=cx+i*W,y=cy+j*H;c.drawImage(chunk.img,x,y);chunks.push([x,y,chunk])
  }
  for(let [x,y,chunk] of chunks)for(let [u,v,b,near] of chunk.water){
   let a=x+u,f=y+v,phase=t*1.9+b*93
   if(near&&b<.058&&season!==3){
    ellipse(a,f+1,4,2,'#297872');ellipse(a,f,4,2,'#90bf4e');box(a+2,f,3,1,'#45997d');box(a-2,f-1,3,1,'#cbea71')
    if(b<.024){box(a-2,f-3,4,2,'#ef75a0');box(a-1,f-4,2,2,'#fff2ec')}
   }else if(Math.sin(phase)>.25){
    const r=Math.floor(Math.sin(phase)*4)
    box(a+Math.sin(phase*.7)*2-r,f,r*2,1,b<.31?'#bafae6':'#68d4d2')
    if(b<.25&&r>=3)box(a+2,f+2,3,1,'#e3fff7')
   }
  }
 }
 return {draw,reset}
}
// Reuse the same translucent pixels for trees of the same species.
const shadows=new Map()
export function shadow(g,x,y,t){
 let img=shadows.get(t)
 if(!img){
  const ctx=surface(80,32)
  paintShadow(paint(ctx),28,13,t)
  img=ctx.canvas
  shadows.set(t,img)
 }
 g.c.drawImage(img,x-28,y-13)
}
function paintShadow(g,x,y,t){
 const {ellipse,c}=g,big=treeTypes.includes(t)
 const size=big?9:({tent:18,pot:13,fire:12,bed:14,ripe:14,rock:12,berry:10,reed:8,hero:8,bush:10,grass:7,twig:7})[t]||5
 c.globalAlpha=.29
 if(big){
  const h=t==='pine'?23:20
  g.line(x-1,y-2,x+h,y+6,'#082f36',4)
  ellipse(x+h,y+6,t==='birch'?13:22,10,'#103934')
  ellipse(x+h+8,y+9,9,4,'#103934');ellipse(x+h+4,y+2,10,4,'#103934')
 }
 ellipse(x+2,y+1,size+1,Math.max(2,Math.round(size*.37)),'#14303c')
 c.globalAlpha=.38;ellipse(x,y,Math.max(3,size-2),Math.max(1,Math.round(size*.23)),'#192534');c.globalAlpha=1
}
const diamonds=new Map()
export function tileMark(c,x,y,col,fill=false){
 if(!iso){
  const {box}=paint(c,x-TILE/2,y-TILE/2)
  if(fill)box(0,0,TILE,TILE,col)
  else for(let i of [0,TILE-1])for(let j of [0,TILE-7]){
   box(i,j,1,7,col);box(j,i,7,1,col)
  }
  return
 }
 const id=col+(fill?'solid':'edge')
 if(!diamonds.has(id)){
  const ctx=surface(50,26)
  paintDiamond(ctx,col,fill)
  diamonds.set(id,ctx.canvas)
 }
 c.drawImage(diamonds.get(id),x-25,y-13)
}
function paintDiamond(c,col,fill){
 const {line,box}=paint(c,25,13)
 if(fill){for(let i=-11;i<=11;i++){let w=24-2*Math.abs(i);box(-w,i,w*2,1,col)}}
 else for(let a of [-1,1])for(let b of [-1,1])line(a*24,0,0,b*12,col)
}
