import {sets,parts,colors,skins,dyes,hairs,irises,preset,shuffleLook,maxLooks,sameLook,readCloset,readLook} from './looks.js'
import {swatch,fitting} from './fitting.js'

const tabs=['套装','捏脸','发型','换装','染色','收藏'],actions=['站立','走路','挥斧','撑伞','采摘']
const labels={skin:'肤色',jaw:'脸型',eyes:'眼型',iris:'瞳色',cheek:'脸部',hat:'头饰',hair:'发型',hairColor:'发色',shirt:'上衣',bag:'背包',scarf:'领巾',legs:'下装',shoes:'鞋子',glasses:'眼镜'}
const wear=['hat','glasses','shirt','legs','shoes','scarf','bag']
const dyeTypes=['topColor','legColor','hatColor','shoeColor','bagColor','scarfColor','hairColor','iris']
const dyeNames=['上衣','下装','头饰','鞋子','背包','领巾','头发','眼睛']
const palettes={iris:irises,skin:skins.map(s=>s[2]),hairColor:hairs.map(h=>h[3])}
const btn=(key,title,on=false,extra='')=>'<button type="button" data-id="'+key+'" aria-pressed="'+on+'" '+extra+'>'+title+'</button>'
const label=(title,extra='')=>'<div class="wl"><strong>'+title+'</strong>'+extra+'</div>'
const row=(s,cl='')=>'<div class="wr '+cl+'">'+s+'</div>'
const symbol=(key)=>'<i aria-hidden="true" class="wi '+key+'"></i>'
export function wardrobeUI({finish,rotated,reduced}){
 const root=document.getElementById('wardrobe')
 const $=id=>root.querySelector('#'+id)
 root.innerHTML=`<div id="tailor">
 <header><h2>${symbol('hanger')}捏人换装</h2>
 <button data-id="undo" id="undoLook" disabled>撤销</button>
 <button data-id="roll" id="rollLook">${symbol('dice')}随机</button>
 <button data-id="close" id="dismiss" aria-label="取消换装">×</button></header>
 <div id="maker">
  <section id="mirror">
   <div id="stage"><canvas id="model" aria-label="角色试穿，左右拖动转身，按住暂停动作"></canvas>
    <button data-id="left" aria-label="向左转">‹</button><button data-id="right" aria-label="向右转">›</button>
    <span id="viewHint"></span>
   </div>
   <div id="poses"></div>
  </section>
  <section id="catalog"><nav id="lookTabs" aria-label="造型分类"></nav><div id="samples"></div></section>
 </div>
 <footer><div id="statusLook" role="status"></div><button data-id="favorite" id="pinLook">收藏</button><button data-id="save" class="primary" id="keepLook">保存造型</button></footer>
 </div>`
 const samples=$('samples'),model=$('model'),render=fitting(model)
 const others=[...root.parentElement.children].filter(n=>n!==root)
 let current,draft,list,history,tab,action,side,withHair=true,part,dye,frame,prev,focusBefore,slot,tipUntil,drag,clock,replacing=false
 const near=()=>!action&&(tab===1||tab===2||tab===4&&dye>=6)
 const bare=()=>tab===2||tab===4&&dye===6
 const status=text=>{$('statusLook').textContent=text;tipUntil=performance.now()+3000}
 const message=()=>{
  const count=list.filter(Boolean).length
  $('statusLook').textContent=tab===5?'已收藏 '+count+' / '+maxLooks:sameLook(draft,current)?'换装时已暂停':'保存后生效'
  tipUntil=0
 }
 const snip=(v,k,i)=>{
  const next={...v,[k]:i}
  if(k==='hat'&&v.hat!==i&&i)next.hatColor=[0,6,2,6,0,3,1,11][i]
  return next
 }
 const choose=(k,i)=>change(snip(draft,k,i))
 function snapshot(){
  history.push({draft,list:[...list]})
  if(history.length>60)history.shift()
 }
 function change(next){
  if(sameLook(draft,next))return
  snapshot();draft=next;draw()
 }
 function paint(now=performance.now()){
  const look=bare()?{...draft,hat:0}:draft
  render(look,side,action,near(),reduced()&&!action?0:Math.max(0,(drag?.time??now)-clock)*.001)
  prev=now
 }
 function tick(t){
  if(root.hidden)return
  if(t-prev>=1000/24)paint(t)
  if(tipUntil&&t>tipUntil)message()
  frame=requestAnimationFrame(tick)
 }
 function options(k){
  return label(labels[k])+row(parts[k].map((s,i)=>btn('set-'+k+'-'+i,s,draft[k]===i)).join(''),'variants')
 }
 function palette(k){
  const names=colors[k],title=labels[k]||dyeNames[dye]+'颜色'
  const shades=palettes[k]||dyes.map(a=>a[2])
  return label(title,'<em>'+names[draft[k]]+'</em>')+row(shades.map((s,i)=>btn('set-'+k+'-'+i,'<i style="background:#'+s+'"></i>',draft[k]===i,'aria-label="'+title+' · '+names[i]+'" title="'+names[i]+'"')).join(''),'swatches set'+shades.length)
 }
 function cards(rows,kind,active,face=0){
  const str=rows.map(({name,look},i)=>btn(kind+'-'+i,(look?'<canvas aria-hidden="true"></canvas>':'<b>＋</b>')+'<span>'+name+'</span>',active(i),kind==='setlist'?'data-mark="'+'ABCDEF'[i]+'"':'')).join('')
  samples.insertAdjacentHTML('beforeend',row(str,'costumes '+kind))
  const list=samples.lastElementChild.children
  rows.forEach(({look},i)=>{if(look)swatch(list[i].querySelector('canvas'),look,kind==='hair',face)})
 }
 function draw(scroll=false){
  const last=scroll?0:samples.scrollTop,old=document.activeElement?.dataset.id
  $('undoLook').disabled=!history.length
  $('rollLook').disabled=tab===5
  $('pinLook').disabled=!replacing&&list.some(v=>v&&sameLook(draft,v))
  $('pinLook').textContent=replacing?'取消替换':$('pinLook').disabled?'已收藏':'收藏造型'
  $('lookTabs').innerHTML=tabs.map((s,i)=>btn('tab-'+i,s,tab===i)).join('')
  $('poses').innerHTML=actions.map((s,i)=>btn('pose-'+i,s,action===i)).join('')
  $('viewHint').textContent=bare()&&draft.hat?'试发型 · 暂时摘帽':['正面','右侧','背面','左侧'][side]
  if(tab===0){
   samples.innerHTML=label('湖畔衣橱',btn('mode',withHair?'含发型':'只换衣服',withHair,'title="切换是否同时换发型"'))
   const rows=sets.map(({label},i)=>({name:label,look:preset(draft,i,withHair)}))
   cards(rows,'setlist',i=>sameLook(rows[i].look,draft))
  }
  if(tab===1)samples.innerHTML=options('jaw')+palette('skin')+options('eyes')+palette('iris')+options('cheek')
  if(tab===2){
   samples.innerHTML=palette('hairColor')
   cards(parts.hair.map((name,i)=>({name,look:{...draft,hair:i,hat:0}})),'hair',i=>i===draft.hair)
  }
  if(tab===3){
   const k=wear[part]
   samples.innerHTML=row(wear.map((s,i)=>btn('part-'+i,labels[s],part===i)).join(''),'parts')
   cards(parts[k].map((name,i)=>({name,look:snip(draft,k,i)})),'wear',i=>i===draft[k],k==='bag'?2:0)
  }
  if(tab===4){
   const k=dyeTypes[dye]
   const inactive=['','',!draft.hat&&'头饰','',!draft.bag&&'背包',!draft.scarf&&'领巾',draft.hair===8&&'头发'][dye]
   samples.innerHTML=row(dyeNames.map((s,i)=>btn('dye-'+i,s,dye===i)).join(''),'parts')+(inactive?label(inactive==='头发'?'先挑一款有头发的造型':'先在换装里选一件'+inactive,btn(inactive==='头发'?'tab-2':'find-'+[0,0,0,0,6,5][dye],'去挑选')):palette(k))
  }
  if(tab===5){
   const hint=list.every(Boolean)?'选中搭配可移除':'点空位收藏当前造型'
   samples.innerHTML=replacing?label('选一套替换',slot<0?'':btn('replace','替换第 '+(slot+1)+' 套')):label('我的收藏',slot!==-1?btn('remove','移除第 '+(slot+1)+' 套'):'<em>'+hint+'</em>')
   cards(list.map((look,i)=>({look,name:look?'搭配 '+(i+1):'空位 '+(i+1)})),'saved',i=>replacing?slot===i:!!list[i]&&sameLook(draft,list[i]))
  }
  const again=old&&root.querySelector('button[data-id="'+old+'"]')
  if(again&&again!==document.activeElement)again.focus({preventScroll:true})
  samples.scrollTop=last;paint();message()
 }
 function add(i){
  if(list.some(v=>v&&sameLook(v,draft)))return status('这套已收藏')
  if(i<0){tab=5;slot=-1;replacing=true;draw(true);status('收藏已满');return}
  replacing=false
  snapshot();list[i]=draft;slot=i;draw();status('第 '+(i+1)+' 套 · 记得保存')
 }
 let saving=false
 async function leave(save){
  if(saving)return
  if(save){
   saving=true
   const done=await finish(readLook(draft),readCloset(list))
   saving=false
   if(!done){status('保存失败，请检查存储空间');return}
  }
  if(!save)finish()
  root.hidden=true;cancelAnimationFrame(frame)
  for(const node of others)node.inert=false
  focusBefore?.focus({preventScroll:true})
 }
 function turn(n){side=(side+n+4)%4;draw()}
 root.onclick=e=>{
  const id=e.target.closest('button')?.dataset.id
  if(!id)return
  const [what,id2,id3]=id.split('-'),i=Number(id2)
  switch(what){
   case 'left':return turn(-1)
   case 'right':return turn(1)
   case 'close':return leave(false)
   case 'save':return leave(true)
   case 'pose':action=i;clock=performance.now();if((i===2||i===4)&&side%2===0)side=1;return draw()
   case 'mode':withHair=!withHair;draw();return status(withHair?'套装同时换发型':'保留当前发型')
   case 'tab':tab=i;slot=-1;action=0;replacing=false;side=tab===3&&part===6||tab===4&&dye===4?2:0;return draw(true)
   case 'part':case 'find':part=i;tab=3;side=part===6?2:0;return draw(true)
   case 'dye':dye=i;side=i===4?2:0;action=0;return draw(true)
   case 'setlist':return change(preset(draft,i,withHair))
   case 'wear':return choose(wear[part],i)
   case 'hair':return choose('hair',i)
   case 'set':return choose(id2,+id3)
   case 'roll':{const next=shuffleLook(draft,tab,withHair);if(tab===4&&next.hair===8)next.hairColor=draft.hairColor;return change(next)}
   case 'favorite':
    if(replacing){replacing=false;slot=-1;return draw()}
    return add(list.findIndex(v=>!v))
   case 'replace':if(replacing&&slot>=0)return add(slot);return
   case 'saved':
    if(replacing){slot=i;return draw(true)}
    if(!list[i])return add(i)
    slot=i;if(!sameLook(list[i],draft)){snapshot();draft=list[i]}return draw()
   case 'remove':if(slot>=0){snapshot();list[slot]=null;slot=-1;draw();status('已移除 · 可撤销')}return
   case 'undo':if(history.length){({draft,list}=history.pop());slot=-1;replacing=false;draw()}return
  }
 }
 model.onpointerdown=e=>{
  if(drag)return
  model.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:rotated()?e.clientY:e.clientX,time:performance.now()}
 }
 model.onpointerup=model.onpointercancel=model.onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const d=(rotated()?e.clientY:e.clientX)-drag.x
  const held=performance.now()-drag.time
  if(clock<=drag.time)clock+=held
  drag=null
  if(e.type==='pointerup'&&(Math.abs(d)>12||held<240))turn(d< -12?-1:1)
 }
 root.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();leave(false)}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
  if(e.key==='Tab'){
   const buttons=[...root.querySelectorAll('button:enabled')]
   if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus()}
   else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus()}
  }
 }
 return p=>{
  focusBefore=document.activeElement
  for(const node of others)node.inert=true
  current=draft=readLook(p.look);list=readCloset(p.closet);history=[]
  slot=-1;replacing=false;tab=action=side=part=dye=0;clock=performance.now();drag=null
  root.hidden=false;draw(true);$('dismiss').focus({preventScroll:true})
  frame=requestAnimationFrame(tick)
 }
}
