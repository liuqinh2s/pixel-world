import {paint,surface,border,slate as stone,tan as rope} from './pixels.js'
import {random} from './world.js'
const ink='#241d31',wine='#64273d',red='#c84235',fire='#fc7335',cream='#ffe6a4',ivory='#fffbd1'
const lake=['#182539','#213751','#25516a','#34708a','#46a9a8','#83d2c7']
const timber=['#341f31','#552935','#814032','#af5736','#de8340','#ffbb59','#ffe3a3']
const sail=['#713042','#aa2c34','#d84631','#f36132','#ff9851','#ffbb71','#ffde8d']
const memo=new Map()
function build(tier,winter){
 const c=surface(106,99),g=paint(c,53,91),{box,line,dot,ellipse,poly}=g,p=timber,r=random(82)
 // Spar and standing rigging.
 line(-9,-73,-9,-14,p[0],4);line(-8,-73,-8,-14,p[4],2);line(-8,-70,-8,-14,p[5])
 ellipse(-8,-73,3,2,p[1]);box(-10,-75,4,2,p[6])
 line(-9,-67,-38,-16,ink);line(-6,-64,36,-17,ink);line(-8,-69,23,-29,ink)
 line(-39,-18,-45,-26,p[0],3);line(-44,-26,-39,-20,p[5])
 line(-8,-70,-44,-25,ink)
 // Striped jibs. Curved seam positions are stepped by scanline.
 const full=tier===3,top=full?-65:-58,low=-31
 for(let y=top;y<=low;y++){
  let t=(y-top)/(low-top),w=Math.floor(t*25+Math.sin(Math.PI*t)*4)
  const a=-11-w,z=-11-Math.round(Math.sin(t*Math.PI)*3)
  if(w<1)continue
  box(a-1,y,z-a+3,1,ink)
  let col=t>.76||t<.15?sail:rope
  box(a,y,z-a+1,1,col[4]);box(a,y,Math.max(1,w*.22),1,col[6]);box(z-2,y,3,1,col[3])
  if(t>.45&&t<.51)box(a,y,z-a,1,p[2])
 }
 line(-38,-31,-11,-31,p[1],2);line(-37,-31,-12,-31,p[5])
 for(let y=top;y<-27;y++){
  const t=(y-top)/(-27-top),u=-5+Math.round(2*Math.sin(t*3)),w=Math.floor(4+t*25+Math.sin(t*3.14)*6)
  const col=y===top||t>.92?1:2
  box(u-1,y,w+3,1,ink);box(u,y,w+1,1,sail[col])
  if(y<=top+1)continue
  box(u,y,Math.floor(w*.65),1,sail[3]);box(u+1,y,Math.max(1,w*.29),1,sail[4])
  box(u,y,1,1,sail[5])
  if(t>.26&&t<.32||t>.76&&t<.86)box(u,y,w,1,t>.76?cream:'#f99547')
  if(!full&&t>.48&&t<.57)box(u+w-4,y,5,1,wine)
 }
 line(-6,top,1,top,p[5])
 // Mended cloth, brass stitching, crescent insignia.
 if(full){
  ellipse(6,-43,5,6,ivory);ellipse(8,-45,4,5,sail[3]);box(10,-43,1,5,cream);box(8,-41,5,1,cream)
 }else{
  poly([7,-48,14,-46,13,-40,6,-41],'#b14038','#77213a')
  for(let i=6;i<14;i+=3)box(i,-48+(i-6)*.26,1,2,cream)
  line(-5,-55,14,-35,sail[2])
 }
 line(-5,-28,30,-29,p[0],3);line(-5,-28,30,-29,p[4])
 for(let i=0;i<6;i++){
  const x=1+i*5,y=-63+i*5.8
  poly([x,y,x+5,y+5,x,y+7],[cream,'#ed6634','#55b6ab'][i%3],p[1])
 }
 // Covered wheelhouse, stove pipe, shingles and windows.
 box(19,-43,5,14,ink);box(20,-43,2,10,stone[3]);box(18,-44,7,3,ink);box(19,-44,5,1,stone[5])
 box(0,-29,30,20,p[1]);box(1,-28,28,16,p[3])
 for(let x=2;x<29;x+=4){box(x,-26,1,13,p[2]);box(x+1,-26,1,12,p[4])}
 for(let x of [2,12,22]){
  box(x,-27,7,10,ink);box(x+1,-26,5,7,'#df7c31');box(x+1,-26,5,5,cream);box(x+1,-26,3,2,ivory)
  box(x+3,-26,1,7,p[1]);box(x,-23,7,1,p[2]);box(x-1,-18,9,1,p[5])
 }
 for(let i=0;i<3;i++){
  let x=1-i*2,y=-38+i*3
  box(x,y,27+4*i,5,ink);box(x,y,27+4*i,3,lake[3]);box(x,y,27+4*i,1,lake[5])
  for(let j=x+1;j<x+26+4*i;j+=5){box(j,y+1,1,3,lake[1]);box(j+1,y+1,2,1,lake[4])}
 }
 box(-4,-29,37,2,p[1]);box(0,-29,25,1,p[5]);box(0,-39,28,2,lake[1]);box(0,-39,24,1,lake[5])
 if(winter){box(-1,-41,30,2,'#ecfeff');box(-2,-40,32,1,'#c0dfee')}
 // Barrels and net bags at the bow.
 for(const [x,y] of [[-28,-18],[-18,-16],[33,-16]]){
  box(x-4,y-5,9,9,p[1]);box(x-3,y-5,6,9,p[3]);box(x-3,y-4,1,7,p[4])
  ellipse(x,y-5,4,2,p[1]);ellipse(x,y-6,3,1,p[5])
  for(let v of [-3,1]){box(x-4,y+v,9,1,ink);box(x-3,y+v,3,1,lake[4])}
 }
 poly([-43,-20,-32,-17,-7,-15,42,-17,39,-9,33,-3,20,0,-25,-1,-35,-6],p[1],ink)
 for(let j=0;j<4;j++){
  const y=-16+j*4
  let x=-39+j*3,w=80-j*5
  box(x,y,w,3,j<1?p[3]:j===1?lake[4]:j===2?lake[2]:p[2])
  for(let k=0;k<10;k++){
   const a=x+2+r()*(w-7)
   box(a,y+1,r()*4,1,j===0?p[5]:j===1?lake[5]:j===2?lake[3]:p[3])
  }
  box(x,y,2,1,p[5])
 }
 line(-43,-21,-26,-17,p[0],3);line(-43,-21,-26,-17,p[6])
 line(-26,-17,33,-18,p[0],3);line(-26,-17,33,-18,p[5]);line(-26,-16,33,-17,p[4])
 line(33,-18,43,-19,p[0],3);line(33,-18,43,-19,p[6])
 line(-43,-21,-35,-7,p[2],2);line(-43,-21,-35,-7,p[5])
 for(let x of [-30,-22,-14,4,13,22,32]){
  box(x,-17,2,10,p[1]);box(x,-17,1,8,p[4]);dot(x,-15,cream)
 }
 for(const x of [-21,20]){
  ellipse(x,-9,4,4,ink);ellipse(x,-9,3,3,p[5]);ellipse(x,-9,2,2,lake[1]);dot(x-1,-10,lake[5])
 }
 // A rope ladder and life ring hang over the gunwale.
 for(let x of [-10,-4])line(x,-19,x+1,-3,ink,2)
 for(let i=0;i<5;i++){box(-10,-18+i*3,8,2,p[1]);box(-10,-18+i*3,7,1,p[6])}
 ellipse(8,-13,6,6,ink);ellipse(8,-13,5,5,red)
 box(6,-18,4,11,ivory);box(3,-14,11,3,cream)
 ellipse(8,-13,3,3,wine);ellipse(8,-13,2,2,lake[2]);box(4,-16,2,1,cream)
 if(tier){
  // The repaired fishing deck sits just above the waterline.
  for(let i=0;i<5;i++){
   const x=12+i*6,y=-6+Math.round(Math.sin(i)*.66)
   box(x,y,6,9,ink);box(x,y,5,6,p[3]);box(x,y,5,3,p[4]);box(x,y,5,1,p[6])
   dot(x+2,y+4,ink);box(x,y+6,5,2,p[1])
  }
  for(let x of [10,42]){
   box(x,-10,4,15,ink);box(x+1,-8,2,11,p[3]);box(x+1,-9,3,1,p[5])
   box(x,-6,4,2,cream);box(x,-5,3,1,p[4])
  }
  line(13,-8,18,-5,rope[5]);line(18,-5,22,-8,rope[5])
  // A folded net at the edge of the deck.
  for(let i=0;i<4;i++)line(31+i*2,-7,26+i*2,1,lake[4])
  for(let i=0;i<4;i++)line(28+i*2,-7,32+i*2,0,lake[5])
 }else{
  for(let x of [-33,25]){line(x,-16,x+6,-5,p[0],3);line(x,-16,x+6,-5,p[4],2);dot(x+1,-14,p[6])}
 }
 border(c,ink)
 const mask=c.getImageData(0,0,106,99).data
 return {img:c.canvas,cx:53,cy:91,opaque:(x,y)=>Math.abs(x)<53&&y>=-91&&y<8&&
  mask[4*((91+Math.floor(y))*106+53+Math.floor(x))+3]>0}
}
export function hull(tier,season){
 const id=tier*2+(season===3?1:0)
 if(!memo.has(id))memo.set(id,build(tier,season===3))
 return memo.get(id)
}
export function ripples(g,x,y,t,r,col){
 for(let s of [-1,1]){
  const a=t*2+s*2
  g.box(x+Math.sin(a)*2-r*.51,y+s*r*.36,r,1,col)
  g.box(x+s*r*.83-2,y+s*r*.2,4,1,col)
  g.box(x-s*r,y-1,2,2,col)
 }
}
export function boatWater(g,x,y,art,t){
 const {c,box,ellipse}=g
 ellipse(x,y,39,6,'#10396790')
 c.save()
 for(let i=0;i<52;i+=2){
  c.globalAlpha=.47*(1-i/55)
  const drift=Math.round((1+i*.078)*Math.cos(i*.55+t*2)+Math.sin(i*.43-t*3))
  c.drawImage(art.img,0,art.cy-i-2,106,2,x-53+drift,y+i,106,2)
 }
 c.restore()
 for(let i=0;i<20;i++){
  const u=(t*.29+i*.433)%1
  box(x+(i%2?1:-1)*(u*12+10+i),y+Math.sin(i*3.4+t)*2+u*3,1+(1-u)*7,1,i%3?'#afe7d8':'#fcfff2')
 }
}
export function boat(g,x,y,t,tier,season,storm,flourish=0){
 const a=hull(tier,season),{c,line,ellipse,box,dot}=g
 const v=Math.round(Math.sin(t*1.65)*(storm?2:1))
 const j=y+v
 c.drawImage(a.img,x-a.cx,j-a.cy)
 if(flourish>0){
  const end=1-flourish/3,target=[0,24,-6,6][tier],height=[0,2,51,45][tier]
  for(let i=0;i<21;i++){
   const age=end*1.48-(i%6)*.1
   if(age<0||age>1)continue
   const l=age*(2-age),k=i*2.4,xx=x+target+Math.sin(k)*l*35,yy=j-height-35*l+Math.cos(k)*l*23
   const w=(age<.4?2:1)
   const col=i%2?'#ffbd32':'#ffffda'
   box(xx-w,yy,w*2+1,1,col);box(xx,yy-w,1,w*2+1,col)
  }
 }
 // Cloth motion, bell, and the lamps on the bow and mast.
 for(let k=0;k<19;k++){
  const h=Math.cos(t*(storm?10:6)+k*.34)*k*.11
  let u=x-10-k,q=j-72+h
  box(u,q,1,7-k*.3,ink);box(u,q,1,5-k*.26,red);box(u,q,1,1,fire)
  if(k===4||k===5)box(u,q,1,5,cream)
 }
 for(const [i,h] of [[-40,-27],[-8,-68],[33,-29]]){
  if(h===-68&&tier<2)continue
  const u=x+i+(h===-68?6:0),z=j+h
  line(u,z,u,z+6,ink);box(u-3,z+4,7,9,ink);box(u-2,z+5,5,6,wine)
  box(u-2,z+5,4,5,tier>=2?fire:timber[3]);box(u-1,z+6,2,3,tier>=2?ivory:cream)
  box(u-3,z+4,6,1,timber[5]);dot(u,z+13,fire)
 }
 if(tier){
  for(let i=0;i<5;i++){
   let h=(t*.4+i*.21)%1
   c.globalAlpha=.45*(1-h)
   ellipse(x+21-h*14+Math.sin(i+t)*3,j-45-h*28,2+h*6,2+h*5,'#fff8dd')
  }
  c.globalAlpha=1
 }
}
export function lure(g,x,y,f,t,reduce){
 const {line,box,ellipse,dot}=g
 const sign=f.dx<0?-1:1
 const tx=Math.round(x+sign*18+f.dx*.16),ty=Math.round(y-29+Math.sin(t*5)*1.5-(f.held?6:0))
 const a=Math.min(f.t/.36,1)
 let X=Math.round(x+f.dx*a),Y=Math.round(y+f.dy*a-24*Math.sin(a*Math.PI))
 if(f.phase==='fight'){X+=Math.round(Math.sin(f.t*4)*9);Y+=Math.round(Math.cos(f.t*5)*3)}
 line(x+sign*5,y-8,tx,ty,'#352031',2);line(x+sign*5,y-8,tx,ty,'#ffbc60')
 ellipse(x+sign*9,y-12,3,3,ink);ellipse(x+sign*9,y-12,2,2,'#fa9138')
 const mx=(X+tx)/2,my=(Y+ty)/2+(f.held?0:4)
 line(tx,ty,mx,my,'#fff9debb');line(mx,my,X,Y-2,'#fff9debb')
 if(a<1)return
 ripples(g,X,Y,t,6+3*Math.sin(t*4),'#b8f7ef')
 const b=Y+(f.phase==='bite'?1:-3)+Math.sin(t*6)
 box(X-1,b-3,3,6,ink);box(X-1,b-2,3,3,'#fa372a');box(X-1,b+1,3,2,ivory)
 if(f.phase==='bite'){
  const h=Y-26+Math.sin(t*12)
  ellipse(X,h,7,8,ink);ellipse(X,h,6,7,'#ffbe39')
  box(X-1,h-5,3,7,ink);box(X-1,h+3,3,2,ink)
 }
 if(f.phase==='fight'){
  const dx=X+Math.sin(t*9)*7
  ellipse(dx,Y+4,7,3,'#133658a4')
  for(let i=0;i<7;i++){
   const u=(t*2+i*1.37)%1
   box(dx+Math.sin(i*7)*u*16,Y-Math.sin(u*3.14)*6,2,1,ivory)
  }
 }
}
export function fishIcon(d,x,y,id){
 const {ellipse,line,poly,box,dot}=d
 const p=id==='carp'?['#9d3132','#ec5738','#ffac43']:id==='moonfish'?['#5c3595','#9b74d7','#f5b6df']:['#145275','#2186ad','#5dcecd']
 poly([x+4,y,x+10,y-5,x+9,y,x+10,y+5],p[1],ink)
 poly([x-3,y-3,x+4,y-7,x+5,y],p[0],ink)
 ellipse(x-1,y,8,5,ink);ellipse(x-1,y,7,4,p[0]);ellipse(x-1,y+1,7,3,p[2]);ellipse(x-2,y+2,5,2,cream)
 box(x-7,y-2,10,2,p[1]);box(x-6,y-1,2,2,ink);dot(x-6,y-1,ivory)
 line(x-1,y,x+2,y+2,p[0],2);box(x,y-2,2,1,ivory);box(x+3,y,2,1,ivory)
}
