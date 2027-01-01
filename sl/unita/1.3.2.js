'use strict';
SL.registra('1.3.2', {
  titolo: 'Unicode, punti di codice e UTF-8',
  obiettivo: 'Obiettivo: determinare la lunghezza di una sequenza UTF-8 valida e ricostruire il punto di codice dai suoi byte.',
  concetti: [['char', 'Carattere'], ['tabella', 'Punto di codice'], ['byte', 'Byte']],
  filigrana: ['char', 'tabella', 'bit'],
  richiami: {
    carte: [
      { sim: 'char', da: 'Dall’unità 1.2.4', t: 'La tabella ASCII', d: 'I codici da 0 a 127 comprendono lettere, cifre, segni e caratteri di controllo. Nel testo ASCII ogni codice occupa un byte.' },
      { sim: 'bit', da: 'Dall’unità 1.2.2', t: 'Leggere un numero binario', d: 'Il valore è la somma dei pesi delle posizioni che contengono 1. Due cifre esadecimali rappresentano otto bit.' },
      { sim: 'terminale', da: 'Dall’unità 1.1.1', t: 'La riga «Aè»', d: 'Il programma stampa i byte 65, 195, 168 e 10. L’ultimo manda a capo. I primi tre rappresentano due lettere.' }
    ],
    domanda: { d: 'Quanti codici distinti contiene la tabella ASCII?', o: [
      { t: '128', ok: true, fb: 'I codici ASCII vanno da 0 a 127, e sono quindi 128.' },
      { t: '256', fb: 'Un byte offre 256 combinazioni, e la tabella ASCII ne impiega soltanto la prima metà.' },
      { t: '26', fb: 'Le lettere dell’alfabeto inglese sono 26, e la tabella contiene anche maiuscole, cifre, segni e comandi.' }
    ] }
  },
  idea: {
    titolo: 'Dai byte di «Aè» ai punti di codice',
    termini: ['unicode', 'punto di codice', 'utf-8'],
    testo: [
      'Il programma dell’unità 1.1.1 scrive «Aè» con tre byte, `41 C3 A8` in esadecimale. La tabella ASCII permette di riconoscere «A» nel primo byte. Gli altri due superano entrambi 127, il massimo codice ASCII. Per riconoscere «è» occorre conoscere la codifica del testo.',
      'Lo standard [[unicode|Unicode]] assegna numeri ai caratteri di molte scritture e a simboli come «€». Ogni posizione nello spazio dei codici si chiama [[punto di codice]] e si indica con U+ seguito da almeno quattro cifre esadecimali. Ad «A» corrisponde U+0041, a «è» U+00E8 e a «€» U+20AC. Unicode conserva nei primi 128 posti le assegnazioni di ASCII.',
      'La codifica [[utf-8|UTF-8]] stabilisce come scrivere questi numeri in memoria. Impiega un solo byte per i codici ASCII e da due a quattro per gli altri valori ammessi. Un testo composto soltanto di caratteri ASCII conserva quindi gli stessi byte in UTF-8.',
      'In una sequenza valida, i bit iniziali del primo byte formano un’etichetta che indica la lunghezza. Se il primo bit è 0, basta quel byte. Le etichette 110, 1110 e 11110 indicano rispettivamente due, tre e quattro byte in tutto. Ogni byte successivo comincia con 10 e fornisce sei bit del numero.',
      { fig: 'scena', w: 700, h: 214, titolo: 'Le quattro lunghezze delle sequenze UTF-8', nota: 'Ogni x indica un bit del punto di codice. Si usa la prima riga che comprende il valore. L’intervallo da U+D800 a U+DFFF è riservato ed escluso da UTF-8.', els: [
        SL.el.box('a1', 10, 6, 210, 44, null, 'fino a U+007F', '', { cls: 'stretta' }), SL.el.box('b1', 250, 6, 440, 44, null, '0xxxxxxx', 'on', { cls: 'stretta' }),
        SL.el.box('a2', 10, 58, 210, 44, null, 'fino a U+07FF', '', { cls: 'stretta' }), SL.el.box('b2', 250, 58, 440, 44, null, '110xxxxx 10xxxxxx', 'on', { cls: 'stretta' }),
        SL.el.box('a3', 10, 110, 210, 44, null, 'fino a U+FFFF', '', { cls: 'stretta' }), SL.el.box('b3', 250, 110, 440, 44, null, '1110xxxx 10xxxxxx 10xxxxxx', 'on', { cls: 'stretta' }),
        SL.el.box('a4', 10, 162, 210, 44, null, 'fino a U+10FFFF', '', { cls: 'stretta' }), SL.el.box('b4', 250, 162, 440, 44, null, '11110xxx 10xxxxxx 10xxxxxx 10xxxxxx', 'on', { cls: 'stretta' })] },
      'Il primo byte di «Aè», `41`, in binario si scrive 01000001. Tolto lo 0 iniziale, rimane 1000001, cioè 65. Il lettore riconosce U+0041 e passa al byte seguente.',
      'I byte `C3 A8` si scrivono 11000011 e 10101000. Il prefisso 110 indica due byte e il secondo comincia con 10. Tolte le due etichette restano 00011 e 101000. Accostando i bit si ottiene 00011101000, cioè 232 in decimale ed E8 in esadecimale. I due byte insieme rappresentano U+00E8, la lettera «è».',
      'Anche il numero di lettere visibili può differire dal numero di punti di codice. La stessa «è» si può scrivere con una «e» (U+0065) seguita da un accento grave (U+0300). Questa seconda grafia occupa tre byte, `65 CC 80`, invece dei due di U+00E8. La lettera visibile è una sola in entrambi i casi.'
    ]
  },
  esperimento: {
    faremo: [
      'I quattro esempi coprono le lunghezze da uno a quattro byte. Il primo passo mostra i byte in memoria in esadecimale.',
      'Per ogni byte si separano i bit dell’etichetta dai bit del punto di codice. Questi ultimi si leggono in successione, compresi gli eventuali zeri iniziali.'
    ],
    vedrai: [
      ['byte', 'I byte in memoria', 'Accanto alla scrittura esadecimale di ogni byte compare la sua rappresentazione su otto bit.'],
      ['bit', 'La fila dei bit utili', 'Raccoglie i bit che restano dopo aver tolto le etichette.'],
      ['char', 'Il risultato', 'La scena riporta il punto di codice e il carattere corrispondente.']
    ]
  },
  lab: {
    titolo: 'Ricostruzione di un carattere dai suoi byte',
    scena: { w: 860, h: 356 },
    atti: ['I byte in memoria', 'L’etichetta del primo byte', 'I bit utili', 'Il punto di codice'],
    nota: 'Il numero di passi dipende dal carattere: ogni byte successivo al primo ne aggiunge due.',
    controlli: [{ id: 'ch', tipo: 'scelta', eti: 'Carattere', opzioni: [['A', 'A'], ['è', 'è'], ['€', '€'], ['f', 'volto']], valore: 'è' }],
    previsione: {
      domanda: (p) => { const c = { A: [0x41], 'è': [0xC3, 0xA8], '€': [0xE2, 0x82, 0xAC], f: [0xF0, 0x9F, 0x98, 0x80] }[p.ch]; return 'In memoria il carattere occupa ' + (c.length === 1 ? 'il byte ' : 'i byte ') + c.map((b) => '0x' + b.toString(16).toUpperCase()).join(' ') + '. Quanti bit restano, compresi gli zeri iniziali, dopo aver tolto le etichette?'; },
      opzioni: (p) => { const n = { A: 1, 'è': 2, '€': 3, f: 4 }[p.ch]; return Array.from(new Set([7, 11, 16, 21, 8 * n])).sort((a, b) => a - b); }
    },
    confronto: (pred, esito, p) => { const n = { A: 1, 'è': 2, '€': 3, f: 4 }[p.ch]; return 'La previsione indicava ' + pred + ' bit utili. Sono ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : pred === 8 * n ? 'Il valore indicato è il numero totale dei bit. Una parte è occupata dalle etichette, estranee al punto di codice.' : 'Il primo byte di un carattere di ' + n + ' byte trasporta ' + [7, 5, 4, 3][n - 1] + ' bit utili' + (n > 1 ? ', e ogni byte successivo al primo ne trasporta 6.' : '.')); },
    costruisci(p) {
      const el = SL.el, passi = [];
      const DATI = { A: [0x41, 'A'], 'è': [0xE8, 'è'], '€': [0x20AC, '€'], f: [0x1F600, '😀'] }[p.ch];
      const cp = DATI[0], car = DATI[1];
      const n = cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
      const utili = [7, 11, 16, 21][n - 1];
      const fila = cp.toString(2).padStart(utili, '0');
      // I byte si ricavano dal punto di codice, così la scena non può contraddire la regola.
      const primi = [7, 5, 4, 3][n - 1], bytes = [];
      bytes.push(parseInt(['0', '110', '1110', '11110'][n - 1] + fila.slice(0, primi), 2));
      for (let k = 1; k < n; k++) bytes.push(parseInt('10' + fila.slice(primi + 6 * (k - 1), primi + 6 * k), 2));
      const H = (b) => '0x' + b.toString(16).toUpperCase().padStart(2, '0');
      const B = (b) => b.toString(2).padStart(8, '0');
      const pref = (k) => (k === 0 ? [1, 3, 4, 5][n - 1] : 2);
      const mostrati = bytes.map(() => false), separati = bytes.map(() => false);
      let raccolti = 0, letto = false;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 40, 0, 'I BYTE IN MEMORIA', 'mono'), el.nota('t2', 40, 176, 'I BIT UTILI, IN FILA', 'mono')];
        bytes.forEach((b, k) => {
          els.push(el.cella('h' + k, 40 + k * 200, 44, 168, 46, H(b), o.byte === k ? 'att' : separati[k] ? 'on' : '', { piccola: true, so: 'byte ' + k }));
          if (mostrati[k]) B(b).split('').forEach((c, j) => els.push(el.cella('b' + k + '-' + j, 40 + k * 200 + j * 21, 106, 19, 30, c, j < pref(k) ? (separati[k] || (o.etichetta === k) ? (o.etichetta === k ? 'att' : 'off') : '') : separati[k] ? 'on' : '', { cls: 'minuta' })));
        });
        for (let j = 0; j < raccolti; j++) els.push(el.cella('u' + j, 40 + j * 25, 206, 23, 34, fila[j], o.nuovi && j >= o.nuovi ? 'att' : 'on', { cls: 'minuta' }));
        if (!raccolti) els.push(el.nota('vu', 40, 214, 'ancora vuota', 'mono'));
        if (o.numero) els.push(el.box('pc', 40, 272, 400, 72, 'punto di codice', 'U+' + cp.toString(16).toUpperCase().padStart(4, '0') + ' = ' + cp, 'att', { sim: 'tabella', riga: true }));
        if (o.car) els.push(el.box('ca', 480, 272, 220, 72, 'carattere', car, 'on', { sim: 'char', riga: true }));
        return els;
      };
      const hud = (k) => [['Byte del carattere', letto ? n : '·', 'a'], ['Bit utili raccolti', raccolti, 'c'], ['Byte in esame', k == null ? '·' : k]];
      const P = (o, atto, titolo, testo, extra, k) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(k), els: quadro(o) }, extra));

      P({}, 0, 'I byte nella forma originale', 'La sequenza UTF-8 in memoria è ' + bytes.map(H).join(' ') + '. Per stabilirne la lunghezza si esaminano i primi bit di ' + H(bytes[0]) + '.');
      mostrati[0] = true;
      P({ byte: 0 }, 1, 'Il primo byte in binario', 'Si scrive ' + H(bytes[0]) + ' con otto cifre binarie: ' + B(bytes[0]) + '. I primi bit sono l’etichetta, che va letta da sinistra fino al primo 0 compreso.',
        { calc: H(bytes[0]) + ' = ' + B(bytes[0]), chiedi: { d: 'Il primo byte comincia con ' + B(bytes[0]).slice(0, pref(0)) + '. Quanti byte occupa il carattere?', o: ['1', '2', '3', '4'], g: n - 1, no: 'In una sequenza valida, 0 indica un solo byte. Negli altri casi si contano gli 1 iniziali del primo byte, due per 110, tre per 1110 e quattro per 11110.' } }, 0);
      letto = true;
      P({ byte: 0, etichetta: 0 }, 1, 'L’etichetta annuncia ' + (n === 1 ? 'un byte solo' : n + ' byte'), n === 1
        ? 'Lo 0 iniziale indica che la sequenza è completa. Gli altri sette bit rappresentano il codice ASCII.'
        : 'L’etichetta è ' + B(bytes[0]).slice(0, pref(0)) + ': ' + n + ' bit a 1 seguiti da uno 0. Il carattere occupa ' + n + ' byte, questo e ' + (n === 2 ? 'il successivo' : 'i ' + (n - 1) + ' successivi') + '.', { calc: 'byte del carattere = ' + n }, 0);
      bytes.forEach((b, k) => {
        if (k > 0) {
          mostrati[k] = true;
          P({ byte: k, etichetta: k }, 2, 'Il byte ' + k + ' in binario', H(b) + ' in binario è ' + B(b) + '. Comincia con 10, l’etichetta di ogni byte successivo al primo, a conferma che il carattere prosegue in questo byte.', { calc: H(b) + ' = ' + B(b) }, k);
        }
        separati[k] = true;
        const quanti = 8 - pref(k), da = raccolti; raccolti += quanti;
        P({ byte: k, nuovi: da || -1 }, 2, k === 0 ? 'I bit utili del primo byte' : 'I bit utili del byte ' + k, (k === 0
          ? 'Il primo gruppo contiene ' + quanti + ' bit utili, ' + B(b).slice(pref(k)) + '.'
          : 'Rimossa l’etichetta restano 6 bit utili, ' + B(b).slice(2) + ', che si accodano ai precedenti.'),
          Object.assign({ calc: 'bit utili: ' + da + ' + ' + quanti + ' = ' + raccolti }, k === 0 && n > 1 ? { chiedi: { d: 'I byte successivi al primo hanno tutti la medesima etichetta. Quale?', o: ['10', '11', '01'], g: 0, no: 'I byte successivi al primo cominciano con 10. In tal modo nessuno di essi può essere scambiato per l’inizio di un carattere.' } } : {}), k);
      });
      const esa = cp.toString(16).toUpperCase();
      P({}, 3, 'La fila letta come numero', (utili === 11 ? 'Gli 11' : 'I ' + utili) + ' bit in fila vanno letti come un solo numero binario, con i pesi dell’unità 1.2.2. Il loro valore è ' + cp + '.', { calc: fila + ' = ' + cp });
      P({ numero: true }, 3, 'Il punto di codice', 'In esadecimale ' + cp + ' si scrive ' + esa + '. Con il prefisso U+ e almeno quattro cifre assume la forma U+' + esa.padStart(4, '0') + '.', { calc: cp + ' = 0x' + esa });
      P({ numero: true, car: true }, 3, 'Il carattere', 'Nella tabella Unicode il punto di codice U+' + esa.padStart(4, '0') + ' corrisponde ' + (p.ch === 'f' ? 'al simbolo di un volto sorridente' : 'al carattere «' + car + '»') + '. ' + (n === 1 ? 'Un byte, sette bit utili.' : n + ' byte, ' + utili + ' bit utili: ' + primi + ' dal primo e 6 da ciascun byte successivo.'), { calc: primi + (n > 1 ? ' + 6 × ' + (n - 1) : '') + ' = ' + utili + ' bit utili' });
      return { passi, esito: utili };
    }
  },
  bilancio: {
    regola: [
      'Unicode identifica «è» con U+00E8. UTF-8 rappresenta questo punto di codice con i byte C3 A8. Una lettera visibile può anche corrispondere a più punti di codice.',
      'Il primo byte annuncia la lunghezza: 0 per un byte, 110 per due, 1110 per tre, 11110 per quattro. I byte successivi al primo cominciano con 10 e trasportano sei bit ciascuno.'
    ],
    errori: [
      ['Contare un carattere per byte.', 'In UTF-8 «A» occupa un byte, «è» scritta come U+00E8 ne occupa due e «€» tre.'],
      ['Leggere anche le etichette.', 'I bit iniziali di ogni byte servono a riconoscerne il ruolo e sono esclusi dal punto di codice.'],
      ['Confondere Unicode e UTF-8.', 'Unicode definisce i punti di codice. UTF-8 è una delle codifiche previste dallo standard.']
    ],
    saFare: ['Distinguere il punto di codice dai byte che lo trasportano.', 'Ricavare dal primo byte la lunghezza di una sequenza UTF-8 valida.', 'Ricostruire un punto di codice rimuovendo le etichette e accostando i bit.'],
    esercizi: [
      { d: 'Il primo byte di una sequenza UTF-8 valida è `0xE2`. Quanti byte occorrono in tutto per questo punto di codice?', segnaposto: 'Un numero di byte', giuste: ['3', 'tre'],
        ok: 'In binario 0xE2 è 11100010. L’etichetta 1110 annuncia tre byte.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'Due byte sono annunciati dall’etichetta 110. Si scriva 0xE2 in binario e si contino gli 1 iniziali.' },
          { se: ['4', 'quattro'], msg: 'Quattro byte richiedono l’etichetta 11110. In 0xE2 gli 1 iniziali sono tre.' },
          { se: ['1', 'uno'], msg: 'Un carattere di un byte comincia con 0. La cifra esadecimale E comincia con 1.' }
        ],
        altro: 'Il numero è diverso. Si scriva la cifra esadecimale E con quattro bit e si osservi quanti 1 precedono il primo 0.',
        indizi: ['La cifra esadecimale E vale 14, cioè 1110.', 'Il byte comincia quindi con tre 1 seguiti da uno 0.', 'Il numero di 1 iniziali è il numero di byte del carattere.'],
        svolgimento: ['0xE2 in binario è 11100010.', 'L’etichetta è 1110: tre 1 seguiti da uno 0.', 'Il carattere occupa 3 byte.'] },
      { d: 'In «perché» la lettera «é» è scritta con il solo punto di codice U+00E9. Quanti byte occupa la parola in UTF-8?', guida: 'Si scelga la risposta.', o: [
        { t: '6', fb: 'Sei byte basterebbero se tutte le lettere fossero ASCII. Per «é» ne occorrono due.' },
        { t: '7', ok: true, fb: 'Le cinque lettere di «perch» occupano cinque byte. I due byte C3 A9 di «é» portano il totale a sette.' },
        { t: '12', fb: 'Due byte occorrono soltanto alla lettera accentata. Le altre cinque occupano un byte ciascuna.' }] }
    ],
    sfida: ['lez03_03_utf8_decode', 'Lunghezza e struttura delle sequenze UTF-8']
  }
});
