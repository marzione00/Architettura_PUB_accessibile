'use strict';
SL.unita534 = (() => {
  const attesa = (p) => (p.caso === 'base' ? p.m + p.l : p.l);
  // riga del tempo: chi esegue in ogni millisecondo, dall'arrivo di M
  const riga = (p) => {
    const m = Array(p.m).fill('M'), l = Array(p.l).fill('L'), h = ['H', 'H'];
    return p.caso === 'base' ? m.concat(l, h) : l.concat(h, m);
  };
  const istante = (p, f) => f < 3 ? 0 : f === 3 ? (p.caso === 'base' ? p.m : p.l) : f === 4 ? attesa(p) : p.m + p.l + 2;
  // fase: 0 la situazione · 1 arriva M · 2 la scelta · 3 chi esegue per primo · 4 il rilascio · 5 il conto
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], R = riga(p), base = p.caso === 'base', w3 = (o.w - 20) / 3;
    const fino = istante(p, f), ereditata = !base && f < 4, fineM = f === 5 || (base && f >= 3);
    const statoL = f >= 4 ? 'terminato' : 'Mx · residuo ' + (f === 3 && !base ? 0 : p.l) + ' ms';
    els.push(el.box(pre + 'h', o.x, o.y, w3, o.h, 'H · priorità alta', f === 5 ? 'terminato' : f === 4 ? 'pronto · possiede Mx' : 'bloccato su Mx', f === 5 ? 'off' : f === 4 ? 'att' : 'err', { cls: 'stretta' }),
      el.box(pre + 'm', o.x + w3 + 10, o.y, w3, o.h, 'M · priorità media', f === 0 ? 'non ancora arrivato' : fineM ? 'terminato' : 'pronto · ' + p.m + ' ms di CPU', fineM ? 'off' : f === 1 ? 'att' : f === 0 ? '' : 'on', { cls: 'stretta' }),
      el.box(pre + 'l', o.x + 2 * (w3 + 10), o.y, w3, o.h, ereditata ? 'L · alta ereditata' : 'L · priorità bassa', statoL, f >= 4 ? 'off' : ereditata ? 'att' : 'on', { cls: 'stretta' }));
    els.push(el.nota(pre + 't', o.x, o.y + o.h + 14, 'PROCESSORE · dall’arrivo di M', 'mono'));
    const intervalli = [];
    for (let k = 0; k < fino; k++) {
      const cella = el.cella(pre + 'c' + k, o.x + k * (o.wc + 3), o.y + o.h + 38, o.wc, 34, R[k], R[k] === 'H' ? 'att' : R[k] === 'M' && base ? 'err' : 'on', { gi: String(k), piccola: true });
      if (el.testo) cella.desc = false;
      els.push(cella);
      if (R[k] !== R[k - 1]) intervalli.push({ n: R[k], da: k });
      intervalli[intervalli.length - 1].a = k + 1;
    }
    if (el.testo && fino) els.push(el.testo(pre + 'lettura', intervalli.map((x) => x.n + ' da ' + x.da + ' a ' + x.a + ' ms').join(', ') + '.'));
    return els;
  };
  return { attesa, riga, istante, quadro };
})();
SL.registra('5.3.4', {
  titolo: 'Priorità, retroazione e inversione',
  obiettivo: 'Obiettivo: calcolare quanto dura il blocco su un mutex con e senza ereditarietà della priorità e distinguere retroazione e invecchiamento.',
  concetti: [['privilegi', 'La precedenza al processo più urgente'], ['lucchetto', 'Un mutex può invertire l’ordine'], ['clock', 'Le priorità possono essere corrette']],
  filigrana: ['privilegi', 'lucchetto', 'coda'],
  richiami: {
    carte: [
      { sim: 'semaforo', da: 'Dall’unità 4.4.4', t: 'La priorità fissa', d: 'Sul bus, fra richieste concorrenti, prevale quella di rango più alto. Le altre possono attendere indefinitamente.' },
      { sim: 'lucchetto', da: 'Dall’unità 5.2.5', t: 'Il mutex', d: 'Un solo thread alla volta può possedere il mutex. Nell’esempio qui sotto lo condividono thread di processi diversi.' },
      { sim: 'interrupt', da: 'Dall’unità 5.3.1', t: 'La prelazione', d: 'Lo scheduler può sottrarre il processore a un processo per assegnarlo a uno più urgente.' }
    ],
    domanda: { d: 'Prima di proseguire: un processo di priorità alta attende un mutex posseduto da un processo di priorità bassa. Che cosa deve avvenire perché possa acquisirlo?', o: [
      { t: 'Il possessore deve eseguire il codice che rilascia il mutex', ok: true, fb: 'Il processo più urgente dipende dal lavoro che il possessore deve ancora svolgere.' },
      { t: 'Deve aumentare la priorità del processo bloccato', fb: 'La priorità consente di ottenere il processore. Al processo manca il mutex.' },
      { t: 'Deve scadere il turno del possessore', fb: 'La scadenza del turno lascia il mutex al possessore.' }
    ] }
  },
  idea: {
    titolo: 'Il processo più urgente in attesa del meno urgente',
    termini: ['priorità di un processo', 'inversione di priorità', 'ereditarietà della priorità', 'coda a retroazione', 'invecchiamento'],
    testo: [
      'Su una sola CPU lo scheduler confronta la [[priorità di un processo|priorità]] dei processi pronti. H ha priorità alta, M media e L bassa. Ciascuno ha un solo thread. H e L usano un mutex Mx in memoria condivisa, configurato per l’uso fra processi diversi. Nell’unità 5.2.5 il mutex era invece privato di un processo.',
      'L possiede Mx e deve eseguire ancora per 2 ms prima di rilasciarlo. H chiede il mutex e si blocca. Proprio allora arriva M, che richiede 4 ms di CPU. Con priorità fisse lo scheduler sceglie M fra i due pronti, M e L. H resta bloccato per 4 + 2 = 6 ms. Questo esempio di [[inversione di priorità]] mostra come M possa ritardare H pur senza usare il mutex.',
      { fig: 'scena', w: 720, h: 148, titolo: 'Con priorità fisse, M precede L', nota: 'A 6 ms L libera il mutex e termina. H lo acquisisce, lavora per 2 ms e lo rilascia prima di terminare. I riquadri mostrano gli stati finali.', els: SL.unita534.quadro('g', { caso: 'base', m: 4, l: 2 }, 5, { x: 10, y: 0, w: 700, h: 50, wc: 60 }) },
      'Con l’[[ereditarietà della priorità]], quando H si blocca, L assume temporaneamente la priorità di H. Può quindi precedere M e liberare Mx dopo soli 2 ms. Al rilascio, in assenza di altri vincoli, L torna alla priorità di partenza. H esegue subito. I 2 ms di blocco restano distinti dal tempo di attesa in coda, che per H in questo intervallo è zero.',
      'Una [[coda a retroazione]] organizza i pronti per livelli. Una possibile regola fa scendere di livello chi consuma un intero time slice e conserva il livello di chi si blocca prima per attendere un dispositivo. Al risveglio il secondo processo ha così la precedenza su chi è sceso di livello. Altre regole tengono conto del tempo di CPU accumulato in più turni.',
      'Con l’[[invecchiamento]] la priorità cresce in base al tempo trascorso fra i pronti. Per evitare attese illimitate occorre anche garantire un turno a chi raggiunge la priorità massima. Per esempio, se ogni pronto la raggiunge in tempo finito, si possono servire i pari grado a rotazione, con turni limitati e nuovi ingressi in fondo alla coda.'
    ]
  },
  esperimento: {
    faremo: [
      'All’arrivo di M, H è già bloccato su Mx. Si scelgono la durata del lavoro di M, il tempo che serve ancora a L per liberare il mutex e la politica di priorità.',
      'Il tempo si conta dall’arrivo di M fino al rilascio di Mx da parte di L. La riga del tempo prosegue fino al termine dei tre processi per mostrare anche quando tocca a M.'
    ],
    vedrai: [
      ['process', 'I tre processi', 'In alto: priorità e stato di H, M e L.'],
      ['clock', 'La riga del tempo', 'In basso: il processo che impiega il processore in ogni millisecondo, a partire dall’arrivo di M.']
    ]
  },
  lab: {
    titolo: 'Un mutex fra tre priorità',
    scena: { w: 860, h: 150 },
    atti: ['La situazione', 'La scelta', 'L’esecuzione', 'Il totale'],
    controlli: [
      { id: 'caso', tipo: 'scelta', eti: 'Sistema', opzioni: [['base', 'priorità fisse'], ['eredita', 'ereditarietà della priorità']], valore: 'base' },
      { id: 'm', tipo: 'scelta', eti: 'Esecuzione di M', opzioni: [[4, '4 ms'], [6, '6 ms']], valore: 4 },
      { id: 'l', tipo: 'scelta', eti: 'Lavoro residuo di L', opzioni: [[2, '2 ms'], [3, '3 ms']], valore: 2 }
    ],
    nota: 'Una sola CPU, cambi istantanei. L termina al rilascio di Mx. H lo acquisisce subito, lavora per 2 ms e lo libera al termine.',
    previsione: {
      domanda: (p) => 'H, di priorità alta, è bloccato sul mutex Mx. L, di priorità bassa, lo possiede e deve lavorare ancora ' + p.l + ' ms per rilasciarlo. Giunge M, di priorità media, con ' + p.m + ' ms di esecuzione. Il sistema adotta ' + (p.caso === 'base' ? 'priorità fisse' : 'l’ereditarietà della priorità') + '. Per quanti millisecondi dall’arrivo di M resta bloccato H?',
      opzioni: (p) => [p.l, p.m, p.m + p.l].sort((a, b) => a - b).map((v) => [v, v + ' ms'])
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + ' ms. H resta bloccato per ' + esito + ' ms. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.caso === 'base' ? 'Con priorità fisse M precede L, e H deve attendere l’esecuzione di entrambi.' : 'L eredita la priorità di H e precede M: H attende soltanto l’esecuzione di L.'),
    costruisci(p) {
      const U = SL.unita534, passi = [], base = p.caso === 'base', att = U.attesa(p);
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, h: 52, wc: 71 });
      const hud = (f) => [['Istante', f === 0 ? 'prima di M' : U.istante(p, f) + ' ms', 'a'], ['Mutex Mx', f === 5 ? 'libero' : f === 4 ? 'di H' : 'di L'], ['Blocco di H', f >= 4 ? att + ' ms' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'H si blocca su Mx', 'L possiede il mutex Mx e ha ancora ' + p.l + ' ms di lavoro prima del rilascio. H, il processo più urgente, chiede Mx e si blocca. ' + (base ? 'L conserva la priorità bassa.' : 'L eredita subito la priorità alta di H.'), {});
      P(1, 0, 'L’arrivo di M', 'A 0 ms arriva M, di priorità media. Richiede ' + p.m + ' ms di CPU e non usa Mx. Lo scheduler deve scegliere fra M e L.', { chiedi: { d: 'Quale dei due pronti ha la priorità effettiva più alta?', o: ['M', 'L'], g: base ? 0 : 1, no: base ? 'Con priorità fisse M ha priorità media e L bassa.' : 'Il blocco di H ha innalzato la priorità di L.' } });
      P(2, 1, base ? 'Priorità fisse' : 'Priorità ereditata', base ? 'Lo scheduler sceglie M perché precede L. H è escluso dal confronto finché rimane bloccato.' : 'Lo scheduler sceglie L perché la priorità ereditata da H supera quella di M.', { calc: base ? 'M (media) precede L (bassa)' : 'L (alta) precede M (media)' });
      P(3, 2, base ? 'M termina' : 'L completa il lavoro su Mx', base ? 'M esegue per ' + p.m + ' ms e termina. In questo intervallo L è rimasto pronto e H bloccato. M ha così ritardato H.' : 'L ha eseguito per ' + p.l + ' ms. Il residuo è zero e manca soltanto il rilascio istantaneo di Mx. M è ancora pronto.', { calc: (base ? 'M' : 'L') + ' da 0 a ' + (base ? p.m : p.l) + ' ms' });
      P(4, 2, 'Il rilascio', (base ? 'Dopo M, L esegue per ' + p.l + ' ms. ' : 'Al rilascio L perde la priorità ereditata. ') + 'Quando L libera Mx e termina, H acquisisce il mutex e torna pronto' + (base ? '.' : ' con precedenza su M.'), { calc: 'Mx passa a H a ' + att + ' ms' });
      P(5, 3, 'Il totale', 'H esegue da ' + att + ' a ' + (att + 2) + ' ms e libera Mx prima di terminare. ' + (base ? 'Il blocco è durato ' + att + ' ms. Con l’ereditarietà sarebbe durato ' + p.l + ' ms.' : 'M esegue per ultimo. H è rimasto bloccato per ' + att + ' ms invece dei ' + (p.m + p.l) + ' ms con priorità fisse.'), { calc: base ? p.m + ' + ' + p.l + ' = ' + att + ' ms' : 'Blocco di H per ' + att + ' ms', esito: ['H bloccato per ' + att + ' ms', ''] });
      return { passi, esito: att };
    }
  },
  bilancio: {
    regola: [
      'Nell’inversione osservata un processo di priorità intermedia ritarda il rilascio del mutex da cui dipende il processo più urgente.',
      'L’ereditarietà alza temporaneamente la priorità del possessore del mutex. La retroazione può modificare la priorità in base al consumo di CPU e l’invecchiamento in base alla permanenza fra i pronti.'
    ],
    errori: [
      ['Ritenere che la priorità alta garantisca sempre la precedenza.', 'Un processo bloccato su un mutex dipende dal suo possessore.'],
      ['Attribuire il ritardo al solo possessore del mutex.', 'Anche un processo estraneo al mutex può ritardarne il rilascio.'],
      ['Mantenere la priorità ereditata dopo il rilascio.', 'Nel caso studiato viene meno l’unico motivo per innalzare la priorità di L.']
    ],
    saFare: ['Riconoscere un’inversione di priorità.', 'Calcolare l’attesa con e senza ereditarietà.', 'Distinguere retroazione e invecchiamento.'],
    esercizi: [
      { d: 'Su una CPU con cambi istantanei H, di priorità alta, è bloccato su un mutex posseduto da L, di priorità bassa, che ha ancora 3 ms di esecuzione prima del rilascio. Divengono pronti due processi di priorità media, con 5 e 4 ms di esecuzione. Il sistema adotta priorità fisse. Quanti millisecondi passano dal loro arrivo al rilascio del mutex?', segnaposto: 'Un numero', giuste: ['12', '12ms', 'dodici'],
        ok: 'Prima eseguono i due processi medi, 5 + 4 = 9 ms, poi L per 3 ms.',
        diagnosi: [
          { se: ['3', '3ms'], msg: 'Tre millisecondi sarebbero sufficienti con l’ereditarietà. Con priorità fisse i processi medi precedono L.' },
          { se: ['9', '9ms'], msg: 'Dopo i processi medi deve ancora eseguire L, per 3 ms.' },
          { se: ['8', '8ms'], msg: 'Entrambi i processi medi precedono L: 5 + 4 = 9 ms, più i 3 di L.' }
        ],
        altro: 'Il valore è diverso. Si sommino i tempi di esecuzione di tutti i processi che precedono L, e quindi quello di L.',
        indizi: ['I due processi medi hanno priorità maggiore di L.', 'Eseguono per 5 + 4 = 9 ms.', '9 + 3 = 12.'],
        svolgimento: ['Processi di priorità media: 9 ms.', 'L: 3 ms.', 'Attesa di H: 12 ms.'] },
      { d: 'In una coda a retroazione scende di livello solo chi esaurisce il time slice di 2 ms. A e B partono dal livello alto. A usa 2 ms e B si blocca dopo 1 ms per attendere il disco. Quale dei due resta al livello alto?', guida: 'Si scelga la risposta.', o: [
        { t: 'B, poiché ha ceduto il processore prima della scadenza', ok: true, fb: 'Un processo che consuma l’intero time slice, come A, scende di livello.' },
        { t: 'A, poiché ha eseguito più a lungo', fb: 'Il consumo dell’intero time slice comporta la discesa di livello.' },
        { t: 'Entrambi', fb: 'A ha esaurito il time slice, ed è spostato al livello basso.' }] },
      { d: 'Un processo ha punteggio iniziale 1 e acquisisce 1 punto ogni 2 ms interi di attesa in coda. È selezionato quando supera il punteggio 3 di un concorrente, che prevale in caso di parità. Dopo quanti millisecondi è selezionato?', segnaposto: 'Un numero', giuste: ['6', '6ms', 'sei'],
        ok: 'A 2 ms ha 2 punti, a 4 ms ne ha 3, cioè parità, a 6 ms ne ha 4 e supera il concorrente.',
        diagnosi: [
          { se: ['4', '4ms'], msg: 'A 4 ms il punteggio è 3, pari a quello del concorrente, che in caso di parità prevale.' },
          { se: ['3', '3ms'], msg: 'Il punteggio cresce di 1 ogni 2 ms: per acquisire 3 punti occorrono 6 ms.' },
          { se: ['8', '8ms'], msg: 'A 6 ms il punteggio è già 4, maggiore di 3.' }
        ],
        altro: 'Il valore è diverso. Si calcoli il punteggio a 2, 4 e 6 ms.',
        indizi: ['Dopo 2 ms: 2 punti. Dopo 4 ms: 3 punti.', 'A parità prevale il concorrente.', 'Dopo 6 ms: 4 punti, più di 3.'],
        svolgimento: ['2 ms → 2 punti.', '4 ms → 3 punti: parità, prevale il concorrente.', '6 ms → 4 punti: il processo è selezionato.'] }
    ],
    sfida: ['cslez5_3_05_scheduling', 'Priorità, attese e invecchiamento']
  }
});
