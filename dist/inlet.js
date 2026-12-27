import {panorama} from './lake-art.js'
import {pic} from './icons.js'

// A separate view of the pier. Looking at the lake never advances a save or its weather.
export function waterfront({enter,fullscreen,reduced,look}){
 const panel=document.getElementById('inlet'),lake=document.getElementById('panorama')
 const ctx=lake.getContext('2d',{alpha:false}),weather=document.getElementById('vista')
 const play=document.getElementById('enter'),full=document.getElementById('expandLake')
 const skies=[['day','晴天'],['rain','雨天'],['night','星夜']]
 let start,previous,step=-1,water=0,dark=0,lastSky=-1,first=true
 const smooth=(x,s,e)=>{x=Math.min(1,Math.max(0,(x-s)/(e-s)));return x*x*(3-2*x)}
 function show(label){
  start=performance.now();previous=0;lastSky=-1;first=true;step=-1;water=dark=0
  play.textContent=label;panel.hidden=false;panel.parentElement.classList.add('on-lake')
  frame(start)
 }
 function updateSize(active){
  full.innerHTML=pic(active?'shrink':'expand')
  full.setAttribute('aria-label',active?'退出全屏':'横屏全屏')
 }
 function hide(){
  panel.hidden=true;panel.parentElement.classList.remove('on-lake')
  play.blur();weather.blur();full.blur()
 }
 function frame(now){
  if(panel.hidden||!first&&now-previous<1000/24)return
  const t=(now-start)*.001,phase=t%32
  const dt=Math.min(.1,(now-previous)*.001)
  previous=now
  if(step<0&&!reduced()){
   water=smooth(phase,5,7.8)*(1-smooth(phase,12,14.6))
   dark=smooth(phase,12,14.6)*(1-smooth(phase,22,25))
  }else{
   const turn=1-Math.exp(-dt*6.2)
   water+=((step===1?1:0)-water)*turn
   dark+=((step===2?1:0)-dark)*turn
  }
  const id=dark>.47?2:water>.46?1:0
  if(id!==lastSky){
   lastSky=id
   const [icon,title]=skies[id]
   weather.innerHTML=pic(icon)+'<span>'+title+'</span>'
   weather.setAttribute('aria-label','船屋 · '+title+'，切换景色')
  }
  if(!reduced()||first||Math.abs(water-(step===1?1:0))>.001||Math.abs(dark-(step===2?1:0))>.001){
   panorama(ctx,reduced()?1.1:t,water,dark,look())
   panel.style.setProperty('--sky','rgb('+[130-69*water-120*dark,198-114*water-181*dark,241-129*water-175*dark].map(Math.round).join(',')+')')
   panel.style.setProperty('--soil','rgb('+[154-26*water-133*dark,91-11*water-66*dark,46-3*water+4*dark].map(Math.round).join(',')+')')
  }
  first=false
 }
 function cycle(){step=(lastSky+1)%3;first=true}
 weather.onclick=cycle;lake.onclick=cycle
 play.onclick=enter;full.onclick=fullscreen
 return {show,hide,frame,updateSize}
}
