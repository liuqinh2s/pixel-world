// Pixel fire in local coordinates. The rim and logs never move. Three
// independently timed tongues curl, pinch off and leave a bright core.
const bends=[-1,0,1,2,1,0,-1,-2],heights=[0,1,2,1,0,-1,-2,-1]
export function blaze(g,x,y,level,frame){
 const {box,ellipse,poly}=g,w=level+2,h=level*5+3
 const tongue=(a,b,height,width,n,color)=>{
  const sway=bends[n&7],tip=a+Math.round(sway*width*.45)
  const top=b-height-heights[(n+3)&7]
  poly([a-width,b,a-width,b-height*.32,a-sway-width*.52,b-height*.58,
   tip,top,tip+1,top+height*.29,a+width-.5,b-height*.49,a+width,b-1,a+1,b+1],color)
 }
 ellipse(x,y-2,w,2,'#cf3920')
 for(const s of [-1,1]){
  const n=frame+(s<0?0:4)
  tongue(x+s*(w-1),y-2,h*.56,Math.ceil(w*.51),n,'#f54e19')
  tongue(x+s*(w-1),y-2,h*.37,Math.ceil(w*.34),n,'#ff9c16')
 }
 tongue(x,y-2,h,w-1,frame,'#f34916')
 tongue(x,y-2,h*.8,w-1,frame+1,'#ff8915')
 ellipse(x,y-3,w-1,Math.floor(w*.6),'#ffb315')
 tongue(x-1,y-2,h*.61,Math.max(1,w-2),frame+2,'#ffdb2c')
 tongue(x+1,y-2,h*.42,Math.max(1,w-3),frame+4,'#ffef78')
 ellipse(x,y-3,Math.ceil(w*.42),Math.max(1,level-2),'#fff9bf')
 if(level>=3)box(x+bends[frame&7],y-h-5,1,2,'#ff962b')
}
export function smoke(g,x,y,t,level,reduced,soot=false){
 const {c,box,ellipse}=g,h=level*5+4
 if(!reduced)for(let j=0;j<(soot?6:3);j++){
  const a=(t*.55+j/(soot?6:3))%1,u=Math.round(x+a*a*9+Math.sin(a*7+j)*2),v=Math.round(y-h-a*(19+level*3))
  const w=1+Math.floor(a*(soot?6:4))
  c.globalAlpha=(soot?.69:.32)*(1-a)
  ellipse(u,v,w,w,soot?'#4c4245':'#dfcabc')
  box(u-w,v-w,w,2,soot?'#807275':'#fff1d8')
 }
 c.globalAlpha=1
 for(let j=0;j<(reduced?1:level+1);j++){
  const a=(t*(.62+.12*j)+j*.37)%1
  box(x+Math.sin(j*9+a*4)*(level+1),y-4-a*(h+13),1,a>.75?1:2,a<.64?'#fff385':'#ff8925')
 }
}
export function burningPlant(g,x,y,o,big,art,t,now,reduced,faded=false){
 const {c,box}=g,age=now-o.burn.start,frame=Math.floor(t*10)
 if(!o.burn.lit){
  smoke(g,x,y-3,t,1,reduced,true)
  for(let j=-1;j<=1;j++)box(x+3*j,y-3,2,2,'#ff6d12')
  return
 }
 const level=Math.max(1,Math.min(big?4:3,1+Math.floor(age*2),Math.ceil((o.burn.until-now)*1.8)))
 if(big){
  // Find real crown pixels instead of putting fire above short trees.
  for(const [i,dx] of [0,-10,10,-6,6].entries()){
   if(age<1+i*.32)continue
   let h=art.cy-1
   while(h>9&&!art.opaque(dx,-h))h--
   const v=y-Math.max(6,h-[20,12,15,25,8][i])
   c.globalAlpha=faded?.48:.92
   blaze(g,x+dx,v,Math.min(level,2+i%2),frame+i*3)
   if(i===0||i===2)smoke(g,x+dx,v,t+i,level,reduced,true)
  }
 }
 c.globalAlpha=1
 blaze(g,x,y,level,frame)
 smoke(g,x,y,t,level,reduced,true)
}
