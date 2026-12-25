import {key,xy,at,cell,pathTo,groundNames,mapColors,treeTypes,clamp} from './world.js'
import {newGame,session,advance,saveData,loadData,clock,name,food,itemOrder,recipes} from './game.js'
import {createView} from './view.js'
import {icon,pic} from './icons.js'
import {paint} from './pixels.js'

const $=id=>document.getElementById(id),game=$('game'),canvas=$('world'),overlay=$('overlay')
const STORE='pixelworld.v1',settings=STORE+'.preferences'
const newSeed=()=>Math.floor(Math.random()*99999999)+1
let pref={sound:true,reduced:false,zoom:1},warn='',badSave=false
let seed=new URL(location.href).searchParams.get('seed')
let data,sim,view,mode='hand',last=performance.now(),lastSave=0,dirty=true,stamp='',gainTime=0,notes=0,menu='',orient=false
const pressed=new Set(),pts=new Map()
let gesture,joy,drag,startDist,zoom0,guideId,guidePos,guideTile
try{
 Object.assign(pref,JSON.parse(localStorage.getItem(settings)||'{}'))
 for(let k of [STORE,STORE+'.bak']){
  let raw=localStorage.getItem(k)
  if(!raw)continue
  try{data=loadData(raw);if(k!==STORE)warn='已从上一次备份恢复';break}catch{badSave=true}
 }
}catch{warn='此浏览器无法保存进度'}
if(data)badSave=false
const sounds={};let unlocked=false
function audio(id){
 if(!pref.sound||!unlocked||document.hidden)return
 let s=sounds[id]??=new Audio('./sounds/'+id+'.mp3')
 if(id==='fire'&&!s.paused)return
 s.volume=id.startsWith('step')?.13:id==='fire'?.19:id==='hammer'||id==='rock'?.24:.49
 s.loop=id==='fire';if(!s.loop)s.currentTime=0;s.play().catch(()=>{})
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
 if(type!=='sound')dirty=true
 switch(type){
 case 'note':note(o.text);break
 case 'sound':audio(o.id);break
 case 'gain':$('floater').innerHTML=pic(o.id)+'+'+o.n+' '+name(o.id);gainTime=1.4;break
 case 'terrain':view.reset(o);break
 case 'burst':view.burst(o);break
 case 'save':save();break
 case 'use':openBuilding(o);break
 case 'death':death();break
 case 'resetMode':mode='hand';break
 }
}
function init(d){
 data=d;sim=session(data,handle);view=createView(canvas,sim);lastSave=d.time
 mode='hand';dirty=true;stamp='';resize();hud()
 if(d.dead)death()
}
function size(){return orient?[innerHeight,innerWidth]:[innerWidth,innerHeight]}
function resize(){
 let [w,h]=size()
 game.style.cssText=orient?'width:'+w+'px;height:'+h+'px;transform-origin:top left;transform:translateX('+h+'px) rotate(90deg)':''
 release();view.resize(w,h,pref.zoom);view.frame(0,mode,pref.reduced)
}
function coords(x,y){return orient?[y,innerWidth-x]:[x,y]}
function local(a,b){let [x,y]=coords(a,b),[w,h]=size();return [x*canvas.width/w,y*canvas.height/h]}
function toCss(x,y){let [w,h]=size();return [w*x/canvas.width,h*y/canvas.height]}
function release(){
 pressed.clear();pts.clear();joy=null;gesture=null;drag=null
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
 on('revive',()=>{sim.revive();mode='hand';close()})
}
function pause(){
 const ok=save()
 dialog('暂停','<p>世界种子 '+data.w.seed+'　'+(ok?'已保存在此浏览器':'进度暂未保存')+'</p><div class="choices">'+
 button('继续游戏','resume',true)+'<div class="row">'+button('音效 '+(pref.sound?'开':'关'),'sound')+button('动效 '+(pref.reduced?'精简':'完整'),'motion')+'</div><div class="row">'+button('生存手册','help')+button('切换横竖屏','rotate')+'</div><div class="row">'+button('新手指引','again')+button('新世界','new')+'</div></div>','pause')
 on('resume',close);on('sound',()=>{pref.sound=!pref.sound;savePref();pause()})
 on('motion',()=>{pref.reduced=!pref.reduced;savePref();pause()})
 on('rotate',()=>{orient=!orient;resize();close()})
 on('help',manual);on('again',()=>{data.guide=0;setMode('hand');manual()});on('new',newWorld)
}
function manual(){
 dialog('生存手册','<p>点击地面移动，或拖动空地控制方向。点击物体会自动走近并使用工具，移动可中断。双指或滚轮缩放。</p>'+
 '<p>电脑用 WASD 或方向键移动，空格采集附近物品。Q 铲地，T 铺地，F 进食，B 建造，I 背包，M 地图，Esc 返回。</p>'+
 '<p>先采浆果，捡木枝和碎石，割干草。石灶需要 2 木材、1 干草和 1 碎石。靠近火光能恢复精神，饱食超过 55 时还能回血。点击石灶烤食物或添柴。</p>'+
 '<p>20 点前后日落，23 点多入夜，6 点天亮。夜魇怕火。没赶回家时可以做火把，或在黄昏后进帐篷过夜。饱食和精神耗尽都会损血，花瓣能安神。</p>'+
 '<p>在空地铲起地皮，再把它铺到裸土上。树桩和空浆果丛可铲除。草甸地皮能种菜，湿地上移动稍慢。点击建筑可以收回材料。</p>'+
 '<p>地图上点击已探索的陆地可以寻路。进度保存在当前浏览器，刷新可继续。新世界会替换此存档。</p><div class="row">'+button('返回','back')+'</div>')
 on('back',pause)
}
function newWorld(){
 dialog('新世界','<p>这会替换当前世界和背包。相同种子可以重现原始地形。</p><label>世界种子<input type="text" inputmode="numeric" id="seed" value="'+newSeed()+'" maxlength="9"></label><div class="row">'+button('取消','cancel')+button('确认新建','start',true)+'</div>')
 on('cancel',pause)
 on('start',()=>{
  if(!/^[1-9]\d{0,8}$/.test($('seed').value)){$('seed').value=newSeed();return}
  init(newGame(+$('seed').value));save();close()
 })
}
function cost(o){
 return '<div class="cost">'+Object.entries(o).map(([k,n])=>'<span class="item '+((data.inv[k]||0)<n?'lacking':'')+'">'+pic(k,name(k))+(data.inv[k]||0)+'/'+n+'</span>').join('')+'</div>'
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
 choices('选择地皮',list.map(k=>choice(k,name(k)+' × '+data.inv[k],'铺在裸土上')).join(''),k=>{close();setMode(k)},'sod')
}
const info={wood:'建造、搭桥或给石灶添柴。',fiber:'用来生火和制作帐篷。',stone:'用来建石灶或萤灯。'}
function bag(){
 let list=[...itemOrder,...sods()].filter(k=>data.inv[k])
 if(!list.length){dialog('背包','<p>背包空空。点地上的浆果丛、枯枝和碎石就能收集。</p>','bag');return}
 let html=list.map(k=>choice(k,name(k)+' × '+data.inv[k],k.startsWith('sod')?'点击铺地':info[k]||'食用　'+food[k].map((x,i)=>x?['饱食','生命','精神'][i]+(x>0?'+':'')+x:'').filter(Boolean).join('　'))).join('')
 choices('背包',html,k=>{close();if(food[k])sim.eat(k);else if(k.startsWith('sod'))setMode(k);else build()},'bag')
}
function openBuilding(o){
 const fire=o.t==='fire',tent=o.t==='tent',desc=fire?(o.fuel>0?'还可燃烧 '+Math.ceil(o.fuel)+' 秒':'火已熄灭')+'。木材 × '+(data.inv.wood||0)+'。烤食依次使用蘑菇、胡萝卜或浆果。':tent?'黄昏后可睡到清晨，消耗 20 饱食，恢复 35 生命和 55 精神。':o.t==='bed'?'距离收获还有 '+Math.ceil(o.ready-data.time)+' 秒。':'萤灯整夜照亮周围。'
 let html='<p>'+desc+'</p><div class="choices">'+(fire?'<div class="row">'+button('添柴 ×1','fuel')+(o.fuel?button('烤食物','cook',true):'')+'</div>':'')+(tent?button('睡到天亮','sleep',true):'')+button('收回材料','recover')+'</div>'
 dialog(name(o.t),html,'building');on('recover',()=>{sim.recover(o);close()})
 if(fire){on('fuel',()=>{sim.fuel(o);close()});if(o.fuel)on('cook',()=>{sim.cook();close()})}
 if(tent)on('sleep',()=>{sim.sleep();close()})
}
function map(){
 const {w,p}=data,icons={tent:'#ffe988',fire:'#ff6443',lamp:'#fffad7',bed:'#ffb24f',ripe:'#ffb24f'}
 let set=new Set(),radius=12
 w.seen.forEach((s,i)=>{if(s){set.add(w.tiles[i]);const [x,y]=xy(i);radius=Math.max(radius,Math.abs(x)+Math.abs(y)+2)}})
 dialog('地图 · 第 '+sim.day()+' 天','<canvas id="chart" width="372" height="372" aria-label="已探索的地图"></canvas><div class="route">'+Array.from(set).sort().map(i=>'<span><span class="key" style="background:'+mapColors[i]+'"></span>'+groundNames[i]+'</span>').join('')+'</div><p>白点是你，红点是石灶，黄点是帐篷。点已探索的陆地前往。</p>','map')
 const chart=$('chart'),c=chart.getContext('2d'),g=paint(c,186,186),r=183/radius
 const pos=(x,y)=>[(x-y)*r,(x+y)*r]
 w.seen.forEach((s,k)=>{if(s){let [x,y]=pos(...xy(k));g.poly([x-r-1,y,x,y-r-1,x+r+1,y,x,y+r+1],mapColors[w.tiles[k]])}})
 for(let o of Object.values(w.nodes))if(icons[o.t]){
  let [x,y]=pos(o.x,o.y);g.ellipse(x,y,6,6,'#311f2c');g.ellipse(x,y,5,5,icons[o.t])
 }
 const [a,b]=pos(p.x,p.y);g.ellipse(a,b,5,5,'#151824');g.ellipse(a,b,4,4,'white')
 chart.onclick=e=>{
  const box=chart.getBoundingClientRect(),[u,v]=coords(e.clientX,e.clientY),[l,t]=coords(orient?box.right:box.left,box.top)
  const i=(u-l)/box.width*372-186,j=(v-t)/box.height*372-186
  let x=Math.round((j+i)/(2*r)),y=Math.round((j-i)/(2*r)),k=key(x,y)
  if(!w.seen[k]||!cell(w,x,y)){$('content').querySelector('p').textContent='请选择已经探索过的陆地。';return}
  close();setMode('hand');sim.order(x,y)
 }
}

const tools=[['hand','采集','E'],['dig','铲地','Q'],['sod','铺地','T'],['eat','进食','F'],['build','建造','B'],['bag','背包','I']]
const buttons={hand:()=>setMode('hand'),dig:()=>setMode(mode==='dig'?'hand':'dig'),sod,eat:()=>sim.eat(),build,bag}
$('dock').innerHTML=tools.map(([id,label,key])=>'<button id="'+id+'" title="'+label+' '+key+'"><kbd>'+key+'</kbd>'+pic(id)+label+'<mark hidden></mark></button>').join('')
for(let [id] of tools)on(id,buttons[id])
$('mapBtn').innerHTML=pic('map');$('pauseBtn').innerHTML=pic('pause')
on('mapBtn',map);on('pauseBtn',pause)
$('finger').src=icon('finger')
const bars=[['hp','生命','#ef4a43'],['hunger','饱食','#f9a233'],['mind','精神','#db85ab']]
$('vitals').innerHTML=bars.map(([k,title,col])=>'<div class="meter" title="'+title+'">'+pic(k,title)+'<div class="bar"><i id="'+k+'" style="background-color:'+col+'"></i><b id="'+k+'Num"></b></div></div>').join('')
$('stores').innerHTML=['wood','fiber','stone'].map(id=>'<span title="'+name(id)+'">'+pic(id,name(id))+'<b id="'+id+'"></b></span>').join('')
function setMode(m){sim.stop();mode=m;dirty=true;hud()}
function mark(id,n){
 let b=$(id).querySelector('mark');b.textContent=n;b.hidden=!n
}
function helpStep(){
 guidePos=null;guideId=null
 const {w,p,inv,stats}=data
 if(data.guide===9||mode!=='hand')return ''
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
 if(!stats.eaten){
  if(['fruit','veg','mush','meal'].some(k=>inv[k]))return active('eat','吃点东西，补充饱食')
  return point(['berry'],'点红浆果丛，走近采摘')
 }
 if(!stats.fires){
  if(!(inv.wood>=2))return point(['twig','oak','maple','pine','birch'],'捡枯枝或砍树，收集 2 木材')
  if(!inv.fiber)return point(['grass','reed'],'割一丛干草')
  if(!inv.stone)return point(['stone','rock'],'捡些碎石，准备生火')
  return active('build','建造石灶，点一块空地安家')
 }
 if(!stats.digs)return active('dig','选铲地，点空地取一块地皮')
 if(!stats.laid&&sods().length)return active('sod','把地皮铺回裸土')
 data.guide=9;note('营地已点亮 · 试试造帐篷和菜圃');save();return ''
}
function guide(){
 const f=$('finger')
 if(menu||sim.target||(!guidePos&&!guideId)||pref.reduced){f.hidden=true;return}
 let [w,h]=size(),x,y
 if(guideId){
  let b=$(guideId).getBoundingClientRect()
  ;[x,y]=coords(b.left+b.width/2,b.top+b.height/2)
 }else{
  ;[x,y]=toCss(...view.screen(guidePos.x,guidePos.y));y-=10
  if(x<15||x>w-20||y<68||y>h-100){f.hidden=true;return}
 }
 f.hidden=false;f.style.left=x-8+'px';f.style.top=y-2+'px'
}
function hud(){
 const {p,w,inv}=data,tm=sim.timeOfDay(),here=cell(w,p.x,p.y)
 for(let [id] of bars){
  let v=Math.ceil(p[id]);if($(id+'Num').textContent!==String(v)){
   $(id+'Num').textContent=v;$(id).style.width=v+'%';$(id).parentElement.parentElement.classList.toggle('low',v<24)
  }
 }
 const k=sim.day()+' '+clock(tm)
 if(k!==stamp){stamp=k;$('day').textContent='第 '+sim.day()+' 天';$('hour').textContent=clock(tm)}
 const sky=sim.dark()?'night':'day'
 if($('sky').dataset.sky!==sky){$('sky').src=icon(sky);$('sky').dataset.sky=sky}
 let r=groundNames[here]+(p.torch>0?' · 火把 '+Math.ceil(p.torch)+'s':sim.dark()?sim.lit?' · 安全':' · 黑暗':'')
 if($('region').textContent!==r)$('region').textContent=r
 if(data.guide!==9&&guideTile!==key(p.x,p.y)&&!sim.target){
  guideTile=key(p.x,p.y);dirty=true
 }
 if(!dirty)return
 dirty=false
 for(let id of ['wood','fiber','stone'])$(id).textContent=inv[id]||0
 let sel=mode.startsWith('sod')?'sod':recipes[mode]?'build':mode
 for(let [k] of tools)$(k).classList.toggle('selected',k===sel)
 mark('sod',sods().reduce((n,k)=>n+inv[k],0));mark('eat',itemOrder.slice(0,4).reduce((n,k)=>n+(inv[k]||0),0))
 let txt=helpStep()
 $('guide').innerHTML=txt?txt+'<button id="skip">跳过</button>':''
 if(txt)on('skip',()=>{data.guide=9;dirty=true;save()})
 let tell=mode==='dig'?(sods().length?'继续铲地，或选铺地填回裸土':'点空地铲起地皮'):mode.startsWith('sod')?'点裸土铺上'+name(mode):mode==='bridge'?'在水面铺设栈桥':mode==='hand'?'':'点空地建造'+name(mode)
 $('active').innerHTML=mode==='hand'?'':pic(mode)+tell+'<button id="cancelMode">取消</button>'
 if(mode!=='hand')on('cancelMode',()=>setMode('hand'))
}
function showTooltip(){
 const a=view.focus,tip=$('tip')
 if(menu||!a||!a.t||mode!=='hand'){if(tip.textContent)tip.textContent='';return}
 const title=(treeTypes.includes(a.t)?'砍伐 ':a.t==='rock'?'开采 ':['fire','tent','bed','lamp'].includes(a.t)?'查看 ':'')+name(a.t)
 if(tip.textContent!==title)tip.textContent=title
 let [x,y]=toCss(...view.screen(a.x,a.y))
 tip.style.left=clamp(x+16,6,size()[0]-tip.offsetWidth-6)+'px';tip.style.top=clamp(y-44,6,size()[1]-45)+'px'
}
function action(){
 const o=sim.nearby()
 if(o){setMode('hand');sim.order(o.x,o.y)}else note('走近树木、石块或植物')
}
game.addEventListener('pointerdown',e=>{unlocked=true;if(!menu&&e.target!==$('pauseBtn'))data.started=true},true)
window.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT')return
 let k=e.key.toLowerCase()
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(menu){if(k==='escape'||k==='m'&&menu==='map'||k==='b'&&menu==='build'||k==='i'&&menu==='bag')close();return}
 if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault()
 if(k==='escape')return mode!=='hand'||sim.target?setMode('hand'):pause()
 unlocked=true;data.started=true
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){pressed.add(k);return}
 const f=({' ':action,e:action,q:buttons.dig,t:sod,f:buttons.eat,b:build,i:bag,m:map})[k]
 if(f)f()
})
window.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()))
function direction(){
 if(joy)return joy
 const has=(k,u)=>+(pressed.has(k)||pressed.has(u)),x=has('d','arrowright')-has('a','arrowleft'),y=has('s','arrowdown')-has('w','arrowup')
 return x||y?[x+y,y-x]:null
}
function zoom(value){pref.zoom=clamp(value,.7,2.75);view.resize(...size(),pref.zoom)}
const span=()=>{let [a,b]=pts.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.onwheel=e=>{e.preventDefault();zoom(pref.zoom*Math.exp(-e.deltaY*.0013));savePref()}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(menu)return
 if(e.button===2){setMode('hand');return}
 canvas.setPointerCapture(e.pointerId);const a=coords(e.clientX,e.clientY);pts.set(e.pointerId,a)
 if(pts.size===1){drag=a;gesture='tap'}
 if(pts.size===2){gesture='pinch';zoom0=pref.zoom;startDist=Math.max(1,span());joy=null;$('stick').style.display='none'}
}
canvas.onpointermove=e=>{
 if(menu)return
 const [x,y]=coords(e.clientX,e.clientY)
 if(e.pointerType==='mouse')view.hover(local(e.clientX,e.clientY))
 if(!pts.has(e.pointerId))return
 pts.set(e.pointerId,[x,y])
 if(gesture==='pinch'){if(pts.size===2)zoom(zoom0*span()/startDist);return}
 if(!drag)return
 const a=x-drag[0],b=y-drag[1],d=Math.hypot(a,b),stick=$('stick')
 if(d>10)gesture='stick'
 if(gesture==='stick'){
  joy=d>5?[a+b,b-a]:null
  stick.style.cssText='display:block;left:'+drag[0]+'px;top:'+drag[1]+'px'
  const f=Math.min(1,32/(d||1));stick.firstElementChild.style.transform='translate('+a*f+'px,'+b*f+'px)'
 }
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
canvas.onpointerup=e=>{
 if(!pts.has(e.pointerId))return
 if(gesture==='tap'&&!menu){const a=tappedObject(e);sim.order(a.x,a.y,mode)}
 if(gesture==='pinch')savePref()
 pts.delete(e.pointerId)
 if(!pts.size){gesture=null;drag=null;joy=null;$('stick').style.display='none'}
}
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
 if(!document.hidden&&!menu){
  const dt=advance(sim,seconds,direction(),()=>!!menu)
  view.frame(dt,mode,pref.reduced)
  hud();guide();showTooltip()
  if(notes>0&&(notes-=dt)<=0)$('message').textContent=''
  if(gainTime>0){
   gainTime-=dt
   if(gainTime<=0)$('floater').textContent=''
   else{let [x,y]=toCss(...view.screen(data.p.x,data.p.y));$('floater').style.cssText='left:'+x+'px;top:'+(y-35*size()[1]/canvas.height-21*(1.4-gainTime))+'px;opacity:'+Math.min(1,gainTime*2)}
  }
  if(data.time-lastSave>7)save()
  if(!menu&&sim.byFire&&document.hasFocus())audio('fire');else if(sounds.fire&&!sounds.fire.paused)sounds.fire.pause()
 }
 requestAnimationFrame(frame)
}
init(data||newGame(/^[1-9]\d{0,8}$/.test(seed)?+seed:newSeed()))
if(warn)note(warn)
if(badSave){
 dialog('存档无法读取','<p>旧档仍保留在浏览器中。刷新可重试，也可以明确选择开始新世界。</p><div class="row">'+button('刷新','retry')+button('新世界','fresh')+'</div>','recovery',true)
 on('retry',()=>location.reload());on('fresh',()=>{badSave=false;close();save()})
}
requestAnimationFrame(frame)
