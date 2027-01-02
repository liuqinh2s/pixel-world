import test from 'node:test'
import assert from 'node:assert/strict'
import {gestures,coordinates} from '../dist/controls.js'
import {homeUI} from '../dist/home-ui.js'
import {roomGeometry,roomScene} from '../dist/interior.js'
import {newGame,homesteadStart,session,saveData,loadData} from '../dist/game.js'
import {at,key,put,setProjection,iso} from '../dist/world.js'
import {createView} from '../dist/view.js'
import {sprite} from '../dist/objects.js'
import {groundLife} from '../dist/meadow.js'
import {farm,atmosphere} from '../dist/effects.js'
import {climate,PERIOD} from '../dist/seasons.js'
import {fieldArt} from '../dist/forest.js'
import {boatArt,panorama,drawTraveller,drawTruffle} from '../dist/lake-art.js'
import {hero} from '../dist/actors.js'
import {frameFor,workMotion} from '../dist/poses.js'

// The pixel painter only needs a buffer and a place to copy the finished pixels.
class Pixels {
 constructor(data,width,height){Object.assign(this,{data,width,height})}
}
function destination(){
 const canvas={getContext:()=>({
  canvas,fillRect(){},save(){},restore(){},
  beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){},
  drawImage(...args){canvas.capture?.(...args)},
  createLinearGradient:()=>({addColorStop(){}}),
  createRadialGradient:()=>({addColorStop(){}}),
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
 const d=newGame(731,2);d.inv.axe=1
 const s=session(d)
 const run=seconds=>{for(let i=0;i<seconds*50;i++)s.tick(.02)}
 assert.equal(s.sky.season,2)
 s.order(-1,1);run(2)
 assert.equal(d.inv.fruit,1)
 s.feed({x:1,y:0,seed:7},'fruit');run(1)
 s.order(4,1,'axe');run(10)
 assert.equal(d.loot.length,5);s.collect(d.loot[0]);run(3)
 const resume=loadData(saveData(d))
 assert.equal(at(resume.w,4,1).t,'stump')
 assert.equal(resume.log.pet.friend,true)
 assert.equal(resume.inv.fruit,0)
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
  drawTraveller(g,0,0,1,{aim,flip:aim[0]<0,face:aim[0]?1:aim[1]<0?2:0,axe:.62})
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

test('a tool, rod or offered berry occupies one hand even in rain or torchlight',t=>{
 raster(t)
 const p=newGame(731).p
 const draw=(job,rod,fed)=>{
  let image
  const g={c:{drawImage:img=>{image=img.pixels}}}
  const render=(wet,light)=>{
   const grip=hero(g,0,0,{...p,torch:light},1,job,rod,0,wet,fed)
   return {grip,image}
  }
  const plain=render(false,0)
  assert.deepEqual(render(true,0),plain)
  assert.deepEqual(render(true,10),plain)
  return plain.grip
 }
 p.face=1
 for(const dir of [-1,1]){
  p.flip=dir<0
  const check=(actual,pose)=>{
   const view={face:1,flip:dir<0,...pose}
   const [x,y]=frameFor(view,1).hand,[sx,sy]=workMotion(view)
   assert.deepEqual(actual,[x*dir+sx,y+sy])
  }
  for(const tool of ['axe','pick','hammer','spade'])check(draw({tool,progress:.62,dx:28*dir,dy:0}),{axe:.62,tool})
  for(const held of [false,true])check(draw(null,{held,dx:dir*50}),{angling:{held}})
  check(draw(null,null,.26),{offer:.5})
  check(draw({progress:.5}),{gather:.5})
 }
})
const weatherCases=[[0,0],[0,1],[0,2],[1,2],[2,1],[2,4],[3,0],[3,3]]
test('only a direct impact can displace a tree, without moving the camera',t=>{
 raster(t)
 const data=newGame(731,2),sim=session(data),canvas=destination()
 const view=createView(canvas,sim)
 view.resize(400,240,1)
 const draws=[]
 let maple
 canvas.capture=(img,...args)=>{if(img===maple)draws.push(args)}
 function frame(dt,reduced=false){
  draws.length=0
  view.frame(dt,'hand',reduced)
  // A hit splits the displaced crown from the rooted trunk.
  assert.ok(draws.length)
  return draws.some(args=>args.length===8)
 }
 for(const [season,period] of weatherCases){
  Object.assign(sim.sky,climate({...data,firstSeason:season},period*PERIOD))
  maple=sprite('maple',0,season).img
  for(let i=0;i<18;i++)assert.equal(frame(.1),false,sim.sky.weather)
  assert.equal(frame(.05,true),false)
 }
 const camera=view.screen(0,0)
 view.burst({t:'maple',x:4,y:1,mode:'hand',dx:28,dy:0})
 assert.equal(frame(.04),true)
 assert.deepEqual(view.screen(0,0),camera)
 for(let i=0;i<8;i++)frame(.05)
 assert.equal(frame(.05),false)
 view.burst({t:'maple',x:4,y:1,land:1})
 assert.equal(frame(.04),false)
 assert.deepEqual(view.screen(0,0),camera)
})

test('grass and crops stay fixed in all weather, including thunder and heavy snow',()=>{
 const data=newGame(731,2)
 function sketch(sky,t){
  const calls=[],record=(...args)=>calls.push(args)
  const g={box:record,line:record,ellipse:record,dot:record}
  groundLife(g,data.w,2,2,10,10,t,sky)
  farm(g,12,18,{t:'ripe',crop:'corn'},sky)
  return calls
 }
 for(const [season,period] of weatherCases){
  const sky=climate({...data,firstSeason:season},period*PERIOD)
  const start=sketch(sky,0)
  assert.ok(start.length)
  for(let i=1;i<12;i++)assert.deepEqual(sketch(sky,i*.4),start)
 }
})

test('rain and thunderstorms dim the field without replacing its palette',()=>{
 const data=newGame(731)
 for(const firstSeason of [0,1]){
  const sky=climate({...data,firstSeason},2*PERIOD)
  assert.ok(sky.wet)
  const layers=[],fog=[]
  const c={globalCompositeOperation:'source-over',fillRect(){},
   createLinearGradient:()=>({addColorStop:(p,color)=>fog.push(parseInt(color.slice(-2),16))})}
  const g={c,line(){},dot(){},box(x,y,w,h,color){
   if(w===400&&h===240)layers.push([c.globalCompositeOperation,color])
  }}
  atmosphere(g,400,240,sky,1,false,[0,0],95)
  assert.equal(c.globalCompositeOperation,'source-over')
  assert.equal(layers.length,1)
  const [[blend,tint]]=layers
  assert.equal(blend,'multiply')
  const gains=tint.slice(1).match(/../g).map(hex=>parseInt(hex,16)/255)
  assert.equal(gains.length,3)
  assert.ok(gains.every(k=>k>.6&&k<=1))
  assert.ok(fog.every(alpha=>alpha<40))
 }
})

test('warm foreground pixels on the boathouse screen stay warm in rain',t=>{
 raster(t)
 const canvas=destination(),ctx=canvas.getContext('2d')
 panorama(ctx,3.8,0,0)
 const day=canvas.pixels
 panorama(ctx,3.8,1,0)
 const wet=canvas.pixels
 let warm=0,retained=0
 // Compare the lower half, leaving room for individual raindrops and reflections.
 for(let i=day.length/2;i<day.length;i+=4){
  if(day[i]>day[i+1]+30&&day[i+1]>day[i+2]+25){
   warm++
   if(wet[i]>wet[i+1]+10&&wet[i+1]>wet[i+2]+10)retained++
  }
 }
 assert.ok(retained>warm*.75)
})

test('forecast has no wind events, precipitation falls vertically and no leaves blow across clear skies',()=>{
 const data=newGame(731)
 const seen=new Set()
 for(let i=0;i<60;i++){
  const sky=climate(data,i*PERIOD)
  assert.ok(!('wind' in sky))
  seen.add(sky.weather)
  if(sky.weather==='cloud')continue
  function columns(t){
   const xs=[]
   const g={
    c:{createLinearGradient:()=>({addColorStop(){}}),fillRect(){}},
    line(x,y,u){assert.equal(u,x);xs.push(x)},
    box(x,y,w){if(w<=2&&sky.snow)xs.push(x)},dot(){}
   }
   atmosphere(g,400,240,sky,t,false,[0,0],1)
   return xs
  }
  const xs=columns(0)
  assert.equal(xs.length>0,sky.wet||sky.snow)
  assert.deepEqual(xs,columns(2.1))
 }
 assert.deepEqual(seen,new Set(['sun','cloud','rain','storm','snow','heavySnow']))
})

test('a tent above the player remains visible and selectable on a compact full map',async t=>{
 raster(t)
 const {atlasModel,drawAtlas,fromChart}=await import('../dist/atlas.js')
 const {put}=await import('../dist/world.js')
 const d=newGame(731)
 put(d.w,0,-1,'tent');put(d.w,-1,-1,'fire')
 const model=atlasModel(d,false)
 model.focus(true)
 const items=drawAtlas(destination().getContext('2d'),model)
 const tent=items.find(a=>a.node.t==='tent'),player=items.find(a=>a.node.t==='player')
 assert.equal(fromChart(items,tent.cx,tent.cy).t,'tent')
 assert.ok(Math.abs(player.cx-tent.cx)>=(player.w+tent.w)/2||Math.abs(player.cy-tent.cy)>=(player.h+tent.h)/2)
})

test('tree shadows follow the season and variety silhouette down to individual holes',async t=>{
 raster(t)
 const {projectCrown,silhouette}=await import('../dist/terrain.js')
 for(const kind of ['oak','birch','pine','maple']){
  const forms=[]
  for(const variant of [0,4,9]){
   const art=fieldArt(kind,variant,variant===4?3:0)
   const shade=projectCrown(art),mask=silhouette(art)
   assert.equal(shade,projectCrown(art))
   assert.equal(mask,silhouette(art))
   let n=0
   for(let j=0;j<shade.img.height;j++)for(let i=0;i<shade.img.width;i++){
    const u=i-shade.cx,v=j-shade.cy
    const y=Math.round((.78*v+.245*u)/(.78*.39+.245*.62))
    const x=Math.round((.39*u-.62*v)/(.78*.39+.245*.62))
    const dark=shade.img.pixels[(i+j*shade.img.width)*4+3]!==0
    if(dark)n++
    assert.equal(dark,art.opaque(x,-y))
   }
   assert.ok(n>100)
   forms.push(n)
  }
  assert.ok(new Set(forms).size>1)
 }
})
test('the falling crown maintains a non-degenerate projection in both directions',async t=>{
 raster(t)
 const {castTree}=await import('../dist/terrain.js')
 const art=fieldArt('oak',3,1)
 let n=0
 const c={save(){},restore(){},drawImage(){},transform(a,b,x,y){
  assert.ok(a*y-b*x<-.08)
  n++
 }}
 for(let k=-90;k<=90;k++)castTree(c,80,60,art,.29,k*Math.PI/180)
 assert.equal(n,180)
})
test('field grass stays short and reed plumes are tall, legible and inside their hit masks',t=>{
 raster(t)
 for(let season=0;season<4;season++)for(let v=0;v<3;v++){
  for(const kind of ['reed','grass']){
   const art=fieldArt(kind,v,season)
   let height=0
   for(let y=1;y<=art.cy;y++)for(let x=-art.cx;x<art.cx;x++)if(art.opaque(x,-y)){
    height=Math.max(height,y)
    assert.ok(Math.abs(x)<17)
   }
   assert.ok(kind==='reed'?height>=34&&height<40:height>=12&&height<=16)
  }
 }
})

import {soilPixels,till} from '../dist/farm-art.js'
test('tilled plots join without gridded seams and round off exposed and missing corners',()=>{
 const alpha=(tile,x,y)=>tile.data[4*(x+y*tile.width)+3]
 const tile=m=>soilPixels(0,0,m,false,false)
 const island=tile(0),bend=tile(1|4),middle=tile(255)
 assert.equal(alpha(island,14,14),255)
 assert.equal(alpha(island,2,2),0)
 assert.equal(alpha(bend,27,27),0)
 assert.equal(alpha(middle,27,27),255)
 assert.notDeepEqual(island.data,soilPixels(5,5,0,false,false).data)
 const left=tile(1),right=soilPixels(1,0,2,true,false)
 for(let i=7;i<21;i++){
  assert.equal(alpha(left,27,i),255);assert.equal(alpha(right,0,i),255)
 }
 // Projected cells abut along a sloping edge, including the diamond tips.
 const iso=soilPixels(0,0,255,true,true)
 for(let y=12;y<24;y++)for(let x=24;x<48;x++)
  assert.equal(alpha(iso,x,y)+alpha(iso,x-24,y-12),255)
})

test('a single pour darkens the centre, leaves the four corners dry and joins adjacent wet furrows',()=>{
 for(const skew of [false,true]){
  const tile=(wet,neighbors=0)=>soilPixels(2,-1,255,wet,skew,neighbors)
  const dry=tile(false),wet=tile(true),joined=tile(true,1),flood=tile(true,255)
  const rgb=({data,width},i,j)=>data.slice(4*(j*width+i),4*(j*width+i)+3)
  let centre=0,corners=0,edge=0,joinedEdge=0,inside=0,soaked=0
  for(let j=0;j<dry.height;j++)for(let i=0;i<dry.width;i++){
   const x=i+.5-dry.width/2,y=j+.5-dry.height/2
   const u=skew?x*7/12+y*7/6:x,v=skew?-x*7/12+y*7/6:y
   if(Math.abs(u)>14||Math.abs(v)>14)continue
   const same=(a,b)=>rgb(a,i,j).every((c,k)=>c===rgb(b,i,j)[k])
   inside++
   if(!same(wet,dry))soaked++
   if(Math.hypot(u,v)<6){assert.ok(same(wet,flood));centre++}
   if(Math.min(Math.abs(u),Math.abs(v))>10){assert.ok(same(wet,dry));corners++}
   if(u>13&&Math.abs(v)<4){
    if(same(wet,dry))edge++
    if(same(joined,flood))joinedEdge++
   }
  }
  assert.ok(centre&&corners&&edge&&joinedEdge)
  assert.ok(soaked>inside*.4&&soaked<inside*.8)
 }
})
test('cached soil follows watering and drying across a shared edge, even for a ripe neighbour',t=>{
 raster(t)
 const {w}=newGame(731),start=iso
 t.after(()=>setProjection(start))
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)put(w,i,j,'bed',{moist:0})
 const a=w.nodes[key(0,0)],b=w.nodes[key(1,0)]
 a.moist=20;b.t='ripe'
 const canvas=destination(),g={c:canvas.getContext('2d')}
 let pixels
 canvas.capture=img=>{pixels=img.pixels}
 function render(){till(g,w,0,0,a);return pixels}
 for(const skew of [false,true]){
  setProjection(skew)
  const single=render()
  b.moist=65
  const connected=render()
  assert.notDeepEqual(connected,single)
  b.moist=2
  assert.equal(render(),connected)
  b.moist=0
  assert.deepEqual(render(),single)
 }
})

test('continuous lodge pinch keeps one floor layer aligned with furniture, taps and hover',t=>{
 raster(t)
 const start=iso
 t.after(()=>setProjection(start))
 const d=homesteadStart(),s=session(d,()=>{}),canvas=destination()
 s.order(1,1,'lodge')
 for(let i=0;i<100;i++)s.tick(.02)
 s.order(1,2,'hand')
 for(let i=0;i<15;i++)s.tick(.02)
 assert.ok(d.p.inside)
 const o=at(d.w,1,1),view=createView(canvas,s)
 Object.assign(d.p.inside,{x:0,y:-2})
 let layer
 for(const level of [1,2]){
  if(level===2)assert.ok(s.indoor('expand',0,0,0,o.revision))
  for(const diamond of [false,true]){
   setProjection(diamond)
   let origin,frame,hover,ground
   const bounds=roomGeometry(455,312,o,d.p.inside)
   // A cutaway must not reveal the terrain or sample a second world camera.
   canvas.capture=(img,...args)=>{
    if(img.width===160&&img.height===120)ground=true
    if(img.width>=bounds.width&&img.height>=bounds.height+48){
     assert.equal(frame,null,'only one cutaway layer')
     frame=[img,...args]
    }
   }
   function draw(z){
    frame=null;ground=false
    view.resize(1363,936,z)
    view.frame(0,'hand',true)
    assert.equal(ground,false,'no landscape chunks behind the room, even when zoomed out')
    assert.equal(frame.length,3,'never resample the cached floor')
    const [floor,dx,dy]=frame
    const [x,y]=view.screen(0,0,{x:0,y:-3})
    if(!origin){
     assert.ok(layer!==floor)
     layer=floor;origin=[x-dx,y-dy]
    }
    assert.ok(layer===floor)
    assert.deepEqual([x-dx,y-dy],origin)
    assert.equal(view.pick(x,y-9,'hand').t,'table')
    if(hover)assert.deepEqual(view.focus,view.pick(hover[0]*canvas.width,hover[1]*canvas.height))
    view.hover([x,y-9]);hover=[x/canvas.width,(y-9)/canvas.height]
   }
   draw(1)
   const pinch=gestures({point:(x,y)=>[x,y],move(){},getZoom:()=>1,zoom:draw,commitZoom(){},tap:()=>assert.fail('pinch triggered tap')})
   const finger=(id,x)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:320})
   pinch.down(finger(1,400));pinch.down(finger(2,500))
   for(const x of [470,500,520,535,560,600,675,540,500])pinch.drag(finger(2,x))
   pinch.up(finger(2,500));pinch.up(finger(1,400))
   draw(1-Number.EPSILON)
   assert.deepEqual([canvas.width,canvas.height],[455,312])
  }
 }
})

test('walking, turning and sitting beside either post keep the whole sprite on the room side',t=>{
 raster(t)
 const start=iso
 t.after(()=>setProjection(start))
 setProjection(false)
 const d=homesteadStart(),s=session(d),p=d.p
 const play=()=>{for(let i=0;i<130;i++)s.tick(.02)}
 s.order(1,1,'lodge');play()
 s.order(1,2,'hand');play()
 const o=at(d.w,1,1),canvas=destination(),scene=roomScene(canvas.getContext('2d'))
 const frames=[]
 canvas.capture=(img,x,y)=>{if(img.width===128&&img.height===110)frames.push({img,x,y})}
 const check=(sign,W,H)=>{
  frames.length=0
  scene.draw(s,W,H,1,null,null,true)
  const [wall]=scene.screen({x:sign*4.5,y:-2})
  assert.equal(frames.length,1+d.friends.length)
  for(const {img,x} of frames){
   let outer=-Infinity
   for(let i=3;i<img.pixels.length;i+=4)if(img.pixels[i])outer=Math.max(outer,sign*(x+(i-3)/4%img.width-wall))
   assert.ok(Number.isFinite(outer)&&outer< -2,'stay clear of the inner two pixels of timber')
  }
 }
 for(const sign of [-1,1]){
  const edge=4*sign
  s.indoor('go',edge,-2);play()
  for(let i=0;i<10;i++)s.tick(.02,[sign,0])
  d.friends=[{id:'guest',p:{...p,inside:{...p.inside}},shift:17*sign}]
  for(const flip of [false,true])for(const hair of [3,4]){
   p.look={...p.look,hair,hairColor:7,glasses:2,bag:2}
   p.worn.head=hair===3?{id:'miner'}:null
   Object.assign(p,{walking:true,face:1,flip})
   for(let n=0;n<8;n++){
    p.step=n/.4/8
    check(sign,225,390)
   }
  }
  d.friends=[]
  s.indoor('go',0,-2);play()
  assert.ok(s.indoor('place',4,[edge,-2],sign<0?1:3,o.revision))
  s.indoor('go',edge,-2);play()
  assert.equal(p.inside.seat,4)
  check(sign,440,320)
  const {img,x,y}=frames[0]
  const toe=img.pixels.findLastIndex((a,i)=>a&&i%4===3)
  assert.equal(scene.hit(x+Math.floor(toe/4)%img.width,y+Math.floor(toe/4/img.width)).index,4)
  s.indoor('stand')
 }
})

test('side seats keep shins outside the cushion and boots tappable through meals and reloads',t=>{
 raster(t)
 const start=iso
 t.after(()=>setProjection(start))
 const d=homesteadStart(),s=session(d)
 const play=()=>{for(let i=0;i<120;i++)s.tick(.02)}
 s.order(1,1,'lodge');play()
 s.order(1,2,'hand');play()
 const canvas=destination(),scene=roomScene(canvas.getContext('2d'))
 let actor
 canvas.capture=(img,x,y)=>{if(img.width===128&&img.height===110)actor={img,x,y}}
 for(const dir of [1,-1]){
  s.indoor('go',-2*dir,-3);play()
  const saved=loadData(saveData(d,true)),seat=saved.p.inside.seat
  assert.equal(seat,dir===1?4:5)
  for(const diamond of [false,true])for(const legs of [0,1,2,3]){
   setProjection(diamond)
   saved.p.look={...saved.p.look,legs,shoes:legs}
   let feet
   for(const job of [null,{mode:'eat',item:'fruit',progress:.38}]){
    actor=null
    scene.draw({data:saved,sky:s.sky,job,timeOfDay:()=>35},440,320,1,null,null,true)
    const [cx,cy]=scene.screen(saved.p.inside)
    const {img,x,y}=actor
    const pixel=(i,j)=>img.pixels[4*((cy+(diamond?dir*2:0)+j-y)*img.width+cx+dir*i-x)+3]
    assert.ok(pixel(5,-9),'hips rest over the cushion')
    const lower=[]
    for(let j=-6;j<=-1;j++){
     const pixels=[]
     for(let i=-16;i<=22;i++)if(pixel(i,j))pixels.push(i)
     assert.ok(pixels.length&&pixels[0]>=10&&pixels.at(-1)<20,'legs clear the chair and stop before the table')
     lower.push(pixels)
    }
    assert.ok(pixel(17,-4)&&pixel(12,-1),'staggered far and near shoes')
    if(feet)assert.deepEqual(lower,feet,'only the upper body turns while eating')
    feet=lower
    if(!diamond)assert.equal(scene.hit(cx+dir*17,cy-4).index,seat)
   }
  }
  s.indoor('stand')
 }
})

test('front seating keeps both shoes below the rail and the hands on the lap until eating',t=>{
 raster(t)
 const start=iso
 t.after(()=>setProjection(start))
 const d=homesteadStart(),s=session(d)
 const play=()=>{for(let i=0;i<120;i++)s.tick(.02)}
 s.order(1,1,'lodge');play()
 s.order(1,2,'hand');play()
 assert.ok(s.indoor('place',4,[-2,-3],0,at(d.w,1,1).revision))
 s.indoor('go',-2,-3);play()
 const data=loadData(saveData(d,true))
 assert.equal(data.p.inside.seat,4)
 const canvas=destination(),scene=roomScene(canvas.getContext('2d'))
 let actor
 canvas.capture=(img,x,y)=>{if(img.width===128&&img.height===110)actor={img,x,y}}
 for(const diamond of [false,true])for(const legs of [0,1,2,3]){
  setProjection(diamond)
  data.p.look={...data.p.look,legs,shoes:legs,hair:4,hairColor:7,glasses:2}
  let resting
  for(const job of [null,{mode:'eat',item:'fruit',progress:.38}]){
   actor=null
   scene.draw({data,sky:s.sky,job,timeOfDay:()=>35},440,320,1,null,null,true)
   const [cx,cy]=scene.screen(data.p.inside),{img,x,y}=actor
   const u=cx-(diamond?5:0),rail=cy+(diamond?0:4)
   const visible=(i,j)=>img.pixels[((rail+j-y)*img.width+u+i-x)*4+3]>0
   for(const sign of [-1,1]){
    assert.ok(visible(sign*3,-6),'knee above rail')
    assert.ok(visible(sign*2,4),'sole hangs below rail')
    assert.ok(!visible(sign*5,2),'shoe is distinct from the chair leg')
    assert.equal(scene.hit(u+sign*2,rail+4).index,4)
   }
   assert.ok(!visible(0,-2),'shins are separate')
   const lower=img.pixels.slice((rail-6-y)*img.width*4)
   if(resting)assert.deepEqual(lower,resting,'eating keeps legs in place')
   resting=lower
  }
 }
 const {hand}=frameFor({sitting:true,face:0})
 assert.ok(hand[0]<4&&hand[1]>=-7,'wrists turn in over the knees')
})

test('touch hold moves the grabbed corner, respects cancellation and commits a turned chair on both phone orientations',t=>{
 raster(t)
 t.mock.timers.enable({apis:['setTimeout']})
 const start=iso
 t.after(()=>setProjection(start))
 const nodes={game:{classList:{toggle(){}}},housingBar:{}}
 document.getElementById=id=>nodes[id]??={}
 for(const diamond of [false,true])for(const rotated of [false,true]){
  setProjection(diamond)
  const d=homesteadStart(),sim=session(d)
  sim.order(1,1,'lodge')
  for(let i=0;i<100;i++)sim.tick(.02)
  sim.order(1,2,'hand')
  for(let i=0;i<15;i++)sim.tick(.02)
  const o=at(d.w,1,1),canvas=destination(),view=createView(canvas,sim),actions={}
  const ui=homeUI({sim,view,on:(k,f)=>actions[k]=f,button:s=>s,note:assert.fail})
  const [w,h]=[844,390]
  view.resize(w,h,.74)
  const frame=()=>{view.frame(.02,'hand',false);ui.update('hand',false)}
  frame()
  function event(x,y){
   const [u,v]=view.screen(0,0,{x,y}),a=u*w/canvas.width,b=v*h/canvas.height
   assert.ok(a>=0&&a<w&&b>=0&&b<h)
   return {pointerId:1,pointerType:'touch',clientX:rotated?h-b:a,clientY:rotated?a:b}
  }
  const point=(x,y)=>coordinates(x,y,h,rotated)
  const local=e=>{const [x,y]=point(e.clientX,e.clientY);return [x*canvas.width/w,y*canvas.height/h]}
  const control=gestures({point,move(){},hold:e=>ui.hold(view.pick(...local(e)),view.pick(...local(e),'floor')),
   slide:e=>view.hover(local(e)),drop:e=>ui.tap(view.pick(...local(e))),tap:e=>ui.tap(view.pick(...local(e)))})
  const begin=e=>{control.down(e);t.mock.timers.tick(450);frame();assert.ok(ui.moving)}
  const bed=event(-4,-6),dest=event(-3,-6)
  begin(bed);control.drag(dest);frame();control.up(dest);frame()
  assert.deepEqual(o.pieces[0],['bunk',-2,-5])
  const chair=event(-2,-3)
  begin(chair);control.up(chair);actions.turnChair();frame();actions.cancelMove();frame()
  assert.deepEqual(o.pieces[4],['chair',-2,-3,3])
  begin(chair);control.up(chair);actions.turnChair();frame();actions.setChair();frame()
  assert.deepEqual(o.pieces[4],['chair',-2,-3,0])
  assert.equal(d.p.inside.seat,undefined)
  control.down(chair);control.up(chair)
  for(let i=0;i<75;i++){sim.tick(.02);if(i%3===0)frame()}
  assert.equal(d.p.inside.seat,4)
  actions.getUp();frame()
  assert.equal(d.p.inside.seat,undefined)
 }
})

test('lodge lighting follows a valid placement without changing the saved room or throwing light through the walls',t=>{
 raster(t)
 const start=iso
 t.after(()=>setProjection(start))
 const d=homesteadStart(),sim=session(d),canvas=destination(),ctx=canvas.getContext('2d')
 sim.order(1,1,'lodge')
 for(let i=0;i<100;i++)sim.tick(.02)
 sim.order(1,2,'hand')
 for(let i=0;i<15;i++)sim.tick(.02)
 const house=at(d.w,1,1)
 const i=house.pieces.findIndex(([id])=>id==='lampstand')
 const saved=house.pieces[i].slice()
 const lights=[],draws=[]
 let depth=0,clipped=false
 canvas.getContext=()=>ctx
 ctx.save=()=>{depth++}
 ctx.restore=()=>{assert.ok(depth>0);depth--;clipped=false}
 ctx.clip=()=>{clipped=true}
 ctx.createRadialGradient=(x,y)=>{
  assert.ok(clipped)
  lights.push([x,y])
  return {addColorStop(){}}
 }
 canvas.capture=img=>draws.push(img)
 const view=createView(canvas,sim)
 view.resize(844,390,.75)
 for(const projection of [false,true]){
  setProjection(projection)
  view.frame(.05,'hand',false)
  const screen=(x,y)=>view.screen(0,0,{x,y})
  const source=screen(saved[1],saved[2])
  assert.deepEqual(lights.pop(),[source[0],source[1]-23])
  const target=screen(2,-1)
  view.relocate({index:i,grab:[0,0],rev:house.revision})
  view.hover(target)
  view.frame(.05,'hand',false)
  assert.deepEqual(lights.pop(),[target[0],target[1]-23])
  view.hover(screen(0,-3))
  view.frame(.05,'hand',false)
  assert.deepEqual(lights.pop(),[source[0],source[1]-23])
  view.relocate(null);view.hover(null)
  const m=roomGeometry(canvas.width,canvas.height,house,d.p.inside)
  const floor=()=>draws.find(img=>img.width>m.width&&img.height>m.height+48)
  const day=floor();assert.ok(day)
  draws.length=0
  assert.ok(sim.indoor('style',(house.style+1)%3,0,0,house.revision))
  view.frame(.05,'hand',true)
  assert.ok(floor()&&day!==floor())
  assert.deepEqual(house.pieces[i],saved)
  assert.equal(depth,0)
  draws.length=0
 }
})

test('an interior clears to one dark backdrop before the floor in sun, snow and at night',t=>{
 raster(t)
 const start=iso
 t.after(()=>setProjection(start))
 const d=homesteadStart(731),s=session(d)
 s.order(1,1,'lodge')
 for(let i=0;i<100;i++)s.tick(.02)
 s.order(1,2,'hand')
 for(let i=0;i<15;i++)s.tick(.02)
 assert.ok(d.p.inside)
 const canvas=destination(),c=canvas.getContext('2d'),scene=roomScene(c)
 const W=690,H=440
 const events=[]
 let clip=false
 c.save=()=>{assert.equal(clip,false)}
 c.clip=()=>{clip=true}
 c.restore=()=>{clip=false}
 c.fillRect=(x,y,w,h)=>{if(!clip)events.push([x,y,w,h,c.fillStyle])}
 canvas.capture=img=>{
  if(img.width===W&&img.height===H)assert.ok(clip,'lighting stays inside the walls')
  events.push(img)
 }
 for(const projection of [false,true]){
  setProjection(projection)
  const m=roomGeometry(W,H,at(d.w,1,1),d.p.inside)
  let sunny
  for(const [weather,night] of [['sun',false],['snow',false],['rain',true]]){
   events.length=0
   const sky={weather,snow:weather==='snow',wet:weather==='rain'}
   scene.draw({data:d,sky,timeOfDay:()=>night?165:35},W,H,0,null,null,true)
   assert.deepEqual(events[0],[0,0,W,H,'#0d101b'])
   const floor=events[1]
   assert.equal(floor.width,m.width+48)
   assert.equal(floor.height,m.height+96)
   assert.equal(floor.pixels[3],0,'floor corners are transparent')
   assert.equal(floor.pixels[4*(Math.floor(floor.height/2)*floor.width+Math.floor(floor.width/2))+3],255)
   if(weather==='sun')sunny=floor.pixels
   else assert.ok(floor.pixels.some((v,i)=>v!==sunny[i]),'window sunlight goes away')
   assert.equal(clip,false)
  }
 }
})
