'use strict';
SL.unita463 = (() => {
  // stato della flash dopo «scritte» scritture sulla pagina logica idx: mappa, pagine fisiche
  const stato = (p, scritte) => {
    const idx = p.l, pag = [{ v: 17, s: 'valida' }, { v: 34, s: 'valida' }, { v: null, s: 'libera' }, { v: null, s: 'libera' }], mappa = [0, 1];
    for (let k = 0; k < scritte; k++) { pag[mappa[idx]].s = 'invalida'; pag[2 + k] = { v: p.v + k, s: 'valida' }; mappa[idx] = 2 + k; }
    return { pag, mappa };
  };
  // o: { x, y, wm, wp, h, attM, attP: indice da evidenziare, prog: pagina programmata ma non ancora in mappa }
  const quadro = (pre, p, scritte, o) => {
    const el = SL.el, S = stato(p, scritte), els = [], xp = o.x + o.wm + (o.gapM || 40);
    els.push(el.nota(pre + 't0', o.x, o.y, o.gapM ? 'MAPPA' : 'MAPPA DEL CONTROLLER', 'mono'), el.nota(pre + 't1', xp, o.y, 'BLOCCO FLASH · quattro pagine', 'mono'));
    [0, 1].forEach((k) => els.push(el.box(pre + 'm' + k, o.x, o.y + 24 + k * (o.h + 12), o.wm, o.h, 'pagina logica L' + k, '→ P' + S.mappa[k], o.attM === k ? 'att' : 'on', { cls: 'stretta' })));
    S.pag.forEach((g, k) => { const prog = o.prog === k; els.push(el.box(pre + 'p' + k, xp + k * (o.wp + 10), o.y + 24, o.wp, 2 * o.h + 12, 'P' + k + ' ' + (prog ? 'in attesa' : g.s), prog ? String(o.progV) : g.v == null ? '·' : String(g.v), prog || o.attP === k ? 'att' : g.s === 'valida' ? 'on' : g.s === 'invalida' ? 'err' : '', { cls: 'stretta' })); });
    if (el.testo && o.prog != null) {
      els.push(el.testo(pre + 'attesa', 'P' + o.prog + ' è programmata con ' + o.progV + ' e attende l’aggiornamento della mappa. La versione corrente di L' + p.l + ' è ancora in P' + S.mappa[p.l] + '.'));
    }
    return els;
  };
  return { stato, quadro };
})();
SL.registra('4.6.3', {
  titolo: 'Memoria flash e traduzione',
  obiettivo: 'Obiettivo: seguire nella mappa di un SSD gli aggiornamenti di una pagina logica e riconoscere le pagine fisiche che contengono versioni superate.',
  concetti: [['ssd', 'Nessuna parte in movimento'], ['tabella', 'Dalla pagina logica alla pagina fisica'], ['memory', 'La scrittura in un’altra pagina']],
  filigrana: ['ssd', 'tabella', 'memory'],
  richiami: {
    carte: [
      { sim: 'disco', da: 'Dall’unità 4.5.2', t: 'Il blocco logico', d: 'Il software indica il numero del blocco da leggere o scrivere. Il dispositivo ne determina la posizione fisica.' },
      { sim: 'dispositivo', da: 'Dall’unità 4.3.1', t: 'Il controller', d: 'Il controller riceve i comandi del software e governa le operazioni del dispositivo.' },
      { sim: 'disco', da: 'Dall’unità 4.5.1', t: 'Seek e rotazione', d: 'Per posizionarsi su un settore, il disco sposta il braccio e attende che il settore passi sotto la testina.' }
    ],
    domanda: { d: 'Prima di proseguire: da che cosa dipende il tempo di posizionamento per leggere un settore di un disco magnetico?', o: [
      { t: 'Dal movimento del braccio e dalla rotazione', ok: true, fb: 'Si tratta di movimenti meccanici, che si misurano in millisecondi.' },
      { t: 'Dalla velocità del bus', fb: 'La velocità del bus influisce sul trasferimento dei dati. Il posizionamento avviene nel disco.' },
      { t: 'Dal calcolo della parità', fb: 'Il calcolo della parità di una striscia è distinto dai movimenti del disco.' }
    ] }
  },
  idea: {
    titolo: 'Dove si trova la versione corrente di un dato',
    termini: ['unità a stato solido', 'memoria flash', 'pagina flash', 'blocco flash', 'ftl', 'aggiornamento fuori posto'],
    testo: [
      'Un’[[unità a stato solido]] (SSD) legge i dati senza spostare un braccio né attendere la rotazione di un piatto. In un SSD basato su [[memoria flash]] NAND, il livello di carica di ogni cella rappresenta uno o più bit anche in assenza di alimentazione. Una lettura può richiedere decine di microsecondi. Il tempo effettivo dipende dal dispositivo e dalle operazioni in corso.',
      'Nel modello si legge e si programma una [[pagina flash]] alla volta. Programmare significa scrivere in una pagina libera, già cancellata. Per riutilizzare una pagina programmata occorre cancellare l’intero [[blocco flash]] a cui appartiene. Se il blocco contiene 64 pagine da 4096 byte, la cancellazione interessa 64 × 4096 = 262 144 byte. Prima di procedere occorre mettere al sicuro i dati ancora validi.',
      'Un blocco logico è l’unità che il software indirizza sul dispositivo. Un blocco flash raggruppa invece le pagine fisiche che si cancellano insieme. Nell’esempio ogni richiesta riguarda una pagina logica della stessa dimensione di una pagina fisica. Il controller usa una mappa per trovare la pagina fisica che contiene la versione corrente. Il componente che traduce gli indirizzi prende il nome di [[ftl|FTL]], dall’inglese «flash translation layer».',
      'La pagina logica L0 vale inizialmente 17 e si trova in P0. Per sostituire 17 con 99 il controller programma 99 in P2, che è libera. Solo dopo aver completato la scrittura modifica la mappa in modo che L0 indichi P2. Questa procedura prende il nome di [[aggiornamento fuori posto]].',
      { fig: 'scena', w: 720, h: 176, titolo: 'Dopo la scrittura di 99 nella pagina logica L0', nota: 'P0 contiene ancora il valore precedente, 17. La mappa ora associa L0 a P2 e continua ad associare L1 a P1.', els: SL.unita463.quadro('g', { l: 0, v: 99 }, 1, { x: 10, y: 0, wm: 160, wp: 120, gapM: 20, h: 54, attM: 0, attP: 2 }) },
      'La vecchia P0 è invalida perché contiene una versione superata. I suoi bit restano nella flash fino alla cancellazione del blocco. Se L0 viene aggiornata ancora, il controller programma P3 e modifica la mappa. A quel punto solo P3 contiene la versione corrente di L0, mentre P0 e P2 ne contengono due versioni precedenti.'
    ]
  },
  esperimento: {
    faremo: [
      'P0 e P1 contengono i valori iniziali di L0 e L1. Il controller usa le due pagine libere in ordine di numero, prima P2 e poi P3.',
      'Si può aggiornare L0 oppure L1 una o due volte. A ogni scrittura si confrontino il contenuto della nuova pagina e la voce della mappa prima e dopo l’aggiornamento.'
    ],
    vedrai: [
      ['tabella', 'La mappa', 'La voce di ogni pagina logica indica la pagina fisica da leggere.'],
      ['ssd', 'Il blocco flash', 'Per ogni pagina sono indicati stato e contenuto. «In attesa» indica una pagina già programmata che la mappa deve ancora registrare.']
    ]
  },
  lab: {
    titolo: 'Un aggiornamento fuori posto',
    scena: { w: 860, h: 176 },
    atti: ['La mappa', 'La scrittura', 'La lettura', 'Le versioni nel blocco'],
    controlli: [
      { id: 'l', tipo: 'scelta', eti: 'Pagina logica', opzioni: [[0, 'L0'], [1, 'L1']], valore: 0 },
      { id: 'v', tipo: 'scelta', eti: 'Nuovo valore', opzioni: [[99, '99'], [7, '7'], [200, '200']], valore: 99 },
      { id: 'n', tipo: 'scelta', eti: 'Aggiornamenti', opzioni: [[1, 'uno'], [2, 'due consecutivi']], valore: 1 }
    ],
    nota: 'Il controller programma una volta sola ciascuna pagina libera. Il secondo aggiornamento scrive il valore scelto aumentato di 1. Durante l’esperimento il blocco rimane intatto, senza cancellazioni.',
    previsione: {
      domanda: (p) => 'La pagina logica L' + p.l + ' si trova nella pagina fisica P' + p.l + '. Il computer la aggiorna ' + (p.n === 1 ? 'una volta' : 'due volte consecutive') + '. Sono libere P2 e P3. Il controller le usa in ordine di numero. Da quale pagina fisica verrà letta L' + p.l + ' alla fine?',
      opzioni: (p) => [['P' + p.l, 'P' + p.l + ', la pagina iniziale'], ['P2', 'P2'], ['P3', 'P3']]
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'Previsione da rivedere. ') + 'La mappa associa L' + p.l + ' a ' + esito + '. ' + (p.n === 2 ? 'P' + p.l + ' contiene il valore iniziale e P2 il primo aggiornamento. Il secondo è in P3.' : 'P2 era la prima pagina libera. P' + p.l + ' conserva il vecchio valore e P3 è ancora libera.'),
    costruisci(p) {
      const U = SL.unita463, passi = [], idx = p.l, vecchio = [17, 34][idx], O = { x: 20, y: 0, wm: 200, wp: 140, h: 54 };
      const hud = (scritte, letta) => { const S = U.stato(p, scritte); return [['L' + idx, '→ P' + S.mappa[idx], 'a'], ['Invalide', String(S.pag.filter((g) => g.s === 'invalida').length)], ['Libere', String(S.pag.filter((g) => g.s === 'libera').length - (letta === 'prog' ? 1 : 0)), 'c']]; };
      const P = (scritte, o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(scritte, o.prog != null ? 'prog' : ''), els: U.quadro('q', p, scritte, Object.assign({}, O, o)) }, extra));

      P(0, { attM: idx, attP: idx }, 0, 'La mappa iniziale', 'La mappa collega L0 a P0, che contiene 17, e L1 a P1, che contiene 34. Le pagine P2 e P3 sono libere perché il controller non le ha ancora programmate dopo la cancellazione del blocco.', {});
      P(0, { attM: idx }, 1, 'La richiesta', 'Il computer richiede la scrittura di ' + p.v + ' nella pagina logica L' + idx + ', che ora vale ' + vecchio + '. Il controller trova la posizione fisica P' + idx + ' consultando la mappa.', { chiedi: { d: 'Il controller può scrivere ' + p.v + ' direttamente in P' + idx + ', in sostituzione del valore precedente?', o: ['Sì, immediatamente', 'No, dovrebbe prima cancellare l’intero blocco'], g: 1, no: 'P' + idx + ' è già programmata. Cancellarne il blocco eliminerebbe anche i dati dell’altra pagina logica.' } });
      P(0, { prog: 2, progV: p.v, attM: idx }, 1, 'La programmazione', 'Il controller seleziona la prima pagina libera, P2, e vi programma il valore ' + p.v + '. La mappa indica ancora P' + idx + '. In questo stato una lettura di L' + idx + ' restituirebbe ' + vecchio + '.', { calc: 'P2 ← ' + p.v });
      P(1, { attM: idx, attP: 2 }, 1, 'La mappa cambia', 'A programmazione completata il controller aggiorna la mappa: L' + idx + ' indica ora P2. Nessuna voce indica più P' + idx + ', che diviene invalida. La pagina contiene ancora ' + vecchio + ', la versione precedente.', { calc: 'L' + idx + ' → P2 · P' + idx + ' invalida' });
      P(1, { attM: idx, attP: 2 }, 2, 'La lettura', 'Il computer legge L' + idx + '. Il controller consulta la mappa, trova P2 e restituisce ' + p.v + '. Il numero della pagina logica è rimasto lo stesso.', Object.assign({ calc: 'L' + idx + ' → P2 → ' + p.v }, p.n === 1 ? { esito: ['L' + idx + ' in P2', ''] } : {}));
      if (p.n === 2) {
        P(1, { prog: 3, progV: p.v + 1, attM: idx }, 3, 'Il secondo aggiornamento', 'Il controller programma ' + (p.v + 1) + ' in P3, l’ultima pagina libera. La mappa per ora indica ancora P2.', {
          calc: 'P3 ← ' + (p.v + 1),
          chiedi: { d: 'Quando L' + idx + ' indicherà P3, quali pagine conterranno le due versioni superate di L' + idx + '?', o: ['P0 e P1', 'P' + idx + ' e P2', 'P2 e P3'], g: 1, no: 'Si seguano la pagina iniziale di L' + idx + ' e quella del primo aggiornamento. P3 conterrà la versione corrente.' }
        });
        P(2, { attM: idx, attP: 3 }, 3, 'La mappa cambia ancora', 'La nuova voce della mappa collega L' + idx + ' a P3. Una lettura restituisce ' + (p.v + 1) + '. P2 è diventata invalida, come P' + idx + ' al primo aggiornamento.', { calc: 'L' + idx + ' → P3 → ' + (p.v + 1), esito: ['L' + idx + ' in P3', ''] });
      }
      const fin = p.n, S = U.stato(p, fin);
      const corrente = S.mappa[idx], altra = 1 - idx;
      const prima = 'P' + idx + ' conserva il valore iniziale ' + vecchio;
      const vecchie = fin === 1 ? prima + ' e P3 è ancora libera.' : prima + ' e P2 conserva ' + p.v + '. Entrambe sono invalide. Nel blocco non restano pagine libere.';
      P(fin, { attP: corrente }, 3, 'Lo stato del blocco', 'La versione corrente di L' + idx + ' è in P' + corrente + ' e vale ' + S.pag[corrente].v + '. ' + vecchie + ' La pagina L' + altra + ' resta in P' + altra + ' con il valore ' + S.pag[altra].v + '. Per riutilizzare le pagine invalide occorrerà trasferire i due dati validi e cancellare il blocco.', { esito: ['L' + idx + ' in P' + corrente, ''] });
      return { passi, esito: 'P' + S.mappa[idx] };
    }
  },
  bilancio: {
    regola: [
      'Il controller legge e programma singole pagine. La cancellazione interessa tutte le pagine di un blocco flash.',
      'Il controller programma il nuovo valore in una pagina libera e poi aggiorna la mappa. In quel momento la pagina precedente diventa invalida.'
    ],
    errori: [
      ['Ritenere che la pagina logica e la pagina fisica coincidano.', 'La mappa le distingue: il medesimo dato logico cambia pagina fisica a ogni aggiornamento.'],
      ['Considerare libera una pagina invalida.', 'Una pagina invalida contiene dati superati e resta inutilizzabile fino alla cancellazione del blocco.'],
      ['Aggiornare la mappa prima di programmare la pagina.', 'Se la scrittura si interrompesse, la mappa indicherebbe una pagina priva del dato.']
    ],
    saFare: ['Spiegare perché il controller scrive la nuova versione in una pagina libera.', 'Seguire la mappa dopo un aggiornamento.', 'Contare pagine valide, invalide e libere.'],
    esercizi: [
      { d: 'Una pagina logica si trova nella pagina fisica P0. Per tre aggiornamenti successivi il controller usa le pagine libere P4, P5 e P6, in quest’ordine. In quale pagina fisica si trova alla fine il valore corrente?', segnaposto: 'Una pagina', giuste: ['p6', '6'],
        ok: 'Ogni aggiornamento impiega una pagina nuova: P4, poi P5, poi P6.',
        diagnosi: [
          { se: ['p0', '0'], msg: 'P0 contiene il valore iniziale. Il primo aggiornamento sposta già la voce della mappa su P4.' },
          { se: ['p4', '4'], msg: 'P4 riceve il primo aggiornamento. Ne seguono altri due.' },
          { se: ['p5', '5'], msg: 'P5 riceve il secondo aggiornamento, seguito da un terzo.' }
        ],
        altro: 'La pagina è diversa. Si assegni una pagina libera a ciascun aggiornamento, nell’ordine indicato.',
        indizi: ['Il primo aggiornamento va in P4.', 'Il secondo in P5.', 'Il terzo in P6.'],
        svolgimento: ['Primo aggiornamento: P4.', 'Secondo: P5.', 'Terzo: P6, che contiene il valore corrente.'] },
      { d: 'Il valore iniziale si trova in P0. Il controller scrive tre aggiornamenti in P4, P5 e P6, in quest’ordine e senza cancellazioni. Quante pagine fisiche contengono ora versioni superate del dato?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'Sono invalide P0, P4 e P5. P6 contiene la versione corrente.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'Anche la pagina di partenza, P0, contiene una versione superata.' },
          { se: ['4', 'quattro'], msg: 'L’ultima pagina scritta, P6, contiene la versione corrente.' },
          { se: ['1', 'uno'], msg: 'Ogni aggiornamento rende invalida la pagina precedente. Gli aggiornamenti sono tre.' }
        ],
        altro: 'Il numero è diverso. Si elenchino le pagine che hanno contenuto il dato e si escluda l’ultima.',
        indizi: ['Il dato ha occupato P0, P4, P5 e P6.', 'Soltanto l’ultima è valida.', 'Le altre sono tre.'],
        svolgimento: ['Pagine usate: P0, P4, P5, P6.', 'Valida: P6.', 'Invalide: 3.'] },
      { d: 'Per quale ragione il controller di un’unità a stato solido evita di riscrivere un dato nella pagina fisica in cui si trova?', guida: 'Si scelga la risposta.', o: [
        { t: 'Una pagina si programma soltanto dopo la cancellazione, che riguarda un blocco intero', ok: true, fb: 'La cancellazione del blocco distruggerebbe anche le pagine adiacenti.' },
        { t: 'La mappa deve cambiare a ogni scrittura', fb: 'La mappa è una conseguenza. La causa è il modo in cui la flash si cancella.' },
        { t: 'Le pagine libere si leggono più rapidamente', fb: 'La scelta di una pagina libera dipende dal vincolo di programmazione. Il tempo di lettura non lo modifica.' }] }
    ]
  }
});
