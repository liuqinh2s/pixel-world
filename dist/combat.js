import {at,cell,pass,pathTo,key,project,clamp} from './world.js'
import {nest,interpolate,hostile,wildNames} from './wilds.js'
import {weapons} from './arsenal.js'
import {usable,take} from './gear.js'
import {DAY} from './seasons.js'

// Health, force, reach, anticipation, recovery, stride (tiles/s), spoils.
export const beasts={
 kite:[320,24,3.1,1.26,1.25,3.7,['feather','feather','star','meat']],
 frost:[430,33,1.98,1.39,1.74,2.15,['ice','ice','ice','wool','hide','gear']],
 badger:[108,18,2.05,.96,1.47,2.25,['meat','hide','fang']],
 webSpider:[60,10,1.08,.54,.92,2.25,['silk','gland','chitin','darkMeat']],
 arm:[185,11,1.65,.92,1.35,0,['barb','barb','darkMeat','chitin']],
 bat:[46,8,1.08,.48,.9,2.75,['fang','darkMeat']],
 rabbit:[18,0,0,0,0,0,['meat','hide','splint']],
 turkey:[37,0,0,0,0,0,['meat','feather','splint']],
 mole:[24,0,0,0,0,0,['flint','splint']],
 yak:[215,24,1.55,.84,1.35,1.93,['hide','hide','meat','meat','wool','fang']],
 pig:[115,16,1.27,.66,.99,2.1,['stick','stone']],
 hare:[90,13,1.22,.58,.89,2.4,['rush','seed']],
 fin:[98,14,1.33,.56,1.07,2.1,['shell','rush']],
 guard:[16,0,0,0,0,0,['gland']],rack:[1,0,0,0,0,0,[]]
}
const raid=k=>k==='badger'||k==='kite'||k==='frost'
const point=(a,t)=>{const [x,y]=interpolate(a,t);return {x,y}}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const title=a=>a.elder?'赤角獾王':wildNames[a.kind]||(a.t==='rack'?'练习草靶':'野兽')
const hostileTo=(a,b)=>a.kind==='arm'?b.kind!=='arm'&&b.kind!=='bat':
 ['pig','hare','fin','yak'].includes(a.kind)?hostile.includes(b.kind):
 ['webSpider','bat'].includes(a.kind)&&['pig','hare','fin'].includes(b.kind)
export function warfare(d,{hitHome,watch,fx,msg,sound,eco,scatter,damage,stop,walk,injure}){
 const {w,p,stats}=d,e=w.eco
 let chosen=null,swing=null,ready=0,stepAt=0,route=[],lock=null,until=0
 const crew=d.group
 const shots=[],marks=crew?.marks||[],tells=crew?.tells||new Map(),brains=crew?.brains||new WeakMap()
 const brain=a=>{if(!brains.has(a))brains.set(a,{});return brains.get(a)}
 if(!d.follower)for(const a of [...e.visitors,...e.herds])delete a.warn
 const now=()=>d.time
 const here=a=>point(a,now())
 function alive(a){
  return a&&a!==p&&!a.leaving&&!a.flee&&a.hp!==0&&(a.t==='rack'||nest(a.t)?!a.burn&&at(w,a.x,a.y)===a:!!beasts[a.kind]&&(e.visitors.includes(a)||e.herds.includes(a)||e.swarm.includes(a)||watch?.pack.includes(a)))
 }
 const nearActors=()=>[...e.visitors,...e.herds,...e.swarm,...(watch?.pack||[])].filter(a=>beasts[a.kind]&&!a.leaving&&a.hp!==0&&(raid(a.kind)||gap(a,p)<12)&&!(a.start>now()))
 function mark(pt,n,how='hit'){
  marks.push({...pt,n,how,start:now()});if(marks.length>32)marks.shift()
 }
 function clear(a,b,flying=false){
  const n=Math.ceil(gap(a,b)*4)
  for(let i=1;i<n;i++){
   const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n
   if(key(x,y)===key(b.x,b.y)||key(x,y)===key(a.x,a.y))continue
   if(!pass(w,x,y)&&(!flying||cell(w,x,y)))return false
  }
  return true
 }
 function provoke(a,by){
  const b=brain(a)
  b.foe=by;b.angry=now()+7
  if(!beasts[a.kind][1])return
  for(const other of nearActors()){
   if(other!==a&&other.kind===a.kind&&gap(other,a)<4&&['yak','pig','hare','fin','webSpider'].includes(a.kind)){
    const j=brain(other);j.foe=by;j.angry=now()+6
   }
  }
 }
 function kill(a,atHit,by){
  const kind=a.kind
  tells.delete(a)
  a.hp=0;a.leaving=now();a.until=now()+.56;delete a.warn
  Object.assign(a,atHit);delete a.from
  if(a.home){
   const h=at(w,a.home.x,a.home.y)
   if(h)h.rest=now()+(kind==='arm'?DAY*3:kind==='webSpider'?45:DAY)
  }
  if(kind==='guard')e.swarm.splice(e.swarm.indexOf(a),1)
  const spot=pass(w,atHit.x,atHit.y)?atHit:p
  if(raid(kind))watch.killed(a)
  scatter(spot.x,spot.y,a.elder?[...beasts[kind][6],'gear','chitin']:beasts[kind][6],0)
  sound('fell')
  if(lock===a)lock=null
  if(chosen?.a===a)chosen=null
  if(by===p){
   stats.kills=(stats.kills||0)+1
   if(kind==='arm')stats.arms=(stats.arms||0)+1
   msg(title(a)+'倒下了 · 点掉落物拾取')
  }
  fx('save')
 }
 function hit(a,force,by,melee=false){
  if(!alive(a))return
  const atHit=here(a)
  if(nest(a.t)){
   mark(atHit,force)
   if(by===p){lock=a;until=now()+4}
   hitHome(a,force)
   return
  }
  const exposed=(a.kind==='arm'||raid(a.kind))&&by===p&&brain(a).open>now()&&melee
  if(exposed){
   const stat=a.kind==='arm'?'ripostes':'denCounters'
   force=Math.round(force*1.5);sound('snap');stats[stat]=(stats[stat]||0)+1
  }
  const first=exposed&&brain(a).usedOpening!==brain(a).open
  if(first)brain(a).usedOpening=brain(a).open
  const finisher=melee&&by===p&&a.t!=='rack'&&watch?.combo(first,atHit)
  if(finisher)force+=finisher
  if(a.armor){
   if(first)watch.crack(a)
   if(a.armor)force=Math.max(1,Math.round(force*.22))
  }
  if(a.kind==='frost'&&!exposed&&!a.armor)force=Math.round(force*.68)
  if(by===p&&melee&&(first||finisher||force>=38||swing?.id==='club')){
   const [x,y]=project(atHit.x-p.x,atHit.y-p.y)
   fx('impact',{x,y,strong:!!(first||finisher)})
  }
  mark(atHit,force,exposed||finisher?'counter':'hit')
  if(a.t==='rack'){
   sound('hammer');msg('木靶 · 伤害 '+force);return
  }
  const k=a.kind,brainA=brain(a)
  sound(by===p?'blow':'pounce')
  a.hp=Math.max(0,(a.hp??beasts[k][0])-force)
  brainA.hurt=now()
  if(by===p){lock=a;until=now()+4}
  if(!a.hp){kill(a,atHit,by);return}
  provoke(a,by)
  if(k==='kite'&&!a.turned&&a.hp<=a.maxHp*.5){
   // Break away once. The next pass aims at the new position of the player.
   a.turned=true;delete brainA.attack;delete a.warn;delete a.stun;tells.delete(a)
   const t=Math.atan2(p.y-a.y,p.x-a.x)+1.55
   for(let i=0;i<24;i++){
    const x=Math.round(a.x+4*Math.cos(t+i*.5)),y=Math.round(a.y+4*Math.sin(t+i*.5))
    if(!pass(w,x,y)||gap(p,{x,y})<3.5)continue
    Object.assign(a,{x,y,from:atHit,move:now(),stop:now()+.62})
    break
   }
   brainA.open=0;brainA.next=now()+.7;sound('swoosh');msg('赤翎鸢转向 · 当心下一扑！')
  }
  if(!beasts[k][1]&&k!=='guard'){
   const dx=Math.sign(a.x-by.x),dy=Math.sign(a.y-by.y)||1
   if(cell(w,a.x+dx,a.y+dy)&&pass(w,a.x+dx,a.y+dy)&&(!dx||!dy||pass(w,a.x+dx,a.y)&&pass(w,a.x,a.y+dy))){a.from=atHit;a.x+=dx;a.y+=dy;a.move=now();a.stop=now()+.3}
  }
 }
 function attack(a,id='hand',manual=false){
  if(d.dead||p.aboard||swing||chosen||ready>now())return false
  const weapon=weapons[id]&&usable(d,id)?id:'hand'
  const auto=!a
  if(auto){
   // An indiscriminate search can pull a player out of a lit camp.
   const radius=Math.max(weapons[weapon][1],3.4)
   const nearby=b=>!b.flee&&gap(here(b),p)<=radius&&(!eco.bright(p.x,p.y)||now()%DAY<152||eco.bright(b.x,b.y)||gap(here(b),p)<=weapons[weapon][1])
   const choices=nearActors().filter(b=>nearby(b)&&(b.kind==='guard'||hostile.includes(b.kind)||brain(b).foe===p&&brain(b).angry>now()))
   a=until>now()&&alive(lock)&&nearby(lock)?lock:choices.sort((a,b)=>gap(a,p)-gap(b,p))[0]
   if(!a&&manual)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const o=at(w,Math.round(p.x)+i,Math.round(p.y)+j)
    if((o?.t==='rack'||nest(o?.t))&&alive(o)&&(!a||gap(o,p)<gap(a,p)))a=o
   }
  }
  if(!alive(a)||gap(a,p)>11){if(manual)msg('附近没有敌人 · 点生物可指定目标');return false}
  const ammo=weapons[weapon][3]
  if(ammo&&(ammo==='mind'?p.mind<3:!d.inv[ammo])){msg('需要'+({mind:' 3 点精神',arrow:'羽箭',stone:'碎石'})[ammo]);return false}
  stop();d.started=true;chosen={a,id:weapon,auto,since:now()};route=[];stepAt=0;return true
 }
 function cancel(){
  chosen=null;route=[]
  if(swing&&!swing.hit)swing=null
 }
 function player(dt){
  if(swing){
   const s=swing,{a,id}=s,profile=weapons[id],pt={x:s.x,y:s.y}
   s.progress=clamp((now()-s.start)/profile[2],0,1)
   if(s.progress>=.24&&!s.foley){sound(profile[3]?'loose':'swoosh');s.foley=true}
   if(!s.hit&&s.progress>=.46){
    s.hit=true
    if((id==='hand'||usable(d,id))&&alive(a)){
     const [power,reach,,ammo]=profile
     if(ammo){
      if(ammo==='mind')p.mind=Math.max(0,p.mind-3)
      else if(!d.inv[ammo])return
      else take(d,ammo)
      shots.push({id,a,power,from:here(p),...pt,start:now(),duration:Math.max(.085,gap(p,pt)/15)})
      damage(id)
     }else{
      const pos=here(a)
      if(gap(pos,p)<=reach+.15&&gap(pos,pt)<1.1&&clear(p,pos)){
       if(id!=='hand'&&a.t!=='rack')damage(id)
       hit(a,power,p,true)
       const j=brain(a)
       if(id==='club'&&a.hp>0&&['webSpider','bat'].includes(a.kind)&&j.attack&&!j.attack.hit&&!(j.stun>now())){
        delete j.attack;delete a.warn;j.next=now()+.49;j.stun=now()+2
        a.wait=j.next;sound('snap');msg('打断了'+title(a)+'的攻击')
       }
       if(id==='thorn')for(const b of nearActors()){
        const q=here(b)
        if(a!==b&&hostile.includes(b.kind)&&gap(p,q)<2.34&&gap(pt,q)<1.62&&clear(p,q))hit(b,28,p)
       }
      }else mark(pt,0,'miss')
     }
    }
   }
   if(s.progress>=1)swing=null
   return
  }
  if(!chosen)return
  const {a,id}=chosen
  if(!alive(a)||gap(p,a)>12||now()-chosen.since>4||chosen.auto&&gap(here(a),p)>Math.max(weapons[id][1]+.5,3.8)||id!=='hand'&&!usable(d,id)){chosen=null;return}
  const pos=here(a),[,reach,dur,ammo]=weapons[id]
  if(gap(p,pos)>reach||!clear(p,pos,!!ammo)){
   if(!route.length||stepAt<now()){
    const u=Math.round(pos.x),v=Math.round(pos.y)
    route=pathTo(w,p,u,v,!pass(w,u,v))||[]
    if(chosen.auto&&route.length>6)route=[]
    stepAt=now()+.35
   }
   if(!route.length){chosen=null;msg('绕到能出手的位置');return}
   const [x,y]=route[0],dx=x-p.x,dy=y-p.y
   if(Math.hypot(dx,dy)<.05)route.shift()
   else walk(dx,dy,dt,true)
   return
  }
  const [dx,dy]=project(pos.x-p.x,pos.y-p.y)
  p.flip=dx<0;p.face=Math.abs(dx)>Math.abs(dy)*.8?1:dy<0?2:0
  ready=now()+dur
  swing={id,a,...pos,dx,dy,start:now(),progress:0}
  chosen=null;p.walking=false
 }
 function strike(a,j){
  const s=j.attack,k=a.kind,[,power,reach,wind,cool]=beasts[k]
  const time=now()-s.start
  if(time<wind)return
  const second=k==='arm'&&time>wind+.25
  if(!s.hit||second&&!s.second){
   if(s.hit)s.second=true
   s.hit=true;delete a.warn
   const v=s.victim,b=here(v),from=here(a)
   const inside=(v===p?!d.dead&&!p.aboard:alive(v))&&gap(s,b)<(k==='arm'||raid(k)?.92:1.04)&&
    (s.breach||gap(b,from)<=reach+.12&&(k!=='arm'||v!==p||cell(w,p.x,p.y)===4))
   if(k==='kite'||k==='frost'){
    s.second=true
    j.open=watch.impact(a,s,inside)
   }
   if(k==='badger'){
    s.second=true
    if(!inside){
     j.open=s.start+wind+cool;a.stun=j.open
     if(v===p)stats.sidestepRush=(stats.sidestepRush||0)+1
    }
   }
   if(k==='arm'){
    if(inside)s.connected=true
    if(s.second&&v===p&&!d.dead&&!s.connected){
     j.open=s.start+wind+cool
     stats.dodges=(stats.dodges||0)+1
    }
   }
   if(gap(a,p)<7)sound(k==='arm'?'lash':'pounce')
   if(inside){
    if(v===p){
     const amount=injure(s.breach?8:a.elder?26:power,title(a))
     if(k==='arm'&&amount)stats.lashes=(stats.lashes||0)+1
     if(amount)mark(b,amount,'hurt')
    }else hit(v,power,a)
   }else mark(s,0,'miss')
  }
  if(time>wind+cool){delete j.attack;tells.delete(a)}
 }
 function think(a,all){
  const j=brain(a),k=a.kind,[,power,reach,,,speed]=beasts[k]
  if(!power||a.leaving||a.flee&&a.kind!=='badger')return
  if(j.attack){strike(a,j);return}
  if(j.next>now())return
  j.next=now()+.09
  const pos=here(a),dist=gap(p,pos),arm=k==='arm'
  const provoked=j.angry>now()&&(j.foe===p||alive(j.foe))
  let victim=provoked?j.foe:null
  if(victim===p&&(p.aboard||p.inside))victim=null
  const canSee=hostile.includes(k)&&!p.inside&&!p.aboard&&(arm?cell(w,p.x,p.y)===4:!eco.bright(p.x,p.y))
  if(!victim&&canSee&&dist<(arm?reach:3.6))victim=p
  let closest=victim?gap(pos,here(victim)):(arm?reach:2.6)
  if(!provoked)for(const b of all){
   if(b!==a&&!b.leaving&&hostileTo(a,b)&&gap(pos,b)<closest){victim=b;closest=gap(pos,b)}
  }
  // Quiet at the wetland boundary until provoked. A distant projectile
  // wakes a submerged root at the shooter's original position.
  const breach=arm&&victim===p&&provoked&&(dist>reach||cell(w,p.x,p.y)!==4)&&dist<=6.8
  if(raid(k))victim=watch.think(a,j)
  if(!victim||arm&&victim===p&&!breach&&cell(w,p.x,p.y)!==4||a.home&&gap(a.home,victim)>7)return
  const b=here(victim),distance=gap(b,pos)
  if(breach||distance<=reach&&(k==='kite'||clear(pos,b,k==='bat'))){
   if(a.from){Object.assign(a,pos);delete a.from}
   a.warn=now();j.attack={start:now(),victim,breach,...b}
   if(arm||raid(k))tells.set(a,j.attack)
   a.wait=now()+beasts[k][3]+beasts[k][4]
   return
  }
  if(!speed||a.stop>now())return
  const tx=Math.round(b.x),ty=Math.round(b.y)
  let next
  if(k==='bat'||k==='kite')next=[b.x,b.y]
  else{
   const direct=pathTo(w,a,tx,ty,true)
   next=direct?.find(([x,y])=>Math.hypot(a.x-x,a.y-y)>.12)
   if(!next&&pass(w,tx,ty))next=[tx,ty]
  }
  if(next){
   a.from=pos;[a.x,a.y]=next
   a.move=now();a.stop=now()+gap(pos,a)/speed;a.wait=a.stop+.5
  }
 }
 function pose(a){
  const j=brain(a),s=j.attack,k=a.kind
  if(a.hp===0)return {phase:'dead',progress:clamp((now()-a.leaving)/.54,0,1),dx:0,dy:0}
  if(s){
   const t=now()-s.start,wind=beasts[k][3],tail=beasts[k][4],pt=here(a),[dx,dy]=project(s.x-pt.x,s.y-pt.y)
   let f=t-wind
   if(k==='arm'&&f>.125&&f<.25)return {dx,dy,phase:'wind',repeat:true,progress:.52+(f-.125)*3.84}
   if(k==='arm'&&f>=.25)f-=.25
   return {dx,dy,phase:f<0?'wind':f<.11?'hit':'recover',progress:clamp(f<0?t/wind:f<.11?f/.11:(f-.11)/(tail-.11-(k==='arm'?.25:0)),0,1)}
  }
  if(now()-j.hurt<.19)return {phase:'hurt',progress:(now()-j.hurt)/.19,dx:0,dy:0}
 }
 function tick(){
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i]
   if(now()-s.start<s.duration)continue
   shots.splice(i,1)
   if(alive(s.a)&&gap(here(s.a),s)<1.16&&clear(s.from,s,true)){
    hit(s.a,s.power,p)
    if(s.id==='ember'){
     eco.flare(s.x,s.y)
     stats.flares=(stats.flares||0)+1
    }
   }
   else mark(s,0,'miss')
  }
  while(marks.length&&now()-marks[0].start>.57)marks.shift()
  const all=nearActors()
  for(const a of tells.keys())if(!alive(a)||!crew&&!all.includes(a)){tells.delete(a);delete brain(a).attack;delete a.warn}
  for(const a of all){
   if(crew){
    // Only one session steers a creature each step. Keep the target locked
    // for the whole warning, including the second strike of a wetland arm.
    const j=brain(a),driver=crew.driver(a,j)
    if(driver!==p||crew.steered.has(a))continue
    crew.steered.add(a)
    if(j.attack?.victim?.look&&j.attack.victim!==p){delete j.attack;delete a.warn;tells.delete(a)}
   }
   think(a,all)
  }
 }
 function reset(){for(const [a,s] of tells)if(!crew||s.victim===p){delete brain(a).attack;delete a.warn;tells.delete(a)}cancel();swing=lock=null;shots.length=0;if(!crew)marks.length=0;ready=0}
 return {tells,attack,player,tick,cancel,pose,reset,shots,marks,get swing(){return swing},get target(){return chosen?.a},get chasing(){return !!chosen},engaged(a){const j=brains.get(a);return !!j&&(beasts[a.kind]?.[1]&&j.angry>now()||!!j.attack||j.stun>now())},alive}
}
