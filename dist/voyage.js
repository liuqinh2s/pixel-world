import {DAY,climate} from './seasons.js'
import {at,xy,key,cell,R} from './world.js'

export const challenges={
 flood:{name:'融雪春汛',icon:'can',hint:'到水柱旁停留 1 秒堵漏。营地 7 格内每格活水沟分流一处，最多两处。漏水会熄火、打湿衣服、冲倒作物。全堵住获得金块和齿轮。'},
 den:{name:'苔角獾群',icon:'elder',hint:'用诱饵、守圃或近战挡住整群，别让菜圃和帐篷受损。'},
 kite:{name:'赤翎鸢',icon:'kite',hint:'锁圈后俯冲落火。侧闪引它扑向水沟或湿土，打湿翅膀后追击。半血时会腾空重扑。干地的烟点可空手拍灭。'},
 fog:{name:'雾中獾群',icon:'elder',hint:'雾里会掉精神，守圃也需要照亮守点。守在塔下、在机器旁点火，或用诱饵分散獾群。'},
 frost:{name:'霜背兽',icon:'frost',hint:'两层冰甲抵挡大部分伤害。闪开冰震，趁青圈近战破甲。持燃烧的火把或靠近燃烧的灶火可一次破两层。破甲后避开猛击，挨打会让冰甲再生。'}
}
export const forecast=(d,n)=>n<13?'den':[n>=25?'flood':'den','kite','fog','frost'][climate(d,(n-1)*DAY).season]
export const milestones=[
 {id:'den',name:'引水筑基',need:'无损守住一场獾群袭营，任一机芯达三阶，台边 5 格内引水',cost:{stone:5,wood:4},reward:'接水管到塔基，灌溉 6 格内的农田'},
 {id:'kite',name:'赤翎灯室',need:'击倒赤翎鸢',cost:{feather:1,gold:2},reward:'四季长明，照亮 5 格'},
 {id:'fog',name:'雾海星环',need:'在秋雾中守住营地，不能有损失',cost:{gear:1,wood:4},reward:'8 格内冬季供暖、夏季遮阳'},
 {id:'frost',name:'极光主镜',need:'击倒霜背兽，三种机芯都达三阶',cost:{ice:2,gold:3},reward:'开通三条航路，塔灯扩至 8 格'}
]
export const routes=[
 {id:'orchard',name:'千穗岛',icon:'pumpkin',cost:{preserve:1,veg:2},gain:{pumpkinSeed:2,turnipSeed:2,honey:2},perk:'塔旁作物每级增速 15%'},
 {id:'forge',name:'黑礁港',icon:'gear',cost:{chitin:2,roast:1},gain:{gear:1,gold:2,flint:3},perk:'守圃每日额外回复 1 格，二级起上限 5 格'},
 {id:'snow',name:'北星湾',icon:'star',cost:{silk:2,ice:2},gain:{star:1,wool:2},perk:'塔旁休息每级少耗 2 饱食'}
]
const mastered=(r,n)=>['edge','ward','stove'].filter(k=>r.levels[k]===3).length>=n
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function towerAt(d){
 const pos=d.log.lightship?.pos
 if(pos&&at(d.w,pos.x,pos.y)?.t==='altar')return pos
}
export function inLight(d,x,y){
 const pos=towerAt(d),stage=d.log.lightship?.stage
 return pos&&stage>=2&&Math.hypot(pos.x-x,pos.y-y)<(stage===4?8:5)
}
export function voyage(d,r,{benchNear,afford,spend,notify,stow,fx,blocked}){
 const log=d.log.lightship??={stage:0,marks:{},runs:{}}
 const day=()=>Math.floor(d.time/DAY)+1
 const near=()=>{const pos=towerAt(d);return !!pos&&dist(pos,d.p)<=2}
 const range=(o,n=3)=>log.stage>=n&&!!towerAt(d)&&dist(o,log.pos)<=(n===1?6:8)
 const rank=id=>Math.min(2,log.runs[id]||0)
 function channel(o){
  return o&&Object.entries(d.w.eco.cuts).some(([k,c])=>{
   const [x,y]=xy(+k)
   return c.linked&&c.water>0&&Math.hypot(o.x-x,o.y-y)<=5
  })
 }
 function plan(){
  const tower=towerAt(d),relocate=log.stage>0&&!tower
  const table=tower?at(d.w,tower.x,tower.y):benchNear()
  const goal=milestones[log.stage]
  const reason=blocked()?'需要上岸':r.running?'先结束守营':!relocate&&!goal?'灯塔已建成':
   table?.t!=='altar'||tower&&!near()?'靠近'+(tower?'灯塔':'星图仪'):
   relocate?'':!log.marks[goal.id]?'尚缺守夜记录':!mastered(r,log.stage===3?3:1)?log.stage===3?'三种机芯须满阶':'一枚机芯须满阶':
   !log.stage&&!channel(table)?'台边缺水沟':!afford(goal.cost)?'还缺材料':''
  return {table,relocate,reason,goal}
 }
 function build(){
  const {table,relocate,reason,goal}=plan()
  if(reason)return
  if(!relocate){spend(goal.cost);log.stage++}
  if(relocate&&log.ship)delete log.ship.port
  log.pos={x:table.x,y:table.y}
  fx('burst',{...table,t:'perfect'})
  return notify(relocate?'灯塔迁移完成':'四季灯塔 · '+goal.reward,'bell')
 }
 function seal(type){
  log.marks[type]=(log.marks[type]||0)+1
  if(type==='fog')log.marks.den=(log.marks.den||0)+1
  return log.marks[type]===1?' · 获得'+challenges[type].name+'记录':''
 }
 function berth(){
  const center=towerAt(d)
  if(!center||!log.ship||log.ship.back>day())return
  const open=o=>Math.abs(o.x)<R-1&&Math.abs(o.y)<R-1&&!cell(d.w,o.x,o.y)&&!at(d.w,o.x,o.y)&&!d.w.eco.cuts[key(o.x,o.y)]
  if(log.ship.port&&dist(center,log.ship.port)<=7&&open(log.ship.port))return log.ship.port
  let closest
  for(let x=center.x-7;x<=center.x+7;x++)for(let y=center.y-7;y<=center.y+7;y++){
   const o={x,y}
   if(!open(o)||dist(center,o)>7||closest&&dist(center,o)>=dist(center,closest))continue
   closest=o
  }
  if(closest)log.ship.port=closest
  return closest
 }
 function shipping(route){
  const pending=log.ship
  return log.stage!==4?'先建成灯塔':!near()||blocked()?'靠近灯塔':r.running?'守营中':pending?
   pending.id!==route.id?(pending.back>day()?'航船在外':'先接船卸货'):pending.back>day()?'第 '+pending.back+' 天返航':'':!afford(route.cost)?'还缺货物':''
 }
 function send(id){
  const a=routes.find(t=>t.id===id)
  if(!a||shipping(a))return
  if(log.ship){
   delete log.ship;log.runs[id]=(log.runs[id]||0)+1
   for(const [k,n] of Object.entries(a.gain))stow(k,n)
   return notify(a.name+'回港 · 已卸货','bell')
  }
  spend(a.cost);log.ship={id,back:day()+1}
  return notify(a.name+' · 明晨回港','launch')
 }
 return {log,berth,build,plan,seal,near,range,rank,shipping,send}
}
