'use strict';
SL.unita555 = (() => {
  const conto = (p) => { const spin = p.modo === 'spin'; return { cpu: spin ? p.d : 0, presa: spin ? p.d : p.d + p.r }; };
  // fase: 0 la richiesta · 1 l'attesa · 2 il rilascio · 3 il conto
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], c = conto(p), spin = p.modo === 'spin', passo = o.wc + 3;
    els.push(el.nota(pre + 't0', o.x, o.y, 'CORE 0 · il thread A, che possiede il lock', 'mono'), el.nota(pre + 't1', o.x, o.y + 84, 'CORE 1 · il thread B, che lo attende', 'mono'));
    for (let k = 0; k < 11; k++) {
      const vis = f >= 1 && (f >= 2 || k < p.d);
      els.push(el.cella(pre + 'a' + k, o.x + k * passo, o.y + 24, o.wc, 32, vis ? (k < p.d ? 'A' : '') : '', vis && k < p.d ? 'on' : '', { gi: String(k), piccola: true }));
      const tb = k < p.d ? (spin ? 'gira' : 'altri') : k < c.presa ? 'avvio' : k === c.presa ? 'B' : '';
      els.push(el.cella(pre + 'b' + k, o.x + k * passo, o.y + 108, o.wc, 32, vis && (k < p.d || f >= 2) ? tb : '', !vis || !tb ? '' : tb === 'gira' ? 'err' : tb === 'altri' ? 'zero' : tb === 'B' ? 'att' : 'err', { piccola: true }));
    }
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const righe = ['All’inizio A possiede il lock sul core 0. B lo richiede a 0 ms sul core 1.'];
      if (f >= 1) righe.push('Da 0 a ' + p.d + ' ms A lavora sul core 0. ' + (spin ? 'Sul core 1 B ripete il controllo.' : 'B è bloccato. Sul core 1 eseguono altri thread.'));
      if (f >= 2) {
        righe.push('A rilascia il lock a ' + p.d + ' ms.');
        if (!spin && p.r) righe.push('Da ' + p.d + ' a ' + c.presa + ' ms il sistema riporta B in esecuzione.');
        righe.push('B acquisisce il lock a ' + c.presa + ' ms sul core 1.');
      }
      els.push(el.testo(pre + 'lettura', righe.join(' ')));
    }
    return els;
  };
  return { conto, quadro };
})();
SL.registra('5.5.5', {
  titolo: 'Attesa attiva, sospensione e proprietà del lock',
  obiettivo: 'Obiettivo: distinguere il tempo di CPU consumato da chi attende dal ritardo con cui ottiene il lock.',
  concetti: [['lucchetto', 'Il lock ha un proprietario'], ['cpu', 'L’attesa con un ciclo di controllo'], ['coda', 'L’attesa con sospensione']],
  filigrana: ['lucchetto', 'cpu', 'clock'],
  richiami: {
    carte: [
      { sim: 'lucchetto', da: 'Dall’unità 5.5.2', t: 'La mutua esclusione', d: 'Nella sezione critica entra un thread per volta. Gli altri attendono.' },
      { sim: 'coda', da: 'Dall’unità 5.1.2', t: 'Lo stato bloccato', d: 'Finché è bloccato, un thread attende un evento e non usa la CPU.' },
      { sim: 'register', da: 'Dall’unità 5.3.3', t: 'Il costo del cambio di contesto', d: 'La sospensione e la ripresa di un thread richiedono tempo.' }
    ],
    domanda: { d: 'Prima di proseguire: un thread bloccato consuma tempo di processore?', o: [
      { t: 'No, il core può eseguire altro lavoro', ok: true, fb: 'Se manca altro lavoro, il core può restare inattivo.' },
      { t: 'Sì, continua a controllare se l’evento si è verificato', fb: 'Questo sarebbe il polling. Un thread bloccato è risvegliato dal kernel.' },
      { t: 'Sì, soltanto in modo kernel', fb: 'Il kernel può gestire il risveglio. Fino a quel momento il thread resta bloccato.' }
    ] }
  },
  idea: {
    titolo: 'Le modalità di attesa di un lock',
    termini: ['attesa attiva', 'spinlock', 'proprietario del lock'],
    testo: [
      'A possiede il mutex che protegge un contatore. B ha bisogno dello stesso mutex e lo trova occupato. Nei lock esclusivi qui considerati solo chi ha acquisito il lock può rilasciarlo. A è il [[proprietario del lock]] e rimane tale anche se scade il suo turno sulla CPU.',
      'Con uno [[spinlock]], B ripete il tentativo di acquisizione finché non ottiene il lock. Questa [[attesa attiva]] consuma tempo di CPU ogni volta che B esegue il ciclo. Su due core A può continuare a lavorare mentre B attende. Su un solo core, finché B esegue, A non avanza. Per rilasciare il lock, A deve riottenere il turno dallo scheduler. Senza questa possibilità B può attendere indefinitamente.',
      { fig: 'scena', w: 720, h: 170, titolo: 'B controlla il lock mentre A lavora per 4 ms', nota: 'Nel modello B occupa il core 1 da 0 a 4 ms e acquisisce il lock al rilascio di A.', els: SL.unita555.quadro('g', { d: 4, modo: 'spin', r: 0 }, 3, { x: 10, y: 0, wc: 60 }) },
      'Con la sospensione, B si blocca e il core diventa disponibile per altri thread. Quando A rilascia il lock, B può tornare pronto. Per acquisirlo deve riprendere l’esecuzione e trovarlo ancora libero. Il ritardo dipende dal risveglio, dallo scheduler e dagli altri contendenti.',
      'Anche un’attesa breve può costare molto se A perde il turno mentre detiene il lock. Quando A continua a eseguire su un altro core, l’attesa attiva può ridurre il ritardo di B a spese del lavoro che il suo core avrebbe potuto svolgere. Alcuni mutex provano ad acquisire il lock per un breve intervallo prima di sospendere il richiedente.',
      'Un problema distinto riguarda il progresso. Nell’alternanza stretta della dispensa, solo il thread a cui spetta il turno può entrare nella sezione critica. Se tocca ad A e A rimane fuori senza mai chiedere di entrare, B continua a controllare il turno anche con la sezione libera. La mutua esclusione regge, ma nessuno entra. Anche quando il sistema nel suo insieme avanza, un singolo richiedente potrebbe essere scavalcato ogni volta.'
    ]
  },
  esperimento: {
    faremo: [
      'A e B eseguono senza interruzioni su core distinti finché lavorano o attendono attivamente. B è l’unico richiedente. Nell’attesa attiva si trascura il tempo del controllo dopo il rilascio. Nella sospensione si trascura il costo del blocco e si fissa il ritardo di ripresa.',
      'Si confrontino il tempo di CPU usato da B prima del rilascio e l’istante di acquisizione. Con un’attesa di 1 ms si provino entrambi i ritardi di ripresa, 0 e 2 ms.'
    ],
    vedrai: [
      ['cpu', 'Il core 0', 'Ogni cella indica 1 ms. Il numero segna l’inizio dell’intervallo.'],
      ['cpu', 'Il core 1', '«gira» indica il ciclo di B, «altri» il lavoro di altri thread e «avvio» la ripresa. La prima cella con B inizia all’acquisizione.']
    ]
  },
  lab: {
    titolo: 'Attesa attiva oppure sospensione',
    scena: { w: 860, h: 172 },
    atti: ['La richiesta', 'L’attesa', 'Il rilascio', 'Il totale'],
    controlli: [
      { id: 'd', tipo: 'scelta', eti: 'A conserva il lock ancora per', opzioni: [[1, '1 ms'], [4, '4 ms'], [8, '8 ms']], valore: 4 },
      { id: 'modo', tipo: 'scelta', eti: 'B attende', opzioni: [['spin', 'con attesa attiva'], ['blocco', 'sospendendosi']], valore: 'spin' },
      { id: 'r', tipo: 'scelta', eti: 'Ritardo di ripresa', opzioni: [[0, 'nullo'], [2, '2 ms']], valore: 0 }
    ],
    nota: 'B è l’unico in attesa. Il ritardo riguarda solo la sospensione. Nel conteggio della CPU di B si escludono blocco e risveglio.',
    previsione: {
      domanda: (p) => 'A rilascerà il lock fra ' + p.d + ' ms. ' + (p.modo === 'spin' ? 'B lo attende con un ciclo continuo su un altro core.' : 'B si sospende fino al rilascio.') + ' Quanti millisecondi di CPU usa B prima del rilascio?',
      opzioni: (p) => [[0, '0 ms'], [p.d, p.d + ' ms']]
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + ' ms. B consuma ' + esito + ' ms di processore. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.modo === 'spin' ? 'Nell’attesa attiva B resta in esecuzione, e occupa il core per tutta la durata.' : 'Un thread sospeso non esegue, e il suo core è disponibile per altri.'),
    costruisci(p) {
      const U = SL.unita555, c = U.conto(p), passi = [], spin = p.modo === 'spin';
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Rilascio di A', f >= 2 ? p.d + ' ms' : '·', 'a'], ['B ottiene il lock', f >= 2 ? c.presa + ' ms' : '·'], ['CPU di B in attesa', f >= 3 ? c.cpu + ' ms' : '·', 'c']], els: U.quadro('q', p, f, { x: 20, y: 0, wc: 71 }) }, extra));

      P(0, 0, 'B richiede il lock', 'All’istante 0 il thread A è nella sezione critica, sul core 0, e ne uscirà fra ' + p.d + ' ms. Il thread B, sul core 1, richiede il medesimo lock e lo trova occupato.', {});
      P(1, 1, spin ? 'B in attesa attiva' : 'B si sospende', spin ? 'B esegue un ciclo che controlla il lock senza interruzione. Il core 1 è interamente occupato da B, e per ' + p.d + ' ms non svolge alcun lavoro utile.' : 'B richiede al kernel la sospensione fino alla liberazione del lock. Il kernel lo blocca, e assegna il core 1 ad altri thread, che eseguono per ' + p.d + ' ms.', { calc: spin ? 'core 1: ' + p.d + ' ms di attesa attiva' : 'core 1: ' + p.d + ' ms per altri', chiedi: { d: 'Chi può rilasciare il lock?', o: ['B, dopo un’attesa sufficiente', 'Soltanto A, che ne è il proprietario', 'Il kernel, allo scadere del time slice'], g: 1, no: 'Il lock è rilasciato dal thread che lo possiede, all’uscita dalla sezione critica.' } });
      P(2, 2, 'A rilascia', 'All’istante ' + p.d + ' ms A esce dalla sezione critica e rilascia il lock. ' + (spin ? 'B lo acquisisce allo stesso istante nel modello, che trascura la durata del controllo.' : p.r === 0 ? 'Il kernel risveglia B, che in questo modello riprende immediatamente, e acquisisce il lock.' : 'Il kernel risveglia B. Il ritorno in esecuzione richiede ' + p.r + ' ms: B acquisisce il lock a ' + c.presa + ' ms.'), { calc: 'B ottiene il lock a ' + c.presa + ' ms' });
      const confronto = p.r === 0
          ? 'Con ritardo nullo B otterrebbe il lock allo stesso istante in entrambe le modalità. La sospensione lascerebbe il core ad altri per ' + p.d + ' ms.'
          : 'Con il ciclo continuo B ottiene il lock a ' + p.d + ' ms. Con la sospensione lo ottiene a ' + (p.d + p.r) + ' ms e lascia il core ad altri per ' + p.d + ' ms.';
        P(3, 3, 'Il totale', 'B ha acquisito il lock dopo ' + c.presa + ' ms. Prima del rilascio ha usato ' + c.cpu + ' ms di CPU. ' + confronto, { calc: 'tempo ' + c.presa + ' ms · CPU ' + c.cpu + ' ms', esito: [c.cpu + ' ms di processore', ''] });
      return { passi, esito: c.cpu };
    }
  },
  bilancio: {
    regola: [
      'Un thread in attesa attiva consuma CPU nel ciclo di controllo. Un thread bloccato torna pronto al risveglio e deve poi ottenere un turno.',
      'La scelta dipende dal tempo che manca al rilascio, dalla possibilità per il proprietario di eseguire e dal costo di tenere occupato un core.'
    ],
    errori: [
      ['Impiegare l’attesa attiva per sezioni critiche lunghe.', 'Un core resta impegnato senza lavoro utile per l’intera durata.'],
      ['Impiegare l’attesa attiva su un solo core.', 'Il proprietario deve tornare in esecuzione per rilasciare il lock. Il ciclo occupa l’unico core finché il sistema non cambia thread.'],
      ['Considerare la sospensione priva di costo.', 'Il sistema deve gestire il blocco e il risveglio. Un thread tornato pronto può dover attendere la CPU.']
    ],
    saFare: ['Descrivere le due modalità di attesa di un lock.', 'Calcolare il processore consumato nell’attesa.', 'Confrontare il ritardo di acquisizione e il costo in tempo di CPU.'],
    esercizi: [
      { d: 'Un thread esegue senza interruzioni il ciclo di attesa fino al rilascio del lock dopo 6 ms. Quanti millisecondi di processore consuma nell’attesa?', segnaposto: 'Un numero', giuste: ['6', '6ms', 'sei'],
        ok: 'Nell’attesa attiva il thread esegue per tutta la durata: 6 ms.',
        diagnosi: [
          { se: ['0', '0ms'], msg: 'Zero sarebbe il consumo di un thread sospeso. In questo caso il thread è in attesa attiva.' },
          { se: ['12', '12ms'], msg: 'Il thread in attesa consuma soltanto il proprio core, per 6 ms.' }
        ],
        altro: 'Durante il ciclo continuo ogni millisecondo di attesa corrisponde a un millisecondo di CPU.',
        indizi: ['Il thread resta in esecuzione.', 'L’attesa dura 6 ms.', 'Consumo: 6 ms.'],
        svolgimento: ['Durata dell’attesa: 6 ms.', 'Processore consumato: 6 ms.'] },
      { d: 'Un thread si sospende in attesa di un lock, che è rilasciato dopo 6 ms. È l’unico in attesa e acquisisce il lock appena riprende, 2 ms dopo il rilascio. A quale istante il thread ottiene il lock, a partire dalla richiesta?', segnaposto: 'Un numero', giuste: ['8', '8ms', 'otto'],
        ok: '6 ms di attesa più 2 ms di risveglio.',
        diagnosi: [
          { se: ['6', '6ms'], msg: 'A 6 ms il lock è libero. Il thread deve ancora tornare in esecuzione.' },
          { se: ['2', '2ms'], msg: 'I 2 ms di ritardo decorrono dal rilascio.' }
        ],
        altro: 'Si aggiunga all’istante del rilascio il ritardo necessario per tornare in esecuzione.',
        indizi: ['Il lock si libera a 6 ms.', 'Il risveglio richiede 2 ms.', '6 + 2 = 8.'],
        svolgimento: ['Rilascio: 6 ms.', 'Risveglio: 2 ms.', 'Lock ottenuto: 8 ms.'] },
      { d: 'A rilascerà il lock fra 2 microsecondi. B è l’unico in attesa e dispone di un core dedicato. Con il ciclo continuo acquisisce il lock al rilascio. Se si sospende, riprende 5 microsecondi dopo il rilascio. Quale scelta riduce il tempo di attesa di B?', guida: 'Si scelga la risposta.', o: [
        { t: 'L’attesa attiva', ok: true, fb: 'B può acquisire il lock a 2 microsecondi, impegnando il proprio core per tutto l’intervallo.' },
        { t: 'La sospensione', fb: 'B risparmia tempo di CPU, ma ottiene il lock solo dopo 2 + 5 = 7 microsecondi.' },
        { t: 'È indifferente', fb: 'I due tempi sono 2 e 7 microsecondi.' }] }
    ]
  }
});
