import {DAY,climate} from './seasons.js'
import {at,pass,key,pathTo,dirs,project,xy} from './world.js'
import {stationTier} from './arsenal.js'

export const RAID=132
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const point=a=>({x:Math.round(a.x),y:Math.round(a.y)})
const bearing=(a,b)=>{
 const [x,y]=project(a.x-b.x,a.y-b.y)
 return ['右','右下','下','左下','左','左上','上','右上'][(8+Math.round(Math.atan2(y,x)*4/Math.PI))%8]
}
export const drives={
 stove:{name:'行灶',icon:'pot',cost:[{gold:1,stick:2},{gear:1,stone:3},{star:1}],
 notes:['2 浆果和 1 树枝煮羹。饱食 +39，调温 75 秒。','2 浆果和 1 树枝煮羹。饱食 +39，生命 +15，调温 75 秒。冬夏休息免加耗。','1 浆果和 1 树枝煮羹。饱食 +39，生命 +15，调温 210 秒。冬夏休息免加耗。'],
 next:['生命 +15，冬夏休息免加耗。','少用 1 果，调温延长到 210 秒。']},
 ward:{name:'守圃',icon:'sprinkler',cost:[{gold:1,stone:2},{gear:1,flint:2},{star:1}],
 notes:['装配点 5 格内浇灌。每波震退 1 头，消耗 1 格发条。','装配点 7 格内浇灌、供暖。每波最多震退 2 头，每头耗 1 格发条。','装配点 10 格内浇灌、供暖。每波最多震退 3 头，每头耗 1 格发条。'],
 next:['范围 7 格，震退 2 头，菜圃供暖。','范围 10 格，震退 3 头。']},
 edge:{name:'猎锋',icon:'spear',cost:[{gold:1,flint:2},{chitin:1,fang:1},{barb:1,star:1}],
 notes:['近战连击间隔不超过 4 秒，每 3 击追斩，伤害 +32。','4 秒内接续近战。每 3 击或破绽首击追斩，伤害 +32，生命 +9。','4 秒内接续近战。每 2 击或破绽首击追斩，伤害 +32，生命 +9，点亮落点 9 秒。'],
 next:['破绽首击触发追斩，生命 +9。','两击追斩并点亮落点 9 秒。']}
}
export const broth={fruit:2,stick:1}
export const packSize=n=>n<7?1:n<13?2:3
export function frontier(d,{benchNear,msg,fx,sound,eco,stow}){
 const {w,p,inv,stats}=d,day=()=>1+Math.floor(d.time/DAY)
 const first=Math.max(4,day()+(d.time%DAY>=RAID?1:0))
 const r=d.log.dens??={next:first+(4-first%3)%3,pack:[],bait:[],levels:{},serial:0,last:'尚无兽袭',active:''}
 const pack=r.pack
 if(r.levels.ward&&r.charges==null)r.charges=3
 const waterDrive=()=>r.post&&!w.eco.ice&&Object.entries(w.eco.cuts).some(([k,c])=>{
  const [x,y]=xy(Number(k))
  return c.water>0&&Math.hypot(r.post.x-x,r.post.y-y)<=5
 })
 function dawn(){
  if(r.pumped===day())return
  r.pumped=day()
  if(covers(r.post)&&waterDrive())r.charges=Math.min(3,(r.charges||0)+1)
 }
 function windUp(){
  const cost={flint:2,wood:1}
  if(!level('ward')||!covers(r.post)||gap(p,r.post)>3||r.charges>=3||blocked()||!afford(cost))return
  spend(cost);r.charges=3;return notify('守圃机芯 · 已上满发条','hammer')
 }
 for(const a of pack)delete a.warn
 const level=id=>r.active===id?r.levels[id]||0:0
 const radius=()=>[0,5,7,10][level('ward')]
 const post=()=>r.post&&at(w,r.post.x,r.post.y)
 const covers=o=>level('ward')&&stationTier[post()?.t]&&!post().burn&&gap(o,r.post)<=radius()
 const afford=c=>c&&Object.keys(c).every(k=>inv[k]>=c[k])
 const blocked=()=>d.dead||p.aboard
 function spend(c){
  for(const [k,n] of Object.entries(c))inv[k]-=n
  d.started=true
 }
 function notify(s,id='snap'){
  sound(id);msg(s);fx('save');return true
 }
 function plan(id){
  const n=r.levels[id]||0,installed=id===r.active,table=benchNear()
  const tier=stationTier[table?.t]||0,move=id==='ward'&&installed&&table&&gap(table,r.post)>0
  const rank=installed&&!move?n+1:n||1,cost=rank>n?drives[id].cost[n]:{}
  const reason=blocked()?'需要上岸':rank>3?'已满阶':!installed&&r.fitted===day()?'明晨可换装':tier<(rank>n?rank:1)?['','靠近研究台','靠近炼金炉','靠近星纹台'][rank>n?rank:1]:!afford(cost)?'材料不足':''
  return {reason,rank,cost,move,label:move?'迁移守点':installed?'升至'+rank+'阶':n?'换装':'研制并装配'}
 }
 function install(id){
  if(!Object.hasOwn(drives,id))return
  const {reason,cost,rank,move}=plan(id)
  if(reason)return msg(reason)
  if(r.active!==id)r.fitted=day()
  r.active=id;r.levels[id]=rank
  if(id==='ward'){r.post=point(benchNear());r.charges??=3}
  spend(cost);r.combo=0
  fx('burst',{...p,t:'plant'})
  return notify(drives[id].name+(move?' · 已迁移守点':' · '+rank+' 阶已启动'),'hammer')
 }
 const stewCost=()=>level('stove')===3?{fruit:1,stick:1}:broth
 function stew(){
  const n=level('stove')
  if(!n||blocked()||!afford(stewCost()))return
  spend(stewCost())
  p.hunger=Math.min(100,p.hunger+39);if(n>1)p.hp=Math.min(100,p.hp+15)
  const hot=climate(d).season===1,t=n===3?DAY:75
  p.heat=50;p.cool=hot?t:0;p.warm=hot?0:t
  delete r.raw;stats.eaten++;fx('burst',{...p,t:'bite'})
  return notify('野果羹 · 饱食 +39 · '+(hot?'清凉':'暖身')+' '+t+' 秒','boil')
 }
 function combo(counter,pos){
  if(!level('edge'))return 0
  r.combo=(r.chain>d.time?r.combo:0)+1;r.chain=d.time+4
  if(r.combo<(level('edge')===3?2:3)&&!(counter&&level('edge')>1))return 0
  r.combo=0
  if(level('edge')>1)p.hp=Math.min(100,p.hp+9)
  if(level('edge')===3)eco.flare(pos.x,pos.y)
  stats.finishers=(stats.finishers||0)+1;fx('burst',{...pos,t:'repel'});sound('snap')
  return 32
 }
 const cost=nap=>(nap?15:20)+(day()>=4&&level('stove')<2?([0,5,0,12][climate(d).season]):0)
 const stale=id=>day()>=4&&r.raw?.id===id&&r.raw.n>=2
 function digest(id){
  if(!['fruit','mush'].includes(id)){delete r.raw;return}
  r.raw={id,n:id===r.raw?.id?r.raw.n+1:1}
 }
 const active=()=>pack.filter(a=>!a.leaving&&!a.flee)
 const baitCost=id=>id==='fruit'?{fruit:3}:{meat:1}
 function lure(id){
  if(blocked()||!['fruit','meat'].includes(id)||!afford(baitCost(id))||r.bait.length>=3||!pass(w,p.x,p.y))return
  spend(baitCost(id))
  r.bait.push({...point(p),id,serial:++r.serial})
  return notify('已放下诱饵 · 一份可引走一头獾','plant')
 }
 function nearestBait(){
  return r.bait.slice().sort((a,b)=>gap(a,p)-gap(b,p))[0]
 }
 function reclaim(){
  const b=nearestBait()
  if(!b||gap(b,p)>1.6||blocked()||r.running)return
  r.bait.splice(r.bait.indexOf(b),1)
  const n=b.id==='fruit'?3:1,got=stow(b.id,n)
  return notify(got===n?'诱饵已收回':'背包满了，余下的诱饵在脚边','pickup')
 }
 const due=()=>r.next===day()
 const seconds=()=>Math.ceil((r.next-1)*DAY+RAID-d.time)
 function watch(){
  const list=active(),a=list.length&&intercept()
  if(a){
   const chewing=a.chew>d.time
   const target=a.meal==='crop'?'啃菜':a.meal==='tent'?'咬帐篷':'吃饵'
   const action=chewing?target+' '+Math.ceil(a.chew-d.time)+'秒':a.stun>d.time?'破绽':(a.elder?'獾王':'獾')+(list.length>1?' · 共'+list.length+'头':'')
   return action+' · '+bearing(a,p)+Math.ceil(gap(a,p))+'格'
  }
  if(due())return '今夜兽袭 · '+seconds()+'秒'
  if(r.running)return '獾群已退'
  return '第 '+r.next+' 天兽袭'
 }
 function retreat(a,why){
  if(a.flee||a.leaving)return
  a.flee=true;a.until=d.time+2.4;delete a.chew;delete a.warn
  if(why){msg(why);sound('snap')}
 }
 function spawn(){
  const wave=r.next
  r.next+=3;r.wave=wave;r.repelled=0;r.losses=0;r.damaged={};r.kills=0;r.lured=0;r.end=d.time+47
  const camp=w.nodes[d.home]
  const plots=Object.values(w.nodes).filter(o=>o.crop&&(o.t==='bed'||o.t==='ripe')&&!o.burn)
  const center=plots.sort((a,b)=>gap(a,camp||p)-gap(b,camp||p))[0]||camp||r.bait[0]||point(p)
  r.center=point(center)
  const n=packSize(wave)
  for(let i=0;i<n;i++){
   const elder=wave>=10&&i===0||wave>=19&&i===1
   for(let j=0;j<40;j++){
    const u=(wave*.94+Number(w.seed)+i*2.38+j*.87),rad=8+i+Math.floor(j/15)*2
    const x=center.x+Math.round(Math.cos(u)*rad),y=center.y+Math.round(Math.sin(u)*rad)
    if(!pass(w,x,y)||gap({x,y},p)<5)continue
    const path=pathTo(w,{x,y},center.x,center.y,true)
    if(!path||path.length>24)continue
    const hp=elder?184:108
    pack.push({x,y,hp,maxHp:hp,elder,kind:'badger',seed:i*3+wave,spawn:{x,y},delay:d.time+i*1.3,plot:plots[i%plots.length]&&point(plots[i%plots.length])})
    break
   }
  }
  r.running=true
  notify('苔角獾接近 · 闪开橙圈再反击','pounce')
 }
 function soaked(a){return dirs.some(([i,j])=>w.eco.cuts[key(a.x+i,a.y+j)]?.water>0)}
 function walk(a,b,adj=true){
  if(a.stop>d.time||a.retry>d.time)return
  const dest=point(b)
  const step=pathTo(w,a,dest.x,dest.y,adj)?.find(([x,y])=>Math.hypot(a.x-x,a.y-y)>.1)
  if(!step){a.retry=d.time+.7;return}
  a.from={x:a.x,y:a.y};[a.x,a.y]=step;a.move=d.time;a.stop=d.time+gap(a.from,a)/(a.flee?3.9:2.25)
  if(!a.flee&&!a.tripped&&soaked(a)){
   a.tripped=true;a.stun=a.stop+4;fx('burst',{...a,t:'repel'});msg('獾踩滑了 · 水沟旁可追击')
  }
 }
 function think(a,j){
  if(a.leaving||d.time<a.delay)return
  if(a.flee){walk(a,a.spawn,false);return}
  if(covers(a)&&r.charges>0&&r.repelled<level('ward')){
   r.charges--;r.repelled++;fx('burst',{...a,t:'repel'});return retreat(a,'守圃机芯震退了一头獾')
  }
  if(a.stun>d.time){j.open=a.stun;return}
  const bait=r.bait.filter(b=>gap(a,b)<=21&&!pack.some(x=>x!==a&&x.claim===b.serial&&!x.leaving&&!x.flee)).sort((a1,a2)=>gap(a1,a)-gap(a2,a))[0]
  const o=a.plot&&at(w,a.plot.x,a.plot.y)
  const plot=o?.crop&&!o.burn&&o.raided!==r.wave&&['bed','ripe'].includes(o.t)?o:null
  const tent=w.nodes[d.home]?.t==='tent'&&!w.nodes[d.home].torn&&!w.nodes[d.home].burn?w.nodes[d.home]:null
  const angry=j.angry>d.time
  const chase=!p.aboard&&(angry||!bait&&(gap(a,p)<4.5||!plot&&!tent))
  a.claim=!angry&&bait?.serial
  const goal=chase?p:bait||plot||tent
  if(!goal)return
  if(chase||gap(a,goal)>1.46){delete a.chew;delete a.meal}
  if(chase&&gap(a,p)<=2.05)return p
  if(chase||gap(a,goal)>1.46){walk(a,goal);return}
  const meal=bait?'bait'+bait.serial:plot?'crop':'tent'
  if(a.meal!==meal){a.meal=meal;a.morsel=bait?.id;a.chew=d.time+(bait?1.65:7);return}
  if(a.chew>d.time)return
  if(bait){
   r.bait.splice(r.bait.indexOf(bait),1);r.lured++
   return retreat(a,'苔角獾吃掉诱饵，离开了')
  }
  r.damaged??={}
  if(plot){
   plot.t='bed';plot.growth=Math.max(0,plot.growth-.7);plot.moist=0;plot.raided=r.wave
   r.damaged.crop=true
  }else if(tent){tent.torn=true;r.damaged.tent=true}
  fx('burst',{...goal,t:'repel'})
  r.losses++;return retreat(a,plot?'菜圃被啃 · 种根还在':'帐篷被撕破 · 需 3 干草修补')
 }
 function finish(){
  if(!r.running||active().length)return
  r.warned=false;r.running=false
  r.last='第 '+r.wave+' 天 · 击退 '+r.repelled+'  诱离 '+r.lured+'  击杀 '+r.kills+'  受损 '+r.losses
  const damage=[r.damaged?.crop?'菜圃被啃，浇水可促生':null,r.damaged?.tent?'帐篷破损，带 3 干草修补':null].filter(Boolean).join(' · ')
  if(damage)r.last+='　'+damage
  notify('兽袭结束 · '+(damage||'营地平安'),'relief')
 }
 function tick(){
  dawn()
  if(d.time>=r.next*DAY){r.next+=3*Math.ceil((day()-r.next)/3);r.warned=false}
  if(due()&&seconds()<=12&&!r.warned){r.warned=true;msg('有爪印 · 兽袭将至，点兽踪准备诱饵');sound('bell')}
  if(due()&&seconds()<=0)spawn()
  if(!r.running&&!pack.length)return
  for(let i=pack.length-1;i>=0;i--){
   const a=pack[i]
   if(a.until<=d.time)pack.splice(i,1)
   else if(!a.leaving&&d.time>=r.end)retreat(a)
  }
  finish()
 }
 function intercept(){
  const list=active().sort((a,b)=>gap(a,p)-gap(b,p))
  return list.find(a=>a.chew>d.time&&['crop','tent'].includes(a.meal))||list[0]
 }
 function killed(a){
  a.dead=true;r.kills++;stats.badgers=(stats.badgers||0)+1
 }
 function abandon(){pack.length=0;r.running=false;r.warned=false;if(due())r.next+=3}
 return {r,pack,level,covers,radius,intercept,nearestBait,reclaim,waterDrive,windUp,dawn,finish,install,plan,combo,stew,stewCost,cost,stale,digest,lure,watch,tick,killed,think,abandon,
  danger:()=>r.running||due()&&d.time%DAY>=121,active,seconds}
}
