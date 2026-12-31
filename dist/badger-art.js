// Mossback. Cels use a foot-centred origin, facing right. The mask, antlers,
// feet and flying clods all mirror about the same ground point.
const coat={
 k:'#291e32', d:'#35293d', s:'#493952', m:'#64546b', f:'#887992', v:'#af9fab',
 t:'#cda98a', c:'#eed5ab', w:'#fff0c8', W:'#fffcdf',
 r:'#a4453a', o:'#e5732d', a:'#ffba30', y:'#ffef7a', p:'#f09a71',
 g:'#1a423f', l:'#326344', h:'#589348', b:'#97bd40', j:'#d8df57',
 B:'#5d3030', n:'#9b5033', u:'#d1883f', e:'#ffc55f'
}
const autumn={...coat,g:'#4b2437',l:'#8a3c32',h:'#ca592d',b:'#f7962d',j:'#ffd153',o:'#ec4a31',a:'#ff8929'}
const struck={...coat,d:'#983645',s:'#d14134',m:'#e5572f',f:'#fe9d55',v:'#ffcd81',
 g:'#b53c2d',l:'#e56425',h:'#ffa73a',b:'#ffd066',j:'#fffccb',t:'#ffcc74',c:'#fff9ab'}

// Keep the rows rectangular so the ear and tail anchors don't shift on a turn.
function cel(...rows){
 const width=Math.max(...rows.map(r=>r.length))
 return rows.map(r=>r.padEnd(width,'.'))
}
const flank=cel(
 '.....kkkkkkkkkkkkk',
 '...kkmffvvvvvfmmmfkk',
 '..kmffvvffffffmmmfmmk',
 '.kmfvffmmffmmmfmmmmmmk',
 '.kffmfmmmmmmmsmmmffmmmk',
 'kffmmmmmsmmssmmffmmmmsk',
 'kfmmsmmssssssmfmmsmssdk',
 'kmmsmsdsssdsmfmmsmssssdk',
 'ksmssdssdsssmmsmsdsdsdk',
 'ksmssdsddsdsmssdsddddsk',
 '.kssddkdssdsdsddkdskdk',
 '.kdsdk.kkddksdkdkdk.k',
 '..kkk....kk.kk.k.k'
)
const rump=cel(
 '.....kkkkkkkkkkkkkkkk',
 '...kkmffvvvvvfmmmfmmkk',
 '..kmffvvffffffmmmfmmsmk',
 '.kmfvffmmffmmmfmmmmmsmmk',
 'kmffmfmmmmmmmsmmmffmmmsk',
 'kffmmmmmsmmssmmffmmmmsddk',
 'kfmmsmmssssssmfmmsmssddsk',
 'kmmsmsdsssdsmfmmsmssssdk',
 '.kmssdssdsssmmsmsdsdsdk',
 '.kmssdsddsdsmssdsddsdk',
 '..ksddkdssdsdsddkdsdk',
 '...kkk.kkddksdkdkdk',
 '.........kk.kk.k.k'
)
const shroud=cel(
 '......g..ggg..g',
 '.....gjggjbjgghgg',
 '..gggghbjbbbhbhbjgg',
 '.gjbbjbbjjhbbbhhbbbg',
 '..gbbhhhbbhhlhbhllghg',
 '.ghlhghbhllgglhhglg.g',
 '.glgg.lhlgg..glg.gl',
 '.g....glg.....g...g',
 '......g'
)
const leaf=cel('..ggg','.gjbg','gbhg','glg','g')
const bracken=cel('gg....ggg','gjgg.gjbg','.gbjgjbhg','..ghhhlg','...gllg','....gg')
const tail=[
 cel('kk','kwkk','kcwmkk','.ktfmfkk','.kmmsmfk','..ksssmk','...kkdk','.....k'),
 cel('kkk','kwwkkk','.ktcmfkk','..kmsmmk','...kssdk','....kkk'),
 cel('...kkkk','kkkmfmfk','kwcfmsdk','.kcmssk','..kkkk'),
 cel('....kkk','...kmfmkk','..kmmssdk','.kccssk','kwtkkk','kk')
]

// The charcoal stripe links the white-edged ear to the end of the muzzle.
const face=cel(
 '...kkkk....kkk',
 '..kwccckkkkcwck',
 '..kcpkmsfwwwwtkk',
 '..ktnkkmsfcwwwcsk',
 '.kwcsdkkdmccwwcsk',
 '.kcfddmssdsccwwsk',
 'kwmmssddkkkkccwck',
 'kwcmfsddkWakkccwwk',
 '.kwcwfsskokkkccwwkkk',
 'kwcwwccskookfccwckvk',
 '.kctcccwffmmtccctkkk',
 '..kkttccccttttkkkk',
 '....ktkktttkwck',
 '.....k..kkkkkk'
)
const chin=cel('kWkkWk','kkrpkk','.kttk','..kk')
const rearHorn=cel('....kk','k..kek','kukknk','knuunk','.kunk','..knk','..kBk','..kkk')
const horn=cel(
 '......k',
 '..k..kek',
 '.kek.kuk',
 '.kukknnk',
 'k.knuuk',
 'kukknBk',
 '.knuunk',
 '..kkBnk',
 '....kkk'
)
const crown=cel(
 '...k......kk',
 '..kek....kek',
 'k.kuk....kuk',
 'keknk.k.kunk',
 'kuknk.kuknk',
 '.knuk.knunk',
 '..kBkknnk',
 '...knuuk..kk',
 '.k..kBnk.kuk',
 '.kukkBuuknk',
 '..kkknnnkk',
 '.....kBnk',
 '......kkk'
)
const farCrown=cel(
 '.....kk',
 '.kk..kek',
 '.kuk.knk',
 '..kukkuk.kk',
 '...knunkkuk',
 '....knuunk',
 '...knBkkk',
 '...kBk',
 '...kkk'
)
const lowered=cel(
 '..k....kk',
 '.kekk.kek',
 '..knukknkkk',
 'k..knnuuunk',
 'kukkBnkkk',
 '.knnnnkk',
 '..kkkBnk',
 '.....kkk'
)
const bracedCrown=cel(
 '....k...k',
 '..kkek.kuk...k',
 '...knukkuk..kuk',
 '.k..knunnkkkuuk',
 'kek..kBnuuunk',
 'kukkknunkkkk',
 '.knuunukk.kk',
 '..kkkBknkknk',
 '.....kBnnnk',
 '......kBkk',
 '......kkk'
)
const muzzle=cel(
 '..kkk',
 '.kwcckkkkkk',
 '.kcpnmsfwwwkkk',
 '.ktkkkmmfcwwwtk',
 'kwcsdkkdmccwwcsk',
 'kcfddmssdsccwwcsk',
 'kwmmssddkkkkccwck',
 '.kcmfsddkWakkccwk',
 'kwccwfsskokkkccwck',
 '.kcwwccskookstcwwk',
 '..ktcccwffmmsfccwk',
 '...ktkccctttttcwwkk',
 '....k.ktctttktcckvk',
 '.......ktkkktkwckkk',
 '........k...ktwkk',
 '.............kk'
)
const blink=cel('dddd','sddm','mkkk','sdds')
const dizzy=cel('dddd','kyyk','kkyk','ksyk')
const scowl=cel('c....','tc...','.mkkk','..Wak')
const raised=cel('..g.....g','..gjg..gjg..g','g.gjbgghbg.gjg','gjbghjgbhhghbg','.gbhlbgjlbbhgg','..gghglghlhg','...gg...gg')
const root=cel('..gg..g','gjbbggbg','.ghjhhg','...glg','..keunuk','..knuuk','...knk','....k')
const cloth=cel('..k..kk','..ktkcwk','..kctwk','.ktucck','.kukcwck','kek.kkck','.k....k')
const fruit=cel('....gg','..ggbg','..klk','.kppork','krroomk','krrrBk','.kkkk')
const meat=cel('....kk','...kwck','..kkck','.krppk','kprorBk','krrrBk','.kkkk')
const star=cel('..e','..y','eyWye','..y','..e')

// Distinct keys for crouch, full extension, tucked and planted feet.
const haunch=cel('..mmm','.fmfm','kfmmms','kmmsms','ksmss','kdssdd','kdddsk','.kdsdk','..kkk')
const shoulder=cel('..fmm','.fmmmm','.mmfmms','kmmssms','ksmssds','kssdsdd','kdsdddk','.kdddk','..kkk')
const paws=[
 cel('kddsk','kdssk','kdsddkk','kmssdmdk','kskdkcwk','kckckkk','.k.k'),
 cel('kddsk','kdsdk','kddsdk','.kdsdkk','.kckkcwk','..k..kkk'),
 cel('.kddsk','.kdsdk','kdsdsk','kdddk','kctkk','.kk'),
 cel('...kddsk','..kdssdk','.kdsddk','kddkkk','kckck','kk.k'),
 cel('kddsk','kdsdsk','.kddsskk','..kkkdtwk','.....kkk'),
 cel('kddsdk','.ksmsdkkkk','..kdssdscck','...kkdkctkk','.....kkkk')
]
const belly=cel('kdddddddk','kddddddkk','.kkkdkkk','...kkk')
const curled=cel('..kkkk','.ksmsskk','kssdddtck','kdddkctkk','.kkkkkk')
const shadowCoat={...coat,d:'#2b2135',s:'#372c40',t:'#825f58',w:'#c0936f',c:'#907264'}

// Each entry gives the paw position relative to the joint, lift, and foot cel.
// The far pair lands one beat after the near pair. The front claws catch the
// ground first, then the hind legs gather under the belly for the next bound.
const front=[
 [ 2,0,1],[ 1,0,0],[ 0,0,0],[-1,0,2],
 [-2,1,3],[-1,2,2],[ 0,2,4],[ 1,1,5]
]
const hind=[
 [-1,2,3],[ 0,1,2],[ 1,1,4],[ 2,0,1],
 [ 1,0,0],[ 0,0,0],[-1,0,2],[-2,1,3]
]
const offsets=[3,2,3,5,2,2],height=[0,1,0,0,0,1,2,1]
const held=[0,0,0],extend=[1,1,5],trailing=[-2,1,3],splayed=[1,0,1]
const clamp=v=>Math.max(0,Math.min(1,v))
const ease=v=>{const p=clamp(v);return p*p*(3-2*p)}
const snap=Math.round

export function badger(g,x,y,a,u,left,t,now,combat){
 const state=combat||{},phase=a.dead?'dead':state.phase
 const dead=phase==='dead',hurt=phase==='hurt',p=clamp(state.progress??(dead?1:0))
 const wind=phase==='wind',hit=phase==='hit',rest=phase==='recover'
 // A miss sets stun at first contact. Keep the outbound arc and skid intact
 // before showing the vulnerable pose at the badger's actual game position.
 const stagger=a.stun>now&&!a.flee&&!dead&&!hurt
 const dazed=stagger&&!wind&&!hit&&(!rest||p>.24)
 const busy=dead||hurt||dazed||wind||hit||rest
 const eat=!busy&&a.chew>now
 const run=!busy&&!eat&&(u<1||phase==='run')
 const lead=!!a.elder,size=lead?1:0,clock=t+(a.seed||0)
 const step=run?(Math.floor((u<1?u:clock*2)*8)&7):0
 const nose=Math.sin(clock*2.8),twitch=Math.cos(clock*5.5)
 const nibble=Math.floor(clock*8)&7
 const inhale=!busy&&!eat&&!run&&nose>.25?1:0
 const scrape=wind&&p>.11&&p<.81
 const claw=wind?((p-.11)*3+1)%1:0
 const thrust=wind?ease((p-.78)/.22):hit?1:rest?1-ease(p/.26):0
 const crouch=wind?snap(ease(p*4)*(1-thrust)):0
 const land=rest?snap(2*Math.max(0,1-p*3)):0
 const involuntary=hurt||dead
 const recoil=dead?clamp(1-p*1.85):hurt?1-ease((p-.28)/.72):0
 const fallen=dead&&p>=.36
 const low=wind&&p>.11||hit||rest&&p<.42&&!dazed
 const projected=state.moving||state.dash
 const reach=projected?0:thrust
 const launch=wind?snap(3*Math.sin(thrust*Math.PI)):0
 if((wind||hit||rest)&&Math.abs(state.dx||0)>.5)left=state.dx<0
 const dir=left?-1:1
 x=snap(x)+dir*snap(Math.min(51,Math.max(0,Math.abs(state.dx||0)-16))*reach)
 y=snap(y)+snap(Math.max(-50,Math.min(50,(state.dy||0)*.83))*reach)-launch
 const glow=hurt&&p<.36||dead&&p<.13,pal=glow?struck:lead?autumn:coat
 const draw=(rows,dx,dy,colors=pal)=>g.grid(x+(left?1-dx-rows[0].length:dx),y+dy,rows,colors,left)
 const dot=(dx,dy,color)=>g.dot(x+dir*dx,y+dy,color)
 const line=(dx,dy,ex,ey,color)=>g.line(x+dir*dx,y+dy,x+dir*ex,y+ey,color)
 const sx=-2*crouch-snap(3*recoil)+snap(thrust)
 const sy=-size+(run?-height[step]:crouch+land-inhale-snap(2*recoil)+(dazed?2:0))
 const stretch=snap(thrust*3)
 let hx=sx-1+size+stretch,hy=sy-16
 if(run){hy+=[0,1,1,0,-1,0,1,0][step];if(a.flee)hy--}
 if(low)hy=Math.min(-14,sy-15-snap(2*thrust)+(rest?land:0))
 if(dazed){hx+=snap(twitch);hy=-13}
 if(eat){hx+=[0,0,1,2,2,1,0,0][nibble];hy=-15-[0,0,0,1,2,3,2,1][nibble]}
 if(fallen){
  const bounce=snap(2*Math.sin(clamp((p-.36)/.37)*Math.PI))
  hx=1+size;hy=-13-bounce
  draw(tail[3],-18-size,-6)
  draw(lead?rump:flank,-14-size,-13-size-bounce)
  draw(haunch,-13-size,-8-bounce)
  draw(belly,-1,-6)
  draw(curled,-6,-4)
  draw(curled,4,-4)
  draw(shroud,-13-size,-15-size-bounce)
 }else{
  const leg=(joint,far,pose)=>{
   const [offset,lift,n]=pose,foot=paws[n]
   const px=joint+(far?5:0)+offset-snap(recoil*2)+(joint>0?stretch:0)
   const py=1-foot.length-(far?2:0)-lift-snap(2*recoil)
   draw(foot,px-offsets[n],py,far?shadowCoat:pal)
  }
  const back=-8-size,fore=3+size
  const pull=scrape?[snap(2-6*claw),claw<.23?2:0,claw<.23?4:claw>.48?2:0]:held
  const flying=hit||wind&&thrust>.35
  const near=flying?extend:run?front[step]:land?splayed:pull
  const rear=flying?trailing:run?hind[step]:land?splayed:held
  const wag=run?[2,1,1,0,1,2,2,2][step]:eat?0:low?2:dazed||involuntary?3:twitch>.76?0:twitch<-.61?2:1
  draw(tail[wag],sx-17-size,sy-12+[-4,-2,0,1][wag])
  leg(back,true,run?hind[(step+7)&7]:flying?trailing:held)
  leg(fore,true,run?front[(step+7)&7]:flying?extend:held)
  draw(belly,sx-6,sy-7)
  draw(lead?rump:flank,sx-13-size,sy-17)
  leg(back,false,rear)
  draw(haunch,back+sx-4+Math.sign(rear[0]),sy-12)
  if(!scrape)leg(fore,false,near)
  draw(shoulder,fore+sx-3+Math.sign(near[0]),sy-11)
  if(scrape)leg(fore,false,near)
  // Moss bends back on launch and springs up a beat after the paws land.
  const bend=thrust>.4||run&&a.flee?2:0
  const bushY=sy-22+(run&&step<2?-1:0)+bend
  if(lead)draw(leaf,sx-14-bend,bushY-2)
  draw(shroud,sx-12-size,sy-20)
  if(scrape)draw(raised,sx-13-size,bushY-2-snap(claw),pal)
  else draw(bracken,sx-11-size-bend,bushY)
 }

 if(low||eat||fallen){
  draw(lead?farCrown:rearHorn,hx+(lead?12:13),hy-(lead?6:4))
  draw(eat?muzzle:face,hx,hy)
  draw(lead?bracedCrown:lowered,hx+3,hy-(lead?9:6))
 }else{
  draw(lead?farCrown:rearHorn,hx+(lead?10:11),hy-(lead?7:6))
  draw(face,hx,hy)
  draw(lead?crown:horn,hx+(lead?-2:1),hy-(lead?12:7))
 }
 if(dazed)draw(dizzy,hx+8,hy+6)
 else if(involuntary||eat&&nibble<3||!busy&&!run&&clock%4.3<.11)draw(blink,hx+8,hy+6)
 else if(low)draw(scowl,hx+7,hy+4)
 if((wind&&p<.56&&p>.13)||involuntary&&!fallen||run&&a.flee)draw(chin,hx+11,hy+11)
 if(eat){
  const rag=a.meal==='tent',bait=a.meal?.startsWith('bait')
  const morsel=rag?cloth:bait?(a.morsel==='meat'?meat:fruit):root
  draw(morsel,hx+14,hy+9-(nibble&1),coat)
  if(nibble>=3){
   const n=nibble-3
   dot(hx+20+n,hy+11-n%3,rag?coat.c:bait?coat.p:coat.b)
   dot(hx+21+n,hy+10-n%3,rag?coat.t:bait?coat.r:coat.l)
   dot(hx+14-n,hy+12+Math.floor(n/2),coat.u)
  }
 }
 if(dazed){
  for(let i=0;i<2;i++){
   const angle=clock*6+Math.PI*i,dx=hx+9+snap(Math.cos(angle)*8),dy=hy-(lead?12:9)+snap(Math.sin(angle)*3)
   if(Math.sin(angle)>-.25)draw(star,dx-2,dy-2)
   else{dot(dx,dy,pal.e);dot(dx+1,dy,pal.y)}
  }
 }
 if(scrape||run&&a.flee||rest&&p<.51){
  const dust=scrape?claw:rest?p/.51:(step%4)*.25
  const anchor=scrape?-1:rest?8:-10
  const rise=snap((scrape?6:4)*Math.sin(Math.PI*dust))
  for(let i=0;i<3;i++){
   const dx=anchor-snap(dust*(9+i*3))-i*3,dy=-rise+(i&1)-1
   dot(dx,dy,pal.B);dot(dx+1,dy-1,i===1?pal.b:pal.u);dot(dx-i-2,dy,pal.n)
   if(scrape&&i===2){dot(dx-1,dy-1,pal.u);dot(dx,dy-1,pal.e);dot(dx,dy-2,pal.n)}
  }
 }
 if(hit||wind&&thrust>.28){
  const streak=hit?1-p:thrust
  const r=snap(9*streak)
  if(r>0){
   line(-12-r,sy-10,-11,sy-10,pal.e);line(-10-r,sy-6,-9,sy-6,pal.c)
   line(hx+15,hy+5,hx+15+Math.floor(r/2),hy+5,pal.y)
  }
 }
}

// A frontal portrait has its own proportions for the 20 × 20 bestiary slot.
function portrait(...rows){
 return rows.map(half=>half.padEnd(10,'.')+half.padEnd(10,'.').split('').reverse().join(''))
}
const tines=portrait(
 '..........',
 '......k',
 '..k..kek',
 '.kek.kuk',
 '.kuk.knk.g',
 '..knuunkgj',
 '...kkknkgh'
)
const greatTines=portrait(
 '.....k',
 '.k..kek',
 'kek.kuk..g',
 'kuk.knk.gj',
 '.knuunkgjb',
 '..kknnkghh',
 '....knnklg'
)
const mask=portrait(
 '.kkkk.kggb',
 'kwccckgvwc',
 'kcpmskfcww',
 'ktrsddmcww',
 '.ksdddktww',
 '.kddkkkktw',
 '.ksskWakdc',
 'kwmskokkdc',
 'kcwfsaodcw',
 '.ktccmmcwk',
 '..kkcttckv',
 '....kkctkk',
 '......kkcw',
 '........kk'
)
export function badgerIcon(g,x,y,elder=false){
 const palette=elder?autumn:coat
 x=snap(x)-10;y=snap(y)-10
 g.grid(x,y,elder?greatTines:tines,palette)
 g.grid(x,y+6,mask,palette)
}
