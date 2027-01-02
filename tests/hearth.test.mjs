import {demolish} from './hammer-helper.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,saveData,loadData} from '../dist/game.js'
import {key,at,put} from '../dist/world.js'
import {capacity,fireLevel,fireRadius,levels,fuelValues,onFire,worth,quickFuel} from '../dist/hearth.js'
import {organize} from '../dist/backpack.js'
import {treeSeeds} from '../dist/seasons.js'
import {actions,makeSound} from '../dist/sound.js'
import {cues} from '../dist/cue-sheet.js'

function yard(items={},season=0,time=0){
 const d=newGame(731,season),{w,inv}=d
 Object.assign(inv,items)
 d.started=true;d.time=time
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
  const k=key(i,j)
  w.tiles[k]=w.edits[k]=1
  delete w.nodes[k]
 }
 return d
}
function play(d){
 const events=[],s=session(d,(type,e)=>events.push([type,e]))
 function run(n){for(let i=0;i<Math.round(n*50);i++)s.tick(.02)}
 function finish(){
  for(let i=0;i<1000&&(s.job||s.target);i++)s.tick(.02)
  assert.equal(s.target,null)
 }
 function act(...args){s.order(...args);finish()}
 const sounds=()=>events.filter(([t])=>t==='sound').map(([,e])=>e.id)
 return {s,run,act,finish,events,sounds}
}
const reload=d=>loadData(saveData(d,true))
test('stoves: five bands have distinct warming, sound, light and safe radii; fuel declines through all bands',()=>{
 const d=yard({wood:3,fiber:3}),o=put(d.w,1,0,'fire',{fuel:0})
 const {s,run}=play(d)
 assert.equal(s.lit,false)
 let last=0,volume=0
 for(let n=1;n<=5;n++){
  o.fuel=levels[n].min
  assert.equal(fireLevel(o.fuel),n)
  const radius=fireRadius(o)
  assert.ok(radius>last);last=radius
  assert.ok(s.fireVolume>volume);volume=s.fireVolume
  assert.equal(s.eco.bright(o.x+radius-.01,0),true)
  assert.equal(s.eco.bright(o.x+radius+.01,0),false)
  assert.equal(s.eco.survey(o.x+Math.ceil(radius)-1,0,s.sky).heat,true)
  assert.equal(s.eco.survey(o.x+Math.ceil(radius),0,s.sky).heat,false)
  d.p.x=o.x+radius+.1;assert.equal(s.byFire,false)
  d.p.x=0;assert.equal(s.byFire,true)
  run(.1);assert.equal(fireLevel(o.fuel),Math.max(1,n-1))
 }
 o.fuel=.05;run(.12);assert.equal(o.fuel,0);assert.equal(s.lit,false)
})
test('fuel cap, reuse after cooling, durability and non-fuel rejection are atomic',()=>{
 const d=yard({stone:1,wood:4,fiber:2,axe:1,herb:2}),o=put(d.w,0,-1,'fire',{fuel:0})
 const {s}=play(d)
 assert.ok(!s.fuel(o,'stone'));assert.equal(d.inv.stone,1)
 for(const id of ['fiber','herb','wood']){
  const before=o.fuel
  assert.ok(s.fuel(o,id));assert.equal(o.fuel,before+fuelValues[id])
 }
 d.kit.axe[0].left=18
 assert.equal(worth(d,'axe'),13);s.fuel(o,'axe')
 assert.equal(d.inv.axe,0);assert.equal(d.kit.axe.length,0)
 s.fuel(o);s.fuel(o)
 assert.equal(o.fuel,capacity)
 const left=d.inv.wood
 assert.ok(!s.fuel(o));assert.equal(d.inv.wood,left)
 assert.equal(at(reload(d).w,0,-1).fuel,capacity)
 demolish(s,o)
 assert.ok(!s.fuel(o));assert.equal(s.byFire,false)
})
test('near the cap, the reported fuel gain matches the displayed whole seconds',()=>{
 const d=yard({wood:1}),o=put(d.w,1,0,'fire',{fuel:235.3})
 const {s,events}=play(d)
 s.fuel(o)
 assert.equal(o.fuel,330)
 assert.ok(events.some(([kind,e])=>kind==='note'&&e.text.includes('+94 秒')))
})
test('direct fuel takes precedence over planting and eating; cooking is still independent',()=>{
 const d=yard({herb:1,wood:1,fiber:1,acorn:1,carrotSeed:1,fruit:1}),o=put(d.w,1,0,'fire',{fuel:0})
 const {act}=play(d)
 let total=0
 for(const id of ['herb','wood','fiber','acorn','carrotSeed']){
  act(1,0,id);total+=fuelValues[id]
  assert.ok(Math.abs(o.fuel-total)<1);assert.equal(d.inv[id],0)
 }
 act(1,0,'fruit');assert.equal(d.inv.meal,1)
 assert.equal(d.inv.fruit,0);assert.ok(o.fuel<total)
})
test('the last torch still has a usable slot; multiple ignitions, reload, rain and expiry',()=>{
 const d=yard({torch:1}),{w}=d
 put(w,1,0,'grass');put(w,-1,0,'pine')
 const {s,act,run}=play(d)
 s.order(1,0,'torch');run(.18);s.stop()
 assert.equal(d.inv.torch,1);assert.ok(!at(w,1,0).burn)
 act(1,0,'torch')
 assert.ok(onFire(at(w,1,0)));assert.equal(d.inv.torch,1);assert.equal(d.p.torch,d.kit.torch[0].left)
 organize(d);assert.ok(d.slots.includes('torch'))
 act(-1,0,'torch');assert.ok(onFire(at(w,-1,0)));assert.equal(d.inv.torch,1);assert.equal(d.p.torch,d.kit.torch[0].left)
 const newD=reload(d),next=play(newD)
 assert.ok(onFire(at(newD.w,-1,0)))
 assert.ok(next.s.eco.bright(-3,0,false))
 next.act(1,0);assert.equal(newD.inv.fiber,undefined)
 next.run(6);assert.ok(!at(newD.w,1,0))
 assert.ok(newD.w.eco.regrow[key(1,0)])
 next.run(9);assert.ok(at(newD.w,-1,0).charred)
 assert.equal(next.s.eco.bright(-3,0,false),false)
 next.act(-1,0);next.act(-1,0)
 assert.equal(newD.inv.charcoal,1);assert.ok(!at(newD.w,-1,0))
 next.run(72);organize(newD);assert.ok(!newD.slots.includes('torch'))
})
test('rain and watering put fire out; dry tents are exposed but wet roots resist ignition',()=>{
 const d=yard({torch:1,can:1},0,82.5),o=put(d.w,1,0,'oak')
 const {s,act,run}=play(d)
 act(1,0,'torch');assert.ok(onFire(o));run(1.4)
 assert.ok(s.sky.wet);assert.equal(o.burn,undefined)
 act(1,0,'torch');assert.equal(o.burn,undefined)
 const z=yard({can:1,torch:1}),birch=put(z.w,0,1,'birch')
 const t=play(z)
 z.p.water=z.kit.can[0].water=2
 t.act(0,1,'torch');assert.ok(onFire(birch))
 t.act(0,1,'can');assert.ok(!birch.burn);assert.equal(z.p.water,1)
 t.act(0,1,'torch');assert.ok(!birch.burn)
 const pine=put(z.w,-1,0,'pine')
 t.act(-1,0,'can');assert.equal(z.p.water,0)
 t.act(-1,0,'torch');assert.ok(!pine.burn)
 const beach=yard({},1)
 put(beach.w,-2,0,'tent');put(beach.w,2,0,'grass')
 const testCase=play(beach)
 testCase.s.eco.patch(2,0).wet=100
 testCase.run(27);testCase.s.eco.patch(2,0).wet=100
 testCase.run(14)
 assert.ok(at(beach.w,-2,0).burn?.lit);assert.equal(at(beach.w,2,0).burn,undefined)
})
test('summer warning precedes ignition, survives a save, and offers time to water',()=>{
 const d=yard({can:1},1),grass=put(d.w,2,0,'grass')
 const {run}=play(d)
 run(31);assert.equal(grass.burn,undefined)
 d.p.water=d.kit.can[0].water=1
 run(2);assert.equal(grass.burn.lit,false)
 const copy=reload(d),rescue=play(copy)
 rescue.act(2,0,'can');rescue.run(14)
 assert.equal(at(copy.w,2,0).t,'grass');assert.equal(at(copy.w,2,0).burn,undefined)
 run(7);assert.equal(grass.burn.lit,true)
 run(6);assert.ok(!at(d.w,2,0))
})
test('sleep advances active fires without starting a new summer fire',()=>{
 const d=yard({torch:1},1)
 put(d.w,1,0,'oak');put(d.w,-2,0,'grass')
 const {act,s}=play(d)
 act(1,0,'torch');s.nap()
 assert.ok(at(d.w,1,0).charred);assert.ok(!at(d.w,-2,0).burn)
 assert.equal(d.p.torch,0);assert.ok(!s.byFire)
})
for(const [seed,kind] of Object.entries(treeSeeds))test(kind+': repeated taps retain selection; drag skips obstacles and stops on the last seed',()=>{
 const d=yard({[seed]:4}),{s,events,act,finish}=play(d)
 const resets=()=>events.filter(([type])=>type==='resetMode').length
 const row=[1,2,3,4,5].map(x=>({x,y:0}))
 put(d.w,2,0,'rock')
 act(0,-1,seed);act(0,1,seed)
 assert.equal(resets(),0)
 s.grove(row,seed);finish()
 assert.equal(d.inv[seed],0);assert.equal(resets(),1)
 assert.equal(at(d.w,2,0).t,'rock');assert.equal(at(d.w,4,0),undefined)
 const w=reload(d).w
 for(const [x,y] of [[0,-1],[0,1],[1,0],[3,0]])assert.equal(at(w,x,y).tree,kind)
})
test('a grove crosses a stove without spending any of its seeds on fuel',()=>{
 const d=yard({acorn:2}),stove=put(d.w,2,0,'fire',{fuel:0})
 const {s,finish}=play(d)
 s.grove([1,2,3].map(x=>({x,y:0})),'acorn');finish()
 assert.equal(stove.fuel,0)
 for(const x of [1,3])assert.equal(at(d.w,x,0).tree,'oak')
 assert.equal(d.inv.acorn,0)
})
test('stopping a grove consumes only contacted seeds',()=>{
 const d=yard({acorn:4}),{s,run}=play(d)
 s.grove([1,2,3,4].map(x=>({x,y:0})),'acorn');run(.31)
 s.tick(.02,[0,1]);run(2)
 assert.equal(d.inv.acorn,3);assert.ok(!s.furrow.length);assert.ok(!at(d.w,2,0))
})
test('action cues identify actual transactions, without a separate ping for each loot item',()=>{
 const d=yard({}),{s,act,finish,sounds}=play(d)
 put(d.w,1,0,'twig');put(d.w,-1,0,'stone');put(d.w,0,-1,'grass');put(d.w,0,1,'reed')
 put(d.w,2,0,'oak')
 assert.equal(s.craft('axe'),false);assert.equal(sounds().length,0)
 act(1,0);act(-1,0);act(0,-1);act(0,1)
 assert.deepEqual(sounds().slice(0,4),['takeWood','takeStone','cutGrass','cutReed'])
 assert.ok(s.craft('axe'));assert.equal(sounds().at(-1),'craftTool')
 act(2,0,'axe');for(let i=0;i<100;i++)s.tick(.02)
 assert.ok(d.loot.length>=5);s.collect(d.loot[0]);finish()
 assert.equal(sounds().filter(id=>id==='takeWood').length,2)
 assert.equal(d.loot.length,0)
})
test('each layer is inside its bank and the UI can reopen audio after quiet, even with voice off',async()=>{
 const played=[],noop=()=>{},settings={sound:true,voice:false}
 for(const layers of Object.values(actions))for(const [id,level,offset,length] of layers){
  const cue=cues[id]||cues[id+'0']
  assert.ok(level>0&&length>0&&offset+length<=cue[2],id)
 }
 class AudioContext{
  state='running';currentTime=0
  decodeAudioData(){return Promise.resolve({duration:60})}
  createGain(){return {gain:{setValueAtTime:noop,linearRampToValueAtTime:noop,setTargetAtTime:noop,cancelScheduledValues:noop},connect:noop,disconnect:noop}}
  createBufferSource(){return {connect:noop,disconnect:noop,playbackRate:{value:1},start(...a){played.push(a)},stop:noop}}
 }
 const mix=makeSound(settings,{AudioContext,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})})
 mix.unlock();mix.quiet();mix.focus();mix.play('craftTool')
 await new Promise(r=>setImmediate(r))
 assert.equal(played.length,3)
 mix.play('cutGrass');mix.play('takeWood')
 assert.equal(played.length,8)
 settings.sound=false;mix.play('takeStone');assert.equal(played.length,8)
})
test('precious crafting materials need confirmation but still burn at their advertised values',()=>{
 const precious=['board','comb','paper','silk','rope','wool','feather','lab']
 const d=yard(Object.fromEntries(precious.map(k=>[k,1])))
 const f=put(d.w,1,0,'fire',{fuel:0})
 const {s}=play(d)
 for(const id of precious){
  assert.equal(quickFuel(id),false)
  f.fuel=0
  assert.ok(s.fuel(f,id))
  assert.equal(f.fuel,fuelValues[id])
  assert.equal(d.inv[id],0)
 }
 for(const id of ['wood','fiber','stick','rush','charcoal'])assert.ok(quickFuel(id))
})

test('ordinary wood cannot burn down the starter farm, including after loading. Deliberate hot fuel still sparks',()=>{
 const d=yard({wood:2,board:1})
 const fire=put(d.w,0,1,'campfire',{fuel:35})
 put(d.w,1,1,'chest',{contents:[]})
 const {s}=play(d)
 assert.equal(s.fuel(fire,'wood'),true);assert.ok(fire.fuel>=100&&fire.banked)
 const loaded=reload(d),camp=at(loaded.w,0,1),chest=at(loaded.w,1,1)
 const {s:again,run}=play(loaded)
 run(5);assert.ok(!camp.spark&&!chest.burn)
 delete loaded.w.nodes[key(1,1)]
 const wet=put(loaded.w,1,1,'bed',{crop:'veg',moist:55,growth:0})
 camp.fuel=12
 assert.equal(again.fuel(camp,'board'),true)
 run(5);assert.ok(camp.spark);assert.ok(!wet.burn)
})
