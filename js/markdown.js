// ---- Pulizia dell'HTML e conversione Markdown <-> pagina ----
const TAG=new Set('P H1 H2 H3 H4 H5 H6 B STRONG I EM U S STRIKE DEL SUB SUP BR HR UL OL LI TABLE THEAD TBODY TR TH TD BLOCKQUOTE DIV SPAN A IMG CODE PRE'.split(' '));
const STILI=new Set('color background-color font-family font-size text-align width height left top z-index transform opacity line-height margin-top margin-bottom'.split(' '));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const okStile=(k,v)=>STILI.has(k)&&!/url|expression|var\(|[;<>{}\\]/i.test(v);
const hex=v=>v.replace(/rgb\((\d+), ?(\d+), ?(\d+)\)/g,(_,...n)=>'#'+n.slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join(''));
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};

function pulisci(html,esterno){
  const d=new DOMParser().parseFromString(html,'text/html'),out=document.createElement('div');
  const vai=(da,a)=>{for(const n of [...da.childNodes]){
    if(n.nodeType===3){a.append(esterno?n.data.replace(/\s+/g,' '):n.data);continue}
    if(n.nodeType!==1||/^(SCRIPT|STYLE|TITLE|HEAD|META|LINK|TEMPLATE|IFRAME|OBJECT|SVG|MATH)$/i.test(n.nodeName))continue;
    let t=n.nodeName;if(t==='FONT')t='SPAN';
    if(!TAG.has(t)){vai(n,a);continue}
    const w=n.style.fontWeight;
    if(esterno&&t==='B'&&w==='normal'){vai(n,a);continue}
    if(esterno&&t==='SPAN'){if(+w>=600||w==='bold')t='B';else if(n.style.fontStyle==='italic')t='I';else{vai(n,a);continue}}
    if(esterno&&t==='DIV'&&!n.classList.contains('blocco')){if([...n.children].some(c=>/^(P|DIV|H\d|UL|OL|TABLE)$/.test(c.nodeName))){vai(n,a);continue}t='P'}
    const e=document.createElement(t);
    const cl=[...n.classList].filter(c=>/^[a-zA-Z][\w-]*$/.test(c)&&!(esterno&&/^Mso/.test(c)));if(cl.length)e.className=cl.join(' ');
    for(const k of n.style){const v=n.style.getPropertyValue(k);if(okStile(k,v)&&(!esterno||k==='text-align'||t==='IMG'&&k==='width'))e.style.setProperty(k,v)}
    for(const k of ['alt','colspan','rowspan','data-cont'])if(n.hasAttribute(k))e.setAttribute(k,n.getAttribute(k));
    if(t==='A'&&/^(https?:|mailto:|#)/i.test(n.getAttribute('href')||''))e.setAttribute('href',n.getAttribute('href'));
    if(t==='IMG'){const a0=n.dataset.a,s=n.getAttribute('src')||'';if(a0&&/^[\w:-]+$/.test(a0))e.dataset.a=a0;else if(/^https?:/i.test(s))e.setAttribute('src',s);else continue}
    vai(n,e);a.append(e)}};
  vai(d.body,out);return out}

// attributi tipo  nota,largo,width:200px
function attr(s){const r={cl:[],st:{}};for(const p of s.match(/(?:"[^"]*"|\([^)]*\)|[^,"(])+/g)||[]){const m=p.trim().match(/^([\w-]+)\s*:\s*(.+)$/);if(m){const v=m[2].replace(/"/g,'');r.st[m[1]]=v}else if(/^[a-zA-Z][\w-]*$/.test(p.trim()))r.cl.push(p.trim())}return r}
function applica(e,a){a.cl.forEach(c=>e.classList.add(c));for(const k in a.st)if(okStile(k,a.st[k]))e.style.setProperty(k,a.st[k])}
const daStile=e=>[...e.style].filter(k=>STILI.has(k)).map(k=>{const v=hex(e.style.getPropertyValue(k)).replace(/"/g,'');return k+':'+(/[ ,]/.test(v)&&!/^\w+\([^)]*\)$/.test(v)?'"'+v+'"':v.replace(/\s/g,''))});
const NOMI={note:'nota',descriptive:'lettura',quote:'citazione',monster:'scheda',wide:'largo',toc:'indice',frontCover:'copertina',classTable:'largo'};

function inl(s){let o='',i=0;
  const chiudi=(d,k)=>{for(;k<s.length;k++){if(s[k]==='\\'){k++;continue}if(s.startsWith(d,k)){if(d.length===1&&s[k+1]===d){const f=chiudi(d+d,k+2);if(f<0)return -1;k=f+1;continue}if(d==='**'&&s[k+2]==='*'&&s[k+3]!=='*')k++;if(!/\s/.test(s[k-1]))return k}}return -1};
  while(i<s.length){const r=s.slice(i);let m;
    if(m=r.match(/^\\([\\*_~`\[\]{}|<>#!:.+>-])/)){o+=esc(m[1]);i+=2;continue}
    if(m=r.match(/^`([^`]+)`/)){o+='<code>'+esc(m[1])+'</code>';i+=m[0].length;continue}
    if(m=r.match(/^!\[([^\]]*)\]\(([^)\s]*)\)(?:\{([^}]*)\})?/)){const e=el('img');e.alt=m[1];if(m[2].startsWith('img:'))e.dataset.a=m[2].slice(4);else if(/^https?:/i.test(m[2]))e.setAttribute('src',m[2]);applica(e,attr(m[3]||''));o+=e.outerHTML;i+=m[0].length;continue}
    if(m=r.match(/^\[([^\]]+)\]\(([^)\s]+)\)/)){o+=/^(https?:|mailto:|#)/i.test(m[2])?`<a href="${esc(m[2])}">${inl(m[1])}</a>`:inl(m[1]);i+=m[0].length;continue}
    if(r.startsWith('{{')){let d=0,k=i;for(;k<s.length;k++){if(s.startsWith('{{',k)){d++;k++}else if(s.startsWith('}}',k)){d--;k++;if(!d)break}}
      if(!d){const q=s.slice(i+2,k-1),x=q.match(/^((?:"[^"]*"|\([^)]*\)|[^\s"(])*)\s?([\s\S]*)$/),e=el('span');applica(e,attr(x[1]));e.innerHTML=inl(x[2]);o+=e.outerHTML;i=k+1;continue}}
    if(m=r.match(/^<(\/?(?:u|sub|sup|br|b|i|s)) ?\/?>/i)){o+='<'+m[1]+'>';i+=m[0].length;continue}
    let fatto=0;for(const[d,t]of[['**','b'],['~~','s'],['*','i'],['_','i']])if(r.startsWith(d)&&r[d.length]&&!/\s/.test(r[d.length])){const k=chiudi(d,i+d.length);if(k>0){o+=`<${t}>${inl(s.slice(i+d.length,k))}</${t}>`;i=k+d.length;fatto=1;break}}
    if(fatto)continue;o+=esc(s[i++])}
  return o}

function blocchi(L,lib){const out=[];let i=0;
  const conta=l=>(l.match(/\{\{/g)||[]).length-(l.match(/\}\}/g)||[]).length;
  const celle=l=>l.trim().replace(/^\||(?<!\\)\|$/g,'').split(/(?<!\\)\|/).map(x=>x.trim());
  const speciale=l=>/^(#{1,6} |\\column|:+\s*$|___+\s*$|---+\s*$|\s*([-*+]|\d+[.)]) |> ?|```|\{[^{])/.test(l)||/^\{\{/.test(l)&&conta(l)>0;
  const lista=()=>{const ind=l=>l.match(/^\s*/)[0].length,b=ind(L[i]),ord=/^\s*\d/.test(L[i]),u=el(ord?'ol':'ul');
    while(i<L.length){const m=L[i].match(/^(\s*)([-*+]|\d+[.)]) (.*)$/);if(!m||m[1].length<b||/\d/.test(m[2])!==ord&&m[1].length===b)break;if(m[1].length>b+1&&u.lastChild){u.lastChild.append(lista());continue}u.append(el('li','',inl(m[3])));i++}return u};
  while(i<L.length){const l=L[i];let m;
    if(!l.trim()){i++;continue}
    if(/^\\column/.test(l)){out.push(el('div','salta'));i++;continue}
    if(/^:+\s*$/.test(l)){for(const _ of l.trim())out.push(el('div','spazio'));i++;continue}
    if(/^(___+|---+)\s*$/.test(l)){out.push(el('hr'));i++;continue}
    if((m=l.match(/^\{([^{}]*)\}\s*$/))&&out.length){applica(out.at(-1),attr(m[1]));i++;continue}
    if(m=l.match(/^(#{1,6}) +(.*)$/)){out.push(el('h'+Math.min(4,m[1].length),'',inl(m[2])));i++;continue}
    if(/^```/.test(l)){const b=[];i++;while(i<L.length&&!/^```/.test(L[i]))b.push(L[i++]);i++;out.push(el('pre','',esc(b.join('\n'))));continue}
    if((m=l.match(/^\{\{([^\s}]*)\s*(\}\})?\s*$/))&&!/^ico,/.test(m[1])){const a=attr(m[1]);a.cl=a.cl.map(c=>NOMI[c]||c);let dentro=[];i++;
      if(!m[2]){let d=1;while(i<L.length){d+=conta(L[i]);if(d<=0)break;dentro.push(L[i++])}i++}
      if(a.cl.some(c=>/^(pageNumber|footnote)$/.test(c)))continue;
      const libero=a.cl.includes('obj')||a.cl.includes('casella');
      if(libero&&lib){const o=el('div');applica(o,a);o.classList.remove('casella');o.classList.add('obj');const f=blocchi(dentro,null),im=f.length===1&&f[0].querySelector('img');if(im&&!a.cl.includes('casella'))o.append(im);else{const b=el('div','box');b.append(...f);o.append(b)}lib.push(o)}
      else{const o=el('div','blocco');applica(o,a);o.append(...blocchi(dentro,lib));out.push(o)}continue}
    if(/\|/.test(l)&&/^[\s|:-]*-[\s|:-]*$/.test(L[i+1]||'')&&/\|/.test(L[i+1])){const al=celle(L[i+1]).map(c=>/^:.*:$/.test(c)?'center':/:$/.test(c)?'right':'');const r=(c,t)=>'<tr>'+c.map((x,j)=>`<${t}${al[j]?` style="text-align:${al[j]}"`:''}>${inl(x)}</${t}>`).join('')+'</tr>';let h='<thead>'+r(celle(l),'th')+'</thead><tbody>';i+=2;while(i<L.length&&/\|/.test(L[i]))h+=r(celle(L[i++]),'td');out.push(el('table','',h+'</tbody>'));continue}
    if(/^\s*([-*+]|\d+[.)]) /.test(l)){out.push(lista());continue}
    if(/^> ?/.test(l)){const b=[];while(i<L.length&&/^>/.test(L[i]))b.push(L[i++].replace(/^> ?/,''));const q=el('blockquote');q.append(...blocchi(b,null));out.push(q);continue}
    if(m=l.match(/^(.*\S) *:: *(.*)$/)){out.push(el('p','',inl(m[1])+' '+inl(m[2])));i++;continue}
    const b=[l];i++;while(i<L.length&&L[i].trim()&&!speciale(L[i])&&!/ ::/.test(L[i]))b.push(L[i++]);
    const p=el('p','',inl(b.join(' ')));if(!p.textContent.trim()&&p.children.length===1&&p.firstElementChild.nodeName==='IMG')p.className='fig';out.push(p)}
  return out}

function daMd(t){const pag=[];let cur=null;
  const V={};t=t.replace(/\r/g,'').replace(/^\[([\wÀ-ÿ ]+)\]: *(?!https?:)(.+)$/gm,(_,k,v)=>(V[k.trim()]=v,''));t=t.replace(/\$\[([\wÀ-ÿ ]+)\]/g,(x,k)=>V[k.trim()]??x).replace(/<!--[\s\S]*?-->/g,'');
  const nuova=a=>{pag.push(cur={cols:a.st.cols||pag.at(-1)?.cols||'2',auto:a.cl.includes('auto'),num:a.cl.includes('nonumero')?'no':'',tipo:a.cl.find(c=>Object.hasOwn(TIPI,c))||'',bg:a.st.sfondo||'',bgp:(a.st.inquadra||'').replace(/_/g,' '),conta:a.cl.find(c=>c==='salta'||c==='riparti')||'',L:[]})};
  for(const l of t.replace(/\r/g,'').split('\n')){const m=l.match(/^\\page(?:\s*\{([^}]*)\})?\s*$/);if(m){if(pag.length===1&&!cur.L.join('').trim())pag.pop();nuova(attr(m[1]||''))}else{if(!cur)nuova(attr(''));cur.L.push(l)}}
  return pag.map(p=>{const lib=[],b=blocchi(p.L,lib);const h=a=>a.map(e=>e.outerHTML).join('');return{cols:p.cols,auto:p.auto,num:p.num,tipo:p.tipo,bg:p.bg,bgp:p.bgp,conta:p.conta,html:pulisci(h(b)).innerHTML,lib:pulisci(h(lib)).innerHTML}})}

const scappa=s=>s.replace(/[\\*_`~\[\]<]|\{\{|\}\}/g,c=>[...c].map(x=>'\\'+x).join(''));
function mdInl(n){let o='';for(const c of n.childNodes){
  if(c.nodeType===3){o+=scappa(c.data.replace(/[\n\t\u200b]+/g,' '));continue}if(c.nodeType!==1)continue;
  const t=c.nodeName;if(t==='BR'){o+='<br>';continue}
  if(t==='IMG'){const a=[...c.classList,...daStile(c)];o+=`![${c.alt.replace(/[\[\]]/g,'')}](${c.dataset.a?'img:'+c.dataset.a:c.getAttribute('src')||''})${a.length?'{'+a.join(',')+'}':''}`;continue}
  if(c.classList.contains('ico')){o+=`{{${[...c.classList].join(',')} }}`;continue}
  let x=mdInl(c);if(!x)continue;const [,a,b,z]=x.match(/^(\s*)([\s\S]*?)(\s*)$/);if(!b){o+=x;continue}
  const d={B:'**',STRONG:'**',I:'_',EM:'_',S:'~~',STRIKE:'~~',DEL:'~~'}[t];
  let y=d?d+b+d:/^(U|SUB|SUP)$/.test(t)?`<${t.toLowerCase()}>${b}</${t.toLowerCase()}>`:t==='A'&&c.getAttribute('href')?`[${b}](${c.getAttribute('href')})`:t==='CODE'?'`'+c.textContent+'`':b;
  const s=[...(t==='SPAN'?c.classList:[]),...daStile(c)];if(s.length)y=`{{${s.join(',')} ${y}}}`;
  o+=a+y+z}return o}
function mdBlocchi(n){const R=[];
  const inj=(e,no=[])=>{const a=[...[...e.classList].filter(c=>!no.includes(c)),...daStile(e)];return a.length?'\n{'+a.join(',')+'}':''};
  const lista=(u,p)=>[...u.children].map((li,k)=>{const c=li.cloneNode(true),sub=[...c.children].filter(x=>/^[UO]L$/.test(x.nodeName));sub.forEach(x=>x.remove());return p+(u.nodeName==='OL'?k+1+'. ':'- ')+mdInl(c).trim()+sub.map(x=>'\n'+lista(x,p+'   ')).join('')}).join('\n');
  let sciolto='';const scarica=()=>{if(sciolto.trim())R.push(sciolto.trim());sciolto=''};
  for(const e of n.childNodes){if(e.nodeType===3||e.nodeType===1&&/^(B|I|U|S|SPAN|A|EM|STRONG|BR|IMG|CODE|SUB|SUP)$/.test(e.nodeName)){const w=el('p');w.append(e.cloneNode(true));sciolto+=mdInl(w);continue}
    if(e.nodeType!==1)continue;scarica();const t=e.nodeName;
    if(/^H\d$/.test(t))R.push('#'.repeat(+t[1])+' '+(mdInl(e).replace(/<br>/g,' ').trim())+inj(e));
    else if(t==='HR')R.push('___');else if(/^[UO]L$/.test(t))R.push(lista(e,'')+inj(e));
    else if(t==='PRE')R.push('```\n'+e.textContent+'\n```');
    else if(t==='BLOCKQUOTE')R.push(mdBlocchi(e).split('\n').map(x=>'> '+x).join('\n'));
    else if(t==='TABLE'){const r=[...e.rows].map(x=>[...x.cells].map(c=>mdInl(c).trim().replace(/\|/g,'\\|')||' '));if(!r.length)continue;const al=[...e.rows[0].cells].map(c=>({center:':-:',right:'--:'}[c.style.textAlign]||'---'));R.push([r[0],al,...r.slice(1)].map(x=>'| '+x.join(' | ')+' |').join('\n')+inj(e))}
    else if(e.classList.contains('salta'))R.push('\\column');else if(e.classList.contains('spazio'))R.push(':');
    else if(t==='DIV'){const a=[...[...e.classList].filter(c=>c!=='blocco'),...daStile(e)].join(',');R.push(e.classList.contains('indice')?`{{${a}}}`:`{{${a||'gruppo'}\n${mdBlocchi(e)}\n}}`)}
    else{let x=mdInl(e).trim()||'<br>';if(!/^!\[/.test(x))x=x.replace(/^([#>+-]|\d+[.)]|:)(?=[\s:]|$)/,m=>m.length>1?m.slice(0,-1)+'\\'+m.at(-1):'\\'+m);R.push(x.replace(/ ::/g,' \\::')+inj(e,['fig']))}}
  scarica();return R.join('\n\n')}
function unisci(a,b){const f=b.firstElementChild,u=a.lastElementChild;if(f?.dataset.cont&&u&&u.nodeName===f.nodeName){if(u.nodeName==='TABLE'){f.tHead?.remove();(u.tBodies[0]||u).append(...f.querySelectorAll('tr'))}else if(/^(DIV|UL|OL|BLOCKQUOTE)$/.test(u.nodeName))unisci(u,f);else u.append(...f.childNodes);f.remove();u.normalize()}else f?.removeAttribute('data-cont');a.append(...b.childNodes)}
function inMd(pagine){const R=[];let acc=null;
  const chiudi=()=>{if(acc)R.push(acc.t+[mdBlocchi(acc.d),...acc.l].filter(Boolean).join('\n\n'))};
  pagine.forEach((p,k)=>{const d=pulisci(p.html),l=[...pulisci(p.lib).children].map(o=>{const b=o.querySelector('.box'),a=['z-index','left','top','width','height','transform','opacity'].filter(x=>o.style.getPropertyValue(x)).map(x=>x+':'+o.style.getPropertyValue(x).replace(/\s/g,''));return `{{${[b?'casella':'obj',...[...o.classList].filter(c=>c!=='obj'),...a].join(',')}\n${mdBlocchi(b||o)}\n}}`});
    if(p.auto&&acc&&!l.length){unisci(acc.d,d);return}
    chiudi();const a=[p.auto?'auto':'',p.tipo||'',p.num==='no'?'nonumero':'','cols:'+p.cols,p.bg?'sfondo:'+p.bg:'',p.bg&&p.bgp?'inquadra:'+p.bgp.replace(/ /g,'_'):'',p.conta||''].filter(Boolean).join(',');
    acc={d,l,t:k===0&&a==='cols:2'?'':`\\page{${a}}\n\n`}});chiudi();return R.join('\n\n')+'\n'}
