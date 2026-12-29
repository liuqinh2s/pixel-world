import {pic} from './icons.js'
import {name,food} from './game.js'
import {life,condition,placeable} from './gear.js'
import {treeSeeds,seedNames} from './seasons.js'
import {plantTips} from './ecology.js'

const $=id=>document.getElementById(id)
export function hint(id,data){
 const info={
  wood:'点石灶添柴',stone:'制作工具和建筑',fiber:'制作工具和建筑',
  axe:'点树砍伐',pick:'点岩石开采',shovel:'铲地皮，再铲挖沟',cube:'点坑或水沟回填',
  rod:'点水面下竿',can:'水 '+data.p.water+'/3 · 点水面装水，点地浇水',umbrella:'再点收伞',
  bench:'点空地摆放',torch:data.p.torch>0?'正在燃烧':'点自己点燃',bridge:'点岸边水面铺桥',boat:'点岸边水面下水',
  study:'点地面、植物或水面观察',aimLight:'点灯要照亮的那一侧'
 }
 if(info[id])return info[id]
 if(food[id])return '点自己吃掉'+(['veg','fruit'].includes(id)?'，点兔子投喂':'')
 if(treeSeeds[id])return '点空地种下'+name(treeSeeds[id])
 if(seedNames[id])return '点空菜圃播种'
 if(id.startsWith('sod'))return '点裸土铺地'
 return plantTips[id]||(placeable.includes(id)?'点空地摆放':'')
}
// Slots are persistent. Swapping changes position only, never item identity.
export function organize(d){
 const seen=new Set(),a=d.slots
 for(let i=0;i<a.length;i++){
  const id=a[i]
  if(!d.inv[id]||seen.has(id))a[i]=''
  else seen.add(id)
 }
 for(const id of Object.keys(d.inv))if(d.inv[id]>0&&!seen.has(id)){
  const i=a.indexOf('')
  a[i<0?a.length:i]=id
 }
 while(a.length&&!a.at(-1))a.pop()
}
export function backpack({state,coords,size,select,refresh,discard,build,save}){
 const nav=$('dock'),extra=$('satchel'),belt=$('belt'),pockets=$('pockets'),ghost=$('dragItem')
 let columns=5,rows=2,cursor=0,drag,signature=''
 $('make').innerHTML=pic('make')+'<span>制作</span>'
 $('bag').innerHTML=pic('bag')+'<span>背包</span><i></i>'
 function toggle(open=extra.hidden){
  extra.hidden=!open
  if(!open)cursor=0
  $('bag').setAttribute('aria-expanded',open)
  $('bag').setAttribute('aria-label',open?'收起背包':'展开背包')
  $('bag').querySelector('span').textContent=open?'收起':'背包'
  nav.classList.toggle('open',open);refresh()
 }
 $('make').onclick=()=>{toggle(false);build()}
 $('bag').onclick=()=>toggle()
 $('pageBack').onclick=()=>{cursor--;refresh()}
 $('pageNext').onclick=()=>{cursor++;refresh()}
 function layout(){
  const [w,h]=size()
  columns=Math.max(4,Math.min(12,Math.floor((w-26)/(w<395?45:w<600?49:h<480?48:59))-2))
  rows=Math.max(1,Math.min(4,Math.floor((h-238)/55)))
  const insets=getComputedStyle($('top'))
  const safe=Math.max(8,parseFloat(insets.left),parseFloat(insets.right))
  columns=Math.max(3,Math.min(columns,Math.floor((w-2*safe-32)/44)-2))
  const cell=Math.floor(Math.min(h<480?49:w<600?51:60,(w-2*safe-32)/(columns+2)))
  $('foot').style.setProperty('--cell',cell+'px')
  $('foot').style.setProperty('--cols',columns)
  cursor=0;signature=''
 }
 function showSelected(id){
  const {data:d}=state();organize(d)
  const i=d.slots.indexOf(id)
  if(i>=columns)cursor=Math.floor((i-columns)/(columns*rows))
 }
 function render(){
  if(drag)return
  const {data:d,mode}=state();organize(d)
  const slots=d.slots,cap=columns*rows,pages=Math.max(1,Math.ceil((slots.length-columns)/cap))
  cursor=Math.max(0,Math.min(cursor,pages-1))
  const ratio=id=>life(id)?Math.max(1,Math.ceil(100*condition(d,id)/life(id))):0
  const key=JSON.stringify([mode,columns,rows,extra.hidden,cursor,slots.map(k=>[k,d.inv[k],ratio(k)])])
  if(key===signature)return
  signature=key
  const cell=i=>{
   const id=slots[i],sel=!!id&&mode===id
   const pct=ratio(id),n=d.inv[id]||0
   const tag=id?name(id)+(n>1?' ×'+n:'')+(pct?' · 耐久 '+pct+'%':''):'空格'
   return '<button data-pos="'+i+'" id="pocket'+i+'" aria-label="'+tag+'" title="'+tag+'" aria-pressed="'+sel+'" class="pocket'+(sel?' chosen':'')+'">'+
    (id?pic(id)+(n>1?'<b>'+n+'</b>':'')+(pct?'<i><em style="width:'+pct+'%;background:'+(pct<20?'#ff6947':pct<50?'#ffb347':'#96dc87')+'"></em></i>':''):'')+'</button>'
  }
  belt.innerHTML=Array.from({length:columns},(_,i)=>cell(i)).join('')
  $('bag').classList.toggle('more',!!slots.slice(columns).find(Boolean))
  $('bag').classList.toggle('hasSelection',slots.indexOf(mode)>=columns)
  if(!extra.hidden){
   const used=Math.ceil((slots.length-columns-cursor*cap)/columns)
   const count=columns*Math.min(rows,Math.max(1,used))
   pockets.innerHTML=Array.from({length:count},(_,i)=>cell(columns+cursor*cap+i)).join('')
   $('bagPage').textContent=pages>1?(cursor+1)+' / '+pages:''
   $('pageBack').hidden=$('pageNext').hidden=pages<=1
   $('pageBack').disabled=cursor===0;$('pageNext').disabled=cursor+1>=pages
  }else pockets.textContent=''
 }
 function use(i){
  const {data:d,mode}=state(),id=d.slots[i]
  if(!id&&mode==='hand'){toggle(false);return}
  toggle(false);select(!id||id===mode?'hand':id)
 }
 function cancel(){
  if(!drag)return
  drag.button.classList.remove('grabbed')
  drag.over?.classList.remove('over')
  drag=null;ghost.hidden=true;signature='';refresh()
 }
 function down(e){
  const button=e.target.closest('[data-pos]')
  if(!button||e.button!==0||drag)return
  e.preventDefault()
  const i=+button.dataset.pos,id=state().data.slots[i]
  drag={id,i,button,px:e.clientX,py:e.clientY,pid:e.pointerId}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 const under=e=>document.elementFromPoint(e.clientX,e.clientY)
 function move(e){
  if(!drag||drag.pid!==e.pointerId||!drag.id)return
  if(!drag.active&&Math.hypot(e.clientX-drag.px,e.clientY-drag.py)<8)return
  if(!drag.active){
   drag.active=true;drag.button.classList.add('grabbed')
   ghost.innerHTML=pic(drag.id)+'<b></b>';ghost.hidden=false
  }
  const [x,y]=coords(e.clientX,e.clientY)
  ghost.style.left=x+'px';ghost.style.top=y+'px'
  const el=under(e),target=el?.closest('[data-pos]')
  drag.over?.classList.remove('over');target?.classList.add('over');drag.over=target
  ghost.lastElementChild.textContent=target?'换格':el?.id==='world'?'扔下 1 件':'取消'
 }
 function up(e){
  if(!drag||drag.pid!==e.pointerId)return
  const {id,i,active}=drag,t=under(e),b=t?.closest('[data-pos]')
  cancel()
  if(!active){if(b&&+b.dataset.pos===i)use(i);return}
  const {data:d}=state()
  if(id!==d.slots[i])return
  if(b){
   const j=+b.dataset.pos
   if(i===j)return
   while(d.slots.length<=j)d.slots.push('')
   ;[d.slots[i],d.slots[j]]=[d.slots[j],d.slots[i]]
   save();refresh()
  }else if(t?.id==='world'){
   const ok=discard(id,e)
   if(ok)toggle(false)
  }
 }
 for(const el of [pockets,belt]){
  el.onpointerdown=down;el.onpointermove=move;el.onpointerup=up
  el.onpointercancel=el.onlostpointercapture=cancel
  el.onclick=e=>{const b=e.target.closest('[data-pos]');if(b&&e.detail===0)use(+b.dataset.pos)}
  el.oncontextmenu=e=>e.preventDefault()
 }
 return {toggle,layout,showSelected,render,use,cancel,get open(){return !extra.hidden},get columns(){return columns}}
}
