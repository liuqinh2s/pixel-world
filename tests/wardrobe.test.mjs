import test from 'node:test'
import assert from 'node:assert/strict'
import {baseLook,count,keys,maxLooks,parts,colors,skins,readCloset,readLook,sameLook,sets,preset,shuffleLook,restoreStyle} from '../dist/looks.js'
import {figure} from '../dist/avatar.js'
import {frameFor} from '../dist/poses.js'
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
 session(state).feed({x:-1,y:0,seed:41,left:true},'fruit')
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
function snapshot(look,pose={},time=.11){
 const pixels=new Map()
 figure((x,y,color)=>{
  assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&Math.abs(x)<=16&&y>=-43&&y<=0)
  assert.match(color,/^[0-9a-f]{6}$/i)
  pixels.set(x+','+y,color)
 },look,pose,time)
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
const strikeTimes=[0,.12,.23,.36,.46,.51,.6,.62,.76,.86,.95]
test('each walking cel is distinct and grounded in both directions',()=>{
 for(const {look} of sets)for(const face of [0,1,2])for(const flip of [false,true]){
  const poses=new Set()
  for(let frame=0;frame<8;frame++){
   const pixels=snapshot(look,{face,flip,walking:true,step:frame/8})
   assert.ok([...pixels.keys()].some(s=>s.endsWith(',-1')))
   poses.add(JSON.stringify([...pixels]))
  }
  assert.equal(poses.size,8)
 }
})
test('breathing and blinking keep every waistband, knee and shoe pixel still',()=>{
 for(const {look} of sets)for(const face of [0,1,2])for(let legs=0;legs<count('legs');legs++)for(let shoes=0;shoes<count('shoes');shoes++){
  const lower=t=>[...snapshot({...look,legs,shoes},{face},t)].filter(([key])=>+key.split(',')[1]>=-6).sort()
  const planted=lower(0)
  for(const t of [.54,2.21,2.37,2.6,3.11,3.79])assert.deepEqual(lower(t),planted)
 }
})
test('outfits stay connected from chin to waist and sole through each work cel',()=>{
 const actions=[{},...Array.from({length:8},(_,i)=>({walking:true,step:i/8})),
  ...strikeTimes.map(axe=>({axe})),...Array.from({length:7},(_,i)=>({gather:i/6})),{umbrella:true},{glow:true}]
 const profile=[...actions,...Array.from({length:7},(_,i)=>({offer:i/6})),{angling:{}},{angling:{held:true}}]
 const looks=[...sets.map(s=>s.look),...Array.from({length:count('shirt')},(_,i)=>({...baseLook,hat:i,shirt:i,hair:i,bag:0}))]
 for(const look of looks)for(const face of [0,1,2])for(const act of face===1?profile:actions){
  const pose={face,...act},pixels=snapshot(look,pose),f=frameFor(pose,.11)
  for(let y=-15;y<=-6;y++)for(let x=-2;x<=2;x++)assert.ok(pixels.has(x+','+y),'open seam '+[x,y,look.shirt,face])
  if(act.axe!=null)assert.equal(f.phase,strikeTimes.indexOf(act.axe))
  if(f.prop&&!f.back)assert.equal(pixels.get(f.hand.join(',')),skins[look.skin][2])
  assert.ok([...pixels.keys()].some(key=>key.endsWith(',-1')))
  const area=new Set([...pixels.keys()].map(s=>{const [x,y]=s.split(',');return 100*y+Number(x)}))
  const stack=[-700]
  while(stack.length){
   const pixel=stack.pop()
   if(area.delete(pixel))for(const delta of [-101,-100,-99,-1,1,99,100,101])stack.push(pixel+delta)
  }
  assert.equal(area.size,0,'detached pixels on '+[look.shirt,face,JSON.stringify(act)])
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
