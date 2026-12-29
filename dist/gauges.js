import {surface,paint,border,dark} from './pixels.js'

// These masks are painted from dark to light. A second palette behind the
// liquid keeps the unfilled part of each organ readable against the terrain.
const masks={
 hp:[
  '...44444....44444',
  '..4444334..4444334',
  '.445553334444333332',
  '44553333334333333332',
  '45533333333333333332',
  '45333333333333333321',
  '43333333333333333321',
  '43333333333333333221',
  '33333333333333332221',
  '.333333333333332221',
  '..3333333333332221',
  '...33333333332221',
  '....223333332221',
  '.....2223322221',
  '......22222221',
  '.......222221',
  '........1221',
  '.........11'
 ],
 food:[
  '......4444',
  '......4532',
  '......4532...44444',
  '......4432.44433334',
  '......43324445533332',
  '......43332455333332',
  '.......4333253333332',
  '........433333333321',
  '.........32333333321',
  '..........2333333221',
  '..........2333333221',
  '.........3333333221',
  '........33333333221',
  '...444443333333221',
  '..445533333333221',
  '.443333333332221',
  '.43221122222211',
  '.4321..11111',
  '.3221'
 ],
 mind:[
  '......444..444',
  '...44455312345444',
  '..4455333123333554',
  '..4533233123323332',
  '.443332331233233334',
  '45533223121332233542',
  '45322233312333322232',
  '43333333212333233331',
  '.334333221233223432',
  '44433222312332223332',
  '45332233312333322332',
  '43332333211233332321',
  '.2322333211223332221',
  '.332332221122233221',
  '..23322311.1223321',
  '...223321...12211',
  '....1111....2321',
  '.............221',
  '.............121'
 ]
}
const tones={
 hp:['#842039','#d52b40','#fa4741','#ff8d78','#fff7c8'],
 food:['#94402c','#da6824','#ffa824','#ffdb60','#fffbd0'],
 mind:['#63376c','#a457a6','#ec8bce','#ffbadc','#fff1ed']
}
const glass={
 hp:['#482136','#703345','#884356','#e48889','#ffdfbd'],
 food:['#47283b','#704139','#895542','#df9451','#ffde94'],
 mind:['#352441','#503751','#74507c','#bb90bd','#ffd4dc']
}
// A fissure grows down the middle before the two lobes pull apart.
const crack=[10,10,10,10,9,9,8,8,10,11,12,11,10,9,9,10,10,10]
function deform(id,x,y,k,state){
 if(!state)return [x,y,k]
 if(id==='hp'){
  const right=x>=crack[y]
  if(state===1){
   if(y<9&&x===crack[y])return
   if(y<10&&x===crack[y]-1)k=2
  }else{
   if(x===crack[y]||x===crack[y]-1&&y<15)return
   x+=right?1:-1
   if(right)y++
  }
 }else if(id==='food'){
  // A starved pouch folds inwards. Keep the inlet and outlet in place.
  if(x>=10&&y<15)x-=Math.min(x-10,state*(y>6&&y<12?2:1))
  if(x>=10&&y===6+state*2)k=1
 }else{
  if(x>=10){x++;y+=state-1}
  else{x--;if(state===2)y=Math.max(2,y)}
 }
 return [x,y,k]
}
const cache=new Map()
export function gauge(id,ratio){
 if(id==='hunger')id='food'
 const rows=masks[id],value=Math.max(0,Math.min(1,Number(ratio)||0)),level=value===0?0:Math.max(1,Math.round(value*rows.length))
 const state=value<=.2?2:value<=.5?1:0
 const key=id+':'+level+':'+state
 if(cache.has(key))return cache.get(key)
 const c=surface(24,24),{dot,line}=paint(c)
 const top=id==='hp'?3:2,water=top+rows.length-level
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
  if(rows[j][i]==='.')continue
  const cell=deform(id,i,j,+rows[j][i],state)
  if(!cell)continue
  const [a,b,t]=cell,x=2+a,y=top+b
  const wet=value>0&&y>=water
  const color=wet?tones[id]:glass[id]
  const shine=wet&&y===water&&level<rows.length&&t>=2
  dot(x,y,color[(shine?Math.max(4,t):t)-1])
 }
 if(state===2){
  if(id==='food'){
   line(4,9,6,10,'#ffce5a');line(3,13,6,12,'#ffce5a')
   line(21,10,22,9,'#ffce5a');line(21,12,22,13,'#ffce5a')
  }else if(id==='mind'){
   line(4,19,4,21,'#ffd3f3');line(3,20,5,20,'#ffd3f3')
   line(19,1,19,3,'#ffd3f3');line(18,2,20,2,'#ffd3f3')
  }
 }
 border(c,dark)
 cache.set(key,c.canvas)
 return c.canvas
}
