import {remaining,freshness,freshnessBar} from './pantry.js'
import {organize,stackAt,capacity,occupied,baseSize} from './packs.js'
import {weapons,armor} from './arsenal.js'
import {pic} from './icons.js'
import {name,food,recipes} from './game.js'
import {life,condition,placeable,putAwayTorch} from './gear.js'
import {treeSeeds,seedNames} from './seasons.js'
import {plantTips} from './ecology.js'

const $=id=>document.getElementById(id)
export function hint(id,data){
 if(weapons[id]&&id!=='hand'&&!['axe','pick','shovel'].includes(id)){
  const [power,, ,ammo]=weapons[id]
  return '攻击 '+power+(ammo?' · '+(ammo==='mind'?'精神 −3':name(ammo)+' ×'+(data.inv[ammo]||0)):'')+' · 点目标或按 F'
 }
 const raw=data.log?.dens?.raw
 if(data.time>=630&&raw?.id===id&&raw.n>=2)return remaining(data,id)+' · 已吃腻 · 饱食只加 '+Math.floor(food[id][0]/3)+'，换种食物即可恢复'
 const info={
  lodge:'点地选址 · 横三格、纵两格，门前留一格',poultice:'点自己包扎 · 生命 +24',flask:'点自己饮用 · 生命 +70',rack:'点空地摆放 · 用石锤拆除',
  seed:'点空田试种，或到水选槽筛种',bird:'拿到风籽网或水选槽旁放飞',manure:'点菜圃施肥，也能灭火',ice:'灭火或制作水雾塔',stick:'做工具、火把或添柴',flint:'石器的刃口',rush:'压滤纸，或拿两根去码头收鱼',gold:'制作营造台与控水芯',gear:'用在收种机或水雾塔',comb:'可作燃料 · 石灶添柴 30 秒',veil:'点自己戴上',razor:'白天走近鹿群，点地上落绒',
  net:'持网遮住随身灯火 · 点击飞虫捕捉',butterfly:'点生长中的庄稼放飞授粉',bee:'搭配花瓣制作蜂箱',lantern:'再点收起，节省灯光',firefly:'可做提灯',
  apiary:'摆在花和菜圃旁',fruit:'点自己吃，喂兔或制作浆果苗',silk:'制作钓竿或蜂帽',wool:'与潮羽做披肩',feather:'与鹿绒做披肩',
  shell:'做鱼饵或建育种温室',salve:'点自己敷药',lining:'点自己披上',lure:'点自己装饵',
  wood:'点石灶添柴 105 秒，或拿两根去锯坊锯板',charcoal:'点石灶添柴 150 秒',stone:'点引水沟淘金 · 消耗 2 碎石',fiber:'可制作，点石灶添柴 22 秒',
  hoe:'点地或拖动开垦 · 石镐还原空田',pump:'紧贴湖岸或活水沟放置',pipe:'沿直边拖动铺管，连接水泵和洒水器',
  sprayer:'接入管网 · 浇灌 3×3 格',rotor:'接入管网 · 浇灌 5×5 格',reaper:'紧挨箱子放置 · 5×5 格收割复种',
  hammer:'点建筑或栈桥拆除 · 只掉部分材料',axe:'点树砍伐，或攻击巢穴',pick:'点岩石开采',shovel:'铲地皮，再铲挖沟',cube:'点坑或水沟回填',
  rod:'点水面下竿',can:'水 '+data.p.water+'/3 · 点水面装水，点地浇水',umbrella:'再点收伞',
  bench:'靠近制作 · 接水可分享新图纸',torch:data.p.torch>0?'再点收起 · 点树或草引火':'拿起照明，收起保留时长',bridge:'点岸边水面铺桥',boat:'点岸边水面下水',
  study:'点地面、植物或水面观察',aimLight:'点灯要照亮的那一侧'
 }
 if(info[id])return (remaining(data,id)?remaining(data,id)+' · ':'')+info[id]
 if(id==='meat')return remaining(data,id)+' · ' + '点火堆烤熟 · 生吃损失生命和精神'
 if(id==='darkMeat')return remaining(data,id)+' · ' + '用来合成蓝萤晶 · 生吃损失生命和精神'
 if(food[id])return (remaining(data,id)?remaining(data,id)+' · ':'')+'点自己吃掉'+(['veg','fruit'].includes(id)?'，点兔子投喂':'')
 if(treeSeeds[id])return '剩 '+data.inv[id]+' 颗 · 点地或拖动连种'
 if(seedNames[id])return '点空田播种 · 拖动连种'
 if(id.startsWith('sod'))return '点裸土铺地'
 if(plantTips[id])return plantTips[id]
 if(placeable.includes(id))return '点空地摆放'
 const uses=Object.keys(recipes).filter(k=>recipes[k].cost[id])
 return uses.length?'可做'+uses.slice(0,3).map(name).join('、')+(uses.length>3?'等':''):''
}
// Slots are persistent. Swapping changes position only, never item identity.
// Rescue light may be active without a packed torch.
export const available=(d,id)=>!!d.inv[id]
export {organize}
export function promote(d,i){
 const {id,index,unit}=stackAt(d,i)
 if(!unit||!index)return false
 if(id==='torch')putAwayTorch(d)
 if(id==='can')d.kit.can[0].water=d.p.water
 d.kit[id].unshift(...d.kit[id].splice(index,1))
 if(id==='can')d.p.water=unit.water||0
 return true
}
// Measure along the fixed edge, then inward. The first lane is always the
// shortcut belt, including after rotation. Extra lanes never move that belt.
export function packLayout(width,height,landscape=width>height){
 const header=36,along=landscape?height-header:width
 const cell=Math.min(along<460?34:36,Math.floor(along/5))
 const slots=Math.max(3,Math.min(10,Math.floor(along/cell)-2))
 const inward=landscape?width/2-28:height/2-44
 const lanes=Math.max(1,Math.min(4,Math.floor(inward/cell)-1))
 return {cell,slots,lanes,header,landscape,stacked:width<422}
}
export function backpack({state,coords,size,select,refresh,discard,build,arrange,save,sound=()=>{}}){
 const nav=$('dock'),belt=$('belt'),pockets=$('pockets'),ghost=$('dragItem')
 let count=5,lanes=2,cursor=0,drag,signature=''
 $('make').innerHTML=pic('make')
 $('bag').innerHTML=pic('bag')+'<i></i>'
 function toggle(open=pockets.hidden){
  cancel()
  if(open===pockets.hidden)sound(open?'openBag':'closeBag')
  pockets.hidden=!open
  cursor=0
  if(open){showSelected(state().mode);if(state().data.p?.worn)save()}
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
  const slots=d.slots,total=d.p?capacity(d):Math.max(count,slots.length),cap=count*lanes,pages=Math.max(1,Math.ceil((total-count)/cap))
  cursor=Math.max(0,Math.min(cursor,pages-1))
  const ratio=id=>life(id)?Math.max(1,Math.ceil(100*condition(d,id)/life(id))):0
  const key=JSON.stringify([mode,Math.floor((d.time||0)/8),count,lanes,pockets.hidden,cursor,total,d.p?.torch>0,d.p?.worn,d.p?.savedCargo?.length,d.p?.stacks,slots.map(k=>[k,d.inv[k],ratio(k),d.kit?.[k]?.map(u=>[Math.ceil(u.left),u.water])])])
  if(key===signature)return
  signature=key
  const cell=i=>{
   if(i>=total)return ''
   const {id,index,n,unit,expires}=stackAt(d,i),sel=!!id&&mode===id&&!index
   const pct=armor[id]?.space||id==='bench'?0:unit?Math.max(1,Math.ceil(unit.left/life(id)*100)):ratio(id)
   const extra=d.p&&i>=baseSize
   const meter=freshness(d,id,expires),fresh=id?remaining(d,id,expires):''
   const tag=(extra?'背包扩展 · ':'')+(id?name(id)+(id==='torch'&&!index&&d.p?.torchHeld?' · 燃烧中':'')+(n>1?' ×'+n:'')+(meter?' · '+meter.label:'')+(fresh?' · '+fresh:'')+(pct?' · 耐久 '+pct+'%':''):'空格')
   return '<button data-pos="'+i+'" id="pocket'+i+'" aria-label="'+tag+'" title="'+tag+'" aria-pressed="'+sel+'" class="pocket'+(extra?' extended':'')+(sel?' chosen':'')+'">'+
    (id?pic(id)+freshnessBar(meter)+(n>1?'<b>'+n+'</b>':'')+(pct?'<i><em style="width:'+pct+'%;background:'+(pct<20?'#ff6947':pct<50?'#ffb347':'#96dc87')+'"></em></i>':''):'')+'</button>'
  }
  const lane=base=>Array.from({length:count},(_,i)=>cell(base+i)).join('')
  belt.innerHTML=lane(0)
  $('bag').classList.toggle('more',slots.slice(count).some(Boolean))
  $('bag').classList.toggle('hasSelection',slots.indexOf(mode)>=count)
  if(!pockets.hidden){
   if(d.p&&$('worn')){
    const worn=d.p.worn||{}
    const label=(slot,title,r,id=r?.id)=>{
     const lifeText=r&&!armor[id]?.space?' · '+Math.ceil(r.left/life(id)*100)+'%':''
     const tag=title+' · '+(id?name(id)+lifeText:'空')
     return '<button data-gear="'+slot+'" aria-label="'+tag+'" title="'+tag+'">'+(id?pic(id==='hand'?'fist':id):'')+'<span>'+title+(lifeText?lifeText:'')+'</span></button>'
    }
    $('worn').innerHTML='<strong>'+occupied(d)+' / '+total+' 格</strong><button data-gear="sort" title="整理背包" aria-label="整理背包">整理</button>'+label('hand','手持',null,mode)+label('body','身体',worn.body)+label('head','头部',worn.head)+(d.p.savedCargo?.length?'<button data-gear="legacy">寄存 '+d.p.savedCargo.length+'</button>':'')
   }
   const first=count+cursor*cap
   const visible=pages>1?lanes:Math.min(lanes,Math.max(1,Math.ceil((total-first)/count)))
   pockets.innerHTML=Array.from({length:visible},(_,i)=>'<div class="lane">'+lane(first+i*count)+'</div>').join('')
   $('bagTools').hidden=pages<=1
   $('bagPage').textContent=pages>1?(cursor+1)+' / '+pages:''
   $('pageBack').disabled=cursor===0;$('pageNext').disabled=cursor+1>=pages
  }else pockets.textContent=''
 }
 function use(i){
  const {data:d,mode}=state(),id=d.slots[i]
  if(!id&&mode==='hand'){toggle(false);return}
  const other=id&&promote(d,i)
  if(other)d.syncSlot?.('promote',i)
  toggle(false);select(!id||id===mode&&!other?'hand':id)
 }
 function cancel(){
  if(!drag)return
  drag.button.classList.remove('grabbed')
  drag.over?.classList.remove('over')
  drag=null;ghost.hidden=true;signature='';refresh()
 }
 const stackToken=(d,i)=>{
  const r=stackAt(d,i)
  return JSON.stringify(['torch','lantern'].includes(r.id)?[r.id,r.index,r.n]:r)
 }
 function down(e){
  const button=e.target.closest('[data-pos]')
  if(!button||e.button!==0||drag||e.isPrimary===false)return
  e.preventDefault()
  const i=+button.dataset.pos,id=state().data.slots[i]
  drag={id,i,row:stackToken(state().data,i),n:stackAt(state().data,i).n,button,px:e.clientX,py:e.clientY,pid:e.pointerId}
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
  ghost.lastElementChild.textContent=target?'×'+drag.n+' 换格':el?.id==='world'&&drag.n?'放下整组 ×'+drag.n:'取消'
 }
 function up(e){
  if(!drag||drag.pid!==e.pointerId)return
  const {id,i,row,active}=drag,t=under(e),b=t?.closest('[data-pos]')
  cancel()
  if(!active){if(b&&+b.dataset.pos===i&&state().data.slots[i]===id)use(i);return}
  const {data:d}=state()
  if(id!==d.slots[i]||stackToken(d,i)!==row)return
  if(b){
   const j=+b.dataset.pos
   if(i===j)return
   if(arrange){
    if(arrange('move',i,j)){signature='';refresh()}
   }else{
    // Standalone shortcut strips without a session hold only item keys.
    while(d.slots.length<=j)d.slots.push('')
    ;[d.slots[i],d.slots[j]]=[d.slots[j],d.slots[i]]
    sound('shift');save();refresh()
   }
  }else if(t?.id==='world'){
   const ok=discard(id,e,i)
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
