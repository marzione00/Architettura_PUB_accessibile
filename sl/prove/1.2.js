'use strict';
/* Prova del capitolo 1.2: sei domande sulle quattro unità. */
(() => {
  const I = SL.scritture.intero;
  const H = (v) => v.toString(16).toUpperCase().padStart(2, '0');
  // Qui si chiede espressamente la rappresentazione completa di un byte.
  const X = (v) => [H(v), '0x' + H(v), H(v) + 'h'];
  const BIN = (v) => v.toString(2).padStart(8, '0').replace(/(....)(....)/, '$1 $2');
  const PESI = [128, 64, 32, 16, 8, 4, 2, 1];
  const V = (x) => x.toFixed(1).replace('.', ',');

  SL.registraProva('1.2', { domande: [
    // 1.2.1 · dalle tensioni alle cifre
    (r) => {
      const fili = r.int(3, 4);
      let bit = '';
      while (!bit.includes('0') || !bit.includes('1')) { bit = ''; for (let k = 0; k < fili; k++) bit += r.int(0, 1); }
      const volt = bit.split('').map((b) => (b === '1' ? r.int(20, 33) : r.int(1, 8)) / 10);
      const rovescio = bit.split('').map((b) => (b === '1' ? '0' : '1')).join('');
      return { u: '1.2.1', d: 'Un ricevitore ha le soglie a 0,8 V e a 2,0 V. Su ' + (fili === 3 ? 'tre' : 'quattro') + ' fili, da sinistra a destra, si misurano ' + volt.map((v) => V(v) + ' V').join(', ') + '. Si scriva una cifra per filo, nello stesso ordine, compresi gli eventuali zeri iniziali.', segnaposto: 'Cifre binarie', giuste: [bit],
        ok: 'Le misure fino a 0,8 V si leggono 0 e quelle a partire da 2,0 V si leggono 1: ' + bit + '.',
        diagnosi: [
          { se: [rovescio], msg: 'La fascia bassa comprende 0,8 V e corrisponde a 0. La fascia alta comprende 2,0 V e corrisponde a 1.' },
          { se: [bit.split('').reverse().join('')], msg: 'Le cifre sono corrette e disposte in ordine inverso. Vanno scritte da sinistra a destra, nell’ordine dei fili.' }
        ],
        altro: 'Le cifre sono diverse. Si confronti ogni misura con le due soglie, un filo alla volta.',
        indizi: ['Una misura che non supera 0,8 V si legge 0.', 'Una misura che raggiunge 2,0 V si legge 1.', 'La prima misura, ' + V(volt[0]) + ' V, si legge ' + bit[0] + '.'],
        svolgimento: volt.map((v, k) => 'Filo ' + (k + 1) + ': ' + V(v) + ' V, ' + (bit[k] === '1' ? 'almeno 2,0 V, si legge 1.' : 'al massimo 0,8 V, si legge 0.')).concat(['La sequenza è ' + bit + '.']) };
    },
    // 1.2.1 · le combinazioni di n bit
    (r) => {
      const n = r.scegli([3, 4, 6, 7, 9, 10]), giusto = Math.pow(2, n);
      return { u: '1.2.1', d: 'Quante combinazioni diverse si possono formare con ' + n + ' bit?', segnaposto: 'Un numero', giuste: I(giusto),
        ok: 'Con ' + n + ' bit ci sono ' + n + ' fattori uguali a 2. Il prodotto vale ' + giusto + '.',
        diagnosi: [
          { se: I(2 * n), msg: 'Il numero di sequenze raddoppia a ogni bit. Si parta da due sequenze per un bit e si raddoppi altre ' + (n - 1) + ' volte.' },
          { se: I(n * n), msg: 'Si hanno ' + n + ' posizioni. Le scelte per ciascuna sono due, 0 e 1.' },
          { se: I(giusto - 1), msg: 'Questo è il valore massimo se si numerano le combinazioni a partire da zero. Le combinazioni comprendono anche quella di soli zeri.' },
          { se: I(giusto / 2), msg: 'Questo è il numero di combinazioni con un bit in meno.' }
        ],
        altro: 'Il numero è diverso. Si parta da 2 combinazioni con un bit e si raddoppi a ogni bit aggiunto.',
        indizi: ['Un bit distingue due casi.', 'Ogni bit aggiunto raddoppia le combinazioni.', 'Con ' + (n - 1) + ' bit le combinazioni sono ' + giusto / 2 + '.'],
        svolgimento: ['Con un bit si hanno due combinazioni.', 'A ogni bit aggiunto il numero raddoppia.', 'Con ' + n + ' bit si ottiene ' + Array(n).fill('2').join(' × ') + ' = ' + giusto + '.'] };
    },
    // 1.2.2 · dal binario alla base dieci
    (r) => {
      let v = 0; while (v < 17 || v.toString(2).replace(/0/g, '').length < 3 || v.toString(2).replace(/0/g, '').length > 5) v = r.int(17, 254);
      const b = v.toString(2).padStart(8, '0'), usati = PESI.filter((p, k) => b[k] === '1');
      const rovescio = parseInt(b.split('').reverse().join(''), 2);
      return { u: '1.2.2', d: 'Sommando i pesi delle cifre 1, quanto vale in base dieci il byte `' + BIN(v) + '`?', segnaposto: 'Un numero in base dieci', giuste: I(v),
        ok: 'I pesi dei bit a 1 sono ' + usati.join(', ') + ', e la loro somma è ' + v + '.',
        diagnosi: [
          { se: I(rovescio), msg: 'Questo valore si ottiene invertendo l’ordine dei pesi. Il bit più a destra ha peso 1 e quello più a sinistra ha peso 128.' },
          { se: I(usati.length), msg: 'Questo è il numero dei bit a 1. Per calcolare il valore si sommino i loro pesi.' }
        ],
        altro: 'Il valore è diverso. Si scriva sotto ogni bit il relativo peso e si sommino quelli dei bit a 1.',
        indizi: ['Da sinistra a destra i pesi sono 128, 64, 32, 16, 8, 4, 2, 1.', 'I bit a 1 sono ' + usati.length + '.', 'I pesi da sommare sono ' + usati.join(', ') + '.'],
        svolgimento: ['Pesi dei bit a 1: ' + usati.join(', ') + '.', 'Somma: ' + usati.join(' + ') + ' = ' + v + '.'] };
    },
    // 1.2.2 · dal binario all'esadecimale
    (r) => {
      let v = 0; while ((v >> 4) === (v & 15) || (v >> 4) < 2 || ((v >> 4) < 10 && (v & 15) < 10)) v = r.int(0x20, 0xFE);
      const alto = v >> 4, basso = v & 15, scambio = (basso << 4) | alto;
      return { u: '1.2.2', d: 'Si scriva il byte `' + BIN(v) + '` con due cifre esadecimali.', segnaposto: 'Due cifre esadecimali', giuste: X(v),
        ok: 'Il gruppo di sinistra vale ' + alto + ', cioè la cifra ' + alto.toString(16).toUpperCase() + '. Il gruppo di destra vale ' + basso + ', cioè la cifra ' + basso.toString(16).toUpperCase() + '.',
        diagnosi: [
          { se: X(scambio), msg: 'Le due cifre sono corrette e scambiate di posto. Il gruppo di sinistra fornisce la prima cifra.' },
          { se: I(v), msg: 'Questo è il valore in base dieci. In esadecimale ogni gruppo di quattro bit è sostituito da una cifra.' },
          { se: [String(alto) + String(basso)], msg: 'I valori dei due gruppi sono corretti. Un valore da 10 a 15 si scrive con una lettera da A a F.' }
        ],
        altro: 'La scrittura è diversa. Si divida il byte in due gruppi di quattro bit e si converta ciascun gruppo in una cifra.',
        indizi: ['I due gruppi sono ' + BIN(v).split(' ').join(' e ') + '.', 'Il primo gruppo vale ' + alto + ', il secondo ' + basso + '.', 'I valori da 10 a 15 si scrivono A, B, C, D, E, F.'],
        svolgimento: ['Gruppo di sinistra: ' + BIN(v).split(' ')[0] + ' = ' + alto + ', cifra ' + alto.toString(16).toUpperCase() + '.', 'Gruppo di destra: ' + BIN(v).split(' ')[1] + ' = ' + basso + ', cifra ' + basso.toString(16).toUpperCase() + '.', 'Il byte si scrive 0x' + H(v) + '.'] };
    },
    // 1.2.3 · l'ordine dei byte in memoria
    (r) => {
      const byte = r.mescola([0x0A, 0x1B, 0x2C, 0x3D, 0x4E, 0x5F, 0x60, 0x71, 0x82, 0x93]).slice(0, 4);   // dal più al meno significativo
      const piccolo = r.int(0, 1) === 0, k = r.int(0, 3), base = r.scegli([0x100, 0x200, 0x300, 0x400]);
      const vicino = k === 3 ? 2 : k + 1;
      const mem = piccolo ? byte.slice().reverse() : byte, altra = piccolo ? byte : byte.slice().reverse();
      const nome = piccolo ? 'little-endian' : 'big-endian', IND = (j) => '0x' + (base + j).toString(16).toUpperCase();
      return { u: '1.2.3', d: 'Il numero 0x' + byte.map(H).join('') + ' viene scritto in ' + nome + ' a partire dall’indirizzo ' + IND(0) + '. Si scriva il byte all’indirizzo ' + IND(k) + ' con due cifre esadecimali, compreso lo zero iniziale se necessario.', segnaposto: 'Due cifre esadecimali', giuste: X(mem[k]),
        ok: 'In ' + nome + ' l’indirizzo più basso contiene il byte ' + (piccolo ? 'meno' : 'più') + ' significativo. Le quattro celle contengono ' + mem.map(H).join(' ') + '.',
        diagnosi: [
          { se: X(altra[k]), msg: 'Questo è il byte che occuperebbe quell’indirizzo con la convenzione opposta. In ' + nome + ' l’indirizzo più basso contiene il byte ' + (piccolo ? 'meno' : 'più') + ' significativo.' },
          { se: X(mem[vicino]), msg: 'Questo byte si trova nella cella ' + IND(vicino) + '. La cella richiesta è ' + IND(k) + '.' },
          { se: mem[k] < 16 ? [H(mem[k])[1], '0x' + H(mem[k])[1], H(mem[k])[1] + 'h'] : [], msg: 'Il valore è corretto. Per indicare tutti gli otto bit si aggiunga lo zero iniziale.' }
        ],
        altro: 'Il byte è diverso. Si scrivano i quattro byte nell’ordine in cui sono disposti in memoria e si contino le celle a partire da ' + IND(0) + '.',
        indizi: ['Il numero è formato dai byte ' + byte.map(H).join(', ') + ', dal più al meno significativo.', 'In ' + nome + ' si scrive per primo il byte ' + (piccolo ? 'meno' : 'più') + ' significativo.', 'In memoria, da ' + IND(0) + ' in avanti: ' + mem.map(H).join(' ') + '.'],
        svolgimento: mem.map((b, j) => 'Indirizzo ' + IND(j) + ': ' + H(b) + '.').concat(['All’indirizzo ' + IND(k) + ' si trova ' + H(mem[k]) + '.']) };
    },
    // 1.2.4 · il carattere di una cifra e il suo valore
    (r) => {
      const c = r.int(0, 9), k = r.int(1, 5), giusto = 48 + c + k;
      return { u: '1.2.4', d: 'Un programma somma ' + k + ' al codice ASCII del carattere «' + c + '». Quale valore ottiene in base dieci?', segnaposto: 'Un numero in base dieci', giuste: I(giusto),
        ok: 'Il carattere «' + c + '» ha codice ASCII ' + (48 + c) + '. Sommando ' + k + ' si ottiene ' + giusto + '.',
        diagnosi: [
          { se: I(c + k), msg: 'Per calcolare la somma richiesta si parte dal codice ASCII, che supera di 48 il valore della cifra.' },
          { se: I(48 + c), msg: 'Questo è il codice del carattere. Va ancora sommato ' + k + '.' },
          { se: [String(c) + String(k)], msg: 'Accostare le due cifre produce un testo. La somma richiesta usa il codice ASCII della prima cifra.' }
        ],
        altro: 'Il valore è diverso. Si determini il codice ASCII del carattere e gli si sommi ' + k + '.',
        indizi: ['Il primo codice delle cifre ASCII è quello di «0».', 'Il codice ASCII di una cifra si ottiene sommando 48 al suo valore.', 'Il carattere «' + c + '» ha codice ' + (48 + c) + '.'],
        svolgimento: ['Codice ASCII di «' + c + '»: 48 + ' + c + ' = ' + (48 + c) + '.', 'Somma: ' + (48 + c) + ' + ' + k + ' = ' + giusto + '.'] };
    }
  ] });
})();
