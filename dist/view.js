import {roomScene} from './interior.js'
import {footprint} from './homestead.js'
import {till,waterRing,plumbing,machineMotion} from './farm-art.js'
import {supplied,sprinklerRange,farmNames} from './farm.js'
import {localAnimal,interpolate,housing,homeTips,durability} from './wilds.js'
import {ruin} from './relief.js'
import {drawSieve,hasPan,radius,starGlow} from './tide.js'
import {combatArt,hpBar,bogSignals} from './strike-art.js'
import {weapons,lampRadius} from './arsenal.js'
import {packet} from './ship-art.js'
import {springArt} from './surge.js'
import {solstice} from './solstice-art.js'
import {beacon} from './beacon-art.js'
import {towerAt} from './voyage.js'
const giant=k=>k==='kite'||k==='frost'
import {badger} from './badger-art.js'
import {drawResident} from './resident-art.js'
import {makeExposure,exposure,screenRim} from './exposure.js'
import {wildlife,signs,colony,iris} from './living.js'
import {paint,surface} from './pixels.js'
import {mineral,machine,flockArt,spiritArt} from './frontier-art.js'
import {fireLevel,fireRadius,onFire,quickFuel,structures,isHearth,range as reach} from './hearth.js'
import {smoke,burningPlant} from './flames.js'
import {terrain,shadow,castTree,tileMark as diamond} from './terrain.js'
import {hero,frostWind,rabbit} from './actors.js'
import {sprite} from './objects.js'
import {project,unproject,hash,key,at,pass,clamp,treeTypes,R,iso,TILE} from './world.js'
import {DUSK,NIGHT,DAY} from './game.js'
import {feedback,drawDrop,bounce,drawTreeFall,fallPose,farm,kettle,atmosphere} from './effects.js'
import {afloat} from './lake.js'
import {skiff} from './inlet.js'
import {placeable,hammerable} from './gear.js'
import {lure,fishIcon} from './harbor.js'
import {birds,groundLife,daylight} from './meadow.js'
import {treeSeeds} from './seasons.js'
// Give notable trees stable forms in both the standing and falling passes.
const variety=(x,y,t,seed)=>t==='maple'&&y===1&&x===4?0:t==='maple'&&y===3&&x===5?9:
 t==='oak'&&x===-2&&y===-1?4:t==='oak'&&x===3&&y===-1?3:
 Math.floor(hash(x,y,seed)*(treeTypes.includes(t)?10:3))
let cachedBeacon
function beaconSprite(stage,t,night){
 const step=Math.floor(t*12)
 if(cachedBeacon?.step===step&&cachedBeacon.stage===stage&&cachedBeacon.night===night)return cachedBeacon
 const c=surface(54,76),cx=27,cy=65
 beacon(paint(c),cx,cy,stage,t,night)
 const alpha=c.getImageData(0,0,54,76).data
 return cachedBeacon={stage,step,night,img:c.canvas,cx,cy,opaque:(x,y)=>Math.abs(x)<23&&y>=-cy&&y<10&&alpha[4*((Math.floor(y)+cy)*54+Math.floor(x)+cx)+3]>80}
}
const yardPlants=new Set(['grass','reed','rock','bush','berry','flower','stump','mush'])
const smallTargets=new Set([...Object.keys(homeTips),'stone','twig','flower','mush','berry','grass','reed','stump','ripe','shoot','fungus'])
const edgeSamples=[[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2],[-2,2],[2,2]]

// Sample the exact pixels displayed, including the brief displacement on impact.
// A small exposed object gets a narrow margin at foliage edges. Trunks and
// completely covered objects keep their normal front-to-back order.
export function pickSprite(items,u,v){
 function visibleAt(a,b){
  for(let i=items.length-1;i>=0;i--){
   const it=items[i]
   if(!it.art||it.fade)continue
   const x=a-it.x,y=b-it.y
   if(it.obj?.t!=='lodge'&&(Math.abs(x)>48||y>13||y< -105))continue
   const shift=y<it.split?it.shift:0
   if(it.art.opaque(x-shift,y))return it
  }
 }
 const front=visibleAt(u,v)
 if(!front?.big||front.y-v<15)return front?.obj
 for(const [dx,dy] of edgeSamples){
  const other=visibleAt(u+dx,v+dy)
  if(other&&smallTargets.has(other.obj.t))return other.obj
 }
 return front.obj
}
// Probe the live sprite silhouette. A nearby drop behind a transparent gap
// leaves the tree untouched. Use the actual bounce height, not the final tile.
export function coversHarvest(it,points){
 const {x,y,art,shift,split}=it
 for(const p of points){
  if(y<p.base||Math.abs(x-p.x)>41||y-p.y>101)continue
  const dy=p.y-y,dx=p.x-x-(dy<split?shift:0)
  if(art.opaque(dx,dy)||art.opaque(dx-3,dy)||art.opaque(dx+3,dy))return true
 }
 return false
}
// A circle on a 2:1 diamond grid is an ellipse on screen.
function projectLight(c,x,y){
 c.save();c.translate(x,y);c.scale(Math.SQRT2*24/TILE,Math.SQRT2*12/TILE);c.translate(-x,-y)
}
export function createView(canvas,sim,overlay){
 const rim=overlay&&screenRim(overlay)
 const c=canvas.getContext('2d',{alpha:false}),g=paint(c),land=terrain(),veil=surface(2,2),{w,p}=sim.data
 let t=0,offset=[0,0],cam=project(p.x,p.y),items=[],animals=[],pointer,mode='hand',reduce=false
 const home=roomScene(c,drawYard)
 let preview=[],insects=[],rangeCheck,site,move
 let W=0,H=0,caught=null
 const fx=feedback(g,sim),effects=makeExposure()
 let speech={},state=exposure(p)
 function recenter(){cam=project(p.x,p.y);items=[];land.reset();fx.reset()}
 function burst(o){fx.burst(o)}
 // Round the moving character relative to the camera once. Rounding both
 // independently made the body hop one pixel backwards at constant speed.
 const subpixel=[0,0]
 const screen=(x,y,inside)=>{
  if(p.inside)return home.screen(inside||p.inside)
  const [a,b]=project(x,y)
  if(x===p.x&&y===p.y)return [offset[0]+Math.round(a+subpixel[0]),offset[1]+Math.round(b+subpixel[1])]
  return [offset[0]+Math.round(a),offset[1]+Math.round(b)]
 }
 function resize(width,height,zoom){
  const base=Math.max(1,Math.round(Math.min(Math.max(width,height)/400,Math.min(width,height)/240)))
  rim?.resize(width,height)
  const factor=clamp((width<550&&height>470?width/302:height<510?height/238:base)*zoom,Math.max(1,width/950,height/700),8)
  // Opposite wheel steps can leave a tiny rounding error at integer sizes.
  const nextW=Math.ceil(width/factor-1e-8),nextH=Math.ceil(height/factor-1e-8)
  if(W===nextW&&H===nextH){c.imageSmoothingEnabled=false;return}
  if(pointer&&W&&H)pointer=[pointer[0]*nextW/W,pointer[1]*nextH/H]
  W=canvas.width=nextW;H=canvas.height=nextH;c.imageSmoothingEnabled=false
  veil.canvas.width=W;veil.canvas.height=H
 }
 // Cover both icons and the count in the fan, even at minimum zoom.
 function hitDrop(a,u,v){
  if(!a.d)return false
  const dx=u-a.x,dy=v-a.y+a.height
  return a.pile?.length>1?Math.abs(dx)<=12&&dy>=-18&&dy<=3:Math.hypot(dx,dy+5)<10
 }
 function pick(u,v,tool=mode){
  if(p.inside)return home.hit(u,v,tool==='floor'||move||false)
  if(tool==='lodge'){
   const [x,y]=unproject(u-offset[0],v-offset[1]).map(Math.round)
   return {x,y}
  }
  if(tool==='dropSite'){
   const item=items.find(a=>a.d?.manual&&hitDrop(a,u,v))
   if(item)return {x:item.d.x,y:item.d.y}
   tool='tile'
  }
  if(tool==='can'){
   const vent=items.find(i=>i.animal?.kind==='arm'&&!i.animal.leaving&&Math.abs(i.x-u)<17&&v>=i.y-23&&v<=i.y+2)
   if(vent)return at(w,vent.animal.home.x,vent.animal.home.y)
  }
  if(weapons[tool]&&sim.combat){
   for(const a of w.eco.swarm||[]){
    if(a.start>sim.data.time)continue
    const [x,y]=screen(a.x,a.y)
    if(Math.hypot(u-x-Math.cos(a.seed+t*7)*9,v-y+16-Math.sin(t*9+a.seed)*6)<9)return {x:a.x,y:a.y,t:'guard',foe:a}
   }
   for(let i=items.length-1;i>=0;i--){
    const it=items[i],a=it.animal||it.rabbit?.source
    if(!a||!sim.combat.alive(a))continue
    if(tool==='hand'&&['pig','hare','fin'].includes(a.kind))continue
    const dy=it.y-v,bat=a.kind==='bat',big=giant(a.kind)||a.kind==='yak'||a.kind==='badger'
    if(Math.abs(it.x-u)<(giant(a.kind)?23:big?16:11)&&dy>=(bat?10:-3)&&dy<(giant(a.kind)?48:bat||big?31:a.kind==='rabbit'?15:23))return {x:a.x,y:a.y,t:a.kind,foe:a}
   }
  }
  if(tool==='hand'){
   const boat=items.find(i=>i.packet&&Math.abs(i.x-u)<18&&v>=i.y-36&&v<=i.y+2)
   if(boat)return {...boat.packet,t:'接船卸货',packet:true}
  }
  if(tool==='net'||tool==='study'){
   let hit,r=tool==='net'?15:9
   for(const o of insects){
    const d=Math.hypot(o.x-u,o.y-v)
    if(!o.bug.leaving&&d<r){r=d;hit=o}
   }
   if(hit)return {...hit.bug.home,bug:hit.bug,t:hit.bug.kind}
  }
  if(tool==='razor'){
   for(const a of w.eco.herds)if(a.shed){
    const [x,y]=screen(a.shed.x,a.shed.y)
    if(Math.abs(u-x)<8&&Math.abs(v-y)<6)return {...a.shed,yak:a,t:'yak'}
   }
  }
  if(['study','hand','fruit','shell','mush','razor'].includes(tool)){
   const it=items.find(it=>it.animal&&!it.animal.leaving&&Math.abs(it.x-u)<(['yak','badger','frost','kite'].includes(it.animal.kind)?16:9)&&Math.abs(it.y-(it.animal.kind==='bat'?20:9)-v)<10)
   if(it){
    if(it.animal.kind==='badger'||giant(it.animal.kind))return {...it.animal,foe:it.animal,t:it.animal.kind}
    if(it.animal.kind==='yak')return {...it.animal,yak:it.animal,t:'yak'}
    const o=at(w,it.animal.home.x,it.animal.home.y)
    if(o&&(tool==='study'||tool==='hand'||housing.includes(o.t)))return o
   }
  }
  if(tool==='study'||tool==='spore'){
   const [i,j]=unproject(u-offset[0],v-offset[1]).map(Math.round)
   const base=at(w,i,j),o=pickSprite(items,u,v)
   if(base&&(!o||treeTypes.includes(o.t)&&o!==base||tool==='spore'&&base.t==='stump'))return base
   if(o)return o
  }
  if(tool!=='tile'&&tool!=='channel'&&tool!=='aimLight'){
   const drop=items.find(a=>hitDrop(a,u,v))
   if(drop)return {x:drop.d.x,y:drop.d.y,t:drop.d.id,drop:drop.d,pileCount:drop.pile?.length}
   if(['can','ice','manure','hand'].includes(tool)){
    const fire=items.find(a=>a.obj?.burn&&Math.abs(u-a.x)<=9&&v>=a.y-27&&v<=a.y+4)
    if(fire)return fire.obj
   }
   if(tool==='can'||quickFuel(tool)&&!treeSeeds[tool]){
    const hit=pickSprite(items,u,v)
    if(hit&&(tool==='can'?hit.burn:isHearth(hit.t)||hit.t==='sprinkler'))return hit
   }
   if(placeable.includes(tool)||tool.startsWith('sod')||treeSeeds[tool]||['hoe','shovel','boat','rod','cube','can','daisy','butterfly','logBed','reedRoot','berrySeed'].includes(tool)){
    const [x,y]=unproject(u-offset[0],v-offset[1]).map(Math.round)
    const node=at(w,x,y)
    if(!node&&['shovel','can'].includes(tool)){
     const front=pickSprite(items,u,v)
     if(front&&['bed','apiary','stump','bush','sapling','shoot','fungus'].includes(front.t))return front
    }
    return node||{x,y}
   }
   if(tool==='stone'||tool==='hand'){
    const [x,y]=unproject(u-offset[0],v-offset[1]).map(Math.round)
    if(w.eco.cuts[key(x,y)]&&(tool==='stone'||hasPan(w.eco.cuts[key(x,y)])))return {x,y}
   }
   const picked=pickSprite(items,u,v)
   const bunny=items.find(it=>it.rabbit&&Math.abs(it.x-u)<11&&v<=it.y+3&&v>it.y-18)
   if(picked&&!(bunny&&['fruit','veg'].includes(tool)&&!sim.data.log.pet)&&(bunny?.rabbit.friend||smallTargets.has(picked.t)||!bunny))return picked
   if(bunny&&!items.some(it=>it.big&&it.y>bunny.y&&!it.fade&&it.art?.opaque(u-it.x,v-it.y)))
    return {x:bunny.rabbit.x,y:bunny.rabbit.y,rabbit:bunny.rabbit,t:'rabbit'}
   if(picked)return picked
   const treat=mode==='fruit'&&!sim.data.log.pet&&sim.data.inv.fruit&&items.find(it=>it.rabbit&&!it.rabbit.running&&Math.abs(it.x-u)<7&&Math.abs(it.y-v-35)<8&&Math.hypot(p.x-it.rabbit.x,p.y-it.rabbit.y)<4)
   if(treat)return {...treat.rabbit,rabbit:treat.rabbit,t:'rabbit'}
  }
  let [x,y]=unproject(u-offset[0],v-offset[1]);x=Math.round(x);y=Math.round(y)
  return (tool!=='tile'&&tool!=='channel'&&at(w,x,y))||{x,y}
 }
 // Frame the open house with its own landscape. The exterior camera follows
 // the room, never the occupant. Only scenery belongs behind the cutaway:
 // hazards, action prompts and collectible hit targets stay outdoors.
 function drawYard(o,m){
  const {cx,cy,l,h}=m,sky=sim.sky,season=sky.season
  if(!iso&&cx-m.width/2<=0&&cx+m.width/2>=W&&cy-m.height/2-44<=0&&cy+m.height/2>=H)return
  const [ax,ay]=project(o.x,o.y)
  const dx=cx-ax,dy=cy-ay
  land.draw(c,w,dx,dy,t,season)
  const radius=iso?Math.ceil(W/48+H/24)+8:Math.ceil(Math.max(W,H)/(TILE*2))+5
  const props=[]
  const covered=(x,y)=>{
   const [a,b]=m.pick(x,y)
   return Math.abs(a)<=l&&b>=-h&&b<=0
  }
  for(let j=Math.max(-R,o.y-radius);j<=Math.min(R,o.y+radius);j++)
  for(let i=Math.max(-R,o.x-radius);i<=Math.min(R,o.x+radius);i++){
   const [u,v]=project(i-o.x,j-o.y),x=cx+u,y=cy+v
   if(x< -100||x>W+50||y< -55||y>H+110)continue
   if(covered(x,y))continue
   const type=at(w,i,j)?.t,big=treeTypes.includes(type)
   if(x>=-23&&x<=W+23&&y>=-12&&y<=H+24)groundLife(g,w,i,j,x,y,t,sky)
   if(!big&&!yardPlants.has(type))continue
   const art=sprite(type,variety(i,j,type,w.seed),season)
   // A tree rooted just below the foundation would show only a cut stump.
   if(big&&(covered(x,y-48)||covered(x,y-75)))continue
   if(big)castTree(c,x,y,art,sky.wet||sky.snow?.12:.26)
   shadow(g,x,y,type)
   props.push({x,y,art})
  }
  if(iso)props.sort((a,b)=>a.y-b.y)
  for(const {x,y,art} of props)c.drawImage(art.img,x-art.cx,y-art.cy)
  atmosphere(g,W,H,sky,t,reduce,[dx,dy],sim.data.time)
  const tm=sim.timeOfDay(),dusk=clamp((tm-DUSK+10)/24,0,1),night=clamp((tm-NIGHT+15)/15,0,1)*clamp((DAY-tm)/9,0,1)
  // Keep outdoor silhouettes legible but quieter than the playable floor.
  g.box(0,0,W,H,sky.season===3?'#10203792':'#10203774')
  if(dusk){
   c.globalAlpha=dusk*(1-night)*.32
   g.box(0,0,W,H,'#a94a36')
   c.globalAlpha=night*.78
   g.box(0,0,W,H,'#081125')
   c.globalAlpha=1
  }
 }
 function drawWorld(dt){
  const sky=sim.sky,season=sky.season
  const shadeAlpha=sim.dark()?.075:sky.wet||sky.snow?.145:sky.weather==='cloud'?.225:.295
  const recoil=(k,big)=>{
   const elapsed=fx.since(k)
   return elapsed<.29?Math.round(Math.sin(elapsed*38)*(big?4:2)*(1-elapsed/.29)):0
  }
  const lightship=towerAt(sim.data),stage=sim.data.log.lightship?.stage
  const flows=[],objects=[],lights=[],range=iso?Math.ceil(W/48+H/24)+6:Math.ceil(Math.max(W,H)/(TILE*2))+6
  let focus=pointer&&pick(...pointer)
  for(let j=Math.floor(p.y-range);j<=p.y+range;j++)for(let i=Math.floor(p.x-range);i<=p.x+range;i++){
   if(i < -R||i>R||j < -R||j>R)continue
   const [x,y]=screen(i,j)
   if(x<-180||y<-180||x>W+180||y>H+180)continue
   if(x>=-30&&x<=W+30&&y>=-16&&y<=H+25){groundLife(g,w,i,j,x,y,t,sky);signs(g,w,i,j,x,y,sky,t)}
   const cPan=w.eco.cuts[key(i,j)]
   if(hasPan(cPan))drawSieve(g,x,y,cPan,t,reduce)
   const o=at(w,i,j);if(!o||o.t==='masonry'||o.t==='stoop')continue
   if(o.t==='lodge'){
    if(x< -82||x>W+82||y< -30||y>H+120)continue
    objects.push({x,y,obj:o,k:key(i,j),v:(o.style||0)+(o.level===2?3:0)+(sim.timeOfDay()>=DUSK?6:0)})
    g.ellipse(x+(iso?12:0),y-(iso?7:4),iso?58:45,iso?18:13,'#2d1c3652')
    if(sim.timeOfDay()>=DUSK)lights.push([x,y-12,71,null,true])
    continue
   }
   let k=key(i,j),v=variety(i,j,o.t,w.seed),big=treeTypes.includes(o.t)
   if((o.t==='pipe'||o.t==='pump')&&o.flow&&!o.burn)flows.push([x,y])
   if(isHearth(o.t)&&o.fuel>0||onFire(o))lights.push([x,y-4,Math.round(fireRadius(o)*TILE),null,true])
   if(lightship&&lightship.x===o.x&&lightship.y===o.y&&stage>=2)lights.push([x,y,(stage===4?8:5)*TILE,null,true,true,'beacon'])
   if(o.t==='pot'&&o.finish>sim.data.time)lights.push([x,y,41,null,true])
   if(o.t==='lamp'&&!o.off&&!onFire(o))lights.push([x,y,Math.round(radius(o)*TILE),o.beam,true,o.prism])
   if(big&&x>=-104&&x<=W+50&&y>=-54&&y<=H+12)
    castTree(c,x,y,sprite(o.t,v,season),shadeAlpha,0,recoil(k,true))
   if(x<-52||y<-17||x>W+52||y>H+(o.burn?145:108))continue
   // Keep the bed under the boots when the player crosses its centre.
   const underfoot=['bed','ripe','burrow','moleHole','mudVent','pond','cave','shellBed'].includes(o.t)&&key(p.x,p.y)===k
   if(o.t==='bed'||o.t==='ripe')till(g,w,x,y,o)
   else if(o.mask)plumbing(g,o,x,y,reduce?0:t)
   else shadow(g,x,y,o.t)
   objects.push({x,y,obj:o,v,big,k,underfoot})
  }
  if(rangeCheck&&(rangeCheck.until<=t||at(w,rangeCheck.o.x,rangeCheck.o.y)!==rangeCheck.o))rangeCheck=null
  const tower=rangeCheck?.o||(mode==='sprinkler'&&pointer?pick(...pointer,'tile'):focus?.t==='sprinkler'&&!focus.drop?focus:sim.target?.mode==='sprinkler'?sim.target:null)
  if(tower)for(let i=-reach;i<=reach;i++)for(let j=-reach;j<=reach;j++){
   if(Math.hypot(i,j)>reach)continue
   const [u,v]=screen(tower.x+i,tower.y+j)
   diamond(c,u,v,rangeCheck?'#12addf58':'#78edff4d',true)
   if(rangeCheck)diamond(c,u,v,Math.hypot(i,j)>reach-1?'#ccffffde':'#75dffe76')
  }
  const probe=sim.target||focus
  const watering=sprinklerRange[mode]||sprinklerRange[probe?.t]
  const radiusTiles=watering||((mode==='reaper'||probe?.t==='reaper')?2:0)
  if(probe&&radiusTiles)for(let i=-radiusTiles;i<=radiusTiles;i++)for(let j=-radiusTiles;j<=radiusTiles;j++){
   const [x,y]=screen(probe.x+i,probe.y+j)
   const tile=at(w,probe.x+i,probe.y+j)?.t
   if(watering&&(tile==='bed'||tile==='ripe'))waterRing(g,x,y,true)
   else diamond(c,x,y,tile==='bed'?'#79fff4a0':'#5dd8ff55',true)
  }
  if(['hoe','can','pipe','seed'].includes(mode)||mode.endsWith('Seed')){
   let left=mode==='can'?p.water:mode==='hoe'?Infinity:sim.data.inv[mode]
   for(const a of preview.length?preview:sim.furrow){
    const [x,y]=screen(a.x,a.y)
    const ok=!sim.check(a.x,a.y,mode)&&(mode!=='can'||at(w,a.x,a.y)?.t==='bed')&&left-->0
    if(mode==='can')waterRing(g,x,y,ok)
    else diamond(c,x,y,ok?'#87fff6b0':'#f36c6670',true)
   }
  }
  if(treeSeeds[mode]){
   let left=sim.data.inv[mode]||0
   if(!preview.length&&sim.target?.mode===mode&&!sim.job?.hit)left--
   for(const a of preview.length?preview:sim.furrow){
    const [x,y]=screen(a.x,a.y),ok=left>0&&!at(w,a.x,a.y)&&!sim.check(a.x,a.y,mode)
    diamond(c,x,y,ok?'#8cfa85b0':'#f0465588',true)
    if(ok){
     const art=sprite('sapling')
     left--;c.globalAlpha=.69;c.drawImage(art.img,x-art.cx,y-art.cy);c.globalAlpha=1
    }
   }
  }
  if(mode==='shovel')for(const a of preview.length?preview:sim.furrow){
   const [x,y]=screen(a.x,a.y)
   const ok=!w.tiles[key(a.x,a.y)]||w.eco.cuts[key(a.x,a.y)]||!sim.check(a.x,a.y,'channel')
   diamond(c,x,y,ok?'#51f9ffff':'#f04655aa',true)
  }
  const laying=placeable.includes(mode)||mode.startsWith('sod')||treeSeeds[mode]||['hoe','shovel','cube','can','boat','daisy','butterfly','reedRoot','logBed','berrySeed','spore'].includes(mode)
  // The drops above thirsty plants already identify watering targets.
  if(laying&&!p.aboard&&mode!=='can'&&mode!=='lodge'){
   for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
    let i=Math.round(p.x)+a,j=Math.round(p.y)+b,[x,y]=screen(i,j)
    if(!(treeSeeds[mode]&&at(w,i,j))&&!sim.check(i,j,mode))diamond(c,x,y,'#fffad370')
   }
  }
  let aim=sim.target||(mode==='lodge'&&site)||focus
  if(aim?.bob||aim?.rabbit||aim?.drop)aim=null
  if(aim&&(laying||sim.target||mode==='hand'||mode==='torch'&&aim.t)){
   const [x,y]=screen(aim.x,aim.y)
   const no=sim.target?false:p.aboard?!(afloat(w,aim.x,aim.y)||pass(w,aim.x,aim.y)):sim.check(aim.x,aim.y,mode)
   if(mode==='lodge'){
    for(const [i,j] of footprint){
     const [a,b]=screen(aim.x+i,aim.y+j)
     diamond(c,a,b,no?'#ff4d50a0':j===1?'#ffca4bb9':'#61ffb199',true)
     diamond(c,a,b,no?'#fe9790':j===1?'#ffd576':'#f9ffe4')
    }
   }else if(mode==='can'){
    if(!preview.length)waterRing(g,x,y,!no)
   }else if(mode!=='hand'||!aim.t||sim.target){
    diamond(c,x,y,no?'#ff453650':'#fff7b83a',true);diamond(c,x,y,no?'#ff7451':'#fff8bf')
   }
   if(!no&&mode!=='lodge'&&!p.aboard&&!at(w,aim.x,aim.y)&&(placeable.includes(mode)&&mode!=='bridge'||treeSeeds[mode])){
    let art=sprite(treeSeeds[mode]?'sapling':mode);c.globalAlpha=.6;c.drawImage(art.img,x-art.cx,y-art.cy);c.globalAlpha=1
   }
  }
  const visibleHarvest=[],warnings=[]
  for(const {obj:o,x,y} of objects){
   if(o.burn||o.charred||homeTips[o.t]&&Math.hypot(o.x-p.x,o.y-p.y)<4.5)
    visibleHarvest.push({x,y:y-8,base:y+1})
   if(o.burn&&!o.burn.lit)warnings.push({x,y})
  }
  for(const f of sim.data.falls){
   const [x,y]=screen(f.x,f.y)
   const angle=fallPose(f,sim.data.time),variant=variety(f.x,f.y,f.t,w.seed)
   if(Math.hypot(p.x-f.x,p.y-f.y)<4.5){
    for(const h of [9,24,42,58,70])visibleHarvest.push({x:x+Math.sin(angle)*h,y:y-5-Math.cos(angle)*h,base:y+.1})
   }
   castTree(c,x,y,sprite(f.t,variant,season),shadeAlpha,angle)
   objects.push({x,y:y+.1,f,v:variant})
  }
  const stacks=new Map()
  for(const d of sim.data.loot){
   const age=sim.data.time-d.start+(p.spirit&&d.grave&&d.grave===p.spirit.grave?p.spirit.age-.38:0)
   if(age<0)continue
   const [height,r]=bounce(age-d.slot*.036)
   let [x,y]=screen(d.ox+(d.x-d.ox)*r,d.oy+(d.y-d.oy)*r)
   if(x<-20||y<-16||x>W+20||y>H+40)continue
   const it={x,y,d,age,height:Math.round(height)}
   if(d.manual&&r===1){
    const k=key(d.x,d.y),same=stacks.get(k)
    if(same){same.pile.push(d);continue}
    it.pile=[d];stacks.set(k,it)
    // A small screen offset keeps the top of a pile clickable underfoot.
    if(k===key(p.x,p.y)&&!p.spirit){it.x=x+=12;it.y=y+=5}
   }
   g.ellipse(x,y+1,5,2,'#14253966')
   objects.push(it)
   if(Math.hypot(p.x-d.x,p.y-d.y)<4.5){
    visibleHarvest.push({x,y:y-height-4,base:y})
    if(age<1.4){
     const [a,b]=screen(d.x,d.y)
     visibleHarvest.push({x:a,y:b-4,base:b})
    }
   }
  }
  const [px,py]=screen(p.x,p.y)
  let grip,cover
  const toolPath=[]
  for(let dx of [-7,0,7])visibleHarvest.push({x:px+dx,y:py-23,base:py+1})
  for(const peer of sim.data.friends||[]){
   if(peer.p.inside)continue
   const a=peer.p,[sx,y]=screen(a.x,a.y),x=sx+(peer.shift||0)
   if(x< -90||x>W+90||y< -90||y>H+90)continue
   objects.push({x,y,peer})
   if(a.spirit)continue
   shadow(g,x,y,'hero');visibleHarvest.push({x,y:y-23,base:y+1})
   const r=Math.max(lampRadius(a),a.lantern?2.8:0,a.torch>0?1.82:0)
   if(r)lights.push([x,y-4,Math.round((a.hand==='net'?.86:r)*TILE),null,true,a.worn?.head?.id==='hood',true])
  }
  if(!p.spirit){shadow(g,px,py,'hero');objects.push({x:px,y:py,player:true})}
  // Co-located sources share one light pool so the player remains legible.
  const carried=Math.max(lampRadius(p),p.lantern?2.8:0,p.torch>0?1.82:0)
  if(carried)lights.push([px,py-4,Math.round((mode==='net'?.86:carried)*TILE),null,true,p.worn?.head?.id==='hood',true])
  const pet=sim.data.log.pet
  if(pet){
   const [x,y]=screen(pet.x,pet.y)
   shadow(g,x,y,'rabbit');objects.push({x,y,rabbit:pet});visibleHarvest.push({x,y:y-8,base:y+1})
  }
  animals=[]
  for(const b of sim.watch?.r.bait||[]){
   const [x,y]=screen(b.x,b.y)
   g.ellipse(x,y,9,3,'#30213988')
   g.box(x-6,y-5,13,6,'#392232')
   g.box(x-5,y-4,11,4,'#b16b39')
   for(const i of [-4,0,4]){
    const j=y-6+(i?1:-1)
    g.box(x+i-2,j-2,5,5,'#4d2234');g.box(x+i-1,j-1,3,3,b.id==='fruit'?'#ec395b':'#ed8563')
    g.box(x+i-1,j-1,1,1,'#fff5ba')
   }
   g.box(x-6,y-3,13,1,'#ffcb74')
  }
  for(const a of w.eco.herds)if(a.shed){
   const [x,y]=screen(a.shed.x,a.shed.y)
   g.ellipse(x,y,5,2,'#62402a');g.ellipse(x,y-2,4,2,'#e6a76c')
   g.ellipse(x-1,y-3,2,2,'#fff1c0');g.box(x+2,y-4,2,2,'#fff1c0')
  }
  for(const a of [...w.eco.visitors,...w.eco.herds,...(sim.watch?.pack||[])]){
   if(!localAnimal(a.kind))continue
   const [wx,wy,u]=interpolate(a,sim.data.time),[x,y]=screen(wx,wy)
   if(x< -28||y< -12||x>W+28||y>H+36)continue
   const left=a.from?project(a.x-a.from.x,a.y-a.from.y)[0]<0:a.seed>6
   const alpha=a.leaving?clamp((a.until-sim.data.time)/(a.until-a.leaving),0,1):1
   if(a.kind==='rabbit'){
    const b={...a,x:wx,y:wy,hop:u===1?0:u,running:u<1,left,source:a}
    if(!a.leaving)animals.push(b)
    shadow(g,x,y,'rabbit');objects.push({x,y,rabbit:b,alpha})
   }else{
    if(a.kind!=='arm')shadow(g,x,y,a.kind)
    objects.push({x,y,animal:a,u,left,alpha})
   }
   if(giant(a.kind)||a.kind==='badger')for(const dx of [-11,0,11])visibleHarvest.push({x:x+dx,y:y-17,base:y+1})
   if(Math.hypot(wx-p.x,wy-p.y)<4.6)visibleHarvest.push({x,y:y-9,base:y+1})
  }
  const port=sim.watch?.tower?.berth()
  if(port){
   const [x,y]=screen(port.x,port.y)
   objects.push({x,y,packet:port})
  }
  objects.sort((a,b)=>(a.underfoot?py-1:a.y)-(b.underfoot?py-1:b.y)||a.x-b.x);items=objects
  for(let it of objects){
   let {x,y,obj:o,v,big,k}=it
   if(it.packet){
    if(Math.hypot(x-px,y-py)<25)c.globalAlpha=.42
    packet(g,x,y,reduce?0:t,w.eco.ice,sim.watch.tower.log.ship.id)
    c.globalAlpha=1;continue
   }
   if(it.f){drawTreeFall(g,x,Math.round(y),it.f,sim.data.time,season,v);continue}
   if(it.d){drawDrop(g,it,t);continue}
   if(it.peer){
    const a=it.peer,f=a.p
    if(f.spirit){spiritArt(g,f,screen,t);continue}
    if(f.aboard)skiff(g,x,y,f,false)
    hero(g,x,y,f,t,a.job,a.fishing,a.repel,sky.wet,Infinity,{strike:a.swing,item:f.hand==='hand'?null:f.hand,
     storm:sky.weather==='storm',reduce,wince:a.hurt>.11})
    if(f.aboard)skiff(g,x,y,f,true)
    continue
   }
   if(it.player){
    const actor=p.aboard?{...p,stowed:!!(sim.fishing||sim.job||!p.walking&&(p.umbrella||mode==='rod'||sim.repel>.62))}:p
    if(p.aboard)skiff(g,x,y,actor,false)
    let mouth=[x+(p.flip?-6:6),y-19]
    grip=hero(g,x,y,actor,t,sim.job,sim.fishing,sim.repel,sky.wet,sim.data.time-pet?.since,{
     onTool:(u,v)=>{
      // Probe the held blade and the contact tile for the whole stroke.
      // Translucent foreground trees still receive taps on their trunks.
      toolPath.push({x:x+u,y:y+v,base:y})
      const j=sim.job
      if(j)toolPath.push({x:x+j.dx,y:y+j.dy-(j.tool==='spade'?2:8),base:y})
     },
     strike:sim.combat?.swing,item:sim.data.inv[mode]?mode:null,chill:state.chill,wince:sim.hurt>.11,
     mouth:speech.mouth,point:speech.point,exhale:effects.exhale,onMouth:(u,v)=>{mouth=[x+u,y+v]},
     storm:sky.weather==='storm',reduce,onCover:d=>{cover={x:x+d.x,y:y+d.y,feet:y}}
    })
    if(p.aboard)skiff(g,x,y,actor,true)
    if(p.veil>0&&!cover){
     g.ellipse(x,y-26,12,2,'#734032');g.ellipse(x,y-27,12,2,'#f7b73b')
     g.ellipse(x,y-29,8,3,'#ffce56');g.box(x-5,y-31,6,1,'#fff6bc')
     for(let i=-8;i<=9;i+=3)g.box(x+i,y-25,1,11,'#3021349c')
     g.box(x-9,y-14,19,1,'#633445')
    }
    if(!reduce&&p.wet>=35)for(let j=0;j<3;j++){
     const f=(j*.37+t*1.83)%1
     g.box(x+(j-1)*6,y-12+12*f,1,2,f>.7?'#72c6e6':'#b9eff8')
    }
    effects.breath(g,p,sky,state,mouth,offset,dt,reduce,sim.job?.mode==='eat',speech.onBreath)
    continue
   }
   if(it.animal){
    c.globalAlpha=it.alpha
    const renderAnimal=giant(it.animal.kind)?solstice:it.animal.kind==='badger'?badger:drawResident
    renderAnimal(g,x,y,it.animal,it.u,it.left,t,sim.data.time,sim.combat?.pose(it.animal))
    hpBar(g,x,y,it.animal,focus?.foe===it.animal)
    c.globalAlpha=1;continue
   }
   if(it.rabbit){
    c.globalAlpha=it.alpha??1
    rabbit(g,x,y,it.rabbit,t,sim.data.time)
    if(it.rabbit.source)hpBar(g,x,y,it.rabbit.source,focus?.foe===it.rabbit.source)
    c.globalAlpha=1
    if(!pet&&mode==='fruit'&&sim.data.inv.fruit&&!it.rabbit.running&&Math.hypot(p.x-it.rabbit.x,p.y-it.rabbit.y)<4){
     const j=y-35
     g.ellipse(x,j,6,6,'#352132');g.ellipse(x,j,5,5,'#fff2bd');g.box(x-1,j+4,2,3,'#fff2bd')
     g.ellipse(x,j+1,3,2,'#cc2540');g.box(x-1,j-2,3,1,'#348440');g.dot(x-1,j,'#fff5da')
    }
    continue
   }
   if(o.t==='pot')v=o.dish?(o.finish<=sim.data.time?4:1+Math.floor(t*6)%3):0
   if(o.t==='shoot')v=clamp(Math.floor(o.age/5),0,2)
   if(o.t==='sapling')v=Math.min(2,Math.floor((sim.data.time-o.planted)/98))
   const kind=o.charred?'charred':o.t==='fire'&&o.fuel<=0?'ashes':o.t
   if(farmNames[kind])v=reduce||!o.flow?0:kind==='pump'?Math.floor(t*9)%5:sprinklerRange[kind]?Math.floor(t*8)%8:0
   const isBeacon=kind==='altar'&&lightship?.x===o.x&&lightship?.y===o.y
   const art=it.art=isBeacon?beaconSprite(stage,reduce?0:t,sim.timeOfDay()>=DUSK):sprite(kind,isHearth(kind)?fireLevel(o.fuel)*8+Math.floor(t*10)%8:v,season)
   const dx=big||kind==='rock'||kind==='plug'||durability[kind]||hammerable(kind)?recoil(k,big):0
   const tall=kind==='lodge'||big||structures.includes(o.t)||o.t==='cellar'||o.t==='vault'||o.t==='altar'||o.t==='lab'||o.t==='sprinkler'
   it.fade=!['bed','ripe','pipe'].includes(o.t)&&y>py+1&&y-py<art.cy-3&&Math.abs(x-px)<(tall?25:10)&&(tall||y-py<14)
   if(kind==='lodge')it.fade=y>py&&art.opaque(px-x,py-y-12)
   it.split=big?-15:-4
   it.shift=dx
   const covers=kind!=='lodge'&&tall&&visibleHarvest.length&&coversHarvest(it,visibleHarvest)
   if(covers)it.fade=true
   const toolCovered=big&&toolPath.length&&coversHarvest(it,toolPath)
   if(it.fade||toolCovered)c.globalAlpha=onFire(o)?.57:covers||toolCovered?.24:.36
   const img=art.img,ax=x-art.cx,ay=y-art.cy
   if(onFire(o))c.filter='brightness(.64) sepia(.84) saturate(1.8)'
   else if(o===focus&&!it.fade)c.filter='brightness(1.28) saturate(1.1)'
   if(it.shift){
    const h=art.cy+it.split
    c.drawImage(img,0,0,img.width,h,ax+it.shift,ay,img.width,h)
    c.drawImage(img,0,h,img.width,img.height-h,ax,ay+h,img.width,img.height-h)
   }else if(!['bed','ripe'].includes(o.t))c.drawImage(img,ax,ay)
   if(farmNames[kind])machineMotion(g,o,x,y,reduce?0:t)
   c.globalAlpha=1;if(o===focus||onFire(o))c.filter='none'
   if(o.integrity&&(durability[kind]||hammerable(kind))&&!it.fade){
    const h=y-(housing.includes(kind)?49:kind==='hive'?36:22),v=o.integrity/(durability[kind]||3)
    g.box(x-12,h,25,5,'#201933');g.box(x-11,h+1,23,3,'#492b42')
    g.box(x-11,h+1,Math.max(1,Math.round(23*v)),3,v>.35?'#ffbf4d':'#ff6847')
    g.box(x-11,h+1,Math.max(1,Math.round(23*v)),1,'#ffe79b')
   }
   if(o.t==='pot')kettle(g,x,y,o,t,sim.data.time)
   if(['bed','ripe'].includes(o.t))farm(g,x,y,o,sky)
   if(!it.fade)colony(g,o,x,y,sim.data.time,sky)
   if(o.t==='tent'&&o.torn&&!it.fade){
    g.grid(x-11,y-23,['....k.','...kw.','..kk..','...kk.','..kkw.','.kk...','kw....'],{k:'#362039',w:'#ffb25f'})
    g.line(x-14,y-6,x-7,y-4,'#452437',2)
   }
   if(o.t==='bed'&&o.raided&&o.growth<.75){
    for(const i of [-6,0,7]){
     g.line(x+i-2,y+3,x+i,y-1,'#502c37',2)
     g.dot(x+i,y-1,'#ffc879')
    }
   }
   const post=sim.watch?.r.post
   if(post&&post.x===o.x&&post.y===o.y&&sim.watch.covers(o)&&!it.fade){
    for(let i=0;i<3;i++){
     g.box(x-7+5*i,y-3,5,5,'#282036')
     g.box(x-6+5*i,y-2,3,3,i<sim.watch.r.charges?'#76f6ea':'#675361')
    }
   }
   if(o.wild&&big&&!it.fade&&sim.data.time-o.born>DAY*8){
    g.box(x-3,y-6,4,3,'#415032');g.box(x-2,y-7,2,2,'#88944a')
    g.box(x+2,y-10,3,1,'#cc8c54');g.box(x+3,y-11,2,1,'#ffe4af')
   }
   if(o.hits&&big){
    g.box(x-4,y-7,4+o.hits,2,'#482537');g.line(x-4,y-7,x-1+o.hits,y-8,'#ffcc74')
   }
   if(o.t==='rock')mineral(g,w,o,x+dx,y)
   if(o.charred&&ruin(o)){
    // Two broken uprights, copper plate and a little repair hammer.
    g.box(x-8,y-11,4,10,'#302334');g.box(x+3,y-8,4,7,'#302334')
    g.box(x-7,y-10,2,7,'#825244');g.box(x+4,y-7,1,5,'#a26345')
    g.box(x-7,y-5,13,4,'#3e2730');g.box(x-6,y-4,11,1,'#be804b')
    g.ellipse(x,y-15,6,6,'#362439');g.ellipse(x,y-15,5,5,'#714044')
    g.line(x-2,y-12,x+2,y-16,'#f0a253');g.line(x-3,y-12,x+1,y-16,'#ffdf7c')
    g.line(x-1,y-18,x+3,y-14,'#e9ffff');g.line(x,y-18,x+3,y-15,'#a5ceea')
   }
   if(['pigHouse','hareHouse','fishHouse','pot','cage','bench','lab','altar'].includes(o.t)&&supplied(w,o)){
    const left=housing.includes(o.t)?-6:0
    g.box(x+left-2,y-5,5,4,'#114056');g.box(x+left-1,y-4,3,2,'#64eeed')
    g.dot(x+left,y-5,'#efffff')
   }
   if(o.t==='sprinkler')machine(g,x,y,o,sim.data.time,screen,supplied(w,o))
   if(o.t==='trap'&&!(o.again>sim.data.time)){
    g.ellipse(x,y-9,3,2,'#d59531');g.box(x-1,y-11,2,2,'#fff69a')
   }
   if(o.bait)g.ellipse(x,y-2,2,1,'#ffdf82')
   if(o.t==='rock'&&o.hits){
    g.line(x-4,y-13,x,y-8,'#353248');g.line(x,y-8,x-2,y-4,'#353248')
    if(o.hits>1){g.line(x,y-8,x+6,y-11,'#363143');g.line(x-2,y-4,x+3,y,'#383344')}
   }
   if(isHearth(o.t)&&o.fuel>0)smoke(g,x,y,t,fireLevel(o.fuel),reduce)
   if(o.burn)burningPlant(g,x,y,o,big||structures.includes(o.t),art,t,sim.data.time,reduce,it.fade||toolCovered)
   if(o.t==='lamp'&&o.prism&&!o.off)starGlow(g,x+5,y-16,t,reduce)
   else if(o.t==='lamp'&&!o.off)g.box(x+4,y-17,3,4,'#fff9af')
  }
  if(!reduce&&!sim.dark()&&season!==3&&!sky.wet)for(let i=0;i<27;i++){
   let a=(i*143+offset[0]+Math.sin(i+t*.52)*11)%W,b=(i*127+offset[1]+Math.cos(i+t*.73)*8)%H
   let x=(a+W)%W,y=(b+H)%H
   if(i%7===0&&!sim.dark()){
    let flap=Math.floor(t*7+i)%2
    g.box(x-2,y-flap,2,flap+1,'#fff9dc');g.box(x+1,y+flap,2,1,'#fffefa');g.dot(x,y,'#ce714a')
   }else if(Math.sin(i+t*1.4)>.24)g.dot(x,y,'#fff6bf')
  }
  if(!sim.dark()&&!reduce)birds(g,W,H,t,cam,sky)
  if(pet&&sim.data.time-pet.since<.52){
   const [x,y]=screen(pet.x,pet.y),u=Math.max(0,((sim.data.time-pet.since)/.52-.5)*2)
   const sign=x<px?-1:1
   const startX=px+(u===0?grip[0]:8*sign),startY=py+(u===0?grip[1]:-10)-2
   const xx=startX+(x+(pet.left?-8:8)-startX)*u,yy=startY+(y-8-startY)*u-15*Math.sin(Math.PI*u)
   g.ellipse(xx,yy,4,3,'#351e31');g.ellipse(xx,yy,3,2,pet.treat==='fruit'?'#ed3050':'#ff8832')
   g.box(xx+1,yy-4,3,2,'#b0ee49');g.box(xx-2,yy-1,2,1,'#fffbb0')
  }
  if(sim.fishing)lure(g,px,py,sim.fishing,t,grip)
  fx.draw(dt,offset)
  if(caught){
   const [x,y]=screen(caught.bob.x,caught.bob.y),u=(t-caught.start)/.72
   if(u>=1)caught=null
   else fishIcon(g,Math.round(x+(px-x)*u),Math.round(y+(py-y)*u-42*Math.sin(Math.PI*u)-8*u),caught.fish)
  }
  if(sim.combat)combatArt(g,sim,screen,reduce)
  for(const s of sim.eco.flares){
   if(s.until<=sim.data.time)continue
   const [x,y]=screen(s.x,s.y)
   lights.push([x,y,Math.round(2.65*TILE),null,true,true])
   starGlow(g,x,y-5,t,reduce)
  }
  flockArt(g,w.eco,sim.data.time,t,screen)
  insects=[];wildlife(g,sim,screen,t,false,reduce,insects)
  if(!sim.dark())daylight(c,W,H,offset,sky)
  atmosphere(g,W,H,sky,t,reduce,offset,sim.data.time,cover)
  const tm=sim.timeOfDay(),dusk=clamp((tm-DUSK+10)/24,0,1)
  const dawn=clamp((DAY-tm)/9,0,1),night=clamp((tm-NIGHT+15)/15,0,1)*dawn,red=dusk*(1-night)*dawn
  if(dusk>0){
   veil.globalCompositeOperation='source-over';veil.clearRect(0,0,W,H)
   veil.fillStyle='rgba(177,54,29,'+red*.34+')';veil.fillRect(0,0,W,H)
   veil.fillStyle='rgba(1,2,5,'+night+')';veil.fillRect(0,0,W,H)
   veil.globalCompositeOperation='destination-out'
   if(p.spirit){
    const [gx,gy]=screen(p.spirit.x,p.spirit.y)
    lights.push([gx,gy,100,null,true])
   }
   for(let [x,y,r,beam,hearth] of lights){
    if(iso&&hearth)projectLight(veil,x,y)
    iris(veil,x,y,beam)
    let grad=veil.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,'#000');grad.addColorStop(.65,'#000c');grad.addColorStop(1,'#0000')
    veil.fillStyle=grad;veil.fillRect(x-r,y-r,r*2,r*2)
    if(beam||iso&&hearth)veil.restore()
   }
   // A light boundary is measured at the feet. Keep the head, the
   // weapon and nearby attack windups legible on the lit side of it.
   if(night>.01&&!sim.lit){
    // Only reveal footing, not a light source for crops or moths.
    const sheltered=supplied(w,{x:Math.round(p.x),y:Math.round(p.y)})
    const r=sheltered?80:54,halo=veil.createRadialGradient(px,py-8,8,px,py-8,r)
    halo.addColorStop(0,sheltered?'#000b':'#0008');halo.addColorStop(.68,sheltered?'#0007':'#0004');halo.addColorStop(1,'#0000')
    veil.fillStyle=halo;veil.fillRect(px-r,py-r-8,2*r,2*r)
   }
   if(night>.01&&sim.lit){
    const hole=veil.createRadialGradient(px,py-19,6,px,py-19,31)
    hole.addColorStop(0,'#000c');hole.addColorStop(.64,'#0009');hole.addColorStop(1,'#0000')
    veil.fillStyle=hole;veil.fillRect(px-32,py-51,64,64)
   }
   if(night>.01){
    c.globalCompositeOperation='luminosity'
    c.fillStyle='rgba(22,53,114,'+night*.36+')';c.fillRect(0,0,W,H)
    c.globalCompositeOperation='source-over'
   }
   c.drawImage(veil.canvas,0,0)
   if(night>.3)for(const [x,y] of flows){
    g.box(x-3,y-2,7,1,'#338ba6');g.box(x-1,y-3,3,2,'#82e7e5')
   }
  }
  c.globalCompositeOperation='screen'
  for(let [x,y,r,beam,hearth,cool,worn] of lights){
   if(iso&&hearth)projectLight(c,x,y)
   iris(c,x,y,beam)
   const rad=r*(.55+night*.45+(reduce?0:cool?.013*Math.sin(t*3):.027*Math.sin(t*11)))
   let grd=c.createRadialGradient(x,y,0,x,y,rad)
   if(cool){grd.addColorStop(0,'#75e5ff91');grd.addColorStop(.34,'#318fd752');grd.addColorStop(1,'#2834ae00')}
   else{grd.addColorStop(0,'#ffb437ad');grd.addColorStop(.32,'#f5862b61');grd.addColorStop(1,'#f1710300')}
   if(worn)c.globalAlpha=worn==='beacon'?(night>.1?.31:.10):night>.1?.62:.29
   c.fillStyle=grd;c.fillRect(x-r*2,y-r*2,r*4,r*4)
   if(worn)c.globalAlpha=1
   if(beam||iso&&hearth)c.restore()
  }
  c.globalCompositeOperation='source-over'
  wildlife(g,sim,screen,t,true,reduce,insects)
  if(sim.watch?.fog?.()){
   // Wisps drift behind the warning rings. Lit silhouettes stay legible.
   const lit=sim.eco.bright(p.x,p.y)
   c.save()
   c.globalAlpha=lit?.11:.25
   g.box(0,0,W,H,'#9bb7bb')
   const drift=reduce?0:Math.floor(t*9)
   for(let n=0;n<54;n++){
    const x=(n*137+drift*(n%3+1))%(W+180)-90,y=(n*73)%(H+40)-20
    const gap=Math.hypot(x-px,y-py)
    if(gap<60&&lit)continue
    c.globalAlpha=(lit?.11:.17)*Math.min(1,gap/100)
    const color=n%3?'#bbdfde':'#e0eee6'
    g.box(x-46,y,92,4,color);g.box(x-31,y-3,47,3,color)
    g.box(x-16,y-6,24,3,color);g.box(x-20,y+4,53,2,color)
    g.box(x+19,y-3,12,3,color);g.box(x-61,y+1,14,2,color)
   }
   c.restore()
  }
  if(sim.watch?.r.running&&sim.watch.r.type==='flood'){
   for(const leak of sim.watch.r.gaps)springArt(g,...screen(leak.x,leak.y),leak.seal,reduce?0:t)
  }
  if(sim.combat)bogSignals(g,sim,screen,reduce)
  // The warning must remain visible above overhanging branches and rain.
  for(const {x,y} of warnings){
   const h=y-19-(reduce?0:Math.round(1.5*Math.sin(t*6)))
   g.ellipse(x,h,6,7,'#43252c');g.ellipse(x,h,5,6,'#f08827')
   g.box(x-2,h+6,5,2,'#492435');g.box(x-1,h+8,3,1,'#492435')
   g.box(x-1,h-4,3,5,'#492435');g.box(x-1,h+2,3,2,'#492435')
   g.box(x,h-4,2,4,'#fff1a7');g.box(x,h+2,2,1,'#fff1a7')
  }
  if(mode==='net'){
   const shown=new Set()
   for(const {x,y,bug} of insects){
    if(shown.has(bug)||bug.leaving)continue
    shown.add(bug)
    const u=Math.round(x),v=Math.round(y)-10-(reduce?0:Math.round(1.5*Math.sin(t*5)))
    g.box(u-3,v-1,7,2,'#45303d');g.box(u-2,v+1,5,1,'#45303d');g.box(u-1,v+2,3,1,'#45303d')
    g.box(u-2,v,5,1,'#fff6b2');g.box(u-1,v+1,3,1,'#ffcc51')
   }
  }
  if(p.spirit)spiritArt(g,p,screen,t)
  else for(let s of sim.shades){let [x,y]=screen(s.x,s.y);frostWind(g,x,y,t,project(s.dx,s.dy))}
  if(sim.job&&['axe','pick'].includes(sim.job.tool)){
   const j=sim.job,[x,y]=screen(j.x,j.y)
   const ready=j.progress>=.43&&!j.perfect&&(!j.hit||j.count>1)
   if(ready){
    // Keep the centre open so the contact cel remains visible under the cue.
    for(const u of [-1,1])for(const v of [-1,1]){
     const a=x+u*7,b=y-8+v*7
     const left=Math.min(a,a-u*4),top=Math.min(b,b-v*4)
     g.box(left-1,b-1,7,4,'#542338');g.box(a-1,top-1,4,7,'#542338')
     g.box(left,b,6,2,'#ffae26');g.box(a,top,2,6,'#ffae26')
     g.box(left,b,6,1,'#fff795');g.box(a,top,1,6,'#fffedc')
    }
   }
  }
  if(sim.repel>.82){
   let a=(1.12-sim.repel)/.30
   for(let i=0;i<64;i++)g.box(px+Math.sin(i*.099)*65*a,py-12+Math.cos(i*.099)*43*a,2,2,i%2?'#ffbe41':'#fffcc1')
  }
  if(sim.target&&!sim.target.action){let [x,y]=screen(sim.target.x,sim.target.y);g.ellipse(x,y,3,2,'#ffea91')}
 }
 function frame(dt,m,reduced,expression={}){
  speech=expression;state=exposure(p.spirit?{heat:50,hunger:100,hp:100,mind:100}:p)
  mode=m;reduce=reduced;t+=dt
  const q=project(p.x,p.y)
  // Leave the camera still for nearby taps. For a recommended lot near the
  // edge, include the whole roof, doorstep and the controls below them.
  if(mode==='lodge'&&site&&!p.inside&&!p.aboard&&!sim.target){
   const [u,v]=project(site.x,site.y)
   const marginX=Math.min(W*.5,iso?99:78),top=Math.min(H*.56,iso?136:110)
   const bottom=Math.max(top,H-64)
   q[0]=clamp(q[0],u-W*.5+marginX,u+W*.5-marginX)
   q[1]=clamp(q[1],v+H*(H<268?.48:.505)-bottom,v+H*(H<268?.48:.505)-top)
  }
  for(let j=0;j<2;j++)cam[j]+=Math.abs(cam[j]-q[j])>110?q[j]-cam[j]:(q[j]-cam[j])*(1-Math.exp(-dt*19))
  fx.step(dt,reduced)
  const cx=W*.5-cam[0],cy=H*(H<268?.48:.505)-cam[1]
  offset=[Math.round(cx),Math.round(cy)]
  subpixel[0]=cx-offset[0];subpixel[1]=cy-offset[1]
  if(!reduce&&speech.impact){
   const hit=speech.impact,f=clamp((speech.now-hit.until)/99,0,1)
   const k=Math.cos(f*7)*(1-f)
   offset[0]+=Math.round(hit.x*k);offset[1]+=Math.round(hit.y*k)
  }
  if(p.inside){
   home.draw(sim,W,H,t,move,pointer,reduced)
   if(rim)rim.paint(effects,state,sim.hurt,sim.data.time,reduce)
   return
  }
  land.draw(c,w,offset[0],offset[1],t,sim.sky.season)
  fx.ground(offset)
  drawWorld(dt)
  if(mode==='lodge'&&site&&!sim.target&&!p.aboard){
   const [x,y]=screen(site.x,site.y),art=sprite('lodge',0,sim.sky.season)
   c.globalAlpha=sim.check(site.x,site.y,'lodge')?.27:.68
   c.drawImage(art.img,x-art.cx,y-art.cy);c.globalAlpha=1
  }
  if(rim)rim.paint(effects,state,sim.hurt,sim.data.time,reduce)
  else effects.edges(c,W,H,state,sim.hurt,sim.data.time,reduce)
 }
 function nearbyRabbit(){
  let nearest,dist=5.4
  for(let b of animals){
   const d=Math.hypot(p.x-b.x,p.y-b.y)
   if(d<dist){dist=d;nearest=b}
  }
  return nearest
 }
 return {frame,plot:a=>site=a,relocate:a=>move=a,showRange:o=>{rangeCheck={o,until:t+6}},preview:a=>preview=a,nearbyRabbit,befriend:o=>{animals=animals.filter(b=>b!==o.b)},catchFish:o=>{caught={...o,start:t}},resize,screen,pick,burst,recenter,reset:land.reset,hover:a=>pointer=a,
  get focus(){return pointer?pick(...pointer):null}}
}
