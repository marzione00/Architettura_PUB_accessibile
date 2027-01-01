'use strict';
SL.unita365 = (() => {
  const D3 = (x) => x.toFixed(3).replace('.', ',');
  const P1 = (x) => (100 * x).toFixed(1).replace('.', ',') + '%';
  const rapporto = (a, b) => a + ' / ' + b + ((a * 1000) % b ? ' ≈ ' : ' = ') + D3(a / b);
  // Ogni gruppo ha tre istruzioni utili: nell'ordine L, U, I richiede tre nop, nell'ordine L, I, U due.
  const conti = (g, t) => { const n = 3 * g, A = n + 3 * g + 4, B = n + 2 * g + 4; return { n, A, B, TA: A * t, TB: B * t, risparmio: g * t, acc: A / B, cpiA: A / n, cpiB: B / n }; };
  // Le celle seguono le uscite effettive in W. Prima di I1 ci sono quattro cicli senza uscite.
  const strisce = (pre, g, o) => {
    const el = SL.el, c = conti(g, 1), passo = o.w / c.A, els = [];
    [[c.A, o.accesa1, 'L · U · I'], [c.B, o.accesa2, 'L · I · U']].forEach((R, r) => {
      const y = o.y + r * o.py;
      els.push(el.nota(pre + 'n' + r, o.xn, y + o.h / 2 - 8, R[2], 'mono minuta', R[1] ? 'att' : ''));
      const gruppo = r ? ['L', 'I', 'nop', 'nop', 'U'] : ['L', 'nop', 'nop', 'nop', 'U', 'I'];
      for (let i = 0; i < R[0]; i++) {
        const uscita = i < 4 ? null : gruppo[(i - 4) % gruppo.length];
        const st = !R[1] ? 'off' : i < 4 ? 'att' : uscita === 'nop' ? 'err' : 'on';
        els.push(el.cella(pre + r + '_' + i, o.x + i * passo, y, passo - 3, o.h, '', st));
      }
      if (R[1] && SL.descrivi) els.push({ id: pre + 'ordine' + r, t: 'testo', txt: R[2] + '. Quattro cicli senza uscite. Dal ciclo 5 in W si ripete ' + g + ' volte la sequenza ' + gruppo.join(', ') + '. In tutto ' + (g * (r ? 2 : 3)) + ' nop.' });
      if (R[1]) els.push(el.nota(pre + 'c' + r, o.x + R[0] * passo + 8, y + o.h / 2 - 8, R[0] + ' cicli', 'mono minuta'));
    });
    return els;
  };
  return { D3, P1, rapporto, conti, strisce };
})();
SL.registra('3.6.5', {
  titolo: 'Misurare e spiegare le prestazioni',
  obiettivo: 'Obiettivo: calcolare il tempo e il costo medio per istruzione utile prima e dopo un riordino, distinguendo il tempo risparmiato dall’accelerazione.',
  concetti: [['clock', 'Dai cicli al tempo'], ['bilancio', 'Il CPI per istruzione utile'], ['lente', 'Risparmio e accelerazione']],
  filigrana: ['bilancio', 'clock', 'lente'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 3.6.4', t: 'Due ordini', d: 'L’ordine L, U, I richiede tre nop per gruppo. L’ordine L, I, U ne richiede due.' },
      { sim: 'bilancio', da: 'Dall’unità 3.5.4', t: 'Il CPI misurato', d: 'Per misurare il costo medio di un’istruzione utile si divide il totale dei cicli, attese comprese, per il numero di istruzioni utili.' },
      { sim: 'clock', da: 'Dall’unità 2.1.4', t: 'Il tempo di un programma', d: 'Il numero di cicli moltiplicato per il periodo di clock.' }
    ],
    domanda: { d: 'Un programma occupa 20 cicli con un periodo di 50 ps. Quanto dura?', o: [
      { t: '1000 ps', ok: true, fb: 'Venti cicli da 50 ps ciascuno: 20 × 50 = 1000 ps.' },
      { t: '70 ps', fb: 'I cicli vanno moltiplicati per il periodo: la loro somma unirebbe grandezze diverse.' },
      { t: '2,5 ps', fb: 'Il periodo misura già la durata di un ciclo. Venti cicli durano venti volte tanto.' }
    ] }
  },
  idea: {
    titolo: 'Quanto tempo fa risparmiare una nop in meno per gruppo',
    termini: ['accelerazione'],
    testo: [
      'Il riordino di L, U, I in L, I, U elimina una `nop` per gruppo. Si confrontano due tratti che partono dalla pipeline vuota ed eseguono ciascuno g gruppi consecutivi. Il periodo di clock è uguale nelle due esecuzioni.',
      'Nei primi quattro cicli nessuna istruzione raggiunge W. Dal quinto ciclo la pipeline completa un’istruzione per ciclo, comprese le `nop`. Nell’ordine iniziale i cicli sono 4 + 3g + 3g = 4 + 6g. Dopo il riordino sono 4 + 3g + 2g = 4 + 5g. Con quattro gruppi si passa da 28 a 24 cicli.',
      'Il CPI per istruzione utile permette di confrontare le due versioni sullo stesso lavoro. Si dividono i cicli per 3g, qui 12. Il costo scende da 28 / 12 ≈ 2,333 a 24 / 12 = 2 cicli per istruzione utile. Il CPI per istruzione eseguita, definito in 2.1.4, includerebbe anche le `nop` al denominatore. Si otterrebbero 28 / 24 e 24 / 20.',
      { fig: 'scena', w: 720, h: 110, titolo: 'Quattro gruppi, prima e dopo il riordino', nota: 'Dopo il riempimento, ciascuna casella rappresenta l’istruzione in W. Dal ciclo 5 si ripete L, nop, nop, nop, U, I nella prima riga e L, I, nop, nop, U nella seconda.', els: SL.unita365.strisce('g', 4, { x: 110, xn: 10, y: 8, w: 520, h: 30, py: 44, accesa1: true, accesa2: true }) },
      'Con un periodo di 65 ps le due esecuzioni durano 28 × 65 = 1820 ps e 24 × 65 = 1560 ps. Si risparmiano 260 ps, circa il 14,3% del tempo iniziale. L’[[accelerazione]] è il rapporto fra il tempo iniziale e quello dopo il riordino. Vale 1820 / 1560 = 7 / 6 ≈ 1,167.',
      'A parità di periodo T il risparmio è g × T. Se g raddoppia, raddoppia anche il tempo risparmiato. Nell’accelerazione (6g + 4) / (5g + 4) il periodo si semplifica. Dividendo numeratore e denominatore per g si ottiene (6 + 4 / g) / (5 + 4 / g). Al crescere di g il rapporto tende a 6 / 5 = 1,2.'
    ]
  },
  esperimento: {
    faremo: [
      'Le due strisce mostrano in quale ciclo ogni istruzione raggiunge W. I controlli fissano il numero di gruppi e il periodo di clock.',
      'Si raddoppi il numero di gruppi tenendo fisso il periodo. Si confrontino il tempo risparmiato e l’accelerazione. Cambiando solo il periodo si può verificare quale rapporto rimane costante.'
    ],
    vedrai: [
      ['clock', 'Le due strisce', 'Ogni casella rappresenta un ciclo. Le uscite delle nop sono segnalate nelle posizioni che occupano in W.'],
      ['bilancio', 'Tempi e risparmio', 'I primi tre riquadri mostrano le due durate e la loro differenza.'],
      ['lente', 'CPI e accelerazione', 'Gli ultimi tre confrontano il costo per istruzione utile e il rapporto fra i tempi.']
    ]
  },
  lab: {
    titolo: 'Prima e dopo il riordino',
    scena: { w: 860, h: 268 },
    atti: ['Il programma', 'I cicli', 'I tempi', 'I rapporti'],
    controlli: [
      { id: 'g', tipo: 'scelta', eti: 'Gruppi', opzioni: [[2, '2'], [4, '4'], [8, '8']], valore: 4 },
      { id: 't', tipo: 'scelta', eti: 'Periodo di clock', opzioni: [[50, '50 ps'], [65, '65 ps'], [80, '80 ps']], valore: 65 }
    ],
    nota: 'Il periodo è comune alle due esecuzioni. Il CPI per istruzione utile e l’accelerazione sono espressi al millesimo, la percentuale al decimo.',
    previsione: {
      domanda: (p) => 'Un programma ripete ' + p.g + ' volte il gruppo L, U, I, con un periodo di ' + p.t + ' ps. Riordinato in L, I, U, quanto tempo risparmia?',
      opzioni: (p) => Array.from(new Set([p.t, p.g * p.t, 4 * p.t, 2 * p.g * p.t])).sort((a, b) => a - b).map((v) => [v, v + ' ps'])
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + ' ps. Il riordino risparmia ' + esito + ' ps. ' + (pred === esito ? 'Previsione corretta.' : pred === p.t ? 'Il riordino sostituisce una nop per ogni gruppo, e i gruppi sono ' + p.g + '.' : 'Il risparmio è di un ciclo per gruppo: ' + p.g + ' cicli da ' + p.t + ' ps.'),
    costruisci(p) {
      const el = SL.el, U = SL.unita365, D3 = U.D3, passi = [], g = p.g, t = p.t, c = U.conti(g, t);
      const quadro = (f) => {
        const els = [el.nota('t0', 20, 0, 'CICLI DI CLOCK', 'mono')];
        U.strisce('s', g, { x: 130, xn: 20, y: 24, w: 610, h: 26, py: 36, accesa1: f >= 1, accesa2: f >= 2 }).forEach((e) => els.push(e));
        const B = (id, k, r, eti, txt, da, forte) => el.box(id, 20 + k * 278, 108 + r * 76, 264, 64, eti, f >= da ? txt : '·', f === da ? (forte || 'att') : f > da ? 'on' : '', { cls: 'stretta' });
        els.push(B('b1', 0, 0, 'tempo di L, U, I', c.A + ' × ' + t + ' = ' + c.TA + ' ps', 3), B('b2', 1, 0, 'tempo di L, I, U', c.B + ' × ' + t + ' = ' + c.TB + ' ps', 3), B('b3', 2, 0, 'risparmio', g + ' × ' + t + ' = ' + c.risparmio + ' ps', 4),
          B('b4', 0, 1, 'CPI utile · L, U, I', U.rapporto(c.A, c.n), 5), B('b5', 1, 1, 'CPI utile · L, I, U', U.rapporto(c.B, c.n), 5), B('b6', 2, 1, 'accelerazione', U.rapporto(c.TA, c.TB), 6));
        return els;
      };
      const hud = (f) => [['Gruppi', String(g), 'a'], ['Risparmio', f >= 4 ? c.risparmio + ' ps' : '·'], ['Accelerazione', f >= 6 ? D3(c.acc) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Il programma', 'Il programma ripete ' + g + ' volte il gruppo L, U, I. L legge una parola, U la usa e I è indipendente. Anche dopo lo spostamento di I fra L e U restano ' + c.n + ' istruzioni utili. Il periodo di clock è ' + t + ' ps in entrambi i casi.',
        { chiedi: { d: 'Quante nop contiene la versione L, U, I con ' + g + ' gruppi?', o: [3, 2 * g, 3 * g].map(String), g: 2, no: 'Ogni gruppo richiede tre nop, per un totale di ' + (3 * g) + '.' } });
      P(1, 1, 'I cicli di L, U, I', 'Nei cicli da 1 a 4 W è vuoto. Dal ciclo 5 si ripete la sequenza L, `nop`, `nop`, `nop`, U, I. Le ' + c.n + ' istruzioni utili e le ' + (3 * g) + ' `nop` portano il totale a ' + c.A + ' cicli.', { calc: '4 + ' + c.n + ' + ' + (3 * g) + ' = ' + c.A + ' cicli' });
      P(2, 1, 'I cicli di L, I, U', 'Dopo i quattro cicli di riempimento si ripete la sequenza L, I, `nop`, `nop`, U. Le `nop` scendono a ' + (2 * g) + '. L’ultima somma termina al ciclo ' + c.B + ', con un anticipo di ' + g + ' cicli sul programma iniziale.', { calc: '4 + ' + c.n + ' + ' + (2 * g) + ' = ' + c.B + ' cicli' });
      P(3, 2, 'I tempi', 'Ogni ciclo dura ' + t + ' ps. La versione originale impiega ' + c.A + ' × ' + t + ' = ' + c.TA + ' ps. Quella riordinata ' + c.B + ' × ' + t + ' = ' + c.TB + ' ps.', { calc: c.TA + ' ps e ' + c.TB + ' ps' });
      P(4, 2, 'Il risparmio', 'La differenza fra i tempi è ' + c.TA + ' − ' + c.TB + ' = ' + c.risparmio + ' ps. Dividendo per il tempo iniziale di ' + c.TA + ' ps si ottiene una riduzione del ' + U.P1(c.risparmio / c.TA) + '.', { calc: 'risparmio = ' + g + ' × ' + t + ' = ' + c.risparmio + ' ps', esito: ['risparmio ' + c.risparmio + ' ps', 'si'],
        chiedi: { d: 'L’accelerazione è un rapporto fra i due tempi. Quale tempo è il dividendo?', o: ['Quello della versione originale', 'Quello della versione riordinata'], g: 0, no: 'L’accelerazione divide il tempo originale per il tempo migliorato. Un miglioramento dà un valore maggiore di 1.' } });
      P(5, 3, 'Il CPI per istruzione utile', 'Entrambe le versioni eseguono ' + c.n + ' istruzioni utili. Le `nop` contribuiscono ai cicli totali. Dividendo per le sole istruzioni utili si ottengono ' + U.rapporto(c.A, c.n) + ' cicli prima del riordino e ' + U.rapporto(c.B, c.n) + ' dopo.', { calc: 'CPI per istruzione utile: ' + D3(c.cpiA) + ' e ' + D3(c.cpiB) });
      P(6, 3, 'L’accelerazione', 'Il rapporto fra i tempi è ' + U.rapporto(c.TA, c.TB) + '. Poiché ogni ciclo dura ' + t + ' ps in entrambe le versioni, si può dividere direttamente il numero di cicli iniziale per quello finale.', { calc: 'accelerazione = ' + U.rapporto(c.A, c.B), esito: ['accelerazione ' + D3(c.acc), 'si'] });
      P(7, 3, 'L’effetto della lunghezza', 'Con ' + (2 * g) + ' gruppi anziché ' + g + ' il risparmio salirebbe da ' + c.risparmio + ' a ' + (2 * c.risparmio) + ' ps. L’accelerazione passerebbe da ' + D3(c.acc) + ' a ' + D3(U.conti(2 * g, t).acc) + '. Il peso dei quattro cicli iniziali diminuisce al crescere del numero di gruppi.', { calc: 'limite: 6 / 5 = 1,2', esito: ['risparmio ' + c.risparmio + ' ps · accelerazione ' + D3(c.acc), 'si'] });
      return { passi, esito: c.risparmio };
    }
  },
  bilancio: {
    regola: [
      'Il tempo si ottiene moltiplicando i cicli per il periodo. Il CPI per istruzione utile divide i cicli totali per il numero di istruzioni utili. L’accelerazione divide il tempo iniziale per quello finale.',
      'Il riordino di L, U, I in L, I, U risparmia una nop, cioè un periodo, per gruppo. L’accelerazione dipende anche dai 4 cicli di riempimento, e nei programmi lunghi si avvicina a 6 / 5.'
    ],
    errori: [
      ['Confondere il risparmio con l’accelerazione.', 'Il risparmio è una differenza di tempi, in picosecondi. L’accelerazione è un rapporto, privo di unità.'],
      ['Calcolare l’accelerazione con il rapporto invertito.', 'Il tempo originale è il dividendo, quello migliorato il divisore. Un miglioramento dà un valore maggiore di 1.'],
      ['Attendersi che l’accelerazione raddoppi con il programma.', 'Raddoppiando i gruppi raddoppia il risparmio. L’accelerazione varia di poco, poiché cresce anche il tempo di partenza.']
    ],
    saFare: ['Convertire i cicli in tempo.', 'Calcolare il CPI per istruzione utile delle due versioni.', 'Calcolare risparmio e accelerazione, e distinguerli.'],
    esercizi: [
      { d: 'Un programma ripete 6 volte il gruppo L, U, I, con tre nop per gruppo, a partire dalla pipeline vuota e con un periodo di 50 ps. Quanto dura, in picosecondi?', segnaposto: 'ps senza separatori di migliaia', giuste: ['2000', '2000ps'],
        ok: 'I cicli sono 18 + 18 + 4 = 40, e il tempo 40 × 50 = 2000 ps.',
        diagnosi: [
          { se: ['1700', '1.700', '1700ps'], msg: 'Questo è il tempo della versione riordinata, con due nop per gruppo.' },
          { se: ['40'], msg: 'Questi sono i cicli. Il tempo si ottiene moltiplicandoli per il periodo.' },
          { se: ['1100', '1.100', '1100ps'], msg: 'Mancano le 18 nop.' },
          { se: ['1800', '1.800', '1800ps'], msg: 'Mancano i 4 cicli di riempimento.' }
        ],
        altro: 'Si contino i cicli, comprese le nop e il riempimento, poi si moltiplichi per il periodo.',
        indizi: ['Le istruzioni utili sono 6 × 3 = 18, e le nop 6 × 3 = 18.', 'I cicli sono 18 + 18 + 4 = 40.', '40 × 50.'],
        svolgimento: ['Istruzioni utili: 18. nop: 18.', 'Cicli: 18 + 18 + 4 = 40.', 'Tempo: 40 × 50 = 2000 ps.'] },
      { d: 'A parità di periodo (50 ps), il riordino riduce i cicli da 40 a 34. Quanto vale l’accelerazione? Si arrotondi al millesimo.', segnaposto: 'Un numero con la virgola', giuste: ['1.176'],
        ok: 'Con lo stesso periodo basta il rapporto fra i cicli. Si ottiene 40 / 34 = 1,176470… ≈ 1,176.',
        diagnosi: [
          { se: ['1.18', '1.180'], msg: '1,18 è il valore al centesimo. Per il millesimo occorre conservare tre cifre decimali.' },
          { se: ['1.1765', '1.177'], msg: 'La quarta cifra di 1,176470… è 4. Si arrotonda una sola volta a partire dal rapporto esatto.' },
          { se: ['0.85', '0.850'], msg: '34 / 40 dà 0,85. Per l’accelerazione si divide il tempo iniziale per quello finale.' },
          { se: ['300', '300ps'], msg: 'Questo è il risparmio in picosecondi. L’accelerazione è un rapporto fra i due tempi.' },
          { se: ['6', 'sei'], msg: 'Questa è la differenza in cicli. L’accelerazione è un rapporto.' }
        ],
        altro: 'Si dividano i cicli della versione originale per quelli della versione riordinata.',
        indizi: ['L’accelerazione è il tempo originale diviso per il tempo migliorato.', 'Con il medesimo periodo è sufficiente il rapporto fra i cicli.', '40 / 34.'],
        svolgimento: ['Tempo originale: 40 × 50 = 2000 ps.', 'Tempo riordinato: 34 × 50 = 1700 ps.', 'Accelerazione: 2000 / 1700 ≈ 1,176.'] },
      { d: 'A periodo costante, raddoppiando il numero di gruppi, come variano il risparmio di tempo e l’accelerazione?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il risparmio raddoppia, l’accelerazione aumenta di poco', ok: true, fb: 'Il risparmio è di un periodo per gruppo. L’accelerazione è un rapporto, e si avvicina lentamente a 6 / 5.' },
        { t: 'Raddoppiano entrambi', fb: 'L’accelerazione è un rapporto fra due tempi che crescono insieme, e resta sotto 6 / 5.' },
        { t: 'Restano uguali entrambi', fb: 'Ogni gruppo aggiuntivo contiene un’ulteriore nop da sostituire, e il risparmio cresce.' }] }
    ],
    sfida: ['cslez3_6_05_random_assembly', 'Trasferimenti tra stadi e bolle']
  }
});
