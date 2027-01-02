import {household,siteError,front,prepare,residence,removeHouse,occupiedHouse,beside,remodel,upgradeRoom} from './homestead.js'
import {journal} from './journal.js'
import {farmPlans,farmNames,farmTick,plumb,shore,supplied,machineTip,thinWild,milestone} from './farm.js'
import {tendPantry,staleStack,compost,stock} from './pantry.js'
import {frontier} from './den.js'
import {relief,ruin} from './relief.js'
import {rinseTime,panStatus,hasPan,running} from './tide.js'
import {warfare} from './combat.js'
import {weapons,extra,provisions,newNames,labelMap,stationTier,armor} from './arsenal.js'
import {inventory,migratePack,fits,putDown,organize} from './packs.js'
import {fall,drift,landing} from './afterlife.js'
import {animals} from './fauna.js'
import {materials,plans,vein,veinNames} from './materials.js'
import {maxFuel,burnRate,isHearth,fireLevel,levels,fireRadius,quickFuel,worth,kindling,vegetationFire} from './hearth.js'
import {nest,durability,salvage,wildNames,wildPlans,bugItem,interpolate,housing,homeTips,homeInfo,hiveType,tradeFor,gardenProducts,hasProduct,sortedSeed,residents} from './wilds.js'
import {oarSplash} from './inlet.js'
import {exposure} from './exposure.js'
import {nature,roots,freshNature,restoreNature} from './ecology.js'
import {baseLook,readLook,readCloset} from './looks.js'
import {key,generate,settle,migrateMap,cell,at,pass,solid,playable,hasExit,wouldTrapPlayer,restoreFooting,put,treeTypes,clamp,pathTo,walkingPath,groundNames,reveal,N,R,hash,project,unproject} from './world.js'
import {climate,DAY,PERIOD,seasonNames,weatherNames,treeSeeds,seedNames,crops,harvestFor,dishes,matchDish} from './seasons.js'
import {newLog,catchNames,species,afloat,sailTo,mooring,startFishing,fishingTick} from './lake.js'
import {tools,placeable,hammerable,life,usable,take,wear,storeItem,syncKit,restoreTools,putAwayTorch} from './gear.js'
export {DAY}
export const DUSK=121,NIGHT=152,ARCHIVE=5,FALL=1.32
export const titles={
 ...farmNames,...newNames,...labelMap,...materials,...wildNames,...roots,...Object.fromEntries(Object.entries(tools).map(([id,a])=>[id,a.label])),cube:'土块',study:'野外手册',channel:'挖沟',pour:'浇灌',fill:'回填',shoot:'新芽',fungus:'菌菇',aimLight:'遮光板',
 ...catchNames,rabbit:'野兔',fish:'鲜鱼',...seedNames,...Object.fromEntries(Object.entries({...crops,...dishes}).map(([k,d])=>[k,d.name])),
 lodge:'溪木大屋',masonry:'大屋外墙',stoop:'大屋门廊',pot:'焖煮炉',sapling:'幼树',oak:'橡树',maple:'枫树',pine:'冷杉',birch:'白桦',rock:'岩石',grass:'草丛',reed:'芦苇',stone:'碎石',twig:'枯枝',
 berry:'浆果',bush:'浆果丛',mush:'蘑菇',flower:'雏菊',stump:'树桩',fire:'石灶',tent:'帐篷',lamp:'萤灯',bed:'农田',ripe:'胡萝卜',bridge:'栈桥',
 charcoal:'木炭',wood:'木材',fiber:'干草',fruit:'浆果',veg:'胡萝卜',meal:'烤杂蔬',herb:'花瓣',torch:'火把'
}
export const recipes={
 ...tools,...farmPlans,...wildPlans,...plans,...extra,
 lodge:{table:true,cost:{board:3,cut:2,rope:2},desc:'选一块 3×2 的空地，门前留一格。点屋进门，可睡觉、换装、储物、挪家具，扩建后能做饭。'},
 study:{cost:{fiber:2},desc:'拿在手里，点地面或生物，查看环境与习性。'},
 fire:{cost:{wood:2,stone:6,flint:1},desc:'石圈隔火，燃尽能重燃。雨天烧得快，可添柴、烤食物。'},
 tent:{table:2,cost:{board:2,rope:2,rush:4},desc:'可设为气球回营点。黄昏以后睡到次日清晨。'},
 pot:{table:true,cost:{cut:2,charcoal:2,board:1},desc:'按食谱放 2 至 4 份食材。用 1 木材生火，接通管道免柴并加快焖煮。'},
 bridge:{cost:{wood:2},desc:'在岸边或栈桥旁的水面上铺一格。'},
 lamp:{table:true,cost:{board:1,cut:1,firefly:2},desc:'无需添柴。可调方向，把亮处留给营地，暗处留给萤火虫。'},
 logBed:{cost:{wood:1},desc:'放到林下，再用菌种接种。'},
 berrySeed:{cost:{fruit:2},desc:'种在林地或草甸，养成浆果丛。'}
}
const drops={berry:['fruit',1],mush:['mush',1],flower:['herb',2],grass:['fiber',3],reed:['rush',3],twig:['stick',3],rock:['stone',4],stone:['stone',2],ripe:['veg',3],stump:['wood',1]}
export const food={...provisions,honey:[11,4,1],perch:[17,3,1],carp:[22,4,1],moonfish:[17,3,19],fruit:[15,0,1],veg:[24,5,0],mush:[12,0,-6],meal:[27,6,3],herb:[0,3,12],tomato:[15,2,1],corn:[19,2,0],pumpkin:[23,3,0],turnip:[17,3,1],
 ...Object.fromEntries(Object.entries(dishes).map(([k,d])=>[k,d.effect]))}
export const name=id=>id.startsWith('sod')?(id==='sod4'?'湿地草皮':groundNames[+id.at(-1)]+'地皮'):titles[id]||id
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const full=v=>clamp(v,0,100)
export const itemOrder=[...Object.keys(materials),'bee','firefly','butterfly','honey','silk','wool','feather','shell','meal','veg','fruit','tomato','corn','turnip','pumpkin','mush',...Object.keys(dishes),...species,'herb','wood','charcoal','fiber','stone','reedRoot','spore','daisy',...Object.keys(seedNames)]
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
// Save just the differences from seeded terrain. Five worlds and their
// backups otherwise easily exhaust mobile storage after the map expansion.
const originals=new WeakMap()
function remember(w){
 const cells=Object.keys(w.nodes).map(Number),types=[]
 for(const k of cells)types[k]=w.nodes[k].t
 originals.set(w,{cells,types})
 return w
}
// A removed delta means "restore the seeded tile", including empty ground.
export const originalType=(w,k)=>originals.get(w)?.types[k]
function changes(w){
 const {cells,types}=originals.get(w),nodes={}
 for(const k of cells)if(!w.nodes[k])nodes[k]=null
 for(const o of Object.values(w.nodes)){
  const k=key(o.x,o.y)
  if(types[k]!==o.t||Object.keys(o).length>3)nodes[k]=o
 }
 return nodes
}
export function newGame(seed,firstSeason=0){
 const w=generate(seed),p={worn:{},look:{...baseLook,bag:0},closet:readCloset(),wet:0,warm:0,cool:0,umbrella:false,aboard:false,water:0,heat:50,x:0,y:0,hp:100,hunger:76,mind:92,torch:0,face:0,step:0,flip:false,walking:false}
 thinWild(w);remember(w)
 w.eco=freshNature(firstSeason);w.eco.sparseFood=true
 reveal(w,p)
 return {w,p,firstSeason,log:newLog(),loot:[],falls:[],inv:{},kit:Object.fromEntries(Object.keys(tools).map(id=>[id,[]])),slots:[],time:0,started:false,dead:false,guide:0,stats:{eaten:0,fires:0,digs:0,laid:0},home:null}
}
// This optional settlement start shares no inventory or storage key with main.
export function homesteadStart(seed=731,season=0){
 const d=newGame(seed,season)
 if(seed===731){
  for(const [x,y] of [[1,-1],[2,0]])delete d.w.nodes[key(x,y)]
 }
 for(const [id,n] of Object.entries({lodge:1,...remodel,wood:2,veg:2,mush:2}))storeItem(d,id,n)
 d.p.hand='lodge';d.guide=9
 return d
}
export function saveData(data,compact=false){
 return JSON.stringify(worldState(data,compact))
}
// The room encoder serializes immediately. Keep transient references local
// to that call and avoid a save / parse round trip for each outgoing frame.
export function worldState({w,p,log,inv,kit,slots,time,started,dead,guide,stats,home,firstSeason,loot,falls},compact=false){
 let seen
 if(compact){
  const runs=[]
  for(let i=0;i<w.seen.length;i++)if(w.seen[i]){
   const start=i
   while(w.seen[i+1])i++
   runs.push(start,i-start+1)
  }
  seen={runs}
 }else seen=Array.from(w.seen)
 return {v:ARCHIVE,legacy:w.legacy,classic:w.classic,delta:true,eco:w.eco,log,kit,slots,seed:w.seed,nodes:changes(w),seen,edits:w.edits,p,inv,time,started,dead,guide,stats,home,firstSeason,loot,falls}
}
export function loadData(str){
 const o=migrateMap(JSON.parse(str))
 if(o.v===ARCHIVE&&Array.isArray(o.seen?.runs)){
  const {runs}=o.seen,seen=new Uint8Array(N*N)
  let end=0
  for(let i=0;i<runs.length;i+=2){
   const a=runs[i],n=runs[i+1]
   if(!Number.isInteger(a)||a<end||!Number.isInteger(n)||n<1||a+n>seen.length)throw Error('bad map run')
   end=a+n;seen.fill(1,a,end)
  }
  o.seen=seen
 }
 if(![1,2,3,4,ARCHIVE].includes(o.v)||!Number.isInteger(o.seed)||!o.nodes||!o.inv||!o.stats||!o.edits||o.seen?.length!==N*N||!Number.isFinite(o.time)||!['x','y','hp','hunger','mind'].every(k=>Number.isFinite(o.p[k])))throw Error('bad archive')
 const w=generate(o.seed,!!o.legacy,o.v<5||!!o.classic)
 // A classic delta always refers to the original, unthinned generation.
 if(w.classic&&o.eco)delete o.eco.sparseFood
 if(o.eco?.sparseFood)thinWild(w)
 remember(w);w.seen.set(o.seen);w.edits=o.edits
 if(o.delta){
  for(let k in o.nodes)if(o.nodes[k])w.nodes[k]=o.nodes[k];else delete w.nodes[k]
 }else w.nodes=o.nodes
 for(const k in w.edits)w.tiles[k]=w.edits[k]

 const {p,inv,time,started,dead,guide,stats,home}=o
 for(const n of Object.values(o.nodes))if(n?.t==='lodge')upgradeRoom(n,p.inside?.serial===n.serial?p.inside:null)
 p.look=readLook(p.look);p.closet=readCloset(p.closet)
 if(o.v===1){
  Object.assign(p,{water:3,heat:50,wet:0,warm:0,cool:0});inv.carrotSeed=1
  for(const n of Object.values(w.nodes)){
   if(n.t==='bed'||n.t==='ripe'){
    n.crop='veg';n.growth=n.t==='ripe'?1:clamp(1-(n.ready-time)/95,0,1);n.moist=30;delete n.ready
   }
  }
  o.firstSeason=0;o.loot=[];o.falls=[]
 }
 if(!Array.isArray(o.loot)||!Array.isArray(o.falls)||!seasonNames[o.firstSeason])throw Error('bad seasonal state')
 w.eco=o.eco;w.eco=restoreNature({...o,w})
 if(o.v<5){
  // Never reroll a classic world or fill an intentionally cleared cell.
  const blocked=new Set([...Object.keys(o.edits),...Object.keys(w.eco.cuts),...Object.keys(w.eco.soil),...Object.keys(o.nodes)])
  for(const a of [p,...o.loot,...o.falls,o.log?.pet].filter(Boolean))blocked.add(String(key(a.x,a.y)))
  settle(w,k=>!!w.seen[k]||blocked.has(String(k)))
  w.eco.visitors=w.eco.visitors.filter(a=>!['bee','frog'].includes(a.kind))
 }
 for(const [k,n] of Object.entries(w.nodes)){
  if(n.t==='saltLick'){
   if(!w.herdStarts)Object.defineProperty(w,'herdStarts',{value:[]})
   if(w.classic)w.herdStarts.push({x:n.x,y:n.y})
   delete w.nodes[k]
  }
  if(n.t==='hive')delete n.honey
  // Empty or occupied legacy traps must wait for a full wind cycle.
  if(n.t==='trap'&&n.again==null)n.again=time+DAY/2
 }
 w.eco.visitors=w.eco.visitors.filter(a=>a.kind!=='yak'&&(a.kind!=='turkey'||a.home&&at(w,a.home.x,a.home.y)?.t==='shellBed'))
 delete w.eco.fireDay
 if(p.lantern&&!inv.lantern)p.lantern=false
 const log={...newLog(),...o.log}
 for(let k of ['tier','day','delivered','off','beam'])delete log[k]
 if(!w.herdStarts&&!w.eco.herds){
  const starts=[]
  for(let y=-R+8;y<R;y+=16)for(let x=-R+8;x<R;x+=16)if(cell(w,x,y)===1&&pass(w,x,y))starts.push({x,y})
  Object.defineProperty(w,'herdStarts',{value:starts})
 }
 const d={p,log,inv,kit:o.kit||{},slots:o.slots||[],time,started,dead,guide,stats,home,w,firstSeason:o.firstSeason,loot:o.loot,falls:o.falls}
 p.aboard=!!(p.aboard&&inv.boat&&afloat(w,p.x,p.y))
 // Unplaced old planters become tools. Existing fields keep their crop.
 restoreTools(d)
 for(const a of [...d.loot,...(p.savedCargo||[]),...Object.values(w.nodes).flatMap(a=>a.contents||[])])
  if(a.id==='bed'){a.id='hoe';a.unit={left:life('hoe'),water:0}}
 for(const o of Object.values(w.nodes))if(o.contents?.some(r=>['torch','hoe'].includes(r.id)&&r.n>1)){
  for(const r of [...o.contents])if(['torch','hoe'].includes(r.id)&&r.n>1){
   const n=r.n;r.n=1
   for(let i=1;i<n;i++)(o.contents.length<({chest:10,cellar:12,vault:20}[o.t]||0)?o.contents:(p.savedCargo??=[])).push({id:r.id,n:1,unit:{left:life(r.id),water:0}})
  }
 }
 syncKit(d);migratePack(d)
 if(!dead&&!p.aboard&&!cell(w,p.x,p.y)&&!pass(w,p.x,p.y))throw Error('off map')
 restoreFooting(d)
 return d
}
export function session(data,event=()=>{}){
 const {w,p,inv,stats,loot,falls}=data
 syncKit(data);migratePack(data)
 for(const id in inv)if(inv[id])stock(data,id)
 let sky=climate(data),lastPeriod=Math.floor(data.time/PERIOD),weatherAlert=false
 let fishing=null,repel=0,route=[],target=null,job=null,hurt=0,grace=0,dim=0,lastSecond=Math.floor(data.time),shades=[],reason=''
 let furrow=[],sidestep=null,guard=null,counter=null
 const group=data.group,secondary=!!data.follower
 const lights=group?.lights||Object.values(w.nodes).filter(o=>isHearth(o.t)||o.t==='lamp')
 if(group)group.lights=lights
 let book
 const fx=(type,detail={})=>{
  if(type==='save'&&book&&!data.dead)book.update(true,false)
  event(type,detail)
 },msg=text=>fx('note',{text}),sound=id=>fx('sound',{id})
 const bags=inventory(data,{msg,fx,sound,stop,name})
 book=journal(data,{stow:bags.stow,sound,msg,fx})
 const eco=nature(data,lights,(kind,o)=>{
  if(kind==='bank'){stop();petRoute=[];reveal(w,p);msg('春冰消融，已回到岸边')}
  else fx(kind,o)
 })
 for(const o of lights)if(isHearth(o.t))o.fuel=clamp(o.fuel||0,0,maxFuel(o))
 const burning=vegetationFire(data,lights,eco,{sound,fx,msg,removeHost,edit})
 const rescue=relief(data,eco,burning,{msg,sound,fx})
 function rush(){
  if(p.inside||data.dead||p.aboard||job?.mode==='eat'||!rescue.alarm())return
  const src=rescue.source()
  stop();data.started=true
  if(src){
   const {x,y}=src
   route=src.route;target={x,y,flood:true}
   msg('赶往引水沟 · 到达后开闸灭火')
  }else{
   const o=rescue.alarm()
   if(!o)return
   if(!o.burn.lit)return order(o.x,o.y,'hand')
   const tool=inv.can&&p.water?'can':inv.ice?'ice':inv.manure?'manure':null
   if(tool)return order(o.x,o.y,tool)
   approach(o.x,o.y);msg('附近没有活水沟 · 用浇水壶、冰块或粪肥')
  }
 }
 const fauna=animals(data,{sound,msg})
 const watch=frontier(data,{benchNear,msg,fx,sound,eco,stow:bags.stow,burning,fireNearby:()=>fireNearby()})
 // All damage goes through the live node, including arrows in flight and
 // simultaneous hits. The first lethal hit removes the node before dropping loot.
 function hitHome(o,amount){
  const {x,y,t}=o
  if(at(w,x,y)!==o||o.burn||!durability[t]&&!hammerable(t))return
  const hp=o.integrity??(t==='hive'?69-23*(o.hits||0):durability[t]||3)
  o.integrity=Math.max(0,hp-amount)
  if(t==='hive'){delete o.hits;fauna.upset(o,4)}
  if(t==='web'){
   o.awakeUntil=data.time+35
   if(!(o.rest>data.time)&&!w.eco.visitors.some(a=>!a.leaving&&a.kind==='webSpider'&&a.home.x===x&&a.home.y===y)){
    w.eco.visitors.push({kind:'webSpider',x,y,home:{x,y},since:data.time,resident:true,wait:data.time+.35,seed:hash(x,y,w.seed)*12})
    sound('pounce')
   }
  }
  const gone=!o.integrity
  sound(gone?'shatter':t==='web'?'snap':t==='hive'?'axe':'hammer')
  fx('burst',{x,y,t,mode:'breakHome',last:gone})
  if(gone){
   delete w.nodes[key(x,y)]
   for(const a of w.eco.visitors)if(a.resident&&!a.leaving&&a.home.x===x&&a.home.y===y){
    a.leaving=data.time||.001;a.until=data.time+1.2;delete a.warn
   }
   if(t==='altar'&&watch.tower.log.pos&&near(o,watch.tower.log.pos)===0)delete watch.tower.log.pos
   if(t==='lodge'){removeHouse(w,o);plumb(w)}
   if(t==='sprinkler')burning.machines.delete(o)
   if(t==='apiary')removeHost(o)
   if(farmNames[t])plumb(w)
   if(data.home===key(x,y))data.home=null
   if(lights.includes(o))lights.splice(lights.indexOf(o),1)
   const scrap=salvage[t]||reclaim(o)
   scatter(x,y,scrap,0)
   msg(name(t)+(nest(t)?'已破坏':'已拆除')+' · '+[...new Set(scrap)].map(name).join('、'))
   stats.dismantled=(stats.dismantled||0)+1
  }
  fx('save')
  return gone
 }
 const combat=warfare(data,{hitHome,watch,fx,msg,sound,eco,scatter,damage,stop,walk,injure(power,source){
  if(grace>0||p.inside)return 0
  const n=bags.absorb(power)
  p.hp-=n;hurt=.38;grace=.20;reason=source+'袭击'
  sound('bruise');fx('burst',{...p,t:'repel'})
  return n
 }})
 function warning(){
  if(p.inside)return
  if(data.dead||p.aboard||sidestep||job?.mode==='eat'||fishing)return
  for(const [a,s] of combat.tells)if(s.victim===p&&!s.second&&!s.evaded&&near(p,s)<.92)return {a,s}
 }
 // Pick an open side at the instant of the input. Check the same foot
 // collision as walking all along the short arc, including at diagonals.
 function dodge(){
  const danger=warning()
  if(!danger)return false
  const {a,s}=danger,axis=Math.atan2(a.y-p.y,a.x-p.x)
  const choices=[]
  for(const angle of [1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3,3.5,-3.5,4]){
   const k=axis+angle*Math.PI/4,dx=Math.cos(k)*1.24,dy=Math.sin(k)*1.24
   const end={x:p.x+dx,y:p.y+dy}
   if(near(end,s)<1.03||near(end,a)<.8)continue
   let clear=true
   for(let i=1;i<=14;i++)if(!playable(w,p.x+dx*i/14,p.y+dy*i/14)){clear=false;break}
   if(clear)choices.push({...end,score:Math.abs(near(a,end)-Math.min(near(a,p),1.44))})
  }
  const dst=choices.sort((a,b)=>a.score-b.score)[0]
  if(!dst){msg('没有闪避空间，避开障碍物');return false}
  stop();s.evaded=true;sidestep={...dst,until:data.time+.26}
  guard={a,s}
  sound('swoosh');fx('burst',{x:p.x,y:p.y,t:'wade'});return true
 }
 function attack(a,id,manual=true){
  if(p.inside)return false
  if(guard&&!guard.s.second&&combat.tells.get(guard.a)===guard.s){
   if(a&&a!==guard.a)return false
   const profile=weapons[id]||weapons.hand
   // A queued riposte must not chase a distant target across the map.
   if(near(p,guard.a)>Math.max(profile[1]+.55,3.4))return false
   counter={a:guard.a,id}
   return true
  }
  if(sidestep)return false
  if(fishing||job?.mode==='eat')return false
  return combat.attack(a,id,manual)
 }
 if(data.dead&&!p.spirit)p.spirit={x:p.x,y:p.y,age:3}
 const fireNearby=()=>lights.some(f=>fireRadius(f)>near(f,p))
 function fireVolume(){
  let volume=p.torch>0?.07:0
  for(const f of lights){
   const radius=fireRadius(f)
   if(radius)volume=Math.max(volume,(.08+radius*.066)*clamp(1.38-near(p,f)/(radius+1),0,1))
  }
  return Math.round(volume*100)/100
 }
 // Loading and turning a light can happen while the simulation clock is paused.
 if(data.time===0&&!w.eco.visitors.length)residents(data,Object.values(w.nodes),sky,0,eco.bright)
 const litHere=()=>!!p.inside||timeOfDay()>=DUSK&&at(w,p.x,p.y)?.t==='stoop'||eco.bright(p.x,p.y)
 function inlay(o){
  if(!o||o.t!=='lamp'||o.prism||!inv.star||o.burn||data.dead||p.aboard||near(o,p)>2||at(w,o.x,o.y)!==o)return false
  take(data,'star');o.prism=true;o.off=false;delete o.beam
  stats.prisms=(stats.prisms||0)+1
  sound('bell');fx('burst',{...o,t:'perfect'});msg('星露灯亮起 · 水边芦苇白天也能聚萤');fx('save')
  return true
 }
 function turnLamp(o,dir){
  if(!o||o.t!=='lamp')return
  o.off=dir==='off'
  if(Array.isArray(dir))o.beam=dir
  else delete o.beam
  sound('snap');fx('save');msg(o.off?'灯已熄灭':o.beam?'已调整灯光朝向':'四面照明')
 }
 const timeOfDay=()=>data.time%DAY,day=()=>1+Math.floor(data.time/DAY),dark=()=>timeOfDay()>=NIGHT
 const plenty=cost=>Object.keys(cost).every(k=>(inv[k]||0)>=cost[k])
 function pay(cost){for(let k in cost)inv[k]-=cost[k]}
 const give=bags.stow
 function edit(x,y,v){
  const k=key(x,y);w.tiles[k]=v;w.edits[k]=v;fx('terrain',{x,y})
 }
 const house=household(data,{stop,fx,msg,sound,plenty,pay,supplied})
 function stop(){house.cancel();sidestep=null;counter=null;combat.cancel();furrow=[];route=[];target=null;job=null;fishing=null;p.walking=false}
 function damage(id,n=1){
  if(weapons[id])fx('condition',{id})
  if(wear(data,id,n)){sound('break');msg(name(id)+'用坏了');fx('broken',{id})}
 }
 function benchNear(){
  if(p.inside)return
  const x=Math.round(p.x),y=Math.round(p.y)
  let found
  for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
   const o=at(w,x+i,y+j)
   if(!o||o.burn||near(p,o)>3)continue
   if(o.t==='altar')return o
   if(o.t==='lab'||o.t==='bench'&&!found)found=o
  }
  return found
 }
 function canLearn(id,table=benchNear()){
  const plan=recipes[id]
  if(!plan)return false
  if(!plan.table||p.learned?.includes(id))return true
  if(p.inside)return false
  return !!table&&!table.burn&&at(w,table.x,table.y)===table&&near(p,table)<=3&&
   (stationTier[table.t]>=Number(plan.table)||table.t==='bench'&&['cage','hareHouse'].includes(id)&&supplied(w,table))
 }
 // A working water link distributes drawings to connected crew. Knowledge
 // is personal afterwards, even if the line freezes or the table is lost.
 function recordPlans(ids,table){
  const crew=group&&supplied(w,table)?[p,...group.others(p)]:[p]
  for(const member of crew){
   const list=member.learned??=[]
   for(const id of ids)if(!list.includes(id))list.push(id)
  }
  return crew.length>1
 }
 // Simulate the entire order before paying. Intermediate parts move
 // straight from the workshop into the project, never into a full bag.
 function assembly(id,table=benchNear(),commit=false){
  if(!recipes[id]||data.dead||p.aboard)return
  const stock={...inv},learn=[],parts={}
  function part(item,count){
   const r=recipes[item]
   if(!canLearn(item,table))return false
   for(const [k,q] of Object.entries(r.cost)){
    const n=q*count,missing=n-(stock[k]||0)
    if(missing>0){
     if(!['star','board','cut','circuit','rope','paper'].includes(k)||!part(k,missing))return false
     parts[k]=(parts[k]||0)+missing
    }
    stock[k]-=n
   }
   stock[item]=(stock[item]||0)+count*(r.qty||1)
   if(r.table&&!p.learned?.includes(item)&&!learn.includes(item))learn.push(item)
   return true
  }
  if(!part(id,1))return
  const cost={}
  for(const k in inv)if(stock[k]<inv[k])cost[k]=inv[k]-stock[k]
  if(!commit)return {cost,parts,learn}
  stop();data.started=true;pay(cost)
  const count=recipes[id].qty||1,extra=count-give(id,count)
  const sent=learn.length&&recordPlans(learn,table)
  stats.made=(stats.made||0)+1+Object.values(parts).reduce((a,b)=>a+b,0)
  msg('完成'+name(id)+(extra?' · '+extra+' 件放在脚边':'')+(learn.length?(sent?' · 全员学会 ':' · 学会 ')+learn.length+' 张配方':''))
  sound('craftBench');fx('burst',{...(learn.length?table:p),t:'perfect'});fx('save');return true
 }
 function craft(id,table=benchNear()){
  const plan=recipes[id]
  if(!plan||data.dead||p.aboard||!plenty(plan.cost)||!canLearn(id,table))return false
  stop();data.started=true;pay(plan.cost)
  const count=plan.qty||1,extra=count-give(id,count)
  const first=plan.table&&!p.learned?.includes(id)
  if(first){
   const sent=recordPlans([id],table)
   msg((sent?'全员学会制作':'学会制作')+name(id)+(extra?' · '+extra+' 件放在脚边':' · 下次可随身做'))
  }
  stats.made=(stats.made||0)+1
  sound(plan.table?'craftBench':life(id)?'craftTool':plan.cost.wood?'assemble':'weave');fx('burst',{...(first?table:p),t:'perfect'});fx('save')
  return true
 }
 function land(){
  if(!p.aboard)return
  p.aboard=false;damage('boat');reveal(w,p);fx('burst',{...p,t:'water'});sound('splash');fx('save')
 }
 function navigate(x,y){
  const path=sailTo(w,p,x,y)
  if(!path)return msg('沿着相连的水面划，找一处空岸上岸')
  stop();route=path.steps;target={x,y,landing:path.landing,action:false}
 }
 function cast(water){
  if(p.inside)return
  if(data.dead||!usable(data,'rod'))return msg('先做一根钓竿')
  const spot=p.aboard?(water&&near(p,water)<=3&&!cell(w,water.x,water.y)?{shore:{x:p.x,y:p.y},steps:[],bob:water}:null):mooring(w,p,water)
  if(!spot)return msg(p.aboard?'在船边三格内下竿':'这片水离岸太远，可以先架栈桥')
  const cut=w.eco.cuts[key(spot.bob.x,spot.bob.y)]
  if(cut&&!cut.linked)return msg('这里的水不通湖泊，鱼游不过来')
  stop();data.started=true;route=spot.steps
  target={...spot.shore,bob:spot.bob,action:false}
  fx('note',{text:w.eco.ice?'凿开冰面 · 等鱼漂下沉':route.length?'去水边下竿':'等鱼漂下沉'})
 }
 function reel(held){
  if(!fishing)return
  if(held&&fishing.phase==='bite'){
   fishing.phase='fight';msg('');sound('reel');fx('burst',{...fishing.bob,t:'water'})
  }
  fishing.held=held
 }
 function fishStep(dt){
  const outcome=fishingTick(fishing,dt)
  if(!outcome)return
  const {bob,fish,size}=fishing,{log}=data
  if(outcome==='bite'){
   msg('咬钩了！按住收线')
   sound('bell');fx('burst',{...bob,t:'water'});return
  }
  if(outcome==='gone'){msg('鱼跑了 · 再点鱼竿重新下竿');sound('splash');stop();return}
  if(fish==='moonfish')w.eco.shoals[key(bob.x,bob.y)]=data.time+21
  log.landed++;log.best=Math.max(size,log.best)
  const record=size>(log.record[fish]||0);log.record[fish]=Math.max(size,log.record[fish]||0)
  give(fish);sound('splash');sound(record?'joy':'happy');fx('burst',{...bob,t:'water'});fx('burst',{...p,t:'collect'})
  fx('catch',{bob,fish});stop();msg((record?'新纪录 · ':'')+name(fish)+'　'+size+' 厘米');fx('save')
 }
 function repelNight(){
  if(repel||!shades.length)return
  const threat=shades.find(s=>near(s,p)<2.65)
  if(!threat)return
  stop();repel=1.12;sound('swoosh')
  shades=shades.filter(s=>near(p,s)>2.65);dim=0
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
  if(!food[id]||!inv[id]||data.dead||job?.mode==='eat')return
  const [sat,health,mind]=food[id]
  if(!dishes[id]?.warm&&!dishes[id]?.cool&&(!sat||p.hunger>=99)&&(!health||p.hp>=99)&&(mind<=0||p.mind>=99))return msg('现在还不需要')
  stop();data.started=true;p.face=0
  job={mode:'eat',item:id,length:1.12,progress:0,count:1,hit:false,x:p.x,y:p.y}
 }
 function bite(id){
  if(!inv[id]||!food[id])return msg('先采些浆果或蘑菇')
  let [a,b,d]=food[id]
  const stale=watch.stale(id)
  if(stale)a=Math.floor(a/3)
  watch.digest(id)
  const dish=dishes[id]
  inv[id]--;p.hunger=full(p.hunger+a);p.hp=full(p.hp+b);p.mind=full(p.mind+d);stats.eaten++
  if(dish?.warm){p.warm=dish.warm;p.cool=0;p.heat=full(p.heat+20)}
  if(dish?.cool){p.cool=dish.cool;p.warm=0;p.heat=full(p.heat-20)}
  fx('burst',{...p,t:'bite'});msg((stale?'吃腻了 · 换种食物 · ':'')+name(id)+'  '+[a,b,d].map((n,i)=>n?['饱食','生命','精神'][i]+' '+(n>0?'+':'')+n:'').filter(Boolean).join('  '));fx('save')
 }
 function cook(src){
  if(!['meat','mush',...species,'veg','fruit','tomato','turnip','corn','pumpkin'].includes(src)||!inv[src])return msg('选中食材再点石灶')
  inv[src]--;give(src==='meat'?'roast':'meal');sound('roast');fx('save')
 }
 function fuel(o,id='wood'){
  if(data.dead||p.aboard||(!isHearth(o?.t)&&o?.t!=='sprinkler')||at(w,o.x,o.y)!==o||near(p,o)>1.57)return
  const amount=worth(data,id)
  if(!amount||!usable(data,id)){msg('选一份可燃物');return false}
  const added=Math.min(amount,maxFuel(o)-o.fuel)
  if(added<1){msg(name(o.t)+'已满 · 没有消耗燃料');return false}
  const cold=!o.fuel,shown=Math.ceil(o.fuel+added)-Math.ceil(o.fuel)
  take(data,id);o.fuel+=added;data.started=true
  // Normal stoking feeds large logs in stages. Burning valuable equipment
  // is still a deliberate, high-heat action from the confirmation menu.
  if(o.t==='campfire'&&o.fuel>=100)o.banked=quickFuel(id)
  if(o.t==='sprinkler'){sound('snap');msg('燃料 '+Math.ceil(o.fuel)+' 秒'+(o.off?' · 点水雾塔开机':''))}
  else{
   fx('burst',{x:o.x,y:o.y,t:'ignite'});sound(cold?'ignite':'stoke')
   msg(o.banked?'已分批添柴 · 还可燃烧 '+Math.ceil(o.fuel/burnRate(sky))+' 秒':o.t==='campfire'&&o.fuel>=100?'营火过旺！火星会引燃周围':name(id)+' +'+shown+' 秒 · '+levels[fireLevel(o.fuel)].title+' '+Math.ceil(o.fuel/burnRate(sky))+' 秒')
  }
  fx('save');return true
 }
 function lightTorch(){
  if(p.torchHeld&&p.torch>0)return msg('火把还有 '+Math.ceil(p.torch)+' 秒')
  if(!inv.torch||data.dead)return msg('先做一根火把')
  if(!data.kit.torch?.length)syncKit(data)
  p.hand='torch';p.torchHeld=true;p.torch=data.kit.torch[0].left;delete p.rescueLight;data.started=true
  sound('ignite');fx('save');msg('火把已点燃 · 点树或草引火')
 }
 function useWild(id){
  if(!inv[id]||!['salve','lining','lure','veil'].includes(id)||data.dead)return
  if(id==='salve'&&p.hp>=100)return msg('生命已满')
  if(id==='lure'&&(!inv.rod||p.bait))return msg(p.bait?'钓竿上还有饵':'先做一根钓竿')
  if(id==='veil'&&p.worn.head)return msg('先在背包摘下帽子')
  if(id==='veil'&&p.veil)return msg('已经戴着蜂帽')
  if(id==='lining'&&p.wrap>0)return msg('披肩还暖着')
  stop();data.started=true;inv[id]--
  if(id==='salve'){p.hp=full(p.hp+38);msg('包扎好了 · 生命恢复')}
  if(id==='lure'){p.bait=3;msg('鱼饵已装好 · 可用三次')}
  if(id==='veil'){p.veil=8;msg('戴上蜂帽 · 可挡八次蜂蜇')}
  if(id==='lining'){p.wrap=DAY;msg('披好鹿绒 · 保暖一个昼夜')}
  sound(id==='lure'?'snap':'weave');fx('burst',{...p,t:'collect'});fx('resetMode');fx('save')
 }
 function skipNight(until=day()*DAY+.01){
  combat.reset()
  putAwayTorch(data)
  const sleepStart=data.time
  while(data.time<until){
   const step=Math.min(1,until-data.time)
   data.time+=step;sky=climate(data)
   p.torch=Math.max(0,p.torch-step*burnRate(sky))
   burning.step(sky,true,step);updateGrowth(step,true);updateLoot()
  }
  lastPeriod=Math.floor(data.time/PERIOD);lastSecond=Math.floor(data.time)
  p.wet=0;p.heat=50;p.warm=0;p.cool=0
  if(Math.floor(sleepStart/DAY)!==Math.floor(until/DAY))delete data.log.pet
  eco.wake(sky);watch.dawn()
  shades=[];dim=0
 }
 function nap(tent){
  if(group)return msg('联机时共用时钟，不能跳过白天')
  if(rescue.alarm())return msg('营地有火情，先灭火')
  if(timeOfDay()>=DUSK)return msg('已经是黄昏了')
  if(!canRest(true,tent))return
  const cost=watch.cost(true)
  skipNight((day()-1)*DAY+DUSK+.01);p.hunger-=cost
  sound('rest');msg(watch.danger()?watch.watch()+' · 打开兽踪备战':'睡到黄昏了，去水边看看吧');fx('save')
 }
 function canRest(nap,host){
  if((p.inside||host?.t==='lodge')&&!beside(data,host,'bunk')){msg('先走到床边');return false}
  if(watch.danger()){msg(watch.forecastType()==='flood'?'春汛将至或进行中 · 先堵漏':'兽袭将至或进行中 · 先守住营地');return false}
  const cost=watch.cost(nap)
  if(p.hunger<=cost){msg('先吃点东西，饱食要超过 '+cost);return false}
  const o=at(w,Math.round(p.x),Math.round(p.y)),tent=host?.t==='tent'?host:o?.t==='tent'?o:w.nodes[data.home]
  if(tent?.torn){
   if(!(inv.fiber>=3)){msg('帐篷破了 · 需 3 干草修补');return false}
   inv.fiber-=3;delete tent.torn;sound('hammer')
  }
  return true
 }
 function sleep(tent){
  if(group)return msg('联机时共用时钟，不能跳过夜晚')
  if(rescue.alarm())return msg('营地有火情，先灭火')
  if(timeOfDay()<DUSK)return msg('黄昏后可以睡觉')
  if(!canRest(false,tent))return
  const cost=watch.cost(false)
  skipNight();p.hunger-=cost;p.hp=full(p.hp+35);p.mind=full(p.mind+55)
  sound('rest');msg('第 '+day()+' 天 · 睡了个好觉');fx('save')
 }
 // Materials for v5 buildings built before the new recipes.
 const legacyCost={lamp:{wood:2,stone:3,herb:2},tent:{wood:5,fiber:4},fire:{wood:2,fiber:1,stone:1},pot:{wood:3,stone:3}}
 function reclaim(o){
  const cost=o.paid||legacyCost[o.t]||recipes[o.t].cost
  const scrap=[]
  for(const [id,n] of Object.entries(cost))for(let i=0;i<Math.floor(n/2);i++)scrap.push(id)
  if(!scrap.length)scrap.push(Object.keys(cost)[0])
  if(o.t==='lodge'&&o.level===2)for(const [id,n] of Object.entries(remodel))for(let i=0;i<Math.floor(n/2);i++)scrap.push(id)
  if(o.t==='lamp'&&o.prism)scrap.push('star')
  if(o.t==='apiary'&&o.honey)scrap.push(...Array(o.honey).fill('honey'))
  return scrap
 }
 function demolition(o,g,x,y){
  if(g===8&&!o)return wouldTrapPlayer(data,x,y)?'先让所有人离开桥面，留出退路':''
  if(!hammerable(o?.t))return '用石锤拆除已放置的建筑或栈桥'
  if(o.t==='lodge'&&occupiedHouse(data,o))return '屋里还有人，不能拆除'
  if(o.contents?.length)return o.t==='lodge'?'请先进屋清空储物柜':'请先清空箱子'
  if(o.bird||o.bait)return '先取出小雀或诱饵'
  if(o.dish)return '请先取走锅里的料理'
  return ''
 }
 function repair(o){
  if(!ruin(o)||!rescue.restore(o))return msg('先备齐材料，站在残骸旁并留出通路')
  if(o.t==='lamp')lights.push(o)
  msg('已修好'+name(o.t)+(o.contents?.length?' · 找回 '+o.contents.length+' 格物品':''))
 }
 function clearRuin(o){
  if(!ruin(o)||o.burn||near(o,p)>1.57||at(w,o.x,o.y)!==o)return
  delete w.nodes[key(o.x,o.y)];give('charcoal');sound('dig');fx('save')
 }
 function describe(o){
  if(!o)return
  const lines={
   oak:['橡树！要是摇一摇，会掉橡实吗？','这么粗的橡树，得用石斧。'],
   birch:['白桦树，树皮像一卷写满字的纸。','白桦的树皮白得像雪。得找把石斧。'],
   pine:['冷杉！唔，手上全是松脂。','冷杉底下这么阴凉，适合养蘑菇。'],
   maple:['枫树的种子长着两只小翅膀。','这棵枫树，秋天一定红透了。'],
   rock:['这块岩石真硬。我的手先投降了。','拿石镐试试，应该能敲出碎石。'],
   stump:['树桩上能种蘑菇。也可以用铲子铲走。'],
   water:['水下好像有影子……带上钓竿再来。'],
   rabbit:['耳朵动了！它在等我的浆果吗？']
  }
  if(o.t==='rock')lines.rock=[veinNames[vein(w,o.x,o.y)]+' · 用石镐能敲出'+name(vein(w,o.x,o.y))+'。']
  const choices=lines[o.t]||(homeTips[o.t]?[homeInfo(o,data.time)]:null)||['这是'+name(o.t)+'。']
  if(!p.aboard&&Number.isFinite(o.x+o.y)){
   const [dx]=project(o.x-p.x,o.y-p.y)
   p.flip=dx<0;p.face=1
  }
  fx('say',{t:o.t,text:choices[(talk++)%choices.length]})
 }
 let talk=0
 const sowId=id=>Object.keys(crops).find(k=>crops[k].seed===id)
 const required={dig:'shovel',channel:'shovel',fill:'cube',pour:'can'}
 function check(x,y,mode){
  if(mode==='shovel')mode=cell(w,x,y)===7&&!at(w,x,y)?'channel':'dig'
  if(mode==='can')mode='pour'
  if(mode==='cube')mode='fill'
  const needs=required[mode]||mode
  if(mode!=='hand'&&!usable(data,needs))return '需要'+name(needs)
  const g=cell(w,x,y),obj=at(w,x,y)
  if(Math.abs(x)>R||Math.abs(y)>R)return '前面是深海'
  if(falls.some(f=>f.x===x&&f.y===y))return '树正在倒下'
  const cut=w.eco.cuts[key(x,y)]
  if(mode!=='hand'&&Math.max(Math.abs(x),Math.abs(y))>=R)return '前面是深海'
  if(mode==='lodge')return siteError(data,x,y)
  if((solid(mode)||treeSeeds[mode])&&front(w,x,y))return '请给大屋门口留出通路'
  if(obj?.burn){
   if(mode==='pour')return p.water?'':'水壶空了，点水面装满'
   if(mode==='ice'||mode==='manure'||mode==='hand'&&!obj.burn.lit)return ''
   return obj.burn.lit?'用水壶、冰块或粪肥灭火':'空手拍灭会烫伤，也可浇水'
  }
  if(isHearth(obj?.t)&&(quickFuel(mode)||food[mode])||obj?.t==='sprinkler'&&quickFuel(mode))return ''
  if(['cage','trap'].includes(obj?.t)&&mode==='bird')return ''
  if(obj?.t==='cage'&&mode==='seed'){
   if(obj.bird||obj.bait)return '先取回旧存物'
   return supplied(w,obj)||!w.eco.ice&&shore(w,x,y)?'':'水选槽需要紧靠未结冰的水面或接通水管'
  }
  if(obj?.t==='bed'&&mode==='manure')return ''
  if(mode==='pick'&&['bed','ripe'].includes(obj?.t))return obj.crop?'先收获作物再平整土地':''
  if(mode==='pick'&&!g&&w.eco.ice&&hasPan(w.eco.cuts[key(x,y)]))return '沟里有筛盘，换一处凿冰'
  if(mode==='pick'&&!g&&w.eco.ice)return w.eco.holes[key(x,y)]>data.time?'这里的冰刚被凿开':''

  if(mode==='torch'){
   if(g!==8&&(!kindling(obj?.t)||obj.charred))return '点树、草丛或木制建筑'
   if(sky.wet||sky.snow)return '雨雪中点不着'
   if((w.eco.soil[key(x,y)]?.wet||0)>40)return '刚浇过水，等它干了再点'
   return ''
  }
  if(mode==='hammer')return demolition(obj,g,x,y)
  if(g===8&&mode==='dig')return '请用石锤拆除栈桥'
  if(nest(obj?.t)&&weapons[mode])return ''
  if(mode==='axe'||mode==='pick')return (mode==='axe'?treeTypes.includes(obj?.t)||obj?.t==='hive':['rock','plug'].includes(obj?.t))?'':'没有合适的目标'
  if(mode==='stone'&&cut){
   if(g===8)return '栈桥遮住了水沟，先拆掉栈桥'
   if(hasPan(cut)||!running(w,cut))return panStatus(w,cut)
   return inv.stone>=2?'':'每次淘洗需要 2 碎石'
  }
  if(hasPan(cut)&&['bridge','fill','dig'].includes(mode))return '先空手点沟取回筛盘里的材料'
  if(mode==='boat')return !afloat(w,x,y)?'选一处未结冰的开阔水面':![[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>cell(w,x+i,y+j)&&pass(w,x+i,y+j))?'先在岸边下水':''
  if(mode==='fill')return g===8?'先用石锤拆掉栈桥':cut?'':'土块只能填坑或水沟'
  if(mode==='butterfly')return obj?.t!=='bed'||!obj.crop?'请在生长中的作物旁放飞':obj.pollinated?'这株已经授过粉':''
  if(mode==='seed'||sowId(mode))return obj?.t==='bed'&&!obj.crop?'':'用石锄开垦，选一块空田'
  if(mode==='pour'&&obj?.t==='mudVent'&&obj.rest>data.time)return '泉眼正在冷却'
  if(mode==='pour')return g===8?'栈桥不用浇水':!g||p.water>0?'':'水壶空了，点水面装满'
  if(mode==='channel')return cut?'这里已经挖过了':!g||g===8?'从岸上开始挖':obj?'先清理上面的'+name(obj.t):''
  const offer=tradeFor(obj?.t,mode)
  if(offer){
   const [item,count]=offer
   if(obj.again>data.time)return homeInfo(obj,data.time)
   return inv[item]>=count?'':'需要 '+count+' 份'+name(item)
  }
  if(mode==='hand')return cut||w.eco.ice||obj||g?'':'水太深了，得坐船'
  if(cut&&mode!=='bridge')return '先用土块填平水沟'
  if(mode==='spore')return obj?.charred?'先收取木炭':!inv.spore?'还没有菌种':obj?.t!=='stump'?'在树桩或菌木上接种':obj.spore?'已有菌丝发育中':''
  if(mode==='bridge'){
   if(g)return '栈桥只能放在水上'
   if(Math.abs(x)>=R||Math.abs(y)>=R)return '前面是深海'
   if(![cell(w,x+1,y),cell(w,x-1,y),cell(w,x,y-1),cell(w,x,y+1)].some(Boolean))return '从岸边或已有栈桥接着铺'
  }else if(!g&&!cut||g===8)return '请选一块陆地'
  if(obj&&!(mode==='dig'&&['bush','stump','fungus','shoot','sapling'].includes(obj.t)))return '先清理上面的'+name(obj.t)
  if(mode==='dig')return g===7&&!obj?'这里已经是裸土':''
  if(mode.startsWith('sod'))return !inv[mode]?'没有这种地皮':g!==7&&!cut?'先用铲子铲出一块裸土':''
  if(roots[mode]){
   if(mode==='logBed')return ''
   if(mode==='reedRoot')return g===4||eco.survey(x,y,sky).moist>=55?'':'种在水边、湿地，或先浇水'
   return [1,2,3].includes(g)?'':'请栽在草甸或林地'
  }
  if(treeSeeds[mode])return !inv[mode]?'没有树种':[1,2,3,4,7].includes(g)?'':'这里不适合种树'
  if(mode==='hoe')return [1,2,3,7].includes(g)?'':'在草甸、林地或裸土上锄地'
  if(mode==='pump'&&!shore(w,x,y))return '水泵要紧挨湖岸或已接通的水沟'
  if(!placeable.includes(mode))return '选中物品后点击合适的目标'
  return ''
 }
 function grove(points,mode){
  if(!(treeSeeds[mode]||sowId(mode)||['seed','hoe','can','pipe'].includes(mode))||!inv[mode]||p.aboard)return
  const n=mode==='can'?p.water:mode==='hoe'?Infinity:inv[mode]
  const plan=points.filter(a=>(mode==='can'||sowId(mode)||mode==='seed'?at(w,a.x,a.y)?.t==='bed':!at(w,a.x,a.y))&&!check(a.x,a.y,mode)).slice(0,n)
  if(!plan.length)return msg(mode==='can'&&!p.water?'先点水面装水':'这里没有合适的格子')
  const a=plan.shift()
  order(a.x,a.y,mode)
  if(target)furrow=plan
 }
 function trace(points){
  if(!inv.shovel||p.aboard)return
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
 function stalk(o){
  if(p.inside)return
  if(p.aboard||data.dead||at(w,o.x,o.y)?.t!=='web')return
  const steps=pathTo(w,p,o.x,o.y,true)
  if(!steps)return msg('这条路走不通')
  while(steps.length&&Math.hypot(steps.at(-1)[0]-o.x,steps.at(-1)[1]-o.y)<3.6)steps.pop()
  if(!steps.length||near(p,o)<3.6)return msg(homeInfo(o,data.time))
  stop();data.started=true;route=steps
  const [x,y]=steps.at(-1)
  target={x,y,action:false}
  msg('保留手中武器 · 靠近后点蛛巢引蛛')
 }
 function approach(x,y){
  if(p.inside)return
  if(p.aboard)return navigate(x,y)
  const steps=walkingPath(w,p,x,y,!!at(w,x,y))
  if(!steps)return msg('这条路走不通')
  stop();data.started=true;route=steps;target={x,y,action:false}
 }
 function removeHost(o){
  for(const a of w.eco.visitors)if(!a.leaving&&a.home.x===o.x&&a.home.y===o.y){
   a.leaving=data.time;a.until=data.time+1
  }
 }
 function catchBug(a,attempt=0){
  if(!usable(data,'net')||p.aboard||data.dead||job?.mode==='eat')return
  stop();data.started=true
  if(!a||!bugItem[a.kind]||a.leaving||!w.eco.visitors.includes(a))return msg('对准蝴蝶、蜜蜂或萤火虫')
  const {x,y}=a,steps=near(a,p)<=1.54?[]:pathTo(w,p,x,y,true)
  if(!steps||attempt>3)return msg('它飞远了，靠近些再试')
  route=steps;target={x,y,bug:a,attempt,action:true}
 }
 function swing(a){
  const [x,y]=interpolate(a,data.time),[dx,dy]=project(x-p.x,y-p.y)
  p.flip=dx<0;p.face=Math.abs(dx)>Math.abs(dy)*.9?1:dy<0?2:0
  job={x,y,dx,dy:dy-9,bug:a,mode:'net',tool:'net',progress:0,length:.53,count:1,hit:false}
 }
 function gatherBug(a){
  const i=w.eco.visitors.indexOf(a),o=at(w,a.home.x,a.home.y)
  const [x,y]=interpolate(a,data.time)
  if(i<0||a.leaving||!o||!usable(data,'net')||Math.hypot(x-p.x,y-p.y)>2.1)return msg('扑空了 · 捕虫网没有损耗')
  if(o.t==='apiary')return msg('这是自家的工蜂 · 去野蜂巢附近捕捉')
  w.eco.visitors.splice(i,1)
  if(o.t==='hive'){
   o.caught=((o.caught||0)+1)%4;o.rest=data.time+(o.caught?3:48)
  }else o.rest=data.time+(a.kind==='flies'?52:38)
  const id=bugItem[a.kind]
  give(id);sound('pickup');fx('burst',{x,y,t:'collect'})
  msg(({bee:'捉到蜜蜂 · 和花草一起安置在蜂箱',butterfly:'捉到蝴蝶 · 点生长中的作物，放飞授粉',firefly:'捉到萤火虫 · 加一份木材做提灯'})[id])
  damage('net');fx('save')
 }
 function shear(a){
  if(!a||!w.eco.herds.includes(a)||p.aboard||data.dead)return
  if(!a.shed)return msg(a.shorn>data.time?'这只鹿还没换绒':'白天靠近帆角鹿，找它奔跑时落下的绒团')
  if(!usable(data,'razor'))return msg('用梳绒耙收集鹿绒')
  const steps=walkingPath(w,p,a.shed.x,a.shed.y,true)
  if(!steps)return msg('绒团被挡住了，清理一条路')
  stop();data.started=true;route=steps;target={...a.shed,yak:a}
 }
 // Keep the old action ID so older inventories can release their birds once.
 function takeBird(o){
  if(data.dead||near(p,o)>1.57||at(w,o.x,o.y)!==o||!['trap','cage'].includes(o.t)||o.burn)return
  if(o.t==='trap'&&(o.bird||o.bait))o.again=data.time+DAY/2
  if(o.bird){give('feather');delete o.bird;sound('wings');msg('放飞小雀 · 留下一根羽毛')}
  else if(o.bait){give('seed');delete o.bait;sound('pickup')}
  else if(o.t==='trap'&&!(o.again>data.time)){
   o.again=data.time+DAY/2;give('seed',2);sound('pickup');msg('风里收下杂种子 ×2')
  }else return
  fx('save')
 }
 function toggleMachine(o){
  if(data.dead||near(p,o)>1.57||at(w,o.x,o.y)!==o||o.t!=='sprinkler')return
  if(!o.fuel&&!supplied(w,o))return msg('先接通水管或添加燃料')
  o.off=!o.off;sound('snap');fx('save')
 }
 function order(x,y,mode='hand'){
  if(p.inside)return msg('请先出门')
  if(data.dead||job?.mode==='eat')return
  if(job?.x===x&&job?.y===y&&job.mode===mode&&(mode==='hammer'||accent()))return
  const o=at(w,x,y),t=o?.t,g=cell(w,x,y)
  // Repeated taps must not restart the wind-up before the weapon connects.
  if(nest(t)&&combat.swing?.a===o)return
  stop();data.started=true
  if(nest(t)&&!o.burn&&weapons[mode]&&!(t==='hive'&&mode==='axe')&&
     (mode!=='hand'?usable(data,mode):t==='hive'||!hasProduct(o,data.time,sky))){
   return attack(o,mode)
  }
  if(t==='rack'&&mode!=='hammer'&&mode!=='shovel'&&mode!=='study'&&!o.burn)return attack(o,mode)
  if(t==='rack'&&mode==='shovel')mode='hand'
  if(mode==='rod'&&!g)return cast({x,y})
  if(p.aboard)return navigate(x,y)
  const home=residence(w,o)
  if(home&&home!==o&&(mode==='hand'||mode==='hammer'))return order(home.x,home.y,mode)
  if(!o?.burn&&mode!=='torch'&&!((o?.burn||treeTypes.includes(t))&&['can','pour'].includes(mode))&&(treeTypes.includes(t)||t==='rock'||t==='plug')){
   const tool=t==='rock'||t==='plug'?'pick':'axe'
   if(mode!==tool||!usable(data,tool))return describe(o)
  }
  if(mode==='shovel')mode=g===7&&!o?'channel':'dig'
  if(mode==='can')mode='pour'
  if(mode==='cube')mode='fill'
  if(mode==='hand'&&!g&&!w.eco.ice&&!w.eco.cuts[key(x,y)])return describe({t:'water',x,y})
  if(mode==='hand'&&t==='stump'&&!o.charred&&!o.spore&&!o.logBed)return describe(o)
  const fail=check(x,y,mode);if(fail)return msg(fail)
  const action=mode!=='hand'||!!o||!!w.eco.cuts[key(x,y)]
  const doorway=mode==='lodge'||t==='lodge'&&mode==='hand'
  const steps=doorway?walkingPath(w,p,x,y+1):walkingPath(w,p,x,y,action)
  if(!steps)return msg('这条路走不通')
  if(!doorway&&action&&solid(mode==='hand'?ruin(o):mode)&&Math.round(p.x)===x&&Math.round(p.y)===y){
   const free=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].find(([a,b])=>playable(w,a,b)&&!at(w,a,b)?.burn&&hasExit(w,a,b,x,y))
   if(free)steps.push(free)
   else if(mode!=='hand')return msg('这里太窄了，给自己留条路')
  }
  route=steps;target={x,y,mode,action}
  if(mode==='hand'&&t==='pot'&&o.dish)target.meal=o.finish
 }
 function start(){
  const {x,y,mode}=target,o=at(w,x,y),t=o?.t
  const fail=check(x,y,mode)
  if(fail||near(p,target)>1.57){stop();msg(fail||'需要再靠近一点');return}
  const [dx,dy]=project(x-p.x,y-p.y)
  p.flip=dx<0;p.face=Math.abs(dx)>Math.abs(dy)*.9?1:dy<0?2:0
  if(o?.burn){
   stop()
   if(mode==='pour'){p.water--;damage('can')}
   else if(mode==='hand'){p.hp-=5;hurt=.42;reason='扑火灼伤';sound('bruise')}
   else take(data,mode)
   burning.douse(o)
   if(mode==='hand')msg('拍灭了火星 · 生命 −5')
   fx('save');return
  }
  if(mode==='hand'){
   if(t==='lodge'){putAwayTorch(data);p.hand='hand';p.umbrella=p.lantern=false;eco.shield(false);combat.reset();shades=[];dim=0;return house.enter(o)}
   const c=w.eco.cuts[key(x,y)]
   if(c){
    stop()
    if(c.rinse===0){
     delete c.rinse;give('gold');stats.washed=(stats.washed||0)+1
     sound('bell');msg('淘得 1 金块 · 沉泥给两岸添了肥力');fx('save')
    }else if(hasPan(c))fx('use',{x,y,t:'pan'})
    else msg(panStatus(w,c))
    return
   }
   if(target.meal!=null&&(t!=='pot'||target.meal!==o.finish)){stop();return msg('料理已取走')}
   if(t==='pot'&&o.dish){
    stop()
    if(o.finish<=data.time)return serve(o)
    return msg(name(o.dish)+' · 还需 '+Math.ceil(o.finish-data.time)+' 秒')
   }
   if(housing.includes(t)){
    stop()
    if(o.again>data.time)return msg(name(t)+' · '+Math.ceil(o.again-data.time)+' 秒后可再加工')
    return fx('use',o)
   }
   if(homeTips[t]&&!hasProduct(o,data.time,sky)){
    stop();return msg(homeInfo(o,data.time))
   }
   if(treeTypes.includes(t)||t==='rock'||t==='plug'){stop();return describe(o)}
   if(!cell(w,x,y)){stop();return}
   if(t==='shoot'){stop();return msg(name(o.kind)+'正在生长，用野外手册查看条件')}
   if(ruin(o)){stop();return fx('use',o)}
   if(t==='stump'&&(o.spore||o.logBed)){stop();return msg(o.spore?'菌丝需要潮湿和树荫':'用菌种在这里接种')}
   if(t==='sapling'){stop();return msg(name(o.tree)+(o.ready>data.time?' · 还要 '+Math.ceil(o.ready-data.time)+' 秒长大':' · 退开一步让它长大'))}
   if(farmNames[t]){stop();return msg(name(t)+' · '+machineTip(w,o))}
   if((placeable.includes(t)||t==='bed')&&t!=='apiary'){stop();return fx('use',o)}
   if(t==='bush'){stop();return msg('浆果还要 '+Math.ceil(o.ready-data.time)+' 秒长好，可用铲子清理')}
  }
  if(isHearth(t)&&(food[mode]||quickFuel(mode))||t==='sprinkler'&&quickFuel(mode)){
   stop()
   return quickFuel(mode)?fuel(o,mode):o.fuel>0?cook(mode):msg('先添些干草或木材生火')
  }
  if(mode==='bird'&&(t==='trap'||t==='cage')){
   stop();take(data,mode);give('feather');sound('wings');msg('小雀飞回了野外');fx('save');return
  }
  if(mode==='seed'&&t==='cage'||mode==='manure'&&t==='bed'){
   stop();take(data,mode)
   if(t==='bed'){eco.patch(x,y).humus=95;o.growth=Math.min(1,o.growth+(o.crop ? .25 : 0));msg('施过肥了 · 土壤更肥沃')}
   else{
    const id=sortedSeed(sky.season),n=supplied(w,o)?2:1
    give(id,n);msg('水选得到'+name(id)+' ×'+n)
   }
   sound(t==='cage'?'splash':'plant');fx('save');return
  }

  if(mode==='hammer'||mode==='axe'&&t==='hive'){
   const hammer=mode==='hammer'
   job={x,y,mode,t,dx,dy,node:o,tool:mode,length:.52,progress:0,
    count:hammer?o?.integrity??3:Math.ceil((o.integrity??(69-23*(o.hits||0)))/23),hit:false,perfect:false}
   return
  }
  const axe=mode==='axe',mining=mode==='pick'&&t!=='bed',build=placeable.includes(mode)
  job={x,y,mode,t,dx,dy,filling:mode==='pour'&&!cell(w,x,y),tool:mode==='hoe'?'hoe':axe?'axe':mode==='pick'?'pick':build?'hammer':['dig','channel'].includes(mode)?'spade':null,
    length:axe||mining?.52:mode==='torch'?.58:mode==='pour'?.8:build?.55:.37,progress:0,count:axe||mining?Math.max(1,3-(o?.hits||0)):1,hit:false,perfect:false}
 }
 // Only commit inventory and world changes once, on contact with the last hit.
 function strike(){
  if(job.mode==='razor'){
   const a=job.yak
   if(w.eco.herds.includes(a)&&a.shed&&a.shed.x===job.x&&a.shed.y===job.y&&near(p,a.shed)<1.7&&usable(data,'razor')){
    damage('razor');delete a.shed;a.shorn=data.time+DAY;give('wool',2);sound('cutGrass');msg('收下鹿绒 ×2');fx('burst',{x:job.x,y:job.y,t:'collect'});fx('save')
   }
   return
  }
  if(job.mode==='net')return gatherBug(job.bug)
  if(job.mode==='eat')return bite(job.item)
  const {x,y,t,mode}=job,k=key(x,y),g=cell(w,x,y),o=at(w,x,y)
  const fail=check(x,y,mode)
  if(fail||near(p,job)>1.57||o?.t!==t){stop();msg(fail||'目标变了');return}
  // A teammate can enter the tile while the structure is being built.
  if(mode==='lodge'){
   const reason=siteError(data,x,y,true)
   if(reason){stop();msg(reason);return}
  }
  if(solid(mode)&&wouldTrapPlayer(data,x,y)){stop();msg('这里会挡住人，先留出通路');return}
  if(mode==='stone'&&w.eco.cuts[k]){
   inv.stone-=2;w.eco.cuts[k].rinse=rinseTime
   sound('dig');fx('burst',{x,y,t:'water'});msg('开始淘洗 · 金星亮起后空手收金');fx('save');return
  }
  if(mode==='hoe'){
   damage('hoe');put(w,x,y,'bed',{moist:sky.wet?65:0,growth:0})
   milestone(w,'tilled')
   sound('dig');fx('burst',{x,y,t:'soil',mode:'dig',last:true});fx('save');return
  }
  if(mode==='pick'&&t==='bed'){
   damage('pick');delete w.nodes[k];sound('soil');fx('burst',{x,y,t:'soil',mode:'dig',last:true});fx('save');return
  }
  if(mode==='seed'||sowId(mode))return plant(o,mode==='seed'?mode:sowId(mode))
  if(mode==='pick'&&!g&&w.eco.ice){
   eco.digIce(x,y);damage('pick');give('ice',3);sound('shatter');fx('burst',{x,y,t:'water'});fx('save');stop();return
  }
  if(mode==='torch'){
   if(!p.torchHeld)lightTorch()
   burning.ignite(o||put(w,x,y,'deck'));fx('save');return
  }
  if(mode==='hammer'||mode==='axe'&&t==='hive'){
   if(o!==job.node){stop();return}
   damage(mode)
   if(!o&&g===8){
    const last=job.count===1
    sound(last?'shatter':'hammer');fx('burst',{x,y,t:'bridge',mode:'breakHome',last})
    if(last){
     const c=w.eco.cuts[k];edit(x,y,c&&!c.water?7:0)
     scatter(Math.round(p.x),Math.round(p.y),['wood'],0)
     stats.dismantled=(stats.dismantled||0)+1;msg('栈桥已拆除 · 木材')
    }
    if(!inv.hammer)job.count=1
    fx('save');return
   }
   if(hitHome(o,mode==='hammer'?1:job.perfect?69:23)||!inv[mode])job.count=1
   return
  }
  if(mode==='axe'||mode==='pick'){
   if(p.wet>=35&&!(p.gripUntil>data.time)){
    p.swings=(p.swings||0)+1
    if(hash(p.swings,w.seed,17)<.10+(p.wet-35)*.002){
     p.gripUntil=data.time+25
     if(!discard(mode,x,y))return
     sound('slip');msg('手太湿，'+name(mode)+'滑落了！');return
    }
   }
   o.hits=(o.hits||0)+1;damage(mode)
  }
  if(job.perfect){fx('burst',{x,y,t:'perfect'})}
  fx('burst',{x,y,t,mode,perfect:job.perfect,last:job.count===1,dx:job.dx,dy:job.dy})
  const offer=tradeFor(t,mode)
  if(mode!=='pour'&&!gardenProducts[t])sound(
   mode==='boat'?'launch':mode==='fill'||mode.startsWith('sod')?'soil':
   ['channel','dig'].includes(mode)?'dig':treeTypes.includes(t)?'axe':
   t==='rock'||t==='plug'?'ore':treeSeeds[mode]||roots[mode]||mode==='butterfly'?'plant':
   offer?'trade':mode==='hand'?({grass:'cutGrass',reed:'cutReed',stone:'takeStone',twig:'takeWood',ripe:'harvest',stump:'takeWood'}[t]||'pluck'):
   mode==='bench'?'bench':'hammer')
  if(job.count>1){
   if(!inv[mode])stop()
   return fx('save')
  }
  if(['dig','channel'].includes(mode))damage('shovel')
  if(mode==='channel'&&g!==7){
   give('sod'+g)
   if(!inv.shovel){eco.fill(x,y);stats.digs++;return fx('save')}
   damage('shovel')
  }
  if(offer){
   const [item,n,reward,m]=offer
   const powered=supplied(w,o),count=powered?m+1:m
   for(let i=0;i<n;i++)take(data,item)
   give(reward,count);o.again=data.time+(powered?12:30)
   sound('joy');msg((powered?'水轮增产 · ':'加工完成 · ')+name(reward)+' ×'+count)
  }else if(mode==='hand'&&gardenProducts[t]){
   if(!hasProduct(o,data.time,sky))return msg(homeInfo(o,data.time))
   const id=gardenProducts[t],count=hiveType(t)?o.honey:t==='moleHole'||t==='web'?2:1
   if(t==='apiary'&&timeOfDay()<DUSK&&!sky.wet&&!sky.cold)fauna.upset(o,2)
   if(hiveType(t))o.honey=0
   else o.again=data.time+({web:105,moleHole:132,cave:166,shellBed:DAY})[t]
   give(id,count);sound('pickup');msg('收下'+name(id)+' ×'+count+' · '+(hiveType(t)?'附近留花，蜜蜂会再酿蜜':'这里还会有新的收获'))
  }else if(mode==='boat'){
   p.x=x;p.y=y;p.aboard=true;p.step=0;reveal(w,p);fx('burst',{x,y,t:'water'})
   fx('resetMode');msg('点水面划船，点空岸收船')
  }else if(mode==='channel'){
   eco.cut(x,y);give('cube');stats.digs++
  }else if(mode==='fill'){
   take(data,'cube');eco.fill(x,y);msg('土已填平，可以铺地了')
  }else if(mode==='pour'){
   if(!g){eco.digIce(x,y);p.water=3;msg('水壶已装满 · 可浇 3 次')}
   else{
    p.water--
    if(t==='mudVent'){
     o.rest=data.time+DAY*2;removeHost(o);give('barb');stats.cooled=(stats.cooled||0)+1
    }else if(w.eco.cuts[k]){w.eco.cuts[k].water=35;if(g!==8)edit(x,y,0)}
    else{eco.patch(x,y).wet=100;if(o?.t==='bed'){o.moist=65;milestone(w,'poured');if(o.crop)w.eco.farm.wetCrop=1}}
    msg((t==='mudVent'?'冷却热泉 · 螯刺 +1':'浇好了')+' · 水壶还剩 '+p.water+' 次')
   }
   if(!g)data.kit.can[0].water=p.water
   else damage('can')
   fx('burst',{x,y,t:'water'})
  }else if(mode==='dig'){
   if(o){
    delete w.nodes[k]
    if(t==='sapling')give(Object.keys(treeSeeds).find(id=>treeSeeds[id]===o.tree))
    else if(t==='shoot')give(({reed:'reedRoot',flower:'daisy',berry:'fruit'})[o.kind])
    else give(o.charred?'charcoal':'wood')
   }else {eco.fill(x,y);give('sod'+g);stats.digs++}
  }else if(mode.startsWith('sod')){
   inv[mode]--;eco.fill(x,y,+mode.at(-1));eco.patch(x,y).tended=true;stats.laid++;if(!inv[mode])fx('resetMode')
  }else if(mode==='butterfly'){
   take(data,mode);o.pollinated=true;fx('burst',{x,y,t:'plant'});sound('wings')
   msg('蝶访花田 · 这株收获时会多结一份');if(!inv[mode])fx('resetMode')
  }else if(roots[mode]){
   const item=mode,cost=1
   inv[item]--
   if(mode==='logBed')put(w,x,y,'stump',{rot:8,logBed:true})
   else if(mode==='spore')o.spore=true
   else put(w,x,y,'shoot',{kind:({reedRoot:'reed',daisy:'flower',berrySeed:'berry'})[mode],age:0,planted:true})
   fx('burst',{x,y,t:'plant'});msg(mode==='logBed'?'菌木铺好了，接种菌种吧':mode==='spore'?'已接种 · 保持阴凉潮湿':'已种下'+name(mode))
   if(inv[item]<cost)fx('resetMode')
  }else if(treeSeeds[mode]){
   inv[mode]--;put(w,x,y,'sapling',{ready:data.time+DAY*1.4,tree:treeSeeds[mode],planted:data.time})
   fx('burst',{x,y,t:'plant'})
   if(!inv[mode])fx('resetMode')
   msg('已种下'+name(treeSeeds[mode])+(inv[mode]?' · 剩 '+inv[mode]+' 颗':' · 树种用完了'))
  }else if(placeable.includes(mode)){
   const unit=take(data,mode)
   if(mode==='bridge')edit(x,y,8)
   else{
    const b=put(w,x,y,mode)
    if(mode==='lodge'){prepare(w,b);plumb(w)}
    if(mode==='bench')b.unit=unit
    if(['cellar','vault','chest'].includes(mode))b.contents=[]
    if(legacyCost[mode])b.paid={...recipes[mode].cost}
    if(mode==='trap')b.again=data.time+DAY/2
    if(mode==='sprinkler'){b.fuel=0;b.off=true;burning.machines.add(b)}
    if(isHearth(mode)){b.fuel=mode==='fire'?105:70;stats.fires++;fx('burst',{...b,t:'ignite'});sound('ignite')}
    if(isHearth(mode)||mode==='lamp')lights.push(b)
    if(farmNames[mode])plumb(w)
    if(mode==='pot')b.dish=null
    if(mode==='tent')data.home=k
   }
   milestone(w,mode)
   if(isHearth(mode))milestone(w,'lit')
   msg(mode==='lodge'?'溪木大屋建好了 · 点房子进屋':mode==='sprinkler'?'水雾塔就位 · 接水或加燃料，再点开机':'已建好'+name(mode));if(!inv[mode])fx('resetMode')
  }else if(mode==='axe'){
   const sign=Math.sign(job.dx)||(hash(x,y,w.seed)>.5?1:-1)
   stats.chopped=(stats.chopped||0)+1
   falls.push({x,y,t,sign,start:data.time,bonus:job.perfect})
   put(w,x,y,'stump',{tree:t});sound('creak')
  }else if(mode==='pick'){
   if(t==='plug'){
    put(w,x,y,'cave');msg('洞口露出来了 · 黄昏后小心洞蝠')
   }else{
    delete w.nodes[k]
    if(g===5)w.eco.regrow[k]={x,y,g,t:'rock',when:data.time+DAY*3}
   }
   const ore=t==='plug'?'gear':vein(w,x,y)
   scatter(x,y,[...Array(job.perfect?6:5).fill('stone'),'flint',...Array(ore==='ice'?5:ore==='gear'?1:2).fill(ore)],0)
   sound('shatter')
  }else if(t==='ripe'){
   const {count,seeds}=harvestFor(o)
   if(seeds)give(crops[o.crop].seed,seeds)
   give(o.crop,count)
   milestone(w,'picked');milestone(w,'crop_'+o.crop)
   if(seeds)msg((o.pollinated?'授粉丰收 · ':'收获 · ')+name(o.crop)+' ×'+count+'、'+name(crops[o.crop].seed)+' ×'+seeds)
   put(w,x,y,'bed',{moist:o.moist,growth:0})
  }else if(t==='fungus'){
   o.t='stump';o.spore=true;give('mush',2);give('spore');msg('留下菌丝，阴湿时还能再长')
  }else if(t==='stump'&&o.charred){
   delete w.nodes[k];give('charcoal');msg('木炭耐烧 · 点石灶添柴')
  }else if(drops[t]){
   const root=({reed:'reedRoot',flower:'daisy',mush:'spore'})[t]
   if(root)give(root)
   if(t==='stone')give('flint',2)
   if(t==='berry'&&!data.log.pet&&!data.log.fedHint){
    msg('选中浆果，点野兔请它作伴');data.log.fedHint=true
   }
   removeHost(o)
   if(['grass','twig','stone','mush'].includes(t))w.eco.regrow[k]={x,y,g,t,when:data.time+DAY*(t==='stone'?2.4:t==='grass'?.75:1.3)}
   stats.gathered=(stats.gathered||0)+1
   if(t==='grass'){
    stats.grasses=(stats.grasses||0)+1
    if(stats.grasses===1||stats.grasses%3===0)give('carrotSeed',stats.grasses===1?2:1)
   }
   if(t==='berry'&&o.planted&&!sky.cold)give('fruit',3)
   else give(...drops[t])
   if(t==='reed'&&g===4)put(w,x,y,'shoot',{kind:'reed',age:-45})
   else if(t==='berry')put(w,x,y,'bush',{planted:!!o.planted,ready:data.time+DAY*(o.planted?.87:1.65)})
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
 // The companion follows on land and never transfers ground items.
 let petRoute=[],petGoal=null,rethink=0
 function feed(b,treat){
  const log=data.log
  if(log.pet?.day===day())return msg('松露会陪你到明天清晨')
  if(b?.leaving||b?.source&&(!w.eco.visitors.includes(b.source)||b.source.leaving))return msg('野兔已经回窝了')
  if(!b||near(p,b)>5.4)return msg('离野兔再近一点，轻轻扔出浆果')
  if(!['veg','fruit'].includes(treat)||!inv[treat])return msg('野兔喜欢浆果和胡萝卜 · 带一份来投喂')
  stop();data.started=true;inv[treat]--
  p.flip=project(b.x-p.x,b.y-p.y)[0]<0;p.face=1
  if(b.home){
   const i=w.eco.visitors.indexOf(b.source||b)
   if(i>=0)w.eco.visitors.splice(i,1)
  }
  log.pet={...(b.home?{den:key(b.home.x,b.home.y)}:{}),x:b.x,y:b.y,left:b.left,day:day(),treat,since:data.time,seed:b.seed,friend:true,hop:0,running:false}
  p.mind=full(p.mind+10)
  petRoute=[];petGoal=null;rethink=0
  fx('friend',{b,treat});sound('feed');sound('happy');msg('松露愿意跟着你了 · 精神 +10');fx('save')
 }
 function follow(dt){
  const a=data.log.pet
  if(!a)return
  if(a.day!==day()){delete data.log.pet;msg('松露回窝了 · 今天可以再喂一次');return}
  const age=data.time-a.since
  if(age<1.8){a.running=false;return}
  if(p.aboard){a.running=false;return}
  if(near(p,a)>11||!pass(w,a.x,a.y)){
   a.x=p.x;a.y=p.y;petRoute=[];rethink=0
  }
  rethink-=dt
  if(rethink<=0){
   rethink=.23
   const dest=near(a,p)>1.68?p:null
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
   if(!f.natural)scatter(f.x,f.y,[...Array(f.bonus?5:4).fill('wood'),seed],f.sign)
   else if(near(f,p)<4.5)scatter(f.x,f.y,['wood',seed],f.sign)
   fx('burst',{x:f.x,y:f.y,t:f.t,land:f.sign});sound('crash');fx('save')
  }
 }
 // Dragging selects a physical slot, including a short final stack.
 function discard(id,x,y,slot){
  if(p.inside)return msg('在屋内请把物品放进储物柜')
  if(!usable(data,id)||data.dead||p.aboard||job?.mode==='eat'||fishing||!Number.isFinite(x+y))return false
  stop()
  let dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)
  if(!d){dy=1;d=1}
  const px=Math.round(p.x),py=Math.round(p.y)
  const candidates=[]
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const a=px+i,b=py+j,delta=Math.hypot(a-p.x,b-p.y)
   if(delta>2.3||!pass(w,a,b)||!cell(w,a,b)||delta<.55&&(a!==Math.round(x)||b!==Math.round(y)))continue
   const exact=a===Math.round(x)&&b===Math.round(y)
   const steps=pathTo(w,p,a,b,exact)
   if(!steps||steps.length>4)continue
   const score=exact?-1:Math.hypot(a-p.x-dx/d*clamp(d,1,2),b-p.y-dy/d*clamp(d,1,2))+(at(w,a,b)?1.2:0)
   candidates.push({x:a,y:b,score})
  }
  const spot=candidates.sort((a,b)=>a.score-b.score)[0]||{x:p.x,y:p.y}
  const placed=putDown(data,id,slot,spot)
  if(!placed)return false
  data.started=true
  if(slot!=null)msg('放下'+name(id)+' ×'+placed.n+' · 地上共 '+placed.drop.n)
  sound('drop');fx('save');return true
 }
 function withdraw(x,y){
  const c=w.eco.cuts[key(x,y)]
  if(!hasPan(c)||!c.rinse||near(p,{x,y})>1.6||data.dead||p.aboard)return
  delete c.rinse;give('stone',2);sound('takeStone');msg('已取回碎石');fx('save')
 }
 // A scattered pile has one origin. Never vacuum a manually dropped
 // tool, a death cache or spoil from a kill across the water.
 function gatherNearby(){
  if(p.inside)return
  if(target||job||p.aboard||data.dead||fishing||combat.swing||combat.chasing)return
  const a=loot.find(b=>!b.manual&&!b.gathered&&!b.cargo&&!b.grave&&b.slot===0&&
   ['stone','wood'].includes(b.id)&&data.time-b.start>.57&&data.time-b.start<2.7&&near(p,b)<=1.8&&
   near(p,{x:b.ox,y:b.oy})<1.6)
  if(a){a.gathered=true;pickup(a)}
 }
 function collect(a,more=[],pick){
  if(p.inside)return
  if(!loot.includes(a)||p.aboard||data.dead||job?.mode==='eat')return
  data.started=true
  const x=Math.round(a.x),y=Math.round(a.y),steps=walkingPath(w,p,x,y,true)
  if(!steps)return msg('需要绕到掉落物附近')
  stop();route=steps;target={x,y,action:false,drop:a,more,pick}
 }
 function pickup(a,more=[],pick){
  stop()
  if(!loot.includes(a)||near(p,a)>1.82)return
  let full=false,any=false
  for(const b of [...loot].sort((u,v)=>Number(!!v.cargo)-Number(!!u.cargo))){
   if(pick&&(!pick.includes(b)||key(b.x,b.y)!==key(a.x,a.y)))continue
   const nearby=more.includes(b)&&b.id===a.id&&!a.manual&&!a.grave&&!b.grave&&!b.manual&&!b.cargo&&
    near(p,b)<=1.82&&near(a,b)<=1.5&&pathTo(w,p,Math.round(b.x),Math.round(b.y),true)?.length<=1
   if(!pick&&!nearby&&b!==a&&!(a.grave&&b.grave===a.grave)&&(b.manual||a.manual||b.start!==a.start||b.ox!==a.ox||b.oy!==a.oy))continue
   const before=b.n||1
   if(!bags.acquire(b)){full=true;if(b.n<before)any=true;continue}
   any=true
   fx('burst',{...b,t:'collect'})
  }
  if(full)msg('背包满了，没拿走的仍在原处')
  if(!any){fx('save');return}
  if(!a.manual)stats.picked=(stats.picked||0)+1
  sound(a.id==='stone'?'takeStone':a.id==='wood'||a.id==='charcoal'?'takeWood':'pickup');fx('save')
 }
 function plant(o,id){
  const seed=id==='seed'?'seed':crops[id]?.seed
  if(id==='seed'){
   const choices=Object.keys(crops)
   id=choices[Math.floor(hash(o.x,o.y,w.seed+Math.floor(data.time*10))*choices.length)]
  }
  const c=crops[id]
  if(!c||o!==at(w,o.x,o.y)||o.t!=='bed'||o.crop||!inv[seed])return msg('需要空菜圃和种子')
  inv[seed]--;milestone(w,'sown');o.crop=id;o.growth=0;if(o.moist>0)w.eco.farm.wetCrop=1;data.started=true
  sound('plant');fx('burst',{...o,t:'plant'});msg('已播种'+c.name+(o.moist>0?' · 土壤湿润':' · 需要浇水'));fx('save')
 }
 const kitchen=o=>p.inside?beside(data,o,'range'):o.t==='pot'
 function brew(o,slots){
  const dish=matchDish(slots)
  if(!o||data.dead||p.aboard||near(p,o)>1.85||o.burn||!dish||o!==at(w,o.x,o.y)||!kitchen(o)||o.dish)return msg('靠近空炉，按食谱放入食材')
  const steam=supplied(w,o),cost=steam?{}:{wood:1}
  for(let id of slots)cost[id]=(cost[id]||0)+1
  if(!plenty(cost))return msg('需要足够的食材和 1 木材')
  pay(cost);o.dish=dish;o.finish=data.time+dishes[dish].time*(steam?.7:1);data.started=true
  fx('burst',{...o,t:'ignite'});sound('boil');msg(name(dish)+' · 正在炖煮');fx('save')
 }
 function serve(o){
  if(data.dead||p.aboard||near(p,o)>1.6||o.burn||o!==at(w,o.x,o.y)||!kitchen(o)||!o.dish||o.finish>data.time)return
  const dish=o.dish,expiry=o.finish+DAY*8
  o.dish=null;delete o.finish;delete o.done
  if(expiry<=data.time){compost(data,o,1);msg('料理已变质')}else give(dish,1,undefined,[expiry])
  if(expiry>data.time)milestone(w,'cooked')
  fx('burst',{...o,t:'collect'});sound('pickup');fx('save');return true
 }
 function updateGrowth(dt=1,sleeping=false){
  tendPantry(data,give,msg)
  if(secondary)return
  eco.update(sky,dt);burning.sun(sky,dt,sleeping);fauna.step(sky,sleeping)
  if(p.aboard&&w.eco.ice){stop();land()}
  const nodes=Object.values(w.nodes)
  farmTick(data,nodes,fx)
  const wardSupply=supplied(w,watch.r.post),towerSupply=supplied(w,watch.tower.log.pos)
  for(let o of nodes){
   if(o.contents)for(const r of o.contents){
    const n=staleStack(data,r,o.t==='cellar')
    if(n)compost(data,o,n)
   }
   if((o.t==='pot'||o.t==='lodge')&&o.dish&&o.finish+DAY*8<=data.time){
    compost(data,o,1);o.dish=null;delete o.finish;delete o.done
   }
   if(o.burn)continue
   if(o.t==='bed'||o.t==='ripe'){
    const guarded=watch.covers(o),watered=towerSupply&&watch.tower.range(o,1)
    const auto=sky.wet||guarded&&wardSupply||watered,drain=sky.hot?1.6:1
    const wetTime=auto?dt:Math.min(dt,(o.moist||0)/drain)
    o.moist=auto?65:Math.max(0,(o.moist||0)-dt*drain)
    if(!o.crop||o.t==='ripe'||!wetTime)continue
    w.eco.farm.wetCrop=1
    o.growth+=wetTime*(watered?1+.15*watch.tower.rank('orchard'):1)*eco.cropsAt(o,sky.cold&&(guarded&&watch.level('ward')>=2||watch.tower.range(o))?{...sky,cold:false}:sky)/crops[o.crop].time
    if(o.growth>=1){o.t='ripe';delete o.raided;o.growth=1;fx('burst',{...o,t:'ripe'})}
   }
   if((o.t==='pot'||o.t==='lodge')&&o.dish&&!o.done&&o.finish<=data.time){
    o.done=true
    if(near(p,o)<7){sound('bell');msg(name(o.dish)+(o.t==='lodge'?'做好了，点屋内灶台取餐':'做好了，点锅取餐'))}
   }
   if(o.t==='bush'&&sky.cold){o.ready+=dt;continue}
   if(o.ready<=data.time){
    if((o.t==='stump'||o.t==='sapling')&&(near(o,p)<1.1||front(w,o.x,o.y)))continue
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
 function stride(){
  let v=p.aboard?5:3.9*(!w.eco.ice&&!cell(w,p.x,p.y)?.65:cell(w,p.x,p.y)===4?.79:1)
  if(!p.aboard&&p.worn.body?.id==='hauler')v*=.91
  return v
 }
 function walk(dx,dy,dt,auto,dash=false){
  let v=stride(),l=Math.hypot(dx,dy)||1
  const [u,vv]=project(dx,dy)
  if(u!==0)p.flip=u<0
  p.face=Math.abs(u)>Math.abs(vv)*.9?1:vv<0?2:0
  if(dash)v=6.6
  const f=auto?Math.min(1,dt*v/l):dt*v/l,x=p.x,y=p.y
  const ok=p.aboard?afloat:playable
  if(auto&&ok(w,x+dx*f,y+dy*f)){p.x+=dx*f;p.y+=dy*f}
  else{
   if(ok(w,x+dx*f,y))p.x+=dx*f
   if(ok(w,p.x,y+dy*f))p.y+=dy*f
  }
  const d=Math.hypot(x-p.x,y-p.y)
  p.walking=d>.00001
  if(p.walking){
   let s=p.step;p.step+=d*1.65
   if(p.aboard){
    if(oarSplash(s,p.step))sound('row')
   }else if(Math.floor(s/1.25)!==Math.floor(p.step/1.25)){
    const ground=cell(w,p.x,p.y)
    sound(ground===8?'board':sky.cold?'snow':!ground||ground===4||sky.wet?'wade':ground===5||ground===7?'path':'grass')
    fx('burst',{x:p.x,y:p.y,t:sky.wet||!w.eco.ice&&!cell(w,p.x,p.y)||cell(w,p.x,p.y)===4?'wade':'step',dx:u,dy:vv,foot:Math.floor(p.step/1.25)%2})
   }
   if(Math.round(x)!==Math.round(p.x)||Math.round(y)!==Math.round(p.y))reveal(w,p)
  }else if(auto){stop();msg('前面有障碍')}
  return d/v
 }
 function tick(dt,input){
  if(data.dead&&!group){hurt=Math.max(0,hurt-dt);drift(data,dt,input,revive,sound);return}
  if(!data.started)return
  if(secondary)data.time=group.root.time
  else data.time+=dt
  if(!data.dead&&!p.inside)follow(dt)
  if(!secondary)updateLoot()
  const period=Math.floor(data.time/PERIOD)
  if(sky.hot&&timeOfDay()>=DUSK)sky=climate(data)
  if(period!==lastPeriod){
   lastPeriod=period;sky=climate(data)
   if(sky.weather==='storm')sound('thunder')
   if(period%5)msg(seasonNames[sky.season]+' · '+weatherNames[sky.weather]+(sky.wet?'，田地正吸收雨水':sky.hot?'，树下能乘凉':sky.cold?'，靠近火堆取暖':''))
  }
  if(!secondary)burning.step(sky,false,dt)
  if(lastSecond!==Math.floor(data.time)){
   lastSecond=Math.floor(data.time);updateGrowth();if(!data.dead)book.update()
   if(lastSecond%DAY===DUSK&&!litHere())msg(inv.lantern?'黄昏了，拿起提灯照路':inv.net?'黄昏了，去芦苇边捉萤火虫做提灯':'黄昏了，记得在入夜前生火')
   if(lastSecond%DAY===NIGHT&&!litHere())msg(inv.lantern?'天黑了，拿起提灯照路':'天黑了，靠近火光或点火把')
   if(lastSecond%DAY===0&&lastSecond)msg(seasonNames[sky.season]+' · '+weatherNames[sky.weather]+' · 第 '+day()+' 天')
  }
  if(!secondary)fauna.avoid(sky,combat.engaged)
  if(data.dead){
   if(!secondary)watch.tick(dt)
   drift(data,dt,input,revive,sound);return
  }
  if(restoreFooting(data)){stop();msg('已移到旁边的空地');fx('save')}
  p.walking=false
  repel=Math.max(0,repel-dt)
  if(p.inside&&!job)house.tick(dt,input)
  else if(input&&(input[0]||input[1])&&!p.inside){stop();walk(...input,dt,false)}
  else if(sidestep){
   if(near(p,sidestep)<.035||data.time>sidestep.until)sidestep=null
   else walk(sidestep.x-p.x,sidestep.y-p.y,dt,true,true)
  }
  else if(combat.chasing)combat.player(dt)
  else if(fishing)fishStep(dt)
  else if(job){
   job.progress+=dt/job.length*(job.perfect?1.5:1)
   if(!job.foley&&job.progress>=.31){
    if(job.mode==='net')sound('swoosh')
    if(job.mode==='pour')sound(job.filling?'refill':'pour')
    if(job.mode==='eat')sound(dishes[job.item]?'soup':'bite')
    job.foley=true
   }
   if(!job.hit&&job.progress>=.62){job.hit=true;strike()}
   if(job&&job.progress>=1){
    if(job.mode==='eat'&&job.hit)sound('fold')
    if(--job.count>0){job.progress=0;job.hit=false}
    else if(furrow.length&&(job.mode==='channel'?inv.shovel:job.mode==='pour'?inv.can&&p.water:inv[job.mode])){
     const [a,...rest]=furrow
     order(a.x,a.y,job.mode);if(target)furrow=rest
    }else stop()
   }
  }else if(route.length){
   // Spend the unused part of this tick on the next segment.
   let remaining=dt
   while(route.length&&remaining>1e-7){
    const [a,b]=route[0],dx=a-p.x,dy=b-p.y
    if(Math.hypot(dx,dy)>1e-6)remaining-=walk(dx,dy,remaining,true)
    if(Math.hypot(a-p.x,b-p.y)>1e-6)break
    p.x=a;p.y=b;route.shift()
   }
   if(!route.length)p.walking=false
  }else if(target){
   if(target.flood){const {x,y}=target;stop();rescue.flush(x,y)}
   else if(target.yak){
    const a=target.yak
    if(!a.shed||near(p,a.shed)>1.7){stop();return}
    const [dx,dy]=project(a.shed.x-p.x,a.shed.y-p.y);p.flip=dx<0;p.face=1
    job={...a.shed,dx,dy,yak:a,mode:'razor',tool:'razor',progress:0,length:.7,count:1}
   }else if(target.bug){
    const a=target.bug
    if(a.leaving||!w.eco.visitors.includes(a)){stop();return msg('它飞走了')}
    if(near(p,a)>1.65)catchBug(a,target.attempt+1)
    else swing(a)
   }else if(target.bob){
    const bob=target.bob;stop()
    eco.digIce(bob.x,bob.y)
    if(!eco.fishWater(bob.x,bob.y))return msg('鱼游不到这里')
    if(!inv.rod)return
    fishing=startFishing(data,sky,bob,dark(),eco)
    if(p.bait>0){p.bait--;fishing.bite*=.48;fishing.zone+=.045}
    damage('rod');fx('save')
    const {dx,dy}=fishing;p.flip=dx<0;p.face=Math.abs(dx)>Math.abs(dy)*.8?1:dy<0?2:0
    fx('burst',{...bob,t:'water'});sound('splash')
   }else if(target.drop)pickup(target.drop,target.more,target.pick)
   else if(target.landing){
    const [a,b]=target.landing
    stop()
    if(cell(w,a,b)&&pass(w,a,b)){p.x=a;p.y=b;land()}
   }
   else if(target.action)start()
   else stop()
  }
  if(combat.swing)combat.player(dt)
  if(p.torchHeld&&p.hand!=='torch')putAwayTorch(data)
  if(p.torch>0){
   p.torch=Math.max(0,p.torch-dt*burnRate(sky))
   if(p.torchHeld&&data.kit.torch[0]){
    if(!p.torch)take(data,'torch')
    else data.kit.torch[0].left=p.torch
   }
   if(!p.torch){delete p.rescueLight;sound('fireOut');fx('torchOut');fx('save')}
  }
  if(p.lantern){
   if(inv.lantern)damage('lantern',dt)
   if(!inv.lantern)p.lantern=false
  }
  if(p.wrap)p.wrap=Math.max(0,p.wrap-dt)
  const lit=litHere()
  p.warm=Math.max(0,p.warm-dt);p.cool=Math.max(0,p.cool-dt)
  const covered=!p.inside&&p.umbrella&&!(p.aboard&&p.walking)&&!job&&!fishing&&inv.umbrella>0
  if(covered&&(sky.wet||sky.hot))damage('umbrella',dt)
  const protectedCamp=!!p.inside||watch.tower.range(p)
  let shelter=!!covered||protectedCamp
  if(sky.hot||sky.wet)for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){
   const host=at(w,p.x+x,p.y+y)
   if(!host?.burn?.lit&&(host?.t==='tent'||treeTypes.includes(host?.t)))shelter=true
  }
  const hat=armor[p.worn.head?.id]
  if(!p.inside&&(hat?.light&&timeOfDay()>=DUSK||hat?.winter&&sky.cold))bags.wearDown('head',dt)
  const warm=protectedCamp||p.torch>0||p.wrap>0||hat?.winter||fireNearby()
  const soaked=p.wet||0
  p.wet=full(soaked+dt*((sky.wet&&!shelter?(sky.weather==='storm'?4:2.7):-.85)-(p.inside||fireNearby()?5.2:p.torch?1.4:0)))
  if(soaked<35&&p.wet>=35)msg('衣物湿透 · 容易滑手，靠近火堆烘干')
  const chill=p.wet*(warm?.003:.014)
  const delta=sky.cold&&!warm&&!p.warm?sky.weather==='heavySnow'?-1.25:-.73:sky.hot&&!p.cool&&!shelter&&!eco.moonlit(p.x,p.y)?1.1:0
  const ambient=50-p.wet*(warm?.07:.48)
  p.heat=full(p.heat+dt*(delta?delta-chill:clamp(ambient-p.heat,-(p.wet>.01?1.3:3.5),warm?3.5:1.8)))
  const {freezing,scorching}=exposure(p)
  if(p.heat>17&&p.heat<83)weatherAlert=false
  if(freezing||scorching){
   p.hp-=dt*.64;reason=freezing?'失温':'酷热'
   if(!weatherAlert){weatherAlert=true;msg(freezing?'太冷了，靠近石灶或点火把':'太热了，到树荫下或喝凉茶')}
  }
  if(p.wet>0)p.mind=full(p.mind-((sky.wet&&!shelter?.15:0)+p.wet*.005)*dt)
  p.hunger=full(p.hunger-dt*(p.walking?.38:.286)*(freezing?1.25:1))
  p.mind=full(p.mind+dt*(lit?.49:dark()?-1.13:timeOfDay()>DUSK?-.16:.065))
  if(p.hunger===0){p.hp-=dt*1.55;reason='饥饿'}
  if(p.mind===0){p.hp-=dt*.9;reason='精神耗尽'}
  if(p.hp>0&&lit&&p.hunger>55)p.hp=full(p.hp+.27*dt)
  // Running water cuts the night frost. A front travels in a straight line
  // across the last exposed location, leaving a gap to sidestep into.
  const exposed=dark()&&!lit&&!supplied(w,{x:Math.round(p.x),y:Math.round(p.y)})
  dim=exposed?dim+dt:0;hurt=Math.max(0,hurt-dt);grace=Math.max(0,grace-dt)
  if(!secondary&&fauna.chase(dt)&&!p.inside&&grace<=0){
   grace=1.15
   if(p.veil>0){p.veil--;sound('snap');if(!p.veil)msg('蜂帽破了！')}
   else{p.hp-=bags.absorb(10);hurt=.38;reason='护巢蜂蜇伤';sound('bruise')}
  }
  if(!p.inside&&grace<=0&&burning.danger()){
   p.hp-=5;hurt=.38;grace=1.2;reason='灼伤';sound('bruise');msg('离火远一点！')
  }
  if(!secondary)watch.tick(dt)
  combat.tick()
  if(!secondary&&watch.r.running)watch.finish()
  if(guard&&(guard.s.second||combat.tells.get(guard.a)!==guard.s)){
   const queued=counter
   counter=guard=null
   if(queued&&!sidestep&&combat.alive(queued.a))combat.attack(queued.a,queued.id,false)
  }
  if(!exposed)shades=[]
  if(dim>3&&!shades.length){
   const angle=hash(day(),Math.floor(data.time/6),w.seed)*6.28
   const dx=Math.cos(angle),dy=Math.sin(angle)
   sound('nightWarn');msg('霜风过境 · 横向躲开，或靠近灯火和通水管道')
   shades.push({x:p.x-dx*4,y:p.y-dy*4,dx,dy,travel:0})
  }
  for(const s of shades){
   const step=dt*Math.min(2.1,1.34+day()*.04)
   s.x+=s.dx*step;s.y+=s.dy*step;s.travel+=step
   if(near(p,s)<1.05&&grace<=0){
    p.hp-=22;p.heat=full(p.heat-9);hurt=.35;grace=2.8;reason='霜风冻伤';sound('bruise');s.travel=9
   }
   if(s.travel>=9){shades=[];dim=0}
  }
  if(p.hp<=0&&p.worn.body?.id==='ward'){
   delete p.worn.body;p.hp=35;grace=2.5;sound('rebirth');msg('护心衣碎裂 · 生命恢复至 35');fx('save')
  }
  if(p.hp<=0){combat.reset();stop();fall(data,reason);sound('collapse');fx('death');fx('save')}
 }
 function revive(){
  if(!data.dead)return
  const {x,y}=landing(data)
  let found
  for(let i=0;!found&&i<=R;i++)for(let a=x-i;a<=x+i&&!found;a++)for(let b=y-i;b<=y+i;b++)if(pass(w,a,b)){found=[a,b];break}
  if(!found)return
  p.x=found[0];p.y=found[1];p.hunger=61;p.hp=85;p.mind=76;p.torch=0;p.aboard=false;p.umbrella=false;p.lantern=false
  if(!group){watch.abandon();skipNight()}
  else{p.torch=dark()?25:0;p.rescueLight=!!p.torch;p.wet=0;p.heat=50;dim=0;shades=[]}
  data.dead=false;delete p.spirit;hurt=0;grace=3;stop();reveal(w,p);sound('rebirth');fx('return');fx('save')
 }
 return {data,eco,combat,watch,rescue,rush,indoor:house.indoor,get indoorGoal(){return house.goal},
  // A guest renders a mirror of the host's clock. Refresh weather and references
  // without running growth or AI twice.
  refreshMirror(rebuild){
   sky=climate(data)
   if(rebuild)lights.splice(0,lights.length,...Object.values(w.nodes).filter(o=>isHearth(o.t)||o.t==='lamp'))
  },trackQuest:book.trackQuest,claimQuest:book.claimQuest,repair,clearRuin,get counter(){return !!counter},warning,dodge,stalk,assembly,inlay,withdraw,gatherNearby,attack,...bags,fits:(id,cost=recipes[id].cost)=>fits(data,id,{cost,qty:recipes[id].qty}),shear,takeBird,toggleMachine,canLearn,grove,catchBug,useWild,trace,approach,get furrow(){return furrow},turnLamp,nap,feed,craft,benchNear,discard,describe,cast,reel,accent,repelNight,get repel(){return repel},get fishing(){return fishing},order,stop,tick,check,nearby,eat,cook,collect,plant,brew,serve,get sky(){return sky},fuel,sleep,revive,lightTorch,plenty,timeOfDay,day,dark,
  get leg(){return p.walking&&route.length&&!p.aboard?[...route[0],stride()]:null},
  get job(){return job},get target(){return target},get shades(){return shades},get lit(){return litHere()},get hurt(){return hurt},
  get byFire(){return fireNearby()},get fireVolume(){return fireVolume()}}
}
