import {rowingPose} from './inlet.js'
import {drawTraveller} from './lake-art.js'
import {meadowRabbit} from './meadow-fauna.js'

export function hero(g,x,y,p,time,job,fishing,repel=0,wet=false,fed=-1,rain={}){
 const swing=rain.strike
 if(swing)job={tool:swing.id==='shovel'?'spade':swing.id,progress:swing.progress<.46?swing.progress*.64/.46:.64+(swing.progress-.46)*.36/.54,dx:swing.dx,dy:swing.dy,mode:'fight'}
 const eating=job?.mode==='eat',pouring=job?.mode==='pour',lighting=job?.mode==='torch'
 const arm=!eating&&!pouring&&job?.tool,act=!!arm
 const angling=!job&&fishing,free=!job&&!angling
 const row=p.aboard&&!p.stowed?rowingPose(p):null
 const offer=!p.aboard&&free&&fed>=0&&fed<.52&&!p.walking
 // The eating cel turns the shoulders to the camera. Seated legs keep the chair's direction.
 const turn=eating&&!rain.sitting
 const face=row?1:turn?0:angling||offer?1:p.face,flip=turn?false:angling?angling.dx<0:p.flip
 return drawTraveller(g,x,y,time,{
  strike:swing,head:p.worn?.head?.id,body:p.worn?.body?.id,row,lighting:lighting?job.progress:undefined,item:lighting?'torch':free&&!row&&(!p.aboard||rain.item==='rod')?(p.torch>0&&!rain.item?'torch':rain.item):null,point:rain.point,mouth:rain.mouth,chill:rain.chill,wince:rain.wince,
  onMouth:rain.onMouth,onTool:rain.onTool,exhale:rain.exhale,reduced:rain.reduce,
  look:p.look,smile:offer,sitting:rain.sitting,face,flip,walking:free&&!p.aboard&&p.walking,step:p.step*.4,
  angling,offer:offer?fed/.52:undefined,gather:job&&!act&&!eating&&!pouring?job.progress:undefined,
  eat:eating?job.progress:undefined,food:eating?job.item:undefined,
  pour:pouring?job.progress:undefined,filling:pouring&&job.filling,
  throwing:free&&!offer&&!p.walking&&repel>.62,
  umbrella:!!p.umbrella&&free&&!row,storm:rain.storm,reduce:!wet||rain.reduce,onCover:rain.onCover,glow:lighting||p.torch>0&&free,
  axe:act?job.progress:-1,tool:arm,aim:act||pouring?[job.dx,job.dy]:null
 })
}
export function rabbit(g,x,y,b,tm,clock){
 const age=clock-b.since,found=clock-b.found
 meadowRabbit(g,x,y,b,tm,clock)
 const h=found>=0&&found<.86?found:age-.5
 if(b.friend&&h>=0&&h<.86){
  g.grid(x-3,y-(b.running?25:23)-Math.round(8*h),['.rr.rr.','rwwrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#f8444d',w:'#ffebbf'})
 }
}
export function frostWind({line,box},x,y,t,[dx,dy]){
 const d=Math.hypot(dx,dy)||1,u=dx/d,v=dy/d
 for(let i=-3;i<=3;i++){
  const a=Math.round(x-v*i*4),b=Math.round(y-6+u*i*4+Math.cos(t*6+i)*2)
  const len=14+Math.sin(i+t*4)*7
  line(a-u*len,b-v*len,a,b,'#305779',3)
  line(a-u*(len-2),b-v*(len-2)-1,a,b-1,i%2?'#7adbfa':'#c9ffff')
  if(i%2===0){box(a-2,b,5,1,'#fffdeb');box(a,b-2,1,5,'#fffdeb')}
 }
}
