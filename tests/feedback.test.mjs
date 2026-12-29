import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {newGame,session} from '../dist/game.js'
import {exposure,warning,beatLength,makeExposure} from '../dist/exposure.js'
import {figure} from '../dist/avatar.js'
import {baseLook,skins} from '../dist/looks.js'
import {frameFor} from '../dist/poses.js'
import {rowingPose,oarSplash} from '../dist/inlet.js'
import {cues} from '../dist/cue-sheet.js'
import {makeSound} from '../dist/sound.js'

const player={hp:100,hunger:65,mind:80,heat:50}
test('frost precedes shivers, and warning starts on the damage tick',()=>{
 const state=heat=>exposure({...player,heat})
 assert.equal(state(40).cold,0)
 assert.equal(state(35).chill,0)
 assert.ok(state(33).cold>0&&state(25).chill>0)
 assert.ok(state(8).cold>state(25).cold)
 assert.equal(state(12).danger,false)
 assert.equal(state(11.999).danger,true)
 assert.equal(state(88).danger,false)
 assert.equal(state(88.01).danger,true)
 assert.equal(warning(state(15),0,.18,false),0)
 const severe=state(4)
 assert.ok(warning(severe,0,.14*beatLength,false)>.75)
 assert.ok(warning(severe,0,.88*beatLength,false)<.2)
 assert.equal(warning(severe,.3,.15,true),warning(severe,0,.8,true))
 assert.ok(warning(severe,0,.8,true)>0)
 assert.ok(warning(exposure({...player,hunger:0}),0,.2,false)>0)
 assert.ok(warning(exposure({...player,hp:12}),0,.2,false)>0)
})
test('one cold warning per episode, warming by torch stops health loss and melts frost',()=>{
 const d=newGame(731,3),notes=[]
 d.p.heat=37;d.inv.torch=1;d.started=true
 const sim=session(d,(k,e)=>{if(k==='note'&&e.text?.includes('太冷'))notes.push(e.text)})
 const run=n=>{for(let i=0;i<n*50;i++)sim.tick(.02)}
 run(30);assert.equal(d.p.hp,100);assert.ok(exposure(d.p).chill>.4)
 run(22);assert.ok(d.p.hp<100);assert.equal(notes.length,1)
 sim.lightTorch();run(4);const hp=d.p.hp
 assert.equal(exposure(d.p).danger,false)
 run(10);assert.ok(d.p.hp>=hp);assert.equal(exposure(d.p).cold,0)
})
test('white breath has world inertia and reduced motion clears the plume',()=>{
 const fx=makeExposure(),dots=[],sky={cold:true},state=exposure(player)
 const g={c:{save(){},restore(){}},ellipse(x,y){dots.push(x)}}
 fx.breath(g,player,sky,state,[37,58],[0,0],.2,false,false)
 assert.ok(dots.length>0)
 dots.length=0;fx.breath(g,player,sky,state,[114,58],[3,0],.09,false,false)
 assert.ok(dots.length&&dots.every(x=>x<53))
 dots.length=0;fx.breath(g,player,sky,state,[114,58],[3,0],.09,true,false)
 assert.equal(dots.length,0);assert.equal(fx.exhale,false)
})
test('tree observation turns the player, and the pointing cel yields to tools or work',()=>{
 const d=newGame(731),events=[],sim=session(d,(k,e)=>events.push([k,e]))
 sim.order(-2,-1)
 assert.equal(d.p.face,1);assert.equal(d.p.flip,true)
 assert.equal(events.find(([k])=>k==='say')[1].t,'oak')
 const point=frameFor({face:1,point:.32})
 assert.ok(point.hand[0]>frameFor({face:1}).hand[0]+4)
 assert.equal(frameFor({face:1,point:.3,item:'axe'}).prop,'carry')
 assert.equal(frameFor({face:1,point:.3,item:'axe',axe:.65}).prop,'tool')
 assert.equal(frameFor({face:1,item:'can',pour:.4}).prop,'can')
 assert.equal(frameFor({face:1,item:'rod',angling:{}}).prop,'rod')
 assert.equal(frameFor({face:1,item:'axe',eat:.4}).prop,null)
})
test('all tools share the visible hand grip while walking, on either side',()=>{
 for(const item of ['axe','pick','shovel','rod','can','torch','bench','study','boat']){
  for(const face of [0,1,2])for(const flip of [true,false])for(let step=0;step<8;step++){
   const pose={face,item,flip,walking:true,step:step/8}
   const colors=new Map(),f=figure((x,y,c)=>colors.set([x,y].join(),c),baseLook,pose,.2)
   assert.equal(f.prop,'carry')
   const x=(flip?-1:1)*f.hand[0],y=f.hand[1]
   if(!f.back)assert.equal(colors.get([x,y].join()),skins[baseLook.skin][2])
   assert.ok([...colors.keys()].some(k=>Math.abs(Number(k.split(',')[0]))>9),item)
  }
 }
 const chill=frameFor({chill:1},.01)
 const twitch=frameFor({chill:1},.1)
 assert.notEqual(chill.hx,twitch.hx)
 assert.deepEqual(chill.hips,twitch.hips)
 assert.deepEqual(chill,frameFor({chill:1,reduced:true},.1))
})
test('16 distinct strokes keep both fists on one shaft, with a single splash on entry',()=>{
 const frames=Array.from({length:16},(_,i)=>rowingPose({walking:true,step:7.5*i/16}))
 assert.equal(new Set(frames.map(f=>f.tip.join())).size,16)
 assert.ok(new Set(frames.map(f=>f.hx)).size>=6)
 for(const f of frames){
  const [a,b]=f.top,[u,v]=f.tip,[x,y]=f.hand
  const deviation=Math.abs((x-a)*(v-b)-(y-b)*(u-a))/Math.hypot(u-a,v-b)
  assert.ok(deviation<.74)
  assert.ok(b>=-13)
  assert.equal(frameFor({row:f,item:'axe'}),f)
 }
 let hits=0
 for(let i=0;i<120;i++)hits+=+oarSplash(i/8,(i+1)/8)
 assert.equal(hits,2)
 const d=newGame(731),sounds=[]
 d.inv.boat=1;Object.assign(d.p,{aboard:true,x:-4,y:2})
 const sim=session(d,(k,e)=>{if(k==='sound')sounds.push(e.id)})
 sim.order(-8,2)
 for(let i=0;i<100;i++)sim.tick(.02)
 assert.deepEqual(sounds,['row'])
})
test('sound sheet covers each shipped bank and contains disjoint clips with timed mouths',()=>{
 const dir=new URL('../dist/sounds/',import.meta.url),banks=new Map()
 for(const [bank,offset,duration,envelope] of Object.values(cues)){
  assert.ok(duration>0&&offset>(banks.get(bank)??0))
  banks.set(bank,offset+duration)
  if(['reaction','murmur'].includes(bank)){
   assert.match(envelope,/^[012]+$/)
   assert.ok(Math.abs(envelope.length/16-duration)<.064)
  }
 }
 assert.deepEqual(readdirSync(dir).sort(),Array.from(banks.keys()).map(x=>x+'.mp3').sort())
 for(const [bank,end]of banks)assert.ok(readFileSync(new URL(bank+'.mp3',dir)).length>end*9900)
})
function mockAudio(){
 const state={sources:[],time:0}
 const nop=()=>{}
 class Context{
  get currentTime(){return state.time}
  state='running'
  decodeAudioData(){return Promise.resolve({duration:40})}
  createGain(){return {gain:{setValueAtTime:nop,linearRampToValueAtTime:nop,setTargetAtTime:nop,cancelScheduledValues:nop},connect:nop,disconnect:nop}}
  createBufferSource(){
   return {connect:nop,disconnect:nop,playbackRate:{value:1},
    start(_,offset,duration){state.sources.push({offset,duration,node:this})},stop(){this.stopped=true}}
  }
 }
 return {AudioContext:Context,state,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})}
}
test('queued speech can be canceled, inspection interrupts the previous sentence, voice-only mute retains foley',async()=>{
 const env=mockAudio(),prefs={sound:true,voice:true},m=makeSound(prefs,env)
 const {sources}=env.state
 m.unlock();m.say({t:'pine'});m.quiet()
 await new Promise(r=>setImmediate(r))
 assert.equal(sources.length,0)
 m.unlock();m.say({t:'oak'})
 assert.equal(sources.length,1)
 env.state.time=.31
 assert.ok(m.expression().mouth>0)
 m.say({t:'oak'});assert.equal(sources.length,2)
 assert.ok(sources[0].node.stopped)
 assert.notEqual(sources[1].offset,sources[0].offset)
 m.hush();prefs.voice=false
 m.say({t:'rabbit'});assert.ok(m.expression(.16).mouth>0);m.play('axe')
 assert.equal(sources.length,3);assert.equal(sources[2].offset,cues.axe0[1])
 m.quiet();assert.ok(sources.every(s=>s.node.stopped))
 prefs.sound=false;m.unlock();m.play('axe');assert.equal(sources.length,3)
})
