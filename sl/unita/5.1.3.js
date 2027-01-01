'use strict';
SL.unita513 = (() => {
  const H = (v) => '0x' + v.toString(16).toUpperCase();
  const A0 = 0x1000, B0 = 0x2400;
  // fase: 0 l'inizio · 1 A esegue · 2 il salvataggio · 3 il ripristino di B · 4 B esegue · 5 il salvataggio di B · 6 A riprende
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], pcA = A0 + 4 * p.n, pcB = B0 + 4 * p.m, w3 = (o.w - 20) / 3;
    const chi = f === 2 || f === 5 ? 'kernel' : f === 3 || f === 4 ? 'B' : 'A';
    const pc = chi === 'kernel' ? null : f === 0 ? A0 : f === 3 ? B0 : f === 4 ? pcB : pcA;
    els.push(el.nota(pre + 't0', o.x, o.y, 'ISTRUZIONI DI A · quattro byte ciascuna', 'mono'));
    for (let k = 0; k < 9; k++) {
      const prossimo = k === (f === 0 ? 0 : p.n);
      const so = prossimo ? (chi === 'A' ? 'PC' : 'salvato') : k % 2 === 0 ? H(A0 + 4 * k) : '';
      const cella = el.cella(pre + 'i' + k, o.x + k * (o.wc + 4), o.y + 42, o.wc, 32, 'i' + k, k < p.n && f >= 1 ? 'on' : '', { so, piccola: true });
      if (el.testo) cella.desc = false;
      els.push(cella);
    }
    if (el.testo) {
      els[0].desc = false;
      const pos = f === 0 ? 0 : p.n;
      const stato = f === 0 ? 'A deve ancora iniziare.' : pos === 1 ? 'A ha completato i0.' : 'A ha completato le istruzioni da i0 a i' + (pos - 1) + '.';
      els.push(el.testo(pre + 'lettura', 'Sequenza di A da i0 a i8, quattro byte per istruzione. ' + stato + (chi === 'A' ? ' Il PC indica ' : ' Il punto di ripresa salvato indica ') + 'i' + pos + ' a ' + H(A0 + 4 * pos) + '.'));
    }
    els.push(el.box(pre + 'c', o.x, o.y + 96, w3, 54, 'processore · PC', pc == null ? 'nel kernel' : H(pc) + ' · di ' + chi, chi !== 'kernel' ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'a', o.x + w3 + 10, o.y + 96, w3, 54, 'ultimo PC salvato di A', f >= 2 ? H(pcA) : '·', f === 2 || f === 6 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + 2 * (w3 + 10), o.y + 96, w3, 54, 'ultimo PC salvato di B', f >= 5 ? H(pcB) : H(B0), f === 3 || f === 5 ? 'att' : 'on', { cls: 'stretta' }));
    return els;
  };
  return { H, A0, B0, quadro };
})();
SL.registra('5.1.3', {
  titolo: 'Il cambio di contesto e la continuità dell’esecuzione',
  obiettivo: 'Obiettivo: calcolare il punto di ripresa di un processo e distinguere i registri attivi dai valori salvati dal kernel.',
  concetti: [['register', 'I registri attivi della CPU'], ['process', 'Il contesto salvato per ciascun processo'], ['puntatore', 'La ripresa dal punto corretto']],
  filigrana: ['register', 'process', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'register', da: 'Dall’unità 4.1.6', t: 'Il contesto', d: 'Lo stato da conservare per la ripresa. Nell’esempio dell’interrupt il processore salva alcuni valori nel frame e il kernel preserva gli altri registri necessari.' },
      { sim: 'puntatore', da: 'Dall’unità 3.3.1', t: 'Il contatore di programma', d: 'Il PC contiene l’indirizzo dell’istruzione da prelevare. Nella macchina del laboratorio le istruzioni sono tutte della stessa lunghezza.' },
      { sim: 'coda', da: 'Dall’unità 5.1.2', t: 'Il time slice', d: 'La durata massima di un turno sul processore.' }
    ],
    domanda: { d: 'Prima di proseguire: ogni istruzione occupa 4 byte. Dopo tre istruzioni consecutive senza salti, di quanti byte è avanzato il contatore di programma?', o: [
      { t: '12', ok: true, fb: '3 × 4 = 12, che in esadecimale si scrive 0xC.' },
      { t: '3', fb: 'Tre sono le istruzioni. Ognuna occupa 4 byte.' },
      { t: '7', fb: 'I byte si ottengono moltiplicando: 3 × 4.' }
    ] }
  },
  idea: {
    titolo: 'Il punto di ripresa di un processo',
    termini: ['cambio di contesto'],
    testo: [
      'Prima del cambio di turno A ha appena eseguito un confronto e deve ancora compiere il salto condizionato. Durante il turno di B il processore eseguirà altri confronti. Per riprendere A occorrono sia l’indirizzo del salto sia i flag prodotti dal confronto di A.',
      'Nel [[cambio di contesto]] da A a B il kernel conserva il punto di ripresa di A, il puntatore alla pila, i registri generali, i flag e gli altri valori necessari, per esempio quelli dei registri in virgola mobile. Lo scheduler sceglie B e il dispatcher ripristina il suo contesto e attiva le corrispondenze di memoria di B. Il salvataggio può avvenire in più fasi, a partire dall’ingresso nel kernel descritto nell’unità 4.1.6.',
      { fig: 'scena', w: 720, h: 156, titolo: 'Dopo il cambio, B ha completato due istruzioni', nota: 'Il PC attivo di B vale 0x2408. La sua scheda conserva ancora 0x2400, mentre il punto di ripresa di A è 0x100C.', els: SL.unita513.quadro('g', { n: 3, m: 2 }, 4, { x: 10, y: 0, w: 700, wc: 72 }) },
      'Il laboratorio usa una sequenza senza salti, con istruzioni di quattro byte. A parte da 0x1000 e completa le istruzioni i0, i1 e i2. L’ultima inizia a 0x1008. Il timer interrompe A prima di i3 e il kernel conserva 0x1000 + 12 = 0x100C. B riparte da 0x2400. Quando la CPU torna ad A, il PC indica i3 anche se B ha eseguito molte istruzioni.',
      'Un interrupt porta il controllo al kernel, che può anche riprendere lo stesso processo. Se interviene un altro processo, il ripristino permette di proseguire dal punto previsto. Il tempo trascorso resta misurabile e nel frattempo possono cambiare dati condivisi.',
      'Anche il cambio occupa la CPU. Per un turno pieno di 4 ms seguito da un solo cambio di 20 µs, il ciclo dura 4000 + 20 = 4020 µs. La frazione spesa nel cambio è 20 ÷ 4020, circa lo 0,50%. Il denominatore include il tempo del cambio.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgono quante istruzioni A completa a partire da 0x1000 e quante ne esegue B da 0x2400. Entrambi procedono in ordine di indirizzo.',
      'Mantenendo fisso il turno di A, si può confrontare il PC salvato per B dopo due o sei istruzioni. Il punto di ripresa di A rimane disponibile durante tutto il turno di B.'
    ],
    vedrai: [
      ['puntatore', 'Le istruzioni di A', 'PC indica la prossima istruzione quando A usa la CPU. Durante la sospensione la stessa posizione è indicata come salvata.'],
      ['register', 'Il processore', 'Il PC attivo appartiene ad A, a B o al kernel. Gli indirizzi del codice del kernel sono omessi.'],
      ['process', 'Le schede', 'Per ogni processo compare l’ultimo PC salvato. Durante il turno il valore attivo può avanzare senza aggiornare la scheda.']
    ]
  },
  lab: {
    titolo: 'Salvataggio e ripristino',
    scena: { w: 860, h: 156 },
    atti: ['Il turno di A', 'Il cambio', 'Il turno di B', 'Il ritorno'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Istruzioni completate da A', opzioni: [[1, '1'], [3, '3'], [5, '5'], [8, '8']], valore: 3 },
      { id: 'm', tipo: 'scelta', eti: 'Istruzioni eseguite da B', opzioni: [[2, '2'], [6, '6']], valore: 2 }
    ],
    nota: 'Le istruzioni sono consecutive, senza salti, e occupano quattro byte. B riprende da 0x2400. Il timer interrompe ciascun processo fra due istruzioni.',
    previsione: {
      domanda: (p) => 'Da 0x1000 A esegue in sequenza ' + p.n + (p.n === 1 ? ' istruzione da quattro byte.' : ' istruzioni da quattro byte ciascuna.') + ' Il timer interrompe A. Poi B esegue ' + p.m + ' istruzioni. Da quale indirizzo riprende A al turno successivo?',
      opzioni: (p) => { const H = SL.unita513.H; return [[0x1000, '0x1000, dall’inizio'], [0x1000 + p.n, H(0x1000 + p.n)], [0x1000 + 4 * p.n, H(0x1000 + 4 * p.n)]]; }
    },
    confronto: (pred, esito, p) => { const H = SL.unita513.H; return 'La previsione indicava ' + H(pred) + '. A riprende da ' + H(esito) + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : pred === 0x1000 ? 'Il kernel aveva salvato il contatore di A, che riprende dal punto raggiunto.' : 'Ogni istruzione occupa quattro byte: ' + p.n + ' × 4 = ' + 4 * p.n + ', cioè ' + H(4 * p.n) + '.'); },
    costruisci(p) {
      const U = SL.unita513, H = U.H, passi = [], pcA = U.A0 + 4 * p.n, pcB = U.B0 + 4 * p.m;
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, wc: 84 });
      const hud = (f) => {
        const kernel = f === 2 || f === 5;
        return [['PC', kernel ? 'nel kernel' : H(f === 0 ? U.A0 : f === 3 ? U.B0 : f === 4 ? pcB : pcA), 'a'], ['CPU', kernel ? 'kernel' : f === 3 || f === 4 ? 'B' : 'A'], ['Salvato per A', f >= 2 ? H(pcA) : '·', 'c']];
      };
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Il turno di A', 'Il PC di A indica i0, a 0x1000. Il timer interverrà dopo ' + p.n + (p.n === 1 ? ' istruzione.' : ' istruzioni.') + ' B è pronto e la sua scheda conserva 0x2400.', { chiedi: { d: 'Quale istruzione di A resterà da eseguire alla scadenza del turno?', o: ['i' + (p.n - 1), 'i' + p.n, p.n === 1 ? 'i2' : 'i0'], g: 1, no: 'La numerazione comincia da i0. Dopo n istruzioni completate, la prossima è in posizione n.' } });
      P(1, 0, 'Il punto raggiunto da A', (p.n === 1 ? 'A completa i0.' : 'A completa le istruzioni da i0 a i' + (p.n - 1) + '.') + ' Il PC avanza di ' + 4 * p.n + ' byte e indica i' + p.n + ' a ' + H(pcA) + '.', { calc: '0x1000 + ' + p.n + ' × 4 = ' + H(pcA) });
      P(2, 1, 'Il salvataggio di A', 'Il timer interrompe A fra due istruzioni. La CPU esegue codice del kernel. Nella scheda di A il punto di ripresa è ' + H(pcA) + '. A torna pronto.', { calc: 'scheda di A ← ' + H(pcA) });
      P(3, 1, 'Il ripristino di B', 'Lo scheduler sceglie B. Il dispatcher ripristina il contesto di B, compreso il PC che indica 0x2400. A rimane fra i pronti.', { calc: 'PC ← 0x2400' });
      P(4, 2, 'Il turno di B', 'B completa ' + p.m + ' istruzioni consecutive e il suo PC raggiunge ' + H(pcB) + '. La scheda di B conserva 0x2400 fino al prossimo salvataggio.', { calc: '0x2400 + ' + p.m + ' × 4 = ' + H(pcB) });
      P(5, 3, 'Il salvataggio di B', 'Quando il turno di B scade, la CPU rientra nel kernel. Il kernel registra ' + H(pcB) + ' nella scheda di B. Lo scheduler sceglie A.', { calc: 'scheda di B ← ' + H(pcB) });
      P(6, 3, 'La ripresa di A', 'Il dispatcher ripristina il contesto di A. La prossima istruzione è i' + p.n + ' a ' + H(pcA) + ', qualunque sia la durata del turno di B.', { calc: 'PC ← ' + H(pcA), esito: ['ripresa a ' + H(pcA), ''] });
      return { passi, esito: pcA };
    }
  },
  bilancio: {
    regola: [
      'Il kernel conserva il contesto necessario alla ripresa del processo uscente. Se lo scheduler sceglie un altro processo, il dispatcher ne ripristina il contesto.',
      'Dopo n istruzioni consecutive di quattro byte, senza salti, il PC della prossima istruzione vale indirizzo iniziale + 4 × n.'
    ],
    errori: [
      ['Collocare la ripresa del processo all’inizio.', 'Il contatore salvato indica la prima istruzione non ancora eseguita.'],
      ['Sommare il numero di istruzioni all’indirizzo.', 'Gli indirizzi contano i byte: ogni istruzione ne occupa quattro.'],
      ['Cercare il punto di ripresa di A nel processore durante il turno di B.', 'In tale intervallo i registri contengono i valori di B. Quelli di A si trovano nella sua scheda.']
    ],
    saFare: ['Descrivere le due metà di un cambio di contesto.', 'Calcolare il contatore salvato.', 'Distinguere il punto di ripresa dal tempo trascorso.'],
    esercizi: [
      { d: 'Un processo ha inizio all’indirizzo 0x3000. Ogni istruzione occupa 4 byte. Il timer interrompe il processo dopo 6 istruzioni consecutive senza salti. Quale valore salva il kernel come contatore di programma? Si risponda in esadecimale.', segnaposto: 'Un indirizzo', giuste: ['3018', '0x3018', '3018h'],
        ok: '6 × 4 = 24, che si scrive 0x18. 0x3000 + 0x18 = 0x3018.',
        diagnosi: [
          { se: ['3006', '0x3006'], msg: 'È stato sommato il numero di istruzioni. Ognuna occupa 4 byte: lo spostamento è 24.' },
          { se: ['3024', '0x3024'], msg: 'Lo spostamento 24 è in base dieci. In esadecimale si scrive 0x18.' },
          { se: ['3014', '0x3014'], msg: '0x3014 è l’indirizzo della sesta istruzione, già completata. La successiva si trova 4 byte più avanti.' }
        ],
        altro: 'L’indirizzo è diverso. Si moltiplichino le istruzioni per 4 e si sommi il risultato, in esadecimale, a 0x3000.',
        indizi: ['6 istruzioni occupano 24 byte.', '24 = 16 + 8, cioè 0x18.', '0x3000 + 0x18 = 0x3018.'],
        svolgimento: ['Byte percorsi: 6 × 4 = 24.', '24 = 0x18.', 'Contatore salvato: 0x3018.'] },
      { d: 'Nel modello del laboratorio, dove si conserva il valore del PC di A durante il turno di B?', guida: 'Si scelga la risposta.', o: [
        { t: 'Nella sua scheda, nella memoria del kernel', ok: true, fb: 'Il registro del processore è occupato dai valori del processo in esecuzione.' },
        { t: 'Nel registro del processore', fb: 'Il registro contiene l’indirizzo del processo in esecuzione.' },
        { t: 'In cima alla pila del processo in esecuzione', fb: 'Il kernel conserva il contesto di A in strutture associate ad A. B usa la propria pila.' }] },
      { d: 'Il timer interrompe A. B esegue 200 istruzioni prima che il kernel ripristini il contesto di A. Il punto di ripresa di A dipende dal numero di istruzioni eseguite da B?', guida: 'Si scelga la risposta.', o: [
        { t: 'No, dipende soltanto dal contatore salvato per A', ok: true, fb: 'Le istruzioni di B fanno avanzare il contatore di B.' },
        { t: 'Sì, avanza di 200 istruzioni', fb: 'Le 200 istruzioni appartengono a B, e lasciano invariato il punto di ripresa di A.' },
        { t: 'Sì, A riprende dall’inizio', fb: 'Il kernel aveva salvato il punto raggiunto da A.' }] }
    ],
    sfida: ['cslez5_1_04_processes', 'Costo dei cambi e tempi di risposta']
  }
});
