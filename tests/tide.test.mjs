import {demolish} from './hammer-helper.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,saveData,loadData} from '../dist/game.js'
import {at,key,put,cell} from '../dist/world.js'
import {storeItem} from '../dist/gear.js'
import {running,hasPan,rinseTime} from '../dist/tide.js'
import {landmarks,looseStacks} from '../dist/paths.js'

function setup(g=1){
 const d=newGame(38),w=d.w
 for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++){
  const k=key(x,y)
  delete w.nodes[k];w.tiles[k]=w.edits[k]=g
 }
 w.eco.herds=[];d.started=true
 const s=session(d)
 const run=(n,dir)=>{for(let j=0;j<Math.round(n*50);j++)s.tick(.02,dir)}
 function supply(inv){for(const k in inv)storeItem(d,k,inv[k])}
 function enemy(x){
  const home={x,y:0}
  w.tiles[key(x,0)]=w.edits[key(x,0)]=4;put(w,x,0,'mudVent')
  const a={...home,kind:'arm',home,resident:true,wait:99,since:0,seed:0}
  w.eco.visitors.push(a)
  return a
 }
 return {d,w,s,p:d.p,run,supply,enemy}
}
const reload=d=>loadData(saveData(d,true))
test('a single lab order consumes shared subrecipes once, ignores legacy wear and never double-spends',()=>{
 const {d,s,supply,w}=setup()
 const bench=put(w,1,0,'bench',{unit:{left:3}})
 supply({wood:9,stone:9,gold:1,flint:1,fiber:2})
 assert.ok(s.assembly('lab',bench))
 assert.equal(d.inv.wood,9);assert.equal(bench.unit.left,3)
 bench.unit.left=1
 assert.deepEqual(s.assembly('lab').cost,{wood:9,stone:9,gold:1,flint:1,fiber:2})
 assert.equal(s.assembly('lab',bench,true),true)
 assert.equal(d.inv.lab,1);assert.equal(d.inv.gold,0);assert.equal(d.inv.stone,0)
 assert.equal(at(w,1,0),bench);assert.equal(bench.unit.left,1)
 assert.deepEqual(new Set(reload(d).p.learned),new Set(['board','cut','circuit','rope','lab']))
 assert.ok(!s.assembly('lab',bench,true))
})
test('recovered intermediates count before raw stone, and a remote or burnt station cannot teach',()=>{
 const {d,s,supply,w}=setup()
 const b=put(w,4,0,'lab')
 supply({stone:3,cut:1,circuit:1,board:3,rope:1})
 assert.ok(!s.assembly('lab',b,true))
 const a=put(w,0,1,'lab',{burn:{lit:true}})
 assert.ok(!s.assembly('lab',a,true));delete a.burn
 assert.ok(s.assembly('lab',a,true))
 assert.equal(d.inv.stone,0);assert.equal(d.inv.circuit,0)
})
test('rain pools cannot pan gold; a connected sieve stops if frozen or cut off, then resumes after reload',()=>{
 const {s,d,supply,w,run}=setup()
 s.eco.cut(1,0);const k=key(1,0),c=w.eco.cuts[k]
 supply({stone:4,cube:1,bridge:1});c.water=25
 run(1.1);assert.ok(!running(w,c));assert.ok(s.check(1,0,'stone'))
 w.edits[key(2,0)]=w.tiles[key(2,0)]=0
 run(1.1);s.order(1,0,'stone');run(.6)
 assert.equal(d.inv.stone,2);assert.equal(c.rinse,rinseTime)
 for(const mode of ['stone','cube','bridge'])assert.ok(s.check(1,0,mode))
 w.edits[key(2,0)]=w.tiles[key(2,0)]=1;run(2)
 assert.equal(c.rinse,rinseTime)
 w.edits[key(2,0)]=w.tiles[key(2,0)]=0
 s.eco.update({...s.sky,cold:true},1);assert.equal(c.rinse,rinseTime)
 run(3)
 const b=reload(d),other=session(b)
 for(let i=0;i<1300;i++)other.tick(.02)
 assert.equal(b.w.eco.cuts[k].rinse,0)
 assert.ok(b.w.eco.soil[key(0,0)].humus>0)
 for(let i=0;i<2;i++){other.order(1,0,'hand');for(let j=0;j<40;j++)other.tick(.02)}
 assert.equal(b.inv.gold,1);assert.ok(!hasPan(b.w.eco.cuts[k]))
})
test('cancel a working pan once within reach, without leaving hidden costs or duplicated stones',()=>{
 const {s,w,d,supply,run}=setup()
 s.eco.cut(1,0);w.tiles[key(2,0)]=0
 supply({stone:2});run(1.1);s.order(1,0,'stone');run(.7)
 assert.equal(d.inv.stone,0);s.withdraw(1,0);s.withdraw(1,0);assert.equal(d.inv.stone,2)
})
test('a crystal lamp supports daylight fireflies and watered crops, can be switched off and dismantled',()=>{
 const {s,w,d,supply,run}=setup()
 supply({lamp:1,star:1})
 put(w,0,1,'reed');w.tiles[key(0,2)]=0
 const bed=put(w,1,2,'bed',{moist:80,crop:'veg',growth:0})
 s.order(1,0,'lamp');run(2.3)
 const lamp=at(w,1,0),base=s.eco.cropsAt(bed,s.sky)
 assert.ok(!w.eco.visitors.some(a=>a.kind==='flies'))
 assert.ok(s.inlay(lamp));assert.ok(!s.inlay(lamp))
 run(2)
 assert.ok(w.eco.visitors.some(a=>a.kind==='flies'&&!a.leaving))
 assert.ok(s.eco.cropsAt(bed,s.sky)>base)
 assert.equal(at(reload(d).w,1,0).prism,true)
 s.turnLamp(lamp,'off');run(2.1);assert.ok(!s.eco.moonlit(0,0))
 assert.ok(!w.eco.visitors.some(a=>a.kind==='flies'&&!a.leaving))
 demolish(s,lamp);assert.equal(d.loot.filter(a=>a.id==='star').length,1)
})
test('shading a portable torch keeps a small safe spot, leaving the water dark',()=>{
 const {s,p}=setup()
 p.torch=8;assert.ok(s.eco.bright(1,0));s.eco.shield(true)
 assert.ok(s.lit);assert.ok(!s.eco.bright(1,0));assert.ok(!s.eco.bright(0,0,true,true))
 s.eco.shield(false);assert.ok(s.eco.bright(1,0))
})
test('a double miss creates a short melee counter window without moving the locked target',()=>{
 const {s,p,d,enemy,run,supply}=setup(4),a=enemy(1)
 supply({spear:1});run(.22);run(.37,[0,1]);run(.7)
 assert.equal(d.stats.dodges,1);assert.equal(p.hp,100)
 assert.equal(s.combat.tells.get(a).y,0)
 s.attack(a,'spear');run(.41)
 assert.equal(a.hp,137);assert.equal(d.stats.ripostes,1)
 run(.8);assert.ok(s.combat.tells.get(a).start>2.27)
})
test('at range a provoked vent strikes dry ground twice; star light persists through save, then fades',()=>{
 const {s,d,p,enemy,run,supply,w}=setup(),a=enemy(4)
 assert.equal(cell(w,0,0),1);supply({ember:1})
 s.attack(a,'ember');run(.91)
 assert.equal(a.hp,131);assert.ok(s.eco.bright(4,0))
 assert.ok(s.combat.tells.get(a).breach);run(1.2);assert.equal(p.hp,84)
 assert.equal(d.stats.lashes,2);assert.equal(d.stats.flares,1)
 const b=reload(d),r=session(b)
 assert.ok(r.eco.bright(4,0));for(let i=0;i<480;i++)r.tick(.02)
 assert.ok(!r.eco.bright(4,0))
})
test('a water-edge signal supplies a bearing but no unexplored waypoint',()=>{
 const {w,s}=setup()
 const o=put(w,8,0,'mudVent')
 assert.ok(!w.seen[key(8,0)])
 const {hints,land}=landmarks(s)
 assert.ok(hints.mudVent);assert.ok(!land.some(a=>a.x===o.x&&a.y===o.y))
})
test('side step consumes one warning, physically moves out of both impacts, and keeps a counter in reach',()=>{
 const {s,d,p,enemy,run,supply}=setup(4),a=enemy(1)
 supply({spear:1})
 assert.ok(!s.dodge());run(.4)
 assert.ok(s.warning());assert.ok(s.dodge());assert.ok(!s.dodge())
 assert.equal(p.x,0);assert.equal(p.y,0)
 run(.3);assert.ok(Math.hypot(p.x,p.y)>1)
 run(.59);assert.equal(d.stats.dodges,1);assert.equal(p.hp,100)
 s.attack(a,'spear');run(.45);assert.equal(a.hp,137)
})
test('pressing attack while stepping aside waits for the repeat, movement cancels the queued counter',()=>{
 for(const cancel of [false,true]){
  const {s,d,p,enemy,run,supply}=setup(4),a=enemy(1)
  supply({spear:1});run(.26);s.dodge();assert.ok(s.attack(null,'spear'))
  run(.45);assert.ok(s.counter);assert.ok(!s.combat.swing)
  if(cancel)run(.1,[0,1])
  run(1.07);assert.equal(p.hp,100);assert.ok(!s.counter)
  assert.equal(d.stats.ripostes||0,cancel?0:1)
  if(!cancel)assert.equal(a.hp,137)
 }
})
test('putting the pack back on with full base slots stows the armor in the available extension',()=>{
 const {s,d,supply,run}=setup()
 supply({pack:1,ward:1})
 s.equip('pack');s.equip('ward')
 const bag=d.loot.find(a=>a.cargo)
 for(const id of ['wood','stone','flint','gold','stick','fiber','gear','silk','fruit','veg','mush','gland','chitin','wool','fang'])storeItem(d,id,1)
 s.collect(bag);run(1)
 assert.equal(d.p.worn.body.id,'pack');assert.equal(d.inv.ward,1)
 assert.ok(!d.loot.some(a=>a.id==='ward'))
})
test('a distant blaze interrupts resting, routes to live water, and douses once across a reload',()=>{
 const {w,d,s,run}=setup()
 s.eco.cut(1,0);w.tiles[key(2,0)]=w.edits[key(2,0)]=0
 run(1.1)
 put(w,3,-1,'grass',{burn:{lit:false,until:18,start:1,cause:'spread'}})
 put(w,3,0,'tent',{burn:{lit:true,until:15,start:1,next:9}})
 d.p.x=-5
 const b=reload(d),r=session(b)
 assert.equal(r.rescue.alarm().t,'tent')
 r.nap();assert.ok(b.time<2)
 r.rescue.flush(1,0);assert.ok(!b.stats.doused)
 r.rush();assert.ok(r.target?.flood)
 for(let i=0;i<240;i++)r.tick(.02)
 assert.equal(r.rescue.alarm(),undefined)
 assert.equal(b.stats.doused,2);assert.equal(at(b.w,3,0).t,'tent')
 assert.ok(!at(b.w,3,0).burn);assert.ok(b.w.eco.soil[key(3,0)].wet>40)
 const c=reload(b);assert.ok(c.w.eco.cuts[key(1,0)].refill>c.time)
})
test('a box struck by fire can be recovered in place without cloning items or tools',()=>{
 const {w,d,supply}=setup()
 supply({wood:3})
 put(w,1,0,'chest',{contents:[{id:'wood',n:5},{id:'axe',n:1,unit:{left:9}}],burn:{lit:true,start:0,until:.25,next:2}})
 const r=session(d)
 for(let i=0;i<20;i++)r.tick(.02)
 const b=reload(d),s=session(b),o=at(b.w,1,0)
 assert.equal(o.tree,'chest');assert.ok(o.charred);assert.equal(b.loot.length,2)
 b.loot.push({x:1,y:0,ox:1,oy:0,start:b.time,manual:true,id:'gold',n:1})
 b.p.x=6;assert.ok(!s.rescue.restore(o));b.p.x=0
 s.repair(o);s.repair(o)
 assert.equal(b.inv.wood,0);assert.equal(b.stats.restored,1)
 assert.equal(b.loot.length,1);assert.equal(b.loot[0].id,'gold')
 const restored=at(reload(b).w,1,0)
 assert.equal(restored.contents[1].unit.left,9);assert.equal(restored.contents[0].n,5)
 assert.ok(!s.recover);assert.equal(at(b.w,1,0),o)
})
test('old charred machines keep their site, require every ingredient and salvage a fraction of their repair cost',()=>{
 const {s,d,w,supply}=setup()
 const o=put(w,1,1,'stump',{tree:'lab',charred:true})
 supply({wood:4,stone:3});s.repair(o)
 assert.equal(o.t,'stump');assert.equal(d.inv.wood,4)
 supply({gold:1});s.repair(o)
 assert.equal(o.t,'lab');assert.equal(d.inv.stone,0)
 demolish(s,o);assert.equal(d.loot.filter(a=>a.id==='wood').length,2);assert.ok(!d.inv.gold)
 assert.ok(!d.inv.circuit);assert.equal(at(w,1,1),undefined)
})
test('frozen cuts do not put out a fire and an unrelated fire cannot divert rescue away from camp',()=>{
 const {w,s,d,run}=setup()
 s.eco.cut(1,0);w.tiles[key(2,0)]=w.edits[key(2,0)]=0;run(1.1)
 put(w,2,-1,'oak',{burn:{lit:true,until:12,start:1}})
 put(w,-7,1,'lab',{burn:{lit:true,until:12,start:1}})
 const r=session(d)
 assert.equal(r.rescue.alarm().t,'lab');assert.ok(!r.rescue.source())
 w.eco.ice=true;r.rescue.flush(1,0);assert.ok(at(w,2,-1).burn)
})
test('the trail groups adjacent guard drops without taking manual, remote or buried items',()=>{
 const {d,s,run}=setup()
 d.time=3
 for(const [i,x] of [1,1.1,.7,.9,6].entries())d.loot.push({id:'gland',start:i/4,x,y:0,ox:x,oy:0})
 d.loot.push({id:'gland',x:0,y:0,start:1.5,manual:true},{id:'gland',x:.4,y:.2,start:2,grave:'old'})
 const rows=looseStacks(d)
 assert.equal(rows.length,1);assert.equal(rows[0].n,4)
 s.collect(rows[0].a,rows[0].more);run(.5)
 assert.equal(d.inv.gland,4);assert.equal(d.loot.length,3)
 assert.equal(looseStacks(d)[0].a.x,6)
})
test('a lone tap on a mixed pile still picks up just one impact',()=>{
 const {d,s,run}=setup()
 d.time=2
 for(const [i,id] of ['gland','gland','silk'].entries())d.loot.push({id,start:i?1:0,x:1,y:.1*i,ox:1,oy:0})
 const rows=looseStacks(d)
 assert.equal(rows[0].more.length,0)
 s.collect(rows[0].a,rows[0].more);run(.5)
 assert.equal(d.inv.gland,1);assert.equal(d.loot.length,2)
})
test('the trail names all four marsh drops even when the closest one is a shell',()=>{
 const {d}=setup()
 d.time=3
 for(const [i,id] of ['barb','barb','darkMeat','chitin'].entries())d.loot.push({id,start:1,x:2-.2*i,y:0,ox:2,oy:0,slot:i})
 const [row]=looseStacks(d)
 assert.equal(row.id,'barb');assert.equal(row.a.id,'chitin')
 assert.deepEqual(Object.fromEntries(row.contents),{barb:2,darkMeat:1,chitin:1})
})
test('a snowball in flight survives reload, and a shower cannot count as a second hit',()=>{
 const {d,w}=setup()
 const m=put(w,0,-1,'sprinkler',{off:false,fuel:90})
 put(w,1,0,'chest',{burn:{lit:true,until:12,start:0}})
 const s=session(d);s.tick(.02);assert.ok(m.shot)
 const b=reload(d),r=session(b)
 for(let i=0;i<70;i++)r.tick(.02)
 assert.equal(b.stats.snowStops,1);assert.ok(!at(b.w,1,0).burn)
 assert.equal(r.rescue.alarm(),undefined)
 assert.ok(at(b.w,0,-1).fuel<89)
})
test('a frozen sieve protects its gold; nearby ice yields three and keeps overflow after reload',()=>{
 const {d,w,s,supply}=setup()
 supply({pick:1,ice:14})
 for(const id of ['wood','stone','gold','flint','stick','fiber','gear','silk','fruit','veg','mush','chitin','wool'])supply({[id]:1})
 d.time=9*210;w.eco.ice=true
 const k=key(1,0)
 s.eco.cut(1,0);w.eco.cuts[k].water=50;w.eco.cuts[k].rinse=0
 w.tiles[k]=w.edits[k]=w.tiles[key(0,1)]=w.edits[key(0,1)]=0
 const r=session(d)
 assert.match(r.check(1,0,'pick'),/筛盘/)
 r.order(0,1,'pick')
 for(let n=0;n<50;n++)r.tick(.02)
 assert.equal(d.inv.ice,16)
 const b=reload(d),extra=b.loot.find(a=>a.spill)
 assert.equal(extra.n,1);assert.equal(extra.id,'ice')
 assert.equal(b.w.eco.cuts[k].rinse,0)
})
