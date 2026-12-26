import test from 'node:test'
import assert from 'node:assert/strict'
import {session,newGame,saveData,loadData,DAY,NIGHT} from '../dist/game.js'
import {cell,pass,put,at,setProjection} from '../dist/world.js'
import {vessel,berth,mooring,boatEnabled,repairCost,catchCount,startFishing} from '../dist/lake.js'
function run(s,t){for(let i=0;i<Math.round(t*50);i++)s.tick(.02)}
function until(s,fn,max=500){
 for(let i=0;i<max&&!fn();i++)s.tick(.02)
 assert.ok(fn(),'event did not arrive')
}
const restore=d=>loadData(saveData(d))
test('starter berth and unobstructed waters are reachable for 64 seeds',()=>{
 for(let i=0;i<64;i++){
  const {w,p}=newGame(i+1),dock=berth(w,p),f=mooring(w,p)
  assert.ok(dock&&pass(w,dock.x,dock.y))
  assert.ok(Math.hypot(dock.x-vessel.x,dock.y-vessel.y)<5.7)
  assert.ok(f&&pass(w,f.shore.x,f.shore.y)&&!cell(w,f.bob.x,f.bob.y))
 }
})
test('boats use exact supplies, combine species, retain milestones and resupply once per day',()=>{
 const d=newGame(731),events=[],s=session(d,t=>events.push(t))
 s.visit();until(s,()=>events.includes('boat'))
 d.inv.wood=6;s.mend();assert.equal(d.log.tier,0);assert.equal(d.inv.wood,6)
 Object.assign(d.inv,{fiber:5,stone:4,herb:2})
 s.mend();assert.equal(d.log.tier,1);assert.equal(d.inv.wood,4)
 s.mend();assert.equal(d.log.tier,2);assert.ok(boatEnabled(d))
 d.inv.perch=2;s.mend();assert.equal(d.inv.perch,2)
 d.inv.carp=1;d.inv.moonfish=1
 assert.deepEqual(repairCost(d),{herb:2,fiber:3,perch:2,carp:1})
 s.mend();s.mend();assert.equal(d.inv.moonfish,1);assert.equal(catchCount(d.inv),1)
 assert.equal(d.log.tier,3);assert.equal(d.inv.wood,1)
 s.supply();s.supply();assert.equal(d.inv.wood,4)
 const next=restore(d),after=session(next)
 after.supply();assert.equal(next.log.delivered,1)
 next.time=DAY;after.supply();assert.equal(next.log.delivered,2);assert.equal(next.inv.wood,7)
})
test('casting, timing a bite and following the green zone increments the right record once',()=>{
 for(const iso of [true,false]){
  setProjection(iso)
  const d=newGame(731),s=session(d)
  s.cast();until(s,()=>s.fishing?.phase==='bite')
  const {fish,size}=s.fishing
  s.reel(true);assert.equal(s.fishing.phase,'fight')
  for(let i=0;i<100&&s.fishing;i++){
   s.reel(s.fishing.level<s.fishing.goal);run(s,.10)
  }
  s.reel(true);run(s,1)
  assert.equal(s.fishing,null);assert.equal(d.log.landed,1);assert.equal(d.inv[fish],1)
  assert.equal(restore(d).log.record[fish],size)
 }
})
test('leaving a bite, missing the zone or walking away gives no fish',()=>{
 const d=newGame(125),s=session(d)
 s.cast();run(s,8);assert.equal(s.fishing,null)
 s.cast();until(s,()=>s.fishing?.phase==='bite')
 s.reel(true);run(s,20);assert.equal(s.fishing,null)
 s.cast();until(s,()=>!!s.fishing);s.tick(.02,[1,0])
 assert.equal(s.fishing,null);assert.equal(catchCount(d.inv),0)
 assert.equal(d.log.landed,0)
})
test('rare fish needs rain or darkness, repairs widen the catch window',()=>{
 const d=newGame(552),bob={x:-3,y:5}
 let night=0,rain=0
 for(let i=0;i<80;i++){
  d.time=i
  assert.notEqual(startFishing(d,{},bob,false).fish,'moonfish')
  night+=Number(startFishing(d,{},bob,true).fish==='moonfish')
  rain+=Number(startFishing(d,{wet:true},bob,false).fish==='moonfish')
 }
 assert.ok(night>rain&&rain>0)
 const f=startFishing(d,{},bob,false);d.log.tier++
 assert.ok(startFishing(d,{},bob,false).zone>f.zone)
})
test('early taps are harmless, a timed second tap grants one bonus and ends the job',()=>{
 for(const t of ['oak','rock']){
  const d=newGame(731),s=session(d)
  put(d.w,1,0,t)
  s.order(1,0);run(s,.1);s.order(1,0)
  assert.ok(!s.job.perfect)
  run(s,.18);s.order(1,0);s.order(1,0);run(s,.8)
  assert.equal(s.job,null)
  assert.equal(d.inv[t==='oak'?'wood':'stone'],1)
  assert.equal(d.falls.length,t==='oak'?1:0)
  run(s,3.5)
  // Drops within reach have already flown into the bag.
  const total=id=>(d.inv[id]||0)+d.loot.filter(item=>item.id===id).length
  assert.equal(total(t==='oak'?'wood':'stone'),5)
  assert.equal(total('acorn'),t==='oak'?1:0)
 }
})
test('steel tools require two contacts, including reload between swings',()=>{
 const d=newGame(731),s=session(d)
 d.log.tier=3;put(d.w,1,0,'oak');s.order(1,0);run(s,.4)
 assert.equal(at(d.w,1,0).hits,1)
 const e=restore(d),next=session(e);next.order(1,0);run(next,.4)
 assert.equal(at(e.w,1,0).t,'stump')
})
test('a fed rabbit gathers dropped wood, keeps the scarf on reload, heads home at sunrise',()=>{
 const d=newGame(731),s=session(d)
 d.inv.fruit=2;s.feed({x:1,y:0,seed:7})
 s.feed({x:1,y:0,seed:7});assert.equal(d.inv.fruit,1)
 d.loot.push({x:2,y:0,ox:2,oy:0,id:'wood',start:0,slot:0})
 run(s,1);assert.equal(d.loot.length,1)
 const e=restore(d),after=session(e)
 assert.ok(e.log.pet.friend);run(after,3)
 assert.equal(e.loot.length,0);assert.equal(e.inv.wood,1)
 e.time=DAY;run(after,.1);assert.equal(e.log.pet,undefined)
})
test('unlit nights allow a timed repulse, restored lantern protects starting clearing',()=>{
 const d=newGame(98),s=session(d)
 d.started=true;d.time=NIGHT
 run(s,5.3);assert.ok(s.shades.length)
 const mind=d.p.mind;assert.ok(s.repelNight());assert.equal(d.p.mind,mind-3)
 assert.ok(!s.repelNight())
 d.log.tier=2;run(s,15)
 assert.equal(s.shades.length,0);assert.ok(s.lit);assert.equal(d.p.hp,100)
})
test('archives predating the harbor keep their world without awarding a repair',()=>{
 const d=newGame(731),old=JSON.parse(saveData(d))
 delete old.log;old.inv.wood=11
 const e=loadData(JSON.stringify(old))
 assert.equal(e.log.tier,0);assert.equal(e.inv.wood,11);assert.deepEqual(e.w.tiles,d.w.tiles)
})
