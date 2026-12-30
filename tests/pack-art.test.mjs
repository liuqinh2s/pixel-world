import test from 'node:test'
import assert from 'node:assert/strict'
import {inventoryCanvas,gauge} from '../dist/icons.js'
import {backpack,packLayout} from '../dist/backpack.js'
import {sprite} from '../dist/objects.js'
import {recipes,itemOrder} from '../dist/game.js'

// A tiny integer RGBA buffer for the same fillRect / blit calls used by
// the icon painter in the browser.
class Bitmap{
 constructor(w,h){this.width=w;this.height=h;this.data=new Uint8ClampedArray(w*h*4)}
}
function surface(){
 const canvas={toDataURL:()=>'data:,'}
 canvas.getContext=()=>{
  const {width:w,height:h}=canvas
  let buffer=canvas.buffer=new Bitmap(w,h)
  return {
   canvas,createImageData:(w,h)=>new Bitmap(w,h),
   putImageData(o){buffer=canvas.buffer=o},
   getImageData(){return buffer},
   fillRect(x,y,dx,dy){
    const n=parseInt(this.fillStyle.slice(1),16)
    for(let j=Math.max(0,y);j<Math.min(h,y+dy);j++)for(let i=Math.max(0,x);i<Math.min(w,x+dx);i++)
     buffer.data.set([n>>16,n>>8&255,n&255,255],(j*w+i)*4)
   },
   drawImage(source,x,y,dx,dy,u,v,du,dv){
    const a=source.buffer.data
    for(let j=0;j<dv;j++)for(let i=0;i<du;i++){
     const X=Math.floor(x+(i+.5)*dx/du),Y=Math.floor(y+(j+.5)*dy/dv)
     const off=(Y*source.width+X)*4
     if(a[off+3])buffer.data.set(a.slice(off,off+4),((v+j)*w+u+i)*4)
    }
   }
  }
 }
 return canvas
}
function setup(t){
 const {document,ImageData}=globalThis
 Object.assign(globalThis,{document:{createElement:surface},ImageData:Bitmap})
 t.after(()=>Object.assign(globalThis,{document,ImageData}))
}

test('inventory art covers every recipe and resource and can be reused for dropped items',t=>{
 setup(t)
 for(const id of [...Object.keys(recipes),...itemOrder,'cube','bag','make','sod1','sod2','sod3','sod4','sod5','sod6']){
  const c=inventoryCanvas(id)
  assert.equal(c,inventoryCanvas(id))
  assert.equal(c.width,24)
  assert.equal(c.height,24)
  const alpha=c.buffer.data.filter((_,n)=>n%4===3)
  assert.ok(alpha.filter(x=>x===255).length>55,id)
  assert.equal(alpha[0],0,id)
  assert.equal(alpha.at(-1),0,id)
 }
 const bench=sprite('bench')
 assert.ok(bench.opaque(0,-10))
 assert.ok(!bench.opaque(-20,-30))
})

test('vital gauges keep the liquid at the bottom and change shape at low levels',t=>{
 setup(t)
 for(const id of ['hp','mind','food']){
  const canvas=gauge(id,1)
  assert.equal(canvas,gauge(id,1.5))
  assert.equal(gauge(id,0),gauge(id,-1))
  const image=level=>gauge(id,level).buffer.data
  const mask=level=>image(level).filter((_,n)=>n%4===3)
  assert.notDeepEqual(mask(1),mask(.15),id)
  assert.notDeepEqual(mask(.15),mask(.45),id)
  assert.notDeepEqual(image(.01),image(0),id)
  // Within a given shape, lowering the level changes just the middle band.
  const a=image(.85),b=image(.6)
  assert.deepEqual(a.slice(0,4*24*4),b.slice(0,4*24*4))
  assert.deepEqual(a.slice(4*24*13),b.slice(4*24*13))
  assert.notDeepEqual(a,b)
 }
})

test('HUD keeps touch targets and a clear player position in usable screen space',()=>{
 for(const [w,h] of [[296,620],[355,709],[366,820],[556,308],[727,322],[832,378],[892,400],[1180,730],[1339,912]]){
  const {cell,columns,rows,top,centered}=packLayout(w,h)
  assert.ok(cell>=44 && columns<=10 && rows>=1)
  assert.ok((columns+2)*cell+12<=w)
  assert.ok(top+(rows+1)*cell<h-cell)
  if(centered)assert.ok(top+(rows+1)*cell<=h/2-38)
  else assert.ok(columns*cell<=w/2-28)
 }
 assert.equal(packLayout(1180,730).columns,10)
})

test('touch carry between rows, paging and rotating preserve the equipped tool and slots',t=>{
 setup(t)
 const original=globalThis.getComputedStyle
 globalThis.getComputedStyle=()=>({paddingLeft:'10px',paddingRight:'10px',paddingTop:'10px',paddingBottom:'10px'})
 t.after(()=>{globalThis.getComputedStyle=original})
 const dom={},make=id=>dom[id]??={id,hidden:true,style:{setProperty(){}},lastElementChild:{},
  classList:{toggle(){},add(){},remove(){}},setAttribute(){},querySelector:()=>({}),setPointerCapture(){}}
 document.getElementById=make
 const slots=Array(27).fill('')
 slots[0]='wood';slots[1]='axe';slots[26]='stone'
 const data={slots,inv:{wood:105,axe:1,stone:3},kit:{axe:[{left:29}]}}
 let mode='axe',size=[320,640],saves=0
 const pack=backpack({state:()=>({data,mode}),coords:(x,y)=>[x,y],size:()=>size,
  select:id=>{mode=id},refresh(){},save(){saves++},discard(){assert.fail('unexpected drop')}})
 pack.layout();pack.toggle(true);pack.render()
 assert.match(dom.belt.innerHTML,/耐久 81%/)
 assert.equal(dom.bagPage.textContent,'1 / 3')
 const pos=i=>({...make('item'+i),dataset:{pos:String(i)},closest(){return this}})
 const from=pos(1),to=pos(6)
 document.elementFromPoint=()=>to
 const down={pointerType:'touch',pointerId:3,button:0,target:from,currentTarget:dom.belt,clientX:62,clientY:137,preventDefault(){}}
 const move={...down,clientX:118,clientY:195}
 dom.belt.onpointerdown(down);dom.belt.onpointermove(move)
 assert.equal(dom.dragItem.hidden,false)
 dom.belt.onpointerup(move);pack.render()
 assert.equal(saves,1);assert.equal(slots[6],'axe');assert.equal(slots[1],'')
 assert.match(dom.pockets.innerHTML,/pocket6"[^>]+pocket chosen/)
 dom.pageNext.onclick();pack.render()
 dom.pageNext.onclick();pack.render()
 assert.equal(dom.bagPage.textContent,'3 / 3')
 assert.match(dom.pockets.innerHTML,/碎石 ×3/)
 pack.use(26);pack.toggle(true);pack.render()
 assert.equal(dom.bagPage.textContent,'3 / 3')
 size=[844,390];pack.layout();pack.render()
 assert.ok(dom.pageNext.hidden)
 assert.match(dom.pockets.innerHTML,/pocket26"[^>]+pocket chosen/)
 assert.equal(slots[6],'axe');assert.equal(slots[26],'stone')
})
