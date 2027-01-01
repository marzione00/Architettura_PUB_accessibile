'use strict';
SL.registra('2.3.2', {
  titolo: 'Formare un indirizzo efficace',
  obiettivo: 'Obiettivo: calcolare un indirizzo efficace e distinguere il risultato di LEA dai quattro byte che MOV legge a quell’indirizzo.',
  concetti: [['tabella', 'Array e indice'], ['puntatore', 'Dall’indice ai byte'], ['memory', 'Indirizzo o valore']],
  filigrana: ['puntatore', 'tabella', 'memory'],
  richiami: {
    carte: [
      { sim: 'puntatore', da: 'Dall’unità 2.2.3', t: 'Indirizzo efficace', d: 'Il valore di base + indice × scala + spiazzamento. La scala vale 1, 2, 4 oppure 8.' },
      { sim: 'operation', da: 'Dall’unità 2.2.3', t: 'LEA', d: 'LEA scrive l’indirizzo efficace nella destinazione senza leggere i dati a quell’indirizzo. I flag restano invariati.' },
      { sim: 'memory', da: 'Dall’unità 2.3.1', t: 'Ampiezza', d: 'Un dato largo più di un byte occupa celle consecutive. Un intero a 32 bit ne occupa quattro.' }
    ],
    domanda: { d: 'Prima di proseguire: RDI contiene 0x1000 e RSI contiene 2. Quanto vale RAX dopo `lea rax, [rdi + rsi*8]`?', o: [
      { t: '0x1010', ok: true, fb: 'L’indice 2, moltiplicato per la scala 8, dà 16. In esadecimale 16 si scrive 10, e la somma con la base è 0x1010.' },
      { t: '0x1016', fb: 'Il prodotto 2 × 8 vale 16 in decimale. In esadecimale 16 si scrive 0x10. Lo spostamento 0x16 varrebbe invece 22 byte.' },
      { t: '0x100A', fb: 'Lo spostamento 0xA vale 2 + 8. La scala moltiplica l’indice, quindi lo spostamento è 2 × 8.' }
    ] }
  },
  idea: {
    titolo: 'Dalla posizione di un elemento al suo indirizzo',
    termini: ['array', 'indice'],
    testo: [
      'Un [[array]] raccoglie in memoria una sequenza di elementi dello stesso tipo, per esempio i campioni di un segnale. Gli elementi occupano posizioni consecutive. La distanza fra gli indirizzi iniziali di due elementi vicini è quindi la dimensione di un elemento.',
      'In C l’[[indice]] conta gli elementi che precedono quello scelto. L’elemento di indice 0 comincia alla base dell’array. Per raggiungere quello di indice 3 si superano tre elementi.',
      { fig: 'celle', titolo: 'Un array di interi da quattro byte, a partire da 0x1000', nota: 'Ogni casella rappresenta quattro byte. Il primo elemento vale 10 all’indirizzo 0x1000 e l’ultimo vale 50 all’indirizzo 0x1010.', celle: [
        { so: 'indice 0', v: '10', st: 'on', gi: '0x1000' }, { so: 'indice 1', v: '20', st: 'on', gi: '0x1004' }, { so: 'indice 2', v: '30', st: 'on', gi: '0x1008' }, { so: 'indice 3', v: '40', st: 'amb', gi: '0x100C' }, { so: 'indice 4', v: '50', st: 'on', gi: '0x1010' }] },
      'Nella figura l’elemento di indice 3 vale 40. Si trova 3 × 4 = 12 byte dopo la base, all’indirizzo 0x100C. Per un array di N elementi di dimensione D, gli indirizzi iniziali vanno da B a B + (N − 1) × D. L’ultimo byte si trova in B + N × D − 1.',
      'Nell’espressione base + indice × scala + spiazzamento, la scala moltiplica solo l’indice. Qui la scala 4 coincide con la dimensione di un elemento. Con elementi da 24 byte manca una scala diretta. Si può calcolare prima 3i con `lea rax, [rsi + rsi*2]` e poi usare `[rdi + rax*8 + 8]` per raggiungere il byte a distanza 8 dall’inizio dell’elemento i.',
      'Con RDI = 0x1000 e RSI = 3, `lea rax, [rdi + rsi*4]` scrive 0x100C in RAX. La lettura `mov eax, [rdi + rsi*4]` copia in EAX i quattro byte che rappresentano 40. L’istruzione `mov [rdi + rsi*4], eax` scrive invece il contenuto di EAX in memoria. È la larghezza di EAX a determinare i quattro byte del trasferimento, anche se cambia la scala.'
    ]
  },
  esperimento: {
    faremo: [
      'RDI contiene 0x1000, l’indirizzo del primo dei cinque interi della figura. I controlli permettono di variare RSI, la scala e lo spiazzamento. LEA calcola l’indirizzo e il laboratorio confronta il risultato con quello di una lettura di quattro byte mediante MOV.',
      'Con scala 4 e spiazzamento 0, gli indici da 0 a 4 selezionano gli elementi dell’array. Altre combinazioni possono portare all’interno di un elemento o oltre i limiti dell’array. Per il confronto si suppone che l’intera zona mostrata sia leggibile anche a indirizzi disallineati e che i byte esterni all’array valgano zero.'
    ],
    vedrai: [
      ['tabella', 'I termini', 'In alto: l’istruzione, la base, l’indice, la scala e lo spiazzamento.'],
      ['puntatore', 'La linea degli indirizzi', 'Al centro: una linea graduata, con una tacca ogni otto byte.'],
      ['memory', 'Il risultato', 'In basso: lo spostamento dalla base, l’indirizzo efficace e l’impiego che ne fanno LEA e MOV.']
    ]
  },
  lab: {
    titolo: 'Base, indice, scala e spiazzamento sulla linea degli indirizzi',
    scena: { w: 860, h: 348 },
    atti: ['I termini', 'Dall’indice ai byte', 'Lo spiazzamento', 'L’indirizzo efficace', 'Indirizzo o valore'],
    controlli: [
      { id: 'i', tipo: 'num', eti: 'Indice, in RSI', min: 0, max: 5, salti: [1], valore: 3 },
      { id: 's', tipo: 'scelta', eti: 'Scala', opzioni: [[1, '1'], [2, '2'], [4, '4'], [8, '8']], valore: 4 },
      { id: 'd', tipo: 'scelta', eti: 'Spiazzamento', opzioni: [[-8, '−8'], [0, '0'], [8, '+8'], [16, '+16']], valore: 0 }
    ],
    nota: 'I cinque interi da 4 byte a partire da 0x1000 valgono 10, 20, 30, 40 e 50. Gli altri byte della zona leggibile valgono zero. Le tacche distano 8 byte.',
    previsione: {
      domanda: (p) => 'RDI contiene 0x1000 e RSI contiene ' + p.i + '. Quale indirizzo scriverà in RAX l’istruzione `' + SL.unita232.ist('lea rax', p) + '`?',
      opzioni: (p) => { const U = SL.unita232; return Array.from(new Set([0x1000 + p.i * p.s + p.d, 0x1000 + (p.i + p.d) * p.s, 0x1000 + p.i + p.d, 0x1000 + p.i * p.s, 0x1000 + (p.i + 1) * p.s + p.d, 0x1000 + p.i * p.s + 2 * p.d])).slice(0, 4).sort((a, b) => a - b).map(U.HA); }
    },
    confronto: (pred, esito, p) => (pred === esito
        ? 'Previsione corretta. LEA scrive ' + esito + ' in RAX. Il termine con l’indice contribuisce per ' + p.i * p.s + ' byte.'
        : 'La previsione indicava l’indirizzo ' + pred + '. L’indirizzo efficace è ' + esito + '. L’indice ' + p.i + ', moltiplicato per la scala ' + p.s + ', dà ' + (p.i * p.s) + ' byte. Lo spiazzamento ' + SL.unita232.S(p.d) + ' si aggiunge al prodotto. Lo spostamento dalla base è ' + SL.x86.num(p.i * p.s + p.d) + ' byte.'),
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita232, passi = [];
      const a1 = p.i * p.s, off = a1 + p.d, A = U.HA(0x1000 + off), PX = (o) => 150 + o * 10, letti = U.leggi(off);
      const V = letti.reduce((v, x, j) => v + x * 256 ** j, 0), byte = letti.map(X.esa2).join(' ');
      const caso = off < 0 || off + 4 > 20 ? 'La lettura comprende byte esterni all’array. Il loro valore è zero per ipotesi.' : off % 4 ? 'La lettura comprende parti di due elementi consecutivi.' : 'I quattro byte formano l’elemento di indice ' + (off / 4) + '.';
      const quadro = (o) => {
        const f = o.fase, els = [
          el.box('ist', 20, 0, 300, 56, 'istruzione', U.ist('lea rax', p), f === 0 ? 'att' : '', { cls: 'stretta' }),
          el.box('bas', 332, 0, 130, 56, 'base, RDI', '0x1000', f === 3 ? 'att' : '', { cls: 'stretta' }),
          el.box('idx', 474, 0, 124, 56, 'indice, RSI', String(p.i), f === 1 ? 'att' : '', { cls: 'stretta' }),
          el.box('sca', 610, 0, 90, 56, 'scala', String(p.s), f === 1 ? 'att' : '', { cls: 'stretta' }),
          el.box('spi', 712, 0, 128, 56, 'spiazzamento', U.S(p.d), f === 2 ? 'att' : '', { cls: 'stretta' }),
          el.linea('asse', PX(-8), 144, PX(64), 144, '')];
        for (let t = -8; t <= 64; t += 8) { els.push(el.linea('tk' + t, PX(t), 138, PX(t), 150, '')); els.push(el.nota('tn' + t, PX(t) - 25, 154, U.HA(0x1000 + t), 'mono minuta', t === 0 ? 'on' : '')); }
        els.push(el.linea('mb', PX(0), 100, PX(0), 144, 'on'), el.nota('nb', PX(0) - 18, 78, 'base', 'mono', 'on'));
        if (f >= 1) els.push(el.linea('f1', PX(0), 116, PX(a1), 116, f === 1 ? 'att' : 'on'));
        if (f >= 2 && p.d !== 0) els.push(el.linea('f2', PX(a1), 128, PX(off), 128, f === 2 ? 'att' : 'on'), el.linea('f2a', PX(a1), 116, PX(a1), 128, 'on'));
        if (f >= 3) { els.push(el.linea('md', PX(off), 100, PX(off), 144, 'att')); if (Math.abs(off) >= 8) els.push(el.nota('nd', PX(off) - 22, 78, 'arrivo', 'mono', 'att')); }
        els.push(el.box('r1', 20, 196, 250, 58, 'indice × scala', f >= 1 ? p.i + ' × ' + p.s + ' = ' + a1 + ' byte' : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }),
          el.box('r2', 282, 196, 160, 58, 'spiazzamento', f >= 2 ? U.S(p.d) + ' byte' : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('r3', 454, 196, 190, 58, 'spostamento totale', f >= 2 ? X.num(off) + ' byte' : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('r4', 656, 196, 184, 58, 'indirizzo efficace', f >= 3 ? A : '·', f === 3 ? 'att' : f > 3 ? 'on' : '', { cls: 'stretta' }),
          el.box('lea', 20, 276, 404, 62, 'LEA · indirizzo', f === 4 ? 'RAX = ' + A : '·', f === 4 ? 'att' : '', { cls: 'stretta' }),
          el.box('mov', 436, 276, 404, 62, f === 4 ? 'MOV · byte ' + byte : 'MOV · quattro byte', f === 4 ? 'EAX = ' + V : '·', f === 4 ? 'on' : '', { cls: 'stretta' }));
        // Le linee della scala graduata non collegano coppie di dati.
        els.forEach((e) => { if (e.t === 'linea') e.desc = false; });
        return els;
      };
      const hud = (f) => [['Spostamento', f >= 2 ? X.num(off) + ' byte' : f === 1 ? a1 + ' byte' : '·', 'a'], ['Indirizzo efficace', f >= 3 ? A : '·'], ['RAX', f >= 4 ? A : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.fase), els: quadro(o) }, extra));

      const o1 = Array.from(new Set([a1, p.i + p.s, p.s])).sort((x, y) => x - y);
      P({ fase: 0 }, 0, 'I quattro termini', 'RDI contiene la base 0x1000 e RSI contiene ' + p.i + '. La scala vale ' + p.s + ' e lo spiazzamento vale ' + U.S(p.d) + ' byte. I cinque interi in memoria occupano quattro byte ciascuno, qualunque sia la scala.',
        { chiedi: { d: 'Con RSI = ' + p.i + ' e scala ' + p.s + ', quanti byte aggiunge alla base il solo termine con l’indice?', o: o1.map(String), g: o1.indexOf(a1), no: 'Il contributo dell’indice è ' + p.i + ' × ' + p.s + ' = ' + a1 + ' byte. Lo spiazzamento si somma dopo la moltiplicazione.' } });
      P({ fase: 1 }, 1, 'Il prodotto per la scala', p.i === 0 ? 'Con RSI uguale a zero il prodotto vale zero per ogni scala. Resta da sommare lo spiazzamento.' : 'Il prodotto di ' + p.i + ' per ' + p.s + ' sposta il punto di arrivo di ' + a1 + ' byte rispetto a 0x1000. Prima dello spiazzamento si arriva a ' + U.HA(0x1000 + a1) + '.', { calc: p.i + ' × ' + p.s + ' = ' + a1 });
      const trap = 0x1000 + Math.sign(off) * parseInt(String(Math.abs(off)), 16), o2 = Array.from(new Set([0x1000 + off, trap, p.d ? 0x1000 + a1 : 0x1000 + a1 + p.s])).sort((x, y) => x - y);
      P({ fase: 2 }, 2, p.d === 0 ? 'Nessuno spiazzamento' : p.d > 0 ? 'Lo spiazzamento in avanti' : 'Lo spiazzamento all’indietro', (p.d === 0 ? 'Lo spiazzamento vale 0 e lo spostamento totale dalla base resta ' + a1 + ' byte.'
        : '' + (p.d > 0 ? 'Il secondo tratto prosegue in avanti di ' + p.d + ' byte.' : 'Poiché lo spiazzamento è negativo, il secondo tratto arretra di ' + (-p.d) + ' byte.') + ' Lo spostamento totale è ' + a1 + ' ' + (p.d > 0 ? '+ ' + p.d : '− ' + (-p.d)) + ' = ' + X.num(off) + ' byte.'),
        { calc: a1 + ' ' + (p.d >= 0 ? '+ ' + p.d : '− ' + (-p.d)) + ' = ' + X.num(off), chiedi: { d: 'La base vale 0x1000 e lo spostamento totale è di ' + X.num(off) + ' byte. Qual è l’indirizzo efficace?', o: o2.map(U.HA), g: o2.indexOf(0x1000 + off), no: 'In esadecimale ' + Math.abs(off) + ' si scrive 0x' + Math.abs(off).toString(16).toUpperCase() + '. Il risultato è ' + A + '.' } });
      P({ fase: 3 }, 3, 'Il punto di arrivo', off === 0 ? 'Lo spostamento totale è zero. L’indirizzo efficace coincide con la base 0x1000.' : 'Il valore assoluto dello spostamento è ' + Math.abs(off) + ' byte, cioè 0x' + Math.abs(off).toString(16).toUpperCase() + '. L’indirizzo ' + A + (off > 0 ? ' segue' : ' precede') + ' la base.',
        { calc: '0x1000 ' + (off >= 0 ? '+ 0x' + off.toString(16).toUpperCase() : '− 0x' + (-off).toString(16).toUpperCase()) + ' = ' + A });
      P({ fase: 4 }, 4, 'Indirizzo o valore', 'LEA scrive ' + A + ' in RAX senza leggere dati. A parità di registri iniziali, `' + U.ist('mov eax', p) + '` leggerebbe i byte esadecimali ' + byte + ' da ' + A + ' a ' + U.HA(0x1000 + off + 3) + '. In ordine little-endian si ottiene EAX = ' + V + '. ' + caso,
        { calc: 'RAX = ' + A, esito: ['RAX = ' + A, 'si'] });
      return { passi, esito: A };
    }
  },
  bilancio: {
    regola: [
      'L’indirizzo dell’elemento i è la base dell’array più i volte la dimensione di un elemento. Nel calcolo dell’indirizzo efficace, la scala 1, 2, 4 o 8 moltiplica il registro indice. Lo spiazzamento si aggiunge in byte.',
      'LEA restituisce il risultato del calcolo. Una MOV con operando in memoria legge o scrive a quell’indirizzo. L’ampiezza del trasferimento è indipendente dalla scala.'
    ],
    errori: [
      ['Moltiplicare per la scala anche lo spiazzamento.', 'Lo spiazzamento è già in byte. In `[rdi + rsi*4 + 8]` l’otto è sommato invariato.'],
      ['Scambiare le cifre decimali per cifre esadecimali.', 'Venti byte dopo 0x1000 si trova 0x1014, poiché venti in esadecimale si scrive 14.'],
      ['Contare gli elementi a partire da uno.', 'L’elemento di indice 3 è il quarto della fila. Lo precedono tre elementi, e la distanza è tre volte la dimensione.']
    ],
    saFare: ['Calcolare l’indirizzo di un elemento da base, indice e dimensione.', 'Tenere distinto lo spiazzamento, già in byte, dal termine con la scala.', 'Distinguere LEA, che produce un indirizzo, da una MOV con operando in memoria.'],
    esercizi: [
      { d: 'Un array di interi da 8 byte comincia all’indirizzo 0x3000. A quale indirizzo comincia l’elemento di indice 5? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x3010', giuste: ['0x3028', '3028', '3028h'],
        ok: 'Cinque elementi da 8 byte occupano 40 byte. In esadecimale 40 si scrive 28, e l’indirizzo è 0x3028.',
        diagnosi: [
          { se: ['0x3040', '3040'], msg: 'La distanza, 40 byte, è corretta. Lo spostamento 0x40 vale 64 byte. Per 40 byte si ha 40 = 2 × 16 + 8, cioè 0x28.' },
          { se: ['0x3005', '3005'], msg: 'In tal modo l’indice risulta sommato agli indirizzi come se contasse byte. Ogni elemento ne occupa 8.' },
          { se: ['0x3030', '3030'], msg: 'Il valore indicato è l’indirizzo dell’elemento di indice 6. Gli indici partono da zero: l’elemento 5 è preceduto da cinque elementi.' },
          { se: ['0x3020', '3020'], msg: 'Il valore indicato è l’indirizzo dell’elemento di indice 4. L’elemento 5 è preceduto da cinque elementi.' }
        ],
        altro: 'Prima dell’elemento richiesto ci sono cinque blocchi da otto byte. Lo spostamento si somma alla base 0x3000.',
        indizi: ['La distanza dalla base è indice × dimensione.', '5 × 8 = 40 byte.', '40 in esadecimale si scrive 28.'],
        svolgimento: ['Elementi che precedono: 5.', 'Distanza: 5 × 8 = 40 byte.', '40 = 2 × 16 + 8, cioè 0x28.', 'Indirizzo: 0x3000 + 0x28 = 0x3028.'] },
      { d: 'RDI contiene l’indirizzo di un array di interi a 32 bit e RSI contiene 2. Quale istruzione copia in EAX il valore dell’elemento di indice 2?', guida: 'Si scelga la risposta.', o: [
        { t: 'mov eax, [rdi + rsi*4]', ok: true, fb: 'La scala 4 è la dimensione di un elemento. MOV accede all’indirizzo calcolato e copia i quattro byte dell’elemento.' },
        { t: 'lea eax, [rdi + rsi*4]', fb: 'LEA scrive in EAX i 32 bit bassi dell’indirizzo calcolato. Per leggere il valore serve un accesso alla memoria.' },
        { t: 'mov eax, [rdi + rsi]', fb: 'Senza la scala l’indice è contato in byte. L’accesso partirebbe due byte dopo la base, all’interno dell’elemento 0.' }] }
    ],
    sfida: ['cslez2_3_02_random_assembly_02', 'Scritture e calcolo di indirizzi con LEA']
  }
});
SL.unita232 = {
  // Indirizzi da 0x0FF8 a 0x1040. Lo spostamento è relativo a 0x1000.
  leggi: (off) => Array.from({ length: 4 }, (_, j) => {
    const k = off + j;
    return k >= 0 && k < 20 && k % 4 === 0 ? 10 * (1 + k / 4) : 0;
  }),
  HA: (a) => '0x' + a.toString(16).toUpperCase().padStart(4, '0'),
  S: (d) => (d > 0 ? '+' + d : d < 0 ? '−' + (-d) : '0'),
  ist: (testa, p) => testa + ', [rdi' + (p.s === 1 ? ' + rsi' : ' + rsi*' + p.s) + (p.d > 0 ? ' + ' + p.d : p.d < 0 ? ' - ' + (-p.d) : '') + ']'
};
