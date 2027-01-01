'use strict';
SL.unita415 = (() => {
  const H = SL.kern.H;
  const conti = (p) => { const top = p.r, base = top - top % 16, cod = p.e === 'pf', hw = 40 + (cod ? 8 : 0), sw = (p.n + (cod ? 0 : 1)) * 8; return { top, base, cod, hw, sw, slot: base - 48, fine: base - hw - sw, tot: top - (base - hw - sw) }; };
  // fase: 0 la cima iniziale · 1 l'allineamento · 2 i cinque campi · 3 il codice di errore o lo zero · 4 i registri · 5 il bilancio
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conti(p), els = [], campi = ['SS', 'RSP del programma', 'RFLAGS', 'CS', 'RIP di ripresa'];
    const righe = [{ a: c.top, txt: 'cima iniziale', st: f === 0 ? 'att' : 'off' }];
    if (c.top !== c.base) righe.push({ a: c.base, txt: f >= 1 ? (c.top - c.base) + ' byte inutilizzati' : null, st: f === 1 ? 'att' : f > 1 ? 'zero' : 'off', nota: f >= 1 ? 'allineamento' : '' });
    campi.forEach((t, k) => righe.push({ a: c.base - 8 * (k + 1), txt: f >= 2 ? t : null, st: f === 2 ? 'att' : f > 2 ? 'on' : 'off', nota: f >= 2 && k === 0 ? 'dal processore' : '' }));
    righe.push({ a: c.slot, txt: f >= 3 ? (c.cod ? 'codice di errore' : '0') : null, st: f === 3 ? 'att' : f > 3 ? 'on' : 'off', nota: f >= 3 ? (c.cod ? 'dal processore' : 'dallo stub') : '' });
    righe.push({ a: c.fine, txt: f >= 4 ? p.n + ' registri in blocco' : null, st: f === 4 ? 'att' : f > 4 ? 'on' : 'off', nota: f >= 4 ? 'stub · ' + (8 * p.n) + ' byte' : '' });
    const rsp = f === 0 ? c.top : f === 1 ? c.base : f === 2 ? c.base - 40 : f === 3 ? c.slot : c.fine;
    // Dopo l'allineamento su una cima già allineata RSP indica ancora la cima iniziale.
    SL.x86.pila(pre, righe, { x: o.x, y: o.y, w: o.w, passo: o.passo, rsp, descriviPila: true }).forEach((e) => els.push(e));
    if (o.conti) {
      const B = (id, k, eti, txt, da, forte) => el.box(pre + id, o.xb, o.y + k * (o.hb + 14), o.wb, o.hb, eti, f >= da ? txt : '·', f === da || (forte && f >= da) ? 'att' : f > da ? 'on' : '', { cls: 'stretta' });
      els.push(B('b1', 0, 'depositati dal processore', c.hw + ' byte', 3), B('b2', 1, 'depositati dallo stub', c.sw + ' byte', 4), B('b3', 2, 'RSP finale', H(c.fine), 4, true));
    }
    return els;
  };
  return { H, conti, quadro };
})();
SL.registra('4.1.5', {
  titolo: 'Codice di ingresso Linux e contesto salvato',
  obiettivo: 'Obiettivo: ricostruire la pila all’ingresso tramite IDT su x86-64 e calcolare separatamente lo spazio di allineamento, i dati salvati dalla CPU e quelli aggiunti dal software.',
  concetti: [['pila', 'Una pila riservata al kernel'], ['cpu', 'Il compito del processore'], ['gate', 'Il compito del software']],
  filigrana: ['pila', 'gate', 'cpu'],
  richiami: {
    carte: [
      { sim: 'pila', da: 'Dall’unità 2.6.1', t: 'La pila', d: 'La pila cresce verso gli indirizzi bassi. Una PUSH di 64 bit sottrae 8 a RSP e scrive il dato al nuovo indirizzo.' },
      { sim: 'bilancio', da: 'Dall’unità 2.7.5', t: 'L’allineamento della pila', d: 'Per allineare una cima verso il basso a 16 byte si sottrae il resto della divisione dell’indirizzo per 16.' },
      { sim: 'conflitto', da: 'Dall’unità 4.1.2', t: 'Fault e interrupt', d: 'La pagina assente e la divisione per zero sono fault. Il timer provoca un interrupt.' }
    ],
    domanda: { d: 'RSP vale 0x2000. Dopo il deposito sulla pila di cinque valori da 8 byte, quanto vale RSP?', o: [
      { t: '0x1FD8', ok: true, fb: 'Cinque valori occupano 40 byte, cioè 0x28: 0x2000 − 0x28 = 0x1FD8.' },
      { t: '0x2028', fb: 'La pila cresce verso gli indirizzi bassi: a ogni deposito RSP diminuisce.' },
      { t: '0x1FFB', fb: 'Ogni valore occupa 8 byte, quindi cinque valori ne occupano 40.' }
    ] }
  },
  idea: {
    titolo: 'La ripartizione dei salvataggi',
    termini: ['pila del kernel', 'frame di interruzione', 'codice di errore', 'stub di ingresso'],
    testo: [
      'Un programma utente provoca un fault di pagina. Nel percorso x86-64 tramite IDT il gestore opera al livello 0. Prima di salvare lo stato del programma, il processore passa a una [[pila del kernel]] configurata dal sistema operativo. In questo modo può lavorare anche se la pila utente è inaccessibile. La CPU allinea la nuova cima verso il basso a un multiplo di 16 byte.',
      'Il [[frame di interruzione]] comprende cinque campi di ritorno. Il processore salva nell’ordine SS e RSP della pila utente, RFLAGS, CS e RIP. CS conserva anche l’indicazione del livello di privilegio precedente. RIP individua il punto di ripresa. Ogni campo occupa 8 byte sulla pila, per un totale di 40 byte.',
      'Alcune eccezioni aggiungono un [[codice di errore]]. Per il fault di pagina (#PF) la CPU deposita altri 8 byte che indicano, fra l’altro, se l’accesso era una lettura o una scrittura. L’errore di divisione (#DE) e l’interrupt del timer lasciano sulla pila soltanto i cinque campi.',
      { fig: 'scena', w: 720, h: 262, titolo: 'La pila del kernel dopo una pagina assente', nota: 'Da 0x2000, sei celle della CPU portano RSP a 0x1FD0. Gli otto registri salvati dal software occupano il blocco da 0x1F90 a 0x1FCF.', els: SL.unita415.quadro('g', { r: 0x2000, e: 'pf', n: 8 }, 5, { x: 30, y: 6, w: 220, passo: 30 }) },
      'Lo [[stub di ingresso]] è il primo tratto di codice eseguito dal processore nel gestore. Nel laboratorio, quando manca il codice di errore, lo stub riserva al suo posto una cella di otto byte e vi scrive zero. I registri generali seguono a indirizzi più bassi. A parità di registri salvati, i cinque campi si trovano così agli stessi spostamenti da RSP nei due casi.',
      'Lo zero è una convenzione del laboratorio. Nel percorso `idtentry` di Linux x86-64 per #DE il codice usa −1 nella posizione di `orig_ax`. Nel salvataggio completo trovano posto quindici altri registri generali, dato che RSP è già nel frame. Altri percorsi di ingresso, fra cui `syscall`, preparano lo stato in modo diverso.'
    ]
  },
  esperimento: {
    faremo: [
      'A partire dalla cima scelta per la pila del kernel, si segue RSP fino al salvataggio dei registri generali. Il calcolo si ferma prima di eventuali chiamate ad altre routine.',
      'Con cima 0x2008 si confrontino i due eventi a parità di registri. La quantità di dati scritta dal processore cambia, mentre la posizione finale della pila coincide.'
    ],
    vedrai: [
      ['pila', 'La pila del kernel', 'Gli indirizzi sono in ordine decrescente. L’ultima riga rappresenta in blocco i registri generali.'],
      ['cpu', 'L’origine dei valori', 'La cella dopo RIP contiene il codice della CPU o lo zero aggiunto dallo stub.'],
      ['bilancio', 'Il conteggio dei byte', 'Lo spostamento di RSP comprende anche lo spazio lasciato libero per l’allineamento.']
    ]
  },
  lab: {
    titolo: 'La cima della pila, passo per passo',
    scena: { w: 860, h: 304 },
    atti: ['La pila del kernel', 'Il processore', 'Lo stub', 'Il bilancio'],
    controlli: [
      { id: 'e', tipo: 'scelta', eti: 'Evento', opzioni: [['pf', 'pagina assente'], ['de', 'divisione per zero']], valore: 'pf' },
      { id: 'r', tipo: 'scelta', eti: 'Cima iniziale', opzioni: [[0x2000, '0x2000'], [0x2008, '0x2008']], valore: 0x2000 },
      { id: 'n', tipo: 'scelta', eti: 'Registri salvati dallo stub', opzioni: [[4, '4'], [8, '8'], [15, '15']], valore: 8 }
    ],
    nota: 'Ingresso da utente tramite IDT. La CPU allinea la cima verso il basso a 16 byte. Ogni cella occupa 8 byte. Nel modello lo stub aggiunge uno zero se manca il codice di errore.',
    previsione: {
      domanda: (p) => 'Da una cima iniziale di ' + SL.kern.H(p.r) + ', la CPU allinea la pila a 16 byte e salva il frame per ' + (p.e === 'pf' ? 'un fault di pagina con codice di errore.' : 'una divisione per zero. In questo caso lo stub aggiunge una cella al posto del codice assente.') + ' Quanto vale RSP dopo il salvataggio di ' + p.n + ' registri generali da parte dello stub?',
      opzioni: (p) => { const c = SL.unita415.conti(p); return Array.from(new Set([c.fine, c.base - c.hw, c.top - c.hw - c.sw, c.base - 40 - 8 * p.n])).sort((a, b) => b - a).map((v) => [v, SL.kern.H(v)]); }
    },
    confronto: (pred, esito, p) => { const c = SL.unita415.conti(p), H = SL.kern.H; return (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + H(pred) + '.') + ' Dalla cima allineata ' + H(c.base) + ' si sottraggono ' + c.hw + ' byte della CPU e ' + c.sw + ' byte dello stub. Il risultato è ' + H(esito) + '.' + (c.top !== c.base ? ' Gli 8 byte di allineamento sono già esclusi dalla cima di partenza del calcolo.' : ''); },
    costruisci(p) {
      const U = SL.unita415, H = U.H, passi = [], c = U.conti(p), pf = c.cod, allineata = c.top === c.base;
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'PILA DEL KERNEL', 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 24, w: 230, passo: 30, conti: true, xb: 600, wb: 240, hb: 62 }));
      const rsp = [c.top, c.base, c.base - 40, c.slot, c.fine, c.fine];
      const hud = (f) => [['Evento', pf ? 'pagina assente' : 'divisione per zero', 'a'], ['RSP', H(rsp[f])], ['Discesa in byte', String(c.top - rsp[f]), 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'La pila del kernel', 'Il programma è sospeso da una ' + (pf ? 'pagina assente' : 'divisione per zero') + '. Il processore lascia la pila del programma e passa a quella del kernel, la cui cima si trova a ' + H(c.top) + '.',
        { chiedi: { d: 'Prima di depositare il frame il processore porta la cima a un multiplo di 16. L’indirizzo ' + H(c.top) + ' lo è già?', o: ['Sì', 'No'], g: allineata ? 0 : 1, no: allineata ? 'Un multiplo di 16 termina con la cifra esadecimale 0, come ' + H(c.top) + '.' : 'Un multiplo di 16 termina con la cifra esadecimale 0. ' + H(c.top) + ' termina con 8.' } });
      P(1, 0, 'L’allineamento', allineata ? 'La cima ' + H(c.top) + ' è già un multiplo di 16, e l’allineamento la lascia invariata.' : 'La cima ' + H(c.top) + ' è abbassata al multiplo di 16 immediatamente inferiore, ' + H(c.base) + '. Gli 8 byte intermedi restano inutilizzati.', { calc: allineata ? 'RSP = ' + H(c.base) : H(c.top) + ' → ' + H(c.base) });
      P(2, 1, 'I cinque campi di ritorno', 'La CPU salva SS, RSP del programma, RFLAGS, CS e RIP. I cinque valori occupano 40 byte. Il RIP salvato si trova a ' + H(c.base - 40) + '.', { calc: H(c.base) + ' − 0x28 = ' + H(c.base - 40) });
      P(3, pf ? 1 : 2, pf ? 'Il codice di errore' : 'La cella aggiunta dallo stub', pf ? 'La CPU deposita il codice di errore a ' + H(c.slot) + '. In tutto ha scritto 48 byte. Lo stub trova già occupata la cella riservata al codice.' : 'La CPU ha scritto 40 byte. Il codice di ingresso del laboratorio aggiunge uno zero a ' + H(c.slot) + ' per conservare la disposizione dei campi.', { calc: pf ? 'processore: 40 + 8 = 48 byte' : 'processore: 40 byte · stub: 8 byte',
        chiedi: { d: 'Lo stub deve salvare ' + p.n + ' registri generali da 8 byte. Quanti byte occupano?', o: [String(p.n), String(8 * p.n), String(16 * p.n)], g: 1, no: p.n + ' registri da 8 byte: ' + p.n + ' × 8 = ' + (8 * p.n) + '.' } });
      P(4, 2, 'I registri generali', 'Lo stub riserva ' + p.n + ' celle da otto byte per i registri. Il blocco occupa ' + (8 * p.n) + ' byte, da ' + H(c.fine) + ' a ' + H(c.slot - 1) + '. RSP punta al primo byte del blocco.', { calc: H(c.slot) + ' − ' + H(8 * p.n) + ' = ' + H(c.fine), esito: ['RSP = ' + H(c.fine), 'si'] });
      P(5, 3, 'Il bilancio', 'La CPU scrive ' + c.hw + ' byte e lo stub ne scrive ' + c.sw + '. ' + (allineata ? 'La cima era già allineata.' : 'Gli 8 byte lasciati liberi per l’allineamento contribuiscono allo spostamento di RSP.') + ' Cambiando evento, una cella passa ' + (pf ? 'dalla CPU allo stub' : 'dallo stub alla CPU') + ' e RSP finisce ancora a ' + H(c.fine) + '.', { calc: c.hw + ' + ' + c.sw + (allineata ? '' : ' + 8') + ' = ' + c.tot + ' byte', esito: ['RSP = ' + H(c.fine), 'si'] });
      return { passi, esito: c.fine };
    }
  },
  bilancio: {
    regola: [
      'Nel passaggio da utente a kernel tramite IDT la CPU seleziona e allinea la nuova pila. Per i cinque campi di ritorno scrive 40 byte. Se è previsto un codice di errore, scrive altri 8 byte.',
      'Nel modello il codice di errore o lo zero dello stub occupano sempre una cella. Con n registri generali, RSP finale si ottiene sottraendo (48 + 8 × n) byte dalla cima allineata.'
    ],
    errori: [
      ['Trascurare l’allineamento.', 'Se la cima iniziale è diversa da un multiplo di 16, il processore la abbassa prima di depositare il frame.'],
      ['Contare sempre 48 byte per il processore.', 'Il codice di errore esiste soltanto per alcune eccezioni. Nel laboratorio su #DE lo stub aggiunge 8 byte ai 40 della CPU.'],
      ['Contare RSP una seconda volta.', 'Il processore ha già salvato RSP nel frame. Lo stub si occupa degli altri registri generali.']
    ],
    saFare: ['Elencare i cinque valori del frame di interruzione.', 'Distinguere i byte depositati dal processore da quelli depositati dallo stub.', 'Calcolare la cima della pila al termine dell’ingresso.'],
    esercizi: [
      { d: 'La cima della pila del kernel è a 0x3000, già allineata. Si verifica un interrupt del timer, privo di codice di errore. Quanto vale RSP immediatamente dopo il deposito del frame da parte del processore? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste: ['2fd8', '0x2fd8', '2fd8h'],
        ok: 'Cinque valori da 8 byte: 0x3000 − 40 = 0x3000 − 0x28 = 0x2FD8.',
        diagnosi: [
          { se: ['2fd0', '0x2fd0', '2fd0h'], msg: 'Un interrupt è privo di codice di errore, e il processore deposita 40 byte.' },
          { se: ['2fc0', '0x2fc0', '2fc0h'], msg: 'Quaranta byte in esadecimale sono 0x28.' },
          { se: ['3028', '0x3028', '3028h'], msg: 'La pila cresce verso gli indirizzi bassi: RSP diminuisce.' }
        ],
        altro: 'Si sottraggano a 0x3000 i 40 byte del frame, in esadecimale.',
        indizi: ['Il frame ha cinque valori da 8 byte.', '40 byte sono 0x28.', '0x3000 − 0x28.'],
        svolgimento: ['Frame: 5 × 8 = 40 byte = 0x28.', 'Nessun codice di errore.', 'RSP = 0x3000 − 0x28 = 0x2FD8.'] },
      { d: 'Dopo una divisione per zero lo stub deposita lo zero di riempimento e salva 6 registri generali. Quanti byte ha depositato lo stub?', segnaposto: 'Un numero', giuste: ['56', 'cinquantasei'],
        ok: 'Una cella per lo zero e sei per i registri: 7 × 8 = 56 byte.',
        diagnosi: [
          { se: ['48', 'quarantotto'], msg: 'Manca lo zero che occupa il posto del codice di errore.' },
          { se: ['7', 'sette'], msg: 'Queste sono le celle. Ciascuna occupa 8 byte.' },
          { se: ['96', 'novantasei'], msg: 'I 40 byte del frame sono depositati dal processore.' }
        ],
        altro: 'Si contino le celle depositate dallo stub e si moltiplichi per 8.',
        indizi: ['La divisione per zero è priva di codice di errore.', 'Lo stub deposita uno zero, poi 6 registri.', '7 × 8.'],
        svolgimento: ['Zero di riempimento: 1 cella.', 'Registri: 6 celle.', 'Byte: 7 × 8 = 56.'] },
      { d: 'Perché nel laboratorio lo stub deposita uno zero quando l’evento è privo di codice di errore?', guida: 'Si scelga la risposta.', o: [
        { t: 'Per conservare la posizione dei campi a parità di registri salvati', ok: true, fb: 'La cella occupa gli stessi otto byte che altrimenti conterrebbero il codice di errore.' },
        { t: 'Perché il processore lo richiede per poter tornare', fb: 'Al processore sono sufficienti i cinque valori del frame. Lo zero è destinato al software.' },
        { t: 'Per garantire che dopo il salvataggio di qualunque numero di registri RSP sia multiplo di 16', fb: 'Con 15 registri lo spostamento dalla cima allineata è 48 + 120 = 168 byte, che non è un multiplo di 16.' }] }
    ],
    sfida: ['cslez4_1_03_exceptions_03', 'Campi del frame di ingresso']
  }
});
