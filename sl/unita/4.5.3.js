'use strict';
SL.unita453 = (() => {
  const CODA = [80, 15, 55];
  // percorso della testina: elenco delle tappe { da, a, dist, tot }
  const percorso = (p, disc) => {
    const coda = CODA.filter((x) => p.cache === 'vuota' || x !== 80), tappe = []; let pos = p.pos, tot = 0;
    while (coda.length) {
      // Il confronto stretto conserva l’ordine di arrivo a parità di distanza.
      let i = 0;
      if ((disc || p.disc) === 'sstf') coda.forEach((x, j) => {
        if (Math.abs(x - pos) < Math.abs(coda[i] - pos)) i = j;
      });
      const a = coda.splice(i, 1)[0], dist = Math.abs(a - pos);
      tot += dist;
      tappe.push({ da: pos, a, dist, tot });
      pos = a;
    }
    return tappe;
  };
  const totale = (p, disc) => { const t = percorso(p, disc); return t[t.length - 1].tot; };
  const NOMI = { fcfs: 'FCFS', sstf: 'SSTF' };
  // asse dei cilindri da 0 a 100, di 5 in 5; «fatte» quante tappe sono già percorse
  const asse = (pre, p, tappe, fatte, o) => {
    const el = SL.el, els = [], pos = fatte === 0 ? p.pos : tappe[fatte - 1].a, serviti = tappe.slice(0, fatte).map((t) => t.a), inCache = p.cache === 'hit' ? [80] : [];
    for (let k = 0; k <= 20; k++) { const c = k * 5, rich = CODA.includes(c), qui = c === pos; els.push(el.cella(pre + 'c' + k, o.x + k * (o.w + 2), o.y, o.w, 32, qui ? 'T' : rich ? String(c) : '', qui ? 'att' : rich ? (serviti.includes(c) || (inCache.includes(c) && o.cacheVista) ? 'off' : inCache.includes(c) ? 'zero' : 'on') : '', { gi: qui || k % 2 === 0 ? String(c) : '', piccola: true })); }
    const X = (c) => o.x + (c / 5) * (o.w + 2) + o.w / 2;
    tappe.slice(0, fatte).forEach((t, k) => els.push(el.linea(pre + 'l' + k, X(t.da), o.y + 62 + k * 12, X(t.a), o.y + 62 + k * 12, k === fatte - 1 ? 'att' : 'on')));
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const passi = tappe.slice(0, fatte).map(t => 'Da ' + t.da + ' a ' + t.a + ', ' + t.dist + ' cilindri.');
      const attesa = CODA.filter(x => !serviti.includes(x) && !(inCache.includes(x) && o.cacheVista));
      const stato = attesa.length ? ' In coda, in ordine di arrivo, ' + attesa.join(', ') + '.' : ' Tutte le richieste sono state servite.';
      const esitoCache = o.cacheVista && inCache.length ? ' La cache ha servito la richiesta per il cilindro 80.' : '';
      els.push(el.testo(pre + 'testo', 'Asse da 0 a 100. Partenza dal cilindro ' + p.pos + '. ' + passi.join(' ') + ' Testina sul cilindro ' + pos + '.' + esitoCache + stato));
    }
    return els;
  };
  return { CODA, percorso, totale, NOMI, asse };
})();
SL.registra('4.5.3', {
  titolo: 'Code, scheduling e cache',
  obiettivo: 'Obiettivo: confrontare le distanze percorse dalla testina con due regole di servizio e stabilire quali letture si possono soddisfare dalla cache.',
  concetti: [['coda', 'Più richieste in attesa'], ['disco', 'L’ordine determina il cammino'], ['cache', 'Una copia già disponibile']],
  filigrana: ['disco', 'coda', 'cache'],
  richiami: {
    carte: [
      { sim: 'disco', da: 'Dall’unità 4.5.1', t: 'Il cilindro e il seek', d: 'Il numero del cilindro indica la posizione del braccio. Il tempo di seek comprende il movimento e la stabilizzazione sulla pista.' },
      { sim: 'semaforo', da: 'Dall’unità 4.4.4', t: 'Le regole di servizio', d: 'L’ordine in cui si servono richieste simultanee determina l’attesa di ciascuna.' },
      { sim: 'storage', da: 'Dall’unità 4.5.2', t: 'Il blocco logico', d: 'Il software richiede un blocco tramite il suo indirizzo logico. Nel laboratorio è nota anche la posizione fisica dei dati.' }
    ],
    domanda: { d: 'Prima di proseguire: la testina è sul cilindro 40 e deve raggiungere il cilindro 15. Quanti cilindri percorre?', o: [
      { t: '25', ok: true, fb: 'La distanza è la differenza fra i due numeri: 40 − 15.' },
      { t: '55', fb: 'I due numeri vanno sottratti: 40 − 15 = 25.' },
      { t: '15', fb: 'Quindici è il cilindro di arrivo. Il cammino è la distanza da 40.' }
    ] }
  },
  idea: {
    titolo: 'L’ordine delle letture e il cammino della testina',
    termini: ['fcfs', 'sstf', 'cache'],
    testo: [
      'Quando il disco è pronto a servire la prossima richiesta, tre letture attendono in coda. Nell’ordine di arrivo riguardano i cilindri 80, 15 e 55. La testina si trova sul cilindro 40. Per misurare ogni spostamento si prende il valore assoluto della differenza fra i numeri dei due cilindri.',
      'Con [[fcfs|FCFS]] (first come, first served) il disco rispetta l’ordine di arrivo. La testina percorre 40 cilindri per arrivare a 80, torna indietro di 65 per raggiungere 15 e avanza di altri 40 fino a 55. Il cammino complessivo è di 145 cilindri.',
      'Con [[sstf|SSTF]] (shortest seek time first) si sceglie ogni volta il tempo di seek stimato più breve. Il modello assume che il tempo cresca con la distanza e che a parità di distanza abbia precedenza la richiesta arrivata prima. Da 40 la testina raggiunge 55 con uno spostamento di 15 cilindri. Da 55 il cilindro 80 dista 25 e il cilindro 15 dista 40. Si passa quindi da 55 a 80 e infine a 15.',
      { fig: 'scena', w: 720, h: 152, titolo: 'Il percorso da 40 con SSTF', nota: 'T indica la posizione finale della testina. Dall’alto in basso i tratti mostrano gli spostamenti da 40 a 55, da 55 a 80 e da 80 a 15. Il totale è di 15 + 25 + 65 = 105 cilindri.', els: [SL.el.nota('gt', 10, 0, 'CILINDRI', 'mono')].concat(SL.unita453.asse('g', { pos: 40, disc: 'sstf', cache: 'vuota' }, SL.unita453.percorso({ pos: 40, disc: 'sstf', cache: 'vuota' }), 3, { x: 10, y: 24, w: 31 })) },
      'SSTF riduce il percorso di 40 cilindri in questo esempio. Con gli stessi dati, se l’ordine di arrivo fosse 15, 55, 80, FCFS richiederebbe invece solo 25 + 40 + 25 = 90 cilindri. SSTF sceglierebbe ancora il percorso da 105. Se continuano ad arrivare richieste vicine, una richiesta lontana può attendere indefinitamente.',
      'La [[cache]] può fornire una copia valida del blocco richiesto sul cilindro 80. In questo caso il disco deve servire soltanto le letture su 15 e 55. Da 40 la testina percorre 25 + 40 = 65 cilindri con FCFS e 15 + 40 = 55 con SSTF. Per ricavare i tempi in millisecondi occorrerebbe conoscere il tempo di ciascun seek, il ritardo di rotazione e la durata dei trasferimenti.'
    ]
  },
  esperimento: {
    faremo: [
      'Le richieste per 80, 15 e 55 sono tutte in coda prima del primo spostamento. I comandi definiscono la posizione iniziale della testina, la regola di servizio e la disponibilità in cache del blocco richiesto su 80.',
      'Il laboratorio confronta le distanze percorse a parità di posizione iniziale e di contenuto della cache. Partendo da 35, le richieste per 15 e 55 sono equidistanti. In questo caso l’ordine di arrivo decide quale servire per prima.'
    ],
    vedrai: [
      ['disco', 'L’asse dei cilindri', 'La lettera T indica il cilindro attuale. I tratti sotto l’asse mostrano gli spostamenti in ordine, dall’alto verso il basso.'],
      ['coda', 'La coda', 'Alla coda iniziale si affiancano lo stato della cache, le letture rimaste, l’ultimo spostamento e la distanza totale.']
    ]
  },
  lab: {
    titolo: 'Il percorso della testina',
    scena: { w: 860, h: 226 },
    atti: ['La coda', 'Gli spostamenti', 'Il cammino'],
    controlli: [
      { id: 'pos', tipo: 'scelta', eti: 'Testina sul cilindro', opzioni: [[20, '20'], [35, '35'], [40, '40'], [60, '60']], valore: 40 },
      { id: 'disc', tipo: 'scelta', eti: 'Regola', opzioni: [['fcfs', 'FCFS'], ['sstf', 'SSTF']], valore: 'fcfs' },
      { id: 'cache', tipo: 'scelta', eti: 'Cache', opzioni: [['vuota', 'vuota'], ['hit', 'contiene il blocco richiesto su 80']], valore: 'vuota' }
    ],
    nota: 'Le letture attendono nell’ordine 80, 15, 55. Con SSTF a parità di distanza si segue l’ordine di arrivo. Le distanze sono espresse in cilindri.',
    previsione: {
      domanda: (p) => 'La testina è sul cilindro ' + p.pos + '. Le richieste, in ordine di arrivo, riguardano i cilindri 80, 15 e 55' + (p.cache === 'hit' ? '. La cache serve la richiesta per 80' : '. La cache è vuota') + '. Con la regola ' + SL.unita453.NOMI[p.disc] + (p.disc === 'sstf' ? ', a parità di distanza si segue l’ordine di arrivo. Quanti cilindri percorre la testina?' : ', quanti cilindri percorre la testina?'),
      opzioni: (p) => {
        const U = SL.unita453, a = U.totale(p, 'fcfs'), b = U.totale(p, 'sstf');
        const alternative = [a, b, U.percorso(p).at(-1).dist, Math.max(a, b) + 40];
        return Array.from(new Set(alternative)).slice(0, 3).sort((x, y) => x - y).map(v => [v, v + ' cilindri']);
      }
    },
    confronto: (pred, esito, p) => {
      const percorso = [p.pos, ...SL.unita453.percorso(p).map(t => t.a)].join(' → ');
      return (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + pred + ' cilindri.') + ' Il percorso ' + percorso + ' misura ' + esito + ' cilindri.' + (p.cache === 'hit' ? ' La lettura su 80 è stata servita dalla cache.' : '');
    },
    costruisci(p) {
      const U = SL.unita453, el = SL.el, passi = [], tappe = U.percorso(p), hit = p.cache === 'hit', altra = p.disc === 'fcfs' ? 'sstf' : 'fcfs', totAltra = U.totale(p, altra), tot = tappe[tappe.length - 1].tot;
      const quadro = (fatte, cacheVista, fine) => {
        const els = [el.nota('t0', 20, 0, 'CILINDRI', 'mono', '', el.testo ? { desc: false } : {})].concat(U.asse('a', p, tappe, fatte, { x: 20, y: 24, w: 37, cacheVista }));
        const t = fatte > 0 ? tappe[fatte - 1] : null, restano = U.CODA.filter(x => !tappe.slice(0, fatte).some(tappa => tappa.a === x) && !(hit && cacheVista && x === 80));
        els.push(el.box('b0', 20, 150, 190, 56, 'coda iniziale', '80, 15, 55', fatte === 0 && !cacheVista ? 'att' : 'on', { cls: 'stretta' }),
          el.box('b1', 222, 150, 190, 56, 'cache', hit ? (cacheVista ? 'risponde per 80' : 'copia per 80') : 'vuota', hit && cacheVista && fatte === 0 ? 'att' : hit ? 'zero' : 'off', { cls: 'stretta' }),
          el.box('b2', 424, 150, 130, 56, 'da servire', restano.length ? restano.join(', ') : 'nessuna', 'on', { cls: 'stretta' }),
          el.box('b3', 566, 150, 130, 56, 'spostamento', t ? String(t.dist) : '·', t && !fine ? 'att' : '', { cls: 'stretta' }),
          el.box('b4', 708, 150, 132, 56, 'cammino', t ? String(t.tot) : '0', fine ? 'att' : t ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (fatte) => [['Testina', 'cilindro ' + (fatte ? tappe[fatte - 1].a : p.pos), 'a'], ['Ultimo spostamento', fatte ? String(tappe[fatte - 1].dist) : '·'], ['Cammino', fatte ? String(tappe[fatte - 1].tot) : '0', 'c']];
      const P = (fatte, cacheVista, fine, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(fatte), els: quadro(fatte, cacheVista, fine) }, extra));

      const scelta = () => {
        if (p.disc !== 'sstf') return {};
        const coda = U.CODA.filter(x => !hit || x !== 80);
        return { chiedi: {
          d: 'Partendo dal cilindro ' + p.pos + ', quale richiesta sceglie SSTF? A parità di distanza ha precedenza quella arrivata prima.',
          o: coda.map(x => 'Cilindro ' + x), g: coda.indexOf(tappe[0].a),
          no: 'Le distanze in cilindri sono ' + coda.map(x => Math.abs(x - p.pos) + ' per il cilindro ' + x).join(', ') + '.'
        } };
      };
      P(0, false, false, 0, 'La coda', 'La testina parte dal cilindro ' + p.pos + '. Le richieste per 80, 15 e 55 sono già in coda in quest’ordine. Il disco applica la regola ' + U.NOMI[p.disc] + '.', hit ? {} : scelta());
      if (hit) P(0, true, false, 0, 'La cache', 'La cache contiene una copia valida del blocco richiesto su 80. La prima lettura viene soddisfatta senza spostare la testina. Restano in coda le richieste per 15 e 55.', { calc: 'Coda del disco · 15, 55', ...scelta() });
      tappe.forEach((t, k) => {
        const restanti = U.CODA.filter(x => !(hit && x === 80) && !tappe.slice(0, k).some(tappa => tappa.a === x));
        const vicine = restanti.filter(x => Math.abs(x - t.da) === t.dist);
        const motivo = p.disc === 'fcfs' ? 'La prima richiesta in coda riguarda il cilindro ' + t.a + '.'
          : restanti.length === 1 ? 'Resta solo la richiesta per il cilindro ' + t.a + '.'
          : vicine.length > 1 ? 'Da ' + t.da + ' i cilindri ' + vicine.join(' e ') + ' distano entrambi ' + t.dist + ' cilindri. Ha precedenza la richiesta per ' + t.a + ' perché è arrivata prima.'
          : 'Dal cilindro ' + t.da + ' la richiesta più vicina è quella per ' + t.a + '. ' + restanti.filter(x => x !== t.a).map(x => 'Il cilindro ' + x + ' dista ' + Math.abs(x - t.da) + ' cilindri.').join(' ');
        P(k + 1, hit, false, 1, 'Lettura sul cilindro ' + t.a, motivo + ' La testina si sposta di ' + t.dist + ' cilindri, per un totale di ' + t.tot + '.', { calc: '|' + t.a + ' − ' + t.da + '| = ' + t.dist + ' cilindri' });
      });
      const confronto = totAltra === tot ? 'Le due regole danno la stessa distanza per questa coda.' : 'Con ' + U.NOMI[altra] + ' la testina percorrerebbe ' + totAltra + ' cilindri, ' + Math.abs(totAltra - tot) + ' in ' + (totAltra > tot ? 'più' : 'meno') + '.';
      P(tappe.length, hit, true, 2, 'Il cammino', 'Con ' + U.NOMI[p.disc] + ' il percorso ' + [p.pos, ...tappe.map(t => t.a)].join(' → ') + ' misura ' + tot + ' cilindri. ' + confronto + (hit ? ' La lettura servita dalla cache non richiede alcun movimento.' : ''), { calc: tappe.map(t => t.dist).join(' + ') + ' = ' + tot + ' cilindri', esito: [tot + ' cilindri', ''] });
      return { passi, esito: tot };
    }
  },
  bilancio: {
    regola: [
      'FCFS segue l’ordine di arrivo. Nel modello SSTF sceglie a ogni passo la richiesta più vicina e in caso di parità segue l’ordine di arrivo.',
      'Il cammino è la somma delle distanze fra posizioni successive. Si contano solo gli spostamenti richiesti dal disco, escludendo le letture servite dalla cache.'
    ],
    errori: [
      ['Con SSTF, ordinare le richieste una volta sola, rispetto alla posizione iniziale.', 'La selezione va ripetuta dopo ogni lettura, dalla nuova posizione.'],
      ['Sommare i numeri dei cilindri.', 'Si sommano le distanze, cioè i valori assoluti delle differenze fra posizioni consecutive.'],
      ['Ritenere SSTF migliore sotto ogni aspetto.', 'SSTF minimizza la distanza del singolo passo. Il percorso totale può essere più lungo di quello di FCFS e le richieste lontane possono attendere a lungo.']
    ],
    saFare: ['Calcolare il cammino con FCFS.', 'Calcolare il cammino con SSTF.', 'Escludere dal percorso una richiesta servita dalla cache.'],
    esercizi: [
      { d: 'La testina è sul cilindro 50. In coda attendono nell’ordine le richieste per 10, 60 e 30. La cache è vuota. Quanti cilindri percorre complessivamente con la regola FCFS?', segnaposto: 'Un numero', giuste: ['120', 'centoventi', '120cilindri'],
        ok: 'Da 50 a 10 sono 40, da 10 a 60 sono 50, da 60 a 30 sono 30: 120.',
        diagnosi: [
          { se: ['60', '60cilindri'], msg: 'Questo è il cammino con SSTF. FCFS segue l’ordine di arrivo: 10, 60, 30.' },
          { se: ['100', '100cilindri'], msg: '10 + 60 + 30 = 100 è la somma delle destinazioni. Il percorso si misura sommando le distanze dalla posizione precedente.' },
          { se: ['90', '90cilindri'], msg: 'Con 90 cilindri si arriva a 60. Resta il tratto da 60 a 30.' }
        ],
        altro: 'Il percorso comprende tre tratti, da 50 a 10, da 10 a 60 e da 60 a 30.',
        indizi: ['Primo spostamento: 50 − 10 = 40.', 'Secondo: 60 − 10 = 50. Terzo: 60 − 30 = 30.', '40 + 50 + 30 = 120.'],
        svolgimento: ['50 → 10: 40 cilindri.', '10 → 60: 50 cilindri.', '60 → 30: 30 cilindri.', 'Cammino: 120 cilindri.'] },
      { d: 'La testina parte dal cilindro 50. Sono in coda le richieste per 10, 60 e 30. La cache è vuota. Quanti cilindri percorre la testina con SSTF?', segnaposto: 'Un numero', giuste: ['60', 'sessanta', '60cilindri'],
        ok: 'Da 50 il più vicino è 60, poi 30, poi 10: 10 + 30 + 20 = 60.',
        diagnosi: [
          { se: ['120', '120cilindri'], msg: 'Questo è il cammino con FCFS. SSTF seleziona ogni volta la richiesta più vicina.' },
          { se: ['80', '80cilindri'], msg: 'Dopo il cilindro 60 la selezione va ripetuta: da 60 il più vicino è 30, a distanza 30.' }
        ],
        altro: 'A ogni tappa si confrontano le distanze delle richieste rimaste dalla nuova posizione della testina.',
        indizi: ['Da 50 le distanze sono 40, 10 e 20: la testina passa a 60.', 'Da 60 le distanze sono 50 e 30: la testina passa a 30, poi a 10.', '10 + 30 + 20 = 60.'],
        svolgimento: ['50 → 60: 10 cilindri.', '60 → 30: 30 cilindri.', '30 → 10: 20 cilindri.', 'Cammino: 60 cilindri.'] },
      { d: 'Tre letture di blocchi diversi sono in coda. La cache contiene una copia valida del solo blocco richiesto dalla prima lettura. Che cosa accade?', guida: 'Si scelga la risposta.', o: [
        { t: 'La cache serve la prima richiesta e il disco le altre due', ok: true, fb: 'Solo le richieste prive di una copia valida richiedono un accesso al disco.' },
        { t: 'Il braccio raggiunge in ogni caso il cilindro, per verificare la correttezza della copia', fb: 'Lo scopo della cache è evitare lo spostamento.' },
        { t: 'Le tre richieste sono tutte servite dalla cache', fb: 'Nella cache si trova soltanto il blocco della prima.' }] }
    ],
    sfida: ['cslez4_5_05_disks_05', 'Ordine delle letture e località']
  }
});
