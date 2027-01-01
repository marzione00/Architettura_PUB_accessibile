'use strict';
SL.registra('4.1.1', {
  titolo: 'Interruzione del flusso sequenziale',
  obiettivo: 'Obiettivo: individuare il punto di ripresa dopo una richiesta del timer e dopo una lettura da una pagina inizialmente assente.',
  concetti: [['puntatore', 'Il flusso normale'], ['interrupt', 'La deviazione prodotta da un evento'], ['gate', 'Il gestore e la ripresa']],
  filigrana: ['interrupt', 'puntatore', 'gate'],
  richiami: {
    carte: [
      { sim: 'puntatore', da: 'Dall’unità 2.1.1', t: 'Il puntatore di istruzione', d: 'Il registro RIP contiene l’indirizzo della prossima istruzione da eseguire.' },
      { sim: 'privilegi', da: 'Dall’unità 2.5.1', t: 'Kernel e modo utente', d: 'In Linux su x86-64 le applicazioni operano normalmente al livello 3 e il kernel al livello 0. L’ingresso nel kernel può avvenire nello stesso processo.' },
      { sim: 'memory', da: 'Dall’unità 2.5.4', t: 'La pagina', d: 'La memoria virtuale è organizzata in pagine. Negli esempi del corso una pagina di base misura 4096 byte.' }
    ],
    domanda: { d: 'Un’istruzione di 4 byte ha inizio all’indirizzo 0x1010. A quale indirizzo inizia la successiva in memoria?', o: [
      { t: '0x1014', ok: true, fb: 'L’istruzione occupa i byte da 0x1010 a 0x1013, e la successiva ha inizio immediatamente dopo.' },
      { t: '0x1011', fb: 'L’istruzione occupa 4 byte, da 0x1010 a 0x1013.' },
      { t: '0x1020', fb: 'In base sedici 0x1010 + 4 dà 0x1014. Il valore 0x1020 dista 16 byte.' }
    ] }
  },
  idea: {
    titolo: 'Il punto da cui riprendere',
    termini: ['flusso di controllo eccezionale', 'gestore', 'interrupt', 'pagina assente'],
    testo: [
      'Il processore esegue `add rax, 8` a 0x1010. Durante la somma scade il timer. Se la CPU accetta la richiesta subito dopo aver completato la somma, RAX contiene già il nuovo valore. Al ritorno il programma dovrà eseguire l’istruzione a 0x1014. Ripetere la somma aggiungerebbe altri 8.',
      'Il passaggio al codice che tratta l’evento è un esempio di [[flusso di controllo eccezionale]]. Nel sistema considerato la CPU salva le informazioni necessarie per un eventuale ritorno e trasferisce il controllo al [[gestore]], una routine del kernel. L’indirizzo salvato per il programma è distinto da quello a cui inizia il gestore.',
      'Un [[interrupt]] del timer può arrivare indipendentemente dall’istruzione in corso. Il momento della richiesta e quello in cui la CPU la accetta possono essere diversi. Il kernel può anche decidere di far eseguire un altro programma prima di riprendere quello sospeso.',
      { fig: 'scena', w: 720, h: 232, titolo: 'Il timer e la somma a 0x1010', nota: 'L’istruzione corrente è completata. Il programma riprende dalla seguente, a 0x1014.', els: SL.kern.flusso('g', 'irq', 0x1010, 4, { x: 10, y: 8, w: 224, gap: 14, h: 56 }) },
      'Alla stessa posizione si consideri ora `mov rax, [rdi+8]`. L’istruzione tenta di leggere otto byte a partire dall’indirizzo contenuto in RDI più 8. Se la traduzione di quell’indirizzo segnala una [[pagina assente]], la lettura si interrompe e RAX conserva il valore precedente.',
      'Nell’esempio l’accesso è consentito e il kernel rende disponibile la pagina. La CPU riprende a 0x1010 per ripetere la lettura. Ripartendo a 0x1014 il programma userebbe il vecchio RAX. Se l’accesso fosse vietato, il kernel potrebbe invece terminare il processo.'
    ]
  },
  esperimento: {
    faremo: [
      'Nel tratto di programma compaiono tre istruzioni da quattro byte. I controlli scelgono l’indirizzo di quella centrale e il caso da esaminare.',
      'Tenendo fisso l’indirizzo, si confrontino le due esecuzioni. Il dato decisivo è il valore di RAX al momento dell’ingresso nel kernel.'
    ],
    vedrai: [
      ['puntatore', 'Il programma', 'La prima riga associa a ogni istruzione il suo indirizzo.'],
      ['interrupt', 'L’evento e il gestore', 'La seconda riga mostra la causa dell’ingresso, l’attività del gestore e l’indirizzo salvato.'],
      ['gate', 'La ripresa', 'L’ultima riga indica il valore di RIP al ritorno al programma.']
    ]
  },
  lab: {
    titolo: 'Un evento durante un’istruzione',
    scena: { w: 860, h: 276 },
    atti: ['Il programma', 'L’evento', 'Il gestore', 'La ripresa'],
    controlli: [
      { id: 'evento', tipo: 'scelta', eti: 'Evento', opzioni: [['irq', 'interrupt del timer'], ['pf', 'pagina assente']], valore: 'irq' },
      { id: 'pc', tipo: 'scelta', eti: 'Indirizzo dell’istruzione', opzioni: [[0x1010, '0x1010'], [0x2040, '0x2040'], [0x40F8, '0x40F8']], valore: 0x1010 }
    ],
    nota: 'Il timer viene servito appena conclusa la somma. Nel caso della pagina assente il kernel può rendere disponibile il dato. In entrambi i casi il programma riprende.',
    previsione: {
      domanda: (p) => 'L’istruzione `' + SL.kern.EVENTI[p.evento].ist + '` inizia a ' + SL.kern.H(p.pc) + ' e occupa 4 byte. ' + (p.evento === 'irq' ? 'La CPU accetta la richiesta del timer appena completata la somma.' : 'La lettura si interrompe. Il kernel rende disponibile la pagina assente.') + ' A quale indirizzo riprende il programma?',
      opzioni: (p) => [p.pc, p.pc + 4, p.pc + 8].map((v) => [v, SL.kern.H(v)])
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + SL.kern.H(pred) + '.') + ' RIP riparte da ' + SL.kern.H(esito) + (p.evento === 'irq' ? ' perché la somma è già completa.' : ' per ripetere la lettura.'),
    costruisci(p) {
      const K = SL.kern, H = K.H, passi = [], pc = p.pc, irq = p.evento === 'irq', r = K.ripresa(p.evento, pc), ist = K.EVENTI[p.evento].ist;
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'PROGRAMMA IN MODO UTENTE', 'mono')].concat(K.flusso('q', p.evento, pc, f, { x: 20, y: 24, w: 264, gap: 14, h: 62 }));
      const hud = (f) => [['Istruzione corrente', H(pc), 'a'], ['Indirizzo salvato', f >= 2 ? H(r) : '·'], ['RIP alla ripresa', f >= 4 ? H(r) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Il programma avanza', 'Dopo l’istruzione a ' + H(pc - 4) + ', il processore esegue `' + ist + '`. I suoi quattro byte iniziano a ' + H(pc) + '.',
        { chiedi: { d: 'L’istruzione corrente occupa i byte da ' + H(pc) + ' a ' + H(pc + 3) + '. A quale indirizzo ha inizio la seguente?', o: [H(pc + 1), H(pc + 4), H(pc + 8)], g: 1, no: 'La seguente ha inizio immediatamente dopo l’ultimo byte: ' + H(pc) + ' + 4 = ' + H(pc + 4) + '.' } });
      P(1, 1, 'L’evento', irq ? 'Il timer segnala la scadenza durante la somma. La CPU accetta la richiesta dopo aver aggiornato RAX.' : 'La pagina che contiene il dato all’indirizzo RDI + 8 risulta assente. La lettura si interrompe prima di modificare RAX.', { calc: irq ? 'somma completata' : 'lettura incompiuta' });
      P(2, 1, 'L’indirizzo salvato', irq ? 'Il programma deve proseguire dopo la somma. Il processore salva ' + H(pc) + ' + 4 = ' + H(r) + '.' : 'Il processore salva ' + H(r) + ', l’indirizzo dell’istruzione di lettura. Il dato richiesto si trova invece all’indirizzo RDI + 8.', { calc: 'RIP salvato = ' + H(r) });
      P(3, 2, 'Il gestore', 'Il processore esegue il codice del kernel. ' + (irq ? 'Il gestore registra la scadenza. In questa esecuzione il kernel lascia proseguire lo stesso programma.' : 'Il kernel verifica i permessi, predispone la pagina e aggiorna la traduzione dell’indirizzo richiesto.'), { calc: irq ? 'gestore del timer' : 'gestore della pagina assente' });
      P(4, 3, 'La ripresa', 'Il processore torna al modo utente con RIP = ' + H(r) + '. ' + (irq ? 'La prossima istruzione usa il valore di RAX già aumentato di 8.' : 'La CPU può eseguire di nuovo `' + ist + '` e caricare in RAX il dato richiesto.'), { calc: 'RIP = ' + H(r), esito: ['RIP = ' + H(r), 'si'] });
      P(4, 3, 'Il valore usato dalla prossima somma', irq ? 'Ripartire da ' + H(pc) + ' raddoppierebbe l’incremento. Con la ripresa corretta, `add rax, 1` aggiunge 1 al risultato della prima somma.' : 'Ripartire da ' + H(pc + 4) + ' salterebbe la lettura. Dopo la ripetizione, `add rax, 1` usa invece il valore letto dalla memoria.', { calc: 'ripresa a ' + H(r), esito: ['RIP = ' + H(r), 'si'] });
      return { passi, esito: r };
    }
  },
  bilancio: {
    regola: [
      'Quando la CPU trasferisce il controllo al gestore, salva il punto da cui il programma potrà ripartire. Il kernel decide se e quando riprenderlo.',
      'Nel caso del timer la somma è già conclusa. Nel caso della pagina assente il programma deve ancora completare la lettura.'
    ],
    errori: [
      ['Ritenere che un interrupt interrompa a metà l’istruzione in corso.', 'Il processore accetta la richiesta al confine fra due istruzioni, dopo avere completato quella in corso.'],
      ['Riprendere sempre dall’istruzione seguente.', 'Dopo una pagina assente l’istruzione è incompiuta. La sua omissione lascerebbe il programma privo del dato.'],
      ['Scambiare l’indirizzo della lettura con quello del dato.', 'RIP individua l’istruzione `mov`. RDI + 8 individua il primo byte del dato in memoria.']
    ],
    saFare: ['Descrivere il percorso da un evento al gestore e il ritorno.', 'Calcolare l’indirizzo di ripresa dopo un interrupt.', 'Calcolare l’indirizzo di ripresa dopo una pagina assente.'],
    esercizi: [
      { d: 'Una somma di 4 byte ha inizio all’indirizzo 0x3008. La CPU accetta un interrupt del timer appena completata la somma. Quale indirizzo è salvato per la ripresa? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste: ['300c', '0x300c', '300ch'],
        ok: 'L’istruzione è completata, e il programma riprende dalla seguente: 0x3008 + 4 = 0x300C.',
        diagnosi: [
          { se: ['3008', '0x3008', '3008h'], msg: 'Questo è l’indirizzo dell’istruzione in corso, che dopo un interrupt è già stata completata.' },
          { se: ['3012', '0x3012', '3012h'], msg: 'La somma va eseguita in base sedici: 8 + 4 dà C.' },
          { se: ['3009', '0x3009', '3009h'], msg: 'L’istruzione occupa 4 byte, e la seguente ha inizio dopo l’ultimo.' }
        ],
        altro: 'Si sommi all’indirizzo della somma la sua lunghezza in byte.',
        indizi: ['L’istruzione in corso è completata.', 'La seguente ha inizio 4 byte più avanti.', '0x3008 + 4.'],
        svolgimento: ['Istruzione in corso: da 0x3008 a 0x300B.', 'Dopo un interrupt il programma riprende dalla seguente.', 'Indirizzo salvato: 0x300C.'] },
      { d: 'A 0x3008 l’istruzione `mov rax, [rdi+8]`, lunga 4 byte, richiede un dato da una pagina assente che il kernel può predisporre. Quale indirizzo è salvato? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste: ['3008', '0x3008', '3008h'],
        ok: 'L’istruzione è rimasta incompiuta, e va ripetuta: l’indirizzo salvato è il suo.',
        diagnosi: [
          { se: ['300c', '0x300c', '300ch'], msg: 'Questo è l’indirizzo della seguente. Dopo una pagina assente l’istruzione interrotta va ripetuta.' }
        ],
        altro: 'Il RIP salvato indica l’istruzione che deve ancora caricare il dato in RAX.',
        indizi: ['La lettura è fallita.', 'L’istruzione è incompiuta.', 'La ripresa avviene dalla medesima istruzione: 0x3008.'],
        svolgimento: ['La pagina manca, e l’istruzione resta incompiuta.', 'Il gestore predispone la pagina.', 'Indirizzo salvato: 0x3008.'] },
      { d: 'Il timer viene servito subito dopo `add rax, 8`. Il processore riprende per errore dalla stessa somma. Che cosa accadrebbe a RAX?', guida: 'Si scelga la risposta.', o: [
        { t: 'Sarebbe aumentato di 16 in luogo di 8', ok: true, fb: 'L’istruzione era già stata completata, e la sua ripetizione ne raddoppia l’effetto.' },
        { t: 'Resterebbe corretto, poiché l’istruzione è la medesima', fb: 'L’istruzione è la medesima, e per questa ragione il suo effetto sarebbe applicato due volte.' },
        { t: 'Sarebbe azzerato dal gestore', fb: 'In questo esempio il gestore conserva RAX. L’errore consiste nel ripetere la somma.' }] }
    ],
    sfida: ['cslez4_1_05_exceptions_05', 'Indirizzo del gestore, esecuzione e ritorno']
  }
});
