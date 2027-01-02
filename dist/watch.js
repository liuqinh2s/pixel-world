import {challenges,milestones,routes} from './voyage.js'
import {drives,packSize} from './den.js'
import {name} from './game.js'
import {pic} from './icons.js'
import {climate,seasonNames,DAY} from './seasons.js'
export function nightWatch({startHarbor,sim,dialog,button,on,close,refresh,build,trailBook}){
 const {inv,p}=sim.data,w=sim.watch,{r}=w
 const cost=c=>Object.entries(c).map(([k,n])=>'<span class="'+(inv[k]>=n?'':'short')+'">'+pic(k)+name(k)+' '+(inv[k]||0)+'/'+n+'</span>').join('')
 const action=(label,id,ok)=>'<button id="'+id+'" '+(ok?'class="primary"':'disabled')+'>'+label+'</button>'
 const tower=w.tower,L=tower.log
 function harbor(){
  const choices=sim.day()>=25?[...milestones,{id:'flood'}]:milestones
  const {reason,goal,relocate}=tower.plan(),blocked=w.rematchReason()
  const stones=milestones.map((m,i)=>{
   const ready=L.marks[m.id],built=i<L.stage
   return '<div class="course '+(built?'built':i===L.stage?'target':'')+'">'+pic(challenges[m.id].icon)+
    '<div><b>'+(i+1)+' · '+m.name+'</b>　'+(built?'已建成':ready?'守夜记录已得':'待守夜')+
    (built?'　':'<div>'+m.need+'</div>')+'<small>'+m.reward+'</small></div></div>'
  }).join('')
  const home=L.pos&&!relocate&&!tower.near()?button('前往灯塔','goTower'):''
  const construction='<div class="row cookNow">'+(goal&&!relocate?cost(goal.cost):'')+
   (goal||relocate?action(reason||(relocate?'恢复塔身':'建造'+goal.name),'raiseTower',!reason):'')+home+'</div>'
  const ports=L.stage<4?'<p class="provisions">在星图仪上建塔，保留全部研究功能。主镜完成后可运送当地特产，开通千穗岛、黑礁港和北星湾航路。</p>':
   '<div class="driveTitle">远航 · '+routes.reduce((s,a)=>s+tower.rank(a.id),0)+' / 6 级<small>一艘船，次日返航</small></div><div class="driveGrid">'+routes.map(a=>{
    const hold=tower.shipping(a),back=L.ship?.id===a.id
    return '<section class="'+(back?'on':'')+'"><b>'+pic(a.icon)+a.name+' '+tower.rank(a.id)+'/2</b>'+
     '<div>'+a.perk+'</div><small>返航带回 '+Object.entries(a.gain).map(([k,n])=>name(k)+'×'+n).join('、')+'</small>'+
     '<footer>'+(back?'':cost(a.cost))+action(hold||(back?'接船卸货':'装货出航'),'route-'+a.id,!hold)+'</footer></section>'
   }).join('')+'</div>'
  dialog('四季灯塔 · '+L.stage+' / 4','<div class="watchPanel">'+
   '<div class="row">'+button('返回兽踪','toWatch')+button('制作物资','supply')+'</div>'+
   (L.stage===4?ports:'')+stones+construction+(L.stage<4?ports:'')+
   '<div class="driveTitle">邀战 · 1 金块<small>'+(blocked||'黄昏迎战')+'</small></div><small>第二年起，非守营日白天可在星图仪邀战。原定守营日期不变。</small>'+
   '<div class="row rematches">'+choices.map(m=>action(challenges[m.id].name,'call-'+m.id,!blocked)).join('')+'</div></div>','watch')
  on('toWatch',panel);on('supply',()=>build(sim.benchNear(),'tech'))
  if(home)on('goTower',()=>{close();sim.approach(L.pos.x,L.pos.y)})
  if(goal||relocate)on('raiseTower',()=>{if(tower.build()){refresh();harbor()}})
  if(L.stage===4)for(const a of routes)on('route-'+a.id,()=>{if(tower.send(a.id)){refresh();harbor()}})
  for(const m of choices)on('call-'+m.id,()=>{if(w.call(m.id)){refresh();panel()}})
 }
 function panel(){
  const running=r.running,n=running?w.active().length:packSize(r.next),wave=running?r.wave:r.next
  const tomorrow=climate(sim.data,sim.day()*DAY),warm=w.level('stove')>0
  const type=w.forecastType(),spec=challenges[type],flood=type==='flood',boss=flood||type==='kite'||type==='frost'
  const status=running?'守营中 · '+w.watch():'第 '+wave+' 天黄昏 · '+(boss?spec.name:n+' 头'+(type==='fog'?'雾中獾':wave>=10?'，含赤角獾王':'苔角獾'))
  const threat=w.intercept()
  const hurry=threat&&!p.aboard&&Math.hypot(threat.x-p.x,threat.y-p.y)>(flood?1.3:2)
  const bait=!running&&!p.aboard&&w.nearestBait(),atBait=bait&&Math.hypot(p.x-bait.x,p.y-bait.y)<=1.6
  const head='<section class="scent"><div>'+pic(wave>=10?spec.icon:'badger')+'<b>'+status+'</b></div>'+
   '<div>'+(type==='den'?'獾群先吃诱饵，再啃菜圃、咬帐篷。水沟能绊住獾，趁橙圈蓄力闪开再反击。':spec.hint)+(flood&&!running?' 现可分流 '+w.surge.drains()+' 处。':'')+'</div>'+
   '<small>'+r.last+'</small>'+(boss?'':'<small>　｜　已布饵 '+r.bait.length+' / 3</small>'+
   '<div class="row">'+action('放浆果 ×3','baitFruit',inv.fruit>=3&&r.bait.length<3&&!p.aboard)+action('放生肉 ×1','baitMeat',inv.meat>=1&&r.bait.length<3&&!p.aboard)+'</div>')+
   (bait?'<div class="row">'+button(atBait?'收回一份诱饵':'前往最近诱饵 · '+Math.ceil(Math.hypot(p.x-bait.x,p.y-bait.y))+' 格','findBait')+'</div>':'')+
   (hurry?'<div class="row">'+button(flood?'前往最近的水柱 · 到达后停留 1 秒':'赶去拦截 · 保持手持装备','intercept',true)+'</div>':'')+
   (boss?'':'<small>放在脚下，距獾 21 格内有效。每份引走一头，吃完前别攻击。诱饵会变质。</small>')+'</section>'
  const weather='<p class="provisions">明日 · '+seasonNames[tomorrow.season]+' ｜ 今晚夜宿消耗 '+w.cost(false)+' 饱食。第 4 天起同种生果或蘑菇连吃两份后，换样吃更饱。冬天浆果减产、停长。</p>'
  const cook=warm?'<div class="row cookNow">'+cost(w.stewCost())+action('煮果羹吃 · 饱食 +39','stew',sim.plenty(w.stewCost())&&!p.aboard)+'</div>':''
  const ward=w.level('ward')
  const forge=tower.rank('forge')?'，黑礁港另补 1 格':''
  const charge=ward?'<div class="row cookNow"><small>发条 '+r.charges+'/'+w.maxCharge()+' · '+(!w.signal()?'雾中缺光 · 照亮守点':w.waterDrive()?'水沟驱动，每晨 +1':sim.data.w.eco.ice?'水沟封冻':'五格内引水，每晨 +1')+forge+'</small>'+action('上满 · 燧石 2 木材 1','windUp',r.charges<w.maxCharge()&&sim.plenty({flint:2,wood:1})&&w.covers(r.post)&&Math.hypot(r.post.x-p.x,r.post.y-p.y)<=3&&!p.aboard)+'</div>':''
  const active=r.active?'已装'+drives[r.active].name+' '+r.levels[r.active]+' 阶':'空槽'
  const tech='<div class="driveTitle">机芯 · '+active+'<small>'+(r.fitted===sim.day()?'明晨可换装':'每天可换装一次')+'</small></div>'+
   '<div class="driveGrid">'+Object.entries(drives).map(([id,spec])=>{
    const {reason,label,cost:c}=w.plan(id),n=r.levels[id]||0,lit=id===r.active
    return '<section class="'+(lit?'on':'')+'"><b>'+pic(spec.icon)+spec.name+' <small>'+(n?n+' 阶':'未研制')+'</small></b>'+
     '<div>'+spec.notes[Math.max(0,n-1)]+'</div>'+
     (lit&&n<3?'<div class="preview">升阶 · '+spec.next[n-1]+'</div>':'')+
     (id==='ward'&&lit?'<small>'+(w.covers(r.post)?'距守点 '+Math.ceil(Math.hypot(r.post.x-p.x,r.post.y-p.y))+' 格':'守点损毁 · 请迁移')+'</small>':'')+
     '<footer>'+(c?cost(c):'')+action(reason||label,'core-'+id,!reason)+'</footer></section>'
   }).join('')+'</div><small>研制后永久保留。机器旁可免费换回已学机芯。营造台、潮轮工坊、星图仪依次开放一到三阶。</small>'
  dialog('兽踪与机芯','<div class="watchPanel">'+head+cook+charge+
   '<button class="beaconLink" id="voyage">'+pic('beacon')+'四季灯塔　'+L.stage+' / 4　<small>'+(L.stage<4?milestones[L.stage].name:L.ship?L.ship.back<=sim.day()?'已回港 · 去卸货':'第 '+L.ship.back+' 天回港':'装货远航')+'</small></button>'+tech+weather+
   '<div class="row">'+button('行迹','watchPaths')+button('制作与科技','watchCraft')+'</div></div>','watch')
  for(const id in drives)on('core-'+id,()=>{if(w.install(id)){refresh();panel()}})
  on('voyage',harbor)
  if(!boss)for(const [id,food] of [['baitFruit','fruit'],['baitMeat','meat']])on(id,()=>{if(w.lure(food)){refresh();panel()}})
  if(bait)on('findBait',()=>{
   if(atBait){w.reclaim();refresh();panel()}
   else{close();sim.approach(bait.x,bait.y)}
  })
  if(hurry)on('intercept',()=>{close();sim.approach(Math.round(threat.x),Math.round(threat.y))})
  if(ward)on('windUp',()=>{if(w.windUp()){refresh();panel()}})
  if(warm)on('stew',()=>{if(w.stew()){refresh();close()}})
  on('watchPaths',trailBook);on('watchCraft',()=>build(sim.benchNear(),'tech'))
 }
 if(startHarbor)harbor();else panel()
}
export function watchStatus(sim,el,hide){
 const w=sim.watch,{r}=w,n=sim.day(),now=sim.data.time,edge=w.level('edge')
 const alert=r.running||n===r.next,show=!hide&&(alert||n>=3||r.active)
 if(el.hidden===show)el.hidden=!show
 if(!show)return
 const badge=alert||!r.active?(r.next>=10&&!r.running||r.running&&r.wave>=10?challenges[w.forecastType()].icon:'badger'):drives[r.active].icon
 const text=(!alert&&w.tower.log.ship?.back<=n?'船已回港 · ':'')+(r.active&&(!alert||edge&&r.combo&&r.chain>now)?drives[r.active].name+(w.level('ward')?' '+r.charges+'/'+w.maxCharge():edge&&r.combo&&r.chain>now?' '+r.combo+'/'+(edge===3?2:3):'')+' · ':'')+w.watch()
 if(el.dataset.key===badge+text)return
 el.classList.toggle('danger',alert);el.innerHTML=pic(badge)+text
 el.dataset.key=badge+text
}
