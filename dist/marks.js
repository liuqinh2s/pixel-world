import {surface,paint} from './pixels.js'
import {figure} from './avatar.js'

// Miniature field guide. A pale keyline keeps the camp visible in the woods.
const palette={
 x:'42cde3',n:'aaeffb',k:'412939',b:'794032',o:'b66b3a',a:'e69043',y:'ffd462',c:'fff2b0',w:'fffbe5',
 g:'396038',m:'618733',l:'9ab638',h:'dae555',p:'246154',t:'358468',j:'61aa65',
 r:'af3040',s:'eb4330',f:'ff8350',i:'99bdc9',u:'52617b',d:'30334c',v:'7585a0',z:'443139'
}
const shapes={
 lodge:'.....kk...../....ksfk..k./...ksysfkkk./..kscyysffk./.krfffffsrsk/krrkkssrrrkk/.kyyycyyyyk./.kwxkttkiwk./.kyckppkcyk./.kkokppkokk./.kkkkiikkkk.',
 chest:'..kkkkkkk/.kyaayyyak/koyyyyoaook/kbbwwwoabbk/kyooiioooyk/kabbbbbboak/.kkkkkkkkk',
 cellar:'.kkkkkkkk./kwiiwwiikw/kwiwiiiiwk/kbbbbbbbbk/kiooowoook/kbbbioobak/.kkkkkkkk.',
 vault:'.kkkkkkkkkk/.kiuuuvviuk/kiiyyyyyiiik/kuoooioooouk/kuukkckkuukk/kioobwooboik/kubbbibbbbuk/.kkkkkkkkkk',
 altar:'.....kk/....kwik/...kiiwik/..k.kwik.k/..kikukkik/...kiiik/.kkduuudkk/kiivvvvvviik/.kkkkkkkkkk',
 rack:'....kkk/..kkoyokk/.kyysyyyak/kkyswssaykk/.kaaysyyok/..kkkykkk/....kok/...kokok/..kok.kok',
 oak:'....kkk/...khllkk/..khhlmlk/.klhlmmlkk/khllmmlmlk/klmllmlmmmk/kmmgmmmgmgk/.kggmgmgkk/..kkbokkk/....bok/....kbk/...kbbbk',
 maple:'.....k/....kfk/....kyfk/..kkfyakk/..kffyfak/.kfyfaafsk/kfaafsafssk/.ksassssrk/.kssrsrrrk/..krkkbkk/....kbok/.....kbk/....kbbk',
 birch:'...kkk/..khhlk/..khlmk/.khlmlmk/klmlggmk/.klmgmk/.kggmgk/..kkwk/...kwik/...kzk/...kwk/...kik/...kwk',
 pine:'.....k/....kjk/....ktk/...kjttk/..kjttppk/...kpptk/..kjtptpk/.kjtpppppk/..kppptpk/.kjtppptpk/kjptppppppk/.kkkkokkkk/....kbk/....kbk',
 grass:'.k...k../.klk.khkk/..khklk.k/.kklhlkklk/khkmlmmllk/.kmlgmlmk/..kgmgmk/...kkkk',
 reed:'..kk...kk/..kok.kok/..kok.kok/..kyk.kak/..kak.kok/k..k..gk../klkg.kmgk/..klgmlk/..ktpttk/.kiwwwwik',
 berry:'..kk..kk./.khlkkhlk/klmkfslmk/khksrkmmlk/kmmlgkfsrk/kfskmksrgk/krrkgmggk/.kkkkkkk',
 bush:'...kkk/.kkhlkkk/..klhllk/.khlmlmlk/klhmllmmmk/klmmgglgk/kmgmggggk/.kkkkkkk',
 mush:'...kkk/..kfssk/.kswwssk/kfssssfsk/kswrsswrk/.kkccikk/...kwik/...kcck/...kkk',
 flower:'..kwk/kkwcwkk/kwcycwk/kkwcwkk/..kwk/.k.g.kk/klkgklk/.kgmgk/...k',
 sapling:'....kkk/.kkkhlk/khlklmk/klmgkk/.kkgk/..kbk/..kok/.kggk',
 rock:'.....kkk/..kkkwiik/.kwiiivvkk/kiiivuvvvk/kivvukvvukk/kvvudkuiivk/kuuudkuuuuk/.kkkkkkkkk',
 stone:'..kkk./.kwivk/kiivuk/kvuuuk/.kkkk',
 twig:'.......kk/....k.koak/....kokbk/.kk.koak/.koobak/..kaok/..kok./.kbk/..k',
 stump:'..kkkkk/.kyccyak/..kcyyk/..kbobk/..kbbok/.kbkbobk/kkboobbk/.kkkkkkk',
 tent:'.......kk/......ksk/.....krk/....kkk/....kyakk/...kcyyakk/..kcykyaok/..kykbyaook/.kcykddkaobk/.kykddkaoobk/kcykddkyooobk/kakkddkaobbkk/kkk.k.kkkkkkk',
 fire:'......k/.....kfk/.....kfk.k/...kkkskkfk/.kkfsyyfssk/.kssyycyfrk/.krsywcyrrk/..krfyyrkk/.kikkrrkvik/kwiukkkkvuk/.kkkwiikkk/....kkk',
 lamp:'.....kkk/....kwck/.....kk/....kok/...kbbbk/..kokkkok/..kaayyak/..kywwcyk/..kywwcyk/..kayyyak/..kbbboak/...kkkkk/....kyk',
 pot:'.....ww/...w.w/....w../...kkkkk/..kkvvvkk/kkiiiiiivkk/kukvvvvvkkk/.kiuddddk/.kvdvvvdk/..kuuuuk/..kokykkk/.kbkyfyobk/..kkrrkkk',
 bed:'...kk...kk/..khlk.klmk/..klmgkmkk/kkkggkglkkk/kayyyyccyak/kobbobobbbk/koahalyahbk/kobobobabbk/koyayayaobk/kbbbbbbbbbk/.kkkkkkkkk',
 ripe:'...kk..kk/..khmkklmk/..kllmlmk/.kffskfsrk/ksysyssysk/ksrfrsrrrk/kkrrkrkkak/koaboboabk/kayyyyyoak/.kkkkkkkk',
 bench:'..kkkkkkkkk/...kyyokkak/.kkbkkkbbkkk/kayyyyyyaaaok/kobbbboooobok/.kkkkkkkkkkk/..kak...kok/..kok...kbk/.kkbk...kkk'
}
shapes.ore_flint=shapes.rock
shapes.ore_gold='.....kkk/..kkkwcyk/.kwycyaakk/koycykbyyk/koccakcyook/kaaybyyobbk/kbbobkbbbbk/.kkkkkkkkk'
shapes.ore_ice='.....kkk/..kkkwnnk/.kwnnxinxk/knnxivnnxk/kixivknxvvk/kvvvukixvvk/kuuudkuuuuk/.kkkkkkkkk'
shapes.ore_gear='.....kkk/..kkkaook/.kyyokkakk/kyabbiibok/kaobiudibok/koobiidibok/kbbbkiibbbk/.kkkkkkkkk'
shapes.fungus=shapes.mush
shapes.shoot='...kk...k/.kklk.khk/.kjgkkhlk/..kgklmk/...kkgk/..kkbkk/.kobbobk/..kkkkk'
const rgb=Object.fromEntries(Object.entries(palette).map(([k,c])=>[k,'#'+c]))
Object.assign(shapes,{
 burrow:'..k...k../.klkkkgk./.kmookmk./kakdddkkk/kodddddok/.kboobok./..kkkkk..',
 hive:'...kkk.../..kmokk../.kayyakk./kayyyyaak/kboooobok/kayyykyok/.kaookak./..kyyak../...kkk...',
 apiary:'...kkk.../..khlmk../.khllmgk./kgggggggk/.kcyyyak./.kbooobk./.kykkkak./.kkkkkkk./..k...k..',
 web:'k...k...k/kk.kwk.kk/.kwiiiwk./.kiwkwik./kwikdkiwk/.kiwrwik./.kwiiiwk./kk.kwk.kk/k...k...k',
 moleHole:'...kkk.../..kiwok../.kvobbbk./kaokkkobk/kbkdddkbk/.koaaook./..kkkkk..',
 sprinkler:'....kkk/..kiwwk/..kivkk/.kiwwik/kiikkvik/kwkcykik/kikkkiik/.kivvik./.kk..kk.',
 pond:'..k...krk/.kmkkkrwk/kkltjjltk/kitjittik/kttiiittk/.kkkkkkk.',
 mudVent:'..krk..k./..kk..krk/...kkk.k./.kvuvuvk./kurdddrvk/kudduddvk/.kvvvvuk./..kkkkk..',
 plug:'...kkk.../..kwiuk../.kiiukvk./.kvuvvvk./kvukkkvuk/kuukvvvuk/kukuuuudk/.kkkkkkk.',
 cave:'...kkk.../..kwiuk../.kiivvuk./.kukkkuk./kvkdddkuk/kukdddkuk/kkdddddkk/.kkkkkkk.',
 lab:'..kkk.../.kyyyk../.kyiky.k/.kyyykkk/kaaaaayk/kokyykok/kkkoookk/kk....kk',
 campfire:'....kk./...kfk./.kkfykk/kfycyfk/.kfffrk/kbbkkbbk',
 cage:'.....kkk./....koyk./....kxak./.kkknkkk./kcnnxnnck/ktttttttk/.kyaayak./..kkkkk..',
 trap:'kkrrrfkk/kykkkkyk/kackkcak/kyaccayk/.kbyybk./..kkkk..',
 shellBed:'..kk.kk../.kwwkfck./kfwfwfwfk/kffrfrffk/.krfrfrk./..krfrk../..kaoak../...kkk...',
 pigHouse:'kk..kk.kk/kwkkfkkwk/.kwfsfwk./..kbybk../.kwfofwk./kwkoookwk/kkkoaokkk/..kbbbk../..kkkkk..',
 hareHouse:'..kk.kk../..klkhk../..kkgkk../.kwnnnxk./kwnnxnnxk/kxpgpgptk/kjlhlhljk/koaaaaoak/.kkkkkkk.',
 fishHouse:'..kk...../..ksfk.../..ka..kk./.kwnwnyk./kxwxwxwxk/.ko..kok./.ktnxxtk./koaaaaook/.kkkkkkk.'
})
const memo=new Map()
export const landmarks=['lodge','altar','cellar','vault','chest','rack','pigHouse','hareHouse','fishHouse','cave','plug','apiary','lab','campfire','sprinkler','trap','cage','bench','fire','tent','pot','lamp','bed','ripe']
export const markTypes=Object.keys(shapes)
export function mapSymbol(type){
 if(memo.has(type))return memo.get(type)
 const cells=shapes[type].split('/')
 const w=Math.max(...cells.map(s=>s.length)),h=cells.length
 const c=surface(w+2,h+2),g=paint(c)
 if(landmarks.includes(type))for(let j=0;j<h;j++)for(let i=0;i<cells[j].length;i++){
  if(cells[j][i]!=='.')g.box(i,j,3,3,'#fff2b6')
 }
 g.grid(1,1,cells,rgb)
 memo.set(type,c.canvas)
 return c.canvas
}
export function travellerPin(look){
 const c=surface(31,34),g=paint(c)
 for(const [r,color] of [[15,'#412333'],[14,'#ffefae'],[12,'#b85040']])g.ellipse(15,15,r,r,color)
 g.poly([9,27,15,33,21,27],'#452239')
 g.poly([10,26,15,31,20,26],'#ffeb93')
 const top=look.hat===3?39:look.hat===2||look.hat>=4?35:32
 figure((x,y,col)=>{
  const v=y+top+Math.floor((41-top)/2)
  if(y<=-13&&x*x+(v-14)**2<154)g.dot(x+15,v,'#'+col)
 },look)
 return c.canvas
}
