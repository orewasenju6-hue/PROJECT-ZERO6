const $=id=>document.getElementById(id),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const H=(x,z)=>{const k=Math.max(0,Math.min(1,(Math.hypot(x+60,z-40)-14)/8));return -1.2*(1-k)+k*H0(x,z)},H0=(x,z)=>Math.sin(x*.03)*Math.cos(z*.025)*4+Math.max(0,-z-90)*.25*(1+Math.sin(x*.08)*.4);
// terrain
const t=[];for(let x=-200;x<200;x+=4)for(let z=-200;z<200;z+=4){const col=z<-110?[.45,.43,.4]:x>70?[.4,.33,.25]:[.22,.36,.2],j=.9+rnd()*.2;
for(const[a,b]of[[0,0],[0,4],[4,4],[0,0],[4,4],[4,0]]){const X=x+a,Z=z+b,nx=H(X-1,Z)-H(X+1,Z),nz=H(X,Z-1)-H(X,Z+1),l=Math.hypot(nx,2,nz);t.push(X,H(X,Z),Z,nx/l,2/l,nz/l,...col.map(v=>v*j))}}
const ground=mesh(t);
// scenery, items, enemies
const solids=[],decor=[],nodes=[];
function box(x,z,w,h,d,c,solid=true,up=0){const b={x,z,w,h,d,c,y:H(x,z)+h/2+up};(solid?solids:decor).push(b);return b}
for(let i=0;i<40;i++)box(60+(i%6)*18+rnd()*5,-20+Math.floor(i/6)*18,8,5+rnd()*18,8,[.42,.44,.46]); // city
for(let i=0;i<220;i++){const x=-190+rnd()*170,z=-80+rnd()*260;box(x,z,.8,4,.8,[.35,.22,.12]);box(x,z,3.5,3,3.5,[.1,.3+rnd()*.15,.14],false,3.5)}
for(let i=0;i<8;i++){const x=-50+(i%4)*14,z=90+Math.floor(i/4)*18;box(x,z,6,4,6,[.55,.4,.28]);box(x,z,7,1,7,[.35,.15,.12],false,4)}
for(const[x,z,w,d]of[[0,-70,40,2],[-20,-85,2,30],[20,-85,2,30]])box(x,z,w,5,d,[.3,.35,.25]);
const add=(type,x,z)=>nodes.push({type,x,z,id:nodes.length});
for(let i=0;i<150;i++)add(['wood','scrap','food','water','wood','scrap'][i%6],rnd()*240-120,rnd()*220-90);
const docs=[[-25,115,'Village diary: "The water glowed the week the Institute opened."'],[105,30,'City memo: "PROJECT ZERO does not cure. It copies."'],[0,-92,'Base tape: "The Warden guards the core. It has my daughter\'s voice. That is you."']];
docs.forEach(d=>add('doc',d[0],d[1]));add('car',8,8);add('core',0,-130);
const kinds={wolf:[40,7,8,[.35,.3,.28],1],raider:[60,4.5,12,[.6,.25,.2],1.8],robot:[90,3,16,[.6,.65,.7],2.2],crawler:[50,5.5,10,[.4,.2,.5],.8],warden:[400,4,28,[.8,.1,.15],4]};
const foes=[];const spawn=(k,x,z)=>foes.push({k,x,z,hx:x,hz:z,hp:kinds[k][0],cd:0,a:rnd()*6});
for(let i=0;i<8;i++){spawn('wolf',-80-rnd()*80,rnd()*120);spawn('raider',60+rnd()*100,rnd()*80)}
for(let i=0;i<4;i++){spawn('robot',-15+i*10,-90);spawn('crawler',-40+i*25,-140)}spawn('warden',0,-122);
// state
const fresh=()=>({x:0,z:0,y:0,hp:100,food:100,water:100,sta:100,temp:37,q:{},inv:{wood:0,scrap:0,food:2,water:2,ammo:12},blade:40,built:[],taken:[],dead:[],time:8,end:''});
let S=fresh(),yaw=0,vy=0,keys={},joy=[0,0],paused=true,car=null,rain=0,weatherT=40,note='',noteT=0,cool=0,fire=0;
const say=(m,s=4)=>{note=m;noteT=s};
let ac;function beep(f,d=.1,type='square',v=.05){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function save(){try{localStorage.pz=JSON.stringify(S);return true}catch(e){say('Saving is blocked by this browser');return false}}
function menu(html,btns){paused=true;keys={};const p=$('panel');p.innerHTML=html+'<p></p>';p.style.display='block';for(const[l,f]of btns){const b=document.createElement('button');b.textContent=l;b.onclick=f;p.append(b)}}
function resume(){$('panel').style.display='none';paused=false;ac=ac||new AudioContext()}
function start(load){S=fresh();if(load)try{S={...S,...JSON.parse(localStorage.pz)}}catch(e){}foes.forEach(f=>{f.x=f.hx;f.z=f.hz;f.hp=S.dead.includes(foes.indexOf(f))?0:kinds[f.k][0]});if(S.q.senn=='trusted'){const w=foes[foes.length-1];w.hp=Math.min(w.hp,200)}car=null;resume();say('Find the 3 records, then reach the core in the north.',7)}
function main(){const b=[['New game',()=>start(false)]];let has;try{has=localStorage.pz}catch(e){}if(has)b.unshift(['Continue',()=>start(true)]);
menu('<h1>Project Zero: The Last World</h1><p>WASD move, mouse drag or Q/C turn, Shift sprint, Space jump, F melee, R shoot, E use, I pack, Esc menu.</p>',b)}
const recipes={Bandage:[{wood:1,food:1},()=>S.hp=Math.min(100,S.hp+40)],'Ammo x6':[{scrap:2},()=>S.inv.ammo+=6],'Repair blade':[{scrap:2,wood:1},()=>S.blade=40],
'Shelter (warmth, healing)':[{wood:8,scrap:2},()=>S.built.push({t:'shelter',x:S.x,z:S.z})],'Wall':[{wood:4},()=>S.built.push({t:'wall',x:S.x+Math.sin(yaw)*3,z:S.z+Math.cos(yaw)*3,r:yaw})],'Farm (grows food)':[{wood:4,water:2},()=>S.built.push({t:'farm',x:S.x,z:S.z,g:0})]};
function pack(){const i=S.inv,b=[['Close',resume],['Quest log',questLog],['Eat',()=>use('food')],['Drink',()=>use('water')]];
for(const[n,[cost,fn]]of Object.entries(recipes))b.push([n+' ('+Object.entries(cost).map(([k,v])=>v+' '+k)+')',()=>{if(Object.entries(cost).some(([k,v])=>i[k]<v))return say('Not enough materials'),pack();for(const k in cost)i[k]-=cost[k];fn();beep(600);pack()}]);
menu('<h2>Pack</h2><p>'+Object.entries(i).map(([k,v])=>k+': '+v).join('<br>')+'<br>blade durability: '+S.blade+'</p><p>'+note+'</p>',b)}
function use(k){if(S.inv[k]){S.inv[k]--;S[k]=Math.min(100,S[k]+35)}pack()}
function hit(range,dmg){let best;for(const f of foes){const d=dist(f,S),facing=((f.x-S.x)*Math.sin(yaw)+(f.z-S.z)*Math.cos(yaw))/(d||1);if(f.hp>0&&d<range&&facing>.8&&(!best||d<dist(best,S)))best=f}
if(best){best.hp-=dmg;burst(best.x,H(best.x,best.z)+1,best.z,[2,.5,.1]);beep(150,.15,'sawtooth');say(best.k+' '+Math.max(0,best.hp)+' HP',1);if(best.hp<=0){S.dead.push(foes.indexOf(best));S.inv.scrap+=2;S.inv.food++}}}
function interact(){if(car){car=null;return}
if(talk())return;if(Math.hypot(S.x+60,S.z-40)<16){S.inv.water++;return say('Filled a bottle at the lake')}
const n=nodes.find(n=>!S.taken.includes(n.id)&&dist(n,S)<3.5);if(!n)return say('Nothing here');
if(n.type=='car'){car=n;say('Driving. Press Use to get out.')}
else if(n.type=='core'){if(S.taken.filter(i=>nodes[i].type=='doc').length<3||foes[foes.length-1].hp>0)return say('Sealed: read all 3 records and defeat the Warden.');
const end=e=>{S.end=e;save();menu('<h2>'+e+'</h2>',[['Main menu',main]])};menu('<h2>The core</h2><p>You are the last copy. Destroy it and you fade with it. Wake it and the world is rewritten from you.</p>',[['Destroy the core',()=>end('The world stays broken, but it stays real.')],['Wake the core',()=>end('A new world opens its eyes. Every face is yours.')],...(helped()==3?[['Walk home',()=>end('You seal the core and go back. Mara, Ilyas and Pip are waiting.')]]:[])])}
else{S.taken.push(n.id);beep(880);if(n.type=='doc')menu('<h2>Record</h2><p>'+docs.find(d=>d[0]==n.x)[2]+'</p>',[['Continue',resume]]);else{S.inv[n.type]++;say('Picked up '+n.type)}}}
function press(k){if(paused)return;if(k=='f'&&cool<=0){cool=.5;beep(300,.08);hit(3.5,S.blade>0?25:8);if(S.blade>0)S.blade--}
if(k=='r'&&cool<=0){cool=.7;if(!S.inv.ammo)return say('Out of ammo');S.inv.ammo--;beep(90,.2,'sawtooth',.15);hit(35,30)}
if(k=='e')interact();if(k=='i')pack();if(k==' '&&S.y<=0)vy=7;if(k=='escape')menu('<h2>Paused</h2>',[['Resume',resume],['Save game',()=>{if(save())say('Saved');resume()}],['Main menu',main]])}
onkeydown=e=>{const k=e.key.toLowerCase();keys[k]=1;if(!e.repeat)press(k)};onkeyup=e=>keys[e.key.toLowerCase()]=0;
document.querySelectorAll('[data-k]').forEach(b=>b.onpointerdown=()=>press(b.dataset.k));
let look=null;cv.onpointerdown=e=>look=e.clientX;onpointerup=()=>look=null;cv.onpointermove=e=>{if(look!==null){yaw-=(e.clientX-look)*.006;look=e.clientX}};
const pad=$('pad');pad.onpointerdown=pad.onpointermove=e=>{if(!e.buttons)return;const r=pad.getBoundingClientRect();joy=[(e.clientX-r.x-55)/45,(e.clientY-r.y-55)/45].map(v=>Math.max(-1,Math.min(1,v)))};pad.onpointerup=pad.onpointercancel=pad.onpointerleave=()=>joy=[0,0];
const blocked=(x,z,r)=>Math.abs(x)>195||Math.abs(z)>195||solids.concat(S.built.filter(b=>b.t=='wall').map(b=>({x:b.x,z:b.z,w:2.5,d:2.5}))).some(s=>Math.abs(x-s.x)<s.w/2+r&&Math.abs(z-s.z)<s.d/2+r);
function walk(o,dx,dz,r=.6){if(!blocked(o.x+dx,o.z,r))o.x+=dx;if(!blocked(o.x,o.z+dz,r))o.z+=dz}
function update(dt){cool-=dt;noteT-=dt;S.time=(S.time+dt/25)%24;
if((weatherT-=dt)<0){weatherT=40+Math.random()*60;rain=Math.random()<.35?1:0;say(rain?'A storm is rolling in':'The sky clears');if(Math.random()<.4){S.inv.ammo+=4;say('Radio signal: you trace it to a cache with 4 ammo')}}
yaw+=((keys.q?1:0)-(keys.c?1:0))*dt*2;
let f=(keys.w?1:0)-(keys.s?1:0)-joy[1],s=(keys.d?1:0)-(keys.a?1:0)+joy[0];const l=Math.max(1,Math.hypot(f,s));f/=l;s/=l;
const run=keys.shift&&S.sta>1&&(f||s);S.sta=Math.max(0,Math.min(100,S.sta+(run?-20:12)*dt));
const sp=(car?18:run?10:5.5)*dt;walk(S,(Math.sin(yaw)*f-Math.cos(yaw)*s)*sp,(Math.cos(yaw)*f+Math.sin(yaw)*s)*sp,car?1.5:.6);if(car){car.x=S.x;car.z=S.z}
vy-=18*dt;S.y=Math.max(0,S.y+vy*dt);
const warm=S.built.some(b=>b.t=='shelter'&&dist(b,S)<5),cold=(S.time<6||S.time>20||rain||S.z<-120)&&!warm;
S.temp=Math.max(33,Math.min(37,S.temp+(cold?-.04:.3)*dt));S.food=Math.max(0,S.food-dt*.25);S.water=Math.max(0,S.water-dt*.35);
if(!S.food||!S.water||S.temp<35)S.hp-=dt*1.5;else if(warm)S.hp=Math.min(100,S.hp+dt*4);
if(S.x>130&&S.z<-20)S.hp-=dt*3;
for(const b of S.built)if(b.t=='farm'&&(b.g+=dt)>60){b.g=0;S.inv.food++}
for(const e of foes){if(e.hp<=0)continue;const[,v,dmg]=kinds[e.k],d=dist(e,S);e.cd-=dt;
if(d<(run?30:20)&&!warm){const reach=e.k=='robot'?12:e.k=='warden'?5:2;if(d>reach)walk(e,(S.x-e.x)/d*v*dt,(S.z-e.z)/d*v*dt);else if(e.cd<=0){e.cd=1.5;S.hp-=keys.x?dmg/3:dmg;beep(70,.2)}}
else{e.a+=dt*.4;const tx=e.hx+Math.sin(e.a)*8-e.x,tz=e.hz+Math.cos(e.a)*8-e.z;walk(e,tx*dt*.3,tz*dt*.3)}}
if(S.hp<=0)menu('<h2>You died</h2>',[['Load last save',()=>start(true)],['New game',()=>start(false)]]);
if((fire+=dt)>15){fire=0;save()}}
let M;
function render(){const sun=Math.sin((S.time-6)/24*6.283),day=Math.max(.12,Math.min(1,sun+.3))*(rain?.65:1),sky=[.5*day,.62*day,.7*day];
const gy=H(S.x,S.z)+S.y,eye=[S.x-Math.sin(yaw)*9,gy+5,S.z-Math.cos(yaw)*9];eye[1]=Math.max(eye[1],H(eye[0],eye[2])+1);
draw(ground,[0,0,0],[1,1,1],[1,1,1]);draw(cube,[-60,-.75,40],[34,.5,34],[-.05,-.12,-.16]);const bx=(x,y,z,s,c,r)=>draw(cube,[x,y,z],s,c,r);
for(const b of solids.concat(decor))if(dist(b,S)<170)bx(b.x,b.y,b.z,[b.w,b.h,b.d],b.c);
const col={wood:[.6,.4,.2],scrap:[.6,.6,.65],food:[.9,.3,.2],water:[.2,.6,.9],doc:[2,1.6,.5],core:[.5,2.5,2]};
for(const n of nodes){if(S.taken.includes(n.id)||dist(n,S)>100)continue;const y=H(n.x,n.z);if(n.type=='car'){bx(n.x,y+1,n.z,[2.2,1,4],[.7,.5,.1],car?yaw:0);bx(n.x,y+1.8,n.z,[2,.8,2],[.2,.3,.35],car?yaw:0)}else bx(n.x,y+.5,n.z,n.type=='core'?[3,6,3]:[.7,.7,.7],col[n.type])}
for(const b of S.built){const y=H(b.x,b.z);if(b.t=='wall')bx(b.x,y+1.2,b.z,[3,2.4,.6],[.5,.35,.2],b.r);else if(b.t=='farm')bx(b.x,y+.2,b.z,[3,.4,3],[.3,.6,.2]);else{bx(b.x,y+3.2,b.z,[5,.3,5],[.5,.3,.2]);for(const i of[-2,2])for(const j of[-2,2])bx(b.x+i,y+1.6,b.z+j,[.3,3.2,.3],[.4,.3,.2])}}
for(const e of foes)if(e.hp>0){const[,,,c,h]=kinds[e.k],y=H(e.x,e.z);bx(e.x,y+h/2,e.z,[h*.7,h,h*.7],c);bx(e.x,y+h+.3,e.z,[h*.4,.5,h*.4],c)}
if(!car){const sw=(keys.w||keys.s||joy[1])?Math.sin(performance.now()/90)*.4:0,cs=Math.cos(yaw),sn=Math.sin(yaw);
if(window.PLAYER){M=M||{body:mesh(PLAYER.body),legL:mesh(PLAYER.legL),legR:mesh(PLAYER.legR)};for(const[k,i]of[['body',0],['legL',-1],['legR',1]])draw(M[k],[S.x+sn*sw*i,gy,S.z+cs*sw*i],[1,1,1],[1,1,1],yaw)}else{
bx(S.x,gy+1.4,S.z,[.9,1,.5],[.2,.45,.5],yaw);bx(S.x,gy+2.2,S.z,[.55,.55,.55],[.85,.65,.5],yaw);
for(const i of[-.25,.25])bx(S.x+cs*i+sn*sw*i*4,gy+.45,S.z-sn*i+cs*sw*i*4,[.3,.9,.3],[.15,.15,.2],yaw)}}
if(rain)for(let i=0;i<150;i++)bx(S.x+Math.random()*40-20,gy+Math.random()*14,S.z+Math.random()*40-20,[.03,.6,.03],[.7,.8,1]);for(const p of npcs){const y=H(p.x,p.z);bx(p.x,y+1,p.z,[.8,1.4,.5],p.c);bx(p.x,y+2,p.z,[.55,.55,.55],[.85,.65,.5]);bx(p.x,y+3,p.z,[.2,.2,.2],[2.5,2,.3])}
for(const b of S.built)if(b.t=='shelter'&&Math.random()<.3)burst(b.x,H(b.x,b.z)+.3,b.z,[3,1,.1],1,3);
frame(eye,[S.x,gy+2,S.z],day,rain,.016)}
function hud(){$('stats').textContent=['hp','sta','food','water'].map(k=>k+' '+Math.ceil(S[k])).join('\n')+`\ntemp ${S.temp.toFixed(1)}°C\nammo ${S.inv.ammo}\n${Math.floor(S.time)}:00`;
$('quest').textContent=objective();$('msg').textContent=noteT>0?note:'';
const m=$('map').getContext('2d');m.fillStyle='#132124';m.fillRect(0,0,120,120);const dot=(o,c)=>{m.fillStyle=c;m.fillRect(o.x*.3+58,o.z*.3+58,4,4)};nodes.filter(n=>['doc','car','core'].includes(n.type)&&!S.taken.includes(n.id)).forEach(n=>dot(n,n.type=='doc'?'#fd4':n.type=='car'?'#f90':'#4fd'));npcs.forEach(p=>dot(p,'#f6f'));dot(S,'#fff')}
let last=0;requestAnimationFrame(function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(!paused){update(dt);hud()}render();requestAnimationFrame(loop)});
main();
