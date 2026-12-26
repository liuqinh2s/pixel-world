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
