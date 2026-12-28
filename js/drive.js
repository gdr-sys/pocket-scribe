/* Pocket Scribe, © 2026 Noemi Marcolini. Accesso con Google e copia dei documenti su Google Drive.
   Permesso drive.file: l'app vede solo i file creati da lei. Un file per documento, nella cartella «Pocket Scribe».
   base[id] = com'era il documento all'ultimo incontro: q data, h impronta locale, r impronta del file, f file su Drive. */
const Drive=(()=>{
const CLIENTE='343623970574-3ql8vgsdht8q7bvr7isrt749re76t8td.apps.googleusercontent.com',PERMESSO='https://www.googleapis.com/auth/drive.file',CHIAVE='ps_drive',CAMPI='id,name,md5Checksum,trashed,modifiedTime,appProperties',API='https://www.googleapis.com/';
const web=location.protocol.startsWith('http');
let M={};const rileggi=()=>{try{M=JSON.parse(localStorage.getItem(CHIAVE)||'{}')}catch{}M.base??={};M.via??={}},ricorda=()=>{try{localStorage.setItem(CHIAVE,JSON.stringify(M))}catch{}};rileggi();
let stato='',ultimo=0,inCorso=null,ancora=false,timer=0,cliente=null,sospesi=0;
const valido=()=>M.si&&!M.cambio&&M.t&&Date.now()<M.fine;
const errore=(c,m)=>Object.assign(Error(m||c),{codice:c});

// ---- richieste ----
async function chiama(u,o={}){if(!valido())throw errore('scaduto');let r;try{r=await fetch(u.startsWith('http')?u:API+u,{...o,headers:{...(o.headers||{}),Authorization:'Bearer '+M.t}})}catch{throw errore('rete')}
  if(r.status===401){rileggi();M.t='';M.fine=0;ricorda();throw errore('scaduto')}
  if(r.status===403||r.status===429){const t=await r.text();throw errore(/storageQuota/i.test(t)?'pieno':'rifiutato',t.slice(0,200))}
  if(!r.ok)throw errore(r.status===404?'manca':'drive','Drive '+r.status);return r}
const json=(u,o)=>chiama(u,o).then(r=>r.json());
const corpoJson=(m,b)=>({method:m,headers:{'Content-Type':'application/json; charset=UTF-8'},body:JSON.stringify(b)});
async function cerca(valore){let t='',v=[];do{const r=await json('drive/v3/files?'+new URLSearchParams({q:`appProperties has { key='pocketScribe' and value='${valore}' }`,fields:`nextPageToken,files(${CAMPI})`,pageSize:'200',orderBy:'modifiedTime desc',...(t?{pageToken:t}:{})}));v.push(...r.files);t=r.nextPageToken}while(t);return v}
const guarda=id=>json(`drive/v3/files/${id}?fields=${CAMPI}`).catch(e=>{if(e.codice==='manca')return null;throw e});
async function cartella(){if(M.cartella){const c=await guarda(M.cartella);if(c&&!c.trashed)return c.id}
  const c=(await cerca('cartella')).find(x=>!x.trashed)||await json('drive/v3/files?fields=id',corpoJson('POST',{name:'Pocket Scribe',mimeType:'application/vnd.google-apps.folder',appProperties:{pocketScribe:'cartella'}}));M.cartella=c.id;ricorda();return c.id}

// ---- documenti ----
const docLocale=id=>op('doc','readonly',s=>s.get(id)),resLocali=id=>op('res','readonly',s=>s.get(id)).then(r=>r||{});
const inUso=(d,res)=>{const s=JSON.stringify(d.pagine)+JSON.stringify(d.font||[]),r={};for(const k of Object.keys(res).sort())if(s.includes(k))r[k]=res[k];return r};
async function impronta(d,res){const c=Object.keys(d).filter(k=>!['quando','res','id'].includes(k)&&d[k]!==''&&d[k]!=null&&!(Array.isArray(d[k])&&!d[k].length)).sort().map(k=>[k,d[k]]);
  const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([c,inUso(d,res)])));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function manda(d,res,h,F){const nome=(d.titolo||'documento').replace(/[\\/:*?"<>|]/g,'').trim().slice(0,80)||'documento';
  const meta={name:nome+'.scribe.json',mimeType:'application/json',appProperties:{pocketScribe:'documento',doc:d.id,tolto:null},...(F?{trashed:false}:{parents:[await cartella()]})};
  const corpo=new Blob([JSON.stringify({app:'pocket-scribe',v:1,...d,res:inUso(d,res)})],{type:'application/json'});
  const r=await chiama(`upload/drive/v3/files${F?'/'+F.id:''}?uploadType=resumable&fields=id,md5Checksum`,corpoJson(F?'PATCH':'POST',meta)),dove=r.headers.get('Location');if(!dove)throw errore('drive');
  const f=await json(dove,{method:'PUT',body:corpo});M.base[d.id]={q:d.quando,h,r:f.md5Checksum,f:f.id};ricorda()}
async function prendi(F){const o=await json(`drive/v3/files/${F.id}?alt=media`);if(o.app!=='pocket-scribe'||!Array.isArray(o.pagine)||!o.pagine.length)throw errore('file');const d=pulisciDoc(o);d.id=F.appProperties.doc;d.quando=+o.quando||Date.parse(F.modifiedTime)||Date.now();return d}
async function metti(n,F,prima){const{res,...d}=n;let tieni=res;
  if(doc?.id===d.id||prima&&(await docLocale(d.id))?.quando!==prima.quando){sospesi++;return false}
  if(prima){await op('ver','readwrite',s=>s.add({doc:d.id,quando:Date.now(),nome:'Prima di aggiornare da Drive',titolo:prima.titolo,f:JSON.stringify({p:prima.pagine,t:CHIAVI.map(k=>prima[k]??'')})}));tieni={...await resLocali(d.id),...res}}
  await op('res','readwrite',s=>s.put(tieni,d.id));await op('doc','readwrite',s=>s.put(d));M.base[d.id]={q:d.quando,h:await impronta(d,res),r:F.md5Checksum,f:F.id};ricorda();return true}
async function togliLocale(id){await op('doc','readwrite',s=>s.delete(id));await op('res','readwrite',s=>s.delete(id));for(const x of await versioniDi(id))await op('ver','readwrite',s=>s.delete(x.n))}

async function uno(id,F){const B=M.base[id];
  if(M.via[id]){if(!F&&B)F=await guarda(B.f);if(F&&!F.trashed)await chiama('drive/v3/files/'+F.id,corpoJson('PATCH',{trashed:true,appProperties:{tolto:'1'}}));delete M.via[id];delete M.base[id];ricorda();return false}
  const L=await docLocale(id);
  if(!L)return F&&!F.trashed?metti(await prendi(F),F):false;
  const res=await resLocali(id),h=B?.q===L.quando?B.h:await impronta(L,res),aperto=doc?.id===id;
  if(!F&&B)F=await guarda(B.f);
  if(!F){await manda(L,res,h);return false}
  const qui=B?.h!==h,la=B?.r!==F.md5Checksum;
  if(F.trashed){if(!qui&&F.appProperties?.tolto==='1'){if(aperto){sospesi++;return false}await togliLocale(id);delete M.base[id];ricorda();return true}
    if(qui)await manda(L,res,h,F);return false}
  if(!la){if(qui)await manda(L,res,h,F);else if(B.q!==L.quando){B.q=L.quando;ricorda()}return false}
  if(aperto){sospesi++;return false}
  const n=await prendi(F);
  if(!qui)return metti(n,F,L);
  if(await impronta(n,n.res)===h){M.base[id]={q:L.quando,h,r:F.md5Checksum,f:F.id};ricorda();return false}
  // cambiato qui e altrove: si tengono tutti e due
  const c={...L,id:nuovoId(),titolo:L.titolo+' (copia di questo dispositivo)'};await op('res','readwrite',s=>s.put(res,c.id));await op('doc','readwrite',s=>s.put(c));await metti(n,F,L);
  await manda(c,res,await impronta(c,res));avvisa(`«${L.titolo}» era cambiato anche su un altro dispositivo: trovi tutte e due le copie.`);return true}

async function giro(){rileggi();if(!valido())throw errore('scaduto');sospesi=0;
  const R=new Map;for(const f of await cerca('documento')){const id=f.appProperties?.doc;if(!/^d\w+$/.test(id||''))continue;const g=R.get(id);if(!g||g.trashed&&!f.trashed)R.set(id,f)}
  const ids=new Set([...await op('doc','readonly',s=>s.getAllKeys()),...R.keys(),...Object.keys(M.via)]);let cambiato=false,guasto=null;
  for(const id of ids)try{if(await uno(id,R.get(id)))cambiato=true}catch(e){if(['scaduto','rete','pieno','rifiutato'].includes(e.codice))throw e;guasto=e}
  if(cambiato&&!doc)elenco();if(guasto)throw guasto;ultimo=Date.now()}
function allinea(){clearTimeout(timer);if(!valido()){mostra();return Promise.resolve()}if(inCorso){ancora=true;return inCorso}
  stato='lavoro';mostra();const fai=()=>navigator.locks?navigator.locks.request('ps-drive',giro):giro();
  return inCorso=(async()=>{try{do{ancora=false;await fai()}while(ancora);stato='ok'}catch(e){stato=e.codice||'drive';if(!e.codice)console.warn('Drive:',e)}finally{inCorso=null;mostra()}})()}
const tra=ms=>{if(!M.si)return;clearTimeout(timer);timer=setTimeout(allinea,ms)};

// ---- accesso ----
let _lib;const libreria=()=>_lib??=new Promise((s,n)=>{if(window.google?.accounts?.oauth2)return s();const x=el('script');x.src='https://accounts.google.com/gsi/client';x.onload=()=>s();x.onerror=()=>{_lib=null;x.remove();n(errore('rete'))};document.head.append(x)});
function entra(){if(!window.google?.accounts?.oauth2){stato='attesa';mostra();libreria().then(()=>{stato='';mostra();avvisa('Ora premi di nuovo «Accedi con Google».')},()=>{stato='rete';mostra()});return}
  cliente=google.accounts.oauth2.initTokenClient({client_id:CLIENTE,scope:PERMESSO,...(M.chi?.email&&M.si?{login_hint:M.chi.email}:{}),callback:dentro,error_callback:e=>{avvisa(e?.type==='popup_failed_to_open'?'Il browser ha bloccato la finestra di Google. Consenti le finestre per questo sito e riprova.':'Accesso non completato.')}});cliente.requestAccessToken({prompt:M.si?'':'select_account'})}
async function dentro(r){if(r.error||!google.accounts.oauth2.hasGrantedAllScopes(r,PERMESSO))return avvisa('Senza il permesso per Google Drive non posso salvare i documenti.');
  let u;try{const x=await fetch(API+'drive/v3/about?fields=user(displayName,emailAddress)',{headers:{Authorization:'Bearer '+r.access_token}});if(!x.ok)throw 0;u=(await x.json()).user}catch{return avvisa('Google non risponde. Riprova tra poco.')}
  rileggi();const altro=M.chi&&M.chi.email!==u.emailAddress;if(altro){M.base={};M.via={};M.cartella=''}
  Object.assign(M,{si:true,t:r.access_token,fine:Date.now()+((+r.expires_in||3600)-90)*1000,chi:{nome:u.displayName||'',email:u.emailAddress},cambio:!!altro||!!M.cambio});ricorda();stato='';
  try{navigator.storage?.persist?.()}catch{}
  if(M.cambio){mostra();if(!$('#dDrive').open)$('#dDrive').showModal()}else allinea()}
// Non si revoca il permesso: è lo stesso di Pocket GM Screen e lo scollegherebbe
function esci(){rileggi();Object.assign(M,{si:false,t:'',fine:0,cambio:false});ricorda();stato='';mostra();avvisa('Sei uscito. I documenti restano in questo browser e su Drive.')}

// ---- cosa si vede ----
const ORA=()=>new Date(ultimo).toLocaleTimeString('it',{hour:'2-digit',minute:'2-digit'});
function frase(){if(!M.si)return'';if(M.cambio)return'Conferma l’account';if(!valido()||stato==='scaduto')return'Drive in pausa';
  return{lavoro:'Salvo su Drive…',rete:'Sei senza internet: salvo su Drive appena torna',pieno:'Il tuo Google Drive è pieno',rifiutato:'Google Drive ha rifiutato il salvataggio',manca:'Un file non si trova più su Drive',file:'Un file su Drive non si legge',drive:'Google Drive non risponde'}[stato]||(sospesi?'C’è una versione diversa su Drive: torna ai documenti':ultimo?'Tutto su Drive, '+ORA():'Collegato a Drive')}
function mostra(){const f=frase(),pausa=M.si&&!M.cambio&&!valido(),s=$('#stato');
  $('#bDrive').textContent=M.si?(pausa?'Riprendi Drive':'Drive'):'Accedi';$('#bDrive').title=M.si?M.chi?.email||'':'Accedi con Google e salva su Drive';
  $('#driveRiga').textContent=f;$('#driveRiga').hidden=!f;
  if(doc&&f&&!tDig&&!/Non salvato/.test(s.textContent))s.textContent=f;$('#bDriveE').hidden=!pausa;
  $('#drvFuori').hidden=!!M.si||!web;$('#drvFile').hidden=web;$('#drvCambio').hidden=!M.cambio;$('#drvDentro').hidden=!M.si||!!M.cambio;
  $$('.drvChi').forEach(e=>e.textContent=M.chi?.email||'');$('#drvStato').textContent=f;
  $('#drvEntra').hidden=!web||!!M.si&&!pausa;$('#drvEntra').textContent=stato==='attesa'?'Un momento…':pausa?'Riprendi con Google':'Accedi con Google';$('#drvEntra').disabled=stato==='attesa';
  $('#drvOra').hidden=!valido();$('#drvOra').disabled=stato==='lavoro';$('#drvSi').hidden=!M.cambio;$('#drvEsci').hidden=!M.si}
const apriFinestra=()=>{if(web)libreria().catch(()=>{});mostra();$('#dDrive').showModal()};
$('#bDrive').onclick=()=>M.si&&!M.cambio&&!valido()?entra():apriFinestra();$('#bDriveE').onclick=entra;$('#drvEntra').onclick=entra;$('#drvOra').onclick=allinea;$('#drvEsci').onclick=esci;
$('#drvSi').onclick=()=>{rileggi();M.cambio=false;ricorda();allinea()};
if(web){if(M.si)libreria().catch(()=>{});mostra();allinea();addEventListener('online',()=>tra(1500));document.addEventListener('visibilitychange',()=>{if(!document.hidden){rileggi();if(Date.now()-ultimo>60000)tra(500);else mostra()}});setInterval(()=>{if(M.si&&!valido())mostra()},30000)}else mostra();
return{salvato:()=>{if(M.si){mostra();tra(6000)}},casa:()=>tra(300),collegato:()=>!!M.si,
  elimina:id=>{rileggi();if(M.si&&M.base[id]){M.via[id]=1;ricorda();tra(300)}},allinea}})();
