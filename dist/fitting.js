import {drawTraveller} from './lake-art.js'
import {fieldArt} from './forest.js'
import {surface} from './pixels.js'
import {figure} from './avatar.js'
const poses=[{face:0},{face:1},{face:2},{face:1,flip:true}]
export function swatch(canvas,v,head=false,side=0){
 const h=head?28:43,w=head?28:36
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')
 if(!head){
  ctx.fillStyle='#dcae76';ctx.fillRect(7,40,22,2)
  ctx.fillStyle='#bc835a';ctx.fillRect(10,40,16,1)
 }
 figure((x,y,col)=>{ctx.fillStyle='#'+col;ctx.fillRect(x+w/2,y+(head?v.hat===3?39:35:41),1,1)},v,poses[side])
}
function bank(w,h,y){
 const c=surface(w,h),x=w>>1
 const box=(a,b,W,H,col)=>{c.fillStyle='#'+col;c.fillRect(a,b,W,H)}
 box(0,0,w,h,'9bd8e5')
 for(const [j,color] of ['b5e3e9','ffefc7','86b59e','508984','7cc8c8','8bd7ce','e6d084','aaa951','e6de87'].entries()){
  let v=y-42+[0,4,8,14,18,21,24,25,27][j]
  box(0,v,w,h-v,color)
 }
 for(let i=-w;i<=w;i++){
  const d=Math.abs(i)
  let r=Math.round(4*Math.sin(i*.14)+2*Math.sin(i*.3))
  box(x+i,y-34+r,1,8-r,'87b6a0')
  box(x+i,y-31+Math.floor(r/2),1,5,'628f83')
  if(d%7===0)box(x+i,y-22+d%3,3,1,'d7f3d9')
  if(d%5===0)box(x+i,y-13+d%4,3,1,'cdcc6e')
 }
 function plant(type,variant,x,y){
  const sprite=fieldArt(type,variant,0)
  c.drawImage(sprite.img,x-sprite.cx,y-sprite.cy)
 }
 const gap=Math.min(x+4,Math.max(25,Math.round(w*.40)))
 for(let sign of [-1,1]){
  plant(sign<0?'oak':'birch',8,x+sign*(gap+7),y-11)
  plant('grass',0,x+sign*(gap-5),y-5)
  plant('flower',0,x+sign*(gap-9),y+5)
 }
 // A cross section of the pier planks, painted in whole pixels.
 for(let j=0;j<8;j++){
  const a=19+Math.min(j,3)-Math.max(j-4,0)*2
  box(x-a,y+j-3,a*2,1,'673937')
  box(x-a+1,y+j-3,a*2-2,1,['de9956','ffcf86','f4b96e','ffcf86','d78b4a','b26a43','9c5436','653534'][j])
  for(let k=-2;k<=2;k++)box(x+8*k+1,y+j-3,1,1,j<4?'da975c':'783737')
 }
 box(x-10,y-1,20,2,'bf7444');box(x-7,y,14,1,'874937')
 return c.canvas
}
export function fitting(canvas){
 let last,bg
 const ctx=canvas.getContext('2d',{alpha:false})
 return (v,side,action,near,t)=>{
  const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight)
  if(!Number.isFinite(ratio)||ratio<=0)return
  const frontStrike=action===2&&poses[side].face===0
  const height=near?26:action===3?76:frontStrike?71:action===2?59:ratio>1.24?49:58
  const w=Math.max(near?28:action===2||action===3?57:46,Math.round(height*ratio))
  const h=Math.max(height,Math.round(w/ratio))
  const y=((h-height)>>1)+(near?(v.hat===3?40:36):height-(frontStrike?25:height<54?7:10))
  const key=w+','+h+','+y
  if(key!==last){
   last=key;canvas.width=w;canvas.height=h
   ctx.imageSmoothingEnabled=false;bg=bank(w,h,y)
  }
  ctx.drawImage(bg,0,0)
  const pose={look:v,...poses[side],walking:action===1,umbrella:action===3,step:t*1.42,axe:action===2?Math.min(1,(t%1.1)/.86):-1}
  if(action===4&&t%1.2<.86)pose.gather=(t%1.2)/.86
  const center=(w>>1)+(action===3?(pose.flip?5:-5):action===2&&pose.face===1?(pose.flip?5:-5):0)
  drawTraveller({c:ctx},center,y,t,pose)
 }
}
