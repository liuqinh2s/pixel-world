import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,saveData,loadData,DAY,DUSK} from '../dist/game.js'
import {key,put,at} from '../dist/world.js'
import {RAID} from '../dist/den.js'
import {storeItem} from '../dist/gear.js'

function camp(day=4,t=0){
 const d=newGame(38)
 d.time=(day-1)*DAY+t;d.started=true
 for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){
  const k=key(i,j)
  delete d.w.nodes[k];d.w.tiles[k]=d.w.edits[k]=1
 }
 d.home=key(-1,0)
 put(d.w,-1,0,'tent')
 return d
}
function play(s,n,act){
 for(let i=0;i<Math.round(n*20);i++){act?.();s.tick(.05)}
}
const reload=d=>session(loadData(saveData(d,true)))

test('old saves avoid retroactive attacks and an active pack reloads without duplicating the event',()=>{
 assert.equal(session(camp(10,160)).watch.r.next,13)
 const d=camp(),s=session(d)
 s.nap();const t=d.time,food=d.p.hunger;s.sleep()
 assert.equal(d.time,t);assert.equal(d.p.hunger,food)
 play(s,RAID-DUSK+.4)
 assert.equal(s.watch.active().length,1)
 const resumed=reload(d)
 play(resumed,.4)
 assert.equal(resumed.watch.active().length,1)
 assert.equal(resumed.watch.r.next,7)
 const clock=resumed.data.time
 resumed.sleep();assert.equal(resumed.data.time,clock)
})
test('two different baits reserve one animal apiece and can be picked up only before an attack',()=>{
 const d=camp(7,RAID-.5),s=session(d),w=s.watch
 d.inv.fruit=3;d.inv.meat=1
 assert.ok(w.lure('fruit'));w.reclaim();assert.equal(d.inv.fruit,3)
 assert.ok(w.lure('meat'));assert.ok(w.lure('fruit'));assert.equal(d.inv.fruit,0)
 play(s,1);w.reclaim();assert.equal(w.r.bait.length,2)
 const second=reload(d)
 play(second,16)
 assert.equal(second.watch.r.running,false)
 assert.equal(second.watch.r.bait.length,0)
 assert.equal(second.watch.r.lured,2)
 assert.equal(second.watch.r.losses,0)
 assert.equal(second.data.p.hp,100)
 assert.match(second.watch.r.last,/诱离 2/)
})
test('when away, an exposed carrot plot loses growth without losing its seeds',()=>{
 const d=camp(4,RAID-.1)
 const bed=put(d.w,2,2,'ripe',{crop:'veg',growth:1,moist:46})
 d.p.x=14;d.p.y=-13
 const s=session(d)
 play(s,19)
 assert.equal(bed.t,'bed');assert.equal(bed.crop,'veg');assert.ok(bed.growth>0&&bed.growth<.85)
 assert.equal(s.watch.r.losses,1);assert.match(s.watch.r.last,/菜圃被啃/)
 assert.equal(s.watch.r.running,false)
})
test('a damaged tent consumes three grass once and only when a rest succeeds',()=>{
 const d=camp(4,RAID-.1)
 d.p.x=14;d.p.y=-13
 const s=session(d)
 play(s,18)
 const home=d.w.nodes[d.home]
 assert.equal(home.torn,true)
 assert.match(s.watch.r.last,/帐篷破损/)
 const t=d.time
 d.inv.fiber=2;s.sleep(home);assert.equal(d.time,t)
 d.inv.fiber=3;d.p.hunger=2;s.sleep(home);assert.equal(d.inv.fiber,3)
 d.p.hunger=80;s.sleep(home)
 assert.equal(d.inv.fiber,0);assert.equal(s.day(),5);assert.ok(!home.torn)
})
test('a single socket, research tiers, dawn refit and winter field meals persist',()=>{
 const d=camp(10)
 const s=session(d),w=s.watch
 Object.assign(d.inv,{gear:1,stone:4,gold:2,flint:2,stick:4,fruit:3,star:1})
 assert.ok(!w.install('stove'));assert.equal(d.inv.gold,2)
 put(d.w,1,0,'bench',{unit:{left:1}})
 assert.ok(w.install('stove'));assert.ok(!w.install('edge'))
 assert.ok(!w.install('stove'));assert.equal(w.cost(false),32)
 put(d.w,1,0,'lab');assert.ok(w.install('stove'))
 assert.equal(w.cost(false),20);assert.ok(!w.install('stove'))
 put(d.w,1,0,'altar');assert.ok(w.install('stove'))
 d.p.hunger=11;d.p.hp=41
 assert.ok(w.stew());assert.equal(d.inv.fruit,2);assert.equal(d.p.hp,56)
 assert.equal(d.p.hunger,50);assert.equal(d.p.warm,DAY)
 const s2=reload(d)
 assert.equal(s2.watch.level('stove'),3);assert.ok(!s2.watch.install('edge'))
 s2.data.time+=DAY;assert.ok(s2.watch.install('edge'))
 assert.equal(s2.watch.cost(false),32);assert.ok(!s2.watch.stew())
 s2.data.time+=DAY;assert.ok(s2.watch.install('stove'))
 assert.equal(s2.watch.level('stove'),3);assert.equal(s2.data.inv.gold,0)
})
test('the second spring wave can be met by two guard pulses and one bait. Water winds the spring only once a day',()=>{
 const d=camp(13,RAID-.4),s=session(d),w=s.watch
 put(d.w,1,0,'lab')
 Object.assign(d.inv,{gold:1,stone:2,gear:1,flint:4,wood:1,meat:1})
 assert.ok(w.install('ward'));assert.ok(w.install('ward'));assert.ok(w.lure('meat'))
 play(s,.9);assert.equal(w.pack.length,3);assert.ok(w.pack[0].elder)
 play(s,16)
 assert.equal(w.r.repelled,2);assert.equal(w.r.lured,1)
 assert.equal(w.r.charges,1);assert.equal(w.r.losses,0)
 d.w.eco.cuts[key(2,1)]={water:18}
 d.time+=DAY;w.dawn();w.dawn();assert.equal(w.r.charges,2)
 assert.ok(w.windUp());assert.ok(!w.windUp());assert.equal(w.r.charges,3);assert.equal(d.inv.wood,0)
 assert.ok(w.covers(d.p));delete d.w.nodes[key(1,0)];assert.ok(!w.covers(d.p))
})
test('a locked charge can be sidestepped, countered and killed. Loot and the report survive a reload',()=>{
 const d=camp(4,RAID-.15),s=session(d)
 put(d.w,1,0,'lab')
 Object.assign(d.inv,{gold:1,flint:2,fang:1,chitin:1})
 s.watch.install('edge');s.watch.install('edge');storeItem(d,'spear',1)
 for(let i=0;i<280&&!s.warning();i++)s.tick(.05)
 assert.ok(s.warning());assert.ok(s.dodge());s.attack(null,'spear')
 play(s,3,()=>s.attack(null,'spear',false))
 assert.equal(d.stats.badgers,1);assert.equal(d.stats.sidestepRush,1);assert.ok(!d.stats.dodges);assert.equal(d.stats.finishers,1)
 assert.equal(d.p.hp,100);assert.equal(s.watch.r.running,false)
 const restored=reload(d)
 assert.ok(restored.data.loot.some(o=>o.id==='meat'));assert.match(restored.watch.r.last,/击杀 1/)
})
test('winter fruit is scarce and dormant while existing crop beds remain usable',()=>{
 const d=camp(10),s=session(d)
 put(d.w,0,1,'berry')
 s.order(0,1,'hand');play(s,1.8)
 assert.equal(d.inv.fruit,1)
 const o=at(d.w,0,1);o.ready=d.time+.1
 play(s,3);assert.equal(o.t,'bush')
 d.inv.fruit=4;d.inv.veg=1;d.p.hunger=15
 for(let i=0;i<2;i++){s.eat('fruit');play(s,1.4)}
 assert.equal(s.watch.stale('fruit'),true)
 const before=d.p.hunger
 s.eat('fruit');play(s,1.4);assert.ok(d.p.hunger-before<6&&d.p.hunger>before)
 s.eat('veg');play(s,1.4);assert.ok(!s.watch.stale('fruit'))
})
