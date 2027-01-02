import {DAY,crops} from './seasons.js'
// id, label, tracked counter, target, icon, instructions, reward, category
export const quests=[
 ['gather','捡枯枝和碎石','supplies',2,'stick','空手捡枯枝和地上的小碎石。灰色大岩石要用石镐。联机可以分头捡，奖励各领一份。',['fiber',2],'hand'],
 ['chop','拿石斧砍树','firstTree',1,'axe','在制作的随手页做石斧，选中后点树。等树倒下，靠近拾取木材。',['stick',2],'hand'],
 ['light','点起第一堆火','lit',1,'campfire','割草后用 2 干草和 1 木材做营火。空地上点火即可。营火只能烧一阵，入夜前备好木材或火把。',['wood',2],'hand'],
 ['till','用石锄开一块田','tilled',1,'hoe','用 2 树枝、1 燧石做石锄。在水边的草甸或林地点地，拖动连锄三格。给水泵、喷头和箱子留空位。',['carrotSeed',2],'farm'],
 ['sow','播下第一颗种子','sown',1,'carrotSeed','首次割草和开田领奖都给胡萝卜种子。拿种子拖过空田，一次种三格正好浇一壶。',['stone',2],'farm'],
 ['water','给作物浇水','wetCrop',1,'can','做浇水壶，点湖面装水，再点播过种的田。湿润的土颜色更深。下雨和接通洒水器也能补水。',['fiber',3],'farm'],
 ['pick','收获第一茬','picked',1,'veg','空手点田看进度，土变浅就补水。等菜时做石镐，去敲金纹矿石。金光闪起就收菜，吃一份再留种播下。',['tomatoSeed',2],'farm'],
 ['science','建营造台','bench',1,'bench','用 2 树枝、1 燧石、1 碎石做石镐，采金纹矿石。凑齐 3 木材、3 碎石、1 金块，做营造台放在田边。',['rope',2],'tech'],
 ['store','放一个储物箱','storage',1,'chest','在营造台旁用 3 木材、2 树枝连做储物箱。放到田边，箱子上下左右留一格给收种机。队友也能放入食物和建材。',['wood',3],'camp'],
 ['waterway','在岸边安水泵','pump',1,'pump','靠近营造台，在农耕页做水轮泵。沿湖岸或已通水的沟放置，进水口要和水面共边。',['pipe',2],'farm'],
 ['spray','让洒水器通水','heads',1,'sprayer','从水轮泵沿格子直边铺输水管，末端放洒水器。管中蓝线亮起表示通水。水泵也可以紧挨喷头。',['cornSeed',2],'farm'],
 ['irrigate','让管网浇到庄稼','irrigated',1,'pipe','在通水的洒水器周围八格内锄地播种，等水珠落上田。斜角的管道不能接通。',['pumpkinSeed',2],'farm'],
 ['alchemy','建潮轮工坊','lab',1,'lab','靠近营造台，用 9 木材、9 碎石、1 燧石、1 金块和 2 干草连做潮轮工坊。缺金就拿 2 碎石到活水沟淘洗。',['gear',1],'tech'],
 ['auto','自动收种并入箱','automated',1,'reaper','先领潮轮工坊任务的齿轮。再备 9 木材、3 碎石、1 燧石、1 金块，在工坊旁连做收种机。紧贴箱子直边摆放，覆盖两格内的田，收成入箱后会复种。',['circuit',1],'farm'],
 ['pot','支起焖煮炉','pot',1,'pot','晴天拿火把点燃远离营地的孤树。烧尽后收炭，攒 2 木炭、3 木材、6 碎石，靠近营造台连做焖煮炉。',['wood',3],'camp'],
 ['soup','开锅取一次菜','cooked',1,'meal','空手点炉，按菜谱放料或混搭三份。用 1 木材生火，接管网可省柴。听见铃声后再点锅直接取菜。',['turnipSeed',2],'camp'],
 ['diverse','收获五种作物','variety',5,'pumpkin','胡萝卜、番茄、玉米、南瓜、雪萝卜各收获一次。杂种子可以试种新作物，水选槽随季节筛种。',['gold',2],'farm'],
 ['network','同时接通三台洒水器','heads',3,'rotor','水管可以分叉，一台水泵能带多台喷头。旋臂洒水器能浇 5×5 格。',['board',3],'farm'],
 ['village','建锯坊或温室','village',1,'pigHouse','在潮轮工坊旁学做风车锯坊或育种温室，建在管网旁。拿木材去锯板，拿鲜蔬去留种。',['silk',3],'camp'],
 ['harbor','放置星图仪','altar',1,'altar','准备好高阶材料，在潮轮工坊旁制作星图仪并放置。打开兽踪与机芯，继续发展四季灯塔和航线。',['star',1],'tech']
]
export const badges=[
 ['basket','不空手回家','gathered',12,'bag','采集 12 处野外资源'],
 ['timber','林间回声','chopped',10,'axe','亲手砍倒 10 棵树'],
 ['maker','工匠学徒','made',20,'hammer','制作 20 件物品'],
 ['housewarming','灯下有家','lodge',1,'lodge','建成一座溪木大屋'],
 ['dawn','第一缕晨光','days',1,'day','世界迎来第二天'],
 ['meal','自给自足','eaten',8,'meal','吃下 8 份食物'],
 ['hort','田埂成行','tilled',9,'hoe','累计开垦 9 格田'],
 ['rain','水到渠成','irrigated',1,'pump','用管网灌溉作物'],
 ['yield','大丰收','picked',25,'corn','收获 25 茬作物'],
 ['flavor','四季菜篮','variety',5,'tomato','收齐 5 种作物'],
 ['engine','水轮日夜转','automated',12,'reaper','自动收种 12 茬'],
 ['system','水网纵横','heads',5,'rotor','同时接通 5 台洒水器'],
 ['chef','炊烟袅袅','cooked',6,'pot','从锅中取出 6 道料理'],
 ['earth','搬山填海','laid',12,'sod1','铺设 12 块地皮'],
 ['dig','挖到深处','digs',16,'shovel','铲地或开沟 16 次'],
 ['pan','沙里淘金','washed',3,'gold','在活水沟淘出 3 份金块'],
 ['fish','愿者上钩','fish',5,'rod','钓上 5 条鱼'],
 ['prism','萤光折射','prisms',1,'lamp','给灯装上棱镜'],
 ['breaker','拆旧建新','dismantled',5,'hammer','拆掉建筑或破坏巢穴 5 次'],
 ['fight','守住营地','kills',5,'spear','击败 5 个敌人'],
 ['season','走过四季','days',12,'night','见证第一年结束'],
 ['veteran','岁月有痕','days',24,'tent','世界度过两年'],
 ['complete','荒野开拓者','finished',quests.length,'star','完成全部任务']
]
const shared=new Set(['lodge','supplies','firstTree','lit','tilled','sown','wetCrop','picked','storage','bench','pump','heads','irrigated','pot','cooked','lab','automated','variety','village','altar','days'])
export const teamGoal=q=>shared.has(q[2])
export function tracked(d){
 const b=d.stats.book
 return quests.find(q=>q[0]===b.pin&&!b.done[q[0]])||quests.find(q=>!b.done[q[0]])
}
export function journal(d,{stow,fx,sound,msg}){
 const {stats:s,w,inv}=d
 const b=s.book??={done:{},awards:{},claimed:{},values:{}}
 const v=b.values
 // Historical builds do not have per-tile counters. Count only live buildings,
 // once. Never award a wild settlement as a house built by the player.
 const history=w.eco.farm??={}
 if(!history.scanned){
  history.scanned=1
  for(const o of Object.values(w.nodes)){
   if(['tent','chest','vault','cellar','bench','pot','pump','lab','altar','campfire','fire'].includes(o.t))history[o.t]??=1
   if(o.t==='bed'||o.t==='ripe'){
    history.tilled??=1
    if(o.crop){history.sown??=1;if(o.moist>0)history.wetCrop=1}
   }
  }
 }
 const peak=(k,n)=>v[k]=Math.max(v[k]||0,n||0)
 function update(announce=true,save=true){
  const f=w.eco.farm||{}
  if(inv.stick||inv.axe||s.chopped)v.sticks=1
  if(inv.flint||inv.axe||s.chopped)v.flints=1
  // A group can divide the first tools and gathering. Only the starter
  // objectives are pooled. The ten-tree badge stays personal.
  if(v.sticks)f.foundStick=1
  if(v.flints)f.foundFlint=1
  if(s.chopped)f.firstTree=1
  peak('supplies',(f.foundStick||0)+(f.foundFlint||0))
  peak('lit',s.fires||f.campfire||f.fire)
  peak('storage',f.chest||f.vault||f.cellar)
  peak('village',f.pigHouse||f.hareHouse)
  peak('variety',Object.keys(crops).filter(id=>f['crop_'+id]).length)
  peak('days',Math.floor(d.time/DAY));peak('fish',d.log.landed)
  const day=Math.floor(d.time/DAY)+1,news=[]
  for(const [list,record,title] of [[quests,b.done,'任务完成'],[badges,b.awards,'成就解锁']]){
   for(const [id,label,key,n] of list){
    peak(key,shared.has(key)?f[key]:s[key])
    if(!record[id]&&v[key]>=n){record[id]=day;news.push(title+' · '+label)}
   }
   if(list===quests)v.finished=Object.keys(b.done).length
  }
  if(news.length&&announce){
   msg(news[0]+(news.length>1?'　+'+(news.length-1):''));if(save)fx('save')
  }
 }
 function trackQuest(id){
  const b=d.stats.book
  if(!quests.some(q=>q[0]===id)||b.done[id])return false
  b.pin=id;fx('save');return true
 }
 function claimQuest(id){
  const b=d.stats.book
  const entry=quests.find(q=>q[0]===id)
  if(!entry||d.dead||b.claimed[id]||!b.done[id])return false
  b.claimed[id]=true
  stow(...entry[6]);sound('pickup');fx('save');return true
 }
 update(false)
 return {update,trackQuest,claimQuest}
}
