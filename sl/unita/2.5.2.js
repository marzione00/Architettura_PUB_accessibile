'use strict';
SL.registra('2.5.2', {
  titolo: 'L’ABI delle syscall Linux x86-64',
  obiettivo: 'Obiettivo: confrontare i registri di una funzione C con quelli di una chiamata di sistema e interpretare gli errori a entrambi i livelli.',
  concetti: [['tabella', 'Un accordo sui registri'], ['register', 'Il quarto argomento'], ['scudo', 'Gli errori in RAX']],
  filigrana: ['tabella', 'register', 'scudo'],
  richiami: {
    carte: [
      { sim: 'gate', da: 'Dall’unità 2.5.1', t: 'SYSCALL', d: 'L’istruzione porta il processore nel modo privilegiato. Salva in RCX l’indirizzo di ripresa e in R11 i flag.' },
      { sim: 'input', da: 'Dall’unità 2.2.2', t: 'Convenzione di chiamata', d: 'L’accordo che fissa i registri degli argomenti di una funzione e quello del risultato.' },
      { sim: 'segno', da: 'Dall’unità 1.4.1', t: 'Interi con segno', d: 'In complemento a due, il medesimo registro può contenere numeri positivi e negativi.' }
    ],
    domanda: { d: 'Prima di proseguire: un programma conserva un dato in RCX ed esegue SYSCALL. Che cosa accade a tale dato?', o: [
      { t: 'È sovrascritto dall’indirizzo di ripresa', ok: true, fb: 'SYSCALL salva in RCX l’indirizzo dell’istruzione successiva. Qualunque valore vi si trovasse è perduto.' },
      { t: 'Resta invariato', fb: 'SYSCALL impiega RCX per conservare l’indirizzo di ripresa. Il contenuto precedente è sovrascritto.' },
      { t: 'È trasmesso al kernel come argomento', fb: 'Quando il kernel assume il controllo, RCX contiene già l’indirizzo di ripresa. Il dato precedente è perduto.' }
    ] }
  },
  idea: {
    titolo: 'Il quarto argomento di mmap',
    termini: ['abi', 'funzione di raccordo', 'errno'],
    testo: [
      'Una funzione C riceve i suoi argomenti secondo le regole dell’interfaccia binaria, in inglese Application Binary Interface ([[abi|ABI]]). La convenzione System V per x86-64 assegna i primi sei argomenti interi o puntatori, ciascuno di una parola al massimo, a RDI, RSI, RDX, RCX, R8 e R9.',
      'Il kernel Linux x86-64 riceve fino a sei argomenti in RDI, RSI, RDX, R10, R8 e R9. Il quarto passa per R10 perché `syscall` sovrascrive RCX con l’indirizzo di ripresa prima che il kernel possa leggere gli argomenti.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Gli argomenti, dal primo al sesto', nota: 'Cinque registri su sei coincidono. Il quarto argomento cambia registro, da RCX a R10.', els: [
        SL.el.nota('n1', 0, 14, 'funzione', 'mono'), SL.el.nota('n2', 0, 98, 'kernel', 'mono')]
        .concat(['RDI', 'RSI', 'RDX', 'RCX', 'R8', 'R9'].map((r, k) => SL.el.box('f' + k, 100 + k * 102, 0, 94, 50, (k + 1) + '°', r, k === 3 ? 'att' : 'on', { cls: 'stretta' })))
        .concat(['RDI', 'RSI', 'RDX', 'R10', 'R8', 'R9'].map((r, k) => SL.el.box('k' + k, 100 + k * 102, 84, 94, 50, (k + 1) + '°', r, k === 3 ? 'att' : 'on', { cls: 'stretta' })))
        .concat([0, 1, 2, 3, 4, 5].map((k) => SL.el.linea('l' + k, 147 + k * 102, 50, 147 + k * 102, 84, k === 3 ? 'att' : 'on'))) },
      'Una [[funzione di raccordo]] della libreria C adatta la chiamata del programma alla convenzione del kernel. Per `write` i tre argomenti sono già nei registri giusti. Per `mmap`, che richiede una zona di memoria, il raccordo copia il quarto argomento da RCX in R10 prima di eseguire `syscall`. In entrambi i casi mette in RAX il numero del servizio.',
      'La funzione generica `syscall()` della libreria ha un argomento in più. Riceve per primo il numero del servizio in RDI, quindi deve ridisporre anche gli altri argomenti. L’omonima istruzione del processore esegue il passaggio al kernel.',
      'Al ritorno diretto dal kernel i valori di RAX fra −4095 e −1 inclusi segnalano un errore. Per esempio, −9 indica un descrittore non valido. Il confronto senza segno `cmp rax, -4095` seguito da `jae errore` riconosce l’intero intervallo, che nel registro occupa gli ultimi 4095 valori senza segno.',
      'Le funzioni `read` e `write` della libreria restituiscono −1 in caso di errore. La funzione `mmap` restituisce invece `MAP_FAILED`, che su Linux è il puntatore `(void *) -1`. In questi casi la libreria registra il codice positivo in [[errno]], distinto per ciascun flusso di esecuzione. Dopo un successo può restarvi un vecchio codice. Perciò si consulta errno solo se il risultato segnala un errore.'
    ]
  },
  esperimento: {
    faremo: [
      'Il programma chiede con `mmap` una zona di memoria privata e anonima, leggibile e scrivibile. La richiesta valida riguarda 4096 byte. Quella che fallisce specifica una lunghezza nulla.',
      'Il terzo argomento contiene i permessi e il quarto le opzioni. Seguire prima l’uno e poi l’altro permette di distinguere i registri comuni alle due convenzioni da quello che cambia.'
    ],
    vedrai: [
      ['input', 'I registri della funzione', 'In alto: i sei registri in cui la funzione di raccordo riceve gli argomenti.'],
      ['privilegi', 'I registri del kernel', 'Al centro: i sei registri in cui il kernel li cerca.'],
      ['operation', 'La funzione di raccordo', 'In basso: le operazioni essenziali e il valore restituito.']
    ]
  },
  lab: {
    titolo: 'Un argomento seguito fino al kernel',
    scena: { w: 860, h: 366 },
    atti: ['Sei argomenti', 'La copia del quarto', 'Il numero e il passaggio', 'Il valore restituito', 'Il risultato in C'],
    controlli: [
      { id: 'k', tipo: 'num', eti: 'Argomento da seguire', min: 1, max: 6, salti: [1], valore: 4 },
      { id: 'e', tipo: 'scelta', eti: 'Lunghezza richiesta', opzioni: [['ok', '4096 byte'], ['err', '0 byte']], valore: 'ok' }
    ],
    nota: 'mmap (servizio 9) riceve 0, lunghezza, 3, 34, −1 e 0. Le righe mostrano i valori degli argomenti secondo il loro tipo. Il listato è schematico.',
    previsione: {
      domanda: (p) => 'Una funzione di raccordo riceve sei argomenti nei registri RDI, RSI, RDX, RCX, R8 e R9. In quale registro il kernel cercherà l’argomento numero ' + p.k + '?',
      opzioni: (p) => { const U = SL.unita252; return Array.from(new Set([U.SIS[p.k - 1], 'RCX', 'R10', U.FUN[p.k % 6]])).sort(); }
    },
    confronto: (pred, esito, p) => 'Per l’argomento ' + p.k + ' la previsione indicava ' + pred + '. Il kernel lo riceve in ' + esito + (p.k === 4 ? ' perché la funzione ha copiato il valore 34 prima che SYSCALL sovrascrivesse RCX.' : ', lo stesso registro usato dalla funzione C.'),
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita252, passi = [], k = p.k - 1, OK = p.e === 'ok', V = [0, OK ? 4096 : 0, 3, 34, -1, 0], N = X.num;
      const LIS = [['il quarto cambia registro', 'mov r10, rcx'], ['il numero del servizio', 'mov eax, 9'], ['il passaggio', 'syscall'], ['se RAX indica un errore', 'se errore → errno = −RAX, RAX = −1'], ['ritorno al programma', 'ret']];
      const st = { r10: null, rax: null, errno: null };
      const quadro = (o) => {
        const els = [el.nota('n1', 20, 18, 'ingresso in C', 'mono minuta'), el.nota('n2', 20, 106, 'ABI del kernel', 'mono minuta')];
        U.FUN.forEach((r, j) => els.push(el.box('f' + j, 190 + j * 110, 0, 102, 56, (j + 1) + '° · ' + r, N(V[j]), j === k && o.fase <= 1 ? 'att' : 'on', { cls: 'stretta' })));
        U.SIS.forEach((r, j) => { const pronto = j === 3 ? st.r10 != null : true; els.push(el.box('s' + j, 190 + j * 110, 88, 102, 56, (j + 1) + '° · ' + r, pronto ? N(V[j]) : '·', !pronto ? '' : j === k && o.fase >= 1 ? 'att' : o.fase >= 2 ? 'on' : '', { cls: 'stretta' })); els.push(el.linea('l' + j, 241 + j * 110, 56, 241 + j * 110, 88, j === k ? 'att' : j === 3 && !pronto ? '' : 'on')); });
        LIS.forEach((r, j) => els.push(el.box('i' + j, 20, 168 + j * 40, 400, 36, null, r[1], o.riga === j ? 'att' : o.riga > j ? (j === 3 ? (OK ? 'off' : 'att') : 'on') : '', { cls: 'stretta' })));
        els.push(el.box('rax', 440, 168, 190, 62, 'RAX', st.rax == null ? '·' : st.rax, o.rax ? 'att' : st.rax != null ? 'on' : '', { cls: 'stretta' }),
          el.box('rcx', 650, 168, 190, 62, o.rotto ? 'RCX all’ingresso' : 'RCX', o.rotto ? '0x401216' : '34', o.rotto && o.fase === 2 ? 'att' : '', { cls: 'stretta' }),
          el.box('err', 440, 244, 190, 62, 'errno', st.errno == null ? '·' : String(st.errno), o.errno ? 'att' : st.errno != null ? 'on' : '', { cls: 'stretta' }),
          el.box('fin', 650, 244, 190, 62, 'al programma', o.fine ? (OK ? '0x7F0000' : 'MAP_FAILED') : '·', o.fine ? 'att' : '', { cls: 'stretta' }),
          el.box('sig', 440, 318, 400, 40, null, o.sig || '·', o.sig ? 'on' : '', { cls: 'stretta' }));
        if (el.testo) {
          els.forEach(e => { if (e.t === 'linea') e.desc = false; });
          els.push(el.testo('abi', 'La prima riga riporta i valori iniziali in C. Nella seconda ' + (st.r10 == null ? 'manca ancora il quarto argomento in R10.' : 'il quarto argomento, 34, è stato copiato da RCX in R10.') + ' Gli altri cinque registri coincidono.'));
        }
        return els;
      };
      const hud = (o) => [['Argomento ' + p.k, N(V[k]), 'a'], ['Registro per la syscall', o.fase >= 1 ? U.SIS[k] : '·'], ['RAX', st.rax == null ? '·' : st.rax, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o), els: quadro(o) }, extra));

      P({ fase: 0 }, 0, 'Gli argomenti di mmap', 'Il programma lascia al kernel la scelta dell’indirizzo e richiede ' + V[1] + ' byte. Il valore 3 indica lettura e scrittura, 34 la combinazione MAP_PRIVATE e MAP_ANONYMOUS. La richiesta usa −1 per il file e zero come posizione iniziale. L’argomento ' + p.k + ' vale ' + N(V[k]) + ' e si trova in ' + U.FUN[k] + '.',
        { chiedi: { d: 'Fra poco sarà eseguita SYSCALL. Quale di questi sei registri sarà sovrascritto dal processore?', o: ['RDX', 'RCX', 'R8'], g: 1, no: 'SYSCALL salva in RCX l’indirizzo di ripresa. Il quarto argomento, contenuto in tale registro, andrebbe perduto.' } });
      st.r10 = 34;
      P({ fase: 1, riga: 0 }, 1, 'La copia in R10', 'L’istruzione `mov r10, rcx` conserva il valore 34 delle opzioni in R10. ' + (k === 3 ? 'Il quarto argomento ora è disponibile in entrambi i registri.' : 'Per l’argomento ' + p.k + ' entrambe le convenzioni usano ' + U.FUN[k] + '.'), { calc: 'R10 = RCX = 34' });
      st.rax = '9';
      P({ fase: 2, riga: 1, rax: true }, 2, 'Il numero del servizio', 'Con `mov eax, 9` la funzione seleziona mmap. Tutti e sei gli argomenti sono già nei registri previsti dal kernel.', { calc: 'RAX = 9' });
      P({ fase: 2, riga: 2, rotto: true }, 2, 'L’ingresso nel kernel', 'SYSCALL salva in RCX l’indirizzo di ripresa 0x401216. La copia delle opzioni in R10 rimane disponibile. Il kernel riceve l’argomento ' + p.k + ' in ' + U.SIS[k] + ' con valore ' + N(V[k]) + '.',
        { calc: U.SIS[k] + ' = ' + N(V[k]), chiedi: { d: 'Il kernel ha terminato e restituisce un valore in RAX. Quali valori indicano un errore?', o: ['Lo zero', 'I numeri negativi da −4095 a −1', 'Tutti i numeri dispari'], g: 1, no: 'Il kernel segnala un errore con un numero negativo compreso fra −4095 e −1. Il valore assoluto è il codice dell’errore.' } });
      st.rax = OK ? '0x7F0000' : '−22';
      P({ fase: 3, riga: 2, rotto: true, rax: true, sig: OK ? 'RAX fuori dall’intervallo degli errori' : '−4095 ≤ RAX ≤ −1' }, 3, OK ? 'L’indirizzo assegnato' : 'La lunghezza non è valida', OK ? 'In questo esempio il kernel assegna 4096 byte a partire da 0x7F0000. L’indirizzo restituito è fuori dall’intervallo degli errori.' : 'Su Linux una lunghezza di zero byte rende la richiesta non valida. Il kernel restituisce −22, che corrisponde a EINVAL.', { calc: 'RAX = ' + st.rax });
      if (!OK) { st.errno = 22; st.rax = '−1'; }
      P({ fase: 4, riga: 4, rotto: true, rax: !OK, errno: !OK, fine: true, sig: OK ? 'indirizzo restituito al programma' : 'MAP_FAILED ed errno = 22' }, 4, OK ? 'Il puntatore in C' : 'Il codice in errno', OK ? 'La funzione restituisce al programma l’indirizzo 0x7F0000. Il risultato indica un successo, quindi il valore di errno è irrilevante.' : 'La funzione scrive 22 in errno e restituisce MAP_FAILED. Dopo aver riconosciuto MAP_FAILED, il programma può leggere in errno il codice EINVAL.',
        { calc: OK ? 'valore restituito = 0x7F0000' : 'errno = 22 · MAP_FAILED', esito: [U.SIS[k], 'si'] });
      return { passi, esito: U.SIS[k] };
    }
  },
  bilancio: {
    regola: [
      'In una chiamata di sistema il numero del servizio è in RAX e gli argomenti in RDI, RSI, RDX, R10, R8 e R9. Rispetto alle funzioni differisce soltanto il quarto registro, poiché SYSCALL sovrascrive RCX.',
      'Il kernel segnala gli errori con valori da −4095 a −1. La libreria conserva il codice positivo in errno e segnala il fallimento secondo la funzione chiamata, per esempio −1 per write e MAP_FAILED per mmap.'
    ],
    errori: [
      ['Lasciare il quarto argomento in RCX.', 'Quando il kernel assume il controllo, RCX contiene l’indirizzo di ripresa. Il quarto argomento va copiato in R10.'],
      ['Trattare come errore ogni valore diverso da zero.', 'Molti servizi restituiscono numeri positivi significativi: byte scritti, indirizzi, PID. Sono errori soltanto i valori fra −4095 e −1.'],
      ['Consultare errno dopo una chiamata riuscita.', 'Un vecchio codice può essere ancora presente. Per prima cosa va controllato il risultato della funzione.']
    ],
    saFare: ['Elencare i registri degli argomenti di una chiamata di sistema.', 'Spiegare perché il quarto argomento impiega R10.', 'Riconoscere un errore dal valore restituito in RAX.'],
    esercizi: [
      { d: 'Durante una chiamata a `write` della libreria C il kernel restituisce −13 in RAX per un accesso negato. Quale codice di errore conserverà in errno la funzione di raccordo?', segnaposto: 'Un numero', giuste: ['13', 'tredici'],
        ok: 'Il valore è compreso fra −4095 e −1, e indica quindi un errore. Il codice è il valore cambiato di segno: 13.',
        diagnosi: [
          { se: ['-13', '−13'], msg: 'Il valore indicato è quello restituito dal kernel. In errno è scritto il codice positivo, ottenuto con il cambio di segno.' },
          { se: ['-1', '−1'], msg: 'Meno uno è il valore che la funzione di raccordo restituisce al programma. In errno è conservato il codice dell’errore.' },
          { se: ['0'], msg: 'Il kernel ha segnalato un errore. La funzione registra in errno il valore assoluto di −13.' }
        ],
        altro: 'Il kernel restituisce il codice di errore con il segno cambiato. La libreria ne conserva il valore positivo.',
        indizi: ['Un valore fra −4095 e −1 indica un errore.', 'Il codice dell’errore è il valore assoluto del numero restituito.', 'Il valore assoluto di −13.'],
        svolgimento: ['−13 appartiene all’intervallo degli errori.', 'Il codice per l’accesso negato vale 13.', 'La funzione write registra 13 in errno e restituisce −1.'] },
      { d: 'Un programma in assembly esegue direttamente una chiamata di sistema con quattro argomenti. In quali registri vanno scritti, dal primo al quarto?', guida: 'Si scelga la risposta.', o: [
        { t: 'RDI, RSI, RDX, R10', ok: true, fb: 'I primi tre coincidono con quelli delle funzioni. Il quarto va in R10, poiché SYSCALL sovrascrive RCX.' },
        { t: 'RDI, RSI, RDX, RCX', fb: 'L’ordine indicato è quello delle funzioni. SYSCALL scrive in RCX l’indirizzo di ripresa, e il quarto argomento andrebbe perduto.' },
        { t: 'RAX, RDI, RSI, RDX', fb: 'RAX contiene il numero del servizio, che è un’informazione distinta. Gli argomenti cominciano da RDI.' }] }
    ],
    sfida: ['cslez2_5_04_random_assembly_04', 'Valori restituiti e trasferimenti di zero byte']
  }
});
SL.unita252 = { FUN: ['RDI', 'RSI', 'RDX', 'RCX', 'R8', 'R9'], SIS: ['RDI', 'RSI', 'RDX', 'R10', 'R8', 'R9'] };
