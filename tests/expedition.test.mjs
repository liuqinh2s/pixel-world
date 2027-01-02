import {demolish} from './hammer-helper.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {key,put,at} from '../dist/world.js'
import {newGame,saveData,loadData,session,recipes,name} from '../dist/game.js'
import {life,condition,storeItem} from '../dist/gear.js'
import {baseSize,used,limit,capacity,organize,stackAt} from '../dist/packs.js'
import {shelf,origin,shortageFor} from '../dist/fieldbook.js'
import {weapons} from '../dist/arsenal.js'
import {beasts} from '../dist/combat.js'
import {fall} from '../dist/afterlife.js'
import {figure} from '../dist/avatar.js'
import {baseLook} from '../dist/looks.js'
const resume=d=>loadData(saveData(d,true))
function explore(g=1){
 const d=newGame(731),notes=[]
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
  const k=key(i,j);delete d.w.nodes[k];d.w.edits[k]=d.w.tiles[k]=g
 }
 d.w.eco.herds=[];d.started=true
 const s=session(d,(t,r)=>{if(t==='note')notes.push(r.text)})
 function advance(seconds,dir){for(let i=0;i<Math.round(seconds*50);i++)s.tick(.02,dir)}
 function mob(kind,x=1,y=0,extra={}){
  const a={kind,x,y,seed:0,...extra}
  if(kind==='yak')d.w.eco.herds.push(a)
  else{
   const t={webSpider:'web',arm:'mudVent',rabbit:'burrow',pig:'pigHouse',fin:'fishHouse',hare:'hareHouse',bat:'cave'}[kind]
   const h={x:Math.round(x),y:Math.round(y)}
   put(d.w,h.x,h.y,t,{awakeUntil:60})
   Object.assign(a,{home:h,resident:true,wait:60,since:0})
   d.w.eco.visitors.push(a)
  }
  return a
 }
 function supply(cost){for(const [id,n] of Object.entries(cost))storeItem(d,id,n)}
 function build(id,x,y){
  s.order(x,y,id);advance(1.4)
  assert.equal(at(d.w,x,y)?.t,id)
  return at(d.w,x,y)
 }
 return {s,d,p:d.p,mob,advance,notes,supply,build}
}
test('catalogue exposes every recipe, reachable dependencies and all source hints',()=>{
 const ordered=Object.values(shelf).flatMap(([,ids])=>ids)
 assert.deepEqual([...new Set(ordered)].sort(),Object.keys(recipes).sort())
 function visit(id,path){
  assert.ok(!path.includes(id))
  assert.ok(name(id)&&recipes[id].desc)
  for(const k in recipes[id].cost){
   assert.ok(origin(k),k)
   if(recipes[k]){
    assert.ok(+(recipes[k].table||0)<=+(recipes[id].table||0))
    visit(k,[...path,id])
   }
  }
 }
 for(const k of ordered)visit(k,[])
})
test('bare fists hit on contact, have recovery, can kill and leave a persistent pile',()=>{
 const {s,d,mob,advance,notes}=explore()
 const a=mob('webSpider')
 for(let i=0;i<6;i++){
  assert.ok(s.attack(a))
  advance(.20);assert.equal(a.hp??60,60-i*10)
  assert.ok(!s.attack(a))
  advance(.46)
 }
 assert.equal(a.hp,0);assert.ok(d.p.hp<100)
 assert.equal(d.stats.kills,1);assert.ok(notes.at(-1).includes('林蛛'))
 const b=resume(d)
 assert.ok(at(b.w,1,0).rest>b.time)
 assert.deepEqual(b.loot.map(x=>x.id).sort(),[...beasts.webSpider[6]].sort())
 const r=session(b);r.collect(b.loot[0]);for(let i=0;i<100;i++)r.tick(.02)
 for(const id of beasts.webSpider[6])assert.equal(b.inv[id],1)
 assert.equal(b.stats.kills,1)
})
test('hold attack is local and will not chase a wild animal on the far side of camp',()=>{
 const {s,mob,advance,p}=explore()
 mob('webSpider',7);mob('rabbit',-1)
 assert.equal(s.attack(null,'hand',true),false)
 advance(.3);assert.equal(p.x,0);assert.equal(p.y,0)
})
test('stopping a windup cancels damage, weapons last until actual contact, training does not consume melee wear',()=>{
 const {s,mob,advance,d,supply,build}=explore()
 supply({spear:1,rack:1})
 const o=build('rack',0,1)
 assert.ok(s.attack(o,'spear'));advance(.65)
 assert.equal(condition(d,'spear'),90)
 const a=mob('webSpider')
 assert.ok(s.attack(a,'spear'));advance(.08);advance(.06,[-1,0])
 assert.equal(a.hp,undefined);assert.equal(condition(d,'spear'),90)
 assert.ok(!s.attack(a,'spear'));advance(.5);d.kit.spear[0].left=1
 assert.ok(s.attack(a,'spear'));advance(.6)
 assert.equal(a.hp,28);assert.equal(d.inv.spear,0)
})
test('neutral residents respond to provocation and alert neighbors, ranged shots consume ammo and have travel time',()=>{
 const {s,d,supply,mob,advance}=explore()
 supply({bow:1})
 const a=mob('yak',4),b=mob('yak',4,1)
 assert.ok(!s.attack(null,'bow'))
 assert.ok(!s.attack(a,'bow'));supply({arrow:1})
 assert.ok(s.attack(a,'bow'));advance(.42)
 assert.equal(d.inv.arrow,0);assert.equal(a.hp,undefined);assert.equal(s.combat.shots.length,1)
 advance(.38);assert.equal(a.hp,174);assert.equal(condition(d,'bow'),63)
 advance(.6);assert.ok(b.x<4)
})
test('a visible tentacle windup, two separate hits and recovery follow movement',()=>{
 const {s,p,mob,advance}=explore(4)
 const a=mob('arm')
 advance(.30);assert.equal(s.combat.pose(a).phase,'wind');assert.equal(p.hp,100)
 advance(.68);assert.equal(s.combat.pose(a).phase,'hit');assert.equal(p.hp,89)
 advance(.15);assert.ok(s.combat.pose(a).repeat)
 advance(.13);assert.equal(p.hp,78)
 advance(.20);assert.equal(s.combat.pose(a).phase,'recover')
 const x=explore(4);x.mob('arm')
 x.advance(.35);x.advance(.5,[-1,0]);x.advance(.6)
 assert.equal(x.p.hp,100)
})
test('an NPC can fight an enemy without rewarding the player with a kill',()=>{
 const {s,d,mob,advance}=explore()
 const spider=mob('webSpider',5),yak=mob('yak',6)
 spider.hp=16;advance(1.2)
 assert.equal(spider.hp,0);assert.equal(d.stats.kills||0,0)
 assert.ok(!s.combat.alive(spider)&&s.combat.alive(yak))
})
test('the club interrupts a spider windup and raw spoils heal after cooking or refining',()=>{
 const {s,d,p,supply,mob,advance}=explore()
 supply({club:1,herb:1,gland:1,meat:1})
 const a=mob('webSpider')
 assert.ok(s.attack(a,'club'));advance(.67);assert.equal(p.hp,100)
 assert.equal(a.hp,41);assert.equal(s.combat.pose(a),undefined)
 s.cook('meat');assert.equal(d.inv.roast,1);assert.equal(d.inv.meat,0)
 assert.ok(s.craft('poultice'))
 p.hp=40;s.eat('poultice');advance(.8);assert.ok(p.hp>40);assert.equal(d.inv.poultice,0)
})
test('three research stations can be built in order and the first prototype is retained away from camp and on reload',()=>{
 const {s,d,p,supply,build}=explore()
 supply({wood:20,stone:16,gold:5,stick:2,flint:1,fiber:3})
 assert.ok(s.craft('bench'));assert.ok(!s.craft('rope'))
 const bench=build('bench',1,0);assert.ok(s.craft('rope'))
 assert.ok(s.craft('spear'));assert.equal(bench.unit.left,24)
 for(const [id,n] of [['board',4],['cut',4],['circuit',2],['lab',1]])for(let i=0;i<n;i++)assert.ok(s.craft(id),id)
 supply(recipes.altar.cost)
 assert.equal(s.craft('altar'),false)
 const lab=build('lab',-1,0)
 assert.ok(s.craft('altar',lab));build('altar',0,1)
 supply(recipes.star.cost);assert.ok(s.craft('star'));assert.equal(d.inv.star,1)
 p.x=6
 const r=session(resume(d))
 assert.equal(r.benchNear(),undefined);assert.ok(r.canLearn('spear'));assert.ok(!r.canLearn('bow'))
 assert.ok(r.canLearn('lab')&&r.canLearn('star'))
})
test('finite stacks split at the limit, no lost drops on full inventory, migration has no item loss',()=>{
 const {s,d,supply}=explore()
 supply({wood:limit('wood')+1,stone:10,axe:12})
 organize(d);assert.equal(used(d.inv),15)
 assert.deepEqual(d.slots.flatMap((k,i)=>k==='wood'?[stackAt(d,i).n]:[]),[30,1])
 assert.equal(s.stow('wood',31),29);assert.equal(d.loot.at(-1).n,2)
 assert.equal(s.stow('fruit',1),0)
 assert.ok(s.craft('bridge'));assert.equal(d.inv.wood,58)
 assert.ok(d.loot.some(a=>a.id==='bridge'&&a.spill&&a.n===1))
 supply({club:3,firefly:18})
 const r=resume(d),before=JSON.stringify(r.p.savedCargo)
 assert.equal(used(r.inv),15);assert.equal(r.p.savedCargo.length,6)
 assert.equal(JSON.stringify(resume(r).p.savedCargo),before)
 const store=session(r);assert.ok(store.discard('axe',1,1))
 const {n}=r.p.savedCargo[0];assert.equal(store.transfer(r.p.savedCargo,false,0),n)
})
test('extended slots follow their pack, including equipment wear, even when base slots have space',()=>{
 const {s,d,p,supply}=explore()
 supply({pack:1,bark:1,axe:1,helm:1})
 d.kit.axe[0].left=11
 assert.ok(s.equip('helm'));assert.ok(s.equip('pack'));assert.equal(capacity(d),23)
 d.slots[d.slots.indexOf('axe')]='';d.slots[17]='axe'
 assert.ok(s.equip('bark'));assert.equal(capacity(d),baseSize);assert.equal(d.inv.axe,0)
 const bag=d.loot.at(-1)
 assert.equal(bag.cargo[0].unit.left,11)
 assert.ok(Math.hypot(bag.x-p.x,bag.y-p.y)>.4)
 const dealt=s.absorb(20)
 assert.equal(dealt,4);assert.ok(p.worn.head.left<life('helm'));assert.ok(p.worn.body.left<240)
 const loaded=resume(d),r=session(loaded)
 assert.ok(r.acquire(loaded.loot.at(-1)));assert.equal(loaded.slots[17],'axe')
 assert.equal(condition(loaded,'axe'),11);assert.equal(loaded.p.worn.body.id,'pack')
 assert.equal(loaded.inv.bark,1);assert.ok(condition(loaded,'bark')<240)
})
test('box transfers preserve the selected tool, single items, durability and contents across saves',()=>{
 const {s,d,p,supply,build}=explore()
 supply({chest:1,can:2,fiber:10})
 d.kit.can[1]={left:5,water:2}
 const o=build('chest',1,0)
 organize(d);assert.equal(s.transfer(o,true,d.slots.lastIndexOf('can')),1)
 assert.equal(s.transfer(o,true,d.slots.indexOf('fiber'),1),1)
 assert.equal(d.inv.fiber,9);assert.equal(condition(d,'can'),48)
 assert.ok(!s.recover);s.order(1,0,'hammer');assert.ok(at(d.w,1,0));p.x=-4
 assert.equal(s.transfer(o,false,1),0)
 const l=resume(d),r=session(l),box=at(l.w,1,0);l.p.x=0
 assert.equal(r.transfer(box,false,0),1);assert.deepEqual(l.kit.can[1],{left:5,water:2})
 assert.equal(r.transfer(box,false,0),1);assert.equal(l.inv.fiber,10)
 demolish(r,box);assert.ok(!at(l.w,1,0))
})
test('death spills headgear, equipped pack and weapons once and reclaims them after revival',()=>{
 const {s,d,supply}=explore()
 supply({pack:1,miner:1,spear:1,axe:15})
 // Create an equipped expedition with a full base inventory.
 s.equip('pack');s.equip('miner');d.kit.spear[0].left=44
 fall(d,'落水');fall(d,'落水');assert.equal(d.stats.deaths,1)
 const b=resume(d),r=session(b)
 r.revive();r.collect(b.loot.find(a=>a.grave))
 for(let i=0;i<100;i++)r.tick(.02)
 assert.equal(b.p.worn.body.id,'pack');assert.equal(b.inv.miner,1)
 assert.equal(b.inv.axe,15);assert.equal(condition(b,'spear'),44);assert.ok(!b.loot.some(a=>a.grave))
})
test('all weapon grips paint on valid pixels in each facing, with helmet and armor',()=>{
 for(const id of Object.keys(weapons))for(let face=0;face<3;face++)for(let t=0;t<11;t++){
  const count=[]
  figure((x,y,c)=>{assert.ok(Number.isFinite(x+y)&&c);count.push([x,y])},baseLook,
   {face,flip:face===1,axe:t/10,tool:id,strike:{id},aim:[24,7],body:'bark',head:'helm'})
  assert.ok(count.length>40)
 }
})

test('the furnace material list accounts for shared stone and finished parts',()=>{
 assert.deepEqual(shortageFor('lab',{}),{wood:16,stone:12,gold:4})
 const inv={board:1,wood:3,cut:1,stone:1,circuit:1,gold:1}
 assert.deepEqual(shortageFor('lab',inv),{wood:9,stone:5,gold:1})
 assert.equal(inv.cut,1)
 assert.deepEqual(shortageFor('lab',recipes.lab.cost),{})
})

test('explored ore markers identify each deposit before walking there and disappear after mining',async()=>{
 const {atlasModel,destination}=await import('../dist/atlas.js')
 const {vein,veinNames}=await import('../dist/materials.js')
 const {markTypes}=await import('../dist/marks.js')
 const d=newGame(731),w=d.w,found=new Set()
 for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++){
  const kind=vein(w,x,y)
  if(found.has(kind))continue
  const k=key(x,y),o=put(w,x,y,'rock')
  w.seen[k]=0
  assert.ok(!atlasModel(d,false).points.includes(o))
  w.seen[k]=1
  assert.ok(atlasModel(d,true).points.includes(o))
  assert.ok(markTypes.includes('ore_'+kind))
  assert.ok(destination(d,o).startsWith(veinNames[kind]+' · '))
  assert.ok(destination(d,o).endsWith('产'+name(kind)))
  delete w.nodes[k]
  assert.ok(!atlasModel(d,false).points.includes(o))
  found.add(kind)
 }
 assert.equal(found.size,4)
})

test('a spare gear buys gold during the day, sharing the house cooldown with fruit and surviving a reload',async()=>{
 const {s,d,advance,supply}=explore()
 const shop=put(d.w,1,0,'pigHouse')
 const {destination}=await import('../dist/atlas.js')
 assert.match(destination(d,shop),/齿轮×1 换 金块×2/)
 supply({gear:1,fruit:2})
 s.order(1,0,'gear');advance(1.7)
 assert.equal(d.inv.gear,0);assert.equal(d.inv.gold,2)
 s.order(1,0,'fruit');advance(1.5)
 assert.equal(d.inv.fruit,2)
 const restored=resume(d)
 assert.equal(restored.inv.gold,2)
 assert.ok(at(restored.w,1,0).again>restored.time)
 advance(43);s.order(1,0,'fruit');advance(1.4);assert.equal(d.inv.wood,3)
 supply({gear:1})
 d.time=125
 s.order(1,0,'gear');advance(1.5)
 assert.equal(d.inv.gear,1)
 assert.equal(d.inv.gold,2)
})
