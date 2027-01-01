'use strict';
SL.unita571 = (() => {
  // Processi: possiede e chiede. Risorse: istanze totali. La riduzione fa terminare chi può finire.
  const iniziale = (caso) => {
    const doppia = caso === 'finisce' || caso === 'chiede';
    const proc = { A: { ha: ['X'], vuole: 'Y' }, B: { ha: ['Y'], vuole: 'X' } };
    if (caso !== 'una') proc.C = { ha: doppia ? ['Y'] : [], vuole: caso === 'finisce' ? '' : 'X' };
    return { ist: { X: 1, Y: doppia ? 2 : 1 }, proc };
  };
  const libere = (g, finiti) => { const l = { X: g.ist.X, Y: g.ist.Y }; Object.keys(g.proc).forEach((n) => { if (finiti.indexOf(n) < 0) g.proc[n].ha.forEach((r) => { l[r]--; }); }); return l; };
  // Si simulano soltanto le richieste già presenti. Un processo in coda può restare fermo anche fuori dal ciclo.
  const riduci = (caso) => {
    const g = iniziale(caso), ordine = [], nomi = Object.keys(g.proc);
    while (ordine.length < nomi.length) {
      const l = libere(g, ordine);
      const n = nomi.find(n => !ordine.includes(n) && (!g.proc[n].vuole || l[g.proc[n].vuole] > 0));
      if (!n) break;
      ordine.push(n);
    }
    return { ordine, bloccati: nomi.filter(n => !ordine.includes(n)) };
  };
  const esito = (caso) => (riduci(caso).bloccati.length ? 'blocco' : 'completa');
  // f: finiti (elenco) · ciclo: evidenzia il ciclo · acc: nodo acceso · serve: richiesta soddisfatta in questo passo
  const quadro = (pre, caso, f, o) => {
    const el = SL.el, els = [], g = iniziale(caso), finiti = f.finiti || [], lib = libere(g, finiti), k = o.k || 1, bw = 200 * k, bh = 54;
    if (f.serve) lib[g.proc[f.serve].vuole]--;
    const P = { A: [o.x, o.y + 85], B: [o.x + o.w - bw, o.y + 85], C: [o.x + (o.w - bw) / 2, o.y + 85] }, R = { Y: [o.x + (o.w - bw) / 2, o.y], X: [o.x + (o.w - bw) / 2, o.y + 170] };
    const ancora = (n, verso) => { const q = P[n]; return n === 'C' ? [q[0] + bw / 2, verso === 'Y' ? q[1] : q[1] + bh] : n === 'A' ? [q[0] + bw, verso === 'Y' ? q[1] + 12 : q[1] + bh - 12] : [q[0], verso === 'Y' ? q[1] + 12 : q[1] + bh - 12]; };
    const presa = (r, n) => { const q = R[r]; return n === 'C' ? [q[0] + bw / 2, r === 'Y' ? q[1] + bh : q[1]] : n === 'A' ? [q[0], r === 'Y' ? q[1] + bh - 12 : q[1] + 12] : [q[0] + bw, r === 'Y' ? q[1] + bh - 12 : q[1] + 12]; };
    const freccia = (id, a, b, st, tratto) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      els.push(el.linea(id, a[0], a[1], b[0], b[1], st, tratto));
      for (const lato of [-1, 1]) els.push(el.linea(id + 'punta' + lato, b[0], b[1], b[0] - 10 * ux + lato * 5 * uy, b[1] - 10 * uy - lato * 5 * ux, st));
    };
    Object.keys(g.proc).forEach((n) => {
      const p = g.proc[n], fin = finiti.includes(n), ciclo = f.ciclo && (n !== 'C' || caso === 'chiede');
      if (!fin) for (const r of p.ha) freccia(pre + 'h' + n + r, presa(r, n), ancora(n, r), ciclo ? 'err' : 'on');
      if (!fin && p.vuole) {
        const a = ancora(n, p.vuole), b = presa(p.vuole, n);
        if (f.serve === n) freccia(pre + 'v' + n, b, a, 'att');
        else freccia(pre + 'v' + n, a, b, ciclo ? 'err' : 'att', true);
      }
      const ha = p.ha.length ? 'ha ' + p.ha[0] : 'senza risorse';
      const stato = fin ? 'ha terminato' : f.serve === n ? ha + ' e ' + p.vuole : !p.vuole ? ha + ' · può finire' : !p.ha.length ? '0 istanze · chiede X' : ha + ' · chiede ' + p.vuole;
      els.push(el.box(pre + 'p' + n, P[n][0], P[n][1], bw, bh, 'processo ' + n, stato, fin ? '' : f.acc === n ? 'att' : f.fermi && f.fermi.indexOf(n) >= 0 ? 'err' : 'on', { cls: 'stretta' }));
    });
    ['Y', 'X'].forEach((r) => els.push(el.box(pre + 'r' + r, R[r][0], R[r][1], bw, bh, 'risorsa ' + r + ' · totale ' + g.ist[r], 'disponibili ' + lib[r], f.acc === r ? 'att' : lib[r] > 0 ? 'on' : 'zero', { cls: 'stretta' })));
    if (caso === 'una' && f.ciclo) els.push(el.nota(pre + 'c', P.C[0] + 6, P.C[1] + 16, 'A → Y → B → X → A', 'mono', 'err'));
    if (el.testo) {
      // I riquadri riportano sia il possesso sia la richiesta. I segmenti da soli perderebbero il verso.
      for (const e of els) if (e.t === 'linea' || e.id === pre + 'c') e.desc = false;
      if (f.ciclo) {
        const altro = caso === 'chiede' ? ' Anche C partecipa al ciclo da A a Y, poi a C, a X e di nuovo ad A.' : caso === 'una' ? '' : ' C è esterno al ciclo.';
        els.push(el.testo(pre + 'lettura', 'Ciclo da A a Y, poi a B, a X e di nuovo ad A.' + altro));
      }
    }
    return els;
  };
  return { iniziale, libere, riduci, esito, quadro };
})();
SL.registra('5.7.1', {
  titolo: 'Il deadlock come struttura di dipendenze',
  obiettivo: 'Obiettivo: leggere richieste e assegnazioni in un grafo e stabilire quali processi possono terminare anche in presenza di un ciclo.',
  concetti: [['stallo', 'Un ciclo di richieste e possessi'], ['tabella', 'Il numero delle istanze di una risorsa'], ['riproduci', 'La riduzione del grafo, un processo per volta']],
  filigrana: ['stallo', 'tabella', 'process'],
  richiami: {
    carte: [
      { sim: 'stallo', da: 'Dall’unità 5.6.2', t: 'Il deadlock', d: 'Nel buffer pieno il produttore trattiene il mutex in attesa di spazio. Il consumatore ha bisogno di quel mutex per liberare spazio.' },
      { sim: 'lucchetto', da: 'Dall’unità 5.6.5', t: 'Le frecce di attesa', d: 'Con un lock esclusivo la freccia di attesa va dal thread bloccato al proprietario. Nel grafo di questa unità compaiono anche le risorse.' },
      { sim: 'semaforo', da: 'Dall’unità 5.5.6', t: 'Più permessi', d: 'Il semaforo contatore indica quanti permessi sono ancora disponibili per l’uso della risorsa.' }
    ],
    domanda: { d: 'Prima di proseguire: A possiede il lock X e attende Y. B possiede Y e ha terminato il proprio lavoro: sta per rilasciarlo. Si tratta di un deadlock?', o: [
      { t: 'No, B può liberare Y e permettere ad A di proseguire', ok: true, fb: 'L’attesa di A ha un termine, poiché il possessore di Y può ancora procedere.' },
      { t: 'Sì, A è bloccato', fb: 'B può ancora terminare. Anche un timer in attesa di scadenza può sospendere un thread per un tempo finito.' },
      { t: 'Dipende dal numero di core', fb: 'Anche su due core A deve aspettare che B liberi il lock.' }
    ] }
  },
  idea: {
    titolo: 'La rappresentazione di possessi e attese',
    termini: ['grafo di assegnazione', 'istanza di una risorsa'],
    testo: [
      'A possiede X e aspetta Y. B possiede Y e aspetta X. Se X e Y sono due lock esclusivi, ciascuno deve aspettare che l’altro rilasci il proprio. Se invece Y indica un gruppo di stampanti equivalenti, ad A potrebbe bastare una stampante che B non sta usando.',
      'Il [[grafo di assegnazione]] distingue i processi dai tipi di risorsa. Una freccia tratteggiata da A a Y indica che A chiede un esemplare di Y. Una freccia continua da Y a B indica che B ne possiede uno. Ogni esemplare, per esempio una delle stampanti, è un’[[istanza di una risorsa|istanza]].',
      { fig: 'scena', w: 720, h: 236, titolo: 'Una sola istanza per tipo di risorsa', nota: 'Il percorso A → Y → B → X → A alterna due richieste e due assegnazioni.', els: SL.unita571.quadro('g', 'una', { ciclo: true, fermi: ['A', 'B'] }, { x: 10, y: 4, w: 700 }) },
      'Nel modello del capitolo le richieste bloccano chi le presenta. Nessuno può revocare una risorsa e i processi la rilasciano solo alla fine. Ottenuto ciò che manca, ogni processo può terminare senza altre richieste. Se X e Y hanno una sola istanza ciascuna, il ciclo della figura basta a dimostrare il deadlock. Nessuno dei due processi può eseguire il primo rilascio.',
      'Ora C possiede una seconda istanza di Y. Se ha già tutto ciò che gli serve, C può terminare e liberarla. A riceve quella Y, conclude il lavoro e libera X per B. Se invece anche C attende X, nessuno può cominciare. Nel grafo compare un secondo ciclo che passa per C.',
      'Per ridurre il grafo si cerca un processo senza richieste pendenti o con una richiesta che le istanze libere possono soddisfare. Si simula il suo completamento, si eliminano le sue frecce e si aggiornano le disponibilità. Il procedimento si ripete finché si trova un altro processo che può terminare.',
      'Se la riduzione elimina tutti i processi, l’ordine ottenuto mostra come possono terminare. Altrimenti, i processi rimasti non possono proseguire senza un intervento esterno. Fra loro può esserci anche chi aspetta a valle di un blocco senza appartenere a un ciclo. Per esempio, C chiede X senza possedere risorse. C dipende da A e nessuno dipende da C.'
    ]
  },
  esperimento: {
    faremo: [
      'A e B chiedono ciascuno la risorsa dell’altro. Il controllo varia la disponibilità di una seconda istanza di Y e le richieste di C.',
      'La traccia mostra prima il ciclo che passa per A e B. Poi la riduzione cerca un ordine di completamento a partire dalle richieste in corso.'
    ],
    vedrai: [
      ['process', 'I processi', 'A a sinistra, B a destra, C al centro quando esiste. Ogni riquadro indica i possessi, le richieste o la fine del lavoro.'],
      ['tabella', 'Le risorse', 'Y in alto, X in basso, con il numero delle istanze e delle istanze libere.'],
      ['stallo', 'Le linee', 'Linea continua: la risorsa è assegnata al processo. Linea tratteggiata: il processo richiede la risorsa.']
    ]
  },
  lab: {
    titolo: 'Il ruolo di C nel ciclo fra A e B',
    scena: { w: 860, h: 240 },
    atti: ['Il grafo', 'Il ciclo', 'La riduzione', 'L’esito'],
    controlli: [
      { id: 'caso', tipo: 'scelta', eti: 'Istanze di Y e processo C', opzioni: [['una', 'una sola Y, senza C'], ['finisce', 'due Y: la seconda è di C, che può terminare'], ['chiede', 'due Y, C possiede la seconda e richiede X'], ['coda', 'una sola Y, C attende X senza possedere risorse']], valore: 'finisce' }
    ],
    nota: 'Ogni processo rilascia le risorse alla fine. Una volta soddisfatta la richiesta indicata può terminare. A ogni passo si sceglie il primo processo idoneo in ordine alfabetico.',
    previsione: {
      domanda: (p) => 'A possiede l’unica X e chiede una Y. B possiede una Y e chiede X. ' + ({ una: 'Y ha una sola istanza e non ci sono altri processi.', finisce: 'La seconda Y è di C, che può terminare subito.', chiede: 'La seconda Y è di C, che chiede X.', coda: 'Y ha una sola istanza. C chiede X e non possiede nulla.' })[p.caso] + ' Ogni processo attende quanto richiesto e rilascia tutto solo alla fine. Quale esito è possibile senza interventi esterni?',
      opzioni: () => [['completa', 'Tutti possono terminare'], ['blocco', 'Almeno un processo resta bloccato indefinitamente']]
    },
    confronto: (pred, esito, p) => 'Previsione: ' + (pred === 'completa' ? 'tutti terminano' : 'blocco permanente') + '. ' + (esito === 'completa' ? 'C può liberare Y per A. Quando A termina, B riceve X.' : p.caso === 'chiede' ? 'Entrambi i possessori di Y aspettano X. A non può liberare X senza ottenere Y.' : 'A e B si bloccano a vicenda.' + (p.caso === 'coda' ? ' C resta in attesa di X fuori dal ciclo.' : '')),
    costruisci(p) {
      const U = SL.unita571, g = U.iniziale(p.caso), R = U.riduci(p.caso), passi = [], nomi = Object.keys(g.proc);
      const P = (atto, titolo, testo, f, extra) => { const l = U.libere(g, f.finiti || []); if (f.serve) l[g.proc[f.serve].vuole]--; const fermi = nomi.filter((n) => (f.finiti || []).indexOf(n) < 0 && g.proc[n].vuole && f.serve !== n); passi.push(Object.assign({ atto, titolo, testo, hud: [['X libere', String(l.X), 'a'], ['Y libere', String(l.Y), 'c'], ['Richieste di', fermi.length ? fermi.join(', ') : 'nessuno']], els: U.quadro('b', p.caso, f, { x: 20, y: 6, w: 820 }) }, extra)); };
      P(0, 'Assegnazioni e richieste', 'A possiede X e chiede Y, mentre B possiede Y e chiede X. ' + ({ una: 'Ogni risorsa ha una sola istanza.', finisce: 'C possiede la seconda Y e può terminare.', chiede: 'C possiede la seconda Y e attende X.', coda: 'C chiede X senza possedere risorse. X e Y hanno una sola istanza ciascuna.' })[p.caso], {}, {});
      const singole = g.ist.Y === 1;
      P(1, 'Il percorso delle frecce', 'Da A si passa alla risorsa richiesta Y, poi a B che la possiede. Da B si passa a X e infine ad A.' + (p.caso === 'chiede' ? ' Anche A → Y → C → X → A è un ciclo.' : p.caso === 'coda' ? ' C chiede X ma nessuna freccia porta a C.' : p.caso === 'finisce' ? ' C è fuori dal ciclo e non attende altre risorse.' : ''), { ciclo: true }, { calc: 'A → Y → B → X → A', chiedi: { d: 'Basta il percorso A → Y → B → X → A per dimostrare il deadlock, senza esaminare altri processi?', o: ['Sì, ogni risorsa del ciclo ha una sola istanza', 'No, occorre considerare anche la seconda Y'], g: singole ? 0 : 1, no: singole ? 'Solo A e B possiedono le istanze necessarie e si attendono a vicenda.' : 'La seconda Y potrebbe soddisfare la richiesta di A. Occorre stabilire se C può rilasciarla.' } });
      if (R.ordine.length === 0) {
        P(2, 'Nessun rilascio possibile', 'A attende Y e B attende X.' + (g.proc.C ? ' Anche C attende X.' : '') + ' Nessuna istanza è libera e ogni processo ha una richiesta in sospeso.', { fermi: nomi, ciclo: true }, { calc: 'X libere 0 · Y libere 0' });
      } else {
        const finiti = [];
        R.ordine.forEach((n) => {
          const v = g.proc[n].vuole, prima = finiti.slice();
          finiti.push(n);
          const dopo = U.libere(g, finiti);
          if (!v) P(2, n + ' termina', n + ' può terminare senza altre richieste. Rilascia la propria istanza di ' + g.proc[n].ha.join(', ') + '.', { finiti: finiti.slice(), acc: g.proc[n].ha[0] }, { calc: 'libere: X ' + dopo.X + ' · Y ' + dopo.Y });
          else { P(2, n + ' riceve ' + v, 'Un’istanza di ' + v + ' è libera. La richiesta di ' + n + ' può essere soddisfatta. ' + n + ' dispone ora di tutte le risorse necessarie.', { finiti: prima, serve: n, acc: n }, { calc: n + ' riceve ' + v });
            P(2, n + ' termina', n + ' termina e libera sia X sia Y.', { finiti: finiti.slice(), acc: g.proc[n].ha[0] }, { calc: 'libere: X ' + dopo.X + ' · Y ' + dopo.Y }); }
        });
      }
      const bl = R.bloccati;
      P(3, bl.length ? 'Il blocco fra A e B' : 'Una sequenza di completamento', bl.length ? 'A e B restano bloccati.' + (p.caso === 'chiede' ? ' Anche C è coinvolto in un ciclo e trattiene la seconda Y.' : p.caso === 'coda' ? ' C resta bloccato perché dipende da A, pur essendo fuori dal ciclo. I processi bloccati sono tre, quelli nel ciclo sono due.' : ' Nessun altro processo può fornire una delle due istanze.') : 'La riduzione ha eliminato tutti i processi nell’ordine ' + R.ordine.join(', ') + '. Il rilascio della seconda Y ha consentito ad A di terminare e di liberare X per B.', { finiti: R.ordine.slice(), fermi: bl, ciclo: bl.length > 0 }, { esito: [bl.length ? 'bloccati: ' + bl.join(', ') : 'terminano: ' + R.ordine.join(', '), bl.length ? 'no' : 'si'] });
      return { passi, esito: U.esito(p.caso) };
    }
  },
  bilancio: {
    regola: [
      'Grafo di assegnazione: una freccia da processo a risorsa è una richiesta, una freccia da risorsa a processo è un’assegnazione.',
      'Con richieste bloccanti e una sola istanza per risorsa, il ciclo dimostra il deadlock se nessuno può rilasciare le risorse prima di terminare. Con più istanze occorre esaminare anche gli altri possessori.'
    ],
    errori: [
      ['Concludere «deadlock» da ogni ciclo.', 'Con più istanze, un possessore esterno al ciclo può rilasciare la risorsa necessaria.'],
      ['Definire deadlock ogni attesa.', 'Se l’ultimo processo può finire, il suo rilascio può sbloccare il precedente.'],
      ['Considerare soltanto i processi del ciclo.', 'Un processo esterno può sbloccare il ciclo liberando un’altra istanza, oppure dipendere da chi è nel ciclo.']
    ],
    saFare: ['Rappresentare richieste e assegnazioni in un grafo.', 'Determinare un ciclo seguendo le frecce.', 'Ridurre il grafo per stabilire la presenza di un deadlock.'],
    esercizi: [
      { d: 'In un grafo di assegnazione, che cosa indica una freccia da un processo a una risorsa?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il processo richiede un’istanza della risorsa', ok: true, fb: 'È una richiesta ancora da soddisfare.' },
        { t: 'Il processo possiede la risorsa', fb: 'Il possesso è la freccia opposta, dalla risorsa al processo.' },
        { t: 'Il processo ha rilasciato la risorsa', fb: 'Un rilascio cancella una freccia di assegnazione, senza aggiungerne altre.' }] },
      { d: 'Ogni risorsa ha una sola istanza. I processi terminano e rilasciano tutto appena hanno quanto richiesto. A possiede X e richiede Y. B possiede Y e richiede Z. C possiede Z e dispone di tutte le risorse necessarie. Quanti processi restano bloccati indefinitamente?', segnaposto: 'Un numero', giuste: ['0', 'zero', 'nessuno'],
        ok: 'C libera Z per B. B può quindi terminare e liberare Y per A. Nessuno resta bloccato.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'A e B stanno aspettando, ma C può liberare Z.' },
          { se: ['3', 'tre'], msg: 'C ha già tutto ciò che gli serve per terminare.' },
          { se: ['1', 'uno'], msg: 'Il rilascio di Z permette a B di terminare. Resta da capire chi può usare Y a quel punto.' }
        ],
        altro: 'Si parta da chi non ha richieste in sospeso. Dopo ogni rilascio si controlli quale richiesta può essere soddisfatta.',
        indizi: ['C termina e rilascia Z.', 'B riceve Z e alla fine libera anche Y.', 'Ora anche A può terminare.'],
        svolgimento: ['C libera Z per B.', 'B libera Y per A.', 'A termina e libera X e Y.', 'Bloccati indefinitamente: 0.'] },
      { d: 'Un grafo contiene un ciclo e una delle risorse del ciclo ha due istanze. Che cosa si può concludere?', guida: 'Si scelga la risposta.', o: [
        { t: 'Occorre ridurre il grafo, poiché il solo ciclo lascia indeterminata la risposta', ok: true, fb: 'La seconda istanza può appartenere a un processo in grado di terminare.' },
        { t: 'È certamente un deadlock', fb: 'Sarebbe vero con una sola istanza per risorsa.' },
        { t: 'Il deadlock è certamente escluso', fb: 'Anche il possessore della seconda istanza potrebbe essere bloccato.' }] }
    ],
    sfida: ['cslez5_7_03_deadlock', 'Cicli nel grafo delle risorse']
  }
});
