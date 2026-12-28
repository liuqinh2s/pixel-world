import {surface,paint,border,dark,tan as T,slate as R,greens as G,bark as B} from './pixels.js'
import {sprite,vegetable} from './objects.js'
import {crops,dishes,treeSeeds} from './seasons.js'
import {mapColors} from './world.js'
import {fishIcon} from './harbor.js'
const cache={}
export function icon(id){
 const alias={reedRoot:'reed',spore:'mush',daisy:'flower',berrySeed:'berry',logBed:'stump',aimLight:'lamp',garden:'sod4',sow:'sapling'}
 id=alias[id]||id
 if(cache[id])return cache[id]
 const c=surface(24,24),{poly,box,line,ellipse,dot,grid}=paint(c),cream='#fff0bf'
 const palette={k:dark,w:'#fff6ce',p:'#ff9391',l:'#ff624a',s:'#cc283b',r:'#801b37',b:'#ae4b51',c:'#fac794',m:'#eb847c'}
 switch(id){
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
 case 'sail':
  box(10,2,2,16,'#ffaf51');box(12,2,6,2,'#ffe88f')
  poly([9,5,9,15,1,15],'#fff7cc')
  poly([13,5,21,14,13,15],'#ec4e32');line(13,10,17,14,'#ff9945',2)
  poly([1,16,22,16,18,20,5,20],'#b3452e');box(1,16,22,2,'#ffbf5f')
  box(3,21,13,1,'#89e6cf');box(18,21,3,1,'#9ceaff');break
 case 'rod':
  line(2,21,10,9,'#d86b35',3);line(6,16,11,8,'#ffbd66',2)
  line(11,8,17,3,'#ffdd82',2);line(17,3,21,3,'#e9973b',2)
  line(20,4,19,15,cream);box(17,14,5,4,'#fff3be');box(17,16,5,3,'#f5463d');box(19,19,1,2,cream)
  ellipse(9,17,3,3,dark);ellipse(9,17,2,2,'#67ccbe');dot(8,16,cream);break
 case 'hand':
  line(4,18,14,3,B[1],3);line(4,18,14,3,'#ffc567',2)
  poly([9,5,12,2,19,7,21,10,17,15,12,11,13,8],R[2],dark)
  line(15,12,19,7,R[4],2);line(16,14,20,9,R[6],2);line(11,4,16,7,R[5]);break
 case 'study':
  line(14,15,20,21,B[0],4);line(14,15,20,21,T[4],2)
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
 case 'torch':line(8,20,13,10,T[2],3);ellipse(14,8,5,5,'#f95e22');line(17,2,13,6,'#f95e22',2);ellipse(14,10,3,3,'#ffdf56');dot(15,9,cream);break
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
  const [w,h]=({pot:[35,31],tent:[56,53],lamp:[22,29],fire:[30,28],bed:[44,24],stone:[17,12],flower:[17,17],mush:[18,15]})[type]||(treeSeeds[id]?[14,15]:[22,22])
  const a=20/Math.max(w,h)
  c.drawImage(o.img,o.cx-w/2,o.cy-h+(type==='bed'?12:type==='tent'?12:type==='fire'||type==='pot'?7:3),w,h,Math.round(12-w*a*.5),Math.round(12-h*a*.5),Math.round(w*a),Math.round(h*a))
 }
 border(c,dark);return cache[id]=c.canvas.toDataURL()
}
export const pic=(id,alt='')=>'<img class="icon" alt="'+alt+'" src="'+icon(id)+'" draggable="false">'
