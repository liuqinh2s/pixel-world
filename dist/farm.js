// Farm machines use the same integer world cells as irrigation ditches. The
// simulation owns the entire harvest transaction, including full-box checks.
import {footprint} from './homestead.js'
import {at,cell,dirs,key,hash} from './world.js'
import {running} from './tide.js'
import {boxSize} from './arsenal.js'
import {chestGrid,limit} from './packs.js'
import {crops,harvestFor} from './seasons.js'
import {datesFor} from './pantry.js'

export const farmNames={pump:'水轮泵',pipe:'输水管',sprayer:'洒水器',rotor:'旋臂洒水器',reaper:'自动收种机'}
export const farmPlans={
 pump:{table:true,cost:{board:2,cut:1,rope:2},desc:'放在湖或活水沟的岸边，水轮带动抽水。冬季封冻停机。'},
 pipe:{table:true,cost:{wood:3,stick:1},qty:2,desc:'每次做两节。沿直边拖动铺设，能转弯、分流和穿行。'},
 sprayer:{table:true,cost:{stone:3,wood:2,gold:1},desc:'用管道接到水泵，自动浇灌周围 3×3 格农田。'},
 rotor:{table:2,cost:{cut:2,board:2,circuit:1},desc:'管网供水，浇灌周围 5×5 格农田。'},
 reaper:{table:2,cost:{board:3,gear:1,circuit:1},desc:'紧挨箱子放置。自动采收周围 5×5 格，留一颗种子复种，余下全部入箱。'}
}
export const sprinklerRange={sprayer:1,rotor:2}
const sides=dirs.slice(0,4)
const port=t=>t==='pipe'||t==='pump'||!!sprinklerRange[t]
export const shore=(w,x,y)=>sides.some(([i,j])=>{
 const c=w.eco.cuts[key(x+i,y+j)]
 return c?!!c.linked:!cell(w,x+i,y+j)
})
// A late-game ward or lighthouse can distribute water only if an actual
// pressurised line reaches a side of its base.
export const supplied=(w,pos)=>!!pos&&(pos.t==='lodge'?footprint.slice(0,6).some(([x,y])=>fed(w,{x:pos.x+x,y:pos.y+y})):fed(w,pos))
const fed=(w,pos)=>sides.some(([i,j])=>{
 const a=at(w,pos.x+i,pos.y+j)
 return (a?.t==='pipe'||a?.t==='pump')&&a.flow&&!a.burn
})
export function thinWild(w){
 // Never change the historical seed generator used by map deltas.
 for(const [id,a] of Object.entries(w.nodes)){
  if(!['berry','mush'].includes(a.t))continue
  if(a.x===-1&&a.y===1||a.x===1&&a.y===4)continue
  if(hash(a.x,a.y,w.seed+281)<.68)delete w.nodes[id]
 }
}
export const farmStats=w=>w.eco.farm??={}
export function milestone(w,id,n=1){
 const s=farmStats(w);s[id]=(s[id]||0)+n
}
function around(w,o,r,fn){
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
  const a=at(w,o.x+i,o.y+j)
  if(a&&!a.burn)fn(a)
 }
}
export function plumb(w,devices=Object.values(w.nodes).filter(o=>port(o.t))){
 const queue=[]
 for(const o of devices){
  if(!port(o.t))continue
  o.flow=false;o.mask=0
  if(o.burn)continue
  sides.forEach(([i,j],b)=>{
   const a=at(w,o.x+i,o.y+j)
   if((port(a?.t)||['lodge','masonry','bench','lab','altar','pot','sprinkler','cage','pigHouse','hareHouse','fishHouse'].includes(a?.t))&&!a.burn)o.mask|=1<<b
  })
  if(o.t==='pump'&&!w.eco.ice&&sides.some(([i,j])=>{
   const c=w.eco.cuts[key(o.x+i,o.y+j)]
   return c?running(w,c):!cell(w,o.x+i,o.y+j)
  })){o.flow=true;queue.push(o)}
 }
 // A sprinkler is a terminal. Only pumps and pipes carry water onward.
 for(let head=0;head<queue.length;head++){
  const o=queue[head]
  for(const [i,j] of sides){
   const a=at(w,o.x+i,o.y+j)
   if(!a||!port(a.t)||a.t==='pump'||a.burn||a.flow)continue
   a.flow=true
   if(a.t==='pipe')queue.push(a)
  }
 }
}
// Work on copies so that the extra seed from pollination cannot cause a
// partial deposit. Existing fruits keep their original spoilage dates.
function deposit(d,box,goods){
 const rows=chestGrid(box).map(r=>r?{...r,fresh:r.fresh?.slice()}:null)
 if(rows.filter(Boolean).length!==box.contents?.length)return false
 const cold=box.t==='cellar'
 for(let [id,n] of goods){
  while(n>0){
   let r=rows.find(row=>row?.id===id&&row.n<limit(id))
   if(!r){
    const i=rows.indexOf(null)
    if(i<0)return false
    rows[i]=r={id,n:0,cell:i}
   }
   const qty=Math.min(n,limit(id)-r.n)
   const dates=datesFor(d,{id,n:qty},cold)
   if(dates){
    if(!r.n)r.fresh=[]
    datesFor(d,r,cold).push(...dates)
    r.fresh.sort((a,b)=>a-b)
   }
   r.n+=qty;n-=qty
  }
 }
 box.contents=rows.flatMap((r,cell)=>r?[{...r,cell}]:[])
 return true
}
function reap(d,o,fx){
 const w=d.w,boxes=sides.map(([i,j])=>at(w,o.x+i,o.y+j)).filter(a=>boxSize[a?.t]&&a.t!=='lodge'&&!a.burn)
 o.state=boxes.length?'wait':'box'
 if(!boxes.length)return
 around(w,o,2,a=>{
  if(a.t!=='ripe'||o.state==='run')return
  const {count,seeds}=harvestFor(a),id=a.crop
  if(!boxes.some(box=>deposit(d,box,[[id,count],[crops[id].seed,seeds-1]]))){o.state='full';return}
  o.state='run';o.last=d.time
  a.t='bed';a.growth=0;delete a.pollinated;delete a.raided
  milestone(w,'automated');milestone(w,'picked');milestone(w,'crop_'+id)
  fx('burst',{x:a.x,y:a.y,t:'collect'})
 })
}
export function farmTick(d,nodes,fx){
 const w=d.w,devices=nodes.filter(o=>farmNames[o.t])
 if(!devices.length)return
 plumb(w,devices)
 let flowing=0
 for(const o of devices){
  if(o.burn)continue
  if(o.t==='reaper'){reap(d,o,fx);continue}
  if(!sprinklerRange[o.t]||!o.flow)continue
  flowing++
  around(w,o,sprinklerRange[o.t],a=>{
   if(a.t!=='bed'&&a.t!=='ripe')return
   a.moist=65
   if(a.crop)farmStats(w).irrigated=1
  })
 }
 const s=farmStats(w);s.heads=Math.max(s.heads||0,flowing)
}
export function machineTip(w,o){
 if(o.t==='reaper')return ({box:'紧挨箱子摆放 · 斜角不相连',full:'箱子已满 · 作物仍在田里',run:'已入箱并复种',wait:'等待周围 5×5 格的作物成熟'})[o.state]||'紧挨箱子，收种周围 5×5 格'
 if(w.eco.ice)return '水面封冻 · 解冻后自动供水'
 if(o.t==='pump')return o.flow?'水轮运转中 · 沿直边接输水管':'缺水 · 接通湖水或引水沟'
 if(!o.flow)return '缺水 · 沿直边用管道连到岸上水泵'
 if(o.t==='pipe')return '水流畅通 · 可连喷头、工坊和焖煮炉，夜间能挡霜风'
 return '正在灌溉 · 覆盖 '+(o.t==='rotor'?'5×5':'3×3')+' 格'
}
