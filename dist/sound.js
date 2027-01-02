// Each bank is decoded once. Cues, mouth cels and fades share the Web Audio
// clock, including when the first tap arrives while the clips are loading.
import {cues} from './cue-sheet.js'
import {exposure,beatLength} from './exposure.js'

const variants={axe:4,ore:2,dig:2,grass:3,path:3,snow:3,wade:2,board:3,pluck:2,row:3,bird:3}
// Selected takes from the existing recordings. A layer is [cue, gain,
// trim in seconds, length, delay, playback ratio]. Schedule the grip and
// release on one clock, even on a slow frame. Never use timers across saves.
export const actions={
 bruise:[['fold',.39,.07,.18,0,.86],['drop',.53,.04,.19,.018,.72]],
 blow:[['hammer',.65,.045,.17,0,.8],['axe',.48,.056,.18,.035,1.24]],
 fell:[['fold',.58,.02,.33,0,.72],['drop',.65,.035,.5,.13,.77]],
 loose:[['snap',.52,.02,.12,0,1.23],['swoosh',.48,.03,.26,.035,1.42]],
 pounce:[['wade',.34,.06,.16,0,1.24],['fold',.44,.04,.23,.08,1.29]],
 lash:[['swoosh',.72,.02,.27,0,.84],['splash',.59,.06,.26,.06,1.3]],
 collapse:[['swoosh',.55,.03,.47,0,.74],['drop',.69,.05,.72,.35,.67],['pulse',.54,0,.47,.59,.71]],
 spill:[['fold',.5,.12,.43,0,1.3],['board',.46,0,.2,.23],['ore',.35,.04,.48,.36,1.16],['drop',.41,.04,.36,.53,1.38]],
 ghost:[['thaw',.37,.12,1.32,0,.67],['crystal',.34,0,.35,.16,.58],['bell',.25,.015,.57,.38,.71]],
 rebirth:[['bell',.43,.02,.56],['thaw',.27,.08,.84,.1,1.28]],
 nightWarn:[['creak',.45,.11,.91,0,.57],['pulse',.55,0,.44,.45,.89]],
 slip:[['wade',.45,0,.23],['snap',.42,.05,.28,.15,.88]],
 wings:[['fold',.21,.15,.28,0,1.55],['swoosh',.15,.1,.27,.09,1.45],['bird',.17,.04,.75,.15,1.2]],
 buzz:[['reel',.41,.1,.65,0,1.6],['reel',.37,.09,.83,.32,1.92]],
 shear:[['snap',.4,.051,.18,0,1.38],['fold',.48,.06,.31,.11],['snap',.46,.045,.16,.23,1.18]],
 craftTool:[['hammer',.56,.086,.22],['ore0',.32,0,.31,.105,1.34],['snap',.48,.054,.19,.235]],
 craftBench:[['hammer',.55,.085,.68],['equip',.42,.05,.3,.64]],
 assemble:[['bench',.58,.031,.25],['snap',.48,.05,.19,.16,.9]],
 weave:[['fold',.38,.1,.31,0,1.25],['snap',.39,.05,.18,.2]],
 cutGrass:[['grass2',.28,0,.17],['pluck',.63,.008,.31,.046],['grass0',.32,0,.17,.174,1.2]],
 cutReed:[['pluck',.52,.008,.29],['snap',.56,.053,.19,.081,.8],['fold',.27,.13,.21,.177]],
 takeWood:[['drop',.39,.067,.32,0,1.25],['pickup',.54,.026,.22,.106]],
 takeStone:[['ore',.33,0,.18,0,1.27],['pickup',.57,.022,.22,.102]],
 harvest:[['pluck',.48,0,.34],['pickup',.51,.018,.23,.171]],
 plant:[['soil',.49,.112,.39],['grass1',.24,0,.16,.147]],
 trade:[['pickup',.48,.025,.23],['bell',.24,.048,.32,.16,1.35]],
 recover:[['drop',.35,.068,.34],['pickup',.5,.024,.19,.195]],
 stoke:[['drop',.34,.065,.25],['ignite',.34,.074,.46,.066,1.1]],
 quench:[['splash',.41,.066,.38],['thaw',.49,.105,.53,.11,1.3]],
 fireOut:[['thaw',.5,.09,.51,0,.95]],
 smoke:[['fire',.5,3.2,.59],['snap',.3,.049,.22,.1,.8]],
 roast:[['boil',.54,.074,.62,0,1.38],['pickup',.38,.02,.22,.29]],
 feed:[['pluck',.37,0,.23],['bite',.28,.072,.26,.18,1.4]],
 rest:[['fold',.3,.105,.44,0,.87]],
 openBag:[['open',.27,.094,.24,0,1.46]],
 closeBag:[['fold',.26,.101,.2,0,1.52]],
 shift:[['pickup',.34,.032,.16,0,1.35]],
 select:[['snap',.28,.053,.134,0,1.18]],
 page:[['grass1',.23,0,.134,0,1.46]]
}
const levels={axe:.46,ore:.28,creak:.19,crash:.55,shatter:.47,hammer:.43,bench:.49,pluck:.56,
 grass:.38,snow:.41,path:.27,wade:.31,board:.25,
 grass2:.35,snow0:.56,snow1:.36,path0:.36,board0:.69,drop:.39,pickup:.6,equip:.34,snap:.39,
 open:.23,fold:.28,dig:.3,soil:.28,break:.39,rime:.49,crystal:.48,frost:.52,ice:.57,thaw:.29,bite:.25,soup:.24,
 splash:.36,launch:.4,row:.23,refill:.29,pour:.29,reel:.2,boil:.32,bell:.27,ignite:.29,
 swoosh:.32,thunder:.54,bird:.062,breath:.11,pulse:.48,ouch:.44,relief:.32}
const cooldown={hup:2.5,yum:6,uhOh:3.4,effort:3.2,rime:6,crystal:6,frost:6,ice:6,thaw:8,relief:12,frozen:14,cold:14,
 hammer:.44,ignite:.36,break:.65,reel:.46,boil:.9,breath:7,pulse:.68,oof:8}
const comments={
 water:['quiet','puzzle','wonder'],rabbit:['happy','bright','quiet'],rock:['ponder','puzzle','wonder'],
 stump:['ponder','bright','quiet'],oak:['wonder','puzzle','ponder'],birch:['quiet','wonder','bright'],
 maple:['bright','happy','wonder'],pine:['puzzle','ponder','quiet']
}
const iceCues=['rime','crystal','frost','ice']
const thresholds=[38,30,18,12]
export function frostStage(heat,last=0){
 let level=last
 while(level<4&&heat<thresholds[level])level++
 while(level>0&&heat>=thresholds[level-1]+2)level--
 return level
}
export function makeSound(pref,env=globalThis){
 const Context=env.AudioContext||env.webkitAudioContext
 const clips={},loaded={},cycles={},played={},loops={},nodes=new Set()
 let ctx,bus,epoch=0,serial=0,voice=null,pending=false,lastSay='',count=0
 let prior,world,beat=-1,nextBird=4,nextPain=0,thaw=false
 let focused=true,iceStage=0
 function download(bank){
  return env.fetch(new URL('./sounds/'+bank+'.mp3'+new URL(import.meta.url).search,import.meta.url)).then(r=>{
   if(!r.ok)throw Error('audio bank unavailable')
   return r.arrayBuffer()
  }).catch(()=>null)
 }
 if(Context)for(const bank of new Set(Object.values(cues).map(x=>x[0])))if(bank!=='reaction')clips[bank]=download(bank)
 function unlock(){
  if(!Context)return
  focused=true
  try{
   if(!ctx){
    ctx=new Context()
    bus=ctx.createGain();bus.gain.value=.82;bus.connect(ctx.destination)
    for(const bank of Object.keys(clips))clips[bank]=clips[bank].then(bytes=>bytes||download(bank))
     .then(bytes=>bytes&&ctx.decodeAudioData(bytes))
     .then(buffer=>loaded[bank]=buffer).catch(()=>null)
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{ctx=null}
 }
 function fade(node){
  if(!node||!nodes.has(node))return
  const at=ctx.currentTime,gain=node.gain
  gain.cancelScheduledValues(at);gain.setTargetAtTime(0,at,.009)
  node.src.stop(at+.055);nodes.delete(node)
 }
 function focus(){if(ctx)unlock()}
 function hush(){serial++;pending=false;fade(voice);voice=null}
 function quiet(){
  epoch++;hush();focused=false
  for(const n of nodes)fade(n)
  for(const k in loops)delete loops[k]
 }
 function start(id,volume,rate,loop=false,trim=0,length=Infinity,delay=0){
  const [bank,begin,span,envelope]=cues[id],buffer=loaded[bank]
  if(!buffer||!bus)return
  const offset=begin+trim,duration=Math.min(span-trim,length,buffer.duration-offset)
  if(duration<.055)return
  const src=ctx.createBufferSource(),amp=ctx.createGain(),gain=amp.gain
  const at=ctx.currentTime+delay,stop=at+duration/rate
  src.buffer=buffer;src.playbackRate.value=rate;src.connect(amp);amp.connect(bus)
  const node={src,gain,at,stop,rate,envelope,id}
  gain.setValueAtTime(0,at)
  src.onended=()=>{nodes.delete(node);if(voice===node)voice=null;src.disconnect();amp.disconnect()}
  if(loop){
   src.loop=true;src.loopStart=offset;src.loopEnd=offset+duration;src.start(at,offset)
  }else{
   gain.linearRampToValueAtTime(volume,at+.008)
   gain.setValueAtTime(volume,stop-.041);gain.linearRampToValueAtTime(0,stop-.002)
   src.start(at,offset,duration)
  }
  nodes.add(node)
  return node
 }
 function take(id){
  const n=variants[id]
  return n?id+((cycles[id]=(cycles[id]??-1)+1)%n):id
 }
 function play(id,priority=false){
  if(!ctx||!focused||!pref.sound||env.document?.hidden)return
  // Dialog has its own murmur bank. World actions never play vocal takes.
  if(id==='ouch'||id==='oof')id='bruise'
  if(cues[id]?.[0]==='reaction')return
  if(actions[id]){
   const now=ctx.currentTime,version=epoch
   if(now-(played[id]??-100)<.066)return
   played[id]=now
   const rate=.965+Math.random()*.07
   for(const [cue,volume,trim,length,wait=0,pitch=1] of actions[id]){
    const key=take(cue),bank=cues[key][0]
    const run=()=>{
     if(version!==epoch||!focused||!pref.sound||env.document?.hidden||ctx.currentTime-now>.55)return
     start(key,volume,rate*pitch,false,trim,length,Math.max(0,wait-(ctx.currentTime-now)))
    }
    if(loaded[bank])run()
    else clips[bank]?.then(run)
   }
   return
  }
  const key=take(id)
  if(!cues[key])return
  const [bank,,,mouth]=cues[key],voiced=!!mouth
  if((voiced||id==='breath')&&pref.voice===false)return
  const now=ctx.currentTime
  if(!priority&&now-(played[id]??-100)<(cooldown[id]||.078))return
  if(voiced){
   if(priority||id==='ouch')hush()
   else if(voice||pending||now-(played.voice??-10)<2.1)return
   pending=true;played.voice=now
  }
  played[id]=now
  const version=epoch,utterance=serial
  const run=()=>{
   if(version!==epoch||voiced&&serial!==utterance)return
   if(voiced)pending=false
   if(!loaded[bank]||!focused||!pref.sound||voiced&&pref.voice===false||ctx.currentTime-now>(priority?1.6:.55))return
   const volume=levels[key]??levels[id]??(voiced?.52:.36)
   const rate=1+(Math.random()-.5)*(voiced?.072:.11)
   const node=start(key,volume,rate)
   if(voiced)voice=node
  }
  if(loaded[bank])run()
  else clips[bank]?.then(run)
 }
 function say({t}){
  const list=comments[t]||comments.oak
  let id=list[count++%list.length]
  if(id===lastSay)id=list[count%list.length]
  lastSay=id;play(id,true)
 }
 function expression(speechTime){
  // Keep lip movement in silent mode and in browsers without Web Audio.
  if(!voice?.envelope){
   if(speechTime!=null&&lastSay&&(!pref.sound||!pref.voice||!ctx||!loaded.murmur))
    return {mouth:+cues[lastSay][3][Math.floor(speechTime*16)]||0}
   return {}
  }
  const elapsed=(ctx.currentTime-voice.at)*voice.rate
  return {mouth:+voice.envelope[Math.floor(elapsed*16)]||0}
 }
 function ambience(id,amount){
  if(!loaded[cues[id][0]])return
  if(!loops[id]&&!amount)return
  const node=loops[id]??=start(id,0,1,true)
  if(!node)return
  const level=amount*((voice||pending) ? .36 : 1)
  if(level!==node.level){
   node.level=level;node.gain.setTargetAtTime(level,ctx.currentTime,level<node.gain.value?.11:.32)
  }
  if(!level&&node.gain.value<.0004){fade(node);delete loops[id]}
 }
 function update(sim){
  if(!ctx||!focused||!pref.sound||env.document?.hidden)return
  const {p,time}=sim.data,sky=sim.sky,night=sim.dark(),state=exposure(p)
  if(world!==sim||time<prior?.time){
   world=sim;prior=null;nextPain=time+7;nextBird=time+3;thaw=false;iceStage=0;beat=-1
  }
  ambience('rain',sky.wet?(sky.weather==='storm'?.074:.043):0)
  ambience('fire',sim.fireVolume??(sim.byFire?.17:p.torch>0?.047:0))
  ambience('snowfall',sky.snow?(sky.weather==='heavySnow'?.048:.021):0)
  ambience('crickets',night&&!sky.wet&&!sky.cold?.025:0)
  if(time===prior?.time)return
  if(!sky.wet&&!sky.cold&&!night&&time>nextBird){
   play('bird');nextBird=time+10+Math.random()*13
  }
  // The first facets, branches and icicles are audible before health drops.
  // A two-degree retreat rearms a band. On load skip any crossed bands.
  const stage=frostStage(p.heat,iceStage)
  if(stage>iceStage)play(iceCues[stage-1])
  iceStage=stage
  if(state.freezing&&!prior?.freezing){play('frozen');nextPain=time+9}
  else if(state.chill>0&&!prior?.chill)play('cold')
  if(state.cold>.6)thaw=true
  if(thaw&&state.cold<.47){play('thaw');thaw=false}
  if(state.scorching&&!prior?.scorching)play('oof')
  if(state.danger||state.low>.08){
   const pulse=Math.floor(time/beatLength)
   if(pulse!==beat){play('pulse');beat=pulse}
   if(state.danger&&time>nextPain){
    play(state.freezing&&Math.random()>.46?'frozen':'oof')
    nextPain=time+13+Math.random()*5
   }
  }else{beat=-1;nextPain=time+10}
  prior={...state,time}
 }
 function breath(){if(!voice&&!pending)play('breath')}
 return {unlock,focus,breath,play,say,quiet,hush,expression,update}
}
