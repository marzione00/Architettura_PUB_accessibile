'use strict';
SL.unita471 = (() => {
  const conto = (p) => { const pio = 6 * p.n, dma = p.s + 8; return { pio, dma, risp: pio - dma, soglia: Math.floor(dma / 6) + 1, meno: pio < dma ? 'pio' : pio > dma ? 'dma' : 'pari' }; };
  // fase: 0 la richiesta · 1 l'I/O programmato · 2 la preparazione · 3 il completamento · 4 il confronto · 5 la soglia
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conto(p), els = [], max = Math.max(c.pio, c.dma), wb = o.w - o.wv - 14, parz = f === 2 ? p.s : c.dma;
    els.push(el.nota(pre + 't0', o.x, o.y, 'I/O PROGRAMMATO · il processore sposta ogni parola', 'mono'),
      Object.assign(el.barra(pre + 'b0', o.x, o.y + 24, wb, 30, f >= 1 ? c.pio / max : 0), f >= 4 && c.meno === 'dma' ? { st: 'err' } : null),
      el.box(pre + 'v0', o.x + wb + 14, o.y + 14, o.wv, 50, 'cicli CPU', f >= 1 ? String(c.pio) : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }),
      el.nota(pre + 't1', o.x, o.y + 76, 'DMA · il processore prepara e conclude', 'mono'),
      Object.assign(el.barra(pre + 'b1', o.x, o.y + 100, wb, 30, f >= 2 ? parz / max : 0), f >= 4 && c.meno === 'pio' ? { st: 'err' } : null),
      el.box(pre + 'v1', o.x + wb + 14, o.y + 90, o.wv, 50, f === 2 ? 'sola preparazione' : 'cicli CPU', f >= 2 ? String(parz) : '·', f === 2 || f === 3 ? 'att' : f > 3 ? 'on' : '', { cls: 'stretta' }));
    const w4 = (o.w - 30) / 4;
    [['parole', String(p.n), 0], ['byte', String(4 * p.n), 0], ['PIO − DMA', f >= 4 ? (c.risp > 0 ? '+' : '') + c.risp + ' cicli' : '·', 4], ['DMA da', f >= 5 ? c.soglia + ' parole' : '·', 5]].forEach((r, k) => els.push(el.box(pre + 'q' + k, o.x + k * (w4 + 10), o.y + 158, w4, 54, r[0], r[1], f === r[2] ? 'att' : f > r[2] ? 'on' : '', { cls: 'stretta' })));
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const pio = f >= 1 ? ' I/O programmato, ' + c.pio + ' cicli di CPU.' : '';
      const dma = f < 2 ? '' : f === 2 ? ' Sola preparazione del DMA, ' + p.s + ' cicli.' : ' DMA, ' + c.dma + ' cicli di CPU in tutto.';
      const esito = f < 4 ? '' : c.risp === 0 ? ' Differenza nulla.' : ' Con il DMA si spendono ' + Math.abs(c.risp) + (c.risp > 0 ? ' cicli in meno.' : ' cicli in più.');
      els.push(el.testo(pre + 'lettura', p.n + ' parole, pari a ' + 4 * p.n + ' byte.' + pio + dma + esito + (f >= 5 ? ' Il risparmio inizia con ' + c.soglia + ' parole.' : '')));
    }
    return els;
  };
  return { conto, quadro };
})();
SL.registra('4.7.1', {
  titolo: 'I/O programmato e motivazione del DMA',
  obiettivo: 'Obiettivo: distinguere chi sposta i dati da chi segnala il completamento e calcolare da quante parole il DMA fa risparmiare cicli alla CPU.',
  concetti: [['cpu', 'Il processore sposta ogni parola'], ['dispositivo', 'Il controller sposta i dati'], ['bilancio', 'Un costo fisso da compensare']],
  filigrana: ['dispositivo', 'cpu', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'dispositivo', da: 'Dall’unità 4.3.1', t: 'Il driver', d: 'Il software che traduce le richieste del sistema in operazioni sul dispositivo.' },
      { sim: 'interrupt', da: 'Dall’unità 4.3.2', t: 'La richiesta di interruzione', d: 'La richiesta con cui un dispositivo segnala un evento alla CPU.' },
      { sim: 'bus', da: 'Dall’unità 4.4.1', t: 'L’iniziatore', d: 'Il componente che avvia una transazione dopo aver ottenuto l’uso del bus.' }
    ],
    domanda: { d: 'Prima di proseguire: un’operazione costa 6 cicli e va ripetuta per 7 parole. Quanti cicli occorrono complessivamente?', o: [
      { t: '42', ok: true, fb: '6 × 7 = 42.' },
      { t: '13', fb: 'I cicli si ripetono per ogni parola: vanno moltiplicati.' },
      { t: '36', fb: 'Trentasei cicli sono sufficienti per sei parole.' }
    ] }
  },
  idea: {
    titolo: 'Il componente che sposta i dati',
    termini: ['i/o programmato', 'dma'],
    testo: [
      'Una porta seriale offre al programma un flusso di byte. Un disco permette di indicare il numero di un blocco e di leggerlo indipendentemente da quello precedente. Sono esempi di interfacce a caratteri e a blocchi. La distinzione descrive come si richiedono i dati. Altre interfacce, come quelle di rete, trattano pacchetti.',
      'Si consideri una lettura da disco. Con l’[[i/o programmato|I/O programmato]] (PIO) la CPU esegue un ciclo del driver. Legge una parola dal registro dati del controller, la scrive nel buffer in memoria e ripete le due operazioni fino alla fine del blocco.',
      'Con l’accesso diretto alla memoria ([[dma|DMA]]) il driver imposta indirizzo, lunghezza e direzione del trasferimento. Un controller DMA, separato o integrato nel dispositivo, avvia le transazioni in memoria. I dati passano dal dispositivo al buffer senza transitare per i registri della CPU, che può eseguire altro lavoro.',
      'Il driver può controllare lo stato a intervalli con il polling oppure ricevere un interrupt. Queste scelte riguardano il modo di rilevare un evento. Si può controllare con il polling la fine di un DMA o usare un interrupt per avvisare la CPU che una parola è pronta per il PIO.',
      'Nel modello ogni parola di quattro byte costa alla CPU 6 cicli con il PIO. Per un’unica richiesta DMA si contano 32 cicli di preparazione e 8 di verifica finale. Con sei parole il PIO costa 36 cicli, meno dei 40 del DMA. Con sette arriva a 42 e il DMA fa risparmiare i primi due cicli.',
      { fig: 'scena', w: 720, h: 222, titolo: 'Sedici parole, 32 cicli di preparazione', nota: 'L’I/O programmato costa 96 cicli, il DMA 40. Il calcolo riguarda il lavoro del processore, ed esclude il tempo di transito dei dati sul bus.', els: SL.unita471.quadro('g', { n: 16, s: 32 }, 5, { x: 10, y: 0, w: 700, wv: 170 }) },
      'Se il costo fisso del DMA è F, il risparmio comincia al primo intero n per cui 6 × n > F. La differenza 6 × n − F misura i cicli di CPU risparmiati. Un valore negativo indica quanti cicli in più richiede il DMA. In un sistema reale anche la preparazione può dipendere dalla dimensione e dalla disposizione dei dati.',
      'Per distinguere la durata dall’impegno della CPU, si supponga che la preparazione richieda 12 µs, lo spostamento dei dati 20 ms e il controllo finale 8 µs. Se le tre fasi si susseguono senza attese, passano 20,020 ms. La CPU dedica alla richiesta 20 µs. Durante il trasferimento può comunque dover attendere per accedere al bus condiviso.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgono la lunghezza della lettura in parole e il costo di preparazione del DMA. Il modello considera una sola richiesta con un interrupt finale.',
      'Con 16 cicli di preparazione, il confronto fra 4 e 5 parole permette di individuare il passaggio dal pareggio al risparmio.'
    ],
    vedrai: [
      ['cpu', 'I cicli della CPU', 'I costi del PIO e del DMA sono espressi nella stessa scala. Per il DMA compare prima la sola preparazione.'],
      ['tabella', 'Il bilancio', 'Alla lunghezza in parole e in byte seguono la differenza PIO − DMA e la prima lunghezza che fa risparmiare cicli.']
    ]
  },
  lab: {
    titolo: 'La convenienza della delega',
    scena: { w: 860, h: 222 },
    atti: ['La richiesta', 'I due modi', 'Il confronto'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Parole', opzioni: [[4, '4'], [5, '5'], [6, '6'], [7, '7'], [12, '12'], [13, '13'], [16, '16'], [64, '64']], valore: 16 },
      { id: 's', tipo: 'scelta', eti: 'Preparazione del DMA', opzioni: [[16, '16 cicli'], [32, '32 cicli'], [64, '64 cicli']], valore: 32 }
    ],
    nota: 'I passi sono sempre sei. L’I/O programmato costa 6 cicli per parola, il completamento del DMA 8 cicli.',
    previsione: {
      domanda: (p) => 'Vanno trasferite ' + p.n + ' parole. L’I/O programmato costa al processore 6 cicli per parola. Il DMA gli costa ' + p.s + ' cicli di preparazione e 8 di completamento. Quale dei due modi impegna meno il processore?',
      opzioni: () => [['pio', 'L’I/O programmato'], ['dma', 'Il DMA'], ['pari', 'Nessuno dei due, poiché i costi sono uguali']]
    },
    confronto: (pred, esito, p) => {
      const c = SL.unita471.conto(p), nomi = { pio: 'un vantaggio del PIO', dma: 'un vantaggio del DMA', pari: 'il pareggio' };
      return 'La previsione indicava ' + nomi[pred] + '. Il PIO costa ' + c.pio + ' cicli e il DMA ne costa ' + c.dma + '. ' + (pred === esito ? 'Il calcolo conferma la previsione.' : 'Il DMA fa risparmiare cicli a partire da ' + c.soglia + ' parole.');
    },
    costruisci(p) {
      const U = SL.unita471, c = U.conto(p), passi = [];
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, wv: 190 });
      const hud = (f) => [['I/O programmato', f >= 1 ? c.pio + ' cicli' : '·', 'a'], ['DMA', f >= 3 ? c.dma + ' cicli' : f === 2 ? p.s + ' cicli' : '·'], ['PIO − DMA', f >= 4 ? c.risp + ' cicli' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'La richiesta', 'Un dispositivo ha pronte ' + p.n + ' parole da trasferire nella memoria. Ogni parola vale quattro byte: complessivamente ' + 4 * p.n + ' byte.', {});
      P(1, 1, 'Con l’I/O programmato', 'Il driver legge ogni parola dal registro del dispositivo e la scrive nel buffer. Ogni parola costa 6 cicli, e per l’intera durata il processore è occupato dal trasferimento.', { calc: '6 × ' + p.n + ' = ' + c.pio + ' cicli' });
      P(2, 1, 'Con il DMA: la preparazione', 'Il driver indica al controller il buffer, la lunghezza e la direzione della lettura. Questa preparazione costa ' + p.s + ' cicli. Il controller avvia le scritture in memoria mentre la CPU può eseguire altre istruzioni.', { calc: 'preparazione: ' + p.s + ' cicli' });
      P(3, 1, 'Con il DMA: il completamento', 'Al termine del trasferimento un interrupt richiede l’intervento del processore. Il driver impiega 8 cicli per verificare l’esito e recuperare il buffer.', { calc: p.s + ' + 8 = ' + c.dma + ' cicli', chiedi: { d: 'Se le parole fossero il doppio, quale dei due costi crescerebbe?', o: ['Quello dell’I/O programmato', 'Quello del DMA', 'Entrambi'], g: 0, no: 'Preparazione e completamento del DMA restano invariati. L’I/O programmato richiede 6 cicli per ogni parola aggiuntiva.' } });
      P(4, 2, 'Il confronto', c.meno === 'dma' ? 'Il DMA consente al processore un risparmio di ' + c.pio + ' − ' + c.dma + ' = ' + c.risp + ' cicli.' : c.meno === 'pio' ? 'La differenza è negativa. Con il DMA la CPU spenderebbe ' + (-c.risp) + ' cicli in più rispetto al PIO.' : 'I due modi costano i medesimi ' + c.pio + ' cicli. Si ha un pareggio.', { calc: c.pio + ' − ' + c.dma + ' = ' + c.risp + ' cicli', esito: [c.meno === 'pari' ? 'pareggio' : 'meno lavoro con ' + (c.meno === 'dma' ? 'il DMA' : 'l’I/O programmato'), ''] });
      P(5, 2, 'La soglia', 'Il DMA è vantaggioso quando 6 × n supera ' + c.dma + '. La divisione ' + c.dma + ' ÷ 6 dà ' + (c.dma % 6 === 0 ? 'esattamente ' + c.dma / 6 + ', che è il pareggio' : 'un numero fra ' + Math.floor(c.dma / 6) + ' e ' + (Math.floor(c.dma / 6) + 1)) + ': la prima lunghezza con un risparmio è di ' + c.soglia + ' parole. Il trasferimento scelto ne ha ' + p.n + '.', { calc: '6 × ' + c.soglia + ' = ' + 6 * c.soglia + ' > ' + c.dma, esito: [c.meno === 'pari' ? 'pareggio' : 'meno lavoro con ' + (c.meno === 'dma' ? 'il DMA' : 'l’I/O programmato'), ''] });
      return { passi, esito: c.meno };
    }
  },
  bilancio: {
    regola: [
      'Nel modello il PIO costa alla CPU 6 cicli per parola. Il DMA richiede una preparazione e un controllo finale per l’intera richiesta.',
      'Il DMA è vantaggioso dalla prima lunghezza per cui il costo dell’I/O programmato supera il costo fisso.'
    ],
    errori: [
      ['Considerare il DMA sempre più economico.', 'Per trasferimenti brevi il costo fisso supera il lavoro evitato.'],
      ['Contare come soglia il punto di pareggio.', 'Al pareggio i costi sono uguali. Il risparmio ha inizio dalla parola successiva.'],
      ['Confondere il lavoro del processore con la durata del trasferimento.', 'Il DMA usa il bus mentre la CPU può eseguire istruzioni che non richiedono quella risorsa.']
    ],
    saFare: ['Calcolare i cicli dell’I/O programmato.', 'Calcolare il costo fisso del DMA.', 'Determinare la lunghezza dalla quale il DMA è vantaggioso.'],
    esercizi: [
      { d: 'L’I/O programmato costa 6 cicli per parola. Una richiesta DMA costa 20 cicli di preparazione e 8 di completamento. Quanti cicli di CPU si risparmiano con il DMA per 10 parole?', segnaposto: 'Un numero', giuste: ['32', '32cicli', 'trentadue'],
        ok: 'I/O programmato: 60 cicli. DMA: 28 cicli. Differenza: 32.',
        diagnosi: [
          { se: ['28', '28cicli'], msg: 'Questo è il costo del DMA. Il risparmio è la differenza con i 60 cicli dell’I/O programmato.' },
          { se: ['60', '60cicli'], msg: 'Questo è il costo dell’I/O programmato. Va sottratto il costo del DMA.' },
          { se: ['40', '40cicli'], msg: 'Al DMA vanno attribuiti anche gli 8 cicli del completamento.' }
        ],
        altro: 'Al costo dell’I/O programmato si sottragga il costo complessivo del DMA.',
        indizi: ['I/O programmato: 6 × 10.', 'DMA: 20 + 8.', '60 − 28 = 32.'],
        svolgimento: ['I/O programmato: 6 × 10 = 60 cicli.', 'DMA: 20 + 8 = 28 cicli.', 'Risparmio: 32 cicli.'] },
      { d: 'Il PIO costa 6 cicli per parola e il DMA costa 20 + 8 cicli per richiesta. Da quante parole il DMA fa risparmiare cicli alla CPU?', segnaposto: 'Un numero', giuste: ['5', 'cinque', '5parole'],
        ok: '4 parole costano 24 cicli, meno di 28. 5 parole ne costano 30, più di 28.',
        diagnosi: [
          { se: ['4', '4parole'], msg: 'Con 4 parole l’I/O programmato costa 24 cicli, ancora meno dei 28 del DMA.' },
          { se: ['6', '6parole'], msg: 'Già con 5 parole l’I/O programmato costa 30 cicli, più dei 28 del DMA.' }
        ],
        altro: 'Il numero è diverso. Si determini la prima lunghezza per cui 6 × n supera 28.',
        indizi: ['Il costo fisso del DMA è 28 cicli.', '6 × 4 = 24, 6 × 5 = 30.', 'Il primo valore che supera 28 è 30, con 5 parole.'],
        svolgimento: ['Costo del DMA: 28 cicli.', '6 × 4 = 24: è preferibile l’I/O programmato.', '6 × 5 = 30: è preferibile il DMA.'] },
      { d: 'Un trasferimento DMA di 64 parole mantiene occupato il bus per centinaia di cicli, e tuttavia il calcolo dell’unità gli attribuisce soltanto preparazione e completamento. Per quale ragione?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il calcolo misura il lavoro del processore, che delega la copia al controller', ok: true, fb: 'Le parole sono trasferite dal dispositivo, mentre il processore esegue altre istruzioni.' },
        { t: 'Con il DMA i dati sono trasferiti senza occupare il bus', fb: 'I dati impiegano in ogni caso il bus. Varia il componente che li trasferisce.' },
        { t: 'Il completamento comprende già tutti i cicli del bus', fb: 'Il completamento è il solo controllo finale, di 8 cicli.' }] }
    ],
    sfida: ['cslez4_7_05_dma_05', 'Confrontare I/O programmato e DMA']
  }
});
