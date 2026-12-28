import {plantTips} from './ecology.js'
import {pic} from './icons.js'
import {food,name} from './game.js'
import {ingredients,dishes,matchDish,seedNames,crops,treeSeeds,seasonNames,weatherNames,climate,PERIOD,DAYS_PER_SEASON} from './seasons.js'

const $=id=>document.getElementById(id)
const stats=id=>food[id].map((n,i)=>n?['饱食','生命','精神'][i]+(n>0?'+':'')+n:'').filter(Boolean).join('　')
const benefit=k=>stats(k)+(dishes[k]?.warm?'　御寒 '+dishes[k].warm+' 秒':dishes[k]?.cool?'　消暑 '+dishes[k].cool+' 秒':'')
const counts=arr=>arr.reduce((sum,k)=>{sum[k]=(sum[k]||0)+1;return sum},{})
const portions=cost=>Object.entries(cost).flatMap(([k,n])=>Array(n).fill(k))
export function campUI({dialog,close,choice,button,cost,on,build,setMode,bag,sim,view}){
 const {inv,p}=sim.data
 function fields(o){
  if(o.crop){
   const crop=crops[o.crop],left=Math.ceil((1-o.growth)*crop.time/sim.eco.cropsAt(o,sim.sky))
   const moist=sim.eco.survey(o.x,o.y,sim.sky).moist>=60||o.moist>15
   dialog(crop.name,'<div class="dish">'+pic(o.crop)+'<div>生长 '+Math.floor(o.growth*100)+'%　约 '+left+' 秒成熟<small>'+
    (sim.sky.wet?'雨水滋养':moist?'土壤湿润':'土壤偏干，浇水可加快生长')+'</small></div></div><p>'+(o.pollinated?'蜜蜂已授粉，多收 1 份。':'三格内种雏菊，晴天招蜂授粉。')+'成熟后收获 '+(crop.yield+(o.pollinated?1:0))+' 份，留种 2 份。点岸边的水装满水壶。</p><div class="row">'+
    (!moist&&p.water?button('浇水　'+p.water+'/3','water',true):button(moist?'继续照料':'去打水','back',true))+'</div>','building')
   if($('water'))on('water',()=>{sim.water(o);close()});else on('back',close)
   return
  }
  let html='<p>当季作物长得快。点种子播种，成熟后点菜圃采收。</p>'
  const ids=Object.keys(crops).sort((a,b)=>(inv[crops[b].seed]||0)-(inv[crops[a].seed]||0))
  for(const k of ids){
   let c=crops[k],n=inv[c.seed]||0
   html+=choice(k,c.name+'　× '+n,(n?'播种':'种子来源 · '+c.source)+'　适宜'+c.likes.map(i=>seasonNames[i]).join('、')+'季','',!n)
  }
  dialog('菜圃 · 选种','<div class="choices">'+html+button('收回菜圃','recover')+'</div>','building')
  for(const el of $('content').querySelectorAll('[data-item]'))el.onclick=()=>{
   const id=el.dataset.item
   if(!inv[crops[id].seed]){el.querySelector('small').textContent='去'+crops[id].source+'，带回一份种子';return}
   sim.plant(o,id);close()
  }
  on('recover',()=>{sim.recover(o);close()})
 }
 function kitchen(o,slots=[]){
  if(o.dish){
   const id=o.dish,done=sim.data.time>=o.finish
   dialog(done?'开锅':'炖煮中','<div class="dish">'+pic(id)+'<div>'+name(id)+'<small>'+benefit(id)+'</small></div></div>'+
    '<div class="row">'+(done?button('取出料理','serve',true):button('还需 '+Math.ceil(o.finish-sim.data.time)+' 秒 · 继续游戏','back',true))+'</div>','building')
   if(done)on('serve',()=>{sim.serve(o);close()});else on('back',close)
   return
  }
  const out=matchDish(slots),used=counts(slots)
  const free=k=>(inv[k]||0)-(used[k]||0)
  const available=ingredients.filter(k=>inv[k]>0)
  const html='<div class="row potRow">'+pic(out||'pot')+
   Array.from({length:4},(_,i)=>'<button class="slot" aria-label="'+(slots[i]?'取回'+name(slots[i]):'空格')+'" data-slot="'+i+'" '+(!slots[i]?'disabled':'')+'>'+(slots[i]?pic(slots[i]):'＋')+'</button>').join('')+'</div>'+
   '<p>'+(out?name(out)+'　'+benefit(out):'放入四份食材，点锅里的食材可取回。')+'</p>'+
   '<div class="row cookActions">'+button('翻菜谱','book')+button(out?(inv.wood?'生火 · 木材 ×1':'缺少木材'):'还差 '+(4-slots.length)+' 份','brew',!!out&&!!inv.wood)+'</div>'+
   (available.length?'<div class="pantry">'+available.map(k=>'<button data-add="'+k+'" '+(!free(k)||out?'disabled':'')+'>'+pic(k)+'<span>'+name(k)+' ×'+free(k)+'</span></button>').join('')+'</div>':'<p>去湖边钓鱼，或采些浆果、蘑菇和蔬菜。</p>')+
   '<div class="row">'+button('收回烹饪锅','recover')+'</div>'
  dialog('烹饪锅',html,'pot')
  for(const b of $('content').querySelectorAll('[data-add]'))b.onclick=()=>kitchen(o,[...slots,b.dataset.add])
  for(const b of $('content').querySelectorAll('[data-slot]'))b.onclick=()=>kitchen(o,slots.filter((_,i)=>i!==+b.dataset.slot))
  on('book',()=>book(o,slots));$('brew').disabled=!out||!inv.wood
  on('brew',()=>{sim.brew(o,slots);close()});on('recover',()=>{sim.recover(o);close()})
 }
 function book(o,slots=[]){
  let items=Object.keys(dishes).filter(k=>dishes[k].cost)
  const can=k=>sim.plenty(dishes[k].cost)
  items.sort((a,b)=>Number(can(b))-Number(can(a)))
  let html=items.map(k=>choice(k,name(k)+' · '+dishes[k].time+' 秒',benefit(k),cost(dishes[k].cost),!can(k))).join('')
  dialog('菜谱','<div class="row">'+button(o?'回到锅边':'返回背包','back')+'</div><p>'+(o?'点备齐的菜谱，一次放入四份。':'在烹饪锅放入四份食材，再用一块木材生火。')+'其他组合可煮成炖杂蔬。</p><div class="choices">'+html+'</div>','book')
  on('back',()=>o?kitchen(o,slots):bag())
  for(let b of $('content').querySelectorAll('[data-item]'))b.onclick=()=>{
   let id=b.dataset.item,c=dishes[id].cost
   if(o&&can(id))return kitchen(o,portions(c))
   b.querySelector('small').textContent=Object.entries(c).map(([k,n])=>name(k)+' ×'+n).join('　')
  }
 }
 function forecast(){
  const sky=sim.sky,now=sim.data.time,until=PERIOD-now%PERIOD
  const next=climate(sim.data,now+until+.1)
  const label=sky.cold?'生火或喝热汤御寒，雪萝卜耐寒。':sky.hot?'正午炎热，去树荫下或喝凉茶。':sky.wet?'雨水会浇灌菜圃。躲在树下或靠近火堆可以保持精神。':'采种、建菜圃，准备食物和木材。'
  const inSeason=Object.values(crops).filter(c=>c.likes.includes(sky.season)).map(c=>c.name).join('、')
  dialog('四季历','<div class="dish">'+pic(sky.weather==='sun'?'day':sky.weather)+'<div>'+seasonNames[sky.season]+'季 · 第 '+sky.seasonDay+' 天　'+weatherNames[sky.weather]+'<small>约 '+Math.ceil(until)+' 秒后 · '+weatherNames[next.weather]+'</small></div></div><p>'+label+'</p><p>当季作物　'+inSeason+'</p><p>一季 '+DAYS_PER_SEASON+' 天。夏季晴天留心酷热，冬季随身带好火把。夜里离开光源会招来夜魇。</p><div class="row">'+button('继续游戏','back',true)+'</div>','calendar')
  on('back',close)
 }
 function inventory(list){
  let html='<div class="row">'+button('翻菜谱','book')+button('建造','make')+'</div><p>水壶　'+p.water+'/3　·　点岸边的水补满</p>'
  const buddy=view.nearbyRabbit(),snack=inv.fruit?'浆果':inv.veg?'胡萝卜':''
  if(snack&&buddy&&!sim.data.log.pet)html+=button('喂附近的野兔 · '+snack+' × 1','feed')
  if(sim.data.log.pet)html+='<p>松露同行中　帮你拾取材料，清晨回窝</p>'
  for(let k of list){
   let desc=plantTips[k]|| (k.startsWith('sod')?'铺回裸土':treeSeeds[k]?'点空地种下'+name(treeSeeds[k]):seedNames[k]?'在空菜圃上选种':food[k]?'食用　'+benefit(k):({wood:'建造、烹饪或添柴',fiber:'生火、搭帐篷或建菜圃',stone:'建石灶、烹饪锅或萤灯'})[k])
   html+=choice(k,name(k)+' × '+inv[k],desc)
  }
  dialog('背包','<div class="choices">'+html+'</div>','bag')
  on('book',()=>book(null));on('make',build)
  if($('feed'))on('feed',()=>{close();setMode('hand');sim.feed(buddy)})
  for(let el of $('content').querySelectorAll('[data-item]'))el.onclick=()=>{
   const k=el.dataset.item
   close()
   if(food[k])sim.eat(k)
   else if(k.startsWith('sod')||treeSeeds[k]||plantTips[k])setMode(k)
   else if(seedNames[k]){
    let beds=Object.values(sim.data.w.nodes).filter(o=>o.t==='bed'&&!o.crop)
    if(!beds.length)return build()
    const dist=o=>Math.hypot(o.x-p.x,o.y-p.y)
    const b=beds.sort((a,b)=>dist(a)-dist(b))[0];setMode('hand');sim.order(b.x,b.y)
   }else build()
  }
 }
 return {fields,kitchen,inventory,forecast}
}
