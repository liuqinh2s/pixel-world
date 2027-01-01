import {exchange,homeTips,awake,gardenProducts,hasProduct} from './wilds.js'
import {climate} from './seasons.js'
import {key,xy,cell,pass,groundNames,treeTypes,clamp,R} from './world.js'
import {name,DAY,DUSK} from './game.js'
import {vein,veinNames} from './materials.js'
import {paint} from './pixels.js'
import {landmarks,markTypes,mapSymbol,travellerPin} from './marks.js'

const size=304,half=size/2
const biomes=['#54abb7','#b6d862','#41785d','#ed8f39','#439398','#91849f','#f8da9e','#b98b63','#d39153']
const channels=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
const frozen=channels('#b5e0ef')
const label=(w,g)=>!g&&w.eco?.ice?'冰面':groundNames[g]
const colors=biomes.map(channels),deep=channels('#213749'),mist=channels('#38576a')
const project=(x,y,iso)=>iso?[x-y,(x+y)*.5]:[x,y]
const unproject=(u,v,iso)=>iso?[v+u*.5,v-u*.5]:[u,v]
const priority=t=>t==='player'?5:landmarks.includes(t)?3:
 t==='rock'?2.5:['berry','mush'].includes(t)?2:treeTypes.includes(t)?1:0

export function atlasModel(data,iso){
 const {w,p}=data,points=[],types=new Set()
 const [px,py]=project(p.x,p.y,iso)
 let left=px,right=px,top=py,bottom=py
 const include=(a,b)=>{
  left=Math.min(left,a);right=Math.max(right,a);top=Math.min(top,b);bottom=Math.max(bottom,b)
 }
 w.seen.forEach((seen,k)=>{
  if(!seen)return
  const [x,y]=xy(k)
  types.add(w.tiles[k]);include(...project(x,y,iso))
  const node=w.nodes[k]
  if(node&&markTypes.includes(node.t))points.push(node)
 })
 points.push({x:p.x,y:p.y,t:'player'})
 points.sort((a,b)=>priority(b.t)-priority(a.t)||Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))
 const fit=(size-26)/(Math.max(right-left,bottom-top)+2)
 const viewport={x:px,y:py,s:fit}
 function place(x,y,s){
  viewport.x=clamp(x,left,right);viewport.y=clamp(y,top,bottom);viewport.s=clamp(s,fit,44)
 }
 function focus(all,width=size){
  if(all)place((left+right)/2,(top+bottom)/2,fit)
  else place(px,py,width<345?32:24)
 }
 focus(false)
 function pos(x,y){
  const [a,b]=project(x,y,iso)
  return [Math.round(half+(a-viewport.x)*viewport.s),Math.round(half+(b-viewport.y)*viewport.s)]
 }
 function target(u,v){
  const {x,y,s}=viewport
  const [a,b]=unproject(x+(u-half)/s,y+(v-half)/s,iso).map(Math.round)
  if(Math.abs(a)>R||Math.abs(b)>R||!w.seen[key(a,b)])return null
  return {x:a,y:b,t:w.nodes[key(a,b)]?.t,ground:cell(w,a,b)}
 }
 return {w,p,fit,viewport,iso,points,types:[...types].sort(),place,pos,focus,target}
}

// Scalloped coastlines and dark ink keep the explored area legible on any scale.
function terrain(c,m){
 const {x,y,s}=m.viewport,{iso,w}=m
 const pic=c.createImageData(size,size),dst=pic.data,land=new Int8Array(size*size)
 const waves=Array.from({length:size},(_,i)=>.046*Math.sin(i*.19)+.026*Math.sin(i*.4))
 for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k++){
  const u=x+(i-half)/s,v=y+(j-half)/s
  const a=Math.round((iso?v+u*.5:u)+waves[j]),b=Math.round((iso?v-u*.5:v)+waves[i])
  const idx=key(a,b)
  land[k]=Math.abs(a)<=R&&Math.abs(b)<=R&&w.seen[idx]?w.tiles[idx]:-1
 }
 for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k++){
  const t=land[k],l=i?land[k-1]:t,r=i<size-1?land[k+1]:t,a=j?land[k-size]:t,b=j<size-1?land[k+size]:t
  const edge=Math.min(l,r,a,b)
  let base=t<0?deep:!t&&w.eco?.ice?frozen:colors[t],tone=0
  if(t<0){
   if(Math.max(l,r,a,b)>=0)base=mist
   else if((i+13)%28===0||(j+13)%28===0)tone=4
   else if((i+j)%13===0)tone=2
  }else if(edge<0)tone=-56
  else if(t&&edge===0)tone=-32
  else if(!t&&Math.max(l,r,a,b)>0)tone=42
  else if(t===8)tone=(iso?(i+j)%6:j%6)<1?-38:0
  else if(t&&t!==a)tone=11
  else if(t&&t!==b)tone=-12
  else if(!t&&(j+3)%11===0&&(i+Math.floor(j/11)*11)%23<6)tone=23
  else tone=((i*41+j*17)%71<2?6:0)
  const o=k*4
  dst[o]=base[0]+tone;dst[o+1]=base[1]+tone;dst[o+2]=base[2]+tone;dst[o+3]=255
 }
 c.putImageData(pic,0,0)
}
export function drawAtlas(c,m,selected,pin=travellerPin(m.p.look)){
 c.imageSmoothingEnabled=false
 terrain(c,m)
 const g=paint(c),items=[],s=m.viewport.s
 // Keep the portrait clear of camp buildings. Where necessary tether the
 // lifted portrait to the exact player position with a short leader.
 const camps=m.points.filter(o=>priority(o.t)>=3&&o.t!=='player').map(o=>m.pos(o.x,o.y))
 // Camp and ship take precedence over small resources when zoomed out.
 for(const node of m.points){
  const {t}=node,[x,y]=m.pos(node.x,node.y)
  if(x<0||x>=size||y<0||y>=size)continue
  const img=t==='player'?pin:mapSymbol(t==='rock'?'ore_'+vein(m.w,node.x,node.y):t)
  const scale=t==='player'?(s>=15?.86:.70):s>=32?1.65:s>=24?1.33:1
  const w=Math.round(img.width*scale),h=Math.round(img.height*scale)
  let cx=clamp(x,w>>1,size-(w>>1)-1),cy=clamp(y-(t==='player'?Math.floor(h*.32):0),h>>1,size-(h>>1)-1)
  let leader=false
  if(t==='player'){
   const range=(w>>1)+Math.ceil((s>=32?26:s>=24?21:16)/2)
   const clear=(a,b)=>!camps.some(([u,v])=>Math.abs(a-u)<range&&Math.abs(b-v)<range)
   if(!clear(cx,cy)){
    for(const [dx,dy] of [[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[1,1],[-1,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]){
     const a=clamp(x+dx*(range+2),w>>1,size-(w>>1)-1)
     const b=clamp(y+dy*(range+2),h>>1,size-(h>>1)-1)
     if(clear(a,b)){cx=a;cy=b;leader=true;break}
    }
   }
  }
  if(priority(t)<3&&items.some(o=>Math.abs(cx-o.cx)<(w+o.w)*.42&&Math.abs(cy-o.cy)<(h+o.h)*.42))continue
  items.push({node,x,y,cx,cy,w,h,img,leader})
 }
 for(let i=items.length-1;i>=0;i--){
  const {cx,cy,w,h,img,node,x,y,leader}=items[i]
  if(leader){
   g.line(x,y,cx,cy,'#432636',3);g.line(x,y,cx,cy,'#ffea96')
   g.poly([x,y-3,x+3,y,x,y+3,x-3,y],'#ffce58','#442735')
  }
  if(node===selected){
   const a=(w>>1)+2,b=(h>>1)+2
   for(const d of [-1,1])for(const e of [-1,1]){
    g.line(cx+d*a,cy+e*b,cx+d*(a-4),cy+e*b,'#fffcce',2)
    g.line(cx+d*a,cy+e*b,cx+d*a,cy+e*(b-4),'#fffcce',2)
   }
  }
  c.drawImage(img,cx-(w>>1),cy-(h>>1),w,h)
 }
 return items
}
export function fromChart(items,u,v){
 let best,dist=Infinity
 for(const {node,cx,cy,w,h} of items){
  const d=Math.hypot(u-cx,v-cy)
  if(d<dist&&d<=Math.max(9,w*.54,h*.54)){best=node;dist=d}
 }
 return best
}

// Map buttons only walk up to the place. Harvest and exchange still require
// a deliberate action on arrival. Evaluate hints against the paused clock.
export function destination(data,node){
 const {t}=node,now=data.time
 const title=t==='rock'?veinNames[vein(data.w,node.x,node.y)]:t==='ripe'?name(node.crop||'veg')+'已成熟':name(t)
 const place=title+' · '+label(data.w,cell(data.w,node.x,node.y))
 if(t==='rock')return place+' · 产'+name(vein(data.w,node.x,node.y))
 if(!homeTips[t])return place
 const night=now%DAY>=DUSK
 let note=''
 if(exchange[t]){
  const [id,n,reward,m]=exchange[t]
  const hours=t==='hareHouse'?'黄昏至清晨':'清晨至黄昏'
  note=hours+' · '+name(id)+'×'+n+' 换 '+name(reward)+'×'+m
  if(t==='pigHouse')note+='，齿轮×1 换 金块×2'
  note+=' · 石锤可拆'
  if(awake(t,night)&&node.again>now)note+='（再等 '+Math.ceil(node.again-now)+' 秒）'
 }else if(hasProduct(node,now,climate(data))){
  const n=node.honey||(t==='moleHole'||t==='web'?2:1)
  note='可取'+name(gardenProducts[t])+' ×'+n
 }else if(t==='web'&&(night||climate(data).wet))note='林蛛出巢，带上灯火'
 else if(t==='cave'&&night)note='洞蝠出没，带上灯火'
 else if(node.again>now)note='还需 '+Math.ceil(node.again-now)+' 秒'
 else note=({plug:'用石镐敲开',burrow:'白天带浆果或胡萝卜来',pond:data.w.eco.ice?'池面结冰':'青蛙在水边捕虫',mudVent:'泥地冒泡时退开',hive:'网捉野蜂，用武器攻巢',apiary:'留花等蜂蜜'})[t]
 return note?place+'\n'+note:place
}

export function showAtlas(data,iso,coords,dialog,day,go){
 const model=atlasModel(data,iso),pin=travellerPin(data.p.look)
 const legend=model.types.map(k=>'<span><i style="background:'+(!k&&data.w.eco?.ice?'#b5e0ef':biomes[k])+'"></i>'+label(data.w,k)+'</span>').join('')
 dialog('地图 · 第 '+day+' 天',
  '<div id="atlas"><canvas id="chart" width="304" height="304" aria-label="已探索的地图，拖动查看，双指或滚轮缩放"></canvas>'+
  '<div id="mapTools"><div id="mapReadout" role="status"></div><button id="mapGo" class="primary" hidden>前往</button>'+
  '<div class="mapView"><button id="nearMap">我的附近</button><button id="allMap">探索全图</button></div>'+
  '<div id="mapLegend">'+legend+'</div></div></div>','map')
 const $=id=>document.getElementById(id)
 const chart=$('chart'),c=chart.getContext('2d'),button=$('mapGo'),info=$('mapReadout')
 const home=data.p.aboard?'点水面划船，点岸边上岸':'点图标辨认，点空地前往'
 let selected,items,request=0
 function redraw(){request=0;items=drawAtlas(c,model,selected,pin)}
 function refresh(){if(!request)request=requestAnimationFrame(redraw)}
 function reset(hint=home){
  selected=null;info.textContent=hint;button.hidden=true
 }
 function inspect(node){
  const t=node.t
  if(t==='player')return reset('你在这里 · '+label(data.w,cell(data.w,node.x,node.y)))
  if(!t)return go(node)
  selected=node
  info.textContent=destination(data,node)
  button.textContent='前往'
  button.hidden=false
 }
 function select([u,v]){
  const icon=fromChart(items,u,v)
  if(icon)inspect(icon)
  else{
   const node=model.target(u,v)
   if(!node||!data.p.aboard&&!node.ground&&!pass(data.w,node.x,node.y))reset('请选择已探索的落脚处')
   else inspect(data.w.nodes[key(node.x,node.y)]||node)
  }
  refresh()
 }
 button.onclick=()=>{if(selected)go(selected)}
 const nearby=()=>model.focus(false,chart.clientWidth)
 $('nearMap').onclick=()=>{nearby();reset();refresh()}
 $('allMap').onclick=()=>{model.focus(true);reset('拖动查看，双指或滚轮缩放');refresh()}
 const viewport=model.viewport
 function point(e){
  const box=chart.getBoundingClientRect(),[u,v]=coords(e.clientX,e.clientY)
  const [x,y]=coords(box.left,box.top),[a,b]=coords(box.right,box.bottom)
  return [(u-Math.min(x,a))*size/Math.abs(x-a),(v-Math.min(y,b))*size/Math.abs(y-b)]
 }
 const pointers=new Map()
 let pan,moved
 function group(){
  const [a,b=a]=pointers.values()
  return {u:(a[0]+b[0])/2,v:(a[1]+b[1])/2,d:Math.max(2,Math.hypot(a[0]-b[0],a[1]-b[1])),...viewport}
 }
 function transform(start,u,v,q){
  const z=clamp(q,model.fit,44)
  model.place(start.x+(start.u-half)/start.s-(u-half)/z,start.y+(start.v-half)/start.s-(v-half)/z,z)
  refresh()
 }
 chart.onwheel=e=>{
  e.preventDefault()
  const [u,v]=point(e)
  transform({u,v,...viewport},u,v,viewport.s*Math.exp(-e.deltaY*.002))
 }
 chart.onpointerdown=e=>{
  if(e.button!==0)return
  chart.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,point(e));pan=group();moved=pointers.size>1
 }
 chart.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,point(e))
  const {u,v,d}=group()
  if(Math.hypot(u-pan.u,v-pan.v)>4)moved=true
  if(moved)transform(pan,u,v,pan.s*d/pan.d)
 }
 chart.onpointerup=chart.onlostpointercapture=chart.onpointercancel=e=>{
  if(!pointers.delete(e.pointerId))return
  if(pointers.size){pan=group();moved=true;return}
  if(e.type==='pointerup'&&!moved){
   const a=point(e)
   if(Math.hypot(a[0]-pan.u,a[1]-pan.v)<6)select(a)
  }
 }
 nearby();reset();redraw()
}
