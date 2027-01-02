import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,homesteadStart,session,saveData,loadData,DAY,DUSK,NIGHT} from '../dist/game.js'
import {at,put,key,pass,setProjection} from '../dist/world.js'
import {storeItem} from '../dist/gear.js'
import {organize,chestGrid} from '../dist/packs.js'
import {plumb,supplied} from '../dist/farm.js'
import {footprint,beside,arrangeError,currentHouse,siteError,limits} from '../dist/homestead.js'
import {landing} from '../dist/afterlife.js'
import {copyCamp,hostParty,readCamp} from '../dist/party.js'
import {mirror} from '../dist/mirror.js'
import {applyOrder} from '../dist/orders.js'
import {encodeFrame,decodeFrame} from '../dist/channel.js'
import {roomGeometry} from '../dist/interior.js'
import {coordinates,gestures} from '../dist/controls.js'
import {demolish} from './hammer-helper.js'

const play=(s,seconds)=>{for(let i=0;i<Math.round(seconds*50);i++)s.tick(.02,null,i*20)}
function build(d=homesteadStart()){
 const events=[],s=session(d,(type,e)=>events.push([type,e]))
 s.order(1,1,'lodge');play(s,2)
 const o=at(d.w,1,1)
 assert.equal(o?.t,'lodge')
 return {d,s,o,events}
}
function enter(){
 const a=build(),{s,d,o}=a
 s.order(1,2,'hand');play(s,.3)
 assert.equal(currentHouse(d),o)
 return a
}
function go(s,id){
 const [,x,y]=currentHouse(s.data).pieces.find(([t])=>t===id)
 s.indoor('go',x,y);play(s,3)
 assert.ok(beside(s.data,currentHouse(s.data),id),id)
}
function expand(s){
 const o=currentHouse(s.data)
 assert.ok(s.indoor('expand',0,0,0,o.revision))
 assert.deepEqual(limits(o),[6,8])
}

test('ordinary save builds a real six-cell house from raw materials, walks to the front door and back',()=>{
 const d=newGame(731),s=session(d)
 assert.equal(d.inv.lodge,undefined)
 for(const [id,n] of Object.entries({wood:9,stone:6,fiber:4}))storeItem(d,id,n)
 assert.ok(!s.assembly('lodge'))
 put(d.w,-1,0,'bench')
 assert.ok(s.assembly('lodge',s.benchNear(),true))
 assert.equal(d.inv.lodge,1)
 s.order(5,-2,'lodge');play(s,3)
 assert.equal(d.inv.lodge,0)
 for(const [i,j] of footprint)assert.equal(pass(d.w,5+i,-2+j),j===1)
 storeItem(d,'torch',1);s.lightTorch()
 s.order(0,0,'hand');play(s,3);s.order(4,-3,'hand');play(s,3)
 assert.equal(currentHouse(d),at(d.w,5,-2))
 assert.ok(!d.p.torchHeld)
 assert.deepEqual(landing(d),{x:5,y:-1,t:'lodge'})
 s.indoor('go',-2,-4);play(s,2)
 assert.equal(d.p.inside.x,-2)
 const fresh=loadData(saveData(d,true)),again=session(fresh)
 assert.deepEqual(fresh.p.inside,d.p.inside)
 again.indoor('go',0,0);play(again,3)
 assert.ok(!fresh.p.inside)
 assert.deepEqual([fresh.p.x,fresh.p.y],[5,-1])
 assert.equal(at(fresh.w,4,-3).lot,key(5,-2))
})

test('multiple dwellings keep separate layouts, contents and exits on a shared map',()=>{
 const {s,d,o}=enter()
 s.indoor('style',1,0,0,o.revision)
 go(s,'cupboard');organize(d)
 s.transfer(o,true,d.slots.indexOf('wood'))
 s.indoor('exit');play(s,3)
 storeItem(d,'lodge',1)
 s.order(5,-2,'lodge');play(s,4)
 const second=at(d.w,5,-2)
 assert.equal(second.t,'lodge')
 s.order(5,-2,'hand');play(s,.3)
 assert.equal(currentHouse(d),second);assert.notEqual(second.serial,o.serial)
 assert.equal(second.contents.length,0);assert.equal(second.style,0)
 go(s,'cupboard');assert.equal(s.transfer(o,false,0),0)
 assert.equal(o.contents[0].n,2)
 const next=loadData(saveData(d,true)),again=session(next)
 assert.equal(at(next.w,1,1).style,1)
 assert.equal(currentHouse(next).style,0)
 next.time=NIGHT+1;again.indoor('exit');play(again,4)
 assert.deepEqual([next.p.x,next.p.y],[5,-1]);assert.ok(again.lit)
})

test('a returning guest cannot occupy a different house rebuilt on the same plot',()=>{
 const host=hostParty(copyCamp(build().d),'屋主',()=>{})
 const id='b'.repeat(64),packet={v:1,run:'a'.repeat(16),name:'客人',ops:[],seen:0}
 const join=()=>host.receive([{id,packet,age:0}],0)
 join()
 const guest=host.roster.get(id).sim
 guest.order(1,1,'hand');play(host,3)
 const old=currentHouse(guest.data)
 assert.ok(old)
 host.receive([],0)
 const s=host.sim,d=s.data
 demolish(s,old)
 play(host,2)
 // Collect recovered materials at the former doorway before rebuilding.
 s.collect(d.loot[0]);play(host,2);assert.equal(d.loot.length,0)
 storeItem(d,'lodge',1)
 s.order(1,1,'lodge');play(host,4)
 const fresh=at(d.w,1,1)
 assert.equal(fresh?.t,'lodge')
 assert.notEqual(fresh.serial,old.serial)
 join()
 assert.ok(!host.roster.get(id).sim.data.p.inside)
})

test('plot vetoes water, players and existing objects without taking the kit',()=>{
 const d=homesteadStart(),s=session(d)
 assert.equal(siteError(d,1,1),'')
 assert.match(siteError(d,1,1,true),/有人/)
 d.w.tiles[key(2,0)]=0
 assert.match(siteError(d,1,1),/陆地/)
 d.w.tiles[key(2,0)]=1
 put(d.w,1,2,'chest')
 s.order(1,1,'lodge');play(s,2)
 assert.equal(d.inv.lodge,1);assert.equal(at(d.w,1,2).t,'chest')
 assert.ok(!at(d.w,1,1))
})

test('a cabinet travels with the furniture, accepts inventory only at arm’s reach and must be emptied to dismantle',()=>{
 const {d,s,o,events}=enter()
 organize(d)
 const wood=d.slots.indexOf('wood')
 assert.equal(chestGrid(o).length,15)
 assert.equal(s.transfer(o,true,wood),0)
 go(s,'cupboard')
 assert.ok(events.some(([t,a])=>t==='fixture'&&o.pieces[a.i][0]==='cupboard'))
 assert.equal(s.transfer(o,true,wood),2)
 assert.match(arrangeError(d,o,2,0,-1),/入口/)
 assert.match(arrangeError(d,o,2,0,-3),/空地/)
 assert.ok(s.indoor('move',2,-3,-2,o.revision))
 assert.equal(s.transfer(o,false,0),0)
 const rev=o.revision
 assert.equal(s.indoor('move',2,-2,-1,rev-1),undefined)
 assert.deepEqual(o.pieces[2],['cupboard',-3,-2])
 assert.ok(s.indoor('style',2,0,0,rev))
 expand(s)
 assert.equal(o.contents[0].n,2)
 const next=loadData(saveData(d,true)),again=session(next),house=currentHouse(next)
 assert.equal(house.style,2);assert.equal(house.level,2)
 again.indoor('exit');play(again,3)
 assert.equal(again.transfer(house,false,0),0)
 storeItem(next,'hammer',1)
 assert.match(again.check(1,1,'hammer'),/储物柜/)
 again.order(1,1,'hand');play(again,.2)
 go(again,'cupboard');assert.equal(again.transfer(house,false,0),2)
 again.indoor('exit');play(again,3)
 demolish(again,house)
 for(const [i,j] of footprint)assert.ok(!at(next.w,1+i,1+j))
 assert.ok(!next.inv.lodge)
 assert.ok(next.loot.length>0)
})

test('hearth uses wood, food survives an indoor reload, eating and sleeping work without leaving',()=>{
 const {s,d,o}=enter();expand(s)
 const dish=['mush','mush','veg']
 s.brew(o,dish);assert.ok(!o.dish)
 go(s,'range');s.brew(o,dish)
 assert.equal(o.dish,'broth');assert.equal(d.inv.wood,1)
 assert.ok(!s.serve(o))
 const fresh=loadData(saveData(d,true)),again=session(fresh)
 play(again,11)
 assert.ok(again.serve(currentHouse(fresh)))
 assert.ok(!again.serve(currentHouse(fresh)))
 assert.equal(fresh.inv.broth,1)
 const before=fresh.p.hunger
 again.eat('broth');play(again,1.3)
 assert.ok(fresh.p.hunger>before)
 go(again,'bunk');again.nap(currentHouse(fresh))
 assert.ok(again.timeOfDay()>=DUSK)
 fresh.time=NIGHT+1;fresh.p.wet=50;fresh.p.hp=60
 play(again,3)
 assert.ok(fresh.p.wet<40);assert.ok(fresh.p.hp>=60)
 again.sleep(currentHouse(fresh))
 assert.ok(fresh.time>=DAY&&again.timeOfDay()<1)
 assert.ok(fresh.p.hp>=95&&fresh.p.inside)
})

test('a pipe at a rear corner serves the whole kitchen, including the sink, until the water freezes',()=>{
 const {s,d,o}=enter(),{w}=d
 expand(s);storeItem(d,'can',1)
 go(s,'sink');s.indoor('fill');assert.equal(d.p.water,0)
 put(w,2,-1,'pipe');put(w,2,-2,'pump');w.tiles[key(2,-3)]=0
 plumb(w);assert.ok(supplied(w,o))
 s.indoor('fill');assert.equal(d.p.water,3);assert.equal(d.kit.can[0].water,3)
 go(s,'range');s.brew(o,['mush','mush','veg'])
 assert.equal(d.inv.wood,2)
 assert.ok(Math.abs(o.finish-d.time-6.3)<.001)
 w.eco.ice=true;plumb(w);assert.ok(!supplied(w,o))
 s.indoor('exit');play(s,3);storeItem(d,'hammer',1)
 assert.match(s.check(1,1,'hammer'),/料理/)
})

test('independent rooms use per-player movement, shared cabinet, stale edit protection and authoritative guest saves',async()=>{
 const saved=enter().d,host=hostParty(copyCamp(saved),'营造',()=>{}),s=host.sim
 const id='b'.repeat(64),packet={v:1,run:'a'.repeat(16),name:'小满',ops:[],seen:0}
 const join=r=>r.receive([{id,packet,age:0}],0)
 join(host)
 const guest=host.roster.get(id).sim,frame=async()=>decodeFrame(await encodeFrame(host.frame(false)))
 const events=[],client=mirror(await frame(),id,(t,o)=>events.push([t,o]),cmd=>packet.ops.push([packet.ops.length+1,cmd]))
 const flush=async(n=3)=>{join(host);play(host,n);client.apply(await frame())}
 const d=guest.data,o=currentHouse(s.data)
 assert.ok(!d.p.inside)
 storeItem(d,'hammer',1);assert.match(guest.check(1,1,'hammer'),/有人/)
 client.sim.order(1,1,'hand');await flush()
 assert.equal(currentHouse(d),o);assert.ok(currentHouse(client.sim.data))
 client.sim.indoor('go',3,-5);await flush()
 assert.ok(beside(d,o,'cupboard'));assert.ok(beside(client.sim.data,currentHouse(client.sim.data),'cupboard'))
 assert.ok(events.some(([type])=>type==='fixture'))
 assert.equal(s.data.p.inside.y,0)
 assert.match(arrangeError(s.data,o,9,d.p.inside.x,d.p.inside.y),/有人/)
 s.indoor('go',3,-5);play(host,3);organize(s.data)
 assert.equal(s.transfer(o,true,s.data.slots.indexOf('wood')),2)
 await flush(.1)
 client.sim.transfer(currentHouse(client.sim.data),false,0);await flush(.2)
 assert.equal(d.inv.wood,2);assert.equal(o.contents.length,0)
 const rev=o.revision
 expand(s);applyOrder(guest,['indoor','style',1,0,0,rev])
 assert.equal(o.style,0)
 client.sim.indoor('style',2,0,0,o.revision);await flush(.2)
 assert.equal(o.style,2)
 client.sim.indoor('go',-3,-5);await flush()
 d.p.hp=50;const t=d.time
 applyOrder(guest,['indoor','rest']);assert.equal(d.time,t);assert.equal(d.p.hp,65)
 applyOrder(guest,['indoor','rest']);assert.equal(d.p.hp,65)
 s.indoor('exit');play(host,3);assert.ok(!s.data.p.inside&&d.p.inside)
 const restored=hostParty(readCamp(host.write()),'营造',()=>{})
 join(restored)
 assert.equal(currentHouse(restored.roster.get(id).sim.data).style,2)
 assert.ok(!restored.sim.data.p.inside)
})

test('the same rotated or native phone tap hits the bed, stove and exit in both projections',()=>{
 try{
  for(const diamond of [false,true])for(const rotated of [false,true])for(const level of [1,2]){
   setProjection(diamond)
   for(const [x,y] of level===1?[[-3,-5],[0,0]]:[[-3,-5],[5,-7],[0,0]]){
    const m=roomGeometry(422,195,{level},{x,y})
    const [u,v]=m.map(x,y)
    assert.ok(u>=0&&u<422&&v>=0&&v<195)
    const point=(a,b)=>coordinates(a,b,390,rotated)
    let selected
    const g=gestures({point,move(){},tap(e){selected=m.pick(...point(e.clientX,e.clientY).map(n=>n/2))}})
    const touch={pointerType:'touch',pointerId:4,clientX:rotated?390-v*2:u*2,clientY:rotated?u*2:v*2}
    g.down(touch);g.up(touch)
    assert.equal(selected[0]+0,x);assert.equal(selected[1]+0,y)
   }
  }
 }finally{setProjection(false)}
})

test('zoom changes the indoor viewport without stretching the grid or pulling a nearby player sideways',()=>{
 try{
  for(const diamond of [false,true])for(const level of [1,2]){
   setProjection(diamond)
   const o={level},[l,h]=limits(o)
   const ref=roomGeometry(455,312,o,{x:0,y:-h/2})
   const anchor=ref.map(0,-3)
   for(const pos of [{x:-l,y:-h},{x:l,y:-h},{x:0,y:0},{x:-2,y:-5}]){
    for(const [W,H] of [[650,446],[455,312],[379,260],[370,254],[308,142],[154,87]]){
     const m=roomGeometry(W,H,o,pos)
     assert.deepEqual([m.width,m.height,m.s,m.v],[ref.width,ref.height,ref.s,ref.v])
     const [u,v]=m.map(pos.x,pos.y)
     assert.ok(u>=0&&u<W&&v>=0&&v<H)
     assert.deepEqual(m.pick(u,v).map(n=>n+0),[pos.x,pos.y])
     const table=m.map(0,-3)
     for(const [x,y] of [[-1,-3],[1,-3],[-3,-5],[0,0],[l,-h]]){
      assert.deepEqual(m.map(x,y).map((n,i)=>n-table[i]),ref.map(x,y).map((n,i)=>n-anchor[i]))
     }
     if(!diamond&&pos.x===-2&&W>=370)assert.ok(Math.abs(table[0]-W/2-5)<=.5)
    }
   }
  }
 }finally{setProjection(false)}
})
