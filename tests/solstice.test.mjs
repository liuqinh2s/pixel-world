import {demolish} from './hammer-helper.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,saveData,loadData,DAY} from '../dist/game.js'
import {key,at,put} from '../dist/world.js'
import {RAID} from '../dist/den.js'
import {storeItem} from '../dist/gear.js'
import {organize} from '../dist/packs.js'
import {datesFor,stock,tendPantry} from '../dist/pantry.js'
import {forecast,inLight,routes} from '../dist/voyage.js'
function start(day=1,t=0){
 const d=newGame(38),{w}=d
 for(let x=-14;x<=14;x++)for(let y=-14;y<=14;y++){
  const k=key(x,y)
  delete w.nodes[k];w.tiles[k]=w.edits[k]=1
 }
 d.time=(day-1)*DAY+t;d.started=true;w.eco.herds=[]
 d.home=key(-2,0);put(w,-2,0,'tent')
 return d
}
const play=(s,n,act)=>{for(let i=0;i<Math.round(n*25);i++){act?.();s.tick(.04)}}
const resume=d=>session(loadData(saveData(d,true)))
const flush=(d,s)=>tendPantry(d,s.stow,()=>{})
test('Seasonal raids replace scheduled waves and follow custom starting seasons',()=>{
 const d=start()
 assert.deepEqual([4,7,10,13,16,19,22,25,28,31,34,37].map(n=>forecast(d,n)),['den','den','den','den','kite','fog','frost','flood','kite','fog','frost','flood'])
 d.firstSeason=3
 assert.deepEqual([13,16,19,22].map(n=>forecast(d,n)),['frost','den','kite','fog'])
})
for(const [n,type] of [[16,'kite'],[22,'frost']])test(type+' locks, survives reload, can be dodged and killed and pays a single trophy',()=>{
 const d=start(n,RAID-.15);storeItem(d,'spear',1)
 const s=session(d);play(s,.4)
 assert.equal(s.watch.pack.length,1);assert.equal(s.watch.pack[0].kind,type)
 const e=resume(d),w=e.watch,b=w.pack[0],p=e.data.p
 p.torch=60
 const effects=[]
 const a=session(e.data,(type,o)=>{if(type==='impact')effects.push(o)})
 let dodges=0,broke=false
 for(let i=0;i<1000&&w.r.running;i++){
  if(a.warning()&&a.dodge())dodges++
  a.attack(null,'spear',false);a.tick(.04)
  if(type==='frost'&&!b.armor)broke=true
 }
 assert.ok(dodges);assert.ok(effects.length);assert.equal(b.hp,0)
 if(type==='frost')assert.ok(broke)
 else assert.ok(b.turned)
 assert.equal(w.r.next,n+3);assert.equal(w.tower.log.marks[type],1)
 const re=resume(a.data);play(re,1)
 assert.equal(re.watch.pack.length,0);assert.equal(re.watch.tower.log.marks[type],1)
})
test('A rematch never steals a scheduled slot, charges once, and survives saving',()=>{
 const d=start(14);put(d.w,0,1,'altar');d.inv.gold=2
 const a=session(d);assert.ok(a.watch.call('kite'));assert.ok(!a.watch.call('kite'))
 assert.equal(d.inv.gold,1)
 const b=resume(d);assert.equal(b.watch.forecastType(),'kite')
 b.data.time=13*DAY+RAID-.1;play(b,.5)
 assert.equal(b.watch.r.next,16);assert.equal(b.watch.active().length,1)
 assert.ok(!b.watch.call('frost'))
})
test('Dry dives smoulder instead of destroying anything. Nearby water supplies a long opening',()=>{
 const d=start(16,138),s=session(d),a={kind:'kite'}
 const tree=put(d.w,0,1,'oak')
 const dry=s.watch.impact(a,{x:0,y:0},false)-d.time
 assert.equal(tree.burn.lit,false);assert.ok(tree.burn.until>=d.time+7)
 d.w.eco.cuts[key(1,0)]={linked:true,water:42}
 const wet=s.watch.impact(a,{x:0,y:0},false)-d.time
 assert.ok(wet>dry+2)
})
test('Fog drains unlit players and disables an unlit guard post. Beacon restores both',()=>{
 const d=start(19,RAID-2),s=session(d)
 put(d.w,0,1,'altar');const r=s.watch.r
 Object.assign(r,{post:{x:0,y:1},active:'ward',levels:{ward:3},charges:3})
 assert.ok(!s.watch.signal());play(s,.75)
 assert.ok(d.p.mind<92)
 Object.assign(s.watch.tower.log,{pos:r.post,stage:2})
 assert.ok(s.watch.signal());play(s,12)
 assert.equal(r.repelled,3);assert.equal(s.watch.tower.log.marks.fog,1)
})
test('Third spring has a distinct noncombat challenge, safe paths and persistent plugging progress',()=>{
 const d=start(25,RAID-.1),s=session(d)
 d.w.tiles[key(2,3)]=d.w.edits[key(2,3)]=0
 d.w.eco.cuts[key(2,2)]={water:42,linked:true}
 play(s,.2)
 assert.equal(s.watch.pack.length,0);assert.equal(s.watch.r.gaps.length,2)
 assert.equal(s.watch.r.diverted,1)
 const a=s.watch.intercept();s.approach(a.x,a.y)
 play(s,2.8);assert.equal(s.watch.r.gaps.length,1)
 const b=resume(d),next=b.watch.intercept();b.approach(next.x,next.y)
 play(b,5)
 assert.equal(b.watch.r.running,false);assert.equal(b.data.stats.floods,1)
 assert.equal(b.data.inv.gear,1);assert.equal(b.data.inv.gold,1)
 assert.equal(b.watch.r.next,28)
})
test('Ignoring spring flood only wets, extinguishes and slows growth, leaving the buildings in place',()=>{
 const d=start(25,RAID-.1),s=session(d)
 const h=put(d.w,1,0,'fire',{fuel:94}),plot=put(d.w,-1,0,'ripe',{crop:'veg',growth:1,moist:40})
 play(s,.5);s.watch.r.end=d.time+.25;play(s,.32)
 assert.equal(s.watch.r.losses,3);assert.ok(d.p.wet>99)
 assert.equal(h.fuel,0);assert.equal(plot.t,'bed');assert.equal(plot.crop,'veg')
})
test('Cold storage keeps independent harvests, partial withdrawal and reload cannot refresh older fruit',()=>{
 const d=start(),s=session(d),o=put(d.w,0,1,'cellar',{contents:[]})
 storeItem(d,'fruit',2);d.time+=DAY*3;storeItem(d,'fruit',1);organize(d)
 assert.equal(s.transfer(o,true,d.slots.indexOf('fruit')),3)
 assert.deepEqual(o.contents[0].fresh.map(x=>(x-d.time)/DAY),[8,8,20])
 const z=resume(d),v=z.data,box=at(v.w,0,1)
 v.time+=4*DAY;z.transfer(box,false,0,1)
 assert.equal(stock(v,'fruit')[0],v.time+DAY)
 organize(v);z.transfer(box,true,v.slots.indexOf('fruit'))
 assert.deepEqual(box.contents[0].fresh.map(x=>(x-v.time)/DAY),[4,4,16])
 v.time+=4.5*DAY;play(z,1.1)
 assert.equal(box.contents[0].n,1)
 assert.equal(datesFor(v,box.contents[0],true).length,1)
 assert.ok(v.loot.some(o=>o.id==='manure'&&o.n===2))
})
test('Sleep, discarding, retrieval and bait do not reset expiry. Honey and medicine are durable',()=>{
 const d=start(),s=session(d)
 for(const id of ['fruit','honey','flask','roast','meat'])storeItem(d,id,1)
 d.time=4.98*DAY
 assert.ok(s.watch.lure('meat'));assert.ok(s.watch.reclaim())
 assert.ok(s.discard('fruit',0,0));assert.ok(s.acquire(d.loot.at(-1)))
 s.sleep(at(d.w,-2,0));assert.equal(d.inv.fruit,0);assert.equal(d.inv.meat,0)
 assert.equal(d.inv.manure,2);assert.equal(d.inv.roast,1)
 d.time=9*DAY;flush(d,s);assert.equal(d.inv.roast,0)
 assert.equal(d.inv.flask,1);assert.equal(d.inv.honey,1)
})
test('Beacon construction consumes once, protects tech access, can be moved, ships pay once and return on reload',()=>{
 const d=start(23),s=session(d),tower=s.watch.tower
 const table=put(d.w,0,1,'altar');d.w.eco.cuts[key(0,2)]={linked:true,water:42}
 Object.assign(d.inv,{gold:7,ice:8,wood:11,stone:5,gear:1,feather:1,silk:4})
 Object.assign(tower.log.marks,{den:1,kite:1,fog:1,frost:1})
 assert.ok(!tower.build());s.watch.r.levels.stove=3
 for(let i=0;i<3;i++)assert.ok(tower.build())
 assert.ok(!tower.build());assert.equal(tower.log.stage,3)
 Object.assign(s.watch.r.levels,{ward:3,edge:3});assert.ok(tower.build())
 assert.ok(!tower.build());assert.equal(d.inv.gold,2);assert.ok(inLight(d,7,1))
 assert.equal(s.benchNear(),table);assert.equal(tower.log.stage,4)
 assert.ok(tower.send('snow'));assert.ok(!tower.send('snow'));assert.ok(!tower.send('forge'))
 assert.equal(d.inv.silk,2)
 const z=resume(d),v=z.data,t=z.watch.tower
 v.time+=DAY;assert.ok(t.send('snow'));assert.equal(v.inv.star,1)
 assert.equal(z.watch.cost(true),25)
 demolish(z,at(v.w,0,1));assert.ok(!inLight(v,0,0));assert.ok(!t.send('snow'))
 put(v.w,1,0,'altar');assert.ok(t.build());assert.equal(t.log.stage,4)
 for(const route of routes)while(t.rank(route.id)<2){
  Object.assign(v.inv,route.cost);assert.ok(t.send(route.id))
  v.time+=DAY;assert.ok(t.send(route.id))
 }
 assert.equal(z.watch.maxCharge(),5);assert.equal(z.watch.cost(false),21) // day 29, summer +5, northern route -4
})
test('Scale and leather helm cap at 80 percent without wasting durability on excess protection',()=>{
 const d=start(),s=session(d)
 storeItem(d,'scale',1);storeItem(d,'helm',1);s.equip('scale');s.equip('helm')
 assert.equal(s.absorb(100),20);assert.equal(d.p.worn.head.left,208)
 assert.equal(s.absorb(11),3)
})
test('Mixed-age bait breaks up before the next raid, without losing or refreshing fresh berries',()=>{
 const d=start(),s=session(d)
 storeItem(d,'fruit',1)
 d.time=4*DAY
 storeItem(d,'fruit',2)
 assert.ok(s.watch.lure('fruit'))
 const z=resume(d),v=z.data
 v.time=5*DAY+.1;flush(v,z);flush(v,z)
 assert.equal(z.watch.r.bait.length,0)
 assert.equal(v.loot.filter(o=>o.id==='manure'&&o.compost).length,1)
 const drop=v.loot.find(o=>o.id==='fruit'&&o.bait)
 assert.equal(drop.n,2);assert.ok(z.acquire(drop))
 assert.deepEqual(stock(v,'fruit'),[9*DAY,9*DAY])
})
test('A ship follows a rebuilt tower and a return can only be claimed at the new harbour',()=>{
 const d=start(23),s=session(d),t=s.watch.tower
 const o=put(d.w,0,1,'altar')
 t.log.stage=4;t.log.pos={x:0,y:1}
 t.log.ship={id:'forge',back:23}
 for(const x of [-1,10])d.w.tiles[key(x,2)]=0
 assert.deepEqual(t.berth(),{x:-1,y:2})
 demolish(s,o);assert.equal(t.berth(),undefined)
 d.p.x=10;put(d.w,10,1,'altar')
 assert.ok(t.build())
 assert.deepEqual(t.berth(),{x:10,y:2})
 d.p.x=0;assert.ok(!t.send('forge'))
 d.p.x=10;assert.ok(t.send('forge'));assert.equal(t.rank('forge'),1)
})
