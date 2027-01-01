'use strict';
SL.unita573 = (() => {
  const PROC = [{ n: 'A', ha: [1, 0], max: [2, 2] }, { n: 'B', ha: [1, 1], max: [2, 1] }, { n: 'C', ha: [1, 0], max: [1, 2] }];
  const bisogno = (q) => [q.max[0] - q.ha[0], q.max[1] - q.ha[1]];
  const c2 = (v) => '(' + v[0] + ',' + v[1] + ')';
  // Prima si controllano i massimi. La prova lavora su una copia, anche quando si simula una concessione.
  const prova = (a, b, modo) => {
    const totale = PROC.reduce(([x, y], q) => [x + q.ha[0], y + q.ha[1]], [a, b]);
    const proc = PROC.map(q => ({ ...q, ha: q.ha.slice() }));
    const seq = [], passi = [], iniziale = { totale, proc, seq, passi, disp: [a, b], sicuro: null };
    const invalidi = proc.filter(q => q.max.some((m, j) => m > totale[j])).map(q => q.n);
    if (invalidi.length) return { ...iniziale, invalidi, esito: 'dati' };
    let disp = [a, b];
    if (modo === 'domanda') {
      // A richiede (1,0), entro il suo bisogno iniziale (1,2).
      if (!a) return { ...iniziale, esito: 'manca' };
      proc[0].ha[0]++;
      disp[0]--;
    }
    while (seq.length < proc.length) {
      const scartati = [];
      const chi = proc.find(q => {
        if (seq.includes(q.n)) return false;
        if (bisogno(q).every((v, j) => v <= disp[j])) return true;
        scartati.push(q);
        return false;
      });
      const dopo = chi ? disp.map((v, j) => v + chi.ha[j]) : disp;
      passi.push({ chi: chi || null, prima: disp, dopo, scartati });
      if (!chi) break;
      disp = dopo;
      seq.push(chi.n);
    }
    const sicuro = seq.length === proc.length;
    return { totale, proc, seq, passi, sicuro, disp, esito: sicuro ? 'si' : 'no' };
  };
  // fatti: nomi completati · mostra: 0 senza bisogni, 1 con bisogni · acc: processo in esame · fermi: processi esclusi
  const quadro = (pre, s, o) => {
    const el = SL.el, els = [], cw = o.cw, passo = cw + 8, x0 = o.x + 44;
    (s.proc || PROC).forEach((q, r) => {
      const y = o.y + 22 + r * 44, fatto = s.fatti.indexOf(q.n) >= 0, sotto = s.acc === q.n, fermo = s.fermi && s.fermi.indexOf(q.n) >= 0, st = fatto ? '' : sotto ? 'att' : fermo ? 'err' : 'on';
      els.push(el.nota(pre + 'n' + r, o.x + 6, y + 4, q.n, 'forte', sotto ? 'att' : ''));
      els.push(el.cella(pre + 'h' + r, x0, y, cw, 34, fatto ? '(0,0)' : c2(q.ha), st, Object.assign({ piccola: true }, r === 0 ? { so: 'in uso' } : {})));
      els.push(el.cella(pre + 'm' + r, x0 + passo, y, cw, 34, c2(q.max), st, Object.assign({ piccola: true }, r === 0 ? { so: 'massimo' } : {})));
      els.push(el.cella(pre + 'b' + r, x0 + 2 * passo, y, cw, 34, fatto ? '·' : s.mostra ? c2(bisogno(q)) : '', s.mostra ? st : '', Object.assign({ piccola: true }, r === 0 ? { so: 'bisogno' } : {})));
      els.push(el.cella(pre + 's' + r, x0 + 3 * passo, y, cw + 20, 34, fatto ? 'finito' : fermo ? (s.invalido ? 'limite' : 'resta') : '', fatto ? 'on' : fermo ? 'err' : '', Object.assign({ piccola: true }, r === 0 ? { so: 'esito' } : {})));
    });
    const xr = x0 + 4 * passo + 36, wr = o.x + o.w - xr;
    els.push(el.box(pre + 'd', xr, o.y, wr, 46, 'disponibile (X,Y)', c2(s.disp), s.accD ? 'att' : 'on', { cls: 'stretta' }));
    els.push(el.box(pre + 'q', xr, o.y + 54, wr, 46, 'sequenza', s.fatti.length ? s.fatti.join(' → ') : '·', s.fatti.length ? 'on' : '', { cls: 'stretta' }));
    els.push(el.box(pre + 'v', xr, o.y + 108, wr, 46, 'verifica', s.conf || '·', s.conf ? (s.confNo ? 'err' : 'att') : '', { cls: 'stretta' }));
    return els;
  };
  return { PROC, bisogno, c2, prova, quadro };
})();
SL.registra('5.7.3', {
  titolo: 'Evitamento e sequenze sicure di completamento',
  obiettivo: 'Obiettivo: calcolare i bisogni residui, verificare una concessione simulata e distinguere i dati incompatibili da uno stato insicuro o da un blocco già in corso.',
  concetti: [['bilancio', 'Massimo dichiarato meno posseduto'], ['riproduci', 'Una sequenza in cui tutti terminano'], ['scudo', 'Sicuro, oppure senza garanzia']],
  filigrana: ['bilancio', 'scudo', 'tabella'],
  richiami: {
    carte: [
      { sim: 'stallo', da: 'Dall’unità 5.7.1', t: 'La riduzione del grafo', d: 'Si simula la fine di un processo che può proseguire e si aggiornano le disponibilità prima di esaminare le altre richieste.' },
      { sim: 'tabella', da: 'Dall’unità 5.7.1', t: 'Le istanze', d: 'Una risorsa può esistere in più esemplari equivalenti.' },
      { sim: 'scudo', da: 'Dall’unità 5.7.2', t: 'La prevenzione', d: 'Una regola fissa, valida sempre, che rende impossibile una delle quattro condizioni.' }
    ],
    domanda: { d: 'Prima di proseguire: un processo possiede un’istanza di una risorsa e gliene servono altre due per terminare. Ci sono due istanze libere. Può concludere il lavoro?', o: [
      { t: 'Sì, riceve le due istanze libere e alla fine ne restituisce tre', ok: true, fb: 'Le due istanze libere coprono il bisogno residuo. Al termine si libera anche quella che il processo possedeva.' },
      { t: 'No, gliene occorrono 3', fb: 'Ne possiede già una delle tre che gli servono.' },
      { t: 'Sì, e alla fine ne restano libere 2', fb: 'Al termine restituisce anche l’istanza che possedeva dall’inizio: complessivamente 3.' }
    ] }
  },
  idea: {
    titolo: 'Quando conviene rinviare una richiesta',
    termini: ['bisogno residuo', 'stato sicuro', 'algoritmo del banchiere'],
    testo: [
      'Una risorsa libera può servire a un processo che, terminando, ne libererebbe altre. Concederla subito a un altro richiedente potrebbe togliere al primo la possibilità di finire. L’evitamento del deadlock valuta quindi l’effetto di ciascuna concessione prima di renderla effettiva.',
      'Per ogni tipo di risorsa un processo dichiara il numero massimo di istanze che potrebbe usare contemporaneamente. Il massimo deve essere almeno pari a quanto possiede e non può superare il totale esistente. Con le coppie nell’ordine (X,Y), se B possiede (1,1) e dichiara (2,1), il suo [[bisogno residuo]] è (2,1) − (1,1) = (1,0). B potrebbe chiedere ancora una X. La dichiarazione da sola non dice se la stia già chiedendo.',
      'La prova di sicurezza considera il caso in cui tutti raggiungano i rispettivi massimi. Si sceglie un processo il cui bisogno residuo sia coperto dalle istanze disponibili di ciascun tipo. Si simula il prestito di quanto manca e si suppone che il processo, una volta servito, termini e restituisca tutto. Il saldo aumenta solo delle istanze che il processo già possedeva. La scelta di un processo idoneo lascia quindi agli altri almeno le disponibilità di prima. Se la prova riesce a collocarli tutti, l’ordine trovato dimostra che si tratta di uno [[stato sicuro]].',
      { fig: 'scena', w: 720, h: 166, titolo: 'B può terminare per primo', nota: 'B riceve (1,0) e il disponibile scende da (1,1) a (0,1). Alla fine B restituisce (2,1). Il nuovo disponibile è (2,2).', els: SL.unita573.quadro('g', { fatti: [], mostra: 1, acc: 'B', disp: [1, 1], conf: 'B: (1,0) ≤ (1,1)' }, { x: 10, y: 4, w: 700, cw: 84 }) },
      'Nell’[[algoritmo del banchiere]] ogni cliente dichiara un limite di credito. Il prestito si può concedere se, dopo averlo simulato, resta una sequenza che permetta a tutti di finire e restituire quanto ricevuto. Una richiesta oltre il bisogno residuo viola il limite dichiarato. Una richiesta entro il limite deve attendere se le istanze libere sono insufficienti oppure se lo stato simulato è insicuro. La verifica richiede massimi attendibili e va ripetuta a ogni nuova concessione.',
      'Uno stato insicuro è privo di una sequenza garantita ai massimi. Per esempio, con due istanze occupate da due processi che ne dichiarano due ciascuno, entrambi potrebbero ancora chiederne una. Se uno termina con la sola istanza già assegnata, libera la propria per il secondo. Se entrambi la stanno già aspettando e trattengono la prima fino alla fine, sono in deadlock. Per sapere quale situazione si è verificata occorrono le richieste effettive.'
    ]
  },
  esperimento: {
    faremo: [
      'A, B e C possiedono in tutto tre X e una Y. I primi due controlli indicano quante istanze aggiuntive sono libere. Cambiando quei valori cambia anche la capacità totale del sistema.',
      'Si può esaminare lo stato iniziale oppure simulare la richiesta di una X da parte di A. Il laboratorio controlla prima i massimi e la disponibilità. Se può avviare la prova di sicurezza, cerca a ogni passo il primo processo idoneo in ordine alfabetico.'
    ],
    vedrai: [
      ['tabella', 'La tabella dei processi', 'Ogni coppia segue l’ordine (X,Y). Al termine simulato di un processo le istanze in uso scendono a zero e il massimo dichiarato resta visibile.'],
      ['bilancio', 'Il disponibile e la sequenza', 'A destra compaiono le istanze libere e la sequenza costruita finora. Il confronto usa le disponibilità prima di ciascun prestito.']
    ]
  },
  lab: {
    titolo: 'La prova di sicurezza',
    scena: { w: 860, h: 168 },
    atti: ['Lo stato', 'I bisogni', 'La sequenza', 'L’esito'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'Istanze di X libere', opzioni: [[0, '0'], [1, '1']], valore: 1 },
      { id: 'b', tipo: 'scelta', eti: 'Istanze di Y libere', opzioni: [[0, '0'], [1, '1'], [2, '2']], valore: 1 },
      { id: 'modo', tipo: 'scelta', eti: 'Operazione', opzioni: [['stato', 'verifica dello stato iniziale'], ['domanda', 'A chiede una X']], valore: 'stato' }
    ],
    nota: 'Ogni coppia è nell’ordine (X,Y). La prova simula anche i rilasci. Una concessione rinviata lascia intatto lo stato reale.',
    previsione: {
      domanda: (p) => 'Per ogni processo sono indicati possesso e massimo, in ordine (X,Y). A ha (1,0) e dichiara (2,2). B ha (1,1) e dichiara (2,1). C ha (1,0) e dichiara (1,2). Disponibile iniziale: ' + SL.unita573.c2([p.a, p.b]) + '. ' + (p.modo === 'domanda' ? 'A chiede (1,0). Che cosa decide il banchiere dopo aver controllato prima i massimi, poi il disponibile e infine la sicurezza?' : 'I massimi sono ammissibili e lo stato è sicuro?'),
      opzioni: (p) => (p.modo === 'domanda'
        ? [['si', 'Concede la X'], ['no', 'Rinvia perché la concessione lascerebbe uno stato insicuro'], ['manca', 'Rinvia perché manca una X libera']]
        : [['si', 'Massimi ammissibili e stato sicuro'], ['no', 'Massimi ammissibili e stato insicuro']]).concat([['dati', 'Almeno un massimo supera il totale esistente']])
    },
    confronto: (pred, esito, p) => {
      const U = SL.unita573, R = U.prova(p.a, p.b, p.modo);
      const nomi = { si: p.modo === 'domanda' ? 'concessione' : 'stato sicuro', no: 'stato insicuro', manca: 'X indisponibile', dati: 'dati incompatibili' };
      const motivo = { dati: 'A e C dichiarano due Y ciascuno e in tutto ne esiste una sola.', manca: 'A deve attendere perché tutte le X sono già assegnate.', si: 'La sequenza ' + R.seq.join(', ') + ' copre i massimi di tutti.', no: 'Con ' + U.c2(R.disp) + ' nessuno dei bisogni rimasti è coperto.' };
      return 'Previsione: ' + nomi[pred] + '. Esito: ' + nomi[esito] + '. ' + motivo[esito];
    },
    costruisci(p) {
      const U = SL.unita573, R = U.prova(p.a, p.b, p.modo), passi = [], c2 = U.c2;
      const domanda = p.modo === 'domanda', base = [p.a, p.b];
      const P = (atto, titolo, testo, s, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Disponibile', c2(s.disp), 'a'], ['Sequenza', s.fatti.length ? s.fatti.join(' → ') : '·', 'c'], ['Da collocare', String(3 - s.fatti.length)]], els: U.quadro('b', s, { x: 20, y: 4, w: 820, cw: 100 }) }, extra));
      P(0, 'Risorse complessive', 'I tre processi possiedono in tutto (3,1). Aggiungendo le istanze libere ' + c2(base) + ' si ottiene il totale ' + c2(R.totale) + '. I massimi vanno confrontati con questo totale, un processo alla volta.', { fatti: [], mostra: 0, disp: base, accD: true }, { calc: '(3,1) + ' + c2(base) + ' = ' + c2(R.totale) });
      if (R.esito === 'dati') {
        const s = { fatti: [], mostra: 0, disp: base, fermi: R.invalidi, invalido: true, conf: 'Y totali 1', confNo: true };
        P(1, 'Due massimi oltre il limite', 'Il sistema ha una sola Y, già assegnata a B. A e C dichiarano di poterne usare due ciascuno. Anche se tutte le istanze fossero libere, nessuno dei due potrebbe ottenere due Y.', s, { calc: 'massimo Y = 2 > 1', chiedi: { d: 'Un massimo può superare il totale del suo tipo di risorsa?', o: ['No, la dichiarazione va corretta', 'Sì, basta aspettare un rilascio'], g: 0, no: 'Un rilascio cambia la disponibilità, lasciando invariato il numero totale di istanze.' } });
        P(3, 'Dichiarazioni incompatibili', 'La prova di sicurezza richiede massimi ammissibili. Occorre correggere le dichiarazioni o cambiare il totale delle Y prima di procedere.', s, { esito: ['massimi non ammissibili', 'no'] });
        return { passi, esito: R.esito };
      }
      P(1, 'I bisogni iniziali', 'Ogni massimo è ammissibile. Sottraendo i possessi dai massimi si ottengono per A (2,2) − (1,0) = (1,2), per B (2,1) − (1,1) = (1,0) e per C (1,2) − (1,0) = (0,2).', { fatti: [], mostra: 1, disp: base }, { calc: 'A (1,2) · B (1,0) · C (0,2)' });
      if (R.esito === 'manca') {
        const s = { fatti: [], mostra: 1, disp: base, acc: 'A', conf: 'X libere 0', confNo: true };
        P(1, 'La richiesta di A', 'A chiede (1,0), entro il suo bisogno (1,2). Le tre X sono già assegnate, una per processo.', s, { calc: 'X richieste 1 > 0', chiedi: { d: 'Le Y libere possono coprire la richiesta di A?', o: ['Sì, basta una qualsiasi istanza', 'No, occorre una X'], g: 1, no: 'La richiesta va verificata per ciascun tipo di risorsa.' } });
        P(3, 'Richiesta in attesa', 'Occorre attendere il rilascio di una X prima di simulare la concessione. Il solo fatto che A debba aspettare non dimostra un deadlock.', s, { esito: ['manca una X libera', ''] });
        return { passi, esito: R.esito };
      }
      if (domanda) P(1, 'Concessione simulata ad A', 'A chiede (1,0), entro il suo bisogno (1,2). Nella copia dello stato, A passa da (1,0) a (2,0) e il suo bisogno scende a (0,2). Il disponibile diminuisce di (1,0).', { proc: R.proc, fatti: [], mostra: 1, disp: R.passi[0].prima, acc: 'A', conf: 'entro il massimo' }, { calc: c2(base) + ' − (1,0) = ' + c2(R.passi[0].prima) });
      const fatti = [];
      R.passi.forEach((g, k) => {
        const scarti = g.scartati.map(q => {
          const manca = U.bisogno(q).map((v, i) => v > g.prima[i] ? (v - g.prima[i]) + (i ? ' Y' : ' X') : '').filter(Boolean);
          return 'Per ' + q.n + ' il deficit è di ' + manca.join(' e ') + '.';
        }).join(' ');
        if (!g.chi) {
          P(2, 'La prova si arresta', scarti + ' Nessuno dei bisogni residui è coperto dal disponibile ' + c2(g.prima) + '.', { proc: R.proc, fatti: fatti.slice(), mostra: 1, fermi: g.scartati.map(q => q.n), disp: g.prima, conf: 'nessuno idoneo', confNo: true }, { calc: 'disponibile ' + c2(g.prima), chiedi: { d: 'La mancanza di una sequenza sicura dimostra che i processi sono già bloccati?', o: ['Sì, nessuno può lavorare', 'No, servono le richieste effettive'], g: 1, no: 'I massimi descrivono ciò che i processi potrebbero ancora chiedere.' } });
          return;
        }
        const q = g.chi, bs = U.bisogno(q), durante = g.prima.map((v, j) => v - bs[j]);
        fatti.push(q.n);
        P(2, q.n + ' termina nella simulazione', (scarti ? scarti + ' ' : '') + 'Il disponibile ' + c2(g.prima) + ' copre il bisogno di ' + q.n + '. Dopo il prestito di ' + c2(bs) + ' restano libere ' + c2(durante) + ' istanze. ' + q.n + ' restituisce ' + c2(q.max) + ' e il disponibile diventa ' + c2(g.dopo) + '.', { proc: R.proc, fatti: fatti.slice(), mostra: 1, acc: q.n, disp: g.dopo, accD: true, conf: q.n + ': ' + c2(bs) + ' ≤ ' + c2(g.prima) }, { calc: c2(g.prima) + ' − ' + c2(bs) + ' + ' + c2(q.max) + ' = ' + c2(g.dopo), ...(k === 0 ? { chiedi: { d: 'Qual è l’aumento netto del disponibile dopo la restituzione di ' + q.n + '?', o: [c2(q.ha), c2(q.max), c2(bs)], g: 0, no: 'Il prestito temporaneo si compensa con la sua restituzione. Il saldo cresce di quanto ' + q.n + ' possedeva all’inizio della prova.' } } : {}) });
      });
      const fermi = R.proc.filter(q => !fatti.includes(q.n)).map(q => q.n);
      const verdetto = R.sicuro ? 'La sequenza ' + R.seq.join(', ') + ' permette a tutti di terminare anche ai massimi dichiarati.' : 'La prova non trova un ordine che garantisca il completamento di tutti. Per accertare un deadlock servono le richieste in corso.';
      const azione = domanda ? (R.sicuro ? ' Il gestore può concedere una X ad A.' : ' Il gestore rinvia la richiesta e conserva il disponibile iniziale ' + c2(base) + '.') : '';
      P(3, R.sicuro ? 'Sequenza sicura' : 'Stato insicuro', verdetto + azione + ' La tabella mostra come finisce la simulazione. I processi reali devono ancora eseguire il lavoro.', { proc: R.proc, fatti, mostra: 1, fermi, disp: R.disp }, { esito: [R.sicuro ? 'sicuro · ' + R.seq.join(' → ') : 'insicuro', R.sicuro ? 'si' : 'no'] });
      return { passi, esito: R.esito };
    }
  },
  bilancio: {
    regola: [
      'Bisogno residuo = massimo dichiarato − posseduto, componente per componente.',
      'Lo stato è sicuro se esiste un ordine in cui ogni bisogno residuo è coperto per tutte le risorse. A ogni fine simulata si aggiunge al disponibile il possesso iniziale del processo.'
    ],
    errori: [
      ['Confrontare soltanto il totale delle istanze.', 'Il confronto va eseguito risorsa per risorsa: tre X in eccedenza lasciano scoperta una Y mancante.'],
      ['Interpretare «insicuro» come «in deadlock».', 'La prova considera i massimi. Per sapere se esiste già un blocco servono le richieste in corso.'],
      ['Aggiungere al disponibile il massimo, o il bisogno, del processo che termina.', 'Si aggiungono le istanze che il processo possedeva prima del prestito.']
    ],
    saFare: ['Calcolare il bisogno residuo di un processo.', 'Aggiornare il disponibile dopo un completamento.', 'Ricercare una sequenza e stabilire l’esito.'],
    esercizi: [
      { d: 'Nell’ordine (X,Y), un processo possiede (2,1) e ha dichiarato un massimo di (3,4). Quante istanze di Y può ancora richiedere?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'Il bisogno residuo è (3,4) − (2,1) = (1,3): ancora 3 istanze di Y.',
        diagnosi: [
          { se: ['4', 'quattro'], msg: 'Quattro è il massimo. Il processo possiede già una Y.' },
          { se: ['1', 'uno'], msg: 'Uno è il bisogno residuo di X. La domanda riguarda Y, la seconda componente.' },
          { se: ['5', 'cinque'], msg: 'Il bisogno è una differenza: massimo meno posseduto.' }
        ],
        altro: 'Per trovare quante Y mancano occorrono le seconde componenti del massimo e del possesso.',
        indizi: ['Va considerata la seconda componente delle due coppie.', 'Massimo di Y: 4. Possedute: 1.', '4 − 1 = 3.'],
        svolgimento: ['Massimo: (3,4).', 'Posseduto: (2,1).', 'Bisogno residuo: (1,3).'] },
      { d: 'Nell’ordine (X,Y), il disponibile è (1,1). Un processo che possiede (2,1), con bisogno residuo (1,0), riceve le istanze mancanti, termina e restituisce tutto. Nel frattempo le altre assegnazioni restano invariate. Quante X sono disponibili al termine?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: '(1,1) + (2,1) = (3,2): le X disponibili sono 3.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'Due sono le X che il processo possedeva. Vanno aggiunte a quella già disponibile.' },
          { se: ['4', 'quattro'], msg: 'La X ricevuta in prestito era già contata nel disponibile: prestito e restituzione si compensano.' },
          { se: ['1', 'uno'], msg: 'Al termine, il processo libera le istanze che possedeva.' }
        ],
        altro: 'Si sommino alle X libere all’inizio quelle che il processo possedeva già.',
        indizi: ['Disponibile prima: 1 X.', 'Il processo possedeva 2 X.', '1 + 2 = 3.'],
        svolgimento: ['Disponibile: (1,1).', 'Posseduto dal processo: (2,1).', 'Dopo: (3,2).'] },
      { d: 'La prova di sicurezza dichiara insicuro uno stato. Che cosa significa?', guida: 'Si scelga la risposta.', o: [
        { t: 'Manca la garanzia che tutti possano completare', ok: true, fb: 'Potrebbe già esserci un blocco oppure i processi potrebbero terminare con meno del massimo dichiarato.' },
        { t: 'Il sistema è già in deadlock', fb: 'Un deadlock in corso si accerta dalle richieste effettive. In questo caso l’analisi riguarda i massimi dichiarati.' },
        { t: 'Un processo ha superato il massimo dichiarato', fb: 'La prova confronta bisogni e disponibile. I massimi sono rispettati.' }] }
    ],
    sfida: ['cslez5_7_05_deadlock', 'Stati sicuri, rilevamento e recupero']
  }
});
