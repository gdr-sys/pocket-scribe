// ---- Pagine: disegno, scorrimento automatico del testo, cronologia, archivio ----
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let doc=null,zoom=1,adatta=true,storia=[],qui=-1,componendo=false;
const URLS={};
const srcDi=a=>{if(a.startsWith('dec:'))return DEC[a.slice(4)]?.[1]||'';const d=doc?.res[a];if(!d)return'';return URLS[a]??=URL.createObjectURL(blobDa(d))};
function blobDa(d){const[h,b]=d.split(','),s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Blob([u],{type:h.match(/:(.*?);/)[1]})}
const pagine=()=>$$('#fogli .pagina'),corpoDi=p=>$('.corpo',p);
const scala=()=>{const p=$('#fogli .pagina');return p?p.getBoundingClientRect().width/p.offsetWidth:1};

function prepara(r){$$('img',r).forEach(i=>{if(i.dataset.a&&!i.src)i.src=srcDi(i.dataset.a);i.draggable=false;i.toggleAttribute('data-tinta',!!tinta(i.dataset.a))});$$('.salta,.spazio,.fig,.indice,.ico,hr',r).forEach(e=>e.contentEditable='false')}
function nuovoFoglio(p){const f=el('div','foglio');f.innerHTML=`<div class="barra-pag"><span></span><button data-g="col" title="Numero di colonne"></button><button data-g="piu" title="Aggiungi una pagina dopo questa">${ico('piu')} Pagina</button><button data-g="menu" title="Altre azioni sulla pagina" aria-label="Altre azioni sulla pagina">${ico('punti')}</button></div><div class="mia no-stampa"><button data-g="foto">${ico('img')} <span></span></button><button data-g="inquadra">Inquadra</button><button data-g="togli">Togli</button></div><section class="pagina"><div class="sfondo"></div><div class="corpo" contenteditable="true" spellcheck="true" aria-label="Testo della pagina"></div><div class="liberi"></div><div class="piede"><span></span><b></b></div></section>`;
  const s=$('.pagina',f);s.dataset.cols=p.cols||'2';s.dataset.num=p.num||'';if(p.auto)s.dataset.auto=1;if(p.tipo&&Object.hasOwn(TIPI,p.tipo))s.dataset.tipo=p.tipo;if(p.bg)s.dataset.bg=p.bg;if(p.bgp)s.dataset.bgp=p.bgp;if(p.conta==='salta'||p.conta==='riparti')s.dataset.conta=p.conta;
  const c=corpoDi(s);c.append(...pulisci(p.html||'').childNodes);if(!c.firstChild)c.append(el('p','','<br>'));$('.liberi',s).append(...pulisci(p.lib||'').childNodes);prepara(s);sfondo(s);return f}
function sfondo(s){const b=s.dataset.bg,u=b?srcDi(b):'',z=$('.sfondo',s);z.replaceChildren();if(u){const i=el('img');i.alt='';i.draggable=false;i.src=u;const[x,y,k]=(s.dataset.bgp||'50 50 1').split(' ').map(Number);i.style.objectPosition=i.style.transformOrigin=`${x||0}% ${y||0}%`;i.style.transform=`scale(${Math.min(4,Math.max(1,k||1))})`;z.append(i)}const m=$('.mia',s.parentNode);if(m){m.hidden=!b&&!s.dataset.tipo;$('[data-g=foto] span',m).textContent=b?'Cambia immagine':'Metti una tua immagine';$('[data-g=inquadra]',m).hidden=$('[data-g=togli]',m).hidden=!b}}
function numeri(){let n=0;return pagine().map(s=>s.dataset.conta==='salta'?'':s.dataset.conta==='riparti'?(n=1):++n)}
function etichette(){const N=numeri();let capo='';const PA=doc.piedeAuto;pagine().forEach((s,i)=>{const f=s.parentNode;if(PA){const h=$$(PA,corpoDi(s)).filter(x=>x.textContent.trim());if(h.length)capo=h.at(-1).textContent.trim()}if(doc.filigrana)s.dataset.fil=doc.filigrana;else delete s.dataset.fil;s.id='p'+(i+1);$('.barra-pag span',f).textContent='Pagina '+(i+1);$('[data-g=col]',f).textContent=s.dataset.cols==='1'?'1 colonna':s.dataset.cols+' colonne';$('.piede span',s).textContent=PA?capo:doc.piede||'';$('.piede b',s).textContent=N[i]})}
function netto(r){const c=r.cloneNode(true);$$('[contenteditable],[draggable]',c).forEach(e=>{e.removeAttribute('contenteditable');e.removeAttribute('draggable');e.removeAttribute('spellcheck')});$$('img[data-a]',c).forEach(i=>i.removeAttribute('src'));$$('[style=""]',c).forEach(e=>e.removeAttribute('style'));$$('[id]',c).forEach(e=>e.removeAttribute('id'));return c.innerHTML}
const leggi=()=>pagine().map(s=>({cols:s.dataset.cols,auto:!!s.dataset.auto,num:s.dataset.num||'',tipo:s.dataset.tipo||'',bg:s.dataset.bg||'',bgp:s.dataset.bgp||'',conta:s.dataset.conta||'',html:netto(corpoDi(s)),lib:netto($('.liberi',s))}));
function aspetto(e,d){e.dataset.tema=d.tema;e.dataset.formato=d.formato;let c=$('#cssTinte')||document.head.appendChild(Object.assign(el('style'),{id:'cssTinte'}));if(e.id==='fogli')c.textContent=`#fogli .pagina{${d.tit?'--tit:'+d.tit+';':''}${d.acc?'--acc:'+d.acc+';':''}${d.carta?'--carta:'+d.carta+';':''}${d.corpo?'font-size:'+d.corpo+'px;':''}}`}
const CHIAVI=['tema','formato','tit','acc','carta','corpo','piede','css','ritocchi','font','filigrana','piedeAuto','livelli'];
function vesti(){$('#cssStampa').textContent=`@page{size:${FORMATI[doc.formato][1]};margin:0}`;$('#cssUtente').textContent=cssFont(doc)+cssDoc(doc,'#fogli');riempiFont?.()}
function disegna(pp){aspetto($('#fogli'),doc);vesti();$('#fogli').replaceChildren(...pp.map(nuovoFoglio));scorri();metti()}
function metti(){const f=$('#fogli'),t=$('#tavolo'),p=$('#fogli .pagina');if(!p||$('#editor').hidden)return;const cs=getComputedStyle(t);if(adatta)zoom=Math.min(1.25,(t.clientWidth-parseFloat(cs.paddingLeft)*2)/f.offsetWidth);f.style.setProperty('--ing',Math.max(1,.95/zoom));f.style.transform=`scale(${zoom})`;$('#tela').style.width=f.offsetWidth*zoom+'px';$('#tela').style.height=f.offsetHeight*zoom+'px';$('#zv').textContent=Math.round(zoom*100)+'%';segui?.()}

// ---- cursore ----
function salvaCursore(){const s=getSelection();if(!s.rangeCount)return null;const r=s.getRangeAt(0),e=(r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentNode).closest?.('#fogli .corpo');if(!e)return null;
  const m2=r.collapsed?null:el('span'),m=el('span');if(m2){const x=r.cloneRange();x.collapse(false);x.insertNode(m2);m2.dataset.cur=1}const y=r.cloneRange();y.collapse(true);y.insertNode(m);m.dataset.cur=1;return[m,m2]}
function rimettiCursore(c){if(!c)return;const[m,m2]=c;if(!m.isConnected)return;const h=m.closest('.corpo');if(h&&document.activeElement!==h&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.nodeName))h.focus({preventScroll:true});
  const pos=x=>{const p=x.parentNode,i=[...p.childNodes].indexOf(x);x.remove();const a=p.childNodes[i-1],b=p.childNodes[i];if(a?.nodeType===3){const n=a.length;if(b?.nodeType===3){a.appendData(b.data);b.remove()}return[a,n]}return b?.nodeType===3?[b,0]:[p,i]};
  let fine=m2?.isConnected?pos(m2):null;const ini=pos(m);if(fine&&!fine[0].isConnected)fine=null;const s=getSelection();try{fine?s.setBaseAndExtent(...ini,...fine):s.collapse(...ini)}catch{s.collapse(...ini)}}

// ---- il testo in eccesso passa alla pagina dopo, come in Word ----
const pieno=c=>c.scrollWidth>c.clientWidth+8||c.scrollHeight>c.clientHeight+8;
function fuori(e,B){for(const r of e.getClientRects())if(r.height&&(r.left>=B.right-2||r.top>=B.bottom-1||r.bottom>B.bottom+4))return true;return false}
function spezza(e,B){ // taglia un blocco lungo; restituisce la parte che va alla pagina dopo
  const guscio=()=>{const g=e.cloneNode(false);g.dataset.cont=1;g.classList.remove('capo');if(!g.className)g.removeAttribute('class');return g};
  if(e.nodeName==='TABLE'){const tb=e.tBodies[0],rr=[...(tb?.rows||[])],k=rr.findIndex(r=>fuori(r,B));if(k<1)return null;const g=guscio(),b=el('tbody');if(e.tHead)g.append(e.tHead.cloneNode(true));b.append(...rr.slice(k));g.append(b);return g}
  if(/^(UL|OL|DIV|BLOCKQUOTE)$/.test(e.nodeName)&&!e.matches('.indice,.copertina,.affianca')){const k=[...e.children].findIndex(r=>fuori(r,B));if(k<0)return null;const resto=spezza(e.children[k],B);if(!resto){let j=k;while(j>0&&/^H\d$/.test(e.children[j-1].nodeName))j--;if(j<1)return null;const g=guscio();if(e.nodeName==='OL')g.setAttribute('start',(+e.getAttribute('start')||1)+j);g.append(...[...e.children].slice(j));return g}
    const g=guscio();g.append(resto,...[...e.children].slice(k+1));return g}
  if(e.nodeName!=='P'||e.matches('.fig'))return null;
  const w=document.createTreeWalker(e,4),T=[];let tot=0;while(w.nextNode()){T.push([w.currentNode,tot]);tot+=w.currentNode.length}if(tot<60)return null;
  const punto=o=>{for(const[n,s]of T)if(o<s+n.length)return[n,o-s];const u=T.at(-1);return[u[0],u[0].length]};
  const via=o=>{const r=document.createRange(),[n,i]=punto(o);r.setStart(n,i);r.setEnd(n,Math.min(i+1,n.length));const q=r.getClientRects(),b=q[q.length-1];return b&&(b.left>=B.right-2||b.bottom>B.bottom+3)};
  let a=0,b=tot;while(a<b){const m=(a+b)>>1;via(m)?b=m:a=m+1}
  let[n,i]=punto(a);while(i>0&&!/\s/.test(n.data[i-1]))i--;if(a<30||tot-a<1)return null;
  const r=document.createRange();r.setStart(n,i);r.setEnd(e,e.childNodes.length);const g=guscio();g.append(r.extractContents());return g.textContent?g:null}
const firma=c=>c.childElementCount+'|'+c.textContent.length+'|'+(c.firstElementChild?.textContent.slice(0,60)||'');
function scorri(){if(componendo)return;const da=pagine();const serve=da.some(s=>s.dataset.auto||pieno(corpoDi(s)));
  if(serve){const y=$('#tavolo').scrollTop,cur=salvaCursore();let i=0;
    for(;i<400;i++){const S=pagine(),s=S[i];if(!s)break;const c=corpoDi(s);let n=S[i+1];
      const auto=()=>n?.dataset.auto&&!$('.liberi',n).firstChild;
      while(auto()&&!pieno(c)&&corpoDi(n).firstElementChild){ // riempi con quello che c'è dopo
        const f=corpoDi(n).firstElementChild,b=el('div');b.append(f);unisci(c,b)}
      let giri=0;while(pieno(c)&&giri++<50){const B=c.getBoundingClientRect(),K=[...c.children],k=K.findIndex(e=>fuori(e,B));if(k<0)break;
        let resto=spezza(K[k],B),via=K.slice(resto?k+1:k);
        if(!resto){if(k===0)via=K.slice(1);else{let j=k-1;while(j>0&&/^H\d$/.test(K[j].nodeName)){via.unshift(K[j]);j--}}}
        if(!resto&&!via.length)break;
        if(!n?.dataset.auto){const f=nuovoFoglio({cols:s.dataset.tipo&&s.dataset.tipo!=='crediti'?'2':s.dataset.cols,num:s.dataset.tipo?'':s.dataset.num,auto:true,html:''});corpoDi($('.pagina',f)).replaceChildren();s.parentNode.after(f);n=$('.pagina',f)}
        const d=corpoDi(n);if(d.childElementCount===1&&d.firstElementChild.nodeName==='P'&&!d.textContent&&!$('img,[data-cur]',d))d.replaceChildren();
        const t=el('div');t.append(...(resto?[resto]:[]),...via);const dopo=el('div');dopo.append(...d.childNodes);unisci(t,dopo);d.append(...t.childNodes);
        if(!resto&&k===0)break}
      s.parentNode.classList.toggle('troppo',pieno(c));
      if(auto()&&!corpoDi(n).firstElementChild){n.parentNode.remove();i--;continue}
      c.firstElementChild?.dataset.cont&&!s.dataset.auto&&c.firstElementChild.removeAttribute('data-cont')}
    rimettiCursore(cur);$('#tavolo').scrollTop=y}
  else da.forEach(s=>s.parentNode.classList.remove('troppo'));
  etichette();indici();metti()}
function indici(){const I=$$('#fogli .indice');if(!I.length)return;const v=[],N=numeri(),L='h1,h2,h3,h4'.split(',').slice(0,+doc.livelli||2).join();pagine().forEach((s,i)=>$$(L,corpoDi(s)).forEach(h=>{if(h.closest('.copertina')||h.dataset.cont||/^indice( analitico)?$/i.test(h.textContent.trim())||!h.textContent.trim())return;h.id='t'+v.length;v.push([h.nodeName[1],h.textContent.trim(),N[i]||''])}));
  const W={};pagine().forEach((s,i)=>$$('.voce-ind',corpoDi(s)).forEach(x=>{const t=x.textContent.trim();if(t)(W[t.toLowerCase()]??=[t,new Map])[1].set(i+1,N[i]||i+1)}));const an='<ol>'+(Object.values(W).sort((a,b)=>a[0].localeCompare(b[0],'it')).map(([t,m])=>`<li><b>${esc(t)}</b><i></i><span>${[...m].map(([p,n])=>`<a href="#p${p}">${n}</a>`).join(', ')}</span></li>`).join('')||'<li>Seleziona una parola e scegli «Voce d’indice» nella barra in alto.</li>')+'</ol>';
  const h='<ol>'+(v.map((x,k)=>`<li class="n${x[0]}"><a href="#t${k}">${esc(x[1])}</a><i></i><span>${x[2]}</span></li>`).join('')||'<li>I titoli compariranno qui.</li>')+'</ol>';I.forEach(e=>{const x=e.matches('.analitico')?an:h;if(e.dataset.h!==x){e.innerHTML=x;e.dataset.h=x}})}

// ---- cronologia ----
const foto=()=>JSON.stringify({p:leggi(),t:CHIAVI.map(k=>doc[k]??'')});
const strada=()=>{const s=getSelection();let n=s.focusNode;if(!n||!(n.nodeType===1?n:n.parentNode).closest('#fogli .corpo'))return null;const v=[s.focusOffset];while(n.id!=='fogli'){v.unshift([...n.parentNode.childNodes].indexOf(n));n=n.parentNode}return v};
function segna(){clearTimeout(tDig);tDig=0;const f=foto();if(storia[qui]?.f!==f){storia.length=qui+1;storia.push({f,c:strada()});if(storia.length>120)storia.shift();qui=storia.length-1;doc.pagine=JSON.parse(f).p;archivia();if(Date.now()-ultimaVer>6e5)versione()}pulsanti();mdDaPagine();if(!$('#panStr').hidden)struttura()}
function caricaStato(o){CHIAVI.forEach((k,i)=>doc[k]=o.t[i]??'');doc.pagine=o.p;const y=$('#tavolo').scrollTop;scegli(null);disegna(o.p);pannelloAspetto();cssNelCampo();$('#tavolo').scrollTop=y}
function torna(d){if(tDig){scorri();segna()}const s=storia[qui+d];if(!s)return;qui+=d;const o=JSON.parse(s.f);caricaStato(o);
  if(s.c)try{let n=$('#fogli');const c=[...s.c],o=c.pop();for(const i of c)n=n.childNodes[i];n.parentElement.closest('.corpo')?.focus({preventScroll:true});getSelection().collapse(n,Math.min(o,n.length??n.childNodes.length))}catch{}
  archivia();pulsanti();mdDaPagine()}
let tDig=0;const digitato=()=>{clearTimeout(tDig);tDig=setTimeout(()=>{if(componendo)return digitato();scorri();segna()},380);$('#stato').textContent='Sto salvando…'};
const fatto=()=>{scorri();segna()};

// ---- archivio nel browser ----
let _db;const db=()=>_db??=new Promise((s,n)=>{const r=indexedDB.open('pocket_scribe',2);r.onupgradeneeded=e=>{const d=r.result;if(e.oldVersion<1){d.createObjectStore('doc',{keyPath:'id'});d.createObjectStore('res')}if(e.oldVersion<2)d.createObjectStore('ver',{keyPath:'n',autoIncrement:true}).createIndex('doc','doc')};r.onblocked=()=>avvisa('Chiudi le altre schede di Pocket Scribe e riprova.');r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();s(r.result)};r.onerror=()=>n(r.error)});
const op=async(st,m,f)=>{const d=await db();return new Promise((s,n)=>{const t=d.transaction(st,m),r=f(t.objectStore(st));t.oncomplete=()=>s(r?.result);t.onerror=t.onabort=()=>n(t.error)})};
let tArch,resSporche=false;
function archivia(){doc.quando=Date.now();clearTimeout(tArch);tArch=setTimeout(salvaOra,250)}
async function salvaOra(){clearTimeout(tArch);if(!doc)return;const{res,...d}=doc;try{await op('doc','readwrite',s=>s.put(d));if(resSporche){resSporche=false;await op('res','readwrite',s=>s.put(res,d.id))}$('#stato').textContent='Salvato in questo browser';if(typeof Drive!=='undefined')Drive.salvato()}catch(e){resSporche=true;$('#stato').textContent='Non salvato: esporta una copia'}}

// ---- versioni: una ogni dieci minuti di lavoro, all'apertura e alla chiusura, più quelle con un nome ----
let ultimaVer=0;
const versioniDi=async id=>(await op('ver','readonly',s=>s.index('doc').getAll(id))).sort((a,b)=>b.n-a.n);
async function versione(nome=''){if(!doc)return false;ultimaVer=Date.now();const v={doc:doc.id,quando:ultimaVer,nome,titolo:doc.titolo,f:foto()};
  try{const V=await versioniDi(v.doc);if(V[0]?.f===v.f){if(nome&&!V[0].nome)await op('ver','readwrite',s=>s.put({...V[0],nome}));return true}
    await op('ver','readwrite',s=>s.add(v));for(const x of V.filter(x=>!x.nome).slice(39))await op('ver','readwrite',s=>s.delete(x.n));return true}catch{return false}}

// caratteri e immagini arrivano dopo il testo: quando sono pronti l'impaginazione si rifà
let tRifai;const rifai=()=>{clearTimeout(tRifai);tRifai=setTimeout(()=>{if(!doc||$('#editor').hidden)return;if(componendo||tDig)return rifai();scorri()},120)};
document.fonts.addEventListener('loadingdone',rifai);$('#fogli').addEventListener('load',e=>{if(e.target.closest?.('.corpo'))rifai()},true);
