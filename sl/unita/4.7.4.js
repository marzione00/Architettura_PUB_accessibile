'use strict';
SL.unita474 = (() => {
  const H = (v) => '0x' + v.toString(16).toUpperCase();
  const esito = (p) => (p.op === 'ptr' ? 'no' : p.op === 'ok' ? 34 : 17);
  // fase: 0 tre nomi · 1 la scrittura · 2 la sincronizzazione · 3 il descrittore · 4 la traduzione · 5 la lettura
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], w3 = (o.w - 20) / 3, cpu = 0x9000 + p.off, ram = 0x3000 + p.off, dma = 0x5000 + p.off, sinc = p.op !== 'cache', ok = p.op !== 'ptr', e = esito(p), nelDesc = ok ? dma : cpu;
    const B = (id, col, riga, et, txt, st) => els.push(el.box(pre + id, o.x + col * (w3 + 10), o.y + riga * (o.h + 14), w3, o.h, et, txt, st, { cls: 'stretta' }));
    B('a', 0, 0, 'il programma usa', H(cpu), f === 0 ? 'att' : 'on');
    B('b', 1, 0, 'cache del processore', f >= 1 ? '34' : '17', f === 1 ? 'att' : 'on');
    B('c', 2, 0, 'RAM · posizione ' + H(ram), f >= 2 && sinc ? '34' : '17', f === 2 ? (sinc ? 'att' : 'err') : f >= 5 && ok ? 'att' : 'on');
    B('d', 0, 1, 'descrittore · indirizzo', f >= 3 ? H(nelDesc) : '·', f === 3 ? 'att' : f > 3 ? (ok ? 'on' : 'err') : '');
    B('e', 1, 1, 'IOMMU · esito', f >= 4 ? (ok ? H(ram) : 'rifiutato') : '·', f === 4 ? (ok ? 'att' : 'err') : f > 4 ? (ok ? 'on' : 'err') : '');
    B('f', 2, 1, 'il dispositivo riceve', f >= 5 ? (e === 'no' ? 'nulla' : String(e)) : '·', f >= 5 ? (e === 34 ? 'att' : 'err') : '');
    return els;
  };
  return { H, esito, quadro };
})();
SL.registra('4.7.4', {
  titolo: 'Coerenza, ordinamento e indirizzi visibili al dispositivo',
  obiettivo: 'Obiettivo: ricavare l’indirizzo del byte per il dispositivo e distinguere gli effetti della sincronizzazione del buffer e dell’ordine di pubblicazione.',
  concetti: [['puntatore', 'Gli indirizzi di uno stesso byte'], ['cache', 'Il dato aggiornato può trovarsi altrove'], ['scudo', 'Un filtro sugli accessi del dispositivo']],
  filigrana: ['cache', 'puntatore', 'scudo'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 4.7.2', t: 'Il descrittore di trasferimento', d: 'Contiene l’indirizzo che il dispositivo presenterà sul bus.' },
      { sim: 'cache', da: 'Dall’unità 4.5.3', t: 'La cache', d: 'Una cache conserva copie dei dati in una memoria più veloce. Nel capitolo sui dischi conteneva blocchi già letti. Qui si considera la cache della CPU.' },
      { sim: 'tabella', da: 'Dall’unità 4.4.1', t: 'La mappa degli indirizzi', d: 'Nel modello del bus la mappa associa intervalli di indirizzi ai componenti che rispondono.' }
    ],
    domanda: { d: 'Prima di proseguire: la CPU aggiorna un byte nella cache e rinvia la scrittura in RAM. Che cosa contiene la RAM prima di tale scrittura?', o: [
      { t: 'Il valore precedente', ok: true, fb: 'In questo caso la scrittura in RAM è differita.' },
      { t: 'Il valore nuovo', fb: 'La modifica è avvenuta nella cache. La memoria la riceverà in seguito.' },
      { t: 'Nessun valore', fb: 'La memoria conserva il proprio contenuto, cioè il valore precedente.' }
    ] }
  },
  idea: {
    titolo: 'L’indirizzo corretto e il dato corretto',
    termini: ['indirizzo dma', 'iommu', 'sincronizzazione del buffer'],
    testo: [
      'Il programma accede a un byte con l’indirizzo 0x900C. La CPU traduce questo indirizzo nella posizione 0x300C della RAM. Per lo stesso byte il sistema fornisce al driver un [[indirizzo dma|indirizzo DMA]], qui 0x500C. È questo il valore da inserire nel descrittore. Su altre macchine l’indirizzo DMA può coincidere con la posizione in RAM.',
      'Nel sistema dell’esempio la [[iommu|IOMMU]] (Input/Output Memory Management Unit) traduce gli indirizzi usati dal dispositivo e controlla i permessi di accesso. Per questa lettura il sistema ha configurato una sola corrispondenza. La pagina che comincia a 0x5000 per il dispositivo inizia a 0x3000 nella RAM. Lo scostamento 0xC si conserva nella traduzione. Per 0x900C manca invece una corrispondenza e la lettura viene respinta.',
      { fig: 'scena', w: 720, h: 138, titolo: 'Una preparazione corretta', nota: 'La IOMMU traduce 0x500C in 0x300C. Il dispositivo legge 34 perché il driver ha già reso visibile la modifica in RAM.', els: SL.unita474.quadro('g', { off: 12, op: 'ok' }, 5, { x: 10, y: 0, w: 700, h: 54 }) },
      'Un indirizzo valido permette di raggiungere il byte. Per stabilire quale valore si legge occorre sapere se il dispositivo vede le modifiche della CPU. Nel modello la CPU scrive 34 nella propria cache e rinvia la scrittura in RAM. Il dispositivo legge solo dalla RAM, dove rimane 17 fino alla [[sincronizzazione del buffer]].',
      'In uscita il driver rende visibili al dispositivo le modifiche della CPU. Nella direzione opposta, dopo il completamento, deve assicurarsi che la CPU legga i dati ricevuti anche se conserva una vecchia copia nella cache. Le operazioni necessarie dipendono da come il sistema mantiene la coerenza fra le copie.',
      'Anche con memoria coerente conta l’ordine in cui le scritture diventano visibili. Se il dispositivo vedesse il segnale di disponibilità prima della nuova lunghezza, potrebbe avviare un trasferimento con la lunghezza precedente. Il driver usa i meccanismi di ordinamento della piattaforma, per esempio una barriera di memoria, per rendere visibili i campi del descrittore prima di pubblicarlo.'
    ]
  },
  esperimento: {
    faremo: [
      'La CPU modifica un byte da 17 a 34. Si scelgono la posizione del byte nella pagina e il modo in cui il driver prepara la lettura DMA.',
      'Il confronto fra le tre preparazioni permette di distinguere una lettura che restituisce il valore precedente da un accesso che la IOMMU respinge. Il descrittore viene sempre pubblicato dopo la scrittura dei suoi campi.'
    ],
    vedrai: [
      ['cache', 'Il dato', 'In alto: l’indirizzo impiegato dal programma, il valore nella cache e il valore nella RAM.'],
      ['scudo', 'L’accesso del dispositivo', 'In basso: l’indirizzo nel descrittore, la risposta della IOMMU e il byte ricevuto.']
    ]
  },
  lab: {
    titolo: 'Il dato letto dal dispositivo',
    scena: { w: 860, h: 140 },
    atti: ['Gli indirizzi', 'Il dato', 'La richiesta', 'La lettura'],
    controlli: [
      { id: 'off', tipo: 'scelta', eti: 'Scostamento', opzioni: [[0, '0'], [12, '12'], [40, '40']], valore: 12 },
      { id: 'op', tipo: 'scelta', eti: 'Il driver', opzioni: [['ok', 'sincronizza e usa l’indirizzo DMA'], ['cache', 'usa l’indirizzo DMA, senza sincronizzare'], ['ptr', 'sincronizza e usa l’indirizzo del programma']], valore: 'ok' }
    ],
    nota: 'Basi della pagina del buffer per il programma, la RAM e il DMA rispettivamente 0x9000, 0x3000 e 0x5000. La IOMMU accetta solo la pagina DMA. Il dispositivo legge dalla RAM, che qui si aggiorna solo con la sincronizzazione.',
    previsione: {
      domanda: (p) => 'La CPU modifica un byte da 17 a 34 nella cache. Lo scostamento nella pagina è ' + p.off + '. La RAM conserva 17 fino alla sincronizzazione. Il driver ' + (p.op === 'ok' ? 'sincronizza il buffer e scrive nel descrittore l’indirizzo DMA' : p.op === 'cache' ? 'scrive nel descrittore l’indirizzo DMA, senza sincronizzare il buffer' : 'sincronizza il buffer e scrive nel descrittore l’indirizzo impiegato dal programma') + '. Che cosa riceve il dispositivo?',
      opzioni: () => [[34, 'Il valore nuovo, 34'], [17, 'Il valore precedente, 17'], ['no', 'Nulla, poiché l’accesso è respinto']]
    },
    confronto: (pred, esito) => { const N = { 34: 'il valore nuovo', 17: 'il valore precedente', no: 'un accesso respinto' }; return 'La previsione indicava ' + N[pred] + '. L’esito è ' + N[esito] + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : esito === 17 ? 'Senza sincronizzazione il 34 resta nella cache, e la RAM contiene ancora 17.' : esito === 'no' ? 'L’indirizzo del programma è escluso da quelli che la IOMMU concede al dispositivo.' : 'La RAM è aggiornata e la IOMMU traduce l’indirizzo del dispositivo.'); },
    costruisci(p) {
      const U = SL.unita474, H = U.H, passi = [], cpu = 0x9000 + p.off, ram = 0x3000 + p.off, dma = 0x5000 + p.off, sinc = p.op !== 'cache', ok = p.op !== 'ptr', e = U.esito(p);
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, h: 56 });
      const hud = (f) => [['Nella RAM', f >= 2 && sinc ? '34' : '17', 'a'], ['Nel descrittore', f >= 3 ? H(ok ? dma : cpu) : '·'], ['Riceve', f >= 5 ? (e === 'no' ? 'nulla' : String(e)) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Tre indirizzi per un byte', 'Lo scostamento nella pagina è ' + p.off + ', ossia ' + H(p.off) + '. Aggiungendolo alle tre basi si ottengono ' + H(cpu) + ' per il programma, ' + H(ram) + ' per la RAM e ' + H(dma) + ' per il dispositivo.', { calc: '0x5000 + ' + H(p.off) + ' = ' + H(dma) });
      P(1, 1, 'La scrittura del processore', 'Il programma scrive 34 nel byte, che valeva 17. La scrittura giunge nella cache del processore, mentre la RAM contiene ancora 17.', { calc: 'cache 34 · RAM 17' });
      P(2, 1, sinc ? 'La sincronizzazione' : 'La sincronizzazione mancata', sinc ? 'Prima di cedere il buffer, il driver fa riportare nella RAM le modifiche rimaste nella cache. Ora anche la RAM contiene 34.' : 'Il driver prosegue senza sincronizzare il buffer. Il 34 rimane nella cache della CPU e la RAM contiene ancora 17.', { calc: sinc ? 'cache 34 · RAM 34' : 'cache 34 · RAM 17', chiedi: { d: 'Se la IOMMU autorizza l’accesso, da dove legge il dispositivo in questo modello?', o: ['Dalla cache del processore', 'Dalla RAM'], g: 1, no: 'Qui il dispositivo non ha accesso alle modifiche ancora presenti soltanto nella cache.' } });
      P(3, 2, 'Il descrittore', ok ? 'Il driver scrive nel descrittore l’indirizzo DMA del byte, ' + H(dma) + ', e pubblica la richiesta.' : 'Il driver scrive nel descrittore il medesimo indirizzo impiegato dal programma, ' + H(cpu) + ', e pubblica la richiesta. Per il processore tale indirizzo è valido.', { calc: 'descrittore: ' + H(ok ? dma : cpu) });
      P(4, 3, ok ? 'La traduzione' : 'Il rifiuto', ok ? 'Il dispositivo presenta ' + H(dma) + '. La IOMMU lo individua fra gli indirizzi assegnati al dispositivo, e lo traduce nella posizione ' + H(ram) + ' della RAM.' : 'Il dispositivo presenta ' + H(cpu) + '. L’indirizzo cade fuori dall’unica pagina assegnata al dispositivo, che inizia a 0x5000. L’accesso è respinto prima di raggiungere la memoria.', { calc: ok ? H(dma) + ' → ' + H(ram) : H(cpu) + ' → nessuna traduzione' });
      P(5, 3, e === 34 ? 'La lettura' : e === 17 ? 'Un dato superato' : 'Nessun dato', e === 34 ? 'Il dispositivo legge la posizione ' + H(ram) + ' e riceve 34, il valore scritto dal programma.' : e === 17 ? 'Il dispositivo legge la posizione ' + H(ram) + ' e riceve 17. La modifica è rimasta nella cache.' : 'Il valore 34 è in RAM. Il dispositivo non riceve alcun byte perché manca una traduzione per l’indirizzo fornito.', { calc: e === 'no' ? 'trasferimento fallito' : 'byte ricevuto: ' + e, esito: [e === 'no' ? 'accesso respinto' : 'riceve ' + e, e === 34 ? 'si' : 'no'] });
      return { passi, esito: e };
    }
  },
  bilancio: {
    regola: [
      'Il descrittore contiene l’indirizzo DMA fornito dal sistema. I suoi campi devono essere visibili al dispositivo prima del segnale di disponibilità.',
      'Il driver sincronizza il buffer secondo la direzione dello scambio, in modo che chi legge veda i dati aggiornati.'
    ],
    errori: [
      ['Fornire al dispositivo l’indirizzo impiegato dal programma.', 'Nel modello la IOMMU non traduce gli indirizzi della pagina usata dal programma.'],
      ['Omettere la sincronizzazione poiché l’indirizzo è corretto.', 'Su una macchina priva di coerenza automatica il dispositivo può leggere un valore precedente.'],
      ['Pubblicare un descrittore prima che i campi siano visibili.', 'Anche con memoria coerente il dispositivo potrebbe usare la lunghezza della richiesta precedente.']
    ],
    saFare: ['Distinguere i tre indirizzi di una medesima cella.', 'Spiegare il ruolo della IOMMU.', 'Riconoscere l’effetto di una sincronizzazione mancata.'],
    esercizi: [
      { d: 'La pagina di un buffer è vista dal programma a 0x9000, si trova nella RAM a 0x3000 e ha indirizzo DMA 0x5000. Quale indirizzo va scritto nel descrittore per il byte di scostamento 0x2C? Si risponda in esadecimale.', segnaposto: 'Un indirizzo', giuste: ['502c', '0x502c', '502ch'],
        ok: 'Al dispositivo va l’indirizzo DMA: 0x5000 + 0x2C = 0x502C.',
        diagnosi: [
          { se: ['902c', '0x902c'], msg: 'Questo è l’indirizzo usato dal programma. La base indicata per il DMA è 0x5000.' },
          { se: ['302c', '0x302c'], msg: 'Questa è la posizione nella RAM. Il dispositivo deve presentare l’indirizzo DMA, che la IOMMU traduce.' },
          { se: ['5000', '0x5000'], msg: 'Questo è l’inizio della pagina. Va aggiunto lo scostamento 0x2C.' }
        ],
        altro: 'L’indirizzo è diverso. Si parta dall’indirizzo DMA della pagina e si aggiunga lo scostamento.',
        indizi: ['Il dispositivo impiega l’indirizzo DMA.', 'La pagina ha indirizzo DMA 0x5000.', '0x5000 + 0x2C = 0x502C.'],
        svolgimento: ['Numerazione corretta: indirizzo DMA.', 'Base: 0x5000.', 'Indirizzo: 0x502C.'] },
      { d: 'La CPU modifica un byte da 17 a 34 solo nella cache. Il dispositivo legge dalla RAM, che si aggiorna solo alla sincronizzazione. Che cosa legge se il driver usa l’indirizzo DMA corretto e omette la sincronizzazione?', guida: 'Si scelga la risposta.', o: [
        { t: '17, il valore ancora presente nella RAM', ok: true, fb: 'Il 34 è rimasto nella cache del processore, inaccessibile al dispositivo.' },
        { t: '34, il valore più recente', fb: 'Il valore recente si trova nella cache. Il dispositivo legge la RAM.' },
        { t: 'Nulla, poiché la IOMMU respinge l’accesso', fb: 'L’indirizzo è corretto, e la IOMMU lo traduce. L’errore riguarda il contenuto.' }] },
      { d: 'Qual è il compito della IOMMU?', guida: 'Si scelga la risposta.', o: [
        { t: 'Tradurre gli indirizzi presentati dai dispositivi, concedendo a ciascuno soltanto la memoria assegnata', ok: true, fb: 'Essa opera insieme da traduttore e da filtro.' },
        { t: 'Riportare nella RAM le modifiche rimaste nella cache', fb: 'Nel modello il driver richiede questa operazione quando sincronizza il buffer in uscita.' },
        { t: 'Stabilire quale dispositivo ottiene il bus', fb: 'Questo è il compito dell’arbitro.' }] }
    ]
  }
});
