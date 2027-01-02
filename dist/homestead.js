import {at,cell,pass,key,put,R,dirs,project} from './world.js'

// The front door is the exterior anchor. The five other masonry tiles and
// the walkable doorstep reserve real terrain, including across save deltas.
export const footprint=[[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[0,1]]
export const remodel={board:3,cut:2,charcoal:2,pipe:1}
export const trim=['枣红','松绿','靛蓝']
export const furnishing={
 bunk:'软床',closet:'穿衣镜',cupboard:'储物柜',table:'餐桌',chair:'餐椅',fern:'盆栽',lampstand:'落地灯',books:'书橱',sink:'水槽',range:'灶台',bouquet:'花架',exit:'出门'
}
export const isPart=t=>t==='lodge'||t==='masonry'||t==='stoop'
export const residence=(w,o)=>o?.t==='lodge'?o:o?.lot!=null&&w.nodes[o.lot]?.t==='lodge'?w.nodes[o.lot]:null
export const currentHouse=d=>{
 const r=d.p.inside,o=r&&d.w.nodes[r.site]
 return o?.t==='lodge'&&o.serial===r.serial?o:null
}
export const front=(w,x,y)=>dirs.slice(0,4).some(([i,j])=>{
 const a=at(w,x+i,y+j)
 return a?.t==='stoop'&&!dirs.slice(0,4).some(([u,v])=>(a.x+u!==x||a.y+v!==y)&&cell(w,a.x+u,a.y+v)&&pass(w,a.x+u,a.y+v))
})
const occupants=d=>[d.p,...(d.group?.others(d.p)||[])]
export function siteError(d,x,y,building=false){
 const {w}=d
 if(!Number.isInteger(x)||!Number.isInteger(y)||Math.abs(x)>R-2||Math.abs(y)>R-2)return '地块靠海太近'
 const blocked=(a,b)=>Math.abs(a-x)<=1&&b<=y&&b>=y-1
 const free=(a,b)=>!blocked(a,b)&&!!cell(w,a,b)&&pass(w,a,b)
 const exit=(a,b)=>dirs.slice(0,4).some(([i,j])=>free(a+i,b+j))
 for(const [i,j] of footprint){
  const a=x+i,b=y+j,k=key(a,b)
  if(!cell(w,a,b)||cell(w,a,b)===8||w.eco.cuts[k])return '屋基和门前都要选在陆地上'
  if(at(w,a,b))return j===1?'门前留一格空地':'需要横三格、纵两格的空地'
  if(d.falls.some(f=>f.x===a&&f.y===b))return '先等树木倒下'
  if(j!==1&&d.loot.some(f=>key(f.x,f.y)===k))return '请先捡走屋基上的物品'
  if(j!==1&&dirs.slice(0,4).some(([u,v])=>at(w,a+u,b+v)?.t==='stoop'&&!exit(a+u,b+v)))return '这里会堵住另一户的门'
 }
 if(!exit(x,y+1))return '门前需要留出通路'
 for(const q of occupants(d)){
  if(q.spirit||q.aboard||q===d.p&&!building)continue
  if(Math.abs(q.x-x)<1.67&&q.y>y-1.67&&q.y<y+.67)return '屋基上有人，请先让开'
  if(Math.abs(q.x-x)<2.7&&Math.abs(q.y-y+.5)<2.25&&!exit(Math.round(q.x),Math.round(q.y)))return '这里会堵住队友'
 }
 return ''
}
export function prepare(w,o){
 const lot=key(o.x,o.y)
 for(const [i,j] of footprint)if(i||j)put(w,o.x+i,o.y+j,j===1?'stoop':'masonry',{lot})
 w.eco.houses=(w.eco.houses||0)+1
 Object.assign(o,{serial:w.eco.houses,level:1,style:0,revision:1,contents:[],pieces:[
  ['bunk',-3,-5],['closet',-1,-6],['cupboard',3,-5],['table',0,-3],
  ['chair',-1,-3],['chair',1,-3],['lampstand',-4,-3],['fern',4,-1],['books',1,-6],['bouquet',-3,-1]
 ]})
}
export function removeHouse(w,o){
 for(const [i,j] of footprint){
  const k=key(o.x+i,o.y+j)
  if(w.nodes[k]?.lot===key(o.x,o.y))delete w.nodes[k]
 }
}
export const occupiedHouse=(d,o)=>occupants(d).some(q=>q.inside?.site===key(o.x,o.y)&&q.inside.serial===o.serial)
export const limits=o=>o.level===2?[6,8]:[4,6]
export const pieceAt=(o,x,y)=>o.pieces.findIndex(([,a,b])=>x===a&&y===b)
export const beside=(d,o,type)=>{
 if(!d.p.inside||currentHouse(d)!==o)return false
 const {x,y}=d.p.inside
 return o.pieces.some(([id,a,b])=>type===id&&Math.hypot(x-a,y-b)<1.58)
}
const coord=(x,y)=>x+32*y
function grid(o){
 const [w,h]=limits(o),filled=new Set(o.pieces.map(([,x,y])=>coord(x,y)))
 return (x,y)=>Math.abs(x)<=w&&y<=0&&y>=-h&&!filled.has(coord(x,y))
}
const canStand=(clear,x,y)=>[.15,-.15].every(i=>[.15,-.15].every(j=>clear(Math.round(x+i),Math.round(y+j))))
// Flood from a fixed cell. Calibrated to the same corner clearance as the
// analogue controls so a new piece cannot seal a cupboard or trap anyone.
function spread(o,x,y){
 const clear=grid(o),cells=[[x,y]],from=new Map([[coord(x,y),null]])
 for(let i=0;i<cells.length;i++){
  const [a,b]=cells[i]
  for(const [u,v] of dirs){
   const X=a+u,Y=b+v,k=coord(X,Y)
   if(from.has(k)||!clear(X,Y)||u&&v&&(!clear(X,b)||!clear(a,Y)))continue
   cells.push([X,Y]);from.set(k,[a,b])
  }
 }
 return {cells,from}
}
export function arrangeError(d,o,index,x,y){
 if(!o||!Number.isInteger(index)||!o.pieces[index]||!Number.isInteger(x)||!Number.isInteger(y))return '请选择家具'
 if(!x&&y>=-1)return '请给入口留出两格'
 const old=o.pieces[index]
 if(x===old[1]&&y===old[2])return ''
 if(!grid(o)(x,y))return '请选择屋内空地'
 if(occupants(d).some(q=>q.inside?.site===key(o.x,o.y)&&Math.abs(q.inside.x-x)<.69&&Math.abs(q.inside.y-y)<.69))return '这里有人'
 const pieces=o.pieces.slice();pieces[index]=[old[0],x,y]
 const {cells,from}=spread({...o,pieces},0,0),[w,h]=limits(o)
 if(cells.length+pieces.length!==(w*2+1)*(h+1)||pieces.some(([,a,b])=>!dirs.slice(0,4).some(([i,j])=>from.has(coord(a+i,b+j)))))return '请给家具和房门留出通路'
 return ''
}
export function household(d,{stop,fx,msg,sound,plenty,pay,supplied}){
 const {p,w}=d
 let path=[],goal
 const cancel=()=>{path=[];goal=null}
 function validate(){
  if(!p.inside)return
  const r=p.inside,o=currentHouse(d)
  if(d.dead||!o||!o.pieces){delete p.inside;cancel();return}
  p.x=o.x;p.y=o.y+1
  if(!Number.isFinite(r.x)||!Number.isFinite(r.y)||!grid(o)(Math.round(r.x),Math.round(r.y)))r.x=r.y=0
 }
 validate()
 function enter(o){
  if(!o?.pieces||at(w,o.x,o.y)!==o||d.dead||p.aboard||Math.hypot(p.x-o.x,p.y-o.y-1)>.2)return
  stop()
  p.x=o.x;p.y=o.y+1;p.inside={site:key(o.x,o.y),serial:o.serial,x:0,y:0}
  p.face=2;p.step=0;d.home=p.inside.site
  sound('open');fx('resetMode');fx('save');msg('已在这里安家 · 点家具使用，点地板走动')
 }
 function leave(){
  const o=currentHouse(d)
  if(!o)return
  stop();delete p.inside;p.x=o.x;p.y=o.y+1;p.face=0
  sound('fold');fx('save')
 }
 function walkTo(x,y,use=false){
  const o=currentHouse(d),r=p.inside
  if(!o||!Number.isInteger(x)||!Number.isInteger(y))return
  const [a,b]=limits(o)
  if(Math.abs(x)>a||y>0||y< -b)return
  const i=pieceAt(o,x,y),piece=o.pieces[i]
  stop()
  const X=Math.round(r.x),Y=Math.round(r.y),{cells,from}=spread(o,X,Y)
  const end=cells.find(([u,v])=>Math.abs(u-x)+Math.abs(v-y)===(piece?1:0))
  if(!end)return msg('这里走不过去')
  let node=end
  while(node){path.push(node);node=from.get(coord(...node))}
  path.reverse()
  // Preserve sub-tile motion on quick successive taps, unless the shortcut
  // would cut into a chair or a wall at the corner.
  if(path.length>1){
   const [u,v]=path[1],clear=grid(o)
   let safe=true
   for(let j=1;j<10&&safe;j++)safe=canStand(clear,r.x+(u-r.x)*j/10,r.y+(v-r.y)*j/10)
   if(safe)path.shift()
  }
  if(piece||use&&!x&&!y)goal={x,y,i}
 }
 function indoor(op,a,b,c,rev){
  const o=currentHouse(d)
  if(!o||d.dead)return
  d.started=true
  if(op==='fill'&&beside(d,o,'sink')){
   if(!supplied(w,o))return msg('水槽没水 · 让外墙旁的水管接上水轮泵')
   if(!d.inv.can||!d.kit.can?.length)return msg('水槽已接通 · 带上水壶来装水')
   if(p.water>=3)return msg('水壶已经满了')
   d.kit.can[0].water=p.water=3
   sound('pickup');fx('save');return msg('水壶装满了 · 可浇 3 次')
  }
  if(op==='rest'&&d.group&&beside(d,o,'bunk')){
   if(p.restUntil>d.time)return msg('再过 '+Math.ceil(p.restUntil-d.time)+' 秒可以休息')
   if(p.hunger<=7)return msg('先吃点东西，饱食要超过 7')
   if(p.mind>=100&&p.hp>=100)return msg('已经休息好了')
   p.hunger-=7;p.hp=Math.min(100,p.hp+15);p.mind=Math.min(100,p.mind+23);p.restUntil=d.time+45
   sound('rest');fx('save');return msg('休息好了 · 生命和精神恢复了')
  }
  if(op==='go')return walkTo(a,b,true)
  if(op==='exit')return walkTo(0,0,true)
  if(op==='nearest'){
   const r=p.inside
   const near=[...o.pieces,['exit',0,0]].sort(([,x,y],[,u,v])=>Math.hypot(r.x-x,r.y-y)-Math.hypot(r.x-u,r.y-v))[0]
   return walkTo(near[1],near[2],true)
  }
  if(rev!==o.revision)return msg('布置已变化，请重新选择')
  if(op==='style'&&Number.isInteger(a)&&trim[a])o.style=a
  else if(op==='move'){
   const fail=arrangeError(d,o,a,b,c)
   if(fail)return msg(fail)
   o.pieces[a]=[o.pieces[a][0],b,c]
  }else if(op==='expand'&&o.level===1){
   if(!plenty(remodel))return msg('扩建材料不足')
   pay(remodel);o.level=2;o.pieces.push(['range',5,-7],['fern',-5,-7],['lampstand',5,-3],['sink',4,-7])
   msg('厨房落成 · 向外墙接水，做饭就不用柴了')
  }else return
  stop();o.revision++;sound(op==='expand'?'joy':'hammer');fx('save');return true
 }
 function tick(dt,input){
  const o=currentHouse(d),r=p.inside
  if(!o){delete p.inside;cancel();return}
  const manual=input&&(input[0]||input[1])
  if(manual)cancel()
  const clear=grid(o)
  const ok=(x,y)=>canStand(clear,x,y)
  let budget=dt*3.95
  while((manual||path.length)&&budget>1e-6){
   const [x,y]=path[0]||[0,0],dx=manual?input[0]:x-r.x,dy=manual?input[1]:y-r.y,len=Math.hypot(dx,dy)
   if(!manual&&len<1e-5){path.shift();continue}
   const f=(manual?budget:Math.min(budget,len))/(len||1),a=r.x,b=r.y
   if(!manual&&!ok(x,y)){cancel();break}
   if(ok(a+dx*f,b))r.x+=dx*f
   if(ok(r.x,b+dy*f))r.y+=dy*f
   const moved=Math.hypot(r.x-a,r.y-b)
   if(moved<1e-7){cancel();break}
   const [u,v]=project(dx,dy)
   if(u)p.flip=u<0
   p.face=Math.abs(u)>.9*Math.abs(v)?1:v<0?2:0
   p.step+=moved*1.65;p.walking=true;budget-=moved
   if(manual)break
   if(Math.hypot(r.x-x,r.y-y)<1e-5)path.shift()
  }
  if(!path.length&&goal){
   const {x,y,i}=goal;goal=null;p.walking=false
   if(i===-1)return leave()
   if(pieceAt(o,x,y)!==i||Math.hypot(r.x-x,r.y-y)>1.56)return msg('家具已经移动')
   const [u,v]=project(x-r.x,y-r.y)
   p.flip=u<0;p.face=Math.abs(u)>.9*Math.abs(v)?1:v<0?2:0
   fx('fixture',{x:o.x,y:o.y,i,rev:o.revision})
  }
 }
 return {enter,tick,cancel,indoor,get goal(){return goal||path.length&&{x:path.at(-1)[0],y:path.at(-1)[1]}}}
}
