/* 灯船湖畔 · 湖口。All positions in native pixels. */
import {surface} from './pixels.js'
const W=384,H=240,N=W*H
let isSprite=false
const {round:I,abs,min,max,sin:S,cos:C,PI,exp,sqrt,floor:F}=Math,T=PI*2
let seed=0,r=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296}
const ri=(l,h)=>F(l+r()*(h-l+1)),one=(...a)=>a[F(r()*a.length)],cl=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,u)=>a+(b-a)*u,smooth=x=>(x=cl(x),x*x*(3-2*x)),smo=(x,a,b)=>smooth((x-a)/(b-a))
const rgb=(r,g,b)=>(0xff000000|(r&255)|(g&255)<<8|(b&255)<<16)>>>0
function hex(s){let i=parseInt(s,16);return rgb(i>>16,i>>8,i)}
function mix(a,b,t){return rgb(I((a&255)*(1-t)+(b&255)*t),I((a>>8&255)*(1-t)+(b>>8&255)*t),I((a>>16&255)*(1-t)+(b>>16&255)*t))}
const ramp=s=>s.split(' ').map(hex)
const col=new Map()
function c(s){if(typeof s==="number")return s;if(!col.has(s))col.set(s,hex(s));return col.get(s)}
let a=new Uint32Array(N),depth=new Uint8Array(N),z=0,dx=0,dy=0,clock,rain,night,sun,wind,breeze,lights=[]
function p(x,y,color){x=I(x+dx);y=I(y+dy);if(x>=0&&x<W&&y>=0&&y<H){let i=y*W+x;a[i]=c(color);depth[i]=z}}
function b(x,y,w,h,color){x=I(x+dx);y=I(y+dy)
 let x1=max(x,0),x2=min(x+I(w),W),lo=max(y,0),hi=min(y+I(h),H)
 if(x1>=x2||lo>=hi)return;color=c(color)
 for(let j=lo*W;j<hi*W;j+=W){a.fill(color,j+x1,j+x2);depth.fill(z,j+x1,j+x2)}
}
function line(x,y,x2,y2,k,w=1){
 const d=max(1,I(max(abs(x-x2),abs(y-y2))))
 k=c(k)
 for(let i=0;i<=d;i++){let u=i/d;if(w<=1)p(lerp(x,x2,u),lerp(y,y2,u),k);else b(lerp(x,x2,u),lerp(y,y2,u),w,w,k)}
}
function path(k,w,...pts){for(let i=0;i<pts.length-2;i+=2)line(pts[i],pts[i+1],pts[i+2],pts[i+3],k,w)}
function poly(k,...pts){
 let low=H-dy,high=-dy
 for(let i=1;i<pts.length;i+=2){low=min(low,pts[i]);high=max(high,pts[i])}
 k=c(k)
 for(let y=max(-dy,Math.ceil(low));y<min(high,H-dy);y++){
   let X=[]
   for(let i=0;i<pts.length;i+=2){let j=(i+2)%pts.length,x1=pts[i],y1=pts[i+1],x2=pts[j],y2=pts[j+1]
     if((y1>y)!=(y2>y))X.push(I(x1+(x2-x1)*(y-y1)/(y2-y1)))
   }
   X.sort((x,y)=>x-y)
   for(let i=0;i+1<X.length;i+=2)b(X[i],y,X[i+1]-X[i],1,k)
 }
}
function oval(x,y,w,h,k){
 h=I(h);k=c(k)
 for(let j=-h;j<=h;j++){let n=I(w*sqrt(max(0,1-j*j/((h+.23)**2))));b(x-n,y+j,2*n+1,1,k)}
}
function grad(y1,y2,a1,a2,x=0,w=W){a1=c(a1);a2=c(a2)
 for(let j=y1;j<y2;j++)b(x,j,w,1,mix(a1,a2,(j-y1)/(y2-y1)))}
function local(x,y,fn){dx+=I(x);dy+=I(y);fn();dx-=I(x);dy-=I(y)}
function sprite(rows,pal,x=0,y=0,rev=false){
 const split=rows.split('/'),full=rev?Math.max(...split.map(e=>e.length)):0
 let yy=0
 for(let row of split){
  let xx=0
  for(let letter of row){const k=pal[letter];if(k)p(x+(rev?full-xx-1:xx),y+yy,k);xx++}
  yy++
 }
}
function lamp(x,y,w,h,power,hue=0){lights.push([x+dx,y+dy,w,h,power,hue])}
function smoothLine(k,x0,y0,x1,y1,dip){
 for(let i=0;i<=x1-x0;i++){
  let u=i/(x1-x0)
  p(x0+i,lerp(y0,y1,u)+4*u*(1-u)*dip,k)
 }
}
const gold=ramp('804943 b46637 d77a38 f59b3e fbb64b ffda72 fff1ab'),earth=ramp('433141 673636 934534 b86744 dc985d f9c481 ffe8b8'),leaf=ramp('343442 534338 715235 946032 b37336 d8983d e9b549')
const timber=ramp('38293b 5a3340 814137 af5d3b d98248 eeb472 ffdfad fff4de')
const chalk=ramp('6c4650 99635a c38563 deb08c f3cf9d ffe4bc fff4d7 fffbea')
const brick=ramp('4d2a3a 762b2e a3362b cc462a f17138 f7964b ffb974')
const blue=ramp('21243b 2d3854 374a73 45679d 6797be 94c1d6 c2e8e3')
function sky(){
 z=1
 grad(0,80,'83c6f2','d6ffff')
 grad(80,135,'d6ffff','fff8d5')
 let cloud=(x,y,s,far=false)=>{
  local(x,y,()=>{
   function shape(k,...pts){poly(k,...pts.map(n=>I(n*s)))}
   let shade=far?'ecffff':'dffbff',lit=far?'fbffff':'ffffff'
   shape(lit,-68,2,-62,-7,-53,-8,-50,-14,-47,-17,-40,-18,-37,-24,-29,-26,-23,-21,-22,-18,-19,-29,-13,-37,-7,-38,-6,-47,0,-52,6,-50,13,-41,12,-36,16,-34,17,-29,25,-28,30,-21,31,-16,46,-13,51,-6,69,0,61,5,-60,5)
   shape(shade,-42,2,-35,-12,-24,-14,-19,-10,-17,-24,-12,-34,-11,-23,-4,-24,1,-35,2,-48,13,-39,11,-36,16,-33,19,-19,24,-27,31,-14,40,-12,56,1)
   shape(lit,-27,-1,-11,-10,-7,-8,-2,-17,7,-19,15,-11,16,-9,24,-7,29,0)
   b(-76*s,3,40*s,1,lit);b(28*s,3,48*s,1,lit)
  })
 }
 let off=I(4*S(clock*.15))
 cloud(30+off,79,.84,true);cloud(100+off,74,.93);cloud(225+off,76,1.14);cloud(352+off,82,.59)
 seed=675
 for(let i=0;i<14;i++){let x=ri(-10,387),y=ri(14,61);if(y<39&&i%2)continue
  b(x+off,y,ri(5,23),1,'f7ffff');b(x+off+5,y-1,ri(2,6),1,'e8feff')}
 for(let i=0;i<160;i++)if(S(i*.2)+S(i*.91)>.03)b(21+i+off,10+i*.142,ri(1,4),1,'ebffff')
 for(let i=0;i<193;i++)if(S(i*.13)>.05||i<91)b(-4+i+off,47-i*.085,ri(2,5),1,'fbffff')
}
function mountains(){
 z=2
 poly('ffe1c9',-5,90,18,48,33,48,58,69,66,60,72,60,116,82,147,48,173,42,184,58,210,58,228,47,239,48,241,67,277,82,339,51,345,51,391,76,391,116,-5,116)
 poly('f8c9ba',75,90,122,60,126,58,149,47,131,78,104,95)
 poly('ffedda',188,88,211,57,224,38,231,38,240,59,262,82)
 poly('ffc8aa',224,38,234,39,238,47,245,51,254,74,272,82,273,93,236,84,229,59)
 // sandstone face and split spire
 poly('f7aa85',227,98,257,73,263,49,267,44,269,33,274,25,279,24,280,13,287,13,290,21,294,26,298,26,300,32,306,32,307,47,314,60,338,77,362,91,345,107)
 poly('ffbd8d',245,92,259,71,264,48,270,41,273,26,279,24,280,13,285,13,284,35,277,47,276,55,271,58,266,72)
 poly('ef9581',286,14,290,23,294,26,295,46,303,49,307,48,310,58,316,63,323,84,288,81,296,63,292,52,287,52)
 poly('ffb486',292,27,296,26,298,27,295,43,292,44)
 poly('fda281',258,69,272,55,295,55,306,53,306,63,309,70,301,74,295,70,286,70,292,59,277,59,269,66)
 poly('ee9075',272,67,277,61,280,62,279,74,285,76,283,80,263,79)
 poly('ffb995',238,104,247,69,248,47,250,41,254,39,256,66,264,83,282,96)
 poly('f8a080',253,40,255,41,258,58,261,63,259,77,254,61)
 poly('ffc097',0,68,9,59,21,58,23,54,36,54,38,63,52,66,57,74,96,91,133,91,129,114,0,115)
 poly('f29c75',0,75,17,68,26,68,24,59,34,57,36,62,45,64,47,79,54,79,73,89,0,86)
 poly('ffae80',0,75,40,76,51,80,47,84,27,83,26,78,9,79,0,86)
 poly('ffc699',244,102,292,86,328,62,384,42,384,112)
 poly('f29b78',285,96,337,68,384,52,384,112,312,100)
 z=3
 poly('ec9160',0,81,32,85,86,103,151,108,201,87,247,81,289,83,330,91,384,82,384,116,0,116)
 poly('ffa45b',0,87,42,86,79,93,121,99,167,95,236,82,268,80,299,82,341,91,384,86,384,114,0,112)
 poly('ffbf6f',0,94,69,103,173,100,209,93,258,89,291,90,302,95,276,103,347,99,384,96,384,113,0,116)
 seed=191
 for(let i=0;i<150;i++){
  let x=ri(0,W),y=98+3*S(x/54)
  b(x,y+ri(1,5),ri(2,7),ri(1,3),one('f7ab5c','f8b05c','ffcd7a'))
 }
}
function bay(){
 z=4
 grad(104,149,'ffe695','75b6c0')
 grad(106,129,'9bd6cb','62aab3')
 seed=746
 for(let i=0;i<117;i++){
  let x=ri(0,W),y=ri(105,128)
  let lx=I(2.2*S(clock*1.6+i*.9))
  b(x+lx,y,ri(1,12),1,one('aee7cf','96cfbc','70c3be','e3f1cd'))
 }
 for(let i=0;i<24;i++){
  let x=ri(199,293),y=ri(106,124)
  b(x+3*C(clock*2+i/2),y,ri(2,8),1,one('fffbdf','ffffe7','f5fcd4'))
 }
 poly('df8346',0,101,39,102,91,112,151,115,141,126,0,127)
 poly('eb9241',310,115,354,105,384,106,384,136,300,125)
 for(let i=0;i<30;i++){
  let x=ri(295,390),y=112-((x-295)*.09)
  oval(x,y,ri(1,5),ri(1,4),one('e39847','edad54','fcc06b'))
 }
}


function tussle(k,x,y,h,n,sw,lean=.18,w=1){
 const wx=wind*(.65+.25*S(x*.16-clock*2+y)+.22*C(clock*3-x*.12))
 for(let i=0;i<n;i++){
  let X=x+ri(-sw,sw),Y=y+ri(-1,1),H=h*(.33+.77*r()),u=lean+(r()-.5)*.95+wx
  let ex=I(X+u*H),ey=I(Y-H)
  line(X,Y,ex,ey,k,w)
  if(w>=2)b(ex,ey-1,w-1,2,k)
 }
}
function seeds(x,y,w,n,cc,bend=0){
 for(let i=0;i<n;i++){
  let t=(r()+r()-1),x0=I(x+t*w),y0=y+ri(-2,3)+t*bend
  let h=ri(2,6)
  let x1=x0+I((wind+.14)*h)
  if(i%3===1)line(x0,y0,x1,y0-h+1,cc[0])
  b(x1,y0-h,ri(1,2),ri(1,2),one(...cc.slice(1)))
 }
}
function mound(x,y,w,h,pal,d=1){
 const [dark,base,lit,top]=pal
 const cap=(x,y,rx,ry,col)=>{poly(col,x-rx,y+1,x-rx*.96,y-.42*ry,x-.51*rx,y-.81*ry,x-.09*rx,y-ry,x+.5*rx,y-.84*ry,x+.97*rx,y-ry*.48,x+rx,y+1)}
 cap(x,y,w,h,dark);cap(x-1,y-1,w-1,h*.86,base)
 for(let i=0;i<w*d;i++){
  let t=r()*2-1,g=x+t*w,j=y-h*(1-t*t*.65)*(.34+.72*r())
  let k=j<y-h*.71?lit:j<y-h*.47?base:dark
  b(g,j,ri(2,5),ri(1,4),k)
  if(i%3===0)b(g+1,j-1,ri(2,4),1,j<y-h*.5?top:lit)
 }
}
const dry=ramp('b56b38 dd9144 fbb756 ffd877'), honey=ramp('cc8c43 f2ad4a ffd86a fff0a2'), darkhay=ramp('775338 90643c b67d3f e09847')
function meadow(){
 z=5
 seed=4493
 poly('ed9d42',0,110,29,112,39,115,74,116,93,120,127,115,203,120,228,126,251,131,271,129,326,117,352,117,384,110,384,177,0,179)
 poly('fdc05c',0,114,57,123,104,129,140,136,218,127,280,137,325,124,384,116,384,171,0,174)
 for(let i=0;i<32;i++){
  let x=ri(-6,394),y=x<195?ri(114,130):ri(118,135)+I(7*C(x/44))
  if(x<105||x>293)mound(x,y,ri(9,25),ri(5,14),one(honey,dry,honey))
 }
 for(let i=0;i<104;i++){
  let x=ri(-4,W),y=ri(124,160)+(x>200&&x<315?6:0)
  let co=one('ef9b43','ed9a45','ffe479','ffcd64','ffe696')
  b(x,y,ri(4,30),ri(2,5),co)
  tussle(co,x+5,y,ri(2,7),12,10,.04)
 }
 const bluebell=['a37842','327da1','589dc5','77c1d5','4c7da6'],cream=['c48544','ffeda1','fffacc','ffe180','ffe998']
 for(let [x,y,w,h] of [[10,146,22,0],[55,135,34,-3],[86,152,17,4],[220,146,26,-1],[263,142,27,3],[322,148,22,3],[369,141,27,0]]){
  seeds(x,y,w,55,bluebell,h);seeds(x+2,y+1,w,17,cream,h)
 }
 for(let i=0;i<112;i++){
  let x=ri(-5,390),y=ri(136,163)
  tussle(one('ffdd7a','e1a449','ffec9a','ffd064'),x,y,ri(2,6),ri(2,7),6)
 }
 z=6
 poly('ffc868',0,144,23,151,83,153,160,150,210,154,290,159,365,146,384,148,384,198,0,200)
 poly('ffdb8b',0,158,88,160,114,157,210,156,237,161,294,162,384,149,384,192,0,196)
 poly('fff0b1',0,161,70,165,134,157,193,156,237,161,312,164,384,161,384,181,224,181,202,179,59,182,0,180)
 poly('fff6cb',0,168,82,165,130,164,216,162,308,168,384,164,384,174,220,173,158,176,15,175,0,179)
 for(let i=0;i<118;i++){
   let x=ri(-3,385),y=ri(162,182)
   b(x,y,ri(1,6),1,one('ffedab','fff3c1','ffdc90','fffddf','fff9cb'))
 }
 for(let i=0;i<44;i++){
   let x=ri(0,W),y=ri(154,162)
   if(x>102&&x<270)continue
   tussle(one('ffe68d','ffd467','fff6ad'),x,y,ri(4,12),8,6)
 }
}
function fork(x,y,x1,y1,x2,y2,w,shade,lit){
 let k=I(w/2)
 poly(shade,x-k,y,x1-k,y1,x2-1,y2,x2+1,y2,x1+k-1,y1,x+k+1,y)
 path(lit,1,x-k,y,x1-k,y1,x2-1,y2)
}
function leaves(x,y,w,h,style,side=1){
 const k=style,d=x=>I(x)
 // facets follow the windward side
 let u=x+I(.6*wind)
 poly(k[1],u-w,y+1,u-w+1,y-h*.29,u-w*.49,y-h*.78,u-w*.14,y-h,u+.28*w,y-.98*h,u+w*.86,y-h*.46,u+w,y-.14*h,u+.98*w,y+h*.49,u+w*.49,y+h*.81,u-.07*w,y+h*.97,u-w*.83,y+h*.68)
 poly(k[0],u-w,y+h*.16,u-w*.41,y+h*.18,u-.16*w,y+h*.45,u+w*.28,y+h*.28,u+w*.88,y+h*.04,u+w*.87,y+.51*h,u+.5*w,y+.87*h,u-.07*w,y+h,u-.77*w,y+.71*h)
 poly(k[2],u-w+1,y-h*.29,u-w*.5,y-h*.84,u-w*.12,y-h,u+.28*w,y-.97*h,u+.45*w,y-.58*h,u+w*.05,y-.25*h,u-.31*w,y-.33*h,u-.59*w,y+h*.07,u-w*.94,y+h*.02)
 poly(k[3],u-w+1,y-h*.26,u-w*.52,y-h*.83,u-w*.13,y-h,u+.25*w,y-h*.98,u-.18*w,y-h*.64,u-.5*w,y-h*.59)
 let n=I(w*2.3)
 for(let j=0;j<n;j++){
  let t=r()*T,rr=.75+.21*r(),vx=C(t)*rr,vy=S(t)*rr,X=u+vx*w,Y=y+vy*h
  if(j%6===0)X+=I(wind*1.65)
  let shade=vy+vx*.44
  let color=k[shade<-.78?3:shade<-.2?2:shade<.39?1:0]
  b(X,Y,ri(1,3),ri(2,3),color)
  if(j%7===0)b(X-2,Y-2,2,1,color)
 }
}
const walnut=ramp('512b27 694332 885836 a9713c'), sage=ramp('453538 665036 7e6935 9a7e3c'), mapled=ramp('943827 c35224 e97b27 ffad35'),moss=ramp('5b3626 97562b c58b35 e7b447')
function tree(x,y,s,kind=walnut,sid=15,narrow=false){
 seed=7381+sid
 let hh=I(s*83),wd=narrow?.68:1
 function xx(v){return x+I(v*s*wd)+I(wind*2)}
 function yy(v){return y-I(s*v)}
 fork(x,y,x-4*s,yy(36),xx(-3),yy(66),max(2,I(5*s)),'60362b','b36536')
 fork(x-3*s,yy(31),xx(-14),yy(49),xx(-23),yy(57),max(1,I(4*s)),'5e3229','935239')
 fork(x-4*s,yy(39),xx(10),yy(53),xx(18),yy(67),max(2,I(3*s)),'603229','a05730')
 path('723b2b',1,x-4*s,yy(35),xx(-23),yy(45),xx(-28),yy(59))
 path('743b28',1,x-2*s,yy(22),xx(17),yy(46),xx(14),yy(55))
 line(xx(15),yy(44),xx(22),yy(45),'673a2f')
 b(x-4*s,y-7*s,2*s,7*s,'8a4b2f')
 let form=sid%2?[[9,54,16,12],[-17,54,15,15],[2,61,18,19],[-14,67,15,14],[7,76,18,15]]:[[-4,45,13,11],[9,52,14,12],[-8,57,16,11],[6,64,12,11],[-2,70,13,13]]
 for(let [u,v,w,h] of form)leaves(xx(u),yy(v),I(w*s*wd),I(h*s),kind)
 for(let i=0;i<12;i++){
  let X=xx(ri(-27,18)),Y=yy(ri(41,52));if(i%3===1)line(X,Y,X+1,Y+3,kind[1])
  b(X,Y-1,2,2,kind[0])
 }
}
function pebbles(x,y,s){
 poly('874734',x-9*s,y-2*s,x-7*s,y-8*s,x-5*s,y-9*s,x+2*s,y-10*s,x+8*s,y-6*s,x+10*s,y,x-8*s,y)
 poly('c37448',x-9*s,y-3*s,x-7*s,y-8*s,x-5*s,y-9*s,x+3*s,y-10*s,x+2*s,y-5*s,x-3*s,y-4*s,x-5*s,y-1*s)
 poly('e6a168',x-7*s,y-8*s,x-3*s,y-11*s,x+5*s,y-10*s,x+2*s,y-8*s)
}


function frameBox(x,y,w,h,border,inside,n=1){b(x,y,w,h,border);b(x+n,y+n,w-2*n,h-2*n,inside)}
function windowLight(x,y,w,h,div,lit=1){
 let on=night*lit+rain*.15
 frameBox(x-3,y-3,w+6,h+7,chalk[2],chalk[6],1)
 frameBox(x-1,y-2,w+3,h+4,timber[1],timber[3],1)
 let glass=mix(blue[2],c('ffb572'),on)
 b(x,y,w,h,glass)
 poly(mix(blue[3],c('ffd18e'),on),x,y+h*.66,x+w,y+h*.18,x+w,y+h,x,y+h)
 for(let u=0;u<=w;u+=w/div)b(x+I(u),y,1,h,mix(timber[3],timber[1],night))
 for(let v=0;v<h;v+=6)b(x,y+v,w,1,mix(timber[3],timber[2],night))
 if(night>0)for(let j=1;j<h;j++)for(let i=1;i<w;i++){let X=dx+x+i,Y=dy+y+j;if(j%6&&i!=I(w/div)&&i!=I(2*w/div)&&X>=0&&X<W&&Y>=0&&Y<H)depth[Y*W+X]=11}
 b(x-3,y+h+1,w+7,2,chalk[6]);b(x-3,y+h+3,w+6,1,timber[2])
 if(lit>0)lamp(x+w*.5,y+h*.5,w*1.65,h*1.22,on*.49,2)
}
function porchRail(x,y,n){
 for(let i=0;i<=n;i++){
   b(x+i*6,y,3,13,chalk[4]);b(x+i*6+2,y,1,13,chalk[1])
   b(x+i*6,y+1,1,10,chalk[6])
   b(x+i*6-1,y+3,4,2,chalk[4]);b(x+i*6-1,y+9,4,2,chalk[5])
 }
 b(x-2,y-1,n*6+6,3,chalk[6]);b(x-2,y+2,n*6+6,1,chalk[1])
 b(x-1,y+11,n*6+5,2,chalk[5])
}
function lantern(x,y,size=1){
 let v=night+.5*rain
 b(x-1,y-5,2,5,earth[0]);b(x-4,y-2,8,2,timber[0])
 b(x-3,y,6,7,brick[2]);b(x-2,y,4,6,mix(c('ff7431'),c('ffefab'),v))
 b(x-1,y+1,2,4,'ffdb6d');b(x-4,y+6,8,1,timber[1]);b(x-2,y+7,4,1,timber[2])
 b(x-1,y+8,2,3,'d94427')
 lamp(x,y+3,10*size,11*size,.03+.88*night+.23*rain)
}
function buoy(x,y){
 oval(x,y,6,6,timber[1]);oval(x,y-1,6,6,chalk[7])
 b(x-2,y-7,4,13,brick[3]);b(x-6,y-3,13,4,brick[3])
 oval(x,y-1,3,3,brick[0]);b(x-1,y-3,4,4,brick[1])
}
function crate(x,y,w=12,h=11){
 b(x,y,w,h,timber[1]);b(x+1,y+1,w-2,h-2,timber[3]);b(x,y,w,2,timber[5])
 for(let i=2;i<w-2;i+=4)b(x+i,y+1,1,h-2,timber[2])
 line(x+1,y+h-2,x+w-2,y+2,timber[4],1)
 b(x+1,y,1,h,timber[4]);b(x+w-2,y,1,h,timber[2])
}
function fishSign(x,y){
 local(x,y,()=>{
   b(-16,1,33,13,timber[1]);b(-18,3,37,9,timber[1])
   b(-16,0,32,12,chalk[6]);b(-17,2,34,8,chalk[6])
   b(-15,1,30,10,blue[2]);b(-16,3,32,6,blue[2])
   b(-11,2,21,1,blue[3])
   sprite('.......www......./...wwwwwwww....w/..wwbwwwwwww..ww/.wwwwwwwwwwwwwww/..wwwwwwwwww..ww/....wwwww..w...w',{w:chalk[7],b:blue[1]},-9,3)
   b(-7,9,6,1,blue[4])
   p(-13,6,chalk[5]);p(13,6,chalk[5])
 })
}
function house(x,y){
 local(x,y,()=>{
 seed=859
 // lean-to and cedar shingles
 b(-58,-50,34,49,brick[1]);b(-56,-47,15,40,brick[2])
 b(-55,-42,8,11,blue[0]);b(-54,-41,6,9,blue[2])
 b(-54,-35,6,1,brick[5]);b(-52,-41,1,10,brick[4])
 poly(timber[1],-65,-48,-37,-66,-14,-66,-18,-48,-65,-45)
 poly(blue[2],-66,-51,-38,-68,-14,-67,-18,-51)
 path(blue[4],1,-66,-51,-38,-68,-14,-68)
 b(-65,-50,34,2,chalk[5]);b(-61,-47,2,42,timber[0])
 // dry-stack chimney
 b(-32,-106,10,42,chalk[2]);b(-31,-105,7,33,chalk[4]);b(-32,-104,2,35,chalk[6])
 for(let i=0;i<11;i++)b(ri(-31,-26),ri(-101,-81),ri(1,4),1,one(chalk[3],chalk[6]))
 b(-34,-108,14,4,blue[1]);b(-34,-108,14,1,blue[4]);b(-33,-104,13,1,timber[2]);b(-30,-112,5,4,brick[3])
 // front and side walls
 b(-42,-74,85,73,brick[2]);b(-40,-67,81,62,brick[3])
 b(-8,-66,50,58,brick[4]);b(28,-65,14,58,brick[5])
 poly(brick[2],-41,-68,42,-68,42,-62,0,-5,-41,-4)
 poly(brick[1],-41,-52,26,-52,-5,-5,-36,-5)
 for(let j=-60;j<-6;j+=5){
  b(-40,j,9,1,brick[1]);b(32,j,9,1,brick[4]);b(-22,j,12,1,brick[0])
 }
 b(-42,-9,84,6,timber[2]);b(-42,-10,84,2,chalk[5])
 b(-42,-68,3,59,chalk[4]);b(39,-69,3,59,chalk[6])
 // gabled loft in limewash
 poly(chalk[5],-43,-70,0,-112,43,-70,43,-64,-43,-64)
 poly(chalk[6],-40,-75,0,-111,5,-104,-11,-85,-6,-68,-40,-68)
 poly(chalk[4],6,-100,38,-74,39,-65,20,-65)
 for(let j=0;j<16;j++){let X=ri(-32,33),Y=ri(-102,-68);if(Y>-106+abs(X))b(X,Y,ri(1,4),1,one(chalk[3],chalk[6]))}
 // fascia, roof thickness and edge lights
 path(timber[2],4,-48,-69,-1,-113,46,-70)
 path(blue[1],3,-50,-71,-1,-116,48,-71)
 path(blue[3],2,-51,-72,-2,-117,1,-117,50,-72)
 path(blue[5],1,-51,-72,-2,-117)
 path(chalk[7],2,-44,-70,0,-110,44,-70)
 b(-52,-72,8,4,blue[1]);b(45,-72,8,4,blue[1]);b(-52,-72,8,1,blue[5]);b(45,-72,8,1,blue[4])
 b(-44,-70,89,5,chalk[5]);b(-44,-70,89,2,chalk[7]);b(-43,-65,86,2,timber[2])
 for(let X of [-43,39]){
  b(X,-75,4,13,chalk[5]);b(X,-75,4,2,chalk[7]);b(X-1,-65,6,4,chalk[4])
 }
 // high round attic window, painted shutters
 oval(0,-88,9,9,chalk[3]);oval(0,-89,9,9,chalk[7]);oval(0,-89,7,7,brick[2]);oval(0,-89,6,6,blue[2])
 b(-6,-90,13,2,timber[4]);b(0,-95,1,13,timber[4]);b(-3,-93,2,2,blue[4]);b(-9,-80,19,1,timber[3])
 for(let X of [-17,11]){
  b(X,-93,6,12,brick[3]);b(X,-93,6,2,brick[5])
  for(let i=1;i<4;i++)b(X+1,-92+i*3,4,1,brick[1])
 }
 b(-4,-105,9,1,chalk[3]);b(-2,-107,5,1,chalk[3])
 // door
 frameBox(-12,-51,25,46,timber[0],timber[2],2)
 b(-9,-45,20,38,'e08637')
 windowLight(-6,-39,13,22,3)
 b(-6,-11,14,3,chalk[5]);b(-6,-13,14,2,brick[1]);b(7,-20,2,2,'ffda69')
 lamp(0,5,24,7,night*.46,1);windowLight(24,-44,9,17,2);windowLight(-34,-43,10,16,2)
 b(-21,-37,5,6,blue[1]);b(-20,-36,3,2,blue[5])
 b(23,-22,14,3,chalk[6]);b(24,-20,12,1,brick[3])
 b(-36,-67,2,12,earth[1]);b(34,-67,2,12,earth[1])
 // awning casts a deep wedge
 poly(timber[1],-24,-54,30,-54,22,-44,-20,-44)
 poly(blue[2],-23,-61,23,-61,30,-50,-31,-50)
 for(let i=-4;i<4;i++){
   let x0=I(i*5.8),x1=I((i+1)*5.8)
   poly(i%2?'466298':'344879',x0,-60,x1,-60,(i+1)*7.5,-50,i*7.5,-50)
 }
 b(-23,-62,47,2,blue[1]);b(-30,-51,61,2,chalk[7])
 for(let i=0;i<10;i++){
  let x=-30+i*6
  b(x,-49,6,2,i%2?brick[4]:brick[5]);b(x+1,-47,4,1,chalk[6])
 }
 fishSign(0,-72)
 // landing, stairs, shade and handrail
 b(-56,-7,102,7,timber[1]);b(-55,-6,99,2,chalk[3])
 b(-56,-8,103,2,chalk[7]);b(-17,-8,34,3,earth[3]);b(-18,-6,36,2,chalk[6])
 b(-19,-4,38,2,timber[3]);b(-21,-2,42,2,chalk[6]);b(-23,0,46,2,timber[3]);b(-24,2,48,2,chalk[7])
 porchRail(-41,-20,4);porchRail(18,-20,4)
 for(let X of [-28,26]){
   b(X,-48,2,41,timber[1]);b(X,-47,1,33,chalk[3]);b(X-1,-10,5,3,chalk[4])
 }
 b(-43,-59,10,2,timber[2]);buoy(-39,-52)
 lantern(18,-40,.82)
 crate(-52,-19,12,11)
 b(36,-28,8,5,blue[2]);b(36,-30,8,2,chalk[5]);b(38,-26,4,1,chalk[6])
 })
}


function begin(t,water=0,stars=0){
 dx=dy=z=0;clock=t;rain=water;night=stars;sun=1-rain-night
 wind=(.09+.11*S(t*2.03)+.06*C(t*3.1)+.19*smooth(S(t*.83)))*(1+rain*.6)
 lights=[];a.fill(0);depth.fill(0)
}
function shore(){
 sky();mountains();bay();meadow()
 z=7
 for(let [x,y,w,h,pal] of [[18,146,23,14,darkhay],[42,139,15,10,dry],[88,150,20,9,darkhay],[182,157,16,7,dry],[240,154,18,10,honey],[375,139,21,15,darkhay]])mound(x,y,w,h,pal)
 tree(57,153,1.38,sage,31);tree(87,142,.79,walnut,90,true);tree(356,147,1.02,moss,24,true)
 pebbles(335,148,1.26);pebbles(321,151,.7)
 z=8
 poly('ce8855',20,157,64,150,223,153,237,162,99,165);poly('e99852',55,156,106,147,210,155,232,161,92,160)
 house(164,159)
}
function fixtures(){
 seed=81929
 z=8
 // weathered power pole
 let x=91
 smoothLine('573242',-8,65,x,61,3);smoothLine('6e3b37',x,63,130,86,4)
 b(x-2,60,5,98,timber[1]);b(x-2,60,3,98,earth[4]);b(x-2,60,1,98,chalk[5])
 for(let y of [59,64,70,107,123,144]){b(x-2,y,5,2,earth[1]);b(x-2,y,3,1,earth[3])}
 b(x-4,57,9,3,earth[0]);b(x-3,55,3,2,earth[6])
 path(blue[1],2,x,91,x+8,82,x+14,82,x+17,85,x+17,89)
 poly('5d6158',x+12,93,x+16,88,x+20,88,x+25,93,x+25,94,x+11,94)
 b(x+13,93,11,1,'97ada3')
 oval(x+18,95,3,2,mix(c('ddbc93'),c('fff9b5'),night));lamp(x+18,96,13,14,.03+night*.91+rain*.28)
 // fishing flags and rope
 b(279,118,3,45,earth[1]);b(279,118,1,45,timber[5]);b(278,116,5,3,blue[1])
 b(280,109,1,9,earth[1])
 smoothLine(timber[1],207,101,280,121,9)
 for(let j=0;j<7;j++){
   let n=(j+1)*.123,u=208+I(n*73),v=I(101+20*n+36*n*(1-n))
   let w=2*wind+S(clock*2-j*.55),k=[blue[2],chalk[7],brick[4],chalk[6],blue[3],chalk[7],brick[3]][j]
   poly(k,u-3,v,u+3,v+1,u+I(2*w),v+9+I(S(j*.91+clock*2)))
   line(u-2,v,u+2,v+1,mix(k,c('ffc08a'),.4))
 }
 for(let j=0;j<16;j++){
   let u=I(2*S(clock*3-j*.42)+j*.1),h=7-j*.32
   b(281+j,109+u,1,h,brick[3]);if(j<4)b(281+j,111+u,1,1,chalk[6])
 }
 // tackle
 for(let [x,y] of [[214,151],[231,156],[283,155],[98,152],[83,153],[69,150]]){
   tussle(one('995628','b86724','965128'),x,y+5,11,5,2,0,2)
   tussle('ef9d31',x+1,y+6,10,5,3,.07,2)
 }
 crate(219,146,15,13);crate(229,151,11,9)
 b(94,140,2,18,timber[0]);frameBox(89,133,13,9,timber[1],brick[3]);b(90,134,11,3,brick[5]);b(92,138,6,1,'ffdfb2')
 for(let [u,y] of [[204,162],[221,161],[233,164],[95,161],[77,161],[86,162],[22,164],[307,160],[371,162]]){
  tussle('b88540',u,y,7,9,5,.06);seeds(u,y,6,6,['a37b44','ffea95','ffffe5','fff2a1'])
 }
 for(let [x,y,w] of [[84,163,12],[52,155,32],[31,156,12],[329,157,29]]){
   b(x-w*.6,y,w,2,'da8748')
 }
}
function marker(x,y){
 b(x-2,y-20,5,20,earth[1]);b(x-1,y-19,3,18,earth[3])
 b(x-2,y-19,2,18,earth[5]);b(x-3,y-21,7,3,earth[2])
 b(x-3,y-21,7,2,chalk[5]);b(x-2,y-17,5,1,earth[0])
}
function bridge(){
 seed=457
 for(let x of [252,288,330,370]){b(x,182,5,15,'553437');b(x,182,3,15,'915039');b(x+1,186,1,7,'b6744a')}
 b(236,177,148,9,earth[1]);b(236,178,148,3,timber[3]);b(238,184,145,1,timber[0])
 for(let i=0;i<18;i++){
  let x=237+i*9,y=164+ri(0,1)
  b(x,y,9,15,timber[2])
  b(x,y,8,14,one('f4be78','ffcf83','f7c17b'))
  b(x+1,y+3,1,ri(3,8),one('f7d396','e2a15e'));b(x,y,9,1,'fff1b8')
  b(x,y+14,9,2,chalk[6]);if(i%2)p(x+6,y+12,timber[3])
 }
 for(let x of [251,294,337,377])marker(x,173)
 for(let x of [263,307,374])marker(x,186)
 smoothLine(timber[1],251,158,294,158,5)
 smoothLine(timber[1],294,158,337,158,5)
 smoothLine(timber[1],337,158,377,158,5)
 b(260,167,7,1,chalk[6]);b(260,169,7,1,chalk[5])
}
function skiff(x,y){
 local(x,y,()=>{
   // dark keel and lower bevel, a curved awning and hanging fishing lamp
   poly(earth[1],-43,-11,-31,-15,24,-15,43,-12,38,-3,32,0,17,3,-21,3,-37,-2)
   poly(earth[3],-41,-11,-27,-13,30,-14,41,-12,35,-8,25,-6,-22,-5)
   poly(earth[0],-39,-10,-26,-11,33,-12,38,-10,28,-6,-22,-6)
   b(-38,-17,2,7,earth[4]);path(earth[4],1,-40,-12,-30,-14,30,-14,41,-12)
   b(-25,-14,4,6,earth[3]);b(24,-14,3,7,earth[3])
   b(-21,-36,2,28,earth[0]);b(-22,-35,1,27,earth[4])
   line(-33,-36,-18,-33,timber[1],2);line(-33,-36,-18,-33,timber[4])
   lantern(-30,-30,1.2)
   poly(blue[0],-15,-7,-15,-21,-12,-27,-6,-30,16,-30,20,-27,23,-22,23,-7)
   poly(blue[2],-15,-21,-12,-27,-7,-30,16,-30,20,-27,22,-22,22,-10,-1,-9,-1,-21)
   poly(blue[3],-14,-24,-11,-28,-6,-30,15,-30,20,-27,21,-22,-1,-20,-1,-24)
   b(-1,-18,23,1,blue[1])
   poly(blue[0],-15,-7,-14,-23,-11,-27,-7,-27,-3,-24,0,-20,0,-7)
   b(-9,-16,7,6,earth[1]);b(0,-13,22,3,blue[1])
   for(let u of [-12,10]){
    path(timber[5],1,u-3,-10,u-3,-21,u,-27,u+4,-29,u+9,-27,u+12,-21,u+12,-8)
   }
   path(timber[1],1,-1,-26,4,-20,4,-11)
   path(earth[5],2,-42,-12,-33,-9,-20,-7,20,-7,34,-9,42,-12)
   path(chalk[6],1,-42,-12,-33,-9,-20,-7,20,-7,34,-9,42,-12)
   path(earth[3],2,-37,-7,-27,-4,-12,-3,23,-3,33,-5,38,-8)
   path(blue[1],1,-35,-4,-21,0,23,0,34,-3)
   b(-11,-10,8,2,earth[3])
 })
}
function flying(){
 let u=(clock*14+159)%520-79
 if(rain+night<.36)for(let j=0;j<5;j++){
  let x=u-j*10,y=34+I(j*1.8+3*S(clock*.85+j*.44))
  let tip=I(2.1*S(clock*5+j*.4))
  if(depth[I(y)*W+I(x)]<=3)path('fffef3',1,x-4,y+tip,x-1,y,x,y+1,x+2,y+tip)
 }
 for(let i=0;i<9;i++){
  let q=(clock*.29+i/9)%1, x=I(132+q*12+2*S(q*7+clock*.8)),y=47-I(q*36)
  let v=I(1+q*5)
  if(q<.86)for(let j=-v;j<=v;j++)for(let k=-v;k<=v;k++){
   let f=1-(j*j+k*k)/((v+.5)**2)
   if(f>0&&y+j>=0){let idx=x+k+(y+j)*W;a[idx]=mix(a[idx],c('fff3ce'),.58*(1-q)*sqrt(f))}
  }
 }
}
function frontShore(){
 seed=3245
 poly('d0874b',0,181,129,189,215,182,227,188,208,194,198,204,200,214,164,216,145,241,0,241)
 poly('ffc269',0,177,132,181,203,180,219,185,212,189,198,189,189,200,177,204,150,241,0,241)
 for(let i=0;i<42;i++){
  let x=ri(-10,216),y=ri(178,189)
  b(x,y,ri(3,16),ri(1,4),one('ffdf88','f8b358','ffd271'))
  tussle(one('ffc468','ffed9c','feac49'),x,y+4,ri(3,10),10,5,.04)
 }
 poly('e5a04a',-3,184,48,194,104,192,117,204,172,207,186,214,177,225,136,230,128,240,-3,240)
 for(let i=0;i<47;i++){
  let x=ri(0,187),y=ri(192,235)
  if(x>142+(238-y)*.6)continue
  let k=one('d98540','f2a74a','f19544','ffbd59','ffce65')
  oval(x,y,ri(7,16),ri(3,8),k)
  tussle(k,x,y+1,ri(5,17),12,10,-.38,2)
 }
 for(let [x,y,h,k,n,w] of [[8,222,29,'96542e',14,12],[33,216,38,'b07330',16,15],[91,236,24,'cf8036',13,13],[119,217,17,'af7234',8,10],[166,216,23,'af7834',13,10],[56,220,31,'ffdc6b',15,14],[82,206,23,'ffcb64',10,10],[150,222,31,'fdd466',15,14],[18,239,32,'e89937',19,19],[66,248,30,'f39a3b',20,22],[134,246,24,'ffb246',28,24],[163,247,18,'d77e3b',22,18]]){
  tussle(k,x,y,h,n,w,-.27,2)
  if(k[0]==='f')tussle('ffec97',x+3,y-7,h*.72,n-4,w*.8,-.14,2)
 }
 for(let [x,y,h] of [[45,206,18],[69,212,12],[4,217,25],[100,213,9],[113,217,15],[149,209,14],[177,202,10]]){
   for(let i=0;i<11;i++){
    let u=ri(x-9,x+9),v=y+ri(-3,4),hh=ri(4,h)
    line(u,v,u+I((-0.23+wind)*hh),v-hh,one('ffdc75','fff8b5','fff9cf'),1)
    b(u+I((-0.23+wind)*hh)-1,v-hh,2,3,one('fff8c5','fff4b4'))
   }
 }
}


function atmosphere(){
 // Lighting depends on surface distance. Sky and water have their own ramps.
 let canopy=night,rw=rain,v=night+rain,brightness=new Float32Array(N)
 let lightCloud=clock*.72
 for(let y=0;y<H;y++){
   let py=y/H,row=y*W,fogY=exp(-((y-106)*(y-106))/4200)
   let low=1-abs(.4-py)
   let top=cl(y/97)
   let skyS=I(9+32*top),skyG=I(15+59*top),skyB=I(65+143*top)
   let fogA=I(47+80*top),fogB=I(83+82*top),fogC=I(100+87*top)
   let shadeEdge=.4*cl((y-180)/60)
   for(let x=0;x<W;x++){
    let i=row+x,d=depth[i],k=a[i],r=k&255,g=k>>8&255,b=k>>16&255,Y=(r*.25+g*.65+b*.1)/255
    let dx=x/W-.5,edge=dx*dx*.28+shadeEdge
    let R=r,G=g,B=b
    if(d===1){
     let f=.04*Y
     R+=rain*(fogA+.11*(r-210)-r)+night*(skyS+f*r-6-r)
     G+=rain*(fogB+.12*(g-236)-g)+night*(skyG+f*g-8-g)
     B+=rain*(fogC+.12*(b-255)-b)+night*(skyB+f*b-10-b)
    }else{
     if(v>0){
      let far=d<=4?1:d===5?.53:d===6?.14:d===7?.17:d===8?.05:d===9?.005:0
      let haze=(.06+far*.98)*(.45+.55*fogY),clouds=1-haze
      let f=1-.3*edge,hl=Y*Y*Y*Y
      let nr=12+.07*r+Y*6+hl*48,ng=16+g*.083+Y*23+hl*85,nb=38+b*.099+Y*57+hl*103
      if(d<4){nr=24+r*.035;ng=29+g*.14;nb=81+b*.44}
      let a1=1-far*.48
      nr=nr*a1+skyS*(1-a1);ng=ng*a1+skyG*(1-a1);nb=nb*a1+skyB*(1-a1)
      let farR=90+36*fogY,farG=126+42*fogY,farB=146+49*fogY
      let rr=(13+r*.36+112*hl)*clouds+farR*haze,rg=(36+g*.31+30*Y+104*hl)*clouds+farG*haze,rb=(50+b*.34+32*Y+104*hl)*clouds+farB*haze
      if(d===9){rr+=r*.24;rg+=g*.07;rb+=b*.07;nr+=r*.105;ng+=g*.12;nb+=b*.08}
      if(d===10){rr*=.82;rg*=.84;rb*=.84;nr*=.6;ng*=.59;nb*=.61}
      R=r*sun+night*nr*f+rain*rr*f;G=g*sun+night*ng*f+rain*rg*f;B=b*sun+night*nb*f+rain*rb*f
     }
     let df=sun*((d<=4?.23:d===5?.10:0)*fogY)
     let lighten=1-0.16*edge
     R=R*(1-df)*lighten+251*df;G=G*(1-df)*lighten+212*df;B=B*(1-df)*lighten+175*df
    }
    if(d===11){R+=night*(249-R);G+=night*(156-G);B+=night*(99-B)}
    if(d===0){R=50;G=76;B=85}
    a[i]=rgb(cl(I(R),0,255),cl(I(G),0,255),cl(I(B),0,255))
    brightness[i]=sun*max(0,(Y-.79)*1.25)
   }
 }
 if(rain>0){
  for(let j=0;j<4;j++){
   let u=(clock*.045+j*.26+.01)%1,x=I(571*u-94),y=I(68+40*S(j*8+1)+4*S(clock*.4+j))
   for(let py=max(y-54,0);py<min(y+54,H);py++){
    for(let px=max(x-113,0);px<min(x+113,W);px++){
      let h=1-((px-x)/113)**2-((py-y)/54)**2
      if(h>0){let i=px+py*W;a[i]=mix(a[i],c('cde6fa'),h*h*.25*rain*(depth[i]>=7?.45:1))}
    }
   }
  }
 }
 // Luminaires are emissive in front of the blue ambient pass.
 for(let [x,y,w,h,power,hue] of lights){
  if(power<.01)continue
  let y0=max(0,I(y-h*1.8)),y1=min(H,I(y+h*1.8))
  for(let j=y0;j<y1;j++)for(let i=max(I(x-w*1.8),0);i<min(W,I(x+w*1.8));i++){
   let m=i+j*W,pix=a[m],r=pix&255,g=pix>>8&255,b=pix>>16&255
   let dd=((i-x)/w)**2+((j-y)/h)**2
   let add=power*(.46*exp(-dd*2.5)+.75*exp(-dd*9))
   if(hue===1)add=.66*power*exp(-dd*2.4)
   a[m]=rgb(min(255,I(r+245*add)),min(255,I(g+135*add)),min(255,I(b+51*add)))
   brightness[m]+=add*.25
  }
 }
 let light=new Float32Array(N)
 for(let j=0;j<H;j++){
  let v=0
  for(let i=-5;i<W;i++){if(i+5<W)v+=brightness[j*W+i+5]
   if(i>=6)v-=brightness[j*W+i-6]
   if(i>=0)light[j*W+i]=v/11}
 }
 for(let x=0;x<W;x++){
  let v=0
  for(let y=-5;y<H;y++){
   if(y+5<H)v+=light[(y+5)*W+x];if(y>=6)v-=light[(y-6)*W+x]
   if(y<0)continue;let idx=y*W+x,k=a[idx],v2=v*11
   a[idx]=rgb(min(255,I((k&255)+v2)),min(255,I((k>>8&255)+v2*.95)),min(255,I((k>>16&255)+v2*.8)))
  }
 }
 if(night>.01){
  seed=868
  for(let i=0;i<175;i++){
   let x=ri(0,W-1),y=ri(0,82),j=y*W+x
   if(depth[j]==1){
    let op=night*(.34+.25*S(clock*1.75+i))
    a[j]=mix(a[j],c('d4fbff'),op)
    if(op>.55&&i%7===0)b(x-1,y,3,1,mix(a[j],c('f9fbfb'),.25))
   }
  }
 }
}
function waterline(y=190){
 // Reflect the already lit banks in moving bands
 let still=a.slice()
 let near=mix(mix(c('47708c'),c('2f5567'),rain),c('0f2453'),night)
 let deep=mix(mix(c('83c8c9'),c('346281'),rain),c('0b1a40'),night)
 for(let j=y;j<H;j++){
  let d=j-y,amp=.4+.085*d+rain*2,d0=I((d+S(d*.55+clock*2)*1.3)*1.42)
  let fy=max(0,y-1-d0)
  let water=mix(near,deep,d/56)
  let shift=I(amp*(S(j*1.4+2.9*clock)+.6*C(j*.44-clock*2.4)))
  for(let i=0;i<W;i++){
   let k=j*W+i
   if(depth[k]!==0)continue
   let x=I(cl(i+shift+1.6*S(clock*1.72+i*.11+d*.69),0,W-1))
   let t=still[fy*W+x],v=.29+.055*S(j*.65+clock*2)
   if(i>273&&i<367&&j>=207){
    let sy=I(208+1.1*S(clock*2.17)),slot=I(cl(2*sy-j+5+1.4*S(clock*3+j),0,237))
    let mask=slot*W+I(cl(i+shift*.56+1.3*S(clock*2+slot*1.6),0,W-1));if(slot<sy+3&&depth[mask]===12){t=still[mask];v=.66-.01*(j-sy)}
    if(abs(i-318)<31&&j<sy+6){t=c('172736');v=.82}
   }
   a[k]=mix(water,t,v)
   if(j>211&&abs(i-288+shift)<4+(j-211)*.10&&S(j*2.8+clock*4)>.02)a[k]=mix(a[k],c('ffc075'),.21+.43*night)
  }
 }
 seed=2549
 for(let i=0;i<85;i++){
  let x=ri(140,383),j=ri(y+1,239),w=ri(1,12)
  let q=.5+.5*S(clock*2.12+i)
  x+=I(3*S(i*8+clock*2.54))
  for(let ii=x;ii<min(x+I(w*q),384);ii++){
   let k=j*W+ii
   if(depth[k]===0)a[k]=mix(a[k],i%4==0?c('214666'):c('fff7de'),q*(i%13===0?.88:.22)*(1-night*.72-rain*.25))
  }
 }
}
function drops(isTop=false){
 if(rain<.02)return
 seed=7764
 for(let i=0;i<538;i++){
  let u=ri(-20,W+80),v=ri(0,300),s=ri(8,16)/10
  let y=I((v+clock*135*s)%290)-16,x=I(u-y*.182)
  let len=ri(3,9),k=one('b3d6dc','98c5d7','e6f8e5'),op=(.11+.20*r())*rain
  for(let j=0;j<len;j++){
   let xx=x-I(j*.2),yy=y+j,idx=yy*W+xx
   if(xx>=0&&xx<W&&yy>=0&&yy<H)a[idx]=mix(a[idx],c(k),op)
  }
 }
 for(let i=0;i<110;i++){
  let x=ri(0,383),y=ri(isTop?10:155,239),q=(clock*1.4+r())%1
  if(q>.58||depth[y*W+x]===9)continue
  let w=I(1+q*9),col=mix(a[y*W+x],c('e9f9ff'),rain*(.62-q))
  if(y>=190||isTop&&x<118){b(x-w,y,2,1,col);b(x+w,y,2,1,col);b(x-1,y+1,3,1,col)}
  else{p(x-1,y,col);p(x+1,y-1,col)}
 }
}
function daylight(){
 shore();flying();fixtures()
 z=8
 bridge()
 z=10
 for(let y=183;y<199;y++){
   let start=230-(y-183)*2
   for(let x=start;x<W;x++)if(depth[y*W+x]===6&&(x<236||y>=186)){let k=y*W+x;depth[k]=0;a[k]=0}
 }
 frontShore()
 alongPier()
 z=8
 let sx=318+I(1.3*S(clock*.92)),sy=208+I(1.1*S(clock*2.17))
 z=12;skiff(sx,sy);z=8;smoothLine(timber[1],263,172,sx-35,sy-12,3)
 atmosphere();waterline(186);drops()
 seed=23589
 for(let i=0;i<32;i++){
    let u=r()*W+clock*4.8,xx=I((u+2*S(i+clock))%396)-5,yy=I(ri(116,216)+5*C(i+clock*.86)-3*S(i*3+clock*1.2))
    if(xx<0||xx>=W)continue
    let op=cl((.2+.82*S(clock*2.7+i*1.17))*(night+.67*sun))
    if(!op)continue
    let j=xx+W*yy
    if(depth[j]===9)continue
    a[j]=mix(a[j],c('fff7b1'),op)
    if(op>.45&&night>.35)for(let q of [-1,1,-W,W])a[j+q]=mix(a[j+q],c('ffd259'),op*.23)
 }

}


const people={k:'3b2936',l:'553138',d:'753934',s:'a95938',t:'db7e40',c:'ffc67e',p:'ff9367',n:'ffdf9e',h:'fff2c5',w:'fffbe1',o:'ff7130',r:'e83824',R:'a72a27',b:'30446a',B:'212c46',j:'507a9b',v:'a2b7be',g:'ffcf41',i:'784434'}
function shadow(x,y,w=9,h=2,k='ac784b'){
 if(isSprite)return
 for(let j=-h;j<=h;j++){let xx=I(w*sqrt(1-j*j/(h+.3)**2))
  for(let i=-xx;i<=xx;i++){
   let index=(y+j+dy)*W+x+i+dx
   if(index>=0&&index<N&&x+i+dx>=0&&x+i+dx<W)a[index]=mix(a[index],c(k),.72)
  }
 }
}
const headA='.....lllllll/...lldssssssdl/..ldsstdssssssl/.ldsstssssssdddl/.ldsssssssssdddl/lddssssssdsddddl/ldddddssdsccdddl/lddddssdccnncccl/.ldddcdcnnnnnncl/.lddpcdcnnknnnck/..llpcdcnnkcnnnk/...llldpnpccnnpk/.....llccnnnnnl/.......lllpppl'
const headB='....llllllll/...ldssssssdl/..ldststssssdl/.ldsssdssssssdl/.ldssdcssddssddl/.ldssccccnncdddl/.lddcnnnnnnnccdl/.ldcnnnnnnnnnncl/.ldcnknnnnnknncl/.ldcnknnnnnknncl/..lpppcnnnccppl/...llccnnnnccl/.....llpccpll/.......lpll'
const headBack='....lllllll/...ldssssssdl/..ldsssstsssdl/.ldssstssssssdl/.ldssssddssdddl/lddssddssssssddl/ldddsssdsssssddl/lddddddddddddddl/.lddddddddddddl/.llddddddddddll/..lllldddddlll/....llllllll/......llpll'
function player(x,y,{face=1,flip=false,walking=false,step=0,axe=-1,pick=false,dip=0,umbrella=false,glow=false,throwing=false,aim=null,tool=null}={}){
 x=I(x);y=I(y)
 let z0=z;z=9
 shadow(x-1,y,10,2)
 let f=walking?I(step*8)%8:0,walk=walking?[0,2,3,2,0,-2,-3,-2][f]:0
 let q=axe>=0?axe:0,kick=axe>=0?smo(q,.32,.6)*(1-smo(q,.79,1)):0
 let rise=axe>=0?smo(q,0,.26)*(1-smo(q,.3,.62)):0
 let lean=I(kick*3-rise*2),low=I(dip*3)+(walking?(f%4===2?-1:0):S(clock*3)>.7?-1:0)+I(2*kick-rise)
 let dir=flip?-1:1
 local(x,y,()=>{
   let draw=(s,x,y,w)=>sprite(s,people,dir===1?x:-x-w+1,y,dir===-1)
   let quad=(X,Y,w,h,col)=>b(dir===1?X:1-X-w,Y,w,h,col)
   let ln=(xx,yy,xx2,yy2,k,w=1)=>line(xx*dir,yy,xx2*dir,yy2,k,w)
   for(let i of [-1,1]){
    let tx=i*2+(face===1?i*walk:0),ty=-5-(walking&&((f>=4)===(i===1))?2:0)
    if(face!==1)ty+=I(i*walk*.22)
    draw('kkk/ktk/ksdk/kkkk',tx-1,ty+1,4)
    ln(i*2-1,-9+low,tx-1,ty,people.k,3);ln(i*2,-9+low,tx,ty,people.b,2)
   }
   draw('..kkkkkkk/.kwwwwwhk/kwwwcwccwk/khwcwccwwk/khcctihhhk/kptiiihcsk/.kbbbbbbk/.kbjbbjbk/.kbbkbbbk/..kk.kkk',-4+lean,-17+low,10)
   if(face!==2){
    draw('.kkkkk/kgggggk/ktttttk/kicctik/kttttik/.kkkkk',-8+lean,-11+low,7)
   }else draw('.kkkkkk/kttttttk/kcsssssk/kttggttk/kittttik/.kkkkkk',-3,-14+low,8)
   if(face===1){
    let tailY=walking?I(walk*.37):I(S(clock*4))
    draw('...kkk/..ldddl/.lldddl/.ldddl/kddddl/kdddl/kddl/kl',-12+lean,-27+low+tailY,7)
    draw('...kRorr/..kroorr/.krrooR/krrR',-13+lean,-24+low,8)
   }
   draw(face===1?headA:face===2?headBack:headB,-7+lean,-30+low,16)
   if(face!==2&&(clock+.77)%3.12<.097){
    let y=-21+low
    if(face===1){quad(3+lean,y,1,1,people.n);quad(2+lean,y+1,2,1,people.k);quad(8+lean,y,1,1,people.n)}
    else {quad(-2+lean,y-1,1,1,people.n);quad(4+lean,y-1,1,1,people.n)}
   }
   if(face===0){draw('krR.rr/rooror/RrrrR./.RR',-9+lean,-28+low,6)}
   if(face===1){draw('krR.rr/rooror/RrrrR./.RR',-10+lean,-28+low,6)}
   if(face===2)draw('rrr.rrr/roorrro/rrrRrrr/.r..rr/.r...rr/r....R',-3,-24+low,7)
   quad(-3+lean,-17+low,8,2,people.r);quad(-4+lean,-16+low,3,2,people.R)
   let sx=lean-1,sy=-14+low,tx=sx-walk,ty=sy+5
   if(dip>.1){tx=sx+4;ty=sy+I(4+dip*3)}
   if(throwing){tx=sx+8;ty=sy+1}
   if(umbrella||glow){tx=sx+6;ty=sy+2}
   if(axe>=0){
     let s=smo(q,.27,.62),ang=lerp(-1.41-rise*.83,.26,s)+(smo(q,.74,1)*-1.32)
     tx=sx+I(5+4*kick-3*rise);ty=sy+I(-5-5*rise+6*kick)
     const goalX=aim?abs(aim[0]):24,goalY=aim?aim[1]:0
     // Resolve the strike in projected pixels for every direction, including a diagonal reach.
     const endX=max(0,goalX-(pick?6:2)),endY=goalY-(pick?10:7)
     const move=s*cl(1-smo(q,.79,1))
     tx=I(lerp(tx,min(14,I(endX*.43)),move))
     ty=I(lerp(ty,cl(-10+(endY+9)*.34,-19,-3),move))
     let fx=I(lerp(tx+15*C(ang),endX,move)),fy=I(lerp(ty+15*S(ang),endY,move))
     ang=lerp(ang,Math.atan2(fy-ty,fx-tx),move)
     ln(tx-1,ty,fx,fy,timber[0],2);ln(tx,ty,fx,fy,timber[4])
     let corner=(u,v)=>[dir*(fx+u*C(ang)-v*S(ang)),fy+u*S(ang)+v*C(ang)]
     if(tool==="hammer"){quad(fx-3,fy-3,7,6,timber[0]);quad(fx-2,fy-3,5,4,timber[4]);quad(fx-2,fy-3,5,1,timber[6])}
     else if(tool==="spade"){quad(fx-3,fy-3,7,6,blue[0]);quad(fx-2,fy-2,5,4,blue[4]);quad(fx-1,fy+2,3,1,chalk[7])}
     else if(pick){
       poly(blue[0],...corner(-2,-8),...corner(2,-5),...corner(3,1),...corner(2,5),...corner(-2,8),...corner(-1,4),...corner(-1,-4))
       path(blue[4],2,...corner(-2,-8),...corner(1,-3),...corner(1,2),...corner(-1,6))
       path('fff8d6',1,...corner(-1,-8),...corner(2,-4),...corner(2,2),...corner(-1,6))
       quad(fx-2,fy-1,3,2,timber[2])
     }else{
     poly(blue[0],...corner(-2,-3),...corner(2,-3),...corner(4,5),...corner(-3,5))
     poly(blue[4],...corner(-1,-2),...corner(1,-2),...corner(3,4),...corner(-2,4))
     line(...corner(-3,4),...corner(3,4),chalk[7])
     }
   }
   if(umbrella){
    ln(tx,ty,tx,-34+low,people.k)
    let y=-35+low
    local(1,0,()=>{
      poly('a7312a',-17,y+5,-12,y-2,-4,y-5,3,y-5,11,y-2,17,y+5)
      poly('ff7836',-16,y+4,-12,y-2,-4,y-5,2,y-5,-5,y+4)
      poly('ed4426',-6,y+4,-2,y-5,3,y-5,7,y+4)
      poly('ffaf47',-14,y,-6,y-4,-2,y-4,-8,y)
      b(-1,y-7,2,3,earth[1]);b(-17,y+4,34,1,chalk[5])
      b(-7,y+5,15,1,brick[4])
    })
   }
   if(glow)lantern(dir*(tx+1),ty+3,.92)
   ln(sx-1,sy-1,tx-1,ty-1,people.k,4)
   ln(sx,sy-1,tx,ty-2,people.w,2)
   quad(tx-1,ty-1,3,3,people.c)
 })
 z=z0
}
const fur={k:'452e37',o:'78423c',p:'ff9890',h:'fff8d7',v:'ffdbac',w:'ffffff',c:'f2b288',d:'613648'}
const sitting='...kkkkkk/..kwwhhhhk/.kwwhhhhhhkkk/.khhkhhhhhhhhk..k/khhhkhhhwhhhhhkkwk/kphhhpphhhhhhhvkhk/.kvhhhhhhhhhvvhhk/..kkvhhhvchhvvkk/...khvkkvhhvvk/...kkk..kkkkk'
const flyingHare='...kkkkkk/..kwwwwwhkkkkk/.kwhhhhhhhhhhhkk..k/khhkhhhhhhhhhhhvkkhk/kphhhpphhhhhhhhvkwhk/.kwhhhhhhvvvvvhhkkk/..kvhvvvkkkkkkvhhk/.khhkkhk......kkhk/.kkk.kk.........kk'
const helix=['....kk/....khk/....khpk..kk/....khpk.khk/....khpkhpk/.....khhhk','...kk/...khk/....khk..kk/....khpkkhk/....khphppk/.....khhhk','........./..kk....kk/.khhk..khk/..khpkkhpk/...khphhk/....khhhk','..........kkkk/......kkkkhhpk/.....khhhhppk/......khhhkk']
function bunny(x,y,left=true,jump=0,nod=false){
 let z0=z;z=9
 x=I(x);y=I(y);let lift=I(S(jump*PI)*6)
 shadow(x,y,8-I(lift/2),1)
 const air=lift>1, ear=air?3:nod?2:(clock+.51)%3.6<.41?1:0
 const width=air?20:18
 local(x-width/2,y-lift,()=>{
  let ears=helix[ear],rw=max(...ears.split('/').map(q=>q.length)),low=air?-9:nod?-9:-10
  sprite(ears,fur,left?0:width-rw,low-(air?3:5),!left)
  sprite(air?flyingHare:sitting,fur,0,low,!left)
  let opening=air?7:6
  b(left?opening-1:width-opening-2,low,3,1,fur.h)
  if(!air){
   b(left?5:width-7,low-1,2,1,fur.w)
   if(nod){b(left?4:width-5,low+3,1,1,fur.h);b(left?3:width-5,low+4,2,1,fur.k)}
  }
 })
 z=z0
}
function sparkle(x,y,s){
 sprite('.rr.rr/rorrrr/rrrrrr/.rrrr/..rr',people,x-3,y)
 p(x-2,y+1,'fff3b7')
}
function alongPier(){
 let t=clock%32,walk=smo(t,.54,3.35),ret=smo(t,6.7,9.35)
 let pos=189+walk*59-ret*52-7*smo(t,28,31)
 let go=t>.54&&t<3.35||t>6.7&&t<9.35
 let white=210+58*smo(t,.81,3.18)-50*smo(t,7.02,9.47)
 let hopt=cl((t-.81)/2.37),hop2=cl((t-7.02)/2.45)
 if((hopt>0&&hopt<1)||(hop2>0&&hop2<1)){
  let u=hopt*6,v=hop2*6
  white=210+58*(F(u)+smooth(u%1))/6-50*(F(v)+smooth(v%1))/6
 }
 white-=8*smo(t,28,31)
 const hop=(hopt*6+hop2*6+smo(t,28,31)*2)%1
 player(pos,172,{walking:go,step:(walk*4+ret*4),flip:go&&t>6,face:1,umbrella:rain>.48,glow:night>.46,dip:t>3.4&&t<4.8?1:0})
 bunny(white,174,!(hopt>0&&hopt<1),hop)
 if(t>4&&t<5)sparkle(white,151-I(5*(t-4)))
}


const cornflower=['9b743a','31799b','5596c2','78bfda','416e9c'],whitebells=['b28a41','ffe599','fff9c6','fffacd','fff4b0']
function pine(x,y,s,pal,ord){
 seed=ord
 b(x-2,y-30*s,5,30*s,'5c3833');b(x-2,y-30*s,1,29*s,'b66334')
 for(let i=0;i<4;i++){
  let ox=x+I(wind*i*.9),v=y-I(s*(17+i*14)),w=I(s*(24-i*4)),h=I(s*(32-i*.8))
  poly(pal[0],ox-w,v-2,ox-w*.71,v-10,ox,v-h,ox+w*.72,v-9,ox+w,v-2,ox+w*.33,v+2,ox+w*.2,v,ox-1,v+3,ox-w*.52,v-1,ox-w*.55,v+1)
  poly(pal[1],ox-w,v-2,ox-w*.46,v-h*.64,ox,v-h-2,ox+w*.70,v-h*.28,ox+w*.28,v-h*.19,ox,v-h*.06,ox-w*.06,v-h*.2,ox-w*.55,v-4)
  poly(pal[2],ox-w,v-2,ox-w*.49,v-h*.61,ox,v-h-1,ox+w*.08,v-h*.77,ox-w*.12,v-h*.4,ox-w*.28,v-h*.47)
  for(let n=0;n<12;n++){
   let t=r(),u=ox+(r()>.52?1:-1)*w*t*.93,j=v-(1-t)*h*.92
   b(u,j,ri(1,3),ri(2,5),u<ox?pal[2]:pal[0])
  }
 }
}
const firColor=ramp('3a3840 4e4d3a 83703a 937e43')
function berryPlant(x,y,ripe=true){
 let u=I(wind*3)
 for(let j of [-1,1])path('704537',2,x,y,x+j*4,y-6,x+j*6+u,y-7)
 let pal=ramp('67412d 886333 b98734 e4b944')
 leaves(x-6+u,y-8,6,5,pal);leaves(x+6+u,y-7,6,5,pal);leaves(x+u,y-11,7,6,pal)
 if(ripe)for(let [xx,yy] of [[-8,-9],[-5,-7],[-1,-15],[5,-12],[8,-8],[1,-8]]){
    let X=x+xx+u,Y=y+yy
    b(X-2,Y-1,4,3,'882533');b(X-1,Y-2,3,3,'ec3726');b(X,Y-2,1,1,'fff39f')
 }
}
function reed(x,y){
 for(let i=0;i<13;i++){
 let X=x+ri(-8,8),Y=y+ri(-1,1),v=ri(8,18)
 let vx=X+I(v*(.1+wind)+ri(-6,5))
 line(X,Y,vx,Y-v,one('8b6234','a4833d','ad7639'))
 if(i%3===0){line(vx,Y-v+3,vx+1,Y-v-1,'905535',2);p(vx,Y-v,'ffdd82')}
 }
 tussle('9c6f32',x,y,9,14,8,-.38)
 tussle('ffe38e',x-2,y-1,8,9,8,-.24)
}
function stump(x,y){
 b(x-4,y-6,9,6,'69392c');b(x-5,y-3,11,3,'63332c');b(x-4,y-6,2,6,'b36536');b(x+1,y-4,1,4,'8d4d2e')
 oval(x,y-5,5,2,'8c4a30');oval(x,y-6,5,2,'ffd081');oval(x,y-6,3,1,'d58948');b(x-2,y-6,4,1,'ffce81')
}
function prize(x,y,id){
 if(id==='wood'){
  let pal={k:'552d2d',b:'8c432a',s:'ae5c31',d:'69332b',l:'fbb964',w:'ffea98',t:'e88c48'}
  sprite('.......kkk/.....kkllsk/...kkllsssbk/.kktttsssdkk/klllbssddkk/klwllbddk/kltllbkk/.kllbk/..kkk',pal,x-6,y-8)
 }else if(id==='stone'){
  poly('5d3e43',x-5,y-1,x-2,y-6,x+1,y-7,x+5,y-4,x+4,y,x,y+1)
  poly('b97959',x-5,y-1,x-2,y-6,x+2,y-5,x+1,y-2)
  line(x-3,y-4,x+1,y-6,'fff2bb')
 }
 else{
  sprite('.....rr...rr/....ror..ror/....ror.rrR/....orRrrR/....rrgrR/....gggg/....RggR/.....RR',people,x-6,y-8)
  b(x-1,y-2,2,2,'864530')
 }
}
function quarryStone(x,y,hits){
 local(x,y,()=>{
 poly('643d3b',-15,-3,-10,-12,-5,-17,5,-18,13,-10,15,-3,10,0,-9,1)
 poly('945542',-13,-4,-9,-13,-3,-17,6,-17,11,-11,5,-3,-1,-2)
 poly('cb8157',-13,-4,-10,-12,-4,-17,4,-17,1,-11,-4,-9,-6,-2)
 poly('eca467',-10,-11,-4,-17,5,-18,8,-15,3,-13,-6,-12)
 path('ffce86',1,-8,-14,-4,-17,5,-18)
 poly('68413f',4,-3,11,-10,12,-7,10,-3)
 path('c98a5d',1,-12,-4,-9,-6,-8,-10)
 if(hits){
  path('603641',1,7,-15,4,-12,6,-9,3,-8,4,-4)
  path('ffbc73',1,8,-15,5,-12,7,-9)
 }
 if(hits>1){
  path('583340',1,6,-10,0,-13,-2,-10,-5,-11,-7,-8,-10,-7)
  path('7c4141',1,-3,-17,-1,-16,-2,-11,-1,-9,-4,-5,-3,-2)
 }
 pebbles(-12,2,.52);pebbles(11,1,.38)
 })
}


// Shared raster and integer painter. The panorama and playfield use the same actors.
// Only the active sprite rectangle is cleared and transferred during gameplay.
const stampPool=new Map()
function stamp(w,h,cx,cy,t,draw,dynamic=false){
 let id=w+'x'+h,buf=dynamic?stampPool.get(id):null
 if(!buf){
  const ctx=surface(w,h)
  const image=ctx.createImageData(w,h)
  buf={ctx,image,bytes:new Uint32Array(image.data.buffer)}
  if(dynamic)stampPool.set(id,buf)
 }
 const {ctx,image,bytes}=buf
 isSprite=true;dx=dy=0;z=8;clock=t;wind=.04;rain=night=0;sun=1;lights=[];seed=711
 for(let i=0;i<h;i++)a.fill(0,i*W,i*W+w)
 draw(cx,cy)
 for(let i=0;i<h;i++)bytes.set(a.subarray(i*W,i*W+w),i*w)
 ctx.putImageData(image,0,0)
 isSprite=false
 return {img:ctx.canvas,cx,cy,opaque(x,y){
  let i=F(x)+cx,j=F(y)+cy
  return i>=0&&i<w&&j>=0&&j<h&&!!bytes[j*w+i]
 }}
}
export function drawTraveller(g,x,y,t,pose){
 const img=stamp(128,110,64,63,t,(u,v)=>player(u,v,pose),true)
 g.c.drawImage(img.img,x-img.cx,y-img.cy+I(pose.dip*5))
}
export function drawTruffle(g,x,y,t,left,jump,nibble,friend){
 const cell=stamp(28,32,14,28,t,(u,v)=>{
  bunny(u,v,left,jump,nibble)
  if(friend){
   const base=v-I(S(jump*PI)*6),h=base-(jump>.08&&jump<.92?6:5)
   const s=left?1:-1
   line(u-s*2,h-1,u,h+2,people.R,2)
   line(u-s*2,h-1,u+s*3,h-1,people.o)
   p(u,h,people.r)
  }
 },true)
 g.c.drawImage(cell.img,x-cell.cx,y-cell.cy)
}
export function panorama(context,seconds,water,stars){
 isSprite=false
 begin(seconds,water,stars)
 daylight()
 context.putImageData(new ImageData(new Uint8ClampedArray(a.buffer),W,H),0,0)
}
export function boatArt(tier,winter){
 return stamp(106,99,53,91,0,(x,y)=>{
  if(tier>=2){
   b(x+6,y-64,3,51,timber[0]);b(x+6,y-64,1,50,timber[5])
   line(x+7,y-63,x+32,y-12,timber[2]);line(x+7,y-63,x-29,y-14,timber[2])
   if(tier===3){
    poly(brick[1],x+4,y-60,x+4,y-22,x-23,y-25)
    poly(brick[3],x+3,y-60,x+2,y-25,x-21,y-27)
    poly(chalk[6],x+10,y-57,x+30,y-21,x+10,y-23)
    poly(chalk[3],x+12,y-53,x+25,y-27,x+30,y-21)
    line(x+9,y-35,x+23,y-35,brick[3],2)
    line(x-17,y-32,x+3,y-30,brick[6],2)
   }
   line(x+1,y-57,x+15,y-57,earth[1],2)
   lantern(x+14,y-52)
  }
  skiff(x,y)
  if(winter){line(x-9,y-30,x+16,y-30,'eefafe',2);line(x-38,y-11,x-24,y-8,'e6f7ff')}
  if(tier>0){
   for(let u of [23,26,29,32,35])b(x+u,y-13,3,6,timber[3])
   b(x+22,y-13,16,1,chalk[6]);buoy(x+29,y-10)
   line(x-39,y-13,x-34,y-18,timber[5],2)
  }
 })
}
export function makeTree(t,v,colors,scale,season){
 return stamp(92,114,46,101,.3,(x,y)=>{
  seed=1957+v
  if(t==='pine')pine(x,y,scale,colors,13+v)
  else tree(x,y,scale,colors,31+v,t==='birch'||v===7)
  if(t==='birch'){
   let ht=I(30*scale)
   line(x-1,y,x-4,y-ht,'e6c185',3);line(x-2,y,x-5,y-ht,'fff1ca')
   for(let i=3;i<ht;i+=5)b(x-I(i*.09),y-i,2,1,'7e5748')
  }
  if(season===3){
   for(let i=0;i<32;i++){
    let xx=x+ri(-17,17)
    for(let j=2;j<y-30;j++)if(a[j*W+xx]){
     b(xx,j,ri(1,4),ri(1,2),one('f7fffd','e0eef9','cfdeef'));break
    }
   }
  }
 })
}
export function fieldObject(t,v,season){
 return stamp(60,62,30,49,0,(x,y)=>{
  seed=23131+v*992
  if(t==='berry'||t==='bush')berryPlant(x,y,t==='berry')
  if(t==='grass'){
   const k=season===3?['9c8062','dbab70','fff7e0']:season===2?['a86532','ed912c','fff6b0']:['676035','b0ad42','f5e77a']
   tussle(k[0],x,y,13,20,8,-.45)
   tussle(k[1],x-1,y-1,16,18,6,-.2)
   tussle(k[2],x-3,y-2,14,8,6,-.31)
  }
  if(t==='rock')quarryStone(x,y,0)
  if(t==='stump')stump(x,y)
  if(t==='twig'){
    path(earth[0],2,x-6,y,x+1,y-1,x+7,y-6)
    path(earth[3],1,x-6,y-1,x+1,y-2,x+6,y-7)
    line(x+1,y-2,x-1,y-7,earth[1])
  }
  if(t==='reed')reed(x,y)
  if(t==='flower'){
    seeds(x,y,16,29,cornflower,-2);seeds(x-1,y,11,9,whitebells,-1)
    for(let i of [-4,4]){
     line(x+i,y,x+i+2,y-10,'907335')
     oval(x+i+2,y-10,3,2,'fff4c8');b(x+i+1,y-10,3,2,'ef7b32')
    }
  }
  if(t==='mush'){
    for(let [j,h] of [[-3,7],[3,4]]){
      b(x+j-1,y-h,3,h,'af5832');b(x+j-1,y-h,2,h-1,'fff8ca')
      oval(x+j,y-h,4,2,'b7372e');oval(x+j,y-h-1,3,2,'f2602e');b(x+j-2,y-h-2,2,1,'fff6b0')
    }
  }
  if(t==='stone'||t==='wood'||t==='wing')prize(x,y,t)
  if(season===3&&(t==='rock'||t==='bush'||t==='berry'||t==='stump')){
    for(let i=x-8;i<x+8;i++)for(let j=y-22;j<y-4;j++)if(a[j*W+i]){
      b(i,j-1,1,2,'f2fbff');break
    }
  }
 })
}
export const colors=ramp
