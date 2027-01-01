'use strict';
SL.unita475 = (() => {
  const conto = (p) => { const irq = p.t + p.b, pronto = irq + 3, ripresa = pronto + p.s; return { irq, pronto, ripresa, int: p.b + 3 + p.s }; };
  // fase: 0 l'attesa · 1 l'ultimo byte · 2 la notifica · 3 il gestore · 4 la ripresa · 5 il conto
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conto(p), els = [], w4 = (o.w - 30) / 4, w3 = (o.w - 20) / 3;
    els.push(el.nota(pre + 't0', o.x, o.y, 'GLI ISTANTI · in microsecondi', 'mono'));
    [['ultimo byte', p.t, 1], ['interrupt', c.irq, 2], ['processo pronto', c.pronto, 3], ['ripresa', c.ripresa, 4]].forEach((r, k) => els.push(el.box(pre + 'i' + k, o.x + k * (w4 + 10), o.y + 24, w4, o.h, r[0], f >= r[2] ? r[1] + ' µs' : '·', f === r[2] ? 'att' : f > r[2] ? 'on' : '', { cls: 'stretta' })));
    els.push(el.nota(pre + 't1', o.x, o.y + 24 + o.h + 16, 'CHI FA CHE COSA', 'mono'));
    const y2 = o.y + 24 + o.h + 40;
    els.push(el.box(pre + 'a', o.x, y2, w3, o.h, 'il processo', f <= 2 ? 'sospeso' : f === 3 ? (p.s === 0 ? 'pronto, attesa nulla' : 'pronto') : 'in esecuzione', f === 3 ? 'zero' : f >= 4 ? 'att' : 'off', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + w3 + 10, y2, w3, o.h, 'processore', f <= 1 ? 'altro lavoro' : f === 2 ? 'gestore dell’interrupt' : f === 3 ? (p.s === 0 ? 'assegnazione immediata' : 'altro lavoro') : 'esegue il processo', f === 2 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + 2 * (w3 + 10), y2, w3, o.h, 'dispositivo', f === 0 ? 'trasferisce' : f === 1 ? 'dati trasferiti' : 'notifica inviata', f === 1 ? 'att' : f === 0 ? 'on' : 'off', { cls: 'stretta' }));
    return els;
  };
  return { conto, quadro };
})();
SL.registra('4.7.5', {
  titolo: 'Completamento e ritorno allo scheduling',
  obiettivo: 'Obiettivo: ricostruire gli eventi compresi fra l’arrivo dell’ultimo byte e l’istante in cui il processo che lo attendeva riprende l’esecuzione.',
  concetti: [['dispositivo', 'L’arrivo dei dati'], ['interrupt', 'La notifica al sistema'], ['process', 'Il ritorno del processo allo stato di pronto']],
  filigrana: ['process', 'interrupt', 'clock'],
  richiami: {
    carte: [
      { sim: 'process', da: 'Dall’unità 4.2.4', t: 'La chiamata bloccante', d: 'Una lettura bloccante può sospendere il processo se mancano i dati. Qui ogni processo ha un solo flusso di esecuzione.' },
      { sim: 'process', da: 'Dall’unità 4.2.4', t: 'Lo scheduler', d: 'Il componente del kernel che sceglie quale flusso pronto riceve la CPU.' },
      { sim: 'interrupt', da: 'Dall’unità 4.3.2', t: 'La richiesta di interruzione', d: 'La richiesta con cui un dispositivo avvisa la CPU di un evento. La consegna può richiedere tempo.' }
    ],
    domanda: { d: 'Prima di proseguire: il solo passaggio da sospeso a pronto garantisce che il processo sia in esecuzione?', o: [
      { t: 'No, attende che lo scheduler gli assegni il processore', ok: true, fb: 'Lo stato di pronto indica un processo in grado di eseguire. Il turno è stabilito dallo scheduler.' },
      { t: 'Sì, dall’istante in cui diviene pronto', fb: 'Lo scheduler può assegnare subito la CPU o scegliere prima un altro processo.' },
      { t: 'Sì, soltanto in modo kernel', fb: 'Un processo pronto non esegue alcuna istruzione finché non riceve il processore.' }
    ] }
  },
  idea: {
    titolo: 'Dall’arrivo dei dati al turno del processo',
    termini: ['interrupt di completamento'],
    testo: [
      'Un processo chiede una lettura bloccante e viene sospeso perché i dati non sono disponibili. Mentre il controller scrive nel buffer con il DMA, la CPU esegue un altro processo. Quando arriva l’ultimo byte, il controller ha finito di spostare i dati. Il kernel deve ancora verificare se la lettura è riuscita.',
      'Nell’esempio il dispositivo segnala la fine della lettura con un [[interrupt di completamento]]. La notifica può arrivare più tardi, per esempio se il dispositivo raggruppa più eventi. Il gestore del driver verifica l’esito, recupera il descrittore e rende disponibili alla CPU i dati del buffer. Con la lettura conclusa correttamente, il gestore risveglia il processo, che torna pronto. Lo scheduler decide quando assegnargli la CPU.',
      { fig: 'scena', w: 720, h: 196, titolo: 'Dall’ultimo byte alla ripresa', nota: 'Il processo torna pronto a 47 µs. Nei successivi 8 µs il processore è ancora impegnato in altro lavoro.', els: SL.unita475.quadro('g', { t: 40, b: 4, s: 8 }, 5, { x: 10, y: 0, w: 700, h: 54 }) },
      'Il tempo di notifica comprende l’intervallo dall’ultimo byte all’ingresso nel gestore. Con l’ultimo byte a 40 µs e una notifica che richiede 4 µs, il gestore inizia a 44 µs. Impiega 3 µs per completare il servizio. Il processo è quindi pronto a 47 µs e riprende a 55 µs, dopo altri 8 µs di attesa.',
      'La differenza 55 − 40 = 15 µs misura quanto il processo ha atteso dopo l’arrivo dei dati. Se lo scheduler gli assegnasse subito la CPU al risveglio, la ripresa avverrebbe a 47 µs. Resterebbero i 7 µs trascorsi prima del risveglio. Il modello trascura il costo del cambio di processo e del ritorno al programma.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgono l’istante di arrivo dell’ultimo byte, il tempo necessario alla notifica e l’attesa del turno dopo il risveglio. Il gestore impiega sempre 3 µs.',
      'Una notifica immediata porta l’ingresso nel gestore allo stesso istante dell’ultimo byte. Se anche l’attesa del turno è nulla, gli eventi del risveglio e della ripresa avvengono allo stesso istante. La simulazione mostra comunque i passaggi in ordine.'
    ],
    vedrai: [
      ['clock', 'Gli istanti', 'In alto: i quattro istanti, in microsecondi.'],
      ['process', 'Le attività dei componenti', 'In basso: lo stato del processo, l’occupazione del processore e il dispositivo.']
    ]
  },
  lab: {
    titolo: 'Dall’ultimo byte alla ripresa',
    scena: { w: 860, h: 200 },
    atti: ['L’attesa', 'La notifica', 'La ripresa'],
    controlli: [
      { id: 't', tipo: 'scelta', eti: 'Ultimo byte', opzioni: [[20, 'a 20 µs'], [40, 'a 40 µs']], valore: 40 },
      { id: 'b', tipo: 'scelta', eti: 'Ritardo della notifica', opzioni: [[0, '0 µs'], [4, '4 µs'], [12, '12 µs']], valore: 4 },
      { id: 's', tipo: 'scelta', eti: 'Attesa del turno', opzioni: [[0, '0 µs'], [8, '8 µs'], [20, '20 µs']], valore: 8 }
    ],
    nota: 'La notifica comprende la consegna alla CPU. Il gestore impiega 3 µs. I passi mostrano l’ordine degli eventi anche quando due istanti coincidono.',
    previsione: {
      domanda: (p) => 'L’ultimo byte arriva a ' + p.t + ' µs. Prima dell’ingresso nel gestore trascorrono ' + p.b + ' µs. Il gestore impiega 3 µs e il processo attende il proprio turno per ' + p.s + ' µs. Quanto tempo trascorre fra l’ultimo byte e la ripresa?',
      opzioni: (p) => Array.from(new Set([p.s, p.b + p.s, p.b + 3 + p.s, p.t + p.b + 3 + p.s])).sort((a, b) => a - b).map((v) => [v, v + ' µs'])
    },
    confronto: (pred, esito, p) => {
      const motivo = pred === esito ? 'La previsione è corretta.' : pred === p.t + esito ? 'La previsione indica l’istante della ripresa. Per ottenere la durata si sottrae l’istante di arrivo dell’ultimo byte.' : pred === p.s && p.b ? 'Prima del turno vanno contati la notifica e il lavoro del gestore.' : 'Mancano i 3 µs del gestore.';
      return 'La previsione indicava ' + pred + ' µs. Fra l’ultimo byte e la ripresa trascorrono ' + esito + ' µs. ' + motivo;
    },
    costruisci(p) {
      const U = SL.unita475, c = U.conto(p), passi = [];
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, h: 56 });
      const hud = (f) => [['Ultimo byte', f >= 1 ? p.t + ' µs' : '·', 'a'], ['Pronto', f >= 3 ? c.pronto + ' µs' : '·'], ['Ripresa', f >= 4 ? c.ripresa + ' µs' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'L’attesa', 'Il processo ha richiesto alcuni dati ed è sospeso. Il dispositivo li scrive nel buffer con il DMA. Il processore, libero dal trasferimento, esegue altre istruzioni.', {});
      P(1, 0, 'L’ultimo byte', 'All’istante ' + p.t + ' µs il controller scrive l’ultimo byte nel buffer. Il processo è ancora sospeso in attesa che il driver controlli l’esito.', { calc: 'ultimo byte: ' + p.t + ' µs' });
      P(2, 1, 'La notifica', (p.b === 0 ? 'La CPU riceve subito l’interrupt di completamento.' : 'Fra l’arrivo dell’ultimo byte e la consegna dell’interrupt passano ' + p.b + ' µs.') + ' A ' + c.irq + ' µs la CPU interrompe il lavoro in corso ed entra nel gestore.', { calc: p.t + ' + ' + p.b + ' = ' + c.irq + ' µs' });
      P(3, 1, 'Il risveglio', 'Il gestore verifica il buon esito della lettura, rende disponibili i dati e risveglia il processo. Impiega 3 µs. A ' + c.pronto + ' µs il processo è pronto.', { calc: c.irq + ' + 3 = ' + c.pronto + ' µs', chiedi: { d: 'Chi stabilisce se il processo appena risvegliato riceve subito la CPU?', o: ['Il controller DMA', 'Lo scheduler'], g: 1, no: 'Il controller ha concluso lo scambio dei dati. La scelta fra i processi pronti spetta al kernel.' } });
      P(4, 2, 'La ripresa', (p.s === 0 ? 'Lo scheduler assegna subito la CPU al processo. Il risveglio e la ripresa coincidono nel tempo.' : 'La CPU svolge altro lavoro per ' + p.s + ' µs prima di essere assegnata al processo.') + ' Il processo riprende a ' + c.ripresa + ' µs e può proseguire con i dati letti.', { calc: c.pronto + ' + ' + p.s + ' = ' + c.ripresa + ' µs' });
      P(5, 2, 'Il tempo trascorso', 'Dall’ultimo byte alla ripresa passano ' + c.ripresa + ' − ' + p.t + ' = ' + c.int + ' µs. Prima del risveglio trascorrono ' + (p.b + 3) + ' µs.' + (p.s === 0 ? ' Il processo riceve subito la CPU.' : ' L’attesa del turno aggiunge ' + p.s + ' µs.'), { calc: p.b + ' + 3 + ' + p.s + ' = ' + c.int + ' µs', esito: [c.int + ' µs', ''] });
      return { passi, esito: c.int };
    }
  },
  bilancio: {
    regola: [
      'Ripresa = istante dell’ultimo byte + ritardo della notifica + tempo del gestore + attesa dello scheduler.',
      'Per trovare la durata dopo l’ultimo byte si sottrae il suo istante di arrivo da quello della ripresa.'
    ],
    errori: [
      ['Collocare la ripresa del processo all’arrivo dell’ultimo byte.', 'In questa lettura bloccante il processo deve ancora essere risvegliato dal gestore.'],
      ['Considerare in esecuzione il processo appena risvegliato.', 'Il risveglio lo rende pronto, mentre il processore gli è assegnato dallo scheduler.'],
      ['Attribuire l’intero ritardo allo scheduler.', 'Una notifica immediata e un’attesa nulla lasciano comunque il tempo di servizio del gestore.']
    ],
    saFare: ['Porre in ordine ultimo byte, interrupt, risveglio e ripresa.', 'Calcolare l’istante della ripresa.', 'Separare la parte di ritardo dovuta allo scheduler.'],
    esercizi: [
      { d: 'L’ultimo byte di un trasferimento DMA giunge all’istante 60 µs. Il gestore inizia 5 µs dopo e impiega 3 µs a risvegliare il processo. Il processo attende altri 12 µs prima di ricevere la CPU. A quale istante riprende il processo, in microsecondi?', segnaposto: 'Un numero', giuste: ['80', '80µs', '80μs', '80us'],
        ok: '60 + 5 + 3 + 12 = 80 µs.',
        diagnosi: [
          { se: ['20', '20µs', '20μs', '20us'], msg: 'Questo è l’intervallo dopo l’ultimo byte. L’istante si conta dall’inizio: va sommato 60.' },
          { se: ['77', '77µs', '77μs', '77us'], msg: 'Mancano i 3 µs del gestore.' },
          { se: ['68', '68µs', '68μs', '68us'], msg: 'A 68 µs il processo è pronto, e attende quindi 12 µs il proprio turno.' }
        ],
        altro: 'Il valore è diverso. Si sommino all’istante dell’ultimo byte i tre ritardi.',
        indizi: ['Interrupt: 60 + 5 = 65 µs.', 'Processo pronto: 65 + 3 = 68 µs.', 'Ripresa: 68 + 12 = 80 µs.'],
        svolgimento: ['Interrupt: 65 µs.', 'Processo pronto: 68 µs.', 'Ripresa: 80 µs.'] },
      { d: 'L’ultimo byte arriva a 60 µs. La notifica richiede 5 µs, il gestore 3 µs e l’attesa del turno 12 µs. Quanti microsecondi trascorrono fra l’ultimo byte e la ripresa?', segnaposto: 'Un numero', giuste: ['20', '20µs', '20μs', '20us'],
        ok: '5 + 3 + 12 = 20 µs.',
        diagnosi: [
          { se: ['80', '80µs', '80μs', '80us'], msg: 'Questo è l’istante della ripresa. L’intervallo si conta dall’ultimo byte, a 60 µs.' },
          { se: ['17', '17µs', '17μs', '17us'], msg: 'Mancano i 3 µs del gestore.' },
          { se: ['12', '12µs', '12μs', '12us'], msg: 'Questa è la sola attesa dello scheduler, preceduta da notifica e gestore.' }
        ],
        altro: 'Il valore è diverso. Si sommino notifica, gestore e attesa dello scheduler.',
        indizi: ['Notifica: 5 µs.', 'Gestore: 3 µs.', '5 + 3 + 12 = 20.'],
        svolgimento: ['Notifica: 5 µs.', 'Gestore: 3 µs.', 'Scheduler: 12 µs.', 'Intervallo: 20 µs.'] },
      { d: 'Il gestore impiega 3 µs per risvegliare il processo e lo scheduler gli assegna subito la CPU. L’intervallo fra l’ultimo byte e la ripresa si annulla?', guida: 'Si scelga la risposta.', o: [
        { t: 'No, occorrono almeno i 3 µs del gestore', ok: true, fb: 'Si annulla soltanto l’attesa del turno. Anche con notifica immediata il gestore deve verificare l’esito.' },
        { t: 'Sì, il processo riprende all’arrivo dell’ultimo byte', fb: 'All’arrivo dell’ultimo byte il processo è ancora sospeso.' },
        { t: 'Sì, purché il trasferimento impieghi il DMA', fb: 'Il DMA sposta i dati. A risvegliare il processo è il gestore.' }] }
    ],
    sfida: ['cslez4_7_04_dma_04', 'Costo temporale e impegno della CPU']
  }
});
