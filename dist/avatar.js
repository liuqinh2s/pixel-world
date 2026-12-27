import {heads,straw,brimFace,hood,coats,boots} from './thread.js'
import {baseLook,dyes,skins,hairs,irises} from './looks.js'

const ink='382336',eye='301f2c',milk='fffce2',flax='ffda75'
const art={k:ink,l:'532c36',d:'74373a',w:'fff6d9',f:'fff4ce',s:'ffdcaa',t:'e7b985',a:'d5914b',o:'a75635',m:'763636',
 W:milk,P:'ffa194',z:'f2b988',I:flax,N:'ffc569',K:'ffd981',G:'a54a24',g:'d27326',y:'f4a330',j:'fed053'}
const smooth=[
 '.....kkkkkk/...kkcccccckk/..kccnnnnnncck/.kccnnnnnnnnnck/.kcnnnnnnnnnnnk/kpcnnnnnnnnnccpk/kpcnnnnnnnnnccpk/kpcnnennnnnencpk/.kcnnennnnnencpk/.kccZZnnnnnZZck/..kdnnnncnnnndk/...kpcnnnnncpk/....kkccccckk',
 '.....kkkkkk/...kkcccccckk/..kccnnnnnncck/.kccnnnnnnnnnck/.kcnnnnnnnnnnnck/kpcnnnnnnnnnnnnk/kpcnncnnnnnnnnnk/kpcnccpnnnennnenk/.kpccppnnnennnenk/.kpcdppnnnZZnnnck/..kpccnnnnnncnnk/...kkpccnnnnnnk/.....kkpccccck',
 '.....kkkkkk/...kkcccccckk/..kccnnnnnncck/.kccnnnnnnnnnck/.kcnnnnnnnnnnnk/kpcnnnnnnnnnccpk/kpcnnnnnnnnnccpk/kpccnnnnnnnnccpk/.kpccnnnnnnccpk/..kpccccccccpk/...kppccccppk/....kkkkkkkkk'
]
const crop=[
 '.......kk/....kkkhhkkk/..kkhuiiuuuhkk/.khuuiuuuuhhuhk/.khhuihuuhuhhhdkk/khdhhhdhdhhddhhk/khdhdcpddhpcpddk/khdpcnnpddnnccdk/.kdcnnnncpnnncdk/.klcnnnnnnnnnclk',
 '.......kk/....kkkhhkkk/..kkhuiiuuuhkk/.khuuiuuuuhhuhk/.khhuihuuhuhhhdkk/khdhhhdhdhhddhhk/khdhhdhdhddccddk/khdhhdhdhdcnncck/klhdhdhdhpcnnnck/.kldhdpddcnnnnnk/.klhdppdknnnnnnkk/..khhdlk/..klldlk/...kkklk',
 '.......kk/....kkkhhkkk/..kkhuiiuuuhkk/.khuuiuuuuhhuhk/.khhuihuuhuhhhdkk/khdhhhdhuhhdhhhk/khdhhuhhhuhhhddk/khdhhhhdhhhhdhdk/.kldhdhldhddhdlk/.klhhdlhddhdlhdk/..kldhddhldhddk/...kldlldddllk/....kkkkkkkkk'
]
const cache=new Map()
function each(pattern,visit){
 let points=cache.get(pattern)
 if(!points){
  points=[]
  pattern.split('/').forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]!=='.')points.push([x,y,row[x]])})
  cache.set(pattern,points)
 }
 for(let i=0;i<points.length;i++){const a=points[i];visit(a[0],a[1],a[2])}
}
const ramp=(ids,colors)=>Object.fromEntries([...ids].map((c,i)=>[c,colors[i]]))
export function figure(paint,v=baseLook,pose={},time=0){
 const {face=0,flip=false,walking=false,step=0,lean=0,low=0,working=false,smile=false}=pose
 const side=face===1,back=face===2,dir=flip?-1:1
 const stride=walking?Math.round(step*8)&7:0,swing=[0,1,2,1,0,-1,-2,-1][stride]
 const skin=skins[v.skin],hair=hairs[v.hairColor],hat=dyes[v.hatColor],cloth=dyes[v.topColor],leg=dyes[v.legColor]
 const boot=dyes[v.shoeColor],neck=dyes[v.scarfColor],pack=dyes[v.bagColor]
 const body={...art,...ramp('pcnZ',skin),...ramp('RrO',neck.slice(1)),...ramp('bqQ',leg),...ramp('moa',pack.slice(1))}
 const head={...body,...ramp('ldhui',hair),B:hair[1],D:hair[3],e:skin[2]}
 const hatPal={...body,...ramp('Ggyj',hat),W:milk,I:v.hatColor===2?flax:hat[3],K:hat[3],t:hat[2],l:ink}
 const dot=(x,y,c)=>{if(c)paint(dir*(x+lean),y+low,c)}
 const grid=(x,y,pattern,pal=head)=>each(pattern,(u,j,k)=>dot(x+u,y+j,pal[k]))
 const bar=(x,y,n,c)=>{for(let i=0;i<n;i++)dot(x+i,y,c)}
 const hairMode=v.hair,braid=hairMode===5,pony=hairMode===3,long=hairMode===4
 const hidden=v.hat===3
 if(!hidden&&pony&&face===0){
  grid(1,-33,'...kkk/..khhukk/.khuiuhhk/khuuiuhhdk/kdhhhuuhdk/klhdhhdhdk/.kldlldhhk/...kk.kldk/.......kk')
 }
 if(!hidden&&side&&pony)grid(-13,-27,'...kkkkk/..khuuuhk/.khuiuuuhk/.khuhhdldk/khuuhdk.kk/khhhdlk/khhdlk/ldhdk/klhdlk/.klddk/..kldlk/...kkk')
 if(!hidden&&long&&side)grid(-10,-22,'..kdhuuhuuk/.kdhhhuhhhk/.kldhhdhhdk/.kdhhhdhhlk/.kdhhdhhldk/kldhhddhllk/kldhddhdlk/.kdlhddllk/.klldllkk/..kk.kk')
 // The sole stays on the ground when the torso bobs. Only one leg lifts at a time.
 const shoe={...body,...ramp('ldoa',boot),m:boot[0],t:v.legs===3?leg[3]:skin[1]}
 const high=v.legs===1||v.shoes===1||v.shoes===3
 each(boots[+high][face],(u,j,k)=>{
  const x=u-12,sign=x<1?-1:1,y=j-5
  const lift=walking&&((sign>0)===(stride>=4))&&stride%4!==0?1:0
  const dx=side?sign*swing:0
  let col=shoe[k]
  if(high&&j===0&&k!=='k')col=leg[k==='b'?0:1]
  if(high&&j===1&&Math.abs(x)>=2&&Math.abs(x)<5&&v.shoes!==0)col=boot[1]
  if(v.legs===1&&j<=1&&k!=='k')col=leg[1]
  if(v.shoes===2&&j===3&&k!=='k')col=milk
  if(v.shoes===3&&j===2&&k!=='k')col=boot[3]
  if(v.legs===3&&j<=1&&k!=='k')col=leg[3]
  if(col)paint(dir*(x+dx),y-lift,col)
 })
 // Keep the legs attached through long strides and while leaning over a crop.
 for(const sign of [-1,1]){
  const dx=side?swing*sign:0,cx=sign*3
  for(let j=-7+Math.min(low,0);j<=-5;j++)for(let i=-1;i<2;i++)
   paint(dir*(cx+i+Math.round(dx*(j+8)/4)),j,leg[0])
 }
 const model=v.shirt===1?1:[2,5].includes(v.shirt)?2:0
 const jacket={...body,...ramp('vV',cloth.slice(1)),...ramp('TLA',cloth.slice(1)),...ramp('Ggyj',cloth)}
 const tailored=v.shirt>=3
 const extraBag=v.bag!==[1,2,1][model]
 each(coats[model][face],(u,j,k)=>{
  const x=u-12,y=j-15
  const sleeve=side?x>=-2&&x<=1&&y>=-13&&y<=-8:Math.abs(x)>=5&&y>=-13&&y<=-8
  const isPack=back&&Math.abs(x)<=4&&y<-6&&y>=-13||side&&x<-2&&y>=-13&&y<=-8
  if(working&&sleeve&&side){dot(x,y,cloth[1]);return}
  if(j===0&&x<-4&&model===0)return
  let col=j<2?body[k]:j===9?ink:j===8&&!isPack&&k!=='k'?(v.legs===2?leg[1]:leg[0]):jacket[k]
  if(j<2&&v.scarf===0)col=k==='k'||k==='l'?ink:cloth[1]
  if(extraBag&&isPack){
   if(side&&x<-4)return
   col=(side&&x===-4)?ink:cloth[1]
  }
  if(tailored&&j>=2&&j<=7&&!isPack){
   if(sleeve&&'Wftws'.includes(k))col=v.shirt===5?art[k]:cloth[k==='t'||k==='s'?1:2]
   if(!sleeve&&'omat'.includes(k))col=cloth[1]
   if(!sleeve&&(v.shirt===7&&j%2===0||v.shirt===4&&j===3))col=milk
  }
  if(j===9&&model!==1&&k!=='k'&&k!=='l')col=leg[1]
  if(j===8&&model===1&&'pcn'.includes(k))col=body[k]
  if(v.legs===2&&j===8&&Math.abs(x)<=5)col=(x%3===0?leg[1]:leg[2])
  const move=walking&&sleeve&&!working?(side?-swing:Math.sign(x)*Math.round(swing*.45)):0
  if(side&&move)dot(x,y,cloth[1])
  dot(x+(side?move:0),y+(side?0:move),col)
 })
 const center=side?4:0
 if(!back&&v.shirt===3){bar(center,-11,1,flax);bar(center,-9,1,flax);bar(center,-8,2,cloth[0])}
 if(!back&&v.shirt===4)grid(center-2,-13,'w...w/.wrw./..r../..R..',body)
 if(!back&&v.shirt===5)grid(center-1,-11,'.w./wjw/.w.',art)
 if(!back&&v.shirt===6)grid(center-2,-12,'v.v.v/.V.V./v.v.v',{v:cloth[3],V:cloth[1]})
 if(v.legs===2){
  grid(side?-4:-6,-7,side?'kbvbvbvbvk/kbvbvbvbvbk/kkkkkkkkkkk':'kqQqqQqqQqqQk/kqQqqQqqQqqQk/kkkkkkkkkkkkk',{...body,v:leg[2],b:leg[1]})
 }
 if(v.legs===1){
  for(const i of [-1,1])bar(i*3-1,-5,3,leg[1])
 }
 if(!back&&v.shirt===0&&v.bag===0)bar(-1,-12,3,cloth[2])
 if(v.bag&&extraBag&&back){
  const bagPal={...art,...ramp('ldoa',pack)}
  grid(-4,-13,['','.kkkkkkk./kodddddok/kgaaaaagk/kdddkdddk/koooaoook/ldddddddl/.kkkkkkk',
   '.kkkkkkk./kaaaaaaak/koooooook/kdddddddk/kdddIdddk/koooIoook/kodooooak/kldddddlk/.kkkkkkk',
   '..k...k../.kk.k.kk./.LALrAyw./kNNNNNNNk/kolololok/kbobobobk/.ldddddk./..kkkkk',
   '....kk..k/...k...k./..k...k../.kk..k.../koooooook/kdaaaaadk/koooloook/kdddllddk/.kkkkkkk.'][v.bag],{...bagPal,b:pack[1],L:'50884c',A:'8ebd47',r:neck[2]})
 }else if(v.bag&&extraBag&&side){
  grid(-7,-12,v.bag===3?'..gL/.oyrk/kaaaak/kodook/kododk/.kkkk':'.kkk/kaook/kodok/kaook/kdddk/.kkk',{...art,...ramp('ldoa',pack),L:'86a34a',r:neck[2]})
 }
 if(v.scarf===2&&!back)grid(center-3,-15,'kr...rk/krOrrOk/kRrOrRk/.kR.Rk.',body)
 if(v.scarf===3&&side)grid(-8,-16,'...krrk/..lRrk/.lrrk/lRkk',body)
 if(v.scarf===3&&!side)grid(-5,-14,'kRrk/krrk/kRrk/.kk',body)
 if(!hidden&&long&&!side)for(let i of [-1,1])grid(i*6-2,-20,'khdlk/khhdk/kdhdk/kdhdk/kdlhk/klddk/kldlk/.kk')
 if(!hidden&&braid)for(const i of side?[-1]:[-1,1])grid(i*6-1,-19,'kudk/khhk/kdhk/khdik/.khdk/.kdkk/krrk/khdk/.kk',head)
 if(!hidden&&back&&pony)grid(-3,-16,'khuhhdk/khuhhdk/kdhhddk/klhdhlk/.kldlk/..kkk')

 // Draw features from the eye anchors in each head, including under the hood.
 const short=[1,7,8].includes(hairMode),brim=v.hat===2&&short&&hairMode!==8
 let mask=hidden?hood[face]:brim?brimFace[face]:short?smooth[face]:heads[face]
 let startY=hidden?-39:brim?-21:short?-28:-31
 let startX=short&&!brim&&!hidden?-8:-12
 const facePal=hidden?{...head,w:hat[3],s:hat[2],z:hat[1],P:neck[3]}:head
 const chin=hidden?-17:brim?-15:-16
 if(short&&!brim&&!hidden){bar(-3,-16,7,ink);bar(-2,-16,5,back?hair[0]:skin[0]);bar(-2,-17,5,back?hair[1]:skin[1])}
 const anchors=[]
 each(mask,(i,j,k)=>{
  const x=i+startX,y=j+startY
  if(k==='e'&&!anchors.some(a=>a[0]===x))anchors.push([x,y])
  let col=k==='Z'&&v.cheek!==1?skin[2]:facePal[k]
  if(!back&&v.jaw===1&&y>=chin-2&&y<=chin&&!side&&Math.abs(x)>=chin-y+2&&'cpn'.includes(k))col=hidden?hat[1]:hair[0]
  if(!back&&v.jaw===2&&!side&&y===chin-1&&Math.abs(x)<=4)col=skin[1]
  if(!back&&v.jaw===2&&!side&&y===chin&&Math.abs(x)<=4)col=skin[0]
  dot(x,y,col)
 })
 if(!hidden&&!brim){
  if(hairMode===1)grid(-8,-31,crop[face])
  if(hairMode===7)grid(-8,-30,'....kkkkkkkk/...kdddhhhddk/..kdhuuuuuuuhk/.khuhhhhhhhhdhk/.kdhhhhhhhhdddk/klhddhdhhdhhdldk/kllddldlldlldldk/.klcpccpccpcplk')
  if([2,4,5].includes(hairMode)&&!back){
   grid(side?-4:-6,-27,side?'hdhuuuiuuuhk/hdhhuuuhuuhk/dhhuhhhuhhhk/ldhdhdddhhdk/ldhddp..dp..':'huuiuuuuuuuuh/huhuhuuhuuuuh/dhhuhuhhuhhhd/ldhhhdhhhdhdh/ldhdpcdppdhdd/ldp.......pdl')
  }
  if(hairMode===6)grid(-10,-32,'......kkk..kkk/....kkuhukkhuukk/...khiuhhuuhhiuhk/..kluiuhuhhuhuuhhkk/.khuuhdhuhdhhhuhuhuk/.kdhhhdhuhhhdhhdhuhk/khuuhdldhhhldhhldhdk/khdhhl.khddk.kl.kldk/kldhlk..kllk.....klk/.kldk.............k')
 }
 if(!back){
  const blink=(time+.77)%3.12<.095
  for(const [x,y] of anchors){
   const outward=x<2?-1:1,actual=smile?3:v.eyes
   if(blink||actual===2)bar(x+(outward<0?-1:0),y+1,2,irises[v.iris])
   else if(actual===3){bar(x-1,y,2,irises[v.iris]);dot(x-2,y+1,eye);dot(x+1,y+1,eye)}
   else{
    dot(x,y,eye);dot(x,y+1,irises[v.iris])
    if(actual===1){dot(x-outward,y,milk);dot(x-outward,y+1,eye);dot(x,y+2,skin[0])}
    if(actual===4)dot(x+outward,y+1,eye)
   }
  }
  const [x,y]=anchors[0]||[-3,-21],mid=side?x+2:0
  if(v.cheek===2)for(const u of side?[x]:[-3,3]){dot(u-1,y+2,skin[0]);dot(u+1,y+2,skin[0]);dot(u,y+3,hair[1])}
  if(v.cheek===3)dot(x-1,y+2,eye)
  if(v.cheek===4)bar(mid-1,y+2,3,milk)
  if(v.cheek===5)grid(mid-3,y+3,side?'d.d..d/.ddddk':'d.....d/.ddddd',head)
  if(v.glasses){
   const frames=v.glasses===2?'kkkkk/k...k/k...k/kkkkk':'.kkk./k...k/k...k/.kkk.'
   for(const [gx,gy] of anchors.slice(0,v.glasses===3?1:2)){
    grid(gx-2,gy-1,frames,{k:ink});dot(gx-1,gy-1,flax)
   }
   if(v.glasses!==3)bar(x+2,y,Math.max(1,(anchors[1]?.[0]??x+5)-x-3),ink)
  }
 }
 if(!hidden&&pony&&face===0&&[0,1,5,7].includes(v.hat))grid(2,-31,'krrk/krRrk/.kkk',body)
 if(v.hat===1)grid(back?3:side?-5:-9,-27,'..l../.lfl./lfWfl/fWIfW/lZfZl/.ltl.',{...art,f:hat[3],W:v.hatColor===6?milk:hat[2],Z:hat[1],t:hat[2]})
 if(v.hat===2)grid(-12,-35,straw[face],hatPal)
 if(v.hat===4)grid(-9,-34,'......llllll/....lljjjjjjll/...ljjjjyjyyyyl/..ljjyyjyyyyyygl/.ljyyyyygyyygyygl/.lyyyygygyyygyggl/.lyyygggggggggggl/lyjjyyyyyyyyyyyygl/lggggggggggggggggl/.llllllllllllllll',hatPal)
 if(v.hat===5)grid(back?-5:-10,back?-25:-31,'.kkk...kkk/kjyyk.kyyyk/kygjykyjgyk/kgGyjjyGggk/.kkygyggkk/..kgk.kgk/..kk...kk',hatPal)
 if(v.hat===6)grid(-10,-34,'........kk/.....kkkykkkk/...kkjjjjyyggkk/..kjjjyyyyyyyygkk/.kjyyyyyyyyyyyyggk/kjyyyyyyyyyyyyyyggk/kgyyyyyygggggyygggk/.kggggggggggggggGk/..kkGGGGGGGGGGGkk/....kkkkkkkkkkk',hatPal)
 if(v.hat===7)grid(-5,-35,'kkkk..kkk/kjjykkyyyk/.kgykygkk/..kkgkk/....k/....k',hatPal)
 if(back&&pony)grid(-3,-24,'..kkk/.krrrk/kdhuuhk/khuuuhk/khhhddk/kdddhlk/.kdddkk/..kkk',head)
 return {sleeve:model===1||tailored&&v.shirt!==5?cloth[2]:art.f,hand:skin[1]}
}
