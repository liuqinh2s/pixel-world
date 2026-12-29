// Palettes and grip-relative cels, drawn underneath the thumb of the live sleeve.
const colors={k:'382336',d:'464059',s:'52708a',v:'a2c6d2',w:'fffce2',m:'824138',a:'c97a43',o:'f5ac56',h:'ffdc7e',r:'de4631',t:'bf7245',b:'398eaa',c:'70ccdf',f:'65a74c',g:'30665b'}
const heads={
 axe:[-3,-3,'..kkkk.k/.kmomkkvk/kmmomvvvk/.kmomsvvwk/..kmksvvwk/...k.ksvwk/......kkk'],
 pick:[-6,-3,'.....kkk/...kkmokkk/.kkvvvovvvkk/kwvvssmssvvwk/kvskkk.kkksvk/ksk.......ksk/kk.........kk'],
 shovel:[-4,-4,'...kkk/...kmk/.kkmookk/kwvvovvvk/kwvvsvvvk/kwvvsvvsk/.kwvvvsk/..kwvsk/...kkk'],
 bench:[-5,-5,'..kkkkkkkkkkk/.khhooohhhooak/koooaaaoooaatk/ktaaammttaammk/.kkokkkkktakk/..kok..kkotk/..kmkkkaomkk/..kk..kkkmk/........kk'],
 boat:[-6,-4,'.........kkk/kk...kkkkhok/khkkkhoaoak/kaohhommakk/.kmmmaook/..kaaamkk/...kkkk'],
 study:[-3,-6,'..kkkkkkk/.kgfffgkak/kgffhhfkak/kgfwhhfkak/kgfffffkak/kgfffggkwk/kgfggkkhwk/kkkwhhhkk/.kkkkkk'],
 torch:[-3,-5,'..kkk/.khhok/khottok/koaamak/kmttaak/.khhok/.kmmmk/..kkk']
}
export const canCarry=id=>Object.hasOwn(heads,id)||id==='can'||id==='rod'
export function carry(stamp,put,f,id,time,lit=false){
 const [x,y]=f.hand,sway=f.swing||0
 const line=(a,b,u,v,col)=>{
  const n=Math.max(1,Math.abs(u-a),Math.abs(v-b))
  for(let i=0;i<=n;i++)put(x+Math.round(a+(u-a)*i/n),y+Math.round(b+(v-b)*i/n),colors[col])
 }
 function shaft(a,b,u,v){
  for(let [i,j]of [[0,1],[0,-1],[1,0],[-1,0]])line(a+i,b+j,u+i,v+j,'k')
  line(a,b,u,v,'o')
 }
 if(id==='can'){
  stamp(x-3,y-1,'..kkk.......kk/.khhhk.....kwk/kak.kak...kck./kkwwwkk..kbk../kcccccdbkbk.../kwcbbbdcbk..../kwcbbbdbk...../kbcbbbdbk...../kbbdddbk....../.kkkkkk',colors)
  return
 }
 if(id==='rod'){
  const reach=14+sway,pull=Math.round(1.4*Math.sin(time*3.5))+sway
  shaft(-2,2,7,-12);line(7,-13,reach,-17,'k');line(7,-12,reach,-16,'h')
  line(reach,-17,reach+pull,-8,'w')
  stamp(x+reach+pull-1,y-9,'.k./krk/kwk/.k.',colors)
  stamp(x-1,y+1,'.kk./khok/kmak/.kk.',colors)
  return
 }
 let u=4,v=1
 if(id==='pick'||id==='axe'||id==='torch'){
  u=(id==='torch'?5:7)+sway;v=id==='torch'?-9:-10
  shaft(-2,3,u,v)
 }else if(id==='shovel'){shaft(-5,-3,8+sway,4);stamp(x-8,y-6,'..kk./.khok/koamk/kkmk./.kk',colors);u=8+sway;v=4}
 else if(id==='study'){u=3;v=0}
 const [dx,dy,rows]=heads[id]
 stamp(x+dx+u,y+dy+v,rows,colors)
 if(lit&&id==='torch'){
  const frame=Math.floor(time*9)%4
  const flames=['...r../...ro./..roo./.rohor/rhohor/rhwwho/.ohho.','..r.../..rr../..ror./.rooor/rohhhr/ohwwho/.ohho.','....r./...ro./..roo./.roho./rohhhr/ohwwho/.ohho.','..r.../..ro../.roo.r/.rooor/rohhhr/rhwwho/.ohho.']
  stamp(x+u-3,y+v-10,flames[frame],{r:'e84e1e',o:'ff9026',h:'ffdf42',w:'fff9c2'})
  if(frame===1)put(x+u-1,y+v-13,'ffd34f')
 }
}
