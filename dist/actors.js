import {drawTraveller,drawTruffle} from './lake-art.js'

export function hero(g,x,y,p,time,job,fishing,repel=0,wet=false,fed=-1){
 const arm=job?.tool,act=!!arm
 const dip=job&&!act?Math.sin(job.progress*Math.PI):0
 const offer=fed>=0&&fed<.48
 const face=fishing||offer?1:p.face,flip=fishing?fishing.dx<0:p.flip
 drawTraveller(g,x,y,time,{
  look:p.look,smile:offer,face,flip,walking:p.walking,step:p.step*.38,dip:offer ? .42 : dip,throwing:offer||!!fishing||repel>.62,
  umbrella:wet&&!job&&!fishing&&p.torch<=0&&!offer,
  glow:p.torch>0&&!job&&!fishing,
  axe:act?job.progress:-1,pick:arm==='pick',tool:arm,aim:act?[job.dx,job.dy]:null
 })
}
export function rabbit(g,x,y,b,tm,clock){
 const age=clock-b.since,found=clock-b.found
 const nibble=!b.running&&(age>.46&&age<1.03||Math.sin(tm*1.89+b.seed)>.94)
 drawTruffle(g,x,y,tm,b.left,b.hop||0,nibble,!!b.friend)
 const h=found>=0&&found<.86?found:age-.5
 if(h>=0&&h<.86){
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
