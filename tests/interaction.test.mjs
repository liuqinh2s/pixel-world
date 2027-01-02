import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,loadData,saveData,recipes,DAY} from '../dist/game.js'
import {at,key,put} from '../dist/world.js'
import {life,storeItem,condition} from '../dist/gear.js'
import {BOX,organize,occupied,free,chestGrid,stackAt,capacity,limit,putDown} from '../dist/packs.js'
import {salvage} from '../dist/wilds.js'
const restore=d=>loadData(saveData(d,true))
function game(d){
 if(!d){
  d=newGame(731);d.started=true
  for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
   const k=key(i,j)
   delete d.w.nodes[k];d.w.tiles[k]=d.w.edits[k]=1
  }
 }
 const events=[],s=session(d,(t,r)=>events.push([t,r]))
 const run=n=>{for(let i=0;i<Math.round(n*50);i++)s.tick(.02)}
 function add(id,n=1,unit,fresh){storeItem(d,id,n,unit,fresh);organize(d)}
 return {s,d,w:d.w,events,run,add,box:(contents=[],t='chest')=>put(d.w,1,0,t,{contents})}
}
const grid=d=>Array.from({length:capacity(d)},(_,i)=>stackAt(d,i))
test('slots persist in both grids, including empty gaps, a manual split and partial merges',()=>{
 const {d,s,add,box}=game(),o=box([{id:'wood',n:28},{id:'stone',n:10}])
 add('wood',20);add('stick',7)
 assert.equal(s.arrange(o,'move',BOX,BOX+9),28)
 assert.equal(s.arrange(o,'move',0,BOX+9),2)
 assert.equal(s.arrange(o,'move',0,7,8),8)
 assert.equal(s.arrange(o,'move',7,1,1),0)
 assert.equal(s.arrange(o,'move',7,1),8)
 assert.equal(s.arrange(o,'move',BOX+1,BOX,3),3)
 const r=restore(d),b=chestGrid(at(r.w,1,0))
 assert.deepEqual(b.map(a=>a?.n||0),[3,7,0,0,0,0,0,0,0,30])
 assert.deepEqual([0,1,7].map(i=>stackAt(r,i).n),[10,8,7])
 assert.equal(occupied(r),3)
 assert.equal(putDown(r,'wood',1,{x:0,y:0}).n,8)
 assert.equal(r.inv.wood,10);assert.equal(stackAt(r,0).n,10)
 assert.equal(s.arrange(o,'box'),1);assert.equal(s.arrange(null,'bag'),1)
 assert.deepEqual(o.contents.map(a=>a.n),[10,30])
 assert.equal(occupied(d),2);assert.equal(d.inv.wood,18)
})
test('full grids swap worn tools and water without space, no extra copy or repair',()=>{
 const {s,d,box,add}=game()
 add('can',1,{left:7,water:3});add('axe',14,{left:6})
 const o=box([{id:'can',unit:{left:33,water:1},n:1},...Array.from({length:9},()=>({id:'pick',unit:{left:5},n:1}))])
 assert.equal(s.arrange(o,'quick',0),0)
 assert.equal(s.arrange(o,'move',0,BOX),1)
 assert.equal(d.p.water,1);assert.equal(d.kit.can[0].left,33)
 assert.deepEqual(o.contents[0].unit,{left:7,water:3})
 assert.equal(s.arrange(o,'move',1,BOX+9),1)
 assert.equal(d.kit.pick[0].left,5);assert.equal(o.contents[9].unit.left,6)
 assert.equal(s.arrange(o,'match'),0)
 assert.equal(s.arrange(o,'all'),0)
 assert.equal(occupied(d),15);assert.equal(o.contents.length,10)
})
test('matching fills all partial stacks first, overflows only similar goods and skips tools',()=>{
 const {s,d,box,add}=game()
 add('wood',14);add('stone',13);add('axe');add('gold',3)
 const o=box([{id:'wood',n:29},{id:'stone',n:28},...Array.from({length:7},()=>({id:'axe',n:1,unit:{left:8}}))])
 assert.equal(s.arrange(o,'match'),16)
 assert.deepEqual(o.contents.map(a=>a.n),[30,30,1,1,1,1,1,1,1,13])
 assert.equal(d.inv.stone,11);assert.equal(d.inv.gold,3);assert.equal(d.inv.axe,1)
 assert.equal(s.arrange(o,'match'),0)
 assert.equal(s.arrange(o,'move',1,BOX+10),0)
 assert.equal(s.arrange(o,'quick',1,-1,-1),0)
 d.p.x=8;assert.equal(s.arrange(o,'move',1,BOX),0)
})
test('split stacks consume physical capacity and merge on demand without losing overflow',()=>{
 const {s,d,add}=game()
 add('wood',18);add('axe',13)
 assert.equal(s.arrange(null,'move',0,14,7),7)
 assert.equal(free(d,'stone'),0);assert.equal(free(d,'wood'),42)
 s.stow('stone',1);assert.equal(d.loot[0].id,'stone')
 s.stow('wood',2);organize(d);assert.equal(stackAt(d,0).n,13)
 assert.equal(s.arrange(null,'move',14,0),7)
 assert.equal(stackAt(d,0).n,20);assert.equal(occupied(d),14)
 assert.ok(s.acquire(d.loot[0]));assert.equal(d.inv.stone,1)
})
test('food keeps per-serving dates through splitting, cold storage, spoilage and reloading',()=>{
 const {s,d,add,box}=game(),o=box([],'cellar')
 add('fruit',5,undefined,[1,10,20,30,40])
 s.arrange(o,'move',0,4,2)
 assert.deepEqual(stackAt(d,4).fresh,[1,10])
 s.arrange(o,'move',4,BOX+5)
 assert.deepEqual(chestGrid(o)[5].fresh,[4,40])
 s.arrange(o,'move',BOX+5,6)
 const r=game(restore(d))
 assert.deepEqual(stackAt(r.d,6).fresh,[1,10])
 r.run(2.3);organize(r.d)
 assert.deepEqual(stackAt(r.d,6).fresh,[10])
 assert.deepEqual(stackAt(r.d,0).fresh,[20,30,40])
 assert.equal(r.d.inv.manure,1)
})
test('repeated swaps, splits, quick transfer and sorting conserve every serving and piece of equipment',()=>{
 const {s,d,box,add}=game(),o=box([{id:'stone',n:29},{id:'pick',unit:{left:7},n:1},{id:'fruit',n:4,fresh:[4,5,6,7]}],'vault')
 add('wood',48);add('stone',30);add('fruit',16,undefined,Array.from({length:16},(_,i)=>100+i))
 add('pick',1,{left:26});add('axe',1,{left:13});add('fiber',21)
 const snapshot=()=>{
  const bag=grid(d).filter(r=>r.n),rows=bag.concat(o.contents)
  assert.equal(bag.length,occupied(d))
  assert.equal(rows.length,bag.length+chestGrid(o).filter(Boolean).length)
  return rows.flatMap(r=>{
   assert.ok(r.n>0&&r.n<=limit(r.id))
   return Array.from({length:r.n},(_,i)=>[r.id,r.fresh?.[i],r.unit?.left])
  }).sort()
 }
 const before=snapshot()
 let seed=15
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)}
 const slots=Array.from({length:35},(_,i)=>i<15?i:BOX+i-15)
 for(let i=0;i<600;i++){
  const src=slots.filter(k=>k<BOX?stackAt(d,k).n:chestGrid(o)[k-BOX])
  const op=['move','move','move','move','move','move','quick','quick','match','bag','box','all'][rand(12)]
  s.arrange(o,op,src[rand(src.length)],slots[rand(slots.length)],rand(3)?0:1+rand(14))
  assert.deepEqual(snapshot(),before)
 }
})
test('ready pots are collected on arrival. Unfinished pots and second claim do not open cooking',()=>{
 const {s,d,w,events,run}=game(),o=put(w,4,0,'pot',{dish:'broth',finish:0,done:true})
 s.order(4,0);run(3)
 assert.equal(d.inv.broth,1);assert.equal(o.dish,null)
 assert.equal(d.log.pantry.broth[0],8*DAY)
 s.serve(o);assert.equal(d.inv.broth,1)
 o.dish='broth';o.finish=50;s.order(4,0);run(1)
 assert.equal(o.dish,'broth');assert.ok(!events.some(([t])=>t==='use'))
 o.dish=null;s.order(4,0);run(1)
 assert.ok(events.some(([t,r])=>t==='use'&&r.t==='pot'))
})
test('ready pot with full bag drops a single meal without a dialog',()=>{
 const {s,d,w,events,run,add}=game()
 add('axe',15);put(w,1,0,'pot',{dish:'broth',finish:0})
 s.order(1,0);run(.4)
 assert.ok(!events.some(([t])=>t==='use'))
 assert.deepEqual(d.loot.filter(r=>r.id==='broth').map(r=>r.n),[1])
})
test('daytime web takes spear hits, calls a defender and breaks once under sustained attack',()=>{
 const {s,d,w,run,add}=game(),web=put(w,1,0,'web')
 add('spear');s.order(1,0,'spear');run(.75)
 assert.equal(web.integrity,64)
 assert.ok(w.eco.visitors.some(a=>a.kind==='webSpider'&&!a.leaving))
 for(let i=0;i<2;i++){s.attack(null,'spear',true);run(.8)}
 assert.ok(!at(w,1,0));assert.equal(condition(d,'spear'),life('spear')-3)
 assert.equal(s.attack(web,'spear'),false)
 assert.deepEqual(d.loot.map(r=>r.id).sort(),[...salvage.web].sort())
})
test('ranged hive damage uses arrows, wakes guards, persists and respects old axe cuts',()=>{
 const {s,d,w,run,add}=game(),h=put(w,4,0,'hive',{hits:1})
 add('bow');add('arrow',3);s.order(4,0,'bow');run(.9)
 assert.equal(h.integrity,5);assert.equal(d.inv.arrow,2)
 assert.ok(w.eco.swarm.length)
 const next=game(restore(d))
 next.s.order(4,0,'bow');next.run(1)
 assert.ok(!at(next.w,4,0));assert.equal(next.d.inv.arrow,1)
 assert.deepEqual(next.d.loot.map(r=>r.id).sort(),[...salvage.hive].sort())
})
for(const t of ['pigHouse','hareHouse','fishHouse'])test(t+' requires a hammer and keeps partial damage after stopping and saving',()=>{
 const {s,d,w,run,add}=game(),o=put(w,1,0,t)
 assert.ok(!s.recover);assert.equal(at(w,1,0),o)
 add('shovel');s.order(1,0,'shovel');run(1);assert.equal(at(w,1,0),o)
 add('hammer');s.order(1,0,'hammer');run(.45);s.stop()
 assert.equal(o.integrity,2);assert.equal(condition(d,'hammer'),life('hammer')-1)
 const next=game(restore(d))
 next.s.order(1,0,'hammer');next.run(1.8)
 assert.ok(!at(next.w,1,0));assert.equal(condition(next.d,'hammer'),life('hammer')-3)
 assert.deepEqual(next.d.loot.map(r=>r.id).sort(),[...salvage[t]].sort())
})
for(const [t,kind] of [['pigHouse','pig'],['hareHouse','hare']])test('player-built '+t+' admits its local resident and survives reloading',()=>{
 const {s,d,w,run,add}=game()
 for(const [id,n] of Object.entries(recipes[t].cost))add(id,n)
 assert.ok(!s.craft(t))
 put(w,-1,0,'lab')
 assert.ok(s.craft(t));s.order(1,0,t);run(1)
 assert.equal(at(w,1,0)?.t,t)
 if(kind==='hare')d.time=131
 run(3)
 assert.ok(w.eco.visitors.some(a=>a.kind===kind&&!a.leaving))
 assert.equal(at(restore(d).w,1,0).t,t)
})
test('rapid taps leave the current attack and three hammer strikes intact',()=>{
 const {w,run,add,s,d}=game()
 add('spear');add('hammer');put(w,1,0,'web')
 for(let i=0;i<21&&at(w,1,0);i++){s.order(1,0,'spear');run(.1)}
 assert.ok(!at(w,1,0));assert.equal(condition(d,'spear'),life('spear')-3)
 put(w,0,1,'fishHouse')
 for(let i=0;i<21&&at(w,0,1);i++){s.order(0,1,'hammer');run(.1)}
 assert.ok(!at(w,0,1));assert.equal(condition(d,'hammer'),life('hammer')-3)
})
test('a replaced house, burning chest or a second cook does not inherit a pending action',()=>{
 const {w,run,add,s,d,events,box}=game()
 add('hammer');put(w,0,1,'pigHouse')
 s.order(0,1,'hammer');run(.15)
 const other=put(w,0,1,'pigHouse')
 run(2)
 assert.equal(other.integrity,undefined);assert.equal(condition(d,'hammer'),life('hammer'))
 const o=box([{id:'stone',n:3}]);o.burn={lit:true}
 assert.equal(s.arrange(o,'quick',BOX),0);assert.ok(!d.inv.stone)
 const pot=put(w,-4,0,'pot',{dish:'broth',finish:0})
 s.order(-4,0);run(.16);pot.finish=.2
 run(3);assert.ok(!d.inv.broth);assert.ok(!events.some(([t])=>t==='use'))
})
