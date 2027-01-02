import {hash,noise,cell,project,clamp,treeTypes,iso,TILE} from './world.js'
import {paint,surface} from './pixels.js'
const spring=[
 '315c7d 376e88 3a8498 3c93a2 45acb0 77c5b5 b0e4c9',
 '75933c 8eac42 a5c84f b9d563 cce17a e2ea8c fbf1a6',
 '244c45 335b4c 416c54 507e5c 65915e 82a863 b1c779',
 '98442d b65a2c cf702c e98c32 f1a241 ffb650 ffda74',
 '255563 2e7075 378587 479b92 5eac97 78bf9e a2dbab',
 '57536d 696480 7e7997 9189a4 aaa1b4 c3b9c1 dcd3ca',
 'c38c56 dfaa68 eabc76 f2d28e f6dd9c fbe6b0 fff0cb',
 '753b2c 8a4d30 9e5e38 ac6e40 bd7c45 d58c4f df9959',
 '542e2e 713f30 995433 ae6437 c17b46 d89754 efb56b'
].map(s=>s.split(' ').map(x=>'#'+x))
// A stable set of pigments for craftwork. Cloth does not change with the season.
export const pigments={lake:spring[0],fir:spring[2],slate:spring[5],sand:spring[6],plank:spring[8]}
const palettes=[spring,...[
 ['628333 759736 85af44 9fbd4a b5c956 c9dd68 e4e77a','244f46 2c6746 37794b 45894e 589c54 78aa4b a2cb5b','a05528 b46531 ce8039 e49838 f5af45 ffc652 ffde78'],
 ['cc7939 ec9d46 f8b453 ffc668 ffd37a ffdf8c fff1ae','2b483d 42583e 566942 657947 80924b 9daa55 c5c365','c15e31 db7133 ee8236 f99842 ffaa4c ffbb61 ffd079','285457 326562 427869 559171 71a779 89b886 a5cc8a'],
 ['8299b8 a8bcd0 bbcfe2 cbdfec dcedf6 e9f6fa fffdf2','546782 637e93 7494a7 90abbd abc4d0 c1d9e5 dbeaeb','9290a8 a9a9be bcbdd2 d8d6e0 e9e5e8 f1f0ef fff7e8','52718d 7196ad 84adc3 9dbfce b7dcdc c8ecee eaf8f1','505772 697795 8592ac 99acc7 acbfd3 cedee4 e9eee8']
].map(rows=>{
 const p=spring.slice()
 rows.forEach((row,i)=>p[i+1]=row.split(' ').map(x=>'#'+x))
 return p
})]
const paletteRGB=palettes.map(p=>p.map(row=>row.map(x=>parseInt(x.slice(1),16))))
const soil=[0x704639,0x8d5039,0xa45737,0xc07041,0xdf9353,0xffc675]
const W=160,H=120
// Soft worn paths fade out at the edge of the starting clearing.
function glade(i,j,k,season,shade){
 if(k!==1||season===3||i< -150||i>265||j< -122||j>176)return shade
 const dy=j+2*Math.sin(.036*i+4)+7*Math.sin(i*.023+2.45)-i*.19+2.6*Math.cos(i*.034+j*.11)+1.33*Math.sin(i*.205)
 const d=Math.min(Math.abs(dy),Math.abs(j+1.65*i-96+4*Math.sin(i*.09)+3*Math.cos(j*.02))*.7+3)
 const fade=clamp((147-Math.hypot((i-43)*.72,j-8))/45,0,1)
 return clamp(shade+Math.round((.48+clamp((20-d)/19,0,1)*2.6)*fade),0,6)
}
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
  const a=x+(noise(i/19,j/15,s)-.5)*.39+(hash(i,j,20)-.5)*.04
  const b=y+(noise(i/14,j/14,s+1)-.5)*.39+(hash(i,j,90)-.5)*.045
  const n=iso?cell(w,a,b):natural(w,a,b)
  biomes[k]=g===8||n===8?g:n
  elev[k]=biomes[k]!==0&&biomes[k]!==8?1:0
 }
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){
  const k=u+18+(v+27)*ww,i=u+ox,j=v+oy,p=(u+v*W)*4
  const g=biomes[k],a=hash(i,j,s),l=noise(i/44,j/23,s+4),m=noise(i/18,j/10,s-7),h=noise(i/8,j/4,s+24)
  let col,shade=clamp(Math.floor(l*3.1+m*2.2+h*.95+a*.17+.19),0,6)
  if(!g){
   let dep=1
   while(dep<9&&!elev[k-dep*ww])dep++
   if(season===3){
    const ice=noise(i/26,j/9,s+4)+l*.65
    col=dep<=2||elev[k+ww]?0xe2f4ff:dep<=4?0xb7e3ed:ice>.94?0x9ac8df:ice>.66?0x8abdd6:0x76accd
    const vein=(i+j*2+Math.round(10*noise(i/25,j/21,s+1))+4400)%63
    if(vein<2&&h>.42)col=0xcaf2f7
    if(vein===3&&h>.6||a<.002)col=0xf3fdff
   }else if(dep<=4){
    const t=noise(i/5,j/12,s),streak=hash(Math.floor(i/2),Math.floor(j/4),s)
    col=dep===1?soil[4]:soil[clamp(Math.floor(4.6+t*1.3+streak-.94*dep),0,5)]
   }else{
    const near=elev[k+ww*3]||elev[k-ww*11]||elev[k+5-5*ww]||elev[k-5-5*ww]
    const mid=near||elev[k+ww*9]||elev[k-ww*18]||elev[k+13-8*ww]||elev[k-13-8*ww]
    col=rgb[0][clamp(Math.floor((near?3.48:mid?2.65:0.52)+noise(i/25,j/4,s+88)*.69+l*1.42+h*.24),0,6)]
    if((dep===5||elev[k+ww])&&a>.12)col=0xc0fff0
    else if((dep===6||elev[k+2*ww])&&a>.44)col=rgb[0][6]
    if(a<.004)water.push([u,v,hash(i,j,s+1),near])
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
   shade=glade(i,j,g,season,shade)
   col=rgb[g][shade]
   if(g>0&&g<7&&season!==3&&(biomes[k-3]===0||biomes[k+3]===0||biomes[k-ww*3]===0||biomes[k+ww*3]===0))col=0xffdf9c
   if(g>0&&g<7&&season!==3&&(biomes[k-1]===0||biomes[k+1]===0||biomes[k-ww]===0||biomes[k+ww]===0))col=0xffefbb
   if(a<.012&&biomes[k+ww]===g&&biomes[k-ww*2]===g&&biomes[k-3]===g&&biomes[k+3]===g)brush.push([u,v,g,shade,hash(i,j,s+735)])
  }
  data[p]=col>>16;data[p+1]=col>>8&255;data[p+2]=col&255;data[p+3]=255
 }
 c.putImageData(img,0,0)
 for(let [u,v,g,n,b] of brush){
  const p=colors[g],low=p[Math.max(0,n-2)],hi=p[Math.min(n+2,6)],r=hash(u+ox,v+oy,78)
  if(season!==3&&g===3&&b>.79){
   box(u-2,v,4,1,low);box(u,v-1,3,1,r>.52?'#c9542d':'#fdc051');dot(u+2,v-2,hi)
  }else if(season!==3&&g===4&&b>.53){
   box(u-3,v+1,6,1,low);box(u-2,v,4,1,hi);dot(u+5,v,hi)
   if(r>.6){line(u-1,v,u-3,v-4,p[0]);box(u,v-5,1,5,p[1]);dot(u+1,v-4,p[6])}
  }else if(season!==3&&g===2&&b>.66){
   line(u-3,v-1,u+1,v+1,low);line(u,v,u+3,v-2,p[0]);dot(u-1,v-1,hi)
  }else if(season!==3&&g===5&&b>.72){
   box(u-2,v,5,2,low);box(u-1,v-1,3,2,hi);dot(u+3,v+1,low)
  }else if(g>=5||b<.76||season===3){box(u,v,r>.8?3:2,1,b<.45?hi:low);if(r>.6)dot(u+2,v-1,hi)}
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
// Build one mask from the exact tree cel, including transparent openings.
// Origin is the foot of the trunk. Project height down and to the right,
// then rotate the mask about the same cut as the falling tree.
const treeMasks=new WeakMap()
export function silhouette(art){
 let mask=treeMasks.get(art)
 if(mask)return mask
 const {width,height}=art.img,ctx=surface(width,height),image=ctx.createImageData(width,height)
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(!art.opaque(x-art.cx,y-art.cy))continue
  const i=(y*width+x)*4
  image.data[i]=39;image.data[i+1]=38;image.data[i+2]=56;image.data[i+3]=255
 }
 ctx.putImageData(image,0,0)
 mask=ctx.canvas;treeMasks.set(art,mask)
 return mask
}
// Bake the projection on the game's pixel grid. Taking the inverse
// projection at each output pixel avoids gaps and subpixel filtering.
const projected=new WeakMap()
export function projectCrown(art,shift=0){
 let poses=projected.get(art)
 if(!poses){poses=new Map();projected.set(art,poses)}
 const id=iso+':'+shift
 if(poses.has(id))return poses.get(id)
 const width=144,height=72,cx=44,cy=18,ctx=surface(width,height)
 const image=ctx.createImageData(width,height),a=.78,b=-.245,u=.62,v=iso?.32:.39,det=a*v-u*b
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const x=i-cx,y=j-cy,h=Math.round((a*y-b*x)/det)
  const sx=Math.round((v*x-u*y)/det)-(h>15?shift:0)
  if(!art.opaque(sx,-h))continue
  const k=(j*width+i)*4
  image.data[k]=33;image.data[k+1]=34;image.data[k+2]=51;image.data[k+3]=255
 }
 ctx.putImageData(image,0,0)
 const result={img:ctx.canvas,cx,cy}
 poses.set(id,result);return result
}
export function castTree(c,x,y,art,alpha,angle=0,shift=0){
 if(!alpha)return
 c.globalAlpha=alpha
 if(!angle){
  const shade=projectCrown(art,shift)
  c.drawImage(shade.img,x-shade.cx,y-shade.cy)
 }else{
  const mask=silhouette(art),lean=Math.sin(angle),lift=Math.cos(angle)
  c.save()
  // Pivot around the same cut as the trunk. Rotate the transverse axis
  // too, so a leftward fall never collapses the crown to a line.
  const depth=iso?.32:.39
  c.transform(.78*lift,-.245*lift-.43*lean,-(.62*lift+lean),-depth*lift,x+3,y+depth*5)
  c.drawImage(mask,0,0,art.img.width,art.cy-4,-art.cx,5-art.cy,art.img.width,art.cy-4)
  c.restore()
 }
 c.globalAlpha=1
}
const shadows=new Map()
export function shadow(g,x,y,t){
 let img=shadows.get(t)
 if(!img){
  const ctx=surface(98,48)
  paintShadow(paint(ctx),28,13,t)
  img=ctx.canvas
  shadows.set(t,img)
 }
 g.c.drawImage(img,x-28,y-13)
}
function paintShadow(g,x,y,t){
 const {ellipse,c}=g,big=treeTypes.includes(t)
 const size=big?9:({pigHouse:19,hareHouse:21,fishHouse:18,bench:13,cellar:13,kite:15,frost:17,lab:14,chest:10,vault:13,rack:9,burrow:10,moleHole:9,web:12,mudVent:10,altar:14,tent:18,pot:13,fire:12,bed:14,ripe:14,rock:12,berry:10,reed:8,hero:8,bush:10,grass:7,twig:7})[t]||5
 c.globalAlpha=.29
 ellipse(x+2,y+1,size+1,Math.max(2,Math.round(size*.37)),'#813d30')
 c.globalAlpha=.38;ellipse(x,y,Math.max(3,size-2),Math.max(1,Math.round(size*.23)),'#5c3634');c.globalAlpha=1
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
