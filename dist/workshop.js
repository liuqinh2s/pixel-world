import {key,R,at,groundNames,treeTypes} from './world.js'
import {name,DAY} from './game.js'
import {roots,plantTips,habitatNotes} from './ecology.js'
import {treeSeeds} from './seasons.js'
import {pic} from './icons.js'
import {vessel} from './lake.js'

export const landTools=[['study','观察'],['channel','挖沟'],['fill','回填'],['garden','铺地'],['sow','栽种'],['pour','浇灌'],['return','返回']]
const hints={study:'点水面、植物或土地查看',channel:'从水边拖向空地，松手开沟',fill:'点水沟填平，点栈桥拆除',aimLight:'点灯要照亮的那一侧',pour:'点土地浇水，点水面装满'}
const creatures={bee:'蜜蜂',snail:'蜗牛',moth:'飞蛾',egret:'白鹭',frog:'青蛙',flies:'萤火虫'}
const materials={berrySeed:'fruit',logBed:'wood'}
const finding={reedRoot:'割芦苇',spore:'采蘑菇',daisy:'采雏菊',berrySeed:'采浆果',logBed:'捡木枝'}
const plantMode=k=>roots[k]||treeSeeds[k]
export function fieldMode(mode){
 const pick=mode.startsWith('sod')?'garden':plantMode(mode)?'sow':mode
 document.getElementById('dock').classList.toggle('landmode',!!hints[mode]||pick==='garden'||pick==='sow')
 for(const [m] of landTools)document.getElementById('tool-'+m).classList.toggle('selected',m===pick)
 return hints[mode]||plantTips[mode]
}
export function workshop({sim,setMode,button,choice,choices,on,dialog,close,note}){
 const {w,inv,log}=sim.data,e=w.eco
 let lamp
 function sow(){
  const items=[...Object.keys(roots),...Object.keys(treeSeeds)]
  const need=k=>k==='berrySeed'?2:1
  const have=k=>inv[materials[k]||k]||0
  const html=items.map(k=>choice(k,name(k)+'　'+(materials[k]?name(materials[k])+' ':'')+have(k)+' / '+need(k),
    plantTips[k]||'种下'+name(treeSeeds[k])+'，树冠会为周围遮阴','',have(k)<need(k))).join('')
  choices('栽种',html,(k,b)=>{
   if(have(k)<need(k)){
    b.querySelector('small').textContent=(finding[k]||'砍倒'+name(treeSeeds[k]))+'可获得'+name(materials[k]||k)
    return
   }
   close();setMode(k)
  },'sow')
 }
 function lamps(o){
  return '<p>'+(o.off?'灯已熄灭':o.beam?'只照亮一侧':'四面照明')+'。留一片暗水给萤火虫。</p><div class="row">'+button('调方向','aim',true)+button('照四面','allLight')+button(o.off?'点灯':'熄灯','switchLight')+'</div>'
 }
 function wire(o){
  on('aim',()=>{lamp=o;close();setMode('aimLight')})
  on('allLight',()=>{sim.turnLamp(o,'all');close()})
  on('switchLight',()=>{sim.turnLamp(o,o.off?'all':'off');close()})
 }
 function aim(x,y){
  const pos=lamp===log?vessel:lamp,dx=x-pos.x,dy=y-pos.y,l=Math.hypot(dx,dy)
  if(!l)return note('点灯旁边的地面，选择照亮的那一侧')
  sim.turnLamp(lamp,[dx/l,dy/l]);setMode('hand')
 }
 function inspect(x,y){
  x=Math.round(x);y=Math.round(y)
  if(Math.max(Math.abs(x),Math.abs(y))>=R)return note('深海太远了')
  const k=key(x,y),o=at(w,x,y),c=e.cuts[k],soil=e.soil[k],s=sim.eco.survey(x,y,sim.sky)
  const visitors=[...new Set(e.visitors.filter(a=>!a.leaving&&[a,a.home,a.food].some(b=>b&&Math.hypot(x-b.x,y-b.y)<1.65)).map(a=>creatures[a.kind]))]
  const moon=sim.eco.fish(x,y,sim.sky),ice=!s.g&&e.ice
  const title=s.g===8?'栈桥':ice?'冰面':c?c.linked?'引水沟':'水沟':groundNames[s.g]
  const t=o?.t,plant=t==='shoot'?o.kind:o?.logBed&&t==='stump'?'logBed':t
  const details=[]
  if(moon)details.push('萤光下有月光鱼，现在下竿能钓到。')
  if(c)details.push(c.linked?c.water?'沟水与湖相通，能润湿两岸。':'已接通，等湖水流到这里。':c.water?'水源已断，积水会慢慢蒸发。':'沟里没有水，沿直边接到湖泊，或等雨来。')
  if(ice)details.push(e.holes[k]?'冰洞会在约 '+Math.ceil(e.holes[k]-sim.data.time)+' 秒后冻住。':'冰面可以行走，下竿会凿开冰洞。开春时会回到岸边。')
  else if(!s.g&&!moon)details.push(s.light?'这里太亮。调转附近的灯，或等火把熄灭。':e.shoals[k]?'鱼群刚散开，过会儿再来。':'岸边种芦苇，夜晚或雨天会有萤火虫引来月光鱼。')
  if(t==='sapling')details.push('树苗长成后能遮阴。靠近水源长得快，严寒时长得慢。')
  if(t==='stump')details.push(!o.spore?'用菌种接种，或等树桩腐烂成肥。':!s.canopy?'菌木缺树荫，在旁边种树。':s.moist<55?'菌木太干，浇水或把水沟引到这里。':s.temp<=1?'气温太低，等待回暖。':'菌丝正在蔓延，已经长了 '+Math.floor((o.mycelium||0)/24*100)+'%。')
  if(t==='fungus')details.push('采下蘑菇会留下菌丝，保持湿润还能再长。')
  if(t==='shoot')details.push(s.temp<=1?'天冷，暂停生长。':plant==='reed'&&s.moist<55&&!s.wetland?'太干了，试试浇水。':plant!=='reed'&&s.shade>=.8?'树荫太浓，试着疏林。':'新芽正在生长。')
  if(plant==='reed')details.push('水边连种两丛，春秋白天能引白鹭来觅食。青蛙会帮你吃蜗牛。')
  if(plant==='flower')details.push(s.shade>=.73?'树荫太浓了，蜜蜂更喜欢向阳的花。':'白天放晴后，蜜蜂会飞向三格内的菜圃和浆果丛。')
  if(t==='fire')details.push(o.fuel>0?'火边能驱寒，土壤也干得更快。':'添一块木材可以复燃。')
  if(t==='lamp')details.push(o.off?'点亮营灯能驱赶夜魇。':'光会惊散萤火虫，调转灯光能给水面留出暗处。')
  if(t==='bed'&&o.crop)details.push(name(o.crop)+'已长到 '+Math.floor(o.growth*100)+'%，'+(s.moist>=60?'水分充足。':'从湖边引水能加快生长。'))
  if(o?.wild&&treeTypes.includes(t)&&sim.data.time-o.born>DAY*8)details.push('这棵自生的老树会逐渐倒伏，树桩能养菌。')
  if(treeTypes.includes(t))details.push(t==='pine'?'常绿树冠能为菌木遮阴。':'秋天的落叶会分解成肥，冬天树下会透进阳光。')
  if(o?.pollinated)details.push(t==='bush'?'已授粉，浆果会更早长好。':'已授粉，收获时多一份。')
  if(o?.grazed>sim.data.time)details.push('蜗牛正在啃食，附近有青蛙就好了。')
  if(soil?.leaves)details.push('落叶正在分解，之后能为周围增肥。')
  if(s.compost)details.push('腐殖质让这里的肥力增加了 '+s.compost+'。')
  if(!details.length&&s.heat)details.push('石灶烘暖了这块地，水分也会减少。')
  if(!details.length)details.push(s.shade>=.73?'这里树荫很浓，适合养菌。':habitatNotes[s.g]+'。')
  if(visitors.length)details.push('附近有'+visitors.join('、')+'。')
  const lit=s.light?'灯火照明':sim.dark()?'暗处':s.shade>.3?'树荫':'露天'
  const stats=[['湿度',s.moist+'%'],['肥力',s.fertile],['气温',s.temp+'°'],['树荫',Math.round(s.shade*100)+'%']]
  const bridge=s.g===8,cast=!s.g&&(!c||c.linked),use=o&&t!=='shoot'&&t!=='sapling'&&t!=='stump'&&t!=='bush'
  const id=moon?'moonfish':t==='shoot'?'sapling':t==='fungus'?'mush':o?.t||(!s.g?'pour':s.g===8?'bridge':'sod'+s.g)
  dialog(title+' · '+lit,'<div class="dish">'+pic(id)+'<div>'+(t?name(plant)+(t==='shoot'?'幼苗':''):moon?'月光鱼':title)+'<small>'+details.shift()+'</small></div></div>'+
   (s.g&&s.g!==8?'<div class="metrics">'+stats.map(([key,v])=>'<div>'+key+'<b>'+v+'</b></div>').join('')+'</div>':'')+
   details.map(t=>'<p>'+t+'</p>').join('')+'<div class="row">'+button('继续观察','observe')+
   (cast?button(ice?'凿冰下竿':'在这里下竿','take',true):use?button(['lamp','pot','bed','tent','fire'].includes(t)?'走近查看':treeTypes.includes(t)?'砍树':t==='rock'?'采石':'走近采集','take',true):button(bridge?'拆除栈桥':c?'填平水沟':'浇灌','alter',true))+'</div>','study')
  on('observe',close)
  if(cast||use)on('take',()=>{close();setMode('hand');if(cast)sim.cast({x,y});else sim.order(x,y)})
  else on('alter',()=>{close();setMode(c||bridge?'fill':'pour');sim.order(x,y,c||bridge?'fill':'pour')})
 }
 return {inspect,aim,sow,wire,lamps}
}
