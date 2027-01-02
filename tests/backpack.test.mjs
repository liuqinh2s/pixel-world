import {demolish} from './hammer-helper.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {session,newGame,loadData,saveData} from '../dist/game.js'
import {condition,life} from '../dist/gear.js'
import {organize} from '../dist/backpack.js'
import {key,cell,put,at} from '../dist/world.js'

const resume=d=>loadData(saveData(d))
function play(d=newGame(731)){
 const events=[],s=session(d,(kind,e)=>events.push([kind,e]))
 const run=(seconds,input)=>{for(let i=0;i<Math.round(50*seconds);i++)s.tick(.02,input)}
 function act(...args){
  s.order(...args)
  for(let i=0;i<850&&(s.job||s.target);i++)s.tick(.02)
  assert.equal(s.target,null)
 }
 return {d,s,act,events,run}
}
test('from nothing to axe, natural drops need a tap, one tree gives one group',()=>{
 const {s,d,events,act,run}=play()
 assert.deepEqual(d.inv,{});assert.equal(d.p.water,0);assert.equal(d.p.umbrella,false)
 assert.equal(s.craft('axe'),false);assert.equal(s.craft('boat'),false)
 assert.ok(!s.supply&&!s.mend)
 for(const id of ['hand','pick','axe','shovel'])act(-2,-1,id)
 assert.equal(at(d.w,-2,-1).hits,undefined)
 assert.equal(events.filter(([t,e])=>t==='say'&&e.text.includes('橡树')).length,4)
 act(2,0);act(0,-2)
 assert.ok(s.craft('axe'));assert.equal(d.inv.stick,2);assert.equal(d.inv.flint,1);assert.equal(d.inv.stone,2)
 act(-2,-1);assert.equal(d.falls.length,0)
 act(-2,-1,'axe');assert.equal(condition(d,'axe'),life('axe')-3)
 run(2);assert.equal(d.loot.filter(o=>!o.manual).length,5)
 const item=d.loot[1]
 s.approach(Math.round(item.x),Math.round(item.y));run(5)
 assert.equal(d.loot.filter(o=>!o.manual).length,5);assert.equal(d.inv.wood,undefined)
 s.collect(item);run(2);s.collect(item);run(2)
 assert.equal(d.loot.filter(o=>!o.manual).length,0);assert.equal(d.inv.wood,4);assert.equal(d.inv.acorn,1)
})
test('two identical axes keep individual wear when dragged out, left, reloaded and picked up',()=>{
 const {s,d,act,run}=play()
 act(2,0);act(0,-2);s.craft('axe');s.craft('axe');act(-2,-1,'axe')
 assert.equal(condition(d,'axe'),33)
 assert.ok(s.discard('axe',1,1));assert.equal(condition(d,'axe'),36)
 assert.ok(s.discard('axe',1,1));assert.equal(d.inv.axe,0)
 assert.equal(s.discard('axe',1,1),false)
 run(9)
 const a=play(resume(d)),one=a.d.loot.find(o=>o.unit?.left===33)
 a.s.collect(one);a.run(3)
 assert.equal(a.d.inv.axe,1);assert.equal(condition(a.d,'axe'),33)
 assert.equal(a.d.loot.filter(o=>o.unit).length,1)
 a.s.collect(one);a.run(3);assert.equal(a.d.inv.axe,1)
 a.s.collect(a.d.loot.find(o=>o.unit));a.run(3)
 assert.deepEqual(a.d.kit.axe.map(i=>i.left),[33,36])
})
test('last axe contact can break in mid-tree with no free hits or accidental reset',()=>{
 const d=newGame(671);d.inv.axe=1;d.kit.axe.push({left:1});put(d.w,1,0,'birch')
 const {s,act,run}=play(d)
 s.order(1,0,'axe');run(.2);s.stop();assert.equal(condition(d,'axe'),1)
 act(1,0,'axe');assert.equal(at(d.w,1,0).hits,1);assert.equal(d.inv.axe,0)
 const a=play(resume(d))
 a.act(1,0,'axe');assert.equal(at(a.d.w,1,0).hits,1)
 a.act(2,0);a.act(0,-2);a.s.craft('axe');a.act(1,0,'axe')
 assert.equal(condition(a.d,'axe'),34);assert.equal(a.d.falls.length,1)
})
test('second shovel strike creates exactly one block, no bypass with sod, no second refund',()=>{
 const {s,d,act}=play()
 act(1,0,'shovel');act(1,0,'channel');assert.equal(cell(d.w,1,0),1)
 act(2,0);act(0,-2);act(1,-1);put(d.w,0,1,'bench',{unit:{left:3}});assert.ok(s.craft('rope'));assert.ok(s.craft('shovel'))
 act(1,0,'shovel');assert.equal(d.inv.sod1,1);assert.equal(d.inv.cube,undefined)
 act(1,0,'shovel');assert.equal(d.inv.cube,1);assert.ok(d.w.eco.cuts[key(1,0)])
 act(1,0,'shovel');assert.equal(d.inv.cube,1);assert.equal(condition(d,'shovel'),46)
 act(1,0,'sod1');assert.equal(d.inv.sod1,1)
 act(1,0,'cube');act(1,0,'cube');assert.equal(d.inv.cube,0)
 assert.equal(cell(d.w,1,0),7);assert.ok(!d.w.eco.cuts[key(1,0)])
 act(1,0,'sod1');assert.equal(cell(d.w,1,0),1)
})
test('one seed, no cheats: workbench, rod, can, umbrella and boat from gathering',()=>{
 const {s,d,act,run}=play()
 for(const [x,y] of [[2,0],[0,-2],[-1,-3],[2,-3],[3,3],[3,1],[1,-1],[1,3],[0,4],[4,0],[-2,0]])act(x,y)
 assert.ok(s.craft('axe'));assert.ok(s.craft('pick'));assert.ok(!s.craft('bench'));assert.ok(!s.craft('rod'))
 act(0,3,'pick');s.collect(d.loot.find(o=>o.id==='gold'));run(3)
 act(-10,1);assert.equal(d.inv.silk,2)
 for(const [x,y] of [[-2,-1],[3,-1],[4,1],[1,-3]]){
  act(x,y,'axe');run(2);s.collect(d.loot.find(o=>o.id==='wood'));run(3)
 }
 // A full bag leaves a usable research table on the ground.
 assert.ok(s.craft('bench'))
 assert.ok(!d.inv.bench)
 const item=d.loot.find(a=>a.id==='bench'&&a.spill)
 assert.equal(item.unit.left,24)
 for(const id of ['daisy','reedRoot','carrotSeed'])assert.ok(s.discard(id,0,0))
 s.collect(item);run(3)
 assert.equal(d.inv.bench,1)
 act(1,0,'bench')
 const b=at(d.w,1,0)
 assert.equal(b.t,'bench')
 act(4,-1);s.approach(0,0);run(3)
 for(const id of ['can','umbrella','rope','rod','boat'])assert.ok(s.craft(id),id)
 assert.equal(b.unit.left,24);assert.ok(!s.recover)
 assert.equal(at(d.w,1,0).unit.left,24)
 demolish(s,b);assert.ok(!d.inv.bench)
 assert.ok(d.loot.some(o=>o.id==='stone'))
 assert.ok(saveData(d).length<150000)
})
test('a worn legacy bench remains usable after both successful and rejected crafts',()=>{
 const d=newGame(731)
 d.inv.bench=1;d.kit.bench.push({left:1})
 const {s,act}=play(d)
 act(1,0,'bench');const b=at(d.w,1,0)
 assert.ok(!s.craft('rod'));assert.equal(b.unit.left,1)
 Object.assign(d.inv,{stick:4,silk:2,rope:1});assert.ok(s.craft('rod'))
 assert.equal(at(d.w,1,0),b);assert.equal(b.unit.left,1);assert.ok(!s.craft('rod',b))
 assert.equal(d.inv.rod,1);assert.equal(d.inv.stick,3);assert.ok(d.p.learned.includes('rod'))
 s.cast({x:1,y:1});assert.equal(condition(d,'rod'),24)
 s.cast({x:-3,y:1});for(let i=0;!s.fishing&&i<200;i++)s.tick(.02)
 assert.ok(s.fishing);assert.equal(condition(d,'rod'),23)
})
test('a can starts dry, water and wear stay on the dropped can',()=>{
 const d=newGame(731);d.inv.can=1
 const {s,act,run}=play(d)
 act(0,1,'can');assert.equal(condition(d,'can'),48)
 act(-3,1,'can');assert.equal(d.p.water,3)
 act(0,1,'can');assert.equal(d.p.water,2);assert.equal(condition(d,'can'),47)
 s.discard('can',2,2);run(2);assert.equal(d.p.water,0)
 const a=play(resume(d))
 a.s.collect(a.d.loot[0]);a.run(2)
 assert.equal(a.d.p.water,2);assert.equal(condition(a.d,'can'),47)
})
test('eating commits only on bite, cancellation, repeat tap and save are safe',()=>{
 const {s,d,run,act}=play()
 act(-1,1);s.eat('fruit');run(.38);assert.equal(d.inv.fruit,1)
 run(.05,[1,0]);assert.equal(s.job,null)
 s.eat('fruit');s.eat('fruit');assert.equal(s.job.mode,'eat')
 run(.74);assert.equal(d.inv.fruit,0);assert.equal(d.stats.eaten,1)
 const a=play(resume(d));a.run(1.2);assert.equal(a.d.inv.fruit,0)
 run(.5);assert.equal(s.job,null);assert.equal(d.inv.fruit,0)
})
test('umbrella shields rain, wears outdoors, can be put down and persists on reload',()=>{
 const d=newGame(731);d.inv.umbrella=1;d.time=85;d.started=true
 const {s,run}=play(d)
 assert.ok(s.sky.wet)
 d.p.umbrella=true;const m=d.p.mind
 run(2);assert.ok(d.p.mind>m);assert.ok(Math.abs(condition(d,'umbrella')-178)<.01)
 const a=play(resume(d));assert.equal(a.d.p.umbrella,true)
 a.d.p.umbrella=false;const v=condition(a.d,'umbrella')
 a.run(5);assert.ok(a.d.p.mind<m);assert.equal(condition(a.d,'umbrella'),v)
 a.d.p.umbrella=true;a.d.kit.umbrella[0].left=.01;a.run(.1)
 assert.equal(a.d.inv.umbrella,0);assert.equal(a.d.p.umbrella,false)
})
test('hand-placed inventory slots stay in place when another item is used up',()=>{
 const d=newGame(731)
 Object.assign(d.inv,{wood:4,fruit:2,stone:1});d.slots=['fruit','','wood','stone']
 organize(d);d.inv.fruit=0;d.inv.can=1;organize(d)
 assert.deepEqual(d.slots,['can','','wood','stone'])
 assert.deepEqual(resume(d).slots,d.slots)
})
