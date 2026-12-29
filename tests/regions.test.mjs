import test from 'node:test'
import assert from 'node:assert/strict'
import {generate,N,R,key,xy,cell,at,pathTo,pass,put,migrateMap} from '../dist/world.js'
import {loadData,saveData,newGame} from '../dist/game.js'

// Use cardinal connectivity: diagonal-only contacts cannot join two regions.
function flood(start,seen,ok){
 const q=[start]
 seen[start]=1
 for(let i=0;i<q.length;i++){
  const k=q[i],x=k%N
  function visit(j){
   if(!seen[j]&&ok(j)){seen[j]=1;q.push(j)}
  }
  if(x>0)visit(k-1)
  if(x<N-1)visit(k+1)
  if(k>=N)visit(k-N)
  if(k<N*(N-1))visit(k+N)
 }
 return q
}
test('six broad land habitats, open river outlet and reachable starter tools',()=>{
 assert.equal(N,217)
 for(const seed of [1,2,77,731,87820,153685,197595,201986,967439]){
  const w=generate(seed),seen=new Uint8Array(N*N),largest=Array(7).fill(0)
  for(let k=0;k<seen.length;k++)if(!seen[k]){
   const g=w.tiles[k]
   const region=flood(k,seen,j=>w.tiles[j]===g)
   largest[g]=Math.max(largest[g],region.length)
  }
  for(const area of largest.slice(1))assert.ok(area>=1400,'contiguous core at seed '+seed)
  const water=flood(0,new Uint8Array(N*N),k=>!w.tiles[k])
  assert.ok(water.includes(key(-5,4)))
  const land=flood(key(0,0),new Uint8Array(N*N),k=>pass(w,...xy(k)))
  const supplies={grass:0,stone:0,twig:0},accessible=Array(7).fill(0)
  for(const k of land){
   accessible[w.tiles[k]]++
   const n=w.nodes[k]
   if(n&&n.t in supplies&&Math.hypot(n.x,n.y)<6)supplies[n.t]++
  }
  assert.equal(accessible[0],0)
  assert.ok(Math.min(...accessible.slice(1))>800)
  assert.ok(Math.min(...Object.values(supplies))>=3)
  put(w,1,0,'bench')
  assert.equal(pathTo(w,{x:0,y:0},1,0),null)
  assert.deepEqual(pathTo(w,{x:0,y:0},1,0,true),[])
 }
})
test('the inner 93x93 tiles and original resources of legacy maps stay unchanged',()=>{
 for(const [seed,counts,objects] of [
  [1,[4630,864,961,633,662,540,359],970],
  [731,[5623,881,339,803,258,373,372],614],
  [998,[5054,653,492,721,469,904,356],837]
 ]){
  const w=generate(seed,true),totals=Array(7).fill(0)
  let found=0
  for(let x=-46;x<=46;x++)for(let y=-46;y<=46;y++){
   totals[cell(w,x,y)]++
   if(at(w,x,y))found++
  }
  assert.deepEqual(totals,counts)
  assert.equal(found,objects)
 }
})
test('v1–3 remap buildings, edits, fog and ecology without regrowing harvested nodes',()=>{
 const old=(x,y)=>(y+46)*93+x+46
 const tent={x:1,y:0,t:'tent'}
 for(const v of [1,2,3]){
  const raw={seed:731,v,home:old(1,0),seen:Array(93*93).fill(0),nodes:{[old(1,0)]:tent},edits:{[old(-3,-4)]:7}}
  raw.seen[old(46,-46)]=1
  const out=migrateMap(raw)
  assert.ok(out.legacy)
  assert.equal(out.seen[key(46,-46)],1)
  assert.equal(out.seen[key(R,-R)],0)
  assert.equal(out.home,key(1,0))
  assert.deepEqual(out.nodes[out.home],tent)
  assert.equal(out.nodes[key(-2,-1)],undefined)
  assert.equal(out.edits[key(-3,-4)],7)
  assert.ok(Object.values(out.nodes).some(o=>Math.abs(o.x)>46))
  assert.equal(migrateMap(out),out)
 }
 const source=JSON.parse(saveData(newGame(731)))
 Object.assign(source,{v:3,delta:false,home:old(1,0),seen:Array(93*93).fill(0),nodes:{[old(1,0)]:tent},edits:{[old(3,1)]:0}})
 source.eco.cuts[old(3,1)]={water:42}
 source.eco.holes[old(-3,1)]=27
 source.eco.soil[old(-4,2)]={wet:42}
 source.eco.shoals[old(-3,1)]=30
 const d=loadData(JSON.stringify(source))
 assert.ok(d.w.legacy)
 assert.equal(cell(d.w,3,1),0)
 assert.equal(d.w.eco.cuts[key(3,1)].water,42)
 assert.equal(d.w.eco.holes[key(-3,1)],27)
 assert.equal(d.w.eco.soil[key(-4,2)].wet,42)
 assert.equal(d.w.eco.shoals[key(-3,1)],30)
 assert.deepEqual(loadData(saveData(d)),d)
})
