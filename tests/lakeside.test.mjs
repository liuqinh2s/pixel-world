import test from 'node:test'
import assert from 'node:assert/strict'
import {reelGuard} from '../dist/controls.js'
import {birds,flockCenter} from '../dist/meadow.js'
import {newGame,session} from '../dist/game.js'
import {key,put} from '../dist/world.js'
import {atlasModel,fromChart} from '../dist/atlas.js'
import {markTypes} from '../dist/marks.js'
import {baseLook,irises} from '../dist/looks.js'
import {figure} from '../dist/avatar.js'
import {frameFor} from '../dist/poses.js'
import {coverAt,parasol,ceiling} from '../dist/umbrella.js'

test('the reel consumes a held press and quick follow-up tap after a catch or escape',()=>{
 for(const land of [true,false]){
  const d=newGame(731);d.inv.rod=1
  const events=[],s=session(d,type=>events.push(type)),reel=reelGuard()
  s.cast()
  for(let i=0;i<500&&s.fishing?.phase!=='bite';i++)s.tick(.02)
  assert.equal(s.fishing.phase,'bite')
  s.reel(true)
  for(let i=0;i<1000&&s.fishing;i++){
   s.reel(!land||s.fishing.level<s.fishing.goal)
   s.tick(.02)
  }
  assert.equal(s.fishing,null)
  assert.equal(events.includes('catch'),land)
  assert.ok(!events.includes('bag')&&!events.includes('use'))
  reel.down(10);reel.finish(100)
  assert.ok(reel.pending(5000))
  reel.up(10,5000);reel.up(10,5100)
  assert.ok(reel.pending(5200))
  reel.down(11);reel.up(11,5300)
  assert.ok(reel.pending(5490))
  assert.ok(!reel.pending(5610))
  reel.finish(6000);assert.ok(reel.pending(6280))
  reel.reset();assert.ok(!reel.pending(6280))
 }
})
test('resizing keeps every bird in the same part of the sky on successive flights',()=>{
 for(const t of [8,39,68]){
  const cam=[32,25], [u,v]=flockCenter(t,cam)
  assert.ok(u>.15&&u<.9)
  for(const [w,h] of [[574,281],[110,248],[422,232],[236,105],[810,400]]){
   const marks=[]
   birds({ellipse(){},box(){},line(){},dot(x,y){marks.push([x-4,y])}},w,h,t,cam,{})
   assert.equal(marks.length,3)
   for(const [i,[x,y]] of marks.entries()){
    assert.ok(Math.abs(x/w-u+i*.052)<=.501/w)
    assert.ok(Math.abs(y/h-v+i*.048)<=.501/h)
   }
  }
 }
})
test('the tip, shaft and grip share the canopy axis throughout a walk in either direction',()=>{
 for(const face of [0,1,2])for(const dir of [-1,1])for(let n=0;n<8;n++){
  const f=frameFor({face,walking:true,step:n/8,umbrella:true})
  const cover=coverAt(f,dir,3),{x,y,grip}=cover
  const pixels=new Map()
  parasol((x,y,color)=>pixels.set(x+','+y,color),cover,0,false,true)
  assert.equal(x,f.hand[0]*dir)
  assert.ok(pixels.has(x+','+(y-3)))
  for(let j=y;j<=grip;j++)assert.ok(pixels.has(x+','+j))
  for(let i=0;i<=19;i++)assert.equal(ceiling(cover,x-i),ceiling(cover,x+i))
  assert.equal(ceiling(cover,x+20),Infinity)
 }
})
test('rain flattens on the panel and splits into a pair of rising drops',()=>{
 const cover={x:8,y:-45,grip:-11},x=cover.x-15,y=ceiling(cover,x)
 function water(phase){
  const pts=new Set()
  parasol((a,b,c)=>{if(['f7ffff','f6ffff','d6fbff'].includes(c))pts.add(a+','+b)},cover,phase/1.73,false,false)
  return (a,b)=>pts.has(a+','+b)
 }
 const hit=water(.25),bounce=water(.51)
 assert.ok(hit(x,y)&&hit(x-1,y-1)&&hit(x+1,y-1))
 assert.ok(bounce(x-3,y-6)&&bounce(x+2,y-4))
})
test('two front eyes and the single visible profile eye survive every hat, haircut and pair of glasses',()=>{
 for(const face of [0,1])for(const glasses of [1,2,3])for(let hat=0;hat<8;hat++)for(let hair=0;hair<9;hair++){
  const pixels=new Map()
  figure((x,y,c)=>pixels.set(x+','+y,c),{...baseLook,glasses,hat,hair,iris:2},{face},.1)
  assert.equal([...pixels.values()].filter(c=>c===irises[2]).length,face===1?1:2,JSON.stringify({face,glasses,hat,hair}))
 }
})
test('the atlas respects fog and round-trips taps in both projections',()=>{
 const d=newGame(731)
 put(d.w,-2,0,'fire');put(d.w,25,31,'tent')
 for(const iso of [false,true]){
  const m=atlasModel(d,iso)
  assert.ok(!m.points.some(o=>o.t==='sail'))
  assert.ok(markTypes.includes('bench'))
  assert.ok(m.points.some(o=>o.t==='fire'))
  assert.ok(!m.points.some(o=>o.t==='tent'))
  for(const t of ['grass','berry','oak','pine','maple','birch','stone','rock','pot','lamp','ripe','tent'])assert.ok(markTypes.includes(t))
  for(const full of [true,false]){
   m.focus(full,262)
   assert.equal(m.viewport.s,full?m.fit:32)
   for(const [x,y] of [[-2,0],[1,-1],[2,2],[-2,-2]]){
    const hit=m.target(...m.pos(x,y))
    assert.deepEqual([hit.x,hit.y],[x,y])
   }
   assert.equal(m.target(...m.pos(25,31)),null)
  }
  const icon={node:d.w.nodes[key(-2,0)],cx:38,cy:50,w:14,h:15}
  assert.equal(fromChart([icon],40,47).t,'fire')
  assert.equal(fromChart([icon],1,1),undefined)
 }
})
