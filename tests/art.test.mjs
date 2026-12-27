import test from 'node:test'
import assert from 'node:assert/strict'
import {newGame,session,saveData,loadData} from '../dist/game.js'
import {at} from '../dist/world.js'
import {fieldArt} from '../dist/forest.js'
import {boatArt,panorama,drawTraveller,drawTruffle} from '../dist/lake-art.js'

// The pixel painter only needs a buffer and a place to copy the finished pixels.
class Pixels {
 constructor(data,width,height){Object.assign(this,{data,width,height})}
}
function destination(){
 const canvas={getContext:()=>({
  canvas,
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
