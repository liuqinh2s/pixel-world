import test from 'node:test'
import assert from 'node:assert/strict'
import {gestures,coordinates} from '../dist/controls.js'
const pointer=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,pointerType:'touch'})
for(const rotated of [false,true]){
 test('tap, thumbstick, pinch and cancellation '+(rotated?'after landscape fallback':'in native orientation'),()=>{
  const point=(x,y)=>coordinates(x,y,390,rotated)
  const event=(n,x,y)=>rotated?pointer(n,390-y,x):pointer(n,x,y)
  let zoom=1,move,taps=[],saves=0
  const input=gestures({point,getZoom:()=>zoom,zoom:z=>{zoom=z},commitZoom:()=>saves++,
   move:(anchor,x,y)=>{move=anchor?[x,y]:null},tap:e=>taps.push(point(e.clientX,e.clientY))})
  const a=event(1,70,110),b=event(2,170,110)
  input.down(a);input.up(a)
  assert.deepEqual(taps,[[70,110]])
  input.down(a);input.drag(event(1,135,110));assert.deepEqual(move,[65,0])
  input.up(a);assert.equal(move,null)
  input.down(a);input.down(b);input.drag(event(2,270,110))
  assert.equal(zoom,2)
  input.up(b);input.drag(event(1,75,160));input.up(a)
  assert.equal(saves,1);assert.equal(move,null)
  input.down(a);input.reset();input.up(a)
  assert.equal(taps.length,1)
 })
}

test('furniture hold selects once, drags only after selection and yields to pinch, movement and cancellation',t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 let taps=0,holds=0,drops=0,slides=0,zoom=1
 const g=gestures({point:(x,y)=>[x,y],move(){},hold:()=>()=>++holds,
  slide:()=>slides++,drop:()=>drops++,tap:()=>taps++,zoom:z=>zoom=z,getZoom:()=>1,commitZoom(){}})
 const press=pointer(1,101,150),end=pointer(1,135,150),second=pointer(2,201,150),wait=()=>t.mock.timers.tick(500)
 g.down(press);t.mock.timers.tick(300);g.up(press);wait()
 assert.deepEqual([taps,holds],[1,0])
 g.down(press);g.drag(pointer(1,103,152));wait();g.up(press)
 assert.deepEqual([taps,holds,drops],[1,1,0])
 g.down(press);wait();g.drag(end);g.up(end)
 assert.deepEqual([slides,drops,holds],[1,1,2])
 g.down(press);g.drag(end);wait();g.up(end)
 g.down(press);g.reset();wait();g.up(press)
 g.down(press);g.down(second);wait();g.drag(pointer(2,251,150));g.up(second);g.up(press)
 assert.deepEqual([taps,holds,drops,zoom],[1,2,1,1.5])
 g.down(press);wait();g.drag(end);g.down(second);g.up(second);g.up(end)
 assert.deepEqual([taps,holds,drops],[1,3,1])
})
