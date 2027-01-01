'use strict';
SL.registra('1.6.4', {
  titolo: 'Dal formato IEEE al percorso dei dati in virgola mobile',
  obiettivo: 'Obiettivo: seguire l’allineamento, la somma, la normalizzazione e l’arrotondamento di due addendi positivi in un modello con quattro cifre binarie significative.',
  concetti: [['alu', 'Somma'], ['pipeline', 'Tappe'], ['conflitto', 'Arrotondamento']],
  filigrana: ['alu', 'pipeline', 'virgola'],
  richiami: {
    carte: [
      { sim: 'virgola', da: 'Dall’unità 1.6.2', t: 'Mantissa ed esponente', d: 'La mantissa contiene le cifre, con una sola cifra prima della virgola. L’esponente indica di quante posizioni spostare la virgola.' },
      { sim: 'conflitto', da: 'Dall’unità 1.6.3', t: 'Arrotondamento e pareggio al pari', d: 'Un risultato compreso fra due tacche è riportato sulla più vicina. A metà esatta è riportato su quella con l’ultimo bit a 0.' },
      { sim: 'alu', da: 'Dall’unità 1.5.5', t: 'Il sommatore', d: 'Una serie di sommatori completi somma due numeri interi, colonna per colonna.' }
    ],
    domanda: { d: 'Prima di proseguire: il numero binario 1,100 × 2³ quanto vale?', o: [
      { t: '1,5', fb: 'Uno e mezzo è la mantissa. Va moltiplicata per due alla terza, cioè per 8.' },
      { t: '12', ok: true, fb: 'La mantissa vale 1,5 e la potenza vale 8: 1,5 × 8 = 12.' },
      { t: '8', fb: 'Otto è la potenza di due. Va moltiplicata per la mantissa, che vale 1,5.' }
    ] }
  },
  idea: {
    titolo: 'L’allineamento delle virgole',
    termini: ['allineamento', 'normalizzazione'],
    testo: [
      'Sommando 12,5 e 0,75 si incolonnano i decimi con i decimi e i centesimi con i centesimi. Anche in binario si possono sommare le cifre della stessa colonna solo se hanno lo stesso peso. Per due mantisse in virgola mobile questa condizione richiede esponenti uguali.',
      'L’[[allineamento]] porta la mantissa con esponente minore alla scala dell’altra. A ogni spostamento di un posto verso destra la mantissa si dimezza e l’esponente aumenta di uno. I due effetti si compensano. Per esempio, 1,100 × 2¹ diventa 0,011 × 2³. Entrambe le scritture binarie valgono 3.',
      'Con esponenti uguali si sommano le mantisse colonna per colonna. Per due addendi positivi la somma può produrre un riporto. Se si ottiene 10,100 × 2³, la [[normalizzazione]] riscrive il risultato come 1,010 × 2⁴. Il valore resta 20 e gli addendi conservano la loro scala.',
      'Solo a questo punto si arrotonda. Il modello mostra tutte le cifre necessarie per il calcolo esatto. Un circuito può conservare le prime cifre oltre il limite di precisione e un bit che indica se fra quelle successive compare almeno un 1. Questa informazione permette di distinguere una metà esatta da un valore appena superiore.',
      { fig: 'scena', w: 700, h: 76, titolo: 'Le fasi di una somma in virgola mobile', nota: 'Le quattro fasi descrivono il calcolo. Il numero di circuiti e i tempi di esecuzione dipendono dal processore.', els: [
        SL.el.box('q1', 0, 6, 160, 60, '1', 'allinea', 'on', { cls: 'stretta' }), SL.el.box('q2', 180, 6, 160, 60, '2', 'somma', 'on', { cls: 'stretta' }), SL.el.box('q3', 360, 6, 160, 60, '3', 'normalizza', 'on', { cls: 'stretta' }), SL.el.box('q4', 540, 6, 160, 60, '4', 'arrotonda', 'att', { cls: 'stretta' }),
        SL.el.linea('a', 160, 36, 180, 36, 'on'), SL.el.linea('b', 340, 36, 360, 36, 'on'), SL.el.linea('c', 520, 36, 540, 36, 'on')] },
      'Con quattro cifre significative il primo valore dopo 8 è 9. Aggiungendo 0,5 si ottiene un pareggio che si risolve a favore di 8. Aggiungendo 0,625 si ottiene 9. In entrambi i casi dopo l’allineamento le cifre significative del secondo addendo si trovano a destra della quarta posizione. È l’arrotondamento finale a decidere se il risultato cambia.',
      'Anche l’arrotondamento può richiedere un cambio di scala. Il valore 15,5 è a metà fra 15 e 16. La mantissa conservata per 15 termina con 1, quindi si sale a 16. Il risultato si scrive 1,000 × 2⁴. Il laboratorio usa quattro cifre per rendere visibili questi passaggi. In binary32 un numero normale ne ha ventiquattro.'
    ]
  },
  esperimento: {
    faremo: [
      'Due numeri sono sommati in un formato ridotto, con quattro cifre di mantissa. Il primo vale sempre 8, cioè 1,000 × 2³. Del secondo si fissano la mantissa e la differenza fra gli esponenti.',
      'L’esperimento segue le quattro fasi. Vanno osservate le cifre che, durante l’allineamento, escono dalla zona conservata, poiché da esse dipende l’arrotondamento.'
    ],
    vedrai: [
      ['bit', 'Le cifre dei due numeri', 'Due righe, con la virgola nella stessa colonna. A sinistra di ciascuna, l’esponente.'],
      ['lente', 'La zona conservata', 'Una linea separa le quattro posizioni del formato dalle cifre usate per decidere come arrotondare. Un eventuale riporto compare a sinistra.'],
      ['alu', 'La somma', 'La terza riga, sotto la linea.']
    ]
  },
  lab: {
    titolo: 'Addizione con quattro cifre binarie significative',
    scena: { w: 860, h: 348 },
    atti: ['I due numeri', 'L’allineamento', 'La somma', 'Normalizzazione e arrotondamento'],
    nota: 'Il numero di passi dipende dalla differenza fra gli esponenti: ogni posizione di scorrimento è un passo.',
    controlli: [
      { id: 'sb', tipo: 'scelta', eti: 'Mantissa del secondo numero', opzioni: [[8, '1,000'], [10, '1,010'], [12, '1,100'], [15, '1,111']], valore: 12 },
      { id: 'd', tipo: 'num', eti: 'Differenza fra gli esponenti', min: 0, max: 5, salti: [1], valore: 3 }
    ],
    previsione: {
      domanda: (p) => { const b = (p.sb / 8) * Math.pow(2, 3 - p.d); return 'Si sommano 8 e ' + String(b).replace('.', ',') + ' con quattro cifre binarie significative e pareggio al pari. La somma esatta è ' + String(8 + b).replace('.', ',') + '. Quale numero verrà conservato?'; },
      opzioni: (p) => { const b = (p.sb / 8) * Math.pow(2, 3 - p.d), s = 8 + b, passo = s >= 16 ? 2 : 1, giu = Math.floor(s / passo) * passo; return Array.from(new Set([s, giu, giu + passo, 8])).sort((x, y) => x - y).map((v) => [v, String(v).replace('.', ',')]); }
    },
    confronto: (pred, esito, p) => { const b = (p.sb / 8) * Math.pow(2, 3 - p.d), s = 8 + b, T = (v) => String(v).replace('.', ','); return 'La previsione indicava ' + T(pred) + '. Il valore conservato è ' + T(esito) + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : s === esito ? 'La somma esatta è contenuta in quattro cifre, ed è quindi conservata senza arrotondamenti.' : pred === s ? 'La somma esatta, ' + T(s) + ', richiede più di quattro cifre di mantissa. Il formato deve arrotondarla.' : 'Vanno considerate le cifre in eccesso: oltre la metà si arrotonda per eccesso, sotto la metà per difetto, a metà esatta si sceglie la tacca con l’ultimo bit a 0.'); },
    costruisci(p) {
      const el = SL.el, passi = [];
      const T = (v) => String(v).replace('.', ',');
      // Mantisse come interi in 256-esimi: otto cifre dopo la virgola, abbastanza per ogni scorrimento.
      const A = 256;
      let B = p.sb * 32, espB = 3 - p.d, scorsi = 0;
      let somma = null, espR = 3, tenuto = null, fase = '';
      const mantissa = (v) => {
        const [intera, cifre = ''] = v.toString(2).split('.');
        return intera + ',' + cifre.padEnd(3, '0');
      };
      const bitDi = (v) => v.toString(2).padStart(10, '0').split('').map(Number);
      const COL = (j) => 250 + j * 50;
      const riga = (id, y, v, nome, st, o) => {
        const els = [], b = v === null ? null : bitDi(v);
        for (let j = 0; j <= 9; j++) {
          if (j === 0 && (b === null || b[0] === 0)) continue;                                    // la cifra di riporto compare soltanto se serve
          const conserva = j >= 1 && j <= 4;
          els.push(el.cella(id + j, COL(j), y, 44, 44, b === null ? '·' : String(b[j]), b === null ? 'off' : o.att === id ? 'att' : !conserva ? (b[j] ? 'err' : 'off') : b[j] ? 'on' : 'zero', { piccola: true }));
        }
        els.push(el.nota('n' + id, 40, y + 12, nome, 'mono', st));
        if (el.testo) {
          els.forEach((e) => { e.desc = false; });
          const e = id === 'a' ? 3 : id === 'b' ? espB : espR;
          els.push(el.testo('testo' + id, (id === 's' ? 'Risultato' : 'Addendo ' + id.toUpperCase()) +
            (v === null ? ' da calcolare.' : ' in binario: ' + mantissa(v / 256) + ' per 2 elevato a ' + e +
              '. Valore decimale ' + T(v / 256 * 2 ** e) + '.')));
        }
        return els;
      };
      const quadro = (o) => {
        o = o || {};
        const z = 1; // La virgola resta fissa per tutte le righe.
        const els = [el.nota('vg', COL(z) + 40, 244, ',  ← la virgola', 'mono', 'att', { desc: false }), el.nota('t1', COL(z), 0, 'CIFRE CONSERVATE', 'mono', 'on', { desc: false }), el.nota('t2', COL(z + 4) + 6, 0, 'CIFRE IN ECCESSO', 'mono', '', { desc: false }),
          el.linea('sep', COL(z + 4) - 3, 22, COL(z + 4) - 3, 250, 'on', true), el.linea('li', COL(0), 180, COL(9) + 44, 180, 'att')];
        riga('a', 44, A, 'A · × 2^3', '', o).forEach((x) => els.push(x));
        riga('b', 110, B, 'B · × 2^' + espB, o.att === 'b' ? 'att' : '', o).forEach((x) => els.push(x));
        riga('s', 196, somma, 'somma · × 2^' + espR, 'att', o).forEach((x) => els.push(x));
        els.push(el.box('fa', 40, 276, 300, 62, 'fase in corso', fase || '·', 'att', { cls: 'stretta' }));
        els.push(el.box('rs', 370, 276, 460, 62, 'valore conservato', tenuto === null ? '·' : tenuto, tenuto === null ? '' : 'on', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Esponente di A', 3, 'a'], ['Esponente di B', espB], ['Posizioni scorse', scorsi + ' di ' + p.d, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const vB = (p.sb / 8) * Math.pow(2, 3 - p.d), esatta = 8 + vB;

      P({}, 0, 'I due numeri', 'Il primo numero è A = 1,000 × 2³, cioè 8. Il secondo è B = ' + mantissa(p.sb / 8) + ' × 2^' + espB + ', cioè ' + T(vB) + '. ' + (p.d ? 'Le due righe hanno esponenti diversi, e la medesima colonna ha quindi peso diverso nell’una e nell’altra.' : 'Le due righe hanno lo stesso esponente, e le colonne hanno quindi già lo stesso peso.'),
        p.d ? { chiedi: { d: 'L’esponente di A è 3 e quello di B è ' + espB + '. Di quante posizioni deve scorrere a destra la mantissa di B?', o: [String(Math.max(0, p.d - 1)), String(p.d), String(p.d + 1)], g: 1, no: 'Ogni posizione di scorrimento fa crescere l’esponente di uno. La differenza da colmare è 3 − ' + (espB < 0 ? '(' + espB + ')' : espB) + '.' } } : { chiedi: { d: 'I due esponenti valgono 3. Quanti spostamenti servono?', o: ['0', '1', '3'], g: 0, no: 'Con esponenti uguali le colonne hanno già lo stesso peso.' } });
      fase = 'allineamento';
      if (!p.d) P({ att: 'b' }, 1, 'Nessuno scorrimento', 'Gli esponenti sono già uguali. L’allineamento è superfluo.', { calc: '3 − 3 = 0 posizioni' });
      for (let k = 0; k < p.d; k++) {
        B = B / 2; espB++; scorsi++;
        const fuori = B % 32 !== 0;
        P({ att: 'b' }, 1, 'Scorrimento ' + scorsi + ' di ' + p.d, 'La mantissa di B scorre di una posizione a destra e il relativo esponente sale a ' + espB + '. Il valore di B resta invariato.' + (fuori ? ' Alcune sue cifre si trovano ormai oltre la zona conservata.' : ''), { calc: 'B = ' + mantissa(B / 256) + ' × 2^' + espB });
      }
      fase = 'somma';
      somma = A + B;
      P({ att: 's' }, 2, 'La somma delle mantisse', 'Le cifre di A e B nella stessa colonna hanno lo stesso peso. Si sommano le mantisse mantenendo le cifre oltre la quarta posizione. Il risultato è ' + mantissa(somma / 256) + ' × 2³.', { calc: '1,000 + ' + mantissa(B / 256) + ' = ' + mantissa(somma / 256) });
      fase = 'normalizzazione';
      const riporto = somma >= 512;
      if (riporto) { somma /= 2; espR++; }
      P({ att: 's' }, 3, riporto ? 'Il riporto della somma' : 'Forma già normalizzata', riporto
        ? 'Prima della virgola sono comparse due cifre. Si dimezza la mantissa della sola somma e si aumenta il suo esponente da 3 a 4. Il valore resta ' + T(esatta) + '.'
        : 'La somma ha già un solo 1 prima della virgola. Il suo esponente resta 3.',
        { calc: mantissa(somma / 256) + ' × 2^' + espR + ' = ' + T(esatta) });
      fase = 'arrotondamento';
      const unita = 32, tenute = Math.floor(somma / unita), resto = somma % unita, meta = unita / 2;
      let finali = tenute, motivo;
      if (resto === 0) motivo = 'Le cifre in eccesso valgono tutte zero. Nessun arrotondamento è necessario.';
      else if (resto > meta) { finali++; motivo = 'Le cifre in eccesso valgono più di metà dell’ultima posizione conservata. Si arrotonda per eccesso.'; }
      else if (resto < meta) motivo = 'Le cifre in eccesso valgono meno di metà dell’ultima posizione conservata. Si arrotonda per difetto, cioè si troncano.';
      else if (tenute % 2) { finali++; motivo = 'Il risultato si trova a metà fra due valori. Poiché l’ultimo bit conservato è 1, si sceglie il valore superiore, che termina con 0.'; }
      else motivo = 'Il risultato si trova a metà fra due valori. Poiché l’ultimo bit conservato è 0, si sceglie il valore inferiore.';
      const scelta = resto === 0 ? 0 : resto < meta ? 1 : resto === meta ? 2 : 3;
      P({ att: 's' }, 3, 'Le cifre oltre la quarta posizione', 'La mantissa esatta è ' + mantissa(somma / 256) +
        '. Le prime quattro cifre formano ' + mantissa(tenute / 8) + '. Il passo verso il valore successivo è ' + (2 ** (espR - 3)) + '.',
        { calc: 'cifre oltre il limite: ' + resto.toString(2).padStart(5, '0') + ' → ' + resto + '/32 del passo', chiedi: {
          d: 'Quanto vale la parte oltre il limite rispetto al passo?', o: ['Zero', 'Fra zero e metà, estremi esclusi', 'Metà esatta', 'Più di metà'],
          g: scelta, no: 'Le cinque cifre a destra della linea esprimono trentaduesimi del passo. Si confronti ' + resto + ' con 16.' } });
      if (finali === 16) {
        finali = 8; espR++;
        motivo += ' Il riporto prodotto dall’arrotondamento richiede una nuova normalizzazione. La mantissa diventa 1,000 e l’esponente cresce di uno.';
      }
      somma = finali * unita;
      const ris = (finali / 8) * Math.pow(2, espR);
      tenuto = mantissa(finali / 8) + ' × 2^' + espR + ' = ' + T(ris);
      P({ att: 's' }, 3, 'Il risultato arrotondato', motivo, { calc: tenuto });
      P({}, 3, 'Il confronto con la somma esatta', 'La somma esatta vale ' + T(esatta) + ' e il formato conserva ' + T(ris) + '. ' +
        (ris === esatta ? 'Le quattro cifre bastano per rappresentare il risultato.' :
          (ris === 8 ? 'L’aggiunta lascia invariato il primo numero. ' : '') +
          'L’errore assoluto vale ' + T(Math.abs(ris - esatta)) + '.'),
        { calc: 'esatta: ' + T(esatta) + ' · conservata: ' + T(ris) });
      return { passi, esito: ris };
    }
  },
  bilancio: {
    regola: [
      'Prima di sommare le mantisse si allineano gli esponenti. Poi si porta il risultato alla forma normale e si arrotonda alla precisione del formato.',
      'Le cifre oltre il limite di precisione permettono di decidere come arrotondare. Se l’arrotondamento genera un riporto, si corregge di nuovo l’esponente.'
    ],
    errori: [
      ['Sommare le mantisse senza allineare.', 'Con esponenti diversi le colonne hanno pesi diversi, e la somma delle cifre non ha significato.'],
      ['Scartare subito le cifre oltre la quarta.', 'Nel formato del laboratorio 8 + 0,625 si arrotonda a 9. Eliminando le cifre durante l’allineamento si otterrebbe 8.'],
      ['Omettere la normalizzazione.', 'Dopo la somma possono comparire due cifre prima della virgola. Il risultato va ricondotto alla forma con una sola.']
    ],
    saFare: ['Allineare due numeri in virgola mobile allo stesso esponente.', 'Sommare le mantisse e normalizzare il risultato.', 'Stabilire l’arrotondamento in base alle cifre in eccesso.'],
    esercizi: [
      { d: 'Per sommare 1,000 × 2⁵ e 1,100 × 2², di quante posizioni deve scorrere a destra la mantissa del secondo numero?', segnaposto: 'Un numero di posizioni', giuste: ['3', 'tre'],
        ok: 'La differenza fra gli esponenti è 5 − 2 = 3.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'Due è l’esponente del secondo numero. Le posizioni sono la differenza fra i due esponenti.' },
          { se: ['7', 'sette'], msg: 'Gli esponenti sono stati sommati. Occorre la loro differenza.' },
          { se: ['5', 'cinque'], msg: 'Cinque è l’esponente del primo numero, cioè quello da raggiungere. Il secondo parte da 2.' }
        ],
        altro: 'Il numero è diverso. Ogni posizione di scorrimento fa salire di uno l’esponente del numero minore.',
        indizi: ['L’esponente da raggiungere è 5.', 'Il secondo numero parte dall’esponente 2.', 'Occorrono 5 − 2 scorrimenti.'],
        svolgimento: ['Esponente del numero maggiore: 5.', 'Esponente del numero minore: 2.', 'Scorrimenti necessari: 5 − 2 = 3.'] },
      { d: 'Con quattro cifre binarie significative si calcola 8 + 0,375. Il primo valore dopo 8 è 9. Quale risultato si conserva arrotondando al più vicino?', guida: 'Si scelga la risposta.', o: [
        { t: '8', ok: true, fb: 'La somma esatta è 8,375. Dista 0,375 da 8 e 0,625 da 9, quindi si conserva 8.' },
        { t: '9', fb: 'Per salire alla tacca successiva le cifre in eccesso dovrebbero valere più di metà dell’ultima posizione.' },
        { t: 'Un errore', fb: 'La somma è definita. Quando il valore esatto cade fra due tacche si applica la regola di arrotondamento.' }] }
    ],
    sfida: ['lez06_03_normalize_binary', 'Normalizzazione ed esponente con bias']
  }
});
