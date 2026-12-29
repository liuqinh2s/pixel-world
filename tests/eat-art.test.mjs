import test from 'node:test'
import assert from 'node:assert/strict'
import {hero} from '../dist/actors.js'
import {figure} from '../dist/avatar.js'
import {baseLook,sets,skins} from '../dist/looks.js'
import {food} from '../dist/game.js'
import {drawDrop,feedback} from '../dist/effects.js'

function frame(look,pose){
 const pixels=new Map(),water=[]
 const cel=figure((x,y,c)=>{
  assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&Math.abs(x)<64&&y>=-63&&y<47)
  assert.match(c,/^[a-f0-9]{6}$/i)
  if(c==='e8ffff')water.push([x,y])
  pixels.set(100*y+x,c)
 },look,pose,.18)
 return {pixels,cel,water}
}
function connected(pixels){
 const area=new Set(pixels.keys()),stack=[-700]
 while(stack.length){
  const n=stack.pop()
  if(area.delete(n))for(const d of [-101,-100,-99,-1,1,99,100,101])stack.push(n+d)
 }
 assert.equal(area.size,0,'detached part of a limb or prop')
}
test('eating faces camera and keeps two continuous arms, visible thumbs and grounded shoes',()=>{
 const times=[.01,.08,.15,.21,.29,.38,.43,.54,.59,.64,.7,.78,.86,.98]
 for(const {look} of sets){
  const pictures=new Set()
  for(const [n,eat] of times.entries()){
   const {pixels,cel}=frame(look,{face:2,eat,food:'fruit',umbrella:true,glow:true})
   assert.equal(cel.face,0)
   assert.equal(cel.prop,null)
   assert.equal(cel.meal,n)
   connected(pixels)
   const [x,y]=cel.hand
   for(const sign of [-1,1])assert.equal(pixels.get(y*100+sign*x),skins[look.skin][2])
   assert.ok([...pixels.keys()].some(i=>i>=-106&&i<=-94))
   pictures.add(JSON.stringify([...pixels]))
  }
  assert.equal(pictures.size,times.length)
 }
})
test('the player displays each food separately, removes the final morsel on contact and lowers the empty dish',()=>{
 const pictures=new Set()
 for(const id of Object.keys(food)){
  const {pixels}=frame(baseLook,{eat:.21,food:id})
  connected(pixels)
  pictures.add(JSON.stringify([...pixels]))
 }
 assert.equal(pictures.size,Object.keys(food).length)
 const eating=(food,eat)=>frame(baseLook,{eat,food}).pixels
 assert.notDeepEqual(eating('fruit',.615),eating('veg',.615))
 assert.deepEqual(eating('fruit',.62),eating('veg',.62))
 assert.notDeepEqual(eating('tea',.62),eating('veg',.62))
 assert.deepEqual(eating('tea',.8),eating('veg',.8))
})
test('the watering can reaches the correct projection, and filling never sprays water outward',()=>{
 for(const [face,aim] of [[0,[0,28]],[1,[28,0]],[2,[0,-28]],[1,[24,12]],[1,[24,-12]]]){
  for(const flip of [false,true]){
   const {water,cel}=frame(baseLook,{face,aim,flip,pour:.62})
   assert.equal(cel.prop,'can')
   const [u,v]=aim
   const close=water.some(([x,y])=>Math.hypot(x-(flip?-u:u),y-v+1)<=4)
   assert.ok(close,[face,aim,flip])
   for(const pour of [.01,.11,.22,.38,.5,.63,.78,.94]){
    const fill=frame(baseLook,{face,aim,flip,pour,filling:true}).pixels
    assert.ok(![...fill.values()].includes('e8ffff'))
    connected(fill)
   }
  }
 }
})
test('a bite sends brief crumbs outward from the mouth and clears them',()=>{
 const dots=[]
 const fx=feedback({box:(x,y)=>dots.push([x,y])},{sky:{season:1}})
 fx.burst({x:0,y:0,t:'bite'})
 fx.draw(.11,[0,0])
 assert.ok(dots.some(([x,y])=>x<0&&y< -15))
 assert.ok(dots.some(([x,y])=>x>0&&y< -15))
 dots.length=0
 fx.draw(.4,[0,0])
 assert.equal(dots.length,0)
})
test('only the equipped umbrella is visible, in dry weather or rain, and hands are free while eating',t=>{
 const {document}=globalThis
 globalThis.document={createElement(){const c={getContext:()=>({canvas:c,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(img){c.pixels=img.data.slice()}})};return c}}
 t.after(()=>{globalThis.document=document})
 function draw(umbrella,wet,job){
  const p={face:0,look:baseLook,step:0,torch:0,umbrella}
  let cover,pixels
  hero({c:{drawImage(img){pixels=img.pixels}}},0,0,p,.22,job,null,0,wet,-1,{onCover:v=>{cover=v}})
  return {cover,pixels}
 }
 assert.deepEqual(draw(false,true),draw(false,false))
 assert.equal(draw(false,true).cover,undefined)
 const dry=draw(true,false),wet=draw(true,true)
 assert.ok(dry.cover)
 assert.deepEqual(dry.cover,wet.cover)
 assert.notDeepEqual(dry.pixels,wet.pixels)
 const eat={mode:'eat',item:'fruit',progress:.31}
 assert.deepEqual(draw(true,true,eat),draw(false,false,eat))
 assert.equal(draw(true,true,eat).cover,undefined)
 assert.notDeepEqual(draw(false,false,eat).pixels,draw(false,false).pixels)
})
test('discarded tools draw their bag icon on the bouncing ground layer',t=>{
 const {document}=globalThis
 const blank=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
 globalThis.document={createElement(){
  const canvas={getContext:()=>({canvas,fillRect(){},getImageData:(x,y,w,h)=>blank(w,h),createImageData:blank,putImageData(){}})}
  return canvas
 }}
 t.after(()=>{globalThis.document=document})
 let pos,image
 const c={save(){},restore(){},translate(x,y){pos=[x,y]},rotate(){},drawImage(...args){image=args}}
 for(const height of [0,14]){
  drawDrop({c},{x:21,y:36,height,age:.24,d:{id:'axe',manual:true,slot:0}},0)
  assert.deepEqual(pos,[21,36-height])
  assert.equal(image[0].width,24)
  assert.deepEqual(image.slice(1),[-9,-15,18,18])
 }
})
