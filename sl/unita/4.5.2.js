'use strict';
SL.unita452 = (() => {
  const N = (v) => (v < 10000 ? String(v) : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  const conto = (p) => {
    const byte = p.n * p.b, off = p.l * p.b, tras = byte / 128, acc = 6000;
    return { ultimo: p.l + p.n - 1, byte, tras, off, ultimoByte: off + byte - 1, acc, tot: acc + tras };
  };
  // fase: 0 la richiesta · 1 l'intervallo · 2 lo scostamento · 3 i byte · 4 il posizionamento · 5 il trasferimento · 6 il servizio
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conto(p), els = [], lista = (f === 0 ? [p.l - 1, p.l, p.l + 1, null] : [p.l - 1, p.l, p.l + 1, null, c.ultimo, c.ultimo + 1]).filter((v) => v == null || v >= 0);
    els.push(el.nota(pre + 'ta', o.x, o.y, 'BLOCCHI DEL DISCO · numerati da 0', 'mono'));
    lista.forEach((v, k) => els.push(v == null ? el.cella(pre + 'bp', o.x + k * (o.wb + 4), o.y + 26, o.wb, 34, '· · ·', f >= 1 ? 'on' : '', { piccola: true }) : el.cella(pre + 'b' + v, o.x + k * (o.wb + 4), o.y + 26, o.wb, 34, String(v), v < p.l || v > c.ultimo ? 'off' : f === 1 && (v === p.l || v === c.ultimo) ? 'att' : f >= 1 ? 'on' : v === p.l ? 'att' : '', { piccola: true })));
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const tratto = f === 0 ? 'Primo blocco richiesto, ' + p.l + '.' : 'Intervallo dei blocchi da ' + p.l + ' a ' + c.ultimo + ', estremi inclusi. I puntini indicano i blocchi intermedi.';
      const intervallo = f >= 3 ? ' Intervallo in byte da ' + N(c.off) + ' a ' + N(c.ultimoByte) + ', estremi inclusi.' : '';
      els.push(el.testo(pre + 'testo', 'Blocchi numerati da zero. ' + tratto + intervallo));
    }
    const w4 = (o.w - 3 * 10) / 4, y1 = o.y + 78, y2 = y1 + 66;
    [['primo blocco', String(p.l), 0], ['ultimo blocco', f >= 1 ? String(c.ultimo) : '·', 1], ['inizio al byte', f >= 2 ? N(c.off) : '·', 2], ['byte richiesti', f >= 3 ? N(c.byte) : '·', 3]].forEach((r, k) => els.push(el.box(pre + 'p' + k, o.x + k * (w4 + 10), y1, w4, 54, r[0], r[1], f === r[2] ? 'att' : f > r[2] ? 'on' : '', { cls: 'stretta' })));
    [['seek', f >= 4 ? '4000 µs' : '·', 4], ['attesa rotazione', f >= 4 ? '2000 µs' : '·', 4], ['trasferimento', f >= 5 ? N(c.tras) + ' µs' : '·', 5], ['tempo di servizio', f >= 6 ? N(c.tot) + ' µs' : '·', 6]].forEach((r, k) => els.push(el.box(pre + 't' + k, o.x + k * (w4 + 10), y2, w4, 54, r[0], r[1], f === r[2] ? 'att' : f > r[2] ? 'on' : '', { cls: 'stretta' })));
    return els;
  };
  const risposte = (v, unita) => {
    const gruppi = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const numeri = [...new Set([String(v), gruppi, gruppi.replace(/ /g, '.')])];
    return numeri.flatMap(n => [n, ...unita.flatMap(u => [n + u, n + ' ' + u])]);
  };
  return { N, conto, quadro, risposte };
})();
SL.registra('4.5.2', {
  titolo: 'Blocchi logici e prestazioni quantitative',
  obiettivo: 'Obiettivo: ricavare gli indirizzi del primo e dell’ultimo byte da leggere e calcolare la durata della lettura.',
  concetti: [['byte', 'Blocchi numerati da zero'], ['disco', 'Il costo del posizionamento iniziale'], ['clock', 'Millisecondi e microsecondi']],
  filigrana: ['disco', 'byte', 'clock'],
  richiami: {
    carte: [
      { sim: 'disco', da: 'Dall’unità 4.5.1', t: 'Seek e rotazione', d: 'Al tempo di seek si aggiunge il ritardo di rotazione che resta quando la testina raggiunge la pista.' },
      { sim: 'bus', da: 'Dall’unità 4.4.2', t: 'I megabyte al secondo', d: 'Un milione di byte al secondo equivale a un byte per microsecondo.' },
      { sim: 'memory', da: 'Dall’unità 1.1.2', t: 'L’indirizzo', d: 'In una memoria indirizzata a byte ogni indirizzo identifica un byte. Qui si contano i byte dall’inizio del disco.' }
    ],
    domanda: { d: 'Prima di proseguire: quanti microsecondi contiene un millisecondo?', o: [
      { t: '1000', ok: true, fb: 'Un millisecondo è un millesimo di secondo, un microsecondo un milionesimo.' },
      { t: '100', fb: 'Fra milli e micro intercorre un fattore mille.' },
      { t: '1 000 000', fb: 'Un secondo intero contiene un milione di microsecondi.' }
    ] }
  },
  idea: {
    titolo: 'Il disco come sequenza di blocchi',
    termini: ['blocco logico', 'lba', 'lettura sequenziale', 'tempo di servizio'],
    testo: [
      'Il software indica al disco quali dati leggere attraverso una sequenza di indirizzi. Ogni indirizzo, detto [[lba|LBA]] (logical block address), identifica un [[blocco logico]]. Il controller traduce gli indirizzi in posizioni sul disco. La dimensione di un blocco logico può differire da quella del settore fisico. Per esempio, un settore fisico da 4096 byte può contenere otto blocchi logici da 512 byte.',
      'I blocchi e i byte si numerano da zero. Con blocchi da 512 byte, il blocco 20 comincia al byte 20 × 512 = 10 240. Una richiesta di otto blocchi a partire dal 20 comprende i blocchi dal 20 al 27, estremi inclusi. La lettura copre 8 × 512 = 4096 byte e termina al byte 10 240 + 4096 − 1 = 14 335.',
      { fig: 'scena', w: 720, h: 214, titolo: 'Otto blocchi da 512 byte a partire dal blocco 20', nota: 'Il blocco 28 inizia al byte 14 336, il primo escluso dalla lettura. I puntini rappresentano i blocchi dal 22 al 26.', els: SL.unita452.quadro('g', { l: 20, n: 8, b: 512 }, 6, { x: 10, y: 0, wb: 84, w: 700 }) },
      'Una [[lettura sequenziale]] riguarda blocchi con indirizzi logici consecutivi. Nel modello il disco li trasferisce senza interruzioni dopo un solo posizionamento. In un disco reale anche il passaggio a un’altra pista può richiedere tempo. Per la richiesta illustrata il seek dura 4 ms e il ritardo di rotazione è di 2 ms. I dati passano a 128 MB/s, cioè 128 byte/µs. Il trasferimento dei 4096 byte richiede 4096 ÷ 128 = 32 µs.',
      'Il [[tempo di servizio]] va dall’inizio del posizionamento alla fine del trasferimento. Per gli otto blocchi vale 4000 + 2000 + 32 = 6032 µs. Con 64 blocchi della stessa dimensione il trasferimento dura otto volte tanto, 256 µs, mentre il totale sale a 6256 µs. Se la richiesta ha atteso in coda, al tempo di servizio si aggiunge quell’attesa per ottenere il tempo di risposta.'
    ]
  },
  esperimento: {
    faremo: [
      'I comandi definiscono il primo blocco, il numero di blocchi consecutivi e la dimensione di ciascuno. In tutte le prove il seek dura 4 ms e il ritardo di rotazione è di 2 ms.',
      'A parità di numero di blocchi, passando da 512 a 4096 byte per blocco il tempo di trasferimento si moltiplica per otto. Con 256 blocchi si può verificare quando il trasferimento richiede più tempo del posizionamento.'
    ],
    vedrai: [
      ['byte', 'I blocchi', 'La sequenza evidenzia i blocchi richiesti e indica con puntini i blocchi intermedi.'],
      ['tabella', 'La richiesta in byte', 'I numeri dei blocchi delimitano la richiesta. L’indirizzo iniziale e la quantità di dati si misurano in byte.'],
      ['clock', 'I tempi', 'I tempi di seek, attesa e trasferimento si sommano dopo la conversione in microsecondi.']
    ]
  },
  lab: {
    titolo: 'Una lettura sequenziale',
    scena: { w: 860, h: 214 },
    atti: ['La richiesta', 'Blocchi e byte', 'I tempi', 'Il servizio'],
    controlli: [
      { id: 'l', tipo: 'scelta', eti: 'Primo blocco', opzioni: [[0, '0'], [20, '20'], [100, '100']], valore: 20 },
      { id: 'n', tipo: 'scelta', eti: 'Blocchi', opzioni: [[8, '8'], [64, '64'], [256, '256']], valore: 8 },
      { id: 'b', tipo: 'scelta', eti: 'Dimensione', opzioni: [[512, '512 byte'], [4096, '4096 byte']], valore: 512 }
    ],
    nota: 'Un unico posizionamento precede il trasferimento continuo dei blocchi a 128 byte/µs. Il tempo di servizio esclude l’attesa in coda.',
    previsione: {
      domanda: (p) => 'Il disco deve leggere ' + p.n + ' blocchi consecutivi da ' + p.b + ' byte. Dopo 4 ms di seek e 2 ms di ritardo di rotazione legge tutti i blocchi a 128 byte/µs senza interruzioni. Quanto dura il servizio?',
      opzioni: (p) => { const U = SL.unita452, c = U.conto(p); return [c.tras, c.tot, p.n * 6000 + c.tras].map((v) => [v, U.N(v) + ' µs']); }
    },
    confronto: (pred, esito, p) => { const U = SL.unita452, c = U.conto(p); return 'La previsione indicava ' + U.N(pred) + ' µs. Il tempo di servizio è ' + U.N(esito) + ' µs. ' + (pred === esito ? 'La previsione coincide con l’esito.' : pred === c.tras ? 'Al trasferimento vanno sommati seek e rotazione: 6000 µs.' : 'Il modello prevede un solo posizionamento per l’intera lettura.'); },
    costruisci(p) {
      const U = SL.unita452, c = U.conto(p), N = U.N, passi = [];
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, wb: 96, w: 820 });
      const hud = (f) => [['Byte', f >= 3 ? N(c.byte) : '·', 'a'], ['Trasferimento', f >= 5 ? N(c.tras) + ' µs' : '·'], ['Servizio', f >= 6 ? N(c.tot) + ' µs' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'La richiesta', 'Il sistema chiede ' + p.n + ' blocchi consecutivi da ' + p.b + ' byte a partire dal blocco ' + p.l + '. Il blocco iniziale è compreso nel conteggio.', { chiedi: { d: 'Qual è il numero dell’ultimo blocco da leggere?', o: [String(p.l + p.n), String(c.ultimo), String(c.ultimo - 1)], g: 1, no: 'Dopo il blocco ' + p.l + ' occorre contare altri ' + (p.n - 1) + ' blocchi.' } });
      P(1, 1, 'L’intervallo dei blocchi', 'Per leggere ' + p.n + ' blocchi si avanza di ' + (p.n - 1) + ' posizioni a partire dal blocco ' + p.l + '. La lettura comprende anche il blocco ' + c.ultimo + ' e si ferma prima del blocco ' + (c.ultimo + 1) + '.', { calc: 'Ultimo blocco = ' + p.l + ' + ' + p.n + ' − 1 = ' + c.ultimo });
      P(2, 1, 'Il byte di partenza', p.l === 0 ? 'Il blocco 0 inizia al byte 0 perché la numerazione parte da zero.' : 'Il blocco ' + p.l + ' è preceduto da ' + p.l + ' blocchi interi. La lettura ha inizio al byte ' + p.l + ' × ' + p.b + ' = ' + N(c.off) + '.', { calc: p.l + ' × ' + p.b + ' = ' + N(c.off) });
      P(3, 1, 'L’intervallo dei byte', 'La richiesta di ' + p.n + ' blocchi comprende ' + N(c.byte) + ' byte. L’ultimo byte letto precede l’inizio del blocco ' + (c.ultimo + 1) + ' e ha indirizzo ' + N(c.off) + ' + ' + N(c.byte) + ' − 1 = ' + N(c.ultimoByte) + '.', { calc: p.n + ' × ' + p.b + ' = ' + N(c.byte) + ' byte' });
      P(4, 2, 'Il posizionamento', 'Il braccio raggiunge il cilindro in 4 ms. Dopo altri 2 ms può iniziare la lettura. Nel modello questo costo si paga una sola volta per tutta la richiesta.', { calc: 'Seek 4000 µs + attesa 2000 µs = 6000 µs' });
      P(5, 2, 'Il trasferimento', 'La durata del trasferimento si ottiene dividendo il numero di byte richiesti per la velocità di lettura. Il disco trasferisce 128 byte ogni microsecondo.', { calc: N(c.byte) + ' byte ÷ (128 byte/µs) = ' + N(c.tras) + ' µs' });
      P(6, 3, 'Il tempo di servizio', 'Per leggere ' + N(c.byte) + ' byte il disco impiega ' + N(c.tot) + ' µs. ' + (c.tras < c.acc ? 'Il posizionamento richiede più tempo del trasferimento.' : c.tras === c.acc ? 'Posizionamento e trasferimento durano entrambi 6000 µs.' : 'Il trasferimento richiede ' + N(c.tras - c.acc) + ' µs in più del posizionamento.'), { calc: 'Seek 4000 + attesa 2000 + trasferimento ' + N(c.tras) + ' = ' + N(c.tot) + ' µs', esito: [N(c.tot) + ' µs', ''] });
      return { passi, esito: c.tot };
    }
  },
  bilancio: {
    regola: [
      'Il numero dell’ultimo blocco è quello del primo più il numero di blocchi meno uno. Moltiplicando il primo LBA per la dimensione del blocco si ottiene l’indirizzo del primo byte.',
      'I byte richiesti sono il prodotto del numero di blocchi per la loro dimensione. Il tempo di servizio comprende il seek, il ritardo di rotazione e il tempo di trasferimento, pari al numero di byte diviso per la velocità di lettura.'
    ],
    errori: [
      ['Calcolare l’ultimo blocco come primo + numero.', 'Il primo blocco è già compreso nel conteggio: va sottratto 1.'],
      ['Sommare millisecondi e microsecondi.', 'Un millisecondo vale 1000 microsecondi. La conversione precede la somma.'],
      ['Moltiplicare il posizionamento per il numero di blocchi.', 'Nel modello il disco legge l’intera sequenza senza interruzioni dopo il posizionamento iniziale.']
    ],
    saFare: ['Determinare l’ultimo blocco di una richiesta.', 'Calcolare byte di partenza e byte richiesti.', 'Calcolare il tempo di servizio in microsecondi.'],
    esercizi: [
      { d: 'I blocchi di un disco contengono 4096 byte e sono numerati da 0. Anche i byte si contano da 0. A quale byte ha inizio il blocco 12?', letterale: true, segnaposto: 'Numero intero', giuste: SL.unita452.risposte(49152, ['byte']),
        ok: '12 × 4096 = 49 152.',
        diagnosi: [
          { se: ['53248'], msg: 'Il blocco 12 è preceduto da 12 blocchi, dal numero 0 al numero 11.' },
          { se: ['45056'], msg: 'Il blocco 12 è preceduto da 12 blocchi interi: la numerazione ha inizio da 0.' },
          { se: ['6144'], msg: 'In questo disco i blocchi sono da 4096 byte.' }
        ],
        altro: 'Il byte iniziale si ricava moltiplicando il numero del blocco per la sua dimensione in byte.',
        indizi: ['Il blocco 12 è preceduto da 12 blocchi.', 'Ognuno occupa 4096 byte.', '12 × 4096 = 49 152.'],
        svolgimento: ['Blocchi precedenti: 12.', 'Byte: 12 × 4096 = 49 152.'] },
      { d: 'Una lettura ha inizio al blocco 30 e comprende 16 blocchi consecutivi. Qual è il numero dell’ultimo blocco letto?', segnaposto: 'Un numero', giuste: ['45', 'quarantacinque'],
        ok: '30 + 16 − 1 = 45.',
        diagnosi: [
          { se: ['46'], msg: 'Il blocco 30 è già compreso nei sedici: l’ultimo è 30 + 16 − 1.' },
          { se: ['16'], msg: 'Sedici è il numero dei blocchi. L’ultimo si determina a partire dal 30.' },
          { se: ['44'], msg: 'Dal 30 al 44 i blocchi sono quindici.' }
        ],
        altro: 'Il blocco 30 è il primo dei sedici. Per arrivare all’ultimo si aggiunge il numero di blocchi successivi.',
        indizi: ['Il primo blocco è il 30.', 'Ne seguono altri 15.', '30 + 15 = 45.'],
        svolgimento: ['Primo: 30.', 'Ultimo: 30 + 16 − 1 = 45.'] },
      { d: 'Dopo 5 ms di seek e 3 ms di ritardo di rotazione un disco trasferisce 25 600 byte a 128 byte/µs. Qual è il tempo di servizio, in microsecondi?', letterale: true, segnaposto: 'Intero in µs', giuste: SL.unita452.risposte(8200, ['µs', 'μs', 'us', 'microsecondi']),
        ok: '8 ms sono 8000 µs. Il trasferimento dura 25 600 ÷ 128 = 200 µs. Totale: 8200 µs.',
        diagnosi: [
          { se: SL.unita452.risposte(208, ['µs', 'μs', 'us', 'microsecondi']), msg: 'L’addizione 8 + 200 usa unità diverse. Il posizionamento dura 8 ms, cioè 8000 µs.' },
          { se: SL.unita452.risposte(200, ['µs', 'μs', 'us', 'microsecondi']), msg: 'Questo è il solo trasferimento. Mancano seek e rotazione.' },
          { se: SL.unita452.risposte(8000, ['µs', 'μs', 'us', 'microsecondi']), msg: 'Questo è il solo posizionamento. Manca il trasferimento.' }
        ],
        altro: 'Il tempo di posizionamento va convertito in microsecondi prima di aggiungere il tempo di trasferimento.',
        indizi: ['5 + 3 = 8 ms, cioè 8000 µs.', '25 600 ÷ 128 = 200 µs.', '8000 + 200 = 8200.'],
        svolgimento: ['Posizionamento: 8 ms = 8000 µs.', 'Trasferimento: 25 600 ÷ 128 = 200 µs.', 'Servizio: 8200 µs.'] }
    ],
    sfida: ['cslez4_5_03_disks_03', 'Indirizzamento a blocchi e frammentazione']
  }
});
