import test from 'node:test'
import assert from 'node:assert/strict'
import {session,newGame,saveData,loadData,DAY,NIGHT} from '../dist/game.js'
import {cell,pass,put,at,setProjection} from '../dist/world.js'
import {mooring,afloat,catchCount,startFishing} from '../dist/lake.js'
function run(s,t){for(let i=0;i<Math.round(t*50);i++)s.tick(.02)}
function until(s,fn,max=500){
 for(let i=0;i<max&&!fn();i++)s.tick(.02)
 assert.ok(fn(),'event did not arrive')
}
const restore=d=>loadData(saveData(d))
test('unobstructed fishing waters are reachable for 64 seeds',()=>{
 for(let i=0;i<64;i++){
  const {w,p}=newGame(i+1),f=mooring(w,p)
  assert.ok(f&&pass(w,f.shore.x,f.shore.y)&&!cell(w,f.bob.x,f.bob.y))
 }
})
test('craft the boat at a real bench, launch, save mid-voyage and land again',()=>{
 const d=newGame(731),s=session(d)
 assert.ok(!d.inv.boat&&!s.supply&&!s.visit&&!s.mend)
 Object.assign(d.inv,{wood:12,fiber:4,stone:4,gold:1})
 assert.equal(s.craft('boat'),false)
 assert.ok(s.craft('bench'));s.order(1,0,'bench');until(s,()=>!!at(d.w,1,0))
 assert.ok(s.craft('boat'))
 assert.equal(at(d.w,1,0).unit.left,24);assert.equal(d.inv.wood,0)
 assert.ok(afloat(d.w,-3,1));s.order(-3,1,'boat');until(s,()=>d.p.aboard)
 assert.ok(!s.discard('boat',1,0));assert.ok(!cell(d.w,d.p.x,d.p.y))
 const e=restore(d),after=session(e)
 assert.equal(e.p.aboard,true)
 after.order(-4,2);until(after,()=>!after.target)
 assert.equal(e.p.x,-4);assert.equal(e.p.y,2)
 after.order(-2,1);until(after,()=>!e.p.aboard)
 assert.equal(e.kit.boat[0].left,19);assert.ok(pass(e.w,e.p.x,e.p.y))
})
const angler=seed=>{const d=newGame(seed);d.inv.rod=1;return d}
test('casting, timing a bite and following the green zone increments the right record once',()=>{
 for(const iso of [true,false]){
  setProjection(iso)
  const d=angler(731),s=session(d)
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
 const d=angler(125),s=session(d)
 s.cast();run(s,8);assert.equal(s.fishing,null)
 s.cast();until(s,()=>s.fishing?.phase==='bite')
 s.reel(true);run(s,20);assert.equal(s.fishing,null)
 s.cast();until(s,()=>!!s.fishing);s.tick(.02,[1,0])
 assert.equal(s.fishing,null);assert.equal(catchCount(d.inv),0)
 assert.equal(d.log.landed,0)
})
test('rare fish needs rain or darkness, retired ship upgrades do not affect the catch window',()=>{
 const d=newGame(552),bob={x:-3,y:5}
 let night=0,rain=0
 for(let i=0;i<80;i++){
  d.time=i
  assert.notEqual(startFishing(d,{},bob,false).fish,'moonfish')
  night+=Number(startFishing(d,{},bob,true).fish==='moonfish')
  rain+=Number(startFishing(d,{wet:true},bob,false).fish==='moonfish')
 }
 assert.ok(night>rain&&rain>0)
 const f=startFishing(d,{},bob,false);d.log.tier=3
 assert.equal(startFishing(d,{},bob,false).zone,f.zone)
})
test('early taps are harmless, a timed second tap grants one bonus and ends the job',()=>{
 for(const t of ['oak','rock']){
  const d=newGame(731),id=t==='oak'?'axe':'pick';d.inv[id]=1
  const s=session(d)
  put(d.w,1,0,t)
  s.order(1,0,id);run(s,.1);s.order(1,0,id)
  assert.ok(!s.job.perfect)
  run(s,.18);s.order(1,0,id);s.order(1,0,id);run(s,.8)
  assert.equal(s.job,null)
  assert.equal(d.inv[t==='oak'?'wood':'stone'],undefined)
  assert.equal(d.falls.length,t==='oak'?1:0)
  run(s,3.5)
  assert.equal(d.loot.length,t==='oak'?6:9)
  const total=id=>(d.inv[id]||0)+d.loot.filter(item=>item.id===id).length
  assert.equal(total(t==='oak'?'wood':'stone'),t==='oak'?5:6)
  assert.equal(total('acorn'),t==='oak'?1:0)
 }
})
test('no free steel upgrade, three contacts and wear both survive reload',()=>{
 const d=newGame(731);d.inv.axe=1;const s=session(d)
 d.log.tier=3;put(d.w,1,0,'oak');s.order(1,0,'axe');run(s,.4)
 assert.equal(at(d.w,1,0).hits,1)
 const e=restore(d),next=session(e);next.order(1,0,'axe');run(next,.4)
 assert.equal(at(e.w,1,0).hits,2);run(next,.7)
 assert.equal(at(e.w,1,0).t,'stump');assert.equal(e.kit.axe[0].left,33)
})
test('a fed rabbit leaves dropped wood alone, keeps the scarf on reload, heads home at sunrise',()=>{
 const d=newGame(731),s=session(d)
 d.inv.fruit=2;s.feed({x:1,y:0,seed:7},'fruit')
 s.feed({x:1,y:0,seed:7},'fruit');assert.equal(d.inv.fruit,1)
 d.loot.push({x:2,y:0,ox:2,oy:0,id:'wood',start:0,slot:0})
 run(s,1);assert.equal(d.loot.length,1)
 const e=restore(d),after=session(e)
 assert.ok(e.log.pet.friend);run(after,3)
 assert.equal(e.loot.length,1);assert.equal(e.inv.wood,undefined)
 after.collect(e.loot[0]);run(after,2);assert.equal(e.inv.wood,1)
 e.time=DAY;run(after,.1);assert.equal(e.log.pet,undefined)
})
test('unlit nights allow a timed repulse, a crafted torch protects the traveller',()=>{
 const d=newGame(98),s=session(d)
 d.started=true;d.time=NIGHT
 run(s,5.3);assert.ok(s.shades.length)
 const mind=d.p.mind;assert.ok(s.repelNight());assert.equal(d.p.mind,mind-3)
 assert.ok(!s.repelNight())
 Object.assign(d.inv,{stick:2,fiber:2});assert.ok(s.craft('torch'));s.lightTorch();run(s,15)
 assert.equal(s.shades.length,0);assert.ok(s.lit);assert.equal(d.p.hp,100)
})
test('archives predating the harbor keep their world without awarding a repair',()=>{
 const d=newGame(731),old=JSON.parse(saveData(d))
 delete old.log;old.inv.wood=11
 const e=loadData(JSON.stringify(old))
 assert.equal(e.log.tier,undefined);assert.equal(e.inv.wood,11);assert.deepEqual(e.w.tiles,d.w.tiles)
})
