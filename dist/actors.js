import {paint,bark as B,tan as T,slate as R,dark} from './pixels.js'
// One grid pixel is one world pixel. Faces, hands and boot poses share the hip anchor.
const pal={
 k:'#291e32',b:'#482639',d:'#693337',c:'#914334',h:'#c36a39',j:'#ec9650',
 a:'#a75239',m:'#dc7452',p:'#f29f68',s:'#ffca8b',l:'#ffe1aa',w:'#fff5d5',
 v:'#7b253c',r:'#bf3232',o:'#f25a2c',f:'#ff9040',y:'#ffc253',g:'#ffe98a',
 i:'#263043',n:'#25495d',t:'#256878',u:'#34999a',q:'#73c9a2',e:'#c6e781'
}
const hat=[
 '..............kk..kk..',
 '.............kqekkeqk.',
 '.......kkkkkkkteqqtk..',
 '.....kkggyyyyykutkk...',
 '....kgyyyfyyyyftok....',
 '...kgyyfyyyyfyffak....',
 '...kyyyyyyfyfffaak....',
 '...kfooorrrrovvvbk....',
 '.kkkyfforrrvvvbaakkk..',
 'kgggyyyyfffffyyyyffak.',
 'kyyyyyyffffaaaaaaaabk.',
 '.kkkaaaabbbbbbbbkkk...',
 '....kkkkkkkkkkkk......']
const front=[
 '...kchhhccccccdbk...',
 '..kchcccddccdcdcbk..',
 '.kchccdbpsbdssbcck..',
 '.kccdpssllpsssspbk..',
 '.kdbpskkllsskkssbk..',
 '.kbpsswkllsswkssbk..',
 'kdpmslkksspskkssmpk.',
 'kbpppmmsllllssmmppk.',
 '.kbkpsssspmsssspbk..',
 '..kbkdppssssppadbk..',
 '...kkkbbddddbbkkk...']
const profile=[
 '..kccccchhhhcccbk...',
 '.kccccchhccddcccbk..',
 '.kchcccccdbppbdcbk..',
 'kchccdcdbpsssspdbk..',
 'kccddbpppssskksbk...',
 'kdbbdpmbpssswkspk...',
 '.kbccpsdpssskksspk..',
 'kbbdbbppssmmssspk...',
 '.kbbbddbpssspspk....',
 '..kbkbbdappppak.....',
 '...kkkbbdddbbk......']
const rear=[
 '..kcccccccccccdbk...',
 '.kchhchhcccccccdbk..',
 'kcccchccchccdccdcbk.',
 'kchcdchcccdcdccdbbk.',
 'kccccccccdddcdccdbk.',
 '.kdccdccdcdddcdddbk.',
 '.kddddcdddbdbdddbk..',
 'kbbdddbddbbdbbddbbk.',
 '.kbbdbbbdbbbbdbbbk..',
 '..kbkkbbbbbbbbkbk...',
 '...k..kkbkkkbk.k....']
const torso=['..krrrrrrookk.','.kvoooooooovk.','kntvvrrrovvntk','ktchytrruttctk','ktahuqqyutthnk','knahtuqyutthnk','.kahttuyutthk.','.kbbbdggdddbk.','..kniigginnk..','..kkkkkkkkkk..']
const pack=['..kkkkkkkk..','.kayyyyyyak.','kahhhhhhhaak','kcyyyyyyyhbk','kcaaaaggaabk','khbcchhhabbk','khayyyyyycbk','khaahhhhaabk','kbcchhhhccbk','.kbbbbbbbbk.','..kkkkkkkk..']
const boot=['.kiink.','.kccdk.','kchhhbk','kdddcbk','kkkkkkk']
const stride=[0,1,3,4,4,3,2,1,0,-1,-3,-4,-4,-3,-2,-1]
export function hero({c},x,y,p,time,job){
 const frame=p.walking?Math.floor(p.step*6.4)%16:0,side=p.face===1,away=p.face===2
 const phase=job?.progress||0,raise=clamp01(phase/.32)
 const impact=clamp01((phase-.32)/.29),relax=clamp01((phase-.70)/.30)
 const swing=impact*impact*(1-relax*relax),prep=raise*(1-impact)
 const lean=Math.round((side?4:1)*swing-1.5*prep),bend=Math.round(swing*(away?0:job?.tool?3:5)-prep)
 const str=stride[frame],bounce=p.walking?([0,0,-1,-1,-2,-1,-1,0][frame%8]):Math.sin(time*2.7)>.58?-1:0
 c.save();c.translate(Math.round(x),Math.round(y));if(p.flip)c.scale(-1,1)
 const {grid,box,line,ellipse,poly,dot}=paint(c)
 for(let i of [-1,1]){
  const a=i*str,lift=p.walking&&((frame>=8)===(i<0))?Math.max(0,3-Math.abs(a-2)):0
  let foot=side?i*1.6+a+(i>0?2:0)*swing:i*3.4
  const v=-5-lift+(!side?Math.round(a*.4):0)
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
 if(!away)grid(side?-12:-7,-16,pack,pal)
 let tail=Math.round(Math.sin(time*6)+str*.45)
 line(-4,-15,-12,-12+tail,pal.k,3);line(-4,-15,-12,-12+tail,pal.r,2)
 line(-5,-15,-11,-13+tail,pal.o);box(-13,-12+tail,2,2,pal.o)
 if(!job&&!side)hand(7+Math.round(str*.3),-8+str*.5)
 grid(-7,-17,torso,pal)
 grid(-10,-26,away?rear:side?profile:front,pal)
 if(!away&&(time%4.3>4.15||phase>.58&&phase<.66)){
  for(let a of (side?[2]:[-4,2])){box(a,-22,2,3,pal.s);box(a,-21,2,1,pal.b)}
 }
 grid(-11, -36,hat,pal,away)
 if(away)grid(-6,-16,pack,pal)
 if(job&&!away)work()
 if(!job)hand(side?-1-str*1.15:-7,-8-str*.45,side?-3:-7,true)
 else if(!away)hand(side?5:0,-10+3*swing,-4,true)
 if(p.torch>0){
  line(8,-8,10,-18,B[1],2);ellipse(11,-20,3,4,'#fb6223');ellipse(11,-19+Math.sin(time*19),1,2,'#fff58d')
 }
 c.restore()
}
const clamp01=n=>Math.max(0,Math.min(1,n))
const fur={k:'#352334',b:'#835053',t:'#b47965',a:'#db9868',p:'#ffafa1',s:'#f6d6b2',w:'#fff5de',h:'#fffef1'}
const haunch=[
 '....kkkkkk....','..kkhwwwwwkk..','.khwwwwwhwwk..','khwwwwwwwwwwk.','kwwwsswwwwswk.',
 'kwwtsswsswssk.','kwsssssssstk..','.ktsssttttk...','..kkkkkkkk....']
const bunnyHead=[
 '..kkkkkk...','.khhhwwsk..','khwwwwwwwk.','kwsswwwkwk.','kwsawwkkwwk','ktwwwwkkwhb',
 '.kswwpwwwwk','..ktsswwsk.','...kkkkkk..']
const ear=['.kk.','khwk','kspk','kwpk','kwpk','kwsk','kswk','.kk.']
export function rabbit({c},x,y,b,tm){
 c.save();c.translate(x,y);if(b.left)c.scale(-1,1)
 const {grid,box,line,dot,ellipse}=paint(c)
 const u=b.running?b.hop:0,z=Math.round(Math.sin(u*Math.PI)*7)
 const stretch=z>3,crouch=b.running&&!stretch,nibble=!b.running&&Math.sin(tm*2+b.seed)>0.42
 c.translate(0,-z+(crouch?1:0))
 const a=stretch?3:0,head=a+1,base=-14+(nibble?3:0)+(crouch?1:0)
 for(let i of [-1,1]){
  const r= i<0?-4-a:5+a,dy=stretch?i<0?-4:-2:-2
  line(r-i*2-1,-6,r-1,dy,'#352334',3);box(r-2,dy-1,6,3,fur.k);box(r-1,dy,4,1,fur.w)
 }
 ellipse(-8-a,-7,3,3,fur.k);ellipse(-8-a,-7,2,2,fur.w);dot(-9-a,-8,fur.h)
 grid(-9-a,-11,haunch,fur)
 if(stretch){box(-5,-10,11,6,fur.w);box(-5,-5,11,2,fur.s)}
 for(let i=0;i<2;i++){
  const pos=head-1+i*4
  let drift=stretch?-7+i*2:(i?1:-2)+(Math.sin(tm*5+b.seed+i*.4)>.86?-2:0)
  for(let j=0;j<8;j++)grid(pos+Math.round(drift*(1-j/7)),base-6+j+(stretch?2:0),[ear[j]],fur)
 }
 grid(head-2,base,bunnyHead,fur)
 dot(head+4,base+4,fur.h)
 if(tm%4.7>4.55){box(head+4,base+3,2,3,fur.w);box(head+4,base+5,2,1,fur.k)}
 dot(head+8,base+5+(nibble&&Math.sin(tm*18)>0?1:0),fur.p)
 if(nibble)line(head+7,-4,head+10,-2+Math.sin(tm*10),'#70963e')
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
