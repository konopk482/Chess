/* PWA: rejestracja service workera, wskaźnik online/offline, przycisk instalacji */
/* Blokada zoomowania aplikacji na telefonie (pinch-zoom i gesty Safari iOS) */
(function(){
 const blockMulti=e=>{if(e.touches&&e.touches.length>1)e.preventDefault()};
 document.addEventListener('touchstart',blockMulti,{passive:false});
 document.addEventListener('touchmove',blockMulti,{passive:false});
 ['gesturestart','gesturechange','gestureend'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault(),{passive:false}));
})();
(function(){
 'use strict';
 const $=s=>document.querySelector(s);
 const net=$('#netStatus'),toast=$('#toast'),installBtn=$('#installBtn');
 let toastTimer=null;
 function showToast(msg){
  if(!toast)return;
  toast.textContent=msg;toast.classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),3800);
 }
 function renderNet(announce){
  const on=navigator.onLine!==false;
  if(net){
   net.classList.toggle('off',!on);
   net.textContent=on?'Online':'Offline';
   net.title=on?'Połączono z internetem — dostępne partie Chess.com, teoria Lichess i Trener AI.':'Brak internetu — działają analiza silnikiem, zapisane analizy, kursy wbudowane i trening.';
  }
  if(announce)showToast(on?'Połączenie wróciło — funkcje online są dostępne.':'Tryb offline — silnik, zapisane analizy i trening nadal działają.');
 }
 window.addEventListener('online',()=>renderNet(true));
 window.addEventListener('offline',()=>renderNet(true));
 renderNet(false);

 let deferred=null;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(installBtn)installBtn.hidden=false});
 if(installBtn)installBtn.onclick=async()=>{
  if(!deferred)return;
  deferred.prompt();
  try{await deferred.userChoice}catch(e){}
  deferred=null;installBtn.hidden=true;
 };
 window.addEventListener('appinstalled',()=>{if(installBtn)installBtn.hidden=true;showToast('Zainstalowano — znajdziesz aplikację na ekranie głównym.')});

 /* iOS Safari nie wysyła beforeinstallprompt: pokazujemy jednorazową wskazówkę */
 const isIos=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
 const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
 try{
  if(isIos&&!standalone&&!localStorage.getItem('tp_ios_hint')){
   localStorage.setItem('tp_ios_hint','1');
   setTimeout(()=>showToast('Aby zainstalować: Udostępnij → „Dodaj do ekranu początkowego”.'),2500);
  }
 }catch(e){}

 if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  /* Strona była już kontrolowana przez starszy service worker = to jest aktualizacja, a nie pierwsza instalacja */
  const hadController=!!navigator.serviceWorker.controller;
  let reloading=false,swBanner=null;
  const busyNow=()=>{try{return typeof window.trenerBusy==='function'&&!!window.trenerBusy()}catch(e){return false}};
  function reloadNow(){
   if(reloading)return;
   reloading=true;
   showToast('Aktualizuję aplikację do nowej wersji…');
   setTimeout(()=>location.reload(),350);
  }
  function showSwBanner(){
   if(swBanner)return;
   const b=document.createElement('div');b.id='swBanner';b.setAttribute('role','status');
   b.innerHTML='<span>Nowa wersja aplikacji jest gotowa.</span><button type="button" id="swReloadBtn">Odśwież</button>';
   document.body.appendChild(b);
   b.querySelector('#swReloadBtn').onclick=reloadNow;
   swBanner=b;
  }
  /* Nowy service worker przejął kontrolę (skipWaiting + clients.claim):
     ukryta i bezczynna karta ładuje się od razu; w widocznej karcie (lub podczas nauki)
     pokazujemy tylko baner „Odśwież” — bez automatycznego przeładowania, żeby nie przerwać sesji. */
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(!hadController||reloading)return;
   if(!busyNow()&&document.hidden){reloadNow();return}
   showSwBanner();
  });
  window.addEventListener('load',()=>{
   navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    reg.addEventListener('updatefound',()=>{
     const w=reg.installing;if(!w)return;
     w.addEventListener('statechange',()=>{
      if(w.state==='installed'&&navigator.serviceWorker.controller)showToast('Nowa wersja aplikacji — wczytuję…');
     });
    });
    /* Sprawdzaj aktualizacje przy starcie, powrocie do karty/aplikacji, odzyskaniu internetu i co 15 minut */
    const check=()=>{try{reg.update().catch(()=>{})}catch(e){}};
    check();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
    window.addEventListener('online',check);
    setInterval(check,15*60*1000);
   }).catch(()=>{});
  });
 }
})();
