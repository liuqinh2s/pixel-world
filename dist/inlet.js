import {baseLook,dyes,skins} from './looks.js'
// Frame order: reach, catch, drive, release and feather the blade clear.
// Torso delta, head delta, top hand, shaft hand, blade. Both hands and
// paddle share a single axis. The tip is in the lake during the drive.
const strokes=[
 [2,1,3,1,  3,-12,13,8],
 [2,1,4,2,  4,-12,15,10],
 [2,2,4,2,  5,-11,15,13],
 [2,2,3,3,  6,-11,13,15],
 [1,1,2,2,  6,-12,10,16],
 [1,1,1,1,  6,-13, 6,16],
 [0,0,0,0,  5,-13, 2,16],
 [-1,0,-1,0,4,-13,-3,16],
 [-2,0,-2,-1,3,-13,-8,15],
 [-2,0,-3,-1,2,-13,-12,14],
 [-2,1,-3,0,1,-12,-15,11],
 [-1,1,-2,1,0,-11,-15,8],
 [-1,1,-1,1,-1,-11,-11,5],
 [0,1,0,1,-1,-11,-5,4],
 [1,0,1,0,0,-12,2,4],
 [1,0,2,1,2,-12,8,6]
]
const rest=[0,1,0,1,0,-11,14,4]
const index=p=>p.walking?Math.floor(p.step*16/7.5)%16:-1
export const oarSplash=(a,b)=>Math.floor(a/7.5-2/16)!==Math.floor(b/7.5-2/16)
export function rowingPose(p){
 const phase=index(p),[tx,ty,hx,hy,a,b,u,v]=strokes[phase]||rest
 const empty={x:0,y:0,rows:'.'}
 return {face:1,side:true,back:false,tx,ty,hx,hy,near:empty,far:empty,hips:['...kbbBbbBBk/...kqqqqqqqk',-7,false],
  hand:[Math.round(a+(u-a)*.32),Math.round(b+(v-b)*.32)],top:[a,b],tip:[u,v],phase:-1,meal:-1,level:-13+ty,shoulder:tx,prop:null}
}
// Draw the gunwales in two passes so the seated traveller stays inside the boat.
export function skiff(g,x,y,p,front){
 const {line,box,ellipse,poly}=g,r=p.flip?-1:1
 const point=(u,v)=>[x+r*u,y+v]
 const edge=(a,b,d,e,c,w=1)=>line(...point(a,b),...point(d,e),c,w)
 const shape=(pairs,c,outline)=>poly(pairs.flatMap(([a,b])=>point(a,b)),c,outline)
 const dark='#392536',walnut='#703729',amber='#d78237',sun='#ffdc88'
 if(!front){
  ellipse(x,y+6,19,5,'#12495999')
  if(p.walking)for(let q=0;q<3;q++){
   const v=(p.step*4+q*6)%18
   for(let j of [-1,1])edge(-14-v,j*(3+v*.28)+4,-11-v,j*(2+v*.28)+4,'#c1f6db')
  }
  shape([[-20,-5],[-9,-9],[9,-9],[23,-6],[14,4],[-15,3]],amber,dark)
  shape([[-16,-4],[-8,-7],[9,-7],[18,-5],[8,1],[-8,1]],'#854631',walnut)
  edge(-10,-4,-9,1,sun,2);edge(10,-4,9,1,sun,2)
  return
 }
 shape([[-21,-6],[-12,-2],[9,-2],[18,-4],[23,-7],[18,3],[10,7],[-11,7],[-17,4]],'#ac5329',dark)
 edge(-19,-4,-11,-1,sun,2);edge(-11,-1,10,-1,sun,2);edge(10,-1,21,-5,sun,2)
 edge(-15,2,-8,4,walnut);edge(-8,4,10,4,walnut);edge(10,4,16,1,walnut)
 edge(-11,2,10,2,'#ef9242')
 for(const u of [-13,-7,8,15])box(...point(u,1),2,2,walnut)
 edge(-9,8,9,8,'#7dc9be')
 if(p.stowed)return
 const {hand,top,tip,tx,ty}=rowingPose(p),n=index(p)
 const look=p.look||baseLook,skin=skins[look.skin],cloth=dyes[look.topColor]
 const [cuff,bright]=[0,2,5].includes(look.shirt)?['#e4af66','#fff6dc']:['#'+cloth[1],'#'+cloth[3]]
 const [a,b]=top,[u,v]=tip
 const arm=(sx,sy,ex,ey,[hx,hy])=>{
  for(const [w,col] of [[5,dark],[3,cuff],[2,bright]]){
   const d=-(w>>1)
   edge(sx+d,sy+d,ex+d,ey+d,col,w)
   edge(ex+d,ey+d,hx+d,hy+d,col,w)
  }
 }
 arm(tx+3,-12+ty,tx+5,-10+ty,top)
 arm(tx-2,-12+ty,tx-3+Math.round(hand[0]/3),-8+ty,hand)
 const shaft=(x1,y1,x2,y2,size,color)=>{
  const pad=size>>1
  edge(x1-pad,y1-pad,x2-pad,y2-pad,color,size)
 }
 const blade=[Math.round(u*.76+a*.24),Math.round(v*.76+b*.24)]
 const tipX=a+Math.round((a-u)*.09),tipY=b-1
 shaft(tipX,tipY,u,v,3,dark);shaft(tipX,tipY,u,v,1,sun)
 shaft(...blade,u,v,5,dark);shaft(...blade,u,v,3,amber);shaft(...blade,u,v,1,sun)
 for(const [x1,y1]of [top,hand]){
  g.grid(...point(x1-2,y1-2),['.kkk.','kpppk','kccck','.kkk.'],{k:dark,p:'#'+skin[2],c:'#'+skin[0]},r<0)
 }
 if(n>=2&&n<=10){
  const w=n-2
  ellipse(...point(u,v),4,1,'#50a5b9')
  edge(u-4,v,u-1,v,'#efffec');edge(u+2,v+1,u+5,v+1,'#b5f5e8')
  edge(12-w,14+w*.5,17,14+w*.5,'#c2f8ef')
  if(w<4)for(let j of [-1,1])box(...point(u+j*(4+w),v-2-w*(3-w)),1,2,'#f4ffff')
 }else if(n>10){
  const h=n-11
  box(...point(-14-h,8+h*2),1,2,'#eafff7')
  if(h<4)box(...point(-14+h*2,6+h),2,1,'#b7edff')
 }
}
