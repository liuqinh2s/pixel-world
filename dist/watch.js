import {drives,packSize} from './den.js'
import {name} from './game.js'
import {pic} from './icons.js'
import {climate,seasonNames,DAY} from './seasons.js'
export function nightWatch({sim,dialog,button,on,close,refresh,build,trailBook}){
 const {inv,p}=sim.data,w=sim.watch,{r}=w
 const cost=c=>Object.entries(c).map(([k,n])=>'<span class="'+(inv[k]>=n?'':'short')+'">'+pic(k)+name(k)+' '+(inv[k]||0)+'/'+n+'</span>').join('')
 const action=(label,id,ok)=>'<button id="'+id+'" '+(ok?'class="primary"':'disabled')+'>'+label+'</button>'
 function panel(){
  const running=r.running,n=running?w.active().length:packSize(r.next),wave=running?r.wave:r.next
  const tomorrow=climate(sim.data,sim.day()*DAY),warm=w.level('stove')>0
  const status=running?'守营中 · '+w.watch():'第 '+wave+' 天黄昏 · '+n+' 头'+(wave>=10?'，含赤角獾王':'苔角獾')
  const threat=w.intercept()
  const hurry=threat&&!p.aboard&&Math.hypot(threat.x-p.x,threat.y-p.y)>2
  const bait=!running&&!p.aboard&&w.nearestBait(),atBait=bait&&Math.hypot(p.x-bait.x,p.y-bait.y)<=1.6
  const head='<section class="scent"><div>'+pic(wave>=10?'elder':'badger')+'<b>'+status+'</b></div>'+
   '<div>先吃诱饵，再啃菜圃、咬帐篷。挖通水沟能绊住獾，趁橙圈蓄力闪开再反击。</div>'+
   '<small>'+r.last+'　｜　已布饵 '+r.bait.length+' / 3</small>'+
   '<div class="row">'+action('放浆果 ×3','baitFruit',inv.fruit>=3&&r.bait.length<3&&!p.aboard)+action('放生肉 ×1','baitMeat',inv.meat>=1&&r.bait.length<3&&!p.aboard)+'</div>'+
   (bait?'<div class="row">'+button(atBait?'收回一份诱饵':'前往最近诱饵 · '+Math.ceil(Math.hypot(p.x-bait.x,p.y-bait.y))+' 格','findBait')+'</div>':'')+
   (hurry?'<div class="row">'+button('赶去拦截 · 保持手持装备','intercept',true)+'</div>':'')+
   '<small>放在脚下，距獾 21 格内有效。每份引走一头，吃完前别攻击。</small></section>'
  const weather='<p class="provisions">明日 · '+seasonNames[tomorrow.season]+' ｜ 今晚夜宿消耗 '+w.cost(false)+' 饱食。第 4 天起同种生果或蘑菇连吃两份后，换样吃更饱。冬天浆果减产、停长。</p>'
  const cook=warm?'<div class="row cookNow">'+cost(w.stewCost())+action('煮果羹吃 · 饱食 +39','stew',sim.plenty(w.stewCost())&&!p.aboard)+'</div>':''
  const ward=w.level('ward')
  const charge=ward?'<div class="row cookNow"><small>发条 '+r.charges+'/3 · '+(w.waterDrive()?'水沟驱动，每晨 +1':sim.data.w.eco.ice?'封冻，须手动上弦':'五格内引水，每晨 +1')+'</small>'+action('上满 · 燧石 2 木材 1','windUp',r.charges<3&&sim.plenty({flint:2,wood:1})&&w.covers(r.post)&&Math.hypot(r.post.x-p.x,r.post.y-p.y)<=3&&!p.aboard)+'</div>':''
  const active=r.active?'已装'+drives[r.active].name+' '+r.levels[r.active]+' 阶':'空槽'
  const tech='<div class="driveTitle">机芯 · '+active+'<small>'+(r.fitted===sim.day()?'明晨可换装':'每天可换装一次')+'</small></div>'+
   '<div class="driveGrid">'+Object.entries(drives).map(([id,spec])=>{
    const {reason,label,cost:c}=w.plan(id),n=r.levels[id]||0,lit=id===r.active
    return '<section class="'+(lit?'on':'')+'"><b>'+pic(spec.icon)+spec.name+' <small>'+(n?n+' 阶':'未研制')+'</small></b>'+
     '<div>'+spec.notes[Math.max(0,n-1)]+'</div>'+
     (lit&&n<3?'<div class="preview">升阶 · '+spec.next[n-1]+'</div>':'')+
     (id==='ward'&&lit?'<small>'+(w.covers(r.post)?'距守点 '+Math.ceil(Math.hypot(r.post.x-p.x,r.post.y-p.y))+' 格':'守点损毁 · 请迁移')+'</small>':'')+
     '<footer>'+(c?cost(c):'')+action(reason||label,'core-'+id,!reason)+'</footer></section>'
   }).join('')+'</div><small>研制后永久保留。机器旁可免费换回已学机芯。研究台、炼金炉、星纹台依次开放一到三阶。</small>'
  dialog('兽踪与机芯','<div class="watchPanel">'+head+cook+charge+tech+weather+
   '<div class="row">'+button('行迹','watchPaths')+button('制作与科技','watchCraft')+'</div></div>','watch')
  for(const id in drives)on('core-'+id,()=>{if(w.install(id)){refresh();panel()}})
  for(const [id,food] of [['baitFruit','fruit'],['baitMeat','meat']])on(id,()=>{if(w.lure(food)){refresh();panel()}})
  if(bait)on('findBait',()=>{
   if(atBait){w.reclaim();refresh();panel()}
   else{close();sim.approach(bait.x,bait.y)}
  })
  if(hurry)on('intercept',()=>{close();sim.approach(Math.round(threat.x),Math.round(threat.y))})
  if(ward)on('windUp',()=>{if(w.windUp()){refresh();panel()}})
  if(warm)on('stew',()=>{if(w.stew()){refresh();close()}})
  on('watchPaths',trailBook);on('watchCraft',()=>build(sim.benchNear(),'tech'))
 }
 panel()
}
export function watchStatus(sim,el,hide){
 const w=sim.watch,{r}=w,n=sim.day(),now=sim.data.time,edge=w.level('edge')
 const alert=r.running||n===r.next,show=!hide&&(alert||n>=3||r.active)
 if(el.hidden===show)el.hidden=!show
 if(!show)return
 const badge=alert||!r.active?(r.next>=10&&!r.running||r.running&&r.wave>=10?'elder':'badger'):drives[r.active].icon
 const text=(r.active&&(!alert||edge&&r.combo&&r.chain>now)?drives[r.active].name+(w.level('ward')?' '+r.charges+'/3':edge&&r.combo&&r.chain>now?' '+r.combo+'/'+(edge===3?2:3):'')+' · ':'')+w.watch()
 if(el.dataset.key===badge+text)return
 el.classList.toggle('danger',alert);el.innerHTML=pic(badge)+text
 el.dataset.key=badge+text
}
