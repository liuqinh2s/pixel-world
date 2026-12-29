// Draw the gunwales in two passes so the seated traveller stays inside the boat.
export function skiff(g,x,y,p,front){
 const {line,box,ellipse,poly}=g,r=p.flip?-1:1
 const point=(u,v)=>[x+r*u,y+v]
 const edge=(a,b,d,e,c,w=1)=>line(...point(a,b),...point(d,e),c,w)
 const shape=(pairs,c,outline)=>poly(pairs.flatMap(([a,b])=>point(a,b)),c,outline)
 const dark='#392536',walnut='#703729',amber='#d78237',sun='#ffdc88'
 if(!front){
  ellipse(x,y+6,19,5,'#12495999')
  if(p.walking)for(let q=0;q<3;q++){
   const v=(p.step*4+q*6)%18
   for(let j of [-1,1])edge(-14-v,j*(3+v*.28)+4,-11-v,j*(2+v*.28)+4,'#c1f6db')
  }
  shape([[-20,-5],[-9,-9],[9,-9],[23,-6],[14,4],[-15,3]],amber,dark)
  shape([[-16,-4],[-8,-7],[9,-7],[18,-5],[8,1],[-8,1]],'#854631',walnut)
  edge(-10,-4,-9,1,sun,2);edge(10,-4,9,1,sun,2)
  return
 }
 shape([[-21,-6],[-12,-2],[9,-2],[18,-4],[23,-7],[18,3],[10,7],[-11,7],[-17,4]],'#ac5329',dark)
 edge(-19,-4,-11,-1,sun,2);edge(-11,-1,10,-1,sun,2);edge(10,-1,21,-5,sun,2)
 edge(-15,2,-8,4,walnut);edge(-8,4,10,4,walnut);edge(10,4,16,1,walnut)
 edge(-11,2,10,2,'#ef9242')
 for(const u of [-13,-7,8,15])box(...point(u,1),2,2,walnut)
 const swing=p.walking?Math.round(Math.sin(p.step*2.5)*5):0
 edge(-2,-6,-13+swing,9,dark,3);edge(-2,-6,-13+swing,9,amber)
 edge(-11+swing,6,-15+swing,10,dark,4);edge(-10+swing,7,-14+swing,10,sun,2)
 edge(-9,8,9,8,'#7dc9be')
 if(p.walking)edge(-18+swing,13,-11+swing,13,'#ecffe1')
}
