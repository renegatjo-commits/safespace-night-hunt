'use strict';
const byId=id=>document.getElementById(id);
const art={
  cup:[
  '..yyyyyyyyyyy..','..yWWyyyyyyyo..','yyyWyyyyyyyooyy','y.yWyyyyyyyoo.y','y.yWyyyyyyyoo.y','yyoWyyyyyyyooyy','.yyoWyyyyyooyy.','...ooWyyyooo...','....ooooooo....','......yyo......','......yyo......','....oyyyooo....','...yWyyyyyyo...','...ooooooooo...'],
  book:[
  '.yyyyy.....yyyyy.','.yWWWWyy.yyWWWWy.','oyWyyWWyyyWWyyWyo','oyWWWWWyoyWWWWWyo','oyWyyyWyoyWyyyWyo','oyWWWWWyoyWWWWWyo','oyWyyyWyoyWyyyWyo','oyWWWWWyoyWWWWWyo','oyyyyyWyoyWyyyyyo','ooooooyyyyyoooooo','......ooooo......'],
  fang:[
  '..wwwwwwwwwwwwww..','w.wwwwwwwwwwwwww.w','wwWWWWWWWWWWWWWWww','wWWWWWWWWWWWWWWWWw','.WWWWWWWWWWWWWWWW.','.WWWwsssssssswWWW.','.WWWw........wWWW.','..WWw........wWW..','..WWw........wWW..','..WWs........sWW..','...W..........W...','...W....r.....W...','........rr........','.......rrRr.......','......rrWRRr......','......rrWRRr......','......drRRrd......','.......dddd.......'],
  drop:[
  '......r......','......r......','.....rrr.....','.....rRr.....','....rRRRr....','...rRRRRRr...','..rWWRRRRRr..','..rWRRRRRRr..','.rWWRRRRRRrd.','.rWRRRRRRRrd.','.rWRRRRRRrrd.','.rrRRRRRrrrd.','..rrRRRrrrd..','...rrrrrrd...','....ddddd....'],
  sound:[
  '......y........','.....yy....y...','....yyy.....y..','...yyyy..y...y.','yyyyyyy...y..y.','yyyyyyy...y...y','yyyyyyy...y...y','yyyyyyy...y...y','yyyyyyy...y..y.','...yyyy..y...y.','....yyy.....y..','.....yy....y...','......y........'],
  silent:['......y........','.....yy........','....yyy........','...yyyy........','yyyyyyy..y...y.','yyyyyyy...y.y..','yyyyyyy....y...','yyyyyyy...y.y..','yyyyyyy..y...y.','...yyyy........','....yyy........','.....yy........','......y........'],
  full:['yyyyy...yyyyy','yyyyy...yyyyy','yy.........yy','yy.........yy','yy.........yy','.............','.............','.............','yy.........yy','yy.........yy','yy.........yy','yyyyy...yyyyy','yyyyy...yyyyy'],
  less:['...yy...yy...','...yy...yy...','...yy...yy...','yyyyy...yyyyy','yyyyy...yyyyy','.............','.............','.............','yyyyy...yyyyy','yyyyy...yyyyy','...yy...yy...','...yy...yy...','...yy...yy...'],
  timer:['yyyyyyyyyyy','.y.......y.','.y.yyyyy.y.','.y.yyyyy.y.','..y.yyy.y..','...y.y.y...','....y.y....','...y.y.y...','..y..y..y..','.y..yyy..y.','.y.yyyyy.y.','.yyyyyyyyy.','yyyyyyyyyyy'],
  pause:Array(11).fill('yyyy...yyyy'),
  close:['yy.......yy','yyy.....yyy','.yyy...yyy.','..yyy.yyy..','...yyyyy...','....yyy....','...yyyyy...','..yyy.yyy..','.yyy...yyy.','yyy.....yyy','yy.......yy'],
  restart:['.....wwwww...','...wwwwwwww..','.w.ww....www.','.www......ww.','.wwwww.....ww','.wwwww.....ww','...........ww','..w........ww','.www......ww.','..ww.....www.','...wwwwwwww..','.....wwww....'],
  skull:['....sssssss....','..ssWWWWWWWss..','.sWWWWWWWWWWWs.','.sWWWWWWWWWWWs.','sWWWWWWWWWWWWWs','sWssssWWWssssWs','sWssssWWWssssWs','sWssssWsWssssWs','.sWWWsssWWWWWs.','..ssWWWWWWWss..','...sWWWWWWWs...','...sWsWsWsWs...','...sWsWsWsWs...','...sssssssss...'],
  bat:['.............','ww.........ww','.ww.w...w.ww.','.wwwwwwwwwww.','..wwwwwwwww..','..w.wwwww.w..','.....www.....','......w......'],
  bat2:['.............','.............','....w...w....','...wwwwwww...','.wwwwwwwwwww.','wwwwwwwwwwwww','w..w.www.w..w','......w......']
};
const palette={W:'#fff8e4',w:'#ffebcf',s:'#b999ad',y:'#ffda86',o:'#d98241',R:'#ff3952',r:'#d4143f',d:'#830832'};
function pixels(ctx,id,x,y,size,colors=palette) {
  const pat=art[id];
  for(let j=0;j<pat.length;j++)for(let i=0;i<pat[j].length;i++){
    const c=colors[pat[j][i]];if(!c)continue;
    ctx.fillStyle=c;ctx.fillRect(Math.floor(x+i*size),Math.floor(y+j*size),Math.ceil(size),Math.ceil(size));
  }
}
function picture(el,name) {
  const c=document.createElement('canvas'),p=art[name];c.width=p[0].length;c.height=p.length;
  pixels(c.getContext('2d'),name,0,0,1);el.replaceChildren(c);
}
document.querySelectorAll('[data-pic]').forEach(el=>picture(el,el.dataset.pic));
for(const [id,names] of [['nec',['Морвран']],['aur',['Виктор','Джон','Ноа']],['gid',['Гидеон']]]){
 const c=byId(id+'Icon');names.forEach((name,i)=>Folk.draw(c.getContext('2d'),name,c.width/2+(i-(names.length-1)/2)*21,47,1,{}));
}
// Pixel-cut lettering. Each letter is outlined on a 22 by 26 grid.
(function logo(){
 const cv=byId('wordmark'),cx=cv.getContext('2d'),W=cv.width,H=cv.height;
 const edge='0,0 10,0 8,2 8,24 10,26 0,26 2,24 2,2';
 const letters={
  Н:[edge,'12,0 22,0 20,2 20,24 22,26 12,26 14,24 14,2','6,11 11,11 15,8 15,15 11,15 7,17'],
  О:['0,5 5,0 17,0 22,5 22,21 17,26 5,26 0,21','!6,5 8,3 12,3 16,6 16,21 14,23 10,23 6,20'],
  Ч:['0,0 10,0 8,2 8,11 10,13 15,13 15,16 5,16 2,13 2,2','12,0 22,0 20,2 20,24 22,26 12,26 14,24 14,2'],
  А:['0,26 2,23 9,2 7,0 15,0 22,23 24,26 13,26 15,24 14,20 7,20 6,24 8,26','!8,17 11,8 13,17'],
  Я:['1,4 5,0 22,0 20,2 20,24 22,26 12,26 14,24 14,15 12,15 7,24 8,26 -1,26 6,15 1,11','!7,5 9,3 14,3 14,12 9,12 7,10'],
  Х:['0,0 11,0 9,2 12,8 16,2 15,0 22,0 14,12 21,24 23,26 12,26 14,24 10,17 6,24 7,26 -1,26 8,13 2,2'],
  Т:['0,0 22,0 22,7 18,3 14,3 14,24 16,26 6,26 8,24 8,3 4,3 0,7']
 };
 function inside(x,y,poly){let ok=false;
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){
     const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)ok=!ok;
   }return ok;
 }
 function row(word,base,pitch,size,tone){
   const data=new Uint8Array(W*H);
   let pos=(W-(word.length-1)*pitch-22*size)/2;
   for(const letter of word){
     const x0=Math.round(pos);
     for(const source of letters[letter]){
       const clear=source.startsWith('!');const poly=source.replace('!','').split(' ').map(item=>item.split(',').map(Number));
       for(let j=0;j<26*size;j++)for(let i=-2;i<25*size;i++)
          if(inside((i+.5)/size,(j+.5)/size,poly))data[(base+j)*W+x0+i]=clear?0:1;
     }pos+=pitch;
   }
   if(tone){
     for(const [x,h] of [[17,5],[20,3],[61,3],[70,6],[92,2],[111,5],[139,6],[142,3]]){
       let y=base+Math.floor(26*size);while(y>base+10&&!data[y*W+x])y--;
       if(y<base+25) continue;
       for(let i=1;i<=h;i++){data[(y+i)*W+x]=1;if(i<h-1)data[(y+i)*W+x+1]=1}
     }
   }
   const colors=tone?['#ffb085','#ff766e','#ff5159','#f33144','#de1039','#bd0937','#920834','#5b1033']:['#ffffed','#fff6cf','#ffecb9','#ffde98','#ffc872','#f4ac52','#ce7340','#934045'];
   function fill(a,b,x,y,color){cx.fillStyle=color;for(let i=0;i<data.length;i++){if(data[i])cx.fillRect((i%W)+x,Math.floor(i/W)+y,a,b)}}
   fill(5,7,-2,-2,'#09051c');fill(3,5,-1,-1,tone?'#410822':'#5e2230');
   for(let k=0;k<data.length;k++)if(data[k]){
     const y=Math.floor(k/W),v=(y-base)/(26*size);
     let index=v<.13?1:v<.33?2:v<.53?3:v<.76?4:v<.94?5:6;
     if(!data[k-W]||!data[k-1])index=0;
     if(!data[k+1])index=Math.min(7,index+2);
     if(!data[k+W])index=7;
     cx.fillStyle=colors[index];cx.fillRect(k%W,y,1,1);
   }
 }
 row('НОЧНАЯ',4,25,1,0);row('ОХОТА',35,30,1.18,1);
 function star(x,y){cx.fillStyle='#ffb77a';cx.fillRect(x-1,y-1,3,3);cx.fillStyle='#fff9ce';cx.fillRect(x-3,y,7,1);cx.fillRect(x,y-4,1,9)}
 star(24,5);star(143,26);star(89,37);
})();
