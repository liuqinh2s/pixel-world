import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,saveData,NIGHT} from '../dist/game.js'
import {hostParty,readCamp,copyCamp,meet} from '../dist/party.js'
import {applyOrder} from '../dist/orders.js'
import {mirror} from '../dist/mirror.js'
import {isCode,codeOf,encodeFrame,decodeFrame} from '../dist/channel.js'
import {organize,ground} from '../dist/packs.js'
import {at,put,key,cell} from '../dist/world.js'
import {roomAPI} from '../worker/index.js'

const id='b'.repeat(64),run='a'.repeat(16)
const packet=(ops=[],extra={})=>({id,age:0,packet:{v:1,run,seen:0,name:'青苔',gather:false,ops,...extra}})
const participant=s=>s.roster.get(id).sim
const noop=()=>{}
const host=(data=copyCamp(newGame(731)))=>hostParty(data,'房主',noop)
const frame=async s=>decodeFrame(await encodeFrame(s.frame(false)))
function advance(s,seconds){
 for(let i=0;i<Math.round(seconds*50);i++)s.tick(.02,null,i*20)
}
function team(){
 const s=host()
 s.receive([packet()],0)
 return {s,d:s.sim.data,g:participant(s).data}
}
test('new co-op world, networked harvest, crafting and reconnect leave the single-player slot alone',async()=>{
 const original=newGame(731),before=saveData(original,true),s=host(copyCamp(original)),ops=[]
 s.receive([packet()],0)
 const client=mirror(await frame(s),id,noop,cmd=>ops.push([ops.length+1,cmd]))
 const sim=client.sim,d=sim.data,guest=participant(s)
 async function flush(){
  s.receive([packet(ops)],0)
  advance(s,4)
  client.apply(await frame(s))
 }
 sim.order(2,0,'hand');await flush()
 sim.order(0,-2,'hand');await flush()
 assert.equal(d.inv.stick,3);assert.equal(d.inv.flint,2)
 assert.equal(d.time,Math.round(guest.data.time))
 assert.ok(sim.craft('axe'));await flush()
 assert.equal(d.inv.axe,1);assert.equal(guest.data.inv.axe,1)
 assert.equal(s.sim.data.inv.axe,undefined)
 assert.deepEqual(d.inv,guest.data.inv)
 s.receive([],0);s.receive([packet(ops)],0)
 assert.equal(participant(s).data.inv.axe,1)
 assert.equal(s.roster.get(id).ack,ops.length)
 const restored=host(readCamp(s.write()))
 restored.receive([packet([],{run:'c'.repeat(16)})],0)
 assert.equal(participant(restored).data.inv.axe,1)
 assert.equal(saveData(original,true),before)
 assert.equal(s.sim.data.time,guest.data.time)
})
test('a contested chest row, loot stack and harvest are paid once even on retransmit',async()=>{
 const {s,d,g}=team()
 g.p.x=g.p.y=0
 const box=put(d.w,1,0,'chest',{contents:[{id:'wood',n:4},{id:'stone',n:3}]})
 const ops=[],m=mirror(await frame(s),id,noop,cmd=>ops.push([ops.length+1,cmd]))
 const chest=at(m.sim.data.w,1,0)
 assert.equal(m.sim.transfer(chest,false,0),4)
 assert.equal(s.sim.transfer(box,false,0),4)
 s.receive([packet(ops)],0);m.apply(await frame(s))
 assert.equal(d.inv.wood,4);assert.ok(!g.inv.stone&&!g.inv.wood)
 assert.equal(chest.contents[0].id,'stone')
 assert.equal(m.sim.transfer(chest,false,0),3)
 s.receive([packet(ops)],0);s.receive([packet(ops)],0)
 assert.equal(g.inv.stone,3);assert.equal(box.contents.length,0)
 ground(d,{id:'gold',n:2},0,0)
 const loot=d.loot.at(-1)
 m.apply(await frame(s));m.sim.collect(m.sim.data.loot.at(-1));s.sim.collect(loot)
 s.receive([packet(ops)],0);advance(s,2)
 assert.equal((g.inv.gold||0)+(d.inv.gold||0),2)
 assert.equal(d.loot.length,0)
 s.sim.order(2,0);participant(s).order(2,0);advance(s,4)
 assert.equal((g.inv.stick||0)+(d.inv.stick||0),3)
})
test('guest reshapes a tile and builds a campfire that both players see',async()=>{
 const {s,d,g}=team()
 g.p.x=g.p.y=0
 const k=key(1,0)
 delete d.w.nodes[k];d.w.edits[k]=d.w.tiles[k]=1
 g.inv.shovel=1;g.kit.shovel=[{left:48}];g.inv.campfire=1;organize(g)
 const ops=[],m=mirror(await frame(s),id,noop,cmd=>ops.push([ops.length+1,cmd]))
 m.sim.order(1,0,'shovel')
 s.receive([packet(ops)],0);advance(s,2);m.apply(await frame(s))
 assert.equal(g.inv.sod1,1)
 assert.equal(cell(m.sim.data.w,1,0),7)
 m.sim.order(1,0,'campfire')
 s.receive([packet(ops)],0);advance(s,3);m.apply(await frame(s))
 assert.equal(at(d.w,1,0)?.t,'campfire')
 assert.ok(Math.abs(at(m.sim.data.w,1,0).fuel-at(d.w,1,0).fuel)<.0001)
 assert.equal(g.inv.campfire,0)
})
test('a companion stepping into the build tile before hammer contact blocks placement without payment',()=>{
 const {s,d,g}=team()
 d.inv.chest=1
 s.sim.order(1,0,'chest');advance(s,.16)
 assert.ok(s.sim.job)
 g.p.x=1.58;g.p.y=0
 advance(s,.5)
 assert.equal(at(d.w,1,0),undefined);assert.equal(d.inv.chest,1)
 assert.equal(g.p.x,1.58)
 g.p.x=2
 s.sim.order(1,0,'chest');advance(s,1)
 assert.equal(at(d.w,1,0).t,'chest');assert.equal(d.inv.chest,0)
})
test('meeting a companion stops alongside them, and short direction taps survive packet coalescing',()=>{
 const {s,g,d}=team()
 g.p.x=3;g.p.y=1
 assert.ok(meet(participant(s),d.p))
 advance(s,3)
 assert.ok(Math.hypot(g.p.x,g.p.y)>=.89)
 assert.ok(Math.hypot(g.p.x,g.p.y)<1.5)
 const prev=g.p.x
 s.receive([packet([[1,['step',-1,0]]])],0)
 advance(s,.5)
 assert.ok(g.p.x<prev&&prev-g.p.x<.6)
})
test('one clock, shared light at night and player-specific graves and revival',async()=>{
 const {s,d,g}=team()
 g.p.x=g.p.y=0
 d.time=NIGHT+1;g.p.torch=40
 advance(s,2)
 assert.ok(s.sim.lit)
 assert.equal(g.time,d.time)
 assert.ok(Math.abs(d.time-(NIGHT+3))<.001)
 g.inv.wood=5;g.p.hp=-1;g.p.torch=0
 advance(s,2.6)
 assert.ok(g.dead);assert.equal(d.dead,false)
 assert.ok(d.loot.some(l=>l.grave===id+'-1'&&l.id==='wood'&&l.n===5))
 const prev=d.time
 s.receive([packet([[1,['revive']]])],0)
 advance(s,1)
 assert.equal(g.dead,false);assert.ok(g.p.torch>0)
 assert.ok(Math.abs(d.time-prev-1)<.001)
 assert.ok((await frame(s)).states[id].p.hp>0)
})
test('shared tentacle targets the closest player once and the remote client sees its tell',async()=>{
 const {s,d,g}=team()
 d.p.x=-4;g.p.x=g.p.y=0
 d.w.edits[key(0,0)]=d.w.tiles[key(0,0)]=4
 const a={kind:'arm',x:1,y:0,home:{x:1,y:0},resident:true,since:0,wait:60,seed:0}
 put(d.w,1,0,'mudVent',{awakeUntil:60});d.w.eco.visitors.push(a)
 advance(s,.3)
 const f=await frame(s)
 assert.ok(f.tells.some(([i,t,who])=>who===id&&i===a.linkId))
 const m=mirror(f,id,noop,()=>1)
 assert.ok(m.sim.warning())
 advance(s,.68);assert.equal(g.p.hp,89)
 advance(s,.28);assert.equal(g.p.hp,78);assert.equal(d.p.hp,100)
})
test('command validation, room capacity, pause and safe retries',async()=>{
 const {s,d,g}=team()
 const box=put(d.w,40,40,'chest',{contents:[{id:'gold',n:8}]})
 for(const cmd of [['transfer',[40,40,'chest'],false,0,false,'gold'],['order',500,500,'hand'],['craft','unknown'],['hand','axe'],['unknown'],null])applyOrder(participant(s),cmd)
 assert.equal(g.p.hand,'hand');assert.equal(box.contents[0].n,8);assert.ok(!g.inv.gold)
 const guests=[packet([[1,['order',2,0,'hand']]]),...['c','d','e'].map(c=>({...packet(),id:c.repeat(64)}))]
 s.receive(guests,0,true)
 assert.equal(s.roster.size,4);assert.equal(s.roster.get(id).ack,0)
 s.receive(guests,0,false)
 assert.equal(s.roster.get(id).ack,1)
 const f=await frame(s)
 assert.equal(f.players.length,4);assert.ok(!f.world.inv);assert.ok(!f.states[id].p.closet)
 await assert.rejects(decodeFrame('j{"example":"<tag>"}'))
})
test('room relay uses private host authority, three guest seats, expiry and deletion',{skip:Number(process.versions.node.split('.')[0])<24},async t=>{
 const {localDB}=await import('../scripts/room-dev.mjs')
 const DB=localDB(),env={DB}
 t.after(()=>DB.close())
 let now=50000,code
 const post=(op,who,more={})=>roomAPI(new Request('https://game.example/camp/'+op,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code,secret:who.repeat(32),...more})}),env,now)
 code=(await(await post('create','a')).json()).code
 assert.ok(isCode(code));assert.equal(codeOf('https://example.test/#camp='+code),code)
 const join=c=>post('guest',c,{packet:packet().packet,since:-1})
 for(const c of 'bcd')assert.equal((await join(c)).status,200)
 assert.equal((await join('e')).status,409)
 assert.equal((await post('host','b',{frame:'fake'})).status,410)
 const res=await(await post('host','a',{frame:'world'})).json()
 assert.equal(res.guests.length,3);assert.equal((await(await join('c')).json()).frame,'world')
 await post('leave','c');assert.ok((await join('e')).ok)
 now+=14001
 assert.equal((await(await post('host','a',{frame:''})).json()).guests.length,0)
 assert.ok((await join('b')).ok)
 await post('end','b');assert.ok((await join('b')).ok)
 await post('end','a');assert.equal((await join('b')).status,410)
 code=(await(await post('create','a')).json()).code
 now+=35001
 assert.equal((await join('b')).status,410)
})

test('simultaneous drag rejects a stale chest; fresh swaps, split and quick-stack survive reconnect',async()=>{
 const {s,d,g}=team()
 g.p.x=g.p.y=0
 g.inv.wood=12;g.inv.gold=3;organize(g)
 const box=put(d.w,1,0,'chest',{contents:[{id:'wood',n:5},{id:'stone',n:9}]})
 const ops=[],m=mirror(await frame(s),id,noop,cmd=>ops.push([ops.length+1,cmd]))
 const chest=at(m.sim.data.w,1,0)
 const flush=async()=>{s.receive([packet(ops)],0);m.apply(await frame(s))}
 assert.equal(m.sim.arrange(chest,'move',1,33),3)
 assert.equal(s.sim.arrange(box,'move',33,37),9)
 await flush()
 assert.equal(g.inv.gold,3);assert.ok(!g.inv.stone)
 assert.equal(box.contents[1].cell,5)
 assert.equal(m.sim.arrange(chest,'move',1,37),3)
 assert.equal(m.sim.arrange(chest,'move',1,14,4),4)
 assert.equal(m.sim.arrange(chest,'match'),12)
 await flush();await flush()
 assert.equal(g.inv.wood,0);assert.equal(g.inv.stone,9);assert.equal(g.inv.gold,0)
 assert.equal(g.slots[14],'stone');assert.equal(g.p.stacks.stone[1].n,4)
 assert.deepEqual(box.contents.map(r=>[r.cell,r.id,r.n]),[[0,'wood',17],[5,'gold',3]])
 const next=host(readCamp(s.write()))
 next.receive([packet([],{run:'d'.repeat(16)})],0)
 const guest=participant(next).data
 assert.equal(guest.p.stacks.stone[1].n,4)
 assert.equal(at(guest.w,1,0).contents[1].cell,5)
})
test('a guest can put away a lit lantern while it is using fuel. Host wear wins',async()=>{
 const {s,d,g}=team()
 g.p.x=g.p.y=0
 g.inv.lantern=1;g.kit.lantern=[{left:34.8,water:0}];g.p.lantern=true;organize(g)
 const box=put(d.w,1,0,'chest',{contents:[]})
 const ops=[],m=mirror(await frame(s),id,noop,cmd=>ops.push([ops.length+1,cmd]))
 g.kit.lantern[0].left=34.3
 const chest=at(m.sim.data.w,1,0)
 assert.equal(m.sim.arrange(chest,'move',0,34),1)
 s.receive([packet(ops)],0)
 assert.equal(box.contents[0].unit.left,34.3)
 assert.equal(g.inv.lantern,0);assert.equal(g.p.lantern,false)
})

test('expired campfires and removed placed objects disappear, regrown plants return to guests',async()=>{
 const {s,d}=team(),k=key(0,-1),twig=key(2,0)
 const m=mirror(await frame(s),id,noop,noop)
 const copy=m.sim.data.w
 assert.equal(at(copy,0,-1),undefined)
 put(d.w,0,-1,'campfire',{fuel:1})
 delete d.w.nodes[twig]
 m.apply(await frame(s))
 assert.equal(at(copy,0,-1).t,'campfire')
 assert.equal(at(copy,2,0),undefined)
 delete d.w.nodes[k];put(d.w,2,0,'twig')
 m.apply(await frame(s))
 assert.equal(at(copy,0,-1),undefined)
 assert.deepEqual(at(copy,2,0),{t:'twig',x:2,y:0})
 put(d.w,0,-1,'chest',{contents:[]})
 m.apply(await frame(s))
 put(d.w,0,-1,'bed',{crop:'veg',moist:65})
 m.apply(await frame(s))
 delete d.w.nodes[k];m.apply(await frame(s))
 assert.equal(at(copy,0,-1),undefined)
})

test('split supplies and the first tree count for both players, the timber badge is personal',()=>{
 const {s,d,g}=team()
 d.inv.stick=1;g.inv.flint=1
 advance(s,2.4)
 for(const a of [d,g])assert.ok(a.stats.book.done.gather)
 g.stats.chopped=10
 advance(s,2.1)
 for(const a of [d,g])assert.ok(a.stats.book.done.chop)
 assert.ok(g.stats.book.awards.timber);assert.ok(!d.stats.book.awards.timber)
})
test('a delayed guest can follow the current path, then stops exactly on a host pause',async()=>{
 const {s,d,g}=team()
 for(let x=0;x<7;x++)delete d.w.nodes[key(x,0)]
 g.p.x=0;g.p.y=0
 const m=mirror(await frame(s),id,noop,()=>1)
 participant(s).approach(6,0)
 advance(s,.14);m.apply(await frame(s))
 const p=m.sim.data.p
 for(let i=0;i<14;i++)m.smooth(.016,null)
 assert.ok(p.x>g.p.x&&p.x-g.p.x<1)
 const x=p.x
 advance(s,.1);m.apply(await frame(s));m.smooth(.016,null)
 assert.ok(p.x>=x-.001)
 const paused=await frame(s);paused.paused=true
 m.apply(paused)
 assert.equal(p.x,paused.states[id].p.x);assert.equal(m.sim.data.time,paused.world.time)
})
test('a guest can cancel an order before the first movement packet arrives',async()=>{
 const {s}=team(),ops=[]
 const client=mirror(await frame(s),id,noop,cmd=>ops.push([ops.length+1,cmd]))
 client.sim.approach(0,1)
 client.sim.stop()
 assert.deepEqual(ops.map(([,cmd])=>cmd[0]),['approach','stop'])
 s.receive([packet(ops)],0)
 assert.equal(participant(s).target,null)
})

test('only linked stations share new blueprints, pressure and learning survive a guest round trip',async()=>{
 const {plumb}=await import('../dist/farm.js')
 const {s,d,g}=team(),w=d.w
 const table=put(w,1,0,'bench')
 put(w,2,0,'pump');w.tiles[key(3,0)]=w.edits[key(3,0)]=0;plumb(w)
 assert.ok(s.sim.canLearn('cage',table));assert.ok(s.sim.canLearn('hareHouse',table))
 assert.ok(!s.sim.canLearn('reaper',table))
 Object.assign(d.inv,{wood:6,stone:6,rush:2,fiber:6})
 const mind=d.p.mind
 assert.ok(s.sim.assembly('cage',table,true))
 assert.equal(d.p.mind,mind)
 for(const id of ['cage','board','cut','paper'])assert.ok(g.p.learned.includes(id))
 const client=mirror(await frame(s),id,noop,noop)
 assert.ok(client.sim.canLearn('cage',null))
 delete w.nodes[key(2,0)];plumb(w)
 assert.ok(!s.sim.canLearn('hareHouse',table));assert.ok(s.sim.canLearn('cage',null))
 assert.ok(s.sim.craft('rope',table));assert.ok(!g.p.learned.includes('rope'))
})
test('two players taking one harvest and a two-ingredient meal cannot duplicate either',()=>{
 const {s,d,g}=team(),w=d.w
 g.p.x=g.p.y=0
 const guest=participant(s),net=put(w,0,1,'trap')
 applyOrder(guest,['takeBird',[0,1,'trap']]);s.sim.takeBird(net)
 assert.equal(g.inv.seed,2);assert.ok(!d.inv.seed)
 const pot=put(w,1,0,'pot')
 Object.assign(g.inv,{fruit:1,herb:1,wood:1})
 applyOrder(guest,['brew',[1,0,'pot'],['fruit','herb']])
 assert.equal(pot.dish,'tea')
 advance(s,6)
 s.sim.serve(pot);applyOrder(guest,['serve',[1,0,'pot']])
 assert.equal(d.inv.tea,1);assert.ok(!g.inv.tea)
})
