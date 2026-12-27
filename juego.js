const x=document.getElementById('g').getContext('2d'),$=i=>document.getElementById(i);
const LV=[
{n:'1. EL BOSQUE OLVIDADO',b:'GUARDIÁN DEL BOSQUE',s:['#8fd0ff','#d8f2b8'],gr:'#3f7d2c',tr:'#1e6b34',fo:'#3d7a35',e:3,hp:6,z:1.05,
 dlg:[['SOFÍA, EL HADA GUARDIANA','Jorge, soy yo. Te acompañaré en los momentos importantes. Recoge 5 cristales, abre el cofre y derrota al Guardián.'],
      ['JORGE','Recuperaré a mi hijo, Malakor. Cueste lo que cueste.']]},
{n:'2. LA GUARIDA DE RUINOR',b:'RUINOR, EL OGRO',s:['#f2a868','#ecd9ae'],gr:'#7a5a3a',tr:'#5f4025',fo:'#96683a',e:3,hp:14,z:1.75,
 dlg:[['JORGE','Cuevas, montañas y puentes peligrosos... Ruinor está cerca.'],
      ['RUINOR','¡NADIE PASA POR MI GUARIDA!']]},
{n:'3. EL BOSQUE DE VEXAR',b:'VEXAR, LA BRUJA',s:['#241d4d','#5a4a7a'],gr:'#2c3a2c',tr:'#14231a',fo:'#6a4390',e:4,hp:14,z:1.2,sh:1,
 dlg:[['JORGE','Niebla, hechizos, árboles retorcidos... ¿Ese ladrido?'],
      ['¡COMANDO!','¡Guau! Tu perro negro te encontró. Te seguirá y olfateará los cristales.'],
      ['VEXAR','Mi bosque te tragará, guerrero...']]},
{n:'4. EL TERRITORIO VITROX',b:'EL JEFE VITROX',s:['#a8d8c8','#efe3ae'],gr:'#6a7a4a',tr:'#47663a',fo:'#c09a42',e:5,hp:16,z:.95,
 dlg:[['SOFÍA','Los Vitrox son pequeños, pero trabajan para Malakor. Trampas, puertas secretas y mecanismos... ten cuidado.']]},
{n:'5. EL CASTILLO DE MALAKOR',b:'DRAVEN, EL DRAGÓN',s:['#16162e','#4a2a3a'],gr:'#3a3a45',tr:'#1d1d28',fo:'#7a3040',e:4,hp:20,z:1.95,sh:1,
 dlg:[['JORGE','Ahí está. El castillo de Malakor. Mi hijo está adentro.'],
      ['DRAVEN','¡ROOOAR! Nadie llega hasta mi amo.']]}];
const PROLOGO=[['HACE MUCHOS AÑOS','Jorge, el guerrero, derrotó al poderoso mago Malakor. Después abandonó las armas para vivir en paz con Sofía y su hijo, Jorge Jr.'],
['UNA NOCHE...','Mientras la familia dormía, una sombra entró a la casa. Malakor nunca olvidó su derrota.'],
['MALAKOR','Me llevo a tu hijo, Jorge. Si quieres recuperarlo, atraviesa mis reinos y enfrenta a mis criaturas.'],
['JORGE','¡JORGE JR.! ¡MALAKOR! ...Mi armadura. Mi espada. Voy por ti, hijo.']];
let li=Math.min(+(localStorage.jorge_level||0),5),pw=JSON.parse(localStorage.jorge_pw||'[]');
let play=false,keys={},cam=0,t=0,mt=0,st='play',et=0,dlg=[],di=0,afterDlg=null;
let crys=[],coins=[],foes=[],boss=null,shots=[],got=0,kills=0,coinN=0,chest=null,sofiaT=0;
const PLAT=[[420,360],[760,300],[1120,355],[1460,295],[1750,350]];
const P={x:80,y:390,vy:0,hp:6,f:1,atk:0,hurt:0,gnd:1,shield:0,run:0};
let AC=null;function snd(f,d=.12,type='square',v=.05){try{AC=AC||new(window.AudioContext||webkitAudioContext)();
let o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);
o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
function msg(s){$('msg').textContent=s;$('msg').style.display='block';mt=300}
function save(){localStorage.jorge_level=li;localStorage.jorge_pw=JSON.stringify(pw)}
function showDlg(list,cb){dlg=list;di=0;afterDlg=cb;st='dlg';$('dlg').style.display='block';paintDlg()}
function paintDlg(){$('who').textContent=dlg[di][0];$('txt').textContent=dlg[di][1]}
$('next').onclick=()=>{snd(660,.07);di++;if(di>=dlg.length){$('dlg').style.display='none';st='play';if(afterDlg)afterDlg()}else paintDlg()};
function start(){let L=LV[li];Object.assign(P,{x:80,y:390,hp:6,vy:0,shield:0,hurt:0});
cam=got=kills=coinN=0;shots=[];st='play';sofiaT=420;
crys=[350,700,1050,1400,1680].map((px,i)=>({x:px,y:[320,255,315,250,310][i],ok:0}));
coins=[300,520,820,1180,1500,1800].map(px=>({x:px,y:420,ok:0}));
chest={x:1280,y:428,ok:0};
foes=Array.from({length:L.e},(_,i)=>({x:560+i*290,y:408,w:44,h:62,hp:3,hit:0,home:560+i*290}));
boss={x:1920,y:468-80*L.z,w:54*L.z,h:80*L.z,hp:L.hp,max:L.hp,hit:0,t:0,phase:1};
$('lvl').textContent=L.n;showDlg(L.dlg,null)}
$('play').onclick=()=>{snd(523,.15);if(li>=5){li=0;pw=[];save()}play=true;
$('menu').style.display='none';$('hud').style.display='flex';$('ctl').style.display='flex';
if(li==0&&!localStorage.jorge_prologo){localStorage.jorge_prologo=1;start();showDlg(PROLOGO,()=>showDlg(LV[0].dlg,null))}
else start()};
$('reset').onclick=()=>{li=0;pw=[];localStorage.removeItem('jorge_prologo');save();msg('Progreso borrado. Pícale a JUGAR.')};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(e.key==' '&&st=='dlg')$('next').click()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
[['l','arrowleft'],['r','arrowright'],['jmp','arrowup'],['atk','x'],['pow','c']].forEach(([i,k])=>{
$(i).addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=1});
['pointerup','pointerleave','pointercancel'].forEach(ev=>$(i).addEventListener(ev,()=>keys[k]=0))});
function tree(tx,s,col){x.fillStyle='#4a3018';x.fillRect(tx,468-125*s,21*s,125*s);x.fillStyle=col;
[0,44,88].forEach((o,i)=>{x.beginPath();x.arc(tx+10*s,468-158*s+o*s,(60-i*13)*s,0,7);x.fill()});
x.fillStyle='rgba(255,255,180,.75)';x.fillRect(tx+34*s,468-120*s,3,3)}
function drawSofia(sx,sy){let flap=Math.sin(t/5)*14;
x.fillStyle='rgba(190,235,255,.75)';
x.beginPath();x.ellipse(sx-26,sy+22-flap,30,13,-.6,0,7);x.fill();
x.beginPath();x.ellipse(sx+26,sy+22-flap,30,13,.6,0,7);x.fill();
x.fillStyle='#e86ab0';x.beginPath();x.moveTo(sx,sy+18);x.lineTo(sx-19,sy+66);x.lineTo(sx+19,sy+66);x.fill();
x.fillStyle='#f6c79b';x.beginPath();x.arc(sx,sy+6,14,0,7);x.fill();
x.fillStyle='#3a2114';x.beginPath();x.arc(sx,sy-1,14,Math.PI,0);x.fill();x.fillRect(sx-14,sy-1,7,30);x.fillRect(sx+7,sy-1,7,30);
x.strokeStyle='#ffd83d';x.lineWidth=3;x.beginPath();x.moveTo(sx+16,sy+30);x.lineTo(sx+34,sy+6);x.stroke();
x.fillStyle='#fff6a8';x.beginPath();x.arc(sx+36,sy+3,6+Math.sin(t/4)*2,0,7);x.fill();
for(let i=0;i<6;i++){x.fillStyle='rgba(255,240,150,.9)';
x.fillRect(sx-30+((t*2+i*17)%62),sy+52+((i*13+t)%26),3,3)}}
function foe(e,big){let sx=e.x-cam,L=LV[li];
if(big&&li==1){x.fillStyle=e.hit>0?'#fff':'#7a8a5a';x.fillRect(sx,e.y,e.w,e.h);
x.fillStyle='#5f6d45';x.fillRect(sx-8,e.y+e.h*.3,16,e.h*.5);x.fillRect(sx+e.w-8,e.y+e.h*.3,16,e.h*.5)}
else if(big&&li==2){x.fillStyle=e.hit>0?'#fff':'#3a2a5e';x.beginPath();
x.moveTo(sx+e.w/2,e.y+18);x.lineTo(sx,e.y+e.h);x.lineTo(sx+e.w,e.y+e.h);x.fill();
x.fillStyle='#1c1430';x.beginPath();x.moveTo(sx+e.w/2,e.y-34);x.lineTo(sx+4,e.y+22);x.lineTo(sx+e.w-4,e.y+22);x.fill()}
else if(big&&li==4&&e.phase==1){x.fillStyle=e.hit>0?'#fff':'#8a2432';
x.beginPath();x.ellipse(sx+e.w/2,e.y+e.h*.62,e.w*.55,e.h*.4,0,0,7);x.fill();
let wfl=Math.sin(t/7)*16;x.fillStyle='#5e1622';
x.beginPath();x.moveTo(sx+e.w/2,e.y+e.h*.4);x.lineTo(sx-e.w*.5,e.y+e.h*.08-wfl);x.lineTo(sx+e.w*.15,e.y+e.h*.55);x.fill();
x.beginPath();x.moveTo(sx+e.w/2,e.y+e.h*.4);x.lineTo(sx+e.w*1.5,e.y+e.h*.08-wfl);x.lineTo(sx+e.w*.85,e.y+e.h*.55);x.fill();
x.fillStyle='#a83242';x.beginPath();x.arc(sx+e.w*.12,e.y+e.h*.3,e.w*.24,0,7);x.fill();
x.fillStyle='#ffd83d';x.fillRect(sx+e.w*.02,e.y+e.h*.24,7,7)}
else if(big&&li==4&&e.phase==2){x.fillStyle=e.hit>0?'#fff':'#241536';
x.beginPath();x.moveTo(sx+e.w/2,e.y+16);x.lineTo(sx-8,e.y+e.h);x.lineTo(sx+e.w+8,e.y+e.h);x.fill();
x.fillStyle='#120a20';x.beginPath();x.moveTo(sx+e.w/2,e.y-42);x.lineTo(sx+2,e.y+20);x.lineTo(sx+e.w-2,e.y+20);x.fill();
x.strokeStyle='#c86bff';x.lineWidth=4;x.beginPath();x.moveTo(sx+e.w+8,e.y+e.h);x.lineTo(sx+e.w+18,e.y+8);x.stroke();
x.fillStyle='#e0aaff';x.beginPath();x.arc(sx+e.w+19,e.y+4,8+Math.sin(t/4)*2,0,7);x.fill()}
else{x.fillStyle=e.hit>0?'#fff':big?'#4a2a5a':L.fo;x.fillRect(sx,e.y,e.w,e.h);
if(li==3&&!big){x.fillStyle='#e8d8a8';x.beginPath();x.arc(sx+e.w/2,e.y+8,15,0,7);x.fill();
x.fillStyle='#b03a3a';x.beginPath();x.moveTo(sx+e.w/2,e.y-18);x.lineTo(sx+6,e.y+10);x.lineTo(sx+e.w-6,e.y+10);x.fill()}}
x.fillStyle='#ffdf4d';x.fillRect(sx+e.w*.24,e.y+e.h*.3,7,7);x.fillRect(sx+e.w*.62,e.y+e.h*.3,7,7);
x.fillStyle='#fff';x.beginPath();x.moveTo(sx+e.w*.36,e.y+e.h*.56);x.lineTo(sx+e.w*.46,e.y+e.h*.72);x.lineTo(sx+e.w*.56,e.y+e.h*.56);x.fill();
if(big){x.fillStyle='#000';x.fillRect(sx,e.y-26,e.w,9);x.fillStyle='#e33';
x.fillRect(sx,e.y-26,e.w*Math.max(0,e.hp)/e.max,9);x.fillStyle='#fff';
x.font='bold 16px Georgia';x.textAlign='center';
x.fillText(li==4&&e.phase==2?'MALAKOR':L.b,sx+e.w/2,e.y-34)}}
function draw(){let L=LV[Math.min(li,4)],g=x.createLinearGradient(0,0,0,540);
g.addColorStop(0,L.s[0]);g.addColorStop(1,L.s[1]);x.fillStyle=g;x.fillRect(0,0,960,540);
x.fillStyle=li>=2?'#f4f0ff':'#fff3a6';x.beginPath();x.arc(845,72,40,0,7);x.fill();
if(li==1){x.fillStyle='#8a6a4d';for(let i=0;i<6;i++){let mx=((i*330-cam*.25)%1500+1500)%1500-250;
x.beginPath();x.moveTo(mx,468);x.lineTo(mx+150,150);x.lineTo(mx+300,468);x.fill()}}
if(li==4){x.fillStyle='#141422';x.fillRect(630-cam*.18,135,95,335);x.fillRect(785-cam*.18,95,72,375);
x.beginPath();x.moveTo(618-cam*.18,135);x.lineTo(677-cam*.18,62);x.lineTo(737-cam*.18,135);x.fill();
x.fillStyle='#ffd83d';x.fillRect(665-cam*.18,205,15,21);x.fillRect(810-cam*.18,170,15,21);
x.strokeStyle='rgba(200,210,255,.5)';x.lineWidth=2;
for(let i=0;i<36;i++){let rx=(i*97+t*9)%960,ry=(i*61+t*14)%500;x.beginPath();x.moveTo(rx,ry);x.lineTo(rx-5,ry+15);x.stroke()}}
for(let i=0;i<14;i++)tree(((i*185-cam*.35)%1350+1350)%1350-190,.75+(i%3)*.2,L.tr);
if(li==2){x.fillStyle='rgba(225,225,255,.16)';x.fillRect(0,315,960,105)}
x.fillStyle=L.gr;x.fillRect(0,468,960,72);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,468,960,12);
PLAT.forEach(p=>{let sx=p[0]-cam;x.fillStyle='#6d4a2c';x.fillRect(sx,p[1],150,16);
x.fillStyle='#4d8f3a';x.fillRect(sx,p[1]-7,150,9)});
coins.forEach(c=>{if(c.ok)return;let sx=c.x-cam;x.fillStyle='#ffd83d';
x.beginPath();x.ellipse(sx,c.y+Math.sin(t/14+c.x)*4,11*Math.abs(Math.cos(t/16+c.x))+.2,13,0,0,7);x.fill();
x.strokeStyle='#b8860b';x.stroke()});
if(chest){let sx=chest.x-cam;x.fillStyle='#7a4a22';x.fillRect(sx,chest.y,58,40);
x.fillStyle='#96602e';x.fillRect(sx,chest.y-(chest.ok?16:8),58,18);
x.fillStyle='#ffd83d';x.fillRect(sx+24,chest.y+12,11,14)}
crys.forEach(c=>{if(c.ok)return;let sx=c.x-cam,yy=c.y+Math.sin(t/18+c.x)*7;
x.fillStyle='rgba(120,220,255,.3)';x.beginPath();x.arc(sx,yy,30,0,7);x.fill();
x.fillStyle='#54d8ff';x.beginPath();x.moveTo(sx,yy-28);x.lineTo(sx+16,yy);x.lineTo(sx,yy+32);x.lineTo(sx-16,yy);x.fill();
x.fillStyle='#e6faff';x.beginPath();x.moveTo(sx,yy-28);x.lineTo(sx+7,yy);x.lineTo(sx,yy+32);x.fill()});
foes.forEach(e=>e.hp>0&&foe(e));if(boss&&boss.hp>0)foe(boss,1);
shots.forEach(s=>{x.fillStyle='rgba(200,107,255,.35)';x.beginPath();x.arc(s.x-cam,s.y,19,0,7);x.fill();
x.fillStyle='#c86bff';x.beginPath();x.arc(s.x-cam,s.y,11,0,7);x.fill()});
if(li>=2){let dx=P.x-cam-P.f*68,dy=436+Math.abs(Math.sin(t/6))*3;
x.strokeStyle='#161616';x.lineWidth=6;x.beginPath();
x.moveTo(dx+(P.f>0?2:44),dy+5);x.lineTo(dx+(P.f>0?-15:61),dy-12+Math.sin(t/4)*6);x.stroke();
x.fillStyle='#161616';x.fillRect(dx,dy,46,21);
x.beginPath();x.arc(dx+(P.f>0?48:-2),dy+3,13,0,7);x.fill();
x.beginPath();x.moveTo(dx+(P.f>0?40:6),dy-8);x.lineTo(dx+(P.f>0?47:-1),dy-22);x.lineTo(dx+(P.f>0?54:13),dy-8);x.fill();
let lp=Math.sin(t/5)*7;x.fillRect(dx+5+lp,dy+19,7,16);x.fillRect(dx+33-lp,dy+19,7,16);
x.fillStyle='#c0392b';x.fillRect(dx+(P.f>0?38:2),dy+9,8,7);
x.fillStyle='#fff';x.fillRect(dx+(P.f>0?53:-7),dy,4,4);
let nc=crys.find(c=>!c.ok);if(nc&&Math.abs(nc.x-P.x)<420&&t%90<45){
x.fillStyle='#fff';x.font='bold 15px Georgia';x.textAlign='center';
x.fillText('¡Guau! 💎 '+(nc.x>P.x?'▶':'◀'),dx+23,dy-28)}}
let sx=P.x-cam;
if(P.shield>0){x.strokeStyle='rgba(120,220,255,.9)';x.lineWidth=4;
x.beginPath();x.arc(sx+22,P.y+38,54,0,7);x.stroke()}
if(!(P.hurt>0&&Math.floor(t/4)%2)){
let bob=P.gnd&&P.run?Math.abs(Math.sin(t/5))*4:0,py=P.y-bob;
x.fillStyle='#8b1e2d';x.beginPath();x.moveTo(sx+22,py+15);
x.quadraticCurveTo(sx+22-P.f*48,py+48,sx+22-P.f*36,py+80);x.lineTo(sx+22,py+80);x.fill();
let lp=P.gnd&&P.run?Math.sin(t/5)*11:0;
x.fillStyle='#31517d';x.fillRect(sx+11+lp,py+48,10,30);x.fillRect(sx+25-lp,py+48,10,30);
x.fillStyle='#4a3018';x.fillRect(sx+9+lp,py+74,14,7);x.fillRect(sx+23-lp,py+74,14,7);
x.fillStyle='#c9d2dc';x.fillRect(sx+5,py+19,35,35);
x.fillStyle='#93a3b5';x.fillRect(sx+5,py+33,35,6);x.fillStyle='#d4a017';x.fillRect(sx+19,py+19,7,35);
x.fillStyle='#f0bd8f';x.beginPath();x.arc(sx+23,py+9,15,0,7);x.fill();
x.fillStyle='#2b1a10';x.beginPath();x.arc(sx+23,py+1,15,Math.PI,0);x.fill();x.fillRect(sx+8,py+1,30,7);
x.fillRect(sx+13,py+15,20,6);
x.fillStyle='#000';x.fillRect(sx+23+P.f*6,py+8,3,3);
x.save();x.translate(sx+23+P.f*21,py+33);x.rotate(P.atk>0?P.f*-1.7:P.f*.55);
x.fillStyle='#eef6ff';x.fillRect(0,-4,P.f*62,8);
x.beginPath();x.moveTo(P.f*62,-4);x.lineTo(P.f*74,0);x.lineTo(P.f*62,4);x.fill();
x.fillStyle='#d4a017';x.fillRect(P.f*-9,-13,8,26);x.restore()}
if(sofiaT>0)drawSofia(P.x-cam+95,215+Math.sin(t/16)*13);
if(st=='clear'||st=='end'){x.fillStyle='rgba(0,0,0,.76)';x.fillRect(0,0,960,540);x.textAlign='center';
if(st=='end')drawSofia(690,300);
x.fillStyle='#ffd83d';x.font='bold 44px Georgia';
x.fillText(st=='end'?'JORGE JR. ESTÁ A SALVO':'¡MUNDO SUPERADO!',480,175);
x.fillStyle='#fff';x.font='25px Georgia';
let lines=st=='end'?['Jorge abraza a su hijo. Comando ladra de alegría.','Sofía, el hada guardiana, sonríe entre destellos.','No luchó por gloria ni riquezas:','luchó por amor a su familia.','','Para Jorge, mi guerrero. Con todo mi amor, Sofía. 💛']
:[['Sofía: siguiente, la Guarida de Ruinor.','Mapa: ①✓ ② ③ ④ ⑤'],
['Sofía aparece: FUERZA EXTRAORDINARIA ⚔️','Tu espada hace doble daño.','Mapa: ①✓ ②✓ ③ ④ ⑤'],
['RAPIDEZ desbloqueada y Comando va contigo.','Mapa: ①✓ ②✓ ③✓ ④ ⑤'],
['Sofía aparece: CAPA PROTECTORA ✨','Pícale a ✨ para protegerte.','Mapa: ①✓ ②✓ ③✓ ④✓ ⑤'],
['Draven cayó... pero Malakor te espera.']][li];
lines.forEach((s,i)=>x.fillText(s,480,240+i*42))}}
function hurt(fx){if(P.hurt>0||P.shield>0||st!='play')return;P.hp--;P.hurt=75;P.x+=P.x<fx?-48:48;snd(140,.18,'sawtooth');
if(P.hp<=0){msg('Jorge cayó... pero se levanta por su hijo.');start()}}
function bossDown(){snd(880,.35,'triangle',.08);
if(li==4&&boss.phase==1){st='clear';et=0;return}
if(li==1&&!pw.includes('fuerza'))pw.push('fuerza');
if(li==2&&!pw.includes('rapidez'))pw.push('rapidez');
if(li==3&&!pw.includes('capa'))pw.push('capa');
sofiaT=600;save();st=li==4?'end':'clear';et=0}
function loop(){requestAnimationFrame(loop);if(!play){draw();return}t++;
if(mt>0&&--mt==0)$('msg').style.display='none';
if(st=='dlg'){draw();return}
if(st!='play'){et++;draw();if(et>360){
if(st=='end'){li=5;save();location.reload()}
else if(li==4&&boss.phase==1){boss={x:1920,y:378,w:60,h:90,hp:22,max:22,hit:0,t:0,phase:2};
P.x=1480;P.hp=6;st='play';sofiaT=300;
showDlg([['MALAKOR','¡Ven por tu hijo, guerrero! Esta vez no habrá piedad.'],
['SOFÍA','Jorge, usa tu capa protectora con ✨. ¡Estamos contigo!']],null)}
else{li++;save();start()}}return}
if(sofiaT>0)sofiaT--;
let spd=pw.includes('rapidez')?5.7:4.4;P.run=0;
if(keys.arrowleft||keys.a){P.x-=spd;P.f=-1;P.run=1}
if(keys.arrowright||keys.d){P.x+=spd;P.f=1;P.run=1}
P.x=Math.max(0,Math.min(2070,P.x));
if((keys.arrowup||keys.w||keys[' '])&&P.gnd){P.vy=-14.5;P.gnd=0;snd(420,.09,'sine')}
let oldY=P.y;P.vy+=.7;P.y+=P.vy;P.gnd=0;
if(P.y>=390){P.y=390;P.vy=0;P.gnd=1}
PLAT.forEach(p=>{if(P.vy>=0&&oldY+78<=p[1]+4&&P.y+78>=p[1]&&P.x+40>p[0]&&P.x<p[0]+150){
P.y=p[1]-78;P.vy=0;P.gnd=1}});
if(keys.c&&pw.includes('capa')&&P.shield<=0){P.shield=170;snd(990,.25,'sine');msg('¡Capa protectora de Sofía!')}
if(P.shield>0)P.shield--;if(P.hurt>0)P.hurt--;
if((keys.x||keys.j)&&P.atk<=0){P.atk=15;snd(720,.07,'square',.035);
let dmg=pw.includes('fuerza')?2:1,tx=P.x+P.f*60;
[...foes,boss].forEach(e=>{if(e&&e.hp>0&&Math.abs(e.x+e.w/2-tx)<72&&Math.abs(e.y-P.y)<118){
e.hp-=dmg;e.hit=9;e.x+=P.f*15;snd(220,.1,'sawtooth');
if(e===boss&&e.hp<=0)bossDown();
else if(e!==boss&&e.hp<=0){kills++;msg('Enemigo derrotado '+kills+'/'+LV[li].e)}}})}
if(P.atk>0)P.atk--;
foes.forEach(e=>{if(e.hp<=0)return;if(e.hit>0)e.hit--;let d=P.x-e.x;
if(Math.abs(d)<340)e.x+=(d>0?1.4:-1.4);else e.x+=(e.home>e.x?.7:-.7);
if(Math.abs(d)<42&&Math.abs(P.y-e.y)<70)hurt(e.x)});
if(boss&&boss.hp>0){if(boss.hit>0)boss.hit--;boss.t++;let d=P.x-boss.x;
if(Math.abs(d)<540){let charge=boss.t%190>145;
boss.x+=(d>0?1:-1)*(charge?3.6:1.15);
if(charge&&boss.t%190==146)snd(110,.3,'sawtooth',.07);
if(LV[li].sh&&boss.t%105==0){shots.push({x:boss.x,y:boss.y+38,v:d>0?4.6:-4.6});snd(300,.15,'sine')}}
if(Math.abs(d)<boss.w*.85&&Math.abs(P.y-boss.y)<98)hurt(boss.x)}
shots=shots.filter(s=>{s.x+=s.v;
if(Math.abs(s.x-(P.x+22))<35&&Math.abs(s.y-(P.y+35))<50){hurt(s.x);return 0}
return s.x>cam-70&&s.x<cam+1120});
crys.forEach(c=>{if(!c.ok&&Math.abs(c.x-(P.x+22))<46&&Math.abs(c.y-(P.y+35))<74){
c.ok=1;got++;snd(1180,.16,'sine',.07);msg('💎 Cristal '+got+'/5')}});
coins.forEach(c=>{if(!c.ok&&Math.abs(c.x-(P.x+22))<42&&Math.abs(c.y-(P.y+40))<62){
c.ok=1;coinN++;snd(1450,.09,'sine',.05);msg('🪙 Monedas: '+coinN)}});
if(chest&&!chest.ok&&Math.abs(chest.x-P.x)<58&&P.gnd){chest.ok=1;
P.hp=Math.min(6,P.hp+2);snd(880,.3,'triangle',.08);msg('🎁 ¡Cofre! +2 corazones')}
cam=Math.max(0,Math.min(1170,P.x-380));
$('hp').textContent='❤️'.repeat(Math.max(0,P.hp));
$('cr').textContent='💎 '+got+'/5  🪙 '+coinN;
draw()}
loop();
