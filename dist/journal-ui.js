import {pic} from './icons.js'
import {quests,badges,tracked,teamGoal} from './journal.js'
import {recipes,name} from './game.js'

const count=(b,q)=>Math.min(q[3],b.values[q[2]]||0)
export function missionButton(el,d,hidden){
 const b=d.stats.book
 if(!b||hidden){el.hidden=true;return}
 if(el.hidden)el.hidden=false
 const q=tracked(d),n=b.values.finished-Object.keys(b.claimed).length
 const id=(q?q[0]+count(b,q):'done')+'/'+n
 if(el.dataset.task===id)return
 el.dataset.task=id
 const label=q?q[1]:'全部任务完成'
 el.innerHTML=pic(q?q[4]:'star')+'<span>'+label+'</span>'+(q&&q[3]>1?'<b>'+count(b,q)+'/'+q[3]+'</b>':'')+(n?'<i>'+n+'</i>':'')
 el.setAttribute('aria-label','任务与成就 · '+label+(n?' · '+n+' 份奖励可领':''))
}
export function openJournal({sim,dialog,on,button,close,build,refresh}){
 const d=sim.data
 let trophies=false,selected=tracked(d)?.[0]||quests[0][0],scroll=0
 const $=id=>document.getElementById(id)
 function render(reset=false){
  const b=d.stats.book,pin=tracked(d),list=trophies?badges:quests,record=trophies?b.awards:b.done
  const pending=q=>!trophies&&record[q[0]]&&!b.claimed[q[0]]
  const q=list.find(q=>q[0]===selected)||list[0]
  const [id,title,,max,item,detail,reward,tab]=q
  const done=record[id],active=pin?.[0]===id&&!trophies
  const n=count(b,q),got=Object.keys(b.done).length-Object.keys(b.claimed).length
  const tabs='<div class="row journalTabs">'+button('任务　'+b.values.finished+' / '+quests.length,'missions',!trophies)+
   button('成就　'+Object.keys(b.awards).length+' / '+badges.length,'trophies',trophies)+'</div>'
  const rows=list.map(r=>{
   const [k,label,,limit,icon]=r
   const flag=pending(r)?'领奖':record[k]?'✓':pin?.[0]===k&&!trophies?'追踪':count(b,r)+'/'+limit
   return '<button data-entry="'+k+'" class="entry'+(k===id?' primary':'')+'" aria-pressed="'+(k===id)+'">'+pic(icon)+'<span>'+label+'</span><b class="'+(pending(r)?'prize':record[k]?'earned':'')+'">'+flag+'</b></button>'
  }).join('')
  const status=done?'第 '+done+' 天'+(trophies?'解锁':'完成'):active?'正在追踪':trophies?'尚未解锁':'进行中'
  const route=tab&&recipes[item]&&tab!=='wild'
  const actions=trophies?'':'<div class="row">'+(pending(q)?button('领取奖励','takeReward',true):done?'':active?'':button('追踪任务','pinTask',true))+
   (route?button('查看配方','recipeLink',active):'')+(got>1?button('全领 ×'+got,'claimAll'):'')+'</div>'
  const focus='<section class="objective"><div class="taskHead">'+pic(item)+'<div><strong>'+title+'</strong><small>'+(teamGoal(q)?'营地共享':'个人')+'　'+status+'</small></div></div>'+
   '<div class="taskScale"><span><i style="width:'+100*n/max+'%"></i></span><b>'+n+' / '+max+'</b></div><p>'+detail+'</p>'+
   (reward?'<div class="bounty">'+(b.claimed[id]?'已领取':'完成奖励')+pic(reward[0])+name(reward[0])+' ×'+reward[1]+'</div>':'')+actions+'</section>'
  dialog('任务与成就',tabs+'<div class="taskBook"><div class="entryList">'+rows+'</div>'+focus+'</div>','journal')
  const panel=document.querySelector('.entryList')
  if(reset){
   const chosen=panel.querySelector('.primary')
   panel.scrollTop=Math.max(0,chosen.offsetTop-panel.clientHeight*.32)
  }else panel.scrollTop=scroll
  panel.onclick=e=>{
   const entry=e.target.closest('[data-entry]')
   if(entry){scroll=panel.scrollTop;selected=entry.dataset.entry;render()}
  }
  on('missions',()=>{trophies=false;selected=tracked(d)?.[0];render(true)})
  on('trophies',()=>{trophies=true;selected=badges.find(q=>!b.awards[q[0]])?.[0];render(true)})
  if($('recipeLink'))on('recipeLink',()=>build(sim.benchNear(),tab,item))
  if($('pinTask'))on('pinTask',()=>{sim.trackQuest(id);close();refresh()})
  if($('takeReward'))on('takeReward',()=>{scroll=panel.scrollTop;sim.claimQuest(id);refresh();render()})
  if($('claimAll'))on('claimAll',()=>{
   scroll=panel.scrollTop
   for(const q of quests)if(pending(q))sim.claimQuest(q[0])
   refresh();render()
  })
 }
 render(true)
}
