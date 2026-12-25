import test from 'node:test'
import assert from 'node:assert/strict'
import {cell,at,pass,project,unproject,pathTo} from '../dist/world.js'
import {newGame,saveData,loadData,session,NIGHT} from '../dist/game.js'

function run(s,seconds){for(let i=0;i<seconds*50;i++)s.tick(.02)}
function act(s,x,y,m='hand'){
 s.order(x,y,m)
 for(let i=0;s.target&&i<2500;i++)s.tick(.02)
 assert.ok(!s.target)
}
test('isometric projection and deterministic seeds',()=>{
 assert.deepEqual(unproject(...project(2,-12)),[2,-12])
 let a=newGame(5);assert.deepEqual(a.w,newGame(5).w)
 assert.notDeepEqual(a.w.tiles,newGame(7).w.tiles)
})
test('reachable starting resources and six habitats across 64 seeds',()=>{
 for(let seed=1;seed<=64;seed++){
  const {w,p}=newGame(seed*4591)
  assert.equal(new Set(w.tiles).size,7)
  assert.ok(pass(w,0,0))
  for(let [x,y,t] of [[-1,1,'berry'],[0,-1,'grass'],[2,0,'twig'],[0,-2,'stone'],[-2,-1,'oak']]){
   assert.equal(at(w,x,y)?.t,t);assert.ok(pathTo(w,p,x,y,true))
  }
 }
})
test('food, campsite, lighting, cooking, sleep, save',()=>{
 let d=newGame(731),s=session(d),{inv,w,p}=d
 act(s,-1,1);assert.equal(inv.fruit,3);s.eat();assert.ok(p.hunger>86)
 act(s,2,0);act(s,0,-1);act(s,0,-2)
 assert.deepEqual(inv,{fruit:2,wood:2,stone:2,fiber:3})
 act(s,0,0,'fire');assert.equal(at(w,0,0).t,'fire');assert.ok(s.lit)
 s.cook();assert.equal(inv.meal,1);assert.equal(inv.fruit,1)
 act(s,-2,-1);assert.equal(inv.wood,4);act(s,-2,-1,'dig');assert.equal(inv.wood,5)
 act(s,1,3);act(s,1,0,'tent');assert.equal(at(w,1,0)?.t,'tent');assert.ok(pass(w,p.x,p.y))
 d.time=NIGHT;run(s,5);assert.equal(s.shades.length,0)
 s.sleep();assert.equal(s.day(),2);assert.ok(p.hp>90)
 assert.deepEqual(loadData(saveData(d)),d)
})
test('transplanting conserves turf and never targets occupied tiles',()=>{
 const d=newGame(541),s=session(d),w=d.w
 act(s,1,0,'dig');assert.equal(d.inv.sod1,1);assert.equal(cell(w,1,0),7)
 act(s,1,0,'dig');assert.equal(d.inv.sod1,1)
 act(s,-2,-1,'dig');assert.equal(at(w,-2,-1).t,'oak')
 act(s,0,1,'dig');act(s,0,1,'sod1');assert.equal(d.inv.sod1,1)
 assert.equal(cell(w,0,1),1);assert.equal(cell(loadData(saveData(d)).w,1,0),7)
})
test('occupied ground, delayed harvest and recovery',()=>{
 let d=newGame(144),s=session(d),w=d.w
 Object.assign(d.inv,{fruit:2,fiber:3,wood:4});act(s,1,0,'bed');assert.equal(at(w,1,0).t,'bed')
 assert.ok(s.check(1,0,'dig'));run(s,97);assert.equal(at(w,1,0).t,'ripe');act(s,1,0);assert.equal(d.inv.veg,3)
 d.time=NIGHT;run(s,50);assert.ok(d.dead);let before=d.inv.veg
 s.revive();assert.ok(!d.dead&&d.p.hp>0&&d.inv.veg===before);assert.equal(at(w,1,0).t,'ripe')
 assert.throws(()=>loadData('{"v":1}'))
})
test('cancel before contact, no duplication after contact',()=>{
 let d=newGame(2233),s=session(d);s.order(-1,1);run(s,.12);s.stop();assert.ok(!d.inv.fruit)
 act(s,-1,1);act(s,-1,1);assert.equal(d.inv.fruit,3)
 Object.assign(d.inv,{wood:2,fiber:1,stone:1})
 s.order(0,0,'fire');run(s,.12);s.stop();assert.equal(d.inv.wood,2);assert.ok(!at(d.w,0,0))
})
test('bridge and night torch unlock movement',()=>{
 const d=newGame(55),s=session(d)
 Object.assign(d.inv,{wood:5,fiber:2});d.w.tiles[46*93+47]=0
 act(s,1,0,'bridge');assert.equal(cell(d.w,1,0),8);act(s,1,0);assert.equal(d.p.x,1)
 d.time=NIGHT;s.lightTorch();run(s,19);assert.equal(d.p.hp,100);assert.ok(s.lit)
})
