'use strict';
SL.unita434 = (() => {
  const H2 = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0'), D2 = (x) => x.toFixed(2).replace('.', ',');
  const conti = (p) => { const irq = Math.ceil(p.n / p.b), fisso = 40 * irq, dati = 3 * p.n, dopo = 5 & ~p.ack; return { irq, fisso, dati, tot: fisso + dati, medio: (fisso + dati) / p.n, dopo, ready: dopo & 1, error: (dopo >> 2) & 1 }; };
  // fase: 0 la coda · 1 gli interrupt · 2 il costo fisso · 3 il costo dei dati · 4 il costo per campione · 5 la maschera · 6 STATUS dopo la scrittura
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conti(p), els = [], passo = (o.w - (c.irq - 1) * 6) / p.n;
    for (let i = 0; i < p.n; i++) {
      const g = Math.floor(i / p.b), fine = (i + 1) % p.b === 0 || i === p.n - 1;
      const pos = f === 0 ? i * o.w / p.n : i * passo + g * 6;
      els.push(el.cella(pre + 'c' + i, o.x + pos, o.y, (f === 0 ? o.w / p.n : passo) - 2, o.hc, '', f >= 3 ? 'on' : f >= 1 && fine ? 'att' : 'zero'));
    }
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const resto = p.n % p.b;
      const gruppi = p.b === 1 ? 'Un interrupt per campione.' : 'Gruppi di ' + p.b + ' campioni.';
      const ultimo = resto === 0 ? ' Tutti i gruppi sono completi.' : (resto === 1 ? ' A fine serie resta un campione.' : ' A fine serie restano ' + resto + ' campioni.');
      els.push(el.testo(pre + 'd', p.n + ' campioni. ' + gruppi + (f ? ultimo + ' In tutto ' + c.irq + ' interrupt.' : '') + (f >= 3 ? ' Il driver ha letto tutti i campioni.' : '')));
    }
    if (o.conti) {
      const y2 = o.y + o.hc + 18, w = (o.w - 3 * o.gap) / 4, y3 = y2 + o.h + 14, w3 = (o.w - 2 * o.gap) / 3;
      const B = (id, k, eti, txt, da) => el.box(pre + id, o.x + k * (w + o.gap), y2, w, o.h, eti, f >= da ? txt : '·', f === da ? 'att' : f > da ? 'on' : '', { cls: 'stretta' });
      els.push(B('q1', 0, 'interrupt', String(c.irq), 1), B('q2', 1, 'cicli fissi totali', c.irq + ' × 40 = ' + c.fisso, 2), B('q3', 2, 'cicli di lettura', p.n + ' × 3 = ' + c.dati, 3), B('q4', 3, 'cicli per campione', D2(c.medio), 4));
      els.push(el.box(pre + 's1', o.x, y3, w3, o.h, 'STATUS iniziale', '0x05 · ERROR 1 · READY 1', f === 5 ? 'att' : f > 5 ? 'on' : '', { cls: 'stretta' }),
        el.box(pre + 's2', o.x + w3 + o.gap, y3, w3, o.h, 'valore scritto', f >= 5 ? H2(p.ack) : '·', f === 5 ? 'att' : f > 5 ? 'on' : '', { cls: 'stretta' }),
        el.box(pre + 's3', o.x + 2 * (w3 + o.gap), y3, w3, o.h, 'STATUS dopo', f >= 6 ? H2(c.dopo) + ' · ERROR ' + c.error + ' · READY ' + c.ready : '·', f >= 6 ? (p.ack === 1 ? 'att' : 'err') : '', { cls: 'stretta' }));
    }
    return els;
  };
  return { H2, D2, conti, quadro };
})();
SL.registra('4.3.4', {
  titolo: 'Registri del dispositivo, costo e struttura del driver',
  obiettivo: 'Obiettivo: calcolare il costo del servizio di una coda a gruppi e scegliere la maschera che cancella un singolo flag di stato.',
  concetti: [['coda', 'Un interrupt per gruppo'], ['bilancio', 'Costo fisso e costo per dato'], ['flag', 'La scrittura di 1 per cancellare']],
  filigrana: ['coda', 'flag', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'interrupt', da: 'Dall’unità 4.3.2', t: 'Il costo di un interrupt', d: 'Ogni ingresso nel gestore costa lavoro al processore, anche se serve un solo dato.' },
      { sim: 'register', da: 'Dall’unità 4.3.1', t: 'Il registro STATUS', d: 'Contiene i flag del controller, uno per bit.' },
      { sim: 'gate', da: 'Dall’unità 1.5.1', t: 'AND e NOT', d: 'AND con 0 azzera un bit. AND con 1 lo conserva. NOT inverte il valore di ciascun bit.' }
    ],
    domanda: { d: 'Prima di proseguire: venticinque campioni sono suddivisi in gruppi di quattro. Quanti gruppi si formano, compreso quello incompleto?', o: [
      { t: '7', ok: true, fb: 'Sei gruppi pieni contengono 24 campioni, e il venticinquesimo ne forma un settimo.' },
      { t: '6', fb: 'Sei gruppi contengono 24 campioni. Ne resta uno, che va anch’esso servito.' },
      { t: '25', fb: 'Venticinque sarebbero i gruppi con un campione ciascuno.' }
    ] }
  },
  idea: {
    titolo: 'Il costo dei gruppi e la gestione dei flag',
    termini: ['raggruppamento degli interrupt', 'w1c'],
    testo: [
      'Un sensore invia al controller una serie di 25 campioni. Il gestore impiega 40 cicli di CPU per ogni ingresso e ritorno, più 3 cicli per leggere ciascun campione. Con un interrupt per campione il servizio richiede 25 × (40 + 3) = 1075 cicli.',
      'Con il [[raggruppamento degli interrupt]] il controller può avvisare la CPU ogni quattro campioni. Qui segnala anche la fine della serie se restano dati in coda. Sei gruppi contengono 24 campioni, il settimo ne contiene uno. Il servizio costa 7 × 40 + 25 × 3 = 355 cicli, cioè 14,2 per campione. Il primo campione di un gruppo completo attende però gli altri tre. Se il controller usasse solo la soglia di quattro, l’ultimo campione potrebbe restare in attesa.',
      { fig: 'scena', w: 720, h: 62, titolo: 'Venticinque campioni e una soglia di quattro', nota: 'Sette gruppi, sette interrupt. L’ultimo gruppo contiene un solo campione.', els: SL.unita434.quadro('g', { n: 25, b: 4, ack: 1 }, 1, { x: 10, y: 8, w: 700, hc: 34 }) },
      'Per completare il servizio, il driver deve anche aggiornare i flag del dispositivo. In questo controller la lettura dei dati lascia READY attivo. Al termine della serie il registro STATUS vale 0x05. Il bit 0 (peso 1) segnala con READY l’arrivo dei dati. Il bit 2 (peso 4) segnala con ERROR un errore ancora da esaminare.',
      'I due flag seguono la regola [[w1c|W1C]] (write one to clear). Scrivere 1 azzera il flag corrispondente. Scrivere 0 lo lascia invariato. Il driver ha letto i dati e vuole cancellare solo READY. Scrive perciò 0x01 e in STATUS rimane 0x04. Un altro flag che si attiva prima della scrittura è preservato se nella maschera il suo bit vale 0.',
      'Se il driver leggesse 0x05, togliesse il bit di READY e riscrivesse il valore ottenuto, invierebbe 0x04. Cancellerebbe così ERROR e lascerebbe READY a 1. Per calcolare lo stato finale si applica al valore iniziale l’AND con il complemento della maschera scritta.'
    ]
  },
  esperimento: {
    faremo: [
      'Si confrontino 25 e 40 campioni con una soglia di 8. Il controller segnala ogni gruppo completo e, a fine serie, l’eventuale gruppo residuo. Si contano solo il costo fisso di 40 cicli per interrupt e i 3 cicli per lettura.',
      'Al termine della serie il driver deve cancellare READY lasciando ERROR attivo. Si confrontino le scritture di 0x01, 0x04 e 0x05 a partire da STATUS uguale a 0x05. Durante la scrittura non arrivano altri eventi.'
    ],
    vedrai: [
      ['coda', 'La coda dei campioni', 'Una cella rappresenta un campione. Al secondo passo gli spazi separano i gruppi serviti con un interrupt ciascuno.'],
      ['bilancio', 'Il costo', 'La riga centrale riporta il numero di interrupt, le due componenti del costo e la media per campione.'],
      ['flag', 'Il registro STATUS', 'I tre riquadri distinguono lo stato iniziale, la maschera scritta e lo stato risultante.']
    ]
  },
  lab: {
    titolo: 'Una coda da servire, un flag da cancellare',
    scena: { w: 860, h: 230 },
    atti: ['La coda', 'Il costo', 'Il riconoscimento'],
    controlli: [
      { id: 'ack', tipo: 'scelta', eti: 'Valore scritto in STATUS', opzioni: [[0, '0x00'], [1, '0x01'], [4, '0x04'], [5, '0x05']], valore: 1 },
      { id: 'b', tipo: 'scelta', eti: 'Soglia di campioni', opzioni: [[1, '1'], [4, '4'], [8, '8']], valore: 4 },
      { id: 'n', tipo: 'scelta', eti: 'Campioni', opzioni: [[9, '9'], [25, '25'], [40, '40']], valore: 25 }
    ],
    nota: 'Ogni gruppo incompleto genera un interrupt a fine serie. Nel registro W1C il driver deve cancellare solo READY (peso 1) e preservare ERROR (peso 4).',
    previsione: {
      domanda: (p) => 'Il registro STATUS vale 0x05: READY ed ERROR sono entrambi a 1. Il registro segue la regola W1C. Il driver vi scrive ' + SL.unita434.H2(p.ack) + '. Quanto vale STATUS immediatamente dopo?',
      opzioni: () => [[0, '0x00'], [1, '0x01'], [4, '0x04'], [5, '0x05']]
    },
    confronto: (pred, esito, p) => {
      const H2 = SL.unita434.H2;
      return (pred === esito ? 'Previsione corretta. ' : 'Il valore previsto era ' + H2(pred) + '. ') + 'Scrivendo ' + H2(p.ack) + ' si ottiene ' + H2(esito) + '. ' + (p.ack === 1 ? 'È rimasto attivo soltanto ERROR.' : 'Per conservare solo ERROR occorre scrivere 0x01.');
    },
    costruisci(p) {
      const U = SL.unita434, H2 = U.H2, D2 = U.D2, passi = [], c = U.conti(p), resto = p.n % p.b;
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'CODA DEI CAMPIONI', 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 24, w: 820, hc: 30, conti: true, h: 58, gap: 12 }));
      const hud = (f) => [['Interrupt', f >= 1 ? String(c.irq) : '·', 'a'], ['Cicli complessivi', f >= 3 ? String(c.tot) : '·'], ['STATUS', f >= 6 ? H2(c.dopo) : '0x05', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      const pieni = Math.floor(p.n / p.b);
      const opzioni = [c.irq - 1, c.irq, c.irq + 1].map(String);
      const composti = (pieni === 1 ? 'Un gruppo completo contiene ' + p.b + ' campioni.' : 'Il controller ha formato ' + pieni + ' gruppi completi di ' + p.b + (p.b === 1 ? ' campione.' : ' campioni.')) + (resto === 1 ? ' L’ultimo campione forma un gruppo a sé.' : resto ? ' L’ultimo gruppo contiene altri ' + resto + ' campioni.' : ' Non restano campioni in coda.');
      P(0, 0, 'La coda', 'La serie comprende ' + p.n + ' campioni. ' + (p.b === 1 ? 'Ogni arrivo genera un interrupt.' : 'Il controller invia un interrupt ogni ' + p.b + ' campioni. A fine serie invia un altro interrupt solo se rimangono campioni da segnalare.'),
        { chiedi: { d: 'Quanti interrupt servono per questa serie?', o: opzioni, g: 1, no: composti + ' In tutto ' + c.irq + ' interrupt.' } });
      P(1, 0, 'Gli interrupt', composti + ' La CPU riceve ' + c.irq + ' interrupt.', { calc: 'interrupt: ' + c.irq });
      P(2, 1, 'Il costo degli ingressi', 'Ogni ingresso nel gestore costa 40 cicli, qualunque sia il numero di campioni serviti. Per ' + c.irq + ' interrupt: ' + c.irq + ' × 40 = ' + c.fisso + ' cicli.', { calc: c.irq + ' × 40 = ' + c.fisso });
      P(3, 1, 'Il costo delle letture', 'Il driver legge i campioni uno per volta, al costo di 3 cicli ciascuno: ' + p.n + ' × 3 = ' + c.dati + ' cicli. Questa parte resta invariata con qualunque raggruppamento.', { calc: p.n + ' × 3 = ' + c.dati });
      P(4, 1, 'Il costo per campione', 'Il servizio richiede ' + c.fisso + ' + ' + c.dati + ' = ' + c.tot + ' cicli. La media è di ' + D2(c.medio) + ' cicli per campione. ' + (p.b === 1 ? 'Di questi, 40 dipendono dall’interrupt e 3 dalla lettura.' : 'Rispetto a un interrupt per campione si risparmiano ' + (p.n * 43 - c.tot) + ' cicli sull’intera serie.'), { calc: c.tot + ' / ' + p.n + (c.tot * 100 % p.n ? ' ≈ ' : ' = ') + D2(c.medio) });
      const effetto = {
        0: 'Entrambi i flag restano attivi e READY continua a segnalare i dati già letti.',
        1: 'La maschera cancella READY. ERROR resta attivo e il driver può esaminare l’errore.',
        4: 'La maschera cancella ERROR prima che il driver lo esamini. READY rimane attivo.',
        5: 'La maschera cancella entrambi i flag. Si perde la segnalazione dell’errore ancora da esaminare.'
      };
      P(5, 2, 'Il valore scritto', 'Il driver ha letto tutti i campioni. Deve cancellare READY e lasciare ERROR a 1. Scrive la maschera ' + H2(p.ack) + ' nel registro W1C. Ogni bit a 1 indica un flag da cancellare.', { calc: 'STATUS = 0x05 · maschera ' + H2(p.ack) });
      P(6, 2, 'STATUS dopo la scrittura', effetto[p.ack] + ' STATUS vale ' + H2(c.dopo) + '.', { calc: '0x05 AND (NOT ' + H2(p.ack) + ') = ' + H2(c.dopo), esito: ['STATUS = ' + H2(c.dopo), p.ack === 1 ? 'si' : 'no'] });
      return { passi, esito: c.dopo };
    }
  },
  bilancio: {
    regola: [
      'Se il controller segnala anche i dati residui a fine serie, il numero di interrupt si ottiene dividendo il numero di campioni per la soglia e arrotondando per eccesso. Si sommano poi il costo degli interrupt e quello delle letture.',
      'In un registro W1C ogni bit scritto a 1 cancella il flag corrispondente. Per preservare un flag si scrive 0 in quella posizione.'
    ],
    errori: [
      ['Trascurare il gruppo incompleto.', 'Il modello prevede una notifica a fine serie solo se rimangono dati da segnalare.'],
      ['Riscrivere in STATUS i bit da conservare.', 'In un registro W1C si scrivono i bit da cancellare, e i flag dei bit a 0 restano invariati.'],
      ['Cancellare tutti i flag in blocco.', 'Se il driver cancella ERROR prima di esaminarlo può perdere la segnalazione.']
    ],
    saFare: ['Contare gli interrupt di una coda raggruppata.', 'Calcolare il costo totale e quello per campione.', 'Scegliere il valore da scrivere in un registro W1C.'],
    esercizi: [
      { d: 'Un controller riceve 30 campioni e invia un interrupt ogni 8 campioni. A fine serie segnala anche il gruppo incompleto. Un ingresso costa 40 cicli, la lettura di un campione 3. Quanti cicli occorrono complessivamente?', segnaposto: 'Un numero', giuste: ['250', 'duecentocinquanta'],
        ok: 'Gli interrupt sono 4: 4 × 40 + 30 × 3 = 160 + 90 = 250.',
        diagnosi: [
          { se: ['210'], msg: 'Trenta diviso otto dà 3 con resto 6. I sei campioni residui richiedono un quarto interrupt.' },
          { se: ['160'], msg: 'Mancano le letture dei campioni, 3 cicli ciascuna.' },
          { se: ['1290'], msg: 'Questo sarebbe il costo con un interrupt per campione.' }
        ],
        altro: 'Si contino gli interrupt arrotondando per eccesso, poi si sommino ingressi e letture.',
        indizi: ['30 / 8 = 3 con resto 6: gli interrupt sono 4.', 'Ingressi: 4 × 40.', 'Letture: 30 × 3.'],
        svolgimento: ['Interrupt: 4.', 'Ingressi: 4 × 40 = 160.', 'Letture: 30 × 3 = 90.', 'Totale: 250 cicli.'] },
      { d: 'Un registro W1C vale 0x05, con READY nel bit di peso 1 ed ERROR nel bit di peso 4. Quale maschera con un solo bit a 1 cancella ERROR? Si risponda in esadecimale.', segnaposto: 'Esadecimale', giuste: ['4', '04', '0x4', '0x04', '4h', '04h'],
        ok: 'Si scrive il peso del flag da cancellare: 0x04.',
        diagnosi: [
          { se: ['1', '01', '0x1', '0x01'], msg: 'Questo valore cancellerebbe READY. In un registro W1C si scrive il bit da cancellare.' },
          { se: ['5', '05', '0x5', '0x05'], msg: 'In questo modo si cancellerebbero entrambi i flag.' },
          { se: ['0', '00', '0x0', '0x00'], msg: 'Uno zero non cancella alcun flag.' }
        ],
        altro: 'Si scriva 1 soltanto nel bit del flag da cancellare.',
        indizi: ['Ogni 1 scritto cancella il proprio flag.', 'ERROR è il bit di peso 4.', 'Il valore è 0x04.'],
        svolgimento: ['Flag da cancellare: ERROR.', 'Peso di ERROR: 4.', 'Valore da scrivere: 0x04.'] },
      { d: 'I campioni arrivano a intervalli regolari e i gruppi sono tutti completi. Con 40 cicli per ingresso e 3 per lettura, cosa cambia passando da 4 a 16 campioni per interrupt?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il costo medio diminuisce e il primo campione di ogni gruppo attende di più', ok: true, fb: 'La quota fissa per campione scende da 10 a 2,5 cicli. Il primo campione attende 15 intervalli invece di 3.' },
        { t: 'Il costo per campione diminuisce, senza alcuno svantaggio', fb: 'Lo svantaggio è il ritardo: un campione deve attendere che il gruppo si riempia.' },
        { t: 'Il costo delle letture diminuisce', fb: 'Le letture costano 3 cicli per campione in ogni caso. Diminuisce il costo degli ingressi.' }] }
    ]
  }
});
