'use strict';
SL.registra('1.6.3', {
  titolo: 'Arrotondamento, distanza tra valori e programmi',
  obiettivo: 'Obiettivo: calcolare la distanza fra numeri adiacenti in binary32 e prevedere il risultato di una serie di somme arrotondate.',
  concetti: [['lente', 'Precisione'], ['virgola', 'Distanza'], ['conflitto', 'Arrotondamento']],
  filigrana: ['lente', 'virgola', 'conflitto'],
  richiami: {
    carte: [
      { sim: 'virgola', da: 'Dall’unità 1.6.2', t: 'Mantissa ed esponente', d: 'In binary32 la mantissa di un numero normale ha 24 cifre binarie, compreso l’1 implicito. L’esponente determina il peso di ciascuna cifra.' },
      { sim: 'lente', da: 'Dall’unità 1.6.1', t: 'La precisione', d: 'Nell’esperimento con otto cifre dopo la virgola si conservavano le prime otto e si scartavano le altre. È il troncamento.' },
      { sim: 'bilancio', da: 'Dall’unità 1.2.2', t: 'I pesi raddoppiano', d: 'Ogni posizione binaria ha peso doppio rispetto a quella alla sua destra.' }
    ],
    domanda: { d: 'Prima di proseguire: una mantissa ha 24 cifre binarie e la prima ha peso 16. Quale peso ha la seconda?', o: [
      { t: '32', fb: 'I pesi raddoppiano procedendo verso sinistra. La seconda cifra si trova a destra della prima e ha peso dimezzato.' },
      { t: '8', ok: true, fb: 'Ogni cifra ha peso pari alla metà di quella alla sua sinistra.' },
      { t: '15', fb: 'I pesi binari si dimezzano a ogni posizione: 16, 8, 4, 2.' }
    ] }
  },
  idea: {
    titolo: 'La distanza fra due valori consecutivi',
    termini: ['arrotondamento', 'pareggio al pari'],
    testo: [
      'Il numero 1 ha come successore in binary32 il numero 1 + 2^−23. La differenza corrisponde al peso dell’ultimo bit della mantissa. Appena sotto 1 l’esponente è −1 e il passo è dimezzato. Per indicare la distanza a una potenza di due occorre quindi precisare da quale lato la si misura.',
      'Per i numeri normali positivi con esponente e, la prima delle 24 cifre pesa 2^e e l’ultima pesa 2^(e−23). Questo è il passo verso il valore successivo finché il successivo è finito. Per esempio, da 1024 fino a 2048 escluso il passo è 2^−13 = 1/8192. Fra zero e il minimo normale positivo i valori sono invece equidistanti, con passo 2^−149.',
      { fig: 'scena', w: 700, h: 214, titolo: 'Passo verso il successivo in binary32', nota: 'La prima colonna indica l’intervallo di partenza, con limite destro escluso. La seconda indica il passo.', els: [
        SL.el.box('a1', 10, 6, 330, 44, null, '[1, 2)', '', { cls: 'stretta' }), SL.el.box('b1', 360, 6, 330, 44, null, '2^−23', 'on', { cls: 'stretta' }),
        SL.el.box('a2', 10, 58, 330, 44, null, '[1024, 2048)', '', { cls: 'stretta' }), SL.el.box('b2', 360, 58, 330, 44, null, '1/8192', 'on', { cls: 'stretta' }),
        SL.el.box('a3', 10, 110, 330, 44, null, '[2^23, 2^24)', '', { cls: 'stretta' }), SL.el.box('b3', 360, 110, 330, 44, null, '1', 'att', { cls: 'stretta' }),
        SL.el.box('a4', 10, 162, 330, 44, null, '[2^24, 2^25)', '', { cls: 'stretta' }), SL.el.box('b4', 360, 162, 330, 44, null, '2', 'on', { cls: 'stretta' })] },
      'Il risultato esatto di una somma può trovarsi fra due valori rappresentabili. L’[[arrotondamento]] dipende dalla modalità scelta. In questo capitolo si conserva il valore più vicino dopo ogni singola somma.',
      'A metà esatta si applica il [[pareggio al pari]]. Si sceglie il valore con l’ultimo bit della mantissa a 0. I due interi 16 777 216 e 16 777 218 sono entrambi pari. Solo il primo ha il bit finale della mantissa a 0. Perciò 16 777 217 si arrotonda a 16 777 216. Il pareggio successivo, 16 777 219, si risolve verso l’alto, a 16 777 220.',
      'Un contatore binary32 che parte da 0 e cresce di 1 a ogni passo si ferma a 2^24 = 16 777 216. Ogni volta riparte dal valore appena arrotondato. Aggiungere 1 due volte lo lascia fermo, mentre aggiungere 2 in una sola operazione lo porta a 16 777 218. Per un conteggio esatto conviene scegliere un intero con intervallo sufficiente.',
      'Anche la conversione delle costanti può introdurre un errore. In C, con costanti e somme arrotondate al più vicino in binary64, `0.1 + 0.2 == 0.3` è falso. La somma arrotondata è il valore immediatamente successivo a quello memorizzato per 0,3. Anche sommando dieci volte 0,1 si vede l’effetto della precisione. Partendo da zero e arrotondando a ogni passo si arriva appena sopra 1 in binary32 e appena sotto 1 in binary64. Il confronto `==` verifica l’uguaglianza numerica. Per esempio, +0 e −0 risultano uguali pur avendo codifiche diverse.',
      'Per confrontare misure finite si può stabilire una tolleranza assoluta a e una relativa r in base alla precisione richiesta. Il criterio `|x − y| ≤ a + r × max(|x|, |y|)` ammette uno scarto assoluto vicino a zero e lo adegua alla scala dei dati. Con x = 1 000 000, y = 1 000 000,4 e a = 0,01, lo scarto di 0,4 è accettabile per r = 10^−6 e supera il limite per r = 10^−8.'
    ]
  },
  esperimento: {
    faremo: [
      'Si sceglie un valore di partenza e si aggiunge 1 da una a quattro volte. Dopo ogni somma si conserva il risultato in binary32.',
      'Alla fine si confronta il valore ottenuto con il totale esatto e con il risultato di una sola somma che aggiunge tutti gli incrementi insieme.'
    ],
    vedrai: [
      ['virgola', 'Il righello', 'Per ogni intero è indicato se il formato lo rappresenta esattamente. Le eventuali tacche fra due interi sono omesse.'],
      ['lente', 'La distanza', 'In alto: la distanza fra due tacche adiacenti a questa grandezza.'],
      ['conflitto', 'Esatto e conservato', 'In basso: il risultato esatto di ogni somma e il valore conservato in memoria.']
    ]
  },
  lab: {
    titolo: 'Aggiunta di uno a un numero grande',
    scena: { w: 860, h: 320 },
    atti: ['Il numero di partenza', 'Le tacche', 'Le aggiunte', 'Il confronto'],
    nota: 'Il numero dei passi dipende dal numero delle aggiunte: due passi per ciascuna.',
    controlli: [
      { id: 'x', tipo: 'scelta', eti: 'Numero di partenza', opzioni: [16, 1024, 8388608, 16777216, 16777218, 33554432].map((x) => [x, SL.num(x)]), valore: 16777216 },
      { id: 'k', tipo: 'num', eti: 'Aggiunte di 1', min: 1, max: 4, salti: [1], valore: 3 }
    ],
    previsione: {
      domanda: (p) => 'Partendo da ' + SL.num(p.x) + ', si aggiunge 1 ' + (p.k === 1 ? 'una volta' : p.k + ' volte') + '. Dopo ogni somma si arrotonda in binary32 al più vicino, con pareggio al pari. Qual è il valore finale?',
      opzioni: (p) => [0, 1, 2, 3, 4].map((j) => [p.x + j, SL.num(p.x + j)])
    },
    confronto: (pred, esito, p) => 'Valore previsto: ' + SL.num(pred) + '. Valore finale: ' + SL.num(esito) + '. ' +
      (p.x < 16777216 ? 'Il formato rappresenta tutti gli interi attraversati.' :
        'Ogni somma parte dal valore conservato al passo precedente. Con il pareggio al pari conta l’ultimo bit della mantissa.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      const x = p.x, e = Math.floor(Math.log2(x)), passoT = Math.pow(2, e - 23);
      const rapp = (v) => Math.fround(v) === v;
      const T = (v) => v >= 1 ? String(v) : '1/' + SL.num(1 / v);
      let cur = x, mostraTacche = false, esatto = null, fatte = 0;
      const quadro = (o) => {
        o = o || {};
        const els = [el.box('di', 40, 10, 420, 70, 'passo verso il successivo', mostraTacche ? T(passoT) : '·', o.att === 'di' ? 'att' : '', { sim: 'lente', riga: true }),
          el.nota('t1', 40, 104, 'IL RIGHELLO, DA ' + SL.num(x) + ' IN AVANTI', 'mono')];
        for (let j = 0; j < 5; j++) {
          const v = x + j, c = !mostraTacche ? '' : rapp(v) ? (v === cur ? 'on' : '') : 'off';
          els.push(el.cella('r' + j, 40 + j * 160, 150, 146, 54, SL.num(v), o.dove === j ? 'att' : c, { cls: 'minuta', so: j === 0 ? 'partenza' : '+ ' + j, gi: mostraTacche ? (rapp(v) ? 'esatto' : 'tra due tacche') : null }));
        }
        els.push(el.box('ex', 40, 244, 380, 66, o.fine ? 'totale senza arrotondamenti' : 'somma esatta di questo passo', esatto === null ? '·' : SL.num(esatto), o.att === 'ex' ? 'att' : '', { cls: 'stretta' }));
        els.push(el.box('me', 450, 244, 380, 66, 'valore conservato in memoria', SL.num(cur), o.att === 'me' ? 'att' : 'on', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Aggiunte eseguite', fatte + ' di ' + p.k, 'a'], ['Distanza fra tacche', mostraTacche ? T(passoT) : '·'], ['In memoria', SL.num(cur), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Il numero di partenza', 'Il valore iniziale ' + SL.num(x) + ' è rappresentabile in binary32. Il suo esponente è ' + e + ' e il primo bit della mantissa pesa ' + SL.num(2 ** e) + '.');
      mostraTacche = true;
      P({ att: 'di' }, 1, 'Il peso dell’ultima cifra', 'Tra la prima e l’ultima cifra ci sono 23 dimezzamenti. Il passo verso il successivo è ' + T(passoT) + '.', { calc: SL.num(2 ** e) + ' / 8 388 608 = ' + T(passoT) });
      P({}, 1, 'Gli interi rappresentabili', passoT <= 1
        ? 'Le tacche distano ' + T(passoT) + ', e tutti gli interi mostrati cadono quindi su una tacca.' + (passoT < 1 ? ' Fra un intero e il successivo se ne trovano molte altre.' : '')
        : 'Le tacche distano ' + T(passoT) + '. Dei cinque interi mostrati sono rappresentabili soltanto quelli che distano da ' + SL.num(x) + ' un multiplo di ' + T(passoT) + '. Gli altri cadono fra due tacche.',
        { chiedi: { d: 'Aggiungendo 1 a ' + SL.num(x) + ' il risultato esatto è ' + SL.num(x + 1) + '. Il formato lo può conservare?', o: ['Sì, cade su una tacca', 'No, cade fra due tacche'], g: rapp(x + 1) ? 0 : 1, no: 'Le tacche distano ' + T(passoT) + ' a questa grandezza.' } });
      for (let i = 0; i < p.k; i++) {
        esatto = cur + 1;
        P({ att: 'ex', dove: esatto - x <= 4 ? esatto - x : null }, 2, 'Aggiunta ' + (i + 1) + ': il risultato esatto', 'In memoria si trova ' + SL.num(cur) + '. Aggiungendo 1, il risultato esatto è ' + SL.num(esatto) + '.', { calc: SL.num(cur) + ' + 1 = ' + SL.num(esatto) });
        const prima = cur;
        cur = Math.fround(esatto);
        fatte++;
        let come;
        if (cur === esatto) come = 'Il valore ' + SL.num(esatto) + ' è rappresentabile esattamente in binary32.';
        else if (passoT === 2) come = 'Il risultato è a metà fra ' + SL.num(prima) + ' e ' + SL.num(prima + 2) +
          '. Il valore ' + SL.num(cur) + ' ha l’ultimo bit della mantissa a 0. Il pareggio si risolve verso ' +
          (cur === prima ? 'il basso.' : 'l’alto.');
        else come = 'Il risultato dista 1 da ' + SL.num(prima) + ' e ' + (passoT - 1) + ' da ' + SL.num(prima + passoT) +
          '. Si conserva il più vicino, ' + SL.num(cur) + '.';
        P({ att: 'me', dove: cur - x }, 2, 'Aggiunta ' + (i + 1) + ': il valore conservato', come, { calc: SL.num(esatto) + ' → ' + SL.num(cur) });
      }
      esatto = x + p.k;
      const unica = Math.fround(esatto);
      P({ att: 'me', fine: true }, 3, 'Il confronto finale', 'Il totale senza arrotondamenti è ' + SL.num(esatto) +
        '. Arrotondando dopo ogni aggiunta si ottiene ' + SL.num(cur) + '. Con una sola somma di ' + SL.num(x) + ' e ' + p.k +
        ' si ottiene ' + SL.num(unica) + (cur === unica ? '. I due procedimenti danno lo stesso valore.' : '. Il raggruppamento cambia il risultato.'),
        { calc: 'passo per passo: ' + SL.num(cur) + ' · somma unica: ' + SL.num(unica) });
      return { passi, esito: cur };
    }
  },
  bilancio: {
    regola: [
      'Da 2^23 fino a 2^24 escluso il passo di binary32 verso il successivo è 1. Da 2^24 fino a 2^25 escluso è 2.',
      'Nel modo al più vicino, con pareggio al pari, a metà esatta si sceglie il valore che termina con 0 nella mantissa. La somma seguente riparte dal valore arrotondato.'
    ],
    errori: [
      ['Trascurare il verso del pareggio.', 'Con un incremento di 1, da 16 777 216 si torna allo stesso valore e da 16 777 218 si passa a 16 777 220.'],
      ['Ritenere che l’errore sia sempre trascurabile.', 'L’errore è piccolo rispetto alla grandezza del numero. Per numeri grandi può valere unità intere.'],
      ['Considerare indifferente l’ordine delle somme.', 'Ogni operazione è arrotondata. Con 16 777 216 come valore iniziale, sommare prima 1 e 1 conserva entrambe le unità.']
    ],
    saFare: ['Motivare la dipendenza della distanza fra due numeri adiacenti dalla grandezza.', 'Applicare l’arrotondamento alla tacca più vicina e il pareggio al pari.', 'Prevedere quando un’aggiunta va perduta.'],
    esercizi: [
      { d: 'In binary32, con arrotondamento al più vicino e pareggio al pari, si calcola 16 777 216 + 1. Quale valore viene conservato?', segnaposto: 'Un numero', giuste: ['16777216', '16.777.216'],
        ok: 'Il risultato esatto cade a metà fra due tacche, e il pareggio al pari sceglie 16 777 216.',
        diagnosi: [
          { se: ['16777217', '16.777.217'], msg: 'Il valore indicato è il risultato esatto. A questa grandezza le tacche distano 2, e 16 777 217 cade fra due tacche.' },
          { se: ['16777218', '16.777.218'], msg: 'È l’altra tacca adiacente. A metà esatta lo standard sceglie quella con l’ultimo bit a 0, che è 16 777 216.' }
        ],
        altro: 'Il valore è diverso. Si determinino le due tacche fra cui cade il risultato esatto e si applichi il pareggio al pari.',
        indizi: ['A partire da 16 777 216 le prime due tacche distano 2.', 'Il risultato esatto, 16 777 217, è a metà fra 16 777 216 e 16 777 218.', 'A metà esatta prevale la tacca con l’ultimo bit a 0.'],
        svolgimento: ['Risultato esatto: 16 777 217.', 'Tacche adiacenti: 16 777 216 e 16 777 218, alla stessa distanza.', 'Il pareggio al pari sceglie 16 777 216.'] },
      { d: 'Un programma parte da 0 e conta fino a 100 milioni di eventi aggiungendo 1 per volta. Quale dei due tipi a 32 bit garantisce il conteggio esatto?', guida: 'Si scelga la risposta.', o: [
        { t: 'Virgola mobile binary32', fb: 'Con il pareggio al pari il contatore si ferma a 16 777 216. Il formato non rappresenta tutti gli interi successivi.' },
        { t: 'Un intero senza segno', ok: true, fb: 'Un intero senza segno di 32 bit rappresenta tutti i valori da 0 a 4 294 967 295.' },
        { t: 'È indifferente', fb: 'I due tipi occupano gli stessi 32 bit e hanno un comportamento molto diverso nei conteggi.' }] }
    ],
    sfida: ['lez06_05_c_float_pitfalls', 'Precisione delle operazioni in C']
  }
});
