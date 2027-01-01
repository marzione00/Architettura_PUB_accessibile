'use strict';
SL.unita416 = (() => {
  // fase: 0 il programma · 1 l'ingresso · 2 lo stub · 3 il gestore · 4 prima del ritorno · 5 IRETQ
  const quadro = (pre, p, f, o) => {
    const el = SL.el, salva = p.salva === 'si', els = [], x2 = o.x + o.w + o.gap, x3 = x2 + o.w + o.gap, py = o.h + 14;
    const rax = f <= 2 ? p.r : f === 3 ? 255 : salva ? p.r : 255;
    els.push(el.box(pre + 'a', o.x, o.y, o.w, o.h, 'registro RAX', String(rax), f === 3 ? 'att' : f >= 4 ? (rax === p.r ? 'on' : 'err') : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x, o.y + py, o.w, o.h, 'registro RIP', f === 0 || f === 5 ? '0x4010' : 'nel kernel', f === 5 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', x2, o.y, o.w, o.h, 'frame sulla pila', f >= 1 && f <= 4 ? 'RIP = 0x4010' : '·', f === 1 ? 'att' : f > 1 && f <= 4 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'd', x2, o.y + py, o.w, o.h, 'pila · copia di RAX', f >= 2 && f <= 3 ? (salva ? String(p.r) : 'assente') : '·', f === 2 ? (salva ? 'att' : 'err') : f === 3 ? (salva ? 'on' : 'err') : '', { cls: 'stretta' }),
      el.box(pre + 'e', x3, o.y, o.w, o.h, 'in esecuzione', ['programma', 'processore', 'stub di ingresso', 'gestore', 'stub di uscita', 'programma'][f], f === 0 || f === 5 ? 'on' : 'att', { cls: 'stretta' }),
      el.box(pre + 'g', x3, o.y + py, o.w, o.h, 'istruzione', ['·', 'ingresso hardware', salva ? 'push rax' : 'RAX omesso', 'mov rax, 255', salva ? 'pop rax' : 'RAX invariato', 'iretq'][f], f === 0 ? '' : 'on', { cls: 'stretta' }));
    if (o.ripresa) els.push(el.box(pre + 'h', o.x, o.y + 2 * py + 6, 3 * o.w + 2 * o.gap, o.h, 'alla ripresa', f >= 5 ? 'RIP = 0x4010 · RAX = ' + rax + (rax === p.r ? ' · il dato del programma è invariato' : ' · il dato del programma è perduto') : '·', f >= 5 ? (rax === p.r ? 'att' : 'err') : '', { cls: 'stretta' }));
    return els;
  };
  return { quadro };
})();
SL.registra('4.1.6', {
  titolo: 'Stato da preservare all’ingresso',
  obiettivo: 'Obiettivo: distinguere il frame creato dal processore dai registri salvati dal codice di ingresso e ricostruire il valore di RAX alla ripresa.',
  concetti: [['register', 'I dati del programma'], ['pila', 'Salvataggio e ripristino'], ['gate', 'Il ritorno con IRETQ']],
  filigrana: ['register', 'pila', 'gate'],
  richiami: {
    carte: [
      { sim: 'pila', da: 'Dall’unità 4.1.5', t: 'Il frame di interruzione', d: 'In modalità a 64 bit il frame di ritorno contiene SS, RSP, RFLAGS, CS e RIP.' },
      { sim: 'gate', da: 'Dall’unità 4.1.5', t: 'Lo stub di ingresso', d: 'Codice che prepara il lavoro del gestore. Può copiare sulla pila i registri da preservare.' },
      { sim: 'pila', da: 'Dall’unità 2.6.2', t: 'PUSH e POP', d: 'Con `push rax` si salva il valore di RAX sulla pila. Con `pop rax` si trasferisce in RAX il valore in cima.' }
    ],
    domanda: { d: 'Prima di proseguire: il frame di interruzione depositato dal processore contiene il registro RAX?', o: [
      { t: 'No', ok: true, fb: 'Il frame contiene SS, RSP, RFLAGS, CS e RIP. RSP indica la pila originaria. RAX resta nel registro.' },
      { t: 'Sì, insieme a tutti i registri generali', fb: 'Fra i registri generali compare RSP, che serve a ripristinare la pila. Per conservare una copia di RAX occorre un’istruzione apposita.' },
      { t: 'Sì, poiché contiene il valore di ritorno', fb: 'Una funzione può restituire un intero in RAX. Al momento di un interrupt lo stesso registro può contenere un risultato intermedio.' }
    ] }
  },
  idea: {
    titolo: 'Il dato che serve alla prossima istruzione',
    termini: ['contesto', 'iretq'],
    testo: [
      'Il programma ha appena calcolato 37 e la prossima istruzione userà quel valore in RAX. Prima che possa eseguirla arriva un interrupt. Il processore salva nel frame l’indirizzo di ripresa e lo stato necessario a ripristinare i flag e la pila, compreso il vecchio RSP. Il 37 resta in RAX.',
      'Anche il gestore usa RAX. Se vi scrive 255 senza aver conservato il 37, al ritorno il programma userà 255. Per evitarlo lo stub copia sulla pila il valore di RAX prima che il gestore lo modifichi. La copia fa parte del [[contesto]] salvato dal software e occupa una posizione distinta dal frame.',
      { fig: 'scena', w: 720, h: 150, titolo: 'RAX durante il servizio', nota: 'Il registro contiene già 255. Sulla pila restano il valore 37 e il frame con l’indirizzo di ripresa 0x4010.', els: SL.unita416.quadro('g', { r: 37, salva: 'si' }, 3, { x: 10, y: 8, w: 222, gap: 17, h: 56 }) },
      'In uscita lo stub ripristina i registri salvati e scarta l’eventuale codice di errore o la cella che lo sostituisce. Quando RSP punta al RIP salvato può eseguire [[iretq|IRETQ]]. Nel ritorno qui considerato l’istruzione preleva, nell’ordine, RIP, CS, RFLAGS, RSP e SS.',
      'Se manca la copia di RAX, IRETQ riporta comunque il controllo all’istruzione prevista. L’errore emerge quando l’istruzione usa il dato alterato, anche molto tempo dopo l’interrupt.'
    ]
  },
  esperimento: {
    faremo: [
      'Nel laboratorio il gestore scrive 255 in RAX. Si può scegliere il valore iniziale e decidere se lo stub debba salvarlo e ripristinarlo.',
      'Il confronto riguarda due esecuzioni con lo stesso indirizzo di ripresa. Per isolare l’effetto del salvataggio la scena mostra solo il frame di ritorno e l’eventuale copia di RAX.'
    ],
    vedrai: [
      ['register', 'I registri', 'A sinistra compaiono il valore corrente di RAX e la posizione indicata da RIP.'],
      ['pila', 'La pila del kernel', 'Al centro si distinguono il frame e la copia facoltativa di RAX.'],
      ['gate', 'Le operazioni', 'A destra si leggono la fase del servizio e l’operazione corrispondente.']
    ]
  },
  lab: {
    titolo: 'La sorte di RAX',
    scena: { w: 860, h: 242 },
    atti: ['Il programma', 'L’ingresso', 'Il gestore', 'Il ritorno'],
    controlli: [
      { id: 'salva', tipo: 'scelta', eti: 'Lo stub', opzioni: [['si', 'salva e ripristina RAX'], ['no', 'omette RAX']], valore: 'si' },
      { id: 'r', tipo: 'scelta', eti: 'RAX del programma', opzioni: [[37, '37'], [120, '120']], valore: 37 }
    ],
    nota: 'I passi sono sempre sette. Il programma deve riprendere dall’indirizzo 0x4010.',
    previsione: {
      domanda: (p) => 'Il programma ha in RAX il valore ' + p.r + ' quando si verifica un interrupt. Il gestore scrive 255 in RAX. Lo stub ' + (p.salva === 'si' ? 'salva RAX sulla pila e lo ripristina prima di uscire' : 'omette il salvataggio di RAX') + '. Quale valore di RAX trova il programma alla ripresa?',
      opzioni: (p) => [[p.r, String(p.r)], [255, '255'], [0, '0']]
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + '. Il programma trova ' + esito + '. ' + (pred === esito ? 'Previsione corretta.' : p.salva === 'si' ? 'La copia sulla pila è ripristinata in RAX prima di IRETQ.' : 'IRETQ ripristina RIP, i flag e la pila. RAX resta al valore lasciato dal gestore.'),
    costruisci(p) {
      const U = SL.unita416, passi = [], salva = p.salva === 'si', fine = salva ? p.r : 255;
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'REGISTRI', 'mono'), SL.el.nota('t1', 300, 0, 'PILA DEL KERNEL', 'mono'), SL.el.nota('t2', 580, 0, 'CODICE', 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 24, w: 264, gap: 14, h: 58, ripresa: true }));
      const rax = [p.r, p.r, p.r, 255, fine, fine];
      const hud = (f) => [['RAX del programma', String(p.r), 'a'], ['RAX ora', String(rax[f])], ['Alla ripresa', f >= 5 ? String(fine) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Il programma', 'Il programma ha calcolato un risultato intermedio. RAX vale ' + p.r + '. La prossima istruzione, a 0x4010, impiegherà quel valore.',
        { chiedi: { d: 'Sta per verificarsi un interrupt. Il processore salverà autonomamente RAX?', o: ['Sì, nel frame di interruzione', 'No, il frame contiene altri valori'], g: 1, no: 'Il frame contiene SS, RSP, RFLAGS, CS e RIP. RAX conserva il suo valore, ancora senza una copia sulla pila.' } });
      P(1, 1, 'L’ingresso', 'Il processore salva nel frame l’indirizzo di ripresa 0x4010. All’ingresso nel kernel RAX vale ancora ' + p.r + '. Per ora il dato si trova solo nel registro.', { calc: 'RIP nel frame = 0x4010 · RAX nel registro = ' + p.r });
      P(2, 1, 'Lo stub di ingresso', salva ? 'Con `push rax` lo stub deposita ' + p.r + ' in cima alla pila, a un indirizzo inferiore a quello del RIP salvato. Il registro conserva lo stesso valore.' : 'Lo stub passa al gestore senza salvare RAX. Il dato ' + p.r + ' si trova ancora solo nel registro.', { calc: salva ? 'push rax → copia = ' + p.r : 'nessuna copia' });
      P(3, 2, 'Il gestore in esecuzione', 'Il gestore scrive 255 in RAX. ' + (salva ? 'Il valore ' + p.r + ' è conservato nella copia sulla pila.' : 'Il valore ' + p.r + ' è perduto.'), { calc: 'mov rax, 255 → RAX = 255' });
      P(4, 3, 'Prima del ritorno', salva ? 'Con `pop rax` lo stub recupera dalla pila il valore ' + p.r + '. Ora in cima si trova il RIP salvato.' : 'In cima alla pila si trova già il RIP salvato. RAX conserva il valore 255 scritto dal gestore.', { calc: salva ? 'pop rax → RAX = ' + p.r : 'RAX = 255' });
      P(5, 3, 'IRETQ', '`iretq` rimuove il frame dalla pila e ripristina in RIP l’indirizzo 0x4010. Al ritorno RAX = ' + fine + '.', { calc: 'RIP = 0x4010 · RAX = ' + fine, esito: ['RAX = ' + fine, salva ? 'si' : 'no'] });
      P(5, 3, salva ? 'Il dato è integro' : 'Il dato è cambiato', salva ? 'L’istruzione a 0x4010 trova in RAX il risultato atteso, ' + p.r + '. Il passaggio nel gestore ha preservato questo dato.' : 'L’istruzione a 0x4010 trova 255 in RAX al posto di ' + p.r + '. IRETQ non verifica il dato che il programma intendeva usare.', { calc: 'RAX atteso ' + p.r + ' · RAX trovato ' + fine, esito: ['RAX = ' + fine, salva ? 'si' : 'no'] });
      return { passi, esito: fine };
    }
  },
  bilancio: {
    regola: [
      'Nel frame il processore salva il vecchio RSP. Il software deve preservare i dati che il gestore rischia di sovrascrivere in registri come RAX e RBX.',
      'Nel ritorno a 64 bit qui studiato IRETQ preleva RIP, CS, RFLAGS, RSP e SS. RAX conserva l’ultimo valore scritto dal software.'
    ],
    errori: [
      ['Ritenere che IRETQ ripristini tutti i registri.', 'IRETQ preleva dalla pila soltanto i cinque valori del frame.'],
      ['Valutare il ritorno sulla base del solo indirizzo.', 'Un programma può riprendere dall’istruzione corretta con dati alterati. Il contesto comprende anche i registri generali.'],
      ['Salvare un registro senza ripristinarlo.', 'Se una copia resta in cima, IRETQ può interpretarla come RIP. Alle PUSH devono corrispondere POP in ordine inverso.']
    ],
    saFare: ['Distinguere il frame di interruzione dal resto del contesto.', 'Seguire un registro generale attraverso stub e gestore.', 'Indicare i valori ripristinati da IRETQ.'],
    esercizi: [
      { d: 'Un programma ha RBX = 90 quando si verifica un interrupt. Lo stub salva e ripristina soltanto RAX. Il gestore scrive 7 in RBX. Quanto vale RBX alla ripresa?', segnaposto: 'Un numero', giuste: ['7', 'sette'],
        ok: 'Il gestore ha scritto 7 in RBX e lo stub ripristina solo RAX.',
        diagnosi: [
          { se: ['90', 'novanta'], msg: 'Lo stub ha salvato soltanto RAX. Nessuna copia di RBX può riportare il valore 90.' },
          { se: ['0', 'zero'], msg: 'IRETQ lascia in RBX l’ultimo valore scritto dal gestore.' }
        ],
        altro: 'Il valore di RBX dipende dall’ultima scrittura e dall’eventuale ripristino.',
        indizi: ['Lo stub salva soltanto RAX.', 'Il gestore scrive 7 in RBX.', 'IRETQ lascia invariato RBX.'],
        svolgimento: ['RBX non è salvato.', 'Il gestore scrive 7 in RBX.', 'Alla ripresa RBX = 7.'] },
      { d: 'Quali valori preleva dal frame l’istruzione `iretq` nel ritorno a 64 bit qui studiato?', guida: 'Si scelga la risposta.', o: [
        { t: 'RIP, CS, RFLAGS, RSP e SS', ok: true, fb: 'Sono i cinque valori del frame di interruzione, depositati dal processore all’ingresso.' },
        { t: 'Tutti i registri del programma', fb: 'Per ripristinare RAX e RBX lo stub può eseguire una POP per ciascun registro prima di IRETQ.' },
        { t: 'Soltanto RIP', fb: 'Insieme a RIP sono ripristinati il livello di privilegio, i flag e la pila del programma.' }] },
      { d: 'Lo stub esegue `push rax` e poi `push rbx`. In quale ordine deve ripristinarli prima di `iretq`?', guida: 'Si scelga la risposta.', o: [
        { t: 'Prima `pop rbx`, poi `pop rax`', ok: true, fb: 'L’ultimo dato depositato è il primo a essere prelevato.' },
        { t: 'Prima `pop rax`, poi `pop rbx`', fb: 'In cima alla pila si trova RBX, depositato per ultimo. Con tale ordine i due valori risulterebbero scambiati.' },
        { t: 'L’ordine è indifferente', fb: 'La pila restituisce i dati in ordine inverso. Un ordine errato scambia i due registri.' }] }
    ]
  }
});
