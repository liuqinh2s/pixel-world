import test from 'node:test'
import assert from 'node:assert/strict'
import {baseLook,count,keys,maxLooks,parts,colors,readCloset,readLook,sameLook,sets,preset,shuffleLook,restoreStyle} from '../dist/looks.js'
import {figure} from '../dist/avatar.js'
import {newGame,loadData,saveData,session} from '../dist/game.js'

test('existing players keep their world and receive a default outfit without sharing state',()=>{
 const data=newGame(731,2),s=session(data)
 s.order(-1,1)
 for(let i=0;i<120;i++)s.tick(.02)
 const raw=JSON.parse(saveData(data))
 delete raw.p.look;delete raw.p.closet
 const loaded=loadData(JSON.stringify(raw))
 assert.deepEqual(loaded.p.look,baseLook)
 assert.deepEqual(loaded.p.closet,Array(maxLooks).fill(null))
 assert.equal(loaded.time,data.time)
 assert.deepEqual(loaded.inv,data.inv)
 assert.deepEqual(loaded.w.seen,data.w.seen)
 assert.equal(loaded.w.seed,731)
 loaded.p.look.hair=5
 assert.equal(newGame(4).p.look.hair,0)
})
test('outfits round-trip without changing resources, pets or the clock',()=>{
 const state=newGame(872)
 state.inv.fruit=2
 session(state).feed({x:-1,y:0,seed:41,left:true})
 assert.equal(state.p.flip,true)
 state.p.closet=sets.map(s=>({...s.look}))
 state.p.look={...baseLook,skin:6,eyes:3,hair:8,hat:0,glasses:1,topColor:15,bag:0}
 const d=loadData(saveData(state))
 assert.deepEqual(d.p.closet,state.p.closet)
 assert.deepEqual(d.p.look,state.p.look)
 assert.deepEqual(d.log.pet,state.log.pet)
 assert.deepEqual(d.inv,state.inv)
 assert.equal(d.time,state.time)
 assert.ok(sameLook(d.p.closet[0],baseLook))
 assert.ok(!sameLook(d.p.look,baseLook))
})
test('bad optional appearance fields are sanitized independently, favorite slots are bounded',()=>{
 assert.deepEqual(readLook(null),baseLook)
 assert.deepEqual(readLook({hair:-1,eyes:17,skin:1.4,hat:'2',shirt:3,coins:70}),{...baseLook,shirt:3})
 assert.deepEqual(readCloset([null,3,{},'bad']).filter(Boolean),[])
 const d=JSON.parse(saveData(newGame(1)))
 d.p.closet=Array(20).fill({shirt:5,skin:-5,hat:10000})
 d.p.look={iris:999,bag:false,scarf:0}
 const p=loadData(JSON.stringify(d)).p
 assert.equal(p.closet.length,maxLooks)
 assert.equal(p.closet.at(-1).shirt,5)
 assert.equal(p.look.iris,0)
 assert.equal(p.look.scarf,0)
 assert.equal(p.look.bag,baseLook.bag)
})
test('trying on a set preserves the face, optionally the hair, without mutating the previous look',()=>{
 const features={skin:5,jaw:2,iris:2,eyes:1,cheek:3}
 const source={...baseLook,...features,hair:8,hairColor:3}
 for(let i=0;i<sets.length;i++){
  const next=preset(source,i)
  for(const k of Object.keys(features))assert.equal(next[k],features[k])
  const justClothes=preset(source,i,false)
  assert.equal(justClothes.hair,8);assert.equal(justClothes.hairColor,3)
  assert.equal(next.hair,sets[i].look.hair)
 }
 for(let i=0;i<5;i++){
  const v=shuffleLook(source,i,false)
  assert.deepEqual(readLook(v),v)
  if(i!==1)for(const k of Object.keys(features))assert.equal(v[k],features[k])
 }
 assert.deepEqual(source,{...baseLook,...features,hair:8,hairColor:3})
})
function snapshot(look,pose={}){
 const pixels=new Map()
 figure((x,y,color)=>{
  assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&Math.abs(x)<=16&&y>=-43&&y<=0)
  assert.match(color,/^[0-9a-f]{6}$/i)
  pixels.set(x+','+y,color)
 },look,pose,.11)
 assert.ok(pixels.size>=225)
 return pixels
}
test('all styles correspond to painted changes in the shared front, side and back poses',()=>{
 for(const k of keys){
  const variants=new Set()
  assert.equal(count(k),(parts[k]||colors[k]).length)
  for(let i=0;i<count(k);i++){
   let look={...baseLook,[k]:i}
   variants.add(JSON.stringify([0,1,2].map(face=>[...snapshot(look,{face})])))
  }
  assert.equal(variants.size,count(k),k)
 }
})
test('all walking poses have a grounded sole, including mirrored profiles and work animations',()=>{
 for(const {look} of sets)for(const face of [0,1,2])for(const flip of [false,true]){
  const poses=new Set()
  for(let frame=0;frame<8;frame++){
   const pixels=snapshot(look,{face,flip,walking:true,step:frame/8,low:frame%4===2?-1:0})
   assert.ok([...pixels.keys()].some(s=>s.endsWith(',-1')))
   poses.add(JSON.stringify([...pixels]))
  }
  assert.ok(poses.size>=3)
  snapshot(look,{face,flip,working:true,lean:3,low:2})
 }
})
test('every combination of hat and hair leaves front eyes visible',()=>{
 for(let hair=0;hair<count('hair');hair++)for(let hat=0;hat<count('hat');hat++){
  const pixels=snapshot({...baseLook,hair,hat,iris:2})
  assert.equal([...pixels.values()].filter(c=>c==='25528b').length,2,'hair '+hair+' hat '+hat)
 }
})
test('a stale pagehide cannot erase a newer wardrobe or import it into another world',()=>{
 const data=newGame(731)
 const look=sets[2].look,closet=sets.map(s=>s.look)
 const record=JSON.stringify({seed:731,look,closet})
 assert.equal(restoreStyle(data,'{bad'),false)
 assert.equal(restoreStyle(data,JSON.stringify({seed:731})),false)
 assert.equal(restoreStyle(newGame(467),record),false)
 assert.equal(restoreStyle(data,record),true)
 assert.deepEqual(data.p.look,look)
 assert.deepEqual(data.p.closet,closet)
 assert.equal(restoreStyle(data,record),false)
})
