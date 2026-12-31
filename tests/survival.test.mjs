import test from 'node:test'
import assert from 'node:assert/strict'
import {session,newGame,saveData,loadData,recipes,NIGHT,DAY} from '../dist/game.js'
import {at,put,key,cell,pass,hash} from '../dist/world.js'
import {condition,storeItem} from '../dist/gear.js'
import {crops,harvestFor} from '../dist/seasons.js'
import {vein} from '../dist/materials.js'

function clearing(time=0,season=0){
 const d=newGame(731,season),w=d.w
 for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++){
  const k=key(x,y);w.tiles[k]=w.edits[k]=1;delete w.nodes[k]
 }
 d.time=time;d.started=true
 return d
}
const copy=d=>loadData(saveData(d,true))
function play(d){
 const events=[],s=session(d,(t,o)=>events.push([t,o]))
 const run=n=>{for(let i=0;i<Math.round(n*50);i++)s.tick(.02)}
 function finish(){for(let i=0;i<800&&(s.target||s.job);i++)s.tick(.02);assert.ok(!s.target&&!s.job)}
 function act(...a){s.order(...a);finish()}
 return {s,events,run,act,finish}
}
test('a contiguous fire front crosses a diagonal to a structure and clears its home; one empty row breaks the chain',()=>{
 const d=clearing(),w=d.w
 d.inv.torch=1
 put(w,1,0,'oak');put(w,2,1,'grass');put(w,3,1,'tent');d.home=key(3,1)
 put(w,5,1,'pine');put(w,4,2,'fire',{fuel:10})
 const {act,run}=play(d)
 act(1,0,'torch');run(2)
 assert.equal(at(w,2,1).burn.lit,false)
 const e=copy(d),p=play(e);p.run(11)
 assert.ok(at(e.w,3,1).burn.lit)
 p.run(17);assert.equal(e.home,null)
 assert.ok(at(e.w,3,1).charred);assert.ok(!at(e.w,5,1).burn)
 assert.ok(!p.s.eco.bright(3,1,false));assert.equal(at(e.w,4,2).t,'fire')
})
test('burning bridges carry fire, then collapse and displace a stranded traveller',()=>{
 const d=clearing(),w=d.w
 w.tiles[key(1,0)]=w.edits[key(1,0)]=8
 put(w,2,0,'lamp',{off:true})
 d.inv.torch=1
 const {act,run}=play(d)
 act(1,0,'torch');d.p.x=1;run(15)
 assert.equal(cell(w,1,0),0);assert.ok(pass(w,d.p.x,d.p.y));assert.ok(at(w,2,0).burn)
})
test('two ignitions during a single sunny stretch, including a planted tree, and bare hand response',()=>{
 const d=clearing(0,1),w=d.w
 const a=put(w,2,0,'oak',{planted:0})
 const {act,run}=play(d);run(33)
 assert.equal(a.burn.lit,false)
 act(2,0);assert.ok(!a.burn);assert.equal(d.p.hp,95)
 const b=put(w,-2,0,'bench',{unit:{left:24}})
 run(25);put(w,2,0,'rock');assert.ok(!b.burn)
 run(7);assert.equal(b.burn.lit,false)
 run(8);assert.ok(b.burn.lit);assert.ok(d.time<DAY)
})
test('a sprinkler fires a real projectile, respects range and fuel, and reloads mid-flight',()=>{
 const d=clearing(),w=d.w
 const machine=put(w,0,1,'sprinkler',{off:true,fuel:0})
 put(w,1,0,'grass');put(w,5,1,'oak')
 Object.assign(d.inv,{torch:1,wood:1})
 const {s,act}=play(d)
 s.toggleMachine(machine);assert.ok(machine.off)
 assert.ok(s.fuel(machine,'wood'));s.toggleMachine(machine);act(1,0,'torch')
 assert.ok(machine.shot&&at(w,1,0).burn)
 const z=copy(d),p=play(z);p.run(1)
 assert.ok(!at(z.w,1,0).burn);assert.ok(z.w.eco.soil[key(1,0)].wet>40)
 p.act(5,1,'torch');p.run(2);assert.ok(at(z.w,5,1).burn.lit)
 const f=at(z.w,0,1);assert.ok(f.fuel<105);f.fuel=.02;p.run(.1);assert.equal(f.fuel,0)
})
test('wet fuel rates agree in real time and during a sleep skip; overfilled campfires spread',()=>{
 for(const [season,time,rate] of [[0,3,1],[0,87,1.5],[1,87,2.25]]){
  const d=clearing(time,season),f=put(d.w,1,0,'fire',{fuel:300});d.p.torch=40
  const {run}=play(d);run(4)
  assert.ok(Math.abs(f.fuel-300+4*rate)<.01);assert.ok(Math.abs(d.p.torch-40+4*rate)<.01)
 }
 const d=clearing(87,0),f=put(d.w,1,0,'fire',{fuel:300})
 const {s}=play(d);s.nap();assert.ok(Math.abs(f.fuel-249)<.1)
 const z=clearing();put(z.w,1,0,'campfire',{fuel:130});const grass=put(z.w,2,0,'grass')
 play(z).run(5);assert.ok(grass.burn.lit)
})
test('wetness chills, slipping interrupts a strike without duplicating a tool and preserves wear',()=>{
 const d=clearing(84);d.inv.axe=1
 const {act,run,s,finish}=play(d);run(16)
 assert.ok(d.p.wet>=35&&d.p.heat<40)
 const tree=put(d.w,1,0,'pine')
 let n=1;while(hash(n,d.w.seed,17)>.1)n++
 d.p.swings=n-1;d.kit.axe[0].left=8;act(1,0,'axe')
 assert.equal(d.inv.axe,0);assert.ok(!tree.hits);const b=d.loot.find(a=>a.id==='axe')
 assert.equal(b.unit.left,8);s.collect(b);finish();s.collect(b);finish()
 assert.equal(condition(d,'axe'),8);assert.equal(d.inv.axe,1)
 const before=d.p.wet;storeItem(d,'fire',1);act(-1,0,'fire');run(5);assert.ok(d.p.wet<before)
})
test('hand gathering gives no vegetable seeds; perching birds can leave actual seed, except in winter',()=>{
 const d=clearing();const {s,act,run,finish}=play(d)
 for(const id of ['grass','reed','berry','flower','mush']){put(d.w,1,0,id);act(1,0)}
 assert.equal(d.inv.rush,3);assert.ok(!Object.keys(d.inv).some(k=>k.endsWith('Seed')))
 run(19);const seed=d.loot.find(o=>o.wild&&o.id==='seed')
 assert.ok(seed);s.collect(seed);finish()
 put(d.w,1,0,'bed',{moist:0,growth:0});act(1,0,'seed')
 assert.ok(crops[at(d.w,1,0).crop]);assert.equal(d.inv.seed,0)
 const cold=clearing(43,3);play(cold).run(32)
 assert.ok(!cold.loot.some(o=>o.id==='seed'))
})
test('bait to bird to cage to specific seeds has no repeatable free exchange',()=>{
 const d=clearing();Object.assign(d.inv,{seed:1,tomato:1})
 const trap=put(d.w,3,0,'trap'),cage=put(d.w,0,1,'cage')
 const {s,act,run}=play(d)
 act(3,0,'seed');act(0,0);run(17);assert.ok(trap.bird&&!trap.bait)
 act(3,0);s.takeBird(trap);s.takeBird(trap);assert.equal(d.inv.bird,1)
 act(0,1,'bird');assert.ok(cage.bird);act(0,1,'tomato');act(0,1,'tomato')
 assert.equal(d.inv.tomatoSeed,2);assert.equal(d.inv.tomato,0)
})
test('wild hives give no free honey, breaking one draws defenders and leaves a single comb',()=>{
 const d=clearing(),h=put(d.w,1,0,'hive',{honey:3});d.inv.axe=1
 const {act,run,finish,s}=play(d)
 act(1,0);assert.ok(!d.inv.honey);assert.equal(at(d.w,1,0),h)
 act(1,0,'axe');run(1)
 assert.ok(d.w.eco.swarm.length&&d.p.hp<100);assert.ok(!at(d.w,1,0))
 const b=d.loot.find(o=>o.id==='comb');s.collect(b);finish();s.collect(b);finish()
 assert.equal(d.inv.comb,1);assert.equal(d.inv.honey,3)
})
test('expedition resources exist and the two tiers use real ingredients; knowledge persists away from the bench',()=>{
 const d=newGame(731)
 const ore=Object.values(d.w.nodes).filter(o=>o.t==='rock').map(o=>vein(d.w,o.x,o.y))
 for(const id of ['ice','gear','gold'])assert.ok(ore.filter(v=>v===id).length>=5)
 const z=clearing(),w=z.w;put(w,1,0,'bench',{unit:{left:24}})
 Object.assign(z.inv,{wood:16,stone:18,gold:8,gear:2,ice:15})
 const {s,act}=play(z)
 for(const id of ['board','cut','circuit'])for(let i=0;i<(id==='cut'?6:4);i++)assert.ok(s.craft(id))
 assert.ok(s.craft('lab'));assert.ok(!s.craft('sprinkler'))
 act(0,1,'lab');assert.ok(s.craft('sprinkler'));assert.equal(z.inv.ice,0)
 const e=copy(z);e.p.x=6;const p=play(e);assert.ok(!p.s.benchNear())
 assert.ok(p.s.canLearn('sprinkler'));assert.ok(!p.s.canLearn('apiary'))
 assert.deepEqual(recipes.apiary.cost,{board:2,bee:4,comb:1})
})
test('a lethal night attack spills stacks once; reloading during collapse, travelling as a ghost, reviving and recovering are atomic',()=>{
 const d=clearing(NIGHT);d.p.hp=39;Object.assign(d.inv,{can:1,axe:2,wood:16})
 const {run,events}=play(d)
 d.kit.axe[0].left=13;d.p.water=d.kit.can[0].water=2
 for(let i=0;i<500&&!d.dead;i++)run(.02)
 assert.ok(d.dead&&d.p.spirit);assert.equal(d.inv.axe,0)
 assert.ok(events.some(([k,o])=>k==='sound'&&o.id==='collapse'))
 const z=copy(d),p=play(z);p.run(4)
 assert.equal(z.loot.filter(o=>o.grave).length,3);assert.ok(p.events.some(([k,o])=>k==='sound'&&o.id==='ghost'))
 p.s.tick(.2,[1,0]);assert.ok(z.p.x>0);z.p.spirit.returning=true;p.run(2)
 assert.ok(!z.dead&&!z.p.spirit&&!z.inv.wood);assert.equal(p.s.day(),2)
 const b=z.loot.find(o=>o.grave);p.s.collect(b);p.finish();p.s.collect(b);p.finish()
 assert.equal(z.inv.wood,16);assert.deepEqual(z.kit.axe.map(v=>v.left),[13,36]);assert.equal(z.p.water,2)
 assert.ok(!z.loot.some(o=>o.grave))
})
test('field estimate and actual harvest agree, seeds require pollination',()=>{
 for(const pollinated of [false,true]){
  const d=clearing(),bed=put(d.w,1,0,'ripe',{crop:'corn',growth:1,moist:10,pollinated})
  const forecast=harvestFor(bed)
  assert.deepEqual(forecast,pollinated?{count:5,seeds:1}:{count:4,seeds:0})
  const {act}=play(d);act(1,0)
  assert.equal(d.inv.corn,forecast.count)
  assert.equal(d.inv.cornSeed||0,forecast.seeds)
  assert.equal(at(d.w,1,0).t,'bed')
 }
})
test('wooden refining benches can burn, lose prototype access, and be saved with ice',()=>{
 const d=clearing(),bench=put(d.w,1,0,'lab')
 Object.assign(d.inv,{ice:1,torch:1})
 const {s,act}=play(d)
 assert.ok(s.canLearn('cage'));act(1,0,'torch');assert.ok(bench.burn.lit)
 assert.ok(!s.canLearn('cage'));act(1,0,'ice')
 assert.ok(!bench.burn);assert.ok(s.canLearn('cage'));assert.equal(d.inv.ice,0)
})
