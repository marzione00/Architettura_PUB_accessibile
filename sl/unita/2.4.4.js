'use strict';
SL.registra('2.4.4', {
  titolo: 'Derivare le maschere di campo',
  obiettivo: 'Obiettivo: ricavare la maschera di un campo dalla sua posizione e dalla sua larghezza, e impiegarla per leggere il valore del campo.',
  concetti: [['scudo', 'Posizione e larghezza'], ['bit', 'Una fila di uni'], ['lente', 'Isolare e riportare']],
  filigrana: ['scudo', 'bit', 'lente'],
  richiami: {
    carte: [
      { sim: 'bit', da: 'Dall’unità 2.4.2', t: 'La maschera di un bit', d: 'Se k è un indice valido, spostando 1 di k posizioni a sinistra si ottiene la maschera del solo bit k.' },
      { sim: 'porta', da: 'Dall’unità 2.4.3', t: 'Isolare e riunire', d: 'AND lascia passare i bit dove la maschera vale 1 e azzera gli altri. OR riunisce campi che occupano posizioni diverse.' },
      { sim: 'tabella', da: 'Dall’unità 1.3.4', t: 'Campo', d: 'Una parte di un formato, con una posizione e una larghezza stabilite.' }
    ],
    domanda: { d: 'Come si scrive in binario il numero 2 elevato a 3, diminuito di 1?', o: [
      { t: '111', ok: true, fb: 'Due elevato a 3 dà 8, in binario 1000. Sottraendo 1 si ottiene 7, cioè tre bit a 1.' },
      { t: '1000', fb: 'Il valore indicato è 2 elevato a 3, cioè 8. Va ancora sottratto 1.' },
      { t: '011', fb: 'Il valore indicato è il numero 3. Due elevato a 3 dà 8, e 8 − 1 dà 7.' }
    ] }
  },
  idea: {
    titolo: 'Due numeri descrivono un campo',
    termini: ['maschera di campo'],
    testo: [
      'Il numero di un canale può occupare tre bit di una parola, quello di un registro cinque. Per individuare un campo si indicano la posizione k del bit di peso minore e la larghezza w. L’ultimo bit ha indice k + w − 1. In una parola di 16 bit occorrono k ≥ 0, w ≥ 1 e k + w ≤ 16.',
      'La [[maschera di campo]] ha un 1 in ciascuna delle w posizioni del campo e zeri altrove. Si parte da 2 elevato a w e si sottrae 1. Con w = 3, per esempio, in binario si passa da 1000 a 111. Spostando il risultato a sinistra di k posizioni si allinea il primo di questi bit con il bit k della parola.',
      { fig: 'celle', titolo: 'La maschera di un campo di tre bit che comincia dal bit 4', nota: 'Spostando 0000 0111 a sinistra di quattro posizioni si ottiene 0111 0000, cioè 0x70.', celle: [
        { so: 'bit 7', v: '0', st: '' }, { so: 'bit 6', v: '1', st: 'amb' }, { so: 'bit 5', v: '1', st: 'amb' }, { so: 'bit 4', v: '1', st: 'amb' }, { so: 'bit 3', v: '0', st: '' }, { so: 'bit 2', v: '0', st: '' }, { so: 'bit 1', v: '0', st: '' }, { so: 'bit 0', v: '0', st: '' }] },
      'Per leggere un campo senza segno si isolano i bit con AND e si porta il bit k in posizione 0 con SHR. Se EAX contiene `0x00001234`, `and eax, 0x70` lascia `0x00000030` e `shr eax, 4` dà 3. Si può anche invertire l’ordine, adattando la maschera. Dopo `shr eax, 4` i tre bit desiderati sono già in basso e basta `and eax, 7`.',
      'Per sostituire un campo si azzerano le sue posizioni con AND e la maschera complementare, poi si inserisce il nuovo valore con OR. Per sostituire la cifra C di `0xABCD` con 5, il primo passo dà `0xAB0D`. L’OR con `0x0050` dà `0xAB5D`. In C, per x e v di tipo unsigned, `(x & ~0xF0u) | ((v & 15u) << 4)` conserva tutti i bit esterni al campo. Se v deve essere rappresentato per intero, occorre prima verificare che sia al massimo 15.',
      'Anche l’allineamento dell’unità 2.3.4 si può calcolare con una maschera. Su un indirizzo senza segno, `and rax, -8` azzera i tre bit bassi e arrotonda per difetto al multiplo di 8. Per arrotondare per eccesso occorre prima aggiungere 7, verificando che la somma sia rappresentabile. Per esempio, 37 si arrotonda a 32 per difetto e a 40 per eccesso. La regola si estende agli allineamenti che sono potenze di due.'
    ]
  },
  esperimento: {
    faremo: [
      'EAX è un registro a 32 bit. Qui i 16 bit alti sono inizialmente a zero e la figura mostra solo i 16 bit bassi.',
      'Con k = 7 e w = 5, il campo attraversa il confine fra i due byte. Nella parola `0x0F88` vale 31 e in `0x0070` vale 0. La maschera è la stessa per entrambe.'
    ],
    vedrai: [
      ['bit', 'Quattro file di sedici bit', 'Al centro, dall’alto: la parola, la maschera, il campo isolato e il campo riportato alle unità.'],
      ['scudo', 'La maschera', 'In basso a sinistra: i due passaggi con cui si ricava la maschera.'],
      ['lente', 'Il valore', 'In basso a destra: il campo isolato e il numero che contiene.']
    ]
  },
  lab: {
    titolo: 'Dalla posizione e dalla larghezza al valore del campo',
    scena: { w: 860, h: 362 },
    atti: ['La parola e il campo', 'La maschera', 'Isolare', 'Riportare alle unità', 'Il valore'],
    controlli: [
      { id: 'v', tipo: 'scelta', eti: 'Parola in EAX', opzioni: [[0x1234, '0x1234'], [0xBEEF, '0xBEEF'], [0xA5C3, '0xA5C3'], [0x0F88, '0x0F88'], [0x0070, '0x0070'], [0, '0x0000'], [65535, '0xFFFF']], valore: 0x1234 },
      { id: 'k', tipo: 'scelta', eti: 'Posizione k', opzioni: [[0, '0'], [4, '4'], [5, '5'], [7, '7'], [8, '8']], valore: 4 },
      { id: 'w', tipo: 'scelta', eti: 'Larghezza w', opzioni: [[2, '2 bit'], [3, '3 bit'], [4, '4 bit'], [5, '5 bit'], [6, '6 bit'], [8, '8 bit']], valore: 3 }
    ],
    nota: 'Sopra la prima fila sono riportate le posizioni dei bit, da 15 a 0.',
    previsione: {
      domanda: (p) => 'EAX contiene ' + SL.unita244.H4(p.v) + ', in binario ' + SL.unita244.B16(p.v) + '. Un campo largo ' + p.w + ' bit comincia dal bit ' + p.k + '. Qual è il suo valore senza segno in decimale?',
      opzioni: (p) => { const m = Math.pow(2, p.w) - 1; return Array.from(new Set([(p.v >> p.k) & m, p.v & (m << p.k), (p.v >> (p.k + 1)) & m, p.v & m, (p.v >> p.k) & (2 * m + 1), 0, 1, m, m - 1])).slice(0, 4).sort((a, b) => a - b).map((x) => [x, String(x)]); }
    },
    confronto: (pred, esito, p) => {
      const H = SL.unita244.H4, m = ((1 << p.w) - 1) << p.k;
      return (pred === esito ? 'Il campo vale ' + esito + ', come previsto. ' : 'Il campo vale ' + esito + ' e la previsione era ' + pred + '. ') +
        'Con la maschera ' + H(m) + ', AND lascia ' + H(p.v & m) + '. ' + (p.k ? 'SHR porta il bit ' + p.k + ' in posizione 0.' : 'Il campo parte già dal bit 0.');
    },
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita244, passi = [], k = p.k, w = p.w, m0 = Math.pow(2, w) - 1, m = m0 << k, iso = p.v & m, val = iso >> k;
      const CAMPO = Array.from({ length: w }, (_, i) => k + i), BASSI = Array.from({ length: w }, (_, i) => i), TUTTI = Array.from({ length: 16 }, (_, i) => i);
      const FILA = { x: 170, passo: 40, tagli: [12, 8, 4], gap: 8, h: 38 };
      const st = { m: null, iso: null, val: null };
      const riga = (pre, valore, y, o) => (valore == null ? X.fila(pre, 0, 16, Object.assign({}, FILA, { y, indici: false, vuoto: TUTTI })) : X.fila(pre, valore, 16, Object.assign({}, FILA, { y, indici: false }, o)));
      const quadro = (o) => {
        const f = o.fase, els = [el.nota('n1', 20, 40, 'parola', 'mono'), el.nota('n2', 20, 104, 'maschera', 'mono'), el.nota('n3', 20, 168, 'isolato', 'mono'), el.nota('n4', 20, 232, 'alle unità', 'mono')];
        X.fila('v', p.v, 16, Object.assign({}, FILA, { y: 30, att: f === 0 || f === 3 ? CAMPO : [], on: CAMPO, st: f >= 3 ? '' : null })).forEach((e) => els.push(e));
        riga('m', st.m, 94, { att: f === 1 ? BASSI : f === 2 ? CAMPO : [] }).forEach((e) => els.push(e));
        riga('i', st.iso, 158, { att: f === 3 ? CAMPO : [] }).forEach((e) => els.push(e));
        riga('u', st.val, 222, { att: f >= 4 ? BASSI : [] }).forEach((e) => els.push(e));
        els.push(el.box('q1', 20, 290, 196, 60, w + ' bit a 1', f >= 1 ? '2 alla ' + w + ' − 1 = ' + m0 : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }),
          el.box('q2', 228, 290, 210, 60, 'nella posizione del campo', f >= 2 ? m0 + ' × ' + (1 << k) + ' = ' + U.H4(m) : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('q3', 450, 290, 190, 60, 'campo isolato', f >= 3 ? U.H4(iso) : '·', f === 3 ? 'att' : f > 3 ? 'on' : '', { cls: 'stretta' }),
          el.box('q4', 652, 290, 188, 60, 'valore del campo', f >= 4 ? String(val) : '·', f >= 4 ? 'att' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Maschera', st.m == null ? '·' : U.H4(st.m), 'a'], ['Campo isolato', st.iso == null ? '·' : U.H4(st.iso)], ['Valore', st.val == null ? '·' : String(st.val), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      const o0 = Array.from(new Set([Math.pow(2, w), m0, 2 * w])).sort((a, b) => a - b);
      P({ fase: 0 }, 0, 'La parola e il campo', 'EAX contiene ' + U.H4(p.v) + '. Il campo è largo ' + w + ' bit e comincia dal bit ' + k + ': occupa le posizioni da ' + k + ' a ' + (k + w - 1) + '. La maschera dovrà azzerare gli altri ' + (16 - w) + ' bit della parola.',
        { chiedi: { d: 'Quanti numeri diversi può contenere un campo di ' + w + ' bit?', o: o0.map(String), g: o0.indexOf(Math.pow(2, w)), no: 'Con ' + w + ' bit si formano 2 elevato a ' + w + ' combinazioni, cioè ' + Math.pow(2, w) + ': i numeri da 0 a ' + m0 + '.' } });
      st.m = m0;
      const o1 = Array.from(new Set([m, m0, Math.pow(2, k), m * 2])).filter((v) => v <= 0xFFFF).sort((a, b) => a - b);
      P({ fase: 1 }, 1, 'Tanti uni quanti sono i bit', 'Il numero 2 elevato a ' + w + ' dà ' + Math.pow(2, w) + ', in binario un 1 seguito da ' + w + ' zeri. Sottraendo 1 restano ' + w + ' bit a 1: il numero ' + m0 + '. Per ora la fila di uni si trova alle unità.',
        { calc: '2 alla ' + w + ' − 1 = ' + m0, chiedi: { d: 'Quale maschera seleziona i ' + w + ' bit a partire dal bit ' + k + '?', o: o1.map(U.H4), g: o1.indexOf(m), no: k === 0 ? 'Il campo comincia dal bit 0, e la fila di uni è già in posizione: ' + U.H4(m) + '.' : 'La maschera vale ' + m0 + ' × ' + Math.pow(2, k) + ' = ' + m + ', in esadecimale ' + U.H4(m) + '.' } });
      st.m = m;
      P({ fase: 2 }, 1, k === 0 ? 'La maschera è già in posizione' : 'La maschera nella posizione del campo', (k === 0 ? 'Il campo comincia dal bit 0, e la fila di uni si trova già sotto di esso.' : 'La fila di uni scorre a sinistra di ' + k + ' posizioni e si arresta sotto il campo.') + ' La maschera vale ' + U.H4(m) + ': ' + w + ' bit a 1 nelle posizioni da ' + k + ' a ' + (k + w - 1) + ', zeri altrove.', { calc: m0 + ' × 2 alla ' + k + ' = ' + U.H4(m) });
      st.iso = iso;
      const o3 = Array.from(new Set([k, w, k + w])).sort((a, b) => a - b);
      P({ fase: 3 }, 2, 'Il campo isolato', 'L’istruzione `and eax, ' + U.H4(m) + '` lascia passare i bit della parola situati sotto gli uni della maschera e azzera tutti gli altri. Il risultato, ' + U.H4(iso) + ', conserva il campo nella posizione in cui si trovava.',
        { calc: U.H4(p.v) + ' AND ' + U.H4(m) + ' = ' + U.H4(iso), chiedi: { d: 'Di quante posizioni a destra occorre spostare il campo perché il bit di peso minore arrivi in posizione 0?', o: o3.map(String), g: o3.indexOf(k), no: 'Il bit più basso del campo si trova nella posizione ' + k + ' e deve raggiungere la posizione 0.' } });
      st.val = val;
      P({ fase: 4 }, 3, k === 0 ? 'Già alle unità' : 'Il campo riportato alle unità', (k === 0 ? 'Il campo comincia dal bit 0, e nessuno scorrimento è necessario.' : 'L’istruzione `shr eax, ' + k + '` fa scendere il campo di ' + k + ' posizioni. Il suo bit più basso raggiunge la posizione 0.') + ' EAX contiene ' + val + '.', { calc: U.H4(iso) + (k ? ' ÷ 2 alla ' + k : '') + ' = ' + val });
      const posizione = k === 0 ? 'Il campo parte dal bit 0, quindi AND da solo fornisce il valore.'
        : iso === 0 ? 'Tutti i bit selezionati valgono zero. Anche dopo lo spostamento di ' + k + ' posizioni il valore rimane zero.'
          : 'Prima dello scorrimento il campo isolato valeva ' + iso + ', ossia ' + val + ' × ' + (1 << k) + '.';
      P({ fase: 5 }, 4, 'Il valore e il suo massimo', 'Il campo contiene ' + val + ' e può rappresentare al massimo ' + m0 + '. ' + posizione,
        { calc: 'campo = ' + val, esito: ['campo = ' + val, 'si'] });
      return { passi, esito: val };
    }
  },
  bilancio: {
    regola: [
      'La maschera di un campo di larghezza w si ottiene sottraendo 1 a 2 elevato a w e spostando il risultato a sinistra di k posizioni.',
      'Per leggere il campo si applica AND con la maschera e poi SHR di k posizioni. Per scriverlo si azzera il campo con la maschera complementare e si inserisce con OR il nuovo valore, limitato a w bit e spostato a sinistra di k posizioni.'
    ],
    errori: [
      ['Omettere lo scorrimento finale.', 'La parola 0x1234, mascherata con 0x0070, dà 0x0030, cioè 48. Il campo vale 3: va riportato alle unità.'],
      ['Impiegare 2 elevato a w come maschera.', 'Due elevato a 3 è 1000, un solo bit. Occorrono tre uni: 2 elevato a 3, meno 1.'],
      ['Individuare in modo errato l’ultimo bit del campo.', 'Un campo di 3 bit che comincia dal bit 4 occupa i bit 4, 5 e 6. L’ultimo è k + w − 1.']
    ],
    saFare: ['Ricavare la maschera di un campo da posizione e larghezza.', 'Leggere il valore di un campo con AND e SHR.', 'Descrivere i passaggi per scrivere un valore in un campo.'],
    esercizi: [
      { d: 'Qual è la maschera di un campo largo 5 bit che comincia dal bit 3? Si risponda in esadecimale.', segnaposto: 'Maschera esadecimale', giuste: ['0xf8', 'f8', 'f8h', '0x00f8', '00f8'],
        ok: 'I cinque bit a 1 valgono 31 quando partono dal bit 0. Spostandoli di tre posizioni a sinistra si ottiene 1111 1000, cioè 0xF8.',
        diagnosi: [
          { se: ['0x1f', '1f'], msg: 'Il valore indicato è la fila di cinque uni, ancora alle unità. Va fatta scorrere a sinistra di tre posizioni.' },
          { se: ['0x100', '100'], msg: '0x100 seleziona solo il bit 8. Prima di spostare la maschera, a 2 elevato a 5 va sottratto 1.' },
          { se: ['0x7c', '7c'], msg: 'In tal modo la fila di uni comincia dal bit 2. Il campo comincia dal bit 3.' },
          { se: ['11111000', '1111 1000'], msg: 'I bit sono corretti. Vanno scritte le due cifre esadecimali: 1111 e 1000.' }
        ],
        altro: 'I bit da 3 a 7 devono valere 1 e i tre bit bassi devono valere 0.',
        indizi: ['Cinque bit a 1: 2 elevato a 5, meno 1, cioè 31.', '31 in binario è 1 1111.', 'Dopo lo spostamento a sinistra si ottiene 1111 1000.'],
        svolgimento: ['2 elevato a 5 = 32. Meno 1: 31, in binario 1 1111.', 'Scorrimento a sinistra di 3: 1111 1000.', '1111 è F, 1000 è 8: la maschera vale 0xF8.'] },
      { d: 'EAX contiene 0xABCD. Quale coppia di istruzioni lascia in EAX il valore del campo di 4 bit che comincia dal bit 8?', guida: 'Si scelga la risposta.', o: [
        { t: 'and eax, 0xF00 · shr eax, 8', ok: true, fb: 'La maschera 0xF00 isola i bit da 8 a 11, cioè la cifra B. Lo scorrimento di 8 posizioni la riporta alle unità: EAX vale 0xB.' },
        { t: 'and eax, 0xF0 · shr eax, 4', fb: 'La maschera 0xF0 isola i bit da 4 a 7, cioè la cifra C. Il campo richiesto comincia dal bit 8.' },
        { t: 'shr eax, 8 · and eax, 0xF00', fb: 'Dopo lo scorrimento il campo si trova già alle unità, e la maschera 0xF00 riguarda altri bit: il risultato è 0.' }] }
    ],
    sfida: ['cslez2_4_04_random_assembly_04', 'Estrarre, inserire e verificare campi']
  }
});
SL.unita244 = {
  H4: (v) => '0x' + v.toString(16).toUpperCase().padStart(4, '0'),
  B16: (v) => v.toString(2).padStart(16, '0').replace(/(....)(?=.)/g, '$1 ')
};
