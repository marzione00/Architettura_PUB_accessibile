'use strict';
SL.registra('1.4.1', {
  titolo: 'Il complemento a due a larghezza fissata',
  obiettivo: 'Obiettivo: leggere un byte come numero con segno, scrivere un numero negativo in otto bit e indicare l’intervallo di numeri rappresentabile in un byte.',
  concetti: [['segno', 'Segno'], ['bit', 'Bit di segno'], ['bilancio', 'Pesi']],
  filigrana: ['segno', 'bit', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'bilancio', da: 'Dall’unità 1.2.2', t: 'I pesi di un byte', d: 'Da sinistra a destra gli otto bit hanno peso 128, 64, 32, 16, 8, 4, 2 e 1. Il valore è la somma dei pesi dei bit a 1.' },
      { sim: 'pila', da: 'Dall’unità 0.3', t: 'Il riporto', d: 'Quando una posizione esaurisce le proprie cifre ritorna a zero e trasferisce un’unità alla posizione di sinistra.' },
      { sim: 'char', da: 'Dall’unità 1.2.4', t: 'Bit privi di etichetta', d: 'La medesima combinazione di bit assume significati diversi secondo la regola di lettura.' }
    ],
    domanda: { d: 'Quanto vale il byte 11111111 se tutti i pesi sono positivi?', o: [
      { t: '255', ok: true, fb: 'Tutti i pesi sono presenti: 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1.' },
      { t: '256', fb: 'Le combinazioni sono 256 e la maggiore vale 255, poiché la numerazione parte da zero.' },
      { t: '8', fb: 'Otto è il numero dei bit. Il valore è la somma dei loro pesi.' }
    ] }
  },
  idea: {
    titolo: 'Un peso che cambia segno',
    termini: ['intero senza segno', 'intero con segno', 'complemento a due', 'bit di segno'],
    testo: [
      'Con i pesi dell’unità 1.2.2, le 256 combinazioni di un byte rappresentano gli [[intero senza segno|interi senza segno]] da 0 a 255. Per descrivere anche differenze negative, come 5 − 13, occorre assegnare parte delle combinazioni ai valori sotto lo zero.',
      'Il [[complemento a due]] permette di rappresentare gli [[intero con segno|interi con segno]] cambiando il peso di una sola posizione. In un byte il bit più a sinistra ha peso −128. Gli altri sette mantengono i pesi da 64 a 1.',
      { fig: 'celle', titolo: 'I pesi di un byte in complemento a due', nota: 'Il byte 11111000 vale −128 + 64 + 32 + 16 + 8, cioè −8.', celle: [
        { so: '−128', v: '1', st: 'amb' }, { so: '64', v: '1', st: 'on' }, { so: '32', v: '1', st: 'on' }, { so: '16', v: '1', st: 'on' }, { so: '8', v: '1', st: 'on' }, { so: '4', v: '0' }, { so: '2', v: '0' }, { so: '1', v: '0' }] },
      'I sette bit di destra contribuiscono alla somma con un valore fra 0 e 127. Se il primo bit vale 0, questo è anche il valore del byte. Se vale 1, si aggiunge −128 e il risultato va da −128 a −1. Il primo bit prende quindi il nome di [[bit di segno]]. Ai 128 valori negativi si affiancano lo zero e 127 valori positivi.',
      'Passare da +128 a −128 riduce di 256 il contributo di un bit di segno a 1. Per esempio, 11111111 vale 255 senza segno e 255 − 256 = −1 con segno. Quando il bit di segno è 0 le due letture coincidono.',
      'Per scrivere −37 si parte da 37, cioè 00100101. Invertendo tutti i bit si ottiene 11011010, poi si aggiunge 1 e si arriva a 11011011. L’inversione dà 255 − 37 e l’aggiunta di 1 porta a 256 − 37 = 219. La lettura con segno conferma il risultato, 219 − 256 = −37.',
      'Il minimo, −128, richiede particolare attenzione. Il valore assoluto 128 si scrive 10000000 senza segno. Invertendo i bit si ottiene 01111111 e aggiungendo 1 si torna a 10000000. La sequenza rappresenta −128 con segno. Il suo opposto, +128, supera il massimo di 127.',
      'Per una parola di n bit, sia M il valore di 2 elevato a (n − 1). Il peso della prima posizione è −M e i valori vanno da −M a M − 1. Su 16 bit l’intervallo va da −32 768 a 32 767. Gli otto bit 11111000, che da soli valgono −8 con segno, preceduti da otto zeri rappresentano invece 248.'
    ]
  },
  esperimento: {
    faremo: [
      'Il numero scelto è compreso fra −128 e −1. La simulazione scrive il valore assoluto senza segno, inverte gli otto bit e aggiunge 1 a partire da destra.',
      'I due riquadri mostrano come varia il valore durante il calcolo. Con −128 le letture differiscono già al primo passaggio.'
    ],
    vedrai: [
      ['bit', 'Gli otto bit', 'Ogni posizione riporta il suo peso nella lettura con segno. Il primo a sinistra è −128.'],
      ['bilancio', 'Le due letture', 'Per lo stesso byte il riquadro «lettura senza segno» usa il peso 128 e «lettura con segno» usa −128.'],
      ['pila', 'Il riporto', 'Il contrassegno «+1» indica la posizione che riceve l’unità, partendo da destra.']
    ]
  },
  lab: {
    titolo: 'Scrittura di un numero negativo in otto bit',
    scena: { w: 860, h: 300 },
    atti: ['Il numero', 'Il valore assoluto', 'L’inversione', 'L’aggiunta di uno', 'La verifica'],
    nota: 'L’inversione richiede sempre otto passi. L’aggiunta di uno ne richiede di più quando il riporto deve risalire molti bit.',
    controlli: [{ id: 'n', tipo: 'num', eti: 'Numero da scrivere', min: -128, max: -1, salti: [1, 10], valore: -37, pronti: [-1, -37, -100, -128] }],
    previsione: {
      domanda: (p) => 'Si scrive ' + String(p.n).replace('-', '−') + ' in un byte. Quanto vale lo stesso byte senza segno?',
      opzioni: (p) => Array.from(new Set([256 + p.n, 255 + p.n, -p.n, 128 - p.n > 255 ? 127 : 128 - p.n])).sort((a, b) => a - b)
    },
    confronto: (pred, esito, p) => {
      const motivo = pred === esito ? 'La previsione è corretta.' :
        pred === 255 + p.n ? 'La sola inversione dà ' + pred + '. Occorre aggiungere 1.' :
        pred === -p.n ? 'Il valore assoluto è il punto di partenza del calcolo.' :
        'Il primo bit ha peso −128 con segno e 128 senza segno.';
      return motivo + ' La lettura senza segno vale 256 − ' + (-p.n) + ' = ' + esito + '.';
    },
    costruisci(p) {
      const el = SL.el, passi = [];
      const PESI = [-128, 64, 32, 16, 8, 4, 2, 1];
      const M = (v) => String(v).replace('-', '−');
      const m = -p.n;
      let bit = null, fase = '';
      const U = () => bit.reduce((s, b, j) => s + b * Math.abs(PESI[j]), 0);
      const S = () => bit.reduce((s, b, j) => s + b * PESI[j], 0);
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('fa', 40, 78, fase, 'mono', 'att')];
        PESI.forEach((w, j) => els.push(el.cella('b' + j, 170 + j * 76, 56, 64, 64, bit ? String(bit[j]) : '·', o.att === j ? 'att' : bit && bit[j] ? 'on' : 'zero', { so: M(w) })));
        if (o.piu != null) els.push(el.pacco('pk', 170 + o.piu * 76 + 14, 130, '+1', 'att'));
        els.push(el.box('q1', 40, 196, 230, 76, 'numero da scrivere', M(p.n), '', { sim: 'segno', riga: true }));
        els.push(el.box('q2', 300, 196, 250, 76, 'lettura senza segno', bit ? String(U()) : '·', o.box === 2 ? 'att' : '', { sim: 'bilancio', riga: true }));
        els.push(el.box('q3', 580, 196, 250, 76, 'lettura con segno', bit ? M(S()) : '·', o.box === 3 ? 'att' : bit && S() === p.n ? 'on' : '', { sim: 'bit', riga: true }));
        return els;
      };
      const hud = () => [['Numero', M(p.n), 'a'], ['Senza segno', bit ? U() : '·'], ['Con segno', bit ? M(S()) : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const somma = (segno) => bit.map((b, j) => (b ? (segno ? PESI[j] : Math.abs(PESI[j])) : null)).filter((x) => x !== null);

      P({}, 0, 'Il numero da scrivere', 'Si deve scrivere ' + M(p.n) + ' in un byte, in complemento a due. Il numero è negativo, e il bit di segno dovrà quindi valere 1. Si applica il procedimento in tre passaggi.');
      bit = m.toString(2).padStart(8, '0').split('').map(Number); fase = 'valore assoluto';
      P({ box: 2 }, 1, 'Il valore assoluto in binario', m === 128
        ? 'Il valore assoluto 128 si scrive 10000000 senza segno. Con segno questi bit valgono già −128. Il numero +128 richiederebbe più di otto bit con segno.'
        : 'Il valore assoluto si ricava dai pesi positivi. La somma è ' + somma(false).join(' + ') + ' = ' + m + '. Il primo bit è 0, quindi le due letture coincidono.',
        { calc: m + ' = ' + bit.join(''), chiedi: { d: 'Il primo bit a sinistra vale ' + bit[0] + '. Quanto varrà dopo l’inversione?', o: ['0', '1'], g: 1 - bit[0], no: 'Invertire un bit significa scambiare 0 e 1.' } });
      fase = 'inversione';
      for (let j = 0; j < 8; j++) {
        const prima = bit[j]; bit[j] = 1 - prima;
        P({ att: j }, 2, j === 0 ? 'Inversione del bit di segno' : 'Inversione del bit di peso ' + PESI[j],
          'Il bit passa da ' + prima + ' a ' + bit[j] + '.' + (j === 0
            ? (bit[0] ? ' Il bit di segno vale ora 1 e la lettura con segno è negativa.' : ' Il bit di segno passa a 0 e si ottiene 00000000. Le due letture valgono zero.')
            : j === 7 ? ' Dopo le otto inversioni il byte vale 255 − ' + m + ' = ' + U() + ' senza segno.' : ''),
          Object.assign({ calc: bit.join('') }, j === 7 ? { chiedi: { d: 'Il terzo passaggio aggiunge 1 a partire da destra. L’ultimo bit vale ' + bit[7] + '. Che cosa accade?', o: ['Diventa 1 e il riporto si arresta', 'Diventa 0 e il riporto passa a sinistra'], g: bit[7] === 0 ? 0 : 1, no: bit[7] === 0 ? 'In binario 0 + 1 dà 1, senza riporto.' : 'In binario 1 + 1 dà 0 con riporto 1, come 9 + 1 nel contatore decimale.' } } : {}));
      }
      fase = 'più uno';
      for (let j = 7; j >= 0; j--) {
        if (bit[j] === 1) { bit[j] = 0; P({ att: j, piu: j }, 3, 'Uno più uno nella colonna di peso ' + Math.abs(PESI[j]), 'Il bit valeva 1. In binario 1 + 1 dà 0 con riporto 1: la colonna ritorna a 0 e il riporto passa a sinistra.', { calc: bit.join('') }); }
        else { bit[j] = 1; P({ att: j, piu: j }, 3, 'Il riporto si arresta', (j === 0 ? 'Il bit di segno' : 'Il bit di peso ' + PESI[j]) + ' passa da 0 a 1. L’addizione termina qui.', { calc: bit.join(''), chiedi: { d: 'Il bit di segno della parola ottenuta vale 1. Quale peso ha nella lettura con segno?', o: ['128', '−128', '−1'], g: 1, no: 'In complemento a due il bit più a sinistra di un byte ha peso −128.' } }); break; }
      }
      fase = 'verifica';
      P({ box: 3 }, 4, 'La lettura con segno', 'Si sommano i pesi dei bit a 1, tenendo conto che il primo è negativo: ' + somma(true).map(M).join(' + ').replace(/\+ −/g, '− ') + ' = ' + M(S()) + '. È il numero che si doveva scrivere.', { calc: bit.join('') + ' = ' + M(S()) });
      P({ box: 2 }, 4, 'La lettura senza segno', 'Con il peso +128 a sinistra, il byte vale ' + U() + '. Sottraendo 256 si ritrova il valore con segno. Il calcolo è ' + U() + ' − 256 = ' + M(S()) + '.', { calc: U() + ' − 256 = ' + M(S()) });
      return { passi, esito: U() };
    }
  },
  bilancio: {
    regola: [
      'In complemento a due il bit più a sinistra di un byte ha peso −128 e gli altri conservano i propri pesi. L’intervallo va da −128 a 127.',
      'Un numero negativo si scrive a partire dal valore assoluto, invertendo tutti i bit e aggiungendo uno. Quando il bit di segno vale 1, la lettura con segno è pari a quella senza segno diminuita di 256.'
    ],
    errori: [
      ['Porre a 1 soltanto il bit di segno.', 'La parola 10100101 vale −91. Per scrivere −37 vanno invertiti tutti i bit di 37, e poi si aggiunge uno.'],
      ['Omettere l’aggiunta di uno.', 'Invertendo gli otto bit di 37 si ottiene −38. Per arrivare a −37 occorre aggiungere 1.'],
      ['Leggere senza conoscere la larghezza.', 'Il peso negativo appartiene al bit più a sinistra, la cui posizione dipende dal numero di bit della parola.']
    ],
    saFare: ['Leggere un byte come intero con segno usando il peso −128.', 'Scrivere un numero negativo in otto bit con il procedimento in tre passaggi.', 'Indicare l’intervallo dei numeri con segno su otto bit.'],
    esercizi: [
      { d: 'Quanto vale il byte 11110100 in complemento a due?', segnaposto: 'Un numero', giuste: ['-12', '−12'],
        ok: 'Con i pesi: −128 + 64 + 32 + 16 + 4 = −12. Con la relazione fra le due letture: 244 − 256 = −12.',
        diagnosi: [
          { se: ['244'], msg: 'Il valore indicato è la lettura senza segno. Il bit di sinistra vale 1, e con segno il numero è quindi negativo: 244 − 256.' },
          { se: ['-116', '−116'], msg: 'Gli ultimi sette bit valgono 116. Il bit iniziale contribuisce con −128, da sommare a 116.' },
          { se: ['12'], msg: 'Il valore assoluto è corretto. Il bit di segno vale 1, e il numero è quindi negativo.' }
        ],
        altro: 'Il valore è diverso. Si sommino i pesi dei bit a 1, attribuendo −128 al primo.',
        indizi: ['I bit a 1 hanno pesi −128, 64, 32, 16 e 4.', 'La somma dei pesi positivi è 116.', 'Il valore è −128 + 116.'],
        svolgimento: ['Bit a 1: quelli di peso −128, 64, 32, 16, 4.', '64 + 32 + 16 + 4 = 116.', '−128 + 116 = −12.'] },
      { d: 'Qual è il minimo intero rappresentabile in un byte in complemento a due?', guida: 'Si scelga la risposta.', o: [
        { t: '−127', fb: 'Il byte 10000001 vale −127, ed esiste una combinazione di valore inferiore: 10000000.' },
        { t: '−128', ok: true, fb: 'È il byte 10000000: il solo peso negativo, privo di pesi positivi che ne aumentino il valore.' },
        { t: '−255', fb: 'Il peso negativo vale −128. Per raggiungere −255 occorrerebbero più bit.' }] }
    ],
    sfida: ['lez04_01_encode_negative_twos', 'Codificare interi negativi']
  }
});
