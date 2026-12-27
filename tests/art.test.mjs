import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,saveData,loadData} from '../dist/game.js'
import {at} from '../dist/world.js'
import {createView} from '../dist/view.js'
import {sprite} from '../dist/objects.js'
import {groundLife,gustAt} from '../dist/meadow.js'
import {farm,atmosphere} from '../dist/effects.js'
import {climate,PERIOD} from '../dist/seasons.js'
import {fieldArt} from '../dist/forest.js'
import {boatArt,panorama,drawTraveller,drawTruffle} from '../dist/lake-art.js'

// The pixel painter only needs a buffer and a place to copy the finished pixels.
class Pixels {
 constructor(data,width,height){Object.assign(this,{data,width,height})}
}
function destination(){
 const canvas={getContext:()=>({
  canvas,fillRect(){},save(){},restore(){},
  drawImage(...args){canvas.capture?.(...args)},
  createLinearGradient:()=>({addColorStop(){}}),
  getImageData(x,y,w,h){return this.createImageData(w,h)},
  createImageData:(w,h)=>new Pixels(new Uint8ClampedArray(w*h*4),w,h),
  putImageData:image=>{canvas.pixels=image.data.slice()}
 })}
 return canvas
}
function raster(t){
 const {ImageData,document}=globalThis
 Object.assign(globalThis,{ImageData:Pixels,document:{createElement:destination}})
 t.after(()=>{Object.assign(globalThis,{ImageData,document})})
}
test('the autumn start gives Truffle a berry, four logs and a maple seed survive reload',()=>{
 const d=newGame(731,2),s=session(d)
 const run=seconds=>{for(let i=0;i<seconds*50;i++)s.tick(.02)}
 assert.equal(s.sky.season,2)
 s.order(-1,1);run(2)
 assert.equal(d.inv.fruit,3)
 s.feed({x:1,y:0,seed:7});run(1)
 s.order(4,1);run(10)
 const resume=loadData(saveData(d))
 assert.equal(at(resume.w,4,1).t,'stump')
 assert.equal(resume.log.pet.friend,true)
 assert.equal(resume.inv.fruit,2)
 assert.equal(resume.inv.wood,4)
 assert.equal(resume.inv.wing,1)
 assert.equal(session(resume).sky.season,2)
})
test('seasonal field sprites and each state of the boat keep opaque, selectable pixels',t=>{
 raster(t)
 for(let season=0;season<4;season++){
  for(const type of ['maple','pine','oak','birch','berry','rock','grass','reed','flower','mush','twig','stone','stump','wing']){
   const art=fieldArt(type,0,season)
   assert.ok(art.img.pixels.some(n=>n>0),type)
   assert.ok(!art.opaque(-art.cx,-art.cy),type)
   let selectable=false
   for(let y=-9;y<=1;y++)for(let x=-4;x<=4;x++)selectable ||= art.opaque(x,y)
   assert.ok(selectable,type)
  }
  for(let tier=0;tier<4;tier++)assert.ok(boatArt(tier,season===3).opaque(0,-7))
 }
})
test('moving sprites never leak into a later panorama or change a cached hit mask',t=>{
 raster(t)
 const canvas=destination(),ctx=canvas.getContext('2d')
 panorama(ctx,1.5,0,0)
 const day=canvas.pixels
 const tree=fieldArt('maple',0,2),mask=tree.opaque(0,-1)
 const frames=[]
 const g={c:{drawImage:img=>frames.push(img.pixels)}}
 for(const aim of [[28,0],[-28,0],[0,-28],[0,28]]){
  drawTraveller(g,0,0,1,{aim,flip:aim[0]<0,face:aim[0]?1:aim[1]<0?2:0,dip:0,axe:.62})
 }
 drawTruffle(g,0,0,1,true,.5,false,true)
 for(const frame of frames)assert.ok(frame.some(v=>v>0))
 for(let i=0;i<4;i++){
  const x=[90,38,64,64][i],y=[56,56,28,84][i]
  assert.ok(frames[i][(y*128+x)*4+3],"axe head should reach its target")
 }
 panorama(ctx,1.5,1,0);assert.notDeepEqual(canvas.pixels,day)
 panorama(ctx,1.5,0,1);assert.notDeepEqual(canvas.pixels,day)
 panorama(ctx,1.5,0,0);assert.ok(day.every((v,i)=>v===canvas.pixels[i]))
 assert.equal(tree.opaque(0,-1),mask)
})

test('plants are still in calm weather and reduced motion, but a struck maple recoils and settles',t=>{
 raster(t)
 const data=newGame(731,2),sim=session(data),canvas=destination()
 const view=createView(canvas,sim)
 view.resize(400,240,1)
 const maple=sprite('maple',0,2).img
 const draws=[]
 canvas.capture=(img,...args)=>{if(img===maple)draws.push(args)}
 function frame(dt,reduced=false){
  draws.length=0
  view.frame(dt,'hand',reduced)
  // An offset splits the canopy from the rooted trunk into two draw calls.
  assert.ok(draws.length)
  return draws.some(args=>args.length===8)
 }
 for(let i=0;i<60;i++)assert.equal(frame(.05),false)
 view.burst({t:'maple',x:4,y:1,mode:'hand',dx:28,dy:0})
 assert.equal(frame(.04),true)
 for(let i=0;i<8;i++)frame(.05)
 assert.equal(frame(.05),false)
 data.started=true;data.time=PERIOD+.01;sim.tick(.02)
 assert.equal(sim.sky.wind,true)
 assert.ok(Array.from({length:48},()=>frame(.05)).some(Boolean))
 for(let i=0;i<24;i++)assert.equal(frame(.05,true),false)
 data.time=2*PERIOD+.01;sim.tick(.02)
 assert.equal(sim.sky.wind,false)
 assert.equal(frame(.05),false)
})

test('calm fields and mature crops keep the same geometry and do not shed windblown leaves',()=>{
 const data=newGame(731,2)
 function sketch(sky,t){
  const calls=[],record=(...args)=>calls.push(args)
  const g={box:record,line:record,ellipse:record,dot:record}
  const gust=gustAt(sky,t,2,2)
  groundLife(g,data.w,2,2,10,10,t,sky,gust)
  farm(g,12,18,{t:'ripe',crop:'corn'},sky,gust)
  return calls
 }
 for(const [season,period] of [[2,0],[2,2],[2,3],[3,0]]){
  const sky=climate({...data,firstSeason:season},period*PERIOD)
  assert.equal(sky.wind,false)
  const start=sketch(sky,0)
  assert.ok(start.length)
  for(let i=1;i<12;i++)assert.deepEqual(sketch(sky,i*.4),start)
 }
 const leaves=[]
 atmosphere({line:(...args)=>leaves.push(args)},400,240,climate(data),1,false,[0,0],1)
 assert.equal(leaves.length,0)
 const wind=climate(data,PERIOD)
 assert.notDeepEqual(sketch(wind,0),sketch(wind,1.3))
})
