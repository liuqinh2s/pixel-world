import {boatArt} from './lake-art.js'
const ink='#241d31',wine='#64273d',red='#c84235',fire='#fc7335',cream='#ffe6a4',ivory='#fffbd1'
const memo=new Map()
export function hull(tier,season){
 const id=tier*2+(season===3?1:0)
 if(!memo.has(id))memo.set(id,boatArt(tier,season===3))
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
export function boat(g,x,y,t,tier,season,wind,flourish=0){
 const a=hull(tier,season),{c,line,ellipse,box,dot}=g
 const v=Math.round(Math.sin(t*1.65)*(wind?2:1))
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
 if(tier>=2){
  for(let k=0;k<18;k++){
   const h=wind?Math.round(Math.sin(t*7-k*.43)*(.35+k*.09)):Math.round(k*.1)
   box(x+8+k,j-65+h,1,7-k*.32,red)
   box(x+8+k,j-65+h,1,1,fire)
   if(k===4)box(x+8+k,j-65+h,1,5,cream)
  }
  box(x+13,j-51,3,4,ivory);box(x-31,j-29,3,4,ivory)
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
