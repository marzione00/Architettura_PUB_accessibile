'use strict';
SL.registra('3.5.2', {
  titolo: 'Leggere i diagrammi temporali della pipeline',
  obiettivo: 'Obiettivo: seguire un’istruzione lungo una riga del diagramma e individuare in una colonna gli stadi occupati e quelli vuoti.',
  concetti: [['pipeline', 'I nomi dei cinque stadi'], ['tabella', 'Righe e colonne'], ['lente', 'L’istantanea di un ciclo']],
  filigrana: ['pipeline', 'tabella', 'lente'],
  richiami: {
    carte: [
      { sim: 'pipeline', da: 'Dall’unità 3.5.1', t: 'Istruzioni che si sovrappongono', d: 'Nel flusso ideale ogni istruzione avanza di uno stadio per ciclo. In uno stesso ciclo più istruzioni possono occupare stadi diversi.' },
      { sim: 'strati', da: 'Dall’unità 3.3.3', t: 'Le sei fasi', d: 'La CPU sequenziale preleva e decodifica l’istruzione, la esegue, accede alla memoria dati se occorre, effettua le scritture previste e aggiorna il PC.' },
      { sim: 'bilancio', da: 'Dall’unità 3.5.1', t: 'I cicli di un flusso', d: 'In una pipeline vuota di k stadi entrano N istruzioni, una per ciclo. Senza attese l’ultima termina al ciclo N + k − 1.' }
    ],
    domanda: { d: 'Un’istruzione entra al ciclo 1 in una pipeline di 5 stadi e avanza senza attese. Quale stadio occupa al ciclo 4?', o: [
      { t: 'Il quarto', ok: true, fb: 'Avanza di uno stadio per ciclo: primo stadio al ciclo 1, quarto al ciclo 4.' },
      { t: 'Il terzo', fb: 'Al ciclo 1 occupa già il primo stadio, quindi al ciclo 4 ne ha raggiunti quattro.' },
      { t: 'Il quinto', fb: 'Il quinto stadio è raggiunto al ciclo 5.' }
    ] }
  },
  idea: {
    titolo: 'Lettura per righe e lettura per colonne',
    termini: ['diagramma di pipeline', 'svuotamento'],
    testo: [
      'Il capitolo 3.3 distingue sei fasi. Nella pipeline a cinque stadi la scelta del PC avviene all’inizio del prelievo. Le sigle F, D, E, M e W indicano nell’ordine il prelievo (Fetch), la decodifica (Decode), l’esecuzione (Execute), l’accesso alla memoria (Memory) e la scrittura nei registri (Write back). Un’istruzione può attraversare M anche se non deve accedere alla memoria dati.',
      'Nel [[diagramma di pipeline]] la riga di I3 comincia al ciclo 3 con F. Due cicli dopo, I3 è in E. La colonna del ciclo 5 mostra che nel frattempo I1 ha raggiunto W e I5 è appena entrata in F.',
      { fig: 'scena', w: 720, h: 222, titolo: 'Cinque istruzioni indipendenti', nota: 'Al ciclo 5 si leggono dall’alto I1 in W, I2 in M, I3 in E, I4 in D e I5 in F.', els:
        [SL.el.nota('asse', 10, 4, 'CICLO', 'mono'), ...SL.pipe.diagramma('g', [1, 2, 3, 4, 5].map((i) => ({ n: 'I' + i, da: i, s: ['F', 'D', 'E', 'M', 'W'] })), { x: 100, y: 4, passo: 66, cicli: 9, py: 38, h: 30, evid: 5 })] },
      'Nel flusso ideale l’istruzione di indice i entra al ciclo i. La differenza fra il ciclo osservato c e il ciclo d’ingresso i dà il numero di passaggi già compiuti. I valori 0, 1, 2, 3 e 4 corrispondono a F, D, E, M e W. Se c − i è negativo, l’istruzione deve ancora entrare. Se supera 4, è già uscita.',
      'Nei primi quattro cicli W è vuoto. Dopo l’ultimo prelievo F resta vuoto per i quattro cicli di [[svuotamento]]. Con sole tre istruzioni il ciclo 4 appartiene a entrambi gli intervalli. In quel ciclo I1 è in M, I2 in E e I3 in D. Si contano sette cicli in tutto, dal primo prelievo all’ultima uscita.'
    ]
  },
  esperimento: {
    faremo: [
      'Alcune istruzioni indipendenti entrano una per ciclo nella pipeline F, D, E, M, W. I controlli fissano il loro numero e il ciclo da osservare.',
      'Si confrontino il ciclo precedente, quello scelto e il successivo. Al ciclo 8 si osservino gli stadi occupati con cinque istruzioni e si ripeta la prova con tre istruzioni.'
    ],
    vedrai: [
      ['tabella', 'Il diagramma', 'Ogni riga segue un’istruzione dal prelievo alla scrittura.'],
      ['lente', 'La colonna', 'Il numero del ciclo in esame compare sopra i cinque stadi.'],
      ['pipeline', 'L’istantanea', 'Per ogni stadio si legge il nome dell’istruzione presente oppure «vuoto».']
    ]
  },
  lab: {
    titolo: 'L’istantanea di un ciclo',
    scena: { w: 860, h: 320 },
    atti: ['Il ciclo precedente', 'Il ciclo scelto', 'L’istantanea', 'Il ciclo successivo', 'L’intero flusso'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Istruzioni', opzioni: [[3, '3'], [5, '5']], valore: 5 },
      { id: 'c', tipo: 'scelta', eti: 'Ciclo da osservare', opzioni: [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8']], valore: 4 }
    ],
    nota: 'I1 entra in F al ciclo 1. Ogni istruzione avanza di uno stadio per ciclo. Si possono osservare anche i cicli dopo la fine del programma.',
    previsione: {
      domanda: (p) => p.n + ' istruzioni indipendenti, da I1 a I' + p.n + ', entrano dal ciclo 1, una per ciclo e senza attese, nella pipeline F, D, E, M, W. Al ciclo ' + p.c + ', quale istruzione occupa lo stadio E?',
      opzioni: (p) => Array.from(new Set([p.c - 1, p.c - 2, p.c - 3, p.c, p.n, 1].filter((i) => i >= 1 && i <= p.n))).sort((a, b) => a - b).map((i) => [i, 'I' + i]).concat([[0, 'Nessuna istruzione']])
    },
    confronto: (pred, esito, p) => {
      const dato = pred ? 'I' + pred : 'stadio vuoto';
      const motivo = esito ? 'I' + esito + ' entra al ciclo ' + esito + ' e raggiunge E due cicli dopo.'
        : p.c < 3 ? 'E è vuoto. I1 lo raggiungerà al ciclo 3.'
          : 'E è vuoto. I' + p.n + ' ha lasciato E alla fine del ciclo ' + (p.n + 2) + '.';
      return 'Previsione per E al ciclo ' + p.c + ', ' + dato + '. ' + (pred === esito ? 'Previsione corretta. ' : '') + motivo;
    },
    costruisci(p) {
      const el = SL.el, passi = [], n = p.n, c0 = p.c, ST = ['F', 'D', 'E', 'M', 'W'], righe = Array.from({ length: n }, (_, i) => ({ n: 'I' + (i + 1), da: i + 1, s: ST })), tot = n + 4;
      const inStadio = (c, j) => { const i = c - j; return i >= 1 && i <= n ? i : 0; };
      const quadro = (o) => {
        const c = o.c, els = [el.nota('t0', 20, 0, 'CICLO', 'mono')];
        SL.pipe.diagramma('d', righe, { x: 130, y: 0, passo: 66, cicli: Math.max(tot, c0 + 1), py: 32, h: 26, fino: o.tutto ? tot : c, evid: c }).forEach((e) => els.push(e));
        els.push(el.nota('tf', 20, 206, 'STADI NEL CICLO ' + c, 'mono', o.foto ? 'att' : ''));
        ST.forEach((s, j) => { const i = inStadio(c, j); els.push(el.box('s' + j, 20 + j * 166, 232, 158, 74, 'stadio ' + s, i ? 'I' + i : 'vuoto', o.foto && (o.stadio == null || o.stadio === j) ? (i ? 'att' : 'off') : i ? 'on' : 'off', { cls: 'stretta' })); });
        return els;
      };
      const hud = (c) => [['Ciclo', String(c), 'a'], ['Stadi occupati', String(ST.filter((_, j) => inStadio(c, j)).length)], ['In E', inStadio(c, 2) ? 'I' + inStadio(c, 2) : 'nessuna', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.c), els: quadro(o) }, extra));
      const elenco = c => {
        if (c > tot) return 'La pipeline è vuota. I' + n + ' è uscita alla fine del ciclo ' + tot + '.';
        const gruppi = ST.map((s, j) => inStadio(c, j) ? 'I' + inStadio(c, j) + ' in ' + s : s + ' vuoto');
        return 'Al ciclo ' + c + ' si osservano ' + gruppi.join(', ') + '.';
      };
      const calcolo = c => ST.map((s, j) => s + ' ' + (inStadio(c, j) ? 'I' + inStadio(c, j) : 'vuoto')).join(' · ');
      const primo = c0 > 5 ? 'È già uscita' : 'Stadio ' + ST[c0 - 1];
      const scelte = c0 >= 5 ? ['Stadio M', 'Stadio W', 'È già uscita'] : ST.slice(c0 - 2, c0 + 1).map(s => 'Stadio ' + s);
      P({ c: c0 - 1 }, 0, 'Il ciclo ' + (c0 - 1), elenco(c0 - 1) + (c0 > 5 ? ' Da W si esce alla fine del ciclo.' : ' Ogni istruzione avanza di uno stadio al prossimo fronte.'),
        { chiedi: { d: 'I1 entra in F al ciclo 1. Dove si trova al ciclo ' + c0 + '?', o: scelte, g: scelte.indexOf(primo),
          no: 'I1 attraversa F, D, E, M e W nei cicli da 1 a 5. Alla fine del quinto esce dalla pipeline.' } });
      P({ c: c0 }, 1, 'Il ciclo ' + c0, elenco(c0) + (c0 > tot ? '' : c0 <= n ? ' Si può seguire I' + c0 + ' a partire da questa colonna.' : ' L’ultimo prelievo risale al ciclo ' + n + '.'), { calc: calcolo(c0) });
      const e = inStadio(c0, 2), dopo = inStadio(c0, 1);
      const opzioni = Array.from({ length: n }, (_, j) => 'I' + (j + 1)).concat('Nessuna');
      P({ c: c0, foto: true, stadio: 2 }, 2, 'Lo stadio E al ciclo ' + c0,
        e ? 'Nella colonna del ciclo ' + c0 + ' la lettera E compare nella riga di I' + e + '. Il prelievo precede E di due cicli. Si risale così al ciclo ' + c0 + ' − 2 = ' + e + '.'
          : c0 < 3 ? 'La prima istruzione è ancora in D. E resta vuoto fino al ciclo 3.'
            : c0 > tot ? 'Anche W è ormai vuoto. L’ultima istruzione ha terminato il percorso al ciclo ' + tot + '.'
              : 'L’ultima istruzione ha già attraversato E al ciclo ' + (n + 2) + '. Durante lo svuotamento E resta ora libero.',
        { calc: e ? 'E al ciclo ' + c0 + ' · I' + e : 'E vuoto al ciclo ' + c0, chiedi: { d: 'Quale istruzione occuperà E al ciclo ' + (c0 + 1) + '?', o: opzioni, g: dopo ? dopo - 1 : n,
          no: dopo ? 'Nel ciclo osservato I' + dopo + ' occupa D. Al prossimo fronte passerà in E.' : 'D è vuoto. Al prossimo fronte nessuna istruzione passerà da D a E.' } });
      P({ c: c0 + 1, foto: true }, 3, 'Il ciclo ' + (c0 + 1), elenco(c0 + 1) + (c0 + 1 > tot ? '' : dopo ? ' I' + dopo + ' è passata da D a E.' : ' E è vuoto perché nel ciclo precedente D era vuoto.'), { calc: calcolo(c0 + 1) });
      P({ c: c0, tutto: true }, 4, 'Il flusso intero', 'L’istantanea torna al ciclo ' + c0 + '. Il programma occupa ' + tot + ' cicli. I' + n + ' entra in F al ciclo ' + n + ' e termina quattro cicli dopo.' + (n < 5 ? ' Al ciclo 4 F e W sono entrambi vuoti. Le tre istruzioni occupano gli stadi intermedi.' : ' Solo al ciclo 5 lavorano tutti e cinque gli stadi.') + (c0 + 1 > tot ? ' Le colonne dopo il ciclo ' + tot + ' sono esterne al conteggio.' : ''),
        { calc: n + ' + 4 = ' + tot + ' cicli', esito: [e ? 'in E al ciclo ' + c0 + ': I' + e : 'E vuoto al ciclo ' + c0, 'si'] });
      return { passi, esito: e };
    }
  },
  bilancio: {
    regola: [
      'Lungo una riga il diagramma mostra il percorso di un’istruzione. Lungo una colonna mostra il contenuto dei cinque stadi in un ciclo.',
      'In una pipeline ideale di cinque stadi, la differenza c − i individua lo stadio dell’istruzione i al ciclo c per valori da 0 a 4. L’ultima delle N istruzioni esce al ciclo N + 4.'
    ],
    errori: [
      ['Usare il numero del ciclo come indice dello stadio.', 'Al ciclo 4 I1 è in M, I2 in E e I3 in D. Ciascuna è entrata in un ciclo diverso.'],
      ['Aggiungere quattro cicli due volte.', 'Si contano i quattro cicli senza uscite più N uscite, oppure N ingressi più i quattro cicli di svuotamento.'],
      ['Collocare due istruzioni nel medesimo stadio.', 'In una colonna ogni lettera compare al massimo una volta: uno stadio ospita una sola istruzione per ciclo.']
    ],
    saFare: ['Seguire un’istruzione lungo la sua riga.', 'Leggere in una colonna il contenuto dei cinque stadi.', 'Riconoscere i cicli di riempimento e quelli di svuotamento.'],
    esercizi: [
      { d: 'Sette istruzioni entrano in ordine da I1 a I7, una per ciclo dal ciclo 1. Avanzano senza attese lungo F, D, E, M e W. Quale istruzione occupa lo stadio M al ciclo 7? Si risponda con il numero dell’istruzione.', segnaposto: 'Un numero', giuste: ['4', 'i4', 'quattro'],
        ok: 'Lo stadio M segue F di tre posizioni, quindi al ciclo 7 ospita l’istruzione entrata al ciclo 4.',
        diagnosi: [
          { se: ['7', 'i7'], msg: 'I7 entra in F al ciclo 7. Lo stadio M ospita un’istruzione entrata tre cicli prima.' },
          { se: ['3', 'i3'], msg: 'I3 al ciclo 7 ha percorso quattro stadi oltre F, e si trova in W.' },
          { se: ['5', 'i5'], msg: 'I5 al ciclo 7 ha percorso due stadi oltre F, e si trova in E.' }
        ],
        altro: 'Il numero di passaggi fra F e M indica di quanti cicli risalire dal settimo.',
        indizi: ['Gli stadi, nell’ordine, sono F, D, E, M, W.', 'M segue F di tre posizioni.', '7 − 3.'],
        svolgimento: ['M è il quarto stadio: tre posizioni dopo F.', 'L’istruzione in M è entrata al ciclo 7 − 3 = 4.', 'È I4.'] },
      { d: 'Sei istruzioni indipendenti entrano in una pipeline vuota di cinque stadi, una per ciclo e senza attese. In quale ciclo l’ultima occupa lo stadio W?', segnaposto: 'Un numero', giuste: ['10', 'dieci'],
        ok: 'I6 entra in F al ciclo 6 e raggiunge W quattro cicli dopo: 6 + 4 = 10.',
        diagnosi: [
          { se: ['6', 'sei'], msg: 'Al ciclo 6 l’ultima istruzione entra in F. Occorrono altri 4 cicli per raggiungere W.' },
          { se: ['11', 'undici'], msg: 'Da F a W le posizioni sono 4, poiché F stesso occupa il primo ciclo.' },
          { se: ['30', 'trenta'], msg: 'Le istruzioni si sovrappongono: l’inizio di ciascuna precede il completamento della precedente.' }
        ],
        altro: 'I6 entra al ciclo 6. Ogni passaggio fra due stadi occupa un ciclo.',
        indizi: ['I6 entra in F al ciclo 6.', 'W segue F di quattro posizioni.', '6 + 4.'],
        svolgimento: ['I6 è in F al ciclo 6, in D al 7 e in E all’8.', 'Attraversa M al ciclo 9 e W al ciclo 10.'] }
    ],
    sfida: ['cslez3_5_01_random_assembly', 'Riempimento, svuotamento e cicli di pipeline']
  }
});
