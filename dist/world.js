// The save, collision grid and pathfinding always use world coordinates.
export const R=108,N=R*2+1,TILE=28
const oldR=46,oldN=oldR*2+1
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
export const solid=t=>treeTypes.includes(t)||['lodge','masonry','pump','reaper','rack','altar','chest','cellar','vault','plug','pigHouse','hareHouse','fishHouse','hive','apiary','rock','tent','fire','lamp','pot','bench','campfire','cage','lab','sprinkler'].includes(t)
export const cell=(w,x,y)=>Math.abs(x)>R+.49||Math.abs(y)>R+.49?0:w.tiles[key(x,y)]
export const at=(w,x,y)=>w.nodes[key(x,y)]
export const pass=(w,x,y)=>Math.abs(x)<R+.49&&Math.abs(y)<R+.49&&(!!cell(w,x,y)||!!w.eco?.cuts[key(x,y)]||!!w.eco?.ice&&Math.abs(x)<R-.5&&Math.abs(y)<R-.5)&&!solid(at(w,x,y)?.t)
const foot=.16,orthogonal=dirs.slice(0,4)
export function playable(w,x,y){
 return pass(w,x-foot,y-foot)&&pass(w,x-foot,y+foot)&&pass(w,x+foot,y-foot)&&pass(w,x+foot,y+foot)
}
// A diagonal is not an exit between two touching solids. Test the neighbours
// with the proposed building treated as already present.
export function hasExit(w,x,y,bx,by){
 return orthogonal.some(([i,j])=>(x+i!==bx||y+j!==by)&&pass(w,x+i,y+j))
}
export function wouldTrapPlayer({w,p,group},x,y){
 const trapped=q=>{
  if(q.spirit||q.aboard)return false
  if(Math.round(q.x-foot)<=x&&x<=Math.round(q.x+foot)&&
     Math.round(q.y-foot)<=y&&y<=Math.round(q.y+foot))return true
  const a=Math.round(q.x),b=Math.round(q.y)
  return Math.abs(a-x)+Math.abs(b-y)===1&&!hasExit(w,a,b,x,y)
 }
 return trapped(p)||!!group?.others(p).some(trapped)
}
// Only dislodge an invalid footprint. Recenter a clipped edge first, then
// look outward for nearby ground with room to walk away.
export function restoreFooting({w,p,dead}){
 if(dead||p.aboard||playable(w,p.x,p.y))return false
 const cx=Math.round(p.x),cy=Math.round(p.y)
 let best=Infinity,spot
 for(let r=0;r<=2*R&&r-.5<best;r++){
  for(let i=-r;i<=r;i++)for(const [dx,dy] of [[i,r],[i,-r],[r,i],[-r,i]]){
   const x=cx+dx,y=cy+dy,d=Math.hypot(x-p.x,y-p.y)
   if(d>=best||!cell(w,x,y)||!playable(w,x,y)||at(w,x,y)?.burn||!hasExit(w,x,y))continue
   best=d;spot={x,y}
  }
 }
 if(!spot)return false
 Object.assign(p,spot,{walking:false});reveal(w,p)
 return true
}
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
// The original grove and old saves use the classic resource table.
function forage(g,r,u,patch){
 switch(g){
 case 1:return r<.048?(u<.77?'oak':'birch'):r<.23?'grass':r<.29?(patch>.46?'flower':'grass'):r<.32?'twig':r<.334?'stone':r<.345?'berry':null
 case 2:return r<.285?(u<.92?'pine':'birch'):r<.38?'mush':r<.43?'twig':r<.46?'rock':null
 case 3:return r<.19?(u<.72?'maple':'birch'):r<.293?(patch>.36?'berry':'mush'):r<.33?'flower':r<.365?'twig':null
 case 4:return r<.245?'reed':r<.283?'birch':r<.314?'mush':null
 case 5:return r<.174?'rock':r<.278?'stone':r<.294?'pine':null
 case 6:return r<.066?'shellBed':r<.123?'twig':r<.169?'stone':r<.194?'rock':null
 }
}
// Seeded selection only on empty ground. Keep clear entrances and protect old routes.
export function settle(w,protectedTile=()=>false){
 const free=(x,y)=>!at(w,x,y)&&!protectedTile(key(x,y))
 const choices=Array.from({length:7},()=>[])
 for(let y=-R+1;y<R;y++)for(let x=-R+1;x<R;x++){
  const g=cell(w,x,y)
  if(!g||g>6||x*x+y*y<64||!free(x,y))continue
  if(!dirs.slice(0,4).some(([a,b])=>pass(w,x+a,y+b)))continue
  choices[g].push([x,y,hash(x,y,w.seed+617)])
 }
 const claimed=[]
 Object.defineProperty(w,'herdStarts',{value:[],configurable:true})
 function add(g,t,spacing,source,limit){
  let count=0
  for(const [x,y] of source){
   if(!free(x,y)||cell(w,x,y)!==g)continue
   if(t==='mudVent'&&x*x+y*y<16**2)continue
   if(t==='pond'&&!dirs.some(([i,j])=>!cell(w,x+i,y+j)))continue
   if(solid(t)&&(!pass(w,x,y+1)||dirs.slice(0,4).filter(([i,j])=>pass(w,x+i,y+j)).length<3))continue
   if(claimed.some(o=>Math.abs(o.x-x)<spacing&&(o.x-x)**2+(o.y-y)**2<(o.t===t?spacing:4)**2))continue
   if(t==='herd'){
    w.herdStarts.push({x,y})
    claimed.push({x,y,t})
   }else claimed.push(put(w,x,y,t))
   const plant=({hive:'flower',pigHouse:'berry',hareHouse:'grass',fishHouse:'reed',pond:'reed',herd:'grass'})[t]
   if(plant)for(const [i,j] of [[-1,0],[1,-1],[0,-2]]){
    if(cell(w,x+i,y+j)===g&&free(x+i,y+j))put(w,x+i,y+j,plant)
   }
   if(++count>=limit)break
  }
 }
 add(1,'burrow',8,[[3,2],[4,2],[2,2]],1)
 add(1,'hive',8,[[-4,-1],[-3,-2],[-4,-2]],1)
 add(3,'berry',5,[[7,2],[7,1],[6,5],[6,4]],1)
 add(4,'pond',5,[[0,6],[-1,6],[-1,7]],1)
 for(const a of choices)a.sort((a,b)=>a[2]-b[2])
 for(const [g,t,r] of [
  [1,'hareHouse',21],[1,'herd',14],[1,'hive',12],[1,'burrow',7],
  [2,'web',11],[2,'moleHole',15],[3,'pigHouse',19],[3,'hive',15],[3,'berry',8],
  [4,'fishHouse',18],[4,'pond',9],[4,'mudVent',11],
  [5,'plug',17],[5,'moleHole',9],[6,'shellBed',8]
 ])add(g,t,r,choices[g],Math.max(2,Math.ceil(choices[g].length*1.12/r**2)))
}
// Each habitat gets a wide, unbroken heartland. The outer headlands vary in
// size and angle. Warp the sampling coordinates, not the final ground tiles,
// so that the shores and forest boundaries meander on the same scale.
function continent(seed,legacy){
 const roll=random(seed),turn=roll()*Math.PI*2,count=legacy?6:5,step=2*Math.PI/count
 const regions=legacy?[]:[{id:1,x:0,y:0,c:1,s:0,u:1/61**2,v:1/58**2}]
 const lakes=[],bearing=2.46
 let mouth=Math.PI
 for(let i=0;i<count;i++){
  const a=turn+step*i+(roll()-.5)*.16,c=Math.cos(a),s=Math.sin(a)
  const r=(legacy?68:53)+roll()*9,radius=(legacy?24:35)+roll()*6
  regions.push({id:legacy?i+1:i+2,x:c*r,y:s*r,c,s,u:1/radius**2,v:1/(34+roll()*14)**2})
  const gap=a+step*.5,delta=Math.atan2(Math.sin(gap-bearing),Math.cos(gap-bearing))
  if(Math.abs(delta)<Math.abs(mouth))mouth=delta
  const l=31+roll()*16
  lakes.push({x:Math.cos(gap)*l,y:Math.sin(gap)*l,u:1/(6+roll()*5)**2,v:1/(4+roll()*5)**2})
 }
 // Smaller interior pools break up each long crossing. Their offsets come
 // from a separate stream so changing a pool doesn't shift the whole coast.
 for(const {id,x,y,c,s} of regions.slice(legacy?0:1)){
  const offset=(hash(id,14,seed)-.5)*36
  lakes.push({x:1.16*x-s*offset,y:1.16*y+c*offset,u:1/(4+hash(id,2,seed)*6)**2,v:1/(3+hash(id,3,seed)*4)**2})
 }
 // Navigable outlet of the starting pond. Compute its course once per radius,
 // following the gap between two headlands rather than cutting one in half.
 const river=[]
 for(let i=0;i<=R*1.5+1;i++){
  const a=bearing+mouth*clamp((i-10)/40,0,1)+.12*Math.sin(i/9)+.046*Math.sin(i/4+turn)
  river.push({x:i*Math.cos(a),y:i*Math.sin(a),width:2.9+1.8*noise(i/14,1,seed)+Math.max(0,i-52)*.12})
 }
 return (x,y,d,n,p,q)=>{
  if(d>R-1)return 0
  const riverCell=river[Math.round(d)]
  const distance=(x-riverCell.x)**2+(y-riverCell.y)**2,width=riverCell.width+p-.5
  if(distance<width**2)return 0
  // The old square stays entirely intact. A rounded stretch of open water
  // separates its coast from the newly discovered islands.
  if(legacy&&x**4+y**4<(55+6*q+4*n)**4)return 0
  const h=noise(y/23,x/23,seed+17)
  const X=x+17*(q-.5)+10*(n-.5)+4*(p-.5),Y=y+18*(h-.5)+10*(noise(x/9,y/9,seed-13)-.5)+4*(p-.5)
  for(const l of lakes)if((X-l.x)**2*l.u+(Y-l.y)**2*l.v<1)return 0
  let g=0,best=1
  for(const r of regions){
   const dx=X-r.x,dy=Y-r.y
   const z=(dx*r.c+dy*r.s)**2*r.u+(dy*r.c-dx*r.s)**2*r.v
   if(z<best){best=z;g=r.id}
  }
  if(!g)return 0
  if(best>.86+.20*(h-.5)+.19*(n-.5))return 6
  if(distance<(width+2+5*q)**2&&d<60)return 4
  if(g!==1&&n+.44*q+.15*p>1.32)return g===6?5:1
  return g
 }
}
function oldCoast(x,y,d,turn,n,p,q){
 const coast=34+10*(n-.5)+16*(q-.5)+6*(p-.5)+Math.cos(5*Math.atan2(x,y)+turn)*3
 const phi=Math.atan2(y+6*n-3,x+8*p-4)+turn+q*1.8
 const region=[2,1,3,5,2,4,3,1,5,4][Math.floor((phi+Math.PI*6)*5/Math.PI)%10]
 return d>=coast||n*.7+p*.3<.202?0:d>coast-2?6:region
}
export function generate(seed,legacy=false,classic=legacy){
 const w={seed,legacy,classic,tiles:new Uint8Array(N*N),nodes:{},edits:{},seen:new Uint8Array(N*N)}
 const turn=hash(77,18,seed)*Math.PI*2,land=continent(seed,legacy)
 for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
  const a=x-y,b=x+y,k=key(x,y),d=Math.sqrt(x*x+y*y)
  const n=noise(x/10,y/10,seed),p=noise(x/5,y/5,seed+9),q=noise(x/21,y/21,seed-91)
  const old=legacy&&Math.abs(x)<=oldR&&Math.abs(y)<=oldR
  let g
  if(d<(old?11+3*n:8+8*n+3*p)){
   // Retain the original clearing and its adjoining stands. The outflow
   // overlaps the far bank, leaving the starting footpaths untouched.
   g=a>4+3*p?(b>3?3:2):b<-5+(p-.5)*4?2:b>7+2*p?3:1
   if(((a+9.5)/5.6)**2+((b+1.4)/7.5)**2<.92+n*.4 || (a<-3.9-p*2.7&&b<-2&&b>-8))g=0
   if(a<=-6&&b>4&&g)g=4
   if(b<-9&&a<-4&&g)g=5
   if(!old&&d>8&&x<0&&y>0&&!land(x,y,d,n,p,q))g=0
  }else g=old?oldCoast(x,y,d,turn,n,p,q):land(x,y,d,n,p,q)
  w.tiles[k]=g
  if(!g||d<3.6||b>1&&b<=6&&Math.abs(a)<=3)continue
  const zone=noise(x/8,y/8,seed+87)
  const type=(classic||d<6?grow:forage)(g,hash(x,y,seed+150),hash(x,y,seed-27),zone)
  if(!type||d<6&&Math.abs(a)<1.6&&b>0&&treeTypes.includes(type))continue
  const keep=treeTypes.includes(type)?.74:type==='twig'||type==='stone'?.38:.63
  const patch=old||d<12?1:.42+noise(x/8,y/8,seed+87)*.87
  if(hash(x,y,seed+706)<keep*patch)put(w,x,y,type)
 }
 const grove=[[-1,1,'berry'],[1,-1,'grass'],[2,0,'twig'],[0,-2,'stone'],[-2,-1,'oak'],[1,3,'grass'],[0,3,'rock'],[0,4,'reed'],[1,4,'berry'],[-2,2,'reed'],[3,-1,'oak'],[4,1,'maple'],[1,-3,'oak'],[2,-4,'pine'],[-1,-4,'pine'],[-2,-4,'rock'],[-4,-2,'pine'],[-2,0,'flower'],[2,5,'maple'],[3,-2,'rock'],[-1,-2,'mush']]
 if(!legacy)grove.push([2,-3,'twig'],[3,3,'twig'],[3,1,'stone'],[-1,-3,'stone'],[4,0,'grass'])
 for(const [x,y,t] of grove)if(cell(w,x,y))put(w,x,y,t)
 if(!classic)settle(w)
 return w
}

// Tile IDs are row-major, so changing the map width invalidates every old
// tile reference. Absolute coordinates (including visitors and drops) stay put.
export function migrateMap(data){
 if(![1,2,3].includes(data?.v)||data.seen?.length!==oldN*oldN)return data
 function remap(k){
  k=Number(k)
  if(!Number.isInteger(k)||k<0||k>=oldN*oldN)throw Error('bad legacy tile')
  return key(k%oldN-oldR,Math.floor(k/oldN)-oldR)
 }
 const records=src=>Object.fromEntries(Object.entries(src).map(([k,v])=>[remap(k),v]))
 const seen=Array(N*N).fill(0),{nodes}=generate(data.seed,true)
 for(let k=0;k<data.seen.length;k++){
  const j=remap(k)
  seen[j]=data.seen[k]
  delete nodes[j] // A missing original tree can mean a player chopped it down.
 }
 data.nodes=Object.assign(nodes,records(data.nodes))
 data.edits=records(data.edits)
 if(data.home!=null)data.home=remap(data.home)
 if(data.eco)for(const id of ['cuts','holes','soil','shoals'])data.eco[id]=records(data.eco[id])
 data.seen=seen;data.legacy=true
 return data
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
// For a player travelling between centres, test the same body as walk().
// A small clearance margin absorbs rounding on the two edges of a corner.
export function walkLine(w,x,y,a,b){
 const n=Math.ceil(Math.hypot(a-x,b-y)*18),r=foot+.015
 for(let i=1;i<=n;i++){
  const u=x+(a-x)*i/n,v=y+(b-y)*i/n
  if(!pass(w,u-r,v-r)||!pass(w,u+r,v-r)||!pass(w,u-r,v+r)||!pass(w,u+r,v+r))return false
 }
 return true
}
export function walkingPath(w,p,x,y,adj=false){
 const distance=Math.hypot(x-p.x,y-p.y)
 if(adj&&distance<1.5&&Math.abs(Math.round(p.x)-x)+Math.abs(Math.round(p.y)-y)<=1)return []
 if(!adj&&distance<25&&walkLine(w,p.x,p.y,x,y))return [[x,y]]
 const points=pathTo(w,p,x,y,adj)
 if(!points?.length)return points
 const list=[]
 let u=p.x,v=p.y
 // String-pull only a visible portion at once. Retain every necessary bend.
 for(let i=0;i<points.length;i++){
  let j=Math.min(i+15,points.length-1)
  while(j>i&&!walkLine(w,u,v,...points[j]))j--
  ;[u,v]=points[j]
  list.push(points[j]);i=j
 }
 return list
}
export function reveal(w,p){
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(i*i+j*j<=38&&Math.abs(p.x+i)<R+.5&&Math.abs(p.y+j)<R+.5)w.seen[key(p.x+i,p.y+j)]=1
}
