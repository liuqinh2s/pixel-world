import {homeUI} from './home-ui.js'
import {isPart,furnishing,currentHouse,beside} from './homestead.js'
import {roomUI} from './room.js'
import {ruin,repairs} from './relief.js'
import {trails} from './paths.js'
import {panStatus} from './tide.js'
import {nightWatch,watchStatus} from './watch.js'
import {putAwayTorch} from './gear.js'
import {storage} from './storage.js'
import {creation,groundMenu} from './fieldbook.js'
import {stationTier,boxSize,weapons,armor} from './arsenal.js'
import {openSlot,SlotChanged} from './archive.js'
import {landing} from './afterlife.js'
import {supplied,shore} from './farm.js'
import {nest,tradeFor,bugItem,sortedSeed,housing,exchange} from './wilds.js'
import {makeSound} from './sound.js'
import {canCarry} from './carry.js'
import {source,vein,veinNames} from './materials.js'
import {maxFuel,burnRate,isHearth,levels,fireLevel,fuelValues,quickFuel,worth,kindling} from './hearth.js'
import {backpack,hint,available} from './backpack.js'
import {life,condition,placeable,hammerable} from './gear.js'
import {workshop} from './workshop.js'
import {wardrobeUI} from './wardrobe.js'
import {swatch} from './fitting.js'
import {restoreStyle} from './looks.js'
import {key,cell,at,pathTo,groundNames,treeTypes,clamp,axes,iso,setProjection} from './world.js'
import {newGame,homesteadStart,DAY,DUSK,session,advance,saveData,loadData,clock,name,food,recipes} from './game.js'
import {createView} from './view.js'
import {icon,pic,gauge} from './icons.js'
import {showAtlas} from './atlas.js'
import {gestures,pencil,coordinates,reelGuard} from './controls.js'
import {campUI} from './camp.js'
import {missionButton,nightAdvice,openJournal} from './journal-ui.js'
import {seasonNames,weatherNames,treeSeeds} from './seasons.js'

const $=id=>document.getElementById(id),game=$('game'),canvas=$('world'),overlay=$('overlay')
const params=new URL(location.href).searchParams
const worlds=[
 ['main','主存档',''],['haven','溪居存档','?slot=haven&seed=731'],['dawn','星港存档','?slot=dawn&seed=38'],['rime','霜林存档','?slot=rime&seed=38'],['delta','苇湾存档','?slot=delta&seed=38'],['trail','猎径存档','?slot=trail&seed=731'],['bloom','花野存档','?slot=bloom&seed=731'],
 ['pack','荒野存档','?slot=pack'],['marsh','萤湾存档','?slot=marsh'],
 ['shore','湖畔存档','?slot=shore&seed=731'],['maple','金枫存档','?slot=maple&seed=731',2],
 ['embers','林火存档','?slot=embers&seed=731',1],['winter','初雪存档','?slot=winter',3],['summer','盛夏存档','?slot=summer',1]
]
const slot=params.get('slot'),wildSlot=slot==='bloom'||slot==='wild'
const [slotId,slotLabel,,firstSeason=0]=worlds.find(([id])=>id===(wildSlot?'bloom':slot))||worlds[0]
// Keep the legacy 'wild' key separate from 'bloom'.
const STORE='pixelworld.v1'+(slotId==='main'?'':'.'+slot),settings=STORE+'.preferences'
const styleKey=STORE+'.wardrobe'
const newSeed=()=>Math.floor(Math.random()*99999999)+1
let gains=new Map(),camp,houseUI,field,sketch=[], landscape=false,orientationChoice=null
let zoomPending=false
let pref={iso:false,sound:true,voice:true,reduced:false,zoom:1},warn='',badSave=false
let seed=params.get('seed')||(['dawn','rime','delta'].includes(slotId)?'38':['main','shore'].includes(slotId)?'':'731')
let data,sim,view,mode='hand',last=performance.now(),lastSave=0,dirty=true,stamp='',gainTime=0,notes=0,menu='',orient=false
const pressed=new Set()
let joy,guideId,guidePos,guideTile,engaged=false,phase='',talkTime=0,talkText='',recentTarget=false
const archive=await openSlot(STORE,loadData)
data=archive.data;badSave=archive.broken
if(archive.recovered)warn='已从上一次备份恢复'
try{Object.assign(pref,JSON.parse(localStorage.getItem(settings)||'{}'))}catch{}
try{if(!archive.external)restoreStyle(data,localStorage.getItem(styleKey))}catch{}
setProjection(pref.iso)
const mix=makeSound(pref)
function silence(){
 if(talkTime){talkTime=0;$('speech').hidden=true;mix.hush()}
}
function quiet(){silence();mix.quiet()}
let rooms,solo,boxView
let changedElsewhere=false
function saveActive(){if(engaged)save()}
async function save(){
 if(rooms?.active)return rooms.write()
 if(changedElsewhere||badSave||!data)return false
 data.p.hand=available(data,mode)?mode:'hand'
 lastSave=data.time
 try{
  await archive.write(saveData(data,true));return true
 }catch(err){
  if(err instanceof SlotChanged){
   if(!changedElsewhere){
    changedElsewhere=true
    dialog('另一页已保存新进度','<p>本页已暂停保存，避免覆盖同一存档。请关闭另一个游戏页面，再读取最新进度。</p><div class="row">'+button('读取最新进度','reloadSlot',true)+'</div>','conflict',true)
    on('reloadSlot',()=>location.reload())
   }
  }else note('进度保存失败，请检查浏览器存储空间')
  return false
 }
}
function savePref(){try{localStorage.setItem(settings,JSON.stringify(pref))}catch{}}
function note(text){$('message').textContent=text;notes=2.6}
let impact
function handle(type,o){
 if(type==='impact'){
  if(!pref.reduced){
   const len=Math.hypot(o.x,o.y)||1,amp=o.strong?3:2
   impact={x:amp*(o.x/len||(!o.y?1:0)),y:amp*o.y/len,until:performance.now()+(o.strong?48:37)}
  }
  return
 }
 if(type==='say'){
  mix.say(o);talkTime=3.6;talkText=o.text;$('speech').textContent='';$('speech').hidden=false
  return
 }
 if(type!=='sound'&&type!=='burst'&&type!=='note')dirty=true
 switch(type){
 case 'note':note(o.text);break
 case 'sound':
  // World ambience is paused behind a menu. Let a successful transaction
  // sound on this input, before the menu closes and simulation resumes.
  if(menu&&!document.hidden)mix.focus()
  mix.play(o.id);break
 case 'gain':{
  let n=$('floater')
  if(gainTime<.95)gains.clear()
  gains.set(o.id,(gains.get(o.id)||0)+o.n)
  n.innerHTML=[...gains].slice(-3).map(([id,count])=>'<span class="item">'+pic(id)+'+'+count+' '+name(id)+'</span>').join('')
  gainTime=1.4;break
 }
 case 'torchOut':if(mode==='torch')mode=data.p.hand='hand';dirty=true;break
 case 'terrain':view.reset(o);break
 case 'burst':view.burst(o);break
 case 'save':save();break
 case 'use':openBuilding(o);break
 case 'fixture':if(!menu)houseUI.fixture(o);break
 case 'broken':if(mode===o.id&&!data.inv[mode])mode='hand';break
 case 'catch':view.catchFish(o);break
 case 'friend':view.befriend(o);break
 case 'death':death();break
 case 'return':
  game.classList.remove('spirit');$('beyond').hidden=true;mode='hand';dirty=true;view.recenter()
  note(rooms?.active?'已回到营地': '第 '+sim.day()+' 天 · 清晨醒来'+(data.loot.some(a=>a.grave)?'，点遗物标记找回背包':''));break
 case 'resetMode':mode=data.p.hand='hand';putAwayTorch(data);data.p.umbrella=data.p.lantern=false;break
 }
}
function init(d,connected){
 boxView=null;impact=null;sketch=[]
 data=d;sim=connected||session(data,handle);view=createView(canvas,sim,$('weatherRim'));lastSave=d.time
 field=workshop({sim,setMode,button,on,dialog,close,note})
 camp=campUI({sim,button,dialog,close,choice,cost,on,setMode})
 houseUI=homeUI({sim,view,button,dialog,on,close,showBox,camp,cost,note,dress,setMode})
 talkTime=0;$('speech').hidden=true;pack.toggle(false)
 $('floater').textContent='';$('message').textContent='';gains.clear();gainTime=0;notes=0
 updatePortrait()
 engaged=false;mode=d.p.lantern?'lantern':d.p.umbrella?'umbrella':d.p.hand&&available(d,d.p.hand)?d.p.hand:'hand';dirty=true;stamp='';resize();hud()
 if(d.dead)death()
 else{game.classList.remove('spirit');$('beyond').hidden=true}
}
function updatePortrait(){
 swatch($('portrait').querySelector('canvas'),data.p.look,true)
}
let prior=''
const tryOn=wardrobeUI({rotated:()=>orient,reduced:()=>pref.reduced,async finish(look,closet){
 if(look){
  const prev={look:data.p.look,closet:data.p.closet}
  Object.assign(data.p,{look,closet})
  if(!await save()){Object.assign(data.p,prev);return changedElsewhere}
  if(rooms?.active)rooms.send('look',look)
  else try{localStorage.setItem(styleKey,JSON.stringify({seed:data.w.seed,look,closet}))}catch{
   try{localStorage.removeItem(styleKey)}catch{}
  }
  updatePortrait()
 }
 if(location.hash==='#wardrobe')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 menu=prior;last=performance.now()
 if(look){
  close()
  note('造型已保存')
 }else if(!prior)close()
 return true
}})
function dress(){
 if(changedElsewhere||badSave||data.dead||!['','pause'].includes(menu))return
 prior=menu;menu='wardrobe';release();quiet()
 $('finger').hidden=true;tryOn(data.p)
}
on('portrait',dress)
window.addEventListener('storage',e=>{
 if(e.key===styleKey&&restoreStyle(data,e.newValue))updatePortrait()
})
function size(){return orient?[innerHeight,innerWidth]:[innerWidth,innerHeight]}
function updateScreen(){
 const full=!!(document.fullscreenElement||document.webkitFullscreenElement||landscape)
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
 release();pack.layout();dirty=true;zoomPending=false;view.resize(w,h,pref.zoom);view.frame(0,mode,pref.reduced)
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
 pressed.clear();touch.reset();sim?.reel(false);pack.cancel();boxView?.cancel()
 $('stick').style.display='none';$('tip').textContent='';view?.hover(null)
}
function close(){
 if(rooms?.joining||badSave||changedElsewhere||data?.dead&&!rooms?.active)return
 if(menu==='lobby'&&location.hash.startsWith('#camp='))history.replaceState(null,'',location.pathname+location.search)
 overlay.hidden=true;menu='';release();boxView=null;mix.focus();last=performance.now();dirty=true
}
function dialog(title,html,id='other',locked=false){
 if(changedElsewhere&&id!=='conflict')return
 const opening=overlay.hidden
 boxView?.cancel();boxView=null
 menu=id;overlay.dataset.menu=id;pack.toggle(false);release();if(opening){quiet();if(id!=='pause'&&!locked){mix.focus();mix.play('page')}}
 const glyph={house:'lodge',storage:'chest',ground:'bag',pause:'pause',slots:'tent',build:'make',map:'map',trails:'study',journal:'study',watch:'star',pot:'pot',hearth:'fire',lobby:'campfire',building:'hammer'}[id]
 overlay.hidden=false;$('paneltitle').innerHTML=glyph?pic(glyph):'';$('paneltitle').append(title);$('close').hidden=locked
 $('content').innerHTML=html;$('content').scrollTop=0;$('finger').hidden=true
}
function button(text,id,primary=false){return '<button id="'+id+'" class="'+(primary?'primary':'')+'">'+text+'</button>'}
function on(id,f){$(id).onclick=f}
on('close',close);overlay.onpointerdown=e=>{if(e.target===overlay)close()}
function death(){
 engaged=true;pack.toggle(false);release();mode='hand';menu='';overlay.hidden=true
 talkTime=0;$('speech').hidden=true;notes=0;$('message').textContent='';gainTime=0;$('floater').textContent=''
 game.classList.add('spirit');$('beyond').hidden=false
 $('cause').textContent='第 '+sim.day()+' 天 · '+data.dead
 $('revive').hidden=true
}
function returnToCamp(){if(data.dead&&data.p.spirit.age>=2.3){data.p.spirit.returning=true;rooms?.send('revive')}}
on('revive',returnToCamp)
const ownGrave=b=>b.grave&&(!rooms?.active||String(b.grave).startsWith(data.member+'-')||data.member==='host'&&typeof b.grave==='number')
on('lost',()=>{
 const d=data.loot.findLast(ownGrave)
 if(d&&!data.dead)sim.collect(d)
})
function graveUI(){
 const s=data.p.spirit
 if(s){
  $('revive').hidden=s.age<2.3
  const dest=landing(data).t==='lamp'?'星露灯':landing(data).t==='tent'?'帐篷':landing(data).t==='lodge'?'溪木大屋':'起点'
  $('revive').textContent=s.returning?'飞往'+dest+'…':'乘气球去'+dest
  $('ghostHelp').textContent=s.age<2.3?'':'落地后循箭头找回遗物'
 }
 const d=!s&&data.loot.findLast(ownGrave),el=$('lost')
 el.hidden=!d
 if(d){
  const [x,y]=view.screen(d.x,d.y),[u,v]=view.screen(data.p.x,data.p.y)
  const dir='→↘↓↙←↖↑↗'[(Math.round(Math.atan2(y-v,x-u)*4/Math.PI)+8)%8]
  el.textContent='遗物 '+dir+' '+Math.ceil(Math.hypot(data.p.x-d.x,data.p.y-d.y))+' 格'
 }
}
function pause(){
 if(changedElsewhere)return
 if(rooms?.active){
  dialog(rooms.owner?'全员暂停':'联机菜单','<p>'+(rooms.owner?'全员进度保存在房主的浏览器。':'世界仍在运行，留意周围的危险。')+'</p><div class="choices">'+button('继续游戏','resume',true)+button('好友联机 · 房间与成员','openRoom')+button('捏人换装','dressPause')+'<div class="row">'+button('声音 '+(pref.sound?'开':'关'),'sound')+button('人声 '+(pref.voice?'开':'关'),'voice')+'</div><div class="row">'+button('动效 '+(pref.reduced?'精简':'完整'),'motion')+button(landscape?'退出全屏':'横屏全屏','full')+'</div></div>','pause')
  on('resume',close);on('openRoom',()=>rooms.open());on('dressPause',dress);on('full',fullScreen)
  for(const [id,key] of [['sound','sound'],['voice','voice'],['motion','reduced']])on(id,()=>{pref[key]=!pref[key];savePref();pause()})
  if(rooms.owner)save()
  return
 }
 dialog('暂停 · '+slotLabel,'<p>世界种子 '+data.w.seed+'　<span id="savedState">正在保存</span></p><div class="choices">'+
 button(pic('day')+'继续游戏','resume',true)+button(pic('study')+'任务与成就','questPause')+button(pic('campfire')+'好友联机 · 最多 4 人','openRoom')+button(pic('hood')+'捏人换装','dressPause')+'<div class="row">'+button('声音 '+(pref.sound?'开':'关'),'sound')+button('人声 '+(pref.voice?'开':'关'),'voice')+'</div><div class="row">'+button('动效 '+(pref.reduced?'精简':'完整'),'motion')+button('生存手册','help')+'</div><div class="row">'+button('切换横竖屏','rotate')+button('情景开局与存档','slots')+'</div><div class="row">'+button(landscape?'退出全屏':'横屏全屏','full')+button(iso?'改用正交俯视':'对比菱形视角','projection')+'</div><div class="row">'+button('新手指引','again')+button('新世界','new')+'</div></div>','pause')
 on('openRoom',()=>rooms.open())
 const state=$('savedState')
 save().then(ok=>state.textContent=ok?'已保存在此浏览器':'进度暂未保存')
 on('dressPause',dress);on('questPause',missions)
 on('slots',()=>{
  dialog('情景开局与存档','<p>全部玩法在主存档均可体验。溪居开局自带大屋和扩建材料，星港从湖边春日开始，各存档进度独立。当前为'+slotLabel+'。</p><div class="choices">'+worlds.map(([id,label])=>button(label,id+'Slot',label===slotLabel)).join('')+button('返回','prev')+'</div>','slots')
  on('prev',pause)
  for(const [id,label,dest] of worlds)on(id+'Slot',async()=>{
   if(label===slotLabel)return close()
   if(await save())location.href=location.pathname+dest
   else if(!changedElsewhere)dialog('进度暂未保存','<p>请检查本机存储空间后重试。</p>')
  })
 })
 on('resume',close);on('voice',()=>{pref.voice=!pref.voice;savePref();pause()});on('sound',()=>{pref.sound=!pref.sound;savePref();pause()})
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
 dialog('生存手册','<p>在营造台的「营地」页做溪木大屋。点地选址，家门前要留一格。点屋进门，点床睡觉，点柜子收纳。扩建厨房后，水管接上任意外墙即可免柴做饭。</p><p>点空地走过去，拖动控制方向，双指缩放。竖屏时快捷栏在底边，横屏时在左边。点背包图标展开。点物品拿起，再点一次放下。拖到别的格子可换位，拖到地面放下这一格的整叠物品。同一格能放多种物品，点物品堆可挑选或全部拾取。</p>'+
 '<p>捡枯枝得树枝，捡碎石得燧石，做石斧，拿斧点树。选石镐点岩石。金光一闪时再点目标能重击。点掉落物捡起这次砍伐或开采的收获。满包也能制作，装不下的成品留在脚边。</p>'+
 '<p>打开箱子，点物品存取，拖到目标格换位或叠放。长按可拆分，也可以开「点选移位」依次点两格。点「存入同类」会优先补满箱里已有的堆叠，两边的「整理」各管一边。格子左侧的色柱越短，食物越接近变质。绿色新鲜，黄色优先吃，红色即将变质。一叠食物以最早变质的那份为准。</p>'+
 '<p>选中食物点自己吃，选浆果或胡萝卜点野兔交朋友。选干草、木材等点石灶添柴，空手点石灶能看燃料和火势。拿生食点火烤熟。照食谱放 2 至 4 份食材。接通水管省一根柴，焖煮快些。出锅后点锅直接取餐。</p>'+
 '<p>夜里只看得清脚下。拿起火把照明，收回背包保留剩余时长，点树木、草和木建筑引火。清掉一整圈可燃物，包括树桩，防止火势蔓延。夏日烈阳下会反复起火，先用水壶、粪肥或冰块灭火。空手只能拍灭烟点，扣 5 生命。水雾塔接管或添柴后，记得手动开机。</p>'+
 '<p>雨水会消耗炉火和火把。湿度到 35% 后砍树、开矿可能脱手。靠火能烘干。烧焦的树桩能收木炭。选树种后点空地连种，也可以拖出一排。</p>'+
 '<p>用铲子先铲地皮，再铲裸土挖沟得到土块。也能拖一条线连续开沟。选土块回填，再铺地皮。铲子可以挖掉树桩。用石锤拆建筑和栈桥，只掉部分材料。</p>'+
 '<p>按 J 看兽踪与四季灯塔。每三天的黄昏要守营，第二年有赤翎鸢、秋雾和霜背兽。闪开锁定圈，再用近战打出青光反击。头身减伤合计上限 80%。</p>'+
 '<p>生鲜存 5 天，料理存 8 天，蜂蜜不限期。先吃最早过期的，过期后成为粪肥。二阶冰窖能把剩余期限延长至四倍。</p>'+
 '<p>做营造台，放到空地，靠近它制作雨伞、钓竿、水轮泵和木舟。绿条表示耐久。选雨伞撑开，拿壶点水面装水，点地浇水。选木舟点水边下水，再点陆地收船。</p>'+
 '<p>拿钓竿点水面，鱼漂下沉时按住收线，松手回退，指针留在绿色区。冬天能走上冰面，下竿时自动凿冰。</p>'+
 '<p>在「制作」的「工具」页做捕虫网。晴天捕蝶，在生长中的庄稼旁放飞授粉。采雏菊得雏菊种和花瓣。用一只野蜂、三份花瓣、一块木板和一根绳子造蜂箱，周围留花。傍晚取蜜，石锤拆箱。</p>'+
 '<p>黄昏去暗处的芦苇边捉萤火虫，做手提灯。提灯拿起就亮，收起后不耗耐久。夜里灯光能挡住林蛛、洞蝠和霜风。</p>'+
 '<p>在「工具」里做石锤，选中后点风车锯坊、育种温室或潮汐码头拆除。靠近潮轮工坊，在「营地」里学做风车锯坊和育种温室。给工位接水，首次制作就能把新图纸分享给队友。</p>'+
 '<p>拿两根木材到风车锯坊锯板，拿鲜蔬到育种温室留种，拿两根芦苇秆到潮汐码头收鱼。接通水管，产量翻倍，间隔从 30 秒缩短为 12 秒。</p>'+
 '<p>制作 → 农耕。用石锄开垦空地，割草拿种，播种后拿壶点水面装水，再点田浇水。缺水停长，雨水能补水。石镐能把空田还原。</p>'+
 '<p>在湖岸或活水沟旁摆水轮泵，拖动输水管，沿直边接洒水器。管中亮蓝表示通水。守圃装配点和灯塔底座也要接通水管才能灌溉。收种机要紧挨箱子，箱满时作物保留在田里。</p>'+
 '<p>白天走近帆角鹿，拿梳绒耙点落绒。潮羽鸥起飞会掉羽毛。用风籽网收集杂种子，水选槽在春夏秋冬依次筛出番茄、玉米、南瓜和雪萝卜种子。做野外手册，查看土壤、树荫和生物习性。</p>'+
 '<p>靠近石灶恢复精神，饱食超过 55 时还能回血。霜风走直线，横向跑开或在它靠近时点一下，消耗 3 精神打散。灯火和通水管道边可以避风。倒下后，气球优先送你到 24 格内亮着的星露灯。黄昏后可以进帐篷过夜。</p>'+
 '<p>点生物攻击，按住右下按钮或 F 连击。未选武器时可以出拳。敌人蓄力时走开，再回身追击。白天空手抽蛛丝，拿武器攻破蜘蛛巢可得蛛丝和甲壳，小心林蛛。</p><p>随身 15 格，帆布背包另加 8 格。背包与护甲占同一个位置，卸下的背包保留扩展格物品。点装备取下，点空位制作。</p><p>键盘移动 WASD，数字键选格，空格互动，B 制作，I 背包，M 地图，C 换装，Esc 取消或暂停。</p><div class="row">'+button('返回','back')+'</div>')
 on('back',pause)
}
function newWorld(){
 dialog('新世界','<p>这会替换当前的'+slotLabel+'，其他存档不受影响。相同种子可以重现原始地形。</p><label>世界种子<input type="text" inputmode="numeric" id="seed" value="'+newSeed()+'" maxlength="9"></label><label>起始季节<select id="season"><option value="0">春季</option><option value="1">夏季</option><option value="2">秋季</option><option value="3">冬季</option></select></label><div class="row">'+button('取消','cancel')+button('确认新建','start',true)+'</div>')
 on('cancel',pause)
 on('start',async()=>{
  if(!/^[1-9]\d{0,8}$/.test($('seed').value)){$('seed').value=newSeed();return}
  init((slotId==='haven'?homesteadStart:newGame)(+$('seed').value,+$('season').value))
  if(await save())try{localStorage.removeItem(styleKey)}catch{}
  close()
 })
}
function cost(o,labels=false){
 return '<div class="cost">'+Object.entries(o).map(([k,n])=>{
  const have=data.inv[k]||0
  return '<span class="item '+(have<n?'lacking':'')+'">'+pic(k,name(k))+(labels?name(k)+' ':'')+have+'/'+n+'</span>'
 }).join('')+'</div>'
}
function choice(k,title,desc,extra='',dim=false){
 return '<button data-item="'+k+'" class="'+(dim?'dim':'')+'"><span class="art">'+pic(k)+'</span><div>'+title+extra+'<small>'+desc+'</small></div></button>'
}
function showBox(o){
 boxView=storage({sim,o,dialog,on,button,coords,close,refresh:()=>{dirty=true;pack.render()}})
}
function build(table=sim.benchNear(),tab=table?'tech':'hand',select=''){
 if(data.p.aboard)return note('先上岸再制作')
 creation({sim,table,tab,select,watch:openWatch,dialog,choice,button,cost,on,close,setMode,refresh:()=>{dirty=true;pack.render()}})
}
function openBuilding(o){
 if(ruin(o)){
  const id=ruin(o),need=repairs[id],ok=sim.plenty(need)
  dialog(name(id)+' · 火后修缮','<p>原地修好可以继续使用。'+(id==='chest'?'落在原处的物品会收回箱内。':'')+'用石锤拆除仅掉落部分修缮材料。</p>'+cost(need,true)+'<div class="row">'+button('清掉残骸取炭','clearRuin')+button(ok?'原地修好':'缺少材料','repair',ok)+'</div>','building')
  $('repair').disabled=!ok
  on('repair',()=>{close();sim.repair(o)})
  on('clearRuin',()=>{
   dialog('清掉残骸？','<p>取炭后无法修缮这座'+name(id)+'。</p><div class="row">'+button('取消','leaveRuin')+button('取炭','confirmCoal')+'</div>','building')
   on('leaveRuin',close);on('confirmCoal',()=>{close();sim.clearRuin(o)})
  })
  return
 }
 if(o.t==='pan'){
  const c=data.w.eco.cuts[key(o.x,o.y)]
  dialog('淘金筛','<p>'+panStatus(data.w,c)+'</p><div class="row">'+button('取回两块碎石','cancelPan')+button('继续淘洗','resumePan',true)+'</div>','building')
  on('resumePan',close);on('cancelPan',()=>{sim.withdraw(o.x,o.y);close()});return
 }
 if(stationTier[o.t])return build(o)
 if(boxSize[o.t])return showBox(o)
 if(o.t==='rack')return note('用石锤拆除训练架')
 if(o.t==='sprinkler')return hearthMenu(o)
 if(housing.includes(o.t)){
  const water=supplied(data.w,o)
  const inputs=o.t==='hareHouse'?['veg','tomato','corn','pumpkin','turnip']:[exchange[o.t][0]]
  const tip=water?'管网供水 · 双倍产量 · 每 12 秒加工一次':'每 30 秒加工一次。将水泵或通水的管道接到直边可增产。'
  const rows=inputs.map(k=>{
   const [,cost,id,n]=tradeFor(o.t,k),have=data.inv[k]||0
   return '<button data-mill="'+k+'" '+(have<cost?'disabled':'')+'>'+pic(k)+'<div>'+name(k)+' ×'+cost+' → '+name(id)+' ×'+(water?n+1:n)+'<small>背包中有 '+have+' 份'+name(k)+'</small></div>'+pic(id)+'</button>'
  }).join('')
  dialog(name(o.t),'<p>'+tip+'</p><div class="choices">'+rows+'</div>','building')
  for(const b of $('content').querySelectorAll('[data-mill]'))b.onclick=()=>{close();sim.order(o.x,o.y,b.dataset.mill)}
  return
 }
 if(o.t==='trap'||o.t==='cage'){
  const cage=o.t==='cage',water=supplied(data.w,o),open=water||!data.w.eco.ice&&shore(data.w,o.x,o.y)
  const legacy=o.bird||o.bait,ready=!cage&&!(o.again>data.time)
  if(legacy||ready){sim.takeBird(o);return}
  if(!cage)return note('风籽网 · '+Math.ceil(o.again-data.time)+' 秒后可收取两颗杂种子')
  const tip='杂种子 ×1 → '+name(sortedSeed(sim.sky.season))+' ×'+(water?2:1)+'<br>'+(water?'管网供水，双倍产量':open?'岸边水选，接通管网可增产':'请接通管网，或建在未封冻的水边')
  dialog(name(o.t),'<p>'+tip+'</p><div class="row"><button id="sift" '+(data.inv.seed&&open?'':'disabled')+'>'+pic('seed')+'筛种 · 还有 '+(data.inv.seed||0)+' 颗</button></div>','building')
  on('sift',()=>{close();sim.order(o.x,o.y,'seed')})
  return
 }
 if(o.t==='bed')return camp.fields(o)
 if(o.t==='pot')return camp.kitchen(o)
 if(isHearth(o.t))return hearthMenu(o)
 const tent=o.t==='tent'
 const nap=sim.timeOfDay()<DUSK,underSiege=sim.watch.danger()
 const flood=underSiege&&sim.watch.forecastType()==='flood'
 const hold=flood?'春汛结束后才能入睡。去水柱旁站稳 1 秒堵漏。':'兽袭结束后才能入睡。点兽踪查看对策。'
 const desc=tent?(underSiege?hold:(o.torn?'帐篷破损 · 休息前消耗 3 干草修补。':'')+'夜宿恢复 35 生命和 55 精神。'+(sim.watch.r.next===sim.day()?sim.watch.watch()+'，看兽踪备战。':'')):'灯光能挡住霜风。嵌晶后可接应附近的救援气球。'
 let html='<p>'+desc+'</p><div class="choices">'+(o.t==='lamp'?field.lamps(o):'')+(tent&&rooms?.active?'<p>联机时共用昼夜，无法跳过时间。</p>':tent?button(underSiege?(flood?'查看春汛 · 前往堵漏':'兽踪与机芯 · 准备守夜'):(nap?'睡到黄昏':'睡到天亮')+' · 饱食 −'+sim.watch.cost(nap),'sleep',true):'')+'</div>'
 dialog(name(o.t),html,'building')
 if(o.t==='lamp')field.wire(o)
 if(tent&&!rooms?.active)on('sleep',underSiege?openWatch:()=>{if(sim.timeOfDay()<DUSK)sim.nap(o);else sim.sleep(o);close();hud()})
}
// Keep each cell anchored while the fire menu is open. Repeated taps on the
// last piece of grass must not spend the next item or recover the stove.
function hearthMenu(o,confirm='',items=Object.keys(fuelValues).filter(id=>data.inv[id]>0),scroll=0){
 const capacity=maxFuel(o),rate=burnRate(sim.sky),temporary=o.t==='campfire',machine=o.t==='sprinkler'
 const level=fireLevel(o.fuel),band=levels[level],left=capacity-o.fuel,full=left<1
 const seconds=id=>Math.max(0,Math.min(Math.floor(left),worth(data,id)))
 const status=machine?
  '<p>半径 4 格内自动喷雾灭火。'+(supplied(data.w,o)?'管网供水中，不耗燃料。':'未接水管，开机消耗燃料。')+'</p><div class="row">'+button(o.off||!o.fuel&&!supplied(data.w,o)?'开机':'关机','power',true)+button('查看覆盖范围','coverage')+'</div>':
  '<div class="hearthState">'+pic(level?'fire':'ashes')+'<div><b>'+band.title+'　'+Math.ceil(o.fuel)+' / '+capacity+' 秒</b>'+
  '<div class="heatGauge" aria-hidden="true">'+levels.slice(1).map((_,i)=>'<i class="'+(level>i?'hot':'')+'"></i>').join('')+'</div></div>'+
  '<span>'+(level?'照亮 '+band.radius+' 格':'可重新点火')+'</span></div>'+
  (rate>1?'<p>雨中消耗 ×'+rate+' · 预计还能烧 '+Math.ceil(o.fuel/rate)+' 秒</p>':'')+
  (temporary?'<p>普通燃料自动分批添入。烧装备和制成品达到 100 秒会溅出火星。</p>':'')
 const fuelButton=id=>{
  const n=data.inv[id]||0
  return '<button data-fuel="'+id+'"'+(!n||full?' disabled':'')+'>'+pic(id)+'<span>'+name(id)+' ×'+n+'</span><b>'+(!n?'用完了':full?'已满':'+'+seconds(id)+' 秒')+'</b></button>'
 }
 const list=items.filter(quickFuel).map(fuelButton).join(''),gear=items.filter(id=>!quickFuel(id)).map(fuelButton).join('')
 const hint=full?'燃料已满':list?'点一份燃料添柴':'捡些树枝或采干草就能添柴'
 const body=confirm?
  '<div class="dish">'+pic(confirm)+'<div>烧掉一件'+name(confirm)+'？<small>增加 '+seconds(confirm)+' 秒，物品无法收回。</small></div></div><div class="row">'+button('返回','goBack')+button('确认烧掉','consume',true)+'</div>':
  status+'<p>'+hint+(machine?'。':'。拿生食点火可以烘烤。')+'</p>'+
  (list?'<div class="pantry fuels">'+list+'</div>':'')+
  (gear?'<details><summary>使用珍贵材料或制成品</summary><div class="pantry fuels">'+gear+'</div></details>':'')+
  '<div class="row">'+button('离开','leaveHearth',true)+'</div>'
 const title=machine?'水雾塔 · '+(o.off?'停机':supplied(data.w,o)?'管网供水':o.fuel?'燃料 '+Math.ceil(o.fuel)+' 秒':'待供水'):name(o.t)
 dialog(title,body,'hearth')
 const render=(top,expanded=false)=>{
  hearthMenu(o,'',items)
  const details=$('content').querySelector('details')
  if(details&&expanded)details.open=true
  $('content').scrollTop=top
 }
 const add=(id,top)=>{
  if(sim.fuel(o,id)){pack.render();render(top,!!confirm)}
 }
 if(confirm){
  on('goBack',()=>render(scroll,true));on('consume',()=>add(confirm,scroll))
  return
 }
 if(machine)on('coverage',()=>{
  close();view.showRange(o);note('蓝格内自动喷雾 · '+(o.off?'已关闭':supplied(data.w,o)?'管网供水':!o.fuel?'当前停机':'剩余 '+Math.ceil(o.fuel)+' 秒'))
 })
 if(machine)on('power',()=>{if(!o.fuel&&!supplied(data.w,o)){note('请接通管道或加燃料');return}const start=o.off;sim.toggleMachine(o);close();note(start?'水雾塔已启动':'水雾塔已关闭')})

 on('leaveHearth',close)
 for(const b of $('content').querySelectorAll('[data-fuel]')){
  const id=b.dataset.fuel
  b.onclick=()=>quickFuel(id)?add(id,$('content').scrollTop):hearthMenu(o,id,items,$('content').scrollTop)
 }
}
function openWatch(harbor=false){
 if(data.p.inside)return note('请先出门查看营地')
 if(data.dead||sim.fishing)return
 nightWatch({startHarbor:harbor===true,sim,dialog,button,on,close,build,trailBook,refresh:()=>{engaged=data.started;dirty=true;pack.render();hud()}})
}
function trailBook(){
 if(data.p.inside)return note('出门后可以寻路')
 if(data.p.aboard||data.dead||sim.fishing)return note('先上岸再看行迹')
 trails({sim,watch:openWatch,mode,pref,toggle:()=>{pref.gather=pref.gather===false;savePref();trailBook()},dialog,button,on,close,setMode,note})
}
function map(){
 if(data.p.inside)return note('出门后可以查看大地图')
 showAtlas(data,iso,coords,dialog,sim.day(),node=>{
  close()
  if(mode!=='lantern'&&mode!=='umbrella')setMode('hand')
  sim.approach(node.x,node.y)
 })
}
game.addEventListener('pointerdown',e=>{
 if(e.isPrimary===false){pack.cancel();if(boxView){boxView.cancel();e.stopPropagation();e.preventDefault()}}
},true)
const reelInput=reelGuard()
const pack=backpack({sound:id=>mix.play(id),state:()=>({data,mode}),arrange:(...args)=>sim.arrange(null,...args),coords,size,select:setMode,refresh:()=>dirty=true,save,build,
 discard(id,e,i){
  if(data.p.aboard){note('上岸后再把东西放到地上');return false}
  const a=view.pick(...local(e.clientX,e.clientY),'dropSite')
  const ok=sim.discard(id,a.x,a.y,i)
  if(ok){if(!available(data,mode))mode='hand';dirty=true}
  return ok
 }
})
$('worn').onclick=e=>{
 const slot=e.target.closest('[data-gear]')?.dataset.gear
 if(!slot)return
 if(slot==='sort'){sim.arrange(null,'bag');dirty=true;pack.render();return}
 if(slot==='legacy')return showBox(data.p.savedCargo)
 if(slot==='hand')return mode==='hand'?build(sim.benchNear(),'arms'):setMode('hand')
 if(!data.p.worn[slot])return build(sim.benchNear(),'suit')
 sim.unequip(slot);dirty=true;pack.render()
}
function strike(manual){
 if(data.dead||menu||pack.open||sim.fishing||data.p.inside)return
 if(sim.shades.length)return sim.repelNight()
 if(manual)silence()
 sim.attack(null,mode,manual)
}
$('evade').onpointerdown=e=>{e.preventDefault();sim.dodge()}
$('evade').onclick=e=>{if(!e.detail)sim.dodge()}
$('strike').onpointerdown=e=>{
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId)
 pressed.add('hit');strike(true)
}
$('strike').onpointerup=$('strike').onpointercancel=$('strike').onlostpointercapture=()=>pressed.delete('hit')
$('strike').onclick=e=>{if(!e.detail)strike(true)}
on('alarm',()=>{if(!menu){if(data.p.inside)return sim.indoor('exit');if(data.p.aboard)return note('先点岸边下船，再赶去救火');pack.toggle(false);sim.rush()}})
on('quitFish',()=>setMode('hand'))
$('pull').onpointerdown=e=>{
 e.preventDefault();reelInput.down(e.pointerId);$('pull').setPointerCapture(e.pointerId);sim.reel(true)
}
$('pull').onpointercancel=$('pull').onpointerup=$('pull').onlostpointercapture=e=>{
 reelInput.up(e.pointerId,performance.now());sim.reel(false)
}
$('pathsBtn').innerHTML=pic('study');on('pathsBtn',trailBook);on('watchBtn',openWatch)
let refreshTasks,taskAt=0
function missions(){
 if(data.dead)return
 refreshTasks=openJournal({sim,on,dialog,button,close,build,setMode,refresh:()=>{dirty=true;hud()}})
}
on('questBtn',missions)
$('mapBtn').innerHTML=pic('map');$('pauseBtn').innerHTML=pic('pause')
on('mapBtn',map);on('pauseBtn',pause);on('fullBtn',fullScreen);on('clock',()=>camp.forecast())
$('finger').src=icon('finger')
const bars=[['hp','生命'],['hunger','饱食'],['mind','精神']]
$('vitals').innerHTML=bars.map(([k,label])=>'<div class="stat" role="img" id="'+k+'"><canvas width="24" height="24"></canvas><b id="'+k+'Num"></b></div>').join('')
function setMode(m,crafted=false){
 if(crafted&&m==='torch')return
 if(m!=='hand'&&m!=='aimLight'&&!available(data,m))return note('背包里还没有'+name(m))
 silence()
 if(armor[m]){
  if(!sim.equip(m))return note('上岸后才能换装')
  dirty=true;hud();note('穿戴了'+name(m)+(armor[m].slot==='body'&&!armor[m].space&&data.loot.some(a=>a.cargo)?' · 行迹的营地页可找回背包':''));return
 }
 if(m!==mode&&!crafted){
  if(m==='umbrella')mix.play('open')
  else if(mode==='umbrella')mix.play('fold')
  else if(canCarry(m))mix.play('equip')
  else if(canCarry(mode))mix.play('snap')
  else mix.play('select')
 }
 sketch=[];view.preview(sketch);sim.stop();mode=m;rooms?.send('hand',mode);data.p.umbrella=m==='umbrella';data.p.lantern=m==='lantern'
 data.p.hand=m
 if(m!=='torch')putAwayTorch(data)
 else if(!crafted){sim.lightTorch();engaged=true}
 pack.showSelected(m);dirty=true;hud();if(engaged)save()
}
function helpStep(){
 guidePos=null;guideId=null
 const {w,p,inv,stats}=data
 if(data.dead||data.guide===9||sim.fishing||pack.open||p.aboard||sim.shades.length)return ''
 const active=(k,text)=>{guideId=k;return text}
 function point(types,text){
  let best=Infinity
  for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){
   const o=w.nodes[key(p.x+i,p.y+j)],d=i*i+j*j
   if(o&&types.includes(o.t)&&d<best&&pathTo(w,p,o.x,o.y,true)){guidePos=o;best=d}
  }
  return guidePos?text:''
 }
 if(stats.picked||stats.fires){
  data.guide=9;save()
  if(!notes&&stats.picked&&!stats.fires)note('右上角行迹册能找材料、回营地 · V')
  return ''
 }
 if(sim.target)return ''
 if(data.falls.length)return pref.gather===false?'等树倒下，再点地上的木材':'树倒后靠近木材拾取'
 const drop=data.loot.find(a=>Math.hypot(a.x-p.x,a.y-p.y)<4&&!a.manual)
 if(drop){guidePos={x:drop.x,y:drop.y,drop};return '点地上的木材和树种拾取'}
 if(!inv.axe){
  if(mode!=='hand')return ''
  if(!inv.stick)return point(['twig'],'先捡一根枯枝')
  if(!inv.flint)return point(['stone'],'捡碎石，找一片燧石')
  return active('make','做一把石斧')
 }
 if(mode==='axe')return point(treeTypes,'拿着石斧点树，试着砍倒它')
 if(mode!=='hand')return ''
 const index=data.slots.indexOf('axe')
 return index>=pack.count?active('bag','打开背包选石斧'):active('pocket'+index,'选中石斧')
}
function guide(){
 const f=$('finger')
 if(data.p.inside||mode==='lodge'||menu||data.dead||sim.dark()||pack.open||sim.fishing||sim.target||guidePos?.drop&&data.time-guidePos.drop.start<1.25||(!guidePos&&!guideId)||pref.reduced){f.hidden=true;return}
 let [w,h]=size(),x,y
 if(guideId){
  if(!$(guideId)){f.hidden=true;return}
  let b=$(guideId).getBoundingClientRect()
  ;[x,y]=coords(b.left+b.width/2,b.top+b.height/2)
 }else{
  ;[x,y]=toCss(...view.screen(guidePos.x,guidePos.y));y-=10
  if(x<15||x>w-20||y<68||y>h-100){f.hidden=true;return}
 }
 // Aim toward the dock from inside the world. Keep the lesson off the fingertip.
 if(guideId){
  f.style.rotate=w>h?'-90deg':'180deg'
  x+=w>h?4:-8;y+=w>h?-2:-14
 }else{x+=2;y+=2;f.style.rotate=''}
 f.hidden=false;f.style.left=x+'px';f.style.top=y+'px'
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
 if(!!sim.target!==recentTarget){recentTarget=!!sim.target;dirty=true}
}
function hud(){
 houseUI.update(mode,!!(data.dead||pack.open||sim.fishing))
 missionButton($('questBtn'),data,data.dead||pack.open||!!sim.fishing,nightAdvice(sim))
 graveUI();handleActivity();watchStatus(sim,$('watchBtn'),data.dead||pack.open||!!sim.fishing)
 const alarm=sim.rescue.alarm()
 const shouldHide=!alarm||data.dead||pack.open
 if($('alarm').hidden!==shouldHide){
  $('alarm').hidden=shouldHide
  if(!shouldHide)mix.play('smoke')
 }
 if(!shouldHide){
  const label='营地'+(alarm.burn.lit?'起火':'冒烟')+(data.p.aboard?' · 请先靠岸':' · 赶去灭火')
  if($('alarm').textContent!==label)$('alarm').textContent=label
 }
 const hideDodge=!sim.warning()||pack.open
 if($('evade').hidden!==hideDodge)$('evade').hidden=hideDodge
 if($('strike').classList.contains('queued')!==sim.counter)$('strike').classList.toggle('queued',sim.counter)
 const {p,w,inv}=data,tm=sim.timeOfDay(),here=cell(w,p.x,p.y)
 for(let [id,label] of bars){
  const v=Math.ceil(p[id]),el=$(id)
  if($(id+'Num').textContent!==String(v)||el.dataset.reduced!==String(pref.reduced)){
   el.dataset.reduced=String(pref.reduced);$(id+'Num').textContent=v
   const ctx=el.firstElementChild.getContext('2d')
   ctx.clearRect(0,0,24,24);ctx.drawImage(gauge(id==='hunger'?'food':id,v/100),0,0)
   el.title=label+' '+v+' / 100';el.setAttribute('aria-label',el.title);el.classList.toggle('low',v<24&&!pref.reduced)
  }
 }
 const env=sim.sky,k=sim.day()+' '+clock(tm)
 if(k!==stamp){if(stamp&&k.split(' ')[0]!==stamp.split(' ')[0])dirty=true;stamp=k;$('day').textContent=seasonNames[env.season]+' · 第 '+sim.day()+' 天';$('hour').textContent=clock(tm)+' '+weatherNames[env.weather]}
 const sky=env.weather==='sun'?(sim.dark()?'night':'day'):env.weather
 const temp=(p.veil>0?'蜂帽 '+p.veil+' ':'')+(p.wet>1?'湿 '+Math.ceil(p.wet)+'% ':'')+(p.warm>0?'御寒 '+Math.ceil(p.warm)+'s':p.cool>0?'消暑 '+Math.ceil(p.cool)+'s':p.heat<12?'失温':p.heat>88?'中暑':p.heat<33?'寒冷':p.heat>67?'炎热':'')
 if($('temperature').textContent!==temp)$('temperature').textContent=temp
 if($('sky').dataset.sky!==sky){$('sky').src=icon(sky);$('sky').dataset.sky=sky}
 let r=p.inside?'溪木大屋 · '+(currentHouse(data)?.level===2?'13 × 9':'9 × 7'):(p.aboard?'划船中':!here&&w.eco.ice?'冰面':!here&&w.eco.cuts[key(p.x,p.y)]?'浅水沟':groundNames[here])+(p.torch>0?(p.rescueLight?' · 微光 ':mode==='net'?' · 遮光 ':' · 火把 ')+Math.ceil(p.torch/burnRate(env))+'s':sim.dark()?sim.lit?' · 有光':supplied(w,{x:Math.round(p.x),y:Math.round(p.y)})?' · 水管避风':' · 当心霜风':'')
 if($('region').textContent!==r)$('region').textContent=r
 if(data.guide!==9&&guideTile!==key(p.x,p.y)&&!sim.target){
  guideTile=key(p.x,p.y);dirty=true
 }
 if((mode==='umbrella'||mode==='lantern'||mode==='torch')&&Math.ceil(condition(data,mode))!==lastWear){dirty=true;lastWear=Math.ceil(condition(data,mode))}
 if(!dirty)return
 dirty=false
 if(!available(data,mode)&&!['hand','aimLight'].includes(mode)||mode==='torch'&&!data.p.torchHeld&&!rooms?.active)mode='hand'
 p.umbrella=mode==='umbrella';p.lantern=mode==='lantern'
 sim.eco.shield(mode==='net')
 pack.render()
 const tool=weapons[mode]&&mode!=='hand'?mode:'fist'
 if($('strike').dataset.tool!==tool){
  $('strike').dataset.tool=tool;$('strike').innerHTML=pic(tool)+'<small>F</small>'
 }
 let txt=p.inside||mode==='lodge'?'':helpStep()
 $('guide').classList.toggle('pointing',!!guideId&&!pref.reduced)
 $('guide').classList.toggle('fromLeft',guideId==='make'||(guideId?.startsWith('pocket')&&data.slots.indexOf('axe')<pack.count/2))
 $('guide').innerHTML=txt?txt+'<button id="skip">跳过</button>':''
 if(txt)on('skip',()=>{data.guide=9;dirty=true;save()})
 const active=$('active'),tell=hint(mode,data)
 active.innerHTML=pack.open||mode==='hand'||mode==='lodge'||txt?'':pic(mode)+'<span><b>'+name(mode)+'</b>'+
   (life(mode)&&mode!=='bench'?' '+Math.ceil(condition(data,mode)/life(mode)*100)+'%':'')+' · '+tell+'</span><button id="cancelMode">放下</button>'
 if($('cancelMode'))on('cancelMode',()=>setMode('hand'))
}
let lastWear=-1
function speak(dt){
 if(!talkTime)return
 talkTime=Math.max(0,talkTime-dt)
 const el=$('speech')
 el.hidden=!talkTime
 if(!talkTime)return
 let [x,y]=toCss(...view.screen(data.p.x,data.p.y))
 el.style.left=clamp(x,112,size()[0]-112)+'px';el.style.top=Math.max(72,y-38*size()[1]/canvas.height)+'px'
 el.textContent=talkText.slice(0,pref.reduced?talkText.length:1+Math.floor((3.6-talkTime)*Math.max(11,talkText.length/1.32)))
}
function showTooltip(){
 const a=view.focus,tip=$('tip')
 if(menu||data.dead||talkTime||sim.fishing||sim.target||!a||!a.t||mode!=='hand'||!data.p.inside&&sim.dark()&&!sim.eco.bright(a.x,a.y)){if(tip.textContent)tip.textContent='';return}
 const title=data.p.inside?houseUI.label(a):isPart(a.t)&&!a.drop?'溪木大屋 · 进屋':a.foe?name(a.t)+' · 攻击':a.burn?(a.burn.lit?'着火了 · 浇水灭火':'冒烟 · 空手拍灭 −5 或浇水'):a.charred?'收取木炭':isHearth(a.t)&&!a.drop?name(a.t)+' · '+levels[fireLevel(a.fuel)].title+' '+Math.ceil(a.fuel/burnRate(sim.sky))+' 秒':a.t==='rock'?veinNames[vein(data.w,a.x,a.y)]:a.yak?a.yak.shed?'鹿绒 · 用梳绒耙收集':a.yak.asleep?'帆角鹿 · 熟睡中':'帆角鹿 · 白天奔跑落绒':a.rabbit?a.rabbit.friend?'松露':'野兔 · 喜欢浆果和胡萝卜':a.drop?a.pileCount>1?'查看地上 '+a.pileCount+' 组物品':'拾取 '+name(a.t)+(a.drop.n>1?' ×'+a.drop.n:'')+(a.drop.cargo?.length?' · 内有 '+a.drop.cargo.length+' 格':''):a.t==='ripe'?'收获 '+name(a.crop):nest(a.t)&&!a.drop&&weapons[mode]&&mode!=='hand'?name(a.t)+' · 攻击':hammerable(a.t)&&mode==='hammer'?name(a.t)+' · 拆除':a.t==='pot'&&a.dish?name(a.dish)+(a.finish<=data.time?' · 取餐':' · '+Math.ceil(a.finish-data.time)+' 秒'):name(a.t)
 if(tip.textContent!==title)tip.textContent=title
 let [x,y]=toCss(...view.screen(a.x,a.y,data.p.inside?a:null))
 tip.style.left=clamp(x+16,6,size()[0]-tip.offsetWidth-6)+'px';tip.style.top=clamp(y-44,6,size()[1]-45)+'px'
}
function interact(a){
 const {p,inv}=data
 if(!a)return
 if(p.inside||mode==='lodge'&&!p.aboard)return houseUI.tap(a)
 if(!p.aboard&&!a.drop&&isPart(a.t))return sim.order(a.x,a.y,mode==='hammer'?'hammer':'hand')
 if(!a.drop&&!p.aboard&&mode==='hammer'&&(hammerable(a.t)||cell(data.w,a.x,a.y)===8))return sim.order(a.x,a.y,mode)
 if(a.packet)return openWatch(true)
 if(a.foe)return sim.attack(a.foe,mode)
 if(!a.drop&&!a.burn&&(a.t==='rack'||nest(a.t))&&weapons[mode])return sim.order(a.x,a.y,mode)
 if(a.yak)return mode==='razor'?sim.shear(a.yak):note('帆角鹿 · 白天受惊会落绒，用梳绒耙点地上的绒团')
 if(a.burn)return sim.order(a.x,a.y,['ice','manure','can'].includes(mode)?mode:'hand')
 if(mode==='net'&&a.bug)return sim.catchBug(a.bug)
 if(mode==='aimLight')return field.aim(a.x,a.y)
 if(mode==='study')return field.inspect(a.x,a.y)
 if(a.drop)return groundMenu({sim,drop:a.drop,dialog,on,button,close})
 if(a.rabbit){
  if(mode==='fruit'||mode==='veg')return sim.feed(a.rabbit,mode)
  if(!sim.job&&!sim.fishing){sim.stop();return sim.describe({t:'rabbit',x:a.rabbit.x,y:a.rabbit.y})}
  return
 }
 if(p.aboard)return sim.order(a.x,a.y,mode==='rod'?'rod':'hand')
 if(mode==='net'&&a.t){
  const bug=data.w.eco.visitors.find(v=>!v.leaving&&bugItem[v.kind]&&[v,v.home,v.food].some(b=>b&&b.x===a.x&&b.y===a.y))
  if(bug||['flower','hive','apiary','reed'].includes(a.t))return sim.catchBug(bug)
 }
 if(mode==='torch'&&(kindling(a.t)||cell(data.w,a.x,a.y)===8))return sim.order(a.x,a.y,mode)
 if(tradeFor(a.t,mode))return sim.order(a.x,a.y,mode)
 if(treeTypes.includes(a.t)||a.t==='rock'||a.t==='plug')return sim.order(a.x,a.y,mode)
 if(boxSize[a.t]||a.t==='pot'&&a.dish)return sim.order(a.x,a.y,'hand')
 if(mode==='pick'&&['bed','ripe'].includes(a.t))return sim.order(a.x,a.y,mode)
 if(mode==='pick'&&data.w.eco.ice&&!cell(data.w,a.x,a.y)||a.t==='cage'&&mode==='seed'||mode==='bird'&&['cage','trap'].includes(a.t))return sim.order(a.x,a.y,mode)
 if((quickFuel(mode)||food[mode])&&isHearth(a.t)||a.t==='sprinkler'&&quickFuel(mode))return sim.order(a.x,a.y,mode)
 if(!a.t&&mode==='stone'&&data.w.eco.cuts[key(a.x,a.y)])return sim.order(a.x,a.y,mode)
 if(!a.t&&mode==='rod'&&!cell(data.w,a.x,a.y))return sim.cast(a)
 const held=!!inv[mode]&&(placeable.includes(mode)||mode.startsWith('sod')||treeSeeds[mode]||mode.endsWith('Seed')||
  ['seed','hoe','manure','shovel','cube','can','boat','logBed','spore','daisy','reedRoot','butterfly'].includes(mode))
 sim.order(a.x,a.y,held?mode:'hand')
}
function action(){
 if(data.p.inside)return food[mode]?sim.eat(mode):sim.indoor('nearest')
 if(sim.warning())return sim.dodge()
 if(sim.shades.length){if(!sim.repelNight())note(sim.repel?'稍作喘息':'等霜风靠近再打散');return}
 if(sim.accent())return
 if(mode==='net'){
  const near=data.w.eco.visitors.filter(a=>!a.leaving&&bugItem[a.kind]&&Math.hypot(a.x-data.p.x,a.y-data.p.y)<4)
  return sim.catchBug(near.sort((a,b)=>Math.hypot(a.x-data.p.x,a.y-data.p.y)-Math.hypot(b.x-data.p.x,b.y-data.p.y))[0])
 }
 if(['salve','lure','lining','veil'].includes(mode))return sim.useWild(mode)
 if(food[mode])return sim.eat(mode)
 if(mode==='torch')return sim.lightTorch()
 if(guidePos&&!guidePos.drop&&mode==='hand'&&!$('finger').hidden&&Math.hypot(guidePos.x-data.p.x,guidePos.y-data.p.y)<3.25)return interact(guidePos)
 const drop=data.loot.filter(a=>!a.manual&&data.time-a.start>.33&&Math.hypot(a.x-data.p.x,a.y-data.p.y)<2.2).sort((a,b)=>b.start-a.start)[0]
 if(drop)return sim.collect(drop)
 const pile=data.loot.filter(a=>a.manual&&Math.hypot(a.x-data.p.x,a.y-data.p.y)<1.7).sort((a,b)=>Math.hypot(a.x-data.p.x,a.y-data.p.y)-Math.hypot(b.x-data.p.x,b.y-data.p.y))[0]
 if(pile)return groundMenu({sim,drop:pile,dialog,on,button,close})
 const o=sim.nearby()
 if(o)interact(o);else note('点选背包里的物品，再点目标')
}
game.addEventListener('pointerdown',e=>{mix.unlock();if(!menu&&!e.target.closest('#pauseBtn,#roomBtn,#crew,#fullBtn,#clock,#pathsBtn,#mapBtn,#portrait'))engaged=data.started=true},true)
// These buttons navigate an overlay. In-game actions supply their own
// confirmation at the point of success.
game.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.closest('#dock')||b.matches('[data-item],[data-fuel],#consume,#brew,#serve,#sleep,#pull,#cancelMode,#sound,#voice'))return
 mix.play(b.matches('[data-add],[data-slot]')?'shift':'select')
})
window.addEventListener('keydown',e=>{
 if(['INPUT','SELECT'].includes(e.target.tagName)&&menu)return
 let k=e.key.toLowerCase()
 if(!menu&&(k===' '||k==='e'))e.preventDefault()
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(data.dead&&k===' '&&data.p.spirit.age>=2.3){returnToCamp();return}
 if(data.dead&&!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return
 if(menu==='wardrobe')return
 if(k==='c')return dress()
 if(menu){if(k==='j'&&menu==='watch'||k==='v'&&menu==='trails'||k==='escape'||k==='m'&&menu==='map'||k==='b'&&menu==='build'||k==='i'&&menu==='bag')close();return}
 if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault()
 if(k==='escape'&&houseUI.cancel())return
 if(k==='r'&&data.p.inside&&!pack.open&&houseUI.rotate(view.focus))return
 if(k==='escape'&&pack.open)return pack.toggle(false)
 if(k==='escape')return mode!=='hand'||sim.target||sim.fishing?setMode('hand'):pause()
 mix.unlock();engaged=data.started=true
 if(sim.fishing){
  if(k===' '||k==='e')sim.reel(true)
  else if(k==='r')setMode('hand')
  return
 }
 if((k===' '||k==='e')&&reelInput.pending(performance.now()))return
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){pressed.add(k);return}
 if(k==='f'&&!pack.open){pressed.add(k);strike(true);return}
 if(/^[0-9]$/.test(k)&&(+k||10)<=pack.count)return pack.use((+k||10)-1)
 const f=({' ':action,e:action,r:()=>setMode('rod'),q:()=>setMode('shovel'),g:()=>setMode('study'),b:()=>build(),i:()=>pack.toggle(),v:trailBook,l:missions,j:openWatch,m:map})[k]
 if(f)f()
})
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();pressed.delete(k);if(k===' '||k==='e')sim.reel(false)})
function direction(){
 if(joy)return joy
 const has=(k,u)=>+(pressed.has(k)||pressed.has(u)),x=has('d','arrowright')-has('a','arrowleft'),y=has('s','arrowdown')-has('w','arrowup')
 return x||y?axes(x,y):null
}
// Resize immediately before the next draw so fast wheel/pinch events cannot
// clear a displayed frame or leave the tap map at the previous resolution.
function zoom(value){pref.zoom=clamp(value,.7,2.75);zoomPending=true}
canvas.onwheel=e=>{
 e.preventDefault();view.hover(local(e.clientX,e.clientY))
 zoom(pref.zoom*Math.exp(-e.deltaY*.0013));savePref()
}
canvas.oncontextmenu=e=>e.preventDefault()
const touch=gestures({
 point:coords,zoom,getZoom:()=>pref.zoom,commitZoom:savePref,
 hold(e){
  if(!data.p.inside||pack.open||data.dead||houseUI.moving)return
  const pt=local(e.clientX,e.clientY),start=houseUI.hold(view.pick(...pt),view.pick(...pt,'floor'))
  if(start)return ()=>!menu&&!pack.open&&!data.dead&&start()
 },
 slide(e){if(houseUI.moving)view.hover(local(e.clientX,e.clientY))},
 drop(e){
  if(!menu&&!pack.open&&houseUI.moving)houseUI.tap(view.pick(...local(e.clientX,e.clientY)))
  view.hover(null)
 },
 trace(start,end){
  if(data.p.inside)return false
  if((!['shovel','hoe','can','pipe','seed'].includes(mode)&&!treeSeeds[mode]&&(!mode.endsWith('Seed')||mode==='berrySeed'))||menu||data.p.aboard)return false
  const [w,h]=size(),tile=([x,y])=>view.pick(x*canvas.width/w,y*canvas.height/h,'channel')
  const a=tile(start)
  if(!sketch.length&&(mode!=='shovel'?(mode==='can'&&at(data.w,a.x,a.y)?.t!=='bed'||sim.check(a.x,a.y,mode)):cell(data.w,a.x,a.y)&&cell(data.w,a.x,a.y)!==7&&!data.w.eco.cuts[key(a.x,a.y)]))return false
  if(!sketch.length)pencil(sketch,a)
  pencil(sketch,tile(end));view.preview(sketch)
  return true
 },
 finishTrace(){
  if(!sketch.length||menu)return
  if(mode!=='shovel')sim.grove(sketch,mode)
  else if(mode==='shovel')sim.trace(sketch)
 },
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
  if(pack.open)return pack.toggle(false)
  silence()
  const [u,v]=local(e.clientX,e.clientY),p=data.p,[px,py]=view.screen(p.x,p.y)
  if(data.dead)return
  if(p.inside&&houseUI.moving)return houseUI.tap(view.pick(u,v))
  if((food[mode]||['torch','salve','lure','lining','veil'].includes(mode))&&Math.abs(u-px)<14&&v>py-37&&v<py+6){
   if(mode==='torch')return sim.lightTorch()
   return food[mode]?sim.eat(mode):sim.useWild(mode)
  }
  if(sim.shades.some(a=>{const [x,y]=view.screen(a.x,a.y);return Math.hypot(u-x,v-y+10)<16}))return sim.repelNight()
  interact(tappedObject(e))
 }
})
canvas.onpointerdown=e=>{
 if(menu)return
 if(e.button===2){
  if(data.p.inside&&!pack.open&&houseUI.rotate(view.pick(...local(e.clientX,e.clientY))))return
  setMode('hand');return
 }
 if(e.pointerType==='touch')view.hover(null)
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
 if(guidePos&&!$('finger').hidden){
  const [x,y]=coords(e.clientX,e.clientY)
  const [a,b]=toCss(...view.screen(guidePos.x,guidePos.y))
  if(Math.abs(x-a)<25&&y>b-28&&y<b+30)return guidePos
 }
 return view.pick(...local(e.clientX,e.clientY),data.p.aboard?'tile':mode)
}
canvas.onpointerup=touch.up
canvas.onpointercancel=release
canvas.onpointerleave=()=>view.hover(null)
window.addEventListener('resize',resize)
window.addEventListener('focus',()=>{if(!menu)mix.focus()})
window.addEventListener('blur',()=>{release();saveActive();quiet()})
document.addEventListener('visibilitychange',()=>{
 release();last=performance.now();if(document.hidden){saveActive();quiet()}else{if(!menu)mix.focus();resize()}
})
window.addEventListener('pagehide',saveActive)
window.addEventListener('pageshow',()=>{last=performance.now();if(!menu)mix.focus();resize()})
canvas.addEventListener('contextrestored',()=>{view.reset();resize()})
// A visible window may stop receiving animation callbacks while the other
// window is drawing. Both sources use the same clock and only one schedules
// the next animation frame. Do not count elapsed time twice.
let coopTimer
function keepUp(){
 const now=performance.now()
 if(!document.hidden&&rooms.active&&now-last>70)paint(now)
}
function frame(now){
 if(now>last)paint(now)
 requestAnimationFrame(frame)
}
function paint(now){
 const seconds=(now-last)/1000;last=now
 rooms.update()
 if(rooms.active&&menu==='journal'&&now>=taskAt){taskAt=now+300;refreshTasks?.()}
 if(rooms.active&&menu==='storage'&&boxView){
  const {o,check}=boxView
  if(!Array.isArray(o)&&(o.t==='lodge'&&!beside(data,o,'cupboard')||o!==at(data.w,o.x,o.y)||o.burn||Math.hypot(o.x-data.p.x,o.y-data.p.y)>1.85)){close();note('储物箱已不可用')}
  else check()
 }
 if(!document.hidden&&!menu){
  if(sim.target||sim.job||sim.fishing||sim.combat.chasing)engaged=true
  if((pressed.has('hit')||pressed.has('f'))&&!direction())strike(false)
  if(pref.reduced||impact?.until+99<now)impact=null
  const freeTime=impact?Math.max(0,Math.min(seconds,(now-impact.until)/1000)):seconds
  const dt=!rooms.active&&engaged&&!pack.open?advance(sim,freeTime,direction(),()=>!!menu||impact?.until>now):clamp(seconds,0,.05)
  if(!rooms.active&&!menu&&engaged&&!pack.open&&pref.gather!==false&&data.loot.length)sim.gatherNearby()
  if(data.p.walking||sim.job||sim.combat.swing||sim.fishing)silence()
  if(!menu&&engaged&&!pack.open)mix.update(sim)
  const point=mode==='hand'&&talkTime>2?(3.6-talkTime)/1.6:undefined
  if(zoomPending){view.resize(...size(),pref.zoom);zoomPending=false}
  view.frame(dt,mode,pref.reduced,{impact,now,...mix.expression(talkTime?3.6-talkTime:undefined),point,onBreath:engaged&&!menu?mix.breath:null})
  if(rooms.active)rooms.draw(size(),(x,y,inside)=>[...toCss(...view.screen(x,y,inside)),size()[1]/canvas.height])
  hud();guide();showTooltip();speak(dt)
  if(notes>0&&engaged&&(notes-=dt)<=0)$('message').textContent=''
  if(gainTime>0){
   gainTime-=dt
   if(gainTime<=0)$('floater').textContent=''
   else{let [x,y]=toCss(...view.screen(data.p.x,data.p.y));$('floater').style.cssText='left:'+x+'px;top:'+(y-40*size()[1]/canvas.height-21*(1.4-gainTime))+'px;opacity:'+Math.min(1,gainTime*2)}
  }
  if(!rooms.active&&(data.time-lastSave>7||Math.floor(lastSave/DAY)!==Math.floor(data.time/DAY)))save()
 }
}
if(!data){
 data=(slotId==='haven'?homesteadStart:newGame)(/^[1-9]\d{0,8}$/.test(seed)?+seed:newSeed(),firstSeason)
 if(firstSeason===3)data.p.heat=37
 if(wildSlot)data.guide=9
}
init(data)
rooms=roomUI({store:STORE,current:()=>data,blocked:()=>badSave||changedElsewhere||menu==='wardrobe',
 enter:s=>{solo={data,engaged};init(s.data,s);engaged=true;clearInterval(coopTimer);coopTimer=setInterval(keepUp,40)},
 exit:()=>{clearInterval(coopTimer);init(solo.data);engaged=solo.engaged;solo=null},
 handle,dialog,button,on,close,note,menu:()=>menu,soloSave:()=>engaged?save():true,
 controls:()=>{
  const free=!menu&&!pack.open&&!document.hidden
  return {mode,dir:free?direction():null,hold:free&&(pressed.has('hit')||pressed.has('f')),gather:free&&pref.gather!==false}
 },changed:()=>{dirty=true}})
if(!badSave)rooms.invite()
window.addEventListener('hashchange',()=>rooms.invite())
if(location.hash==='#wardrobe')dress()
window.addEventListener('hashchange',()=>{if(location.hash==='#wardrobe')dress()})
if(wildSlot&&!data.started&&!badSave)note('先捡枯枝和碎石，造斧头、石镐和营造台')
if(warn)note(warn)
if(badSave){
 dialog('存档无法读取','<p>旧档仍保留在浏览器中。刷新可重试，也可以明确选择开始新世界。</p><div class="row">'+button('刷新','retry')+button('新世界','fresh')+'</div>','recovery',true)
 on('retry',()=>location.reload());on('fresh',()=>{badSave=false;close();save()})
}
requestAnimationFrame(now=>{
 frame(now)
 $('landfall')?.remove()
})
