// Each home owns its harvest and rest timer. Visitors are local to the player.
import {at,key,cell,pass,hash,dirs,clamp} from './world.js'
import {DAY} from './seasons.js'
export const wildNames={
 burrow:'兔洞',hive:'野蜂巢',apiary:'蜂箱',web:'蜘蛛巢',moleHole:'鼹鼠洞',pond:'蛙塘',
 mudVent:'泥沼气孔',plug:'裂隙岩',cave:'蝠洞',pigHouse:'猪人房',hareHouse:'兔人房',fishHouse:'鱼人房',
 shellBed:'潮贝滩',bee:'蜜蜂',butterfly:'蝴蝶',firefly:'萤火虫',flies:'萤火虫',silk:'蛛丝',wool:'牦牛绒',
 shell:'彩贝',feather:'赤色尾羽',honey:'蜂蜜',salve:'蜂蜜绷带',lining:'绒羽披肩',lure:'贝壳鱼饵',
 kite:'赤翎鸢',frost:'霜背兽',badger:'苔角獾',rabbit:'野兔',guard:'护巢蜂',webSpider:'林蛛',mole:'鼹鼠',yak:'牦牛',turkey:'火鸡',pig:'猪人',hare:'兔人',fin:'鱼人',arm:'泥沼触手',bat:'洞蝠'
}
export const durability={web:96,hive:69,pigHouse:3,hareHouse:3,fishHouse:3}
export const nest=t=>t==='web'||t==='hive'
export const salvage={
 web:['silk','silk','silk','chitin'],hive:['comb','honey','honey','honey'],
 pigHouse:['board','board','cut','hide'],hareHouse:['board','board','wool','veg'],
 fishHouse:['board','rush','rush','shell']
}
export const wildPlans={
 pigHouse:{table:2,cost:{board:4,cut:2,hide:2},desc:'白天猪人出门巡守。可用两份浆果换木材，或用齿轮换金块。'},
 hareHouse:{table:2,cost:{board:4,wool:2,veg:3},desc:'黄昏后兔人出门巡守。用一份蘑菇换两份胡萝卜种子。'},
 apiary:{table:2,cost:{board:2,bee:4,comb:1},desc:'四格内留花，蜜蜂酿蜜并给菜圃授粉。黄昏后采蜜安全。'},
 salve:{cost:{honey:1,silk:1},desc:'点自己敷药，恢复 38 生命。'},
 lining:{cost:{wool:2,feather:1},desc:'点自己披上，挡寒一个昼夜。'},
 lure:{cost:{shell:1,herb:1},desc:'装在钓竿上，接下来三次下竿更快咬钩。'}
}
export const bugItem={butterfly:'butterfly',bee:'bee',flies:'firefly'}
export const hiveType=t=>t==='hive'||t==='apiary'
export const housing=['pigHouse','hareHouse','fishHouse']
export const exchange={pigHouse:['fruit',2,'wood',3],hareHouse:['mush',1,'carrotSeed',2],fishHouse:['shell',1,'perch',1]}
const salvageTrade=['gear',1,'gold',2]
export function tradeFor(house,payment){
 if(house==='pigHouse'&&payment==='gear')return salvageTrade
 const deal=exchange[house]
 if(deal&&deal[0]===payment)return deal
}
export const homeTips={
 burrow:'白天野兔在洞边吃草，拿浆果或胡萝卜可以喂它。',
 hive:'用网捉野蜂。用武器攻破巢可得蜂巢块和蜂蜜，小心护巢蜂！',apiary:'四格内种花，附近的菜圃也能受益。用石锤拆除。',
 pond:'青蛙在水边捕蜗牛和飞蛾。冬天池面结冰。',
 web:'白天趁林蛛回巢，轻轻抽出蛛丝。拿武器攻巢会惊动林蛛。拆巢可得蛛丝和甲壳。',
 moleHole:'鼹鼠会把地下的碎石拱出来。过一阵再来捡。',
 mudVent:'橙圈出现时按空格侧闪，等两击落空趁青光反击。远射会引来钻地刺。',plug:'用石镐敲开裂隙岩，露出洞口。',cave:'黄昏后洞蝠飞出，点亮灯火可以避开它们。白天来捡碎石。',
 pigHouse:'白天用两份浆果换三份木材，或用一个齿轮换两块金。',hareHouse:'黄昏后用一份蘑菇换两份胡萝卜种子。',fishHouse:'白天用一枚彩贝换一条花鲈。',
 shellBed:'潮水会带来新的彩贝。能制鱼饵，也能和鱼人换鱼。'
}
export const resident={burrow:'rabbit',hive:'bee',apiary:'bee',web:'webSpider',moleHole:'mole',pond:'frog',berry:'turkey',pigHouse:'pig',hareHouse:'hare',fishHouse:'fin',mudVent:'arm',cave:'bat',flower:'butterfly'}
export const hostile=['kite','frost','badger','webSpider','arm','bat']
export const gardenProducts={web:'silk',moleHole:'stone',shellBed:'shell',cave:'stone',apiary:'honey'}
export function hasProduct(o,now,sky){
 if(o.t==='web'&&(now%DAY>=121||sky?.wet||o.awakeUntil>now)||o.t==='cave'&&now%DAY>=121)return false
 if(o.t==='apiary')return o.honey>0
 return !!gardenProducts[o.t]&&!(o.again>now)
}
export const localAnimal=k=>['kite','frost','badger','yak','pig','hare','fin','webSpider','mole','turkey','arm','bat','rabbit'].includes(k)
export const awake=(t,night)=>t==='hareHouse'?night:!night
export function homeInfo(o,now){
 if(!o||!homeTips[o.t])return ''
 const tip=homeTips[o.t]+(housing.includes(o.t)?'拿石锤可拆除。':'')
 if(o.t==='mudVent'&&o.rest>now)return '气孔安静了，再过 '+Math.ceil(o.rest-now)+' 秒触手才会回来。'
 if(o.again>now)return '还需 '+Math.ceil(o.again-now)+' 秒。'+tip
 if(o.t==='apiary')return (o.honey?'可取蜂蜜 ×'+o.honey+'。':'')+tip
 return tip
}
// Alert distance, distance before resting, burst speed (tiles per second).
export const flight={
 rabbit:[3.05,4.35,6.4],turkey:[2.9,4.15,6.1],mole:[2.45,3.6,5.6],
 yak:[2.8,4.25,5.1],frog:[2.25,3.3,5.25],
 pig:[1.95,2.95,4.65],hare:[2.45,3.6,5.45],fin:[2.15,3.2,4.85]
}
export const observers=({p,group})=>[p,...(group?.others(p)||[])].filter(b=>!b.spirit)
export function closest(people,x,y){
 let best=Infinity,q
 for(const p of people){
  const d=(x-p.x)**2+(y-p.y)**2
  if(d<best){best=d;q=p}
 }
 return q
}
export const wary=(a,people,x,y)=>flight[a.kind]&&people.some(p=>(p.x-x)**2+(p.y-y)**2<flight[a.kind][0]**2)
export function interpolate(a,time){
 const u=a.stop>a.move?clamp((time-a.move)/(a.stop-a.move),0,1):1
 const f=a.dash>time?u:u*u*(3-2*u)
 const x=a.from&&u<1?a.from.x+(a.x-a.from.x)*f:a.x
 const y=a.from&&u<1?a.from.y+(a.y-a.from.y)*f:a.y
 return [x+(a.offset?.x||0),y+(a.offset?.y||0),u]
}
const point=o=>({x:o.x,y:o.y})
const near=(a,b,r)=>Math.abs(a.x-b.x)<=r&&Math.abs(a.y-b.y)<=r&&(a.x-b.x)**2+(a.y-b.y)**2<=r*r
export function residents(data,all,sky,now,bright){
 const {w,p}=data,list=w.eco.visitors
 const people=observers(data),local=(o,r)=>people.some(q=>near(o,q,r))
 const dusk=now%DAY>=121,day=!dusk&&!sky.wet&&!sky.cold
 const flowers=all.filter(o=>o.t==='flower'&&local(o,24))
 const beds=all.filter(o=>(o.t==='bed'&&o.crop||o.t==='bush')&&!o.pollinated)
 const occupied=new Set()
 for(const a of list)if(!a.leaving)occupied.add(a.kind+key(a.home.x,a.home.y))
 const paused=(o,kind)=>o.burn||o.rest>now||kind==='bee'&&!day||kind==='butterfly'&&!day||
  kind==='rabbit'&&(dusk||data.log.pet?.den===key(o.x,o.y))||
  kind==='turkey'&&(dusk||sky.cold||cell(w,o.x,o.y)!==3)||
  kind==='arm'&&cell(w,o.x,o.y)!==4||
  kind==='frog'&&sky.cold||kind==='bat'&&!dusk||kind==='webSpider'&&!dusk&&!sky.wet&&!(o.awakeUntil>now)||
  housing.includes(o.t)&&!awake(o.t,dusk)
 function goal(a,o,secs){
  a.from=point(a);a.x=o.x;a.y=o.y;a.move=now;a.stop=now+secs
 }
 function visit(a){
  const h=a.home,o=at(w,h.x,h.y),kind=a.kind
  if(!o||resident[o.t]!==kind||paused(o,kind)||!local(h,22)&&!local(a,20)){
   a.leaving=now;a.until=now+2;return
  }
  if(now<a.wait||a.warn)return
  const r=hash(h.x,h.y,w.seed+now),turn=Math.floor(r*8)
  a.wait=now+2
  if(kind==='bee'||kind==='butterfly'){
   const b=at(w,a.x,a.y)
   if(b!==o){
    if(b?.crop)b.pollinated=true
    if(b?.t==='bush'&&!b.pollinated){b.ready-=32;b.pollinated=true}
    if(b?.t==='flower'){
     if(kind==='bee')a.nectar=true
     else if(o.born!=null&&!o.wild)o.fertilized=true
    }
    goal(a,h,1.8);return
   }
   if(kind==='bee'&&a.nectar){
    if(o.t==='apiary')o.honey=Math.min(6,(o.honey||0)+1)
    delete a.nectar
   }
   const flower=flowers.find(b=>b!==o&&near(h,b,4.2))
   const crop=beds.find(b=>near(h,b,kind==='bee'?4:2.85))
   const to=kind==='bee'?(!crop||o.t==='apiary'&&!o.honey?flower:crop):crop||(r>.62?flower:null)
   if(to)goal(a,to,1.8)
   return
  }
  if(kind==='arm')return
  if(kind==='frog'){
   const prey=list.find(b=>!b.leaving&&['snail','moth'].includes(b.kind)&&near(h,b,3.2))
   if(prey){
    prey.leaving=now;prey.until=now+1;a.meal=now
    const plot=at(w,prey.x,prey.y);if(plot)delete plot.grazed
    goal(a,prey,.72);return
   }
  }
  if(kind==='bat'&&bright(a.x,a.y)||near(a,h,0)&&housing.includes(o.t)){
   const door=dirs.find(([i,j])=>pass(w,h.x+i,h.y+j))
   if(door)goal(a,{x:h.x+door[0],y:h.y+door[1]},.64)
   return
  }
  const roaming=flight[kind]&&!near(a,h,2.9)
  if(!roaming&&r<.26)return
  const options=[]
  for(let n=0;n<8;n++){
   const [i,j]=dirs[(n+turn)%8],x=a.x+i,y=a.y+j
   if(!roaming&&!near({x,y},h,kind==='bat'?3.9:2.9)||wary(a,people,x,y))continue
   if(kind!=='bat'&&(!pass(w,x,y)||!cell(w,x,y)||i&&j&&(!pass(w,x,a.y)||!pass(w,a.x,y))))continue
   if(kind==='bat'&&bright(x,y))continue
   options.push({x,y})
  }
  if(roaming){
   const d=b=>Math.hypot(h.x-b.x,h.y-b.y)
   options.sort((a,b)=>d(a)-d(b))
   if(!options.length||d(options[0])>=d(a))return
  }
  if(options.length)goal(a,options[0],kind==='rabbit'||kind==='frog'?.78:1.25)
 }
 for(const a of list)if(a.resident&&!a.leaving)visit(a)
 const range=o=>{const q=closest(people,o.x,o.y);return (o.x-q.x)**2+(o.y-q.y)**2}
 const homes=all.filter(o=>resident[o.t]&&local(o,18)).sort((a,b)=>range(a)-range(b))
 for(const o of homes){
  const kind=resident[o.t],id=kind+key(o.x,o.y)
  if(list.length>=64)break
  if(occupied.has(id)||paused(o,kind))continue
  const gap=({butterfly:3.1,turkey:6,bee:1.5,frog:3})[kind]
  if(gap&&list.some(a=>!a.leaving&&a.kind===kind&&near(o,a.home,gap)))continue
  const a={kind,home:point(o),...point(o),resident:true,since:now,wait:now+2,seed:hash(o.x,o.y,w.seed)*12}
  if(housing.includes(o.t)){
   const step=[[0,1],[1,0],[-1,0],[0,-1]].find(([i,j])=>pass(w,o.x+i,o.y+j))
   if(!step)continue
   a.x+=step[0];a.y+=step[1]
  }
  list.push(a);occupied.add(id)
 }
}
