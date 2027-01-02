import {supplied} from './farm.js'
import {pic} from './icons.js'
import {food,name} from './game.js'
import {ingredients,dishes,matchDish,crops,harvestFor,seasonNames,weatherNames,climate,PERIOD,DAYS_PER_SEASON} from './seasons.js'

const $=id=>document.getElementById(id)
const stats=id=>food[id].map((n,i)=>n?['饱食','生命','精神'][i]+(n>0?'+':'')+n:'').filter(Boolean).join('　')
const benefit=k=>stats(k)+(dishes[k]?.warm?'　御寒 '+dishes[k].warm+' 秒':dishes[k]?.cool?'　消暑 '+dishes[k].cool+' 秒':'')
const counts=arr=>arr.reduce((sum,k)=>{sum[k]=(sum[k]||0)+1;return sum},{})
const portions=cost=>Object.entries(cost).flatMap(([k,n])=>Array(n).fill(k))
export function campUI({dialog,close,choice,button,cost,on,setMode,sim}){
 const {inv,p}=sim.data
 function fields(o){
  if(o.crop){
   const crop=crops[o.crop],left=Math.ceil((1-o.growth)*crop.time/sim.eco.cropsAt(o,sim.sky))
   const {count,seeds}=harvestFor(o)
   const picking=(o.pollinated?'已授粉 · ':'')+'成熟可收 '+count+' 份'+crop.name+' 和 '+seeds+' 颗种子。'
   const moist=o.moist>0||sim.sky.wet
   dialog(crop.name,'<div class="dish">'+pic(o.crop)+'<div>生长 '+Math.floor(o.growth*100)+'%　'+(moist?'约 '+left+' 秒成熟':'缺水停长')+'<small>'+
    (sim.sky.wet?'雨水滋养':moist?'土壤湿润 · 余 '+Math.ceil(o.moist/(sim.sky.hot?1.6:1))+' 秒':'用浇水壶浇水，或接通洒水器')+'</small></div></div><p>'+picking+'把一份'+crop.name+'带到育种温室留种。接水后能得到两颗种子。</p><div class="row">'+
    (!moist&&inv.can?button('取出浇水壶','water',true):button('继续照料','back',true))+'</div>','building')
   if($('water'))on('water',()=>{close();setMode('can')});else on('back',close)
   return
  }
  let html='<p>割草有胡萝卜种子。播种后浇水，成熟点田收获。石镐可平整空田。</p>'
  html+=choice('seed','杂种子　× '+(inv.seed||0),'小雀飞走后有机会留下，种下会随机长出一种蔬菜。','',!inv.seed)
  const ids=Object.keys(crops).sort((a,b)=>(inv[crops[b].seed]||0)-(inv[crops[a].seed]||0))
  for(const k of ids){
   let c=crops[k],n=inv[c.seed]||0
   html+=choice(k,c.name+'　× '+n,(n?'拿取种子':'种子来源 · '+c.source)+'　适宜'+c.likes.map(i=>seasonNames[i]).join('、')+'季','',!n)
  }
  dialog('农田 · 选种','<div class="choices">'+html+'</div>','building')
  for(const el of $('content').querySelectorAll('[data-item]'))el.onclick=()=>{
   const id=el.dataset.item
   if(id==='seed'){if(inv.seed){close();setMode('seed')}return}
   if(!inv[crops[id].seed]){el.querySelector('small').textContent='去'+crops[id].source+'，带回一份种子';return}
   close();setMode(crops[id].seed)
  }
 }
 function kitchen(o,slots=[]){
  if(o.dish){if(o.finish<=sim.data.time)sim.serve(o);return}
  const steam=supplied(sim.data.w,o),fuel=steam||inv.wood
  const out=matchDish(slots),used=counts(slots)
  const free=k=>(inv[k]||0)-(used[k]||0)
  const available=ingredients.filter(k=>inv[k]>0)
  const html='<div class="row potRow">'+pic(out||'pot')+
   Array.from({length:4},(_,i)=>'<button class="slot" aria-label="'+(slots[i]?'取回'+name(slots[i]):'空格')+'" data-slot="'+i+'" '+(!slots[i]?'disabled':'')+'>'+(slots[i]?pic(slots[i]):'＋')+'</button>').join('')+'</div>'+
   '<p>'+(out?name(out)+'　'+benefit(out):'照谱放入 2 至 4 份食材。点格子可取回。')+'</p>'+
   '<div class="row cookActions">'+button('翻菜谱','book')+button(out?(steam?'水轮驱动 · 免柴':inv.wood?'生火 · 木材 ×1':'缺少木材'):'继续加料','brew',!!out&&!!fuel)+'</div>'+
   (available.length?'<div class="pantry">'+available.map(k=>'<button data-add="'+k+'" '+(!free(k)||slots.length===4?'disabled':'')+'>'+pic(k)+'<span>'+name(k)+' ×'+free(k)+'</span></button>').join('')+'</div>':'<p>去湖边钓鱼，或采些浆果、蘑菇和蔬菜。</p>')+
   (o.t==='lodge'?'<small>把水管接在大屋外墙旁，做饭免柴，省时三成。</small>':'<small>接水免柴，省时三成 · 石锤拆炉只返部分材料</small>')
  dialog(o.t==='lodge'?'家用灶台':'焖煮炉',html,'pot')
  for(const b of $('content').querySelectorAll('[data-add]'))b.onclick=()=>kitchen(o,[...slots,b.dataset.add])
  for(const b of $('content').querySelectorAll('[data-slot]'))b.onclick=()=>kitchen(o,slots.filter((_,i)=>i!==+b.dataset.slot))
  on('book',()=>book(o,slots));$('brew').disabled=!out||!fuel
  on('brew',()=>{sim.brew(o,slots);close()})
 }
 function book(o,slots=[]){
  let items=Object.keys(dishes).filter(k=>dishes[k].cost)
  const can=k=>sim.plenty(dishes[k].cost)
  items.sort((a,b)=>Number(can(b))-Number(can(a)))
  let html=items.map(k=>choice(k,name(k)+' · '+(o&&supplied(sim.data.w,o)?Math.ceil(dishes[k].time*.7):dishes[k].time)+' 秒',benefit(k),cost(dishes[k].cost),!can(k))).join('')
  dialog('菜谱','<div class="row">'+button('回到锅边','back')+'</div><p>'+(o?'点备齐的菜谱，自动备料。':'按食谱加料，接水或用木材加热。')+'混搭至少三份可煮炖杂蔬。</p><div class="choices">'+html+'</div>','book')
  on('back',()=>kitchen(o,slots))
  for(let b of $('content').querySelectorAll('[data-item]'))b.onclick=()=>{
   let id=b.dataset.item,c=dishes[id].cost
   if(o&&can(id))return kitchen(o,portions(c))
   b.querySelector('small').textContent=Object.entries(c).map(([k,n])=>name(k)+' ×'+n).join('　')
  }
 }
 function forecast(){
  const sky=sim.sky,now=sim.data.time,until=PERIOD-now%PERIOD
  const next=climate(sim.data,now+until+.1)
  const label=sky.cold?'生火或喝热汤御寒，雪萝卜耐寒。':sky.hot?'树荫下能避暑。留意冒烟的草木，及时浇水灭火。':sky.wet?'雨水滋养作物、加速燃料消耗。淋湿会失温、滑手，靠火烤干。':'割草取种，锄地播种。记得给田浇水。'
  const inSeason=Object.values(crops).filter(c=>c.likes.includes(sky.season)).map(c=>c.name).join('、')
  dialog('四季历','<div class="dish">'+pic(sky.weather==='sun'?'day':sky.weather)+'<div>'+seasonNames[sky.season]+'季 · 第 '+sky.seasonDay+' 天　'+weatherNames[sky.weather]+'<small>约 '+Math.ceil(until)+' 秒后 · '+weatherNames[next.weather]+'</small></div></div><p>'+label+'</p><p>当季作物　'+inSeason+'</p><p>一季 '+DAYS_PER_SEASON+' 天。夏季晴天留心酷热，冬季随身带好火把。夜里离开光源会招来霜风。</p><div class="row">'+button('继续游戏','back',true)+'</div>','calendar')
  on('back',close)
 }
 return {fields,kitchen,forecast}
}
