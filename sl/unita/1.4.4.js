'use strict';
SL.registra('1.4.4', {
  titolo: 'Controllare l’aritmetica prima dell’operazione',
  obiettivo: 'Obiettivo: stabilire se il prodotto di due interi senza segno entra in un byte, usando un confronto che precede la moltiplicazione.',
  concetti: [['scudo', 'Controllo'], ['operation', 'Prodotto'], ['byte', 'Destinazione']],
  filigrana: ['scudo', 'operation', 'byte'],
  richiami: {
    carte: [
      { sim: 'conflitto', da: 'Dall’unità 1.4.2', t: 'Il risultato che trabocca', d: 'Se la somma senza segno supera 255, gli otto bit del risultato rappresentano la somma diminuita di 256.' },
      { sim: 'scudo', da: 'Dall’unità 1.3.4', t: 'La validazione', d: 'Un lettore corretto verifica che i dati siano presenti prima di impiegarli.' },
      { sim: 'byte', da: 'Dall’unità 1.2.1', t: 'Il massimo di un byte', d: 'Un byte senza segno contiene i numeri da 0 a 255.' }
    ],
    domanda: { d: 'Su otto bit senza segno si calcola 200 + 100. Che cosa resta nel byte?', o: [
      { t: '300', fb: 'Il numero 300 supera 255 ed eccede la capacità di un byte.' },
      { t: '44', ok: true, fb: 'La somma esatta è 300. Nel byte resta 300 − 256, cioè 44.' },
      { t: '255', fb: 'Sommando 1 a 255 si ottiene già 0 negli otto bit più bassi. Per arrivare a 300 restano altre 44 unità.' }
    ] }
  },
  idea: {
    titolo: 'Il controllo precede l’operazione',
    termini: ['divisione intera', 'precondizione'],
    testo: [
      'Il prodotto 20 × 13 vale 260. Se il programma lo calcola come `int` e lo assegna a un `unsigned char` di otto bit, nel byte resta 260 − 256 = 4. Lo stesso byte si ottiene da 2 × 2. Il solo valore memorizzato non permette di distinguere i due casi.',
      'Se si dispone del prodotto esatto in un tipo più largo, lo si può confrontare con 255 prima di scrivere il byte. Per un controllo che funzioni anche quando il prodotto potrebbe superare i limiti del tipo di calcolo, si parte invece dai fattori.',
      'Siano A e B due interi senza segno. Il primo controllo riguarda B. Se B è zero, il prodotto vale zero per qualunque A e si può scrivere nel byte. Se B è positivo, si può dividere per B la disuguaglianza A × B ≤ 255.',
      'Poiché A è intero, il massimo valore consentito è il quoziente della [[divisione intera]] di 255 per B. Per esempio, 255 = 19 × 13 + 8. Il resto 8 è minore di 13, quindi si possono prendere 19 gruppi di 13 e il ventesimo supera il limite.',
      { fig: 'celle', titolo: 'I multipli di 13 attorno al limite', nota: 'Il quoziente di 255 diviso 13 è 19: l’ultimo multiplo contenuto nel byte è 19 × 13.', celle: [
        { so: '18 × 13', v: '234', st: 'on', gi: 'entra' }, { so: '19 × 13', v: '247', st: 'on', gi: 'entra' }, { so: 'massimo', v: '255', st: 'amb', gi: 'del byte' }, { so: '20 × 13', v: '260', gi: 'trabocca' }] },
      'La condizione che deve valere prima di un’operazione prende il nome di [[precondizione]]. Per un prodotto da conservare senza segno, dato il massimo M della destinazione, basta accettare B uguale a zero oppure, per B positivo, verificare che A sia al più il quoziente intero di M diviso B.',
      'Un programma può usare questo controllo per calcolare lo spazio richiesto da un’immagine. Se A è il numero di pixel e B il numero di byte per pixel, un prodotto ridotto ai soli bit bassi potrebbe indicare meno memoria di quella necessaria. Se anche il numero di pixel deriva da una moltiplicazione, occorre controllare prima quel calcolo.'
    ]
  },
  esperimento: {
    faremo: [
      'Il programma accetta il prodotto A × B soltanto se può conservarlo in un byte senza segno. Quando B è positivo, confronta A con il quoziente intero di 255 diviso B.',
      'La simulazione mostra alcuni multipli di B per spiegare il limite. Questi calcoli illustrativi possono superare 255. Il programma usa soltanto il quoziente e il confronto per decidere se moltiplicare.'
    ],
    vedrai: [
      ['operation', 'I due fattori e il limite', 'I riquadri A e B indicano i fattori scelti. Il limite per A compare solo se B è positivo.'],
      ['byte', 'La barra del byte', 'La scala va da 0 a 255. Se il prodotto supera il massimo, accanto al valore compare «oltre 255».'],
      ['scudo', 'L’esito', 'Il riquadro «esito» indica se il prodotto è ammesso. In caso di rifiuto la destinazione resta invariata.']
    ]
  },
  lab: {
    titolo: 'Un prodotto destinato a un byte',
    scena: { w: 860, h: 330 },
    atti: ['Il compito', 'Il caso dello zero', 'Il limite', 'Il confronto', 'L’esito'],
    nota: 'Con B uguale a zero si evita la divisione. In caso di rifiuto due passi aggiuntivi mostrano il prodotto esatto e i suoi otto bit più bassi.',
    controlli: [
      { id: 'a', tipo: 'num', eti: 'A', min: 0, max: 40, salti: [1, 5], valore: 20, pronti: [0, 19, 20, 40] },
      { id: 'b', tipo: 'num', eti: 'B', min: 0, max: 20, salti: [1, 5], valore: 13, pronti: [0, 1, 13, 20] }
    ],
    previsione: {
      domanda: (p) => 'Il programma deve conservare in un byte senza segno il prodotto ' + p.a + ' × ' + p.b + ', e prima della moltiplicazione esegue il controllo. Quale valore riceverà il byte?',
      opzioni: (p) => { const t = p.a * p.b, v = [[t <= 255 ? t : t % 256, String(t <= 255 ? t : t % 256)], [255, '255'], ['rifiutato', 'Nulla, il prodotto viene rifiutato']]; if (t > 255) v.push([t, String(t)]); const visti = new Set(); return v.filter((x) => (visti.has(x[0]) ? false : visti.add(x[0]))); }
    },
    confronto: (pred, esito, p) => {
      const risultato = esito === 'rifiutato' ? 'Il byte resta invariato.' : 'Il byte riceve ' + esito + '.';
      const motivo = p.b === 0 ? 'Con B uguale a 0 il prodotto è sempre 0.' :
        'Per B uguale a ' + p.b + ', A può arrivare a ' + Math.floor(255 / p.b) + '. Qui A vale ' + p.a + '.';
      return (pred === esito ? 'Previsione corretta. ' : '') + motivo + ' ' + risultato;
    },
    costruisci(p) {
      const el = SL.el, passi = [];
      const q = p.b ? Math.floor(255 / p.b) : null, r = p.b ? 255 % p.b : null;
      const ok = p.b === 0 || p.a <= q;
      let limite = null, prova = null, dest = null, esi = null, nota = '';
      const quadro = (o) => {
        o = o || {};
        const v = prova === null ? 0 : Math.min(1, prova / 255);
        return [
          el.box('fa', 40, 12, 150, 76, 'A', String(p.a), o.att === 'a' ? 'att' : '', { sim: 'operation' }),
          el.box('fb', 210, 12, 150, 76, 'B', String(p.b), o.att === 'b' ? 'att' : '', { sim: 'operation' }),
          el.box('li', 390, 12, 210, 76, 'limite · 255 ÷ B', limite === null ? '·' : String(limite), o.att === 'l' ? 'att' : limite === null ? '' : 'on', { sim: 'bilancio' }),
          el.box('es', 630, 12, 200, 76, 'esito', esi || '·', esi ? (ok ? 'on' : 'err') : '', { sim: 'scudo' }),
          el.nota('t1', 40, 112, 'LO SPAZIO DEL BYTE · DA 0 A 255', 'mono'),
          Object.assign(el.barra('ba', 40, 140, 780, 28, v), { st: prova !== null && prova > 255 ? 'err' : '' }),
          el.nota('z0', 40, 174, '0', 'mono'), el.nota('z1', 790, 174, '255', 'mono'),
          el.nota('pr', 300, 174, nota, 'mono', prova !== null && prova > 255 ? 'err' : 'on'),
          el.box('de', 40, 228, 380, 80, 'byte di destinazione', dest === null ? (esi === 'rifiutato' ? 'invariato' : '·') : String(dest), o.att === 'd' ? (o.male ? 'err' : 'att') : dest === null ? '' : 'on', { sim: 'byte', riga: true })
        ];
      };
      const hud = () => [['A × B', p.a + ' × ' + p.b, 'a'], ['Limite per A', limite === null ? '·' : limite], ['Prodotto in prova', prova === null ? '·' : prova, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Il prodotto richiesto', 'Il programma deve conservare ' + p.a + ' × ' + p.b + ' in un byte senza segno. Il valore massimo ammesso è 255.',
        { chiedi: { d: 'B vale ' + p.b + '. Si può usare B come divisore per calcolare il limite?', o: ['Sì', 'No'], g: p.b === 0 ? 1 : 0, no: 'La divisione richiede un divisore diverso da zero.' } });
      if (p.b === 0) {
        P({ att: 'b' }, 1, 'B è zero', 'Con B uguale a 0 il prodotto è già determinato. Il programma evita la divisione per zero.', { calc: 'B = 0 → prodotto = 0' });
        esi = 'ammesso'; prova = 0; nota = 'prodotto: 0';
        P({ att: 'd' }, 4, 'Il prodotto è accettato', 'Lo zero è sempre contenuto nel byte. Il controllo accetta l’operazione senza calcolare alcun limite.', { calc: p.a + ' × 0 = 0' });
        dest = 0; esi = 'eseguito';
        P({ att: 'd' }, 4, 'Il byte riceve zero', 'La moltiplicazione viene eseguita e il byte di destinazione riceve 0.', { calc: 'byte = 0' });
        return { passi, esito: 0 };
      }
      P({ att: 'b' }, 1, 'B è diverso da zero', 'Il secondo fattore vale ' + p.b + '. Si può dividere 255 per questo valore.', { calc: 'B = ' + p.b + ' ≠ 0' });
      limite = q;
      P({ att: 'l' }, 2, 'La divisione intera', 'Il massimo del byte è diviso per B e si conserva soltanto il quoziente: 255 ÷ ' + p.b + ' dà ' + q + (r ? ', con resto ' + r + '.' : ', senza resto.') + ' La divisione non può traboccare, poiché il suo risultato è al più 255.',
        { calc: q + ' × ' + p.b + (r ? ' + ' + r : '') + ' = 255', chiedi: { d: 'Qual è il massimo intero senza segno che, moltiplicato per ' + p.b + ', dà un risultato entro 255?', o: [String(q - 1), String(q), String(q + 1)], g: 1, no: q + ' × ' + p.b + ' dà ' + q * p.b + ', valore contenuto nel byte. ' + (q + 1) + ' × ' + p.b + ' dà ' + (q + 1) * p.b + ', che supera 255.' } });
      if (q >= 2) { prova = (q - 1) * p.b; nota = (q - 1) + ' × ' + p.b + ' = ' + prova; P({ att: 'l' }, 2, 'Un multiplo sotto il limite', 'Per illustrare il limite la simulazione mostra il multiplo ' + (q - 1) + ' × ' + p.b + '. Vale ' + prova + ' ed è minore di 255.', { calc: nota }); }
      prova = q * p.b; nota = q + ' × ' + p.b + ' = ' + prova;
      P({ att: 'l' }, 2, 'L’ultimo multiplo contenuto nel byte', 'Il multiplo ' + q + ' × ' + p.b + ' vale ' + prova + '. ' + (prova === 255 ? 'Il risultato coincide con il massimo.' : 'La distanza da 255 è ' + (255 - prova) + ', minore di ' + p.b + '.'), { calc: nota + ' ≤ 255' });
      prova = (q + 1) * p.b; nota = (q + 1) + ' × ' + p.b + ' = ' + prova + ' · oltre 255';
      P({ att: 'l' }, 2, 'Il primo multiplo che trabocca', 'Il multiplo successivo, ' + (q + 1) + ' × ' + p.b + ', vale ' + prova + ' e supera 255. Il limite per A è quindi ' + q + '.',
        { calc: (q + 1) + ' × ' + p.b + ' = ' + prova + ' > 255', chiedi: { d: 'A vale ' + p.a + ' e il limite è ' + q + '. Il prodotto può essere eseguito?', o: ['Sì', 'No'], g: ok ? 0 : 1, no: 'Il prodotto è contenuto nel byte quando A è minore o uguale al limite. In questo caso A vale ' + p.a + ' e il limite è ' + q + '.' } });
      prova = null; nota = '';
      esi = ok ? 'ammesso' : 'rifiutato';
      P({ att: 'a' }, 3, 'Il confronto', 'Il controllo confronta A con il limite. ' + (ok ? p.a + ' è minore o uguale a ' + q + ', e il prodotto sarà quindi contenuto nel byte.' : p.a + ' è maggiore di ' + q + ', e il prodotto quindi traboccherebbe.'), { calc: p.a + ' ≤ ' + q + ' ?', esito: [ok ? 'sì' : 'no', ok ? 'si' : 'no'] });
      // La decisione usa solo il limite. Nel ramo di rifiuto il prodotto serve alla spiegazione.
      const t = p.a * p.b;
      if (ok) {
        esi = 'eseguito';
        prova = t; nota = p.a + ' × ' + p.b + ' = ' + t;
        P({}, 4, 'La moltiplicazione', 'Il controllo ha dato esito positivo. La moltiplicazione dà ' + t + ', un valore compreso fra 0 e 255.', { calc: nota });
        dest = t;
        P({ att: 'd' }, 4, 'Il byte riceve il prodotto', 'Il byte di destinazione riceve ' + t + '. È il prodotto esatto, senza bit perduti.', { calc: 'byte = ' + t });
        return { passi, esito: t };
      }
      P({ att: 'd' }, 4, 'Il prodotto viene rifiutato', 'La moltiplicazione è omessa. Il byte di destinazione resta invariato e il programma segnala che i dati eccedono la capacità prevista.', { calc: 'nessuna moltiplicazione' });
      prova = t; nota = p.a + ' × ' + p.b + ' = ' + t + ' · oltre 255';
      P({}, 4, 'L’errore evitato', 'Il prodotto esatto sarebbe ' + t + ', oltre il massimo del byte. In binario occupa ' + t.toString(2).length + ' bit, e un byte ne conserva otto.', { calc: t + ' = ' + t.toString(2) });
      P({ att: 'd', male: true }, 4, 'Il valore che sarebbe rimasto', 'Scrivendo il prodotto in un byte senza segno si conserverebbero gli otto bit bassi, ' + (t % 256).toString(2).padStart(8, '0') + ', cioè ' + (t % 256) + '. Il programma ha evitato la scrittura.', { calc: t + ' − ' + Math.floor(t / 256) + ' × 256 = ' + (t % 256) });
      return { passi, esito: 'rifiutato' };
    }
  },
  bilancio: {
    regola: [
      'Dal solo byte di destinazione non si può risalire al prodotto esatto. Quando il tipo di calcolo potrebbe essere insufficiente, si controllano i fattori prima di moltiplicare.',
      'Per due fattori senza segno, B uguale a zero dà sempre prodotto zero. Se B è positivo, il prodotto entra in un byte senza segno se e solo se A è al più il quoziente intero di 255 diviso B.'
    ],
    errori: [
      ['Controllare solo il byte già scritto.', 'Il valore 4 può provenire da 2 × 2 oppure dalla conversione di 260 a un byte senza segno.'],
      ['Trascurare il caso B uguale a zero.', 'La divisione per zero è impossibile. Lo zero va riconosciuto prima di dividere.'],
      ['Arrotondare il limite per eccesso.', 'Di 255 diviso 13 è rilevante il quoziente intero, 19. Con 20 il prodotto supera già il massimo.']
    ],
    saFare: ['Motivare la precedenza del controllo rispetto all’operazione.', 'Calcolare il limite per A con una divisione intera.', 'Trattare separatamente il caso in cui un fattore è zero.'],
    esercizi: [
      { d: 'Il prodotto A × 25 deve entrare in un byte senza segno. Qual è il massimo intero A ammesso?', segnaposto: 'Un numero', giuste: ['10'],
        ok: 'Il quoziente intero di 255 diviso 25 è 10: 10 × 25 = 250 è contenuto nel byte, 11 × 25 = 275 trabocca.',
        diagnosi: [
          { se: ['11'], msg: 'Con A uguale a 11 il prodotto è 275, oltre 255. Il limite è il quoziente intero, senza arrotondare per eccesso.' },
          { se: ['10.2'], msg: 'Il valore di A è un numero intero. Del risultato della divisione si conserva soltanto il quoziente.' },
          { se: ['250'], msg: 'Il valore indicato è il massimo prodotto contenuto nel byte. È richiesto il valore di A che lo produce.' }
        ],
        altro: 'Il valore è diverso. Si divida 255 per 25 e si conservi soltanto il quoziente intero.',
        indizi: ['Il massimo di un byte senza segno è 255.', 'Si esegua la divisione intera di 255 per 25.', 'Il prodotto del quoziente per 25 deve rientrare nel limite. Aumentando il quoziente di uno si deve superare 255.'],
        svolgimento: ['255 ÷ 25 = 10 con resto 5.', '10 × 25 = 250, contenuto nel byte. 11 × 25 = 275, che supera 255.', 'Il massimo valore di A è 10.'] },
      { d: 'Il controllo riceve A uguale a 200 e B uguale a 0. Quale azione deve compiere?', guida: 'Si scelga la risposta.', o: [
        { t: 'Calcolare 255 ÷ 0 e confrontare', fb: 'La divisione per zero è impossibile. Il controllo deve riconoscere lo zero prima di dividere.' },
        { t: 'Accettare il prodotto zero senza dividere', ok: true, fb: 'Qualunque numero moltiplicato per zero dà zero, che è sempre contenuto nel byte. La divisione è superflua.' },
        { t: 'Rifiutare, poiché A è grande', fb: 'Quando B è zero la grandezza di A è irrilevante, perché il prodotto vale comunque zero.' }] }
    ],
    sfida: ['lez04_05_overflow_detector', 'Rilevare il traboccamento']
  }
});
