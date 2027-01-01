'use strict';
SL.unita421 = (() => {
  const S = { read: { n: 0, ruolo: 'descrittore di lettura', effetto: '8 byte letti', come: 'r' }, write: { n: 1, ruolo: 'descrittore di scrittura', effetto: '8 byte scritti', come: 'w' }, exit: { n: 60, ruolo: 'codice di uscita', effetto: 'il programma termina', come: 'x' } };
  // fase: 0 i registri · 1 SYSCALL · 2 lo smistamento · 3 il significato di RDI · 4 l'effetto
  const quadro = (pre, p, f, o) => {
    const el = SL.el, s = S[p.s], els = [], x2 = o.x + o.w1 + o.gap, x3 = x2 + o.w2 + o.gap, py = o.h + 12;
    els.push(el.box(pre + 'a', o.x, o.y, o.w1, o.h, f === 4 ? 'ritorno in modo utente' : 'RAX all’ingresso', f === 4 ? (p.s === 'exit' ? 'nessun ritorno' : 'RAX = 8') : String(s.n), f === 0 || f === 2 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x, o.y + py, o.w1, o.h, 'RDI all’ingresso', String(p.a), f === 0 || f === 3 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x, o.y + 2 * py, o.w1, o.h, 'RCX all’ingresso', f >= 1 ? '0x4012' : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }));
    ['read', 'write', 'exit'].forEach((k, j) => els.push(el.cella(pre + 't' + j, x2, o.y + j * (o.hc + 8), o.w2, o.hc, 'voce ' + S[k].n + ' · ' + k, f >= 2 && k === p.s ? (f === 2 ? 'att' : 'on') : f >= 2 ? 'off' : '', { piccola: true, cls: 'minuta' })));
    els.push(el.box(pre + 'd', x2, o.y + 2 * py, o.w2, o.h, 'ingresso nel kernel', f >= 1 ? 'punto comune' : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }));
    els.push(el.box(pre + 'e', x3, o.y, o.w1, o.h, 'servizio scelto', f >= 2 ? p.s : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'g', x3, o.y + py, o.w1, o.h, 'ruolo di RDI = ' + p.a, f >= 3 ? s.ruolo : '·', f === 3 ? 'att' : f > 3 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'h', x3, o.y + 2 * py, o.w1, o.h, 'effetto', f >= 4 ? s.effetto : '·', f >= 4 ? 'att' : '', { cls: 'stretta' }));
    if (f >= 2 && f < 4) els.push(el.linea(pre + 'l1', o.x + o.w1, o.y + o.h / 2, x2, o.y + ['read', 'write', 'exit'].indexOf(p.s) * (o.hc + 8) + o.hc / 2, f === 2 ? 'att' : ''));
    return els;
  };
  return { S, quadro };
})();
SL.registra('4.2.1', {
  titolo: 'Dalla richiesta utente all’esecuzione nel kernel',
  obiettivo: 'Obiettivo: ricostruire il passaggio al kernel, individuare il servizio dal numero iniziale in RAX e interpretare RDI e il risultato della chiamata.',
  concetti: [['gate', 'Un solo ingresso'], ['tabella', 'Il numero individua il servizio'], ['register', 'Il servizio determina il significato degli argomenti']],
  filigrana: ['gate', 'tabella', 'register'],
  richiami: {
    carte: [
      { sim: 'gate', da: 'Dall’unità 2.5.1', t: 'SYSCALL', d: 'In modalità a 64 bit salva l’indirizzo successivo in RCX e i flag con RF azzerato in R11. L’esecuzione prosegue nel kernel.' },
      { sim: 'tabella', da: 'Dall’unità 2.5.2', t: 'I registri delle chiamate', d: 'Su Linux x86-64 il numero del servizio passa in RAX. Gli argomenti, fino a sei, passano in RDI, RSI, RDX, R10, R8 e R9.' },
      { sim: 'tabella', da: 'Dall’unità 4.1.3', t: 'La IDT', d: 'Il vettore di un interrupt o di un’eccezione seleziona un descrittore nella IDT. SYSCALL ha un ingresso dedicato.' }
    ],
    domanda: { d: 'Prima di proseguire: un’istruzione SYSCALL, lunga 2 byte, ha inizio all’indirizzo 0x4010. Quale valore salva in RCX?', o: [
      { t: '0x4012', ok: true, fb: 'RCX riceve l’indirizzo dell’istruzione che segue SYSCALL, anche se il servizio richiesto non prevede ritorno.' },
      { t: '0x4010', fb: '0x4010 indica l’inizio di SYSCALL. Il punto di ripresa si trova due byte più avanti.' },
      { t: '0x4014', fb: 'SYSCALL occupa 2 byte e l’istruzione seguente ha inizio a 0x4012.' }
    ] }
  },
  idea: {
    titolo: 'Che cosa indica il 3 in RDI',
    termini: ['tabella delle chiamate di sistema', 'smistamento'],
    testo: [
      'Un programma prepara RDI = 3. Con RAX = 0 chiede di leggere dal descrittore 3, con RAX = 1 di scrivere sullo stesso descrittore. Con RAX = 60 chiede di terminare con codice 3. Per distinguere le richieste il kernel Linux x86-64 usa il numero del servizio ricevuto in RAX.',
      'Nei tre casi `syscall` trasferisce il controllo dal livello 3 al livello 0, all’indirizzo configurato dal kernel per questo ingresso. Il processo resta lo stesso. Come per una trap, l’indirizzo di ripresa è quello dell’istruzione successiva. Qui però il processore evita la IDT, salva l’indirizzo in RCX e i flag con RF azzerato in R11. RSP indica ancora la pila utente.',
      'Il codice di ingresso conserva il vecchio RSP, passa alla pila del kernel e salva i registri. Poi verifica il numero della richiesta e seleziona il servizio. Questa scelta si chiama [[smistamento]]. La [[tabella delle chiamate di sistema]] rappresenta la corrispondenza tra numeri e servizi. Nel codice Linux x86-64 la funzione `x64_sys_call` realizza la selezione con un costrutto `switch`.',
      { fig: 'scena', w: 720, h: 206, titolo: 'Una richiesta con RAX = 0 e RDI = 3', nota: 'All’ingresso RAX vale 0 e seleziona read. Nell’esempio la lettura dal descrittore 3 riesce per intero e RAX al ritorno vale 8.', els: SL.unita421.quadro('g', { s: 'read', a: 3 }, 4, { x: 10, y: 8, w1: 210, w2: 240, gap: 20, h: 54, hc: 36 }) },
      'Per `read` e `write` il kernel controlla gli argomenti del servizio e restituisce il risultato in RAX. Per il ritorno può usare `sysret`, che riprende l’indirizzo da RCX e i flag da R11, oppure `iretq` se lo stato da ripristinare lo richiede. Il servizio diretto `exit` termina il flusso chiamante. Nell’esempio è l’unico del processo, che termina a sua volta.',
      'Il controllo del numero precede quello degli argomenti. Nell’esercizio 4.2.10 della dispensa i numeri ammessi vanno da 0 a 449. Il numero 450 è già fuori intervallo. Per i numeri senza segno il confronto con il limite superiore esclude tutti i valori fuori intervallo. Per un servizio non disponibile Linux restituisce di norma l’errore ENOSYS.'
    ]
  },
  esperimento: {
    faremo: [
      'Il programma esegue `syscall` a 0x4010. Si possono variare il numero del servizio e il primo argomento. Per le letture e le scritture si assumono un descrittore adatto, un buffer valido e il trasferimento di tutti gli otto byte richiesti.',
      'Tenendo RDI a 3 si può seguire il percorso dal punto di ingresso comune alle tre routine. Con `exit` l’indirizzo di ripresa viene salvato anche se il programma termina.'
    ],
    vedrai: [
      ['register', 'I registri', 'Il primo riquadro distingue il numero della richiesta dal risultato al ritorno.'],
      ['tabella', 'La tabella', 'Al centro compaiono tre servizi dell’interfaccia Linux x86-64.'],
      ['gate', 'Il servizio', 'A destra si leggono il servizio scelto, il ruolo di RDI e l’esito.']
    ]
  },
  lab: {
    titolo: 'Dai registri al servizio',
    scena: { w: 860, h: 236 },
    atti: ['La richiesta', 'L’ingresso', 'Lo smistamento', 'Il servizio'],
    controlli: [
      { id: 's', tipo: 'scelta', eti: 'Servizio', opzioni: [['read', 'read'], ['write', 'write'], ['exit', 'exit']], valore: 'read' },
      { id: 'a', tipo: 'scelta', eti: 'Valore in RDI', opzioni: [[0, '0'], [3, '3'], [7, '7']], valore: 3 }
    ],
    nota: 'Per read e write il descrittore è valido per l’operazione scelta, RSI indica il buffer e RDX vale 8. Il processo ha un solo flusso di esecuzione.',
    previsione: {
      domanda: (p) => 'Il programma scrive ' + SL.unita421.S[p.s].n + ' in RAX e ' + p.a + ' in RDI, poi esegue SYSCALL. Come interpreta il kernel il valore ' + p.a + '?',
      opzioni: () => [['r', 'Come il descrittore dal quale leggere'], ['w', 'Come il descrittore sul quale scrivere'], ['x', 'Come il codice di uscita del programma']]
    },
    confronto: (pred, esito, p) => { const N = { r: 'il descrittore da cui leggere', w: 'il descrittore su cui scrivere', x: 'il codice di uscita' }; return (pred === esito ? 'Previsione corretta. ' : 'La previsione indicava ' + N[pred] + '. ') + 'Con RAX iniziale pari a ' + SL.unita421.S[p.s].n + ' il servizio è ' + p.s + '. RDI indica ' + N[esito] + '.'; },
    costruisci(p) {
      const U = SL.unita421, passi = [], s = U.S[p.s];
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'REGISTRI', 'mono'), SL.el.nota('t1', 290, 0, 'TABELLA DELLE CHIAMATE', 'mono'), SL.el.nota('t2', 590, 0, 'SERVIZIO', 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 24, w1: 250, w2: 280, gap: 20, h: 58, hc: 38 }));
      const hud = (f) => [[f === 4 ? 'RAX al ritorno' : 'RAX iniziale', f === 4 ? (p.s === 'exit' ? 'nessun ritorno' : '8') : String(s.n), 'a'], ['Servizio', f >= 2 ? p.s : '·'], ['Ruolo di RDI', f >= 3 ? (p.s === 'exit' ? 'codice' : 'descrittore') : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'La richiesta', 'Il programma scrive in RAX il numero ' + s.n + ' e in RDI il valore ' + p.a + '.' + (p.s === 'exit' ? '' : ' RSI contiene l’indirizzo di un buffer e RDX il numero 8.') + ' Esegue poi SYSCALL, che ha inizio all’indirizzo 0x4010 e occupa 2 byte.',
        { chiedi: { d: 'Il kernel riceve soltanto valori numerici nei registri. Quale registro indica il servizio richiesto?', o: ['RAX', 'RDI', 'RCX'], g: 0, no: 'Il numero del servizio è trasmesso in RAX. RDI contiene il primo argomento, RCX è impiegato per il ritorno.' } });
      P(1, 1, 'L’ingresso', 'SYSCALL salva 0x4012 in RCX e i flag con RF azzerato in R11. Ora la CPU esegue il codice del kernel al livello 0 per conto dello stesso processo. Il passaggio alla pila del kernel spetta a questo codice.', { calc: 'RCX = 0x4010 + 2 = 0x4012' });
      P(2, 2, 'Lo smistamento', 'Dopo avere predisposto la pila e salvato i registri, il kernel verifica il numero ' + s.n + '. La tabella del modello associa questo numero a ' + p.s + '.', { calc: 'numero ' + s.n + ' → ' + p.s });
      P(3, 3, 'Il primo argomento', p.s === 'exit' ? 'Per exit il valore ' + p.a + ' è il codice di uscita. Non occorre cercare un descrittore.' : 'Il kernel cerca il descrittore ' + p.a + ' nella tabella del processo e controlla che consenta la ' + (p.s === 'read' ? 'lettura.' : 'scrittura.'), { calc: 'RDI = ' + p.a + ' · ' + s.ruolo, esito: [s.ruolo, 'si'] });
      P(4, 3, p.s === 'exit' ? 'La terminazione' : 'Il ritorno', p.s === 'exit' ? 'Termina l’unico flusso del processo, con codice ' + p.a + '. Il processore ha salvato 0x4012 all’ingresso, ma il programma non riprenderà da quell’indirizzo.' : 'Il servizio ' + p.s + (p.s === 'read' ? ' copia otto byte nel buffer.' : ' trasferisce gli otto byte del buffer alla destinazione.') + ' Il programma riprende a 0x4012 al livello 3. In RAX trova il conteggio 8 al posto del numero ' + s.n + ' usato all’ingresso.', { calc: s.effetto, esito: [s.ruolo, 'si'] });
      return { passi, esito: s.come };
    }
  },
  bilancio: {
    regola: [
      'Nel percorso nativo Linux x86-64 le richieste inviate con SYSCALL entrano nel kernel dallo stesso punto. Il cambio di privilegio lascia in esecuzione il flusso chiamante.',
      'RAX indica il servizio all’ingresso e il risultato al ritorno. RDI indica il descrittore per read e write, il codice di uscita per exit.'
    ],
    errori: [
      ['Attribuire a RDI un significato fisso.', 'RDI è il primo argomento. Ciò che esso rappresenta dipende dal servizio individuato da RAX.'],
      ['Cercare il servizio nella IDT.', 'Il processore raggiunge l’ingresso di SYSCALL. Il kernel sceglie poi il servizio.'],
      ['Attendersi un ritorno da exit.', 'Il servizio 60 termina il flusso chiamante. Il valore salvato in RCX resta inutilizzato.']
    ],
    saFare: ['Descrivere lo smistamento di una chiamata di sistema.', 'Indicare il servizio che corrisponde a RAX = 0, 1 e 60.', 'Interpretare RDI secondo il servizio richiesto.'],
    esercizi: [
      { d: 'Un programma Linux x86-64 con un solo flusso esegue SYSCALL con RAX = 60 e RDI = 2. Quale richiesta rivolge al kernel?', guida: 'Si scelga la risposta.', o: [
        { t: 'La terminazione con il codice di uscita 2', ok: true, fb: 'Il numero 60 individua exit, per la quale RDI è il codice di uscita.' },
        { t: 'La scrittura sul descrittore 2', fb: 'Per la scrittura occorrerebbe RAX = 1. Con RAX = 60 il servizio è exit.' },
        { t: 'La lettura di 60 byte dal descrittore 2', fb: 'RAX contiene il numero del servizio. La quantità di byte sarebbe trasmessa in RDX.' }] },
      { d: 'Una SYSCALL ha inizio all’indirizzo 0x40A6. Quale valore riceve RCX? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste: ['40a8', '0x40a8', '40a8h'],
        ok: 'SYSCALL occupa 2 byte: 0x40A6 + 2 = 0x40A8.',
        diagnosi: [
          { se: ['40a6', '0x40a6', '40a6h'], msg: 'Questo è l’indirizzo della SYSCALL stessa. RCX riceve quello dell’istruzione seguente.' },
          { se: ['40aa', '0x40aa', '40aah'], msg: 'SYSCALL occupa 2 byte.' }
        ],
        altro: 'L’istruzione occupa due byte. RCX punta al byte che li segue.',
        indizi: ['RCX riceve l’indirizzo di ripresa.', 'SYSCALL occupa 2 byte.', '0x40A6 + 2.'],
        svolgimento: ['Indirizzo di SYSCALL: 0x40A6.', 'Lunghezza: 2 byte.', 'RCX = 0x40A8.'] },
      { d: 'Su una CPU con lo stesso ingresso configurato, due programmi eseguono SYSCALL, il primo con RAX = 0 e il secondo con RAX = 1. Da quale indirizzo del kernel ha inizio l’esecuzione nei due casi?', guida: 'Si scelga la risposta.', o: [
        { t: 'Dal medesimo indirizzo', ok: true, fb: 'L’ingresso è unico. I due percorsi si separano in seguito, allo smistamento.' },
        { t: 'Da due indirizzi diversi, determinati da RAX', fb: 'Il kernel legge il numero del servizio dopo il passaggio al livello 0.' },
        { t: 'Dall’indirizzo contenuto in RCX', fb: 'RCX riceve l’indirizzo di ripresa nel programma, impiegato al ritorno.' }] }
    ],
    sfida: ['cslez4_2_01_syscalls_01', 'Numeri, argomenti e registri delle syscall']
  }
});
