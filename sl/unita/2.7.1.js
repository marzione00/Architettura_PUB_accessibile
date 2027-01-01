'use strict';
SL.registra('2.7.1', {
  titolo: 'I frame della pila come convenzioni',
  obiettivo: 'Obiettivo: seguire RSP e RBP dall’ingresso al ritorno e individuare i quattro byte di una variabile locale.',
  concetti: [['puntatore', 'Un riferimento fisso'], ['pila', 'Prologo ed epilogo'], ['tabella', 'Le scelte del compilatore']],
  filigrana: ['pila', 'puntatore', 'tabella'],
  richiami: {
    carte: [
      { sim: 'pila', da: 'Dall’unità 2.6.2', t: 'Frame', d: 'Parte della pila associata a una chiamata. Negli esempi comprende l’indirizzo di ritorno, gli eventuali registri salvati e i dati locali in memoria.' },
      { sim: 'pila', da: 'Dalle unità 2.6.1 e 2.6.2', t: 'PUSH e POP', d: 'Con RBP come operando a 64 bit, PUSH sottrae 8 a RSP e scrive in cima. POP legge la cima in RBP e aumenta RSP di 8.' },
      { sim: 'puntatore', da: 'Dall’unità 2.3.2', t: 'Spiazzamento', d: 'La costante sommata nel calcolo di un indirizzo. Può essere negativa, e conduce allora verso indirizzi più bassi.' }
    ],
    domanda: { d: 'Prima di proseguire: RSP vale 0x8FF8 e il programma esegue `push rbp`. A quale indirizzo è scritto il contenuto di RBP?', o: [
      { t: '0x8FF0', ok: true, fb: 'PUSH sottrae dapprima 8 a RSP, poi scrive nella nuova cima: 0x8FF8 − 8 = 0x8FF0.' },
      { t: '0x8FF8', fb: 'All’indirizzo indicato si trova il dato che era in cima prima del PUSH. Il nuovo dato è scritto otto byte più in basso.' },
      { t: '0x9000', fb: 'La pila cresce verso gli indirizzi bassi: un PUSH fa diminuire RSP.' }
    ] }
  },
  idea: {
    titolo: 'Un riferimento fisso all’interno del frame',
    termini: ['rbp', 'prologo', 'epilogo'],
    testo: [
      'Nell’unità 2.6.2 RSP indicava la cima della pila. Quando un PUSH sposta la cima di otto byte, la variabile già in memoria resta al suo posto e la sua distanza da RSP aumenta di otto. Un riferimento fisso come [[rbp|RBP]] consente di usare lo stesso spiazzamento per tutta la parte centrale della funzione.',
      'Il [[prologo]] di questo esempio inizia con `push rbp`, che salva il valore del chiamante. Poi `mov rbp, rsp` copia in RBP l’indirizzo della nuova cima. Infine `sub rsp, N` riserva N byte per le variabili locali. Solo RSP cambia in quest’ultimo passaggio.',
      { fig: 'scena', w: 720, h: 196, titolo: 'Il frame visto da RBP', nota: 'Con 16 byte locali, RSP vale 0x8FE0. Ogni riga indica l’inizio di un intervallo di otto byte.', els:
        SL.x86.pila('p', [{ a: 0x8FF8, txt: 'indirizzo di ritorno', nota: '[rbp + 8]' }, { a: 0x8FF0, txt: 'RBP del chiamante', nota: '[rbp]', st: 'att' }, { a: 0x8FE8, txt: 'variabili locali', nota: '[rbp - 8]' }, { a: 0x8FE0, txt: 'variabili locali', nota: '[rbp - 16]' }], { x: 60, y: 6, w: 260, rsp: 0x8FE0, rbp: 0x8FF0, descriviPila: true }) },
      'Nel disegno `[rbp]` contiene il valore salvato di RBP e `[rbp + 8]` l’indirizzo di ritorno. Con RBP uguale a 0x8FF0, una variabile di quattro byte in `[rbp - 4]` occupa gli indirizzi da 0x8FEC a 0x8FEF. È nella seconda metà della riga che inizia a 0x8FE8.',
      'Nell’[[epilogo]] la funzione esegue `leave`, che qui equivale a `mov rsp, rbp` seguito da `pop rbp`. Il primo passaggio libera lo spazio locale e il secondo ripristina RBP. Ora RSP indica di nuovo la cella dell’indirizzo di ritorno, che RET legge per restituire il controllo al chiamante.',
      'La convenzione System V AMD64 richiede che il chiamante ritrovi il valore iniziale di RBP. Il compilatore può scegliere un altro modo di organizzare il frame, anche senza un riferimento fisso. I permessi della memoria possono impedire una scrittura, ma da soli non delimitano le singole variabili di una stessa area scrivibile.'
    ]
  },
  esperimento: {
    faremo: [
      'La funzione scrive 7 in una variabile locale di quattro byte. Ogni riga della pila ne rappresenta otto e riporta l’indirizzo del primo.',
      'A parità di spiazzamento, passando da 16 a 48 byte locali cambia RSP. L’indirizzo della variabile si ricava sempre da RBP. Con gli spiazzamenti −4 e −8 si possono confrontare le due metà della stessa riga.'
    ],
    vedrai: [
      ['operation', 'Il listato', 'A sinistra: le sei istruzioni della funzione.'],
      ['pila', 'La pila', 'Al centro: le celle del frame, con le frecce che indicano RSP e RBP.'],
      ['register', 'I due registri', 'In basso: RSP, RBP e la loro distanza.']
    ]
  },
  lab: {
    titolo: 'Prologo, variabile locale, epilogo',
    scena: { w: 860, h: 416 },
    atti: ['All’ingresso', 'Il prologo', 'Lo spazio locale', 'Una variabile locale', 'L’epilogo'],
    controlli: [
      { id: 's', tipo: 'scelta', eti: 'Spazio locale', opzioni: [[16, '16 byte'], [32, '32 byte'], [48, '48 byte']], valore: 16 },
      { id: 'k', tipo: 'scelta', eti: 'Variabile', opzioni: [[4, '[rbp - 4]'], [8, '[rbp - 8]'], [16, '[rbp - 16]']], valore: 8 }
    ],
    nota: 'Prima della CALL il chiamante ha RSP uguale a 0x9000 e RBP uguale a 0x9020. Le celle vuote indicano spazio fuori dal frame attivo.',
    previsione: {
      domanda: (p) => 'All’ingresso di una funzione RSP vale 0x8FF8. La funzione esegue `push rbp`, `mov rbp, rsp`, `sub rsp, ' + p.s + '` e poi `mov dword ptr [rbp - ' + p.k + '], 7`. A quale indirizzo è scritto il numero 7?',
      opzioni: (p) => Array.from(new Set([0x8FF0 - p.k, 0x8FF8 - p.k, 0x8FF0 - p.s - p.k, 0x8FF0 + p.k])).sort((a, b) => a - b).map(SL.unita271.HA)
    },
    confronto: (pred, esito, p) => 'Previsione ' + pred + '. Dopo PUSH, MOV fissa RBP a 0x8FF0. Sottraendo ' + p.k + ' byte si ottiene ' + esito + '. I ' + p.s + ' byte riservati cambiano soltanto RSP.',
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita271, HA = U.HA, passi = [], S = p.s, K = p.k, AV = 0x8FF0 - K;
      const LIS = [['salva il riferimento', 'push rbp'], ['fissa il nuovo', 'mov rbp, rsp'], ['spazio locale', 'sub rsp, ' + S], ['una variabile', 'mov dword ptr [rbp - ' + K + '], 7'], ['rimuove il frame', 'leave'], ['ritorno', 'ret']];
      const st = { rsp: 0x8FF8, rbp: 0x9020, salv: null, loc: false, v: false };
      const quadro = (o) => {
        const els = [el.nota('n1', 20, 0, 'Funzione', 'mono'), el.nota('n2', 290, 0, 'Pila', 'mono')];
        X.listato('li', LIS, o.riga, { x: 20, y: 24, w: 266, passo: 56 }).forEach((e) => els.push(e));
        const righe = [
          { a: 0x9000, txt: 'del chiamante' },
          { a: 0x8FF8, txt: st.rsp < 0x9000 ? '0x401234' : null, nota: st.rsp < 0x9000 ? 'indirizzo di ritorno' : null },
          { a: 0x8FF0, txt: st.salv, nota: st.salv ? 'RBP del chiamante' : null, st: o.cella === 'salv' ? 'att' : null }
        ];
        for (let j = 1; j <= 6; j++) {
          const a = 0x8FF0 - 8 * j, dentro = st.loc && j <= S / 8, qui = st.v && AV >= a && AV < a + 8;
          righe.push({ a, txt: qui ? '7 da ' + HA(AV) : dentro ? 'spazio locale' : null,
            nota: qui ? '4 byte, fino a ' + HA(AV + 3) : null,
            st: (qui && o.cella === 'var') || (dentro && o.cella === 'loc') ? 'att' : null });
        }
        X.pila('s', righe, { x: 300, y: 24, w: 170, passo: 36, rsp: st.rsp, rbp: st.rbp, descriviPila: true }).forEach(e => els.push(e));
        if (el.testo) els.find(e => e.id === 'n2').desc = false;
        els.push(el.box('rsp', 290, 354, 176, 52, 'RSP', HA(st.rsp), o.reg === 'rsp' || o.reg === 'due' ? 'att' : 'on', { cls: 'stretta' }),
          el.box('rbp', 476, 354, 176, 52, 'RBP', HA(st.rbp), o.reg === 'rbp' || o.reg === 'due' ? 'att' : 'on', { cls: 'stretta' }),
          el.box('dis', 662, 354, 178, 52, 'RBP − RSP', st.rbp === 0x8FF0 ? (st.rbp - st.rsp) + ' byte' : '·', o.cella === 'loc' ? 'att' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['RSP', HA(st.rsp), 'a'], ['RBP', HA(st.rbp)], ['Variabile', st.v ? HA(AV) : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'All’ingresso', 'La funzione è appena stata chiamata. RSP vale 0x8FF8 e indica l’indirizzo di ritorno, depositato da CALL. RBP contiene 0x9020: è il riferimento del chiamante, che la funzione dovrà restituire invariato.');
      st.rsp = 0x8FF0; st.salv = '0x9020';
      P({ riga: 0, cella: 'salv', reg: 'rsp' }, 1, 'Il salvataggio del riferimento del chiamante', 'La prima istruzione del prologo deposita RBP sulla pila. RSP scende a 0x8FF0, e la cella riceve 0x9020. Il registro RBP può ora essere modificato.', { calc: 'RSP = 0x8FF8 − 8 = 0x8FF0' });
      st.rbp = 0x8FF0;
      const o2 = Array.from(new Set([0x8FF0 - S, 0x8FF8 - S, 0x8FF0 + S])).sort((a, b) => a - b);
      P({ riga: 1, reg: 'rbp' }, 1, 'Il nuovo riferimento', 'La seconda istruzione copia RSP in RBP. I due registri contengono entrambi 0x8FF0, l’indirizzo della cella in cui è stato salvato il RBP precedente. RBP rimane a questo indirizzo fino a LEAVE.',
        { calc: 'RBP = RSP = 0x8FF0', chiedi: { d: 'La terza istruzione è `sub rsp, ' + S + '`. Quanto varrà RSP?', o: o2.map(HA), g: o2.indexOf(0x8FF0 - S), no: 'RSP parte da 0x8FF0 e scende di ' + S + ' byte, cioè 0x' + S.toString(16).toUpperCase() + ': arriva a ' + HA(0x8FF0 - S) + '.' } });
      st.rsp = 0x8FF0 - S; st.loc = true;
      const o3 = Array.from(new Set([AV, 0x8FF0 + K, st.rsp + K, st.rsp - K])).slice(0, 3).sort((a, b) => a - b);
      P({ riga: 2, cella: 'loc', reg: 'rsp' }, 2, 'Lo spazio locale', 'La terza istruzione sottrae ' + S + ' a RSP, che scende a ' + HA(st.rsp) + '. Le ' + (S / 8) + ' celle fra RSP e RBP appartengono ora alla funzione. La distanza fra i due registri misura lo spazio locale: ' + S + ' byte.',
        { calc: '0x8FF0 − ' + S + ' = ' + HA(st.rsp), chiedi: { d: 'La funzione scriverà in `[rbp - ' + K + ']`. RBP vale 0x8FF0. Qual è l’indirizzo della variabile?', o: o3.map(HA), g: o3.indexOf(AV), no: 'Lo spiazzamento negativo conduce verso gli indirizzi bassi: 0x8FF0 − ' + K + ' = ' + HA(AV) + '.' } });
      st.v = true;
      P({ riga: 3, cella: 'var' }, 3, 'Una variabile locale', 'L’istruzione scrive il numero 7 nei quattro byte che cominciano a ' + HA(AV) + ', cioè ' + K + ' byte sotto RBP. L’indirizzo dipende soltanto da RBP e dallo spiazzamento. L’ultimo dei quattro byte è a ' + HA(AV + 3) + '.', { calc: '0x8FF0 − ' + K + ' = ' + HA(AV) });
      st.rsp = 0x8FF8; st.rbp = 0x9020; st.loc = false; st.v = false; st.salv = null;
      P({ riga: 4, reg: 'due' }, 4, 'LEAVE rimuove il frame', 'LEAVE compie due operazioni. Copia RBP in RSP, e la cima torna a 0x8FF0 con la restituzione dell’intero spazio locale. Preleva poi il dato in cima, 0x9020, e lo riscrive in RBP: il chiamante ritrova il proprio riferimento. RSP vale di nuovo 0x8FF8.', { calc: 'RSP = 0x8FF8 · RBP = 0x9020' });
      st.rsp = 0x9000;
      P({ riga: 5, reg: 'rsp' }, 4, 'Il ritorno', 'RET legge 0x401234 dalla cima e riporta RSP a 0x9000. Il chiamante riprende con il proprio RBP. Le celle liberate escono dal frame attivo anche se i loro byte possono essere ancora in memoria.', { calc: 'RIP = 0x401234', esito: ['variabile a ' + HA(AV), 'si'] });
      return { passi, esito: HA(AV) };
    }
  },
  bilancio: {
    regola: [
      'Dopo `push rbp` e `mov rbp, rsp` la cella `[rbp]` contiene il RBP del chiamante e `[rbp + 8]` contiene il ritorno. La successiva `sub rsp, N` riserva N byte agli indirizzi da RBP − N a RBP − 1.',
      'Con questo prologo, `leave` libera lo spazio locale e ripristina RBP. Spetta poi a `ret` prelevare l’indirizzo di ritorno e restituire il controllo al chiamante.'
    ],
    errori: [
      ['Usare lo stesso spiazzamento per RSP e RBP.', 'Se RSP è 16 byte sotto RBP, la variabile in `[rbp - 8]` si trova anche in `[rsp + 8]`.'],
      ['Ignorare il segno dello spiazzamento.', 'Con uno spiazzamento di −8 si sottraggono otto byte al valore del registro di base.'],
      ['Confondere i permessi di memoria con i limiti di una variabile.', 'Una stessa area scrivibile può contenere più oggetti. La scrittura deve rimanere entro i limiti di quello a cui è destinata.']
    ],
    saFare: ['Seguire RSP e RBP attraverso prologo ed epilogo.', 'Calcolare l’indirizzo di una variabile locale dal suo spiazzamento.', 'Indicare il contenuto di `[rbp]` e di `[rbp + 8]`.'],
    esercizi: [
      { d: 'Dopo il prologo `push rbp`, `mov rbp, rsp`, `sub rsp, 32`, il registro RBP vale 0x7FE0. Quanto vale RSP? Si risponda in esadecimale.', segnaposto: 'Indirizzo esadecimale', giuste: ['0x7fc0', '7fc0', '7fc0h'],
        ok: 'RSP parte dal medesimo valore di RBP e scende di 32 byte, cioè 0x20: 0x7FE0 − 0x20 = 0x7FC0.',
        diagnosi: [
          { se: ['0x7fae', '7fae'], msg: 'Qui 32 è in decimale e corrisponde a 0x20. Il valore 0x32 indicherebbe 50 byte.' },
          { se: ['0x8000', '8000'], msg: 'La pila cresce verso gli indirizzi bassi: la riserva di spazio fa diminuire RSP.' },
          { se: ['0x7fe0', '7fe0'], msg: 'Il valore indicato è RBP, che resta invariato. RSP è sceso di 32 byte per lo spazio locale.' },
          { se: ['0x7fb8', '7fb8'], msg: 'Il PUSH è già compreso: RBP è stato fissato dopo di esso. Da RBP si sottraggono soltanto i 32 byte.' }
        ],
        altro: 'Dopo `mov rbp, rsp` i registri coincidono. La sottrazione di 32 byte riguarda solo RSP.',
        indizi: ['Dopo `mov rbp, rsp` i due registri contengono il medesimo valore.', '`sub rsp, 32` sottrae 32 byte, cioè 0x20.', '0x7FE0 − 0x20.'],
        svolgimento: ['Dopo `mov rbp, rsp`: RSP = RBP = 0x7FE0.', '32 = 0x20.', 'RSP = 0x7FE0 − 0x20 = 0x7FC0.'] },
      { d: 'In una funzione che comincia con `push rbp` e `mov rbp, rsp`, che cosa contiene la cella `[rbp + 8]`?', guida: 'Si scelga la risposta.', o: [
        { t: 'L’indirizzo di ritorno', ok: true, fb: 'CALL salva l’indirizzo di ritorno. Il successivo PUSH porta la cima otto byte più in basso, dove MOV fissa RBP.' },
        { t: 'Il RBP del chiamante', fb: 'Il RBP del chiamante si trova nella cella indicata da RBP stesso, cioè in `[rbp]`.' },
        { t: 'La prima variabile locale', fb: 'Le variabili locali si trovano sotto RBP, a spiazzamenti negativi.' }] }
    ],
    sfida: ['cslez2_7_02_random_assembly_02', 'Spazio locale e prologo di funzione']
  }
});
SL.unita271 = { HA: (a) => '0x' + a.toString(16).toUpperCase() };
