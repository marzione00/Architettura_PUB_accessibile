'use strict';
SL.unita564 = (() => {
  const esito = (p) => (p.pol === 'lettori' ? p.k : 0);
  const traccia = (p) => {
    const T = [], lett = p.pol === 'lettori', nuovi = []; for (let j = 2; j <= p.k + 1; j++) nuovi.push('L' + j);
    let attivi = ['L1'], coda = [], sorpassi = 0, scrive = false;
    const S = (atto, titolo, testo, acc, extra) => T.push(Object.assign({ atto, titolo, testo, attivi: attivi.slice(), coda: coda.slice(), sorpassi, scrive, acc }, extra ? { extra } : {}));
    S(0, 'L1 sta leggendo', 'Il lettore L1 sta consultando i dati. Nessun thread è in attesa.', 'a', { calc: 'lettori attivi 1' });
    coda.push('S');
    S(1, 'S richiede la scrittura', 'Lo scrittore S richiede l’accesso. L1 sta leggendo, quindi S deve attendere la fine della lettura.', 'c', { calc: 'S in attesa', chiedi: { d: 'L1 sta leggendo. S può entrare immediatamente a scrivere?', o: ['No, una scrittura esclude ogni altro accesso', 'Sì, lettura e scrittura sono compatibili'], g: 0, no: 'Durante una modifica un lettore potrebbe osservare una versione parziale dei dati.' } });
    if (lett) {
      nuovi.forEach((L, j) => {
        attivi.push(L); sorpassi++;
        S(1, L + ' entra', L + ' trova ' + attivi[0] + ' ancora in lettura. Con la precedenza ai lettori può iniziare a leggere anche se S è già in attesa.', 'as', { calc: 'lettori attivi ' + attivi.length + ' · sorpassi ' + sorpassi });
        const esce = attivi.shift();
        S(1, esce + ' esce', esce + ' termina la lettura. Poiché ' + L + ' sta ancora leggendo, S deve attendere.', 'a', { calc: 'lettori attivi 1' });
      });
      const ultimoL = attivi.shift(); coda = []; scrive = true; attivi = ['S'];
      S(2, ultimoL + ' esce · S entra', ultimoL + ' termina la lettura e il numero dei lettori attivi scende a zero. S ottiene l’accesso esclusivo.', 'aw', { calc: 'lettori attivi 0 · S scrive' });
      S(3, p.k ? 'Il turno di S dopo l’ultima lettura' : 'S entra dopo L1', p.k ? (p.k === 1 ? 'L2 ha preceduto S.' : 'I tre nuovi lettori hanno preceduto S.') + ' S entra quando termina l’ultima lettura. Se prima di ogni uscita entrasse sempre un altro lettore, S continuerebbe ad attendere.' : 'Nessun lettore è arrivato dopo S. Appena L1 ha terminato, S ha potuto scrivere.', 's', { esito: [p.k + (p.k === 1 ? ' sorpasso' : ' sorpassi'), ''] });
    } else {
      nuovi.forEach((L) => { coda.push(L); S(1, L + ' si accoda', 'S è già in coda. Anche se ' + L + ' potrebbe leggere insieme a L1, deve attendere il proprio turno.', 'c', { calc: 'in attesa: ' + coda.join(', ') }); });
      attivi = ['S']; coda.shift(); scrive = true;
      S(2, 'L1 esce · S entra', 'L1 termina la lettura. S è in testa alla coda e ottiene l’accesso esclusivo.', 'aw', { calc: 'lettori attivi 0 · S scrive' });
      if (p.k) { attivi = coda.slice(); coda = []; scrive = false; }
      if (p.k) S(2, 'S esce · ' + (p.k === 1 ? 'entra L2' : 'entrano i lettori'), 'S ha terminato la scrittura. ' + (p.k === 1 ? 'L2, che era in attesa, entra e legge i dati aggiornati.' : 'I lettori in coda sono consecutivi, e le loro letture sono compatibili: entrano tutti insieme.'), 'ac', { calc: 'lettori attivi ' + attivi.length });
      S(3, 'Nessun sorpasso', 'S ha potuto scrivere appena L1 ha concluso la lettura. ' + (p.k === 0 ? 'Nessun nuovo lettore ha chiesto di entrare.' : p.k === 1 ? 'L2 ha atteso il turno di S anche se avrebbe potuto leggere insieme a L1.' : 'L2, L3 e L4 hanno atteso il turno di S anche se avrebbero potuto leggere insieme a L1.'), 's', { esito: ['0 sorpassi', ''] });
    }
    return T;
  };
  const quadro = (pre, s, o) => {
    const el = SL.el, w2 = (o.w - 10) / 2, w3 = (o.w - 20) / 3, a = (c) => s.acc.indexOf(c) >= 0, lettori = s.scrive ? 0 : s.attivi.length;
    return [
      el.box(pre + 'c', o.x, o.y, w2, 54, 'in attesa · ordine di arrivo', s.coda.length ? s.coda.join(', ') : 'nessuno', a('c') ? 'att' : s.coda.length ? 'zero' : 'on', { cls: 'stretta' }),
      el.box(pre + 'a', o.x + w2 + 10, o.y, w2, 54, 'accedono ai dati', s.attivi.length ? s.attivi.join(', ') : 'nessuno', a('a') ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'l', o.x, o.y + 64, w3, 54, 'lettori attivi', String(lettori), a('a') && !s.scrive ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'w', o.x + w3 + 10, o.y + 64, w3, 54, 'scrittore attivo', s.scrive ? 'S' : 'nessuno', a('w') ? 'att' : s.scrive ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 's', o.x + 2 * (w3 + 10), o.y + 64, w3, 54, 'sorpassi subiti da S', String(s.sorpassi), a('s') ? 'att' : 'on', { cls: 'stretta' })
    ];
  };
  return { esito, traccia, quadro };
})();
SL.registra('5.6.4', {
  titolo: 'Lettori e scrittori: sicurezza e politica di ammissione',
  obiettivo: 'Obiettivo: distinguere gli accessi compatibili e contare quanti lettori possono precedere uno scrittore già in attesa con due diverse politiche di ammissione.',
  concetti: [['tabella', 'Più lettori insieme, un solo scrittore'], ['coda', 'L’ammissione fra più richieste in attesa'], ['clock', 'Un’attesa priva di limite']],
  filigrana: ['tabella', 'coda', 'clock'],
  richiami: {
    carte: [
      { sim: 'lucchetto', da: 'Dall’unità 5.5.2', t: 'La mutua esclusione', d: 'Un thread per volta nella sezione critica.' },
      { sim: 'coda', da: 'Dall’unità 4.5.3', t: 'L’ordine di arrivo', d: 'Il servizio secondo l’ordine di arrivo delle richieste.' },
      { sim: 'clock', da: 'Dall’unità 5.3.4', t: 'Le attese senza limite', d: 'Se lo scheduler sceglie sempre altri lavori, un lavoro pronto può attendere indefinitamente.' }
    ],
    domanda: { d: 'Prima di proseguire: due thread leggono lo stesso dato e nessun thread lo modifica. Queste due letture possono interferire fra loro?', o: [
      { t: 'No, entrambe lasciano invariato il dato', ok: true, fb: 'Le due letture possono procedere insieme senza modificare il dato.' },
      { t: 'Sì, sempre', fb: 'Due letture lasciano invariato il dato, e l’ordine in cui avvengono è indifferente.' },
      { t: 'Sì, se i thread sono su core diversi', fb: 'Il numero dei core è irrilevante: senza scritture nessun esito dipende dall’ordine.' }
    ] }
  },
  idea: {
    titolo: 'Letture condivise, scrittura esclusiva',
    termini: ['lettori e scrittori', 'politica di ammissione', 'starvation'],
    testo: [
      'Due thread consultano una tabella di prezzi. Possono leggere insieme finché nessuno modifica la tabella. Se un terzo thread aggiorna due righe, chi legge fra le due modifiche rischia di trovare un prezzo nuovo e uno vecchio. Proteggere ogni consultazione e ogni aggiornamento con lo stesso mutex risolve il problema, a costo di eseguire in successione anche le letture.',
      'Nello schema [[lettori e scrittori]] più lettori possono consultare la tabella insieme. Uno scrittore deve invece avere accesso esclusivo per l’intero aggiornamento. Queste regole di compatibilità impediscono di osservare un aggiornamento a metà, purché tutti rispettino il protocollo.',
      'La soluzione della dispensa usa il contatore numreaders, inizialmente a 0, e due semafori binari, mutex e r_w, entrambi a 1. Ogni scrittore esegue down(r_w) prima di scrivere e up(r_w) alla fine. Ogni lettore incrementa numreaders sotto mutex. Solo chi lo porta da 0 a 1 esegue down(r_w) per il gruppo. Se uno scrittore sta scrivendo, il primo lettore attende trattenendo mutex. Gli altri lettori si fermano su mutex, mentre lo scrittore può terminare senza richiederlo.',
      'Ottenuto il permesso per il gruppo, il primo lettore rilascia mutex e legge. Anche i successivi rilasciano mutex prima di leggere. All’uscita ogni lettore decrementa numreaders sotto mutex. Chi lo porta da 1 a 0 esegue up(r_w) prima di rilasciare mutex. Il primo e l’ultimo lettore possono essere diversi. Per questo r_w è un semaforo che può essere rilasciato da un altro thread, a differenza di un mutex con proprietario.',
      'L1 sta leggendo quando lo scrittore S chiede di entrare. S deve aspettare. Poi arriva L2, che potrebbe leggere insieme a L1. A decidere se ammettere L2 subito o dopo S è la [[politica di ammissione]].',
      { fig: 'scena', w: 720, h: 126, titolo: 'Precedenza ai lettori: L1 è uscito e S attende ancora', nota: 'L2 è entrato mentre L1 leggeva, dopo la richiesta di S. Finché un lettore è all’interno, lo scrittore resta in attesa.', els: SL.unita564.quadro('g', SL.unita564.traccia({ pol: 'lettori', k: 1 })[3], { x: 10, y: 4, w: 700 }) },
      'La soluzione con numreaders dà la precedenza ai lettori. L2 entra prima dell’uscita di L1 e il contatore passa da 1 a 2. Quando L1 esce, torna a 1. Se prima dell’uscita di L2 entra L3 e la sequenza continua senza interruzione, nessuno esegue up(r_w). S attende indefinitamente mentre i lettori avanzano. Questa è la [[starvation]]. Una traccia con tre sorpassi mostra come può iniziare, ma da sola descrive solo un ritardo finito.',
      'Una politica alternativa ammette le richieste in ordine di arrivo. Uno scrittore in testa entra da solo appena i dati sono liberi. Se in testa ci sono più lettori consecutivi, entrano insieme fino al primo scrittore in coda. Nell’esempio L2 aspetta dietro S. Se L1 termina e il sistema serve la coda, S entra prima di ogni nuovo lettore. Il numero dei sorpassi è zero. Per dare un limite in secondi servirebbero anche informazioni sulla durata delle letture e sullo scheduling.'
    ]
  },
  esperimento: {
    faremo: [
      'L1 sta leggendo quando S chiede di scrivere. Con la precedenza ai lettori ogni nuovo lettore arriva prima che il precedente finisca. Con l’ordine di arrivo tutte le nuove richieste si accodano durante la lettura di L1.',
      'Il contatore dei sorpassi considera solo i lettori arrivati dopo S e ammessi prima di lui. L1 è escluso dal conteggio.'
    ],
    vedrai: [
      ['coda', 'La coda e l’accesso', 'In alto: a sinistra i thread in attesa, nell’ordine di arrivo. A destra i thread che accedono ai dati.'],
      ['clock', 'I conteggi', 'In basso: i lettori attivi, lo scrittore attivo e i sorpassi subiti da S.']
    ]
  },
  lab: {
    titolo: 'Il turno dello scrittore S',
    scena: { w: 860, h: 130 },
    atti: ['L’inizio', 'Gli arrivi', 'Il turno di S', 'Il bilancio'],
    controlli: [
      { id: 'pol', tipo: 'scelta', eti: 'Politica di ammissione', opzioni: [['lettori', 'precedenza ai lettori'], ['arrivo', 'ordine di arrivo']], valore: 'lettori' },
      { id: 'k', tipo: 'scelta', eti: 'Lettori che giungono dopo S', opzioni: [[0, '0'], [1, '1'], [3, '3']], valore: 3 }
    ],
    nota: 'Ogni nuovo lettore arriva mentre una lettura è ancora in corso. L1 è già presente quando arriva S e quindi non lo sorpassa.',
    previsione: {
      domanda: (p) => 'L1 sta leggendo quando S chiede di scrivere. ' + (p.k === 0 ? 'Non arrivano altri lettori.' : p.k === 1 ? 'L2 arriva prima che L1 finisca.' : 'Arrivano L2, L3 e L4. Ciascuno trova ancora almeno un lettore attivo.') + ' Si applica ' + (p.pol === 'lettori' ? 'la precedenza ai lettori' : 'l’ordine di arrivo') + '. Quanti lettori arrivati dopo S entrano prima di lui?',
      opzioni: () => [0, 1, 3].map((v) => [v, String(v)])
    },
    confronto: (pred, esito, p) => 'Sorpassi previsti: ' + pred + '. Sorpassi osservati: ' + esito + '. ' + (!p.k ? 'L1 leggeva già quando S è arrivato e nessun altro ha chiesto di leggere.' : p.pol === 'lettori' ? 'Ogni nuovo lettore trova una lettura in corso e può entrare subito.' : 'Chi arriva dopo S attende che S abbia finito.'),
    costruisci(p) {
      const U = SL.unita564, T = U.traccia(p);
      const passi = T.map((s) => Object.assign({ atto: s.atto, titolo: s.titolo, testo: s.testo, hud: [['In attesa', s.coda.length ? s.coda.join(', ') : 'nessuno'], ['Accedono', s.attivi.length ? s.attivi.join(', ') : 'nessuno', 'a'], ['Sorpassi', String(s.sorpassi), 'c']], els: U.quadro('b', s, { x: 20, y: 4, w: 820 }) }, s.extra || {}));
      return { passi, esito: U.esito(p) };
    }
  },
  bilancio: {
    regola: [
      'Più lettori possono accedere insieme. Uno scrittore ha bisogno di accesso esclusivo.',
      'La precedenza ai lettori permette sorpassi senza limite. Con l’ordine di arrivo chi si accoda dopo lo scrittore deve attenderne l’uscita.'
    ],
    errori: [
      ['Confondere sicurezza ed equità.', 'Una politica può garantire dati coerenti e lasciare uno scrittore in attesa senza limite.'],
      ['Scambiare la starvation per un deadlock.', 'Nella starvation il sistema prosegue il lavoro, e un thread è preceduto indefinitamente. Nel deadlock nessuno dei thread coinvolti può più proseguire.'],
      ['Credere che un mutex ordinario consenta letture simultanee.', 'Le letture, che potrebbero procedere insieme, sarebbero eseguite in successione.']
    ],
    saFare: ['Stabilire se due accessi sono compatibili.', 'Seguire la coda e gli accessi sotto una politica data.', 'Riconoscere un’attesa priva di limite.'],
    esercizi: [
      { d: 'Con la precedenza ai lettori, uno scrittore attende mentre un lettore legge. Giungono altri 5 lettori, ciascuno prima dell’uscita del precedente. Quanti lettori accedono complessivamente ai dati prima dello scrittore?', segnaposto: 'Un numero', giuste: ['6', 'sei'],
        ok: 'Il lettore già all’interno, più i cinque giunti dopo: 6.',
        diagnosi: [
          { se: ['5', 'cinque'], msg: 'Va contato anche il lettore che stava già leggendo.' },
          { se: ['1', 'uno'], msg: 'Con la precedenza ai lettori ogni nuovo lettore entra immediatamente, prima dello scrittore.' },
          { se: ['0', 'zero'], msg: 'Un lettore sta già leggendo, e gli altri vi si uniscono.' }
        ],
        altro: 'Il numero è diverso. Si sommino il lettore già all’interno e quelli che entrano prima dello scrittore.',
        indizi: ['Un lettore è già all’interno.', 'Ogni nuovo lettore trova una lettura in corso, ed entra.', '1 + 5 = 6.'],
        svolgimento: ['Lettore iniziale: 1.', 'Lettori giunti dopo: 5.', 'Totale prima dello scrittore: 6.'] },
      { d: 'Quali accessi alla stessa tabella possono avvenire insieme nel modello lettori e scrittori?', guida: 'Si scelga la risposta.', o: [
        { t: 'Due letture', ok: true, fb: 'Nessuna delle due modifica i dati.' },
        { t: 'Una lettura e una scrittura', fb: 'Il lettore potrebbe osservare i dati durante la modifica.' },
        { t: 'Due scritture', fb: 'Le due modifiche potrebbero intercalarsi, come gli incrementi dell’unità 5.5.1.' }] },
      { d: 'La coda ammette in ordine di arrivo un solo scrittore o tutti i lettori consecutivi in testa. L1 sta leggendo. Giungono nell’ordine S1, L2, L3, S2. Escono prima L1 e quindi S1. Quanti thread accedono ai dati immediatamente dopo l’uscita di S1?', segnaposto: 'Un numero', giuste: ['2', 'due'],
        ok: 'L2 e L3 sono lettori consecutivi nella coda, ed entrano insieme. S2 attende.',
        diagnosi: [
          { se: ['3', 'tre'], msg: 'S2 è uno scrittore, e uno scrittore entra soltanto in modo esclusivo.' },
          { se: ['1', 'uno'], msg: 'L2 e L3 sono due lettori consecutivi, e possono entrare insieme.' }
        ],
        altro: 'Il numero è diverso. Si scriva la coda dopo l’uscita di S1 e si ammettano tutti i lettori che precedono lo scrittore successivo.',
        indizi: ['Dopo l’uscita di S1 la coda è L2, L3, S2.', 'L2 e L3 sono compatibili fra loro.', 'Entrano in 2.'],
        svolgimento: ['Coda: L2, L3, S2.', 'Entrano: L2 e L3.', 'Resta in attesa: S2.'] }
    ],
    sfida: ['cslez5_6_04_classical_sync', 'Accesso di lettori e scrittori']
  }
});
