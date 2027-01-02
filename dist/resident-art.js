// Field denizens. All offsets are in native scene pixels with the origin between
// the soles. Mirror around that origin so a turn never drags the character.
const ink='#291e32'
const ramp=(keys,colours)=>Object.fromEntries(colours.split(' ').map((c,i)=>[keys[i],'#'+c]))
const fur={k:ink,...ramp('dbaoyW','513038 813f35 ba6445 ee8a3a ffca52 fff8d7')}
function sheet(rows){
 const a=rows.split('/'),width=Math.max(...a.map(r=>r.length))
 return a.map(r=>r.padEnd(width,'.'))
}
function cels(g,x,y,dir,palette){
 return (sprite,dx,dy)=>g.grid(x+(dir>0?dx:1-dx-sprite[0].length),y+dy,sprite,palette,dir<0)
}

// Patrol units run on brass drive wheels. Their caps carry the workshop colours.
const motors={
 pig:['#763234','#b8442a','#f07e35','#ffd879'],
 hare:['#26473f','#387c51','#95c948','#fff583'],
 fin:['#243b5b','#1a7090','#37bbbf','#acf9ec']
}
function carriage(g,x,y,d,w,kind){
 const {box,line,ellipse,dot}=g,C=motors[kind],r=w.shock?'#fff5af':C[2]
 const b=w.dead?Math.round(w.p*6):w.brace+w.recoil
 x+=d*(w.surge-w.recoil*2)
 for(const i of [-5,5]){
  ellipse(x+i,y-3,4,4,ink);ellipse(x+i,y-3,3,3,'#745258')
  const t=w.i*.79
  line(x+i,y-3,x+i+Math.round(2*Math.cos(t)),y-3+Math.round(2*Math.sin(t)),C[3])
  dot(x+i,y-3,'#ffcd59')
 }
 y+=b+(w.moving&&w.i%4===2?-1:0)
 box(x-9,y-11,19,7,ink);box(x-8,y-10,17,4,C[1]);box(x-8,y-10,15,1,r)
 for(const i of [-6,0,6])dot(x+i,y-8,'#ffe9a1')
 if(w.dead&&w.p>.6)return
 box(x-8*d-2,y-18,5,10,ink);box(x-8*d-1,y-17,3,7,'#a26b48');box(x-8*d-2,y-17,5,1,'#ffbf58')
 if(!w.brace)box(x-8*d,y-22+w.twist,2,2,'#f1ddbd')
 y+=w.idle
 ellipse(x,y-15,8,7,ink);ellipse(x,y-15,7,6,C[1]);ellipse(x-1,y-17,6,4,r);box(x-4,y-20,4,1,C[3])
 const z=x+3*d
 box(z-5,y-17,11,6,ink);box(z-4,y-16,9,4,'#30314b')
 for(const i of [-2,2])box(z+i-1,y-15,2,w.blink?1:3,w.wind?'#ff7748':'#85ffec')
 if(kind==='hare'){
  line(x,y-21,x+1,y-26,ink);ellipse(x-2,y-25,3,1,C[2]);ellipse(x+3,y-27,2,1,C[3])
 }else if(kind==='fin'){
  line(x-3*d,y-21,x-3*d,y-27,C[3]);box(x-3*d,y-28,6,3,'#ff7040')
 }else{box(x-7,y-20,14,2,'#ffb44a');box(x-1,y-23,4,5,C[3])}
 const tx=x+d*(9+w.reach*6),ty=y-9+w.arc
 line(x+4*d,y-8,tx,ty,ink,3);line(x+4*d,y-9,tx,ty-1,'#d78e44')
 ellipse(tx,ty,3,3,ink);ellipse(tx,ty,2,2,C[2]);dot(tx-1,ty-1,C[3])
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
const doe={k:ink,...ramp('dbmhtcw','5f3037 943d31 c56639 e9964a fcc783 fff3bf fffbe4')}
const mantle=sheet('...kkkkkkkkkkkkk../.kkttttttthhhhhhk./kthhchhhchhhchhhhk/khchhhchhhchhhmmmk/kmmhmmmmmmmmmbbbbk/.kmbbhhhhhhtttcck./..kbttttcccccckk../...kkkkkkkkkkk....')
const face=sheet('.kk.....kk.../.khk...khk.../..ktttttk..../..khhhhttkk../..kthkthhhhk./..kchkhttccck/..kctttckkkk./...kccccck.../....kkkkk....')
function deer(g,x,y,d,w,a){
 const {line,ellipse,box}=g,p=w.shock?glaze(doe):doe
 const lift=a.asleep||w.dead?5:w.brace*2+w.recoil-(w.moving&&w.i%4===2?2:0)
 x+=d*(w.surge-w.recoil)
 const h=y-12+lift,cel=cels(g,x,h,d,p)
 for(let i=0;i<4;i++){
  const u=(w.i+[0,4,4,0][i])%8,j=x+d*[-7,-5,5,7][i],step=w.moving?Math.sin(u*.785)*4:0
  const dx=j+Math.round(step),dy=y-(u<4&&w.moving?3:0),knee=j+Math.round(step*.6)+d*(i<2?-2:1)
  if(lift===5){line(j,h+2,j+4*d,y-1,p.d,2);continue}
  line(j,h,j+(knee-j),h+6,ink,3);line(knee,h+6,dx,dy,ink,2)
  line(j,h,knee,h+6,i%2?p.h:p.b,2);line(knee,h+6,dx,dy-2,p.t)
  box(dx-1,dy-1,3,2,ink)
 }
 ellipse(x-d*9,h-w.twist,3,2,p.k);ellipse(x-d*9,h-w.twist,2,1,p.c)
 cel(mantle,-9,-4)
 const bx=x+d*(8+w.reach*4),by=h+(a.asleep||w.dead?1:w.wind?-4:w.reach?0:-8)+w.idle
 line(x+5*d,h,bx,by,p.k,8);line(x+5*d,h,bx,by,p.h,6);line(x+7*d,h+1,bx+2*d,by,p.c,2)
 for(const i of [-1,1]){
  const ax=bx+d*(i===1?4:0),n=d*i,tip=by-12+(i===1?1:0)
  line(ax,by-3,ax+3*n,tip+4,p.d,3);line(ax+3*n,tip+4,ax+4*n,tip,p.d,2)
  line(ax,by-3,ax+3*n,tip+4,p.t,2);line(ax+3*n,tip+4,ax+4*n,tip,p.c)
  line(ax+3*n,tip+4,ax+6*n,tip+2,p.t,2);line(ax+3*n,tip+4,ax+n,tip+1,p.c)
 }
 cels(g,bx,by,d,p)(face,-3,-6)
 if(a.asleep||w.blink)box(bx+2*d,by-2,1,1,p.h)
}
const plumage={k:ink,...ramp('scwtay','597294 9ac7d3 fffae1 349eab e88435 ffe381')}
const gullBody=sheet('...........kkk.../..........kwwwk../...kk....kwwkwkkk/kkkcckkkkkwwwyaak/.ktssccwwwwwwkk../..ktswwwwwwwck.../...kkcccccckk..../.....kkkkkk......')
function gull(g,x,y,d,w){
 const p=w.shock?glaze(plumage):plumage
 for(const i of [-2,2])g.line(x+i,y-4,x+i+d,y,p.a)
 const v=w.moving?-Math.round(Math.sin(w.i*.39)*5):w.idle
 y+=v-w.recoil
 cels(g,x,y,d,p)(gullBody,-8,-10)
 const h=w.moving?[1,-3,-6,-8,-6,-3,0,2][w.i]:0
 g.line(x+1*d,y-5,x-6*d,y-6+h,ink,5);g.line(x+d,y-6,x-6*d,y-6+h,p.c,3)
 g.line(x-2*d,y-7,x-8*d,y-7+h,p.w);g.box(x-9*d,y-7+h,2,2,p.s)
}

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
 switch(a.kind){
 case 'pig':case 'hare':case 'fin':carriage(g,x,y,sign,w,a.kind);break
 case 'webSpider':spider(g,x,y,sign,w);break
 case 'bat':bat(g,x,y,sign,w);break
 case 'arm':crab(g,x,y,sign,w,state);break
 case 'yak':deer(g,x,y,sign,w,a);break
 case 'mole':mole(g,x,y,sign,w);break
 case 'turkey':gull(g,x,y,sign,w);break
 }
 if(fallback){
  const h=y-(a.kind==='bat'?37:36)
  box(x-1,h,3,6,ink);box(x,h,1,5,fur.y);box(x-1,h+7,3,2,'#ff7756')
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
// Pressure crab braces on the rim, then alternates its two hydraulic claws.
function crab(g,x,y,d,w,state){
 const {ellipse,line,box,dot}=g
 const hot=w.shock?'#fff5c5':'#ff8650',brass='#ffc861',red='#b63437'
 const h=y-7+w.brace*2+w.idle+w.recoil
 ellipse(x,y,14,4,'#37283c')
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const j=x+s*(10+i*2),v=h-1+i*2
   line(x+s*5,h,j,v,ink,4);line(j,v,j+s*2,y-3+i*2,ink,3)
   line(x+s*5,h,j,v,hot,2);line(j,v,j+s*2,y-4+i*2,red)
  }
 }
 if(w.dead&&w.p>.5)return
 ellipse(x,h-2,11,8,ink);ellipse(x,h-3,10,7,red);ellipse(x-1,h-5,8,5,hot)
 for(let i=-5;i<7;i+=4)line(x+i,h-8,x+i-1,h-6,brass,2)
 box(x-5,h+1,11,2,brass);box(x-3,h+2,6,1,ink)
 for(const s of [-1,1]){
  const j=x+s*5
  box(j-1,h-9,3,7,ink);box(j-1,h-9,2,4,'#93f9dc');dot(j-1,h-9,'#fffde1')
  const u=s===(state.repeat?-d:d)?w.thrust:w.thrust*.32
  const tx=Math.round(x+s*13+u*((state.dx||d*23)-s*10)),ty=Math.round(h-6-w.brace*5+u*((state.dy||0)+9))
  line(x+s*6,h,tx,ty,ink,5);line(x+s*6,h,tx,ty,red,3)
  ellipse(tx,ty,5,5,ink);ellipse(tx,ty,4,4,red);ellipse(tx-1,ty-1,3,2,hot)
  for(const side of [-1,1]){
   const tip=tx+side*(w.wind?5:w.reach?1:3)
   line(tx+side*3,ty-2,tip,ty-8,ink,3);line(tx+side*3,ty-2,tip,ty-8,hot,2)
   box(tip-1,ty-8,2,2,brass)
  }
 }
}
