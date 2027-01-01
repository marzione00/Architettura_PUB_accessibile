'use strict';
SL.unita362 = (() => {
  const H = SL.isa.esa;
  // Ingressi logici del selettore dopo la risoluzione di eventuali salti.
  const PREC = {
    op: { testo: 'add rax, rbx', icode: 6, cnd: null, lung: 2, valC: null },
    mr: { testo: 'mov rax, 8(rbx)', icode: 4, cnd: null, lung: 10, valC: 8 },
    je1: { testo: 'je 0x100', icode: 7, cnd: 1, lung: 9, valC: 0x100 },
    je0: { testo: 'je 0x100', icode: 7, cnd: 0, lung: 9, valC: 0x100 }
  };
  const GRUPPI = [0x40, 0x1F0];
  const valori = (k, g) => { const x = PREC[k], pc = GRUPPI[g]; return { pIcode: x.icode, pCnd: x.cnd, pValC: x.valC, pValP: pc + x.lung, pc }; };
  const scelta = (k, g) => { const v = valori(k, g); return v.pIcode === 7 && v.pCnd === 1 ? v.pValC : v.pValP; };
  return { H, PREC, GRUPPI, valori, scelta };
})();
SL.registra('3.6.2', {
  titolo: 'Il calcolo del PC nella pipeline',
  obiettivo: 'Obiettivo: scegliere il PC fra pValC e pValP e stabilire da quale ciclo il prelievo può usare l’esito di un salto.',
  concetti: [['puntatore', 'Un indirizzo a ogni ciclo'], ['mux', 'La selezione del PC'], ['register', 'I dati del salto']],
  filigrana: ['puntatore', 'mux', 'register'],
  richiami: {
    carte: [
      { sim: 'puntatore', da: 'Dall’unità 3.3.5', t: 'L’aggiornamento del PC', d: 'Per un `je` preso il PC riceve valC. Se il salto non è preso o se il programma prosegue in sequenza, riceve valP. Con `halt` l’esecuzione termina.' },
      { sim: 'register', da: 'Dall’unità 3.6.1', t: 'I registri di pipeline', d: 'Al fronte ogni registro abilitato acquisisce i dati pronti al suo ingresso. In F si conserva un indirizzo di prelievo.' },
      { sim: 'mux', da: 'Dall’unità 3.1.2', t: 'Il multiplexer', d: 'Copia sull’uscita uno dei suoi ingressi, selezionato da un segnale di controllo.' }
    ],
    domanda: { d: 'Un `je 0x100` occupa 9 byte e ha inizio all’indirizzo 0x40. ZF vale 0. Quale indirizzo riceve il PC?', o: [
      { t: '0x49', ok: true, fb: 'Con ZF = 0 si ha Cnd = 0, e il PC riceve valP = 0x40 + 9 = 0x49.' },
      { t: '0x100', fb: 'La destinazione è scelta soltanto con Cnd = 1, cioè con ZF = 1.' },
      { t: '0x4A', fb: '`je` è privo del byte dei registri, e occupa 9 byte.' }
    ] }
  },
  idea: {
    titolo: 'Il PC calcolato all’inizio del ciclo',
    termini: ['selezione del pc'],
    testo: [
      'La CPU a ciclo singolo aggiorna il PC alla fine del ciclo. In una pipeline sarebbe costoso attendere che ogni istruzione raggiunga W prima di prelevare la successiva. Per un’istruzione ordinaria basta sommare al suo indirizzo la lunghezza in byte, già nota in F. Se `add rax, rbx` inizia a 0x40, il prossimo prelievo può avvenire a 0x42 nel ciclo seguente.',
      'La [[selezione del pc|selezione del PC]] avviene in F prima di leggere la memoria delle istruzioni. Il prefisso `p` di `pIcode`, `pCnd`, `pValC` e `pValP` rinvia all’istruzione precedente nell’ordine di esecuzione. Questi segnali possono diventare disponibili in cicli diversi.',
      { fig: 'scena', w: 720, h: 198, titolo: 'La scelta dell’indirizzo in F', nota: 'pIcode e pCnd controllano la scelta fra pValC e pValP. La memoria riceve il PC selezionato.', els: [
        SL.el.box('g1', 4, 4, 188, 42, 'pIcode', 'categoria', 'on', { cls: 'stretta' }),
        SL.el.box('g2', 4, 52, 188, 42, 'pCnd', 'esito di je', 'on', { cls: 'stretta' }),
        SL.el.box('g3', 4, 100, 188, 42, 'pValC', 'costante', 'on', { cls: 'stretta' }),
        SL.el.box('g4', 4, 148, 188, 42, 'pValP', 'successore', 'on', { cls: 'stretta' }),
        ...[25, 73, 121, 169].map((y, j) => SL.el.linea('gl' + j, 192, y, 264, 65 + 21 * j, 'on')),
        SL.el.box('g5', 264, 46, 192, 102, 'selezione del PC', 'pValC o pValP', 'att', { cls: 'stretta' }),
        SL.el.linea('uscita', 456, 97, 510, 97, 'att'),
        SL.el.box('g6', 510, 64, 204, 66, 'memoria istruzioni', 'legge al PC', 'on', { cls: 'stretta' })
      ] },
      'Se `pIcode` vale 7 (`je`) e `pCnd` vale 1, il PC riceve la destinazione `pValC`. In tutti gli altri casi in cui il programma prosegue, riceve `pValP`, l’indirizzo successivo in memoria. Per `mov rax, 8(rbx)` la costante 8 è uno spostamento per la memoria dati. Il PC avanza di 10 byte, la lunghezza dell’istruzione.',
      'Nella sequenza `sub rdx, rbx`, `je 0x100` la sottrazione aggiorna ZF alla fine del ciclo 3. Il salto, prelevato al ciclo 2, usa ZF in E al ciclo 4. Se F aspetta la decisione, nei cicli 3 e 4 non preleva altre istruzioni. Al ciclo 5 può usare l’esito mentre `je` è ancora in M.',
      'Una pipeline con previsione può invece prelevare già al ciclo 3 usando l’indirizzo previsto. Se la decisione smentisce la previsione, le istruzioni sul percorso errato vanno scartate. L’esperimento mostra la scelta a esito noto, senza simulare la previsione.'
    ]
  },
  esperimento: {
    faremo: [
      'I controlli fissano l’istruzione precedente e il suo indirizzo. Per `je` è dato anche il valore della condizione.',
      'Si confrontino i due esiti del salto a partire da 0x1F0. La destinazione 0x100 si trova a un indirizzo inferiore a quello di partenza.'
    ],
    vedrai: [
      ['register', 'I valori precedenti', 'I quattro ingressi riportano i dati disponibili per la scelta.'],
      ['mux', 'La verifica', 'Il selettore verifica se il salto è preso.'],
      ['memory', 'Il prelievo', 'La memoria delle istruzioni riceve l’indirizzo selezionato.']
    ]
  },
  lab: {
    titolo: 'La selezione del PC',
    scena: { w: 860, h: 272 },
    atti: ['I valori precedenti', 'La verifica', 'La scelta', 'Il prelievo'],
    controlli: [
      { id: 'k', tipo: 'scelta', eti: 'Istruzione precedente', opzioni: [['op', 'add rax, rbx'], ['mr', 'mov rax, 8(rbx)'], ['je1', 'je 0x100 con Cnd = 1'], ['je0', 'je 0x100 con Cnd = 0']], valore: 'je1' },
      { id: 'g', tipo: 'scelta', eti: 'Indirizzo dell’istruzione precedente', opzioni: [[0, '0x40'], [1, '0x1F0']], valore: 0 }
    ],
    nota: 'I quattro passi descrivono una sola selezione. Per `je` la condizione è già nota.',
    previsione: {
      domanda: (p) => { const U = SL.unita362, x = U.PREC[p.k]; return 'L’istruzione precedente è `' + x.testo + '`, all’indirizzo ' + U.H(U.GRUPPI[p.g]) + (x.cnd == null ? '' : ', con Cnd = ' + x.cnd) + '. Quale indirizzo sceglie F a esito noto?'; },
      opzioni: (p) => { const U = SL.unita362, v = U.valori(p.k, p.g); return Array.from(new Set([v.pValP, v.pValC ?? v.pc + 1, v.pc])).sort((a, b) => a - b).map((x) => [x, U.H(x)]); }
    },
    confronto: (pred, esito, p) => { const U = SL.unita362, v = U.valori(p.k, p.g); return (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + U.H(pred) + '.') + ' F seleziona ' + U.H(esito) + '. ' + (v.pCnd === 1 ? 'Il salto è preso.' : v.pIcode === 4 ? 'Il PC avanza di 10 byte. La costante 8 serve per l’accesso ai dati.' : 'Il prelievo prosegue in sequenza.'); },
    costruisci(p) {
      const el = SL.el, U = SL.unita362, H = U.H, passi = [], x = U.PREC[p.k], v = U.valori(p.k, p.g), salta = v.pIcode === 7 && v.pCnd === 1, dest = U.scelta(p.k, p.g);
      const quadro = (f) => [
        el.box('a1', 20, 8, 220, 56, 'pIcode', f >= 0 ? String(v.pIcode) + (v.pIcode === 7 ? ' · je' : '') : '·', f === 1 ? 'att' : 'on', { cls: 'stretta' }),
        el.box('a2', 20, 74, 220, 56, 'pCnd', v.pCnd == null ? 'non definito' : String(v.pCnd), v.pCnd == null ? 'off' : f === 1 ? 'att' : 'on', { cls: 'stretta' }),
        el.box('a3', 20, 140, 220, 56, 'pValC', v.pValC == null ? 'assente' : H(v.pValC), v.pValC == null ? 'off' : f >= 2 && salta ? 'att' : f >= 2 ? 'off' : 'on', { cls: 'stretta' }),
        el.box('a4', 20, 206, 220, 56, 'pValP', H(v.pValP), f >= 2 && !salta ? 'att' : f >= 2 ? 'off' : 'on', { cls: 'stretta' }),
        ...[36, 102, 168, 234].map((y, j) => el.linea('in' + j, 240, y, 300, 94 + 30 * j, (j < 2 ? f === 1 && (!j || v.pIcode === 7) : f >= 2 && j === (salta ? 2 : 3)) ? 'att' : '')),
        el.box('k', 300, 74, 280, 130, 'pIcode = 7 e pCnd = 1', f >= 1 ? (salta ? 'sì · pValC' : 'no · pValP') : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }),
        el.linea('l3', 580, 104, 620, 104, f >= 2 ? 'att' : ''), el.linea('l4', 732, 134, 732, 146, f >= 3 ? 'att' : ''),
        el.box('pc', 620, 74, 224, 60, 'PC selezionato', f >= 2 ? H(dest) : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
        el.box('mi', 620, 146, 224, 60, 'memoria delle istruzioni', f >= 3 ? 'legge da ' + H(dest) : '·', f >= 3 ? 'att' : '', { cls: 'stretta' })
      ];
      const hud = (f) => [['Precedente', x.testo, 'a'], ['pCnd', v.pCnd == null ? '·' : String(v.pCnd)], ['PC', f >= 2 ? H(dest) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'I dati disponibili', 'L’istruzione `' + x.testo + '` inizia a ' + H(v.pc) + ' e occupa ' + x.lung + ' byte. Da qui si ricava pValP = ' + H(v.pc) + ' + ' + x.lung + ' = ' + H(v.pValP) + '. ' + (v.pCnd != null ? 'La destinazione è ' + H(v.pValC) + '. L’esito del salto è già disponibile.' : v.pValC != null ? 'La costante ' + H(v.pValC) + ' è lo spostamento rispetto a RBX.' : 'La somma non contiene una costante.'),
        { chiedi: { d: 'Quale valore di pIcode identifica `je`?', o: ['6', '7', '3'], g: 1, no: 'La categoria del salto è icode 7.' } });
      P(1, 1, 'Il controllo del salto', v.pIcode === 7 ? 'pIcode = 7 identifica `je`. Con pCnd = ' + v.pCnd + (salta ? ' il salto è preso.' : ' il salto non è preso.') : 'Con pIcode = ' + v.pIcode + ' si prosegue in sequenza. Il selettore ignora pCnd.',
        { calc: 'pIcode = ' + v.pIcode + ' · pCnd = ' + (v.pCnd == null ? '·' : v.pCnd), chiedi: { d: 'Quale candidato riceverà il PC?', o: ['pValC', 'pValP'], g: salta ? 0 : 1, no: salta ? 'Con pCnd = 1 il salto è preso e il PC riceve la destinazione pValC.' : 'In tutti i casi diversi da un `je` con pCnd = 1 il PC riceve il successore in memoria, pValP.' } });
      P(2, 2, salta ? 'La destinazione del salto' : 'Il successore in memoria', salta ? 'Il PC riceve pValC = ' + H(dest) + ', la destinazione del salto. L’istruzione che segue `je` in memoria, a ' + H(v.pValP) + ', non è prelevata.' : 'Il PC riceve pValP = ' + H(dest) + ', l’indirizzo dell’istruzione che segue `' + x.testo + '` in memoria.' + (v.pIcode === 7 ? ' La destinazione ' + H(v.pValC) + ' resta inutilizzata.' : ''), { calc: 'PC = ' + (salta ? 'pValC' : 'pValP') + ' = ' + H(dest) });
      P(3, 3, 'Il prelievo', 'La memoria delle istruzioni legge a partire da ' + H(dest) + '. ' + (v.pIcode === 7 ? 'Se `je` entra in F al ciclo 2 e la CPU attende la fine di E al ciclo 4, questo prelievo avviene al ciclo 5.' : 'Se l’istruzione precedente entra in F al ciclo 2, il successore può entrare al ciclo 3.'),
        { calc: 'prelievo da ' + H(dest), esito: ['PC = ' + H(dest), 'si'] });
      return { passi, esito: dest };
    }
  },
  bilancio: {
    regola: [
      'Lo stadio F sceglie il PC prima di leggere la memoria. Se l’istruzione precedente è un `je` preso, usa pValC. Altrimenti, se il programma prosegue, usa pValP.',
      'La lunghezza dell’istruzione è nota in F. La condizione di `je` si calcola in E. Per anticipare un prelievo che dipende dalla condizione occorre prevederne l’esito.'
    ],
    errori: [
      ['Selezionare pValC per ogni `je`.', 'La destinazione è scelta soltanto con pCnd = 1. Con pCnd = 0 il PC riceve pValP.'],
      ['Supporre che la condizione sia già nota al prelievo del salto.', 'In F si conoscono destinazione e successore. Per decidere quale usare occorre anche il valore di ZF letto in E.'],
      ['Leggere i valori p come valori dell’istruzione da prelevare.', 'Il prefisso p indica l’istruzione precedente: i suoi valori stabiliscono dove si trova la successiva.']
    ],
    saFare: ['Spiegare perché il calcolo del PC precede il prelievo.', 'Ricavare l’indirizzo del prelievo da pIcode, pCnd, pValC e pValP.', 'Elencare le cinque fasi della CPU con pipeline.'],
    esercizi: [
      { d: 'L’istruzione precedente è `je 0x200`, all’indirizzo 0x30, con pCnd = 0. Da quale indirizzo preleva lo stadio F? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste: ['0x39', '39', '39h'],
        ok: 'Con pCnd = 0 il PC riceve pValP = 0x30 + 9 = 0x39.',
        diagnosi: [
          { se: ['0x200', '200', '200h'], msg: 'Questa è pValC, la destinazione. È scelta soltanto con pCnd = 1.' },
          { se: ['0x30', '30', '30h'], msg: 'Questo è l’indirizzo del salto stesso. Occorre quello dell’istruzione che lo segue.' },
          { se: ['0x3a', '3a', '3ah'], msg: '`je` occupa 9 byte, poiché non ha il byte dei registri.' }
        ],
        altro: 'Con pCnd = 0 si somma all’indirizzo di `je` la lunghezza dell’istruzione.',
        indizi: ['pIcode è la categoria di `je`, e pCnd vale 0.', 'La condizione per pValC non è soddisfatta.', 'pValP = 0x30 + 9.'],
        svolgimento: ['pIcode = 7, pCnd = 0: condizione falsa.', 'PC = pValP.', 'pValP = 0x30 + 9 = 0x39.'] },
      { d: 'Perché nella CPU con pipeline il calcolo del PC è spostato prima del prelievo?', guida: 'Si scelga la risposta.', o: [
        { t: 'Per poter avviare un nuovo prelievo mentre l’istruzione precedente è ancora nella pipeline', ok: true, fb: 'Nel flusso sequenziale F ricava il successore dalla lunghezza dell’istruzione e può prelevarlo già nel ciclo seguente.' },
        { t: 'Perché la regola di selezione del PC cambia nella pipeline', fb: 'La regola è la medesima della CPU a ciclo singolo, e il blocco ha soltanto una posizione diversa.' },
        { t: 'Perché `je` non calcola più Cnd', fb: '`je` calcola ancora Cnd, e il suo valore raggiunge la selezione come pCnd.' }] }
    ],
    sfida: ['cslez3_6_03_random_assembly', 'Priorità nella selezione del PC']
  }
});
