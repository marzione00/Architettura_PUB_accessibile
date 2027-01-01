'use strict';
SL.registra('2.2.4', {
  titolo: 'Combinare i fattori di scala: 7a + 3b − 4',
  obiettivo: 'Obiettivo: costruire prodotti per piccole costanti con LEA e SUB, e riconoscere l’espressione calcolata da una sequenza di questo tipo.',
  concetti: [['puntatore', 'LEA e le scale'], ['operation', 'SUB'], ['tabella', 'Traccia con le lettere']],
  filigrana: ['tabella', 'puntatore', 'operation'],
  richiami: {
    carte: [
      { sim: 'puntatore', da: 'Dall’unità 2.2.3', t: 'LEA', d: 'L’istruzione calcola base + indice × scala + spiazzamento e scrive il numero nella destinazione. La scala vale 1, 2, 4 oppure 8.' },
      { sim: 'input', da: 'Dall’unità 2.2.2', t: 'Gli argomenti', d: 'Con due argomenti interi di 64 bit e un risultato della stessa larghezza, la convenzione System V AMD64 usa RDI e RSI per gli argomenti e RAX per il risultato.' },
      { sim: 'tabella', da: 'Dall’unità 2.1.3', t: 'La traccia', d: 'Una riga per istruzione, una colonna per registro, con il contenuto dopo ogni istruzione.' }
    ],
    domanda: { d: 'Prima di proseguire: RDI contiene 5. Quanto vale RAX dopo `lea rax, [rdi + rdi*2]`?', o: [
      { t: '15', ok: true, fb: 'La base vale 5 e l’indice, moltiplicato per la scala, vale 10. Il totale è 15, cioè tre volte RDI.' },
      { t: '10', fb: 'Il valore indicato è soltanto il termine con la scala. Va sommata anche la base, che vale 5.' },
      { t: '20', fb: 'La scala scritta è 2: l’espressione vale 5 + 5 × 2.' }
    ] }
  },
  idea: {
    titolo: 'Moltiplicare con somme e scale',
    termini: ['sub'],
    testo: [
      'Per calcolare 7a + 3b − 4 con LEA si può partire dal termine 3b. Se lo stesso registro fornisce sia la base sia l’indice, con la scala 2 si ottiene b + 2b. Per esempio, con RSI = 5, `lea rdx, [rsi + rsi*2]` scrive 15 in RDX.',
      'Le scale ammesse sono 1, 2, 4 e 8. Sommando la base all’indice moltiplicato per 4 o per 8, con un solo registro di partenza si ottengono rispettivamente cinque o nove volte il suo valore.',
      'Per ottenere 7a si parte da 8a. L’istruzione `lea rax, [rdi*8]` calcola il primo prodotto e lascia a in RDI. Poi `sub rax, rdi` sottrae a da 8a. L’istruzione [[sub|SUB]] legge la destinazione e la sorgente, scrive la differenza nella destinazione e aggiorna i flag aritmetici.',
      'Nella sequenza in figura si calcola prima 7a in RAX, poi 3b in RDX. L’ultima istruzione, `lea rax, [rax + rdx - 4]`, somma i due termini e sottrae 4 con lo spiazzamento. Il calcolo conserva i 64 bit bassi. Tutti i risultati dell’esperimento sono rappresentabili con segno su 64 bit.',
      { fig: 'scena', w: 720, h: 232, titolo: 'La traccia di 7a + 3b − 4, scritta con le lettere', nota: 'RDI contiene a e RSI contiene b. La prima colonna di valori segue RAX, la seconda RDX. Il punto interrogativo indica un valore iniziale ignoto.', els: [
        SL.el.nota('h1', 330, 0, 'RAX', 'mono'), SL.el.nota('h2', 520, 0, 'RDX', 'mono'),
        SL.el.box('i1', 10, 26, 290, 44, null, 'lea rax, [rdi*8]', '', { cls: 'stretta' }), SL.el.cella('a1', 320, 26, 170, 44, '8a', 'att', { piccola: true }), SL.el.cella('c1', 510, 26, 170, 44, '?', 'off', { piccola: true }),
        SL.el.box('i2', 10, 78, 290, 44, null, 'sub rax, rdi', '', { cls: 'stretta' }), SL.el.cella('a2', 320, 78, 170, 44, '7a', 'att', { piccola: true }), SL.el.cella('c2', 510, 78, 170, 44, '?', 'off', { piccola: true }),
        SL.el.box('i3', 10, 130, 290, 44, null, 'lea rdx, [rsi + rsi*2]', '', { cls: 'stretta' }), SL.el.cella('a3', 320, 130, 170, 44, '7a', '', { piccola: true }), SL.el.cella('c3', 510, 130, 170, 44, '3b', 'att', { piccola: true }),
        SL.el.box('i4', 10, 182, 290, 44, null, 'lea rax, [rax + rdx - 4]', '', { cls: 'stretta' }), SL.el.cella('a4', 320, 182, 170, 44, '7a + 3b − 4', 'on', { piccola: true, cls: 'minuta' }), SL.el.cella('c4', 510, 182, 170, 44, '3b', '', { piccola: true })] },
      'Per ricostruire un’espressione dal codice conviene annotare i registri dopo ogni scrittura. Nell’ultima riga RAX compare sia fra le parentesi sia come destinazione. La base è il valore precedente, 7a. RAX riceve la somma finale solo dopo il calcolo dell’indirizzo.',
      'In questa sequenza le due LEA finali conservano i flag prodotti da SUB. Il programma potrebbe quindi usarli per esaminare la differenza 8a − a. Per sapere se la somma finale è zero servirebbe una verifica distinta.'
    ]
  },
  esperimento: {
    faremo: [
      'La funzione riceve due interi con segno di 64 bit in RDI e RSI. La traccia associa a ogni risultato l’espressione in a e b che lo ha prodotto.',
      'Con a = 3 e b = 2 il primo termine vale 21. Con a = −3 si può verificare quali righe cambiano e perché RDX conserva lo stesso valore finale.'
    ],
    vedrai: [
      ['tabella', 'Le istruzioni', 'A sinistra: le quattro istruzioni della funzione.'],
      ['register', 'La traccia', 'Al centro: RDI, RSI, RAX e RDX dopo ogni istruzione.'],
      ['alu', 'Il significato', 'In basso: l’espressione che l’istruzione corrente ha appena costruito.']
    ]
  },
  lab: {
    titolo: 'La funzione che calcola 7a + 3b − 4',
    scena: { w: 860, h: 372 },
    atti: ['L’ingresso', 'Il termine 7a', 'Il termine 3b', 'La somma finale'],
    controlli: [
      { id: 'a', tipo: 'num', eti: 'a, in RDI', min: -5, max: 9, salti: [1], valore: 3 },
      { id: 'b', tipo: 'num', eti: 'b, in RSI', min: -5, max: 9, salti: [1], valore: 2 }
    ],
    previsione: {
      domanda: (p) => 'All’ingresso RDI = ' + SL.x86.num(p.a) + ' e RSI = ' + SL.x86.num(p.b) + '. La funzione esegue `lea rax, [rdi*8]`, `sub rax, rdi`, `lea rdx, [rsi + rsi*2]`, `lea rax, [rax + rdx - 4]`. Quanto varrà RAX al ritorno?',
      opzioni: (p) => Array.from(new Set([7 * p.a + 3 * p.b - 4, 8 * p.a + 3 * p.b - 4, 7 * p.a + 2 * p.b - 4, 7 * p.a + 3 * p.b])).sort((x, y) => x - y).map((v) => [v, SL.x86.num(v)])
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta.' : 'La previsione era ' + SL.x86.num(pred) + '.') + ' In RAX si ottiene prima 7a = ' + SL.x86.num(7 * p.a) + ' e in RDX si calcola 3b = ' + SL.x86.num(3 * p.b) + '. Sottraendo 4 alla loro somma si ottiene ' + SL.x86.num(esito) + '.',
    costruisci(p) {
      const el = SL.el, X = SL.x86, N = X.num, passi = [];
      const a = p.a, b = p.b, a8 = 8 * a, a7 = 7 * a, b3 = 3 * b, fin = a7 + b3 - 4, PAR = (v) => (v < 0 ? '(' + N(v) + ')' : N(v));
      const IST = ['all’ingresso', 'lea rax, [rdi*8]', 'sub rax, rdi', 'lea rdx, [rsi + rsi*2]', 'lea rax, [rax + rdx - 4]'];
      const T = [[a, b, null, null], [a, b, a8, null], [a, b, a7, null], [a, b, a7, b3], [a, b, fin, b3]];
      const quadro = (o) => X.traccia({ ist: IST, colonne: ['RDI · a', 'RSI · b', 'RAX', 'RDX'], T, riga: o.riga, leggi: o.leggi, scrive: o.scrive, evid: 2 }).concat([
        el.box('sig', 40, 304, 260, 56, 'espressione', o.sig || '·', o.sig ? 'att' : '', { cls: 'stretta' }),
        el.box('cal', 330, 304, 500, 56, 'calcolo della riga', o.calcolo || '·', o.calcolo ? 'on' : '', { cls: 'stretta' })]);
      const hud = (k) => [['Istruzioni eseguite', k + ' su 4', 'a'], ['RAX', T[k][2] == null ? '?' : N(T[k][2])], ['RDX', T[k][3] == null ? '?' : N(T[k][3]), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.riga), els: quadro(o) }, extra));

      P({ riga: 0 }, 0, 'L’ingresso nella funzione', 'I due argomenti sono nei registri previsti dalla convenzione: a = ' + N(a) + ' in RDI e b = ' + N(b) + ' in RSI. Il contenuto iniziale di RAX e RDX è ignoto.');
      P({ riga: 1, leggi: [0], scrive: 2, sig: '8a', calcolo: PAR(a) + ' × 8 = ' + N(a8) }, 1, 'Otto volte a', 'La prima LEA impiega RDI come indice, con la scala 8, senza altri termini. Il risultato è ' + N(a8) + '. In RDI resta ' + N(a) + '.',
        { calc: PAR(a) + ' × 8 = ' + N(a8), chiedi: { d: 'RAX contiene 8a. Quale operazione dà 7a per ogni valore di a?', o: ['Sottraendo a', 'Sottraendo 1', 'Sottraendo 8'], g: 0, no: 'Sette volte a è otto volte a meno una volta a: 8a − a.' } });
      P({ riga: 2, leggi: [0, 2], scrive: 2, sig: '8a − a = 7a', calcolo: N(a8) + ' − ' + PAR(a) + ' = ' + N(a7) }, 1, 'Sette volte a', 'SUB sottrae RDI da RAX e scrive la differenza in RAX. Si ottiene ' + N(a7) + ', pari a 7a.', { calc: N(a8) + ' − ' + PAR(a) + ' = ' + N(a7) });
      const fo = Array.from(new Set([fin, a7 + b3, a7 + b3 + 4])).sort((x, y) => x - y);
      P({ riga: 3, leggi: [1], scrive: 3, sig: 'b + 2b = 3b', calcolo: PAR(b) + ' + ' + PAR(b) + ' × 2 = ' + N(b3) }, 2, 'Tre volte b', 'La seconda LEA impiega RSI due volte: come base e come indice con la scala 2. La somma dà tre volte b, valore conservato in RDX. RAX conserva 7a.',
        { calc: PAR(b) + ' + ' + PAR(b) + ' × 2 = ' + N(b3), chiedi: { d: 'RAX contiene ' + N(a7) + ' e RDX contiene ' + N(b3) + '. Quanto varrà RAX dopo `lea rax, [rax + rdx - 4]`?', o: fo.map(N), g: fo.indexOf(fin), no: 'L’espressione fra parentesi vale ' + N(a7) + ' + ' + PAR(b3) + ' − 4 = ' + N(fin) + '.' } });
      P({ riga: 4, leggi: [2, 3], scrive: 2, sig: '7a + 3b − 4', calcolo: N(a7) + ' + ' + PAR(b3) + ' − 4 = ' + N(fin) }, 3, 'La somma finale', 'L’ultima LEA impiega RAX come base, RDX come indice con la scala 1 e −4 come spiazzamento. In RAX è scritta la somma dei due termini, diminuita di quattro.', { calc: N(a7) + ' + ' + PAR(b3) + ' − 4 = ' + N(fin) });
      P({ riga: 4, sig: '7a + 3b − 4', calcolo: '7 × ' + PAR(a) + ' + 3 × ' + PAR(b) + ' − 4 = ' + N(fin) }, 3, 'L’espressione riconosciuta', 'Con a = ' + N(a) + ' e b = ' + N(b) + ' il valore restituito è ' + N(fin) + '. Gli argomenti si trovano ancora in RDI e in RSI.', { calc: '7a + 3b − 4 = ' + N(fin) });
      return { passi, esito: fin };
    }
  },
  bilancio: {
    regola: [
      'Usando un registro sia come base sia come indice, LEA può calcolare 3a, 5a o 9a. Per 7a si possono combinare due istruzioni che calcolano prima 8a e poi 8a − a.',
      'SUB aggiorna i flag aritmetici e LEA li conserva. Nel programma dell’esempio, anche dopo l’ultima LEA i flag descrivono la sottrazione.'
    ],
    errori: [
      ['Scrivere una scala inesistente.', 'Le scale ammesse sono 1, 2, 4 e 8. Una moltiplicazione per 7 scritta come `[rdi*7]` è rifiutata.'],
      ['Omettere la base.', '`[rdi + rdi*2]` vale tre volte RDI. Il termine con la scala, da solo, ne vale due.'],
      ['Sovrascrivere un termine ancora necessario.', 'Il termine 3b è costruito in RDX affinché 7a resti in RAX fino alla somma finale.']
    ],
    saFare: ['Calcolare il valore scritto da una LEA con base, indice, scala e spiazzamento.', 'Costruire un prodotto per una piccola costante con LEA e SUB.', 'Riconoscere l’espressione calcolata da una sequenza di LEA, ADD e SUB.'],
    esercizi: [
      { d: 'RDI contiene 6. Quanto vale RAX dopo `lea rax, [rdi + rdi*4]`?', segnaposto: 'Un numero', giuste: ['30', 'trenta'],
        ok: 'La base vale 6 e il termine con la scala 6 × 4 = 24. Il totale è 30, cioè cinque volte RDI.',
        diagnosi: [
          { se: ['24'], msg: 'Il valore indicato è soltanto il termine con la scala. Va sommata anche la base, che vale 6.' },
          { se: ['10'], msg: '6 + 4 dà 10. La scala moltiplica l’indice, quindi il termine da aggiungere a 6 è 6 × 4.' },
          { se: ['48'], msg: 'La somma segue la moltiplicazione: 6 + 6 × 4.' }
        ],
        altro: 'Il valore è diverso. Si calcoli prima indice × scala, poi si sommi la base.',
        indizi: ['L’espressione è base + indice × scala.', 'Base e indice sono il medesimo registro, che vale 6.', '6 + 6 × 4.'],
        svolgimento: ['Indice × scala: 6 × 4 = 24.', 'Aggiunta della base: 24 + 6 = 30.', 'RAX = 30, cioè 5 × RDI.'] },
      { d: 'Quale istruzione calcola nove volte RDI in RAX per ogni valore di partenza, conservando i 64 bit bassi?', guida: 'Si scelga la risposta.', o: [
        { t: 'lea rax, [rdi + rdi*8]', ok: true, fb: 'La base vale una volta RDI e il termine con la scala otto volte: in totale nove.' },
        { t: 'lea rax, [rdi + rdi*4]', fb: 'La scala 4 e la base danno in totale cinque volte RDI.' },
        { t: 'lea rax, [rdi*8 + 1]', fb: 'Lo spiazzamento aggiunge la costante 1. Il risultato sarebbe 8 × RDI + 1.' }] }
    ],
    sfida: ['cslez2_2_02_random_assembly_02', 'Incrementi, somme e combinazioni lineari']
  }
});
