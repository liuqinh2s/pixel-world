import {pic} from './icons.js'
import {name,food} from './game.js'
import {life,condition,placeable} from './gear.js'
import {treeSeeds,seedNames} from './seasons.js'
import {plantTips} from './ecology.js'

const $=id=>document.getElementById(id)
export function hint(id,data){
 const info={
  seed:'点菜圃试种，或给捕鸟陷阱放饵',bird:'放入鸟笼',manure:'点菜圃施肥，也能灭火',ice:'灭火或制作灭火器',stick:'做工具、火把或添柴',flint:'石器的刃口',rush:'精炼成莎草纸',gold:'制作工作台与电子元件',gear:'制作灭火器',comb:'制作蜂箱',veil:'点自己戴上',razor:'点熟睡的牦牛剪毛',
  net:'点蝴蝶、蜜蜂或萤火虫',butterfly:'点草甸或林地种花',bee:'四只野蜂可入住蜂箱',lantern:'再点收起，节省灯光',firefly:'可做提灯',
  apiary:'摆在花和菜圃旁',fruit:'点自己吃，喂兔或点猪人房',silk:'织捕虫网、陷阱或蜂帽',wool:'与尾羽做披肩',feather:'与牛绒做披肩',
  shell:'做鱼饵，也可拿去鱼人房换鱼',salve:'点自己敷药',lining:'点自己披上',lure:'点自己装饵',
  wood:'点石灶添柴 105 秒',charcoal:'点石灶添柴 150 秒',stone:'制作工具和建筑',fiber:'可制作，点石灶添柴 22 秒',
  axe:'点树砍伐',pick:'点岩石开采',shovel:'铲地皮，再铲挖沟',cube:'点坑或水沟回填',
  rod:'点水面下竿',can:'水 '+data.p.water+'/3 · 点水面装水，点地浇水',umbrella:'再点收伞',
  bench:'点空地摆放',torch:data.p.torch>0?'点树或草引火':'点自己照明，点树或草引火',bridge:'点岸边水面铺桥',boat:'点岸边水面下水',
  study:'点地面、植物或水面观察',aimLight:'点灯要照亮的那一侧'
 }
 if(info[id])return info[id]
 if(food[id])return '点自己吃掉'+(['veg','fruit'].includes(id)?'，点兔子投喂':'')
 if(treeSeeds[id])return '剩 '+data.inv[id]+' 颗 · 点地或拖动连种'
 if(seedNames[id])return '点空菜圃播种'
 if(id.startsWith('sod'))return '点裸土铺地'
 return plantTips[id]||(placeable.includes(id)?'点空地摆放':'')
}
// Slots are persistent. Swapping changes position only, never item identity.
// A lit torch is held, but is no longer part of the consumable stack.
export const available=(d,id)=>!!d.inv[id]||id==='torch'&&d.p?.torch>0
export function organize(d){
 const seen=new Set(),a=d.slots
 for(let i=0;i<a.length;i++){
  const id=a[i]
  if(!available(d,id)||seen.has(id))a[i]=''
  else seen.add(id)
 }
 for(const id of new Set([...Object.keys(d.inv),'torch']))if(available(d,id)&&!seen.has(id)){
  const i=a.indexOf('')
  a[i<0?a.length:i]=id
 }
 while(a.length&&!a.at(-1))a.pop()
}
// Measure along the fixed edge, then inward. The first lane is always the
// shortcut belt, including after rotation. Extra lanes never move that belt.
export function packLayout(width,height,landscape=width>height){
 const header=36,along=landscape?height-header:width
 const cell=Math.min(along<460?34:36,Math.floor(along/5))
 const slots=Math.max(3,Math.min(10,Math.floor(along/cell)-2))
 const inward=landscape?width/2-28:height/2-44
 const lanes=Math.max(1,Math.min(4,Math.floor(inward/cell)-1))
 return {cell,slots,lanes,header,landscape,stacked:width<376}
}
export function backpack({state,coords,size,select,refresh,discard,build,save,sound=()=>{}}){
 const nav=$('dock'),belt=$('belt'),pockets=$('pockets'),ghost=$('dragItem')
 let count=5,lanes=2,cursor=0,drag,signature=''
 $('make').innerHTML=pic('make')
 $('bag').innerHTML=pic('bag')+'<i></i>'
 function toggle(open=pockets.hidden){
  cancel()
  if(open===pockets.hidden)sound(open?'openBag':'closeBag')
  pockets.hidden=!open
  cursor=0
  if(open)showSelected(state().mode)
  $('bag').setAttribute('aria-expanded',open)
  $('bag').setAttribute('aria-label',open?'收起背包':'展开背包')
  $('bag').title=open?'收起背包 I':'展开背包 I'
  nav.classList.toggle('open',open);refresh()
 }
 $('make').onclick=()=>{toggle(false);build()}
 $('bag').onclick=()=>toggle()
 $('pageBack').onclick=()=>{cursor--;sound('page');refresh()}
 $('pageNext').onclick=()=>{cursor++;sound('page');refresh()}
 function layout(){
  const [w,h]=size()
  const foot=$('foot'),s=getComputedStyle(foot)
  const plan=packLayout(w-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),
   h-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom),w>h)
  count=plan.slots;lanes=plan.lanes
  $('top').classList.toggle('stacked',plan.stacked)
  foot.classList.toggle('landscape',plan.landscape)
  foot.style.setProperty('--cell',plan.cell+'px')
  foot.style.setProperty('--header',plan.header+'px')
  cursor=0;signature=''
  if(!pockets.hidden)showSelected(state().mode)
 }
 function showSelected(id){
  const {data:d}=state();organize(d)
  const i=d.slots.indexOf(id)
  if(i>=count)cursor=Math.floor((i-count)/(count*lanes))
 }
 function render(){
  if(drag)return
  const {data:d,mode}=state();organize(d)
  const slots=d.slots,cap=count*lanes,pages=Math.max(1,Math.ceil((slots.length-count)/cap))
  cursor=Math.max(0,Math.min(cursor,pages-1))
  const ratio=id=>life(id)?Math.max(1,Math.ceil(100*condition(d,id)/life(id))):0
  const key=JSON.stringify([mode,count,lanes,pockets.hidden,cursor,d.p?.torch>0,slots.map(k=>[k,d.inv[k],ratio(k)])])
  if(key===signature)return
  signature=key
  const cell=i=>{
   const id=slots[i],sel=!!id&&mode===id
   const pct=ratio(id),n=d.inv[id]||0
   const tag=id?name(id)+(id==='torch'&&d.p?.torch>0?' · 燃烧中':'')+(n>1?' ×'+n:'')+(pct?' · 耐久 '+pct+'%':''):'空格'
   return '<button data-pos="'+i+'" id="pocket'+i+'" aria-label="'+tag+'" title="'+tag+'" aria-pressed="'+sel+'" class="pocket'+(sel?' chosen':'')+'">'+
    (id?pic(id)+(n>1?'<b>'+n+'</b>':'')+(pct?'<i><em style="width:'+pct+'%;background:'+(pct<20?'#ff6947':pct<50?'#ffb347':'#96dc87')+'"></em></i>':''):'')+'</button>'
  }
  const lane=base=>Array.from({length:count},(_,i)=>cell(base+i)).join('')
  belt.innerHTML=lane(0)
  $('bag').classList.toggle('more',slots.slice(count).some(Boolean))
  $('bag').classList.toggle('hasSelection',slots.indexOf(mode)>=count)
  if(!pockets.hidden){
   const first=count+cursor*cap
   const visible=pages>1?lanes:Math.min(lanes,Math.max(2,Math.ceil((slots.length-first)/count)))
   pockets.innerHTML=Array.from({length:visible},(_,i)=>'<div class="lane">'+lane(first+i*count)+'</div>').join('')
   $('bagTools').hidden=pages<=1
   $('bagPage').textContent=pages>1?(cursor+1)+' / '+pages:''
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
   sound('shift');save();refresh()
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
 return {toggle,layout,showSelected,render,use,cancel,get open(){return !pockets.hidden},get count(){return count}}
}
