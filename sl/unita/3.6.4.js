'use strict';
SL.unita364 = (() => {
  const TESTO = { load: '`mov rax, 0(rbx)`', uso: '`add rcx, rax`', ind: '`mov rdi, rsi`' };
  const NOME = { vicino: 'L · U · I', separa: 'L · I · U' };
  const F5 = ['F', 'D', 'E', 'M', 'W'];
  /* Il programma con le nop necessarie. Nell'ordine L, U, I ogni gruppo richiede tre nop fra L e U;
     nell'ordine L, I, U l'istruzione I ne sostituisce una, e ne bastano due. */
  const traccia = (ordine, g) => {
    const seq = [];
    for (let k = 1; k <= g; k++) {
      const x = g > 1 ? String(k) : '';
      if (ordine === 'vicino') seq.push('L' + x, 'nop', 'nop', 'nop', 'U' + x, 'I' + x);
      else seq.push('L' + x, 'I' + x, 'nop', 'nop', 'U' + x);
    }
    const righe = seq.map((n, j) => ({ n, da: j + 1, s: F5, st: n === 'nop' ? 'off' : '' }));
    const nop = seq.filter((n) => n === 'nop').length;
    return { righe, cicli: seq.length + 4, nop, utili: 3 * g, seq };
  };
  return { TESTO, NOME, traccia };
})();
SL.registra('3.6.4', {
  titolo: 'Traccia e conteggio dei cicli',
  obiettivo: 'Obiettivo: verificare se si può spostare un’istruzione fra una lettura in memoria e l’uso del dato, quindi contare le `nop` e i cicli nei due ordini.',
  concetti: [['tabella', 'La traccia ciclo per ciclo'], ['stallo', 'Le nop necessarie'], ['bilancio', 'I cicli risparmiati']],
  filigrana: ['tabella', 'stallo', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'conflitto', da: 'Dall’unità 3.6.3', t: 'La regola delle tre istruzioni', d: 'Senza inoltro né stalli, fra chi scrive un registro in W e chi usa quel valore in D servono almeno tre istruzioni intermedie.' },
      { sim: 'tabella', da: 'Dall’unità 3.3.3', t: 'La lettura dalla memoria', d: '`mov rA, D(rB)` legge in M una parola all’indirizzo R[rB] + D e la scrive in rA alla fine di W.' },
      { sim: 'bilancio', da: 'Dall’unità 3.5.4', t: 'Il conteggio dei cicli', d: 'Se la pipeline parte vuota e accetta un’istruzione per ciclo, N istruzioni, comprese le `nop`, richiedono N + 4 cicli per N positivo.' }
    ],
    domanda: { d: 'Fra la scrittura di un registro e l’uso del dato c’è un’istruzione indipendente. Senza inoltro né stalli, quante `nop` occorrono come minimo?', o: [
      { t: '2', ok: true, fb: 'Ne occorrono tre in tutto, e una è già presente.' },
      { t: '3', fb: 'Tre è il numero complessivo di istruzioni intermedie. Una è già presente.' },
      { t: '1', fb: 'Con una sola nop le istruzioni intermedie sarebbero due.' }
    ] }
  },
  idea: {
    titolo: 'Una nop sostituita da un’istruzione utile',
    termini: ['riordino'],
    testo: [
      'L’istruzione L (`mov rax, 0(rbx)`) legge una parola dalla memoria. U (`add rcx, rax`) la somma a RCX. I (`mov rdi, rsi`) copia RSI in RDI. Si assume che l’accesso alla memoria riesca e che i registri sorgente siano pronti all’inizio della sequenza.',
      'Se L entra in F al ciclo 1, legge la memoria al ciclo 4 e scrive RAX alla fine del 5. U deve leggere RAX al ciclo 6 o più tardi. Nell’ordine L, U, I, tre `nop` fra L e U spostano il prelievo di U al ciclo 5.',
      { fig: 'scena', w: 720, h: 220, titolo: 'L’ordine L, U, I: tre nop', nota: 'U è in D al ciclo 6, il ciclo che segue la scrittura di RAX. La sequenza occupa 10 cicli.', els: SL.pipe.diagramma('g', SL.unita364.traccia('vicino', 1).righe, { x: 116, y: 4, passo: 58, cicli: 10, py: 31, h: 26, evid: 6 }) },
      'Un [[riordino]] permette di collocare I fra L e U. Lo scambio di I con U conserva il risultato perché le due istruzioni operano su registri distinti e solo U modifica ZF. I lascia invariata la memoria. Con due `nop` dopo I, U si trova ancora in D al ciclo 6. Ora U è l’ultima istruzione e termina al ciclo 9.',
      'Se il gruppo si ripete, la seconda somma usa il valore di RCX calcolato dalla prima. U1 scrive alla fine del ciclo 9. U2 legge al ciclo 12 nell’ordine iniziale e all’11 dopo il riordino. Entrambe le letture sono sicure. Le scritture successive di RAX, RDI e ZF conservano il loro ordine. Il calcolo riguarda il tratto indicato, senza `halt` finale né istruzioni per un ciclo di programma.'
    ]
  },
  esperimento: {
    faremo: [
      'Il diagramma mostra uno o due gruppi consecutivi. I controlli cambiano il numero di gruppi e la posizione di I rispetto a U.',
      'A parità di gruppi si confrontino il ciclo di lettura di RAX per U1 e l’ultimo ciclo di W. Con due gruppi si verifichi anche quale valore di RCX legge U2.'
    ],
    vedrai: [
      ['tabella', 'La traccia', 'Le etichette delle righe distinguono L, U, I e le nop.'],
      ['conflitto', 'Il ciclo in esame', 'La colonna in evidenza individua la prima lettura di RAX da parte di U.'],
      ['bilancio', 'Il conteggio', 'I riquadri riportano istruzioni utili, nop e cicli complessivi.']
    ]
  },
  lab: {
    titolo: 'Tre istruzioni, due ordini',
    scena: { w: 860, h: 400 },
    atti: ['Il programma', 'La regola', 'La traccia intera', 'Il conteggio'],
    controlli: [
      { id: 'ordine', tipo: 'scelta', eti: 'Ordine', opzioni: [['vicino', 'L · U · I'], ['separa', 'L · I · U']], valore: 'vicino' },
      { id: 'g', tipo: 'scelta', eti: 'Ripetizioni del gruppo', opzioni: [[1, '1'], [2, '2']], valore: 1 }
    ],
    nota: 'Ogni gruppo comprende L, che legge in memoria, U, che usa il dato, e I, indipendente. Si contano solo le istruzioni mostrate, senza stalli aggiuntivi.',
    previsione: {
      domanda: (p) => 'La pipeline parte vuota. Il gruppo ' + SL.unita364.NOME[p.ordine].replace(/ · /g, ', ') + (p.g === 1 ? ' compare una volta.' : ' compare due volte di seguito.') + ' Con il minimo di `nop` necessario, in quale ciclo termina l’ultima istruzione?',
      opzioni: (p) => [3 * p.g + 4, 5 * p.g + 4, 6 * p.g + 4, 3 * p.g].sort((a, b) => a - b).map((v) => [v, v + ' cicli'])
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + pred + ' cicli.') + ' La sequenza richiede ' + esito + ' cicli. Ogni gruppo occupa ' + (p.ordine === 'vicino' ? 'sei posti, di cui tre per le `nop`.' : 'cinque posti, di cui due per le `nop`.') + ' I quattro cicli iniziali senza uscite si contano una volta sola.',
    costruisci(p) {
      const el = SL.el, U = SL.unita364, passi = [], T = U.traccia(p.ordine, p.g), vicino = p.ordine === 'vicino', altro = U.traccia(vicino ? 'separa' : 'vicino', p.g), s = p.g > 1 ? '1' : '';
      const passo = T.righe.length > 6 ? 40 : 56, nL = vicino ? 3 : 2, posU = T.seq.indexOf('U' + s), dU = posU + 2;
      const yb = 34 + T.righe.length * 24;
      const quadro = (o) => {
        const els = [el.nota('t0', 20, 0, 'CICLO', 'mono')];
        SL.pipe.diagramma('d', T.righe, { x: 110, y: 0, passo, cicli: T.cicli, py: 24, h: 20, fino: o.fino, evid: o.evid }).forEach((e) => els.push(e));
        els.push(el.box('b1', 20, yb, 264, 58, 'istruzioni utili', o.conti ? String(T.utili) : '·', o.conti ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 298, yb, 264, 58, 'nop', o.fino >= T.cicli ? String(T.nop) : '·', o.conti ? (T.nop ? 'err' : 'on') : o.fino >= T.cicli ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 576, yb, 264, 58, 'cicli', o.fino >= T.cicli ? String(T.cicli) : '·', o.conti ? 'att' : o.fino >= T.cicli ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (o) => [['Ordine', U.NOME[p.ordine], 'a'], ['Ciclo in esame', o.evid ? String(o.evid) : '·'], ['nop', o.fino >= T.cicli ? String(T.nop) : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o), els: quadro(o) }, extra));

      P({ fino: 1 }, 0, 'Il programma', 'L' + s + ' è ' + U.TESTO.load + '. U' + s + ' è ' + U.TESTO.uso + ', che impiega il dato letto in RAX. I' + s + ' è ' + U.TESTO.ind + ', indipendente dalle altre due. Entrano nell’ordine ' + U.NOME[p.ordine].replace(/ · /g, ', ') + '.',
        { chiedi: { d: 'L' + s + ' entra nello stadio F al ciclo 1. In quale ciclo RAX diviene leggibile nello stadio D?', o: ['Ciclo 4', 'Ciclo 5', 'Ciclo 6'], g: 2, no: 'L' + s + ' scrive RAX nello stadio W al ciclo 5, e il valore è leggibile in D dal ciclo successivo, il 6.' } });
      P({ fino: dU, evid: dU }, 1, 'La regola delle tre istruzioni', vicino ? 'U' + s + ' segue immediatamente L' + s + ': senza istruzioni intermedie sarebbe in D al ciclo 3, troppo presto. Occorrono tre `nop`, che portano U' + s + ' nello stadio D al ciclo 6.' : 'Fra L' + s + ' e U' + s + ' si trova I' + s + ', che occupa una delle tre posizioni richieste. Bastano due `nop`, e U' + s + ' è nello stadio D al ciclo 6.', { calc: nL + ' nop fra L' + s + ' e U' + s + ' · U' + s + ' in D al ciclo ' + dU });
      P({ fino: T.cicli }, 2, 'La traccia intera', p.g > 1 ? 'U1 scrive RCX alla fine del ciclo 9. L2 scrive RAX alla fine del ciclo ' + (vicino ? 11 : 10) + '. Al ciclo ' + (vicino ? 12 : 11) + ' U2 legge entrambi i registri aggiornati. Non occorrono altre `nop` fra i gruppi.' : 'U legge RAX al ciclo 6 e termina al ciclo 9. ' + (vicino ? 'I occupa W al ciclo 10 e conclude la sequenza.' : 'I è già uscita al ciclo 6. U conclude la sequenza.'), { calc: 'ultimo ciclo: ' + T.cicli });
      P({ fino: T.cicli, conti: true }, 3, 'Il conteggio', 'Entrano ' + T.utili + ' istruzioni utili e ' + T.nop + ' `nop`. Dopo l’ultimo prelievo restano quattro stadi da attraversare. Il totale è di ' + T.cicli + ' cicli. Con l’ordine ' + U.NOME[vicino ? 'separa' : 'vicino'].replace(/ · /g, ', ') + ' il totale sarebbe di ' + altro.cicli + ' cicli.', { calc: T.utili + ' + ' + T.nop + ' + 4 = ' + T.cicli + ' cicli' });
      P({ fino: T.cicli, conti: true }, 3, vicino ? 'Il riordino possibile' : 'Il riordino compiuto', 'I copia RSI in RDI senza toccare RAX, RCX o ZF. ' + (vicino ? 'Spostarla prima di U permetterebbe di eliminare' : 'La nuova posizione di I permette di eliminare') + ' una `nop` per gruppo. Il risparmio è di ' + (p.g === 1 ? 'un ciclo.' : 'due cicli.'),
        { calc: 'differenza: ' + Math.abs(altro.cicli - T.cicli) + (p.g === 1 ? ' ciclo' : ' cicli'), esito: [T.cicli + ' cicli · ' + T.nop + ' nop', vicino ? '' : 'si'] });
      return { passi, esito: T.cicli };
    }
  },
  bilancio: {
    regola: [
      'Fra la lettura in memoria e l’uso del registro servono tre istruzioni intermedie nel modello del corso. Ogni posto occupato da un’istruzione indipendente evita una `nop`.',
      'Prima di spostare un’istruzione si controllano letture e scritture di registri, memoria e flag. Con più gruppi si verificano anche le dipendenze fra gruppi consecutivi.'
    ],
    errori: [
      ['Ritenere che il riordino elimini lavoro.', 'Le istruzioni utili eseguite sono le medesime. Una nop è sostituita da un’istruzione che andava comunque eseguita.'],
      ['Guardare solo la dipendenza fra L e U.', 'Nel gruppo ripetuto U2 deve leggere anche il nuovo RCX prodotto da U1.'],
      ['Contare una nop come cinque cicli aggiuntivi.', 'La nop attraversa tutti gli stadi, sovrapposta alle altre istruzioni. Il tratto si allunga di un ciclo.']
    ],
    saFare: ['Inserire le nop richieste in una sequenza con dipendenze.', 'Contare cicli e nop di una sequenza.', 'Riconoscere quando un riordino è lecito.'],
    esercizi: [
      { d: 'Il gruppo L, U, I è ripetuto tre volte, con tre nop fra ogni L e il suo U, a partire dalla pipeline vuota. Quanti cicli occupa complessivamente?', segnaposto: 'Un numero', giuste: ['22', 'ventidue'],
        ok: 'Nove istruzioni utili, nove nop e 4 cicli di riempimento: 9 + 9 + 4 = 22.',
        diagnosi: [
          { se: ['13', 'tredici'], msg: 'Questo è il flusso senza nop. In quest’ordine ogni U richiede tre nop.' },
          { se: ['19', 'diciannove'], msg: 'Le nop sono tre per gruppo, e i gruppi sono tre.' },
          { se: ['18', 'diciotto'], msg: 'Mancano i 4 cicli di riempimento.' }
        ],
        altro: 'Si sommino le istruzioni utili, le nop e i 4 cicli di riempimento.',
        indizi: ['Le istruzioni utili sono 3 × 3 = 9.', 'Le nop sono 3 × 3 = 9.', '9 + 9 + 4.'],
        svolgimento: ['Istruzioni utili: 9.', 'nop: 9.', 'Totale: 9 + 9 + 4 = 22 cicli.'] },
      { d: 'Un tratto ripete tre volte il gruppo L, I, U con il minimo di `nop` richiesto e parte dalla pipeline vuota. Quanti cicli occupa?', segnaposto: 'Un numero', giuste: ['19', 'diciannove'],
        ok: 'Due nop per gruppo: 9 + 6 + 4 = 19 cicli.',
        diagnosi: [
          { se: ['22', 'ventidue'], msg: 'Questo è il conteggio dell’ordine L, U, I. Con I fra L e U basta una nop in meno per gruppo.' },
          { se: ['13', 'tredici'], msg: 'Questo è il flusso senza nop. I sostituisce una sola delle tre nop.' },
          { se: ['15', 'quindici'], msg: 'Mancano i 4 cicli di riempimento.' }
        ],
        altro: 'Si contino anche i quattro cicli iniziali senza uscite e due nop per gruppo.',
        indizi: ['Le istruzioni utili sono ancora 9.', 'Fra ogni L e il suo U è presente I: bastano due nop.', '9 + 6 + 4.'],
        svolgimento: ['Istruzioni utili: 9.', 'nop: 3 × 2 = 6.', 'Totale: 9 + 6 + 4 = 19 cicli.'] },
      { d: 'Le istruzioni utili di un programma sono, nell’ordine, `mov rax, 0(rbx)`, `add rcx, rax` e `sub rdx, rcx`. La `sub` può essere spostata fra le altre due per ridurre le nop?', guida: 'Si scelga la risposta.', o: [
        { t: 'No, perché sub deve leggere il valore di RCX prodotto da add', ok: true, fb: 'Anticipando `sub` si userebbe il vecchio RCX e si invertirebbe anche l’ordine degli aggiornamenti di ZF.' },
        { t: 'Sì, perché sub è indipendente dalla lettura in memoria', fb: 'Lo scambio riguarda anche `add`, che produce un operando di `sub`.' },
        { t: 'Sì, poiché due istruzioni aritmetiche possono sempre essere scambiate', fb: 'Lo scambio è lecito soltanto fra istruzioni indipendenti. In questo caso la seconda legge il risultato della prima.' }] }
    ],
    sfida: ['cslez3_6_04_random_assembly', 'Cronologia degli stadi e completamento']
  }
});
