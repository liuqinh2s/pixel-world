// Light from the upper left. All anchors are ground-relative, in native pixels.
// The world sprite renderer supplies the final one-pixel outer stroke.
import {cellar} from './beacon-art.js'
import {dark as ink, bark as B, tan as T, slate as S} from './pixels.js'

const roof=['#5f2836','#8e2d28','#b63f27','#d75827','#ed7835','#ffb653']
const leaf=['#28493b','#456435','#668931','#8ead35','#bdcf49','#ebe275']
const marsh=['#242d42','#244651','#286467','#398683','#5caca0','#92cba2']
const iron=['#302d40','#424358','#54617a','#718ca2','#abc3c6','#e2f1e3']
const brass=['#613332','#a1552b','#d78129','#f3b135','#ffda60','#fff3b1']
const glow=['#f68829','#ffbe37','#ffdf6e','#fff5be']

function clump({box,line,dot},x,y,c=leaf){
 line(x-3,y-3,x,y,c[0],2);line(x+4,y-4,x+1,y,c[0],2)
 line(x-3,y-3,x,y,c[3]);line(x+4,y-4,x+1,y,c[2])
 box(x,y-5,2,5,c[1]);box(x,y-6,1,5,c[4]);dot(x+1,y-6,c[3])
 box(x-2,y-1,3,2,c[2]);box(x+1,y,3,1,c[1])
}

function works(d,t){
 const {line,box,poly,ellipse,dot}=d
 const mill=t==='pigHouse',port=t==='fishHouse',C=mill?roof:port?iron:marsh
 // Deck, staggered boards, corner bindings, front pipe coupling.
 for(const x of [-15,13]){box(x,-8,5,12,B[0]);box(x+1,-7,2,10,B[3]);box(x,-1,5,2,C[2])}
 poly([-20,-9,9,-14,20,-9,20,-1,-11,4,-20,0],B[1],ink)
 for(let i=0;i<5;i++){
  const y=-10+i*2
  line(-19,y,9,y-4,B[4],2);line(9,y-4,19,y+1,B[3],2)
 }
 line(-11,1,19,-4,T[2],2)
 if(mill){
  poly([-14,-7,-9,-34,7,-34,12,-10,1,-5],B[1],ink)
  poly([-13,-8,-8,-33,1,-34,2,-6],T[3])
  for(let j=0;j<4;j++){const v=-27+j*6;line(-9-j,v,1,v+2,B[2]);line(2,v+2,8+j,v,B[0])}
  poly([-14,-30,-5,-42,4,-42,14,-33,2,-29],roof[1],ink)
  poly([-14,-31,-5,-42,1,-31],roof[3]);line(-13,-32,-5,-42,roof[5],2)
  box(-4,-46,3,5,B[0]);box(-2,-46,9,3,roof[4]);box(2,-45,6,1,brass[4])
  for(let i=0;i<4;i++){
   const spin=(a,b)=>[[-1+a,-27+b],[-1-b,-27+a],[-1-a,-27-b],[-1+b,-27-a]][i]
   line(...spin(0,0),...spin(16,8),ink,2)
   poly([...spin(6,3),...spin(16,8),...spin(13,13),...spin(5,6)],T[5],B[1])
   line(...spin(7,5),...spin(14,9),brass[3]);line(...spin(11,6),...spin(9,10),B[2])
  }
  ellipse(-1,-27,4,4,ink);ellipse(-1,-27,3,3,brass[2]);ellipse(-2,-28,1,1,brass[4])
  for(const [x,y] of [[6,-6],[13,-7],[9,-11]]){
   box(x,y-3,7,6,B[1]);ellipse(x,y,4,4,B[0]);ellipse(x,y,3,3,T[4]);ellipse(x,y,1,1,B[2])
  }
 }else if(port){
  for(const x of [-16,15]){box(x,-29,3,28,B[1]);box(x,-27,1,24,T[2]);box(x-1,-23,5,2,brass[4])}
  for(let i=0;i<7;i++){
   const x=i*5-17,c=i%2?'#f9e4af':'#30aaa2'
   poly([x,-29,x+5,-29,x+2,-19,x-3,-19],c,marsh[1])
   box(x-3,-19,5,2,c)
  }
  box(-11,-39,3,11,iron[1]);poly([-8,-39,4,-35,-8,-32],roof[4])
  line(-13,-14,11,-37,ink,4);line(-13,-15,11,-38,brass[3],2)
  ellipse(11,-38,3,3,iron[1]);dot(11,-39,brass[4])
  line(13,-37,13,-24,ink);box(11,-25,5,4,brass[2])
  ellipse(0,-8,10,5,marsh[1]);ellipse(0,-9,9,3,marsh[4])
  for(const i of [-7,0,4]){line(i,-9,i+3,-13,iron[4],2);dot(i+1,-10,ink)}
  ellipse(-14,-12,6,6,roof[3]);ellipse(-14,-12,3,3,B[1])
  box(-15,-18,3,3,T[5]);box(-15,-8,3,3,T[5])
 }else{
  poly([-17,-8,-17,-23,-7,-34,7,-35,17,-25,17,-10,0,-5],marsh[1],ink)
  for(let j=0;j<4;j++){
   const x=-16+8*j
   poly([x,-22,x+7,-23,x+7,-9,x,-8],j<2?marsh[4]:marsh[3],marsh[1])
   line(x+1,-19,x+5,-22,marsh[5],2)
   line(x+3,-8,x+3,-14,leaf[0],2)
   ellipse(x+1,-14,2,2,leaf[3]);ellipse(x+5,-16,2,2,leaf[4])
   dot(x+2,-13,leaf[5]);ellipse(x+3,-12,1,2,roof[4])
  }
  for(let j=0;j<3;j++){
   const x=-18+6*j
   poly([x,-22,x+10,-35,x+16,-35,x+6,-22],j===0?marsh[4]:'#89e1cf',marsh[1])
   line(x+4,-25,x+9,-32,'#deffde')
  }
  poly([0,-22,10,-35,19,-24],marsh[3],marsh[1])
  line(0,-22,10,-35,T[5],2);line(-18,-22,0,-22,T[4],2);line(0,-22,18,-24,T[3],2)
  box(-9,-36,21,3,marsh[1]);box(-9,-36,20,1,T[5])
  line(1,-34,1,-40,leaf[0],2);ellipse(-2,-40,4,2,leaf[3]);ellipse(4,-42,3,2,leaf[4])
  box(-17,-8,32,3,B[2]);box(-16,-8,30,1,T[4]);clump(d,11,-5)
 }
 ellipse(-6,-3,4,4,ink);ellipse(-6,-3,3,3,brass[3]);ellipse(-6,-3,2,2,marsh[2]);dot(-7,-4,'#96ffe5')
}
export function settlement(d,t,v=0){
 switch(t){
 case 'pigHouse':case 'hareHouse':case 'fishHouse':works(d,t);break
 case 'burrow':case 'moleHole':case 'web':case 'mudVent':warren(d,t);break
 case 'chest':coffer(d);break
 case 'cellar':cellar(d,0,0,true);break
 case 'vault':strongbox(d);break
 case 'rack':strawPost(d);break
 case 'bench':research(d);break
 case 'lab':retort(d);break
 case 'altar':observatory(d);break
 default:return false
 }
 return true
}

function warren(d,t){
 const {box,line,dot,ellipse,grid,poly}=d
 if(t==='burrow'){
  // The grassy cap lifts a turf flap; steps of packed earth lead into the shadows.
  grid(-12,-11,[
   '...................u....',
   '......u..........u.r....',
   '....u.u.rru...uu.r.r.r..',
   '....r.rauurrrarrrajrj...',
   '.r..jrrraaaaaurrjjjaa...',
   '..rraauuuurrrrjjjaajrr..',
   '..jruurrjjbbbbaaajjrjj..',
   '...jjrjbbkkkkkbbaajjj...',
   '..ujjbbkkkkkkkkkbajrru..',
   '...jrbkkkddkkkkkkbjrj...',
   '.rujbkkdddddkkkkkbjjjj..',
   '..jjbkbbdddddkkkbbbrj.r.',
   '..rbaabbbdddbbbbaaabjj..',
   '...aaobbbaaaaabooabb....',
   '.....bbaoooooaabb..aa...',
   '....a..aabaaabb....b....',
   '........b.aa............'
  ],{u:leaf[4],r:leaf[2],j:leaf[1],a:B[3],b:B[2],o:T[4],k:'#231e2b',d:'#432c35'})
 }else if(t==='moleHole'){
  // Shattered gravel, clay and a narrow shaft.
  grid(-11,-10,[
   '.........ss.s........',
   '.......oswssssbo.....',
   '.....obaabxxbaaa.....',
   '....bbaakkkaaoobo....',
   '....oakkkkkkkkabaa...',
   '...abkkkkkkkkkaaabo..',
   '..xbaakkkkkkbabbboxs.',
   '.xwsbaoabbbaaooabasw.',
   'bssxbbaaaoaaabbboasx.',
   'bbooababbaoabbbaaasb.',
   '.ababbaaabbbbbaabbab.',
   '.bbbaaabbbaaoabbbaab.',
   '...boabbbaabbboobb...',
   '...b..abbaabaa...os..',
   '.........ba..........'
  ],{o:T[4],a:B[3],b:B[2],s:S[3],w:S[5],x:S[2],k:ink})
 }else if(t==='mudVent'){
  poly([-13,-1,-7,-4,-4,-4,1,-6,9,-5,12,-2,10,2,3,5,-8,3],'#50324a')
  ellipse(-1,-1,10,4,'#81506a');ellipse(-1,0,9,3,'#b66b79');ellipse(0,-1,7,3,'#573053')
  ellipse(0,0,5,2,'#281f39')
  for(const [x,y,r] of [[-7,-3,3],[6,-4,2],[7,1,2],[-5,2,1]]){
   ellipse(x,y,r,r,'#704054');ellipse(x,y-1,r-1,r-1,'#c67a80');dot(x-1,y-2,'#f6b899')
  }
  box(-3,3,4,1,'#d88087');box(-12,-1,3,1,'#ab6675');dot(-1,-5,T[5])
  clump(d,11,-1,marsh)
 }else{
  // Twisted snag, iridescent egg sac and a funnel of snow-blue silk.
  const silk=['#493f5e','#666181','#8e8caa','#c5c8d6','#f2eff3']
  poly([-16,1,-13,-8,-14,-14,-10,-10,-7,-25,-4,-19,1,-25,-3,-13,-4,-2],B[1])
  line(-14,-2,-7,-17,B[2],2);line(-10,-7,-7,-20,B[3]);line(-6,-14,-3,-19,B[2])
  poly([7,0,10,-15,15,-22,13,-10,17,-13,13,3],B[1])
  line(10,-4,13,-16,B[3]);line(13,-2,13,-8,B[2])
  for(const [x,y,w,h] of [[9,-8,5,7],[-6,-10,6,10],[0,-7,8,9]]){
   ellipse(x,y,w,h,silk[1]);ellipse(x-1,y-2,w-1,h-2,silk[2])
   line(x-w,y,x,y-h+1,silk[3],2)
   line(x-w+2,y-3,x+2,y+1,silk[3])
  }
  for(const [x,y] of [[-13,-13],[-7,-22],[0,-23],[14,-20],[16,-11],[-16,1],[14,1]]){
   const i=Math.round(x*.54),j=Math.round((y-3)*.5)+2
   line(x,y,i,j,silk[3]);line(i,j,0,-3,silk[2])
  }
  line(-7,-20,2,-15,silk[4]);line(2,-15,7,-15,silk[3]);line(7,-15,13,-19,silk[3])
  ellipse(-1,-3,11,6,silk[0]);ellipse(-2,-4,9,6,silk[2]);ellipse(-2,-4,7,5,silk[3]);ellipse(-1,-3,6,5,silk[0]);ellipse(-1,-2,5,4,ink)
  for(const [x,y] of [[-4,-4],[-1,-4],[-5,-2],[0,-2]])dot(x,y,'#f15149')
  for(const [x,y] of [[7,-8],[10,-10],[11,-6]]){
   ellipse(x,y,2,2,silk[1]);ellipse(x,y-1,1,1,silk[3]);dot(x,y-2,silk[4])
  }
  line(-12,0,-8,-4,silk[3]);line(-9,2,-5,-1,silk[3]);line(7,-4,12,3,silk[2])
  line(-8,-16,-6,-11,silk[4]);line(-6,-11,2,-14,silk[3]);line(2,-14,9,-13,silk[3])
  box(-5,2,10,1,silk[3]);box(-7,3,8,1,silk[1]);box(-5,-9,4,1,silk[4])
 }
}

// Flat spokes and square teeth keep the mechanism legible at low zoom.
function wheel({box,dot,ellipse,line},x,y,r){
 const small=r<6,n=small?2:3
 ellipse(x,y+1,r,r,brass[0])
 for(let j=0;j<8;j++){
  const i=x+Math.round(Math.cos(j*Math.PI/4)*r)-1,k=y+Math.round(Math.sin(j*Math.PI/4)*r)-1
  box(i,k,n,n+1,brass[1]);box(i,k,n,n,brass[3]);box(i,k,n,1,brass[4])
 }
 ellipse(x,y,r-1,r-1,brass[3]);ellipse(x,y,r-2,r-2,brass[4]);ellipse(x,y,r-3,r-3,B[1])
 if(!small){
  line(x-r+2,y,x+r-2,y,brass[2],2);line(x,y-r+2,x,y+r-2,brass[2],2)
  box(x-r+2,y,r*2-3,1,brass[3]);box(x,y-r+2,1,r*2-3,brass[3])
  ellipse(x,y,2,2,brass[1]);ellipse(x,y,1,1,iron[3]);dot(x-1,y-1,T[6])
 }else dot(x,y,iron[4])
}

function research(d){
 const {box,poly,line,dot}=d
 // Trestle and mortises, pegboard, a pair of meshing gears.
 for(const x of [-11,9]){
  box(x,-16,5,17,B[1]);box(x+1,-12,3,13,B[2]);box(x+1,-8,1,9,B[3])
 }
 box(-11,-11,23,8,B[1]);box(-9,-9,19,4,B[3]);box(-9,-8,19,3,B[2])
 for(const x of [-8,2]){box(x,-8,7,3,B[3]);box(x+2,-8,3,2,brass[2]);box(x+2,-8,2,1,brass[4])}
 for(const x of [-14,6]){
  box(x,-13,5,17,B[1]);box(x+1,-11,3,14,B[3]);box(x+1,-8,1,11,B[4])
  box(x,-1,5,4,iron[1]);box(x,-1,3,2,iron[3]);dot(x,-1,iron[5])
 }
 poly([-16,-13,-11,-19,15,-19,15,-15,10,-9,-16,-9],B[1])
 poly([-16,-13,-11,-19,15,-19,10,-13],B[4])
 for(let y=0;y<3;y++){box(-15+y*2,-14-y*2,20,1,T[4]);box(-14+y*2,-14-y*2,6,1,T[5])}
 box(-16,-12,27,2,B[3]);box(-15,-13,24,1,T[4])
 box(-9,-29,15,11,B[1]);box(-8,-28,13,9,B[2])
 box(-7,-28,1,9,B[3]);box(1,-28,1,9,B[3])
 // Splayed tool handles and a little steel vise.
 line(6,-19,1,-28,B[1],2);line(6,-19,1,-28,B[5])
 line(8,-21,12,-30,B[1],2);line(8,-21,12,-30,T[4])
 line(10,-30,14,-28,iron[1],3);line(10,-30,14,-28,iron[4])
 box(4,-23,9,7,B[1]);box(5,-22,7,5,B[3]);box(5,-22,7,1,T[4])
 box(8,-19,2,1,T[5])
 wheel(d,-7,-27,7);wheel(d,3,-22,4)
 // Open blue drafting scroll.
 poly([-4,-12,-1,-17,9,-17,6,-12,6,-6,-4,-6],marsh[1],ink)
 poly([-3,-12,-1,-16,8,-16,5,-12,5,-7,-3,-7],marsh[3])
 box(-2,-14,7,1,marsh[5]);box(-2,-12,2,5,marsh[4])
 box(-4,-7,11,2,T[3]);box(-4,-7,9,1,T[6])
 box(0,-12,4,3,marsh[5]);box(1,-11,2,2,marsh[2]);dot(0,-9,marsh[5])
 box(-14,-15,7,3,iron[1]);box(-14,-15,7,1,iron[4]);box(-12,-14,3,4,iron[2]);dot(-11,-12,T[6])
}

function retort(d){
 const {box,line,dot,ellipse,poly}=d
 const copper=['#602738','#933e2e','#c35b28','#e48230','#ffb34d','#ffea90']
 const glass=['#173652','#20516a','#287f91','#43bfb6','#8bf4dc','#efffe5']
 // Vent stack and serpentine copper pipe.
 box(-11,-36,7,23,iron[0]);box(-10,-36,5,23,iron[2]);box(-9,-36,2,23,iron[3])
 for(const y of [-38,-35,-28]){
  box(-12,y,9,3,iron[0]);box(-12,y,8,2,copper[2]);box(-11,y,4,1,copper[4])
 }
 ellipse(-8,-38,4,1,iron[1]);box(-10,-38,5,1,ink)
 for(const [x,y,u,v] of [[-2,-29,2,-35],[2,-35,9,-35],[9,-35,12,-32],[12,-32,12,-27]]){
  line(x-1,y-1,u-1,v-1,copper[0],4);line(x,y,u,v,copper[2],2);line(x,y,u,v,copper[4])
 }
 for(const x of [-13,4]){
  box(x,-8,7,11,iron[0]);box(x+1,-7,4,9,iron[2]);box(x+1,-1,2,3,iron[3])
 }
 // Riveted boiler and little sapphire pressure dial.
 ellipse(-1,-10,14,10,copper[0]);box(-15,-18,29,11,copper[0]);ellipse(-1,-18,14,9,iron[0])
 ellipse(-2,-19,13,8,copper[2]);ellipse(-5,-20,9,6,copper[3])
 line(-11,-23,-5,-26,copper[4],2);line(-9,-24,-6,-25,copper[5])
 box(-14,-18,25,11,copper[1]);box(-13,-17,19,13,copper[2]);box(-12,-18,9,13,copper[3])
 box(-11,-18,3,12,copper[4])
 for(const y of [-18,-5]){
  box(-15,y,29,4,iron[0]);box(-14,y+1,27,2,iron[2]);box(-13,y+1,21,1,iron[3])
  for(let x=-12;x<13;x+=6)dot(x,y+1,brass[4])
 }
 ellipse(-1,-28,6,6,iron[0]);ellipse(-1,-28,5,5,brass[2]);ellipse(-1,-28,4,4,brass[5])
 box(-4,-30,1,2,iron[2]);dot(-1,-31,iron[2]);box(1,-31,2,2,roof[2])
 line(-1,-27,1,-30,roof[2]);box(-2,-28,2,2,iron[1])
 // Furnace mouth with a cast grate in front of the coals.
 ellipse(-2,-10,8,6,iron[0]);ellipse(-2,-11,7,5,iron[2]);ellipse(-2,-10,6,5,ink)
 ellipse(-2,-9,5,3,roof[2]);poly([-7,-8,-4,-12,-4,-9,-1,-14,0,-10,2,-11,3,-7,-7,-6],roof[4])
 ellipse(-2,-8,4,1,glow[2]);box(-4,-9,2,2,glow[3]);dot(0,-9,glow[3])
 for(const x of [-6,-3,0,3])box(x,-12,1,7,iron[0])
 box(-9,-6,15,2,iron[0]);box(-8,-6,12,1,iron[2])
 // Condensing flask, cradled on the cooler side.
 box(10,-30,6,8,iron[0]);box(11,-29,4,7,glass[2]);box(11,-28,1,5,glass[4])
 box(9,-31,8,3,copper[0]);box(9,-31,7,2,copper[3]);box(10,-31,3,1,copper[5])
 ellipse(13,-18,6,7,glass[0]);ellipse(13,-18,5,6,glass[2]);ellipse(13,-17,4,4,glass[3])
 ellipse(12,-18,4,2,glass[4]);line(9,-20,11,-22,glass[5]);dot(10,-19,glass[5])
 dot(14,-17,glass[5]);dot(15,-15,glass[4])
 box(8,-13,11,3,iron[0]);box(8,-13,10,2,copper[2]);box(9,-13,5,1,copper[4])
}

function observatory(d){
 const {box,line,dot,ellipse,grid,poly}=d
 const blue=['#27355f','#335c98','#328bd0','#3fc9ef','#92eeff','#efffff']
 // Two broken standing stones brace the star table.
 for(const s of [-1,1]){
  const x=s*13
  poly([x-3,-8,x-3,-20,x,-26,x+3,-21,x+3,-7],iron[1],ink)
  poly([x-3,-19,x,-26,x,-9,x-3,-9],iron[3])
  line(x-2,-19,x-2,-11,iron[4])
  box(x-2,-17,5,3,brass[1]);box(x-2,-17,4,1,brass[4])
  box(x,-21,1,3,blue[4]);box(x-1,-20,3,1,blue[3])
 }
 ellipse(0,0,15,5,iron[0]);box(-15,-4,31,5,iron[1]);ellipse(0,-4,15,5,iron[3])
 ellipse(0,-5,13,4,iron[4]);ellipse(0,-5,10,3,iron[1])
 for(const i of [-10,0,9])line(i,0,i+1,3,iron[0])
 box(-9,-12,19,8,iron[1]);box(-7,-10,11,7,iron[2]);box(-7,-10,2,7,iron[3])
 for(const x of [-10,7]){box(x,-12,4,8,iron[0]);box(x,-12,3,8,brass[1]);box(x,-11,1,7,brass[4])}
 grid(-4,-11,['...aaa...','...aca...','..acwca..','.acwwwca.','..acwca..','...aca...','...aaa...'],{a:brass[2],c:blue[3],w:blue[5]})
 ellipse(0,-12,13,4,iron[0]);ellipse(0,-13,13,4,brass[2]);ellipse(-1,-14,12,4,brass[4])
 ellipse(0,-14,10,3,blue[0]);ellipse(0,-14,7,2,blue[2]);ellipse(0,-14,5,1,blue[4])
 // Tall split crystal, faceted into just three families of hues.
 poly([-8,-31,0,-43,8,-31,6,-25,0,-17,-7,-26],blue[0],iron[0])
 poly([-7,-31,0,-42,-3,-29,0,-19,-6,-27],blue[2])
 poly([-7,-31,0,-42,-3,-29],blue[4])
 poly([0,-42,7,-31,3,-29,-3,-30],blue[3])
 poly([3,-30,7,-31,5,-26,0,-19],blue[2])
 poly([-3,-30,3,-30,0,-18],blue[1])
 line(-6,-32,0,-42,blue[5]);line(-3,-30,0,-19,blue[3])
 dot(2,-33,blue[5]);box(-4,-36,1,6,blue[5]);box(-6,-33,5,1,blue[5])
 for(const [x,y] of [[10,-33],[-12,-38],[-9,-25],[9,-40]]){
  box(x-1,y,3,1,blue[4]);box(x,y-1,1,3,blue[5])
 }
}

function coffer(d){
 const {box,line,dot,poly}=d
 // Curved lid over a dovetailed oak box. Cool dark end grain sets off warm brass.
 poly([-12,-11,-10,-16,-7,-18,10,-18,12,-15,12,-2,8,2,-12,2],B[1])
 for(let i=0;i<3;i++){
  box(-11,-7+i*3,19,2,B[3]);box(-11,-7+i*3,13,1,i===0?B[3]:B[4])
  line(8,-7+i*3,11,-10+i*3,B[2],2)
 }
 box(-11,-13,19,4,B[3]);box(-10,-15,19,3,B[4]);box(-8,-17,18,2,B[3]);box(-9,-16,17,2,B[5])
 box(-11,-10,18,1,B[4]);box(-6,-14,6,1,T[5])
 poly([7,-10,8,-15,10,-17,11,-16,12,-12,8,-9],B[2])
 line(10,-15,10,-12,B[3])
 for(const x of [-11,5]){
  line(x,-13,x+3,-17,B[1],3);line(x,-13,x+3,-17,brass[3],2)
  line(x,-13,x+2,-16,brass[4]);dot(x+1,-15,brass[5])
  box(x,-12,3,3,brass[1]);box(x,-12,2,3,brass[3]);dot(x,-12,brass[5])
  box(x,-7,3,8,brass[1]);box(x,-7,2,7,brass[2]);box(x,-4,1,4,brass[4])
  box(x,-1,3,2,brass[3]);dot(x+1,-1,brass[5]);dot(x+1,-5,B[1])
 }
 box(-5,-11,7,7,B[0]);box(-4,-10,5,5,brass[2]);box(-4,-10,5,3,brass[4])
 box(-4,-10,3,1,brass[5]);box(-2,-8,1,2,B[1]);dot(-2,-9,B[0])
}

function strongbox(d){
 const {box,ellipse,poly,line,dot}=d
 poly([-14,-18,-8,-23,14,-23,14,-2,9,3,-14,3],iron[0])
 box(-13,-17,22,19,marsh[1]);poly([-13,-18,-8,-22,13,-22,8,-18],iron[3])
 for(let j=0;j<3;j++){
  box(-9+j,-19-j,15,1,marsh[4]);line(9+j,-15-j,9+j,-1-j,iron[2])
 }
 box(-11,-15,18,4,marsh[2]);box(-11,-7,18,6,marsh[2])
 box(-11,-14,16,1,marsh[3]);box(-11,-2,18,1,marsh[3])
 for(const x of [-13,5]){
  line(x,-18,x+5,-22,iron[2],3);line(x,-18,x+5,-22,iron[4],2)
  box(x,-18,4,20,iron[1]);box(x,-18,3,20,iron[2]);box(x,-18,1,19,iron[3])
  box(x,-18,3,2,iron[4]);box(x,-18,1,2,iron[5]);box(x,-2,3,3,iron[3])
  for(const y of [-15,-5])dot(x+1,y,iron[4])
 }
 box(-13,-18,21,1,iron[4]);box(-12,-18,5,1,iron[5])
 box(-13,-11,22,3,iron[0]);box(-13,-11,22,1,iron[3]);line(9,-11,13,-15,iron[2])
 line(10,-9,13,-12,ink,2);line(10,-9,13,-12,brass[3]);box(10,-8,1,2,brass[2])
 ellipse(-2,-9,6,6,iron[0]);ellipse(-2,-9,5,5,brass[2]);ellipse(-2,-10,4,4,brass[4])
 ellipse(-2,-9,4,4,iron[0]);ellipse(-2,-9,3,3,iron[2])
 for(const x of [-4,0])line(-2,-9,x,-11,brass[3])
 line(-2,-9,-2,-6,brass[3]);box(-3,-10,3,3,brass[1]);box(-3,-10,2,2,brass[4]);dot(-3,-10,brass[5])
 for(const x of [-13,5]){box(x,1,4,2,iron[0]);box(x,1,3,1,iron[3])}
}
function strawPost(d){
 const {box,line,ellipse,poly,dot}=d
 // Splayed feet and a through-tenon crossbar hold a tied straw practice target.
 for(const x of [-9,7]){
  line(-1,-6,x,1,B[1],3);line(-1,-6,x,1,B[4]);line(-1,-5,x,2,B[2])
  box(x,0,3,2,T[3])
 }
 box(-2,-30,5,32,B[1]);box(-1,-30,3,32,B[3]);box(-1,-29,1,31,B[4])
 box(-2,-1,5,2,T[3]);box(-2,0,3,1,T[4]);box(-14,-20,29,4,B[1]);box(-14,-19,28,1,B[4])
 for(const x of [-13,9]){
  box(x,-21,5,6,T[2]);box(x,-21,5,1,T[5])
  for(let i=0;i<5;i+=2)line(x+i,-20,x+i-1,-16,T[4])
  dot(x,-16,T[5])
 }
 // Sheaf hangs out below the knot, tails going their separate ways.
 poly([-5,-12,4,-12,6,-4,1,-6,-1,-4,-3,-6,-6,-5],T[2])
 for(const x of [-4,-2,0,2,4])line(x,-11,x+Math.sign(x),-5-(x+4)%3,T[4])
 for(const y of [-11,-9]){box(-5,y,11,2,B[2]);box(-5,y,10,1,T[4]);box(-4,y,3,1,T[5])}
 poly([3,-13,10,-12,14,-8,9,-9,10,-6,5,-9],roof[1])
 line(4,-12,10,-10,roof[3]);box(5,-12,4,1,roof[4])
 for(const x of [-4,0,3])line(x,-25,x+Math.sign(x),-31+(x===3?1:0),T[4],2)
 for(const [r,c] of [[9,B[1]],[8,T[2]],[7,T[4]],[6,roof[1]],[5,roof[3]],[4,T[5]],[2,roof[2]]])ellipse(0,-20,r,r,c)
 line(-6,-24,-4,-26,T[5]);box(-2,-25,4,1,T[6]);dot(-1,-21,roof[4])
}
