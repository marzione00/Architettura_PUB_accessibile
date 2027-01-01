'use strict';
SL.registra('1.4.3', {
  titolo: 'Il linguaggio C: rappresentazione, operazioni e conversioni',
  obiettivo: 'Obiettivo: descrivere l’effetto sui bit del passaggio di un numero da un tipo a un altro, e prevedere l’esito di un confronto fra un numero con segno e uno senza segno.',
  concetti: [['tabella', 'Tipo'], ['segno', 'Estensione'], ['conflitto', 'Conversione']],
  filigrana: ['tabella', 'segno', 'operation'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 1.2.4', t: 'Il tipo', d: 'Un programma dichiara il tipo dei propri dati, cioè il modo in cui i relativi byte vanno letti.' },
      { sim: 'segno', da: 'Dall’unità 1.4.1', t: 'Con segno e senza segno', d: 'I medesimi bit valgono 248 senza segno e −8 con segno, quando la parola è larga otto bit.' },
      { sim: 'operation', da: 'Dall’unità 1.1.3', t: 'Il compilatore', d: 'Traduce il sorgente in istruzioni per il processore. Al compilatore spetta la scelta delle istruzioni da impiegare.' }
    ],
    domanda: { d: 'Il byte `0xF8` vale −8 con segno. Che cosa cambia nei suoi bit se lo si legge senza segno?', o: [
      { t: 'Si invertono', fb: 'Per costruire l’opposto in complemento a due occorre anche aggiungere 1 dopo l’inversione. Cambiare la lettura lascia i bit invariati.' },
      { t: 'Nulla', ok: true, fb: 'I bit restano 11111000. Varia soltanto la regola di lettura, e il valore diventa 248.' },
      { t: 'Si azzera il primo', fb: 'Nessun bit è modificato. Con la lettura senza segno il primo bit ha peso +128.' }
    ] }
  },
  idea: {
    titolo: 'Le conversioni prima del confronto',
    termini: ['tipo intero', 'estensione del segno', 'conversione di tipo'],
    testo: [
      'Il valore di `11111000` dipende dal [[tipo intero]] con cui il programma lo interpreta. Negli esempi in C si assume una macchina con byte di 8 bit, interi con segno in complemento a due e tipi `int` e `unsigned int` di 32 bit senza bit inutilizzati. Le larghezze dei tipi possono variare da un sistema all’altro.',
      'Il tipo `signed char` rappresenta gli interi da −128 a 127 e `unsigned char` quelli da 0 a 255. Entrambi occupano un byte. Con 32 bit, `int` va da −2 147 483 648 a 2 147 483 647 e `unsigned int` da 0 a 4 294 967 295. Il compilatore usa il tipo delle espressioni per scegliere le istruzioni di confronto.',
      'Il passaggio di un valore a un altro tipo prende il nome di [[conversione di tipo]]. Se il nuovo tipo può rappresentare il valore, questo si conserva. Per passare da 8 a 16 bit con segno si copia il bit di segno nelle otto nuove posizioni. Con questa [[estensione del segno]], `F8` diventa `FF F8` e conserva il valore −8. Aggiungendo zeri a sinistra si conserva invece il valore senza segno, 248.',
      { fig: 'scena', w: 700, h: 124, titolo: 'Allargamento di −8 da otto a sedici bit', nota: 'Copiando il bit di segno il valore resta −8. Riempiendo di zeri diventerebbe 248.', els: [
        SL.el.box('a', 10, 34, 170, 56, '8 bit · vale −8', '0xF8', 'att', { cls: 'stretta' }),
        SL.el.linea('l1', 180, 62, 300, 30, 'on'), SL.el.linea('l2', 180, 62, 300, 94, 'err'),
        SL.el.box('b', 300, 4, 390, 52, 'copiando il bit di segno', '0xFFF8 → −8', 'on', { cls: 'stretta' }),
        SL.el.box('c', 300, 68, 390, 52, 'riempiendo di zeri', '0x00F8 → 248', 'err', { cls: 'stretta' })] },
      'Si consideri `a < b` con `a` di tipo `signed char` e `b` di tipo `unsigned int`. Prima del confronto, il C promuove `a` a `int`, un tipo che ne rappresenta tutti i valori. Per confrontare un `int` con un `unsigned int`, le regole del C convertono poi il valore del primo nel tipo del secondo.',
      'Se `a` vale −1, la promozione a `int` conserva −1. Nella conversione a `unsigned int` si aggiunge al valore negativo il massimo del tipo di arrivo più uno, cioè 4 294 967 296. Con `b` uguale a 1 il confronto diventa quindi `4294967295 < 1` e dà falso. La variabile `a` conserva il valore −1.',
      'Se anche `b` fosse di un solo byte, di tipo `unsigned char`, i valori di entrambe le variabili sarebbero promossi a `int` e il confronto darebbe vero. Per prevedere l’esito di un confronto misto occorre quindi individuare il tipo comune dopo le promozioni.',
      'Anche nelle somme conta il tipo del calcolo. Due valori di tipo `unsigned char` pari a 255 e 1 si sommano come `int` e danno 256. Se si assegna 256 a un `unsigned char` si ottiene 0. Se la somma esatta di due `int` esce dall’intervallo di `int`, il C non definisce il comportamento del programma. I bit prodotti dal circuito dell’unità 1.4.2 non permettono di prevederne l’esito.'
    ]
  },
  esperimento: {
    faremo: [
      'Il programma valuta `a < b`. Il valore di `a` parte da un `signed char` di otto bit e quello di `b` da un `unsigned int` di 32 bit.',
      'La simulazione mostra prima la promozione di `a` a `int`, poi la conversione a `unsigned int`. Le nuove posizioni compaiono un byte alla volta per rendere visibile l’estensione del segno.'
    ],
    vedrai: [
      ['byte', 'I byte dei due numeri', 'Le cifre esadecimali partono dal byte più significativo. L’ordine nel disegno è quello della scrittura del numero, indipendente dall’ordine in memoria.'],
      ['tabella', 'Tipo e valore', 'I riquadri indicano il tipo e il valore di ciascuna espressione nel passo corrente.'],
      ['conflitto', 'Il confronto', 'I due esiti riguardano il confronto in C e quello fra i valori iniziali.']
    ]
  },
  lab: {
    titolo: 'Confronto fra signed char e unsigned int',
    scena: { w: 860, h: 336 },
    atti: ['Il programma', 'I due operandi', 'Da 8 a 32 bit', 'Da int a unsigned int', 'Il confronto'],
    nota: 'I dodici passi permettono di confrontare il caso di a negativo con quelli di a nullo o positivo.',
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'Valore di a', opzioni: [[-128, '−128'], [-1, '−1'], [-8, '−8'], [0, '0'], [5, '5']], valore: -1 },
      { id: 'b', tipo: 'scelta', eti: 'Valore di b', opzioni: [[0, '0'], [1, '1'], [5, '5'], [10, '10'], [200, '200']], valore: 1 }
    ],
    previsione: {
      domanda: (p) => 'Nel programma a è un signed char di 8 bit che vale ' + String(p.a).replace('-', '−') + ' e b è un unsigned int di 32 bit che vale ' + p.b + '. Che cosa risponde il programma alla domanda «a è minore di b»?',
      opzioni: () => [['vero', 'Vero'], ['falso', 'Falso']]
    },
    confronto: (pred, esito, p) => {
      const ua = p.a < 0 ? 4294967296 + p.a : p.a;
      return (pred === esito ? 'La previsione è corretta. ' : 'Il confronto dà «' + esito + '». ') +
        'Dopo le conversioni si confrontano ' + SL.num(ua) + ' e ' + p.b + ' come unsigned int.' +
        (ua === p.b ? ' I valori sono uguali e la relazione richiesta è stretta.' : '');
    },
    costruisci(p) {
      const el = SL.el, passi = [];
      const M = (v) => String(v).replace('-', '−');
      const H = (v) => v.toString(16).toUpperCase().padStart(2, '0');
      const neg = p.a < 0, basso = (p.a + 256) % 256, pieno = neg ? 0xFF : 0x00;
      const ua = neg ? 4294967296 + p.a : p.a;
      const esito = ua < p.b ? 'vero' : 'falso', mate = p.a < p.b ? 'vero' : 'falso';
      const bytesA = [null, null, null, basso], bytesB = [0, 0, 0, p.b];
      let tipoA = 'signed char · 8 bit', valA = M(p.a), mostraB = false, ris = null, mat = null;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('na', 40, 56, 'a', 'forte')];
        if (mostraB) els.push(el.nota('nb', 40, 152, 'b', 'forte'));
        bytesA.forEach((v, k) => { if (v !== null) els.push(el.cella('a' + k, 100 + k * 84, 40, 74, 54, H(v), o.att === 'a' + k ? 'att' : o.riga === 'a' ? 'on' : k < 3 ? 'on' : '', { piccola: true, so: k === 3 ? 'basso' : null })); });
        els.push(el.box('ta', 470, 32, 370, 70, tipoA, valA, o.box === 'a' ? 'att' : '', { sim: 'tabella', riga: true }));
        if (mostraB) {
          bytesB.forEach((v, k) => els.push(el.cella('b' + k, 100 + k * 84, 136, 74, 54, H(v), o.riga === 'b' ? 'on' : '', { piccola: true })));
          els.push(el.box('tb', 470, 128, 370, 70, 'unsigned int · 32 bit', String(p.b), o.box === 'b' ? 'att' : '', { sim: 'tabella', riga: true }));
        }
        els.push(el.box('r1', 40, 240, 400, 76, 'nel programma · a < b', ris === null ? '·' : ris, ris === null ? '' : (ris === mate ? 'on' : 'err'), { sim: 'conflitto', riga: true }));
        els.push(el.box('r2', 470, 240, 370, 76, 'valori iniziali · ' + M(p.a) + ' < ' + p.b, mat === null ? '·' : mat, mat === null ? '' : 'on', { sim: 'bilancio', riga: true }));
        return els;
      };
      const hud = () => [['Valore nel confronto', valA, 'a'], ['b', p.b], ['Risultato', ris === null ? '·' : ris, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Il confronto a < b', 'La variabile a è di tipo signed char e vale ' + M(p.a) + '. La variabile b è di tipo unsigned int e vale ' + p.b + '. Prima di valutare a < b, il programma converte i due valori a un tipo comune.');
      P({ box: 'a', att: 'a3' }, 1, 'L’operando a', 'Il valore di a occupa un byte. In complemento a due la sequenza 0x' + H(basso) + ' vale ' + M(p.a) + '.', { calc: '0x' + H(basso) + ' → ' + M(p.a) });
      mostraB = true;
      P({ box: 'b', riga: 'b' }, 1, 'L’operando b', 'L’unsigned int occupa quattro byte, qui scritti dal più significativo al meno significativo: 00 00 00 ' + H(p.b) + '. Vale ' + p.b + '.', { calc: '0x000000' + H(p.b) + ' = ' + p.b });
      P({ box: 'a' }, 2, 'La promozione a int', 'Il tipo int può rappresentare tutti i valori di signed char. Dopo la promozione, l’espressione occupa 32 bit e vale ancora ' + M(p.a) + '.',
        { chiedi: { d: 'Il bit di segno di a vale ' + (neg ? 1 : 0) + '. Con quali bit vanno riempite le 24 posizioni nuove perché il valore resti ' + M(p.a) + '?', o: ['Con tutti 0', 'Con tutti 1'], g: neg ? 1 : 0, no: 'L’estensione del segno copia il bit di segno. ' + (neg ? 'Riempiendo di zeri un negativo diventerebbe positivo.' : 'Con tutti 1 nelle nuove posizioni la lettura darebbe un numero negativo.') } });
      tipoA = 'int · 32 bit';
      [2, 1, 0].forEach((k, i) => {
        bytesA[k] = pieno;
        P({ att: 'a' + k }, 2, 'Estensione del segno, byte ' + (i + 1) + ' di 3', 'Il bit di segno vale ' + (neg ? 1 : 0) + ', quindi gli otto bit nuovi valgono tutti ' + (neg ? 1 : 0) + ': il byte è ' + H(pieno) + '.', { calc: bytesA.map((v) => (v === null ? '··' : H(v))).join(' ') });
      });
      P({ box: 'a', riga: 'a' }, 2, 'Il valore è invariato', 'Dopo la promozione, i quattro byte sono ' + bytesA.map(H).join(' ') + '. Il valore è ancora ' + M(p.a) + '. La variabile a occupa sempre un byte.',
        { calc: '0x' + bytesA.map(H).join('') + ' → ' + M(p.a), chiedi: { d: 'L’operazione coinvolge ora un int e un unsigned int, e il C converte l’int in unsigned int. Che cosa accade ai 32 bit di a?', o: ['Restano gli stessi', 'Vengono invertiti', 'Vengono azzerati'], g: 0, no: 'Nel modello adottato la conversione da int a unsigned int conserva questi 32 bit. Al primo bit si attribuisce ora un peso positivo.' } });
      tipoA = 'unsigned int · 32 bit';
      valA = SL.num(ua);
      P({ box: 'a', riga: 'a' }, 3, 'Il tipo comune del confronto', 'Per confrontare un int con un unsigned int si converte il valore di tipo int in unsigned int. Su questa macchina i byte restano ' + bytesA.map(H).join(' ') + '.');

      P({ box: 'a', riga: 'a' }, 3, 'Il valore usato nel confronto', neg
        ? 'Letti senza segno, tali 32 bit valgono ' + SL.num(ua) + '. È il valore precedente aumentato di 4 294 967 296, poiché il bit più a sinistra è passato da un peso negativo a uno positivo.'
        : 'Il bit di segno vale 0. Il valore resta ' + ua + ' anche senza segno.',
        { calc: neg ? M(p.a) + ' + 4 294 967 296 = ' + SL.num(ua) : M(p.a) + ' = ' + ua, chiedi: { d: 'Il programma confronta ' + SL.num(ua) + ' e ' + p.b + ' come numeri senza segno. È vero che il primo è minore del secondo?', o: ['Vero', 'Falso'], g: esito === 'vero' ? 0 : 1, no: SL.num(ua) + (ua < p.b ? ' è minore di ' : ua === p.b ? ' è uguale a ' : ' è maggiore di ') + p.b + '. La relazione richiesta è stretta.' } });
      ris = esito;
      P({ box: 'b', riga: 'b' }, 4, 'Il confronto', 'Il programma confronta ' + SL.num(ua) + ' e ' + p.b + ' senza tenere conto del segno. La risposta del programma è «' + esito + '».', { calc: SL.num(ua) + ' < ' + p.b + ' ?', esito: [esito, esito === 'vero' ? 'si' : 'no'] });
      mat = mate;
      P({}, 4, esito === mate ? 'Gli esiti coincidono' : 'L’effetto della conversione', esito === mate
        ? 'Il confronto fra i valori iniziali, ' + M(p.a) + ' < ' + p.b + ', dà «' + mate + '». Le conversioni conservano entrambi i valori.'
        : 'Il valore iniziale ' + M(p.a) + ' è minore di ' + p.b + '. Nel confronto il valore convertito, ' + SL.num(ua) + ', supera ' + p.b + '. Per indicare il confronto misto il compilatore può emettere un avviso.');
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'Il tipo di un intero fissa la larghezza e la lettura, con segno o senza segno. Allargando un numero con segno si copia il bit di segno nelle nuove posizioni, sicché il valore resta invariato.',
      'Nel confronto fra int e unsigned int il C converte il valore di tipo int in unsigned int. Per due tipi di un byte, sulla macchina dell’esempio, le promozioni portano entrambi i valori a int.'
    ],
    errori: [
      ['Riempire di zeri un numero negativo.', 'Il byte 0xF8 allargato con gli zeri diventa 248. Con l’estensione del segno resta −8.'],
      ['Ignorare il tipo della lunghezza.', 'Se la lunghezza è un unsigned int e l’altro valore è un int negativo, la conversione cambia il valore usato nel confronto.'],
      ['Confondere il calcolo con l’assegnazione.', 'La somma di 255 e 1 come int dà 256. La successiva conversione a unsigned char su otto bit produce 0.']
    ],
    saFare: ['Indicare larghezza e lettura dei tipi interi più comuni.', 'Allargare un numero con segno copiando il bit di segno.', 'Prevedere il risultato di un confronto fra int e unsigned int.'],
    esercizi: [
      { d: 'Si estenda il segno del byte `0xF8` in complemento a due fino a 16 bit. Quali sono le quattro cifre esadecimali del risultato?', segnaposto: 'Quattro cifre esadecimali', giuste: ['fff8', '0xfff8', 'fff8h'],
        ok: 'Il bit di segno vale 1 e riempie gli otto bit nuovi: 0xFFF8, che vale ancora −8.',
        diagnosi: [
          { se: ['00f8', '0x00f8'], msg: 'Con gli zeri a sinistra il numero diventerebbe 248. Un numero con segno si allarga copiando il bit di segno.' },
          { se: ['f8', '0xf8', 'f8h'], msg: 'F8 contiene solo gli otto bit di partenza. Occorrono altre due cifre esadecimali a sinistra.' },
          { se: ['f8ff', '0xf8ff'], msg: 'I bit nuovi vanno aggiunti a sinistra, dalla parte più significativa.' },
          { se: ['ff08', '0xff08'], msg: 'Il byte originale resta invariato, F8. Sono nuovi soltanto gli otto bit aggiunti a sinistra.' }
        ],
        altro: 'Si individui il bit di segno di 0xF8 e lo si copi in tutte le nuove posizioni.',
        indizi: ['0xF8 in binario è 11111000.', 'Il bit di segno vale 1.', 'Otto bit a 1 si scrivono FF, e vanno a sinistra di F8.'],
        svolgimento: ['0xF8 = 11111000, bit di segno 1.', 'Gli otto bit nuovi valgono tutti 1: 11111111.', 'Il risultato è 11111111 11111000, cioè 0xFFF8.'] },
      { d: 'In C, `n` è un `int` che vale −1 e `lunghezza` un `unsigned int` che vale 5. Entrambi i tipi sono di 32 bit senza bit inutilizzati. Qual è l’esito di `n < lunghezza`?', guida: 'Si scelga la risposta.', o: [
        { t: 'Vero, poiché −1 è minore di 5', fb: '−1 è minore di 5. Nel confronto in C si usa però il valore convertito, 4 294 967 295.' },
        { t: 'Falso', ok: true, fb: 'La conversione a unsigned int porta a confrontare 4 294 967 295 con 5.' },
        { t: 'Il programma si arresta con un errore', fb: 'Il confronto fra questi tipi è ammesso dal C. Un eventuale avviso del compilatore segnala la differenza di tipo.' }] }
    ],
    sfida: ['lez04_03_signed_range', 'Intervallo degli interi con segno']
  }
});
