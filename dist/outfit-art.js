// Inventory cels use a single light at the upper left. Keep one blank pixel
// around each silhouette for the inventory's outer keyline.
const ink = {
 k:'312036',b:'653038',r:'984532',t:'c86b32',o:'ed9642',y:'ffc95a',h:'ffe990',w:'fff6d7',
 d:'383550',j:'554c6a',n:'547496',a:'88a7bd',i:'bddee2',z:'e6ffed',
 g:'19454b',e:'246b59',u:'35985c',c:'8bbe4b',l:'d2e565',
 q:'244b73',m:'257ea1',x:'3cbbae',v:'91ead1',
 R:'86213c',S:'c7323e',F:'ff6248',P:'ffae94',N:'ffd4a2',
 V:'532453',D:'79377b',B:'b75399',M:'ff81b4',A:'ecc4fd'
}
const palette=Object.fromEntries(Object.entries(ink).map(([k,v])=>[k,'#'+v]))
const cels={}
function item(id,pixels){
 const rows=pixels.split(' '),w=Math.max(...rows.map(row=>row.length))
 cels[id]={rows,x:Math.floor((24-w)/2),y:Math.floor((24-rows.length)/2)}
}

// Weapons — knotted heartwood, knapped flint, beaten copper and bog spine.
item('club',
 '.............royyt ............ohwyyor .........b.tyyotrotr .........byoorrotrtr ..........yotrtootrbb .........orotyyrtrrb ........yottroyotrb .......oyrtobrttrb ......oytroyotrrb ......yotoyttrrb .....oyootrrbb .....rtttrbb ....FPFrrbb ...yrrSFR ..yorrrR .yorb .otb yorb ytb .b')
item('spear',
 '....................a ..................aii ................aiiza ..............aiizian ............aiiziaain ..........izzziiananj ...........iziaannjnd ..........naiaannjnd .........ooyannjnd ........rtyhyjndd ........yrrtyjd .......yoryrrtSFS ......yorb...R.SFSS .....yorb.......RRFS ....yorb..........RS ...yorb ...orb ..otb .yob .yrb tob orb')
item('sabre',
 '...................w ..................wh .................why ................whyo ..............whhyo .............whhyot ............whyootr ...........whyottr ..........whyotrt .........whyotrt ...hy...whyotrt ..yhyk.whyotrt ...otyhyotrtr ....otkyrtrb .....tvxkbb ....urtxkoo ...qmtk.yhyyo ..urtd...ott ..tmd......r .yhq yht orb')
item('thorn',
 '..........A.........A ........a.Ai....MM.iA .......iAMMBBMMMMBBBa ......AMBBDDDBBBDDBBBD ......MBDV..DDB..VDDBD ...AAiBD.....V.....VBD ...aMBD.......A.....BV .....DB.....iAMA...BDV .....MB....AMMBBMMBDV .....BB....DB.VDDBDV ...AABDV....VA..VV ....iMBD ....ytMBV ...yoytMV ...trtyrV ..ort..V .yrrb .ytb oyb yr .r')
item('sling',
 '.....bb...innb...rr ....rtb..iizaadb.tob ...tytb.nzaaajjb.ytb ...oytbbannndddr.otr ...oyrttyoooottb.orb ...yoobrrttrrbb.ttr ....roob.bbbbrbotrb .....roottrb..roob .......rtoorttoob .........bryyyrrt .........byyhrrorb ........orrb..btorb .......orb.....btorb ......yob.......borb .....yyb........btr .....ytb.......borb ....rtrr.....rroyb .....yyooooooyytb ......rrttttrrb')
item('bow',
 '...oyt ...hyyoorr ...y.btthyo ..oy...bbyyo ...i.....byot ....i.....tyo .....i....roo ......i....qvm .......i....qvm ........i....qvm .........i....qvmtb ..........i....qoyyo ...........i....bbyyo ............i.....roo .............i....roy ..............i....tyo ...............i...ryo ................i..ror .................i.ry .................oyyo .................btr')
item('arrow',
 '...............nnnnnn ..............izzziin ...............ziiian ..............izaannn .............wyynana ............wyot..na ...........wyo.....n ..........hyo .........hyo ........hyo .......hyo ......hyo ....Fhyo ...FPyo ..FPFytS .FPFySFF SFFySFF SSySFS .ySSR o')

// The canvas pack has a round clasp. The trail pack carries a rolled bed.
item('pack',
 '.......rtttr ......tyhyytb ......or..brb ...egggggggggge ..eulcccccccccug .eulccuuucccuuueg .eclcucccuuuuuueg .eccccuuuuuuueeeg .euucuurrrouueeeg .euueeryhytreueeg .geeeerhyyrgeeeeg euggggbtorggggggug cucuuugbbbguuuuuec ueucllcccucuueegue eeuccuuuuuuuueegue eeucuuueeeeeeeegue geueeeeeeueeeeeggg .gggggggggggggggg ..btoooorttrrrrb ...bbbbrbrbbbb')
item('hauler',
 '...mxvmxvmxxxmxvxmq ..xvvbvvvvvvvbvvvxxq ..xvmbxxxxxxxbxxmqmq ..mmrbmmmmmmmrtmqxmq ...qqbqqqqqqqbbqqqq ...boyyyyoyyyyoor ..tyyyytoooooottrb ..tyotbttyyytrbtrb ..oyoyyrtoooryyrorb ..tooboryoottrotrrb .tbrrbtrrrrrbrtrrbo totrbbbbbbbbbbbbbroo yorroyyyoyyyooorrbyy otbrooyorbtotorrrbro rrbrttyrbbrrtorrrbrt orbtoottyhyoooortbrt ttborrttoootrrrrrbrb bbbrttrrrrrrrrrrbbbb ...bbbrbbbbbbbbbb ....rr........br')
item('bark',
 '...yotr......yotr ..ohytob....oyotr .hyyoootbbbrooooob tyotooroyyyorrooott otorbtoyooooryrbroo orbrrytotrtyotrtrtt .bbyryootroyotrtbb ...otyootroyotrr ...ybytorbtyrbtr ...otyootrtyottr ...rttootrtootrr ...brrrbbbyrrbbb ...oFSSSSyySSSRr ...ySSSSSyrSSSRb ...brrrrrbrrrbbb ...toyoorrotrtrb ...roootrbrrtorb ....brbrbbrbrbb')
item('scale',
 '....wy........yh ...whyy......yhy ..yotyygbbbbgtyyo .ymvvmoyyyyyoqxvmo yxvvxxqxyhyxqmxvxxo tmxxmqxvvmxvvxqmmmr .qmmqmxvmqmxvmqqmd ...qmqqmqxqqmqmq ...xvvxxxvvxvxmx ...mxvmqmxvmqxxq ...qmmqxxmqxxmqq ...vxqvvxqxvxqvx ...mxqmxmqmxmqmx ...gmmqmqyqmqqmg ...tyyyoyhyooyyo ...brrrbbybbrrrb ...xvvxxvvvxxvxq ...qmqmqqmqqmqmd ....d.d..d.d.d')
item('helm',
 '........bhrr ......brryhorrb ....roytoroytttr ...oyyootrbtoottb ..oyhotyttrbyrrtrb ..yhoottorrbtotttr .tyooottrrrbrttrrr .ortoootrrrbrtrrrb .brttrrrrrtbrtrrrb yhyyooooyyyyoooooort orrrrrtoryhorrtrrtrr bwoorbwbbhybbbwbboty .otrbdbbbbtbbbbbrtt .otrbd.........brot .rttb..........bttr .rotb..........btor .byt...........btyb ..b..............b')
item('miner',
 '.......rtyyyorr .....tyyrwwhytrrb ....yhyyrhyyttoorb ...yhyoorrttyyoorrb ..yhyoorrbbtooottrb ..yyoottrrnbbooottr .roootrrniiiabrrtrb .rbbbrrawhhwwabbbbr .nnanaawwwwhhwaanan .jjddjawwwzyyaqddjj .ttoytqvhhyovaqtootr tyhhhybqvvvvmbooooyyr oototrrbqqqqbrrrrrrrr .boorb.dddddddd.btor ..byot..........bto ...rb............b')
item('cowl',
 '........hhhh .......whwwhh .......wNNwNo ........oyyo ......hyyyyyoyy .....wNNNoooooyy ...whNNNootoooyyo ..hwNNoooroorooyot ..wNNoyyytrooottoo .hNNttoootrrtorrot .oNNoorotrrrooorrb .rotttbbbbrbrrrrrb .whhhNwNhhwhhhwNwwN whwwwwwwwwwwwNwwwNNo wNwhhwNwhhhNwhNhwNNy yNyoyNNoyNyoyyNyyoob .hNNtbtbbttbbbtttyy ..oyt...........toy ..oyt...........rty ...b.............b')

// Drops and field provisions.
item('hide',
 '...tor........rot ..oyhoort..roooyot .yhwyootttyyoooyot ottoyohhyyyyyyotttt troooyyooyyoyyyyotr .brtyyooyoooyyotrbb ..rotrooyooooororb ....byooyoootor ....rooyoooottt ....tyooyooottb ...ryoyoooottrtb ...tyyyoootrttrb ..tyyooooottyyotrb .tyyoyottooyoooytr .oyytrooooyyttrooot oyotb.rrttrrb.broyt rtr....brbb.....rtb .b...............b')
item('fang',
 '..........rbb .........yhooot ........oyyoooort .......ohyoooottr ......hyytorrrrbb ....byotbtaaiid ..ihworrbiwzhiin .zytbb.izwwhiian .a.....iwwhhian .......iwwhiiin ......zwwhhiia .....izwhhiia .....iwwhiia ....iwwhiia ...iwhhiin ..iwhiia .zwiiia zwia ia')
item('barb',
 '........AM .........AMP .......M.BAPM .......AM.MAAB .......MAABMABD ........DABBAADD .....A..DMBBMABD ......AAMMMBBDMBD ......BMBBBDVDBDD .......BBDVVDMMBD ......BBDVVDMMBDD .AAAAAAMD.DMMBDDV ..iMBAAM..MBBDDV ...MMMB..DMBDDV ....BD..BMBDDV ...V...DMBDDV ......BMBDDV .....BMBDDV ...AMBBDDV .MBDVV V')
item('chitin',
 '.........vx ........vzvx .....mqvxvxxmq ....qxxqvvvmqxq ...mvvxqxvxmqvmq ..mvzzxmqvxmqxvmq ..xvvvvmqmxqmxvxq .mxvvxxvmqmxxvmxmq .mvvxxxmqgqxxmxmmq .mxxxxqmxgmqmxxmmq .qmmqmxvxgxxmqqmqg .gmxvvxxmgxmxxvmqq .gxvxxmmqgqmmxmmqg ..qmqqmmmgmxmqqmg ...qmxvvmgmvxmqg ....gmmqmgqmmqg .....gqxmqmqqg ......gqmqmqg ........qgg')
item('gland',
 '.......RR ...PPPR..Fr..S ..MR..R.FSR..S ..S...SRM...SS ...R..MFS.PSR ....RSNFSMFR .RSSFPMFFSSR .FMPPNMMFFSSSR PMNwNPFRFSRRRS PMwwPFFRSRMMBBR PPNFFSSRRMAwAMV FFFFSSSRRMAAMBV SFSRRRSRRBMBBDV RRSMMMMSRBSBDV .RFMBMMMSSRDV ..MFSSSSSRRV ....RRRRVV')
item('meat',
 '............NNNN ..........NwPNNNNo ........NwPFFFFFPNo .......NPFFSSFFFSPNt .....NwFFSSPPFSSSSPo ....NwFFSSPNNNSSSSPt ..NwFFSSSNPwwNSSSFFo .NwFFSSSSPNNNPSSSFFt NPFFSSSSSSSPFFSSFFPt wPFFSSRRRFFFSSSFFPoR NFFSSSSFFFSSSFFFPoSR NPFFSSSSSSSFFFPNoSSr oPFFSSSSFFPPNNotSSr .oPPPPPPNNootSSSRr ..toooooottSSSRRb ...rSSSSSSRRRbb .....bbbbbbb')
item('roast',
 '.............ttoor ..........tyyyyooor ........tohytyooootr .......oyhyotryttotr ......oyyooorrytottr .....tyyoorrtooottrb .....ooootrootttrrrb ....roootoootrrtrrb ....rootoorrtotrrb ....rtttrrooorrrb ....brttrrtrrrb ....inrtrrrrbb ....wziibbbb .wwwwia zwhwia zwhha .iwhna ...wwa ...ia')
item('darkMeat',
 '....P..........i ....NM......AAPi .....PM...AAziA .....BMMMAAiiBB ....MAAAMMMMBBBD ...MAwANMBBBBMBBD ..MAAAMBBDMBDDBBD .BMAMMBDBAMVVMDBD .MAMBBDBMAVBDDVBD MBMBDVBMBAADDBVDD MBBDVVBMBBBDVDDDV DDDVDVBDDDVVDDDV VDDVVDVVVVVDDDBDV .VDDDVDDDDBBDVDD ..VBBBBBMMMDVDV ....VDDDDDDV')
item('poultice',
 '.......c.....uulc .......lc..ucclc ......clc..cclu ...u..clcuclcu ...lcuucueecu ...clluceee.cuuu ....cuueuccllllcu ...Nt.geeuueeeeee ...Nwhwhhhhhow ....twwNwNwwt ....brtoootrb ....yRSSSSSRyy ....SSSoSRRR.SF ...hwoohyhNN..RR ..hwhNhNNwhhN ..whNhNwNwhhN .wwNhNNwNNNwo .hNwwNNwNhwoot .thhhhNNNNoot ..rooooooort ...brrbrbbb')
item('splint',
 '.............wwwwi .............iwwhhi .............iwhhhi .........wi.iwwhhi ........iwazwwhha .......zwaizwhha ..wi...zwwiiwwhaa ..ww..zwhaiwwhaa .ihiizwhhiizhaa .waiwwwiizhha...wh .wiaiwiizhha..zwi .iaiizwhha..zwhi ..iizwhia..zwhi .iiizwwha..zwhi .i.zwwhi..zwia ...iiia..iiia ....an..ani')
item('star',
 '......yhhhy ......ooooy .....jmmqqqqj .....htttooot .....ivvvxxxi .....iaiqaqma ..i..zxvmxaaav..i .i..ixvxmmmmxva..i ...ixvzzvxxvmxqa ..izvzzzvmvqqmxj ..zvzzzxmvqqmqxq ..ivvxxvzzvqmmqq ..ivvxxzzzzvmamq ..avxmvvzzxmqmmq ...axmmxvxmqqmj ...qxqmxxmqmmq ....qqqqmmmmq')
item('ember',
 '............v.....z .........v.....zv..v ..........v...zvxx .............zvxxqm.v ........h...zvzxqmq .......whomqvzxqmqiy ........hyoqvxmmmyh .........otoyyyyho .........txxtttto ........qxmtyyoo...v ......ivmm..rtrbb .....ivmq......b...v ....ixmq .....mq ....xq ...vm ..hyq .hhm .yo')
item('flask',
 '......yhhyt ......oottr .....iwiiiiq ......i..qi ......i..qi ......i..qi .....ai..qia ....xvmyhymvq ...zoorrSrrooia ..iihwiiiiiiaaq .zvwPFFFFRFSPwiq .zwPFFFNSFFSSiiq .iNFFFNNNFSSSFiq .iPFSNNNNNFSSFiq .aFFFSSNSSSSSFiq .iFFRSSSSSSSFFaq ..iPSSRRRSSSFaq ...aiPPFFFFPaq ....naiaaiian')
item('fist',
 '......tNNt ....tNowwNtNN ....NNhwwNohNNtt ..tNwNtwNNowNNNNo ..NhwNtNNNowNNoNt ..NNNNtNNotNNtoNt ..tyyNNtrrtootrtr .oNwwwwNorrortrrb .NwNNNNNoNNNooorr .wNNNooorrtrrttrr .NNNotttNNNNoooot .yNNooyNNNNNooot .oNNoooNNNNNoot .ooyoooooooootr ..rooootttrrrt ...roooooooor ...roooooooor ....tttttttr')
item('headSlot',
 '......nnnnn ....nnnaaaann ...naaaaiiaaan ..naaaaiiiiaaan ..naaaaaaaiiaaj .naaaaaaaaaiiaaj .naaaaaaaaaiiaaj .naaaaaaaaaaaaan .nnnnaaaaaaaaaaj .nnnnnnnnnnnnnnj .nnnjjjjjjjjjnnj .nnj.........nnj .nnj.........nnj .njj.........njj .jj...........jj')
item('bodySlot',
 '...nnnn......nnnn ..naaan......naaan .naaaaannnnnnaaaaan naaaaaaaannaaaaaaaan naaaaaainnnniaaaaaan naanaaaaaaaaaaaanann nnnnaaaaaaaaaaaannnn jjjnaaaaaaaaaaaanjjj ...naaaaaaaaaaaan ...naaaaaaaaaaaan ...naaaaaaaaaaaan ...naaaaaaaaaaaan ...naaaaaaaaaaaan ...naaaaaaaaaaaan ...nnnnnnnnnnnnnn ...jjjjjjjjjjjjjj')

item('hood',
 '..........xv .........xvzv .......ivvxxnm .......vxmmxxmq ......vxmxmmmmmq .....vxnmmmqmqmqq ....vxmnnmmmmqqmq ...vxmnnnmmmmqqmqm ..vxmnmxmqqqqqmmqqm .xxmxxmqqvvqqmxmxqm .vmxmmmqvzzvqmmmxmm .mxmqqmvzzzzvmqqmxm .mxnqqgqvzzvqgqqnxm .mxmqgddqvvqddgqmxm .qmmqdd..dd..ddqmmq .vxmq..........qmxi .vxm............mxv .qx..............xq .q................q')
item('ward',
 '...vxi........ixv ..vzxq........xzxv .azvxdqqqqqqqqdxvza .ivmxnvxmqqmxvnxmvi avmxxnnmxmmxmnnxxmva xmxnqmmqqxxqqmmqnxmx qmmnmddqvzzvqddmnmmq .qnmqdxvzwwzvxdqmnq ...xnnqqvzzvqnnqx ...qvmnqixxiqnmvq ...dqxmmqvvqmmxqd ....dmxnnqqnnxmd ....qdmviiiiimdd ....vxmvxmmxvmxv ....qnnqmxvmqnnq ...mnqnmqqqqmnqnm ...qqxmnmqqmnmxqq ...dqdqmnnnnmqdqd ....q..qqmmqq..q ........dmmd')
// Station cels echo the forms seen in camp, sized separately for the belt.
item('chest',
 '...yhhyooyoooyhyyo ..whhooyyyyooywhhyo .whytoootttttoyhytoo .hyroyyyooooooyyrotr thtooooooooooooytttr tytrrrrrrrrrrrryorrb btttbbbhyhyhbbbttttb bbbbbrbyoooybrbbbbbb hyooobyykkoyybooyttr tytrrrbykkoybrryotrr byrrtoboykytbotytrtr boyotrrbooybrrooorrb thyooyotbbbtotthoyot yyorrrrrrrrrrrryyooo rrtbbbbbbbbbbbbbrrbb brb............brrb')
item('vault',
 '...iiiaaaaaaaaiiii ..iizzvzziixvxzaaan .ianmxxvvmvvxiammnn .iaiqxqqqqqmmiaiamm iiaiaaaiiiiiiaiaiiiia anqqmqmyyyyyqmqqnnnnq qqqqqqoyhhhhyoqqqqqqq jjddddytbbbrtoddjdjdd amaiqqyrbhyrbyqqaiamm aaiqqyybyhhroyyqqniam nqvmmoyrbyorbyrqqmnan nqxxmmtoryyrotnmmqmnn jqmnmmqtyyyytmqxxxmnq nqiqqqqqqrrqqqqqqqmjq aiiaaaniiiaaaiiiiiaaa qnnnnnnnnnnnnnnnnnqqq .jdd.............jdd')
item('rack',
 '.......o.y.t ....yy.yrhyoyo ....yhyoyhoyoo...t .....royyooyrbyy ......yrtyttoy ..h..SFRRRSSr..oo.oh yyyoRRNNNNNRRRtoyyyo hhyoSNNSSSNNRStoohho oyoSNNFFSSSNNRtyyroy ...FSNSSwSSSNRS ...FSNFFSSSSNRS ....SSNNSSNNRS ....tRSNNNNRSty ....hoRRSSRRroyo ....yytyoorryoty ...yh.ryttbo..o ....t..rtoot ..yy.rroorror..y ...troyooorrrro ...bbrbbrbbbbbb')
item('bench',
 '......yyo ...yh.yyo.hy ...yyoyhoyyo ..otyhwwhoyor ..oyhorrrohyb yyhyr...btyyy..i..i tyhor.yor.oyyo.xiqi .rryt.yhb.tyb..vmqi ..thyo..boyor..qvma ..ryoyyyhytobvvxqm ..hooyottyyommmqmxm yyyyyoyyyhywooootttt yootrryyhhtaiiiooort rtrrbrootoaivvmrrrtrb .tor.....imxvmm..tob .yotrrrrrmammmqttorb .yotoyyyymmqmqqoorbb .ttr.....qqqqqq..trb .orr.............tob .brb.............brb')
item('lab',
 '..............ovhyyo .....ttoot....tvxmto .....hyhyh.....vvxq ......hyo......imxq ....t.yyort...aihvmq ...rtyyhyoot.avzzxmq ..tyyyoooottrivvxxmq .oyyooryyyorttmxmqqq .oyrotiwwiiortbrrro .yotoywzzawarotoyyb .oorotiwFaaitrobbyo .ttootnniiatrot..yo .ryhyttttrrroyorrto .roorrtrrrrroorrrbb .rbkbbSSRSbbkbrb ...RRSFFFSSRSRb ..byrFyhhyFrrrb ..rytyoootyottyt ..tobrrrrrrbrrob ..rrb......brrrb')
item('altar',
 '.........z ......z.zvvi..i .......zvxxai ....i.zizvxxmx.....i ......zvzvxxmm....z ....i.zvzvxxmq ......ixzvxxmq.i .......xvxmmq ......i.vxmq ....y...ixm....y ...hy....q..i..hy ..yyoyiiizziiiiyoy .nhyxiixxmxxixiyho .anaiqqmqqqmqqnaanj .qndjnnnnhnnnnjdnq ...qmxngywygnxmq ...nixaqqyqqaiiq ..nnnmmmmmqmmmqmq .ziiianinnaiiiiiia .nnyyyymmxxmyyyynq .qqqqqqqvvqqqqqqqq')

export function fieldIcon(g,id){
 const cel=cels[id]
 if(!Object.hasOwn(cels,id))return false
 g.grid(cel.x,cel.y,cel.rows,palette)
 return true
}

// Garments are independent cels rather than scaled-down inventory tiles.
// Local coordinates are unmirrored; the figure supplies the signed put().
function cel(x,y,pixels){
 const dots=[]
 pixels.split(' ').forEach((row,j)=>{
  for(let i=0;i<row.length;i++)if(ink[row[i]])dots.push([x+i,y+j,ink[row[i]]])
 })
 return (put,u,v)=>{for(const [dx,dy,c] of dots)put(u+dx,v+dy,c)}
}
const shoulder={
 pack:cel(-10,-15,'..kkkkk. .kcllcck kcuuuuek kucybeeg keubkeeg kgcegeeg kuccegeg kuueegeg keeegggk .kggggk. ..kkkk'),
 hauler:cel(-11,-16,'.kkkkkkk kvvzvxmkk kxmxmxmqk kqqqqqqkk .kyootrbk ktorrtrbk koyytrtbk krbbrtrbk ktyobtorb krtrbtrrb kbrbbbrrk .kkk.kkk'),
}
const straps={
 pack:[cel(-4,-13,'gc.....cg .u.....u. .eeyoyee. .ggyhygg. .e..b..e. .g.....g.'),cel(-4,-13,'.gc....cg .ge....ug ..g....ue .g....gy ..g..ge ..ggg')],
 hauler:[cel(-4,-13,'bo.....ob .ot...to. .ry...yr. .broyorb. .bbtxtbb. .b.rrr.b.'),cel(-4,-13,'.kt....ko .kb....kr ..k....kh .k....kr ..k..kr ..kkk')]
}
const satchel={
 pack:cel(-5,-14,'.kkkkkkkkk. kclcccuuuek kcucuucuuek keeuoyoueek kgggohrgggk kucuerueuek kuucceeeeek keeeeeegggk .kkkkkkkkk'),
 hauler:cel(-6,-15,'.kkkkkkkkkkk. kzvkvvvvvkvvk kxxkxxxxxkmqk .kkkkkkkkkkk. .ktoyooyootk. kyyrroorrytrk korrbbbbbrork krtyotryotork krrrthttrrbrk kbrrrtrrrbbbk .kkkkkkkkkkk')
}
const chest={
 bark:[
  cel(-5,-14,'.ktrtorttk. kyoryoyrotk kotrotyrorb krrrtorrrrb kSSSSySSSRk krttrotrtrk kortrotrotr .kbbrbrbbk'),
  cel(-4,-14,'.ktroyotk ktroroyrb ktrorotrb ktrrrotrb krSSRyySk ktrtrootk kortroyok .kbrbbrbk'),
  cel(-5,-14,'.kkbbbbbkk. kyroyoyoyrk kortorortob krrrororrrb kSRRSSSSRRk ktrtorortrk krotorotrtr .kkbbrbbrk')
 ],
 scale:[
  cel(-6,-14,'.oyyvyyyvyyo. kxvxyhyxxvxmk kmqqxyxqmvmqk .kvxqmqqxxmk. .kxqmvxqmmqk. .kymyoooooyk. .krxxvmqvxqk. ..kkkqkkqkk'),
  cel(-5,-14,'.oyyyxvvyk kxxvxyvxxqk kmxmxqxxmqk .kvmqmmqqk .kxqvvmqmk .koyyooyyk .kxxqxxmvq .kkqmqkkk'),
  cel(-6,-14,'.oyyyoooyyyo. kxvmqqxvxvmqk kmmqvxmqmxmqk .kvvmxvmxxmk. .kxqmxxqmmqk. .kyyooooooyk. .krxxvmqvxqk. ..kkkqkkqkk')
 ],
 ward:[
  cel(-6,-14,'.ixxaaaaxxvi. kavnqvivqnvmk knqdvzzxqmnqk .kdmxzzmqqnk. .kqnnvmqnqdk. .kmixxxvimqk. .kqnaqnqnmdk. ..kkqkkkqkk'),
  cel(-5,-14,'.ixxvxvxvk knnanmzvvqk kmnmqvzzmqk .kqmqqvqqk .kxqnvnqmk .kmxxxvvik .knmqnmmnq .kkqmqkkk'),
  cel(-6,-14,'.iivxmmmvvvi. knvmqqvxvvmqk kqmqvvqqmvmmk .knnqxvqnnmk. .knqmqvqqmqk. .kmvxxxxxxvk. .kqnmnqmxmqk. ..kkqkkkqkk')
 ],
 lining:[
  cel(-6,-14,'kwNwwhhhwwwNk kwhhNNNhohhNk kNoyooyoNoyok kotorroooorok .koorrotrrrk. .ktoorotrrrk. .ktorrorrtrk. .kkkbbbbbkk'),
  cel(-5,-14,'kwwNNhhwwNk kwhNhhNNhNk kNNyooyoynk korooroorok kootrrortok kotorrotrtk kttrotrrttk .kkbbbkkk'),
  cel(-6,-14,'khhNwNNNwhhNk kwhNwNNwNhwhk kNNyooyoNoyok kotorroooorok kooorrotrrrtk ktooorotrrrtk ktttorrorttrk kkkkbbbbbkkkk')
 ]
}
const ridge=cel(-10,-35,
 '........kkkkk ......kktyyyrkk ....kkyyrtoyortkk ...koyhoortyrttork ..kyyhoorrrttrrttrk .kyhyooorrrrorrrtrbk .koyooorrttrrrrttrbk ktyoootrtttrrrtrrrrbk kttrrrtrrrrbrrtrrtrbk kyyorooyyyyyyootroyyk kbrbbrbrtyhtrbbrbbbrk .kkkkkkkkkkkkkkkkkkk')
const cap=cel(-10,-35,
 '........kkkkk ......kkyroyrkk ....kkyyyootyorbk ...koyhootttrtrtrk ..kyhyyootrtrttoork ..kyyyoottttrrrttrrk .kyooorrtttrttrrtrbk .kottorrrrbyrrrttrbk kyyhhyooyyyyootttoyrk krrtrrrrrrrtrrrrrrrrk kbbhbbbbbyhbbbbbbwhbk .kkbbkkkkbbkkkkkbbkk')
const flaps=cel(-10,-24,'kyrk ktbk kok kyrk krk kk')
const flapsOther=cel(7,-24,'kbyk krtk ktok kryk .kbk ..kk')
const flapsSide=cel(-8,-24,'ktyyk koryk kttrk krook .kyok ..kbk ...k')
const darkBand=cel(-10,-28,'kgnnnnqqqqmmmmmmqqqmk kixvvvmmnnmmmmmqqqqmk kmmnnnnnnnnnnnqqqqqdk kdddddddddddddddddddk .kkkkkkkkkkkkkkkkkkk')
const lens=cel(-4,-31,'..kkkkk. .knnnank. knahhhank kivwwwhnk knvwwwhnk kqvvhyxqk .kqmxmqk. ..kkkkk')
const sideLens=cel(6,-31,'.kkkk. knnvvk knahhvk kniwzhk kniwwhk kqvhyxk .kqmmk ..kkk')
const sunPeak=cel(-10,-25,'ktyyhyyyyyoooootttork kyorrrrrrrrrrrrrrrrbk .kkkkkkkkkkkkkkkkkkk')
const sidePeak=cel(-3,-25,'ktyyhyyooooooottrk krrrrrrrrrrrrrrbbk .kkkkkkkkkkkkkkkk')
const fur=cel(-11,-40,
 '........kkkk ........khwhk .......khwwhk .......koyookk ......koyyooyykk .....khhyooyyyork ....khNNhoyyyooyrk ...khNwyoooooyyottk ...khNyoorrottootork ..khNyootorrotttorbk ..kyoooorrrtrbbrrrbk .kkrrrbbrrrrrbrrrbbkk .khhNwNwwNNwwNwhNhhNk kNwwwwhwhhwwwNwwwwwhhk khhNwNhhwwhNNhhhwhhNhk .kyoyyooyoyoyyoyooyok ..kkbbkkbbbkkbbbkkbk')
const furLeft=cel(-11,-26,'kwhhk khhwk kyNNk ktyok .kyrk .kook ..kk')
const furRight=cel(6,-26,'khhNk kwNyk kwhyk kyyok ktohk kyor .kk')
const veil=cel(-11,-35,
 '........kkkkk ......kkhyyoykk .....khwyyyooyyk ....khhyyyyyoooork ...khhyyooyyyyooyrk ..khyyooyyyooooorryk ..krttttrrrrrrtttrrk ..kbSFFFFSSSSSRRRRbk .kyyhyhhhyyyoyyyooork khhhwwhyhhyyyoyyooorok kyyyoyyyyoooooruoottrk .kkbbkkkkkkkkkkkkbbkk')
const mesh=cel(-10,-24,'kq n. ki qn kq nq km kk')
const meshR=cel(9,-24,'qk qn ik nq qk qn mk kk')
const night=cel(-11,-40,
 '...........kkk ..........kivxk .........kaizxmk ........kaxvxmmqk .......kivmnmmqqqk ......kavvmmqqqdmqk .....kavvmmnqnqdmqk ....kaavmmnqqqqqdqk ...kavnmmjqqqnqqdqqk ..kavnmaammqmmmmmqmk ..kaxmxxmmqmqmnmmxxk .kixmxmmqvvxqqqqqmxik .kvmqqmxxvvxvmqqqqqvk kixddqxvizzivxqqdddqak knqqmxvqizziqvxmqqqqmk knmmxqkgqvvqgkqqmmmxqk kmxxqk..kkkk..kkqmxxmk')
const nightL=cel(-11,-26,'kivmk kavxk knxmk kqmnk kqnqk kmmqk kimqk .kvqk ..kk')
const nightR=cel(6,-26,'kqvmk knxmk knxmk kqxmk kqnqk kmmqk kmiik kqvk ..k')
const sideFold=cel(-11,-32,
 '...kmqk ..kmxvkk .kqxxivvkkkkkkkk .kmmxmxxqmmmqaaxxvvmkk. kqmmxmmnqmqqqqmxxvmxqk kxmxnnmmnmmqqmxvzivxmk kmvmqxmmqmnnmxxvzzixmk kmvmmxvxvvxmxkkkvvxmk kqvmnxmxmxxk...kkkk kqvxvxmmmxk kqmvmxmxnk knmxvmnxk kqmvmqnk .kqvmqk .kvmnk ..kkk')
const nightBack=cel(-10,-27,'kqvxmmnnmmnmnnmmmxmk kmmqnmmqmmmqmxnmmnmk kmxnmmmqxmmqmmmqmqmk kmxmxmmaqvmaamnmqmvk .knqnmmaixanmnqqmnk .kqmnmxqvmqmxmnmnqk .knmmmqvvmqmmmqmxqk ..kqvxxvvvxxxxqmxk ..kkmmnqqmmqqqnnkk ....kkkkkkkkkkkk..')

// Use with the native figure painter. Place the back layer before shirt,
// chest immediately after it (before sleeves), hat after hair/eyes.
export function wearLayer(put,f,body,head,layer){
 const x=f.tx||0,y=f.ty||0,face=f.face||0
 if(layer==='back'){
  if(face===1)shoulder[body]?.(put,x,y)
  return
 }
 if(layer==='chest'){
  if(face===2)satchel[body]?.(put,x,y)
  else straps[body]?.[face]?.(put,x,y)
  chest[body]?.[face]?.(put,x,y)
  return
 }
 if(layer!=='hat'||!head)return
 const hat=piece=>piece(put,f.hx||0,f.hy||0)
 if(head==='helm'){
  hat(cap)
  if(face===1)hat(flapsSide)
  else {hat(flaps);hat(flapsOther)}
 }else if(head==='miner'){
  hat(ridge);hat(darkBand)
  if(face!==2){hat(face===1?sidePeak:sunPeak);hat(face===1?sideLens:lens)}
 }else if(head==='cowl'){
  hat(fur);hat(furLeft);if(face!==1)hat(furRight)
 }else if(head==='hood'){
  hat(night);hat(nightL)
  if(face!==1)hat(nightR)
  if(face===2)hat(nightBack)
  if(face===1)hat(sideFold)
 }else if(head==='veil'){
  hat(veil);hat(mesh);hat(meshR)
 }
}
// The same cels may be drawn in scene previews, where a separate figure
// callback isn't available and the layers surround drawTraveller instead.
export function wearArt(g,x,y,face,flip,body,head,bob=0,behind=false){
 const f=typeof bob==='object'?bob:{face,ty:bob,hy:bob}
 const put=(u,v,c)=>g.dot(x+(flip?-u:u),y+v,'#'+c)
 if(behind)wearLayer(put,f,body,head,'back')
 else{
  wearLayer(put,f,body,head,'chest')
  wearLayer(put,f,body,head,'hat')
 }
}
