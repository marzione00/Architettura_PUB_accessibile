'use strict';
SL.registra('3.1.5', {
  titolo: 'Tempi, costo e realizzazione fisica',
  obiettivo: 'Obiettivo: calcolare un limite al tempo di assestamento e individuare quali percorsi occorre accelerare per ridurlo.',
  concetti: [['clock', 'Ritardi in serie e in parallelo'], ['lente', 'Il cammino critico'], ['bilancio', 'Velocità e superficie']],
  filigrana: ['clock', 'gate', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'clock', da: 'Dall’unità 1.5.4', t: 'Il ritardo di propagazione', d: 'Dopo una variazione degli ingressi, l’uscita di una porta impiega un certo tempo per assestarsi.' },
      { sim: 'alu', da: 'Dall’unità 3.1.3', t: 'I riporti in serie', d: 'In un sommatore a propagazione il riporto di una colonna può dipendere da quello della colonna precedente.' },
      { sim: 'alu', da: 'Dall’unità 3.1.4', t: 'Rami in parallelo', d: 'Nell’ALU dell’unità 3.1.4 i rami lavorano in parallelo e il multiplexer seleziona un risultato.' }
    ],
    domanda: { d: 'Un segnale attraversa due porte in serie, la prima con un ritardo di 2 ns e la seconda di 3 ns. Qual è il ritardo complessivo nel caso peggiore?', o: [
      { t: '5 ns', ok: true, fb: 'Sul percorso in serie si sommano i ritardi delle due porte, 2 ns + 3 ns = 5 ns.' },
      { t: '3 ns', fb: 'Tre nanosecondi sono il ritardo della sola seconda porta, che deve prima attendere l’uscita della prima.' },
      { t: '2 ns', fb: 'Due nanosecondi coprono solo la prima porta. Per la seconda si devono considerare altri 3 ns.' }
    ] }
  },
  idea: {
    titolo: 'Il percorso più lento determina il tempo',
    termini: ['picosecondo', 'cammino critico', 'transistor'],
    testo: [
      'Il ritardo di propagazione indica entro quanto tempo l’uscita di una porta si stabilizza dopo che gli ingressi hanno assunto valori stabili. Per una particolare variazione il risultato può essere pronto prima, oppure rimanere invariato. Nell’esempio i ritardi si misurano in picosecondi. Un [[picosecondo]] (ps) equivale a un millesimo di nanosecondo.',
      'Si supponga che tutti gli ingressi siano stabili a partire dall’istante zero e si trascurino i ritardi dei collegamenti. Per ogni percorso fino all’uscita si sommano i ritardi delle porte in serie. Un percorso con la somma massima è un [[cammino critico]]. Quel massimo dà un limite superiore al tempo di assestamento.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Due rami in parallelo e una porta comune', nota: 'Per il percorso dalla AND alla OR si ottengono 30 + 20 = 50 ps. Per quello dalla XOR alla OR si ottengono 65 + 20 = 85 ps. Il limite è 85 ps.', els: [
        SL.el.box('a', 150, 6, 190, 56, 'AND', '30 ps', '', { cls: 'stretta' }), SL.el.box('x', 150, 86, 190, 56, 'XOR', '65 ps', 'att', { cls: 'stretta' }),
        SL.el.linea('i1', 40, 34, 150, 34, ''), SL.el.linea('i2', 40, 114, 150, 114, 'att'), SL.el.nota('n0', 10, 62, 'ingressi', 'mono minuta'),
        SL.el.box('o', 450, 42, 130, 64, 'OR', '20 ps', 'att', { cls: 'stretta' }), SL.el.linea('l1', 340, 34, 450, 62, ''), SL.el.linea('l2', 340, 114, 450, 86, 'att'),
        SL.el.linea('u', 580, 74, 640, 74, 'att'), SL.el.nota('n1', 650, 62, 'uscita', 'mono minuta', 'att')
      ] },
      'Se il ritardo della XOR scende da 65 a 30 ps, entrambi i percorsi richiedono al massimo 50 ps. A questo punto ridurre ancora il ritardo della sola XOR lascia il limite a 50 ps. Per abbassarlo occorre intervenire sulla OR comune o su entrambi i rami.',
      'Nel sommatore a propagazione il riporto entrante può influire sull’uscita dell’ultima colonna. Se in ogni colonna i bit dei due addendi sono diversi, ciascuna cella trasmette il riporto ricevuto. Su 64 bit il percorso dal riporto iniziale a quello finale attraversa 64 celle.',
      'Le porte logiche dei circuiti integrati si realizzano con [[transistor]] usati come interruttori. Accorciare un percorso può richiedere altre porte e collegamenti, che occupano spazio e influiscono sul consumo. Per confrontare due progetti occorre valutare il ritardo, l’area e l’energia richiesta nelle stesse condizioni di lavoro.'
    ]
  },
  esperimento: {
    faremo: [
      'Una AND e una XOR alimentano una OR. Si scelgono i ritardi massimi delle tre porte e si confrontano i due percorsi che portano all’uscita.',
      'Con XOR a 65 ps e OR a 20 ps si può aumentare il ritardo della AND da 30 a 50, poi a 65 e infine a 90 ps. Il confronto mostra quando la AND comincia a determinare il limite.'
    ],
    vedrai: [
      ['clock', 'L’asse del tempo', 'In alto: i picosecondi trascorsi dalla variazione degli ingressi.'],
      ['gate', 'Le tre barre', 'Al centro: una barra per porta, di lunghezza pari al suo ritardo. La barra della OR parte dal maggiore dei due ritardi.'],
      ['bilancio', 'Il conto', 'In basso: gli arrivi dei due rami e il tempo totale.']
    ]
  },
  lab: {
    titolo: 'Quando l’uscita è affidabile',
    scena: { w: 860, h: 310 },
    atti: ['La variazione degli ingressi', 'I due rami', 'La porta comune', 'Il cammino critico'],
    controlli: [
      { id: 'and', tipo: 'scelta', eti: 'Ritardo della AND', opzioni: [[30, '30 ps'], [50, '50 ps'], [65, '65 ps'], [90, '90 ps']], valore: 30 },
      { id: 'xor', tipo: 'scelta', eti: 'Ritardo della XOR', opzioni: [[65, '65 ps'], [40, '40 ps']], valore: 65 },
      { id: 'or', tipo: 'scelta', eti: 'Ritardo della OR', opzioni: [[20, '20 ps'], [35, '35 ps']], valore: 20 }
    ],
    nota: 'Le barre indicano gli intervalli usati per calcolare il limite. Gli ingressi sono stabili dal tempo zero. La linea verticale indica l’istante esaminato.',
    previsione: {
      domanda: (p) => 'I ritardi massimi della AND e della XOR in parallelo sono ' + p.and + ' ps e ' + p.xor + ' ps. La OR che ne riceve le uscite ha un ritardo di ' + p.or + ' ps. Qual è il ritardo complessivo nel caso peggiore?',
      opzioni: (p) => Array.from(new Set([Math.max(p.and, p.xor) + p.or, Math.min(p.and, p.xor) + p.or, p.and + p.xor + p.or, Math.max(p.and, p.xor)])).sort((a, b) => a - b).map((v) => [v, v + ' ps'])
    },
    confronto: (pred, esito, p) => 'Previsione ' + pred + ' ps. I due percorsi richiedono al massimo ' + (p.and + p.or) + ' ps e ' + (p.xor + p.or) + ' ps. ' +
      (p.and === p.xor ? 'Entrambi fissano il limite di ' : 'Il maggiore dei due tempi è ') + esito + ' ps.',
    costruisci(p) {
      const el = SL.el, passi = [], X0 = 150, K = 4.8, lento = Math.max(p.and, p.xor), veloce = Math.min(p.and, p.xor), tot = lento + p.or;
      const pari = p.and === p.xor, NL = p.and > p.xor ? 'AND' : 'XOR', NV = p.and > p.xor ? 'XOR' : 'AND';
      const quadro = (o) => {
        const t = o.t, els = [el.nota('t0', 20, 0, 'TEMPO, IN PS', 'mono')];
        for (let k = 0; k <= 140; k += 20) els.push(el.nota('k' + k, X0 + k * K - (k < 100 ? 8 : 12), 0, String(k), 'mono minuta'));
        els.push(el.nota('la', 20, 50, 'ramo AND', 'mono', o.fine && (pari || NL === 'AND') ? 'att' : ''), Object.assign(el.barra('ba', X0, 44, p.and * K, 30, Math.min(1, t / p.and)), o.fine && (pari || NL === 'AND') ? { st: 'err' } : null),
          el.nota('lx', 20, 108, 'ramo XOR', 'mono', o.fine && (pari || NL === 'XOR') ? 'att' : ''), Object.assign(el.barra('bx', X0, 102, p.xor * K, 30, Math.min(1, t / p.xor)), o.fine && (pari || NL === 'XOR') ? { st: 'err' } : null),
          el.nota('lo', 20, 166, 'porta OR', 'mono', o.fine ? 'att' : ''), Object.assign(el.barra('bo', X0 + lento * K, 160, p.or * K, 30, Math.max(0, Math.min(1, (t - lento) / p.or))), o.fine ? { st: 'err' } : null),
          el.linea('ora', X0 + t * K, 28, X0 + t * K, 200, 'att'));
        els.push(el.box('b1', 20, 222, 190, 76, 'arrivo della AND', t >= p.and ? p.and + ' ps' : '·', o.arr === 'pari' || o.arr === 'AND' ? 'att' : t >= p.and ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 222, 222, 190, 76, 'arrivo della XOR', t >= p.xor ? p.xor + ' ps' : '·', o.arr === 'pari' || o.arr === 'XOR' ? 'att' : t >= p.xor ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 424, 222, 210, 76, pari ? 'cammini critici' : 'cammino critico', o.fine ? (pari ? 'AND e XOR → OR' : NL + ' → OR') : '·', o.fine ? 'att' : '', { cls: 'stretta' }),
          el.box('b4', 646, 222, 200, 76, 'limite per l’uscita', t >= tot ? tot + ' ps' : '·', t >= tot ? 'att' : '', { cls: 'stretta' }));
        if (el.testo) {
          els.forEach(e => { e.desc = false; });
          els.push(el.testo('tempo', 'Istante esaminato, ' + t + ' ps. L’asse va da 0 a 140 ps con tacche ogni 20 ps.'),
            el.testo('rami', 'Le barre della AND e della XOR partono da 0 e terminano rispettivamente a ' + p.and + ' e ' + p.xor + ' ps.'),
            el.testo('stato', t < veloce ? 'Per entrambi i rami si è ancora entro il ritardo massimo.' :
              t < lento ? 'Il ramo ' + NV + ' è stabile. Per la ' + NL + ' resta un intervallo di ' + (lento - t) + ' ps.' :
              'Entrambi i rami sono stabili. La barra della OR va da ' + lento + ' a ' + tot + ' ps.' + (t >= tot ? ' L’uscita è stabile.' : '')));
          if (o.fine) els.push(el.testo('critici', pari ? 'I due cammini critici sono AND seguita da OR e XOR seguita da OR.' : 'Il cammino critico comprende ' + NL + ' e OR.'));
        }
        return els;
      };
      const hud = (t) => [['Tempo trascorso', t + ' ps', 'a'], [pari ? 'Rami più lenti' : 'Ramo più lento', t >= lento ? (pari ? 'AND e XOR' : NL) : '·'], ['Uscita stabile', t >= tot ? 'garantita' : 'da verificare', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.t), els: quadro(o) }, extra));

      P({ t: 0 }, 0, 'Gli ingressi sono stabili', 'Dal tempo zero gli ingressi rimangono fissi. La AND ha un ritardo massimo di ' + p.and + ' ps e la XOR di ' + p.xor + ' ps.',
        { chiedi: { d: 'Quale ramo ha il ritardo minore?', o: ['Il ramo AND', 'Il ramo XOR', 'I ritardi sono uguali'], g: pari ? 2 : p.and < p.xor ? 0 : 1,
          no: pari ? 'Entrambi i ritardi valgono ' + lento + ' ps.' : 'Il ramo ' + NV + ' ha un ritardo di ' + veloce + ' ps, inferiore a ' + lento + ' ps.' } });
      if (!pari) P({ t: veloce, arr: NV }, 1, 'Il ramo con il ritardo minore', 'A ' + veloce + ' ps il risultato della ' + NV + ' è stabile. Per la ' + NL + ' la garanzia vale da ' + lento + ' ps. La OR può aver già reagito a una variazione dei suoi ingressi.', { calc: NV + ' → ' + veloce + ' ps' });
      const opzioni = Array.from(new Set([lento, veloce + p.or, tot, p.and + p.xor + p.or])).sort((a, b) => a - b);
      P({ t: lento, arr: pari ? 'pari' : NL }, 1, 'Entrambi gli ingressi della OR sono stabili',
        (pari ? 'I rami hanno lo stesso ritardo massimo.' : 'Il ramo ' + NL + ' ha il ritardo maggiore.') + ' Dal tempo ' + lento + ' ps si può contare sul valore definitivo di entrambi gli ingressi della OR.',
        { calc: 'max(' + p.and + ', ' + p.xor + ') = ' + lento + ' ps', chiedi: { d: 'La OR ha un ritardo di ' + p.or + ' ps. Qual è il limite per l’uscita, misurato dal tempo zero?', o: opzioni.map(v => v + ' ps'), g: opzioni.indexOf(tot), no: 'Il ritardo della OR si aggiunge una sola volta. Il limite è ' + lento + ' + ' + p.or + ' = ' + tot + ' ps.' } });
      P({ t: tot }, 2, 'Il limite per l’uscita', 'Al ritardo massimo di ' + lento + ' ps dei due rami in parallelo si aggiungono ' + p.or + ' ps per la OR. Da ' + tot + ' ps il risultato è garantito. Per una particolare combinazione di ingressi potrebbe essersi stabilizzato prima.', { calc: lento + ' + ' + p.or + ' = ' + tot + ' ps' });
      P({ t: tot, fine: true }, 3, pari ? 'Due cammini critici' : 'Il cammino critico',
        pari ? 'Entrambi i percorsi hanno un ritardo massimo di ' + tot + ' ps. Accelerando un solo ramo rimarrebbe invariato il ritardo dell’altro. Una OR più rapida ridurrebbe invece il ritardo di entrambi.' :
          'Il percorso critico attraversa la ' + NL + ' e la OR. Il ramo ' + NV + ' ha un margine di ' + (lento - veloce) + ' ps. Una riduzione del suo ritardo lascerebbe il limite a ' + tot + ' ps.',
        { calc: 'AND → OR = ' + (p.and + p.or) + ' ps, XOR → OR = ' + (p.xor + p.or) + ' ps', esito: [tot + ' ps', 'si'] });
      return { passi, esito: tot };
    }
  },
  bilancio: {
    regola: [
      'Nel modello con ritardi massimi si sommano i ritardi delle porte lungo ogni percorso. Il massimo tra le somme è il limite per l’uscita. Ogni percorso che raggiunge quel massimo è critico.',
      'Per ridurre il limite occorre ridurre il ritardo di tutti i cammini critici. Il confronto tra circuiti deve tenere conto anche di area ed energia.'
    ],
    errori: [
      ['Sommare i ritardi di tutti i rami.', 'Per due rami in parallelo si prende il massimo fra i due ritardi. Se i ritardi sono uguali, si conta una sola volta il valore comune.'],
      ['Arrestare il calcolo all’arrivo del ramo più lento.', 'Al ritardo massimo dei rami si aggiunge quello della porta comune.'],
      ['Ottimizzare una porta esterna al cammino critico.', 'La riduzione del ritardo della AND da 30 a 10 ps, con una XOR da 65 ps sull’altro ramo, lascia il totale invariato.']
    ],
    saFare: ['Sommare i ritardi lungo un percorso e scegliere il maggiore fra rami paralleli.', 'Individuare il cammino critico di un circuito a pochi rami.', 'Spiegare perché il sommatore a propagazione rallenta al crescere della larghezza.'],
    esercizi: [
      { d: 'Una AND da 40 ps e una XOR da 55 ps operano in parallelo e forniscono i risultati a una OR da 25 ps. Con ingressi stabili dal tempo zero, qual è il ritardo massimo in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste: ['80', '80ps'],
        ok: 'Il ramo più lento arriva dopo 55 ps, e la OR aggiunge 25 ps.',
        diagnosi: [
          { se: ['120', '120ps'], msg: '120 ps è la somma dei tre ritardi. I due rami operano contemporaneamente, e conta soltanto il più lento.' },
          { se: ['65', '65ps'], msg: '65 ps è il limite del percorso dalla AND alla OR. Occorre confrontarlo con il limite del percorso dalla XOR alla OR.' },
          { se: ['55', '55ps'], msg: 'Questo è l’arrivo del ramo più lento. Manca il ritardo della OR.' }
        ],
        altro: 'Si prenda il maggiore fra i ritardi dei due rami e si aggiunga quello della OR.',
        indizi: ['I due rami operano in parallelo.', 'Il più lento arriva dopo 55 ps.', '55 + 25.'],
        svolgimento: ['Arrivi: 40 ps e 55 ps.', 'Il più lento: 55 ps.', 'Uscita affidabile: 55 + 25 = 80 ps.'] },
      { d: 'In un sommatore a propagazione di riporto ogni cella impiega 30 ps per produrre il proprio riporto. Nel caso peggiore, dopo quanti picosecondi è disponibile il riporto finale di un sommatore a 8 bit?', segnaposto: 'Un numero di picosecondi', giuste: ['240', '240ps'],
        ok: 'Nel caso peggiore il riporto attraversa tutte le otto celle, una dopo l’altra: 8 × 30 = 240 ps.',
        diagnosi: [
          { se: ['30', '30ps'], msg: 'Trenta picosecondi sono sufficienti a una sola cella. Nel caso peggiore ciascuna deve attendere il riporto della precedente.' },
          { se: ['210', '210ps'], msg: 'Le celle da attraversare sono otto, dalla colonna 0 alla colonna 7.' },
          { se: ['38', '38ps'], msg: 'Le celle operano in serie, e i loro ritardi si sommano: otto volte 30 ps.' }
        ],
        altro: 'Le celle sono in serie, quindi i loro ritardi si sommano.',
        indizi: ['Il riporto finale esce dall’ottava cella.', 'Nel caso peggiore ogni cella attende la precedente.', '8 × 30.'],
        svolgimento: ['Celle in serie: 8.', 'Ritardo di ciascuna: 30 ps.', 'Cammino critico: 8 × 30 = 240 ps.'] }
    ]
  }
});
