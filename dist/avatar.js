import {handStrike} from './strike-art.js'
import {wearLayer} from './outfit-art.js'
import {implement,handTool} from './implements.js'
import {carry} from './carry.js'
import {heads,straw,brimFace,hood,shirts,backs,packs} from './thread.js'
import {baseLook,dyes,skins,hairs,irises} from './looks.js'

import {frameFor} from './poses.js'

const ink='382336',eye='301f2c',milk='fffce2',flax='ffda75'
const art={k:ink,l:'532c36',d:'74373a',w:'fff6d9',f:'fff4ce',s:'ffdcaa',t:'e7b985',a:'d5914b',o:'a75635',m:'763636',
 W:milk,P:'ffa194',z:'f2b988',I:flax,N:'ffc569',K:'ffd981',G:'a54a24',g:'d27326',y:'f4a330',j:'fed053'}
const smooth=[
 '.....kkkkkk/...kkcccccckk/..kccnnnnnncck/.kccnnnnnnnnnck/.kcnnnnnnnnnnnk/kpcnnnnnnnnnccpk/kpcnnnnnnnnnccpk/kpcnnennnnnencpk/.kcnnennnnnencpk/.kccZZnnnnnZZck/..kdnnnncnnnndk/...kpcnnnnncpk/....kkccccckk',
 '.....kkkkkk/...kkcccccckk/..kccnnnnnncck/.kccnnnnnnnnnck/.kcnnnnnnnnnnnck/kpcnnnnnnnnnnnnk/kpccnncppcnnnnnk/kpccnpcncnnennnk/.kpcnccpcnnennnck/.kpcccpnnnZZnnnck/..kppccnnnnnnnck/...kkppcnnnnnck/.....kkkpppppk',
 '.....kkkkkk/...kkcccccckk/..kccnnnnnncck/.kccnnnnnnnnnck/.kcnnnnnnnnnnnk/kpcnnnnnnnnnccpk/kpcnnnnnnnnnccpk/kpccnnnnnnnnccpk/.kpccnnnnnnccpk/..kpccccccccpk/...kppccccppk/....kkkkkkkkk'
]
const crop=[
 '.......kk/....kkkhhkkk/..kkhuiiuuuhkk/.khuuiuuuuhhuhk/.khhuihuuhuhhhdkk/khdhhhdhdhhddhhk/khdhdcpddhpcpddk/khdpcnnpddnnccdk/.kdcnnnncpnnncdk/.klcnnnnnnnnnclk',
 '.......kk/....kkkhhkkk/..kkhuiiuuuhkk/.khuuiuuuuhhuhk/.khhuihuuhuhhhdkk/khdhhhdhdhhddhhk/khdhhdhdhddccddk/khdhhdhdhdcnncck/klhdhdhdpcnnnnck/.kldhddpccnnnnnk/.klhdldk/..khhdlk/..klldlk/...kkklk',
 '.......kk/....kkkhhkkk/..kkhuiiuuuhkk/.khuuiuuuuhhuhk/.khhuihuuhuhhhdkk/khdhhhdhuhhdhhhk/khdhhuhhhuhhhddk/khdhhhhdhhhhdhdk/.kldhdhldhddhdlk/.klhhdlhddhdlhdk/..kldhddhldhddk/...kldlldddllk/....kkkkkkkkk'
]
// Small hand-held food needs its own silhouettes. A scaled bag icon
// would cover both hands or lose its outline between the fingers.
const produce={
 meat:['...kkk./..kwawk/.kwaask/kaaask./kssskk./.kkwk../..kk...','f07970'],
 darkMeat:['..k..k./.kakak./kaaaask/kwassak/kaasssk/.kkask./...kk..','925185'],
 roast:['...kkk./..kwOsk/.kOaask/kOaask./kasskk./.kkwk../..kk...','c5602e'],
 poultice:['...kk../.kkkgk./.kgGkk./.kkwwk./kwarrwk/kwrrrwk/.kkkkk.','aff295'],
 flask:['..kkk../..kOk../..kwk../.kwaak./kwaaaak/kaasssk/.kkkkk.','e64451'],
 honey:['.kkkkk./.kwwwk./.kaaak./kwayyak/kwaaook/kaaaaak/.kkkkk.','ffb326'],
 fruit:['.kk.kk./.kGkgk./..kgk../.kkakk./kwOarok/kaaorsk/.kkrsk./..kkk..','ee2639'],
 veg:['...kk.k/..kgkGk/..kGgk./.kkak../.kwaak./.kOak../.kak.../..k....','fa6c1b'],
 tomato:['...kk../.kkgkk./.kGkgk./kaagask/kwOaaak/kaaassk/.ksssk./..kkk..','f93d2b'],
 pumpkin:['...kk../..kGk../.kkgkk./kOaOaak/kwOaOsk/kOaOask/.ksssk./..kkk..','ff9e16'],
 corn:['..kkk../.kOak../.kawaak/kkOaakk/kGaaagk/.kGagk./..kgk../...k...','ffdd45'],
 turnip:['.kk.kk./.kGkgk./..kgk../.kkakk./kwaaaak/.kaask./..kak../...k...','fff6d9'],
 herb:['..kkk../kkwwwkk/kwwOwwk/.kwwwk./..kgkk./.kGgGk./..kgk../...k...','fffbe4'],
 mush:['..kkk../.kwaak./kaawwak/kasassk/.kwcck./..kwk../..kkk..','e54535']
}
const fishes={carp:'fb8834',perch:'46bab1',moonfish:'ac95f6'}
const dishes={meal:'ed5b22',preserve:'bd2845',tea:'ff9144',broth:'f7c677',salad:'89ba32',bisque:'ff9e18',
 chowder:'ffc144',borscht:'e94e2a',snowSoup:'ffedbe',compote:'e65879',fishPot:'ffc26b',fishRoast:'ea4734',moonStew:'ac8adf',mash:'c26635'}
const bites={k:ink,s:'ac4932',r:'9a1b3a',O:'ffbf46',w:milk,g:'337632',G:'acda39',o:'ff7b36',c:'ebc181',b:'4796a3',B:'29506c'}
function snack(stamp,id,f){
 const [,y]=f.hand,n=f.meal
 if(n===0||n>10)return
 if(dishes[id]){
  const glass=['tea','preserve','compote'].includes(id)
  const rows=glass?n>=9?'.kkkkk./.kwwbk./.kwbbk./.kbbbk./.kkkkk.':'.kkkkk./.kwaak./.kwaak./.kwaak./.kbbbk./.kkkkk.':
   n>=9?'.kkkkkkk./kwwbbbwwk/kwwwbbBBk/.kbbBBBk./..kkkkk..':'.kkkkkkk./kwaaagawk/kwwwbbBBk/.kbbBBBk./..kkkkk..'
  stamp(glass?-3:-4,y-(glass&&n<9?4:3),rows,{...bites,a:dishes[id]})
 }else if(n<9){
  const fish=fishes[id],food=produce[id]||produce.fruit
  const rows=n>=6?'..k.k../.kakwk./.kwaak./..kak../...k...':fish?'..kkkk..kk/.kaaaakkkk/kwkwaaaakk/kwwbbbkkaak/.kkkkk...kk':food[0]
  stamp(fish&&n<6?-5:-3,y+(n>=6||fish?-3:id==='mush'?-4:-5),rows,{...bites,a:fish||food[1]})
 }
}
const enamel={k:'302337',d:'305275',b:'398eaa',c:'70ccdf',w:'cefaff',y:'ffda6a',o:'c98031'}
const upright='..kkk.......kk/.kyyyk.....kwk/kok.kok...kck./kkwwwkk..kbk../kcccccdbkbk.../kwcbbbdcbk..../kwcbbbdbk...../kbcbbbdbk...../kbbdddbk....../.kkkkkk.......'
const tipped='...kkkk......./..kwcykk....../.kwwbbkok...../kcwcbbbyk...../kwcbbbdbk...../kccbbdbkk...../.kbbddkck..kk./..kddk.kckkykk/...kk...kwbok./.........kkk..'
function watering(stamp,put,pose,f){
 const [x,y]=f.hand,t=pose.pour,tilt=!pose.filling&&t>=.31&&t<.76
 // The spout points inward in the front view, out toward the bed in profile.
 const side=f.side||f.back?1:-1
 const start=x-side*(tilt?4:3)
 stamp(start*side,y-1,tilt?tipped:upright,enamel,side<0)
 if(!tilt)return
 const [dx,dy]=pose.aim||[28,0]
 const ax=start+side*12,ay=y+7
 // Project the individual droplets to the actual tile in either camera.
 for(let j=0;j<28;j++){
  const u=(t-.31-j*.01)/.19
  if(u<0||u>1)continue
  const lane=Math.floor(j/2)%3-1
  const px=Math.round(ax+(Math.abs(dx)+lane*3-ax)*u)
  const py=Math.round(ay+(dy+lane*2-ay)*u-22*u*(1-u))
  put(px,py,'75cee9');put(px,py-1,'e8ffff')
 }
}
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
// Profile, facing right. The seat edge is five pixels ahead of the waist.
// Stagger the far knee and heel so both boots read at the native resolution.
const farLeg=[
 '.kkkkkkkk',
 'kbbbbbqbbk',
 'kqqqqbbbbk',
 '.kkkkqbqTk',
 '.....kTTtk',
 '.....kTTtk',
 '.....kTTtk',
 '.....kmookk',
 '.....kmoouk',
 '.....kmmomk',
 '.....kggggk'
].join('/')
const nearLeg=[
 'kbbbbbbbbbkk',
 'kbBBbbbbBBBBk',
 'kbbbqqbbbbbbbk',
 '.kqqqqqqqqqbbk',
 '..kkkkkkkktTTk',
 '.........kTttk',
 '.........kTttk',
 '.........kTttk',
 '.........koook',
 '.........komoakk',
 '.........kmooook',
 '.........kgggggk'
].join('/')
// The lap projects towards the viewer before the legs drop over the rail.
// The skirt fans across both knees, above the same shins.
const frontLap=[
 '.kbbqqqqqbbk.',
 'kbbbbqqqbbbbk',
 'kbBBBbqbBBBbk',
 'kBHHBqkqBHHBk',
 'kbBBBqkqBBBbk',
 '.kqqqk.kqqqk.'
].join('/')
const skirtLap=[
 '.kqBbbBbbBqk.',
 'kqBbbBbbBbbqk',
 'kbBbbHBbBbBbk',
 'kBBqBHbqBHbBk',
 'kbbqBbbqBbbbk',
 '.kqqqbqqbqqk.'
].join('/')
const frontBoots=[
 '.kTTTk.kTTTk.',
 '.kTttk.kTttk.',
 '..kttk.kttk..',
 '..kTtk.ktTk..',
 '..komk.kmok..',
 '..koakkkaok..',
 '..kauokouak..',
 '..kmookoomk..',
 '...kggkggk...'
].join('/')
// Paint from the feet up. The hand is part of its cel; the prop painter
// receives the matching grip in actor space, never a second arm.
export function figure(paint,v=baseLook,pose={},time=0,propPainter){
 if(pose.body||pose.head)v={...v,hat:pose.head?0:v.hat,bag:pose.body?0:v.bag}
 const f=frameFor(pose,time)
 const {face,side,back,tx,ty,hx,hy,near,far,hips,phase,meal,level,shoulder}=f
 const {flip=false,smile=false}=pose,dir=flip?-1:1
 const skin=skins[v.skin],hair=hairs[v.hairColor],hat=dyes[v.hatColor],cloth=dyes[v.topColor],leg=dyes[v.legColor]
 const boot=dyes[v.shoeColor],neck=dyes[v.scarfColor],pack=dyes[v.bagColor]
 const body={...art,...ramp('pcnZ',skin),...ramp('RrO',neck.slice(1)),...ramp('bqQ',leg),...ramp('moa',pack.slice(1))}
 const head={...body,...ramp('ldhui',hair),B:hair[1],D:hair[3],e:skin[2]}
 const hatPal={...body,...ramp('Ggyj',hat),W:milk,I:v.hatColor===2?flax:hat[3],K:hat[3],t:hat[2],l:ink}
 const put=(x,y,c)=>{if(c)paint(dir*x,y,c)}
 const dot=(x,y,c)=>put(x+hx,y+hy,c)
 const grid=(x,y,pattern,pal=head)=>each(pattern,(u,j,k)=>dot(x+u,y+j,pal[k]))
 const bar=(x,y,n,c)=>{for(let i=0;i<n;i++)dot(x+i,y,c)}
 const stamp=(x,y,pixels,pal,flipX=false)=>each(pixels,(i,j,k)=>put(flipX?-x-i:x+i,y+j,pal[k]))
 const hairMode=v.hair,braid=hairMode===5,pony=hairMode===3,long=hairMode===4
 const hidden=v.hat===3
 const fabric={...body,...ramp('ldyh',cloth),I:flax,j:flax}
 const boots=v.shoes===1||v.shoes===3
 const socks=v.legs===3?[leg[3],leg[2]]:v.legs===1?[leg[1],leg[0]]:boots?[boot[2],boot[1]]:[skin[1],skin[0]]
 const feet={k:ink,...ramp('qbBH',leg),...ramp('tT',socks),m:boot[1],o:boot[2],a:v.shoes===3?flax:boot[3],u:boot[3],g:v.shoes===2?milk:ink}
 const [pants,start,mirror]=hips
 // Bent knees, hanging stockings and separate boot soles. The torso keeps
 // its usual anchors so outfits, hats and eating poses line up on a chair.
 if(pose.sitting&&pose.face===1){
  stamp(3,-8,farLeg,feet)
  stamp(-4,-7,nearLeg,feet)
  if(v.legs===2)stamp(-5,-7,'kqBbbBbbBbbbbk/kbBbbBbbBbbBBk/kqbbBbbBbbBbqk/.kqqbqqbqqqqk',feet)
 }else if(pose.sitting&&pose.face!==2){
  stamp(-6,-7,v.legs===2?skirtLap:frontLap,feet)
  stamp(-6,-1,frontBoots,feet)
 }else{
  if(pose.sitting)stamp(-5,-7,'kbbbbbbbbbk/kbBBbqbBBbk/kqqqqqqqqqk/.kkkkkkkkk.',feet)
  else stamp(start,-7,pants,feet,mirror)
  if(v.legs===2){
   const pleats=side?'kqBbbBbbBqk/kbBbbBbbBbk/kqqbqqbqqqk':'kqBbbBbbBbbBk/kbBbbBbbBbbBk/kqqbqqbqqbqqk'
   stamp(side?-5:-6,-7,pleats,feet)
  }
 }
 const white=[0,2,5].includes(v.shirt)
 const sleeve={k:ink,w:white?milk:cloth[3],f:white?'ffe7ad':cloth[2],t:white?'edbb7c':cloth[1],d:white?'cb804d':cloth[0],p:skin[0],c:skin[1],'@':skin[2]}
 const shade={...sleeve,w:sleeve.f,f:sleeve.t,t:sleeve.d,'@':skin[1]}
 const hand=(which,base,pal,reverse=false)=>stamp((reverse?-base:base)+which.x,level+which.y,which.rows,pal,reverse)
 const bag={...art,...ramp('ldoa',pack),m:pack[0],j:pack[3],L:'477644',A:'91b74a',V:'ef634d',Y:'ffc54e'}
 const prop=()=>{
  if(pose.strike&&!['axe','pick','shovel'].includes(pose.strike.id)||f.prop==='carry'&&['club','sling','spear','bow','thorn','sabre','ember'].includes(pose.item))handStrike(put,f,pose,pose.strike?.id||pose.item)
  else if(f.prop==='carry'&&handTool(pose.item)||f.prop==='tool'&&propPainter&&pose.tool!=='hammer')implement(put,f,pose,skin,sleeve)
  else if(f.prop==='carry')carry(stamp,put,f,pose.item,pose.reduced?0:time,pose.glow)
  else if(f.prop==='can')watering(stamp,put,pose,f)
  else if(f.prop&&propPainter)propPainter(f,dir)
 }
 if(back||f.prop==='umbrella')prop()
 if(!side){
  for(const reverse of [true,false]){
   stamp((reverse?-tx:tx)+3,-15+ty,'kkk./fwfk/ftffk/.ftk',back?shade:sleeve,reverse)
  }
 }
 if(side)hand(far,tx+4,shade)
 else if(back)hand(far,tx-5,shade,true)
 if(back)hand(near,shoulder,shade)
 wearLayer(put,f,pose.body,pose.head,'back')
 if(v.bag&&side)stamp(tx-7,-13+ty,packs[v.bag][1],bag)
 const shirt=back&&backs[v.shirt]||shirts[v.shirt][+side]
 stamp(tx-(side?4:v.shirt===1?6:5),-14+ty,shirt,fabric)
 wearLayer(put,f,pose.body,pose.head,'chest')
 const bracing=f.prop==='tool'&&propPainter&&pose.tool!=='hammer'&&(pose.tool==='spade'||phase>0&&phase<10)||f.prop==='carry'&&pose.item==='shovel'
 if(!side&&!back&&meal<0&&!bracing)hand(far,tx-5,sleeve,true)
 if(v.bag&&back)stamp(tx-4,-13+ty,packs[v.bag][0],bag)
 // The collar overlaps the chin and body even in the deepest gathering pose.
 const collar=v.scarf?body:{...body,r:cloth[2],R:cloth[0],O:cloth[3]}
 if(side)stamp(tx-3,-18+ty,'kpppppk/kcppcck',collar)
 stamp(tx-3,-17+ty,back?'kRRRRRk/krrrrrk':'kpppppk/kccpcck',collar)
 stamp(tx-4,-15+ty,'kROOrrrrk/kRRrrrrRk',collar)
 if(v.scarf===2&&!back)stamp(tx+(side?1:-3),-15+ty,'kr...rk/krOrrOk/kRrOrRk/.kR.Rk.',body)
 if(v.scarf===3&&side)stamp(tx-7,-15+ty,'...krrk/..lRrk/.lrrk/lRkk',body)
 if(v.scarf===3&&!side)stamp(tx-5,-14+ty,'kRrk/krrk/kRrk/.kk',body)
 if(!back&&phase<0&&meal<0&&!f.prop)hand(near,shoulder,sleeve)

 if(!hidden&&pony&&face===0){
  grid(1,-33,'...kkk/..khhukk/.khuiuhhk/khuuiuhhdk/kdhhhuuhdk/klhdhhdhdk/.kldlldhhk/...kk.kldk/.......kk')
 }
 if(!hidden&&side&&pony)grid(-13,-27,'...kkkkk/..khuuuhk/.khuiuuuhk/.khuhhdldk/khuuhdk.kk/khhhdlk/khhdlk/ldhdk/klhdlk/.klddk/..kldlk/...kkk')
 if(!hidden&&long&&side)grid(-10,-22,'..kdhuuhuuk/.kdhhhuhhhk/.kldhhdhhdk/.kdhhhdhhlk/.kdhhdhhldk/kldhhddhllk/kldhddhdlk/.kdlhddllk/.klldllkk/..kk.kk')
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
  const blink=meal>=0?meal===5||meal===9:pose.wince||pose.chill>.54&&time%1.75<.38||(time+.77)%3.12<.095
  for(const [x,y] of anchors){
   const outward=x<2?-1:1,actual=smile||meal>=10||meal===6?3:v.eyes
   if(blink||actual===2)bar(x+(outward<0?-1:0),y+1,2,irises[v.iris])
   else if(actual===3){bar(x-1,y,2,irises[v.iris]);dot(x-2,y+1,eye);dot(x+1,y+1,eye)}
   else{
    dot(x,y,eye);dot(x,y+1,irises[v.iris])
    if(actual===1){dot(x-outward,y,milk);dot(x-outward,y+1,eye);dot(x,y+2,skin[0])}
    if(actual===4)dot(x+outward,y+1,eye)
   }
  }
  const [x,y]=anchors[0]||[-3,-21],mid=side?x+2:0
  if(side&&!v.glasses){dot(x-1,y-2,hair[1]);dot(x,y-2,hair[1])}
  if(v.cheek===2)for(const u of side?[x]:[-3,3]){dot(u-1,y+2,skin[0]);dot(u+1,y+2,skin[0]);dot(u,y+3,hair[1])}
  if(v.cheek===3)dot(x-1,y+2,eye)
  if(v.cheek===4)bar(mid-1,y+2,3,milk)
  if(v.cheek===5)grid(mid-3,y+3,side?'d.d..d/.ddddk':'d.....d/.ddddd',head)
  if(meal>=3){
   const lip=y+3
   if(meal===3||meal===4||meal===7||meal===8){
    grid(-1,lip,'kkk/.Z.',{k:'6e2731',Z:'fa7065'})
   }else if(meal<12){
    const side=meal===6||meal===10?-1:1
    bar(side*4-1,lip,3,skin[3]);dot(side*4,lip+1,skin[1])
    bar(-side,lip,2,'723137')
   }else grid(-1,lip,'k.k/.k.',{k:'723137'})
  }
  const lip=y+3
  pose.onMouth?.(dir*(hx+mid+(side?1:0)),hy+lip)
  if(meal<0){
   if(pose.chill>.28)bar(mid-1,lip-1,2,'ed9582')
   if(pose.mouth||pose.exhale||pose.wince){
    grid(mid-1,lip,pose.mouth===2||pose.wince?'kkk/kzk':'.kk',{k:'612e3a',z:'ff9690'})
   }else if(pose.chill>.47)grid(mid-1,lip,'kkk/w.w',{k:'614258',w:'d2eff8'})
   else if(side&&v.cheek!==5){dot(mid-1,lip,'99504a');dot(mid,lip,'99504a')}
  }
  if(v.glasses){
   const square=v.glasses===2,single=v.glasses===3
   const lens={d:square?'3a3146':single?'86422e':'6f3940',b:square?'68516a':single?'d98234':'b05c42',a:single?'ffd368':'d2834c',w:'fffdf1'}
   const round=!square&&y<-20
   const rim=square?'ddddd/dw..d/b...b/bbbbb':round?'.bbb./dw..d/d...d/b...b/.bab.':'.bbb./dw..d/b...b/.bab.'
   const top=y-(round?2:1)
   if(!single&&anchors.length>1){
    const [rx]=anchors[1]
    bar(x+2,y,rx-x-3,lens.d)
    grid(rx-2,top,rim,lens)
    if(side)bar(x-5,y,3,lens.b)
   }else if(single)grid(x-3,y+2,'a/w/b',lens)
   else if(side){bar(x-6,y,4,lens.d);bar(x+3,y+1,2,lens.b)}
   grid(x-2,top,rim,lens)
  }
 }
 if(!hidden&&pony&&face===0&&[0,1,5,7].includes(v.hat))grid(2,-31,'krrk/krRrk/.kkk',body)
 if(v.hat===1)grid(back?3:side?-8:-9,-27,'..l../.lfl./lfWfl/fWIfW/lZfZl/.ltl.',{...art,f:hat[3],W:v.hatColor===6?milk:hat[2],Z:hat[1],t:hat[2]})
 if(v.hat===2)grid(-12,-35,straw[face],hatPal)
 if(v.hat===4)grid(-9,-34,'......llllll/....lljjjjjjll/...ljjjjyjyyyyl/..ljjyyjyyyyyygl/.ljyyyyygyyygyygl/.lyyyygygyyygyggl/.lyyygggggggggggl/lyjjyyyyyyyyyyyygl/lggggggggggggggggl/.llllllllllllllll',hatPal)
 if(v.hat===5)grid(back?-5:-10,back?-25:-31,'.kkk...kkk/kjyyk.kyyyk/kygjykyjgyk/kgGyjjyGggk/.kkygyggkk/..kgk.kgk/..kk...kk',hatPal)
 if(v.hat===6)grid(-10,-34,'........kk/.....kkkykkkk/...kkjjjjyyggkk/..kjjjyyyyyyyygkk/.kjyyyyyyyyyyyyggk/kjyyyyyyyyyyyyyyggk/kgyyyyyygggggyygggk/.kggggggggggggggGk/..kkGGGGGGGGGGGkk/....kkkkkkkkkkk',hatPal)
 if(v.hat===7)grid(-5,-35,'kkkk..kkk/kjjykkyyyk/.kgykygkk/..kkgkk/....k/....k',hatPal)
 if(back&&pony)grid(-3,-24,'..kkk/.krrrk/kdhuuhk/khuuuhk/khhhddk/kdddhlk/.kdddkk/..kkk',head)
 if(meal>=0){
  hand(far,tx-5,sleeve,true)
  hand(near,shoulder,sleeve)
  snack(stamp,pose.food,f)
  if(meal>0&&meal<=10)for(const sign of [-1,1]){
   put(3*sign,f.hand[1],skin[2]);put(3*sign,f.hand[1]+1,skin[1])
  }
 }
 if(!back&&f.prop){
  if(f.prop!=='umbrella')prop()
  hand(near,shoulder,sleeve)
 }
 wearLayer(put,f,pose.body,pose.head,'hat')
 return f
}
