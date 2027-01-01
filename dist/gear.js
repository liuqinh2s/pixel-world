// Each tool retains its own wear through packing, deployment and dropping.
import {addFood} from './pantry.js'
import {arms} from './arsenal.js'
export const tools={
 ...arms,
 hammer:{label:'石锤',life:48,cost:{stick:3,stone:3,fiber:2},desc:'点猪人房、兔人房或鱼人房，连续敲三下拆除，回收部分建材。'},
 axe:{label:'石斧',life:36,cost:{stick:1,flint:1},desc:'点树砍伐。斧刃亮起时再点树，可以重击。'},
 pick:{label:'石镐',life:36,cost:{stick:2,flint:2},desc:'点岩石开采。冬天可凿冰，每处得 3 块。'},
 shovel:{label:'铲子',life:48,cost:{stick:2,flint:2},table:true,desc:'连铲两次挖沟。引入湖水后，拿 2 碎石点沟淘金。'},
 bench:{label:'齿轮研究台',life:24,cost:{wood:4,stone:4,gold:1},desc:'一本 · 永久可用。落地后靠近，研制装备、精炼材料与蒸汽炼金炉。'},
 net:{label:'捕虫网',life:18,cost:{stick:4,silk:2,rope:1},table:true,desc:'拿网时随身照明缩到脚边，方便捕萤。捉到才扣耐久。'},
 lantern:{label:'提灯',life:360,cost:{wood:1,firefly:1},desc:'拿在手中照明，驱散夜魇。收起就不消耗灯光。'},
 razor:{label:'剃刀',life:30,cost:{stick:2,flint:2},table:true,desc:'等牛群入睡，靠近牦牛剪毛。三天后绒毛长齐。'},
 rod:{label:'钓竿',life:24,cost:{stick:2,silk:2},table:true,desc:'点水面下竿，鱼漂下沉时按住收线。'},
 can:{label:'浇水壶',life:48,cost:{wood:2,stone:2,fiber:1},table:true,desc:'点水面装水，点土地或菜圃浇水。每壶可浇三次。'},
 umbrella:{label:'雨伞',life:180,cost:{wood:2,fiber:4,herb:1},table:true,desc:'选中撑伞，挡雨、遮阳。仅在雨中或酷暑消耗耐久。'},
 boat:{label:'木舟',life:20,cost:{wood:8,fiber:4},table:true,desc:'点岸边的水下水，点水面划行，点岸上收船。每次上岸消耗一次耐久。'}
}
export const placeable=['pigHouse','hareHouse','cellar','chest','vault','rack','altar','bench','lab','sprinkler','trap','cage','campfire','apiary','fire','tent','bed','pot','bridge','lamp']
export const life=id=>tools[id]?.life
export const condition=(d,id)=>d.kit[id]?.[0]?.left??life(id)
export const usable=(d,id)=>d.inv[id]>0&&(!life(id)||condition(d,id)>0)
export function syncKit(d){
 for(const id of Object.keys(tools)){
  const n=d.inv[id]||0
  if(!Number.isSafeInteger(n)||n<0||n>10000)throw Error('bad tool count')
  const a=d.kit[id]??=[]
  if(!Array.isArray(a))throw Error('bad tools')
  if(a.length>n)a.length=n
  while(a.length<n)a.push({left:life(id),water:0})
  if(a.some(u=>!(u.left>0&&u.left<=life(id))))throw Error('bad wear')
 }
 d.p.water=d.kit.can[0]?.water||0
 d.p.umbrella=!!(d.inv.umbrella&&d.p.umbrella)
}
export function storeItem(d,id,n,unit,fresh){
 addFood(d,id,n,fresh)
 d.inv[id]=(d.inv[id]||0)+n
 if(life(id)){
  const list=d.kit[id]??=[]
  for(let i=0;i<n;i++)list.push(unit?{...unit}:{left:life(id),water:0})
  if(id==='can')d.p.water=list[0].water
 }
}
export function take(d,id){
 if(!d.inv[id])return
 d.inv[id]--
 if(!life(id))return
 const unit=d.kit[id].shift()
 if(id==='can')d.p.water=d.kit.can[0]?.water||0
 if(id==='lantern'&&!d.inv[id])d.p.lantern=false
 if(id==='umbrella'&&!d.inv[id])d.p.umbrella=false
 return unit
}
export function wear(d,id,amount=1){
 const unit=d.kit[id]?.[0]
 if(!unit)return false
 if(id==='can')unit.water=d.p.water
 unit.left-=amount
 if(unit.left>0)return false
 take(d,id)
 return true
}
