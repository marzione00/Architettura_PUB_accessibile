'use strict';
SL.registra('3.1.4', {
  titolo: 'Dai blocchi combinatori al controllo del processore',
  obiettivo: 'Obiettivo: seguire il comando di due bit nell’ALU con quattro rami e calcolare il byte in uscita e il segnale di zero.',
  concetti: [['alu', 'Quattro rami in parallelo'], ['mux', 'La scelta affidata al comando'], ['flag', 'Il segnale di zero']],
  filigrana: ['alu', 'mux', 'flag'],
  richiami: {
    carte: [
      { sim: 'mux', da: 'Dall’unità 3.1.2', t: 'Il multiplexer', d: 'Copia sull’uscita l’ingresso indicato dal segnale di selezione e ignora gli altri.' },
      { sim: 'alu', da: 'Dall’unità 3.1.3', t: 'Il sommatore-sottrattore', d: 'Un solo circuito calcola A + B oppure A − B, secondo il filo SUB.' },
      { sim: 'byte', da: 'Dall’unità 1.5.3', t: 'Operazioni bit a bit', d: 'AND e XOR operano su ogni posizione in modo indipendente, senza riporti fra una colonna e l’altra.' }
    ],
    domanda: { d: 'Quanto vale 0x0C AND 0x0A?', o: [
      { t: '0x08', ok: true, fb: 'In binario 1100 AND 1010 dà 1000: resta a 1 soltanto la posizione in cui entrambi valgono 1.' },
      { t: '0x0E', fb: 'Questo è il risultato della OR, che dà 1 dove almeno uno dei due bit vale 1.' },
      { t: '0x06', fb: 'Questo è il risultato della XOR, che dà 1 dove i due bit sono diversi.' }
    ] }
  },
  idea: {
    titolo: 'Calcolo di tutti i risultati, scelta finale',
    termini: ['segnale di controllo', 'unità di controllo'],
    testo: [
      'Il calcolo richiesto da un’istruzione può servire a scopi diversi. In x86 SUB e CMP calcolano entrambi una differenza. SUB scrive il risultato e aggiorna i flag, mentre CMP aggiorna soltanto i flag. In modo analogo TEST usa una AND per aggiornare i flag.',
      'Il modello della figura riceve due byte A e B. Quattro rami distinti calcolano in parallelo la somma, la differenza, la AND e la XOR. Il multiplexer finale seleziona un byte. I tempi di propagazione possono variare da un ramo all’altro. In un progetto che condivide il sommatore dell’unità 3.1.3, invece, un unico ramo aritmetico produce di volta in volta la somma o la differenza.',
      { fig: 'scena', w: 720, h: 190, titolo: 'Un’ALU da otto bit con quattro rami', nota: 'I due operandi e i quattro risultati hanno otto bit ciascuno. I due bit di comando scelgono il risultato da cui si ricava ZF, di un bit.', els: [
        SL.el.box('a', 10, 20, 90, 56, 'A', '8 bit', 'on', { cls: 'stretta' }), SL.el.box('b', 10, 114, 90, 56, 'B', '8 bit', 'on', { cls: 'stretta' }),
        SL.el.box('c0', 180, 2, 170, 40, null, '00 · A + B', 'on', { cls: 'stretta' }), SL.el.box('c1', 180, 50, 170, 40, null, '01 · A − B', 'on', { cls: 'stretta' }), SL.el.box('c2', 180, 98, 170, 40, null, '10 · A AND B', 'on', { cls: 'stretta' }), SL.el.box('c3', 180, 146, 170, 40, null, '11 · A XOR B', 'on', { cls: 'stretta' }),
        SL.el.linea('l1', 100, 48, 180, 16, 'on'), SL.el.linea('l2', 100, 48, 180, 64, 'on'), SL.el.linea('l3', 100, 48, 180, 112, 'on'), SL.el.linea('l4', 100, 48, 180, 160, 'on'),
        SL.el.linea('k1', 100, 142, 180, 30, 'on'), SL.el.linea('k2', 100, 142, 180, 78, 'on'), SL.el.linea('k3', 100, 142, 180, 126, 'on'), SL.el.linea('k4', 100, 142, 180, 174, 'on'),
        SL.el.box('m', 430, 50, 134, 90, 'MUX', 'comando 2 bit', 'att', { cls: 'stretta' }),
        SL.el.linea('m0', 350, 22, 430, 66, 'on'), SL.el.linea('m1', 350, 70, 430, 86, 'on'), SL.el.linea('m2', 350, 118, 430, 104, 'on'), SL.el.linea('m3', 350, 166, 430, 124, 'on'),
        SL.el.box('r', 610, 28, 100, 60, 'risultato', '8 bit', 'on', { cls: 'stretta' }), SL.el.box('z', 610, 110, 100, 60, 'ZF', '1 bit', 'on', { cls: 'stretta' }),
        SL.el.linea('o1', 564, 84, 610, 58, 'on'), SL.el.linea('o2', 660, 88, 660, 110, 'on')
      ] },
      'Il comando è un [[segnale di controllo]] di due bit. In questo modello 00 sceglie la somma, 01 la differenza A − B, 10 la AND e 11 la XOR. L’[[unità di controllo]] ricava questi bit dall’istruzione. La codifica vale per il selettore della figura e può cambiare in un’altra ALU.',
      'Il segnale di zero, indicato con ZF, vale 1 se tutti gli otto bit del risultato scelto valgono 0. Si ottiene applicando una NOT al risultato della OR degli otto bit. Per un’istruzione che aggiorna ZF questo segnale fornisce il nuovo valore del flag.',
      'In uscita si conservano gli otto bit di peso minore. Con A = 0xFF e B = 0x01 la somma esatta è 256. Il comando 00 seleziona il byte 0x00 e ZF vale 1. Con gli stessi operandi il comando 10 seleziona 0x01 e ZF vale 0.'
    ]
  },
  esperimento: {
    faremo: [
      'Con A e B entrambi uguali a 0x5A, la differenza e la XOR danno lo stesso byte. Il codice di comando permette di riconoscere quale ramo alimenta l’uscita.',
      'Per confrontare le operazioni logiche della dispensa si possono scegliere A = 0xCC e B = 0x0F e passare dal comando 10 al comando 11. I quattro risultati rimangono disponibili agli ingressi del multiplexer.'
    ],
    vedrai: [
      ['input', 'Gli operandi', 'A sinistra: i byte A e B, in esadecimale e in binario.'],
      ['alu', 'I candidati', 'Al centro: i risultati dei quattro rami.'],
      ['mux', 'La scelta', 'A destra: il multiplexer, il risultato e ZF.']
    ]
  },
  lab: {
    titolo: 'Un comando, quattro candidati',
    scena: { w: 860, h: 310 },
    atti: ['Gli operandi', 'I quattro candidati', 'La scelta', 'Il segnale di zero'],
    controlli: [
      { id: 'f', tipo: 'scelta', eti: 'Comando', opzioni: [['add', '00 · somma'], ['sub', '01 · differenza'], ['and', '10 · AND'], ['xor', '11 · XOR']], valore: 'sub' },
      { id: 'a', tipo: 'scelta', eti: 'A', opzioni: [[0x03, '0x03'], [0x5A, '0x5A'], [0xCC, '0xCC'], [0xF0, '0xF0'], [0xFF, '0xFF']], valore: 0x5A },
      { id: 'b', tipo: 'scelta', eti: 'B', opzioni: [[0x01, '0x01'], [0x5A, '0x5A'], [0x0F, '0x0F']], valore: 0x5A }
    ],
    nota: 'I passi mostrano un ramo alla volta per rendere leggibili i calcoli. I rami lavorano in parallelo e il comando agisce sul MUX finale.',
    previsione: {
      domanda: (p) => 'Un’ALU da otto bit riceve A = ' + SL.unita314.H(p.a) + ' e B = ' + SL.unita314.H(p.b) + ' con il comando ' + SL.unita314.COD[p.f] + ' («' + SL.unita314.NOMI[p.f] + '»). Quale byte si presenta in uscita?',
      opzioni: (p) => { const U = SL.unita314, c = U.candidati(p), v = Array.from(new Set([c.add, c.sub, c.and, c.xor])); if (v.length < 2) v.push((v[0] + 1) & 255); return v.sort((x, y) => x - y).map((x) => [x, U.H(x)]); }
    },
    confronto: (pred, esito, p) => {
      const U = SL.unita314, c = U.candidati(p);
      const altri = Object.keys(c).filter(k => c[k] === pred && k !== p.f).map(k => U.COD[k]);
      return 'Previsione ' + U.H(pred) + '. Il comando ' + U.COD[p.f] + ' seleziona ' + U.H(esito) + ' (' + U.NOMI[p.f] + ').' +
        (altri.length ? (pred === esito ? ' Anche ' : ' Con questi dati ') + (altri.length === 1 ? 'il comando ' + altri[0] + ' produce' : 'i comandi ' + altri.join(' e ') + ' producono') + ' ' + U.H(pred) + '.' : '');
    },
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita314, H = U.H, passi = [], c = U.candidati(p), ORD = ['add', 'sub', 'and', 'xor'], ET = { add: 'A + B', sub: 'A − B', and: 'A AND B', xor: 'A XOR B' };
      const YC = [8, 80, 152, 224], r = c[p.f], zf = r === 0 ? 1 : 0;
      const st = { vis: 0, scelto: false, zf: false };
      const quadro = (o) => {
        const els = [el.box('a', 20, 30, 150, 70, 'A', H(p.a), o.ing ? 'att' : 'on', { cls: 'stretta' }), el.nota('ab', 28, 106, X.bin8(p.a), 'mono minuta'),
          el.box('b', 20, 170, 150, 70, 'B', H(p.b), o.ing ? 'att' : 'on', { cls: 'stretta' }), el.nota('bb', 28, 246, X.bin8(p.b), 'mono minuta')];
        ORD.forEach((k, j) => {
          const vista = j < st.vis, sel = st.scelto && k === p.f;
          els.push(el.linea('la' + j, 170, 65, 250, YC[j] + 20, vista ? 'on' : ''), el.linea('lb' + j, 170, 205, 250, YC[j] + 42, vista ? 'on' : ''),
            el.box('c' + j, 250, YC[j], 210, 64, U.COD[k] + ' · ' + ET[k], vista ? H(c[k]) : '·', o.cand === j ? 'att' : !vista ? 'off' : st.scelto && !sel ? '' : 'on', { cls: 'stretta' }),
            el.linea('lm' + j, 460, YC[j] + 32, 550, 118 + j * 20, sel ? 'on' : ''));
        });
        els.push(el.box('m', 550, 96, 120, 104, 'MUX · ' + U.COD[p.f], U.NOMI[p.f], o.mux || o.cmd ? 'att' : 'on', { cls: 'stretta' }),
          el.linea('lr', 670, 148, 720, 110, st.scelto ? 'on' : ''),
          el.box('r', 720, 70, 126, 76, 'risultato', st.scelto ? H(r) : '·', o.mux ? 'att' : st.scelto ? 'on' : 'off', { cls: 'stretta' }),
          el.linea('lz', 783, 146, 783, 176, st.zf ? 'on' : ''),
          el.box('z', 720, 176, 126, 76, 'ZF', st.zf ? String(zf) : '·', o.zf ? 'att' : st.zf ? (zf ? 'on' : '') : 'off', { cls: 'stretta' }));
        if (el.testo) {
          els.forEach(e => { e.desc = false; });
          els.push(el.testo('dati', 'A vale ' + H(p.a) + ' (' + X.bin8(p.a) + '), B vale ' + H(p.b) + ' (' + X.bin8(p.b) + '). Il comando del MUX è ' + U.COD[p.f] + '.'));
          ORD.forEach((k, j) => {
            if (j < st.vis) els.push(el.testo('ramo' + j, 'Ramo ' + U.COD[k] + ', ' + ET[k] + ' su otto bit, ' + H(c[k]) + (st.scelto && k === p.f ? ' (selezionato).' : '.')));
          });
          if (st.scelto) els.push(el.testo('uscita', 'Il MUX trasferisce ' + H(r) + ' in uscita.' + (st.zf ? ' ZF vale ' + zf + '.' : '')));
        }
        return els;
      };
      const hud = () => [['Comando', U.COD[p.f] + ' · ' + U.NOMI[p.f], 'a'], ['Risultato', st.scelto ? H(r) : '·', 'c'], ['ZF', st.zf ? String(zf) : '·']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ ing: true, cmd: true }, 0, 'Due byte e un comando', 'Agli ingressi giungono A = ' + H(p.a) + ' e B = ' + H(p.b) + '. L’unità di controllo invia il codice ' + U.COD[p.f] + ' per l’operazione «' + U.NOMI[p.f] + '».',
        { chiedi: { d: 'In questa ALU il comando disattiva i tre rami esclusi dalla scelta?', o: ['Sì', 'No'], g: 1, no: 'I quattro rami della figura ricevono sempre A e B. Il comando agisce soltanto sul multiplexer finale.' } });
      const TESTI = {
        add: () => 'Il sommatore calcola ' + p.a + ' + ' + p.b + ' = ' + (p.a + p.b) + '. ' + (p.a + p.b > 255 ? 'Il totale supera 255, e negli otto bit resta ' + (p.a + p.b) + ' − 256 = ' + c.add + ', cioè ' + H(c.add) + '.' : 'Il totale è rappresentabile in otto bit: ' + H(c.add) + '.'),
        sub: () => 'Il ramo della differenza somma A, i bit invertiti di B e il riporto iniziale 1. La differenza esatta è ' + p.a + ' − ' + p.b + ' = ' + X.num(p.a - p.b) + '. ' + (p.a < p.b ? 'Aggiungendo 256 si ottiene ' + c.sub + ', cioè ' + H(c.sub) + '.' : 'Il byte risultante è ' + H(c.sub) + '.'),
        and: () => 'Otto porte AND operano ciascuna su una posizione: ' + X.bin8(p.a) + ' AND ' + X.bin8(p.b) + ' dà ' + X.bin8(c.and) + ', cioè ' + H(c.and) + '. Resta a 1 ogni posizione in cui i due bit valgono 1.',
        xor: () => 'Otto porte XOR operano ciascuna su una posizione: ' + X.bin8(p.a) + ' XOR ' + X.bin8(p.b) + ' dà ' + X.bin8(c.xor) + ', cioè ' + H(c.xor) + '. Resta a 1 ogni posizione in cui i due bit sono diversi.'
      };
      const SEG = { add: ' + ', sub: ' − ', and: ' AND ', xor: ' XOR ' };
      ORD.forEach((k, j) => {
        st.vis = j + 1;
        const unici = Array.from(new Set(ORD.map((q) => c[q])));
        P({ cand: j }, 1, 'Il candidato ' + ET[k], TESTI[k](), { calc: H(p.a) + SEG[k] + H(p.b) + (k === 'add' || k === 'sub' ? ' → ' + H(c[k]) + ' (mod 256)' : ' = ' + H(c[k])), chiedi: j === 3 && unici.length > 1 ? { d: 'Il comando richiede «' + U.NOMI[p.f] + '». Quale byte seleziona il multiplexer?', o: unici.map(H), g: unici.indexOf(r), no: 'È selezionato il candidato del ramo ' + ET[p.f] + ', che vale ' + H(r) + '.' } : null });
        if (!passi[passi.length - 1].chiedi) delete passi[passi.length - 1].chiedi;
      });
      st.scelto = true;
      P({ mux: true }, 2, 'Il multiplexer sceglie', 'Il codice ' + U.COD[p.f] + ' seleziona il ramo ' + ET[p.f] + '. Il MUX trasferisce in uscita il byte ' + H(r) + '. Gli altri risultati restano sugli ingressi del MUX.',
        { calc: 'risultato = ' + H(r), chiedi: { d: 'Il risultato vale ' + H(r) + ', in binario ' + X.bin8(r) + '. Quanto vale ZF?', o: ['0', '1'], g: zf, no: 'ZF vale 1 soltanto quando tutti gli otto bit del risultato valgono 0.' } });
      st.zf = true;
      P({ zf: true }, 3, 'Il segnale di zero', 'Una OR raccoglie gli otto bit del risultato e una NOT ne inverte l’uscita. ' + (zf ? 'I bit valgono tutti 0, quindi ZF vale 1.' : 'Almeno un bit vale 1, quindi ZF vale 0.') + ' Il segnale riguarda il solo byte scelto dal multiplexer' + (ORD.some((k) => (c[k] === 0) !== (r === 0)) ? ': fra i candidati scartati almeno uno avrebbe dato il valore opposto.' : '.'),
        { calc: 'ZF = ' + zf, esito: [H(r) + ' · ZF = ' + zf, 'si'] });
      return { passi, esito: r };
    }
  },
  bilancio: {
    regola: [
      'In questa ALU i quattro rami ricevono gli stessi due operandi. I codici 00, 01, 10 e 11 selezionano rispettivamente la somma, la differenza, la AND e la XOR.',
      'Il risultato ha la larghezza degli operandi: su un byte, somme e differenze si conservano modulo 256. ZF vale 1 quando tutti i bit del risultato scelto valgono 0.'
    ],
    errori: [
      ['Supporre che tutte le ALU abbiano quattro rami distinti.', 'In questo modello il comando raggiunge soltanto il MUX. Nel circuito dell’unità 3.1.3 il bit SUB modifica anche gli ingressi del sommatore.'],
      ['Calcolare ZF su un candidato scartato.', 'ZF riguarda il byte in uscita dal multiplexer. Con A uguale a B la differenza vale zero, mentre la somma in genere è diversa da zero.'],
      ['Trascurare la larghezza.', 'Su un byte 0xFF + 0x01 lascia 0x00, e ZF vale 1 benché la somma esatta sia 256.']
    ],
    saFare: ['Descrivere l’interno di un’ALU con rami paralleli con un multiplexer finale.', 'Calcolare il byte in uscita per ciascun comando.', 'Stabilire il valore di ZF a partire dal risultato scelto.'],
    esercizi: [
      { d: 'Un’ALU da otto bit riceve A = 0x3C e B = 0x0F con il comando AND. Quale byte si presenta in uscita? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1F', giuste: ['0x0c', '0c', '0ch', '0xc', 'c'],
        ok: 'In binario 0011 1100 AND 0000 1111 dà 0000 1100: restano i bit a 1 in entrambi.',
        diagnosi: [
          { se: ['0x3f', '3f', '3fh'], msg: 'Questo è il risultato della OR. La AND mantiene a 1 soltanto le posizioni in cui entrambi i bit valgono 1.' },
          { se: ['0x33', '33', '33h'], msg: 'Questo è il risultato della XOR. La AND dà 1 dove entrambi i bit valgono 1.' },
          { se: ['0x4b', '4b', '4bh'], msg: 'Questo è il risultato della somma. Il comando richiede la AND bit a bit.' }
        ],
        altro: 'Si scrivano i due operandi in binario e si mantengano a 1 soltanto le posizioni in cui valgono 1 entrambi.',
        indizi: ['0x3C vale 0011 1100 e 0x0F vale 0000 1111.', 'La metà alta di 0x0F è tutta a 0, quindi la metà alta del risultato vale 0.', 'Nella metà bassa: 1100 AND 1111.'],
        svolgimento: ['0x3C = 0011 1100, 0x0F = 0000 1111.', 'AND posizione per posizione: 0000 1100.', 'Risultato: 0x0C.'] },
      { d: 'Un’ALU da otto bit riceve A = 0xFF e B = 0x01. Con quale comando il segnale ZF vale 1?', guida: 'Si considerino gli otto bit conservati per ciascuna operazione.', o: [
        { t: 'Addizione', ok: true, fb: '255 + 1 = 256, e negli otto bit resta 0x00.' },
        { t: 'Differenza', fb: '255 − 1 = 254, cioè 0xFE, che ha sette bit a 1.' },
        { t: 'AND', fb: '0xFF AND 0x01 dà 0x01: il bit 0 vale 1 in entrambi i byte.' },
        { t: 'XOR', fb: '0xFF XOR 0x01 dà 0xFE: i due byte differiscono in sette posizioni.' }] }
    ],
    sfida: ['cslez3_1_04_random_assembly', 'Operazioni e segnali di uscita dell’ALU']
  }
});
SL.unita314 = {
  H: (v) => '0x' + SL.x86.esa2(v),
  COD: { add: '00', sub: '01', and: '10', xor: '11' },
  NOMI: { add: 'somma', sub: 'differenza', and: 'AND', xor: 'XOR' },
  candidati: (p) => ({ add: (p.a + p.b) & 255, sub: (p.a - p.b) & 255, and: p.a & p.b, xor: p.a ^ p.b })
};
