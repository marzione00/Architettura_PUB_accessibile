'use strict';
SL.registra('2.4.1', {
  titolo: 'Maschere e scorrimenti come operazioni macchina',
  obiettivo: 'Obiettivo: prevedere il byte e il flag CF dopo uno scorrimento e scegliere tra SHR e SAR in base all’interpretazione del dato.',
  concetti: [['porta', 'Bit a bit'], ['operation', 'Scorrimenti'], ['segno', 'Zeri oppure segno']],
  filigrana: ['operation', 'bit', 'segno'],
  richiami: {
    carte: [
      { sim: 'porta', da: 'Dall’unità 1.5.3', t: 'Operatori bit a bit', d: 'AND, OR, XOR e NOT agiscono su ciascuna posizione senza riporti. Uno zero nella maschera azzera il bit con AND e lo lascia invariato con OR e XOR.' },
      { sim: 'segno', da: 'Dall’unità 1.4.1', t: 'Complemento a due', d: 'Se il bit 7 vale 1, per ottenere il valore con segno del byte si sottrae 256 al valore senza segno.' },
      { sim: 'flag', da: 'Dall’unità 2.1.1', t: 'Il flag CF', d: 'CF registra il riporto di una somma senza segno. Negli scorrimenti qui esaminati riceve l’ultimo bit che esce dall’operando.' }
    ],
    domanda: { d: 'Il byte 1111 1101 vale 253 senza segno. Quanto vale letto in complemento a due?', o: [
      { t: '−3', ok: true, fb: 'Il bit di segno vale 1, quindi il calcolo è 253 − 256 = −3.' },
      { t: '−125', fb: '−125 si otterrebbe leggendo il byte in segno e modulo. In complemento a due si sottrae 256 al valore senza segno.' },
      { t: '253', fb: 'Il valore indicato è la lettura senza segno. Con il bit più a sinistra a 1, la lettura con segno dà un numero negativo.' }
    ] }
  },
  idea: {
    titolo: 'Lo spostamento dei bit',
    termini: ['shl', 'shr', 'sar'],
    testo: [
      'Le istruzioni AND, OR, XOR e NOT applicano le operazioni dell’unità 1.5.3 a ogni posizione dell’operando. Per esempio, `xor eax, eax` azzera EAX perché lo XOR di un bit con sé stesso vale sempre 0. In modalità a 64 bit la scrittura in EAX azzera anche la metà alta di RAX. L’istruzione aggiorna i flag, fra cui ZF, che passa a 1.',
      'Con [[shl|SHL]] i bit si spostano verso sinistra e a destra entrano zeri. Uno spostamento di una posizione raddoppia il peso di ciascun bit che resta nel registro. Per esempio, `0x81` vale 129 senza segno. Il doppio è 258, ma con `shl al, 1` il bit 7 esce dal byte. In AL rimane `0x02`, il resto della divisione di 258 per 256.',
      'Nello scorrimento a destra la scelta dell’istruzione dipende da come si interpreta il byte. [[shr|SHR]] inserisce zeri a sinistra e divide il valore senza segno per una potenza di due, scartando il resto. [[sar|SAR]] replica il bit di segno e arrotonda il quoziente verso meno infinito.',
      { fig: 'scena', w: 720, h: 212, titolo: 'Il byte 0xFD scorre a destra di una posizione', nota: 'Il bit 0 esce in entrambi i casi. A sinistra SHR inserisce 0 e SAR copia il valore 1 del bit 7.', els: [
        SL.el.nota('n0', 20, 12, 'prima', 'mono'), SL.el.nota('n1', 20, 82, 'dopo SHR', 'mono'), SL.el.nota('n2', 20, 152, 'dopo SAR', 'mono')]
        .concat(SL.x86.bit('p', 0xFD, { x: 130, y: 0, passo: 46, h: 40, indici: false }))
        .concat(SL.x86.bit('s', 0x7E, { x: 130, y: 70, passo: 46, h: 40, indici: false, att: [7] }))
        .concat(SL.x86.bit('a', 0xFE, { x: 130, y: 140, passo: 46, h: 40, indici: false, att: [7] }))
        .concat([SL.el.nota('v0', 520, 12, '253, oppure −3', 'mono'), SL.el.nota('v1', 520, 82, '126 con SHR', 'mono'), SL.el.nota('v2', 520, 152, '−2 con SAR', 'mono')]) },
      'Per uno scorrimento di AL da una a sette posizioni, CF riceve l’ultimo bit uscito. Se ne escono tre a sinistra, per esempio, il primo è il bit 7 e l’ultimo è il bit 5. Il solo CF non permette di ricostruire gli altri due.',
      'Il byte `0xFD` rappresenta −3 in complemento a due. Con `sar al, 1` il quoziente −1,5 si arrotonda a −2. La divisione intera `-3 / 2` in C tronca verso zero e dà −1. Per lo scorrimento `-3 >> 1` in C11 il risultato dipende dall’implementazione.',
      'In x86-64 il conteggio può essere un immediato, come in `shr eax, 3`, o provenire da CL, come in `shl eax, cl`. SHL, SHR e SAR usano i cinque bit bassi del conteggio per operandi da 8, 16 o 32 bit e i sei bit bassi per operandi da 64 bit. Con un conteggio effettivo nullo i flag restano invariati. In C11 il conteggio deve essere non negativo e inferiore alla larghezza dell’operando sinistro dopo le promozioni intere.'
    ]
  },
  esperimento: {
    faremo: [
      'Si confrontano SHR e SAR sullo stesso byte, prima con il bit 7 a uno e poi con il bit 7 a zero.',
      'Con SHL su `0x81` si può seguire il bit che esce e confrontare il prodotto per due con il valore rimasto in AL.'
    ],
    vedrai: [
      ['bit', 'Il byte prima e dopo', 'Al centro: gli otto bit di AL, in alto prima dell’istruzione e in basso dopo, con le linee che ne seguono lo spostamento.'],
      ['flag', 'Il flag CF', 'A destra: il bit che l’istruzione lascia in CF.'],
      ['segno', 'Le due letture', 'A destra in alto: il valore prima e dopo, senza segno e con segno.']
    ]
  },
  lab: {
    titolo: 'Uno scorrimento seguito bit per bit',
    scena: { w: 860, h: 332 },
    atti: ['Il byte', 'Lo spostamento', 'I bit che entrano', 'Il bit che esce', 'Le due letture'],
    controlli: [
      { id: 'x', tipo: 'scelta', eti: 'Byte in AL', opzioni: [[0xFD, '0xFD'], [0x80, '0x80'], [0x96, '0x96'], [0x5A, '0x5A'], [0x07, '0x07'], [0x81, '0x81'], [0x00, '0x00'], [0xFF, '0xFF']], valore: 0xFD },
      { id: 'op', tipo: 'scelta', eti: 'Istruzione', opzioni: [['sar', 'SAR'], ['shr', 'SHR'], ['shl', 'SHL']], valore: 'sar' },
      { id: 'k', tipo: 'num', eti: 'Posizioni', min: 1, max: 7, salti: [1], valore: 1 }
    ],
    nota: 'Le due file illustrano una sola istruzione. Il punto indica un valore ancora da mostrare. Il conteggio da 1 a 7 mantiene definito CF per tutti e tre gli scorrimenti.',
    previsione: {
      domanda: (p) => 'AL contiene ' + SL.unita241.H(p.x) + ', in binario ' + SL.x86.bin8(p.x) + '. Quale byte conterrà dopo `' + p.op + ' al, ' + p.k + '`?',
      opzioni: (p) => { const U = SL.unita241; return Array.from(new Set([U.calcola(p.x, p.op, p.k).r, U.calcola(p.x, 'shr', p.k).r, U.calcola(p.x, 'sar', p.k).r, U.calcola(p.x, 'shl', p.k).r, U.calcola(p.x, p.op, p.k + 1).r, p.x, 0, 1, 128, 255])).slice(0, 4).sort((a, b) => a - b).map(U.H); }
    },
    confronto: (pred, esito, p) => {
      const c = SL.unita241.calcola(p.x, p.op, p.k);
      return (pred === esito ? 'AL contiene ' + esito + ', come previsto. ' : 'La previsione era ' + pred + ', mentre AL contiene ' + esito + '. ') + c.lettura;
    },
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita241, N = X.num, c = U.calcola(p.x, p.op, p.k), passi = [], k = p.k, SIN = p.op === 'shl';
      const IST = p.op + ' al, ' + k, PX = (b) => 150 + (7 - b) * 62, POS = k === 1 ? 'una posizione' : k + ' posizioni';
      const st = { cf: null, vis: false };
      const quadro = (o) => {
        const f = o.fase, els = [el.nota('n1', 20, 52, 'AL prima', 'mono'), el.nota('n2', 20, 196, 'AL dopo', 'mono'), el.box('ist', 20, 262, 250, 60, 'istruzione', IST, f === 0 ? 'att' : '', { cls: 'stretta' })];
        for (let b = 7; b >= 0; b--) {
          const bit = (p.x >> b) & 1, esce = c.usciti.includes(b);
          els.push(el.cella('a' + b, PX(b), 36, 56, 50, String(bit), f >= 3 && b === c.ultimo ? 'att' : f >= 1 && esce ? 'off' : bit ? 'on' : 'zero', { piccola: true, so: 'bit ' + b }));
          const da = SIN ? b - k : b + k, entra = da < 0 || da > 7, vis = entra ? f >= 2 : f >= 1;
          els.push(el.cella('r' + b, PX(b), 180, 56, 50, vis ? String((c.r >> b) & 1) : '·', !vis ? 'off' : entra ? (f === 2 ? 'att' : ((c.r >> b) & 1) ? 'on' : 'zero') : f === 1 ? 'att' : ((c.r >> b) & 1) ? 'on' : 'zero', { piccola: true }));
          if (!entra && f >= 1) els.push(el.linea('l' + b, PX(da) + 28, 86, PX(b) + 28, 180, f === 1 ? 'att' : 'on'));
        }
        els.push(el.box('u', 660, 0, 180, 62, 'senza segno', N(p.x) + (st.vis ? ' → ' + N(c.r) : ''), f === 4 && p.op !== 'sar' ? 'att' : '', { cls: 'stretta' }),
          el.box('s', 660, 72, 180, 62, 'con segno', N(c.sx) + (st.vis ? ' → ' + N(c.sr) : ''), f === 4 && p.op !== 'shr' ? 'att' : '', { cls: 'stretta' }),
          el.box('cf', 660, 174, 180, 62, 'CF, ultimo bit uscito', st.cf == null ? '·' : String(st.cf), f === 3 ? 'att' : st.cf != null ? 'on' : '', { cls: 'stretta' }),
          el.box('sig', 290, 262, 550, 60, 'calcolo eseguito', f >= 4 ? c.senso : '·', f >= 4 ? 'on' : '', { cls: 'stretta' }));
        if (el.testo && f >= 1) {
          const legami = [];
          for (let b = 7; b >= 0; b--) {
            if (!c.usciti.includes(b)) legami.push('da ' + b + ' a ' + (SIN ? b + k : b - k));
          }
          els.forEach((e) => { if (e.t === 'linea') e.desc = false; });
          els.push(el.testo('passaggi', 'Posizioni dei bit rimasti in AL, ' + legami.join(', ') + '. ' +
            (k === 1 ? 'Esce il bit ' : 'Escono i bit ') + c.usciti.slice().sort((a, b) => SIN ? b - a : a - b).join(', ') + '.'));
        }
        return els;
      };
      const hud = () => [['Istruzione', IST, 'a'], ['AL', st.vis ? U.H(c.r) : U.H(p.x)], ['CF', st.cf == null ? '·' : String(st.cf), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ fase: 0 }, 0, 'Il byte di partenza', 'AL contiene ' + U.H(p.x) + ', in binario ' + X.bin8(p.x) + '. Letto senza segno vale ' + p.x + '. ' + (c.segno ? 'Il bit 7 vale 1, e letto con segno il byte vale quindi ' + p.x + ' − 256 = ' + N(c.sx) + '.' : 'Il bit 7 vale 0, e la lettura con segno dà il medesimo numero.') + ' L’istruzione `' + IST + '` sposterà ogni bit di ' + POS + ' verso ' + (SIN ? 'sinistra.' : 'destra.'),
        { chiedi: SIN ? { d: 'I bit salgono di ' + POS + '. Quale posizione raggiungerà il bit 0?', o: ['0', '1', '2', '3', '4', '5', '6', '7'], g: k, no: 'Ogni bit sale di ' + POS + ': il bit 0 raggiunge la posizione ' + k + '.' }
          : { d: 'I bit scendono di ' + POS + '. Quale posizione raggiungerà il bit 7?', o: ['0', '1', '2', '3', '4', '5', '6', '7'], g: 7 - k, no: 'Ogni bit scende di ' + POS + ': il bit 7 raggiunge la posizione ' + (7 - k) + '.' } });
      P({ fase: 1 }, 1, 'Destinazione dei bit', 'Il bit in posizione i si sposta in posizione i ' + (SIN ? '+ ' : '− ') + k + '. ' + (k === 1 ? 'Un bit esce' : k + ' bit escono') + ' dal lato ' + (SIN ? 'sinistro' : 'destro') + ' di AL. Sul lato opposto ' + (k === 1 ? 'si libera una posizione.' : 'si liberano ' + k + ' posizioni.'),
        { chiedi: p.op === 'sar' ? { d: 'Con SAR il bit 7 di partenza vale ' + c.segno + '. Quali bit entreranno?', o: ['Bit a 0', 'Bit a 1'], g: c.segno, no: 'SAR copia il bit di segno, che in questo caso vale ' + c.segno + '.' }
          : { d: (p.op === 'shr' ? 'SHR' : 'SHL') + ' riempie le posizioni libere. Il bit 7 di partenza vale ' + c.segno + '. Quali bit entreranno?', o: ['Bit a 0', 'Bit a 1'], g: 0, no: (p.op === 'shr' ? 'SHR' : 'SHL') + ' fa entrare sempre zeri, qualunque sia il bit di segno.' } });
      st.vis = true; st.cf = c.cf;
      P({ fase: 2 }, 2, p.op === 'sar' ? 'Entra il bit di segno' : 'Entrano zeri', (p.op === 'sar' ? 'SAR riempie le posizioni libere a sinistra con copie del bit di segno, che vale ' + c.segno + '. ' + (c.segno ? 'Il numero era negativo e resta negativo.' : 'Il risultato è positivo o nullo.') : p.op === 'shr' ? 'SHR riempie le posizioni libere a sinistra con zeri, indipendentemente dal bit di segno.' : 'SHL riempie le posizioni libere a destra con zeri.') + ' Il byte diventa ' + X.bin8(c.r) + ', cioè ' + U.H(c.r) + '.', { calc: X.bin8(p.x) + ' → ' + X.bin8(c.r) });
      P({ fase: 3 }, 3, 'L’ultimo bit uscito', (k === 1 ? 'Dal registro è uscito un solo bit, quello situato nella posizione ' + c.ultimo + '.' : 'Dal registro sono usciti ' + k + ' bit. L’ultimo a superare il bordo è quello situato nella posizione ' + c.ultimo + '.') + ' Vale ' + c.cf + ', e l’istruzione lo conserva in CF.' + (k > 1 ? ' Gli altri bit usciti vanno perduti.' : ''), { calc: 'CF = bit ' + c.ultimo + ' di partenza = ' + c.cf });
      P({ fase: 4 }, 4, 'L’effetto sul numero', c.lettura, { calc: c.senso, esito: ['AL = ' + U.H(c.r) + ', CF = ' + c.cf, 'si'] });
      return { passi, esito: U.H(c.r) };
    }
  },
  bilancio: {
    regola: [
      'Uno scorrimento a sinistra di k posizioni moltiplica il valore senza segno per 2 elevato a k. In AL rimangono gli otto bit bassi del prodotto.',
      'A destra SHR inserisce zeri e SAR replica il bit di segno. Per i conteggi da 1 a 7 su AL, CF conserva l’ultimo bit uscito.'
    ],
    errori: [
      ['Impiegare SHR su un numero negativo.', 'Il byte 0xFD vale −3. Con SHR di una posizione diventa 0x7E, cioè 126. Con SAR diventa 0xFE, cioè −2.'],
      ['Attendersi da SAR l’arrotondamento della divisione del C.', 'SAR di una posizione porta −3 a −2, verso il basso. La divisione fra interi del C darebbe −1.'],
      ['Trascurare i bit che escono.', 'Con `shl al, 1` il byte 0x96 diventa 0x2C. Il doppio di 150 è 300, quindi in AL resta 44 e CF vale 1.']
    ],
    saFare: ['Calcolare il risultato di SHL, SHR e SAR su un byte.', 'Indicare il bit scritto in CF.', 'Scegliere lo scorrimento a destra adatto al tipo del dato.'],
    esercizi: [
      { d: 'AL contiene 0xB4, in binario 1011 0100. Quale byte contiene dopo `sar al, 2`? Si risponda in esadecimale.', segnaposto: 'Due cifre esadecimali', giuste: ['0xed', 'ed', 'edh'],
        ok: 'I sei bit rimasti sono 10 1101. Due copie del bit di segno completano il byte 1110 1101, cioè 0xED.',
        diagnosi: [
          { se: ['0x2d', '2d'], msg: 'Il valore indicato è il risultato di SHR, che fa entrare zeri. SAR copia il bit di segno, che in questo caso vale 1.' },
          { se: ['0xda', 'da'], msg: 'Il valore indicato corrisponde allo scorrimento di una sola posizione. L’istruzione ne richiede due.' },
          { se: ['0xd0', 'd0'], msg: 'Il valore indicato corrisponde a uno scorrimento verso sinistra. SAR sposta i bit verso destra.' },
          { se: ['11101101', '1110 1101'], msg: 'I bit sono corretti. Vanno scritte le due cifre esadecimali: 1110 e 1101.' }
        ],
        altro: 'Dopo lo spostamento a destra, i due bit alti devono essere copie del bit 7 iniziale.',
        indizi: ['Si tolgano i due bit più a destra, 00: restano 10 1101.', 'A sinistra entrano due copie del bit di segno, che vale 1.', 'Il byte è 1110 1101.'],
        svolgimento: ['Il byte 1011 0100 rappresenta −76.', 'SAR di due posizioni divide per quattro e dà −19.', 'Con due copie del bit di segno i bit diventano 1110 1101.', 'Le cifre E e D formano il byte 0xED.'] },
      { d: 'Quale istruzione divide per 8 qualunque valore senza segno in EAX, scartando il resto?', guida: 'Si scelga la risposta.', o: [
        { t: 'shr eax, 3', ok: true, fb: 'Otto è 2 alla terza: tre posizioni verso destra. Per un numero senza segno entrano zeri.' },
        { t: 'shr eax, 8', fb: 'Otto posizioni dividono per 256. Il numero di posizioni è l’esponente della potenza di due.' },
        { t: 'sar eax, 3', fb: 'SAR copia il bit più a sinistra. Un numero senza segno grande, con tale bit a 1, sarebbe trattato come negativo.' },
        { t: 'shl eax, 3', fb: 'SHL conserva i 32 bit bassi del prodotto per 8.' }] }
    ],
    sfida: ['cslez2_4_03_random_assembly_03', 'XOR, inversioni e scorrimenti']
  }
});
SL.unita241 = (() => {
  const H = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
  const calcola = (x, op, k) => {
    const X = SL.x86, N = X.num, sx = X.conSegno(x, 8), segno = x >= 128 ? 1 : 0, D = Math.pow(2, k);
    const r = op === 'shl' ? (x * D) % 256 : op === 'shr' ? Math.floor(x / D) : ((Math.floor(sx / D) % 256) + 256) % 256;
    const usciti = []; for (let b = 0; b < 8; b++) if (op === 'shl' ? b + k > 7 : b - k < 0) usciti.push(b);
    const ultimo = op === 'shl' ? 8 - k : k - 1, cf = (x >> ultimo) & 1, sr = X.conSegno(r, 8);
    const senso = op === 'shr' ? x + ' ÷ ' + D + ' → ' + r + ', resto ' + (x % D)
      : op === 'sar' ? N(sx) + ' ÷ ' + D + ' → ' + N(sr) + ' (per difetto)'
        : x + ' × ' + D + ' = ' + x * D + (x * D > 255 ? ' → ' + r + ' modulo 256' : '');
    const lettura = op === 'shr' ? 'Dividendo ' + x + ' per ' + D + ' si ottiene ' + r + ' con resto ' + (x % D) + '. ' +
      (segno ? 'Lo zero inserito a sinistra porta il bit di segno a 0. Con SAR il quoziente di ' + N(sx) + ' per ' + D + ' sarebbe ' + N(Math.floor(sx / D)) + ' per difetto.' : 'Il bit 7 iniziale è zero, quindi anche SAR dà ' + r + '.')
      : op === 'sar' ? 'La divisione di ' + N(sx) + ' per ' + D + ' arrotondata per difetto dà ' + N(sr) + '. ' +
        (segno ? 'SHR partirebbe dal valore senza segno ' + x + ' e darebbe ' + Math.floor(x / D) + '.' : 'Il bit di segno vale zero, quindi SHR produce lo stesso byte.')
        : 'Il prodotto di ' + x + ' per ' + D + ' vale ' + x * D + '. ' +
          (x * D > 255 ? 'Gli otto bit bassi rappresentano il resto della divisione per 256, cioè ' + r + '.' : 'Il prodotto rientra in un byte e tutti i bit usciti valgono zero.');
    return { r, sx, sr, segno, usciti, ultimo, cf, senso, lettura };
  };
  return { H, calcola };
})();
