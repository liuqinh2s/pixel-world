// Solstice visitors. All cels face right and pivot about the ground marker.
// Keep silhouettes, variable-length rows and detached sparks on the same grid.
const ice={
 k:'#201e35',d:'#303456',v:'#454c77',b:'#526e97',m:'#759ec5',c:'#a9d6e5',s:'#d8f0e9',w:'#fffde8',
 t:'#214478',i:'#317bc4',l:'#3ec6e9',a:'#7dffff',W:'#efffff',
 n:'#76373c',r:'#f25134',g:'#ffaa38',y:'#ffe783'
}
const ember={
 k:'#29182d',d:'#482035',b:'#722032',r:'#ae2635',s:'#e53725',o:'#ff6e21',
 g:'#ffac23',y:'#ffe156',w:'#fff8bb',W:'#fffdf1',c:'#76e6da'
}
const shell={...ice,l:'#378fde',a:'#42c7f0',W:'#c4f4ff',i:'#4257b3',t:'#3a4072'}
const hot={...ember,d:'#982139',b:'#cd2a30',r:'#ee4827',s:'#ff9b21',o:'#ffde46',g:'#fff8bb',y:'#ffffff'}
const flash={...ice,d:'#892c42',v:'#b23546',b:'#df5051',m:'#fc955e',c:'#ffdda9',s:'#fff5cd'}
function cel(...rows){
 const w=Math.max(...rows.map(r=>r.length))
 return rows.map(r=>r.padEnd(w,'.'))
}
const round=Math.round,clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
function brush(g,x,y,left,pal){
 const dir=left?-1:1
 x=round(x);y=round(y)
 const draw=(rows,dx,dy,flip=false,tint=pal)=>{
  const sign=flip?-1:1
  g.grid(x+dir*round(dx)+(sign*dir<0?1-rows[0].length:0),y+round(dy),rows,tint,sign*dir<0)
 }
 const dot=(dx,dy,col)=>g.dot(x+dir*round(dx),y+round(dy),pal[col])
 // Round in local space first, including half-pixel samples on steep lines.
 const line=(dx,dy,ex,ey,col)=>{
  const length=Math.max(1,Math.ceil(Math.max(Math.abs(dx-ex),Math.abs(dy-ey))))
  for(let n=0;n<=length;n++)dot(dx+(ex-dx)*n/length,dy+(ey-dy)*n/length,col)
 }
 return {draw,dot,line}
}

const mantle=cel(
 '.........kkkkkkkkkkkkkk',
 '......kkkccsssssssssscckkk',
 '....kkcssswwwsswsssscccmcckk',
 '...kcsswwssswsscssccmmmbmccck',
 '..kcswssssscssccmccmmbbbbmccck',
 '..kssscscccmccmmcmbmbvbbvmccmmk',
 '.kcscmccmccmmcmbmbbvvdvvvbbmcmmk',
 '.kccmmcmcmmbbbmbvvvvddddvvbbmmck',
 'kmcmmmmbbmbvbvbvvddddkddvbbmmcmk',
 'kcmmbmbbvbvvvvddddddkdkddvbbmcmk',
 'kmbbbbbvvvdvddddkdkdkkkddvbbbmck',
 'kbmbvbvvvdvddddddkdddddddvbbmmmk',
 'kbvvvvdvvddvddddddddddddvbbbmmk',
 'kvbvddvdddddddddddddddvvbbmbbmk',
 'kdvddvdddkkdddddddddvvvbbbbbvkk',
 'kdddkddkk.dkdddkddddvvbvvbvvk',
 '.kdkkdk....kddkkdkddvvdvvddk',
 '.kk.kk......kk..kkdddkddkkk'
)
const shoulder=cel(
 '.....kkkkkk',
 '...kkcswwssk',
 '..ksswsccscck',
 '.kcsccmmccmcmk',
 '.kcmmcmbmmbbmk',
 'kmcmbmbbbvbvmk',
 'kbbmbvbvvvdvbk',
 'kbvvvvdvdddvdk',
 'kvvddvdddddddk',
 'kvdvddkdddkdk',
 '.kddkkdkkkdkk',
 '..kk..kk..k'
)
const paw=cel(
 '...kkkkkkkk',
 '..kbmccccmbk',
 '.kbmccmcmmbvk',
 '.kcmmbmbbvbdk',
 'kmbbbvbvvvddk',
 'kbvvvdvddddddk',
 'kvvddvdvdddddk',
 'kddkkddkkddkkk',
 'kdksmkksmkksmk',
 '.kccmkccmkcmk',
 '..kkk.kkk.kk'
)
const haunch=cel(
 '....kkkkkkkk',
 '..kkbmcccmmbk',
 '.kbmccccmmmbvk',
 'kbmccmcmmbbvvk',
 'kbmmbmbbbvvdk',
 'kbbbbbvvvvddk',
 'kvbvvvddvddkk',
 'kvvddvdddddk',
 'kdddddkkddk',
 'kvdvdddkkk',
 'kdddddddk',
 '.kkkkkkk'
)
const hoof=cel(
 '..kkkkkk',
 '.kvbmbbvk',
 'kvvbbvvddk',
 'kvvvvvdddk',
 'kvdvdddkkdk',
 'kddkkdkcmkk',
 '.kkcmkccmk',
 '..kkk.kkk'
)
const snowcap=cel(
 '..........kk',
 '........kkWlk....k',
 '.......kWWalk...kak',
 '...kk..kWaalik.kWlik',
 '...kak.kWallaikWaik',
 'k..kWakkaliilikalik',
 'kakkWllkiitilaktitk',
 '.kalkliktialllkitk',
 '..kllitkWaliitikk',
 '...kittkllitttkk',
 '....kkktitkkkk',
 '.......kkk'
)
const horn=cel(
 '.....kk',
 '....kWk',
 '...kWak',
 '..kWalk',
 '.kWallk',
 '.kWallik',
 'kWalkllik',
 'kaalkilttkk',
 'kllikityyygk',
 '.kiittyggngk',
 '..kttkgnniik',
 '...kkktiiitk',
 '......kkkkk'
)
const mane=cel(
 '........kkk.kkkkk',
 '......kkwwskwwwwwkk',
 '..kkkkwwwsswwsswwswkk',
 '..kcsswwssswscssccsswk',
 '...kssscmccsccmcccsscsk',
 '..kcscccmccmcmcccsscssk',
 '.kcscmccmcccccscssssssk',
 'kcccmcswwwwwsswwwsssscck',
 '.kmccswssswsscswssssccck',
 'kmcccsscmmccmcmscccsccmk',
 'kbmcccmcmmcmmmcmmccmcmbk',
 '.kmcmcmmbmmmmbbmmccmcmk',
 '.kmmcmbbmbbbvbvbbmmmbmk',
 'kbmmbbvvbvvvdvvbvbmbbvk',
 'kbbvbvddvddddddvvvbbvk',
 '.kvvvddddkkkdkdddvvdvk',
 '..kdvddkk...kkddddkdk',
 '...kkdk.......kkdk.k',
 '.....k..........k'
)
const mask=cel(
 '.....kk...kk',
 '...kksskkksckk',
 '..ksscbbsvbcssk',
 '.kscbvddmvddvbck',
 'kcbddkkddvkkddbk',
 'kbvkkkkkkkkkkkvk',
 'kvdkrrkkdkkkrrdk',
 'kvdkgygkdkkyygkk',
 'kbvdnnndmmbnndvk',
 'kcmvvbmcsscmbvbk',
 '.kcsmbswwwwwsmck',
 '.kmcscccsssccck',
 '..kcmccmmcmmck',
 '...kmbmvbbmbk',
 '....kkbvvbkk',
 '......kkkk'
)
const muzzle=cel(
 '..kkkkkk',
 '.kbvvvddk',
 '.kdkddkdk',
 'ksdkkkksk',
 'kwcnnncwk',
 'kwmkkkmwk',
 '.kk...kk'
)
const roar=cel(
 '..kkkkkk',
 '.kbvvvddk',
 '.kdkddkdk',
 'kwdkkkdwk',
 'kwckkkcwk',
 'ksckkkcsk',
 '.knrgrnk',
 '.kbcccmbk',
 '..kkkkkk'
)
const shard=cel(
 '....W',
 '...Wa',
 '..Wai',
 '.Wali',
 'Walt',
 'lit'
)
const gleam=cel('..a','..W','aWWWa','..W','..a')
const star=cel('.y','ywy','.y')

// Raise both paws, hold the weight on the rear hooves, then land the paws
// before the head settles. The two plates spall separately as armour breaks.
function frost({draw,dot,line},a,clock,step,wind,hit,rest,stun,dead,p,recoil,lit){
 const walking=step>=0
 const rise=wind?ease((p-.09)*2.6)*(1-ease((p-.78)*4.55)):0
 const slam=wind?ease((p-.83)*6):hit?1:rest?1-ease(p*2.3):0
 const fall=dead?ease((p-.12)*2):0,low=stun?ease((rest?p:1)*3):0
 const sway=walking?Math.cos(step):0
 const bx=round(-2*rise+3*slam-3*recoil+sway)
 const by=round(-4*rise+4*slam+5*low+9*fall-2*recoil-(walking?2*Math.sin(step)**2:Math.sin(clock*3)*.65))
 const hx=bx+5+round(slam+fall*3),hy=Math.min(-20,by-30+round(2*low+4*fall))
 const shake=wind&&p>.39&&p<.8?round(Math.sin(clock*51)):0
 const stride=phase=>walking?round(Math.sin(step+phase)*4):0
 const lift=phase=>walking?round(3*Math.min(0,Math.cos(step+phase))):0
 draw(haunch,-10+round(stride(0)/2),-17+lift(0))
 draw(hoof,-9+stride(0),-10+lift(0))
 draw(haunch,-20+round(stride(Math.PI)/2),-16+lift(Math.PI))
 draw(hoof,-20+stride(Math.PI),-8+lift(Math.PI))
 const ax=round(3*rise+2*slam+2*fall)
 const ay=round(-15*rise+1*fall)
 draw(shoulder,bx+7+ax,Math.min(-16,-19+round(ay*.42)+round(by*.55)))
 draw(paw,10+ax+stride(Math.PI),-12+ay+lift(Math.PI))
 draw(mantle,bx-20,by-25)
 if(!dead&&a.armor>1)draw(snowcap,bx-24,by-29,false,lit?flash:shell)
 if(!dead&&a.armor>0)draw(snowcap,bx-19,by-37,false,lit?flash:shell)
 draw(mane,hx-13,hy)
 draw(horn,hx+17,hy-8+shake,true)
 draw(horn,hx-15,hy-9+shake)
 draw(mask,hx-6,hy+4+shake)
 if(stun||dead){
  line(hx-2,hy+10,hx+7,hy+10,'d')
  line(hx-3,hy+11,hx+7,hy+11,'d')
  for(const i of [-3,4]){
   line(hx+i,hy+11,hx+i+2,hy+12,'k')
   dot(hx+i+3,hy+11,'k')
  }
 }else if(wind&&p>.33||hit){
  for(const i of [-2,5])line(hx+i,hy+11+shake,hx+i+1,hy+11+shake,'W')
 }
 draw(wind&&p>.28||hit?roar:muzzle,hx-2,hy+13+shake)
 const nearX=bx-14-ax+stride(0),nearY=-10+ay+lift(0)
 draw(shoulder,bx-14-ax,-18+round(ay*.44)+round(by*.46))
 draw(paw,nearX,nearY)
 if(wind&&p>.25&&p<.85){
  draw(gleam,hx-13,hy-10+shake)
  draw(gleam,hx+11,hy-9+shake)
 }
 if(hit||rest&&p<.24){
  const q=hit?p*.52:.52+p*2
  for(const i of [-1,1]){
   const x=(10+round(12*q))*i
   line(x,0,x+6*i,-1,'a')
   if(q<.76)draw(shard,x,-3-round(5*Math.sin(Math.PI*q)),i<0)
   line(x+i,-1,x+3*i,-2-round(5*Math.sin(Math.PI*q)),'W')
   dot(x+i,-3-round(9*Math.sin(Math.PI*q)),'W')
   dot(x+6*i,-4,'l')
  }
 }
 if(stun)for(let i=0;i<3;i++){
  let t=clock*5+i*Math.PI*2/3
  draw(star,hx-1+7*Math.cos(t),hy-4+2*Math.sin(t))
 }
}

// Five wing keys. The wrist travels ahead of the long flight feathers on
// the return stroke. Offsets locate the shoulder rather than the wingtip.
const wings=[
 [24,18,cel(
 '...k',
 '...kykk....k',
 '....kgykkk.kyk',
 'kk..kogoogkkggk',
 'kgkk.ksoooooggok',
 '.kwykkoossssoogok',
 '..kgyoossrrrssogok',
 '..kkgossrrbrbbrsggk',
 'kygkossrbdddddbrsgyk',
 '.kgkggsrbdbbbbbrbgok',
 '..kkgookdbroosrbrbgok',
 '..kkksrkbroggosrdbrok',
 '...kgrkbrogywyysrbbrgk',
 '....kkbrogygogosrbbbsk',
 '....kbroggosogosrbbbrsk',
 '.....kbossssoosssrbrrok',
 '......kbrrrrssrsrrrosrkk',
 '.......kkbrbbrbrrossrbrk',
 '.........kkkddbrssrrbbdk',
 '............kkkdbbbdddk',
 '...............kkkkkkk'
 )],
 [25,11,cel(
 'kk........kk',
 'kykk......kykk',
 '.kygkkkkkkkgygkk',
 '..kgyggggggggggokk',
 '...kggooosoosssoook',
 'kkk.kosssrrrbbbrsook',
 'kyykkssrrbdddkkdbrsok',
 '.kggosrbddbbbrbddbrrok',
 '..kossrdbroggosrbdbrrok',
 '...kkbdbogyyggosrbbbrrk',
 '.kkkdbroggogosossrbbrok',
 '..kykroosososrssorrrorkk',
 '...kkbsrssrsrrrrrrosrrdk',
 '......kbrbrbbbrrossrrbdk',
 '.......kkbbdddbrrrbbddk',
 '.........kkkkkddddddkk',
 '..............kkkkkk'
 )],
 [26,5,cel(
 '..............kkkkkkk',
 '..........kkkkggyyygok',
 'kkkkkkkkkkgggggoggoosokk',
 '.kyygggggggsoossssrrrsok',
 '..kkggosossrrrbbrbbbrrrok',
 '....kkssrrrbddkdddbbrssrk',
 '.kkkkrrbbddbrroosrbbrrsrk',
 '..kyykdddbroggggosrrrordk',
 '...kkgbbrogyyogososrrsrbk',
 '.....kbroggososrsrrbrrdk',
 '....kkbossrssrrbbbbbbdk',
 '...kyyksrrbbbbbdddddkk',
 '....kkkbbddddddkkkkk',
 '.......kkkkkkkk'
 )],
 [24,4,cel(
 '..............kkkkkkkk',
 '...........kkkyyyyggook',
 '........kkkggggggoosssok',
 '......kkgogosossrrrbrssok',
 '....kkgoosssrrrbbrrrsssrk',
 '..kkgoossrrbbdbrbrrrsrrbk',
 'kkgygosrrbbdbrrosrrrsrbk',
 '.kkgossrbddbroggosrssrdk',
 '...krsrbdbrggygosrsrrdk',
 '..kosrbdbogggososrrbbk',
 '.kgosrdboosrsrsrbbbdk',
 'kyoggkbossrrbbbddkkk',
 '.kkk.krsrbbbdddkk',
 '....kgbbddddkkk',
 '...kygk..kkk',
 '....kk'
 )],
 [20,4,cel(
 '..............kkkkk',
 '............kkyygook',
 '..........kkggoosssok',
 '.........kggosrrbrsrk',
 '.......kkgossrrrsssrk',
 '......kgossrbrrossrbk',
 '.....kgossrdbrogosrbk',
 '.....kgsrrdbrgygosrdk',
 '....kossrbdboggssrbk',
 '....kosrbddbogsrsrbk',
 '...kgosrbkboosrsrbk',
 '..kgssrbkdbosrrbbk',
 '.kygssbkdbssrbdkk',
 'kgygok.kbsrbdkk',
 '.kkk..kgrbdkk',
 '.....kygkkk',
 '....kygk',
 '.....kk'
 )]
]
const farWing={...ember,y:'#ffa724',g:'#f66a1f',o:'#e03723',s:'#ac2133',r:'#812237',b:'#591c35',d:'#3f1b33'}
const breast=cel(
 '.....kkkkkkkk',
 '...kkosssroook',
 '..kosrssbrssook',
 '.kosrrbbdbbrsrok',
 'kossrbbdddbbrsok',
 'ksbrbddbbbdbrssk',
 'krbbbbrroyogosrk',
 'krbbdbrgwygggrsk',
 'kdbbdbogywygosrk',
 '.kdbdbsowygosrkk',
 '..kdbbrgggorrbk',
 '..kddbroggsrbk',
 '...kdbrosrrdk',
 '....kdbrbbdk',
 '.....kdddk',
 '......kkk'
)
const crest=cel(
 'kk.......kk',
 'kykk..kkkgok',
 '.kgykkksoygokk',
 '..kggggogggoookk',
 '.kkoossosooggggok',
 '..kssrrrssogygyyk',
 '.kkrrbbdkgywwggok',
 '..kbrrbdkkggykkgkk',
 '.krrbdbbkWckkkyygokk',
 '..kbbdbbkkckkgyyyggok',
 '.kbbbrsoskkkkygggrkok',
 'kdbrrogyygosrkkrrkkgk',
 '.kkrsgwggosrbdkkk.kk',
 '..kroygosrrbdk',
 '.kggosrbbbdkk',
 '.kokkkkkkkk',
 '..k'
)
const plume=cel(
 '............kkkk',
 '..........kkorsrk',
 '........kkoysrrdk',
 '......kkogosrbkk',
 '....kkogosrbkk',
 '..kkgygosrkk',
 'kkgyyosskk',
 '.kkggokk',
 '...kkk'
)
const claw=cel(
 'kbbdk',
 'krodk',
 '.kgkk',
 '.kyggkk',
 'kgykygyk',
 'kgk.k.k',
 '.k'
)
const pinion=cel(
 '..........kkkkk',
 '.......kkkggoook',
 '.....kkggossssook',
 '...kkogossrrrssrk',
 '..kgosssrbrrosrbk',
 '.kgosrrbbrggosrbk',
 'kgssrbdbrgosrrbk',
 '.kkbdbroososrbk',
 '..kbbroosrrbdk',
 '.kgrrssrrbdkk',
 'kyggkbbbdkk',
 '.kkk.kkkk'
)
const spear=cel(
 'kkk',
 '.kykkkkk',
 '..kyyyggkkkkk',
 '...kggoogggggkkkk',
 '.kk.kossoggoyggookkk',
 '..kykrsrsrrsoogggggokk',
 '...kggborbbrrssoooyyookk',
 '....krsbbdddbrrrssoossokk',
 '...kkkrdddbrbdddbbrrssrrok',
 '....kgyrrrsoogosrrbbrsrrrk',
 '.....kkrboogygogosrbbbrrdk',
 '........kbsorosorsrbbbbrdk',
 '.........krrsrrsrrbbbdddk',
 '..........kkkbbbbbdddkkk',
 '.............kkkkkkkk'
)
const flap=[0,0,1,2,3,4,4,3,2,1]
const bob=[0,-1,-2,-1,0,2,3,3,2,1]
function kite({draw,dot,line},clock,wind,hit,rest,stun,dead,p,recoil,lit){
 const beat=(Math.floor(clock*18)%10+10)%10
 const soar=wind?ease(p*2.8)*(1-ease((p-.73)*3.71)):0
 const dive=wind?ease((p-.73)*3.71):hit?1:rest?1-ease(p*1.7):0
 const sink=dead?ease((p-.1)*1.9):stun?1:0
 const down=sink>.65
 const bx=round(-3*soar-3*recoil+4*dive)
 const by=round(-23-(1-Math.max(sink,dive,soar))*bob[beat]-4*soar+Math.max(12*dive,14*sink)-2*recoil)
 const stage=dive>.37?1:soar>.58?0:flap[beat]
 const [span,rise,row]=wings[stage]
 const wing=(far)=>{
  if(down)draw(pinion,bx+(far?18:-16),by-3,far,far?farWing:undefined)
  else if(dive>.45)draw(spear,bx+(far?-15:-26),by-(far?18:11),false,far?farWing:undefined)
  else draw(row,bx+(far?span:-span),by-rise-(far?2:0),far,far&&!lit?farWing:undefined)
 }
 wing(true)
 const swing=round(1.6*Math.cos(beat*.63)),trail=round(5*dive)
 if(!down){
  draw(plume,bx-21,by+3+swing-trail)
  draw(plume,bx-16,by+7-swing-trail)
  draw(claw,bx+6+3*dive,by+6-3*dive,false,farWing)
 }
 draw(breast,bx-7,by-5)
 if(!down)draw(claw,bx-2+5*dive,by+7-3*dive)
 wing(false)
 const hx=bx-1+round(4*dive),hy=by-13+round(4*dive+5*sink)
 draw(crest,hx,hy)
 if(stun||dead){
  line(hx+9,hy+8,hx+10,hy+8,'k');dot(hx+10,hy+9,'k')
  if(stun)for(let i=0;i<3;i++){
   const t=clock*5+i*Math.PI*2/3
   draw(star,hx+7+6*Math.cos(t),hy-2+2*Math.sin(t))
  }
 }else if(wind||hit||rest&&p<.23){
  const glare=wind?p:1
  if(glare>.35)line(hx+9,hy+8,hx+10,hy+8,'W')
  for(let i=0;i<8*glare;i++){
   const t=(clock*2+i*.37)%1
   const x=hx+8-33*t,y=hy+2+(i%4)*5-11*t-3*dive
   line(x,y,x+2+4*dive,y+2*dive,t>.64?'s':'y')
   dot(x+2,y,'w')
  }
 }else{
  dot(bx-17+beat%3,by+15,'y')
  dot(bx-20,by+12-swing,'o')
 }
}

export function solstice(g,x,y,a,u,left,t,now,combat){
 const {phase,progress,dx=0}=combat||{}
 const dead=a.hp===0||phase==='dead',hurt=!dead&&phase==='hurt'
 const p=clamp(progress??(dead?1:0))
 const wind=!dead&&phase==='wind',hit=!dead&&phase==='hit',rest=!dead&&phase==='recover'
 const stun=a.stun>now&&!dead&&!wind&&!hit&&(!rest||p>.14)
 if((wind||hit||rest)&&Math.abs(dx)>.5)left=dx<0
 const lit=hurt&&p<.41||dead&&p<.15
 const recoil=hurt?1-ease((p-.25)*1.34):dead?1-ease(p*4):0
 const clock=t+(Number(a.seed)||0)
 if(a.kind==='kite')kite(brush(g,x,y,left,lit?hot:ember),clock,wind,hit,rest,stun,dead,p,recoil,lit)
 else{
  const step=u<1&&!stun&&!dead&&!wind&&!hit&&!rest?u*Math.PI*2:-1
  frost(brush(g,x,y,left,lit?flash:ice),a,clock,step,wind,hit,rest,stun,dead,p,recoil,lit)
 }
}
const iceIcon=cel(
 '..k................k',
 '.kak..............kak',
 '.kak..............kak',
 'kWlik...kkkkkk...kilWk',
 'kalkikkksswwsskkkiklak',
 'klikkwsswsssscsswkkiik',
 '.kigkscbbvvvbbbcskgik',
 '..kgkcbddkvvkddbbkgk',
 '..kccdkrrkkkkrrkdcck',
 '.kcmvdkgygkkgygkdvmck',
 '.kkcmbvdddmcdddvbmckk',
 '..kcmcbmcwwwwcmbcmck',
 '..kbmcmkvvvvkmcmbbk',
 '..kbvmckdkkdkcmvbk',
 '...kbbvkwccwkvbbk',
 '....kdvkskkskvdk',
 '.....kkkbbvkkk',
 '........kkk'
)
export function solsticeIcon(g,x,y,kind){
 if(kind==='kite')g.grid(round(x)-11,round(y)-8,crest,ember)
 else g.grid(round(x)-11,round(y)-9,iceIcon,ice)
}
