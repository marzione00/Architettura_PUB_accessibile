'use strict';
SL.unita445 = (() => {
  const conto = (p) => { const rx = p.b / 16, tx = p.b / 8, davanti = p.q + (p.usc === 'stessa' ? 1 : 0), coda = davanti * tx; return { rx, tx, davanti, coda, tot: rx + 1 + coda + tx, lat: (n) => rx + 1 + n * tx + tx }; };
  // fase: 0 il percorso · 1 la ricezione · 2 il ponte · 3 la coda · 4 l'invio · 5 il totale
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conto(p), els = [], py = o.h + 12, xs = [o.x], W = o.ws;
    for (let k = 0; k < 4; k++) xs.push(xs[k] + W[k] + o.gap);
    els.push(el.box(pre + 's', xs[0], o.y, W[0], o.h, 'sorgente', p.b + ' byte', f === 0 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'i', xs[1], o.y, W[1], o.h, 'link di ingresso', '16 byte/µs', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'p', xs[2], o.y, W[2], o.h, 'ponte', f < 1 ? '·' : f === 1 ? 'ricevuto' : f === 2 ? 'uscita 1' : f === 3 ? 'pronto' : 'inoltrato', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'u', xs[3], o.y, W[3], o.h, 'uscita 1 · verso la RAM', f < 3 ? '8 byte/µs' : f === 3 ? 'disponibile' : 'invio concluso', f === 3 || f === 4 ? 'att' : f > 4 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'r', xs[4], o.y, W[4], o.h, 'RAM', f >= 4 ? 'ricevuto' : '·', f >= 4 ? 'att' : '', { cls: 'stretta' }),
      el.box(pre + 'v', xs[3], o.y + py, W[3], o.h, 'uscita 2', p.usc === 'distinta' ? 'secondo flusso' : 'inattiva', p.usc === 'distinta' ? 'zero' : 'off', { cls: 'stretta' }),
      el.box(pre + 'w', xs[4], o.y + py, W[4], o.h, 'disco', p.usc === 'distinta' ? 'destinazione' : '·', p.usc === 'distinta' ? 'zero' : 'off', { cls: 'stretta' }));
    const tot = xs[4] + W[4] - o.x, wq = (tot - 4 * 10) / 5, yq = o.y + 2 * py + 14;
    [['ricezione', c.rx, 1], ['ponte', 1, 2], [f < 3 ? 'coda' : 'coda (' + c.davanti + ')', c.coda, 3], ['invio', c.tx, 4], ['latenza', c.tot, 5]].forEach((r, k) => els.push(el.box(pre + 'q' + k, o.x + k * (wq + 10), yq, wq, o.h, r[0], f >= r[2] ? r[1] + ' µs' : '·', f === r[2] ? 'att' : f > r[2] ? 'on' : '', { cls: 'stretta' })));
    if (el.testo && f >= 3) {
      const coda = els.find(e => e.id === pre + 'q2');
      coda.desc = false;
      els.push(el.testo(pre + 'attesa', 'Pacchetti da trasmettere prima di quello osservato sulla porta 1, ' + c.davanti + '. Attesa complessiva di ' + c.coda + ' µs.'));
    }
    return els;
  };
  return { conto, quadro };
})();
SL.registra('4.4.5', {
  titolo: 'Gerarchie e reti punto a punto',
  obiettivo: 'Obiettivo: calcolare il tempo che un pacchetto impiega ad attraversare due collegamenti e un ponte, e riconoscere i casi in cui un altro flusso lo rallenta.',
  concetti: [['bus', 'Collegamenti fra due componenti'], ['strati', 'Ponti di smistamento'], ['coda', 'L’attesa per l’uscita']],
  filigrana: ['bus', 'strati', 'coda'],
  richiami: {
    carte: [
      { sim: 'bus', da: 'Dall’unità 4.4.2', t: 'Link indipendenti', d: 'Con due percorsi indipendenti i flussi possono avanzare nello stesso istante.' },
      { sim: 'semaforo', da: 'Dall’unità 4.4.4', t: 'L’attesa', d: 'Con richieste simultanee a bus libero, l’attesa comprende i turni che precedono il proprio.' },
      { sim: 'pipeline', da: 'Dall’unità 3.5.1', t: 'La latenza', d: 'Per un’istruzione si misura dall’ingresso al completamento. Qui si segue invece un pacchetto dalla sorgente alla destinazione.' }
    ],
    domanda: { d: 'Prima di proseguire: un collegamento trasporta 8 byte ogni microsecondo. Quanti microsecondi impiega a trasmettere 64 byte?', o: [
      { t: '8 µs', ok: true, fb: '64 diviso 8 dà 8.' },
      { t: '512 µs', fb: 'La quantità va divisa per la velocità: 64 ÷ 8.' },
      { t: '4 µs', fb: 'Quattro microsecondi sarebbero sufficienti a 16 byte per microsecondo.' }
    ] }
  },
  idea: {
    titolo: 'Dal bus unico alla rete di collegamenti',
    termini: ['collegamento punto a punto', 'ponte', 'pacchetto', 'store-and-forward'],
    testo: [
      'Quando più flussi si contendono lo stesso bus, ogni trasferimento può ritardare gli altri. Un [[collegamento punto a punto]] unisce due soli componenti. Per raggiungere altri componenti si può passare attraverso un [[ponte]], che inoltra i dati da un collegamento all’altro. Più ponti in cascata formano una gerarchia. In PCI Express, per esempio, uno switch può apparire al software come un insieme di ponti.',
      'Il ponte del modello sceglie fra due uscite leggendo la destinazione del [[pacchetto]]. Con il metodo [[store-and-forward]] riceve tutti i byte prima di inoltrarli. Per calcolare la latenza si misura il tempo dall’inizio della trasmissione alla sorgente fino all’arrivo dell’ultimo byte. Nel modello si trascurano il ritardo di propagazione e il tempo di accesso alla memoria.',
      'Per ricevere un pacchetto di 64 byte a 16 byte/µs il ponte impiega 64 ÷ 16 = 4 µs. Per scegliere l’uscita occorre ancora 1 µs. In quel momento due pacchetti da 64 byte lo precedono e devono ancora partire. Alla velocità di 8 byte/µs ciascuno occupa l’uscita per 8 µs. L’attesa è di 16 µs e l’invio del pacchetto osservato ne richiede altri 8.',
      { fig: 'scena', w: 720, h: 222, titolo: 'Un pacchetto di 64 byte preceduto da due pacchetti', nota: 'Ricezione (4 µs), scelta dell’uscita (1 µs), coda (16 µs) e invio (8 µs) danno una latenza di 29 µs.', els: SL.unita445.quadro('g', { b: 64, q: 2, usc: 'solo' }, 5, { x: 10, y: 8, ws: [88, 150, 124, 196, 102], gap: 10, h: 54 }) },
      'Se un altro ingresso presenta un terzo pacchetto di 64 byte che ha la precedenza sulla stessa uscita, la latenza sale da 29 a 37 µs. Su un’uscita indipendente quel pacchetto può invece procedere in parallelo. La latenza resta di 29 µs perché il modello esclude altre risorse contese nel ponte.'
    ]
  },
  esperimento: {
    faremo: [
      'Il pacchetto diretto alla RAM esce dalla porta 1. La coda si misura quando il ponte ha finito di scegliere l’uscita. Il controllo indica quanti pacchetti restano da trasmettere per intero davanti a quello osservato.',
      'Il secondo flusso arriva da un altro ingresso. Se usa la porta 1 aggiunge un pacchetto a quelli indicati dal controllo. Se usa la porta 2 raggiunge il disco su un percorso indipendente.'
    ],
    vedrai: [
      ['bus', 'Il percorso', 'In alto: sorgente, link di ingresso, ponte, uscite e destinatari.'],
      ['tabella', 'I tempi', 'In basso: le quattro parti e la latenza totale, in microsecondi.']
    ]
  },
  lab: {
    titolo: 'Il percorso di un pacchetto',
    scena: { w: 860, h: 240 },
    atti: ['Il percorso', 'Nel ponte', 'In uscita', 'La latenza'],
    controlli: [
      { id: 'b', tipo: 'scelta', eti: 'Pacchetto', opzioni: [[32, '32 byte'], [64, '64 byte'], [128, '128 byte']], valore: 64 },
      { id: 'q', tipo: 'scelta', eti: 'Coda iniziale in pacchetti', opzioni: [[0, '0'], [1, '1'], [2, '2']], valore: 2 },
      { id: 'usc', tipo: 'scelta', eti: 'Secondo flusso', opzioni: [['solo', 'assente'], ['stessa', 'un pacchetto in più davanti'], ['distinta', 'uscita indipendente']], valore: 'solo' }
    ],
    nota: 'Tutti i pacchetti hanno la stessa dimensione. Si trascurano i tempi di propagazione e di accesso alla RAM.',
    previsione: {
      domanda: (p) => 'Il ponte riceve ' + p.b + ' byte a 16 byte/µs e impiega 1 µs per scegliere l’uscita da 8 byte/µs. A quel punto ' + (p.q === 0 ? 'la coda iniziale è vuota.' : p.q === 1 ? 'resta da inviare un pacchetto intero.' : 'restano da inviare ' + p.q + ' pacchetti interi.') + (p.usc === 'solo' ? '' : p.usc === 'stessa' ? ' Un altro ingresso aggiunge un ulteriore pacchetto con precedenza sulla stessa uscita.' : ' Un altro ingresso usa un’uscita indipendente.') + ' Qual è la latenza del pacchetto osservato?',
      opzioni: (p) => { const c = SL.unita445.conto(p); return [c.lat(p.q) - 1, c.lat(p.q), c.lat(p.q + 1)].map((v) => [v, v + ' µs']); }
    },
    confronto: (pred, esito, p) => {
      const c = SL.unita445.conto(p);
      const esitoTesto = 'La latenza è di ' + esito + ' µs.';
      if (pred === esito) return 'Previsione corretta. ' + esitoTesto;
      const ponte = pred === c.lat(p.q) - 1 ? ' La scelta dell’uscita richiede 1 µs.' : '';
      const flusso = p.usc === 'stessa' ? ' Il pacchetto dell’altro ingresso aggiunge ' + c.tx + ' µs alla coda.' : p.usc === 'distinta' ? ' L’uscita indipendente lascia invariata la coda.' : ' Il numero di pacchetti che precedono quello osservato è ' + p.q + '.';
      return 'La previsione indicava ' + pred + ' µs. ' + esitoTesto + ponte + flusso;
    },
    costruisci(p) {
      const U = SL.unita445, c = U.conto(p), passi = [];
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 6, ws: [112, 150, 160, 236, 122], gap: 10, h: 56 });
      const hud = (f) => [['Fin qui', (f >= 4 ? c.tot : f === 3 ? c.rx + 1 + c.coda : f === 2 ? c.rx + 1 : f === 1 ? c.rx : 0) + ' µs', 'a'], ['Pacchetti precedenti', f >= 3 ? String(c.davanti) : '·'], ['Latenza', f >= 5 ? c.tot + ' µs' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Il percorso', 'La sorgente deve consegnare alla RAM un pacchetto di ' + p.b + ' byte. Il percorso attraversa il link di ingresso, il ponte e l’uscita 1. Il tempo si misura da quando la sorgente comincia a inviare il primo byte.', {});
      P(1, 0, 'La ricezione', 'Il link di ingresso trasporta 16 byte per microsecondo: il ponte riceve l’ultimo byte dopo ' + p.b + ' ÷ 16 = ' + c.rx + ' µs. Fino a tale istante trattiene il pacchetto.', { calc: p.b + ' ÷ 16 = ' + c.rx + ' µs', chiedi: { d: 'Il ponte ha ricevuto metà del pacchetto. Può già iniziarne la ritrasmissione?', o: ['Sì, byte per byte', 'No, attende l’ultimo byte'], g: 1, no: 'Con il metodo store-and-forward il ponte ritrasmette soltanto pacchetti interi.' } });
      P(2, 1, 'Il ponte', 'Ricevuto l’intero pacchetto, il ponte legge il destinatario e seleziona l’uscita 1, quella verso la RAM. L’operazione richiede 1 µs.', { calc: c.rx + ' + 1 = ' + (c.rx + 1) + ' µs' });
      P(3, 2, 'La coda', 'Alla fine della selezione ' + (p.q === 0 ? 'la coda iniziale è vuota.' : p.q === 1 ? 'resta un pacchetto da inviare per intero.' : 'restano ' + p.q + ' pacchetti da inviare per intero.') + (p.usc === 'stessa' ? ' L’altro ingresso aggiunge un pacchetto con precedenza sulla porta 1.' : p.usc === 'distinta' ? ' Il secondo flusso passa dalla porta 2.' : '') + (c.davanti === 0 ? ' La porta 1 è subito disponibile.' : ' Ogni pacchetto in coda occupa la porta 1 per ' + p.b + ' ÷ 8 = ' + c.tx + ' µs. Dopo ' + c.coda + ' µs la porta 1 è disponibile.'), { calc: c.davanti + ' × ' + c.tx + ' = ' + c.coda + ' µs di coda' });
      P(4, 2, 'L’invio', 'La porta 1 trasmette ' + p.b + ' byte a 8 byte/µs. L’invio dura ' + c.tx + ' µs e termina con l’arrivo dell’ultimo byte alla RAM.', { calc: p.b + ' ÷ 8 = ' + c.tx + ' µs' });
      P(5, 3, 'La latenza', 'La latenza di ' + c.tot + ' µs comprende ' + c.rx + ' µs di ricezione, 1 µs di selezione, ' + c.coda + ' µs di attesa e ' + c.tx + ' µs di invio.' + (p.usc === 'distinta' ? ' Il secondo flusso usa risorse indipendenti e lascia invariata la latenza.' : p.usc === 'stessa' ? ' Il pacchetto del secondo flusso contribuisce all’attesa per ' + c.tx + ' µs.' : ''), { calc: c.rx + ' + 1 + ' + c.coda + ' + ' + c.tx + ' = ' + c.tot + ' µs', esito: [c.tot + ' µs', ''] });
      return { passi, esito: c.tot };
    }
  },
  bilancio: {
    regola: [
      'Nel modello la latenza comprende ricezione, scelta dell’uscita, attesa e invio. Su ogni collegamento il tempo di trasmissione è il rapporto fra il numero di byte e la velocità in byte al secondo.',
      'Per la coda conta il lavoro ancora da svolgere sull’uscita scelta. Se un invio è già iniziato si conta soltanto il tempo che manca a completarlo.'
    ],
    errori: [
      ['Impiegare la medesima velocità per i due collegamenti.', 'Ogni collegamento ha la propria, e i due tempi vanno calcolati separatamente.'],
      ['Trascurare il tempo del ponte.', 'Anche la selezione dell’uscita richiede tempo, in questo caso 1 µs.'],
      ['Considerare un rallentamento un flusso su un’altra uscita.', 'Nel modello i due flussi hanno ingressi separati e possono usare in parallelo le due uscite.']
    ],
    saFare: ['Calcolare il tempo di ricezione e di invio di un pacchetto.', 'Calcolare l’attesa in coda.', 'Stabilire se un secondo flusso rallenta il pacchetto.'],
    esercizi: [
      { d: 'Un pacchetto di 128 byte entra in un ponte store-and-forward a 16 byte per microsecondo. Il ponte impiega 1 µs. L’uscita è libera e trasporta 8 byte per microsecondo. Qual è la latenza, in microsecondi?', segnaposto: 'Un numero', giuste: ['25', '25µs', '25μs', '25us', '25microsecondi'],
        ok: '128 ÷ 16 = 8, poi 1, poi 128 ÷ 8 = 16: complessivamente 25 µs.',
        diagnosi: [
          { se: ['24', '24µs', '24μs', '24us'], msg: 'Manca il microsecondo impiegato dal ponte.' },
          { se: ['17', '17µs', '17μs', '17us'], msg: 'L’uscita trasporta 8 byte per microsecondo, la metà dell’ingresso: l’invio dura 16 µs.' },
          { se: ['33', '33µs', '33μs', '33us'], msg: 'L’ingresso trasporta 16 byte per microsecondo: la ricezione dura 8 µs.' }
        ],
        altro: 'A coda vuota rimangono i tempi di ricezione, selezione dell’uscita e invio.',
        indizi: ['Ricezione: 128 ÷ 16.', 'Invio: 128 ÷ 8.', '8 + 1 + 16 = 25.'],
        svolgimento: ['Ricezione: 128 ÷ 16 = 8 µs.', 'Ponte: 1 µs.', 'Coda: 0 µs.', 'Invio: 128 ÷ 8 = 16 µs.', 'Latenza: 25 µs.'] },
      { d: 'Quando un pacchetto di 128 byte entra nella coda di uscita, prima del suo turno restano da trasmettere tre pacchetti interi da 128 byte ciascuno. L’uscita trasporta 8 byte per microsecondo. Quanto dura la sola attesa in coda, in microsecondi?', segnaposto: 'Un numero', giuste: ['48', '48µs', '48μs', '48us', '48microsecondi'],
        ok: 'Ogni pacchetto occupa l’uscita per 16 µs, e 3 × 16 = 48.',
        diagnosi: [
          { se: ['24', '24µs', '24μs', '24us'], msg: 'La coda si esaurisce alla velocità dell’uscita, 8 byte per microsecondo: 16 µs per pacchetto.' },
          { se: ['16', '16µs', '16μs', '16us'], msg: 'Questo è il tempo di un pacchetto. I pacchetti che precedono sono tre.' },
          { se: ['73', '73µs', '73μs', '73us'], msg: 'Per la sola attesa contano esclusivamente i tre pacchetti precedenti.' },
          { se: ['64', '64µs', '64μs', '64us'], msg: '64 µs comprendono anche l’invio del pacchetto osservato. L’attesa termina quando questo invio inizia.' }
        ],
        altro: 'Tre invii di uguale durata precedono il pacchetto. Il tempo di un invio si ricava dalla velocità di uscita.',
        indizi: ['Un pacchetto: 128 byte ÷ (8 byte/µs).', '128 ÷ 8 = 16 µs.', '3 × 16 = 48.'],
        svolgimento: ['Un pacchetto sull’uscita: 16 µs.', 'Tre pacchetti: 48 µs.'] },
      { d: 'Un secondo flusso attraversa il ponte su un ingresso e un’uscita indipendenti, senza contesa interna. Quale effetto ha sulla latenza del pacchetto osservato?', guida: 'Si scelga la risposta.', o: [
        { t: 'Nessuno, poiché le due uscite operano insieme', ok: true, fb: 'Il ponte può inoltrare i due pacchetti in parallelo.' },
        { t: 'Un aumento pari al tempo di un invio', fb: 'Questo accadrebbe se il secondo flusso inserisse davanti al primo un pacchetto uguale sulla stessa uscita.' },
        { t: 'Un raddoppio', fb: 'I due flussi impiegano risorse diverse e procedono in parallelo.' }] }
    ],
    sfida: ['cslez4_4_05_buses_05', 'Collegamenti bidirezionali, code e latenza']
  }
});
