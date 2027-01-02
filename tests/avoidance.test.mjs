import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,saveData,loadData} from '../dist/game.js'
import {put,key,pass,cell} from '../dist/world.js'
import {interpolate,observers} from '../dist/wilds.js'
import {scatterWildlife} from '../dist/avoidance.js'
import {hostParty} from '../dist/party.js'

const field=()=>{
 const d=newGame(731),{w}=d
 d.started=true
 w.nodes={}
 for(let x=-9;x<=44;x++)for(let y=-7;y<=7;y++)w.tiles[key(x,y)]=w.edits[key(x,y)]=1
 w.eco.herds=[]
 return d
}
function critter(kind,x,y=0){
 return {kind,x,y,home:{x,y},seed:.31,since:.01,resident:true,wait:20}
}
function run(d,n,move=()=>{},busy=()=>false){
 for(let i=0;i<n;i++){
  move(i);d.time+=.05;scatterWildlife(d,observers(d),busy,.05)
 }
}
test('land animals keep running in front of a pursuer beyond their home range',()=>{
 const d=field()
 for(const k of ['rabbit','mole','turkey','yak','pig','hare','fin','frog']){
  const a=critter(k,1)
  d.w.eco.visitors=[a]
  let before=1;d.p.x=0
  run(d,65,i=>{
   if(i)d.p.x=Math.min(before,d.p.x+3.9*.05)
   const [x]=interpolate(a,d.time)
   assert.ok(x>=before&&x>d.p.x,k);before=x
  })
  assert.ok(a.x>d.p.x+1.5,k)
 }
})
test('a guest scares distant wildlife and a perched bird even with the host out of range',()=>{
 const d=field(),room=hostParty({world:d,players:[]},'甲',()=>{})
 const id='b'.repeat(64)
 room.receive([{id,age:0,packet:{v:1,run:'a'.repeat(16),name:'乙',ops:[]}}],0)
 const p=room.roster.get(id).sim.data.p
 p.x=32;p.y=0;put(d.w,34,0,'burrow')
 d.w.eco.birds.push({x:30,y:0,land:0,leave:9,roll:1})
 for(let n=0;n<143;n++)room.tick(.02,null,n*20)
 const rabbit=d.w.eco.visitors.find(a=>a.kind==='rabbit'&&a.home.x===34)
 assert.ok(rabbit&&rabbit.x>35)
 assert.ok(!d.w.eco.birds.some(a=>a.x===30&&a.y===0))
 const loaded=loadData(saveData(d,true))
 assert.ok(loaded.w.eco.visitors.some(a=>a.kind==='rabbit'&&a.x===rabbit.x))
})
test('a fleeing rabbit skirts water, occupied corners and both pursuers',()=>{
 const d=field(),a=critter('rabbit',1)
 d.w.eco.visitors=[a]
 put(d.w,2,0,'chest');d.w.tiles[key(1,1)]=0
 d.group={others:()=>[{x:0,y:2}]}
 run(d,1)
 assert.deepEqual([a.x,a.y],[1,-1])
 run(d,24)
 assert.ok(cell(d.w,a.x,a.y)&&pass(d.w,a.x,a.y))
 assert.ok(Math.hypot(a.x,a.y)>=4)
})
test('separate herd slots, no spooking sleeping, fighting or hostile creatures, small fliers remain catchable',()=>{
 const d=field(),e=d.w.eco
 const first=critter('yak',1),second=critter('yak',1,1)
 const sleeping={...critter('yak',0,1),asleep:true},angry=critter('yak',0,-1)
 e.herds=[first,second,sleeping,angry]
 const spider=critter('webSpider',-1),wing=critter('butterfly',1)
 e.visitors=[spider,wing]
 run(d,20,()=>{},a=>a===angry)
 assert.notEqual(key(first.x,first.y),key(second.x,second.y))
 for(const a of [sleeping,angry,spider])assert.equal(a.move,undefined)
 const [x]=interpolate(wing,d.time)
 assert.ok(x>1.5&&x<2.1)
})
test('wildlife gets clear of a stationary player and returns once the player leaves',()=>{
 const d=field();put(d.w,1,0,'burrow')
 const s=session(d),go=n=>{for(let i=0;i<n;i++)s.tick(.02)}
 go(450)
 const a=d.w.eco.visitors.find(b=>b.kind==='rabbit')
 assert.ok(Math.hypot(a.x,a.y)>=3)
 d.p.x=-9;go(650)
 assert.ok(Math.hypot(a.x-1,a.y)<=2.9)
})
