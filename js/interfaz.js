/**
 * Pantallas y eventos.
 */
'use strict';
const appRoot=document.getElementById('app');
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/** Dibuja la mesa redonda. */
function table(act){
 const N=state.players.length;
 return`<div class="table">${state.players.map((p,i)=>{
  const a=2*Math.PI*i/N-Math.PI/2,on=act&&(p.role===act||act==='Hombre lobo'&&p.turned)&&!p.dead;
  return`<button class="seat ${p.dead?'dead':''} ${on?'act':''} ${selectedSeat===i?'on':''}" style="width:${N>12?16:21}%;left:${50+39*Math.cos(a)}%;top:${50+43*Math.sin(a)}%" data-seat="${i}"><span class="ic">${p.dead&&IMAGES.muerto?image('muerto','','muerto'):image(ROLE_FILES[p.role])||ROLES[p.role]}</span><b>${esc(p.name)}</b><small>${p.role}</small>${state.love.includes(i)?'💞':''}${p.turned?'🐺':''}${state.model===i?'🎯':''}${state.sheriff===i?(IMAGES.alguacil?'⭐ alguacil':'⭐'):''}${state.wolf===i&&state.phase==='night'?'🩸':''}${state.pois===i&&state.phase==='night'?'☠️':''}</button>`}).join('')}
 <div class="mid">${state.view==='cards'?'Toca un asiento':(state.phase==='night'?'🌙 Noche '+state.n:'☀️ Día '+state.n)+'<br>'+state.players.filter(p=>!p.dead).length+' vivos'}</div></div>`;
}
const btn=(a,t,c='',d='')=>`<button data-a="${a}" class="${c}" ${d}>${t}</button>`;

/** Selector de carta del jugador elegido. */
function picker(){
 if(selectedSeat===null||!getPlayer(selectedSeat))return'';
 return`<div class="row"><select id="role" aria-label="Carta">${Object.keys(ROLES).map(r=>`<option ${getPlayer(selectedSeat).role===r?'selected':''}>${r}</option>`).join('')}</select><span>Carta de ${playerName(selectedSeat)}</span></div>`;
}

/** Dibuja la pantalla según el estado. */
function render(){
 save();let h='';
 if(ask){appRoot.innerHTML=ask==='resume'?`<h1>Hay una partida guardada</h1>${btn('resume','Continuar partida','main')}${btn('reset','Nueva partida','main')}`:`<h1>¿Borrar los nombres?</h1><p>Se quitarán todos los jugadores guardados.</p>${btn('yes','Sí, borrar','main')}${btn('no','No, conservarlos','main')}${state.view==='game'?btn('resume','Cancelar y seguir la partida','main'):''}`;return}
 if(page){appRoot.innerHTML=`${btn('close','← Volver')}<h1>Roles</h1>${Object.keys(ROLE_INFO).map(k=>`<button class="item" data-info="${k}">${art(k,'')}<b>${ROLE_INFO[k][0]}</b></button>`).join('')}`;return}
 if(state.view==='names'){
  h=`${btn('roles','📖 Ver roles')}<h1>¿Quiénes juegan hoy?</h1><p>Toca los nombres en el orden en que están sentados.</p>
  <div class="row"><input id="name" placeholder="Nombre nuevo" maxlength="14">${btn('add','Agregar')}</div>
  <div class="row">${state.known.map((n,k)=>{const at=state.players.findIndex(p=>p.name===n);return`<button data-k="${k}" class="${at<0?'':'on'}">${at<0?'':at+1+'. '}${esc(n)}</button>`}).join('')}</div>
  ${btn('cards',`Repartir cartas (${state.players.length} jugadores)`,'main',state.players.length<6||state.players.length>18?'disabled':'')}<p>De 6 a 18 jugadores.</p>`;
 }else if(state.view==='cards'){
  const w=state.players.filter(p=>p.role==='Hombre lobo').length;
  h=`<h1>Asigna las cartas</h1><p>Toca un jugador y elige la carta que le tocó. Lobos: ${w} de ${wolves(state.players.length)}. Los demás son del pueblo.</p>${table()}${picker()}${btn('start','Empezar la primera noche','main',w===wolves(state.players.length)?'':'disabled')}${btn('back','Volver a jugadores')}`;
 }else{
  const cur=state.phase==='night'?steps()[state.step]:null,q=state.queue[0],end=winner();
  const vote=state.phase==='day'&&!q&&!end&&!state.voted;
  const notes=(state.notes||[]).map(x=>`<p class="vote" role="alert">${esc(x)}</p>`).join('');
  const alive=state.players.filter(p=>!p.dead).length;
  h=`<header class="top"><div class="brand"><b>LA ALDEA DE CASTRONEGRO</b><small>Guía del narrador · versión 10</small></div><div class="badges"><span>${state.phase==='night'?'🌙 Noche':'☀️ Día'} ${state.n}</span><span>${alive} vivos</span><span>${state.players.length-alive} caídos</span></div></header>`+notes+(vote?`<div class="vote" role="status">👇 Selecciona al jugador que fue votado por el pueblo${selectedSeat!==null&&!getPlayer(selectedSeat).dead?btn('lynch','💀 ELIMINAR A '+playerName(selectedSeat).toUpperCase(),'lynch'):''}</div>`:'')+'<div class="game">'+table(cur&&NIGHT_STEPS[cur][2])+'<div><div class="panel">';
  if(q)h+=`<h2>${q.t==='hunter'?'El cazador dispara':'Nuevo alguacil'}</h2><p>${playerName(q.i)} murió. Toca ${q.t==='hunter'?'a quién dispara':'a su sucesor'}.</p>`;
  else if(end)h+=`<h2>${end}</h2>`;
  else if(cur){
   const [t,d,r]=NIGHT_STEPS[cur];
   const who=state.players.filter(p=>!p.dead&&(p.role===r||r==='Hombre lobo'&&p.turned)).map(p=>esc(p.name)).join(', ');
   h+=`${image(cur==='alguacil'?'alguacil':ROLE_FILES[r],'hero')}<span class="pill">Turno nocturno</span><h2>${t}</h2>${who?`<p class="who">Jugador: ${who}</p>`:''}<p class="quote">${d}</p>`;
   if(cur==='bruja')h+=`<div class="row">${image('pocion_vida','art','Poción de vida')}${image('pocion_muerte','art','Poción de muerte')}</div>`;
   if(r&&!state.players.some(p=>(p.role===r||r==='Hombre lobo'&&p.turned)&&!p.dead))h+='<p class="alert">Ya no queda vivo: llámalo igual para no delatarlo y continúa.</p>';
   else if(cur==='vidente'&&selectedSeat!==null)h+=`<p><b>${playerName(selectedSeat)}: ${getPlayer(selectedSeat).role}</b></p>`;
   if(cur==='zorro'&&state.players.some(p=>p.role==='Zorro'&&!p.dead)){
    if(state.foxr)h+=`<p class="alert">${state.foxr}</p>`;
    else if(!state.fox)h+='<p class="alert">Perdió su poder. Llámalo y continúa.</p>';
    else if(selectedSeat!==null&&!getPlayer(selectedSeat).dead)h+=`<p>Grupo: ${near(selectedSeat).map(playerName).join(', ')}</p>${btn('fox','Revisar este grupo')}`;
   }
   if(cur==='nino'&&state.model!==null)h+=`<p class="alert">Modelo: ${playerName(state.model)}</p>`;
   if(cur==='alguacil'&&state.sheriff!==null)h+=`<p class="alert">Alguacil: ${playerName(state.sheriff)}</p>`;
   if(cur==='love')h+=`<p><b>${state.love.map(playerName).join(' y ')}</b></p>`;
   if(cur==='lobos'&&state.wolf!==null)h+=`<p class="alert">Víctima: ${playerName(state.wolf)}</p>`;
   if(cur==='bruja'&&state.players.some(p=>p.role==='Bruja'&&!p.dead)){
    h+=`<p class="alert">Víctima: ${state.wolf===null?'nadie':playerName(state.wolf)}</p><div class="row">
    ${btn('heal',state.healed?'Quitar curación':'Usar poción de vida',state.healed?'on':'',state.wolf!==null&&(state.heal||state.healed)?'':'disabled')}
    ${btn('poison',state.pois!==null?'Quitar veneno':selectedSeat!==null?'Envenenar a '+playerName(selectedSeat):'Toca a quién envenenar',state.pois!==null?'on':'',state.pois!==null||(state.poison&&selectedSeat!==null&&!getPlayer(selectedSeat).dead)?'':'disabled')}</div>`;
   }
   const wait=(cur==='cupido'&&state.love.length<2&&state.players.some(p=>p.role==='Cupido'&&!p.dead))||(cur==='lobos'&&state.wolf===null)||(cur==='alguacil'&&state.sheriff===null)||(cur==='nino'&&state.model===null&&state.players.some(p=>p.role==='Niño Salvaje'&&!p.dead));
   h+=btn('next','Siguiente','main',wait?'disabled':'');
  }else{
   if(state.growl===null)state.growl=growls();save();
   h+=`<h2>Amanece</h2>${state.growl&&state.players.some(p=>!p.dead&&p.role==='Domador de Osos')?'<p class="alert">🐻 Gruñe: hay un lobo junto al Domador de Osos.</p>':''}${(state.dawn||[]).map(x=>`<p class="alert">${esc(x)}</p>`).join('')||'<p>Nadie murió esta noche.</p>'}
   <p>${state.voted?'El pueblo ya votó.':'Debatan y voten para poder continuar.'}</p>
   ${state.voted?btn('night','🌙 Que anochezca','main'):'<p class="locked">🔒 Para que anochezca, primero toca al jugador votado y elimínalo.</p>'}`;
  }
  h+=`</div>${picker()}<div class="tools">${btn('undo','↩ Deshacer','',undoStack.length?'':'disabled')}${btn('reset','⟳ Nueva partida')}${btn('roles','📖 Roles')}</div><details open><summary>Historial de la Aldea</summary><div class="log">${[...state.log].reverse().map(x=>`<p>${esc(x)}</p>`).join('')}</div></details></div></div>`;
 }
 appRoot.innerHTML=h;
}
const art=(k,c)=>image(k==='Alguacil'?'alguacil':ROLE_FILES[k],c)||`<span class="${c} emo">${ROLES[k]||'⭐'}</span>`;
const dlg=document.body.appendChild(document.createElement('dialog'));

/** Abre la ficha de un rol. */
function show(k){
 const [n,d,o]=ROLE_INFO[k];
 dlg.innerHTML=`<button class="x" aria-label="Cerrar">✕</button>${art(k,'big')}<h2>${n}</h2><hr><h3>Descripción</h3>${d.map(t=>`<p>${t}</p>`).join('')}<hr><h3>Objetivo</h3><p>${o}</p>`;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
dlg.addEventListener('click',e=>{if(e.target.closest('.x'))dlg.close()});
let timer,held=false,at=[0,0];
const stop=()=>clearTimeout(timer);
appRoot.addEventListener('pointerdown',e=>{
 held=false;stop();const b=e.target.closest('[data-seat]');if(!b)return;
 at=[e.clientX,e.clientY];
 timer=setTimeout(()=>{held=true;show(getPlayer(+b.dataset.seat).role)},500);
});
['pointerup','pointercancel'].forEach(t=>appRoot.addEventListener(t,stop));
appRoot.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-at[0],e.clientY-at[1])>10)stop()});
appRoot.addEventListener('contextmenu',e=>{if(e.target.closest('[data-seat]'))e.preventDefault()});

/** Acciones de los botones (atributo data-a). */
const ACTIONS={
roles(){page=true},close(){page=false},
add(){const i=document.getElementById('name'),v=i.value.trim();if(v&&!state.known.includes(v)){state.known.push(v);if(state.players.length<18)state.players.push({name:v,role:'Aldeano'})}},
cards(){state.view='cards';selectedSeat=null},back(){state.view='names'},
start(){state.view='game';state.model=null;state.sheriff=null;state.players.forEach(p=>{p.dead=false;p.turned=false});night()},
next,
heal(){saveUndo();state.healed=!state.healed;state.heal=!state.healed},
poison(){saveUndo();if(state.pois!==null){state.pois=null;state.poison=true}else{state.pois=selectedSeat;state.poison=false}},
fox(){saveUndo();const y=hasWolf(near(selectedSeat));if(!y)state.fox=false;state.foxr=y?'Haz un gesto afirmativo: hay al menos un lobo.':'Haz un gesto negativo: no hay lobos. Pierde su poder.'},
lynch(){if(state.voted)return;saveUndo();state.voted=true;state.notes=[];kill(selectedSeat,'votación');selectedSeat=null},
night(){if(state.phase==='day'&&!state.voted)return;saveUndo();night()},
undo(){if(undoStack.length){state=JSON.parse(undoStack.pop());selectedSeat=null}},
reset(){ask='clear'},
resume(){ask=null},
yes(){state=createState();undoStack=[];selectedSeat=null;ask=null},
no(){const k=state.known,pl=state.players.map(p=>({name:p.name,role:'Aldeano'}));state=Object.assign(createState(),{known:k,players:pl});undoStack=[];selectedSeat=null;ask=null}
};
appRoot.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.info)return show(b.dataset.info);
 if(b.dataset.seat){
  if(held){held=false;return}
  if(e.target.closest('.ic')&&matchMedia('(hover:hover) and (pointer:fine)').matches)return show(getPlayer(+b.dataset.seat).role);
  return onSeatTap(+b.dataset.seat);
 }
 if(b.dataset.k){const n=state.known[b.dataset.k],at=state.players.findIndex(p=>p.name===n);if(at>=0)state.players.splice(at,1);else if(state.players.length<18)state.players.push({name:n,role:'Aldeano'});return render()}
 ACTIONS[b.dataset.a]();if(b.dataset.a!=='next')render();
});
appRoot.addEventListener('change',e=>{if(e.target.id==='role'){saveUndo();getPlayer(selectedSeat).role=e.target.value;render()}});
render();
