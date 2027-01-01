'use strict';
SL.registra('1.6.2', {
  titolo: 'Il formato IEEE 754',
  obiettivo: 'Obiettivo: leggere i campi di una parola binary32, riconoscerne la classe e ricavare il valore dei numeri finiti.',
  concetti: [['virgola', 'Virgola mobile'], ['segno', 'Segno'], ['tabella', 'Campi']],
  filigrana: ['virgola', 'tabella', 'bit'],
  richiami: {
    carte: [
      { sim: 'virgola', da: 'Dall’unità 1.6.1', t: 'Le frazioni binarie', d: 'Dopo la virgola i pesi sono un mezzo, un quarto, un ottavo. La scrittura 1,1 vale uno e mezzo.' },
      { sim: 'tabella', da: 'Dall’unità 1.3.4', t: 'I campi', d: 'Un formato divide i bit in campi, ciascuno con una larghezza e un significato stabiliti.' },
      { sim: 'hex', da: 'Dall’unità 1.2.2', t: 'L’esadecimale', d: 'Ogni cifra esadecimale rappresenta quattro bit. Otto cifre descrivono una parola di 32 bit.' }
    ],
    domanda: { d: 'Prima di proseguire: quanto vale il numero binario 1,01?', o: [
      { t: '1,01', fb: 'Le cifre dopo la virgola sono binarie: la seconda ha peso un quarto.' },
      { t: '1,25', ok: true, fb: 'Uno, più zero mezzi, più un quarto.' },
      { t: '1,5', fb: 'Uno e mezzo si scrive 1,1. In questo caso la cifra a 1 occupa la posizione del quarto.' }
    ] }
  },
  idea: {
    titolo: 'Una notazione scientifica in 32 bit',
    termini: ['virgola mobile', 'mantissa', 'esponente', 'ieee 754', 'nan'],
    testo: [
      'Il numero decimale 3450 si può scrivere 3,45 × 10³. Le cifre 3,45 danno la parte significativa e il fattore 10³ fissa la scala. La [[virgola mobile]] usa lo stesso principio. Nei formati binari la scala è una potenza di due.',
      'Il numero 5 si scrive 101 in binario. Spostando la virgola di due posti a sinistra si ottiene 1,01. Per conservare il valore si moltiplica per 2². La [[mantissa]] 1,01 in base due vale 1,25 in base dieci. L’[[esponente]] 2 indica il fattore 4. Un esponente negativo riduce invece il valore. Con la stessa mantissa ed esponente −3 si ottiene 1,25 / 8 = 0,15625.',
      'Lo standard [[ieee 754|IEEE 754]] definisce più formati. Il formato binary32, detto anche a precisione singola, utilizza un bit di segno S, otto bit per il campo esponente E e ventitré per la frazione F. E e F si leggono come interi senza segno. Per i numeri finiti il segno è positivo con S = 0 e negativo con S = 1, compresi i due zeri.',
      'Per un numero normale, con E fra 1 e 254 inclusi, l’esponente effettivo è E − 127. La costante 127 si chiama bias. La prima cifra della mantissa è un 1 implicito, quindi con i 23 bit di F si hanno in tutto 24 cifre significative. Il valore è `(−1)^S × (1 + F/2^23) × 2^(E−127)`.',
      { fig: 'scena', w: 700, h: 84, titolo: 'I tre campi del formato a 32 bit', nota: 'Un bit di segno, otto di esponente, ventitré per il campo frazione F.', els: [
        SL.el.box('s', 0, 8, 70, 66, '1 bit', 'S', 'att', { cls: 'stretta' }), SL.el.box('e', 80, 8, 200, 66, '8 bit', 'esponente E', 'on', { cls: 'stretta' }), SL.el.box('f', 290, 8, 410, 66, '23 bit', 'frazione F', '', { cls: 'stretta' })] },
      'Per codificare 0,15625 si parte da 1,01 in binario con esponente −3. Il segno è 0. Il campo E vale −3 + 127 = 124, cioè 01111100. Nel campo F si scrivono 01 e altri 21 zeri. Riunendo i tre campi si ottiene `0x3E200000`.',
      'Con E = 0 la cifra implicita è 0 e la scala è 2^−126. Se F = 0 si ottiene +0 o −0 secondo il segno. Se F è diverso da zero si ha un numero subnormale, di valore `(−1)^S × F × 2^−149`. La parola `0x00000001` rappresenta il più piccolo subnormale positivo. Il più piccolo normale positivo, `0x00800000`, vale 2^−126.',
      'Con E = 255 il campo F distingue gli infiniti dai [[nan|NaN]]. Se F = 0 si ha +∞ o −∞. Con almeno un bit di F a 1 si ha un NaN. Nella gestione predefinita delle eccezioni IEEE 754, la divisione di zero per zero produce un NaN. Il suo bit di segno non indica un valore positivo o negativo.',
      'In binary64 i campi occupano rispettivamente 1, 11 e 52 bit. Per i numeri normali il bias è 1023 e la precisione è di 53 bit. Negli esempi in C si assume che `float` usi binary32 e `double` usi binary64. La costante `0.1f` ha tipo `float` e `0.1` ha tipo `double`.'
    ]
  },
  esperimento: {
    faremo: [
      'L’esperimento considera una parola di 32 bit scritta in esadecimale. La parola è espansa in binario, i tre campi sono separati e si stabilisce la classe di appartenenza.',
      'I campi E e F determinano insieme la classe. Per i normali e i subnormali si ricostruiscono la scala e la mantissa. Per gli zeri e gli infiniti si legge il segno.'
    ],
    vedrai: [
      ['bit', 'I 32 bit', 'In alto, divisi nei tre campi: segno, esponente e frazione.'],
      ['tabella', 'I campi letti', 'Il riquadro centrale mostra i tre campi come interi senza segno.'],
      ['virgola', 'Il valore', 'In basso a destra, al termine.']
    ]
  },
  lab: {
    titolo: 'Scomposizione di un numero in virgola mobile',
    scena: { w: 860, h: 300 },
    atti: ['La parola', 'I tre campi', 'La classe', 'Il valore'],
    nota: 'La lettura dei normali e dei subnormali richiede nove passi. Per gli zeri, gli infiniti e i NaN bastano sette passi.',
    controlli: [{ id: 'w', tipo: 'scelta', eti: 'Parola binary32', opzioni: [
      0x3FC00000, 0xC0A00000, 0x41200000, 0x41280000, 0x3E200000,
      0x00000000, 0x80000000, 0x00000001, 0x007FFFFF, 0x00800000,
      0x7F800000, 0xFF800000, 0x7FC00000
    ].map((w) => [w, '0x' + w.toString(16).toUpperCase().padStart(8, '0')]), valore: 0x3FC00000 }],
    previsione: {
      domanda: (p) => 'La parola è 0x' + p.w.toString(16).toUpperCase().padStart(8, '0') + '. Che cosa rappresenta in binary32, tenendo conto anche del segno degli zeri?',
      opzioni: (p) => {
        const modulo = p.w & 0x7FFFFFFF;
        if (modulo <= 0x00800000) return ['+0', '−0', '2^−149', SL.num(8388607) + ' × 2^−149', '2^−126', 'NaN'];
        return ['1,5', '−5', '10', '10,5', '0,15625', '+∞', '−∞', 'NaN'];
      }
    },
    confronto: (pred, esito, p) => {
      const E = (p.w >>> 23) & 255, F = p.w & 0x7FFFFF;
      return 'Previsione: ' + pred + '. Risultato: ' + esito + '. ' +
        (E === 255 ? 'Con E = 255, F distingue infinito e NaN.' : E === 0 ?
          (F ? 'Con E = 0 e F diverso da zero si applica la formula dei subnormali.' : 'Con E e F a zero il bit S distingue i due zeri.') :
          'Il numero è normale. Si sottrae 127 da E e si antepone 1 alle cifre della frazione.');
    },
    costruisci(p) {
      const el = SL.el, passi = [];
      const bit = (p.w >>> 0).toString(2).padStart(32, '0').split('').map(Number);
      const S = bit[0], E = parseInt(bit.slice(1, 9).join(''), 2), F = parseInt(bit.slice(9).join(''), 2);
      const fam = E === 255 ? (F ? 'NaN' : 'infinito') : E === 0 ? (F ? 'subnormale' : 'zero') : 'normale';
      const V = (x) => String(x).replace('.', ',').replace('-', '−');
      const segno = S ? '−' : '+', meno = S ? '−' : '';
      const esp = E === 0 ? -126 : E - 127, sig = (E === 0 ? 0 : 1) + F / 8388608;
      const valore = () => {
        if (fam === 'NaN') return fam;
        if (fam === 'infinito') return segno + '∞';
        if (fam === 'zero') return segno + '0';
        if (fam === 'subnormale') return meno + (F === 1 ? '' : SL.num(F) + ' × ') + '2^−149';
        if (esp === -126 && F === 0) return meno + '2^−126';
        return V((S ? -1 : 1) * sig * Math.pow(2, esp));
      };
      const esito = valore(), frazione = bit.slice(9).join('');
      // Gruppi di quattro per permettere il ritorno a capo anche in alta leggibilità.
      const gruppi = (s) => s.match(/.{1,4}/g).join(' ');
      const X = (i) => 40 + i * 24 + (i > 0 ? 10 : 0) + (i > 8 ? 10 : 0);
      let aperta = false, c = { s: null, e: null, f: null, fam: null, val: null };
      const quadro = (o) => {
        o = o || {};
        const els = [];
        if (aperta) bit.forEach((b, i) => { const campo = i === 0 ? 's' : i < 9 ? 'e' : 'f'; els.push(el.cella('b' + i, X(i), 44, 22, 34, String(b), o.campo === campo ? 'att' : c[campo] !== null ? (b ? 'on' : 'zero') : '', { cls: 'minuta', so: i === 0 ? 'S' : i === 1 ? 'E' : i === 9 ? 'F' : null })); });
        else els.push(el.box('hx', 40, 30, 300, 60, 'parola di 32 bit', '0x' + (p.w >>> 0).toString(16).toUpperCase().padStart(8, '0'), 'att', { cls: 'stretta' }));
        els.push(el.box('cs', 40, 116, 180, 70, 'segno', c.s === null ? '·' : c.s, o.campo === 's' ? 'att' : '', { cls: 'stretta' }));
        els.push(el.box('ce', 240, 116, 260, 70, 'campo esponente', c.e === null ? '·' : c.e, o.campo === 'e' ? 'att' : '', { cls: 'stretta' }));
        els.push(el.box('cf', 520, 116, 300, 70, 'frazione F', c.f === null ? '·' : c.f, o.campo === 'f' ? 'att' : '', { cls: 'stretta' }));
        els.push(el.box('fa', 40, 212, 360, 74, 'classe', c.fam || '·', o.fam ? 'att' : c.fam ? 'on' : '', { sim: 'tabella', riga: true }));
        els.push(el.box('va', 430, 212, 390, 74, 'valore', c.val || '·', o.val ? 'att' : '', { sim: 'virgola', riga: true }));
        if (aperta && el.testo) {
          els.filter((e) => e.t === 'cella').forEach((e) => { e.desc = false; });
          els.push(el.testo('campi', 'Segno S = ' + S + '. Campo E in binario: ' + bit.slice(1, 9).join(' ') +
            '. Campo F in binario: ' + bit.slice(9).join(' ') + '.'));
        }
        return els;
      };
      const hud = () => [['Segno', c.s === null ? '·' : S, 'a'], ['Campo esponente', c.e === null ? '·' : E], ['Classe', c.fam || '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Otto cifre esadecimali', 'La parola è 0x' + (p.w >>> 0).toString(16).toUpperCase().padStart(8, '0') + '. Otto cifre esadecimali descrivono 32 bit. Per separare i campi si parte dal bit più a sinistra.');
      aperta = true;
      P({}, 0, 'La parola in binario', 'Ogni cifra esadecimale si espande in quattro bit. Il primo bit forma S, gli otto successivi formano E e i ventitré restanti formano F.', { calc: bit.slice(0, 1).join('') + ' ' + bit.slice(1, 9).join('') + ' ' + gruppi(frazione) });
      c.s = String(S);
      P({ campo: 's' }, 1, 'Il bit di segno', 'Il primo bit vale ' + S + '. Per interpretarlo occorre conoscere anche la classe della parola.', { calc: 'S = ' + S });
      c.e = String(E);
      P({ campo: 'e' }, 1, 'Il campo esponente', 'Gli otto bit dopo S sono ' + bit.slice(1, 9).join('') +
        '. Letti come intero senza segno danno ' + E + '.', { calc: 'E = ' + E });
      c.f = SL.num(F);
      const classi = ['normale', 'subnormale', 'zero', 'infinito', 'NaN'];
      P({ campo: 'f' }, 1, 'Il campo frazione', 'Gli ultimi 23 bit formano il campo F. Letti come intero senza segno danno ' + c.f + '.',
        { calc: 'F = ' + gruppi(frazione) + ' in binario', chiedi: { d: 'Con E = ' + E + ' e F = ' + c.f + ', qual è la classe?',
          o: classi, g: classi.indexOf(fam), no: 'Con E fra 1 e 254 il numero è normale. Con E = 0 si distingue fra zero e subnormale, con E = 255 fra infinito e NaN. In entrambi i casi conta se F è nullo.' } });
      c.fam = fam;
      P({ fam: true }, 2, 'La classificazione', E === 255
        ? (F ? 'Con E = 255 basta un solo bit a 1 in F per identificare un NaN.' : 'Con E = 255 e F nullo la parola rappresenta un infinito.')
        : E === 0 ? (F ? 'E è zero e F contiene almeno un bit a 1. Il numero è subnormale.' : 'E e F valgono zero. Il bit S distingue lo zero positivo da quello negativo.')
        : 'Il campo E rientra fra 1 e 254. La parola rappresenta un numero normale.', { calc: 'E = ' + E + ', F = ' + c.f + ' → ' + fam });
      if (fam === 'zero' || E === 255) {
        c.val = esito;
        P({ val: true }, 3, fam === 'zero' ? 'Lo zero con segno' : fam === 'infinito' ? 'Il segno dell’infinito' : 'NaN',
          fam === 'zero' ? 'S vale ' + S + ' e la parola codifica ' + esito + '. I due zeri hanno codifiche diverse e risultano uguali nel confronto numerico.'
            : fam === 'infinito' ? 'Con S = ' + S + ' il risultato è ' + esito + '. Nella modalità predefinita di IEEE 754, dividendo ' + (S ? '−1' : '+1') + ' per +0 si ottiene questo infinito.'
            : 'Il valore NaN segnala, per esempio, il risultato di 0 diviso 0 nella modalità predefinita di IEEE 754. Per riconoscerlo in C si usa isnan, definito in math.h.');
        return { passi, esito };
      }
      const sub = fam === 'subnormale', implicita = sub ? 0 : 1;
      c.e = E + ' · e = ' + V(esp);
      P({ campo: 'e' }, 3, 'La scala', sub
        ? 'Per un subnormale si usa l’esponente del più piccolo normale positivo, cioè 1 − 127 = −126.'
        : 'Sottraendo il bias 127 dal campo E si ricava l’esponente ' + V(esp) + '.',
        { calc: (sub ? '1' : E) + ' − 127 = ' + V(esp), chiedi: {
          d: 'Il numero è ' + fam + '. Qual è la cifra implicita prima della virgola?',
          o: ['0', '1'], g: implicita, no: 'La cifra implicita è 0 nei subnormali e 1 nei numeri normali.' } });
      const bin = implicita + ',' + gruppi(frazione.replace(/0+$/, '') || '0');
      P({ campo: 'f' }, 3, 'La mantissa', 'La mantissa inizia con ' + implicita + ' e dopo la virgola contiene le cifre di F. In binario si scrive ' + bin + '.',
        { calc: sub ? 'mantissa = ' + c.f + ' / 2^23' : 'mantissa = 1 + ' + c.f + ' / 2^23 = ' + V(sig) });
      c.val = esito;
      P({ val: true }, 3, 'Il valore', sub
        ? 'Il fattore 2^−126 moltiplica la frazione F / 2^23. Ogni unità di F pesa quindi 2^−149. Con il segno indicato da S si ottiene ' + esito + '.'
        : 'La mantissa vale ' + V(sig) + ' in base dieci. Applicando il fattore 2^' + V(esp) + ' e il segno si ottiene ' + esito + '.',
        { calc: meno + (sub ? '(' + c.f + ' / 2^23)' : V(sig)) + ' × 2^' + V(esp) + ' = ' + esito });
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'In binary32 S occupa un bit, E otto e F ventitré. Per E fra 1 e 254 l’esponente vale E − 127 e la mantissa ha un 1 implicito.',
      'Con E = 0 si ha uno zero se F = 0, altrimenti un subnormale con cifra implicita 0 e scala 2^−126. Con E = 255 si ha un infinito se F = 0, altrimenti un NaN.'
    ],
    errori: [
      ['Sottrarre sempre 127 da E.', 'La regola vale per i numeri normali. Con E = 0 la scala è 2^−126.'],
      ['Confondere zero e subnormale.', 'Con E = 0 si esamina F. Anche un solo bit a 1 in F dà un valore diverso da zero.'],
      ['Applicare la formula ai casi speciali.', 'Con il campo esponente a 255 la parola non è un numero ordinario. Va riconosciuta prima di qualunque calcolo.']
    ],
    saFare: ['Separare S, E e F in binary32.', 'Classificare la parola usando E e F.', 'Calcolare il valore dei numeri normali e subnormali.'],
    esercizi: [
      { d: 'In binary32 il campo E vale 130. Quanto vale l’esponente effettivo?', segnaposto: 'Un numero', giuste: ['3'],
        ok: 'Si sottrae 127 dal campo: 130 − 127 = 3.',
        diagnosi: [
          { se: ['130'], msg: 'Il valore indicato è il contenuto del campo. L’esponente effettivo si ottiene sottraendo 127.' },
          { se: ['257'], msg: 'È stato sommato 127. Il campo contiene già l’esponente aumentato di 127, che va quindi sottratto.' },
          { se: ['8'], msg: 'Otto è la potenza, due alla terza. È richiesto l’esponente.' }
        ],
        altro: 'Il valore è diverso. Il campo contiene l’esponente effettivo più 127.',
        indizi: ['Il formato conserva l’esponente aumentato di 127.', 'Per ricavare l’esponente si sottrae 127.', '130 − 127.'],
        svolgimento: ['Campo esponente: 130.', 'Esponente effettivo: 130 − 127 = 3.', 'La potenza di due è 2³, cioè 8.'] },
      { d: 'In binary32 il campo E vale 255 e almeno un bit del campo F vale 1. Che cosa rappresenta?', guida: 'Si scelga la risposta.', o: [
        { t: 'Un numero molto grande', fb: 'Il valore 255 è riservato ai casi speciali, ed è escluso dalla lettura come esponente.' },
        { t: 'L’infinito', fb: 'L’infinito richiede cifre della mantissa tutte a zero.' },
        { t: 'Un NaN', ok: true, fb: 'Con E = 255 un campo F diverso da zero identifica un NaN.' }] }
    ],
    sfida: ['lez06_04_ieee754_single_decode', 'Leggere un numero IEEE 754 a precisione singola']
  }
});
