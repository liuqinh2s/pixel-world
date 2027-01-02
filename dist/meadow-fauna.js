import {project,clamp} from './world.js'
import {ripples} from './harbor.js'
function direction(a,fallback=1){
 if(!a.from)return fallback
 const dx=project(a.x-a.from.x,a.y-a.from.y)[0]
 return Math.sign(dx)||fallback
}

// Small wildlife painted at native resolution. Each cel is anchored at a
// joint; reflection happens about that joint rather than the sheet's width.
const ink='#392536'
const sheet=palette=>rows=>{
 const spans=[]
 for(const [v,row] of rows.split('/').entries()){
  for(let u=0;u<row.length;){
   const ch=row[u],start=u++
   while(row[u]===ch)u++
   if(ch!=='.')spans.push([start,v,u-start,palette[ch]])
  }
 }
 return (g,x,y,d=1)=>{
  x=Math.round(x);y=Math.round(y)
  for(const [i,j,len,c] of spans)g.box(x+(d===1?i:1-i-len),y+j,len,1,c)
 }
}
const fluff=sheet({k:ink,o:'#854553',c:'#c88470',d:'#d9a788',s:'#f5c890',m:'#ffe5b4',
 f:'#fff1ce',w:'#fffde5',b:'#ffffff',p:'#ff9c97',r:'#e36566',a:'#a52c4c',R:'#f04246',g:'#ffd34c'})
// Pelvis, shoulders and toes separate through the push-off. The rear foot
// unfolds backwards before tucking under the belly for the landing.
const hind=[
 fluff('...kkkkkk/..kwwffmfk/.kwfffffffk/kwwffffffffk/kwfffmmfffff/kffffsffffmf/kffffdfffmsk/.kmmsossssk/..koookkkk'),
 fluff('...kkkkkkk/.kkwwfffffk/kwfffffffffk/kffmmfffffff/kfmssfffffmf/kfffdofffmsk/.kdssoosskk/..kkkkkkk'),
 fluff('..kkkkkkk/.kwwfffffkk/kwfffffffffk/kfffmfffffff/kffdsffffffm/kssofffmsssk/.kkooookkkk'),
 fluff('...kkkkkkkk/.kkwwffffffkk/kwwffffffffff/kfffmffffffff/kffosffmmmss/.kdssooookkk/..kkoook')
]
const haunch=[
 fluff('.kkkk/.wfffk/wffffm/ffmmmof/ffmsffk/kdswwwk/.kkkkk'),
 fluff('.kkk../.kffmk/kwfmms/kfsddo/kssmmfk/.kkkkk'),
 fluff('...kkk/..kffmf/.kwfffo/kwfmsok/kfmskk/.kkk'),
 fluff('....kkk/.kkkffmm/kwfffmsk/kmsdokkk/.kkk')
]
const paw=fluff('kffsk/kfmk./kffmk/.kkk')
const reach=fluff('kfffsok/..kmsfmk/...kkkk')
const fold=fluff('kffmk/.ksk')
const tuft=fluff('.kkk./kwwfk/kfffo/.kfsd/..kk')
const head=fluff('...kkkkk/..kwwwwwk/.kwwfffffk/.kwffmffwk/kwfffmkkffk/kffmppkkffok/kffmffmfwwrk/.kmffffwwfk/..kodmmssk/...kkkkkk')
const faceLow=fluff('...kkkkk/..kwwwwwk/.kwfffffwk/kwffmkfmmk/kffmppkkffk/kffffmmffwk/.kmfffwwwrok/..kosmffwrk/....kksskk/......kk')
const ears=[
 fluff('......kk../.kk..kwfk/kwfk.kwpk/kwpkkfpsk/kwpkkfpk/.kfpfmk/.kfffmk/..kffff'),
 fluff('.......kk/.kk...kffk/kwfk..kpsk/kwfpkkfpk/.kwfpfmk/..kfffm/..kffff'),
 fluff('..kkk....../.kwffkk..kk/..kmmpfkkmsk/....kfffpck/.....kfffk'),
 fluff('......kkk/.kkkkkffmkk/kwwfffmspsfk/.kkfffpppmmk/...kkkkffffk')
]
const knot=fluff('ka../kRgak/.kRRak/..kkk')
const tie=[
 fluff('...kk/..kRrk/.kRRak/kaakk/.kk'),
 fluff('..kkk/kkRrak/kRRaak/.kaak')
]
// Body cel, lift, haunch (cel, x, y), ear angle, head x/y, foreleg.
const strides=[
 [1,0,1,-6,-5,1,-1,-10,paw],
 [1,0,1,-6,-5,2,0,-9,paw],
 [2,1,2,-8,-4,2,0,-12,fold],
 [3,4,3,-10,-4,3,0,-12,fold],
 [3,6,3,-10,-4,3,0,-11,reach],
 [3,6,3,-10,-4,3,0,-10,reach],
 [2,4,2,-8,-4,3,0,-9,reach],
 [0,2,1,-6,-5,2,-1,-9,reach],
 [1,0,1,-6,-5,2,-1,-9,paw],
 [0,0,0,-6,-6,1,-1,-11,paw]
]
export function meadowRabbit(g,x,y,a,t,clock){
 const d=a.left?-1:1,salt=a.seed||0,phase=t+salt
 const age=clock-a.since
 const moving=a.running&&a.hop>=0,hop=moving?Math.floor(Math.min(9,a.hop*10)):0
 const eating=!moving&&((age>.46&&age<1.03)||phase%5.9>5.05)
 const sniff=!moving&&!eating&&phase%3.4<.41
 const blink=!moving&&!eating&&phase%3.8>3.67
 const [body,h,leg,lx,ly,ear,hx,hy,arm]=moving?strides[hop]:
  eating?[0,0,0,-6,-6,1,-1,-10+Math.round(Math.sin(phase*24)),paw]:
  [0,0,0,-6,-6,sniff?1:0,-1,sniff?-12:-11,paw]
 const at=(cel,i,j)=>cel(g,x+i*d,y+j-h,d)
 at(tuft,body===3?-11:-10,body===3?-9:-7+Number(eating))
 at(hind[body],-7,[-9,-8,-8,-8][body])
 at(haunch[leg],lx,ly)
 at(arm,arm===reach?1:2,arm===reach?-4:arm===fold?-5:-3)
 if(a.friend)at(tie[+moving],-5,hy+5)
 const ox=[1,-1,-4,-7][ear]
 at(ears[ear],hx+ox,hy-[7,6,3,2][ear])
 at(eating?faceLow:head,hx,hy)
 if(!eating){
  const eye=x+(hx+6)*d
  if(blink){
   g.box(eye-(d<0?1:0),y+hy+4,2,2,'#fff1ce')
   g.box(eye-1,y+hy+5,3,1,ink)
  }else g.dot(eye,y+hy+4-h,'#fff8d2')
 }
 if(a.friend)at(knot,hx,hy+7)
 if(eating&&a.friend&&age<1.05){
  const c=a.treat==='veg'?'#ff9636':'#d73543'
  g.box(x+9*d-(d<0?1:0),y-2,2,2,c);g.dot(x+10*d,y-3,'#7da93e')
 }
}

const apiary=sheet({k:'#332133',l:'#663044',w:'#ffffe2',a:'#ffde50',h:'#f69219',p:'#ffbd2d',
 o:'#c35124',s:'#ffd8af',r:'#ff4344',u:'#abe7f2',d:'#685575',t:'#51849b',z:'#ff7484'})
const honey=apiary('......k..k./..kkkkkkk../.kawkkaawak/kkpakapakak/.khakahkrhk/..kokohakk./...kkk.k.k.')
const basket=apiary('.kk./kpak/kohk/.kk.')
const defender=apiary('.......k...k./...kkkk.kkk../..kakhkkkkkk./..khkapkkkrkk/kkkhkapkkrrzk/.kkokhhklrwkk/..klkookklkk./...kkkk.kk.k./........k....')
const membranes=[
 apiary('..tt...tt./.twwt.twwt/.twuwtuut./..tuwuwt../...tuwt'),
 apiary('.tttt......t/twwwut...twut/.twwuut.tuut./..ttuwuwut../....ttttt.'),
 apiary('..ttttt/ttwwwuutt/.ttuuwwuut/...tttttt'),
 apiary('.tttt/twwuut/.twwuut/..tuwuut/...tttt')
]
function wings(g,x,y,d,t){
 const i=Math.floor(t*27)%4
 membranes[i](g,x+[-6,-8,-8,-7][i]*d,y+[-6,-5,-4,-6][i],d)
}
export function harvestBee(g,x,y,t,left,nectar){
 const d=left?-1:1
 wings(g,x,y,d,t)
 honey(g,x-5*d,y-3,d)
 if(nectar)basket(g,x-3*d,y+1,d)
}
export function guardBee(g,x,y,t,seed=0){
 const d=Math.sin(t*7+seed)>0?-1:1
 wings(g,x,y-1,d,t*1.25+seed)
 defender(g,x-6*d,y-4,d)
}
const silk=sheet({k:'#30223f',c:'#80fae8',s:'#43bde0',w:'#fff6da',i:'#5240a0',p:'#ad72ef',r:'#fa819b',b:'#2b76bb'})
const irisWing=[
 silk('..kk.../.kwck../.kcsk../.kcsbk./.kbsik./.kkipk./.krpik./..kwk../..kk...'),
 silk('..kkk./.kwcck/.kccsk/.kssbk/..kbik/..kppk/.kwri./..kik./...k..'),
 silk('.kkk.../kwwck../kccssk./kcssbbk/.ksbbik/..kiipk/.kippik/.kwrik./..kik../..k....'),
 silk('..kkk../.kwcckk/..kcssk/...kbbi/..kipik/..krpik/...kkk.')
]
export function flowerWing(g,x,y,t,left){
 const i=[0,1,2,2,2,3,2,1][Math.floor(t*14)%8]
 for(const d of [-1,1]){
  g.dot(x+d*2+(left?-1:1),y-4,'#30223f')
  g.dot(x+d,y-3,'#30223f')
  irisWing[i](g,x-[5,6,7,7][i]*d,y-5+(i===3?3:0),d)
 }
 g.box(x-1,y-1,3,2,'#312045')
 g.box(x,y-2,1,5,'#312045')
 g.dot(x,y,'#ffe87e')
}

// The frog's brow stays readable above the water. Toes, throat and tongue
// follow the same clock as the flight between two cells.
const moss=sheet({k:'#193035',d:'#23574b',g:'#39864d',l:'#78bb41',m:'#c4e648',
 h:'#e9fa78',p:'#ff9659',w:'#fffcce',a:'#ffde86',o:'#de8550',f:'#49bf91'})
const eyes=[
 moss('...kkkk..kkkk/..khhmmkkhhmmk/.klwkkmlmwkkmk/klmmkklmmmkklk/klglppmmmmmpok/.kdflmgkkgglk/..kgwmmmmwwk'),
 moss('...kkk...kkk/..khmmkkkhmmk/.klgkklmlgkkk/kmlmmmlmmmlmlk/klglmpmmmgmppk/.klglmggggglk/..kgwwwmmwwk')
]
const sit=moss('..kkkkkkk/.kmmllgllk/kllglgwwwak/klggdgwwwak/kgldggawwalglk/.kgkgdokagkgkk/..kkllkkkglkk')
const crouch=moss('..kkkkkk/kkmmlgllkkk/kllggdgawaak/.kkgllolagkgk/..kkkllkkllkk')
const spring=moss('....kkkkkkkk/...klmgllgwmk/..klglmwwwwkgk/..klgggawwkgllk/.kgldkggak.kkk/klggk.kkk/kglk/kk')
const glide=moss('.......kkkkkkkk/....kkkllggwwaak/..kkllgddkawwgklk/kklgggkkkkkkk.kkgk/kkgkkk..........kk/..kk')
const land=moss('...kkkkkkkk/..kmlggwwwwk/.klglkgawwgk/klggdkdoglgk/kllkk.kdkgllk/.kk....k.kkk')
function splashDrops(g,x,y,phase){
 if(phase<0||phase>1)return
 const v=4*phase*(1-phase)
 for(const d of [-1,1]){
  g.box(x+d*(6+phase*5),y-1-v*5,1,2,'#cffcdd')
  g.dot(x+d*(6+phase*8),y-1-v*3,'#9feffa')
 }
}
export function reedFrog(g,x,y,a,now,t,u,water){
 const d=direction(a),meal=now-a.meal,catching=meal>0&&meal<.6
 const p=!water?0:a.stop==null?1:clamp((now-a.stop)/.17,0,1)
 const splash=water&&a.stop!=null?(now-a.stop)/.34:-1
 const frame=u<.1?1:u<.36?2:u<.68?3:u<.9?4:u<1||now-a.stop<.14?1:0
 const h=Math.round(9*Math.sin(Math.min(1,Math.max(0,(u-.08)/.83))*Math.PI))
 const v=y-h+Math.round(p*4),bx=x+[-7,-7,-8,-10,-6][frame]*d
 const hx=x+[-5,-5,-4,-3,-4][frame]*d,hy=v+[-10,-8,-13,-9,-9][frame]
 const blink=t%3.1<.1&&!catching&&u===1
 g.ellipse(x,y,6,2,'#1b3b406b')
 if(p<.5)[sit,crouch,spring,glide,land][frame](g,bx,v+[-6,-4,-7,-4,-5][frame],d)
 eyes[+blink](g,hx,hy,d)
 if(water){
  ripples(g,x,y+1,t%1,8,'#c7ffde')
  splashDrops(g,x,y,splash)
  g.box(x-5,y+1,10,1,'#9eeae5')
 }else if(frame===0){
  const throat=Math.sin(t*4)>.44
  g.box(x-1,y-3,5,throat?3:2,'#fff9c4')
  if(throat)g.box(x,y,3,1,'#ffce63')
 }
 if(catching&&meal>.22){
  const r=Math.sin((meal-.22)*Math.PI/.38),tx=hx+(10+10*r)*d,ty=hy+6+r*5
  g.line(hx+9*d,hy+5,tx,ty,'#922f4a',2)
  g.line(hx+9*d,hy+5,tx,ty,'#ff9187')
  g.box(tx-1,ty,3,2,'#ff7389');g.dot(tx,ty,'#ffd5ac')
 }
}

// An egret folds the elbow of its wing against the shoulder. In flight the
// primaries trail the wrist, opening like a fan on each downward beat.
const plume=sheet({k:'#2d3142',g:'#57667c',b:'#8eaec4',s:'#b8daea',c:'#dbf3f2',w:'#ffffef',
 h:'#fff5bf',a:'#ffc34a',o:'#bd6227',t:'#70eed4',i:'#4193c7'})
const egretBody=plume('.........kkkkkk/.......kkwwwwwwk/.....kkccwwwwwwwk/....kcswwwwwwwwwk/..kkssccwwwwwwwhk/.kcccsccwwwwwchsk/kbgbbbsscccwwcbk/.k..kkkbbssccbk/.......ggkkkkk')
const scapular=plume('........gggg/.....gggwwwwg/....gccwwwwww/...gswcwwwwwc/..gsccwwccssg/.gbssccssbbg/gsggbsbbggg/g..ggggg')
const crown=plume('........kkkk/..gggggkwwwwk/gbssscwwwwwwwk/...gggcwwkahak/.....gbcwkkakk/......gscwwok/.......ggggg')
const quills=[
 plume('......kkk/.....kwwk/...kkcwsk/..kwwwwsk/.kwswwwsk/.kswwwwsk/kcswwwcbk/kbwwwwcbk/kwcccwwsk/kcgsccwwg/kggsbscwg/..ggbscwg/....gbscwg/.....gggc'),
 plume('..kk...kkk/.kwwkkkwwk/kwcwwwwcck/kwwccwwssk/.gcwsccwsk/gccswwwwsk/ggscwwwwck/.ggscwwwck/...gbccwwg/....ggsccg/......gggc'),
 plume('.......kkkkkk/...kkkkccccwwk/.kkssssccwwwwg/kcccsccwwwwwcc/ggbccsccwwwccg/.ggbssccsssgg/...ggbssbgg/.....gggg'),
 plume('......gggcw/......gwwww/.....gcwwwsk/....kcwwwcbk/...kcssccsbk/..kccswwcsg/.gccgscwsgg/gggcgscsbg/..gggsbgg/....ggg')
]
const fish=plume('kh.k/.kik/ktig/kwtg/gibg/.gtg/..ig/.gig')
const gait=[[0,0],[1,0],[2,1],[1,2],[-1,2],[-2,1],[-2,0],[-1,0]]
function bentNeck(g,x,y,d,hx,hy,dip){
 const nodes=[[x+5*d,y-11],[x+6*d,y-13],[x+(4+dip*4)*d,y-16+dip*4],[hx-3*d,hy+1],[hx,hy]]
 for(const [offset,width,color] of [[-2,5,'#2d3142'],[-1,3,'#b8daea'],[0,2,'#ffffef']]){
  for(let i=1;i<nodes.length;i++){
   const [ax,ay]=nodes[i-1],[bx,by]=nodes[i]
   g.line(ax+offset,ay+offset,bx+offset,by+offset,color,width)
  }
 }
}
export function snowPlume(g,x,y,a,now,t,u){
 const still=a.leaving??now,land=clamp(1-(still-a.since)/4,0,1)
 const lift=a.leaving!=null?clamp((now-a.leaving)/3,0,1):0,flight=land+(1-land)*lift
 const d=flight?a.side||-1:direction(a,-1)
 x+=Math.round(145*land*land+118*d*lift*lift)
 const dy=Math.round(74*flight)
 g.ellipse(x,y+1,10,2,'#30566068')
 if(dy<4)ripples(g,x,y+1,t%1,9,'#a6ece0')
 y-=dy
 const p=now-a.meal
 const dip=!flight&&p>.17&&p<.89?Math.sin((p-.17)*Math.PI/.72)**2:0
 const beat=[0,0,1,2,3,3,2,1][Math.floor(t*12)%8],reach=clamp(flight*6,0,1)
 const hx=x+d*(6+Math.round(dip*4)+Math.round(reach*3))
 const hy=y-21+Math.round(dip*14+Math.sin(t*1.45)*(1-dip)+reach*7)
 for(const side of [-1,1]){
  const [forward,up]=u===1?[0,0]:gait[(Math.floor(u*8)+(side<0?4:0))%8]
  const hip=x+side*2*d,shoe=hip+d*Math.round(forward-11*reach)
  const heel=y-Math.round(up+7*reach)
  const knee=hip-d*Math.round(1+up*.7+5*reach)
  g.line(hip,y-8,knee,y-5-reach*3,'#2d3142')
  g.line(knee,y-5-reach*3,shoe,heel,'#2d3142')
  g.line(shoe,heel,shoe+d*(2-4*reach),heel,'#ffae43')
 }
 const wingOffset=[[-7,-24],[-7,-21],[-10,-15],[-7,-13]][beat]
 if(flight)quills[beat](g,x+(wingOffset[0]+4)*d,y+wingOffset[1]-1,d)
 egretBody(g,x-10*d,y-14,d)
 bentNeck(g,x,y,d,hx,hy,dip)
 if(flight)quills[beat](g,x+wingOffset[0]*d,y+wingOffset[1],d)
 else scapular(g,x-11*d,y-15,d)
 crown(g,hx-10*d,hy-3,d)
 const end=9-Math.round(dip*2),tipX=hx+d*end,tipY=hy+1+Math.round(dip*6)
 g.line(hx+2*d,hy+1,tipX,tipY,'#8f451f')
 g.line(hx+2*d,hy,hx+(end-1)*d,tipY-1,'#ffc34a')
 g.dot(hx-d,hy,'#2d3142')
 if(!flight&&p>.63&&p<1.88)fish(g,tipX-3*d,tipY-1,d)
 if(!flight&&p>.47&&p<.84)splashDrops(g,tipX,y,(p-.47)/.37)
}

const amber=sheet({k:'#3a273b',r:'#994342',o:'#e17532',h:'#ffb14f',f:'#ffe896',
 w:'#fff1c7',s:'#bc846d',b:'#8c6270',d:'#57516a'})
const shell=amber('...kkk../..kfhhok/.kforrrk./.khorhok/.koorrrok/..krrookk')
const feelers=amber('k..k/.f.w/.kkk/kffhk/kwhok')
const folded=amber('..kk.../.kwsk../.khok../..kok../..kk...')
// The lamp moths are small enough to gather in threes around a wick.
const lamplight=[
 folded,
 amber('.k...k./kwkkkwk/kfsosfk/.rshsr./..kbk..'),
 amber('kk.....kk/kwwkkkwwk/.kfffhfk./..rsosr../..kdkdk..'),
 amber('...kk.../..kwsk../..kfrk../.khoosk./.kk..kk.')
]
export function wickMoth(g,x,y,t){
 lamplight[Math.floor(t*15)%4](g,x-4,y-2)
}
export function amberSnail(g,x,y,t){
 const d=Math.cos(t*.7)<0?-1:1,stretch=Math.sin(t*4)>.2?1:0
 x=Math.round(x)
 g.ellipse(x,y,6,1,'#36213850')
 g.box(x-5,y-2,11,3,'#3a273b')
 g.box(x-4,y-1,9,1,'#ffb14f')
 g.dot(x-5*d,y-1,'#ffe896')
 feelers(g,x+(2+stretch)*d,y-6,d)
 shell(g,x-6*d,y-7,d)
}
