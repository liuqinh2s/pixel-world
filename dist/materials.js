import {hash,cell} from './world.js'

export const materials={
 stick:'树枝',flint:'燧石',rush:'芦苇秆',gold:'金块',board:'木板',rope:'绳子',cut:'石砖',paper:'莎草纸',circuit:'电子元件',
 gear:'齿轮',ice:'冰块',comb:'蜂巢块',sprinkler:'雪球灭火器',lab:'蒸汽炼金炉',campfire:'营火',
 seed:'杂种子',bird:'小雀',trap:'捕鸟陷阱',cage:'鸟笼',manure:'粪肥',deck:'栈桥',veil:'蜂帽'
}
export const plans={
 rope:{cost:{fiber:3},table:true,desc:'搓紧三把干草，给捕虫网、帐篷和蜂帽扎结。'},
 board:{cost:{wood:4},table:true,desc:'锯四根木材，制成蜂箱或蒸汽炼金炉的板件。'},
 cut:{cost:{stone:3},table:true,desc:'三份碎石切成一块石砖。'},
 paper:{cost:{rush:4},table:true,desc:'压制芦苇秆，糊鸟笼用。'},
 circuit:{cost:{gold:2,cut:1},table:true,desc:'用在蒸汽炼金炉和雪球灭火器里。'},
 lab:{cost:{board:4,cut:2,circuit:2},table:true,desc:'解锁二阶配方。造过一次的物品，以后可随身制作。'},
 sprinkler:{cost:{gear:2,ice:15,circuit:2},table:2,desc:'开启后向四格内的烟点和明火投雪球。消耗燃料，可关机。'},
 campfire:{cost:{fiber:3,wood:2},desc:'临时照明。燃尽消失。普通燃料分批添入，烧装备过旺会溅出火星。'},
 trap:{cost:{stick:3,silk:4},table:true,desc:'摆到空地，放一颗杂种子作饵，更容易捉到小雀。'},
 cage:{cost:{gold:6,paper:2,seed:2},table:2,desc:'放入小雀，喂生蔬菜换取对应的种子。'},
 veil:{cost:{silk:8,rope:1},table:true,desc:'点自己戴上，抵挡八次蜂蜇。'}
}
export const source={
 stick:'捡枯枝',flint:'捡碎石或采矿',rush:'割芦苇',gold:'敲金纹矿、拿齿轮去猪人房换，或拿 2 碎石点引水沟淘金',wood:'用斧头砍树',stone:'捡碎石或开采岩石',fiber:'割草丛',
 gear:'敲嵌有齿轮的遗迹石',ice:'敲冰蓝矿石，或冬天凿冰面',charcoal:'收取烧焦的残桩',
 comb:'用斧拆野蜂巢',bee:'晴天网捕野蜂',honey:'采蜂箱或拆野巢',silk:'晴天从蜘蛛巢抽丝',wool:'入夜给熟睡的牦牛剪毛',
 feather:'采有火鸡的果丛，或击退赤翎鸢',seed:'小雀起飞后捡取',firefly:'黄昏在暗处芦苇边挥网',shell:'拾潮贝滩',herb:'采雏菊',fruit:'摘浆果',
 board:'精炼木材',cut:'精炼碎石',circuit:'精炼金块和石砖',rope:'精炼干草',paper:'精炼芦苇秆'
}
// Veins are a property of the original coordinate, even in existing saves.
export function vein(w,x,y){
 if(x===-2&&y===-4)return 'gear'
 if(x*x+y*y<30)return 'gold'
 const r=hash(x,y,w.seed+404),ridge=cell(w,x,y)===5
 return r<(ridge?.34:.15)?'ice':r<(ridge?.48:.27)?'gear':r<.81?'gold':'flint'
}
export const veinNames={gold:'金纹矿石',gear:'遗迹石',ice:'冰蓝矿石',flint:'燧石岩'}
