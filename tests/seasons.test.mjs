import test from 'node:test'
import assert from 'node:assert/strict'
import {session,newGame,loadData,saveData,FALL,DAY,ARCHIVE} from '../dist/game.js'
import {at,put,pass,key,setProjection} from '../dist/world.js'
import {dishes,matchDish,crops,climate,PERIOD,weatherNames} from '../dist/seasons.js'
import {bounce,fallPose} from '../dist/effects.js'

function play(s,seconds){for(let i=0;i<Math.round(seconds*50);i++)s.tick(.02)}
function order(s,...args){
 s.order(...args)
 for(let i=0;s.target&&i<700;i++)s.tick(.02)
 assert.equal(s.target,null)
}
const restore=d=>loadData(saveData(d))

test('interrupt after impact, reload mid-fall and mid-bounce, gather only once',()=>{
 const d=newGame(123),events=[]
 put(d.w,1,0,'oak');d.inv.axe=1;d.inv.shovel=1
 const s=session(d,(type,o)=>events.push([type,o]))
 s.order(1,0,'axe');play(s,.4);s.stop()
 assert.equal(at(d.w,1,0).hits,1);assert.equal(d.falls.length,0)
 const e=restore(d),a=session(e,(type,o)=>events.push([type,o]))
 order(a,1,0,'axe')
 assert.equal(events.filter(([k,o])=>k==='burst'&&o.t==='oak').length,3)
 assert.equal(events.filter(([k,o])=>k==='sound'&&o.id==='creak').length,1)
 const f=e.falls[0];assert.equal(f.sign,1)
 assert.equal(fallPose(f,f.start),0)
 assert.ok(Math.abs(fallPose(f,f.start+FALL)-Math.PI/2)<.005)
 assert.ok(a.check(1,0,'dig'));assert.equal(e.loot.length,0)
 const g=restore(e),b=session(g)
 play(b,1.3);assert.equal(g.falls.length,0);assert.equal(g.loot.length,5)
 assert.deepEqual(g.loot.map(o=>o.id),['wood','wood','wood','wood','acorn'])
 assert.ok(g.loot.every(o=>pass(g.w,o.x,o.y)))
 const h=restore(g),c=session(h);play(c,6)
 assert.equal(h.loot.filter(o=>!o.manual).length,5)
 const first=h.loot[0];c.collect(first);play(c,1.7);c.collect(first);play(c,1)
 assert.equal(h.loot.filter(o=>!o.manual).length,0);assert.equal(h.inv.wood,4);assert.equal(h.inv.acorn,1)
 assert.equal(at(h.w,1,0).t,'stump')
 order(c,1,0,'dig');order(c,1,0,'acorn')
 assert.equal(at(h.w,1,0).tree,'oak');assert.equal(h.inv.acorn,0)
 assert.ok(bounce(.25)[0]>bounce(.7)[0]&&bounce(.7)[0]>bounce(1)[0])
 assert.deepEqual(bounce(2),[0,1])
})

test('rock breaks after three strikes, bouncing loot stays on shore in both views',()=>{
 try{for(const iso of [true,false]){
  setProjection(iso)
  const d=newGame(234),hits=[]
  put(d.w,1,0,'rock');d.inv.pick=1
  for(let i=-2;i<=2;i++)d.w.tiles[key(2,i)]=0
  const s=session(d,(k,o)=>{if(k==='burst'&&o.t==='rock')hits.push(o.last)})
  order(s,1,0,'pick')
  assert.deepEqual(hits,[false,false,true])
  assert.equal(d.loot.length,8);assert.equal(d.inv.stone,undefined)
  assert.ok(d.loot.every(o=>['stone','flint','gold'].includes(o.id)&&pass(d.w,o.x,o.y)))
  s.collect(d.loot[0]);play(s,2)
  assert.equal(d.inv.stone,5);assert.equal(d.inv.gold,2);assert.equal(d.inv.flint,1)
 }}finally{setProjection(false)}
})

test('weather follows the calendar, affects heat, and rain wets plots',()=>{
 const d=newGame(14)
 assert.deepEqual(Array.from({length:5},(_,i)=>climate(d,i*DAY*3).season),[0,1,2,3,0])
 const seen=new Set(Array.from({length:60},(_,i)=>climate(d,i*PERIOD).weather))
 assert.deepEqual(seen,new Set(Object.keys(weatherNames)))
 d.started=true;d.time=83
 const s=session(d),bed=put(d.w,1,0,'bed',{growth:0,moist:0,crop:'veg'})
 play(s,2);s.order(1,0,'can')
 assert.equal(bed.moist,65);assert.equal(d.p.water,0)
 const cold=newGame(14,3),w=session(cold)
 cold.started=true;play(w,60);assert.ok(cold.p.heat<12&&cold.p.hp<100)
 Object.assign(cold.inv,{stick:2,fiber:2});w.craft('torch');w.lightTorch();play(w,15);assert.ok(cold.p.heat>40)
 const summer=newGame(14,1),h=session(summer)
 summer.started=true;play(h,39);assert.ok(summer.p.heat>88)
 put(summer.w,1,0,'oak');h.eco.patch(1,0).wet=100;play(h,10);assert.ok(summer.p.heat<75)
})

test('all five crops grow at different rates, survive saves and return a seed without pollination',()=>{
 for(const [id,c] of Object.entries(crops)){
  const d=newGame(552,c.likes[0]);d.inv[c.seed]=1;d.inv.can=1
  const s=session(d),b=put(d.w,1,0,'bed',{growth:0,moist:0})
  s.plant(b,id);s.plant(b,id);assert.equal(d.inv[c.seed],0)
  order(s,-3,1,'can');assert.equal(d.p.water,3)
  order(s,1,0,'can');assert.equal(d.p.water,2)
  play(s,20);assert.ok(b.growth>0&&b.growth<1)
  const e=restore(d),a=session(e)
  play(a,48);if(at(e.w,1,0).t==='bed')order(a,1,0,'can');play(a,62);assert.equal(at(e.w,1,0).t,'ripe')
  order(a,1,0);assert.equal(e.inv[id],c.yield);assert.equal(e.inv[c.seed],1)
  assert.equal(at(e.w,1,0).crop,undefined)
 }
})

test('recipe order, fallback, fuel, hot food, save and serve once',()=>{
 for(const [id,r] of Object.entries(dishes))if(r.cost){
  let list=Object.entries(r.cost).flatMap(([k,n])=>Array(n).fill(k)).reverse()
  assert.equal(matchDish(list),id);assert.equal(matchDish(list.slice(1)),null)
 }
 assert.equal(matchDish(['mush','herb','veg','herb']),'mash')
 const d=newGame(91),s=session(d),b=put(d.w,1,0,'pot',{dish:null})
 const slots=['veg','mush','mush','veg']
 Object.assign(d.inv,{veg:2,mush:2})
 s.brew(b,slots);assert.equal(b.dish,null);assert.equal(d.inv.veg,2)
 d.inv.wood=2;s.brew(b,slots);s.brew(b,slots)
 assert.equal(d.inv.wood,1);assert.equal(d.inv.mush,0)
 play(s,3);s.serve(b);assert.ok(!s.recover);assert.equal(b.dish,'broth')
 const e=restore(d),a=session(e),pot=at(e.w,1,0)
 play(a,7);a.serve(pot);a.serve(pot);assert.equal(e.inv.broth,1)
 a.eat('broth');play(a,1.2);assert.ok(e.p.warm>99&&e.p.warm<=100);assert.equal(e.inv.broth,0)
})

test('legacy save retains crops, buildings, items and exact ground layout',()=>{
 const d=newGame(53);put(d.w,1,0,'bed',{ready:47});put(d.w,-1,0,'ripe')
 put(d.w,0,1,'fire',{fuel:143})
 const old=JSON.parse(saveData(d));old.v=1;old.inv={wood:36,fruit:4}
 for(const key of ['firstSeason','loot','falls'])delete old[key]
 for(const key of ['heat','water','warm','cool'])delete old.p[key]
 const e=loadData(JSON.stringify(old))
 assert.deepEqual(e.w.tiles,d.w.tiles)
 assert.equal(e.inv.wood,36);assert.equal(e.inv.carrotSeed,1)
 assert.equal(at(e.w,0,1).fuel,143);assert.equal(at(e.w,-1,0).growth,1)
 assert.ok(at(e.w,1,0).growth>.5)
 assert.equal(JSON.parse(saveData(e)).v,ARCHIVE)
 assert.deepEqual(restore(e),e)
})
