import {at,walkingPath} from './world.js'
import {currentHouse,beside,trim,remodel,furnishing,arrangeError,shape,facingName,seated} from './homestead.js'
import {tiles} from './lodge-art.js'
import {furnitureIcon} from './interior.js'
import {pic} from './icons.js'
import {name,DUSK,food} from './game.js'
import {supplied} from './farm.js'

const $=id=>document.getElementById(id)
export function homeUI({view,sim,dialog,button,on,close,showBox,camp,cost,note,dress,setMode}){
 const data=sim.data,p=data.p,bar=$('housingBar')
 let site=null,move=null,last='',previous
 const fixture=({x,y,i,rev})=>{
  const o=currentHouse(data)
  if(!o||o!==at(data.w,x,y)||o.revision!==rev||!o.pieces[i])return
  const [id]=o.pieces[i]
  if(!beside(data,o,id))return
  if(id==='cupboard')return showBox(o)
  if(id==='closet')return dress()
  if(id==='sink')return sim.indoor('fill')
  if(id==='range'){
   if(o.dish&&o.finish>data.time)return note(name(o.dish)+' · 还需 '+Math.ceil(o.finish-data.time)+' 秒')
   return camp.kitchen(o)
  }
  if(id==='bunk'){
   const night=sim.timeOfDay()>=DUSK
   const text=data.group?'联机时昼夜同步。在床边休息可以恢复生命和精神，其他人能继续活动。':night?'睡到明早，恢复 35 生命和 55 精神。':'小睡到黄昏，天黑后可一觉睡到清晨。'
   const price=data.group?7:sim.watch.cost(!night)
   dialog('软床','<div class="dish">'+pic('night')+'<div>'+text+'</div></div><p>消耗 '+price+' 饱食，当前 '+Math.ceil(p.hunger)+'。</p><div class="row">'+button('起身','stand')+button(data.group?'休息片刻':night?'睡到清晨':'睡到黄昏','restBed',true)+'</div>','house')
   on('stand',close)
   on('restBed',()=>{close();if(data.group)sim.indoor('rest');else if(sim.timeOfDay()>=DUSK)sim.sleep(o);else sim.nap(o)})
   return
  }
  if(id==='table')return menu(false)
  if(id==='books')return expand()
  choose(o,i)
 }
 function choose(o,i,grab=[0,0]){
  if(seated(data,o,i)){note('餐椅上有人，请先起身');return false}
  sim.stop()
  move={index:i,rev:o.revision,dir:o.pieces[i][3]??0,grab}
  view.hover(null);view.relocate(move)
  return true
 }
 // Snapshot the target at press time. A new house or someone moving the
 // object before the hold expires must never select a different item.
 function hold(a,floor){
  const o=currentHouse(data),i=a?.index
  if(move||!o||!o.pieces[i])return
  const rev=o.revision,[id,x,y]=o.pieces[i]
  const gap=([u,v])=>Math.abs(u+x-floor.x)+Math.abs(v+y-floor.y)
  const grab=shape(id).reduce((a,b)=>gap(a)<=gap(b)?a:b)
  return ()=>{
   if(o!==currentHouse(data)||rev!==o.revision||move)return false
   return choose(o,i,grab)
  }
 }
 function cancel(){
  if(!move)return false
  view.relocate(move=null);view.hover(null)
  return true
 }
 function place(x,y){
  const o=currentHouse(data)
  if(!move||!o)return
  if(move.rev!==o.revision){cancel();return note('布置已变化，请重新选择')}
  const fail=arrangeError(data,o,move.index,x,y)
  if(fail)return note(fail)
  sim.indoor('place',move.index,[x,y],move.dir,move.rev)
  cancel()
 }
 function rotate(a){
  const o=currentHouse(data),i=move?.index??a?.index
  const item=o?.pieces[i]
  if(item?.[0]!=='chair')return false
  if(seated(data,o,i)){note('餐椅上有人，请先起身');return true}
  if(move){
   move.dir=(move.dir+1)%4
   view.hover(null)
  }else sim.indoor('place',i,item.slice(1,3),(item[3]+1)%4,o.revision)
  return true
 }
 function menu(layout=true){
  const o=currentHouse(data)
  if(!o)return
  const list=o.pieces.map(([id,,,dir],i)=>({id,i,dir})).filter(a=>layout||['bunk','chair','closet','cupboard','range','sink'].includes(a.id))
  const caption=layout?'也可以长按屋内家具，拖到空位摆放。选中餐椅后可以旋转。':'轻点餐椅坐下，走动起身。长按家具可以布置。'
  const grid=list.map(({id,i,dir})=>'<button data-furniture="'+i+'"><canvas width="34" height="42"></canvas><span>'+furnishing[id]+(id==='chair'?' · '+facingName[dir]:id==='bunk'?' 2×2':id==='table'?' 3×1':'')+'</span></button>').join('')
  const colors=trim.map((s,i)=>'<button data-paint="'+i+'" aria-pressed="'+(i===o.style)+'"><i style="background:'+tiles[i][3]+'"></i>'+s+'</button>').join('')
  dialog(layout?'布置大屋':'溪木大屋 · 起居','<div class="row">'+button('起居','useMode',!layout)+button('移动家具','arrangeMode',layout)+button(o.level===1?'扩建厨房':'厨房供水','kitchenWing')+'</div><p>'+caption+'</p><div class="roomList">'+grid+'</div>'+(layout?'<div class="row finishes">屋顶和织物'+colors+'</div>':''),'house')
  on('arrangeMode',()=>menu());on('useMode',()=>menu(false));on('kitchenWing',expand)
  const rev=o.revision
  for(const b of $('content').querySelectorAll('[data-furniture]')){
   const i=Number(b.dataset.furniture),[id,x,y]=o.pieces[i]
   furnitureIcon(b.querySelector('canvas').getContext('2d'),id,tiles[o.style],o.pieces[i][3])
   b.onclick=()=>{
    if(o.revision!==rev)return menu(layout)
    close()
    if(layout)choose(o,i)
    else sim.indoor('go',x,y)
   }
  }
  for(const b of $('content').querySelectorAll('[data-paint]'))b.onclick=()=>{
   close();sim.indoor('style',+b.dataset.paint,0,0,rev)
  }
 }
 function expand(){
  const o=currentHouse(data)
  if(!o)return
  if(o.level===2){
   const range=o.pieces.find(([id])=>id==='range')
   dialog('溪木大屋 · 13 × 9','<div class="dish">'+pic('pot')+'<div>家用灶台<small>'+(supplied(data.w,o)?'已接水 · 水槽能装满水壶，做饭免柴，省时三成':'外墙旁接通水管，水槽可以装水，灶台免柴做饭。冬季断水时用木材。')+'</small></div></div><div class="row">'+button('去灶台','atRange',true)+'</div>','house')
   on('atRange',()=>{close();sim.indoor('go',range[1],range[2])})
   return
  }
  const ok=sim.plenty(remodel),rev=o.revision
  dialog('扩建厨房','<div class="dish">'+pic('lodge')+'<div>9 × 7　扩至　13 × 9<small>保留家具和储物柜，增设灶台、水槽、盆栽和落地灯。门口和户外占地不变。</small></div></div>'+cost(remodel,true)+'<p>接通外墙旁的水管，做饭免柴，省时三成。</p><div class="row">'+button('返回','cancelBuild')+button(ok?'确认扩建':'材料不足','extendRoom',ok)+'</div>','house')
  on('cancelBuild',close);$('extendRoom').disabled=!ok
  on('extendRoom',()=>{close();sim.indoor('expand',0,0,0,rev)})
 }
 function tap(a){
  if(!a)return
  if(p.inside){
   if(!move)return sim.indoor('go',a.x,a.y)
   place(a.x,a.y)
  }else if(!p.aboard){
   site={x:a.x,y:a.y};view.plot(site)
  }
 }
 function recommend(){
  const list=[]
  for(let x=-7;x<=7;x++)for(let y=-6;y<=7;y++){
   const u=Math.round(p.x)+x,v=Math.round(p.y)+y
   if(!sim.check(u,v,'lodge'))list.push({x:u,y:v,score:Math.hypot(x,(y-1)*1.3)})
  }
  const spots=list.sort((a,b)=>a.score-b.score).filter(a=>walkingPath(data.w,p,a.x,a.y+1))
  const i=spots.findIndex(a=>site?.x===a.x&&site.y===a.y)
  if(spots.length)tap(spots[(i+1)%spots.length])
  else note('附近没有合适的地块 · 清理完空地再点选')
 }
 function update(mode,off){
  const o=currentHouse(data),plot=!off&&!o&&mode==='lodge'&&!p.aboard&&!sim.target&&!sim.job
  if(previous!==p.inside?.site){
   previous=p.inside?.site;view.relocate(move=null);view.recenter()
   $('game').classList.toggle('indoors',!!o)
  }
  if(mode!=='lodge'||o||sim.target)if(site)view.plot(site=null)
  if(move&&move.rev!==o?.revision)view.relocate(move=null)
  const show=!off&&(!!o||plot)
  if(bar.hidden===show)bar.hidden=!show
  if(!show){last='';return}
  if(plot&&!site&&!last)recommend()
  const error=plot&&site?sim.check(site.x,site.y,'lodge'):''
  const snack=o&&food[mode]&&data.inv[mode]>0?mode:''
  const sitting=p.inside?.seat!=null
  const tag=plot?'plot'+error+!!site:move?'move'+move.index+'-'+move.dir:'room'+o.level+snack+sitting
  if(last===tag)return
  last=tag
  if(plot){
   bar.innerHTML='<span>'+(error||'点地选址 · 黄格是门前')+'</span>'+button('换一处','nextSite')+button('建造','buildHome',true)+button('取消','forgetSite')
   on('nextSite',recommend);on('forgetSite',()=>setMode('hand'))
   $('buildHome').disabled=!!error||!site
   on('buildHome',()=>{if(site)sim.order(site.x,site.y,'lodge')})
  }else if(move){
   const [id,x,y]=o.pieces[move.index],chair=id==='chair'
   const info=chair?'餐椅 · '+facingName[move.dir]:'点空位摆放'+furnishing[id]+(id==='bunk'?' 2×2':id==='table'?' 3×1':'')
   bar.innerHTML='<span>'+info+'</span>'+(chair?button('旋转','turnChair')+button('原位放下','setChair',true):'')+button('取消','cancelMove')
   if(chair){
    $('turnChair').title='旋转 90° · R 或右键'
    on('turnChair',()=>rotate());on('setChair',()=>place(x,y))
   }
   on('cancelMove',cancel)
  }else{
   bar.innerHTML=(sitting?button('起身','getUp',true):'')+(snack?button('吃掉'+name(snack),'eatInside',true):'')+button('起居','living')+button('布置','furnish',true)+(o.level===1?button('扩建','expandHouse'):'')+button('出门','outdoor')
   if(sitting)on('getUp',()=>sim.indoor('stand'))
   if(snack)on('eatInside',()=>sim.eat(snack))
   on('living',()=>menu(false));on('furnish',()=>menu());if($('expandHouse'))on('expandHouse',expand)
   on('outdoor',()=>sim.indoor('exit'))
  }
 }
 $('game').classList.toggle('indoors',!!p.inside)
 function label(a){
  if(a.t==='chair'){
   if(p.inside.seat===a.index)return '起身'
   return seated(data,currentHouse(data),a.index)?'已入座':'坐下 · 右键旋转'
  }
  return a.t==='exit'?'出门':furnishing[a.t]?furnishing[a.t]+' · 长按布置':''
 }
 return {fixture,update,tap,cancel,hold,rotate,label,get moving(){return !!move}}
}
