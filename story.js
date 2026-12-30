const npcs=[
{id:'mara',name:'Mara, village elder',x:-25,z:100,c:[.7,.5,.2],need:'water',n:3,ask:'You woke by the road with no name. Three records say who you are. Find them. And bring me 3 water, the well is poisoned.',thanks:'You could have kept it. Whatever you are, you are kind.'},
{id:'ilyas',name:'Ilyas, mechanic',x:14,z:8,c:[.2,.35,.7],need:'scrap',n:6,ask:'That car runs. My generator does not. Bring me 6 scrap.',thanks:'Power again. Take these rounds.'},
{id:'pip',name:'Pip, lost child',x:71,z:-11,c:[.8,.3,.5],wolves:3,ask:'Wolves in the forest took my dog. Please stop 3 of them.',thanks:'You came back. The last one of you never did.'},
{id:'senn',name:'Dr. Senn',x:0,z:-80,c:[.9,.9,.95]}];
const helped=()=>['mara','ilyas','pip'].filter(i=>S.q[i]=='done').length;
function scene(title,text,choices=[['Continue',resume]]){menu('<h2>'+title+'</h2><p>'+text+'</p>',choices)}
function talk(){const p=npcs.find(p=>dist(p,S)<3.5);if(!p)return false;
if(p.id=='senn'){if(S.q.senn)scene(p.name,'The core is north, past the Warden.');else scene(p.name,'I built Project Zero. You are copy 41. The Warden remembers being your parent. I can weaken it, if you let me read your memories.',[['Let him',()=>{S.q.senn='trusted';foes[foes.length-1].hp=Math.min(foes[foes.length-1].hp,200);scene(p.name,'Done. The Warden is weaker. So is what you remember of Mara.')}],['Refuse',()=>{S.q.senn='refused';S.blade=40;S.inv.ammo+=8;scene(p.name,'Stubborn, like the original. Take these rounds.')}]]);return true}
const st=S.q[p.id],wolves=S.dead.filter(i=>foes[i].k=='wolf').length;
if(!st){S.q[p.id]='active';scene(p.name,p.ask)}
else if(st=='done')scene(p.name,p.thanks);
else if(p.need?S.inv[p.need]>=p.n:wolves>=p.wolves){if(p.need)S.inv[p.need]-=p.n;S.q[p.id]='done';S.inv.ammo+=10;S.inv.food+=2;scene(p.name,p.thanks+' (+10 ammo, +2 food)')}
else scene(p.name,p.ask);return true}
function objective(){const d=S.taken.filter(i=>nodes[i].type=='doc').length;
return !S.q.mara?'Chapter 1: find Mara in the south village':d<3?`Chapter 2: records ${d}/3`:!S.q.senn?'Chapter 3: find Dr. Senn at the base':foes[foes.length-1].hp>0?'Chapter 4: defeat the Warden':'Finale: open the core'}
const questLog=()=>scene('Quest log',objective()+'<br><br>'+npcs.slice(0,3).map(p=>p.name+': '+(S.q[p.id]||'not met')).join('<br>'));
