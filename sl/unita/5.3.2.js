'use strict';
SL.unita532 = (() => {
  const media = (P) => (P.somma % 3 ? '≈ ' + P.media.toFixed(2).replace('.', ',') : String(P.media)) + ' ms';
  const calcolo = (P) => P.somma + ' ÷ 3 ' + (P.somma % 3 ? '' : '= ') + media(P);
  // piano: ordine di servizio, inizi e attese
  const piano = (p, pol) => {
    const L = [['A', p.a], ['B', 3], ['C', 1]], ord = (pol || p.pol) === 'fcfs' ? L.slice() : L.slice().sort((x, y) => x[1] - y[1]);
    let t = 0; const turni = ord.map((j) => { const r = { n: j[0], d: j[1], da: t }; t += j[1]; return r; });
    const somma = turni.reduce((s, x) => s + x.da, 0);
    return { turni, tot: t, somma, media: somma / 3 };
  };
  // striscia del tempo con i primi «fatti» turni; o: { x, y, wc }
  const striscia = (pre, P, fatti, o) => {
    const el = SL.el, els = [];
    for (let k = 0; k < P.tot; k++) { const j = P.turni.findIndex((x) => k >= x.da && k < x.da + x.d), vis = j < fatti; els.push(el.cella(pre + k, o.x + k * (o.wc + 3), o.y, o.wc, 34, vis ? P.turni[j].n : '', vis ? (j === fatti - 1 && !o.fine ? 'att' : 'on') : '', { gi: String(k), piccola: true })); }
    if (el.testo) {
      els.forEach((e) => { e.desc = false; });
      const turni = P.turni.slice(0, fatti).map((x) => x.n + ' da ' + x.da + ' a ' + (x.da + x.d) + ' ms');
      els.push(el.testo(pre + 'lettura', turni.length ? (o.politica ? 'Con ' + o.politica + ' eseguono ' : '') + turni.join(', ') + '.' : 'Nessun turno assegnato.'));
    }
    return els;
  };
  return { media, calcolo, piano, striscia };
})();
SL.registra('5.3.2', {
  titolo: 'Ordine di servizio e attesa media in FCFS e SJF',
  obiettivo: 'Obiettivo: calcolare le attese con FCFS e SJF e spiegare in quali condizioni servire prima i processi brevi riduce la media.',
  concetti: [['coda', 'L’ordine determina le attese'], ['clock', 'Il lavoro totale è invariato'], ['bilancio', 'I processi brevi prima dei lunghi']],
  filigrana: ['coda', 'clock', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'coda', da: 'Dall’unità 4.5.3', t: 'FCFS', d: 'Sul disco FCFS serve le richieste in ordine di arrivo. Qui lo stesso criterio si applica ai processi che entrano nella coda dei pronti.' },
      { sim: 'clock', da: 'Dall’unità 5.3.1', t: 'Il tempo di attesa', d: 'Il tempo che un processo trascorre fra i pronti senza eseguire.' },
      { sim: 'coda', da: 'Dall’unità 5.1.2', t: 'La coda dei pronti', d: 'L’elenco dei processi a cui manca soltanto il processore.' }
    ],
    domanda: { d: 'Prima di proseguire: tre processi attendono 0, 8 e 11 ms. Qual è l’attesa media, arrotondata a due decimali?', o: [
      { t: '6,33 ms', ok: true, fb: '(0 + 8 + 11) ÷ 3 = 19 ÷ 3 ≈ 6,33 ms.' },
      { t: '9,5 ms', fb: 'I processi sono tre, e anche quello che attende 0 entra nella media.' },
      { t: '19 ms', fb: 'Diciannove è la somma. La media si ottiene dividendo per tre.' }
    ] }
  },
  idea: {
    titolo: 'L’ordine di servizio',
    termini: ['burst', 'tempo medio di attesa', 'sjf'],
    testo: [
      'A, B e C entrano nella coda dei pronti all’istante 0, in quest’ordine. Ognuno deve svolgere un solo [[burst]], ossia una certa quantità di lavoro sulla CPU prima di terminare. Il processore è uno solo, le durate sono note e i cambi si considerano istantanei. Una volta iniziato, ciascun burst prosegue fino alla fine.',
      'A richiede 8 ms, B ne richiede 3 e C uno. Con FCFS, A parte subito e occupa il processore per 8 ms. B attende questi 8 ms e C aspetta anche i 3 ms di B. Il [[tempo medio di attesa]] è (0 + 8 + 11) ÷ 3 = 19 ÷ 3 ≈ 6,33 ms, con arrotondamento a due decimali.',
      { fig: 'scena', w: 720, h: 174, titolo: 'Le attese con FCFS e SJF', nota: 'Le attese, in millisecondi, seguono l’ordine di esecuzione. Ogni cella indica un millisecondo di lavoro a partire dall’istante indicato.', els: [SL.el.nota('ga', 10, 0, 'FCFS · attese 0, 8, 11', 'mono')].concat(SL.unita532.striscia('gf', SL.unita532.piano({ a: 8 }, 'fcfs'), 3, { x: 10, y: 22, wc: 52, fine: true, politica: 'FCFS' }), [SL.el.nota('gb', 10, 84, 'SJF · attese 0, 1, 4', 'mono')], SL.unita532.striscia('gs', SL.unita532.piano({ a: 8 }, 'sjf'), 3, { x: 10, y: 106, wc: 52, fine: true, politica: 'SJF' })) },
      'Con la politica [[sjf|SJF]] («shortest job first») lo scheduler sceglie ogni volta il burst più breve fra quelli pronti. Parte C, dopo 1 ms tocca a B e dopo altri 3 ms ad A. L’attesa media scende a (0 + 1 + 4) ÷ 3 = 5 ÷ 3 ≈ 1,67 ms. In entrambi gli ordini il lavoro termina a 12 ms. Le attese possono totalizzare 19 ms perché, mentre A esegue per primo, B e C attendono contemporaneamente.',
      'Per capire perché SJF minimizza la media in queste condizioni, basta considerare due burst consecutivi di durata x e y, con x maggiore di y. Se quello più breve passa davanti, l’attesa complessiva della coppia diminuisce di x − y. L’inizio della coppia e quello di tutti i processi successivi restano invariati. Ogni scambio di questo tipo riduce la somma delle attese, fino a ottenere l’ordine per durata crescente.',
      'Con arrivi scaglionati la scelta cambia. Se A parte a 0 e B arriva a 2 ms, SJF senza prelazione lascia finire A a 8 ms. B esegue da 8 a 11 ms. La variante con prelazione, detta SRTN o SRTF, confronta i 6 ms che restano ad A con i 3 di B. In questo caso B esegue da 2 a 5 ms, poi A riprende e termina a 11 ms.',
      'Nella pratica la durata del prossimo burst si stima, per esempio a partire dai precedenti. Se continuano ad arrivare processi brevi, uno lungo può attendere indefinitamente, come una richiesta lontana dalla testina con la politica SSTF del disco.'
    ]
  },
  esperimento: {
    faremo: [
      'All’istante 0 la coda contiene A, B e C in quest’ordine. B richiede 3 ms e C ne richiede uno. Si possono variare la durata di A e la politica di servizio. Il tempo di cambio è nullo.',
      'Ogni processo esegue una sola volta e tutti arrivano a 0. Perciò il numero di millisecondi trascorsi fino all’inizio di ciascun turno misura l’attesa del processo. Il confronto finale mostra la media con entrambe le politiche.'
    ],
    vedrai: [
      ['clock', 'La riga del tempo', 'In alto: una cella per millisecondo, con il processo in esecuzione.'],
      ['tabella', 'Le attese', 'In basso: l’attesa di ciascun processo, la somma e la media.']
    ]
  },
  lab: {
    titolo: 'Tre processi, un processore',
    scena: { w: 860, h: 156 },
    atti: ['I processi', 'L’ordine', 'Le attese'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'Burst di A', opzioni: [[2, '2 ms'], [3, '3 ms'], [4, '4 ms'], [5, '5 ms'], [8, '8 ms']], valore: 8 },
      { id: 'pol', tipo: 'scelta', eti: 'Politica', opzioni: [['fcfs', 'FCFS'], ['sjf', 'SJF']], valore: 'fcfs' }
    ],
    nota: 'FCFS segue la coda iniziale A, B, C. A parità di durata anche SJF conserva l’ordine della coda. Le medie non intere sono arrotondate a due decimali.',
    previsione: {
      domanda: (p) => 'A, B e C sono pronti insieme, con burst di ' + p.a + ', 3 e 1 ms. La politica è ' + (p.pol === 'fcfs' ? 'FCFS, nell’ordine A, B, C' : 'SJF') + '. Quanto vale la somma delle tre attese?',
      opzioni: (p) => { const U = SL.unita532; return Array.from(new Set([U.piano(p, 'sjf').somma, U.piano(p, 'fcfs').somma, p.a + 4])).sort((x, y) => x - y).map((v) => [v, v + ' ms']); }
    },
    confronto: (pred, esito, p) => {
      const U = SL.unita532, P = U.piano(p);
      return 'Previsione di ' + pred + ' ms. Le attese sommano ' + esito + ' ms, con media ' + U.calcolo(P) + '. ' + (pred === esito ? 'La previsione è corretta.' : pred === P.tot ? 'Il valore previsto misura il lavoro della CPU. Per le attese contano gli inizi dei turni.' : p.pol === 'fcfs' ? 'FCFS conserva l’ordine A, B, C.' : 'SJF serve prima i burst più brevi.');
    },
    costruisci(p) {
      const U = SL.unita532, el = SL.el, P = U.piano(p), passi = [], T = P.turni, altra = U.piano(p, p.pol === 'fcfs' ? 'sjf' : 'fcfs');
      const quadro = (fatti, f) => {
        const els = [el.nota('t0', 20, 0, 'PROCESSORE', 'mono')].concat(U.striscia('s', P, fatti, { x: 20, y: 24, wc: Math.min(60, Math.floor(820 / P.tot) - 3), fine: f >= 4 }));
        (f ? T : U.piano(p, 'fcfs').turni).forEach((x, k) => els.push(el.box('j' + x.n, 20 + k * 168, 96, 158, 54, x.n + ' · dura ' + x.d + ' ms', k < fatti ? 'attesa ' + x.da + ' ms' : '·', k === fatti - 1 && f < 4 ? 'att' : k < fatti ? 'on' : '', { cls: 'stretta' })));
        els.push(el.box('so', 524, 96, 150, 54, 'somma attese', f >= 4 ? P.somma + ' ms' : '·', f === 4 ? 'att' : f > 4 ? 'on' : '', { cls: 'stretta' }), el.box('me', 686, 96, 154, 54, 'attesa media', f >= 5 ? U.media(P) : '·', f === 5 ? 'att' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (fatti, f) => [['Ordine', f >= 1 ? T.map((x) => x.n).join(', ') : '·', 'a'], ['Totale attese', f >= 4 ? P.somma + ' ms' : '·'], ['Media', f >= 5 ? U.media(P) : '·', 'c']];
      const S = (fatti, f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(fatti, f), els: quadro(fatti, f) }, extra));

      S(0, 0, 0, 'Tre processi pronti', 'All’istante 0 sono pronti A, B e C, con burst di ' + p.a + ', 3 e 1 ms. Il processore dovrà operare complessivamente per ' + P.tot + ' ms, in qualunque ordine.', { calc: p.a + ' + 3 + 1 = ' + P.tot + ' ms' });
      S(1, 1, 1, 'Il primo', (p.pol === 'fcfs' ? 'Con FCFS parte A, che occupa il primo posto della coda.' : 'Con SJF parte C, che ha il burst più breve (1 ms).') + ' Il primo processo servito non attende.', { calc: T[0].n + ': attesa 0', chiedi: { d: 'Quanti processi devono attendere per tutta la durata di ' + T[0].n + '?', o: ['Nessuno', 'Uno', 'Due'], g: 2, no: 'Durante l’esecuzione del primo, gli altri due sono entrambi in coda.' } });
      S(2, 2, 1, 'Il secondo', 'A ' + T[1].da + ' ms ' + T[0].n + ' termina e ' + T[1].n + ' ottiene la CPU. ' + (p.pol === 'sjf' && p.a === 3 ? 'A e B richiedono entrambi 3 ms. A precede B nella coda iniziale.' : 'Il secondo processo ha atteso per tutta la durata del primo burst.'), { calc: T[1].n + ' ha atteso ' + T[1].da + ' ms' });
      S(3, 3, 1, 'Il terzo', T[2].n + ' ha inizio all’istante ' + T[2].da + ' ms, dopo i burst di ' + T[0].n + ' e di ' + T[1].n + ': ' + T[0].d + ' + ' + T[1].d + ' = ' + T[2].da + ' ms di attesa.', { calc: T[2].n + ': attesa ' + T[2].da + ' ms' });
      S(3, 4, 2, 'La somma', 'Le tre attese sono ' + T.map((x) => x.da).join(', ') + ' ms. La somma è ' + P.somma + ' ms.', { calc: T.map((x) => x.da).join(' + ') + ' = ' + P.somma + ' ms', esito: [P.somma + ' ms complessivi', ''] });
      S(3, 5, 2, 'La media', 'Con ' + p.pol.toUpperCase() + ' l’attesa media è ' + U.calcolo(P) + '. Con ' + (p.pol === 'fcfs' ? 'SJF' : 'FCFS') + ' si ottiene ' + U.calcolo(altra) + '. In entrambi i casi la CPU lavora per ' + P.tot + ' ms.', { calc: U.calcolo(P), esito: [P.somma + ' ms complessivi', ''] });
      return { passi, esito: P.somma };
    }
  },
  bilancio: {
    regola: [
      'Quando tutti i processi sono pronti insieme, ciascuno esegue un solo burst senza interruzioni e i cambi sono istantanei, ogni processo attende per la durata dei burst che lo precedono.',
      'FCFS segue l’ordine di arrivo. In queste condizioni, con durate note, SJF minimizza l’attesa media servendo prima i burst più brevi.'
    ],
    errori: [
      ['Calcolare l’attesa includendo il proprio burst.', 'L’attesa termina quando il processo inizia l’esecuzione.'],
      ['Dividere la somma per il numero dei processi che hanno atteso.', 'Nella media entra anche il processo che ha atteso 0.'],
      ['Ritenere che SJF riduca il lavoro del processore.', 'La somma dei burst è la medesima. Varia la distribuzione delle attese.']
    ],
    saFare: ['Calcolare le attese con FCFS.', 'Calcolare le attese con SJF.', 'Spiegare per quale ragione i processi brevi vanno serviti per primi.'],
    esercizi: [
      { d: 'A 0 ms la coda dei pronti contiene P, Q, R in quest’ordine. I rispettivi burst durano 6, 2 e 4 ms e i cambi sono istantanei. Con FCFS, quanto vale la somma delle attese, in millisecondi?', segnaposto: 'Un numero', giuste: ['14', '14ms', 'quattordici'],
        ok: 'P attende 0, Q attende 6, R attende 6 + 2 = 8. Complessivamente 14 ms.',
        diagnosi: [
          { se: ['8', '8ms'], msg: 'Otto è la somma con SJF, oppure la sola attesa di R. Con FCFS le attese sono 0, 6 e 8.' },
          { se: ['12', '12ms'], msg: 'Dodici è la somma dei burst. Le attese sono gli istanti di inizio: 0, 6 e 8.' },
          { se: ['26', '26ms'], msg: 'Sono stati sommati gli istanti di fine. L’attesa termina all’inizio del processo.' }
        ],
        altro: 'Il valore è diverso. Per ogni processo si sommino i burst dei processi che lo precedono.',
        indizi: ['P ha inizio a 0.', 'Q ha inizio a 6, R ha inizio a 8.', '0 + 6 + 8 = 14.'],
        svolgimento: ['P: attesa 0.', 'Q: attesa 6.', 'R: attesa 8.', 'Somma: 14 ms.'] },
      { d: 'P, Q e R sono pronti a 0 ms e richiedono rispettivamente 6, 2 e 4 ms. Si applica SJF con cambi istantanei. Quanto vale la somma delle attese, in millisecondi?', segnaposto: 'Un numero', giuste: ['8', '8ms', 'otto'],
        ok: 'L’ordine è Q, R, P. Le attese sono 0, 2 e 2 + 4 = 6. Complessivamente 8 ms.',
        diagnosi: [
          { se: ['14', '14ms'], msg: 'Questa è la somma con FCFS. SJF serve prima i burst più brevi: 2, poi 4, poi 6.' },
          { se: ['12', '12ms'], msg: 'Dodici è la somma dei burst. Le attese sono gli istanti di inizio: 0, 2 e 6.' }
        ],
        altro: 'Il valore è diverso. Si ordinino i burst dal più breve al più lungo e si ripeta il calcolo.',
        indizi: ['Ordine: 2, 4, 6.', 'Inizi: 0, 2, 6.', '0 + 2 + 6 = 8.'],
        svolgimento: ['Ordine SJF: Q, R, P.', 'Attese: 0, 2, 6.', 'Somma: 8 ms.'] },
      { d: 'Quale difficoltà si incontra nell’applicare SJF a processi pronti insieme?', guida: 'Si scelga la risposta.', o: [
        { t: 'Occorre conoscere o stimare la durata dei prossimi burst', ok: true, fb: 'Nei sistemi reali la durata può essere soltanto stimata, per esempio dai burst precedenti.' },
        { t: 'Accresce il lavoro complessivo del processore', fb: 'La somma dei burst è la medesima con qualunque ordine.' },
        { t: 'Produce un’attesa media più alta di FCFS', fb: 'Per processi pronti insieme SJF fornisce la media minima.' }] }
    ],
    sfida: ['cslez5_3_02_scheduling', 'Ordinamento FCFS e prestazioni']
  }
});
