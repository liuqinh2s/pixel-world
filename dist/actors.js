import {rowingPose} from './inlet.js'
import {drawTraveller,drawTruffle} from './lake-art.js'

export function hero(g,x,y,p,time,job,fishing,repel=0,wet=false,fed=-1,rain={}){
 const swing=rain.strike
 if(swing)job={tool:swing.id==='shovel'?'spade':swing.id,progress:swing.progress<.46?swing.progress*.64/.46:.64+(swing.progress-.46)*.36/.54,dx:swing.dx,dy:swing.dy,mode:'fight'}
 const eating=job?.mode==='eat',pouring=job?.mode==='pour',lighting=job?.mode==='torch'
 const arm=!eating&&!pouring&&job?.tool,act=!!arm
 const angling=!job&&fishing,free=!job&&!angling
 const row=p.aboard&&!p.stowed?rowingPose(p):null
 const offer=!p.aboard&&free&&fed>=0&&fed<.52&&!p.walking
 const face=row?1:eating?0:angling||offer?1:p.face,flip=eating?false:angling?angling.dx<0:p.flip
 return drawTraveller(g,x,y,time,{
  strike:swing,head:p.worn?.head?.id,body:p.worn?.body?.id,row,lighting:lighting?job.progress:undefined,item:lighting?'torch':free&&!row&&(!p.aboard||rain.item==='rod')?(p.torch>0&&!rain.item?'torch':rain.item):null,point:rain.point,mouth:rain.mouth,chill:rain.chill,wince:rain.wince,
  onMouth:rain.onMouth,onTool:rain.onTool,exhale:rain.exhale,reduced:rain.reduce,
  look:p.look,smile:offer,face,flip,walking:free&&!p.aboard&&p.walking,step:p.step*.4,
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
 const nibble=!b.running&&(age>.46&&age<1.03||Math.sin(tm*1.89+b.seed)>.94)
 drawTruffle(g,x,y,tm,b.left,b.hop||0,nibble,!!b.friend)
 const h=found>=0&&found<.86?found:age-.5
 if(b.friend&&h>=0&&h<.86){
  g.grid(x-3,y-22-Math.round(8*h),['.rr.rr.','rwwrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#f8444d',w:'#ffebbf'})
 }
}
export function spectre({line,ellipse,box},x,y,t){
 for(let i=-2;i<=2;i++)line(x+i*3,y-8,x+i*3+Math.sin(t*6+i)*3,y+Math.cos(i+t*4)*3,'#2b1a48',3)
 ellipse(x,y-10,8,8,'#19142e');ellipse(x,y-9,7,6,'#362550')
 for(let a of [-1,1]){
  line(x+a*5,y-13,x+a*8,y-20,'#19142e',2)
  box(x+a*3-1,y-10,3,2,'#ff4971');box(x+a*3,y-10,1,1,'#fff5a7')
 }
}
