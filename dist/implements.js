// Local grip space, positive X points along the haft. Use one blade from
// taking a tool out of the bag until the last recovery frame.
const iron={k:'382336',s:'526987',d:'40405a',v:'9fc3d4',w:'fffde5',o:'ffc06a',a:'c57a43',m:'894136',h:'ffe9a5',u:'6a412c',t:'976044',b:'c0824b'}
const heads={
 hoe:['..kkk....','..ksk....','..kvk....','..kvkk...','..kmok...','..kmok...','..ksvkk..','..ksvvwk.','..ksvvwk.','..kwwwwk.','..kkkkkk.'],
 hammer:['.kkkkkkk.','.kwhhhok.','.kammoak.','..kmmmk..','..kmmmk..','.kaomoak.','.koaaaok.','.kkkkkkk.'],
 razor:['..kkkkk..','.kwvvvkk.','.kwvssk..','..kkokk..','...kkk...'],
 net:['....kkkkkkk...','..kkwwwwwvvkk.','.kwvvsvvsvvvsk','kws..v..v..vsk','kwvvvsvvsvvvsk','kv.v..v..v.vsk','kowvvsvvsvvvsk','kv.v..v..v.vsk','.kwvvsvvsvvsk.','..kkvvvvvssk..','....kkkkkkk...'],
 axe:['..kkkkk..','..kwvsk..','..ksvdk..','..kmomk..','..kmomk..','.kvvvsk..','.kwvvssk.','kwsdsssk.','kwwwwwwk.','.kkkkkk..'],
 pick:['kk.....','kwkk...','.kvwkk.','..kvwsk','...kvsk','...ksdk','..kmomk','..kmomk','...kvsk','...kvsk','..kvwsk','..kvsk.','.kvwk..','kwkk...','kk.....'],
 spade:['..kkkkkk..','.kwvvsdkk.','.kwvvsdsvk','..ksvvssvk','kkkmmsvvwk','komomsvvwk','kkksvvssvk','.ksvvssvvk','.kvvvvwwk.','..kkkkkk..']
}
export const handTool=id=>id==='hoe'||id==='hammer'||id==='net'||id==='axe'||id==='pick'||id==='shovel'
const arc=[
 [[8,-9],[9,-13],[8,-16],[5,-17],[10,-14],[15,-6],[11,7],[0,0],[0,0],[8,9],[8,-9]],
 [[9,-9],[7,-12],[3,-14],[-4,-15],[0,-16],[9,-13],[14,-9],[0,0],[0,0],[13,-2],[9,-9]],
 [[8,-9],[8,-12],[5,-15],[2,-16],[0,-17],[0,-18],[0,-19],[0,0],[0,0],[5,-15],[8,-9]]
]
const dig=[
 [[12,5],[10,6],[9,8],[7,10],[3,13],[0,15],[-1,17],[0,0],[0,0],[8,7],[12,5]],
 [[13,5],[12,7],[11,9],[9,11],[8,12],[8,12],[9,11],[0,0],[0,0],[14,0],[13,5]],
 [[12,-3],[11,-6],[7,-11],[6,-13],[7,-15],[7,-16],[5,-17],[0,0],[0,0],[9,-12],[12,-3]]
]
const R=Math.round
export function toolPose(f,pose){
 const [x,y]=f.hand,work=f.prop==='tool',id=work?pose.tool||'axe':pose.item
 const spade=id==='spade'||id==='shovel',pick=id==='pick',i=work?f.phase:0
 let [u,v]=(spade?dig:arc)[f.face][i]
 if(!work){u+=f.swing;v+=f.swing}
 if(i>=5&&i<=8){
  const [dx,dy]=pose.aim||[f.side?28:0,f.side?0:f.back?-28:28]
  const reach=spade?4:pick?6:2,depth=spade?2:pick?10:7
  const a=Math.max(f.back?spade?10:i===8?6:1:0,Math.abs(dx)-reach)-x
  const b=dy-depth-y-(f.face===0&&dy>10?4:0)
  // Aim into the near side of the tile. Foreshorten steep diagonals.
  const len=Math.hypot(a,b)||1
  const scale=Math.min(1,(f.side?20:24)/len)
  const w=i===5?.08:i===6?.34:i===7?1:.93
  u=R(u*(1-w)+a*scale*w);v=R(v*(1-w)+b*scale*w)
  if(i===8&&spade){v-=5;u+=f.back?4:1}
 }
 if(!u&&!v)u=1
 const length=Math.hypot(u,v)
 return {x,y,u,v,ux:u/length,uy:v/length,id:spade?'spade':id,spade,i}
}
function segment(point,x,y,endX,endY,col){
 const n=Math.max(1,Math.abs(endX-x),Math.abs(endY-y))
 for(let i=0;i<=n;i++)point(R(x+(endX-x)*i/n),R(y+(endY-y)*i/n),col)
}
export function implement(put,f,pose,skin,sleeve){
 const {x,y,u,v,ux,uy,spade,id,i}=toolPose(f,pose)
 pose.onTool?.((x+u)*(pose.flip?-1:1),y+v)
 const pt=(d,s=0)=>[x+R(ux*d-uy*s),y+R(uy*d+ux*s)]
 const blade=heads[id],ox=Math.floor(blade[0].length/2),oy=Math.floor(blade.length/2)
 const [gx,gy]=pt(spade&&f.side?4:-4),brace=!f.back&&(spade||i>0&&i<10)
 const [bx,by]=pt(spade&&f.side?-2:-5)
 // The supporting hand follows the same shaft as the foreground fist.
 if(brace){
  const elbow=[f.tx+(f.side?4:-4),f.level+2]
  for(const [a,b,c] of [[1,0,iron.k],[-1,0,iron.k],[0,1,iron.k],[0,-1,iron.k],[0,0,sleeve.t]]){
   segment(put,elbow[0]+a,elbow[1]+b,gx+a,gy+b,c)
   if(!f.side)segment(put,f.tx-5+a,f.level-1+b,elbow[0]+a,elbow[1]+b,c)
  }
 }
 for(const [a,b]of [[1,0],[-1,0],[0,-1],[0,1]])segment(put,bx+a,by+b,x+u+a,y+v+b,iron.k)
 segment(put,bx,by,x+u,y+v,iron.o)
 put(bx,by,iron.a)
 // A split D handle. The shovel's cutting edge points away from the grip.
 if(spade)for(const s of [-1,1]){
  const grip=f.side?-4:-6,[a,b]=pt(grip,2*s),[m,n]=pt(grip,-2*s)
  segment(put,bx,by,a,b,iron.k);segment(put,a,b,m,n,iron.k)
  put(a,b,iron.a)
 }
 const front=!spade&&f.face===0&&(i===7||i===8)&&Math.abs(x+u)<7
 const ax=front?1:ux,ay=front?0:uy,h=Math.max(ox,oy)+2
 for(let j=-h;j<=h;j++)for(let k=-h;k<=h;k++){
  const color=iron[blade[oy+R(j*ax-k*ay)]?.[ox+R(k*ax+j*ay)]]
  if(color)put(x+u+k,y+v+j,color)
 }
 if(spade&&i===8){
  for(const [dx,dy,c]of [[-2,-3,'u'],[-1,-4,'t'],[0,-4,'b'],[1,-3,'t'],[-1,-3,'t'],[0,-3,'u'],[2,-5,'b']])put(x+u+dx,y+v+dy,iron[c])
 }
 if(brace){
  for(const [dx,dy,c]of [[-1,-1,iron.k],[0,-1,skin[1]],[1,-1,iron.k],[-1,0,skin[0]],[0,0,skin[2]],[1,0,skin[1]],[0,1,iron.k]])put(gx+dx,gy+dy,c)
 }
}
