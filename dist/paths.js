import {supplied} from './farm.js'
import {ruin} from './relief.js'
import {at,cell,pathTo,key,xy,project,treeTypes,dirs,R} from './world.js'
import {DAY} from './seasons.js'
import {DUSK,name,clock} from './game.js'
import {pic} from './icons.js'
import {vein,veinNames} from './materials.js'
import {hasProduct,homeTips} from './wilds.js'
import {weapons} from './arsenal.js'
import {hasPan,running} from './tide.js'
import {occupied,capacity} from './packs.js'

const gathering={twig:'stick',grass:'fiber',stone:'stone',flower:'herb',berry:'fruit',mush:'mush',reed:'rush',fungus:'mush',ripe:'veg'}
const signals={yak:'帆角鹿足迹',web:'林间蛛丝',mudVent:'湿地泥泡',plug:'山岩裂响',pigHouse:'风车',bank:'萤光水岸'}
const bearing=(x,y)=>{
 const [u,v]=project(x,y)
 return Math.hypot(u,v)<10?'脚下':['右','右下','下','左下','左','左上','上','右上'][(Math.round(Math.atan2(v,u)*4/Math.PI)+8)%8]
}
const camp=['lodge','tent','fire','campfire','lamp','chest','cellar','vault','bench','lab','altar','pot','bed','pump','sprayer','rotor','reaper','sprinkler','cage','trap','rack']
const homes=['web','mudVent','pigHouse','plug','cave','hareHouse','fishHouse','moleHole','hive','pond','shellBed']
const artwork={bank:'firefly',mudVent:'barb',web:'silk',cave:'fang',plug:'gear',pigHouse:'board',hareHouse:'carrotSeed',fishHouse:'perch',moleHole:'stone',hive:'honey',pond:'reedRoot',shellBed:'shell'}
export function landmarks(sim){
 const {p,w,time}=sim.data
 const gap=o=>Math.hypot(o.x-p.x,o.y-p.y)
 const known=[],hints={},land=[]
 const sorted=Object.values(w.nodes).sort((a,b)=>gap(a)-gap(b))
 for(const o of sorted){
  const t=o.t,d=gap(o),seen=w.seen[key(o.x,o.y)]
  const bank=t==='reed'&&dirs.some(([i,j])=>!cell(w,o.x+i,o.y+j))
  const id=bank?'bank':t
  if(signals[id]&&!(o.rest>time)&&!hints[id])hints[id]=bearing(o.x-p.x,o.y-p.y)+(d<10?' · 很近':d<26?' · 不远':' · 远处')
  if(!seen)continue
  if(ruin(o)||o.burn&&camp.includes(t)){land.push(o);continue}
  if(o.burn)continue
  if(camp.includes(t)||homes.includes(t)||bank)land.push({...o,bank})
  if((d>12&&t!=='rock')||sim.data.falls.some(f=>f.x===o.x&&f.y===o.y))continue
  if(gathering[t]||treeTypes.includes(t)||t==='rock')known.push(o)
 }
 const yak=w.eco.herds?.filter(a=>!a.leaving).sort((a,b)=>gap(a)-gap(b))[0]
 if(yak)hints.yak=bearing(yak.x-p.x,yak.y-p.y)+(gap(yak)<10?' · 很近':gap(yak)<26?' · 不远':' · 远处')
 return {known,land,hints}
}
// Show one nearest loose stack per item. Only group nearby loose pieces
// when no other loot is connected to the same impact.
export function looseStacks(d){
 const out=new Map(),solos=new Set(),origin=b=>[b.start,b.ox,b.oy].join('/')
 const gap=a=>Math.hypot(a.x-d.p.x,a.y-d.p.y)
 const pieces=d.loot.filter(a=>!a.manual&&!a.cargo&&!a.grave&&d.time-a.start>.3&&gap(a)<=8)
 const groups=new Map()
 for(const a of pieces){
  const tag=origin(a)
  if(!groups.has(tag))groups.set(tag,[])
  groups.get(tag).push(a)
 }
 for(const pile of groups.values())if(pile.length===1)solos.add(pile[0])
 for(const a of pieces.sort((a,b)=>gap(a)-gap(b))){
  const tag=origin(a)
  if(!groups.has(tag))continue
  const pile=groups.get(tag)
  groups.delete(tag)
  const contents=new Map()
  for(const b of pile)contents.set(b.id,(contents.get(b.id)||0)+(b.n||1))
  const id=pile[0].id,group=out.get(id)
  if(!group)out.set(id,{a,id,contents,more:[],n:contents.get(id)})
  else if(solos.has(a)&&solos.has(group.a)&&Math.hypot(a.x-group.a.x,a.y-group.a.y)<=1.5){
   group.n+=a.n||1;group.contents.set(id,group.n);group.more.push(a)
  }
 }
 return [...out.values()]
}

export function trails({sim,watch,mode,pref,toggle,dialog,button,on,close,setMode,note}){
 const d=sim.data,{p,w,inv,time,stats}=d,{known,land,hints}=landmarks(sim)
 const dist=o=>Math.hypot(o.x-p.x,o.y-p.y)
 const seen=new Set(),links=[],jobs=[],base=[],hunt=[]
 function card(group,id,image,title,o,task,sub='',dim=false){
  if(seen.has(id))return
  seen.add(id)
  const where=bearing(o.x-p.x,o.y-p.y)+' '+Math.round(dist(o))+' 格'
  group.push('<button class="pathCard '+(dim?'far':'')+'" data-trail="'+links.length+'">'+pic(image)+'<span>'+title+'<small>'+where+(sub?' · '+sub:'')+'</small></span></button>')
  links.push(task)
 }
 const go=(o,tool='hand')=>()=>{
  if(tool!=='hand'&&!inv[tool])return note('需要'+name(tool))
  setMode(tool);sim.order(o.x,o.y,tool)
 }
 // Keep displaced equipment locatable, even when hidden by the canopy.
 for(const a of d.loot.filter(a=>a.manual&&!a.grave&&(a.cargo||['ward','scale','bark','miner','hood','helm','cowl'].includes(a.id))).sort((a,b)=>dist(a)-dist(b))){
  card(base,a.id+':'+a.start,a.id,'取回'+name(a.id),a,()=>sim.collect(a),a.cargo?'含 '+a.cargo.length+' 格':'装备')
 }
 for(const a of d.loot.filter(a=>a.spill&&!a.grave&&dist(a)<=8).sort((a,b)=>dist(a)-dist(b))){
  card(jobs,'overflow'+a.id,a.id,'捡回'+name(a.id),a,()=>sim.collect(a),(a.compost?'堆肥':a.bait?'散落的诱饵':'背包放不下')+' ×'+(a.n||1))
 }
 for(const {a,id,contents,more,n} of looseStacks(d)){
  const detail=contents.size>1?[...contents].map(([k,q])=>name(k)+'×'+q).join('、'):n>1?'附近 ×'+n:''
  card(jobs,'loot'+id,id,'捡起'+name(id),a,()=>sim.collect(a,more),detail)
 }
 if(w.eco.ice){
  const spots=[]
  for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
   const x=Math.round(p.x)+i,y=Math.round(p.y)+j,k=key(x,y)
   if(Math.max(Math.abs(x),Math.abs(y))<R&&w.seen[k]&&!cell(w,x,y)&&!at(w,x,y)&&!(w.eco.holes[k]>time)&&!hasPan(w.eco.cuts[k]))spots.push({x,y})
  }
  const ice=spots.sort((a,b)=>dist(a)-dist(b)).find(o=>pathTo(w,p,o.x,o.y,true))
  if(ice)card(jobs,'iceHole','ice','凿冰面',ice,go(ice,'pick'),inv.pick?'冰块 ×3':'需石镐',!inv.pick)
 }
 for(const a of w.eco.visitors.filter(a=>a.kind==='flies'&&!a.leaving&&dist(a)<10&&w.seen[key(a.x,a.y)]).sort((a,b)=>dist(a)-dist(b))){
  card(jobs,'flies','firefly','网萤火虫',a,()=>{if(!inv.net)return note('用芦苇秆、树枝和绳子制作捕虫网');setMode('net');sim.catchBug(a)},inv.net?'挥网':'需网',!inv.net)
 }
 for(const o of known){
  const t=o.t,log=treeTypes.includes(t),rock=t==='rock',tool=rock?'pick':log?'axe':'hand',need=tool!=='hand'&&!inv[tool]
  const id=rock?vein(w,o.x,o.y):log?'wood':gathering[t]
  const label=log?'伐木':rock?veinNames[id]:name(t)
  if(seen.has(id+rock)||!pathTo(w,p,o.x,o.y,true))continue
  card(jobs,id+rock,id,label,o,go(o,tool),need?'需'+name(tool):'持 '+(inv[id]||0),need)
 }
 for(const a of [...w.eco.herds,...w.eco.visitors].filter(a=>!a.leaving&&w.seen[key(a.x,a.y)]).sort((a,b)=>dist(a)-dist(b))){
  if(a.kind==='yak'&&!(a.shorn>time)){
   const shear=a.shed&&inv.razor
   card(hunt,'herd','wool',a.shed?'鹿绒团':'帆角鹿',a.shed||a,()=>{
    if(shear){setMode('razor');sim.shear(a)}
    else{const q=a.shed||a;sim.approach(q.x,q.y);note('白天靠近鹿群，用梳绒耙收集落绒')}
   },shear?'梳绒':a.shed?'需梳绒耙':'白天落绒')
  }
  if(a.kind==='rabbit'&&dist(a)<=8&&weapons[mode]&&mode!=='hand')
   card(hunt,'rabbit','hide','狩猎野兔',a,()=>sim.attack(a,mode),'兽皮')
 }
 // Sleeping vents have different recovery times. Show the nearest active
 // vent and the next two to wake, even if the closest one was just cleared.
 const dormant=land.filter(o=>o.t==='mudVent'&&o.rest>time).sort((a,b)=>a.rest-b.rest)
 const upcoming=dormant.slice(0,2)
 for(const o of [...land.filter(o=>!dormant.includes(o)),...upcoming]){
  const t=o.t
  if(ruin(o)){
   card(base,'repair'+o.tree,o.tree,'修缮'+name(o.tree),o,go(o),'残骸')
  }else if(o.burn){
   card(base,'fire'+o.t,o.t,name(t)+'失火',o,sim.rush,'救火')
  }else if(camp.includes(t)){
   const beacon=t==='altar'&&d.log?.lightship?.pos?.x===o.x&&d.log.lightship.pos.y===o.y
   card(base,t,beacon?'beacon':t,beacon?'星图仪 · 四季灯塔':o.prism?'星露灯':name(t),o,go(o),t==='sprinkler'?!o.off&&supplied(w,o)?'管网供水':(o.off||!o.fuel?'停机 ':'运行 ')+Math.ceil(o.fuel||0)+' 秒':t==='lamp'?o.off?'熄灭':'亮着':t==='tent'?sim.watch?.danger()?'守夜':o.torn?'修补':sim.timeOfDay()<DUSK?'午睡':'过夜':'使用')
  }else{
   const id=o.bank?'bank':t,web=t==='web',vent=t==='mudVent',asleep=o.rest>time
   const armed=web&&weapons[mode]&&mode!=='hand',act=armed&&!asleep&&dist(o)<=10
   const trade=!(o.again>time)&&(t==='pigHouse'&&inv.wood>=2?'wood':t==='fishHouse'&&inv.rush>=2?'rush':
    t==='hareHouse'?['veg','tomato','turnip','corn','pumpkin'].find(k=>inv[k]):'')
   const task=act?go(o,mode):armed?()=>sim.stalk(o):trade?go(o,trade):t==='plug'?go(o,'pick'):!vent&&!o.bank?go(o):()=>{
    const path=pathTo(w,p,o.x,o.y,true)
    if(!path)return note('水路阻隔，试试栈桥或木舟')
    const step=vent?path.slice().reverse().find(([x,y])=>Math.hypot(o.x-x,o.y-y)>=3&&!at(w,x,y)):path.at(-1)
    if(step&&(!vent||dist(o)>3))sim.approach(...step)
    else note(vent?homeTips.mudVent:'已到水边，黄昏或雨天挥网')
   }
   const ready=hasProduct(o,time,sim.sky)
   const rest=asleep?vent&&o.rest-time>60?
    '第'+(Math.floor(o.rest/DAY)+1)+'天 '+clock(o.rest)+' 苏醒':'休眠 '+Math.ceil(o.rest-time)+' 秒':''
   const hint=web&&!armed?ready?'抽丝':o.again>time?'等 '+Math.ceil(o.again-time)+' 秒':'查看':
    act?'引蛛':armed?rest||'持械靠近':trade?trade==='wood'?'锯板':trade==='rush'?'收鱼':'育种':vent?rest||'留三格':o.bank?rest||'靠近':ready?'可采':'前往'
   const waiting=web&&!armed?!ready:(vent||armed||o.bank)&&asleep
   card(hunt,id+(waiting?'rest'+(vent?key(o.x,o.y):''):''),artwork[id]||'map',o.bank?'水岸芦苇':name(t),o,task,hint,waiting)
   if(armed&&ready)card(hunt,'silk','silk','空手抽丝',o,go(o),'蛛丝 ×2')
  }
 }
 for(const k of Object.keys(w.eco.cuts)){
  const [x,y]=xy(+k),o={x,y},c=w.eco.cuts[k],ready=c.rinse===0,wash=running(w,c)&&c.rinse==null
  card(base,'pan'+k,'gold',ready?'收金':wash?'淘金':'引水沟',o,go(o,wash&&inv.stone>=2?'stone':'hand'),ready?'收取':w.eco.ice?'封冻':!running(w,c)?'断流':wash?'碎石 ×2':Math.ceil(c.rinse)+' 秒')
 }
 const header='<div class="row pathTabs">'+button('采集','gatherPaths')+button('营地','basePaths')+button('寻踪','huntPaths')+(watch?button('兽踪与机芯','watchPaths'):'')+'</div>'
 const pages=[
  [jobs,'可回访探明的矿点，其他物资就近寻找。点选后带上工具走过去。'+button('木石落地就近收取 · '+(pref.gather===false?'关':'开'),'autoGather')],
  [base,'在湖岸铲两次，等沟渠通水后放入两块碎石。沉泥给两岸施肥。活水沟阻挡火星，点击火警可引水扑灭附近的火。'],
  [hunt,'手持武器点蜘蛛巢引蛛，空手收丝。沸泉蟹会连打两次，橙圈亮起按空格或点侧闪。闪避时按攻击，第二击后自动还手，青光时近战伤害增加一半。<div class="spoor">'+Object.keys(signals).filter(id=>hints[id]).map(id=>'<span>'+signals[id]+'　'+hints[id]+'</span>').join('')+'</div>']
 ]
 function open(i){
  const [rows,tip]=pages[i]
  const tally=rows=>'<small class="tally">'+rows.filter(([k])=>stats[k]).map(([k,label])=>'<span>'+label+' '+stats[k]+'</span>').join('')+'</small>'
  const report=tally([['washed','淘金'],['doused','引水灭火'],['snowStops','喷雾灭火'],['restored','修缮']])+
   tally([['arms','击退沸泉蟹'],['dodges','避开双击'],['ripostes','沸泉蟹反击'],['flares','星火']])+
   tally([['badgers','猎獾'],['sidestepRush','闪开扑击'],['denCounters','趁隙反击'],['finishers','猎锋追斩']])
  dialog('行迹　'+occupied(d)+' / '+capacity(d)+' 格',header+'<div class="pathGrid">'+rows.join('')+'</div><div class="tracks">'+tip+'</div>'+report,'trails')
  ;['gatherPaths','basePaths','huntPaths'].forEach((id,j)=>{on(id,()=>open(j));document.getElementById(id).classList.toggle('primary',i===j)})
  if(watch)on('watchPaths',watch)
  if(!i)on('autoGather',toggle)
  for(const b of document.querySelectorAll('[data-trail]'))b.onclick=()=>{close();links[+b.dataset.trail]()}
 }
 open(0)
}
