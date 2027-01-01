'use strict';
SL.unita461 = (() => {
  const LIV = {
    r0: { nome: 'RAID 0', cap: 8, calc: '4 × 2 = 8 TB', dischi: ['blocco A', 'blocco B', 'blocco C', 'blocco D'], ok: g => g.length === 0, come: 'I blocchi sono distribuiti sui quattro dischi, senza alcuna copia.' },
    r1: { nome: 'RAID 1', cap: 2, calc: '1 × 2 = 2 TB', dischi: ['tutto il volume', 'tutto il volume', 'tutto il volume', 'tutto il volume'], ok: g => g.length < 4, come: 'Ogni disco contiene una copia completa del volume.' },
    r10: { nome: 'RAID 10', cap: 4, calc: '2 × 2 = 4 TB', dischi: ['copia di A', 'copia di A', 'copia di B', 'copia di B'], ok: (g) => !(g.includes(0) && g.includes(1)) && !(g.includes(2) && g.includes(3)), come: 'Il controller distribuisce i blocchi fra due coppie a specchio. I dischi 0 e 1 conservano le copie di A, i dischi 2 e 3 quelle di B.' },
    r5: { nome: 'RAID 5', cap: 6, calc: '(4 − 1) × 2 = 6 TB', dischi: ['blocco A', 'blocco B', 'blocco C', 'parità P'], ok: (g) => g.length <= 1, come: 'Ogni striscia contiene tre blocchi di dati e un blocco di parità, che da una striscia all’altra cambia disco.' },
    r6: { nome: 'RAID 6', cap: 4, calc: '(4 − 2) × 2 = 4 TB', dischi: ['blocco A', 'blocco B', 'parità P', 'parità Q'], ok: (g) => g.length <= 2, come: 'Ogni striscia contiene due blocchi di dati e due blocchi di parità, calcolati con due relazioni indipendenti.' }
  };
  const GUASTI = { g0: [0], g3: [3], g01: [0, 1], g02: [0, 2], g03: [0, 3], g12: [1, 2], g13: [1, 3], g23: [2, 3] };
  const elenco = g => g.length === 1 ? 'il disco ' + g[0] : 'i dischi ' + g.join(' e ');
  // fase: 0 l'organizzazione · 1 la capacità · 2 i guasti · 3 la leggibilità · 4 la ricostruzione (RAID 5)
  const quadro = (pre, p, f, o) => {
    const el = SL.el, L = LIV[p.liv], g = GUASTI[p.g], ok = L.ok(g), els = [], w = (o.w - 3 * o.gap) / 4;
    for (let k = 0; k < 4; k++) {
      const rotto = f >= 2 && g.includes(k);
      const et = 'disco ' + k + (p.liv === 'r10' ? ' · coppia ' + (k < 2 ? 1 : 2) : '');
      els.push(el.box(pre + 'd' + k, o.x + k * (w + o.gap), o.y, w, o.h, et, rotto ? 'guasto' : L.dischi[k], rotto ? 'err' : f === 0 ? 'att' : 'on', { cls: 'stretta' }));
    }
    [['capacità grezza', '8 TB', 1], ['capacità utile', f >= 1 ? L.cap + ' TB' : '·', 1], ['dischi superstiti', f >= 2 ? String(4 - g.length) : '·', 2], ['lettura integrale', f >= 3 ? (ok ? 'sì' : 'no') : '·', 3]].forEach((r, k) => els.push(el.box(pre + 'q' + k, o.x + k * (w + o.gap), o.y + o.h + 20, w, o.h, r[0], r[1], f >= 3 && k === 3 ? (ok ? 'att' : 'err') : f === r[2] ? 'att' : f > r[2] ? 'on' : '', { cls: 'stretta' })));
    return els;
  };
  // tabella riassuntiva per la figura dell'idea
  const tabella = (pre, x, y) => {
    const el = SL.el, els = [], R = [['r0', 'nessun guasto'], ['r1', 'fino a 3 guasti'], ['r10', '1 guasto per coppia'], ['r5', '1 guasto qualsiasi'], ['r6', '2 guasti qualsiasi']], T = { r0: ['A', 'B', 'C', 'D'], r1: ['A', 'A', 'A', 'A'], r10: ['A', 'A', 'B', 'B'], r5: ['A', 'B', 'C', 'P'], r6: ['A', 'B', 'P', 'Q'] };
    els.push(el.nota(pre + 'h0', x + 100, y, 'disco 0', 'mono'), el.nota(pre + 'h1', x + 174, y, 'disco 1', 'mono'), el.nota(pre + 'h2', x + 248, y, 'disco 2', 'mono'), el.nota(pre + 'h3', x + 322, y, 'disco 3', 'mono'), el.nota(pre + 'h4', x + 408, y, 'utile', 'mono'), el.nota(pre + 'h5', x + 494, y, 'sopporta', 'mono'));
    R.forEach((r, j) => { const yy = y + 24 + j * 38; els.push(el.nota(pre + 'n' + j, x, yy + 8, LIV[r[0]].nome, 'mono'));
      T[r[0]].forEach((t, k) => els.push(el.cella(pre + j + 'c' + k, x + 100 + k * 74, yy, 70, 32, t, t === 'P' || t === 'Q' ? 'zero' : 'on', { piccola: true })));
      els.push(el.cella(pre + j + 'u', x + 408, yy, 74, 32, LIV[r[0]].cap + ' TB', 'att', { piccola: true }), el.nota(pre + j + 's', x + 494, yy + 8, r[1], 'mono')); });
    return els;
  };
  return { LIV, GUASTI, elenco, quadro, tabella };
})();
SL.registra('4.6.1', {
  titolo: 'Ridondanza, modelli di guasto e RAID',
  obiettivo: 'Obiettivo: calcolare la capacità utile di un volume RAID e stabilire se tutti i dati restano leggibili dopo i guasti indicati.',
  concetti: [['raid', 'Più dischi, un solo volume'], ['disco', 'Copie e parità'], ['scudo', 'Quali guasti si possono tollerare']],
  filigrana: ['raid', 'disco', 'scudo'],
  richiami: {
    carte: [
      { sim: 'disco', da: 'Dall’unità 4.5.2', t: 'Il blocco logico', d: 'Il disco si presenta come una sequenza di blocchi numerati.' },
      { sim: 'gate', da: 'Dall’unità 1.5.1', t: 'XOR', d: 'Dà 1 quando i due bit sono diversi, 0 quando sono uguali.' },
      { sim: 'storage', da: 'Dall’unità 0.1', t: 'La memoria di massa', d: 'Conserva i dati anche senza alimentazione. Se il dispositivo si guasta, i dati possono diventare inaccessibili.' }
    ],
    domanda: { d: 'Prima di proseguire: quanto vale 1 XOR 1?', o: [
      { t: '0', ok: true, fb: 'I due bit sono uguali e XOR dà 0.' },
      { t: '1', fb: 'XOR dà 1 soltanto quando i due bit sono diversi.' },
      { t: '2', fb: 'XOR restituisce un solo bit, che può valere 0 o 1.' }
    ] }
  },
  idea: {
    titolo: 'Quali dati restano leggibili dopo un guasto',
    termini: ['volume', 'raid', 'specchio', 'striscia di blocchi', 'blocco di parità'],
    testo: [
      'Un server può continuare a rispondere anche se uno dei suoi dischi si guasta. L’affidabilità di un disco è la probabilità che funzioni senza guasti per un intervallo assegnato. La disponibilità del servizio si può invece misurare come frazione del tempo in cui il server è in grado di rispondere.',
      'Il tempo medio al guasto di un disco si indica con MTTF, da «mean time to failure». Nell’esempio della dispensa ogni disco ha un MTTF di 50 000 ore. Si assumono guasti indipendenti e un tasso di guasto costante e uguale per tutti i dischi. Fino al primo guasto i tassi dei singoli dischi si sommano. Con 50 dischi il tempo medio fino al primo guasto scende a 50 000 ÷ 50 = 1000 ore, circa 42 giorni. Per stabilire se il servizio si interrompe occorre sapere dove si trovano i dati.',
      'Con un [[raid|RAID]] più dischi si presentano al sistema come un solo [[volume]] di blocchi numerati. Il controller distribuisce i dati e, nei livelli che prevedono ridondanza, conserva copie o informazioni per ricostruirli. Nel modello un guasto rende illeggibile un intero disco. Il controller sa quale disco manca e può leggere senza errori i blocchi aggiornati degli altri dischi.',
      'Quattro dischi da 2 TB offrono in tutto 8 TB. In RAID 0 i blocchi consecutivi sono distribuiti a turno sui dischi. Questa disposizione, detta «striping», consente accessi in parallelo e lascia tutti gli 8 TB ai dati. Ogni blocco ha una sola copia, quindi già al primo guasto il volume è incompleto.',
      'In RAID 1 i dischi formano uno [[specchio]]. La dispensa considera uno specchio a due dischi e il laboratorio estende il confronto a quattro copie complete. La capacità utile resta quella di un disco, qui 2 TB, e basta un disco integro per leggere tutto il volume. Nello schema RAID 10 del corso servono almeno due coppie, quindi quattro dischi. I dischi 0 e 1 formano uno specchio e i dischi 2 e 3 ne formano un altro. I blocchi vengono distribuiti fra i due specchi, per un totale di 4 TB. Ogni coppia deve conservare almeno una copia.',
      'In RAID 5 una [[striscia di blocchi|striscia]] comprende un blocco per disco. Il livello richiede almeno tre dischi, due per i dati e uno per la parità di quella striscia. Su quattro dischi, tre blocchi contengono dati e il quarto è un [[blocco di parità]]. La parità cambia disco da una striscia all’altra e occupa in tutto l’equivalente di un disco. Restano (4 − 1) × 2 = 6 TB per i dati.',
      'Per calcolare la parità P si applica lo XOR bit per bit ai blocchi A, B e C. Se manca A, il controller calcola P XOR B XOR C. I contributi di B e C compaiono due volte e si annullano, lasciando A. Se manca P, i dati sono già leggibili. Con due blocchi mancanti lo stesso valore di parità è compatibile con più coppie di valori.',
      'RAID 6 riserva in ogni striscia due blocchi, P e Q, a due relazioni indipendenti fra i dati. Queste relazioni permettono di ricostruire due blocchi mancanti. Su quattro dischi da 2 TB la capacità utile è (4 − 2) × 2 = 4 TB.',
      { fig: 'scena', w: 720, h: 222, titolo: 'Come si distribuiscono i blocchi su quattro dischi da 2 TB', nota: 'Lettere uguali nella stessa riga indicano copie dello stesso blocco. P e Q indicano le parità. Per RAID 5 e RAID 6 è rappresentata una sola striscia.', els: SL.unita461.tabella('g', 20, 0) },
      'Con i quattro dischi della figura RAID 10 e RAID 6 offrono entrambi 4 TB utili. Se si guastano i dischi 0 e 1, RAID 10 perde entrambe le copie di A, mentre RAID 6 ricostruisce i dati. Se si guastano 0 e 2, anche in RAID 10 tutti i dati restano disponibili. In ciascuna coppia funziona ancora un disco.'
    ]
  },
  esperimento: {
    faremo: [
      'Quattro dischi da 2 TB formano un volume. La previsione riguarda la possibilità di leggerlo per intero dopo il guasto di uno o due dischi.',
      'In RAID 10 si confrontino prima i guasti di 0 e 1 con quelli di 0 e 2, poi le altre quattro coppie possibili. In RAID 5 si può verificare come cambia la lettura della striscia quando manca il disco 3 invece del disco 0.'
    ],
    vedrai: [
      ['raid', 'I quattro dischi', 'Per ciascun disco la figura indica il contenuto iniziale e segnala eventuali guasti.'],
      ['tabella', 'Il bilancio', 'La capacità utile si calcola alla configurazione del volume. Dopo il guasto si controlla se tutti i blocchi sono ancora leggibili.']
    ]
  },
  lab: {
    titolo: 'Il volume dopo un guasto',
    scena: { w: 860, h: 172 },
    atti: ['L’organizzazione', 'I guasti', 'L’esito'],
    controlli: [
      { id: 'liv', tipo: 'scelta', eti: 'Livello', opzioni: [['r0', 'RAID 0'], ['r1', 'RAID 1'], ['r10', 'RAID 10'], ['r5', 'RAID 5'], ['r6', 'RAID 6']], valore: 'r5' },
      { id: 'g', tipo: 'scelta', eti: 'Dischi guasti', opzioni: Object.entries(SL.unita461.GUASTI).map(([k, g]) => [k, (g.length === 1 ? 'solo ' : '') + SL.unita461.elenco(g)]), valore: 'g0' }
    ],
    nota: 'I dischi indicati si guastano prima di qualsiasi riparazione. Tutti gli altri dischi restano integri. Per RAID 5 il quinto passo mostra il calcolo sulla striscia rappresentata.',
    previsione: {
      domanda: p => {
        const U = SL.unita461, g = U.GUASTI[p.g];
        const schema = p.liv === 'r10' ? ' Le coppie sono (0, 1) e (2, 3).' : p.liv === 'r1' ? ' Ogni disco contiene tutto il volume.' : '';
        return 'Quattro dischi da 2 TB formano un volume ' + U.LIV[p.liv].nome + '.' + schema + (g.length === 1 ? ' Si guasta ' : ' Si guastano ') + U.elenco(g) + '. Il volume resta leggibile per intero?';
      },
      opzioni: () => [['si', 'Sì, per intero'], ['no', 'No, alcuni blocchi mancano']]
    },
    confronto: (pred, esito, p) => {
      const motivo = {
        r0: 'Ogni blocco ha una sola copia.',
        r1: 'Ogni disco rimasto contiene tutti i blocchi.',
        r10: 'Per leggere tutti i blocchi occorre almeno un disco funzionante in ciascuna coppia.',
        r5: 'Una parità consente di ricostruire un solo blocco per striscia.',
        r6: 'Le due parità consentono di ricostruire fino a due blocchi per striscia.'
      };
      return (pred === esito ? 'Previsione corretta. ' : 'Previsione da rivedere. ') + (esito === 'si' ? 'Il volume è leggibile per intero. ' : 'Il volume è incompleto. ') + motivo[p.liv];
    },
    costruisci(p) {
      const U = SL.unita461, L = U.LIV[p.liv], g = U.GUASTI[p.g], ok = L.ok(g), passi = [], uno = g.length === 1;
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 6, w: 820, gap: 12, h: 58 });
      const hud = (f) => [['Livello', L.nome, 'a'], ['Capacità utile', f >= 1 ? L.cap + ' TB' : '·'], ['Leggibile', f >= 3 ? (ok ? 'sì' : 'no') : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));
      const rimasti = [0, 1, 2, 3].filter(k => !g.includes(k));
      const coppia = k => rimasti.filter(d => Math.floor(d / 2) === k);
      const superstiti = k => {
        const a = coppia(k);
        return 'Nella coppia ' + (k + 1) + (a.length === 0 ? ' mancano entrambe le copie di ' + (k ? 'B' : 'A') : a.length === 1 ? ' resta il disco ' + a[0] : ' funzionano entrambi i dischi') + '.';
      };
      const PERCHE = {
        r0: (uno ? 'Manca il blocco ' : 'Mancano i blocchi ') + g.map(k => 'ABCD'[k]).join(' e ') + '. Ogni blocco era presente su un solo disco.',
        r1: 'Ciascuno dei ' + rimasti.length + ' dischi rimasti contiene tutti i blocchi del volume.',
        r10: superstiti(0) + ' ' + superstiti(1),
        r5: uno ? 'In ciascuna striscia manca un solo blocco. Se contiene dati, lo si ricava dagli altri tre. Se contiene la parità, i dati sono tutti presenti.' : 'In ciascuna striscia mancano due blocchi. Una sola relazione di parità lascia più ricostruzioni possibili.',
        r6: uno ? 'Un guasto lascia ancora un margine di protezione. RAID 6 tollera anche un secondo guasto.' : 'Le due relazioni indipendenti permettono di ricostruire entrambi i blocchi mancanti in ciascuna striscia.'
      };

      P(0, 0, 'Quattro dischi, un volume', L.come + ' La figura mostra un esempio della disposizione dei blocchi.', {});
      P(1, 0, 'La capacità utile', 'La capacità grezza è 4 × 2 = 8 TB. ' + (p.liv === 'r0' ? 'Tutto lo spazio è disponibile per i dati.' : p.liv === 'r1' ? 'I quattro dischi hanno lo stesso contenuto.' : p.liv === 'r10' ? 'Le due coppie offrono 2 TB ciascuna.' : p.liv === 'r5' ? 'La parità occupa l’equivalente di un disco.' : 'Le due parità occupano l’equivalente di due dischi.') + ' La capacità utile è di ' + L.cap + ' TB.', { calc: L.calc });
      const domanda = p.liv === 'r10'
        ? { d: 'Quante coppie conservano almeno una copia dei propri blocchi?', o: ['Una', 'Due'], g: ok ? 1 : 0, no: 'Si controlli separatamente se resta un disco fra 0 e 1 e se ne resta uno fra 2 e 3.' }
        : p.liv === 'r5' || p.liv === 'r6'
          ? { d: 'Quanti blocchi mancano nella striscia, contando anche le parità?', o: ['Uno', 'Due', 'Nessuno'], g: uno ? 0 : 1, no: 'Ogni disco guasto sottrae un blocco a ogni striscia.' }
          : { d: 'Quante copie del blocco A restano leggibili?', o: ['0', '1', '2', '3'], g: p.liv === 'r1' ? rimasti.length : Number(rimasti.includes(0)), no: L.come };
      P(2, 1, uno ? 'Un guasto' : 'Due guasti', (uno ? 'Si guasta ' : 'Si guastano ') + U.elenco(g) + '. Restano in funzione i dischi ' + rimasti.slice(0, -1).join(', ') + ' e ' + rimasti[rimasti.length - 1] + '.', { calc: '4 − ' + g.length + ' = ' + rimasti.length + ' dischi', chiedi: domanda });
      P(3, 2, ok ? 'Il volume resta leggibile' : 'Il volume è incompleto', PERCHE[p.liv] + (ok ? ' Il controller può ancora servire le richieste per tutti i blocchi.' : ' I soli dischi rimasti non bastano a ricostruire il volume.'), { esito: [ok ? 'leggibile per intero' : 'blocchi mancanti', ok ? 'si' : 'no'] });
      if (p.liv === 'r5') {
        const parita = g.includes(3);
        const byte = parita ? 'A = 0x15, B = 0x31 e C = 0x42' : 'B = 0x31, C = 0x42 e P = 0x66';
        const calcolo = parita ? '0x15 XOR 0x31 XOR 0x42 = 0x66' : '0x66 XOR 0x31 XOR 0x42 = 0x15';
        const manca = g.map(k => 'ABCP'[k]).join(' e ');
        const testo = uno ? 'Nella striscia mostrata manca ' + manca + '. Per la stessa posizione nei tre blocchi rimasti si leggono ' + byte + '. ' + (parita ? 'I dati si leggono direttamente. Lo XOR restituisce il byte di parità P = 0x66.' : 'Lo XOR restituisce il byte A = 0x15 anche se il disco 0 è ancora guasto.')
          : 'Nella striscia mostrata mancano ' + manca + '. ' + (parita ? 'Senza P manca anche il valore con cui ricavare il dato perduto.' : 'Lo XOR fra P e il blocco di dati rimasto restituisce solo lo XOR dei due blocchi mancanti. Per esempio, 0 XOR 1 e 1 XOR 0 danno entrambi 1.');
        P(4, 2, uno ? (parita ? 'Il ricalcolo della parità' : 'La ricostruzione di un dato') : 'Due blocchi mancanti', testo, { calc: uno ? calcolo : 'P = A XOR B XOR C', esito: [ok ? 'leggibile per intero' : 'blocchi mancanti', ok ? 'si' : 'no'] });
      }
      return { passi, esito: ok ? 'si' : 'no' };
    }
  },
  bilancio: {
    regola: [
      'Con n dischi da C TB, RAID 0 offre n × C TB e RAID 1 con n copie offre C TB. In RAID 10 le n ÷ 2 coppie offrono in tutto (n ÷ 2) × C TB. Con la parità distribuita la capacità utile è (n − 1) × C TB in RAID 5 e (n − 2) × C TB in RAID 6.',
      'La tolleranza ai guasti dipende dalle copie rimaste o dalle parità disponibili in ogni striscia. RAID 0 perde blocchi al primo guasto. RAID 5 tollera un guasto qualsiasi e RAID 6 ne tollera due.'
    ],
    errori: [
      ['Contare soltanto il numero dei dischi guasti.', 'In RAID 10 due guasti possono essere tollerati oppure causare la perdita del volume, secondo le coppie interessate.'],
      ['Ritenere che RAID 5 riservi un disco alla parità.', 'La parità cambia disco da una striscia all’altra, e occupa l’equivalente di un disco.'],
      ['Considerare RAID 0 una protezione.', 'RAID 0 permette accessi paralleli. Ogni blocco ha una sola copia, quindi al primo guasto il volume è incompleto.']
    ],
    saFare: ['Calcolare la capacità utile di un livello RAID.', 'Stabilire se un insieme di guasti lascia leggibile il volume.', 'Spiegare perché lo XOR di due valori ignoti non li determina separatamente.'],
    esercizi: [
      { d: 'Sei dischi da 4 TB sono organizzati in RAID 5. Qual è la capacità utile, in terabyte?', segnaposto: 'Un numero', giuste: ['20', '20tb', 'venti'],
        ok: '(6 − 1) × 4 = 20 TB.',
        diagnosi: [
          { se: ['24', '24tb'], msg: 'Questa è la capacità grezza. La parità occupa l’equivalente di un disco.' },
          { se: ['16', '16tb'], msg: '16 TB è la capacità utile in RAID 6. In RAID 5 la parità occupa 4 TB complessivi.' },
          { se: ['12', '12tb'], msg: 'In RAID 10 le tre coppie offrono 12 TB. In RAID 5 ai 24 TB grezzi si sottraggono 4 TB per la parità.' }
        ],
        altro: 'Dai 24 TB iniziali si sottraggono i 4 TB riservati alla parità.',
        indizi: ['La parità occupa l’equivalente di un disco.', 'Resta lo spazio equivalente a 5 dischi.', '5 × 4 = 20.'],
        svolgimento: ['Dischi: 6.', 'Spazio per la parità pari a 4 TB.', 'Capacità utile: 5 × 4 = 20 TB.'] },
      { d: 'In un RAID 10 i dischi 0 e 1 formano una coppia, i dischi 2 e 3 un’altra. Si guastano i dischi 1 e 2. Il volume è ancora leggibile?', guida: 'Si scelga la risposta.', o: [
        { t: 'Sì, poiché in ogni coppia resta una copia', ok: true, fb: 'Restano il disco 0 per la prima coppia e il disco 3 per la seconda.' },
        { t: 'No, due guasti rendono sempre illeggibile il volume', fb: 'È rilevante la posizione dei guasti. In questo caso ogni coppia conserva un disco.' },
        { t: 'Soltanto per metà', fb: 'Il disco 0 conserva i blocchi della prima coppia e il 3 quelli della seconda.' }] },
      { d: 'In un RAID 5 due dischi si guastano prima della ricostruzione. Perché i dischi rimasti non bastano a recuperare l’intero volume?', guida: 'Si scelga la risposta.', o: [
        { t: 'Ogni striscia ha due blocchi mancanti e una sola relazione di parità', ok: true, fb: 'Per ogni posizione, più coppie di bit sono compatibili con lo stesso XOR.' },
        { t: 'Uno dei due dischi era quello della parità', fb: 'La parità è distribuita su tutti i dischi, striscia per striscia.' },
        { t: 'La capacità utile scende sotto la metà', fb: 'La capacità utile è fissata alla configurazione. Il guasto toglie informazioni necessarie per ricostruire i dati.' }] }
    ],
    sfida: ['cslez4_6_04_raid_ssd_04', 'Parità e capacità in RAID 5 e RAID 10']
  }
});
