import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,DAY,loadData,newGame,saveData,session} from '../dist/game.js'
import {at,key,pass,put} from '../dist/world.js'
import {gestures} from '../dist/controls.js'

function camp(){
 const d=newGame(731)
 d.time=16*DAY+3.5;d.started=true
 Object.assign(d.p,{hp:54,hunger:37,mind:100})
 Object.assign(d.inv,{chest:1,wood:30})
 for(const x of [-1,1])put(d.w,x,0,'chest',{contents:[{id:'stick',n:3}]})
 return d
}
const reload=d=>loadData(saveData(d,true))
const boxes=w=>[-1,0,1].map(x=>at(w,x,0))

test('load inside the middle chest, drag away, tap back to open it and save again',()=>{
 const d=camp()
 put(d.w,0,0,'chest',{contents:[{id:'axe',n:1,unit:{left:9}}]})
 const a=reload(d),{w,p}=a
 assert.deepEqual(boxes(w),boxes(d.w))
 assert.deepEqual(a.inv,d.inv)
 assert.deepEqual([p.hp,p.hunger,p.mind,a.time],[54,37,100,d.time])
 assert.equal(p.x,0);assert.equal(Math.abs(p.y),1)
 let opened,dir
 const s=session(a,(type,o)=>{if(type==='use')opened=o})
 const side=p.y
 const touch=gestures({point:(x,y)=>[x,y],move:(anchor,x,y)=>dir=anchor&&[x,y],tap:()=>s.order(0,0)})
 const finger={pointerId:1,clientX:90,clientY:350}
 touch.down(finger);touch.drag({...finger,clientY:350+side*60})
 advance(s,.2,dir);touch.up(finger)
 assert.ok(p.y*side>1.7)
 touch.down(finger);touch.up(finger);advance(s,.5)
 assert.equal(opened,at(w,0,0))
 assert.deepEqual([p.x,p.y],[0,side])
 const b=reload(a)
 assert.deepEqual([b.p.x,b.p.y],[0,side])
 assert.deepEqual(boxes(b.w),boxes(d.w))
})

test('new construction and repairing a burnt chest underfoot both step aside first',()=>{
 for(const repair of [false,true]){
  const d=camp(),{w,p,inv}=d
  const frame=repair&&put(w,0,0,'stump',{tree:'chest',charred:true})
  let opened
  const s=session(d,(type,o)=>{if(type==='use')opened=o})
  s.order(0,0,repair?'hand':'chest')
  advance(s,.5);advance(s,.5)
  if(repair){
   assert.equal(opened,frame)
   s.repair(opened)
  }
  assert.equal(at(w,0,0).t,'chest')
  assert.equal(inv.wood,repair?27:30);assert.equal(inv.chest,repair?1:0)
  assert.ok(pass(w,p.x,p.y));assert.equal(Math.abs(p.y),1)
  advance(s,.5,[0,-p.y])
  assert.ok(Math.abs(p.y)>=.66-1e-9)
 }
})

test('invalid feet recover to a walkable spot, never into water or a sealed pocket',()=>{
 const d=camp(),{w}=d
 put(w,0,0,'chest',{contents:[]})
 w.edits[key(0,-1)]=w.tiles[key(0,-1)]=0
 for(const [x,y] of [[-1,1],[1,1],[0,2]])put(w,x,y,'rock')
 const a=reload(d),p=a.p
 assert.ok(pass(a.w,p.x,p.y))
 assert.notDeepEqual([p.x,p.y],[0,1])
 assert.ok(Math.hypot(p.x,p.y)<2)
 const s=session(a),x=p.x,y=p.y
 const dir=[[1,0],[-1,0],[0,1],[0,-1]].find(([i,j])=>pass(a.w,x+i,y+j))
 assert.ok(dir);advance(s,.25,dir)
 assert.ok(Math.hypot(p.x-x,p.y-y)>.8)
})

test('a changed obstacle catches a corner of the feet, valid positions never drift',()=>{
 const d=camp(),{p,w}=d
 p.x=.33;p.y=.14
 const a=reload(d)
 assert.deepEqual([a.p.x,a.p.y],[.33,.14])
 const s=session(d)
 p.y=.44
 put(w,0,1,'vault',{contents:[]})
 advance(s,.12,[0,-1])
 assert.ok(p.y<0);assert.ok(pass(w,p.x,p.y))
})

test('do not seal the last way out or spend a kit or repair materials on failure',()=>{
 const d=camp(),{w,inv}=d,s=session(d)
 put(w,0,-1,'rock')
 s.order(0,1,'chest');advance(s,.5);advance(s,.5)
 assert.equal(at(w,0,1),undefined);assert.equal(inv.chest,1)
 const frame=put(w,0,1,'stump',{tree:'chest',charred:true})
 s.repair(frame)
 assert.equal(frame.t,'stump');assert.equal(inv.wood,30)
})

test('boats, spirits and valid ice or channel travel are exempt from relocation',()=>{
 const d=camp()
 const k=key(0,0)
 d.w.edits[k]=d.w.tiles[k]=0;d.inv.boat=1;d.p.aboard=true
 const boat=reload(d)
 assert.ok(boat.p.aboard);assert.deepEqual([boat.p.x,boat.p.y],[0,0])
 d.p.aboard=false;d.w.eco.ice=true
 assert.equal(reload(d).p.y,0)
 d.w.eco.ice=false;d.w.eco.cuts[k]={water:20}
 assert.equal(reload(d).p.y,0)
 d.dead='倒下了';d.p.spirit={age:3};d.p.x=1
 const ghost=reload(d)
 assert.deepEqual([ghost.p.x,ghost.p.y],[1,0])
})
