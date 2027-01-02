// Combat, outfit and storage share one recipe catalogue. The third branch
// trades marsh and cavern spoils for light and protection on long trips.
export const weapons={
 hand:[10,1.22,.63],axe:[23,1.36,.58],pick:[19,1.38,.65],shovel:[16,1.45,.63],
 club:[19,1.42,.52],spear:[32,1.87,.57],sabre:[43,1.48,.42],thorn:[46,2.26,.76],
 sling:[24,5,.79,'stone'],bow:[41,6.6,.7,'arrow'],ember:[54,6,.83,'mind']
}
export const armor={
 pack:{slot:'body',space:8},hauler:{slot:'body',space:12},bark:{slot:'body',guard:.62},
 scale:{slot:'body',guard:.78},ward:{slot:'body',guard:.72},helm:{slot:'head',guard:.54},
 miner:{slot:'head',light:3.2},cowl:{slot:'head',winter:true},hood:{slot:'head',light:4.6,guard:.3}
}
export const boxSize={lodge:15,cellar:12,chest:10,vault:20}
export const newNames={hide:'兽皮',fang:'獠牙',barb:'螯刺',chitin:'甲壳',gland:'腺体',meat:'生肉',roast:'烤肉',darkMeat:'异兽肉',splint:'骨片',hand:'空手'}
export const origins={
 hide:'野兔或帆角鹿',fang:'洞蝠或帆角鹿',barb:'用水壶冷却沸泉，或击退沸泉蟹',chitin:'击败林蛛或沸泉蟹',gland:'击败林蛛',meat:'野兔、潮羽鸥或帆角鹿',darkMeat:'林蛛、洞蝠或沸泉蟹',splint:'潮羽鸥、鼹鼠或野兔',roast:'用石灶烤肉',
 bench:'随身制作，放在陆地',lab:'在营造台研制',altar:'在潮轮工坊研制',mush:'采蘑菇',honey:'蜂巢或蜂箱',veg:'收获胡萝卜',seed:'风籽网每半天收两颗，也可在小雀起飞后捡取',bird:'可在风籽网放飞',carrotSeed:'割草、收获或在育种温室留种',lure:'用彩贝制作'
}
const item=(label,cost,table,desc,life)=>({label,cost,table,desc,...(life?{life}:{})})
export const arms={
 club:item('硬木棒',{stick:2,fiber:1},0,'打断林蛛或洞蝠的蓄力，间隔 2 秒。',32),
 sling:item('投石索',{stick:2,fiber:3,flint:1},0,'每发消耗一块碎石，能把敌人引离巢穴。',26),
 spear:item('燧石矛',{wood:1,flint:2,fiber:1},1,'长距离突刺，抢在敌人出手前退开。',90),
 bow:item('猎弓',{stick:4,rope:2,silk:2},1,'每次消耗一支箭，射程六格半。',64),
 sabre:item('嵌骨刀',{gold:2,splint:2,hide:1},2,'快斩，适合穿甲近身。',110),
 thorn:item('棘鞭',{barb:1,rope:2,stick:2},2,'横扫，连带击中前方的敌人。',82),
 ember:item('星火杖',{star:2,barb:1,gold:2},3,'耗 3 精神，命中后照亮落点 9 秒。',80),
 pack:item('帆布背包',{fiber:5,stick:3},1,'身体 · 增加 8 格。换甲时背包连同扩展格落地。',1),
 hauler:item('猎户行囊',{hide:3,silk:2,rope:2},2,'身体 · 增加 12 格，行走稍慢。',1),
 bark:item('树皮甲',{board:1,rope:1,rush:2},1,'身体 · 减伤 62%。与背包共用位置。',240),
 scale:item('鳞甲',{chitin:4,hide:1,rope:2},2,'身体 · 减伤 78%。',440),
 helm:item('硬皮盔',{hide:1,rope:1,cut:1},2,'头部 · 减伤 54%，头身合计最多 80%。',210),
 miner:item('矿灯帽',{firefly:2,hide:1,board:1},2,'头部 · 照亮身边，双手可用工具。夜间消耗灯油。',420),
 cowl:item('绒耳帽',{wool:3,silk:2},1,'头部 · 抵御冬寒，寒天消耗耐久。',550),
 hood:item('夜巡兜帽',{star:2,wool:2,silk:1},3,'头部 · 大范围照明，减伤 30%。黄昏和夜间消耗耐久。',640),
 ward:item('护心衣',{star:2,hide:2,chitin:3},3,'身体 · 减伤 72%，受致命一击时碎裂，恢复 35 点生命。',420)
}
export const extra={
 arrow:{...item('羽箭',{stick:2,flint:1},1,'一次制成六支，搭配猎弓。'),qty:6},
 chest:item('储物箱',{board:1,stick:2},1,'存放 10 格物品。拖动换格，长按拆分，点「存入同类」快速补货。'),
 cellar:item('冰窖',{cut:2,ice:4,rush:2},2,'储藏 12 格。保鲜时间延长至四倍，取出后正常消耗。'),
 vault:item('包边大箱',{board:4,cut:2,gold:2},2,'存放 20 格物品。'),
 rack:item('练习草靶',{wood:2,fiber:3},0,'放在空地，点它练习攻击。近战练习不损耗武器。'),
 poultice:item('止血敷药',{gland:1,herb:1},0,'手持点自己，恢复 24 点生命。'),
 altar:item('星图仪',{cut:3,fang:1,chitin:2,circuit:1},2,'在附近用萤火与异兽材料研习星纹。'),
 star:item('蓝萤晶',{firefly:1,darkMeat:1,gold:1},3,'制作星纹装备，或在营地萤灯中嵌入一颗，照亮水沟也能养萤。'),
 flask:item('凝血药',{gland:2,honey:1,star:1},3,'恢复 70 点生命和 20 点精神。')
}
export const tierNames=['随手做','营造台','潮轮工坊','星图仪']
export const stationTier={bench:1,lab:2,altar:3}
export const provisions={meat:[14,-4,-5],roast:[27,9,0],darkMeat:[18,-9,-12],poultice:[0,24,0],flask:[0,70,20]}
export const labelMap=Object.fromEntries(Object.entries(extra).map(([k,v])=>[k,v.label]))
export const lampRadius=p=>armor[p.worn?.head?.id]?.light||0
