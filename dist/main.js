import {workshop,fieldMode,landTools} from './workshop.js'
import {wardrobeUI} from './wardrobe.js'
import {swatch} from './fitting.js'
import {restoreStyle} from './looks.js'
import {waterfront} from './inlet.js'
import {key,cell,pathTo,groundNames,treeTypes,clamp,axes,iso,setProjection} from './world.js'
import {newGame,newMarsh,DUSK,session,advance,saveData,loadData,clock,name,food,itemOrder,recipes} from './game.js'
import {createView} from './view.js'
import {icon,pic} from './icons.js'
import {showAtlas} from './atlas.js'
import {gestures,pencil,coordinates,reelGuard} from './controls.js'
import {hull} from './harbor.js'
import {repairs,repairCost,catchCount,species} from './lake.js'
import {campUI} from './camp.js'
import {seasonNames,weatherNames,treeSeeds} from './seasons.js'

const $=id=>document.getElementById(id),game=$('game'),canvas=$('world'),overlay=$('overlay')
const params=new URL(location.href).searchParams
const slot=params.get('slot'),marshSlot=slot==='marsh',shoreSlot=slot==='shore',mapleSlot=slot==='maple'
const slotLabel=marshSlot?'萤湾存档':mapleSlot?'金枫存档':shoreSlot?'湖畔存档':'主存档'
const STORE='pixelworld.v1'+(marshSlot?'.marsh':mapleSlot?'.maple':shoreSlot?'.shore':''),settings=STORE+'.preferences'
const styleKey=STORE+'.wardrobe'
const newSeed=()=>Math.floor(Math.random()*99999999)+1
let gains=new Map(),camp,field,sketch=[], landscape=false,orientationChoice=null
let pref={iso:false,sound:true,reduced:false,zoom:1},warn='',badSave=false
let seed=params.get('seed')||(mapleSlot?'731':'')
let data,sim,view,mode='hand',last=performance.now(),lastSave=0,dirty=true,stamp='',gainTime=0,notes=0,menu='',orient=false
const pressed=new Set()
let joy,guideId,guidePos,guideTile,engaged=false,phase='',lastAction='',recentTarget=false
try{
 Object.assign(pref,JSON.parse(localStorage.getItem(settings)||'{}'))
 for(let k of [STORE,STORE+'.bak']){
  let raw=localStorage.getItem(k)
  if(!raw)continue
  try{data=loadData(raw);if(k!==STORE)warn='已从上一次备份恢复';break}catch{badSave=true}
 }
 restoreStyle(data,localStorage.getItem(styleKey))
}catch{warn='此浏览器无法保存进度'}
if(data)badSave=false
setProjection(pref.iso)
const sounds={};let unlocked=false
for(let id of ['creak','earth','snap','chop','chop2','rock'])sounds[id]=new Audio('./sounds/'+id+'.mp3')
function audio(id){
 if(!pref.sound||!unlocked||document.hidden)return
 let s=sounds[id]??=new Audio('./sounds/'+id+'.mp3')
 const loop=id==='fire'||id==='rain'
 if(loop&&!s.paused)return
 s.volume=({rain:.23,thunder:.28,creak:.64,step:.12,step2:.12,fire:.19,hammer:.21,rock:.32})[id]??.47
 s.loop=loop;if(!s.loop)s.currentTime=0;s.play().catch(()=>{})
}
function quiet(){for(let s of Object.values(sounds))s.pause()}
function save(){
 if(badSave||!data)return false
 try{
  const raw=saveData(data),old=localStorage.getItem(STORE)
  if(old&&old!==raw&&!warn.includes('备份'))localStorage.setItem(STORE+'.bak',old)
  localStorage.setItem(STORE,raw);lastSave=data.time;warn='';return true
 }catch{warn='进度保存失败，请检查浏览器存储空间';note(warn);lastSave=data.time;return false}
}
function savePref(){try{localStorage.setItem(settings,JSON.stringify(pref))}catch{}}
function note(text){$('message').textContent=text;notes=2.6}
function handle(type,o){
 if(type!=='sound'&&type!=='burst'&&type!=='note')dirty=true
 switch(type){
 case 'note':note(o.text);break
 case 'sound':audio(o.id);break
 case 'gain':{
  let n=$('floater')
  if(gainTime<.95)gains.clear()
  gains.set(o.id,(gains.get(o.id)||0)+o.n)
  n.innerHTML=[...gains].slice(-3).map(([id,count])=>'<span class="item">'+pic(id)+'+'+count+' '+name(id)+'</span>').join('')
  gainTime=1.4;break
 }
 case 'terrain':view.reset(o);break
 case 'burst':view.burst(o);break
 case 'save':save();break
 case 'use':openBuilding(o);break
 case 'boat':shipyard();break
 case 'catch':view.catchFish(o);break
 case 'friend':view.befriend(o);break
 case 'death':death();break
 case 'resetMode':mode='hand';break
 }
}
function init(d){
 data=d;sim=session(data,handle);view=createView(canvas,sim);lastSave=d.time
 field=workshop({sim,setMode,button,choice,choices,on,dialog,close,note})
 camp=campUI({sim,view,button,dialog,close,choice,cost,on,build,setMode,bag})
 $('floater').textContent='';$('message').textContent='';gains.clear();gainTime=0;notes=0
 updatePortrait()
 engaged=false;mode='hand';dirty=true;stamp='';resize();hud()
 if(d.dead)death()
}
const inlet=waterfront({look:()=>data.p.look,enter:leaveInlet,fullscreen:fullScreen,reduced:()=>pref.reduced})
function updatePortrait(){
 for(const id of ['portrait','dressLake'])swatch($(id).querySelector('canvas'),data.p.look,true)
}
let prior=''
const tryOn=wardrobeUI({rotated:()=>orient,reduced:()=>pref.reduced,finish(look,closet){
 if(look){
  const prev={look:data.p.look,closet:data.p.closet}
  Object.assign(data.p,{look,closet})
  if(!save()){Object.assign(data.p,prev);return false}
  try{localStorage.setItem(styleKey,JSON.stringify({seed:data.w.seed,look,closet}))}catch{
   try{localStorage.removeItem(styleKey)}catch{}
  }
  updatePortrait()
 }
 if(location.hash==='#wardrobe')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 menu=prior;last=performance.now()
 if(look){
  if(prior==='inlet')leaveInlet()
  else close()
  note('造型已保存')
 }else if(!prior)close()
 return true
}})
function dress(){
 if(badSave||data.dead||!['','pause','inlet'].includes(menu))return
 prior=menu;menu='wardrobe';release();quiet()
 $('finger').hidden=true;tryOn(data.p)
}
on('portrait',dress);on('dressLake',dress)
window.addEventListener('storage',e=>{
 if(e.key===styleKey&&restoreStyle(data,e.newValue))updatePortrait()
})
function openInlet(){
 release();quiet();menu='inlet';overlay.hidden=true
 inlet.show(data.started?'继续旅程':sim.sky.season===2?'走进枫林':'走进荒野')
}
function leaveInlet(){
 inlet.hide();close();resize()
}
function size(){return orient?[innerHeight,innerWidth]:[innerWidth,innerHeight]}
function updateScreen(){
 const full=!!(document.fullscreenElement||document.webkitFullscreenElement||landscape)
 inlet.updateSize(full)
 const id=full?'shrink':'expand',button=$('fullBtn')
 if(button.dataset.kind!==id){
  button.dataset.kind=id;button.innerHTML=pic(id)
  button.title=full?'退出全屏':'横屏全屏';button.setAttribute('aria-label',button.title)
 }
}
function resize(){
 orient=landscape?innerHeight>innerWidth:orientationChoice===null?false:orientationChoice!==(innerWidth>innerHeight)
 game.classList.toggle('rotated',orient);updateScreen()
 let [w,h]=size()
 game.style.cssText=orient?'width:'+w+'px;height:'+h+'px;transform-origin:top left;transform:translateX('+h+'px) rotate(90deg)':''
 release();view.resize(w,h,pref.zoom);view.frame(0,mode,pref.reduced)
}
async function fullScreen(){
 const root=document.documentElement
 const active=!!(document.fullscreenElement||document.webkitFullscreenElement)
 if(active||landscape){
  landscape=false;orientationChoice=null
  try{screen.orientation?.unlock?.()}catch{}
  if(active)try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}
  resize();return
 }
 landscape=true;orientationChoice=null
 try{
  const request=root.requestFullscreen||root.webkitRequestFullscreen
  await request.call(root)
  try{await screen.orientation?.lock('landscape')}catch{}
 }catch{note('浏览器限制全屏，已切到横屏布局')}
 resize()
}
function fullscreenChanged(){
 if(!document.fullscreenElement&&!document.webkitFullscreenElement){
  landscape=false;orientationChoice=null
  try{screen.orientation?.unlock?.()}catch{}
 }
 resize()
}
document.addEventListener('fullscreenchange',fullscreenChanged)
document.addEventListener('webkitfullscreenchange',fullscreenChanged)
function coords(x,y){return coordinates(x,y,innerWidth,orient)}
function local(a,b){let [x,y]=coords(a,b),[w,h]=size();return [x*canvas.width/w,y*canvas.height/h]}
function toCss(x,y){let [w,h]=size();return [w*x/canvas.width,h*y/canvas.height]}
function release(){
 pressed.clear();touch.reset();sim?.reel(false)
 $('stick').style.display='none';$('tip').textContent='';view?.hover(null)
}
function close(){
 if(badSave||data?.dead)return
 overlay.hidden=true;menu='';release();last=performance.now();dirty=true
}
function dialog(title,html,id='other',locked=false){
 menu=id;release();quiet();overlay.hidden=false;$('paneltitle').textContent=title;$('close').hidden=locked
 $('content').innerHTML=html;$('content').scrollTop=0;$('finger').hidden=true
}
function button(text,id,primary=false){return '<button id="'+id+'" class="'+(primary?'primary':'')+'">'+text+'</button>'}
function on(id,f){$(id).onclick=f}
on('close',close);overlay.onpointerdown=e=>{if(e.target===overlay)close()}
function death(){
 dialog('第 '+sim.day()+' 天 · '+data.dead,'<p>次日清晨醒来时，背包、地图和营地都会保留。有帐篷时会回到帐篷旁。</p><div class="row">'+button('重新醒来','revive',true)+'</div>','death',true)
 on('revive',()=>{sim.revive();mode='hand';close();note('第 '+sim.day()+' 天 · 清晨醒来');if(location.hash==='#wardrobe')dress()})
}
function pause(){
 const ok=save()
 dialog('暂停 · '+slotLabel,'<p>世界种子 '+data.w.seed+'　'+(ok?'已保存在此浏览器':'进度暂未保存')+'</p><div class="choices">'+
 button('继续游戏','resume',true)+button('捏人换装','dressPause')+'<div class="row">'+button('音效 '+(pref.sound?'开':'关'),'sound')+button('动效 '+(pref.reduced?'精简':'完整'),'motion')+'</div><div class="row">'+button('生存手册','help')+button('切换横竖屏','rotate')+'</div><div class="row">'+button(landscape?'退出全屏':'横屏全屏','full')+button(iso?'改用正交俯视':'对比菱形视角','projection')+'</div><div class="row">'+button('新手指引','again')+button('新世界','new')+'</div>'+'<div class="row">'+button('船屋看景','pier')+button('切换存档','slots')+'</div>'+'</div>','pause')
 on('pier',openInlet);on('dressPause',dress)
 on('slots',()=>{
  const entries=[['main','主存档',''],['marsh','萤湾存档','?slot=marsh'],['shore','湖畔存档','?slot=shore&seed=731'],['maple','金枫存档','?slot=maple&seed=731']]
  dialog('切换存档','<p>四份进度分别保存在此浏览器。当前为'+slotLabel+'。</p><div class="choices">'+entries.map(([id,label])=>button(label,id+'Slot',label===slotLabel)).join('')+button('返回','prev')+'</div>','slots')
  on('prev',pause)
  for(const [id,label,dest] of entries)on(id+'Slot',()=>{
   if(label===slotLabel)return close()
   if(save())location.href=location.pathname+dest
   else dialog('进度暂未保存','<p>请检查本机存储空间后重试。</p>')
  })
 })
 on('resume',close);on('sound',()=>{pref.sound=!pref.sound;savePref();pause()})
 on('motion',()=>{pref.reduced=!pref.reduced;savePref();pause()})
 on('rotate',async()=>{
  const dest=size()[0]<size()[1]
  if(landscape)await fullScreen()
  orientationChoice=dest;resize();close()
 })
 on('projection',()=>{
  sim.stop();setProjection(!iso);pref.iso=iso;savePref();view.recenter();resize();close()
  note(iso?'菱形视角':'正交俯视')
 })
 on('full',()=>{close();fullScreen()})
 on('help',manual);on('again',()=>{data.guide=0;setMode('hand');manual()});on('new',newWorld)
}
function manual(){
 dialog('生存手册','<p>点击地面移动，或拖动空地控制方向。点击物体会自动走近并使用工具，移动可中断。再按采集可操作附近物品。双指或滚轮缩放。</p>'+
 '<p>点一次就能连续砍树或采矿。金光亮起时再点一下目标或按采集，可以重击并额外得到一份材料。走近拾取掉落物，也可点木材或树种前往。背包里的树种可以种在空地上。铲树桩多得一块木材。</p>'+
 '<p>摘到浆果或收获胡萝卜后，点附近的野兔投喂一份。它会围上红围巾，跳去捡木材、树种和碎石，陪你到第二天清晨。</p>'+
 '<p>点左上角灯船回到湖岸。备好 4 木材和 2 干草修钓台，再修桅灯和风帆。修好能收到每日补给。</p>'+
 '<p>按 R 或点钓鱼走到岸边。鱼漂一沉就按住收线或空格，松手时指针会退回。留在绿色区直到下方进度条蓄满。雨夜更容易遇到月光鱼。</p>'+
 '<p>割草、摘浆果、割芦苇、采花和蘑菇分别能得到五种种子。点空菜圃播种，点岸边的水装满水壶。雨天不用浇水。</p>'+
 '<p>烹饪锅放四份食材，另加一块木材。菜谱可一键配料。点右上角时钟看天气，冬季生火取暖，夏日到树下乘凉。</p>'+
 '<p>电脑用 WASD 或方向键移动，空格采集附近物品。G 改造，Q 铲地，T 铺地，F 进食，B 建造，I 背包，M 地图，C 捏人换装，Esc 返回。</p>'+
 '<p>先采浆果，捡木枝和碎石，割干草。石灶需要 2 木材、1 干草和 1 碎石。靠近火光能恢复精神，饱食超过 55 时还能回血。点击石灶烤食物或添柴。</p>'+
 '<p>20 点前后日落，23 点多入夜，6 点天亮。夜魇怕火，靠近时按采集可消耗 3 精神击退。没赶回家时可以做火把，或在黄昏后进帐篷过夜。饱食和精神耗尽都会损血，花瓣能安神。</p>'+
 '<p>点「改造」再点一块地，能查看湿度、肥力和附近的生物。挖沟时从水面拖到空地，水会一格格流入。栈桥下也能通水。回填上游，下游会慢慢干涸。冬天能走上冰面，凿冰钓鱼。</p>'+
 '<p>水边铺湿地会长出芦苇。夜间把灯调向营地，暗水里的萤火虫会引来月光鱼。林下放菌木、接菌种，浇水能反复出菇。菜圃附近种雏菊能招来蜜蜂。</p>'+
 '<p>在空地铲起地皮，再把它铺到裸土上。树桩和空浆果丛可铲除。草甸地皮能种菜，湿地上移动稍慢。点击建筑可以收回材料。</p>'+
 '<p>地图上点击已探索的陆地可以寻路。进度保存在当前浏览器，刷新可继续。新世界会替换此存档。</p><div class="row">'+button('返回','back')+'</div>')
 on('back',pause)
}
function newWorld(){
 dialog('新世界','<p>这会替换当前的'+slotLabel+'，其他存档不受影响。相同种子可以重现原始地形。</p><label>世界种子<input type="text" inputmode="numeric" id="seed" value="'+newSeed()+'" maxlength="9"></label><label>起始季节<select id="season"><option value="0">春季</option><option value="1">夏季</option><option value="2">秋季</option><option value="3">冬季</option></select></label><div class="row">'+button('取消','cancel')+button('确认新建','start',true)+'</div>')
 on('cancel',pause)
 on('start',()=>{
  if(!/^[1-9]\d{0,8}$/.test($('seed').value)){$('seed').value=newSeed();return}
  init(newGame(+$('seed').value,+$('season').value))
  if(save())try{localStorage.removeItem(styleKey)}catch{}
  close()
 })
}
function cost(o,labels=false){
 return '<div class="cost">'+Object.entries(o).map(([k,n])=>{
  const have=k==='fish'?catchCount(data.inv):data.inv[k]||0
  return '<span class="item '+(have<n?'lacking':'')+'">'+pic(k,name(k))+(labels?name(k)+' ':'')+have+'/'+n+'</span>'
 }).join('')+'</div>'
}
function shipyard(){
 const {log}=data,r=repairs[log.tier],can=r&&sim.plenty(repairCost(data)),fresh=log.day!==sim.day()
 const thumb=hull(log.tier,sim.sky.season).img.toDataURL()
 const info=r?r.reward:'桅灯可以调转方向。精钢工具两击采伐，每天可领木材、碎石和种子。'
 const logbook=species.map(id=>'<div>'+pic(id)+name(id)+'<small>'+(log.record[id]?log.record[id]+' 厘米':id==='moonfish'?'夜晚或雨天':'白天出没')+'</small></div>').join('')
 dialog('岸边的灯船　'+log.tier+' / 3',
  '<div class="berth"><img alt="灯船" src="'+thumb+'"><div><strong>'+(r?r.title:'风帆已升起')+'</strong><p>'+info+'</p></div></div>'+
  (r?cost(r.cost,true):'')+'<div class="row">'+button('去钓鱼','castNow')+button(r?can?r.title:'材料不足':fresh?'领取补给':'明天再来','fix',r?can:fresh)+'</div>'+
  (log.tier>=2?field.lamps(log):'')+'<h3>钓鱼手记　共 '+log.landed+' 尾</h3><div class="records">'+logbook+'</div>','ship')
 if(log.tier>=2)field.wire(log)
 $('fix').disabled=r?!can:!fresh
 on('castNow',()=>{close();castLine()})
 on('fix',()=>{close();if(r)sim.mend();else sim.supply()})
}
function choice(k,title,desc,extra='',dim=false){
 return '<button data-item="'+k+'" class="'+(dim?'dim':'')+'"><span class="art">'+pic(k)+'</span><div>'+title+extra+'<small>'+desc+'</small></div></button>'
}
function choices(title,html,action,id){
 dialog(title,'<div class="choices">'+html+'</div>',id)
 for(let b of $('content').querySelectorAll('[data-item]'))b.onclick=()=>action(b.dataset.item,b)
}
function build(){
 let html=''
 for(let [k,o] of Object.entries(recipes))html+=choice(k,name(k),o.desc,cost(o.cost),!sim.plenty(o.cost))
 choices('建造',html,(k,b)=>{
  const o=recipes[k]
  if(!sim.plenty(o.cost)){
   let needs=Object.entries(o.cost).filter(([a,n])=>n>(data.inv[a]||0)).map(([a,n])=>(n-(data.inv[a]||0))+' '+name(a))
   b.querySelector('small').textContent='还缺 '+needs.join('、');return
  }
  close();if(k==='torch')sim.lightTorch();else setMode(k)
 },'build')
}
function sods(){return Object.keys(data.inv).filter(k=>/^sod[1-6]$/.test(k)&&data.inv[k]>0)}
function sod(){
 const list=sods()
 if(mode.startsWith('sod'))return setMode('hand')
 if(!list.length){setMode('dig');return note('还没有地皮 · 点击空地铲取')}
 if(list.length===1)return setMode(list[0])
 choices('选择地皮',list.map(k=>choice(k,name(k)+' × '+data.inv[k],'铺在裸土上，或直接填平水沟')).join(''),k=>{close();setMode(k)},'sod')
}
function bag(){camp.inventory([...itemOrder,...sods()].filter(k=>data.inv[k]))}
function openBuilding(o){
 if(o.t==='bed')return camp.fields(o)
 if(o.t==='pot')return camp.kitchen(o)
 const fire=o.t==='fire',tent=o.t==='tent',desc=fire?(o.fuel>0?'还可燃烧 '+Math.ceil(o.fuel)+' 秒':'火已熄灭')+'。木材 × '+(data.inv.wood||0)+'。烤食优先消耗蘑菇，其次是蔬果。':tent?'黄昏后可睡到清晨，消耗 20 饱食，恢复 35 生命和 55 精神。':'灯光能驱散夜魇。'
 let html='<p>'+desc+'</p><div class="choices">'+(fire?'<div class="row">'+button('添柴 ×1','fuel')+(o.fuel?button('烤食物','cook',true):'')+'</div>':'')+(!fire&&!tent?field.lamps(o):'')+(tent?button(sim.timeOfDay()<DUSK?'睡到黄昏 · 饱食 −15':'睡到天亮 · 饱食 −20','sleep',true):'')+button('收回材料','recover')+'</div>'
 dialog(name(o.t),html,'building');on('recover',()=>{sim.recover(o);close()})
 if(fire){on('fuel',()=>{sim.fuel(o);close()});if(o.fuel)on('cook',()=>{sim.cook();close()})}
 if(o.t==='lamp')field.wire(o)
 if(tent)on('sleep',()=>{if(sim.timeOfDay()<DUSK)sim.nap();else sim.sleep();close()})
}
function map(){
 showAtlas(data,iso,coords,dialog,sim.day(),node=>{
  close()
  if(node.t==='sail')return visitShip()
  setMode('hand');sim.order(node.x,node.y)
 })
}

function visitShip(){setMode('hand');sim.visit()}
function castLine(){
 if(sim.fishing||sim.target?.bob)return setMode('hand')
 setMode('hand');sim.cast()
}
const reelInput=reelGuard()
const tools=[['hand','采集','E'],['rod','钓鱼','R'],['dig','铲地','Q'],['sod','改造','G'],['eat','进食','F'],['build','建造','B'],['bag','背包','I']]
const buttons={rod:castLine,hand:()=>mode==='hand'?action():setMode('hand'),dig:()=>setMode(mode==='dig'?'hand':'dig'),sod:()=>setMode('study'),eat:()=>sim.eat(),build,bag}
$('dock').innerHTML=tools.map(([id,label,key])=>'<button id="'+id+'" title="'+label+' '+key+'"><kbd>'+key+'</kbd>'+pic(id)+'<span>'+label+'</span><mark hidden></mark></button>').join('')
$('dock').insertAdjacentHTML('beforeend',landTools.map(([id,label])=>'<button class="fieldtool" id="tool-'+id+'">'+pic(id)+'<span>'+label+'</span></button>').join(''))
for(const [id] of landTools)on('tool-'+id,()=>{
 if(id==='sow')field.sow()
 else if(id==='garden')sod()
 else if(id==='return'&&sim.shades.length){setMode('hand');action()}
 else setMode(id==='return'?'hand':id)
})
for(let [id] of tools)on(id,buttons[id])
on('voyage',visitShip)
on('quitFish',()=>setMode('hand'))
$('pull').onpointerdown=e=>{
 e.preventDefault();reelInput.down(e.pointerId);$('pull').setPointerCapture(e.pointerId);sim.reel(true)
}
$('pull').onpointercancel=$('pull').onpointerup=$('pull').onlostpointercapture=e=>{
 reelInput.up(e.pointerId,performance.now());sim.reel(false)
}
$('mapBtn').innerHTML=pic('map');$('pauseBtn').innerHTML=pic('pause')
on('mapBtn',map);on('pauseBtn',pause);on('fullBtn',fullScreen);on('clock',()=>camp.forecast())
$('finger').src=icon('finger')
const bars=[['hp','生命','#ef4a43'],['hunger','饱食','#f9a233'],['mind','精神','#db85ab']]
$('vitals').innerHTML=bars.map(([k,title,col])=>'<div class="meter" title="'+title+'" id="'+k+'" style="--col:'+col+'">'+pic(k,title)+'<b id="'+k+'Num"></b></div>').join('')
$('stores').innerHTML=['wood','fiber','stone'].map(id=>'<span title="'+name(id)+'">'+pic(id,name(id))+'<b id="'+id+'"></b></span>').join('')
function setMode(m){sketch=[];view.preview(sketch);sim.stop();mode=m;dirty=true;hud()}
function mark(id,n){
 let b=$(id).querySelector('mark');b.textContent=n;b.hidden=!n
}
function helpStep(){
 guidePos=null;guideId=null
 const {w,p,inv,stats}=data
 if(marshSlot&&data.guide===9&&sim.day()>=2&&!stats.marshHint&&!stats.digs&&mode==='hand'&&!sim.fishing&&!sim.shades.length&&data.home===key(3,1)){
  return '试试改造 · 从湖边挖沟到帐篷下方'
 }
 if(data.guide===9||mode!=='hand'||sim.fishing)return ''
 const active=(k,text)=>{guideId=k;return text}
 function point(types,text){
  const candidates=[]
  for(let o of Object.values(w.nodes))if(types.includes(o.t)){
   const d=Math.hypot(o.x-p.x,o.y-p.y)+(treeTypes.includes(o.t)||o.t==='rock'?1.2:0)
   if(d<10)candidates.push({o,d})
  }
  candidates.sort((a,b)=>a.d-b.d)
  guidePos=candidates.find(({o})=>pathTo(w,p,o.x,o.y,true))?.o
  return text
 }
 if(mapleSlot&&!data.log.tier&&!stats.fires&&!inv.wood&&!data.loot.length&&!data.falls.length&&data.time<45){
  if(!inv.fruit&&!data.log.pet&&w.nodes[key(-1,1)]?.t==='berry'){
   guidePos=w.nodes[key(-1,1)];return '摘一丛红浆果，喂给白兔'
  }
  if(inv.fruit&&!data.log.pet&&view.nearbyRabbit())return '点白兔喂浆果，让松露帮你捡木材'
  if(data.log.pet&&w.nodes[key(4,1)]?.t==='maple'){
   guidePos=w.nodes[key(4,1)];return '点红枫挥斧，金光亮时再点可重击'
  }
 }
 const loot=data.loot.find(o=>Math.hypot(o.x-p.x,o.y-p.y)<3.25)
 if(loot){
  guidePos={x:loot.x,y:loot.y,drop:loot}
  return '点掉落物，或走近拾取'
 }
 if(data.falls.length)return '等树落地，捡起木材和树种'
 if(!data.log.tier&&!stats.fires&&sim.timeOfDay()<103){
  if(!(inv.wood>=4)){
   point(treeTypes,'')
   if(guidePos)return '点树挥斧，金光亮时再点可重击'
   return point(['twig'],'捡枯枝，备好 4 木材')
  }
  if(!(inv.fiber>=2))return point(['grass','reed'],'割一丛干草，拿去修船')
  return active('voyage','点左上角的船，回岸修钓台')
 }
 if(data.log.tier&&!data.log.landed&&sim.timeOfDay()<114&&!stats.fires)return active('rod','点钓鱼，鱼漂下沉时收线')
 if(data.log.tier<2&&!stats.fires){
  if(!(inv.wood>=2))return point(['twig',...treeTypes],'捡枯枝或砍树，准备 2 木材')
  if(!inv.fiber)return point(['grass','reed'],'割一丛干草')
  if(!inv.stone)return point(['stone','rock'],'采集碎石，准备生火')
  return active('build','建造石灶，点一块空地安家')
 }
 data.guide=9;note('营地已点亮 · 试试建菜圃和烹饪锅');save();return ''
}
function guide(){
 const f=$('finger')
 if(menu||sim.fishing||sim.target||guidePos?.drop&&data.time-guidePos.drop.start<1.25||(!guidePos&&!guideId)||pref.reduced){f.hidden=true;return}
 let [w,h]=size(),x,y
 if(guideId){
  let b=$(guideId).getBoundingClientRect()
  ;[x,y]=coords(b.left+b.width/2,b.top+b.height/2)
 }else{
  ;[x,y]=toCss(...view.screen(guidePos.x,guidePos.y));y-=10
  if(x<15||x>w-20||y<68||y>h-100){f.hidden=true;return}
 }
 f.hidden=false;f.style.left=x+2+'px';f.style.top=y+(guideId==='voyage'?4:guideId?-36:2)+'px'
}
function handleActivity(){
 const f=sim.fishing,now=performance.now()
 if(!f&&phase&&phase!=='done')reelInput.finish(now)
 const key=f?.phase||(reelInput.pending(now)?'done':'')
 if(key!==phase){
  phase=key;dirty=true
  game.classList.toggle('angling',!!key)
  $('angling').hidden=!key
  if(!key||key==='cast')reelInput.reset()
  if(key==='done'){
   $('angling').dataset.phase=key
   $('fishHint').textContent='已收竿'
   $('pull').classList.remove('held')
   $('pull').textContent='结束'
  }
  if(f){
   $('angling').dataset.phase=phase
   $('fishHint').textContent=phase==='cast'?'等鱼漂下沉…':phase==='bite'?'咬钩了！现在按住收线':'按住往右，松开往左，留在绿区'
   $('pull').textContent=phase==='cast'?'等待':phase==='bite'?'咬钩！':'收线'
  }
 }
 if(f){
  $('green').style.left=(f.goal-f.zone)*100+'%';$('green').style.width=f.zone*200+'%'
  $('needle').style.left=f.level*100+'%'
  $('haul').firstElementChild.style.width=f.amount*100+'%'
  $('pull').classList.toggle('held',f.held)
 }
 const j=sim.job,ready=j&&['axe','pick'].includes(j.tool)&&j.progress>=.43&&!j.perfect&&(!j.hit||j.count>1)
 const a=sim.shades.length?'驱赶':ready?'重击':'采集'
 if(a!==lastAction){
  lastAction=a;$('hand').querySelector('span').textContent=a
  $('hand').classList.toggle('charged',a!=='采集')
  const back=$('tool-return')
  back.querySelector('span').textContent=sim.shades.length?'驱赶':'返回'
  back.classList.toggle('charged',!!sim.shades.length)
 }
 if(!!sim.target!==recentTarget){recentTarget=!!sim.target;dirty=true}
}
function hud(){
 handleActivity()
 const {p,w,inv}=data,tm=sim.timeOfDay(),here=cell(w,p.x,p.y)
 for(let [id] of bars){
  let v=Math.ceil(p[id]);if($(id+'Num').textContent!==String(v)){
   $(id+'Num').textContent=v;$(id).style.setProperty('--amount',v+'%');$(id).classList.toggle('low',v<24)
  }
 }
 const env=sim.sky,k=sim.day()+' '+clock(tm)
 if(k!==stamp){if(stamp&&k.split(' ')[0]!==stamp.split(' ')[0])dirty=true;stamp=k;$('day').textContent=seasonNames[env.season]+' · 第 '+sim.day()+' 天';$('hour').textContent=clock(tm)+' '+weatherNames[env.weather]}
 const sky=env.weather==='sun'?(sim.dark()?'night':'day'):env.weather
 const temp=p.warm>0?'御寒 '+Math.ceil(p.warm)+'s':p.cool>0?'消暑 '+Math.ceil(p.cool)+'s':p.heat<12?'失温':p.heat>88?'中暑':p.heat<33?'寒冷':p.heat>67?'炎热':''
 if($('temperature').textContent!==temp)$('temperature').textContent=temp
 if($('sky').dataset.sky!==sky){$('sky').src=icon(sky);$('sky').dataset.sky=sky}
 let r=(!here&&w.eco.ice?'冰面':!here&&w.eco.cuts[key(p.x,p.y)]?'浅水沟':groundNames[here])+(p.torch>0?' · 火把 '+Math.ceil(p.torch)+'s':sim.dark()?sim.lit?' · 安全':' · 黑暗':'')
 if($('region').textContent!==r)$('region').textContent=r
 if(data.guide!==9&&guideTile!==key(p.x,p.y)&&!sim.target){
  guideTile=key(p.x,p.y);dirty=true
 }
 if(!dirty)return
 dirty=false
 for(let id of ['wood','fiber','stone'])$(id).textContent=inv[id]||0
 const offer=repairs[data.log.tier],goal=offer?offer.title:'灯船补给'
 $('voyage').innerHTML=pic('sail')+'<span>'+goal+'</span><b>'+data.log.tier+'/3</b>'
 $('voyage').classList.toggle('available',offer?sim.plenty(repairCost(data)):data.log.day!==sim.day())
 let sel=mode.startsWith('sod')?'sod':recipes[mode]?'build':mode
 for(let [k] of tools)$(k).classList.toggle('selected',k===sel)
 mark('sod',sods().reduce((n,k)=>n+inv[k],0));mark('eat',itemOrder.filter(k=>food[k]?.[0]).reduce((n,k)=>n+(inv[k]||0),0))
 let txt=helpStep()
 $('guide').innerHTML=txt?txt+'<button id="skip">跳过</button>':''
 if(txt)on('skip',()=>{if(marshSlot&&data.guide===9)data.stats.marshHint=true;data.guide=9;dirty=true;save()})
 let tell=fieldMode(mode)||(mode==='dig'?(sods().length?'继续铲地，或点改造铺地':'点空地铲起地皮'):mode.startsWith('sod')?'点裸土铺上'+name(mode):treeSeeds[mode]?'点空地种下'+name(treeSeeds[mode]):mode==='bridge'?'在水面铺设栈桥':mode==='hand'?'':'点空地建造'+name(mode))
 $('active').innerHTML=mode==='hand'?'':pic(mode)+tell+'<button id="cancelMode">取消</button>'
 if(mode!=='hand')on('cancelMode',()=>setMode('hand'))
}
function showTooltip(){
 const a=view.focus,tip=$('tip')
 if(menu||sim.fishing||sim.target||!a||!a.t||mode!=='hand'){if(tip.textContent)tip.textContent='';return}
 const title=a.rabbit?a.rabbit.friend?'松露 · 帮忙拾取':data.inv.fruit?'投喂浆果':data.inv.veg?'投喂胡萝卜':'野兔 · 喜欢浆果和胡萝卜':a.t==='sail'?'查看灯船':a.drop?'拾取 '+name(a.t):a.t==='ripe'?'收获 '+name(a.crop):a.t==='pot'&&a.dish?name(a.dish)+(a.finish<=data.time?' · 取餐':' · '+Math.ceil(a.finish-data.time)+' 秒'):(treeTypes.includes(a.t)?'砍伐 ':a.t==='rock'?'开采 ':['fire','tent','bed','lamp','pot'].includes(a.t)?'查看 ':'')+name(a.t)
 if(tip.textContent!==title)tip.textContent=title
 let [x,y]=toCss(...view.screen(a.x,a.y))
 tip.style.left=clamp(x+16,6,size()[0]-tip.offsetWidth-6)+'px';tip.style.top=clamp(y-44,6,size()[1]-45)+'px'
}
function action(){
 if(sim.shades.length){if(!sim.repelNight())note(sim.repel?'稍作喘息':'等夜魇靠近再驱赶');return}
 if(mode==='hand'&&sim.accent())return
 const drop=data.loot.find(d=>Math.hypot(d.x-data.p.x,d.y-data.p.y)<3.25)
 if(drop){if(mode!=='hand')setMode('hand');return sim.collect(drop)}
 if(guidePos&&!guidePos.drop&&mode==='hand'&&!$('finger').hidden&&Math.hypot(guidePos.x-data.p.x,guidePos.y-data.p.y)<3.25)return sim.order(guidePos.x,guidePos.y)
 const o=sim.nearby()
 if(o){setMode('hand');sim.order(o.x,o.y)}else note('走近树木、石块或植物')
}
game.addEventListener('pointerdown',e=>{unlocked=true;if(!menu&&!e.target.closest('#pauseBtn,#fullBtn,#clock,#mapBtn,#portrait'))engaged=data.started=true},true)
window.addEventListener('keydown',e=>{
 if(['INPUT','SELECT'].includes(e.target.tagName)&&menu)return
 let k=e.key.toLowerCase()
 if(!menu&&(k===' '||k==='e'))e.preventDefault()
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(menu==='wardrobe')return
 if(k==='c')return dress()
 if(menu==='inlet'){
  if(e.target.closest?.('button')&&(k===' '||k==='enter'))return
  if(k==='escape'||k==='enter'||k===' '){e.preventDefault();leaveInlet()}
  return
 }
 if(menu){if(k==='escape'||k==='m'&&menu==='map'||k==='b'&&menu==='build'||k==='i'&&menu==='bag')close();return}
 if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault()
 if(k==='escape')return mode!=='hand'||sim.target||sim.fishing?setMode('hand'):pause()
 unlocked=true;engaged=data.started=true
 if(sim.fishing){
  if(k===' '||k==='e')sim.reel(true)
  else if(k==='r')setMode('hand')
  return
 }
 if((k===' '||k==='e')&&reelInput.pending(performance.now()))return
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){pressed.add(k);return}
 const f=({' ':action,e:action,r:castLine,q:buttons.dig,g:buttons.sod,t:sod,f:buttons.eat,b:build,i:bag,m:map})[k]
 if(f)f()
})
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();pressed.delete(k);if(k===' '||k==='e')sim.reel(false)})
function direction(){
 if(joy)return joy
 const has=(k,u)=>+(pressed.has(k)||pressed.has(u)),x=has('d','arrowright')-has('a','arrowleft'),y=has('s','arrowdown')-has('w','arrowup')
 return x||y?axes(x,y):null
}
function zoom(value){pref.zoom=clamp(value,.7,2.75);view.resize(...size(),pref.zoom)}
canvas.onwheel=e=>{e.preventDefault();zoom(pref.zoom*Math.exp(-e.deltaY*.0013));savePref()}
canvas.oncontextmenu=e=>e.preventDefault()
const touch=gestures({
 point:coords,zoom,getZoom:()=>pref.zoom,commitZoom:savePref,
 trace(start,end){
  if(mode!=='channel'||menu)return false
  const [w,h]=size(),tile=([x,y])=>view.pick(x*canvas.width/w,y*canvas.height/h,'channel')
  if(!sketch.length)pencil(sketch,tile(start))
  pencil(sketch,tile(end));view.preview(sketch)
  return true
 },
 finishTrace(){if(sketch.length&&mode==='channel'&&!menu)sim.trace(sketch)},
 move(anchor,a,b,d){
  const stick=$('stick')
  if(!anchor){joy=null;sketch=[];view?.preview(sketch);stick.style.display='none';return}
  joy=d>5?axes(a,b):null
  stick.style.cssText='display:block;left:'+anchor[0]+'px;top:'+anchor[1]+'px'
  const f=Math.min(1,32/(d||1));stick.firstElementChild.style.transform='translate('+a*f+'px,'+b*f+'px)'
 },
 tap(e){
  if(menu)return
  if(sim.fishing)return
  const a=tappedObject(e)
  if(mode==='study')return field.inspect(a.x,a.y)
  if(mode==='aimLight')return field.aim(a.x,a.y)
  if(mode==='hand'&&!a.t&&sim.eco.fish(a.x,a.y,sim.sky))return sim.cast(a)
  if(a.t==='sail'&&mode==='hand')return visitShip()
  if(a.rabbit&&mode==='hand')return sim.feed(a.rabbit)
  if(a.drop)sim.collect(a.drop)
  else sim.order(a.x,a.y,mode)
 }
})
canvas.onpointerdown=e=>{
 if(menu)return
 if(e.button===2){setMode('hand');return}
 canvas.setPointerCapture(e.pointerId)
 touch.down(e)
}
canvas.onpointermove=e=>{
 if(menu)return
 if(e.pointerType==='mouse')view.hover(local(e.clientX,e.clientY))
 touch.drag(e)
}
function tappedObject(e){
 // A guide marker can cover a small resource, or sit on a foreground tree.
 // Only prioritize its own target while that marker is actually visible.
 if(mode==='hand'&&guidePos&&!$('finger').hidden){
  const [x,y]=coords(e.clientX,e.clientY)
  const [a,b]=toCss(...view.screen(guidePos.x,guidePos.y))
  if(Math.abs(x-a)<25&&y>b-28&&y<b+30)return guidePos
 }
 return view.pick(...local(e.clientX,e.clientY),mode)
}
canvas.onpointerup=touch.up
canvas.onpointercancel=release
canvas.onpointerleave=()=>view.hover(null)
window.addEventListener('resize',resize)
window.addEventListener('blur',()=>{release();save();quiet()})
document.addEventListener('visibilitychange',()=>{
 release();last=performance.now();if(document.hidden){save();quiet()}else resize()
})
window.addEventListener('pagehide',save)
window.addEventListener('pageshow',()=>{last=performance.now();resize()})
canvas.addEventListener('contextrestored',()=>{view.reset();resize()})
function frame(now){
 const seconds=(now-last)/1000;last=now
 if(menu==='inlet'&&!document.hidden)inlet.frame(now)
 if(!document.hidden&&!menu){
  if(sim.target||sim.job||sim.fishing)engaged=true
  const dt=engaged?advance(sim,seconds,direction(),()=>!!menu):clamp(seconds,0,.05)
  view.frame(dt,mode,pref.reduced)
  hud();guide();showTooltip()
  if(notes>0&&engaged&&(notes-=dt)<=0)$('message').textContent=''
  if(gainTime>0){
   gainTime-=dt
   if(gainTime<=0)$('floater').textContent=''
   else{let [x,y]=toCss(...view.screen(data.p.x,data.p.y));$('floater').style.cssText='left:'+x+'px;top:'+(y-40*size()[1]/canvas.height-21*(1.4-gainTime))+'px;opacity:'+Math.min(1,gainTime*2)}
  }
  if(data.time-lastSave>7)save()
  if(!menu&&sim.sky.wet&&document.hasFocus())audio('rain');else if(sounds.rain&&!sounds.rain.paused)sounds.rain.pause()
  if(!menu&&sim.byFire&&document.hasFocus())audio('fire');else if(sounds.fire&&!sounds.fire.paused)sounds.fire.pause()
 }
 requestAnimationFrame(frame)
}
const fresh=!badSave&&(!data||(!data.started&&!data.time&&!data.dead))
init(data||(marshSlot?newMarsh():newGame(/^[1-9]\d{0,8}$/.test(seed)?+seed:newSeed(),mapleSlot?2:0)))
if(fresh&&!marshSlot)openInlet()
if(fresh&&marshSlot)note('点「改造」看左边的鱼')
if(location.hash==='#wardrobe')dress()
window.addEventListener('hashchange',()=>{if(location.hash==='#wardrobe')dress()})
if(warn)note(warn)
if(badSave){
 dialog('存档无法读取','<p>旧档仍保留在浏览器中。刷新可重试，也可以明确选择开始新世界。</p><div class="row">'+button('刷新','retry')+button('新世界','fresh')+'</div>','recovery',true)
 on('retry',()=>location.reload());on('fresh',()=>{badSave=false;close();save()})
}
requestAnimationFrame(frame)
