'use strict';
SL.unita472 = (() => {
  const BASE = 0x6000, H = (v) => '0x' + v.toString(16).toUpperCase();
  const conto = (p) => { const k = Math.ceil(p.n / p.w), piene = Math.floor(p.n / p.w), inizio = BASE + (k - 1) * p.w; return { k, piene, inizio, fine: BASE + p.n - 1, ultima: p.n - (k - 1) * p.w }; };
  // fase: 0 il descrittore · 1 chi fa che cosa · 2 le transazioni piene · 3 l'ultima · 4 l'ultimo byte
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conto(p), els = [], w3 = (o.w - 20) / 3, wc = Math.min(96, (o.w - (c.k - 1) * 4) / c.k);
    [['descrittore · indirizzo', H(BASE)], ['descrittore · lunghezza', p.n + ' byte'], ['descrittore · direzione', p.d === 'rx' ? 'verso la memoria' : 'dalla memoria']].forEach((r, j) => els.push(el.box(pre + 'd' + j, o.x + j * (w3 + 10), o.y, w3, 54, r[0], r[1], f === 0 || (f === 1 && j === 2) ? 'att' : 'on', { cls: 'stretta' })));
    els.push(el.nota(pre + 't', o.x, o.y + 70, 'TRANSAZIONI DATI · fino a ' + p.w + ' byte ciascuna', 'mono'));
    const visibili = f < 2 ? 0 : f === 2 ? c.piene : c.k, elenco = [];
    for (let j = 0; j < visibili; j++) {
      const ult = j === c.k - 1, bytes = ult ? c.ultima : p.w, indirizzo = H(BASE + j * p.w);
      const cella = el.cella(pre + 'x' + j, o.x + j * (wc + 4), o.y + 112, wc, 34, String(bytes), ult && f >= 3 ? 'att' : 'on', { so: indirizzo, piccola: true });
      if (el.testo) cella.desc = false;
      els.push(cella);
      elenco.push(indirizzo + ', ' + bytes + ' byte');
    }
    if (el.testo && visibili) els.push(el.testo(pre + 'lettura', (p.d === 'rx' ? 'Scritture' : 'Letture') + ' in ordine di indirizzo iniziale. ' + elenco.join('. ') + '.'));
    [[f === 2 ? 'transazioni piene' : 'transazioni', f >= 2 ? String(visibili) : '·', 3], ['l’ultima inizia a', f >= 3 ? H(c.inizio) : '·', 3], ['ultimo byte', f >= 4 ? H(c.fine) : '·', 4]].forEach((r, j) => els.push(el.box(pre + 'q' + j, o.x + j * (w3 + 10), o.y + 164, w3, 54, r[0], r[1], f === r[2] ? 'att' : f > r[2] ? 'on' : '', { cls: 'stretta' })));
    return els;
  };
  return { BASE, H, conto, quadro };
})();
SL.registra('4.7.2', {
  titolo: 'Il DMA come transazione di memoria delegata',
  obiettivo: 'Obiettivo: leggere la richiesta che un driver affida a un dispositivo, e ricavare il numero di transazioni necessarie e gli indirizzi interessati.',
  concetti: [['tabella', 'Indirizzo, lunghezza, direzione'], ['bus', 'Il dispositivo diviene iniziatore'], ['memory', 'Il buffer ha due estremi']],
  filigrana: ['bus', 'memory', 'tabella'],
  richiami: {
    carte: [
      { sim: 'dispositivo', da: 'Dall’unità 4.7.1', t: 'Il DMA', d: 'Il driver prepara la richiesta DMA. Il controller trasferisce i dati e il driver controlla l’esito.' },
      { sim: 'memory', da: 'Dall’unità 2.5.3', t: 'Il buffer', d: 'Una zona di memoria destinata a contenere dati in transito.' },
      { sim: 'bus', da: 'Dall’unità 4.4.1', t: 'La transazione', d: 'Lo scambio sul bus che l’iniziatore apre presentando un comando e un indirizzo.' }
    ],
    domanda: { d: 'Prima di proseguire: un buffer ha inizio all’indirizzo 0x6000 ed è lungo 16 byte. Qual è l’indirizzo del suo ultimo byte?', o: [
      { t: '0x600F', ok: true, fb: 'Il primo byte è a 0x6000, il sedicesimo quindici posizioni dopo: 0x6000 + 15.' },
      { t: '0x6010', fb: '0x6010 è il primo byte dopo la fine del buffer.' },
      { t: '0x6016', fb: 'Sedici si scrive 0x10 in esadecimale, e l’ultimo byte dista 15 dal primo.' }
    ] }
  },
  idea: {
    titolo: 'La delega in un descrittore',
    termini: ['descrittore di trasferimento'],
    testo: [
      'Il driver prepara un [[descrittore di trasferimento]] con l’indirizzo iniziale del buffer, il numero di byte e la direzione dello scambio. Dopo averlo reso disponibile al controller, il driver avvia l’operazione. Nel modello il controller è integrato nel dispositivo e deve ottenere l’uso del bus per accedere alla memoria.',
      'Quando una scheda di rete riceve un pacchetto, il controller scrive i dati nel buffer. Per trasmettere il pacchetto in uscita, legge i dati dalla memoria. In entrambi i casi, dopo ogni transazione il controller avanza di tanti byte quanti ne ha trasferiti e riduce della stessa quantità il numero di byte ancora da spostare.',
      'Si contano solo le transazioni dei dati in un buffer contiguo. Ogni transazione trasporta il massimo consentito o, se ne restano meno, tutti i byte residui. Con 37 byte e un limite di 8, quattro transazioni coprono 32 byte. La quinta parte da 0x6000 + 0x20 = 0x6020 e trasporta gli ultimi 5 byte.',
      { fig: 'scena', w: 720, h: 226, titolo: 'Un buffer di 37 byte, al massimo 8 byte per transazione', nota: 'Sopra ogni transazione è indicato l’indirizzo iniziale, all’interno il numero di byte trasportati.', els: SL.unita472.quadro('g', { n: 37, w: 8, d: 'rx' }, 4, { x: 10, y: 0, w: 700 }) },
      'Il primo byte ha scostamento zero, perciò l’ultimo ha scostamento 37 − 1 = 36, ossia 0x24. Il suo indirizzo è 0x6024. Con un limite di 16 byte bastano tre transazioni da 16, 16 e 5 byte. Gli indirizzi estremi restano 0x6000 e 0x6024.'
    ]
  },
  esperimento: {
    faremo: [
      'Il driver predispone un descrittore per un buffer che ha inizio a 0x6000. I controlli fissano la lunghezza, il massimo di byte per transazione e la direzione.',
      'A parità di lunghezza, il confronto fra i limiti di 8 e 16 byte mostra come cambia la suddivisione del buffer. Invertendo la direzione si può seguire l’operazione dal punto di vista della memoria.'
    ],
    vedrai: [
      ['tabella', 'Il descrittore', 'In alto: indirizzo, lunghezza e direzione scritti dal driver.'],
      ['bus', 'Le transazioni', 'Al centro: una cella per transazione, con l’indirizzo iniziale e i byte trasportati.'],
      ['memory', 'Gli estremi', 'In basso: il numero di transazioni, l’inizio dell’ultima e l’ultimo byte del buffer.']
    ]
  },
  lab: {
    titolo: 'Dal descrittore alle transazioni',
    scena: { w: 860, h: 226 },
    atti: ['Il descrittore', 'Le transazioni', 'Gli estremi'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Lunghezza', opzioni: [[1, '1 byte'], [8, '8 byte'], [17, '17 byte'], [20, '20 byte'], [37, '37 byte'], [64, '64 byte']], valore: 37 },
      { id: 'w', tipo: 'scelta', eti: 'Massimo per transazione', opzioni: [[8, '8 byte'], [16, '16 byte']], valore: 8 },
      { id: 'd', tipo: 'scelta', eti: 'Direzione', opzioni: [['rx', 'dal dispositivo alla memoria'], ['tx', 'dalla memoria al dispositivo']], valore: 'rx' }
    ],
    nota: 'Il buffer parte da 0x6000. Si contano solo le transazioni dei dati, sempre piene salvo eventualmente l’ultima.',
    previsione: {
      domanda: (p) => 'Il descrittore indica un buffer di ' + p.n + ' byte. Il controller trasferisce ' + p.w + ' byte alla volta o tutti quelli che restano se sono meno. Quante transazioni servono per i dati?',
      opzioni: (p) => { const k = SL.unita472.conto(p).k; return [k - 1, k, k + 1].map((v) => [v, String(v)]); }
    },
    confronto: (pred, esito, p) => {
      const c = SL.unita472.conto(p), residui = p.n % p.w;
      const motivo = residui === 0 ? 'La divisione è esatta.' : 'Per gli ultimi ' + residui + ' byte serve una transazione parziale.';
      return 'Transazioni previste ' + pred + ', necessarie ' + esito + '. ' + (pred === esito ? 'La previsione è corretta.' : c.piene + ' × ' + p.w + ' = ' + c.piene * p.w + ' byte. ' + (residui === 1 ? 'Per l’ultimo byte serve una transazione parziale.' : motivo));
    },
    costruisci(p) {
      const U = SL.unita472, H = U.H, c = U.conto(p), passi = [], rx = p.d === 'rx', pieno = c.ultima === p.w;
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820 });
      const hud = (f) => [['Transazioni', f >= 3 ? String(c.k) : '·', 'a'], ['Operazione', f >= 1 ? (rx ? 'scrittura' : 'lettura') : '·'], ['Ultimo byte', f >= 4 ? H(c.fine) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      const esito = [c.k === 1 ? '1 transazione' : c.k + ' transazioni', ''];
      P(0, 0, 'Il descrittore', 'Il driver predispone un buffer di ' + p.n + ' byte a partire da 0x6000. I dati vanno ' + (rx ? 'dal dispositivo al buffer.' : 'dal buffer al dispositivo.'), { chiedi: { d: 'Quali operazioni eseguirà il controller per trasferire i dati?', o: ['Letture dalla memoria', 'Scritture in memoria'], g: rx ? 1 : 0, no: rx ? 'Il controller deve depositare i dati nel buffer.' : 'Il controller deve prelevare i dati dal buffer.' } });
      P(1, 0, 'La direzione del trasferimento', 'Il driver avvia il controller, che ottiene il bus e ' + (rx ? 'scrive nella memoria i dati ricevuti.' : 'legge dalla memoria i dati da trasmettere.'), {});
      P(2, 1, 'Le transazioni piene', 'Il limite è di ' + p.w + ' byte per transazione. La divisione intera di ' + p.n + ' per ' + p.w + ' dà ' + c.piene + ' con resto ' + (p.n % p.w) + '. Le operazioni a piena capacità coprono quindi ' + c.piene * p.w + ' byte.', { calc: p.n + ' = ' + c.piene + ' × ' + p.w + ' + ' + (p.n % p.w) });
      P(3, 1, 'L’ultima transazione', (c.k === 1 ? 'Una sola transazione copre tutto il buffer.' : 'Prima dell’ultima transazione il controller ha già trasferito ' + (c.inizio - U.BASE) + ' byte.') + ' A ' + H(c.inizio) + ' inizia ' + (pieno ? 'una transazione piena' : 'una transazione parziale') + ' di ' + c.ultima + ' byte.', { calc: H(U.BASE) + ' + ' + (c.k - 1) + ' × ' + p.w + ' = ' + H(c.inizio), esito });
      P(4, 2, 'L’ultimo byte', (p.n === 1 ? 'L’unico byte ha scostamento zero.' : 'L’ultimo byte ha scostamento ' + (p.n - 1) + ', pari a ' + H(p.n - 1) + '.') + ' L’indirizzo ' + H(c.fine) + ' dipende dalla base e dalla lunghezza del buffer, qualunque sia il limite per transazione.', { calc: H(U.BASE) + ' + ' + p.n + ' − 1 = ' + H(c.fine), esito });
      return { passi, esito: c.k };
    }
  },
  bilancio: {
    regola: [
      'Nel modello il numero k di transazioni è la lunghezza divisa per il limite, arrotondando per eccesso. Prima dell’ultima si trasferiscono (k − 1) × limite byte. La somma di questa quantità e della base dà l’indirizzo iniziale dell’ultima transazione.',
      'Ultimo byte = inizio + lunghezza − 1, comunque sia suddiviso il trasferimento. La direzione si legge dal punto di vista della memoria.'
    ],
    errori: [
      ['Arrotondare per difetto il numero di transazioni.', 'I byte residui richiedono una transazione ulteriore.'],
      ['Calcolare l’ultimo byte come inizio + lunghezza.', 'Tale indirizzo è il primo esterno al buffer. Va sottratto 1.'],
      ['Definire lettura un trasferimento verso la memoria.', 'Quando il dispositivo deposita dati nel buffer, per la memoria si tratta di una scrittura.']
    ],
    saFare: ['Leggere i tre campi di un descrittore.', 'Calcolare il numero di transazioni.', 'Determinare l’inizio dell’ultima transazione e l’ultimo byte.'],
    esercizi: [
      { d: 'Un buffer ha inizio a 0x8000 ed è lungo 50 byte. Il controller trasferisce 16 byte per volta, salvo eventuali residui. Quante transazioni occorrono per i dati?', segnaposto: 'Un numero', giuste: ['4', 'quattro'],
        ok: 'Tre transazioni piene coprono 48 byte, e i 2 residui ne richiedono una quarta.',
        diagnosi: [
          { se: ['3', 'tre'], msg: 'Tre transazioni coprono 48 byte. Ne restano 2, che vanno trasferiti.' },
          { se: ['5', 'cinque'], msg: 'Dopo tre transazioni piene restano 2 byte, che richiedono una sola transazione.' }
        ],
        altro: 'Il numero è diverso. Si divida 50 per 16 e si arrotondi per eccesso.',
        indizi: ['16 × 3 = 48.', 'Restano 2 byte.', 'Occorre una quarta transazione.'],
        svolgimento: ['Transazioni piene: 3, per 48 byte.', 'Byte residui: 2.', 'Transazioni: 4.'] },
      { d: 'Un buffer di 50 byte inizia a 0x8000. Qual è l’indirizzo dell’ultimo byte? Si risponda in esadecimale.', segnaposto: 'Un indirizzo', giuste: ['8031', '0x8031', '8031h'],
        ok: '50 − 1 = 49, che si scrive 0x31. 0x8000 + 0x31 = 0x8031.',
        diagnosi: [
          { se: ['8032', '0x8032'], msg: '0x8032 è il primo indirizzo dopo la fine del buffer. Va sottratto 1.' },
          { se: ['8049', '0x8049'], msg: 'Lo scostamento 49 è in base dieci. In esadecimale si scrive 0x31.' },
          { se: ['8030', '0x8030'], msg: 'Lo scostamento 0x30 vale 48. A 0x8030 si trova il penultimo byte.' }
        ],
        altro: 'L’indirizzo è diverso. Si sommi a 0x8000 la lunghezza meno 1, scritta in esadecimale.',
        indizi: ['Lo scostamento dell’ultimo byte è 49.', '49 = 3 × 16 + 1, cioè 0x31.', '0x8000 + 0x31 = 0x8031.'],
        svolgimento: ['Scostamento: 50 − 1 = 49.', '49 = 0x31.', 'Ultimo byte: 0x8031.'] },
      { d: 'Una scheda di rete deve trasmettere all’esterno un pacchetto che il sistema ha già predisposto nel buffer. Quali transazioni DMA usa per prelevare il pacchetto?', guida: 'Si scelga la risposta.', o: [
        { t: 'Letture dalla memoria', ok: true, fb: 'I dati sono trasferiti dal buffer al dispositivo: per la memoria si tratta di letture.' },
        { t: 'Scritture in memoria', fb: 'Scriverebbe in memoria se dovesse depositare nel buffer dati ricevuti.' },
        { t: 'Nessuna, poiché i dati sono trasferiti dal processore', fb: 'Con il DMA il dispositivo si comporta da iniziatore.' }] }
    ],
    sfida: ['cslez4_7_03_dma_03', 'Configurazione e completamento del DMA']
  }
});
