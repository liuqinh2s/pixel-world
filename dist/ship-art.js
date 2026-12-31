// An overnight coastal packet. Winter boats rest on runners instead of bobbing.
export function packet(g,x,y,t,frozen,id){
 const ink='#2a2032',canvas='#ffe39e',blue='#57dae3'
 const tint={orchard:'#86bc52',forge:'#ff774b',snow:'#5dbbee'}[id]
 const {line,box,ellipse,poly}=g
 ellipse(x,y+2,20,4,frozen?'#8fb8d0':'#195969')
 if(frozen){
  box(x-17,y,34,3,ink);box(x-16,y,32,1,'#becadb')
 }else{
  for(let i=0;i<3;i++)box(x-23+13*i+Math.round(Math.sin(t*3+i)*3),y+3+i%2,11,1,'#86e0d8')
  y+=Math.round(Math.sin(t*2))
 }
 box(x-3,y-36,3,29,ink);box(x-2,y-36,1,26,'#edb958')
 const wave=Math.round(Math.cos(t*4))
 poly([x-1,y-35,x+11,y-34+wave,x+7,y-32,x+11,y-30+wave,x-1,y-30],tint,ink)
 poly([x-4,y-30,x-13,y-14,x-4,y-15],canvas,ink)
 poly([x,y-28,x+6,y-27,x+10,y-22,x+11,y-15,x+1,y-13],canvas,ink)
 box(x+2,y-24,4,2,tint);box(x+2,y-21,7,4,tint)
 line(x-13,y-14,x+11,y-13,ink)
 for(const i of [-12,-6,7]){
  box(x+i,y-12,7,7,ink);box(x+i+1,y-11,5,5,'#c4793d')
  box(x+i+2,y-11,1,5,'#ffe78c')
 }
 poly([x-20,y-10,x-13,y-8,x+12,y-8,x+20,y-11,x+15,y-3,x+11,y,x-12,y], '#723a2a',ink)
 box(x-15,y-7,30,2,'#ec9950');box(x-12,y-3,24,2,'#b95d39')
 for(const i of [-10,-4,2,8]){box(x+i,y-6,4,3,ink);box(x+i+1,y-5,2,1,blue)}
 box(x+14,y-15,4,6,ink);box(x+15,y-14,2,3,'#fff785')
 const Y=y-44+wave
 box(x-6,Y,9,3,ink);box(x-5,Y+1,7,1,blue)
 box(x-3,Y-3,3,9,ink);box(x-2,Y-2,1,7,'#fffed6')
}
