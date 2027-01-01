'use strict';
SL.registra('2.6.1', {
  titolo: 'La convenzione delle chiamate di funzione',
  obiettivo: 'Obiettivo: individuare gli otto argomenti interi di una funzione System V AMD64 nei registri e sulla pila al momento dell’ingresso.',
  concetti: [['input', 'Sei registri'], ['pila', 'La pila'], ['puntatore', 'L’indirizzo di ritorno']],
  filigrana: ['pila', 'input', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'input', da: 'Dall’unità 2.2.2', t: 'Convenzione di chiamata', d: 'L’accordo che fissa la posizione degli argomenti di una funzione e quella del risultato.' },
      { sim: 'tabella', da: 'Dall’unità 2.5.2', t: 'I registri degli argomenti', d: 'Con la convenzione System V AMD64, i primi sei argomenti interi di 64 bit di una funzione che restituisce un intero passano in RDI, RSI, RDX, RCX, R8 e R9.' },
      { sim: 'memory', da: 'Dall’unità 2.5.4', t: 'L’immagine di un processo', d: 'All’avvio di un programma Linux il kernel prepara una zona di memoria per le chiamate e i dati di lavoro, la pila.' }
    ],
    domanda: { d: 'Prima di proseguire: nella convenzione appena richiamata, quale registro riceve il terzo intero di 64 bit?', o: [
      { t: 'RDX', ok: true, fb: 'L’ordine è RDI, RSI, RDX, RCX, R8, R9. Il terzo posto spetta a RDX.' },
      { t: 'RCX', fb: 'RCX contiene il quarto argomento. Il terzo è trasmesso in RDX.' },
      { t: 'R10', fb: 'R10 è impiegato dalle chiamate di sistema, per il quarto argomento. Nelle funzioni il terzo è trasmesso in RDX.' }
    ] }
  },
  idea: {
    titolo: 'Argomenti oltre il sesto',
    termini: ['pila', 'rsp', 'push', 'call', 'indirizzo di ritorno'],
    testo: [
      'Una funzione riceve otto interi di 64 bit e restituisce un intero della stessa larghezza. Su Linux x86-64 la convenzione System V AMD64 assegna i primi sei argomenti a RDI, RSI, RDX, RCX, R8 e R9, in quest’ordine. Il risultato va in RAX. Il quarto argomento passa quindi per RCX, mentre una chiamata di sistema lo riceverebbe in R10. Per un `int` di 32 bit si usa la parte bassa del registro, come in 2.2.2.',
      'Il chiamante colloca gli ultimi due argomenti sulla [[pila]], una zona di memoria che cresce verso gli indirizzi più bassi. Il registro [[rsp|RSP]] indica la cima. Un dato aggiunto in cima sarà il primo a essere prelevato. La funzione può anche leggere una cella più lontana dalla cima senza togliere le altre.',
      'Nell’esempio il chiamante esegue due [[push|PUSH]] a 64 bit. Ogni istruzione sottrae 8 a RSP e scrive otto byte al nuovo indirizzo. Inserendo prima l’ottavo argomento e poi il settimo, il chiamante lascia il settimo in cima. Potrebbe anche riservare lo spazio in una sola volta e scrivere i valori nelle stesse posizioni.',
      'Subito prima della [[call|CALL]], RSP deve essere multiplo di 16 per questa chiamata. La CALL salva sulla pila l’[[indirizzo di ritorno]], cioè l’indirizzo dell’istruzione successiva, poi trasferisce il controllo alla funzione. All’ingresso RSP è diminuito di altri otto byte.',
      { fig: 'scena', w: 720, h: 150, titolo: 'La pila all’ingresso di una funzione con otto argomenti', nota: 'Con RSP a 0x7FE8, il settimo argomento si trova a 0x7FF0 e l’ottavo a 0x7FF8. Ogni cella contiene otto byte.', els:
        SL.x86.pila('p', [{ a: 0x7FF8, txt: 'ottavo argomento', nota: '[rsp + 16]' }, { a: 0x7FF0, txt: 'settimo argomento', nota: '[rsp + 8]' }, { a: 0x7FE8, txt: 'indirizzo di ritorno', nota: '[rsp]', st: 'att' }], { x: 60, y: 6, w: 260, rsp: 0x7FE8, descriviPila: true }) },
      'All’ingresso `[rsp]` contiene l’indirizzo di ritorno. La funzione legge il settimo argomento con `[rsp + 8]` e l’ottavo con `[rsp + 16]`. Se RSP cambia, cambiano anche le distanze da usare per raggiungere quelle celle. Con nove interi dello stesso tipo il nono sarebbe a `[rsp + 24]`. L’eventuale spazio per l’allineamento si lascia dal lato degli indirizzi più alti, oltre gli argomenti.'
    ]
  },
  esperimento: {
    faremo: [
      'Il chiamante passa otto interi consecutivi di 64 bit. Il primo valore determina gli altri sette. La posizione scelta stabilisce quale argomento seguire.',
      'Il passaggio dal sesto al settimo argomento mostra dove finiscono i registri disponibili. La chiamata sposta ancora la cima della pila, lasciando i due argomenti in memoria agli indirizzi già assegnati.'
    ],
    vedrai: [
      ['register', 'I sei registri', 'A sinistra: i registri degli argomenti, con i valori scritti dal chiamante.'],
      ['pila', 'La pila', 'A destra: le celle della pila, di otto byte ciascuna, con la cima indicata da RSP.'],
      ['lente', 'La posizione dell’argomento', 'In basso: la posizione in cui la funzione trova l’argomento seguito.']
    ]
  },
  lab: {
    titolo: 'Otto argomenti, sei registri',
    scena: { w: 860, h: 372 },
    atti: ['Otto argomenti', 'Due sulla pila', 'Sei nei registri', 'La chiamata', 'La posizione dell’argomento'],
    controlli: [
      { id: 'i', tipo: 'num', eti: 'Argomento da seguire', min: 1, max: 8, salti: [1], valore: 7 },
      { id: 'b', tipo: 'scelta', eti: 'Valore del primo argomento', opzioni: [[10, '10'], [20, '20'], [100, '100']], valore: 10 }
    ],
    nota: 'Gli otto argomenti sono numeri consecutivi. RSP vale 0x8000 prima dei due PUSH e 0x7FF0 subito prima di CALL.',
    previsione: {
      domanda: (p) => 'Una funzione riceve otto interi di 64 bit e restituisce un intero. Dove trova, al proprio ingresso, l’argomento numero ' + p.i + '?',
      opzioni: (p) => { const U = SL.unita261; return p.i <= 6 ? Array.from(new Set([U.REG[p.i - 1], U.REG[p.i % 6], 'RAX', '[rsp + 8]'])).sort() : ['R9', '[rsp]', '[rsp + 8]', '[rsp + 16]']; }
    },
    confronto: (pred, esito, p) => 'Per l’argomento ' + p.i + ' la previsione indicava ' + pred + '. La funzione legge ' + (p.b + p.i - 1) + ' in ' + esito + (p.i <= 6 ? ', il registro assegnato a questa posizione dalla convenzione System V.' : '. Gli otto byte a partire da RSP contengono l’indirizzo di ritorno.'),
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita261, passi = [], V = (k) => p.b + k - 1, SEDE = U.sede(p.i);
      const st = { rsp: 0x8000, c8: null, c7: null, rit: null, reg: false };
      const quadro = (o) => {
        const els = [el.nota('n1', 20, 0, 'Registri degli argomenti', 'mono'), el.nota('n2', 420, 0, 'Pila', 'mono')];
        U.REG.forEach((r, k) => els.push(el.box('r' + k, 20 + (k % 2) * 180, 28 + Math.floor(k / 2) * 66, 170, 58, (k + 1) + '° · ' + r, st.reg ? String(V(k + 1)) : '·', o.trova && p.i === k + 1 ? 'att' : o.reg ? 'att' : st.reg ? 'on' : '', { cls: 'stretta' })));
        X.pila('s', [{ a: 0x8000, txt: 'del chiamante', st: '' }, { a: 0x7FF8, txt: st.c8, nota: st.c8 != null ? '8° argomento' : null, st: o.nuova === 0x7FF8 || (o.trova && p.i === 8) ? 'att' : null }, { a: 0x7FF0, txt: st.c7, nota: st.c7 != null ? '7° argomento' : null, st: o.nuova === 0x7FF0 || (o.trova && p.i === 7) ? 'att' : null }, { a: 0x7FE8, txt: st.rit, nota: st.rit != null ? 'ritorno' : null, st: o.nuova === 0x7FE8 ? 'att' : null }], { x: 420, y: 28, w: 160, passo: 52, rsp: st.rsp, descriviPila: true }).forEach((e) => els.push(e));
        els.push(el.box('ist', 20, 240, 350, 58, 'istruzione del chiamante', o.ist || '·', o.ist ? 'att' : '', { cls: 'stretta' }),
          el.box('rsp', 420, 240, 200, 58, 'RSP', '0x' + st.rsp.toString(16).toUpperCase(), o.nuova ? 'att' : 'on', { cls: 'stretta' }),
          el.box('sed', 20, 310, 820, 54, 'l’argomento numero ' + p.i + ', che vale ' + V(p.i) + ', si trova in', o.trova ? SEDE + (p.i > 6 ? ', cioè all’indirizzo 0x' + (0x7FE8 + (p.i - 6) * 8).toString(16).toUpperCase() : '') : '·', o.trova ? 'att' : '', { cls: 'stretta' }));
        if (el.testo) els.find(e => e.id === 'n2').desc = false;
        return els;
      };
      const hud = () => [['Argomento ' + p.i, String(V(p.i)), 'a'], ['RSP', '0x' + st.rsp.toString(16).toUpperCase()], ['Sede', st.rit != null ? SEDE : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Otto argomenti da trasmettere', 'Il chiamante deve trasmettere alla funzione otto argomenti: i numeri da ' + V(1) + ' a ' + V(8) + '. RSP vale 0x8000 prima di predisporre gli argomenti in memoria.',
        { chiedi: { d: 'I registri degli argomenti sono sei. Dove saranno collocati il settimo e l’ottavo argomento?', o: ['In altri due registri', 'Sulla pila', 'Sono scartati'], g: 1, no: 'La convenzione assegna agli argomenti sei registri. Quelli in eccesso sono depositati sulla pila.' } });
      st.rsp = 0x7FF8; st.c8 = V(8);
      P({ ist: 'push ' + V(8), nuova: 0x7FF8 }, 1, 'L’ottavo argomento', 'PUSH sottrae 8 a RSP, che scende a 0x7FF8, e scrive il valore ' + V(8) + ' nella cella che ora costituisce la cima. Il chiamante comincia dall’ultimo argomento, poiché i dati depositati in seguito risultano più vicini alla cima.', { calc: '0x8000 − 8 = 0x7FF8' });
      st.rsp = 0x7FF0; st.c7 = V(7);
      P({ ist: 'push ' + V(7), nuova: 0x7FF0 }, 1, 'Il settimo argomento', 'Un secondo PUSH porta RSP a 0x7FF0 e vi scrive ' + V(7) + ', il settimo argomento. La pila è cresciuta di sedici byte, verso gli indirizzi bassi.', { calc: '0x7FF8 − 8 = 0x7FF0' });
      st.reg = true;
      P({ ist: 'mov edi, ' + V(1) + ' … mov r9d, ' + V(6), reg: true }, 2, 'I primi sei nei registri', 'Il chiamante carica i valori da ' + V(1) + ' a ' + V(6) + ' nei sei registri. Qui bastano scritture a 32 bit perché i valori sono piccoli e positivi e ciascuna scrittura azzera la metà alta. RSP resta a 0x7FF0, multiplo di 16.',
        { chiedi: { d: 'Il chiamante esegue ora CALL. Che cosa depositerà CALL sulla pila, prima del salto alla funzione?', o: ['Il primo argomento', 'L’indirizzo di ritorno', 'Nulla'], g: 1, no: 'CALL deposita l’indirizzo dell’istruzione che la segue. Senza di esso la funzione sarebbe priva dell’indirizzo a cui tornare.' } });
      st.rsp = 0x7FE8; st.rit = '0x401234';
      P({ ist: 'call funzione', nuova: 0x7FE8 }, 3, 'La chiamata', 'La CALL diretta comincia a 0x40122F e occupa cinque byte. L’indirizzo successivo è 0x401234. La CALL lo scrive nella cella di otto byte a 0x7FE8 e trasferisce il controllo alla funzione.', { calc: 'RIP di ritorno = 0x40122F + 5 = 0x401234 · RSP = 0x7FE8' });
      P({ trova: true }, 4, 'La lettura dell’argomento ' + p.i, p.i <= 6 ? 'Il registro ' + SEDE + ' contiene già il valore ' + V(p.i) + '. Per leggere questo argomento la funzione non accede alla pila.' : 'La funzione trova ' + V(p.i) + ' a ' + (p.i === 7 ? '0x7FF0, otto byte' : '0x7FF8, sedici byte') + ' dopo l’indirizzo indicato da RSP. L’operando è `' + SEDE + '`.', { calc: SEDE + ' = ' + V(p.i), esito: [SEDE, 'si'] });
      return { passi, esito: SEDE };
    }
  },
  bilancio: {
    regola: [
      'Per otto argomenti interi di 64 bit e risultato intero, i primi sei passano in RDI, RSI, RDX, RCX, R8 e R9. Il chiamante dispone gli ultimi due in memoria e allinea RSP a 16 byte prima di CALL.',
      'CALL deposita l’indirizzo di ritorno e salta alla funzione. Al suo ingresso `[rsp]` è l’indirizzo di ritorno, `[rsp + 8]` il settimo argomento, `[rsp + 16]` l’ottavo.'
    ],
    errori: [
      ['Cercare il settimo argomento in cima alla pila.', 'La cima è occupata dall’indirizzo di ritorno, depositato da CALL per ultimo. Il settimo argomento si trova otto byte sopra.'],
      ['Ritenere che la pila cresca verso gli indirizzi alti.', 'Un PUSH a 64 bit sottrae 8 a RSP. I dati depositati più di recente hanno gli indirizzi più bassi.'],
      ['Scambiare il settimo argomento con l’ottavo.', 'Se si usano due PUSH, l’ottavo precede il settimo. Al termine il settimo si trova all’indirizzo più basso dei due.']
    ],
    saFare: ['Elencare i sei registri degli argomenti, nell’ordine.', 'Calcolare la variazione di RSP dopo PUSH e dopo CALL.', 'Determinare sulla pila gli argomenti oltre il sesto.'],
    esercizi: [
      { d: 'RSP vale 0x7000. Il programma esegue due istruzioni PUSH a 64 bit e poi una CALL. Quanto vale RSP all’ingresso della funzione? Si risponda in esadecimale.', segnaposto: 'Indirizzo esadecimale', giuste: ['0x6fe8', '6fe8', '6fe8h'],
        ok: 'Ogni PUSH sottrae 8 a RSP, e così anche CALL, che deposita l’indirizzo di ritorno. Il totale è di 24 byte: 0x7000 − 0x18 = 0x6FE8.',
        diagnosi: [
          { se: ['0x6ff0', '6ff0'], msg: 'Il valore indicato è RSP dopo i due PUSH. Anche CALL deposita un dato di otto byte, l’indirizzo di ritorno.' },
          { se: ['0x7018', '7018'], msg: 'La pila cresce verso gli indirizzi bassi: ogni dato depositato fa diminuire RSP.' },
          { se: ['0x6976', '6976', '0x6fdc', '6fdc'], msg: 'I 24 byte vanno scritti in esadecimale prima della sottrazione: 24 = 0x18.' },
          { se: ['0x6ffd', '6ffd'], msg: 'Ogni dato depositato occupa otto byte, e i dati sono tre.' }
        ],
        altro: 'Anche l’indirizzo di ritorno occupa otto byte. Per calcolare RSP occorre contare tutti e tre i valori depositati.',
        indizi: ['Due PUSH e una CALL depositano tre dati.', 'Tre dati da otto byte occupano 24 byte, cioè 0x18.', '0x7000 − 0x18.'],
        svolgimento: ['Primo PUSH: RSP = 0x6FF8.', 'Secondo PUSH: RSP = 0x6FF0.', 'CALL deposita l’indirizzo di ritorno: RSP = 0x6FE8.'] },
      { d: 'Una funzione restituisce un intero e riceve nove interi di 64 bit. Con quale operando legge il nono, al proprio ingresso?', guida: 'Si scelga la risposta.', o: [
        { t: '[rsp + 24]', ok: true, fb: 'Sopra l’indirizzo di ritorno si trovano il settimo argomento, a 8 byte dalla cima, l’ottavo a 16 e il nono a 24.' },
        { t: '[rsp + 16]', fb: 'A sedici byte dalla cima si trova l’ottavo argomento. Il nono è nella cella superiore.' },
        { t: '[rsp + 9]', fb: 'Le celle della pila sono larghe otto byte. Le distanze dalla cima sono multipli di 8.' }] }
    ],
    sfida: ['cslez2_6_04_random_assembly_04', 'Espressioni, array e chiamate']
  }
});
SL.unita261 = { REG: ['RDI', 'RSI', 'RDX', 'RCX', 'R8', 'R9'], sede: (i) => (i <= 6 ? ['RDI', 'RSI', 'RDX', 'RCX', 'R8', 'R9'][i - 1] : '[rsp + ' + (i - 6) * 8 + ']') };
