// ---- Decorazioni, modelli e blocchi pronti (tutto materiale originale) ----
const svg=(vb,b)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb}" width="${vb.split(' ')[0]*4}" height="${vb.split(' ')[1]*4}">${b}</svg>`);
const DEC={
 paesaggio:['Torre al tramonto',svg('200 130',`<defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="#3d2a5c"/><stop offset=".6" stop-color="#c4566a"/><stop offset="1" stop-color="#f3b27a"/></linearGradient><linearGradient id="a" x2="0" y2="1"><stop stop-color="#e79a7c"/><stop offset="1" stop-color="#5a3560"/></linearGradient></defs><path fill="url(#c)" d="M0 0h200v130H0z"/><circle cx="138" cy="62" r="17" fill="#ffe3b0"/><path fill="#a34a6b" d="M0 82c22-6 30-26 48-25s20 17 38 14 26-22 44-15 34 22 70 12v62H0z"/><path fill="#7a3a63" d="M0 96c30-14 52-4 78-9s50-12 122 5v38H0z"/><path fill="url(#a)" d="M0 108c60-10 140-8 200-2v24H0z"/><path fill="#2b1836" d="M0 130v-14c18-12 40-22 62-20 24 3 34 18 60 20s52 0 78 6v8z"/><path fill="#2b1836" d="M50 98l3-46h-4v-9h5v4h4v-4h6v4h4v-4h5v9h-4l3 46z"/><path fill="#1c0f26" d="M63 47h2v-4h4v4h4v5h-4l3 46h-9z"/><path fill="#ffd27a" d="M58 62q2-4 4 0v6h-4zM59 80q2-4 4 0v6h-4z"/><path fill="#160b1f" d="M168 130c2-22-2-30 4-46 5 14 3 26 6 46zM182 130c0-16 0-22 5-34 5 10 4 20 6 34zM10 130c0-12 0-18 5-28 4 8 4 18 6 28z"/>`)],
 pozione:['Pozione',svg('60 80','<path fill="#7b4a2a" d="M23 4h14v10H23z"/><path fill="#cfe3e0" d="M22 13h16v16c12 5 18 14 18 25 0 14-12 22-26 22S4 68 4 54c0-11 6-20 18-25z"/><path fill="#b0305c" d="M9 48c10 5 16-5 26 0 7 3 11 2 16 0 3 16-7 23-21 23S6 64 9 48z"/><path fill="#7d1c42" d="M34 71c10-3 16-10 17-23 3 15-5 22-17 23z"/><circle cx="22" cy="58" r="3" fill="#f08db0"/><circle cx="31" cy="63" r="2" fill="#f08db0"/><path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M13 45c1-6 5-10 10-12"/>')],
 spada:['Spada',svg('40 120','<path fill="#aebcc4" d="M20 2l7 12v68H13V14z"/><path fill="#71838e" d="M20 2l7 12v68h-7z"/><path fill="#8a5a1f" d="M3 80q17 8 34 0l1 8q-18 7-36 0z"/><path fill="#5a2338" d="M16 90h8v18h-8z"/><circle cx="20" cy="112" r="6" fill="#c08a35"/>')],
 chiave:['Chiave',svg('50 100','<g fill="none" stroke="#8a5a1f" stroke-width="6"><circle cx="25" cy="20" r="14"/><path d="M25 34v58M25 88h16M25 74h11"/></g><circle cx="25" cy="20" r="4" fill="#b0305c"/>')],
 luna:['Luna',svg('80 80','<path fill="#d9a441" d="M52 6a35 35 0 1 0 20 50A30 30 0 0 1 52 6z"/><path fill="#a87423" d="M72 56a35 35 0 0 1-60 0c16 14 40 14 60 0z"/><path fill="#d9a441" d="M62 20l3 7 7 2-7 3-3 7-3-7-7-3 7-2z"/>')],
 fungo:['Funghi',svg('90 80','<path fill="#e8d8b8" d="M34 40h16c-2 12 2 24 6 36H28c5-12 8-24 6-36z"/><path fill="#c5ad80" d="M44 42h6c-2 12 2 22 6 34H46z"/><path fill="#b3402f" d="M4 42C8 16 24 6 42 6s34 10 38 36c-24 8-52 8-76 0z"/><g fill="#f6e5cf"><circle cx="28" cy="24" r="5"/><circle cx="48" cy="17" r="4"/><circle cx="58" cy="32" r="6"/><circle cx="18" cy="36" r="3"/></g><path fill="#e8d8b8" d="M70 58h7l2 18H67z"/><path fill="#d9772f" d="M60 60c2-10 7-14 13-14s12 4 14 14c-9 3-18 3-27 0z"/>')],
 bussola:['Rosa dei venti',svg('100 100','<circle cx="50" cy="50" r="34" fill="none" stroke="#0e4a66" stroke-width="2"/><path fill="#0e4a66" d="M50 2l8 40H50zM98 50l-40 8v-8zM50 98l-8-40h8zM2 50l40-8v8z"/><path fill="#d2492f" d="M50 2l-8 40h8zM98 50l-40-8v8zM50 98l8-40h-8zM2 50l40 8v-8z"/>')],
 fregio:['Fregio',svg('200 30','<g fill="none" stroke="#6b1d35" stroke-width="2.4" stroke-linecap="round"><path d="M6 15h58c14 0 12-11 4-10s-4 12 10 10h8M194 15h-58c-14 0-12-11-4-10s4 12-10 10h-8"/></g><path fill="#a8621b" d="M100 4l10 11-10 11-10-11z"/>')]};
const TEMI={erbario:'Erbario',taverna:'Taverna',nautica:'Carta nautica',cripta:'Cripta',semplice:'Stampa semplice'};
const FONT=['Alegreya','Alegreya Sans','Gloock','Figtree','Georgia','Palatino Linotype','Arial'];
const PEZZI={
'Testo':[['Titolo di capitolo','# Nuovo capitolo'],['Sezione','## Nuova sezione\n\nScrivi qui.'],['Paragrafo con capolettera','C’era una volta un paragrafo che cominciava con una lettera grande.\n{capo}'],['Elenco','- Primo punto\n- Secondo punto\n- Terzo punto'],['Citazione','{{citazione\nUna frase da ricordare.\n\n— Chi l’ha detta\n}}'],['Tabella','| Colonna 1 | Colonna 2 |\n|---|---|\n| testo | testo |\n| testo | testo |']],
'Riquadri':[['Nota','{{nota\n#### Nota per chi conduce\n\nUn chiarimento o una regola opzionale.\n}}'],['Da leggere ad alta voce','{{lettura\nLa porta si apre su una sala fredda. Qualcuno, poco fa, ha spento le candele.\n}}'],['Avviso','{{allerta\n**Attenzione.** Informazione importante.\n}}'],['Casella di testo libera','@casella']],
'Gioco di ruolo':[['Crea un mostro…','@mostro'],['Incantesimo','#### Lanterna di brina\n\n_Trucchetto di invocazione_\n\n**Tempo di lancio:** 1 azione\n\n**Gittata:** 9 metri\n\n**Componenti:** V, S\n\n**Durata:** 1 ora\n\nUna fiamma azzurra e fredda si accende in un punto a tua scelta e illumina l’area circostante.'],['Oggetto magico','{{oggetto\n#### Bottone del ritardatario\n\n_Oggetto meraviglioso, non comune_\n\nUna volta al giorno, chi lo indossa può arrivare in un luogo vicino come se fosse partito dieci minuti prima.\n}}'],['Personaggio','{{nota\n### Nome del personaggio\n\n_Mestiere, luogo_\n\n**Aspetto.** Un dettaglio che si nota subito.\n\n**Vuole.** Il suo obiettivo.\n\n**Nasconde.** Il suo segreto.\n}}'],['Tabella casuale (d6)','| d6 | Che cosa succede |\n|:-:|---|\n| 1 | Comincia a piovere |\n| 2 | Si sente un corno lontano |\n| 3 | Un ponte è crollato |\n| 4 | Una mercante chiede aiuto |\n| 5 | Impronte enormi nel fango |\n| 6 | Nulla, e questo preoccupa |'],['Tabella dei livelli','{{largo\n| Livello | Bonus | Privilegi |\n|:-:|:-:|---|\n| 1 | +2 | Primo privilegio |\n| 2 | +2 | Secondo privilegio |\n| 3 | +2 | Scelta del percorso |\n| 4 | +2 | Miglioramento |\n| 5 | +3 | Attacco migliorato |\n}}']],
'Impaginazione':[['Nuova pagina','@pagina'],['Salto di colonna','\\column'],['Linea decorata','___'],['Spazio vuoto',':'],['Indice automatico','## Indice\n\n{{indice}}'],['Copertina','{{copertina\n# Titolo dell’avventura\n\nSottotitolo o breve descrizione\n}}']]};
const MOSTRO=`{{scheda
### Guardiano di muschio

_Costrutto Grande, senza allineamento_

**Classe Armatura** 14 (corazza naturale)

**Punti Ferita** 52 (7d10 + 14)

**Velocità** 9 m

| FOR | DES | COS | INT | SAG | CAR |
|:-:|:-:|:-:|:-:|:-:|:-:|
| 17 (+3) | 8 (−1) | 14 (+2) | 5 (−3) | 13 (+1) | 6 (−2) |

**Sfida** 3

**_Passo silenzioso._** Il guardiano non lascia impronte sul terreno boscoso.

#### Azioni

**_Pugno di radici._** Attacco con arma da mischia: +5 al tiro per colpire, portata 3 m. Colpito: 12 (2d8 + 3) danni contundenti.
}}`;
const MODELLI=[['Avventura','erbario',`\\page{nonumero,cols:1,sfondo:dec:paesaggio}

{{casella,left:77px,top:90px,width:640px,height:250px,z-index:2
{{color:#fff,font-size:78px **La torre senza porte**}}
{text-align:center,line-height:1}

{{color:#fff,font-size:23px Un’avventura breve per un gruppo di livello 3}}
{text-align:center}
}}

\\page{cols:2}

# La torre senza porte
{largo}

Da tre notti la torre sul colle è illuminata. Nessuno ci vive da un secolo e nessuno, a memoria d’uomo, ne ha mai trovato l’ingresso.
{capo}

Il villaggio di Vallefelce chiede aiuto: chi si avvicina alle mura dimentica il motivo per cui era salito fin lassù.

{{lettura
Il sentiero finisce contro la pietra. Niente porta, niente feritoie. Solo muschio, e una mano di pietra tesa verso di voi, col palmo aperto.
}}

## Come cominciare

- La sindaca offre una ricompensa in argento.
- Un vecchio cartografo cerca la sorella scomparsa.
- Uno dei personaggi ha sognato la torre.

### Il palmo di pietra

La mano aspetta un dono. Qualsiasi oggetto a cui chi lo offre tenga davvero apre un varco nel muro per dieci minuti.

{{nota
#### Per chi conduce

Il valore in monete non conta. Chiedi al giocatore perché quell’oggetto è importante.
}}

## Sul sentiero

| d6 | Incontro |
|:-:|---|
| 1 | Un pastore che ha scordato il suo nome |
| 2 | Corvi disposti in cerchio perfetto |
| 3 | Una scarpa, ancora calda |
| 4 | Nebbia che sale controvento |
| 5 | Un guardiano di muschio addormentato |
| 6 | Il guardiano è sveglio |

${MOSTRO}

![Funghi](img:dec:fungo){dx,width:92px}

### Dentro le mura

L’interno è più grande dell’esterno. Una scala a chiocciola scende, anche se tutti giurerebbero di salire. A ogni piano manca qualcosa: un suono, un colore, un’ombra.
`],['Mostro','taverna',`# Bestiario
{largo}

${MOSTRO}

## Abitudini

Il guardiano di muschio dorme per stagioni intere nei boschi più vecchi. Si sveglia quando qualcuno taglia un albero senza chiedere il permesso.
{capo}

{{lettura
Quello che sembrava un masso respira. Piano, una volta sola.
}}

## Tesoro

{{oggetto
#### Seme del guardiano

_Oggetto meraviglioso, raro_

Piantato nella terra, cresce in una notte fino a diventare un riparo per sei persone. All’alba torna un seme.
}}
`],['Diario di viaggio','nautica',`\\page{cols:1}

# Rotta per le Isole Mute

_Dal diario di bordo della Tartaruga Storta_

{{obj,left:560px,top:48px,width:150px,height:150px,z-index:2
![Rosa dei venti](img:dec:bussola)
}}

:

## Primo giorno

Partiti all’alba con vento da ovest. Il mozzo giura di aver visto una luce sotto la chiglia.
{capo}

{{allerta
**Regola di bordo.** Dopo il tramonto non si pronuncia il nome della nave.
}}

## Provviste

| Cosa | Quanto | Durata |
|---|:-:|--:|
| Acqua | 12 barili | 20 giorni |
| Gallette | 3 casse | 18 giorni |
| Limoni | 2 ceste | 9 giorni |
`],['Pagina vuota','semplice','<br>']];
