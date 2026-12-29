/**
 * Estado y reglas del juego.
 */
'use strict';

/** Estado inicial de una partida. */
const createState=()=>({view:'names',known:[],players:[],n:0,step:0,phase:'setup',love:[],sheriff:null,model:null,fox:true,foxr:'',growl:null,voted:false,notes:[],heal:true,poison:true,wolf:null,healed:false,pois:null,queue:[],log:[]});
let state=createState(),undoStack=[],selectedSeat=null,ask=null,page=false;
try{state=Object.assign(state,JSON.parse(localStorage.getItem(STORAGE_KEY))||{})}catch(e){}
ask=state.view==='game'?'resume':state.known.length?'clear':null;
const getPlayer=i=>state.players[i];
const playerName=i=>esc(getPlayer(i).name);

/** Guarda la partida en este navegador. */
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch(e){}}

/** Copia el estado para poder deshacer. */
function saveUndo(){undoStack.push(JSON.stringify(state));if(undoStack.length>40)undoStack.shift()}


/** Orden de los pasos de la noche actual. */
function steps(){
 const has=r=>state.players.some(p=>p.role===r),a=[];
 if(state.n===1)a.push('alguacil');
 if(state.n===1){if(has('Ladrón'))a.push('ladron');if(has('Cupido'))a.push('cupido','love')}
 if(state.n===1&&has('Niño Salvaje'))a.push('nino');
 if(has('Vidente'))a.push('vidente');
 if(has('Zorro'))a.push('zorro');
 a.push('lobos');
 if(has('Bruja'))a.push('bruja');
 return a;
}
const isWolf=p=>p.role==='Hombre lobo'||!!p.turned;

/** Elimina a un jugador y aplica las muertes en cadena. */
function kill(i,why){
 const p=getPlayer(i);if(!p||p.dead)return;
 p.dead=true;state.log.push(`${p.name} (${p.role}) murió: ${why}`);
 if(why==='de amor')state.notes.push(`💔 ${p.name} murió de amor porque su pareja murió. Anúncialo al pueblo.`);
 if(i===state.model)state.players.forEach(c=>{if(c.role==='Niño Salvaje'&&!c.dead&&!c.turned){c.turned=true;state.log.push(`Secreto, no leer: ${c.name} (Niño Salvaje) ahora es hombre lobo`)}});
 if(p.role==='Cazador')state.queue.push({t:'hunter',i});
 if(state.sheriff===i){state.sheriff=null;state.queue.push({t:'sheriff',i})}
 if(state.love.includes(i))state.love.forEach(j=>kill(j,'de amor'));
}

/** Jugador y sus vecinos vivos (Zorro y Domador). */
function near(i){
 const N=state.players.length,side=d=>{for(let k=1;k<N;k++){const j=(i+d*k+N*k)%N;if(!getPlayer(j).dead)return j}return i};
 return[...new Set([side(-1),i,side(1)])];
}
const hasWolf=a=>a.some(j=>!getPlayer(j).dead&&isWolf(getPlayer(j)));
const growls=()=>state.players.some((p,i)=>!p.dead&&p.role==='Domador de Osos'&&hasWolf(near(i).filter(j=>j!==i)));

/** Devuelve el bando ganador, o '' si la partida sigue. */
function winner(){
 if(state.queue.length||state.phase==='setup')return'';
 const v=state.players.map((p,i)=>i).filter(i=>!getPlayer(i).dead),w=v.filter(i=>isWolf(getPlayer(i))).length;
 if(!v.length)return'Nadie sobrevive';
 if(v.length===2&&v.every(i=>state.love.includes(i))&&w===1)return'Ganan los enamorados';
 if(!w)return'Gana el pueblo';
 if(w===v.length)return'Ganan los hombres lobo';
 return'';
}

/** Comienza una nueva noche. */
function night(){state.n++;state.step=0;state.phase='night';state.wolf=state.pois=null;state.healed=false;state.foxr='';state.notes=[];selectedSeat=null}

/** Avanza de paso y resuelve las muertes al amanecer. */
function next(){
 saveUndo();selectedSeat=null;state.step++;
 if(state.step>=steps().length){
  state.phase='day';state.growl=null;state.voted=false;state.notes=[];const before=state.log.length;
  if(state.wolf!==null&&!state.healed)kill(state.wolf,'devorado');
  if(state.pois!==null)kill(state.pois,'envenenado');
  state.dawn=state.log.slice(before);
 }
 render();
}

/** Acción al tocar un asiento, según la fase. */
function onSeatTap(i){
 const cur=state.phase==='night'?steps()[state.step]:null,q=state.queue[0];
 if(state.view==='cards'){selectedSeat=i;return render()}
 if(q){if(!getPlayer(i).dead){saveUndo();state.queue.shift();if(q.t==='hunter')kill(i,'disparo del cazador');else{state.sheriff=i;state.log.push(getPlayer(i).name+' es el nuevo alguacil')}}return render()}
 selectedSeat=i;
 if(!getPlayer(i).dead){
  if(cur==='cupido'){saveUndo();if(state.love.includes(i))state.love=state.love.filter(j=>j!==i);else if(state.love.length<2)state.love.push(i)}
  if(cur==='nino'&&getPlayer(i).role!=='Niño Salvaje'){saveUndo();state.model=i}
  if(cur==='alguacil'){saveUndo();state.sheriff=i}
  if(cur==='lobos'){saveUndo();state.wolf=i}
 }
 render();
}
