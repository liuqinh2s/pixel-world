import {openSlot,SlotChanged} from './archive.js'
import {channel,deviceKey,createRoom,codeOf,isCode} from './channel.js'
import {copyCamp,readCamp,hostParty,nick,palette,meet} from './party.js'
import {mirror,alongPath} from './mirror.js'
import {DAY,advance} from './game.js'
import {pic} from './icons.js'
import {sets} from './looks.js'
import {swatch} from './fitting.js'
import {project} from './world.js'

const $=id=>document.getElementById(id)
const pretty=code=>code.slice(0,5)+'-'+code.slice(5)
const reason={full:'这个营地已满 4 人',closed:'房间已关闭，请向房主要新房间码',large:'这份世界数据太大，已停止联机',offline:'连不上营地，请检查网络再试',invalid:'请检查房间码',unsupported:'当前网址不支持联机',rejected:'请在游戏的正式网址打开联机'}
const here=()=>performance.now()
function lastName(){try{return localStorage.getItem('pixelworld.nickname')||''}catch{return ''}}
function rememberName(name){try{localStorage.setItem('pixelworld.nickname',name)}catch{}}
async function copy(text){
 try{await navigator.clipboard.writeText(text);return true}catch{}
 const input=document.createElement('textarea')
 $('game').append(input);input.value=text;input.select()
 let done=false
 try{done=document.execCommand('copy')}catch{}
 input.remove();return done
}
function icon(canvas){
 canvas.width=26;canvas.height=22
 const c=canvas.getContext('2d')
 function draw(x,y,tone,light){
  const map=['..KKKKKK..','.KHHHHHHK.','KHHLLLLHHK','KHHLFFFLHK','KHFFFFFHHK','KHFKFFKFFK','KHFFFFFFHK','.KKFFFFKK.','..KTTTTK..','.KLTWWTLK.','KLTTWWTTLK','KTTTWWTTTK','KKKKKKKKKK']
  const inks={K:'#181b32',H:tone,L:light,T:tone,W:'#fff0b7',F:'#ffd5a2'}
  for(let j=0;j<map.length;j++)for(let i=0;i<10;i++)if(inks[map[j][i]]){c.fillStyle=inks[map[j][i]];c.fillRect(x+i,y+j,1,1)}
 }
 draw(13,2,'#32758d','#83dfcb');draw(4,6,'#ac542c','#ffbf54')
}
export function roomUI({store,current,blocked,enter,exit,handle,dialog,button,on,close,note,menu,soloSave,controls,changed}){
 const btn=$('roomBtn'),labels=$('crew'),status=$('netStatus')
 icon(btn.querySelector('canvas'))
 const archive=openSlot(store+'.coop',raw=>{readCamp(raw);return raw})
 let room=null,connecting=false,op=0,lastRoster='',lastFresh=0
 const announce=s=>{status.textContent=s;status.hidden=!s}
 const url=code=>location.origin+location.pathname+'#camp='+code
 const clearLink=()=>{if(location.hash.startsWith('#camp='))history.replaceState(null,'',location.pathname+location.search)}
 const title=()=>'好友联机'
 function opening(a,code='',info=''){
  const hasCamp=!!a.data
  const joinOnly=!!code
  const world=hasCamp?JSON.parse(JSON.parse(a.data).world):current()
  const help=hasCamp?'联机存档 · 第 '+(1+Math.floor(world.time/DAY))+' 天':'从当前世界复制一份，单人进度单独保存'
  dialog(title(),'<section class="lobby"><div class="bonfire"><canvas id="selfPic"></canvas>'+pic('campfire')+'<canvas id="palPic"></canvas><div><strong>一起扎营</strong><span>2–4 人 · 各自背包，共用营地</span></div></div>'+
   '<label class="roomField">昵称<input id="nickname" maxlength="8" autocomplete="off" placeholder="输入昵称"></label>'+
   (!joinOnly?'<div class="hostGame">'+button(hasCamp?'继续联机存档并开房':'创建好友房','host',true)+'<span>'+help+'</span></div>':'')+
   '<div class="roomField"><label for="invite">房间码</label><input id="invite" maxlength="240" autocapitalize="characters" spellcheck="false" autocomplete="off" placeholder="输入房间码或粘贴链接">'+button('加入','join',joinOnly)+'</div>'+
   '<p class="joinHint" id="joinHint" role="status"></p></section>','lobby')
  swatch($('selfPic'),world.p.look,false,1);swatch($('palPic'),sets[2].look,false,3)
  const who=$('nickname'),input=$('invite'),hint=$('joinHint')
  who.value=nick(lastName(),'')
  who.placeholder='选填，最多 8 个字'
  input.value=code?pretty(code):''
  hint.textContent=info||(joinOnly?'好友邀请你加入。加入后不会改动你的单人进度。':'房主保管联机存档。只把房间码给信任的朋友。')
  if(!joinOnly){
   $('host').disabled=a.broken
   if(a.broken)hint.textContent='联机存档暂时无法读取，已保留原文件。'
   on('host',()=>begin(true,a,nick(who.value,'房主')))
  }
  on('join',()=>{
   const code=codeOf(input.value)
   if(!isCode(code)){hint.textContent='请输入 10 位房间码，或粘贴完整邀请链接';input.focus();return}
   begin(false,a,nick(who.value,'旅人'),code)
  })
  input.onkeydown=e=>{if(e.key==='Enter')$('join').click()}
 }
 function loading(text){
  dialog(title(),'<div class="linkWait">'+pic('campfire')+'<p id="waitRoom">'+text+'</p>'+button('取消连接','cancelLink')+'</div>','linking',true)
  on('cancelLink',()=>leave())
 }
 async function begin(owner,a,name,code){
  if(room||connecting)return
  const mine=++op
  connecting=true;rememberName(name);loading(owner?'正在搭建营地…':'正在等待房主同步世界…')
  try{
   if(!await soloSave())throw Error('save')
   if(mine!==op)return
   const credentials=owner?await createRoom():{code,secret:deviceKey(name)}
   if(mine!==op)return
   const r=room={owner,code:credentials.code,name,id:owner?'host':'',peers:[],net:'joining',last:here(),prev:[],paused:false}
   if(owner){
    const data=a.data?readCamp(a.data):copyCamp(current())
    r.party=hostParty(data,name,handle,()=>{r.dirty=true})
    r.ready=true;r.peers=r.party.renderList()
    enter(r.party.sim)
    if(!await write())throw Error('save')
    if(mine!==op)return
   }
   let waitStarted=here()
   r.channel=channel({...credentials,name,owner,
    input:()=>({dir:r.dir,hold:r.hold,gather:controls().gather}),
    receive:(message,id,send)=>{
     if(mine!==op)return 0
     let reply=false
     if(owner){
      reply=r.party.receive(message,here(),r.paused)
      r.peers=r.party.renderList()
     }else{
      r.id=id;r.paused=message.paused
      if(!r.client){
       r.client=mirror(message,id,handle,cmd=>r.paused?0:send(cmd))
       r.ready=true;enter(r.client.sim);connecting=false;close()
       note('已加入营地 · 点队友名字可以会合')
      }else r.client.apply(message)
      r.peers=message.players;changed()
     }
     refresh()
     return owner?reply:r.client?.seen||0
    },
    frame:()=>r.party.frame(r.paused),
    status:s=>{
     if(room!==r)return
     r.net=s
     if(!r.ready&&here()-waitStarted>20000)return leave('offline')
     if(!r.ready&&s==='retry'&&$('waitRoom'))$('waitRoom').textContent='连接不稳定，正在重试…'
     refresh()
    },
    ended:why=>{if(room===r)leave(why)}
   })
   if(owner){connecting=false;active();refresh()}
  }catch(e){
   if(mine!==op)return
   if(room)await leave('offline')
   else{connecting=false;opening(a,code,e.message==='save'?'单人进度暂未保存，请检查浏览器存储。':reason[e.kind]||reason.offline)}
  }
 }
 async function write(){
  const r=room
  if(!r?.ready||!r.owner)return true
  const a=await archive
  if(!r.party)return false
  try{
   const raw=r.party.write()
   await a.write(raw);a.data=raw;r.dirty=false;r.saved=here();return true
  }catch(e){
   if(e instanceof SlotChanged){r.conflict=true;announce('联机存档已在另一页打开，请退出本页')}
   else note('联机保存失败，请检查浏览器存储')
   return false
  }
 }
 function active(){
  const r=room
  if(!r?.ready)return
  const head=r.owner?'我的房间':'好友的房间'
  dialog(head,'<section class="lobby"><div class="inviteLine"><div><span>房间码</span><strong id="roomCode">'+pretty(r.code)+'</strong></div>'+button('复制房间码','copyCode')+button('复制邀请链接','copyLink',true)+'</div>'+
   '<div class="seatHead"><b id="seats"></b><span id="signal"></span></div><div class="crewList" id="crewList"></div>'+
   '<p class="joinHint" id="roomTip">'+(r.owner?'保持本页在线。打开暂停菜单可暂停整个房间。':'联机进度由房主保存。同一设备用原昵称可找回角色。')+'</p>'+
   '<div class="row">'+button(r.owner?'保存并关闭房间':'离开房间','leaveRoom')+button('回到游戏','returnRoom',true)+'</div></section>','room')
  lastRoster='';refresh()
  for(const id of ['copyCode','copyLink'])on(id,async()=>{
   const text=id==='copyCode'?r.code:url(r.code)
   const tip=$('roomTip')
   if(await copy(text))tip.textContent=id==='copyCode'?'房间码已复制':'链接已复制，发给好友即可加入'
   else{const field=document.createElement('input');field.readOnly=true;field.value=text;tip.replaceChildren(field);field.select()}
  })
  on('returnRoom',close);on('leaveRoom',()=>leave())
 }
 function refresh(){
  const r=room
  if(!r?.ready)return
  btn.classList.add('linked')
  const count=r.peers.length
  const title='好友联机 · '+count+' / 4 人'
  if(btn.title!==title){btn.title=title;btn.setAttribute('aria-label',title);btn.querySelector('b').textContent=count}
  const label=r.conflict?'另一页已有新进度':r.net==='retry'?'网络波动 · 正在重连':r.paused&&!r.owner?'房主暂停了游戏':''
  if(status.textContent!==label)announce(label)
  if(menu()!=='room'||!$('seats'))return
  $('seats').textContent='营地成员　'+count+' / 4'
  $('signal').textContent=r.net==='retry'?'重连中':r.paused?'已暂停':'在线'
  const stamp=JSON.stringify(r.peers.map(({id,name,p})=>[id,name,p.look,Math.ceil(p.hp)]))
  if(lastRoster===stamp)return
  lastRoster=stamp
  const list=$('crewList')
  list.replaceChildren()
  for(let i=0;i<4;i++){
   const a=r.peers.find(m=>m.n===i)
   const row=document.createElement('div')
   row.className='seat'
   if(a){
    const self=a.id===r.id
    row.style.setProperty('--tint',palette[i])
    row.innerHTML='<canvas></canvas><strong></strong><span>'+(self?'我':i===0?'房主':'队友')+'</span><small>'+(a.p.spirit?'等待救援':'生命 '+Math.ceil(a.p.hp))+'</small>'
    row.querySelector('strong').textContent=nick(a.name)
    swatch(row.querySelector('canvas'),a.p.look,true)
   }else{row.classList.add('vacant');row.textContent='空位'}
   list.append(row)
  }
 }
 async function leave(error=''){
  const r=room
  connecting=false
  if(r?.owner&&r.ready&&!r.conflict){
   if(!await write()&&!error&&!r.conflict){active();$('roomTip').textContent='进度暂未保存。请检查浏览器存储再离开。';return}
  }
  ++op;r?.channel?.stop();room=null
  clearLink();labels.replaceChildren();lastRoster='';announce('')
  btn.classList.remove('linked');btn.title='好友联机';btn.setAttribute('aria-label',btn.title)
  if(r?.ready)exit()
  close()
  if(error)note(reason[error]||reason.offline)
  else if(r?.ready)note('已回到单人世界')
 }
 async function open(code=''){
  if(connecting||blocked())return
  if(room){active();return}
  if(current().dead)return
  opening(await archive,code)
 }
 // Cache the occupied bands in game coordinates. Off-screen friends can
 // share a corner with recovery, so a fixed 66px clamp isn't sufficient.
 const hud=$('hud'),bands=[...$('top').children,$('alarm'),$('guide'),$('active')]
 let occupied=[],west=0,east=0
 if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(()=>{
   west=hud.offsetLeft
   east=$('game').offsetWidth-west-hud.offsetWidth
   occupied=[]
   for(const el of bands){
    if(!el.offsetHeight)continue
    const inHud=hud.contains(el)
    if(!inHud&&el.offsetTop>=$('game').offsetHeight/2)continue
    const left=el.offsetLeft+(inHud?west:0)
    occupied.push({left,right:left+el.offsetWidth,bottom:el.offsetTop+el.offsetHeight+(inHud?hud.offsetTop:0)})
   }
  })
  for(const el of [hud,...bands])observer.observe(el)
 }
 function moveTag(peer,r,index,size,screen){
  const key='tag'+index
  let el=$(key)
  if(!el){
   el=document.createElement('button');el.id=key;el.className='compassTag'
   labels.append(el)
  }
  const {p,n}=peer,[w,h]=size
  const [sx,y,scale]=screen(p.x,p.y,p.inside),x=sx+(peer.shift||0)*scale
  const u=Math.max(west+71+(w>h?44:0),Math.min(w-east-71,x))
  let top=66
  for(const b of occupied)if(u+71>b.left&&u-71<b.right)top=Math.max(top,b.bottom+18)
  let v=Math.min(h-73,Math.max(top,y-36*scale))
  for(let j=0;j<index;j++){
   const other=$('tag'+j)
   if(Math.abs(u-parseFloat(other.style.left))<98&&Math.abs(v-parseFloat(other.style.top))<25)v+=v>h-105?-27:27
  }
  const far=x<0||x>w||y<24||y>h
  let distance='',arrow=''
  if(far){
   const a=current().p,dx=p.x-a.x,dy=p.y-a.y,[i,j]=project(dx,dy)
   arrow=['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(j,i)*4/Math.PI)+8)%8]
   distance=' '+Math.ceil(Math.hypot(dx,dy))+'格'
  }
  const label=arrow+nick(peer.name)+(p.inside&&!current().p.inside?' · 屋内':'')+distance
  if(el.textContent!==label)el.textContent=label
  el.style.cssText='left:'+Math.round(u)+'px;top:'+Math.round(v)+'px;--tint:'+palette[n]+';--life:'+Math.max(0,p.hp)+'%'
  el.title='前往 '+nick(peer.name)
  el.onclick=()=>{
   if(menu()||current().dead||r.paused)return
   const s=r.party?.sim||r.client?.sim
   if(current().p.aboard)return note('请先靠岸再会合')
   note(meet(s,p)?'去找'+nick(peer.name):'队友身边没有能走到的空地')
  }
 }
 function draw(size,screen){
  const r=room
  if(!r?.ready)return
  let i=0
  for(const a of current().friends||[])if(!current().p.inside||current().p.inside.site===a.p.inside?.site)moveTag(a,r,i++,size,screen)
  while(labels.children.length>i)labels.lastChild.remove()
 }
 function update(){
  const r=room
  if(!r?.ready)return
  const now=here(),dt=Math.max(0,Math.min(.5,(now-r.last)/1000));r.last=now
  const {dir,hold,gather,mode}=controls(),d=current()
  if(r.owner){
   r.paused=!!(r.conflict||menu()==='pause'||menu()==='room'&&r.party.roster.size===1)
   d.p.hand=mode
   if(!r.paused){
    advance({tick:(step,input)=>r.party.tick(step,input,now)},dt,dir)
    if(gather&&d.loot.length)r.party.sim.gatherNearby()
   }
   r.peers=r.party.renderList()
   if(now-(r.saved||0)>(r.dirty?1250:7000)&&!r.conflict)write()
  }else{
   if(!r.dir&&dir&&!r.paused)r.channel?.send(['step',...dir])
   if(r.hold!==hold||!!r.dir!==!!dir)r.channel?.kick()
   r.dir=dir;r.hold=hold
   if(!r.paused&&r.net!=='retry')r.client.smooth(dt,dir)
  }
  r.channel?.pump()
  const prev=d.friends||[]
  d.friends=r.peers.filter(a=>a.id!==r.id).map(a=>{
   const old=prev.find(o=>o.id===a.id)?.p
   if(!old||r.owner||r.paused||Math.hypot(old.x-a.p.x,old.y-a.p.y)>3)return a
   const k=1-Math.exp(-dt*17),p={...a.p},goal=alongPath(d.w,a.p,a.leg,r.client.age)
   if(p.inside&&p.inside.serial===old.inside?.serial&&p.inside.seat==null&&old.inside.seat==null){
    p.inside={...p.inside}
    for(const key of ['x','y'])p.inside[key]=old.inside[key]+(a.p.inside[key]-old.inside[key])*k
   }
   if(!p.inside&&!old.inside)for(const key of ['x','y','step'])p[key]=old[key]+(goal[key]-old[key])*k
   return {...a,p}
  })
  for(const a of d.friends){
   const u=a.p.inside||a.p,v=d.p.inside||d.p,dx=u.x-v.x,dy=u.y-v.y
   if(u.seat==null&&Math.hypot(dx,dy)<.76)a.shift=Math.round((a.n%2?17:-17)*Math.max(0,1-Math.hypot(dx,dy)/.76))
   else a.shift=0
  }
  if(now-lastFresh>350){lastFresh=now;refresh()}
 }
 btn.onclick=()=>open()
 let hidden
 document.addEventListener('visibilitychange',()=>{
  clearInterval(hidden)
  if(document.hidden&&room?.owner)hidden=setInterval(update,160)
  if(room)room.last=here()
 })
 window.addEventListener('pagehide',e=>{if(!e.persisted&&room?.owner)room.channel?.stop()})
 return {open,write,leave,draw,update,
  get active(){return !!room?.ready},get owner(){return !!room?.owner},get joining(){return connecting},
  send:(...args)=>{if(room?.client&&!room.paused)room.channel?.send(args)},
  invite(){
   if(!location.hash.startsWith('#camp=')||room)return
   const code=codeOf(location.hash)
   if(isCode(code))open(code)
  }}
}
