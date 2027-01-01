'use strict';
SL.unita363 = (() => {
  // Programma della dispensa: mov rdx, 10; mov rax, 3; k nop; add rax, rdx; halt. Registri inizialmente a zero.
  const F5 = ['F', 'D', 'E', 'M', 'W'];
  const traccia = (k) => {
    const d = 4 + k, okRdx = d >= 6, okRax = d >= 7, rdx = okRdx ? 10 : 0, rax = okRax ? 3 : 0;
    const righe = [{ n: 'mov rdx, 10', da: 1, s: F5 }, { n: 'mov rax, 3', da: 2, s: F5 }];
    for (let j = 0; j < k; j++) righe.push({ n: 'nop', da: 3 + j, s: F5, st: 'off' });
    righe.push({ n: 'add rax, rdx', da: 3 + k, s: F5 }, { n: 'halt', da: 4 + k, s: F5 });
    return { d, okRdx, okRax, rdx, rax, ris: rax + rdx, righe, cicli: 8 + k };
  };
  return { traccia };
})();
SL.registra('3.6.3', {
  titolo: 'Dipendenze dei dati e istruzioni nop',
  obiettivo: 'Obiettivo: confrontare il ciclo di lettura degli operandi con quelli delle rispettive scritture e calcolare quante `nop` servono per ottenere la somma corretta.',
  concetti: [['conflitto', 'Lettura prima della scrittura'], ['bus', 'Il ciclo dopo la scrittura'], ['pipeline', 'Tre istruzioni intermedie']],
  filigrana: ['conflitto', 'bus', 'pipeline'],
  richiami: {
    carte: [
      { sim: 'conflitto', da: 'Dall’unità 3.5.3', t: 'La dipendenza dei dati', d: 'Quando un’istruzione usa il risultato di una precedente, la lettura deve restituire il valore prodotto da quella scrittura.' },
      { sim: 'register', da: 'Dall’unità 3.2.3', t: 'La scrittura al fronte', d: 'La porta di scrittura del banco aggiorna il registro al fronte che chiude il ciclo.' },
      { sim: 'tabella', da: 'Dall’unità 3.5.2', t: 'Il diagramma', d: 'Senza attese un’istruzione prelevata al ciclo c occupa D al ciclo c + 1 e W al ciclo c + 4.' }
    ],
    domanda: { d: 'Un’istruzione entra in F al ciclo 2 e avanza senza attese. In quale ciclo si trova nello stadio W?', o: [
      { t: 'Ciclo 6', ok: true, fb: 'F al ciclo 2, D al 3, E al 4, M al 5, W al 6.' },
      { t: 'Ciclo 5', fb: 'Gli stadi sono cinque: da F a W trascorrono quattro cicli, quindi 2 + 4 = 6.' },
      { t: 'Ciclo 7', fb: 'Lo stadio W è il quinto: 2 + 4 = 6.' }
    ] }
  },
  idea: {
    titolo: 'Il ciclo in cui un valore diviene leggibile',
    termini: ['regola delle tre istruzioni'],
    testo: [
      'Il programma `mov rdx, 10`, `mov rax, 3`, `add rax, rdx`, `halt` dovrebbe lasciare 13 in RAX. I registri valgono inizialmente zero. La CPU del caso di studio legge gli operandi dal banco in D e scrive i risultati alla fine di W. Nessun circuito inoltra i risultati prima della scrittura o ritarda automaticamente le letture.',
      'Il primo `mov` aggiorna RDX alla fine del ciclo 5, il secondo aggiorna RAX alla fine del 6. Senza attese `add` entra in F al ciclo 3 e legge entrambi i registri al ciclo 4. In E somma quindi 0 e 0. Le scritture successive dei due `mov` non cambiano gli operandi già acquisiti.',
      { fig: 'scena', w: 720, h: 252, titolo: 'Tre nop fra mov rax, 3 e add', nota: 'Al ciclo 7 add legge RAX = 3 e RDX = 10. Scrive 13 alla fine del ciclo 10. Con halt in W il programma termina al ciclo 11.', els:
        SL.pipe.diagramma('g', SL.unita363.traccia(3).righe, { x: 172, y: 4, passo: 49, cicli: 11, py: 31, h: 26, evid: 7 }) },
      'Con due `nop` dopo il secondo `mov`, la lettura cade al ciclo 6. A quel punto RDX vale 10 e RAX vale ancora 0. Una terza `nop` sposta la lettura al ciclo 7, il primo in cui sono disponibili sia 10 sia 3.',
      'La [[regola delle tre istruzioni]] deriva da questi tempi. Se chi scrive entra in F al ciclo c, il nuovo valore è leggibile dal ciclo c + 5. Chi legge può dunque entrare in F dal ciclo c + 4. Restano tre posti intermedi da occupare con istruzioni indipendenti o con `nop`.',
      'Ogni `nop` occupa un posto nella sequenza. Nello stesso ciclo gli altri stadi possono svolgere lavoro utile. Il vincolo di tre posti riguarda i dati trasferiti tramite il banco dei registri in questo modello. Per ZF, che si aggiorna in E, valgono i tempi dell’unità 3.6.2.'
    ]
  },
  esperimento: {
    faremo: [
      'L’esperimento riprende il programma del laboratorio 16 della dispensa. Il controllo varia da zero a tre il numero di `nop` fra `mov rax, 3` e `add rax, rdx`.',
      'Si confrontino le colonne in cui `add` legge gli operandi con due e con tre `nop`. Le due letture avvengono insieme, anche quando solo uno dei registri è aggiornato.'
    ],
    vedrai: [
      ['tabella', 'Il diagramma', 'Ogni riga segue un’istruzione da F a W. Le righe delle nop hanno la stessa durata delle altre.'],
      ['bus', 'Le letture', 'I primi due riquadri mostrano RDX e RAX nel ciclo di decodifica di add.'],
      ['bilancio', 'Il risultato', 'L’ultimo riquadro mostra il valore che add scrive in RAX.']
    ]
  },
  lab: {
    titolo: 'Quante nop servono',
    scena: { w: 860, h: 330 },
    atti: ['Il programma', 'La lettura di RDX', 'La lettura di RAX', 'Il risultato', 'La regola'],
    controlli: [
      { id: 'k', tipo: 'scelta', eti: 'Istruzioni nop', opzioni: [[0, 'nessuna'], [1, '1'], [2, '2'], [3, '3']], valore: 2 }
    ],
    nota: 'I registri partono da zero. D legge dal banco senza inoltro. Un dato scritto alla fine di W è disponibile dal ciclo successivo.',
    previsione: {
      domanda: (p) => 'Il programma è `mov rdx, 10`, `mov rax, 3`, ' + (p.k ? p.k + (p.k === 1 ? ' `nop`' : ' istruzioni `nop`') + ', ' : '') + '`add rax, rdx`, `halt`, con i registri inizialmente a zero. Quale valore scrive `add` in RAX?',
      opzioni: () => [[0, '0'], [3, '3'], [10, '10'], [13, '13']]
    },
    confronto: (pred, esito, p) => { const T = SL.unita363.traccia(p.k); return (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + pred + '.') + ' Al ciclo ' + T.d + ' `add` legge RAX = ' + T.rax + ' e RDX = ' + T.rdx + '. Scrive ' + esito + ' in RAX alla fine del ciclo ' + (T.d + 3) + '.'; },
    costruisci(p) {
      const el = SL.el, U = SL.unita363, passi = [], k = p.k, T = U.traccia(k), na = 2 + k;
      const quadro = (o) => {
        const els = [el.nota('t0', 20, 0, 'CICLO', 'mono')];
        const righe = T.righe.map((r, j) => (j === na ? Object.assign({}, r, { err: (o.fase >= 1 && !T.okRdx) || (o.fase >= 2 && !T.okRax) ? [T.d] : [] }) : r));
        SL.pipe.diagramma('d', righe, { x: 176, y: 0, passo: 58, cicli: T.cicli, py: 30, h: 24, evid: o.evid }).forEach((e) => els.push(e));
        const yb = 34 + T.righe.length * 30;
        els.push(el.box('b1', 20, yb, 264, 62, 'add legge RDX', o.fase >= 1 ? String(T.rdx) + (T.okRdx ? ' · aggiornato' : ' · valore precedente') : '·', o.fase === 1 ? (T.okRdx ? 'att' : 'err') : o.fase > 1 ? (T.okRdx ? 'on' : 'err') : '', { cls: 'stretta' }),
          el.box('b2', 298, yb, 264, 62, 'add legge RAX', o.fase >= 2 ? String(T.rax) + (T.okRax ? ' · aggiornato' : ' · valore precedente') : '·', o.fase === 2 ? (T.okRax ? 'att' : 'err') : o.fase > 2 ? (T.okRax ? 'on' : 'err') : '', { cls: 'stretta' }),
          el.box('b3', 576, yb, 264, 62, 'add scrive in RAX', o.fase >= 3 ? String(T.ris) : '·', o.fase >= 3 ? (T.ris === 13 ? 'att' : 'err') : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (o) => [['Istruzioni nop', String(k), 'a'], ['add in D', o.fase >= 1 ? 'ciclo ' + T.d : '·'], ['Risultato', o.fase >= 3 ? String(T.ris) : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o), els: quadro(o) }, extra));

      P({ fase: 0 }, 0, 'Il programma', 'I due `mov` occupano 10 byte ciascuno, a partire da 0x0. Ogni `nop` occupa un byte. Con ' + k + ' `nop`, F preleva `add` all’indirizzo ' + SL.isa.esa(20 + k) + ' al ciclo ' + (3 + k) + '. Due byte più avanti, a ' + SL.isa.esa(22 + k) + ', si trova `halt`.',
        { chiedi: { d: '`add` è prelevata al ciclo ' + (3 + k) + '. In quale ciclo legge i propri operandi nello stadio D?', o: [3 + k, 4 + k, 7 + k].map((c) => 'Ciclo ' + c), g: 1, no: 'Lo stadio D segue il prelievo di un ciclo: ' + (3 + k) + ' + 1 = ' + (4 + k) + '.' } });
      P({ fase: 1, evid: T.d }, 1, 'La lettura di RDX', 'Il primo `mov` scrive 10 in RDX alla fine del ciclo 5. Al ciclo ' + T.d + (T.okRdx ? ' `add` trova già il valore 10.' : ' `add` legge ancora 0.'),
        { calc: 'D di add: ciclo ' + T.d + ' · RDX = 10 dal ciclo 6', chiedi: { d: 'RAX riceve 3 alla fine del ciclo 6. Da quale ciclo è leggibile in D?', o: ['Ciclo 6', 'Ciclo 7', 'Ciclo 10'], g: 1, no: 'Un valore scritto in W è leggibile in D dal ciclo successivo: 6 + 1 = 7.' } });
      P({ fase: 2, evid: T.d }, 2, 'La lettura di RAX', 'Il secondo `mov` scrive 3 in RAX alla fine del ciclo 6. Al ciclo ' + T.d + ' `add` legge ' + T.rax + '.' + (k === 2 ? ' La lettura precede il fronte di scrittura dello stesso ciclo.' : k < 2 ? ' Il nuovo valore sarà disponibile fra ' + (3 - k) + ' cicli.' : ' Entrambi gli operandi sono aggiornati.'), { calc: 'RAX = 3 dal ciclo 7 · letto: ' + T.rax });
      P({ fase: 3 }, 3, T.ris === 13 ? 'Il risultato atteso' : 'La lettura anticipata', 'Al ciclo ' + (5 + k) + ' l’ALU calcola ' + T.rax + ' + ' + T.rdx + ' = ' + T.ris + '. `add` scrive il risultato in RAX alla fine del ciclo ' + (7 + k) + '. `halt` raggiunge W al ciclo ' + T.cicli + '.', { calc: 'RAX = ' + T.rax + ' + ' + T.rdx + ' = ' + T.ris });
      P({ fase: 3 }, 4, 'La regola delle tre istruzioni', 'Per RDX basta arrivare in D al ciclo 6. Per RAX occorre arrivarci almeno al ciclo 7. ' + (k === 3 ? 'Le tre `nop` soddisfano entrambi i vincoli. Il programma termina al ciclo 11.' : 'La lettura cade al ciclo ' + T.d + '. ' + (k === 2 ? 'Manca una `nop`.' : 'Mancano ' + (3 - k) + ' `nop`.') + ' Il ritardo necessario per RAX copre anche quello per RDX.'),
        { calc: 'nop presenti: ' + k + ' · minimo: 3', esito: ['risultato ' + T.ris, T.ris === 13 ? 'si' : 'no'] });
      return { passi, esito: T.ris };
    }
  },
  bilancio: {
    regola: [
      'Nel banco del caso di studio una scrittura alla fine di W è visibile in D dal ciclo successivo. I due prelievi devono distare almeno quattro cicli.',
      'Fra le due istruzioni servono almeno tre posti. Il numero di `nop` da aggiungere si ricava contando i posti ancora liberi dopo aver considerato tutti gli operandi.'
    ],
    errori: [
      ['Ritenere sufficiente che la scrittura avvenga nello stesso ciclo della lettura.', 'Il registro riceve il valore alla fine del ciclo di W. Nel medesimo ciclo D legge ancora il valore precedente.'],
      ['Sommare le attese calcolate per RDX e per RAX.', 'Le stesse tre nop ritardano entrambe le letture. La lettura può avvenire quando è disponibile anche l’ultimo operando.'],
      ['Estendere la regola a tutte le pipeline.', 'Altre CPU possono inoltrare i risultati o sospendere un’istruzione fino a quando i dati sono pronti.']
    ],
    saFare: ['Stabilire il ciclo in cui un’istruzione legge i propri operandi.', 'Verificare se un registro è già aggiornato in quel ciclo.', 'Calcolare il numero minimo di nop fra due istruzioni dipendenti.'],
    esercizi: [
      { d: 'RBX vale inizialmente zero. Fra `mov rbx, 7` e `add rcx, rbx` si trova un’istruzione indipendente. Qual è il numero minimo di `nop` da aggiungere affinché `add` legga RBX = 7?', segnaposto: 'Un numero', giuste: ['2', 'due'],
        ok: 'Occorrono tre istruzioni fra le due: una è già presente, e ne mancano due.',
        diagnosi: [
          { se: ['3', 'tre'], msg: 'Le istruzioni richieste fra le due sono tre, e una è già presente.' },
          { se: ['1', 'uno', 'una'], msg: 'Con una sola nop le istruzioni intermedie sono due. Ne occorrono tre.' },
          { se: ['0', 'zero', 'nessuna'], msg: 'Un’istruzione intermedia è insufficiente, poiché `add` sarebbe in D due cicli prima della lettura possibile.' }
        ],
        altro: 'Si contino i posti ancora liberi fra le due istruzioni dipendenti.',
        indizi: ['La regola richiede tre istruzioni fra quella che scrive e quella che legge.', 'Un’istruzione indipendente è già presente.', '3 − 1.'],
        svolgimento: ['Istruzioni richieste fra le due: 3.', 'Già presenti: 1.', 'nop da aggiungere: 3 − 1 = 2.'] },
      { d: 'Nel programma `mov rdx, 10`, `mov rax, 3`, `nop`, `add rax, rdx`, `halt`, con i registri a zero, quale valore scrive `add` in RAX?', guida: 'Si scelga la risposta.', o: [
        { t: '0', ok: true, fb: '`add` è in D al ciclo 5. I nuovi valori di RDX e RAX sono disponibili dai cicli 6 e 7 rispettivamente. Al ciclo 5 entrambi valgono ancora 0.' },
        { t: '10', fb: 'Con due nop `add` leggerebbe RDX aggiornato. Con una sola è in D al ciclo 5, prima che RDX sia leggibile.' },
        { t: '13', fb: 'Il risultato corretto richiede tre nop. Con una sola entrambi i registri sono letti prima dell’aggiornamento.' }] }
    ],
    sfida: ['cslez3_6_02_random_assembly', 'Abilitazione e controllo dei registri di pipeline']
  }
});
