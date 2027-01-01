'use strict';
SL.registra('3.1.3', {
  titolo: 'Aritmetica e costruzione dell’ALU',
  obiettivo: 'Obiettivo: seguire una somma o una sottrazione a quattro bit e ricostruire il risultato esatto per due operandi senza segno.',
  concetti: [['alu', 'Il riporto entrante come comando'], ['segno', 'La sottrazione mediante somma'], ['bilancio', 'La parola e il riporto finale']],
  filigrana: ['alu', 'segno', 'porta'],
  richiami: {
    carte: [
      { sim: 'alu', da: 'Dall’unità 1.5.5', t: 'Una cella per colonna', d: 'Nel sommatore a propagazione il riporto di una colonna entra nella successiva, di peso doppio.' },
      { sim: 'segno', da: 'Dall’unità 1.4.1', t: 'Cambiare segno', d: 'Invertire tutti i bit e aggiungere 1 dà l’opposto alla larghezza scelta, se rappresentabile. Sul minimo con segno si ritrova la stessa parola.' },
      { sim: 'byte', da: 'Dall’unità 1.5.3', t: 'La XOR come invertitore comandato', d: 'Una XOR con 1 inverte l’altro ingresso. Una XOR con 0 lo lascia invariato.' }
    ],
    domanda: { d: 'Su quattro bit, quale parola si ottiene invertendo i bit di 0011 e aggiungendo 1?', o: [
      { t: '1101', ok: true, fb: 'L’inversione di 0011 dà 1100, e l’aggiunta di 1 dà 1101, che in complemento a due vale −3.' },
      { t: '1100', fb: 'Questa è la parola con i bit invertiti. Manca l’aggiunta di 1.' },
      { t: '0100', fb: 'Questa è 0011 aumentata di 1. Prima vanno invertiti i bit.' }
    ] }
  },
  idea: {
    titolo: 'Un solo sommatore per due operazioni',
    termini: ['riporto entrante', 'sommatore-sottrattore'],
    testo: [
      'Il sommatore a quattro bit dell’unità 1.5.5 ha una cella per colonna. Nella colonna di peso 1, oltre ai due bit da sommare, entra il bit C0, il [[riporto entrante]]. Finora C0 valeva 0. Se lo si porta a 1, il totale aumenta di uno.',
      'Si considerino due numeri senza segno A e B fra 0 e 15. Invertendo i quattro bit di B si ottiene 15 − B. Se il sommatore riceve A, i bit invertiti e C0 = 1, il totale è A + (15 − B) + 1 = A − B + 16. Le quattro cifre binarie più a destra coincidono quindi con quelle della differenza modulo 16.',
      'Nel [[sommatore-sottrattore]] il bit SUB entra in ciascuna delle quattro XOR e arriva anche a C0. Con SUB = 0 le XOR lasciano invariato B e si calcola la somma. Con SUB = 1 le XOR invertono B e il riporto iniziale aggiunge l’unità necessaria per la sottrazione.',
      { fig: 'scena', w: 720, h: 170, titolo: 'Il sommatore-sottrattore', nota: 'A e B hanno quattro bit ciascuno. SUB comanda le XOR e fornisce C0. Oltre alla parola S il sommatore produce il riporto C4.', els: [
        SL.el.box('a', 20, 10, 110, 56, 'A', '4 bit', 'on', { cls: 'stretta' }), SL.el.box('b', 20, 100, 110, 56, 'B', '4 bit', 'on', { cls: 'stretta' }),
        SL.el.box('x', 200, 100, 150, 56, 'quattro XOR', 'B oppure B̄', 'att', { cls: 'stretta' }), SL.el.linea('l1', 130, 128, 200, 128, 'on'),
        SL.el.box('s', 430, 34, 150, 96, 'sommatore', 'quattro celle', 'on', { cls: 'stretta' }), SL.el.linea('l2', 130, 38, 430, 60, 'on'), SL.el.linea('l3', 350, 128, 430, 104, 'on'),
        SL.el.box('u', 626, 16, 86, 62, 'S', '4 bit', 'on', { cls: 'stretta' }), SL.el.linea('l4', 580, 62, 626, 47, 'on'),
        SL.el.box('c4', 626, 100, 86, 62, 'C4', '1 bit', 'on', { cls: 'stretta' }), SL.el.linea('lc', 580, 108, 626, 131, 'on'),
        SL.el.nota('n', 200, 14, 'SUB', 'mono', 'att'), SL.el.linea('l5', 240, 34, 270, 100, 'att'), SL.el.linea('l6', 250, 24, 500, 34, 'att'), SL.el.nota('n2', 372, 6, 'C0', 'mono minuta', 'att'),
        ...(SL.el.testo ? [SL.el.testo('sub', 'SUB è un segnale di un bit. Raggiunge sia le quattro XOR sul percorso di B sia l’ingresso C0 del sommatore.')] : [])
      ] },
      'Si legga la parola S come numero senza segno. Il totale in uscita dal sommatore è S + 16 × C4, perché il riporto finale C4 ha peso 16. Per 9 + 8 si ottengono S = 0001 e C4 = 1. Il totale è 1 + 16 = 17.',
      'Nella sottrazione occorre togliere il 16 aggiunto dal circuito. Se C4 = 1, il contributo del riporto lo compensa e A − B = S. Se C4 = 0, occorre un prestito e A − B = S − 16. Il prestito vale dunque 1 − C4. Anche su x86 SUB imposta CF quando occorre un prestito, alla larghezza degli operandi dell’istruzione.',
      'Per 3 − 12 il sommatore calcola 3 + 3 + 1 = 7. La parola 0111 vale 7 anche in complemento a due. Il prestito permette di ricostruire 7 − 16 = −9. Questo valore è fuori dall’intervallo con segno di quattro bit, da −8 a 7.'
    ]
  },
  esperimento: {
    faremo: [
      'Il circuito riceve due numeri senza segno, A e B. Dopo le XOR si seguono i riporti dalla colonna di peso 1 a quella di peso 8.',
      'Confrontando 3 − 5 e 3 − 12 si trovano due differenze negative. Solo la prima rientra nell’intervallo con segno di quattro bit. In entrambi i casi si può ricostruire il valore esatto usando C4.'
    ],
    vedrai: [
      ['bit', 'Gli operandi', 'In alto: i bit di A, quelli di B e quelli di B dopo le XOR.'],
      ['alu', 'I riporti', 'Al centro: C0 entra nella prima colonna, C1, C2 e C3 collegano le celle, C4 esce dall’ultima.'],
      ['output', 'La parola', 'In basso: i quattro bit conservati.']
    ]
  },
  lab: {
    titolo: 'Il sommatore che esegue la sottrazione',
    scena: { w: 860, h: 318 },
    atti: ['Il comando', 'Le XOR e il riporto entrante', 'Le quattro colonne', 'La parola e il riporto'],
    controlli: [
      { id: 'op', tipo: 'scelta', eti: 'Operazione', opzioni: [['add', 'A + B'], ['sub', 'A − B']], valore: 'sub' },
      { id: 'a', tipo: 'scelta', eti: 'A', opzioni: [[0, '0'], [3, '3'], [5, '5'], [9, '9'], [12, '12'], [15, '15']], valore: 3 },
      { id: 'b', tipo: 'scelta', eti: 'B', opzioni: [[0, '0'], [1, '1'], [5, '5'], [8, '8'], [12, '12'], [15, '15']], valore: 5 }
    ],
    nota: 'Gli operandi vanno da 0 a 15. La parola S contiene i quattro bit di peso minore. Il riporto C4 è indicato a parte.',
    previsione: {
      domanda: (p) => 'Un sommatore-sottrattore a quattro bit, con operandi senza segno, calcola ' + p.a + (p.op === 'sub' ? ' − ' : ' + ') + p.b + '. Quale parola di quattro bit conserva?',
      opzioni: (p) => { const U = SL.unita313, r = U.conto(p).r; return Array.from(new Set([r, (p.a + p.b) & 15, (p.a - p.b) & 15, Math.abs(p.a - p.b), (p.b - p.a) & 15, (p.a + (p.b ^ 15)) & 15])).slice(0, 4).sort((x, y) => x - y).map((v) => [v, U.B4(v)]); }
    },
    confronto: (pred, esito, p) => {
      const U = SL.unita313, c = U.conto(p);
      return (pred === esito ? 'La previsione ' + U.B4(pred) + ' è corretta.' : 'Previsione ' + U.B4(pred) + '. Il circuito conserva ' + U.B4(esito) + '.') +
        (p.op === 'sub' ? ' Le XOR forniscono ' + U.B4(c.bx) + ' e C0 vale 1.' : ' Le XOR lasciano invariato B e C0 vale 0.') + ' Il riporto finale C4 vale ' + c.c4 + '.';
    },
    costruisci(p) {
      const el = SL.el, U = SL.unita313, B4 = U.B4, passi = [], sub = p.op === 'sub' ? 1 : 0, c = U.conto(p), bx = c.bx;
      const bit = (v, i) => (v >> i) & 1, xc = (i) => 300 + (3 - i) * 120, SEG = sub ? ' − ' : ' + ';
      const st = { xor: false, C: [null, null, null, null, null], S: [null, null, null, null] };
      const parola = () => (st.S[0] == null ? '·' : [3, 2, 1, 0].map((i) => (st.S[i] == null ? '·' : st.S[i])).join(''));
      const quadro = (o) => {
        const els = [el.nota('ta', 40, 22, 'A = ' + p.a, 'mono'), el.nota('tb', 40, 78, 'B = ' + p.b, 'mono'), el.nota('tx', 40, 134, 'B dopo le XOR', 'mono', o.xor ? 'att' : ''), el.nota('tc', 40, 192, 'riporti', 'mono'), el.nota('ts', 40, 262, 'parola S', 'mono')];
        for (let i = 0; i < 4; i++) {
          const x = xc(i), qui = o.col === i;
          els.push(el.cella('a' + i, x, 8, 70, 44, String(bit(p.a, i)), qui ? 'att' : bit(p.a, i) ? 'on' : 'zero', { piccola: true }),
            el.cella('b' + i, x, 64, 70, 44, String(bit(p.b, i)), o.xor ? 'att' : bit(p.b, i) ? 'on' : 'zero', { piccola: true }),
            el.cella('x' + i, x, 120, 70, 44, st.xor ? String(bit(bx, i)) : '·', !st.xor ? 'off' : o.xor || qui ? 'att' : bit(bx, i) ? 'on' : 'zero', { piccola: true }),
            el.cella('s' + i, x, 248, 70, 44, st.S[i] == null ? '·' : String(st.S[i]), st.S[i] == null ? 'off' : qui || o.fine ? 'att' : st.S[i] ? 'on' : 'zero', { piccola: true, so: 'S' + i }));
        }
        for (let i = 0; i <= 4; i++) els.push(el.cella('c' + i, i === 4 ? 232 : xc(i) + 76, 182, 40, 36, st.C[i] == null ? '·' : String(st.C[i]), st.C[i] == null ? 'off' : (o.col === i || (o.c0 && i === 0) || (o.fine && i === 4) || o.col === i - 1) ? 'att' : st.C[i] ? 'on' : 'zero', { cls: 'minuta', so: 'C' + i }));
        els.push(el.box('sub', 786, 120, 64, 98, 'SUB', String(sub), o.cmd || o.xor || o.c0 ? 'att' : sub ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Operazione', p.a + SEG + p.b, 'a'], ['SUB', String(sub)], ['Parola', parola(), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ cmd: true }, 0, 'Il comando', 'Il circuito deve calcolare ' + p.a + SEG + p.b + '. A vale ' + B4(p.a) + ' e B vale ' + B4(p.b) + '. Il comando SUB vale ' + sub + (sub ? ', poiché l’operazione è una sottrazione.' : ', poiché l’operazione è una somma.'),
        { chiedi: { d: 'Con SUB = ' + sub + ', quale effetto hanno le XOR sui bit di B?', o: ['Li lasciano invariati', 'Li invertono'], g: sub, no: 'Una XOR con 0 lascia il bit invariato, una XOR con 1 lo inverte. In questo caso SUB vale ' + sub + '.' } });
      st.xor = true;
      P({ xor: true }, 1, sub ? 'Le XOR invertono B' : 'Le XOR lasciano B invariato', 'Ogni bit di B attraversa una XOR insieme a SUB. ' + (sub ? 'SUB vale 1, quindi i bit risultano invertiti: ' + B4(p.b) + ' diventa ' + B4(bx) + '.' : 'SUB vale 0, quindi i bit restano invariati: ' + B4(bx) + '.'), { calc: B4(p.b) + ' XOR ' + (sub ? '1111' : '0000') + ' = ' + B4(bx) });
      st.C[0] = sub;
      P({ c0: true }, 1, 'Il riporto entrante', 'Il filo SUB porta alla prima colonna il riporto C0 = ' + sub + '. ' + (sub ? 'Con i bit di B invertiti il totale è ' + p.a + ' + ' + bx + ' + 1.' : 'Il sommatore calcola ' + p.a + ' + ' + p.b + '.'),
        { calc: 'C0 = ' + sub, chiedi: { d: 'Nella colonna 0 entrano ' + bit(p.a, 0) + ', ' + bit(bx, 0) + ' e il riporto ' + sub + '. Quanto vale il bit S0?', o: ['0', '1'], g: c.S[0], no: 'Il bit della somma vale 1 quando gli ingressi a 1 sono in numero dispari.' } });
      for (let i = 0; i < 4; i++) {
        const a = bit(p.a, i), b = bit(bx, i), ci = c.C[i], tot = a + b + ci;
        st.S[i] = c.S[i]; st.C[i + 1] = c.C[i + 1];
        P({ col: i }, 2, 'Colonna ' + i, 'Entrano ' + a + ', ' + b + ' e il riporto ' + ci + ': ' + (tot === 0 ? 'nessun ingresso vale 1' : tot === 1 ? 'un solo ingresso vale 1' : tot === 2 ? 'due ingressi valgono 1' : 'tutti e tre valgono 1') + '. Il bit S' + i + ' vale ' + c.S[i] + ' e il riporto verso ' + (i < 3 ? 'la colonna ' + (i + 1) : 'l’esterno') + ' vale ' + c.C[i + 1] + '.',
          { calc: a + ' + ' + b + ' + ' + ci + ' = ' + tot + ' → S' + i + ' = ' + c.S[i] + ', C' + (i + 1) + ' = ' + c.C[i + 1], chiedi: i === 3 ? { d: sub ? 'Il riporto finale C4 vale ' + c.c4 + '. A è minore di B?' : 'Il riporto finale C4 vale ' + c.c4 + '. La somma esatta supera 15?', o: ['Sì', 'No'], g: sub ? (p.a < p.b ? 0 : 1) : (c.c4 ? 0 : 1), no: sub ? 'Nella sottrazione C4 = 0 segnala che A è minore di B. In questo caso C4 vale ' + c.c4 + '.' : 'Nella somma C4 = 1 segnala che il totale supera 15. In questo caso C4 vale ' + c.c4 + '.' } : null });
        if (!passi[passi.length - 1].chiedi) delete passi[passi.length - 1].chiedi;
      }
      const r = c.r;
      P({ fine: true }, 3, 'La parola e il riporto finale', 'In uscita si legge S = ' + B4(r) + ', cioè ' + r + ' senza segno. ' + U.lettura(p, c),
        { calc: sub ? r + ' + 16 × ' + c.c4 + ' − 16 = ' + SL.x86.num(p.a - p.b) : r + ' + 16 × ' + c.c4 + ' = ' + (p.a + p.b), esito: [B4(r) + ' · C4 = ' + c.c4, 'si'] });
      return { passi, esito: r };
    }
  },
  bilancio: {
    regola: [
      'Con SUB = 0 il circuito somma A e B. Con SUB = 1 somma A, i bit invertiti di B e il riporto iniziale 1. Conserva i quattro bit di peso minore.',
      'Con A, B e S letti senza segno, A + B = S + 16 × C4 nella somma. Nella sottrazione A − B = S − 16 × (1 − C4). Il prestito vale 1 − C4.'
    ],
    errori: [
      ['Invertire B e omettere il riporto entrante.', 'Senza il contributo di C0 la parola rappresenta A − B − 1 modulo 16.'],
      ['Leggere la sola parola S come differenza con segno.', 'Per 3 − 12 si ottiene 0111. Con C4 = 0 il valore esatto si ricava sottraendo 16 al valore senza segno di S.'],
      ['Supporre due circuiti separati per somma e sottrazione.', 'Qui le due operazioni condividono il sommatore. La sottrazione richiede in più una XOR per bit e un filo di comando.']
    ],
    saFare: ['Spiegare come un sommatore esegua una sottrazione.', 'Seguire i riporti colonna per colonna a partire dal riporto entrante.', 'Ricostruire il valore matematico dalla parola e dal riporto finale.'],
    esercizi: [
      { d: 'Un sommatore-sottrattore a quattro bit calcola 6 − 9 con operandi senza segno. Quale parola conserva? Si risponda in binario.', segnaposto: 'Quattro cifre binarie', giuste: ['1101'],
        ok: 'Il circuito somma 0110, i bit invertiti di 1001, cioè 0110, e il riporto entrante 1. Il risultato è 1101, che in complemento a due vale −3.',
        diagnosi: [
          { se: ['0011'], msg: 'Questa è la parola di 9 − 6. In questo caso il minuendo è 6, e il risultato è negativo.' },
          { se: ['1100'], msg: 'Questa parola si ottiene con C0 = 0. Dopo avere invertito i bit di B va aggiunto 1.' },
          { se: ['1111'], msg: 'Questa è la parola di 6 + 9. Nella sottrazione i bit di B attraversano le XOR e ne risultano invertiti.' }
        ],
        altro: 'Si invertano i bit di 1001, poi si sommi il risultato a 0110 e si aggiunga 1.',
        indizi: ['6 vale 0110 e 9 vale 1001.', 'Invertendo i bit di 9 si ottiene 0110.', '0110 + 0110 + 1.'],
        svolgimento: ['Bit di B invertiti: 0110.', '0110 + 0110 = 1100.', 'Con il riporto entrante: 1101, cioè −3.'] },
      { d: 'Su quattro bit la somma senza segno 12 + 7 lascia la parola 0011 e il riporto finale C4 = 1. Quanto vale il totale matematico?', segnaposto: 'Un numero', giuste: ['19', 'diciannove'],
        ok: 'La parola vale 3 e il riporto finale pesa 16: 3 + 16 = 19.',
        diagnosi: [
          { se: ['3', 'tre'], msg: 'Questo è il valore della sola parola. Il riporto finale vale 1 e pesa 16.' },
          { se: ['4', 'quattro'], msg: 'Il riporto finale pesa 16, poiché esce dalla colonna di peso 8.' },
          { se: ['11', 'undici'], msg: 'Il riporto C4 esce oltre la quarta colonna e pesa 16. Otto è il peso della colonna 3.' }
        ],
        altro: 'Si sommi al valore della parola il peso del riporto finale.',
        indizi: ['La parola 0011 vale 3.', 'C4 pesa 16.', '3 + 16.'],
        svolgimento: ['Parola: 0011 = 3.', 'Riporto finale: 16 × 1 = 16.', 'Totale: 3 + 16 = 19.'] }
    ],
    sfida: ['cslez3_1_03_random_assembly', 'Somme, differenze e riporti']
  }
});
SL.unita313 = {
  B4: (v) => (v & 15).toString(2).padStart(4, '0'),
  lettura: (p, c) => {
    if (p.op === 'add') return 'C4 = ' + c.c4 + '. Il totale è ' + c.r + ' + 16 × ' + c.c4 + ' = ' + (p.a + p.b) + '.';
    const diff = p.a - p.b, segno = c.r >= 8 ? c.r - 16 : c.r;
    const esatta = c.c4 ? 'C4 = 1. Senza prestito la differenza vale ' + c.r + '.' :
      'C4 = 0. Con il prestito la differenza vale ' + c.r + ' − 16 = ' + SL.x86.num(diff) + '.';
    return esatta + (segno === diff ? ' La lettura in complemento a due dà lo stesso valore.' :
      ' La differenza esatta è fuori dall’intervallo da −8 a 7. In complemento a due questi quattro bit valgono ' + SL.x86.num(segno) + '.');
  },
  // bx è B dopo le XOR. C[i] è il riporto che entra nella colonna i.
  conto: (p) => {
    const sub = p.op === 'sub' ? 1 : 0, bx = sub ? p.b ^ 15 : p.b, C = [sub], S = [];
    for (let i = 0; i < 4; i++) { const t = ((p.a >> i) & 1) + ((bx >> i) & 1) + C[i]; S.push(t & 1); C.push(t >> 1); }
    return { bx, C, S, c4: C[4], r: S[0] + 2 * S[1] + 4 * S[2] + 8 * S[3] };
  }
};
