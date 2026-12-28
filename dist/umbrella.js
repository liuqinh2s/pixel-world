// A shared silhouette for the painted panels and the rain collision mask.
const half=[3,7,10,12,14,15,16,17,18,18,19,19]
const ribs=[0,1,2,3,4,5,6,6,7,7,7,7,7]
const lip=[12,12,12,12,12,11,11,10,11,11,12,12,12,12,11,11,10,10,11,11]
const roof=Array.from({length:20},(_,i)=>half.findIndex(w=>w>=i))
export function coverAt(f,dir,hat){
 const [x,y]=f.hand
 const height=hat===3?53:hat===2||hat>=4?49:45
 return {x:dir*x,y:-height+f.hy,grip:y}
}
export function ceiling(cover,x){
 if(!cover)return Infinity
 const d=Math.abs(Math.round(x)-cover.x)
 return d<roof.length?cover.y+roof[d]:Infinity
}
const thread='5e2931',tip='ffce68',cream='fff2b7'
function canopy(p,x,y){
 for(let i=-19;i<=19;i++){
  const k=Math.abs(i),bottom=lip[k]
  for(let j=roof[k];j<=bottom;j++){
   const mid=k<=ribs[j],seam=k===ribs[j]
   let c=mid?'f85b37':i<0?'ff8645':'d23c30'
   if(seam&&j>2)c=i<0?'e14228':'b52830'
   if(k>13&&j>4&&i>0)c='af2b30'
   if(j===bottom-1)c=i<0?cream:tip
   if(j===bottom||j===roof[k]||k===19)c=thread
   p(x+i,y+j,c)
  }
 }
 for(const [a,b,w] of [[-7,2,4],[-10,3,5],[-11,4,3],[-13,6,2],[-2,4,3],[-3,5,1]]){
  for(let i=0;i<w;i++)p(x+a+i,y+b,'ffb954')
 }
 for(const a of [-17,-7,7,17]){
  p(x+a,y+11,'8c3530');p(x+a,y+12,tip);p(x+a,y+13,thread)
 }
 for(let j=-3;j<=0;j++)for(let i=-1;i<=1;i++){
  if(j===-3&&i!==0)continue
  p(x+i,y+j,j===-2&&i===0?cream:j===-1&&i===0?tip:thread)
 }
}
function splash(p,x,y,t,storm){
 const speed=storm?1.55:1
 const slots=[-15,8,-4,14,-10,4,17,-7,11,-17,6,-12]
 for(let n=0;n<(storm?5:3);n++){
  const phase=t*speed*1.73+n/3+(n>=3?.16:0)
  const k=Math.floor(phase),a=phase-k
  const u=slots[(k*5+n*3)%slots.length]
  const X=x+u,Y=y+roof[Math.abs(u)]
  if(a<.22){
   const h=Math.round((.22-a)*49)
   p(X,Y-h,'ffffff');p(X,Y-h-1,'bdeaff');p(X,Y-h-2,'94d8ed')
  }else if(a<.31){
   for(let i=-1;i<=1;i++)p(X+i,Y-1,'f7ffff')
   p(X,Y-2,'d6fbff');p(X,Y,'d6fbff')
  }else if(a<.72){
   const b=(a-.31)/.41
   for(const sign of [-1,1]){
    const reach=sign===Math.sign(u)?5:3
    const j=Math.round(sign*(1+b*reach)),h=Math.round((reach+1)*3.3*b*(1-b))
    const c=X+j,d=Y-1-h+Math.round(b*b*2)
    if(d>=ceiling({x,y},c))continue
    p(c,d,b<.52?'f6ffff':'b4ebff')
    if(b<.26)p(c-sign,d+1,'9edcf1')
   }
  }
 }
 for(const sign of [-1,1]){
  const a=(t*speed*1.7+(sign>0?.45:0))%1
  if(a>.6)continue
  const h=a<.22?0:Math.round(68*(a-.22)**2)
  p(x+19*sign,y+12+h,'b2eaff');p(x+19*sign,y+13+h,'f8ffff')
 }
}
export function parasol(p,cover,time,storm,reduce){
 const {x,y,grip}=cover
 for(let j=y+10;j<=grip+2;j++){
  p(x,j,'472835');p(x+(x>0?1:-1),j,j<grip-2?'b96d3c':'eea643')
 }
 const dir=x>0?1:-1
 for(let k=0;k<=3;k++)p(x+k*dir,grip+4,thread)
 for(let k=0;k<4;k++)p(x+k*dir,grip+3,k===0||k===3?thread:tip)
 p(x+3*dir,grip+2,thread);p(x,grip+2,thread)
 canopy(p,x,y)
 if(!reduce)splash(p,x,y,time,storm)
}
