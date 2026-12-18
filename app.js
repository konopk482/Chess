
if(typeof Chess=='undefined'){document.body.insertAdjacentHTML('afterbegin','<p class="L" style="padding:20px">Nie załadowano biblioteki chess.js (vendor/chess.min.js). Odśwież stronę lub sprawdź połączenie z internetem.</p>');throw new Error('chess.js')}
/* =====================================================================
   Podstawy, stan aplikacji, klasyfikacja ruchów
   ===================================================================== */
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),FILES='abcdefgh';
let __lastErrNotify=0;
function __globalErrorNotice(){
 try{busy=false}catch(e){}
 const now=Date.now();if(now-__lastErrNotify<5000)return;__lastErrNotify=now;
 const t='Wystąpił błąd. Odśwież stronę, jeśli problem wraca.';
 try{if(typeof notify==='function')notify(t,'msg');}catch(e){}
 try{const el=document.getElementById('toast');if(el){el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),4200)}}catch(e){}
}
window.addEventListener('error',__globalErrorNotice);
window.addEventListener('unhandledrejection',__globalErrorNotice);
/* =====================================================================
   Figury szachowe SVG (PIECE_SVG): 12 cieniowanych figur w stylu Chess.com Neo/Metal
   ===================================================================== */
const PIECE_SVG={w:{},b:{}};
let pieceSvgSeq=0;
/* Zestawy figur: wszystkie białe i czarne, różne style (Commons Cburnett, proste, cieniowane, stalowe).
   Licencje i atrybucja: pieces-LICENSES.md */
const PIECE_SETS={basic:'basic',simple:'simple',shaded:'shaded',metal:'metal'};
const PIECE_LABELS={basic:'Podstawowe',simple:'Proste',shaded:'Cieniowane',metal:'Stalowe'};
const PIECE_ALIAS={neo:'basic',modern:'shaded',california:'shaded',governor:'metal',chessnut:'simple',wood:'simple',classic:'shaded',outline:'basic'};
const BOARD_THEMES=[
 {id:'green',name:'Zielona',l:'#eeeed2',d:'#769656'},
 {id:'brown',name:'Brązowa',l:'#f0d9b5',d:'#b58863'},
 {id:'blue',name:'Niebieska',l:'#dee3e6',d:'#8ca2ad'},
 {id:'gray',name:'Stalowa',l:'#e8e8e6',d:'#7d8796'},
 {id:'purple',name:'Fioletowa',l:'#efe6f7',d:'#8b6fa8'},
 {id:'red',name:'Czerwona',l:'#f2dcd6',d:'#b56a62'}
];
let PIECE_SET='basic';
function pieceRawFor(setName,color,type){
 const data=typeof PIECE_SETS_SVG!=='undefined'?PIECE_SETS_SVG[PIECE_SETS[setName]]:null;
 return data&&data[color]&&data[color][type]?data[color][type]:'';
}
function buildPieceSet(name){
 if(PIECE_ALIAS[name])name=PIECE_ALIAS[name];
 PIECE_SET=PIECE_SETS[name]?name:'basic';
 for(const col of ['w','b']){
  for(const t of ['p','n','b','r','q','k']){
   const raw=pieceRawFor(PIECE_SET,col,t);
   PIECE_SVG[col][t]=raw||'<svg class="piece" viewBox="0 0 45 45" aria-hidden="true"></svg>';
  }
 }
 try{for(const k in SC)delete SC[k]}catch(e){}
}
buildPieceSet('basic');
function pieceSvg(color,type,seed){
 const c=color==='b'?'b':'w',t=PIECE_SVG[c][type]?type:'p';
 const gid=seed!=null?'pg-'+String(seed).replace(/[^a-zA-Z0-9_-]/g,''):'pg'+(++pieceSvgSeq);
 return PIECE_SVG[c][t].replace(/@@GID@@/g,gid);
}
function pieceSvgFor(setName,color,type,seed){
 const c=color==='b'?'b':'w';
 return pieceRawFor(setName,c,type).replace(/@@GID@@/g,String(seed).replace(/[^a-zA-Z0-9_-]/g,''));
}
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
const NM={p:'pionek',n:'skoczek',b:'goniec',r:'wieża',q:'hetman',k:'król'};
const PROMO_NAME={q:'Hetman',r:'Wieża',b:'Goniec',n:'Skoczek'};
/* [ikona, nazwa, kolor] — klasyfikacja: !! / ! / ★ / 📖 / ✓ / • / ?! / ? / ?? */
const CL={
 brilliant:['!!','Genialny','#26c2a3'],
 best:['★','Najlepszy','#7fb069'],
 book:['📖','Książkowy','#a88865'],
 excellent:['✓','Bardzo dobry','#9bc26e'],
 good:['•','Okej','#a8b58f'],
 inaccuracy:['?!','Niedokładność','#e6c34a'],
 mistake:['?','Błąd','#e68a3e'],
 blunder:['??','Podstawka','#d9534f']
};
const CL_KEYS=['brilliant','best','book','excellent','good','inaccuracy','mistake','blunder'];
const OFF={UCI_LimitStrength:'false','Skill':20,'Skill Level':20};
const START=new Chess().fen(),BD=$('#board');
let storageWarnAt=0;
function storageWarn(){
 const now=Date.now();if(now-storageWarnAt<60000)return;storageWarnAt=now;
 const t='Nie udało się zapisać danych w pamięci przeglądarki (localStorage pełny lub zablokowany).';
 try{notify(t,'stat')}catch(e){}
 try{const el=$('#toast');if(el&&!(typeof isPhoneUI==='function'&&isPhoneUI())){el.textContent=t;el.classList.add('show');clearTimeout(notifyToastTimer);notifyToastTimer=setTimeout(()=>el.classList.remove('show'),4200)}}catch(e){}
}
/* Limit wpisów w mapach localStorage: usuwa najstarsze (po czasie, gdy wartości są liczbami; inaczej wg kolejności) */
function trimOldestEntries(obj,max=500){
 if(!obj||typeof obj!=='object')return obj;
 const keys=Object.keys(obj);if(keys.length<=max)return obj;
 const numeric=keys.every(k=>Number.isFinite(+obj[k]));
 const order=numeric?keys.slice().sort((a,b)=>(+obj[a])-(+obj[b])):keys;
 for(let i=0;i<keys.length-max;i++)delete obj[order[i]];
 return obj;
}
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){storageWarn();return false}}};
/* Klucze API (tp_ai_cfg) i token Lichess (tp_lichess_tok) są zapisywane TRWALE na urządzeniu użytkownika
   (localStorage), aby przetrwały zamknięcie aplikacji i aktualizacje z naszej strony.
   sessionStorage jest tylko kopią zapasową na wypadek zablokowanego localStorage. */
const KEY_KEYS=['tp_ai_cfg','tp_lichess_tok'];
function keysRemembered(){const cb=document.getElementById('rememberKeys');return cb?!!cb.checked:true}
function keyStore(){
 return{
  get(k,d){
   try{
    if(keysRemembered()){const v=localStorage.getItem(k);if(v!=null)return v}
    const s=sessionStorage.getItem(k);return s!=null?s:d;
   }catch(e){return d}
  },
  set(k,v){
   let ok=true;
   if(keysRemembered()){
    try{localStorage.setItem(k,v)}catch(e){ok=false}
   }else{
    try{localStorage.removeItem(k)}catch(e){}
   }
   try{sessionStorage.setItem(k,v)}catch(e){ok=false}
   if(!ok)storageWarn();
   return ok;
  },
  del(k){try{localStorage.removeItem(k)}catch(e){}try{sessionStorage.removeItem(k)}catch(e){}}
 };
}
/* Przenoszenie kluczy do trwałego magazynu (np. kluczy zapisanych wcześniej tylko w sessionStorage) */
(function migrateKeysAtStart(){
 if(LS.get('tp_remember_keys',true)===false)return;
 KEY_KEYS.forEach(k=>{
  try{const l=localStorage.getItem(k),s=sessionStorage.getItem(k);if(l==null&&s!=null)localStorage.setItem(k,s)}catch(e){}
 });
})();
/* Historia poprawnych nicków Chess.com (max 8, najnowszy pierwszy) + szybki wybór */
function savedUsers(){
 const raw=LS.get('tp_users',[]),out=[];
 if(Array.isArray(raw))for(const x of raw){if(typeof x!=='string')continue;const u=x.trim().toLowerCase();if(u&&!out.includes(u))out.push(u)}
 return out.slice(0,8);
}
function storeUsers(list){LS.set('tp_users',list.slice(0,8))}
function renderSavedUsers(){
 const box=$('#savedUsers'),dl=$('#userList');if(!box)return;
 const list=savedUsers();
 if(dl){dl.innerHTML='';list.forEach(u=>{const o=document.createElement('option');o.value=u;dl.append(o)})}
 box.innerHTML='';
 if(!list.length){box.hidden=true;return}
 box.hidden=false;
 list.forEach(u=>{
  const chip=document.createElement('button');chip.type='button';chip.className='uchip';chip.dataset.user=u;
  const nm=document.createElement('span');nm.className='uname';nm.textContent=u;
  const x=document.createElement('span');x.className='x';x.title='Usuń '+u;x.setAttribute('role','button');x.setAttribute('aria-label','Usuń '+u);x.textContent='×';
  chip.append(nm,x);
  chip.onclick=()=>{$('#user').value=u;$('#fetchBtn').click()};
  x.onclick=e=>{
   e.stopPropagation();
   if(x.dataset.confirm==='1'){
    if(x._t)clearTimeout(x._t);
    forgetUser(u);return;
   }
   x.dataset.confirm='1';x.classList.add('confirm');x.textContent='Usuń?';x.title='Kliknij ponownie, aby usunąć '+u;x.setAttribute('aria-label','Potwierdź usunięcie '+u);
   x._t=setTimeout(()=>{if(!x.isConnected)return;x.dataset.confirm='';x.classList.remove('confirm');x.textContent='×';x.title='Usuń '+u;x.setAttribute('aria-label','Usuń '+u)},3000);
  };
  box.append(chip);
 });
}
function rememberUser(u){
 u=String(u||'').trim().toLowerCase();if(!u)return;
 const list=savedUsers().filter(x=>x!==u);list.unshift(u);storeUsers(list);renderSavedUsers();
}
function forgetUser(u){
 u=String(u||'').trim().toLowerCase();
 storeUsers(savedUsers().filter(x=>x!==u));renderSavedUsers();
}
function initSavedUsers(){
 renderSavedUsers();
 const list=savedUsers();
 if(list.length&&$('#user'))$('#user').value=list[0];
}
/* Responsywny header i zwijane menu na telefonie */
function isMobileView(){return !!(window.matchMedia&&window.matchMedia('(max-width: 1023px)').matches)}
function isDesktopNav(){return !!(window.matchMedia&&window.matchMedia('(min-width: 1024px)').matches)}
function syncInertPanels(){
 const sm=$('#sideMenu');
 if(sm){
  /* Menu poza ekranem (telefon/tablet, zamknięte) nie może przyjmować fokusu; na desktopie jest stałą kolumną */
  const hideMenu=!isDesktopNav()&&!sm.classList.contains('open');
  if(hideMenu)sm.setAttribute('inert','');else sm.removeAttribute('inert');
 }
 const hdr=document.querySelector('header');
 if(hdr){
  /* Wyszukiwarka ukryta transformacją istnieje tylko na tablecie (na telefonie jest w widoku Partie, na desktopie w kolumnie) */
  const hideHdr=isMobileView()&&!isPhoneUI()&&!hdr.classList.contains('open');
  if(hideHdr)hdr.setAttribute('inert','');else hdr.removeAttribute('inert');
 }
}
function closeSideMenu(){
 const sm=$('#sideMenu'),btn=$('#mobMenuBtn');
 if(sm)sm.classList.remove('open');
 if(btn)btn.setAttribute('aria-expanded','false');
 syncInertPanels();
}
function placeHeaderBits(){
 const mobile=isMobileView(),fb=$('#fetchBtn');
 if(mobile){
  if(fb)fb.textContent='Pobierz';
 }else{
  if(fb)fb.textContent='Pobierz partie';
  closeSideMenu();
 }
 syncInertPanels();
}
function initSideMenu(){
 const btn=$('#mobMenuBtn'),sm=$('#sideMenu');
 if(btn)btn.onclick=()=>{if(!sm)return;const open=!sm.classList.contains('open');sm.classList.toggle('open',open);btn.setAttribute('aria-expanded',String(open));syncInertPanels()};
 /* Auto-zamykanie pływającego menu po opuszczeniu kursorem (chyba że wewnątrz aktywny jest input/select) */
 let smHideTimer=null;
 if(sm){
  sm.addEventListener('mouseenter',()=>{if(isDesktopNav())return;if(smHideTimer){clearTimeout(smHideTimer);smHideTimer=null}});
  sm.addEventListener('mouseleave',()=>{
   if(isDesktopNav())return;
   if(smHideTimer)clearTimeout(smHideTimer);
   smHideTimer=setTimeout(()=>{
    smHideTimer=null;
    const ae=document.activeElement;
    if(ae&&sm.contains(ae)&&(ae.tagName==='INPUT'||ae.tagName==='SELECT'))return;
    closeSideMenu();
   },350);
  });
 }
 window.addEventListener('resize',placeHeaderBits);
 if(window.matchMedia){const mq=window.matchMedia('(max-width: 1023px)');if(mq.addEventListener)mq.addEventListener('change',placeHeaderBits);else if(mq.addListener)mq.addListener(placeHeaderBits)}
 placeHeaderBits();
}
/* Stała nawigacja desktopowa: przycisk ⚙ otwiera #sideSettings jako overlay, title trybów i wysokość headera */
function toggleSideSettings(force){
 const ss=$('#sideSettings'),btn=$('#sideSettingsBtn');if(!ss)return;
 const open=force!=null?!!force:!ss.classList.contains('open');
 ss.classList.toggle('open',open);
 if(btn)btn.setAttribute('aria-expanded',String(open));
}
function syncDesktopLayout(){
 if(!isDesktopNav()){document.documentElement.style.removeProperty('--deskHdrH');return}
 const hdr=document.querySelector('header');
 if(!hdr)return;
 const h=Math.ceil(hdr.getBoundingClientRect().height);
 if(h>0)document.documentElement.style.setProperty('--deskHdrH',h+'px');
}
function initDesktopNav(){
 let btn=$('#sideSettingsBtn');
 if(!btn){
  btn=document.createElement('button');
  btn.type='button';btn.id='sideSettingsBtn';btn.className='mode-btn';btn.title='Ustawienia';btn.setAttribute('aria-controls','sideSettings');btn.setAttribute('aria-expanded','false');
  btn.innerHTML='<span class="gear-ic" aria-hidden="true">⚙</span><span class="gear-lbl">Ustawienia</span>';
  btn.onclick=e=>{e.stopPropagation();toggleSideSettings()};
  const left=$('#leftCol');if(left)left.append(btn);
 }
 $$('#modeNav .mode-btn').forEach(b=>{if(!b.title){const t=(b.textContent||'').trim();if(t)b.title=t}});
 const closeIfOutside=e=>{
  if(!isDesktopNav())return;
  const ss=$('#sideSettings');if(!ss||!ss.classList.contains('open'))return;
  const t=e.target;
  if(ss.contains(t)||(btn&&btn.contains(t)))return;
  toggleSideSettings(false);
 };
 document.addEventListener('pointerdown',closeIfOutside,true);
 document.addEventListener('click',closeIfOutside);
 document.addEventListener('keydown',e=>{
  if(!isDesktopNav()||e.key!=='Escape')return;
  const ss=$('#sideSettings');if(ss&&ss.classList.contains('open')){toggleSideSettings(false);e.preventDefault();e.stopPropagation()}
 },true);
 window.addEventListener('resize',syncDesktopLayout);
 const hdr=document.querySelector('header');
 if(window.ResizeObserver&&hdr)new ResizeObserver(syncDesktopLayout).observe(hdr);
 syncDesktopLayout();
}
/* Desktop: sekcja „Narzędzia” w kolumnie (Auto obrót, Reset, warstwy). Panel linii silnika zostaje pod planszą na samym dole. */
const NAV_TOOLS={moved:false,qbParent:null,qbNext:null};
function syncDesktopTools(){
 let nav=$('#navTools');
 if(!nav){
  nav=document.createElement('div');nav.id='navTools';nav.className='nav-tools';
  /* Warstwy linii należą do Narzędzi na każdym ekranie (na telefonie widać je w menu ☰) */
  nav.innerHTML='<h3>Narzędzia</h3><div class="nav-tools-body"><div class="set-lines">'+
   '<label class="qb-layer" title="Linie silnika (najlepszy ruch)"><input type="checkbox" id="lyE" checked><span>Silnik</span></label>'+
   '<label class="qb-layer" title="Najpopularniejsze ruchy (baza Lichess)"><input type="checkbox" id="lyT" checked><span>Popularne</span></label>'+
   '<label class="qb-layer" title="Zagrożenia taktyczne"><input type="checkbox" id="lyX" checked><span>Zagrożenia</span></label>'+
   '</div></div>';
  const left=$('#leftCol'),mode=$('#modeNav');
  if(left){if(mode&&mode.parentElement===left)left.insertBefore(nav,mode.nextSibling);else left.prepend(nav)}
 }
 const desktop=isDesktopNav(),body=nav.querySelector('.nav-tools-body');
 if(desktop){
  if(!NAV_TOOLS.moved){
   const qb=document.querySelector('.board-quick-bar .qb-tools');
   if(qb){NAV_TOOLS.qbParent=qb.parentNode;NAV_TOOLS.qbNext=qb.nextSibling;}
   if(qb)body.insertBefore(qb,body.firstChild);
   NAV_TOOLS.moved=true;
  }
 }else{
  if(NAV_TOOLS.moved){
   const qb=document.querySelector('.qb-tools');
   if(NAV_TOOLS.qbParent&&qb)NAV_TOOLS.qbParent.insertBefore(qb,NAV_TOOLS.qbNext);
   NAV_TOOLS.moved=false;
  }
 }
 nav.hidden=false;
}
initSavedUsers();
initSideMenu();
initDesktopNav();
syncDesktopTools();
window.addEventListener('resize',syncDesktopTools);
/* Auto-ukrywany górny pasek wyszukiwania: lupa / najechanie rozwija, opuszczenie chowa po 350 ms.
   Na desktopie pasek jest stale widoczny w kolumnie nawigacji — mechanizm chowania działa tylko poniżej 1024 px. */
(function initHeaderPeek(){
 const hdr=document.querySelector('header'),peek=$('#hdrPeek'),zone=$('#hdrZone'),corner=$('#cornerBar'),user=$('#user');
 let hideTimer=null;
 function openHeader(){
  if(!hdr||isDesktopNav())return;
  if(hideTimer){clearTimeout(hideTimer);hideTimer=null}
  hdr.classList.add('open');
  if(peek)peek.setAttribute('aria-expanded','true');
  syncInertPanels();
 }
 function hideHeader(){
  if(!hdr||isDesktopNav())return;
  hdr.classList.remove('open');
  if(peek)peek.setAttribute('aria-expanded','false');
  syncInertPanels();
 }
 function scheduleHeaderHide(){
  if(!hdr||isDesktopNav())return;
  if(hideTimer)clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>{
   hideTimer=null;
   if(document.activeElement===$('#user'))return; /* pole #user ma fokus — nie chowaj */
   hideHeader();
  },350);
 }
 if(peek)peek.onclick=()=>{
  if(isDesktopNav())return;
  if(hdr.classList.contains('open'))hideHeader();
  else{openHeader();if(user)setTimeout(()=>user.focus(),60)}
 };
 if(hdr){
  hdr.addEventListener('mouseenter',openHeader);
  hdr.addEventListener('mouseleave',scheduleHeaderHide);
 }
 if(zone)zone.addEventListener('mouseenter',openHeader);
 if(user)user.addEventListener('blur',()=>{if(!isDesktopNav()&&hdr&&!hdr.matches(':hover'))scheduleHeaderHide()});
 /* Kliknięcie poza paskiem (poza strefą i przyciskami w rogu) też chowa pasek */
 document.addEventListener('click',e=>{
  if(isDesktopNav()||!hdr||!hdr.classList.contains('open'))return;
  const t=e.target;
  if(hdr.contains(t))return;
  if(corner&&corner.contains(t))return;
  if(zone&&zone.contains(t))return;
  if(document.activeElement===$('#user'))return;
  scheduleHeaderHide();
 });
 /* Otwarcie menu zamyka pasek wyszukiwania */
 const mb=$('#mobMenuBtn');
 if(mb)mb.addEventListener('click',()=>{const sm=$('#sideMenu');if(sm&&sm.classList.contains('open'))scheduleHeaderHide()});
})();
const S={games:[],fens:[START],moves:[],ana:[],barCp:null,cls:[],ply:0,flip:false,mode:'view',uc:'w',sel:null,aid:0,prev:null,D:12,retry:null,open:null,quick:{},marks:{sq:new Set(),arr:[]},sound:true,layers:{engine:true,theory:true,threats:true},suspendedReview:false};
Object.assign(S.layers,LS.get('tp_layers',{}));
/* Liczba linii silnika (MultiPV): 1 najlepsza vs Top 3 — localStorage (tp_multipv), domyślnie 3 w analizie */
S.engMpv=Number(LS.get('tp_multipv',1))===3?3:1;
S.flip=!!LS.get('tp_flip',false);
try{const sv=localStorage.getItem('tp_sound');if(sv!==null)S.sound=JSON.parse(sv)!==false}catch(e){}
let P=null,R=null,busy=false,PL={token:0,fens:[],hist:[],cp:null,uc:'w',pv:null,evalFen:null,tlVer:0},PL_SUSPENDED=null,DR=null,promo=null,MAIN=null,retryAnimTimer=null,retryBadTimer=null,retryResetTimer=null,retryAutoNextTimer=null;
let tlRevision=0,tlIdSeq=0;const TL_IDS=new WeakMap();
function clearMarks(){if(S.marks){if(S.marks.sq)S.marks.sq.clear();if(S.marks.arr)S.marks.arr.length=0}}
/* Procent szans na wygraną z oceny centypionowej: W(cp) = 100 / (1 + exp(-0.00368208 * cp)) */
const wp=cp=>100/(1+Math.exp(-0.00368208*cp)),mw=(cp,c)=>c=='w'?wp(cp):100-wp(cp);
const sqn=(f,r)=>FILES[f]+(r+1);
const uci2m=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const san=(fen,u)=>{const m=new Chess(fen).move(uci2m(u));return m?m.san:u};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const htmlToPlain=h=>{const d=document.createElement('div');d.innerHTML=String(h==null?'':h).replace(/<br\s*\/?>/gi,' ');return (d.textContent||'').replace(/\s+/g,' ').trim()};
/* Zachowanie stanu [open] elementów <details class="more-det"> przy przebudowie paneli */
function captureDetailsOpen(root){if(!root||!root.querySelectorAll)return[];return Array.from(root.querySelectorAll('details.more-det')).map(d=>d.hasAttribute('open'))}
function restoreDetailsOpen(root,states){if(!root||!root.querySelectorAll)return;Array.from(root.querySelectorAll('details.more-det')).forEach((d,i)=>{if(states[i])d.setAttribute('open','');else d.removeAttribute('open')})}
/* Zwinięte <details> nie zachowują pozycji przewinięcia (po ponownym otwarciu startują od góry) */
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.tagName==='DETAILS'&&!d.open)d.scrollTop=0},true);
const tagColor=c=>(c==='blunder'||c==='only')?'#fff':'#14171a';
/* Minimalny cooldown dla automatycznej odpowiedzi przeciwnika */
const OPP_MOVE_COOLDOWN_MS=2000;
async function waitOppCooldown(start){const rem=OPP_MOVE_COOLDOWN_MS-(Date.now()-start);if(rem>0)await new Promise(r=>setTimeout(r,rem))}

/* =====================================================================
   Dźwięki szachowe (SFX): synteza modalna w Web Audio API (własne, bez plików, offline).
   Trzy zestawy do wyboru: „Drewno” (naturalne uderzenia), „Marimba” (ciepłe perkusyjne nuty),
   „Kryształ” (miękkie dzwonki). Każde zagranie ma lekką losowość wysokości i głośności,
   wspólny limiter i cichy pogłos, dzięki czemu nie brzmi mechanicznie.
   ===================================================================== */
const SFX=(()=>{
 const TYPES=['move','capture','check','castle','promote','end','illegal'];
 const PACKS={wood:'Drewno',marimba:'Marimba',crystal:'Kryształ'};
 const PACK_KEY='tp_sfx_pack';
 let pack='wood';
 try{const v=localStorage.getItem(PACK_KEY);if(v&&PACKS[v])pack=v}catch(e){}
 let actx=null,graph=null;
 const noiseBufs=new Map();
 const rnd=span=>1+(Math.random()*2-1)*span;
 /* iOS: tryb „playback” sprawia, że dźwięki działają także przy włączonym wyciszeniu (wibracje),
    ale nie może zostać aktywny po zminimalizowaniu aplikacji (inaczej iOS utrzymuje sesję audio / ekran blokady). */
 function setPlaybackSession(){try{if(typeof navigator!=='undefined'&&navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}}
 function clearPlaybackSession(){try{if(typeof navigator!=='undefined'&&navigator.audioSession)navigator.audioSession.type='auto'}catch(e){}}
 function getCtx(){
  try{
   setPlaybackSession();
   if(!actx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;actx=new AC()}
   return actx;
  }catch(e){return null}
 }
 function unlock(){
  if(typeof document!=='undefined'&&document.hidden)return;
  setPlaybackSession();const ctx=getCtx();if(ctx&&ctx.state==='suspended'){try{ctx.resume().catch(()=>{})}catch(e){}}
 }
 function stopAudio(){
  clearPlaybackSession();
  try{const c=actx;actx=null;graph=null;if(c){try{c.close().catch(()=>{})}catch(e){try{c.suspend()}catch(_){}}}}catch(e){}
 }
 try{
  addEventListener('pointerdown',unlock,{capture:true});
  addEventListener('touchstart',unlock,{capture:true,passive:true});
  addEventListener('keydown',unlock,{capture:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio()});
  addEventListener('pagehide',stopAudio);
 }catch(e){}
 function getNoise(ctx){
  let buf=noiseBufs.get(ctx.sampleRate);
  if(!buf){buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.4),ctx.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noiseBufs.set(ctx.sampleRate,buf)}
  return buf;
 }
 /* Krótki pogłos „pokoju” generowany w locie (bez plików) */
 function makeIR(ctx){
  const dur=.38,len=Math.max(1,Math.floor(ctx.sampleRate*dur)),buf=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++){const t=i/len;d[i]=(Math.random()*2-1)*Math.pow(1-t,3.4)*.6}}
  return buf;
 }
 /* Wspólny tor: suma sucha + wysyłka do pogłosu + miękki limiter */
 function makeGraph(ctx){
  const master=ctx.createDynamicsCompressor();
  try{master.threshold.value=-10;master.knee.value=12;master.ratio.value=5;master.attack.value=.002;master.release.value=.18}catch(e){}
  master.connect(ctx.destination);
  const dry=ctx.createGain();dry.gain.value=.9;dry.connect(master);
  let conv=null;
  try{if(ctx.createConvolver){conv=ctx.createConvolver();conv.buffer=makeIR(ctx);conv.connect(master)}}catch(e){conv=null}
  return{dry,conv};
 }
 function ensureGraph(ctx){
  if(!graph||graph.ctx!==ctx){graph=makeGraph(ctx);graph.ctx=ctx}
  return graph;
 }
 /* Ton z obwiednią (miękki atak, wygaszanie wykładnicze); może trafiać też do pogłosu */
 function tone(ctx,dest,rev,t0,o){
  try{
   const f=o.f,dur=o.dur||.1,gain=Math.max(.0001,o.gain==null?.15:o.gain);
   const os=ctx.createOscillator(),g=ctx.createGain();
   os.type=o.type||'sine';
   os.frequency.setValueAtTime(f,t0);
   if(o.f1)os.frequency.exponentialRampToValueAtTime(Math.max(30,o.f1),t0+dur);
   g.gain.setValueAtTime(.0001,t0);
   g.gain.exponentialRampToValueAtTime(gain,t0+(o.attack||.003));
   g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
   os.connect(g);g.connect(dest);if(rev)g.connect(rev);
   os.start(t0);os.stop(t0+dur+.03);
  }catch(e){}
 }
 /* Krótki transient szumowy z filtrem pasmowym („drewniany klik”) */
 function noise(ctx,dest,rev,t0,o){
  try{
   const dur=o.dur||.035,buf=getNoise(ctx);
   const src=ctx.createBufferSource();src.buffer=buf;
   const flt=ctx.createBiquadFilter();flt.type='bandpass';flt.frequency.value=o.freq||1500;flt.Q.value=o.q||1.1;
   const g=ctx.createGain();
   g.gain.setValueAtTime(.0001,t0);
   g.gain.exponentialRampToValueAtTime(Math.max(.0001,o.gain==null?.1:o.gain),t0+(o.attack||.001));
   g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
   src.connect(flt);flt.connect(g);g.connect(dest);if(rev)g.connect(rev);
   src.start(t0,Math.random()*.2,dur+.02);
  }catch(e){}
 }
 /* Drewniane uderzenie figury: transient + rezonanse nieharmoniczne + cichy korpus */
 function woodHit(ctx,g,rev,t0,o){
  const f=(o.f||560)*rnd(.035),dur=o.dur||.065,sc=o.gain==null?.5:o.gain;
  noise(ctx,g.dry,rev,t0,{freq:f*2.9,q:1.3,gain:sc*.32,dur:dur*.55,attack:.0008});
  const ratios=[1,2.32,3.71,5.23],amps=[1,.5,.28,.15],decs=[1,.55,.34,.24];
  ratios.forEach((r,i)=>tone(ctx,g.dry,rev,t0,{f:f*r,dur:dur*decs[i],gain:sc*amps[i],type:'sine',attack:.0015}));
  tone(ctx,g.dry,rev,t0,{f:f*.31,dur:.05,gain:sc*.42,type:'sine',attack:.002});
 }
 /* Nuta marimby: podstawa + słabe nieharmoniczne cząstki + delikatny klik malletki */
 function marimba(ctx,g,rev,t0,o){
  const f=(o.f||330)*rnd(.012),dur=o.dur||.3,sc=o.gain==null?.18:o.gain;
  [[1,1,1],[3.98,.3,.28],[9.1,.09,.12]].forEach(([r,a,d])=>tone(ctx,g.dry,rev,t0,{f:f*r,dur:dur*d,gain:sc*a,type:'sine',attack:.004}));
  noise(ctx,g.dry,rev,t0,{freq:f*4,q:2,gain:sc*.1,dur:.012,attack:.001});
 }
 /* Miękki dzwonek kryształowy: nieharmoniczne prążki o różnej długości wygaszania */
 function bell(ctx,g,rev,t0,o){
  const f=(o.f||880)*rnd(.005),dur=o.dur||.45,sc=o.gain==null?.12:o.gain;
  [[1,1,1],[2.76,.4,.62],[5.4,.18,.4],[8.93,.07,.24]].forEach(([r,a,d])=>tone(ctx,g.dry,rev,t0,{f:f*r,dur:dur*d,gain:sc*a,type:'sine',attack:.006}));
 }
 const PIECE_F={p:600,n:720,b:700,r:540,q:500,k:480};
 const CAP_F={p:430,n:360,b:370,r:320,q:280};
 function wetSend(ctx,g,level){if(!g.conv||!(level>0))return null;const n=ctx.createGain();n.gain.value=level;n.connect(g.conv);return n}
 function woodEvent(ctx,g,t,k,o){
  const rev=wetSend(ctx,g,k==='illegal'?.03:.085);
  if(k==='move')woodHit(ctx,g,rev,t,{f:PIECE_F[o.piece]||600,dur:.06,gain:.58});
  else if(k==='capture'){
   woodHit(ctx,g,rev,t,{f:(PIECE_F[o.piece]||640)*1.15,dur:.045,gain:.18});
   woodHit(ctx,g,rev,t+.042,{f:CAP_F[o.captured]||390,dur:.085,gain:.2});
   tone(ctx,g.dry,rev,t+.04,{f:150,dur:.09,gain:.1,type:'sine',attack:.004});
  }else if(k==='castle'){
   woodHit(ctx,g,rev,t,{f:500,dur:.06,gain:.22});
   woodHit(ctx,g,rev,t+.115,{f:600,dur:.06,gain:.22});
  }else if(k==='check'){
   woodHit(ctx,g,rev,t,{f:560,dur:.06,gain:.46});
   tone(ctx,g.dry,rev,t+.03,{f:1318.5,dur:.32,gain:.09,type:'sine',attack:.01});
   tone(ctx,g.dry,rev,t+.05,{f:1975.5,dur:.28,gain:.06,type:'sine',attack:.01});
  }else if(k==='promote'){
   [523.25,659.25,783.99,1046.5].forEach((f,i)=>marimba(ctx,g,rev,t+i*.085,{f,dur:.32,gain:.15}));
  }else if(k==='end'){
   marimba(ctx,g,rev,t,{f:392,dur:.7,gain:.17});
   marimba(ctx,g,rev,t+.16,{f:293.66,dur:.8,gain:.16});
  }else{
   woodHit(ctx,g,rev,t,{f:240,dur:.07,gain:.2});
   woodHit(ctx,g,rev,t+.11,{f:205,dur:.075,gain:.18});
  }
 }
 function marimbaEvent(ctx,g,t,k,o){
  const rev=wetSend(ctx,g,k==='illegal'?.04:.11);
  if(k==='move')marimba(ctx,g,rev,t,{f:(PIECE_F[o.piece]||600)*.5,dur:.22,gain:.16});
  else if(k==='capture'){
   marimba(ctx,g,rev,t,{f:523.25,dur:.2,gain:.14});
   marimba(ctx,g,rev,t+.035,{f:349.23,dur:.38,gain:.19});
  }else if(k==='castle'){
   marimba(ctx,g,rev,t,{f:392,dur:.24,gain:.16});
   marimba(ctx,g,rev,t+.12,{f:523.25,dur:.28,gain:.16});
  }else if(k==='check'){
   marimba(ctx,g,rev,t,{f:783.99,dur:.42,gain:.15});
   marimba(ctx,g,rev,t+.11,{f:1046.5,dur:.5,gain:.14});
  }else if(k==='promote'){
   [523.25,659.25,783.99,1046.5].forEach((f,i)=>marimba(ctx,g,rev,t+i*.08,{f,dur:.4,gain:.14}));
  }else if(k==='end'){
   marimba(ctx,g,rev,t,{f:392,dur:.8,gain:.17});
   marimba(ctx,g,rev,t+.15,{f:329.63,dur:.8,gain:.15});
   marimba(ctx,g,rev,t+.3,{f:261.63,dur:.9,gain:.15});
  }else{
   marimba(ctx,g,rev,t,{f:196,dur:.14,gain:.15});
   marimba(ctx,g,rev,t+.11,{f:164.81,dur:.14,gain:.13});
  }
 }
 function crystalEvent(ctx,g,t,k,o){
  const rev=wetSend(ctx,g,k==='illegal'?.03:.16);
  if(k==='move')bell(ctx,g,rev,t,{f:1046.5,dur:.24,gain:.1});
  else if(k==='capture'){
   bell(ctx,g,rev,t,{f:880,dur:.3,gain:.115});
   bell(ctx,g,rev,t+.035,{f:659.25,dur:.42,gain:.115});
  }else if(k==='castle'){
   bell(ctx,g,rev,t,{f:783.99,dur:.35,gain:.105});
   bell(ctx,g,rev,t+.12,{f:987.77,dur:.4,gain:.105});
  }else if(k==='check'){
   bell(ctx,g,rev,t,{f:1318.5,dur:.55,gain:.1});
   bell(ctx,g,rev,t+.11,{f:1975.5,dur:.55,gain:.085});
  }else if(k==='promote'){
   [523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(ctx,g,rev,t+i*.09,{f,dur:.6,gain:.1}));
  }else if(k==='end'){
   bell(ctx,g,rev,t,{f:392,dur:.9,gain:.12});
   bell(ctx,g,rev,t+.02,{f:293.66,dur:.95,gain:.12});
  }else{
   tone(ctx,g.dry,rev,t,{f:210,f1:140,dur:.1,gain:.2,type:'sine',attack:.004});
   tone(ctx,g.dry,rev,t+.11,{f:180,f1:120,dur:.11,gain:.17,type:'sine',attack:.004});
  }
 }
 function build(ctx,g,t,k,o){
  if(pack==='crystal')crystalEvent(ctx,g,t,k,o);
  else if(pack==='marimba')marimbaEvent(ctx,g,t,k,o);
  else woodEvent(ctx,g,t,k,o);
 }
 function play(kind,opts){
  try{
   if(typeof document!=='undefined'&&document.hidden)return;
   if(!S.sound&&!(opts&&opts.force))return;
   setPlaybackSession();
   const k=TYPES.includes(kind)?kind:'move',ctx=getCtx();if(!ctx)return;
   const run=()=>{try{const g=ensureGraph(ctx);build(ctx,g,ctx.currentTime+.006,k,opts||{})}catch(e){}};
   if(ctx.state==='suspended')ctx.resume().then(run).catch(run);else run();
  }catch(e){}
 }
 /* Render poza czasem rzeczywistym (testy/kontrola jakości) */
 async function render(kind,opts){
  const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OAC)return null;
  const ctx=new OAC(2,Math.floor(44100*1.1),44100),g=makeGraph(ctx);
  build(ctx,g,.01,TYPES.includes(kind)?kind:'move',opts||{});
  return ctx.startRendering();
 }
 function getPack(){return pack}
 function setPack(v){if(!PACKS[v])return;pack=v;try{localStorage.setItem(PACK_KEY,v)}catch(e){}}
 return{play,render,types:TYPES,packs:PACKS,getPack,setPack};
})();
function playMoveSound(mv,gameAfter){
 try{
  if(!mv)return;
  let kind='move';
  if(gameAfter&&gameAfter.game_over())kind='end';
  else if(mv.san&&(mv.san.includes('+')||mv.san.includes('#')))kind='check';
  else if(mv.flags&&(mv.flags.includes('k')||mv.flags.includes('q')))kind='castle';
  else if(mv.promotion)kind='promote';
  else if(mv.captured)kind='capture';
  SFX.play(kind,{piece:mv.piece,captured:mv.captured});
 }catch(e){}
}
function updateSndBtn(){
 const b=$('#sndBtn');if(b){b.textContent=S.sound?'🔊':'🔇';b.title=S.sound?'Dźwięk ruchów: włączony':'Dźwięk ruchów: wyciszony'}
 const c=$('#soundOn');if(c&&c.checked!==S.sound)c.checked=S.sound;
}
function setSound(on){
 S.sound=!!on;try{localStorage.setItem('tp_sound',JSON.stringify(S.sound))}catch(e){}
 updateSndBtn();
}
$('#sndBtn').onclick=()=>setSound(!S.sound);
if($('#soundOn'))$('#soundOn').onchange=()=>setSound($('#soundOn').checked);
updateSndBtn();
/* Wybór zestawu dźwięków i przyciski odsłuchu w Ustawieniach */
(function initSfxUI(){
 const sel=$('#sfxPack');
 if(sel){sel.value=SFX.getPack();sel.onchange=()=>{SFX.setPack(sel.value);SFX.play('move',{force:true,piece:'n'})}}
 $$('#sfxTest [data-sfx]').forEach(b=>{b.onclick=()=>SFX.play(b.dataset.sfx,{force:true,piece:'n',captured:'p'})});
})();

/* =====================================================================
   Silniki Stockfish (Web Workery): Stockfish 19 Lite WASM z plików lokalnych (offline).
   Pojedynczy plik .js czyta adres pliku .wasm z hasha URL workera.
   ===================================================================== */
const SF_CANDIDATES=[
 {name:'Stockfish 19 Lite WASM (NNUE, plik lokalny)',ver:'19',src:'local',js:'vendor/stockfish-19-lite-single.js',wasm:'vendor/stockfish-19-lite-single.wasm'}
];
let SF_PREF=0,ENG_ERR='';
function spawnWorker(c){
 const jsUrl=new URL(c.js,location.href).href;
 const wasmUrl=c.wasm?new URL(c.wasm,location.href).href:'';
 /* Plik lokalny / ta sama domena: bezpośredni Worker z hashem wasm (działa offline po serwowaniu przez http).
    CDN (cross-origin): blob + importScripts — Stockfish czyta adres .wasm z hasha URL workera. */
 let sameOrigin=false;
 try{sameOrigin=new URL(jsUrl).origin===location.origin}catch(e){}
 if(sameOrigin){
  return new Worker(jsUrl+(wasmUrl?'#'+encodeURIComponent(wasmUrl):''));
 }
 const src=`importScripts(${JSON.stringify(jsUrl)});`;
 const blob=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
 const w=new Worker(wasmUrl?blob+'#'+encodeURIComponent(wasmUrl):blob);
 w.__blobUrl=blob; /* zwalniamy dopiero po uciok — worker musi zdążyć wczytać blob */
 return w;
}
function initEngine(c,idx){
 return new Promise((resolve,reject)=>{
  let w;
  try{w=spawnWorker(c)}catch(e){reject(e);return}
  let done=false;const opts=new Set();let banner='';
  const revokeBlob=()=>{if(w&&w.__blobUrl){try{URL.revokeObjectURL(w.__blobUrl)}catch(e){}w.__blobUrl=null}};
  const fail=msg=>{if(done)return;done=true;clearTimeout(timer);revokeBlob();try{w.terminate()}catch(e){}reject(new Error(msg))};
  const timer=setTimeout(()=>fail('timeout'),12000);
  w.onerror=e=>fail(e&&e.message?e.message:'worker error');
  w.onmessage=ev=>{
   if(done)return;const l=String(ev.data);
   if(l.startsWith('Stockfish'))banner=l;
   const m=l.match(/^option name (.+?) type /);if(m)opts.add(m[1].trim());
   if(l==='uciok'){
    done=true;clearTimeout(timer);revokeBlob();
    const e={w,q:Promise.resolve(),l:null,opts,banner,name:c.name,idx,dead:false,cand:c,gen:0};
    w.onmessage=ev2=>e.l&&e.l(String(ev2.data));
    w.onerror=()=>{e.dead=true;if(e.l)e.l('__eng_error__');respawnEngine(e)};
    try{w.postMessage('setoption name Hash value 16')}catch(x){}
    resolve(e);
   }
  };
  w.postMessage('uci');
 });
}
async function createEngine(){
 const order=SF_CANDIDATES.map((_,i)=>i).sort((a,b)=>(a===SF_PREF?-1:0)-(b===SF_PREF?-1:0)||a-b);
 const errs=[];
 for(const i of order){
  try{const e=await initEngine(SF_CANDIDATES[i],i);SF_PREF=i;return e}
  catch(err){errs.push(SF_CANDIDATES[i].name+': '+(err&&err.message||err))}
 }
 ENG_ERR=errs.join(' / ');
 throw new Error('Nie udało się uruchomić silnika ('+ENG_ERR+'). Sprawdź, czy folder vendor/ (stockfish-19-lite-single.js i .wasm) jest dostępny.');
}
const ENG=[],AE=[];
const isTouchEngineDevice=()=>{try{return (typeof isPhoneUI==='function'&&isPhoneUI())||(navigator.maxTouchPoints||0)>1}catch(e){return false}};
const AN=isTouchEngineDevice()?2:Math.max(1,Math.min(4,(navigator.hardwareConcurrency||4)-1));
const POOL_IDLE_MS=60000;
let poolIdleTimer=null;
let MAIN_STARTING=false;
const MAIN_DELAYS=[1000,3000,10000];
/* Usuwa silnik z rejestrów i zatrzymuje jego workera; e.dead blokuje dalsze zapytania. */
function dropEngine(e){
 e.dead=true;
 try{e.w.terminate()}catch(x){}
 const ie=ENG.indexOf(e);if(ie>=0)ENG.splice(ie,1);
 const ia=AE.indexOf(e);if(ia>=0)AE.splice(ia,1);
 if(MAIN===e)MAIN=null;
}
let mainP=null;
async function startMain(){
 MAIN_STARTING=true;updateEngineUI();
 for(let attempt=0;attempt<=MAIN_DELAYS.length;attempt++){
  if(attempt)await new Promise(r=>setTimeout(r,MAIN_DELAYS[attempt-1]));
  try{const e=await createEngine();MAIN=e;ENG.push(e);ENG_ERR='';MAIN_STARTING=false;updateEngineUI();return e}
  catch(err){ENG_ERR=err.message}
 }
 MAIN_STARTING=false;updateEngineUI();return null;
}
/* Ponawia start MAIN (do 3 ponowień z odstępami 1 s, 3 s, 10 s); równoległe wywołania czekają na ten sam start. */
function ensureMain(){
 if(MAIN&&!MAIN.dead){if(ENG_ERR){ENG_ERR='';updateEngineUI()}return Promise.resolve(MAIN)}
 if(mainP)return mainP;
 if(MAIN)dropEngine(MAIN);
 mainP=startMain().finally(()=>{mainP=null});
 return mainP;
}
async function getMainEngine(){return ensureMain()}
let respawnChain=Promise.resolve();
/* Tworzy następcę martwego silnika; odtwarzania są serializowane (single-flight). */
function respawnEngine(e){
 if(!e)return Promise.resolve(null);
 if(e.respawnP)return e.respawnP;
 const wasMain=(MAIN===e)||(ENG.indexOf(e)>=0);
 const inPool=AE.indexOf(e)>=0;
 if(!wasMain&&!inPool)return Promise.resolve(null);
 dropEngine(e);
 e.respawnP=respawnChain.then(async()=>{
  if(wasMain)return ensureMain();
  try{const n=await createEngine();AE.push(n);return n}
  catch(err){ENG_ERR=err.message;return null}
 });
 respawnChain=e.respawnP.catch(()=>null);
 return e.respawnP;
}
async function liveEngine(e){
 let cur=e,guard=0;
 while(cur&&cur.dead&&cur.respawnP&&guard++<5){
  const n=await cur.respawnP.catch(()=>null);
  if(!n)return null;
  cur=n;
 }
 return cur&&!cur.dead?cur:null;
}
async function ensurePool(n){
 AE.slice().forEach(e=>{if(e&&e.dead)dropEngine(e)});
 while(AE.length<n){try{AE.push(await createEngine())}catch(e){break}}
 if(AE.length)return AE.slice(0,n);
 // Pula AE pusta: analiza może użyć MAIN, ale najpierw czeka, aż trening zwolni silnik.
 while(MAIN&&MAIN.hi>0)await new Promise(r=>setTimeout(r,50));
 return MAIN&&!MAIN.dead?[MAIN]:[];
}
function engineTrainingActive(){
 try{
  if(S.analyzing||busy)return true;
  if(MAIN&&MAIN.hi>0)return true;
  if(S.mode==='play'&&P&&!P.game_over()&&$('#opp')&&$('#opp').value==='eng')return true;
  if(S.mode==='openings'&&S.open&&(S.open.busy||S.open.pendingReply))return true;
 }catch(e){}
 return false;
}
function releaseEnginePool(){
 for(const e of AE.slice()){
  try{e.w.terminate()}catch(x){}
  const ie=ENG.indexOf(e);if(ie>=0)ENG.splice(ie,1);
 }
 AE.length=0;
}
function schedulePoolRelease(){
 if(poolIdleTimer){clearTimeout(poolIdleTimer);poolIdleTimer=null}
 poolIdleTimer=setTimeout(()=>{
  poolIdleTimer=null;
  if(engineTrainingActive()){schedulePoolRelease();return}
  releaseEnginePool();
 },POOL_IDLE_MS);
}
ensureMain();
/* Natychmiastowe przerywanie obliczeń: komenda 'stop' prosto do Web Workera Stockfisha
   + podbicie generacji e.gen unieważniające wszystkie nieaktualne zadania w kolejce e.q.
   Bieżące wyszukiwanie kończy się natychmiast (bestmove), a zadania czekające w kolejce
   anulują się same przy starcie, więc kolejka nigdy nie blokuje nowych zapytań. */
function stopEngine(e){
 if(!e)return;
 e.gen=(e.gen||0)+1;
 try{e.w.postMessage('stop')}catch(x){}
}
function engineStopAll(scope='all'){
 const seen=new Set(),list=[];
 if(scope!=='analysis'){
  if(MAIN)list.push(MAIN);
  ENG.forEach(x=>{if(x)list.push(x)});
 }
 if(scope!=='training')AE.forEach(x=>{if(x)list.push(x)});
 list.forEach(e=>{if(!seen.has(e)){seen.add(e);stopEngine(e)}});
}
/* Liczba linii MultiPV obowiązująca wyłącznie w analizie partii na pełnej sile silnika */
function analysisMpv(){return S.engMpv===3?3:1}
/* Jedno zapytanie do silnika; e.l obsługuje tylko jedno oczekujące zapytanie (kolejka e.q).
   Martwy silnik zwraca {error:'engine'}, a przekroczenie timeoutMs (domyślnie 45 s) kończy
   zapytanie błędem 'timeout' i odtwarza silnik w tle. */
function run(fen,{depth=12,mpv=1,movetime=0,opts={},timeoutMs=45000,lowPriority=false}={},e=null){
 return (async()=>{
  if(!e||!e.q){e=await getMainEngine()}
  if(e&&e.dead){e=await liveEngine(e);if(!e)return{lines:[],best:null,error:'engine'}}
  if(!e)return{lines:[],best:null,error:'engine'};
  /* Analiza na fallbacku MAIN czeka, aż trening zwolni silnik (żądania treningu mają pierwszeństwo). */
  if(lowPriority){
   while(e.hi>0){
    await new Promise(r=>setTimeout(r,20));
    if(e.dead){e=await liveEngine(e);if(!e)return{lines:[],best:null,error:'engine'}}
   }
  }
  const myGen=e.gen||0;
  const markHi=!lowPriority;
  if(markHi)e.hi=(e.hi||0)+1;
  const task=e.q.then(()=>new Promise(res=>{
   if(e.dead)return res({lines:[],best:null,error:'engine'});
   if((e.gen||0)!==myGen)return res({lines:[],best:null,error:'cancelled'});
   const turn=fen.split(' ')[1],L={};
   let timer=null;
   const finish=r=>{if(timer){clearTimeout(timer);timer=null}if(e.l===handler)e.l=null;res(r)};
   const handler=l=>{
    if(l==='__eng_error__')return finish({lines:[],best:null,error:'engine'});
    if(l.startsWith('info')&&l.includes(' pv ')){
     if(/\b(lowerbound|upperbound)\b/.test(l))return;
     const k=+((l.match(/multipv (\d+)/)||[0,1])[1]),sc=l.match(/score (cp|mate) (-?\d+)/);if(!sc)return;
     const v=sc[1]=='cp'?+sc[2]:(+sc[2]>0?1:-1)*(10000-Math.abs(+sc[2])*10);
     L[k]={cp:turn=='w'?v:-v,pv:l.split(' pv ')[1].trim().split(' ')};
    }else if(l.startsWith('bestmove')){
     if((e.gen||0)!==myGen)return finish({lines:[],best:null,error:'cancelled'});
     finish({lines:Object.keys(L).map(Number).sort((a,b)=>a-b).map(k=>L[k]),best:l.split(' ')[1]&&l.split(' ')[1]!=='(none)'?l.split(' ')[1]:null});
    }
   };
   e.l=handler;
   timer=setTimeout(()=>{stopEngine(e);finish({lines:[],best:null,error:'timeout'});respawnEngine(e)},timeoutMs);
   for(const[n,v]of Object.entries(opts))if(!e.opts||e.opts.has(n))e.w.postMessage(`setoption name ${n} value ${v}`);
   e.w.postMessage('setoption name MultiPV value '+mpv);
   e.w.postMessage('position fen '+fen);
   e.w.postMessage(movetime?`go movetime ${movetime}`:`go depth ${depth}`);
  }));
  e.q=task.then(r=>{if(markHi&&e.hi>0)e.hi--;return r},err=>{if(markHi&&e.hi>0)e.hi--;throw err});
  return e.q;
 })();
}
function engineHasNativeElo(e){return !!(e&&e.opts&&e.opts.has('UCI_LimitStrength')&&e.opts.has('UCI_Elo'))}
function engineUsesNativeElo(e,elo){return elo>=1320&&engineHasNativeElo(e)}
/* Symulacja słabszego poziomu: ograniczona głębokość + Skill Level silnika.
   Ruchy bota są zawsze liczone z MultiPV = 1 (Top 3 działa wyłącznie w analizie na pełnej sile). */
function simParams(elo){
 const t=Math.max(0,Math.min(1,(elo-800)/1600));
 const depth=Math.max(1,Math.min(10,Math.round(1+t*9)));
 const skill=Math.round(t*15);
 return{depth,skill,mpv:1,weights:[1]};
}
function pickSimMove(r,weights){
 const L=(r&&r.lines)||[];
 if(!L.length)return r&&r.best||null;
 const tot=L.reduce((s,_,i)=>s+(weights[i]||0),0)||1;
 let x=Math.random(),idx=0;
 for(let i=0;i<L.length;i++){x-=(weights[i]||0)/tot;idx=i;if(x<=0)break}
 return (L[idx]&&L[idx].pv&&L[idx].pv[0])||r.best||null;
}
function updateEngineUI(){
 const st=$('#engStat');if(!st)return;
 if(MAIN&&!MAIN.dead){
  const cand=MAIN.cand||{};
  let base;
  if(cand.ver==='19')base='Stockfish 19 Lite WASM'+(cand.src==='local'?' (offline)':' (CDN)');
  else if(cand.ver==='16')base='Stockfish 16 WASM';
  else if(cand.ver==='10')base='Stockfish 10';
  else base=MAIN.name||'Stockfish';
  const fb=cand.ver==='19'?'':' — fallback: Stockfish 19 niedostępny';
  st.textContent='Silnik: '+base+fb+(engineHasNativeElo(MAIN)?' • natywne UCI_Elo':' • Elo symulowane (Skill Level)');
  st.style.color=cand.ver==='19'?'#a8c89a':'#d9b45c';
 }
 else if(MAIN_STARTING){
  st.textContent='Silnik: uruchamianie…';
  st.style.color='#d9b45c';
 }
 else{
  st.innerHTML='Silnik: niedostępny — brak plików vendor/stockfish-19-lite-single.* i brak internetu. ';
  const b=document.createElement('button');
  b.type='button';b.id='engRetryBtn';b.className='mini';b.textContent='Spróbuj ponownie';
  b.onclick=()=>{ensureMain()};
  st.append(b);
  st.style.color='#d9534f';
 }
 updateEloNote();
}
function updateEloNote(){
 const el=$('#eloNote');if(!el)return;
 const elo=+$('#elo').value;
 let t;
 if(MAIN&&engineHasNativeElo(MAIN)&&elo>=1320)t=`Poziom ${elo} Elo: natywne ograniczenie siły silnika (UCI_LimitStrength + UCI_Elo).`;
 else if(MAIN&&engineHasNativeElo(MAIN))t=`Poziom ${elo} Elo: poziom symulowany (ograniczona głębokość wyszukiwania + Skill Level), bo natywne UCI_Elo działa od 1320.`;
 else t=`Poziom ${elo} Elo: poziom symulowany (Skill Level + ograniczona głębokość).`;
 el.textContent=t+(S.engMpv===3?' Linie silnika: Top 3 (MultiPV 3) — wyłącznie w analizie na pełnej sile; ruchy bota zawsze 1 linia.':' Linie silnika: 1 linia (najlepsza).');
}

/* =====================================================================
   Zapis analiz w IndexedDB + eksport PGN z ocenami i komentarzami
   ===================================================================== */
const IDB=(()=>{
 const NAME='tp_chess_analyses',STORE='analyses',VER=1;
 let dbP=null;
 function open(){
  if(dbP)return dbP;
  dbP=new Promise((res,rej)=>{
   try{
    if(!window.indexedDB)return rej(new Error('IndexedDB niedostępne'));
    const rq=indexedDB.open(NAME,VER);
    rq.onupgradeneeded=()=>{const db=rq.result;if(!db.objectStoreNames.contains(STORE)){const st=db.createObjectStore(STORE,{keyPath:'id'});st.createIndex('savedAt','savedAt')}};
    rq.onsuccess=()=>res(rq.result);
    rq.onerror=()=>rej(rq.error||new Error('IndexedDB błąd'));
   }catch(e){rej(e)}
  });
  dbP.catch(()=>{dbP=null});
  return dbP;
 }
 function reqP(rq){return new Promise((res,rej)=>{rq.onsuccess=()=>res(rq.result);rq.onerror=()=>rej(rq.error||new Error('IndexedDB błąd'))})}
 async function get(id){const db=await open();return reqP(db.transaction(STORE,'readonly').objectStore(STORE).get(id))}
 async function put(rec){const db=await open();return reqP(db.transaction(STORE,'readwrite').objectStore(STORE).put(rec))}
 async function del(id){const db=await open();return reqP(db.transaction(STORE,'readwrite').objectStore(STORE).delete(id))}
 async function all(){const db=await open();return reqP(db.transaction(STORE,'readonly').objectStore(STORE).getAll())}
 async function keys(){const db=await open();return reqP(db.transaction(STORE,'readonly').objectStore(STORE).getAllKeys())}
 /* Klucze analiz kompletnych (bez częściowych) — do oznaczania listy partii */
 async function completeIds(){
  const db=await open();
  const st=db.transaction(STORE,'readonly').objectStore(STORE);
  const out=[];
  await new Promise((res,rej)=>{
   const rq=st.openCursor();
   rq.onsuccess=()=>{
    const c=rq.result;
    if(!c){res();return}
    const rec=c.value;
    if(rec&&rec.status!=='partial'&&rec.ver===ANALYSIS_VER)out.push(c.key);
    c.continue();
   };
   rq.onerror=()=>rej(rq.error||new Error('IndexedDB błąd'));
  });
  return out;
 }
 /* Ostatnie n rekordów po indeksie savedAt (malejąco). Filtr (opcjonalny) i preferencja user działają
    na buforze 3×n rekordów, a wynik jest obcinany do n. */
 async function recent(n,opts){
  const db=await open();
  const st=db.transaction(STORE,'readonly').objectStore(STORE);
  const idx=st.index('savedAt');
  const count=Math.max(0,n|0),limit=Math.max(1,count)*3,out=[];
  await new Promise((res,rej)=>{
   const rq=idx.openCursor(null,'prev');
   rq.onsuccess=()=>{
    const c=rq.result;
    if(!c||out.length>=limit){res();return}
    const rec=c.value;
    if(rec&&rec.source==='play'){c.continue();return}
    out.push(rec);c.continue();
   };
   rq.onerror=()=>rej(rq.error||new Error('IndexedDB błąd'));
  });
  const o=typeof opts==='function'?{filter:opts}:(opts||{});
  let list=out;
  if(typeof o.filter==='function')list=list.filter(o.filter);
  if(o.user){const mine=list.filter(r=>r&&r.user===o.user);if(mine.length)list=mine}
  return list.slice(0,count);
 }
 /* Najnowszy savedAt i liczba rekordów — lekki klucz unieważniania cache historii */
 async function meta(){
  const db=await open();
  const st=db.transaction(STORE,'readonly').objectStore(STORE);
  const countP=reqP(st.count());
  const latestP=new Promise((res,rej)=>{
   const rq=st.index('savedAt').openKeyCursor(null,'prev');
   rq.onsuccess=()=>{const c=rq.result;res(c?c.key:0)};
   rq.onerror=()=>rej(rq.error||new Error('IndexedDB błąd'));
  });
  const [count,latest]=await Promise.all([countP,latestP]);
  return{count,latest};
 }
 return{open,get,put,del,all,keys,completeIds,recent,meta};
})();
function hashStr(s){let h=2166136261>>>0;const t=String(s||'');for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)}
function gameAnalysisId(x){
 const pgn=String((x&&x.g&&x.g.pgn)||'').trim().replace(/\r/g,'');
 const col=(x&&(x.c||x.uc))==='b'?'b':'w';
 return 'g_'+hashStr(col+'|'+pgn);
}
/* Budowa rekordu analizy: nagłówki PGN, ruchy, oceny cp/mat, klasyfikacje (!, !!, ?, ??, ?!),
   ACPL i celność (S.summary) — zapisywane w lokalnej bazie IndexedDB */
const ANALYSIS_VER=3;
function anaValidCount(){return Array.from(S.ana||[]).filter(a=>a&&!a.error&&Number.isFinite(a.cp)).length}
/* Kompletna analiza: każda pozycja partii ma poprawną ocenę (puste sloty tablicy też ją psują) */
function anaComplete(){return !!(S.moves&&S.moves.length&&Array.isArray(S.ana)&&S.fens&&S.ana.length===S.fens.length&&S.ana.length>0&&Array.from(S.ana).every(a=>a&&!a.error&&Number.isFinite(a.cp)))}
/* Czy analiza powstała z MultiPV 1, a użytkownik oczekuje teraz Top 3 linii? */
function analysisNeedsTop3(){
 if(S.engMpv!==3||!Array.isArray(S.ana)||!S.ana.length||S.ana.length!==S.fens.length)return false;
 for(let i=0;i<S.ana.length;i++){
  const a=S.ana[i];if(!a||a.error||!Array.isArray(a.lines))continue;
  if(a.lines.length>=3)continue;
  try{
   const g=new Chess(S.fens[i]);
   if(g.game_over())continue;
   if(g.moves().length>=3)return true;
  }catch(e){}
 }
 return false;
}
function buildAnalysisRecord(status='complete'){
 const partial=status==='partial';
 const cg=S.curGame||{},sm=partial?null:(S.summary||null);
 const n=Array.isArray(S.fens)?S.fens.length:(S.ana||[]).length;
 const ana=Array.from({length:n},(_,i)=>{
  const a=S.ana&&S.ana[i];
  return a&&!a.error?{cp:a.cp,lines:(a.lines||[]).map(l=>({cp:l.cp,pv:(l.pv||[]).slice()}))}:null;
 });
 const done=ana.filter(Boolean).length;
 const cls=partial?[]:(S.cls||[]).map(c=>c?{c:c.c,loss:c.loss,best:c.best,u:c.u,missed:!!c.missed,stillClear:!!c.stillClear,brilliant:!!c.brilliant,only:!!c.only,book:!!c.book,gap:c.gap||0,pinBreak:c.pinBreak||null}:null);
 const rec={
  id:S.curGameId||hashStr(cg.pgn||''),savedAt:Date.now(),ver:ANALYSIS_VER,status,done,engine:(MAIN&&MAIN.name)||'stockfish',
  user:S.user||null,url:cg.url||null,
  headers:cg.headers?Object.assign({},cg.headers):{},
  pgn:cg.pgn||'',color:S.uc,
  depth:S.D,mpv:analysisMpv(),nMoves:S.moves.length,
  moves:S.moves.map(m=>({san:m.san,from:m.from,to:m.to,promotion:m.promotion||null,color:m.color,captured:m.captured||null,flags:m.flags||''})),
  fens:S.fens.slice(),
  ana,cls,summary:sm,opening:partial?null:(S.opening||null)
 };
 if(cg.source==='play'||/^play_/.test(String(S.curGameId||'')))rec.source='play';
 return rec;
}
async function saveAnalysisToIDB(partial=false){
 try{
  if(S.suspendedReview)return false;
  if(!S.curGameId||!S.moves.length)return false;
  if(partial){
   if(!anaValidCount())return false;
   await IDB.put(buildAnalysisRecord('partial'));
   return true;
  }
  if(!S.cls.length||S.cls.length!==S.moves.length)return false;
  if(!Array.isArray(S.ana)||S.ana.length!==S.fens.length||!Array.from(S.ana).every(a=>a&&!a.error))return false;
  await IDB.put(buildAnalysisRecord('complete'));
  return true;
 }catch(e){return false}
}
/* Wczytanie zapisanej analizy z IndexedDB — bez ponownego przeliczania Stockfishem */
async function tryRestoreAnalysis(id){
 if(!id)return false;
 try{
  const rec=await IDB.get(id);
  if(!rec||id!==S.curGameId||S.analyzing)return false;
  if(rec.ver!==ANALYSIS_VER)return false; /* starsza analiza (inna wersja silnika/klasyfikacji) — przelicz od nowa */
  if(rec.nMoves!==S.moves.length)return false;
  if(rec.status==='partial'){
   const k=Number.isFinite(rec.done)?rec.done:((rec.ana||[]).filter(a=>a&&!a.error).length||0);
   if(Array.isArray(rec.ana)&&rec.ana.length===S.fens.length){
    S.ana=rec.ana.slice();S.barCp=null;S.cls=[];
    if(isPhoneUI()&&MUI.screen==='analysis')draw();
   }
   $('#stat').textContent=`Zapisana częściowa analiza (${k} z ${S.fens.length}) — kliknij Analizuj, aby wznowić`;
   return false;
  }
  if(!Array.isArray(rec.ana)||rec.ana.length!==S.fens.length)return false;
  if(rec.ana.some(a=>a&&a.error))return false;
  if(!Array.isArray(rec.cls)||rec.cls.length!==S.moves.length)return false;
  S.ana=rec.ana;S.barCp=null;S.cls=rec.cls;
  if(rec.opening)S.opening=rec.opening;
  S.summary=rec.summary||null;
  /* Starsze analizy mogą mieć usuniętą kategorię „Jedyny” — przelicz klasyfikację bez niej */
  if(Array.isArray(S.cls)&&S.cls.some(c=>c&&c.c==='only')){S.cls=[];S.summary=null;}
  if(S.summary&&!S.summary.phases){try{S.summary.phases=computePhaseStats(S.moves,S.fens,S.ana,S.cls)}catch(e){}}
  if(S.opening)setOpeningBanner(S.opening);
  const when=rec.savedAt?new Date(rec.savedAt).toLocaleString('pl-PL'):'';
  if(S.summary){
   renderSummaryDom(when?`Analiza wczytana z pamięci (IndexedDB, ${when}) — bez przeliczania.`:'Analiza wczytana z pamięci (IndexedDB) — bez przeliczania.');
  }else{
   classify();
  }
  $('#reanaBtn').hidden=false;
  $('#exportPgnBtn').hidden=false;
  $('#prog').style.width='100%';
  draw();
  /* Wczytana analiza bez Top 3 linii, choć opcja jest włączona — dolicz linie automatycznie */
  if(analysisNeedsTop3()){
   notify('Przeliczam analizę ponownie, aby wygenerować Top 3 linie silnika…','stat');
   setTimeout(()=>{try{if(!S.analyzing&&S.curGameId===id&&S.moves.length)runGameAnalysis()}catch(e){}},80);
  }
  return true;
 }catch(e){return false}
}
/* Oznaczenie w liście partii tych, które mają zapisaną analizę w IndexedDB */
function markAnalyzedInList(){
 const box=$('#list');if(!box)return;
 IDB.completeIds().then(keys=>{
  const ids=new Set(keys||[]);
  box.querySelectorAll('.g').forEach(b=>{
   const gid=b.dataset.gid;
   if(gid&&ids.has(gid)){
    b.classList.add('analyzed');
    b.title='Analiza zapisana w pamięci — kliknij, aby wczytać bez przeliczania';
    if(!b.querySelector('.g-saved')){
     const sp=document.createElement('span');sp.className='g-saved';sp.textContent='✓ analiza';
     (b.children[1]||b).append(sp);
    }
   }
  });
 }).catch(()=>{});
}
/* Eksport partii do PGN: nagłówki, glify (!, !!, ?, ??, ?!), [%eval ...] i opis błędu/lepszego ruchu */
const PGN_GLYPH={brilliant:'!!',only:'!',inaccuracy:'?!',mistake:'?',blunder:'??'};
function pgnEvalStr(cp){
 if(cp==null||!isFinite(cp))return null;
 if(Math.abs(cp)>=9000){const n=Math.max(1,Math.round((10000-Math.abs(cp))/10));return cp>0?`#${n}`:`#-${n}`}
 return (cp/100).toFixed(2);
}
function buildAnnotatedPgn(){
 const cg=S.curGame||{},hd=Object.assign({},cg.headers||{});
 if(!hd.Event)hd.Event='Partia Chess.com';
 if(!hd.Site)hd.Site='Chess.com';
 if(!hd.Date)hd.Date='????.??.??';
 if(!hd.Round)hd.Round='-';
 if(!hd.White)hd.White='?';
 if(!hd.Black)hd.Black='?';
 let res=hd.Result;
 if(!res||!/^(1-0|0-1|1\/2-1\/2|\*)$/.test(res)){
  res='*';
  try{const g=new Chess(S.fens[S.fens.length-1]);res=g.in_checkmate()?(g.turn()==='w'?'0-1':'1-0'):(g.in_draw()||g.in_stalemate()||g.in_threefold_repetition()?'1/2-1/2':'*')}catch(e){}
 }
 hd.Result=res;
 const escH=v=>String(v==null?'':v).replace(/\\/g,'\\\\').replace(/"/g,'\\"');
 const order=['Event','Site','Date','Round','White','Black','Result'],emitted=new Set();
 let out='';
 order.forEach(k=>{out+=`[${k} "${escH(hd[k])}"]\n`;emitted.add(k)});
 Object.keys(hd).forEach(k=>{if(emitted.has(k))return;if(hd[k]==null||hd[k]==='')return;out+=`[${k} "${escH(hd[k])}"]\n`});
 out+='\n';
 const lines=[];let line='';
 const pushTok=t=>{
  if(!t)return;
  if(line&&line.length+t.length+1>80){lines.push(line);line=t}
  else line=line?line+' '+t:t;
 };
 for(let i=0;i<S.moves.length;i++){
  const m=S.moves[i],c=S.cls[i];
  if(i%2===0)pushTok((Math.floor(i/2)+1)+'.');
  const glyph=c&&PGN_GLYPH[c.c]?PGN_GLYPH[c.c]:'';
  pushTok(m.san+glyph);
  const parts=[];
  const nextA=S.ana[i+1],ev=nextA?pgnEvalStr(nextA.cp):null;
  if(ev!=null)parts.push(`[%eval ${ev}]`);
  if(c){
   const u=m.from+m.to+(m.promotion||'');
   if(c.c==='blunder'||c.c==='mistake'||c.c==='inaccuracy'){
    let d=`${CL[c.c][1]}: strata ok. ${(c.loss||0).toFixed(1)}% szans`;
    if(c.missed)d+=c.stillClear?' (przeoczenie mata, przewaga nadal wyraźna)':' (przeoczenie mata)';
    if(c.best&&c.best!==u){
     const a=S.ana[i],pv=a&&a.lines&&a.lines[0]?a.lines[0].pv:[];
     let bs='';try{bs=plSan(san(S.fens[i],c.best))}catch(e){bs=c.best}
     d+=`; lepszy ruch: ${bs}`;
     const pvs=pv.length?pvSan(S.fens[i],pv,4):[];
     if(pvs.length)d+=` (${lineText(pvs,S.fens[i],4)})`;
    }
    if(c.pinBreak)d+='; wiązanie pozorne — odejście jest wygrywające';
    parts.push(d);
   }else if(c.c==='brilliant')parts.push('Genialny ruch — poświęcenie figury z utrzymaniem lub zdobyciem przewagi');
   else if(c.c==='only')parts.push('Jedyny dobry ruch — drugi wybór silnika traci wyraźnie na ocenie');
   else if(c.c==='book')parts.push('Ruch książkowy');
  }
  if(parts.length)pushTok('{'+parts.join(' ')+'}');
 }
 pushTok(res);
 if(line)lines.push(line);
 out+=lines.join('\n')+'\n';
 return out;
}
function downloadAnnotatedPgn(){
 try{
  if(!S.moves.length)return;
  const pgn=buildAnnotatedPgn();
  const hd=(S.curGame&&S.curGame.headers)||{};
  let fn=`${hd.White||'partia'}_${hd.Black||''}_${String(hd.Date||'').replace(/[^0-9]/g,'')||'pgn'}`;
  fn=fn.replace(/[^a-zA-Z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ_.-]+/g,'_').replace(/_+/g,'_').replace(/^_+|_+$/g,'')||'partia';
  const blob=new Blob([pgn],{type:'application/x-chess-pgn;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=fn+'.pgn';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
 }catch(e){}
}

/* =====================================================================
   Chess.com — pobieranie partii
   ===================================================================== */
const DRAWS=['agreed','repetition','stalemate','insufficient','50move','timevsinsufficient'];
function mapChessGame(g,u){
 const w=g.white.username.toLowerCase()==u,me=w?g.white:g.black,op=w?g.black:g.white;
 const accRaw=g.accuracies,accV=v=>{if(v==null||v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null};
 const accuracies=accRaw?{white:accV(accRaw.white),black:accV(accRaw.black)}:null;
 return{g,w,c:w?'w':'b',t:g.time_class,res:me.result=='win'?'W':DRAWS.includes(me.result)?'D':'L',opp:op.username,elo:op.rating,my:me.rating,d:new Date(g.end_time*1000).toLocaleDateString('pl-PL'),accuracies};
}
/* Paginacja archiwum Chess.com: S.archives = miesiące od najnowszego, S.archNext = indeks kolejnego do pobrania.
   Jedna porcja = do 3 miesięcy lub do 60 partii. */
async function fetchChessArchivesBatch(strict){
 const u=S.user;if(!u)return 0;
 let loaded=0,months=0;
 while(S.archNext<S.archives.length&&months<3&&loaded<60){
  const url=S.archives[S.archNext++];let j=null;
  try{j=await(await fetch(url)).json()}
  catch(e){S.archNext--;if(strict)throw e;break}
  months++;
  const list=((j&&j.games)||[]).filter(g=>g.pgn&&g.rules=='chess').reverse();
  const seen=new Set(S.games.map(x=>x.g&&x.g.url).filter(Boolean));
  list.forEach(g=>{if(g.url&&seen.has(g.url))return;if(g.url)seen.add(g.url);loaded++;S.games.push(mapChessGame(g,u))});
 }
 return loaded;
}
$('#fetchBtn').onclick=async()=>{
 const u=$('#user').value.trim().replace(/^@/,'').toLowerCase();if(!u)return;
 const b=$('#fetchBtn');b.disabled=true;$('#list').innerHTML='<p class="mu">Pobieram…</p>';$('#loadOlderBtn').hidden=true;
 try{
  const a=await(await fetch(`https://api.chess.com/pub/player/${u}/games/archives`)).json();
  if(!a.archives)throw new Error('Nie znaleziono gracza „'+u+'”.');
  rememberUser(u);
  S.user=u;S.games=[];S.archives=(a.archives||[]).slice().reverse();S.archNext=0;
  await fetchChessArchivesBatch(true);
  saveGamesCache();
  listGames();
 }catch(e){
  const cached=e instanceof TypeError?loadGamesCache(u):null;
  if(cached&&cached.games.length){
   S.user=u;S.games=cached.games;S.archives=[];S.archNext=0;
   listGames();
   $('#list').insertAdjacentHTML('afterbegin',`<p class="mu small">Brak połączenia z api.chess.com — pokazuję partie zapisane ${esc(new Date(cached.savedAt).toLocaleString('pl-PL'))}.</p>`);
  }else{
   S.games=[];S.archives=[];S.archNext=0;
   const off=navigator.onLine===false;
   $('#list').innerHTML=`<p class="L">${e instanceof TypeError?(off?'Brak internetu. Zapisane wcześniej analizy wczytasz bez sieci, a partię możesz też wkleić jako PGN poniżej.':'Nie udało się połączyć z api.chess.com. Spróbuj ponownie za chwilę albo wklej PGN poniżej.'):esc(e.message)}</p>`;
   updateLoadOlderBtn();
  }
 }
 b.disabled=false;
};
/* Doładowanie kolejnych, starszych miesięcy z archiwum Chess.com */
$('#loadOlderBtn').onclick=async()=>{
 const btn=$('#loadOlderBtn');if(!S.user||!S.archives.length)return;
 btn.disabled=true;btn.textContent='Pobieram starsze partie…';
 try{await fetchChessArchivesBatch(false)}catch(e){}
 btn.disabled=false;saveGamesCache();listGames();
};
function updateLoadOlderBtn(){
 const btn=$('#loadOlderBtn');if(!btn)return;
 const left=S.archives&&S.archNext<S.archives.length?S.archives.length-S.archNext:0;
 btn.hidden=!left;
 btn.textContent=left?`Załaduj starsze partie (pozostało ${left} ${left===1?'miesiąc':'miesięcy'} w archiwum)`:'Załaduj starsze partie';
}
/* Pamięć podręczna ostatnio pobranych partii — lista dostępna także bez internetu */
const GAMES_CACHE_KEY='tp_games_cache';
function saveGamesCache(){
if(!S.user||!S.games.length)return;
LS.set(GAMES_CACHE_KEY,{user:S.user,savedAt:Date.now(),games:S.games.slice(0,100)});
}
function loadGamesCache(u){
const c=LS.get(GAMES_CACHE_KEY,null);
return c&&c.user===u&&Array.isArray(c.games)?c:null;
}
$('#user').addEventListener('keydown',e=>{if(e.key=='Enter')$('#fetchBtn').click()});
['fT','fC','fR'].forEach(i=>$('#'+i).onchange=listGames);
function gameRowOpen(x){
 if(isPhoneUI()){loadGame(x,{stayTab:true});mCloseScreen();}
 else loadGame(x);
}
function gameRowAnalyze(x){
 /* Przycisk „Analizuj” na liście: świeża analiza domyślnymi ustawieniami i okno z oceną ruchów */
 loadGame(x,{stayTab:true,noRestore:true});
 if(isPhoneUI()){tabCore('analysis');mOpenScreen('analysis');}else tab('analysis');
 runGameAnalysis();
}
function listGames(){
 const t=$('#fT').value,c=$('#fC').value,r=$('#fR').value;
 const L=S.games.filter(x=>(!t||x.t==t)&&(!c||x.c==c)&&(!r||x.res==r));
 const box=$('#list');
 box.innerHTML=L.length?'':'<p class="mu">Brak partii dla tych filtrów.</p>';
 L.forEach(x=>{
  const b=document.createElement('div');b.className='g';b.dataset.gid=gameAnalysisId(x);b.tabIndex=0;
  b.innerHTML=`<span class="bd ${x.res}">${{W:'Wygrana',D:'Remis',L:'Porażka'}[x.res]}</span><span class="g-info">${esc(x.opp)} (${esc(x.elo)})<br><small>${x.d} · ${x.t} · ${x.c=='w'?'białe':'czarne'}</small></span><small class="g-my">${esc(x.my)}</small><button type="button" class="g-ana" title="Analizuj partię (domyślne ustawienia)">📊 Analizuj</button>`;
  b.onclick=e=>{if(e.target.closest('.g-ana'))return;gameRowOpen(x)};
  b.onkeydown=e=>{if(e.key==='Enter'){if(e.target.closest('.g-ana'))return;gameRowOpen(x)}};
  b.querySelector('.g-ana').onclick=e=>{e.stopPropagation();gameRowAnalyze(x)};
  box.append(b);
 });
 updateLoadOlderBtn();
 markAnalyzedInList();
}
(function restoreCachedGames(){
const u=($('#user').value||'').trim().toLowerCase(),c=u?loadGamesCache(u):null;
if(!c||!c.games.length)return;
S.user=u;S.games=c.games;S.archives=[];S.archNext=0;
listGames();
$('#list').insertAdjacentHTML('afterbegin',`<p class="mu small">Zapisane partie z ${esc(new Date(c.savedAt).toLocaleString('pl-PL'))} — kliknij „Pobierz partie”, aby odświeżyć.</p>`);
})();
/* Import PGN: poprawnie rozpoznaje kolor gracza i dobiera przeciwnika oraz ranking */
$('#pgnBtn').onclick=()=>{
 const t=$('#pgn').value.trim();if(!t)return;
 const h=new Chess();if(!h.load_pgn(t)){notify('Niepoprawny PGN.','msg');return}
 const d=h.header(),u=$('#user').value.trim().replace(/^@/,'').toLowerCase();
 const wName=(d.White||'').trim(),bName=(d.Black||'').trim();
 const c=(u&&bName.toLowerCase()===u)?'b':'w';
 const opp=c==='b'?(wName||'?'):(bName||'?');
 const elo=c==='b'?(d.WhiteElo||'–'):(d.BlackElo||'–');
 const my=c==='b'?(d.BlackElo||'–'):(d.WhiteElo||'–');
 const resRaw=(d.Result||'').trim(),myWin=c==='b'?'0-1':'1-0',oppWin=c==='b'?'1-0':'0-1';
 const res=resRaw===myWin?'W':resRaw===oppWin?'L':resRaw==='1/2-1/2'?'D':'';
 if(u)S.user=u;
 loadGame({g:{pgn:t},c,opp,elo,my,res,d:(d.Date||'').replace(/\./g,'-'),t:(d.Event||'').trim()||'PGN'});
};
function loadGame(x,opts){
 const c=new Chess();if(!c.load_pgn(x.g.pgn)){notify('Nie udało się wczytać PGN tej partii.','msg');return}
 const hd=c.header(),mv=c.history({verbose:true});
 /* PGN z nagłówkiem FEN (SetUp=1) odtwarzamy od pozycji z nagłówka, a nie od startu partii */
 const useFen=!!(hd.FEN&&String(hd.SetUp||'').trim()==='1');
 let r=null;
 try{
  if(useFen){
   r=new Chess(hd.FEN);
   if(typeof r.validate_fen==='function'){const vf=r.validate_fen(hd.FEN);if(!vf||vf.valid===false)throw new Error('FEN')}
  }else r=new Chess();
 }catch(e){notify('Niepoprawny nagłówek FEN w partii — nie można jej wczytać.','msg');return}
 const fens=[r.fen()];
 let badMove=null;
 for(const m of mv){
  let res=null;try{res=r.move({from:m.from,to:m.to,promotion:m.promotion})}catch(e){res=null}
  if(!res){badMove=m;break}
  fens.push(r.fen());
 }
 if(badMove){notify('Nie udało się odtworzyć partii z nagłówka FEN — PGN jest niezgodny z pozycją startową.','msg');return}
 S.fens=fens;S.moves=mv;
 const numAcc=v=>{if(v==null||v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null};
 const numElo=v=>{const n=parseInt(v,10);return Number.isFinite(n)&&n>0?n:null};
 const accSrc=x.accuracies||(x.g&&x.g.accuracies)||null;
 const officialAcc=accSrc?{w:numAcc(accSrc.white),b:numAcc(accSrc.black)}:{w:null,b:null};
 const pgnRating={w:numElo(hd.WhiteElo),b:numElo(hd.BlackElo)};
 clearMarks();cancelPlay();engineStopAll('analysis');closePromo();clearEngineCaches();
 S.analyzing=false;S.summary=null;S.anaCancelled=false;
 if(AE.length)schedulePoolRelease();
 S.curGameId=gameAnalysisId(x);
 S.curGame={pgn:x.g.pgn,headers:hd,url:(x.g&&x.g.url)||null,color:x.c||'w'};
 Object.assign(S,{uc:x.c,flip:x.c=='b',ana:[],barCp:null,cls:[],ply:0,mode:'view',sel:null,prev:null,retry:null,open:null,quick:{},aid:S.aid+1,opening:null,officialAcc,pgnRating});
 updatePhoneTitle();
 $('#anaBtn').disabled=false;$('#anaBtn').textContent='Analizuj partię';$('#reanaBtn').hidden=true;$('#exportPgnBtn').hidden=!mv.length;$('#tbtn').hidden=true;$('#retryBox').hidden=true;$('#sumCard').hidden=true;$('#summary').innerHTML='';
 setOpeningBanner(null);
 $('#stat').textContent=`Wczytano: ${x.opp||'?'} (${x.elo||'–'}), ${mv.length} półruchów. Kliknij „Analizuj partię”.`;$('#prog').style.width='0';
 if(x.uc&&['w','b'].includes(x.uc))S.uc=x.uc;
 /* Zapamiętaj ostatnio otwartą partię — po odświeżeniu strony wczyta się razem z analizą z IndexedDB */
 try{const savedColor=(S.uc==='b'?'b':'w');LS.set('tp_last_game',{g:{pgn:x.g.pgn,url:(x.g&&x.g.url)||''},c:savedColor,opp:x.opp||'',elo:x.elo||'',my:x.my||'',res:x.res||'',d:x.d||'',t:x.t||'',accuracies:x.accuracies||null,user:S.user||''})}catch(e){}
 /* Domyślnie po wczytaniu partii przechodzimy do Analizy; przy przywracaniu po odświeżeniu zostajemy w zakładce Partie */
 if(opts&&opts.stayTab){tabCore('games');draw()}else{tab('analysis');draw()}
 /* Gotowa analiza w IndexedDB? Wczytaj ją bez ponownego przeliczania Stockfishem (chyba że wymuszamy świeżą analizę) */
 if(!(opts&&opts.noRestore))tryRestoreAnalysis(S.curGameId);
}

/* =====================================================================
   Analiza partii: pula silników (MultiPV 1–3 wg ustawienia — tylko na pełnej sile),
   książka Lichess, klasyfikacja, podsumowanie
   ===================================================================== */
async function cancelAnalysis(){
 if(!S.analyzing)return;
 S.aid++;
 engineStopAll('analysis');
 S.analyzing=false;S.anaCancelled=true;
 const n=S.fens.length,k=anaValidCount();
 if(k)await saveAnalysisToIDB(true);
 $('#anaBtn').disabled=false;$('#anaBtn').textContent='Analizuj partię';
 draw();
 $('#stat').textContent=`Przerwano: ${k} z ${n} pozycji zapisano`;
 schedulePoolRelease();
}
async function runGameAnalysis(){
 if(S.moves.length<1)return;
 if(poolIdleTimer){clearTimeout(poolIdleTimer);poolIdleTimer=null}
 const id=++S.aid,n=S.fens.length;S.D=+$('#depth').value;S.ana=new Array(n);S.cls=[];S.quick={};S.opening=null;S.summary=null;S.analyzing=true;S.anaCancelled=false;
 engineStopAll('analysis');
 $('#anaBtn').disabled=false;$('#anaBtn').textContent='Anuluj analizę';$('#reanaBtn').hidden=true;$('#sumCard').hidden=true;$('#summary').innerHTML='';$('#prog').style.width='0';$('#stat').textContent='Uruchamiam silniki…';
 {const mp=$('#mRvProg'),mt=$('#mRvLoadTxt'),ml=$('#mRvLoad');if(mp)mp.style.width='0';if(mt)mt.textContent='Uruchamiam silnik…';if(ml)ml.hidden=false}if(isPhoneUI()&&MUI.screen==='analysis')draw();
 let saved=null;
 try{if(S.curGameId)saved=await IDB.get(S.curGameId)}catch(e){}
 if(id!=S.aid)return;
 let resumed=0;
 if(saved&&saved.status==='partial'&&saved.ver===ANALYSIS_VER&&saved.nMoves===S.moves.length&&(saved.mpv||1)===analysisMpv()&&Array.isArray(saved.ana)&&saved.ana.length===n){
  saved.ana.forEach((a,i)=>{
   if(a&&!a.error&&Number.isFinite(a.cp)){
    S.ana[i]={cp:a.cp,lines:Array.isArray(a.lines)?a.lines.map(l=>({cp:l.cp,pv:(l.pv||[]).slice()})):[]};
    resumed++;
   }
  });
 }
 const have=Array.from({length:n},(_,i)=>!!S.ana[i]);
 if(resumed){
  const pct=resumed/n*100;
  $('#prog').style.width=pct+'%';
  {const mp=$('#mRvProg'),mt=$('#mRvLoadTxt');if(mp)mp.style.width=pct+'%';if(mt)mt.textContent=`Analizuję pozycję ${resumed}/${n}…`}
  $('#stat').textContent=`Wznawiam analizę od ${resumed}/${n} pozycji…`;
  if(isPhoneUI()&&MUI.screen==='analysis')draw();
 }
 setOpeningBanner(null);
 /* Równolegle z silnikiem: sprawdzanie książki otwarć w Lichess Explorer dla pierwszych 20 półruchów */
 const bookP=prefetchBook();
 const engines=await ensurePool(AN);if(id!=S.aid)return;
 if(!engines.length){S.analyzing=false;$('#anaBtn').disabled=false;$('#anaBtn').textContent='Analizuj partię';notify('<span class="L">Nie udało się uruchomić silnika — sprawdź połączenie z internetem.</span>','stat');schedulePoolRelease();return}
 /* Każdy silnik użyty do analizy ma pełną siłę (bez ograniczeń Elo/Skill z gry z botem) */
 for(const e of engines){try{for(const [n,v] of Object.entries(OFF))if(!e.opts||e.opts.has(n))e.w.postMessage(`setoption name ${n} value ${v}`);e.w.postMessage('setoption name MultiPV value '+analysisMpv());}catch(x){}}
 let next=0,done=resumed;
 const takeNext=()=>{while(next<n&&have[next])next++;return next<n?next++:-1};
 await Promise.all(engines.map(async e=>{
  while(id==S.aid){
   const i=takeNext();if(i<0)break;
   const g=new Chess(S.fens[i]);let res;
   if(g.in_checkmate())res={cp:g.turn()=='w'?-10000:10000,lines:[]};
   else if(g.game_over())res={cp:0,lines:[]};
   else{
    /* MultiPV 1 lub 3 (tylko w analizie na pełnej sile); po przerwaniu (stop) ponawiamy ocenę bez limitu, dopóki trwa ta analiza */
    let r=null;
    for(;;){
     r=await run(S.fens[i],{depth:S.D,mpv:analysisMpv(),opts:OFF,lowPriority:true},e);if(id!=S.aid)return;
     if(!r||r.error!=='cancelled')break;
     await new Promise(res=>setTimeout(res,50));
     if(id!=S.aid)return;
    }
    if(!r||r.error)res={error:true,cp:null,lines:[]};
    else res={cp:r.lines&&r.lines.length?r.lines[0].cp:0,lines:r.lines||[]};
   }
   S.ana[i]=res;done++;$('#prog').style.width=done/n*100+'%';
   {const mp=$('#mRvProg'),mt=$('#mRvLoadTxt'),ml=$('#mRvLoad');if(ml)ml.hidden=false;if(mp)mp.style.width=(done/n*100)+'%';if(mt)mt.textContent=`Analizuję pozycję ${done}/${n}…`}
   $('#stat').textContent=`Analizuję pozycję ${done}/${n} (silników: ${engines.length})…`;
   if(done%10===0){await saveAnalysisToIDB(true);if(id!=S.aid)return}
   if(i==S.ply&&S.mode=='view')draw();
  }
 }));
 if(id!=S.aid)return;
 /* Książka otwarcia nie blokuje klasyfikacji dłużej niż 3 s — reszta dojdzie w tle */
 await Promise.race([bookP.catch(()=>0),new Promise(r=>setTimeout(r,3000))]);if(id!=S.aid)return;
 classify();S.analyzing=false;$('#anaBtn').disabled=false;$('#anaBtn').textContent='Analizuj partię';$('#reanaBtn').hidden=false;$('#exportPgnBtn').hidden=false;
 const badCount=Array.from(S.ana).filter(a=>a&&a.error).length;
 draw();
 if(badCount)notify(`${badCount} pozycji bez oceny — kliknij Przelicz`,'stat');
 await saveAnalysisToIDB();
 schedulePoolRelease();
}
$('#anaBtn').onclick=()=>{if(S.analyzing)cancelAnalysis();else runGameAnalysis()};
$('#reanaBtn').onclick=async()=>{if(S.curGameId){try{await IDB.del(S.curGameId)}catch(e){}}runGameAnalysis()};
$('#exportPgnBtn').onclick=downloadAnnotatedPgn;
/* Pełne SEE (Static Exchange Evaluation) na polu sq: wartość najtańszej wymiany z perspektywy strony na ruchu.
   Symuluje kolejne najmniejsze bicie obu stron (także wieloetapowe wymiany i promocje). */
function seeCapture(fen,sq,depth){
 if(depth>16)return 0;
 let g;try{g=new Chess(fen)}catch(e){return 0}
 const caps=g.moves({verbose:true}).filter(m=>m.to===sq&&m.captured).sort((a,b)=>(VAL[a.piece]||0)-(VAL[b.piece]||0));
 if(!caps.length)return 0;
 const m0=caps[0],gain=VAL[m0.captured]||0;
 let fen2;
 try{
  const g2=new Chess(fen);g2.move({from:m0.from,to:m0.to,promotion:m0.promotion});fen2=g2.fen();
 }catch(e){return gain}
 return Math.max(0,gain-seeCapture(fen2,sq,depth+1));
}
/* Wykrywanie poświęcenia figury po ruchu: pełne SEE na polu docelowym oraz na pozostałych figurach (od skoczka wzwyż) */
function isSacrifice(fen,m){
 const g=new Chess(fen);let mv=null;try{mv=g.move({from:m.from,to:m.to,promotion:m.promotion})}catch(e){}
 if(!mv)return false;
 const to=mv.to,cap0=mv.captured?VAL[mv.captured]:0,B=bmap(g);
 const mp=B[to];if(!mp)return false;
 const caps=g.moves({verbose:true}).filter(x=>x.captured);
 if(!caps.length)return false; /* m.in. mat/pat — przeciwnik nie może nic zabrać, więc nie ma poświęcenia */
 /* Pole docelowe: przeciwnik wygrywa więcej, niż zabrał nasz ruch — figura została poświęcona */
 if(seeCapture(g.fen(),to,0)>cap0)return true;
 /* Inne własne figury (nie pionki) pozostawione pod biciem bez równoważącej wymiany */
 const A=bmap(new Chess(fen));
 const preInfo=target=>{let att=false,def=false;for(const s of Object.keys(A)){if(!reach(A,s).includes(target))continue;if(A[s].color===mv.color){if(s!==target)def=true}else att=true}return{att,def}};
 for(const s of Object.keys(B)){
  const p=B[s];if(s===to||p.color!==mv.color||VAL[p.type]<3)continue;
  if(!caps.some(x=>x.to===s))continue;
  const pre=preInfo(s);
  if(pre.att&&!pre.def)continue; /* figura wisiała już przed ruchem — to nie jest poświęcenie stworzone tym ruchem */
  if(seeCapture(g.fen(),s,0)>0)return true;
 }
 return false;
}
/* Baner debiutu na górze prawej kolumny — wspólny dla analizy partii i treningu otwarć */
function setOpeningBanner(opening,label='Debiut:'){
 const el=$('#openingName');if(!el)return;
 if(opening&&opening.name){
  el.hidden=false;
  el.innerHTML=`<span class="mu">${esc(label)}</span>${opening.eco?`<span class="op-eco">${esc(opening.eco)}</span>`:''}<b>${esc(opening.name)}</b>`;
 }else{el.hidden=true;el.innerHTML=''}
}
/* Szacowane Elo gry: baza z ACPL (3100·exp(-0.0095·ACPL)) + korekta dokładności i ewentualnego rankingu PGN */
const ELO_METHOD_TITLE='Ocena orientacyjna na podstawie ACPL (3100·exp(-0,0095·ACPL)), dokładności (400 + 22·dokładność%) i rankingu PGN (waga 25%).';
function estimateElo(acpl,accuracy,ratedElo){
 const acplElo=3100*Math.exp(-0.0095*acpl);
 const accElo=400+Math.max(0,Math.min(100,accuracy))*22;
 let est=acplElo*0.72+accElo*0.28;
 if(ratedElo&&Number.isFinite(ratedElo))est=est*0.75+ratedElo*0.25;
 return Math.round(Math.max(400,Math.min(2900,est)));
}
/* =====================================================================
   Fazy partii (Otwarcie / Gra środkowa / Końcówka) — statystyki w podsumowaniu
   ===================================================================== */
function nonPawnMaterial(fen){
 const board=String(fen||'').split(' ')[0]||'';
 let w=0,b=0;
 for(const ch of board){
  const up=ch.toUpperCase();
  const v=up==='Q'?9:up==='R'?5:(up==='B'||up==='N')?3:0;
  if(!v)continue;
  if(ch===up)w+=v;else b+=v;
 }
 return{w,b};
}
/* Granice faz partii:
   - otwarcie: do wyjścia z teorii (pierwszy ruch poza książką / słownikiem ECO, z uwzględnieniem
     ruchu wyprowadzającego z teorii) lub ok. 12–15. ruchu (24–30 półruchów), gdy brak danych teorii,
   - końcówka: od pozycji, w której materiał figur bez pionów po obu stronach spadnie do ≤13 pkt,
   - gra środkowa: pomiędzy otwarciem a końcówką. */
function computeGamePhases(moves,fens,clsArr){
 moves=moves||[];fens=fens||[];const cls=clsArr||[];
 const n=moves.length;
 if(!n)return{openingEndPly:0,endgamePly:0,list:[]};
 let theoryEnd=0,knownAny=false;
 const lim=Math.min(30,n);
 for(let i=0;i<lim;i++){
  let known=!!(cls[i]&&cls[i].book);
  if(!known){
   const m=moves[i],u=m.from+m.to+(m.promotion||'');
   const bd=BOOK[fens[i]];
   if(bd&&((bd.ucis&&bd.ucis.has(u))||(bd.sans&&bd.sans.has(m.san))))known=true;
  }
  if(!known){const off=ecoOfflineLookup(moves,i+1);if(off&&off.ply===i+1)known=true}
  if(known){theoryEnd=i+1;knownAny=true}else break;
 }
 let openingEndPly=knownAny?Math.min(30,theoryEnd+1):24; /* domyślnie ok. 12. ruch */
 openingEndPly=Math.min(openingEndPly,n);
 let endgamePly=n;
 for(let i=0;i<n;i++){
  const mat=nonPawnMaterial(fens[i]);
  if(mat.w<=13&&mat.b<=13){endgamePly=i;break}
 }
 const list=moves.map((_,i)=>i<openingEndPly?'opening':(i>=endgamePly?'endgame':'middlegame'));
 return{openingEndPly,endgamePly,list};
}
/* Statystyki celności (%) i ACPL osobno dla faz partii oraz kolorów */
function computePhaseStats(moves,fens,ana,clsArr){
 moves=moves||[];fens=fens||[];ana=ana||[];const cls=clsArr||[];
 const phases=computeGamePhases(moves,fens,cls);
 const empty=()=>({acc:[],acpl:[]});
 const stats={opening:{w:empty(),b:empty()},middlegame:{w:empty(),b:empty()},endgame:{w:empty(),b:empty()}};
 for(let i=0;i<moves.length;i++){
  const m=moves[i],c=cls[i],a=ana[i],b=ana[i+1];
  if(!m||!c)continue;
  const ph=phases.list[i]||'middlegame',side=m.color;
  const loss=Number.isFinite(c.loss)?c.loss:0;
  const classPen=c.c==='inaccuracy'?0.5:c.c==='mistake'?0.3:c.c==='blunder'?0.12:1;
  stats[ph][side].acc.push(Math.max(0,Math.min(100,100*Math.exp(-0.06*loss)*classPen)));
  if(a&&b){
   const ev=side=='w'?clampCp(a.cp):-clampCp(a.cp),ev2=side=='w'?clampCp(b.cp):-clampCp(b.cp);
   stats[ph][side].acpl.push(Math.max(0,ev-ev2));
  }else stats[ph][side].acpl.push(0);
 }
 const fin=o=>({acc:o.acc.length?o.acc.reduce((x,y)=>x+y,0)/o.acc.length:null,acpl:o.acpl.length?o.acpl.reduce((x,y)=>x+y,0)/o.acpl.length:null,moves:o.acc.length});
 const out={openingEndPly:phases.openingEndPly,endgamePly:phases.endgamePly};
 for(const ph of ['opening','middlegame','endgame'])out[ph]={w:fin(stats[ph].w),b:fin(stats[ph].b)};
 return out;
}
/* Wspólne progi klasyfikacji straty szans (procent): <2 bardzo dobry, <5 okej, <10 niedokładność, <20 błąd, reszta podstawka */
function classifyLoss(lossPct){
 const l=Math.max(0,Number(lossPct)||0);
 if(l<2)return 'excellent';
 if(l<5)return 'good';
 if(l<10)return 'inaccuracy';
 if(l<20)return 'mistake';
 return 'blunder';
}
function classify(){
 if(S.ana.some(a=>a&&a.error)){S.cls=[];S.summary=null;return}
 const acc={w:[],b:[]},cnt={w:{},b:{}},acpl={w:[],b:[]};
 /* Książka otwarcia: pierwsze 20 półruchów, dopóki strata oceny jest mniejsza niż 3% */
 let bookAlive=true;
 S.cls=S.moves.map((m,i)=>{
  const a=S.ana[i]||{cp:0,lines:[]},b=S.ana[i+1]||{cp:0,lines:[]};
  const side=m.color,before=mw(a.cp,side),after=mw(b.cp,side),loss=Math.max(0,before-after);
  const cpBefore=side=='w'?clampCp(a.cp):-clampCp(a.cp),cpAfter=side=='w'?clampCp(b.cp):-clampCp(b.cp);
  acpl[side].push(Math.max(0,cpBefore-cpAfter));
  const u=m.from+m.to+(m.promotion||''),best=a.lines[0]&&a.lines[0].pv[0];
  const isBest=!!(best&&u===best);
  const mateBefore=side=='w'?a.cp>=9000:a.cp<=-9000;
  const mateAfter=side=='w'?b.cp>=9000:b.cp<=-9000;
  const missed=!!(mateBefore&&!mateAfter);
  /* Po pominiętym macie: czy gracz nadal ma wyraźną przewagę na pasku (>= +2.00 dla białych / <= -2.00 dla czarnych)? */
  const stillClear=side=='w'?b.cp>=200:b.cp<=-200;
  if(i>=20||loss>=3)bookAlive=false;
  const bd=BOOK[S.fens[i]];
  let inBook=false;
  if(bd)inBook=!!((bd.ucis&&bd.ucis.has(u))||(bd.sans&&bd.sans.has(m.san)));
  else{
   /* Offline (bez tokenu Lichess): znane linie otwarć z lokalnego słownika ECO też są „książkowe” */
   const off=ecoOfflineLookup(S.moves,i+1,S.fens[0]);
   inBook=!!(off&&off.ply===i+1);
  }
  const book=!!(bookAlive&&inBook);
  /* Genialny: pierwszy wybór silnika + poświęcenie figury + utrzymana/zdobyta przewaga >= +1.50 */
  const advAfter=side=='w'?b.cp:-b.cp;
  const brilliant=!!(isBest&&!missed&&advAfter>=150&&isSacrifice(S.fens[i],m));
  /* Kategoria „Jedyny” została usunięta — Top 3 linii służy tylko do podglądu wariantów silnika */
  const only=false,gap=0;
  let c;
  if(book)c='book';
  else if(brilliant)c='brilliant';
  else if(isBest)c='best';
  else if(missed)c=stillClear?'inaccuracy':(loss>=20?'blunder':loss>=10?'mistake':'inaccuracy');
  else c=classifyLoss(loss);
  /* Wyjątek taktyczny: odejście figurą związaną, które jest wygrywające, nie jest błędem */
  let pinBreak=null;
  const exposedPin=pinForMove(S.fens[i],m);
  if(exposedPin){
   const mateWin=side=='w'?b.cp>=9000:b.cp<=-9000;
   if(isBest||c==='brilliant'||c==='excellent'||c==='best'||mateWin||advAfter>=200){
    pinBreak=exposedPin;
    if(c==='inaccuracy'||c==='mistake'||c==='blunder')c='excellent';
   }
  }
  /* Surowsza dokładność lokalna: wykładniczy spadek szans po winLoss + dodatkowa kara za ?!, ? i ?? */
  const classPen=c==='inaccuracy'?0.5:c==='mistake'?0.3:c==='blunder'?0.12:1;
  acc[side].push(Math.max(0,Math.min(100,100*Math.exp(-0.06*loss)*classPen)));
  cnt[side][c]=(cnt[side][c]||0)+1;
  return{c,loss,best,u,missed,stillClear,brilliant,only,book,gap,pinBreak};
 });
 /* Nazwa debiutu: najpierw lokalny słownik ECO offline (window.ECO_OFFLINE — natychmiastowy wynik
    bez sieci), potem Lichess Explorer jako uzupełnienie dla głębszych wariantów */
 let opening=null,openingPly=0;const upTo=Math.min(20,S.moves.length);
 const ecoOff=ecoOfflineLookup(S.moves,upTo);
 if(ecoOff){opening={eco:ecoOff.eco,name:ecoOff.name};openingPly=ecoOff.ply}
 if(!opening){
  for(let k=upTo;k>=0;k--){const bd=BOOK[S.fens[k]];if(bd&&bd.opening){opening=bd.opening;break}}
 }else{
  /* Explorer wygrywa tylko, gdy zna głębszą pozycję niż dopasowanie offline */
  for(let k=upTo;k>openingPly;k--){const bd=BOOK[S.fens[k]];if(bd&&bd.opening){opening=bd.opening;break}}
 }
 S.opening=opening;
 setOpeningBanner(opening);
 try{explainWarm()}catch(e){}
 const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
 const mkSide=side=>({
  acc:acc[side].length?avg(acc[side]):null,
  acpl:acpl[side].length?avg(acpl[side]):null,
  cnt:Object.assign({},cnt[side]),
  moves:acc[side].length,
  missed:S.cls.filter((c,i)=>c.missed&&S.moves[i].color===side).length
 });
 /* Podsumowanie (ACPL, celność, klasyfikacje, statystyki faz) — zapisywane też do IndexedDB */
 let phaseStats=null;
 try{phaseStats=computePhaseStats(S.moves,S.fens,S.ana,S.cls)}catch(e){}
 S.summary={w:mkSide('w'),b:mkSide('b'),opening:opening||null,officialAcc:S.officialAcc||{w:null,b:null},pgnRating:S.pgnRating||{w:null,b:null},phases:phaseStats};
 renderSummaryDom();
}
/* Render podsumowania partii z S.summary (po klasyfikacji lub po wczytaniu analizy z IndexedDB) */
function renderSummaryDom(extraNote){
 const sm=S.summary;if(!sm)return;
 const my=S.uc,oppC=my=='w'?'b':'w',myName=my=='w'?'białe':'czarne',oppName=oppC=='w'?'białe':'czarne';
 const off=sm.officialAcc||{w:null,b:null};
 const offFor=side=>side==='w'?off.w:off.b;
 const sd=side=>sm[side]||{acc:null,acpl:null,cnt:{},moves:0,missed:0};
 const accNumFor=side=>{const o=offFor(side),d=sd(side);return o!=null?o:(d.acc!=null?d.acc:0)};
 const accTxtFor=side=>{const o=offFor(side),d=sd(side);return o!=null?`<b>${o.toFixed(1)}%</b> <span class="acc-src">(Chess.com)</span>`:`<b>${d.acc!=null?d.acc.toFixed(1):'–'}%</b>`};
 $('#stat').textContent='Analiza gotowa — szczegóły w podsumowaniu partii.';
 const sumKeys=CL_KEYS;
 const colHtml=(title,colorName,side)=>{
  const d=sd(side),obj=d.cnt||{};
  return `<div class="sumcol"><div class="sumhead"><h4>${title}</h4><span class="mu small">${colorName} • ${d.moves||0} posunięć</span></div>`
   +`<div class="sumacc"><span class="mu small">Celność</span>${accTxtFor(side)}</div>`
   +sumKeys.map(k=>{const n=obj[k]||0,ic=CL[k];return `<div class="srow${n?'':' zero'}"><span class="sname"><span class="ci${k==='book'?' emoji':''}" style="background:${ic[2]};color:${tagColor(k)}">${ic[0]}</span>${ic[1]}</span><b>${n}</b></div>`}).join('')
   +(d.missed?`<div class="mu small" style="margin-top:7px">Przeoczone maty: ${d.missed}</div>`:'')+'</div>';
 };
 const ratings=sm.pgnRating||{w:null,b:null};
 const eloSide=(label,side)=>{
  const d=sd(side),hasMoves=d.acpl!=null,est=hasMoves?estimateElo(d.acpl,accNumFor(side),ratings[side]):null;
  return `<div class="elo-est-side"><span class="mu small">${label}</span><b>${est!=null?'~'+est:'–'}</b><span class="elo-meta">ACPL ${hasMoves?d.acpl.toFixed(0):'–'} cp · dokładność ${hasMoves?accNumFor(side).toFixed(1)+'%':'–'}${offFor(side)!=null?' (Chess.com)':''}${ratings[side]?` · ranking PGN ${ratings[side]}`:''}</span></div>`;
 };
 const eloHtml=`<div class="elo-est" title="${esc(ELO_METHOD_TITLE)}"><h4>Szacowane Elo gry (orientacyjnie)</h4><div class="elo-est-grid">${eloSide('Białe','w')}${eloSide('Czarne','b')}</div></div>`;
 /* Statystyki według faz partii: celność (%) i ACPL dla Białych i Czarnych */
 let phaseHtml='';
 const ph=sm.phases;
 if(ph){
  const phLabel={opening:'Otwarcie',middlegame:'Gra środkowa',endgame:'Końcówka'};
  const phCell=(key,side)=>{
   const d=ph[key]&&ph[key][side];
   if(!d||!d.moves)return '<div class="phase-cell mu">–</div>';
   const accTxt=d.acc!=null?d.acc.toFixed(1)+'%':'–';
   const acplTxt=d.acpl!=null?d.acpl.toFixed(0)+' cp':'–';
   return `<div class="phase-cell"><b>${accTxt}</b> celność<span class="ph-acpl">ACPL ${acplTxt} · ${d.moves} ${d.moves===1?'ruch':'ruchów'}</span></div>`;
  };
  const n=S.moves.length;
  const opEnd=Math.min(Number.isFinite(ph.openingEndPly)?ph.openingEndPly:n,n);
  const egStart=Number.isFinite(ph.endgamePly)?ph.endgamePly:n;
  const note=`Otwarcie: do ${Math.ceil(opEnd/2)||0}. ruchu${egStart<n?` · Końcówka: od ${Math.floor(egStart/2)+1}. ruchu`:''}.`;
  phaseHtml=`<div class="phase-stats"><h4>Statystyki według faz partii</h4><div class="phase-grid">`
   +`<span class="phase-h">Faza</span><span class="phase-h">Białe</span><span class="phase-h">Czarne</span>`
   +['opening','middlegame','endgame'].map(k=>`<span class="phase-name">${phLabel[k]}</span>${phCell(k,'w')}${phCell(k,'b')}`).join('')
   +`</div><div class="phase-note">${esc(note)}</div></div>`;
 }
 const noteHtml=extraNote?`<div class="sum-note mu small">${esc(extraNote)}</div>`:'';
 $('#summary').innerHTML=`<div class="sumtable">${colHtml('Twoje ruchy',myName,my)}${colHtml('Ruchy przeciwnika',oppName,oppC)}</div>${phaseHtml}${eloHtml}${noteHtml}`;
 $('#sumCard').hidden=false;$('#sumCard').open=true;
}
/* Legenda klasyfikacji pod notacją została usunięta — objaśnienia są w podsumowaniu partii i podpowiedziach ruchów */

/* =====================================================================
   Taktyka po ruchu: ataki, obrona, widełki, wiązania, aktywność
   ===================================================================== */
const DR_R=[[1,0],[-1,0],[0,1],[0,-1]],DR_B=[[1,1],[1,-1],[-1,1],[-1,-1]],KN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const IC={};
const bmap=g=>{const m={};g.board().forEach((row,i)=>row.forEach((p,j)=>{if(p)m[FILES[j]+(8-i)]=p}));return m};
/* Wykrywanie wiązań (ray-casting) oraz wyjątków „wiązanie pozorne” */
const PIN_CHK={};
/* Pseudoprawne pola docelowe figury z sq (bez ograniczeń związania własnego króla) — do sprawdzania, czy wiązanie jest realne */
function pseudoTargets(M,sq,epSq){
 const p=M[sq];if(!p)return [];
 const f=sq.charCodeAt(0)-97,r=+sq[1]-1,o=[];
 const add=(a,b)=>{if(a>=0&&a<8&&b>=0&&b<8&&!M[sqn(a,b)])o.push(sqn(a,b))};
 if(p.type==='p'){
  const d=p.color==='w'?1:-1,start=p.color==='w'?1:6;
  if(!M[sqn(f,r+d)]){o.push(sqn(f,r+d));if(r===start&&!M[sqn(f,r+2*d)])o.push(sqn(f,r+2*d))}
  for(const df of [-1,1]){const a=f+df,b=r+d;if(a<0||a>7||b<0||b>7)continue;const s=sqn(a,b);if(M[s]&&M[s].color!==p.color)o.push(s);else if(!M[s]&&epSq===s)o.push(s)}
 }else if(p.type==='n'){KN.forEach(([a,b])=>add(f+a,r+b))}
 else if(p.type==='k'){[...DR_R,...DR_B].forEach(([a,b])=>add(f+a,r+b))}
 else{(p.type==='r'?DR_R:p.type==='b'?DR_B:[...DR_R,...DR_B]).forEach(([da,db])=>{let x=f+da,y=r+db;while(x>=0&&x<8&&y>=0&&y<8){const s=sqn(x,y);if(M[s]){if(M[s].color!==p.color)o.push(s);break}o.push(s);x+=da;y+=db}})}
 return o;
}
/* Czy figura na sq ma pseudoprawny ruch poza odcinkiem atakujący–b? Jeśli nie (np. pionek bez bicia), wiązanie jest pozorne */
function hasOffLineMove(fen,sq,aSq,bSq){
 let g;try{g=new Chess(fen)}catch(e){return false}
 const M=bmap(g);
 for(const t of pseudoTargets(M,sq,fen.split(' ')[3])){if(!onBoardSegment(t,aSq,bSq))return true}
 return false;
}
function findPins(fen){
 if(Object.prototype.hasOwnProperty.call(PIN_CACHE,fen)){const hit=PIN_CACHE[fen];delete PIN_CACHE[fen];PIN_CACHE[fen]=hit;return hit}
 const out=[];let g;try{g=new Chess(fen)}catch(e){return out}
 const side=g.turn(),opp=side==='w'?'b':'w',M=bmap(g);
 const dirsFor=t=>t==='r'?DR_R:t==='b'?DR_B:[...DR_R,...DR_B];
 const seen=new Set();
 for(const sq of Object.keys(M)){
  const p=M[sq];if(p.color!==opp||(p.type!=='q'&&p.type!=='r'&&p.type!=='b'))continue;
  const f=sq.charCodeAt(0)-97,r=+sq[1]-1;
  for(const [df,dr] of dirsFor(p.type)){
   let x=f+df,y=r+dr,first=null,firstSq=null;
   while(x>=0&&x<8&&y>=0&&y<8){
    const s=sqn(x,y),q=M[s];
    if(q){
     if(!first){
      if(q.color!==side||q.type==='k')break;
      first=q;firstSq=s;
     }else{
      if(q.color===side&&(q.type==='k'||(VAL[q.type]||0)>(VAL[first.type]||0))){
       const key=[sq,firstSq,s].join('|');
       /* Realne wiązanie: figura związana musi mieć ruch poza linię (pionek tylko przez bicie) */
       if(!seen.has(key)&&hasOffLineMove(fen,firstSq,sq,s)){seen.add(key);out.push({attacker:{sq,type:p.type,color:opp},a:{sq:firstSq,type:first.type,color:side},b:{sq:s,type:q.type,color:side}})}
      }
      break;
     }
    }
    x+=df;y+=dr;
   }
  }
 }
 return cacheSet(PIN_CACHE,fen,out);
}
function onBoardSegment(sq,a,b){
 const cf=s=>s.charCodeAt(0)-97,cr=s=>+s[1]-1;
 const x=cf(sq),y=cr(sq),x1=cf(a),y1=cr(a),x2=cf(b),y2=cr(b);
 if((x-x1)*(y2-y1)-(y-y1)*(x2-x1)!==0)return false;
 return x>=Math.min(x1,x2)&&x<=Math.max(x1,x2)&&y>=Math.min(y1,y2)&&y<=Math.max(y1,y2);
}
function moveExposesPin(fen,pin,mv){
 if(!pin||!mv||mv.from!==pin.a.sq||mv.to===pin.b.sq)return false;
 return !onBoardSegment(mv.to,pin.attacker.sq,pin.b.sq);
}
function pinForMove(fen,mv){
 for(const pin of findPins(fen)){if(pin.a.sq===mv.from&&moveExposesPin(fen,pin,mv))return pin}
 return null;
}
function pinCandidateMoves(fen,pins){
 const list=[],seen=new Set();let g;try{g=new Chess(fen)}catch(e){return list}
 for(const pin of pins){
  if(pin.b.type==='k')continue;
  let moves=[];try{moves=g.moves({square:pin.a.sq,verbose:true})}catch(e){}
  for(const mv of moves){
   if(!moveExposesPin(fen,pin,mv))continue;
   const u=pin.a.sq+mv.to+(mv.promotion||'');
   if(seen.has(u))continue;seen.add(u);
   try{
    const g2=new Chess(fen),m2=g2.move({from:mv.from,to:mv.to,promotion:mv.promotion});
    if(m2)list.push({pin,mv:m2,uci:u,fenAfter:g2.fen(),san:m2.san});
   }catch(e){}
  }
 }
 return list.slice(0,5);
}
let pinChkActive=null;
function cancelPinCheck(){
 const a=pinChkActive;if(!a)return;
 a.cancelled=true;
 if(PIN_CHK[a.fen]===a.entry)delete PIN_CHK[a.fen];
 pinChkActive=null;
}
async function checkPinExceptions(fen,pins){
 if(PIN_CHK[fen]&&PIN_CHK[fen].status!=='pending')return PIN_CHK[fen];
 if(PIN_CHK[fen]&&PIN_CHK[fen].status==='pending')return PIN_CHK[fen];
 if(pinChkActive)cancelPinCheck();
 const entry=PIN_CHK[fen]={status:'pending',wins:[]};
 const active=pinChkActive={fen,entry,cancelled:false};
 const cancelled=()=>active.cancelled||pinChkActive!==active||curFen()!==fen;
 const drop=()=>{if(PIN_CHK[fen]===entry)delete PIN_CHK[fen];if(pinChkActive===active)pinChkActive=null;return entry};
 const cands=pinCandidateMoves(fen,pins);
 const side=curSideToMove(fen);
 for(const c of cands){
  if(cancelled())return drop();
  let cp=null,mate=false;
  try{
   const g2=new Chess(c.fenAfter);
   if(g2.in_checkmate()){mate=true;cp=side==='w'?10000:-10000}
   else{
    const r=await run(c.fenAfter,{depth:Math.min(9,Math.max(7,S.D||10)),opts:OFF});
    if(cancelled())return drop();
    if(r&&r.lines&&r.lines[0]){cp=r.lines[0].cp;if(Math.abs(cp)>=9000)mate=true}
   }
  }catch(e){}
  if(cp!=null){
   const adv=side==='w'?cp:-cp;
   if(mate||adv>=200)entry.wins.push({sq:c.mv.from,uci:c.uci,san:c.san,cp:adv,pin:c.pin});
  }
 }
 if(cancelled())return drop();
 entry.status='done';
 if(pinChkActive===active)pinChkActive=null;
 capCache(PIN_CHK);
 if(S.mode==='view'&&curFen()===fen)draw();
 return entry;
}
function curSideToMove(fen){try{return new Chess(fen).turn()}catch(e){return 'w'}}
function pinExceptionNote(fenBefore,mv,side,cpAfter,isBest){
 const pin=pinForMove(fenBefore,mv);if(!pin)return null;
 const mate=cpAfter!=null&&Math.abs(cpAfter)>=9000;
 const adv=cpAfter!=null?(side==='w'?cpAfter:-cpAfter):null;
 if(isBest||mate||(adv!=null&&adv>=200)){
  return{pin,san:mv.san,label:`Wiązanie pozorne – odejście tą figurą odsłania ${NM[pin.b.type]} na ${pin.b.sq}, ale ruch ${plSan(mv.san)} jest wygrywający${mate?' (mat)':(adv!=null?` (${adv>=0?'+':''}${(adv/100).toFixed(1)})`:'')}.`};
 }
 return null;
}
/* Pola z wiszącymi / darmowymi figurami: brak obrońcy pod biciem albo atak figury o niższej wartości */
function hangingSquares(fen){
 const out=new Set();let g;try{g=new Chess(fen)}catch(e){return out}
 const M=bmap(g),squares=Object.keys(M),cx=reachCtx(fen);
 const defended=(sq,color)=>{
  for(const s of squares){if(s===sq)continue;const p=M[s];if(p.color!==color)continue;if(reach(M,s,cx).includes(sq))return true}
  return false;
 };
 for(const color of ['w','b']){
  const opp=color==='w'?'b':'w',attackers={};
  for(const s of squares){
   const p=M[s];if(p.color!==opp)continue;
   for(const t of reach(M,s,cx)){
    const q=M[t];if(!q||q.color!==color||q.type==='k')continue;
    (attackers[t]||(attackers[t]=[])).push(p.type);
   }
  }
  for(const sq of Object.keys(attackers)){
   const q=M[sq],def=defended(sq,color),val=VAL[q.type]||0;
   const lower=attackers[sq].some(at=>at!=='k'&&(VAL[at]||0)<val);
   if(!def||lower)out.add(sq);
  }
 }
 return out;
}
/* Kontekst dla reach: pole bicia w przelocie i związania bezwzględne (figura związana atakuje/broni tylko wzdłuż linii wiązania) */
function reachCtx(fen){
 const f=fen.split(' '),pins={},ep=f[3]&&f[3]!=='-'?f[3]:null;
 const add=l=>l.forEach(p=>{if(p.b.type==='k')pins[p.a.sq]=[p.attacker.sq,p.b.sq]});
 try{add(findPins(fen))}catch(e){}
 if(f.length>=4){f[1]=f[1]==='w'?'b':'w';f[3]='-';try{add(findPins(f.join(' ')))}catch(e){}}
 return{ep,pins};
}
function reach(m,sq,x){const p=m[sq],f=sq.charCodeAt(0)-97,r=+sq[1]-1,o=[],add=(a,b)=>{if(a>=0&&a<8&&b>=0&&b<8)o.push(sqn(a,b))};
 if(p.type=='p'){const d=p.color=='w'?1:-1;
  for(const tf of [f-1,f+1]){add(tf,r+d);if(x&&x.ep&&tf>=0&&tf<8&&sqn(tf,r+d)===x.ep&&x.ep[1]===(p.color=='w'?'6':'3'))add(tf,r)}}
 else if(p.type=='n')KN.forEach(([a,b])=>add(f+a,r+b));
 else if(p.type=='k')[...DR_R,...DR_B].forEach(([a,b])=>add(f+a,r+b));
 else(p.type=='r'?DR_R:p.type=='b'?DR_B:[...DR_R,...DR_B]).forEach(([a,b])=>{let x=f+a,y=r+b;while(x>=0&&x<8&&y>=0&&y<8){const s=sqn(x,y);o.push(s);if(m[s])break;x+=a;y+=b}});
 if(x&&x.pins&&x.pins[sq]){const pn=x.pins[sq];return o.filter(t=>onBoardSegment(t,pn[0],pn[1]))}
 return o}
/* Opis ruchu po ludzku: najpierw skutki taktyczne (szach, ucieczka, bicie, obrona, atak, wiązanie, odsłonięcie),
   na końcu spokojne zmiany pozycyjne. Zwraca listę zdań t[] i strzałki a[] do rysowania na planszy. */
function info(fen,mv){
 const key=fen+'|'+(mv&&mv.san);if(IC[key])return IC[key];
 const g=new Chess(fen),r=mv&&g.move(mv.san);if(!r)return{t:[],a:[],fen,from:mv?mv.from:'',to:mv?mv.to:''};
 const gBefore=new Chess(fen),A=bmap(gBefore),B=bmap(g),c=r.color,opp=c==='w'?'b':'w',from=r.from;
 /* W tej wersji chess.js roszada ma to = pole wieży — normalizujemy do pola króla */
 let to=r.to;if(/^O-O/.test(r.san))to=c==='w'?(r.san==='O-O'?'g1':'c1'):(r.san==='O-O'?'g8':'c8');
 const p=B[to]||A[from]||{type:'p',color:c};
 const t=[],a=[],ks=Object.keys(B),po=Object.keys(A);
 const cxA=reachCtx(fen),cxB=reachCtx(g.fen());
 const attackersOf=(M,byCol,sq)=>Object.keys(M).filter(s=>s!==sq&&M[s].color===byCol&&reach(M,s,M===A?cxA:cxB).includes(sq));
 /* Pola atakowane przez przeciwnika: przed ruchem (A) i po ruchu (B) — z uwzględnieniem związań i bicia w przelocie */
 const hitBefore=new Set(),hit=new Set();
 po.forEach(s=>{if(A[s].color===opp)reach(A,s,cxA).forEach(x=>hitBefore.add(x))});
 ks.forEach(s=>{if(B[s].color===opp)reach(B,s,cxB).forEach(x=>hit.add(x))});
 const nmB=s=>B[s]?NM[B[s].type]+' '+s:'';
 /* ===== 1. Szach / mat / obrona przed szachem ===== */
 const gaveCheck=g.in_check();
 if(g.in_checkmate())t.push('szach-mat — koniec partii');
 else if(gaveCheck)t.push('szach');
 else if(gBefore.in_check())t.push('uchyla szacha');
 /* ===== 2. Ucieczka spod ataku ===== */
 const wasAttacked=attackersOf(A,opp,from);
 if(wasAttacked.length&&!r.captured){
  const names=[...new Set(wasAttacked.map(s=>NM[A[s].type]+' z '+s))];
  const safeSq=-seeCapture(g.fen(),to,0)>=0;
  t.push(safeSq?`ucieka spod ataku (${names.join(', ')}) na bezpieczne pole ${to}`:`ucieka spod ataku (${names.join(', ')}), ale na polu ${to} nadal grozi bicie`);
  a.push([wasAttacked[0],from,'#e0a030',null,'threats',0.8,'escape']);
 }
 /* ===== 3. Bicie ===== */
 if(r.captured){
  const ownAfter=attackersOf(B,c,to).length;
  const oppAfter=attackersOf(B,opp,to).length;
  let txt=`bije ${NM[r.captured]}${r.flags&&r.flags.indexOf('e')>=0?' w przelocie':''} na ${to}`;
  if(oppAfter&&VAL[p.type]>VAL[r.captured])txt+=` — wymiana: przeciwnik może odbić ${NM[p.type]}`;
  else if(!oppAfter)txt+=ownAfter?' — figura zostaje broniona':' — zdobyta figura jest niebroniona';
  t.push(txt);
 }
 /* ===== 4. Nowa obrona własnych figur (w tym atakowanych) ===== */
 const att=reach(B,to);
 const ownedBefore=new Set();po.forEach(s=>{if(s!==from&&A[s].color===c)reach(A,s).forEach(x=>{if(A[x]&&A[x].color===c)ownedBefore.add(x)})});
 const newDef=att.filter(s=>B[s]&&B[s].color===c&&s!==to&&B[s].type!=='k'&&!ownedBefore.has(s));
 const wasBlocked=reach(A,from);
 const newDefReal=newDef.filter(s=>!wasBlocked.includes(s));
 for(const s of newDefReal.slice(0,3)){
  const under=attackersOf(B,opp,s);
  const NMI={p:'pionka',n:'skoczka',b:'gońca',r:'wieżę',q:'hetmana',k:'króla'};
  if(under.length)t.push(`broniąc ${NM[B[s].type]} na ${s} (atakowaną przez ${NMI[B[under[0]].type]||NM[B[under[0]].type]} z ${under[0]})`);
  a.push([to,s,'#3B82F6',0,'threats',0.92,'defense']);
 }
 if(!newDefReal.length){ /* nadal pokazujemy obrony figur będących pod atakiem */
  for(const s of att.filter(s=>B[s]&&B[s].color===c&&s!==to&&B[s].type!=='k'&&hit.has(s)))a.push([to,s,'#3B82F6',0,'threats',0.92,'defense']);
 }
 /* ===== 5. Nowe ataki / widełki ===== */
 const tg=att.filter(s=>B[s]&&B[s].color===opp&&B[s].type!=='k');
 const real=tg.filter(s=>!hit.has(s)||VAL[B[s].type]>VAL[p.type]);
 const fresh=real.filter(s=>!wasBlocked.includes(s));
 if(fresh.length>1)t.push('widełki: '+fresh.map(nmB).join(' + '));
 else if(fresh.length)t.push('atakuje '+nmB(fresh[0])+(hit.has(fresh[0])?'':' (niebroniony)'));
 fresh.forEach(s=>a.push([to,s,'#e5484d',0,'threats',0.92,'attack']));
 /* ===== 6. Wiązania i szpile po ruchu (tylko realne — figura musi mieć ruch poza linię) ===== */
 const fenAfter=g.fen();
 if('brq'.includes(p.type)){const f0=to.charCodeAt(0)-97,r0=+to[1]-1;
  (p.type=='r'?DR_R:p.type=='b'?DR_B:[...DR_R,...DR_B]).forEach(([da,db])=>{let x=f0+da,y=r0+db,first=null;
   while(x>=0&&x<8&&y>=0&&y<8){const s=sqn(x,y),q=B[s];if(q){if(!first){if(q.color===c)break;first=s}
    else{if(q.color!==c){const F=B[first];
     if((q.type==='k'||VAL[q.type]>VAL[F.type])&&hasOffLineMove(fenAfter,first,to,s)){t.push(`wiązanie: ${NM[F.type]} na ${first} do ${q.type==='k'?'króla na '+s:NM[q.type]+' na '+s}`);a.push([to,first,'#e5484d',0,'threats',0.92,'pin'])}
     else if(VAL[F.type]>VAL[q.type]&&F.type!=='k'&&VAL[F.type]!==VAL[q.type]&&hasOffLineMove(fenAfter,first,to,s)){t.push(`szpila: ${NM[F.type]} na ${first} przed ${NM[q.type]} na ${s}`);a.push([to,first,'#e5484d',0,'threats',0.92,'pin'])}
    }break}}x+=da;y+=db}})}
 /* ===== 7. Odsłonięcie ataku innej własnej figury (odejście z pola blokującego linię) ===== */
 const disc=[];
 for(const s of ks){if(!A[s]||B[s].color!==c||s===to||B[s].type==='k'||B[s].type==='p')continue;
  const nowT=reach(B,s).filter(x=>B[x]&&B[x].color===opp&&B[x].type!=='k'),oldT=reach(A,s);
  for(const x of nowT){if(!oldT.includes(x)&&(VAL[B[x].type]>=VAL[B[s].type]||!hit.has(x)))disc.push({piece:B[s].type,from:s,target:x,tt:B[x].type})}
 }
 disc.slice(0,2).forEach(d=>{t.push(`odsłania atak ${NM[d.piece]} z ${d.from} na ${nmB(d.target)}`);a.push([d.from,d.target,'#e5484d',0,'threats',0.80,'attack'])});
 /* ===== 8. Pozycyjne (spokojne zmiany) ===== */
 const mob=(M,s)=>M[s]&&!'pk'.includes(M[s].type)?reach(M,s).filter(x=>!M[x]||M[x].color!==M[s].color).length:0;
 const mobDiff=!'pk'.includes(p.type)?mob(B,to)-(A[from]?mob(A,from):0):0;
 const positional=[];
 if(r.san==='O-O'||r.san==='O-O-O')positional.push('roszada — król bezpieczny, wieża wchodzi do gry');
 else if(p.type==='n'||p.type==='b'){const hr=c==='w'?1:8;if(+from[1]===hr)positional.push(`rozwój figury: ${NM[p.type]} wchodzi do gry`)}
 if(p.type==='p'&&['d','e','c','f'].includes(to[0])){
  const center=(c==='w'&&['d4','e4'].includes(to))||(c==='b'&&['d5','e5'].includes(to));
  if(center)positional.push('pion zajmuje centrum');
 }
 if(p.type==='r'){const f=to.charCodeAt(0)-97;const file=[...ks].filter(s=>B[s].type==='p'&&s.charCodeAt(0)-97===f);if(!file.length)positional.push('wieża na otwartej/półotwartej kolumnie')}
 if(mobDiff>=2&&!t.length)positional.push(`${NM[p.type]} zyskuje +${mobDiff} pól ruchu (większa swoboda)`);
 else if(mobDiff<=-2&&!t.length)positional.push(`${NM[p.type]} traci ${-mobDiff} pól ruchu (gorsze pole)`);
 /* Pole atakowane, figura niebroniona */
 const capVal=r.captured?(VAL[r.captured]||0):0;
 if(hit.has(to)&&VAL[p.type]>0&&capVal<VAL[p.type]&&!ks.some(s=>s!==to&&B[s].color===c&&reach(B,s).includes(to)))t.push('⚠ Pole atakowane, a figura niebroniona');
 if(!t.length&&!positional.length){
  const tot=(M,col)=>Object.keys(M).filter(s=>M[s].color===col).reduce((n,s)=>n+mob(M,s),0),dm=tot(B,c)-tot(A,c);
  if(dm>=3)positional.push(`poprawia ustawienie figur (odblokowuje +${dm} pól ruchu)`);
 }
 const all=t.concat(positional);
 const out={t:all,a,fen:g.fen(),from:r.from,to};IC[key]=out;capCache(IC);return out;
}
function infoFromUci(fen,uci){if(!uci)return null;try{const g=new Chess(fen),m=g.move(uci2m(uci));return m?info(fen,m):null}catch(e){return null}}
function infoText(ii){if(!ii)return 'brak danych';return ii.t&&ii.t.length?ii.t.join('; '):'spokojny ruch pozycyjny — poprawia ustawienie figur bez bezpośrednich zagrożeń'}
/* Zagrożenia materialne w bieżącej pozycji (co przeciwnik atakuje) */
function threatSummary(fen){
 const g=new Chess(fen),M=bmap(g),stm=g.turn(),opp=stm=='w'?'b':'w';
 const mySq=Object.keys(M).filter(s=>M[s].color==stm),oppSq=Object.keys(M).filter(s=>M[s].color==opp);
 const defended=new Set();mySq.forEach(s=>reach(M,s).forEach(x=>{if(M[x]&&M[x].color==stm)defended.add(x)}));
 const items=[],seen=new Set();
 oppSq.forEach(s=>{const p=M[s];reach(M,s).forEach(x=>{const t=M[x];if(!t||t.color!=stm||t.type=='k')return;
  const undef=!defended.has(x),val=VAL[t.type]>VAL[p.type];
  if(undef||val){items.push({from:s,piece:p.type,to:x,target:t.type,undef,val:VAL[t.type]*10+(undef?5:0)})}})});
 items.sort((a,b)=>b.val-a.val);
 const out=[];for(const it of items){if(seen.has(it.to))continue;seen.add(it.to);out.push(it)}
 return{stm,opp,items:out};
}
function threatsSentence(fen){
 const ts=threatSummary(fen),oppName=ts.opp=='w'?'białe':'czarne';
 if(!ts.items.length)return `Przeciwnik (${oppName}) nie ma w tej chwili bezpośrednich zagrożeń materiałowych na Twoje figury.`;
 return `Przeciwnik (${oppName}) zagraża: `+ts.items.slice(0,4).map(it=>`${NM[it.piece]} z ${it.from} atakuje ${NM[it.target]} na ${it.to}${it.undef?' (niebroniony)':''}`).join('; ')+'.';
}
/* =====================================================================
   explainMove(i): Warstwa A (fakty z chess.js + PV + SEE + wiązania + bicie w przelocie)
   i Warstwa B (ranking + szablony PL w 4 sekcjach). Cache: fen|uci|ANALYSIS_VER (bez IDB).
   Brak PV / analiza częściowa → fallback do info().
   ===================================================================== */
const EXC={},XPV={},XREQ={};
const capFirst=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const xBal=g=>{let s=0;g.board().forEach(r=>r.forEach(p=>{if(p)s+=(p.color==='w'?1:-1)*(VAL[p.type]||0)}));return s};
const xMateN=cp=>Math.max(1,Math.round((10000-Math.abs(cp))/10));
function xPlay(fen,pv,max){
 const g=new Chess(fen),bal=[],caps=[];
 for(let k=0;k<pv.length&&k<max;k++){let m=null;try{m=g.move(uci2m(pv[k]))}catch(e){}if(!m)break;caps.push(m.captured?{by:m.color,p:m.captured}:null);bal.push(xBal(g))}
 return{bal,caps};
}
/* Horyzont materiału: 4 półruchy, wydłużany (max 6), dopóki ostatni półruch jest biciem */
function xCut(p){let n=Math.min(p.bal.length,4);while(n<Math.min(p.bal.length,6)&&p.caps[n-1])n++;return n}
/* Jedyny dodatkowy run(): PV po ruchu krótsze niż 3 półruchy (lowPriority, token S.aid, depth ≤12) */
function xNeedPv(fa){
 if(XPV[fa]||XREQ[fa]||S.analyzing)return;
 XREQ[fa]=1;const tok=S.aid,gid=S.curGameId,mode=S.mode,retryRef=S.retry,openRef=S.open;
 run(fa,{depth:Math.min(12,S.D||12),opts:OFF,lowPriority:true}).then(r=>{
  delete XREQ[fa];
  if(tok!==S.aid||gid!==S.curGameId||mode!==S.mode||retryRef!==S.retry||openRef!==S.open)return;
  const pv=r&&!r.error&&r.lines&&r.lines[0]&&r.lines[0].pv;
  if(pv&&pv.length){XPV[fa]=pv;capCache(XPV,200);try{if(S.mode==='retry'&&S.retry)renderRetryBox();renderMobileReview()}catch(e){}}
 }).catch(()=>{delete XREQ[fa]});
}
function xReplySentence(rip,ply){
 if(!rip||!rip.san)return '';
 let s=`Przeciwnik może zagrać ${moveLabel(ply,rip.san)}`;const v=rip.vm;
 if(v){
  if(v.captured)s+=` — zabiera ${NM[v.captured]} z pola ${v.to}`;
  if(v.san.includes('#'))s+=' i daje mata';else if(v.san.includes('+'))s+=' z szachem';
  if(v.captured&&VAL[v.captured]>=3)s+=' (zdobywa materiał)';
 }
 return s+'.';
}
function xFallback(fb,m){
 let t=[];try{t=info(fb,m).t||[]}catch(e){}
 const all=t.length?t.join('; '):'spokojny ruch pozycyjny — poprawia ustawienie figur';
 return{facts:[],sections:{},titles:{},short:capFirst(t.length?t[0]:all),fullText:capFirst(all),reply:null,full:false};
}
function xBuild(i,m,c,fb,fa,lazy){
 const a=S.ana[i],b=S.ana[i+1];
 if(!(c.c==='inaccuracy'||c.c==='mistake'||c.c==='blunder')||!a||!b||a.error||b.error)return null;
 const bl=a.lines&&a.lines[0],rl=b.lines&&b.lines[0],bestPv=(bl&&bl.pv)||[],pv0=(rl&&rl.pv)||[];
 const over=new Chess(fa).game_over();
 if(lazy&&pv0.length<3&&!over)xNeedPv(fa);
 const refPv=XPV[fa]&&XPV[fa].length>pv0.length?XPV[fa]:pv0;
 if(!bestPv.length||(!refPv.length&&!over))return null;
 const side=m.color,sgn=side==='w'?1:-1,opp=side==='w'?'b':'w';
 const ii=info(fb,m),to=ii.to||m.to;
 let bestSan=bestPv[0];try{bestSan=san(fb,bestPv[0])}catch(e){}
 const rep=replyInfo({afterFen:fa,afterAna:{lines:[{pv:refPv}]}});
 let ri=null;if(rep.vm){try{ri=info(fa,rep.vm)}catch(e){}}
 const bi=infoFromUci(fb,bestPv[0]);
 const F=[],push=(k,pri,txt)=>F.push({k,pri,txt:capFirst(txt)});
 const cpA=a.cp,cpB=b.cp,oppMates=Math.abs(cpB)>=9000&&(cpB>0)!==(side==='w');
 /* ranking: mat > materiał > figura wisząca > tempo > król > struktura */
 if(oppMates)push('mate',100,`przeciwnik ma wymuszony mat w ${xMateN(cpB)}${rep.san?` (zaczyna od ${plSan(rep.san)})`:''}`);
 else if(c.missed&&Math.abs(cpA)>=9000)push('mate',100,`przeoczony wymuszony mat w ${xMateN(cpA)} (${plSan(bestSan)})`);
 try{
  const pr=xPlay(fa,refPv,7),cr=xCut(pr),pb=xPlay(fb,bestPv,8),cb=Math.min(pb.bal.length,cr+1);
  const bal0=xBal(new Chess(fb)),endR=cr?pr.bal[cr-1]:xBal(new Chess(fa)),endB=cb?pb.bal[cb-1]:bal0;
  const loss=sgn*(endB-bal0)-sgn*(endR-bal0);
  if(loss>=1){
   const taken=pr.caps.slice(0,cr).filter(x=>x&&x.by===opp).map(x=>NM[x.p]);
   push('material',80,taken.length&&rep.san?`po ${plSan(rep.san)} przeciwnik zabiera ${[...new Set(taken)].join(', ')} (ok. −${loss} pkt materiału)`:`zamiast ${plSan(bestSan)} (zysk ok. ${loss} pkt materiału) ten ruch go nie zdobywa`);
  }
 }catch(e){}
 try{
  const hb=hangingSquares(fb),ha=hangingSquares(fa),Ab=bmap(new Chess(fb)),Ba=bmap(new Chess(fa)),cxb=reachCtx(fb),hung=[];
  for(const sq of ha){
   const p=Ba[sq];if(!p||p.color!==side||p.type==='k')continue;
   if(hb.has(sq)&&sq!==to)continue;
   const see=-seeCapture(fa,sq,0);if(see>=0)continue;
   hung.push({sq,p,see});
  }
  hung.sort((x,y)=>x.see-y.see);
  for(const h of hung.slice(0,2)){
   const left=Ab[m.from]&&m.from!==h.sq&&reach(Ab,m.from,cxb).includes(h.sq);
   push('hang',60,h.sq===to?`${NM[h.p.type]} na ${h.sq} przegrywa wymianę (atak przeważa nad obroną)`:left?`${NM[Ab[m.from].type]} opuszcza obronę — ${NM[h.p.type]} na ${h.sq} zostaje bez dostatecznej obrony`:`${NM[h.p.type]} na ${h.sq} zostaje bez dostatecznej obrony`);
  }
  if(m.piece==='p'&&m.flags.indexOf('b')>=0){
   const ge=new Chess(fa),ep=ge.moves({verbose:true}).find(x=>x.flags.indexOf('e')>=0);
   if(ep){ge.move(ep);if(!ge.moves({verbose:true}).some(x=>x.to===ep.to&&x.captured))push('hang',58,`pion na ${to} można zbić w przelocie (${plSan(ep.san)}) bez odbicia`)}
  }
 }catch(e){}
 if(bi&&bi.t){
  const mine=ii.t||[],miss=bi.t.filter(t=>/^(bije|szach|wiązanie|widełki|szpila|atakuje|odsłania)/.test(t)&&!mine.includes(t));
  if(miss.length)push('missed',55,`przegapiona okazja: ${plSan(bestSan)} — ${miss[0]}`);
 }
 if(ri&&ri.t&&rep.vm&&!rep.vm.captured){const t=ri.t.find(x=>/^(szach|atakuje|widełki|wiązanie|szpila)/.test(x));if(t)push('tempo',40,`przeciwnik zyskuje tempo: ${plSan(rep.san)} — ${t}`)}
 try{
  const shield=(fen,col)=>{const M=bmap(new Chess(fen)),ks=Object.keys(M).find(s=>M[s].type==='k'&&M[s].color===col);if(!ks)return null;const kf=ks.charCodeAt(0)-97,kr=+ks[1]-1,d=col==='w'?1:-1;if(Math.abs(kr-(col==='w'?0:7))>1)return null;let n=0;for(let f=kf-1;f<=kf+1;f++)for(let s=1;s<=2;s++){const x=f,y=kr+d*s;if(x<0||x>7||y<0||y>7)continue;const q=M[sqn(x,y)];if(q&&q.type==='p'&&q.color===col)n++}return n};
  const sb=shield(fb,side),sa=shield(fa,side);
  if(m.piece==='p'&&sb!=null&&sa!=null&&sa<sb)push('king',30,'osłabia osłonę własnego króla (pion opuszcza jego tarczę)');
  if(m.piece==='p'){
   const pf=(fen,col)=>{const M=bmap(new Chess(fen)),f=Array(8).fill(0);Object.keys(M).forEach(s=>{if(M[s].type==='p'&&M[s].color===col)f[s.charCodeAt(0)-97]++});return f};
   const p0=pf(fb,side),p1=pf(fa,side),iso=(p,f)=>p[f]>0&&!(p[f-1]>0)&&!(p[f+1]>0);
   for(let f=0;f<8;f++){
    if(p1[f]>=2&&p0[f]<2){push('struct',20,`podwojone piony na kolumnie ${'abcdefgh'[f]}`);break}
    if(iso(p1,f)&&!iso(p0,f)){push('struct',20,`izolowany pion na kolumnie ${'abcdefgh'[f]}`);break}
   }
  }
 }catch(e){}
 if(ii.t&&/^ucieka/.test(ii.t[0]||'')&&!oppMates)push('escape',45,`to tylko ucieczka (${ii.t[0]}), a silnik woli ${plSan(bestSan)}`);
 const mob=(ii.t||[]).find(x=>/traci \d+ pól ruchu/.test(x));if(mob)push('mob',10,mob);
 F.sort((x,y)=>y.pri-x.pri);
 const opp1=[],lose=F.map(f=>f.txt),watch=[],why=[];
 if(rep.san){opp1.push(xReplySentence(rep,i+1));if(ri&&ri.t&&ri.t.length&&!(rep.vm&&rep.vm.captured))opp1.push(capFirst(ri.t[0])+'.')}
 else if(over)opp1.push('Po tym ruchu partia jest zakończona.');
 if(!lose.length)lose.push('Strata wynika z pogorszenia pozycji (aktywność figur, struktura, bezpieczeństwo króla).');
 if(rep.vm&&rep.vm.san.includes('+')&&!rep.vm.san.includes('#'))watch.push('Przeciwnik odpowiada szachem — sprawdź, czy król ma bezpieczne pole.');
 try{
  if(rep.vm){const gr=new Chess(fa);gr.move(rep.vm.san);
   threatSummary(gr.fen()).items.slice(0,2).forEach(it=>watch.push(`${capFirst(NM[it.piece])} z ${it.from} atakuje ${NM[it.target]} na ${it.to}${it.undef?' (niebroniony)':''}.`));}
 }catch(e){}
 if(oppMates)watch.push(`Grozi mat w ${xMateN(cpB)} — szukaj obrony przed matem.`);
 if(!watch.length)watch.push('Brak bezpośrednich zagrożeń po odpowiedzi przeciwnika — uważaj na tempo i aktywność jego figur.');
 if(bi&&bi.t&&bi.t.length)why.push(`Najlepszy ruch ${plSan(bestSan)}: ${bi.t.slice(0,2).join('; ')}.`);
 why.push(`Ocena zmienia się z ${evalShort(cpA)} na ${evalShort(cpB)}${c.loss!=null?` (−${Math.max(1,Math.round(c.loss))}% szans)`:''}.`);
 const sections={opp:opp1,lose:lose.map(x=>/[.!]$/.test(x)?x:x+'.'),watch,why};
 const titles={opp:'Co może zrobić przeciwnik',lose:'Co tracisz',watch:'Na co uważać',why:`Dlaczego gorsze od ${plSan(bestSan)}`};
 return{facts:F,sections,titles,short:F.length?F[0].txt:capFirst(ii.t&&ii.t.length?ii.t[0]:'pogorszenie pozycji bez bezpośredniego zagrożenia'),reply:rep,full:true,cacheable:!(refPv.length<3&&!over&&!XPV[fa])};
}
function explainMove(i,opt){
 const m=S.moves[i],c=S.cls[i],fb=S.fens[i],fa=S.fens[i+1];
 if(!m||!c||!fb||!fa)return null;
 const key=fb+'|'+m.from+m.to+(m.promotion||'')+'|'+ANALYSIS_VER;
 if(Object.prototype.hasOwnProperty.call(EXC,key))return EXC[key];
 let out=null;try{out=xBuild(i,m,c,fb,fa,!!(opt&&opt.lazy))}catch(e){out=null}
 if(!out)return xFallback(fb,m);
 if(out.cacheable)cacheSet(EXC,key,out);
 return out;
}
/* Pełny opis (💡 / retry); hideWhy ukrywa „Dlaczego gorsze od X”, gdy rozwiązanie ma pozostać ukryte */
function explainSectionsHtml(ex,{hideWhy=false,skip=[]}={}){
 if(!ex||!ex.full)return '';
 return ['opp','lose','watch','why'].filter(k=>!(k==='why'&&hideWhy)&&!skip.includes(k)&&ex.sections[k]&&ex.sections[k].length)
  .map(k=>`<p><b>${esc(ex.titles[k])}:</b> ${ex.sections[k].map(esc).join(' ')}</p>`).join('\n');
}
/* Po classify(): wstępne policzenie złych ruchów w czasie bezczynności (bez run()) */
function explainWarm(){
 const tok=S.aid,cls=S.cls,ids=[];
 cls.forEach((c,i)=>{if(c&&(c.c==='inaccuracy'||c.c==='mistake'||c.c==='blunder'))ids.push(i)});
 if(!ids.length)return;
 const ric=typeof requestIdleCallback==='function'?f=>requestIdleCallback(f):f=>setTimeout(()=>f(null),80);
 let k=0;
 const step=dl=>{
  if(tok!==S.aid||cls!==S.cls)return;
  while(k<ids.length){try{explainMove(ids[k])}catch(e){}k++;if(!dl||!dl.timeRemaining||dl.timeRemaining()<3)break}
  if(k<ids.length)ric(step);
 };
 ric(step);
}

/* =====================================================================
   Najpopularniejsze ruchy (Lichess Opening Explorer)
   ===================================================================== */
const PCOL=['#4aa3ff','#b07ce8','#f08a3c'],BCOL=['#a88865','#967654','#846545'],BK=[1400,1600,1800,2000,2200,2500],EX={},EXE={},PEND={},OPEN={};let fq=Promise.resolve();
function normOpening(o){
 if(!o)return null;
 if(typeof o==='string')return{eco:'',name:o};
 const name=o.name||'';if(!name)return null;
 return{eco:o.eco||'',name};
}
const rat=()=>{const e=+$('#elo').value,b=BK.filter(x=>x<=e).pop()||1400,i=BK.indexOf(b);return BK.slice(i,i+3)};
const pk=f=>f+'|'+rat().join(',');
/* Książka otwarcia (Lichess Explorer): ruchy znane w pozycji + nazwa debiutu, cache per FEN */
const BOOK={},BOOK_PEND={};let BOOK_AUTH=false,BOOK_RUN=0;const BOOK_WAIT=[];
/* Semafor książki: najwyżej 2 równoległe zapytania (globalny odstęp 260 ms pilnuje explorerFetch) */
function bookSlot(){if(BOOK_RUN<2){BOOK_RUN++;return Promise.resolve()}return new Promise(r=>BOOK_WAIT.push(r))}
function bookSlotFree(){const n=BOOK_WAIT.shift();if(n)n();else if(BOOK_RUN>0)BOOK_RUN--}
/* Ograniczenie rozmiaru cache'y (LRU przez kolejność wstawiania): maks. 500 wpisów */
function capCache(obj,max=500){
 if(!obj)return;
 const keys=Object.keys(obj);
 if(keys.length<=max)return;
 const drop=keys.length-max;
 for(let i=0;i<drop;i++)delete obj[keys[i]];
}
function cacheSet(obj,k,v,max=500){
 if(Object.prototype.hasOwnProperty.call(obj,k))delete obj[k];
 obj[k]=v;capCache(obj,max);return v;
}
const PIN_CACHE={},PARSE_CACHE={},TOKEN_CACHE={},CAP_CACHE={};
/* Czyszczenie cache'y przy wczytywaniu nowej partii (loadGame) */
function clearEngineCaches(){
 for(const k in IC)delete IC[k];
 for(const k in EX)delete EX[k];
 for(const k in EXE)delete EXE[k];
 for(const k in BOOK)delete BOOK[k];BOOK_AUTH=false;
 for(const k in OPEN)delete OPEN[k];
 for(const k in PIN_CHK)delete PIN_CHK[k];
 for(const k in PIN_CACHE)delete PIN_CACHE[k];
 for(const k in PARSE_CACHE)delete PARSE_CACHE[k];
 for(const k in TOKEN_CACHE)delete TOKEN_CACHE[k];
 for(const k in CAP_CACHE)delete CAP_CACHE[k];
 S.quick={};
 popHtml='';bookPopHtml='';
}
/* Przy resetach sesji treningowej: przycinanie cache'y do maks. 500 wpisów */
function trimCaches(){capCache(IC);capCache(EX);capCache(EXE);capCache(BOOK);capCache(OPEN);capCache(PIN_CHK);capCache(S.quick);capCache(PIN_CACHE);capCache(PARSE_CACHE);capCache(TOKEN_CACHE);capCache(CAP_CACHE)}
/* Lokalny słownik ECO offline (window.ECO_OFFLINE z openings-db.js):
   najdłuższe dopasowanie prefiksu ruchów partii — natychmiastowy wynik bez sieci.
   Zwraca { eco, name, ply } (ply = liczba dopasowanych półruchów) lub null. */
function ecoOfflineLookup(moves,upto,baseFen){
 if(!window.ECO_OFFLINE)return null;
 if(baseFen&&baseFen!==START)return null; /* linie ECO zaczynają się od pozycji startowej */
 if(!moves||!moves.length)return null;
 const n=Math.min(upto==null?moves.length:upto,moves.length);
 let best=null,seq=[];
 for(let i=0;i<n;i++){
  const m=moves[i];if(!m||!m.san)break;
  const s=plSan(String(m.san).replace(/[+#]$/,''));
  if(i%2===0)seq.push((Math.floor(i/2)+1)+'. '+s);else seq.push(s);
  const key=seq.join(' ');
  const hit=window.ECO_OFFLINE[key];
  if(hit&&hit.name)best={eco:hit.eco||'',name:hit.name,ply:i+1};
 }
 return best;
}
/* Wspólny throttle + retry dla Lichess Opening Explorer:
   429 — do 3 prób z rosnącym opóźnieniem, 401/403 — natychmiastowy zwrot,
   brak internetu — 3 próby, potem TypeError (elegancko obsłużony przez wywołujących).
   260 ms odstępu między startami zapytań pilnuje kolejka explorerSlot (działa też przy równoległych wywołaniach). */
let explorerLastAt=0,explorerSlotP=Promise.resolve();
function explorerAbortError(){const e=new Error('aborted');e.name='AbortError';return e}
function explorerDelay(ms,signal){
 if(!(ms>0)){if(signal&&signal.aborted)return Promise.reject(explorerAbortError());return Promise.resolve()}
 return new Promise((res,rej)=>{
  if(signal&&signal.aborted){rej(explorerAbortError());return}
  const onAbort=()=>{clearTimeout(t);rej(explorerAbortError())};
  const t=setTimeout(()=>{if(signal)signal.removeEventListener('abort',onAbort);res()},ms);
  if(signal)signal.addEventListener('abort',onAbort,{once:true});
 });
}
function explorerSlot(signal){
 const p=explorerSlotP.then(async()=>{
  if(signal&&signal.aborted)throw explorerAbortError();
  const wait=Math.max(0,explorerLastAt+260-Date.now());
  if(wait>0)await explorerDelay(wait,signal);
  if(signal&&signal.aborted)throw explorerAbortError();
  explorerLastAt=Date.now();
 });
 explorerSlotP=p.catch(()=>0);
 return p;
}
async function explorerFetch(url,headers,opts){
 /* Eksplorator Lichess wymaga tokenu: bez tokenu (lub bez internetu) nie wysyłamy zbędnych zapytań */
 if(!(headers&&headers.Authorization))return new Response('',{status:401,statusText:'Brak tokenu Lichess'});
 if(navigator.onLine===false)throw new TypeError('offline');
 const signal=opts&&opts.signal;
 if(signal&&signal.aborted)throw explorerAbortError();
 let lastErr=null;
 for(let attempt=0;attempt<3;attempt++){
  await explorerSlot(signal);
  try{
   const r=await fetch(url,{headers,signal:signal||undefined});
   if(r.status===429&&attempt<2){await explorerDelay(1500*(attempt+1),signal);continue}
   return r;
  }catch(e){
   if(signal&&signal.aborted)throw explorerAbortError();
   lastErr=e;
   if(attempt<2)await explorerDelay(600*(attempt+1),signal);
  }
 }
 throw lastErr||new TypeError('network');
}
function bookFenPos(fen){
 if(BOOK_AUTH)return Promise.resolve(null);
 if(Object.prototype.hasOwnProperty.call(BOOK,fen))return Promise.resolve(BOOK[fen]);
 if(BOOK_PEND[fen])return BOOK_PEND[fen];
 const p=bookSlot().then(async()=>{
  if(BOOK_AUTH)return null;
  if(Object.prototype.hasOwnProperty.call(BOOK,fen))return BOOK[fen];
  const t=$('#tok').value.trim();
  const headers=t?{Authorization:'Bearer '+t}:{};
  /* Równolegle: baza amatorska Lichess (speeds/ratings) + baza mistrzowska (masters) */
  const url=s=>`https://explorer.lichess.org/${s}?variant=standard${s==='lichess'?`&speeds=blitz,rapid,classical&ratings=${rat().join(',')}`:''}&moves=12&topGames=0&recentGames=0&fen=${encodeURIComponent(fen)}`;
  try{
   const[r1,r2]=await Promise.all([explorerFetch(url('lichess'),headers),explorerFetch(url('masters'),headers)]);
   if(r1.status==401||r1.status==403||r2.status==401||r2.status==403){BOOK_AUTH=true;BOOK[fen]=null;return null}
   let j1=null,j2=null;
   try{if(r1.ok)j1=await r1.json()}catch(e){}
   try{if(r2.ok)j2=await r2.json()}catch(e){}
   if(!j1&&!j2){BOOK[fen]=null;return null}
   const ucis=new Set(),sans=new Set();
   [(j1&&j1.moves)||[],(j2&&j2.moves)||[]].forEach(list=>list.forEach(m=>{if(m.uci)ucis.add(m.uci);if(m.san)sans.add(m.san)}));
   const o1=j1&&j1.opening,o2=j2&&j2.opening,op=(o1&&o1.name)?o1:((o2&&o2.name)?o2:null);
   const entry={ucis,sans,opening:op?{eco:op.eco||'',name:op.name}:null};
   BOOK[fen]=entry;capCache(BOOK);return entry;
  }catch(e){
   if(e instanceof TypeError)delete BOOK[fen];else BOOK[fen]=null;
   return null;
  }
 }).finally(()=>{if(BOOK_PEND[fen]===p)delete BOOK_PEND[fen];bookSlotFree()});
 BOOK_PEND[fen]=p;
 return p;
}
/* Prefiks książki dla pierwszych 20 półruchów (+ pozycja po 20. półruchu dla nazwy debiutu) */
function prefetchBook(){
 if(!S.moves.length)return Promise.resolve([]);
 const max=Math.min(20,S.moves.length),fens=S.fens.slice(0,max+1);
 return Promise.all(fens.map(f=>bookFenPos(f)));
}
function popular(fen){
 const k=pk(fen);if(EX[k])return Promise.resolve(EX[k]);if(PEND[k])return PEND[k].promise;
 const ctrl=new AbortController();
 const entry={ctrl,promise:null};
 entry.promise=fq=fq.catch(()=>0).then(async()=>{
  if(ctrl.signal.aborted)throw explorerAbortError();
  const t=$('#tok').value.trim(),r=await explorerFetch(`https://explorer.lichess.org/lichess?variant=standard&speeds=blitz,rapid,classical&ratings=${rat().join(',')}&moves=3&topGames=0&recentGames=0&fen=${encodeURIComponent(fen)}`,t?{Authorization:'Bearer '+t}:{},{signal:ctrl.signal});
  if(ctrl.signal.aborted)throw explorerAbortError();
  if(r.status==401||r.status==403)throw new Error('auth');if(!r.ok)throw new Error('HTTP '+r.status);
  const j=await r.json(),tot=Math.max(1,j.white+j.draws+j.black);
  OPEN[k]=normOpening(j.opening);
  const curOp=OPEN[k];
  const base=(j.moves||[]).slice(0,3).map(m=>{
   const g=new Chess(fen),x=g.move(m.san);if(!x)return null;
   const n=Math.max(1,m.white+m.draws+m.black);
   return{san:x.san,from:x.from,to:x.to,mv:x,n,share:n/tot*100,w:m.white/n*100,d:m.draws/n*100,b:m.black/n*100,
    fenAfter:g.fen(),_moveOpening:normOpening(m.opening),opening:null};
  }).filter(Boolean);
  /* Docelowy debiut dla każdego z top 3 ruchów: m.opening -> BOOK[fenPoRuchu] (bookFenPos) -> aktualne j.opening */
  await Promise.all(base.map(async l=>{
   let op=l._moveOpening||null;
   if(!op&&!ctrl.signal.aborted){
    try{const bd=await bookFenPos(l.fenAfter);const bo=bd&&normOpening(bd.opening);if(bo)op=bo}catch(e){}
   }
   l.opening=op||curOp||null;
   delete l._moveOpening;
  }));
  if(ctrl.signal.aborted)throw explorerAbortError();
  return EX[k]=base;
 }).finally(()=>{if(PEND[k]===entry)delete PEND[k];capCache(EX);capCache(OPEN)});
 PEND[k]=entry;
 return entry.promise;
}
function cancelPopular(fen){
 const k=pk(fen),p=PEND[k];
 if(p&&p.ctrl&&!p.ctrl.signal.aborted){p.ctrl.abort();if(PEND[k]===p)delete PEND[k]}
}
let popCurFen=null,popNextTimer=null,popNextFen=null;
/* Panel „Najpopularniejsze ruchy” jest zwijany; domyślnie zwinięty, wybór użytkownika zapisany (tp_pop_open) */
let popOpen=LS.get('tp_pop_open',false)===true;
function setPopOpen(open,save){
 popOpen=!!open;
 const box=$('#pop'),body=$('#popBody'),btn=$('#popToggle');
 if(box)box.classList.toggle('open',popOpen);
 if(btn)btn.setAttribute('aria-expanded',String(popOpen));
 if(body)body.hidden=!popOpen;
 if(save)LS.set('tp_pop_open',popOpen);
 if(popOpen){
  popHtml='';bookPopHtml='';
  if(body)body.innerHTML='';
  cancelNextPopPrefetch();
  if(!S.prev&&!PEEK.data)draw();
 }else{
  cancelNextPopPrefetch();
  if(box){box.classList.remove('ld');box.scrollTop=0}
 }
}
function cancelNextPopPrefetch(exceptFen){
 if(popNextTimer){clearTimeout(popNextTimer);popNextTimer=null}
 if(popNextFen&&popNextFen!==exceptFen)cancelPopular(popNextFen);
 popNextFen=null;
}
/* Prefetch następnej pozycji z debounce 250 ms — przerwany, gdy zmieni się bieżąca pozycja */
function scheduleNextPopPrefetch(fen){
 if(!(S.mode==='view'&&curFen()===fen))return;
 const nf=S.fens[S.ply+1];
 if(!nf){cancelNextPopPrefetch();return}
 const nk=pk(nf);
 if(EX[nk]||EXE[nk]){cancelNextPopPrefetch();return}
 if(popNextFen===nf&&(popNextTimer||PEND[nk]))return;
 cancelNextPopPrefetch();
 if(PEND[nk])return;
 popNextFen=nf;
 popNextTimer=setTimeout(()=>{
  popNextTimer=null;
  if(popNextFen!==nf)return;
  if(!(S.mode==='view'&&curFen()===fen&&S.fens[S.ply+1]===nf)){popNextFen=null;return}
  popular(nf).then(()=>{if(popNextFen===nf)popNextFen=null}).catch(()=>{if(popNextFen===nf)popNextFen=null});
 },250);
}
function ensurePop(V){
 const box=$('#pop'),fen=V.fen,k=pk(fen);
 if(curFen()!==fen)return;
 box.hidden=false;
 if(!popOpen){
  /* Zwinięty panel nie pobiera i nie przerysowuje tabeli — brak migotania przy zmianie ruchu */
  cancelNextPopPrefetch();box.classList.remove('ld');
  const t=$('#popTitle');if(t)t.textContent=`Najpopularniejsze ruchy — gracze Elo ${rat()[0]}+ (Lichess)`;
  return;
 }
 if(popCurFen!==fen){
  const old=popCurFen;
  cancelNextPopPrefetch(fen);
  if(old&&old!==fen)cancelPopular(old);
  popCurFen=fen;
 }
 if(EX[k]){box.classList.remove('ld');renderPop(fen);scheduleNextPopPrefetch(fen);return}
 if(EXE[k]){box.classList.remove('ld');renderPop(fen);return}
 box.classList.add('ld');
 popular(fen).then(()=>{if(popOpen&&!S.prev&&curFen()===fen)draw()}).catch(e=>{
  if(e&&e.name==='AbortError')return;
  EXE[k]=e.message=='auth'?'Eksplorator Lichess wymaga tokenu: wygeneruj go na lichess.org/account/oauth/token (bez uprawnień) i wklej w pole obok suwaka Elo.':e instanceof TypeError?'Nie udało się połączyć z explorer.lichess.org.':'Błąd eksploratora: '+e.message;
  if(popOpen&&!S.prev&&curFen()===fen)draw();
 });
}
let popHtml='',bookPopHtml='';
function popInfoList(fen,l){
 let res=null;try{res=info(fen,l.mv)}catch(e){}
 return res&&res.t&&res.t.length?res.t.slice():[TL_INFO_FALLBACK];
}
function popRowSummaryHtml(fen,l,i,curOp,extraClass){
 const list=popInfoList(fen,l),first=list[0]||TL_INFO_FALLBACK;
 const tOp=l.opening||curOp;
 const desc=transitionInfoHtml(tOp,curOp);
 const det='<ul class="det-list">'+list.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>'+
  `<div class="det-open"><b>Przejście debiutowe:</b> ${tOp&&tOp.name?desc:'Kontynuuje linię książkową (brak nazwy debiutu w bazie)'}</div>`+
  `<div class="det-open">Udział: ${l.share.toFixed(0)}% · ${l.n.toLocaleString('pl-PL')} partii (B ${l.w.toFixed(0)}% / R ${l.d.toFixed(0)}% / C ${l.b.toFixed(0)}%)</div>`;
 return `<div class="pop-sum"><span class="tl-tag" style="background:#a88865;color:#14171a">📖 Książkowy</span><span class="mu">B ${l.w.toFixed(0)}% / R ${l.d.toFixed(0)}% / C ${l.b.toFixed(0)}%</span><span class="pop-first">Skutki taktyczne: ${esc(first)}</span></div>`+
  `<details class="more-det"><summary>Szczegóły</summary><div class="det-body">${det}</div></details>`;
}
function renderBookPop(fen){
 const L=EX[pk(fen)]||[],k=pk(fen),curOp=OPEN[k]||null;
 const title=$('#popTitle');if(title)title.textContent=`3 ruchy książkowe — gracze Elo ${rat()[0]}+ (Lichess)`;
 let h=`<div class="mu small">Kliknij linię, aby zobaczyć pozycję po ruchu wraz z zagrożeniami (czerwone: atak lub związanie, niebieskie: obrona).</div>`;
 if(!L.length){const isEmpty=Object.prototype.hasOwnProperty.call(EX,k)&&Array.isArray(EX[k])&&EX[k].length===0&&!EXE[k];h+=`<p class="mu" style="margin:8px 0 0">${esc(EXE[k]||(isEmpty?'Poza teorią — brak ruchów książkowych w bazie dla tej pozycji':'Pobieram ruchy książkowe…'))}</p>`;if(isEmpty&&S.open&&S.open.showBook)msg('Poza teorią — brak ruchów książkowych w bazie dla tej pozycji.');}
 L.forEach((l,i)=>{
  h+=`<div class="hint pv bookhint" data-i="${i}"><span class="num" style="background:${BCOL[i%3]};color:${i===2?'#fff':'#14171a'}">${i+1}</span><b>${l.san}</b><span>${l.share.toFixed(0)}% · ${l.n.toLocaleString('pl-PL')} partii</span>${popRowSummaryHtml(fen,l,i,curOp,'bookhint')}</div>`;
 });
 if(h!==bookPopHtml){const _pb=$('#popBody');if(!_pb)return;const _op=captureDetailsOpen(_pb);bookPopHtml=h;_pb.innerHTML=h;restoreDetailsOpen(_pb,_op)}
}
function ensureBookPop(fen){
 const box=$('#pop'),k=pk(fen);box.hidden=false;
 if(!popOpen){
  box.classList.remove('ld');
  const t=$('#popTitle');if(t)t.textContent=`3 ruchy książkowe — gracze Elo ${rat()[0]}+ (Lichess)`;
  return;
 }
 if(EX[k]){box.classList.remove('ld');renderBookPop(fen);return}
 if(EXE[k]){box.classList.remove('ld');renderBookPop(fen);return}
 box.classList.add('ld');renderBookPop(fen);
 popular(fen).then(()=>{if(popOpen&&S.mode==='openings'&&S.open&&S.open.showBook&&curFen()===fen)draw()}).catch(e=>{
  if(e&&e.name==='AbortError')return;
  EXE[k]=e.message=='auth'?'Eksplorator Lichess wymaga tokenu: wygeneruj go na lichess.org/account/oauth/token (bez uprawnień) i wklej w pole obok suwaka Elo.':e instanceof TypeError?'Nie udało się połączyć z explorer.lichess.org.':'Błąd eksploratora: '+e.message;
  if(popOpen&&S.mode==='openings'&&S.open&&S.open.showBook&&curFen()===fen)draw();
 });
}
function renderPop(fen){
 const L=EX[pk(fen)]||[],k=pk(fen),curOp=OPEN[k]||null,nx=S.mode=='view'?S.moves[S.ply]:null,lm=S.mode=='view'&&S.ply?S.moves[S.ply-1]:null,c=lm&&S.cls[S.ply-1];
 const title=$('#popTitle');if(title)title.textContent=`Najpopularniejsze ruchy — gracze Elo ${rat()[0]}+ (Lichess)`;
 let h=`<div class="mu small">Kliknij linię, aby zobaczyć pozycję po ruchu wraz z zagrożeniami (czerwone: atak lub związanie, niebieskie: obrona).</div>`;
 if(!L.length){
  const off=S.mode==='view'?ecoOfflineLookup(S.moves,S.ply):null;
  h+=`<p class="mu" style="margin:8px 0 0">${esc(EXE[k]||(off?`Debiut (słownik offline): ${off.eco} — ${off.name}`:'Brak danych dla tej pozycji — jesteś już poza teorią.'))}</p>`;
 }
 h+=L.map((l,i)=>`<div class="hint pv" data-i="${i}"><span class="num" style="background:${PCOL[i]}">${i+1}</span><b>${l.san}</b><span>${l.share.toFixed(0)}% · ${l.n.toLocaleString('pl-PL')} partii</span>${nx&&nx.san==l.san?'<span class="star">zagrano w tej partii</span>':''}${popRowSummaryHtml(fen,l,i,curOp,'')}</div>`).join('');
 if(nx&&L.length&&!L.some(l=>l.san==nx.san))h+=`<p class="mu" style="margin:6px 0 0">W partii zagrano ${nx.san} — poza top 3.</p>`;
 if(h!==popHtml){const _pp=$('#popBody');if(!_pp)return;const _op=captureDetailsOpen(_pp);popHtml=h;_pp.innerHTML=h;restoreDetailsOpen(_pp,_op)}
}
$('#pop').onclick=e=>{if(e.target.closest('.more-det'))return;const r=e.target.closest('.pv');if(!r)return;const fen=curFen(),l=(EX[pk(fen)]||[])[+r.dataset.i];if(!l)return;
 if(S.prev&&S.prev.idx==r.dataset.i){S.prev=null}else{const ii=info(fen,l.mv);S.prev={fen:ii.fen,last:[ii.from,ii.to],arrows:ii.a,idx:r.dataset.i}}S.sel=null;closePromo();draw()};
(function initPopPanel(){
 const box=$('#pop'),body=$('#popBody'),btn=$('#popToggle');
 if(body)body.hidden=!popOpen;
 if(box)box.classList.toggle('open',popOpen);
 if(btn){
  btn.setAttribute('aria-expanded',String(popOpen));
  btn.onclick=e=>{e.preventDefault();e.stopPropagation();setPopOpen(!popOpen,true)};
 }
})();

/* =====================================================================
   Plansza: stały DOM, rysowanie różnicowe, współrzędne, ikonki, strzałki
   ===================================================================== */
const SQE={},SC={};let ovBHtml='',ovTHtml='',boardFocusSq='e2';
(function(){
 const fr=document.createDocumentFragment();
 for(let r=1;r<=8;r++)for(let f=0;f<8;f++){const d=document.createElement('div'),sq=FILES[f]+r;d.dataset.sq=sq;d.dataset.base=(r+f)%2?'d':'l';SQE[sq]=d;fr.append(d)}
 BD.append(fr);
 BD.setAttribute('role','grid');BD.setAttribute('aria-label','Szachownica');
 /* ovB: trzon strzałki nad figurami; ovT: grot + etykieta nad figurami (ponad trzonem) — obie warstwy z-index 3 */
 BD.insertAdjacentHTML('beforeend','<svg id="ovB" viewBox="0 0 800 800"></svg><svg id="ovT" viewBox="0 0 800 800"></svg>');
})();
BD.addEventListener('focusin',e=>{const q=e.target&&e.target.closest?e.target.closest('.sq'):null;if(q)boardFocusSq=q.dataset.sq});
function boardFocusTarget(sq,key){
 let f=FILES.indexOf(sq[0]),r=+sq[1]-1;
 if(key==='ArrowLeft'){if(S.flip)f++;else f--}
 else if(key==='ArrowRight'){if(S.flip)f--;else f++}
 else if(key==='ArrowUp'){if(S.flip)r--;else r++}
 else if(key==='ArrowDown'){if(S.flip)r++;else r--}
 else return null;
 if(f<0||f>7||r<0||r>7)return null;
 return FILES[f]+(r+1);
}
function focusBoardSquare(sq){
 const d=SQE[sq];if(!d)return;
 boardFocusSq=sq;
 for(const s in SQE){const x=SQE[s];if(x!==d&&x.tabIndex===0)x.tabIndex=-1}
 if(d.tabIndex!==0)d.tabIndex=0;
 try{d.focus({preventScroll:true})}catch(e){d.focus()}
}
function curOpenFen(){const o=S.open;if(!o)return START;return o.tried?o.tried.fen:(o.fens&&o.fens.length?o.fens[o.fens.length-1]:START)}
function curFen(){
 if(S.mode=='play')return P.fen();
 if(S.mode=='retry'){
  const r=S.retry,i=r.list[r.pos];
  if(r.badAnim&&r.badAnim.idx>0&&r.badAnim.steps&&r.badAnim.steps[r.badAnim.idx])return r.badAnim.steps[r.badAnim.idx].fen;
  if(r.cont&&r.cont.active)return r.cont.fen;
  if(r.anim&&r.anim.idx>0&&r.anim.steps&&r.anim.steps[r.anim.idx])return r.anim.steps[r.anim.idx].fen;
  if(r.show&&!r.solved)return S.fens[i];
  if(r.done&&r.solved&&r.fenAfter)return r.fenAfter;
  if(r.tried)return r.tried.fen;
  return S.fens[i];
 }
 if(S.mode=='openings')return curOpenFen();
 return S.fens[S.ply];
}
/* Strzałki ataków/obron/wiązań liczone na bieżąco z AKTUALNEJ pozycji dla figury, która wykonała ostatni ruch.
   Dzięki temu po ruchu przeciwnika linie ataku się aktualizują (znikają, gdy cel uciekł, i wskazują nowe cele). */
function liveSituationArrows(fen,from,to,color){
 const out=[];let g;try{g=new Chess(fen)}catch(e){return out}
 const B=bmap(g),p=B[to];if(!p||p.color!==color)return out;
 const opp=color==='w'?'b':'w',ks=Object.keys(B);
 const hit=new Set();ks.forEach(s=>{if(B[s].color===opp)reach(B,s).forEach(x=>hit.add(x))});
 const att=reach(B,to);
 att.filter(s=>B[s]&&B[s].color===opp&&B[s].type!=='k'&&(!hit.has(s)||VAL[B[s].type]>VAL[p.type]))
  .forEach(s=>out.push([to,s,'#e5484d',null,'threats',0.92,'attack']));
 att.filter(s=>B[s]&&B[s].color===color&&s!==to&&B[s].type!=='k'&&hit.has(s))
  .forEach(s=>out.push([to,s,'#3B82F6',null,'threats',0.92,'defense']));
 if('brq'.includes(p.type)){const f0=to.charCodeAt(0)-97,r0=+to[1]-1;
  (p.type==='r'?DR_R:p.type==='b'?DR_B:[...DR_R,...DR_B]).forEach(([da,db])=>{let x=f0+da,y=r0+db,first=null;
   while(x>=0&&x<8&&y>=0&&y<8){const s=sqn(x,y),q=B[s];if(q){if(!first){if(q.color===color)break;first=s}
    else{if(q.color!==color){const F=B[first];
     if((q.type==='k'||VAL[q.type]>VAL[F.type])&&hasOffLineMove(fen,first,to,s))out.push([to,first,'#e5484d',null,'threats',0.92,'pin']);
    }break}}x+=da;y+=db}})}
 return out;
}
function anaCp(a){return a&&!a.error&&Number.isFinite(a.cp)?a.cp:null}
const TL_BADGE_MAP={book:'book',side:'good',good:'good',best:'best',excellent:'excellent',inaccuracy:'inaccuracy',mistake:'mistake',blunder:'blunder'};
function tlMyBadge(tl){
 const my=tl&&tl.my;if(!my||!my.to||!my.status||my.status==='pending')return null;
 return{sq:my.to,c:TL_BADGE_MAP[my.status]||'good'};
}
function curView(){
 if(PEEK.data)return{fen:PEEK.data.fen,last:PEEK.data.last,arrows:PEEK.data.arrows.slice(),cp:null,badge:null};
 if(S.prev)return{fen:S.prev.fen,last:S.prev.last,arrows:S.prev.arrows,cp:null,badge:null};
 if(S.mode=='play'){
  const hist=PL&&Array.isArray(PL.hist)?PL.hist:[];
  const h=hist.length?hist[hist.length-1]:null;
  const on=aidsOn();
  /* Kopia tablicy strzałek — do cached info.a dopisujemy strzałkę silnika tylko w lokalnej kopii */
  const arr=h&&on?info(PL.fens[PL.fens.length-2],h).a.slice():[];
  return{fen:P.fen(),last:h?[h.from,h.to]:[],arrows:arr,cp:on?PL.cp:null,badge:on?tlMyBadge(PL.tl):null};
 }
 if(S.mode=='retry'){
  const r=S.retry,i=r.list[r.pos],c=S.cls[i],b=c.best,ms=S.moves[i],arr=[],tr=r.tried||null;
  /* Animacja „Pokaż kontynuację złego ruchu” */
  if(r.badAnim&&r.badAnim.idx>0&&r.badAnim.steps&&r.badAnim.steps[r.badAnim.idx]){
   const st=r.badAnim.steps[r.badAnim.idx];
   return{fen:st.fen,last:st.last||[],arrows:[],hl:[],cp:null,badge:st.badge||null};
  }
  /* Kontynuacja po dobrym ruchu: gracz rozgrywa 2–3 ruchy z silnikiem */
  if(r.cont&&r.cont.active){
   const co=r.cont,lm=co.moves&&co.moves.length?co.moves[co.moves.length-1]:null;
   const la=lm?liveSituationArrows(co.fen,lm.from,lm.to,lm.color):[];
   if(co.hintStep>=3&&co.hintMove&&co.hintMove.length>=4)la.push([co.hintMove.slice(0,2),co.hintMove.slice(2,4),'#7fb069',null,'engine',0.9,'engine']);
   return{fen:co.fen,last:co.last?[co.last.from,co.last.to]:[],arrows:la,hl:co.hint?[co.hint]:[],cp:co.cp!=null?co.cp:null,badge:tlMyBadge(r.tl),wrong:co.badMove?[co.badMove.from,co.badMove.to]:[]};
  }
  /* Trwa animacja „Pokaż kontynuację” — pokazujemy kolejne pozycje wariantu silnika */
  if(r.anim&&r.anim.idx>0&&r.anim.steps&&r.anim.steps[r.anim.idx]){
   const st=r.anim.steps[r.anim.idx];
   return{fen:st.fen,last:st.last||[],arrows:[],hl:[],cp:r.doneCp!=null?r.doneCp:anaCp(S.ana[i]),badge:null};
  }
  /* Oryginalna strzałka błędu z partii — teraz delikatna (opacity 0.30) */
  if(ms&&ms.from&&ms.to&&!(tr&&tr.from===ms.from&&tr.to===ms.to))arr.push([ms.from,ms.to,'#e5484d',null,'blunder',0.30,'blunder']);
  /* Strzałka ostatnio przetestowanego przez użytkownika ruchu: zielona <= 5%, pomarańczowo-czerwona > 5% */
  if(tr&&tr.from&&tr.to)arr.push([tr.from,tr.to,tr.loss<=5?'#7fb069':'#e8663d',null,'tried',0.92,'tried']);
  /* Zielona strzałka rozwiązania po znalezieniu najlepszego ruchu lub po odsłonięciu rozwiązania */
  if(b&&(r.show||(r.done&&!r.contDone)))arr.push([b.slice(0,2),b.slice(2,4),'#7fb069',null,'engine',0.96,'engine']);
  let fen=S.fens[i],last=[],badge=null;
  if(r.show&&!r.solved){fen=S.fens[i];last=[];}
  else if(r.done&&r.solved&&r.fenAfter){fen=r.fenAfter;last=r.lastFrom?[r.lastFrom,r.lastTo]:[];}
  else if(tr){fen=tr.fen;last=[tr.from,tr.to];}
  if(tr)badge={sq:tr.to,c:tr.cls};
  else if(r.done&&r.solved&&r.fenAfter)badge=tlMyBadge(r.tl)||(ms&&ms.to?{sq:ms.to,c:c.c}:null);
  else if(ms&&ms.to)badge={sq:ms.to,c:c.c};
  if(r.hintStep>=3&&r.hint&&b&&!r.done&&!r.show&&!tr)arr.push([b.slice(0,2),b.slice(2,4),'#7fb069',null,'engine',0.9,'engine']);
  const hl=(r.hint&&!r.done&&!r.show&&!tr)?[r.hint]:[];
  const cp=r.done?(r.doneCp!=null?r.doneCp:anaCp(S.ana[i])):(tr&&tr.cp!=null?tr.cp:anaCp(S.ana[i]));
  const wrong=tr&&['inaccuracy','mistake','blunder'].includes(tr.cls)?[tr.from,tr.to]:[];
  return{fen,last,arrows:arr,hl,cp,badge,wrong};
 }
 if(S.mode=='openings'){
  const o=S.open;if(!o)return{fen:START,last:[],arrows:[],cp:null,badge:null};
  if(o.tried)return{fen:o.tried.fen,last:[o.tried.from,o.tried.to],arrows:[],cp:null,badge:null};
  const lm=o.moves[o.moves.length-1],arr=[],quizOn=quizModeOn();
  /* Strzałki info(): domyślnie tylko ostatni ruch; z opcją „obu stron” łączymy oba ostatnie posunięcia */
  const tl=o.tl;
  if(tl){
   const keepBoth=!!($('#keepBothArrows')&&$('#keepBothArrows').checked);
   const curF=o.fens[o.fens.length-1];
   /* Linie ataku/obrony liczone na bieżąco z aktualnej pozycji — aktualizują się po każdym ruchu */
   const myA=tl.my?liveSituationArrows(curF,tl.my.from,tl.my.to,tl.my.color):[];
   const oppA=tl.opp?liveSituationArrows(curF,tl.opp.from,tl.opp.to,tl.opp.color):[];
   if(keepBoth&&(myA.length||oppA.length)){
    myA.forEach(a=>arr.push([a[0],a[1],a[2],a[3],'openings',a[5],a[6]]));
    oppA.forEach(a=>arr.push([a[0],a[1],a[2],a[3],'openings',a[5],a[6]]));
   }else{
    const ent=oppA.length?tl.opp:(myA.length?tl.my:null);
    if(ent)arr.push(...ent.infoArrows);
   }
  }
  /* Nauka przez nauczkę: czerwona strzałka najlepszej odpowiedzi przeciwnika (refuteMove) */
  if(o.lesson&&o.lesson.refute&&!o.lesson.continued&&!quizOn)arr.push([o.lesson.refute.from,o.lesson.refute.to,'#e5484d',null,'openings',0.92,'attack']);
  /* Delikatna zielona linia lepszego ruchu przy błędzie (opcja #openShowBetter) — obok czerwonej strzałki odpowiedzi */
  if(o.lesson&&!quizOn&&$('#openShowBetter')&&$('#openShowBetter').checked){
   const u=o.lesson.expUci||o.lesson.bestUci;
   if(u&&u.length>=4)arr.push([u.slice(0,2),u.slice(2,4),'#7fb069',null,'openings',0.58,'openBetter']);
  }
  /* PR-11: strzałka reakcji na możliwy błąd przeciwnika dopiero po rozwinięciu sekcji (nigdy w Teście Wiedzy) */
  if(!o.study&&!quizOn&&o.oppErr&&o.oppErr.kind==='book'&&o.oppErrOpen){
   arr.push([o.oppErr.yFrom,o.oppErr.yTo,'#7fb069',null,'openings',0.78,'study']);
  }
  /* Strzałki [%cal] i podświetlenia [%csl] autora kursu (ukryte w Teście Wiedzy przed ruchem) */
  let hl=null;
  if(o.study&&lm&&!quizOn){
   if(lm.cal&&lm.cal.length)lm.cal.forEach(a=>arr.push([a[0],a[1],a[2],null,'openings',0.55,'study']));
   if(lm.csl&&lm.csl.length)hl=lm.csl.map(c=>c[0]);
  }
  /* Wskazówka trenera: etap 2 podświetla pole startowe, etap 3 rysuje zielone strzałki idei */
  if(o.study&&!quizOn&&(o.hintStep||0)>=2&&!o.finished){
   const hx=expectedStudyMove(o);
   if(hx&&hx.color===o.col)hl=(hl||[]).concat([hx.from]);
  }
  if(o.ideaArrows&&o.ideaArrows.length&&!quizOn&&(o.hintStep||0)>=3)o.ideaArrows.forEach(a=>arr.push(a));
  /* Tryb Nauki: trener od razu podświetla figurę i rysuje strzałkę z ruchem (bez pytania i podpowiedzi) */
  if(o.study&&!quizOn&&!o.preview&&studyMode()==='learn'&&!o.finished&&!o.busy&&!o.tried&&!o.pendingReply){
   const hx=expectedStudyMove(o);
   if(hx&&hx.color===o.col){
    hl=(hl||[]).concat([hx.from]);
    const u=hx.from+hx.to+(hx.promotion||'');
    arr.push([hx.from,hx.to,'#7fb069',null,'openings',0.85,'study']);
    if(hx.cal&&hx.cal.length)hx.cal.forEach(a=>arr.push([a[0],a[1],'#7fb069',null,'openings',0.5,'study']));
   }
  }
  /* Trwała ocena ostatniego ruchu gracza — pozostaje też po automatycznej odpowiedzi przeciwnika */
  let badge=null;
  if(tl&&tl.my&&tl.my.to&&tl.my.status&&tl.my.status!=='pending'){
   const map={book:'book',side:'good',good:'good',best:'best',excellent:'excellent',inaccuracy:'inaccuracy',mistake:'mistake',blunder:'blunder'};
   badge={sq:tl.my.to,c:map[tl.my.status]||'good'};
  }else if(lm&&lm.byUser&&lm.book){badge={sq:lm.to,c:'book'}}
  return{fen:o.fens[o.fens.length-1],last:lm?[lm.from,lm.to]:[],arrows:arr,hl,cp:o.lesson&&o.lesson.cpAfter!=null?o.lesson.cpAfter:(o.cps&&o.cps.length?o.cps[o.cps.length-1]:0),badge};
 }
 const i=S.ply-1,m=i>=0?S.moves[i]:null,c=m?S.cls[i]:null,arr=[];
 const showEng=analysisLinesVisible();
 const addBest=uci=>{if(uci&&showEng)arr.push([uci.slice(0,2),uci.slice(2,4),'#7fb069',null,'engine',0.96,'engine'])};
 if(m){
  arr.push(...info(S.fens[i],m).a);
  /* Lepszy ruch silnika dla poprzedniego posunięcia — tylko w zakładce Analiza */
  if(c&&c.best&&c.u!==c.best)addBest(c.best);
 }
 /* Linie silnika: 1 lub 3 wg ustawienia MultiPV — tylko w zakładce Analiza (przeanalizowana partia) */
 if(showEng){
  const an=S.ana[S.ply],lines=(an&&an.lines)||[];
  const maxLines=S.engMpv===3?3:1;
  for(let k=0;k<Math.min(maxLines,lines.length);k++){
   const u=lines[k]&&lines[k].pv&&lines[k].pv[0];if(!u)continue;
   arr.push([u.slice(0,2),u.slice(2,4),ENG_LINE_COLS[k],String(k+1),'engine',k===0?0.96:0.45,k===0?'engine':k===1?'engine2':'engine3']);
  }
 }
 const pins=findPins(S.fens[S.ply]);
 const pinRes=PIN_CHK[S.fens[S.ply]];
 for(const pin of pins){
  const isBreak=!!(pinRes&&pinRes.wins&&pinRes.wins.some(w=>w.pin&&w.pin.a.sq===pin.a.sq));
  const col=isBreak?'#d9d26a':'#ef4444';
  arr.push([pin.attacker.sq,pin.a.sq,col,null,'pins',0.95,'attack']);
  arr.push([pin.a.sq,pin.b.sq,col,null,'pins',isBreak?0.62:0.50,'xray']);
 }
 return{fen:S.fens[S.ply],last:m?[m.from,m.to]:[],arrows:arr,cp:anaCp(S.ana[S.ply]),badge:m&&c?{sq:m.to,c:c.c}:null,pins};
}
const xy=sq=>{const f=sq.charCodeAt(0)-97,r=+sq[1]-1;return[(S.flip?7-f:f)*100+50,(S.flip?r:7-r)*100+50]};
/* Strzałka: [from, to, kolor, etykieta, warstwa, opacity, rodzaj, meta?]
   Rodzaje: engine (wyraźna, ciemny obrys), theory (delikatna, numerowana), attack/pin (grube czerwone),
   defense (niebieska #3B82F6), xray (cienka czerwona przerywana), blunder (półprzezroczysta czerwona).
   meta (dla strzałek połączonych o tym samym from->to): {colors:[...], labelColor, rank, count} */
const ARROW_STYLE={
 escape:{w:5,hl:16,hw:9,op:.82,outline:false},
 engine:{w:6,hl:17,hw:9.5,op:.96,outline:true},
 engine2:{w:4.5,hl:17,hw:9.5,op:.96,outline:true},
 engine3:{w:4.5,hl:17,hw:9.5,op:.96,outline:true},
 peek:{w:16,hl:34,hw:19,op:.96,outline:true},
 theory:{w:4.5,hl:15,hw:8.5,op:.42,outline:false},
 attack:{w:5.5,hl:17,hw:9.5,op:.92,outline:false},
 pin:{w:5.5,hl:17,hw:9.5,op:.92,outline:false},
 xray:{w:4.5,hl:15,hw:7.5,op:.55,outline:false,dash:'10 7'},
 defense:{w:5.5,hl:17,hw:9.5,op:.92,outline:false},
 blunder:{w:16,hl:32,hw:17,op:.82,outline:false},
 tried:{w:16,hl:32,hw:17,op:.92,outline:false},
 user:{w:16,hl:32,hw:17,op:.90,outline:false},
 study:{w:5,hl:16,hw:9,op:.55,outline:false},
 openBetter:{w:5,hl:16,hw:9,op:.58,outline:false}
};
const ARROW_RANK={escape:0,defense:0,attack:1,pin:1,xray:1.5,blunder:2,tried:2,theory:3,study:3,openBetter:3,engine:4,engine2:4,engine3:4,user:5,peek:5};
const MERGE_STYLE_PRIORITY={user:6,engine:5,engine2:5,engine3:5,attack:4,pin:4,defense:3,escape:3,tried:2,blunder:2,theory:1,study:1,openBetter:1,xray:1};
function pathLen(pts){let t=0;for(let i=1;i<pts.length;i++)t+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);return t}
function pointOnPath(pts,t){
 const total=pathLen(pts);let d=total*t;
 for(let i=1;i<pts.length;i++){
  const l=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y)||1e-9;
  if(d<=l||i===pts.length-1){const r=Math.max(0,Math.min(1,d/l));return{x:pts[i-1].x+(pts[i].x-pts[i-1].x)*r,y:pts[i-1].y+(pts[i].y-pts[i-1].y)*r}}
  d-=l;
 }
 return pts[pts.length-1];
}
/* Fragment łamanej (prostej lub L) pomiędzy odległościami d0 i d1 mierzonymi wzdłuż ścieżki */
function subPath(pts,d0,d1){
 const total=pathLen(pts);d0=Math.max(0,Math.min(total,d0));d1=Math.max(0,Math.min(total,d1));
 const out=[];if(d1<=d0+0.01)return out;
 let acc=0;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],l=Math.hypot(b.x-a.x,b.y-a.y)||1e-9,s=acc,e=acc+l;
  if(e>d0+1e-6&&s<d1-1e-6){
   const t0=Math.max(0,(d0-s)/l),t1=Math.min(1,(d1-s)/l);
   const p0={x:a.x+(b.x-a.x)*t0,y:a.y+(b.y-a.y)*t0},p1={x:a.x+(b.x-a.x)*t1,y:a.y+(b.y-a.y)*t1};
   if(!out.length)out.push(p0);
   else if(Math.hypot(out[out.length-1].x-p0.x,out[out.length-1].y-p0.y)>0.01)out.push(p0);
   out.push(p1);
  }
  acc=e;
 }
 return out;
}
function arrowOpacity(a){return a[5]==null?(ARROW_STYLE[a[6]]||ARROW_STYLE.theory).op:a[5]}
/* Łączenie aktywnych strzałek o identycznym from->to w jedną wielokolorową (kolory w kolejności pierwotnej) */
function mergeArrows(arr){
 const groups=new Map(),order=[];
 arr.forEach(a=>{const k=a[0]+'>'+a[1];if(!groups.has(k)){groups.set(k,[]);order.push(k)}groups.get(k).push(a)});
 const out=[];
 order.forEach(k=>{
  const g=groups.get(k);
  if(g.length<2){out.push(g[0]);return}
  const colors=g.map(a=>a[2]);
  const labeled=g.find(a=>a[3]);
  let dom=g[0];g.forEach(a=>{if((MERGE_STYLE_PRIORITY[a[6]]||0)>(MERGE_STYLE_PRIORITY[dom[6]]||0))dom=a});
  const op=Math.max(...g.map(arrowOpacity));
  const rmax=Math.max(...g.map(a=>ARROW_RANK[a[6]]??0));
  out.push([dom[0],dom[1],colors[colors.length-1],labeled?labeled[3]:null,dom[4],op,dom[6],
   {colors,labelColor:labeled?labeled[2]:null,rank:rmax,count:g.length}]);
 });
 return out;
}
function arrowSvg(a){
 const[sx,sy]=xy(a[0]),[tx,ty]=xy(a[1]),col=a[2],lb=a[3],kind=a[6]||'theory',cfg=ARROW_STYLE[kind]||ARROW_STYLE.theory,op=arrowOpacity(a),meta=a[7]||null;
 const merged=!!(meta&&meta.colors&&meta.colors.length>1),colors=merged?meta.colors:[col];
 const dx=tx-sx,dy=ty-sy;
 /* Ruch skoczka (wektor 2x1 / 1x2): łamana w kształcie L — 2 pola wzdłuż dłuższej osi, potem 1 pole prostopadle do celu */
 const knight=(Math.abs(dx)==200&&Math.abs(dy)==100)||(Math.abs(dx)==100&&Math.abs(dy)==200);
 let dir,corner=null;
 if(knight){
  if(Math.abs(dy)>Math.abs(dx)){corner={x:sx,y:ty};dir={x:Math.sign(dx),y:0}}
  else{corner={x:tx,y:sy};dir={x:0,y:Math.sign(dy)}}
 }else{const d=Math.hypot(dx,dy)||1;dir={x:dx/d,y:dy/d}}
 const start={x:sx,y:sy},tip={x:tx,y:ty},base={x:tx-dir.x*cfg.hl,y:ty-dir.y*cfg.hl};
 const px=-dir.y,py=dir.x;
 const fullPts=corner?[start,corner,tip]:[start,tip];
 const L=pathLen(fullPts),shaftEnd=Math.max(0,L-cfg.hl);
 const shaftPts=corner?[start,corner,base]:[start,base];
 const ptsAttr=shaftPts.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
 const headPts=`${tx.toFixed(1)},${ty.toFixed(1)} ${(base.x+px*cfg.hw).toFixed(1)},${(base.y+py*cfg.hw).toFixed(1)} ${(base.x-px*cfg.hw).toFixed(1)},${(base.y-py*cfg.hw).toFixed(1)}`;
 const common=`points="${ptsAttr}" fill="none" stroke-linecap="round" stroke-linejoin="round"${cfg.dash?` stroke-dasharray="${cfg.dash}"`:''}`;
 const cls=`arr${merged?' arr-merged':''} arr-${kind}`;
 /* Warstwa trzonu: linia od środka pola startowego, nad figurami (osobna warstwa SVG pod grotem) */
 let b=`<g class="${cls}" opacity="${op}">`;
 if(merged){
  if(cfg.outline)b+=`<polyline ${common} stroke="#0b0f13" stroke-opacity=".62" stroke-width="${cfg.w+5}"/>`;
  const n=colors.length;
  for(let i=0;i<n;i++){
   const from=i/n*L,to=Math.min(shaftEnd,(i+1)/n*L);
   if(to-from<0.05)continue;
   const sub=subPath(fullPts,from,to);if(sub.length<2)continue;
   b+=`<polyline points="${sub.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' ')}" fill="none" stroke="${colors[i]}" stroke-width="${cfg.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  b+='</g>';
 }else{
  if(cfg.outline)b+=`<polyline ${common} stroke="#0b0f13" stroke-opacity=".62" stroke-width="${cfg.w+5}"/>`;
  b+=`<polyline ${common} stroke="${col}" stroke-width="${cfg.w}"/></g>`;
 }
 /* Górna warstwa: grot nad polem docelowym (nad figurami) + opcjonalna okrągła etykieta z numerem */
 const headCol=colors[colors.length-1];
 let t=`<g class="${cls}" opacity="${op}"><polygon points="${headPts}" fill="${headCol}" ${cfg.outline?'stroke="#0b0f13" stroke-opacity=".62" stroke-width="4" stroke-linejoin="round" paint-order="stroke"':'stroke="none"'} /></g>`;
 if(lb){
  /* Przy połączonych strzałkach etykieta zawsze w połowie trasy (0.5); pojedyncza — jak dotychczas (0.55) */
  const lp=pointOnPath(fullPts,merged?0.5:0.55);
  const ring=merged?(meta.labelColor||colors[0]):col;
  t+=`<g class="arr-label" opacity="0.80"><circle cx="${lp.x.toFixed(1)}" cy="${lp.y.toFixed(1)}" r="10.5" fill="#14171a" stroke="${ring}" stroke-width="2.5"/><text x="${lp.x.toFixed(1)}" y="${(lp.y+5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${lb}</text></g>`;
 }
 return{b,t};
}
function badgeHtml(c){
 const k=CL[c];if(!k)return '';
 const two=c==='inaccuracy'||c==='blunder'||c==='brilliant',lite=c==='good',emoji=c==='book';
 return `<b class="badge${two?' two':''}${lite?' lite':''}${emoji?' emoji':''}" style="background:${k[2]};color:${tagColor(c)}" aria-label="${k[1]}">${k[0]}</b>`;
}
function gOf(){if(busy||promo)return null;
 if(S.mode=='play'){if(!P||PL.resigned||P.game_over())return null;if($('#opp').value=='eng'&&P.turn()!=PL.uc)return null;return P}
 if(S.mode=='retry'){
  const r=S.retry;if(r.done||r.show)return null;
  if(r.badAnim)return null;
  if(r.anim&&r.anim.idx>0)return null;
  if(r.tried)return null;
  if(r.cont&&r.cont.active){
   if(!r.cont.waitingUser||r.cont.busy)return null;
   return r.cont.game&&r.cont.game.turn()===r.cont.color?r.cont.game:null;
  }
  return R;
 }
 if(S.mode=='openings'){const o=S.open;if(!o||!o.game||o.busy||o.tried||o.finished||o.preview)return null;if(o.game.game_over())return null;if(o.game.turn()!==o.col)return null;return o.game}
 return new Chess(S.fens[S.ply]);
}

/* Panel „Ostatnia wymiana”: dwie trwałe sekcje (Twój ruch + Odpowiedź przeciwnika) */
function tlFresh(){return{my:null,opp:null}}
function touchTl(owner){if(owner)owner.tlVer=++tlRevision}
function tlId(tl){if(!tl)return 0;let id=TL_IDS.get(tl);if(!id){id=++tlIdSeq;TL_IDS.set(tl,id)}return id}
function getTL(){
 if(S.mode==='play'){if(!PL.tl)PL.tl=tlFresh();return PL.tl}
 if(S.mode==='retry'){if(S.retry){if(!S.retry.tl)S.retry.tl=tlFresh();return S.retry.tl}return null}
 if(S.mode==='openings'){if(S.open){if(!S.open.tl)S.open.tl=tlFresh();return S.open.tl}return null}
 return null;
}
function replyMode(){const el=$('#replyMode');return el&&el.value==='manual'?'manual':'auto'}
const TL_INFO_FALLBACK='spokojny ruch pozycyjny — poprawia ustawienie figur bez bezpośrednich zagrożeń';
function tlInfoData(fen,mv){
 let res=null;try{res=info(fen,mv)}catch(e){}
 const list=res&&res.t&&res.t.length?res.t.slice():[TL_INFO_FALLBACK];
 return{list,text:list.join('; '),arrows:res&&res.a?res.a.slice():[]};
}
function tlInfoText(fen,mv){return tlInfoData(fen,mv).text}
function tlInfoArrows(fen,mv){return tlInfoData(fen,mv).arrows}
function firstTacticText(txt){
 const s=String(txt==null?'':txt).trim();
 if(!s)return TL_INFO_FALLBACK;
 const first=s.split(/\s*;\s*/)[0].trim();
 return first||TL_INFO_FALLBACK;
}
function transitionInfoHtml(tOp,curOp){
 if(!tOp||!tOp.name)return 'Kontynuuje linię książkową (brak nazwy debiutu w bazie)';
 const same=!!(curOp&&curOp.name===tOp.name&&(curOp.eco||'')===(tOp.eco||''));
 return `${same?'Kontynuuje wariant:':'Przechodzi w:'} ${tOp.eco?`<b>${esc(tOp.eco)}</b> `:''}<b>${esc(tOp.name)}</b>`;
}
function tlEntryBase(fenBefore,mvObj,extra){
 const p=(fenBefore||START).split(' '),full=+(p[5]||1)||1,color=(mvObj&&mvObj.color)||p[1]||'w';
 const id=tlInfoData(fenBefore,mvObj);
 const base={san:mvObj.san,from:mvObj.from,to:mvObj.to,color,moveNo:full,
  infoList:id.list,infoText:id.text,infoArrows:id.arrows,fenBefore,fenAfter:''};
 return Object.assign(base,extra||{});
}
function tlMyEntry(fenBefore,mvObj,cpBefore,cpAfter,status,extra){
 const e=tlEntryBase(fenBefore,mvObj,extra);
 e.cpBefore=cpBefore!=null?cpBefore:null;e.cpAfter=cpAfter!=null?cpAfter:null;e.status=status;e.pendingEval=false;return e;
}
function tlOppEntry(fenBefore,mvObj,source,elo,cp,extra){
 const e=tlEntryBase(fenBefore,mvObj,extra);
 e.source=source;e.elo=elo||null;e.cp=cp!=null?cp:null;e.pendingEval=false;return e;
}
function tlStatusInfo(code){
 switch(code){
  case 'pending':return null;
  case 'book':return{text:'📖 Książkowy',bg:'#a88865',fg:'#14171a'};
  case 'side':return{text:'Boczny wariant',bg:'#b08a5a',fg:'#14171a'};
  case 'good':case 'best':case 'excellent':return{text:'✓ Dobry',bg:'#7fb069',fg:'#14171a'};
  case 'inaccuracy':return{text:'?! Niedokładność',bg:'#e6c34a',fg:'#14171a'};
  case 'mistake':return{text:'? Błąd',bg:'#e68a3e',fg:'#14171a'};
  case 'blunder':return{text:'?? Błąd (podstawka)',bg:'#d9534f',fg:'#fff'};
  default:return{text:'✓ Dobry',bg:'#7fb069',fg:'#14171a'};
 }
}
function playStatusFromEval(cpBefore,cpAfter,color){
 if(cpBefore==null||cpAfter==null)return 'good';
 const loss=Math.max(0,mw(cpBefore,color)-mw(cpAfter,color));
 const c=classifyLoss(loss);
 return c==='excellent'?'good':c;
}
function updateTlMyEval(my,cpAfter){
 if(!my)return;
 my.cpAfter=cpAfter!=null?cpAfter:null;my.pendingEval=false;
 if(my.cpBefore!=null)my.status=playStatusFromEval(my.cpBefore,my.cpAfter,my.color);
 touchTl(PL);
}
function tlMoveText(entry){
 if(!entry)return '';
 const n=entry.moveNo||1;
 return entry.color==='w'?`${n}. ${plSan(entry.san)}`:`${n}... ${plSan(entry.san)}`;
}
function tlEvalTxt(cp){return cp==null?'—':evalShort(cp)}
function tlCollapsed(){return LS.get('tp_turnlog_collapsed',false)===true}
function turnLogHtml(collapsible){
 if(!aidsOn())return '';
 const tl=getTL()||tlFresh();
 const modeLbl={play:'Wolny trening',retry:'Powtórka błędu',openings:'Trening otwarć'}[S.mode]||'Trening';
 const my=tl.my,opp=tl.opp;
 const rr=S.retry;
 const rnavLbl=rr&&rr.agg?`Zadanie ${rr.pos+1} / ${rr.list.length}${rr.items&&rr.items[rr.pos]?' · '+esc(RETRY_CATS[rr.items[rr.pos].cat]||''):''}`:(rr?`Błąd ${rr.pos+1} / ${rr.list.length}`:'');
 const nav=(S.mode==='retry'&&rr)?`<div class="retry-nav" aria-label="Nawigacja błędów"><button type="button" data-rnav="first" title="Pierwszy"${rr.pos<=0?' disabled':''}>|&lt;</button><button type="button" data-rnav="prev" title="Poprzedni"${rr.pos<=0?' disabled':''}>&lt;</button><span class="rn-count">${rnavLbl}</span><button type="button" data-rnav="next" title="Następny"${rr.pos>=rr.list.length-1?' disabled':''}>&gt;</button></div>`:'';
 const col=collapsible!==false&&tlCollapsed();
 const head=collapsible===false
  ?`<div class="tl-head"><span class="tl-title">Ostatnia wymiana</span><span class="tl-mode">${esc(modeLbl)}</span></div>`
  :`<button type="button" class="tl-head tl-toggle" data-tl-toggle aria-expanded="${col?'false':'true'}" title="${col?'Rozwiń ostatnią wymianę':'Zwiń ostatnią wymianę'}"><span class="tl-title">Ostatnia wymiana</span><span class="tl-mode">${esc(modeLbl)}</span><span class="tl-caret" aria-hidden="true">▾</span></button>`;
 let h=`${head}${nav}`;
 if(!my&&!opp){
  const m0=S.mode==='openings'&&S.open&&S.open.busy?'Oceniam Twój ruch…':(S.mode==='retry'?'Znajdź lepsze zagranie — Twój ruch pojawi się tutaj.':'Wykonaj ruch — ocena Twojego ruchu i odpowiedź przeciwnika pojawią się tutaj.');
  h+=`<div class="tl-placeholder">${esc(m0)}</div>`;
  return h;
 }
 /* Sekcja 1 — Twój ruch: krótkie podsumowanie + rozwijane szczegóły */
 h+=`<div class="tl-sec my" data-sec="my"${my&&my.fenAfter?` data-fen="${esc(my.fenAfter)}"`:''}><div class="tl-sec-head"><span class="tl-sec-title">Twój ruch</span></div>`;
 if(my){
  const st=my.status?tlStatusInfo(my.status):null;
  const list=my.infoList&&my.infoList.length?my.infoList:(my.infoText?[my.infoText]:[TL_INFO_FALLBACK]);
  const first=list[0]||TL_INFO_FALLBACK,extra=list.slice(1);
  h+='<div class="tl-summary">';
  h+=`<span class="tl-move">${renderInteractiveMoves(tlMoveText(my),my.fenBefore||START)}</span>`;
  if(my.pendingEval)h+='<span class="tl-tag" style="background:#5b6a78;color:#fff">⏳ Ocena…</span>';
  else if(st)h+=`<span class="tl-tag" style="background:${st.bg};color:${st.fg}">${esc(st.text)}</span>`;
  h+=`<span class="tl-eval-mini">${my.cpBefore==null&&!my.pendingEval?`Ocena pozycji: <b>${tlEvalTxt(my.cpAfter)}</b>`:`Ocena: <b>${tlEvalTxt(my.cpBefore)}</b> → <b>${my.pendingEval?'…':tlEvalTxt(my.cpAfter)}</b>`}</span>`;
  h+=`<span class="tl-first">Skutki taktyczne: ${esc(first)}</span>`;
  h+='</div>';
  const myComment=my.comment||my.studyComment||'';
  const myPinBreak=my.pinBreak||'';
  if(myPinBreak)h+=`<div class="pin-break-note">! <b>Wiązanie pozorne</b> – ${esc(myPinBreak.replace(/^Wiązanie pozorne\s*[–-]\s*/,''))}</div>`;
  if(myComment&&!quizModeOn())h+=`<div class="tl-comment"><b>Komentarz autora kursu:</b> ${esc(commentDisplay(myComment))}<span class="tc-src">${commentIsTranslated(myComment)?'tłumaczenie Gemini':'oryginał'}</span></div>`;
  let det='';
  if(myPinBreak)det+=`<div class="det-sec"><div class="pin-break-note">! ${esc(myPinBreak)}</div></div>`;
  if(extra.length)det+=`<div class="det-sec"><b>Dodatkowe skutki taktyczne:</b><ul class="det-list">${extra.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;
  if(my.opening&&my.opening.name)det+=`<div class="det-open det-sec">Przejście debiutowe: ${my.opening.eco?`<b>${esc(my.opening.eco)}</b> `:''}${esc(my.opening.name)}</div>`;
  if(my.pvText)det+=`<div class="det-open det-sec"><b>Wariant główny silnika (PV):</b> ${renderInteractiveMoves(my.pvText,my.fenAfter||my.fenBefore||START)}</div>`;
  if(my.loss!=null)det+=`<div class="det-open det-sec">Strata szans: −${Number(my.loss).toFixed(1)}%</div>`;
  if(det)h+=`<details class="more-det"><summary>Szczegóły</summary><div class="det-body">${det}</div></details>`;
 }else{
  const msg=S.mode==='openings'&&S.open&&S.open.busy?'Oceniam Twój ruch…':(S.mode==='retry'?'Znajdź lepsze zagranie — Twój ruch pojawi się tutaj.':'Wykonaj ruch — pojawi się tutaj.');
  h+=`<div class="tl-placeholder">${esc(msg)}</div>`;
 }
 h+='</div>';
 /* Sekcja 2 — Odpowiedź przeciwnika: krótkie podsumowanie + rozwijane szczegóły */
 h+=`<div class="tl-sec opp" data-sec="opp"${opp&&opp.fenAfter?` data-fen="${esc(opp.fenAfter)}"`:''}><div class="tl-sec-head"><span class="tl-sec-title">Odpowiedź przeciwnika</span></div>`;
 if(opp){
  const list=opp.infoList&&opp.infoList.length?opp.infoList:(opp.infoText?[opp.infoText]:[TL_INFO_FALLBACK]);
  const first=list[0]||TL_INFO_FALLBACK,extra=list.slice(1);
  h+='<div class="tl-summary">';
  h+=`<span class="tl-move">${renderInteractiveMoves(tlMoveText(opp),opp.fenBefore||START)}</span>`;
  h+=`<span class="tl-src">Źródło: ${esc(opp.source)}${opp.elo?` (${opp.elo} Elo)`:''}</span>`;
  h+=`<span class="tl-eval-mini">Ocena pozycji: <b>${opp.pendingEval?'…':tlEvalTxt(opp.cp)}</b></span>`;
  h+=`<span class="tl-first">Skutki taktyczne: ${esc(first)}</span>`;
  h+='</div>';
  const oppPinBreak=opp.pinBreak||'';
  if(oppPinBreak)h+=`<div class="pin-break-note">! <b>Wiązanie pozorne</b> – ${esc(oppPinBreak.replace(/^Wiązanie pozorne\s*[–-]\s*/,''))}</div>`;
  const oppComment=opp.comment||opp.studyComment||'';
  if(oppComment&&!quizModeOn())h+=`<div class="tl-comment"><b>Komentarz autora kursu:</b> ${esc(commentDisplay(oppComment))}<span class="tc-src">${commentIsTranslated(oppComment)?'tłumaczenie Gemini':'oryginał'}</span></div>`;
  let det='';
  if(oppPinBreak)det+=`<div class="det-sec"><div class="pin-break-note">! ${esc(oppPinBreak)}</div></div>`;
  if(extra.length)det+=`<div class="det-sec"><b>Dodatkowe skutki taktyczne:</b><ul class="det-list">${extra.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;
  det+=`<div class="det-sec"><b>Źródło ruchu:</b> ${esc(opp.source)}${opp.elo?` (${opp.elo} Elo)`:''}</div>`;
  if(opp.opening&&opp.opening.name)det+=`<div class="det-open det-sec">Przejście debiutowe: ${opp.opening.eco?`<b>${esc(opp.opening.eco)}</b> `:''}${esc(opp.opening.name)}</div>`;
  if(opp.pvText)det+=`<div class="det-open det-sec"><b>Wariant główny silnika (PV):</b> ${renderInteractiveMoves(opp.pvText,opp.fenAfter||opp.fenBefore||START)}</div>`;
  if(det)h+=`<details class="more-det"><summary>Szczegóły</summary><div class="det-body">${det}</div></details>`;
 }else{
  let ph='Oczekiwanie na odpowiedź przeciwnika…';
  if(S.mode==='retry')ph='Brak automatycznej odpowiedzi — w powtórce ćwiczysz własny ruch.';
  else if(S.mode==='openings'&&S.open&&S.open.lesson&&!S.open.lesson.continued)ph='Kliknij „Graj dalej mimo błędu”, aby zobaczyć zagranie obalające przeciwnika.';
  else if(S.mode==='openings'&&S.open&&S.open.pendingReply)ph='Kliknij planszę (lub „Wykonaj ruch przeciwnika ▶”), aby zobaczyć odpowiedź.';
  else if(S.mode==='play'&&PL&&PL.pendingReply)ph='Kliknij planszę (lub „Wykonaj ruch przeciwnika ▶”), aby zobaczyć odpowiedź silnika.';
  h+=`<div class="tl-placeholder">${esc(ph)}</div>`;
 }
 h+='</div>';
 return h;
}
let tlCacheKey='',tlCacheHtml='';
function turnLogCacheKey(){
 const tl=getTL();
 const owner=S.mode==='play'?PL:S.mode==='retry'?S.retry:S.mode==='openings'?S.open:null;
 let extra='';
 if(S.mode==='retry'&&S.retry)extra='|r'+S.retry.pos+':'+S.retry.list.length+':'+(S.retry.agg?1:0)+':'+(S.retry.items?S.retry.items.length:0);
 else if(S.mode==='openings'&&S.open)extra='|o'+(S.open.busy?1:0)+(S.open.pendingReply?1:0)+(S.open.lesson?1:0)+(S.open.showBook?1:0);
 else if(S.mode==='play'&&PL)extra='|p'+(PL.pendingReply?1:0);
 return S.mode+'|'+S.ply+extra+'|tl'+(tl?(((owner&&owner.tlVer)||0)+'.'+tlId(tl)):0);
}
function renderTurnLog(){
 const el=$('#turnLog'),body=$('#turnLogBody');if(!el||!body)return;
 const tt=$('#t-train'),vis=(S.mode==='play'||S.mode==='retry'||S.mode==='openings')&&!(tt&&tt.hidden)&&aidsOn();
 el.hidden=!vis;
 el.classList.toggle('collapsed',tlCollapsed());
 if(!vis){if(body.innerHTML)body.innerHTML='';body._tlHtml='';return}
 const key=turnLogCacheKey();
 let h;
 if(key===tlCacheKey&&tlCacheHtml)h=tlCacheHtml;
 else{tlCacheKey=key;tlCacheHtml=h=turnLogHtml()}
 if(body._tlHtml!==h){const _op=captureDetailsOpen(body);body._tlHtml=h;body.innerHTML=h;restoreDetailsOpen(body,_op)}
}
function syncStepReply(){
 let need=false;
 if(S.mode==='play'&&PL&&PL.pendingReply)need=true;
 else if(S.mode==='openings'&&S.open&&S.open.pendingReply)need=true;
 for(const id of ['#stepReplyBtn','#stepReplyBtnAlt']){const b=$(id);if(b)b.hidden=!need}
}
/* Paski materiału: brakujące względem zestawu startowego figury z aktualnego FEN */
const CAP_START={p:8,n:2,b:2,r:2,q:1};
const CAP_ORDER=['p','n','b','r','q'];
function capturedFromFen(fen){
 if(Object.prototype.hasOwnProperty.call(CAP_CACHE,fen)){const hit=CAP_CACHE[fen];delete CAP_CACHE[fen];CAP_CACHE[fen]=hit;return hit}
 const cnt={w:{p:0,n:0,b:0,r:0,q:0,k:0},b:{p:0,n:0,b:0,r:0,q:0,k:0}};
 try{new Chess(fen).board().forEach(row=>row.forEach(p=>{if(p)cnt[p.color][p.type]++}))}catch(e){}
 const missing={w:{},b:{},captured:{w:[],b:[]}};
 for(const col of ['w','b']){
  for(const t of CAP_ORDER)missing[col][t]=Math.max(0,CAP_START[t]-(cnt[col][t]||0));
  const by=col==='w'?'b':'w'; /* brakujące figury koloru col zbił przeciwnik */
  CAP_ORDER.forEach(t=>{for(let k=0;k<missing[col][t];k++)missing.captured[by].push(t)});
 }
 const val=col=>CAP_ORDER.reduce((s,t)=>s+missing[col][t]*VAL[t],0);
 const diff=val('b')-val('w'); /* dodatnie = przewaga białych */
 return cacheSet(CAP_CACHE,fen,{captured:missing.captured,adv:{w:diff,b:-diff}});
}
let capHtmlKey='';
function renderCaptured(fen){
 const top=$('#capTop'),bot=$('#capBot');if(!top||!bot)return;
 const {captured,adv}=capturedFromFen(fen);
 const bottomCol=S.flip?'b':'w',topCol=bottomCol==='w'?'b':'w';
 const html=col=>{
  const list=captured[col]||[],pieceCol=col==='w'?'b':'w',groups=[];
  for(let i=0;i<list.length;){
   const t=list[i];let n=0;while(i<list.length&&list[i]===t){n++;i++}
   let icons='';
   for(let k=0;k<n;k++)icons+=`<span class="cap-ic">${pieceSvg(pieceCol,t,'cap-'+col+'-'+t+'-'+k)}</span>`;
   groups.push(`<span class="capgrp" title="${NM[t]} ×${n}">${icons}</span>`);
  }
  const badge=adv[col]>0?`<span class="cap-adv">+${adv[col]}</span>`:'';
  return `<div class="cap-list">${groups.join('')}${badge}</div>`;
 };
 const hTop=html(topCol),hBot=html(bottomCol),key=hTop+'\u0001'+hBot;
 if(key!==capHtmlKey){capHtmlKey=key;if(top.innerHTML!==hTop)top.innerHTML=hTop;if(bot.innerHTML!==hBot)bot.innerHTML=hBot}
}
/* Przyczyna zakończenia partii w kolejności: mat, pat, powtórzenie, 50 ruchów, brak materiału */
function gameEndReason(fen){
 let g=null;try{g=new Chess(fen)}catch(e){return null}
 if(g.in_checkmate()){
  const mated=g.turn(),winner=mated==='w'?'b':'w';
  return{type:'mate',short:'Szach-mat',text:`Szach-mat • ${winner==='w'?'1–0':'0–1'}`};
 }
 if(g.in_stalemate())return{type:'draw',short:'Pat',text:'Remis • Pat • 1/2–1/2'};
 if(g.in_threefold_repetition())return{type:'draw',short:'Powtórzenie pozycji',text:'Remis • powtórzenie pozycji (trzykrotne) • 1/2–1/2'};
 const half=parseInt(String(fen||'').split(' ')[4],10);
 if(g.in_draw()&&Number.isFinite(half)&&half>=100)return{type:'draw',short:'50 ruchów',text:'Remis • 50 ruchów • 1/2–1/2'};
 if(g.insufficient_material())return{type:'draw',short:'Brak materiału',text:'Remis • brak materiału • 1/2–1/2'};
 if(g.in_draw())return{type:'draw',short:'50 ruchów',text:'Remis • 50 ruchów • 1/2–1/2'};
 return null;
}
function renderGameEnd(V){
 const el=$('#gameEnd');if(!el)return;
 const end=gameEndReason(V.fen);
 if(end){el.hidden=false;el.innerHTML=esc(end.text)}
 else{el.hidden=true;el.innerHTML=''}
}
function playTurnMsg(){
 const who=P.turn()=='w'?'białych':'czarnych';
 return isPhoneUI()?`Ruch ${who}. Przeciągnij figurę.`:`Ruch ${who}. Przeciągnij figurę albo wybierz jedną z linii 1–3 w panelu po prawej.`;
}
function renderPinNotice(V){
 const el=$('#pinNotice');if(!el)return;
 const pins=(S.mode==='view'&&V.pins)||[];
 if(!pins.length){el.hidden=true;el.innerHTML='';return}
 const entry=PIN_CHK[V.fen],wins=(entry&&entry.wins)||[];
 let h='<h4>Wiązania i ataki z odsłonięcia</h4>';
 for(const pin of pins){
  const w=wins.find(x=>x.pin&&x.pin.a.sq===pin.a.sq);
  if(w){
   h+=`<div class="pin-item pin-break-note">! <b>Wiązanie pozorne</b> – odejście figury z ${esc(pin.a.sq)} odsłania ${esc(NM[pin.b.type])} na ${esc(pin.b.sq)}, ale ruch <b>${esc(plSan(w.san))}</b> jest wygrywający${w.cp>=9000?' (mat)':` (${w.cp>=0?'+':''}${(w.cp/100).toFixed(1)})`}.</div>`;
  }else{
   const abs=pin.b.type==='k';
   h+=`<div class="pin-item"><b>${esc(NM[pin.a.type])} na ${esc(pin.a.sq)}</b> jest związany przez ${esc(NM[pin.attacker.type])} z ${esc(pin.attacker.sq)} do ${esc(NM[pin.b.type]==='król'?'króla':NM[pin.b.type])} na ${esc(pin.b.sq)} — ${abs?'odejście z linii jest niedozwolone (odsłania szacha na króla)':`może odejść z linii tylko przez bicie/poświęcenie ${esc(NM[pin.b.type])}`}.</div>`;
  }
 }
 if(entry&&entry.status==='pending')h+='<div class="mu small" style="margin-top:4px">Silnik sprawdza, czy któreś odejście figury związanej jest wygrywające…</div>';
 el.hidden=false;el.innerHTML=h;
}
/* Panel linii silnika (#engLines): 1 lub 3 warianty z oceną (+0.45 / #3) i ruchami w polskiej notacji */
const ENG_LINE_COLS=['#7fb069','#3B82F6','#e0a030'];
function engScore(cp){
 if(cp==null||!isFinite(cp))return '—';
 if(Math.abs(cp)>=9000){const n=Math.max(1,Math.round((10000-Math.abs(cp))/10));return cp>0?`#${n}`:`#-${n}`}
 return (cp>0?'+':'')+(cp/100).toFixed(2);
}
/* Linie silnika pokazujemy wyłącznie w zakładce Analiza, dla partii już przeanalizowanej */
function analysisLinesVisible(){
 const an=$('#t-analysis');
 return !!(an&&!an.hidden&&S.mode==='view');
}
function renderEngLines(){
 const panel=$('#engPanel'),el=$('#engLines');if(!panel||!el)return;
 const fen=curFen();
 const canShow=analysisLinesVisible();
 let lines=null,show=0;
 if(canShow){
  const an=S.ana[S.ply];
  if(an&&an.lines&&an.lines.length){lines=an.lines;show=S.engMpv}
 }
 let h='';
 if(lines){
  const n=Math.min(show,lines.length);
  for(let k=0;k<n;k++){
   const l=lines[k];if(!l||!l.pv||!l.pv.length)continue;
   const sans=pvSan(fen,l.pv,6);
   const moves=sans.length?lineText(sans,fen,6):'';
   const mate=Math.abs(l.cp)>=9000;
   h+=`<div class="eng-line${k?' eng-alt':''}"><span class="eng-rank" style="background:${ENG_LINE_COLS[k%3]};color:${k===2?'#fff':'#14171a'}">${k+1}</span><b class="eng-score${mate?' eng-mate':''}">${esc(engScore(l.cp))}</b><span class="eng-moves">${moves?esc(moves):'—'}</span></div>`;
  }
  /* Analiza zapisana przy MultiPV 1 nie ma 3 wariantów — pokaż czytelną podpowiedź zamiast tylko 1 linii */
  if(S.engMpv===3&&n<3&&(()=>{try{return !new Chess(fen).game_over()}catch(e){return true}})()){
   h+=`<div class="eng-empty">Dostępnych jest ${n} z 3 linii — <button type="button" id="engTop3Btn" class="mini">Przelicz z Top 3</button></div>`;
  }
 }
 const showPanel=!!(canShow&&h);
 panel.hidden=!showPanel;
 panel.classList.toggle('empty',!showPanel);
 if(!showPanel){if(el._engH!==''){el._engH='';el.innerHTML=''}return}
 if(el._engH!==h){el._engH=h;el.innerHTML=h}
}
/* ===== PR-9: wspólna warstwa animacji ruchów (FLIP) w .bwrap ===== */
const FLIP_MS=150;
let flipPrev=null,flipLayer=null,flipActive=[],flipSeq=0,fromDrag=false,suppressFlip=false,suppressFlipKey='';
function flipPosKey(fen){const p=String(fen||'').split(' ');return (p[0]||'')+' '+(p[1]||'')}
function flipBoardMap(fen){
 const map={},rows=String(fen||'').split(' ')[0].split('/');
 for(let i=0;i<8&&i<rows.length;i++){
  let j=0;
  for(const ch of rows[i]){
   if(ch>='1'&&ch<='8'){j+=+ch;continue}
   const low=ch.toLowerCase();
   if(j<8&&'pnbrqk'.includes(low)){map[FILES[j]+(8-i)]={color:ch===low?'b':'w',type:low};j++}
  }
 }
 return map;
}
function flipApplyCand(fen,mv,targetKey){
 try{const g=new Chess(fen),r=g.move({from:mv.from,to:mv.to,promotion:mv.promotion});if(!r)return null;return flipPosKey(g.fen())===targetKey?r:null}catch(e){return null}
}
function flipFindTransition(prevFen,newFen,prevLast,newLast){
 if(!prevFen||!newFen)return null;
 const newKey=flipPosKey(newFen),oldKey=flipPosKey(prevFen);
 try{
  const g=new Chess(prevFen),list=g.moves({verbose:true});
  const tryFwd=mv=>{const r=flipApplyCand(prevFen,mv,newKey);return r?{dir:1,mv:r}:null};
  if(Array.isArray(newLast)&&newLast.length===2){
   for(const mv of list)if(mv.from===newLast[0]&&mv.to===newLast[1]){const hit=tryFwd(mv);if(hit)return hit}
  }
  for(const mv of list){const hit=tryFwd(mv);if(hit)return hit}
 }catch(e){}
 try{
  const g=new Chess(newFen),list=g.moves({verbose:true});
  const tryRev=mv=>{const r=flipApplyCand(newFen,mv,oldKey);return r?{dir:-1,rev:r}:null};
  if(Array.isArray(prevLast)&&prevLast.length===2){
   for(const mv of list)if(mv.from===prevLast[0]&&mv.to===prevLast[1]){const hit=tryRev(mv);if(hit)return hit}
  }
  for(const mv of list){const hit=tryRev(mv);if(hit)return hit}
 }catch(e){}
 return null;
}
function flipMovements(tr,newFen){
 const mv=tr.dir===1?tr.mv:tr.rev,out=[];
 if(tr.dir===1){
  out.push({from:mv.from,to:mv.to});
  if(mv.flags&&mv.flags.includes('k'))out.push({from:mv.color==='w'?'h1':'h8',to:mv.color==='w'?'f1':'f8'});
  else if(mv.flags&&mv.flags.includes('q'))out.push({from:mv.color==='w'?'a1':'a8',to:mv.color==='w'?'d1':'d8'});
 }else{
  out.push({from:mv.to,to:mv.from});
  if(mv.flags&&mv.flags.includes('k'))out.push({from:mv.color==='w'?'f1':'f8',to:mv.color==='w'?'h1':'h8'});
  else if(mv.flags&&mv.flags.includes('q'))out.push({from:mv.color==='w'?'d1':'d8',to:mv.color==='w'?'a1':'a8'});
 }
 const board=flipBoardMap(newFen);
 return out.map(m=>{const p=board[m.to];return p?{from:m.from,to:m.to,color:p.color,type:p.type}:null}).filter(Boolean);
}
function flipCtx(){
 const mode=S.mode;
 return{mode,kind:mode==='play'&&PL?PL.kind:null,pl:mode==='play'?PL:null,retry:mode==='retry'?S.retry:null,retryPos:mode==='retry'&&S.retry?S.retry.pos:null,retryBase:mode==='retry'?R:null,open:mode==='openings'?S.open:null,fens:mode==='view'?S.fens:null};
}
function flipCtxSame(a,b){
 return !!(a&&b&&a.mode===b.mode&&a.kind===b.kind&&a.pl===b.pl&&a.retry===b.retry&&a.retryPos===b.retryPos&&a.retryBase===b.retryBase&&a.open===b.open&&a.fens===b.fens);
}
function flipReduced(){
 try{return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}
}
function flipSquarePos(sq,flip,size){
 const f=sq.charCodeAt(0)-97,r=+sq.slice(1);
 const col=flip?7-f:f,row=flip?r-1:8-r;
 return{x:col*size,y:row*size};
}
function flipEnsureLayer(){
 const wrap=document.querySelector('.bwrap');if(!wrap)return null;
 if(flipLayer&&flipLayer.parentElement===wrap)return flipLayer;
 const existing=document.getElementById('flipLayer');
 flipLayer=existing||document.createElement('div');
 if(!flipLayer.id)flipLayer.id='flipLayer';
 flipLayer.className='flip-layer';flipLayer.setAttribute('aria-hidden','true');
 if(flipLayer.parentElement!==wrap){const promoEl=wrap.querySelector('#promo');wrap.insertBefore(flipLayer,promoEl||null)}
 return flipLayer;
}
function flipFinish(entry){
 if(!entry||entry.done)return;entry.done=true;
 if(entry.timer){clearTimeout(entry.timer);entry.timer=0}
 const i=flipActive.indexOf(entry);if(i>=0)flipActive.splice(i,1);
 try{entry.el&&entry.el.remove()}catch(e){}
 if(entry.sq&&SQE[entry.sq]&&!flipActive.some(x=>x.sq===entry.sq))SQE[entry.sq].classList.remove('flip-dst');
}
function flipCancel(){
 const list=flipActive.slice();flipActive=[];
 for(const a of list){
  a.done=true;if(a.timer){clearTimeout(a.timer);a.timer=0}
  try{a.anim&&a.anim.cancel()}catch(e){}
  try{a.el&&a.el.remove()}catch(e){}
  if(a.sq&&SQE[a.sq])SQE[a.sq].classList.remove('flip-dst');
 }
}
function flipRehide(){
 for(const a of flipActive){if(a.sq&&SQE[a.sq])SQE[a.sq].classList.add('flip-dst')}
}
function flipAnimateMoves(moves,oldFlip,newFlip){
 if(!moves||!moves.length||flipReduced())return;
 const layer=flipEnsureLayer();if(!layer)return;
 const rect=layer.getBoundingClientRect(),size=rect.width/8;
 if(!(size>0))return;
 for(const m of moves){
  const sqEl=SQE[m.to];if(!sqEl)continue;
  const start=flipSquarePos(m.from,!!oldFlip,size),end=flipSquarePos(m.to,!!newFlip,size);
  const clone=document.createElement('div');clone.className='flip-piece';
  clone.style.width=size+'px';clone.style.height=size+'px';
  clone.style.transform=`translate3d(${end.x}px,${end.y}px,0)`;
  clone.innerHTML=pieceSvg(m.color,m.type,'flip-'+(++flipSeq));
  layer.append(clone);
  let anim=null;
  try{anim=clone.animate([
   {transform:`translate3d(${start.x}px,${start.y}px,0)`},
   {transform:`translate3d(${end.x}px,${end.y}px,0)`}
  ],{duration:FLIP_MS,easing:'cubic-bezier(.2,.7,.3,1)'});}catch(e){}
  if(!anim){clone.remove();continue}
  sqEl.classList.add('flip-dst');
  const entry={el:clone,anim,sq:m.to,done:false,timer:0};
  flipActive.push(entry);
  anim.onfinish=()=>flipFinish(entry);
  anim.oncancel=()=>flipFinish(entry);
  entry.timer=setTimeout(()=>flipFinish(entry),FLIP_MS+100);
 }
}
let drawRaf=0;
function requestDraw(){
 if(drawRaf)return;
 drawRaf=requestAnimationFrame(()=>{drawRaf=0;draw()});
}
function draw(){
 if(drawRaf){cancelAnimationFrame(drawRaf);drawRaf=0}
 try{
 syncPureGame();
 if(PEEK.data&&PEEK.el&&!document.contains(PEEK.el)){PEEK.data=null;PEEK.el=null;PEEK.sticky=false;updatePeekUI()}
 const V=curView(),L=S.layers;
 const ae0=document.activeElement,focusedSq=ae0&&ae0.classList&&ae0.classList.contains('sq')&&ae0.dataset&&SQE[ae0.dataset.sq]===ae0?ae0.dataset.sq:null;
 if(focusedSq)boardFocusSq=focusedSq;
 /* Auto obrót (przycisk pod planszą, tylko wolny trening): plansza po stronie gracza, który ma ruch */
 if(S.mode==='play'&&autoFlipOn()&&V&&V.fen&&!promo){const stm=curSideToMove(V.fen);S.flip=stm==='b'}
 const flipCtxNow=flipCtx(),flipPosNow=flipPosKey(V.fen),flipPromoKey=promo?(promo.from+promo.to):'',flipCur=!!S.flip;
 const suppressFlipNow=suppressFlip&&(!suppressFlipKey||suppressFlipKey!==flipPosNow);
 const flipTransient=!!(PEEK.data||peekBoardOnly||S.prev);
 const flipSameCtx=!!(flipPrev&&flipCtxSame(flipPrev.ctx,flipCtxNow));
 const flipStateReset=!flipPrev||flipPrev.posKey!==flipPosNow||flipPrev.flip!==flipCur||flipPrev.promoKey!==flipPromoKey||!flipSameCtx;
 if((flipTransient||flipStateReset)&&flipActive.length)flipCancel();
 if($('#openCtrl'))$('#openCtrl').hidden=S.mode!=='openings';
 {const qr=$('#qbReset');if(qr)qr.hidden=S.mode!=='play';}
 {const qf=$('#qbFlip');if(qf)qf.hidden=S.mode!=='play';}
 {const af=$('#autoFlip');const row=af&&af.closest('.autoflip-row');if(row)row.hidden=S.mode!=='play';}
 {const pr=$('#playResetBtn');if(pr)pr.hidden=S.mode!=='play';}
 {const ph=$('#playHereBtn');if(ph)ph.hidden=!(S.moves.length&&S.mode==='view');}
 {const bw=$('#board');if(bw)bw.classList.toggle('board-wait',isWaitingManualReply());}
 {const rc=$('#retryTrainerCard');if(rc)rc.hidden=(S.mode==='openings'||S.mode==='play');}
 {const sb=$('#showBookB');if(sb){sb.hidden=S.mode!=='openings'||!!(S.open&&S.open.study)||(!S.open&&$('#openMode')&&['study','pgn'].includes($('#openMode').value));sb.classList.toggle('pri',S.mode==='openings'&&!!(S.open&&S.open.showBook));}}
 /* Analiza: wiązania + weryfikacja Silnikiem wyjątków „wiązanie pozorne” */
 if(pinChkActive&&(S.mode!=='view'||pinChkActive.fen!==V.fen))cancelPinCheck();
 const pins=(S.mode==='view'&&V.pins)||[];
 if(pins.length&&!PIN_CHK[V.fen]&&!($('#anaBtn')&&$('#anaBtn').disabled)&&pinCandidateMoves(V.fen,pins).length)checkPinExceptions(V.fen,pins);
 /* Warstwy przełączane checkboxami: engine / theory / threats; pozostałe (np. blunder w powtórce, podgląd) są zawsze widoczne */
 const raw=(V.arrows||[]).filter(a=>a[4]==='engine'?L.engine:a[4]==='theory'?L.theory:a[4]==='threats'?L.threats:true);
 if(aidsOn()&&!S.prev&&S.mode!='retry'&&!PEEK.data){
  if(S.mode==='openings'){
   /* W treningu otwarć standardowe strzałki teorii dopiero po włączeniu „Pokaż 3 ruchy książkowe” (brązowe, stonowane) */
   if(S.open&&S.open.showBook){
    const pl=EX[pk(V.fen)];
    if(L.theory&&pl)pl.slice(0,3).forEach((l,i)=>raw.push([l.from,l.to,BCOL[i%3],i+1,'theory',0.45,'theory']));
   }
  }else{
   const pl=EX[pk(V.fen)];
   if(L.theory&&pl)pl.forEach((l,i)=>raw.push([l.from,l.to,PCOL[i],i+1,'theory',0.42,'theory']));
  }
 }
 /* Własne strzałki użytkownika (prawy przycisk myszy) */
 if(!PEEK.data&&S.marks&&S.marks.arr&&S.marks.arr.length)raw.push(...S.marks.arr);
 /* Strzałki o tym samym from->to łączymy w jedną wielokolorową (podział ścieżki na równe odcinki) */
 const arr=mergeArrows(raw);
 /* Kolejność rysowania: obrona → ataki/wiązania (czerwone na wierzchu) → podstawka → teoria → silnik */
 const rank=a=>a[7]&&a[7].rank!=null?a[7].rank:(ARROW_RANK[a[6]]??0);
 arr.sort((a,b)=>rank(a)-rank(b));
 const gg=S.sel&&!S.prev&&!promo?gOf():null,legal=gg?gg.moves({square:S.sel,verbose:true}).map(m=>m.to):[],m={};
 new Chess(V.fen).board().forEach((row,i)=>row.forEach((p,j)=>{if(p)m[FILES[j]+(8-i)]=p}));
 /* Podczas wyboru promocji pion stoi już na polu promocji (także po przeciągnięciu) */
 if(promo){const pp=m[promo.from];if(pp&&pp.type==='p'){m[promo.to]=pp;delete m[promo.from]}}
 const hangSet=S.mode==='openings'?hangingSquares(V.fen):null;
 /* Pola związane / wyjątek taktyczny */
 const pinSet=new Set(),pinBreakSet=new Set(),pinRes=PIN_CHK[V.fen];
 if(S.mode==='view'&&pins.length){
  for(const pin of pins){
   pinSet.add(pin.a.sq);
   if(pinRes&&pinRes.wins&&pinRes.wins.some(w=>w.pin&&w.pin.a.sq===pin.a.sq))pinBreakSet.add(pin.a.sq);
  }
 }
 /* Mat: zamatowany i zwycięski król */
 let mateKingSq=null,winKingSq=null;
 try{
  const gm=new Chess(V.fen);
  if(gm.in_checkmate()){
   const mated=gm.turn(),winner=mated==='w'?'b':'w';
   const ks=Object.keys(m);
   mateKingSq=ks.find(s=>m[s].type==='k'&&m[s].color===mated)||null;
   winKingSq=ks.find(s=>m[s].type==='k'&&m[s].color===winner)||null;
  }
 }catch(e){}
 const tabSq=SQE[focusedSq||boardFocusSq]?focusedSq||boardFocusSq:'e2';
 for(const sq in SQE){
  const d=SQE[sq],f=sq.charCodeAt(0)-97,r=+sq[1],p=m[sq];
  const vc=S.flip?7-f:f,vr=S.flip?r-1:8-r;
  const co=(vc===0?`<i class="co co-r">${r}</i>`:'')+(vr===7?`<i class="co co-f">${FILES[f]}</i>`:'');
  const badge=V.badge&&V.badge.sq==sq?badgeHtml(V.badge.c):'';
  const rmark=!!(S.marks&&S.marks.sq&&S.marks.sq.has(sq));
  const hang=!!(hangSet&&hangSet.has(sq));
  const isMateKing=sq===mateKingSq,isWinKing=sq===winKingSq;
  const pinCls=pinBreakSet.has(sq)?' pin-break':pinSet.has(sq)?' pinned':'';
  const dropCls=DR&&DR.drag&&DR.drop===sq?' drop':'';
  const cls='sq '+d.dataset.base+((V.wrong&&V.wrong.includes(sq))?' wrong':'')+(V.last&&V.last.includes(sq)?' last':'')+(S.sel==sq?' sel':'')+(V.hl&&V.hl.includes(sq)?' hl':'')+(rmark?' rmark':'')+(hang?' hang':'')+pinCls+(isMateKing?' mate-king':'')+(isWinKing?' win-king':'')+dropCls;
  const html=co+(p&&!(DR&&DR.drag&&DR.sq==sq)?pieceSvg(p.color,p.type,'sq-'+sq):'')+(legal.includes(sq)?'<i class="dot"></i>':'')+badge+(hang?'<b class="hang-ic" title="Wisząca / darmowa figura">!</b>':'')+(isMateKing?'<span class="mate-mark" title="Szach-mat">#</span>':'')+(isWinKing?'<span class="win-crown" title="Zwycięski król">👑</span>':'');
  const key=cls+'|'+html;
  if(SC[sq]!==key||d.className!==cls){SC[sq]=key;d.className=cls;d.innerHTML=html}
  const isTab=sq===tabSq;
  if((d.tabIndex===0)!==isTab)d.tabIndex=isTab?0:-1;
  if(d.getAttribute('role')!=='gridcell')d.setAttribute('role','gridcell');
  const lbl=p?`${sq}, ${p.color==='w'?'białe':'czarne'} ${NM[p.type]}`:`${sq}, pole puste`;
  if(d.getAttribute('aria-label')!==lbl)d.setAttribute('aria-label',lbl);
  const selAttr=S.sel===sq?'true':'false';
  if(d.getAttribute('aria-selected')!==selAttr)d.setAttribute('aria-selected',selAttr);
  const o=S.flip?(r-1)*8+(7-f):(8-r)*8+f;if(d.style.order!=o)d.style.order=o;
 }
 if(flipActive.length)flipRehide();
 if(!flipTransient){
  if(flipPrev&&flipPrev.posKey!==flipPosNow&&flipPrev.posKey&&flipSameCtx&&!flipPrev.promoKey&&!flipPromoKey&&!fromDrag&&!suppressFlipNow&&!flipReduced()){
   const tr=flipFindTransition(flipPrev.fen,V.fen,flipPrev.last,V.last);
   if(tr){const ms=flipMovements(tr,V.fen);if(ms.length)flipAnimateMoves(ms,flipPrev.flip,flipCur)}
  }
  if(suppressFlipNow){suppressFlip=false;suppressFlipKey=''}
  if(fromDrag&&flipPrev&&flipPrev.posKey!==flipPosNow)fromDrag=false;
  flipPrev={fen:V.fen,last:Array.isArray(V.last)?V.last.slice(0,2):[],posKey:flipPosNow,flip:flipCur,promoKey:flipPromoKey,ctx:flipCtxNow};
 }
 if(focusedSq&&SQE[focusedSq]&&document.contains(SQE[focusedSq])&&document.activeElement!==SQE[focusedSq]){try{SQE[focusedSq].focus({preventScroll:true})}catch(e){}}
 const ob=[],ot=[];
 for(const a of arr){const g=arrowSvg(a);ob.push(g.b);ot.push(g.t)}
 const ovB=ob.join(''),ovT=ot.join('');
 if(ovB!==ovBHtml){ovBHtml=ovB;$('#ovB').innerHTML=ovB}
 if(ovT!==ovTHtml){ovTHtml=ovT;$('#ovT').innerHTML=ovT}
 /* Podgląd ruchu aktualizuje wyłącznie planszę i strzałki — bez przeładowania paneli (brak migotania) */
 if(PEEK.data||peekBoardOnly){setBar(V.cp);renderCaptured(V.fen);if(promo)positionPromo();return}
 setBar(V.cp);renderCaptured(V.fen);renderGameEnd(V);renderPinNotice(V);renderEngLines();drawChart();drawMoves();renderTurnLog();syncStepReply();syncBadBack();renderTrainMoves();placeMoveNav();renderPlayControls();renderSuspendedBar();
 if(S.mode=='retry'){$('#pop').hidden=true;renderRetryBox()}
 else if(S.mode=='openings'){
  if(S.open&&S.open.lesson){renderOpenLesson()}
  else{
   if($('#retryBox'))$('#retryBox').hidden=true;
   const cb=$('#openContB');if(cb)cb.hidden=true;
  }
  if(S.open&&S.open.showBook){ensureBookPop(curFen())}
  else{$('#pop').hidden=true;bookPopHtml=''}
 }
 else if($('#retryBox'))$('#retryBox').hidden=true;
 renderStudyCoach();
 renderOpenOppErr();
 {const tt=$('#t-train');if(tt){const ph=isPhoneUI()&&MUI.inited&&MUI.screen&&['retry','openings','play'].includes(MUI.screen);tt.dataset.mode=ph?(MUI.trainMode||MUI.screen):(S.mode==='retry'?'retry':S.mode==='openings'?'openings':S.mode==='play'?'play':'idle')}}
 if(isPhoneUI()&&MUI.inited){
  if(MUI.screen==='analysis')renderMobileReview();
  else if(MUI.screen==='retry'||MUI.screen==='openings'||MUI.screen==='play')renderMobileTrain();
  updatePhoneEmptyState();updatePhoneMainNav();updatePhoneTitle();
  mOverlayRefresh();
 }
 if(aidsOn()&&S.mode!='retry'&&S.mode!='openings'&&!S.prev&&!PEEK.data&&!(S.mode==='view'&&$('#t-train')&&!$('#t-train').hidden))ensurePop(V);
 if(promo)positionPromo();
 }catch(err){
  if(location.hostname==='localhost'||location.hostname==='127.0.0.1')console.error('draw:',err);
 }
}
function mateMovesFromCp(cp){return Math.max(1,Math.round((10000-Math.abs(cp))/10))}
function evalBarText(cp){
 if(Math.abs(cp)>=9000)return 'M'+mateMovesFromCp(cp);
 return (cp>0?'+':'')+(cp/100).toFixed(1);
}
function barMem(){
 if(S.mode==='play')return PL;
 if(S.mode==='retry')return S.retry||null;
 if(S.mode==='openings')return S.open||null;
 return S;
}
function setBar(cp){
 /* Ostatnia znana ocena termometru żyje per sesja/tryb: gra → PL.cp (pamięć PL.barCp),
    analiza → S.ana (pamięć S.barCp), powtórka → S.retry.barCp, otwarcia → S.open.barCp. */
 const mem=barMem();
 if(!Number.isFinite(cp)){
  if(mem&&Number.isFinite(mem.barCp))cp=mem.barCp;
  else if(S.mode==='play'&&PL&&Number.isFinite(PL.cp))cp=PL.cp;
  else if(S.mode==='view')cp=anaCp(S.ana[S.ply]);
  if(!Number.isFinite(cp))cp=0;
 }else if(mem)mem.barCp=cp;
 const mate=Math.abs(cp)>=9000;
 const pct=mate?(cp>0?100:0):wp(cp),w=$('#barw'),t=$('#bart'),bar=$('#bar');
 t.textContent=evalBarText(cp);
 t.classList.toggle('mate',mate);
 const horiz=window.matchMedia&&window.matchMedia('(max-width: 760px)').matches;
 bar.classList.toggle('hbar',!!horiz);
 if(horiz){
  /* Telefon: pasek oceny poziomo nad planszą; biała część od lewej (po obrocie od prawej) */
  w.style.height='100%';w.style.width=pct+'%';w.style.top='0';w.style.bottom='0';
  w.style.left=S.flip?'auto':'0';w.style.right=S.flip?'0':'auto';
  const whiteWins=cp>0,labelRight=S.flip?false:true;
  const onWhite=mate?whiteWins:false;
  const right=mate?(onWhite!==S.flip):labelRight;
  t.style.top='50%';t.style.bottom='auto';t.style.left=right?'auto':'4px';t.style.right=right?'4px':'auto';
  return;
 }
 w.style.width='';w.style.left='0';w.style.right='0';
 w.style.height=pct+'%';w.style.top=S.flip?'0':'auto';w.style.bottom=S.flip?'auto':'0';
 t.style.left='2px';t.style.right='2px';
 if(mate){
  /* Przy macie etykieta M{N} jest zakotwiczona po stronie wygrywającej, także po obrocie planszy */
  const whiteTop=S.flip,winTop=cp>0?whiteTop:!whiteTop;
  t.style.top=winTop?'4px':'auto';t.style.bottom=winTop?'auto':'4px';
 }else{
  /* Etykieta zawsze na ciemnym fragmencie paska — czytelna także po obrocie szachownicy */
  t.style.top=S.flip?'auto':'4px';t.style.bottom=S.flip?'4px':'auto';
 }
}
window.addEventListener('resize',()=>{try{setBar()}catch(e){}});
let chartHtml='',chartRendered=false;
function drawChart(){
 const n=S.ana.length,ok=n==S.fens.length&&n>1&&[...S.ana].every(a=>a&&!a.error&&Number.isFinite(a.cp));
 const hint=$('#chartHint');if(hint.hidden!==ok)hint.hidden=ok;
 if(!ok){
  if(chartRendered||chartHtml){chartHtml='';chartRendered=false;$('#chart').innerHTML=''}
  return;
 }
 const x=i=>i*600/(n-1),pts=S.ana.map((a,i)=>`${x(i)},${90-wp(a.cp)*.9}`).join(' L');
 const html=`<path d="M0,90 L${pts} L600,90Z" fill="#d8d3c4"/><line x1="0" x2="600" y1="45" y2="45" stroke="#555" stroke-dasharray="4"/><line x1="${x(S.ply)}" x2="${x(S.ply)}" y1="0" y2="90" stroke="#e0a030" stroke-width="3"/>`;
 if(html!==chartHtml){chartHtml=html;chartRendered=true;$('#chart').innerHTML=html}
}
let mvKey='';
function drawMoves(){
 const key=S.aid+'|'+S.moves.length+'|'+S.cls.length,box=$('#moves');
 if(key!==mvKey){
  mvKey=key;let h='';
  S.moves.forEach((m,i)=>{
   if(i%2==0)h+=`<span class="n">${i/2+1}.</span>`;
   const c=S.cls[i],k=c&&CL[c.c];
   let ic=k&&k[0]&&c.c!=='good'?` <b class="ic" style="color:${k[2]}" title="${k[1]}">${k[0]}</b>`:'';
   if(c&&c.pinBreak)ic+=` <b class="ic" style="color:#b7e26b" title="Wiązanie pozorne – ruch wygrywający">!</b>`;
   let ti=k?(c.c==='book'?'Książkowy — ruch z teorii otwarcia'
    :c.c==='brilliant'?'Genialny — poświęcenie figury z utrzymaniem lub zdobyciem wyraźnej przewagi'
    :`${k[1]}${c.loss>=1?` — strata ok. ${c.loss.toFixed(1)}% szans`:''}${c.missed?(c.stillClear?' (przeoczenie mata, przewaga nadal wyraźna)':' (przeoczenie mata)'):''}`):'';
   if(c&&c.pinBreak)ti=(ti?ti+' · ':'')+`Wiązanie pozorne – odejście odsłania ${NM[c.pinBreak.b.type]} na ${c.pinBreak.b.sq}, ale ruch jest wygrywający`;
   h+=`<span class="mv" role="button" tabindex="0" data-i="${i+1}"${ti?` title="${esc(ti)}"`:''}>${m.san}${ic}</span>`;
  });
  box.innerHTML=h;
 }
 const cur=box.querySelector('.cur'),nw=S.mode=='view'&&!S.prev?box.querySelector(`.mv[data-i="${S.ply}"]`):null;
 if(cur!==nw){cur&&cur.classList.remove('cur');if(nw){nw.classList.add('cur');box.scrollTop=Math.max(0,nw.offsetTop-box.clientHeight/2)}}
}
function stopRetryAnim(clearView=true){
 if(retryAnimTimer){clearInterval(retryAnimTimer);retryAnimTimer=null}
 if(retryBadTimer){clearInterval(retryBadTimer);retryBadTimer=null}
 if(retryResetTimer){clearTimeout(retryResetTimer);retryResetTimer=null}
 if(retryAutoNextTimer){clearTimeout(retryAutoNextTimer);retryAutoNextTimer=null}
 if(clearView&&S.retry){
  if(S.retry.anim)S.retry.anim=null;
  if(S.retry.badAnim)S.retry.badAnim=null;
 }
}
function cancelOpenings(){
 if(S.open){S.open.token=(S.open.token||0)+1;S.open.busy=false;S.open.tried=null;S.open.lesson=null;S.open.pendingReply=null;invalidateOppErr(S.open);}
 const c=$('#openCtrl');if(c)c.hidden=true;
 const sb=$('#showBookB');if(sb)sb.hidden=true;
 const cb=$('#openContB');if(cb)cb.hidden=true;
}
function cancelPlay(){
 engineStopAll('training');
 PL.token++;busy=false;closePromo();
 if(PL){PL.pendingReply=false;PL.pendingUci=null;PL.pendingPromise=null;PL.pendingCalc=false;PL.branchPly=null;PL.tl={my:null,opp:null};PL.hist=[];touchTl(PL);PL.cp=null;PL.barCp=null;PL.resigned=false;PL.kind=null;}
 PL_SUSPENDED=null;
 if(S.suspendedReview){S.suspendedReview=false;if(S.analyzing){S.aid=(S.aid||0)+1;engineStopAll('analysis');S.analyzing=false;}}
 document.body.classList.remove('pure-game');
 {const pc=$('#playControls');if(pc)pc.hidden=true;}
 {const sb=$('#suspendedPlayBar');if(sb)sb.hidden=true;}
 stopRetryAnim(true);
 if(S.retry)S.retry.token=(S.retry.token||0)+1;
 cancelOpenings();
}
function isTrainMode(){return S.mode==='play'||S.mode==='retry'||S.mode==='openings'}
/* Pomoce wg D-5: czysta gra (free/fromPos) bez pomocy; eksploracja z Analizy zawsze je zachowuje. */
function aidsOn(){return S.mode!=='play'||!!(PL&&PL.kind==='explore')}
function isPurePlayMode(){return S.mode==='play'&&!!PL&&(PL.kind==='free'||PL.kind==='fromPos')&&!aidsOn()}
function syncPureGame(){document.body.classList.toggle('pure-game',isPurePlayMode())}
function go(i){
 const prevMode=S.mode,prevPly=S.ply,np=Math.max(0,Math.min(S.fens.length-1,i));
 const leavingTrain=prevMode!=='view';
 clearMarks();
 S.mode='view';if(leavingTrain)S.barCp=null;S.prev=null;S.ply=np;S.sel=null;if(leavingTrain)cancelPlay();$('#tbtn').hidden=true;$('#retryBox').hidden=true;
 setOpeningBanner(S.opening);
 /* Dźwięki przeglądania: krok w przód = dźwięk ruchu z partii; krok w tył = zwykły stuk */
 if(np===prevPly+1&&S.moves[prevPly])playMoveSound(S.moves[prevPly],new Chess(S.fens[np]));
 else if(np===prevPly-1)SFX.play('move');
 draw();
}
function playResumeState(){return{kind:PL.kind,uc:PL.uc,branchPly:PL.branchPly,branchFlip:PL.branchFlip,branchBest:PL.branchBest,cp:PL.cp,barCp:PL.barCp}}
function undoMove(){
 clearMarks();
 if(S.mode==='retry'){undoRetry();return}
 if(S.mode==='openings'){openingsUndo();return}
 if(S.mode==='play'){
  if(PL.fens.length<2||PL.resigned)return;
  engineStopAll('training');
  closePromo();
  const um=P.undo();if(um&&PL.hist)PL.hist.pop();PL.fens.pop();
  while($('#opp').value=='eng'&&PL.fens.length>1&&P.turn()!=PL.uc){const u2=P.undo();if(u2&&PL.hist)PL.hist.pop();PL.fens.pop()}
  const keep=playResumeState();
  if($('#opp').value=='eng'&&PL.fens.length===1&&P.turn()!=PL.uc){startPlay(PL.fens[0],false,keep.kind,keep);try{setBar()}catch(e){};return}
  PL.token++;busy=false;PL.cp=null;PL.evalFen=null;PL.pv=null;PL.pendingReply=false;PL.pendingUci=null;PL.pendingPromise=null;PL.tl={my:null,opp:null};touchTl(PL);
  /* Automatyczny powrót do Analizy po cofnięciu eksploracyjnego ruchu do branchPly */
  if(PL.branchPly!=null&&S.fens[PL.branchPly]&&P.fen()===S.fens[PL.branchPly]){
   const bp=PL.branchPly,bf=PL.branchFlip;PL.branchPly=null;
   document.querySelectorAll('.step-reply-btn').forEach(b=>b.hidden=true);
   S.ply=bp;if(bf!=null)S.flip=bf;S.prev=null;S.sel=null;clearMarks();
   tab('analysis');
   return;
  }
  afterMove();
 }
}
function navBack(){if(isTrainMode()){undoMove();return}go(S.ply-1)}
function navFwd(){if(isTrainMode())return;go(S.ply+1)}
function navStart(){
 if(S.mode==='play'&&PL&&PL.fens.length){const rs=playResumeState();delete rs.cp;delete rs.barCp;startPlay(PL.fens[0],false,PL.kind,rs);return}
 if(S.mode==='retry'&&S.retry){showRetry();return}
 if(S.mode==='openings'){startOpenings();return}
 go(0);
}
function navEnd(){if(isTrainMode())return;go(1e9)}
$('#moves').onclick=e=>{const m=e.target.closest('.mv');if(m)go(+m.dataset.i)};
$('#chart').onclick=e=>{const n=S.ana.length;if(!n||n!=S.fens.length)return;const r=e.currentTarget.getBoundingClientRect();go(Math.round((e.clientX-r.left)/r.width*(n-1)))};
$$('[data-nav]').forEach(b=>b.onclick=()=>{const k=b.dataset.nav;if(k==='p')navBack();else if(k==='n')navFwd()});
document.addEventListener('keydown',e=>{
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
 if(e.key==='ArrowLeft'&&e.shiftKey&&isTrainMode()){e.preventDefault();undoMove();return}
 const sqEl=e.target&&e.target.closest?e.target.closest('#board .sq'):null;
 if(sqEl){
  const k=e.key;
  /* Strzałki lewo/prawo są zarezerwowane do przewijania ruchów (obsługa niżej); góra/dół poruszają fokusem po planszy */
  if(k==='ArrowUp'||k==='ArrowDown'){
   e.preventDefault();
   const ns=boardFocusTarget(sqEl.dataset.sq,k);if(ns)focusBoardSquare(ns);
   return;
  }
  if(k==='Enter'||k===' '||k==='Spacebar'){
   e.preventDefault();
   if(!e.repeat)onSq(sqEl.dataset.sq);
   return;
  }
 }
 if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){
  const mv=e.target&&e.target.closest?e.target.closest('#moves .mv, #trainMovesBody .mv'):null;
  if(mv){
   e.preventDefault();
   if(e.repeat)return;
   const pk=mv.querySelector('.mv-peek');
   if(pk){
    if(PEEK.sticky&&PEEK.el===pk)closePeek();else openPeek(pk,true);
   }else mv.click();
   return;
  }
 }
 if(e.key=='ArrowLeft'){
  e.preventDefault();
  navBack();
 }
 if(e.key=='ArrowRight'){
  e.preventDefault();
  navFwd();
 }
 if(e.key=='Escape'){if(PEEK.data)closePeek(false);S.prev=null;S.sel=null;if(promo){closePromo()}draw()}
 if(e.key=='f'||e.key=='F'){if(!e.ctrlKey&&!e.metaKey&&!e.altKey)toggleFlip()}
});
$('#flip').onclick=toggleFlip;
if($('#qbFlip'))$('#qbFlip').onclick=()=>setAutoFlip(!autoFlipOn());
if($('#qbReset'))$('#qbReset').onclick=()=>{if(S.mode==='play')resetPlaySession();else navStart()};
if($('#playResetBtn'))$('#playResetBtn').onclick=()=>{if(S.mode==='play')resetPlaySession();else{tab('train');$$('[data-train]').forEach(x=>x.classList.toggle('on',x.dataset.train==='whatif'));startPlay(START)}};
if($('#autoFlip')){
 (function(){let v=false;try{const s=localStorage.getItem('tp_autoflip');if(s!==null)v=JSON.parse(s)===true}catch(e){}
  $('#autoFlip').checked=v;syncAutoFlipUI();
  $('#autoFlip').onchange=()=>setAutoFlip($('#autoFlip').checked,true);})();
}
function playFromCurrentPosition(){
 const fen=S.fens[S.ply]||START;if(new Chess(fen).game_over())return false;
 tab('train');$$('[data-train]').forEach(x=>x.classList.toggle('on',x.dataset.train==='whatif'));
 if($('#opp').value==='eng')$('#playCol').value='auto';
 startPlay(fen,false,'fromPos');
 if(isPhoneUI())mOpenScreen('play');
 return true;
}
if($('#playHereBtn'))$('#playHereBtn').onclick=playFromCurrentPosition;
if($('#playResignBtn'))$('#playResignBtn').onclick=()=>resignPurePlay();
if($('#playReviewNowBtn'))$('#playReviewNowBtn').onclick=()=>startSuspendedReview();
if($('#playReviewBtn'))$('#playReviewBtn').onclick=()=>finishPlayToReview();
if($('#playUndoBtn'))$('#playUndoBtn').onclick=()=>undoMove();
const TABS=['games','analysis','train','ai'];
function tab(t){
 if(isPhoneUI()){
  if(t==='games'||t==='analysis'||t==='ai'){tabCore(t);mOpenScreen(t);return}
  if(t==='train'){
   tabCore('train');
   const curTrainKind=S.mode==='play'?'play':S.mode==='retry'?'retry':S.mode==='openings'?'openings':(MUI.lastTrain||'retry');
   mOpenScreen(curTrainKind);return;
  }
 }
 tabCore(t);
}
function tabCore(t){
 if(isMobileView())closeSideMenu();
 /* Reset trybu przy zmianie zakładki na Analizę, Partie lub Trenera AI */
 if(t=='analysis'||t=='games'||t=='ai'){
  const wasView=S.mode==='view';
  S.mode='view';if(!wasView)S.barCp=null;S.prev=null;S.sel=null;clearMarks();cancelPlay();$('#tbtn').hidden=true;$('#retryBox').hidden=true;
  if(!Array.isArray(S.fens)||!S.fens.length){S.fens=[START];S.ply=0;S.moves=[];S.ana=[];S.cls=[];S.curGameId=null;S.curGame=null;S.summary=null}
  setOpeningBanner(t=='analysis'?S.opening:null);
 }
 TABS.forEach(k=>{const el=$('#t-'+k);if(el)el.hidden=k!=t;$$(`[data-tab=${k}]`).forEach(b=>b.classList.toggle('on',k==t))});
 /* Podświetlenie przycisków treningu (menu + pasek szybkich opcji) — współdzielą zakładkę train */
 if(t==='train'){
  if($$('[data-train]').length&&!$$('[data-train]').some(b=>b.classList.contains('on')))$$('[data-train="retry"]').forEach(f=>f.classList.add('on'));
 }else $$('[data-train]').forEach(b=>b.classList.remove('on'));
 if(t=='ai')aiModeLabel();
 if(t==='train'){try{updateRetryScopeUI()}catch(e){}}
 placeMoveNav();
 renderTrainMoves();
 renderStudyCoach();renderTurnLog();
 if(t=='analysis'||t=='games'||t=='train')draw();
}
/* Jedna definicja ograniczenia oceny do ±10 pionów (cp) */
function clampCp(cp){const n=Number.isFinite(cp)?cp:0;return Math.max(-1000,Math.min(1000,n))}
/* Bilans materiałowy (bez króli) z perspektywy podanej strony — dodatni = przewaga strony */
function materialBalance(fen,side){
 let g;try{g=new Chess(fen)}catch(e){return 0}
 const B=bmap(g);let own=0,opp=0;
 for(const q of Object.keys(B)){const p=B[q];if(p.type==='k')continue;if(p.color===side)own+=VAL[p.type];else opp+=VAL[p.type]}
 return own-opp;
}
/* Wspólny pasek nawigacji ruchów: na komputerze/laptopie pod planszą, na tablecie/telefonie nad tabelką ruchów */
function placeMoveNav(){
 const bar=$('#moveNav');if(!bar)return;
 const an=$('#t-analysis'),tr=$('#t-train'),bnav=$('#boardNav');
 const viewActive=!!((an&&!an.hidden)||(tr&&!tr.hidden));
 bar.hidden=!viewActive;
 /* W trybach treningowych ▶ i ⏭ są nieaktywne (⏮ resetuje bieżącą sesję treningową) */
 const train=isTrainMode();
 const bn=bar.querySelector('[data-nav="n"]');
 if(bn)bn.disabled=train;
 if(isDesktopNav()){
  if(bnav){
   bnav.hidden=!viewActive;
   if(viewActive&&bar.parentElement!==bnav)bnav.append(bar);
  }
  return;
 }
 if(bnav)bnav.hidden=true;
 if(!viewActive){bar.hidden=true;return}
 if(an&&!an.hidden){
  const mv=$('#moves'),card=mv&&mv.closest('.card');
  if(card&&bar.parentElement!==card)card.insertBefore(bar,mv);
 }else if(tr&&!tr.hidden){
  const tm=$('#trainMoves'),body=$('#trainMovesBody');
  if(tm&&body&&body.parentElement===tm&&bar.parentElement!==tm)tm.insertBefore(bar,body);
 }
}
window.addEventListener('resize',()=>{try{placeMoveNav();if(typeof isPhoneUI==='function'&&isPhoneUI()&&MUI.inited&&MUI.screen==='analysis'&&MUI.reviewView==='review')renderMobileReview()}catch(e){}});
$$('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
/* Lewe menu: akcje treningu przełączają na zakładkę treningu i od razu uruchamiają właściwy tryb */
$$('[data-train]').forEach(b=>b.onclick=()=>{
 const act=b.dataset.train;
 if(isPhoneUI()){phoneNav(act);return}
 $$('[data-train]').forEach(x=>x.classList.toggle('on',x.dataset.train===act));
 tab('train');
 if(act==='retry'){if(retryScope()==='history')startRetryHistory();else startRetryCurrent()}
 else if(act==='openings')startOpenings();
 else if(act==='whatif')startPlay(START);
});
/* Warstwy strzałek */
function bindLayer(id,key){const cb=$(id);cb.checked=!!S.layers[key];cb.onchange=()=>{S.layers[key]=cb.checked;LS.set('tp_layers',S.layers);draw()}}
bindLayer('#lyE','engine');bindLayer('#lyT','theory');bindLayer('#lyX','threats');
$('#elo').oninput=e=>{$('#eloV').textContent=e.target.value;updateEloNote();draw()};
/* ===== Trwały zapis ustawień użytkownika (localStorage): suwaki, listy wyboru, opcje treningu i otwarć ===== */
(function initSavedSettings(){
 const specs=[['#elo','elo','input'],['#depth','depth','change'],['#opp','opp','change'],['#playCol','playCol','change'],['#replyMode','replyMode','change'],
  ['#openMode','openMode','change'],['#openCol','openCol','change'],['#openSrc','openSrc','change'],['#studyMode','studyMode','change'],
  ['#keepBothArrows','keepBothArrows','change'],['#openShowBetter','openShowBetter','change']];
 const get=k=>{try{const v=localStorage.getItem('tp_set_'+k);return v==null?null:JSON.parse(v)}catch(e){return null}};
 const put=(k,v)=>{try{localStorage.setItem('tp_set_'+k,JSON.stringify(v))}catch(e){}};
 for(const [sel,key,ev] of specs){
  const el=$(sel);if(!el)continue;
  let v=get(key);
  /* Starsze zapisane ustawienie głębokości 10/12 dawało zbyt słabą analizę — podnosimy do nowej zalecanej wartości */
  if(key==='depth'&&v!=null&&Number(v)<16)v='16';
  if(v!=null){
   if(el.type==='checkbox')el.checked=!!v;
   else if(el.tagName==='SELECT'){if(Array.from(el.options||[]).some(o=>o.value===String(v)))el.value=String(v)}
   else el.value=String(v);
  }
  el.addEventListener(ev,()=>{put(key,el.type==='checkbox'?el.checked:el.value);if(sel==='#elo'){const lv=$('#eloV');if(lv)lv.textContent=el.value}});
 }
 const eloEl=$('#elo');if(eloEl){const lv=$('#eloV');if(lv)lv.textContent=eloEl.value}
 try{updateEloNote()}catch(e){}
})();
/* Zapamiętywanie kluczy między sesjami (#rememberKeys) + czyszczenie zapisanych kluczy (#clearKeysBtn) */
(function initKeyPrefs(){
 const cb=$('#rememberKeys'),prefKey='tp_remember_keys';
 if(cb){
  cb.disabled=false;
  cb.checked=LS.get(prefKey,true)!==false;
  cb.title=cb.checked?'Klucze są zapisywane na tym urządzeniu i przetrwają zamknięcie karty oraz aktualizacje.':'Klucze są przechowywane tylko do zamknięcia karty (sessionStorage).';
  if(!cb.checked){
   KEY_KEYS.forEach(k=>{try{const v=localStorage.getItem(k);if(v!=null){if(sessionStorage.getItem(k)==null)sessionStorage.setItem(k,v);localStorage.removeItem(k)}}catch(e){}});
  }
  cb.onchange=()=>{
   const on=!!cb.checked;
   LS.set(prefKey,on);
   cb.title=on?'Klucze są zapisywane na tym urządzeniu i przetrwają zamknięcie karty oraz aktualizacje.':'Klucze są przechowywane tylko do zamknięcia karty (sessionStorage).';
   if(!on){
    KEY_KEYS.forEach(k=>{try{const v=localStorage.getItem(k);if(v!=null){if(sessionStorage.getItem(k)==null)sessionStorage.setItem(k,v);localStorage.removeItem(k)}}catch(e){}});
   }else{
    KEY_KEYS.forEach(k=>{try{const v=sessionStorage.getItem(k);if(v!=null&&localStorage.getItem(k)==null)localStorage.setItem(k,v)}catch(e){}});
   }
   try{aiModeLabel()}catch(e){}
  };
 }
 const cl=$('#clearKeysBtn');
 if(cl)cl.onclick=()=>{
  KEY_KEYS.forEach(k=>{try{localStorage.removeItem(k)}catch(e){}try{sessionStorage.removeItem(k)}catch(e){}});
  const t=$('#tok'),a=$('#aiKey');if(t)t.value='';if(a)a.value='';
  try{geminiLastKeyValue='';setAiModelsList([]);aiModeLabel()}catch(e){}
  const m=$('#aiCfgMsg');if(m){m.textContent='Wyczyszczono zapisane klucze (AI i Lichess).';setTimeout(()=>{if(m.textContent==='Wyczyszczono zapisane klucze (AI i Lichess).')m.textContent=''},2500)}
 };
})();
/* Token Lichess: zapis w zależności od opcji „Zapamiętaj klucze” (sessionStorage / localStorage) + wczytanie przy starcie */
try{$('#tok').value=keyStore().get('tp_lichess_tok','')||''}catch(e){}
const saveTok=()=>{try{keyStore().set('tp_lichess_tok',$('#tok').value)}catch(e){}};
$('#tok').addEventListener('input',saveTok);
$('#tok').addEventListener('change',()=>{saveTok();for(const k in EXE)delete EXE[k];for(const k in OPEN)delete OPEN[k];for(const k in BOOK)delete BOOK[k];BOOK_AUTH=false;draw()});
/* Linie silnika (MultiPV): 1 najlepsza vs Top 3 — localStorage (tp_multipv), domyślnie 3 w analizie */
function setMultipv(v){
 S.engMpv=v===1?1:3;
 LS.set('tp_multipv',S.engMpv);
 ['#multipv','#multipvSide'].forEach(id=>{const el=$(id);if(el&&String(el.value)!==String(S.engMpv))el.value=String(S.engMpv)});
 updateEloNote();if(S.summary)renderSummaryDom();draw();
 /* Włączenie Top 3 przy analizie wykonanej na 1 linii: dolicz brakujące linie od razu */
 if(S.engMpv===3&&!S.analyzing&&S.moves.length&&anaValidCount()>0&&analysisNeedsTop3()){
  notify('Przeliczam analizę ponownie, aby wygenerować Top 3 linie silnika…','stat');
  runGameAnalysis();
 }
}
['#multipv','#multipvSide'].forEach(id=>{const el=$(id);if(el){el.value=String(S.engMpv);el.onchange=()=>setMultipv(+el.value)}});
if($('#engLines'))$('#engLines').addEventListener('click',async e=>{
 const b=e.target.closest('#engTop3Btn');if(!b||S.analyzing||!S.moves.length)return;
 if(S.curGameId){try{await IDB.del(S.curGameId)}catch(err){}}
 runGameAnalysis();
});
/* Wersja aplikacji (z parametru ?v= w adresie app.js — ten sam numer co VERSION w sw.js) — wyświetlana małym drukiem w menu */
(function showAppVersion(){
 try{
  const src=($('script[src*="app.js"]')||{}).src||'',m=src.match(/[?&]v=([^&#]+)/);
  const ver=m?decodeURIComponent(m[1]):'dev';
  const label=/^v/i.test(ver)?ver:'v'+ver;
  const el=$('#appVer');if(el)el.textContent='Wersja aplikacji: '+label;
  const top=$('#appVerTop');if(top)top.textContent=label;
  const mob=$('#mAppVer');if(mob)mob.textContent=label;
 }catch(e){}
})();
/* =====================================================================
   Wybór figury przy promocji piona
   ===================================================================== */
function openPromo(from,to){
 const g=gOf();if(!g)return;
 promo={from,to,color:g.turn(),drag:fromDrag};
 const box=$('#promo');
 box.innerHTML=['q','r','b','n'].map(t=>`<button type="button" data-p="${t}" title="${PROMO_NAME[t]}"><span class="psym">${pieceSvg(promo.color,t,'promo-'+t)}</span><span class="plbl">${PROMO_NAME[t]}</span></button>`).join('');
 box.hidden=false;positionPromo();
}
function positionPromo(){
 if(!promo)return;
 const br=$('.bwrap').getBoundingClientRect(),sr=SQE[promo.to].getBoundingClientRect(),box=$('#promo');
 const w=Math.max(180,Math.min(br.width-8,300));
 box.style.width=w+'px';
 const cx=sr.left-br.left+sr.width/2,left=Math.max(4,Math.min(Math.max(4,br.width-w-4),cx-w/2));
 const h=box.offsetHeight||62,sqTop=sr.top-br.top,sqH=sr.height;
 let top;
 if(sqTop+sqH+h+8<=br.height)top=sqTop+sqH+6;else top=Math.max(4,sqTop-h-6);
 box.style.left=left+'px';box.style.top=top+'px';
}
function closePromo(){if(!promo)return;promo=null;$('#promo').hidden=true}
$('#promo').addEventListener('click',e=>{
 const b=e.target.closest('button[data-p]');if(!b||!promo)return;
 const p=promo;closePromo();
 if(p.drag){suppressFlip=true;suppressFlipKey=flipPosKey(curView().fen)}
 tryMove(p.from,p.to,b.dataset.p);
});
addEventListener('resize',()=>{if(promo)positionPromo()});

/* =====================================================================
   Ruchy: klik i przeciąganie
   ===================================================================== */
function sqAt(x,y){const r=BD.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;
 let f=Math.floor((x-r.left)/r.width*8),k=Math.floor((y-r.top)/r.height*8);if(S.flip){f=7-f;k=7-k}return FILES[f]+(8-k)}
function tryMove(from,to,promoChoice){
 const g=gOf();if(!g)return false;
 const mv=g.moves({square:from,verbose:true}).find(m=>m.to==to);if(!mv)return false;
 if(mv.promotion&&!promoChoice){S.sel=null;S.prev=null;openPromo(from,to);draw();return true}
 const m={from,to,promotion:mv.promotion?(promoChoice||'q'):undefined};
 S.sel=null;S.prev=null;closePromo();
 if(S.mode=='retry')retryMove(m);
 else if(S.mode=='openings')openingsMove(m);
 else{
  if(S.mode=='view'){
   /* Ruch eksploracyjny z Analizy: zapamiętaj punkt rozgałęzienia branchPly = K */
   const bp=S.ply,bf=S.flip;
   const startCp=anaCp(S.ana[bp]);
   const startBest=(S.ana[bp]&&S.ana[bp].lines&&S.ana[bp].lines[0]&&S.ana[bp].lines[0].pv&&S.ana[bp].lines[0].pv[0])||null;
   tab('train');startPlay(S.fens[bp],true,'explore');
   PL.branchPly=bp;PL.branchFlip=bf;PL.branchBest=startBest;PL.cp=startCp;PL.barCp=startCp;
   if(isPhoneUI())mOpenScreen('play');
  }
  playMove(m);
 }
 return true;
}
function onSq(sq){const g=gOf();if(!g)return;if(S.sel&&tryMove(S.sel,sq))return;const p=g.get(sq);S.sel=p&&p.color==g.turn()&&S.sel!=sq?sq:null;draw()}
/* Oczekiwanie na ręczne wykonanie ruchu przeciwnika (wolny trening, otwarcia, kursy) */
function isWaitingManualReply(){
 if(promo)return false;
 if(S.mode==='play')return !!(P&&PL&&PL.pendingReply&&$('#opp').value==='eng'&&replyMode()==='manual'&&P.turn()!=PL.uc&&!P.game_over());
 if(S.mode==='openings'&&S.open&&S.open.pendingReply&&replyMode()==='manual'&&!S.open.busy)return true;
 return false;
}
/* Tryb „po kliknięciu”: lewy klik w dowolne miejsce szachownicy natychmiast wykonuje ruch przeciwnika */
BD.addEventListener('click',e=>{
 if(e.button!==0||!isWaitingManualReply())return;
 e.preventDefault();
 doStepReply();
});
let ghost=null,ghostRaf=0,rmbFrom=null;
/* Kalibracja przeciągania na telefonie: lekki wizualny offset ghosta nad palcem (w wysokościach pola) i skala;
   pole docelowe jest liczone dokładnie pod palcem (bez offsetu). */
const DRAG_TOUCH_OFFSET_SQ=0.25;
const DRAG_TOUCH_SCALE=1.4;
const DRAG_MOUSE_SCALE=1.0;
function dragOffset(pt){
 if(pt!=='touch')return 0;
 const r=BD.getBoundingClientRect();
 return DRAG_TOUCH_OFFSET_SQ*(r.height/8);
}
function ghostScale(pt){return pt==='touch'?DRAG_TOUCH_SCALE:DRAG_MOUSE_SCALE}
function setGhostTransform(el,x,y){
 const s=el._scale!=null?el._scale:DRAG_MOUSE_SCALE;
 el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${s})`;
}
function stopGhostRaf(){if(ghostRaf){cancelAnimationFrame(ghostRaf);ghostRaf=0}}
function ghostFollowStep(){
 ghostRaf=0;
 if(!ghost||!DR||!DR.drag)return;
 setGhostTransform(ghost,DR.tx,DR.ty);
}
function startGhostFollow(){
 if(ghostRaf)return;
 ghostRaf=requestAnimationFrame(ghostFollowStep);
}
function removeGhostInstant(){
 stopGhostRaf();
 if(ghost){ghost.remove();ghost=null}
}
function animateGhostDrop(targetSq){
 if(!ghost)return;
 const el=ghost;ghost=null;stopGhostRaf();
 const sq=targetSq&&SQE[targetSq]?SQE[targetSq]:null;
 if(!sq){el.remove();return}
 const r=sq.getBoundingClientRect();
 el.classList.remove('lift');el.classList.add('drop-anim');
 setGhostTransform(el,r.left+r.width/2,r.top+r.height/2);
 setTimeout(()=>el.remove(),170);
}
function setDropSq(t){
 if(!DR||DR.drop===t)return;
 if(DR.drop&&SQE[DR.drop])SQE[DR.drop].classList.remove('drop');
 DR.drop=t||null;
 if(t&&SQE[t])SQE[t].classList.add('drop');
}
function markDragSource(sq){
 const el=SQE[sq];
 for(const s in SQE){
  const x=SQE[s];
  let changed=false;
  if(x!==el&&(x.classList.contains('sel')||x.classList.contains('drag-src'))){x.classList.remove('sel','drag-src');changed=true}
  const dots=x.querySelectorAll('.dot');
  if(dots.length){dots.forEach(dt=>dt.remove());changed=true}
  if(changed)delete SC[s];
 }
 if(el){el.classList.add('sel','drag-src');delete SC[sq]}
}
/* Prawy przycisk myszy na szachownicy: bez menu kontekstowego przeglądarki */
BD.addEventListener('contextmenu',e=>e.preventDefault());
BD.addEventListener('pointerdown',e=>{
 if(DR)return;
 const q=e.target.closest('.sq');if(!q)return;
 if(e.button===2){rmbFrom=q.dataset.sq;return}
 if(e.button>0)return;
 boardFocusSq=q.dataset.sq;
 /* Lewy klik na planszy czyści własne oznaczenia (kółka i strzałki) */
 if(S.marks.sq.size||S.marks.arr.length){clearMarks();draw()}
 if(promo){closePromo();draw();return}
 if(S.prev){S.prev=null;draw()}
 const g=gOf();if(!g)return;const sq=q.dataset.sq,p=g.get(sq);
 DR={sq,x:e.clientX,y:e.clientY,drag:false,own:!!(p&&p.color==g.turn()),p,pt:e.pointerType||'mouse',pid:e.pointerId,drop:null,off:0,scale:1};
});
addEventListener('pointermove',e=>{
 if(!DR||!DR.own)return;
 if(e.pointerId!=null&&DR.pid!=null&&e.pointerId!==DR.pid)return;
 if(!DR.drag){
  const touch=DR.pt==='touch',thr=touch?10:6;
  if(Math.hypot(e.clientX-DR.x,e.clientY-DR.y)<thr)return;
  if(!gOf()){DR=null;return}
  const off=dragOffset(DR.pt),r=BD.getBoundingClientRect(),gs=r.width/8;
  DR.drag=true;DR.off=off;DR.scale=ghostScale(DR.pt);
  DR.tx=e.clientX;DR.ty=e.clientY-off;
  S.sel=DR.sq;markDragSource(DR.sq);
  ghost=document.createElement('div');ghost.className='ghost '+DR.p.color;ghost.innerHTML=pieceSvg(DR.p.color,DR.p.type,'ghost');
  ghost.style.width=gs+'px';ghost.style.height=gs+'px';
  ghost._scale=DR.scale;ghost.style.setProperty('--ghost-scale',String(DR.scale));
  setGhostTransform(ghost,DR.tx,DR.ty);
  document.body.append(ghost);ghost.classList.add('lift');
  try{BD.setPointerCapture(DR.pid)}catch(err){}
  setDropSq(sqAt(e.clientX,e.clientY));
  return;
 }
 DR.tx=e.clientX;DR.ty=e.clientY-(DR.off||0);
 startGhostFollow();
 setDropSq(sqAt(e.clientX,e.clientY));
});
addEventListener('pointerup',e=>{
 /* Prawy przycisk: klik w to samo pole = czerwone oznaczenie pola; przeciągnięcie = własna strzałka */
 if(rmbFrom!==null&&e.button===2){
  const from=rmbFrom;rmbFrom=null;
  const t=sqAt(e.clientX,e.clientY);if(!t)return;
  if(t===from){
   if(S.marks.sq.has(t))S.marks.sq.delete(t);else S.marks.sq.add(t);
  }else{
   const col=e.shiftKey?'#7fb069':(e.ctrlKey||e.metaKey)?'#4aa3ff':e.altKey?'#e5484d':'#ffa400';
   const idx=S.marks.arr.findIndex(a=>a[0]===from&&a[1]===t);
   if(idx>=0){
    if(S.marks.arr[idx][2]===col)S.marks.arr.splice(idx,1);
    else S.marks.arr[idx]=[from,t,col,null,'user',0.90,'user'];
   }else S.marks.arr.push([from,t,col,null,'user',0.90,'user']);
  }
  draw();return;
 }
 rmbFrom=null;
 if(!DR)return;
 const d=DR;
 if(e.pointerId!=null&&d.pid!=null&&e.pointerId!==d.pid)return;
 DR=null;
 if(d.drop&&SQE[d.drop])SQE[d.drop].classList.remove('drop');
 const t=sqAt(e.clientX,e.clientY);
 if(d.drag){
  const wasView=S.mode==='view';
  fromDrag=true;
  let ok=false;if(t)ok=tryMove(d.sq,t);
  if(!ok){S.sel=null;fromDrag=false}
  else if(promo)fromDrag=false;
  if(ok)removeGhostInstant();else animateGhostDrop(d.sq);
  const enteredExplore=wasView&&S.mode==='play'&&PL&&PL.kind==='explore';
  /* view → explore przenosi DOM planszy w tryMove; draw/pomiary dopiero w następnym rAF */
  if(enteredExplore)requestDraw();else draw();
  if(fromDrag&&!enteredExplore&&!busy){const nowKey=flipPosKey(curView().fen);if(flipPrev&&flipPrev.posKey===nowKey){fromDrag=false;suppressFlip=false;suppressFlipKey=''}}
 }else{
  removeGhostInstant();
  if(t)onSq(t);
 }});
addEventListener('pointercancel',e=>{
 if(DR&&e.pointerId!=null&&DR.pid!=null&&e.pointerId!==DR.pid)return;
 const d=DR;DR=null;
 if(d&&d.drop&&SQE[d.drop])SQE[d.drop].classList.remove('drop');
 if(d&&d.drag&&ghost)animateGhostDrop(d.sq);
 else{stopGhostRaf();if(ghost){ghost.remove();ghost=null}}
 if(d&&d.drag){S.sel=null;fromDrag=false}
 rmbFrom=null;draw();
});
BD.addEventListener('lostpointercapture',e=>{
 if(e.target!==BD||!DR||!DR.drag)return;
 if(e.pointerId!=null&&DR.pid!=null&&e.pointerId!==DR.pid)return;
 const d=DR;DR=null;
 if(d.drop&&SQE[d.drop])SQE[d.drop].classList.remove('drop');
 if(ghost)animateGhostDrop(d.sq);else stopGhostRaf();
 if(d.drag){S.sel=null;fromDrag=false}
 draw();
});

/* =====================================================================
   Powtórka błędów — kontekst: czerwona strzałka + wyjaśnienie
   ===================================================================== */
function plSan(s){
 if(!s)return '';
 const map={N:'S',B:'G',R:'W',Q:'H',K:'K'};
 return String(s).replace(/^([NBRQ])/,(m,c)=>map[c]).replace(/=([NBRQ])/g,(m,c)=>'='+map[c]);
}
function moveLabel(i,s){return i%2===0?`${Math.floor(i/2)+1}. ${plSan(s)}`:`${Math.floor(i/2)+1}... ${plSan(s)}`}
function lineText(sanArr,fen,max=10){
 const parts=(fen||START).split(' '),turn=parts[1]||'w';let num=+(parts[5]||1),white=turn=='w',first=true,out=[];
 (sanArr||[]).slice(0,max).forEach(s=>{
  if(white){out.push(`${num}. ${plSan(s)}`);white=false}
  else{if(first)out.push(`${num}... ${plSan(s)}`);else out.push(plSan(s));white=true;num++}
  first=false;
 });
 return out.join(' ');
}
/* =====================================================================
   Interaktywny podgląd ruchów: parser notacji PL/EN + podgląd na #board
   ===================================================================== */
const SAN_PL2EN={S:'N',G:'B',W:'R',H:'Q',K:'K'};
function parseSanOnFen(fen,tok){
 const ck=fen+'\u0000'+String(tok==null?'':tok);
 if(Object.prototype.hasOwnProperty.call(PARSE_CACHE,ck)){const hit=PARSE_CACHE[ck];delete PARSE_CACHE[ck];PARSE_CACHE[ck]=hit;return hit}
 let s=String(tok||'').trim();if(!s)return cacheSet(PARSE_CACHE,ck,null);
 s=s.replace(/^0-0-0/i,'O-O-O').replace(/^0-0/i,'O-O');
 s=s.replace(/^([SGWH])/,m=>SAN_PL2EN[m]||m);
 s=s.replace(/=([SGWH])/g,(m,c)=>'='+(SAN_PL2EN[c]||c));
 const am=s.match(/[!?]+$/);if(am)s=s.slice(0,-am[0].length);
 /* Promocja bez znaku „=” w notacji polskiej, np. fxg1S+ / e8H */
 s=s.replace(/^([a-h](?:x[a-h])?[1-8])([SGHWNBRQ])(?=[+#]?$)/i,(m,base,p)=>base+'='+(SAN_PL2EN[p.toUpperCase()]||p.toUpperCase()));
 if(!s)return cacheSet(PARSE_CACHE,ck,null);
 try{new Chess(fen)}catch(e){return cacheSet(PARSE_CACHE,ck,null)}
 const candidates=[s,s.replace(/[+#]+$/,'')];
 for(const cand of candidates){
  if(!cand)continue;
  try{const g=new Chess(fen),mv=g.move(cand);if(mv)return cacheSet(PARSE_CACHE,ck,{mv,after:g.fen()})}catch(e){}
 }
 const g=new Chess(fen),target=candidates[candidates.length-1].replace(/0/g,'O');
 for(const m of g.moves({verbose:true})){
  const clean=String(m.san).replace(/[+#]+$/,'');
  if(clean===target){
   try{const g2=new Chess(fen),mm=g2.move({from:m.from,to:m.to,promotion:m.promotion});if(mm)return cacheSet(PARSE_CACHE,ck,{mv:mm,after:g2.fen()})}catch(e){}
  }
 }
 /* Łagodne dopasowanie: nadmiarowa dezambiguacja (np. Nce7, gdy tylko skoczek z c może wejść na e7)
    bywa używana w kursach PGN; sprawdzamy pion/figurę, pole docelowe i podaną kolumnę/linię. */
 const pm=target.match(/^([NBRQK])([a-h])?([1-8])?(x)?([a-h][1-8])(?:=([NBRQ]))?$/);
 if(pm){
  for(const m of g.moves({verbose:true})){
   if(String(m.piece).toUpperCase()!==pm[1])continue;
   if(m.to!==pm[5])continue;
   if((m.promotion?String(m.promotion).toUpperCase():'')!==(pm[6]||''))continue;
   if(pm[2]&&m.from[0]!==pm[2])continue;
   if(pm[3]&&m.from[1]!==pm[3])continue;
   if(pm[4]&&!m.captured)continue;
   try{const g2=new Chess(fen),mm=g2.move({from:m.from,to:m.to,promotion:m.promotion});if(mm)return cacheSet(PARSE_CACHE,ck,{mv:mm,after:g2.fen()})}catch(e){}
  }
 }
 return cacheSet(PARSE_CACHE,ck,null);
}
function peekMoveHtml(display,fenBefore,mv,after){
 const uci=mv.from+mv.to+(mv.promotion||'');
 return `<span class="mv-peek" data-fen="${esc(after)}" data-fen-before="${esc(fenBefore)}" data-uci="${esc(uci)}" data-san="${esc(mv.san)}">${esc(display)}</span>`;
}
function renderMoveToken(tok,state){
 const ck=state.fen+'|'+tok;
 if(Object.prototype.hasOwnProperty.call(TOKEN_CACHE,ck)){
  const hit=TOKEN_CACHE[ck];delete TOKEN_CACHE[ck];TOKEN_CACHE[ck]=hit;
  state.fen=hit.nextFen;return hit.html;
 }
 const preM=tok.match(/^[(\[{"'„”]+/),pre=preM?preM[0]:'';
 let rest=pre?tok.slice(pre.length):tok;
 const postM=rest.match(/[)\]}"'””.,;:]+$/),post=postM?postM[0]:'';
 if(post)rest=rest.slice(0,-post.length);
 if(!rest)return cacheSet(TOKEN_CACHE,ck,{html:esc(tok),nextFen:state.fen}).html;
 if(/^\d+\.{1,3}$/.test(rest))return cacheSet(TOKEN_CACHE,ck,{html:esc(tok),nextFen:state.fen}).html;
 const numM=rest.match(/^(\d+\.{1,3})(.+)$/);
 if(numM){
  const html=esc(pre+numM[1])+renderMoveToken(numM[2],state)+esc(post);
  return cacheSet(TOKEN_CACHE,ck,{html,nextFen:state.fen}).html;
 }
 const parsed=parseSanOnFen(state.fen,rest);
 if(parsed){
  const html=peekMoveHtml(rest,state.fen,parsed.mv,parsed.after);
  state.fen=parsed.after;
  return cacheSet(TOKEN_CACHE,ck,{html:esc(pre)+html+esc(post),nextFen:state.fen}).html;
 }
 return cacheSet(TOKEN_CACHE,ck,{html:esc(tok),nextFen:state.fen}).html;
}
function renderInteractiveMoves(textOrMoves,baseFen){
 let text=Array.isArray(textOrMoves)?lineText(textOrMoves,baseFen||START,textOrMoves.length):String(textOrMoves==null?'':textOrMoves);
 if(!text)return '';
 let startFen=(baseFen&&typeof baseFen==='string')?baseFen:START;
 try{new Chess(startFen)}catch(e){startFen=START}
 const state={fen:startFen};
 return text.split(/(\s+)/).map(part=>{
  if(!part)return '';
  if(/^\s+$/.test(part))return esc(part).replace(/\n/g,'<br>');
  return renderMoveToken(part,state);
 }).join('');
}
const PEEK={data:null,el:null,sticky:false};
function buildPeekData(el){
 if(!el)return null;
 const fenAfter=el.dataset.fen,fenBefore=el.dataset.fenBefore,uci=el.dataset.uci||'';
 if(!fenAfter||!fenBefore)return null;
 let mvObj=null,infoObj=null;
 try{const g=new Chess(fenBefore);mvObj=g.move(uci2m(uci));if(mvObj)infoObj=info(fenBefore,mvObj)}catch(e){}
 const from=mvObj?mvObj.from:uci.slice(0,2),to=mvObj?mvObj.to:uci.slice(2,4),arrows=[];
 if(from&&to)arrows.push([from,to,'#4aa3ff',null,'peek',0.95,'peek']);
 if(infoObj&&infoObj.a)infoObj.a.forEach(a=>arrows.push([a[0],a[1],a[2],a[3],'peek',a[5],a[6]]));
 const infoList=infoObj&&infoObj.t&&infoObj.t.length?infoObj.t.slice():[TL_INFO_FALLBACK];
 return{fen:fenAfter,fenBefore,uci,san:mvObj?mvObj.san:(el.dataset.san||''),display:el.textContent||el.dataset.san||'',last:from&&to?[from,to]:[],arrows,infoList,infoText:infoList.join('; ')};
}
function updatePeekUI(){
 const top=$('#peekTop'),bar=$('#peekBar'),btn=$('#peekExit');
 if(!top||!bar||!btn)return;
 const d=PEEK.data;
 if(!d){top.hidden=true;bar.innerHTML='';btn.hidden=true;return}
 top.hidden=false;btn.hidden=!PEEK.sticky;
 bar.innerHTML=`<span class="peek-lbl">Podgląd ruchu</span><b>${esc(d.display)}</b><span class="peek-info">— ${esc(d.infoText)}</span>`;
}
let peekHoverTimer=null,peekHoverEl=null;
let peekBoardOnly=false;
function clearPeekHover(){if(peekHoverTimer){clearTimeout(peekHoverTimer);peekHoverTimer=null}peekHoverEl=null}
function closePeek(redraw=true){
 clearPeekHover();
 document.querySelectorAll('.mv-peek.active').forEach(x=>x.classList.remove('active'));
 const had=!!PEEK.data;
 PEEK.data=null;PEEK.el=null;PEEK.sticky=false;
 updatePeekUI();
 if(redraw&&had){peekBoardOnly=true;draw();peekBoardOnly=false}
}
function openPeek(el,sticky){
 if(!el||!el.classList||!el.classList.contains('mv-peek'))return;
 if(sticky&&PEEK.sticky&&PEEK.el===el){closePeek();return}
 if(!sticky&&PEEK.sticky)return;
 const d=buildPeekData(el);if(!d)return;
 document.querySelectorAll('.mv-peek.active').forEach(x=>{if(x!==el)x.classList.remove('active')});
 el.classList.add('active');
 const same=PEEK.data&&PEEK.el===el&&PEEK.data.fen===d.fen&&PEEK.sticky===!!sticky;
 PEEK.data=d;PEEK.el=el;PEEK.sticky=!!sticky;
 updatePeekUI();
 if(!same){peekBoardOnly=true;draw();peekBoardOnly=false}
}
let peekPointerType='mouse';
document.addEventListener('pointerdown',e=>{peekPointerType=e.pointerType||'mouse'},true);
document.addEventListener('mouseover',e=>{
 const el=e.target&&e.target.closest?e.target.closest('.mv-peek'):null;if(!el)return;
 if(PEEK.sticky)return;
 if(PEEK.el===el&&PEEK.data)return;
 clearPeekHover();peekHoverEl=el;
 /* lekki debounce 60 ms przy najeżdżaniu kursorem */
 peekHoverTimer=setTimeout(()=>{
  peekHoverTimer=null;
  if(PEEK.sticky||peekHoverEl!==el)return;
  if(!document.contains(el)){peekHoverEl=null;return}
  openPeek(el,false);
 },60);
});
document.addEventListener('mouseout',e=>{
 const el=e.target&&e.target.closest?e.target.closest('.mv-peek'):null;if(!el)return;
 if(PEEK.sticky)return;
 if(e.relatedTarget&&el.contains(e.relatedTarget))return;
 if(peekHoverEl===el)clearPeekHover();
 if(PEEK.el===el)closePeek();
});
document.addEventListener('click',e=>{
 const el=e.target&&e.target.closest?e.target.closest('.mv-peek'):null;if(!el)return;
 const coarse=!!(window.matchMedia&&window.matchMedia('(hover: none), (pointer: coarse)').matches);
 const isTouch=peekPointerType==='touch'||peekPointerType==='pen'||coarse;
 if(!isTouch)return;
 e.preventDefault();
 if(PEEK.sticky&&PEEK.el===el)closePeek();
 else openPeek(el,true);
});
const peekExitBtn=$('#peekExit');
if(peekExitBtn)peekExitBtn.onclick=()=>closePeek();
function pvSan(fen,pv,max=12){
 const g=new Chess(fen),out=[];
 for(const u of (pv||[]).slice(0,max)){let m=null;try{m=g.move(uci2m(u))}catch(e){m=null}if(!m)break;out.push(m.san)}
 return out;
}
function formatEval(cp){
 if(cp==null||!isFinite(cp))return 'brak oceny';
 if(Math.abs(cp)>=9000){const n=Math.max(1,Math.round((10000-Math.abs(cp))/10));return `mat w ${n} ${cp>0?'dla białych':'dla czarnych'}`}
 const p=cp/100;return `${p>0?'+':''}${p.toFixed(2)} (${cp>60?'przewaga białych':cp<-60?'przewaga czarnych':'wyrównana pozycja'})`;
}
function evalShort(cp){
 if(cp==null||!isFinite(cp))return 'brak oceny';
 if(Math.abs(cp)>=9000){const n=Math.max(1,Math.round((10000-Math.abs(cp))/10));return (cp>0?'+M':'-M')+n}
 return (cp>0?'+':'')+(cp/100).toFixed(2);
}
function movesTextFrom(arr,start){
 let out=[];for(let k=Math.max(0,start|0);k<arr.length;k++){out.push(k%2==0?`${k/2+1}. ${arr[k]}`:(k===start?`${Math.floor(k/2)+1}... ${arr[k]}`:arr[k]))}return out.join(' ');
}
function replyInfo(last){
 if(!last||!last.afterAna||!last.afterAna.lines||!last.afterAna.lines.length)return{san:null,arr:[],vm:null};
 const pv=last.afterAna.lines[0].pv,arr=pvSan(last.afterFen,pv,6);
 let vm=null;try{vm=new Chess(last.afterFen).move(uci2m(pv[0]))}catch(e){}
 return{san:arr[0]||null,arr,vm};
}
function retryExplain(i,reveal){
 const m=S.moves[i],c=S.cls[i],a=S.ana[i],b=S.ana[i+1];if(!m||!c)return '';
 const ii=info(S.fens[i],m),label=moveLabel(i,m.san),cl=CL[c.c]||CL.good,ex=explainMove(i,{lazy:true});
 const first=ex&&ex.full?ex.short:(ii.t&&ii.t.length?capFirst(ii.t[0]):'pogorszenie pozycji bez bezpośredniego zagrożenia');
 /* Krótkie podsumowanie (1–2 linijki) */
 let h=`<div class="rx-sum"><div class="rx-sum-top"><span class="rx-move">${esc(label)}</span> <span class="tag" style="background:${cl[2]};color:${tagColor(c.c)}">${cl[0]} ${cl[1]}</span> <span class="rx-eval">Ocena: <b>${evalShort(a&&a.cp)}</b> → <b>${evalShort(b&&b.cp)}</b></span></div><div class="rx-first">Skutek: ${esc(first)}${c.loss!=null?` <span class="mu">(−${Math.max(1,Math.round(c.loss))}% szans${c.missed?' · przeoczenie mata':''})</span>`:''}</div></div>`;
 let det='';
 det+=`<h3>Dlaczego ${esc(label)} był złym ruchem?</h3>`;
 det+=`<p>W partii zagrałeś <b>${esc(label)}</b> <span class="tag" style="background:${cl[2]};color:${tagColor(c.c)}">${cl[0]} ${cl[1]}</span> <span class="mu">(−${Math.max(1,Math.round(c.loss))}% szans${c.missed?' · przeoczenie mata':''})</span>.</p>`;
 const why=[];
 if(c.missed)why.push(c.stillClear?'Przed Twoim ruchem silnik widział wymuszony mat, a po nim przewaga pozostaje wyraźna (co najmniej +2.00), ale mat nie jest już wymuszony — dlatego to niedokładność, a nie podstawka.':'Przed Twoim ruchem silnik widział wymuszony mat, a po nim przewaga została zaprzepaszczona.');
 else if(c.loss>=20)why.push(`Ruch oddaje przeciwnikowi ok. ${Math.round(c.loss)}% szans na wygraną — to praktycznie oddanie partii.`);
 if(ex&&ex.full){}
 else if(ii.t.length)why.push('Po Twoim ruchu: <b>'+esc(ii.t.join('; '))+'</b>.');
 else why.push('Ruch nie stwarza bezpośredniego zagrożenia — strata wynika z pogorszenia pozycji (aktywność figur, struktura pionów, bezpieczeństwo króla).');
 if(why.length)det+='<ul>'+why.map(x=>`<li>${x}</li>`).join('')+'</ul>';
 const rip=ex&&ex.reply&&ex.reply.san?ex.reply:replyInfo({afterFen:S.fens[i+1],afterAna:b});
 if(ex&&ex.full)det+=explainSectionsHtml(ex,{hideWhy:!reveal,skip:['opp']});
 if(rip.san){
  det+=`<p>${esc(xReplySentence(rip,i+1))}</p>`;
  if(rip.arr.length>1)det+=`<p class="mu">Silnik widzi kontynuację: ${renderInteractiveMoves(lineText(rip.arr.slice(0,6),S.fens[i+1],6),S.fens[i+1])}.</p>`;
 }else{
  const ga=new Chess(S.fens[i+1]);
  if(ga.in_stalemate())det+='<p>Po Twoim ruchu powstał <b>pat</b> — partia kończy się remisem.</p>';
  else if(ga.in_checkmate())det+='<p>Po Twoim ruchu dałeś <b>mata</b>.</p>';
 }
 det+=`<p class="mu">Ocena: przed ruchem <b>${evalShort(a&&a.cp)}</b> → po ruchu <b>${evalShort(b&&b.cp)}</b>.</p>`;
 if(reveal&&a&&a.lines&&a.lines.length){
  const bpv=pvSan(S.fens[i],a.lines[0].pv,6);
  det+=`<p class="goodline">Lepszy wybór: <b>${esc(moveLabel(i,bpv[0]||san(S.fens[i],a.lines[0].pv[0])))}</b> — wariant silnika: ${renderInteractiveMoves(lineText(bpv,S.fens[i],6),S.fens[i])}.</p>`;
  if(a.lines[0].pv&&a.lines[0].pv.length)det+=`<p class="mu small"><b>Wariant główny silnika (PV):</b> ${renderInteractiveMoves(lineText(bpv,S.fens[i],6),S.fens[i])}</p>`;
 }else det+='<p class="mu small">Zielona strzałka z rozwiązaniem pojawi się dopiero, gdy znajdziesz lepszy ruch (lub klikniesz „Pokaż rozwiązanie”).</p>';
 h+=`<details class="more-det"><summary>Szczegóły</summary><div class="det-body">${det}</div></details>`;
 return h;
}function renderRetryBox(){
 const box=$('#retryBox');
 if(S.mode!='retry'||!S.retry){box.hidden=true;return}
 const r=S.retry,i=r.list[r.pos];box.hidden=false;
 let h=retryExplain(i,r.done||r.show);
 if(r.badAnim){
  if(r.badAnim.idx>=r.badAnim.steps.length-1){
   h+=r.badAnim.expl;
   h+=`<div class="bad-back-wrap"><button id="badBackB2" type="button" class="pri">↩ Wróć do pozycji sprzed błędu</button></div>`;
  }else{
   h+=`<p class="mu small" style="margin-top:8px">Odtwarzanie kontynuacji złego ruchu… (krok ${r.badAnim.idx}/${Math.max(1,r.badAnim.steps.length-1)})</p>`;
  }
 }
 if(r.anim&&r.anim.expl){
  h+=r.anim.expl;
  if(r.anim.steps&&r.anim.steps.length>1)h+=`<p class="mu small">Kontynuacja: krok ${r.anim.idx}/${r.anim.steps.length-1}${r.anim.idx<r.anim.steps.length-1?' — odtwarzanie co 700 ms…':' — zakończono.'}</p>`;
 }
 const _op=captureDetailsOpen(box);box.innerHTML=h;restoreDetailsOpen(box,_op);
 box.onclick=e=>{if(e.target.closest('#badBackB2'))retryBackToPosition()};
}
function retryBackToPosition(){stopRetryAnim(true);showRetry();msg('Wrócono do pozycji sprzed błędu — spróbuj jeszcze raz lub kliknij „Podpowiedź”.');draw();if(S.retry)S.retry.barCp=null}
/* =====================================================================
   Zbiorcza powtórka błędów z ostatnich 15 zapisanych partii (IndexedDB)
   ===================================================================== */
const RETRY_CATS={opening:'Błędy w otwarciu',blunder:'Podstawki taktyczne',mistake:'Błędy w grze środkowej',endgame:'Końcówki'};
const RETRY_PROG_KEY='tp_retry_progress';
function retryProgressLoad(){
 try{
  const o=JSON.parse(localStorage.getItem(RETRY_PROG_KEY)||'{}');
  if(!o||typeof o!=='object'||Array.isArray(o))return{};
  if(o.solved&&typeof o.solved==='object'&&!Array.isArray(o.solved)){
   const before=Object.keys(o.solved).length;trimOldestEntries(o.solved,500);
   if(Object.keys(o.solved).length!==before)LS.set(RETRY_PROG_KEY,o);
  }else if(o.solved)delete o.solved;
  return o;
 }catch(e){return{}}
}
function retryProgressSave(o){
 const src=(o&&typeof o==='object')?o:{};
 const out=Object.assign({},src);
 if(src.solved&&typeof src.solved==='object'&&!Array.isArray(src.solved)){
  out.solved=Object.assign({},src.solved);trimOldestEntries(out.solved,500);
  if(!Object.keys(out.solved).length)delete out.solved;
 }
 return LS.set(RETRY_PROG_KEY,out);
}
function retryProgressPatch(patch){const p=retryProgressLoad();Object.assign(p,patch||{});retryProgressSave(p);return p}
function retryScope(){const el=$('#retryScope');return el&&el.value==='history'?'history':'current'}
function gameShortLabel(rec){
 const h=(rec&&rec.headers)||{};
 const w=h.White||'?',b=h.Black||'?';
 const d=h.Date&&/^\d{4}\.\d{2}\.\d{2}$/.test(h.Date)?' · '+h.Date.replace(/\./g,'-'):'';
 return `${w} – ${b}${d}`;
}
/* Podmienia kontekst S na zapisaną partię z IndexedDB (ruchy, oceny, klasyfikacje, podsumowanie) */
function applyRecordToState(rec){
 if(!rec||!Array.isArray(rec.moves)||!Array.isArray(rec.fens))return false;
 clearMarks();closePromo();
 S.curGameId=rec.id;
 S.curGame={pgn:rec.pgn||'',headers:rec.headers||{},url:rec.url||null,color:rec.color||'w',source:rec.source||null};
 S.moves=rec.moves.map(m=>({san:m.san,from:m.from,to:m.to,promotion:m.promotion||undefined,color:m.color,captured:m.captured||undefined,flags:m.flags||''}));
 S.fens=rec.fens.slice();
 S.ana=(rec.ana||[]).slice();
 S.barCp=null;
 const legacyOnly=Array.isArray(rec.cls)&&rec.cls.some(c=>c&&c.c==='only');
 S.cls=legacyOnly?[]:(rec.cls||[]).slice();
 S.uc=(rec.color==='b')?'b':'w';
 if(rec.user)S.user=rec.user;
 S.opening=rec.opening||null;
 S.D=rec.depth||S.D||12;
 S.aid=(S.aid||0)+1;
 S.ply=Math.max(0,Math.min(S.ply||0,S.fens.length-1));
 try{S.summary=rec.summary?JSON.parse(JSON.stringify(rec.summary)):null}catch(e){S.summary=rec.summary||null}
 if(legacyOnly)S.summary=null
 else if(S.summary&&!S.summary.phases){try{S.summary.phases=computePhaseStats(S.moves,S.fens,S.ana,S.cls)}catch(e){}}
 S.analyzing=false;
 if(legacyOnly){try{classify()}catch(e){S.cls=[];S.summary=null}}
 else if(S.summary)renderSummaryDom();
 $('#reanaBtn').hidden=false;$('#exportPgnBtn').hidden=!S.moves.length;
 $('#prog').style.width='100%';
 return true;
}
/* Wczytanie ostatnich ≤15 zapisanych analiz i zbudowanie listy błędów z kategoriami */
function validRetryRecord(r){
 return !!(r&&r.status!=='partial'&&Array.isArray(r.moves)&&Array.isArray(r.cls)&&Array.isArray(r.fens)&&r.cls.length===r.moves.length&&Array.isArray(r.ana)&&r.ana.length===r.fens.length);
}
async function loadHistoryRetryData(){
 let recs=[];
 try{recs=await IDB.recent(15,{user:S.user||null,filter:validRetryRecord})}catch(e){recs=[]}
 if(!Array.isArray(recs))recs=[];
 recs=recs.filter(validRetryRecord);
 const recsMap={},all=[];
 recs.forEach(rec=>{
  recsMap[rec.id]=rec;
  let phases;
  try{phases=computeGamePhases(rec.moves,rec.fens,rec.cls)}catch(e){phases={list:[]}}
  const color=rec.color==='b'?'b':'w',label=gameShortLabel(rec);
  for(let i=0;i<rec.moves.length;i++){
   const m=rec.moves[i],c=rec.cls[i];if(!m||!c||m.color!==color)continue;
   const ph=phases.list[i]||'middlegame';
   const openingErr=ph==='opening'&&!c.book&&(c.c==='inaccuracy'||c.c==='mistake'||c.c==='blunder');
   const isErr=(c.c==='mistake'||c.c==='blunder');
   if(!openingErr&&!isErr)continue;
   const cat=ph==='opening'?'opening':(ph==='endgame'?'endgame':(c.c==='blunder'?'blunder':'mistake'));
   all.push({gid:rec.id,idx:i,cat,label,key:rec.id+':'+i,phase:ph,c:c.c});
  }
 });
 const counts={all:all.length,opening:0,blunder:0,mistake:0,endgame:0};
 all.forEach(p=>{counts[p.cat]=(counts[p.cat]||0)+1});
 return{recs,recsMap,all,counts};
}
function updateRetryCatLabels(counts){
 const sel=$('#retryCat');if(!sel)return;
 [...sel.options].forEach(o=>{
  if(!o.dataset.base)o.dataset.base=o.textContent.replace(/ \(\d+\)$/,'');
  o.textContent=`${o.dataset.base} (${(counts&&counts[o.value])||0})`;
 });
}
let retryHistCache=null;
async function loadHistoryRetryDataCached(){
 try{
  const m=await IDB.meta();
  const key=`${m.latest}|${m.count}|${S.user||''}`;
  if(retryHistCache&&retryHistCache.key===key)return retryHistCache.data;
  const d=await loadHistoryRetryData();
  retryHistCache={key,data:d};
  return d;
 }catch(e){return loadHistoryRetryData()}
}
async function refreshRetryHistInfo(){
 const info=$('#retryHistInfo');if(!info)return;
 if(retryScope()!=='history')return;
 const d=await loadHistoryRetryDataCached();
 updateRetryCatLabels(d.counts);
 const prog=retryProgressLoad(),solved=prog.solved||{};
 const solvedN=d.all.filter(p=>solved[p.key]).length;
 if(!d.recs.length){info.textContent='Brak zapisanych analiz w IndexedDB — najpierw przeanalizuj partie.';return}
 info.textContent=`Zapisane analizy: ${d.recs.length} ${d.recs.length===1?'partia':'partii'} · błędy: ${d.all.length} · ✓ rozwiązane: ${solvedN}/${d.all.length}. Wybierz kategorię i kliknij „Rozpocznij powtórkę z historii”.`;
}
function updateRetryScopeUI(){
 const hist=retryScope()==='history';
 const box=$('#retryHistOpts');if(box)box.hidden=!hist;
 if(hist)refreshRetryHistInfo();
}
function startRetryCurrent(){
 stopRetryAnim(true);
 if(S.cls.length<1){msg('Najpierw przeanalizuj partię.');if(isPhoneUI())notify('Najpierw przeanalizuj partię.','msg');return}
 const list=S.cls.map((c,i)=>i).filter(i=>S.cls[i]&&S.moves[i].color==S.uc&&['inaccuracy','mistake','blunder'].includes(S.cls[i].c));
 if(!list.length){msg('Brak błędów do powtórki. Dobra robota!');if(isPhoneUI())notify('Brak błędów do powtórki. Dobra robota!','msg');return}
 S.retry={list,pos:0,agg:false};showRetry();
}
async function startRetryHistory(){
 stopRetryAnim(true);
 const info=$('#retryHistInfo');
 if(info)info.textContent='Wczytuję zapisane analizy z IndexedDB…';
 const d=await loadHistoryRetryDataCached();
 updateRetryCatLabels(d.counts);
 if(!d.recs.length){if(info)info.textContent='Brak zapisanych analiz w IndexedDB — najpierw przeanalizuj partie.';msg('Brak zapisanych analiz w IndexedDB — najpierw przeanalizuj partie.');return}
 const catSel=$('#retryCat'),cat=catSel?catSel.value:'all';
 const items=cat==='all'?d.all:d.all.filter(p=>p.cat===cat);
 if(!items.length){if(info)info.textContent='Brak błędów w tej kategorii w ostatnich zapisanych partiach.';msg('Brak błędów w tej kategorii w ostatnich zapisanych partiach.');return}
 const list=items.map(it=>it.idx);
 const sig=items.map(it=>it.key).join('|');
 S.retry={list,items,recs:d.recsMap,pos:0,agg:true,cat,sig};
 const prog=retryProgressLoad();
 if(prog.lastCat===cat&&prog.lastSig===sig&&Number.isInteger(prog.lastPos))S.retry.pos=Math.max(0,Math.min(items.length-1,prog.lastPos));
 if($('#t-train').hidden)tab('train');
 showRetry();
}
function ensureRetryContext(r){
 if(!r||!r.agg||!r.items)return;
 const it=r.items[r.pos];if(!it)return;
 const rec=r.recs&&r.recs[it.gid];
 if(rec&&S.curGameId!==rec.id)applyRecordToState(rec);
}
function markRetryProblemSolved(it){
 if(!it||!it.key)return;
 const p=retryProgressLoad();p.solved=p.solved||{};
 if(!p.solved[it.key]){p.solved[it.key]=Date.now();retryProgressSave(p)}
}
function showRetry(){
 const r=S.retry;if(!r)return;
 ensureRetryContext(r);
 const i=r.list[r.pos];
 trimCaches();stopRetryAnim(true);cancelOpenings();clearMarks();
 r.done=false;r.show=false;r.solved=false;r.tried=null;r.hint=null;r.hintStep=0;r.doneCp=null;r.lastFrom=null;r.lastTo=null;r.fenAfter=null;r.anim=null;r.badAnim=null;r.cont=null;r.contDone=false;r.tl={my:null,opp:null};touchTl(r);r.token=(r.token||0)+1;r.barCp=null;
 busy=false;
 if(isPhoneUI()){MUI.trainView='board';MUI.trainMode='retry'}
 R=new Chess(S.fens[i]);S.mode='retry';S.barCp=null;S.sel=null;S.prev=null;cancelPlay();applySessionFlip(S.uc);
 setOpeningBanner(S.opening);
 $('#tbtn').hidden=false;
 const m=S.moves[i],c=S.cls[i];
 if(r.agg&&r.items&&r.items[r.pos]){
  const it=r.items[r.pos];
  retryProgressPatch({lastCat:r.cat,lastSig:r.sig,lastPos:r.pos});
  msg(`<b>${esc(RETRY_CATS[it.cat]||'Błąd')}</b> — ${esc(it.label)} · zadanie ${r.pos+1}/${r.list.length} (ruch ${Math.floor(i/2)+1}, ${m.color=='w'?'białe':'czarne'}). W partii zagrałeś ${moveLabel(i,m.san)} — ${CL[c.c][0]} ${CL[c.c][1]}. Znajdź lepsze zagranie.`);
  const infoEl=$('#retryHistInfo');
  if(infoEl){const prog=retryProgressLoad(),solvedN=r.items.filter(x=>(prog.solved||{})[x.key]).length;infoEl.textContent=`${RETRY_CATS[it.cat]||''} — zadanie ${r.pos+1}/${r.list.length} · ✓ rozwiązane: ${solvedN}/${r.items.length}`}
 }else{
  msg(`Błąd ${r.pos+1}/${r.list.length} (ruch ${Math.floor(i/2)+1}, ${m.color=='w'?'białe':'czarne'}). W partii zagrałeś ${moveLabel(i,m.san)} — ${CL[c.c][0]} ${CL[c.c][1]}. Znajdź lepsze zagranie.`);
 }
 draw();r.barCp=null;
}
function undoRetry(){
 if(S.mode!='retry'||!S.retry)return;
 const r=S.retry,i=r.list[r.pos];
 /* W kontynuacji cofnięcie cofa tylko ostatni ruch kontynuacji (nie resetuje całego zadania) */
 if(r.cont&&r.cont.active){
  const c=r.cont;stopRetryAnim(true);engineStopAll('training');r.token=(r.token||0)+1;busy=false;c.busy=false;c.waitingUser=false;
  let k=-1;for(let j=c.moves.length-1;j>=1;j--){if(c.moves[j].byUser){k=j;break}}
  if(k>0)c.moves=c.moves.slice(0,k);
  c.playerMoves=c.moves.filter(x=>x.byUser).length;
  const lastMv=c.moves[c.moves.length-1];
  c.fen=lastMv?lastMv.fen:c.baseFen;c.last=lastMv?{from:lastMv.from,to:lastMv.to}:null;c.game=new Chess(c.fen);c.hint=null;c.arrows=[];
  r.tl={my:null,opp:null};touchTl(r);r.fenAfter=null;r.done=false;r.show=false;r.solved=false;r.tried=null;r.barCp=null;
  R=new Chess(S.fens[i]);S.sel=null;S.prev=null;
  msg(`Cofnięto ruch kontynuacji. Kontynuacja (${c.playerMoves}/${c.maxPlayerMoves}) — Twój ruch.`);
  draw();r.barCp=null;return;
 }
 stopRetryAnim(true);engineStopAll('training');
 r.token=(r.token||0)+1;busy=false;
 r.done=false;r.show=false;r.solved=false;r.tried=null;r.hint=null;r.fenAfter=null;r.lastFrom=null;r.lastTo=null;r.doneCp=null;r.anim=null;r.badAnim=null;r.cont=null;r.contDone=false;r.tl={my:null,opp:null};touchTl(r);r.barCp=null;
 R=new Chess(S.fens[i]);S.sel=null;S.prev=null;
 msg(`Cofnięto ruch — znajdź lepsze zagranie w pozycji błędu (${r.pos+1}/${r.list.length}). Możesz też użyć strzałki › w nagłówku powtórki.`);
 draw();r.barCp=null;
}
/* Klasyfikacja ruchu próbnego w powtórce na podstawie straty na pasku oceny (mw) */
function retryTriedClass(u,bestU,loss){
 if((bestU&&u===bestU)||loss<0.5)return 'best';
 return classifyLoss(loss);
}
function retryMoveInfoArrows(fen,mv){try{return info(fen,mv).a.slice()}catch(e){return[]}}
function retryShortWhy(fen,mv){
 try{const ii=info(fen,mv);if(ii.t&&ii.t.length)return ii.t[0]}catch(e){}
 return 'pogarsza ustawienie figur lub bezpieczeństwo króla';
}
async function retryEngineReply(r,token,preUci,preCp){
 const c=r.cont;if(!r||!c||!c.active)return;
 const oppStart=c.oppStart||Date.now();
 const g=new Chess(c.fen);
 if(g.game_over()){finishRetryContinuation(r);return}
 let uci=preUci||null,cp=preCp!=null?preCp:null;
 if(!uci){
  busy=true;msg('Przeciwnik analizuje ruch…');draw();
  const x=await run(c.fen,{depth:Math.max(10,Math.min(12,S.D)),opts:OFF});
  if(token!==r.token||S.mode!=='retry'||S.retry!==r||!r.cont||r.cont!==c)return;
  uci=x&&(x.best||(x.lines&&x.lines[0]&&x.lines[0].pv&&x.lines[0].pv[0]));
  if(x&&x.lines&&x.lines[0]&&x.lines[0].cp!=null)cp=x.lines[0].cp;
 }else{busy=true;msg('Przeciwnik analizuje ruch…');draw();}
 if(!uci){busy=false;finishRetryContinuation(r);return}
 await waitOppCooldown(oppStart);
 if(token!==r.token||S.mode!=='retry'||S.retry!==r||!r.cont||r.cont!==c)return;
 const fenBefore=c.fen;let mv=null;try{mv=g.move(uci2m(uci))}catch(e){}
 if(!mv){busy=false;finishRetryContinuation(r);return}
 c.moves.push({san:mv.san,from:mv.from,to:mv.to,color:mv.color,fen:g.fen(),fenBefore,byUser:false});
 c.fen=g.fen();c.last={from:mv.from,to:mv.to};if(cp!=null)c.cp=cp;
 c.arrows=retryMoveInfoArrows(fenBefore,mv);
 const tl=r.tl||(r.tl=tlFresh());
 tl.opp=tlOppEntry(fenBefore,mv,'Silnik',null,cp,{fenAfter:g.fen()});
 touchTl(r);
 playMoveSound(mv,g);
 busy=false;
 if(g.game_over()){finishRetryContinuation(r);return}
 if(c.playerMoves>=c.maxPlayerMoves){finishRetryContinuation(r);return}
 c.waitingUser=true;c.busy=false;c.game=new Chess(c.fen);c.hint=null;c.hintStep=0;c.hintMove=null;c.badMove=null;
 msg(`Kontynuacja (${c.playerMoves}/${c.maxPlayerMoves}): silnik zagrał <b>${plSan(mv.san)}</b>. Znajdź kolejny dobry ruch, aby dokończyć motyw taktyczny.`);
 draw();
}
function finishRetryContinuation(r){
 if(!r||!r.cont)return;
 const c=r.cont;c.active=false;c.waitingUser=false;c.busy=false;busy=false;
 r.fenAfter=c.fen;r.lastFrom=c.last?c.last.from:null;r.lastTo=c.last?c.last.to:null;r.doneCp=c.cp!=null?c.cp:null;
 r.done=true;r.solved=true;r.contDone=true;r.show=false;r.tried=null;r.hint=null;r.anim=null;r.badAnim=null;r.cont=null;
 const hasNext=r.pos+1<r.list.length;
 msg(`<b class="W">Kontynuacja zakończona!</b> Motyw taktyczny został zrealizowany.${hasNext?' Za chwilę przechodzę do kolejnego błędu…':' To był ostatni błąd w tej partii.'}`);
 draw();
 if(hasNext){
  const token=r.token;
  retryAutoNextTimer=setTimeout(()=>{
   retryAutoNextTimer=null;
   if(S.mode!=='retry'||S.retry!==r||r.token!==token)return;
   r.pos++;showRetry();
  },1400);
 }
}
async function retryContinuationMove(m){
 const r=S.retry,c=r&&r.cont;if(!r||!c||!c.active||!c.waitingUser)return;
 const token=++r.token,side=c.color,fenBefore=c.fen,g=c.game||new Chess(fenBefore);
 let mv=null;try{mv=g.move(m)}catch(e){}if(!mv){fromDrag=false;suppressFlip=false;suppressFlipKey='';return}
 const fenAfter=g.fen(),u=mv.from+mv.to+(mv.promotion||'');
 stopRetryAnim(true);clearMarks();
 c.waitingUser=false;c.busy=true;busy=true;msg('Oceniam ruch…');draw();
 const gameOver=g.game_over();
 const pBefore=run(fenBefore,{depth:Math.max(10,Math.min(12,S.D)),opts:OFF}).catch(()=>({lines:[]}));
 const pAfter=gameOver?Promise.resolve({lines:[]}):run(fenAfter,{depth:Math.max(10,Math.min(12,S.D)),opts:OFF}).catch(()=>({lines:[]}));
 const [eBefore,eAfter]=await Promise.all([pBefore,pAfter]);
 if(token!==r.token||S.mode!=='retry'||S.retry!==r||!r.cont||r.cont!==c){busy=false;fromDrag=false;suppressFlip=false;suppressFlipKey='';return}
 if(!eBefore.lines||!eBefore.lines.length||(!gameOver&&(!eAfter.lines||!eAfter.lines.length))){
  busy=false;c.busy=false;c.waitingUser=true;c.game=new Chess(c.fen);fromDrag=false;suppressFlip=false;suppressFlipKey='';msg('Silnik nie zwrócił oceny — spróbuj ponownie.');draw();r.barCp=null;return;
 }
 const cpBefore=eBefore.lines[0].cp;
 const cpAfter=gameOver?(g.in_checkmate()?(g.turn()==='w'?-10000:10000):0):eAfter.lines[0].cp;
 const bestU=eBefore.lines[0].pv&&eBefore.lines[0].pv[0];
 const isBest=!!(bestU&&u===bestU);
 const sideEval=cp=>side==='w'?clampCp(cp):-clampCp(cp);
 const cpLossPawns=Math.max(0,sideEval(cpBefore)-sideEval(cpAfter))/100;
 const pn=pinExceptionNote(fenBefore,mv,side,cpAfter,isBest);
 const loss=Math.max(0,mw(cpBefore,side)-mw(cpAfter,side));
 const lossCls=classifyLoss(loss);
 const good=isBest||(Number.isFinite(cpAfter)&&(lossCls==='excellent'||lossCls==='good'))||!!pn;
 busy=false;c.busy=false;
 if(good){
  const cls=isBest?'best':pn?'excellent':lossCls;
  c.moves.push({san:mv.san,from:mv.from,to:mv.to,color:side,fen:fenAfter,fenBefore,byUser:true});
  c.fen=fenAfter;c.last={from:mv.from,to:mv.to};c.playerMoves++;c.arrows=retryMoveInfoArrows(fenBefore,mv);c.hint=null;c.hintStep=0;c.hintMove=null;
  const extra={fenAfter,loss};if(pn)extra.pinBreak=pn.label;
  r.tl={my:tlMyEntry(fenBefore,mv,cpBefore,cpAfter,cls,extra),opp:null};touchTl(r);
  playMoveSound(mv,g);
  if(gameOver||c.playerMoves>=c.maxPlayerMoves){draw();finishRetryContinuation(r);return}
  const repUci=eAfter.lines[0].pv&&eAfter.lines[0].pv[0],repCp=eAfter.lines[0].cp;
  msg(`<b class="W">Dobrze!</b> ${plSan(mv.san)} — ${CL[cls][1].toLowerCase()}.${pn?` <span class="pin-break-note" style="display:inline-block;margin:4px 0">! ${esc(pn.label)}</span>`:''} Silnik odpowiada…`);draw();
  c.oppStart=Date.now();
  await retryEngineReply(r,token,repUci,repCp);
 }else{
  let cls=retryTriedClass(u,bestU,loss);if(cls==='best'||cls==='excellent'||cls==='good')cls='inaccuracy';
  /* Zapamiętaj stan kontynuacji sprzed złego ruchu — wracamy tylko o ten jeden ruch, bez resetu zadania */
  const prevLast=c.last,prevMoves=c.moves.slice();
  c.attempts=(c.attempts||0)+1;
  c.waitingUser=false;c.busy=true;c.fen=fenAfter;c.last={from:mv.from,to:mv.to};c.badMove={from:mv.from,to:mv.to};c.arrows=retryMoveInfoArrows(fenBefore,mv);c.hint=null;c.hintStep=0;c.hintMove=null;
  const tl=r.tl||(r.tl=tlFresh());tl.opp=null;
  tl.my=tlMyEntry(fenBefore,mv,cpBefore,cpAfter,cls,{fenAfter,loss});
  touchTl(r);
  playMoveSound(mv,g);SFX.play('illegal');
  const why=retryShortWhy(fenBefore,mv);
  const repUci=eAfter.lines&&eAfter.lines[0]&&eAfter.lines[0].pv&&eAfter.lines[0].pv[0];
  const repSan=repUci?san(fenAfter,repUci):'';
  msg(`<b class="L">${plSan(mv.san)}</b> — zły ruch w kontynuacji: ${esc(why)}${repSan?`; przeciwnik może zagrać <b>${plSan(repSan)}</b>`:''} (strata ok. ${cpLossPawns.toFixed(2)} piona). Wracam tylko do pozycji sprzed tego ruchu…`);
  draw();
  retryResetTimer=setTimeout(()=>{
   retryResetTimer=null;
   if(S.mode!=='retry'||S.retry!==r||r.token!==token||!r.cont||r.cont!==c)return;
   busy=false;c.busy=false;c.waitingUser=true;c.fen=fenBefore;c.last=prevLast;c.moves=prevMoves;c.game=new Chess(fenBefore);c.hint=null;c.hintStep=0;c.hintMove=null;c.badMove=null;c.arrows=[];r.barCp=null;
   const t2=r.tl||(r.tl=tlFresh());t2.my=null;t2.opp=null;touchTl(r);
   msg(`Wróć do pozycji sprzed złego ruchu i spróbuj ponownie — kontynuacja krok ${Math.min(c.playerMoves+1,c.maxPlayerMoves)}/${c.maxPlayerMoves} (próba ${c.attempts}). Możesz też kliknąć „Podpowiedź”.`);
   draw();r.barCp=null;
  },1500);
 }
}
async function retryMove(m){
 const r=S.retry;if(!r){fromDrag=false;suppressFlip=false;suppressFlipKey='';return}
 if(r.cont&&r.cont.active&&r.cont.waitingUser){return retryContinuationMove(m)}
 const token=++r.token;const i=r.list[r.pos],side=S.moves[i].color,a=S.ana[i];
 if(!a||!a.lines||!a.lines.length){fromDrag=false;suppressFlip=false;suppressFlipKey='';return}
 const before=mw(a.cp,side),t=new Chess(S.fens[i]),mv=t.move(m);
 if(!mv){fromDrag=false;suppressFlip=false;suppressFlipKey='';return}
 clearMarks();
 const u=mv.from+mv.to+(mv.promotion||''),bestU=a.lines[0].pv&&a.lines[0].pv[0];
 stopRetryAnim(true);
 busy=true;msg('Oceniam ruch…');draw();let after,cpAfter=null,replyPv=[];
 const isBest=!!(bestU&&u===bestU);
 if(isBest){after=before;cpAfter=a.cp;replyPv=(a.lines[0].pv||[]).slice(1)}
 else if(t.game_over()){after=t.in_checkmate()?100:50;cpAfter=t.in_checkmate()?(t.turn()=='w'?-10000:10000):0}
 else{
  const x=await run(t.fen(),{depth:S.D,opts:OFF});
  if(token!==r.token||S.mode!=='retry'||S.retry!==r){busy=false;fromDrag=false;suppressFlip=false;suppressFlipKey='';return}
  if(!x.lines||!x.lines.length){busy=false;fromDrag=false;suppressFlip=false;suppressFlipKey='';msg('Silnik nie zwrócił oceny — spróbuj ponownie.');draw();r.barCp=null;return}
  after=mw(x.lines[0].cp,side);cpAfter=x.lines[0].cp;replyPv=x.lines[0].pv||[];
 }
 if(token!==r.token||S.mode!=='retry'||S.retry!==r){busy=false;fromDrag=false;suppressFlip=false;suppressFlipKey='';return}
 busy=false;
 const cpLossPawns=isBest?0:Math.max(0,(side==='w'?clampCp(a.cp):-clampCp(a.cp))-(side==='w'?clampCp(cpAfter):-clampCp(cpAfter)))/100;
 const loss=Math.max(0,before-after);
 const pn=pinExceptionNote(S.fens[i],mv,side,cpAfter,isBest);
 const lossCls=classifyLoss(loss);
 const good=isBest||(Number.isFinite(cpAfter)&&(lossCls==='excellent'||lossCls==='good'))||!!pn;
 r.hint=null;r.anim=null;r.badAnim=null;r.show=false;r.done=false;r.solved=false;r.contDone=false;
 r.fenAfter=null;r.lastFrom=null;r.lastTo=null;r.doneCp=null;
 if(good){
  const cls=isBest?'best':pn?'excellent':lossCls;
  const arrows=retryMoveInfoArrows(S.fens[i],mv);
  if(r.agg&&r.items){markRetryProblemSolved(r.items[r.pos]);}
  r.cont={active:true,oppStart:Date.now(),baseIdx:i,color:side,baseFen:S.fens[i],fen:t.fen(),moves:[{san:mv.san,from:mv.from,to:mv.to,color:side,fen:t.fen(),fenBefore:S.fens[i],byUser:true}],last:{from:mv.from,to:mv.to},playerMoves:1,maxPlayerMoves:3,waitingUser:false,busy:true,game:null,cp:cpAfter,arrows,hint:null};
  r.tried=null;
  const myExtra={fenAfter:t.fen(),loss};if(pn)myExtra.pinBreak=pn.label;
  r.tl={my:tlMyEntry(S.fens[i],mv,a.cp,cpAfter,cls,myExtra),opp:null};touchTl(r);
  playMoveSound(mv,t);
  msg(`<b class="W">Dobrze!</b> ${plSan(mv.san)} — ${CL[cls][1].toLowerCase()} (strata ${cpLossPawns.toFixed(2)} piona).${pn?` <span class="pin-break-note" style="display:inline-block;margin:4px 0">! ${esc(pn.label)}</span>`:''} Silnik odpowiada — trwa kontynuacja (1/${r.cont.maxPlayerMoves} ruchów).`);
  draw();
  r.cont.oppStart=Date.now();
  await retryEngineReply(r,token,replyPv[0]||null,isBest?null:cpAfter);
 }else{
  playMoveSound(mv,t);SFX.play('illegal');
  let cls=retryTriedClass(u,bestU,loss);if(cls==='best'||cls==='excellent'||cls==='good')cls='inaccuracy';
  r.tried={from:mv.from,to:mv.to,san:mv.san,fen:t.fen(),cls,loss,cp:cpAfter};
  r.tl={my:tlMyEntry(S.fens[i],mv,a.cp,cpAfter,cls,{fenAfter:t.fen(),loss}),opp:null};touchTl(r);
  const why=retryShortWhy(S.fens[i],mv);
  const repSan=replyPv&&replyPv[0]?san(t.fen(),replyPv[0]):'';
  msg(`<b class="L">${plSan(mv.san)}</b> — zły ruch: ${esc(why)}${repSan?`; przeciwnik może zagrać <b>${plSan(repSan)}</b>`:''} (strata ok. ${cpLossPawns.toFixed(2)} piona). Wracam do pozycji sprzed błędu…`);
  draw();
  const triedKey=String(r.pos);r.attemptsByPos=r.attemptsByPos||{};r.attemptsByPos[triedKey]=(r.attemptsByPos[triedKey]||0)+1;
  retryResetTimer=setTimeout(()=>{
   retryResetTimer=null;
   if(S.mode!=='retry'||S.retry!==r||r.token!==token)return;
   showRetry();
   const att=r.attemptsByPos[triedKey]||0;
   if(att>=5){const bi=r.list[r.pos],bu=S.cls[bi]&&S.cls[bi].best;if(!bu){msg('Brak rozwiązania dla tej pozycji (analiza niepełna)');draw();return}const fenB=S.fens[bi];r.hintStep=2;r.hint=bu.slice(0,2);let why='';try{const g=new Chess(fenB),mm=g.move(uci2m(bu));if(mm)why=info(fenB,mm).t.join('; ')||TL_INFO_FALLBACK}catch(e){}
    msg(`Wróć do pozycji sprzed błędu i spróbuj ponownie (błąd ${r.pos+1}/${r.list.length}, próba ${att}).<br><b>Trener podpowiada:</b> podświetlono figurę na polu <b>${bu.slice(0,2)}</b>. Kliknij „Podpowiedź”, aby zobaczyć ruch.${why?`<br><span class="mu">${esc(why)}</span>`:''}`);
   }else msg(`Wróć do pozycji sprzed błędu — spróbuj ponownie (błąd ${r.pos+1}/${r.list.length}, próba ${att}). Możesz też kliknąć „Podpowiedź”.`);
   draw();r.barCp=null;
  },1800);
 }
}
$('#hintB').onclick=async()=>{
 if(S.mode!='retry'||!S.retry)return;
 const r=S.retry;
 if(r.cont&&r.cont.active){
  if(!r.cont.waitingUser||r.cont.busy)return;
  const token=r.token,c=r.cont,fenNow=c.fen;
  if(c.hintMove&&c.hint){c.hintStep=3;msg(`Podpowiedź: zagraj <b>${plSan(san(c.fen,c.hintMove))}</b> (zielona strzałka).`);draw();return}
  msg('Szukam podpowiedzi…');draw();
  const x=await run(fenNow,{depth:Math.max(9,Math.min(11,S.D)),opts:OFF});
  if(token!==r.token||S.mode!=='retry'||S.retry!==r||!r.cont||r.cont!==c)return;
  const u=x&&x.lines&&x.lines[0]&&x.lines[0].pv&&x.lines[0].pv[0];
  if(!u){msg('Brak podpowiedzi silnika.');draw();return}
  c.hintMove=u;c.hint=u.slice(0,2);c.hintStep=2;
  let why='';try{const g=new Chess(fenNow),mm=g.move(uci2m(u));if(mm)why=info(fenNow,mm).t.join('; ')||TL_INFO_FALLBACK}catch(e){}
  msg(`Podpowiedź: podświetlono figurę na polu <b>${u.slice(0,2)}</b>.${why?` <span class="mu">${esc(why)}</span>`:''} Kliknij „Podpowiedź” ponownie, aby zobaczyć ruch.`);
  draw();return;
 }
 if(r.done||r.show)return;
 if(retryResetTimer||(r.tried&&r.tried.loss>5)){showRetry()}
 const rr=S.retry;stopRetryAnim(true);
 const bi=rr.list[rr.pos],bestUci=S.cls[bi]&&S.cls[bi].best;
 if(!bestUci){msg('Brak rozwiązania dla tej pozycji (analiza niepełna)');draw();return}
 const fenB=S.fens[bi],fromSq=bestUci.slice(0,2);
 if((rr.hintStep||0)<2){
  rr.hintStep=2;rr.hint=fromSq;
  let pc=null;try{pc=new Chess(fenB).get(fromSq)}catch(e){}
  msg(`Podpowiedź: podświetlono figurę — <b>${NM[(pc&&pc.type)||'p']}</b> na polu <b>${fromSq}</b>. Kliknij „Podpowiedź” ponownie, aby zobaczyć ruch.`);
 }else{
  rr.hintStep=3;rr.hint=fromSq;
  let why='';try{const g=new Chess(fenB),mm=g.move(uci2m(bestUci));if(mm)why=info(fenB,mm).t.join('; ')||TL_INFO_FALLBACK}catch(e){}
  msg(`Podpowiedź: zagraj <b>${plSan(san(fenB,bestUci))}</b> (zielona strzałka).${why?`<br><span class="mu">Dlaczego: ${esc(why)}.</span>`:''}`);
 }
 draw();
};
$('#showB').onclick=()=>{
 if(S.mode!='retry'||!S.retry)return;
 const r=S.retry;stopRetryAnim(true);engineStopAll('training');r.token=(r.token||0)+1;busy=false;clearMarks();
 r.show=true;r.done=true;r.solved=false;r.tried=null;r.fenAfter=null;r.lastFrom=null;r.lastTo=null;r.doneCp=null;r.hint=null;r.anim=null;r.badAnim=null;r.cont=null;r.contDone=false;r.tl={my:null,opp:null};touchTl(r);S.sel=null;
 msg('Rozwiązanie odsłonięte — najlepszy ruch silnika zaznaczono zieloną strzałką. Kliknij „Pokaż kontynuację”, aby zobaczyć wariant.');
 draw();
};
/* Wariant silnika dla „Pokaż kontynuację”: 4–6 półruchów PV + wyjaśnienie korzyści po polsku */
function continuationInfo(i,pvUci){
 const startFen=S.fens[i],side=S.moves[i].color,a=S.ana[i],b=S.ana[i+1];
 const seq=(pvUci||[]).slice(0,6),g=new Chess(startFen),steps=[{fen:startFen,last:[]}],sans=[],capturedNames=[];
 for(const u of seq){let mv=null;try{mv=g.move(uci2m(u))}catch(e){}if(!mv)break;steps.push({fen:g.fen(),last:[mv.from,mv.to],san:mv.san,from:mv.from,to:mv.to,mv});sans.push(mv.san);if(mv.captured)capturedNames.push(NM[mv.captured])}
 const dm=materialBalance(steps[steps.length-1].fen,side)-materialBalance(startFen,side);
 const finalG=new Chess(steps[steps.length-1].fen),mateFinal=finalG.in_checkmate();
 const pvArr=pvSan(startFen,pvUci,seq.length),mateInPv=pvArr.some(s=>s.includes('#'))||(side==='w'?a.cp>=9000:a.cp<=-9000);
 const pct=Math.max(0,mw(a.cp,side)-mw(b&&b.cp!=null?b.cp:0,side));
 const bullets=[];
 if(mateFinal||mateInPv)bullets.push('<b>Groźba mata:</b> wariant prowadzi do wymuszonego mata'+(mateFinal?' (pozycja końcowa to mat)':'')+'.');
 if(dm>0)bullets.push(`<b>Zysk materialny:</b> bilans materiału poprawia się o +${dm} pkt (netto)${capturedNames.length?` — po drodze bite: ${[...new Set(capturedNames)].join(', ')}`:''}.`);
 else if(dm<0)bullets.push(`<b>Materiał:</b> wariant oddaje ${-dm} pkt materiału netto, ale rekompensuje to atak lub lepsze ustawienie figur.`);
 else bullets.push('<b>Materiał:</b> bez zmian netto — korzyść wynika z lepszego ustawienia figur i inicjatywy.');
 bullets.push(`<b>Zmiana oceny:</b> zamiast oceny po błędzie <b>${evalShort(b&&b.cp)}</b> silnik daje linię z oceną <b>${evalShort(a&&a.cp)}</b> (ok. +${pct.toFixed(0)}% szans na wygraną dla ${side==='w'?'białych':'czarnych'}).`);
 const lineSan=sans.length?lineText(pvArr,startFen,seq.length):'(brak wariantu)';
 const expl=`<div class="cont-expl"><h4>Kontynuacja z wariantu silnika</h4><p><b>Wariant (${steps.length-1} półruchów):</b> ${renderInteractiveMoves(lineSan,startFen)}</p><ul>${bullets.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
 return{steps,expl,sans,pv:seq};
}
function buildBadContinuation(i){
 const m=S.moves[i],c=S.cls[i],a=S.ana[i],b=S.ana[i+1],startFen=S.fens[i];
 if(!m)return null;
 const side=m.color,steps=[{fen:startFen,last:[]}];
 let g=new Chess(startFen),bad=null;
 try{bad=g.move({from:m.from,to:m.to,promotion:m.promotion})}catch(e){}
 if(!bad)return null;
 steps.push({fen:g.fen(),last:[bad.from,bad.to],san:bad.san,from:bad.from,to:bad.to,color:bad.color,mv:bad,badge:c?{sq:bad.to,c:c.c}:null});
 const fenAfterBad=g.fen();
 const pv=((b&&b.lines&&b.lines[0]&&b.lines[0].pv)||[]).filter(Boolean).slice(0,4);
 const sans=[bad.san],caps=[];if(bad.captured)caps.push(NM[bad.captured]);
 for(const u of pv){
  let mv=null;try{mv=g.move(uci2m(u))}catch(e){}
  if(!mv)break;
  steps.push({fen:g.fen(),last:[mv.from,mv.to],san:mv.san,from:mv.from,to:mv.to,color:mv.color,mv});
  sans.push(mv.san);if(mv.captured)caps.push(NM[mv.captured]);
  if(g.game_over())break;
 }
 const finalFen=steps[steps.length-1].fen;
 const lossMat=materialBalance(startFen,side)-materialBalance(finalFen,side);
 const finalG=new Chess(finalFen),mateFinal=finalG.in_checkmate(),matedSide=finalG.turn();
 const bullets=[];
 if(mateFinal)bullets.push(`<b>Mat:</b> wariant kończy się matem (${matedSide==='w'?'czarne':'białe'} wygrywają).`);
 if(lossMat>0)bullets.push(`<b>Utrata materiału:</b> ${side==='w'?'białe':'czarne'} tracą netto ${lossMat} pkt materiału${caps.length?` (bite figury: ${[...new Set(caps)].join(', ')})`:''}.`);
 else if(lossMat<0)bullets.push(`<b>Materiał:</b> bilans zmienia się o +${-lossMat} pkt na korzyść strony grającej błąd — strata wynika z inicjatywy przeciwnika.`);
 else if(!mateFinal)bullets.push('<b>Materiał:</b> bez zmian netto — przeciwnik wykorzystuje przewagę pozycyjną lub inicjatywę.');
 if(a&&b)bullets.push(`<b>Ocena:</b> przed błędem <b>${evalShort(a.cp)}</b>, po błędzie <b>${evalShort(b.cp)}</b>${pv[0]?` — silnik gra <b>${plSan(san(fenAfterBad,pv[0]))}</b>`:''}.`);
 const lineSan=lineText(sans,startFen,sans.length);
 const expl=`<div class="cont-expl bad-cont"><h4>Kontynuacja złego ruchu</h4><p><b>Wariant obalający (${steps.length-1} półruchów):</b> ${renderInteractiveMoves(lineSan,startFen)}</p><ul>${bullets.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
 const summary=mateFinal?'wariant prowadzi do mata.':(lossMat>0?`tracisz ${lossMat} pkt materiału.`:'przeciwnik przejmuje inicjatywę.');
 return{steps,idx:0,expl,summary,sans};
}
$('#badContB').onclick=()=>{
 if(S.mode!='retry'||!S.retry)return;
 const r=S.retry,i=r.list[r.pos];
 stopRetryAnim(true);engineStopAll('training');r.token=(r.token||0)+1;busy=false;clearMarks();S.sel=null;S.prev=null;
 r.badAnim=buildBadContinuation(i);r.cont=null;r.contDone=false;r.tried=null;r.show=false;r.done=false;r.solved=false;r.anim=null;r.hint=null;r.fenAfter=null;r.lastFrom=null;r.lastTo=null;r.doneCp=null;
 if(!r.badAnim||r.badAnim.steps.length<2){msg('Brak wariantu kontynuacji dla tego błędu.');draw();return}
 msg('Kontynuacja złego ruchu: odtwarzam wariant obalający błąd…');draw();
 if(retryBadTimer){clearInterval(retryBadTimer);retryBadTimer=null}
 retryBadTimer=setInterval(()=>{
  if(S.mode!=='retry'||S.retry!==r||!r.badAnim){clearInterval(retryBadTimer);retryBadTimer=null;return}
  r.badAnim.idx++;
  const last=r.badAnim.idx>=r.badAnim.steps.length-1;
  if(last){clearInterval(retryBadTimer);retryBadTimer=null}
  const st=r.badAnim.steps[r.badAnim.idx];
  if(st&&st.mv)playMoveSound(st.mv,new Chess(st.fen));
  draw();
  if(last)msg(`<b>Kontynuacja złego ruchu:</b> ${esc(r.badAnim.summary)}<br>${r.badAnim.expl}`);
 },650);
};
$('#contB').onclick=()=>{
 if(S.mode!='retry'||!S.retry)return;
 const r=S.retry,i=r.list[r.pos],a=S.ana[i];
 stopRetryAnim(true);engineStopAll('training');r.token=(r.token||0)+1;busy=false;clearMarks();
 r.show=true;r.done=true;r.solved=false;r.tried=null;r.fenAfter=null;r.lastFrom=null;r.lastTo=null;r.doneCp=null;r.hint=null;r.cont=null;r.contDone=false;r.badAnim=null;S.sel=null;
 const pv=(a&&a.lines&&a.lines[0]&&a.lines[0].pv)||[];
 const info=continuationInfo(i,pv);
 r.anim={steps:info.steps,idx:0,expl:info.expl,pv:info.pv};
 msg(info.steps.length>1?`<b>Pokaż kontynuację:</b> rozwiązanie odsłonięte — silnik rozgrywa teraz ${info.steps.length-1} półruchów wariantu (co 700 ms)…`:'Brak wariantu do odtworzenia — pokazano rozwiązanie.');
 draw();
 if(info.steps.length>1){
  if(retryAnimTimer){clearInterval(retryAnimTimer);retryAnimTimer=null}
  retryAnimTimer=setInterval(()=>{
   if(S.mode!='retry'||S.retry!==r||!r.anim){if(retryAnimTimer){clearInterval(retryAnimTimer);retryAnimTimer=null}return}
   r.anim.idx++;
   const lastStep=r.anim.idx>=r.anim.steps.length-1;
   if(lastStep){clearInterval(retryAnimTimer);retryAnimTimer=null}
   const st=r.anim.steps[r.anim.idx];
   if(st&&st.mv)playMoveSound(st.mv,new Chess(st.fen));
   draw();
   if(lastStep)msg(`<b>Kontynuacja zakończona:</b> rozegrano ${r.anim.steps.length-1} półruchów wariantu silnika.`);
  },700);
 }
};
function retryGoto(idx){
 if(S.mode!=='retry'||!S.retry)return;
 const r=S.retry;
 if(idx<0||idx>=r.list.length)return;
 stopRetryAnim(true);engineStopAll('training');r.token=(r.token||0)+1;busy=false;r.cont=null;r.contDone=false;
 r.pos=idx;showRetry();
}
$('#turnLog').addEventListener('click',e=>{
 const tg=e.target.closest('[data-tl-toggle]');
 if(tg){
  const el=$('#turnLog'),next=!el.classList.contains('collapsed');
  el.classList.toggle('collapsed',next);
  LS.set('tp_turnlog_collapsed',next);
  if(next)el.scrollTop=0;
  tg.setAttribute('aria-expanded',String(!next));
  tg.title=next?'Rozwiń ostatnią wymianę':'Zwiń ostatnią wymianę';
  return;
 }
 const b=e.target.closest('[data-rnav]');if(!b||b.disabled)return;
 if(S.mode!=='retry'||!S.retry)return;
 const r=S.retry,act=b.dataset.rnav;
 if(act==='first')retryGoto(0);
 else if(act==='prev')retryGoto(r.pos-1);
 else if(act==='next')retryGoto(r.pos+1);
});
$('#badBackB').onclick=retryBackToPosition;
/* Powtórka błędów: przełącznik źródła (bieżąca partia / ostatnie partie z historii IndexedDB) + kategorie */
if($('#retryScope'))$('#retryScope').onchange=()=>updateRetryScopeUI();
if($('#retryCat'))$('#retryCat').onchange=()=>{if(S.mode==='retry'&&S.retry&&S.retry.agg)startRetryHistory();else refreshRetryHistInfo()};
if($('#retryHistStartBtn'))$('#retryHistStartBtn').onclick=()=>{const sc=$('#retryScope');if(sc)sc.value='history';updateRetryScopeUI();startRetryHistory()};
if($('#retryResetProgBtn'))$('#retryResetProgBtn').onclick=()=>{
 try{localStorage.removeItem(RETRY_PROG_KEY)}catch(e){}
 refreshRetryHistInfo();
 if(S.mode==='retry'&&S.retry&&S.retry.agg&&S.retry.items){
  const r=S.retry,it=r.items[r.pos],info=$('#retryHistInfo');
  if(info&&it)info.textContent=`${RETRY_CATS[it.cat]||''} — zadanie ${r.pos+1}/${r.list.length} · ✓ rozwiązane: 0/${r.items.length}`;
 }
};
updateRetryScopeUI();
function msg(h){$('#msg').innerHTML=h}
window.trenerBusy=()=>{try{
 if(S.analyzing||busy||AI.busy)return true;
 if(S.mode==='play'&&P&&!P.game_over())return true;
 if(S.mode==='openings'&&S.open)return true;
 if(S.mode==='retry'&&S.retry)return true;
 return false;
}catch(e){return false}};
let notifyToastTimer=null;
function notify(html,kind='stat'){
 const plain=(()=>{const d=document.createElement('div');d.innerHTML=String(html==null?'':html);return (d.textContent||'').replace(/\s+/g,' ').trim()})();
 if(isPhoneUI()){
  if(kind==='msg'){
   const t=$('#mSmallPrint');if(t)t.innerHTML=html;
  }else{
   const t=$('#mRvLoadTxt');
   if(t){
    t.innerHTML=html;
    const l=$('#mRvLoad');if(l)l.hidden=false;
    const body=$('#mRvHomeBody');if(body)body.scrollTop=0;
   }
  }
  const toast=$('#toast');
  if(toast&&plain){
   toast.textContent=plain;toast.classList.add('show');
   clearTimeout(notifyToastTimer);notifyToastTimer=setTimeout(()=>toast.classList.remove('show'),4200);
  }
  return;
 }
 if(kind==='msg'){const t=$('#msg');if(t)t.innerHTML=html;}
 else{const t=$('#stat');if(t)t.innerHTML=html;}
}

function syncBadBack(){
 const b=$('#badBackB');if(!b)return;
 b.hidden=!(S.mode==='retry'&&S.retry&&S.retry.badAnim&&S.retry.badAnim.idx>=S.retry.badAnim.steps.length-1);
}
function trainMoveCell(it,fenBefore,after){
 const k=CL[it.cls];
 const badge=k?`<span class="ci${it.cls==='book'?' emoji':''}" style="background:${k[2]};color:${tagColor(it.cls)}">${k[0]}</span>`:'';
 const mv=peekMoveHtml(it.san,fenBefore,{from:it.from,to:it.to,promotion:it.promotion,san:it.san},after);
 return `<span class="mv" role="button" tabindex="0">${badge}${mv}</span>`;
}
function trainMovesData(){
 let items=[],fens=[];
 if(S.mode==='openings'&&S.open){
  const o=S.open;
  items=o.moves.map(mm=>({from:mm.from,to:mm.to,promotion:mm.promotion||'',san:mm.san,color:mm.color,cls:mm.error?'inaccuracy':(mm.book?'book':'good')}));
  fens=o.fens.slice();
 }else if(S.mode==='play'&&P){
  const hv=PL&&Array.isArray(PL.hist)?PL.hist:[];
  items=hv.map(m=>({from:m.from,to:m.to,promotion:m.promotion||'',san:m.san,color:m.color,cls:aidsOn()?'good':null}));
  fens=PL.fens.slice(0,hv.length+1);
 }else if(S.mode==='retry'&&S.retry){
  const r=S.retry,i=r.list[r.pos];
  items=S.moves.slice(0,i+1).map((m,k)=>({from:m.from,to:m.to,promotion:m.promotion||'',san:m.san,color:m.color,cls:(S.cls[k]&&S.cls[k].c)||null}));
  fens=S.fens.slice(0,i+2);
  const extra=[];
  if(r.cont&&r.cont.active&&r.cont.moves)r.cont.moves.forEach(mm=>extra.push({from:mm.from,to:mm.to,promotion:mm.promotion||'',san:mm.san,color:mm.color,cls:mm.byUser?'best':'good'}));
  else if(r.tried)extra.push({from:r.tried.from,to:r.tried.to,promotion:'',san:r.tried.san,color:S.moves[i].color,cls:r.tried.cls});
  if(extra.length){
   const g=new Chess(fens[fens.length-1]);
   for(const mm of extra){
    try{g.move({from:mm.from,to:mm.to,promotion:mm.promotion||undefined});fens.push(g.fen())}catch(e){}
    items.push(mm);
   }
  }
 }
 return{items,fens};
}
function renderMobileTrainMovesStrip(items,fens,firstNum){
 const strip=$('#mTrainMoves');if(!strip)return;
 if(!items.length){strip._h='<span class="m-rv-mvempty">Brak ruchów</span>';strip.innerHTML=strip._h;strip._key='';return}
 let sh='';
 const off=fens[0]&&fens[0].split(' ')[1]==='b'?1:0;
 for(let k=0;k<items.length;k++){
  const it=items[k],mvNum=firstNum+Math.floor((k+off)/2);
  if(it.color==='w')sh+=`<span class="m-rv-num">${mvNum}.</span>`;
  else if(k===0)sh+=`<span class="m-rv-num">${mvNum}...</span>`;
  const c=CL[it.cls],fg=(it.cls==='blunder'||it.cls==='brilliant'||it.cls==='only')?'#fff':'#14171a';
  const badge=c?`<i class="m-rv-ic" style="background:${c[2]};color:${fg}">${esc(c[0])}</i>`:'';
  const fenB=fens[k]||fens[0]||START,after=fens[k+1]||fenB;
  const tok=peekMoveHtml(it.san,fenB,{from:it.from,to:it.to,promotion:it.promotion,san:it.san},after);
  sh+=`<span class="m-tm-tok${k===items.length-1?' on':''}">${badge}${tok}</span>`;
 }
 if(strip._h!==sh){
  strip._h=sh;strip.innerHTML=sh;
  const act=strip.querySelector('.m-tm-tok.on');
  if(act){const target=act.offsetLeft-strip.clientWidth/2+act.offsetWidth/2;strip.scrollLeft=Math.max(0,target)}
 }
}
function renderTrainMoves(){
 const el=$('#trainMoves'),body=$('#trainMovesBody');
 if(!el||!body)return;
 const trEl=$('#t-train');
 const vis=!!trEl&&!trEl.hidden&&(S.mode==='play'||S.mode==='retry'||S.mode==='openings');
 document.body.classList.toggle('has-session-moves',vis);
 if(!vis){el.hidden=true;if(body.innerHTML)body.innerHTML='';renderMobileTrainMovesStrip([],[],1);return}
 el.hidden=false;
 const d=trainMovesData(),items=d.items,fens=d.fens;
 const firstNum=+((fens[0]||START).split(' ')[5]||'1')||1;
 renderMobileTrainMovesStrip(items,fens,firstNum);
 if(!items.length){body.innerHTML='<p class="mu small" style="margin:0">Brak ruchów w bieżącej sesji.</p>';return}
 const byNum=new Map();
 const off=(fens[0]||START).split(' ')[1]==='b'?1:0;
 for(let k=0;k<items.length;k++){
  const it=items[k];
  const mvNum=firstNum+Math.floor((k+off)/2);
  const fenBefore=fens[k]||(fens[0]||START),after=fens[k+1]||fenBefore;
  const cell=trainMoveCell(it,fenBefore,after);
  if(!byNum.has(mvNum))byNum.set(mvNum,{w:'',b:''});
  byNum.get(mvNum)[it.color]=cell;
 }
 let h='<span class="tm-h">Nr</span><span class="tm-h">Białe</span><span class="tm-h">Czarne</span>';
 const keys=[...byNum.keys()].sort((a,b)=>a-b);
 for(const n of keys){const o=byNum.get(n);h+=`<span class="tm-n">${n}.</span><span class="tm-cell">${o.w||''}</span><span class="tm-cell">${o.b||''}</span>`;}
 if(body._tmHtml!==h){body._tmHtml=h;body.innerHTML=h}
}


/* =====================================================================
   Trening: swobodna gra obu stronami lub z silnikiem na wybranym Elo
   ===================================================================== */
/* Automatyczny obrót planszy (opcja do zaznaczenia): moja strona na dole przy starcie sesji */
function autoFlipOn(){const el=$('#autoFlip');return el?!!el.checked:false}
function applySessionFlip(color){
 S.flip=color==='b';
}
/* Przycisk „⇅ Auto obrót” pod planszą = przełącznik auto obrotu (aktywny: zwykła ikona, wyłączony: przekreślona ikona) */
function syncAutoFlipUI(){
 const b=$('#qbFlip');if(!b)return;
 const on=autoFlipOn();b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));
 b.title=on?'Auto obrót włączony: plansza obraca się po każdym ruchu (strona na ruchu na dole). Kliknij, aby wyłączyć.':'Auto obrót wyłączony. Kliknij, aby plansza obracała się po każdym ruchu.';
}
function setAutoFlip(on,silentSave){
 const cb=$('#autoFlip');if(cb)cb.checked=!!on;
 if(!silentSave){try{localStorage.setItem('tp_autoflip',JSON.stringify(!!on))}catch(e){}}
 syncAutoFlipUI();
 const V=curFen();if(on&&V){S.flip=curSideToMove(V)==='b'}
 draw();
}
function toggleFlip(){if(autoFlipOn()){setAutoFlip(false);return}S.flip=!S.flip;LS.set('tp_flip',S.flip);draw()}
function startPlay(fen,silent,kind,resume){
 PL_SUSPENDED=null;S.suspendedReview=false;
 engineStopAll('training');trimCaches();stopRetryAnim(true);cancelOpenings();clearMarks();
 setOpeningBanner(S.opening);
 if(S.retry)S.retry.token=(S.retry.token||0)+1;
 closePromo();P=new Chess(fen);
 const k=(kind==='fromPos'||kind==='explore')?kind:'free';
 const rs=resume&&resume.kind===k?resume:null;
 const pcEl=$('#playCol'),pcol=pcEl?pcEl.value:'auto';
 const uc=rs&&(rs.uc==='w'||rs.uc==='b')?rs.uc:((pcol==='w'||pcol==='b')?pcol:P.turn());
 const rcp=k==='explore'&&rs&&Number.isFinite(rs.cp)?rs.cp:null;
 const rbar=k==='explore'&&rs?(Number.isFinite(rs.barCp)?rs.barCp:(Number.isFinite(rs.cp)?rs.cp:null)):null;
 PL={token:PL.token+1,fens:[fen],hist:[],cp:rcp,kind:k,uc,pv:null,evalFen:null,barCp:rbar,tl:{my:null,opp:null},tlVer:++tlRevision,pendingReply:false,pendingUci:null,pendingPromise:null,pendingCalc:false,pendingErr:null,branchPly:rs?rs.branchPly:null,branchFlip:rs?rs.branchFlip:null,branchBest:rs?rs.branchBest:null,oppStart:Date.now(),resigned:false};
 if(k!=='explore'){S.moves=[];S.fens=[];S.ana=[];S.cls=[];S.curGameId=null;S.curGame=null;S.barCp=null;}
 if(typeof isPhoneUI==='function'&&isPhoneUI&&isPhoneUI()){MUI.trainView='board';MUI.trainMode='play';}
 S.mode='play';S.sel=null;S.prev=null;busy=false;applySessionFlip(uc);$('#tbtn').hidden=true;$('#retryBox').hidden=true;
 syncPureGame();
 if(!aidsOn())cancelNextPopPrefetch();
 msg('');$('#mSmallPrint')&&($('#mSmallPrint').innerHTML='');
 if(!silent)afterMove();else draw();
}
function resetPlaySession(){if(S.mode==='play'){if(isPhoneUI&&isPhoneUI()){MUI.trainView='board';MUI.trainMode='play'}engineStopAll('training');PL.token++;busy=false;closePromo();PL_SUSPENDED=null;S.suspendedReview=false;startPlay(START)}}
function playMove(m){
 clearMarks();
 const fenBefore=P.fen(),cpBefore=PL.cp;
 const mv=P.move(m);if(!mv)return;
 (PL.hist||(PL.hist=[])).push(mv);
 const fenAfter=P.fen();
 PL.fens.push(fenAfter);PL.evalFen=null;PL.pv=null;S.sel=null;PL.oppStart=Date.now();
 const tl=PL.tl||(PL.tl=tlFresh());
 tl.opp=null;
 /* Bez oceny pozycji przed ruchem (pierwszy ruch sesji) ruch nie dostaje klasy */
 tl.my=tlMyEntry(fenBefore,mv,cpBefore,null,cpBefore!=null?'pending':null,{fenAfter});
 tl.my.pendingEval=aidsOn();
 touchTl(PL);
 PL.pendingReply=false;PL.pendingUci=null;PL.pendingPromise=null;PL.pendingCalc=false;
 playMoveSound(mv,P);msg('');
 afterMove();
}
function clearPendingEvalFlags(){
 if(!PL||!PL.tl)return;
 for(const e of [PL.tl.my,PL.tl.opp]){if(e){e.pendingEval=false;if(e.status==='pending')e.status=null}}
 touchTl(PL);
}
function invalidatePlayEngine(){
 if(PL){PL.token++;PL.pendingReply=false;PL.pendingUci=null;PL.pendingPromise=null;PL.pendingCalc=false;PL.pendingErr=null;}
 busy=false;closePromo();engineStopAll('training');
}
function playEndMsgHtml(end){
 if(end&&end.type==='draw'){
  return end.short==='Pat'?'<b>Pat.</b> Remis — brak możliwych ruchów.'
   :end.short==='Powtórzenie pozycji'?'<b>Remis.</b> Powtórzenie pozycji (trzykrotne).'
   :end.short==='50 ruchów'?'<b>Remis.</b> 50 ruchów.'
   :'<b>Remis.</b> Brak materiału do mata.';
 }
 return '<b>Mat.</b>';
}
function playPgnData(hv,opts){
 opts=opts||{};
 const startFen=(opts.fens&&opts.fens[0])||(PL.fens&&PL.fens[0])||START;
 let fens=(opts.fens||(PL.fens||[])).slice(0,hv.length+1);
 if(fens.length!==hv.length+1){
  const g=new Chess(startFen);fens=[g.fen()];
  for(const m of hv){try{g.move({from:m.from,to:m.to,promotion:m.promotion})}catch(e){}fens.push(g.fen())}
 }
 const my=PL.uc==='b'?'b':'w';
 const oppEng=$('#opp')&&$('#opp').value==='eng';
 const oppName=oppEng?'Silnik':'Przeciwnik';
 let result='*';
 if(opts.result!=null)result=opts.result;
 else if(opts.resigned)result=my==='w'?'0-1':'1-0';
 else try{if(P&&P.in_checkmate())result=P.turn()==='w'?'0-1':'1-0';else if(P&&P.game_over())result='1/2-1/2'}catch(e){}
 const now=new Date(),pad=n=>String(n).padStart(2,'0');
 const hd={Event:opts.event||'Wolny trening',Site:'Trener szachowy',Date:`${now.getFullYear()}.${pad(now.getMonth()+1)}.${pad(now.getDate())}`,Round:'-',White:my==='w'?'Ty':oppName,Black:my==='b'?'Ty':oppName,Result:result};
 let body='';
 for(let i=0;i<hv.length;i++){if(i%2===0)body+=(Math.floor(i/2)+1)+'. ';body+=hv[i].san+' ';}
 const pgn=Object.keys(hd).map(k=>`[${k} "${hd[k]}"]`).join('\n')+'\n\n'+body.trim()+' '+result;
 return{fens,hd,pgn,my,result};
}
function returnExploreToBranch(end){
 if(!PL||PL.kind!=='explore')return false;
 const bp=PL.branchPly,bf=PL.branchFlip;
 const text=(end&&end.text)?end.text:'Koniec partii';
 invalidatePlayEngine();
 cancelPlay();
 document.querySelectorAll('.step-reply-btn').forEach(b=>b.hidden=true);
 if(bp!=null&&S.fens[bp]){S.ply=bp;if(bf!=null)S.flip=bf}
 S.prev=null;S.sel=null;clearMarks();
 msg(playEndMsgHtml(end));
 try{notify(esc(`${text} — powrót do pozycji wyjściowej eksploracji.`),'stat')}catch(e){}
 tab('analysis');
 return true;
}
function playPureEndInfo(){
 if(!PL||!P)return null;
 if(PL.resigned){const my=PL.uc==='b'?'b':'w';const res=my==='w'?'0–1':'1–0';return{type:'resign',short:'Poddanie',text:`Poddanie • ${res}`};}
 if(P.game_over())return gameEndReason(P.fen());
 return null;
}
function renderPlayControls(){
 const box=$('#playControls');if(!box)return;
 const pure=isPurePlayMode();
 box.hidden=!pure;
 if(!pure)return;
 const end=playPureEndInfo();
 const banner=$('#playEndBanner');
 if(banner){
  const t=end?(end.text||'Koniec partii'):'';
  if(banner._h!==t){banner._h=t;banner.textContent=t}
  banner.hidden=!end;
 }
 const resign=$('#playResignBtn'),now=$('#playReviewNowBtn'),rev=$('#playReviewBtn'),undo=$('#playUndoBtn');
 if(resign)resign.hidden=!!end;
 if(now)now.hidden=!!end;
 if(rev)rev.hidden=!end;
 if(undo)undo.hidden=!!end;
 const cnt=PL&&Array.isArray(PL.hist)?PL.hist.length:0;
 if(now)now.disabled=!cnt;
 if(rev)rev.disabled=!cnt;
 if(undo)undo.disabled=!cnt;
}
function capturePlaySnapshot(){
 const hv=(PL&&Array.isArray(PL.hist))?PL.hist:[];
 return{
  kind:PL.kind,uc:PL.uc,cp:PL.cp,barCp:PL.barCp,branchPly:PL.branchPly,branchFlip:PL.branchFlip,branchBest:PL.branchBest,
  fen:P?P.fen():'',
  fens:(PL.fens||[]).slice(),
  moves:hv.map(m=>({from:m.from,to:m.to,promotion:m.promotion||undefined})),
  pv:PL.pv?PL.pv.slice():null,
  evalFen:PL.evalFen||null,
  tl:PL.tl?JSON.parse(JSON.stringify(PL.tl)):{my:null,opp:null},
  resigned:!!PL.resigned,
  pendingReply:!!PL.pendingReply,
  pendingCalc:!!PL.pendingCalc,
  token:PL.token,
  flip:!!S.flip,
  sPly:S.ply,
  opp:$('#opp')?$('#opp').value:null,
  replyMode:$('#replyMode')?$('#replyMode').value:null,
  playCol:$('#playCol')?$('#playCol').value:null
 };
}
function startSuspendedReview(){
 if(S.mode!=='play'||!P||!PL||aidsOn()||PL.resigned||P.game_over())return false;
 const hv=(PL&&Array.isArray(PL.hist))?PL.hist.slice():[];
 if(!hv.length){notify(esc('Wykonaj co najmniej jeden ruch, aby otworzyć przegląd do tej chwili.'),'stat');return false}
 clearPendingEvalFlags();
 const data=playPgnData(hv,{fens:(PL.fens||[]).slice(),result:'*'});
 const snap=capturePlaySnapshot();
 invalidatePlayEngine();
 tabCore('analysis');
 PL_SUSPENDED=snap;S.suspendedReview=true;
 S.moves=hv;S.fens=data.fens;S.ana=[];S.barCp=null;S.cls=[];S.summary=null;S.opening=null;S.officialAcc={w:null,b:null};S.pgnRating={w:null,b:null};
 S.curGameId='play_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
 S.curGame={pgn:data.pgn,headers:data.hd,url:null,color:data.my,source:'play'};
 S.mode='view';S.ply=0;S.uc=data.my;S.flip=data.my==='b';S.sel=null;S.prev=null;S.analyzing=false;S.anaCancelled=false;S.aid=(S.aid||0)+1;
 setOpeningBanner(null);
 $('#anaBtn').disabled=false;$('#anaBtn').textContent='Analizuj partię';$('#reanaBtn').hidden=true;$('#exportPgnBtn').hidden=false;
 $('#tbtn').hidden=true;$('#retryBox').hidden=true;$('#sumCard').hidden=true;$('#summary').innerHTML='';$('#prog').style.width='0';
 syncPureGame();renderSuspendedBar();
 if(isPhoneUI())mOpenScreen('analysis');else draw();
 runGameAnalysis();
 return true;
}
function resumeSuspendedPlay(){
 const snap=PL_SUSPENDED;if(!snap)return false;
 PL_SUSPENDED=null;S.suspendedReview=false;
 if(S.analyzing){S.aid=(S.aid||0)+1;engineStopAll('analysis');S.analyzing=false;}
 engineStopAll('training');
 const startFen=(snap.fens&&snap.fens[0])||START;
 const kind=snap.kind||'free';
 P=new Chess(startFen);
 const hist=[];
 if(Array.isArray(snap.moves))for(const m of snap.moves){try{const mv=P.move(m);if(mv)hist.push(mv)}catch(e){}}
 PL={token:(snap.token||0)+1,fens:(snap.fens||[startFen]).slice(),hist,cp:snap.cp!=null?snap.cp:null,kind,uc:snap.uc||'w',pv:snap.pv?snap.pv.slice():null,evalFen:snap.evalFen||null,barCp:Number.isFinite(snap.barCp)?snap.barCp:null,tl:snap.tl?JSON.parse(JSON.stringify(snap.tl)):{my:null,opp:null},tlVer:++tlRevision,pendingReply:false,pendingUci:null,pendingPromise:null,pendingCalc:false,pendingErr:null,branchPly:snap.branchPly!=null?snap.branchPly:null,branchFlip:snap.branchFlip!=null?snap.branchFlip:null,branchBest:snap.branchBest||null,oppStart:Date.now(),resigned:!!snap.resigned};
 if(snap.opp&&$('#opp'))$('#opp').value=snap.opp;
 if(snap.replyMode&&$('#replyMode'))$('#replyMode').value=snap.replyMode;
 if(snap.playCol&&$('#playCol'))$('#playCol').value=snap.playCol;
 if(kind!=='explore'){S.moves=[];S.fens=[];S.ana=[];S.cls=[];S.curGameId=null;S.curGame=null;S.barCp=null;}
 S.mode='play';S.sel=null;S.prev=null;S.flip=!!snap.flip;S.uc=PL.uc;if(snap.sPly!=null)S.ply=snap.sPly;
 busy=false;closePromo();clearMarks();
 syncPureGame();
 const needOpp=P.turn()!==PL.uc&&!P.game_over();
 let startOpp=false;
 if(needOpp&&$('#opp')&&$('#opp').value==='eng'){
  if(replyMode()==='manual'){
   PL.pendingReply=true;
   msg('Kliknij planszę (lub „Wykonaj ruch przeciwnika ▶”), aby zobaczyć ruch silnika.');
  }else startOpp=true;
 }
 $$('[data-train]').forEach(x=>x.classList.toggle('on',x.dataset.train==='whatif'));
 tab('train');
 if(startOpp)afterMove();
 return true;
}
function resignPurePlay(){
 if(S.mode!=='play'||!PL||!P||aidsOn()||PL.resigned||P.game_over())return false;
 if(!window.confirm('Czy na pewno poddać partię?'))return false;
 clearPendingEvalFlags();
 invalidatePlayEngine();
 PL.resigned=true;
 PL.pendingReply=false;PL.pendingUci=null;PL.pendingPromise=null;PL.pendingCalc=false;PL.pendingErr=null;
 msg('<b>Poddanie.</b>');
 syncPureGame();draw();
 return true;
}
function ensureSuspendedBar(){
 let bar=$('#suspendedPlayBar');
 const an=$('#t-analysis');
 if(!bar){
  bar=document.createElement('div');
  bar.id='suspendedPlayBar';
  bar.className='card suspended-play-bar';
  bar.hidden=true;
  bar.innerHTML='<span class="susp-txt">Partia zawieszona — przegląd do tej chwili</span><button type="button" id="returnToPlayBtn">↩ Wróć do partii</button>';
 }
 if(an&&bar.parentElement!==an)an.prepend(bar);
 const btn=bar.querySelector('#returnToPlayBtn');
 if(btn&&!btn._bound){btn._bound=true;btn.onclick=resumeSuspendedPlay}
 return bar;
}
function renderSuspendedBar(){
 const bar=ensureSuspendedBar();
 if(bar)bar.hidden=!PL_SUSPENDED;
}
/* Zakończony wolny trening → przegląd (Game Review / Analiza) partii tymczasowej */
function finishPlayToReview(){
 if(S.mode!=='play'||!P)return false;
 if(PL&&PL.kind==='explore'){
  if(P.game_over())returnExploreToBranch(gameEndReason(P.fen()));
  return false;
 }
 const hv=(PL&&Array.isArray(PL.hist))?PL.hist.slice():[];if(!hv.length)return false;
 clearPendingEvalFlags();
 const data=playPgnData(hv,{fens:(PL.fens||[]).slice(),resigned:!!PL.resigned,event:'Wolny trening'});
 const {fens,hd,pgn,my}=data;
 clearMarks();invalidatePlayEngine();cancelPlay();closePromo();
 S.moves=hv;S.fens=fens;S.ana=[];S.barCp=null;S.cls=[];S.summary=null;S.opening=null;S.officialAcc={w:null,b:null};S.pgnRating={w:null,b:null};
 S.curGameId='play_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6);
 S.curGame={pgn,headers:hd,url:null,color:my,source:'play'};
 S.mode='view';S.ply=0;S.uc=my;S.flip=my==='b';S.sel=null;S.prev=null;S.analyzing=false;S.anaCancelled=false;S.aid=(S.aid||0)+1;
 setOpeningBanner(null);
 $('#anaBtn').disabled=false;$('#anaBtn').textContent='Analizuj partię';$('#reanaBtn').hidden=true;$('#exportPgnBtn').hidden=false;
 $('#tbtn').hidden=true;$('#retryBox').hidden=true;$('#sumCard').hidden=true;$('#summary').innerHTML='';$('#prog').style.width='0';
 syncPureGame();
 if(isPhoneUI()){tabCore('analysis');mOpenScreen('analysis');}
 else tab('analysis');
 runGameAnalysis();
 return true;
}
function applyPlayBestStatus(my){
 if(!my||!PL||!PL.branchBest)return;
 const u=my.from+my.to;
 if(u===String(PL.branchBest).slice(0,4)){my.status='best';touchTl(PL)}
}
async function afterMove(){
 const t=++PL.token;syncPureGame();requestDraw();
 if(PL.resigned)return;
 const on=aidsOn();
 if(P.game_over()){
  const end=gameEndReason(P.fen());
  if(PL.kind==='explore'){returnExploreToBranch(end);return}
  if(on){
   PL.cp=P.in_checkmate()?(P.turn()=='w'?-10000:10000):0;PL.evalFen=P.fen();PL.pv=[];
   if(PL.tl&&PL.tl.my&&PL.tl.my.pendingEval)updateTlMyEval(PL.tl.my,PL.cp);
  }
  clearPendingEvalFlags();
  requestDraw();
  msg(playEndMsgHtml(end));
  return;
 }
 const engineOpp=$('#opp').value=='eng'&&P.turn()!=PL.uc;
 if(engineOpp){
  const my=PL.tl&&PL.tl.my;
  /* Najpierw ocena pozycji po ruchu użytkownika — Sekcja 1 turnLog (przed → po) i strzałki info() */
  if(on&&my&&my.pendingEval){
   let r=null;try{r=await run(P.fen(),{depth:10,opts:OFF,timeoutMs:8000})}catch(e){}
   if(t!=PL.token||S.mode!=='play')return;
   const cpAfter=r&&r.lines&&r.lines[0]?r.lines[0].cp:null;
   if(cpAfter!=null){PL.cp=cpAfter;PL.evalFen=null}
   updateTlMyEval(my,cpAfter);applyPlayBestStatus(my);
   if(r&&r.lines&&r.lines[0]&&r.lines[0].pv&&r.lines[0].pv.length){my.pvText=lineText(pvSan(P.fen(),r.lines[0].pv,5),P.fen(),5);touchTl(PL)}
   requestDraw();
  }
  if(replyMode()==='manual'&&my&&my.color===PL.uc){
   PL.pendingReply=true;PL.pendingUci=null;PL.pendingPromise=null;
   msg(`<b>Twój ruch:</b> ${esc(tlMoveText(my))}. <b>Kliknij planszę</b> (lub „Wykonaj ruch przeciwnika ▶”), aby zobaczyć ruch silnika.`);
   requestDraw();
   prefetchEngineReply(t);
   return;
  }
  return playEngineReply(t);
 }
 msg('');
 if(!on)return;
 const r=await run(P.fen(),{depth:10,opts:OFF,timeoutMs:8000});
 if(t!=PL.token||!r||S.mode!=='play')return;
 if(r.lines&&r.lines[0]){
  PL.cp=r.lines[0].cp;PL.pv=r.lines[0].pv;PL.evalFen=P.fen();setBar(PL.cp);
  const my=PL.tl&&PL.tl.my,opp=PL.tl&&PL.tl.opp;
  if(my&&my.pendingEval){updateTlMyEval(my,PL.cp);applyPlayBestStatus(my);const pv=r.lines[0].pv;if(pv&&pv.length)my.pvText=lineText(pvSan(P.fen(),pv,5),P.fen(),5)}
  if(opp){opp.cp=PL.cp;opp.pendingEval=false;const pv2=r.lines[0].pv;if(pv2&&pv2.length)opp.pvText=lineText(pvSan(P.fen(),pv2,5),P.fen(),5);touchTl(PL)}
  requestDraw();
 }
}
function engineMoveError(r){
 if(!r||!r.error||r.error==='cancelled')return null;
 const err=new Error(r.error);err.code=r.error;return err;
}
async function chooseEngineMove(e,elo){
 const timeoutMs=8000;
 if(engineUsesNativeElo(e,elo)){
  const r=await run(P.fen(),{movetime:650,mpv:1,opts:{UCI_LimitStrength:'true',UCI_Elo:Math.min(2400,elo)},timeoutMs},e);
  const err=engineMoveError(r);if(err)throw err;
  return r.best||null;
 }
 const sp=simParams(elo);
 const r=await run(P.fen(),{depth:sp.depth,mpv:sp.mpv,opts:{UCI_LimitStrength:'false','Skill':sp.skill,'Skill Level':sp.skill},timeoutMs},e);
 const err=engineMoveError(r);if(err)throw err;
 return pickSimMove(r,sp.weights)||r.best||null;
}
/* Wstępne obliczanie ruchu silnika w tle, gdy tryb „po kliknięciu” czeka na kliknięcie planszy */
function prefetchEngineReply(t){
 if(S.mode!=='play'||!PL.pendingReply||PL.pendingPromise)return;
 const elo=+$('#elo').value;
 PL.pendingCalc=true;
 PL.pendingErr=null;
 const p=(async()=>{
  try{
   const e=await getMainEngine();
   if(!e||t!=PL.token||S.mode!=='play')return null;
   const uci=await chooseEngineMove(e,elo);
   if(t!=PL.token||S.mode!=='play')return null;
   PL.pendingUci=uci||null;
   return PL.pendingUci;
  }catch(err){PL.pendingErr=err;return null}
  finally{if(t===PL.token){PL.pendingCalc=false;PL.pendingPromise=null}}
 })();
 PL.pendingPromise=p;
}
function engineReplyErrorMsg(err){
 if(err&&err.code==='timeout')return '<span class="L">Silnik nie odpowiedział na czas (8 s) — silnik jest uruchamiany ponownie. Spróbuj jeszcze raz za chwilę.</span>';
 if(err&&err.code==='engine')return '<span class="L">Błąd silnika — silnik jest uruchamiany ponownie. Spróbuj jeszcze raz za chwilę.</span>';
 return 'Silnik nie znalazł ruchu.';
}
async function playEngineReply(t0){
 const t=t0!=null?t0:++PL.token;
 if(t!=PL.token||S.mode!=='play'||!PL||PL.resigned)return;
 const elo=+$('#elo').value;
 let moveUci=null,engErr=null;
 if(PL.pendingUci&&!PL.pendingPromise){
  moveUci=PL.pendingUci;PL.pendingUci=null;busy=false;
 }else if(PL.pendingPromise){
  busy=true;msg(`Silnik (${elo} Elo) kończy obliczenia…`);requestDraw();
  try{moveUci=await PL.pendingPromise}catch(err){}
  if(t!=PL.token||S.mode!=='play')return;
  engErr=PL.pendingErr||null;PL.pendingErr=null;
  busy=false;PL.pendingUci=null;
 }else{
  const e=await getMainEngine();
  if(t!=PL.token||S.mode!=='play')return;
  if(!e){busy=false;msg('<span class="L">Silnik nie jest dostępny — sprawdź połączenie z internetem.</span>');requestDraw();return}
  busy=true;msg(`Silnik (${elo} Elo${elo<1320||!engineHasNativeElo(e)?' — poziom symulowany':''}) myśli…`);requestDraw();
  try{moveUci=await chooseEngineMove(e,elo)}catch(err){engErr=err}
  if(t!=PL.token||S.mode!=='play')return;busy=false;
 }
 if(!moveUci){msg(engineReplyErrorMsg(engErr));requestDraw();return}
 if(replyMode()==='auto'){await waitOppCooldown(PL.oppStart||Date.now());if(t!=PL.token||S.mode!=='play'||PL.resigned)return}
 const fenBefore=P.fen();
 let emv=null;try{clearMarks();emv=P.move(uci2m(moveUci))}catch(err){msg('Błąd ruchu silnika: '+esc(err.message));requestDraw();return}
 if(emv)(PL.hist||(PL.hist=[])).push(emv);
 PL.fens.push(P.fen());PL.evalFen=null;PL.pv=null;
 const tl=PL.tl||(PL.tl=tlFresh());
 tl.opp=tlOppEntry(fenBefore,emv,'Silnik Elo',elo,null,{fenAfter:P.fen()});
 tl.opp.pendingEval=aidsOn();
 touchTl(PL);
 PL.pendingReply=false;PL.pendingUci=null;PL.pendingPromise=null;PL.pendingCalc=false;
 playMoveSound(emv,P);
 return afterMove();
}
/* Zmiana przeciwnika w trakcie treningu: przełączenie na silnik od razu wykonuje jego ruch */
$('#opp').onchange=()=>{
 if(S.mode!='play'||!P||!PL||PL.resigned)return;
 engineStopAll('training');PL.token++;busy=false;closePromo();
 if($('#opp').value!=='eng')PL.pendingReply=false;
 if($('#opp').value=='eng'&&P.turn()!=PL.uc&&!P.game_over())afterMove();
 else{msg('');draw()}
};
/* Wybór koloru gracza w wolnym treningu: Czarne => PL.uc='b', obrót planszy i ruch silnika białymi */
$('#playCol').onchange=()=>{
 const v=$('#playCol').value;
 if(v==='w'||v==='b'){PL.uc=v;applySessionFlip(v)}
 else{PL.uc=P?P.turn():'w';applySessionFlip(PL.uc)}
 if(S.mode==='play'&&P&&PL&&!PL.resigned){
  engineStopAll('training');PL.token++;busy=false;closePromo();PL.pendingReply=false;
  if($('#opp').value=='eng'&&P.turn()!=PL.uc&&!P.game_over())afterMove();
  else{msg('');draw()}
 }else draw();
};

/* =====================================================================
   Ćwiczenia na ruchy książkowe (openingi, Lichess Explorer)
   ===================================================================== */
function renderOpenInfo(){
 const o=S.open;
 if(o&&o.study){
  const ch=o.studyChapter;
  if(!ch){setOpeningBanner(null);return}
  const course=String(STUDY.name||'').trim(),chapter=String(ch.name||'').trim()||'Rozdział';
  const sameName=!!course&&course.toLocaleLowerCase('pl')===chapter.toLocaleLowerCase('pl');
  const nm=(course&&!sameName)?course+' — '+chapter:(course||chapter);
  setOpeningBanner({eco:'',name:nm},'Kurs:');
  return;
 }
 setOpeningBanner(o&&o.opening);
}
function openTurnMsg(prefix=''){
 const o=S.open;if(!o)return '';
 if(o.study){
  const ch=o.studyChapter;
  return prefix+`Twój ruch (${o.col==='w'?'białe':'czarne'}) z kursu${ch?` „${esc(ch.name)}”`:''} — zagraj ruch z wariantu autora.`;
 }
 return prefix+`Twój ruch (${o.col==='w'?'białe':'czarne'}) — zagraj ruch książkowy lub przetestuj własny wariant dla Elo ${$('#elo').value}. Możesz też kliknąć „Pokaż 3 ruchy książkowe”.`;
}
/* =====================================================================
   Kursy / studia Lichess: wyszukiwanie, rozdziały, komentarze i tłumaczenia
   ===================================================================== */
const STUDY={id:null,name:'',chapters:[],activeIndex:-1,activeChapter:null,kind:''};
const TR_CACHE_KEY='tp_tr_cache';let TR_CACHE=null;
function trCacheLoad(){
 if(TR_CACHE)return TR_CACHE;
 try{const c=JSON.parse(localStorage.getItem(TR_CACHE_KEY)||'{}');TR_CACHE=(c&&typeof c==='object'&&!Array.isArray(c))?c:{}}catch(e){TR_CACHE={}}
 const before=Object.keys(TR_CACHE).length;trimOldestEntries(TR_CACHE,500);
 if(Object.keys(TR_CACHE).length!==before)trCacheSave(TR_CACHE);
 return TR_CACHE;
}
function trCacheSave(c){TR_CACHE=c||{};trimOldestEntries(TR_CACHE,500);return LS.set(TR_CACHE_KEY,TR_CACHE)}
function looksPolish(text){
 const s=String(text||'').trim();if(!s)return true;
 if(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(s))return true;
 const words=s.toLowerCase().match(/[a-ząćęłńóśźż]+/g)||[];
 const pl=/^(jest|sa|są|ruch|ruchu|ruchy|białe|białych|czarne|czarnych|pion|piona|pionem|piony|figura|figury|figurę|atak|atakuje|bron|broni|lepszy|lepsze|lepsza|można|moze|trzeba|grozi|groźba|centrum|skoczek|skoczka|gońca|goniec|wieża|hetman|król|partia|pozycja|pozycję|obrona|obrony|ustawia|rozwija|rozwój|wygrywa|przewaga|debiut|wariant|plan|cel|dobry|zły|zła|najlepszy|najlepsze|przeciwnik|przeciwnika|pola|pole|szach|mat|bicie|zbija|wymienia|chroni|kontroluje|blokuje|otwiera|zamyka|przygotowuje|zdobywa|tracisz|wygrać|wygra|gra|grać|graj)$/;
 let hits=0;for(const w of words){if(pl.test(w)){hits++;if(hits>=2)return true}}
 return false;
}
function geminiTranslationCfg(){
 try{const live=aiCfg();if(live.provider==='gemini'&&live.key)return live}catch(e){}
 try{const saved=aiLoad();if(saved.provider==='gemini'&&saved.key)return{provider:'gemini',model:saved.model||AI_DEFAULTS.gemini,key:saved.key}}catch(e){}
 return null;
}
async function geminiTranslateBatch(texts,cfg){
 const prompt='Przetłumacz poniższe komentarze szachowe na język polski. Zachowaj notację szachową (np. Sf3, e4, O-O), nazwy pól i sens. Zwróć WYŁĄCZNIE poprawną tablicę JSON stringów w tej samej kolejności i liczbie, bez markdown.\n'+JSON.stringify(texts);
 const model=cfg.model||AI_DEFAULTS.gemini;
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{
  method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':cfg.key},
  body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:0.1,maxOutputTokens:2048,responseMimeType:'application/json',thinkingConfig:{thinkingBudget:0}}})
 });
 if(!r.ok)throw new Error('HTTP '+r.status);
 const j=await r.json().catch(()=>({})),c=(j.candidates||[])[0]||{},parts=(c.content&&c.content.parts)||[];
 let raw=parts.map(p=>p.text||'').join('').trim();
 raw=raw.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'').trim();
 const arr=JSON.parse(raw);
 if(Array.isArray(arr))return arr;
 if(arr&&Array.isArray(arr.translations))return arr.translations;
 throw new Error('Niepoprawny format tłumaczeń');
}
async function translateCommentList(texts){
 const cache=trCacheLoad();
 const uniq=[...new Set((texts||[]).map(t=>String(t||'').trim()).filter(t=>t&&!looksPolish(t)))];
 const missing=uniq.filter(t=>!cache[t]);
 if(!missing.length)return{cache,newCount:0};
 const cfg=geminiTranslationCfg();
 if(!cfg)return{cache,newCount:0,noKey:true};
 let newCount=0;
 for(let i=0;i<missing.length;i+=12){
  const chunk=missing.slice(i,i+12);
  try{
   const arr=await geminiTranslateBatch(chunk,cfg);
   chunk.forEach((src,idx)=>{const tr=arr&&arr[idx];if(typeof tr==='string'&&tr.trim()){cache[src]=tr.trim();newCount++}});
   trCacheSave(cache);
  }catch(e){/* brak tłumaczenia dla tego fragmentu — pokaż oryginał */}
 }
 return{cache,newCount,noKey:false};
}
function translateChapterComments(chapter){
 if(!chapter||chapter._trStarted)return;
 const texts=[chapter.intro,...chapter.moves.map(m=>m.comment)].filter(Boolean);
 if(!texts.length)return;
 chapter._trStarted=true;
 translateCommentList(texts).then(res=>{
  if(res&&res.noKey){chapter._trStarted=false;return}
  if(res&&res.newCount&&S.mode==='openings'&&S.open&&S.open.studyChapter===chapter){touchTl(S.open);draw()}
 }).catch(()=>{chapter._trStarted=false});
}
function commentDisplay(text){if(!text)return '';const cache=trCacheLoad();return cache[text]||text}
function commentIsTranslated(text){if(!text)return false;const cache=trCacheLoad();return !!cache[text]}
/* Kolory strzałek [%cal] i pól [%csl] w notacji Lichess */
const CAL_COL={G:'#7fb069',R:'#e5484d',Y:'#f0c040',B:'#4aa3ff',O:'#f08a3c',P:'#b07ce8',C:'#35c4dc'};
function parseCalCslTokens(raw){
 const out={cal:[],csl:[]};if(!raw)return out;
 const re=/\[%(cal|csl)\s+([^\]]+)\]/gi;let m;
 while((m=re.exec(raw))){
  const kind=m[1].toLowerCase();
  m[2].split(',').forEach(tok=>{
   const t=tok.trim().match(/^([A-Za-z])([a-h][1-8])([a-h][1-8])?$/);
   if(!t)return;
   const col=CAL_COL[(t[1]||'G').toUpperCase()]||'#7fb069';
   if(t[3]){if(kind==='cal')out.cal.push([t[2],t[3],col])}
   else{if(kind==='csl')out.csl.push([t[2],col])}
  });
 }
 return out;
}
/* Pierwszy token ruchu wewnątrz wariantu (...) — do rozpoznania pozycji startowej wariantu */
function firstVariationToken(inner){
 const t=String(inner||'').replace(/\{[^}]*\}/g,' ').replace(/\[%[^\]]*\]/g,' ').replace(/[()]/g,' ');
 const toks=t.trim().split(/\s+/);
 for(let tok of toks){
  if(!tok)continue;
  if(tok==='*'||/^(1-0|0-1|1\/2-1\/2)$/.test(tok))continue;
  const mm=tok.match(/^(\d+\.+)(.*)$/);
  if(mm){tok=mm[2];if(!tok)continue}
  if(/^\d+\.+$/.test(tok)||/^\$\d+$/.test(tok))continue;
  return tok;
 }
 return '';
}
function parseStudyMovetext(text,startFen,chapter){
 let fen=startFen,i=0,len=text.length,lastMove=null;const moves=[],introParts=[],alts=[];
 let warn=null;
 const clean=c=>c.replace(/\[%[^\]]*\]/g,' ').replace(/\s+/g,' ').trim();
 while(i<len){
  const ch=text[i];
  if(/\s/.test(ch)){i++;continue}
  if(ch==='{'){
   let j=text.indexOf('}',i+1);if(j<0)j=len;const raw=text.slice(i+1,j);i=j+1;
   /* Strzałki [%cal ...] i podświetlenia [%csl ...] z komentarza — nie trafiają do tekstu */
   const g=parseCalCslTokens(raw);
   if(lastMove&&(g.cal.length||g.csl.length)){
    lastMove.cal=(lastMove.cal||[]).concat(g.cal);
    lastMove.csl=(lastMove.csl||[]).concat(g.csl);
   }
   const c=clean(raw);
   if(c){if(lastMove)lastMove.comment=lastMove.comment?lastMove.comment+' '+c:c;else introParts.push(c)}
   continue;
  }
  if(ch==='('){
   /* Wariant poboczny w nawiasach. Najpierw próbujemy z bieżącej pozycji (konwencja bazy/kursów),
      a gdy się nie uda — z pozycji przed ostatnim ruchem (standardowy PGN: wariant po ruchu, który zastępuje) */
   let depth=1,j=i+1;
   while(j<len&&depth>0){
    const cc=text[j];
    if(cc==='{'){const k=text.indexOf('}',j+1);j=k<0?len:k+1;continue}
    if(cc==='(')depth++;
    else if(cc===')')depth--;
    if(depth>0)j++;
   }
   const inner=text.slice(i+1,j);i=j<len?j+1:len;
   /* Pozycja startowa wariantu: bieżąca (konwencja bazy/kursów) albo przed ostatnim ruchem
      (standardowy PGN — wariant po ruchu, który zastępuje). Rozstrzyga legalność pierwszego ruchu. */
   const firstTok=firstVariationToken(inner);
   let useFen=fen,altAt=moves.length;
   if(firstTok&&!parseSanOnFen(fen,firstTok)&&lastMove&&lastMove.fenBefore&&parseSanOnFen(lastMove.fenBefore,firstTok)){
    useFen=lastMove.fenBefore;altAt=Math.max(0,moves.length-1);
   }
   const sub={moves:[],alts:[]};
   const subParsed=parseStudyMovetext(inner,useFen,sub);
   if(subParsed.moves.length)alts.push({at:altAt,fen:useFen,moves:subParsed.moves});
   if(!warn&&subParsed.warning)warn=subParsed.warning;
   continue;
  }
  if(ch==='['){
   /* Samodzielny token [%cal ...] / [%csl ...] poza komentarzem */
   if(text.startsWith('[%cal',i)||text.startsWith('[%csl',i)){
    let j=text.indexOf(']',i+1);if(j<0)j=len;
    const g=parseCalCslTokens(text.slice(i,j+1));
    if(lastMove){lastMove.cal=(lastMove.cal||[]).concat(g.cal);lastMove.csl=(lastMove.csl||[]).concat(g.csl)}
    i=j+1;continue;
   }
   let j=text.indexOf(']',i+1);i=j<0?len:j+1;continue;
  }
  if(ch==='$'){i++;while(i<len&&/\d/.test(text[i]))i++;continue}
  let j=i;while(j<len&&!/[\s{()]/.test(text[j]))j++;
  let tok=text.slice(i,j);i=j;
  if(!tok||tok==='*'||/^(1-0|0-1|1\/2-1\/2)$/.test(tok))continue;
  const mm=tok.match(/^(\d+\.+)(.*)$/);
  if(mm){tok=mm[2];if(!tok)continue}
  if(/^\d+\.+$/.test(tok)||/^\$\d+$/.test(tok))continue;
  const parsed=parseSanOnFen(fen,tok);
  if(parsed){
   const mv=parsed.mv;
   const move={san:mv.san,display:tok,from:mv.from,to:mv.to,promotion:mv.promotion||'',color:mv.color,uci:mv.from+mv.to+(mv.promotion||''),fenBefore:fen,fenAfter:parsed.after,comment:''};
   moves.push(move);lastMove=move;fen=parsed.after;
  }else{
   const tc=tok.replace(/[!?]+$/,'');
   if(/^(?:O-O(?:-O)?|[SGHWNBRQK]?[a-h]?[1-8]?x?[a-h][1-8](?:=?[SGHWNBRQK])?)[+#]?$/i.test(tc)){
    /* Nieczytelny/nielegalny ruch: zatrzymujemy linię w tym miejscu, zamiast po cichu przesuwać kolejne ruchy */
    if(!warn)warn={token:tok,ply:moves.length+1,fen};
    break;
   }
  }
 }
 chapter.intro=introParts.join(' ');
 chapter.alts=alts;
 if(warn)chapter.parseWarning=warn;
 return{moves,alts,warning:warn};
}
function parseStudyPgn(pgn,fallbackId){
 const text=String(pgn||''),chunks=[];let metaName=fallbackId||'Studium Lichess';
 const re=/^\[Event\s+"[^"]*"\]/gm;let m,last=null;
 while((m=re.exec(text))){if(last!=null)chunks.push(text.slice(last,m.index));last=m.index}
 if(last!=null)chunks.push(text.slice(last));
 if(!chunks.length&&text.trim())chunks.push(text);
 const chapters=[];
 chunks.forEach((chunk,idx)=>{
  const headers={},moveLines=[];
  chunk.split(/\r?\n/).forEach(line=>{
   const hm=line.match(/^\[([A-Za-z0-9_]+)\s+"((?:[^"\\]|\\.)*)"\]\s*$/);
   if(hm)headers[hm[1]]=hm[2].replace(/\\"/g,'"').replace(/\\\\/g,'\\');
   else if(line.trim()&&!line.startsWith('%'))moveLines.push(line);
  });
  if(headers.StudyName&&(!metaName||metaName===fallbackId))metaName=headers.StudyName;
  else if(headers.Event&&headers.ChapterName&&headers.Event!==headers.ChapterName&&(!metaName||metaName===fallbackId))metaName=headers.Event;
  let startFen=headers.FEN||START;try{new Chess(startFen)}catch(e){startFen=START}
  const chapter={name:headers.ChapterName||headers.Event||`Rozdział ${idx+1}`,url:headers.ChapterURL||'',startFen,moves:[],intro:'',_trStarted:false,alts:[]};
  const parsed=parseStudyMovetext(moveLines.join(' '),startFen,chapter);
  chapter.moves=parsed.moves;
  chapter.alts=parsed.alts||[];
  if(chapter.moves.length)chapters.push(chapter);
 });
 return{name:String(metaName||fallbackId||'Studium Lichess').replace(/^Study:\s*/i,''),chapters};
}
function extractStudyId(input){
 const s=String(input||'').trim();if(!s)return '';
 const m=s.match(/lichess\.org\/study\/([A-Za-z0-9]+)/i);if(m)return m[1];
 const m2=s.match(/study\/([A-Za-z0-9]+)/i);if(m2)return m2[1];
 return /^[A-Za-z0-9]{6,12}$/.test(s)?s:'';
}
/* Wyszukiwanie lokalnych kursów z window.OPENINGS_DB po słowach kluczowych */
function searchLocalOpenings(q){
 const low=String(q||'').toLowerCase();if(!low||!Array.isArray(window.OPENINGS_DB))return[];
 const wantCol=($('#openCol')&&$('#openCol').value==='b')?'b':'w';
 return window.OPENINGS_DB.filter(e=>(!e.color||e.color===wantCol)&&String((e.name||'')+' '+(e.keywords||'')+' '+(e.idea||'')).toLowerCase().includes(low));
}
/* Wspólny początek dwóch kursów: ile pierwszych półruchów linii głównej jest identycznych */
function sharedPrefixLen(a,b){
 const n=Math.min(a.length,b.length);let i=0;
 while(i<n&&a[i].from===b[i].from&&a[i].to===b[i].to&&(a[i].promotion||'')===(b[i].promotion||''))i++;
 return i;
}
function plyLabel(ply,san){return `${Math.floor(ply/2)+1}${ply%2===0?'.':'...'} ${plSan(san)}`}
/* Gdy nowy kurs ma wspólny początek z ukończonym — zaczynamy od pierwszego zmienionego ruchu i dodajemy adnotację trenera */
function applyBranchStart(ch,prevCh,prevName,entry){
 const skip=sharedPrefixLen(ch.moves,prevCh.moves);
 if(skip<1||skip>=ch.moves.length)return;
 ch.startSkip=skip;
 const colMine=ch.color||'w';
 const newMv=ch.moves[skip],oldMv=prevCh.moves[skip]||null;
 const moverCol=newMv.color||(skip%2===0?'w':'b');
 const mine=moverCol===colMine;
 const sans=[];{const g=new Chess(ch.startFen);for(let i=0;i<skip;i++){const m=g.move({from:ch.moves[i].from,to:ch.moves[i].to,promotion:ch.moves[i].promotion||undefined});if(!m)break;sans.push(m.san)}}
 let shared='';for(let i=0;i<sans.length;i+=2)shared+=(i/2+1)+'. '+plSan(sans[i])+(sans[i+1]?' '+plSan(sans[i+1]):'')+' ';
 shared=shared.trim();
 const sideName=moverCol==='w'?'białe':'czarne';
 let autoWhy='';
 try{const g=new Chess(ch.startFen);for(let i=0;i<skip;i++)g.move({from:ch.moves[i].from,to:ch.moves[i].to,promotion:ch.moves[i].promotion||undefined});const fb=g.fen();const mm=g.move({from:newMv.from,to:newMv.to,promotion:newMv.promotion||undefined});if(mm)autoWhy=studyMoveExplain(fb,mm)}catch(e){}
 const branch=(window.OPENINGS_BRANCH&&window.OPENINGS_BRANCH[entry.id])||'';
 const comment=newMv.comment||'';
 let h=`<div class="coach-branch"><div class="coach-q">🔀 Ten sam początek — zmiana od ruchu ${esc(plyLabel(skip,newMv.san))}</div>`;
 const same=skip===1?'Pierwszy półruch jest identyczny':`Pierwsze ${skip} półruchów to ta sama sekwencja`;
 h+=`<p>${same} co w ukończonym kursie „${esc(prevName)}”: <b>${esc(shared)}</b>. Dlatego zaczynasz od pozycji, w której linie się rozchodzą.</p>`;
 h+=`<p><b>Co się zmienia:</b> ${mine?'Ty grasz':'przeciwnik ('+sideName+') gra'} <b>${esc(plyLabel(skip,newMv.san))}</b>${oldMv?` zamiast <b>${esc(plyLabel(skip,oldMv.san))}</b>`:''}.${mine?'':' Pamiętaj, że to jego plan — Twoje odpowiedzi będą inne niż w poprzednim kursie.'}</p>`;
 const why=[];
 if(branch)why.push(branch);
 if(comment)why.push('Komentarz autora: '+commentDisplay(comment));
 if(autoWhy)why.push('Skutek ruchu: '+autoWhy+'.');
 if(why.length)h+=`<p><b>Dlaczego ${mine?'tak grasz':'przeciwnik gra w ten sposób'}:</b> ${why.map(esc).join(' ')}</p>`;
 h+='</div>';
 ch.branchNote={skip,html:h,fromName:prevName};
}
/* Wczytanie kursu z wbudowanej bazy OPENINGS_DB jako rozdziału kursu */
function loadOpeningsDbEntry(id,opts){
 const list=Array.isArray(window.OPENINGS_DB)?window.OPENINGS_DB:[];
 const e=list.find(x=>x&&x.id===id);if(!e){msg('Nie znaleziono kursu w bazie otwarć.');return}
 /* Ukończony kurs, z którego wybrano polecany wariant — do wyznaczenia wspólnego początku */
 const prevCh=(opts&&opts.fromFinished&&STUDY.activeChapter)?STUDY.activeChapter:null,prevName=STUDY.name;
 const st=$('#studyStatus'),ch={name:e.name,url:'',startFen:START,moves:[],intro:e.intro||'',question:e.question||'',idea:e.idea||'',_trStarted:false,alts:[],color:e.color||'w'};
 const parsed=parseStudyMovetext(String(e.pgn||''),START,ch);
 ch.moves=parsed.moves;ch.alts=parsed.alts||[];
 if(!ch.moves.length){if(st)st.textContent='Kurs „'+e.name+'” nie zawiera ruchów.';return}
 if(prevCh&&prevCh.moves&&prevCh.moves.length)applyBranchStart(ch,prevCh,prevName,e);
 /* Kolor zależy od kursu — zsynchronizuj selektor, żeby pokazywał stronę, którą faktycznie grasz */
 {const ocSel=$('#openCol');if(ocSel&&ocSel.value!==ch.color){ocSel.value=ch.color;try{localStorage.setItem('tp_set_openCol',JSON.stringify(ch.color))}catch(e){}}}
 /* Wymuś tryb „Kurs / Studium”, aby panel kursu był widoczny */
 if($('#openMode')&&$('#openMode').value!=='study'){$('#openMode').value='study';updateOpenModeUI()}
 STUDY.id='local:'+e.id;STUDY.kind='local';STUDY.name=e.name;STUDY.chapters=[ch];STUDY.activeIndex=0;STUDY.activeChapter=ch;
 if(st)st.textContent='Kurs „'+e.name+'” ('+ch.moves.length+' posunięć) — na planszy pozycja końcowa. Kliknij „Rozpocznij kurs”, aby zacząć.'+(ch.parseWarning?' Uwaga: nie odczytano ruchu „'+ch.parseWarning.token+'” — kurs może być niekompletny.':'');
 renderStudyChapters();
 showStudyPreview(ch);
}
/* Pozycja końcowa kursu (po całej linii głównej) — pokazywana przed „Celem otwarcia” i startem kursu */
function studyFinalFen(ch){
 let g;try{g=new Chess(ch.startFen||START)}catch(e){g=new Chess()}
 for(const m of (ch.moves||[])){try{const mv=g.move({from:m.from,to:m.to,promotion:m.promotion||undefined});if(!mv)break}catch(e){break}}
 return g.fen();
}
function showStudyPreview(ch){
 if(!ch)return;
 if($('#t-train').hidden)tab('train');
 engineStopAll('training');trimCaches();stopRetryAnim(true);cancelOpenings();clearMarks();
 if(S.retry)S.retry.token=(S.retry.token||0)+1;
 busy=false;closePromo();S.barCp=null;
 const col=(ch.color&&['w','b'].includes(ch.color))?ch.color:($('#openCol')&&$('#openCol').value==='b'?'b':'w');
 const finalFen=studyFinalFen(ch);
 const o=S.open={col,src:'study',study:true,studyChapter:ch,studyPly:0,fens:[finalFen],moves:[],opening:null,tried:null,lesson:null,showBook:false,busy:false,token:0,game:new Chess(finalFen),finished:false,baseFen:ch.startFen,cps:[0],barCp:null,pendingReply:null,tl:{my:null,opp:null},altPath:null,hintStep:0,ideaArrows:null,quiz:null,preview:true,finalFen,oppTok:0,oppErr:null,oppErrOpen:false,oppEngineHint:null,oppHintFen:null};
 S.mode='openings';S.sel=null;S.prev=null;applySessionFlip(col);
 $('#tbtn').hidden=true;$('#retryBox').hidden=true;$('#openCtrl').hidden=false;
 const ocb=$('#openContB');if(ocb)ocb.hidden=true;
 const pop=$('#pop');if(pop)pop.hidden=true;
 setOpenCtrlCollapsed(true);
 renderOpenInfo();renderStudyChapters();
 if(isPhoneUI()){MUI.trainView='board';MUI.trainMode='openings';MUI.trainWarn='';const tb=$('#mTrainBody');if(tb)tb.scrollTop=0;}
 const chIdea=ch.idea?commentDisplay(ch.idea):'';
 msg(`<b>Pozycja końcowa kursu „${esc(ch.name)}”</b>${chIdea?`<br><b>Cel otwarcia:</b> ${esc(chIdea)}`:''}<br>Kliknij „Rozpocznij kurs”, aby przejść do pierwszego ruchu.`);
 draw();
 refreshOpeningsEval(o);
}
/* ===== Katalog polecanych kursów (bez konieczności znajomości nazwy) ===== */
const POPULAR_COURSES=['italian-game','sicilian-defense','ruy-lopez','london-system','queens-gambit','french-defense','caro-kann','scotch-game','kings-gambit','vienna-game'];
const BEGINNER_COURSES=['four-knights','scandinavian-defense','colle-system','danish-gambit','english-opening','petroff-defense'];
const COURSE_LEVEL={};['italian-game','london-system','scotch-game','caro-kann','french-defense','four-knights','scandinavian-defense','colle-system','danish-gambit','kings-gambit','vienna-game','queens-gambit','english-opening','petroff-defense','sicilian-defense','ruy-lopez'].forEach(id=>COURSE_LEVEL[id]='podstawowy');
/* Główna linia kursu (pierwsze 8 półruchów) w notacji polskiej */
function courseMainLine(e){
 let raw=String(e.pgn||'').replace(/\{[^}]*\}/g,' ');
 for(let i=0;i<4;i++)raw=raw.replace(/\([^()]*\)/g,' ');
 const arr=raw.split(/\s+/).filter(t=>t&&!/^\d+\.+$/.test(t)&&!/^(\d+\.)+/.test(t)&&!['1-0','0-1','1/2-1/2','*'].includes(t));
 const sans=[];for(const t of arr){if(sans.length>=8)break;if(/^[a-h1-8NBRQKSGWHxO0=-]+[+#]?[!?]*$/.test(t)&&/[a-h][1-8]|^O/.test(t))sans.push(plSan(t))}
 let out='';for(let i=0;i<sans.length;i+=2){out+=(i/2+1)+'. '+sans[i]+(sans[i+1]?' '+sans[i+1]:'')+' '}
 return out.trim();
}
function renderStudyCatalog(q){
 const box=$('#studyCatalog');if(!box)return;
 const all=Array.isArray(window.OPENINGS_DB)?window.OPENINGS_DB:[];
 const low=String(q||'').trim().toLowerCase();
 const wantCol=($('#openCol')&&$('#openCol').value==='b')?'b':'w';
 const hit=e=>!low||String((e.name||'')+' '+(e.keywords||'')+' '+(e.idea||'')).toLowerCase().includes(low);
 const pool=all.filter(e=>(!e.color||e.color===wantCol)&&hit(e));
 const shown=new Set();
 const groups=[];
 const take=(title,pred,order)=>{let items=pool.filter(e=>!shown.has(e.id)&&pred(e));if(order)items=items.slice().sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));items.forEach(e=>shown.add(e.id));if(items.length)groups.push({title,items})};
 take('⭐ Najpopularniejsze',e=>POPULAR_COURSES.includes(e.id)&&!low,POPULAR_COURSES);
 take('🌱 Łatwe na start',e=>BEGINNER_COURSES.includes(e.id));
 take('♔ Otwarcia białymi',e=>e.color==='w'&&e.group!=='gambit');
 take('♚ Obrony czarnymi',e=>e.color==='b'&&e.group!=='gambit');
 take('♟ Gambity',e=>e.group==='gambit');
 if(!groups.length){box.innerHTML='<p class="mu small" style="margin:4px 0">Brak kursów dla podanego koloru i hasła — zmień kolor lub wpisz inną nazwę, np. „włoska”, „sycylijska”, „gambit”.</p>';return}
 let h='';
 for(const g of groups){
  h+=`<div class="cat-group"><div class="cat-title">${g.title}</div>`;
  for(const e of g.items){
   const line=courseMainLine(e);
   h+=`<button type="button" class="cat-item" data-course="${esc(e.id)}"><span class="cat-name">${esc(e.name)}</span><span class="cat-tag">${esc(COURSE_LEVEL[e.id]||'średni')}</span>${line?`<span class="cat-line">${esc(line)}</span>`:''}</button>`;
  }
  h+='</div>';
 }
 box.innerHTML=h;
}
if($('#studyCatalog'))$('#studyCatalog').addEventListener('click',ev=>{
 const b=ev.target.closest('[data-course]');if(!b)return;
 loadOpeningsDbEntry(b.dataset.course);
});
renderStudyCatalog('');
/* Wyszukiwanie kursów: wbudowana baza OPENINGS_DB (działa offline). Lichess nie udostępnia publicznego API wyszukiwania
   studiów, więc kursy z Lichess wczytuje się po linku lub ID studium. */
async function searchLichessStudies(q){
 const st=$('#studyStatus'),box=$('#studyResults');
 q=String(q||'').trim();if(!q){if(box)box.innerHTML='';renderStudyCatalog('');if(st)st.textContent='Wpisz nazwę otwarcia, np. Scotch, Sycylijska, Włoska, Gambit Evansa.';return}
 if(box)box.innerHTML='';
 renderStudyCatalog(q);
 const localN=searchLocalOpenings(q).length;
 if(st)st.textContent=localN
  ?`Znaleziono ${localN} wbudowanych kursów — kliknij kurs na liście polecanych, aby go wczytać. Kurs z Lichess wczytasz linkiem lub ID poniżej.`
  :'Brak wbudowanych kursów dla tego hasła. Wklej link lub ID studium Lichess poniżej (wymaga internetu).';
}
function renderStudyChapters(){
 for(const sel of ['#studyChapters','#pgnChapters']){
  const box=$(sel);if(!box)continue;box.innerHTML='';
  STUDY.chapters.forEach((ch,idx)=>{
   const b=document.createElement('button');b.type='button';
   b.className='study-item'+(STUDY.activeIndex===idx?' on':'');
   b.innerHTML=`${esc(ch.name)}<small>${ch.moves.length} posunięć${ch.intro?' · wstęp autora':''}</small>`;
   b.onclick=()=>startStudyChapter(idx);
   box.append(b);
  });
 }
}
async function loadLichessStudy(input){
 const id=extractStudyId(input),st=$('#studyStatus');
 if(!id){if(st)st.textContent='Nieprawidłowy link lub ID studium Lichess.';return}
 if(st)st.textContent='Pobieram studium z Lichess…';
 try{
  const r=await fetch(`https://lichess.org/api/study/${encodeURIComponent(id)}.pgn?comments=true&variations=true&clocks=false`);
  if(!r.ok)throw new Error('HTTP '+r.status);
  const pgn=await r.text();
  const parsed=parseStudyPgn(pgn,id);
  STUDY.id=id;STUDY.kind='lichess';STUDY.name=parsed.name||('Studium '+id);STUDY.chapters=parsed.chapters;STUDY.activeIndex=-1;STUDY.activeChapter=null;
  const su=$('#studyUrl');if(su&&!su.value.trim())su.value='https://lichess.org/study/'+id;
  renderStudyChapters();
  if(!STUDY.chapters.length){if(st)st.textContent='Nie znaleziono rozdziałów z ruchami w tym studium.';return}
  const firstWarn=(STUDY.chapters.find(c=>c.parseWarning)||{}).parseWarning;
  if(st)st.textContent=`Wczytano „${STUDY.name}” — rozdziałów: ${STUDY.chapters.length}. Wybierz rozdział z listy.`+(firstWarn?` Uwaga: nie odczytano ruchu „${firstWarn.token}” — część linii może być niekompletna.`:'');
  startStudyChapter(0);
 }catch(e){
  if(st)st.textContent='Nie udało się wczytać studium: '+(e&&e.message||'błąd')+'. Sprawdź link/ID i połączenie.';
 }
}
/* Wczytanie własnego PGN jako interaktywnego kursu: warianty (...) jako linie poboczne,
   komentarze {...} autora, notacja polska (S/G/W/H/K) i angielska (N/B/R/Q/K) */
function loadOwnPgnCourse(){
 const st=$('#openPgnStatus');
 const ta=$('#openPgnText'),txt=ta?String(ta.value||'').trim():'';
 if(!txt){if(st)st.textContent='Wklej tekst PGN (nagłówki opcjonalne, ruchy, komentarze {...}, warianty (...)).';return}
 const parsed=parseStudyPgn(txt,'Własny PGN');
 if(!parsed||!parsed.chapters.length){if(st)st.textContent='Nie znaleziono poprawnych ruchów w PGN — sprawdź notację (S/G/W/H/K lub N/B/R/Q/K) i nawiasy.';return}
 const nm=(($('#openPgnName')&&$('#openPgnName').value)||'').trim();
 const col=($('#openCol')&&$('#openCol').value==='b')?'b':'w';
 parsed.chapters.forEach(ch=>{ch.color=col;if(nm&&(!ch.name||/^Rozdział \d+$/.test(ch.name)))ch.name=nm;});
 STUDY.id='pgn:user';STUDY.kind='pgn';STUDY.name=nm||parsed.name||'Własny PGN';
 STUDY.chapters=parsed.chapters;STUDY.activeIndex=0;STUDY.activeChapter=parsed.chapters[0];
 const firstWarn=(parsed.chapters.find(c=>c.parseWarning)||{}).parseWarning;
 if(st)st.textContent=`Wczytano własny PGN jako kurs „${STUDY.name}” (${parsed.chapters.length} ${parsed.chapters.length===1?'rozdział':'rozdziałów'}).`+(firstWarn?` Uwaga: nie odczytano ruchu „${firstWarn.token}” — część linii może być niekompletna.`:'');
 renderStudyChapters();
 startStudyChapter(0);
}
/* Tryb kursu: normal / learn (Tryb Nauki) / quiz (Test Wiedzy) */
function studyMode(){const el=$('#studyMode');if(!el)return 'learn';return el.value==='learn'?'learn':el.value==='quiz'?'quiz':'normal'}
function quizModeOn(){return !!(S.open&&S.open.study&&S.open.quiz&&studyMode()==='quiz')}
/* Oczekiwany ruch kursu: linia główna albo aktywny wariant boczny z nawiasów (...) */
function expectedStudyMove(o){
 if(!o||!o.studyChapter)return null;
 if(o.altPath&&o.altPath.moves)return o.altPath.moves[o.altPath.idx]||null;
 return o.studyChapter.moves[o.studyPly]||null;
}
function advanceStudyPly(o){if(o.altPath){o.altPath.idx=(o.altPath.idx||0)+1}else o.studyPly++}
/* Ocena pozycji dla termometru w kursach otwarć (aktualizowana po każdym ruchu, bez blokowania UI) */
function setOpenEvalCp(o,cp){
 if(!o.cps)o.cps=[cp];else if(o.cps.length)o.cps[o.cps.length-1]=cp;else o.cps.push(cp);
 draw();
}
function refreshOpeningsEval(o){
 if(!o||!o.study||S.open!==o||S.mode!=='openings')return;
 const tok=(o.evalTok=(o.evalTok||0)+1);
 const fen=curOpenFen();
 try{
  const g=new Chess(fen);
  if(g.game_over()){setOpenEvalCp(o,g.in_checkmate()?(g.turn()==='w'?-10000:10000):0);return}
 }catch(e){}
 run(fen,{depth:10,opts:OFF,timeoutMs:5000}).then(r=>{
  if(tok!==o.evalTok||S.open!==o||S.mode!=='openings')return;
  const cp=r&&r.lines&&r.lines[0]?r.lines[0].cp:null;
  if(cp!=null)setOpenEvalCp(o,cp);
 }).catch(()=>{});
}
/* Wspólne zastosowanie poprawnego ruchu gracza w kursie */
function applyStudyMove(o,tmp,mv,exp,fenBefore){
 o.game=tmp;o.tried=null;o.lesson=null;o.pendingReply=null;o.busy=false;S.prev=null;S.sel=null;clearMarks();
 invalidateOppErr(o);
 o.fens.push(tmp.fen());
 o.moves.push({san:mv.san,from:mv.from,to:mv.to,color:mv.color,byUser:true,book:true,study:true,comment:(exp&&exp.comment)||'',cal:(exp&&exp.cal)||null,csl:(exp&&exp.csl)||null});
 advanceStudyPly(o);
 o.cps.push(o.cps.length?o.cps[o.cps.length-1]:0);
 o.hintStep=0;o.ideaArrows=null;
 const tl=o.tl||(o.tl=tlFresh());
 tl.opp=null;
 tl.my=tlMyEntry(fenBefore,mv,null,null,'book',{fenAfter:tmp.fen(),comment:(exp&&exp.comment)||''});
 touchTl(o);
 playMoveSound(mv,tmp);
 refreshOpeningsEval(o);
 return tmp.game_over();
}
/* Po poprawnym ruchu: odpowiedź przeciwnika z kursu albo zakończenie */
function afterStudyUserMove(o,token){
 if(o.game.game_over()){
  if(o.quiz&&studyMode()==='quiz'&&!o.quiz.done){o.busy=false;studyFinish(o);return}
  o.finished=true;o.busy=true;msg('<b>Koniec partii w wariancie kursu.</b>');draw();return;
 }
 const nxt=expectedStudyMove(o);
 if(!nxt){studyFinish(o);return}
 if(nxt.color!==o.col){
  o.busy=true;o.oppStart=Date.now();draw();
  setTimeout(()=>{if(token!==o.token||S.open!==o||S.mode!=='openings')return;o.busy=false;studyAutoOpponent(o,token)},0);
 }
}
/* Test Wiedzy: ruch gracza w fazie powtórek błędnych pozycji */
function studyQuizMove(o,m){
 const q=o.quiz.active;if(!q)return;
 const tmp=new Chess(q.fen);let mv=null;try{mv=tmp.move(m)}catch(e){}
 if(!mv)return;
 const u=mv.from+mv.to+(mv.promotion||'');
 if(u!==q.expUci&&mv.san!==q.expSan){
  o.quiz.mistakes++;
  SFX.play('illegal');
  msg(`Test Wiedzy: niepoprawny ruch — spróbuj ponownie. (Błędy: ${o.quiz.mistakes})`);
  draw();return;
 }
 o.game=tmp;o.tried=null;o.lesson=null;o.pendingReply=null;o.busy=false;S.prev=null;S.sel=null;clearMarks();
 invalidateOppErr(o);
 o.fens.push(tmp.fen());
 o.moves.push({san:mv.san,from:mv.from,to:mv.to,color:mv.color,byUser:true,book:true,study:true});
 o.cps.push(o.cps.length?o.cps[o.cps.length-1]:0);
 const tl=o.tl||(o.tl=tlFresh());
 tl.opp=null;tl.my=tlMyEntry(q.fen,mv,null,null,'book',{fenAfter:tmp.fen()});
 touchTl(o);
 playMoveSound(mv,tmp);refreshOpeningsEval(o);
 o.quiz.queue.shift();o.quiz.active=null;
 if(o.quiz.queue.length){msg(`<b class="W">Dobrze!</b> Pozostało ${o.quiz.queue.length} pozycji do zaliczenia.`);draw();quizNext(o);return}
 o.quiz.done=true;o.finished=true;
 const qmist=o.quiz.mistakes;
 msg(qmist?`<b class="W">Test Wiedzy ukończony!</b> Wszystkie błędne pozycje powtórzone poprawnie (błędy w pierwszym przejściu: ${qmist}).`:`<b class="W">Test Wiedzy zaliczony bezbłędnie!</b> Wszystkie pozycje od razu poprawne.`);
 draw();
}
/* Kolejna pozycja z kolejki powtórek Testu Wiedzy */
function quizNext(o){
 if(!o||!o.quiz||!o.quiz.queue.length)return;
 const q=o.quiz.queue[0];o.quiz.active=q;
 o.game=new Chess(q.fen);o.fens=[q.fen];o.moves=[];o.tried=null;o.lesson=null;o.pendingReply=null;o.busy=false;S.sel=null;S.prev=null;clearMarks();invalidateOppErr(o);o.tl={my:null,opp:null};touchTl(o);o.hintStep=0;o.ideaArrows=null;o.altPath=null;
 msg(`Test Wiedzy — powtórka: ${o.quiz.queue.length} ${o.quiz.queue.length===1?'pozycja':'pozycji'} do zaliczenia (błędy: ${o.quiz.mistakes}). Zagraj poprawny ruch.`);
 draw();
 refreshOpeningsEval(o);
}
function studyFinish(o){
 if(!o)return;
 /* altPath celowo NIE jest zerowany — cofnięcie (◀) po zakończeniu wariantu bocznego musi poprawnie mapować indeks */
 o.finished=true;o.busy=false;o.tried=null;o.pendingReply=null;o.hintStep=0;o.ideaArrows=null;invalidateOppErr(o);
 const ch=o.studyChapter;
 if(o.quiz&&studyMode()==='quiz'&&!o.quiz.done){
  if(o.quiz.queue.length){o.finished=false;quizNext(o);return}
  o.quiz.done=true;
  if(o.quiz.mistakes)msg(`<b class="W">Test Wiedzy ukończony!</b> Rozdział „${esc(ch?ch.name:'')}” ukończony (błędy: ${o.quiz.mistakes}).`);
  else msg(`<b class="W">Test Wiedzy zaliczony bezbłędnie!</b> Rozdział „${esc(ch?ch.name:'')}” ukończony bez żadnego błędu.`);
  draw();return;
 }
 msg(`<b class="W">Koniec rozdziału kursu!</b> Ukończono wariant „${esc(ch?ch.name:'')}”. Możesz wybrać kolejny rozdział po lewej stronie lub cofnąć ruch (◀).`);
 draw();
}
async function studyAutoOpponent(o,token){
 if(!o||!o.study||S.open!==o||S.mode!=='openings')return;
 if(token!=null&&token!==o.token)return;
 const ch=o.studyChapter;if(!ch)return;
 const exp=expectedStudyMove(o);
 if(!exp){if(o.moves.length)studyFinish(o);return}
 if(exp.color===o.col)return;
 if(replyMode()==='manual'&&!o.manualGo){
  o.pendingReply={kind:'study'};o.busy=false;
  msg(`<b>Kliknij planszę</b> (lub „Wykonaj ruch przeciwnika ▶”), aby zobaczyć ruch przeciwnika z kursu.`);
  draw();return;
 }
 o.manualGo=false;
 if(token!=null&&token!==o.token)return;
 if(S.open!==o||S.mode!=='openings')return;
 const fenBefore=o.fens[o.fens.length-1];
 let mv=null;try{mv=o.game.move({from:exp.from,to:exp.to,promotion:exp.promotion||undefined})}catch(e){}
 if(!mv){o.busy=false;msg('Nie udało się odtworzyć ruchu z kursu.');draw();return}
 o.fens.push(o.game.fen());
 o.moves.push({san:mv.san,from:mv.from,to:mv.to,color:mv.color,byUser:false,book:true,study:true,comment:exp.comment||'',cal:exp.cal||null,csl:exp.csl||null});
 o.cps.push(o.cps.length?o.cps[o.cps.length-1]:0);
 advanceStudyPly(o);
 invalidateOppErr(o);
 o.hintStep=0;o.ideaArrows=null;
 const tl=o.tl||(o.tl=tlFresh());
 tl.opp=tlOppEntry(fenBefore,mv,(STUDY.kind==='pgn'?'Kurs PGN':'Kurs Lichess'),null,o.cps[o.cps.length-1]||null,{fenAfter:o.game.fen(),comment:exp.comment||''});
 touchTl(o);
 playMoveSound(mv,o.game);
 refreshOpeningsEval(o);
 if(o.game.game_over()){
  if(o.quiz&&studyMode()==='quiz'&&!o.quiz.done){o.busy=false;studyFinish(o);return}
  o.finished=true;o.busy=false;msg(`<b>Koniec partii w wariancie kursu.</b>`);draw();return;
 }
 const nxt=expectedStudyMove(o);
 if(!nxt){o.busy=false;studyFinish(o);return}
 if(nxt.color!==o.col){
  const t=++o.token;o.busy=true;o.oppStart=Date.now();draw();
  setTimeout(()=>{if(t!==o.token||S.open!==o||S.mode!=='openings')return;o.busy=false;studyAutoOpponent(o,t)},0);
  return;
 }
 o.busy=false;
 msg(openTurnMsg());draw();
}
function startStudyChapter(idx){
 const ch=STUDY.chapters[idx];if(!ch)return;
 STUDY.activeIndex=idx;STUDY.activeChapter=ch;
 if($('#t-train').hidden)tab('train');
 engineStopAll('training');trimCaches();stopRetryAnim(true);cancelOpenings();clearMarks();
 if(S.retry)S.retry.token=(S.retry.token||0)+1;
 busy=false;closePromo();S.barCp=null;
 const col=(ch.color&&['w','b'].includes(ch.color))?ch.color:($('#openCol').value==='b'?'b':'w');
 const mode=studyMode();
 const o=S.open={col,src:'study',study:true,studyChapter:ch,studyPly:0,fens:[ch.startFen],moves:[],opening:null,tried:null,lesson:null,showBook:false,busy:false,token:0,game:new Chess(ch.startFen),finished:false,baseFen:ch.startFen,cps:[0],barCp:null,pendingReply:null,tl:{my:null,opp:null},altPath:null,hintStep:0,ideaArrows:null,quiz:mode==='quiz'?{mistakes:0,queue:[],active:null,done:false}:null,oppTok:0,oppErr:null,oppErrOpen:false,oppEngineHint:null,oppHintFen:null};
 /* Wspólny początek z ukończonym kursem: rozgrywamy go z góry i zaczynamy od pierwszego zmienionego ruchu */
 const skip=Math.max(0,Math.min(ch.startSkip||0,ch.moves.length-1));
 for(let i=0;i<skip;i++){
  const em=ch.moves[i];let mv=null;try{mv=o.game.move({from:em.from,to:em.to,promotion:em.promotion||undefined})}catch(e){}
  if(!mv)break;
  o.fens.push(o.game.fen());
  o.moves.push({san:mv.san,from:mv.from,to:mv.to,color:mv.color,byUser:false,book:true,study:true,skipped:true,comment:em.comment||''});
  o.cps.push(0);o.studyPly++;
 }
 S.mode='openings';S.sel=null;S.prev=null;applySessionFlip(col);$('#tbtn').hidden=true;$('#retryBox').hidden=true;$('#openCtrl').hidden=false;
 const ocb=$('#openContB');if(ocb)ocb.hidden=true;
 const pop=$('#pop');if(pop)pop.hidden=true;
 setOpenCtrlCollapsed(true);
 renderOpenInfo();renderStudyChapters();
 translateChapterComments(ch);
 const brNote=ch.branchNote&&skip>0?`<br><b>Wspólny początek z kursem „${esc(ch.branchNote.fromName)}” pominięty</b> — start od ruchu ${esc(plyLabel(skip,ch.moves[skip].san))}.`:'';
 const wnote=ch.parseWarning?`<br><span class="L"><b>Uwaga:</b> nie udało się odczytać ruchu „${esc(ch.parseWarning.token)}” (półruch ${ch.parseWarning.ply}) — dalsza część linii lub wariantu może być niekompletna.</span>`:'';
 if(isPhoneUI()){MUI.trainView='board';MUI.trainMode='openings';const tb=$('#mTrainBody');if(tb)tb.scrollTop=0;MUI.trainWarn=wnote?htmlToPlain(wnote):''}
 msg(`Kurs: <b>${esc(STUDY.name)}</b> — rozdział <b>${esc(ch.name)}</b>.${brNote}${wnote}${mode==='learn'?' <span class="mu">Tryb Nauki — trener podświetla figurę, rysuje strzałkę i tłumaczy każdy ruch.</span>':mode==='quiz'?' <span class="mu">Test Wiedzy — bez podpowiedzi.</span>':''}<br>${openTurnMsg()}`);
 draw();
 refreshOpeningsEval(o);
 o.oppStart=Date.now();
 studyAutoOpponent(o,o.token);
}
function studyUndo(o){
 engineStopAll('training');o.token=(o.token||0)+1;o.busy=false;o.lesson=null;o.pendingReply=null;S.sel=null;S.prev=null;clearMarks();invalidateOppErr(o);o.hintStep=0;o.ideaArrows=null;
 if(o.quiz&&o.quiz.active){o.game=new Chess(o.quiz.active.fen);o.fens=[o.quiz.active.fen];o.moves=[];o.tried=null;o.tl={my:null,opp:null};touchTl(o);o.altPath=null;msg(openTurnMsg());draw();refreshOpeningsEval(o);return}
 let k=-1;for(let j=o.moves.length-1;j>=0;j--){if(o.moves[j].byUser){k=j;break}}
 if(k<0){msg(openTurnMsg());draw();return}
 o.moves=o.moves.slice(0,k);o.fens=o.fens.slice(0,k+1);o.cps=(o.cps||[]).slice(0,k+1);o.game=new Chess(o.fens[o.fens.length-1]);o.finished=false;o.tried=null;o.tl={my:null,opp:null};touchTl(o);
 /* Mapowanie cofnięcia przy wariantach bocznych (...): indeks ruchu z historii (k) na linię główną lub wariant */
 if(o.altPath){
  if(k<o.altPath.branchAt){o.studyPly=k;o.altPath=null}              /* cofnięcie poniżej punktu rozgałęzienia */
  else if(k>o.altPath.branchAt){o.altPath.idx=k-o.altPath.branchAt}   /* nadal wewnątrz wariantu bocznego */
  else{o.studyPly=o.altPath.branchAt;o.altPath=null}                  /* powrót z wariantu do linii głównej */
 }else{
  o.studyPly=k;
 }
 msg(openTurnMsg('Cofnięto ruch. '));draw();refreshOpeningsEval(o);
}
function studyUserMove(o,m){
 const ch=o.studyChapter;if(!ch)return;
 /* Test Wiedzy — faza powtórek błędnych pozycji */
 if(o.quiz&&o.quiz.active)return studyQuizMove(o,m);
 const fenBefore=o.game.fen(),side=o.game.turn();
 const tmp=new Chess(fenBefore);let mv=null;try{mv=tmp.move(m)}catch(e){}
 if(!mv)return;
 const exp=expectedStudyMove(o);
 if(!exp){studyFinish(o);return}
 const u=mv.from+mv.to+(mv.promotion||''),expU=exp.from+exp.to+(exp.promotion||'');
 if(u!==expU&&mv.san!==exp.san){
  /* Wariant boczny z nawiasów (...) — akceptowany jako linia poboczna kursu (tylko z linii głównej) */
  const curIdx=o.altPath?null:o.studyPly;
  const alt=(curIdx!=null)?(ch.alts||[]).find(a=>a.at===curIdx&&a.moves&&a.moves.length&&(a.moves[0].from+a.moves[0].to+(a.moves[0].promotion||'')===u||a.moves[0].san===mv.san)):null;
  if(alt){
   o.altPath={branchAt:curIdx,moves:alt.moves,idx:0};
   const token=++o.token;
   applyStudyMove(o,tmp,mv,alt.moves[0],fenBefore);
   msg(`<b>Wariant boczny kursu:</b> ${plSan(mv.san)} — podążasz linią poboczną.${alt.moves[0].comment?' Komentarz autora pojawił się w panelu po prawej.':''}`);
   draw();
   afterStudyUserMove(o,token);
   return;
  }
  if(o.quiz&&studyMode()==='quiz'){
   o.quiz.mistakes++;
   if(!o.quiz.queue.some(x=>x.fen===fenBefore))o.quiz.queue.push({fen:fenBefore,expUci:expU,expSan:exp.san});
   SFX.play('illegal');
   msg(`Test Wiedzy: <b class="L">${plSan(mv.san)}</b> to nie ruch z kursu. Spróbuj ponownie. (Błędy: ${o.quiz.mistakes})`);
  }else{
   /* Pouczenie bez panelu — tylko delikatna zielona linia lepszego ruchu (opcja #openShowBetter) */
   o.lesson={san:mv.san,side,cpBefore:null,cpAfter:null,loss:0,whyMove:'',pvText:'',fenAfter:tmp.fen(),refuteSan:'',whyReply:'',bestSan:exp.san,bookBest:null,refute:null,continued:false,study:true,expUci:expU};
   SFX.play('illegal');
   const learnExp=(studyMode()==='learn'&&!o.quiz)?('<br><span class="mu">Trener podpowiada:</span> '+studyExpectedExplain(o,exp)):'';
   msg(`<b class="L">${plSan(mv.san)}</b> nie jest ruchem z kursu. Spróbuj ponownie${studyMode()==='learn'?'':' — użyj 💡 Podpowiedzi'} lub cofnij ruch (◀).`+learnExp);
  }
  fromDrag=false;suppressFlip=false;suppressFlipKey='';
  draw();return;
 }
 const token=++o.token;
 applyStudyMove(o,tmp,mv,exp,fenBefore);
 msg(`<b class="W">✓ ${plSan(mv.san)}</b> — ruch z kursu.${exp.comment?' Komentarz autora pojawił się w panelu po prawej.':''}`);
 draw();
 afterStudyUserMove(o,token);
}
/* Zielone strzałki idei (Tryb Nauki): ruch oczekiwany + strzałki [%cal] autora */
function buildIdeaArrows(o){
 const exp=expectedStudyMove(o);if(!exp)return null;
 const arr=[];
 arr.push([exp.from,exp.to,'#7fb069',null,'openings',0.75,'study']);
 if(exp.cal&&exp.cal.length)exp.cal.forEach(a=>arr.push([a[0],a[1],'#7fb069',null,'openings',0.6,'study']));
 return arr;
}
/* Panel trenera (kursy: Standardowy / Tryb Nauki / Test Wiedzy).
   - Standardowy: wskazówka stopniowa (1/3 figura, 2/3 pole, 3/3 ruch + zielone strzałki).
   - Tryb Nauki: trener sam tłumaczy ruch — podświetla figurę, rysuje strzałkę i wyjaśnia dlaczego (bez pytania o ruch).
   - Test Wiedzy: bez podpowiedzi i strzałek. */
const HINT_LABELS=['💡 Podpowiedź (1/3)','💡 Kolejna podpowiedź (2/3)','💡 Pokaż ruch (3/3)','Ukryj podpowiedź'];
function studyHintText(o,exp,step){
 if(step<1||!exp)return '';
 const g=o.game,pc=g.get(exp.from),castle=/^O-O/.test(exp.san||'');
 if(step===1)return castle?'Ten ruch to <b>roszada</b>.':`Ruszasz figurą: <b>${NM[pc&&pc.type||'p']}</b>.`;
 if(step===2)return castle?'Król stoi na polu <b>'+esc(exp.from)+'</b> (podświetlone).':`Ta figura stoi na polu <b>${esc(exp.from)}</b> (podświetlone). Gdzie ją przestawić?`;
 return `Zagraj <b>${esc(plSan(exp.san||san(g.fen(),exp.from+exp.to+(exp.promotion||''))))}</b> (zielona strzałka).`;
}
/* Automatyczne wyjaśnienie ruchu (gdy autor kursu nie dodał komentarza) */
function studyMoveExplain(fen,mv){
 let txt='';try{const ii=info(fen,mv);if(ii.t&&ii.t.length)txt=ii.t.join('; ')}catch(e){}
 return txt;
}
/* Wyjaśnienie oczekiwanego ruchu kursu: figura + pole + dlaczego (komentarz autora albo opis ruchu) */
function studyExpectedExplain(o,exp){
 if(!exp||!o.game)return '';
 const fen=o.game.fen(),pc=o.game.get(exp.from);
 let sanTxt=exp.san||'',mvObj=null;
 try{const t=new Chess(fen);const mm=t.move({from:exp.from,to:exp.to,promotion:exp.promotion||undefined});if(mm){mvObj=mm;sanTxt=mm.san}}catch(e){}
 const castle=/^O-O/.test(sanTxt);
 let why=exp.comment?commentDisplay(exp.comment):(mvObj?studyMoveExplain(fen,mvObj):'');
 if(!exp.comment&&why)why=why.split('; ').filter(x=>!/^⚠/.test(x)).join('; ');
 if(!why&&exp.idea)why=exp.idea;
 const full=sanTxt?plSan(sanTxt):'';
 let h=`<div class="coach-explain"><span class="coach-mv">${esc(full)}</span> — ${castle?'roszada':(NM[(pc&&pc.type)||'p']+' z '+esc(exp.from)+' na '+esc(exp.to))}.`;
 if(why)h+=`<br>${esc(capFirst(why))}`;
 if(exp.idea&&exp.comment)h+=`<br><span class="mu small">${esc(exp.idea)}</span>`;
 h+='</div>';
 return h;
}
/* =====================================================================
   PR-11: Możliwe błędy przeciwnika w ćwiczeniach otwarć
   - książka: słaba popularna odpowiedź z Top 3 Lichess + ocena silnika
     (strata ≥5% wg mw/classifyLoss) → fakt z PR-10 explainMove + PV,
   - kursy/studia: komentarz autora do ruchu przeciwnika (capFirst),
     a bez komentarza krótka wskazówka silnika z limitem czasu,
   - cache per FEN, token unieważnienia (o.oppTok), Test Wiedzy bez podpowiedzi.
   ===================================================================== */
const OPP_ERR_CACHE={},OPP_ERR_PEND={},STUDY_HINT_CACHE={};
function invalidateOppErr(o,clear=true){
 if(!o)return 0;
 o.oppTok=(o.oppTok||0)+1;
 o.oppHintFen=null;o.oppEngineHint=null;
 if(clear){o.oppErr=null;o.oppErrOpen=false;}
 return o.oppTok;
}
function afterOpponentReply(o,san){
 if(!o)return;
 const keep=!!(!o.study&&o.oppErr&&o.oppErr.kind==='book'&&o.oppErr.xSan===san);
 o.oppTok=(o.oppTok||0)+1;
 o.oppHintFen=null;o.oppEngineHint=null;
 if(keep){o.oppErr.played=true}
 else{o.oppErr=null;o.oppErrOpen=false}
}
/* Wyjaśnienie słabego ruchu przeciwnika liczonym przez ten sam moduł PR-10 (EXC per FEN|ruch). */
function xSyntheticExplain(fb,fa,mv,cCode,loss,anaBefore,anaAfter,bestUci,uci){
 const save={moves:S.moves,cls:S.cls,fens:S.fens,ana:S.ana};
 try{
  S.moves=[mv];
  S.cls=[{c:cCode,loss,best:bestUci,u:uci,missed:false,stillClear:false,brilliant:false,only:false,book:false,gap:0,pinBreak:null}];
  S.fens=[fb,fa];S.ana=[anaBefore,anaAfter];
  return explainMove(0,{lazy:false});
 }catch(e){return null}
 finally{S.moves=save.moves;S.cls=save.cls;S.fens=save.fens;S.ana=save.ana}
}
async function buildBookOppErrData(fen,oppColor,cpBefore,pvBefore,repList){
 const cands=(repList||[]).slice(0,3).filter(l=>l&&l.from&&l.to&&l.share>0);
 const found=[];
 for(const cand of cands){
  const uci=cand.from+cand.to+(cand.promotion||'');
  if(pvBefore&&pvBefore[0]===uci)continue;
  const g=new Chess(fen);let mv=null;
  try{mv=g.move({from:cand.from,to:cand.to,promotion:cand.promotion||undefined})}catch(e){}
  if(!mv)continue;
  const f2=g.fen();
  let cp2=null,pv2=[];
  if(g.game_over()){
   cp2=g.in_checkmate()?(g.turn()==='w'?-10000:10000):0;
  }else{
   const r=await run(f2,{movetime:300,opts:OFF,timeoutMs:4000});
   const line=r&&r.lines&&r.lines[0];
   if(!line)continue;
   cp2=line.cp;pv2=line.pv||[];
  }
  if(cp2==null||!pv2.length)continue;
  const loss=Math.max(0,mw(cpBefore,oppColor)-mw(cp2,oppColor));
  if(loss<5)continue;
  const cls=classifyLoss(loss);
  if(cls!=='inaccuracy'&&cls!=='mistake'&&cls!=='blunder')continue;
  let yMv=null;try{yMv=new Chess(f2).move(uci2m(pv2[0]))}catch(e){}
  if(!yMv)continue;
  const bestUci=(pvBefore&&pvBefore[0])||'';
  const ex=xSyntheticExplain(fen,f2,mv,cls,loss,{cp:cpBefore,lines:[{cp:cpBefore,pv:pvBefore||[]}]},{cp:cp2,lines:[{cp:cp2,pv:pv2}]},bestUci,uci);
  let yi=null;try{yi=infoFromUci(f2,pv2[0])}catch(e){}
  const reason=capFirst((yi&&yi.t&&yi.t[0])||(ex&&ex.short)||'silnik ocenia ten ruch przeciwnika jako wyraźnie słabszy');
  const pvs=pvSan(f2,pv2,6);
  const pvText=pvs.length?lineText(pvs,f2,6):'';
  let replyTxt='';
  try{
   const gy=new Chess(f2);gy.move(uci2m(pv2[0]));
   if(pv2.length>1){
    const rep=replyInfo({afterFen:gy.fen(),afterAna:{lines:[{pv:pv2.slice(1)}]}});
    if(rep&&rep.san){
     const fp=fen.split(' '),fm=+(fp[5]||1),plyX=(fm-1)*2+(fp[1]==='b'?1:0);
     replyTxt=xReplySentence(rep,plyX+2);
    }
   }
  }catch(e){}
  found.push({kind:'book',fen,xSan:plSan(mv.san),xUci:uci,xFrom:mv.from,xTo:mv.to,xProm:mv.promotion||'',
   ySan:plSan(yMv.san),yFrom:yMv.from,yTo:yMv.to,yProm:yMv.promotion||'',fenAfterWeak:f2,
   pvText,reason,replyTxt,loss,cls,exShort:(ex&&ex.short)||'',share:cand.share,cpBefore,cpAfter:cp2});
 }
 if(!found.length)return null;
 found.sort((a,b)=>(b.share-a.share)||(b.loss-a.loss));
 return found[0];
}
function computeBookOppError(o,oppTok,token,fen,userSide,cpBefore,pvBefore,repList){
 return;
 const chk=()=>oppTok===(o.oppTok||0)&&token===o.token&&S.open===o&&S.mode==='openings';
 const apply=(res,redraw)=>{
  if(!chk())return;
  o.oppErr=res?Object.assign({},res,{kind:'book'}):null;
  o.oppErrOpen=false;
  if(redraw)draw();
 };
 if(Object.prototype.hasOwnProperty.call(OPP_ERR_CACHE,fen)){apply(OPP_ERR_CACHE[fen],false);return;}
 let p=OPP_ERR_PEND[fen];
 if(!p){
  p=buildBookOppErrData(fen,userSide==='w'?'b':'w',cpBefore,pvBefore,repList);
  OPP_ERR_PEND[fen]=p;
  p.then(res=>{cacheSet(OPP_ERR_CACHE,fen,res,300)}).catch(()=>{}).finally(()=>{if(OPP_ERR_PEND[fen]===p)delete OPP_ERR_PEND[fen]});
 }
 p.then(res=>apply(res,true)).catch(()=>{});
}
/* Krótka podpowiedź silnika w kursie, gdy autor nie skomentował ruchu przeciwnika (limit czasu). */
function ensureStudyOppHint(o){
 return;
 if(quizModeOn()||studyMode()==='quiz'||o.preview||o.finished||o.busy||o.pendingReply||o.lesson)return;
 const lm=o.moves&&o.moves.length?o.moves[o.moves.length-1]:null;
 if(!lm||lm.byUser||lm.skipped||lm.comment)return;
 const fen=curOpenFen();if(!fen)return;
 const tok=o.oppTok||0;
 if(o.oppHintFen===fen&&o.oppHintTok===tok)return;
 o.oppHintFen=fen;o.oppHintTok=tok;o.oppEngineHint=null;
 run(fen,{movetime:350,opts:OFF,timeoutMs:2200,lowPriority:true}).then(r=>{
  const line=r&&r.lines&&r.lines[0];let hit=null;
  if(line&&line.pv&&line.pv.length){
   const pvs=pvSan(fen,line.pv,5);let bm=null;
   try{bm=new Chess(fen).move(uci2m(line.pv[0]))}catch(e){}
   if(pvs.length&&bm){
    let it=null;try{it=infoFromUci(fen,line.pv[0])}catch(e){}
    hit={fen,san:plSan(pvs[0]),from:bm.from,to:bm.to,pvText:lineText(pvs,fen,5),
     cp:line.cp!=null?line.cp:null,short:capFirst((it&&it.t&&it.t[0])||'silnik wskazuje najlepszy ruch w tej pozycji')};
   }
  }
  if(hit)cacheSet(STUDY_HINT_CACHE,fen,hit,300);
  if(tok!==(o.oppTok||0)||S.open!==o||S.mode!=='openings')return;
  if(quizModeOn()||studyMode()==='quiz'||o.preview||o.finished||o.busy||o.pendingReply||o.lesson)return;
  if(curOpenFen()!==fen)return;
  o.oppEngineHint=hit;
  try{draw()}catch(e){}
 }).catch(()=>{});
}
function studyEngineHintFor(o,fen){
 if(Object.prototype.hasOwnProperty.call(STUDY_HINT_CACHE,fen)){const hit=STUDY_HINT_CACHE[fen];o.oppEngineHint=hit;return hit;}
 if(o.oppEngineHint&&o.oppEngineHint.fen===fen)return o.oppEngineHint;
 ensureStudyOppHint(o);
 return null;
}
function currentOppError(o){
 return null;
 /* Ukryte na życzenie użytkownika — sekcja „Możliwe błędy przeciwnika” usunięta z UI */
}
function _currentOppErrorLegacy(o){
 if(!o||S.mode!=='openings'||S.open!==o||o.lesson)return null;
 if(o.study){
  if(quizModeOn()||studyMode()==='quiz')return null;
  if(o.preview||o.finished)return null;
  const lm=o.moves&&o.moves.length?o.moves[o.moves.length-1]:null;
  if(!lm||lm.byUser||lm.skipped)return null;
  if(lm.comment)return{kind:'studyComment',fen:curOpenFen(),san:lm.san,comment:capFirst(commentDisplay(lm.comment))};
  const fen=curOpenFen();
  const hint=studyEngineHintFor(o,fen);
  return hint?Object.assign({kind:'studyEngine'},hint):null;
 }
 if(!o.oppErr||o.oppErr.kind!=='book')return null;
 return o.oppErr;
}
function oppErrDetailsHtml(o,err,compact){
 if(!err)return '';
 const open=!!o.oppErrOpen;
 const head=compact?'':`<div class="opp-err-h">Możliwe błędy przeciwnika</div>`;
 if(err.kind==='book'){
  const sum=`Przeciwnik może popełnić błąd: <b>${esc(plSan(err.xSan))}</b> — wtedy zagraj <b>${esc(plSan(err.ySan))}</b>`;
  let body='';
  if(err.reason)body+=`<p><b>Uzasadnienie:</b> ${esc(capFirst(err.reason))}${/[.!]$/.test(err.reason)?'':'.'}</p>`;
  if(err.pvText)body+=`<p class="mu"><b>Wariant silnika (PV):</b> ${esc(err.pvText)}</p>`;
  if(err.replyTxt)body+=`<p class="mu">${esc(err.replyTxt)}</p>`;
  body+=`<p class="mu small">Strata przeciwnika: ok. ${err.loss.toFixed(1)}% szans (${esc(tlStatusInfo(err.cls).text)}).</p>`;
  return `<div class="opp-err">${head}<details class="more-det opp-err-det" data-opp-err="1"${open?' open':''}><summary>${sum}</summary><div class="det-body">${body}</div></details></div>`;
 }
 if(err.kind==='studyComment'){
  const c=capFirst(err.comment);
  return `<div class="opp-err">${head}<p class="opp-err-comment"><b>Komentarz autora o ruchu przeciwnika:</b> ${esc(plSan(err.san))} — ${esc(c)}</p></div>`;
 }
 if(err.kind==='studyEngine'){
  const sum=`<b>Wskazówka silnika:</b> zagraj <b>${esc(plSan(err.san))}</b>`;
  let body=`<p>Silnik (krótki limit czasu) sugeruje: <b>${esc(plSan(err.san))}</b>.</p>\n`;
  if(err.short)body+=`<p>${esc(capFirst(err.short))}${/[.!]$/.test(err.short)?'':'.'}</p>\n`;
  if(err.pvText)body+=`<p class="mu"><b>Wariant (PV):</b> ${esc(err.pvText)}</p>`;
  return `<div class="opp-err">${head}<details class="more-det opp-err-det" data-opp-err="1"${open?' open':''}><summary>${sum}</summary><div class="det-body">${body}</div></details></div>`;
 }
 return '';
}
function renderOpenOppErr(){
 const box=$('#openOppErr');if(!box)return;
 if(S.mode!=='openings'||!S.open){if(!box.hidden)box.hidden=true;if(box._h||box.innerHTML){box._h='';box.innerHTML=''}return}
 const err=currentOppError(S.open);
 const h=err?oppErrDetailsHtml(S.open,err,false):'';
 if(!h){if(!box.hidden)box.hidden=true;if(box._h||box.innerHTML){box._h='';box.innerHTML=''}return}
 box.hidden=false;
 if(box._h!==h){box._h=h;box.innerHTML=h}
}
document.addEventListener('toggle',e=>{
 const d=e.target;
 if(!(d&&d.tagName==='DETAILS'&&d.classList&&d.classList.contains('opp-err-det')))return;
 const o=S.open;
 if(!o||S.mode!=='openings')return;
 const want=!!d.open;
 if(!!o.oppErrOpen===want)return;
 o.oppErrOpen=want;
 try{draw()}catch(e){}
},true);
/* Polecane warianty po ukończeniu kursu: inne warianty tej samej rodziny otwarcia (np. Obrona Pirca → Atak Austriacki, Klasyczny, System 150)
   oraz pozostałe rozdziały bieżącego kursu (Lichess / PGN) */
function courseBaseName(n){return String(n||'').split(':')[0].trim()}
function relatedCoursesForStudy(o){
 const out=[];
 if(STUDY.kind==='local'){
  const cur=(STUDY.id||'').replace(/^local:/,'');
  const all=Array.isArray(window.OPENINGS_DB)?window.OPENINGS_DB:[];
  const e=all.find(x=>x.id===cur);
  if(e){
   const base=courseBaseName(e.name);
   const sameFamily=(a,b)=>a===b||a.startsWith(b+' ')||b.startsWith(a+' ');
   const same=all.filter(x=>x.id!==e.id&&sameFamily(courseBaseName(x.name),base));
   same.forEach(x=>out.push({type:'course',id:x.id,name:x.name,line:courseMainLine(x),level:COURSE_LEVEL[x.id]||'średni'}));
   if(out.length<3){
    const extra=all.filter(x=>x.id!==e.id&&!same.some(y=>y.id===x.id)&&x.color===e.color&&x.group===e.group);
    extra.sort((a,b)=>((POPULAR_COURSES.indexOf(a.id)+1)||99)-((POPULAR_COURSES.indexOf(b.id)+1)||99));
    extra.slice(0,3-out.length).forEach(x=>out.push({type:'course',id:x.id,name:x.name,line:courseMainLine(x),level:COURSE_LEVEL[x.id]||'średni'}));
   }
  }
 }
 const curName=o&&o.studyChapter&&o.studyChapter.name;
 (STUDY.chapters||[]).forEach((ch,idx)=>{
  if(idx!==STUDY.activeIndex&&ch.moves&&ch.moves.length&&ch.name!==curName)out.push({type:'chapter',idx,name:ch.name,count:ch.moves.length});
 });
 return out.slice(0,6);
}
function renderTrainActionBar(){
 const el=$('#trainActionBar');if(!el)return;
 const o=S.open,tt=$('#t-train');
 const onScreen=S.mode==='openings'&&o&&o.study&&!(tt&&tt.hidden);
 const vis=!!(onScreen&&!o.preview&&studyMode()==='learn'&&!o.finished&&!o.busy&&!o.pendingReply);
 let h='';
 if(vis){
  const exp=expectedStudyMove(o);
  if(exp&&exp.color===o.col)h='<button id="studyLearnNext" type="button" class="pri">▶ Pokaż i zagraj ten ruch</button>';
 }
 if(el._h!==h){el._h=h;el.innerHTML=h}
 el.hidden=!h;
}
function renderStudyCoach(){
 const el=$('#studyCoach');if(!el)return;
 const o=S.open;
 const tt=$('#t-train'),vis=S.mode==='openings'&&o&&o.study&&!(tt&&tt.hidden);
 if(!vis){el.hidden=true;if(el.innerHTML)el.innerHTML='';el._html='';renderTrainActionBar();return}
 el.hidden=false;
 const ch=o.studyChapter,mode=studyMode();
 let h;
 if(o.preview&&ch){
  h=`<div class="coach-q">🎓 Pozycja końcowa kursu „${esc(ch.name)}”</div>`;
  if(ch.idea)h+=`<div class="coach-idea"><b>Cel otwarcia:</b> ${esc(commentDisplay(ch.idea))}</div>`;
  h+=`<div class="row" style="margin-top:8px"><button type="button" class="pri" id="studyStartCourseBtn">▶ Rozpocznij kurs</button></div>`;
  h+=`<p class="mu small" style="margin:6px 0 0">Na planszy widać pozycję końcową linii (${ch.moves.length} posunięć). Kliknij „Rozpocznij kurs”, aby zacząć od pierwszego ruchu.</p>`;
 }else if(mode==='quiz'){
  const q=o.quiz;
  const left=q&&q.active?` · powtórka: ${q.queue.length} ${q.queue.length===1?'pozycja':'pozycji'}`:'';
  h=`<div class="coach-q">🎯 Test Wiedzy</div><p class="mu small" style="margin:0">Podpowiedzi i strzałki są ukryte. Błędy: <b>${q?q.mistakes:0}</b>${left}.</p>`;
  if(o.finished&&ch&&ch.question)h+=`<div class="coach-question"><b>Pytanie trenera:</b> ${esc(ch.question)}</div>`;
 }else{
  const exp=expectedStudyMove(o),mine=!!(exp&&exp.color===o.col&&!o.finished&&!o.busy&&!o.pendingReply);
  const step=Math.max(0,Math.min(3,o.hintStep||0));
  if(o.finished){
   const rel=mode==='quiz'?[]:relatedCoursesForStudy(o);
   h=`<div class="coach-q">🎓 Trener</div><p class="mu small" style="margin:0">Rozdział „${esc(ch?ch.name:'')}” ukończony.${rel.length?' Wybierz polecany wariant poniżej albo cofnij ruch (◀).':' Możesz wybrać kolejny rozdział albo cofnąć ruch (◀).'}</p>`;
   if(ch&&ch.question)h+=`<div class="coach-question"><b>Pytanie trenera:</b> ${esc(ch.question)}</div>`;
   if(rel.length){
    h+=`<div class="coach-related"><div class="cat-title">${STUDY.kind==='local'?'Polecane warianty tego kursu':'Polecane rozdziały tego kursu'}</div>`;
    rel.forEach(r=>{
     if(r.type==='course')h+=`<button type="button" class="cat-item" data-rel-course="${esc(r.id)}"><span class="cat-name">${esc(r.name)}</span><span class="cat-tag">${esc(r.level)}</span>${r.line?`<span class="cat-line">${esc(r.line)}</span>`:''}</button>`;
     else h+=`<button type="button" class="cat-item" data-rel-chapter="${r.idx}"><span class="cat-name">${esc(r.name)}</span><span class="cat-tag">${r.count} posunięć</span></button>`;
    });
    h+='</div>';
   }
  }else if(!mine){
   h=`<div class="coach-q">🎓 Trener</div>`;
   const lastMv=o.moves&&o.moves.length?o.moves[o.moves.length-1]:null;
   if(mode==='learn'&&lastMv&&!lastMv.byUser&&!lastMv.skipped){
    let why=lastMv.comment?commentDisplay(lastMv.comment):'';
    if(!why&&o.fens&&o.fens.length>1){
     const fb=o.fens[o.fens.length-2];try{const t=new Chess(fb);const mm=t.move({from:lastMv.from,to:lastMv.to,promotion:lastMv.promotion||undefined});if(mm)why=studyMoveExplain(fb,mm)}catch(e){}
    }
    h+=`<div class="coach-explain"><span class="coach-mv">${esc(plSan(lastMv.san))}</span> — odpowiedź przeciwnika.${why?`<br>${esc(why)}`:''}</div>`;
   }else if(o.pendingReply&&$('#replyMode')&&$('#replyMode').value==='manual'){
    h+=`<p class="mu small" style="margin:0">Kliknij planszę, aby zobaczyć ruch przeciwnika.</p>`;
   }else h+=`<p class="mu small" style="margin:0">Ruch przeciwnika…</p>`;
  }else if(mode==='learn'){
   h=`<div class="coach-q">🎓 Trener tłumaczy ruch</div>`;
   h+=studyExpectedExplain(o,exp);
   h+=`<p class="mu small" style="margin:6px 0 0">Figura jest podświetlona, a zielona strzałka pokazuje ruch. Możesz też zagrać go samodzielnie na planszy.</p>`;
  }else{
   const fen=o.game.fen().split(' '),num=fen[5]||'1',side=fen[1]==='b'?'czarne':'białe';
   h=`<div class="coach-q">🎓 Twój ruch ${num}. (${side}) — zagraj ruch z kursu</div>`;
   const ht=studyHintText(o,exp,step);
   if(ht)h+=`<div class="coach-hint" data-step="${step}"><span class="coach-step">${step}/3</span> ${ht}</div>`;
   h+=`<button id="studyHintBtn" type="button" class="pri">${HINT_LABELS[step]}</button>`;
  }
  if(ch&&!o.finished){
   if(ch.idea)h+=`<div class="coach-idea"><b>Cel otwarcia:</b> ${esc(commentDisplay(ch.idea))}</div>`;
  }
 }
 if(mode!=='quiz'){const bn2=ch&&ch.branchNote&&o.moves.length<ch.branchNote.skip+3&&!o.finished?ch.branchNote.html:'';if(bn2)h=bn2+h}
 if(el._html!==h){el._html=h;el.innerHTML=h;el.scrollTop=0}
 renderTrainActionBar();
}
/* Karta „Otwarcia” zwija się po wczytaniu kursu, żeby wskazówka trenera i ruchy były widoczne bez przewijania */
function setOpenCtrlCollapsed(on){
 const body=$('#openCtrlBody'),btn=$('#openCtrlToggle'),card=$('#openCtrl');if(!body||!btn)return;
 body.hidden=!!on;btn.textContent=on?'Zmień kurs ▸':'Zwiń ▾';btn.setAttribute('aria-expanded',String(!on));
 if(on&&card)card.scrollTop=0;
}
if($('#openCtrlToggle'))$('#openCtrlToggle').onclick=()=>setOpenCtrlCollapsed(!$('#openCtrlBody').hidden);
function updateOpenModeUI(){
 const val=$('#openMode')?$('#openMode').value:'book';
 const study=val==='study',pgn=val==='pgn',course=study||pgn;
 const sp=$('#studyPanel');if(sp)sp.hidden=!study;
 const pp=$('#pgnOpenPanel');if(pp)pp.hidden=!pgn;
 const sl=$('#openSrcLabel');if(sl)sl.hidden=course;
 const sb=$('#showBookB');if(sb&&S.mode==='openings')sb.hidden=course||!!(S.open&&S.open.study);
}
function openFinishedMsg(opening){
 const op=opening||(S.open&&S.open.opening);
 return `<b class="W">Gratulacje!</b> Linia książkowa zakończona — brak dalszych danych książkowych w bazie Lichess dla tej pozycji.${op&&op.name?` Debiut: <b>${esc(op.eco?op.eco+' — ':'')}${esc(op.name)}</b>.`:''} Możesz cofnąć ruch strzałką ◀ lub wybrać inny wariant.`;
}
/* Pouczenie „nauka przez nauczkę” dla błędnego ruchu w otwarciu */
function openLessonHtml(L){
 const sideName=L.side==='w'?'białych':'czarnych';
 const pB=L.cpBefore!=null?mw(L.cpBefore,L.side):null,pA=L.cpAfter!=null?mw(L.cpAfter,L.side):null;
 const errCode=L.loss>=20?'blunder':L.loss>=10?'mistake':'inaccuracy';
 const errSt=tlStatusInfo(errCode);
 const first=firstTacticText(L.whyMove||'');
 const h=[];
 /* Krótkie podsumowanie (1–2 linijki) + rozwijane pełne pouczenie */
 h.push(`<div class="rx-sum"><div class="rx-sum-top"><span class="rx-move">${esc(plSan(L.san))}</span> <span class="tag" style="background:${errSt.bg};color:${errSt.fg}">${esc(errSt.text)}</span> <span class="rx-eval">Ocena: <b>${evalShort(L.cpBefore)}</b> → <b>${evalShort(L.cpAfter)}</b></span> <span class="L">(−${L.loss.toFixed(1)}%)</span></div><div class="rx-first">Skutek: ${esc(first)}</div></div>`);
 let det='';
 det+=`<h3>Nauka przez nauczkę: ${esc(plSan(L.san))} nie był dobrym ruchem</h3>`;
 const pBtxt=pB!=null?` (${pB.toFixed(0)}% szans)`:"";const pAtxt=pA!=null?` (${pA.toFixed(0)}% szans)`:"";
 det+=`<p class="lesson-eval"><b>Ocena:</b> przed ruchem <b>${evalShort(L.cpBefore)}</b>${pBtxt} → po ruchu <b>${evalShort(L.cpAfter)}</b>${pAtxt}. <b class="L">Strata szans: −${L.loss.toFixed(1)}%</b> (${sideName}).</p>`;
 det+=`<h4>Dlaczego tak nie powinieneś grać</h4><ul>`;
 det+=`<li><b>Twój ruch (${esc(plSan(L.san))}):</b> ${esc(L.whyMove)}.</li>`;
 det+=`<li><b>Wariant obalający silnika:</b> <b>${renderInteractiveMoves(L.pvText,L.fenAfter||START)}</b>.</li>`;
 det+=`<li><b>Skutek odpowiedzi przeciwnika${L.refuteSan?` (${esc(plSan(L.refuteSan))})`:''}:</b> ${esc(L.whyReply)}.</li>`;
 det+=`</ul><h4>Co było lepsze</h4><ul>`;
 det+=`<li><b>Najlepszy ruch silnika:</b> <b>${esc(L.bestSan)}</b>${L.cpBefore!=null?` (ocena ${evalShort(L.cpBefore)})`:''}.</li>`;
 det+=`<li><b>#1 książki Lichess:</b> ${L.bookBest?`<b>${esc(plSan(L.bookBest.san))}</b> — ${L.bookBest.share.toFixed(0)}% partii w bazie`:'brak danych książkowych dla tej pozycji'}.</li>`;
 det+=`</ul>`;
 if(L.continued)det+=`<p class="mu">Kontynuujesz grę mimo błędu — przeciwnik zagrał <b>${esc(plSan(L.continuedSan||L.refuteSan||''))}</b>. Zobacz, jak wykorzystuje swoją przewagę.</p>`;
 else det+=`<p class="mu small">Możesz cofnąć ruch strzałką ◀, aby zagrać poprawnie, albo kliknąć „Graj dalej mimo błędu”.</p>`;
 h.push(`<details class="more-det"><summary>Szczegóły</summary><div class="det-body">${det}</div></details>`);
 return h.join('');
}function renderOpenLesson(){
 const box=$('#retryBox'),btn=$('#openContB'),o=S.open;
 if(S.mode!=='openings'||!o||!o.lesson){box.hidden=true;if(btn)btn.hidden=true;return}
 /* Pouczenie study (błędny ruch w kursie): bez panelu — tylko zielona linia #openShowBetter */
 if(o.lesson.study){box.hidden=true;if(btn)btn.hidden=true;return}
 box.hidden=false;if(btn)btn.hidden=!!o.lesson.continued;
 const _op=captureDetailsOpen(box);box.innerHTML=openLessonHtml(o.lesson);restoreDetailsOpen(box,_op);
}
/* Odpowiedź silnika w treningu otwarć (fallback, gdy Lichess nie ma dalszych ruchów) */
async function openingsEngineReply(o,token,fen){
 const elo=+$('#elo').value;
 try{
  const e=await getMainEngine();
  if(token!==o.token||S.open!==o||S.mode!=='openings')return null;
  const native=!!(e&&engineUsesNativeElo(e,elo));let uci=null,cp=null;
  if(native){
   const r=await run(fen,{movetime:650,mpv:1,opts:{UCI_LimitStrength:'true',UCI_Elo:Math.min(2400,elo)},timeoutMs:8000},e);
   if(token!==o.token||S.open!==o||S.mode!=='openings')return null;uci=r&&r.best||null;
   if(r&&r.lines&&r.lines[0]&&r.lines[0].cp!=null)cp=r.lines[0].cp;
  }else{
   const sp=simParams(elo);
   const r=await run(fen,{depth:sp.depth,mpv:sp.mpv,opts:{UCI_LimitStrength:'false','Skill':sp.skill,'Skill Level':sp.skill}},e||undefined);
   if(token!==o.token||S.open!==o||S.mode!=='openings')return null;uci=pickSimMove(r,sp.weights)||r&&r.best||null;
   if(r&&r.lines&&r.lines[0]&&r.lines[0].cp!=null)cp=r.lines[0].cp;
  }
  if(!uci)return{error:'nomove'};
  let mv=null;try{mv=o.game.move(uci2m(uci))}catch(err){}
  if(!mv)return{error:'badmove'};
  o.showBook=false;clearMarks();S.prev=null;
  if(cp==null)cp=o.cps&&o.cps.length?o.cps[o.cps.length-1]:null;
  o.fens.push(o.game.fen());o.moves.push({san:mv.san,from:mv.from,to:mv.to,color:mv.color,byUser:false,book:false,engine:true});
  const tl=o.tl||(o.tl=tlFresh());
  tl.opp=tlOppEntry(fen,mv,'Silnik Elo',elo,cp,{fenAfter:o.game.fen()});
  const offOp=ecoOfflineLookup(o.moves,null,o.baseFen);
  if(offOp){o.opening=offOp;if(tl.opp)tl.opp.opening=offOp;renderOpenInfo();}
  touchTl(o);
  o.busy=false;
  playMoveSound(mv,o.game);
  const over=o.game.game_over();if(over)o.finished=true;
  return{mv,elo,over,cp};
 }catch(err){return{error:'exception'}}
}
/* Wykonanie odpowiedzi z bazy Lichess po zaakceptowanym ruchu użytkownika w otwarciach */
function openingsApplyLichessReply(o,rep,cpForLog){
 const fenBefore=o.game.fen();
 let rmv=null;try{rmv=o.game.move({from:rep.from,to:rep.to,promotion:rep.promotion||(rep.mv&&rep.mv.promotion)||undefined})}catch(e){}
 if(!rmv)return null;
 o.showBook=false;clearMarks();S.prev=null;
 o.fens.push(o.game.fen());o.moves.push({san:rmv.san,from:rmv.from,to:rmv.to,color:rmv.color,byUser:false,book:true,source:'Lichess Explorer'});
 const cpVal=cpForLog!=null?cpForLog:(o.cps&&o.cps.length?o.cps[o.cps.length-1]:null);
 const tl=o.tl||(o.tl=tlFresh());
 tl.opp=tlOppEntry(fenBefore,rmv,'Lichess Explorer',null,cpVal,{fenAfter:o.game.fen()});
 o.busy=false;
 playMoveSound(rmv,o.game);
 const over=o.game.game_over();if(over)o.finished=true;
 let nextOp=ecoOfflineLookup(o.moves,null,o.baseFen)||null;
 if(!nextOp)nextOp=OPEN[pk(o.game.fen())]||null;
 if(nextOp){o.opening=nextOp;if(tl.opp)tl.opp.opening=nextOp;renderOpenInfo();}
 touchTl(o);
 return{rmv,over,share:rep.share,source:'Lichess Explorer'};
}
/* „Graj dalej mimo błędu”: przeciwnik wykonuje refuteMove i użytkownik kontynuuje grę */
function openingsContinueFromLesson(){
 if(S.mode!=='openings'||!S.open||!S.open.lesson||S.open.lesson.continued||S.open.busy)return;
 const o=S.open,L=o.lesson;
 if(!L.refute||!L.refute.from){msg('Brak zapisanej odpowiedzi przeciwnika — zagraj dalej ręcznie.');return}
 const fenBefore=o.game.fen();
 let rmv=null;try{rmv=o.game.move({from:L.refute.from,to:L.refute.to,promotion:L.refute.promotion||undefined})}catch(e){}
 if(!rmv){msg('Nie udało się wykonać odpowiedzi przeciwnika.');return}
 L.continued=true;L.continuedSan=rmv.san;
 o.showBook=false;clearMarks();S.prev=null;
 o.fens.push(o.game.fen());o.moves.push({san:rmv.san,from:rmv.from,to:rmv.to,color:rmv.color,byUser:false,book:false,engine:true,punish:true});
 o.cps.push(L.cpAfter!=null?L.cpAfter:0);
 o.pendingReply=null;
 const tl=o.tl||(o.tl=tlFresh());
 tl.opp=tlOppEntry(fenBefore,rmv,'Silnik Elo',null,L.cpAfter!=null?L.cpAfter:0,{fenAfter:o.game.fen()});
 touchTl(o);
 o.busy=false;
 playMoveSound(rmv,o.game);
 const over=o.game.game_over();if(over)o.finished=true;
 msg(`<b>Graj dalej mimo błędu:</b> przeciwnik wykorzystuje przewagę ruchem <b>${plSan(rmv.san)}</b>.${over?(o.game.in_checkmate()?' <b>Mat — koniec partii.</b>':' <b>Koniec partii.</b>'):`<br>${openTurnMsg()}`}`);
 draw();
}
async function startOpenings(){
 if($('#t-train').hidden)tab('train');
 if(typeof isPhoneUI==='function'&&isPhoneUI())MUI.trainWarn='';
 engineStopAll('training');trimCaches();stopRetryAnim(true);cancelOpenings();clearMarks();
 if(S.retry)S.retry.token=(S.retry.token||0)+1;
 busy=false;closePromo();S.barCp=null;
 updateOpenModeUI();
 const openMode=$('#openMode')?$('#openMode').value:'book';
 if(openMode==='study'||openMode==='pgn'){
  if(openMode==='study'&&STUDY.activeChapter&&STUDY.kind!=='pgn'){
   /* Kolor filtruje katalog kursów wbudowanych; nie zmieniamy koloru wczytanego kursu */
   if(STUDY.kind==='local'){
    const want=$('#openCol')&&$('#openCol').value==='b'?'b':'w';
    if(STUDY.activeChapter.color!==want)return;
    showStudyPreview(STUDY.activeChapter);return;
   }
   startStudyChapter(STUDY.activeIndex);return;
  }
  if(openMode==='pgn'&&STUDY.activeChapter&&STUDY.kind==='pgn'){
   STUDY.activeChapter.color=($('#openCol')&&$('#openCol').value==='b')?'b':'w';
   startStudyChapter(STUDY.activeIndex);return;
  }
  const col=$('#openCol').value==='b'?'b':'w';
  const o=S.open={col,src:'study',study:true,studyChapter:null,studyPly:0,fens:[START],moves:[],opening:null,tried:null,lesson:null,showBook:false,busy:false,token:0,game:new Chess(),finished:false,baseFen:START,cps:[0],barCp:null,pendingReply:null,tl:{my:null,opp:null},oppTok:0,oppErr:null,oppErrOpen:false,oppEngineHint:null,oppHintFen:null};
  S.mode='openings';S.sel=null;S.prev=null;applySessionFlip(col);$('#tbtn').hidden=true;$('#retryBox').hidden=true;$('#openCtrl').hidden=false;
  const ocb=$('#openContB');if(ocb)ocb.hidden=true;
  const pop=$('#pop');if(pop)pop.hidden=true;
  renderOpenInfo();renderStudyChapters();
  if(openMode==='pgn'){
   msg('Wklej własny PGN (warianty w nawiasach (...), komentarze w {...}, notacja polska lub angielska) i kliknij „Wczytaj PGN jako kurs”.');draw();return;
  }
  const st=$('#studyStatus');if(st&&!st.textContent)st.textContent='Wyszukaj kurs lub wklej link/ID studium Lichess.';
  msg('Wybierz kurs / studium Lichess i rozdział po lewej stronie, aby rozpocząć ćwiczenie z komentarzem autora.');draw();return;
 }
 const col=$('#openCol').value==='b'?'b':'w',src=$('#openSrc').value==='start'?'start':'game';
 const o=S.open={col,src,fens:[START],moves:[],opening:null,tried:null,lesson:null,showBook:false,busy:false,token:0,game:new Chess(),finished:false,baseFen:START,cps:[0],barCp:null,pendingReply:null,tl:{my:null,opp:null},oppTok:0,oppErr:null,oppErrOpen:false,oppEngineHint:null,oppHintFen:null};
 S.mode='openings';S.sel=null;S.prev=null;applySessionFlip(col);$('#tbtn').hidden=true;$('#retryBox').hidden=true;$('#openCtrl').hidden=false;
 const ocb=$('#openContB');if(ocb)ocb.hidden=true;
 setOpeningBanner(null);
 let startFen=START,note='';
 if(src==='game'){
  if(!S.moves.length){note='Brak wczytanej partii — start od pozycji startowej. ';}
  else{
   let idx=-1;
   for(let i=0;i<S.moves.length;i++){
    const m=S.moves[i];if(m.color!==col)continue;
    const bd=BOOK[S.fens[i]],u=m.from+m.to+(m.promotion||'');
    const offAt=ecoOfflineLookup(S.moves,i+1);
    const known=!!(bd&&((bd.ucis&&bd.ucis.has(u))||(bd.sans&&bd.sans.has(m.san))))||!!(offAt&&offAt.ply===i+1);
    if(!known){idx=i;break}
   }
   if(idx<0){note='Wszystkie ruchy wybranego koloru w partii były książkowe — start od pozycji startowej. ';}
   else{
    startFen=S.fens[idx];
    let op=ecoOfflineLookup(S.moves,idx);
    if(!op){op=BOOK[startFen]&&BOOK[startFen].opening}
    if(!op){for(let k=idx;k>=0;k--){const bd=BOOK[S.fens[k]];if(bd&&bd.opening){op=bd.opening;break}}}
    if(op){o.opening=op;renderOpenInfo();}
    const before=S.moves.slice(0,idx);
    note=`Start z wczytanej partii${before.length?` (po ${before.length} półruchach: ${esc(movesTextFrom(before.map(mm=>mm.san),0))})`:''} — Twój ruch (${col==='w'?'białe':'czarne'}) wypadł poza książkę otwarcia. `;
   }
  }
 }else{note='Start od pozycji startowej. ';}
 if(!$('#tok').value.trim())note+='<span class="mu"> Eksplorator Lichess wymaga tokenu (Ustawienia → Klucze) — bez niego ruchy książkowe i odpowiedzi z bazy są niedostępne, a przeciwnik gra z silnika.</span> ';
 o.game=new Chess(startFen);o.fens=[startFen];o.baseFen=startFen;
 /* Kolor na ruchu w pozycji startowej ćwiczenia — jeśli przeciwnik ma ruch, wykonaj jego ruch otwierający automatycznie */
 const turnNow = new Chess(startFen).turn();
 if(turnNow!==col){
  const token=++o.token;o.busy=true;const oppStart=Date.now();
  msg('Przeciwnik analizuje ruch…');draw();
  let list=null;
  try{list=await popular(startFen)}catch(e){list=null}
  if(token!==o.token||S.open!==o||S.mode!=='openings')return;
  await waitOppCooldown(oppStart);
  if(token!==o.token||S.open!==o||S.mode!=='openings')return;
  let rep=list&&list.length?list[0]:null,rmv=null;
  if(rep){try{rmv=o.game.move({from:rep.from,to:rep.to,promotion:rep.promotion||undefined})}catch(e){}}
  if(rmv){
   o.showBook=false;clearMarks();S.prev=null;
   o.fens.push(o.game.fen());
   o.moves.push({san:rmv.san,from:rmv.from,to:rmv.to,color:rmv.color,byUser:false,book:true,source:'Lichess Explorer'});
   o.cps.push(0);
   o.tl.opp=tlOppEntry(startFen,rmv,'Lichess Explorer',null,0,{fenAfter:o.game.fen()});
   o.busy=false;
   playMoveSound(rmv,o.game);
   let op=ecoOfflineLookup(o.moves,null,o.baseFen)||null;
   if(!op){op=OPEN[pk(o.game.fen())]||OPEN[pk(startFen)]||null}
   if(op){o.opening=op;if(o.tl&&o.tl.opp)o.tl.opp.opening=op;renderOpenInfo();}
   touchTl(o);
   const colTxt=rmv.color==='w'?'białych':'czarnych';
   msg(`Najpopularniejszy ruch ${colTxt} z Lichess: <b>${plSan(rmv.san)}</b> (${rep.share.toFixed(0)}% partii).${op&&op.name?` Debiut: <b>${esc(op.eco?op.eco+' — ':'')}${esc(op.name)}</b>.`:''}<br>${openTurnMsg()}`);
   draw();return;
  }
  /* Baza Lichess pusta lub ruch niepoprawny — ruch otwierający wykonuje silnik */
  msg('Brak ruchu w Lichess Explorer — ruch otwierający wykonuje silnik…');draw();
  await waitOppCooldown(oppStart);
  if(token!==o.token||S.open!==o||S.mode!=='openings')return;
  const er=await openingsEngineReply(o,token,startFen);
  if(!er||token!==o.token||S.open!==o||S.mode!=='openings')return;
  if(er.error){o.busy=false;msg(`Nie udało się uzyskać ruchu otwierającego przeciwnika (${esc(er.error)}).`);draw();return}
  o.cps.push(0);
  o.busy=false;
  msg(`Ruch otwierający przeciwnika z silnika (${er.elo} Elo): <b>${plSan(er.mv.san)}</b>.<br>${er.over?(o.game.in_checkmate()?'<b>Mat</b> — koniec partii.':'Koniec partii.'):openTurnMsg()}`);
  draw();return;
 }
 msg(note+openTurnMsg());draw();
}
function openingsUndo(){
 const o=S.open;if(!o)return;
 if(o.preview){if(isPhoneUI()){MUI.trainView='menu';MUI.trainMode='openings';setOpenCtrlCollapsed(false);draw()}return}
 if(o.study){studyUndo(o);return}
 engineStopAll('training');o.token=(o.token||0)+1;o.busy=false;o.showBook=false;o.lesson=null;o.pendingReply=null;o.tl={my:null,opp:null};touchTl(o);S.sel=null;S.prev=null;clearMarks();invalidateOppErr(o);
 const cb=$('#openContB');if(cb)cb.hidden=true;
 if(o.tried){o.tried=null;msg(openTurnMsg('Cofnięto ruch. '));draw();return}
 let k=-1;for(let j=o.moves.length-1;j>=0;j--){if(o.moves[j].byUser){k=j;break}}
 if(k<0){msg(openTurnMsg());draw();return}
 o.moves=o.moves.slice(0,k);o.fens=o.fens.slice(0,k+1);o.cps=(o.cps||[]).slice(0,k+1);o.game=new Chess(o.fens[o.fens.length-1]);o.finished=false;
 let op=ecoOfflineLookup(o.moves,null,o.baseFen)||null;
 if(!op){for(let j=o.fens.length-1;j>=0;j--){const bd=BOOK[o.fens[j]];if(bd&&bd.opening){op=bd.opening;break}}}
 o.opening=op;renderOpenInfo();
 msg(openTurnMsg('Cofnięto ruch. '));draw();
}
/* Ruch użytkownika w treningu otwarć: równoległa ocena książki i silnika + 3 scenariusze (A/B/C) */
async function openingsMove(m){
 const o=S.open;if(!o||!o.game||o.busy)return;
 const fenBefore=o.game.fen(),side=o.game.turn();
 const tmp=new Chess(fenBefore);let mv=null;try{mv=tmp.move(m)}catch(e){}
 if(!mv)return;
 if(o.study){studyUserMove(o,m);return}
 const fenAfter=tmp.fen(),u=mv.from+mv.to+(mv.promotion||'');
 o.showBook=false;o.lesson=null;o.pendingReply=null;clearMarks();S.prev=null;
 const cbtn=$('#openContB');if(cbtn)cbtn.hidden=true;
 const token=++o.token;o.busy=true;const oppStart=Date.now();
 const oppTok=invalidateOppErr(o);
 o.tried={from:mv.from,to:mv.to,san:mv.san,fen:fenAfter,fenBefore,color:mv.color,pending:true};
 S.sel=null;msg('Oceniam ruch: książka Lichess + silnik…');draw();
 try{
 /* Równolegle: Top 3 (popular), szersza baza 12 ruchów (bookFenPos) przed i po ruchu, silnik przed i po ruchu */
 /* Pozycje kończące partię (mat/pat/remis): ocena bezpośrednio, bez wysyłania pustej pozycji do Stockfisha */
 const overAfter=tmp.game_over();
 const termCp=overAfter?(tmp.in_checkmate()?(tmp.turn()==='w'?-10000:10000):0):null;
 let popAuth=false;
 const pPopular=popular(fenBefore).catch(e=>{if(e&&e.message==='auth')popAuth=true;return null});
 const pBookBefore=bookFenPos(fenBefore).catch(()=>null);
 const pBookAfter=bookFenPos(fenAfter).catch(()=>null);
 const pBefore=run(fenBefore,{depth:11,opts:OFF}).catch(()=>({lines:[]}));
 const pAfter=overAfter?Promise.resolve({lines:[]}):run(fenAfter,{depth:11,opts:OFF}).catch(()=>({lines:[]}));
 const pRep=popular(fenAfter).catch(()=>null);
 const [list,bdBefore,bdAfter,eBefore,eAfter,repList]=await Promise.all([pPopular,pBookBefore,pBookAfter,pBefore,pAfter,pRep]);
 if(token!==o.token||S.open!==o||S.mode!=='openings')return;
 const cpBefore=eBefore&&eBefore.lines&&eBefore.lines[0]?eBefore.lines[0].cp:null;
 const cpAfter=termCp!=null?termCp:(eAfter&&eAfter.lines&&eAfter.lines[0]?eAfter.lines[0].cp:null);
 const evalMissing=cpBefore==null||cpAfter==null;
 const loss=evalMissing?0:Math.max(0,mw(cpBefore,side)-mw(cpAfter,side));
 o.cps.push(cpAfter);
 const hit=Array.isArray(list)?list.findIndex(l=>l.san===mv.san||(l.from===mv.from&&l.to===mv.to&&(l.promotion||'')===(mv.promotion||''))):-1;
 const pvBefore=(eBefore&&eBefore.lines&&eBefore.lines[0]&&eBefore.lines[0].pv)||[];
 const pvAfter=(eAfter&&eAfter.lines&&eAfter.lines[0]&&eAfter.lines[0].pv)||[];
 const pvTextAfter=pvAfter.length?lineText(pvSan(fenAfter,pvAfter,5),fenAfter,5):'';
 const wideBefore=!!(bdBefore&&((bdBefore.ucis&&bdBefore.ucis.has(u))||(bdBefore.sans&&bdBefore.sans.has(mv.san))));
 const inBookAfter = !!(bdAfter && bdAfter.ucis && bdAfter.ucis.size > 0) || (Array.isArray(repList) && repList.length > 0);
 const opAfter=OPEN[pk(fenAfter)]||null;
 const targetOp=ecoOfflineLookup(o.moves.concat(mv),null,o.baseFen)||normOpening(bdAfter&&bdAfter.opening)||opAfter||normOpening(bdBefore&&bdBefore.opening)||OPEN[pk(fenBefore)]||null;
 const pinWin=pinExceptionNote(fenBefore,mv,side,cpAfter,!!(pvBefore[0]&&pvBefore[0]===u));
 const pinNoteHtml=pinWin?` <span class="pin-break-note" style="display:inline-block;margin-top:4px">! <b>Wiązanie pozorne</b> – ${esc(pinWin.label.replace(/^Wiązanie pozorne\s*[–-]\s*/,''))}</span>`:'';

 /* --- Scenariusz A: ruch w Top 3 Lichess --- */
 if(hit>=0){
  o.game=tmp;o.tried=null;o.fens.push(fenAfter);
  o.moves.push({san:mv.san,from:mv.from,to:mv.to,color:mv.color,byUser:true,book:true,top3:true});
  clearMarks();S.prev=null;
  const hitInfo=list[hit],op=targetOp;
  if(op){o.opening=op;renderOpenInfo();}
  const extra={fenAfter,opening:op,pvText:pvTextAfter};if(pinWin)extra.pinBreak=pinWin.label;
  o.tl={my:tlMyEntry(fenBefore,mv,cpBefore,cpAfter,'book',extra),opp:null};touchTl(o);
  const opTxt=op&&op.name?` Debiut: <b>${esc(op.eco?op.eco+' — ':'')}${esc(op.name)}</b>.`:'';
  playMoveSound(mv,tmp);
  const baseMsg=`<b class="W">📖 ${plSan(mv.san)}</b> — ruch książkowy (top ${hit+1}, ${hitInfo.share.toFixed(0)}% partii w bazie).${opTxt}${pinNoteHtml}`;
  if(Array.isArray(repList)&&repList.length&&!overAfter&&cpAfter!=null&&pvAfter.length)computeBookOppError(o,oppTok,token,fenAfter,side,cpAfter,pvAfter,repList);
  msg(baseMsg+(repList&&repList.length?' Za chwilę przeciwnik zagra najpopularniejszą odpowiedź…':''));
  draw();
  if(repList===null){
   o.busy=false;
   msg(`${baseMsg}<br><span class="mu">Nie udało się pobrać dalszych ruchów z Lichess Explorer.</span>`);draw();return;
  }
  if(!repList.length){
   o.busy=false;o.finished=true;
   msg(`${baseMsg}<br>${openFinishedMsg(op)}`);draw();return;
  }
  const replyCtx={kind:'lichess',rep:repList[0],cpAfter,token,fenAfter};
  if(replyMode()==='manual'){
   o.pendingReply=replyCtx;o.busy=false;
   msg(`${baseMsg}<br><span class="mu">Kliknij planszę (lub „Wykonaj ruch przeciwnika ▶”), aby zobaczyć odpowiedź przeciwnika.</span>`);
   draw();return;
  }
  msg(baseMsg+'<br><span class="mu">Przeciwnik analizuje ruch…</span>');draw();
  await waitOppCooldown(oppStart);
  if(token!==o.token||S.open!==o||S.mode!=='openings')return;
  await resolveOpeningsReply(o,replyCtx);
  return;
 }

 /* --- Scenariusz B: ruch spoza Top 3, ale poprawny (loss < 5), wygrywające odejście z wiązania
    lub brak oceny silnika (wtedy nie udajemy, że ruch jest „solidny” — przyjmujemy bez klasyfikacji) --- */
 if((loss<5&&!evalMissing)||pinWin||evalMissing){
  const sideBook = !evalMissing&&!!(wideBefore || inBookAfter);
  o.game=tmp;o.tried=null;o.fens.push(fenAfter);
  o.moves.push({san:mv.san,from:mv.from,to:mv.to,color:mv.color,byUser:true,book:sideBook,sideLine:sideBook,unrated:evalMissing||undefined});
  clearMarks();S.prev=null;
  if(sideBook&&targetOp){o.opening=targetOp;renderOpenInfo();}
  const extra={fenAfter,opening:sideBook?targetOp:null,pvText:pvTextAfter};if(pinWin)extra.pinBreak=pinWin.label;
  o.tl={my:tlMyEntry(fenBefore,mv,cpBefore,cpAfter,evalMissing?null:(sideBook?'side':'good'),extra),opp:null};touchTl(o);
  const opTxt=targetOp&&targetOp.name?`${targetOp.eco?`<b>${esc(targetOp.eco)}</b> `:''}<b>${esc(targetOp.name)}</b>`:'';
  playMoveSound(mv,tmp);
  const tokNote=(popAuth||!$('#tok').value.trim())?' <span class="mu">Eksplorator Lichess wymaga tokenu (Ustawienia → Klucze) — bez niego baza ruchów książkowych jest niedostępna.</span>':'';
  let m1;
  if(evalMissing){
   m1=`<b>Silnik nie zwrócił oceny</b> — ten ruch nie został sklasyfikowany. Kontynuuję grę.${tokNote}`;
  }else if(pinWin){
   m1=`<b class="W">Wiązanie pozorne</b> – odejście tą figurą odsłania ${NM[pinWin.pin.b.type]} na ${pinWin.pin.b.sq}, ale ruch <b>${plSan(mv.san)}</b> jest wygrywający.${tokNote}`;
  }else if(sideBook){
   m1=`<b class="W">Boczny wariant książkowy — przechodzisz w:</b> ${opTxt||'pozycję znaną w szerszej bazie Lichess'}. <span class="mu">(poza Top 3, strata ${loss.toFixed(1)}% szans — silnik potwierdza, że ruch jest grywalny)</span>${tokNote}`;
  }else{
   m1=`<b>Ruch spoza teorii książkowej, ale silnik potwierdza, że jest solidny (strata ${loss.toFixed(1)}%). Kontynuuję grę silnikiem.</b>${tokNote}`;
  }
  if(Array.isArray(repList)&&repList.length&&cpAfter!=null&&pvAfter.length)computeBookOppError(o,oppTok,token,fenAfter,side,cpAfter,pvAfter,repList);
  const replyCtx={kind:'side',rep:(Array.isArray(repList)&&repList.length)?repList[0]:null,cpAfter,fenAfter,token,m1};
  if(replyMode()==='manual'){
   o.pendingReply=replyCtx;o.busy=false;
   msg(m1+'<br><span class="mu">Kliknij „Wykonaj ruch przeciwnika ▶”, aby zobaczyć odpowiedź przeciwnika.</span>');
   draw();return;
  }
  msg(m1+'<br><span class="mu">Przeciwnik analizuje ruch…</span>');
  draw();
  await waitOppCooldown(oppStart);
  if(token!==o.token||S.open!==o||S.mode!=='openings')return;
  await resolveOpeningsReply(o,replyCtx);
  return;
 }

 /* --- Scenariusz C: błąd otwarcia (loss >= 5) -> nauka przez nauczkę --- */
 o.game=tmp;o.tried=null;o.fens.push(fenAfter);
 o.moves.push({san:mv.san,from:mv.from,to:mv.to,color:mv.color,byUser:true,book:false,error:true});
 clearMarks();S.prev=null;
 let refMv=null;try{refMv=pvAfter[0]?new Chess(fenAfter).move(uci2m(pvAfter[0])):null}catch(e){}
 const bestUci=pvBefore[0]||null,bestSan=bestUci?plSan(san(fenBefore,bestUci)):'brak ruchu';
 const pvArr=pvAfter.length?pvSan(fenAfter,pvAfter,5):[];
 const pvText=pvArr.length?lineText(pvArr,fenAfter,5):'(silnik nie wskazał wariantu)';
 const refInfo=pvAfter[0]?infoFromUci(fenAfter,pvAfter[0]):null;
 let whyMove='ruch nie tworzy bezpośredniego zagrożenia, ale pogarsza ustawienie figur lub osłabia bezpieczeństwo króla';
 try{const ii=info(fenBefore,mv);if(ii.t&&ii.t.length)whyMove=ii.t.join('; ')}catch(e){}
 const replyParts=[];
 if(refMv&&refMv.captured)replyParts.push(`przeciwnik zabiera ${NM[refMv.captured]} z pola ${refMv.to}`);
 if(refInfo&&refInfo.t&&refInfo.t.length)replyParts.push(refInfo.t.join('; '));
 if(!replyParts.length)replyParts.push('przeciwnik przejmuje inicjatywę i powiększa swoją przewagę');
 o.lesson={san:mv.san,side,cpBefore,cpAfter,loss,whyMove,pvText,fenAfter,refuteSan:refMv?refMv.san:'',whyReply:replyParts.join('; '),bestSan,bestUci,
  bookBest:Array.isArray(list)&&list[0]?{san:list[0].san,share:list[0].share}:null,
  refute:refMv?{from:refMv.from,to:refMv.to,promotion:refMv.promotion||undefined,san:refMv.san}:null,continued:false};
 const errStatus=loss>=20?'blunder':loss>=10?'mistake':'inaccuracy';
 o.tl={my:tlMyEntry(fenBefore,mv,cpBefore,cpAfter,errStatus,{fenAfter,loss,pvText:pvTextAfter}),opp:null};touchTl(o);
 o.pendingReply=null;o.busy=false;
 SFX.play('illegal');
 msg(`<b class="L">${plSan(mv.san)}</b> — błąd otwarcia (strata ${loss.toFixed(1)}% szans).${overAfter?` Koniec partii: ${tmp.in_checkmate()?'mat':'remis'}.`:''} Najlepsza odpowiedź przeciwnika: <b>${refMv?plSan(refMv.san):'—'}</b>${refMv?' (czerwona strzałka)':''}. Cofnij ruch strzałką ◀ albo kliknij „Graj dalej mimo błędu”.`);
 draw();
 }catch(err){
  if(token===o.token&&S.open===o){
   o.busy=false;o.tried=null;
   msg('Wystąpił błąd podczas oceny ruchu — spróbuj ponownie.');
   draw();
  }
 }
}
/* Wykonanie odłożonej odpowiedzi przeciwnika w otwarciach (auto po opóźnieniu lub ręcznie przyciskiem) */
async function resolveOpeningsReply(o,p){
 if(!o||!p)return;
 const token=p.token;
 if(token!==o.token||S.open!==o||S.mode!=='openings')return;
 if(p.kind==='lichess'){
  const rep=p.rep;
  const applied=openingsApplyLichessReply(o,rep,p.cpAfter);
  if(!applied){o.busy=false;o.pendingReply=null;msg('Nie udało się wykonać odpowiedzi przeciwnika z bazy Lichess.');draw();return}
  o.cps.push(p.cpAfter);o.pendingReply=null;
  const {rmv,over}=applied;
  afterOpponentReply(o,rmv.san);
  const opTxt2=(o.opening&&o.opening.name)?` Debiut: <b>${esc(o.opening.eco?o.opening.eco+' — ':'')}${esc(o.opening.name)}</b>.`:'';
  msg(`Przeciwnik (książkowo): <b>${plSan(rmv.san)}</b> (${rep.share.toFixed(0)}%).${opTxt2}<br>${over?(o.game.in_checkmate()?'<b>Mat</b> — linia zakończona.':'Koniec partii — linia zakończona.'):openTurnMsg()}`);
  draw();return;
 }
 if(p.kind==='side'){
  if(p.rep){
   const applied=openingsApplyLichessReply(o,p.rep,p.cpAfter);
   if(applied){
    o.cps.push(p.cpAfter);o.pendingReply=null;
    const {rmv,over,share}=applied;
    afterOpponentReply(o,rmv.san);
    const opTxt2=(o.opening&&o.opening.name)?` Debiut: <b>${esc(o.opening.eco?o.opening.eco+' — ':'')}${esc(o.opening.name)}</b>.`:'';
    msg(`${p.m1}<br><b>Odpowiedź przeciwnika (Lichess):</b> <b>${plSan(rmv.san)}</b> (${share.toFixed(0)}%).${opTxt2}<br>${over?(o.game.in_checkmate()?'<b>Mat</b> — koniec partii.':'Koniec partii.'):openTurnMsg()}`);
    draw();return;
   }
  }
  /* Brak ruchów w bazie Lichess dla fenAfter -> płynne przejęcie odpowiedzi przez silnik */
  msg(`${p.m1}<br><span class="mu">Silnik myśli…</span>`);draw();
  const er=await openingsEngineReply(o,token,p.fenAfter);
  if(!er||token!==o.token||S.open!==o||S.mode!=='openings')return;
  if(er.error){
   o.busy=false;o.pendingReply=null;msg(`${p.m1}<br><span class="L">Nie udało się wykonać odpowiedzi silnika (${esc(er.error)}). Cofnij ruch strzałką ◀.</span>`);draw();return;
  }
  o.cps.push(p.cpAfter);o.pendingReply=null;
  afterOpponentReply(o,er.mv.san);
  msg(`${p.m1}<br><b>Brak dalszych ruchów w Lichess — odpowiedź przeciwnika przejmuje silnik (${er.elo} Elo):</b> <b>${plSan(er.mv.san)}</b>.<br>${er.over?(o.game.in_checkmate()?'<b>Mat</b> — koniec partii.':'Koniec partii.'):openTurnMsg()}`);
  draw();return;
 }
}
/* Ręczne wykonanie ruchu przeciwnika (przycisk w #turnLog oraz obok kontrolek treningu) */
function doStepReply(){
 if(S.mode==='play'&&PL&&PL.pendingReply&&$('#opp').value==='eng'&&P.turn()!=PL.uc&&!P.game_over()){
  if(busy)return;
  const t=PL.token;PL.pendingReply=false;draw();
  playEngineReply(t).catch(()=>{busy=false;draw()});
 }else if(S.mode==='openings'&&S.open&&S.open.pendingReply){
  const o=S.open;if(o.busy)return;
  const p=o.pendingReply;o.pendingReply=null;
  if(p.kind==='study'){
   o.busy=true;o.manualGo=true;draw();
   studyAutoOpponent(o,o.token).catch(()=>{o.busy=false}).finally(()=>{o.manualGo=false});
   return;
  }
  o.busy=true;draw();
  resolveOpeningsReply(o,p).catch(()=>{o.busy=false;draw()});
 }
}
$('#openContB').onclick=()=>openingsContinueFromLesson();
$('#stepReplyBtn').onclick=doStepReply;
$('#stepReplyBtnAlt').onclick=doStepReply;
$('#replyMode').onchange=()=>{draw()};
$('#openCol').onchange=()=>{
 renderStudyCatalog($('#studySearch')?$('#studySearch').value:'');
 if(S.mode!=='openings')return;
 const want=$('#openCol').value==='b'?'b':'w';
 if(STUDY.kind==='local'&&STUDY.activeChapter&&STUDY.activeChapter.color!==want)return;
 startOpenings();
};
$('#openSrc').onchange=()=>{if(S.mode==='openings')startOpenings()};
$('#openMode').onchange=()=>{setOpenCtrlCollapsed(false);updateOpenModeUI();if(S.mode==='openings')startOpenings()};
$('#keepBothArrows').onchange=()=>{if(S.mode==='openings')draw()};
$('#openShowBetter').onchange=()=>{if(S.mode==='openings')draw()};
$('#studyMode').onchange=()=>{
 if(S.mode==='openings'&&S.open&&S.open.study){
  if(S.open.preview){draw();return}
  /* Zmiana trybu (Nauka/Standard/Quiz) wymaga świeżego stanu rozdziału — inaczej quiz nie ma kolejki błędów ani licznika */
  if(STUDY.chapters&&STUDY.chapters[STUDY.activeIndex]&&S.open.studyChapter){startStudyChapter(STUDY.activeIndex);return}
  S.open.hintStep=0;S.open.ideaArrows=null;draw();
 }
};
/* Przycisk „Pokaż i zagraj ten ruch” (Tryb Nauki) — na dole planszy w miejscu dawnej notacji */
function doStudyLearnNext(){
 const o=S.open;if(S.mode!=='openings'||!o||!o.study||o.busy||o.finished)return;
 const exp=expectedStudyMove(o);if(!exp||exp.color!==o.col)return;
 studyUserMove(o,{from:exp.from,to:exp.to,promotion:exp.promotion||undefined});
}
if($('#trainActionBar'))$('#trainActionBar').onclick=e=>{
 if(e.target.closest('#studyLearnNext'))doStudyLearnNext();
};
/* Wskazówka trenera: kolejne kliknięcia → figura → pole → ruch + strzałki → ukrycie */
if($('#studyCoach'))$('#studyCoach').onclick=e=>{
 const sc=e.target.closest('#studyStartCourseBtn');if(sc){const o=S.open;if(o&&o.preview&&STUDY.chapters&&STUDY.chapters[STUDY.activeIndex])startStudyChapter(STUDY.activeIndex);return}
 const rc=e.target.closest('[data-rel-course]');if(rc){loadOpeningsDbEntry(rc.dataset.relCourse,{fromFinished:true});return}
 const rch=e.target.closest('[data-rel-chapter]');if(rch){const idx=+rch.dataset.relChapter;if(STUDY.chapters[idx])startStudyChapter(idx);return}
 const ln=e.target.closest('#studyLearnNext');
 if(ln){doStudyLearnNext();return}
 const b=e.target.closest('#studyHintBtn');if(!b)return;
 const o=S.open;if(S.mode!=='openings'||!o||!o.study||studyMode()==='quiz')return;
 o.hintStep=((o.hintStep||0)+1)%4;
 o.ideaArrows=(o.hintStep>=3)?buildIdeaArrows(o):null;
 draw();
};
$('#studySearchBtn').onclick=()=>searchLichessStudies($('#studySearch').value);
$('#studySearch').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchLichessStudies(e.currentTarget.value)}});
$('#studyLoadBtn').onclick=()=>loadLichessStudy($('#studyUrl').value);
$('#studyUrl').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();loadLichessStudy(e.currentTarget.value)}});
if($('#openPgnLoadBtn'))$('#openPgnLoadBtn').onclick=()=>loadOwnPgnCourse();
updateOpenModeUI();
/* Przełącznik podpowiedzi książkowych: brązowe strzałki 1–3 + panel #pop z opisem przejść debiutowych */
$('#showBookB').onclick=()=>{
 if(S.mode!=='openings'||!S.open)return;
 S.open.showBook=!S.open.showBook;
 const sb=$('#showBookB');if(sb)sb.classList.toggle('pri',S.open.showBook);
 S.prev=null;
 draw();
};


/* =====================================================================
   Trener AI: kontekst z silnika, tryb offline, opcjonalne API
   ===================================================================== */
const AI_DEFAULTS={openai:'gpt-4o-mini',anthropic:'claude-sonnet-4-5',gemini:'gemini-3-flash-preview'};
const AI_NAMES={openai:'OpenAI',anthropic:'Anthropic',gemini:'Google Gemini'};
const AI={log:[],busy:false};
let GEMINI_MODELS=[],geminiRefreshTimer=null,geminiLastKeyValue='';
function aiLoad(){let c={};try{c=JSON.parse(keyStore().get('tp_ai_cfg','{}')||'{}')}catch(e){}return{provider:AI_DEFAULTS[c.provider]?c.provider:'openai',model:c.model||'',key:c.key||''}}
function aiSaveCfg(c){try{keyStore().set('tp_ai_cfg',JSON.stringify(c))}catch(e){}}
function aiCfg(){const prov=$('#aiProv').value;return{provider:prov,model:$('#aiModel').value.trim()||AI_DEFAULTS[prov],key:$('#aiKey').value.trim()}}
function aiModeLabel(){
 const c=aiCfg(),el=$('#aiMode');if(!el)return;
 el.textContent=c.key?`Tryb: ${AI_NAMES[c.provider]} (${c.model}) — klucz zapisany ${keysRemembered()?'trwale na tym urządzeniu':'tylko do zamknięcia karty'}.`:'Tryb: lokalny asystent (offline) — bez klucza API. Kliknij gotowe pytanie lub wpisz własne.';
}
function aiPersist(){aiSaveCfg(aiCfg());aiModeLabel()}
function setAiModelsList(list){
 const dl=$('#aiModelsList');if(!dl)return;
 dl.innerHTML='';
 (list||[]).forEach(name=>{const o=document.createElement('option');o.value=name;dl.appendChild(o)});
}
/* Pobranie aktualnej listy modeli Gemini (GET /v1beta/models) i uzupełnienie <datalist id="aiModelsList"> */
async function refreshGeminiModels(key){
 const k=(key||'').trim();
 if(!k){GEMINI_MODELS=[];setAiModelsList([]);return []}
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models',{method:'GET',headers:{'x-goog-api-key':k}});
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error((j.error&&j.error.message)||('HTTP '+r.status));
 const names=[],seen=new Set();
 (Array.isArray(j.models)?j.models:[]).forEach(m=>{
  const methods=Array.isArray(m.supportedGenerationMethods)?m.supportedGenerationMethods:[];
  if(!methods.includes('generateContent'))return;
  const name=String(m.name||'').replace(/^models\//,'');
  if(!name)return;
  const low=name.toLowerCase();
  if(/embedding|imagen|veo|tts|audio/.test(low))return;
  if(seen.has(name))return;
  seen.add(name);names.push(name);
 });
 GEMINI_MODELS=names;setAiModelsList(names);
 return names;
}
function geminiModelsKey(){return $('#aiProv').value==='gemini'?$('#aiKey').value.trim():''}
function refreshGeminiModelsNow(){
 if(geminiRefreshTimer){clearTimeout(geminiRefreshTimer);geminiRefreshTimer=null}
 const k=geminiModelsKey();
 if(!k){GEMINI_MODELS=[];setAiModelsList([]);return Promise.resolve([])}
 return refreshGeminiModels(k);
}
function scheduleGeminiModelsRefresh(delay=350){
 if(geminiRefreshTimer){clearTimeout(geminiRefreshTimer);geminiRefreshTimer=null}
 const k=geminiModelsKey();
 if(!k){GEMINI_MODELS=[];setAiModelsList([]);return}
 geminiRefreshTimer=setTimeout(()=>{geminiRefreshTimer=null;if(geminiModelsKey()===k)refreshGeminiModels(k).catch(()=>{})},delay);
}
(function initAI(){
 const c=aiLoad();
 $('#aiProv').value=c.provider;$('#aiModel').value=c.model||AI_DEFAULTS[c.provider];$('#aiModel').placeholder=AI_DEFAULTS[c.provider];$('#aiKey').value=c.key;
 geminiLastKeyValue=c.key.trim();
 $('#aiProv').onchange=()=>{
  const p=$('#aiProv').value,cur=$('#aiModel').value.trim();
  if(!cur||Object.values(AI_DEFAULTS).includes(cur))$('#aiModel').value=AI_DEFAULTS[p];
  $('#aiModel').placeholder=AI_DEFAULTS[p];
  if(geminiRefreshTimer){clearTimeout(geminiRefreshTimer);geminiRefreshTimer=null}
  if(p==='gemini'){refreshGeminiModelsNow().catch(()=>{})}
  else{GEMINI_MODELS=[];setAiModelsList([])}
  aiPersist();
 };
 $('#aiModel').onchange=aiPersist;
 $('#aiKey').onchange=()=>{geminiLastKeyValue=$('#aiKey').value.trim();aiPersist();if($('#aiProv').value==='gemini')refreshGeminiModelsNow().catch(()=>{})};
 $('#aiKey').oninput=()=>{
  const k=$('#aiKey').value.trim(),prev=geminiLastKeyValue;
  const bulk=Math.abs(k.length-prev.length)>5; /* wklejenie / usunięcie całego klucza -> odśwież od razu */
  geminiLastKeyValue=k;
  aiPersist();
  if(bulk)refreshGeminiModelsNow().catch(()=>{});else scheduleGeminiModelsRefresh(350);
 };
 $('#aiSave').onclick=()=>{
  aiPersist();if($('#aiProv').value==='gemini')refreshGeminiModelsNow().catch(()=>{});
  const saved=keysRemembered()?'Zapisano — klucz jest przechowywany na tym urządzeniu i przetrwa aktualizacje aplikacji.':'Zapisano — klucz jest przechowywany tylko do zamknięcia karty.';
  const msg=$('#aiProv').value==='anthropic'?'Zapisano — klucz Anthropic jest wysyłany z przeglądarki bezpośrednio do api.anthropic.com.':saved;
  $('#aiCfgMsg').textContent=msg;
  setTimeout(()=>{const m=$('#aiCfgMsg');if(m)m.textContent=''},3500);
 };
 $('#aiClear').onclick=()=>{
  if(geminiRefreshTimer){clearTimeout(geminiRefreshTimer);geminiRefreshTimer=null}
  geminiLastKeyValue='';$('#aiKey').value='';GEMINI_MODELS=[];setAiModelsList([]);aiPersist();$('#aiCfgMsg').textContent='Klucz usunięty — tryb offline.';
  setTimeout(()=>{const m=$('#aiCfgMsg');if(m)m.textContent=''},2500);
 };
 $('#aiForm').onsubmit=e=>{e.preventDefault();const q=$('#aiQ').value.trim();if(!q)return;$('#aiQ').value='';askAI(q)};
 $('#aiQuick').onclick=e=>{const b=e.target.closest('button[data-q]');if(b)askAI(b.dataset.q)};
 $('#aiReset').onclick=()=>{if(AI.busy)return;AI.log=[];renderAI()};
 aiModeLabel();renderAI();
 if(c.provider==='gemini'&&c.key)refreshGeminiModelsNow().catch(()=>{});
})();
async function getEvalForPosition(fen){
 const g=new Chess(fen);
 const term=()=>{if(g.in_checkmate())return{cp:g.turn()=='w'?-10000:10000,pv:[],src:'mat'};if(g.game_over())return{cp:0,pv:[],src:'remis'};return null};
 if(S.mode=='view'||(S.mode=='retry'&&!S.retry.done)){
  const i=S.mode=='retry'?S.retry.list[S.retry.pos]:S.ply,a=S.ana[i];
  if(a&&a.lines&&a.lines.length)return{cp:a.cp,pv:a.lines[0].pv,src:'analiza partii',depth:S.D};
  if(a&&(!a.lines||!a.lines.length)){const t=term();if(t)return t}
 }
 if(S.mode=='play'&&PL.evalFen===fen&&PL.pv)return{cp:PL.cp,pv:PL.pv,src:'silnik na żywo',depth:10};
 const t=term();if(t)return t;
 if(S.quick[fen])return S.quick[fen];
 const e=await getMainEngine();if(!e)return null;
 const r=await run(fen,{depth:10,opts:OFF},e);
 if(!r.lines||!r.lines.length)return null;
 const cur=new Chess(fen);
 if(cur.in_checkmate()){const q={cp:cur.turn()=='w'?-10000:10000,pv:[],src:'szybka ocena silnika',depth:10};S.quick[fen]=q;capCache(S.quick);return q}
 const q={cp:r.lines[0].cp,pv:r.lines[0].pv,src:'szybka ocena silnika',depth:10};S.quick[fen]=q;capCache(S.quick);return q;
}
async function buildSnapshot(){
 const fen=curFen()||START,parts=fen.split(' '),turn=parts[1];
 const modeLabel=S.mode=='play'?'Trening (gra)':S.mode=='retry'?'Powtórka mojego błędu':S.mode==='openings'?'Trening otwarć (książkowe)':'Przeglądanie partii';
 let histSan,last=null;
 if(S.mode=='play'){
  const h=(PL&&Array.isArray(PL.hist))?PL.hist:[];
  histSan=h.map(m=>m.san);
  if(h.length){const idx=h.length-1;last={idx,fenBefore:PL.fens[PL.fens.length-2],mv:h[idx],cls:null,afterFen:P.fen(),afterAna:null}}
 }else if(S.mode=='retry'){
  const r=S.retry,i=r.list[r.pos];histSan=S.moves.slice(0,i).map(m=>m.san);
  last={idx:i,fenBefore:S.fens[i],mv:S.moves[i],cls:S.cls[i],afterFen:S.fens[i+1],afterAna:S.ana[i+1]||null};
 }else if(S.mode=='openings'){
  const o=S.open;histSan=o?o.moves.map(m=>m.san):[];
  if(o&&o.moves.length){
   const idx=o.moves.length-1,lm=o.moves[idx];
   /* Błąd z o.lesson trafia do last.cls (zamiast null), by Trener AI mógł go opisać */
   let cls=null;
   if(o.lesson)cls={c:o.lesson.study?'mistake':(o.lesson.loss>=20?'blunder':o.lesson.loss>=10?'mistake':'inaccuracy'),loss:o.lesson.loss||0,book:false,lessonError:true};
   last={idx,fenBefore:o.fens[o.fens.length-2]||START,mv:{...lm},cls,afterFen:o.fens[o.fens.length-1],afterAna:null};
  }
 }else{
  histSan=S.moves.slice(0,S.ply).map(m=>m.san);
  if(S.ply>0){const idx=S.ply-1;last={idx,fenBefore:S.fens[idx],mv:S.moves[idx],cls:S.cls[idx]||null,afterFen:S.fens[idx+1],afterAna:S.ana[idx+1]||null}}
 }
 const hideSolution=S.mode=='retry'&&!S.retry.done&&!S.retry.show;
 /* Pełny kontekst otwarć dla Trenera AI (tryb openings): ECO + nazwa, rozdział kursu,
    komentarz autora z PGN ({}), oczekiwany ruch teoretyczny/kursowy i opis błędu o.lesson */
 let openingCtx=null;
 if(S.mode==='openings'&&S.open){
  const o=S.open;
  const op=o.opening||ecoOfflineLookup(o.moves,null,o.baseFen)||null;
  const ch=o.studyChapter||null;
  const exp=expectedStudyMove(o);
  const lm=o.moves.length?o.moves[o.moves.length-1]:null;
  const L0=o.lesson||null;
  openingCtx={
   eco:op&&op.eco?op.eco:'',
   openingName:op&&op.name?op.name:null,
   studyName:(o.study&&STUDY&&STUDY.name)?STUDY.name:null,
   chapterName:ch?ch.name:null,
   authorComment:(lm&&lm.comment)?lm.comment:null,
   expectedUci:exp?(exp.from+exp.to+(exp.promotion||'')):null,
   expectedSan:exp?exp.san:null,
   expectedComment:exp&&exp.comment?exp.comment:null,
   lesson:L0?{san:L0.san,bestSan:L0.bestSan||null,whyMove:L0.whyMove||'',whyReply:L0.whyReply||'',refuteSan:L0.refuteSan||'',pvText:L0.pvText||'',loss:L0.loss||0,cpBefore:L0.cpBefore!=null?L0.cpBefore:null,cpAfter:L0.cpAfter!=null?L0.cpAfter:null,continued:!!L0.continued,study:!!L0.study}:null
  };
 }
 const ev=await getEvalForPosition(fen);
 const pvUci=(ev&&ev.pv)||[],pvS=pvSan(fen,pvUci,12);
 const lastInfo=last?info(last.fenBefore,last.mv):null;
 const pvInfo=pvUci[0]?infoFromUci(fen,pvUci[0]):null;
 const ts=threatSummary(fen);
 const histText=histSan.length?(histSan.length>24?movesTextFrom(histSan,histSan.length-24):movesTextFrom(histSan,0)):'(brak)';
 const myCol=((S.mode=='play'?PL.uc:S.mode=='openings'&&S.open?S.open.col:S.uc)=='w')?'białe':'czarne';
 const snap={fen,turn,mode:S.mode,modeLabel,myColor:myCol,histSan,histText,ev,pvUci,pvSan:pvS,last,lastInfo,pvInfo,threats:ts,lastLabel:last?moveLabel(last.idx,last.mv.san):null,hideSolution,reply:null,opening:S.opening||null,openingCtx};
 snap.reply=last?replyInfo({afterFen:last.afterFen,afterAna:last.afterAna}):null;
 return snap;
}
function snapshotToContext(s){
 const L=[];
 L.push('=== KONTEKST Z APLIKACJI (dane z silnika Stockfish i detektora taktycznego) ===');
 L.push(`Tryb: ${s.modeLabel}; kolor gracza: ${s.myColor}; ruch: ${s.turn=='w'?'białe':'czarne'}`);
 L.push(`FEN: ${s.fen}`);
 L.push(`Ostatnie ruchy (SAN): ${s.histText}`);
 /* Kontekst otwarć: ECO + nazwa, rozdział kursu, komentarz autora z PGN ({}),
    oczekiwany ruch teoretyczny/kursowy i opis błędu z o.lesson */
 if(s.openingCtx){
  const oc=s.openingCtx;
  if(oc.openingName)L.push(`Otwarcie: ${oc.eco?oc.eco+' — ':''}${oc.openingName}`);
  if(oc.studyName||oc.chapterName)L.push(`Kurs Lichess: ${oc.studyName||'Studium'}${oc.chapterName?` — rozdział „${oc.chapterName}”`:''}`);
  if(oc.authorComment)L.push(`Komentarz autora z PGN ({}): ${oc.authorComment}`);
  if(oc.expectedSan)L.push(`Oczekiwany ruch teoretyczny/kursowy: ${plSan(oc.expectedSan)}${oc.expectedComment?` (komentarz autora: ${oc.expectedComment})`:''}`);
  if(oc.lesson){
   const ls=oc.lesson;
   L.push(`Błąd w treningu otwarć (o.lesson): zagrano ${plSan(ls.san)} — ${ls.whyMove||'osłabia pozycję'}${ls.loss?` (strata ok. ${ls.loss.toFixed(1)}% szans)`:''}. Najlepszy ruch: ${ls.bestSan||'—'}${ls.refuteSan?`; kara przeciwnika: ${plSan(ls.refuteSan)}${ls.whyReply?` (${ls.whyReply})`:''}`:''}${ls.study?' — ruch spoza linii kursu':''}.`);
  }
 }else if(s.opening&&s.opening.name){
  L.push(`Otwarcie: ${s.opening.eco?s.opening.eco+' — ':''}${s.opening.name}`);
 }
 L.push(`Ocena Stockfisha: ${formatEval(s.ev&&s.ev.cp)}${s.ev?` [źródło: ${s.ev.src}${s.ev.depth?', głębokość '+s.ev.depth:''}]`:' [brak oceny silnika]'}`);
 L.push(`Najlepszy wariant PV (SAN): ${s.pvSan.length?lineText(s.pvSan,s.fen,12):'(brak)'}`);
 if(s.hideSolution)L.push('Tryb powtórki błędu (rozwiązanie nieodkryte): użyj PV do analizy, ale NIE podawaj najlepszego ruchu wprost, chyba że użytkownik wyraźnie poprosi o rozwiązanie.');
 if(s.last){
  const c=s.last.cls;
  let cd='';
  /* Dla błędów kursu (o.lesson.study) klasyfikacja liczbową jest pomijana — opis daje sekcja o.lesson */
  if(c&&!(c.lessonError&&s.openingCtx&&s.openingCtx.lesson&&s.openingCtx.lesson.study)){
   const what=c.c==='book'?'ruch z teorii otwarcia (Lichess)':c.c==='brilliant'?'poświęcenie figury z utrzymaniem lub zdobyciem przewagi >= +1.50':c.c==='only'?`jedyny dobry ruch (drugi wybór silnika traci ok. ${c.gap.toFixed(0)}% szans)`:(c.c==='best'?'najlepszy wybór silnika':`strata ok. ${c.loss.toFixed(1)}% szans${c.missed?(c.stillClear?'; przeoczenie mata, ale przewaga >= +2.00 pozostaje':'; przeoczenie mata'):''}`);
   cd=` — ${CL[c.c][1]} (ikona ${CL[c.c][0]}), ${what}`;
  }
  L.push(`Ostatni ruch: ${s.lastLabel}${cd}`);
  L.push(`info() po ostatnim ruchu: ${infoText(s.lastInfo)}`);
  if(s.reply&&s.reply.san)L.push(`Najlepsza odpowiedź przeciwnika po ostatnim ruchu: ${lineText(s.reply.arr,s.last.afterFen,6)}`);
 }
 if(s.pvSan.length)L.push(`info() po ruchu z PV (${plSan(s.pvSan[0])}): ${infoText(s.pvInfo)}`);
 L.push(`Zagrożenia w bieżącej pozycji (detektor): ${threatsSentence(s.fen)}`);
 if(s.mode=='retry')L.push(s.hideSolution?'Tryb powtórki błędu: wyjaśnij, dlaczego zagrany w partii ruch był zły i na co uważać — nie zdradzaj rozwiązania bez wyraźnej prośby.':'Tryb powtórki błędu: użytkownik znalazł już rozwiązanie.');
 L.push('=== KONIEC KONTEKSTU ===');
 return L.join('\n');
}
function aiSystemPrompt(ctx){
 return `Jesteś „Trener AI” w aplikacji do analizy partii szachowych. Odpowiadasz po polsku, konkretnie i przystępnie (zwykle 4–8 zdań lub krótka lista). Opieraj się WYŁĄCZNIE na danych z kontekstu poniżej (ocena i wariant PV Stockfisha, wyniki detektora taktycznego info(), FEN, historia ruchów, a w treningu otwarć także sekcja z otwarciem: kod ECO, nazwa debiutu, rozdział kursu, komentarz autora z PGN, oczekiwany ruch teoretyczny/kursowy i opis błędu). Nie wymyślaj ruchów ani ocen, których nie ma w kontekście. Stosuj notację szachową (możesz używać polskich liter figur: S=skoczek, G=goniec, W=wieża, H=hetman). Gdy użytkownik pyta o plan, oprzyj go na wariancie PV i wskaż konkretne pola i figury. Gdy pyta, dlaczego ruch jest błędem, porównaj ocenę przed i po ruchu oraz wskaż zagrożenia z info(). W treningu otwarć uwzględniaj komentarz autora kursu i oczekiwany ruch teoretyczny, ale nie zdradzaj gotowego rozwiązania w Testach Wiedzy. Możesz formatować odpowiedź pogrubieniami (**tekst**) i listami punktowanymi.\n\n${ctx}`;
}
const AI_LOG_MAX=50;
function aiLogPush(entry){
 AI.log.push(entry);
 if(AI.log.length>AI_LOG_MAX)AI.log.splice(0,AI.log.length-AI_LOG_MAX);
 return entry;
}
/* Historia rozmowy do API: pomija wpisy pending/error oraz bieżące pytanie użytkownika (ostatnie w AI.log); najwyżej 10 ostatnich */
function buildChatHistory(){
 const clean=(AI.log||[]).filter(m=>m&&!m.pending&&!m.error&&(m.role==='user'||m.role==='assistant')&&typeof m.text==='string'&&m.text.trim()!=='');
 if(clean.length&&clean[clean.length-1].role==='user')clean.pop();
 return clean.slice(-10).map(m=>({role:m.role,content:m.text}));
}
/* Gemini wymaga naprzemiennych ról user/model i historii zaczynającej się od user; kolejne tury tej samej roli są scalane */
function buildGeminiContents(history,currentQ){
 const out=[];
 const push=(role,text)=>{
  if(!text)return;
  if(out.length&&out[out.length-1].role===role)out[out.length-1].parts[0].text+='\n\n'+text;
  else out.push({role,parts:[{text}]});
 };
 (history||[]).forEach(m=>push(m.role==='assistant'?'model':'user',m.content));
 push('user',currentQ);
 while(out.length&&out[0].role!=='user')out.shift();
 if(!out.length)out.push({role:'user',parts:[{text:currentQ}]});
 return out;
}
async function callLLM(cfg,sys,q){
 const key=cfg.key;let model=cfg.model;
 const history=buildChatHistory();
 /* Nagłówek z aktualnym FEN na początku bieżącego pytania (gdy askAI() go jeszcze nie dodało) */
 if(typeof q==='string'&&!/^\[Aktualny stan planszy: FEN /.test(q))q=`[Aktualny stan planszy: FEN ${curFen()}]\n\n${q}`;
 if(cfg.provider=='openai'){
  const messages=[{role:'system',content:sys},...history.map(m=>({role:m.role,content:m.content})),{role:'user',content:q}];
  const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model,messages,temperature:0.3,max_tokens:900})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error&&j.error.message?j.error.message:'HTTP '+r.status);
  const t=j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;if(!t)throw new Error('Pusta odpowiedź modelu.');
  return t.trim();
 }
 if(cfg.provider=='anthropic'){
  const messages=[...history.map(m=>({role:m.role,content:m.content})),{role:'user',content:q}];
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:900,temperature:0.3,system:sys,messages})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error&&j.error.message?j.error.message:'HTTP '+r.status);
  const t=(j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n');if(!t)throw new Error('Pusta odpowiedź modelu.');
  return t.trim();
 }
 if(cfg.provider=='gemini'){
  const contents=buildGeminiContents(history,q);
  const send=async m=>{
   const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(m)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({system_instruction:{parts:[{text:sys}]},contents,generationConfig:{temperature:0.3,maxOutputTokens:2048,thinkingConfig:{thinkingBudget:0}}})});
   const j=await r.json().catch(()=>({}));
   return{r,j};
  };
  let {r,j}=await send(model);
  const failed=()=>!r.ok||!!(j&&j.error);
  const msgLow=()=>String((j&&j.error&&j.error.message)||'').toLowerCase();
  /* Wycofany model (404 / no longer supported / not found / not supported for generateContent): auto-fallback i ponowienie */
  if(failed()&&(r.status===404||/no longer supported|not found|not supported for generatecontent/.test(msgLow()))){
   let list=[];
   try{list=await refreshGeminiModels(key)}catch(e){}
   const next=(list.find(n=>/flash/i.test(n)))||(list.find(n=>/^gemini-/i.test(n)))||'';
   if(next){
    model=next;cfg.model=next;
    const mi=$('#aiModel');if(mi)mi.value=next;
    try{aiPersist()}catch(e){}
    ({r,j}=await send(model));
   }
  }
  if(failed()){
   const msg=(j&&j.error&&j.error.message)||('HTTP '+r.status);
   const low=msg.toLowerCase();
   const err=new Error(msg);
   err.status=r.status;err.provider='gemini';err.model=model;
   if(r.status===404||/no longer supported|not found|not supported for generatecontent/.test(low))err.code='model_unavailable';
   if(r.status===429||/resource_exhausted|quota|rate limit/.test(low)){err.code='rate_limit';err.rateLimit=true;}
   throw err;
  }
  const c=(j.candidates||[])[0]||{},parts=(c.content&&c.content.parts)||[],t=parts.map(p=>p.text||'').join('').trim();
  if(!t)throw new Error('Pusta odpowiedź modelu (być może zablokowana przez filtry bezpieczeństwa).');
  return t;
 }
 throw new Error('Nieznany dostawca API.');
}
/* ----- Lokalny asystent offline (bez klucza API) ----- */
function localExplainMove(snap){
 const L=[];
 L.push(`**Ocena pozycji:** ${formatEval(snap.ev&&snap.ev.cp)}.`);
 if(snap.mode=='retry'&&snap.last){
  const c=snap.last.cls,li=snap.lastInfo,rep=snap.reply;
  L.push(`**W partii zagrałeś ${snap.lastLabel}** — ${CL[c.c][0]} ${CL[c.c][1]} (strata ok. ${c.loss.toFixed(0)}% szans${c.missed?', przeoczenie mata':''}).`);
  L.push(li&&li.t.length?`**Co poszło nie tak:** ${li.t.join('; ')}.`:'**Co poszło nie tak:** ruch nie tworzy bezpośredniego zagrożenia, ale trwale psuje pozycję (aktywność figur, struktura pionów, bezpieczeństwo króla).');
  if(rep&&rep.san){
   let s=`**Kara ze strony przeciwnika:** mógł odpowiedzieć ${lineText(rep.arr,snap.last.afterFen,5)}`;
   if(rep.vm&&rep.vm.captured)s+=` — zabiera ${NM[rep.vm.captured]} z pola ${rep.vm.to}`;
   L.push(s+'.');
  }
  if(!snap.hideSolution&&snap.pvSan.length)L.push(`**Lepszy wybór:** ${lineText(snap.pvSan.slice(0,5),snap.fen,5)}.`);
  else L.push('**Wskazówka:** w trybie powtórki nie zdradzam od razu rozwiązania. Sprawdź, które figury przeciwnika są niebronione i czy możesz poprawić ustawienie swojej najbardziej pasywnej figury.');
  return L.join('\n');
 }
 if(snap.last){
  const c=snap.last.cls,li=snap.lastInfo,color=snap.last.mv.color||'w';
  L.push(`**Ostatni ruch:** ${snap.lastLabel} (${color=='w'?'białe':'czarne'}).`);
  if(c){
   const extra=c.c==='book'?' — ruch z teorii otwarcia (Lichess)'
    :c.c==='brilliant'?' — poświęcenie figury z utrzymaniem lub zdobyciem wyraźnej przewagi'
    :c.c==='only'?` — jedyny dobry ruch (drugi wybór silnika traci ok. ${c.gap.toFixed(0)}% szans)`
    :c.c==='best'?' — ruch zgadza się z pierwszym wyborem silnika'
    :` — strata ok. ${c.loss.toFixed(1)}% szans na wygraną${c.missed?(c.stillClear?' (przeoczenie mata, przewaga nadal wyraźna)':' (przeoczenie mata)'):''}`;
   L.push(`**Klasyfikacja:** ${CL[c.c][0]} ${CL[c.c][1]}${extra}.`);
  }
  L.push(li&&li.t.length?`**Co robi ten ruch (info):** ${li.t.join('; ')}.`:'**Co robi ten ruch (info):** brak bezpośrednich ataków, obron, widełek czy wiązań — to ruch pozycyjny.');
  const oppMove=color!==snap.turn,pvWhy=snap.pvInfo&&snap.pvInfo.t.length?snap.pvInfo.t.join('; '):'poprawia ustawienie figur i ogranicza kontrgrę przeciwnika';
  const engineTop=!!(c&&['best','brilliant','only'].includes(c.c));
  if(snap.pvSan.length&&oppMove){
   L.push(`**Najlepsza odpowiedź (PV):** ${lineText(snap.pvSan.slice(0,6),snap.fen,6)} — ${pvWhy}.`);
  }else if(snap.pvSan.length&&!engineTop){
   L.push(`**Dlaczego silnik woli ${lineText(snap.pvSan.slice(0,1),snap.fen,1)}:** ${pvWhy} — wariant: ${lineText(snap.pvSan.slice(0,6),snap.fen,6)}.`);
  }else if(snap.pvSan.length)L.push(`**Kontynuacja z PV:** ${lineText(snap.pvSan.slice(0,6),snap.fen,6)}.`);
  if(!oppMove&&snap.reply&&snap.reply.san&&snap.mode=='view')L.push(`**Czego pilnować dalej:** przeciwnik może odpowiedzieć ${lineText(snap.reply.arr,snap.last.afterFen,4)}.`);
 }else{
  L.push('**Brak ostatniego ruchu w tej pozycji.**');
  if(snap.pvSan.length)L.push(`Silnik proponuje ${lineText(snap.pvSan.slice(0,6),snap.fen,6)}.`);
  if(snap.pvInfo&&snap.pvInfo.t.length)L.push(`**Pomysł ruchu:** ${snap.pvInfo.t.join('; ')}.`);
 }
 L.push(threatsSentence(snap.fen));
 return L.join('\n');
}
function localPlan(snap){
 const L=[];L.push(`**Ocena pozycji:** ${formatEval(snap.ev&&snap.ev.cp)}.`);
 const side=snap.turn=='w'?'białych':'czarnych';
 if(snap.hideSolution){
  L.push(`**Plan dla ${side} (tryb powtórki):** nie podaję gotowego ruchu, żeby nie psuć ćwiczenia.`);
  if(snap.lastInfo&&snap.lastInfo.t.length)L.push(`- Najpierw usuń skutki ostatniego ruchu: ${snap.lastInfo.t.join('; ')}.`);
  if(snap.reply&&snap.reply.san)L.push(`- Uwaga na odpowiedź przeciwnika: ${lineText(snap.reply.arr.slice(0,4),snap.last.afterFen,4)}.`);
  L.push(`- ${threatsSentence(snap.fen)}`);
  return L.join('\n');
 }
 if(!snap.pvSan.length){L.push('Brak wariantu PV (silnik nie zwrócił oceny) — uruchom „Analizuj partię” lub spróbuj ponownie.');L.push(threatsSentence(snap.fen));return L.join('\n')}
 L.push(`**Ruch, od którego zaczyna się plan silnika:** ${lineText(snap.pvSan.slice(0,1),snap.fen,1)}.`);
 L.push(`**Główny wariant (PV):** ${lineText(snap.pvSan.slice(0,9),snap.fen,9)}.`);
 if(snap.pvInfo&&snap.pvInfo.t.length)L.push(`**Co daje ten ruch (info):** ${snap.pvInfo.t.join('; ')}.`);
 else L.push('**Co daje ten ruch:** poprawia ustawienie figur i przygotowuje dalszą grę bez natychmiastowych zagrożeń taktycznych.');
 if(snap.pvSan.length>1)L.push(`**Czego oczekiwać:** przeciwnik najprawdopodobniej odpowie ${plSan(snap.pvSan[1])}; dalsza część wariantu jest w PV powyżej.`);
 L.push(threatsSentence(snap.fen));
 return L.join('\n');
}
function localThreats(snap){
 const L=[];L.push(`**Ocena pozycji:** ${formatEval(snap.ev&&snap.ev.cp)}.`);
 if(snap.last){
  const li=snap.lastInfo;
  L.push(`**Skutki ostatniego ruchu (${snap.lastLabel}):** ${li&&li.t.length?li.t.join('; '):'brak bezpośrednich zagrożeń — ruch pozycyjny'}.`);
  if(snap.reply&&snap.reply.san)L.push(`**Najlepsza odpowiedź przeciwnika:** ${lineText(snap.reply.arr.slice(0,5),snap.last.afterFen,5)}${snap.reply.vm&&snap.reply.vm.captured?` (zabiera ${NM[snap.reply.vm.captured]} z pola ${snap.reply.vm.to})`:''}.`);
 }
 L.push(`**${threatsSentence(snap.fen)}**`);
 if(snap.threats.items.length)L.push('Najgroźniejsze pola: '+snap.threats.items.slice(0,4).map(it=>`${it.to} (${NM[it.target]})`).join(', ')+'.');
 if(!snap.hideSolution&&snap.pvSan.length>1)L.push(`**Po ruchu silnika (${lineText(snap.pvSan.slice(0,2),snap.fen,2)}):** ${snap.pvInfo&&snap.pvInfo.t.length?snap.pvInfo.t.join('; '):'ruch bez natychmiastowych zagrożeń'}.`);
 return L.join('\n');
}
function offlineAnswer(q,snap){
 const s=(q||'').toLowerCase();
 if(/plan|strateg|pomysł|pomysl|jak grać|jak grac/.test(s))return localPlan(snap);
 if(/grozi|zagro|atak|obron|broń|bron|takt|wideł|widel|wiązan|wiazan|szach|mat\b/.test(s))return localThreats(snap);
 return localExplainMove(snap);
}
function mdToHtml(s,baseFen){
 const lines=String(s==null?'':s).split(/\r?\n/);let html='',inList=false;
 for(const rawLine of lines){
  const isHeading=/^#{1,4}\s+/.test(rawLine),isList=/^\s*[-•]\s+/.test(rawLine);
  let content=rawLine;
  if(isList)content=rawLine.replace(/^\s*[-•]\s+/,'');
  else if(isHeading)content=rawLine.replace(/^#{1,4}\s+/,'');
  let line=renderInteractiveMoves(content,baseFen);
  line=line.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>');
  if(isHeading)line=`<b>${line}</b>`;
  if(isList){if(!inList){html+='<ul>';inList=true}html+='<li>'+line+'</li>'}
  else{if(inList){html+='</ul>';inList=false}if(line.trim()!=='')html+='<p>'+line+'</p>'}
 }
 if(inList)html+='</ul>';
 return html||'<p></p>';
}
function renderAI(){
 const box=$('#aiLog');
 if(!AI.log.length){box.innerHTML='<p class="mu small" style="margin:0">Zadaj pytanie o aktualną pozycję — odpowiem na podstawie oceny Stockfisha, wariantu PV (SAN) i analizy taktycznej (ataki, obrony, wiązania).</p>';return}
 box.innerHTML=AI.log.map(m=>{
  if(m.role=='user')return `<div class="ai-msg user"><div class="bub">${esc(m.text).replace(/\n/g,'<br>')}</div></div>`;
  const body=m.pending?esc(m.text):mdToHtml(m.text,m.baseFen||curFen());
  return `<div class="ai-msg assistant${m.error?' err':''}${m.pending?' pending':''}"><div class="bub">${body}${m.meta?`<span class="meta">${esc(m.meta)}</span>`:''}</div></div>`;
 }).join('');
 box.scrollTop=box.scrollHeight;
}
async function askAI(q){
 q=(q||'').trim();if(!q||AI.busy)return;
 AI.busy=true;aiLogPush({role:'user',text:q});const pend=aiLogPush({role:'assistant',text:'Myślę…',pending:true,baseFen:null});
 $('#aiSend').disabled=true;$$('#aiQuick button').forEach(b=>b.disabled=true);renderAI();
 let snap=null;
 try{
  snap=await buildSnapshot();
  pend.baseFen=snap.fen;
  const cfg=aiCfg();
  if(cfg.key){
   const ctx=snapshotToContext(snap),qApi=`[Aktualny stan planszy: FEN ${snap.fen}]\n\n${q}`;
   const ans=await callLLM(cfg,aiSystemPrompt(ctx),qApi);
   pend.pending=false;pend.text=ans;pend.meta=`${AI_NAMES[cfg.provider]} · ${cfg.model} · kontekst: FEN + PV + info()`;
  }else{
   pend.pending=false;pend.text=offlineAnswer(q,snap);pend.meta='lokalny asystent offline (Stockfish + detektor taktyczny)';
  }
 }catch(e){
  pend.pending=false;
  const msg=e&&e.message?e.message:'nieznany błąd';
  const rateLimit=!!(e&&(e.rateLimit||e.code==='rate_limit'||(e.provider==='gemini'&&/resource_exhausted|quota|rate limit|429/i.test(msg))));
  if(rateLimit){
   /* Limit darmowego planu Gemini (429): jasny komunikat + automatyczna odpowiedź lokalnego asystenta */
   pend.error=false;
   let off='';
   if(snap){try{off=offlineAnswer(q,snap)}catch(_){}}
   pend.text=`**⏳ Chwilowy limit darmowego planu API Gemini** — API zgłosiło przekroczenie limitu zapytań (429 / quota). Odczekaj chwilę i spróbuj ponownie.\n\n---\n**Odpowiedź lokalnego asystenta (offline):**\n\n${off||'Brak danych do odpowiedzi offline.'}`;
   pend.meta='limit API Gemini (429) — odpowiedź lokalnego asystenta offline';
  }else{
   pend.error=true;
   let off='';
   if(snap){try{off='\n\n---\n**Odpowiedź lokalnego asystenta (offline):**\n\n'+offlineAnswer(q,snap)}catch(_){}}
   pend.text=`**Błąd API:** ${msg} (sprawdź klucz, nazwę modelu i połączenie z internetem).${off}`;
   pend.meta='błąd połączenia z API';
  }
 }
 AI.busy=false;$('#aiSend').disabled=false;$$('#aiQuick button').forEach(b=>b.disabled=false);renderAI();
}

/* =====================================================================
   Interfejs telefonu (≤ 760 px): pasek górny, dolna nawigacja i pełnoekranowe okna zakładek.
   Desktop pozostaje bez zmian (styl tylko w media query max-width:760px).
   ===================================================================== */
function isPhoneUI(){return !!(window.matchMedia&&window.matchMedia('(max-width: 760px)').matches)}
const MUI={screen:null,inited:false,lastTrain:null,reviewView:'home',trainView:'menu',trainMode:null,coach:true,chartHidden:false};
let mOverlayKind=null,mOverlayOwner=null,mOverlayBlockUntil=0,mOverlayReady=false,mOverlayMovesAnchor=null;
function mInfoBtnHtml(kind){return `<button type="button" class="m-info-btn" data-info="${kind}" aria-label="Szczegóły" title="Szczegóły" aria-expanded="false"><span class="mi-emoji" aria-hidden="true">💡</span></button>`}
function mMakeHead(title,withInfo){
 const d=document.createElement('div');d.className='m-head';
 d.innerHTML=`<button type="button" class="m-back" aria-label="Wróć" title="Wróć">←</button><div class="m-title">${esc(title)}</div><div class="m-head-actions">${withInfo?mInfoBtnHtml('train'):''}</div>`;
 d.querySelector('.m-back').onclick=()=>mBack();
 return d;
}
function mobileReviewOverlayHtml(){
 const i=S.ply-1,mv=i>=0?S.moves[i]:null,c=mv&&S.cls[i];
 if(!(mv&&c))return '<div class="m-ov-h"><b>Szczegóły ruchu</b></div><p>Początek partii — naciśnij ▶, aby przejść do pierwszej oceny ruchu.</p>';
 const k=CL[c.c]||CL.good||['','','#888'];
 let why='',more='';try{const ex=explainMove(i,{lazy:true});
  if(ex&&ex.full)more=explainSectionsHtml(ex);
  else why=ex?(ex.fullText||ex.short):'';
 }catch(e){}
 if(!why&&!more)why='Spokojny ruch pozycyjny — poprawia ustawienie figur';
 const fg=c.c==='blunder'||c.c==='brilliant'||c.c==='only'?'#fff':'#14171a';
 let h=`<div class="m-ov-h"><b>${esc(moveLabel(i,mv.san))}</b> <span class="m-rv-tag" style="background:${k[2]};color:${fg}">${esc(k[0])} ${esc(k[1])}</span> <span class="mu">${esc(evalShort(anaCp(S.ana[S.ply])))}</span></div>`;
 h+=(why?`<div class="m-rv-why">${esc(why)}</div>`:'')+more;
 if(c.best&&c.u!==c.best)h+=`<div class="m-ov-better"><b>Lepszy ruch:</b> ${esc(plSan(san(S.fens[i],c.best)))}</div>`;
 return h;
}
function mobileReviewOptsHtml(){
 const hasMoves=!!S.moves.length;
 let over=!hasMoves;try{if(hasMoves&&new Chess(S.fens[S.ply]||START).game_over())over=true}catch(e){}
 return `<div class="m-ov-h"><b>Opcje przeglądu</b></div><div class="m-ov-actions">
  <button type="button" class="m-ov-btn" data-rvopt="export"${hasMoves?'':' disabled'}>⬇ Eksportuj PGN</button>
  <button type="button" class="m-ov-btn" data-rvopt="play"${over?' disabled':''}>♟ Graj od tej pozycji</button>
  <button type="button" class="m-ov-btn" data-rvopt="chart">Pokaż/ukryj wykres</button>
 </div>`;
}
function mobileTrainDetailsHtml(){
 let h='';
 try{
  const o=S.open,r=S.retry;
  if(S.mode==='retry'&&r){
   const i=r.list[r.pos];
   if(i!=null){const ex=retryExplain(i,r.done||r.show);if(ex)h+=`<div class="m-ov-coach">${ex}</div>`}
  }else if(S.mode==='openings'&&o){
   if(o.lesson&&!o.lesson.study){h+=`<div class="m-ov-coach">${openLessonHtml(o.lesson)}</div>`}
   else if(o.study&&o.studyChapter&&o.game){
    const ch=o.studyChapter;
    if(ch.intro||ch.idea||(o.finished&&ch.question)){
     let extra='';
     if(ch.intro)extra+=`<p>${esc(commentDisplay(ch.intro))}</p>`;
     if(ch.idea)extra+=`<p><b>Cel otwarcia:</b> ${esc(commentDisplay(ch.idea))}</p>`;
     if(o.finished&&ch.question)extra+=`<p><b>Pytanie trenera:</b> ${esc(ch.question)}</p>`;
     h+=`<div class="m-ov-coach">${extra}</div>`;
    }
    if(!o.preview&&studyMode()!=='quiz'){
     const exp=expectedStudyMove(o);
     if(exp&&exp.color===o.col&&!o.finished&&!o.busy&&!o.pendingReply&&!o.tried){
      h+=`<div class="m-ov-coach">${studyExpectedExplain(o,exp)}</div>`;
     }
    }
   }
  }
 }catch(e){}
 return h;
}
function mOverlayContent(kind){
 if(kind==='review')return mobileReviewOverlayHtml();
 if(kind==='reviewOpts')return mobileReviewOptsHtml();
 if(!aidsOn())return '';
 const coach=mobileTrainDetailsHtml();
 return (coach?`<div class="m-ov-h"><b>Wyjaśnienie trenera</b></div>${coach}`:'')+turnLogHtml(false);
}
function ensureMOverlay(){
 if(mOverlayReady)return;
 const ov=document.createElement('div');ov.id='mOverlay';ov.hidden=true;ov.setAttribute('role','dialog');document.body.appendChild(ov);
 mOverlayReady=true;
 ov.addEventListener('click',e=>{
  const b=e.target.closest('[data-rvopt]');
  if(b){
   if(b.disabled)return;
   e.preventDefault();e.stopPropagation();
   const act=b.dataset.rvopt;
   if(act==='export'){mOverlayClose();downloadAnnotatedPgn()}
   else if(act==='play'){mOverlayClose();playFromCurrentPosition()}
   else if(act==='chart'){MUI.chartHidden=!MUI.chartHidden;const cw=$('#mRvHome .chartwrap');if(cw)cw.hidden=MUI.chartHidden;mOverlayClose();draw()}
   return;
  }
  if(mOverlayKind==='moves'&&e.target.closest('.mv-peek'))mOverlayClose();
 });
 document.addEventListener('pointerdown',e=>{
  const o=$('#mOverlay');if(!o||o.hidden)return;
  const t=e.target;
  if(o.contains(t))return;
  if(t&&t.closest&&t.closest('.m-info-btn'))return;
  mOverlayClose();
  mOverlayBlockUntil=Date.now()+350;
  e.preventDefault();e.stopPropagation();
 },true);
 document.addEventListener('click',e=>{
  if(mOverlayBlockUntil&&Date.now()<mOverlayBlockUntil){e.preventDefault();e.stopPropagation();}
 },true);
 document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest&&e.target.closest('.m-info-btn');if(!b)return;
  e.preventDefault();e.stopPropagation();
  mOverlayToggle(b.dataset.info||'train',b);
 });
 document.addEventListener('keydown',e=>{
  const o=$('#mOverlay');
  if(e.key==='Escape'&&o&&!o.hidden){e.preventDefault();e.stopPropagation();mOverlayClose();}
 },true);
}
function mOverlayRestoreMoves(){
 if(!mOverlayMovesAnchor)return;
 const body=$('#trainMovesBody');
 if(body&&mOverlayMovesAnchor.parentNode)mOverlayMovesAnchor.parentNode.insertBefore(body,mOverlayMovesAnchor);
 if(mOverlayMovesAnchor.parentNode)mOverlayMovesAnchor.parentNode.removeChild(mOverlayMovesAnchor);
 mOverlayMovesAnchor=null;
}
function mOverlayOpenMoves(btn){
 ensureMOverlay();const ov=$('#mOverlay'),body=$('#trainMovesBody');if(!ov||!body)return;
 if(!ov.hidden&&mOverlayKind==='moves'&&mOverlayOwner===btn){mOverlayClose();return}
 if(mOverlayKind==='moves')mOverlayRestoreMoves();
 renderTrainMoves();
 mOverlayMovesAnchor=document.createComment('trainMovesBody');
 body.parentNode.insertBefore(mOverlayMovesAnchor,body);
 ov.innerHTML='<div class="m-ov-h"><b>Ruchy sesji</b></div>';
 ov.append(body);ov.hidden=false;ov.scrollTop=0;
 mOverlayKind='moves';mOverlayOwner=btn;
 document.querySelectorAll('.m-info-btn').forEach(b=>{const on=b===btn;b.classList.toggle('on',on);b.setAttribute('aria-expanded',String(on))});
}
function mOverlayToggle(kind,btn){
 ensureMOverlay();const ov=$('#mOverlay');
 if(!ov.hidden&&mOverlayKind===kind&&mOverlayOwner===btn){mOverlayClose();return}
 if(mOverlayKind==='moves')mOverlayRestoreMoves();
 mOverlayKind=kind;mOverlayOwner=btn;
 ov.innerHTML=mOverlayContent(kind);ov.hidden=false;ov.scrollTop=0;
 document.querySelectorAll('.m-info-btn').forEach(b=>{const on=b===btn;b.classList.toggle('on',on);b.setAttribute('aria-expanded',String(on))});
}
function mOverlayClose(){
 if(mOverlayKind==='moves')mOverlayRestoreMoves();
 const ov=$('#mOverlay');if(ov){ov.hidden=true;ov.innerHTML='';}
 mOverlayKind=null;mOverlayOwner=null;
 document.querySelectorAll('.m-info-btn').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-expanded','false')});
}
function mOverlayRefresh(){
 const ov=$('#mOverlay');if(!ov||ov.hidden||!mOverlayKind||mOverlayKind==='moves')return;
 const op=captureDetailsOpen(ov),st=ov.scrollTop;
 ov.innerHTML=mOverlayContent(mOverlayKind);
 restoreDetailsOpen(ov,op);ov.scrollTop=st;
}
function updatePhoneTitle(){
 const t=$('#mTitle');if(!t)return;
 if(!(S.curGame&&S.moves&&S.moves.length)){if(t.textContent!=='Partia')t.textContent='Partia';return}
 const hd=S.curGame.headers||{};
 const short=s=>{s=String(s||'').trim()||'?';return s.length>18?s.slice(0,17)+'…':s};
 const h=`Partia: ${esc(short(hd.White))} – ${esc(short(hd.Black))}`;
 if(t.innerHTML!==h)t.innerHTML=h;
}
function updatePhoneMainNav(){
 const nav=$('#mMainNav');if(!nav)return;
 const loaded=isPhoneUI()&&MUI.inited&&S.mode==='view'&&Array.isArray(S.moves)&&S.moves.length>0;
 nav.hidden=!loaded;
 if(!loaded)return;
 const pb=nav.querySelector('[data-nav="p"]'),nb=nav.querySelector('[data-nav="n"]');
 if(pb)pb.disabled=S.ply<=0;
 if(nb)nb.disabled=S.ply>=S.moves.length;
}
function updatePhoneEmptyState(){
 const card=$('#mEmptyState');if(!card)return;
 const empty=isPhoneUI()&&MUI.inited&&!(S.moves&&S.moves.length);
 if(MUI._empty===empty)return;
 MUI._empty=empty;card.hidden=!empty;
 const btn=$('#mGamesBtn');if(!btn)return;
 if(empty){
  const slot=$('#mEmptySlot');if(slot&&btn.parentElement!==slot)slot.append(btn);
  btn.classList.add('m-empty-btn');btn.textContent='📋 Moje partie';
 }else{
  const acts=document.querySelector('#mAppBar .m-app-actions');
  if(acts&&btn.parentElement!==acts)acts.insertBefore(btn,$('#mAppVer'));
  btn.classList.remove('m-empty-btn');btn.textContent='📋';
 }
}
function mBack(){
 if(MUI.screen==='analysis'&&MUI.reviewView==='review'){mReviewShow('home');return}
 if((MUI.screen==='openings'||MUI.screen==='retry')&&MUI.trainView==='board'){MUI.trainView='menu';if(MUI.screen==='openings')setOpenCtrlCollapsed(false);draw();return}
 mCloseScreen();
}
function initMobileUI(){
 if(MUI.inited||!isPhoneUI())return;MUI.inited=true;
 ensureMOverlay();
 /* --- Stan pusty na ekranie Partia (tylko telefon) --- */
 (function(){
  const cc=$('#centerCol');if(!cc)return;
  if(!$('#mEmptyState')){
   const em=document.createElement('div');em.id='mEmptyState';em.className='m-empty-state';
   em.innerHTML='<p>Wczytaj partię: wpisz nazwę użytkownika i kliknij 📋 albo wklej PGN</p><div id="mEmptySlot"></div>';
   const bb=$('#boardBlock');if(bb&&bb.parentElement===cc)bb.after(em);else cc.append(em);
   em.hidden=true;
  }
 })();
 /* --- Sekcja „Aplikacja” w menu ☰: status, instalacja, wersja --- */
 (function(){
  const row=$('#mAppRow');if(!row)return;
  const net=$('#netStatus'),inst=$('#installBtn');
  if(net&&net.parentElement!==row)row.append(net);
  if(inst&&inst.parentElement!==row)row.append(inst);
 })();
 /* --- Analiza = Game Review (ekran podsumowania + przegląd z planszą), jak w chess.com --- */
 (function(){
  const an=$('#t-analysis');if(!an)return;
  const kids=Array.from(an.children);
  const old=document.createElement('div');old.id='mAnaOld';old.className='m-ana-old';kids.forEach(k=>old.appendChild(k));
  const optsBtn=`<button type="button" class="m-head-btn m-info-btn" data-info="reviewOpts" aria-label="Opcje przeglądu" title="Opcje" aria-expanded="false">⋯</button>`;
  const home=document.createElement('div');home.id='mRvHome';
  home.innerHTML=`<div class="m-head m-rv-head"><button type="button" class="m-back" aria-label="Wróć">✕</button><div class="m-title">Game Review</div>${mInfoBtnHtml('review')}${optsBtn}<button type="button" id="mRvRecalc" class="m-head-btn" title="Analizuj ponownie">↻</button></div>
   <div class="m-screen-body" id="mRvHomeBody">
    <div id="mRvLoad" hidden><div class="m-rv-prog"><i id="mRvProg"></i></div><div id="mRvLoadTxt">Analizuję partię…</div><button type="button" id="mRvCancel" class="m-rv-new" style="min-height:44px;margin-top:8px">Anuluj analizę</button></div>
    <div id="mRvSummary"></div>
    <button type="button" id="mRvStart" class="m-rv-start" disabled>▶ Rozpocznij przegląd</button>
    <button type="button" id="mRvNew" class="m-rv-new">Wybierz inną partię</button>
   </div>`;
  const rev=document.createElement('div');rev.id='mRvReview';rev.hidden=true;
  rev.innerHTML=`<div class="m-head m-rv-head"><button type="button" class="m-back" aria-label="Wróć">✕</button><div class="m-title">Game Review</div>${mInfoBtnHtml('review')}${optsBtn}<button type="button" id="mRvToHome" class="m-head-btn" title="Podsumowanie">📊</button></div>
   <div id="mRvMoves" aria-label="Notacja ruchów"></div>
   <div id="mRvExpl"></div>
   <div id="mRvBoardWrap"><div id="mRvHolder"><div id="mRvBoardSlot" class="m-board-slot"></div></div></div>
   <div id="mRvNav" class="m-rv-nav"><button type="button" data-rv="prev"><span>◀</span><small>Wstecz</small></button><button type="button" data-rv="next"><span>▶</span><small>Dalej</small></button></div>
   <div id="mRvBottom" class="m-simple-bar"><button type="button" data-rv="opts"><span>☰</span><small>Opcje</small></button></div>`;
  const chartWrap=document.querySelector('.col-right>.chartwrap');
  if(chartWrap){home.querySelector('#mRvSummary').after(chartWrap);chartWrap.hidden=MUI.chartHidden}
  an.append(old,home,rev);
  home.querySelector('.m-back').onclick=()=>mCloseScreen();
  rev.querySelector('.m-back').onclick=()=>mReviewShow('home');
  home.querySelector('#mRvRecalc').onclick=()=>{if(S.moves.length)runGameAnalysis()};
  home.querySelector('#mRvCancel').onclick=()=>cancelAnalysis();
  home.querySelector('#mRvNew').onclick=()=>phoneNav('games');
  home.querySelector('#mRvStart').onclick=()=>{
   if(!S.moves.length||S.analyzing||!anaComplete())return;
   if(S.cls.length!==S.moves.length||!S.summary){try{classify()}catch(e){}}
   if(S.cls.length===S.moves.length&&S.summary)mReviewShow('review');
  };
  rev.querySelector('#mRvToHome').onclick=()=>mReviewShow('home');
  rev.addEventListener('click',e=>{const b=e.target.closest('[data-rv]');if(!b||b.disabled)return;const a=b.dataset.rv;
   if(a==='prev')go(S.ply-1);else if(a==='next')go(S.ply+1);
   else if(a==='opts'){const sm=$('#sideMenu');if(sm){sm.classList.add('open');syncInertPanels();const mb=$('#mobMenuBtn');if(mb)mb.setAttribute('aria-expanded','true')}}});
  rev.querySelector('#mRvMoves').addEventListener('click',e=>{const b=e.target.closest('[data-ply]');if(b)go(+b.dataset.ply)});
  rev.querySelector('#mRvExpl').addEventListener('click',()=>{const b=rev.querySelector('.m-info-btn[data-info="review"]');if(b)b.click()});
 })();
 /* --- Trener AI --- */
 (function(){const ai=$('#t-ai');if(ai&&!ai.querySelector('.m-head'))ai.prepend(mMakeHead('Trener AI'))})();
 /* --- Partie: nagłówek + wyszukiwarka + lista --- */
 (function(){
  const g=$('#t-games');if(!g)return;
  const hdr=$('#hdr');MUI.hdrHome={parent:hdr&&hdr.parentNode,next:hdr&&hdr.nextSibling};
  const kids=Array.from(g.children);kids.forEach(k=>k.remove());
  const head=mMakeHead('Partie'),slot=document.createElement('div');slot.id='mHdrSlot';
  const body=document.createElement('div');body.id='mGamesBody';body.className='m-screen-body';
  kids.forEach(k=>body.append(k));
  g.append(head,slot,body);if(hdr)slot.append(hdr);
 })();
 /* --- Tryby treningowe: plansza + dymek trenera + mały druk + proste menu na dole + panel menu wstępnego --- */
 (function(){
  const tr=$('#t-train');if(!tr)return;
  const kids=Array.from(tr.children);
  const orderEls=['#studyCoach','#trainMsgCard','#retryBox','#openCtrl','#retryTrainerCard','#turnLog','#trainMoves','#pop'].map(s=>$(s)).filter(Boolean);
  const rc0=$('#retryTrainerCard');
  const wrap=document.createElement('div');wrap.id='mTrainWrap';
  wrap.innerHTML=`<div id="mTrainHolder"><div id="mTrainBoard" class="m-board-slot"></div><div id="mTrainNav" class="m-train-nav" role="group" aria-label="Akcje treningu" hidden></div></div>`;
  const movesStrip=document.createElement('div');movesStrip.id='mTrainMoves';movesStrip.setAttribute('aria-label','Notacja ruchów');
  wrap.insertBefore(movesStrip,wrap.firstChild);
  {const cb=document.createElement('div');cb.id='mCoachBubble';cb.hidden=true;cb.setAttribute('role','status');cb.setAttribute('aria-live','polite');cb.title='Pokaż szczegóły trenera';cb.onclick=e=>{if(e.target&&e.target.closest&&e.target.closest('details,summary'))return;const b=document.querySelector('#t-train .m-head .m-info-btn');if(b)b.click()};wrap.insertBefore(cb,wrap.querySelector('#mTrainHolder'));}
  const small=document.createElement('div');small.id='mSmallPrint';
  const bar=document.createElement('div');bar.id='mPlayBar';bar.className='m-only m-simple-bar';
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-mact]');if(b)mTrainAction(b.dataset.mact,b)});
  const tnav=wrap.querySelector('#mTrainNav');
  if(tnav)tnav.addEventListener('click',e=>{const b=e.target.closest('[data-mact]');if(b)mTrainAction(b.dataset.mact,b)});
  const body=document.createElement('div');body.id='mTrainBody';body.className='m-screen-body';
  kids.forEach(k=>body.append(k));
  orderEls.forEach(el=>body.append(el));
  tr.append(mMakeHead('Trening',true),wrap,small,bar,body);
  if(rc0){const rs=document.createElement('button');rs.type='button';rs.id='mRetryStart';rs.className='pri m-only';rs.textContent='▶ Rozpocznij powtórkę';rs.onclick=()=>{const sc=$('#retryScope');if(sc&&sc.value==='history')startRetryHistory();else startRetryCurrent();};const rl=rc0.querySelector('.m-menu-lead');if(rl)rl.after(rs);else rc0.prepend(rs);}
  const oc0=$('#openCtrl');
  if(oc0&&!oc0.querySelector('#mOpenStartBtn')){
   const os=document.createElement('button');os.type='button';os.id='mOpenStartBtn';os.className='pri m-only';os.textContent='▶ Zacznij ćwiczenie';
   os.onclick=()=>{
    if(!isPhoneUI())return;
    const om=$('#openMode')?$('#openMode').value:'study';
    startOpenings();
    MUI.trainMode='openings';
    const hasChapter=!!(S.open&&S.open.study&&S.open.studyChapter);
    MUI.trainView=(om==='book'||hasChapter)?'board':'menu';
    setOpenCtrlCollapsed(false);mOpenScreen('openings');
   };
   const ol=oc0.querySelector('.m-menu-lead');if(ol)ol.after(os);else oc0.prepend(os);
  }
 })();
 /* --- Zdarzenia paska, nawigacji i przycisków --- */
 const menuBtn=$('#mMenuBtn'),sm=$('#sideMenu');
 if(menuBtn)menuBtn.onclick=()=>{if(!sm)return;const open=!sm.classList.contains('open');sm.classList.toggle('open',open);syncInertPanels();menuBtn.setAttribute('aria-expanded',String(open));const mb=$('#mobMenuBtn');if(mb)mb.setAttribute('aria-expanded',String(open))};
 const mc=$('#mMenuClose');if(mc)mc.onclick=()=>closeSideMenu();
 const gb=$('#mGamesBtn');if(gb)gb.onclick=()=>phoneNav('games');
 updatePhoneEmptyState();updatePhoneMainNav();updatePhoneTitle();
 /* Na telefonie ustawienia linii i Elo z paska pod planszą przenosimy do menu (☰) */
 $$('#mTabBar [data-mnav]').forEach(b=>b.onclick=()=>{const k=b.dataset.mnav;if(k==='main')mCloseScreen();else phoneNav(k)});
}
function mTrainAction(a,btn){
 const o=S.open,r=S.retry;
 if(a==='moves'){mOverlayOpenMoves(btn)}
 else if(a==='opts'){const sm=$('#sideMenu');if(sm){sm.classList.add('open');syncInertPanels()}}
 else if(a==='undo'){undoMove()}
 else if(a==='reset'){resetPlaySession();if(isPhoneUI())mOpenScreen('play')}
 else if(a==='auto'){setAutoFlip(!autoFlipOn())}
 else if(a==='hint'){
  if(S.mode==='openings'&&o&&o.study){const h=$('#studyHintBtn');if(h)h.click()}
  else{const h=$('#hintB');if(h)h.click()}
 }
 else if(a==='show'){const b=$('#showB');if(b)b.click()}
 else if(a==='next'){
  if(S.mode==='openings'&&o&&o.study){
   if(studyMode()==='learn'){const ln=$('#studyLearnNext');if(ln)ln.click()}
   else if(studyMode()==='normal'&&!o.finished&&!o.busy){
    const exp=expectedStudyMove(o);if(!exp||exp.color!==o.col)return;
    o.hintStep=3;o.ideaArrows=buildIdeaArrows(o);
    const mvSan=exp.san||san(o.game.fen(),exp.from+exp.to+(exp.promotion||''));
    msg(`Podpowiedź: zagraj <b>${esc(plSan(mvSan))}</b> (zielona strzałka).`);draw();
   }
  }else{const b=$('#showB');if(b)b.click()}
 }
 else if(a==='badCont'){const b=$('#badContB');if(b)b.click()}
 else if(a==='startCourse'){if(S.mode==='openings'&&o&&o.preview&&STUDY.chapters&&STUDY.chapters[STUDY.activeIndex])startStudyChapter(STUDY.activeIndex)}
 else if(a==='cont'){const b=$('#contB');if(b)b.click()}
 else if(a==='back'){const b=$('#badBackB');if(b&&!b.hidden)b.click();else{showRetry();if(isPhoneUI())draw()}}
 else if(a==='openMenu'){if(isPhoneUI()){MUI.trainMode='openings';MUI.trainView='menu';setOpenCtrlCollapsed(false);mOpenScreen('openings')}else{MUI.trainView='menu';draw()}}
 else if(a==='book'){if(S.mode==='openings'&&o){o.showBook=!o.showBook;S.prev=null;draw()}}
 else if(a==='continueOpen'){openingsContinueFromLesson()}
}
function phoneNav(kind){
 closeSideMenu();
 if(!isPhoneUI())return;
 if(kind==='games'||kind==='analysis'||kind==='ai'){tab(kind);return}
 MUI.lastTrain=kind;
 $$('[data-train]').forEach(x=>x.classList.toggle('on',x.dataset.train===kind));
 if(kind==='retry'){MUI.trainMode='retry';MUI.trainView='menu';tabCore('train');mOpenScreen('retry');return}
 if(kind==='openings'){
  MUI.trainMode='openings';MUI.trainView='menu';tabCore('train');
  const openModeNow=$('#openMode')?$('#openMode').value:'book';
  startOpenings();
  MUI.trainMode='openings';MUI.trainView=openModeNow==='book'?'board':'menu';
  setOpenCtrlCollapsed(false);mOpenScreen('openings');return;
 }
 if(kind==='whatif'){MUI.trainMode='play';MUI.trainView='board';tabCore('train');startPlay(START);mOpenScreen('play');return}
}
function mMountBoardHome(){
 const bb=$('#boardBlock'),home=$('#centerCol'),qb=$('.board-quick-bar');
 if(bb&&home&&bb.parentElement!==home)home.insertBefore(bb,qb||home.firstChild);
}
function mOpenScreen(name){
 if(!isPhoneUI())return;
 mOverlayClose();
 if(!MUI.inited)initMobileUI();
 closeSideMenu();
 const map={games:'#t-games',analysis:'#t-analysis',retry:'#t-train',openings:'#t-train',play:'#t-train',ai:'#t-ai'};
 MUI.screen=name;
 document.body.classList.add('m-screen-open');
 document.body.dataset.mscreen=name;
 const scr=$(map[name]);
 if(name==='analysis'){
  /* Zawsze najpierw ekran podsumowania Game Review (z paskiem ładowania, jeśli analiza trwa) */
  if($('#mRvHome'))$('#mRvHome').hidden=false;
  if($('#mRvReview'))$('#mRvReview').hidden=true;
  MUI.reviewView='home';document.body.classList.remove('m-review');
  mMountBoardHome();
 }else if(name==='retry'||name==='openings'||name==='play'){
  MUI.trainMode=name;
  const slot=$('#mTrainBoard');
  if(slot&&$('#boardBlock'))slot.append($('#boardBlock'));
  const tb=$('#mTrainBody');if(tb)tb.scrollTop=0;
 }else{
  document.body.classList.remove('m-review');
  mMountBoardHome();
 }
 const titles={games:'Partie',analysis:'Analiza',retry:'Powtórz błędy',openings:'Otwarcia',play:'Wolny trening',ai:'Trener AI'};
 if(scr){const t=scr.querySelector('.m-head .m-title');if(t)t.textContent=titles[name]||''}
 $$('#mTabBar [data-mnav]').forEach(b=>b.classList.toggle('on',b.dataset.mnav===(name==='play'?'whatif':name)));
 const tt=$('#t-train');if(tt){tt.dataset.mode=(name==='play'||name==='openings'||name==='retry')?name:(S.mode==='retry'?'retry':S.mode==='openings'?'openings':S.mode==='play'?'play':'idle');if(name==='retry'||name==='openings')tt.dataset.view=MUI.trainView==='board'?'board':'menu';}
 draw();
}
function mCloseScreen(){
 if(!isPhoneUI())return;
 mOverlayClose();
 MUI.screen=null;MUI.reviewView='home';
 document.body.classList.remove('m-screen-open','m-review');delete document.body.dataset.mscreen;
 mMountBoardHome();
 $$('#mTabBar [data-mnav]').forEach(b=>b.classList.toggle('on',b.dataset.mnav==='main'));
 draw();
}
function mReviewShow(view){
 mOverlayClose();
 MUI.reviewView=view;
 const home=$('#mRvHome'),rev=$('#mRvReview');
 if(view==='review'){
  if(home)home.hidden=true;if(rev)rev.hidden=false;
  document.body.classList.add('m-review');
  const slot=$('#mRvBoardSlot');if(slot&&$('#boardBlock'))slot.append($('#boardBlock'));
 }else{
  if(rev)rev.hidden=true;if(home)home.hidden=false;
  document.body.classList.remove('m-review');
  mMountBoardHome();
 }
 draw();
}
/* --- Game Review: podsumowanie (ekran ładowania = ten sam ekran z paskiem) --- */
function mRvSide(side){
 const sm=S.summary;if(!sm)return{acc:0,acpl:0,cnt:{},rating:0};
 const off=sm.officialAcc||{},o=side==='w'?off.w:off.b,d=sm[side]||{};
 const acc=o!=null?o:(d.acc||0),acpl=d.acpl||0;
 const rating=estimateElo(acpl,acc,(sm.pgnRating||{})[side]);
 return{acc,acpl,cnt:d.cnt||{},rating};
}
function mobileReviewSummaryHtml(){
 const w=mRvSide('w'),b=mRvSide('b');
 const hd=(S.curGame&&S.curGame.headers)||{};
 const rows=[['book','📖 Książkowy'],['brilliant','Genialny'],['best','Najlepszy'],['excellent','Bardzo dobry'],['good','Okej'],['inaccuracy','Niedokładność'],['mistake','Błąd'],['blunder','Podstawka']];
 let h=`<div class="m-rv-players"><div class="m-rv-lbl"></div><div class="m-rv-pname">${esc(hd.White||'Białe')}</div><div class="m-rv-pname">${esc(hd.Black||'Czarne')}</div></div>`;
 h+=`<div class="m-rv-acc"><div class="m-rv-lbl">Celność</div><div class="m-rv-box light">${w.acc.toFixed(1)}</div><div class="m-rv-box dark">${b.acc.toFixed(1)}</div></div>`;
 h+='<div class="m-rv-rows">';
 for(const [k,label] of rows){
  const c=CL[k],nw=(w.cnt[k]||0),nb=(b.cnt[k]||0),fg=(k==='blunder'||k==='brilliant')?'#fff':'#14171a';
  h+=`<div class="m-rv-row"><div class="m-rv-lbl">${esc(label)}</div><div class="m-rv-cnt" style="color:${c[2]}">${nw}</div><div class="m-rv-badge"><span style="background:${c[2]};color:${fg}">${esc(c[0])}</span></div><div class="m-rv-cnt" style="color:${c[2]}">${nb}</div></div>`;
 }
 h+='</div>';
 h+=`<div class="m-rv-acc m-rv-rate" title="${esc(ELO_METHOD_TITLE)}"><div class="m-rv-lbl">Ocena gry (orientacyjnie)</div><div class="m-rv-box light">${w.rating}</div><div class="m-rv-box dark">${b.rating}</div></div>`;
 h+=`<div class="m-rv-extra">Twoja strona: <b>${S.uc==='b'?'czarne':'białe'}</b>${S.opening&&S.opening.name?` · Debiut: <b>${esc((S.opening.eco?S.opening.eco+' — ':'')+S.opening.name)}</b>`:''}</div>`;
 return h;
}
function renderMobileReview(){
 const home=$('#mRvHome');if(!home)return;
 const loading=!!S.analyzing;
 const loadEl=$('#mRvLoad');if(loadEl)loadEl.hidden=!loading;
 const sumEl=$('#mRvSummary');
 if(sumEl){
  let h;
  const k=anaValidCount(),n=S.fens.length;
  if(S.moves.length&&S.cls.length===S.moves.length&&S.summary&&!loading)h=mobileReviewSummaryHtml();
  else if(loading)h='<p class="m-rv-wait">Silnik ocenia pozycje… Wyniki pojawią się tutaj automatycznie.</p>';
  else if(S.moves.length&&S.anaCancelled)h=`<p class="m-rv-wait">Przerwano: ${k} z ${n} pozycji zapisano. Kliknij ↻ u góry, aby ${k?'wznowić analizę':'rozpocząć analizę'}.</p>`;
  else if(S.moves.length&&k>0&&k<n)h=`<p class="m-rv-wait">Przerwano: ${k} z ${n} pozycji zapisano. Kliknij ↻ u góry, aby wznowić analizę.</p>`;
  else if(S.moves.length)h='<p class="m-rv-wait">Partia jest wczytana. Kliknij ↻ u góry, aby ją przeanalizować.</p>';
  else h='<p class="m-rv-wait">Nie wczytano partii. Wybierz partię z listy (📋), aby ją przeanalizować.</p>';
  if(sumEl._h!==h){sumEl._h=h;sumEl.innerHTML=h}
 }
 const analyzed=!!(S.moves.length&&anaComplete()&&!loading);
 if(analyzed&&(!S.summary||S.cls.length!==S.moves.length)&&!S.analyzing){try{classify()}catch(e){}}
 const start=$('#mRvStart');if(start)start.disabled=!analyzed;
 const rec=$('#mRvRecalc');if(rec)rec.hidden=!(S.moves.length&&!loading);
 const rev=$('#mRvReview');if(!rev||MUI.reviewView!=='review'||rev.hidden)return;
 {const pb=rev.querySelector('#mRvNav [data-rv="prev"]'),nb=rev.querySelector('#mRvNav [data-rv="next"]');if(pb)pb.disabled=S.ply<=0;if(nb)nb.disabled=S.ply>=S.moves.length}
 /* Pasek notacji u góry (przewijany poziomo) */
 const strip=$('#mRvMoves');
 let h='';
 if(!S.moves.length)h='<span class="m-rv-mvempty">Brak ruchów</span>';
 else S.moves.forEach((m,i)=>{
  if(i%2===0)h+=`<span class="m-rv-num">${Math.floor(i/2)+1}.</span>`;
  const c=S.cls[i],k=c?(CL[c.c]||null):null,fg=c&&(c.c==='blunder'||c.c==='brilliant'||c.c==='only')?'#fff':'#14171a';
  h+=`<button type="button" class="m-rv-tok" data-ply="${i+1}">${k?`<i class="m-rv-ic" style="background:${k[2]};color:${fg}">${esc(k[0])}</i>`:''}<span>${esc(plSan(m.san))}</span></button>`;
 });
 if(strip&&strip._h!==h){strip._h=h;strip.innerHTML=h}
 if(strip){
  const toks=strip.querySelectorAll('.m-rv-tok');
  for(const b of toks){const on=+b.dataset.ply===S.ply;if(b.classList.contains('on')!==on)b.classList.toggle('on',on)}
  if(strip._scrollW!==strip.clientWidth){strip._scrollW=strip.clientWidth;strip._scrollKey=''}
  if(strip.scrollWidth>strip.clientWidth){
   const act=strip.querySelector('.m-rv-tok.on');
   const scrollKey=(S.curGameId||'')+'|'+(S.moves.length||0)+'|'+S.ply;
   if(act&&strip._scrollKey!==scrollKey){
    const left=act.offsetLeft-strip.offsetLeft,right=left+act.offsetWidth;
    if(left<strip.scrollLeft||right>strip.scrollLeft+strip.clientWidth){
     const target=left-strip.clientWidth/2+act.offsetWidth/2;
     strip._scrollKey=scrollKey;
     strip.scrollTo({left:Math.max(0,target),behavior:'smooth'});
    }
   }
  }
 }
 const i=S.ply-1,mv=i>=0?S.moves[i]:null,c=mv&&S.cls[i];
 let expl='';
 if(mv&&c){
  const k=CL[c.c]||CL.good;let why='';try{const ex=explainMove(i,{lazy:true});why=ex?ex.short:''}catch(e){}
  if(!why)why='Spokojny ruch pozycyjny — poprawia ustawienie figur';
  expl=`<b>${esc(moveLabel(i,mv.san))}</b> <span class="m-rv-tag" style="background:${k[2]};color:${(c.c==='blunder'||c.c==='brilliant'||c.c==='only')?'#fff':'#14171a'}">${esc(k[0])} ${esc(k[1])}</span> <span class="mu">${esc(evalShort(anaCp(S.ana[S.ply])))}</span><span class="m-rv-why">${esc(why)}</span>`;
 }else expl='<span class="mu">Początek partii — naciśnij ▶, aby przejść do pierwszej oceny ruchu.</span>';
 const expEl=$('#mRvExpl');if(expEl&&expEl._h!==expl){expEl._h=expl;expEl.innerHTML=expl}
}
/* --- Tryby treningowe na telefonie: dymek trenera nad planszą (jedno źródło podpowiedzi, bez duplikatu pod planszą) --- */
function renderMobileCoachBubble(mode,text){
 const b=$('#mCoachBubble');if(!b)return;
 const st=String(text||'').trim();
 const quiz=mode==='openings'&&S.open&&S.open.study&&studyMode()==='quiz';
 const h=st?`<div class="m-bub-q">${quiz?'🎯 Test Wiedzy':'🎓 Trener'}</div><div class="m-bub-t">${esc(st)}</div>`:'';
 if(b._h!==h){b._h=h;b.innerHTML=h;b.scrollTop=0}
 b.hidden=!h;
}
/* --- Tryby treningowe na telefonie: plansza + dymek trenera + mały druk + proste menu --- */
function renderMobileTrain(){
 const tr=$('#t-train');if(!tr)return;
 const mode=(isPhoneUI()&&MUI.trainMode)?MUI.trainMode:S.mode;
 const menuView=(MUI.trainView==='menu')&&(mode==='openings'||mode==='retry');
 tr.dataset.view=menuView?'menu':'board';
 const bar=$('#mPlayBar'),nav=$('#mTrainNav');
 let barHtml='',navHtml='';
 if(mode==='play'){
  const pure=isPurePlayMode();
  if(!pure)navHtml=`<button type="button" data-mact="undo"><span>↶</span><small>Cofnij</small></button>`;
  barHtml=`<button type="button" data-mact="opts"><span>☰</span><small>Opcje</small></button><button type="button" data-mact="reset"><span>↺</span><small>Reset</small></button>`;
 }else if(mode==='openings'){
  const o=S.open,finished=!!(o&&o.finished),smode=studyMode();
  const navBtns=`<button type="button" data-mact="undo" title="Poprzedni ruch" aria-label="Poprzedni ruch"><span>◀</span><small>Wstecz</small></button>`;
  if(o&&o.study){
   const courseBtn=`<button type="button" data-mact="openMenu"><span>⚙</span><small>Kurs</small></button>`;
   const optsBtn=`<button type="button" data-mact="opts"><span>☰</span><small>Opcje</small></button>`;
   if(o.preview){navHtml=navBtns+`<button type="button" data-mact="startCourse" class="pri"><span>▶</span><small>Rozpocznij kurs</small></button>`;barHtml=optsBtn+courseBtn}
   else if(smode==='learn'){navHtml=navBtns+(finished?'':`<button type="button" data-mact="next" class="pri"><span>▶</span><small>Zagraj ruch</small></button>`);barHtml=optsBtn+courseBtn}
   else if(smode==='normal'){navHtml=navBtns+(finished?'':`<button type="button" data-mact="next" class="pri"><span>▶</span><small>Pokaż ruch</small></button>`);barHtml=optsBtn+(finished?'':`<button type="button" data-mact="hint"><span>💡</span><small>Podpowiedź</small></button>`)+courseBtn}
   else{navHtml=navBtns;barHtml=optsBtn+courseBtn}
  }else{
   const hasLesson=!!(o&&o.lesson&&!o.lesson.continued);
   const optsBtn=`<button type="button" data-mact="opts"><span>☰</span><small>Opcje</small></button>`;
   const courseBtn=`<button type="button" data-mact="openMenu"><span>⚙</span><small>Kurs</small></button>`;
   const bookBtn=`<button type="button" data-mact="book" class="${o&&o.showBook?'on':''}" title="Podpowiedź książkowa" aria-label="Podpowiedź książkowa" aria-pressed="${o&&o.showBook?'true':'false'}"><span aria-hidden="true">📖</span><small>Podpowiedź</small></button>`;
   navHtml=navBtns+bookBtn;
   barHtml=optsBtn+courseBtn+(hasLesson?`<button type="button" data-mact="continueOpen"><span>▶</span><small>Graj dalej</small></button>`:'');
  }
 }else if(mode==='retry'){
  const rr=S.retry;
  const optsBtn=`<button type="button" data-mact="opts"><span>☰</span><small>Opcje</small></button>`;
  if(rr&&(rr.anim||rr.badAnim)){
   navHtml=`<button type="button" data-mact="back" class="pri"><span>↩</span><small>Wróć</small></button>`;barHtml=optsBtn;
  }else if(rr&&rr.show&&!rr.contDone){
   navHtml=`<button type="button" data-mact="cont" class="pri"><span>▶</span><small>Kontynuacja</small></button><button type="button" data-mact="back"><span>↩</span><small>Wróć</small></button>`;barHtml=optsBtn;
  }else{
   navHtml=`<button type="button" data-mact="hint"><span>💡</span><small>Podpowiedź</small></button><button type="button" data-mact="show" class="pri"><span>👁</span><small>Rozwiązanie</small></button>`;
   barHtml=optsBtn+`<button type="button" data-mact="badCont" title="Pokaż kontynuację złego ruchu" aria-label="Pokaż kontynuację złego ruchu"><span>↯</span><small>Zły wariant</small></button>`;
  }
 }
 const previewNoMoves=mode==='openings'&&S.open&&S.open.study&&S.open.preview;
 if(barHtml&&!previewNoMoves)barHtml+=`<button type="button" data-mact="moves"><span>📜</span><small>Ruchy</small></button>`;
 if(bar&&bar._h!==barHtml){bar._h=barHtml;bar.innerHTML=barHtml}
 if(nav){if(nav._h!==navHtml){nav._h=navHtml;nav.innerHTML=navHtml}nav.hidden=!navHtml}
 if(menuView)return;
 const small=$('#mSmallPrint');
 let smallText='';
 if(mode==='openings'&&S.open&&S.open.study){
  const o=S.open,exp=expectedStudyMove(o),last=o.moves&&o.moves.length?o.moves[o.moves.length-1]:null,smode=studyMode();
  if(o.preview){
   const pch=o.studyChapter||{};
   smallText='Pozycja końcowa kursu „'+(pch.name||'')+'”.'+(pch.idea?' Cel otwarcia: '+commentDisplay(pch.idea):'')+' Kliknij „Rozpocznij kurs”, aby zacząć.';
  }else if(o.finished){
   smallText='Ukończono rozdział „'+((STUDY.activeChapter&&STUDY.activeChapter.name)||'')+'”.'+(o.studyChapter&&o.studyChapter.question?' Pytanie trenera: '+o.studyChapter.question:'')+' Wybierz polecany wariant z menu ☰ albo cofnij ruch.';
  }else if(smode==='quiz'){
   const qz=o.quiz;
   if(qz&&qz.active)smallText=`Test Wiedzy — powtórka: ${qz.queue.length} ${qz.queue.length===1?'pozycja':'pozycji'} do zaliczenia (błędy: ${qz.mistakes}). Zagraj poprawny ruch.`;
   else smallText=`Test Wiedzy — błędy: ${qz?qz.mistakes:0}. Zagraj ruch z kursu (podpowiedzi i strzałki są ukryte).`;
  }else if(o.lesson&&!o.lesson.continued){
   const m=$('#msg');const t=m?htmlToPlain(m.innerHTML):'';
   smallText=t||'To nie jest ruch z kursu — spróbuj ponownie lub cofnij ruch.';
  }else if(exp&&exp.color===o.col&&!o.busy){
   if(smode==='learn')smallText=htmlToPlain(studyExpectedExplain(o,exp));
   else{
    const hstep=Math.max(0,Math.min(3,o.hintStep||0));
    smallText=hstep>0?htmlToPlain(studyHintText(o,exp,hstep)):'Twój ruch: zagraj ruch z kursu. Użyj „Podpowiedź”, jeśli potrzebujesz pomocy.';
   }
  }else if(o.pendingReply&&$('#replyMode')&&$('#replyMode').value==='manual'){
   smallText='Kliknij planszę, aby zobaczyć ruch przeciwnika.';
  }else if(last){
   let why=last.comment?commentDisplay(last.comment):'';
   if(!why&&o.fens&&o.fens.length>1){const fb=o.fens[o.fens.length-2];try{const t=new Chess(fb);const mm=t.move({from:last.from,to:last.to,promotion:last.promotion||undefined});if(mm)why=studyMoveExplain(fb,mm)}catch(e){}}
   smallText=(last.byUser?'Twój ruch: ':'Ostatni ruch: ')+plSan(last.san)+(why?' — '+why:'');
  }else smallText='Wybierz ruch na planszy.';
 }else if(mode==='openings'){
  const m=$('#msg');
  smallText=(m?htmlToPlain(m.innerHTML):'');
 }else if(mode==='retry'){
  const r=S.retry,m=$('#msg');
  smallText=(m?htmlToPlain(m.innerHTML):'');
  if(r&&r.cont&&r.cont.active)smallText='Kontynuacja taktyki: krok '+Math.min(r.cont.playerMoves+1,r.cont.maxPlayerMoves)+'/'+r.cont.maxPlayerMoves;
  else{
   const i=r?r.list[r.pos]:-1;const mv=i>=0&&S.moves[i]?S.moves[i]:null;
   if(mv)smallText=(i%2===0?`${Math.floor(i/2)+1}. `:`${Math.floor(i/2)+1}... `)+plSan(mv.san)+' było błędem — znajdź lepszy ruch';
   if(r&&r.tried&&r.tried.cls){const k=CL[r.tried.cls];smallText+=` · ${k[0]} ${k[1]}`}
  }
 }else if(mode==='play'){
  smallText=(!isPurePlayMode()&&PL&&PL.kind==='explore')?'Eksploracja z Analizy — zagraj dowolny ruch, aby sprawdzić wariant.':'';
 }
 if(mode==='openings'&&S.open&&S.open.study&&MUI.trainWarn&&S.open.studyPly===0&&!(S.open.moves||[]).some(m=>m.byUser))smallText=MUI.trainWarn+(smallText?' '+smallText:'');
 const st=(smallText||'').replace(/\s+/g,' ').trim();
 renderMobileCoachBubble(mode,st);
 if(small){
  if(small._h!==st){small._h=st;small.innerHTML=esc(st)}
 }
}
function thermoOn(){const cb=$('#showThermo');return cb?!!cb.checked:true}
function applyThermo(on,save){
 document.body.classList.toggle('no-thermo',!on);
 const cb=$('#showThermo');if(cb)cb.checked=!!on;
 const b=$('#mThermoBtn');if(b){b.setAttribute('aria-pressed',String(!!on));b.classList.toggle('on',!!on)}
 if(save)LS.set('tp_thermo',!!on);
 try{setBar()}catch(e){}
}
(function initThermoOption(){
 const on=LS.get('tp_thermo',true)!==false;applyThermo(on,false);
 const cb=$('#showThermo');if(cb)cb.onchange=()=>applyThermo(cb.checked,true);
 const b=$('#mThermoBtn');if(b)b.onclick=()=>applyThermo(!thermoOn(),true);
})();
/* ===== Ustawienia: zakładki kategorii (bez przewijania długiej listy) ===== */
(function initSettingsTabs(){
 const tabs=$('#setTabs');if(!tabs)return;
 const btns=Array.from(tabs.querySelectorAll('button[data-sgrp]'));
 const show=g=>{if(isDesktopNav()&&g==='lines')g='look';btns.forEach(b=>b.classList.toggle('on',b.dataset.sgrp===g));Array.from(document.querySelectorAll('#sideSettings .set-grp')).forEach(el=>{el.hidden=el.dataset.sgrp!==g})};
 btns.forEach(b=>b.onclick=()=>{show(b.dataset.sgrp);LS.set('tp_set_grp',b.dataset.sgrp)});
 const saved=LS.get('tp_set_grp','look');show(btns.some(b=>b.dataset.sgrp===saved)?saved:'look');
 /* po zmianie szerokości (desktop ↔ tablet) aktywna zakładka „Linie” nie może zostać pusta */
 window.addEventListener('resize',()=>{const on=tabs.querySelector('button.on');if(on&&on.dataset.sgrp==='lines'&&isDesktopNav())show('look')});
})();
/* ===== Wybór typu figur i kolorów planszy z podglądem (zapisywane na urządzeniu) ===== */
(function initLookSettings(){
 const pBox=$('#pieceSet'),bBox=$('#boardTheme');
 const boards=BOARD_THEMES.map(t=>t.id);
 let p=LS.get('tp_pieces','basic');if(PIECE_ALIAS[p])p=PIECE_ALIAS[p];if(!PIECE_SETS[p])p='basic';buildPieceSet(p);
 let b=LS.get('tp_board','green');if(!boards.includes(b))b='green';document.body.dataset.board=b;
 if(pBox){
  pBox.innerHTML=Object.keys(PIECE_SETS).map(id=>{
   let cells='';
   let idx=0;
   for(const col of ['w','b'])for(const t of ['k','q','n']){
    const cls=((idx%3)+Math.floor(idx/3))%2?'d':'l';
    cells+=`<span class="pp-cell ${cls}">${pieceSvgFor(id,col,t,'pv-'+id+'-'+col+t+'-'+idx)}</span>`;
    idx++;
   }
   const label=PIECE_LABELS[id]||id;
   return `<button type="button" class="look-card piece-card" role="radio" aria-checked="false" data-piece="${id}" title="${label}"><span class="pp-grid">${cells}</span><span class="look-name">${label}</span></button>`;
  }).join('');
 }
 if(bBox){
  bBox.innerHTML=BOARD_THEMES.map(t=>`<button type="button" class="look-card board-card" role="radio" aria-checked="false" data-board="${t.id}" title="${t.name}"><span class="bp-grid" style="--bl:${t.l};--bd:${t.d}"><i style="background:var(--bl)"></i><i style="background:var(--bd)"></i><i style="background:var(--bd)"></i><i style="background:var(--bl)"></i></span><span class="look-name">${t.name}</span></button>`).join('');
 }
 const mark=()=>{
  if(pBox)Array.from(pBox.querySelectorAll('[data-piece]')).forEach(el=>{const on=el.dataset.piece===p;el.classList.toggle('on',on);el.setAttribute('aria-checked',String(on))});
  if(bBox)Array.from(bBox.querySelectorAll('[data-board]')).forEach(el=>{const on=el.dataset.board===b;el.classList.toggle('on',on);el.setAttribute('aria-checked',String(on))});
 };
 if(pBox)pBox.onclick=e=>{const btn=e.target.closest('[data-piece]');if(!btn)return;p=btn.dataset.piece;buildPieceSet(p);LS.set('tp_pieces',p);mark();draw()};
 if(bBox)bBox.onclick=e=>{const btn=e.target.closest('[data-board]');if(!btn)return;b=btn.dataset.board;document.body.dataset.board=b;LS.set('tp_board',b);mark();draw()};
 mark();
})();
/* ---------- Start ---------- */
initMobileUI();
draw();
placeMoveNav();
/* Po odświeżeniu strony: przywróć ostatnio otwartą partię razem z analizą z IndexedDB */
(function restoreLastGameOnStart(){
 try{
  const last=LS.get('tp_last_game',null);
  if(last&&last.g&&last.g.pgn){loadGame(last,{stayTab:true})}
  else{tabCore('games')}
 }catch(e){}
})();
