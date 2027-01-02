import {solsticeIcon} from './solstice-art.js'
import {beaconIcon,cellarIcon} from './beacon-art.js'
import {badgerIcon} from './badger-art.js'
import {fieldIcon} from './outfit-art.js'
import {newIcon} from './frontier-art.js'
import {inventoryArt} from './field-art.js'
import {surface,paint,border,dark,tan as T,slate as R,greens as G,bark as B} from './pixels.js'
import {sprite,vegetable} from './objects.js'
import {crops,dishes,treeSeeds} from './seasons.js'
import {mapColors} from './world.js'
import {fishIcon} from './harbor.js'
export {gauge} from './gauges.js'
const cache=new Map(),urls=new WeakMap()
export function inventoryCanvas(id){
 const alias={aimLight:'lamp',garden:'sod4',sow:'sapling',shovel:'dig'}
 id=alias[id]||id
 if(cache.has(id))return cache.get(id)
 const c=surface(24,24),{poly,box,line,ellipse,dot,grid}=paint(c),cream='#fff0bf'
 const palette={k:dark,w:'#fff6ce',p:'#ff9391',l:'#ff624a',s:'#cc283b',r:'#801b37',b:'#ae4b51',c:'#fac794',m:'#eb847c'}
 if(!fieldIcon(paint(c),id)&&!newIcon(paint(c),id)&&!inventoryArt(paint(c),id))switch(id){
 case 'frost':case 'kite':solsticeIcon(paint(c),12,12,id);break
 case 'beacon':beaconIcon(paint(c),12,12);break
 case 'cellar':cellarIcon(paint(c),12,12);break
 case 'badger':case 'elder':badgerIcon(paint(c),12,12,id==='elder');break
 case 'hp':grid(3,4,['..pppp......pppp..','.plllls....plllls.','plwwllls..plllllls','plwlllllssllllllls','plwlllllllllllllls','plllllllllllllllls','slllllllllllllllss','slllllllllllllllsr','.slllllllllllllsr.','..slllllllllllsr..','...sslllllllssr...','....ssslllsssr....','.....sssssssr.....','......rssssr......','.......rssr.......','........rr........'],palette);break
 case 'mind':grid(3,4,['.....ppp..ppp.....','...ppwwpbpcwppp...','..pcpppmbpppppmp..','.pcpmmppbmpmmppmp.','.ppppbmmbmpbbmppp.','pcmmppppbppppmmpmp','pcmmpmppbmmpmpmmmp','ppppmbmmbmmmpmpppm','mpmpmpppbppmmbmmpm','.mpmbppmbpmpmmpmm.','.bmmmpmmbmpppmmmb.','..bppbppbbpmbppb..','...bmmpmbbmmmmm...','....bbbb..bbmm....','...........bcm....','............bm....'],palette);break
 case 'hunger':line(5,18,11,12,'#f0bb82',3);ellipse(4,17,2,2,cream);ellipse(7,20,2,2,cream);ellipse(14,9,7,7,B[2]);ellipse(13,9,7,6,'#e47629');ellipse(13,7,6,4,'#ffab39');box(8,10,8,3,'#c65922');box(8,8,5,3,'#f9972e');line(9,7,12,4,cream,2);box(14,4,2,1,cream);break
 case 'expand':case 'shrink':
  for(const i of [-1,1])for(const j of [-1,1]){
   const x=11+i*(id==='expand'?8:3),y=11+j*(id==='expand'?8:3),k=id==='expand'?-1:1
   line(x,y,x+i*k*5,y,cream,2);line(x,y,x,y+j*k*5,cream,2)
  }break
 case 'rain':case 'snow':case 'heavySnow':case 'cloud':case 'storm':
  ellipse(7,11,5,4,'#bfd3df');ellipse(12,8,6,5,'#fff9de');ellipse(17,11,4,4,'#dae8ed')
  box(5,10,14,5,'#bfd3df');box(4,10,6,2,'#fff6de')
  if(id==='snow'||id==='heavySnow')for(let x of [5,12,19]){box(x,16,1,5,'white');box(x-2,18,5,1,'white')}
  if(id==='rain')for(let x of [6,12,18])line(x,16,x,20,'#6cdafb',2)
  if(id==='storm')poly([11,12,16,12,13,16,16,16,8,22,11,17,8,17],'#ffdf46')
  break
 case 'day':
  for(let i=0;i<8;i++)line(11+7*Math.cos(i*.785),11+7*Math.sin(i*.785),11+9*Math.cos(i*.785),11+9*Math.sin(i*.785),'#ffcf45',2)
  ellipse(11,11,5,5,'#e88823');ellipse(11,10,5,4,'#ffe46c');line(8,10,10,8,'#fff9bd',2);break
 case 'night':ellipse(11,11,8,9,'#ffc86c');ellipse(10,10,7,8,'#fff0a7');c.globalCompositeOperation='destination-out';ellipse(15,7,7,7,dark);c.globalCompositeOperation='source-over';box(17,4,2,6,cream);box(15,6,6,2,cream);break
 case 'perch':case 'carp':case 'moonfish':case 'fish':fishIcon(paint(c),11,12,id);break
 case 'hoe':
  line(4,20,15,4,dark,4);line(4,20,15,4,B[4],3);line(4,20,15,4,cream)
  poly([6,3,13,4,16,6,21,7,21,14,15,13,14,8,7,6],R[2],dark)
  line(15,11,20,12,R[4],2);line(16,12,20,13,cream);line(12,7,14,4,'#fba337',2);break
 case 'hammer':
  line(4,20,14,7,'#593249',5);line(4,20,14,7,'#ce6f34',3);line(3,19,13,6,'#ffcb66')
  line(5,16,8,18,'#693233');line(7,14,10,16,'#693233')
  poly([7,6,11,1,16,4,16,6,22,10,18,16,12,12,12,10],B[2],dark)
  poly([7,6,11,1,15,4,11,9],R[3],dark);line(8,5,11,2,cream)
  poly([13,12,17,6,22,10,18,16],R[2],dark);line(14,11,17,7,R[4],2);line(14,11,17,7,cream)
  line(12,10,15,6,'#ffba3d',2);dot(14,7,cream);break
 case 'pigHouse':case 'hareHouse':{
  const hare=id==='hareHouse'
  box(5,12,15,10,'#713442');box(6,13,13,7,'#df8e45');box(6,17,13,1,'#ad593a')
  box(8,15,5,7,'#572439');box(9,15,3,6,'#974b32');dot(11,18,cream);box(15,15,3,3,'#ffed86')
  if(hare)for(const i of [8,14]){box(i,1,3,7,cream);box(i+1,3,1,4,'#ec8882')}
  else{box(15,3,4,7,'#743a3f');box(15,3,4,2,'#fbb065')}
  poly([2,13,10,5,14,5,22,13],hare?'#c28c28':'#c3352c',dark)
  line(3,12,10,5,hare?'#fff5ad':'#ff9952',2);line(5,12,19,12,hare?'#fbd554':'#fd6f32')
  box(10,8,5,3,hare?cream:'#ffaca0');dot(11,9,dark);dot(13,9,dark);break
 }
 case 'axe':
  line(2,19,13,3,B[1],3);line(2,18,13,3,B[4],2);line(3,18,13,3,T[4])
  line(4,18,6,19,T[1]);line(6,16,7,17,T[1])
  poly([9,4,12,2,17,5,18,7,22,9,21,13,17,17,13,18,12,13,13,10,9,8],R[1],dark)
  poly([10,4,12,3,16,5,17,7,21,9,20,12,16,14,14,14,15,9,11,7],R[3])
  line(11,4,15,6,'#d2e6dd');line(16,7,20,9,'#a9cbd1')
  line(13,16,17,14,R[4],2);line(18,13,20,10,'#afd5de',2)
  line(13,17,16,16,cream);line(17,15,20,12,cream);line(20,11,21,9,cream)
  line(10,7,13,9,B[2],2);line(11,6,14,8,T[4]);line(10,8,13,10,T[5])
  break
 case 'pick':
  line(2,19,16,3,B[2],3);line(2,18,15,3,T[3],2);line(4,17,16,3,T[5])
  poly([2,4,6,2,11,2,15,4,19,8,21,13,21,19,18,14,15,11,12,9,8,6],R[1],dark)
  poly([3,4,7,2,11,2,15,4,19,8,21,14,21,17,17,10,10,5],R[3])
  line(3,4,8,3,'#eefcde');line(8,3,13,4,'#b9dfea');line(15,5,18,8,'#e1f4f6')
  line(19,10,21,17,'#a8c9d5');line(12,4,15,7,T[2],2);line(13,4,16,7,T[4])
  line(10,9,13,11,T[5]);line(9,10,12,12,B[1]);break
 case 'can':
  line(5,11,5,6,'#33758e',2);line(6,5,8,3,'#92e1db',2);box(9,3,4,2,'#92e1db')
  line(12,3,15,6,'#559fb5',2);box(15,6,2,5,'#347893')
  box(1,10,6,7,'#74d4ce');box(2,12,4,4,dark)
  poly([12,15,16,13,19,7,21,9,16,18,13,19],'#31718d')
  line(15,15,19,9,'#a0e4db',2);line(17,6,20,9,T[3],2);line(18,5,21,8,T[5]);dot(20,6,cream)
  box(4,10,12,10,'#225471');box(5,10,10,9,'#3a91a4');box(5,12,8,6,'#58bfbb')
  box(4,9,12,3,'#2a6e85');box(5,9,10,1,'#92ecda');box(6,10,8,1,dark)
  box(5,11,10,1,'#8ef2da');box(6,13,2,4,'#bef9de');box(10,14,3,2,T[4]);dot(11,13,cream)
  box(5,19,10,1,T[3]);box(6,19,4,1,T[5]);break
 case 'umbrella':
  box(11,1,2,20,B[2]);box(11,1,1,20,T[5])
  box(7,19,5,3,B[2]);box(7,17,2,3,T[4]);box(8,20,4,1,T[4]);dot(7,17,cream)
  for(let y=0;y<9;y++){
   const w=[2,5,7,8,9,9,10,10,10][y],rib=[0,1,2,3,3,4,4,4,4][y]
   for(let i=-w;i<=w;i++){
    const a=Math.abs(i),bottom=a===4||a===10?8:a===3||a===5||a===9?7:6
    if(y>bottom)continue
    dot(i+12,4+y,y===bottom?i<0?cream:T[4]:a===rib?'#aa2f36':a<rib?'#ff6234':i<0?'#ff8b41':'#cf3436')
   }
  }
  line(5,8,8,5,'#ffbe62');box(6,7,3,1,T[5]);box(12,6,2,1,'#ff9555');break
 case 'cube':
  poly([2,7,12,2,21,7,21,17,12,22,2,17],B[1],dark)
  poly([2,7,12,12,12,22,2,17],B[3]);poly([2,7,12,2,21,7,12,12],B[4])
  line(2,7,11,11,T[4]);line(3,6,11,2,T[4]);line(13,12,21,8,B[2])
  box(3,13,2,3,B[2]);box(5,10,2,2,B[4]);box(6,15,3,2,B[1]);dot(6,15,T[4])
  box(8,12,3,1,B[4]);box(9,18,2,2,B[2]);box(15,14,2,3,B[2]);box(18,12,2,1,B[4])
  box(7,6,2,1,B[2]);box(9,7,3,1,T[4]);box(13,4,2,1,B[3]);box(13,8,3,1,B[3]);dot(14,7,T[5]);break
 case 'bench':
  for(let x of [4,16]){
   box(x,11,4,10,B[1]);box(x,12,2,8,B[3]);box(x,14,1,5,T[4])
  }
  box(6,15,11,3,B[1]);box(7,15,10,1,B[4])
  box(2,8,20,5,B[2]);box(2,7,20,3,T[3]);box(3,7,18,1,T[5]);box(2,10,20,1,T[4])
  for(let x of [4,18])dot(x,11,dark)
  box(5,2,2,7,B[2]);box(5,3,1,5,T[4]);box(3,2,7,3,dark);box(3,2,6,2,R[3]);box(3,2,4,1,cream)
  box(12,7,6,7,'#246384');box(12,7,6,4,'#65bcca');box(13,8,3,1,cream);box(13,10,1,3,'#bfe7d5')
  break
 case 'boat':
  poly([2,13,6,9,15,8,21,10,20,14,15,17,6,17],B[1],dark)
  line(3,13,7,10,T[4]);line(7,10,15,9,T[4]);line(15,9,20,10,T[4])
  line(7,10,9,14,B[3],2);line(13,10,15,13,B[3],2)
  poly([2,13,8,14,16,13,21,10,20,14,15,17,6,17],B[3])
  line(2,13,8,14,T[4]);line(8,14,16,13,T[4]);line(16,13,21,10,T[5])
  line(13,4,8,15,dark,3);line(13,4,8,15,T[4],2);line(8,14,5,18,T[2],3);line(8,14,5,18,T[4])
  box(11,18,7,1,'#a8f6e6');box(16,20,5,1,'#5ac6d4');break
 case 'bed':
  box(3,11,18,9,B[2]);box(4,12,16,7,B[1])
  for(let i of [3,19]){box(i,11,2,9,T[3]);box(i,11,2,2,T[5]);box(i,18,2,2,T[4])}
  box(5,17,14,2,B[3]);box(5,17,14,1,T[4]);box(7,14,3,1,B[4]);box(15,13,2,1,B[3])
  box(11,8,2,7,G[2]);box(11,8,1,6,G[5]);ellipse(8,8,4,2,G[3]);ellipse(15,6,4,3,G[3])
  line(5,7,10,8,G[5]);line(13,7,17,5,G[5]);box(15,4,3,1,G[6]);break
 case 'wing':
  for(const x of [6,17]){
   line(11,12,x,4,'#a23a2a',5);line(10,12,x-1,4,'#ec662a',3);line(10,12,x-1,4,'#ffbe49')
  }
  ellipse(12,16,4,3,B[2]);ellipse(11,15,3,2,T[4]);box(10,14,2,1,T[6]);break
 case 'cone':
  ellipse(12,13,6,8,B[1])
  for(let j=0;j<4;j++)for(let i=0;i<2+j%2;i++){
   const x=10+i*4-(j%2)*2,y=7+j*3
   ellipse(x,y,2,2,B[2]);ellipse(x,y-1,2,1,B[4]);dot(x-1,y-2,T[5])
  }
  line(12,5,16,2,G[2],2);line(13,5,18,4,G[4],2);break
 case 'catkin':
  line(7,6,18,3,B[2],2);line(9,5,9,11,B[3]);line(14,5,14,9,B[3])
  ellipse(7,5,4,2,G[3]);line(4,5,8,5,G[5])
  for(const x of [8,15])for(let y=8;y<20;y+=3){
   ellipse(x,y-(x===8?0:2),2,2,B[2]);ellipse(x-1,y-(x===8?1:3),1,1,T[4])
  }break
 case 'sail':
  box(10,2,2,16,'#ffaf51');box(12,2,6,2,'#ffe88f')
  poly([9,5,9,15,1,15],'#fff7cc')
  poly([13,5,21,14,13,15],'#ec4e32');line(13,10,17,14,'#ff9945',2)
  poly([1,16,22,16,18,20,5,20],'#b3452e');box(1,16,22,2,'#ffbf5f')
  box(3,21,13,1,'#89e6cf');box(18,21,3,1,'#9ceaff');break
 case 'rod':
  line(2,19,10,9,'#d86b35',3);line(5,16,11,8,'#ffbd66',2)
  line(11,8,17,3,'#ffdd82',2);line(17,3,21,3,'#e9973b',2)
  line(20,4,19,15,cream);box(17,14,5,4,'#fff3be');box(17,16,5,3,'#f5463d');box(19,19,1,2,cream)
  ellipse(9,17,3,3,dark);ellipse(9,17,2,2,'#67ccbe');dot(8,16,cream);break
 case 'hand':
  line(4,18,14,3,B[1],3);line(4,18,14,3,'#ffc567',2)
  poly([9,5,12,2,19,7,21,10,17,15,12,11,13,8],R[2],dark)
  line(15,12,19,7,R[4],2);line(16,14,20,9,R[6],2);line(11,4,16,7,R[5]);break
 case 'study':
  line(14,15,19,18,B[0],4);line(14,15,20,20,T[4],2)
  ellipse(10,10,8,8,dark);ellipse(10,10,7,7,T[4]);ellipse(10,10,6,6,'#367481');ellipse(9,9,5,5,'#72c8ba')
  box(7,5,4,1,cream);line(5,8,7,6,cream);box(5,9,1,2,cream)
  line(9,13,13,8,G[1],2);box(11,9,3,2,G[5]);break
 case 'channel':case 'fill':
  poly([1,11,12,4,22,10,22,15,12,21,1,16],B[2],dark)
  poly([1,10,12,3,22,9,12,16],id==='channel'?'#98bc52':'#e79846',dark)
  if(id==='channel'){
   poly([5,13,16,5,20,8,9,16],'#3faabd','#296486');line(8,13,16,7,'#c4f8f6');line(11,13,15,10,'#ffecc3')
  }else{box(10,1,4,6,cream);poly([7,6,16,6,11,11],cream)}
  break
 case 'pour':
  poly([5,9,15,7,18,17,9,20],'#5fbad0',dark)
  line(7,9,3,6,R[4],2);line(3,6,2,11,'#77cdd1',2);line(11,9,17,3,T[4],2)
  box(16,2,4,2,cream);line(18,4,21,7,'#99f4ed')
  box(19,9,2,3,'#b1f8ea');dot(21,14,'#c4feef');box(8,11,2,5,cream,2);break
 case 'return':
  poly([2,11,11,3,11,8,19,8,22,12,22,19,18,15,11,14,11,19],T[5],dark);line(4,11,10,6,cream);break
 case 'dig':
  line(6,15,17,4,B[2],3);line(6,15,17,4,T[4],2)
  poly([14,4,17,2,21,6,19,9,16,8],T[4],B[0]);line(16,5,18,7,B[1])
  poly([3,14,7,10,14,16,9,20,2,21],R[2],dark)
  line(4,18,8,13,R[4],2);line(3,19,7,15,R[5]);line(8,20,13,16,R[6]);break
 case 'make':
  line(5,6,18,19,B[0],4);line(5,6,18,19,T[2],3);line(5,6,18,19,T[4])
  poly([2,7,6,3,6,2,10,2,10,6,6,10,2,10],'#4cbabf',dark);line(3,8,8,3,'#c5ffd9',2)
  line(2,18,15,5,dark,5);line(3,18,15,5,T[2],3);line(3,18,15,5,T[5])
  poly([10,3,14,2,21,9,21,12,18,15,12,9,9,8],R[2],dark)
  line(10,5,13,3,R[5],2);line(13,4,19,10,R[4],2);line(17,13,20,10,cream)
  break
 case 'gate':case 'fence':
  for(let i of [3,16])for(let j of [7,14])box(i,j,5,3,B[3])
  for(let i of [3,10,17]){
   box(i,6,4,14,B[2]);box(i,5,3,13,B[4]);box(i,5,3,2,T[5]);box(i+1,4,1,2,T[5])
  }
  for(let j of [9,15]){box(2,j,20,3,B[1]);box(2,j,20,2,B[4]);for(let i of [4,11,18])dot(i,j+1,B[1])}
  if(id==='gate'){line(6,16,17,7,B[1],3);line(6,16,17,7,T[4],2);box(17,11,5,3,R[0]);box(17,11,4,1,T[6])}
  break
 case 'path':
  for(const [a,b] of [[12,3],[16,10],[5,11],[9,17]]){
   poly([a-4,b+1,a,b-1,a+5,b,a+5,b+3,a,b+5,a-4,b+4],R[1],dark)
   poly([a-4,b+1,a,b-1,a+5,b,a+5,b+2,a,b+3,a-4,b+3],R[4])
   box(a-2,b,3,1,R[6])
  }break
 case 'build':
  line(4,18,15,5,B[1],4);line(4,18,15,5,T[4],2)
  poly([8,5,12,2,16,3,21,9,17,14,11,8,7,8],R[2],dark)
  line(10,5,13,3,R[5],2);line(14,4,19,9,R[4]);line(16,12,19,9,cream,2);break
 case 'map':
  for(let i=0;i<3;i++){
   const x=2+6*i,y=i===1?6:3
   poly([x,y,x+6,y+(i===1?-3:3),x+6,y+15+(i===1?-3:3),x,y+15],i===1?'#d4a064':'#ffdf8d',B[1])
  }
  line(4,10,8,12,G[3],2);line(8,12,12,10,G[3],2);line(12,9,16,11,'#519db2',2);line(15,6,18,9,'#c93822',2);line(15,9,18,6,'#c93822',2);break
 case 'pause':for(let x of [5,14]){box(x,4,5,16,T[3]);box(x,4,4,14,cream)}break
 case 'bag':
  box(8,2,8,4,T[4]);box(10,3,4,4,B[1]);box(2,11,20,8,B[2]);box(4,6,16,15,B[1]);box(5,7,14,13,T[2]);box(6,13,12,6,T[3])
  box(4,5,16,8,B[1]);box(5,5,14,6,T[3]);box(6,5,12,2,T[4])
  for(let x of [7,14]){box(x,9,3,7,B[1]);box(x,11,3,3,'#ffd957');dot(x+1,12,B[2])}break
 case 'twig':
  line(3,18,12,12,B[1],3);line(12,12,17,3,B[1],3);line(3,18,12,12,B[4],2);line(12,12,17,3,B[4],2)
  line(13,11,20,9,B[2],2);line(13,11,20,9,T[4]);line(10,13,7,7,B[2],2);line(10,13,7,7,T[4])
  box(3,18,2,2,T[5]);box(17,3,2,1,T[6]);break
 case 'daisy':case 'herb':
  line(5,20,13,10,G[1],2);line(5,20,13,10,G[4]);ellipse(6,14,3,2,G[3]);line(4,13,7,15,G[5])
  for(let i=0;i<6;i++){
   const x=Math.round(13+Math.cos(i*1.047)*5),y=Math.round(9+Math.sin(i*1.047)*5)
   ellipse(x,y,3,3,'#e1aa70');ellipse(x,y-1,3,2,'#fffce5')
  }
  ellipse(13,9,4,4,T[1]);ellipse(13,8,3,3,'#ffac24');box(11,7,3,1,T[6])
  if(id==='daisy'){ellipse(16,18,4,3,B[1]);ellipse(15,17,3,2,T[3]);box(13,16,2,1,T[5])}
  break
 case 'reedRoot':case 'berrySeed':
  for(const i of [-1,0,1]){
   line(11,14,11+i*4,20,B[2],2);line(11,14,11+i*4,20,T[5])
   line(11,14,12+i*6,6+Math.abs(i)*2,G[1],2);line(11,14,12+i*6,6+Math.abs(i)*2,G[4])
  }
  if(id==='reedRoot'){
   for(const i of [-1,0,1]){
    const x=11+i*6,y=2+Math.abs(i)*2
    box(x,y,4,6,B[2]);box(x,y,2,5,T[3]);box(x,y,2,2,T[5])
   }
  }else{
   for(const [x,y] of [[6,8],[13,5],[17,10]]){
    ellipse(x,y,4,3,G[1]);ellipse(x,y-1,4,2,G[4]);box(x-2,y-2,3,1,G[6])
   }
   for(const [x,y] of [[7,10],[12,8]]){ellipse(x,y,3,3,'#ab2841');ellipse(x,y-1,2,2,'#f44838');dot(x-1,y-2,cream)}
  }
  ellipse(11,14,4,2,B[2]);ellipse(10,14,2,1,T[3]);break
 case 'spore':
  ellipse(10,15,4,5,B[2]);ellipse(9,15,3,4,T[6])
  ellipse(10,10,8,5,'#923137');ellipse(10,8,7,5,'#e64c32');ellipse(9,7,5,3,'#ff813b');box(6,6,3,2,cream)
  for(const [x,y] of [[18,14],[16,19],[21,17]]){ellipse(x,y,1,1,T[4]);dot(x,y,cream)}break
 case 'logBed':
  line(6,16,17,11,B[2],5);line(6,12,17,7,B[3],4);line(6,12,17,7,T[4])
  ellipse(6,16,4,4,B[1]);ellipse(6,16,3,3,T[4]);ellipse(6,16,1,1,B[3])
  for(const [x,y] of [[8,7],[14,5]]){box(x-1,y,3,5,T[6]);ellipse(x,y,4,2,'#c3302f');ellipse(x,y-1,3,2,'#f56126');box(x-2,y-2,2,1,cream)}
  break
 case 'stone':
  poly([2,15,5,8,11,5,17,6,21,13,19,18,10,20,4,18],R[1],dark)
  poly([2,15,5,8,11,5,17,6,14,12,9,15],R[4])
  poly([3,15,7,13,13,13,11,19,5,17],R[3]);poly([14,12,17,7,20,13,16,17],R[2])
  line(5,9,11,6,R[6]);box(11,6,5,1,R[5]);box(7,14,4,1,R[4]);break
 case 'charcoal':
  grid(2,5,['..........kkkkkk','.........ksgggggk','.....kkkkgggsssdkk','....ktgkggsskdkkdk','..kkgsgksskdddkddk','.kgggsskddddkgkddk','kggsskkkddkkgggdk','ksgskddkdkggsskdk','ksskdkkksgssddkk','kddkkdksssskdkdk','.kkdddkddkdddk','...kkkkddkdkk','.......kkkk'],{k:'#1b1c2a',g:'#8590a2',s:'#4b4d66',d:'#343044',t:'#d7d3c9'});break
 case 'wood':
  for(let [x,y] of [[13,16],[6,17],[9,11]]){
   line(x,y,x+5,y-5,B[1],4);line(x,y-2,x+5,y-7,B[4],3)
   ellipse(x,y,4,3,B[0]);ellipse(x,y,3,2,T[4]);box(x-1,y-1,2,2,B[3])
  }break
 case 'veg':
  for(let i=0;i<3;i++)line(15,8,14+i*3,2+i*2,G[4],3)
  poly([3,21,9,8,14,6,18,11,16,14],'#e9601e',B[2]);line(6,16,12,8,T[4],2);box(10,13,3,1,B[3]);break
 case 'fiber':
  for(let i=0;i<5;i++){line(4+i,17+i,12+i*2,2+i*1.5,T[2],2);line(4+i,17+i,12+i*2,2+i*1.5,T[5])}
  line(6,12,12,17,B[1],3);line(7,12,13,17,'#c44425',2);break
 case 'fruit':case 'eat':
  line(11,7,15,2,G[3],2);ellipse(8,5,5,2,G[4]);line(3,4,9,5,G[5])
  for(let [x,y] of [[7,12],[15,11],[12,16]]){ellipse(x,y,5,5,'#7d2437');ellipse(x,y-1,4,4,'#df2b31');ellipse(x-1,y-2,3,2,'#fb6143');box(x-2,y-3,2,2,cream)}break
 case 'meal':ellipse(12,12,9,4,T[4]);ellipse(11,10,7,4,'#e95824');box(8,8,3,2,G[4]);box(13,9,2,2,T[5]);poly([3,12,21,12,17,19,7,19],R[3],R[0]);box(4,12,16,2,R[6]);box(9,19,7,1,R[6]);break
 case 'bridge':
  for(let i=0;i<4;i++){line(2+i*3,12-i*3,10+i*3,19-i*3,T[1],3);line(2+i*3,12-i*3,10+i*3,19-i*3,T[3],2)}
  box(2,8,3,6,B[1]);box(2,8,3,2,T[5]);box(18,6,3,7,B[2]);box(18,6,3,2,T[5]);break
 case 'torch':line(8,19,13,10,T[2],3);line(8,19,13,10,T[4]);ellipse(14,8,5,5,'#f95e22');line(17,2,13,6,'#f95e22',2);ellipse(14,10,3,3,'#ffdf56');dot(15,9,cream);break
 case 'finger':grid(3,2,['....www..........','...wwwws.........','...wwwws.........','...wwwws.........','...wwwws.........','...wwwwsww.......','...wwwwswwsw.....','...wwwwswwswwsw..','...wwwwswwswwsws.','ww.wwwwwwwwwwsws.','wwwwwwwwwwwwwwws.','swwwwwwwwwwwwwws.','.swwwwwwwwwwwwss.','..swwwwwwwwwwsss.','...swwwwwwwwsss..','....ssssssssss...','....wwwwwwwwww...','....wwwwwwwwww...'],{w:'#fff8d8',s:'#dfaf71'});break
 default:
  if(crops[id]){vegetable(paint(c),12,18,id,3);break}
  const seed=Object.keys(crops).find(k=>crops[k].seed===id)
  if(seed){
   const col=({veg:'#ff8932',pumpkin:'#fbaa17',corn:'#ffe860',tomato:'#ff5236',turnip:'#ead9f0'})[seed]
   box(5,3,14,18,T[2]);box(6,4,12,14,T[5]);box(5,4,14,3,B[3])
   ellipse(12,12,4,4,B[2]);ellipse(12,12,3,3,col);box(10,11,2,1,cream);line(12,9,15,7,G[3],2);break
  }
  if(dishes[id]){
   const j=Object.keys(dishes).indexOf(id),color=['#bd2845','#ff9144','#f7c677','#89ba32','#ff9e18','#ffc144','#e94e2a','#ffedbe','#e65879','#ffc26b','#ea4734','#ac8adf','#c26635'][j]
   if(dishes[id].cool||id==='preserve'){
    box(6,7,12,14,'#c9e8df');box(7,9,10,11,color);box(4,5,16,3,T[3]);box(8,11,1,6,cream)
    box(11,12,4,4,T[6]);line(12,6,18,2,G[4],2)
   }else{
    poly([2,11,21,11,17,19,7,19],['#528891','#c16837','#ad5962'][j%3],dark)
    ellipse(11,11,9,4,cream);ellipse(11,11,8,3,color)
    for(let i=0;i<4;i++)box(5+i*3,9+(i+j)%3,3,2,[T[6],G[3],'#ac3931'][(i+j)%3])
    for(let i of [7,13])line(i,5,i+1,3,cream);box(8,19,8,1,T[6])
   }break
  }
  if(id.startsWith('sod')){
   poly([2,10,12,5,21,10,21,15,12,20,2,15],B[3],dark);poly([2,10,12,5,21,10,12,15],mapColors[+id[3]||1],dark);box(7,8,4,1,cream);box(13,10,3,1,G[1]);box(5,14,3,1,B[4]);break
  }
  const type=id==='herb'?'flower':id,o=sprite(type)
  const [w,h]=({pump:[29,32],pipe:[18,11],sprayer:[20,21],rotor:[26,21],reaper:[30,30],campfire:[29,31],sprinkler:[32,41],lab:[36,43],trap:[27,18],cage:[24,35],pot:[35,31],tent:[56,53],lamp:[22,29],fire:[30,28],ashes:[30,20],bed:[44,24],stone:[17,12],grass:[27,21],reed:[26,38],flower:[17,17],mush:[18,15]})[type]||(treeSeeds[id]?[14,15]:[22,22])
  const a=20/Math.max(w,h)
  c.drawImage(o.img,o.cx-w/2,o.cy-h+(type==='bed'?12:type==='tent'?12:type==='fire'||type==='ashes'||type==='pot'?7:3),w,h,Math.round(12-w*a*.5),Math.round(12-h*a*.5),Math.round(w*a),Math.round(h*a))
 }
 border(c,dark);cache.set(id,c.canvas);return c.canvas
}
export function icon(id){
 const canvas=inventoryCanvas(id)
 if(!urls.has(canvas))urls.set(canvas,canvas.toDataURL())
 return urls.get(canvas)
}
export const pic=(id,alt='')=>'<img class="icon" alt="'+alt+'" src="'+icon(id)+'" draggable="false">'
