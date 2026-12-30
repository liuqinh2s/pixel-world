import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,loadData,saveData,session} from '../dist/game.js'
import {key,put,pass,pathTo,at,setProjection} from '../dist/world.js'
import {frameFor,workMotion} from '../dist/poses.js'
import {toolPose} from '../dist/implements.js'
import {exposure,screenRim} from '../dist/exposure.js'
import {frostStage,makeSound} from '../dist/sound.js'
import {cues} from '../dist/cue-sheet.js'

test('both crops are walkable by direct movement and paths without opening or harvesting them',()=>{
 const d=newGame(731),events=[]
 d.started=true
 for(let i=0;i<=4;i++){d.w.tiles[key(i,0)]=1;delete d.w.nodes[key(i,0)]}
 put(d.w,1,0,'bed',{moist:0,growth:0})
 put(d.w,2,0,'ripe',{moist:20,growth:1,crop:'veg'})
 put(d.w,3,0,'bed',{moist:10,growth:.2,crop:'veg'})
 for(const iso of [true,false]){
  setProjection(iso)
  for(let x=1;x<=3;x++)assert.ok(pass(d.w,x,0))
  assert.equal(pathTo(d.w,d.p,4,0).length,4)
 }
 const s=session(d,(type,e)=>events.push([type,e]))
 for(let i=0;i<50;i++)s.tick(.02,[1,0])
 assert.ok(d.p.x>3.7)
 assert.equal(d.inv.veg,undefined)
 assert.equal(events.filter(([k])=>k==='use').length,0)
 const footsteps=events.filter(([k,e])=>k==='sound'&&e.id==='grass')
 assert.equal(footsteps.length,5)
 const saved=loadData(saveData(d)),next=session(saved)
 next.order(0,0)
 for(let i=0;i<80;i++)next.tick(.02)
 assert.ok(saved.p.x<.2)
 assert.equal(at(saved.w,2,0).t,'ripe')
 assert.equal(at(saved.w,3,0).crop,'veg')
 next.order(2,0)
 for(let i=0;i<70;i++)next.tick(.02)
 assert.equal(saved.inv.veg,3)
 put(saved.w,4,0,'bench')
 assert.equal(pass(saved.w,4,0),false)
})
test('lift is independent of ground shadow, spade stays planted, contact follows the mirrored aim',()=>{
 for(const face of [0,1,2])for(const flip of [false,true])for(const tool of ['axe','pick','spade']){
  const pose={face,tool,flip,axe:.42}
  const peak=workMotion(pose)[1]
  if(tool==='spade')assert.ok(Math.abs(peak)<1)
  else assert.ok(peak<=-4)
  assert.deepEqual(workMotion({...pose,reduced:true}),[0,0])
  assert.deepEqual(workMotion({...pose,axe:1}),[0,0])
  const aim=face===1?[flip?-28:28,0]:[0,face===0?28:-28]
  const strike={...pose,axe:.62,aim},[sx,sy]=workMotion(strike)
  assert.equal(frameFor(strike).phase,7)
  const {x,y,u,v}=toolPose(frameFor(strike),{...strike,aim:[aim[0]-sx,aim[1]-sy]})
  const px=sx+(x+u)*(flip?-1:1),py=sy+y+v
  assert.ok(Math.abs(px-aim[0])<=10&&Math.abs(py-aim[1])<=14,[px,py,aim,face,flip,tool])
 }
})
test('the shiver moves shoulders and head together including damage recoil and walking',()=>{
 for(const face of [0,1,2])for(const walking of [false,true])for(const wince of [false,true]){
  for(let step=0;step<8;step++){
   const args={step:step/8,face,walking,wince,chill:1}
   const still=frameFor(args,.001)
   for(let i=1;i<23;i++){
    const f=frameFor(args,i/14+.001)
    assert.equal(f.hx-f.tx,still.hx-still.tx)
    assert.equal(f.hy-f.ty,still.hy-still.ty)
    assert.deepEqual(f.hips,still.hips)
   }
  }
 }
})
test('camera zoom does not resize the ice surface or move crystals, rotation does',()=>{
 let clears=0,resets=0,w=0,h=0
 const canvas={getContext(){return {clearRect(){clears++}}},get width(){return w},set width(v){w=v;resets++},get height(){return h},set height(v){h=v;resets++}}
 const rim=screenRim(canvas),frames=[]
 const fake={edges:(_,w,h)=>frames.push([w,h])}
 const player={heat:13,hunger:100,hp:100,mind:100}
 for(const zoom of [.7,1,1.5,2.75]){
  rim.resize(844,390,zoom)
  rim.paint(fake,exposure(player),0,0,false)
 }
 assert.equal(resets,2)
 assert.equal(new Set(frames.map(f=>f.join())).size,1)
 rim.resize(390,844)
 assert.equal(resets,4)
 assert.deepEqual([w,h],frames[0].slice().reverse())
 rim.paint(fake,exposure(player),0,0,false)
 player.heat=52
 rim.paint(fake,exposure(player),0,0,false)
 assert.equal(clears,4)
 assert.equal(frames.length,5)
})
test('icing has four distinct stages, hysteresis and one thaw after substantial cooling',async()=>{
 let stage=0
 assert.deepEqual([45,37,38,29,31,17,11,13,14,20,32,40].map(t=>stage=frostStage(t,stage)),[0,1,1,2,2,3,4,4,3,2,1,0])
 let time=0
 const sound=[],noop=()=>{}
 class Context{
  state='running'
  get currentTime(){return time}
  decodeAudioData(){return Promise.resolve({duration:45})}
  createGain(){return {connect:noop,disconnect:noop,gain:{cancelScheduledValues:noop,setValueAtTime:noop,setTargetAtTime:noop,linearRampToValueAtTime:noop}}}
  createBufferSource(){return {connect:noop,disconnect:noop,playbackRate:{value:1},start(_,offset){sound.push(offset)},stop:noop}}
 }
 const env={AudioContext:Context,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(2)})}
 const audio=makeSound({sound:true,voice:false},env)
 const p={heat:50,hunger:80,hp:100,mind:98},sim={data:{time,p},sky:{cold:true},dark:()=>false}
 audio.unlock()
 await new Promise(ok=>setImmediate(ok))
 for(const t of [41,37,37.5,31,28,29,17,11,10,15,20,26,33,46]){
  sim.data.time=time+=1;p.heat=t;audio.update(sim)
 }
 const offsets=['rime','crystal','frost','ice','thaw'].map(k=>cues[k][1])
 assert.deepEqual(sound.filter(i=>offsets.includes(i)),offsets)
 audio.quiet();audio.play('grass')
 assert.ok(!sound.includes(cues.grass0[1]))
 audio.focus();audio.play('grass')
 assert.equal(sound.at(-1),cues.grass0[1])
})
