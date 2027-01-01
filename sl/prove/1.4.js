'use strict';
/* Prova del capitolo 1.4: sei domande sulle quattro unità. */
(() => {
  const I = SL.scritture.intero, X = SL.scritture.esa, N = SL.num;
  const H = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
  const B8 = (v) => v.toString(2).padStart(8, '0');
  const BIN = (v) => B8(v).replace(/(....)(....)/, '$1 $2');
  const S8 = (v) => (v >= 128 ? v - 256 : v);
  const M = (v) => String(v).replace('-', '−');

  SL.registraProva('1.4', { domande: [
    // 1.4.1 · leggere un byte con segno
    (r) => {
      const v = r.int(0x80, 0xFF), giusto = v - 256, modulo = -(v & 127);
      return { u: '1.4.1', d: 'Il byte `' + BIN(v) + '` è un intero con segno in complemento a due. Quanto vale?', segnaposto: 'Un numero, con il segno', giuste: I(giusto),
        ok: 'Letto senza segno il byte vale ' + v + '. Il bit di segno vale 1, e si sottrae quindi 256: ' + v + ' − 256 = ' + M(giusto) + '.',
        diagnosi: [
          { se: I(v), msg: 'Questa è la lettura senza segno. Il bit di segno vale 1, e va quindi sottratto 256.' },
          { se: I(modulo), msg: 'Il peso della prima posizione è −128. A questo contributo si somma il valore degli altri sette bit.' },
          { se: I(-giusto), msg: 'Il valore assoluto è corretto. Il bit più a sinistra vale 1, e il numero è quindi negativo.' }
        ],
        altro: 'Il valore è diverso. Si sommino i pesi dei bit a 1, attribuendo al bit più a sinistra il peso −128.',
        indizi: ['Il bit più a sinistra ha peso −128, gli altri conservano i propri pesi.', 'Letto senza segno, il byte vale ' + v + '.', 'Con il bit di segno a 1, la lettura con segno è pari a quella senza segno diminuita di 256.'],
        svolgimento: ['Lettura senza segno: ' + v + '.', 'Il bit di segno vale 1.', 'Lettura con segno: ' + v + ' − 256 = ' + M(giusto) + '.'] };
    },
    // 1.4.1 · scrivere un numero negativo
    (r) => {
      const n = r.int(1, 128), v = 256 - n, inv = 255 - n;
      return { u: '1.4.1', d: 'Si scriva con otto cifre binarie, in complemento a due, il numero −' + n + '.', segnaposto: 'Otto cifre binarie', giuste: [B8(v), '0b' + B8(v)],
        ok: 'Il valore assoluto è ' + BIN(n) + '. Invertendo i bit si ottiene ' + BIN(inv) + ', e aggiungendo uno ' + BIN(v) + '.',
        diagnosi: [
          { se: X(v, 2), msg: 'Il valore esadecimale è corretto. Si traduca ciascuna cifra in quattro bit per ottenere la scrittura binaria richiesta.' },
          { se: [B8(n), '0b' + B8(n)], msg: 'Il valore assoluto è il punto di partenza. Per ottenere il numero negativo si invertono gli otto bit e si aggiunge 1.' },
          { se: [B8(inv), '0b' + B8(inv)], msg: 'Questa è la sequenza dopo l’inversione. Il passo successivo aggiunge 1.' },
          { se: [B8(128 | n)], msg: 'Con il solo bit iniziale posto a 1 si ottiene questa sequenza. Per il complemento a due si invertono tutti i bit del valore assoluto e si aggiunge 1.' }
        ],
        altro: 'La scrittura è diversa. Si parta dal valore assoluto, si invertano tutti i bit e si aggiunga uno.',
        indizi: ['Il valore assoluto, ' + n + ', in binario è ' + BIN(n) + '.', 'Invertendo tutti i bit si ottiene ' + BIN(inv) + '.', 'Resta da aggiungere uno.'],
        svolgimento: ['Valore assoluto: ' + n + ' = ' + BIN(n) + '.', 'Bit invertiti: ' + BIN(inv) + '.', 'Più uno: ' + BIN(v) + '.', 'Verifica: ' + v + ' − 256 = −' + n + '.'] };
    },
    // 1.4.2 · riporto uscente e overflow
    (r) => {
      const voluto = r.int(0, 3), sub = r.int(0, 1) === 1;
      let a = 0, b = 0, rip = false, ov = false;
      for (let giri = 0; giri < 500; giri++) {
        a = r.int(0x08, 0xF8); b = r.int(0x08, 0xF8);
        rip = sub ? a >= b : a + b > 255; const s = sub ? S8(a) - S8(b) : S8(a) + S8(b); ov = s > 127 || s < -128;
        if ((rip ? 1 : 0) + (ov ? 2 : 0) === voluto) break;
      }
      const esatto = sub ? a - b : a + b, veri = sub ? S8(a) - S8(b) : S8(a) + S8(b);
      const byte = esatto & 255;
      const SPIEGA = (sub
        ? 'Il circuito somma ' + a + ', ' + (255 - b) + ' e 1. Il totale vale ' + (256 + esatto) + '. '
        : 'Senza segno la somma vale ' + esatto + '. ') +
        (rip ? 'Il totale supera 255 e il riporto uscente vale 1. ' : 'Il totale rientra in un byte e il riporto uscente vale 0. ') +
        'Con segno il risultato esatto è ' + M(veri) + (ov ? ', fuori dall’intervallo da −128 a 127.' : ', compreso fra −128 e 127.');
      const opz = (R, O) => ({ t: 'Riporto uscente ' + (R ? 'sì' : 'no') + ', overflow ' + (O ? 'sì' : 'no'), ok: R === rip && O === ov, fb: SPIEGA });
      return { u: '1.4.2', d: 'Su otto bit si calcola `' + H(a) + (sub ? ' − ' : ' + ') + H(b) + '`. ' +
          (sub ? 'Il circuito inverte gli otto bit del secondo numero e parte con riporto 1. ' : '') +
          'I valori iniziali sono ' + a + ' e ' + b + ' senza segno, ' + M(S8(a)) + ' e ' + M(S8(b)) + ' con segno. Il byte ottenuto è ' + H(byte) + '. Quali sono il riporto uscente del circuito e l’overflow con segno?',
        o: [opz(false, false), opz(true, false), opz(false, true), opz(true, true)] };
    },
    // 1.4.3 · l'estensione del segno
    (r) => {
      const v = r.int(0, 1) ? r.int(0x80, 0xFF) : r.int(0x00, 0x7F), neg = v >= 128, giusto = (neg ? 0xFF00 : 0) | v, errato = (neg ? 0 : 0xFF00) | v;
      const h4 = (x) => x.toString(16).padStart(4, '0');
      return { u: '1.4.3', d: 'Si estenda il segno del byte `' + H(v) + '` in complemento a due fino a 16 bit. Quali sono le quattro cifre esadecimali del risultato?', segnaposto: 'Quattro cifre esadecimali', giuste: [h4(giusto), '0x' + h4(giusto), h4(giusto) + 'h'],
        ok: 'Il bit di segno di ' + H(v) + ' vale ' + (neg ? 1 : 0) + ' e viene copiato nelle otto posizioni nuove. Il valore resta ' + M(S8(v)) + '.',
        diagnosi: [
          { se: [h4(errato), '0x' + h4(errato)], msg: neg ? 'Il byte iniziale rappresenta un numero negativo. Le otto posizioni nuove devono contenere tutti 1.' : 'Il bit di segno vale 0, anche nel caso dello zero. Tutte le nuove posizioni devono contenere 0.' },
          { se: SL.scritture.esa(v, 2), msg: 'Questo è ancora il byte di partenza. Il risultato occupa 16 bit, cioè quattro cifre esadecimali.' },
          { se: [h4(v << 8), '0x' + h4(v << 8)], msg: 'Le posizioni nuove si aggiungono a sinistra, dalla parte dei bit più significativi.' }
        ],
        altro: 'La scrittura è diversa. Si individui il bit di segno del byte e lo si copi nelle otto posizioni aggiunte a sinistra.',
        indizi: ['In binario ' + H(v) + ' è ' + BIN(v) + '.', 'Il bit di segno vale ' + (neg ? 1 : 0) + '.', 'Otto bit tutti a ' + (neg ? '1 si scrivono FF.' : '0 si scrivono 00.')],
        svolgimento: [H(v) + ' in binario: ' + BIN(v) + '.', 'Bit di segno: ' + (neg ? 1 : 0) + '.', 'Le otto posizioni nuove ricevono ' + (neg ? 1 : 0) + ': ' + (neg ? 'FF' : '00') + '.', 'Risultato: 0x' + h4(giusto).toUpperCase() + ', che vale ancora ' + M(S8(v)) + '.'] };
    },
    // 1.4.3 · int e unsigned int nello stesso confronto
    (r) => {
      const k = r.int(1, 9), m = r.int(2, 50), grande = 4294967296 - k;
      return { u: '1.4.3', d: 'In un programma C, n è un int che vale −' + k + ' e limite è un unsigned int che vale ' + m + '. I due tipi occupano 32 bit senza bit inutilizzati. Qual è l’esito di `n < limite`?', o: [
        { t: 'Falso', ok: true, fb: 'Il C converte n in unsigned int. I bit restano gli stessi e vengono letti come ' + N(grande) + ', valore maggiore di ' + m + '.' },
        { t: 'Vero', fb: 'In aritmetica −' + k + ' è minore di ' + m + '. Il C converte tuttavia n in unsigned int, e tali bit letti senza segno valgono ' + N(grande) + '.' },
        { t: 'Il C vieta il confronto fra questi tipi', fb: 'Il confronto è ammesso. Si converte il valore di n in unsigned int e si confronta ' + N(grande) + ' con ' + m + '.' }] };
    },
    // 1.4.4 · la precondizione di un prodotto
    (r) => {
      const corto = r.int(0, 2) > 0, max = corto ? 255 : 65535, b = corto ? r.scegli([1, 6, 7, 9, 11, 12, 14, 15, 18, 20, 30, 40, 60]) : r.scegli([100, 200, 255, 256, 300, 500, 1000]);
      const q = Math.floor(max / b), resto = max - q * b;
      return { u: '1.4.4', d: 'Un prodotto A × ' + b + ' deve essere contenuto in ' + (corto ? 'un byte senza segno, il cui massimo è 255' : 'un intero senza segno di 16 bit, il cui massimo è 65 535') + '. Qual è il massimo intero A ammesso?', segnaposto: 'Un numero', giuste: I(q),
        ok: 'La divisione intera ' + N(max) + ' ÷ ' + b + ' dà ' + q + '. Con tale valore il prodotto è ' + N(q * b) + ', mentre con ' + (q + 1) + ' sarebbe ' + N((q + 1) * b) + '.',
        diagnosi: [
          { se: I(q + 1), msg: 'Con ' + (q + 1) + ' il prodotto vale ' + N((q + 1) * b) + ', oltre il massimo. Del quoziente si conserva la parte intera, scartando il resto.' },
          { se: I(q - 1), msg: 'Anche il fattore successivo rispetta il limite. Infatti ' + q + ' × ' + b + ' = ' + N(q * b) + ', valore entro il massimo.' },
          { se: I(max), msg: 'Questo è il massimo del tipo. Il valore cercato è il massimo diviso per ' + b + '.' }
        ],
        altro: 'Il numero è diverso. Il prodotto è contenuto nella destinazione quando A è minore o uguale al quoziente intero del massimo diviso per ' + b + '.',
        indizi: ['Il prodotto deve essere minore o uguale a ' + N(max) + '.', 'Si divida il massimo per il fattore positivo ' + b + ' e si conservi il quoziente intero.', 'Per verificare il massimo si confrontino i prodotti ottenuti con il quoziente e con il suo successivo.'],
        svolgimento: ['Precondizione: A ≤ ' + N(max) + ' ÷ ' + b + '.', 'Divisione intera: quoziente ' + q + ', resto ' + resto + '.', 'Verifica: ' + q + ' × ' + b + ' = ' + N(q * b) + ', entro il massimo.', 'Con ' + (q + 1) + ' il prodotto sarebbe ' + N((q + 1) * b) + ', oltre il massimo.'] };
    }
  ] });
})();
