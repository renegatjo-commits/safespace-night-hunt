'use strict';
const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]));
const player='Кориолан',friend='Гидеон',warlock='Морвран';
const aurors=['Виктор','Джон','Ноа'];
const ordinary=['Уиспер','Симона','Арсениус','Луцилла','Эван','Янус','Александрит','Энтони'];
const special=[warlock,...aurors,friend];
const choice=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,m=0,M=1)=>Math.max(m,Math.min(v,M));
const lerp=(a,b,q)=>a+(b-a)*q;
const smooth=q=>(q=clamp(q),q*q*(3-2*q));
const shuffled=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const seconds=60;
const format=sec=>Math.floor(sec/60).toString().padStart(2,'0')+':'+(sec%60).toString().padStart(2,'0');
const key='safeSpace.hunt1.';
function read(pref,def){try{return localStorage.getItem(key+pref)??def}catch{return def}}
function write(pref,val){try{localStorage.setItem(key+pref,val)}catch{}}
let best=Math.max(0,Number(read('best',0))||0);
let sound=read('audio','1')==='1',enabled=false,audio,mix;
let W,H,k,portrait,shortScreen;
let now=0,tickAt=0,mode='home',game=null,paused=false,helping=false,ready=false;
const canvas=ui.action,ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hitButtons=Array.from({length:6},(_,i)=>{
 const btn=document.createElement('button');btn.className='target';btn.hidden=true;
 btn.onpointerdown=e=>{if(e.button===0){e.preventDefault();act(i)}};
 btn.onclick=e=>{if(e.detail===0)act(i)};
 btn.onpointerenter=()=>{if(game)game.hover=i};
 btn.onpointerleave=()=>{if(game&&game.hover===i)game.hover=-1};
 ui.hits.appendChild(btn);return btn;
});
function unlock(){
 if(!sound)return;
 enabled=true;
 try{
  if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();mix=audio.createGain();mix.connect(audio.destination);mix.gain.value=.45}
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
 syncMusic();
}
function syncMusic(){
 ui.song.volume=mode==='home'?.28:mode==='result'?.23:.36;
 if(enabled && sound && !paused && !document.hidden)ui.song.play().catch(()=>{});
 else ui.song.pause();
}
function fx(what){
 if(!audio||!sound||!mix)return;
 const t=audio.currentTime;
 function wave(a,b,d,v,delay=0,shape='sine'){
  let o=audio.createOscillator(),g=audio.createGain(),p=t+delay;o.type=shape;
  o.frequency.setValueAtTime(a,p);o.frequency.exponentialRampToValueAtTime(b,p+d);
  g.gain.setValueAtTime(.0001,p);g.gain.linearRampToValueAtTime(v,p+.008);g.gain.exponentialRampToValueAtTime(.0001,p+d);
  o.connect(g);g.connect(mix);o.start(p);o.stop(p+d+.015);
 }
 if(what==='click')wave(510,170,.09,.19,0,'triangle');
 if(what==='rush')wave(330,45,.175,.21,0,'triangle');
 if(what==='bite'){wave(173,43,.19,.32);wave(1520,240,.12,.17,.025,'triangle');wave(850,1450,.11,.08,.115)}
 if(what==='lock'){for(const f of [331,791,1925,2731,3051,4626]){wave(f,f*.92,.28,.105);wave(f*.78,f*.8,.33,.13,.21)}wave(109,28,.32,.5,.21)}
 if(what==='clink'){[1840,2601,3980,4870].forEach(f=>wave(f,f,.58,.1));wave(90,60,.13,.15)}
 if(what==='curse'){wave(230,33,.88,.34,0,'triangle');wave(375,55,1.02,.16,.07,'sawtooth')}
 if(what==='sun')wave(1045,1035,1.4,.15);
}
function label(btn,text,icon){btn.title=text;btn.setAttribute('aria-label',text);picture(btn.firstElementChild,icon)}
function syncSound(){label(ui.sound,sound?'Выключить звук':'Включить звук',sound?'sound':'silent');ui.sound.setAttribute('aria-pressed',String(sound));if(mix)mix.gain.value=sound?.45:0}
ui.sound.onclick=()=>{
 sound=!sound;write('audio',sound?'1':'0');syncSound();if(sound){unlock();fx('click')}else syncMusic();
};
function fsUpdate(){
 const isFull=document.fullscreenElement||document.webkitFullscreenElement;
 label(ui.full,isFull?'Свернуть':'Во весь экран',isFull?'less':'full');
}
ui.full.onclick=async()=>{
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement) await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{const root=document.documentElement;await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)}
 }catch{ui.full.hidden=true}
};
document.addEventListener('fullscreenchange',fsUpdate);
document.addEventListener('webkitfullscreenchange',fsUpdate);
const canFS=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
function stage(next){
 mode=next;ui.stage.dataset.mode=next;
 const home=next==='home',playing=next==='play';
 ui.home.hidden=ui.best.hidden=!home;ui.hud.hidden=ui.hits.hidden=ui.pause.hidden=!playing;
 ui.result.hidden=next!=='result';ui.tips.hidden=true;
 ui.full.hidden=!home||!canFS;ui.veil.hidden=true;ui.paused.hidden=ui.rules.hidden=true;
 ui.home.inert=false;ui.hits.inert=false;document.querySelector('nav').inert=false;
 ui.best.querySelector('b').textContent=best;ui.pub.style.opacity='0';
 for(const b of hitButtons)b.hidden=true;
 paused=false;helping=false;
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
 syncMusic();
}
function main(){game=null;stage('home');fx('click')}
function help(value){
 helping=value;ui.veil.hidden=ui.rules.hidden=!value;
 ui.home.inert=value;document.querySelector('nav').inert=value;
 if(value){unlock();ui.veil.scrollTop=0;ui.close.focus({preventScroll:true})}
 else ui.how.focus({preventScroll:true});fx('click');
}
function hold(value){
 if(mode!=='play')return;
 paused=value;ui.hits.inert=value;document.querySelector('nav').inert=value;
 ui.veil.hidden=ui.paused.hidden=!value;
 if(value){ui.pauseInfo.textContent='Укушено '+game.score+'  •  '+format(Math.ceil(game.time));ui.veil.scrollTop=0;ui.resume.focus({preventScroll:true})}
 else {tickAt=performance.now();ui.resume.blur();unlock()}
 syncMusic();
}
ui.pause.onclick=()=>hold(true);ui.resume.onclick=()=>hold(false);
ui.how.onclick=()=>help(true);ui.close.onclick=()=>help(false);
ui.veil.onclick=e=>{if(e.target===ui.veil){if(helping)help(false);else if(paused)hold(false)}};
ui.back.onclick=ui.quit.onclick=main;
function points(){
 // Position of the sill or step in each painted background, relative scale, height hidden by sill, tilt.
 const data=portrait?[
 [135,523,.75,15,.36],[795,527,.77,15,-.34],[320,1000,.83,0,0],[618,991,.83,0,0],[194,1205,1.04,0,0],[774,1202,1.04,0,0]
 ]:[
 [344,180,.72,14,.36],[1430,192,.76,14,-.34],[551,640,.79,0,0],[1100,617,.79,0,0],[376,767,1,0,0],[1418,784,1,0,0]
 ];
 const dx=W/(portrait?941:1672),dy=H/(portrait?1672:941);
 return data.map(([x,y,a,clip,tilt],i)=>{
    const z=k*(portrait?5.3:4.7)*a;
    const px=x*dx,py=y*dy;
    const foot=py+z*clip;
    return {x:px,y:foot,sill:py,z,clip,tilt:tilt*dy/dx,dir:i%2?-1:1,top:foot-z*47};
 });
}
let spots;
function resize(){
 W=Math.round(innerWidth);H=Math.round(innerHeight);portrait=W<H;shortScreen=H<510&&!portrait;
 k=portrait?Math.min(W/941,H/1672):Math.min(W/1672,H/941);
 const ratio=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.imageSmoothingEnabled=false;
 spots=points();if(mode==='play')game.dirty=true;
}
window.addEventListener('resize',resize);
function spawn(forceRegular=false){
 let g=game;
 const list=g.targets.filter(Boolean);
 const diff=(seconds-g.time)/seconds;
 if(list.length>=(diff<.26?2:3))return;
 let free=g.targets.map((a,i)=>a?-1:i).filter(i=>i>=0 && (!g.attack||g.attack.i!==i));
 if(free.length>1)free=free.filter(i=>i!==g.last);
 if(!free.length)return;
 if(list.length){
  // Separate nearby shop steps, especially on narrow displays.
  const apart=free.filter(i=>!list.some(a=>Math.abs(a.i-i)===2&&a.i>=2&&i>=2));
  if(apart.length)free=apart;
 }
 let slot=choice(free);
 let danger=!forceRegular && g.sequence>=2 && (g.since>=2 || g.since===1&&Math.random()<.54) && !list.some(a=>special.includes(a.name));
 let name;
 if(danger){
   if(!g.specials.length)g.specials=shuffled(special);
   name=g.specials.shift();g.since=0;
 }else{
   if(!g.bag.length)g.bag=shuffled(ordinary);
   let pos=g.bag.findIndex(n=>!list.some(a=>a.name===n)&&n!==g.lastName);
   if(pos<0){g.bag=shuffled(ordinary);pos=g.bag.findIndex(n=>!list.some(a=>a.name===n)&&n!==g.lastName)}
   name=g.bag.splice(pos,1)[0];g.since++;
 }
 const ttl=g.sequence<2?3.15:2.55-diff*1.25+Math.random()*.23;
 g.targets[slot]={i:slot,name,ttl,age:0};g.last=slot;g.lastName=name;g.sequence++;g.dirty=true;
}
function hud(){
 const n=Math.max(0,Math.ceil(game.time));if(game.lastTime!==n){
   ui.time.textContent=format(n);ui.clock.classList.toggle('hurry',n<=10);game.lastTime=n;
 }
 if(game.lastScore!==game.score){ui.score.textContent=game.score;game.lastScore=game.score}
}
function start(){
 unlock();fx('click');stage('play');
 game={time:seconds,score:0,sequence:0,since:0,bag:[],specials:[],targets:Array(6).fill(null),next:1,attack:null,hover:-1,last:-1,dirty:true,elapsed:0,queue:null,bestAtStart:best,finish:null};
 tickAt=performance.now();hud();
 if(ready)spawn(true);
 ui.tips.textContent=ready?'Нажми на героя, чтобы укусить':'Зажигаем фонари…';ui.tips.hidden=false;
}
ui.got.onclick=ui.start.onclick=ui.again.onclick=ui.retry.onclick=start;
function act(i){
 if(mode!=='play'||paused||!game.targets[i]||(game.time<=0&&!game.accepted))return;
 if(game.attack){if(!special.includes(game.attack.name) && game.queue===null)game.queue=i;return}
 const target=game.targets[i];
 game.targets[i]=null;game.attack={i,name:target.name,t:0,contact:false};game.dirty=true;game.hover=-1;
 hitButtons[i].hidden=true;ui.tips.hidden=true;unlock();fx('rush');
}
function finish(type,name=''){
 const g=game;if(g.finish)return;
 g.finish={type,name,t:0,clinked:false};g.attack=null;g.targets.fill(null);
 stage('scene');if(type==='pub'){ui.pub.style.opacity='0'}
 else fx(type==='jail'?'lock':type==='nec'?'curse':'sun');
}
function result(){
 const {type,name}=game.finish;
 let strings={
  jail:['ПОРАЖЕНИЕ','В Азкабан!','На запястьях щёлкнули кандалы. '+name+' уже вызвал конвой.'],
  nec:['ПОРАЖЕНИЕ','Вы укусили некроманта','Морвран велел мёртвым замереть. Кориолан замер.'],
  pub:['ВСТРЕЧА С ГИДЕОНОМ','В «Дырявый котёл»!','— Кориолан, убери клыки. Я угощаю!'],
  sunrise:['КОСОЙ ПЕРЕУЛОК','Рассвет',game.score?'Кориолан успел скрыться до первых лучей солнца.':'Кориолан вернулся домой голодным.']
 }[type];
 ui.endingTag.textContent=strings[0];ui.endingTitle.textContent=strings[1];ui.endingLine.textContent=strings[2];
 ui.total.textContent=game.score;ui.record.textContent=game.score>game.bestAtStart?'Новый рекорд':'Рекорд';ui.newBest.textContent=best;
 stage('result');if(type==='pub')ui.pub.style.opacity='1';
}
function update(dt){
 if(paused||!game)return;
 const g=game;
 if(g.finish){
   const f=g.finish;f.t+=dt;
   if(f.type==='pub'&&f.t>=1.35&&!f.clinked){f.clinked=true;fx('clink')}
   if(mode==='scene'&&f.t>=(f.type==='pub'?1.65:1.04))result();
   return;
 }
 if(!ready)return;
 if(g.sequence===0){spawn(true);ui.tips.textContent='Нажми на героя, чтобы укусить'}
 g.elapsed+=dt;g.time=Math.max(0,seconds-g.elapsed);
 if(g.elapsed>2.7)ui.tips.hidden=true;
 const a=g.attack;
 if(a){
   a.t+=dt;
   if(a.name===friend && a.t>=.22){finish('pub',friend);return}
   if(a.t>=.22&&!a.contact){
     a.contact=true;fx('bite');
     if(!special.includes(a.name)){g.score++;if(g.score>best){best=g.score;write('best',best)}}
   }
   if(a.t>=.53&&special.includes(a.name)){finish(a.name===warlock?'nec':'jail',a.name);return}
   if(a.t>=.61){g.attack=null;g.dirty=true;g.next=Math.min(.14,g.next);if(g.queue!==null){const queued=g.queue;g.queue=null;g.accepted=true;act(queued);g.accepted=false}}
 }
 if(g.time<=0){hud();if(!g.attack)finish('sunrise');return}
 for(const t of g.targets)if(t){
   if(t.i!==g.queue)t.age+=dt*(g.attack ? .42 : 1);
   if(t.age>=t.ttl){g.targets[t.i]=null;g.dirty=true}
 }
 g.next-=dt;
 if(g.next<=0||(!g.attack&&!g.targets.some(Boolean))){
   spawn();g.next=lerp(1.06,.53,g.elapsed/seconds)*(.9+.16*Math.random());
 }
 hud();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')hold(true);syncMusic()});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.code==='Escape'||e.code==='KeyP'){
   if(helping)help(false);else if(mode==='play')hold(!paused);else if(mode==='result')main();return;
 }
 if(e.code==='KeyM'){ui.sound.click();return}
 if(mode==='play'&&!paused&&/^(Numpad|Digit)[1-6]$/.test(e.code)){act(Number(e.code.slice(-1))-1);e.preventDefault();return}
 if((e.code==='Enter'||e.code==='Space')&&document.activeElement.tagName!=='BUTTON'){
   if(mode==='home'||mode==='result')start();else if(mode==='play')hold(!paused);e.preventDefault();
 }
});
resize();stage('home');syncSound();fsUpdate();
Promise.allSettled([document.fonts.load('20px Alley'),ui.alley.decode(),ui.narrow.decode()]).then(()=>{ready=true;if(game)game.dirty=true});
const TAU=Math.PI*2;
function patch(x,y,w,h,color,step=3){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);step=Math.max(1,Math.round(step));
 ctx.fillStyle=color;
 ctx.fillRect(x+step,y,w-step*2,h);ctx.fillRect(x,y+step,w,h-step*2);
}
function light(x,y,r,color){
 if(r<1)return;const gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,color.slice(0,7)+'00');ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function glitter(x,y,s,c){
 ctx.fillStyle=c;x=Math.round(x);y=Math.round(y);s=Math.max(1,Math.round(s));
 ctx.fillRect(x-s*2,y,s*5,s);ctx.fillRect(x,y-s*2,s,s*5);ctx.fillStyle='#fffee0';ctx.fillRect(x,y,s,s);
}
function pen(text,x,y,size,fill='#ffefdc',edge='#11091c',align='center'){
 ctx.font=size+'px Alley, monospace';ctx.textAlign=align;ctx.textBaseline='middle';
 x=Math.round(x);y=Math.round(y);if(edge){ctx.strokeStyle=edge;ctx.lineWidth=Math.max(2,size*.18);ctx.lineJoin='round';ctx.strokeText(text,x,y)}
 ctx.fillStyle=fill;ctx.fillText(text,x,y);
}
function shadow(x,y,z){
 ctx.fillStyle='#05021699';ctx.beginPath();ctx.ellipse(x,y-1*z,16*z,3.8*z,0,0,TAU);ctx.fill();
 ctx.fillStyle='#070317a8';ctx.beginPath();ctx.ellipse(x,y-1*z,10*z,2*z,0,0,TAU);ctx.fill();
}
function person(id,x,y,z,facing,pose='idle',t=now){
 Folk.draw(ctx,id,x,y,z,{t,facing,pose});
}
const dust=Array.from({length:68},(_,i)=>({x:Math.random(),y:Math.random(),phase:Math.random()*TAU,speed:Math.random()*.018+.008}));
function air(){
 if(reduced)return;
 const home=mode==='home';
 for(let i=0;i<dust.length;i++){
    const p=dust[i],f=(p.y+now*p.speed)%1;
    const alpha=Math.pow(Math.max(0,Math.sin(now*1.67+p.phase)),2);
    if(alpha<.05)continue;
    const x=(p.x+.022*Math.sin(now*.5+p.phase))*W,y=(1-f)*H;
    if(home&&(portrait?y>H*.46:x>W*.41&&x<W*.87&&y>H*.13&&y<H*.83))continue;
    const s=Math.max(.9,k*(1+i%3));
    ctx.globalAlpha=alpha*(home?.85:.68);
    if(i%5===0)glitter(x,y,s,'#ffe1a1');
    else{ctx.fillStyle=i%2?'#ffbd65':'#f6caff';ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(s*1.25),Math.ceil(s*1.25))}
 }
 ctx.globalAlpha=1;
 if(home){
  if(!portrait){
   light(.047*W,.239*H,115*k,'#fc7620'+Math.floor(43+Math.sin(now*3.1)*12).toString(16));
   light(.916*W,.241*H,91*k,'#fd752432');
  }
  return;
 }
 if(game?.finish)return;
 const lights=portrait?[[.256,.48],[.716,.477],[.51,.552],[.477,.135]]:[[.276,.436],[.671,.514],[.145,.355],[.948,.5]];
 for(let i=0;i<lights.length;i++){const [x,y]=lights[i];light(x*W,y*H,k*105,'#ffb22f'+Math.floor(35+Math.sin(i+now*4)*10).toString(16))}
 const clock=now%13;
 if(clock<5.4)for(let i=0;i<3;i++){
   const x=(.22+clock*.12-.045*i)*W;
   const y=((portrait?.16:.092)+Math.sin(clock*2+i)*.033+i*.008)*H;
   pixels(ctx,Math.sin(now*13+i)>0?'bat':'bat2',x,y,k*(2.5-i*.45),{w:'#120c29'});
 }
}
function targetBounds(target){
 const a=spots[target.i],{x,sill,top,z,clip}=a;
 let fs=Math.max(shortScreen?14:15,k*(portrait?38:27));
 const pad=Math.max(2,Math.round(3.3*k));
 ctx.font=fs+'px Alley, monospace';
 const lw=Math.ceil(ctx.measureText(target.name).width+fs*(portrait?1.15:2.27)),lh=Math.ceil(fs*1.53);
 const lx=clamp(x-lw/2,pad,W-pad-lw),ly=clip?sill+Math.max(5,z*3):top-lh-2*z;
 const left=Math.max(0,Math.min(lx,x-18*z)),right=Math.min(W,Math.max(lx+lw,x+18*z));
 const t=Math.max(0,Math.min(ly,top-3*z)),b=Math.min(H,Math.max(sill+z*2,ly+lh)+2);
 return {fs,pad,lx,ly,lw,lh,x:left,y:t,w:right-left,h:b-t};
}
function syncTargets(){
 const g=game;
 for(let i=0;i<6;i++){
   const t=g.targets[i],b=hitButtons[i];b.hidden=!t;
   if(!t)continue;
   const box=targetBounds(t);t.box=box;
   b.setAttribute('aria-label',t.name+', '+(i+1));b.setAttribute('aria-keyshortcuts',String(i+1));
   b.style.left=box.x+'px';b.style.top=box.y+'px';b.style.width=box.w+'px';b.style.height=box.h+'px';
 }
 g.dirty=false;
}
function drawName(t,lit){
 const {fs,pad,lx:x,ly:y,lw:w,lh:h}=t.box;
 const line=lit?'#fff5b4':'#e9b477';
 patch(x-pad,y-pad,w+2*pad,h+3*pad,'#0e071c',pad*2);
 patch(x,y,w,h,line,pad);
 patch(x+pad,y+pad,w-2*pad,h-2*pad,lit?'#5c1834':'#190e2c',pad);
 const remaining=1-t.age/t.ttl;
 ctx.fillStyle=remaining<.24?'#ff4a69':'#ffce6b';
 ctx.fillRect(Math.round(x+pad),Math.round(y+h-pad),Math.ceil((w-pad*2)*remaining),pad);
 ctx.fillStyle='#552039';
 if(!portrait){
   patch(x+pad,y+pad,fs*1.15,h-2*pad,'#562342',pad);
   pen(String(t.i+1),x+fs*.69,y+h/2,fs*.87,'#ffdc86',null);
 }
 pen(t.name,x+w/2+(portrait?0:fs*.58),y+h/2,fs,'#fff3d4',null);
}
function visit(t){
 const a=spots[t.i],{x,y,z,clip,dir,tilt,sill}=a;
 const u=Math.min(smooth(t.age/.165),smooth((t.ttl-t.age)/.2)),lit=game.hover===t.i||game.queue===t.i;
 const ox=clip?0:(1-u)*dir*z*-11,oy=clip?(1-u)*z*35:(1-u)*z*4;
 ctx.save();
 if(clip){
   ctx.beginPath();ctx.moveTo(x-25*z,0);ctx.lineTo(x+25*z,0);ctx.lineTo(x+25*z,sill+25*z*tilt);ctx.lineTo(x-25*z,sill-25*z*tilt);ctx.closePath();ctx.clip();
 }else shadow(x,sill,z);
 ctx.globalAlpha=.35+u*.65;
 light(x,y-z*26,z*34,'#160d28ee');
 light(x,y-z*29,z*25,lit?'#fff09acc':'#ffcb7955');
 person(t.name,x+ox,y+oy,z,dir,(!clip&&u<1)?'walk':'idle',now+t.i);
 ctx.restore();
 if(t.age<.42&&!reduced){
   const f=t.age/.42;
   ctx.globalAlpha=1-f;for(let i=0;i<3;i++)glitter(x+(i===1?-1:1)*z*(11+7*f),y-z*(37-i*8+9*f),z*.7,'#ffcd72');ctx.globalAlpha=1;
 }
 drawName(t,lit);
}
function heroPoint(){
 const z=k*(portrait?6.6:5.8);
 return {x:.5*W,y:(portrait?.925:.97)*H,z};
}
function idle(){
 const {x,y,z}=heroPoint();
 const see=game.targets[game.hover]||game.targets.find(Boolean);
 const f=see?(spots[see.i].x>x?1:-1):1;
 shadow(x,y,z);light(x,y-23*z,33*z,'#140929b1');
 person(player,x,y,z,f);
}
function bite(a){
 const s=spots[a.i],home=heroPoint(),q=a.t,dir=s.dir;
 const y=s.y,z=s.z,who=a.name;
 const approach=smooth(q/.19),back=smooth((q-.435)/.175);
 let dest=s.x+z*dir*(23-5*smooth((q-.155)/.07));
 const travel=approach-back;
 let hx=lerp(home.x,dest,travel),hy=lerp(home.y,y,travel),hz=lerp(home.z,z,travel);
 const contact=clamp((q-.22)/.38),recoil=clamp(contact*4);
 const tx=s.x-dir*recoil*z*1.6;
 const fade=1-smooth((q-.42)/.14);
 if(!reduced&&q<.19){
  for(let n=0;n<6;n++){
   const f=Math.max(0,approach-n*.065),px=lerp(home.x,dest,f),py=lerp(home.y,y,f);
   ctx.globalAlpha=(6-n)*.055;person(player,px,py,lerp(home.z,z,f),-dir,'walk');
  }ctx.globalAlpha=1;
 }
 light(s.x+10*dir*z,y-24*z,z*48,'#160d26cf');
 if(!s.clip)shadow(s.x,y,z);
 ctx.save();
 if(s.clip){
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,0);ctx.lineTo(W,s.sill+dir*6*z);ctx.lineTo(s.x+16*z,s.sill+16*z*s.tilt);ctx.lineTo(s.x-16*z,s.sill-16*z*s.tilt);ctx.lineTo(0,s.sill-dir*6*z);ctx.closePath();ctx.clip();
 }
 ctx.globalAlpha=fade;person(who,tx,y+z*(1-fade)*9,z,dir,a.contact?'hurt':'idle');ctx.restore();
 let f=q<.435?-dir:dir;
 if(q>.178&&q<.438&&who!==friend){
   light(tx+dir*6*z,y-z*24,z*(17+recoil*8),'#fc12488f');
   person(player,hx,hy,hz,f,'bite');
 }else person(player,hx,hy,hz,f,'walk');
 if(a.contact){
  const ax=tx+6*z*dir,ay=y-24*z;
  const color=who===warlock?'#bb70ff':'#fa2147';
  if(contact<.35)glitter(ax,ay,(1-contact)*z*2.35,'#ffd484');
  for(let i=0;i<11;i++){
   const angle=i*TAU/11+.4,dist=(4+contact*(13+(i%3)*7))*z;
   const px=ax+Math.cos(angle)*dist,py=ay+Math.sin(angle)*dist+contact*contact*14*z;
   ctx.fillStyle=i%3?color:'#ffd59b';const size=z*(2.03-contact);
   ctx.fillRect(Math.round(px),Math.round(py),Math.ceil(size),Math.ceil(size*1.4));
  }
  if(!special.includes(who)){
    const row=Math.max(22,y-(49+contact*9)*z);
    pen('+1',ax,row,Math.max(24,11*z),'#ffdf82');
    pixels(ctx,'drop',ax+z*7,row-5*z,Math.max(1,z*.66));
  }
 }
}
function shackles(x,y,z,t){
 const a=1-smooth((t-.05)/.34),scale=z*.94;
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function link(cx,cy,w,h){
  const px=cx-w*.5,py=cy-h*.5;
  for(let i=0;i<4;i++){
    let col=['#09071b','#626580','#d8e6ff','#25243d'][i];
    let l=px+i,r=px+w-i-1,u=py+i,d=py+h-i-1;
    rect(l+2,u,w-i*2-4,1,col);rect(l+2,d,w-i*2-4,1,col);
    rect(l,u+2,1,h-i*2-4,col);rect(r,u+2,1,h-i*2-4,col);
    for(let b of [l+1,r-1])for(let f of [u+1,d-1])rect(b,f,1,1,col)
  }
 }
 for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);ctx.translate(38*a+5,0);
    for(let i=1;i<=9;i++)link(10+i*8,Math.sin(i*.27)*6-i*.41,13,i%2?7:10);
    link(11,0,17,18);rect(6,4,11,7,'#151326');rect(7,4,9,6,'#838ba6');rect(7,4,9,1,'#e3e7fc');rect(10,6,3,2,'#0e0920');rect(11,8,1,1,'#0e0920');ctx.restore()
 }
 ctx.restore();
}
function dark(alpha){
 ctx.fillStyle='rgba(9,4,27,'+clamp(alpha)+')';ctx.fillRect(0,0,W,H);
}
function bottomShade(){
 const g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,'#09051aea');g.addColorStop(.26,'#0a0526a6');g.addColorStop(.49,'#0c051e1a');g.addColorStop(.68,'#0d081f92');g.addColorStop(1,'#08041af8');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
function ending(f){
 const t=f.t,mid=W/2,fade=smooth(t/.45);
 const z=Math.min(H*(portrait?.0062:.0069),W*.0126),yy=H*(portrait?.645:.643);
 if(f.type==='pub'){
   const home=heroPoint();
   if(t<.88){
     const u=smooth(t/.9);
     const z1=home.z*(1-u*.48);
     const walkY=home.y-(home.y-H*.66)*u,xx=mid+Math.sin(u*TAU)*W*.03;
     for(let i=-1;i<=1;i+=2){
       const x=xx+i*17*z1;shadow(x,walkY,z1);
       person(i===-1?player:friend,x,walkY,z1,1,'walk',now+(i===1?.25:0));
     }
     dark(smooth((t-.51)/.37));return;
   }
   ui.pub.style.opacity='1';dark(.28);bottomShade();
   const close=smooth((t-1.08)/.25),puff=Math.max(0,1-Math.abs(t-1.4)*7);
   for(let i=-1;i<=1;i+=2){
     const x=mid+i*z*(23-3*close+Math.sin(now*3)*.64),bob=Math.round(Math.sin(t*7+i)*z*.37);
     shadow(x,yy,z);person(i===-1?player:friend,x,yy+bob-puff*z*2,z,-i,close>.12?'cheers':'idle')
   }
   const sparkle=(t-1.3)%2.55;
   if(sparkle>0&&sparkle<.67)for(let i=-1;i<=1;i++)glitter(mid+i*9*z*sparkle,yy-z*(32+sparkle*(19-7*Math.abs(i))),z*.87*(1-sparkle),'#ffca50');
   dark(1-smooth((t-.88)/.34));return;
 }
 if(f.type==='sunrise'){
   const sun=ctx.createLinearGradient(0,0,0,H);
   sun.addColorStop(0,'#fa7f86c2');sun.addColorStop(.6,'#ffb44d94');sun.addColorStop(1,'#83437251');
   ctx.fillStyle=sun;ctx.globalAlpha=fade;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
   light(mid,H*.46,260*k,'#ffe382cf');bottomShade();
   shadow(mid,yy,z);person(player,mid,yy,z,-1,t<1?'walk':'idle');return;
 }
 dark(.61*fade);bottomShade();
 const trap=f.type==='jail';
 light(mid,yy-23*z,52*z,trap?'#465897a6':'#8c2ec5b9');
 if(trap){
   shadow(mid,yy,z);
   person(player,mid,yy,z,1,'hurt');shackles(mid-2*z,yy-18*z,z*.90,t);
   if(t>.37&&t<.67)for(let i of [-1,1])glitter(mid+i*15*z,yy-15*z,(.67-t)*z*4,'#ffbf57');
 }else{
   const gap=(13+smooth(t/.35)*5)*z;
   shadow(mid+gap,yy,z);shadow(mid-gap,yy,z);
   person(player,mid-gap,yy,z,1,'hurt');
   person(warlock,mid+gap,yy,z,-1);
   for(let i=0;i<14;i++){
    const u=(t*.44+i/14)%1;ctx.globalAlpha=Math.sin(u*Math.PI);
    const x=mid+Math.sin(u*8+i*13)*z*(22+i%4*6);
    ctx.fillStyle=i%2?'#b768ff':'#fae1ff';ctx.fillRect(x,yy-z*u*45,z,z*1.6);
   }
   ctx.globalAlpha=1;
   const q=z*.99;pixels(ctx,'skull',mid-q*7.5,yy-z*(45+Math.sin(now*4)*1.4),q,{s:'#4f246f',W:'#e5bfff'});
 }
}
function draw(){
 ctx.clearRect(0,0,W,H);
 air();if(mode==='home'||!game)return;
 if(game.finish){ending(game.finish);return}
 if(game.dirty)syncTargets();
 for(const target of game.targets)if(target)visit(target);
 if(game.attack)bite(game.attack);else idle();
}
function frame(ms){
 const dt=tickAt?Math.min(.125,Math.max(0,(ms-tickAt)*.001)):0;tickAt=ms;
 if(!paused&&!document.hidden){
    now+=dt;update(dt);draw();
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
