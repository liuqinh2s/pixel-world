import {BOX,baseSize,capacity,occupied,stackAt,organize,chestGrid,storageTag,limit} from './packs.js'
import {freshness,freshnessBar,remaining,datesFor} from './pantry.js'
import {name} from './game.js'
import {life} from './gear.js'
import {armor} from './arsenal.js'
import {treeSeeds} from './seasons.js'
import {pic} from './icons.js'

const $=id=>document.getElementById(id)
const earth=id=>id&&(treeSeeds[id]||id.startsWith('sod')||id==='cube')
const slotOf=b=>Number(b.dataset.cell)
const atPoint=(x,y)=>document.elementFromPoint(x,y)?.closest('[data-cell]')

export function storage({sim,o,dialog,button,on,coords,close,refresh}){
 const d=sim.data,cold=o.t==='cellar',legacy=o===d.p.savedCargo
 const ghost=$('dragItem'),root=$('content')
 let single=false,pick=false,chosen=null,drag,signature,box,bag,view,holds,note,qty,raf
 const row=i=>i>=BOX?box[i-BOX]:bag[i]
 const label=i=>i>=BOX?(o.t==='lodge'?'储物柜':name(o.t)):'背包'
 const stamp=()=>legacy?JSON.stringify([o,d.inv]):storageTag(d,o)
 const hint=()=>legacy?'点物品取回':pick?'先选物品，再点目标格。再点原格取消。':'点按存取 · 拖动换格 · 长按拆分'
 function tile(r,i){
  const {id,n,unit}=r||{},inBag=i<BOX,ext=inBag&&i>=baseSize
  const attr='data-cell="'+i+'" data-dir="'+Number(inBag)+'" data-index="'+(inBag?i:i-BOX)+'"'
  const scope=(ext?'背包扩展':inBag?'背包':legacy?'寄存':(o.t==='lodge'?'储物柜':name(o.t)))+' 第 '+((inBag?i:i-BOX)+1)+' 格'
  const cls='bin'+(ext?' extended':'')
  if(!id||!n)return '<button class="'+cls+' vacant" '+attr+' aria-label="'+scope+' 空格"></button>'
  const expires=inBag?r.expires:datesFor(d,r,cold)?.[0]
  const f=freshness(d,id,expires,!inBag&&cold)
  const wear=unit&&life(id)&&!armor[id]?.space&&id!=='bench'?Math.ceil(unit.left/life(id)*100):0
  const title=[name(id)+' ×'+n,f?.label,remaining(d,id,expires),wear?'耐久 '+wear+'%':'',
    id==='can'?'水 '+(inBag&&!r.index?d.p.water:unit?.water||0)+'/3':''].filter(Boolean).join(' · ')
  return '<button class="'+cls+'" '+attr+' data-info="'+title+'" aria-label="'+scope+' '+title+'">'+pic(id)+freshnessBar(f)+
   (n>1?'<b>'+n+'</b>':'')+(wear?'<i class="dur"><em style="width:'+wear+'%"></em></i>':'')+'</button>'
 }
 function group(rows,bagSide){
  const id=bagSide?'bag':legacy?'bag':o.t,txt=bagSide?'背包':legacy?'寄存物品':id==='lodge'?'储物柜':name(id)
  const amount=bagSide?occupied(d):rows.filter(Boolean).length
  return '<section class="hold '+(bagSide?'personal':cold?'chilled':'shared')+'"><h3>'+pic(id)+txt+
   '<b>'+amount+' / '+rows.length+'</b>'+(legacy?'':!bagSide&&!amount&&id!=='lodge'?'<small>石锤拆除</small>':button('整理',bagSide?'sortBag':'sortBox'))+'</h3>'+
   '<div class="crates" style="--cols:'+(bagSide&&rows.length>20?7:rows.length===12?4:5)+'">'+
   rows.map((r,i)=>tile(r,(bagSide?0:BOX)+i)).join('')+'</div></section>'
 }
 function render(message='',scroll=holds?.scrollTop||0){
  clearDrag()
  chosen=null;qty=0
  organize(d)
  box=legacy?o:chestGrid(o)
  bag=Array.from({length:capacity(d)},(_,i)=>stackAt(d,i))
  const count=box.filter(Boolean).length
  if(legacy&&!count){close();return}
  const types=new Set(box.filter(r=>r&&limit(r.id)>1).map(r=>r.id))
  const bulk=!legacy&&bag.some(a=>earth(a.id))
  const actions=(legacy?'':button('存入同类','match',true))+button('全部取出','empty',legacy)+
   button(single?'每次一件':'每次整叠','split',single)+(legacy?'':button('点选移位','pickCell',pick))+
   (bulk?button('存地皮树种','stowSeeds'):'')
  const title=legacy?'原存档寄存物品':'收纳'+(cold?'　冰窖保鲜 ×4':'')
  const html='<div class="storeView'+(legacy?' legacy':'')+(box.length===20?' fourRows':'')+(bag.length>20?' expandedBag':'')+'">'+
   '<div class="holds">'+group(box,false)+(legacy?'':group(bag,true))+'</div>'+
   '<div class="boxNote" role="status"></div><div class="storeTools">'+actions+'</div></div>'
  if(!view)dialog(title,html,'storage')
  else root.innerHTML=html
  view=root.querySelector('.storeView');holds=view.querySelector('.holds');note=view.querySelector('.boxNote')
  holds.scrollTop=scroll
  note.textContent=message||hint()
  signature=stamp()
  $('empty').disabled=!count
  on('split',()=>{single=!single;render(single?'点按或拖动每次一件':'点按或拖动每次整叠')})
  if(legacy){
   on('empty',()=>{for(let i=o.length-1;i>=0;i--)sim.transfer(o,false,i);refresh();render('余下物品仍在寄存处')})
   for(const b of holds.querySelectorAll('[data-cell]'))b.onclick=()=>{
    const ok=sim.transfer(o,false,+b.dataset.index,single?1:Infinity)
    refresh();render(ok?'已取回 '+ok+' 件':'背包已满')
   }
   return
  }
  $('match').disabled=!bag.some(r=>r.n&&types.has(r.id))
  $('match').title='优先补满已有堆叠，有空格再放同类物品'
  $('sortBag').setAttribute('aria-label','整理背包')
  if($('sortBox')){
   $('sortBox').setAttribute('aria-label',o.t==='lodge'?'整理储物柜':'整理'+name(o.t))
   $('sortBox').disabled=!count
  }
  $('sortBag').disabled=!bag.some(r=>r.n)
  $('pickCell').setAttribute('aria-pressed',pick)
  on('match',()=>apply('match'))
  on('empty',()=>apply('all'))
  on('sortBag',()=>apply('bag'))
  if(count)on('sortBox',()=>apply('box'))
  on('pickCell',()=>{pick=!pick;render()})
  if(bulk)on('stowSeeds',()=>apply('earth'))
  holds.oncontextmenu=e=>e.preventDefault()
  holds.onpointerdown=start
  holds.onpointermove=move
  holds.onpointerup=end
  holds.onlostpointercapture=holds.onpointercancel=e=>{if(drag?.pid===e.pointerId)clearDrag()}
  holds.onpointerover=e=>{
   const b=e.target.closest('[data-cell]')
   if(!drag&&chosen===null&&b&&e.pointerType==='mouse')note.textContent=b.dataset.info||hint()
  }
  holds.onfocusin=e=>{if(!drag&&chosen===null&&e.target.dataset.info)note.textContent=e.target.dataset.info}
  holds.onclick=e=>{
   const b=e.target.closest('[data-cell]')
   if(b&&e.detail===0)tap(slotOf(b),e.shiftKey)
  }
 }
 function apply(op,i=-1,j=-1,amount=0){
  if(signature!==stamp())return render('物品已变化，请重新选择')
  const r=row(i),b=row(j)
  const n=sim.arrange(o,op,i,j,amount)
  refresh()
  const dest=j>=0?label(j):i>=BOX?'背包':name(o.t)
  let text
  if(!n)text=op==='move'?'无法放入，物品留在原格':(op==='all'||op==='quick'&&i>=BOX?'背包':name(o.t))+'没有可用空间'
  else if(op==='bag'||op==='box')text='已整理'+(op==='bag'?'背包':name(o.t))
  else if(op==='all')text='已取出 '+n+' 件'+(o.contents.length?' · 余下的留在原格':'')
  else if(op==='earth'||op==='match')text='已存入 '+n+' 件'+(op==='match'?'同类物品':'')
  else if(b?.n&&(b.id!==r.id||r.unit))text='已交换 '+name(r.id)+' 和 '+name(b.id)
  else text=name(r.id)+' ×'+n+'　'+(i>=BOX&&j<0?'已取出':i<BOX&&j<0?'已存入':'移至'+dest)+
   (r.n>n?' · 原格余 '+(r.n-n):'')
  render(text)
 }
 function choose(i,split=false){
  const r=row(i)
  if(!r?.n)return
  chosen=i;qty=single?1:0
  holds.querySelector('[data-cell="'+i+'"]').classList.add('selected')
  note.textContent=name(r.id)+' ×'+r.n+'　点目标格移动，再点原格取消'
  if(!split||r.n<2)return
  const tools=view.querySelector('.storeTools')
  tools.classList.add('amount')
  tools.innerHTML=button('一件','one')+button('一半','half')+
   '<input type="range" id="amount" min="1" max="'+r.n+'" aria-label="拆分数量">'+button(i>=BOX?'取出':'存入','movePart',true)+button('取消','cancelQty')
  const update=n=>{
   qty=n;$('amount').value=n
   note.textContent=name(r.id)+'　'+qty+' / '+r.n+'　可点目标格放入'
  }
  on('one',()=>update(1));on('half',()=>update(Math.ceil(r.n/2)))
  $('amount').oninput=e=>update(+e.target.value)
  on('movePart',()=>apply('quick',i,-1,qty));on('cancelQty',()=>render())
  update(Math.ceil(r.n/2))
 }
 function tap(i,shift=false){
  if(shift&&row(i)?.n)return apply('quick',i)
  if(chosen!==null)return chosen===i?render():apply('move',chosen,i,qty)
  if(!row(i)?.n)return
  if(pick)return choose(i)
  apply('quick',i,-1,single?1:0)
 }
 function start(e){
  if(drag||e.isPrimary===false||e.button===1)return
  const b=e.target.closest('[data-cell]')
  if(!b)return
  e.preventDefault()
  const i=slotOf(b),r=row(i)
  const [x,y]=coords(e.clientX,e.clientY)
  holds.setPointerCapture(e.pointerId)
  drag={pid:e.pointerId,i,x,y,b,top:holds.scrollTop,amount:chosen===i?qty:single?1:0,shift:e.shiftKey}
  if(r?.n){
   if(e.button===2)drag.long=true
   else drag.timer=setTimeout(()=>{if(drag){drag.long=true;b.classList.add('ready');note.textContent=r.n>1?'松开拆分 · 拖动换格':b.dataset.info}},340)
  }
 }
 function preview(){
  const a=drag
  if(!a?.active)return
  const b=atPoint(a.u,a.v),r=row(a.i)
  a.over?.classList.remove('over','invalid')
  a.over=b
  const j=b?slotOf(b):-1,other=row(j),n=a.amount||r.n
  const swap=other?.n&&(other.id!==r.id||r.unit)
  const ok=j>=0&&j!==a.i&&(swap?n===r.n:!other?.n||other.n<limit(r.id))
  if(b&&j!==a.i)b.classList.add(ok?'over':'invalid')
  ghost.lastElementChild.textContent='×'+n+' '+(!ok?'取消':swap?'交换':other?.n?'合并':'放入')
  note.textContent=ok?name(r.id)+'　'+label(j)+(other?.n?' · '+name(other.id)+' ×'+other.n:' · 空格'):hint()
  if(a.speed){
   const prev=holds.scrollTop
   holds.scrollTop+=a.speed
   if(holds.scrollTop!==prev)raf=requestAnimationFrame(preview)
  }
 }
 function move(e){
  const a=drag
  if(!a||e.pointerId!==a.pid)return
  const [x,y]=coords(e.clientX,e.clientY),dx=x-a.x,dy=y-a.y
  if(!a.active&&!a.scroll){
   if(Math.hypot(dx,dy)<7)return
   clearTimeout(a.timer)
   const canScroll=holds.scrollHeight>holds.clientHeight+2
   if(!row(a.i)?.n||!a.long&&e.pointerType==='touch'&&canScroll&&Math.abs(dy)>Math.abs(dx)*1.1)a.scroll=true
   else{
    a.active=true;a.b.classList.add('grabbed')
    ghost.innerHTML=pic(row(a.i).id)+'<b></b>';ghost.hidden=false
   }
  }
  if(a.scroll){holds.scrollTop=a.top-dy;return}
  a.u=e.clientX;a.v=e.clientY
  ghost.style.left=Math.max(40,Math.min($('game').clientWidth-40,x))+'px'
  ghost.style.top=(y<84?y+84:y-9)+'px'
  const rect=holds.getBoundingClientRect()
  const top=coords(rect.right,rect.top)[1]
  a.speed=y<top+20?-6:y>top+holds.clientHeight-20?6:0
  cancelAnimationFrame(raf);preview()
 }
 function end(e){
  const a=drag
  if(!a||a.pid!==e.pointerId)return
  const b=atPoint(e.clientX,e.clientY)
  clearDrag()
  if(!b||a.scroll){if(chosen===null)note.textContent=hint();return}
  const j=slotOf(b)
  if(a.active){
   if(a.i!==j)return apply('move',a.i,j,a.amount)
   note.textContent=hint()
  }else if(a.i===j){
   if(a.long&&chosen===null)choose(j,true)
   else tap(j,a.shift)
  }
 }
 function clearDrag(){
  if(!drag)return
  const a=drag;drag=null
  clearTimeout(a.timer);cancelAnimationFrame(raf)
  a.b.classList.remove('grabbed','ready');a.over?.classList.remove('over','invalid')
  ghost.hidden=true
  if(holds.hasPointerCapture?.(a.pid))holds.releasePointerCapture(a.pid)
 }
 function cancel(){
  clearDrag()
  if(chosen!==null&&view.isConnected)render()
 }
 render()
 return {o,cancel,check(){if(signature!==stamp())render('库存已更新')}}
}
