'use strict';
SL.registra('2.2.2', {
  titolo: 'Tre argomenti per calcolare a × b + c',
  obiettivo: 'Obiettivo: tradurre a × b + c in tre istruzioni e seguire gli aggiornamenti di EAX.',
  concetti: [['input', 'Argomenti nei registri'], ['operation', 'IMUL'], ['output', 'Risultato in EAX']],
  filigrana: ['operation', 'register', 'output'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 2.1.3', t: 'La traccia', d: 'Una riga per istruzione, una colonna per registro. Un registro non scritto dall’istruzione conserva il valore precedente.' },
      { sim: 'strati', da: 'Dall’unità 2.1.2', t: 'Le viste da 32 bit', d: 'EAX, EDI, ESI ed EDX sono le metà basse di RAX, RDI, RSI e RDX. La scrittura di una di esse azzera la metà alta.' },
      { sim: 'file', da: 'Dall’unità 1.1.1', t: 'Le funzioni', d: 'Quando un programma chiama una funzione, può passarle dei dati, gli argomenti. La funzione può restituire un valore al chiamante.' }
    ],
    domanda: { d: 'Prima di proseguire: EAX contiene 4 ed ECX contiene 9. Quanto vale ECX dopo `add eax, ecx`?', o: [
      { t: '9', ok: true, fb: 'ECX è la sorgente: è letto e resta invariato. Il risultato, 13, è scritto in EAX.' },
      { t: '13', fb: 'La somma è scritta nella destinazione, che in sintassi Intel è il primo operando: EAX.' },
      { t: '4', fb: 'In questa istruzione ADD scrive in EAX. ECX conserva 9.' }
    ] }
  },
  idea: {
    titolo: 'Da EDI, ESI ed EDX al risultato in EAX',
    termini: ['convenzione di chiamata', 'imul'],
    testo: [
      'Una funzione riceve tre interi con segno di 32 bit e restituisce a × b + c, ancora su 32 bit. Per eseguire il calcolo deve sapere dove trovare i tre valori. Chi la chiama deve sapere dove leggere il risultato.',
      'La [[convenzione di chiamata]] stabilisce queste posizioni. Con la convenzione System V AMD64 usata su Linux x86-64, la funzione dell’esempio riceve a in EDI, b in ESI e c in EDX. Al ritorno il chiamante legge EAX. Per argomenti e risultato interi di 64 bit si userebbero RDI, RSI, RDX e RAX. Il capitolo 2.6 descrive le altre regole della convenzione.',
      'Con `mov eax, edi` la funzione copia il primo fattore in EAX. L’istruzione `imul eax, esi` legge quel valore e lo moltiplica per b. Questa forma di [[imul|IMUL]] usa la destinazione anche come primo fattore. Se si omettesse la copia iniziale, il prodotto dipenderebbe dal vecchio contenuto di EAX.',
      'In EAX restano i 32 bit bassi del prodotto. Se il prodotto con segno richiede più di 32 bit, IMUL pone CF e OF a 1. Altrimenti li pone entrambi a 0. Nell’esperimento i prodotti e le somme rientrano sempre nell’intervallo con segno.',
      { fig: 'scena', w: 700, h: 100, titolo: 'Posizione dei dati all’ingresso e all’uscita', nota: 'I tre registri degli argomenti sono soltanto letti. Il risultato è costruito in EAX.', els: [
        SL.el.box('a', 10, 8, 150, 80, 'EDI', 'a', 'on'), SL.el.box('b', 170, 8, 150, 80, 'ESI', 'b', 'on'), SL.el.box('c', 330, 8, 150, 80, 'EDX', 'c', 'on'),
        SL.el.linea('l', 480, 48, 530, 48, 'att'), SL.el.box('d', 530, 8, 160, 80, 'EAX', 'a × b + c', 'att', { cls: 'stretta' })] },
      'Il terzo argomento è ancora in EDX. Con `add eax, edx` la funzione lo aggiunge al prodotto. Questa istruzione aggiorna i flag aritmetici. Per verificare un eventuale overflow del prodotto bisognerebbe esaminare OF prima di ADD.',
      'Con a = 4, b = 7 e c = 3, EAX contiene prima 4, poi 28 e infine 31. Con b = −7 la sequenza diventa 4, −28, −25. Il valore finale di EAX è 0xFFFFFFE7. La scrittura a 32 bit ha azzerato la metà alta di RAX, quindi per leggere −25 si devono interpretare i 32 bit di EAX in complemento a due.'
    ]
  },
  esperimento: {
    faremo: [
      'La traccia riporta i tre argomenti e i valori che MOV, IMUL e ADD scrivono in EAX. I controlli permettono di scegliere anche un fattore b negativo.',
      'Con b = −7 si può seguire il segno del prodotto. Con c = 0 si osserva una scrittura in EAX che lascia invariato il numero.'
    ],
    vedrai: [
      ['tabella', 'Le istruzioni', 'A sinistra: le tre istruzioni di calcolo fra ingresso e ritorno.'],
      ['register', 'La traccia', 'Al centro: EDI, ESI, EDX ed EAX dopo ogni istruzione.'],
      ['alu', 'Il calcolo', 'In basso: l’operazione svolta nella riga corrente.']
    ]
  },
  lab: {
    titolo: 'La funzione che calcola a × b + c',
    scena: { w: 860, h: 372 },
    atti: ['L’ingresso', 'Il corpo della funzione', 'Il ritorno'],
    controlli: [
      { id: 'a', tipo: 'num', eti: 'a, in EDI', min: 2, max: 9, salti: [1], valore: 4 },
      { id: 'b', tipo: 'scelta', eti: 'b, in ESI', opzioni: [[7, '7'], [-7, '−7'], [3, '3'], [-2, '−2'], [10, '10']], valore: 7 },
      { id: 'c', tipo: 'num', eti: 'c, in EDX', min: 0, max: 9, salti: [1], valore: 3 }
    ],
    previsione: {
      domanda: (p) => 'All’ingresso EDI = ' + p.a + ', ESI = ' + SL.x86.num(p.b) + ', EDX = ' + p.c + '. La funzione esegue `mov eax, edi`, `imul eax, esi`, `add eax, edx`. Quale intero con segno di 32 bit restituisce la funzione?',
      opzioni: (p) => Array.from(new Set([p.a * p.b + p.c, p.a * (p.b + p.c), p.a + p.b + p.c, p.a * p.b])).sort((x, y) => x - y).map((v) => [v, SL.x86.num(v)])
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta.' : 'La previsione era ' + SL.x86.num(pred) + '.') + ' IMUL scrive ' + SL.x86.num(p.a * p.b) + ' in EAX. ADD aggiunge ' + p.c + ' e il risultato è ' + SL.x86.num(esito) + '.',
    costruisci(p) {
      const el = SL.el, N = SL.x86.num, passi = [];
      const a = p.a, b = p.b, c = p.c, prod = a * b, fin = prod + c;
      const IST = ['all’ingresso', 'mov eax, edi', 'imul eax, esi', 'add eax, edx', 'ritorno'];
      const T = [[a, b, c, null], [a, b, c, a], [a, b, c, prod], [a, b, c, fin], [a, b, c, fin]];
      const Y = (k) => 30 + k * 54, COL = ['EDI', 'ESI', 'EDX', 'EAX'];
      const quadro = (o) => {
        const els = [el.nota('h', 40, 0, 'ISTRUZIONE', 'mono')];
        COL.forEach((n, j) => els.push(el.nota('h' + j, 330 + j * 128, 0, n + (j === 0 ? ' · a' : j === 1 ? ' · b' : j === 2 ? ' · c' : ''), 'mono', j === 3 ? 'att' : '')));
        IST.forEach((t, k) => els.push(el.box('i' + k, 40, Y(k), 260, 46, null, t, k === o.riga ? 'att' : k < o.riga ? 'on' : '', { cls: 'stretta' })));
        for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) {
          const vista = k <= o.riga, v = T[k][j];
          els.push(el.cella('t' + k + j, 330 + j * 128, Y(k), 116, 46, !vista ? '·' : v == null ? '?' : N(v), !vista || v == null ? 'off' : (o.leggi || []).includes(j) && k === o.riga - 1 ? 'att' : k === o.riga && j === 3 && o.riga > 0 && o.riga < 4 ? 'att' : 'on', { piccola: true }));
        }
        els.push(el.box('cal', 330, 304, 500, 56, 'calcolo della riga', o.calcolo || '·', o.calcolo ? 'att' : '', { cls: 'stretta' }));
        els.push(el.box('rit', 40, 304, 260, 56, 'valore restituito', o.riga === 4 ? N(fin) : '·', o.riga === 4 ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (k) => [['Istruzioni eseguite', Math.min(3, k) + ' su 3', 'a'], ['EAX', T[k][3] == null ? '?' : N(T[k][3])], ['EDX', c, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.riga), els: quadro(o) }, extra));

      P({ riga: 0 }, 0, 'Gli argomenti', 'Il chiamante ha passato ' + a + ' in EDI, ' + N(b) + ' in ESI e ' + c + ' in EDX. Il punto interrogativo indica che il contenuto iniziale di EAX è ignoto.');
      const o1 = Array.from(new Set([prod, a + b, a])).sort((x, y) => x - y);
      P({ riga: 1, leggi: [0], calcolo: 'EAX ← EDI = ' + a }, 1, 'Il primo fattore è copiato in EAX', 'La funzione copia a nel registro del risultato. EDI è soltanto letto e conserva ' + a + '.',
        { calc: 'EAX = ' + a, chiedi: { d: 'EAX contiene ' + a + ' ed ESI contiene ' + N(b) + '. Quanto varrà EAX dopo `imul eax, esi`?', o: o1.map(N), g: o1.indexOf(prod), no: 'IMUL moltiplica la destinazione per la sorgente: ' + a + ' × ' + (b < 0 ? '(' + N(b) + ')' : b) + ' = ' + N(prod) + '.' } });
      P({ riga: 2, leggi: [1, 3], calcolo: a + ' × ' + (b < 0 ? '(' + N(b) + ')' : b) + ' = ' + N(prod) }, 1, 'Il prodotto', 'IMUL moltiplica i valori di EAX ed ESI. In EDI resta ' + a + '. Il prodotto è ' + N(prod) + ', rappresentato in EAX da ' + SL.x86.esa(BigInt.asUintN(32, BigInt(prod)), 8) + '.',
        { calc: a + ' × ' + (b < 0 ? '(' + N(b) + ')' : b) + ' = ' + N(prod), chiedi: { d: 'Resta da eseguire la somma con c. In quale registro si trova c a questo punto?', o: ['In EDX, dove è stato ricevuto', 'In EAX, insieme al prodotto', 'È andato perduto'], g: 0, no: 'Nessuna istruzione ha scritto EDX, e c vi si trova quindi ancora.' } });
      P({ riga: 3, leggi: [2, 3], calcolo: N(prod) + ' + ' + c + ' = ' + N(fin) }, 1, 'La somma', c === 0 ? 'ADD scrive la somma in EAX. Poiché il terzo argomento è zero, il valore resta ' + N(prod) + '.' : 'ADD aggiunge il contenuto di EDX al prodotto e scrive ' + N(fin) + ' in EAX.', { calc: N(prod) + ' + ' + c + ' = ' + N(fin) });
      P({ riga: 4 }, 2, 'Il ritorno', 'Il chiamante legge ' + N(fin) + ' in EAX. In questa sequenza EDI, ESI ed EDX conservano gli argomenti perché compaiono solo come sorgenti.', { calc: 'EAX = ' + a + ' × ' + (b < 0 ? '(' + N(b) + ')' : b) + ' + ' + c + ' = ' + N(fin) });
      return { passi, esito: fin };
    }
  },
  bilancio: {
    regola: [
      'Per una funzione con tre argomenti interi di 32 bit e risultato dello stesso tipo la convenzione System V AMD64 assegna gli argomenti a EDI, ESI ed EDX e il risultato a EAX.',
      'Nella forma a due operandi IMUL usa il valore iniziale della destinazione e vi scrive la parte bassa del prodotto. Qui EAX contiene prima a, poi a × b e infine a × b + c.'
    ],
    errori: [
      ['Lasciare il risultato solo in EDI.', 'Al ritorno il chiamante cerca il risultato in EAX.'],
      ['Perdere un dato ancora necessario.', 'Con `imul edi, esi` il prodotto sostituisce a in EDI. Per riusare a occorre conservarne una copia.'],
      ['Sommare prima di moltiplicare.', 'Aggiungendo c a b prima di moltiplicare per a si calcolerebbe a × (b + c).']
    ],
    saFare: ['Indicare i registri che ricevono i primi tre argomenti interi e il registro del risultato.', 'Tradurre a × b + c in tre istruzioni.', 'Compilare la traccia e ricavare i risultati intermedi.'],
    esercizi: [
      { d: 'All’ingresso di una funzione EDI = 6, ESI = −4 ed EDX = 10. Le istruzioni di calcolo sono `mov eax, edi`, `imul eax, esi`, `add eax, edx`. Quale valore con segno si legge in EAX al ritorno?', segnaposto: 'Un numero, con il segno', giuste: ['-14', '−14'],
        ok: 'Il prodotto 6 × (−4) vale −24. Sommando 10 si ottiene −14.',
        diagnosi: [
          { se: ['36'], msg: '36 è il valore di 6 × (−4 + 10). Nella sequenza proposta IMUL precede ADD.' },
          { se: ['-24', '−24'], msg: 'Il valore indicato è il prodotto. Resta l’ultima istruzione, che aggiunge il contenuto di EDX.' },
          { se: ['34'], msg: 'Il prodotto di 6 per −4 è negativo: −24.' },
          { se: ['14'], msg: 'Il valore assoluto è corretto. Il prodotto vale −24, e la somma con 10 resta negativa.' }
        ],
        altro: 'Il valore è diverso. Si compili la traccia di EAX, una riga per istruzione.',
        indizi: ['Dopo la prima istruzione EAX vale 6.', 'Dopo la seconda EAX vale 6 × (−4) = −24.', 'La terza aggiunge il contenuto di EDX, che vale 10.'],
        svolgimento: ['`mov eax, edi`: EAX = 6.', '`imul eax, esi`: EAX = 6 × (−4) = −24.', '`add eax, edx`: EAX = −24 + 10 = −14.'] },
      { d: 'EDI contiene a. Dopo `mov eax, edi`, `imul eax, esi` e `add eax, edx`, che cosa contiene EDI per ogni scelta degli argomenti?', guida: 'Si scelga la risposta.', o: [
        { t: 'Ancora il valore di a', ok: true, fb: 'EDI compare soltanto come sorgente della prima istruzione. Nessuna istruzione lo ha scritto.' },
        { t: 'Il prodotto a × b', fb: 'Il prodotto è stato scritto in EAX, la destinazione di IMUL.' },
        { t: 'Zero', fb: 'La lettura lascia invariato un registro. EDI conserva il primo argomento.' }] }
    ],
    sfida: ['cslez2_2_01_random_assembly_01', 'Copia e aritmetica nei registri']
  }
});
