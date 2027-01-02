import {canCarry} from './carry.js'
// Native pixel cels. Keep the sole at y=-1 and the waist at -7. The rows
// include both feet so the leg passing behind the other has no stray toe.
// q/b/B = fabric, t/T = socks, a/o/m/u = boot, g = sole.
const planted=[
 '..kbbbbbbbk../..kBBbqbBBk../..kbbqkqbbk../..ktTk.ktTk../.kaook.kaook./.koomk.koomk./.kgggk.kgggk.',
 '...kbbbbbbk../...kBBbqBbk../...kbbkqbbk../...ktTkkTtk../..kooakkooak./..kmuaakoouak/..kgggkkggggk',
 '..kbbbbbbbk../..kbbBqBbbk../..kqbqkqbqk../..kTtk.kTtk../.kommk.kommk./.kmmmk.kmmmk./.kgggk.kgggk.'
]
const down=[
 '..kbbbbbbbk../..kBBBbqbbk../..kbbbkqTtk../..kttTkmoak../.kaoookgugk../.kooamkkkk.../.kggggk......',
 '..kbbbbbbbk../..kBBbbqbbk../..kbbbkqbqk../..ktTkkTtk.../..kaookoak.../.kaoomkggk.../.kggggk......',
 '..kbbbbbbbk../..kBBbqBbbk../..kbbqkttk.../...ktTkook.../..kaookggk.../..koomkkk..../..kgggk......',
 '..kbbbbbbbk../..kBbbqBBBk../..kbqkkbbbk../..kTtkkttTk../..kooakkaook./..kmmukkoomk./..kgggkkgggk.'
]
const up=[
 '..kbbbbbbbk../..kbbqbBBbk../..ktTqkqbbk../.kommkkkTtk../.kmguk.kmmok./.kkkk..kmmmk./.......kgggk.',
 '..kbbbbbbbk../..kbbqbBBbk../..kqqkkqbbk../...kTtkkTtk../..kmmokkommk./..kgggkkmmmk./.......kgggk.',
 '..kbbbbbbbk../..kbbqbBBbk../...ktTkqbbk../...kmokTtk.../...kggkommok./....kkkmmmk../......kgggk..',
 '..kbbbbbbbk../..kbbBqbBbk../..kbbqkqbbk../..ktTk.kTtk../.kmmmk.kommk./.kmmmk.kmmmk./.kgggk.kgggk.'
]
const profile=[
 '....kbbbbbbbk..../....kbbqbBBBbk.../...kTtqkkbBBbk.../..kookk..ktTtk.../.komkk....kaook../.kgok.....kmooak./..kk......kggggk.',
 '....kbbbbbbbk..../....kqqbBBBbk..../...kmmkkbBBbk..../..komTk.ktTtk..../..kggk..kaook..../...kk...kmooak.../........kggggk...',
 '....kbbbbbbbk..../....kqbBBbbk...../....kkbBBbqk...../....kotTTkkk...../....kmooak......./.....kmooak....../.....kggggk......',
 '....kbbbbbbbk..../....kbBBbqbbk..../....kbBbkkTtk..../....ktTtkkooak.../....kaookkgggk.../...kmooak.kkk..../...kggggk........',
 '....kbbbbbbbk..../...kbBBbbqqbk..../...kbBBbkkbqbk.../..ktTtkk..kTtk.../.kaook....kmmok../.kgmmk....kmooak./..kkk.....kggggk.',
 '....kbbbbbbbk..../...kbbBBbqqbk..../..kookbBBkqbk..../..kaTtkkktTtk..../..kgggk.kmook..../...kkk..kmooak.../........kggggk...',
 '....kbbbbbbbk..../....kqqbBBBbk..../.....kqkbBBbk..../.....ktTktTtk..../.....kmooaook..../.....kmmkgggk..../.....kgggk.......',
 '....kbbbbbbbk..../....kqqqbBBbk..../....kqbkkbBBbk.../....kTtk.ktTtk.../....kmok.kaooak../...kmmookkggggk../...kggggk........'
]
const braced=[
 '..kbbbbbbbk../..kbBbbBBbk../.kbbqkkqbbbk./.ktTk..kttTk./kaook..kaooak/koomk..koommk/kgggk..kggggk',
 '....kbbbbbbbk..../...kbbqbBBBbbk.../..kbbqkkqbbBBk.../..ktTk..kkTttk.../.kmook....kaook../.kmooak...kmooak./.kggggk...kggggk.',
 '..kbbbbbbbk../..kbBbbBBbk../.kbbqkkqbbbk./.ktTk..kttTk./koomk..koommk/kmmmk..kmmmmk/kgggk..kggggk'
]
const squat=[
 '..kbbbbbbbk../.kbbbqqbbbbk./.kBBbqqbBBBk./.kbbqkkqbbbk./.ktTk..kTttk./kaoook.kaoook/kggggk.kggggk',
 '....kbbbbbbbk..../....kbbBbbqbk..../....kbqbbBBbbk.../...kkqqbbBBbbk.../..kookkkbqTtk..../.kmoooukkmooak.../.kgggggkkggggk...',
 '..kbbbbbbbk../.kbbqbbqbbbk./.kBBbqqbBBBk./.kbbqkkqbbbk./.kTtk..kTttk./kommmk.kommmk/kggggk.kggggk'
]
function legs(face,state,n){
 if(state==='step'){
  if(face===1)return [profile[n],-8,false]
  return [(face===2?up:down)[n%4],-6,n>=4]
 }
 return [(state==='plant'?braced:state==='bend'?squat:planted)[face],face===1&&state!=='rest'?-8:-6,false]
}

// Arm drawings are local to one shoulder. Each includes its own cuff and
// fingers. @ marks the one grip pixel the artist placed in that particular cel.
function arm(x,y,rows){
 const cells=rows.split('/')
 let grip
 for(let j=0;j<cells.length;j++){
  const i=cells[j].indexOf('@')
  if(i!==-1)grip=[x+i,y+j]
 }
 return {x,y,rows,grip}
}
const arms={
 aim:   arm(-1,-2,'..........kk/.kkk...kkp@@k/kwwwkkktcckk/kffttttkkk/.kkkkkk'),
 huddle:arm(-5,-1,'..kkk.kk/.kp@kkwwk/.kccttwfk/..kttftk/...kkkk'),
 hug:   arm(-1,-2,'...kk/.kkp@k/kwwcck/kffttk/.kttk/..kk'),
 grip:  arm(-1,0,'kwfk/kwffk.kk/.kwftkp@k/..kfttcck/...kkkkk'),
 downGrip:arm(-1,0,'kwfk/kwwk/.kftkk/.ktt@pk/..kcck/...kk'),
 upGrip:arm(-1,-1,'...kk/.kkp@k/kwwcck/kfftk/.kkk'),
 // Inward-facing hands cup the same fruit on both sides. The thumb
 // stays on the upper edge as the elbows fold up toward the mouth.
 plate: arm(-3,0,'...kkk/.kkwwwk/k@pfttk/kccttk/.kkkk'),
 lift:  arm(-3,-1,'.kk.kk/k@pkwwk/kccffwk/.ktftk/..kkk'),
 taste: arm(-3,-3,'.kk/k@pk/kcckkk/.kfwfwk/.kftwk/..kkk'),
 bite:  arm(-3,-4,'.kk/k@pk/kcck/.kftkk/.kfwfwk/..kftk/...kk'),

 crook: arm(-1,-1,'..kkk...kk/.kwwwk.kp@k/kwffftkcttk/.kftttttkk/..kkkkkk'),
 cradle:arm(-1,-2,'........kk/..kkk..kp@k/.kwwwkkcttk/kwffftttkk/.kftttkk/..kkkk'),
 shade: arm(-1,-1,'.kk.kk/kwwp@k/kwftck/.kttk/..kk'),
 brace: arm(-1,-2,'....kk/.kkp@k/kwwtck/kfftk/.kkk'),
 clasp: arm(-1,-1,'.kkk/kwffkk/kwtp@k/.kttck/..kkk'),
 lap:   arm(-4,0,'...kwfk/...kwwk/...kfwk/...ktfk/..kfttk/.kccftk/k@ccdk/.kppk/..kk'),
 quiet: arm(-1,0,'kwfk/kwwk/kftk/ktdk/kp@k/.kk'),
 settle:arm(-1,0,'kfkk/kwfk/kwwk/kftk/kttk/kp@k/.kk'),
 tucked:arm(-1,0,'kwfk/kftk/ktdk/kp@k/.kk'),
 front: arm(-2,0,'.kffk/kwfwk/kwftk/kttdk/kp@ck/.kkk'),
 back:  arm(0,0,'kfk/kffk/kttk/kp@k/.kk'),
 sway:  arm(-1,0,'kwfk/kwffk/.kftk/.kttk/.kp@k/..kk'),
 curl:  arm(-2,0,'..kfk/.kwfk/kwftk/kttdk/kp@k/.kk'),
 // Profile walk: contact, loading, passing, lift and follow-through.
 ahead: arm(-1,0,'kwwk/kwwfk.kk/.kwftkp@k/..kfttcck/...kkkkk'),
 swing: arm(-1,0,'kwwk/kwffk/.kwftk/.kfttkk/..kkp@k/....kk'),
 pass:  arm(-1,0,'kwwk/kwwk/kffk/kttk/kp@k/.kk'),
 trail: arm(-3,0,'..kwwk/.kwfwk/.kfttk/kttdk/kp@k/.kk'),
 behind:arm(-6,0,'.....kwwk/.kk.kwffk/k@pktffk/kccttdk/.kkkkk'),
 jog:   arm(-4,0,'...kwwk/..kwfwk/.kwftk/kttdk/k@ck/.kk'),
 // Holding, offering, squatting, and swinging a tool.
 cup:   arm(-1,0,'kwfk.kk/kwffkp@k/.kfttcck/..kkkkk'),
 carry: arm(-1,-1,'.........kk/kwwkkk..kp@k/kwwffkkkttck/.kwftttttkk/..kkkkkkk'),
 offer: arm(-1,0,'kwwk....kk/kwwffkkp@ck/.kfttttcck/..kkkkkkk'),
 bend:  arm(-1,0,'kwfk/kwwfk/.kfftk/..kttk/..kp@k/...kk'),
 reach: arm(-1,0,'kwwk/kwwwkk/.kwffkk/..kffttkk/...kkttcp@k/.....kkkcck/........kk'),
 pluck: arm(-1,0,'kwfk/kwwfk/.kwffk/..kfttkk/...kttp@k/....kkcck/......kk'),
 draw:  arm(-1,-1,'.......kk/......kp@k/kwwkkkttck/kwffttttk/.kffttkk/..kkkk'),
 coil:  arm(-1,-4,'........kk/.......kp@k/.......kcck/......kftk/.kkkkkwftk/kwwwwwffk/kwffftkk/.kkkkk'),
 high:  arm(-1,-6,'.........kk/........kp@k/........kcck/........kttk/.......kffk/..kkkkkffk/.kwwwwwfk/kwffffkk/kftkkk/.kk'),
 arc:   arm(-1,-5,'.........kk/........kp@k/........kcck/.......kftk/......kfftk/.kkkkkwwwk/kwwwwfffk/kwfttkkk/.kkk'),
 drive: arm(-1,-3,'........kk/.......kp@k/......kttck/.kkkkkwftk/kwwwffftk/kwfttkkk/.kkk'),
 chop:  arm(-1,0,'kwwkk...kk/kwwwffkkp@k/.kwfftttcck/..kkkkkkkk'),
 push:  arm(-1,0,'kwfk/kwwwkkk.kk/.kwfffkkp@k/..kfttttcck/...kkkkkkk'),
 drop:  arm(-1,0,'kwfk/kwwfk/.kwffk/..kfftk/...ktttk/....kp@k/.....kk'),
 gate:  arm(-1,-1,'....kk/.kkkp@k/kwwttck/kffttk/.kkk'),
 up:    arm(-1,-5,'..kk/.kp@k/.kcck/.kttk/kfftk/kwffk/kwfk/kkk'),
 wind:  arm(-1,-4,'...kk/..kp@k/..kcck/.ktttk/kwffk/kwwfk/.kkk'),
 mid:   arm(-1,0,'kwfk.kk/kwwtkp@k/.kfttcck/..kkkkk'),
 close: arm(-3,0,'..kffk/.kwfwk/.kfttk/kp@ck/.kkk'),
 lower: arm(-3,0,'..kffk/.kwwk/.kwfk/.kftk/kttk/kp@k/.kk'),
 plunge:arm(-5,0,'....kffk/...kwwfk/..kwwfk/..kwffk/.kfftk/.kttk/kttk/kp@k/kcck/.kk')
}

// Timing is in fractions of one strike, using the same .62 contact as the
// simulation. A hit and its follow-through get longer exposures than the arc.
const cuts=[.09,.18,.28,.39,.48,.55,.62,.74,.84,.93]
const indexAt=(q,at)=>{const i=at.findIndex(v=>q<v);return i<0?at.length:i}
// Torso, head, visible-side arm, opposite arm, stance. The head lags the
// shoulders on wind-up and catches up after contact.
// A spade goes down under the forward boot, then levers up towards the belt.
const spadeSide=[
 [0,0,0,0,'grip','tucked'],[0,0,0,0,'draw','tucked'],
 [0,0,0,0,'drive','tucked'],[0,0,1,0,'coil','tucked','plant'],
 [1,0,1,0,'drive','tucked','plant'],[1,0,2,1,'chop','tucked','plant'],
 [1,1,2,2,'push','tucked','plant'],[2,1,3,2,'push','tucked','plant'],
 [2,2,3,3,'pluck','tucked','bend'],[0,1,1,2,'cup','tucked','plant'],
 [0,0,0,0,'grip','tucked']
]
const spadeFront=[
 [0,0,0,0,'downGrip','close'],[0,0,0,0,'gate','close'],
 [0,0,0,0,'mid','close'],[0,0,0,0,'gate','curl','plant'],
 [0,0,0,0,'mid','curl','plant'],[0,0,0,1,'close','front','plant'],
 [0,1,0,2,'lower','front','plant'],[0,3,0,5,'plunge','front','bend'],
 [0,3,-1,4,'lower','front','bend'],[0,1,-1,2,'close','curl','plant'],
 [0,0,0,0,'downGrip','close']
]
const spadeBack=[
 [0,0,0,0,'downGrip','sway'],[0,0,0,0,'gate','tucked'],
 [0,0,0,0,'wind','tucked'],[0,0,0,0,'up','tucked','plant'],
 [0,0,0,0,'wind','tucked','plant'],[0,0,1,0,'gate','tucked','plant'],
 [0,1,1,1,'mid','tucked','plant'],[0,1,0,0,'curl','tucked','plant'],
 [0,2,0,2,'curl','front','bend'],[0,0,0,-1,'gate','tucked','plant'],
 [0,0,0,0,'downGrip','sway']
]
// Translate the entire figure in the sprite buffer. Boots, fists, tool and
// breath move together. The ground shadow and interaction tile never jump.
export function workMotion(pose){
 const q=pose.axe,spade=pose.tool==='spade'
 if(pose.reduced||!(q>0&&q<1)||pose.tool==='hammer'||pose.tool==='net')return [0,0]
 const u=Math.max(0,Math.min(1,(q-.225)/.395))
 const lift=spade?0:Math.round(4*u*(1-u)*(pose.tool==='pick'?6:5))
 const travel=Math.round((spade?2:3)*Math.max(0,Math.min(1,(q-.41)/.21,(1-q)/.23)))
 const brace=q<.26&&q>.065?1:0
 return [pose.face===1?(travel-brace)*(pose.flip?-1:1):0,(pose.face===1?0:pose.face===2?-1:1)*travel-lift]
}
const sideStrike=[
 [0,0,0,0,'grip','tucked'],[-1,1,-1,1,'draw','tucked','plant'],
 [-1,2,-2,2,'coil','tucked','bend'],[-1,0,-2,-1,'high','tucked'],
 [0,0,-1,0,'arc','tucked'],[1,0,0,0,'drive','tucked','plant'],
 [1,1,2,1,'chop','tucked','plant'],[2,1,3,2,'push','tucked','plant'],
 [2,2,3,3,'drop','tucked','bend'],[1,1,2,1,'swing','tucked','plant'],
 [0,0,0,0,'grip','tucked']
]
const frontStrike=[
 [0,0,0,0,'downGrip','quiet'],[0,0,0,0,'gate','curl'],
 [0,0,-1,0,'wind','close'],[0,0,-1,-1,'up','close'],
 [0,0,-1,0,'wind','close'],[0,0,0,0,'gate','curl','plant'],
 [0,1,0,1,'lower','front','plant'],[0,3,0,5,'plunge','sway','bend'],
 [0,3,0,4,'plunge','sway','bend'],[0,2,0,2,'lower','front','plant'],
 [0,0,0,0,'downGrip','quiet']
]
const backStrike=[
 [0,0,0,0,'sway','quiet'],[0,0,0,0,'mid','sway'],
 [0,0,-1,0,'gate','front'],[0,0,-1,0,'wind','front'],
 [0,0,0,-1,'up','sway'],[0,0,0,-1,'wind','sway','plant'],
 [0,0,0,-1,'gate','tucked','plant'],[0,1,0,0,'curl','tucked','plant'],
 [0,1,0,1,'tucked','sway','plant'],[0,0,0,0,'gate','sway','plant'],
 [0,0,0,0,'sway','quiet']
]
// Keep the neck seated on the collar. Both shoulders and head follow
// the weight-bearing leg. Only the limbs pass through on the upstroke.
const stride=(down,right,left)=>[0,down,0,down,right,left]
const stepSide=[
 stride(0,'behind','ahead'),stride(1,'jog','swing'),
 stride(1,'pass','pass'),stride(0,'swing','trail'),
 stride(0,'ahead','behind'),stride(1,'swing','jog'),
 stride(1,'pass','pass'),stride(0,'trail','swing')
]
const stepFront=[
 stride(0,'front','back'),stride(1,'curl','tucked'),
 stride(1,'quiet','settle'),stride(0,'back','sway'),
 stride(0,'back','front'),stride(1,'tucked','curl'),
 stride(1,'settle','quiet'),stride(0,'sway','back')
]
const squatSide=[
 [0,0,0,0,'quiet','tucked'],[0,1,1,1,'swing','cup'],
 [1,2,2,3,'bend','tucked','plant'],[2,3,4,5,'reach','tucked','bend'],
 [2,3,4,5,'pluck','tucked','bend'],[1,2,3,4,'swing','tucked','bend'],
 [1,1,1,1,'cup','tucked']
]
const squatDown=[
 [0,0,0,0,'quiet','quiet'],[0,1,0,1,'front','front'],
 [0,2,0,3,'curl','front','plant'],[0,3,0,5,'plunge','close','bend'],
 [0,3,0,5,'lower','plunge','bend'],[0,2,0,3,'close','lower','bend'],
 [0,1,0,1,'close','curl']
]
const treat=[
 [0,0,0,0,'tucked','quiet'],[0,1,0,1,'curl','tucked'],
 [0,2,1,2,'cup','cup','bend'],[1,2,2,3,'mid','cup','bend'],
 [1,2,2,3,'offer','tucked','bend'],[1,1,2,2,'push','tucked','plant'],
 [0,1,1,1,'swing','tucked']
]
// Two bites. The second bite lands at .62, when the simulation also
// consumes the food. No flourishes or tools overlap these hand cels.
const supper=[
 [0,0,0,0,'tucked','tucked'],[0,1,0,1,'plate','plate'],
 [0,0,0,0,'plate','plate'],[0,0,0,-1,'lift','lift'],
 [0,0,0,0,'taste','taste'],[0,0,0,1,'taste','taste'],
 [0,0,0,0,'lift','lift'],[0,0,0,-1,'taste','taste'],
 [0,0,0,0,'bite','bite'],[0,0,0,1,'taste','taste'],
 [0,0,-1,0,'lift','lift'],[0,0,1,1,'plate','plate'],
 [0,0,0,-1,'close','close'],[0,0,0,0,'tucked','tucked']
]
const bites=[.045,.105,.19,.26,.33,.41,.51,.57,.62,.68,.75,.83,.92]
const canSide=[
 [0,0,0,0,'cup','tucked'],[0,0,0,0,'carry','cup'],
 [0,0,1,0,'draw','tucked'],[1,0,1,1,'chop','tucked','plant'],
 [1,1,2,2,'push','tucked','plant'],[1,0,1,1,'carry','cup'],
 [0,0,0,0,'cup','tucked']
]
const dipBack=[
 [0,0,0,0,'gate','quiet'],[0,1,1,1,'mid','tucked'],
 [0,1,1,1,'gate','close','plant'],[0,2,1,3,'mid','close','bend'],
 [0,2,1,4,'gate','close','bend'],[0,1,0,2,'mid','tucked'],
 [0,0,0,0,'gate','quiet']
]
const canFront=[
 [0,0,0,0,'close','quiet'],[0,0,0,0,'front','tucked'],
 [0,0,0,0,'gate','curl'],[0,0,1,0,'mid','close','plant'],
 [0,1,1,2,'mid','close','plant'],[0,0,0,1,'gate','tucked'],
 [0,0,0,0,'close','quiet']
]
const rest=[
 [0,0,0,0,'quiet','quiet'],[0,0,0,0,'settle','settle'],[0,0,0,1,'settle','settle']
]
export function frameFor(pose={},time=0){
 if(pose.row)return pose.row
 const {walking=false,step=0,axe=-1,eat,pour,offer,gather,throwing,umbrella,glow,angling}=pose
 const meal=eat==null?-1:indexAt(eat,bites),face=meal>=0?0:pose.face??0
 let n=walking?Math.floor(step*8)&7:0,phase=-1,stance=walking?'step':'rest'
 const side=face===1,back=face===2
 let poseRow
 if(meal>=0){
  poseRow=supper[meal]
  stance='rest'
 }else if(pour!=null){
  const stage=indexAt(pour,[.09,.21,.31,.52,.76,.9])
  const frames=pose.filling?(side?squatSide:back?dipBack:squatDown):(side?canSide:canFront)
  poseRow=frames[stage]
  stance='rest'
 }else if(axe>=0){
  phase=indexAt(axe,cuts)
  const sequence=pose.tool==='spade'?(side?spadeSide:back?spadeBack:spadeFront):(side?sideStrike:back?backStrike:frontStrike)
  poseRow=sequence[phase]
  stance='rest'
 }else if(offer!=null){
  poseRow=treat[indexAt(offer,[.11,.24,.4,.5,.67,.83])]
  stance='rest'
 }else if(gather!=null){
  const at=indexAt(gather,[.1,.26,.44,.56,.7,.87])
  poseRow=(side?squatSide:squatDown)[at]
  stance='rest'
 }else if(angling){
  poseRow=angling.held?[-1,0,-1,-1,'coil','tucked','plant']:[0,0,0,0,'carry','tucked']
 }else if(throwing){
  poseRow=side?[1,0,1,0,'offer','tucked','plant']:[0,0,0,0,'mid','front','plant']
 }else if(walking)poseRow=side?stepSide[n]:stepFront[(n+(back?4:0))%8]
 else{
  const t=time%3.8
  poseRow=rest[t>=2.38&&t<2.93?2:t>=2.15&&t<3.22?1:0]
  if(side&&pose.sitting)poseRow=[0,0,0,poseRow[3],'pluck','swing']
  if(face===0&&pose.sitting)poseRow=[0,0,0,poseRow[3],'lap','lap']
 }
 const carrying=canCarry(pose.item)&&!umbrella&&meal<0&&phase<0&&pour==null&&!angling&&offer==null&&gather==null&&!throwing
 const swing=walking?[0,1,1,0,0,-1,-1,0][n]:0
 const pointing=pose.point!=null&&pose.point<1&&!walking&&!carrying&&!umbrella&&!glow&&meal<0&&phase<0&&!angling&&offer==null&&gather==null&&pour==null&&!throwing
 if(pointing)poseRow=[[0,0,0,0,'cup','tucked'],[0,0,0,0,'draw','tucked'],[1,0,1,-1,'aim','trail'],[1,1,2,0,'aim','trail'],[1,0,2,-1,'offer','quiet'],[0,0,1,0,'cup','quiet']][indexAt(pose.point,[.09,.17,.36,.59,.83])]
 let [tx,ty,hx,hy,right,left,legsPose]=poseRow
 // Short bursts of shivering separated by a pause. Feet stay planted.
 const cold=pose.chill||0
 if(cold>0&&meal<0&&phase<0&&pour==null&&!angling&&offer==null&&gather==null&&!throwing&&!pointing){
  const beat=Math.floor(time*14)%23
  const shake=!pose.reduced&&beat<4+Math.floor(cold*14)&&beat%2===1
  if(!walking){
   tx=hx=shake?(beat%4===1?1:-1):0
   ty=hy=cold>.42?1:0
   if(!back){left=side?'tucked':'huddle';right=side?'hug':'huddle'}
   else{right=left=shake?'tucked':'curl'}
  }else if(shake){tx++;hx++}
 }
 if(pose.wince&&!pose.reduced){tx--;hx--;ty++;hy++}
 const hips=legs(face,legsPose||stance,n)
 const base=side?(phase>=0||pour!=null||angling||offer!=null||gather!=null||glow||umbrella||carrying||pointing?0:-2):5
 const prop=pose.lighting!=null?'carry':meal>=0?null:pour!=null?'can':phase>=0?'tool':angling?'rod':offer!=null||gather!=null||throwing?null:umbrella?'umbrella':carrying?'carry':glow?'light':null
 const umbrellaArm=side?walking&&n%4===1?'cradle':'crook':walking&&n%4===1?'brace':!walking&&time%3.8>2.3&&time%3.8<3?'clasp':'shade'
 const longTool=['axe','pick','shovel','net','hoe','hammer'].includes(pose.item)
 const held=longTool?(side?swing<0?'cup':'grip':swing<0?'quiet':'downGrip')
  :side?(walking&&swing>0?'ahead':walking&&swing<0?'mid':'grip'):(walking&&swing>0?'upGrip':'downGrip')
 const wrist=carrying?held:prop==='umbrella'?umbrellaArm:prop==='light'?(side?'carry':'gate'):right
 const near=arms[wrist],far=arms[left]
 const shoulder=base+tx,level=-13+ty
 const hand=[shoulder+near.grip[0],level+near.grip[1]]
 return {swing,face,side,back,tx,ty,hx,hy,near,far,hips,hand,phase,meal,shoulder,level,prop,lighting:pose.lighting}
}
