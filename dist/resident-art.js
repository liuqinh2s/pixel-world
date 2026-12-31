// Field denizens. All offsets are in native scene pixels with the origin between
// the soles. Mirror around that origin so a turn never drags the character.
const ink='#291e32'
const ramp=(keys,colours)=>Object.fromEntries(colours.split(' ').map((c,i)=>[keys[i],'#'+c]))
const fur={k:ink,...ramp('dbaoyW','513038 813f35 ba6445 ee8a3a ffca52 fff8d7')}
const hide={...fur,w:'#fffce5',...ramp('ABHN','eaffec 88b7bb 57708c 344156'),...ramp('vrsptlL','6b3441 a34b4a d9705b f69a73 ffc699 ffddba fff0be'),
 ...ramp('jJfF','203948 276565 3a9983 85d293')}
const milk={...fur,...ramp('hngwz','73556b ab8793 d0bcb0 f2e1c1 fff7db'),
 ...ramp('uUmlC','163541 1d5655 24846a 64b653 c6e46b'),...ramp('Rrpi','934052 d96763 f59381 ffb39d')}
const lake={...fur,...ramp('vbgctez','272944 233e58 206071 188685 34b89c 92dcac e0f7b7'),
 ...ramp('xXrRoOy','773049 aa3744 e65431 ff8443 ef9442 f8b640 ffeb76')}
function sheet(rows){
 const a=rows.split('/'),width=Math.max(...a.map(r=>r.length))
 return a.map(r=>r.padEnd(width,'.'))
}
function cels(g,x,y,dir,palette){
 return (sprite,dx,dy)=>g.grid(x+(dir>0?dx:1-dx-sprite[0].length),y+dy,sprite,palette,dir<0)
}

// Brass ear cuff, green work scarf, apron and a metal-faced mallet.
const boar={
 face:sheet([
  '..........kk.k..kkk',
  '....kkkkkkkokkkkkptk',
  '...krspttLLLLttpsstpk',
  '..kspttLLLllllttppsvk',
  '..kpttLllttttttttppvk',
  '.ksppptttdsptttppdvk',
  '.kpsppttttddptttdspk',
  '.krptttttkkkpttttkkk',
  'krspttttpkwkpttttkwk',
  'krspttttpkkkpttttvkvkk',
  'krsspppttptpttvvvllllvk',
  'krsspsssptpttvtLLtttlltk',
  '.krsspppkWkttvspvvspssvk',
  '..krrsskWLkpvsskkptpkkvk',
  '...kvrrrklLkvsskkpspkkvk',
  '....kkvrrrvssrvvvvvvvk',
  '......kkvvvvvvvvvkkk',
  '........kkkkkkkkk'
 ].join('/')),
 ear:sheet('..kkk/.klttkk/klLLlttkk/kttsptttpk/kpsvrrptpk/.krvrrspk/.ksvrsrpk/..kvyWyk/...kaokk/....kk'),
 // Eyes follow the same contour when closed, including on the far cheek.
 shut:sheet('ttttt...tttk/ttttt...tttk/pvddv...dvkk/ttttt'),
 bib:sheet([
  '....kkkkkkkkk',
  '..kkkltssssptkk',
  '.kjJffFFffffJJjk',
  '.kaoyJffffJJJdok',
  'kdoykkkJJJJjkaayk',
  'kbbdaoyyyyyyaabbyk',
  'kddbyyoooaooaaabbk',
  'kdbboaaaabbbbaabdk',
  'kdbbbaakddddddakdk',
  '.kbdbbadkoyykdbdk',
  '.kdddddkkoyakdddk',
  '..kdbaabbkkbbbdk',
  '...kdbbbaabbbdk',
  '....kkkkkkkkkk'
 ].join('/')),
 scarf:sheet('kk....kkkk/kkJJJJJjJJJJJjjk/.kJfFFffffffJJk/..kjJJfffffJJk/...kjjJJJJyyk/......kjjjyyk/..........kk'),
 heel:sheet('..kkk/.kbbadk/.kbbbbk/.kssssk/kddavddk/kbddkbbk/kkk.kkk'),
 stride:sheet('.kkkk/.kbsbk/..kdddk/.kbbdadk/kbddkkdk/kkdk..k'),
 sleeve:sheet('...kkkk/..kttpvk/.kpLtppk/.kptssrvk/.kpsrrrvk/kddyooadk/kdbbaabk/.kdddbk/..kkk'),
 glove:sheet('.kkkk/kloyyk/ktpppsk/kpsrrvk/.kvvvk/..kkk'),
 cuff:sheet('..kkk...kk/.kttppkkyok/ktLptspyabk/kpppssbbddk/.kssrvdddk/..kkkkkkk'),
 tail:sheet('.kkkk/ksplpk/kpkkvkk/kpkpvspk/.ksvkpk/..kk.k'),
 hammer:sheet('.kkk.kkk/kAAAkAAAk/kBBllBBHk/kBHHokHHk/kHNNkNNHk/.kkk.kkk'),
 impact:sheet('.kkkkk/kAlllHk/kBBllHk/kBNNHNk/.kkokkk/kAlllHk/kBBllHk/kBHHHNk/.kkkkk')
}
// The edges of the shaft are one native pixel all along the swing.
function shaft(g,x,y,d,p,x0,y0,x1,y1){
 const size=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0))
 for(const edge of [1,0])for(let i=0;i<=size;i++){
  const X=x+d*Math.round(x0+(x1-x0)*i/size)
  const Y=y+Math.round(y0+(y1-y0)*i/size)
  g.box(X-edge,Y-edge,1+2*edge,1+2*edge,edge?p.k:p.o)
 }
}
const pigGait=[[0,0,0],[2,0,-1],[3,-1,-1],[1,-2,0],[-1,-1,-1],[-3,0,-1],[-3,0,0],[-1,0,0]]
function pig(g,x,y,d,w){
 const p=w.shock?glaze(hide):hide,put=cels(g,x,y,d,p)
 const [step,rise,dy]=pigGait[w.i],far=pigGait[(w.i+4)%8]
 const X=w.surge-w.brace*2-w.recoil*3,Y=w.arc+dy+w.brace*2-w.recoil
 const hx=X-w.reach,hy=Y-w.idle+w.reach
 const pant=w.idle&&!w.brace?1:0
 put(w.moving&&far[1]?boar.stride:boar.heel,2+(w.moving?far[0]:0)+w.surge,-6+(w.moving?far[1]:0)+w.arc)
 put(rise?boar.stride:boar.heel,-7+step+w.surge,-6+rise+w.arc)
 put(boar.tail,-15+X,-12+Y-pant)
 put(boar.sleeve,5+X,-14+Y+Math.sign(step))
 put(boar.bib,-9+X,-17+Y)
 put(boar.face,-10+hx,-30+hy)
 put(boar.ear,-12+hx-w.twist,-30+hy+w.twist)
 if(w.blink)put(boar.shut,hx-2,hy-23)
 put(boar.scarf,-11+X,-16+Y)
 // The hand moves ahead of the hammer. Let the head travel in an arc
 // overhead, then return it below the elbow during recovery.
 const wind=w.wind?smooth(clamp(w.p*3)):0
 const follow=w.strike?w.p:w.recover?w.thrust:0
 const sweep=Math.sin(w.thrust*Math.PI)
 const handX=X-6-step+Math.round(14*w.thrust-4*wind*(1-w.thrust))
 const handY=Y-8-Math.round(wind*8*(1-w.thrust)+w.thrust-3*follow+(w.wind?4:2)*sweep)-(Math.abs(step)>1?1:0)
 const angle=w.recover?(2*Math.PI-2.55)*(1-w.thrust)+.23*follow:(-2.55+.5*wind)*(1-w.thrust)+.23*follow
 const reach=10-2*w.thrust
 const mx=handX+Math.round(reach*Math.cos(angle)),my=handY+Math.round(reach*Math.sin(angle))
 if(handX<X+1)put(boar.sleeve,handX-5,handY-7)
 else put(boar.cuff,handX-10,handY-3)
 shaft(g,x,y,d,p,handX-Math.round(4*Math.cos(angle)),handY-Math.round(4*Math.sin(angle)),mx,my)
 const broad=mx-handX>=6
 put(broad?boar.impact:boar.hammer,mx-(broad?3:4),my-(broad?4:3))
 put(boar.glove,handX-3,handY-3)
}

// Cream hare. Ears trail behind the leading foot on each bound; the entire
// haunch folds underneath the cloak and the forepaws tuck up on landing.
const rabbitfolk={
 back:sheet('..kk/.kwwk/.kzpk/.kwpk/kzipk/kwppk/kgrik/kgrpk/kgrwk/kngk/.kk'),
 ear:sheet('.kkk/kwzwk/kzzzwk/kwiiwk/kwipwk/kwppwk/kwppwk/.kwprwk/.kwipwk/..kwrwk/..kgnwk/...kngk/....kk'),
 flick:sheet('..kkk/.kzzwkk/kwwkgzwk/kwk.kwpwk/.k..kwipk/....kwppk/....kgrpk/.....knwk/.....kngk/......kk'),
 fold:sheet('kk/kzkk/kwzwkk/.kwipkk/..kgipwk/...khpgk/....kgnk/.....kk'),
 swept:sheet('kkk/kwzk/.kgwkk/..kziwkk/...kwpzkk/....kgrpnk/.....khggk/......kkkk'),
 face:sheet([
  '....kkk...kkk',
  '...kgwwkkkwwwkk',
  '..kgwwzzzzzzzzwk',
  '..kgwzzzzwwzzzzwk',
  '.kgwzzzzzzzwgzzwwk',
  '.kgwzzzzzzzzzzzzwk',
  '..kwwzzzzuukzzzzuk',
  '.kgwzzzzzkzkuzzzkk',
  'kggwwwwzzkUkuzzzkkk',
  'kwgwwwwipukkzzzkirk',
  '.kgwwziipwzzzzzwkk',
  '..kngwwzzzzzzwkzk',
  '...kngwwwwzzzggk',
  '.....knggggggkk',
  '......kkkkkkk'
 ].join('/')),
 closed:sheet('zzzzz...zk/zzzzz...zk/zukkuzzukkk/.wwwz'),
 harvest:sheet('....kk..kk/...kClkklk/kk.kClklmk/kClkllmUk/.kUmlmUk/..koyok/.koyyook/kayyoook/krooaook/kroooak/.kraok/..kkk'),
 basket:sheet('.kkkkkkk/kayyayyak/kbbaaaabk/kaoyyoabk/.kbaabbk/.kyayabk/..kbbbk/...kkk'),
 collar:sheet('kUu........k/kmlmUUuuuuUUk/kUlClllllmUuk/.kummlmmmUooyk/.kUUmUUUuoWyk/kUlUu.kkkbyk/kumuk....kk/kuuk/kk'),
 coat:sheet([
  '.....kkkkkkkk',
  '..kkkmmllmmUukk',
  '.kUmlClllllmUumk',
  'kUmlmlmmUUmmmlyak',
  '.kUmUuUwzwwukayok',
  'kuUumUwwzzzwukbk',
  'kUmUkngwzzzwgk',
  'kuUkngwwzzzwwk',
  '.kukagwwwzzzgk',
  '..kbaogwwwwgak',
  '..kgbbayyobbyk',
  '...knhhgngngk',
  '....kkkkkkkk'
 ].join('/')),
 tail:sheet('..kkk/.kwwwk/kwzzzzk/kwwzzgk/kggwwgk/.knggk/..kkk'),
 near:sheet('..kkkk/.kgwwgk/kgwzzwk/kgwwwwk/kggwwgk/knggggk/.kngwkk/..knggkk/..kwwwwwkk/..kggwwwnk/...kkkkkk'),
 spring:sheet('..kkkk/.kgwwzk/kgwzzzk/knggwwk/.kngggk/..kgngk/.kgnkk/kwgk/kgwk/kwnk/.kk'),
 far:sheet('kkkk/kgggk/kgnnk/khggk/.kngk/.kngkk/.knggggkk/.khnggggk/..kkkkkk'),
 foot:sheet('.kkk/kwzwk/kgwwk/knggk/.knk'),
 kick:sheet('..........kk/..kkkk...kwwk/.kgwwgkkkgzwk/kwzzwwwwwzzwk/kgwwwwgggggwk/kggggngggnggk/.knnggkkkkkkk/..kkkk'),
 fling:sheet('...kk/..kgwkk/kkwzzzwk/kwwggnk/.kkkkk'),
 fore:sheet('.kkk/.kwzk/.kgwk/.kngk/kggk/kwgk/knk')
}
const bounds=[[0,0,0],[1,2,0],[2,0,1],[1,-3,2],[0,-5,2],[-1,-4,1],[-1,-2,1],[0,0,0]]
function hare(g,x,y,d,w){
 const put=cels(g,x,y,d,w.shock?glaze(milk):milk)
 const [shift,lift,fold]=bounds[w.i]
 const X=w.surge-w.recoil*2+w.reach,Y=w.arc+lift+2*w.brace-2*w.reach
 const Z=X+shift-3*w.reach, head=Y-w.idle+w.brace
 if(w.reach)put(rabbitfolk.kick,X-2+Math.round(4*w.thrust),Y-12)
 else put(rabbitfolk.far,X+1+fold,-9+Math.min(w.arc,Y-fold))
 put(rabbitfolk.tail,X-13,-9+Y-w.idle)
 put(rabbitfolk.coat,X-9,Y-17)
 if(w.reach)put(rabbitfolk.kick,X-5+Math.round(3*w.thrust),Y-7)
 else put(fold?rabbitfolk.spring:rabbitfolk.near,X-7-fold,Math.min(Y,w.arc)-10)
 put(rabbitfolk.foot,X+5-2*w.reach,Y-12-fold-2*w.reach)
 const low=w.brace||w.reach||w.recoil||fold>1
 put(low?rabbitfolk.fold:rabbitfolk.back,Z+(low?-3:1),head+(low?-32:-35))
 put(low||fold?rabbitfolk.swept:w.twist?rabbitfolk.flick:rabbitfolk.ear,
     Z+(low||fold||w.twist?-10:-8),head+(low||fold?-32:w.twist?-35:-39))
 put(rabbitfolk.face,Z-8,head-28)
 if(w.blink)put(rabbitfolk.closed,Z,head-22)
 put(rabbitfolk.collar,X-8,Y-16)
 const swing=Math.sign(shift)
 put(rabbitfolk.harvest,X-15-swing,Y-22-w.idle)
 put(rabbitfolk.basket,X-15-swing,Y-12)
 put(fold?rabbitfolk.fore:rabbitfolk.foot,X-3+w.reach*2,Y-11-fold-2*w.reach)
}

// The divers use two-pronged fishing gigs. Fins flare and the gig drops
// from its vertical carry to waist height before a jab.
const mudfin={
 crest:sheet([
  '......kk',
  '..kk..kOkk...kk',
  '..kRkkkORRkkkOk..kk',
  '...kORRrXXrrOOkkkOk',
  'kkkXrRRORXROOROOOk',
  'kORRRrXRRrRrrrXrk',
  '.kXrrXrrXxxXXXXk',
  '..kxXxxkkkkkkk',
  '...kkk'
 ].join('/')),
 swept:sheet('...kkkk/kkkORRRkkk....kkk/kOORXXrRRRkkkkRROk/.kXrRROOrXORRRrrk/..kkXXrXxxXXXXkk/.....kkkkkkkkk'),
 head:sheet([
  '.....kkkkkkkkk',
  '...kkgtteeettckk',
  '..kgtezzeeztettek',
  '.kgczeetegkkkkktkk',
  '.kgcttctgkyWWWykctk',
  'kbgcttttkyyykkOykcgk',
  'kbgetcctkOOkWkkOkcgk',
  '.kbgtegtkrOkkkvOkcgk',
  '.kbgccgtgkROOOOktekkk',
  '..kbcttctgkkkkktkteek',
  '..kbgcctteezeezzeeeek',
  '...kbgteekkkykkkykkk',
  '....kbteeetzyzeeytgk',
  '......kkggccccgggkk',
  '........kkkkkkkkk'
 ].join('/')),
 shut:sheet('..ttttt./.ctteett/ccttttttc/cccttttcc/gkkkkkkkg/.ggggggg/..cccccc'),
 gill:sheet('kkk/kOykkk/.kROyOkk/kxRrrRROk/.kkxOOORk/kORrrXxk/.kRRXkk/..kkk'),
 rump:sheet('......kkkkkk/....kkgtteetkk/...kgteettttcck/..kgtectccttccgk/.kbctctctggzzcgk/.kgcccctgcezeebk/kbgcgccggezzetbk/kbgcggggtezetgk/kbbgggbbggtggbk/.kvbbbyrrXRrbk/..kkvbyyybbkk/....kkkkkk'),
 foot:sheet('.kkk/kgtck/kctgk/.kgtk/.kgtkk.k/.kgtttkek/kgccetcck/kcttkgctk/kk..k.kk'),
 hand:sheet('..kkk/.kteek/ktetck/kctcggk/kggccbk/.kbctgk/..kgttk/..kgtekkk/.kgteetetk/..kcckgckk/...kk.kk'),
 fin:sheet('k...kk/kRkkOk/kROORk/.krROk/.kXrtckkkk/..kgctttttkk/..kbgccccggk/...kkgggggbk/.....kkkkkk'),
 pouch:sheet('..kkkkk/.kyoooak/kyWWyOok/kaxooxak/kaWWyoak/.kaaaxk/..kkkk'),
 elbow:sheet('..kkkk/kkcttekk.kk/kgtccgctkttk/kgcttccctcgk/.kkgccccggk/...kkkkkkk'),
 grip:sheet('.kkk/kztekk/kctegk/kbgcgk/.kgck/..kk'),
 points:sheet('kk...kk/kWk.kWk/kzk.kzk/kek.kek/.kekek/.kgygk/..kyk/..kok/..kyk/..kXkk/...kRrk/....kk'),
 barbs:sheet('...kkkkk/..kgezzWk/..kygkkk/koyokk/..kygkkk/..kgezzWk/...kkkkk'),
 fist:sheet('...kkk.kk.k/.kktttkttkkk/kgteettctetk/kgccttkgctk/.kkkggckkkk/....kkk')
}
const wade=[[0,0,0],[2,-1,1],[3,-2,0],[3,0,-1],[1,0,0],[-1,0,1],[-3,0,0],[-2,0,-1]]
function fin(g,x,y,d,w){
 const p=w.shock?glaze(lake):lake,put=cels(g,x,y,d,p)
 const [stride,rise,bounce]=wade[w.i],X=w.surge-w.recoil*3,Y=w.arc+bounce+w.brace
 const head=X+w.reach*2-2*w.brace,chin=Y-w.idle-w.brace
 const tilt=w.wind?smooth(clamp((w.p-.13)*3)):w.strike?1:w.recover?1-smooth(clamp((w.p-.4)*3)):0
 const lower=tilt>.24
 const wrist=X+Math.round(14+tilt*(10*w.thrust-19)),palm=Y-(lower?8:9)-Math.sign(stride)
 if(!lower){
  put(mudfin.elbow,X+3,palm-2)
  shaft(g,x,y,d,p,wrist-1,palm+7,wrist+3,palm-9)
  put(mudfin.points,wrist,palm-17)
 }
 put(mudfin.foot,X+1-stride,-9+w.arc+(w.moving?wade[(w.i+4)%8][1]:0))
 put(mudfin.fin,X-16,Y-14-Math.sign(stride)*2+w.idle)
 put(mudfin.rump,X-9,Y-17)
 put(mudfin.foot,X-7+stride,-8+rise+w.arc)
 put(lower?mudfin.swept:mudfin.crest,head-(lower?8:6),chin-(lower?28:31)-w.twist)
 put(mudfin.head,head-6,chin-25)
 if(w.blink)put(mudfin.shut,head+2,chin-22)
 put(mudfin.gill,head-8,chin-23+w.twist)
 put(mudfin.pouch,X-10,Y-11)
 if(lower){
  if(wrist>=X+1)put(mudfin.fist,wrist-9,Y-11)
  const slant=Math.round(8*(1-tilt))
  shaft(g,x,y,d,p,wrist-11,palm+1+slant,wrist+7,palm-slant)
  put(mudfin.barbs,wrist+6,palm-3-slant)
 }else put(mudfin.hand,X-4-stride,Y-12)
 put(mudfin.grip,wrist-2,palm-2)
}

const flashes=new WeakMap()
function glaze(colors){
 if(!flashes.has(colors)){
  const lit={...colors}
  for(const [key,v] of Object.entries(colors)){
   if(key==='k')continue
   lit[key]=parseInt(v.slice(1,3),16)>145?'#ffffd8':parseInt(v.slice(3,5),16)>85?'#ffbb71':'#ce4643'
  }
  flashes.set(colors,lit)
 }
 return flashes.get(colors)
}
const smooth=t=>t*t*(3-2*t)
const clamp=t=>Math.min(1,Math.max(0,t))
function pose(a,t,u,state){
 const run=u<1||state.phase==='run',walk=u<1?u*2:t*2.5
 const time=t+(a.seed||0)
 const p=clamp(state.progress||0)
 const wind=state.phase==='wind',strike=state.phase==='hit',recover=state.phase==='recover'
 const recoil=state.phase==='hurt',dead=state.phase==='dead'
 const active=wind||strike||recover||recoil||dead
 const brace=wind&&p>.17&&p<.89?1:0,thrust=wind?smooth(clamp((p-.78)/.22)):strike?1:recover?1-smooth(clamp(p*2.4)):0
 const moving=run&&!active
 const reach=thrust>.45?1:0
 const surge=Math.round(Math.min(a.kind==='yak'?21:17,Math.max(0,Math.abs(state.dx||0)-13))*thrust)
 const arc=Math.round(Math.max(-17,Math.min(18,(state.dy||0)*.65))*thrust-3*Math.sin(thrust*Math.PI))
 return {i:moving?(Math.floor(walk*8)&7):0, moving,dead,wind,strike,recover,p,brace,reach,surge,arc,thrust,time,
  recoil:recoil&&p<.74?1:0,shock:recoil&&p<.38,idle:!active&&!moving&&Math.cos(time*3.4)>.5?1:0,
  twist:Math.sin(time*4)>.9?1:0,blink:dead||recoil||!active&&time%3.7<.12}
}
// A shaggy yak carries its weight on the front pair. The sheared flank has
// its own outline so the silhouette changes even in moonlight.
const wool={k:ink,...ramp('dsbmhoy','402634 623238 884738 ac5f35 cf8040 eda552 ffc872'),
 ...ramp('qprlt','935052 b96b5b dc8361 efa274 f9bf8a'),
 ...ramp('vawW','987269 c89c6c f4d798 fff7d4')}
const herd={
 coat:sheet([
  '.........kkkkkkkkk',
  '......kkkmhoohmhhmkkk',
  '....kkmhooyyyohhhoohhkk',
  '...kmhhoohhohmmhhoohmhk',
  '..kmhhmmhhmhhbmhhhhmmhmk',
  '.kmhmbmmmhbmmbmmhmbmmmmk',
  '.kmbbmhmbmbbbbmmbbmmhmbmk',
  'kmbshmmmbsbmbbmmsbmmbbbmk',
  'kmbsbmmbsbmmmbmbsbbmbsbbk',
  'kmbsbbmbsbmbbsmbsbmbbsbbk',
  'kbssbbbsbbbbssbbssbbbssbk',
  'kbsdbbssbbbsdsbbssbbbsdsk',
  'kssdsssdsssbdsssbdsssddsk',
  '.ksdssddkssddsssdssddkdsk',
  '.kdkkssk.kddksddkdksk.ksk',
  '..k..kk...dk.kdk.k.k...k',
  '..........k...k'
 ].join('/')),
 shorn:sheet([
  '.........kkkkkkkkk',
  '......kkkhhmmhmhmmkk',
  '....kkmhmmltttllpbhmkk',
  '...kmhblttllrrrllrrbbmk',
  '..kmbplllrrrrrrrrrrrpbbk',
  '.kmbprrrrrrrrrrrprrrrpsk',
  '.kbprrprrrrprrrrrrprppbk',
  'kbbprrrrprrrrprpppppqqsk',
  'kbspprrrrppppppppppqqqsk',
  'kbsqpppppppppqqqqqqqqsdk',
  'kbsqqqqqqqqqqqqssssssdk',
  '.ksddssssssssssdddddkk',
  '..kkkddddddddddkkkkk',
  '.....kkkkkkkkkk'
 ].join('/')),
 tuft:sheet('...kkk/.kkhmk/kohhmbk/khmmmbk/kmbbbsk/ksbsddk/.ksdkk/..kk'),
 leg:sheet('..kkk/.kbbsk/.kbbsk/kmbbbsk/kbbssk/kssddk/.ksddk/.kvkkk/kkdkkdk'),
 step:sheet('..kkkk/.kmmbk/.kmmbk/.kbbsdk/ksssdk/ksdkk/kvsdk/kdkk/.k'),
 folded:sheet('..kkkkk/.kbmmbbk/kvsbbssk/kkddsdkk/..kkkkk'),
 ear:sheet('kkk/koyhkk/.khrrbk/..kbsdk/...kkk'),
 skull:sheet([
  '.......kkk',
  '....kkkyoykkk',
  '..kkhoyyhhhhohk',
  '.khoyyohmmhoohmk',
  'khoohmhmmmbhmmmk',
  'khmmmbmbbsbmbbmk',
  'kmbbbsbsbssbbssk',
  '.kbsdsbsddsbddsk',
  'kssskwkdbbskwkdk',
  'kssdkkkdbbskkkdk',
  'ksbsdssdbmmbssdsk',
  'kssdssbmhyyhbsdsk',
  '.ksdkbmhhoohmbdk',
  '.kdskdbmhhhmssk',
  '..kk.kdssssdkk',
  '......kkkkkk'
 ].join('/')),
 shut:sheet('ssssd..ssssk/dkkkd..dkkkd'),
 horn:sheet('kk/kWk/kWk/kWwk/kWWwkk/.kwwwak/..kaavk/...kkk'),
 far:sheet('....kk/...kWk/...kWk/..kwWk/.kwwak/kwawk/kavk/.kk'),
 lower:sheet('..........kk/.......kkkWk/....kkkWWWk/..kkwWWwwk/.kawwawkk/kvaavkk/.kkkk'),
 nose:sheet('...kkkkkkk/.kkwttttltkk/ktlrrlllrrltk/krkkslplskkrk/kpkksrrrskkpk/.kqprrrrppqk/..kkqqqqqkk/....kkkkk'),
 lip:sheet('.kkkkkkk/kdslrrsdk/.kdsppsk/..kkkkk'),
 puff:sheet('..w/.wWw/www/.w'),
 z:sheet('WWWW/..W/.W/WWWW'),zz:sheet('www/.w/www')
}
const hooves=[[0,0],[2,-1],[3,-2],[3,0],[0,0],[-2,0],[-3,0],[-2,-1]]
function yak(g,x,y,d,w,a,now){
 const p=w.shock?glaze(wool):wool
 const rest=w.dead||a.asleep&&!w.wind&&!w.strike&&!w.recover&&!w.recoil
 const lowered=w.brace||w.reach
 const drop=rest?(w.dead?Math.round(smooth(w.p)*4):4):0
 const X=w.surge-3*w.brace-3*w.recoil
 const Y=w.arc+drop
 const put=cels(g,x+d*X,y+Y,d,p)
 const bob=w.moving?Math.max(-1,hooves[w.i][1]):0
 const swish=Math.round(Math.sin(3.4*w.time)*1.5)
 const tx=-15+(w.brace?-2:0),ty=-14+swish
 for(let i=-8;i>=tx;i--)g.box(x+d*(X+i)-1,y+Y+Math.round(-16+bob+(ty+16-bob)*(i+8)/(tx+8)),3,2,p.k)
 put(herd.tuft,tx-4,ty-1)
 for(const [foot,i] of [[-5,3],[9,1],[-11,0],[2,6]]){
  const [step,rise]=hooves[w.moving?(w.i+i)%8:0]
  if(rest)put(herd.folded,foot-3,-8)
  else put(rise?herd.step:herd.leg,foot-3+step+(w.brace&&foot>0?2:0),rise-8)
 }
 put(a.shorn>now?herd.shorn:herd.coat,-15,-20+bob)
 const chew=!rest&&!w.moving&&!lowered&&w.time%4.3<1
 const hx=1+(w.reach?4:w.brace?1:0),hy=-22+bob+2*Number(lowered)+w.idle-w.recoil
 if(!lowered)put(herd.far,hx+12,hy-1)
 put(herd.ear,hx-4,hy+6+w.twist)
 put(herd.skull,hx,hy)
 if(rest||w.blink)put(herd.shut,hx+3,hy+8)
 put(herd.horn,hx-3,hy-1+2*Number(lowered))
 if(lowered)put(herd.lower,hx+11,hy+5)
 const snout=hy+10+Number(chew)
 if(chew)put(herd.lip,hx+5,snout+5+Math.round(Math.sin(w.time*13)))
 put(herd.nose,hx+3,snout)
 if(w.brace){
  const f=(w.p*3)%1
  for(const side of [0,1])put(herd.puff,hx+5+side*8+Math.round(f*4),snout+3-Math.round(5*f))
 }
 if(rest&&!w.dead){
  g.grid(x+8*d-2,y+Y-29+w.idle,herd.z,p)
  g.grid(x+14*d-1,y+Y-32-w.idle,herd.zz,p)
 }
}

// The tail folds up for running. A peck starts at the neck and the tail
// tips up for balance as the beak nears the ground.
const plumes={...fur,...ramp('prRx','ff9f75 e4483d a3263c 682138'),...ramp('vsgte','31314c 234559 22777e 36b8b3 99e8c5')}
const bird={
 fan:sheet([
  '.......kkk',
  '....kkkWyyk.kkk',
  '...kWykyoakkyyok',
  '..kyoakRRRkaook',
  '..kRRRkxxRkRRRk',
  '.kkbxbkdbxkxbkk',
  'kWyoabkdbdkaok',
  'kyoRbbbkdkkbkk',
  'kRRxxdbkdkdbkk',
  '.kxbkdbdkdbkk',
  '..kbkddbkddk',
  '..kkbbddkdkk',
  '...kkddddkk',
  '.....kkkk'
 ].join('/')),
 furled:sheet('.kkk/kyyok/korrxkk/kRaxdbbkk/.kRRxdbbbkk/..koxxdbbbk/..kRRxxddk/...kxdbbk/....kkkk'),
 breast:sheet('....kkkkkkkk/...kgggggtttk/..kbvvsggtttk/.kbbaavssgggk/kbaaoobvvssgk/kbaaaabvssvgk/kbbbbbdvvvsk/.kbdddddvvk/..kkddddvk/....kkkkk'),
 wing:sheet('...kkkkkk/..koyyoook/.koaaaaaabk/kooaobaaabk/kbaabaaabdk/.kbabbbbdk/..kbdddk/...kkkk'),
 flap:sheet('kk.kk/kokkak/kyoaabkk/kaoaaabkk/koabaaoabk/.kbaabbabk/.kbabbbbdk/..kbbdssk/...kkdddk/.....kkk'),
 head:sheet('...kk.kk/..kprkrRk/..krRrrRk/.kkRxxRkk/kgeeetteek/kttteWkktk/kgtttkkktkkk/ksgttggkyWyyk/kssgttgkoook/.ksgtgkRkk/.ksgtkprk/.ksggkrrk/..kvskRxk/...kk.kk'),
 peck:sheet('.kkkkk/ksgtgtk.kk/.ksggttkprk/..ksgttekrRk/..kgteetkRxk/...ktttggkxk/...kgWkggkRk/....kkkkvk/....koyk/.....kyk/......k'),
 blink:sheet('teett/tkkkt'),
 leg:sheet('.kkk/.kok/.kak/.kok/kyoak/kkkkk'),
 step:sheet('..kk/.kok/kkak/koyk/kak/kk')
}
const scurry=[[0,0],[1,0],[2,-1],[2,-3],[0,-3],[-1,-2],[-2,0],[-2,0]]
function turkey(g,x,y,d,w){
 const put=cels(g,x-2*w.recoil*d,y,d,w.shock?glaze(plumes):plumes)
 const bend=!w.moving&&!w.recoil&&!w.dead&&w.time%4.8
 const peck=bend>1.5&&bend<2.5
 const dip=peck&&bend*3%1>.43?1:0
 const hop=w.moving&&w.i%4>1?1:0
 const Y=w.dead?3:dip-hop-2*w.recoil
 for(const [at,j] of [[1,4],[-4,0]]){
  const [shift,rise]=scurry[w.moving?(w.i+j)%8:0]
  if(!w.dead)put(rise?bird.step:bird.leg,at+shift,-5+rise-hop-2*w.recoil)
 }
 put(w.moving||w.dead?bird.furled:bird.fan,-14,Y-(w.moving||w.dead?14:19)-dip-w.twist)
 put(bird.breast,-7,Y-14)
 if(peck)put(bird.peck,1,Y-12+dip)
 else {
  const nx=-1+(w.moving||w.dead?3:0),ny=Y-20+w.idle+(w.dead?4:w.moving?2:0)
  put(bird.head,nx,ny)
  if(w.blink)put(bird.blink,nx+4,ny+5)
 }
 const up=w.recoil||w.moving&&w.i%4<2
 put(up?bird.flap:bird.wing,-10,Y-(up?16:13))
}

// A rosy snout, long pale claws and a little spoil thrown behind the back
// paw distinguish a digging mole from the nearby stones.
const velvet={k:ink,...ramp('dsghm','342841 463761 645689 9281ad bba5bc'),
 ...ramp('vrptW','8d414b d16a60 f2987e fcc899 fff4d7'),...ramp('baoy','69363b 925032 c7813d f3bb68')}
const digger={
 coat:sheet('.......kkkkk/....kkkghmhgkk/...kghhhggggsgk/..kghggggsssggk/.kggsgggsssgsssk/kgsdsgsssdsssgsk/kgsdsgsdddddssdk/ksssdssdddddssk/.kdddsdddddddk/..kkkddddddkk/.....kkkkkk'),
 face:sheet('...kkkkkk/..kghhgsgk/.kgssggsssk/ksgsskWkdsk/kdssskkksoakk/.kdssdsvtttvk/..kddvppppvk/...kkvvvrvkk/.....kkkkk'),
 nose:sheet('.kkk/kWppk/krvrk/.kkk'),
 claw:sheet('.kkk/krrppkk/kvpWWWk/krktktk/.kk.kk'),
 tail:sheet('kk/krkk/.krpkk/..kkvk/....k'),
 earth:sheet('..kk/.kyok/kobak/kkbk')
}
function mole(g,x,y,d,w){
 const p=w.shock?glaze(velvet):velvet
 const put=cels(g,x-2*w.recoil*d,y,d,p)
 const digging=!w.moving&&!w.recoil&&!w.dead&&w.time%3.9<1.5
 const phase=w.moving?w.i:Math.floor(w.time*9)%8
 const scoop=digging&&phase<4?1:0
 const lift=w.dead?1:w.recoil?-2:w.moving&&phase%4<2?-1:0
 const push=digging||w.moving?Math.round(2*Math.sin(phase*Math.PI/4)):0
 put(digger.tail,-13,lift-7+w.twist)
 put(digger.coat,-10,lift-11+scoop-w.idle)
 put(digger.face,-3,lift-10+2*scoop)
 if(w.blink)g.box(x+d*(2-w.recoil*2)+(d<0?-2:0),y+lift-7+2*scoop,3,1,p.g)
 if(!w.dead)put(digger.nose,5,lift-6+2*scoop+w.twist)
 if(digging&&phase>2){
  const i=phase-2
  put(digger.earth,-6-i,lift-3-Math.round(Math.sin(i*.65)*3))
  g.dot(x-d*(7+i),y+lift-i,p.b)
 }
 if(!w.dead){
  put(digger.claw,-9-push,lift-4-(push>0?1:0))
  put(digger.claw,-2+push,lift-4-(push<0?1:0))
 }
}

// Combat is sampled from the simulation at the current frame. Its dx/dy
// are screen pixels to the original target (including when it has dodged).
export function drawResident(g,x,y,a,u,left,t,now,combat){
 const fallback=!combat&&a.warn
 const state=combat||(fallback?{phase:'wind',progress:clamp((now-a.warn)/.92),dx:left?-24:24,dy:0}:{})
 const w=pose(a,t,u,state)
 if((w.wind||w.strike||w.recover)&&Math.abs(state.dx)>.5)left=state.dx<0
 const {box}=g,sign=left?-1:1
 if(w.dead&&['pig','hare','fin'].includes(a.kind)){
  if(w.p>.38)return slump(g,x,y,sign,w,a.kind)
  w.brace=w.p>.15?1:0;w.recoil=1;w.shock=w.p<.12
 }
 switch(a.kind){
 case 'pig':pig(g,x,y,sign,w);break
 case 'hare':hare(g,x,y,sign,w);break
 case 'fin':fin(g,x,y,sign,w);break
 case 'webSpider':spider(g,x,y,sign,w);break
 case 'bat':bat(g,x,y,sign,w);break
 case 'arm':lash(g,x,y,sign,w,state);break
 case 'yak':yak(g,x,y,sign,w,a,now);break
 case 'mole':mole(g,x,y,sign,w);break
 case 'turkey':turkey(g,x,y,sign,w);break
 }
 if(fallback){
  const h=y-(a.kind==='bat'?37:36)
  box(x-1,h,3,6,ink);box(x,h,1,5,fur.y);box(x-1,h+7,3,2,plumes.r)
 }
}

// Split the spider at its waist. The abdomen bunches up when aiming, then
// the hind legs uncoil and the jaws take the lead.
const silk={k:ink,...ramp('dgishwcrylf','302340 392958 55407b 815ba3 bb92ce d7d7ef a2395a eb4252 ff954a fff593 fffbdc')}
const abdomen=sheet('.....kkkkk/...kksshhskk/..ksshwihhssk/.kshshrrrrgik/kishirryfrigk/kisigrfrrkgikk/kiggicrrcgidk/kgggikcckgddk/.kgggigigddk/..kkddggdkk/....kkkkk')
const jaws=sheet('...kkkkkkk/.kkihhsiiskk/kisicggccggk/kigkrkgkkggkk/kgdyrrkryrkrk/kgkrfrkryrkkk/.kdrrdkcrdk/.kkgkkgkgk/..kwk..kwk/..kfk..kfk/...k...k')
function spider(g,x,y,d,w){
 const a=w.shock?glaze(silk):silk
 const put=cels(g,x,y,d,a)
 const step=w.moving?w.i:0,up=w.brace?-4:w.idle?-1:0
 const dx=w.surge-2*w.recoil,dy=w.arc+(step%2?-1:0)
 const body=dy-13+up-(w.strike?-2:0)
 if(w.dead&&w.p>.22){
  const bounce=Math.round(3*Math.sin(clamp((w.p-.22)*1.9)*Math.PI))
  put(abdomen,-10,-10-bounce)
  put(jaws,0,-10-bounce)
  for(let i=0;i<4;i++){
   const X=x+(i*5-7)*d,Y=y-7-bounce
   g.line(X,Y,X+d*(i<2?-2:2),Y-5,ink,2)
   g.line(X+d*(i<2?-2:2),Y-5,X,Y-7,ink,2);g.dot(X,Y-7,a.i)
  }
  return
 }
 function legs(side){
  for(let i=0;i<4;i++){
   const stride=((step+2*i+(side>0?4:0))&7)
   const shift=w.moving?[-2,-1,1,2,2,1,-1,-2][stride]:0
   const lift=w.moving&&stride<3?3:0
   const baseX=x+(dx+i*2-5)*d,baseY=y+dy-5
   const kneeX=x+(dx+i*5-9+shift*.46)*d,kneeY=y+dy-7-(i===0||i===3?5:1)+side*2-w.brace*3-lift*.5
   const toeX=x+(dx+i*8-12+shift+side+(i<2?-2:2))*d
   const toeY=y+dy+side+(i===0?-1:0)-lift-(w.reach&&i===3?5:w.brace&&i===3?12:0)
   g.line(baseX,baseY,kneeX,kneeY,ink,2)
   g.line(kneeX,kneeY,toeX,toeY-1,ink,2);g.dot(toeX,toeY,ink)
   if(side>0){
    g.line(baseX,baseY,kneeX,kneeY,a.i)
    g.line(kneeX,kneeY,kneeX+(toeX-kneeX)*.6,kneeY+(toeY-kneeY)*.6,a.g)
    g.box(kneeX,kneeY,2,1,a.s)
   }
  }
 }
 legs(-1)
 put(abdomen,dx-11,body-2)
 legs(1)
 put(jaws,dx+1+w.reach,dy-11+w.brace-2*w.reach)
 if(w.wind){
  for(let i of [4,8])g.box(x+d*(dx+i)-(d<0?1:0),y+dy-7+w.brace,2,1,w.p>.6?a.l:a.r)
  g.dot(x+d*(dx+4),y+dy-7+w.brace,a.f)
 }
}
const dusk={k:ink,...ramp('dgphwlRYPr','30213d 503061 7e4289 b5629c fbc5b1 fff2b6 f2515a ffb844 fff5dd b12e59')}
const caveFace=sheet([
 'kk........kk','kpk......kpk','khpk.kk.kphk','khhpkgpkphhk','kpgphhhppgpk',
 '.kgpphpppgk','.kggggggggk','.kgkkdgkkgk','.kkRYkkYRkk','..kkrggrkk',
 '...kPlPlk','...kggggk','....kggk','.....kk'
].join('/'))
const wings=[
 [[4,-1],[6,-7],[10,-11],[14,-12],[12,-9],[12,-5],[10,-6],[9,-5],[9,-2],[7,-3],[6,-2],[5,2]],
 [[3,-1],[8,-6],[13,-7],[17,-5],[14,-4],[13,-1],[10,-2],[8,-1],[7,2],[5,0],[3,3]],
 [[3,-2],[9,-2],[14,1],[16,5],[12,3],[10,5],[9,3],[6,3],[5,5],[3,2]],
 [[3,-1],[8,1],[11,6],[11,11],[9,8],[7,8],[6,5],[4,4],[3,6]],
 [[3,0],[6,-4],[10,-3],[11,2],[12,6],[8,3],[7,5],[5,1],[3,2]]
]
function bat(g,x,y,d,w){
 const a=w.shock?glaze(dusk):dusk
 const phase=Math.floor(w.time*11)%6
 const i=w.dead?1:w.wind?0:w.reach?3:[0,1,2,3,4,1][phase]
 x+=d*(w.surge-2*w.recoil)
 y+=w.dead?Math.round(-19+15*smooth(clamp(w.p*1.7))):Math.round(-19+[1,0,-2,-3,-1,0][phase]+w.arc+11*w.thrust-5*w.brace+Math.sin(w.time*4))
 for(const n of [-1,1]){
  const pts=wings[i]
  const X=p=>x+p[0]*n,Y=p=>y+p[1]
  g.poly(pts.flatMap(p=>[X(p),Y(p)]),a.g,ink)
  for(let j of [2,5,8]){
   const root=pts[1],edge=pts[j]
   g.line(X(root),Y(root),X(edge),Y(edge),a.p)
  }
  g.line(X(pts[0]),Y(pts[0]),X(pts[1]),Y(pts[1]),a.h)
  g.line(X(pts[1]),Y(pts[1]),X(pts[2]),Y(pts[2]),a.p)
  g.dot(X(pts[1]),Y(pts[1]),a.w)
 }
 cels(g,x,y,d,a)(caveFace,-6,-8)
 if(w.dead){g.box(x-3,y,6,2,ink);g.dot(x-2,y,a.h);g.dot(x+2,y,a.h)}
 if(w.wind||w.strike){
  g.box(x-3,y,6,1,a.Y);g.box(x-1,y,2,1,ink);g.dot(x-2,y,a.l);g.dot(x+2,y,a.l)
  g.box(x-2,y+2,4,2,a.r);g.box(x-2,y+2,1,2,a.P);g.box(x+1,y+2,1,2,a.P)
 }
}

// The root never slides when attacking. Five joints run from the mud to the
// barbed tip. Early in the cast, the root leads and the tip is still trailing.
// The last joint crosses the aimed body point on the very first hit frame.
const bog={k:'#25192f',...ramp('dghlspraW','3b2354 5e347c 925098 c679b0 e9acc3 a73564 ec6556 ffaa62 fff3ae')}
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
function whipPose(w,state,d){
 const p=w.p,tx=(state.dx??d*29)*d,ty=(state.dy??0)-8
 const side=Math.max(0,1-Math.abs(tx)/28),curl=9*side*clamp(1-Math.abs(ty)/35)
 const ripple=Math.sin(w.time*2.9)
 const rest=[-1,-2,-2,-5,1,-7,5,-7+ripple,6,-5+ripple]
 const rise=[-2,-5,-2,-11,1,-15,6,-16,8,-13]
 const crouch=[-5,-8,-10,-16,-9,-24,-4,-29,3,-28]
 const ready=[-3,-10,-3,-19,-7,-25,-14,-27,-17,-22]
 const uncoil=[3,-9,9,-17,8,-25,3,-31,-5,-33]
 const swing=[tx*.23+3,-10+ty*.05,tx*.52+4,-21+ty*.14,tx*.75+6,-26+ty*.2,tx*.8+4,-31+ty*.24,tx*.7+2,-37+ty*.26]
 const impact=[tx*.08+5*side,ty*.12-8,tx*.33+10*side+curl,ty*.31-13-curl,tx*.64+10*side+curl,ty*.57-13-curl,tx*.87+6*side,ty*.82-7,tx,ty]
 const follow=[tx*.1+8*side,ty*.17-6,tx*.34+13*side+curl,ty*.33-7-curl,tx*.62+14*side+curl,ty*.68-6-curl,tx*.92+7*side,ty*.85,tx+2,ty+7]
 const recoil=[1,-8,6,-15,13,-18,20,-16,23,-10]
 const sink=[-1,-4,-3,-7,-5,-6,-6,-4,-6,-1]
 if(w.wind&&state.repeat){
  const u=clamp((p-.52)/.48)
  const backswing=[tx*.08+5,-9+ty*.13,tx*.26+7,-18+ty*.25,tx*.42+6,-23+ty*.34,tx*.5+4,-28+ty*.48,tx*.5,-31+ty*.5]
  return u<.55?blend(follow,backswing,smooth(u/.55)):blend(backswing,impact,smooth((u-.55)/.45))
 }
 if(w.wind){
  if(p<.32)return blend(rest,rise,smooth(p/.32))
  if(p<.62)return blend(rise,crouch,smooth((p-.32)/.3))
  if(p<.8)return blend(crouch,ready,smooth((p-.62)/.18))
  if(p<.89)return blend(ready,uncoil,(p-.8)/.09)
  if(p<.95)return blend(uncoil,swing,(p-.89)/.06)
  return blend(swing,impact,((p-.95)/.05)**1.28)
 }
 if(w.strike)return blend(impact,follow,smooth(p))
 if(w.recover){
  if(p<.4)return blend(follow,recoil,smooth(p/.4))
  if(p<.78)return blend(recoil,sink,smooth((p-.4)/.38))
  return blend(sink,rest,smooth((p-.78)/.22))
 }
 if(w.recoil)return blend(rise,sink,smooth(p))
 if(w.dead)return blend(sink,Array(10).fill(0),p)
 return rest
}
function trail(points){
 const a=[0,0,...points]
 a.unshift(0,0);a.push(...points.slice(-2))
 const line=[]
 for(let i=2;i<=10;i+=2){
  const h=Math.ceil(Math.hypot(a[i+2]-a[i],a[i+3]-a[i+1]))||1
  for(let j=0;j<h;j++){
   const t=j/h,b=t*t,c=b*t
   const at=q=>Math.round(a[q]+.5*((a[q+2]-a[q-2])*t+(2*a[q-2]-5*a[q]+4*a[q+2]-a[q+4])*b+(3*(a[q]-a[q+2])+a[q+4]-a[q-2])*c))
   const s=(i-2)*.1+t*.2
   const r=s<.15?5:s<.37?4:s<.56?3:s<.81?2:1
   line.push([at(i),at(i+1),r,s])
  }
 }
 line.push([Math.round(points[8]),Math.round(points[9]),1,1])
 return line
}
function lash(g,x,y,d,w,state){
 const a=w.shock?glaze(bog):bog
 const points=whipPose(w,state,d)
 const extended=w.strike||w.wind&&w.p>.26||w.recover&&w.p<.7
 const rising=w.wind&&!state.repeat&&w.p<.58,coiled=w.wind&&w.p>=.5&&w.p<=.81
 // Rim of mud and transient bubbles, tied to the same local clock as the lash.
 if(w.wind||w.strike||w.recover){
  const rad=w.wind?Math.round(w.p*6)+7:w.strike?12:8
  for(let n of [-1,1]){
   g.box(x+n*rad-1,y,3,1,'#e8996f')
   g.box(x+n*(rad-2)-1,y+2,3,1,'#af5c63')
  }
 }
 for(let i=0;i<3;i++){
  const f=((w.time*.96+i*.31)%1+1)%1
  const X=x+(i%2?-1:1)*(5+Math.round(f*3)),Y=y-Math.floor((extended?10:7)*f)
  if(f<.78){
   g.ellipse(X,Y,1,1,a.g);g.dot(X,Y-1,w.wind?a.a:a.s)
  }else if(f<.93){g.dot(X-1,Y,a.l);g.dot(X+1,Y+1,a.g)}
 }
 if(w.dead&&w.p>.63)return
 if(rising||w.dead){
  const p=w.dead?w.p:w.p/.58
  for(let i=0;i<7;i++){
   const X=x+(i%2?-1:1)*Math.round(4+p*(6+i)),Y=y-Math.round(4*p*(1-p)*(7+i*1.45))
   g.ellipse(X,Y,i%3?1:2,i%3?1:2,'#553456');g.dot(X-1,Y-1,'#e68a67')
  }
 }
 const tube=trail(points)
 if(extended){
  // Small barbs on the outside of the curve keep the contact zone readable.
  for(let j of [.34,.61,.8]){
   const i=tube.findIndex(p=>p[3]>=j)
   if(i<2||i>=tube.length-1)continue
   const [u,v,r]=tube[i],X=x+d*u,Y=y+v
   const vx=(tube[i+1][0]-tube[i-2][0])*d,vy=tube[i+1][1]-tube[i-2][1]
   const len=Math.hypot(vx,vy)||1
   const tx=Math.round(X+(vy*(r+4)-vx*2)/len),ty=Math.round(Y-(vx*(r+4)+vy*2)/len)
   g.poly([X-vx,Y-vy,tx,ty,X+vx,Y+vy],a.h,a.k)
   g.dot(tx,ty,coiled?a.W:a.s)
  }
 }
 // Overlap the discs from the inside out, retaining a continuous dark edge.
 for(const [u,v,r] of tube)g.ellipse(x+u*d,y+v,r+1,r+1,a.k)
 for(const [u,v,r] of tube)g.ellipse(x+u*d,y+v,r,r,a.d)
 for(const [u,v,r] of tube)g.ellipse(x+u*d,y+v-1,r-1,r-1,a.g)
 let spacing=0
 for(let i=0;i<tube.length;i++){
  const [u,v,r,s]=tube[i]
  const X=x+u*d,Y=y+v
  const prev=tube[Math.max(0,i-2)],next=tube[Math.min(i+2,tube.length-1)]
  const vx=next[0]-prev[0],vy=next[1]-prev[1],len=Math.hypot(vx,vy)||1
  const nx=-vy/len*d,ny=vx/len
  if(s<.86){
   g.dot(X-.66*r*nx,Y-.66*r*ny,coiled?a.l:a.h)
   if(i%6===0)g.dot(X-.66*r*nx,Y-.66*r*ny-1,a.s)
  }
  if(extended&&s>.1&&s<.86&&spacing<=0){
   const side=Math.round(X+r*nx),bottom=Math.round(Y+r*ny)
   g.ellipse(side,bottom,1,1,a.p);g.box(side-1,bottom-1,2,2,a.r)
   g.dot(side-1,bottom-1,coiled?a.W:a.a)
   spacing=r>3?6:5
  }
  spacing--
 }
 const point=tube.at(-1),tipX=x+d*point[0],tipY=y+point[1]
 if(!extended&&!w.dead){
  g.dot(tipX,tipY,a.a);g.dot(tipX-d,tipY-1,a.r)
  g.box(x,y-3,2,1,a.r);g.dot(x,y-4,a.s)
 }
 if(extended){
  const pre=tube[Math.max(0,tube.length-6)],u=x+d*pre[0],v=y+pre[1]
  g.line(u,v,tipX,tipY,a.r)
  g.line((u+tipX)/2,(v+tipY)/2,tipX,tipY,a.a)
  g.dot(tipX,tipY,a.W)
 }
 if((w.strike&&w.p<.38||w.wind&&w.p>.97)&&Math.abs(state.dx)>8){
  // Residual streaks are tied to the tangent of the terminal segment.
  const from=tube[Math.floor(tube.length*.66)]
  for(let i=0;i<2;i++){
   const ax=x+d*(from[0]+4+i*3),ay=y+from[1]-6-i*2
   const bx=tipX+d*(5+i*3),by=tipY-4-i*5
   g.line(ax,ay,bx,by,i===0?a.a:a.s)
   g.dot(bx,by+1,i===0?a.W:a.l)
  }
 }
 if(w.strike&&w.p<.76){
  for(let i=0;i<6;i++){
   const r=(w.p+.28)*(7+i)
   const tx=tipX+Math.round(Math.cos(1.39*i)*r),ty=tipY+Math.round(Math.sin(1.39*i)*r*.65)
   g.box(tx,ty,2,1,i%2?a.a:a.r)
   g.dot(tx-1,ty-1,a.W)
  }
 }
 g.box(x-4,y+1,9,1,'#341c38')
 g.box(x-4,y+2,5,1,'#854451');g.box(x+2,y+1,3,1,'#af5c63')
}

// Knees collapse before the heads hit the ground. The cels stay upright
// through the recoil so that small silhouettes never pixel-shear mid-fall.
function slump(g,x,y,d,w,kind){
 const bounce=Math.round(-2.2*Math.sin(clamp((w.p-.4)/.36)*Math.PI))
 const put=cels(g,x,y+bounce,d,kind==='pig'?hide:kind==='hare'?milk:lake)
 if(kind==='pig'){
  put(boar.tail,-17,-8);put(boar.bib,-14,-13)
  put(boar.heel,6,-5);put(boar.scarf,-9,-13)
  put(boar.sleeve,-14,-9)
  put(boar.face,-6,-16);put(boar.ear,-9,-17)
  put(boar.shut,2,-9)
  put(boar.glove,-4,-4);put(boar.hammer,-18,-6)
 }
 if(kind==='hare'){
  put(rabbitfolk.tail,-14,-8);put(rabbitfolk.coat,-10,-13)
  put(rabbitfolk.fold,-4,-18);put(rabbitfolk.swept,-10,-18)
  put(rabbitfolk.collar,-12,-12);put(rabbitfolk.face,-3,-14)
  put(rabbitfolk.near,-11,-9);put(rabbitfolk.fling,-4,-3)
  put(rabbitfolk.closed,5,-8)
  put(rabbitfolk.harvest,-18,-11);put(rabbitfolk.basket,-17,-7)
 }
 if(kind==='fin'){
  put(mudfin.fin,-19,-12);put(mudfin.rump,-12,-12)
  put(mudfin.foot,-12,-8)
  put(mudfin.crest,-3,-17);put(mudfin.head,-3,-14)
  put(mudfin.gill,-8,-12);put(mudfin.shut,5,-11)
  put(mudfin.fist,-9,-5)
 }
}
