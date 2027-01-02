import {remaining,datesFor,freshness,freshnessBar} from './pantry.js'
import {recipes,name} from './game.js'
import {life} from './gear.js'
import {pic} from './icons.js'
import {source} from './materials.js'
import {tierNames,stationTier,weapons,armor,origins} from './arsenal.js'
import {capacity,occupied,pileAt} from './packs.js'

export const shelf={
 hand:['随手',['axe','pick','club','torch','campfire','bench','study','rack','sling','poultice']],
 tech:['科技',['bench','lab','altar','rope','board','cut','paper','circuit','star']],
 arms:['武器',['club','sling','spear','bow','arrow','sabre','thorn','ember','rack']],
 suit:['装备',['pack','bark','hauler','helm','scale','miner','cowl','hood','ward','veil','lining']],
 camp:['营地',['lodge','chest','cellar','fire','tent','pot','pigHouse','hareHouse','lamp','bridge','logBed','berrySeed','vault','sprinkler','campfire']],
 farm:['农耕',['hoe','can','pump','pipe','sprayer','rotor','reaper','trap','cage','hareHouse','berrySeed','logBed','apiary']],
 tools:['工具',['axe','pick','hammer','shovel','can','umbrella','net','rod','boat','lantern','razor','study','torch']],
 wild:['野外',['poultice','salve','lure','apiary','flask']]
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
const levels=['随手','营造台','潮轮工坊','星图仪']
const tier=id=>Number(recipes[id].table||0)
const $=id=>document.getElementById(id)
const missing=(d,id)=>Object.entries(recipes[id].cost).filter(([k,n])=>(d.inv[k]||0)<n)
const iconName=id=>pic(id)+name(id)
const benches=['','bench','lab','altar']
export function creation({sim,table,tab,select='',watch,dialog,button,cost,on,close,setMode,refresh}){
 const d=sim.data
 let selected=select,offset=0,listOffset=0
 const haveTier=()=>stationTier[table?.t]||0
 const can=id=>sim.canLearn(id,table)&&sim.plenty(recipes[id].cost)
 function card(id){
  const r=recipes[id],w=weapons[id],n=tier(id),ok=can(id),batch=!ok&&sim.assembly(id,table)
  const early=['cage','hareHouse'].includes(id)
  const badge=d.p.learned?.includes(id)?'已掌握':n===2&&table?.t==='bench'&&sim.canLearn(id,table)?'水轮驱动':early?'接水营造台 / 潮轮工坊':levels[n]
  const header=name(id)+(r.qty?' ×'+r.qty:'')+'<span class="lifetime">'+badge+'</span>'+
   (w?'<span class="lifetime">伤害 '+w[0]+'</span>':'')+(life(id)&&id!=='bench'&&!armor[id]?.space?'<span class="lifetime">耐久 '+life(id)+'</span>':'')
  const raw=Object.entries(shortageFor(id,d.inv))
  const bill=!ok&&Object.keys(r.cost).some(k=>recipes[k])&&raw.length?'<span class="bill">基础材料还差 '+raw.map(([k,n])=>name(k)+' ×'+n).join('、')+'</span>':''
  const outside=(ok||batch)&&!sim.fits(id,batch?.cost)?'<span class="lifetime onGround">'+(r.qty>1?'多余成品':'成品')+'放在脚边</span>':''
  const html='<div class="blueprint"><div class="recipeHead">'+pic(id)+'<div>'+header+outside+'</div></div>'+
   cost(r.cost,true)+(ok?'<button class="primary forge" data-item="'+id+'">制作'+name(id)+'</button>':'')+
   '<p>'+r.desc+'</p>'+bill+'</div>'
  if(ok)return html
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
  const prospect=gather&&raw.some(([k])=>k==='gold')?'<small>用石镐敲金纹矿。湖岸铲两次，拿 2 碎石点通水的沟也能淘金。</small>':''
  const actions=parts.map(k=>{
   const make=can(k),what=!sim.canLearn(k,table)?'需'+levels[tier(k)]:'缺料'
   return '<button data-part="'+k+'" '+(make?'class="primary"':'disabled')+'>'+pic(k)+'<div>'+(make?'制作':'')+name(k)+(make&&!sim.fits(k)?' · 放在脚边':'')+(make?'':' · '+what)+cost(recipes[k].cost,true)+'</div></button>'
  }).join('')
  const auto=batch?'<div class="parts"><button data-batch="'+id+'" class="primary">'+pic(id)+'<div>连做'+name(id)+cost(batch.cost,true)+'<small>含 '+Object.entries(batch.parts).map(([k,v])=>name(k)+' ×'+v).join('、')+'</small></div></button></div>':''
  return html+'<section class="needs">'+auto+(lock?'<b>首次制作要靠近'+(early?'通水的营造台或潮轮工坊':tierNames[n])+'</b>':'')+shortage+gather+prospect+
   (actions?'<div class="parts">'+actions+'</div>':'')+'</section>'
 }
 function render(){
  const glyphs={hand:'stick',tech:'bench',arms:'spear',suit:'helm',camp:'tent',farm:'hoe',tools:'hammer',wild:'butterfly'}
  const tabs=Object.entries(shelf).map(([k,[label]])=>button(pic(glyphs[k])+label,'craft-'+k,k===tab)).join('')
  const ids=shelf[tab][1]
  selected=selected||ids.find(can)||ids[0]
  const grid=ids.map(id=>{
   const made=can(id),ready=made||sim.assembly(id,table)
   const mark=made?'可制作':ready?'可连做':sim.canLearn(id,table)?'缺材料':'未解锁'
   return '<button data-plan="'+id+'" aria-label="'+name(id)+' · '+mark+'" title="'+name(id)+' · '+mark+
    '" aria-pressed="'+(id===selected)+'" class="recipeSlot'+(ready?' possible':' unavailable')+'">'+pic(id)+
    '<span>'+name(id)+'</span></button>'
  }).join('')
  const tech=tab==='tech',rank=haveTier()
  const summary=tech?'<div class="research"><div>'+benches.slice(1).map((k,i)=>'<span class="'+(rank>i?'lit':'')+'">'+pic(k)+levels[i+1]+'</span>').join('<i>›</i>')+'</div>在对应工位首次制作，学会后可随身做。工位接水时，新图纸会分享给在线队友。</div>':''
  const station=table&&tech?'<small>营造台直边接通水管，也能制作水选槽和育种温室</small>':''
  dialog((rank?tierNames[rank]:'制作')+'　'+occupied(d)+' / '+capacity(d)+' 格',
   '<div class="row craftTabs">'+tabs+'</div><div class="workbench"><div class="blueprints"><div class="recipeGrid">'+grid+
   '</div>'+summary+(tech&&watch?'<div class="row">'+button('兽踪与机芯 · 四季灯塔','researchCore')+'</div>':'')+station+
   '</div><div class="recipeDetail">'+card(selected)+'</div></div>','build')
  for(const k in shelf)on('craft-'+k,()=>{tab=k;selected='';offset=listOffset=0;render()})
  if(tech&&watch)on('researchCore',watch)
  const content=$('content'),list=content.querySelector('.blueprints'),details=content.querySelector('.recipeDetail')
  list.scrollTop=listOffset;details.scrollTop=offset
  for(const b of list.querySelectorAll('[data-plan]'))b.onclick=()=>{
   const id=b.dataset.plan
   if(id===selected&&can(id)){details.querySelector('[data-item]')?.click();return}
   listOffset=list.scrollTop;selected=id;offset=0;render()
  }
  for(const b of content.querySelectorAll('[data-batch]'))b.onclick=()=>{
   const id=b.dataset.batch
   const held=d.inv[id]||0
   if(sim.assembly(id,table,true)){refresh();close();if(d.inv[id]>held)setMode(id,true)}
  }
  for(const b of content.querySelectorAll('[data-item],[data-part]'))b.onclick=()=>{
   const quick=b.dataset.part,id=quick||b.dataset.item
   offset=details.scrollTop;listOffset=list.scrollTop
   const held=d.inv[id]||0
   if(can(id)&&sim.craft(id,table)){
    refresh()
    if(!(d.inv[id]>held)){close();return}
    if(quick||['board','rope','cut','circuit','paper','star','arrow'].includes(id)){render();return}
    close();setMode(id,true);return
   }
   render()
  }
 }
 render()
}
// Ground piles share the slot art and freshness meters.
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
