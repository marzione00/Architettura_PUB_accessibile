'use strict';
SL.registra('2.6.2', {
  titolo: 'Frame della pila e trasferimenti di controllo',
  obiettivo: 'Obiettivo: ricostruire gli indirizzi in RIP e RSP dalla CALL al ritorno e verificare che la funzione conservi il valore di RBX.',
  concetti: [['puntatore', 'CALL e RET'], ['pila', 'Il frame'], ['register', 'Registri da conservare']],
  filigrana: ['pila', 'puntatore', 'register'],
  richiami: {
    carte: [
      { sim: 'puntatore', da: 'Dall’unità 2.6.1', t: 'CALL', d: 'L’istruzione deposita sulla pila l’indirizzo di ritorno, cioè l’indirizzo dell’istruzione che la segue, e salta alla funzione.' },
      { sim: 'pila', da: 'Dall’unità 2.6.1', t: 'PUSH', d: 'Un PUSH a 64 bit sottrae 8 a RSP e scrive otto byte alla nuova cima della pila.' },
      { sim: 'register', da: 'Dall’unità 2.1.1', t: 'RIP', d: 'Il registro che contiene l’indirizzo della prossima istruzione da eseguire.' }
    ],
    domanda: { d: 'Prima di proseguire: RSP vale 0x7FF0 e il programma esegue una CALL. Quanto vale RSP all’ingresso della funzione?', o: [
      { t: '0x7FE8', ok: true, fb: 'CALL deposita l’indirizzo di ritorno, un dato di otto byte: 0x7FF0 − 8 = 0x7FE8.' },
      { t: '0x7FF8', fb: 'La pila cresce verso gli indirizzi bassi. Il deposito di un dato fa diminuire RSP.' },
      { t: '0x7FF0', fb: 'CALL deposita sulla pila l’indirizzo di ritorno, e RSP scende di otto byte.' }
    ] }
  },
  idea: {
    titolo: 'Ogni chiamata ha la propria porzione di pila',
    termini: ['ret', 'pop', 'frame'],
    testo: [
      'Una CALL diretta di cinque byte all’indirizzo 0x400200 lascia sulla pila il valore 0x400205. L’istruzione [[ret|RET]] senza operandi, nel caso di ritorno vicino a 64 bit qui studiato, preleva dalla cima un indirizzo di otto byte, lo carica in RIP e aumenta RSP di 8. Il chiamante riprende da 0x400205.',
      'La lunghezza della CALL serve a calcolare l’indirizzo successivo. Lo spazio occupato sulla pila dipende invece dalla larghezza dell’indirizzo salvato. Per tornare al chiamante, la funzione deve riportare RSP sulla cella che contiene quell’indirizzo prima di eseguire RET.',
      'Nell’esempio il chiamante conserva 77 in RBX. La funzione vuole usare RBX per un calcolo, quindi salva prima il valore 77 con `push rbx`. Al termine `pop rbx` lo recupera. In questa forma [[pop|POP]] legge otto byte dalla cima, li scrive nel registro e aggiunge 8 a RSP.',
      'La porzione di pila associata a una chiamata prende il nome di [[frame]]. Nel modello comprende l’indirizzo di ritorno, gli eventuali registri salvati e lo spazio locale. La funzione può riservare sedici byte con `sub rsp, 16`. Questa sottrazione sposta la cima senza inizializzare la memoria.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Il frame di una funzione che salva RBX e riserva sedici byte', nota: 'La cella a 0x7FE8 contiene l’indirizzo di ritorno, quella a 0x7FE0 il valore salvato di RBX. L’ultima riga rappresenta due celle, da 0x7FD0 a 0x7FDF.', els:
        SL.x86.pila('p', [{ a: 0x7FE8, txt: 'indirizzo di ritorno', nota: 'depositato da CALL', st: 'att' }, { a: 0x7FE0, txt: 'RBX del chiamante', nota: 'push rbx' }, { a: 0x7FD0, txt: 'spazio locale, 16 byte', nota: 'sub rsp, 16' }], { x: 60, y: 6, w: 260, rsp: 0x7FD0, descriviPila: true }) },
      'Secondo la convenzione System V AMD64, una funzione che modifica RBX, RBP o uno dei registri da R12 a R15 deve ripristinarne il valore. La coppia PUSH e POP è uno dei modi per farlo. Il chiamante deve invece proteggere i dati che gli servono ancora se si trovano in RAX, RCX, RDX, RSI, RDI o nei registri da R8 a R11.',
      'Nella figura `add rsp, 16` libera lo spazio locale e riporta RSP a 0x7FE0. Dopo `pop rbx` la cima è a 0x7FE8. Solo ora RET trova il valore 0x400205 salvato dalla CALL. Una funzione che lavora solo con registri temporanei può evitare del tutto il salvataggio di RBX e la riserva locale.'
    ]
  },
  esperimento: {
    faremo: [
      'Il chiamante esegue una CALL diretta di cinque byte. La funzione salva RBX, calcola il risultato 5 e ripristina RBX prima di tornare. L’indirizzo della CALL determina il punto di ripresa.',
      'Con 16 o 32 byte di spazio locale la funzione scrive anche una copia del 5 in memoria. Togliendo lo spazio locale scompaiono la riserva, la scrittura e il rilascio, mentre resta invariato l’indirizzo di ritorno.'
    ],
    vedrai: [
      ['operation', 'I due listati', 'A sinistra: in alto la CALL del chiamante, in basso le istruzioni della funzione.'],
      ['pila', 'La pila', 'A destra: le celle della pila, con la cima indicata da RSP.'],
      ['register', 'RIP, RBX ed EAX', 'In basso: l’indirizzo successivo, il registro da preservare e il risultato.']
    ]
  },
  lab: {
    titolo: 'Da CALL a RET, una cella alla volta',
    scena: { w: 860, h: 442 },
    atti: ['Prima della chiamata', 'La chiamata', 'La costruzione del frame', 'Il corpo', 'La rimozione del frame', 'Il ritorno'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'Indirizzo della CALL', opzioni: [[0x400200, '0x400200'], [0x40021B, '0x40021B'], [0x4002F7, '0x4002F7']], valore: 0x400200 },
      { id: 'loc', tipo: 'scelta', eti: 'Spazio locale', opzioni: [[0, 'nessuno'], [16, '16 byte'], [32, '32 byte']], valore: 16 }
    ],
    nota: 'RSP vale 0x7FF0 prima della CALL. Le righe della pila mostrano i dati ancora in uso. Il rilascio di una cella non ne cancella i byte.',
    previsione: {
      domanda: (p) => 'Una CALL di 5 byte si trova all’indirizzo ' + SL.unita262.HA(p.a) + ' e chiama una funzione che comincia a 0x400400. La funzione salva RBX, ' + (p.loc ? 'riserva ' + p.loc + ' byte, ' : '') + 'esegue il proprio corpo e rimuove correttamente il frame. Quale indirizzo contiene RIP subito dopo RET?',
      opzioni: (p) => [p.a, p.a + 5, p.a + 8, 0x400400].sort((x, y) => x - y).map(SL.unita262.HA)
    },
    confronto: (pred, esito, p) => 'Previsione ' + pred + '. RET riprende da ' + SL.unita262.HA(p.a) + ' + 5 = ' + esito + '. I cinque byte misurano la CALL. L’indirizzo salvato occupa otto byte sulla pila.',
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita262, HA = U.HA, passi = [], A = p.a, RIT = A + 5, L = p.loc, RSP0 = 0x7FF0;
      // Lunghezze delle codifiche x86-64 usate nel listato, con immediati brevi per SUB e ADD.
      let ind = 0x400400;
      const FUN = [
        ['push rbx', 1], ...(L ? [['sub rsp, ' + L, 4]] : []),
        ['mov ebx, 5', 5], ...(L ? [['mov [rsp], rbx', 4]] : []), ['mov eax, ebx', 2],
        ...(L ? [['add rsp, ' + L, 4]] : []), ['pop rbx', 1], ['ret', 1]
      ].map(([ist, lung]) => { const riga = [HA(ind), ist]; ind += lung; return riga; });
      const iF = (t) => FUN.findIndex((r) => r[1].startsWith(t));
      const st = { rsp: RSP0, rip: HA(A), rbx: 77, eax: null, rit: null, sal: null, loc: false, locUso: false };
      const quadro = (o) => {
        const els = [el.nota('n1', 20, 0, 'Chiamante', 'mono'), el.nota('n2', 20, 128, 'Funzione', 'mono'), el.nota('n3', 300, 0, 'Pila', 'mono')];
        [[HA(A), 'call 0x400400'], [HA(RIT), 'mov ecx, eax']].forEach((r, k) => els.push(el.box('c' + k, 20, 24 + k * 48, 260, 42, null, r[0] + '  ' + r[1], o.ch === k ? 'att' : '', { cls: 'stretta' })));
        FUN.forEach((r, k) => els.push(el.box('f' + k, 20, 152 + k * 36, 260, 32, null, r[0] + '  ' + r[1], o.fu === k ? 'att' : o.fu > k ? 'on' : '', { cls: 'stretta' })));
        const righe = [{ a: RSP0, txt: 'del chiamante', st: '' }, { a: RSP0 - 8, txt: st.rit, nota: st.rit ? 'indirizzo di ritorno' : null, st: o.cella === 'rit' ? 'att' : null }, { a: RSP0 - 16, txt: st.sal, nota: st.sal != null ? 'RBX del chiamante' : null, st: o.cella === 'sal' ? 'att' : null }];
        for (let k = 0; k < L / 8; k++) righe.push({ a: RSP0 - 24 - 8 * k, txt: st.loc ? (st.locUso && k === L / 8 - 1 ? '5' : 'riservata') : null, nota: st.locUso && k === L / 8 - 1 ? 'copia locale' : null, st: o.cella === 'loc' && (!st.locUso || k === L / 8 - 1) ? 'att' : null });
        X.pila('s', righe, { x: 300, y: 24, w: 190, passo: 40, rsp: st.rsp, descriviPila: true }).forEach((e) => els.push(e));
        els.push(el.box('rip', 300, 318, 540, 52, 'RIP, prossima istruzione', st.rip, o.rip ? 'att' : 'on', { cls: 'stretta' }),
          el.box('rbx', 300, 380, 260, 52, 'RBX', String(st.rbx), o.rbx ? 'att' : '', { cls: 'stretta' }),
          el.box('eax', 580, 380, 260, 52, 'EAX, risultato', st.eax == null ? '·' : String(st.eax), o.eax ? 'att' : '', { cls: 'stretta' }));
        if (el.testo) els.find(e => e.id === 'n3').desc = false;
        return els;
      };
      const hud = () => [['RIP', st.rip, 'a'], ['RSP', HA(st.rsp)], ['RBX', String(st.rbx), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      const o0 = [A, RIT, 0x400400].sort((x, y) => x - y);
      P({ ch: 0, rip: true }, 0, 'Prima della chiamata', 'Il chiamante sta per eseguire la CALL che si trova a ' + HA(A) + '. RSP vale 0x7FF0, e RBX contiene 77, un valore che il chiamante deve ritrovare dopo la chiamata.',
        { chiedi: { d: 'La CALL comincia a ' + HA(A) + ' e occupa 5 byte. Quale indirizzo depositerà sulla pila?', o: o0.map(HA), g: o0.indexOf(RIT), no: 'L’indirizzo di ritorno è quello dell’istruzione che segue la CALL: ' + HA(A) + ' + 5 = ' + HA(RIT) + '.' } });
      st.rsp = RSP0 - 8; st.rit = HA(RIT); st.rip = '0x400400';
      P({ ch: 0, cella: 'rit', rip: true }, 1, 'L’indirizzo salvato', 'CALL scrive ' + HA(RIT) + ' a 0x7FE8, otto byte sotto la cima iniziale. Il processore carica in RIP l’indirizzo della funzione, 0x400400. Il valore salvato sulla pila servirà al ritorno.', { calc: HA(A) + ' + 5 = ' + HA(RIT) });
      st.rsp = RSP0 - 16; st.sal = 77; st.rip = FUN[1][0];
      P({ fu: 0, cella: 'sal' }, 2, 'Il registro salvato', 'La funzione impiegherà RBX, che la convenzione le impone di restituire invariato. Come prima operazione ne deposita il contenuto sulla pila: RSP scende a ' + HA(st.rsp) + ', e la cella riceve 77.', { calc: 'push rbx · RSP = ' + HA(st.rsp) });
      if (L) {
        st.rsp = RSP0 - 16 - L; st.loc = true; st.rip = FUN[2][0];
        P({ fu: 1, cella: 'loc' }, 2, 'Lo spazio locale', 'La funzione sottrae ' + L + ' da RSP. Le ' + (L / 8) + ' celle da otto byte sono riservate, ma contengono ancora i dati precedenti.', { calc: HA(RSP0 - 16) + ' − ' + L + ' = ' + HA(st.rsp) });
      }
      st.rbx = 5; st.rip = FUN[iF('mov ebx') + 1][0];
      P({ fu: iF('mov ebx'), rbx: true }, 3, 'Il nuovo valore di RBX', 'La scrittura di 5 in EBX azzera la metà alta di RBX. Il valore 77 del chiamante resta nella cella a 0x7FE0.', { calc: 'RBX = 5' });
      if (L) {
        st.locUso = true; st.rip = FUN[iF('mov eax')][0];
        P({ fu: iF('mov ['), cella: 'loc' }, 3, 'Una copia locale', 'La funzione copia gli otto byte di RBX nella cella a ' + HA(st.rsp) + '. RSP rimane invariato e le altre celle locali conservano il contenuto precedente.', { calc: '[rsp] = 5' });
      }
      st.eax = st.rbx; st.rip = FUN[iF('mov eax') + 1][0];
      const o4 = Array.from(new Set([RSP0 - 8, RSP0 - 16, st.rsp, RSP0])).sort((x, y) => x - y);
      P({ fu: iF('mov eax'), eax: true }, 3, 'Il risultato in EAX', 'La funzione copia EBX in EAX. Il risultato rimarrà disponibile al chiamante anche dopo il ripristino di RBX.',

        { calc: 'EAX = 5', chiedi: { d: 'Prima di RET, RSP deve tornare sulla cella che contiene l’indirizzo di ritorno. Qual è il suo indirizzo?', o: o4.map(HA), g: o4.indexOf(RSP0 - 8), no: 'L’indirizzo di ritorno si trova dove CALL lo ha depositato: a ' + HA(RSP0 - 8) + ', otto byte sotto la cima precedente alla chiamata.' } });
      if (L) {
        st.rsp = RSP0 - 16; st.loc = false; st.locUso = false; st.rip = FUN[iF('pop')][0];
        P({ fu: iF('add') }, 4, 'Il rilascio dello spazio locale', 'Con un incremento di ' + L + ' byte RSP torna a ' + HA(st.rsp) + '. La cella in cima contiene il valore salvato di RBX. La copia locale di 5 è ormai fuori dal frame.', { calc: HA(RSP0 - 16 - L) + ' + ' + L + ' = ' + HA(st.rsp) });
      }
      st.rsp = RSP0 - 8; st.rbx = 77; st.sal = null; st.rip = FUN[iF('ret')][0];
      P({ fu: iF('pop'), rbx: true, cella: 'rit' }, 4, 'Il registro ripristinato', 'POP legge il dato in cima, 77, lo riscrive in RBX e aggiunge 8 a RSP. Il chiamante ritroverà il registro invariato. La cima della pila è di nuovo l’indirizzo di ritorno, a ' + HA(st.rsp) + '.', { calc: 'pop rbx · RSP = ' + HA(st.rsp) });
      st.rsp = RSP0; st.rit = null; st.rip = HA(RIT);
      P({ fu: iF('ret'), ch: 1, rip: true }, 5, 'Il ritorno al chiamante', 'RET carica in RIP l’indirizzo ' + HA(RIT) + ' e riporta RSP a 0x7FF0. Il chiamante ritrova 77 in RBX e può copiare in ECX il risultato 5 presente in EAX.', { calc: 'RIP = ' + HA(RIT) + ' · RSP = 0x7FF0', esito: ['RIP = ' + HA(RIT), 'si'] });
      return { passi, esito: HA(RIT) };
    }
  },
  bilancio: {
    regola: [
      'CALL deposita l’indirizzo di ritorno e salta. RET lo preleva dalla cima e lo scrive in RIP. Fra le due, la funzione deve riportare RSP al valore lasciato da CALL.',
      'Il frame di una chiamata comprende l’indirizzo di ritorno, i registri salvati e lo spazio locale. È rimosso nell’ordine inverso a quello di costruzione.'
    ],
    errori: [
      ['Assumere come indirizzo di ritorno quello della CALL.', 'Il programma deve riprendere dall’istruzione successiva. Per una CALL di 5 byte l’indirizzo di ritorno si trova 5 byte più avanti.'],
      ['Eseguire RET con RSP nella zona locale.', 'La cima non contiene più l’indirizzo previsto. Il tentativo di ritorno può provocare un’eccezione o portare il controllo altrove.'],
      ['Ripristinare i registri nell’ordine in cui sono stati salvati.', 'Dopo `push rbx` e `push r12`, in cima si trova il valore di R12. Vanno eseguiti prima `pop r12` e poi `pop rbx`.']
    ],
    saFare: ['Calcolare l’indirizzo di ritorno di una CALL.', 'Seguire RSP attraverso PUSH, SUB, ADD, POP e RET.', 'Indicare il contenuto di ogni cella del frame di una funzione.'],
    esercizi: [
      { d: 'Una CALL di 5 byte comincia all’indirizzo 0x40103B. Quale indirizzo deve trovare RET in cima alla pila? Si risponda in esadecimale.', segnaposto: 'Indirizzo esadecimale', giuste: ['0x401040', '401040', '401040h'],
        ok: 'L’indirizzo di ritorno è quello dell’istruzione che segue la CALL: 0x40103B + 5 = 0x401040.',
        diagnosi: [
          { se: ['0x40103b', '40103b'], msg: 'Il valore indicato è l’indirizzo della CALL. Con un ritorno a tale indirizzo il programma la eseguirebbe di nuovo.' },
          { se: ['0x401036', '401036'], msg: 'L’istruzione successiva si trova più avanti: i 5 byte della CALL vanno sommati.' },
          { se: ['0x401310', '0x40103g', '0x4010310'], msg: 'La somma va eseguita in esadecimale: B vale 11, e 11 + 5 dà 16, cioè 10 con il riporto di una sedicina.' }
        ],
        altro: 'L’indirizzo da salvare si ottiene sommando la lunghezza della CALL al suo indirizzo iniziale.',
        indizi: ['L’indirizzo di ritorno è l’indirizzo della CALL più la sua lunghezza.', '0x3B + 5: la cifra B vale 11.', '11 + 5 = 16: si scrive 0 e si riporta 1 sulla cifra 3.'],
        svolgimento: ['Indirizzo della CALL: 0x40103B. Lunghezza: 5 byte.', '0x3B + 5 = 0x40.', 'Indirizzo di ritorno: 0x401040.'] },
      { d: 'Una funzione comincia con `push rbx` e `sub rsp, 24`. Il corpo non sposta RSP. Quale sequenza ripristina sia RBX sia la pila prima del ritorno?', guida: 'Si scelga la risposta.', o: [
        { t: 'add rsp, 24 · pop rbx · ret', ok: true, fb: 'Il frame è rimosso in ordine inverso: prima lo spazio locale, poi il registro salvato, infine il ritorno.' },
        { t: 'pop rbx · add rsp, 24 · ret', fb: 'POP carica in RBX otto byte dello spazio locale. Dopo ADD la cima è tornata sull’indirizzo di ritorno, ma la funzione ha saltato la copia salvata di RBX.' },
        { t: 'add rsp, 24 · ret', fb: 'Senza POP la cima contiene ancora il valore salvato di RBX. RET lo impiegherebbe come indirizzo di ritorno.' }] }
    ]
  }
});
SL.unita262 = { HA: (a) => '0x' + a.toString(16).toUpperCase() };
