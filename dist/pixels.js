// Integer pixel painters. Runtime sprites are transparent offscreen canvases.
export function surface(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;return c
}
export function paint(c,x0=0,y0=0){
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x+x0),Math.round(y+y0),Math.round(w),Math.round(h))}
 const dot=(x,y,color)=>box(x,y,1,1,color)
 function line(x,y,a,b,color,width=1){
  x=Math.round(x);y=Math.round(y);a=Math.round(a);b=Math.round(b)
  const n=Math.max(1,Math.abs(a-x),Math.abs(b-y))
  for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,width,width,color)
 }
 function ellipse(x,y,w,h,color){
  for(let i=-h|0;i<=h;i++){
   const d=Math.floor(Math.sqrt(1-i*i/(h+.23)**2)*w+.22)
   box(x-d,y+i,2*d+1,1,color)
  }
 }
 function poly(p,color,edge){
  let min=Infinity,max=-Infinity
  for(let i=1;i<p.length;i+=2){min=Math.min(min,p[i]);max=Math.max(max,p[i])}
  for(let y=Math.ceil(min);y<=max;y++){
   let xs=[]
   for(let i=0;i<p.length;i+=2){
    let j=(i+2)%p.length,ay=p[i+1],by=p[j+1]
    if((ay<=y&&y<by)||(by<=y&&y<ay))xs.push(p[i]+(p[j]-p[i])*(y-ay)/(by-ay))
   }
   xs.sort((a,b)=>a-b)
   for(let i=0;i+1<xs.length;i+=2)box(Math.round(xs[i]),y,Math.round(xs[i+1])-Math.round(xs[i])+1,1,color)
  }
  if(edge)for(let i=0;i<p.length;i+=2)line(p[i],p[i+1],p[(i+2)%p.length],p[(i+3)%p.length],edge)
 }
 function grid(x,y,rows,pal,flip=false){
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const col=pal[rows[j][i]];if(col)dot(x+(flip?rows[j].length-i-1:i),y+j,col)
  }
 }
 // Unscaled sprite or source rectangle in the same local coordinates as box().
 function blit(img,x,y,u=0,v=0,w=img.width,h=img.height){
  c.drawImage(img,u,v,w,h,Math.round(x+x0),Math.round(y+y0),w,h)
 }
 return {box,dot,line,ellipse,poly,grid,blit,c}
}
export function border(c,col){
 const w=c.canvas.width,h=c.canvas.height,src=c.getImageData(0,0,w,h),dst=c.createImageData(w,h)
 const n=parseInt(col.slice(1),16),a=src.data,b=dst.data;b.set(a)
 for(let i=w*4;i<a.length-4*w;i+=4)if(!a[i+3]&&(a[i-1]||a[i+7]||a[i-w*4+3]||a[i+w*4+3])){
   b[i]=n>>16;b[i+1]=n>>8&255;b[i+2]=n&255;b[i+3]=255
 }
 c.putImageData(dst,0,0)
}
export const dark='#282133',bark=['#342437','#523337','#784439','#a35a39','#d88a4b','#f7bb69']
export const greens=['#143f41','#1a5944','#2a7646','#479943','#7ab745','#b3d748','#e0e964']
export const pine=['#102f3b','#174945','#196052','#257e59','#449957','#75b957','#b0d363']
export const ochre=['#62283c','#92352e','#be4825','#de6624','#ef8d2c','#ffba3c','#ffe66a']
export const sage=['#1b4141','#285645','#427447','#6e9948','#9abc4f','#cfd851','#ffe975']
export const slate=['#323143','#444253','#656478','#88869a','#b6b9ba','#e0dccc','#fff1cd']
export const tan=['#472939','#88432c','#ba6732','#dd9142','#f8c460','#ffe299','#fff4cb']
