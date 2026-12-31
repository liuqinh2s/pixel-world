import {remaining} from './pantry.js'
import {recipes,name} from './game.js'
import {treeSeeds} from './seasons.js'
import {life} from './gear.js'
import {pic} from './icons.js'
import {source} from './materials.js'
import {tierNames,stationTier,weapons,boxSize,armor,origins} from './arsenal.js'
import {capacity,used,stackAt,organize} from './packs.js'

export const shelf={
 hand:['随手',['axe','pick','club','torch','campfire','bench','study','rack','sling','poultice']],
 tech:['科技',['bench','lab','altar','rope','board','cut','paper','circuit','star']],
 arms:['武器',['club','sling','spear','bow','arrow','sabre','thorn','ember','rack']],
 suit:['装备',['pack','bark','hauler','helm','scale','miner','cowl','hood','ward','veil','lining']],
 camp:['营地',['chest','cellar','fire','bed','tent','pot','lamp','bridge','logBed','berrySeed','vault','sprinkler','campfire']],
 tools:['工具',['axe','pick','shovel','can','umbrella','net','rod','boat','lantern','razor','study','torch']],
 wild:['野外',['poultice','salve','lure','trap','cage','apiary','flask']]
}
export const origin=id=>origins[id]||source[id]||(recipes[id]?'制作'+name(id):'')
// Debit a virtual inventory first. The lab and both of its circuits
// need stone blocks, and must not count the same blocks twice.
export function shortageFor(id,inv){
 const stock={...inv},short={}
 function use(k,n){
  const taken=Math.min(n,stock[k]||0)
  n-=taken;stock[k]=(stock[k]||0)-taken
  if(!n)return
  const r=recipes[k]
  if(!r){short[k]=(short[k]||0)+n;return}
  const count=Math.ceil(n/(r.qty||1))
  for(const [part,qty] of Object.entries(r.cost))use(part,count*qty)
  stock[k]+=count*(r.qty||1)-n
 }
 for(const [k,n] of Object.entries(recipes[id].cost))use(k,n)
 return short
}
const levels=['随手','一本','二本','星纹']
const tier=id=>Number(recipes[id].table||0)
const $=id=>document.getElementById(id)
const missing=(d,id)=>Object.entries(recipes[id].cost).filter(([k,n])=>(d.inv[k]||0)<n)
const iconName=id=>pic(id)+name(id)
const benches=['','bench','lab','altar']
export function creation({sim,table,tab,watch,dialog,choice,button,cost,on,close,setMode,refresh}){
 const d=sim.data
 let selected='',offset=0
 const haveTier=()=>stationTier[table?.t]||0
 const can=id=>sim.canLearn(id,table)&&sim.plenty(recipes[id].cost)&&sim.fits(id)
 function card(id){
  const r=recipes[id],w=weapons[id],n=tier(id),ok=can(id),batch=!ok&&sim.assembly(id,table)
  const badge=d.p.learned?.includes(id)?'已掌握':levels[n]
  const header=name(id)+(r.qty?' ×'+r.qty:'')+'<span class="lifetime">'+badge+'</span>'+
   (w?'<span class="lifetime">伤害 '+w[0]+'</span>':'')+(life(id)&&id!=='bench'&&!armor[id]?.space?'<span class="lifetime">耐久 '+life(id)+'</span>':'')
  const raw=Object.entries(shortageFor(id,d.inv))
  const bill=!ok&&Object.keys(r.cost).some(k=>recipes[k])&&raw.length?'<span class="bill">基础材料还差 '+raw.map(([k,n])=>name(k)+' ×'+n).join('、')+'</span>':''
  let html=choice(id,header+(batch?'<span class="lifetime">可连做</span>':''),r.desc,cost(r.cost,true)+bill,!ok&&!batch)
  if(selected!==id)return html
  const needs=missing(d,id),lock=!sim.canLearn(id,table)
  const shortage=needs.map(([k,n])=>'<div class="part">'+iconName(k)+'　缺 '+(n-(d.inv[k]||0))+'<small>'+origin(k)+'</small></div>').join('')
  const parts=[],seen=new Set()
  function collect(k){
   for(const [part] of missing(d,k)){
    if(!recipes[part]||seen.has(part))continue
    seen.add(part);collect(part);parts.push(part)
   }
  }
  collect(id)
  const gather=parts.length&&raw.length?'<div class="gather">'+raw.map(([k,n])=>'<span title="'+origin(k)+'">'+iconName(k)+' ×'+n+'</span>').join('')+'</div>':''
  const prospect=gather&&raw.some(([k])=>k==='gold')?'<small>敲金矿，或在猪人房用齿轮换金。湖岸铲两次，拿 2 碎石点通水的沟也能淘金。</small>':''
  const actions=parts.map(k=>{
   const make=can(k),what=!sim.canLearn(k,table)?'需'+levels[tier(k)]:sim.plenty(recipes[k].cost)?'包已满':'缺料'
   return '<button data-part="'+k+'" '+(make?'class="primary"':'disabled')+'>'+pic(k)+'<div>'+(make?'制作':'')+name(k)+(make?'':' · '+what)+cost(recipes[k].cost,true)+'</div></button>'
  }).join('')
  const auto=batch?'<div class="parts"><button data-batch="'+id+'" class="primary">'+pic(id)+'<div>连做'+name(id)+cost(batch.cost,true)+'<small>含 '+Object.entries(batch.parts).map(([k,v])=>name(k)+' ×'+v).join('、')+'</small></div></button></div>':''
  return html+'<section class="needs">'+auto+(lock?'<b>首次制作要靠近'+tierNames[n]+'</b>':'')+shortage+gather+prospect+
   (actions?'<div class="parts">'+actions+'</div>':'')+(!needs.length&&!lock?(ok?'材料齐了，点上方配方制作。':'随身格已满，先存放或放下一件物品。'):'')+'</section>'
 }
 function render(){
  const tabs=Object.entries(shelf).map(([k,[label]])=>button(label,'craft-'+k,k===tab)).join('')
  const tech=tab==='tech',rank=haveTier()
  const summary=tech?'<div class="research"><div>'+benches.slice(1).map((k,i)=>'<span class="'+(rank>i?'lit':'')+'">'+pic(k)+levels[i+1]+'</span>').join('<i>›</i>')+'</div>在对应或更高阶机器旁首次制作，精神 +12。学会后可随身做。</div>':''
  const station=table&&tech?'<div class="row">'+button(table.t==='bench'?'收起研究台 · 永久可用':'拆除并收回材料','recover')+'</div>':''
  dialog((rank?tierNames[rank]:'制作')+'　'+used(d.inv)+' / '+capacity(d)+' 格',
   '<div class="row craftTabs">'+tabs+'</div>'+summary+(tech&&watch?'<div class="row">'+button('兽踪与机芯 · 四季灯塔','researchCore')+'</div>':'')+station+'<div class="choices craftList">'+shelf[tab][1].map(card).join('')+'</div>','build')
  for(const k in shelf)on('craft-'+k,()=>{tab=k;selected='';offset=0;render()})
  if(tech&&watch)on('researchCore',watch)
  if(station)on('recover',()=>{sim.recover(table);close()})
  const content=$('content')
  content.scrollTop=offset
  for(const b of content.querySelectorAll('[data-batch]'))b.onclick=()=>{
   const id=b.dataset.batch
   if(sim.assembly(id,table,true)){refresh();close();setMode(id,true)}
  }
  for(const b of content.querySelectorAll('[data-item],[data-part]'))b.onclick=()=>{
   const quick=b.dataset.part,id=quick||b.dataset.item
   offset=content.scrollTop
   if(can(id)&&sim.craft(id,table)){
    refresh()
    if(quick||['board','rope','cut','circuit','paper','star','arrow'].includes(id)){render();return}
    close();setMode(id,true);return
   }
   const h=b.offsetHeight
   selected=selected===id?'':id;render()
   if(selected){
    const el=content.querySelector('.needs')
    const dist=el.getBoundingClientRect().bottom-content.getBoundingClientRect().bottom
    if(dist>0)content.scrollTop+=Math.min(dist+10,h+114)
   }
  }
 }
 render()
}
export function storage({sim,o,dialog,on,button,close,refresh}){
 const d=sim.data,legacy=o===d.p.savedCargo,rows=legacy?o:(o.contents??=[])
 let single=false
 const tag=({id,n,unit,fresh},i,into)=>!n?'':'<button data-index="'+i+'" data-dir="'+into+'">'+iconName(id)+'<b>'+
  (unit&&!armor[id]?.space&&id!=='bench'?Math.ceil(unit.left/life(id)*100)+'%':'×'+n)+'</b><small>'+remaining(d,id,fresh?.[0])+'</small></button>'
 function render(y=0,hint=''){
  organize(d)
  const earth=k=>k&&(treeSeeds[k]||k.startsWith('sod')||k==='cube')
  const bulk=!legacy&&d.slots.some(earth)
  dialog(legacy?'原存档寄存物品':name(o.t)+'　'+rows.length+' / '+boxSize[o.t]+' 格',
   '<div class="row">'+button(single?'每次一件':'每次整叠','split')+button('全部取出','empty',true)+(!legacy&&rows.length===0?button('拆除空箱','recover'):'')+'</div>'+
   (bulk?'<div class="row">'+button('存入树种、地皮和土块','stowSeeds')+'</div>':'')+'<p class="boxNote">'+(hint||(o.t==='cellar'?'冰窖减缓腐坏 75%。':'')+'点箱内物品取出'+(legacy?'。':'，点随身物品存入。'))+'</p><div class="crates">'+rows.map((r,i)=>tag(r,i,0)).join('')+'</div>'+
   '<h3>随身　'+used(d.inv)+' / '+capacity(d)+' 格</h3><div class="crates">'+(legacy?'':d.slots.map((k,i)=>k?tag(stackAt(d,i),i,1):'').join(''))+'</div><div class="row">'+button('完成','done',true)+'</div>','storage')
  const root=$('content')
  root.scrollTop=y
  if(bulk)on('stowSeeds',()=>{
   let n=0
   for(let i=d.slots.length-1;i>=0;i--)if(earth(d.slots[i]))n+=sim.transfer(o,true,i)
   refresh();render(0,n?'存入 '+n+' 件，剩余物品留在背包。':'箱子已满。')
  })
  on('split',()=>{single=!single;render(root.scrollTop)})
  on('done',close)
  if(!legacy&&!rows.length)on('recover',()=>{sim.recover(o);close()})
  on('empty',()=>{for(let i=rows.length-1;i>=0;i--)sim.transfer(o,false,i);refresh();render(0,rows.length?'背包已满，余下物品仍在原处。':'已全部取出。')})
  for(const b of root.querySelectorAll('[data-dir]'))b.onclick=()=>{
   const into=!!+b.dataset.dir,n=sim.transfer(o,into,+b.dataset.index,single?1:Infinity)
   refresh();render(root.scrollTop,n?(into?'已存入 ':'已取出 ')+n+' 件':into?'箱子已满。':'随身空间不足。')
  }
 }
 render()
}
