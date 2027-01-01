'use strict';
SL.unita462 = (() => {
  const H = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
  const B8 = (v) => v.toString(2).padStart(8, '0');
  const TUTTI = [0, 1, 2, 3, 4, 5, 6, 7];
  // una riga: etichetta, otto bit, valore esadecimale. v nullo: riga vuota. st: stato dell'etichetta
  const riga = (pre, y, eti, v, st, o) => {
    const el = SL.el, els = [el.cella(pre + 'e', o.x, y, o.we, 34, eti, st || 'on', { piccola: true })];
    SL.x86.fila(pre + 'b', v == null ? 0 : v, 8, { x: o.x + o.we + 14, y, passo: o.passo, h: 34, indici: false, vuoto: v == null ? TUTTI : [], st: st === 'att' ? undefined : st === 'err' ? 'err' : st === 'off' ? 'off' : undefined }).forEach((e) => els.push(e));
    els.push(el.cella(pre + 'h', o.x + o.we + 14 + 8 * o.passo + 10, y, 84, 34, v == null ? '·' : H(v), st === 'err' ? 'err' : st === 'off' ? 'off' : st === 'att' ? 'att' : 'on', { piccola: true }));
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const valore = v == null ? (st === 'err' ? 'disco guasto, byte illeggibile' : 'nessun valore mostrato') : B8(v).slice(0, 4) + ' ' + B8(v).slice(4) + ' in binario, ' + H(v) + ' in esadecimale';
      els.push(el.testo(pre + 'testo', eti + ', ' + valore + (st === 'att' ? ', in evidenza' : '') + '.'));
    }
    return els;
  };
  return { H, B8, riga };
})();
SL.registra('4.6.2', {
  titolo: 'Scritture di parità, modalità degradata e ricostruzione',
  obiettivo: 'Obiettivo: aggiornare la parità di una striscia RAID 5, contare le operazioni sui dischi e ricostruire un dato dopo un guasto.',
  concetti: [['gate', 'Lo XOR nella striscia'], ['raid', 'L’aggiornamento della parità'], ['scudo', 'La lettura dopo un guasto']],
  filigrana: ['raid', 'gate', 'bit'],
  richiami: {
    carte: [
      { sim: 'raid', da: 'Dall’unità 4.6.1', t: 'Striscia e parità', d: 'In una striscia RAID 5 il blocco di parità contiene lo XOR di tutti i blocchi di dati.' },
      { sim: 'gate', da: 'Dall’unità 1.5.1', t: 'XOR bit per bit', d: 'In ciascuna colonna lo XOR di due bit vale 1 se sono diversi, 0 se sono uguali.' },
      { sim: 'hex', da: 'Dall’unità 1.2.2', t: 'L’esadecimale', d: 'A ogni cifra esadecimale corrispondono quattro bit. Il byte 0x55 si scrive 0101 0101 e 0x33 si scrive 0011 0011.' }
    ],
    domanda: { d: 'Prima di proseguire: quanto vale 0101 XOR 0011?', o: [
      { t: '0110', ok: true, fb: 'Le colonne centrali hanno bit diversi, le due esterne bit uguali.' },
      { t: '0111', fb: 'Questo è OR. XOR dà 0 dove entrambi i bit valgono 1.' },
      { t: '0001', fb: 'Questo è AND. XOR segnala le colonne in cui i bit sono diversi.' }
    ] }
  },
  idea: {
    titolo: 'L’aggiornamento della parità',
    termini: ['piccola scrittura', 'modalità degradata', 'ricostruzione del disco'],
    testo: [
      'In un RAID 5 a tre dischi una striscia contiene due blocchi di dati A e B e un blocco di parità P. Il bit di P in ogni posizione è lo XOR dei bit di A e B nella stessa posizione. Per seguire il calcolo basta quindi un byte per blocco. Con A = 0x55 e B = 0x33 la parità è P = 0x55 XOR 0x33 = 0x66.',
      { fig: 'scena', w: 720, h: 132, titolo: 'P = A XOR B, colonna per colonna', nota: 'Dove i bit di A e di B sono diversi la parità vale 1, dove sono uguali vale 0.', els: SL.unita462.riga('ga', 4, 'disco 0 · A', 0x55, 'on', { x: 60, we: 150, passo: 44 }).concat(SL.unita462.riga('gb', 44, 'disco 1 · B', 0x33, 'on', { x: 60, we: 150, passo: 44 }), SL.unita462.riga('gp', 84, 'disco 2 · P', 0x66, 'att', { x: 60, we: 150, passo: 44 })) },
      'Il sistema ora sostituisce A con 0xAA e lascia B invariato. È una [[piccola scrittura]] perché cambia un solo blocco della striscia. Il controller può ottenere la nuova parità rileggendo B e calcolando 0xAA XOR 0x33 = 0x99. Su una striscia con più blocchi di dati dovrebbe rileggere tutti gli altri.',
      'Un secondo metodo usa la parità già sul disco. Dato che A XOR A = 0, da P precedente XOR A precedente si ottiene il contributo dei blocchi rimasti invariati. Basta poi applicare lo XOR con A nuovo. Nell’esempio 0x66 XOR 0x55 restituisce 0x33 e 0x33 XOR 0xAA dà 0x99.',
      'Con la cache vuota il controller legge A e P e poi scrive entrambi i blocchi aggiornati. Sono due letture e due scritture. Il laboratorio mostra questa procedura su tre dischi, dove ricalcolare la parità da B richiederebbe una sola lettura. Su quattro dischi i due metodi richiedono lo stesso numero di letture. Da cinque dischi in poi leggere A e P ne richiede meno.',
      'Se il disco di A si guasta a scrittura completata, il RAID passa in [[modalità degradata]]. Per soddisfare una richiesta di A il controller legge B e la parità aggiornata. Poi calcola 0x33 XOR 0x99 = 0xAA. Con la vecchia parità otterrebbe invece 0x33 XOR 0x66 = 0x55, il valore precedente.',
      'La lettura recupera il dato per chi lo ha richiesto. Con la [[ricostruzione del disco|ricostruzione]] il controller ripristina sul disco sostitutivo tutti i blocchi mancanti, striscia per striscia. Nelle strisce che hanno perso la parità, la ricalcola dai dati. Fino al termine del lavoro un secondo guasto può rendere irrecuperabili i blocchi ancora da ricostruire. In uno specchio RAID 1 il ripristino avviene copiando i blocchi da uno dei dischi integri.'
    ]
  },
  esperimento: {
    faremo: [
      'Per la striscia su tre dischi si scelgono i byte iniziali A e B e il nuovo valore di A.',
      'Il controller legge A e P, calcola la nuova parità e scrive i due blocchi aggiornati. Solo dopo si guasta il disco di A. Una richiesta di lettura permette di controllare quale versione del dato si recupera.'
    ],
    vedrai: [
      ['raid', 'La striscia', 'Ogni riga associa il blocco al numero del disco che lo contiene.'],
      ['bit', 'I bit', 'Lo stesso byte è scritto in binario, dal bit 7 al bit 0, e in esadecimale.'],
      ['tabella', 'Le operazioni', 'I contatori distinguono le letture dalle scritture e includono la lettura dopo il guasto.']
    ]
  },
  lab: {
    titolo: 'Una piccola scrittura, poi un guasto',
    scena: { w: 860, h: 258 },
    atti: ['La striscia', 'La piccola scrittura', 'Il guasto'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'A precedente', opzioni: [[0x55, '0x55'], [0x0F, '0x0F'], [0xC3, '0xC3']], valore: 0x55 },
      { id: 'b', tipo: 'scelta', eti: 'B', opzioni: [[0x33, '0x33'], [0xF0, '0xF0']], valore: 0x33 },
      { id: 'n', tipo: 'scelta', eti: 'A nuovo', opzioni: [[0xAA, '0xAA'], [0x00, '0x00'], [0x5A, '0x5A']], valore: 0xAA }
    ],
    nota: 'Ogni riga mostra un byte. I contatori partono dalla richiesta di scrittura. Nessun blocco è in cache e le due scritture terminano prima del guasto.',
    previsione: {
      domanda: (p) => { const H = SL.unita462.H; return 'La striscia contiene A = ' + H(p.a) + ' e B = ' + H(p.b) + ', con parità P = ' + H(p.a ^ p.b) + '. Il sistema scrive in A il valore ' + H(p.n) + '. Quanto deve valere la parità dopo la scrittura?'; },
      opzioni: (p) => { const H = SL.unita462.H; return [[p.a ^ p.b, H(p.a ^ p.b) + ', come in precedenza'], [p.n ^ p.b, H(p.n ^ p.b)], [p.n, H(p.n) + ', il nuovo dato']]; }
    },
    confronto: (pred, esito, p) => {
      const H = SL.unita462.H;
      if (pred === esito) return 'Previsione corretta. La nuova parità è ' + H(p.n) + ' XOR ' + H(p.b) + ' = ' + H(esito) + '.';
      return 'La parità aggiornata vale ' + H(esito) + '. ' + (pred === (p.a ^ p.b) ? 'Con la parità precedente si recupererebbe il vecchio A, ' + H(p.a) + '.' : 'Il nuovo A va combinato con B mediante lo XOR.');
    },
    costruisci(p) {
      const U = SL.unita462, H = U.H, el = SL.el, passi = [], pv = p.a ^ p.b, pn = pv ^ p.a ^ p.n, O = { x: 20, we: 190, passo: 44 };
      // fase: 0 la striscia · 1 la parità · 2 la richiesta · 3 le letture · 4 la nuova parità · 5 le scritture · 6 il guasto
      const quadro = (f) => {
        const els = [el.nota('t0', 20, 0, 'STRISCIA', 'mono'), el.nota('t1', 20, 148, f >= 6 ? 'LETTURA DOPO IL GUASTO' : 'IN PREPARAZIONE', 'mono')];
        const aOra = f >= 5 ? p.n : p.a, pOra = f >= 5 ? pn : pv;
        U.riga('ra', 24, 'disco 0 · A', f >= 6 ? null : aOra, f >= 6 ? 'err' : f === 3 || f === 5 ? 'att' : 'on', O).forEach((e) => els.push(e));
        U.riga('rb', 64, 'disco 1 · B', p.b, f === 6 ? 'att' : 'on', O).forEach((e) => els.push(e));
        U.riga('rp', 104, 'disco 2 · P', f >= 1 ? pOra : null, f === 1 || f === 3 || f === 5 || f === 6 ? 'att' : 'on', O).forEach((e) => els.push(e));
        if (f >= 6) U.riga('rx', 172, 'B XOR P', p.b ^ pn, 'att', O).forEach((e) => els.push(e));
        else { U.riga('rn', 172, 'A nuovo', f >= 2 && f < 5 ? p.n : null, f === 2 ? 'att' : f >= 5 ? 'off' : 'on', O).forEach((e) => els.push(e)); U.riga('rq', 212, 'P nuova', f === 4 ? pn : null, f === 4 ? 'att' : f >= 5 ? 'off' : 'on', O).forEach((e) => els.push(e)); }
        if (el.testo) els.forEach(e => { if (e.t === 'nota') e.desc = false; });
        return els;
      };
      const hud = (f) => [['Parità', f >= 1 ? H(f >= 5 ? pn : pv) : '·', 'a'], ['Letture', String(f === 6 ? 4 : f >= 3 ? 2 : 0)], ['Scritture', String(f >= 5 ? 2 : 0), 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));
      const bitA = p.a >> 7, bitB = p.b >> 7;
      P(0, 0, 'La striscia', 'La figura mostra i byte A = ' + H(p.a) + ' e B = ' + H(p.b) + ' sui dischi 0 e 1. In questa striscia la parità è sul disco 2. Le colonne sono numerate da 7 a 0, da sinistra a destra.', {
        chiedi: { d: 'Nella posizione 7, di peso 128, il bit di A vale ' + bitA + ' e quello di B vale ' + bitB + '. Quanto vale il bit di parità?', o: ['0', '1'], g: bitA ^ bitB, no: bitA === bitB ? 'I bit sono uguali. Il loro XOR vale 0.' : 'I bit sono diversi. Il loro XOR vale 1.' }
      });
      P(1, 0, 'La parità iniziale', 'La parità già presente sul disco si può verificare colonna per colonna. ' + U.B8(p.a) + ' XOR ' + U.B8(p.b) + ' = ' + U.B8(pv) + ', cioè ' + H(pv) + '.', { calc: H(p.a) + ' XOR ' + H(p.b) + ' = ' + H(pv) });
      P(2, 1, 'La richiesta', 'Il sistema chiede di sostituire ' + H(p.a) + ' con ' + H(p.n) + ' nel blocco A. Finché B resta invariato, ogni bit che cambia in A deve cambiare anche in P.', {});
      P(3, 1, 'Due letture', 'Il controller legge A dal disco 0 e P dal disco 2. Dai valori precedenti ' + H(p.a) + ' e ' + H(pv) + ' può ricavare il contributo di B senza accedere al disco 1.', { calc: '2 letture di blocco' });
      P(4, 1, 'La nuova parità', 'Lo XOR con il vecchio A lascia il solo contributo di B, pari a ' + H(p.b) + '. Lo XOR con il nuovo A dà ' + H(pn) + '. A questo passo il disco 2 contiene ancora ' + H(pv) + '.', { calc: H(pv) + ' XOR ' + H(p.a) + ' XOR ' + H(p.n) + ' = ' + H(pn) });
      P(5, 1, 'Due scritture', 'Il controller scrive A sul disco 0 e P sul disco 2. La richiesta è completa dopo due letture e due scritture di blocco.', { calc: '2 letture + 2 scritture', esito: ['P = ' + H(pn), ''] });
      P(6, 2, 'La lettura in modalità degradata', 'Il disco 0 si guasta. Per soddisfare una nuova richiesta di lettura di A, il controller legge B e P dai dischi 1 e 2. Sono due letture in più, per un totale di quattro. Lo XOR restituisce il nuovo valore di A, ' + H(p.n) + '.', { calc: H(p.b) + ' XOR ' + H(pn) + ' = ' + H(p.b ^ pn), esito: ['A = ' + H(p.b ^ pn) + ' ricostruito', 'si'] });
      return { passi, esito: pn };
    }
  },
  bilancio: {
    regola: [
      'In RAID 5 il controller calcola la parità con lo XOR dei blocchi di dati della striscia. Lo XOR di tutti i blocchi rimasti, compresa la parità se disponibile, restituisce il blocco mancante.',
      'P nuova = P precedente XOR dato precedente XOR dato nuovo. Senza dati in cache questo metodo richiede due letture e due scritture di blocco.'
    ],
    errori: [
      ['Scrivere il dato e lasciare la parità invariata.', 'Se si guastasse il disco appena scritto, dalla vecchia parità si ricaverebbe il valore precedente.'],
      ['Calcolare la nuova parità con il solo dato nuovo.', 'Va anzitutto rimosso il contributo del dato precedente, con un altro XOR.'],
      ['Usare OR per la parità.', 'Con B = 1, A OR B vale 1 sia per A = 0 sia per A = 1. Dal risultato e da B sarebbe impossibile risalire ad A.']
    ],
    saFare: ['Calcolare la parità di due byte.', 'Aggiornare la parità dopo una scrittura.', 'Ricavare un byte perduto dalla parità e dagli altri.'],
    esercizi: [
      { d: 'In una striscia A = 0x3C e B = 0x0F. Quanto vale la parità P = A XOR B? Si risponda in esadecimale.', segnaposto: 'Un byte', giuste: ['33', '0x33', '33h'],
        ok: '0011 1100 XOR 0000 1111 = 0011 0011, cioè 0x33.',
        diagnosi: [
          { se: ['3f', '0x3f'], msg: 'Questo è OR. XOR dà 0 dove entrambi i bit valgono 1.' },
          { se: ['0c', '0x0c', 'c', '0xc'], msg: 'Questo è AND. XOR segnala le colonne in cui i bit sono diversi.' },
          { se: ['4b', '0x4b'], msg: 'Questa è la somma. XOR opera colonna per colonna, senza riporti.' }
        ],
        altro: 'Il valore è diverso. Si scrivano i due byte in binario e si confrontino le colonne.',
        indizi: ['0x3C è 0011 1100, 0x0F è 0000 1111.', 'Le colonne con bit diversi sono quelle in posizione 5, 4, 1 e 0, contando da destra e partendo da 0.', '0011 0011 è 0x33.'],
        svolgimento: ['A = 0011 1100.', 'B = 0000 1111.', 'P = 0011 0011 = 0x33.'] },
      { d: 'Una striscia ha parità P = 0x66. Il blocco A, che valeva 0x55, è riscritto con 0xF0. Quanto vale la nuova parità? Si risponda in esadecimale.', segnaposto: 'Un byte', giuste: ['c3', '0xc3', 'c3h'],
        ok: '0x66 XOR 0x55 = 0x33, e 0x33 XOR 0xF0 = 0xC3.',
        diagnosi: [
          { se: ['96', '0x96'], msg: '0x96 è lo XOR fra la vecchia parità e il nuovo A. Occorre anche lo XOR con 0x55.' },
          { se: ['a5', '0xa5'], msg: 'Questo è lo XOR fra il valore precedente e il nuovo di A. Va applicato alla parità precedente, 0x66.' },
          { se: ['66', '0x66'], msg: '0x66 è la parità precedente. Cambiando un solo byte di A cambia anche il corrispondente byte di parità.' }
        ],
        altro: 'Il valore è diverso. Si applichino alla parità precedente due XOR: con il valore precedente di A e con il nuovo.',
        indizi: ['P nuova = P precedente XOR A precedente XOR A nuovo.', '0x66 XOR 0x55 = 0x33.', '0x33 XOR 0xF0 = 0xC3.'],
        svolgimento: ['0x66 XOR 0x55 = 0x33: è il contributo degli altri dati.', '0x33 XOR 0xF0 = 0xC3.'] },
      { d: 'Una striscia RAID 5 contiene A, B e P. Dopo il guasto del disco di A si leggono B = 0x33 e P = 0x99. Quanto valeva A? Si risponda in esadecimale.', segnaposto: 'Un byte', giuste: ['aa', '0xaa', 'aah'],
        ok: '0x33 XOR 0x99 = 0xAA.',
        diagnosi: [
          { se: ['bb', '0xbb'], msg: 'Questo è OR. Per ricavare il blocco mancante occorre XOR.' },
          { se: ['11', '0x11'], msg: 'Questo è AND. Per ricavare il blocco mancante occorre XOR.' },
          { se: ['cc', '0xcc'], msg: 'Questa è la somma. XOR opera colonna per colonna, senza riporti.' }
        ],
        altro: 'Il valore è diverso. Si calcoli B XOR P in binario.',
        indizi: ['A = B XOR P.', '0x33 è 0011 0011, 0x99 è 1001 1001.', '1010 1010 è 0xAA.'],
        svolgimento: ['B = 0011 0011.', 'P = 1001 1001.', 'A = 1010 1010 = 0xAA.'] },
      { d: 'In RAID 5 un solo blocco cambia e il controller aggiorna la parità a partire dai valori precedenti del dato e della parità. Con la cache vuota, quali operazioni servono per completare la scrittura?', guida: 'Si scelga la risposta.', o: [
        { t: 'Due letture e due scritture', ok: true, fb: 'Si leggono il dato e la parità precedenti, si scrivono il dato e la parità nuovi.' },
        { t: 'Una scrittura', fb: 'Con la scrittura del solo dato, la parità resterebbe errata.' },
        { t: 'Una lettura e una scrittura', fb: 'Vanno letti due blocchi, dato e parità, e riscritti entrambi.' }] }
    ],
    sfida: ['cslez4_6_03_raid_ssd_03', 'Copie e ricostruzione in RAID 1']
  }
});
