import {remaining,datesFor,freshness,freshnessBar} from './pantry.js'
import {recipes,name} from './game.js'
import {treeSeeds} from './seasons.js'
import {life} from './gear.js'
import {pic} from './icons.js'
import {source} from './materials.js'
import {tierNames,stationTier,weapons,boxSize,armor,origins} from './arsenal.js'
import {capacity,used,stackAt,organize,pileAt} from './packs.js'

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
 const can=id=>sim.canLearn(id,table)&&sim.plenty(recipes[id].cost)
 function card(id){
  const r=recipes[id],w=weapons[id],n=tier(id),ok=can(id),batch=!ok&&sim.assembly(id,table)
  const badge=d.p.learned?.includes(id)?'已掌握':levels[n]
  const header=name(id)+(r.qty?' ×'+r.qty:'')+'<span class="lifetime">'+badge+'</span>'+
   (w?'<span class="lifetime">伤害 '+w[0]+'</span>':'')+(life(id)&&id!=='bench'&&!armor[id]?.space?'<span class="lifetime">耐久 '+life(id)+'</span>':'')
  const raw=Object.entries(shortageFor(id,d.inv))
  const bill=!ok&&Object.keys(r.cost).some(k=>recipes[k])&&raw.length?'<span class="bill">基础材料还差 '+raw.map(([k,n])=>name(k)+' ×'+n).join('、')+'</span>':''
  const outside=(ok||batch)&&!sim.fits(id,batch?.cost)?'<span class="lifetime onGround">'+(r.qty>1?'多余成品':'成品')+'放在脚边</span>':''
  let html=choice(id,header+outside+(batch?'<span class="lifetime">可连做</span>':''),r.desc,cost(r.cost,true)+bill,!ok&&!batch)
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
   const make=can(k),what=!sim.canLearn(k,table)?'需'+levels[tier(k)]:'缺料'
   return '<button data-part="'+k+'" '+(make?'class="primary"':'disabled')+'>'+pic(k)+'<div>'+(make?'制作':'')+name(k)+(make&&!sim.fits(k)?' · 放在脚边':'')+(make?'':' · '+what)+cost(recipes[k].cost,true)+'</div></button>'
  }).join('')
  const auto=batch?'<div class="parts"><button data-batch="'+id+'" class="primary">'+pic(id)+'<div>连做'+name(id)+cost(batch.cost,true)+'<small>含 '+Object.entries(batch.parts).map(([k,v])=>name(k)+' ×'+v).join('、')+'</small></div></button></div>':''
  return html+'<section class="needs">'+auto+(lock?'<b>首次制作要靠近'+tierNames[n]+'</b>':'')+shortage+gather+prospect+
   (actions?'<div class="parts">'+actions+'</div>':'')+(!needs.length&&!lock?'材料齐了，点上方配方制作。':'')+'</section>'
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
   const held=d.inv[id]||0
   if(sim.assembly(id,table,true)){refresh();close();if(d.inv[id]>held)setMode(id,true)}
  }
  for(const b of content.querySelectorAll('[data-item],[data-part]'))b.onclick=()=>{
   const quick=b.dataset.part,id=quick||b.dataset.item
   offset=content.scrollTop
   const held=d.inv[id]||0
   if(can(id)&&sim.craft(id,table)){
    refresh()
    if(!(d.inv[id]>held)){close();return}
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
// The chest shows its real capacity, including unoccupied slots. The bag
// mirrors the shortcuts, so the slot tapped is also the slot transferred.
function tile(d,row,i,dir,cold=false){
 const {id,n,unit}=row||{}
 if(!id||!n)return '<span class="bin vacant" aria-hidden="true"></span>'
 const expires=dir===1?row.expires:datesFor(d,row,cold)?.[0]
 const meter=freshness(d,id,expires,cold)
 const wear=unit&&life(id)&&!armor[id]?.space&&id!=='bench'?Math.ceil(unit.left/life(id)*100):0
 const weight=wear&&n===1?wear+'%':'×'+n
 const hint=[name(id),wear&&n===1?'耐久 '+weight:weight,meter?.label,remaining(d,id,expires),
  id==='can'&&n===1?'水 '+(unit?.water||0)+'/3':'',row.cargo?.length?'内有 '+row.cargo.length+' 格':''].filter(Boolean).join(' · ')
 const label=['取出','存入','拾取'][dir]+' '+hint
 return '<button class="bin" data-dir="'+dir+'" data-index="'+i+'" aria-label="'+label+'" title="'+label+'">'+
  pic(id)+freshnessBar(meter)+'<b>'+weight+'</b><span class="binName">'+name(id)+'</span></button>'
}
function group(id,title,amount,max,body,kind='',cols=5){
 return '<section class="hold '+kind+'"><h3>'+pic(id)+title+'<b>'+amount+' / '+max+' 格</b></h3>'+
  '<div class="crates" style="--cols:'+cols+'">'+body+'</div></section>'
}
export function storage({sim,o,dialog,on,button,close,refresh}){
 const d=sim.data,legacy=o===d.p.savedCargo
 let rows=legacy?o:(o.contents??=[]),signature
 const stamp=()=>JSON.stringify([legacy?o:o.contents,d.inv,d.slots])
 const ice=o.t==='cellar',size=legacy?rows.length:boxSize[o.t]
 let single=false
 function render(y=0,hint=''){
  rows=legacy?o:(o.contents??=[])
  organize(d);signature=stamp()
  const earth=k=>k&&(treeSeeds[k]||k.startsWith('sod')||k==='cube')
  const bulk=!legacy&&d.slots.some(earth)
  const bin=group(legacy?'bag':o.t,legacy?'寄存物品':name(o.t),rows.length,size,
   Array.from({length:size},(_,i)=>tile(d,rows[i],i,0,ice)).join(''),ice?'chilled':size===20&&!legacy?'timber largeChest':'timber',ice?4:5)
  const bag=legacy?'':group('bag','随身',used(d.inv),capacity(d),
   Array.from({length:capacity(d)},(_,i)=>tile(d,stackAt(d,i),i,1)).join(''))
  const normal=legacy?'点物品取回。':(ice?'冰窖保鲜 4 倍 · ':'')+'点箱内取出，点随身存入'
  dialog(legacy?'原存档寄存物品':name(o.t)+'　'+(size-rows.length)+' 格空闲',
   '<div class="storeView'+(legacy?' legacy':'')+'"><div class="holds">'+bin+bag+'</div>'+
   '<div class="boxNote" role="status">'+(hint||normal)+'</div>'+
   '<div class="storeTools">'+button(single?'每次一件':'每次整叠','split')+
   button('全部取出','empty',true)+(bulk?button('存入树种、地皮和土块','stowSeeds'):'')+
   (!legacy&&!rows.length?button('拆除空箱','recover'):'')+button('完成','done')+'</div></div>','storage')
  const root=$('content'),holds=root.querySelector('.holds')
  holds.scrollTop=y
  $('empty').disabled=!rows.length
  if(bulk)on('stowSeeds',()=>{
   let n=0
   for(let i=d.slots.length-1;i>=0;i--)if(earth(d.slots[i]))n+=sim.transfer(o,true,i)
   refresh();render(0,n?'存入 '+n+' 件，剩余物品留在背包。':'箱子已满。')
  })
  on('split',()=>{single=!single;render(holds.scrollTop,single?'每次转移一件':'每次转移整叠')})
  on('done',close)
  if(!legacy&&!rows.length)on('recover',()=>{sim.recover(o);close()})
  on('empty',()=>{for(let i=rows.length-1;i>=0;i--)sim.transfer(o,false,i);refresh();render(0,rows.length?'背包已满，余下物品仍在原处。':'已全部取出。')})
  for(const b of root.querySelectorAll('[data-dir]')){
   const read=()=>root.querySelector('.boxNote').textContent=b.title
   b.onfocus=read;b.onpointerenter=e=>{if(e.pointerType==='mouse')read()}
   b.onclick=()=>{
    const into=!!+b.dataset.dir,i=+b.dataset.index,id=into?d.slots[i]:rows[i]?.id
    const n=sim.transfer(o,into,i,single?1:Infinity)
    refresh();render(holds.scrollTop,n?(into?'已存入 ':'已取出 ')+name(id)+' ×'+n:into?'箱子已满。':'随身空间不足。')
   }
  }
 }
 render()
 return ()=>{if(signature!==stamp())render($('content').querySelector('.holds')?.scrollTop||0,'库存已更新')}
}
export function groundMenu({sim,drop,dialog,on,button,close}){
 const d=sim.data,pile=pileAt(d,drop)
 if(pile.length<2)return sim.collect(drop)
 // A selected stack should not sweep up the whole grave.
 const choose=items=>{close();sim.collect(items[0],[],items)}
 dialog(pile.some(o=>o.grave)?'遗物与散落物品':'地上物品',
  '<div class="groundView"><div class="crates">'+pile.map((item,i)=>tile(d,{...item,n:item.n||1,unit:item.unit||item.units?.[0]},i,2)).join('')+
  '</div><div class="boxNote">点一组拾取，装不下的会留在原处</div><div class="row">'+button('全部拾取','pickPile',true)+'</div></div>','ground')
 on('pickPile',()=>choose(pile))
 for(const b of $('content').querySelectorAll('[data-dir]'))b.onclick=()=>choose([pile[+b.dataset.index]])
}
