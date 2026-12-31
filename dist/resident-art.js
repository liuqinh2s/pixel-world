// Right-facing cels. Anchor the feet independently so that a long step
// doesn't stretch the head, horns or snout.
const pal={k:'#2f2033',s:'#513039',b:'#814839',m:'#b2683b',h:'#d2864d',a:'#f2b76a',y:'#ffda74',w:'#fff3ce',
 p:'#f6a280',q:'#d96a65',r:'#c3373a',l:'#acd9c7',t:'#459fa1',g:'#216070',u:'#7470aa',v:'#543e77',d:'#393251'}
const cel=rows=>rows.split('/')
const bull=cel([
 '......kkkkkkkkk.........','...kkkbmmmmmmmbkkk......','..kbmmmmhhmhhhhmmmkk....',
 '.kbmhhmmmhhhaahhhhmkk...','.kbhmmmmmmhhhhhhmmhmkk..','kbmmmmbbmmmhmmmhmmmmmkk.',
 'kbmmmbmmmmbmmmbmmmmbmmk.','kbbbmbmmbmbmbmmbmmbmbbk.','kmbbbmbmbbbmbbmbmbbmbbk.',
 'kbbbsbbsmbbbbbbsbbbbsbk.','kbbbsbbsbbbsbbsbbssbssk.','ksbbsbsbsbbssbssbssbssk.',
 'kssbssbsssbssbssbssssk..','.kskssssksssskssksksk...','..k.kkkskkksk.kk.k.k....',
 '.......k...k............'].join('/'))
const horns=cel([
 '.kk.............kk.','kwk...kkkkkk...kwk.','kwakkkmhhhhmkkkawk.','kawwmhaahhhhmmwwak.',
 '.kaahhmmhmmhhhmak..','..kkmbhhbhmbmhkk...','...kbbmbbmbbbbsk...','...ksbbskbsksbsk...',
 '...ksbswksbkwssk...','....ksbsbbbbssk....','....ksskkpppppkk...','.....kkphhaahhhk...',
 '......khskhhkshk...','......kphhhhhhmk...','.......kkmmmmkk....','.........kkkk......'].join('/'))
const heads={
 pig:cel('..kk.......kk.../.kppkk...kkppk../.kpqqkkkkkqqpk../.kqpppppppppqk../..kppwwwpppppk../.kqpppppppppppk./.kqpppkkppppkkk./.kqpqpkkppppkkk./.kqppppkkkkkkkkk/..kqppkppqqpqpqk/..kqqpkqkkpqkkqk/...kkqqkqqqqqqk./.....kkkkkkkkk..'),
 hare:cel('...kk.....kk..../..kwwk...kwwk.../..kpwk...kwpk.../..kpwk..kwwpk.../..klwk..kwpk..../..klwkkkkwwk..../...kwwwwwwwkk.../..kwwwwwwwwwlk../.kwwwwwwwwwwwk../.klwwkkwwwwwkkk./.klwwkkwwpwwkkk./.klwppwwkwkwwpk./..kllwwwwwwwwk../...kkllllllkk.../.....kkkkkk.....'),
 fin:cel('.......kk..kk.../....kkklkkkkak../...ktltlltllkk../..ktlltttttltk../kkgtltttttttttk./kyktlwwttttwwtk./.kagtwkktttwkkk./kyaatwkktttwkkk./.kaggtltkkkkkkkk/..kggllkppppppqk/...kggllkqqqqqk./....kkglllllkk../......kkkkkk....'),
 turkey:cel('.....kk.kk..../....krqkrqk.../..kkkrqqrkk.../.kttttttttk.../.ktlllllttkk../.kgtlwwkttaykk/.kgtlwkktyyyak/..kgtltkkakk../..kggttkrk..../..kggttkqrk.../.kgtgttkrrk.../.kgtgttkkk....'),
 mole:cel('....kkkkkkk...../..kkdbbddddkk.../.kdbbdduudddkk../kddvdddddkwkdk../kddvdddddkkkdkkk/kdddddggbbppppqk/.ksksssbhaapqqk./..kwwkkkskkwwk../..kkk......kk...')
}
const fan=cel('....kk.kk.kk..../..kkaykaykaykk../.kyyrrbrbrbyyak./.krbbbsbsbbbrk../kyybsbsksbsbsyk./krrbsbskbsbbrak./.kbbssksskbbbk../..kkbmmhmmkkk.../..kbmhhhhhhmbk../..kbmbmhhmmmbk../...kbbmbmmmbsk../....kbsbbbssk.../.....kkkkkkk....')
const critter=cel('...kkkkkk.../..kvuuuvvk../.kvvdddddkk./.kvddkwkwdk./.kdddrkrkdk./..kddddddk../...kkwwkk.../.....kk.....')
const bat=cel('k.......k/kk.....kk/kvkkkkkvk/kduuvvddk/kddrddrdk/.kddwddk./..kkkkk..')
export function drawResident(g,x,y,a,u,left,t,now){
 const {grid,box,ellipse,line,dot,poly}=g,{k,s,b,m,h,p,v,w,q}=pal
 const sign=left?-1:1,phase=t+a.seed,step=u<1?Math.round(Math.sin(u*Math.PI*4)*2):0
 const bob=step?1:0,breath=Math.sin(phase*2)>.65?1:0
 const stamp=(rows,dx,dy)=>grid(x+dx*sign-Math.floor(rows[0].length/2),y+dy,rows,pal,left)
 function foot(dx,i,color,width){
  const xx=x+dx*sign,yy=y+(step*i<0?-2:0)
  box(xx-width/2+step*i,yy-6,width,7,k);box(xx-width/2+step*i+1,yy-6,width-2,5,color)
 }
 switch(a.kind){
 case 'yak':{
  if(a.asleep)y+=4
  else for(const dx of [-10,-5,4,8])foot(dx,dx===-10||dx===4?-1:1,s,5)
  const tip=x-16*sign,dy=y-10+Math.round(2*Math.sin(phase*3))
  line(x-8*sign,y-14,tip,dy,k,2);ellipse(tip,dy+2,2,3,k);box(tip-1,dy+1,2,2,m)
  if(a.shorn>now){
   ellipse(x-3*sign,y-9,11,6,k);ellipse(x-3*sign,y-9,10,5,'#97614c')
   box(x-8,y-13,10,2,'#c38a60');box(x-6,y-7,11,3,'#683e39')
  }else stamp(bull,-3,-19-bob)
  stamp(horns,8,-21-bob+breath)
  if(a.asleep){
   box(x+7*sign,y-12,4,1,k)
   grid(x+9*sign,y-28+breath,['wwww','..w.','.w..','wwww'],pal)
   grid(x+15*sign,y-32-breath,['www','.w.','www'],pal)
  }
  break
 }
 case 'pig':case 'fin':case 'hare':{
  const coat=a.kind==='pig'?m:a.kind==='fin'?pal.g:pal.t
  foot(-3,-1,b,4);foot(3,1,b,4)
  ellipse(x,y-8-bob,6,7,k);box(x-5,y-11-bob,11,8,coat);box(x-3,y-12-bob,6,9,w)
  box(x-5,y-6-bob,11,2,s);box(x,y-6-bob,2,2,pal.y);box(x-5,y-12-bob,11,2,a.kind==='hare'?m:pal.r)
  for(const i of [-1,1]){
   const xx=x+6*i,yy=y-7-step*i
   ellipse(xx,yy,2,3,k);box(xx-1,yy-2,3,3,coat);box(xx-1,yy+1,3,2,a.kind==='pig'?p:a.kind==='fin'?pal.l:w)
  }
  stamp(heads[a.kind],0,-11-heads[a.kind].length-bob-breath);break
 }
 case 'mole':stamp(heads.mole,0,-8-bob);break
 case 'turkey':
  foot(-2,-1,h,3);foot(3,1,h,3);stamp(fan,-3,-16-bob);stamp(heads.turkey,4,-20-bob+breath);break
 case 'webSpider':
  for(const i of [-1,1])for(let j=0;j<3;j++){
   const xx=x+i*(7+j*2),yy=y-8+j*2
   line(x,y-3,xx,yy,k,2);line(xx,yy,xx+i,y-1-(step*i<0?j:0),k)
  }
  stamp(critter,0,-8-bob);break
 case 'bat':{
  const y0=y-20+Math.round(3*Math.sin(phase*3)),up=Math.sin(phase*16)>0
  for(const i of [-1,1]){
   const tip=x+12*i,r=y0+(up?-8:5)
   poly([x,y0,x+7*i,r-1,tip,r,tip-i,r+4,x+8*i,r+3,x+6*i,y0+3,x,y0+1],v,k)
   line(x+4*i,y0,x+7*i,r,pal.u)
  }
  grid(x-4,y0-4,bat,pal,left);break
 }
 case 'arm':{
  const reach=a.warn?Math.min(1,(now-a.warn)*1.18):0
  for(let i=0;i<3;i++){
   const fx=x+Math.round(Math.sin(phase+i*13)*6),fy=y-Math.floor((phase*4+i*3)%9)
   ellipse(fx,fy,1,1,v);dot(fx,fy-1,a.warn?pal.y:p)
  }
  const height=Math.floor(5+reach*19)
  for(let j=0;j<height;j++){
   const r=4-Math.floor(j*3/height),cx=x+Math.round((1+j*.21)*Math.sin(j*.25+phase*4)),cy=y-j
   box(cx-r-1,cy,r*2+2,1,k);box(cx-r,cy,r*2,1,v);dot(cx-r,cy,pal.u)
   if(j%4<2)dot(cx+r-1,cy,q)
  }
  break
 }
 }
 if(a.warn){const h=y-(a.kind==='bat'?37:29);box(x-1,h,3,6,k);box(x,h,1,5,pal.y);box(x-1,h+7,3,2,pal.r)}
}
