import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,saveData,loadData,recipes,DAY} from '../dist/game.js'
import {at,put,key,cell,generate,playable,walkingPath} from '../dist/world.js'
import {storeItem,placeable,life} from '../dist/gear.js'
import {limit,organize} from '../dist/packs.js'
import {hostParty,readCamp} from '../dist/party.js'
import {applyOrder} from '../dist/orders.js'
import {farmTick,plumb} from '../dist/farm.js'
import {tracked,quests,badges} from '../dist/journal.js'
import {readLook,sets,shuffleLook} from '../dist/looks.js'
import {cues} from '../dist/cue-sheet.js'
import {actions,makeSound} from '../dist/sound.js'
import {demolish} from './hammer-helper.js'
import {shelf} from '../dist/fieldbook.js'

function setup(inv={},time=0){
 const d=newGame(731),{w}=d
 for(let i=-8;i<=12;i++)for(let j=-5;j<=5;j++){
  delete w.nodes[key(i,j)]
  w.tiles[key(i,j)]=w.edits[key(i,j)]=1
 }
 d.started=true;d.time=time
 for(const [id,n] of Object.entries(inv))storeItem(d,id,n)
 const sounds=[]
 const s=session(d,(type,o)=>{if(type==='sound')sounds.push(o.id)})
 return {d,w,s,sounds}
}
function play(s,n){for(let i=0;i<Math.round(n*50);i++)s.tick(.02)}
function finish(s){
 for(let i=0;s.target&&i<600;i++)s.tick(.02)
 assert.ok(!s.target)
}
function act(s,x,y,m='hand'){s.order(x,y,m);finish(s)}
const reload=d=>loadData(saveData(d,true))
const garden=(w,x,y,crop='veg')=>put(w,x,y,'bed',{moist:0,growth:0,crop})
const machines=d=>farmTick(d,Object.values(d.w.nodes),()=>{})
test('backpack, another held tool, a chest and reloading all stop a particular torch',()=>{
 const {d,s,w}=setup({torch:2,axe:1})
 const o=put(w,1,0,'chest',{contents:[]})
 play(s,1);assert.equal(d.kit.torch[0].left,85)
 s.lightTorch();play(s,1)
 const left=d.kit.torch[0].left
 assert.ok(left>83.9&&left<84.1)
 applyOrder(s,['hand','axe']);play(s,2)
 assert.equal(d.p.torch,0);assert.equal(d.kit.torch[0].left,left)
 s.lightTorch();organize(d)
 assert.equal(s.transfer(o,true,d.slots.indexOf('torch')),1)
 assert.equal(o.contents[0].unit.left,left);assert.equal(d.p.torch,0)
 play(s,1);assert.equal(d.kit.torch[0].left,85)
 const r=reload(d),a=session(r)
 a.transfer(at(r.w,1,0),false,0)
 assert.deepEqual(r.kit.torch.map(u=>u.left),[left,85])
 r.kit.torch[0].left=.01;a.lightTorch();play(a,.4)
 assert.equal(r.inv.torch,1);assert.equal(r.p.torch,0);assert.equal(r.kit.torch[0].left,85)
})
test('old consumed torch restored once, old bed kits become hoes and worn head slot survives',()=>{
 const {d}=setup({bed:1,torch:1})
 d.p.look.hat=3;d.p.worn.head={id:'helm',left:life('helm')}
 d.p.torch=37;d.p.hand='axe';delete d.kit.torch
 const r=reload(reload(d))
 assert.equal(r.inv.hoe,1);assert.equal(r.inv.torch,2);assert.equal(r.p.torch,0)
 assert.equal(r.kit.torch[0].left,37);assert.equal(r.p.worn.head.id,'helm')
 assert.equal(r.p.look.hat,0);assert.equal(readLook({hat:4}).hat,0)
 for(const {look} of sets){
  assert.equal(look.hat,0)
  for(let i=0;i<=4;i++)assert.equal(shuffleLook(look,i).hat,0)
 }
})
test('tent sleep puts out the held torch without spending fuel or playing a vocal take',()=>{
 const {d,w,s,sounds}=setup({torch:1},130)
 const t=put(w,1,0,'tent')
 s.lightTorch();play(s,2)
 const fuel=d.kit.torch[0].left
 s.sleep(t)
 assert.ok(d.time>=DAY);assert.equal(d.p.torch,0);assert.equal(d.kit.torch[0].left,fuel)
 assert.ok(sounds.includes('rest'))
 assert.ok(!sounds.some(id=>cues[id]?.[0]==='reaction'))
 assert.ok(actions.bruise.every(([id])=>cues[id]?.[0]!=='reaction'))
 const banks=[]
 makeSound({sound:true,voice:true},{AudioContext:class{},fetch:async u=>{banks.push(String(u));return {ok:false}}})
 assert.ok(banks.length&&!banks.some(s=>s.includes('/reaction.')))
})
test('retargeting while between centres never backtracks or idles on open terrain',()=>{
 const {s,d,w}=setup()
 s.order(7,0)
 for(let i=0;i<98;i++){
  const x=d.p.x
  if(i%3===0)s.order(10,0)
  s.tick(.02)
  assert.ok(Math.abs(d.p.x-x-.078)<.00001)
  assert.ok(d.p.walking)
 }
 finish(s);assert.equal(d.p.x,10)
 put(w,6,0,'rock');put(w,6,-1,'oak')
 assert.ok(walkingPath(w,d.p,0,0).length>1)
 s.order(0,0)
 for(let i=0;s.target&&i<250;i++){s.tick(.04);assert.ok(playable(w,d.p.x,d.p.y))}
 assert.equal(d.p.x,0);assert.equal(d.p.y,0)
})
test('all built structures have hammer-only partial salvage, including workstations and irrigation',()=>{
 const {d,s,w}=setup()
 for(const t of placeable){
  if(t==='bridge')continue
  const o=put(w,1,0,t,{paid:recipes[t].cost,...(['chest','cellar','vault'].includes(t)?{contents:[]}:{}),fuel:80})
  const qty=Object.values(recipes[t].cost).reduce((a,b)=>a+b,0)/(recipes[t].qty||1)
  applyOrder(s,['recover',[1,0,t]])
  assert.equal(at(w,1,0),o)
  assert.ok(s.check(1,0,'shovel'))
  const start=d.loot.length
  demolish(s,o)
  const items=d.loot.slice(start)
  assert.ok(items.length>0&&items.length<qty,t)
  assert.ok(!items.some(a=>a.id===t),t)
 }
})
test('demolition rechecks contents at contact, and bridges cannot be lifted by shovel',()=>{
 const {s,d,w}=setup({hammer:1,shovel:1})
 const box=put(w,1,0,'chest',{contents:[]})
 s.order(1,0,'hammer');play(s,.48);assert.equal(box.integrity,2)
 box.contents.push({id:'wood',n:1});play(s,2);assert.equal(at(w,1,0),box)
 const pot=put(w,1,0,'pot',{dish:'broth',finish:300});act(s,1,0,'hammer');assert.equal(pot.integrity,undefined)
 delete w.nodes[key(1,0)];w.tiles[key(1,0)]=8
 act(s,1,0,'shovel');assert.equal(cell(w,1,0),8)
 act(s,1,0,'hammer');assert.equal(cell(w,1,0),0);assert.ok(!d.inv.bridge)
})
test('new seeded maps reduce wild provisions while the old delta generator stays stable',()=>{
 const count=w=>Object.values(w.nodes).filter(o=>o.t==='berry'||o.t==='mush').length
 const old=count(generate(731)),d=newGame(731),n=count(d.w)
 assert.ok(n>old*.25&&n<old*.4)
 assert.equal(count(reload(d).w),n)
 const oldMap=JSON.parse(saveData(d,true))
 delete oldMap.eco.sparseFood
 const loaded=loadData(JSON.stringify(oldMap))
 assert.equal(count(loaded.w),old)
 assert.equal(count(reload(loaded).w),old)
})
test('drag hoe, sow and pour, dry pause, soil restoration and existing seed stock',()=>{
 const {s,w,d}=setup({hoe:1,can:1,carrotSeed:3,pick:1})
 w.tiles[key(-1,0)]=0
 const row=[0,1,2].map(x=>({x,y:1}))
 act(s,-1,0,'can');assert.equal(d.p.water,3)
 s.grove(row,'hoe');finish(s);assert.equal(d.kit.hoe[0].left,life('hoe')-3)
 s.grove(row,'carrotSeed');finish(s);assert.equal(d.inv.carrotSeed,0)
 play(s,5)
 for(const a of row)assert.equal(at(w,a.x,1).growth,0)
 s.grove(row,'can');finish(s);play(s,3)
 assert.equal(d.p.water,0)
 for(const a of row)assert.ok(at(w,a.x,1).growth>0)
 assert.ok(d.stats.book.done.water)
 assert.ok(s.check(1,1,'pick'));act(s,1,2,'hoe');act(s,1,2,'pick')
 assert.equal(at(w,1,2),undefined);assert.equal(cell(w,1,2),1)
})
test('one pump feeds branched pipes, both head sizes, cutoff, frost and reload',()=>{
 const {d,w,s}=setup({hammer:1})
 assert.ok(s.check(-3,0,'pump'))
 w.tiles[key(-4,0)]=w.edits[key(-4,0)]=0
 put(w,-3,0,'pump');const link=put(w,-2,0,'pipe')
 put(w,-1,0,'pipe');const head=put(w,0,0,'sprayer'),big=put(w,-1,1,'rotor')
 const close=garden(w,1,-1),far=garden(w,1,3),dry=garden(w,2,0)
 machines(d);assert.ok(head.flow&&big.flow&&far.moist&&close.moist);assert.equal(dry.moist,0)
 assert.equal(w.eco.farm.heads,2)
 w.eco.ice=true;plumb(w);assert.ok(!head.flow)
 w.eco.ice=false;plumb(w);assert.ok(head.flow)
 const loaded=reload(d);machines(loaded);assert.ok(at(loaded.w,0,0).flow)
 demolish(s,link);assert.ok(!big.flow&&!head.flow)
})
test('automatic harvest is atomic, respects cellar dates, saves one seed and never duplicates',()=>{
 const {d,w}=setup()
 const o=put(w,1,0,'reaper'),a=put(w,2,1,'ripe',{growth:1,crop:'corn',moist:10,pollinated:true})
 machines(d);assert.equal(o.state,'box');assert.equal(a.t,'ripe')
 const contents=Array.from({length:12},(_,cell)=>({id:'stone',n:limit('stone'),cell}))
 contents[0]={id:'corn',n:1,cell:0,fresh:[55]}
 const box=put(w,2,0,'cellar',{contents})
 machines(d);assert.equal(o.state,'full');assert.equal(contents[0].n,1);assert.equal(a.t,'ripe')
 contents.pop();machines(d);machines(d)
 assert.equal(a.t,'bed');assert.equal(a.crop,'corn');assert.equal(a.growth,0)
 assert.equal(box.contents[0].n,6);assert.equal(box.contents[0].fresh[0],55)
 assert.equal(box.contents[0].fresh[1],20*DAY);assert.equal(box.contents.at(-1).id,'cornSeed')
 assert.equal(box.contents.at(-1).n,1);assert.equal(w.eco.farm.automated,1)
})
test('quest pin, partial progress, reward and an independent achievement persist',()=>{
 const {s,d,w}=setup()
 for(const list of [quests,badges])assert.equal(new Set(list.map(q=>q[0])).size,list.length)
 for(const q of quests)if(recipes[q[4]])assert.ok(shelf[q[7]][1].includes(q[4]),q[0])
 assert.ok(s.trackQuest('till'));assert.equal(tracked(d)[0],'till')
 assert.equal(s.claimQuest('till'),false);assert.equal(s.claimQuest('bogus'),false)
 put(w,1,0,'twig');act(s,1,0);assert.equal(d.stats.book.values.supplies,1)
 put(w,1,0,'stone');act(s,1,0)
 assert.ok(s.claimQuest('gather'));assert.ok(!s.claimQuest('gather'));assert.equal(d.inv.fiber,2)
 assert.ok(s.craft('hoe'));act(s,1,0,'hoe');assert.equal(tracked(d)[0],'chop')
 d.stats.made=20;play(s,1.2)
 const r=reload(d),a=session(r)
 assert.ok(r.stats.book.awards.maker);assert.equal(a.claimQuest('gather'),false)
 assert.equal(r.inv.fiber,2)
})
test('co-op field work is shared, tracked objectives and rewards belong to each player',()=>{
 const {d}=setup()
 const id='b'.repeat(64),run='a'.repeat(16)
 const packet=(ops=[])=>[{id,age:0,packet:{name:'河畔',v:1,run,ops,seen:0}}]
 const server=hostParty({world:d,players:[]},'营主',()=>{})
 server.receive(packet(),0)
 const g=server.roster.get(id).sim.data
 storeItem(g,'hoe',1)
 server.receive(packet([[1,['trackQuest','water']],[2,['grove',[[1,0],[2,0]],'hoe']]]),20)
 for(let i=0;i<160;i++)server.tick(.02,null,20*i)
 assert.equal(d.w.eco.farm.tilled,2);assert.ok(g.stats.book.done.till&&d.stats.book.done.till)
 assert.equal(tracked(g)[0],'water');assert.equal(tracked(d)[0],'gather')
 const claims=packet([[3,['claimQuest','till']],[4,['claimQuest','till']]])
 server.receive(claims,3300);server.receive(claims,3310)
 assert.equal(g.inv.carrotSeed,2);assert.ok(!d.inv.carrotSeed)
 const resumed=readCamp(server.write())
 assert.ok(resumed.players[0][1].stats.book.claimed.till)
 assert.equal(resumed.world.stats.book.claimed.till,undefined)
})

test('automatic harvesting follows irrigation and alchemy without a charcoal detour',()=>{
 const path=quests.map(q=>q[0])
 assert.deepEqual(path.slice(path.indexOf('waterway'),path.indexOf('pot')),['waterway','spray','irrigate','alchemy','auto'])
})
