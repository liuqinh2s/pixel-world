import {key,generate,cell,at,pass,solid,put,treeTypes,clamp,pathTo,groundNames,reveal,N,R,hash} from './world.js'
export const DAY=210,DUSK=121,NIGHT=152,ARCHIVE=1
export const titles={
 oak:'橡树',maple:'枫树',pine:'冷杉',birch:'白桦',rock:'岩石',grass:'草丛',reed:'芦苇',stone:'碎石',twig:'枯枝',
 berry:'浆果',bush:'浆果丛',mush:'蘑菇',flower:'雏菊',stump:'树桩',fire:'石灶',tent:'帐篷',lamp:'萤灯',bed:'菜圃',ripe:'胡萝卜',bridge:'栈桥',
 wood:'木材',fiber:'干草',fruit:'浆果',veg:'胡萝卜',meal:'烤杂蔬',herb:'花瓣',torch:'火把'
}
export const recipes={
 fire:{cost:{wood:2,fiber:1,stone:1},desc:'照明、驱散夜魇，还能烤食物。点击添柴。'},
 tent:{cost:{wood:5,fiber:4},desc:'设为重生点。黄昏以后睡到次日清晨。'},
 bed:{cost:{wood:2,fiber:2,fruit:1},desc:'只种在草甸地皮上。成熟后可反复采收。'},
 bridge:{cost:{wood:2},desc:'在岸边或栈桥旁的水面上铺一格。'},
 lamp:{cost:{wood:2,stone:3,herb:2},desc:'用花瓣引来萤火虫。小范围常亮，无需添柴。'},
 torch:{cost:{wood:1,fiber:2},desc:'随身携带 85 秒火光，适合夜间探索。'}
}
const drops={berry:['fruit',3],mush:['mush',2],flower:['herb',2],grass:['fiber',3],reed:['fiber',4],twig:['wood',2],rock:['stone',4],stone:['stone',2],ripe:['veg',3],stump:['wood',1]}
export const food={fruit:[15,0,1],veg:[24,5,0],mush:[12,0,-6],meal:[39,12,8],herb:[0,3,12]}
export const name=id=>id.startsWith('sod')?groundNames[+id.at(-1)]+'地皮':titles[id]||id
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const full=v=>clamp(v,0,100)
export const itemOrder=['meal','veg','fruit','mush','herb','wood','fiber','stone']
export const clock=s=>Math.floor((s/DAY*24+6)%24).toString().padStart(2,'0')+':'+Math.floor((s/DAY*1440)%60).toString().padStart(2,'0')
// Bound catch-up after a stalled frame. Keep collision and action steps under 20 ms.
export function advance(sim,seconds,input,paused){
 const elapsed=clamp(seconds,0,.5),steps=Math.ceil(elapsed*50)
 for(let i=0;i<steps;i++){
  if(paused?.())return elapsed*i/steps
  sim.tick(elapsed/steps,input)
 }
 return elapsed
}
export function newGame(seed){
 const w=generate(seed),p={x:0,y:0,hp:100,hunger:76,mind:92,torch:0,face:0,step:0,flip:false,walking:false}
 reveal(w,p)
 return {w,p,inv:{},time:0,started:false,dead:false,guide:0,stats:{eaten:0,fires:0,digs:0,laid:0},home:null}
}
export function saveData({w,p,inv,time,started,dead,guide,stats,home}){
 return JSON.stringify({v:ARCHIVE,seed:w.seed,nodes:w.nodes,seen:Array.from(w.seen),edits:w.edits,p,inv,time,started,dead,guide,stats,home})
}
export function loadData(str){
 const o=JSON.parse(str)
 if(o.v!==ARCHIVE||!Number.isInteger(o.seed)||!o.nodes||!o.inv||!o.stats||!o.edits||o.seen?.length!==N*N||!Number.isFinite(o.time)||!['x','y','hp','hunger','mind'].every(k=>Number.isFinite(o.p[k])))throw Error('bad archive')
 const w=generate(o.seed);w.seen.set(o.seen);w.nodes=o.nodes;w.edits=o.edits
 for(const k in w.edits)w.tiles[k]=w.edits[k]
 if(!cell(w,o.p.x,o.p.y))throw Error('off map')
 const {p,inv,time,started,dead,guide,stats,home}=o
 return {p,inv,time,started,dead,guide,stats,home,w}
}
function playable(w,x,y){
 for(let a of [-.16,.16])for(let b of [-.16,.16])if(!pass(w,x+a,y+b))return false
 return true
}
export function session(data,event=()=>{}){
 const {w,p,inv,stats}=data
 let route=[],target=null,job=null,hurt=0,grace=0,dim=0,lastSecond=-1,shades=[],reason='',lit=false
 let lights=Object.values(w.nodes).filter(o=>o.t==='fire'||o.t==='lamp')
 const fx=(type,detail={})=>event(type,detail),msg=text=>fx('note',{text}),sound=id=>fx('sound',{id})
 const timeOfDay=()=>data.time%DAY,day=()=>1+Math.floor(data.time/DAY),dark=()=>timeOfDay()>=NIGHT
 const plenty=cost=>Object.keys(cost).every(k=>(inv[k]||0)>=cost[k])
 function pay(cost){for(let k in cost)inv[k]-=cost[k]}
 function give(id,n=1){inv[id]=(inv[id]||0)+n;fx('gain',{id,n})}
 function edit(x,y,v){
  const k=key(x,y);w.tiles[k]=v;w.edits[k]=v;fx('terrain',{x,y})
 }
 function stop(){route=[];target=null;job=null;p.walking=false}
 function eat(id){
  if(!id)id=itemOrder.slice(0,4).find(k=>inv[k])
  if(!inv[id]||!food[id])return msg('先采些浆果或蘑菇')
  let [a,b,d]=food[id]
  if((!a||p.hunger>=99)&&(!b||p.hp>=99)&&(d<=0||p.mind>=99))return msg('现在还不需要')
  inv[id]--;p.hunger=full(p.hunger+a);p.hp=full(p.hp+b);p.mind=full(p.mind+d);stats.eaten++
  sound('snap');msg(name(id)+'  '+(a?'饱食 +'+a:'精神 +'+d)+(d<0?'  精神 '+d:''));fx('save')
 }
 function cook(){
  const src=['mush','veg','fruit'].find(k=>inv[k])
  if(!src)return msg('缺少蘑菇、胡萝卜或浆果')
  inv[src]--;give('meal');sound('puff');fx('save')
 }
 function fuel(o){
  if(!inv.wood)return msg('还需要 1 块木材')
  if(o.fuel>220)return msg('炉火正旺')
  inv.wood--;o.fuel+=105;sound('puff');msg('添柴成功 · 还可燃烧 '+Math.ceil(o.fuel)+' 秒');fx('save')
 }
 function lightTorch(){
  if(!plenty(recipes.torch.cost))return msg('需要 1 木材和 2 干草')
  if(p.torch>0)return msg('火把还有 '+Math.ceil(p.torch)+' 秒')
  pay(recipes.torch.cost);p.torch=85;sound('puff');fx('save');msg('已点燃火把')
 }
 function skipNight(){
  const elapsed=DAY-timeOfDay();data.time=day()*DAY+.01
  p.torch=Math.max(0,p.torch-elapsed);shades=[];dim=0
  for(let f of lights)if(f.t==='fire')f.fuel=Math.max(0,f.fuel-elapsed)
  updateGrowth()
 }
 function sleep(){
  if(timeOfDay()<DUSK)return msg('黄昏后可以睡觉')
  if(p.hunger<=20)return msg('先吃点东西，饱食要超过 20')
  skipNight();p.hunger-=20;p.hp=full(p.hp+35);p.mind=full(p.mind+55)
  sound('snap');msg('第 '+day()+' 天 · 睡了个好觉');fx('save')
 }
 function recover(o){
  const t=o.t==='ripe'?'bed':o.t;if(!recipes[t]||o!==at(w,o.x,o.y))return
  for(let [k,n] of Object.entries(recipes[t].cost))inv[k]=(inv[k]||0)+n
  delete w.nodes[key(o.x,o.y)];if(data.home===key(o.x,o.y))data.home=null
  lights=lights.filter(a=>a!==o)
  sound('earth');msg('已收回'+name(t)+'材料');fx('save')
 }
 function check(x,y,mode){
  const g=cell(w,x,y),obj=at(w,x,y)
  if(Math.abs(x)>R||Math.abs(y)>R)return '前面是深海'
  if(mode==='hand')return obj||g?'':'水太深了，造一段栈桥吧'
  if(mode==='bridge'){
   if(g)return '栈桥只能放在水上'
   if(Math.abs(x)>=R||Math.abs(y)>=R)return '前面是深海'
   if(![cell(w,x+1,y),cell(w,x-1,y),cell(w,x,y-1),cell(w,x,y+1)].some(Boolean))return '从岸边或已有栈桥接着铺'
  }else if(!g||g===8)return '请选一块陆地'
  if(obj&&!(mode==='dig'&&['bush','stump'].includes(obj.t)))return '先清理上面的'+name(obj.t)
  if(mode==='dig')return g===7&&!obj?'这里已经是裸土':''
  if(mode.startsWith('sod'))return !inv[mode]?'没有这种地皮':g!==7?'先用铲子铲出一块裸土':''
  if(mode==='bed'&&g!==1)return '菜圃需要春草甸地皮'
  if(!recipes[mode]||!plenty(recipes[mode].cost))return '材料不够'
  return ''
 }
 function order(x,y,mode='hand'){
  if(data.dead)return
  stop();data.started=true
  const fail=check(x,y,mode);if(fail)return msg(fail)
  const action=mode!=='hand'||!!at(w,x,y),steps=pathTo(w,p,x,y,action)
  if(!steps)return msg('这条路走不通')
  if(action&&solid(mode)&&Math.round(p.x)===x&&Math.round(p.y)===y){
   const free=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].find(([a,b])=>pass(w,a,b))
   if(!free)return msg('这里太窄了')
   steps.push(free)
  }
  route=steps;target={x,y,mode,action}
 }
 function start(){
  const {x,y,mode}=target,o=at(w,x,y),t=o?.t
  const fail=check(x,y,mode)
  if(fail||near(p,target)>1.57){stop();msg(fail||'需要再靠近一点');return}
  p.flip=x-y<p.x-p.y;p.face=1
  if(mode==='hand'){
   if(['fire','tent','lamp','bed'].includes(t)){stop();return fx('use',o)}
   if(t==='bush'){stop();return msg('浆果还要 '+Math.ceil(o.ready-data.time)+' 秒长好，可用铲子清理')}
  }
  const axe=treeTypes.includes(t),mining=t==='rock',build=!!recipes[mode]
  job={x,y,mode,t,tool:axe?'axe':mining||build?'hammer':mode!=='hand'||t==='stump'?'spade':null,
    length:axe||mining?.45:build?.62:.42,progress:0,count:axe||mining?3:1,hit:false}
 }
 // Only commit inventory and world changes once, on contact with the last hit.
 function strike(){
  const {x,y,t,mode}=job,k=key(x,y),g=cell(w,x,y),o=at(w,x,y)
  const fail=check(x,y,mode)
  if(fail||near(p,job)>1.57||o?.t!==t){stop();msg(fail||'目标变了');return}
  fx('burst',{x,y,t,mode});sound(treeTypes.includes(t)?job.count===2?'chop2':'chop':t==='rock'?'rock':mode==='dig'?'dig':mode==='hand'?'pluck':mode.startsWith('sod')?'earth':'hammer')
  if(job.count>1)return
  if(mode==='dig'){
   if(o){delete w.nodes[k];give('wood')}
   else {edit(x,y,7);give('sod'+g);stats.digs++}
  }else if(mode.startsWith('sod')){
   inv[mode]--;edit(x,y,+mode.at(-1));stats.laid++;if(!inv[mode])fx('resetMode')
  }else if(recipes[mode]){
   pay(recipes[mode].cost)
   if(mode==='bridge')edit(x,y,8)
   else{
    const b=put(w,x,y,mode)
    if(mode==='fire'){b.fuel=205;stats.fires++;sound('puff')}
    if(mode==='fire'||mode==='lamp')lights.push(b)
    if(mode==='bed')b.ready=data.time+95
    if(mode==='tent')data.home=k
   }
   msg('已建好'+name(mode));if(mode!=='bridge'||!plenty(recipes.bridge.cost))fx('resetMode')
  }else if(treeTypes.includes(t)){
   give('wood',4);put(w,x,y,'stump',{ready:data.time+DAY*2,tree:t})
  }else if(drops[t]){
   give(...drops[t])
   if(t==='berry')put(w,x,y,'bush',{ready:data.time+DAY*.87})
   else if(t==='ripe')put(w,x,y,'bed',{ready:data.time+95})
   else delete w.nodes[k]
  }
  fx('save')
 }
 function updateGrowth(){
  for(let o of Object.values(w.nodes))if(o.ready<=data.time){
   if(o.t==='stump'&&near(o,p)<1.1)continue
   o.t=o.t==='bed'?'ripe':o.t==='bush'?'berry':o.tree;delete o.ready
  }
 }
 function nearby(){
  let best=null,d=2.55
  const x=Math.round(p.x),y=Math.round(p.y)
  for(let i=x-2;i<=x+2;i++)for(let j=y-2;j<=y+2;j++){
   const o=at(w,i,j)
   if(o&&near(o,p)<d&&o.t!=='bush'){best=o;d=near(o,p)}
  }
  return best
 }
 function walk(dx,dy,dt,auto){
  let v=3.9*(cell(w,p.x,p.y)===4?.79:1),l=Math.hypot(dx,dy)||1
  if(dx-dy!==0)p.flip=dx-dy<0
  p.face=Math.abs(dx-dy)>Math.abs(dx+dy)*.9?1:dx+dy<0?2:0
  const f=auto?Math.min(1,dt*v/l):dt*v/l,x=p.x,y=p.y
  if(playable(w,x+dx*f,y))p.x+=dx*f
  if(playable(w,p.x,y+dy*f))p.y+=dy*f
  const d=Math.hypot(x-p.x,y-p.y)
  p.walking=d>.00001
  if(p.walking){
   let s=p.step;p.step+=d*1.65
   if(Math.floor(s/1.8)!==Math.floor(p.step/1.8))sound(Math.floor(p.step/1.8)%2?'step':'step2')
   if(Math.round(x)!==Math.round(p.x)||Math.round(y)!==Math.round(p.y))reveal(w,p)
  }else if(auto){stop();msg('前面有障碍')}
 }
 function tick(dt,input){
  if(data.dead||!data.started)return
  data.time+=dt
  if(lastSecond!==Math.floor(data.time)){
   lastSecond=Math.floor(data.time);updateGrowth()
   if(lastSecond%DAY===DUSK)msg('黄昏了，记得在入夜前生火')
   if(lastSecond%DAY===NIGHT)msg('天黑了，靠近火光或点火把')
   if(lastSecond%DAY===0&&lastSecond)msg('天亮了 · 第 '+day()+' 天')
  }
  p.walking=false
  if(input&&(input[0]||input[1])){stop();walk(...input,dt,false)}
  else if(job){
   job.progress+=dt/job.length
   if(!job.hit&&job.progress>=.62){job.hit=true;strike()}
   if(job&&job.progress>=1){
    if(--job.count>0){job.progress=0;job.hit=false}
    else stop()
   }
  }else if(route.length){
   const [a,b]=route[0],dx=a-p.x,dy=b-p.y
   if(Math.hypot(dx,dy)<.04){p.x=a;p.y=b;route.shift()}
   else walk(dx,dy,dt,true)
  }else if(target){if(target.action)start();else stop()}
  p.torch=Math.max(0,p.torch-dt);lit=p.torch>0
  for(let f of lights){
   if(f.t==='fire'&&f.fuel>0)f.fuel=Math.max(0,f.fuel-dt)
   if((f.fuel>0&&near(f,p)<3.65)||(f.t==='lamp'&&near(f,p)<2.3))lit=true
  }
  p.hunger=full(p.hunger-dt*(p.walking?.38:.286))
  p.mind=full(p.mind+dt*(lit?.49:dark()?-1.13:timeOfDay()>DUSK?-.16:.065))
  if(p.hunger===0){p.hp-=dt*1.55;reason='饥饿'}
  if(p.mind===0){p.hp-=dt*.9;reason='精神耗尽'}
  if(lit&&p.hunger>55)p.hp=full(p.hp+.27*dt)
  dim=dark()&&!lit?dim+dt:0;hurt=Math.max(0,hurt-dt);grace=Math.max(0,grace-dt)
  if(dim<1)shades=[]
  if(dim>3&&shades.length<(p.mind<42?2:1)){
   const a=hash(day(),shades.length,w.seed)*6.28
   shades.push({x:p.x+Math.cos(a)*4,y:p.y+Math.sin(a)*4})
  }
  for(let s of shades){
   const d=near(p,s)||.01,k=dt*(.84+Math.min(.8,day()*.09))/d
   s.x+=(p.x-s.x)*k;s.y+=(p.y-s.y)*k
   if(d<.65&&grace<=0){
    p.hp-=13;p.mind=full(p.mind-5);hurt=.35;grace=2.8;reason='夜魇袭击';sound('puff');msg('夜魇怕光，快生火！')
    s.x=p.x+2;s.y=p.y-2
   }
  }
  if(p.hp<=0){p.hp=0;data.dead=reason;stop();fx('save');fx('death')}
 }
 function revive(){
  const home=w.nodes[data.home],x=home?.x||0,y=home?.y||0
  let found
  for(let i=0;!found&&i<=R;i++)for(let a=x-i;a<=x+i&&!found;a++)for(let b=y-i;b<=y+i;b++)if(pass(w,a,b)){found=[a,b];break}
  if(!found)return
  p.x=found[0];p.y=found[1];p.hunger=61;p.hp=85;p.mind=76;p.torch=0
  skipNight();data.dead=false;stop();reveal(w,p);fx('save')
 }
 return {data,order,stop,tick,check,nearby,eat,cook,fuel,sleep,recover,revive,lightTorch,plenty,timeOfDay,day,dark,
  get job(){return job},get target(){return target},get shades(){return shades},get lit(){return lit},get hurt(){return hurt},
  get byFire(){return lights.some(f=>f.fuel>0&&near(f,p)<3.65)}}
}
