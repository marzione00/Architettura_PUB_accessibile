'use strict';
SL.registra('1.5.2', {
  titolo: 'Dalla tabella di verità al circuito',
  obiettivo: 'Obiettivo: ricavare da una tabella di verità un circuito di AND, OR e NOT e verificarne l’uscita per ogni combinazione degli ingressi.',
  concetti: [['tabella', 'Tabella'], ['porta', 'Una AND per riga'], ['mux', 'La OR finale']],
  filigrana: ['tabella', 'porta', 'mux'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 1.5.1', t: 'La tabella di verità', d: 'Riporta l’uscita di una funzione per ogni combinazione degli ingressi. Con due ingressi ha quattro righe.' },
      { sim: 'porta', da: 'Dall’unità 1.5.1', t: 'AND, OR, NOT', d: 'La AND vale 1 quando tutti gli ingressi valgono 1, la OR quando almeno uno vale 1. La NOT inverte il proprio ingresso.' },
      { sim: 'porta', da: 'Dall’unità 1.5.1', t: 'Le porte in cascata', d: 'L’uscita di una porta può costituire l’ingresso di un’altra. Il circuito si risolve seguendo il verso del segnale.' }
    ],
    domanda: { d: 'Prima di proseguire: una porta AND riceve A e l’uscita di una NOT applicata a B. Con quali ingressi dà 1?', o: [
      { t: 'A = 1, B = 1', fb: 'La NOT trasforma B = 1 in 0, e una AND con un ingresso a 0 dà 0.' },
      { t: 'A = 1, B = 0', ok: true, fb: 'La NOT trasforma B = 0 in 1. La AND riceve 1 e 1.' },
      { t: 'A = 0, B = 0', fb: 'Con A = 0 la AND dà 0, qualunque valore giunga dall’altro ingresso.' }
    ] }
  },
  idea: {
    titolo: 'Una porta AND per ogni riga vera',
    termini: ['sintesi di un circuito'],
    testo: [
      'Nel progetto di un circuito si parte spesso dalla tabella di verità. Per esempio, una spia deve accendersi quando due tasti sono in posizioni diverse. Le righe da riconoscere sono 01 e 10, quelle in cui la XOR vale 1.',
      'Per riconoscere 10 si collega A direttamente a una AND e si fa passare B attraverso una NOT. Solo nella riga 10 la AND riceve due 1. Per riconoscere 01 si scambiano i ruoli di A e B.',
      'Lo stesso criterio vale per una riga di qualsiasi lunghezza. Ogni ingresso che deve valere 0 attraversa una NOT. Gli altri arrivano direttamente alla AND. Con tre o più ingressi la AND richiede che tutti valgano 1. Si può anche collegare in cascata una serie di AND a due ingressi.',
      'La [[sintesi di un circuito|sintesi]] ricava un circuito dalla funzione richiesta. Nel metodo qui descritto si costruisce un riconoscitore per ogni riga con uscita 1. Se i riconoscitori sono più di uno, una OR ne combina le uscite. Basta che uno si attivi per ottenere 1.',
      { fig: 'scena', w: 700, h: 150, titolo: 'La XOR ottenuta per sintesi', nota: 'Il primo riconoscitore si attiva nella riga 01, il secondo nella riga 10. La OR li unisce.', els: [
        SL.el.box('m1', 10, 8, 330, 58, 'riconosce A = 0, B = 1', 'NOT A AND B', 'on', { cls: 'stretta' }),
        SL.el.box('m2', 10, 84, 330, 58, 'riconosce A = 1, B = 0', 'A AND NOT B', 'on', { cls: 'stretta' }),
        SL.el.linea('l1', 340, 37, 460, 75, 'on'), SL.el.linea('l2', 340, 113, 460, 75, 'on'),
        SL.el.box('or', 460, 44, 230, 62, 'porta OR', 'Y', 'att', { sim: 'porta', riga: true })] },
      'Con una sola riga vera basta il suo riconoscitore. Se la tabella contiene solo zeri nella colonna di uscita, si può collegare Y a un livello fisso 0 o calcolare `A AND NOT A`. Per ottenere sempre 1 basta un livello fisso 1 oppure `A OR NOT A`. Con un solo ingresso ciascuna riga si riconosce direttamente con A o con NOT A.',
      'AND, OR e NOT formano quindi un insieme funzionalmente completo. Il numero di porte dipende dal progetto. Nella sintesi della NAND, per esempio, le righe 00, 01 e 10 richiedono in totale quattro inversioni. Se si distribuiscono i segnali NOT A e NOT B a più porte, bastano due NOT. Con una AND seguita da una NOT il circuito si riduce a due porte in tutto. Il Modulo III studia queste semplificazioni.'
    ]
  },
  esperimento: {
    faremo: [
      'L’esperimento considera una funzione di due ingressi descritta a parole. Si esaminano le quattro righe della relativa tabella e, per ogni riga che deve dare 1, si costruisce il riconoscitore.',
      'Si confronta poi l’uscita del circuito con il valore previsto dalla tabella per ciascuna delle quattro combinazioni.'
    ],
    vedrai: [
      ['tabella', 'La tabella richiesta', 'A sinistra: per ogni combinazione di A e B, l’uscita che il circuito deve fornire.'],
      ['porta', 'I riconoscitori', 'Al centro: una AND per ogni riga vera, con le NOT necessarie.'],
      ['mux', 'L’uscita Y', 'A destra compare la OR, il collegamento diretto o il valore costante.']
    ]
  },
  lab: {
    titolo: 'Costruzione di un circuito da una tabella',
    scena: { w: 860, h: 356 },
    atti: ['La tabella richiesta', 'I riconoscitori', 'L’uscita', 'La prova'],
    nota: 'Ogni riconoscitore ha le proprie NOT. Due inversioni dello stesso ingresso contano come due porte.',
    controlli: [{ id: 'f', tipo: 'scelta', eti: 'Condizione per Y = 1', opzioni: [['diversi', 'A e B diversi'], ['almeno', 'Almeno un 1'], ['uguali', 'A e B uguali'], ['soloA', 'Solo A a 1'], ['mai', 'Almeno uno 0'], ['zero', 'Mai'], ['uno', 'Sempre']], valore: 'diversi' }],
    previsione: {
      domanda: (p) => 'Con Y = ' + ({ diversi: 'A XOR B', almeno: 'A OR B', uguali: 'NOT (A XOR B)', soloA: 'A AND NOT B', mai: 'A NAND B', zero: '0', uno: '1' })[p.f] + ', quante NOT usa la costruzione con una AND per riga vera e senza condividere le inversioni?',
      opzioni: () => [0, 1, 2, 3, 4]
    },
    confronto: (pred, esito) => 'Porte NOT previste: ' + pred + '. Porte costruite: ' + esito + '. ' + (pred === esito ? 'Il conteggio conferma la previsione.' : 'Si contino gli zeri negli ingressi delle sole righe vere. Ciascuno richiede una NOT nel suo riconoscitore.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      const Y = { diversi: [0, 1, 1, 0], almeno: [0, 1, 1, 1], uguali: [1, 0, 0, 1], soloA: [0, 0, 1, 0], mai: [1, 1, 1, 0], zero: [0, 0, 0, 0], uno: [1, 1, 1, 1] }[p.f];
      const porte = Y.map((_, r) => ({ negaA: !(r & 2), negaB: !(r & 1) }));
      const termine = (r) => (porte[r].negaA ? 'NOT A' : 'A') + ' AND ' + (porte[r].negaB ? 'NOT B' : 'B');
      const riconosce = (r, a, b) => (porte[r].negaA ? 1 - a : a) & (porte[r].negaB ? 1 - b : b);
      const nNot = (r) => Number(porte[r].negaA) + Number(porte[r].negaB);
      const vere = [0, 1, 2, 3].filter((r) => Y[r]);
      const fatti = [];           // righe per cui il riconoscitore è già costruito
      let conNot = 0, orPronta = false;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 40, 0, 'LA TABELLA VOLUTA', 'mono'), el.nota('t2', 270, 0, 'I RICONOSCITORI', 'mono')];
        for (let r = 0; r < 4; r++) {
          const v = [(r >> 1) & 1, r & 1, Y[r]];
          v.forEach((x, c) => els.push(el.cella('t' + r + c, 40 + c * 56, 50 + r * 50, 48, 40, String(x), o.riga === r ? 'att' : c === 2 && x ? 'on' : 'zero', { piccola: true, so: r === 0 ? ['A', 'B', 'Y'][c] : null })));
        }
        fatti.forEach((r, k) => {
          const scatta = o.prova != null && o.prova.includes(r);
          els.push(el.box('m' + r, 270, 30 + k * 82, 300, 66, 'riconosce A = ' + ((r >> 1) & 1) + ', B = ' + (r & 1), o.bozza === r ? '· AND ·' : termine(r), o.nuovo === r ? 'att' : scatta ? 'on' : o.prova != null ? 'off' : '', { cls: 'stretta' }));
          if (orPronta) els.push(el.linea('l' + r, 570, 63 + k * 82, 650, vere.length > 1 ? 145 : 63, scatta ? 'on' : ''));
        });
        if (orPronta) els.push(el.box('or', 650, vere.length > 1 ? 112 : 30, 180, 66, vere.length > 1 ? 'porta OR' : vere.length ? 'uscita diretta' : 'livello fisso', o.prova != null ? 'Y = ' + (o.y) : 'Y', o.or ? 'att' : o.prova != null ? (o.y ? 'on' : 'zero') : '', { sim: 'porta', riga: true }));
        return els;
      };
      const hud = () => [['Righe vere', vere.length, 'a'], ['Porte AND', fatti.length], ['Porte NOT', conNot, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const domanda = (r) => ({ d: 'La riga A = ' + ((r >> 1) & 1) + ', B = ' + (r & 1) + ' deve dare 1. Quale ingresso deve attraversare una NOT affinché la AND riconosca esattamente questa riga?', o: ['A', 'B', 'Nessuno', 'Entrambi'], g: [3, 0, 1, 2][r], no: 'Attraversano la NOT gli ingressi che nella riga valgono 0. In tal modo tutti gli ingressi della AND valgono 1 in questa riga, e in nessun’altra.' });

      P({}, 0, 'La funzione da realizzare', 'Righe con Y = 1: ' + vere.length + '. ' +
        (vere.length ? 'A ciascuna corrisponde un riconoscitore.' : 'L’uscita resta a 0 per tutti gli ingressi.'),
        vere.length ? {} : { chiedi: { d: 'Quanti riconoscitori servono per la tabella con Y sempre a 0?', o: ['0', '1', '4'], g: 0, no: 'Si costruiscono riconoscitori solo per le righe con Y = 1.' } });
      for (let r = 0; r < 4; r++) {
        const a = (r >> 1) & 1, b = r & 1;
        if (!Y[r]) { P({ riga: r }, 1, 'Riga ' + a + b + ': uscita 0', 'La riga ' + a + b + ' richiede Y = 0. Si passa oltre senza aggiungere una AND.', { calc: 'riga ' + a + b + ' → nessuna AND' }); continue; }
        fatti.push(r);
        P({ riga: r, nuovo: r, bozza: r }, 1, 'Riga ' + a + b + ': occorre un riconoscitore', 'In questa riga il circuito deve dare 1. Si predispone una porta AND a due ingressi, che dovrà attivarsi soltanto con A = ' + a + ' e B = ' + b + '.', { chiedi: domanda(r) });
        conNot += nNot(r);
        P({ riga: r, nuovo: r }, 1, 'Il riconoscitore ' + termine(r), (nNot(r) === 0 ? 'Entrambi gli ingressi valgono 1 in questa riga, ed entrano quindi nella AND senza modifiche.' : nNot(r) === 2 ? 'Entrambi gli ingressi valgono 0 in questa riga, e attraversano quindi entrambi una NOT.' : 'L’ingresso ' + (a ? 'B' : 'A') + ' vale 0 in questa riga e attraversa una NOT. L’ingresso ' + (a ? 'A' : 'B') + ' vale 1 ed entra direttamente.') + ' La porta si attiva in questa riga e in nessun’altra.', { calc: termine(r) + ' · NOT impiegate finora: ' + conNot });
      }
      orPronta = true;
      if (!vere.length) P({ or: true }, 2, 'Uscita costante', 'Un collegamento al livello 0 realizza la funzione richiesta.', { calc: 'Y = 0' });
      else P({ or: true }, 2, vere.length > 1 ? 'La OR unisce i riconoscitori' : 'Un solo riconoscitore', vere.length > 1
        ? 'La OR riceve le uscite dei ' + vere.length + ' riconoscitori. Y vale 1 quando se ne attiva almeno uno.' + (vere.length === 4 ? ' Qui ogni combinazione attiva un riconoscitore. Un collegamento al livello 1 darebbe lo stesso risultato.' : '')
        : 'La tabella ha una sola riga vera, e il riconoscitore costituisce quindi l’intero circuito: la sua uscita è Y, senza necessità di una OR.', { calc: 'Y = ' + vere.map(termine).map((t) => (vere.length > 1 ? '(' + t + ')' : t)).join(' OR ') });
      for (let r = 0; r < 4; r++) {
        const a = (r >> 1) & 1, b = r & 1;
        const attivi = fatti.filter((k) => riconosce(k, a, b));
        const y = Number(attivi.length > 0), corretto = y === Y[r];
        P({ riga: r, prova: attivi, y }, 3, 'Collaudo con A = ' + a + ', B = ' + b,
          (attivi.length ? 'Si attiva ' + attivi.map(termine).join(', ') + '.' : fatti.length ? 'Nessun riconoscitore si attiva.' : 'Il collegamento mantiene Y a 0.') +
          ' Il circuito fornisce ' + y + (corretto ? ', come richiesto dalla tabella.' : ', mentre la tabella richiede ' + Y[r] + '.'),
          { calc: 'A = ' + a + ', B = ' + b + ' → Y = ' + y, esito: corretto ? ['come la tabella', 'si'] : ['uscita diversa', 'no'] });
      }
      return { passi, esito: conNot };
    }
  },
  bilancio: {
    regola: [
      'Per ogni riga in cui l’uscita deve valere 1 si costruisce una AND che riconosce soltanto quella riga: gli ingressi che vi valgono 0 la raggiungono attraverso una NOT.',
      'Più riconoscitori si collegano a una OR. Un solo riconoscitore fornisce direttamente Y. Se nessuna riga è vera, basta un’uscita fissa a 0.'
    ],
    errori: [
      ['Costruire riconoscitori per le righe false.', 'Le righe con uscita 0 non richiedono porte. È sufficiente che in tali righe nessun riconoscitore si attivi.'],
      ['Porre la NOT sugli ingressi a 1.', 'Attraversano la NOT gli ingressi che nella riga valgono 0, poiché la AND richiede tutti gli ingressi a 1.'],
      ['Unire i riconoscitori con una AND.', 'Due riconoscitori di righe diverse non si attivano mai contemporaneamente. Per unirli occorre la OR.']
    ],
    saFare: ['Scrivere la AND che riconosce una riga della tabella.', 'Costruire per sintesi il circuito di una funzione.', 'Verificare il circuito su tutte le combinazioni.'],
    esercizi: [
      { d: 'Una funzione ha tre ingressi, A, B e C. Quale espressione riconosce la sola riga A = 0, B = 1, C = 1?', guida: 'Si scelga la risposta.', o: [
        { t: 'A AND NOT B AND NOT C', fb: 'Le NOT sono collocate in modo errato. Vanno poste sugli ingressi che nella riga valgono 0, e in questo caso l’unico è A.' },
        { t: 'NOT A AND B AND C', ok: true, fb: 'A vale 0 e attraversa la NOT. B e C valgono 1 ed entrano direttamente.' },
        { t: 'NOT A OR B OR C', fb: 'Una OR si attiverebbe in molte righe. Un riconoscitore deve attivarsi in una sola, e impiega per questo la AND.' }] },
      { d: 'La tabella di una funzione di tre ingressi ha uscita 1 in cinque righe. Quante AND a tre ingressi si usano con una porta per ogni riga vera?', segnaposto: 'Un numero', giuste: ['5', 'cinque'],
        ok: 'Una AND per ogni riga vera.',
        diagnosi: [
          { se: ['8', 'otto'], msg: 'Otto sono tutte le righe della tabella. I riconoscitori occorrono soltanto per le righe con uscita 1.' },
          { se: ['3', 'tre'], msg: 'Tre è il numero degli ingressi. Le AND sono tante quante le righe vere.' }
        ],
        altro: 'Il numero è diverso. Ogni riga con uscita 1 riceve un riconoscitore, e ogni riconoscitore è una AND.',
        indizi: ['Le righe con uscita 0 non richiedono porte.', 'Ogni riga con uscita 1 ha la propria AND.', 'Le righe vere sono cinque.'],
        svolgimento: ['Righe vere: 5.', 'Una AND per riga vera.', 'Porte AND: 5, unite da una OR.'] }
    ],
    sfida: ['lez05_05_truth_table_rows', 'Costruire una tabella di verità']
  }
});
