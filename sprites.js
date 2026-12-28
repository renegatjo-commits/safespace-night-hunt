/* Safe Space. Sprite drawings in pixel coordinates relative to the feet. */
(function(){
"use strict";
const hair={
  raven:"1b162c 28203c 44355c 685585 9e8fc9", smoke:"221938 382948 554160 8a7485 bea1ac",
  auburn:"5b2030 942e29 cf4524 ff8139 ffbf64", brunette:"321a29 562b30 884137 bf6546 f6985e",
  honey:"5a3441 9b5540 d98b49 f5c46b fff0ac", silver:"453e67 6d6992 abaac8 e7e1ee fffbfa",
  dark:"1c1931 232442 323963 50598b 7889c4", ice:"4a3039 775042 a77550 d6a665 fce0a7",
  red:"3f192e 74203f ab2944 ec4b52 ff9675", walnut:"311932 492437 6a3844 94504c bc7660"
};
const cloth={
  wine:"320f2a 651434 aa2142 ea3a50 ff8067", forest:"112338 114551 18706d 2cac8c 7be4af",
  ocean:"141e38 1e3558 2e5892 488abc 7bcfe8", gold:"452133 88432a c27036 e9a44c ffda7e",
  pearl:"392844 685579 a999af dfcfd2 fff9e7", purple:"251539 432461 764195 b76cca e3b1ff",
  rose:"4e2048 822c55 be4569 fb7896 ffbcad", midnight:"111126 232341 34395f 4d5981 7c87ae",
  leather:"311934 5c2c39 884236 b2613f ef9f6b", teal:"182239 1d3747 2c5762 47828a 78b9b1"
};
// hair palette, coat, cut, outfit, eyes, expression/accessory
const cast={
  'Кориолан':['ice','wine','slick','vamp','ff1648','fang'],
  'Гидеон':['auburn','forest','wild','scarf','277765','freckle'],
  'Морвран':['dark','purple','shag','skull','c27aff','shadow'],
  'Виктор':['raven','ocean','sweep','officer','2f5589','stern'],
  'Джон':['brunette','leather','crop','shirt','277a69','stubble'],
  'Ноа':['dark','teal','crop','officer','8f5a37','beard'],
  'Симона':['walnut','rose','curl','bow','34847a','flower'],
  'Арсениус':['brunette','midnight','sweep','officer','846853','stubble'],
  'Луцилла':['brunette','purple','long','bow','6650a2','gem'],
  'Эван':['walnut','ocean','wave','shirt','4875aa','smirk'],
  'Янус':['honey','gold','part','scarf','4486a9','glasses'],
  'Александрит':['honey','forest','long','bow','3ba481','flower'],
  'Уиспер':['brunette','purple','curl','scarf','70a884','stubble'],
  'Флейм':['red','leather','wild','shirt','e39537','freckle'],
  'Энтони':['walnut','wine','shag','officer','9a592f','stern']
};
const cache=new Map();
function make(id,pose,blink,frame){
  const [hp,co,cut,suit,eye,trait]=cast[id]||cast['Симона'];
  const vampire=suit==='vamp', female=suit==='bow', hurt=pose==='hurt', bite=pose==='bite', drink=pose==='cheers', walking=pose==='walk';
  const palette={O:'0c091e', B:'161328', V:'24203e', v:'373355', y:'69618a',
    Z:'683044',z:'ab613e',g:'eda753',G:'ffe99a',W:'fff8df',U:'ffffff',r:'c31345',R:'fc3a48',
    e:eye,E:vampire?'ff977c':'b4e9df',t:'714363',T:'aba1bc',F:'e9dfe1',j:'412331',k:'97f9db'};
  function mix(keys,list){[...keys].forEach((v,i)=>palette[v]=list.split(' ')[i]);}
  mix('DHhlq',hair[hp]);mix('bacdf',cloth[co]);
  mix('Nnswu',vampire?'915061 b58194 e9cccd fff2e7 e5a3a2':trait==='shadow'?'76445d af7887 e2b9b7 fce1cd da9498':'93474c ce7c66 fab08b ffe0ad fa8a7b');
  if(id==='Ноа')mix('Nnswu','3f1727 6f3434 9b523e cd7953 9c4038');
  if(id==='Гидеон')mix('DHhlq','5b2030 942e29 cf5729 ff9246 ffc575');
  if(id==='Симона')mix('Nnswu','703849 b56058 e2936c fbc28c e56a64');
  if(vampire){mix('12345','232036 3c394e 525367 77798c a0a5b1');mix('6789A','362736 614a4b 886d61 b29780 dac3a7');}
  const grid=Array.from({length:52},()=>Array(68).fill(''));
  let X=0,Y=0;
  function p(x,y,c,w=1,h=1){for(let j=y+Y;j<y+Y+h;j++)for(let i=x+X;i<x+X+w;i++){if(grid[j+51])grid[j+51][i+34]=c;}}
  function art(x,y,rows){rows.forEach((s,j)=>{for(let i=0;i<s.length;++i)if(s[i]!=='.')p(x+i,j+y,s[i]);});}
  function line(x,y,x1,y1,c,width=1){let n=Math.max(Math.abs(x1-x),Math.abs(y1-y),1);for(let i=0;i<=n;++i)p(Math.round(x+(x1-x)*i/n),Math.round(y+(y1-y)*i/n),c,width);}
  const up=walking?frame%2:(frame===1||frame===2?1:0);
  // Winter overcoat with a wine-red silk lining.
  if(vampire){
    for(let i=0;i<20;i++){
      const left=-9-Math.round(i*.19+i*i*.012+(bite||walking?i*.48:0)+Math.sin((i+frame*3)*.51)*i*.052);
      const right=9+Math.floor(i*.19)-(bite?Math.floor(i*.45):0);
      let y=-23+i;
      p(left-1,y,'O',right-left+3,2);p(left,y,'b',right-left+1);
      const width=3+Math.floor(i*.18);
      p(left,y,'2',width);p(left,y,i>13?'2':'3');p(left+1,y,'4');
      p(left+width-1,y,'3');p(left+width,y,'1');
      p(left+width+1,y,'a',Math.ceil(i*.28)+1);p(left+width+1,y,'c',2);
      p(right-4,y,'2',5);p(right-1,y,'3');p(right,y,'4');
      if(i>10)p(right-6,y,'c',2);
      if(i>15){p(left+2,y,'a',right-left-3);p(left+1,y,'c',2);p(left+2,y,'d');p(right-1,y,'c');}
      if(i>17){p(left,y,'c',right-left);p(left,y,'d',3);p(right-3,y,'d',3);}
    }
  }
  // Hem and boots.
  for(let side of [-1,1]){
    let stride=walking?(frame===1?4:frame===3?-4:0):0;
    let foot=(side<0?-5:1)+stride*side;
    let raise=walking&&((frame===0&&side<0)||(frame===2&&side>0))?2:0;
    line(side*3-3,-10,foot-1,-3-raise,'O',7);
    line(side*3-2,-10,foot,-3-raise,'V',5);
    line(side*3,-10,foot+3,-5-raise,'v',1);
    art(foot-1,-5-raise,['OBBvvBO.','OBBVvBO.','OBBVByyO','OBBBBBBO','OOOOOOOO']);
  }
  Y=-up;
  let lean=bite?4:hurt?-2:0;X=lean;
  if(cut==='long'||cut==='curl'||cut==='shag'){
    X+=hurt?-2:0;Y+=hurt?-1:0;
    for(let k=0;k<2;k++){
      let i=k?6:-11;
      p(i,-32,'O',6,cut==='shag'?12:19);p(i+1,-31,'D',4,cut==='shag'?11:17);
      p(i+1,-30,'H',2,cut==='shag'?8:13);
      if(cut==='curl')art(i-2,-25,['.OHhHD.','ODHhhHO','OHhllHO','.OHhhDO','..OHHHO','.OhhlHO','OHHhhDO','ODHhDO.','.OODHO.','...OO..']);
      if(cut==='long')art(i,-21,['OHhHDO','OHhHDO','OHhHDO','OHhHDO','OHHHDO','ODHHDO','.OHHD.','.OHD..','..OD..']);
    }
  }
  Y=-up;X=lean;
  // Torso.
  art(-8,-24,[
    '....OOOOOOOO....','..OOacnNnccaOO..','.OdcacsssacdcaO.','OdcacFwssWcaccdO','OcbaacFWFcaaabcO',
    'ObbaaccFccaabbcO','.ObaacccccaaabO.','.ObaaccdcccaabO.','.ObaaccccccaabO.','.ObaaccdcccaabO.',
    '.ObaaccdcccaabO.','.ObbbbbggbbbbO.','.OaaaccGgccaabO.','.OcaacccdccaaaO.','OacaaaccdcccaaaO','OacabaaccaccbcaO','OaabbbbaOabbbbaO','OOOObbOO.OObbOOO']);
  if(vampire)art(-8,-23,[
    '..O432FFWF234O..','.O432UUWWUU234O.','O342FFUWBWFF243O','O3221UUBBVUU122O','O3322FUOOVUF223O',
    '.O3221WOVBW122O.','.O3331FVBVF133O.','.O3321VOOBV123O.','.O31231VBV1321O.','.O31321OTB1231O.',
    '.O31231BOB1321O.','.O31231BTB1321O.','.O31231VOV1321O.','O231231OBV13213O','O231231OOO13213O','O23123aOOOa3213O','O3213ac...ca312O','OO22ac.....ca22O']);
  if(suit==='officer')art(-7,-22,['gGGgnNssnngGGg','zgzabFwWFbazgz','aaaacbTTbcaaaa','baacdbVVbdcgaa','baacbbVVbbccgb','baabgVVVVgbabb','baabVVVVVVbaab','baabgVVVVgbaab','baabVVVVVVbaab','bbbbbbGGgbbbbb']);
  if(suit==='shirt')art(-6,-22,['aFTTnNnsTTFa','aTWwWFWwWWTa','acWWTOOTWWca','accFOrrOFcca','aaccFrrFccaa','aaaccFFccaaa','aabaccGcbaaa']);
  if(suit==='scarf')art(-8,-24,['.OOOOgOOOOOOOOO.','OggGGggZZzzgGggO','OzzgggGGggggggzO','.OZZzzggGGGgzZO.','..OzgGgggzzzOO..','..OzgGzOOOOO....','.OzGGgO.........','.OgggzO.........','.OzzzZO.........','OzgggO..........','OgGGgO..........','OzzzZO..........','OzgzgO..........','.O.OO...........']);
  if(suit==='bow')art(-6,-22,['cFwnNnnsnwFc','acWWFssFWWca','aacWWFFWWcaa','aOGggTTggGOa','aOgggRrgggOa','aaOOzggzOOaa','aaOggOOggOaa','aazzOccOzzaa']);
  if(suit==='skull')art(-7,-22,['baacONssnOccab','baacckcckccabb','baaccckkcccabb','baaakFFFTkaabb','baaaFOFOFTaabb','baaacTTTTcaabb','baaabFTFTbaabb','baaaaabbbaaaab']);
  // Sleeves and hand.
  for(let s of [-1,1]){
    let elbowX=s*9,handX=elbowX+(walking?s*(frame===1?-3:frame===3?3:0):0);
    let elbowY=-16,handY=-11;
    if((drink||bite)&&s>0){elbowX=11;handX=14;elbowY=-17;handY=drink?-23:-21;}
    if(hurt){elbowX=s*12;handX=s*14;handY=-20;}
    for(const [w,color] of [[7,'O'],[5,vampire?'1':'a'],[3,vampire?'3':'c']]){
      let h=w>>1;line(s*7-h,-20,elbowX-h,elbowY,color,w);line(elbowX-h,elbowY,handX-h,handY,color,w);
    }
    p(s*8-1,-20,vampire?'5':'f',3);p(s*9-1,-19,vampire?'4':'d',2,2);
    if(!(s>0&&(drink||bite)))p(handX-2,handY-1,vampire?'F':'T',5,1);
    art(handX-2,handY,['.OOO.','ONwwO','OnssO','.OOO.']);
  }
  if(vampire){
    art(-12,-26,[
      '...O.OOOOOO...OOOOOO.O...','..O9OA8988766689879OA9O..','.O8A98998767677989A9878O.',
      '.OA989879UFFFFFU9789A89O.','O89879878UWUUUWU87897898O','.O8878798FUUOUUF8978788O.',
      'O78788987FUOOOUF78988787O','.O78789786FBVBF68787987O.','..O6787896WOBOW69877876O.',
      '...O778786FOBOF687877O...','....O678896BVBO698876O...','.....O67876BOB67876O.....',
      '......O6787OVO7876O......','.......O6776B6776O.......','........O676B676O........','.........O66T66O.........']);
  }
  if(drink)art(10,-31,['..OO.OO....','.OWWUFWO...','OFUWWWWWOO.','OTFWUFFWOgO','OggFgggFOZO','OzdGgggzOZO','OzgGgggzOZO','OzgGgggzOO.','OzgggggzO..','OTTFFFTTO..','.OOOOOOO...']);
  // Portrait. Offsets expose fangs during the lunge.
  X+=bite?4:hurt?-2:0;Y+=bite?4:hurt?-1:0;
  art(-10,-41,[
    '.....OOOOOOOOOO......','...OOHHHHHHHHHHOO....','..OHHHHHHHHHHHHHHO...','.OHHHHHHHHHHHHHHHHO..',
    '.OHHHHHnnnnnnnnnnnO..','OHHHHNnnssssssssssnO.','OHHHNnsssssswwwwwwsO.','OHHNnsssssssssswwwsO.',
    'OHHDnnsssssssssssssO.','OHDNnnsssssssssssssO.','ONNnnnsssssssssssssO.','OnsNnnsssssssssssssO.',
    '.ONNnnsssssssssssssO.','..ODNnsssssssssssssO.','...OHNnsssssssssssnO.','....ODNnnssssssssnO..',
    '.....OONnnssssssnO...','.......OONnnnnnOO....','.........OOOOOO......']);
  p(-4,-28,'u',3);p(7,-28,'u',2);p(3,-28,'n');
  if(trait==='freckle'){p(-5,-28,'N');p(-3,-27,'N');p(-1,-28,'N');p(6,-28,'N');p(8,-27,'N');}
  if(trait==='beard'||trait==='shadow'||trait==='stubble')art(-6,-28,trait!=='stubble'?['D.............H','DH...........Hh','ODHHHhhhhhhHHhO','.ODHHHhhhHHHHO.','..OODHHhHHHOO..','....OODDDOO....']:['N.............N','Nn...........nN','.nNn.......nNn.','..nNnnnnnnNn...','.....NnNnN.....']);
  if(id==='Виктор'){p(3,-30,'n',1,3);p(4,-28,'N');}
  if(trait==='shadow'){p(-4,-29,'t',5);p(5,-29,'t',4);}
  for(let s of [-1,1]){
    const x=s>0?5:-4;
    if(hurt)art(x,-32,s>0?['..O.','.O..','O...','.OOO']:['O...','.O..','..O.','OO..']);
    else if(blink||drink)art(x,-31,drink?['.OO.','O..O']:['....','OOOO']);
    else{
      art(x,-32,['OOOO','WOWO','WOeO','WEEO']);
      p(x+1,-29,'e',2);p(x+1,-31,'O');p(x+1,-30,'O');p(x+2,-31,'U');
      if(vampire){art(x,-32,['nnnn','OOOO','WUeO','neeO']);p(x+1,-30,'e');p(x+2,-30,'U');}
      if(female){p(x+(s>0?4:-1),-33,'O');p(x+(s>0?3:-1),-32,'O',2);}
    }
    p(x,-34,'H',4);
    if(vampire||trait==='stern'||trait==='shadow'||trait==='stubble'||trait==='beard')p(s>0?4:-1,-33,'D',2);
    if(vampire&&!drink){p(x,-34,'D',4);p(x+(s>0?3:-1),-35,'D',2);}
  }
  if(vampire){
    if(bite)art(1,-27,['.OOOOOO','OrRrrRO','OUrrrUO','OUjjjUO','.OOOOO.']);
    art(-11,-32,['OOO..','OnsOO','.OnnO','..ONn','...OO']);
  }else if(hurt)art(0,-27,['.OO.','OrrO','.OO.']);
  else if(drink)art(0,-27,['OOOOO','OrRrO','.OOO.']);
  else if(trait==='smirk'||trait==='freckle'||female)art(0,-27,['....j','.jjj.']);
  else p(1,-26,'j',3);
  if((trait==='beard'||trait==='shadow')&&!hurt&&!drink)art(0,-27,['.nnnn','.OOOO','..hh.']);
  if(trait==='glasses')art(-6,-33,['.OOOOOOO...OOOOOO','OgG....O...Og...O','Oz.....OOOOOz...O','Oz.....O...Oz...O','.Og...O.....Og.O.','..OOOO.......OO..']);
  // Distinct hairlines and silhouettes, from swept-back ash blond to curls.
  const cuts={
    slick:[
      '.......OOOOOOOOO.......','.....OOhlqqllhhDOO.....','...OOhlqlllhhhlDhqOO...','..OhhlllhlhhllhDHllhO..',
      '.OhlhhhhhllqhhlhDHlhO..','.OhhhhhllhhllhhHDHhhHO.','.OHHhhhhhHHhhhHnDHHHHO.','.OhhhHHHHnnnnnnnnDHhHO.',
      '.OHHHHHnnsssssssssnnDO.','.OHHHDnsssssssswwwwnDO.','.OHHHDnsssssssswwwwnO..','.ODHHnsssssssssswwsnO..',
      '.ODHHn..............O..','..ODH..................','...OD..................'],

    sweep:[
      '.......OOOOO....OO.....','....OOOhhhhlOOOOqhO....','...OhlqqllhhhhhllHO....','..OhlhhhhhllhhhhhOOOO..',
      '.OhlhHHhhhhhllhhhlllhO.','.OhHHhhhhllhhhhhhhhhO..','OhHHhhlllllhhhHHHhHO...','OHhhhlhhhhhHHhhhHHDHO..',
      'OHhhhhhHHHHHhHHhHDnsO..','OHhHhhHHDDHHHnnHHHnsO..','ODHHHHHDNnnHHHnnHHHnO..','ODHHHHDnnsssHHnssDHnO..',
      '.ODHHDn......DH...Dn...','.ODHHn........D....O...','..ODH..................','...OD..................'],
    wave:[
      '........OOO..OOO.......','.....OOOlllOOhhhO......','...OOhqqlllhhhllhOO....','..OhlllhhhhhhlllhhhO...',
      '.OhllhhHHhhhHHhhHhlhO..','.OhhhHHhhhHHhHHHhhhlhO.','OhhhHhhlllHHHHHHhhhhhO.','OHhhhllhhHHHhHDHHHHhHO.',
      'OhHHhhhHHHhhHDnDHHHHHO.','ODHHHHHHhHHHnnnnDHHHHO.','ODHHHHhhHHNnnsssnnDHHO.','ODHHHHHHHnnss.....nDHO.',
      '.ODHHHHDn..........nDO.','..ODHHD.............O..','...ODH.................','....OD.................'],
    crop:[
      '.......................','........OOOOOOOO.......','.....OOOhlhlhlhhOO.....','...OOhlhlhlhlhhlhhOO...',
      '..OhhlhlhlhhlhhhlhhhO..','.OhhHhhHHhhhHhhHhhHhhO.','.OhHHHHhHHHHhHHhHHhHHO.','OHHHHHHHHDHHHDHHDHHDHO.',
      'ODHHHHDnnnDnnnDnnDnDDO.','ODHHHDnnnsssssssssnnDO.','ODHHHDn.............O..','ODHHDn.................',
      '.ODHD..................','..ODD..................','...OD..................'],
    part:[
      '.....OOOOO....OOOO.....','....OhhlhlOOOOhllhO....','...OhllllllhhhlqlhhO...','..OhlhhhhhllhhlhhhllO..',
      '.OhlhhhhhhhhHhhHHhhlhO.','.OhhhhhhHHHhHHhhHHhhlO.','OhHhHhhhHHhhHhHhhHHhhO.','OHHhHhhHHhhHDHHHhhHhhO.',
      'OHhhHhhHhhHnnDHHhhHHHO.','OHhhHhhhhHnnnnDHHhhHHO.','ODHHhhHHHnnsssnDHhhHHO.','ODHHhHHHnnss...nDHhhHO.',
      '.ODHHHHn........nDHHHO.','.ODHHHn..........nDHO..','..OHH.............OD...','...OD..................'],
    wild:[
      '....OO....OOO.....OO...','...OhhOOOOllhOOOOOhO...','.OOhhhlqhhlhhhlhlhhOO..','..OhhlhhhlhhhllhhhlhhO.',
      '..OhhlhHhhllhhHhhhhllO.','.OhllhHHhlhhhHhHhHHlhO.','OhhhHhHHHHhHhhHhHhHhhOO','.OHHHHhhHhhhHhhhhHhhhHO',
      'OhhHhhHhhHHHhHHHhHHhHO.','OHhHHHhhHhHhhHnHHHHhHO.','.OHHHhhHhhHHHnnDHnDHHO.','OHHHhhHHhHHHnnsnDn.DHO.',
      '.OHHHHHHHDDn....D...O..','..OHHHDn...............','...OHH.................','....OD.................'],
    shag:[
      '......OOOO....OO.......','....OOhhhhOOOOlhOO.....','...OhhhlllllhhhhhOOO...','..OhhhhhhHHhhlhhhhhHO..',
      '..OhhhHHHHhhhhlhhHhhO..','.OhhhHhhhhhhHhhhhhHHhO.','.OhhHhhhllhhHHhHhhhHHO.','OhhHHhhlhhHhHHhHhhhHHO.',
      'OhHHhhhhhHHhHHhhHhhHHO.','OHHHhHHHhHHHHHHhHHhHHO.','OHHhhHHhHDHHHHHhHnHHHO.','OHHhHHHHnHHHDHHHHnnHHO.',
      '.OHHHHHn.DHDnHHHD..nHO.','.OHHHHn..DD..HHD....O..','.OHHHDn......HD........','..OHH........D.........',
      '..OHD..................','..OD...................'],
    long:[
      '.......OOOOOOOO........','.....OOhhlqqllhOOO.....','...OOhllllhhhlhhhhO....','..OhlhhhhhhhhHhhhlhO...',
      '.OhhhhhhHHHhHHHHhhlhO..','.OhlhhHHhhhhHhhHHhhlhO.','OhllhHHhlllHHHhhHHhlhO.','OhhhHhhlhhHHnDHHhhHhhO.',
      'OhhHhhhhhHHnnnDHHhHhhO.','OhhHhhHHHHnnswnDHHhHHO.','OHhhHHHDnnsssssnnDHhHO.','OHhhHHDnn.........DhhO.',
      'OHhhHDn............DHO.','OHhhHDn............DHO.','OHhHHD..............HO.','OHhHHD..............HO.',
      'OHhHHD..............HO.','OHHHHD..............HO.','OHHHD..............DHO.','OHHHD..............DHO.'],
    curl:[
      '......OOOOOO.OO........','....OOllqllhOhhOO......','...OhlhhhhhllhhlhOO....','..OhlhhHHhhhHhhlllhO...',
      '.OhhlhHhhHHHhhHHhhlhO..','.OhhHHhllhhHhhHHhhHHO..','OhllhhhlhHHhhHHHHhlhhO.','OhhHhhhhhHHhHHnDHhhlhO.',
      'OHHHHHHHHhhhHnnnDHHhhO.','.OhhhHHhhhHHnnssnDHHHO.','OhllhhHHHHnnsssssnDhHO.','OhhHhHHHnnss.....nHhhO.',
      'OHHhhHHn..........nHhO.','.OHHHH.............HHO.','OhllhH.............HhO.','OhhHhH.............HhO.',
      'OHHhhH.............HHO.','.OHHHD.............HHH.','OHhhHD.............HhO.','OHHHHD.............HHO.']
  };
  art(-11,-46,cuts[cut]||cuts.wave);
  if(trait==='gem')art(-2,-39,['gg.......gg','..gg...gg..','....gGg....','....GkG....','.....g.....']);
  if(trait==='flower')art(-12,-38,['..OdO..','OdfdfdO','OddGddO','.dGgGd.','OdgggdO','Ocd.dcO','.O...O.']);
  if(vampire){
    art(-10,-31,['OssO','OnnO','.OO.']);
    if(!bite)art(-1,-27,drink?['.OOOOOO.','.OUrrUO.','..OUUO..']:['.OOOOOOO','.nUOOUOn','..UnnU..']);
  }
  const canvas=typeof document==='undefined'?null:document.createElement('canvas');
  let pixels;
  if(canvas){canvas.width=68;canvas.height=52;pixels=canvas.getContext('2d');}
  const spans=[];
  for(let j=0;j<52;j++){
    const row=grid[j];
    for(let i=0;i<68;){let begin=i,col=row[i++];if(!col)continue;while(i<68&&row[i]===col)i++;
      if(!palette[col])throw new Error('Sprite palette '+col);
      if(pixels){pixels.fillStyle='#'+palette[col];pixels.fillRect(begin,j,i-begin,1);}
      else spans.push([begin-34,j-51,i-begin,'#'+palette[col]]);}
  }
  return pixels?canvas:spans;
}
function draw(ctx,id,x,y,scale=1,options={}){
  if(id==='Люцилла')id='Луцилла';
  if(!Object.prototype.hasOwnProperty.call(cast,id))id='Симона';
  const t=options.t||0, pose=['walk','bite','hurt','cheers'].includes(options.pose)?options.pose:'idle', facing=options.facing<0?-1:1;
  const delay=id.charCodeAt(1)*.177+id.length, f=Math.floor(t*(pose==='walk'?9:3)+delay)%4;
  const blink=(t+delay)%3.4<.105&&(pose==='idle'||pose==='walk')&&t>0;
  const key=id+pose+f+blink;
  let spans=cache.get(key);
  if(!spans){spans=make(id,pose,blink,f);cache.set(key,spans);}
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(facing*scale,scale);
  if(!Array.isArray(spans)){ctx.imageSmoothingEnabled=false;ctx.drawImage(spans,-34,-51);}
  else for(const [a,b,w,c] of spans){ctx.fillStyle=c;ctx.fillRect(a,b,w,1);}
  ctx.restore();
}
window.Folk={draw,ids:Object.keys(cast)};
})();
