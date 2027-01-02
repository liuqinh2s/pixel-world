import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,saveData,loadData,DAY} from '../dist/game.js'
import {key,at,put,cell,generate,pass} from '../dist/world.js'
import {life,condition,storeItem} from '../dist/gear.js'
import {homeTips,exchange} from '../dist/wilds.js'
import {destination} from '../dist/atlas.js'
import {markTypes} from '../dist/marks.js'
import {openSlot,SlotChanged} from '../dist/archive.js'

function setup(time=0,ground=1,seed=731){
 const d=newGame(seed),w=d.w
 if(ground)for(let y=-22;y<=22;y++)for(let x=-22;x<=22;x++){
  const k=key(x,y);delete w.nodes[k];w.tiles[k]=w.edits[k]=ground
 }
 d.started=true;d.time=time
 const log=[],s=session(d,(t,o)=>{if(t==='note')log.push(o.text)})
 const run=seconds=>{for(let i=0;i<Math.round(seconds*50);i++)s.tick(.02)}
 function settle(){
  for(let i=0;i<700&&(s.target||s.job);i++)s.tick(.02)
  assert.ok(!s.target&&!s.job,log.at(-1))
 }
 function act(x,y,mode='hand'){s.order(x,y,mode);settle()}
 const find=kind=>w.eco.visitors.find(a=>a.kind===kind&&!a.leaving)
 const item=(id,n=1)=>storeItem(d,id,n)
 return {s,d,w,run,act,find,inv:d.inv,p:d.p,log,item,settle}
}

test('wild resources and homes follow biome boundaries on seven seeds',()=>{
 const belongs={burrow:[1],hive:[1,3],web:[2],moleHole:[2,5],pond:[4],mudVent:[4],plug:[5],pigHouse:[3],hareHouse:[1],fishHouse:[4],shellBed:[6]}
 for(const seed of [1,2,731,992,153685,201986,967439]){
  const w=generate(seed),counts={}
  let berries=0
  for(const o of Object.values(w.nodes)){
   const g=cell(w,o.x,o.y)
   if(o.t==='berry'&&g===3)berries++
   if(!belongs[o.t])continue
   assert.ok(belongs[o.t].includes(g),o.t)
   counts[o.t]=(counts[o.t]||0)+1
   if(o.t==='mudVent')assert.ok(Math.hypot(o.x,o.y)>=16)
   if(o.t.endsWith('House'))assert.ok(pass(w,o.x,o.y+1))
  }
  assert.ok(w.herdStarts.length&&w.herdStarts.every(a=>cell(w,a.x,a.y)===1))
  assert.ok(!Object.values(w.nodes).some(o=>o.t==='saltLick'))
  for(const t in belongs)assert.ok(counts[t]>=2,seed+' '+t)
  assert.ok(berries>=36,seed+' '+berries)
  if(seed===731)assert.equal(berries,184)
 }
 for(const id of Object.keys(homeTips))assert.ok(markTypes.includes(id),id)
})

test('empty pack to butterfly pollination using the real opening on 731',()=>{
 const {w,d,s,act,run,inv,log}=setup(0,0)
 assert.deepEqual(inv,{})
 for(const [x,y] of [[2,0],[1,-1],[0,-2],[3,1],[2,-3],[3,3],[0,4]])act(x,y)
 assert.ok(s.craft('axe'));assert.ok(s.craft('pick'))
 act(0,3,'pick');s.collect(d.loot.find(o=>o.id==='gold'));run(3)
 act(-2,-1,'axe');run(2);s.collect(d.loot.find(o=>o.id==='wood'));run(3)
 assert.ok(s.craft('bench'));act(1,0,'bench')
 assert.ok(s.craft('rope'));s.craft('net')
 assert.equal(inv.net,1,log.at(-1))
 const insect=w.eco.visitors.find(a=>a.kind==='butterfly'&&a.home.x===-2)
 assert.ok(insect);s.catchBug(insect);run(3)
 assert.equal(inv.butterfly,1,log.at(-1));act(0,1,'butterfly');assert.equal(inv.butterfly,1)
 assert.ok(s.craft('hoe'));act(0,1,'hoe');act(0,1,'carrotSeed');act(0,1,'butterfly')
 assert.ok(at(w,0,1).pollinated);assert.equal(inv.butterfly,0)
 assert.equal(condition(d,'net'),life('net')-1)
})
test('net use is atomic on a miss, an interrupted swing and a repeated capture',()=>{
 const {w,d,s,item,run,inv,find}=setup()
 const o=put(w,1,0,'flower');item('net');run(2.1)
 const bug=find('butterfly')
 s.catchBug(null);s.catchBug(bug);run(.12);s.stop();run(.6)
 assert.equal(condition(d,'net'),life('net'))
 s.catchBug(bug);run(.9);s.catchBug(bug);run(.9)
 assert.equal(inv.butterfly,1);assert.equal(condition(d,'net'),life('net')-1)
 assert.ok(o.rest>d.time);assert.ok(!find('butterfly'))
 run(39);assert.ok(find('butterfly'))
})
test('dark reeds give light for a lantern, preserved across reload and off-hand time',()=>{
 const {w,d,s,run,item,p,find,inv}=setup(153)
 put(w,1,0,'reed');w.tiles[key(2,0)]=w.edits[key(2,0)]=0
 item('net');item('wood');run(2.2)
 assert.ok(find('flies'));s.catchBug(find('flies'));run(1);assert.equal(inv.firefly,1)
 s.craft('lantern');p.lantern=true;run(4)
 assert.equal(inv.lantern,1);assert.ok(s.lit)
 const loaded=loadData(saveData(d,true)),again=session(loaded)
 assert.ok(again.lit);assert.equal(loaded.p.lantern,true)
 const left=condition(d,'lantern');assert.ok(left<357)
 p.lantern=false;run(1.5);assert.equal(condition(d,'lantern'),left);assert.ok(!s.lit)
})
test('bees require actual visits to flowers, then deposit and refill honey',()=>{
 const {w,run,act,inv,find}=setup()
 const h=put(w,1,0,'apiary');run(10);assert.ok(find('bee'));assert.ok(!h.honey)
 put(w,1,1,'flower');run(7);assert.ok(h.honey>0)
 act(1,0);assert.ok(inv.honey);assert.ok(!h.honey)
 run(7);assert.ok(h.honey>0)
})
test('catch a bee, build a new apiary, harvest and dismantle it without duplicates',()=>{
 const {w,s,item,run,act,find,inv,d}=setup()
 put(w,1,0,'hive');put(w,0,1,'flower');item('net');item('board');item('rope');item('shovel');put(w,1,1,'lab')
 run(2.1);s.catchBug(find('bee'));run(1);assert.equal(inv.bee,1)
 assert.ok(!s.craft('apiary'))
 item('herb',3)
 assert.ok(s.craft('apiary'));act(-1,0,'apiary');run(11)
 assert.equal(at(w,-1,0).t,'apiary');assert.ok(at(w,-1,0).honey)
 assert.ok(s.check(-1,0,'shovel'));item('hammer');act(-1,0,'hammer');assert.ok(!at(w,-1,0));assert.ok(!inv.apiary);assert.ok(s.data.loot.some(a=>a.id==='honey'))
 assert.ok(!w.eco.visitors.some(a=>a.kind==='bee'&&!a.leaving&&a.home.x===-1&&a.home.y===0))
})
test('flower visitors pollinate a planted bed',()=>{
 const {w,run}=setup()
 put(w,1,0,'flower');const plot=put(w,2,0,'bed',{crop:'veg',growth:0,moist:35})
 run(7);assert.ok(plot.pollinated)
})
test('a burrow cannot produce a second copy of the companion after feeding',()=>{
 const {w,d,s,run,item,find}=setup()
 put(w,1,0,'burrow');item('fruit');run(2.1);const a=find('rabbit')
 s.feed({...a,source:a},'fruit');run(8)
 assert.equal(d.log.pet.den,key(1,0));assert.ok(!find('rabbit'))
 assert.equal(loadData(saveData(d,true)).log.pet.den,key(1,0))
})
test('berries only yield fruit and startled coastal gulls leave one feather per bank per day',()=>{
 const {w,d,run,act,find,inv}=setup(0,3)
 put(w,1,0,'berry');run(2.1);assert.ok(!find('turkey'));act(1,0)
 assert.ok(!inv.feather);assert.equal(inv.fruit,1);assert.equal(at(w,1,0).t,'bush')
 const bank=put(w,0,1,'shellBed');run(2.4)
 assert.ok(find('turkey'));assert.ok(bank.moltAt>d.time)
 run(6);assert.equal(d.loot.filter(o=>o.id==='feather').length,1)
})
test('deer shed a stationary tuft in daylight and it can be gathered only once, even after reload',()=>{
 const {w,run,inv,d,s,item,settle}=setup()
 const a=w.eco.herds[0]
 assert.ok(a&&!a.home&&w.eco.herds.filter(m=>m.herd===a.herd).length>=3)
 a.x=1;a.y=0;delete a.from
 item('razor');s.shear(a);assert.ok(!inv.wool)
 run(1.1);assert.ok(a.x!==1||a.y!==0);assert.deepEqual(a.shed,{x:1,y:0})
 assert.deepEqual(loadData(saveData(d)).w.eco.herds[0].shed,a.shed)
 s.shear(a);settle();s.shear(a);settle()
 assert.equal(inv.wool,2);assert.ok(a.shorn>d.time+DAY-2);assert.ok(!a.shed)
 assert.ok(loadData(saveData(d)).w.eco.herds[0].shorn)
 d.time=148;run(1.1);assert.ok(a.asleep);s.shear(a);settle();assert.equal(inv.wool,2)
})
test('a spider nest is safe in dry daylight but guarded in rain',()=>{
 const {w,run,act,find,inv}=setup(0,2)
 put(w,1,0,'web');run(2.1);assert.ok(!find('webSpider'));act(1,0);assert.equal(inv.silk,2)
 const rainy=setup(92,2)
 put(rainy.w,1,0,'web');rainy.run(2.1);assert.ok(rainy.s.sky.wet)
 assert.ok(rainy.find('webSpider'));rainy.act(1,0);assert.ok(!rainy.inv.silk)
})
test('a vent warns, injures and cannot reach dry ground',()=>{
 const {w,p,run,find}=setup(0,4)
 put(w,1,0,'mudVent');run(2.24);assert.ok(find('arm')?.warn);assert.equal(p.hp,100)
 run(1.1);assert.ok(p.hp<100)
 w.tiles[key(0,0)]=1;const hp=p.hp;run(3);assert.equal(p.hp,hp)
})
test('only an opened rock can produce bats, and only at dusk',()=>{
 const {w,d,run,item,act,find}=setup(0,5)
 put(w,1,0,'plug');item('pick');run(2.1);assert.ok(!find('bat'))
 act(1,0,'pick');assert.equal(at(w,1,0).t,'cave')
 run(3);assert.ok(!find('bat'));d.time=121;run(3);assert.ok(find('bat'))
 const closed=setup(121,5);put(closed.w,1,0,'plug');closed.run(4);assert.ok(!closed.find('bat'))
})
test('wetland frog and ridge mole share the same ownership rules',()=>{
 const {w,run,act,find,inv}=setup(0,4)
 put(w,1,0,'pond');put(w,-1,0,'moleHole');run(2.2)
 assert.ok(find('frog'));assert.ok(find('mole'));act(-1,0);act(-1,0)
 assert.equal(inv.stone,2);delete w.nodes[key(1,0)];run(3);assert.ok(!find('frog'))
})
for(const [house,[cost,n,reward,m]] of Object.entries(exchange)){
 test(house+' processes only its inputs and rests between batches in both shifts',()=>{
  const night=house==='hareHouse'
  const {w,run,inv,item,act,find}=setup(night?125:0)
  put(w,1,0,house);item(cost,n*2);run(2.1)
  assert.ok(find(({hareHouse:'hare',pigHouse:'pig',fishHouse:'fin'})[house]))
  act(1,0,cost);act(1,0,cost);assert.equal(inv[cost],n);assert.equal(inv[reward],m)
  const other=setup(night?0:125)
  put(other.w,1,0,house);other.item(cost,n);other.act(1,0,cost);assert.equal(other.inv[reward],m)
 })
}
test('harvested shell, wool, feather, silk and honey all have functional recipes',()=>{
 const {w,p,act,s,item,inv}=setup()
 put(w,1,0,'shellBed');act(1,0);act(1,0);assert.equal(inv.shell,1)
 for(const id of ['herb','honey','silk','feather','rod'])item(id)
 item('wool',2);p.hp=52
 for(const id of ['salve','lining','lure']){s.craft(id);assert.equal(inv[id],1);s.useWild(id);assert.equal(inv[id],0)}
 assert.equal(p.hp,90);assert.equal(p.bait,3);assert.equal(p.wrap,DAY)
})
test('regrowth persists, never replaces a new building or a dug channel',()=>{
 const {w,act,d,item}=setup()
 for(const x of [-1,0,1]){put(w,x,1,'grass');act(x,1)}
 item('shovel');act(0,1,'shovel');act(0,1,'shovel');put(w,1,1,'bench')
 const loaded=loadData(saveData(d,true));loaded.time=DAY*.8
 const s=session(loaded)
 for(let i=0;i<120;i++)s.tick(.02)
 assert.equal(at(loaded.w,-1,1)?.t,'grass');assert.equal(at(loaded.w,1,1)?.t,'bench')
 assert.ok(!at(loaded.w,0,1));assert.ok(loaded.w.eco.cuts[key(0,1)])
})
test('compact saves round-trip ownership, seed, exploration and reject overlapping runs',()=>{
 const d=newGame(731);session(d);const compressed=saveData(d,true)
 assert.ok(compressed.length<saveData(d).length/4)
 const b=loadData(compressed);assert.deepEqual(b.w.seen,d.w.seen)
 assert.deepEqual(b.w.eco.visitors,d.w.eco.visitors)
 const a=JSON.parse(compressed);a.seen={runs:[1,5,3,6]}
 assert.throws(()=>loadData(JSON.stringify(a)),/bad map run/)
})
function memory(){
 const slots=new Map(),local=new Map()
 const db={transaction(){
  const tx={abort(){tx.ended=true;tx.onabort()},objectStore(){return {
   get(key){const req={};queueMicrotask(()=>{req.result=slots.get(key);req.onsuccess();if(!tx.ended)tx.oncomplete()});return req},
   put(o,key){slots.set(key,o)}
  }}}
  return tx
 }}
 const localStorage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)}
 const indexedDB={open(){const req={result:db};queueMicrotask(()=>req.onsuccess());return req}}
 return {local,slots,localStorage,indexedDB}
}
test('a stale tab cannot overwrite the active IndexedDB slot',async()=>{
 const env=memory(),open=()=>openSlot('game',JSON.parse,env)
 const a=await open(),b=await open()
 await Promise.all([a.write('1'),a.write('2')]);await assert.rejects(b.write('3'),SlotChanged)
 assert.equal((await open()).data,2);assert.equal(env.slots.get('game').backup,'1')
})
test('a damaged primary restores the backup and storage quota can spill into IndexedDB',async()=>{
 const env=memory(),open=()=>openSlot('game',JSON.parse,env)
 env.local.set('game','{bad');env.local.set('game.bak','5')
 const a=await open();assert.equal(a.data,5);assert.ok(a.recovered)
 env.localStorage.setItem=()=>{throw Error('quota')}
 await a.write('6');assert.ok(a.external);assert.equal((await open()).data,6)
 assert.equal(env.slots.get('game').backup,'5')
})
test('legacy local slots reject competing changes without clobbering a backup',async()=>{
 const env=memory(),open=()=>openSlot('game',JSON.parse,env)
 env.local.set('game','1')
 const a=await open(),b=await open();await a.write('2')
 assert.throws(()=>b.write('3'),SlotChanged);assert.equal(env.local.get('game.bak'),'1')
 assert.equal((await open()).data,2)
})

test('a v4 delta save gets homes only in free unseen cells, once',()=>{
 const seed=731,d=newGame(seed)
 const a=JSON.parse(saveData(d))
 const old=generate(seed,false,true)
 a.v=4;delete a.classic
 const protectedCell=key(45,21),removed=key(2,0)
 a.nodes[protectedCell]={x:45,y:21,t:'tent'};a.nodes[removed]=null
 const b=loadData(JSON.stringify(a))
 assert.ok(b.w.classic);assert.equal(b.w.nodes[protectedCell].t,'tent')
 assert.ok(!b.w.nodes[removed]);assert.deepEqual(b.w.tiles,old.tiles)
 let count=0
 for(const k in b.w.nodes){
  if(+k===protectedCell)continue
  if(old.nodes[k])assert.equal(b.w.nodes[k].t,old.nodes[k].t)
  else{assert.ok(!a.seen[k]);count++}
 }
 assert.ok(count>0);assert.deepEqual(loadData(saveData(b,true)).w.nodes,b.w.nodes)
})

test('map shows current harvest, danger and production status without claiming items',()=>{
 const {d,w}=setup()
 const h=put(w,1,0,'hive',{honey:2}),web=put(w,0,1,'web')
 const shop=put(w,2,0,'pigHouse',{again:10}),pond=put(w,3,0,'pond')
 const before=saveData(d,true)
 assert.match(destination(d,h),/网捉野蜂/)
 assert.doesNotMatch(destination(d,h),/可取蜂蜜/)
 assert.match(destination(d,shop),/木材 ×2.*木板 ×1.*接水增产.*10 秒/)
 assert.match(destination(d,web),/可取蛛丝/)
 assert.match(destination(d,pond),/青蛙在水边捕虫/)
 assert.equal(saveData(d,true),before)
 d.time=153
 assert.match(destination(d,web),/林蛛出巢/)
 assert.doesNotMatch(destination(d,shop),/再等/)
 assert.match(destination(d,put(w,2,1,'hareHouse')),/任意蔬菜.*接水增产/)
})
