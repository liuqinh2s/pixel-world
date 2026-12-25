import {paint,bark as B,tan as T,slate as R,dark} from './pixels.js'
const pal={k:'#221d30',b:'#442538',c:'#753732',h:'#ae522d',p:'#fea264',s:'#ffce8b',l:'#fff1bc',m:'#df6244',v:'#752036',r:'#c53027',o:'#ef4521',f:'#ff7128',y:'#ffbe51',w:'#fff5d6',a:'#175059',t:'#27827a',u:'#53b894',g:'#ffdd6d'}
const hat=[
 '......kkk........',
 '.....kwwlk.......',
 '.....kwllkkk.....',
 '....kloyffork....',
 '...kyfffooorrk...',
 '..koffooooorrvk..',
 '..kffoooroorvvk..',
 '.krorrorrorrvvvk.',
 '.koyyyyffffooork.',
 'kofyfffofococorvk',
 'krroooooooorrrvvk',
 '.krrrvvvvvvvvvvk.']
const face=[
 '.kccccchccccccbk.',
 '.kchhhcccchcccbk.',
 'kbhhcccbbcbbbcbkk',
 'kchccpssbbbsspbbk',
 'kcbcsssssssssspbk',
 '.kbbsskssssksspbk',
 '.kppsskssssksspk.',
 '..kcmmslssslmmk..',
 '...kbpsssssspbk..',
 '....kkcppppckk...']
const side=[
 '..kccchcccccccbk.',
 '.kchhccchhccccbk.',
 '.kchcccbbccccccbk',
 '.kcccbbppbbpsbcbk',
 'kbcbbpspssssssbbk',
 'kbbbcplpssssskpk.',
 '.kbbccppsssssksk.',
 '..kbbbcpmmsllspk.',
 '...kbcbppsssspk..',
 '....kkbcpppckk...']
const back=[
 '.kccchccchccbcck.',
 '.kchccccchccccbk.',
 'kchccccbcccbbccbk',
 'kcccbcccbbccbbcbk',
 'kcbcbbbbccbcbbbbk',
 'kbbbbbcbbcbbcbbbk',
 '.kbbbcbbbbcbbbbk.',
 '..kbckbbkbbkkbk..',
 '...kkkbbkkbkkk...',
 '......kk..kk.....']
const torso=['.krrrrroffk.','kvyoooorrovk','kavvvvrvvvak','katuuaattatk','kattuatgatak','kaattattatak','.kcbbyybbck.','.kaaaaaaaak.','..kkk..kkk..']
const pack=['.kkkkkkkk.','kcyyyyyyck','khyhhhhhhk','kcchggccck','kbcbhhbcbk','kchcccccbk','khbyyyybhk','kcbhhhhcbk','kbbbbbbbbk','.kkkkkkkk.']
const boots=['.kkkk.','.kaak.','kchhbk','kbbcck','kkkkkk']
export function hero({c},x,y,p,time,job){
 const walk=p.walking?Math.floor(p.step*2.1)%8:0,away=p.face===2,profile=p.face===1
 const str=[0,1,2,1,0,-1,-2,-1][walk],bounce=p.walking?Math.abs(str)===1?-1:0:Math.sin(time*2.15)>.7?-1:0
 const swing=job?Math.sin(Math.PI*job.progress):0
 const lean=job?Math.round(Math.max(0,job.progress-.31)*swing*5):0
 c.save();c.translate(Math.round(x),Math.round(y));if(p.flip)c.scale(-1,1)
 const {grid,box,line,ellipse,poly}=paint(c)
 for(let i of [-1,1]){
  let a=i*str,b=profile?i*2+a*1.65:i*3
  box(b-2,-7,4,5,dark);grid(Math.round(b)-3,-4-Math.max(0,a),boots,pal,i<0)
 }
 c.translate(lean,bounce+lean)
 if(!away)grid(profile?-10:-7,-14,pack,pal)
 let tail=Math.sin(time*6)+str*.45
 line(-3,-13,-10,-10+tail,pal.v,3);line(-4,-13,-11,-11+tail,pal.o,2);box(-11,-11+tail,1,2,pal.y)
 grid(-6,-14,torso,pal)
 function hand(a,b){
  line(a>0?5:-6,-11,a-1,b,dark,3);line(a>0?5:-6,-11,a,b,pal.t,2)
  ellipse(a,b,2,2,dark);box(a-1,b-1,3,3,pal.p);box(a-1,b-1,2,1,pal.l)
 }
 if(!profile||job)hand(6-str,-8-str*.5)
 grid(-8,-22,away?back:profile?side:face,pal)
 if(!away&&time%4.9>4.74){
  for(let a of (profile?[5]:[-2,3])){box(a,-17,1,2,pal.s);box(a-1,-16,2,1,pal.b)}
 }
 grid(-8,-30,hat,pal)
 if(away)grid(-5,-13,pack,pal)
 if(job){
  let angle=-1.8+Math.max(0,Math.min(1,(job.progress-.19)*2.3))*2.4
  let hx=7+Math.round(swing*2),hy=-11+Math.round(4*Math.sin(angle))
  let a=hx+Math.round(Math.cos(angle)*8),b=hy+Math.round(Math.sin(angle)*9)
  if(job.tool){
   line(hx-1,hy,a,b,dark,3);line(hx,hy,a,b,T[3],2);line(hx,hy,a,b,T[5])
   if(job.tool==='axe'||job.tool==='hammer'){
    poly([a-3,b-2,a+3,b-3,a+4,b+2,a+2,b+4,a-2,b+2],R[2],dark)
    line(a+3,b-2,a+4,b+1,R[6]);box(a,b-2,2,2,R[4])
   }else{ellipse(a,b,3,3,dark);ellipse(a,b,2,2,R[4]);box(a,b,3,1,R[6])}
  }
  hand(hx,hy)
 }else hand(profile?-2+str*1.3:-7+str,-8+str*.5)
 if(p.torch>0){line(7,-6,9,-18,B[1],2);ellipse(10,-19,2,4,'#fb6223');ellipse(10,-19+Math.sin(time*19),1,2,'#fff58d')}
 c.restore()
}
export function rabbit({c},x,y,b,tm){
 c.save();c.translate(x,y);if(b.left)c.scale(-1,1)
 let up=b.running?Math.max(0,Math.sin(tm*16)):0
 c.translate(0,-Math.round(up*4))
 const {ellipse,line,box,dot}=paint(c)
 for(let s of [-1,1]){let a=3+s*2;line(a,-8,a+s*(up?3:1),-14+up*3,dark,3);line(a+1,-8,a+s*(up?3:1)+1,-14+up*3,'#ffdbac')}
 ellipse(0,-4,7,4,dark);ellipse(0,-4,6,3,'#ceb698');ellipse(-1,-5,5,3,'#fff2d4')
 ellipse(4,-6,4,4,dark);ellipse(4,-6,3,3,'#fff6dd');box(5,-7,1,2,dark);dot(7,-5,'#c96854')
 box(-4-2*up,-2,4,2,'#ecd4b1');box(2+2*up,-2,3,2,'#fff1cd');ellipse(-7,-5,1,1,'#fffce9');c.restore()
}
export function spectre({line,ellipse,box},x,y,t){
 for(let i=-2;i<=2;i++)line(x+i*3,y-8,x+i*3+Math.sin(t*6+i)*3,y+Math.cos(i+t*4)*3,'#2b1a48',3)
 ellipse(x,y-10,8,8,'#19142e');ellipse(x,y-9,7,6,'#362550')
 for(let a of [-1,1]){
  line(x+a*5,y-13,x+a*8,y-20,'#19142e',2)
  box(x+a*3-1,y-10,3,2,'#ff4971');box(x+a*3,y-10,1,1,'#fff5a7')
 }
}
