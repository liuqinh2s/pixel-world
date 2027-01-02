import test from 'node:test'
import assert from 'node:assert/strict'
import {session,DAY,newGame,loadData,saveData} from '../dist/game.js'
import {cell,key,at,pass,put} from '../dist/world.js'
import {gestures,pencil} from '../dist/controls.js'
import {climate} from '../dist/seasons.js'
import {nature} from '../dist/ecology.js'
// A mature, player-built camp for seasonal regression checks only.
function newMarsh(){
 const d=newGame(731),{w,inv}=d
 d.time=148;d.guide=9;d.started=true
 Object.assign(inv,{rod:1,shovel:1,wood:9,fiber:6,stone:7,herb:2,fruit:5,reedRoot:3,spore:2,daisy:4,catkin:2,cone:2,sod4:3,sod2:2})
 put(w,0,-1,'lamp');put(w,3,1,'tent');d.home=key(3,1)
 put(w,-1,3,'reed');put(w,-2,1,'reed')
 delete w.nodes[key(-1,1)];put(w,-1,0,'berry');put(w,2,-1,'bed',{crop:'corn',growth:.14,moist:12})
 put(w,1,-2,'flower',{born:0});put(w,-3,-1,'stump',{rot:52,spore:true})
 for(const [x,y] of [[-1,3],[-2,1]]){const k=key(x,y);w.tiles[k]=w.edits[k]=4}
 nature(d,[at(w,0,-1)],()=>{}).update(climate(d),1)
 return d
}

function island(time=0,season=0){
 const d=newGame(731,season),{w,p,inv}=d
 d.started=true;w.nodes={};d.time=time;inv.shovel=1;inv.rod=1
 const set=(x,y,g)=>w.tiles[key(x,y)]=w.edits[key(x,y)]=g
 for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++)set(x,y,1)
 return {d,w,p,inv,set}
}
function play(d){
 const notes=[],s=session(d,(a,b)=>{if(a==='note')notes.push(b.text)})
 const run=n=>{for(let i=0;i<Math.ceil(50*n);i++)s.tick(.02)}
 const act=(x,y,mode='hand')=>{
  assert.equal(s.check(x,y,mode),'')
  s.order(x,y,mode);assert.ok(s.target,notes.at(-1))
  for(let i=0;s.target&&i<500;i++)run(.02)
  assert.ok(!s.target,mode)
 }
 return {s,run,act}
}
test('four-connected trench brush shortens on backtracking and pinch cancels the stroke',()=>{
 const list=[]
 pencil(list,{x:0,y:0});pencil(list,{x:3,y:3});assert.equal(list.length,7)
 pencil(list,list[3]);assert.equal(list.length,4)
 const e=(pointerId,clientX)=>({pointerId,clientX,clientY:0})
 let finish=0
 const g=gestures({point:(x,y)=>[x,y],move:()=>{},trace:()=>true,finishTrace:()=>finish++,zoom:()=>{},commitZoom:()=>{},getZoom:()=>1})
 g.down(e(1,1));g.drag(e(1,40));g.down(e(2,12));g.up(e(2,12));g.up(e(1,40))
 assert.equal(finish,0)
 g.down(e(1,1));g.drag(e(1,40));g.up(e(1,40));assert.equal(finish,1)
})
test('inlet advances, spans bridge, dries after cutoff and reconnects',()=>{
 const {d,w,set,inv}=island();inv.hammer=1;const {s,run,act}=play(d)
 set(-3,1,0);inv.wood=2
 s.trace(pencil([{x:-3,y:1}],{x:2,y:1}));run(3.9)
 assert.equal(inv.sod1,5);assert.equal(cell(w,-1,1),0);assert.equal(cell(w,2,1),7)
 run(3);assert.equal(cell(w,2,1),0);assert.ok(pass(w,1,1))
 assert.ok(s.craft('bridge'));act(0,1,'bridge');run(1.2);assert.equal(cell(w,0,1),8);assert.ok(w.eco.cuts[key(2,1)].linked)
 assert.match(s.check(0,1,'shovel'),/石锤/);act(0,1,'hammer');assert.equal(inv.bridge,0);assert.equal(cell(w,0,1),0)
 assert.ok(s.check(-1,1,'sod1'));act(-1,1,'cube');act(-1,1,'sod1');run(43)
 assert.equal(cell(w,2,1),7);assert.ok(!w.eco.cuts[key(1,1)].linked)
 act(-1,1,'channel');run(6);assert.equal(cell(w,2,1),0)
 assert.deepEqual(loadData(saveData(d)),d)
})
test('rain fills disconnected hollows without stocking fish or forming a permanent source',()=>{
 const {d,w}=island(86),{s,run,act}=play(d)
 d.p.torch=160
 act(1,0,'channel');run(5)
 assert.equal(cell(w,1,0),0);assert.equal(s.eco.fishWater(1,0),false)
 run(87);assert.equal(cell(w,1,0),7)
})
test('restored wetland sprouts reeds and a cut stand regrows from the root',()=>{
 const {d,w,set,inv}=island(),{run,act}=play(d)
 set(2,0,0);inv.sod4=1;act(1,0,'dig');act(1,0,'sod4');run(32)
 assert.equal(at(w,1,0)?.t,'reed')
 act(1,0);assert.equal(inv.reedRoot,1);assert.equal(at(w,1,0).t,'shoot')
 run(60);assert.equal(at(w,1,0).t,'reed')
})
test('one lamp shields the player while its dark bank attracts fireflies and moonfish',()=>{
 const {d,w,set}=island(155)
 const lamp=put(w,1,0,'lamp');put(w,1,1,'reed');set(2,0,0)
 const {s,run}=play(d)
 run(3);assert.ok(!s.eco.fish(2,0,s.sky))
 s.turnLamp(lamp,[-1,-1]);run(3)
 assert.ok(s.lit);assert.ok(s.eco.fish(2,0,s.sky))
 s.cast({x:2,y:0});run(1.8)
 assert.equal(s.fishing?.fish,'moonfish')
 assert.deepEqual(s.fishing.bob,{x:2,y:0})
 s.turnLamp(lamp,'off');run(.1);assert.ok(!s.lit)
})
test('shaded damp inoculated wood can fruit repeatedly, dry exposed wood cannot',()=>{
 const {d,w,set,inv}=island();inv.wood=2;inv.spore=2;set(2,0,0);put(w,1,1,'pine')
 const {s,act,run}=play(d)
 assert.ok(s.craft('logBed'));assert.ok(s.craft('logBed'))
 act(1,0,'logBed');act(1,0,'spore');act(-1,0,'logBed');act(-1,0,'spore')
 run(25);assert.equal(at(w,1,0).t,'fungus');assert.equal(at(w,-1,0).t,'stump')
 act(1,0);assert.equal(inv.mush,2);run(29);assert.equal(at(w,1,0).t,'fungus')
})
test('bees physically visit local produce only and add a unit at harvest',()=>{
 const {d,w,inv}=island();put(w,1,0,'flower')
 const bed=x=>put(w,x,1,'bed',{crop:'veg',growth:.1,moist:11})
 const a=bed(2),b=bed(-3),{run,act}=play(d)
 run(12);assert.ok(a.pollinated);assert.ok(!b.pollinated)
 a.moist=10;a.growth=.999;run(1.1);act(2,1);assert.equal(inv.veg,4)
})
test('winter ice holes persist across reload, thaw returns player to safety',()=>{
 const {d,w,p,set}=island(DAY*3-8,3);set(1,0,0);p.x=1
 const {s}=play(d);assert.ok(pass(w,1,0));s.eco.digIce(1,0)
 const restored=loadData(saveData(d));assert.ok(restored.w.eco.holes[key(1,0)])
 play(restored).run(10);assert.ok(!restored.w.eco.ice)
 assert.ok(cell(restored.w,restored.p.x,restored.p.y));assert.ok(!pass(restored.w,1,0))
})
test('marsh starts with visible fish then rainy dawn, egret, frog and pollinators after rain',()=>{
 const d=newMarsh(),{s,run}=play(d)
 assert.ok(s.eco.fish(-3,1,s.sky));s.sleep();run(8)
 assert.ok(s.sky.wet);assert.equal(at(d.w,2,-1).moist,65)
 const active=k=>d.w.eco.visitors.some(a=>a.kind===k&&!a.leaving&&Math.hypot(a.x,a.y)<5)
 assert.ok(active('egret')&&active('frog')&&!active('bee'))
 run(48);assert.ok(active('bee'));assert.ok(at(d.w,2,-1).pollinated);assert.deepEqual(loadData(saveData(d)),d)
})
test('first marsh fish can be caught from the light, both banks have a clear approach',()=>{
 const d=newMarsh(),{s,run}=play(d)
 s.cast({x:-3,y:1});run(2);assert.equal(s.fishing?.fish,'moonfish');assert.ok(s.lit)
 for(let x=-1;x<=2;x++)assert.equal(s.check(x,2,'channel'),'')
})
test('old archives preserve changes, appearance, season and bag',()=>{
 const d=newGame(731,3),a=JSON.parse(saveData(d))
 a.v=2;delete a.eco
 const r=loadData(JSON.stringify(a));assert.deepEqual(r.inv,d.inv);assert.equal(r.w.eco.ice,climate(r).cold)
 assert.deepEqual(r.p.look,d.p.look)
})

test('the same grass plot responds when irrigation reaches it through a bridge',()=>{
 const {d,w,set,inv}=island()
 set(-2,2,0);inv.wood=2
 const bed=put(w,1,0,'bed',{crop:'corn',growth:.1,moist:0})
 const {s,run,act}=play(d),dry=s.eco.cropsAt(bed,s.sky)
 s.trace(pencil([{x:-2,y:2}],{x:1,y:2}));run(6)
 assert.ok(s.craft('bridge'));act(0,2,'bridge');act(1,1,'channel');run(3)
 assert.equal(s.eco.survey(1,0,s.sky).moist,98)
 assert.ok(s.eco.cropsAt(bed,s.sky)>dry)
 assert.equal(cell(w,0,2),8)
})
test('a planted reed provides a hunting ground and frogs remove grazers',()=>{
 const {d,w,set}=island(24)
 set(2,1,0);set(1,2,0);put(w,1,1,'reed',{born:12})
 const plot=put(w,1,0,'bed',{crop:'corn',growth:.14,moist:64})
 put(w,2,0,'pine')
 const {run}=play(d);run(5)
 assert.ok(w.eco.visitors.some(a=>a.kind==='frog'&&a.meal))
 assert.ok(!plot.grazed)
})
test('self-seeded trees age into stumps but trees planted by hand are retained',()=>{
 const {d,w}=island(DAY*15)
 put(w,2,1,'oak',{wild:true,planted:0,born:0})
 put(w,-2,1,'oak',{planted:0,born:0})
 const {run}=play(d);run(3)
 assert.equal(at(w,2,1).t,'stump')
 assert.equal(at(w,-2,1).t,'oak')
 assert.ok(w.eco.soil[key(2,1)].humus)
})
test('fall litter decomposes under a deciduous canopy and improves nearby soil',()=>{
 const {d,w}=island(0,2);put(w,2,0,'birch')
 const {run,s}=play(d);run(2)
 assert.ok(Object.values(w.eco.soil).some(o=>o.leaves))
 run(76)
 assert.ok(s.eco.survey(2,0,s.sky).fertile>62)
})
test('a real moonfish can be landed, the pool rests and the catch survives reload',()=>{
 const d=newMarsh(),{run,s}=play(d)
 s.cast({x:-3,y:1})
 for(let i=0;i<800;i++){
  const f=s.fishing
  if(f?.phase==='bite'||f?.phase==='fight')s.reel(f.level<f.goal)
  run(.02)
  if(!s.fishing&&d.log.landed)break
 }
 assert.equal(d.inv.moonfish,1)
 assert.ok(!s.eco.fish(-3,1,s.sky))
 const next=play(loadData(saveData(d)))
 assert.ok(!next.s.eco.fish(-3,1,next.s.sky))
 next.run(22);assert.ok(next.s.eco.fish(-3,1,next.s.sky))
})

test('night safety reflects the saved beam even before the first touch',()=>{
 const d=newMarsh()
 d.time=160
 const s=session(loadData(saveData(d))),lamp=at(s.data.w,0,-1)
 assert.ok(s.dark())
 assert.equal(s.lit,true)
 s.turnLamp(lamp,[0,-1])
 assert.equal(s.lit,false)
 assert.equal(session(loadData(saveData(s.data))).lit,false)
 s.turnLamp(lamp,[0,1])
 assert.equal(s.lit,true)
 assert.equal(session(loadData(saveData(s.data))).lit,true)
 s.turnLamp(lamp,'off')
 assert.equal(s.lit,false)
 assert.equal(session(loadData(saveData(s.data))).lit,false)
})
