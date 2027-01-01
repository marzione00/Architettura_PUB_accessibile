'use strict';
SL.registra('2.3.6', {
  titolo: 'Codificare e riconoscere i calcoli di indirizzo',
  obiettivo: 'Obiettivo: separare i campi del byte SIB, ricostruire l’operando di memoria che descrive e compiere il percorso inverso.',
  concetti: [['byte', 'I byte di un’istruzione'], ['bit', 'I campi del byte SIB'], ['lente', 'Dai byte all’istruzione']],
  filigrana: ['byte', 'bit', 'lente'],
  richiami: {
    carte: [
      { sim: 'puntatore', da: 'Dall’unità 2.3.2', t: 'Indirizzo efficace', d: 'Base più indice per scala, più lo spiazzamento. La scala vale 1, 2, 4 oppure 8.' },
      { sim: 'hex', da: 'Dall’unità 1.2.2', t: 'Esadecimale e binario', d: 'Ogni cifra esadecimale corrisponde a quattro bit. La cifra B vale 1011, la cifra 8 vale 1000.' },
      { sim: 'tabella', da: 'Dall’unità 1.3.4', t: 'Campo', d: 'Una parte di un formato, con una posizione e una larghezza stabilite.' }
    ],
    domanda: { d: 'Prima di proseguire: come si scrive in binario il byte 0x8B?', o: [
      { t: '1000 1011', ok: true, fb: 'La cifra 8 vale 1000 e la cifra B, cioè undici, vale 1011.' },
      { t: '1011 1000', fb: 'Le due metà sono scambiate. La cifra di sinistra, 8, fornisce i quattro bit di sinistra.' },
      { t: '0100 1011', fb: 'La cifra 8 si scrive 1000. La configurazione 0100 vale 4.' }
    ] }
  },
  idea: {
    titolo: 'La struttura interna di un’istruzione',
    termini: ['codice operativo', 'modr/m', 'sib'],
    testo: [
      'La lunghezza di un’istruzione x86-64 dipende dall’operazione e dal modo in cui sono rappresentati gli operandi. Nell’unità 2.1.1 bastavano due byte per istruzione. In `mov eax, [rbx + rcx*4]` occorre un terzo byte per descrivere come si forma l’indirizzo.',
      'In modalità a 64 bit, senza prefissi, i byte di questo esempio sono `8B 04 8B`. Il [[codice operativo]] 8B indica una MOV verso un registro. Il byte [[modr/m|ModR/M]] 04 si scompone in `00 000 100`. Il primo campo indica un operando in memoria, il secondo seleziona EAX e il terzo annuncia il byte seguente.',
      'Il terzo byte è il [[sib|SIB]], dalle iniziali di Scale, Index e Base. Il valore 8B ricompare con una funzione diversa. I due bit più alti codificano la scala, i tre centrali il registro indice e i tre più bassi il registro base.',
      { fig: 'celle', titolo: 'I tre campi del byte SIB', nota: 'In 0x8B i campi sono 10, 001 e 011. La scala è 4, l’indice è RCX e la base è RBX.', celle: [
        { so: 'scala', v: '1', st: 'amb' }, { so: 'scala', v: '0', st: 'amb' }, { so: 'indice', v: '0', st: 'on' }, { so: 'indice', v: '0', st: 'on' }, { so: 'indice', v: '1', st: 'on' }, { so: 'base', v: '0', st: '' }, { so: 'base', v: '1', st: '' }, { so: 'base', v: '1', st: '' }] },
      'I codici dei registri usati nel laboratorio sono 000 per RAX, 001 per RCX, 010 per RDX, 011 per RBX, 110 per RSI e 111 per RDI. I due bit della scala rappresentano un esponente di 2. A 00, 01, 10 e 11 corrispondono quindi i fattori 1, 2, 4 e 8. Con scala 1 lo scambio dei due registri lascia invariata la somma, ma cambia la codifica dei campi se i registri sono diversi.',
      'In queste forme di MOV lo spiazzamento, quando presente, segue il SIB. Un solo byte con segno basta per gli spiazzamenti da −128 a 127. Per esempio, `8B 44 8B 08` aggiunge 8 all’indirizzo. Per uno spiazzamento di 128 servono quattro byte in ordine little-endian e l’istruzione diventa `8B 84 8B 80 00 00 00`.',
      'Il laboratorio usa solo le combinazioni in cui entrambi i campi indicano registri. Senza prefissi, il codice 100 nel campo indice indica che manca l’indice. Con ModR/M 04, il codice 101 nel campo base indica che manca la base e che segue uno spiazzamento di quattro byte.'
    ]
  },
  esperimento: {
    faremo: [
      'Ogni combinazione parte dai byte 8B 04. Il terzo byte dipende dalla scala e dai registri scelti. Prima della lettura il registro base contiene 0x6000 e il registro indice contiene 3.',
      'Modificando solo la scala cambiano i due bit più alti del SIB. A parità di registri si può quindi riconoscere il campo della scala e verificare quanto cambia l’indirizzo dei quattro byte da leggere.'
    ],
    vedrai: [
      ['byte', 'I tre byte', 'In alto: codice operativo, ModR/M e SIB, con l’istruzione che si ricompone accanto.'],
      ['bit', 'Il byte SIB', 'Al centro: gli otto bit, divisi nei campi scala, indice e base.'],
      ['memory', 'L’indirizzo', 'In basso: il contenuto dei due registri e l’indirizzo iniziale della lettura.']
    ]
  },
  lab: {
    titolo: 'Dai byte all’operando di memoria',
    scena: { w: 860, h: 352 },
    atti: ['Tre byte', 'Il byte SIB in bit', 'La scala', 'Indice e base', 'L’istruzione e l’indirizzo'],
    controlli: [
      { id: 's', tipo: 'scelta', eti: 'Scala', opzioni: [[1, '1'], [2, '2'], [4, '4'], [8, '8']], valore: 4 },
      { id: 'i', tipo: 'scelta', eti: 'Registro indice', opzioni: [['rcx', 'RCX'], ['rdx', 'RDX'], ['rsi', 'RSI']], valore: 'rcx' },
      { id: 'b', tipo: 'scelta', eti: 'Registro base', opzioni: [['rbx', 'RBX'], ['rax', 'RAX'], ['rdi', 'RDI']], valore: 'rbx' }
    ],
    nota: 'I valori iniziali sono 0x6000 nella base e 3 nell’indice. I codici dei registri sono riportati sotto i bit.',
    previsione: {
      domanda: (p) => { const U = SL.unita236, c = U.conto(p); return 'I tre byte di un’istruzione sono 8B 04 ' + c.HX + '. Il terzo è il byte SIB, che in binario si scrive ' + c.campi.join(' ') + '. I codici dei registri sono RAX 000, RCX 001, RDX 010, RBX 011, RSI 110, RDI 111. Quale istruzione riporta base, indice e scala negli stessi ruoli codificati dal SIB?'; },
      opzioni: (p) => { const U = SL.unita236, s2 = { 1: 2, 2: 4, 4: 2, 8: 4 }[p.s]; return [U.ist(p.b, p.i, p.s), U.ist(p.i, p.b, p.s === 1 ? 4 : p.s), U.ist(p.b, p.i, s2), U.ist(p.i, p.b, s2)].sort(); }
    },
    confronto: (pred, esito, p) => { const c = SL.unita236.conto(p); return (pred === esito
        ? 'Previsione corretta. Il byte SIB 0x' + c.HX + ' completa l’istruzione `' + esito + '`.'
        : 'La previsione indicava `' + pred + '`. L’istruzione è `' + esito + '`. ' + (p.s === 1 && pred.startsWith('mov eax, [' + p.i + ' + ') ? 'Qui la scala vale 1. Scambiare soltanto i registri lascerebbe invariata la somma, ma cambierebbe la codifica. ' : '') + 'I due bit più alti, ' + c.campi[0] + ', sono l’esponente della scala: 2 elevato a ' + c.esp + ' fa ' + p.s + '. I tre bit centrali, ' + c.campi[1] + ', indicano l’indice ' + p.i.toUpperCase() + '. I tre bit più bassi, ' + c.campi[2] + ', indicano la base ' + p.b.toUpperCase() + '.'); },
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita236, c = U.conto(p), passi = [], I = p.i.toUpperCase(), B = p.b.toUpperCase();
      const A = '0x' + (0x6000 + 3 * p.s).toString(16).toUpperCase();
      const st = { sc: null, ix: null, bs: null };
      const quadro = (o) => {
        const f = o.fase, els = [
          el.box('b0', 20, 0, 150, 60, 'codice operativo', '8B', f === 0 ? 'att' : '', { cls: 'stretta' }),
          el.box('b1', 180, 0, 110, 60, 'ModR/M', '04', f === 0 ? 'att' : '', { cls: 'stretta' }),
          el.box('b2', 300, 0, 110, 60, 'SIB', c.HX, f >= 1 && f <= 4 ? 'att' : f === 0 ? 'on' : '', { cls: 'stretta' }),
          el.box('ist', 430, 0, 410, 60, 'istruzione ricostruita', 'mov eax, [' + (st.bs || '?') + ' + ' + (st.ix || '?') + '*' + (st.sc || '?') + ']', f === 5 ? 'att' : st.sc ? 'on' : '', { cls: 'stretta' }),
          el.nota('nb', 20, 82, 'IL BYTE SIB, UN BIT PER CASELLA', 'mono')];
        const acceso = f === 2 ? [7, 6] : f === 3 ? [5, 4, 3] : f === 4 ? [2, 1, 0] : [];
        if (f >= 1) X.bit('s', c.sib, { x: 20, y: 130, passo: 62, att: acceso }).forEach((e) => els.push(e));
        else for (let k = 0; k < 8; k++) els.push(el.cella('s' + k, 20 + k * 62, 130, 56, 50, '·', 'off', { piccola: true, so: 'bit ' + (7 - k) }));
        [['scala', 20, 138, 2], ['indice', 144, 324, 3], ['base', 330, 510, 4]].forEach((t) => {
          const s1 = f === t[3] ? 'att' : f > t[3] ? 'on' : '';
          els.push(el.linea('g' + t[0], t[1], 190, t[2], 190, s1), el.nota('n' + t[0], t[1], 196, t[0], 'mono', s1));
        });
        els.push(el.box('d1', 530, 82, 310, 54, 'scala · bit 7 e 6', st.sc ? c.campi[0] + ' → 2 alla ' + c.esp + ' = ' + p.s : '·', f === 2 ? 'att' : st.sc ? 'on' : '', { cls: 'stretta' }),
          el.box('d2', 530, 144, 310, 54, 'indice · bit 5, 4 e 3', st.ix ? c.campi[1] + ' → ' + I : '·', f === 3 ? 'att' : st.ix ? 'on' : '', { cls: 'stretta' }),
          el.box('d3', 530, 206, 310, 54, 'base · bit 2, 1 e 0', st.bs ? c.campi[2] + ' → ' + B : '·', f === 4 ? 'att' : st.bs ? 'on' : '', { cls: 'stretta' }),
          el.nota('cod', 20, 234, 'RAX 000 · RCX 001 · RDX 010 · RBX 011 · RSI 110 · RDI 111', 'mono minuta', f === 3 || f === 4 ? 'on' : ''),
          el.box('r1', 20, 284, 180, 58, 'base iniziale, ' + B, f === 5 ? '0x6000' : '·', f === 5 ? 'on' : '', { cls: 'stretta' }),
          el.box('r2', 212, 284, 160, 58, 'indice, ' + I, f === 5 ? '3' : '·', f === 5 ? 'on' : '', { cls: 'stretta' }),
          el.box('r3', 384, 284, 200, 58, 'indice × scala', f === 5 ? '3 × ' + p.s + ' = ' + 3 * p.s : '·', f === 5 ? 'on' : '', { cls: 'stretta' }),
          el.box('r4', 596, 284, 244, 58, 'indirizzo iniziale', f === 5 ? A : '·', f === 5 ? 'att' : '', { cls: 'stretta' }));
        // Le linee sotto i campi non collegano coppie di dati.
        els.forEach((e) => { if (e.t === 'linea') e.desc = false; });
        return els;
      };
      const hud = (f) => [['Byte SIB', '0x' + c.HX, 'a'], ['Campi', f >= 1 ? c.campi.join(' · ') : '·'], ['Indirizzo iniziale', f === 5 ? A : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.fase), els: quadro(o) }, extra));

      const bin = X.bin8(c.sib), inv = bin.slice(5) + ' ' + bin.slice(0, 4), rov = X.bin8(c.sib ^ 0xFF), o0 = Array.from(new Set([bin, inv, rov])).sort();
      P({ fase: 0 }, 0, 'Tre byte', 'I byte dell’istruzione sono 8B 04 ' + c.HX + '. Il codice 8B indica una MOV verso un registro. Il byte ModR/M 04, cioè 00 000 100, seleziona un operando in memoria, la destinazione EAX e la presenza del SIB. Il terzo byte descrive l’indirizzo.',
        { chiedi: { d: 'Il byte SIB vale 0x' + c.HX + '. Come si scrive in binario?', o: o0, g: o0.indexOf(bin), no: 'La cifra ' + c.HX[0] + ' vale ' + bin.slice(0, 4) + ' e la cifra ' + c.HX[1] + ' vale ' + bin.slice(5) + '.' } });
      P({ fase: 1 }, 1, 'Otto bit, tre campi', 'In binario il byte 0x' + c.HX + ' si scrive ' + bin + '. I campi hanno larghezze fisse: due bit per la scala, tre per l’indice, tre per la base. Raggruppando gli stessi bit si ottiene ' + c.campi.join(' ') + '. I confini dei campi cadono all’interno delle cifre esadecimali.',
        { calc: '0x' + c.HX + ' = ' + c.campi.join(' '), chiedi: { d: 'I due bit più alti valgono ' + c.campi[0] + ' e sono l’esponente della scala. Quanto vale la scala?', o: ['1', '2', '4', '8'], g: c.esp, no: 'I bit ' + c.campi[0] + ' valgono ' + c.esp + ' in decimale. La scala è 2 elevato a ' + c.esp + ', cioè ' + p.s + '.' } });
      st.sc = p.s;
      P({ fase: 2 }, 2, 'La scala', 'I bit 7 e 6 valgono ' + c.campi[0] + ', cioè ' + c.esp + ' in decimale. La scala è 2 elevato a ' + c.esp + ', quindi ' + p.s + '. I tre bit successivi individuano il registro indice.',
        { calc: c.campi[0] + ' → 2 alla ' + c.esp + ' = ' + p.s, chiedi: { d: 'I tre bit centrali valgono ' + c.campi[1] + '. Quale registro ha la funzione di indice?', o: ['RCX', 'RDX', 'RSI'], g: ['rcx', 'rdx', 'rsi'].indexOf(p.i), no: 'Nella tabella dei codici, ' + c.campi[1] + ' è il numero di ' + I + '.' } });
      st.ix = p.i;
      P({ fase: 3 }, 3, 'Il registro indice', 'I bit 5, 4 e 3 valgono ' + c.campi[1] + '. Nella tabella dei codici tale numero indica ' + I + ': è il registro che sarà moltiplicato per la scala.',
        { calc: c.campi[1] + ' → ' + I, chiedi: { d: 'I tre bit più bassi valgono ' + c.campi[2] + '. Quale registro ha la funzione di base?', o: ['RAX', 'RBX', 'RDI'], g: ['rax', 'rbx', 'rdi'].indexOf(p.b), no: 'Nella tabella dei codici, ' + c.campi[2] + ' è il numero di ' + B + '.' } });
      st.bs = p.b;
      P({ fase: 4 }, 3, 'Il registro base', 'I bit 2, 1 e 0 valgono ' + c.campi[2] + ', il numero di ' + B + '. Con i tre campi decodificati l’operando di memoria è completo.', { calc: c.campi[2] + ' → ' + B });
      P({ fase: 5 }, 4, 'L’istruzione e l’indirizzo', 'I tre byte rappresentano `' + U.ist(p.b, p.i, p.s) + '`. Con ' + B + ' = 0x6000 e ' + I + ' = 3, il primo dei quattro byte da leggere si trova a ' + A + '. Per conoscere il nuovo valore di EAX servirebbe il contenuto della memoria.' + (p.b === 'rax' ? ' L’indirizzo usa il valore iniziale di RAX. La successiva scrittura in EAX azzera la metà alta di RAX.' : ''),
        { calc: '0x6000 + 3 × ' + p.s + ' = ' + A, esito: [U.ist(p.b, p.i, p.s), 'si'] });
      return { passi, esito: U.ist(p.b, p.i, p.s) };
    }
  },
  bilancio: {
    regola: [
      'Nel formato esaminato la MOV comincia con 8B. Il byte ModR/M 04 seleziona EAX come destinazione e indica che il byte successivo è il SIB.',
      'Nel SIB i bit 7 e 6 codificano l’esponente della scala, i bit da 5 a 3 l’indice e i bit da 2 a 0 la base. Il significato di alcune combinazioni dipende dai prefissi e dal campo di modalità di ModR/M.'
    ],
    errori: [
      ['Leggere i due bit della scala come la scala stessa.', 'I bit 10 valgono 2 come esponente. La scala è 2 elevato a 2, cioè 4.'],
      ['Scambiare l’indice con la base.', 'Il campo centrale è l’indice, quello più a destra è la base.'],
      ['Separare i campi sulle cifre esadecimali.', 'I campi sono larghi 2, 3 e 3 bit, e i loro confini cadono all’interno delle cifre. Scrivere il byte in binario rende visibili i confini dei campi.']
    ],
    saFare: ['Scrivere in binario un byte SIB e separarne i tre campi.', 'Ricostruire base, indice e scala dell’operando di memoria.', 'Comporre il byte SIB di un operando assegnato.'],
    esercizi: [
      { d: 'Quale byte SIB codifica l’operando `[rdi + rsi*8]`? I codici sono 110 per RSI e 111 per RDI. Si risponda in esadecimale.', segnaposto: 'Per esempio 0x8B', giuste: ['0xf7', 'f7', 'f7h'],
        ok: 'La scala 8 è 2 alla terza, e i bit della scala sono quindi 11. L’indice RSI è 110 e la base RDI è 111. In sequenza: 11 110 111, cioè 1111 0111.',
        diagnosi: [
          { se: ['0xfe', 'fe'], msg: '0xFE indica RDI come indice e RSI come base. Il campo centrale spetta all’indice, RSI, e quello a destra alla base, RDI.' },
          { se: ['0xb7', 'b7'], msg: 'I campi dei registri sono corretti. La scala 8 è 2 alla terza: i suoi due bit sono 11.' },
          { se: ['0x37', '37'], msg: 'I campi dei registri sono corretti. I bit 00 indicano scala 1. Per la scala 8 servono i bit 11.' },
          { se: ['11110111', '11 110 111', '1111 0111'], msg: 'I bit sono corretti. Vanno raggruppati a quattro e scritti come due cifre esadecimali.' }
        ],
        altro: 'La scala occupa i primi due bit. Seguono i tre bit di RSI e infine i tre di RDI.',
        indizi: ['La scala 8 è 2 alla terza: i due bit valgono 11.', 'Indice RSI: 110. Base RDI: 111.', 'In sequenza 11 110 111. A gruppi di quattro: 1111 0111.'],
        svolgimento: ['Scala 8 = 2 alla 3: bit 11.', 'Indice RSI: 110. Base RDI: 111.', 'Il byte è 11 110 111 = 1111 0111.', '1111 è F, 0111 è 7: il byte vale 0xF7.'] },
      { d: 'Da che cosa dipende il fatto che l’indirizzo efficace ammetta soltanto le scale 1, 2, 4 e 8?', guida: 'Si scelga la risposta.', o: [
        { t: 'Dal byte SIB, che riserva alla scala due bit impiegati come esponente di 2.', ok: true, fb: 'Due bit rappresentano gli esponenti da 0 a 3, cioè le scale 1, 2, 4 e 8. Per altre scale manca una codifica.' },
        { t: 'Dalla larghezza dei registri, che raggiungono al massimo 8 byte.', fb: 'La larghezza dei registri generali non determina la scala. Il campo del SIB codifica quattro esponenti.' },
        { t: 'Dall’istruzione LEA, che dispone soltanto di queste quattro moltiplicazioni.', fb: 'LEA e MOV usano lo stesso campo della scala nel byte SIB.' }] }
    ]
  }
});
SL.unita236 = (() => {
  const COD = { rax: 0, rcx: 1, rdx: 2, rbx: 3, rsi: 6, rdi: 7 }, B3 = (v) => v.toString(2).padStart(3, '0');
  const ist = (b, i, s) => 'mov eax, [' + b + ' + ' + i + '*' + s + ']';
  const conto = (p) => {
    const esp = [1, 2, 4, 8].indexOf(p.s), sib = (esp << 6) | (COD[p.i] << 3) | COD[p.b];
    return { esp, sib, HX: sib.toString(16).toUpperCase().padStart(2, '0'), campi: [esp.toString(2).padStart(2, '0'), B3(COD[p.i]), B3(COD[p.b])] };
  };
  return { COD, ist, conto };
})();
