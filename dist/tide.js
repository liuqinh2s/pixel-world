import {key} from './world.js'

export const rinseTime=24
export const radius=o=>o.prism?3.7:2.3
export const running=(w,c)=>!!(c?.linked&&c.water&&!w.eco.ice)
export const hasPan=c=>Number.isFinite(c?.rinse)
export function panStatus(w,c){
 if(!c)return '在湖岸连铲两次，挖一条引水沟'
 if(c.rinse===0)return '有金砂了 · 空手点沟收金'
 if(w.eco.ice)return '封冻停工 · 开春后水流恢复'
 if(!running(w,c))return '沟渠缺活水 · 沿直边挖通湖泊'
 if(hasPan(c))return '淘洗中 · 还要 '+Math.ceil(c.rinse)+' 秒'
 return '拿 2 碎石点沟淘金 · 24 秒后收取'
}
export function sediment(w,x,y,c,n,patch,pulse){
 if(!running(w,c)||!(c.rinse>0))return
 c.rinse=Math.max(0,c.rinse-n)
 if(c.rinse)return
 for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
  const k=key(a,b)
  if(!w.tiles[k]||w.tiles[k]===8||w.eco.cuts[k])continue
  const s=patch(a,b)
  s.humus=Math.max(s.humus,Math.min(48,s.humus+16))
 }
 pulse(x,y,'perfect')
}
const ink='#312337'
export function drawSieve(g,x,y,c,t,reduce){
 const ready=c.rinse===0
 g.ellipse(x,y+3,10,4,'#1f535a')
 g.ellipse(x,y,10,5,ink)
 g.ellipse(x,y-1,9,4,'#f8c174')
 g.ellipse(x,y-1,8,3,'#885049')
 g.ellipse(x,y-1,7,2,ready?'#6f4135':'#42777d')
 for(let i=-1;i<=1;i++){
  const X=x+i*4,Y=y-(i?1:0)
  g.box(X-1,Y-2,3,3,ready?'#e68a28':'#454559')
  g.box(X-1,Y-2,2,2,ready?'#ffdd53':'#acb4af')
  g.dot(X-1,Y-2,'#fff6ca')
 }
 if(ready){
  const h=reduce?0:Math.round(Math.sin(t*5))
  g.box(x-2,y-12+h,5,1,'#ffce49')
  g.box(x,y-15+h,1,7,'#ffce49')
  g.box(x-1,y-13+h,3,3,'#fff7c4')
 }else{
  g.box(x-8,y+5,16,3,ink)
  g.box(x-7,y+6,Math.floor(14*(1-c.rinse/rinseTime)),1,'#7ae1de')
 }
}
export function starGlow(g,x,y,t,reduce){
 for(let i=0;i<5;i++){
  const a=i*1.257+(reduce?0:t*1.6),u=x+Math.cos(a)*11,v=y+Math.sin(a)*5
  g.box(u-1,v,3,1,'#65dcfb');g.box(u,v-1,1,3,'#c7fff3')
 }
 g.ellipse(x,y,4,4,'#345984');g.ellipse(x,y,3,3,'#55d8ec')
 g.box(x-2,y,5,1,'#fffce4');g.box(x,y-3,1,7,'#e9ffff')
}
