'use strict';
SL.registra('2.5.1', {
  titolo: 'Dalla richiesta dell’utente all’ingresso nel kernel',
  obiettivo: 'Obiettivo: ricostruire una chiamata di sistema Linux x86-64 dai registri della richiesta fino al risultato in RAX.',
  concetti: [['privilegi', 'Due modi del processore'], ['gate', 'La chiamata di sistema'], ['register', 'RAX, prima e dopo']],
  filigrana: ['privilegi', 'gate', 'register'],
  richiami: {
    carte: [
      { sim: 'gate', da: 'Dall’unità 1.1.1', t: 'Sistema operativo', d: 'Il sistema operativo gestisce le risorse della macchina e regola l’accesso dei programmi ai file e ai dispositivi.' },
      { sim: 'process', da: 'Dall’unità 1.1.5', t: 'Processo e PID', d: 'Un processo è un programma in esecuzione. Il sistema operativo lo identifica con un numero, il PID.' },
      { sim: 'input', da: 'Dall’unità 2.2.2', t: 'Convenzione di chiamata', d: 'Nella convenzione System V per x86-64, una funzione come write riceve i suoi tre argomenti in RDI, RSI e RDX e restituisce il risultato in RAX.' }
    ],
    domanda: { d: 'Prima di proseguire: un programma deve scrivere una riga sul terminale. A chi spetta la gestione del terminale?', o: [
      { t: 'Il sistema operativo', ok: true, fb: 'Il terminale è una risorsa condivisa fra tutti i programmi. La gestisce il sistema operativo, al quale i programmi ne fanno richiesta.' },
      { t: 'Il programma stesso', fb: 'Il programma sceglie i byte da scrivere. Per inviarli al terminale si avvale del servizio di scrittura del sistema operativo.' },
      { t: 'Il compilatore', fb: 'Il compilatore traduce il programma prima dell’avvio. Durante l’esecuzione il suo compito è già concluso.' }
    ] }
  },
  idea: {
    titolo: 'Un passaggio controllato',
    termini: ['kernel', 'modo utente', 'chiamata di sistema', 'syscall'],
    testo: [
      'Un programma ha preparato un messaggio in memoria e vuole scriverlo sul terminale. Conosce l’indirizzo del messaggio e la sua lunghezza. Per inviare i byte al terminale deve anche indicare una destinazione sulla quale abbia il permesso di scrivere.',
      'In Linux su x86-64 il codice ordinario gira in [[modo utente]] (livello 3). Il processore limita le istruzioni che può eseguire e gli consente di accedere alla memoria secondo i permessi assegnati. Due processi possono anche condividere una zona di memoria. Il [[kernel]], la parte del sistema operativo che gestisce questi permessi, opera in modo privilegiato (livello 0).',
      'Con una [[chiamata di sistema]] il programma chiede al kernel di eseguire un’operazione per suo conto. Per la scrittura il kernel controlla, fra l’altro, se la destinazione è aperta in scrittura e se può leggere dal programma i byte da trasferire.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Il percorso di una chiamata di sistema', nota: 'La richiesta passa dal programma al kernel. In questo esempio lo stesso processo riprende in modo utente dall’istruzione successiva con il risultato in RAX.', els: [
        SL.el.zona('zu', 0, 0, 340, 144, 'modo utente', 'on'), SL.el.zona('zk', 380, 0, 340, 144, 'modo privilegiato', 'att'),
        SL.el.box('a', 20, 40, 300, 44, null, 'il programma prepara i registri', 'on', { cls: 'stretta' }), SL.el.box('b', 400, 40, 300, 44, null, 'il kernel esegue il servizio', 'att', { cls: 'stretta' }),
        SL.el.box('c', 20, 92, 300, 44, null, 'il programma riprende', 'on', { cls: 'stretta' }), SL.el.box('d', 400, 92, 300, 44, null, 'il risultato è scritto in RAX', 'att', { cls: 'stretta' }),
        SL.el.linea('l1', 320, 62, 400, 62, 'att'), SL.el.linea('l2', 400, 114, 320, 114, 'on')] },
      'Nella convenzione nativa di Linux x86-64 il numero in RAX seleziona il servizio. Il numero 1 indica `write`, che riceve la destinazione in RDI, l’indirizzo in RSI e la lunghezza in RDX. Sono gli stessi registri dei primi tre argomenti interi di una funzione. Il numero 39 indica `getpid`, che restituisce il PID del processo e non richiede argomenti.',
      'L’istruzione [[syscall|SYSCALL]] trasferisce il controllo all’indirizzo di ingresso predisposto dal kernel. Il processore salva in RCX l’indirizzo dell’istruzione successiva e in R11 una copia dei flag con il bit RF azzerato. Il passaggio di privilegio, da solo, non comporta un cambio di processo. Al ritorno, il programma legge il risultato in RAX e deve considerare modificati RCX e R11.'
    ]
  },
  esperimento: {
    faremo: [
      'Il processo 417 può scrivere sul terminale una parte del messaggio «SistemiLab!!» oppure chiedere il proprio PID. Nel caso di `write` il terminale accetta tutti i byte richiesti.',
      'Il confronto tra `write` e `getpid` mostra quali registri servono per ciascuna richiesta e come cambia il significato di RAX al ritorno.'
    ],
    vedrai: [
      ['process', 'Il programma', 'A sinistra, nel modo utente: le istruzioni e i quattro registri che portano la richiesta.'],
      ['privilegi', 'Il kernel', 'A destra, nel modo privilegiato: ciò che il processore salva e ciò che il kernel esegue.'],
      ['register', 'Il significato di RAX', 'In basso: il significato, in ogni momento, del numero contenuto in RAX.']
    ]
  },
  lab: {
    titolo: 'Una richiesta al kernel, andata e ritorno',
    scena: { w: 860, h: 368 },
    atti: ['La richiesta', 'Il passaggio', 'L’esecuzione del kernel', 'La risposta', 'Il ritorno'],
    controlli: [
      { id: 'req', tipo: 'scelta', eti: 'Servizio', opzioni: [['write', 'write'], ['getpid', 'getpid']], valore: 'write' },
      { id: 'n', tipo: 'scelta', eti: 'Byte da scrivere', opzioni: [[4, '4'], [8, '8'], [12, '12']], valore: 8 }
    ],
    nota: 'Il numero di passi dipende dal servizio. Il numero di byte riguarda soltanto write.',
    previsione: {
      domanda: (p) => (p.req === 'write' ? 'Il programma scrive 1 in RAX, 1 in RDI, 0x5000 in RSI e ' + p.n + ' in RDX, poi esegue `syscall`. Il kernel scrive tutti i byte richiesti. Che cosa conterrà RAX quando il programma riprende?' : 'Il programma scrive 39 in RAX ed esegue `syscall`. Il PID del processo è 417. Che cosa conterrà RAX quando il programma riprende?'),
      opzioni: (p) => (p.req === 'write' ? [[1, '1, il numero del servizio'], [p.n, p.n + ', i byte scritti'], [20480, '0x5000, l’indirizzo del messaggio']] : [[0, '0'], [39, '39, il numero del servizio'], [417, '417, il PID']])
    },
    confronto: (pred, esito, p) => 'Previsione ' + pred + '. Al ritorno RAX vale ' + esito + (p.req === 'write' ? ' perché write ha completato la scrittura di ' + p.n + ' byte richiesta dal programma.' : ' perché getpid restituisce il PID del processo che ha eseguito la chiamata.'),
    costruisci(p) {
      const el = SL.el, X = SL.x86, passi = [], W = p.req === 'write', n = p.n, MSG = 'SistemiLab!!'.slice(0, n);
      const LIS = W ? [['0x401000', 'mov eax, 1'], ['0x401005', 'mov edi, 1'], ['0x40100A', 'mov rsi, 0x5000'], ['0x401011', 'mov edx, ' + n], ['0x401016', 'syscall']] : [['0x401000', 'mov eax, 39'], ['0x401005', 'syscall']];
      const RIP = W ? '0x401018' : '0x401007', esito = W ? n : 417;
      const st = { rax: null, rdi: null, rsi: null, rdx: null, rcx: null, r11: null, senso: '·', breve: '·' };
      const quadro = (o) => {
        const K = o.kernel, els = [el.zona('zu', 20, 0, 400, 300, 'modo utente · il programma', K ? '' : 'on'), el.zona('zk', 440, 0, 400, 300, 'modo privilegiato · il kernel', K ? 'att' : '')];
        X.listato('li', LIS, o.riga, { x: 36, y: 34, w: 216, passo: W ? 52 : 60 }).forEach((e) => els.push(e));
        [['RAX', st.rax], ['RDI', st.rdi], ['RSI', st.rsi], ['RDX', st.rdx]].forEach((r, k) => els.push(el.box('r' + k, 268, 34 + k * 64, 136, 56, r[0], r[1] == null ? '·' : String(r[1]), (o.reg || []).includes(r[0]) ? 'att' : r[1] != null ? 'on' : '', { cls: 'stretta' })));
        els.push(el.box('k1', 456, 34, 180, 56, 'RCX all’ingresso', st.rcx || '·', o.salva ? 'att' : st.rcx ? 'on' : '', { cls: 'stretta' }),
          el.box('k2', 648, 34, 176, 56, 'R11 all’ingresso', st.r11 || '·', o.salva ? 'att' : st.r11 ? 'on' : '', { cls: 'stretta' }),
          el.box('k3', 456, 104, 368, 56, 'servizio richiesto', o.fase >= 2 ? (W ? 'numero 1: write' : 'numero 39: getpid') : '·', o.fase === 2 ? 'att' : o.fase > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('k4', 456, 174, 368, 56, 'operazione del kernel', o.fase >= 2 ? (W ? '«' + MSG + '» al descrittore 1' : 'legge il PID del processo: 417') : '·', o.fase === 2 ? 'att' : o.fase > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('k5', 456, 244, 368, 46, null, o.fase >= 3 ? 'risultato in RAX: ' + esito : '·', o.fase === 3 ? 'att' : o.fase > 3 ? 'on' : '', { cls: 'stretta' }),
          el.box('s1', 20, 312, 400, 50, 'in questo momento RAX contiene', st.senso, o.senso ? 'att' : '', { cls: 'stretta' }),
          el.box('s2', 440, 312, 400, 50, 'prossima istruzione del programma', o.fase >= 1 ? RIP : '·', o.fase === 4 ? 'att' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (o) => [['Modo del processore', o.kernel ? 'privilegiato' : 'utente', 'a'], ['RAX', st.rax == null ? '·' : String(st.rax)], ['RAX è', st.breve, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o), els: quadro(o) }, extra));

      P({ fase: 0 }, 0, 'Il servizio richiesto', W ? 'All’indirizzo 0x5000 inizia il messaggio «SistemiLab!!». Il programma vuole inviarne i primi ' + n + ' byte all’uscita standard, qui collegata al terminale.' : 'Il programma vuole conoscere il proprio PID. Linux rende disponibile questo dato tramite il servizio getpid.',
        { chiedi: { d: 'Il servizio ' + (W ? 'write ha il numero 1' : 'getpid ha il numero 39') + '. In quale registro va scritto il numero del servizio?', o: ['RAX', 'RDI', 'RDX'], g: 0, no: 'Il numero del servizio è trasmesso in RAX. RDI e RDX contengono gli argomenti.' } });
      st.rax = W ? 1 : 39; st.senso = 'il numero del servizio'; st.breve = 'il servizio';
      P({ fase: 0, riga: 0, reg: ['RAX'], senso: true }, 0, 'Il numero del servizio', 'La scrittura in EAX azzera la metà alta di RAX. ' + (W ? 'Il valore 1 seleziona write. Per completare la richiesta occorrono ancora tre argomenti.' : 'Il valore 39 seleziona getpid, che non richiede argomenti.'), { calc: 'RAX = ' + st.rax });
      if (W) {
        st.rdi = 1; st.rsi = '0x5000'; st.rdx = n;
        P({ fase: 0, riga: 3, reg: ['RDI', 'RSI', 'RDX'] }, 0, 'Gli argomenti', 'Il valore 1 in RDI identifica l’uscita standard. RSI contiene l’indirizzo del primo byte del messaggio, 0x5000, e RDX la lunghezza richiesta, ' + n + ' byte.', { calc: 'write(1, 0x5000, ' + n + ')' });
      }
      st.rcx = RIP; st.r11 = 'copia dei flag';
      P({ fase: 1, riga: LIS.length - 1, kernel: true, salva: true }, 1, 'L’ingresso nel kernel', 'Qui SYSCALL occupa due byte a partire da ' + LIS.at(-1)[0] + '. Il processore salva in RCX l’indirizzo successivo, ' + RIP + ', e in R11 i flag con RF azzerato. L’esecuzione prosegue in modo privilegiato all’indirizzo predisposto dal kernel.',
        { calc: 'RCX = ' + RIP, chiedi: { d: 'Il kernel deve individuare il servizio richiesto. Dove lo legge?', o: ['In RAX', 'In RCX', 'Nel testo del programma'], g: 0, no: 'Il kernel trova in RAX il numero scritto dal programma, e lo cerca nella propria tabella dei servizi.' } });
      P({ fase: 2, riga: LIS.length - 1, kernel: true }, 2, 'Il servizio', 'Il kernel legge ' + st.rax + ' in RAX e riconosce il servizio ' + (W ? 'write. Il descrittore 1 consente la scrittura e il messaggio è leggibile. Il terminale riceve ' + n + ' byte a partire da 0x5000, ossia «' + MSG + '».' : 'getpid. Il PID del processo che ha richiesto il servizio è 417.'),
        { calc: W ? n + ' byte al terminale' : 'PID = 417', chiedi: { d: 'L’operazione è conclusa. Che cosa scriverà il kernel in RAX?', o: W ? ['1', String(n), '0x5000'] : ['0', '39', '417'], g: W ? 1 : 2, no: W ? 'Il risultato di write è il numero di byte scritti: ' + n + '.' : 'Il risultato di getpid è il PID del processo: 417.' } });
      st.rax = esito; st.senso = W ? 'il numero di byte scritti' : 'il PID del processo'; st.breve = W ? 'byte scritti' : 'il PID';
      P({ fase: 3, riga: LIS.length - 1, kernel: true, reg: ['RAX'], senso: true }, 3, 'Il risultato in RAX', 'In RAX il kernel sostituisce il numero del servizio con il risultato, ' + esito + (W ? ', pari al numero di byte scritti.' : ', il PID del processo.'), { calc: 'RAX = ' + esito });
      P({ fase: 4, riga: LIS.length, reg: ['RAX'] }, 4, 'Il ritorno in modo utente', 'Il programma riprende da ' + RIP + ' e può usare il risultato in RAX. Se un dato conservato in RCX o R11 serviva anche dopo la chiamata, occorreva salvarlo prima di SYSCALL.', { calc: 'RAX = ' + esito, esito: ['RAX = ' + esito, 'si'] });
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'In Linux x86-64 il programma seleziona il servizio con il numero in RAX e prepara gli eventuali argomenti, i primi tre in RDI, RSI e RDX. SYSCALL trasferisce il controllo al kernel.',
      'All’ingresso nel kernel RCX contiene l’indirizzo di ripresa e R11 i flag salvati. Al ritorno in modo utente RAX contiene il risultato.'
    ],
    errori: [
      ['Attribuire a RAX un significato costante.', 'Prima di SYSCALL contiene il numero del servizio, dopo contiene il risultato. Il significato dipende dal momento della lettura.'],
      ['Fare affidamento su RCX e R11 dopo una chiamata di sistema.', 'SYSCALL li impiega per l’indirizzo di ripresa e per i flag. I valori precedenti sono perduti.'],
      ['Saltare a un indirizzo arbitrario del kernel.', 'SYSCALL usa l’indirizzo configurato dal sistema operativo. Il numero in RAX permette poi di individuare il servizio.']
    ],
    saFare: ['Spiegare perché un programma deve rivolgersi al kernel.', 'Preparare i registri per una chiamata di sistema semplice.', 'Distinguere i valori di RCX e R11 all’ingresso dal risultato restituito in RAX.'],
    esercizi: [
      { d: 'Un programma esegue `mov eax, 1`, `mov edi, 1`, `mov rsi, 0x6000`, `mov edx, 5` e `syscall`. Il kernel scrive tutti i byte richiesti. Quanto vale RAX dopo il ritorno?', segnaposto: 'Un numero', giuste: ['5', 'cinque'],
        ok: 'Il servizio numero 1 è write. Il suo risultato è il numero di byte scritti, che in questo caso sono 5.',
        diagnosi: [
          { se: ['1'], msg: 'Uno è il numero del servizio, che RAX conteneva all’andata. Al ritorno il kernel vi ha scritto il risultato.' },
          { se: ['0'], msg: 'Zero indicherebbe nessun byte scritto. Il kernel ne ha scritti quanti indicava RDX.' },
          { se: ['0x6000', '6000', '24576'], msg: 'Il valore indicato è l’indirizzo del messaggio, contenuto in RSI. Il risultato di write è un numero di byte.' }
        ],
        altro: 'Il valore iniziale di RAX identifica il servizio. Il risultato dipende da quanti byte il kernel ha scritto.',
        indizi: ['Il numero 1 in RAX indica il servizio write.', 'write restituisce il numero di byte scritti.', 'I byte da scrivere sono indicati da RDX.'],
        svolgimento: ['RAX = 1: il servizio è write.', 'RDI = 1: uscita standard. RSI = 0x6000: indirizzo del messaggio. RDX = 5: lunghezza.', 'Il kernel scrive 5 byte e restituisce 5 in RAX.'] },
      { d: 'Un programma conserva in RCX un contatore ed esegue una chiamata di sistema. Che cosa contiene RCX all’ingresso nel kernel, prima che sia eseguita la sua prima istruzione?', guida: 'Si scelga la risposta.', o: [
        { t: 'L’indirizzo dell’istruzione che segue SYSCALL', ok: true, fb: 'SYSCALL salva in RCX l’indirizzo di ripresa. Il contatore è perduto: andava copiato in un altro registro prima della chiamata.' },
        { t: 'Il contatore, invariato', fb: 'SYSCALL impiega RCX per l’indirizzo di ripresa, e il valore precedente è sovrascritto.' },
        { t: 'Il risultato della chiamata', fb: 'Il risultato è restituito in RAX. All’ingresso in RCX si trova l’indirizzo di ripresa.' }] }
    ],
    sfida: ['cslez2_5_01_random_assembly_01', 'Scrittura sui descrittori e terminazione']
  }
});
