// All indices below are stable save IDs. Append styles instead of reordering them.
export const parts={
 jaw:['圆脸','尖下巴','方脸'],eyes:['黑豆眼','圆眼','细眼','笑眼','垂眼'],cheek:['自然','腮红','雀斑','小痣','鼻贴','胡茬'],
 hair:['栗子短卷','清爽短发','齐刘海','高马尾','披肩发','双辫子','蓬松卷发','寸头','光头'],
 hat:['不戴','雏菊发夹','羽毛草帽','兔耳兜帽','灯芯帽','大蝴蝶结','贝雷帽','森林芽'],
 glasses:['不戴','圆框','方框','单片镜'],
 shirt:['背带裙','旅行斗篷','工装背带','短夹克','水手衫','花园围裙','针织衫','条纹衫'],
 legs:['短裤','长裤','百褶裙','长筒袜'],shoes:['小皮鞋','短靴','帆布鞋','绑带靴'],
 scarf:['不系','小领巾','蝴蝶结','长围巾'],bag:['不背','小书包','远行包','藤篮','邮差包']
}
const dye=['湖蓝','松绿','蜂蜜','莓红','葡萄','薄荷','杏白','夜蓝','橘子','樱粉','栗棕','嫩芽','天蓝','石墨','丁香','浅沙']
export const colors={
 skin:['奶油','杏仁','小麦','蜂糖','焦糖','古铜','栗褐','黑檀'],iris:['墨棕','琥珀','蓝','绿','紫','红棕'],
 hairColor:['栗色','夜黑','亚麻','暖棕','银灰','酒红','粉樱','蓝灰','松绿','紫藤','浅金','白霜'],
 topColor:dye,legColor:dye,hatColor:dye,shoeColor:dye,bagColor:dye,scarfColor:dye
}
export const dyes=[
 '29314b 324e70 487ca1 77bed0','163949 1a4c55 387573 3e9088','a54a24 d27326 f4a330 fed053',
 '72243a 982936 e53930 ff7240','3c2a50 634474 92629c d090ce','1b5157 348379 64bb94 b7e592',
 '98604c f2b988 ffdcaa fff6d9','1e2337 29314b 324e70 53769b','91372c c24b25 f77936 ffbb55',
 '983750 c65866 f38888 ffc19c','532c36 74373a a75635 d5914b','35503c 587536 94b03f d2dd75',
 '204464 316b9d 67aecd a6e7e7','241e32 303044 4a4e62 79808b','64416a 87629d b28bcf e2bbda','804835 af7043 d5975a ffda8d'
].map(a=>a.split(' '))
export const skins=['f2a188 ffd7b1 fff0cf ffaaa1','e99465 ffd197 ffe4b1 ffa075','cc7551 f1aa71 ffd394 f88065','b46046 de9056 f5b671 e86e51','944537 bf6845 e5935b d05842','773636 9d4d38 c87448 cb4a38','572b36 783b32 a65840 b3483c','3c2430 5a3233 7e453a ab4637'].map(a=>a.split(' '))
export const hairs=['532c36 74373a 9e4933 c36137 ee8b47','211d32 252235 2b2e40 34394e 48566a','825039 af7240 d7984d f0bc5f ffda8c','472537 633139 823d31 a55734 c27a4d','484052 685967 948790 bfb3ac fde2b6','451f38 67233c 8d2b46 bd4048 ef694f','7d3848 a84c5e d36572 f79791 ffc3a6','253049 36405e 475880 677da9 9fb1d8','1a3742 214954 2b6465 4b8b78 79b890','43264a 5c3661 7b4a81 a06fa2 cb8cc0','9a533e b86c34 e19f30 ffc949 fff08e','645060 88747b b5a7a2 e6d9cf fff7da'].map(a=>a.split(' '))
export const irises=['301f2c','8d4b24','25528b','1e6150','663373','7f2930']
export const keys=Object.keys({...parts,...colors})
export const maxLooks=6
export const count=k=>(parts[k]||colors[k]).length
export const baseLook=Object.freeze({jaw:0,eyes:0,skin:1,iris:0,cheek:1,hair:0,hairColor:0,hat:1,hatColor:6,glasses:0,shirt:0,topColor:0,legs:0,legColor:7,shoes:0,shoeColor:10,scarf:1,scarfColor:3,bag:1,bagColor:10})
const themes=[
 ['雏菊发夹',{}],
 ['湖畔草帽',{hair:1,hairColor:1,hat:2,hatColor:2,shirt:1,topColor:1,legs:1,bag:2,shoes:1}],
 ['兔耳兜帽',{hat:3,hatColor:6,shirt:2,topColor:2,scarf:3}],
 ['林间信使',{hair:3,hairColor:3,hat:6,hatColor:1,shirt:3,topColor:11,legs:1,legColor:10,shoes:3,scarfColor:2,bag:4}],
 ['海边水手',{hair:2,hairColor:7,hat:4,hatColor:0,shirt:4,topColor:6,scarfColor:0,shoes:2,shoeColor:0,bag:0}],
 ['莓果花匠',{hair:5,hairColor:2,hat:5,hatColor:3,shirt:5,topColor:9,legs:3,scarf:2,scarfColor:3,bag:3,bagColor:15}]
]
export const sets=themes.map(([label,values])=>({label,look:{...baseLook,...values}}))
export function readLook(value){
 const look={...baseLook}
 for(const k of keys)if(Number.isInteger(value?.[k])&&value[k]>=0&&value[k]<count(k))look[k]=value[k]
 return look
}
export const sameLook=(a,b)=>keys.every(k=>a[k]===b[k])
export const readCloset=list=>Array.from({length:maxLooks},(_,i)=>Array.isArray(list)&&Number.isInteger(list[i]?.shirt)?readLook(list[i]):null)
export function preset(value,index,withHair=true){
 const next={...sets[index].look}
 for(const key of ['skin','eyes','iris','jaw','cheek',...withHair?[]:['hair','hairColor']])next[key]=value[key]
 return next
}
export function shuffleLook(value,tab,withHair=true){
 const keysToRoll=[['hat','shirt','legs','bag','scarf','shoes','glasses',...withHair?['hair','hairColor']:[]],['jaw','skin','cheek','eyes','iris'],['hair','hairColor'],['shirt','legs','bag','scarf','shoes','hat','glasses'],Object.keys(colors).slice(2)][tab]
 const next={...value}
 for(const k of keysToRoll)next[k]=Math.floor(Math.random()*count(k))
 if(tab===0||tab===3){
  const color=Math.floor(Math.random()*dyes.length),accent=[2,3,5,6,10,15][Math.floor(Math.random()*6)]
  Object.assign(next,{topColor:color,scarfColor:accent,hatColor:next.hat===2?2:next.hat===3?6:accent,shoeColor:10,bagColor:10,legColor:7})
  if(Math.random()<.65)next.glasses=0
 }
 return next
}

// Older clients write the entire player again on pagehide. A separate record
// made only by an explicit outfit change protects it from those autosaves.
export function restoreStyle(data,record){
 if(!record||!data)return false
 let value
 try{value=JSON.parse(record)}catch{return false}
 if(value?.seed!==data.w.seed||!Number.isInteger(value.look?.shirt)||!Array.isArray(value.closet))return false
 const look=readLook(value.look),closet=readCloset(value.closet)
 if(sameLook(data.p.look,look)&&JSON.stringify(data.p.closet)===JSON.stringify(closet))return false
 Object.assign(data.p,{look,closet})
 return true
}
