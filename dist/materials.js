import {hash,cell} from './world.js'

export const materials={
 stick:'树枝',flint:'燧石',rush:'芦苇秆',gold:'金块',board:'木板',rope:'绳子',cut:'石砖',paper:'滤纸',circuit:'控水芯',
 gear:'齿轮',ice:'冰块',comb:'蜂巢块',sprinkler:'水雾塔',lab:'潮轮工坊',campfire:'营火',
 seed:'杂种子',bird:'小雀',trap:'风籽网',cage:'水选槽',manure:'粪肥',deck:'栈桥',veil:'蜂帽'
}
export const plans={
 rope:{cost:{fiber:2},table:true,desc:'将两把干草捻成绳，捆扎工具和框架。'},
 board:{cost:{wood:3},table:true,desc:'木料锯成板件。在风车锯坊能节省一根木材。'},
 cut:{cost:{stone:3},table:true,desc:'三份碎石切成一块石砖。'},
 paper:{cost:{rush:2,fiber:1},table:true,desc:'把芦苇和干草打浆压成滤纸。'},
 circuit:{cost:{gold:1,cut:1,flint:1},table:true,desc:'将金线和燧石嵌进石砖，控制机器的启停。'},
 lab:{cost:{board:3,cut:2,circuit:1,rope:1},table:true,desc:'制作收种机与精密设备。给营造台接水，也可先试制水选槽和温室。'},
 sprinkler:{cost:{gear:1,cut:2,ice:4,pipe:1},table:2,desc:'开机后喷雾扑灭四格内的火苗。接入水管可省下全部燃料。'},
 campfire:{cost:{fiber:2,wood:1},desc:'临时照明。燃尽消失。普通燃料分批添入，烧装备过旺会溅出火星。'},
 trap:{cost:{stick:2,rope:1,rush:2},table:true,desc:'风吹过网面，每半天截留两颗杂种子。空手收取。'},
 cage:{cost:{board:1,paper:1,cut:1},table:2,desc:'临水筛一颗杂种子，得到当季种子。接通水管可得两颗。'},
 veil:{cost:{silk:2,rush:2,herb:1},table:true,desc:'点自己戴上，抵挡八次蜂蜇。'}
}
export const source={
 stick:'捡枯枝',flint:'捡碎石或采矿',rush:'割芦苇',gold:'敲金纹矿、或拿 2 碎石点引水沟淘金',wood:'用斧头砍树',stone:'捡碎石或开采岩石',fiber:'割草丛',
 gear:'敲嵌有齿轮的遗迹石',ice:'敲冰蓝矿石，或冬天凿冰面',charcoal:'收取烧焦的残桩',
 comb:'用斧拆野蜂巢',bee:'晴天网捕野蜂',honey:'采蜂箱或拆野巢',silk:'晴天从蜘蛛巢抽丝',wool:'白天靠近帆角鹿，拿梳绒耙点落绒',
 feather:'走近潮贝滩的潮羽鸥，或击退赤翎鸢',seed:'小雀起飞后捡取',firefly:'黄昏在暗处芦苇边挥网',shell:'拾潮贝滩',herb:'采雏菊',fruit:'摘浆果',
 board:'精炼木材',cut:'精炼碎石',circuit:'组合金块、石砖和燧石',rope:'精炼干草',paper:'压制芦苇秆和干草'
}
// Veins are a property of the original coordinate, even in existing saves.
export function vein(w,x,y){
 if(x===-2&&y===-4)return 'gear'
 if(x*x+y*y<30)return 'gold'
 const r=hash(x,y,w.seed+404),ridge=cell(w,x,y)===5
 return r<(ridge?.34:.15)?'ice':r<(ridge?.48:.27)?'gear':r<.81?'gold':'flint'
}
export const veinNames={gold:'金纹矿石',gear:'遗迹石',ice:'冰蓝矿石',flint:'燧石岩'}
