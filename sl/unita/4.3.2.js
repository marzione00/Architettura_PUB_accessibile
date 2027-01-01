'use strict';
SL.unita432 = (() => {
  const conti = (p) => { const n = Math.ceil(p.t / p.p); return { n, quando: n * p.p, ritardo: n * p.p - p.t, cicli: 4 * n, irq: p.t + 2 }; };
  // fase: 0 l'evento · 1 i controlli a vuoto · 2 il controllo utile · 3 il costo del polling · 4 l'interrupt · 5 il confronto
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conti(p), els = [], T = o.T || 50, u = o.w / T;
    for (let k = 0; k <= T; k += 10) els.push(el.nota(pre + 'k' + k, o.x + k * u - 6, o.y, String(k), 'mono minuta'));
    els.push(el.linea(pre + 'ax', o.x, o.y + 40, o.x + T * u, o.y + 40, ''));
    for (let k = 1; k <= c.n; k++) { const utile = k === c.n, visto = utile ? f >= 2 : f >= 1; if (visto) els.push(el.cella(pre + 'p' + k, o.x + k * p.p * u - 7, o.y + 29, 14, 22, '', utile ? (f === 2 ? 'att' : 'on') : 'zero')); }
    els.push(el.nota(pre + 'ev', o.x + p.t * u - 4, o.y + 54, '↑ evento a ' + p.t + ' µs', 'mono minuta', f === 0 ? 'att' : ''));
    if (f >= 4) els.push(el.nota(pre + 'iq', o.x + c.irq * u - 4, o.y + 74, '↑ IRQ a ' + c.irq + ' µs', 'mono minuta', 'att'));
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const istanti = Array.from({ length: c.n - 1 }, (_, k) => (k + 1) * p.p);
      const vuoti = istanti.length ? (istanti.length === 1 ? ' Un controllo a vuoto a ' : ' Controlli a vuoto a ') + istanti.join(', ') + ' µs.' : ' Nessun controllo a vuoto.';
      els.push(el.testo(pre + 'tempi', 'Evento a ' + p.t + ' µs.' + (f >= 1 ? vuoti : '') + (f >= 2 ? ' Primo controllo utile a ' + c.quando + ' µs.' : '') + (f >= 4 ? ' Ingresso nel gestore a ' + c.irq + ' µs.' : '')));
    }
    if (o.conti) {
      const y2 = o.y + 96, w = (o.w - 3 * o.gap) / 4;
      const B = (id, k, eti, txt, da, st) => el.box(pre + id, o.x + k * (w + o.gap), y2, w, o.h, eti, f >= da ? txt : '·', f === da ? 'att' : f > da ? (st || 'on') : '', { cls: 'stretta' });
      els.push(B('q1', 0, 'polling · rilevamento', c.quando + ' µs (+' + c.ritardo + ' µs)', 2), B('q2', 1, 'polling · lavoro', c.n + ' × 4 = ' + c.cicli + ' cicli', 3), B('q3', 2, 'interrupt · ingresso', c.irq + ' µs (+2 µs)', 4), B('q4', 3, 'interrupt · lavoro', '24 cicli', 4));
    }
    return els;
  };
  return { conti, quadro };
})();
SL.registra('4.3.2', {
  titolo: 'Polling e interrupt',
  obiettivo: 'Obiettivo: calcolare il ritardo con cui il driver rileva un evento e confrontare il lavoro della CPU nel polling periodico e nel servizio con interrupt.',
  concetti: [['clock', 'Il controllo a intervalli'], ['interrupt', 'La notifica'], ['bilancio', 'Ritardo e lavoro']],
  filigrana: ['clock', 'interrupt', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'register', da: 'Dall’unità 4.3.1', t: 'Il bit READY', d: 'Il driver legge il registro STATUS per stabilire se il dato è disponibile.' },
      { sim: 'interrupt', da: 'Dall’unità 4.1.1', t: 'L’interrupt', d: 'Richiesta asincrona. La CPU può rinviarne la gestione, per esempio se IF vale 0 e l’interrupt è mascherabile.' },
      { sim: 'pila', da: 'Dall’unità 4.1.5', t: 'Il costo di un ingresso', d: 'All’ingresso la CPU salva lo stato necessario al ritorno. Il codice del kernel preserva anche i registri che usa.' }
    ],
    domanda: { d: 'Prima di proseguire: un driver controlla una periferica agli istanti 8, 16, 24 e 32 µs. A quale controllo scopre un evento avvenuto a 19 µs?', o: [
      { t: 'A quello di 24 µs', ok: true, fb: 'È il primo controllo successivo all’evento.' },
      { t: 'A quello di 16 µs', fb: 'A 16 µs l’evento non è ancora avvenuto.' },
      { t: 'A quello di 32 µs', fb: 'Il controllo di 24 µs è precedente, e trova già l’evento.' }
    ] }
  },
  idea: {
    titolo: 'Controllo periodico oppure notifica',
    termini: ['polling', 'richiesta di interruzione'],
    testo: [
      'Il sensore ha terminato la misura quando READY passa a 1. Per rilevare il cambiamento, il driver può leggere STATUS più volte. Questo controllo ripetuto prende il nome di [[polling]]. Nel polling continuo la CPU ripete il test senza svolgere altro lavoro fra due tentativi. Per tutta l’attesa la CPU resta attiva (busy waiting). Nel polling periodico il driver controlla a intervalli regolari e la CPU può eseguire altro codice fra i controlli.',
      'Con un controllo ogni 8 µs, il ritardo dipende dall’arrivo del dato. Un dato pronto appena dopo il controllo a 16 µs attende quasi 8 µs. Se arriva esattamente a 24 µs e il controller aggiorna lo stato prima del controllo, il ritardo è nullo. Con arrivi distribuiti uniformemente nel periodo, l’attesa media è di 4 µs. Dimezzare il periodo dimezza la media e raddoppia il numero di controlli al secondo.',
      { fig: 'scena', w: 720, h: 96, titolo: 'Un evento a 19 µs, con un controllo ogni 8 µs', nota: 'I controlli a 8 e a 16 µs trovano READY a 0. Quello a 24 µs scopre l’evento, con 5 µs di ritardo.', els: SL.unita432.quadro('g', { t: 19, p: 8 }, 3, { x: 16, y: 4, w: 690, T: 40 }) },
      'Un dispositivo può anche segnalare l’evento con una [[richiesta di interruzione]] (IRQ). Fra l’arrivo della richiesta e l’ingresso nel gestore possono trascorrere più cicli. La CPU può avere in corso un servizio di priorità più alta o aver disabilitato gli interrupt mascherabili.',
      'Nell’esperimento il gestore inizia 2 µs dopo l’evento. Un controllo costa 4 cicli di CPU, l’ingresso e il ritorno ne costano in tutto 24. Sei controlli costano quindi quanto un interrupt. Il confronto esclude il lavoro necessario per elaborare il campione, comune ai due casi.',
      'Durante una lunga pausa fra due eventi, una periferica che usa gli interrupt evita alla CPU molti controlli a vuoto. Una scheda di rete può combinare le tecniche. Il primo arrivo dopo una pausa provoca un interrupt. Il driver controlla poi la coda e preleva più dati per volta. Quando ha esaurito il lavoro, riabilita le notifiche.'
    ]
  },
  esperimento: {
    faremo: [
      'Il primo controllo avviene dopo un periodo. A parità di istante, il controller rende disponibile il dato prima che il driver legga STATUS. Il modello considera istantaneo il rilevamento e conteggia a parte i cicli di CPU.',
      'Si confrontino i periodi di 8 e 4 µs con un arrivo a 19 µs. Si ripeta il confronto a 24 µs. In questo secondo caso entrambi i controlli trovano subito il dato, con un costo diverso.'
    ],
    vedrai: [
      ['clock', 'L’asse del tempo', 'I segni sull’asse indicano i controlli. Le frecce indicano l’evento e, nel secondo scenario, l’inizio del gestore.'],
      ['lente', 'Il polling', 'I primi due riquadri mostrano l’istante del controllo utile, il ritardo e il costo dei controlli.'],
      ['interrupt', 'L’interrupt', 'Gli altri due riquadri mostrano l’istante di ingresso nel gestore, il ritardo e il costo fisso.']
    ]
  },
  lab: {
    titolo: 'Quanto costa rilevare un evento',
    scena: { w: 860, h: 190 },
    atti: ['L’evento', 'Il polling', 'L’interrupt', 'Il confronto'],
    controlli: [
      { id: 'p', tipo: 'scelta', eti: 'Periodo del polling', opzioni: [[4, '4 µs'], [8, '8 µs'], [16, '16 µs']], valore: 8 },
      { id: 't', tipo: 'scelta', eti: 'Istante dell’evento', opzioni: [[16, '16 µs'], [19, '19 µs'], [22, '22 µs'], [24, '24 µs'], [37, '37 µs']], valore: 19 }
    ],
    nota: 'A parità di istante l’evento precede il controllo. Ogni controllo costa 4 cicli. Con l’interrupt il gestore inizia 2 µs dopo l’evento e il costo fisso è di 24 cicli.',
    previsione: {
      domanda: (p) => 'Un evento avviene a ' + p.t + ' µs. Il driver controlla la periferica ogni ' + p.p + ' µs, a partire da ' + p.p + ' µs. Se i due istanti coincidono, il controllo trova già il dato. Qual è il ritardo del polling in microsecondi?',
      opzioni: (p) => { const c = SL.unita432.conti(p); return Array.from(new Set([c.ritardo, p.p, p.t % p.p, 2])).sort((a, b) => a - b).map((v) => [v, v + ' µs']); }
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'Il ritardo previsto era di ' + pred + ' µs. ') + (esito === 0 ? 'Il controllo a ' + p.t + ' µs trova il dato appena arrivato. Il ritardo è nullo.' : 'Il primo controllo utile avviene a ' + (p.t + esito) + ' µs. Il ritardo è di ' + esito + ' µs.'),
    costruisci(p) {
      const U = SL.unita432, passi = [], c = U.conti(p), t = p.t, per = p.p;
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'TEMPO IN MICROSECONDI', 'mono')].concat(U.quadro('q', p, f, { x: 24, y: 22, w: 812, conti: true, h: 58, gap: 12 }));
      const hud = (f) => [['Periodo', per + ' µs', 'a'], ['Ritardo del polling', f >= 2 ? c.ritardo + ' µs' : '·'], ['Lavoro del polling', f >= 3 ? c.cicli + ' cicli' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));
      const vuoti = c.n - 1, ist = Array.from({ length: vuoti }, (_, k) => (k + 1) * per);

      P(0, 0, 'L’evento', 'A ' + t + ' µs il dato è pronto e il controller porta READY a 1. Il bit resta a 1 fino al prelievo del dato. Il driver deve ancora rilevare l’evento.',
        { chiedi: { d: 'Il driver controlla ogni ' + per + ' µs, a partire da ' + per + ' µs. Quale controllo trova per primo READY a 1?', o: Array.from(new Set([c.quando - per, c.quando, c.quando + per])).filter((v) => v > 0).map((v) => 'Quello a ' + v + ' µs'), g: Array.from(new Set([c.quando - per, c.quando, c.quando + per])).filter((v) => v > 0).indexOf(c.quando), no: 'Occorre il primo multiplo di ' + per + ' uguale o superiore a ' + t + ', cioè ' + c.quando + '.' } });
      P(1, 1, 'I controlli a vuoto', vuoti === 0 ? 'Il dato arriva in tempo per il primo controllo.' : (vuoti === 1 ? 'Il controllo a ' + ist[0] + ' µs trova READY a 0.' : 'I controlli a ' + ist.slice(0, -1).join(', ') + ' e ' + ist[vuoti - 1] + ' µs trovano READY a 0.') + ' Ogni lettura dello stato costa 4 cicli di CPU.', { calc: 'controlli a vuoto: ' + vuoti });
      P(2, 1, 'Il controllo utile', 'Il controllo a ' + c.quando + ' µs trova READY a 1 e il driver preleva il dato. Dall’evento sono trascorsi ' + c.quando + ' − ' + t + ' = ' + c.ritardo + ' µs.', { calc: c.quando + ' − ' + t + ' = ' + c.ritardo + ' µs', esito: ['ritardo ' + c.ritardo + ' µs', 'si'] });
      P(3, 1, 'Il lavoro del polling', (vuoti === 0 ? 'È bastato il primo controllo.' : 'Il conteggio comprende anche il controllo che rileva il dato.') + ' Il lavoro della CPU ammonta a ' + c.n + ' × 4 = ' + c.cicli + ' cicli.', { calc: c.n + ' × 4 = ' + c.cicli + ' cicli' });
      P(4, 2, 'Il servizio con interrupt', 'Se il controller invia una richiesta a ' + t + ' µs, nel modello il gestore inizia a ' + c.irq + ' µs. Si evitano i controlli periodici. Ingresso e ritorno costano in tutto 24 cicli di CPU.', { calc: t + ' + 2 = ' + c.irq + ' µs · 24 cicli' });
      const tempo = c.ritardo === 2 ? 'I due metodi rilevano il dato nello stesso istante.' : c.ritardo < 2 ? 'Il controllo utile precede l’ingresso nel gestore di ' + (2 - c.ritardo) + ' µs.' : 'Il gestore inizia ' + (c.ritardo - 2) + ' µs prima del controllo utile.';
      const lavoro = c.cicli === 24 ? 'Sei controlli costano quanto un interrupt.' : (c.cicli < 24 ? 'Il polling' : 'L’interrupt') + ' richiede ' + Math.abs(24 - c.cicli) + ' cicli in meno.';
      P(5, 3, 'Il confronto', tempo + ' ' + lavoro, { calc: 'polling ' + c.ritardo + ' µs, ' + c.cicli + ' cicli · interrupt 2 µs, 24 cicli', esito: ['ritardo del polling ' + c.ritardo + ' µs', 'si'] });
      return { passi, esito: c.ritardo };
    }
  },
  bilancio: {
    regola: [
      'Il polling può essere continuo o periodico. Se il primo test si svolge dopo un periodo, il primo controllo utile cade al più piccolo multiplo positivo del periodo maggiore o uguale all’istante di arrivo. Anche quel controllo contribuisce al costo.',
      'Con gli interrupt il controller segnala l’evento. La latenza dipende dalle condizioni di consegna. Per confrontare i metodi occorre misurare sia il tempo di risposta sia il lavoro della CPU.'
    ],
    errori: [
      ['Preferire sempre il periodo più breve.', 'Con un arrivo a 24 µs i periodi di 4 e 8 µs danno entrambi ritardo nullo. Nel primo caso servono sei controlli, nel secondo tre.'],
      ['Considerare gratuito un interrupt.', 'Ogni ingresso comporta il salvataggio e il ripristino del contesto.'],
      ['Dedurre la strategia dalla sola frequenza media.', 'Con molti arrivi ravvicinati seguiti da lunghe pause si possono combinare interrupt e polling.']
    ],
    saFare: ['Determinare il controllo che scopre un evento.', 'Calcolare ritardo e lavoro del polling.', 'Confrontare polling e interrupt su un medesimo evento.'],
    esercizi: [
      { d: 'Un driver controlla una periferica ogni 10 µs, a partire da 10 µs. Un evento avviene a 34 µs. Con quanti microsecondi di ritardo il driver lo rileva?', segnaposto: 'Un numero', giuste: ['6', 'sei'],
        ok: 'Il primo controllo dopo l’evento è a 40 µs: 40 − 34 = 6.',
        diagnosi: [
          { se: ['4', 'quattro'], msg: 'Il quattro è la distanza dal controllo precedente, a 30 µs, avvenuto prima dell’evento.' },
          { se: ['40', 'quaranta'], msg: 'Il quaranta è l’istante della scoperta. Il ritardo si conta dall’evento.' },
          { se: ['10', 'dieci'], msg: 'Dieci microsecondi sono l’intervallo fra due controlli. A 34 µs ne sono già trascorsi quattro dal controllo precedente.' }
        ],
        altro: 'Si sottraggano 34 µs dall’istante del primo controllo utile.',
        indizi: ['I controlli avvengono a 10, 20, 30, 40 µs.', 'Il primo dopo l’evento è a 40 µs.', '40 − 34.'],
        svolgimento: ['Controlli: 10, 20, 30, 40.', 'Primo controllo utile: 40 µs.', 'Ritardo: 40 − 34 = 6 µs.'] },
      { d: 'I controlli iniziano a 10 µs e si ripetono ogni 10 µs. Ciascuno costa 4 cicli. Quanti cicli di CPU servono per rilevare un evento a 34 µs, compreso il controllo utile?', segnaposto: 'Un numero', giuste: ['16', 'sedici'],
        ok: 'I controlli sono quattro, a 10, 20, 30 e 40 µs: 4 × 4 = 16 cicli.',
        diagnosi: [
          { se: ['4', 'quattro'], msg: 'Quattro cicli sono il costo di un solo controllo. Vanno contati anche quelli a vuoto.' },
          { se: ['12', 'dodici'], msg: 'Va contato anche il controllo che scopre l’evento.' }
        ],
        altro: 'Si contino tutti i controlli fino a quello utile, compreso, e si moltiplichi per 4.',
        indizi: ['I controlli fino alla scoperta sono 4.', 'Ognuno costa 4 cicli.', '4 × 4.'],
        svolgimento: ['Controlli: 4.', 'Costo di ciascuno: 4 cicli.', 'Totale: 16 cicli.'] },
      { d: 'Una tastiera produce un evento ogni 200 ms. Il driver deve rilevarlo entro 1 ms. Un interrupt costa 24 cicli e ha un ritardo di 2 µs. Un controllo costa 4 cicli. Quale scelta rispetta la scadenza con meno lavoro per la CPU, qualunque sia l’istante del primo evento?', guida: 'Si scelga la risposta.', o: [
        { t: 'Un interrupt per evento', ok: true, fb: 'Il ritardo di 2 µs è inferiore a 1 ms e la CPU spende 24 cicli per evento.' },
        { t: 'Il polling ogni 1 ms', fb: 'La scadenza è rispettata. In 200 ms i 200 controlli costano però 800 cicli.' },
        { t: 'Il polling ogni 10 ms', fb: 'Un evento subito dopo un controllo può attendere quasi 10 ms.' }] }
    ],
    sfida: ['cslez4_3_02_io_interrupts_02', 'Frequenza e costo del polling']
  }
});
