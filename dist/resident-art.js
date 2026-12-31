// Field denizens. All offsets are in native scene pixels with the origin between
// the soles. Mirror around that origin so a turn never drags the character.
const ink='#291e32'
const ramp=(keys,colours)=>Object.fromEntries(colours.split(' ').map((c,i)=>[keys[i],'#'+c]))
const fur={k:ink,...ramp('dbaoyW','513038 813f35 ba6445 ee8a3a ffca52 fff8d7')}
const hide={...fur,...ramp('vrsptlL','6b3441 a34b4a d9705b f69a73 ffc699 ffddba fff0be'),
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

// A charcoal burner's stout leather apron, brass catches and patinated scarf.
const boar={
 face:sheet([
  '........kk.kk',
  '..kk...kavkavk...kk',
  '.ktpkkkattpppskkktpk',
  'ktltppstllttttppsspkk',
  'kptsspttLLLLttttppsvk',
  '.ksrvptttttltttttpprk',
  '.ksrrspttttttttpprrsk',
  '..kvvpspttkvptttppvkk',
  '..ksspppptWkptttptkkk',
  '.krssptsptkkpptvvvvvvvk',
  '.krpspssptpptvrtllllttpk',
  '.krspssssppppvppvvpprvpk',
  '..krspssppkWkvspkkpskkpk',
  '...kvrspppkWWvrsssssssvk',
  '....kvrrssrllrvvvvvvvvk',
  '......kkvvrrrrrrvvvvk',
  '........kkkkkkkkkkk'
 ].join('/')),
 body:sheet([
  '.....kkkkkkkkkk',
  '...kjJJJffFffJjk',
  '..kjfFFFFfffffJjk',
  '.kvjJffJJJJJffFfJk',
  '.kbadvjjJJjjjkkbadk',
  'kbaoydkbbkkkkdaykbk',
  'kdbyadbaaaaaabdabbdk',
  'kdvvdbbaaaaaaayabbdk',
  'kdbbdbaaaayaaaabbbdk',
  'kddbbdbabbbbbbbbbddk',
  'kdddddbdddkodykdddk',
  '.kkdddddddkoyykddkk',
  '...kkbbbbddddddkk',
  '.....kkkkkkkkkk'
 ].join('/')),
 ear:sheet('..kkk/.ktptkk/kLttlpsk/ktsspttk/kpsrvsptk/.ksrvsspkk/.kvrrsvk/..kvvvk/...kk'),
 sash:sheet('kk.........kk/kJffJJJJJJJJk/.kjJFFfffffJk/..kjJJffffJk/...kkjjJJyyk/.......kJyyk/.......kjJk/.......kkk'),
 heel:sheet('kkkkkk/kbaabdk/kbbbddk/kddddbk/kkbbvbk/kddkkdk/kkkkkkk'),
 stride:sheet('..kkkk/.kbaabk/.kdvvbdk/..kddvbk/..kdbabdk/..kkddkkk'),
 fist:sheet('..kkk/.ktypkk/ktllptk/ktppsrvk/kpsrssvk/ksvrrrvk/.kvbbbvk/.kdyaydk/.kddbbdk/..kkkdk/....kk'),
 punch:sheet('..kkk.kkkk/.kspskdkbbkk/kltppskdybdk/ktpssrkdbkkk/.ksrrrkdddk/..kvvkkkkk'),
 tail:sheet('.kkkk/ksppvk/kpkkvkk/kpkpvspk/.ksvkpk/..kk.k')
}
const pigGait=[[0,0,0],[2,0,-1],[3,-1,-1],[1,-2,0],[-1,-1,-1],[-3,0,-1],[-3,0,0],[-1,0,0]]
function pig(g,x,y,d,w){
 const put=cels(g,x,y,d,w.shock?glaze(hide):hide)
 const [step,rise,dy]=pigGait[w.i],far=pigGait[(w.i+4)%8]
 const X=w.surge-w.brace*2-w.recoil*3,Y=w.arc+dy+w.brace*2-w.recoil
 const shoulder=X+w.reach*3
 put(far[1]?boar.stride:boar.heel,1+(w.moving?far[0]:0)+w.surge,-7+(w.moving?far[1]:0)+w.arc)
 put(rise?boar.stride:boar.heel,-7+step+w.surge,-6+rise+w.arc)
 put(boar.tail,-14+X,-12+Y-w.idle)
 put(boar.fist,6+X,-15+Y+Math.sign(step))
 put(boar.body,-10+X,-17+Y)
 put(boar.face,-10+shoulder,-30+Y-w.idle+w.reach)
 put(boar.ear,-12+shoulder-w.twist,-31+Y-w.idle+w.reach+w.twist)
 put(boar.sash,-7+X,-17+Y)
 if(w.blink) {
  g.box(x+d*shoulder-(d<0?1:0),y-23+Y-w.idle+w.reach,2,3,hide.t)
  g.box(x+d*shoulder-(d<0?1:0),y-21+Y-w.idle+w.reach,2,1,hide.v)
 }
 if(w.reach)put(boar.punch,3+X,-13+Y)
 else put(boar.fist,-11+X-step-w.brace*2,-15+Y-Math.abs(step)/2-w.brace*2)
}

// Cream hare. Ears trail behind the leading foot on each bound; the entire
// haunch folds underneath the cloak and the forepaws tuck up on landing.
const rabbitfolk={
 back:sheet('..kk/.kwwk/.kzpk/.kwpk/kzipk/kwppk/kgrik/kgrpk/kgrwk/kngk/.kk'),
 ear:sheet('.kk/kwzk/kzgwk/kwipk/kwipk/kwppk/.kwprk/.kwipk/..kwnk/..kggk/...kk'),
 fold:sheet('kk/kzkk/kwzwkk/.kwipkk/..kgipwk/...khpgk/....kgnk/.....kk'),
 swept:sheet('kkk/kwzk/.kgwkk/..kziwkk/...kwpzkk/....kgrpnk/.....khggk/......kkkk'),
 face:sheet([
  '....kkk...kkk',
  '...kgwwkkkwwwkk',
  '..kngwwzzzzzzwwk',
  '..kgwwzzzzzzzzzwk',
  '.kngwzzzzzzzzzzwwk',
  '.kgwwzzzzzzzwwzzwk',
  '..kwwzzzzukkzzzzkk',
  '.kgwwzzzwkWkzzzzkk',
  'kngwgwwwwkUkzzwwwkk',
  '.kggwwwipwwwzzzkirk',
  '.knwzzgwwzzzzzWwkk',
  '..khgwwzzzzwwwzwwk',
  '....knggggggwwggk',
  '......khkkkkkkkk'
 ].join('/')),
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
 const X=w.surge-w.recoil*2+w.reach,Y=w.arc+lift+2*w.brace
 const Z=X+shift-3*w.reach, head=Y-w.idle+w.brace
 if(w.reach)put(rabbitfolk.kick,X+1,Y-10)
 else put(rabbitfolk.far,X+1+fold,-9+Math.min(w.arc,Y-fold))
 put(rabbitfolk.tail,X-10,-10+Y-w.idle)
 put(rabbitfolk.coat,X-9,Y-17)
 if(w.reach)put(rabbitfolk.kick,X-4,Y-9)
 else put(fold?rabbitfolk.spring:rabbitfolk.near,X-7-fold,Math.min(Y,w.arc)-10)
 put(rabbitfolk.foot,X+5,Y-12-fold)
 const low=w.brace||w.reach||w.recoil||fold>1
 put(low?rabbitfolk.fold:rabbitfolk.back,Z+(low?-3:1),head+(low?-32:-35))
 put(low||fold?rabbitfolk.swept:w.twist?rabbitfolk.fold:rabbitfolk.ear,Z+(low||fold||w.twist?-10:-7),head+(low||fold||w.twist?-32:-37))
 put(rabbitfolk.face,Z-8,head-27)
 if(w.blink){
  g.box(x+d*Z+(d>0?1:-3),y+head-21,3,3,milk.z)
  g.box(x+d*Z+(d>0?1:-3),y+head-19,3,1,milk.u)
 }
 put(rabbitfolk.collar,X-8,Y-16)
 put(fold?rabbitfolk.fore:rabbitfolk.foot,X-3+w.reach*2,Y-11-fold-2*w.reach)
}

// A stooped reed-diver. The near flipper is used to brace against the mud
// while the tail lashes in the opposite direction to each step.
const mudfin={
 crest:sheet([
  '...kkk.....kk',
  '...kORkk..kORk...kk',
  '....krOOkkrORRkkkRk',
  '..kkkXrORROrrOOORk',
  '.kORRXrRrrXrRRXrk',
  '..kXrXrrXxxXXXXk',
  '...kxXxxkkkkkkk',
  '....kkk'
 ].join('/')),
 head:sheet([
  '.....kkkkkkkkk',
  '...kkgtteeettckk',
  '..kgtezztctettek',
  '.kgcteeetgkkkkktkk',
  '.kgcttctgkyWWWykctk',
  'kbgcttttkyyykkOykcgk',
  'kbgcgcctkOOkWkkOkcgk',
  '.kbgggctkrOkkkkOkcgk',
  '.kbgccgtgkROOOOktekkk',
  '..kbcttctgkkkkktkteek',
  '..kbgcctteezeezzeeeek',
  '...kbgezzekkkykkykkk',
  '....kbteeetttzeeetgk',
  '......kkggccccgggkk',
  '........kkkkkkkkk'
 ].join('/')),
 shut:sheet('..ttttt./.ctteett/ccttttttc/cccttttcc/gkkkkkkkg/.ggggggg/..cccccc'),
 gill:sheet('kkk/kOykkk/.kROyOkk/kxRrrRROk/.kkxOOORk/kORrrXxk/.kRRXkk/..kkk'),
 rump:sheet('......kkkkkk/....kkgtteetkk/...kgteettttcck/..kgtectccttccgk/.kbctctctggzzcgk/.kgcccctgcezeebk/kbgcgccggezzetbk/kbgcggggtezetgk/kbbgggbbggtggbk/.kvbbbyrrXRrbk/..kkvbyyybbkk/....kkkkkk'),
 foot:sheet('.kkk/kgtck/kctgk/.kgtk/.kgtkk.k/.kgtttkek/kgccetcck/kcttkgctk/kk..k.kk'),
 hand:sheet('..kkk/.kteek/ktetck/kctcggk/kggccbk/.kbctgk/..kgttk/..kgtekkk/.kgteetetk/..kcckgckk/...kk.kk'),
 fin:sheet('k...kk/kRkkOk/kROORk/.krROk/.kXrtckkkk/..kgctttttkk/..kbgccccggk/...kkgggggbk/.....kkkkkk'),
 fist:sheet('...kkk.kk.k/.kktttkttkkk/kgteettctetk/kgccttkgctk/.kkkggckkkk/....kkk')
}
const wade=[[0,0,0],[2,-1,1],[3,-2,0],[3,0,-1],[1,0,0],[-1,0,1],[-3,0,0],[-2,0,-1]]
function fin(g,x,y,d,w){
 const put=cels(g,x,y,d,w.shock?glaze(lake):lake)
 const [stride,rise,bounce]=wade[w.i],X=w.surge-w.recoil*3,Y=w.arc+bounce+w.brace
 const head=X+w.reach*3-w.brace,chin=Y-w.idle-w.brace
 put(mudfin.foot,X+1-stride,-9+w.arc+(w.moving?wade[(w.i+4)%8][1]:0))
 put(mudfin.fin,X-16,Y-14-Math.sign(stride)*2+w.idle)
 put(mudfin.rump,X-9,Y-17)
 put(mudfin.foot,X-7+stride,-8+rise+w.arc)
 put(mudfin.crest,head-6,chin-30-w.twist)
 put(mudfin.head,head-6,chin-25)
 if(w.blink)put(mudfin.shut,head+2,chin-22)
 put(mudfin.gill,head-8,chin-23+w.twist)
 if(w.reach)put(mudfin.fist,X+4,Y-11)
 else put(mudfin.hand,X-6-stride,Y-12-2*w.brace)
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
 turkey:cel('.....kk.kk..../....krqkrqk.../..kkkrqqrkk.../.kttttttttk.../.ktlllllttkk../.kgtlwwkttaykk/.kgtlwkktyyyak/..kgtltkkakk../..kggttkrk..../..kggttkqrk.../.kgtgttkrrk.../.kgtgttkkk....'),
 mole:cel('....kkkkkkk...../..kkdbbddddkk.../.kdbbdduudddkk../kddvdddddkwkdk../kddvdddddkkkdkkk/kdddddggbbppppqk/.ksksssbhaapqqk./..kwwkkkskkwwk../..kkk......kk...')
}
const fan=cel('....kk.kk.kk..../..kkaykaykaykk../.kyyrrbrbrbyyak./.krbbbsbsbbbrk../kyybsbsksbsbsyk./krrbsbskbsbbrak./.kbbssksskbbbk../..kkbmmhmmkkk.../..kbmhhhhhhmbk../..kbmbmhhmmmbk../...kbbmbmmmbsk../....kbsbbbssk.../.....kkkkkkk....')
// Combat is sampled from the simulation at the current frame. Its dx/dy
// are screen pixels to the original target (including when it has dodged).
export function drawResident(g,x,y,a,u,left,t,now,combat){
 const fallback=!combat&&a.warn
 const state=combat||(fallback?{phase:'wind',progress:clamp((now-a.warn)/.92),dx:left?-24:24,dy:0}:{})
 const w=pose(a,t,u,state)
 if((w.wind||w.strike||w.recover)&&Math.abs(state.dx)>.5)left=state.dx<0
 const {grid,box,ellipse,line,dot}=g,{k,s,b,m,h}=pal
 const sign=left?-1:1,phase=w.time,step=w.moving?Math.round(Math.sin(w.i*Math.PI/4)*2):0
 if(w.dead&&['pig','hare','fin'].includes(a.kind)){
  if(w.p>.38)return slump(g,x,y,sign,w,a.kind)
  w.brace=w.p>.15?1:0;w.recoil=1;w.shock=w.p<.12
 }
 const bob=step?1:0,breath=w.idle
 const stamp=(rows,dx,dy)=>grid(x+dx*sign-Math.floor(rows[0].length/2),y+dy,rows,w.shock?glaze(pal):pal,left)
 function foot(dx,i,color,width){
  const xx=x+dx*sign,yy=y+(step*i<0?-2:0)
  box(xx-width/2+step*i,yy-6,width,7,k);box(xx-width/2+step*i+1,yy-6,width-2,5,color)
 }
 switch(a.kind){
 case 'pig':pig(g,x,y,sign,w);break
 case 'hare':hare(g,x,y,sign,w);break
 case 'fin':fin(g,x,y,sign,w);break
 case 'webSpider':spider(g,x,y,sign,w);break
 case 'bat':bat(g,x,y,sign,w);break
 case 'arm':lash(g,x,y,sign,w,state);break
 case 'yak':{
  x+=sign*(w.surge-3*w.brace-3*w.recoil)
  y+=w.arc+(w.dead?Math.round(smooth(w.p)*4):0)
  const resting=(a.asleep&&!w.wind&&!w.strike&&!w.recover&&!w.recoil)||w.dead
  if(resting&&a.asleep)y+=4
  if(!resting)for(const dx of [-10,-5,4,8])foot(dx,dx===-10||dx===4?-1:1,s,5)
  const tip=x-16*sign,dy=y-10+Math.round(2*Math.sin(phase*3))
  line(x-8*sign,y-14,tip,dy,k,2);ellipse(tip,dy+2,2,3,k);box(tip-1,dy+1,2,2,m)
  if(a.shorn>now){
   ellipse(x-3*sign,y-9,11,6,k);ellipse(x-3*sign,y-9,10,5,'#97614c')
   box(x-8,y-13,10,2,'#c38a60');box(x-6,y-7,11,3,'#683e39')
  }else stamp(bull,-3,-19-bob)
  const hx=8+4*w.reach,hy=-21-bob+breath+3*w.brace+2*w.reach
  stamp(horns,hx,hy)
  if(w.brace){
   const f=(w.p*4)%1
   for(const side of [-1,1]){
    ellipse(x+(hx+3*side+f*4)*sign,y-5-4*f,1+Math.floor(f*2),1,'#eedac8')
   }
  }
  if(resting)box(x+7*sign,y-12,4,1,k)
  if(resting&&!w.dead){
   grid(x+9*sign,y-28+breath,['wwww','..w.','.w..','wwww'],pal)
   grid(x+15*sign,y-32-breath,['www','.w.','www'],pal)
  }
  break
 }
 case 'mole':stamp(heads.mole,-3*w.recoil,-8-bob-2*w.recoil+(w.dead?Math.round(w.p*3):0));break
 case 'turkey':
  if(w.dead){
   stamp(fan,-5,-13);stamp(heads.turkey,5,-12)
  }else{
   foot(-2,-1,h,3);foot(3,1,h,3);stamp(fan,-3,-16-bob);stamp(heads.turkey,4-3*w.recoil,-20-bob+breath-2*w.recoil)
  }
  break
 }
 if(fallback){
  const h=y-(a.kind==='bat'?37:36)
  box(x-1,h,3,6,k);box(x,h,1,5,pal.y);box(x-1,h+7,3,2,pal.r)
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
  put(boar.tail,-17,-8);put(boar.body,-14,-13)
  put(boar.heel,6,-5);put(boar.sash,-9,-13)
  put(boar.fist,-14,-9)
  put(boar.face,-6,-16);put(boar.ear,-9,-17)
  put(boar.punch,-5,-4)
  g.box(x+d*4-(d<0?1:0),y-9+bounce,2,2,hide.t)
  g.box(x+d*4-(d<0?1:0),y-7+bounce,2,1,hide.v)
 }
 if(kind==='hare'){
  put(rabbitfolk.tail,-14,-8);put(rabbitfolk.coat,-10,-13)
  put(rabbitfolk.fold,-4,-18);put(rabbitfolk.swept,-10,-18)
  put(rabbitfolk.collar,-12,-12);put(rabbitfolk.face,-3,-14)
  put(rabbitfolk.near,-11,-9);put(rabbitfolk.fling,-4,-3)
  g.box(x+6*d-(d<0?2:0),y-8+bounce,3,3,milk.z)
  g.box(x+6*d-(d<0?2:0),y-6+bounce,3,1,milk.u)
 }
 if(kind==='fin'){
  put(mudfin.fin,-19,-12);put(mudfin.rump,-12,-12)
  put(mudfin.foot,-12,-8)
  put(mudfin.crest,-3,-17);put(mudfin.head,-3,-14)
  put(mudfin.gill,-8,-12);put(mudfin.shut,5,-11)
  put(mudfin.fist,-9,-5)
 }
}
