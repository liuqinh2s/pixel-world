import {hash} from './world.js'

export const DAY=210, DAYS_PER_SEASON=3, PERIOD=DAY/5
export const seasonNames=['春','夏','秋','冬']
export const weatherNames={sun:'晴',rain:'雨',storm:'雷雨',cloud:'阴',snow:'雪',heavySnow:'大雪'}
const patterns=[
 ['sun','cloud','rain','cloud','sun','rain'],
 ['sun','sun','storm','cloud','sun','cloud'],
 ['sun','sun','cloud','rain','cloud','sun'],
 ['snow','cloud','sun','heavySnow','snow','cloud']
]
export function climate(data,when=data.time){
 const days=Math.floor(when/DAY),index=Math.floor(when/PERIOD),slot=index%5
 const season=(Math.floor(days/DAYS_PER_SEASON)+data.firstSeason)%4
 const cycle=patterns[season]
 let i=days%3===0?slot:(Math.floor(hash(days,13,data.w.seed)*cycle.length)+slot)%cycle.length
 const weather=cycle[i],wet=weather==='rain'||weather==='storm',snow=weather==='snow'||weather==='heavySnow'
 const cold=season===3,hot=season===1&&weather==='sun'&&when%DAY<121
 return {season,weather,wet,snow,cold,hot,seasonDay:days%DAYS_PER_SEASON+1}
}

export const crops={
 veg:{name:'胡萝卜',seed:'carrotSeed',time:74,likes:[0,2],yield:3,source:'割草得到，收获时也会留种'},
 tomato:{name:'番茄',seed:'tomatoSeed',time:90,likes:[0,1],yield:4,source:'用杂种子试种或用水选槽筛种'},
 corn:{name:'玉米',seed:'cornSeed',time:112,likes:[1,2],yield:4,source:'用杂种子试种或用水选槽筛种'},
 pumpkin:{name:'南瓜',seed:'pumpkinSeed',time:128,likes:[2],yield:3,source:'用杂种子试种或用水选槽筛种'},
 turnip:{name:'雪萝卜',seed:'turnipSeed',time:82,likes:[3,0],yield:3,source:'用杂种子试种或用水选槽筛种'}
}
// The field panel and inventory use the same harvest, including pollination.
export function harvestFor(bed){
 const crop=crops[bed.crop],bonus=bed.pollinated?1:0
 return {count:crop.yield+bonus,seeds:1+bonus}
}
export const treeSeeds={acorn:'oak',cone:'pine',wing:'maple',catkin:'birch'}
export const seedNames={acorn:'橡实',cone:'杉果',wing:'枫翅果',catkin:'桦树种'}
for(const c of Object.values(crops))seedNames[c.seed]=c.name+'种子'
export const ingredients=['perch','carp','moonfish','fruit','mush','herb',...Object.keys(crops)]
// A pot takes exactly four ingredients. Matching is independent of slot order.
export const dishes={
 preserve:{name:'野莓果酱',cost:{fruit:2,herb:1},effect:[56,5,18],time:7},
 tea:{name:'花果凉茶',cost:{fruit:1,herb:1},effect:[32,8,38],time:5,cool:100},
 broth:{name:'菌菇浓汤',cost:{mush:2,veg:1},effect:[60,24,9],time:9,warm:100},
 salad:{name:'田园沙拉',cost:{tomato:1,veg:1,herb:1},effect:[48,18,22],time:5,cool:85},
 bisque:{name:'金瓜甜羹',cost:{pumpkin:2,corn:1,fruit:1},effect:[76,20,20],time:12,warm:125},
 chowder:{name:'玉米烩菇',cost:{corn:1,mush:1,tomato:1},effect:[70,15,16],time:10},
 borscht:{name:'红烩双根',cost:{tomato:2,veg:1,turnip:1},effect:[58,30,18],time:8,warm:90},
 snowSoup:{name:'雪地暖锅',cost:{turnip:2,mush:1,pumpkin:1},effect:[72,35,15],time:12,warm:160},
 compote:{name:'冰露果饮',cost:{turnip:1,fruit:1,tomato:1},effect:[49,10,22],time:6,cool:135},
 fishPot:{name:'湖岸鱼汤',cost:{perch:1,veg:1,mush:1},effect:[79,32,18],time:9,warm:140},
 fishRoast:{name:'酸甜烤鲤',cost:{carp:1,fruit:2,herb:1},effect:[70,26,28],time:7},
 moonStew:{name:'月光清露',cost:{moonfish:1,herb:2,fruit:1},effect:[62,25,52],time:6,cool:180},
 mash:{name:'炖杂蔬',effect:[40,7,4],time:7}
}
export function matchDish(slots){
 if(!Array.isArray(slots)||slots.length<2||slots.length>4||!slots.every(k=>ingredients.includes(k)))return null
 return Object.keys(dishes).find(k=>{
  const cost=dishes[k].cost
  return cost&&Object.values(cost).reduce((a,b)=>a+b,0)===slots.length&&Object.entries(cost).every(([id,n])=>slots.filter(i=>i===id).length===n)
 })||(slots.length>=3?'mash':null)
}
export function growthRate(o,env){
 const c=crops[o.crop]
 if(!c)return 0
 const climateFactor=c.likes.includes(env.season)?1.28:env.cold?.42:.84
 return climateFactor*(env.wet||o.moist>0?1.35:env.hot?.56:.82)
}
