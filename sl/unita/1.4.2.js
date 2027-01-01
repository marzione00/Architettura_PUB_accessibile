'use strict';
SL.registra('1.4.2', {
  titolo: 'Somma, sottrazione e overflow',
  obiettivo: 'Obiettivo: calcolare somme e differenze su otto bit e stabilire se il byte ottenuto rappresenta il risultato esatto con e senza segno.',
  concetti: [['operation', 'Somma'], ['pila', 'Riporto'], ['conflitto', 'Overflow']],
  filigrana: ['operation', 'pila', 'segno'],
  richiami: {
    carte: [
      { sim: 'segno', da: 'Dall’unità 1.4.1', t: 'Due letture dello stesso byte', d: 'Senza segno un byte va da 0 a 255. Con segno va da −128 a 127, e il bit di sinistra ha peso −128.' },
      { sim: 'pila', da: 'Dall’unità 0.3', t: 'Il riporto', d: 'In binario 1 + 1 dà 10. Lo 0 resta nella colonna e l’1 passa alla colonna a sinistra.' },
      { sim: 'bit', da: 'Dall’unità 1.2.2', t: 'La scrittura binaria', d: 'In base due ogni colonna ha due sole cifre, 0 e 1, e ha peso doppio rispetto a quella alla sua destra.' }
    ],
    domanda: { d: 'Quanto vale il byte 10000000 in complemento a due?', o: [
      { t: '128', fb: 'Il valore indicato è la lettura senza segno. Con segno il bit di sinistra ha peso −128.' },
      { t: '−128', ok: true, fb: 'Vale 1 soltanto il bit di peso −128.' },
      { t: '−0', fb: 'In complemento a due lo zero ha una sola scrittura, 00000000. Il byte 10000000 vale −128.' }
    ] }
  },
  idea: {
    titolo: 'Il riporto e il risultato con segno',
    termini: ['riporto uscente', 'overflow'],
    testo: [
      'Nell’addizione in colonna si parte da destra. In ogni posizione si sommano i due bit e il riporto in arrivo. Il totale va da 0 a 3. Scritto su due bit, indica sia la cifra che resta nella colonna, a destra, sia il riporto che passa alla colonna successiva, a sinistra.',
      { fig: 'celle', titolo: 'I quattro totali possibili', nota: 'Il bit scritto resta nella colonna. Il riporto passa alla colonna di sinistra.', celle: [
        { so: '0 + 0', v: '0', gi: 'riporto 0' }, { so: '0 + 1', v: '1', st: 'on', gi: 'riporto 0' }, { so: '1 + 1', v: '0', st: 'amb', gi: 'riporto 1' }, { so: '1 + 1 + 1', v: '1', st: 'amb', gi: 'riporto 1' }] },
      'Il [[riporto uscente]] è il bit che supera l’ottava colonna. Per esempio, 244 + 24 = 268. Poiché 268 = 256 + 12, il riporto uscente vale 1 e nel byte restano gli otto bit di 12, cioè 00001100. Senza segno la somma esatta supera 255.',
      'Gli stessi addendi `F4` e `18`, letti con segno, valgono −12 e 24. La loro somma è 12 e il byte la rappresenta esattamente. Il circuito produce gli stessi bit in entrambe le letture.',
      'Per i numeri con segno si ha [[overflow]] se il risultato matematico è minore di −128 o maggiore di 127. Nell’addizione lo si riconosce quando i due bit di segno degli addendi sono uguali fra loro e quello del risultato è diverso. Per 127 + 1 si ottiene 10000000, cioè −128 con segno. Il riporto uscente vale 0 e si ha overflow.',
      'Anche lo zero può segnalare un risultato fuori intervallo. La somma −128 + (−128) vale −256. L’addizione di 10000000 e 10000000 lascia 00000000 nel byte e produce un riporto uscente. In questo caso si attivano entrambi i segnali.',
      'Per calcolare A − B con lo stesso circuito si invertono gli otto bit di B e si parte con un riporto di 1 a destra. Per 7 − 5 si sommano 00000111, 11111010 e 1. Si ottiene 1 00000010. Il riporto uscente vale 1 e il byte contiene 2.',
      'Questa addizione calcola A + (255 − B) + 1, cioè 256 + A − B, considerando A e B senza segno. Il riporto esce proprio quando A è almeno pari a B. Con segno, invece, una sottrazione produce overflow se A e B hanno bit di segno diversi e il risultato ha bit di segno diverso da A. La regola usa i bit di B prima dell’inversione e vale anche per B uguale a −128.'
    ]
  },
  esperimento: {
    faremo: [
      'Il circuito calcola A + B oppure A − B. Nell’addizione il riporto iniziale è 0. Nella sottrazione si invertono i bit di B e il riporto iniziale è 1.',
      'La simulazione confronta il risultato esatto con il byte ottenuto per entrambe le letture. Il riporto mostrato è quello che esce dal circuito di addizione, anche quando si calcola una differenza.'
    ],
    vedrai: [
      ['bit', 'Le colonne', 'La riga dei riporti precede i due ingressi e il risultato. «B inv.» indica i bit di B dopo l’inversione.'],
      ['conflitto', 'I due segnali', 'I riquadri «riporto uscente» e «overflow» indicano separatamente sì o no.'],
      ['bilancio', 'Le due letture', 'La freccia separa il risultato esatto dal valore del byte quando i due numeri differiscono.']
    ]
  },
  lab: {
    titolo: 'Addizione e sottrazione di due byte',
    scena: { w: 860, h: 366 },
    atti: ['I due ingressi', 'Le otto colonne', 'Il riporto uscente', 'Le due letture'],
    nota: 'Con A e B entrambi uguali a 0x80 la somma e la differenza producono lo stesso byte. I due calcoli hanno esiti diversi per l’overflow.',
    controlli: [
      { id: 'op', tipo: 'scelta', eti: 'Operazione', opzioni: [['add', 'A + B'], ['sub', 'A − B']], valore: 'add' },
      { id: 'a', tipo: 'scelta', eti: 'A', opzioni: [[0x07, '0x07'], [0x23, '0x23'], [0x7F, '0x7F'], [0xF4, '0xF4'], [0x80, '0x80'], [0xFF, '0xFF']], valore: 0xF4 },
      { id: 'b', tipo: 'scelta', eti: 'B', opzioni: [[0x01, '0x01'], [0x05, '0x05'], [0x12, '0x12'], [0x18, '0x18'], [0x80, '0x80']], valore: 0x18 }
    ],
    previsione: {
      domanda: (p) => {
        const S = (v) => String(v >= 128 ? v - 256 : v).replace('-', '−');
        const op = p.op === 'sub' ? 'A − B' : 'A + B';
        return 'Si calcola ' + op + ' su otto bit. A e B valgono ' + p.a + ' e ' + p.b + ' senza segno, ' + S(p.a) + ' e ' + S(p.b) + ' con segno. Quali segnali si attivano?';
      },
      opzioni: () => [['nessuno', 'Nessuno dei due'], ['riporto', 'Soltanto il riporto uscente'], ['overflow', 'Soltanto l’overflow'], ['entrambi', 'Entrambi']]
    },
    confronto: (pred, esito, p) => {
      const motivo = p.op === 'sub'
        ? 'Nella sottrazione il circuito produce un riporto uscente se A è maggiore o uguale a B nella lettura senza segno.'
        : 'Nell’addizione il riporto uscente indica una somma senza segno maggiore di 255.';
      return (pred === esito ? 'La previsione è corretta. ' : 'I due segnali si verificano separatamente. ') + motivo + ' L’overflow indica che il risultato con segno è fuori dall’intervallo da −128 a 127.';
    },
    costruisci(p) {
      const el = SL.el, passi = [];
      const M = (v) => String(v).replace('-', '−');
      const B8 = (v) => v.toString(2).padStart(8, '0').split('').map(Number);
      const S8 = (v) => (v >= 128 ? v - 256 : v);
      const H = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
      const sub = p.op === 'sub';
      const A = B8(p.a), Bb = B8(sub ? 255 - p.b : p.b);
      const vera = sub ? p.a - p.b : p.a + p.b;
      const veraS = sub ? S8(p.a) - S8(p.b) : S8(p.a) + S8(p.b);
      const espressione = (a, b) => M(a) + (sub ? ' − ' : ' + ') + (b < 0 ? '(' + M(b) + ')' : M(b));
      const nome = sub ? 'differenza' : 'somma';
      const ovf = veraS < -128 || veraS > 127;
      const fuoriU = vera < 0 || vera > 255;
      const somma = Array(8).fill(null), rip = Array(9).fill(null);   // rip[j]: riporto che entra nella colonna j; rip[8] è l'uscente
      rip[7] = sub ? 1 : 0;
      let fRip = null, fOvf = null, lU = null, lS = null;
      const X = (j) => 172 + j * 64;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('n0', 40, 34, 'riporti', 'mono'), el.nota('n1', 40, 86, 'A = ' + H(p.a), 'mono'), el.nota('n2', 40, 142, sub ? 'B inv.' : 'B = ' + H(p.b), 'mono'), el.nota('n3', 40, 214, sub ? 'A − B' : 'A + B', 'mono', 'att'),
          el.linea('li', 172, 188, 674, 188, 'att')];
        for (let j = 0; j < 8; j++) {
          els.push(el.cella('c' + j, X(j) + 12, 28, 30, 28, rip[j] === null ? '' : String(rip[j]), rip[j] ? (o.col === j ? 'att' : 'on') : 'zero', { cls: 'minuta' }));
          els.push(el.cella('a' + j, X(j), 70, 54, 48, String(A[j]), o.col === j ? 'att' : A[j] ? 'on' : 'zero', { piccola: true }));
          els.push(el.cella('b' + j, X(j), 126, 54, 48, String(Bb[j]), o.col === j ? 'att' : Bb[j] ? 'on' : 'zero', { piccola: true }));
          els.push(el.cella('s' + j, X(j), 198, 54, 52, somma[j] === null ? '·' : String(somma[j]), o.col === j ? 'att' : somma[j] ? 'on' : 'zero', { piccola: true }));
        }
        if (rip[8] !== null) els.push(el.cella('cx', 108, 28, 46, 28, String(rip[8]), rip[8] ? 'on' : 'zero', { cls: 'minuta', so: 'esce' }));
        els.push(el.box('f1', 708, 34, 144, 70, 'riporto uscente', fRip === null ? '·' : fRip ? 'sì' : 'no', fRip ? 'on' : o.box === 1 ? 'att' : '', { cls: 'stretta' }));
        els.push(el.box('f2', 708, 120, 144, 70, 'overflow', fOvf === null ? '·' : fOvf ? 'sì' : 'no', fOvf ? 'err' : o.box === 2 ? 'att' : '', { cls: 'stretta' }));
        els.push(el.box('l1', 40, 276, 380, 76, 'lettura senza segno', lU || '·', o.box === 3 ? (fuoriU ? 'err' : 'on') : '', { sim: 'bilancio', riga: true }));
        els.push(el.box('l2', 450, 276, 380, 76, 'lettura con segno', lS || '·', o.box === 4 ? (ovf ? 'err' : 'on') : '', { sim: 'segno', riga: true }));
        return els;
      };
      const hud = (j) => [['Posizione da destra', j == null ? '·' : 8 - j, 'a'], ['Riporto in arrivo', j == null ? '·' : rip[j]], ['Totale parziale', somma.map((x) => (x === null ? '·' : x)).join(''), 'c']];
      const P = (o, atto, titolo, testo, extra, j) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(j), els: quadro(o) }, extra));
      const domandaColonna = (j) => { const t = A[j] + Bb[j] + rip[j]; return { d: 'Nella colonna ' + (8 - j) + ' da destra si sommano ' + A[j] + ', ' + Bb[j] + ' e il riporto ' + rip[j] + '. Che cosa si scrive?', o: ['0, senza riporto', '1, senza riporto', '0, con riporto 1', '1, con riporto 1'], g: t, no: 'La somma della colonna è ' + t + ', che in binario si scrive ' + ['00', '01', '10', '11'][t] + ': la cifra di destra resta nella colonna, quella di sinistra è il riporto.' }; };

      P({}, 0, sub ? 'Preparazione della sottrazione' : 'Preparazione della somma',
        'A vale ' + H(p.a) + ' e B vale ' + H(p.b) + '. ' + (sub
          ? 'L’inversione degli otto bit di B dà ' + H(255 - p.b) + '. La colonna di destra riceve anche 1.'
          : 'La colonna di destra riceve i due bit meno significativi e un riporto iniziale di 0.'), { chiedi: domandaColonna(7) });
      for (let j = 7; j >= 0; j--) {
        const t = A[j] + Bb[j] + rip[j]; somma[j] = t % 2; rip[j === 0 ? 8 : j - 1] = t >= 2 ? 1 : 0;
        const extra = { calc: A[j] + ' + ' + Bb[j] + ' + ' + rip[j] + ' = ' + t + ' → si scrive ' + somma[j] + ', riporto ' + (t >= 2 ? 1 : 0) };
        if (j === 4) extra.chiedi = domandaColonna(3);
        P({ col: j }, 1, 'Colonna ' + (8 - j) + ' da destra',
          'Il totale ' + t + ' si scrive ' + ['00', '01', '10', '11'][t] + ' su due bit. Nella colonna resta ' + somma[j] +
          (j === 0 ? ' e il riporto uscente vale ' + rip[8] + '.' : ' e alla colonna successiva passa il riporto ' + rip[j - 1] + '.'), extra, j);
      }
      const cout = rip[8], r = parseInt(somma.join(''), 2);
      const esito = cout && ovf ? 'entrambi' : cout ? 'riporto' : ovf ? 'overflow' : 'nessuno';
      fRip = cout;
      P({ box: 1 }, 2, 'Il riporto uscente vale ' + cout, sub
        ? 'La somma interna è ' + p.a + ' + ' + (255 - p.b) + ' + 1 = ' + (256 + vera) + '. ' + (cout ? 'Il totale raggiunge o supera 256 perché A è almeno pari a B senza segno.' : 'Il totale resta sotto 256 perché A è minore di B senza segno.')
        : 'L’ultima colonna produce un riporto di ' + cout + '. Nel byte restano gli otto bit ' + somma.join('') + '.',
        { calc: 'byte = ' + somma.join('') + ' = ' + H(r), chiedi: { d: 'Senza segno il calcolo è ' + espressione(p.a, p.b) + '. Il risultato esatto si può rappresentare in un byte senza segno?', o: ['Sì', 'No'], g: fuoriU ? 1 : 0, no: 'I valori ammessi vanno da 0 a 255. Il risultato esatto è ' + M(vera) + '.' } });
      lU = espressione(p.a, p.b) + ' = ' + M(vera) + (fuoriU ? ' → ' + r : '');
      P({ box: 3 }, 3, 'La lettura senza segno', fuoriU
        ? 'La ' + nome + ' esatta vale ' + M(vera) + ', fuori dall’intervallo da 0 a 255. Nel byte resta ' + r + ', che si ottiene ' + (sub ? 'aggiungendo 256.' : 'sottraendo 256.')
        : 'La ' + nome + ' esatta vale ' + vera + '. Il byte rappresenta questo valore senza segno.',
        { calc: lU, chiedi: { d: 'Con segno il calcolo è ' + espressione(S8(p.a), S8(p.b)) + '. Il risultato esatto è compreso fra −128 e 127?', o: ['Sì', 'No'], g: ovf ? 1 : 0, no: 'Il risultato esatto è ' + M(veraS) + '. Si confronti con entrambi i limiti.' } });
      fOvf = ovf;
      lS = espressione(S8(p.a), S8(p.b)) + ' = ' + M(veraS) + (ovf ? ' → ' + M(S8(r)) : '');
      P({ box: 4 }, 3, 'La lettura con segno', ovf
        ? 'La ' + nome + ' esatta vale ' + M(veraS) + ', fuori dall’intervallo da −128 a 127. Il byte vale ' + M(S8(r)) + ' con segno. Si ha overflow.'
        : 'La ' + nome + ' esatta vale ' + M(veraS) + '. Il byte la rappresenta anche con il peso −128 nella posizione più significativa.', { calc: lS });
      P({}, 3, 'Le due letture del byte ' + H(r),
        'Il byte contiene ' + somma.join('') + '. ' + (fuoriU
          ? (ovf ? 'Il risultato esatto è fuori intervallo in entrambe le letture.' : 'Solo la lettura con segno restituisce il risultato esatto.')
          : (ovf ? 'Solo la lettura senza segno restituisce il risultato esatto.' : 'Entrambe le letture restituiscono il rispettivo risultato esatto.')),
        { calc: 'riporto uscente: ' + (cout ? 'sì' : 'no') + ' · overflow: ' + (ovf ? 'sì' : 'no') });
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'Nella somma senza segno il riporto uscente vale 1 quando il totale supera 255. Per A − B il circuito somma A, i bit invertiti di B e 1. Qui il riporto uscente vale 1 quando A è maggiore o uguale a B senza segno.',
      'Nella lettura con segno si ha overflow se il risultato esatto esce dall’intervallo da −128 a 127. Il controllo si applica sia alla somma sia alla differenza.'
    ],
    errori: [
      ['Confondere riporto uscente e overflow.', 'Si tratta di due segnali distinti, legati a due letture diverse. Ciascuno può accendersi indipendentemente dall’altro.'],
      ['Cercare l’overflow fra addendi di segno diverso.', 'Nella somma l’overflow richiede bit di segno uguali per gli addendi. Nella differenza richiede bit di segno diversi per A e B.'],
      ['Cercare +128 su otto bit con segno.', 'Per sottrarre −128 il circuito inverte i bit di 10000000 e parte con riporto 1. Non occorre rappresentare +128 come intero con segno.']
    ],
    saFare: ['Calcolare somme e differenze di due byte trasferendo i riporti.', 'Riconoscere un riporto uscente e illustrarne il significato.', 'Riconoscere un overflow dai segni degli addendi e del risultato.'],
    esercizi: [
      { d: 'Su otto bit si calcola `0x7F + 0x01`. Quanto vale il byte ottenuto, letto con segno?', segnaposto: 'Un numero', giuste: ['-128', '−128'],
        ok: 'La somma è 10000000. Con segno vale −128: è il caso tipico di overflow.',
        diagnosi: [
          { se: ['128'], msg: '128 è la somma esatta e la lettura senza segno. Con segno il bit di sinistra ha peso −128.' },
          { se: ['127'], msg: 'Il primo addendo vale 127. Aggiungendo uno tutti i bit cambiano.' },
          { se: ['0'], msg: 'Zero sarebbe il risultato di 0xFF + 0x01. In questo caso il primo addendo è 01111111.' }
        ],
        altro: 'Il valore è diverso. Si sommino 01111111 e 00000001 colonna per colonna, e si legga poi il risultato con il peso −128.',
        indizi: ['Nella prima colonna a destra 1 + 1 dà 0 con riporto 1.', 'Il riporto risale sette colonne e si arresta nell’ottava.', 'Il risultato è 10000000.'],
        svolgimento: ['01111111 + 00000001: il riporto attraversa le sette colonne di destra.', 'Il risultato è 10000000, senza riporto uscente.', 'Con segno vale −128. La somma esatta, 128, era esterna all’intervallo.'] },
      { d: 'Su otto bit si calcola `0xF4 + 0x18`. Senza segno sono 244 e 24, con segno −12 e 24. Quali segnali si accendono?', guida: 'Si scelga la risposta.', o: [
        { t: 'Riporto uscente sì, overflow no', ok: true, fb: 'Senza segno 268 supera 255. Con segno −12 + 24 = 12 rientra nell’intervallo.' },
        { t: 'Riporto uscente no, overflow sì', fb: 'La somma senza segno è 268, oltre 255: il riporto esce. Gli addendi con segno hanno segni diversi, e l’overflow è quindi escluso.' },
        { t: 'Entrambi', fb: 'Gli addendi con segno sono uno negativo e uno positivo. La loro somma resta sempre nell’intervallo.' }] }
    ],
    sfida: ['lez04_04_fixed_width_add_sub', 'Somma e sottrazione a larghezza fissa']
  }
});
