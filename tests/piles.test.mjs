import test from 'node:test'
import assert from 'node:assert/strict'
import {DAY,loadData,newGame,saveData,session} from '../dist/game.js'
import {key,put} from '../dist/world.js'
import {storeItem} from '../dist/gear.js'
import {ground,organize,pileAt,stackAt,used} from '../dist/packs.js'
import {freshness,stock} from '../dist/pantry.js'
import {fall} from '../dist/afterlife.js'
import {frameFor} from '../dist/poses.js'

function start(items){
 const d=newGame(38)
 for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++){
  const k=key(x,y);delete d.w.nodes[k];d.w.tiles[k]=d.w.edits[k]=1
 }
 for(const [id,n] of Object.entries(items))storeItem(d,id,n)
 organize(d)
 return session(d)
}
const reload=d=>session(loadData(saveData(d,true)))
function grab(s,drop,selected){
 s.collect(drop,[],selected)
 for(let i=0;i<100;i++)s.tick(.02)
}
test('dragging a short stack, then its full neighbor, makes one saved pile with selective pickup',()=>{
 const s=start({wood:35,stone:3}),d=s.data
 assert.ok(s.discard('wood',1,0,1))
 assert.equal(d.inv.wood,30);assert.equal(d.loot[0].n,5)
 assert.equal(s.discard('wood',1,0,1),false)
 assert.ok(s.discard('wood',1,0,0))
 assert.ok(s.discard('stone',1,0,2))
 assert.deepEqual(d.loot.map(a=>[a.x,a.y,a.id,a.n]),[[1,0,'wood',35],[1,0,'stone',3]])
 storeItem(d,'axe',14)
 const z=reload(d),r=z.data,[logs,rock]=r.loot
 assert.deepEqual(pileAt(r,logs),[logs,rock])
 grab(z,logs,[logs])
 assert.equal(r.inv.wood,30);assert.equal(logs.n,5);assert.equal(rock.n,3)
 assert.ok(z.discard('axe',-1,0))
 grab(z,logs,[logs])
 assert.equal(r.inv.wood,35);assert.equal(z.acquire(logs),false)
 assert.equal(rock.n,3);assert.ok(r.loot.includes(rock))
})
test('different harvests keep the displayed oldest freshness per slot over drops, ice storage and a reload',()=>{
 const s=start({fruit:16}),d=s.data
 d.time+=4*DAY;storeItem(d,'fruit',3);organize(d)
 const dates=stock(d,'fruit').slice()
 const meter=i=>freshness(d,'fruit',stackAt(d,i).expires)
 assert.deepEqual([meter(0).tone,meter(1).tone],['soon','good'])
 assert.ok(s.discard('fruit',0,1,1))
 assert.deepEqual(d.loot[0].fresh,dates.slice(-3))
 assert.ok(s.discard('fruit',0,1,0))
 assert.deepEqual(d.loot[0].fresh,dates)
 assert.ok(s.acquire(d.loot[0]));organize(d)
 const ice=put(d.w,1,0,'cellar',{contents:[]})
 const first=meter(0)
 assert.equal(s.transfer(ice,true,0),16)
 assert.equal(d.slots[1],'fruit')
 assert.deepEqual(freshness(d,'fruit',ice.contents[0].fresh[0],true),first)
 assert.equal(meter(1).fill,100)
 const z=reload(d)
 assert.equal(z.transfer(z.data.w.nodes[key(1,0)],false,0),16)
 assert.deepEqual(stock(z.data,'fruit'),dates)
 assert.equal(freshness(d,'meat',d.time+2*DAY).tone,'aging')
 assert.equal(freshness(d,'honey',0),undefined)
})
test('placing a whole stack on a pre-update single item joins it without taking contents of a burnt box',()=>{
 const s=start({wood:4}),d=s.data
 const legacy={x:0,y:0,id:'wood',start:0,slot:0,manual:true,ox:0,oy:0}
 const salvage={...legacy,n:2}
 d.loot.push(salvage,legacy)
 assert.ok(s.discard('wood',0,0))
 assert.equal(salvage.n,2);assert.equal(legacy.n,5);assert.equal(d.loot.length,2)
})
test('a grave merges materials underfoot, preserves individual gear and can be reclaimed only once',()=>{
 const d=start({wood:17,axe:2,can:2,meat:3}).data
 d.kit.axe[0].left=13;d.kit.can[1].water=3
 ground(d,{id:'wood',n:8},0,0)
 fall(d,'入夜')
 const z=reload(d),r=z.data
 assert.equal(new Set(r.loot.map(a=>key(a.x,a.y))).size,1)
 assert.ok(r.loot.every(a=>a.grave===1))
 assert.equal(r.loot.find(a=>a.id==='wood').n,25)
 const drop=r.loot[0];z.revive();grab(z,drop)
 assert.equal(r.inv.wood,25);assert.equal(r.inv.meat,3)
 assert.deepEqual(r.kit.axe.map(a=>a.left),[13,36])
 assert.deepEqual(r.kit.can.map(a=>a.water),[0,3])
 assert.equal(z.acquire(drop),false);assert.ok(r.loot.every(a=>a.wild))
})
test('a drag can target one of two cans, including the water and wear of the chosen can',()=>{
 const s=start({can:2}),d=s.data
 d.kit.can[1]={water:3,left:22};d.p.water=1
 assert.ok(s.discard('can',1,1,1))
 assert.deepEqual(d.loot[0].unit,{water:3,left:22})
 assert.equal(d.p.water,1);assert.equal(d.kit.can[0].water,1)
})
test('a full bag allows a whole production chain and only the final machine lands on the ground',()=>{
 const s=start({wood:17,stone:20,gold:8,flint:4,fiber:4,axe:10}),d=s.data
 const table=put(d.w,0,1,'bench',{unit:{left:24}})
 assert.equal(used(d.inv),15)
 const preview=s.assembly('lab',table)
 assert.equal(s.fits('lab',preview.cost),false)
 assert.ok(s.assembly('lab',table,true))
 assert.equal(used(d.inv),15)
 assert.deepEqual([d.inv.wood,d.inv.stone,d.inv.gold],[8,11,7])
 assert.ok(d.p.learned.includes('lab'))
 assert.deepEqual(d.loot.map(a=>[a.id,a.n]),[['lab',1]])
 assert.ok(!s.assembly('lab',table,true));assert.equal(d.loot.length,1)
})
test('craft pays first, fills a partial stack then spills the exact remainder',()=>{
 const s=start({stick:8,flint:6,arrow:28,axe:12}),d=s.data
 const table=put(d.w,0,1,'bench',{unit:{left:24}})
 assert.equal(used(d.inv),15)
 assert.equal(s.fits('arrow'),false);assert.ok(s.craft('arrow',table))
 assert.equal(d.inv.arrow,30);assert.equal(d.loot[0].n,4)
 assert.ok(s.craft('arrow',table));assert.equal(d.loot[0].n,10)
 assert.equal(d.loot.length,1)
 const z=start({stick:2,flint:4,stone:2,axe:12})
 assert.equal(used(z.data.inv),15);assert.ok(z.fits('pick'))
 assert.ok(z.craft('pick'));assert.equal(z.data.inv.pick,1);assert.equal(z.data.loot.length,0)
})
test('head and chest stay together on all eight walk frames, including shivers and carried tools',()=>{
 for(const face of [0,1,2])for(let i=0;i<8;i++){
  for(const pose of [{},{item:'axe'},{umbrella:true},{chill:1},{wince:true}]){
   const {hx,hy,tx,ty}=frameFor({walking:true,face,step:i/8,...pose},.08)
   assert.deepEqual([hx,hy],[tx,ty])
  }
 }
})
