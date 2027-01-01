'use strict';
SL.registra('2.5.6', {
  titolo: 'Dall’ingresso nel programma all’uscita del processo',
  obiettivo: 'Obiettivo: distinguere l’avvio di un programma C dal suo ingresso in main e ricavare il codice di uscita dallo stato letto dal genitore.',
  concetti: [['riproduci', 'Il punto di ingresso'], ['gate', 'Il servizio exit'], ['scudo', 'La parola di stato']],
  filigrana: ['process', 'gate', 'bit'],
  richiami: {
    carte: [
      { sim: 'output', da: 'Dall’unità 1.1.5', t: 'Codice di uscita', d: 'Il numero che un programma restituisce quando termina. Per convenzione vale 0 in assenza di errori.' },
      { sim: 'scudo', da: 'Dall’unità 2.4.4', t: 'Leggere un campo', d: 'Uno scorrimento a destra porta il campo alle unità, e una maschera larga quanto il campo elimina il resto.' },
      { sim: 'fork', da: 'Dall’unità 2.5.4', t: 'Dopo execve', d: 'Dopo una execve riuscita, il processo esegue il codice della nuova immagine. L’esempio con B usa un eseguibile statico.' }
    ],
    domanda: { d: 'Prima di proseguire: quale codice di uscita segnala, per convenzione, che un programma è terminato senza errori?', o: [
      { t: '0', ok: true, fb: 'Zero indica un esito positivo. Il significato degli altri codici dipende dal programma.' },
      { t: '1', fb: 'Uno è il codice più frequente per segnalare un errore generico. L’esito positivo è indicato dallo zero.' },
      { t: '255', fb: 'Duecentocinquantacinque è il codice massimo. L’esito positivo è indicato dallo zero.' }
    ] }
  },
  idea: {
    titolo: 'L’avvio e la terminazione di un processo',
    termini: ['punto di ingresso', 'parola di stato', 'waitpid'],
    testo: [
      'Il file eseguibile specifica un [[punto di ingresso]], di solito indicato dal simbolo `_start`. Nell’esempio statico dell’unità 2.5.4 il kernel avvia B direttamente a quell’indirizzo. Se l’eseguibile richiede un interprete dinamico, il controllo passa prima a quest’ultimo. In un programma C con glibc il codice di avvio affida alla libreria la preparazione dell’ambiente e la chiamata a `main`.',
      'Il ritorno dalla chiamata iniziale a `main` equivale a chiamare la funzione C `exit` con il valore restituito. La libreria esegue le operazioni di chiusura, fra cui la scrittura dei dati ancora nei buffer di uscita, poi su Linux usa `exit_group` (231 su x86-64) per terminare tutti i flussi di esecuzione del processo. Il servizio diretto `exit` (60) termina il solo flusso chiamante. Nel programma assembly della dispensa è l’unico, quindi termina anche il processo.',
      'Il kernel conserva informazioni sulla terminazione del figlio. Il genitore può ottenerne la [[parola di stato]] con la funzione di libreria [[waitpid]]. In caso di successo `waitpid(pid, &stato, 0)` restituisce il PID del figlio atteso e scrive lo stato nella variabile intera `stato`. Su Linux x86-64 glibc usa per questo la chiamata di sistema `wait4`.',
      { fig: 'scena', w: 720, h: 96, titolo: 'La parola di stato di un processo terminato con il codice 7', nota: 'I sedici bit bassi dello stato Linux valgono 0x0700. Il codice di uscita occupa i bit da 15 a 8.', els: [
        SL.el.box('a', 60, 10, 290, 64, 'bit da 15 a 8 · codice di uscita', '0000 0111', 'att'), SL.el.box('b', 370, 10, 290, 64, 'bit da 7 a 0 · modo di terminazione', '0000 0000', 'on')] },
      'Per interpretare lo stato in C si verifica prima `WIFEXITED(stato)`. Se il figlio è terminato normalmente, `WEXITSTATUS(stato)` ne restituisce il codice. Nel formato Linux illustrato, i bit da 7 a 0 valgono zero in questo caso e i bit da 15 a 8 contengono il codice. Lo scorrimento e la maschera del capitolo 2.4 danno `(stato >> 8) & 0xFF`.',
      'Il campo di otto bit distingue 256 valori, da 0 a 255. Per il genitore i valori 7 e 263 sono indistinguibili perché hanno lo stesso byte basso. Una terminazione normale può dunque comunicare anche un errore, secondo il significato che il programma assegna al codice.'
    ]
  },
  esperimento: {
    faremo: [
      'Un figlio con un unico flusso di esecuzione termina con il servizio Linux `exit`. L’argomento scelto può anche essere negativo o superiore a 255.',
      'Il laboratorio segue i bit dell’argomento dalla scrittura in EDI allo stato letto dal genitore. Il confronto fra 0, 256 e 512 mostra quali informazioni si perdono nel passaggio.'
    ],
    vedrai: [
      ['process', 'Il figlio', 'A sinistra: le tre istruzioni con cui il figlio richiede la terminazione.'],
      ['privilegi', 'Il kernel', 'Al centro: il codice richiesto e la parte conservata dal kernel.'],
      ['bit', 'La parola di stato', 'In basso: i sedici bit bassi dello stato ottenuto dal genitore, divisi nei due campi.']
    ]
  },
  lab: {
    titolo: 'Un codice di uscita, dal figlio al genitore',
    scena: { w: 860, h: 366 },
    atti: ['La richiesta di uscita', 'Otto bit', 'La parola di stato', 'La lettura del genitore'],
    controlli: [
      { id: 'c', tipo: 'scelta', eti: 'Codice richiesto dal figlio', opzioni: [[7, '7'], [263, '263'], [0, '0'], [255, '255'], [256, '256'], [512, '512'], [300, '300'], [-1, '−1']], valore: 263 }
    ],
    nota: 'La scrittura in EDI imposta i 32 bit bassi di RDI e ne azzera la metà alta. Il valore −1 in EDI si scrive 0xFFFFFFFF.',
    previsione: {
      domanda: (p) => 'Un processo con un solo flusso di esecuzione termina con `mov edi, ' + p.c + '`, `mov eax, 60` e `syscall`. Quale codice di uscita leggerà il processo genitore?',
      opzioni: (p) => { const c8 = ((p.c % 256) + 256) % 256; return Array.from(new Set([c8, p.c, c8 === 0 ? 1 : 0, 255, 1])).slice(0, 4).sort((a, b) => a - b).map((v) => [v, SL.x86.num(v)]); }
    },
    confronto: (pred, esito, p) => 'Previsione ' + SL.x86.num(pred) + '. Il genitore legge ' + esito + '. Gli otto bit bassi di ' + SL.x86.num(p.c) + ' valgono 0x' + SL.x86.esa2(esito) + ', cioè ' + esito + ' in decimale.',
    costruisci(p) {
      const el = SL.el, X = SL.x86, N = X.num, passi = [], c = p.c, c8 = ((c % 256) + 256) % 256, stato = c8 * 256, H4 = (v) => '0x' + v.toString(16).toUpperCase().padStart(4, '0'), H32 = '0x' + (c < 0 ? c + 4294967296 : c).toString(16).toUpperCase().padStart(8, '0');
      const LIS = [['il codice di uscita', 'mov edi, ' + c], ['il servizio exit', 'mov eax, 60'], ['il passaggio', 'syscall']];
      const ALTI = [8, 9, 10, 11, 12, 13, 14, 15], BASSI = [0, 1, 2, 3, 4, 5, 6, 7], TUTTI = ALTI.concat(BASSI);
      const quadro = (o) => {
        const f = o.fase, els = [el.zona('z1', 20, 0, 250, 176, 'il figlio', f <= 1 ? 'on' : ''), el.zona('z2', 290, 0, 280, 176, 'il kernel', f === 2 || f === 3 ? 'att' : ''), el.zona('z3', 590, 0, 250, 176, 'il genitore', f === 4 ? 'on' : '')];
        X.listato('li', LIS, o.riga, { x: 36, y: 34, w: 218, passo: 46 }).forEach((e) => els.push(e));
        els.push(el.box('k1', 306, 34, 248, 58, 'codice richiesto, su 32 bit', f >= 2 ? H32 : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('k2', 306, 104, 248, 58, 'otto bit conservati', f >= 2 ? '0x' + X.esa2(c8) + ' = ' + c8 : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('g1', 606, 34, 218, 58, 'parola di stato ricevuta', f >= 4 ? H4(stato) : '·', f === 4 ? 'on' : '', { cls: 'stretta' }),
          el.box('g2', 606, 104, 218, 58, 'codice di uscita letto', f >= 4 ? String(c8) : '·', f === 4 ? 'att' : '', { cls: 'stretta' }),
          el.nota('t1', 110, 188, 'CODICE DI USCITA', 'mono', f >= 3 ? 'att' : ''), el.nota('t2', 484, 188, 'MODO DI TERMINAZIONE', 'mono', f >= 3 ? 'on' : ''));
        X.fila('s', f >= 3 ? stato : 0, 16, { x: 110, y: 240, passo: 40, tagli: [8], gap: 54, h: 40, vuoto: f >= 3 ? [] : TUTTI, att: f === 3 ? ALTI : f === 4 ? ALTI : [], st: f >= 3 ? null : 'off' }).forEach((e) => els.push(e));
        els.push(el.box('est', 20, 300, 820, 58, 'estrazione del codice', f >= 4 ? '(' + H4(stato) + ' >> 8) AND 0xFF = ' + c8 : f === 3 ? c8 + ' × 256 = ' + H4(stato) : '·', f >= 3 ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (f) => [['Codice richiesto', N(c), 'a'], ['Parola di stato', f >= 3 ? H4(stato) : '·'], ['Codice letto', f >= 4 ? String(c8) : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.fase), els: quadro(o) }, extra));

      P({ fase: 0 }, 0, 'La terminazione del figlio', 'Il figlio ha concluso il suo compito. Per terminare invoca direttamente il servizio 60 di Linux x86-64 con argomento ' + N(c) + '.',
        { chiedi: { d: 'Il codice di uscita è il primo, e unico, argomento di exit. In quale registro va scritto?', o: ['RAX', 'RDI', 'RSI'], g: 1, no: 'Il primo argomento di una chiamata di sistema è trasmesso in RDI. RAX contiene il numero del servizio.' } });
      const o1 = Array.from(new Set([c8, c, 255, 0])).slice(0, 3).sort((a, b) => a - b);
      P({ fase: 1, riga: 2 }, 0, 'La richiesta', 'Il figlio scrive ' + H32 + ' in EDI, quindi RDI vale 0x00000000' + H32.slice(2) + '. Con 60 in EAX esegue SYSCALL. Il controllo non ritorna al figlio.',
        { calc: 'exit(' + N(c) + ')', chiedi: { d: 'Il kernel conserva soltanto gli otto bit più bassi del codice. Quanto vale ' + N(c) + ' ridotto a otto bit?', o: o1.map(N), g: o1.indexOf(c8), no: c >= 0 && c <= 255 ? 'Il numero ' + c + ' è contenuto in otto bit, e resta invariato.' : c < 0 ? 'In complemento a due −1 è una fila di uni. Gli otto bit più bassi, tutti a 1, valgono 255.' : 'Il resto della divisione di ' + c + ' per 256 è ' + c8 + '.' } });
      P({ fase: 2, riga: 3 }, 1, 'Gli otto bit bassi', 'La maschera 0xFF isola il byte basso di ' + H32 + '. ' + (c < 0 ? 'Gli otto bit sono tutti a uno e rappresentano 255 senza segno.' : c <= 255 ? 'Il valore ' + c + ' è già rappresentabile in otto bit.' : 'Il resto della divisione di ' + c + ' per 256 vale ' + c8 + '. Il genitore otterrebbe lo stesso codice anche con l’argomento ' + c8 + '.'), { calc: H32 + ' AND 0xFF = ' + c8 });
      P({ fase: 3, riga: 3 }, 2, 'La parola di stato', 'Nella codifica Linux di una terminazione normale il codice occupa i bit da 15 a 8. Spostando il valore ' + c8 + ' a sinistra di otto posizioni si ottiene ' + H4(stato) + '. Gli otto bit inferiori valgono zero.',
        { calc: c8 + ' × 256 = ' + H4(stato), chiedi: { d: 'Il genitore riceverà la parola ' + H4(stato) + '. Quale calcolo estrae il codice per ogni possibile terminazione normale?', o: ['AND con 0xFF', 'Scorrimento a destra di 8, poi AND con 0xFF', 'Scorrimento a sinistra di 8'], g: 1, no: 'Il codice occupa i bit da 15 a 8. Lo scorrimento a destra di 8 lo porta alle unità, e la maschera 0xFF elimina il resto.' } });
      P({ fase: 4, riga: 3 }, 3, 'Il genitore estrae il codice', 'waitpid ha restituito il PID del figlio e ha scritto ' + H4(stato) + ' in stato. Poiché WIFEXITED(stato) è vero, il genitore può usare WEXITSTATUS(stato) e ottenere ' + c8 + '. In una shell, subito dopo questo comando semplice, `echo $?` mostra lo stesso valore.', { calc: '(' + H4(stato) + ' >> 8) AND 0xFF = ' + c8, esito: ['codice letto: ' + c8, 'si'] });
      return { passi, esito: c8 };
    }
  },
  bilancio: {
    regola: [
      'Il codice di avvio di un programma C prepara la chiamata a main. Nell’esempio assembly con un solo flusso di esecuzione, la richiesta diretta del servizio 60 termina il processo con il codice in RDI.',
      'Dopo il successo di waitpid, WIFEXITED verifica la terminazione normale. In questo caso WEXITSTATUS estrae il codice di otto bit, che Linux colloca nei bit da 15 a 8 dello stato.'
    ],
    errori: [
      ['Impiegare codici di uscita maggiori di 255.', 'Il codice 256 diventa 0, e il programma risulta terminato con esito positivo. Il codice 263 diventa 7.'],
      ['Interpretare la parola di stato come il codice.', 'Per il codice 7 la parola vale 0x0700, cioè 1792. Il codice va estratto dal proprio campo.'],
      ['Lasciare che l’esecuzione prosegua oltre il codice di _start.', 'Il processore tenterebbe di eseguire i byte successivi. Il programma assembly senza libreria deve richiedere esplicitamente la terminazione.']
    ],
    saFare: ['Scrivere le istruzioni che terminano un processo con un codice assegnato.', 'Calcolare il codice letto dal genitore per una richiesta esterna all’intervallo.', 'Estrarre il codice di uscita da una parola di stato.'],
    esercizi: [
      { d: 'Un programma con un unico flusso di esecuzione termina con `mov edi, 300`, `mov eax, 60` e `syscall`. Quale codice di uscita legge il genitore?', segnaposto: 'Un numero', giuste: ['44', 'quarantaquattro'],
        ok: 'Il kernel conserva gli otto bit più bassi. Trecento supera 255, e sottraendo 256 resta 44.',
        diagnosi: [
          { se: ['300'], msg: 'Trecento richiede nove bit. Il kernel ne conserva otto: va sottratto 256.' },
          { se: ['0'], msg: 'Zero si otterrebbe con la richiesta di 256. Per 300 restano 300 − 256.' },
          { se: ['60'], msg: 'Sessanta è il numero del servizio exit, contenuto in RAX. Il codice di uscita è in RDI.' },
          { se: ['45'], msg: 'Il calcolo è 300 − 256. I valori possibili sono 256, da 0 a 255.' }
        ],
        altro: 'Il campo disponibile ha otto bit. Il codice coincide con il resto della divisione di 300 per 256.',
        indizi: ['Il kernel conserva soltanto gli otto bit più bassi del codice.', 'Otto bit rappresentano i numeri da 0 a 255. Per i numeri da 256 a 511 è sufficiente sottrarre 256.', '300 − 256.'],
        svolgimento: ['Codice richiesto: 300, in esadecimale 0x12C.', 'Otto bit bassi: 0x2C.', '0x2C = 44: è il codice letto dal genitore.'] },
      { d: 'waitpid ha scritto 0x2A00 nella variabile di stato e WIFEXITED indica una terminazione normale. Qual era il codice di uscita?', guida: 'Si scelga la risposta.', o: [
        { t: '42', ok: true, fb: 'Con uno scorrimento a destra di otto posizioni si ottiene 0x2A, cioè 2 × 16 + 10 = 42.' },
        { t: '10752', fb: 'Il valore indicato è quello dell’intera parola, 0x2A00. Il codice di uscita ne occupa soltanto i bit da 15 a 8.' },
        { t: '0', fb: 'Zero è il contenuto dei bit da 7 a 0, che descrivono il modo di terminazione. Il codice occupa il campo più alto.' }] }
    ]
  }
});
