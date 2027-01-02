// Each tool retains its own wear through packing, deployment and dropping.
import {addFood} from './pantry.js'
import {arms} from './arsenal.js'
export const tools={
 ...arms,
 torch:{label:'火把',life:85,cost:{stick:1,fiber:2},desc:'拿起照明，收起熄灭，剩余时长保留。雨中烧得快，点可燃物引火。'},
 hoe:{label:'石锄',life:64,cost:{stick:2,flint:1},desc:'点草甸、林地或裸土开垦。拖动连锄，拿石镐点空田还原地面。'},
 hammer:{label:'石锤',life:48,cost:{stick:3,stone:3,fiber:2},desc:'点已放置的建筑、栈桥或房屋，敲三下拆除，只掉部分建材。'},
 axe:{label:'石斧',life:36,cost:{stick:1,flint:1},desc:'点树砍伐。斧刃亮起时再点树，可以重击。'},
 pick:{label:'石镐',life:36,cost:{stick:2,flint:1,stone:1},desc:'点岩石开采。冬天可凿冰，每处得 3 块。'},
 shovel:{label:'铲子',life:48,cost:{stick:1,stone:2,rope:1},table:true,desc:'连铲两次挖沟。引入湖水后，拿 2 碎石点沟淘金。'},
 bench:{label:'营造台',life:24,cost:{wood:3,stone:3,gold:1},desc:'接水可提前做水选槽和温室。在台旁加工材料，制作工具和潮轮工坊。'},
 net:{label:'捕虫网',life:18,cost:{stick:2,rush:2,rope:1},table:true,desc:'捕蝶为农田授粉，也能捉蜂和萤火虫。捉到才扣耐久。'},
 lantern:{label:'提灯',life:360,cost:{wood:1,firefly:1},desc:'拿在手中照明，驱散霜风。收起就不消耗灯光。'},
 razor:{label:'梳绒耙',life:30,cost:{stick:2,rope:1,stone:1},table:true,desc:'白天靠近帆角鹿，它跑开时会落绒。拿耙点鹿或地上的绒团。'},
 rod:{label:'钓竿',life:24,cost:{stick:1,rope:1,silk:1},table:true,desc:'点水面下竿，鱼漂下沉时按住收线。'},
 can:{label:'浇水壶',life:48,cost:{wood:2,stone:2,fiber:1},desc:'点水面装水，点田或拖动浇水。也能冷却沸泉，每壶三次。'},
 umbrella:{label:'雨伞',life:180,cost:{wood:2,fiber:4,herb:1},table:true,desc:'选中撑伞，挡雨、遮阳。仅在雨中或酷暑消耗耐久。'},
 boat:{label:'木舟',life:20,cost:{wood:8,fiber:4},table:true,desc:'点岸边的水下水，点水面划行，点岸上收船。每次上岸消耗一次耐久。'}
}
export const placeable=['lodge','pump','pipe','sprayer','rotor','reaper','pigHouse','hareHouse','cellar','chest','vault','rack','altar','bench','lab','sprinkler','trap','cage','campfire','apiary','fire','tent','pot','bridge','lamp']
export const hammerable=t=>placeable.includes(t)||t==='fishHouse'
export const life=id=>tools[id]?.life
export const condition=(d,id)=>d.kit[id]?.[0]?.left??life(id)
export const usable=(d,id)=>d.inv[id]>0&&(!life(id)||condition(d,id)>0)
export function putAwayTorch(d){
 if(d.p.torchHeld){
  d.p.torch=0
  if(d.p.hand==='torch')d.p.hand='hand'
  delete d.p.torchHeld
 }
}
// Version 5 originally consumed a whole torch on ignition. Recover it once
// on both the world owner and returning guest characters.
export function restoreTools(d){
 const {inv,p}=d
 if(inv.bed){inv.hoe=(inv.hoe||0)+inv.bed;delete inv.bed}
 if(p.torch>0&&!p.torchHeld&&!p.rescueLight){
  inv.torch=(inv.torch||0)+1
  ;(d.kit.torch??=[]).unshift({left:Math.min(life('torch'),p.torch),water:0})
  p.torchHeld=true
  if(p.hand&&p.hand!=='torch')putAwayTorch(d)
  else p.hand='torch'
 }
}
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
 if(id==='torch')putAwayTorch(d)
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
