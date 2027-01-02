import {inLight} from './voyage.js'
import {sediment,radius} from './tide.js'
import {lampRadius} from './arsenal.js'
import {fireRadius} from './hearth.js'
import {residents,observers,closest} from './wilds.js'
// Ecology uses the game clock and integer cells, so sleep, pause, save and projection
// changes do not cause a separate world to appear under the camera.
import {at,cell,pass,put,key,xy,hash,clamp,treeTypes,dirs,R} from './world.js'
import {DAY,growthRate,climate} from './seasons.js'
export const roots={reedRoot:'芦苇根',daisy:'雏菊种',spore:'菌种',logBed:'菌木',berrySeed:'浆果苗'}
export const plantTips={reedRoot:'种在水边或湿地，留根再生',daisy:'向阳的草地开花，蜜蜂会来采蜜',spore:'接种在树桩或菌木上，菌丝喜阴湿',logBed:'用一块木材铺在林下，等待腐朽',berrySeed:'用两份浆果在林地或草甸育苗'}
export const habitatNotes=['水边能润湿近处的泥土','草间能找兔洞、蜂巢和帆角鹿盐石','林下出菇。找白色蛛网，白天可取丝','浆果丛里藏着潮羽鸥。找铆钉车换木材','留意蛙塘、潮汐码头和冒泡的泥地','鼹鼠翻出碎石，裂隙岩下藏着蝠洞','退潮会留下彩贝，能制鱼饵','可以开沟、铺地或堆放菌木','栈桥下的水仍可流通']
const drain=[0,1,.54,.86,.24,1.6,2.2,1.25,0],fertility=[0,62,84,74,48,14,19,32,0]
const orth=dirs.slice(0,4),inside=(x,y)=>Math.max(Math.abs(x),Math.abs(y))<R
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const near=(a,b,r)=>Math.abs(a.x-b.x)<=r&&Math.abs(a.y-b.y)<=r&&dist(a,b)<=r
export function freshNature(season=0){
 return {ice:season===3,regrow:{},cuts:{},holes:{},soil:{},visitors:[],shoals:{},lastFall:-1}
}
export function restoreNature(d){
 const e=d.w.eco
 if(!e)return freshNature(climate(d).season)
 e.regrow??={}
 for(const v of [e.regrow,e.cuts,e.holes,e.soil,e.shoals]){
  if(!v||typeof v!=='object'||Object.keys(v).some(k=>!Number.isInteger(+k)||+k<0||+k>=d.w.tiles.length))throw Error('bad land record')
 }
 if(!Array.isArray(e.visitors))throw Error('bad visitor record')
 return e
}
export function sourceLight(o,x,y,r,shade=o){
 if(o.burn?.lit)shade={}
 if(shade.off)return false
 const dx=x-o.x,dy=y-o.y
 return dx*dx+dy*dy<r*r&&(!shade.beam||dx*shade.beam[0]+dy*shade.beam[1]>=-.02)
}
export function nature(data,lights,event){
 const {w,p,log}=data,e=w.eco,{soil,cuts}=e
 function ground(k,t){
  if(w.tiles[k]===t)return
  w.tiles[k]=w.edits[k]=t
  const [x,y]=xy(+k);event('terrain',{x,y})
 }
 const pulse=(x,y,t)=>event('burst',{x,y,t})
 const patch=(x,y)=>soil[key(x,y)]??={wet:0,humus:0}
 function water(x,y){
  if(!inside(x,y))return false
  const g=cell(w,x,y),cut=cuts[key(x,y)]
  return !g||g===8&&(!cut||cut.water>0)
 }
 // A prism shines on the path without disturbing the reed bed.
 const moonlit=(x,y)=>lights.some(o=>o.prism&&o.t==='lamp'&&!o.burn&&sourceLight(o,x,y,radius(o)))
 let shielding=false
 function shield(value){shielding=!!value}
 const flares=e.flares??=[]
 function flare(x,y){
  if(flares.length>=12)flares.shift()
  flares.push({x,y,until:data.time+9})
 }
 function bright(x,y,portable=true,quiet=false){
  if(inLight(data,x,y))return true
  if(p.inside)portable=false
  if(portable&&data.group)for(const friend of data.group.others(p)){
   if(friend.spirit||friend.inside)continue
   const light=Math.max(lampRadius(friend)||0,friend.lantern?2.8:0,friend.torch>0?1.82:0)
   const radius=light&&friend.hand==='net'?.86:light
   if(radius>Math.hypot(friend.x-x,friend.y-y))return true
  }
  if(flares.some(s=>s.until>data.time&&Math.hypot(x-s.x,y-s.y)<2.65))return true
  // With a net raised, the player shades carried lights. The glow at
  // the player's feet still counts for survival, not insect attraction.
  if(portable&&shielding){
   if(!quiet&&(p.torch>0||lampRadius(p)||p.lantern)&&Math.hypot(x-p.x,y-p.y)<.86)return true
   portable=false
  }
  if(portable&&lampRadius(p)>Math.hypot(p.x-x,p.y-y))return true
  if(portable&&p.lantern&&Math.hypot(p.x-x,p.y-y)<2.8)return true
  if(portable&&p.torch>0&&Math.hypot(p.x-x,p.y-y)<1.82)return true
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const pot=at(w,Math.round(x)+i,Math.round(y)+j)
   if(pot?.t==='pot'&&pot.finish>data.time&&sourceLight(pot,x,y,41/28))return true
  }
  for(const o of lights)if(!(quiet&&o.prism&&!o.burn)&&sourceLight(o,x,y,o.t==='lamp'&&!o.burn?.lit?radius(o):fireRadius(o)))return true
  return false
 }
 function survey(x,y,sky){
  x=Math.round(x);y=Math.round(y)
  const k=key(x,y),g=cell(w,x,y),a=soil[k],wetland=g===4
  let shade=0,canopy=false,shore=0,light=bright(x,y),compost=a?.humus||0
  const heat=lights.some(o=>sourceLight(o,x,y,fireRadius(o)))
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const d=i*i+j*j
   if(d>5)continue
   const n=at(w,x+i,y+j)
   if(d>0&&d<=2)compost+=Math.round((soil[key(x+i,y+j)]?.humus||0)*.45)
   if(!n?.burn?.lit&&treeTypes.includes(n?.t)&&d<=(n.t==='oak'?4:2)){
    if(sky.season===3&&n.t!=='pine')shade+=.06
    else{shade+=n.t==='birch'?.35:d>2?.31:.57;canopy=true}
   }
   if(water(x+i,y+j)&&(!e.ice||e.holes[key(x+i,y+j)]))shore=Math.max(shore,d<=1?3:d<=2?2:1)
  }
  shade=Math.min(.83,shade)
  const base=wetland?51:g===2?25:g===1||g===3?17:9
  const moist=clamp(Math.round(Math.max(base+shade*16,a?.wet||0,at(w,x,y)?.moist||0,sky.wet?96:0,
    shore===3?98:shore===2?71:shore===1?(wetland?73:42):0)-(heat&&g>0?10:0)),0,100)
  const temp=Math.round((sky.cold?-6:sky.hot?36:sky.wet?17:21)+(heat?19:0)+(!sky.cold&&g>=5&&g<=6?5:0)-shade*(sky.hot?14:3))
  return {g,shore,light,shade,canopy,moist,temp,heat,compost,fertile:Math.min(100,fertility[g]+compost),wetland}
 }
 function cut(x,y){
  const k=key(x,y);delete e.regrow[k];delete soil[k];cuts[k]={water:0};ground(k,7)
 }
 function fill(x,y,t=7){
  const k=key(x,y);delete e.regrow[k];delete cuts[k];delete soil[k];delete e.holes[k];delete e.shoals[k];ground(k,t)
 }
 function digIce(x,y){
  if(e.ice&&!cell(w,x,y)){e.holes[key(x,y)]=data.time+39;pulse(x,y,'water')}
 }
 // A channel needs a path to a permanent source. Loops and rain pools never feed themselves.
 function flow(sky,n){
  const ks=Object.keys(cuts).map(Number)
  if(!ks.length)return
  const queue=[],depth=new Map(),wet=new Set(ks.filter(k=>cuts[k].water>0))
  for(const k of ks){
   const [x,y]=xy(k)
   if(orth.some(([i,j])=>water(x+i,y+j)&&!cuts[key(x+i,y+j)])){
    queue.push(k);depth.set(k,1)
   }
  }
  for(let i=0;i<queue.length;i++){
   const k=queue[i],[x,y]=xy(k)
   for(const [a,b] of orth){
    const j=key(x+a,y+b)
    if(cuts[j]&&!depth.has(j)){depth.set(j,depth.get(k)+1);queue.push(j)}
   }
  }
  for(const k of ks){
   const c=cuts[k],[x,y]=xy(k),d=depth.get(k)
   const fed=d===1||d&&orth.some(([a,b])=>{
    const j=key(x+a,y+b);return depth.get(j)===d-1&&wet.has(j)
   })
   c.linked=!!d
   if(!sky.cold){
    if(fed)c.water=42
    else if(sky.wet)c.water=Math.min(42,c.water+n*(sky.weather==='storm'?6:2))
    else c.water=Math.max(0,c.water-n*(sky.hot?2:1))
   }
   sediment(w,x,y,c,n,patch,pulse)
   if(w.tiles[k]!==8)ground(k,c.water>0?0:7)
   if(wet.has(k)!==(c.water>0)){
    if(c.water)pulse(x,y,'water')
    else delete e.shoals[k]
   }
  }
 }
 function seasons(sky){
  if(e.ice===sky.cold)return
  e.ice=sky.cold;e.holes={}
  if(!e.ice)rescue()
  event('terrain')
 }
 function rescue(){
   for(const a of [p,log.pet].filter(Boolean)){
    if(pass(w,a.x,a.y))continue
    let best=Infinity,target
    for(let i=-R+1;i<R;i++)for(let j=-R+1;j<R;j++){
     const d=(i-a.x)**2+(j-a.y)**2
     if(d<best&&cell(w,i,j)&&pass(w,i,j)){best=d;target={x:i,y:j}}
    }
    if(target){Object.assign(a,target);if(a===p)event('bank')}
   }
 }
 function cropsAt(o,sky){
  const s=survey(o.x,o.y,sky)
  const rate=growthRate(s.moist>=60?{...o,moist:60}:o,sky)
  return rate*(s.moist>=60&&moonlit(o.x,o.y)?1.45:1)*(1-s.shade*.56)*(.85+s.fertile/400)*(o.pollinated?1.22:1)*(o.grazed>data.time?.57:1)*(s.temp>2&&sky.cold?1.65:1)
 }
 function soilTick(sky,n){
  for(const k in soil){
   const a=soil[k],g=w.tiles[k]
   if(sky.wet)a.wet=94
   else a.wet=Math.max(0,a.wet-n*drain[g]*(sky.hot?2:sky.cold?.24:1))
   if(a.leaves){
    a.leaves-=n*(sky.cold?.1:g===3||a.wet>40?2:1)
    if(a.leaves<=0){delete a.leaves;a.humus=Math.min(50,a.humus+26)}
   }
   if(!a.wet&&!a.leaves&&!a.humus&&!a.tended)delete soil[k]
  }
 }
 const available=(x,y)=>inside(x,y)&&!at(w,x,y)&&![0,7,8].includes(cell(w,x,y))&&!cuts[key(x,y)]&&!near(p,{x,y},1.1)
 function disperse(o,type,sky,now){
  const r=Math.floor(hash(o.x,o.y,w.seed+now)*8)
  for(let index=0;index<8;index++){
   const [a,b]=dirs[(index+r)%8],x=o.x+a,y=o.y+b
   if(!available(x,y)||soil[key(x,y)]?.tended)continue
   const s=survey(x,y,sky)
   if(type==='reed'&&(s.g!==4||s.shore<2)||type==='flower'&&(s.g!==1||s.shade>.4)||type==='mush'&&(s.g!==2||s.moist<55||!s.canopy))continue
   if(type==='sapling'){
    if(![1,2,3].includes(s.g)||s.moist<25||s.shade>.7)continue
    const around=dirs.map(([u,v])=>at(w,x+u,y+v)?.t)
    if(around.some(t=>['bed','ripe','tent','lamp','fire','pot','bench'].includes(t)))continue
    if(around.filter(t=>t==='sapling'||treeTypes.includes(t)).length>=3)continue
    if(orth.some(([u,v])=>!pass(w,x+u,y+v)||cuts[key(x+u,y+v)]))continue
   }
   const a1=put(w,x,y,type,{born:now,wild:true})
   if(type==='sapling')Object.assign(a1,{tree:o.t,planted:now,ready:now+DAY*1.6})
   pulse(x,y,'plant');return true
  }
 }
 function flora(sky,n,now){
  const year=Math.floor(now/(12*DAY)),fall=sky.season===2&&e.lastFall!==year
  if(fall)e.lastFall=year
  for(const o of Object.values(w.nodes)){
   const {x,y,t}=o
   if(o.burn||o.charred)continue
   if(!w.seen[key(x,y)]&&o.born==null&&!o.planted&&!near(o,p,22)&&['pine','birch','maple','oak','mush','reed'].includes(t))continue
   if(treeTypes.includes(t)){
    // Self-seeded stands thin out over a year. Original and hand-planted trees persist.
    if(o.wild&&o.born!=null&&now-o.born>DAY*(9+hash(x,y,w.seed)*5)&&!o.hits){
     put(w,x,y,'stump',{tree:t,rot:30})
     if(near(o,p,10))data.falls.push({x,y,t,sign:hash(x,y,now)>.5?1:-1,start:data.time,natural:true})
     patch(x,y).leaves=60
     continue
    }
    if(fall&&t!=='pine'){
     const [a,b]=dirs[hash(x,y,w.seed)*8|0]
     if(inside(x+a,y+b)&&[1,2,3,4,7].includes(cell(w,x+a,y+b)))patch(x+a,y+b).leaves=75
    }
    if(now%60===0&&!sky.cold&&(!o.spread||o.spread<=now)&&
       hash(x,y,w.seed+now)<(o.wild?.006:o.planted!=null?.28:.009)&&now-(o.planted||0)>DAY*1.4){
     if(disperse(o,'sapling',sky,now))o.spread=now+DAY*4
    }
   }else if(t==='stump'){
    const s=survey(x,y,sky)
    o.rot=(o.rot||0)+n*(s.moist>=55?1:.16)*(sky.cold&&!s.heat?.1:1)
    if(o.rot>=30)patch(x,y).humus=25
    if(!o.spore&&!o.logBed&&o.rot>DAY*1.75){
     delete w.nodes[key(x,y)];patch(x,y).humus=42
     if(s.g===7)ground(key(x,y),2)
     pulse(x,y,'plant');continue
    }
    if(s.moist>=55&&s.canopy&&s.temp>1&&(o.spore||o.rot>45&&s.g===2)){
     o.mycelium=(o.mycelium||0)+n*(s.g===2?1.4:1)*(o.grazed>data.time?.45:1)
     if(o.mycelium>=24){o.t='fungus';o.mycelium=0;pulse(x,y,'plant')}
    }
   }else if(t==='shoot'){
    const s=survey(x,y,sky)
    const good=s.temp>1&&(o.kind==='reed'?s.moist>=55||s.wetland:s.moist>=16&&s.shade<.8)
    o.age+=good?n*(.6+s.fertile/100):0
    if(o.age>=(o.kind==='reed'?13:o.kind==='berry'?72:19)){
     o.t=o.kind;o.born=now;pulse(x,y,'plant')
    }
   }else if(t==='sapling'&&o.planted!=null){
    const s=survey(x,y,sky)
    o.ready+=n*(sky.cold&&!s.heat?.87:s.moist>=55?-.64:s.temp>36?.4:0)
   }else if(t==='reed'&&!o.wild&&now%32===0&&!sky.cold&&(!o.spread||o.spread<=now)){
    if(disperse(o,'reed',sky,now))o.spread=now+DAY
   }else if(t==='flower'&&o.fertilized&&!o.wild&&!sky.cold){
    if(disperse(o,'flower',sky,now))o.wild=true
   }else if(t==='mush'&&!o.wild&&now%80===0&&!sky.cold){
    if(disperse(o,'mush',sky,now))o.wild=true
   }
  }
  if(!sky.cold&&now%5===0)for(const k in soil){
   const a=soil[k],[x,y]=xy(+k)
   if(!a.tended||at(w,x,y)||w.tiles[k]!==4)continue
   if(survey(x,y,sky).shore>=2){
    a.root=(a.root||0)+5
    if(a.root>=15)put(w,x,y,'shoot',{kind:'reed',age:1})
   }
  }
 }
 function fishWater(x,y){
  const k=key(x,y)
  return inside(x,y)&&!cell(w,x,y)&&(!e.ice||e.holes[k])&&(!cuts[k]||cuts[k].linked)
 }
 function fish(x,y,sky){
  if(!fishWater(x,y)||bright(x,y,true,true)||e.shoals[key(x,y)]>data.time)return false
  return (data.time%DAY>=147||sky.wet)&&e.visitors.some(a=>a.kind==='flies'&&!a.leaving&&a.food&&near(a.food,{x,y},1.05)&&!bright(a.x,a.y,true,true))
 }
 function fauna(sky,now){
  const tw=now%DAY,night=tw>=121||sky.wet,visitors=e.visitors
  const people=observers(data),local=(o,r)=>people.some(q=>near(o,q,r))
  const all=Object.values(w.nodes).filter(o=>local(o,20)||o.born!=null&&!o.wild||o.t==='bed'||o.t==='bush')
  residents(data,all,sky,now,bright)
  const damp=all.filter(o=>o.t==='stump'&&o.rot>15||o.t==='bed'&&o.crop)
  const hosts=all.filter(o=>o.t==='reed'&&local(o,19)).sort((a,b)=>dist(a,closest(people,a.x,a.y))-dist(b,closest(people,b.x,b.y)))
  const point=o=>({x:o.x,y:o.y})
  function attract(kind,o,food,r){
   if(visitors.length>=72||visitors.some(a=>a.kind===kind&&!a.leaving&&near(a.home,o,r)))return
   visitors.push({kind,home:point(o),...point(o),food:food?point(food):null,since:now,wait:now+2})
  }
  if(night)for(const o of lights)if(o.t==='lamp'&&!o.prism&&!o.off&&local(o,20))attract('moth',o,null,1)
  if(!sky.cold){
   for(const o of hosts){
    const edge=dirs.map(([i,j])=>({x:o.x+i,y:o.y+j})).filter(a=>inside(a.x,a.y)&&!cell(w,a.x,a.y))
    if(!edge.length)continue
    const dark=edge.find(a=>!bright(a.x,a.y,true,true))
    if((night||moonlit(o.x,o.y))&&dark&&!bright(o.x,o.y,true,true)&&!(o.rest>now))attract('flies',o,dark,1.6)
    if((edge.length>=2||cell(w,o.x,o.y)===4)&&!visitors.some(a=>a.kind==='frog'&&!a.leaving&&near(a.home,o,3.5)))attract('frog',edge[0],o,o.born!=null?2.5:4.5)
    if(sky.season!==1&&tw<110&&sky.weather!=='storm'&&edge.length>=2&&
       hosts.some(b=>b!==o&&b.t==='reed'&&near(o,b,3.3))){
     const perch=edge.find(a=>fishWater(a.x,a.y)&&!near(a,p,1.6))
     if(perch&&!local(o,2.65))attract('egret',o,perch,7)
    }
   }
   if(now%13===0)for(const o of damp){
    const s=survey(o.x,o.y,sky)
    if(s.moist>64&&s.canopy&&local(o,20))attract('snail',o,null,2.1)
   }
  }
  for(let i=visitors.length-1;i>=0;i--){
   const a=visitors[i],h=a.home,t=at(w,h.x,h.y)
   if(a.leaving){if(now>=a.until)visitors.splice(i,1);continue}
   if(a.resident)continue
   if(!local(h,23)&&!local(a,20)){visitors.splice(i,1);continue}
   function depart(){a.from=point(a);a.leaving=now;a.until=now+3}
   function next(o,secs){a.from=point(a);Object.assign(a,point(o));a.move=now;a.stop=now+secs;a.wait=a.stop+1}
   if(a.kind==='moth'){
    if(!night||t?.t!=='lamp'||t.off)depart()
   }else if(a.kind==='flies'){
    if(!night&&!moonlit(h.x,h.y)||sky.cold||t?.t!=='reed'||!water(a.food.x,a.food.y)||bright(a.food.x,a.food.y,true,true)||bright(h.x,h.y,true,true))depart()
   }else if(a.kind==='frog'){
    if(sky.cold||at(w,a.food.x,a.food.y)?.t!=='reed'||!water(h.x,h.y)){depart();continue}
    if(a.dash>now||a.dash&&a.wait>now)continue
    const prey=visitors.find(b=>(b.kind==='snail'||b.kind==='moth')&&!b.leaving&&near(b,a.food,3.2))
    if(prey){
     next(prey,.7);prey.leaving=now;prey.until=now+1;a.meal=now
     const plant=at(w,prey.x,prey.y);if(plant)delete plant.grazed
    }else if(now>=a.wait&&!local(h,2.25)&&!local(a.food,2.25)){
     const goal=near(a,h,.1)?a.food:h
     const step=dist(a,goal)>1.6?dirs.map(([i,j])=>({x:a.x+i,y:a.y+j})).filter(b=>!local(b,2.25)&&(water(b.x,b.y)||pass(w,b.x,b.y))).sort((i,j)=>dist(i,goal)-dist(j,goal))[0]:goal
     if(step)next(step,.6)
     a.wait=now+4
    }
   }else if(a.kind==='snail'){
    if(!t||sky.cold||survey(h.x,h.y,sky).moist<55){depart();continue}
    if(now-a.since>=3)t.grazed=now+4
   }else if(a.kind==='egret'){
    if(t?.t!=='reed'||sky.season===1||sky.cold||tw>=110||sky.weather==='storm'||!fishWater(a.food.x,a.food.y)){depart();continue}
    if(now-a.since<4)continue
    if(!a.move)next(a.food,1)
    else if(now>=(a.meal||a.since)+16){
     const spot=orth.map(([i,j])=>({x:a.x+i,y:a.y+j})).find(b=>near(b,h,2.4)&&fishWater(b.x,b.y))
     if(spot)next(spot,1)
     a.meal=now;pulse(a.x,a.y,'water')
     if(!a.seeded)for(const [i,j] of dirs){
      const x=h.x+i,y=h.y+j
      if(available(x,y)&&cell(w,x,y)===1&&!soil[key(x,y)]?.tended&&survey(x,y,sky).shade<.65){
       put(w,x,y,'shoot',{kind:'flower',age:0,wild:true});a.seeded=true;break
      }
     }
    }
   }
  }
 }
 function update(sky,n){
  const now=Math.floor(data.time)
  seasons(sky)
  for(const k in e.holes)if(e.holes[k]<=now)delete e.holes[k]
  for(const k in e.shoals)if(e.shoals[k]<=now)delete e.shoals[k]
  for(const k in e.regrow){
   const a=e.regrow[k]
   if(w.nodes[k]||cuts[k]||w.tiles[k]!==a.g)delete e.regrow[k]
   else if(now>=a.when&&key(p.x,p.y)!==+k){put(w,a.x,a.y,a.t);delete e.regrow[k]}
  }
  while(flares.length&&flares[0].until<=data.time)flares.shift()
  flow(sky,n);soilTick(sky,n);flora(sky,n,now)
  if(now%2===0)fauna(sky,now)
 }
 return {wake:sky=>fauna(sky,Math.floor(data.time)),shield,moonlit,flare,flares,rescue,cut,fill,patch,survey,bright,water,update,fish,digIce,fishWater,cropsAt}
}
