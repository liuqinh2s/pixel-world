import {paint,bark as B,tan as T,slate as R,dark} from './pixels.js'
// One grid pixel is one world pixel. Faces, hands and boot poses share the hip anchor.
const pal={
 k:'#291e32',b:'#482639',d:'#693337',c:'#914334',h:'#c36a39',j:'#ec9650',
 a:'#a75239',m:'#dc7452',p:'#f29f68',s:'#ffca8b',l:'#ffe1aa',w:'#fff5d5',
 v:'#7b253c',r:'#bf3232',o:'#f25a2c',f:'#ff9040',y:'#ffc253',g:'#ffe98a',
 i:'#263043',n:'#25495d',t:'#256878',u:'#34999a',q:'#73c9a2',e:'#c6e781'
}
// Scarlet rain cape, windswept chestnut locks, sea-green coat, brass knot.
Object.assign(pal,{z:'#5c1c37',v:'#891d35',r:'#bc2534',o:'#e63e2b',f:'#fc6b37',y:'#ffac4b',g:'#ffe18c',
 a:'#a44832',u:'#239490',n:'#26445a',e:'#cdef6a',l:'#ffe8b0',s:'#ffce8b',p:'#f29f6f',m:'#e87452',d:'#592637',b:'#391d2b'})
const hat=[
 '..............kkkk........',
 '.........kkkkkygyykk......',
 '.......kkyyfffffffookk....',
 '.....kkyyfffoooffffoork...',
 '....kyfffoooffffoorrrrvk..',
 '...kyfffooooffooorrrrvvk..',
 '..kyfffoooffooorrrrvvvvzk.',
 '.kffffoooforrrrvvvrvvvzzk.',
 '.kffoorrrrrovzzvzzzzzzzzk.',
 'kfoorrrrooffffoooorrvzzzk.',
 'kffofffyfffffyyfooorrrvvk.',
 'kfffygggyfyyffffoorrvvvzk.',
 'kfoorrroorrroorrrvvzzzzzk.',
 'korrvvzzzzzzzzzzzzzzzzvzk.',
 'krvzkkkbbkkkkkbbkkkkkkzzk.',
 'kzzk..................kzk.',
 '.kk....................k..']
const front=[
 'krokdchhhhccchhhcccbdkrzk',
 'korkchjjhccchjhhcccbkdvzk',
 'korkahhhccphhccdbphcdkvzk',
 'krkbhchcpshccddsspsbbdkvk',
 'krkcccbpsslpsssllsscbhkvk',
 'kvkccbsslllslsssssslcbkvk',
 'kzkbahskksslssskkssscdkzk',
 'kzkcapswksllssswkssspbkzk',
 'kzkhppskkslsssskkssppbkzk',
 '.kbbpmmsllsspssssmmmpbkk.',
 '.kkbcpssslsssslsssspdbkk.',
 '..kvbapssssdsssssppdbzk..',
 '...kzbdmppsssppppadbbk...',
 '....kkzbdbdddddbbzzkk....',
 '......kkkkkkkkkkkkk......']
const profile=[
 '.korrvvzzkchhhhhhccbbkk..',
 '.korrrvzkchjhhhhhchhccbk.',
 'kforrrvzkchhhccchchhccbk.',
 'kforrvzkdchhcccphccpccdbk',
 'korrrvzbdcccdbpsccssscbk.',
 'korrvzzbccdbpsspssllssbk.',
 'krvvzzkbchbppsssslskksbk.',
 'krvvzzkbcapmbpssllswkscbk',
 'kvrvvzkbdppdbpssssskksppk',
 'kzvzzzkbccdbppsmmssllspk.',
 '.kzzzkzbdccdsppsssslspbk.',
 '.kzzzkkbdbbbdppssssdpk...',
 '..kzzvzkbkkkddmppppbk....',
 '...kkzzzkkkzzbbbbbkk.....',
 '.....kkkkkkkkkkkkk.......']
const rear=[
 'kfooooooffoooooorrvvvzzzk',
 'kyffooooffoooorrrrvvvzzzk',
 'kfooooooooorrrrvvvvvzzzzk',
 'koorrrrrrrrvvvvvvzzzzzzzk',
 'kooorrvvvrrrrrvvvvvzzzzzk',
 'krroooorrrrrrrrrrvvvvzzzk',
 'kvoooooffffooorrrrrrvzzzk',
 'kvrrrroooffffffooorrvvvzk',
 'kzvvrrrroooooooorrrvvzzzk',
 '.kzvvvvrrrrrrrrrrvvvzzzk.',
 '.kzzzzvvvvvvrrrvvzzvvzzk.',
 '..kzbbbbzzzzzzzzbbbbzzk..',
 '...kkccbbbbbccbbbccbkk...',
 '....kddcccdcccddcdkk.....',
 '.....kkkkkkkkkkkkk.......']
const torso=['..krrrrrrrrrk..','.kfyooooooork..','kfforrvvrvvrrk.','krvvrroyggorvk.','kztuutvyyvtntk.','kntauquuttahuk.','kntauqyuttahuk.','kntaquuttthank.','kntbhhhhhhhbnk.','kntbbbygybbbnk.','.kttnnnnnnntk..','..kkkkkkkkkk...']
const pack=['.kkkkkkkkkkk..','kyyyyyyyyhhhk.','kychhheyeyahk.','kaccchhhhhcak.','.kkkkkkkkkkk..','kchjjjjjjjhck.','khhyhhyyhhhak.','khccccggcccak.','kccahhyhaahck.','kbcahhhhaackk.','kdcbbbbbbbdkk.','.kkkkkkkkkkk..']
const boot=['.kinnk.','.kyhhk.','.khcdk.','kchhhbk','kdddcbk','kkkkkkk']
const stride=[0,1,3,4,4,3,2,1,0,-1,-3,-4,-4,-3,-2,-1]
export function hero({c},x,y,p,time,job,fishing,repel=0){
 const frame=p.walking?Math.floor(p.step*6.4)%16:0,side=p.face===1,away=p.face===2
 const phase=job?.progress||0,raise=clamp01(phase/.32)
 const impact=clamp01((phase-.32)/.29),relax=clamp01((phase-.70)/.30)
 const swing=impact*impact*(1-relax*relax),prep=raise*(1-impact)
 const lean=Math.round((side?4:1)*swing-2*prep+(fishing?.held?-2:0)),bend=Math.round(swing*(away?1:job?.tool?3:5)-prep)+(repel>.92?2:0)
 const str=stride[frame],bounce=p.walking?([0,0,-1,-1,-2,-1,-1,0][frame%8]):Math.sin(time*2.7)>.58?-1:0
 c.save();c.translate(Math.round(x),Math.round(y));if(p.flip)c.scale(-1,1)
 const {grid,box,line,ellipse,poly,dot}=paint(c)
 for(let i of [-1,1]){
  const a=i*str,lift=p.walking&&((frame>=8)===(i<0))?Math.max(0,3-Math.abs(a-2)):0
  let foot=side?i*1.6+a+(i>0?2:0)*swing:i*3.4
  const v=-6-lift+(!side?Math.round(a*.4):0)
  line(i*2-2,-8,foot-2,v+1,pal.k,4);line(i*2-1,-8,foot-1,v+1,pal.n,3)
  grid(Math.round(foot)-3,v,boot,pal,!side&&i<0)
 }
 c.translate(lean,bounce+bend)
 function hand(hx,hy,elbow,fore=false){
  const sx=fore?-4:4,ex=elbow??(sx+hx)*.5
  const ey=Math.min(-7,(hy-12)*.5+2)
  for(let [col,w] of [[pal.k,5],[pal.t,3]]){
   const r=Math.floor(w/2)
   line(sx-r,-12-r,ex-r,ey-r,col,w);line(ex-r,ey-r,hx-r,hy-r,col,w)
  }
  line(sx-1,-13,ex-1,ey-1,pal.u,2)
  ellipse(hx,hy,2.5,2.5,pal.k);box(hx-1,hy-1,3,3,pal.p);box(hx-1,hy-1,2,2,pal.l)
 }
 function work(){
  const dx=Math.abs(job.dx),dy=job.dy,contactX=dx?Math.max(4,dx-(job.tool==='pick'?7:4)):2
  const contactY=dy-(job.tool==='axe'?7:job.tool==='pick'?8:2)
  const restX=15-12*prep,restY=-15-14*prep
  const tx=restX+(contactX-restX)*swing+Math.sin(impact*Math.PI)*10
  const ty=restY+(contactY-restY)*swing-lean*0.5
  const a=Math.round(tx-lean),b=Math.round(ty-bend-bounce)
  const hx=Math.round(5+(a-5)*.40),hy=Math.round(-12+(b+12)*.44)
  if(job.tool){
   const angle=Math.atan2(b-hy,a-hx),u=Math.cos(angle),v=Math.sin(angle)
   const X=(l,r)=>a+u*l-v*r,Y=(l,r)=>b+v*l+u*r
   line(hx-3*u-1,hy-3*v-1,a-1,b-1,dark,4)
   line(hx-3*u,hy-3*v,a,b,T[2],2);line(hx-2*u,hy-2*v,a,b,T[4])
   function shape(points,color){poly(points.flatMap(([l,r])=>[X(l,r),Y(l,r)]),color,dark)}
   if(job.tool==='pick'){
    shape([[-3,-6],[0,-4],[2,0],[1,4],[-4,8],[-2,3],[-2,-3]],R[3]);line(X(1,0),Y(1,0),X(-3,7),Y(-3,7),R[6])
   }else if(job.tool==='axe'){
    shape([[-3,-3],[1,-3],[1,-1],[4,1],[4,5],[1,6],[-4,5],[-2,1]],R[3])
    line(X(3,1),Y(3,1),X(3,4),Y(3,4),R[6]);line(X(3,4),Y(3,4),X(-1,5),Y(-1,5),R[5])
   }else if(job.tool==='hammer'){
    shape([[-3,-5],[2,-5],[2,4],[-3,4]],R[3]);line(X(1,-4),Y(1,-4),X(1,3),Y(1,3),R[6])
   }else{shape([[-4,-3],[1,-3],[4,0],[1,3],[-4,3]],R[3]);line(X(-3,-2),Y(-3,-2),X(2,0),Y(2,0),R[5])}
   box(a-1,b-1,2,2,T[4])
   hand(hx,hy,side?2:6)
  }else hand(hx,hy+1)
 }
 if(away&&job)work()
 if(!away)grid(side?-15:-7,-17,pack,pal)
 const tail=Math.round(Math.sin(time*5)+str*.42)
 const long=p.walking?7:0
 poly([-4,-17,-11,-18,-17-long,-15+tail,-21-long,-17+tail,-18-long,-11+tail,-12-long,-11+tail,-7,-14,-6,-6,-11,-3,6,-5,6,-14],pal.v,pal.k)
 line(-8,-16,-17-long,-14+tail,pal.r,3);line(-8,-16,-17-long,-14+tail,pal.f)
 box(-18-long,-14+tail,2,3,pal.o);line(-9,-5,-6,-13,pal.r,2)
 if(!job&&!side)hand(8+Math.round(str*.3),-9+str*.6)
 grid(-7,-18,torso,pal)
 c.save()
 c.translate(side?1:0,Math.round(bend*.23))
 grid(-12,-31,away?rear:side?profile:front,pal)
 if(!away&&(time%4.5>4.38||phase>.55&&phase<.69)){
  for(let a of (side?[7]:[-5,3])){box(a,-25,2,3,pal.s);box(a,-24,2,1,pal.b)}
 }
 grid(-12,-43,hat,pal)
 const f=Math.round(Math.sin(time*4)*1.2)+Math.round(swing*3)
 // Brass brooch and two wind-bent feathers.
 if(!away){
  poly([-7,-32,-13,-35,-15,-42+f,-10,-40+f,-8,-37],pal.g,pal.k)
  line(-13,-39+f,-9,-35,pal.y,2);line(-10,-34,-14,-41+f,pal.w)
  poly([-8,-32,-10,-38,-7,-45+f,-4,-41+f,-5,-37],pal.q,pal.i)
  line(-8,-34,-7,-41+f,pal.e);dot(-7,-43+f,pal.l)
  ellipse(-9,-32,3,3,pal.k);ellipse(-9,-32,2,2,pal.y);dot(-10,-33,pal.w);dot(-9,-32,pal.c)
 }
 c.restore()
 if(away)grid(-6,-17,pack,pal)
 if(job&&!away)work()
 if(!job)hand(side?-2-str*1.15:-8,-9-str*.54,side?-4:-7,true)
 else if(!away)hand(side?5:0,-10+3*swing,-4,true)
 if(job?.tool&&phase>.36&&phase<.76&&!away){
  const d=Math.hypot(job.dx,job.dy),angle=Math.atan2(job.dy-5+12,Math.abs(job.dx))
  const r=Math.max(13,Math.min(d,23)),s=(phase-.36)*2.55
  for(let i=0;i<15;i++){
   const a=angle-2.35+2.45*Math.min(1,s*1.5)-i*.059
   box(4+Math.cos(a)*r,-14+Math.sin(a)*r,2,i>7?1:2,i<4?'#fffecbdb':'#ffe99188')
  }
 }
 if(p.torch>0){
  line(8,-8,10,-18,B[1],2);ellipse(11,-20,3,4,'#fb6223');ellipse(11,-19+Math.sin(time*19),1,2,'#fff58d')
 }
 c.restore()
}
const clamp01=n=>Math.max(0,Math.min(1,n))
const fur={k:'#33263b',b:'#844248',a:'#bd6b52',g:'#e8a16a',p:'#ff9294',s:'#eec2ab',d:'#d4968b',w:'#fff2cf',h:'#fffdf0'}
const haunch=[
 '.....kkkkkkkk....','...kkhwwwwwwwkk..','..khhhwwwwwggggk.','.khhhwwwwwwggagk.',
 'kwhhhggwwwwggagk.','khwwggaagwwwwwsk.','khwwgggggwwwwwsk.','kwwwwwwwwwwwsssk.',
 'kwwwwwwwwsssssdk.','.ksswwwsssssddk..','..kddssssdddbk...','...kkkkkkkkkk....']
const bunnyHead=[
 '...kkkkkkk....','..khhhwwwgkk..','.khhhhwwggagk.','khhhggwwwwggk.',
 'khwgggwwwkkwwk','khwggswwwkhwwk','kwwwsswwwkkwwk','kswwppwwwkkwhb',
 '.kswwwsswwwwpk','..kwssswwwssbk','...kddssssdkk.','....kkkkkkk...']
const ear=['.kk..','khwk.','khspk','kwppk','kwppk','kwppk','kwspk','kwspk','kwssk','kwwsk','kssk.', '.kk..']
export function rabbit({c},x,y,b,tm,clock){
 const age=clock-b.since,chew=b.friend&&age>.51&&age<1.8
 const u=b.running?b.hop:0,z=Math.round(Math.sin(u*Math.PI)*8)
 const stretch=z>4,crouch=b.running&&!stretch,nibble=chew||!b.running&&Math.sin(tm*2+b.seed)>.42
 const l=stretch?3:0,h=nibble?Math.round(4+Math.sin(tm*11)):crouch?2:0
 c.save();c.translate(x,y-z+(crouch?1:0));if(b.left)c.scale(-1,1)
 const {grid,box,line,dot,ellipse}=paint(c)
 for(const i of [-1,1]){
  const a=i<0?-5-l:5+l,r=stretch?i<0?-5:-2:-2
  line(a-i*2,-7,a,r,fur.k,3);box(a-2,r-1,7,4,fur.k);box(a-1,r,5,2,fur.w);box(a-1,r+1,2,1,fur.d)
 }
 ellipse(-10-l,-8,4,4,fur.k);ellipse(-10-l,-8,3,3,fur.w);box(-12-l,-10,3,2,fur.h)
 grid(-10-l,-14,haunch,fur)
 if(stretch){box(-5,-12,12,7,fur.w);box(-5,-5,12,2,fur.s)}
 const a=l+(nibble?2:0)
 for(let i=0;i<2;i++){
  const drift=stretch?-10+i*3:(i?0:-4)+(Math.sin(tm*5+b.seed+i*.45)>.82?-3:0)
  for(let j=0;j<12;j++)grid(a+2+i*5+Math.round(drift*(1-j/11)),-26+h+j+(stretch?3:0),[ear[j]],fur)
 }
 grid(a,-17+h,bunnyHead,fur)
 if((tm+b.seed)%4.2>4.04){box(a+9,-13+h,2,4,fur.w);box(a+9,-11+h,2,1,fur.k)}
 dot(a+13,-10+h+(Math.sin(tm*17)>0?1:0),fur.p)
 if(b.friend){
  line(-3,-11,1,-6,fur.k,3);line(-3,-11,1,-6,'#f64935',2);box(0,-6,2,2,'#ffd468')
  line(-3,-10,-9,-8+Math.sin(tm*6)*2,'#bc2b2b',2)
  if(chew){ellipse(a+13,-5,2,2,b.treat==='fruit'?'#fc3951':'#ff831d');dot(a+12,-6,'#fff4bc')}
  const u=age<2.5?age-.65:clock-b.found
  if(u>=0&&u<1.5){
   const v=-30-Math.round(u*7)
   grid(-2,v,['.rr.rr.','rwwrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#f8444d',w:'#ffebbf'})
  }
 }
 if(nibble&&!chew)line(a+12,-4,a+14,-2+Math.sin(tm*10),'#5c893c')
 c.restore()
}
export function spectre({line,ellipse,box},x,y,t){
 for(let i=-2;i<=2;i++)line(x+i*3,y-8,x+i*3+Math.sin(t*6+i)*3,y+Math.cos(i+t*4)*3,'#2b1a48',3)
 ellipse(x,y-10,8,8,'#19142e');ellipse(x,y-9,7,6,'#362550')
 for(let a of [-1,1]){
  line(x+a*5,y-13,x+a*8,y-20,'#19142e',2)
  box(x+a*3-1,y-10,3,2,'#ff4971');box(x+a*3,y-10,1,1,'#fff5a7')
 }
}
