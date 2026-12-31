import {dark as ink,bark as wood,tan,slate} from './pixels.js'

// The arched door is set three pixels forward of the rear wall. Melted
// frost reveals the same stone courses and the unlit copper snowflake.
const stone={
 k:ink,d:'#37405a',b:'#546681',s:'#798ba2',m:'#a1bac2',p:'#d9dfce',w:'#fff4cf',
 t:wood[1],r:wood[2],a:wood[3],o:wood[4],y:tan[4],u:tan[5],n:'#29384b',
 l:'#455975',f:'#9a7861',h:tan[3]
}
const frozen={
 ...stone,l:'#196997',n:'#294574',f:'#77eeff',h:'#f3ffff',
 F:'#e9ffff',I:'#91dfff',B:'#4eacdb',C:'#c0ffff'
}
const vault=[
 '.............kkkkkkkk......',
 '..........kkkpppppmmmkk....',
 '........kkwwwmmmssbbbskk...',
 '......kkpppppmmbbbbsssbbk..',
 '....kkpmmmssmpmmsbdbbbbbkk.',
 '...kppssskkkkssmmmsbbssbbk.',
 '..kpmsskkttttkkbsmmssbbbkk.',
 '..kmbsktaoooorrkbbssbbdddkk',
 '.kpmbktayyoaaarbkbsmsdssbbk',
 '.kpsktottkkkktorkbbbsbbbbbk',
 '.kmskttkknnnnkktkbsbbdddddk',
 '.kmsktknnlfllnnkksssbdbbbbk',
 '.kbbktknflflflnkkbbsbdbbbbk',
 '.kpmtoknlfhflnnkrsbbddddddk',
 '.kmstoknflflflnkrsbbdbbbbkk',
 '.kmbtrknnlfllnktrssbdssbkk.',
 '.ksbtrtkklnnkkrtkbbbdkkk...',
 '.kpmtroaakkkrotrksmskk.....',
 'kppstaoytttttyatkmmmbk.....',
 'kmbbtotttuyttttrkssbbk.....',
 'kssbtroaotytraatkbbbdk.....',
 'kbbdkttttttttttkdddddkk....',
 '.kkkppmmmmmsssbbkkkkkk.....',
 '....kkkkkkkkkkkk...........'
]
const frost=[
 '.............kFFFFFk.......',
 '...........FFFCCFFFCCI.....',
 '.........FFCFFFFCCCIIBI....',
 '......FFFCCIIICCIIBBB......',
 '.....FFCCIB.ICCIIBB..IBB...',
 '....FCIIB...IBBICIIB.BB....',
 '...FCIB.....B...BIIBB.B....',
 '...CIB...........IB...B....',
 '..FI.B...........BI........',
 '..I...............B........',
 '..................B........'
]
export function cellar(g,x,y,cooling=true){
 x=Math.round(x)-13;y=Math.round(y)-20
 g.grid(x,y,vault,cooling?frozen:stone)
 if(cooling){
  g.grid(x,y,frost,frozen)
  g.grid(x+22,y+9,['.C.','CFC','.C.'],frozen)
  g.box(x+5,y+22,6,1,frozen.C)
  g.box(x+11,y+22,4,1,frozen.I)
 }
}
const freezer=[
 '..........kkkkkk.....',
 '........kkFFFCCCkk...',
 '.....kkkCFFFFCCIIIk..',
 '....kFFFCIIICCIBBIkk.',
 '..kkFCIIIBBBIFICBIBk.',
 '..kFCBIkktkkBIIBBBbk.',
 '.kFIIktayooatkIBbsbbk',
 '.kCIktaottttrrkBdbbdk',
 'kFIktotknnnkttkssdbbk',
 'kIBktaknnlfllnksbbbdk',
 'ksbktrknflflfnkbsbdbk',
 'kmstorknlfhflnkbsbbbk',
 'kmstorknflflfnkbbddkk',
 'kbbtrtknnlfllnkbsbk..',
 'kpmtartkklnkkrtmsbk..',
 'kmsrtottyuuttatssbk..',
 'kbbktttttyttttkdddk..',
 '.kkpmmmmmsssssbbkk...',
 '...kkkkkkkkkkkkk.....'
]
export function cellarIcon(g,x,y){
 g.grid(Math.round(x)-10,Math.round(y)-9,freezer,frozen)
}

// The brass and enamel pick up the colours of the original star table.
const brass=['#643032','#ab5329','#e28428','#ffb832','#ffdf5b','#fff3ac']
const red=['#602239','#912732','#c93725','#ed5628','#ff8942','#ffcb61']
const blue=['#1f3657','#225978','#18869e','#28bede','#7bfcf1','#eafffc']
const white=['#514b61','#777287','#a4a2a1','#ddd2af','#fff0c2','#fffadd']
const crest={
 k:ink,d:blue[0],b:blue[1],t:blue[2],i:blue[3],c:blue[4],a:blue[5],
 r:brass[0],s:brass[1],o:brass[2],g:brass[3],y:brass[4],w:brass[5],
 p:white[3],q:white[4],v:red[1],e:red[2],f:red[3],l:red[4]
}
const round=Math.round
function glint(g,x,y,c=brass[4]){
 g.box(x-1,y,3,1,c)
 g.box(x,y-1,1,3,c)
 g.dot(x,y,blue[5])
}

// Broad tide pool, seen from above. The jets land on the exposed crescent
// of water beyond the two buttresses. The paving stones meet the door.
function basin(g,x,y,t,water){
 const {ellipse,box,dot,line}=g
 ellipse(x,y,18,6,ink)
 box(x-18,y-3,37,4,ink)
 ellipse(x,y-2,17,7,ink)
 ellipse(x,y-1,17,6,slate[1])
 ellipse(x-1,y-2,16,6,slate[2])
 ellipse(x-2,y-2,14,6,stone.s)
 for(const i of [-1,1]){
  line(x+i*8,y+3,x+i*9,y+5,slate[1])
  line(x+i*13,y+2,x+i*14,y+4,slate[1])
  box(x+i*16,y,1,3,slate[1])
 }
 ellipse(x,y-3,18,7,ink)
 ellipse(x,y-3,17,6,stone.m)
 ellipse(x-2,y-4,15,5,white[5])
 ellipse(x,y-3,15,5,water?blue[0]:slate[1])
 ellipse(x,y-2,14,3,water?blue[2]:slate[2])
 box(x-12,y+2,4,1,white[5])
 box(x+9,y+2,2,1,stone.p)
 if(!water)return
 for(const i of [-1,1]){
  const u=x+i*14
  ellipse(u,y-2,3,2,blue[1]);ellipse(u,y-2,2,1,blue[3])
  box(u-2,y-6,5,5,ink);box(u-1,y-5,3,4,blue[3]);box(u-1,y-5,1,4,blue[4])
  box(u-1,y-5+Math.floor(t*7)%4,2,1,blue[5])
  box(u-2,y-2,2,1,blue[5]);dot(u+2,y-1,blue[4])
  box(u-2,y-12,5,7,ink)
  box(u-1,y-11,3,5,blue[1]);box(u-1,y-11,1,4,blue[2])
  box(u-3,y-8,7,3,ink);box(u-2,y-8,5,2,brass[1]);box(u-2,y-8,4,1,brass[4])
  box(u-3,y-13,7,3,ink);box(u-2,y-13,5,2,brass[2]);box(u-2,y-13,4,1,brass[5])
 }
}

// Shaded taper, two courses of red brick and a recessed arched doorway.
const door=[
 '....rrr....',
 '..rrgygrr..',
 '.rwyoosgor.',
 '.ryskkksgr.',
 'rgokttbkogr',
 'ryktbibdksr',
 'rgkticbdksr',
 'roktbibdksr',
 'rgkdddddksr',
 'rykbttbgksr',
 'rgkbtbbsksr',
 'rskbbdbdksr',
 'rskkkkkkksr'
]
function tower(g,x,y,stage){
 const {poly,box,line,dot,grid}=g
 poly([x-12,y-3,x-8,y-24,x+8,y-24,x+12,y-3,x+9,y-1,x+5,y+1,x-5,y+1,x-9,y-1],white[1],ink)
 poly([x-11,y-3,x-8,y-23,x+5,y-23,x+8,y-1,x,y,x-8,y-1],white[2])
 poly([x-11,y-3,x-7,y-22,x+1,y-22,x+3,y,x-8,y-1],white[3])
 poly([x-10,y-3,x-7,y-22,x-3,y-22,x-5,y-1],white[4])
 line(x-7,y-18,x-10,y-3,white[5])
 for(const [i,j,w,c] of [[-10,-5,2,3],[-8,-9,2,3],[-7,-11,2,5],[5,-8,3,1],[6,-7,2,3],[3,-12,3,3],[9,-5,2,2]]){
  box(x+i,y+j,w,1,white[c])
 }
 if(stage>1){
  // A curved band picks out the upper gallery against light terrain.
  for(let i=-9;i<=9;i++){
   const v=y-16-(Math.abs(i)>7?2:Math.abs(i)>4?1:0)
   box(x+i,v,1,4,red[i>6?1:i>0?2:i< -6?3:4])
   dot(x+i,v,i<0?red[5]:red[3])
   dot(x+i,v+4,i<0?red[1]:red[0])
  }
 }
 grid(x-7,y-11,door,crest)
 for(let j=0;j<2;j++){
  box(x-8-j,y+1+j*2,13+j*2,4,ink)
  box(x-7-j,y+2+j*2,11+j*2,2,stone.b)
  box(x-7-j,y+2+j*2,8+j*2,1,stone.p)
  box(x+1+j,y+2+j*2,3,1,stone.m)
 }
 if(stage===4){
  for(let i of [-1,1]){
   const u=x+i*14
   g.grid(u-3,y-21,[
    '...k...','..kyk..','.kywgk.','kgycwok','.kgyok.',
    '..kok..','.ksgok.','kkogosk'
   ],crest)
  }
 }
}

// The underside of the gallery casts a deep shadow down the masonry.
function gallery(g,x,y,stage){
 const {ellipse,box,dot}=g
 ellipse(x,y-23,12,5,ink)
 ellipse(x,y-24,11,5,blue[0])
 ellipse(x-2,y-24,8,4,blue[1])
 for(let i of [-9,-5,0,5,9]){
  const v=y-21-(Math.abs(i)>6?2:0)
  box(x+i-1,v-3,3,4,ink)
  box(x+i-1,v-2,2,3,brass[1]);dot(x+i-1,v,brass[3])
 }
 ellipse(x,y-24,14,5,ink)
 ellipse(x,y-25,13,5,brass[1])
 ellipse(x-1,y-26,13,5,brass[3])
 ellipse(x,y-26,14,5,ink)
 ellipse(x,y-26,13,4,brass[4])
 ellipse(x,y-26,11,3,blue[0])
 ellipse(x,y-26,9,2,stage<2?blue[3]:red[3])
 box(x-7,y-22,5,1,brass[5])
 for(const i of [-12,12]){
  box(x+i-1,y-30,3,6,ink)
  box(x+i,y-29,1,4,brass[3])
  dot(x+i,y-29,brass[5])
 }
}

// A rotating lamp throws a short fan of warm light to each side.
const rays=['#ffe78406','#ffe78410','#ffe78420','#ffe78439','#ffef9250','#fff4aa62']
function lantern(g,x,y,t,stage,night){
 const {box,ellipse,grid,dot}=g
 const phase=t*1.65,beam=round(4*Math.cos(phase)),turn=Math.abs(Math.cos(phase))
 if(night){
  const reach=round(9+turn*13)
  for(let i of [-1,1]){
   for(let a=9;a<=reach;a++){
    const u=x+a*i,v=y+round(a*i*.18*Math.sin(phase))
    const d=Math.min(5,Math.floor((reach-a)/2)),r=round(a/4)
    box(u,v-r,1,r*2+1,rays[d>>1])
    box(u,v-1,1,3,rays[d])
    dot(u,v,rays[d])
   }
  }
 }
 ellipse(x,y+4,10,4,ink)
 ellipse(x,y+3,9,4,red[1])
 ellipse(x,y+3,8,3,brass[3])
 box(x-9,y-6,19,11,ink)
 box(x-8,y-5,17,9,red[2])
 ellipse(x,y,7,5,brass[2])
 box(x-6,y-3,13,7,brass[3])
 ellipse(x+beam,y,4,4,brass[4])
 ellipse(x+beam,y,3,4,brass[5])
 for(let i of [-2,0,2])box(x-6,y+i,13,1,night?'#ffec92':brass[4])
 box(x+beam-1,y-3,3,7,'#ffffe7');box(x+beam-2,y-1,5,3,'#ffffe7')
 for(let i of [-8,-5,5,8]){
  const u=x+i
  box(u-1,y-5,2,10,Math.abs(i)===8?ink:brass[1])
  box(u,y-5,1,10,Math.abs(i)===8?brass[2]:brass[4])
  box(u-1,y+3,3,2,brass[1]);box(u-1,y+3,2,1,brass[4])
 }
 box(x-5,y+5,10,1,brass[5])
 // Sloping enamel cap with a red feather in the empty mounting.
 grid(x-12,y-11,[
  '........kkkkkkkkk........',
  '......kkofllllfeskk......',
  '....kkoyllofffoeevrkk....',
  '..kkoyllfoffffeoeevvrkk..',
  '.koyllffoffffeeeoeeevvrk.',
  'kgylllloffffeeeeeoevvrrsk',
  'ksogyyyygggggggggggoooosk',
  '.kkrrsssooooossssssrrrkk.',
  '...kkkkkkkkkkkkkkkkkkk...'
 ],crest)
 if(stage===2){
  grid(x-6,y-18,[
   '...........kk','.........kkfk','.......kkllfk','.....kkylffk.',
   '....kyllffk..','....klfeek...','.....kofvk...','.....rgrk....','....rggor....'
  ],crest)
 }
 dot(x-10,y-5,brass[5])
}

const prism=[
 '......d......',
 '.....dcd.....',
 '....dacib....',
 '...ddaciib...',
 '..ddaaciitb..',
 '.ddaccaiittb.',
 '.dacccaccitb.',
 'daaiiaaaiittd',
 'dciaaaaaaaitd',
 'dbitiaaaittbd',
 '.dbiicatitbd.',
 '.dbiicatitbd.',
 '..dbicaitbd..',
 '...dbiaibd...',
 '....dbibd....',
 '.....dbd.....',
 '......d......'
]
const shard=[
 '...d...','..dcd..','.dactd.','daacitd','dcaaaid','dbiattd','.dicbd.','..dbd..','...d...'
]
function crystal(g,x,y,t,big,night){
 if(night){
  g.ellipse(x,y,big?9:6,big?10:6,'#69f8fd32')
  g.ellipse(x,y,big?7:5,big?8:5,'#90ffff40')
 }
 g.grid(x-(big?6:3),y-(big?8:4),big?prism:shard,crest)
 if(big){
  const u=x+round(Math.sin(t*1.65)*2)
  g.box(u,y-4,1,9,blue[5])
  g.box(u-3,y,7,1,blue[5])
  g.dot(x-3,y-4,blue[5])
  if(Math.cos(t*2.5)>.12)glint(g,x-4,y-3,blue[4])
 }
}

// The orbit is split at its nodes. The rear half passes behind the gem,
// the front half masks its lower facets, with a planet on each meridian.
function orbit(g,x,y,t,front,big){
 const r=big?18:14,rise=(big?7:4)*Math.sin(t*.8-.8)
 const phase=t*1.1,depth=big?6:4
 const pos=a=>[x+round(r*Math.cos(a)),y+round(rise*Math.cos(a)+depth*Math.sin(a))]
 const side=front?1:-1
 const points=Array.from({length:19},(_,i)=>pos(i*side*Math.PI/18))
 // Complete the outline before adding highlights at segment joins.
 for(let w=2;w>=1;w--)for(let i=0;i<18;i++){
  const [u,v]=points[i],[p,q]=points[i+1]
  const colour=w===2?(front?brass[0]:ink):brass[front?(i>8?4:3):2]
  g.line(u,v,p,q,colour,w)
 }
 for(let j=0;j<(big?4:2);j++){
  const a=phase+j*Math.PI/(big?2:1)
  if((Math.sin(a)>=0)!==front)continue
  const [u,v]=pos(a)
  if(j%2)glint(g,u,v,brass[4])
  else{
   g.ellipse(u,v,2,2,ink);g.ellipse(u,v,1,1,j?red[3]:brass[3])
   g.box(u-1,v-1,2,1,brass[5]);g.dot(u+1,v+1,brass[1])
  }
 }
}
function sphere(g,x,y,t,big,night){
 const {grid,box,dot,line}=g
 if(big){
  // Fixed celestial meridian with an engraved rim and a north pointer.
  for(const i of [-1,1]){
   const arc=[[0,-11],[5,-10],[9,-7],[12,-3],[12,3],[8,8],[5,10]]
   for(let j=1;j<arc.length;j++){
    const [u,v]=arc[j-1],[p,q]=arc[j]
    const a=x+i*u,b=x+i*p
    line(a-1,y+v-1,b-1,y+q-1,ink,3)
    line(a,y+v,b,y+q,brass[i<0?4:2])
    if(j<5)dot(b,y+q,brass[5])
   }
   box(x+i*12-1,y-2,3,5,brass[1])
   box(x+i*12-1,y-2,2,4,brass[3])
   dot(x+i*12-1,y-2,brass[5])
  }
  grid(x-3,y-14,['...k...','..kyk..','.kywgk.','kywawok','.kgcok.','..kok..','...k...'],crest)
  if(night)g.ellipse(x,y,11,10,'#28589380')
 }
 orbit(g,x,y,t,false,big)
 crystal(g,x,y+round(Math.sin(t*2.2)),t,big,night)
 orbit(g,x,y,t,true,big)
 if(big){
  for(let i of [-1,1]){
   const pulse=Math.cos(t*2.7)*i,u=x+17*i,v=y-8+round(Math.sin(t*1.8+i))
   if(pulse>0)glint(g,u,v,blue[4])
   else dot(u,v,blue[4])
   if(pulse<-.4)glint(g,u-i*3,y+8,brass[4])
  }
 }
}

export function beacon(g,x,y,stage=0,t=0,night=false){
 x=round(x);y=round(y)
 basin(g,x,y,t,stage>0)
 if(stage===0){
  // Unraised altar. The central crystal is kept when the first course goes up.
  for(const i of [-1,1]){
   const u=x+12*i
   g.poly([u-3,y-4,u-3,y-16,u,y-21,u+3,y-16,u+3,y-4],stone.b,ink)
   g.box(u-2,y-15,2,11,stone.m)
   g.box(u-3,y-10,7,3,brass[1])
   g.box(u-3,y-10,6,1,brass[4])
   glint(g,u,y-15,blue[4])
  }
  g.box(x-9,y-10,19,10,ink);g.box(x-8,y-9,17,8,stone.b)
  for(let i of [-7,7]){g.box(x+i-1,y-9,3,8,brass[1]);g.box(x+i-1,y-8,1,7,brass[4])}
  g.ellipse(x,y-10,11,4,ink);g.ellipse(x,y-11,10,3,brass[3])
  g.ellipse(x,y-11,8,2,blue[0]);g.ellipse(x,y-11,6,1,blue[3])
  glint(g,x,y-5,blue[4])
  crystal(g,x,y-22+round(Math.sin(t*2)),t,true,night)
  return
 }
 tower(g,x,y,stage)
 gallery(g,x,y,stage)
 if(stage===1){
  crystal(g,x,y-31+round(Math.sin(t*2)),t,false,night)
  return
 }
 lantern(g,x,y-31,t,stage,night)
 if(stage>2)sphere(g,x,y-(stage===4?47:46),t,stage===4,night)
}

// Small silhouettes are drawn at inventory resolution. The red belt,
// split lantern and turquoise spillways survive at a single pixel each.
const foundation=[
 '...kggyyggosk...',
 '..kroggggggork..',
 '...kkddddddkk...',
 '....kqqpppsk....',
 '...kqpyyggpsk...',
 '.gykqgbbdgpskgg.',
 '.orkpybtbgpskor.',
 '.ikqpodcdopsekt.',
 'kackpodbdopsbick',
 'kbbkkddddddkbbbk',
 '.kbbbppppssbbbk.',
 '..kkkkkkkkkkkk..'
]
const cap=[
 '......kkk......',
 '....kgyffek....',
 '..kgyleffeevk..',
 '.kgggggggooosk.',
 '..krowwwyyork..',
 '..krogywygrrk..',
 '..kroywwygork..',
 '.koyyyyyyggook.'
]
const mini=[
 '...d...','..dcd..','.dactd.','dcaaaid','.diitd.','..dbd..','...d...'
]
export function beaconIcon(g,x,y,stage=4){
 x=round(x);y=round(y)
 if(stage===0){
  g.grid(x-6,y-10,prism,crest)
  g.grid(x-9,y-2,[
   '.dk.............kd.','kcb.............bck','kib.............bik',
   'kbgoyg.......gyogbk','kdbkooyyggggooskbdk','kdbbkdbttttbdkbbbdk',
   'kbbkkbbbbbbbbkkbbbk','kkyorggggggggroygkk','.kdgsbbbcbbbbsogdk.',
   '.ktttdbcaacbdttttk.','..kbbdddddddddbbk..','....kkkkkkkkkkk....'
  ],crest)
  return
 }
 g.grid(x-8,y-2,foundation,crest)
 if(stage===1){
  g.grid(x-7,y-5,['..kkk.....kkk..','kgyttttiiittogk','koiccccaaaiitok','ksogyyyyygggork'],crest)
  g.grid(x-3,y-10,mini,crest)
  return
 }
 g.grid(x-7,y-7,cap,crest)
 g.grid(x-4,y+1,['lyllffeev','vfeeeevvv'],crest)
 if(stage===2){
  g.grid(x-1,y-10,['.....kk','...klfk','.kylek.','kofek..','kosk...'],crest)
 }else{
  g.grid(x-9,y-10,[
   '...........ggggyyk','.......goosk.....o','..kggook.........g',
   '.ko..............y','kg.............ygk','ko........gyyygk..','koyyygggggk.......'
  ],crest)
  g.grid(x-3,y-10,mini,crest)
  if(stage===4){
   glint(g,x-8,y-9);glint(g,x+8,y-3)
   for(let i of [-1,1])glint(g,x+i*8,y+2,blue[4])
  }
 }
}
