import test from 'node:test'
import assert from 'node:assert/strict'
import {key,cell,at,pass,project,unproject,pathTo,setProjection,axes} from '../dist/world.js'
import {newGame,saveData,loadData,session,NIGHT,advance} from '../dist/game.js'

function run(s,seconds){for(let i=0;i<seconds*50;i++)s.tick(.02)}
function act(s,x,y,m='hand'){
 s.order(x,y,m)
 for(let i=0;s.target&&i<2500;i++)s.tick(.02)
 assert.ok(!s.target)
}
test('orthographic default and optional isometric projection share world coordinates',()=>{
 assert.deepEqual(project(1,0),[28,0]);assert.deepEqual(axes(1,0),[1,0])
 try{
  for(const iso of [true,false]){
   setProjection(iso)
   assert.deepEqual(project(1,0),iso?[24,12]:[28,0])
   assert.deepEqual(unproject(...project(2,-12)),[2,-12])
   assert.equal(project(...axes(1,0))[1],0)
  }
 }finally{setProjection(false)}
 let a=newGame(5);assert.deepEqual(a.w,newGame(5).w)
 assert.notDeepEqual(a.w.tiles,newGame(7).w.tiles)
})
test('reachable starting resources and six habitats across 64 seeds',()=>{
 for(let seed=1;seed<=64;seed++){
  const {w,p}=newGame(seed*4591)
  assert.equal(new Set(w.tiles).size,7)
  assert.ok(pass(w,0,0))
  for(let [x,y,t] of [[-1,1,'berry'],[1,-1,'grass'],[2,0,'twig'],[0,-2,'stone'],[-2,-1,'oak']]){
   assert.equal(at(w,x,y)?.t,t);assert.ok(pathTo(w,p,x,y,true))
  }
 }
})
test('food, campsite, lighting, cooking, sleep, save',()=>{
 let d=newGame(731),s=session(d),{inv,w,p}=d
 act(s,-1,1);assert.equal(inv.fruit,1);act(s,1,4);s.eat('fruit');run(s,1.2);assert.ok(p.hunger>86)
 act(s,2,0);act(s,1,-1);act(s,0,-2)
 assert.deepEqual(inv,{fruit:1,stick:3,flint:2,stone:2,fiber:3,carrotSeed:2})
 assert.ok(s.craft('axe'));act(s,-2,-1,'axe');assert.equal(d.falls.length,1)
 run(s,1.6);assert.equal(d.loot.filter(o=>!o.manual).length,5);s.collect(d.loot.find(o=>o.id==='wood'));run(s,2)
 assert.equal(inv.acorn,1);assert.equal(inv.wood,4)
 act(s,2,-3);act(s,3,1);assert.ok(s.craft('pick'))
 for(const [x,y] of [[0,3],[3,-2]]){act(s,x,y,'pick');s.collect(d.loot.find(o=>o.id==='gold'));run(s,2)}
 assert.ok(s.craft('fire'));act(s,0,0,'fire');assert.equal(at(w,0,0).t,'fire');assert.ok(s.lit)
 act(s,0,0,'fruit');assert.equal(inv.meal,1);assert.equal(inv.fruit,0)
 inv.tent=1;act(s,1,0,'tent');assert.equal(at(w,1,0)?.t,'tent');assert.ok(pass(w,p.x,p.y))
 d.time=NIGHT;run(s,5);assert.equal(s.shades.length,0)
 s.sleep();assert.equal(s.day(),2);assert.ok(p.hp>90)
 assert.deepEqual(loadData(saveData(d)),d)
})
test('transplanting conserves turf and never targets occupied tiles',()=>{
 const d=newGame(541);d.inv.shovel=1
 const s=session(d),w=d.w
 act(s,1,0,'dig');assert.equal(d.inv.sod1,1);assert.equal(cell(w,1,0),7)
 act(s,1,0,'dig');assert.equal(d.inv.sod1,1)
 act(s,-2,-1,'dig');assert.equal(at(w,-2,-1).t,'oak')
 act(s,0,1,'dig');act(s,0,1,'sod1');assert.equal(d.inv.sod1,1)
 assert.equal(cell(w,0,1),1);assert.equal(cell(loadData(saveData(d)).w,1,0),7)
})
test('occupied ground, delayed harvest and recovery',()=>{
 let d=newGame(144),s=session(d),w=d.w
 Object.assign(d.inv,{fruit:2,fiber:3,wood:4,carrotSeed:2,stick:2,flint:1,stone:2});assert.ok(s.craft('hoe'));act(s,1,0,'hoe');assert.equal(at(w,1,0).t,'bed')
 assert.ok(s.check(1,0,'dig'));s.plant(at(w,1,0),'veg');assert.ok(s.craft('can'));act(s,-3,1,'can');act(s,1,0,'can');run(s,97);assert.equal(at(w,1,0).t,'ripe');act(s,1,0);assert.equal(d.inv.veg,3)
 assert.equal(at(w,1,0).t,'bed');s.plant(at(w,1,0),'veg');act(s,1,0,'can');assert.equal(d.p.water,1)
 run(s,NIGHT-d.time+50);assert.ok(d.dead);let before=d.inv.veg
 s.revive();assert.ok(!d.dead&&d.p.hp>0&&d.inv.veg===before);assert.equal(at(w,1,0).t,'ripe')
 assert.throws(()=>loadData('{"v":1}'))
})
test('cancel before contact, no duplication after contact',()=>{
 let d=newGame(2233),s=session(d);s.order(-1,1);run(s,.12);s.stop();assert.ok(!d.inv.fruit)
 act(s,-1,1);act(s,-1,1);assert.equal(d.inv.fruit,1)
 Object.assign(d.inv,{wood:2,fiber:1,stone:6,flint:1})
 assert.ok(s.craft('fire'));s.order(0,0,'fire');run(s,.12);s.stop();assert.equal(d.inv.fire,1);assert.ok(!at(d.w,0,0))
})
test('bridge and night torch unlock movement',()=>{
 const d=newGame(55),s=session(d)
 Object.assign(d.inv,{wood:5,stick:2,fiber:2});d.w.tiles[key(1,0)]=0
 assert.ok(s.craft('bridge'));act(s,1,0,'bridge');assert.equal(cell(d.w,1,0),8);act(s,1,0);assert.equal(d.p.x,1)
 d.time=NIGHT;assert.ok(s.craft('torch'));s.lightTorch();run(s,19);assert.equal(d.p.hp,100);assert.ok(s.lit)
})
test('low frame rate does not slow down harvesting or skip movement collisions',()=>{
 const fast=newGame(5235),slow=newGame(5235),a=session(fast),b=session(slow)
 a.order(-1,1);b.order(-1,1)
 for(let i=0;i<100;i++)advance(a,.02)
 for(let i=0;i<4;i++)advance(b,.5)
 assert.deepEqual(fast,slow)
 assert.equal(slow.inv.fruit,1)
 // A stalled frame cannot walk through a rock or simulate a full offline day.
 fast.p.x=0;fast.p.y=1.8
 assert.equal(advance(a,210,[0,1]),.5)
 assert.ok(fast.p.y<2.5)
 const time=fast.time
 assert.equal(advance(a,.5,[1,0],()=>true),0)
 assert.equal(fast.time,time)
})
test('dig in two biomes, exchange turf, reload and farm on transplanted meadow',()=>{
 const d=newGame(1010);d.inv.shovel=1
 const s=session(d)
 d.w.tiles[key(1,0)]=4
 act(s,0,1,'dig');act(s,1,0,'dig')
 assert.equal(d.inv.sod1,1);assert.equal(d.inv.sod4,1)
 act(s,1,0,'sod1');act(s,0,1,'sod4')
 const e=loadData(saveData(d)),a=session(e)
 assert.equal(cell(e.w,1,0),1);assert.equal(cell(e.w,0,1),4)
 assert.equal(e.inv.sod1+e.inv.sod4,0)
 Object.assign(e.inv,{stick:2,flint:1,fruit:1})
 assert.ok(a.craft('hoe'));assert.ok(a.check(0,1,'hoe'))
 act(a,1,0,'hoe')
 assert.equal(at(e.w,1,0).t,'bed')
})
test('a partly visible flower can be tapped beside a struck tree without picking through a trunk',async()=>{
 const {pickSprite}=await import('../dist/view.js')
 const flower={x:5,y:3,obj:{t:'flower'},art:{opaque:(x,y)=>Math.abs(x)<=5&&y<=0&&y>=-7}}
 const oak={x:0,y:32,obj:{t:'oak'},big:true,shift:1,split:-15,art:{opaque:x=>x<4}}
 const items=[flower,oak]
 assert.equal(pickSprite(items,4,1),flower.obj)
 assert.equal(pickSprite(items,0,1),oak.obj)
 assert.equal(pickSprite([oak],4,1),oak.obj)
 assert.equal(pickSprite([oak],5,1),undefined)
 oak.y=11
 assert.equal(pickSprite(items,3,1),oak.obj)
 oak.y=32;oak.art.opaque=()=>true
 assert.equal(pickSprite(items,4,1),oak.obj)
})

test('foreground foliage reveals nearby airborne and landed loot only at opaque pixels',async()=>{
 const {coversHarvest}=await import('../dist/view.js')
 const tree={x:56,y:80,shift:2,split:-15,art:{opaque:(x,y)=>Math.abs(x)<13&&y< -14&&y>=-45}}
 const loot={x:58,y:48,base:52}
 assert.equal(coversHarvest(tree,[loot]),true)
 assert.equal(coversHarvest(tree,[{...loot,base:86}]),false)
 assert.equal(coversHarvest(tree,[{...loot,x:38}]),false)
 assert.equal(coversHarvest(tree,[{...loot,y:32}]),false)
 assert.equal(coversHarvest(tree,[{x:42,y:40,base:65},{x:59,y:44,base:60}]),true)
 assert.equal(coversHarvest(tree,[]),false)
})
