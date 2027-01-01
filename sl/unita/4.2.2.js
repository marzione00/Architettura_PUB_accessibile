'use strict';
SL.unita422 = (() => {
  const PAROLA = 'COMPUTER';
  // fase: 0 gli argomenti · 1 l'ingresso · 2 la convalida · 3 la copia · 4 il ritorno
  const quadro = (pre, p, f, o) => {
    const el = SL.el, ok = p.fd === 'ok', els = [], passo = o.passo, xp = o.x + 8 * passo + o.sep;
    Array.from(PAROLA).forEach((c, k) => els.push(el.cella(pre + 'b' + k, o.x + k * passo, o.y, passo - 6, o.hc, c, k < p.n ? (f === 3 && ok ? 'att' : f === 0 ? 'att' : 'on') : 'zero', { piccola: true })));
    for (let k = 0; k < 8; k++) els.push(el.cella(pre + 'p' + k, xp + k * passo, o.y, passo - 6, o.hc, f >= 3 && ok && k < p.n ? PAROLA[k] : '·', f >= 3 && ok && k < p.n ? (f === 3 ? 'att' : 'on') : 'off', { piccola: true }));
    const y2 = o.y + o.hc + 22, w = (8 * passo * 2 + o.sep - 6 - 2 * o.gap) / 3;
    els.push(el.box(pre + 'r', o.x, y2, w, o.h, 'richiesta write', 'RDI = 4 · RDX = ' + p.n, f === 0 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 't', o.x + w + o.gap, y2, w, o.h, 'descrittore 4', f >= 2 ? (ok ? 'pipe, in scrittura' : p.fd === 'ro' ? 'pipe, in lettura' : 'voce vuota') : '·', f === 2 ? (ok ? 'att' : 'err') : f > 2 ? (ok ? 'on' : 'err') : '', { cls: 'stretta' }),
      el.box(pre + 'e', o.x + 2 * (w + o.gap), y2, w, o.h, 'valore restituito', f >= 4 ? 'RAX = ' + (ok ? p.n : '−9') : 'RAX = ·', f >= 4 ? (ok ? 'att' : 'err') : '', { cls: 'stretta' }));
    if (o.chi) els.push(el.box(pre + 'c', o.x, y2 + o.h + 14, 3 * w + 2 * o.gap, o.h, 'esecuzione', ['il programma, nel modo utente', 'il kernel, al livello 0', 'il kernel controlla il descrittore', ok ? 'il kernel copia i byte' : 'il kernel non esegue la copia', 'il programma, nel modo utente'][f], f === 0 || f === 4 ? 'on' : 'att', { cls: 'stretta' }));
    return els;
  };
  return { PAROLA, quadro };
})();
SL.registra('4.2.2', {
  titolo: 'Il percorso di write oltre il confine di privilegio',
  obiettivo: 'Obiettivo: seguire una scrittura dal buffer alla pipe, verificare il descrittore e distinguere il risultato in RAX dal valore restituito dalla libreria C.',
  concetti: [['bus', 'Un canale fra due programmi'], ['scudo', 'La convalida del descrittore'], ['register', 'Conteggio oppure errore']],
  filigrana: ['scudo', 'bus', 'register'],
  richiami: {
    carte: [
      { sim: 'file', da: 'Dall’unità 2.5.3', t: 'Il descrittore di file', d: 'Intero non negativo che identifica una voce della tabella dei descrittori del processo.' },
      { sim: 'scudo', da: 'Dall’unità 2.5.2', t: 'Gli errori delle chiamate', d: 'Per `write` un risultato negativo in RAX indica un errore. La funzione C restituisce −1 e registra il codice positivo in errno.' },
      { sim: 'tabella', da: 'Dall’unità 2.5.5', t: 'La tabella dei descrittori', d: 'Il kernel usa la tabella del processo per risalire dal descrittore all’oggetto aperto.' }
    ],
    domanda: { d: 'Prima di proseguire: al ritorno diretto dal kernel dopo write il programma trova RAX = −9. Quale significato ha tale valore?', o: [
      { t: 'La chiamata è fallita, con il codice di errore 9', ok: true, fb: 'Un valore negativo segnala un errore. Il suo opposto, 9, ne è il codice.' },
      { t: 'Sono stati scritti 9 byte', fb: 'Un conteggio di byte è positivo oppure nullo.' },
      { t: 'Mancano 9 byte da scrivere', fb: 'RAX riporta i byte scritti, oppure un errore. I byte mancanti sono calcolati dal programma.' }
    ] }
  },
  idea: {
    titolo: 'Il controllo precede la copia',
    termini: ['pipe (canale)', 'ebadf'],
    testo: [
      'Una [[pipe (canale)|pipe]] ha due estremità. I byte immessi da chi scrive si leggono nello stesso ordine all’altra estremità. Il lettore può ricevere in una sola volta byte provenienti da più scritture oppure leggere a più riprese i byte di una sola scrittura.',
      'Il programma chiede di scrivere i primi quattro byte di COMPUTER. In RDI mette 4, il descrittore di destinazione. Anche RDX vale 4, perché indica la lunghezza richiesta. Per stabilire dove mandare i dati, il kernel cerca la voce 4 nella tabella dei descrittori del processo.',
      'La voce deve riferirsi a un oggetto aperto in scrittura. Il kernel verifica anche che la richiesta sia compatibile con l’oggetto e che possa accedere ai dati nel buffer. Se il descrittore indica il lato di scrittura della pipe, c’è spazio e l’estremità di lettura è ancora aperta, i quattro byte COMP entrano nella pipe.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Quattro byte dal buffer alla pipe', nota: 'RDI = 4 identifica la destinazione. RDX = 4 seleziona COMP. Il buffer conserva tutte le lettere di COMPUTER.', els: SL.unita422.quadro('g', { fd: 'ok', n: 4 }, 4, { x: 10, y: 8, passo: 42, sep: 28, hc: 38, h: 54, gap: 12 }) },
      'Se la voce è vuota o indica l’estremità di lettura, la verifica del descrittore fallisce prima della copia. Per questo errore, [[ebadf|EBADF]], il programma che esegue direttamente `syscall` trova −9 in RAX. Il chiamante della funzione C `write` riceve invece −1 e trova 9 in `errno`.',
      'Nel laboratorio 18 della dispensa, `strlen` conta i byte in memoria e `printf` prepara il testo nel buffer della libreria. La riga `length=3` occupa nove byte con il carattere di fine riga. Se è ancora nel buffer, `fflush` ne forza l’invio. La successiva `write` di due byte invia la lettera X e un altro fine riga. Il numero di chiamate alla libreria, da solo, non determina quante volte il programma entri nel kernel.'
    ]
  },
  esperimento: {
    faremo: [
      'Il buffer contiene gli otto byte di COMPUTER. Il programma chiede di scriverne due, quattro oppure otto sul descrittore 4. La pipe è inizialmente vuota e il lettore mantiene aperta la sua estremità.',
      'Il confronto fra una voce vuota e una voce aperta in sola lettura mostra due ragioni diverse per cui la stessa scrittura può fallire. In entrambi i casi il buffer resta intatto.'
    ],
    vedrai: [
      ['memory', 'Il buffer e la pipe', 'La riga superiore affianca il buffer del programma e la porzione osservata della pipe.'],
      ['tabella', 'Il descrittore', 'Il riquadro centrale mostra a quale estremità corrisponde la voce 4, se occupata.'],
      ['register', 'Il risultato', 'RAX contiene il risultato diretto della chiamata di sistema.']
    ]
  },
  lab: {
    titolo: 'COMPUTER verso la pipe',
    scena: { w: 860, h: 250 },
    atti: ['La richiesta', 'L’ingresso', 'La convalida', 'L’esito'],
    controlli: [
      { id: 'fd', tipo: 'scelta', eti: 'Descrittore 4', opzioni: [['ok', 'pipe aperta in scrittura'], ['ro', 'pipe in sola lettura'], ['bad', 'chiuso e non riutilizzato']], valore: 'ok' },
      { id: 'n', tipo: 'scelta', eti: 'Byte richiesti', opzioni: [[2, '2'], [4, '4'], [8, '8']], valore: 4 }
    ],
    nota: 'Il buffer è leggibile e la pipe ha spazio sufficiente. Un lettore tiene aperta la sua estremità senza prelevare dati durante la prova.',
    previsione: {
      domanda: (p) => 'Il programma chiama write sul descrittore 4 con RDX = ' + p.n + '. Il descrittore 4 ' + (p.fd === 'ok' ? 'indica una pipe aperta in scrittura' : p.fd === 'ro' ? 'indica il lato di lettura della pipe' : 'è chiuso e non è stato riutilizzato') + '. Quale valore trova in RAX al ritorno?',
      opzioni: (p) => Array.from(new Set([p.n, 8, 0, -9])).sort((a, b) => b - a).map((v) => [v, v < 0 ? '−9' : String(v)])
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'La previsione indicava ' + (pred < 0 ? '−9' : pred) + '. ') + (esito < 0 ? (p.fd === 'bad' ? 'La voce 4 è libera.' : 'La voce 4 consente solo la lettura.') + ' Il kernel restituisce −9 senza copiare dati.' : 'Il kernel ha copiato tutti i byte richiesti. RAX vale ' + esito + '.'),
    costruisci(p) {
      const U = SL.unita422, passi = [], ok = p.fd === 'ok', v = ok ? p.n : -9, R = ok ? String(p.n) : '−9', pre = U.PAROLA.slice(0, p.n);
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'BUFFER DEL PROGRAMMA', 'mono'), SL.el.nota('t1', 452, 0, 'PIPE', 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 24, passo: 50, sep: 32, hc: 40, h: 58, gap: 14, chi: true }));
      const hud = (f) => [['Byte richiesti', String(p.n), 'a'], ['Byte nella pipe', f >= 3 && ok ? String(p.n) : '0'], ['RAX al ritorno', f >= 4 ? R : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'La richiesta', 'Il buffer del programma contiene COMPUTER, una lettera per byte. Il programma prepara RAX = 1 per indicare write, RDI = 4 per il descrittore, RSI con l’indirizzo del buffer e RDX = ' + p.n + '. Chiede la scrittura dei primi ' + p.n + ' byte, cioè ' + pre + '.',
        { chiedi: { d: 'Il programma può scrivere direttamente nella pipe, senza l’intervento del kernel?', o: ['Sì, conosce il descrittore', 'No, la pipe risiede nella memoria del kernel'], g: 1, no: 'Il descrittore è soltanto un numero. Il codice utente non può modificare direttamente le strutture del kernel per inserire i dati nella pipe.' } });
      P(1, 1, 'L’ingresso', 'SYSCALL porta la CPU al livello 0. Il kernel seleziona write in base al numero 1. Il processo continua a eseguire codice, ora nel kernel, per completare la propria richiesta.', { calc: 'RAX = 1 → write' });
      P(2, 2, 'Il controllo della voce 4', ok ? 'La voce 4 indica l’estremità di scrittura della pipe. Il buffer è leggibile e la pipe può ricevere tutti i byte richiesti.' : p.fd === 'ro' ? 'La voce 4 è occupata. Identifica l’estremità da cui si legge, quindi non consente di scrivere.' : 'La chiusura del descrittore ha liberato la voce 4. Nessuna apertura successiva ha riutilizzato il numero.', { calc: ok ? '4 → scrittura' : p.fd === 'ro' ? '4 → sola lettura' : '4 → voce libera' });
      P(3, 3, ok ? 'La copia' : 'Nessuna copia', ok ? 'Il kernel copia nella pipe i primi ' + p.n + ' byte, ' + pre + '. Il lettore potrà prelevarli nello stesso ordine. Il buffer di origine conserva tutti gli otto byte.' : 'Il controllo del descrittore è fallito. La pipe resta vuota e il buffer contiene ancora COMPUTER.', { calc: ok ? 'copiati: ' + pre : '0 byte copiati' });
      P(4, 3, 'Il ritorno', ok ? 'Il programma riprende al livello 3 e trova in RAX il numero di byte scritti, ' + p.n + '. Il lettore deve ancora prelevarli.' : 'Al ritorno al livello 3 RAX vale −9. Questo è il risultato diretto del kernel per EBADF. La funzione write della libreria C restituirebbe −1 con errno pari a 9.', { calc: 'RAX = ' + R, esito: ['RAX = ' + R, ok ? 'si' : 'no'] });
      return { passi, esito: v };
    }
  },
  bilancio: {
    regola: [
      'Il descrittore in RDI identifica l’oggetto, RSI punta ai dati e RDX indica quanti byte il programma chiede di scrivere.',
      'Un descrittore chiuso e ancora libero o un descrittore aperto solo in lettura producono lo stesso errore di scrittura, EBADF. In questi casi nessun byte entra nella pipe.'
    ],
    errori: [
      ['Confondere il descrittore con un indirizzo.', 'Il kernel lo usa come indice nella tabella dei descrittori del processo.'],
      ['Leggere −9 come un conteggio.', 'Il codice 9 identifica EBADF. Il segno meno contraddistingue la risposta di errore del kernel.'],
      ['Considerare sufficiente una voce occupata.', 'Per scrivere occorre che il descrittore consenta la scrittura.']
    ],
    saFare: ['Descrivere il contenuto della tabella dei descrittori.', 'Indicare i controlli eseguiti dal kernel prima di una write.', 'Distinguere un conteggio da un errore nel valore restituito.'],
    esercizi: [
      { d: 'Il buffer contiene COMPUTER. RSI punta alla C iniziale. La scrittura nella pipe trasferisce tutti i 3 byte richiesti. Quali lettere entrano nella pipe?', segnaposto: 'Le lettere, in ordine', giuste: ['com'],
        ok: 'RDX = 3 seleziona i primi tre byte del buffer: C, O e M.',
        diagnosi: [
          { se: ['ter'], msg: 'La write parte dall’inizio del buffer, indicato da RSI.' },
          { se: ['computer'], msg: 'RDX limita la scrittura a 3 byte.' },
          { se: ['comp'], msg: 'I byte richiesti sono 3.' }
        ],
        altro: 'Rientrano nella richiesta solo le prime tre lettere.',
        indizi: ['La write parte dal byte indicato da RSI.', 'RDX indica quanti byte scrivere.', 'I primi 3 byte di COMPUTER.'],
        svolgimento: ['Primo byte: C.', 'Byte richiesti: 3.', 'Nella pipe entrano C, O, M.'] },
      { d: 'Un programma chiude il descrittore 5 e, prima che il numero venga riutilizzato, chiede al kernel di scrivere sul 5. Che cosa accade?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il kernel restituisce −9 senza scrivere alcun byte', ok: true, fb: 'La voce 5 è vuota. La convalida fallisce prima della copia, con l’errore EBADF.' },
        { t: 'I byte sono scritti sul file che il descrittore indicava', fb: 'Con la chiusura del descrittore la voce è stata svuotata. Il kernel non dispone più di alcun oggetto al quale riferirsi.' },
        { t: 'Il programma è terminato', fb: 'Un descrittore errato produce un errore nel valore restituito. Il programma prosegue e può reagire.' }] },
      { d: 'Dove si trova la tabella dei descrittori di un processo?', guida: 'Si scelga la risposta.', o: [
        { t: 'Nella memoria del kernel', ok: true, fb: 'Il kernel mantiene la tabella e riceve dal programma l’indice della voce.' },
        { t: 'Nel buffer del programma', fb: 'In tal caso il programma potrebbe modificarne le voci direttamente.' },
        { t: 'Nei registri del processore', fb: 'Nei registri è trasmesso il numero del descrittore. La tabella è una struttura dati del kernel.' }] }
    ],
    sfida: ['cslez4_2_02_syscalls_02', 'Passaggio dalla modalità utente al kernel']
  }
});
