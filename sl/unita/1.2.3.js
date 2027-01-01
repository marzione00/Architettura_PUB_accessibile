'use strict';
SL.registra('1.2.3', {
  titolo: 'Memoria a byte e ordine dei byte',
  obiettivo: 'Obiettivo: disporre i quattro byte di un numero in celle consecutive e ricostruirlo secondo la convenzione scelta.',
  concetti: [['byte', 'Byte'], ['memory', 'Celle e indirizzi'], ['hex', 'Esadecimale']],
  filigrana: ['byte', 'memory', 'hex'],
  richiami: {
    carte: [
      { sim: 'byte', da: 'Dall’unità 1.2.1', t: 'Il byte', d: 'Otto bit formano un byte. Nel modello di questa unità si usano le 256 combinazioni per i numeri da 0 a 255.' },
      { sim: 'hex', da: 'Dall’unità 1.2.2', t: 'Due cifre esadecimali', d: 'Un byte si scrive con due cifre esadecimali, una per ogni gruppo di quattro bit. Il prefisso 0x segnala che la scrittura è in base sedici.' },
      { sim: 'memory', da: 'Dall’unità 1.1.2', t: 'Celle e indirizzi', d: 'La memoria è una successione di celle numerate. Ciascuna delle celle del modello ha un indirizzo e contiene un byte.' }
    ],
    domanda: { d: 'Prima di proseguire: quante cifre esadecimali servono per mostrare tutti gli otto bit di un byte?', o: [
      { t: '1', fb: 'Una cifra esadecimale rappresenta quattro bit. Un byte ne comprende otto, e occorrono pertanto due cifre.' },
      { t: '2', ok: true, fb: 'Ogni cifra esadecimale rappresenta quattro bit, e un byte ne comprende otto.' },
      { t: '8', fb: 'Otto sono le cifre binarie di un byte. In esadecimale ogni cifra ne rappresenta quattro, e ne bastano quindi due.' }
    ] }
  },
  idea: {
    titolo: 'Un numero di quattro byte in quattro celle',
    termini: ['byte più significativo', 'byte meno significativo', 'little-endian', 'big-endian'],
    testo: [
      'Il numero 300 supera il massimo valore rappresentabile con un solo byte, 255. In esadecimale si scrive `0x012C` su due byte. Il byte `2C` vale 44, mentre il byte `01` a sinistra ha peso 256. Si ritrova così 1 × 256 + 44 = 300. Ogni passo di un byte verso sinistra moltiplica il peso per 256, perché un byte contiene due cifre esadecimali e 16 × 16 = 256.',
      'Si consideri ora `0x12345678`. Nella scrittura del numero, la coppia `12` a sinistra è il [[byte più significativo]], quello di peso maggiore. La coppia `78` a destra è il [[byte meno significativo]], di peso 1. Nelle figure ogni coppia è in base sedici.',
      'In memoria ogni byte occupa una cella. Se la prima ha indirizzo `0x100`, l’ultima delle quattro è `0x103`. L’indirizzo `0x104` è già fuori dal numero. Per sapere dove collocare `12` e `78` occorre conoscere l’ordine dei byte.',
      'In [[little-endian]], come sui processori x86-64, si incontra prima il byte meno significativo e il peso cresce al crescere dell’indirizzo. In [[big-endian]] si incontra prima il byte più significativo e il peso decresce. In entrambi i casi si mantengono le due cifre di ogni byte nello stesso ordine.',
      { fig: 'celle', titolo: 'Little-endian · 0x12345678 a partire dall’indirizzo 0x100', nota: 'Agli indirizzi da 0x100 a 0x103 si leggono 78, 56, 34 e 12. Il byte 78 ha peso 1.', celle: [
        { so: '0x100', v: '78', st: 'on' }, { so: '0x101', v: '56' }, { so: '0x102', v: '34' }, { so: '0x103', v: '12' }] },
      { fig: 'celle', titolo: 'Big-endian · lo stesso numero, gli stessi indirizzi', nota: 'Agli indirizzi da 0x100 a 0x103 si leggono 12, 34, 56 e 78. Il byte 78 ha ancora peso 1.', celle: [
        { so: '0x100', v: '12', st: 'amb' }, { so: '0x101', v: '34' }, { so: '0x102', v: '56' }, { so: '0x103', v: '78' }] },
      'Se si legge la prima figura in big-endian si ottiene `0x78563412`. Un ordine di lettura errato può anche passare inosservato. Per esempio, la sequenza `12 AB AB 12` è simmetrica e dà `0x12ABAB12` in entrambi gli ordini.'
    ]
  },
  esperimento: {
    faremo: [
      'Si sceglie un numero di quattro byte e lo si scrive a partire dall’indirizzo `0x100`. La previsione riguarda il contenuto della prima cella.',
      'La simulazione legge le celle per indirizzi crescenti e ricostruisce il numero con la convenzione usata per scriverlo. La seconda lettura mostra che cosa accade se si usa la convenzione opposta.'
    ],
    vedrai: [
      ['hex', 'Il numero', 'In alto, diviso nei suoi quattro byte, dal più significativo al meno significativo.'],
      ['memory', 'Le quattro celle', 'In basso, con l’indirizzo indicato sopra ciascuna. Gli indirizzi crescono verso destra.'],
      ['input', 'Il byte in trasferimento', 'Il riquadro mostra la coppia di cifre copiata. La voce «Indirizzo» indica la cella di destinazione.']
    ]
  },
  lab: {
    titolo: 'Quattro byte, quattro indirizzi',
    scena: { w: 860, h: 330 },
    atti: ['Preparazione', 'Il numero diviso in byte', 'La scrittura in memoria', 'La rilettura'],
    nota: 'I passi sono gli stessi per ogni numero: quattro byte da separare, quattro da scrivere e quattro da rileggere.',
    controlli: [
      { id: 'num', tipo: 'scelta', eti: 'Numero', opzioni: [['12345678', '0x12345678'], ['0000012C', '0x0000012C'], ['CAFE0A0D', '0xCAFE0A0D'], ['12ABAB12', '0x12ABAB12']], valore: '12345678' },
      { id: 'conv', tipo: 'scelta', eti: 'Convenzione', opzioni: [['little', 'Little-endian'], ['big', 'Big-endian']], valore: 'little' }
    ],
    previsione: {
      domanda: (p) => 'Il numero 0x' + p.num + ' verrà scritto in ' + (p.conv === 'little' ? 'little-endian' : 'big-endian') + ' a partire dall’indirizzo 0x100. Quale byte occuperà la cella 0x100?',
      opzioni: (p) => Array.from(new Set(p.num.match(/../g)))
    },
    confronto: (pred, esito, p) => 'Per la cella 0x100 era previsto ' + pred + '. La cella contiene ' + esito + '. ' + (p.conv === 'little' ? 'In little-endian si parte dalla coppia più a destra.' : 'In big-endian si parte dalla coppia più a sinistra.'),
    costruisci(p) {
      const B = p.num.match(/../g), little = p.conv === 'little', el = SL.el, passi = [];
      const ordine = little ? [3, 2, 1, 0] : [0, 1, 2, 3];          // quale byte del numero va nella cella k
      const nomi = ['più significativo', '', '', 'meno significativo'];
      const visti = [false, false, false, false], celle = [null, null, null, null], letti = [false, false, false, false];
      const X = (k) => 130 + k * 160, ind = (k) => '0x10' + k;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 130, 0, 'IL NUMERO 0x' + p.num, 'mono'), el.nota('t2', 130, 162, 'LA MEMORIA · indirizzi crescenti verso destra', 'mono')];
        B.forEach((b, j) => els.push(el.cella('n' + j, X(j), 46, 150, 70, visti[j] ? b : '· ·', o.byte === j ? 'att' : visti[j] ? '' : 'zero', { so: nomi[j] })));
        for (let k = 0; k < 4; k++) els.push(el.cella('m' + k, X(k), 242, 150, 70, celle[k] === null ? '· ·' : celle[k], o.cella === k ? 'att' : letti[k] ? 'on' : celle[k] === null ? '' : 'zero', { so: ind(k) }));
        if (o.pacco) els.push(el.pacco('pk', o.pacco[0], o.pacco[1], o.pacco[2]));
        return els;
      };
      const hud = (a, b) => [['Convenzione', little ? 'little-endian' : 'big-endian'], ['Indirizzo', a == null ? '·' : a, 'a'], ['Byte', b == null ? '·' : b, 'c']];
      passi.push({ atto: 0, titolo: 'Le quattro celle di destinazione', calc: '0x' + p.num, hud: hud(), els: quadro(),
        testo: 'Il numero 0x' + p.num + ' occupa le celle da 0x100 a 0x103. La scrittura segue la convenzione ' + (little ? 'little-endian' : 'big-endian') + '. I punti indicano i byte ancora da scrivere.' });
      B.forEach((b, j) => {
        visti[j] = true;
        passi.push({ atto: 1, titolo: 'Il byte ' + b, calc: p.num.slice(0, j * 2) + '[' + b + ']' + p.num.slice(j * 2 + 2), hud: hud(null, b), els: quadro({ byte: j }),
          testo: 'La ' + ['prima', 'seconda', 'terza', 'quarta'][j] + ' coppia di cifre da sinistra rappresenta il byte ' + b + '.' + (j === 0 ? ' È il byte più significativo, anche quando vale zero.' : j === 3 ? ' È il byte meno significativo, di peso 1.' : '') });
      });
      const unici = Array.from(new Set(B));
      for (let k = 0; k < 4; k++) {
        const j = ordine[k], b = B[j];
        passi.push({ atto: 2, titolo: 'Scelta del byte per ' + ind(k), calc: ind(k) + ' ← ?', hud: hud(ind(k), null), els: quadro({ cella: k }),
          testo: 'Si considera la cella ' + ind(k) + (k === 0 ? ', quella di indirizzo più basso.' : '.') + ' In ' + (little ? 'little-endian si procede dal byte meno significativo verso il più significativo.' : 'big-endian si procede dal byte più significativo verso il meno significativo.'),
          chiedi: { d: 'Quale byte va nella cella ' + ind(k) + '?', o: unici, g: unici.indexOf(b),
            no: 'Si contino le celle già scritte. In ' + (little ? 'little-endian si parte dall’ultima coppia di cifre e si risale.' : 'big-endian si parte dalla prima coppia di cifre e si prosegue.') } });
        passi.push({ atto: 2, titolo: 'Copia del byte ' + b, calc: ind(k) + ' ← ' + b, hud: hud(ind(k), b), els: quadro({ cella: k, byte: j, pacco: [X(j) + 50, 126, b] }),
          testo: 'Si copia la ' + ['prima', 'seconda', 'terza', 'quarta'][j] + ' coppia da sinistra nella cella ' + ind(k) + '. Le due cifre restano nell’ordine ' + b + '.' });
        celle[k] = b;
        passi.push({ atto: 2, titolo: 'Scritto in ' + ind(k), calc: '[' + ind(k) + '] = 0x' + b, hud: hud(ind(k), b), els: quadro({ cella: k, pacco: [X(k) + 50, 188, b] }),
          testo: 'La cella ' + ind(k) + ' ora contiene ' + b + '.' });
      }
      const inMem = celle.slice();
      for (let k = 0; k < 4; k++) {
        letti[k] = true;
        passi.push({ atto: 3, titolo: 'Rilettura di ' + ind(k), calc: inMem.slice(0, k + 1).join(' '), hud: hud(ind(k), inMem[k]), els: quadro({ cella: k }),
          testo: 'La cella ' + ind(k) + ' contiene ' + inMem[k] + '. Con la convenzione scelta questo byte ha peso ' + ['16 777 216', '65 536', '256', '1'][ordine[k]] + '.' });
      }
      const ricomponi = (daDestra) => (daDestra ? inMem.slice().reverse() : inMem).join('');
      const letto = ricomponi(little);
      passi.push({ atto: 3, titolo: 'Il numero ricomposto', calc: inMem.join(' ') + ' → 0x' + letto, esito: ['STESSA CONVENZIONE', 'si'], hud: hud(), els: quadro(),
        testo: 'Per scrivere il numero si dispongono i byte ' + (little ? 'dall’ultimo letto al primo' : 'nell’ordine di lettura') + '. Si ottiene 0x' + letto + '.' });
      const altro = ricomponi(!little);
      passi.push({ atto: 3, titolo: 'Con la convenzione opposta', calc: inMem.join(' ') + ' → 0x' + altro, esito: altro === letto ? ['SEQUENZA SIMMETRICA', ''] : ['NUMERO DIVERSO', 'no'], hud: hud(), els: quadro(),
        testo: 'Leggendo le stesse celle in ' + (little ? 'big-endian' : 'little-endian') + ' si ottiene 0x' + altro + '. ' + (altro === letto ? 'La sequenza è simmetrica. Il primo byte coincide con il quarto e il secondo con il terzo.' : 'Le celle conservano gli stessi byte. Cambiano i pesi assegnati nella lettura.') });
      return { passi, esito: inMem[0] };
    }
  },
  bilancio: {
    regola: [
      'In little-endian il byte meno significativo occupa l’indirizzo più basso. In big-endian lo stesso indirizzo contiene il byte più significativo.',
      'Per ricostruire il numero occorre conoscere sia la convenzione sia il numero di byte da raggruppare. Quattro byte possono rappresentare un solo numero oppure due numeri da due byte ciascuno.'
    ],
    errori: [
      ['Invertire anche le cifre.', 'L’ordine riguarda i byte interi. All’interno di ciascun byte le due cifre esadecimali restano invariate: 78 resta 78.'],
      ['Invertire una sequenza di numeri distinti.', 'I byte 2A 00 01 80, letti in little-endian come due numeri di due byte, danno 0x002A e 0x8001, in questo ordine.'],
      ['Trascurare la convenzione.', 'Quattro byte letti senza conoscere la convenzione di scrittura possono indicare due numeri diversi.']
    ],
    saFare: ['Dividere un numero esadecimale nei suoi byte.', 'Disporre i byte in memoria in little-endian e in big-endian.', 'Ricomporre un numero leggendo le celle in ordine di indirizzo.'],
    esercizi: [
      { d: 'Il numero 0x0A0B0C0D viene scritto in little-endian a partire dall’indirizzo 0x200. Si scriva il byte all’indirizzo 0x201 con due cifre esadecimali, compreso lo zero iniziale se necessario.', segnaposto: 'Due cifre', eti: 'Il byte, in esadecimale', giuste: ['0c', '0x0c', '0ch'],
        ok: 'In little-endian le celle da 0x200 a 0x203 contengono 0D, 0C, 0B e 0A. In 0x201 si trova 0C.',
        diagnosi: [
          { se: ['c', '0xc', 'ch'], msg: 'Il valore è corretto. Per mostrare tutti gli otto bit si aggiunga lo zero iniziale e si scriva 0C.' },
          { se: ['0b', '0x0b', 'b'], msg: '0B sarebbe in questa cella in big-endian. In little-endian si parte dal byte meno significativo.' },
          { se: ['0d', '0x0d', 'd'], msg: '0D è il byte meno significativo e occupa l’indirizzo 0x200. La domanda riguarda la cella successiva.' },
          { se: ['0a', '0x0a', 'a'], msg: '0A è il byte più significativo: in little-endian occupa l’ultima cella, 0x203.' },
          { se: ['c0', '0xc0'], msg: 'Le cifre di ogni coppia restano nello stesso ordine. Il byte 0C conserva lo zero a sinistra.' }
        ],
        altro: 'Il byte è diverso. Si divida il numero in 0A, 0B, 0C e 0D, poi si riempiano le celle da 0x200 partendo dall’ultimo.',
        indizi: ['I quattro byte del numero sono 0A, 0B, 0C e 0D.', 'In little-endian la cella 0x200 riceve il byte meno significativo, 0D.', 'La cella 0x201 riceve la coppia che precede 0D nella scrittura esadecimale.'],
        svolgimento: ['Il numero si divide in 0A, 0B, 0C, 0D.', 'In little-endian: 0x200 contiene 0D, 0x201 contiene 0C, 0x202 contiene 0B, 0x203 contiene 0A.', 'All’indirizzo 0x201 si trova 0C.'] },
      { d: 'A partire dall’indirizzo più basso, quattro celle contengono i byte 2C 01 00 00. La convenzione è little-endian. Quanto vale il numero in base dieci?', segnaposto: 'Un numero', giuste: ['300'],
        ok: 'In little-endian il numero è 0x0000012C. In base dieci vale 1 × 256 + 44 = 300.',
        diagnosi: [
          { se: ['738263040'], msg: 'Se si leggono le celle in big-endian si ottiene 0x2C010000, cioè 738263040. In little-endian il primo byte incontrato è il meno significativo.' },
          { se: ['12c', '0x12c', '0000012c', '0x0000012c'], msg: 'La ricomposizione in esadecimale è corretta. Per la base dieci si sommi il valore di 2C al contributo di 01, pari a 256.' },
          { se: ['45'], msg: 'Il valore 45 si ottiene da 44 + 1. Il secondo byte va moltiplicato per 256 prima della somma.' },
          { se: ['44'], msg: 'Quarantaquattro è il valore del solo byte 2C. Il byte 01, nella cella successiva, ha peso 256.' }
        ],
        altro: 'Il valore è diverso. Si ricostruisca la scrittura esadecimale partendo dall’ultimo byte letto, poi la si converta in base dieci.',
        indizi: ['In little-endian l’ultimo byte letto è il più significativo: il numero è 0x0000012C.', 'Il byte 2C vale 2 × 16 + 12 = 44.', 'Il byte 01 occupa la posizione di peso 256.'],
        svolgimento: ['Si inverte l’ordine dei byte: 00 00 01 2C, cioè 0x0000012C.', '2C vale 44 e ha peso 1. Il byte 01 vale 1 e ha peso 256.', 'Il numero è 256 + 44 = 300.'] }
    ],
    sfida: ['lez02_04_hex_to_dec', 'Dall’esadecimale al decimale']
  }
});
