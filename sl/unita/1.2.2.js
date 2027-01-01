'use strict';
SL.registra('1.2.2', {
  titolo: 'Notazione posizionale ed esadecimale',
  obiettivo: 'Obiettivo: convertire un numero da 0 a 255 tra base dieci, otto cifre binarie e due cifre esadecimali.',
  concetti: [['bit', 'Bit'], ['byte', 'Byte'], ['puntatore', 'Posizione'], ['hex', 'Cifra esadecimale']],
  filigrana: ['hex', 'bit', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'bit', da: 'Dall’unità 1.2.1', t: 'Il bit', d: 'Un bit è un’informazione che può assumere due soli valori, indicati con 0 e 1.' },
      { sim: 'byte', da: 'Dall’unità 1.2.1', t: 'Il byte', d: 'Otto bit affiancati formano un byte. Ogni bit aggiunto raddoppia il numero delle combinazioni, che con otto bit sono 256.' },
      { sim: 'puntatore', da: 'Dall’unità 0.3', t: 'Posizione e peso', d: 'La posizione di una cifra si numera da destra a partire da zero. In base dieci i pesi sono 1, 10, 100 e così via. Si moltiplica ogni cifra per il peso della sua posizione.' }
    ],
    domanda: { d: 'Prima di proseguire: quante combinazioni si formano con tre bit?', o: [
      { t: '6', fb: 'Con due bit ci sono già quattro combinazioni. Il terzo bit raddoppia il numero di possibilità.' },
      { t: '8', ok: true, fb: 'Ogni bit raddoppia le combinazioni: 2 × 2 × 2 = 8.' },
      { t: '9', fb: 'Le posizioni sono tre e ciascuna ammette due valori. Il prodotto è 2 × 2 × 2 = 8.' }
    ] }
  },
  idea: {
    titolo: 'Lo stesso numero in tre basi',
    termini: ['base', 'binario', 'esadecimale'],
    testo: [
      'Nel contatore decimale dell’unità 0.3 la ruota delle unità avanza di dieci scatti prima di tornare a 0 e far avanzare la ruota delle decine. Se su ogni ruota compaiono solo 0 e 1, bastano due scatti per produrre un riporto.',
      'Il numero di cifre disponibili in ogni posizione si chiama [[base]]. Per calcolare il valore di una scrittura posizionale si moltiplica ogni cifra per il peso della sua posizione e si sommano i prodotti. Il peso della cifra più a destra è 1. A ogni passo verso sinistra il peso si moltiplica per la base.',
      'In notazione [[binario|binaria]] la base è due. I pesi raddoppiano da destra verso sinistra, a partire da 1. Poiché le cifre possibili sono 0 e 1, basta sommare i pesi delle posizioni che contengono 1.',
      'In `00010110` contribuiscono i pesi 16, 4 e 2. La somma è 22. Anche `10110` vale 22, ma per mostrare un byte completo occorrono gli otto bit, compresi i tre zeri iniziali. Togliendo invece lo zero finale si otterrebbe `1011`, che vale 11.',
      { fig: 'celle', titolo: 'Base due · un byte che vale 22', nota: 'Sopra ogni casella è indicato il relativo peso. Le cifre 1 sono nelle posizioni di peso 16, 4 e 2.', celle: [
        { so: '128', v: '0' }, { so: '64', v: '0' }, { so: '32', v: '0' }, { so: '16', v: '1', st: 'on' }, { so: '8', v: '0' }, { so: '4', v: '1', st: 'on' }, { so: '2', v: '1', st: 'on' }, { so: '1', v: '0' }] },
      'Quattro bit danno sedici combinazioni. Ognuna corrisponde a una cifra in base sedici. La notazione [[esadecimale]] usa le cifre da 0 a 9 e le lettere A, B, C, D, E, F per i valori da 10 a 15. Si raggruppano i bit a quattro a quattro partendo da destra. Se il gruppo più a sinistra è incompleto, lo si completa con zeri a sinistra.',
      { fig: 'celle', titolo: 'Base sedici · lo stesso byte in due simboli', nota: 'Il gruppo 0001 fornisce la prima cifra, 1. Il gruppo 0110 fornisce la seconda, 6.', celle: [
        { so: '0001', v: '1', st: 'amb', gi: 'vale 1' }, { so: '0110', v: '6', st: 'amb', gi: 'vale 6' }] },
      'Il prefisso `0x` indica la base sedici. Il byte `0001 0110` si scrive quindi `0x16` e vale 1 × 16 + 6 = 22 in base dieci. Lo stesso procedimento vale per le lettere. Per esempio `0010 1111` si scrive `0x2F` e vale 2 × 16 + 15 = 47.',
      'Con otto bit il massimo valore ottenibile sommando i pesi è 255. La somma 255 + 1 vale 256 e richiede nove bit, `1 0000 0000`. Se si conservano soltanto gli otto bit di destra, nel byte resta `0000 0000`.'
    ]
  },
  esperimento: {
    faremo: [
      'Si parte da un numero in base dieci fra 0 e 255. Il residuo è la parte ancora da rappresentare. All’inizio coincide con il numero scelto.',
      'Si confrontano con il residuo, nell’ordine, i pesi 128, 64, 32, 16, 8, 4, 2 e 1. Se il peso non supera il residuo si scrive 1 e lo si sottrae. Altrimenti si scrive 0 e il residuo resta invariato. Si contano poi le cifre 1 e si riscrive il byte in esadecimale.'
    ],
    vedrai: [
      ['byte', 'Le otto caselle', 'Una per ogni peso, dal maggiore a sinistra al minore a destra. All’inizio sono vuote.'],
      ['puntatore', 'Il peso in esame', 'Compare sopra la casella e nel riquadro «Peso in esame».'],
      ['bilancio', 'Il residuo', 'La parte del numero ancora da rappresentare. Coincide inizialmente con il numero intero e deve ridursi a zero.']
    ]
  },
  lab: {
    titolo: 'Dal valore decimale agli otto bit',
    scena: { w: 860, h: 262 },
    atti: ['Preparazione', 'I pesi da 128 a 16', 'I pesi da 8 a 1', 'Controllo e scrittura esadecimale'],
    nota: 'Ogni cifra 1 richiede un passo in più per sottrarre il peso corrispondente. Se il residuo è già zero, si completano le caselle rimaste con zeri.',
    controlli: [{ id: 'n', tipo: 'num', eti: 'Numero in base dieci', min: 0, max: 255, salti: [1, 10], pronti: [0, 22, 77, 181, 200, 255], valore: 181 }],
    previsione: {
      domanda: (p) => 'Si rappresenta ' + p.n + ' in base due con otto bit. Quante caselle conterranno la cifra 1?',
      opzioni: () => [0, 1, 2, 3, 4, 5, 6, 7, 8]
    },
    confronto: (pred, esito, p) => 'Caselle con la cifra 1 previste: ' + pred + '. Nel byte ' + p.n.toString(2).padStart(8, '0') + (esito === 0 ? ' tutte le cifre sono zero.' : esito === 1 ? ' compare un solo 1.' : ' la cifra 1 compare ' + esito + ' volte.'),
    costruisci(p) {
      const n = p.n, W = [128, 64, 32, 16, 8, 4, 2, 1], HEX = '0123456789ABCDEF', el = SL.el;
      const bits = [null, null, null, null, null, null, null, null], passi = [];
      let r = n;
      const quadro = (att, gruppi, hi, lo) => {
        const els = [el.nota('etr', 30, 0, 'RESIDUO · ' + r + ' · VALORE INIZIALE · ' + n, 'mono'), el.barra('res', 30, 22, 800, 12, n === 0 ? 0 : r / n)];
        W.forEach((w, k) => els.push(el.cella('c' + k, 30 + k * 100, 84, 88, 92, bits[k] === null ? '·' : String(bits[k]), k === att ? 'att' : bits[k] === 1 ? 'on' : bits[k] === 0 ? 'zero' : '', { so: String(w) })));
        if (att >= 0) els.push(el.cursore('cur', 30 + att * 100, 46, 88));
        if (gruppi) {
          els.push(el.zona('g1', 30, 190, 388, 60, 'gruppo di sinistra', hi ? 'att' : ''), el.zona('g2', 430, 190, 388, 60, 'gruppo di destra', lo ? 'att' : ''));
          if (hi) els.push(el.nota('h1', 30, 212, hi, 'forte centro', 'att', { w: 388 }));
          if (lo) els.push(el.nota('h2', 430, 212, lo, 'forte centro', 'att', { w: 388 }));
        }
        return els;
      };
      const hud = (w) => [['Numero', n], ['Residuo', r, 'c'], ['Peso in esame', w == null ? '·' : w, 'a']];
      passi.push({ atto: 0, titolo: 'Il residuo iniziale', calc: 'residuo = ' + n, hud: hud(null), els: quadro(-1),
        testo: 'Il residuo iniziale è ' + n + '. ' + (n === 0 ? 'Nessun peso è necessario. Per rappresentare il byte occorrono comunque otto cifre.' : 'Si comincia dalla posizione di peso 128.') });
      W.forEach((w, k) => {
        const atto = k < 4 ? 1 : 2, ciSta = w <= r;
        passi.push({ atto, titolo: 'Confronto con il peso ' + w, calc: w + ' ≤ ' + r + ' ?', hud: hud(w), els: quadro(k),
          testo: 'Il residuo è ' + r + '. La cifra da scrivere dipende dal confronto con il peso ' + w + '.',
          chiedi: { d: 'Quale cifra va nella posizione di peso ' + w + '?', o: ['1, si sottrae il peso', '0, il residuo resta invariato'], g: ciSta ? 0 : 1,
            no: ciSta ? 'Poiché ' + w + ' ≤ ' + r + ', si scrive 1 e si sottrae ' + w + '.' : 'Poiché ' + w + ' > ' + r + ', si scrive 0 e si conserva il residuo.' } });
        if (ciSta) {
          bits[k] = 1;
          passi.push({ atto, titolo: 'Si scrive 1 nella posizione di peso ' + w, calc: w + ' ≤ ' + r, esito: ['SI SOTTRAE', 'si'], hud: hud(w), els: quadro(k),
            testo: 'Il peso ' + w + ' contribuisce al numero. Nel passo successivo lo si sottrae dal residuo.' });
          const prima = r; r -= w;
          passi.push({ atto, titolo: 'Aggiornamento del residuo', calc: prima + ' − ' + w + ' = ' + r, hud: hud(w), els: quadro(k),
            testo: 'Sottraendo ' + w + ' da ' + prima + ' si ottiene ' + r + '.' + (r === 0 && k < 7 ? ' Le posizioni successive conterranno tutte 0.' : '') });
        } else {
          bits[k] = 0;
          passi.push({ atto, titolo: 'Il peso ' + w + ' resta escluso', calc: w + ' > ' + r, esito: ['SUPERA IL RESIDUO', ''], hud: hud(w), els: quadro(k),
            testo: 'Il peso ' + w + ' supera il residuo ' + r + '. Si scrive 0 senza eseguire sottrazioni.' });
        }
      });
      const usati = W.filter((w, k) => bits[k] === 1), bin = bits.join(''), hi4 = bin.slice(0, 4), lo4 = bin.slice(4);
      const hiV = n >> 4, loV = n & 15, H = HEX[hiV], L = HEX[loV];
      passi.push({ atto: 3, titolo: 'Controllo', calc: n === 0 ? '00000000 → 0' : usati.length === 1 ? 'un solo peso: ' + n : usati.join(' + ') + ' = ' + n, hud: hud(null), els: quadro(-1),
        testo: n === 0 ? 'Tutte le caselle contengono 0 e il residuo è rimasto a zero.' : 'Il residuo è zero. La somma dei pesi scelti restituisce il numero iniziale, ' + n + '.' });
      passi.push({ atto: 3, titolo: 'Due gruppi di quattro bit', calc: hi4 + '  ' + lo4, hud: hud(null), els: quadro(-1, true),
        testo: 'Ogni gruppo di quattro bit corrisponde a una cifra esadecimale. Si mantengono anche gli zeri iniziali di ciascun gruppo.' });
      passi.push({ atto: 3, titolo: 'Il gruppo di sinistra', calc: hi4 + ' → ' + hiV + ' → ' + H, hud: hud(null), els: quadro(-1, true, H),
        testo: 'Il gruppo di sinistra, ' + hi4 + ', letto isolatamente, vale ' + hiV + '. In esadecimale questo valore si scrive ' + H + '.' });
      passi.push({ atto: 3, titolo: 'Il gruppo di destra', calc: lo4 + ' → ' + loV + ' → ' + L, hud: hud(null), els: quadro(-1, true, H, L),
        testo: 'Il gruppo di destra, ' + lo4 + ', letto isolatamente, vale ' + loV + '. In esadecimale questo valore si scrive ' + L + '.' });
      passi.push({ atto: 3, titolo: 'Risultato', calc: n + ' (base 10) = ' + bin + ' (base 2) = 0x' + H + L, hud: hud(null), els: quadro(-1, true, H, L),
        testo: 'La scrittura esadecimale 0x' + H + L + ' rappresenta gli otto bit ' + hi4 + ' ' + lo4 + '. In base dieci si ritrova ' + hiV + ' × 16 + ' + loV + ' = ' + n + '.' });
      return { passi, esito: usati.length };
    }
  },
  bilancio: {
    regola: [
      'Per convertire un numero da 0 a 255 in un byte, si parte dal peso 128 e si dimezza il peso a ogni passo. Se il peso non supera il residuo, si scrive 1 e si sottrae il peso. Negli altri casi si scrive 0.',
      'In base dieci il valore del byte è la somma dei pesi delle posizioni con cifra 1. In esadecimale ciascuna metà del byte si scrive con una cifra.'
    ],
    errori: [
      ['Assegnare peso 1 alla cifra di sinistra.', 'La posizione zero, di peso 1, è l’ultima a destra.'],
      ['Confondere il numero di cifre 1 con il valore del byte.', 'Ogni cifra 1 vale quanto il peso della propria posizione.'],
      ['Omettere gli zeri iniziali in un byte.', 'Il numero 5 si scrive 101 in binario. Per mostrare l’intero byte si scrive 00000101, cioè 0x05.']
    ],
    saFare: ['Leggere un byte e calcolarne il valore in base dieci.', 'Scrivere con otto bit un numero compreso fra 0 e 255.', 'Passare da otto bit a due cifre esadecimali e viceversa.'],
    esercizi: [
      { d: 'Si calcoli il valore, in base dieci, del byte rappresentato.', segnaposto: 'Valore in base dieci',
        figura: { fig: 'celle', celle: [{ v: '0' }, { v: '0' }, { v: '0' }, { v: '1' }, { v: '0' }, { v: '1' }, { v: '1' }, { v: '0' }] },
        giuste: ['22'], ok: 'Le cifre 1 occupano le posizioni di peso 16, 4 e 2, e la somma 16 + 4 + 2 dà 22.',
        diagnosi: [
          { se: ['104'], msg: 'Si ottiene 104 assegnando il peso 1 alla cifra di sinistra. Il peso 1 spetta alla cifra più a destra.' },
          { se: ['3'], msg: 'Le cifre 1 sono tre. Si sommino i pesi delle tre posizioni.' },
          { se: ['44'], msg: 'Il peso della posizione più a destra è 1. Partendo da 2 si raddoppierebbe il risultato.' },
          { se: ['16', '0x16'], msg: 'La scrittura esadecimale è 0x16. Per il valore in base dieci occorre calcolare 1 × 16 + 6.' },
          { se: ['10110', '00010110'], msg: 'Questa è la scrittura in base due. Per la base dieci si sommino i pesi delle posizioni con cifra 1.' }
        ],
        altro: 'Il valore è diverso. Si scriva sotto ogni cifra il relativo peso, a partire da 1 a destra e raddoppiando verso sinistra, e si sommino poi i pesi delle cifre 1.',
        indizi: ['I pesi delle otto posizioni, da sinistra a destra, sono 128, 64, 32, 16, 8, 4, 2 e 1.', 'Le cifre 1 si trovano nella quarta, nella sesta e nella settima casella da sinistra.', 'I pesi da sommare sono 16, 4 e 2.'],
        svolgimento: ['Si scrivono i pesi sotto le cifre: 128, 64, 32, 16, 8, 4, 2, 1.', 'Le cifre 1 cadono sui pesi 16, 4 e 2.', 'La somma è 16 + 4 + 2 = 22.'] },
      { d: 'Si scriva il byte `1011 0101` con due cifre esadecimali.', segnaposto: 'Due simboli', eti: 'Risposta, con o senza 0x',
        giuste: ['b5', '0xb5', 'b5h'], ok: 'Il gruppo 1011 vale 11, che si scrive B. Il gruppo 0101 vale 5. Il byte è 0xB5.',
        diagnosi: [
          { se: ['181'], msg: 'Il valore decimale è corretto. Per ottenere la scrittura esadecimale si sostituisca ciascun gruppo di quattro bit con una cifra.' },
          { se: ['115', '0x115'], msg: 'Il primo gruppo vale undici. In esadecimale si usa una sola cifra per questo valore, la lettera B.' },
          { se: ['5b', '0x5b'], msg: 'Il gruppo 1011 resta a sinistra nella scrittura esadecimale.' },
          { se: ['a5', '0xa5', 'c5', '0xc5'], msg: 'Il secondo simbolo è corretto. Va ricalcolato il primo gruppo, 1011, i cui pesi sono 8, 4, 2 e 1.' }
        ],
        altro: 'La risposta è diversa. Si divida il byte in 1011 e 0101, si calcoli il valore di ciascun gruppo e lo si sostituisca con il relativo simbolo.',
        indizi: ['Si divida il byte in due gruppi da quattro bit: 1011 e 0101.', 'Il gruppo 1011 vale 8 + 2 + 1. Il gruppo 0101 vale 4 + 1.', 'Undici si scrive B, cinque si scrive 5.'],
        svolgimento: ['Si divide il byte in 1011 e 0101.', '1011 vale 8 + 2 + 1 = 11, che in esadecimale è B. 0101 vale 4 + 1 = 5.', 'Il byte si scrive 0xB5.'] }
    ],
    sfida: ['lez02_02_dec_to_bin', 'Dal decimale al binario']
  }
});
