'use strict';
SL.registra('3.3.4', {
  titolo: 'Categorie di istruzioni, stato e controllo',
  obiettivo: 'Obiettivo: distinguere un arresto richiesto dal programma da un errore di codifica o di indirizzo e individuare le scritture consentite.',
  concetti: [['scudo', 'Quattro esiti possibili'], ['memory', 'I due estremi di una parola'], ['conflitto', 'Quali scritture si bloccano']],
  filigrana: ['scudo', 'memory', 'conflitto'],
  richiami: {
    carte: [
      { sim: 'cpu', da: 'Dall’unità 3.3.1', t: 'Il codice di stato', d: 'Il codice di stato fa parte dello stato della CPU. Segnala l’esito dell’istruzione corrente.' },
      { sim: 'memory', da: 'Dall’unità 3.3.3', t: 'Otto celle per parola', d: 'Una lettura o una scrittura di 64 bit impiega le celle da valE a valE + 7.' },
      { sim: 'register', da: 'Dall’unità 3.2.3', t: 'L’abilitazione di scrittura', d: 'Un registro o una cella cambiano al fronte soltanto se la loro abilitazione di scrittura vale 1.' }
    ],
    domanda: { d: 'Prima di proseguire: una memoria ha 64 celle, numerate da 0 a 63. Una parola di otto byte ha inizio alla cella 56. Qual è la sua ultima cella?', o: [
      { t: '63', ok: true, fb: 'Otto celle a partire da 56. L’ultima è 56 + 7 = 63.' },
      { t: '64', fb: 'La prima cella è la 56 stessa, quindi l’ottava è 56 + 7.' },
      { t: '56', fb: 'La cella 56 è la prima delle otto. La parola prosegue nelle sette successive.' }
    ] }
  },
  idea: {
    titolo: 'Le istruzioni che non possono essere completate',
    termini: ['saok', 'shlt', 'sadr', 'sins'],
    testo: [
      'Il programma può fermarsi perché ha raggiunto `halt`, perché la CPU ha letto una codifica che non riconosce o perché ha richiesto una cella di memoria inesistente. Il codice di stato permette di distinguere questi casi.',
      'Dopo un’istruzione eseguita regolarmente, [[saok|SAOK]] consente di proseguire. Con `halt` la CPU registra [[shlt|SHLT]] e si arresta. Un indirizzo fuori memoria produce [[sadr|SADR]]. L’errore può verificarsi già durante il prelievo, per esempio se di un’istruzione di dieci byte ne sono disponibili soltanto nove, oppure durante l’accesso ai dati.',
      'Una codifica invalida dà [[sins|SINS]]. Nel repertorio del corso il primo byte F0 ha una categoria sconosciuta. Il byte 64 appartiene invece alla categoria 6, ma la funzione 4 è assente. Anche i campi dei registri devono rispettare il formato. Dopo 30 il campo rA deve valere F, quindi `30 03` seguito da otto byte di costante è errato.',
      'Per una parola di otto byte in una memoria di 64 celle occorrono entrambe le condizioni 0 ≤ valE e valE + 7 ≤ 63. L’indirizzo iniziale può quindi variare da 0 a 56. Il modello ammette anche indirizzi che non sono multipli di otto.',
      { fig: 'celle', titolo: 'La fine di una memoria di 64 celle', nota: 'Un accesso da 56 impiega le celle in evidenza. Un accesso da 57 richiederebbe anche la cella 64, che è inesistente.', celle: [
        { so: '55', v: '·' }, { so: '56', v: '·', st: 'on' }, { so: '57', v: '·', st: 'on' }, { so: '58', v: '·', st: 'on' }, { so: '59', v: '·', st: 'on' }, { so: '60', v: '·', st: 'on' }, { so: '61', v: '·', st: 'on' }, { so: '62', v: '·', st: 'on' }, { so: '63', v: '·', st: 'on' }, { so: '64', v: '×', st: 'amb' }] },
      'Se manca una sola cella, una scrittura deve lasciare intatti anche i byte della parola che ricadono in memoria. Con SADR o SINS le abilitazioni di scrittura dei registri generali, di ZF e della memoria dati valgono zero. Il codice di stato registra l’errore e, nel modello della dispensa, il PC riceve l’indirizzo della procedura che gestisce l’eccezione.'
    ]
  },
  esperimento: {
    faremo: [
      'Nel laboratorio il prelievo dispone di tutti i byte richiesti. Le due forme di `mov` usano RBX come indirizzo in una memoria dati di 64 celle.',
      'Il confronto fra RBX = 56 e RBX = 57 mostra perché una scrittura può fallire anche se la prima cella esiste. Con le sequenze F0, 64 03 e 30 03 si può poi individuare quale campo rende invalida la codifica.'
    ],
    vedrai: [
      ['hex', 'Il primo byte', 'Il riquadro a sinistra riporta il primo byte. Accanto compare la categoria.'],
      ['memory', 'Le celle richieste', 'La fila centrale mostra le celle richieste. Una croce indica una cella inesistente.'],
      ['scudo', 'Scritture e stato', 'In basso compaiono l’abilitazione di scrittura e il codice di stato.']
    ]
  },
  lab: {
    titolo: 'Quattro esiti',
    scena: { w: 860, h: 300 },
    atti: ['Il prelievo', 'La codifica', 'I limiti della memoria', 'Le scritture', 'Il codice di stato'],
    controlli: [
      { id: 'op', tipo: 'scelta', eti: 'Istruzione', opzioni: [['mr', 'mov rax, 0(rbx)'], ['rm', 'mov 0(rbx), rax'], ['halt', 'halt'], ['ris', 'F0'], ['fun', '64 03'], ['reg', '30 03 e otto zeri']], valore: 'mr' },
      { id: 'a', tipo: 'scelta', eti: 'RBX', opzioni: [[0, '0'], [1, '1'], [40, '40'], [56, '56'], [57, '57'], [63, '63'], [64, '64']], valore: 57 }
    ],
    nota: 'I passi sono sempre cinque. La memoria dei dati ha 64 celle, da 0 a 63.',
    previsione: {
      domanda: (p) => 'La memoria dei dati ha 64 celle, numerate da 0 a 63, e RBX vale ' + p.a + '. ' + SL.unita334.DESCR[p.op] + ' Quale codice di stato ne risulta?',
      opzioni: () => ['SAOK', 'SHLT', 'SADR', 'SINS']
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + '. Il codice di stato è ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : esito === 'SINS' ? SL.unita334.ERRORE[p.op] : esito === 'SHLT' ? '`halt` è un’istruzione valida, che richiede l’arresto.' : esito === 'SADR' ? 'L’accesso impiegherebbe le celle da ' + p.a + ' a ' + (p.a + 7) + ', e la memoria termina alla cella 63.' : 'Le celle da ' + p.a + ' a ' + (p.a + 7) + ' esistono tutte, e l’istruzione è completata.'),
    costruisci(p) {
      const el = SL.el, passi = [], op = p.op, a = p.a, Y = SL.isa, U = SL.unita334;
      const byte = U.byte(op), B0 = Y.esa2(byte[0]), mem = op === 'mr' || op === 'rm';
      // Nelle schede con il motore precedente sono disponibili i sei casi predefiniti.
      const stato = Y.decodifica ? Y.decodifica(byte).stato : U.ERRORE[op] ? 'SINS' : op === 'halt' ? 'SHLT' : 'SAOK';
      const fuori = mem && (a < 0 || a + 7 > 63), stat = fuori ? 'SADR' : stato, s0 = Math.max(0, a - 2);
      const categoria = { ris: 'nessuna', fun: 'operazione ALU', reg: 'mov rB, V' }[op] || Y.FORMA[op];
      const st = { cls: false, ind: false, scr: false, fine: false };
      const quadro = (o) => {
        const els = [el.box('b0', 20, 8, 150, 68, 'primo byte', B0, o.byte ? 'att' : 'on', { cls: 'stretta' }),
          el.box('b1', 180, 8, 250, 68, 'categoria', !st.cls ? '·' : categoria, !st.cls ? '' : op === 'ris' ? 'err' : o.cls ? 'att' : 'on', { cls: 'stretta' }),
          el.box('b2', 440, 8, 200, 68, 'RBX', String(a), mem && o.ind ? 'att' : mem ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 650, 8, 196, 68, 'celle richieste', !st.ind ? '·' : mem ? 'da ' + a + ' a ' + (a + 7) : 'nessuna', !st.ind ? '' : fuori ? 'err' : mem ? 'on' : 'off', { cls: 'stretta' }),
          el.nota('tm', 20, 94, 'MEMORIA DEI DATI', 'mono')];
        for (let k = 0; k < 12; k++) {
          const c = s0 + k, esiste = c <= 63, usata = mem && st.ind && c >= a && c <= a + 7;
          els.push(el.cella('m' + k, 20 + k * 68, 142, 62, 42, esiste ? '·' : '×', usata ? (esiste ? (o.ind ? 'att' : 'on') : 'err') : esiste ? '' : 'off', { piccola: true, cls: 'minuta', so: String(c) }));
        }
        if (s0 + 11 >= 64) els.push(el.nota('nf', 640, 94, 'ultima cella: 63', 'mono minuta'));
        els.push(el.box('b4', 20, 222, 400, 68, op === 'rm' ? 'scrittura in memoria' : 'scrittura in RAX', !st.scr ? '·' : !mem ? 'nessuna richiesta' : stat === 'SAOK' ? 'abilitata' : 'bloccata', !st.scr ? '' : !mem ? 'off' : stat === 'SAOK' ? (o.scr ? 'att' : 'on') : 'err', { cls: 'stretta' }),
          el.box('b5', 440, 222, 406, 68, 'codice di stato', st.fine ? stat : '·', !st.fine ? '' : stat === 'SAOK' ? 'att' : stat === 'SHLT' ? 'on' : 'err', { cls: 'stretta' }));
        if (el.testo) {
          els.filter(e => /^m\d+$/.test(e.id)).forEach(e => { e.desc = false; });
          els.push(el.testo('codifica', 'Byte prelevati in esadecimale, ' + byte.map(Y.esa2).join(' ') + '.'));
          if (mem && st.ind) els.push(el.testo('limiti', 'Celle esistenti da 0 a 63. ' + (fuori ? a === 57 ? 'Manca la cella 64.' : 'Celle mancanti da 64 a ' + (a + 7) + '.' : 'Tutte le celle richieste sono presenti.')));
        }
        return els;
      };
      const hud = () => [['Primo byte', B0, 'a'], ['Celle', !st.ind ? '·' : mem ? 'da ' + a + ' a ' + (a + 7) : 'nessuna'], ['Stat', st.fine ? stat : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ byte: true }, 0, 'Il primo byte', 'La CPU preleva il primo byte dell’istruzione, che vale ' + B0 + '. La cifra alta, ' + B0[0] + ', è icode.',
        { chiedi: { d: 'Le categorie previste hanno icode da 0 a 7. Il primo byte ' + B0 + ' indica una categoria prevista?', o: ['Sì', 'No'], g: op === 'ris' ? 1 : 0, no: 'L’icode è la cifra alta, ' + B0[0] + (op === 'ris' ? ', e nessuna categoria ha questo numero.' : ', che corrisponde a una categoria prevista.') } });
      st.cls = true;
      P({ cls: true }, 1, stato === 'SINS' ? 'Codifica invalida' : 'Codifica valida', stato === 'SINS' ? U.ERRORE[op] : op === 'halt' ? 'Il byte 00 identifica `halt`. Il programma richiede l’arresto della CPU.' : 'La forma `' + categoria + '` ' + (op === 'mr' ? 'legge dalla' : 'scrive nella') + ' memoria dei dati. Il byte 03 identifica RAX e RBX. Lo spostamento è nullo, perciò valE = RBX + 0 = ' + a + '.',
        { calc: 'icode ' + B0[0] + ' · ' + categoria, chiedi: mem ? { d: 'L’accesso ha inizio alla cella ' + a + ' e occupa otto celle. Qual è l’ultima?', o: [a, a + 7, a + 8].map(String), g: 1, no: 'La prima cella è la ' + a + ' stessa, quindi l’ottava è ' + a + ' + 7 = ' + (a + 7) + '.' } : null });
      if (!passi[passi.length - 1].chiedi) delete passi[passi.length - 1].chiedi;
      st.ind = true;
      P({ ind: true }, 2, !mem ? 'Nessun accesso ai dati' : fuori ? 'L’accesso eccede la memoria' : 'L’accesso rientra nella memoria', !mem ? (op === 'halt' ? '`halt` richiede solo il prelievo del proprio byte. RBX può avere qualunque valore.' : 'La CPU ha già rilevato l’errore di codifica. Nessun accesso ai dati dipende da RBX.') : 'La parola occuperebbe le celle da ' + a + ' a ' + (a + 7) + '. ' + (fuori ? (a > 63 ? 'Tutte e otto cadono oltre il limite di 63.' : a === 57 ? 'Manca l’ultima cella, la 64.' : 'Solo la cella 63 è disponibile.') : 'Entrambi gli estremi rientrano fra 0 e 63.' + (a === 56 ? ' Un inizio più alto supererebbe il limite.' : '')),
        { calc: mem ? a + ' + 7 = ' + (a + 7) + (fuori ? ' > 63' : ' ≤ 63') : 'nessun indirizzo da controllare' });
      st.scr = true;
      P({ scr: true }, 3, !mem ? 'Nessuna scrittura' : stat === 'SAOK' ? 'La scrittura è abilitata' : 'La scrittura è bloccata', !mem ? 'I registri generali, ZF e le celle della memoria dati conservano i valori precedenti.' : stat === 'SAOK' ? (op === 'mr' ? 'La memoria fornisce la parola valM, e l’abilitazione di scrittura del banco dei registri vale 1. Al fronte RAX riceverà valM.' : 'L’abilitazione di scrittura della memoria vale 1. Al fronte le otto celle riceveranno il contenuto di RAX.') : (op === 'mr' ? 'La memoria non può fornire una parola intera. L’abilitazione di scrittura del banco vale 0, e RAX conserva il valore precedente.' : 'L’abilitazione di scrittura della memoria vale 0. Nessuna cella è modificata, comprese quelle esistenti.'),
        { calc: !mem ? 'nessuna scrittura' : 'abilitazione = ' + (stat === 'SAOK' ? 1 : 0) });
      st.fine = true;
      P({}, 4, 'Stat = ' + stat, stat === 'SAOK' ? 'L’istruzione è completa. La CPU prosegue all’indirizzo valP.' : stat === 'SHLT' ? 'La CPU si arresta su richiesta del programma.' : (stat === 'SADR' ? 'Il codice SADR segnala un indirizzo fuori memoria.' : 'Il codice SINS segnala una codifica invalida.') + ' Il PC riceve l’indirizzo della procedura che gestisce l’eccezione.',
        { calc: 'Stat = ' + stat, esito: ['Stat = ' + stat, stat === 'SAOK' ? 'si' : stat === 'SHLT' ? '' : 'no'] });
      return { passi, esito: stat };
    }
  },
  bilancio: {
    regola: [
      'SAOK permette di proseguire, SHLT segnala l’arresto richiesto da `halt`. Un indirizzo fuori memoria dà SADR. Una categoria, una funzione o un campo di registro incompatibile con il formato dà SINS.',
      'Per accedere a una parola devono esistere tutte le celle da valE a valE + 7. Un errore blocca le scritture nei registri generali, in ZF e nella memoria dati.'
    ],
    errori: [
      ['Controllare soltanto la prima cella.', 'In una memoria di 64 celle un accesso da 57 parte da una cella esistente e terminerebbe alla 64, che manca.'],
      ['Trattare SHLT come un errore.', '`halt` è un’istruzione valida. Il programma ha richiesto l’arresto, e lo stato lo registra.'],
      ['Consentire le scritture dell’istruzione errata.', 'Con SADR o SINS i dati restano intatti. Il codice di stato e il PC servono a segnalare e gestire l’errore.']
    ],
    saFare: ['Associare a ogni situazione il suo codice di stato.', 'Verificare che un accesso di otto byte rientri per intero nella memoria.', 'Spiegare perché un errore blocca le scritture dell’istruzione.'],
    esercizi: [
      { d: 'Una memoria ha 256 celle, numerate da 0 a 255. Qual è l’indirizzo più alto dal quale può avere inizio un accesso di otto byte?', segnaposto: 'Un numero', giuste: ['248', 'duecentoquarantotto'],
        ok: 'L’ultima cella impiegata è valE + 7, e deve valere al massimo 255. Il massimo è quindi 248.',
        diagnosi: [
          { se: ['255'], msg: 'Da 255 la prima cella esiste, mentre le sette successive mancano.' },
          { se: ['247'], msg: 'Da 247 l’accesso termina alla cella 254. L’inizio può essere spostato di una cella in avanti.' },
          { se: ['249'], msg: 'Da 249 l’accesso terminerebbe alla cella 256, che è inesistente.' }
        ],
        altro: 'L’accesso che inizia all’indirizzo massimo deve terminare esattamente alla cella 255.',
        indizi: ['L’accesso impiega le celle da valE a valE + 7.', 'Deve valere valE + 7 ≤ 255.', '255 − 7.'],
        svolgimento: ['Ultima cella impiegata: valE + 7.', 'Condizione: valE + 7 ≤ 255.', 'valE massimo: 255 − 7 = 248.'] },
      { d: 'Il primo byte di un’istruzione vale 00. Quale codice di stato ne risulta?', guida: 'Si scelga la risposta.', o: [
        { t: 'SHLT', ok: true, fb: 'Il byte 00 ha icode 0, la categoria di `halt`.' },
        { t: 'SINS', fb: 'L’icode 0 corrisponde a una categoria prevista, quella di `halt`.' },
        { t: 'SAOK', fb: 'SAOK accompagna le istruzioni dopo le quali l’esecuzione prosegue. `halt` richiede l’arresto.' },
        { t: 'SADR', fb: 'Il prelievo del byte 00 è riuscito. `halt` occupa un solo byte e non accede ai dati.' }] }
    ],
    sfida: ['cslez3_3_01_random_assembly', 'Decodificare icode e ifun']
  }
});
SL.unita334 = {
  DESCR: {
    mr: 'Si esegue `mov rax, 0(rbx)`.', rm: 'Si esegue `mov 0(rbx), rax`.', halt: 'Si esegue `halt`.',
    ris: 'Il primo byte vale F0.', fun: 'I byte sono 64 03.', reg: 'Ai byte 30 03 seguono otto byte nulli.'
  },
  ERRORE: {
    ris: 'La categoria F è assente dal repertorio.',
    fun: 'La categoria 6 ammette solo le funzioni da 0 a 3. La cifra bassa di 64 vale 4.',
    reg: 'Dopo 30 la cifra alta del byte dei registri deve essere F. Qui vale 0, anche se la costante è completa.'
  },
  byte(op) {
    if (op === 'ris') return [0xF0];
    if (op === 'fun') return [0x64, 0x03];
    if (op === 'reg') return [0x30, 0x03, ...SL.isa.le8(0)];
    return SL.isa.byteIst({ n: op, a: 'rax', b: 'rbx', c: 0 });
  }
};
