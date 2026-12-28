import {nature,roots,freshNature,restoreNature} from './ecology.js'
import {baseLook,readLook,readCloset} from './looks.js'
import {key,generate,cell,at,pass,solid,put,treeTypes,clamp,pathTo,groundNames,reveal,N,R,hash,project,unproject} from './world.js'
import {climate,DAY,PERIOD,seasonNames,weatherNames,treeSeeds,foundSeeds,seedNames,crops,dishes,matchDish} from './seasons.js'
import {newLog,catchNames,species,boatEnabled,berth,mooring,repairCost,startFishing,fishingTick,vessel} from './lake.js'
export {DAY}
export const DUSK=121,NIGHT=152,ARCHIVE=3,FALL=1.32
export const titles={
 ...roots,study:'观察',channel:'挖沟',pour:'浇灌',fill:'回填',shoot:'新芽',fungus:'菌菇',aimLight:'遮光板',
 ...catchNames,rabbit:'野兔',sail:'灯船',fish:'鲜鱼',rod:'鱼竿',...seedNames,...Object.fromEntries(Object.entries({...crops,...dishes}).map(([k,d])=>[k,d.name])),
 pot:'烹饪锅',sapling:'幼树',oak:'橡树',maple:'枫树',pine:'冷杉',birch:'白桦',rock:'岩石',grass:'草丛',reed:'芦苇',stone:'碎石',twig:'枯枝',
 berry:'浆果',bush:'浆果丛',mush:'蘑菇',flower:'雏菊',stump:'树桩',fire:'石灶',tent:'帐篷',lamp:'萤灯',bed:'菜圃',ripe:'胡萝卜',bridge:'栈桥',
 wood:'木材',fiber:'干草',fruit:'浆果',veg:'胡萝卜',meal:'烤杂蔬',herb:'花瓣',torch:'火把'
}
export const recipes={
 fire:{cost:{wood:2,fiber:1,stone:1},desc:'照明、驱散夜魇，还能烤食物。点击添柴。'},
 tent:{cost:{wood:5,fiber:4},desc:'设为重生点。黄昏以后睡到次日清晨。'},
 bed:{cost:{wood:2,fiber:2},desc:'建在草甸上。点菜圃选种、浇水，成熟后收菜留种。'},
 pot:{cost:{wood:3,stone:3},desc:'自带炉膛。用 1 木材炖 4 份食材，可翻看菜谱。'},
 bridge:{cost:{wood:2},desc:'在岸边或栈桥旁的水面上铺一格。'},
 lamp:{cost:{wood:2,stone:3,herb:2},desc:'无需添柴。可调方向，把亮处留给营地，暗处留给萤火虫。'},
 torch:{cost:{wood:1,fiber:2},desc:'随身携带 85 秒火光，适合夜间探索。'}
}
const drops={berry:['fruit',3],mush:['mush',2],flower:['herb',2],grass:['fiber',3],reed:['fiber',4],twig:['wood',2],rock:['stone',4],stone:['stone',2],ripe:['veg',3],stump:['wood',1]}
export const food={perch:[17,3,1],carp:[22,4,1],moonfish:[17,3,19],fruit:[15,0,1],veg:[24,5,0],mush:[12,0,-6],meal:[27,6,3],herb:[0,3,12],tomato:[15,2,1],corn:[19,2,0],pumpkin:[23,3,0],turnip:[17,3,1],
 ...Object.fromEntries(Object.entries(dishes).map(([k,d])=>[k,d.effect]))}
export const name=id=>id.startsWith('sod')?(id==='sod4'?'湿地草皮':groundNames[+id.at(-1)]+'地皮'):titles[id]||id
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const full=v=>clamp(v,0,100)
export const itemOrder=['meal','veg','fruit','tomato','corn','turnip','pumpkin','mush',...Object.keys(dishes),...species,'herb','wood','fiber','stone','reedRoot','spore','daisy',...Object.keys(seedNames)]
export const clock=s=>Math.floor((s/DAY*24+6)%24).toString().padStart(2,'0')+':'+Math.floor((s/DAY*1440)%60).toString().padStart(2,'0')
// Bound catch-up after a stalled frame. Keep collision and action steps under 20 ms.
export function advance(sim,seconds,input,paused){
 const elapsed=clamp(seconds,0,.5),steps=Math.ceil(elapsed*50)
 for(let i=0;i<steps;i++){
  if(paused?.())return elapsed*i/steps
  sim.tick(elapsed/steps,input)
 }
 return elapsed
}
export function newGame(seed,firstSeason=0){
 const w=generate(seed),p={look:{...baseLook},closet:readCloset(),warm:0,cool:0,water:3,heat:50,x:0,y:0,hp:100,hunger:76,mind:92,torch:0,face:0,step:0,flip:false,walking:false}
 w.eco=freshNature(firstSeason)
 reveal(w,p)
 return {w,p,firstSeason,log:newLog(),loot:[],falls:[],inv:{carrotSeed:1},time:0,started:false,dead:false,guide:0,stats:{eaten:0,fires:0,digs:0,laid:0},home:null}
}
export function newMarsh(){
 const d=newGame(731),{w,inv}=d
 d.time=148;d.guide=9;d.started=true
 Object.assign(inv,{wood:9,fiber:6,stone:7,herb:2,fruit:5,reedRoot:3,spore:2,daisy:4,catkin:2,cone:2,sod4:3,sod2:2})
 put(w,0,-1,'lamp');put(w,3,1,'tent');d.home=key(3,1)
 put(w,-1,3,'reed');put(w,-2,1,'reed')
 delete w.nodes[key(-1,1)];put(w,-1,0,'berry');put(w,2,-1,'bed',{crop:'corn',growth:.14,moist:12})
 put(w,1,-2,'flower',{born:0});put(w,-3,-1,'stump',{rot:52,spore:true})
 for(const [x,y] of [[-1,3],[-2,1]]){const k=key(x,y);w.tiles[k]=w.edits[k]=4}
 nature(d,[at(w,0,-1)],()=>{}).update(climate(d),1)
 return d
}
export function saveData({w,p,log,inv,time,started,dead,guide,stats,home,firstSeason,loot,falls}){
 return JSON.stringify({v:ARCHIVE,eco:w.eco,log,seed:w.seed,nodes:w.nodes,seen:Array.from(w.seen),edits:w.edits,p,inv,time,started,dead,guide,stats,home,firstSeason,loot,falls})
}
export function loadData(str){
 const o=JSON.parse(str)
 if(![1,2,ARCHIVE].includes(o.v)||!Number.isInteger(o.seed)||!o.nodes||!o.inv||!o.stats||!o.edits||o.seen?.length!==N*N||!Number.isFinite(o.time)||!['x','y','hp','hunger','mind'].every(k=>Number.isFinite(o.p[k])))throw Error('bad archive')
 const w=generate(o.seed);w.seen.set(o.seen);w.nodes=o.nodes;w.edits=o.edits
 for(const k in w.edits)w.tiles[k]=w.edits[k]

 const {p,inv,time,started,dead,guide,stats,home}=o
 p.look=readLook(p.look);p.closet=readCloset(p.closet)
 if(o.v===1){
  Object.assign(p,{water:3,heat:50,warm:0,cool:0});inv.carrotSeed=1
  for(const n of Object.values(w.nodes)){
   if(n.t==='bed'||n.t==='ripe'){
    n.crop='veg';n.growth=n.t==='ripe'?1:clamp(1-(n.ready-time)/95,0,1);n.moist=30;delete n.ready
   }
  }
  o.firstSeason=0;o.loot=[];o.falls=[]
 }
 if(!Array.isArray(o.loot)||!Array.isArray(o.falls)||!seasonNames[o.firstSeason])throw Error('bad seasonal state')
 w.eco=o.eco;w.eco=restoreNature({...o,w})
 if(!cell(w,o.p.x,o.p.y)&&!pass(w,o.p.x,o.p.y))throw Error('off map')
 return {p,log:{...newLog(),...o.log},inv,time,started,dead,guide,stats,home,w,firstSeason:o.firstSeason,loot:o.loot,falls:o.falls}
}
function playable(w,x,y){
 for(let a of [-.16,.16])for(let b of [-.16,.16])if(!pass(w,x+a,y+b))return false
 return true
}
export function session(data,event=()=>{}){
 const {w,p,inv,stats,loot,falls}=data
 let sky=climate(data),lastPeriod=Math.floor(data.time/PERIOD),weatherAlert=0
 let fishing=null,flourish=0,repel=0,route=[],target=null,job=null,hurt=0,grace=0,dim=0,lastSecond=Math.floor(data.time),shades=[],reason=''
 let furrow=[]
 const lights=Object.values(w.nodes).filter(o=>o.t==='fire'||o.t==='lamp')
 const fx=(type,detail={})=>event(type,detail),msg=text=>fx('note',{text}),sound=id=>fx('sound',{id})
 const eco=nature(data,lights,(kind,o)=>{
  if(kind==='bank'){stop();petRoute=[];reveal(w,p);msg('春冰消融，已回到岸边')}
  else fx(kind,o)
 })
 // Loading and turning a light can happen while the simulation clock is paused.
 const litHere=()=>eco.bright(p.x,p.y)
 function turnLamp(o,dir){
  if(!o||o!==data.log&&o.t!=='lamp')return
  o.off=dir==='off'
  if(Array.isArray(dir))o.beam=dir
  else delete o.beam
  sound('snap');fx('save');msg(o.off?'灯已熄灭':o.beam?'已调整灯光朝向':'四面照明')
 }
 const timeOfDay=()=>data.time%DAY,day=()=>1+Math.floor(data.time/DAY),dark=()=>timeOfDay()>=NIGHT
 const plenty=cost=>Object.keys(cost).every(k=>(inv[k]||0)>=cost[k])
 function pay(cost){for(let k in cost)inv[k]-=cost[k]}
 function give(id,n=1){inv[id]=(inv[id]||0)+n;fx('gain',{id,n})}
 function edit(x,y,v){
  const k=key(x,y);w.tiles[k]=v;w.edits[k]=v;fx('terrain',{x,y})
 }
 function stop(){furrow=[];route=[];target=null;job=null;fishing=null;p.walking=false}
 function visit(){
  const dest=berth(w,p)
  if(!dest)return msg('船边被挡住了，先清出一条路')
  stop();data.started=true;route=dest.steps
  target={x:dest.x,y:dest.y,visit:true,action:false}
 }
 function mend(){
  const {log}=data,cost=repairCost(data)
  if(!cost||!plenty(cost)||near(p,vessel)>5.8)return msg('先到船边，备齐材料')
  pay(cost);log.tier++
  if(log.tier===1)give('wood',2)
  sound('hammer');fx('burst',{...vessel,t:'ignite'});flourish=3
  msg(['','钓台修好了 · 收线更容易','桅灯亮起 · 灯下整夜安全','扬帆 · 获得精钢工具，两击即可采伐'][log.tier])
  fx('save')
 }
 function supply(){
  if(data.log.tier!==3||data.log.day===day()||near(p,vessel)>5.8)return
  data.log.day=day();data.log.delivered++
  give(Object.values(crops)[Math.floor(hash(day(),11,w.seed)*5)].seed,2)
  give('stone',3);give('wood',3);sound('pluck');fx('save')
 }
 function cast(water){
  if(data.dead)return
  const spot=mooring(w,p,water)
  if(!spot)return msg('这片水离岸太远，可以先架栈桥')
  const cut=w.eco.cuts[key(spot.bob.x,spot.bob.y)]
  if(cut&&!cut.linked)return msg('这里的水不通湖泊，鱼游不过来')
  stop();data.started=true;route=spot.steps
  target={...spot.shore,bob:spot.bob,action:false}
  fx('note',{text:w.eco.ice?'凿开冰面 · 等鱼漂下沉':route.length?'去水边下竿':'等鱼漂下沉'})
 }
 function reel(held){
  if(!fishing)return
  if(held&&fishing.phase==='bite'){
   fishing.phase='fight';msg('');sound('snap');fx('burst',{...fishing.bob,t:'water'})
  }
  fishing.held=held
 }
 function fishStep(dt){
  const outcome=fishingTick(fishing,dt)
  if(!outcome)return
  const {bob,fish,size}=fishing,{log}=data
  if(outcome==='bite'){
   msg('咬钩了！按住收线')
   sound('snap');fx('burst',{...bob,t:'water'});return
  }
  if(outcome==='gone'){msg('鱼跑了 · 再点鱼竿重新下竿');sound('earth');stop();return}
  if(fish==='moonfish')w.eco.shoals[key(bob.x,bob.y)]=data.time+21
  log.landed++;log.best=Math.max(size,log.best)
  const record=size>(log.record[fish]||0);log.record[fish]=Math.max(size,log.record[fish]||0)
  give(fish);sound('pluck');fx('burst',{...bob,t:'water'});fx('burst',{...p,t:'collect'})
  fx('catch',{bob,fish});stop();msg((record?'新纪录 · ':'')+name(fish)+'　'+size+' 厘米');fx('save')
 }
 function repelNight(){
  if(repel||!shades.length)return
  const threat=shades.find(s=>near(s,p)<2.65)
  if(!threat)return
  stop();repel=1.12;sound('puff')
  for(const s of shades){
   const d=near(p,s)||1
   if(d>2.65)continue
   s.x=p.x+(s.x-p.x)*4.6/d;s.y=p.y+(s.y-p.y)*4.6/d
  }
  p.mind=full(p.mind-3)
  fx('burst',{...p,t:'repel'});return true
 }
 function accent(){
  if(!job||!['axe','pick'].includes(job.tool))return false
  if(job.perfect)return true
  if(!job.hit&&job.progress>=.43||job.hit&&job.count>1){
   job.perfect=true
   if(job.hit){job.progress=.94;job.count=2}
   else{job.progress=.61;job.count=1}
  }
  return true
 }
 function eat(id){
  if(!id)id=itemOrder.find(k=>inv[k]&&food[k]?.[0]&&k!=='mush')||(inv.mush?'mush':null)
  if(!inv[id]||!food[id])return msg('先采些浆果或蘑菇')
  let [a,b,d]=food[id]
  const dish=dishes[id]
  if(!dish?.warm&&!dish?.cool&&(!a||p.hunger>=99)&&(!b||p.hp>=99)&&(d<=0||p.mind>=99))return msg('现在还不需要')
  inv[id]--;p.hunger=full(p.hunger+a);p.hp=full(p.hp+b);p.mind=full(p.mind+d);stats.eaten++
  if(dish?.warm){p.warm=dish.warm;p.cool=0;p.heat=full(p.heat+20)}
  if(dish?.cool){p.cool=dish.cool;p.warm=0;p.heat=full(p.heat-20)}
  fx('burst',{...p,t:'bite'});sound('snap');msg(name(id)+'  '+(a?'饱食 +'+a:'精神 +'+d)+(d<0?'  精神 '+d:''));fx('save')
 }
 function cook(){
  const src=['mush',...species,'veg','fruit','tomato','turnip','corn','pumpkin'].find(k=>inv[k])
  if(!src)return msg('缺少蘑菇、胡萝卜或浆果')
  inv[src]--;give('meal');sound('puff');fx('save')
 }
 function fuel(o){
  if(!inv.wood)return msg('还需要 1 块木材')
  if(o.fuel>220)return msg('炉火正旺')
  inv.wood--;o.fuel+=105;fx('burst',{...o,t:'ignite'});sound('puff');msg('添柴成功 · 还可燃烧 '+Math.ceil(o.fuel)+' 秒');fx('save')
 }
 function lightTorch(){
  if(!plenty(recipes.torch.cost))return msg('需要 1 木材和 2 干草')
  if(p.torch>0)return msg('火把还有 '+Math.ceil(p.torch)+' 秒')
  pay(recipes.torch.cost);p.torch=85;sound('puff');fx('save');msg('已点燃火把')
 }
 function skipNight(until=day()*DAY+.01){
  const sleepStart=data.time
  while(data.time<until){
   const step=Math.min(1,until-data.time)
   data.time+=step;sky=climate(data)
   p.torch=Math.max(0,p.torch-step)
   for(let f of lights)if(f.t==='fire')f.fuel=Math.max(0,f.fuel-step)
   updateGrowth(step);updateLoot()
  }
  lastPeriod=Math.floor(data.time/PERIOD);lastSecond=Math.floor(data.time)
  p.heat=50;p.warm=0;p.cool=0
  if(Math.floor(sleepStart/DAY)!==Math.floor(until/DAY))delete data.log.pet
  shades=[];dim=0
 }
 function nap(){
  if(timeOfDay()>=DUSK)return msg('已经是黄昏了')
  if(p.hunger<=15)return msg('先吃点东西，饱食要超过 15')
  skipNight((day()-1)*DAY+DUSK+.01);p.hunger-=15
  sound('snap');msg('睡到黄昏了，去水边看看吧');fx('save')
 }
 function sleep(){
  if(timeOfDay()<DUSK)return msg('黄昏后可以睡觉')
  if(p.hunger<=20)return msg('先吃点东西，饱食要超过 20')
  skipNight();p.hunger-=20;p.hp=full(p.hp+35);p.mind=full(p.mind+55)
  sound('snap');msg('第 '+day()+' 天 · 睡了个好觉');fx('save')
 }
 function recover(o){
  const t=o.t==='ripe'?'bed':o.t;if(!recipes[t]||o!==at(w,o.x,o.y))return
  if(o.dish)return msg('请先取走锅里的料理')
  if(o.crop)return msg('请先收获作物')
  for(let [k,n] of Object.entries(recipes[t].cost))inv[k]=(inv[k]||0)+n
  delete w.nodes[key(o.x,o.y)];if(data.home===key(o.x,o.y))data.home=null
  if(lights.includes(o))lights.splice(lights.indexOf(o),1)
  sound('earth');msg('已收回'+name(t)+'材料');fx('save')
 }
 function check(x,y,mode){
  const g=cell(w,x,y),obj=at(w,x,y)
  if(Math.abs(x)>R||Math.abs(y)>R)return '前面是深海'
  if(falls.some(f=>f.x===x&&f.y===y))return '树正在倒下'
  const cut=w.eco.cuts[key(x,y)]
  if(mode!=='hand'&&Math.max(Math.abs(x),Math.abs(y))>=R)return '前面是深海'
  if(mode==='fill'){
   if(g===8)return Math.round(p.x)===x&&Math.round(p.y)===y?'先离开这段栈桥':''
   return cut?'':'只能填平水沟，或收回栈桥'
  }
  if(mode==='pour')return g===8?'栈桥不用浇水':!g||p.water>0?'':'水壶空了，点水面装满'
  if(mode==='channel')return cut?'这里已经挖过了':!g||g===8?'从岸上开始挖':obj?'先清理上面的'+name(obj.t):''
  if(mode==='hand')return cut||w.eco.ice||obj||g||[cell(w,x+1,y),cell(w,x-1,y),cell(w,x,y+1),cell(w,x,y-1)].some(Boolean)?'':'请点岸边的水打水'
  if(cut&&mode!=='bridge'&&!mode.startsWith('sod'))return '先回填水沟'
  if(mode==='spore')return !inv.spore?'还没有菌种':obj?.t!=='stump'?'在树桩或菌木上接种':obj.spore?'已有菌丝发育中':''
  if(mode==='bridge'){
   if(g)return '栈桥只能放在水上'
   if(near({x,y},vessel)<1.28)return '这里停着灯船'
   if(Math.abs(x)>=R||Math.abs(y)>=R)return '前面是深海'
   if(![cell(w,x+1,y),cell(w,x-1,y),cell(w,x,y-1),cell(w,x,y+1)].some(Boolean))return '从岸边或已有栈桥接着铺'
  }else if(!g&&!cut||g===8)return '请选一块陆地'
  if(obj&&!(mode==='dig'&&['bush','stump','fungus','shoot','sapling'].includes(obj.t)))return '先清理上面的'+name(obj.t)
  if(mode==='dig')return g===7&&!obj?'这里已经是裸土':''
  if(mode.startsWith('sod'))return !inv[mode]?'没有这种地皮':g!==7&&!cut?'先用铲子铲出一块裸土':''
  if(roots[mode]){
   if(mode==='logBed')return inv.wood?'':'需要一块木材'
   if(mode==='berrySeed'?(inv.fruit||0)<2:!inv[mode])return '种植材料不足'
   if(mode==='reedRoot')return g===4||eco.survey(x,y,sky).moist>=55?'':'种在水边、湿地，或先浇水'
   return [1,2,3].includes(g)?'':'请栽在草甸或林地'
  }
  if(treeSeeds[mode])return !inv[mode]?'没有树种':[1,2,3,4,7].includes(g)?'':'这里不适合种树'
  if(mode==='bed'&&g!==1)return '菜圃需要草甸地皮'
  if(!recipes[mode]||!plenty(recipes[mode].cost))return '材料不够'
  return ''
 }
 function trace(points){
  const plan=[]
  for(const a of points){
   if(!cell(w,a.x,a.y)||w.eco.cuts[key(a.x,a.y)]||cell(w,a.x,a.y)===8)continue
   const fail=check(a.x,a.y,'channel')
   if(fail){
    if(!plan.length)return msg(fail)
    msg('挖到障碍前停下 · '+fail);break
   }
   plan.push(a)
  }
  if(!plan.length)return msg('从水边向空地拖动')
  const a=plan.shift()
  order(a.x,a.y,'channel')
  if(target)furrow=plan
 }
 function order(x,y,mode='hand'){
  if(data.dead)return
  if(mode==='hand'&&job?.x===x&&job?.y===y&&accent())return
  stop();data.started=true
  const fail=check(x,y,mode);if(fail)return msg(fail)
  const action=mode!=='hand'||!!at(w,x,y)||!cell(w,x,y)&&!w.eco.ice&&!w.eco.cuts[key(x,y)],steps=pathTo(w,p,x,y,action)
  if(!steps)return msg('这条路走不通')
  if(action&&solid(mode)&&Math.round(p.x)===x&&Math.round(p.y)===y){
   const free=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].find(([a,b])=>pass(w,a,b))
   if(!free)return msg('这里太窄了')
   steps.push(free)
  }
  route=steps;target={x,y,mode,action}
 }
 function start(){
  const {x,y,mode}=target,o=at(w,x,y),t=o?.t
  const fail=check(x,y,mode)
  if(fail||near(p,target)>1.57){stop();msg(fail||'需要再靠近一点');return}
  const [dx,dy]=project(x-p.x,y-p.y)
  p.flip=dx<0;p.face=Math.abs(dx)>Math.abs(dy)*.9?1:dy<0?2:0
  if(mode==='hand'){
   if(!cell(w,x,y)){stop();p.water=3;fx('burst',{x,y,t:'water'});sound('snap');msg('水壶已装满 · 可浇 3 次');return fx('save')}
   if(t==='shoot'){stop();return msg(name(o.kind)+'正在生长，点「观察」查看条件')}
   if(t==='stump'&&(o.spore||o.logBed)){stop();return msg(o.spore?'菌丝需要潮湿和树荫':'用菌种在这里接种')}
   if(t==='sapling'){stop();return msg(name(o.tree)+(o.ready>data.time?' · 还要 '+Math.ceil(o.ready-data.time)+' 秒长大':' · 退开一步让它长大'))}
   if(['fire','tent','lamp','bed','pot'].includes(t)){stop();return fx('use',o)}
   if(t==='bush'){stop();return msg('浆果还要 '+Math.ceil(o.ready-data.time)+' 秒长好，可用铲子清理')}
  }
  const axe=mode==='hand'&&treeTypes.includes(t),mining=mode==='hand'&&t==='rock',build=!!recipes[mode]
  job={x,y,mode,t,dx,dy,tool:axe?'axe':mining?'pick':build?'hammer':mode!=='hand'||t==='stump'?'spade':null,
    length:axe||mining?.52:build?.55:.37,progress:0,count:axe||mining?Math.max(1,(data.log.tier===3?2:3)-(o.hits||0)):1,hit:false,perfect:false}
 }
 // Only commit inventory and world changes once, on contact with the last hit.
 function strike(){
  const {x,y,t,mode}=job,k=key(x,y),g=cell(w,x,y),o=at(w,x,y)
  const fail=check(x,y,mode)
  if(fail||near(p,job)>1.57||o?.t!==t){stop();msg(fail||'目标变了');return}
  if(mode==='hand'&&(treeTypes.includes(t)||t==='rock'))o.hits=(o.hits||0)+1
  if(job.perfect){sound('hammer');fx('burst',{x,y,t:'perfect'})}
  fx('burst',{x,y,t,mode,perfect:job.perfect,last:job.count===1,dx:job.dx,dy:job.dy});sound(mode==='pour'?'snap':['channel','fill'].includes(mode)?'dig':treeTypes.includes(t)?job.count===2?'chop2':'chop':t==='rock'?'rock':mode==='dig'?'dig':mode==='hand'?'pluck':mode.startsWith('sod')?'earth':'hammer')
  if(job.count>1)return fx('save')
  if(job.perfect)give(t==='rock'?'stone':'wood')
  if(mode==='channel'){
   if(g!==7)give('sod'+g)
   eco.cut(x,y);stats.digs++
  }else if(mode==='fill'){
   if(g===8){
    give('wood',2);const c=w.eco.cuts[k];edit(x,y,c&&!c.water?7:0)
    msg('栈桥已收回 · 木材 +2')
   }else{eco.fill(x,y);msg('水沟已填平，可以铺地了')}
  }else if(mode==='pour'){
   if(!g){eco.digIce(x,y);p.water=3;msg('水壶已装满 · 可浇 3 次')}
   else{
    p.water--
    if(w.eco.cuts[k]){w.eco.cuts[k].water=35;if(g!==8)edit(x,y,0)}
    else{eco.patch(x,y).wet=100;if(o?.t==='bed')o.moist=65}
    msg('浇好了 · 水壶还剩 '+p.water+' 次')
   }
   fx('burst',{x,y,t:'water'})
  }else if(mode==='dig'){
   if(o){
    delete w.nodes[k]
    if(t==='sapling')give(Object.keys(treeSeeds).find(id=>treeSeeds[id]===o.tree))
    else if(t==='shoot')give(({reed:'reedRoot',flower:'daisy',berry:'fruit'})[o.kind])
    else give('wood')
   }else {eco.fill(x,y);give('sod'+g);stats.digs++}
  }else if(mode.startsWith('sod')){
   inv[mode]--;eco.fill(x,y,+mode.at(-1));eco.patch(x,y).tended=true;stats.laid++;if(!inv[mode])fx('resetMode')
  }else if(roots[mode]){
   const item=mode==='logBed'?'wood':mode==='berrySeed'?'fruit':mode,cost=mode==='berrySeed'?2:1
   inv[item]-=cost
   if(mode==='logBed')put(w,x,y,'stump',{rot:8,logBed:true})
   else if(mode==='spore')o.spore=true
   else put(w,x,y,'shoot',{kind:({reedRoot:'reed',daisy:'flower',berrySeed:'berry'})[mode],age:0})
   fx('burst',{x,y,t:'plant'});msg(mode==='logBed'?'菌木铺好了，接种菌种吧':mode==='spore'?'已接种 · 保持阴凉潮湿':'已种下'+name(mode))
   if(inv[item]<cost)fx('resetMode')
  }else if(treeSeeds[mode]){
   inv[mode]--;put(w,x,y,'sapling',{ready:data.time+DAY*1.4,tree:treeSeeds[mode],planted:data.time})
   fx('resetMode');msg('已种下'+name(treeSeeds[mode]))
  }else if(recipes[mode]){
   pay(recipes[mode].cost)
   if(mode==='bridge')edit(x,y,8)
   else{
    const b=put(w,x,y,mode)
    if(mode==='fire'){b.fuel=205;stats.fires++;fx('burst',{...b,t:'ignite'});sound('puff')}
    if(mode==='fire'||mode==='lamp')lights.push(b)
    if(mode==='bed'){b.growth=0;b.moist=0}
    if(mode==='pot')b.dish=null
    if(mode==='tent')data.home=k
   }
   msg('已建好'+name(mode));if(mode!=='bridge'||!plenty(recipes.bridge.cost))fx('resetMode')
  }else if(treeTypes.includes(t)){
   const sign=Math.sign(job.dx)||(hash(x,y,w.seed)>.5?1:-1)
   falls.push({x,y,t,sign,start:data.time})
   put(w,x,y,'stump',{tree:t});sound('creak')
  }else if(t==='rock'){
   delete w.nodes[k];scatter(x,y,['stone','stone','stone','stone'],0);sound('earth')
  }else if(t==='ripe'){
   const crop=crops[o.crop]
   give(crop.seed,2);give(o.crop,crop.yield+(o.pollinated?1:0))
   if(o.pollinated)msg('蜜蜂授过粉 · '+name(o.crop)+'多收 1 份')
   put(w,x,y,'bed',{moist:o.moist,growth:0})
  }else if(t==='fungus'){
   o.t='stump';o.spore=true;give('mush',2);give('spore');msg('留下菌丝，阴湿时还能再长')
  }else if(drops[t]){
   const root=({reed:'reedRoot',flower:'daisy',mush:'spore'})[t]
   if(root)give(root)
   if(foundSeeds[t])give(foundSeeds[t])
   if(t==='berry'&&!data.log.pet&&!data.log.fedHint){
    msg('点附近的野兔喂浆果，它会帮你捡材料');data.log.fedHint=true
   }
   give(...drops[t])
   if(t==='reed'&&g===4)put(w,x,y,'shoot',{kind:'reed',age:-45})
   else if(t==='berry')put(w,x,y,'bush',{ready:data.time+DAY*.87})
   else delete w.nodes[k]
  }
  fx('save')
 }
 // Drops remain real save objects. Resolve the landing on reachable land, even at a cliff.
 function scatter(x,y,ids,sign){
  const start=data.time
  ids.forEach((id,i)=>{
   let u=sign?sign*(8+i*8):Math.cos(i*2.4)*19,v=(sign?(i%2?1:-1)*(.5+hash(x,y,i))*10:Math.sin(i*2.4)*20)
   let a=x,b=y
   for(let scale=1;scale>.01;scale-=.16){
    const [dx,dy]=unproject(u*scale,v*scale),tx=x+dx,ty=y+dy
    if(pass(w,tx,ty)&&pathTo(w,{x,y},Math.round(tx),Math.round(ty))){a=tx;b=ty;break}
   }
   loot.push({x:a,y:b,ox:x,oy:y,id,start,slot:i})
  })
 }
 // Wild hares only roam visually. The fed one uses the same passable tiles as
 // the player so it cannot gather through water, cliffs or walls.
 let petRoute=[],petGoal=null,rethink=0
 function feed(b){
  const log=data.log
  if(log.pet?.day===day())return msg('松露会帮你捡拾，直到明天清晨')
  if(!b||near(p,b)>5.4)return msg('离野兔再近一点，轻轻扔出浆果')
  const treat=inv.fruit?'fruit':inv.veg?'veg':null
  if(!treat)return msg('野兔喜欢浆果和胡萝卜 · 带一份来投喂')
  stop();data.started=true;inv[treat]--
  p.flip=project(b.x-p.x,b.y-p.y)[0]<0;p.face=1
  log.pet={x:b.x,y:b.y,left:b.left,day:day(),treat,since:data.time,seed:b.seed,friend:true,hop:0,running:false}
  p.mind=full(p.mind+10)
  petRoute=[];petGoal=null;rethink=0
  fx('friend',{b,treat});sound('pluck');msg('松露愿意跟着你了 · 精神 +10');fx('save')
 }
 function follow(dt){
  const a=data.log.pet
  if(!a)return
  if(a.day!==day()){delete data.log.pet;msg('松露回窝了 · 今天可以再喂一次');return}
  const age=data.time-a.since
  if(age<1.8){a.running=false;return}
  if(near(p,a)>11||!pass(w,a.x,a.y)){
   a.x=p.x;a.y=p.y;petRoute=[];rethink=0
  }
  rethink-=dt
  if(rethink<=0){
   rethink=.23
   let target=null,best=6
   for(const d of loot){
    if(near(p,d)>5.25||data.time-d.start<1.1)continue
    const dist=near(a,d)
    if(dist<best){target=d;best=dist}
   }
   let dest=target||(near(a,p)>1.68?p:null)
   const next=dest?key(dest.x,dest.y):null
   if(!dest)petRoute=[]
   else if(next!==petGoal||!petRoute.length)petRoute=pathTo(w,a,Math.round(dest.x),Math.round(dest.y))||[]
   petGoal=next
  }
  a.running=!!petRoute.length
  if(!a.running){a.hop=0;return}
  const [x,y]=petRoute[0],dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy)
  if(!pass(w,x,y)){petRoute=[];return}
  a.hop=(a.hop+dt*2.9)%1
  const step=dt*(2.7+3.1*Math.sin(a.hop*Math.PI))
  if(Math.abs(dx)>.01)a.left=dx<0
  if(d<=step){a.x=x;a.y=y;petRoute.shift()}
  else{a.x+=dx*step/d;a.y+=dy*step/d}
 }
 function updateLoot(){
  for(let i=falls.length-1;i>=0;i--){
   const f=falls[i]
   if(data.time-f.start<FALL)continue
   falls.splice(i,1)
   const seed=Object.keys(treeSeeds).find(k=>treeSeeds[k]===f.t)
   if(!f.natural)scatter(f.x,f.y,['wood','wood','wood','wood',seed],f.sign)
   else if(near(f,p)<4.5)scatter(f.x,f.y,['wood',seed],f.sign)
   fx('burst',{x:f.x,y:f.y,t:f.t,land:f.sign});sound('earth');sound('snap');fx('save')
  }
  let collected={}
  for(let i=loot.length-1;i>=0;i--){
   const a=loot[i],dist=near(a,p)
   const pet=data.log.pet
   const assist=pet&&data.time-pet.since>1.8&&near(a,pet)<.96&&near(p,a)<5.5
   if(data.time-a.start<1.42||dist>1.24&&!assist)continue
   if(assist&&dist>1.24)pet.found=data.time
   loot.splice(i,1);collected[a.id]=(collected[a.id]||0)+1
   fx('burst',{...a,t:'collect'})
  }
  if(Object.keys(collected).length){
   for(const [id,n] of Object.entries(collected))give(id,n)
   sound('pluck');fx('save')
  }
 }
 function collect(a){
  if(!loot.includes(a))return
  data.started=true
  // Walk through the cluster so a single tap can collect the whole tree or rock.
  const group=loot.filter(b=>b.start===a.start&&b.ox===a.ox&&b.oy===a.oy)
  let x=Math.round(group.reduce((s,b)=>s+b.x,0)/group.length)
  let y=Math.round(group.reduce((s,b)=>s+b.y,0)/group.length)
  let routeTo=near({x,y},a)<=1.22&&pathTo(w,p,x,y)
  if(!routeTo){
   x=Math.round(a.x);y=Math.round(a.y)
   routeTo=pathTo(w,p,x,y,!pass(w,x,y))
  }
  if(!routeTo)return msg('需要绕到掉落物附近')
  stop();route=routeTo;target={x,y,action:false}
 }
 function plant(o,id){
  const c=crops[id]
  if(!c||o!==at(w,o.x,o.y)||o.t!=='bed'||o.crop||!inv[c.seed])return msg('需要空菜圃和种子')
  inv[c.seed]--;o.crop=id;o.growth=0;data.started=true
  sound('dig');fx('burst',{...o,t:'plant'});msg('已播种'+c.name+' · 再点菜圃浇水');fx('save')
 }
 function water(o){
  if(o!==at(w,o.x,o.y)||o.t!=='bed'||!o.crop)return
  if(sky.wet||o.moist>15)return msg('泥土还很湿润')
  if(!p.water)return msg('点岸边的水装满水壶')
  p.water--;o.moist=65;fx('burst',{...o,t:'water'});sound('snap');msg('浇好了 · 生长加快');fx('save')
 }
 function brew(o,slots){
  const dish=matchDish(slots)
  if(!dish||o!==at(w,o.x,o.y)||o.t!=='pot'||o.dish)return msg('需要空锅和四份食材')
  const cost={wood:1}
  for(let id of slots)cost[id]=(cost[id]||0)+1
  if(!plenty(cost))return msg('需要足够的食材和 1 木材')
  pay(cost);o.dish=dish;o.finish=data.time+dishes[dish].time;data.started=true
  fx('burst',{...o,t:'ignite'});sound('puff');msg(name(dish)+' · 正在炖煮');fx('save')
 }
 function serve(o){
  if(o!==at(w,o.x,o.y)||o.t!=='pot'||!o.dish||o.finish>data.time)return
  give(o.dish);fx('burst',{...o,t:'collect'});o.dish=null;delete o.finish;delete o.done;sound('pluck');fx('save')
 }
 function updateGrowth(dt=1){
  eco.update(sky,dt)
  for(let o of Object.values(w.nodes)){
   if(o.t==='bed'&&o.crop){
    o.moist=sky.wet?65:Math.max(0,o.moist-dt*(sky.hot?1.6:1))
    o.growth+=dt*eco.cropsAt(o,sky)/crops[o.crop].time
    if(o.growth>=1){o.t='ripe';o.growth=1;fx('burst',{...o,t:'ripe'})}
   }
   if(o.t==='pot'&&o.dish&&!o.done&&o.finish<=data.time){
    o.done=true
    if(near(p,o)<7){sound('hammer');msg(name(o.dish)+'做好了，点锅取餐')}
   }
   if(o.ready<=data.time){
    if((o.t==='stump'||o.t==='sapling')&&near(o,p)<1.1)continue
    o.t=o.t==='bush'?'berry':o.tree;delete o.ready;delete o.pollinated;o.born=data.time
   }
  }
 }
 function nearby(){
  let best=null,d=2.55
  const x=Math.round(p.x),y=Math.round(p.y)
  for(let i=x-2;i<=x+2;i++)for(let j=y-2;j<=y+2;j++){
   const o=at(w,i,j)
   if(o&&near(o,p)<d&&!['bush','sapling','shoot'].includes(o.t)&&!(o.t==='stump'&&(o.spore||o.logBed))&&!falls.some(f=>f.x===o.x&&f.y===o.y)){best=o;d=near(o,p)}
  }
  return best
 }
 function walk(dx,dy,dt,auto){
  let v=3.9*(!w.eco.ice&&!cell(w,p.x,p.y)?.65:cell(w,p.x,p.y)===4?.79:1),l=Math.hypot(dx,dy)||1
  const [u,vv]=project(dx,dy)
  if(u!==0)p.flip=u<0
  p.face=Math.abs(u)>Math.abs(vv)*.9?1:vv<0?2:0
  const f=auto?Math.min(1,dt*v/l):dt*v/l,x=p.x,y=p.y
  if(playable(w,x+dx*f,y))p.x+=dx*f
  if(playable(w,p.x,y+dy*f))p.y+=dy*f
  const d=Math.hypot(x-p.x,y-p.y)
  p.walking=d>.00001
  if(p.walking){
   let s=p.step;p.step+=d*1.65
   if(Math.floor(s/1.25)!==Math.floor(p.step/1.25)){
    sound(Math.floor(p.step/1.25)%2?'step':'step2')
    fx('burst',{x:p.x,y:p.y,t:sky.wet||!w.eco.ice&&!cell(w,p.x,p.y)||cell(w,p.x,p.y)===4?'wade':'step',dx:u,dy:vv,foot:Math.floor(p.step/1.25)%2})
   }
   if(Math.round(x)!==Math.round(p.x)||Math.round(y)!==Math.round(p.y))reveal(w,p)
  }else if(auto){stop();msg('前面有障碍')}
 }
 function tick(dt,input){
  if(data.dead||!data.started)return
  data.time+=dt
  follow(dt);updateLoot()
  const period=Math.floor(data.time/PERIOD)
  if(sky.hot&&timeOfDay()>=DUSK)sky=climate(data)
  if(period!==lastPeriod){
   lastPeriod=period;sky=climate(data)
   if(sky.weather==='storm')sound('thunder')
   if(period%5)msg(seasonNames[sky.season]+' · '+weatherNames[sky.weather]+(sky.wet?'，田地正吸收雨水':sky.hot?'，树下能乘凉':sky.cold?'，靠近火堆取暖':''))
  }
  if(lastSecond!==Math.floor(data.time)){
   lastSecond=Math.floor(data.time);updateGrowth()
   if(lastSecond%DAY===DUSK)msg('黄昏了，记得在入夜前生火')
   if(lastSecond%DAY===NIGHT)msg('天黑了，靠近火光或点火把')
   if(lastSecond%DAY===0&&lastSecond)msg(seasonNames[sky.season]+' · '+weatherNames[sky.weather]+' · 第 '+day()+' 天')
  }
  p.walking=false
  flourish=Math.max(0,flourish-dt);repel=Math.max(0,repel-dt)
  if(input&&(input[0]||input[1])){stop();walk(...input,dt,false)}
  else if(fishing)fishStep(dt)
  else if(job){
   job.progress+=dt/job.length*(job.perfect?1.5:1)
   if(!job.hit&&job.progress>=.62){job.hit=true;strike()}
   if(job&&job.progress>=1){
    if(--job.count>0){job.progress=0;job.hit=false}
    else if(job.mode==='channel'&&furrow.length){
     const [a,...rest]=furrow
     order(a.x,a.y,'channel');if(target)furrow=rest
    }else stop()
   }
  }else if(route.length){
   const [a,b]=route[0],dx=a-p.x,dy=b-p.y
   if(Math.hypot(dx,dy)<.04){p.x=a;p.y=b;route.shift()}
   else walk(dx,dy,dt,true)
  }else if(target){
   if(target.bob){
    const bob=target.bob;stop()
    eco.digIce(bob.x,bob.y)
    if(!eco.fishWater(bob.x,bob.y))return msg('鱼游不到这里')
    fishing=startFishing(data,sky,bob,dark(),eco)
    const {dx,dy}=fishing;p.flip=dx<0;p.face=Math.abs(dx)>Math.abs(dy)*.8?1:dy<0?2:0
    fx('burst',{...bob,t:'water'});sound('snap')
   }else if(target.visit){stop();fx('boat')}
   else if(target.action)start()
   else stop()
  }
  p.torch=Math.max(0,p.torch-dt)
  for(let f of lights){
   if(f.t==='fire'&&f.fuel>0)f.fuel=Math.max(0,f.fuel-dt)
  }
  const lit=litHere()
  p.warm=Math.max(0,p.warm-dt);p.cool=Math.max(0,p.cool-dt)
  let shelter=false
  if(sky.hot||sky.wet)for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){
   if([...treeTypes,'tent'].includes(at(w,p.x+x,p.y+y)?.t))shelter=true
  }
  const warm=p.torch>0||boatEnabled(data)||lights.some(f=>f.fuel>0&&near(f,p)<3.65)
  const delta=sky.cold&&!warm&&!p.warm?sky.weather==='heavySnow'?-1.25:-.73:sky.hot&&!p.cool&&!shelter?1.1:0
  p.heat=full(p.heat+dt*(delta||clamp(50-p.heat,-3.5,warm?3.5:1.8)))
  const freezing=p.heat<12,scorching=p.heat>88
  weatherAlert=Math.max(0,weatherAlert-dt)
  if(freezing||scorching){
   p.hp-=dt*.64;reason=freezing?'失温':'酷热'
   if(!weatherAlert){weatherAlert=12;msg(freezing?'太冷了，靠近石灶或点火把':'太热了，到树荫下或喝凉茶')}
  }
  if(sky.wet&&!warm&&!shelter)p.mind=full(p.mind-.17*dt)
  p.hunger=full(p.hunger-dt*(p.walking?.38:.286)*(freezing?1.25:1))
  p.mind=full(p.mind+dt*(lit?.49:dark()?-1.13:timeOfDay()>DUSK?-.16:.065))
  if(p.hunger===0){p.hp-=dt*1.55;reason='饥饿'}
  if(p.mind===0){p.hp-=dt*.9;reason='精神耗尽'}
  if(lit&&p.hunger>55)p.hp=full(p.hp+.27*dt)
  dim=dark()&&!lit?dim+dt:0;hurt=Math.max(0,hurt-dt);grace=Math.max(0,grace-dt)
  if(dim<1)shades=[]
  if(dim>3&&shades.length<(p.mind<42?2:1)){
   const a=hash(day(),shades.length,w.seed)*6.28
   if(!shades.length)msg('夜魇靠近时，点驱赶把它击退')
   shades.push({x:p.x+Math.cos(a)*4,y:p.y+Math.sin(a)*4})
  }
  for(let s of shades){
   const d=near(p,s)||.01,k=dt*(.84+Math.min(.8,day()*.09))/d
   s.x+=(p.x-s.x)*k;s.y+=(p.y-s.y)*k
   if(d<.65&&grace<=0){
    p.hp-=13;p.mind=full(p.mind-5);hurt=.35;grace=2.8;reason='夜魇袭击';sound('puff');msg('夜魇怕光，快生火！')
    s.x=p.x+2;s.y=p.y-2
   }
  }
  if(p.hp<=0){p.hp=0;data.dead=reason;stop();fx('save');fx('death')}
 }
 function revive(){
  const home=w.nodes[data.home],x=home?.x||0,y=home?.y||0
  let found
  for(let i=0;!found&&i<=R;i++)for(let a=x-i;a<=x+i&&!found;a++)for(let b=y-i;b<=y+i;b++)if(pass(w,a,b)){found=[a,b];break}
  if(!found)return
  p.x=found[0];p.y=found[1];p.hunger=61;p.hp=85;p.mind=76;p.torch=0;p.water=3
  skipNight();data.dead=false;stop();reveal(w,p);fx('save')
 }
 return {data,eco,trace,get furrow(){return furrow},turnLamp,nap,feed,visit,mend,supply,cast,reel,accent,repelNight,get flourish(){return flourish},get repel(){return repel},get fishing(){return fishing},order,stop,tick,check,nearby,eat,cook,collect,plant,water,brew,serve,get sky(){return sky},fuel,sleep,recover,revive,lightTorch,plenty,timeOfDay,day,dark,
  get job(){return job},get target(){return target},get shades(){return shades},get lit(){return litHere()},get hurt(){return hurt},
  get byFire(){return lights.some(f=>f.fuel>0&&near(f,p)<3.65)}}
}
