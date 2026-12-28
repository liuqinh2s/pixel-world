// The save, collision grid and pathfinding always use world coordinates.
export const R=46,N=93,TILE=28
export let iso=false
export function setProjection(value){iso=!!value}
export const key=(x,y)=>(Math.round(y)+R)*N+Math.round(x)+R
export const xy=k=>[k%N-R,Math.floor(k/N)-R]
export const project=(x,y)=>iso?[(x-y)*24,(x+y)*12]:[x*TILE,y*TILE]
export const unproject=(u,v)=>iso?[u/48+v/24,v/24-u/48]:[u/TILE,v/TILE]
export const axes=(x,y)=>iso?[x+y,y-x]:[x,y]
export const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
export const groundNames=['水域','草甸','冷杉林','金枫坡','芦苇湿地','碎石岭','沙滩','裸土','栈桥']
export const mapColors=['#377e92','#9ec761','#39765b','#dd953e','#62a89a','#969299','#efd197','#975d44','#bc7d4a']
export const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
export function hash(x,y,s=0){
 let n=Math.imul(x,1597334677)^Math.imul(y,3812015801)^Math.imul(s,2798796415)
 n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b)
 return ((n^n>>>16)>>>0)/4294967296
}
export function random(seed){let i=0;return ()=>hash(++i,seed,31)}
export function noise(x,y,s){
 let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 return (hash(a,b,s)*(1-u)+hash(a+1,b,s)*u)*(1-v)+(hash(a,b+1,s)*(1-u)+hash(a+1,b+1,s)*u)*v
}
export const treeTypes=['oak','pine','maple','birch']
export const solid=t=>treeTypes.includes(t)||['rock','tent','fire','bed','ripe','lamp','pot'].includes(t)
export const cell=(w,x,y)=>Math.abs(x)>R+.49||Math.abs(y)>R+.49?0:w.tiles[key(x,y)]
export const at=(w,x,y)=>w.nodes[key(x,y)]
export const pass=(w,x,y)=>Math.abs(x)<R+.49&&Math.abs(y)<R+.49&&(!!cell(w,x,y)||!!w.eco?.cuts[key(x,y)]||!!w.eco?.ice&&Math.abs(x)<R-.5&&Math.abs(y)<R-.5)&&!solid(at(w,x,y)?.t)
export function put(w,x,y,t,extra={}){return w.nodes[key(x,y)]={x,y,t,...extra}}
function grow(b,r,u){
 switch(b){
 case 1:return r<.113?(u<.78?'oak':'birch'):r<.158?'berry':r<.205?'grass':r<.23?'flower':r<.252?'twig':r<.268?'stone':r<.28?'rock':null
 case 2:return r<.275?(u<.83?'pine':'birch'):r<.336?'mush':r<.374?'rock':r<.416?'twig':r<.443?'berry':null
 case 3:return r<.206?(u<.83?'maple':'birch'):r<.254?'mush':r<.312?'grass':r<.35?'flower':r<.382?'stone':null
 case 4:return r<.2?'reed':r<.274?'berry':r<.324?'flower':r<.365?'birch':r<.43?'grass':null
 case 5:return r<.178?'rock':r<.29?'stone':r<.345?'pine':r<.37?'grass':null
 case 6:return r<.04?'rock':r<.128?'stone':r<.16?'twig':r<.214?'grass':null
 }
}
export function generate(seed){
 const w={seed,tiles:new Uint8Array(N*N),nodes:{},edits:{},seen:new Uint8Array(N*N)}
 const turn=hash(77,18,seed)*Math.PI*2
 for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
  const a=x-y,b=x+y,k=key(x,y),d=Math.hypot(x,y)
  const n=noise(x/10,y/10,seed),p=noise(x/5,y/5,seed+9),q=noise(x/21,y/21,seed-91)
  const coast=34+10*(n-.5)+16*(q-.5)+6*(p-.5)+Math.cos(5*Math.atan2(x,y)+turn)*3
  const phi=Math.atan2(y+6*n-3,x+8*p-4)+turn+q*1.8
  const region=[2,1,3,5,2,4,3,1,5,4][Math.floor((phi+Math.PI*6)*5/Math.PI)%10]
  let g=d>=coast||n*.7+p*.3<.202?0:d>coast-2?6:region
  if(d<11+3*n){
   g=a>4+3*p?(b>3?3:2):b<-5+(p-.5)*4?2:b>7+2*p?3:1
   if(((a+9.5)/5.6)**2+((b+1.4)/7.5)**2<.92+n*.4 || (a<-3.9-p*2.7&&b<-2&&b>-8))g=0
   if(a<=-6&&b>4&&g)g=4
   if(b<-9&&a<-4&&g)g=5
  }
  w.tiles[k]=g
  if(!g||d<3.6||b>1&&b<=6&&Math.abs(a)<=3)continue
  let type=grow(g,hash(x,y,seed+150),hash(x,y,seed-27))
  if(d<6&&Math.abs(a)<1.6&&b>0&&treeTypes.includes(type))continue
  // Leave traversable meadows between stands. This stream is independent of terrain.
  const keep=treeTypes.includes(type)?.74:type==='twig'||type==='stone'?.38:.63
  if(type&&hash(x,y,seed+706)<keep)put(w,x,y,type)
 }
 // A small accessible starting clearing. The surrounding island varies with the seed.
 const grove=[[-1,1,'berry'],[1,-1,'grass'],[2,0,'twig'],[0,-2,'stone'],[-2,-1,'oak'],[1,3,'grass'],[0,3,'rock'],[0,4,'reed'],[1,4,'berry'],[-2,2,'reed'],[3,-1,'oak'],[4,1,'maple'],[1,-3,'oak'],[2,-4,'pine'],[-1,-4,'pine'],[-2,-4,'rock'],[-4,-2,'pine'],[-2,0,'flower'],[2,5,'maple'],[3,-2,'rock'],[-1,-2,'mush']]
 for(const [x,y,t] of grove)if(cell(w,x,y))put(w,x,y,t)
 return w
}
export function pathTo(w,p,tx,ty,adj=false){
 const sx=Math.round(p.x),sy=Math.round(p.y)
 if(!adj&&!pass(w,tx,ty))return null
 let todo=[key(sx,sy)],parent=new Int32Array(N*N).fill(-1);parent[todo[0]]=-2
 for(let i=0;i<todo.length;i++){
  let k=todo[i],[x,y]=xy(k)
  if(x===tx&&y===ty||adj&&Math.abs(x-tx)+Math.abs(y-ty)===1){
   let path=[]
   while(parent[k]>=0){path.push(xy(k));k=parent[k]}
   if(Math.hypot(p.x-sx,p.y-sy)>.05)path.push([sx,sy])
   return path.reverse()
  }
  for(let [dx,dy] of dirs){
   let j=key(x+dx,y+dy)
   if(parent[j]!==-1||!pass(w,x+dx,y+dy))continue
   if(dx&&dy&&(!pass(w,x+dx,y)||!pass(w,x,y+dy)))continue
   parent[j]=k;todo.push(j)
  }
 }
 return null
}
export function reveal(w,p){
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(i*i+j*j<=38&&Math.abs(p.x+i)<R+.5&&Math.abs(p.y+j)<R+.5)w.seen[key(p.x+i,p.y+j)]=1
}
