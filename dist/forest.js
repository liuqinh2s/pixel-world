import {fieldObject,makeTree,colors} from './lake-art.js'
import {treeTypes} from './world.js'

// Four tones per variety, from the shade under the crown to the sunlit rim.
const greens=[
 '364635 557436 82a23d b3c842','354437 526a35 74953a a7be51',
 '3d4a36 607842 8eab4e ccdb65','475234 71803c a5b446 dede5d'
].map(colors)
const june=['263e38 415e36 6e8a35 9aa938','364331 475f33 647f35 9ca435'].map(colors)
const russet=['943827 c35224 e97b27 ffad35','9f4728 cd6929 f6922d ffc053','7e3526 af4527 da5d2a f88924'].map(colors)
const russetOak=['453538 665036 7e6935 9a7e3c','5b3626 97562b c58b35 e7b447','512b27 694332 885836 a9713c'].map(colors)
const snowy=['34445c 556d85 9bb3c9 dae7f4','334557 526979 98b7c0 dee9ed'].map(colors)
const fir=['263b3b 3b5640 668048 96ab52','26353b 375545 537046 73944f','3a3840 4e4d3a 83703a 937e43','27394a 416275 7f9db1 d6e5ea'].map(colors)
const plants=new Set(['berry','bush','grass','reed','stump','rock','wood','stone','wing','flower','twig','mush'])
export function fieldArt(t,v,season){
 if(plants.has(t))return fieldObject(t,v,season)
 if(!treeTypes.includes(t))return null
 let palettes=season===3?snowy:season===2?(t==='maple'?russet:russetOak):season===1?june:greens
 let colors=t==='pine'?fir[season]:palettes[v%palettes.length]
 if(t==='maple'&&season<2&&v%3===0)colors=russet[1]
 let scale=[.92,.83,.76,.95,.81,.87,.93,.72,.88,.55][v]
 return makeTree(t,v,colors,scale,season)
}
