import {paint,surface} from './pixels.js'
import {DUSK,DAY,NIGHT} from './game.js'
import {iso,clamp} from './world.js'
import {woodwork} from './joinery.js'
import {limits,arrangeError,currentHouse,pieceAt,shape,facing} from './homestead.js'
import {tiles,timber} from './lodge-art.js'
import {cabin} from './cabin-art.js'
import {fixture} from './fixtures.js'
import {shadow} from './terrain.js'
import {hero} from './actors.js'

const {dark:ink,milk:cream}=timber
const backdrop='#0d101b'
const model=(id,R,dir=0,skew=iso)=>['bunk','table','chair'].includes(id)?woodwork(id,R,dir,skew):null
export function furnitureIcon(c,id,R,dir){
 const t=model(id,R,dir,false)
 c.imageSmoothingEnabled=false
 if(!t){const a=fixture(id,R);c.drawImage(a.img,17-a.cx,39-a.cy);return}
 const scale=id==='table'?.36:id==='bunk'?.46:1
 for(const img of [t.img,t.front])if(img)c.drawImage(img,Math.round(17-t.cx*scale),Math.round(22-(t.cy-(id==='chair'?12:7))*scale),Math.round(img.width*scale),Math.round(img.height*scale))
}
// One coordinate system for the floor, sprites and hit tests. The world
// canvas already supplies zoom. A larger room adds tiles at the same scale.
function floorMap(s,v,h,cx,cy){
 return (x,y)=>[cx+Math.round((iso?x-y-h*.5:x)*s),cy+Math.round((iso?x+y+h*.5:y+h*.5)*v)]
}
export function roomGeometry(W,H,o,pos){
 const [l,h]=limits(o),s=iso?24:32,v=iso?12:32
 const width=(iso?2*l+h+2:2*l+1)*s,height=(iso?2*l+h+2:h+1)*v
 // Keep small rooms centered. In a close-up the camera can follow the
 // player to the edges, leaving space for the rear wall and the doorstep.
 const place=(viewport,span,player,before,after)=>{
  const center=(viewport+before-after)*.5
  const travel=Math.max(0,(span+before+after-viewport)*.5)
  // Don't pull the room sideways on zoom while the player is near center.
  const zone=Math.max(0,Math.min(viewport*.18,(viewport-before-after)*.5))
  const follow=player-clamp(player,-zone,zone)
  return Math.round(center-clamp(follow,-travel,travel))
 }
 const [px,py]=floorMap(s,v,h,0,0)(pos.x,pos.y)
 const cx=place(W,width,px,28,18),cy=place(H,height,py,59,27)
 const map=floorMap(s,v,h,cx,cy)
 const pick=(x,y)=>{
  const a=(x-cx)/s,b=(y-cy)/v
  return [Math.round(iso?(a+b)/2:a),Math.round(iso?(b-a-h)/2:b-h/2)]
 }
 return {map,pick,l,h,s,v,cx,cy,width,height}
}
function tile(g,map,x,y,r,col,edge){
 g.poly([...map(x-r,y-r),...map(x+r,y-r),...map(x+r,y+r),...map(x-r,y+r)],col,edge)
}
function castShadow(g,a){
 const {sx:x,sy:y,id}=a
 if(a.actor){shadow(g,x,y,'hero');return}
 const [w,h,dx]=({bunk:[30,28,5],table:[41,12,5],chair:[10,10,5],fern:[10,5,9],bouquet:[9,4,6],lampstand:[6,4,10]})[id]||[12,4,9]
 const pt=(i,j)=>iso?[x+Math.round(.75*(i-j)),y+Math.round(.375*(i+j))]:[x+i,y+j]
 const silhouette=(u,v,off,color)=>{
  const [x1,y1]=pt(-u,-v),[x2,y2]=pt(u,-v),[x3,y3]=pt(u,v),[x4,y4]=pt(-u,v)
  if(iso)g.poly([x1,y1,x2+off,y2,x3+off,y3+2,x4,y4],color)
  else g.poly([x1,y1,x2,y2,x2+off,y2+4,x3+off,y3+3,x3,y3+5,x4,y4+1],color)
 }
 silhouette(w,h,dx,'#47233946')
 if(['fern','bouquet','lampstand'].includes(id)){
  g.ellipse(x+dx,y+3,w,4,'#43233b31')
  g.ellipse(x,y+1,w,3,'#38203562')
 }else silhouette(w-1,h-1,1,'#391b3543')
}
// Both the holes in the dusk veil and the additive light have to stop at
// the same wall. Clip in screen pixels after applying the current camera.
function containLight(ctx,m){
 const {l,h,map}=m
 const a=map(-l-.5,-h-.5),b=map(l+.5,-h-.5)
 const d=map(-l-.5,.5),e=map(l+.5,.5)
 ctx.save();ctx.beginPath()
 ctx.moveTo(a[0],a[1]-57);ctx.lineTo(b[0],b[1]-57)
 ctx.lineTo(...b);ctx.lineTo(...e);ctx.lineTo(...d)
 if(iso)ctx.lineTo(d[0],d[1]-57)
 ctx.closePath();ctx.clip()
}
// Tint the whole scene together, then open pools of warm light in the
// twilight veil. Their centres come from the current furniture positions.
function ambience(c,veil,W,H,sim,m,entities,t,reduced,ghost){
 const sky=sim.sky,tm=sim.timeOfDay(),dusk=clamp((tm-DUSK+10)/24,0,1)
 const dawn=clamp((DAY-tm)/9,0,1)
 const night=clamp((tm-NIGHT+15)/15,0,1)*dawn,red=dusk*(1-night)*dawn
 const lights=[]
 for(const piece of entities){
  const a=ghost&&piece.index===ghost.index?ghost:piece
  if(a.id==='lampstand'||a.id==='range'){
   const lamp=a.id==='lampstand',r=lamp?88:62
   lights.push([a.sx,a.sy-(lamp?23:8),r+(lamp||reduced?0:Math.round(Math.sin(t*11)*2)),lamp?1:.78])
  }
 }
 const dim=sky.weather==='sun'?0:sky.wet?.16:.08
 containLight(c,m)
 if(dusk||dim){
  if(veil.canvas.width!==W||veil.canvas.height!==H){veil.canvas.width=W;veil.canvas.height=H;veil.imageSmoothingEnabled=false}
  veil.globalCompositeOperation='copy'
  veil.fillStyle='rgba(33,36,89,'+Math.max(night*.53,dim)+')';veil.fillRect(0,0,W,H)
  veil.globalCompositeOperation='source-over'
  if(red){veil.fillStyle='rgba(184,62,38,'+red*.22+')';veil.fillRect(0,0,W,H)}
  veil.globalCompositeOperation='destination-out'
  for(const [x,y,r] of lights){
   const hole=veil.createRadialGradient(x,y,0,x,y,r*1.24)
   hole.addColorStop(0,'#000');hole.addColorStop(.44,'#000c');hole.addColorStop(1,'#0000')
   veil.fillStyle=hole;veil.fillRect(x-r*2,y-r*2,4*r,4*r)
  }
  if(night>.05)for(const a of entities)if(a.actor||a.sitter){
   const x=a.sx,y=a.sy-16,edge=veil.createRadialGradient(x,y,4,x,y,29)
   edge.addColorStop(0,'#0009');edge.addColorStop(1,'#0000')
   veil.fillStyle=edge;veil.fillRect(x-30,y-30,60,60)
  }
  veil.globalCompositeOperation='source-over'
  c.drawImage(veil.canvas,0,0)
 }
 c.globalCompositeOperation='screen'
 for(const [x,y,r,strength] of lights){
  const radius=Math.round(r*(.33+night*.67+red*.29))
  const halo=c.createRadialGradient(x,y,0,x,y,radius)
  halo.addColorStop(0,'#ffcc59aa');halo.addColorStop(.33,'#ff881f64');halo.addColorStop(1,'#e7630800')
  c.globalAlpha=strength*(.18+red*.46+night*.82)
  c.fillStyle=halo;c.fillRect(x-radius,y-radius,radius*2,radius*2)
 }
 c.restore()
}
// Paint once in room space. Moving the camera or changing canvas resolution
// only changes which part of the finished floor and walls is visible.
function roomLayer(o,m,sky,night){
 const x=m.width/2+24,y=m.height/2+64
 const layer=surface(m.width+48,m.height+96)
 cabin(paint(layer),o,{...m,map:floorMap(m.s,m.v,m.h,x,y)},sky,night)
 return {img:layer.canvas,x,y}
}
// A side sitter's toes reach 18px from the chair centre. Set the whole
// chair back in its cell if it faces straight into a wooden post.
function chairInset(x,dir,l){
 if(iso||dir==null)return 0
 const dx=facing[dir][0]
 return x===dx*l?-6*dx:0
}
function actorX(m,x,shift=0){
 if(iso)return x+shift
 // The post extends two pixels onto the floor and a headlamp reaches 14.
 const limit=m.width/2-17
 // Turn a guest's separation offset inwards over the last tile instead
 // of letting it push them through the wall or snap to the other side.
 if(shift){
  const room=limit-Math.sign(shift)*(x-m.cx)
  shift=Math.round(shift*clamp(2*room/m.s-1,-1,1))
 }
 return clamp(x+shift,m.cx-limit,m.cx+limit)
}
// The side profile bends five pixels forward of the hips. Put that bend
// at the ten-pixel lip and follow the cushion's slope in diamond view.
function seatOffset(dir){
 if(dir==null)return [0,0]
 const [dx,dy]=facing[dir]
 if(dx)return [5*dx,-5+(iso?2*dx:0)]
 // The front edge of the cushion is at y=-2, the lower rail at y=4.
 if(dy>0)return iso?[-5,-3]:[0,1]
 return [iso?-1:0,-4]
}
function onSitter({sitter,dir},u,v){
 const x=u-sitter.x,y=v-sitter.y
 if(Math.abs(x)<=10&&y>=-31&&y<=4)return true
 if(dir===0&&sitter.bent&&Math.abs(x)<=6&&y>4&&y<=7)return true
 // The toes can extend into the next tile. Tapping them still means stand up.
 const forward=x*facing[dir][0]
 return sitter.bent&&forward>10&&forward<=13&&y>=-8&&y<=2
}
export function roomScene(c){
 const veil=surface(2,2)
 let cache,m,entities=[],room,poses=new Map()
 // Occupancy changes immediately on the host. Ease the single step between
 // the walkable neighbour and the seat in room space, even during zoom.
 function seating(people,o,time,reduced){
  const [l]=limits(o)
  const next=new Map()
  for(const a of people){
   const r=a.p.inside,old=poses.get(a.id)
   let start=old?.start
   if(reduced||r.serial!==old?.serial)start=null
   else if(r.seat!==old.seat)start=Math.hypot(old.x-r.x,old.y-r.y)<1.9?{x:old.x,y:old.y,ox:old.ox,oy:old.oy,time}:null
   const t=start?Math.min(1,(time-start.time)/.18):1
   const k=(1-t)**2
   const x=r.x+((start?.x??r.x)-r.x)*k,y=r.y+((start?.y??r.y)-r.y)*k
   const dir=o.pieces[r.seat]?.[3],[offset,v]=seatOffset(dir)
   const u=offset+chairInset(r.x,dir,l)
   const ox=Math.round(u+((start?.ox??u)-u)*k),oy=Math.round(v+((start?.oy??v)-v)*k)
   const pose={x,y,ox,oy,seat:r.seat,serial:r.serial,start:t<1?start:null,lift:Math.round(Math.sin(Math.PI*t)*4),bent:t>.48}
   next.set(a.id,pose)
  }
  poses=next
 }
 function hit(u,v,tilesOnly=false){
  if(!m)return
  const [x,y]=m.pick(u,v)
  if(!tilesOnly){
   for(let i=entities.length-1;i>=0;i--){
    const a=entities[i]
    if(!a.id)continue
    const dx=u-a.sx,dy=v-a.sy
    const visible=a.sprite.hit(dx,dy)
    if(visible||a.sitter&&onSitter(a,u,v))return {x:a.x,y:a.y,t:a.id,index:a.index}
   }
   const index=pieceAt(room,x,y)
   if(index>=0){
    const [t,a,b]=room.pieces[index]
    return {x:a,y:b,t,index}
   }
   if(!x&&y>=0&&y<=1)return {x:0,y:0,t:'exit'}
  }
  const [a,b]=tilesOnly?.grab||[0,0]
  return {x:x-a,y:y-b}
 }
 function piece(map,R,id,x,y,index,dir,clock,dish){
  const [sx,sy]=id==='bunk'?map(x-.5,y-.5):map(x,y)
  const inset=id==='chair'?chairInset(x,dir,m.l):0
  return {id,x,y,sx:sx+inset,sy,index,dir,sprite:model(id,R,dir)??fixture(id,R,clock,dish,iso)}
 }
 function drawPiece(g,a,now,reduced){
  const {sx:x,sy:y,sprite:t,sitter}=a
  c.drawImage(t.img,x-t.cx,y-t.cy)
  if(sitter){
   const dir=a.dir,[dx,dy]=facing[dir],f=sitter.p
   const face=dx?1:dy<0?2:0,flip=dx<0||iso&&dy>0
   if(dx&&sitter.bent)g.ellipse(sitter.x-dx,sitter.y-3,5,1,'#40173366')
   if(dir===0&&sitter.bent)g.ellipse(sitter.x,sitter.y-5,8,2,'#40173366')
   hero(g,sitter.x,sitter.y,{...f,walking:false,umbrella:false,face,flip},now,sitter.job,null,0,false,Infinity,{reduce:reduced,sitting:sitter.bent})
  }
  if(t.front)c.drawImage(t.front,x-t.cx,y-t.cy)
 }
 function draw(sim,W,H,time,move,pointer,reduced){
  const d=sim.data,p=d.p,o=currentHouse(d),r=p.inside
  if(!o)return
  const people=[{id:'local',p,job:sim.job},...(d.friends||[]).filter(a=>a.p.inside?.site===r.site)]
  seating(people,o,time,reduced)
  m=roomGeometry(W,H,o,poses.get('local'))
  const {map,cx,cy}=m,g=paint(c),night=sim.timeOfDay()>=DUSK
  const token=[iso,o.level,o.style,sim.sky.weather,night].join()
  if(cache?.token!==token)cache={token,...roomLayer(o,m,sim.sky,night)}
  g.box(0,0,W,H,backdrop)
  c.drawImage(cache.img,cx-cache.x,cy-cache.y)
  const dish=o.dish?o.finish<=d.time?2:1:0,clock=reduced?0:time
  room=o
  const R=tiles[o.style],selected=move?.index,held=o.pieces[selected]
  entities=o.pieces.map(([id,x,y,dir],i)=>piece(map,R,id,x,y,i,i===selected?move.dir:dir,clock,dish))
  for(const a of people){
   const pos=poses.get(a.id)
   const chair=entities[pos.seat]
   const [sx,sy]=map(pos.x,pos.y)
   if(chair?.id==='chair'){
    chair.sitter={...a,x:sx+pos.ox,y:sy+pos.oy-pos.lift,bent:pos.bent}
    continue
   }
   entities.push({actor:a,sx:actorX(m,sx+pos.ox,a.shift),sy:sy+pos.oy,lift:pos.lift})
  }
  entities.sort((a,b)=>a.sy-b.sy||a.sx-b.sx)
  const focus=pointer?hit(...pointer,held?move:false):null
  const highlight=(id,x,y,fill,stroke)=>{
   for(const [a,b] of shape(id))tile(g,map,x+a,y+b,.47,fill,stroke)
  }
  let ghost,invalid=false
  if(held){
   const [id,x,y]=held
   for(let j=-m.h;j<=0;j++)for(let i=-m.l;i<=m.l;i++){
    if(pieceAt(o,i,j)>=0||!i&&j>=-1)continue
    tile(g,map,i,j,.45,'#faffea1c','#fffbc164')
   }
   highlight(id,x,y,'#ffda623b','#ffdf77')
   if(focus&&(focus.x!==x||focus.y!==y)){
    const fail=arrangeError(d,o,selected,focus.x,focus.y)
    invalid=!!fail
    highlight(id,focus.x,focus.y,fail?'#f835547f':'#67e7a497',fail?'#ff9683':cream)
    if(!fail)ghost=piece(map,R,id,focus.x,focus.y,selected,move.dir,clock,dish)
   }
  }else if(sim.indoorGoal||focus){
   const a=sim.indoorGoal||focus,b=o.pieces[pieceAt(o,a.x,a.y)]
   if(b)highlight(...b.slice(0,3),'#ffe27842','#ffe798')
   else if(Math.abs(a.x)<=m.l&&a.y<=0&&a.y>=-m.h)tile(g,map,a.x,a.y,.45,'#ffe27842','#ffe798')
  }
  for(const a of entities)castShadow(g,ghost&&a.index===selected?ghost:a)
  for(const a of entities){
   const x=a.sx,y=a.sy
   if(a.actor){
    hero(g,x,y-a.lift,{...a.actor.p,umbrella:false},time,a.actor.job,null,0,false,Infinity,{reduce:reduced})
    continue
   }
   if(ghost&&a.index===selected)c.globalAlpha=.35
   drawPiece(g,a,time,reduced)
   c.globalAlpha=1
  }
  ambience(c,veil,W,H,sim,m,entities,time,reduced,ghost)
  if(ghost){
   c.globalAlpha=.84;drawPiece(g,ghost,time,reduced);c.globalAlpha=1
  }
  // Four corner ticks on each occupied cell stay visible over bulky pieces.
  if(held){
   const [id,ox,oy]=held,x=focus?.x??ox,y=focus?.y??oy
   const edge=invalid?'#ff5b64':ghost?'#7affba':'#ffe481'
   for(const [i,j] of shape(id))for(const u of [-1,1])for(const v of [-1,1]){
    const pt=(a,b)=>map(x+i+a*u,y+j+b*v)
    for(const [a,b] of [[.31,.46],[.46,.31]]){
     const start=pt(.46,.46),end=pt(a,b)
     g.line(...start,...end,'#391e32',2)
     g.line(...start,...end,edge)
    }
   }
  }
  if(held?.[0]==='chair'){
   const [x,y]=ghost?[ghost.x,ghost.y]:held.slice(1),[i,j]=facing[move.dir]
   const pt=(u,v)=>map(x+i*u-j*v,y+j*u+i*v)
   g.poly([...pt(.42,-.14),...pt(.67,0),...pt(.42,.14)],'#ffec80',ink)
  }
 }
 return {hit,draw,screen:pos=>m?m.map(pos.x,pos.y):[0,0]}
}
