'use strict';
SL.unita414 = (() => {
  const H = SL.kern.H, BASE = 0x1000, N = 6;
  // Le posizioni sono in ordine di programma. Il passo 5 mostra il gruppo dopo la ripresa.
  const quadro = (pre, k, r, f, o) => {
    const el = SL.el, els = [];
    for (let j = 1; j <= N; j++) {
      const st = f === 5 ? (j < k ? 'on' : 'att') : j < k ? (f >= 2 ? 'on' : 'zero') : j === k ? (f >= 1 ? 'err' : 'zero') : f >= 3 ? 'off' : 'zero';
      const txt = f === 5 ? (j < k ? 'ritirata' : j === k ? 'ripetuta' : 'completata') : j < k ? (f >= 2 ? 'ritirata' : 'nel gruppo') : j === k ? (f >= 1 ? 'fault' : 'nel gruppo') : f >= 3 ? 'scartata' : 'nel gruppo';
      els.push(el.box(pre + 'i' + j, o.x + (j - 1) * (o.w + o.gap), o.y, o.w, o.h, H(BASE + 4 * (j - 1)), txt, st, { cls: 'stretta' }));
    }
    const y2 = o.y + o.h + 24, w3 = (N * o.w + (N - 1) * o.gap - 2 * o.gap) / 3;
    els.push(el.box(pre + 'a', o.x, y2, w3, o.h, f === 5 ? 'RAX finale' : f >= 2 ? 'RAX all’ingresso' : 'RAX iniziale', f === 5 ? r + ' + ' + N + ' = ' + (r + N) : f >= 2 ? r + ' + ' + (k - 1) + ' = ' + (r + k - 1) : String(r), f === 2 || f === 4 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + w3 + o.gap, y2, w3, o.h, 'successive scartate', f >= 3 ? String(N - k) : '·', f === 3 ? 'att' : f > 3 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + 2 * (w3 + o.gap), y2, w3, o.h, f === 5 ? 'ripresa da' : 'RIP salvato', f >= 4 ? H(BASE + 4 * (k - 1)) : '·', f >= 4 ? 'att' : '', { cls: 'stretta' }));
    return els;
  };
  return { H, BASE, N, quadro };
})();
SL.registra('4.1.4', {
  titolo: 'Ingresso preciso in una macchina con pipeline',
  obiettivo: 'Obiettivo: ricostruire il valore del registro e il RIP salvato all’ingresso nel gestore di un fault preciso, poi seguire il programma fino al termine del gruppo.',
  concetti: [['pipeline', 'Più istruzioni in corso di esecuzione'], ['scudo', 'Il confine del ritiro'], ['puntatore', 'L’indirizzo della ripresa']],
  filigrana: ['pipeline', 'scudo', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'conflitto', da: 'Dall’unità 4.1.2', t: 'Il fault', d: 'Il processore salva l’indirizzo dell’istruzione che ha provocato il fault. Tolta la causa, l’istruzione può ripartire.' },
      { sim: 'scudo', da: 'Dall’unità 3.3.4', t: 'L’istruzione errata resta senza effetti', d: 'Nella CPU didattica un’istruzione con codice non valido non scrive il proprio risultato nei registri o in memoria.' },
      { sim: 'pipeline', da: 'Dall’unità 3.6.1', t: 'La pipeline', d: 'Nella pipeline del capitolo 3.6 più istruzioni avanzano insieme. Il diagramma distingue i cinque stadi dal prelievo alla scrittura.' }
    ],
    domanda: { d: 'Un gruppo di sei istruzioni da 4 byte inizia a 0x1000. A quale indirizzo ha inizio la quarta?', o: [
      { t: '0x100C', ok: true, fb: 'La quarta è preceduta da tre istruzioni: 3 × 4 = 12, che in esadecimale si scrive 0xC.' },
      { t: '0x1010', fb: 'A 0x1010 ha inizio la quinta. La quarta è preceduta da tre istruzioni.' },
      { t: '0x1004', fb: 'A 0x1004 ha inizio la seconda.' }
    ] }
  },
  idea: {
    titolo: 'Lo stato del programma all’ingresso nel gestore',
    termini: ['ritiro', 'eccezione precisa'],
    testo: [
      'Nel diagramma di p. 338 della dispensa la divisione I2 incontra un divisore nullo in E al ciclo 4. I1 è in M, I3 in D e I4 in F. I1 deve ancora completare la scrittura in W al ciclo 5. Il gestore dovrà trovare il risultato di I1, anche se il processore ha rilevato il fault prima di quella scrittura.',
      'Il [[ritiro]] rende definitivi gli effetti di un’istruzione. Nel modello avviene in ordine di programma. Quando emerge un fault, le istruzioni precedenti possono concludersi. Il processore impedisce la scrittura del risultato dell’istruzione che ha causato il fault e invalida le successive già avviate. Questa operazione di scarto si chiama flush.',
      { fig: 'scena', w: 720, h: 172, titolo: 'Sei istruzioni, un fault alla quarta', nota: 'Con RAX inizialmente a 12 e un incremento per istruzione, il gestore trova 15. Il RIP salvato è 0x100C. Solo la quinta e la sesta seguono il fault.', els: SL.unita414.quadro('g', 4, 12, 4, { x: 10, y: 8, w: 106, gap: 12, h: 58 }) },
      'Si parla di [[eccezione precisa]] quando lo stato visibile corrisponde a un confine definito dell’esecuzione sequenziale. Per i fault qui considerati il confine precede l’istruzione da ripetere. Se il fault si manifesta in M, anche l’istruzione più giovane che si trova in E deve essere invalidata, insieme a quelle in D e F eventualmente presenti.',
      'Un salto può richiedere lo stesso scarto se il processore ha prelevato istruzioni sul percorso errato. Nel caso del fault occorre anche salvare lo stato necessario al ritorno e trasferire il controllo al gestore. Se il kernel rimuove la causa, il programma riparte dall’istruzione che ha provocato il fault.'
    ]
  },
  esperimento: {
    faremo: [
      'Il diagramma segue sei istruzioni in ordine di programma, una casella per istruzione. Ciascuna legge da una diversa posizione di memoria il valore 1 da sommare a RAX. I controlli scelgono il valore iniziale e l’istruzione il cui dato si trova su una pagina assente.',
      'Si confrontino il fault sulla seconda istruzione e quello sull’ultima. In ciascun caso si distinguano il valore di RAX all’arrivo del gestore e quello dopo il completamento del gruppo.'
    ],
    vedrai: [
      ['pipeline', 'Le sei istruzioni', 'Le caselle distinguono le istruzioni ritirate, quella con il fault e le successive scartate.'],
      ['register', 'Il registro', 'Il calcolo di RAX tiene conto degli incrementi definitivi.'],
      ['puntatore', 'La ripresa', 'Il conteggio riguarda solo le istruzioni successive. RIP identifica quella da ripetere.']
    ]
  },
  lab: {
    titolo: 'Un fault fra sei istruzioni',
    scena: { w: 860, h: 196 },
    atti: ['Il gruppo', 'Il fault', 'Ritiro e scarto', 'Il gestore'],
    controlli: [
      { id: 'k', tipo: 'scelta', eti: 'Istruzione con il fault', opzioni: [[2, 'la seconda'], [4, 'la quarta'], [6, 'la sesta']], valore: 4 },
      { id: 'r', tipo: 'scelta', eti: 'RAX prima del gruppo', opzioni: [[12, '12'], [30, '30']], valore: 12 }
    ],
    nota: 'Il gruppo è già stato acquisito dal processore. Le caselle rappresentano l’ordine delle istruzioni, senza assegnarle ai cinque stadi del capitolo 3.6. Il gestore rende disponibile la pagina.',
    previsione: {
      domanda: (p) => 'RAX vale ' + p.r + '. Sei istruzioni devono aggiungere 1 ciascuna a RAX. La ' + ['', '', 'seconda', '', 'quarta', '', 'sesta'][p.k] + ' incontra un fault preciso durante la lettura del dato. Quanto vale RAX all’ingresso nel gestore?',
      opzioni: (p) => Array.from(new Set([p.r, p.r + p.k - 1, p.r + p.k, p.r + 6])).sort((a, b) => a - b)
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + pred + '.') + ' All’ingresso nel gestore RAX vale ' + esito + '. Gli incrementi definitivi sono ' + (p.k - 1) + '. Al termine del gruppo, dopo la ripresa, RAX vale ' + (p.r + 6) + '.',
    costruisci(p) {
      const U = SL.unita414, H = U.H, passi = [], k = p.k, r = p.r, v = r + k - 1, a = U.BASE + 4 * (k - 1), ORD = ['', 'prima', 'seconda', 'terza', 'quarta', 'quinta', 'sesta'];
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'ISTRUZIONI IN ORDINE DI PROGRAMMA', 'mono')].concat(U.quadro('q', k, r, f, { x: 20, y: 24, w: 126, gap: 12, h: 62 }));
      const hud = (f) => [['Fault', 'alla ' + ORD[k], 'a'], [f === 5 ? 'RAX finale' : f >= 2 ? 'RAX all’ingresso' : 'RAX iniziale', String(f === 5 ? r + U.N : f >= 2 ? v : r)], ['RIP salvato', f >= 4 ? H(a) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Sei incrementi in ordine', 'Il gruppo inizia a ' + H(U.BASE) + '. Ogni istruzione occupa quattro byte e somma a RAX un valore letto dalla memoria. Le somme dipendono una dall’altra e il valore di partenza è ' + r + '.',
        { chiedi: { d: 'A quale indirizzo ha inizio la ' + ORD[k] + ' istruzione?', o: [H(U.BASE + 4 * k), H(a), H(U.BASE + k)], g: 1, no: 'La ' + ORD[k] + ' è preceduta da ' + (k - 1) + (k - 1 === 1 ? ' istruzione' : ' istruzioni') + ' da 4 byte: ' + H(U.BASE) + ' + ' + (4 * (k - 1)) + ' = ' + H(a) + '.' } });
      P(1, 1, 'Il fault', 'La ' + ORD[k] + ' istruzione, a ' + H(a) + ', tenta di leggere un dato da una pagina assente. Il processore registra l’indirizzo di questa istruzione e ne blocca l’incremento.', { calc: 'fault a ' + H(a) });
      P(2, 2, 'Il ritiro delle precedenti', (k === 2 ? 'Solo la prima istruzione precede il fault.' : 'Le prime ' + (k - 1) + ' istruzioni precedono il fault.') + ' Per effetto del ritiro, il valore di RAX passa da ' + r + ' a ' + v + '.', { calc: r + ' + ' + (k - 1) + ' = ' + v });
      P(3, 2, 'Lo scarto delle successive', k === U.N ? 'Il fault riguarda l’ultima istruzione del gruppo. Nessuna istruzione successiva va scartata e il sesto incremento resta da eseguire.' : 'Il processore scarta le ' + (U.N - k) + ' istruzioni successive già acquisite. Nessuna di esse può modificare RAX prima dell’ingresso nel gestore.', { calc: 'successive scartate: ' + (U.N - k), chiedi: { d: 'Una volta disponibile la pagina, da quale istruzione riparte il programma?', o: ['Dalla prima, a ' + H(U.BASE), 'Dalla ' + ORD[k] + ', a ' + H(a), 'Dall’indirizzo successivo, ' + H(a + 4)], g: 1, no: 'Il RIP salvato indica l’istruzione la cui lettura è rimasta incompiuta.' } });
      P(4, 3, 'Lo stato trovato dal gestore', 'All’ingresso nel gestore RAX vale ' + v + '. Il RIP salvato indica la ' + ORD[k] + ' istruzione, a ' + H(a) + '. Il gestore rende disponibile la pagina.', { calc: 'RAX = ' + v + ' · RIP salvato = ' + H(a), esito: ['all’ingresso RAX = ' + v, 'si'] });
      P(5, 3, 'Il completamento del gruppo', 'La lettura a ' + H(a) + ' riesce al secondo tentativo. ' + (k === U.N ? 'Quest’ultimo incremento completa il gruppo.' : 'La CPU esegue poi le ' + (U.N - k) + ' istruzioni scartate.') + ' Ogni incremento ha effetto una sola volta.', { calc: 'RAX finale = ' + v + ' + ' + (U.N - k + 1) + ' = ' + (r + U.N), esito: ['all’ingresso ' + v + ' · alla fine ' + (r + U.N), 'si'] });
      return { passi, esito: v };
    }
  },
  bilancio: {
    regola: [
      'In caso di fault preciso, il gestore trova gli effetti delle istruzioni che precedono quella rimasta incompiuta.',
      'La CPU salva l’indirizzo dell’istruzione che ha provocato il fault e scarta le successive già avviate. Se il gestore rimuove la causa, l’istruzione può ripartire.'
    ],
    errori: [
      ['Contare gli effetti delle istruzioni successive.', 'Il risultato eventualmente calcolato era soltanto provvisorio, e lo scarto lo elimina.'],
      ['Contare l’effetto dell’istruzione con il fault.', 'L’istruzione è incompiuta, e in questo esempio viene ripetuta al ritorno.'],
      ['Ripartire dall’inizio del gruppo.', 'Le istruzioni ritirate hanno effetti definitivi. La loro ripetizione li applicherebbe due volte.']
    ],
    saFare: ['Distinguere un risultato provvisorio da uno ritirato.', 'Indicare lo stato che il gestore trova dopo un fault.', 'Calcolare l’indirizzo dal quale il programma riparte.'],
    esercizi: [
      { d: 'Otto istruzioni consecutive sommano ciascuna 1 a un registro che vale 20. La sesta incontra un fault preciso prima di scrivere il risultato. Quale valore del registro trova il gestore?', segnaposto: 'Un numero', giuste: ['25', 'venticinque'],
        ok: 'Le cinque istruzioni che precedono il fault sono ritirate: 20 + 5 = 25.',
        diagnosi: [
          { se: ['26', 'ventisei'], msg: 'L’istruzione con il fault è incompiuta, e il suo incremento manca.' },
          { se: ['28', 'ventotto'], msg: 'Le istruzioni successive sono scartate insieme ai loro risultati provvisori.' },
          { se: ['20', 'venti'], msg: 'Le istruzioni che precedono il fault sono state ritirate, e i loro effetti restano.' }
        ],
        altro: 'Si contino soltanto le istruzioni che precedono quella con il fault.',
        indizi: ['Il fault riguarda la sesta.', 'Le istruzioni ritirate sono le prime cinque.', '20 + 5.'],
        svolgimento: ['Istruzioni ritirate: 5.', 'Istruzione con il fault e successive: scartate.', 'Registro: 20 + 5 = 25.'] },
      { d: 'Un gruppo di otto istruzioni da 4 byte inizia a 0x2000. Quale indirizzo è salvato quando la sesta incontra un fault? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste: ['2014', '0x2014', '2014h'],
        ok: 'La sesta è preceduta da cinque istruzioni: 5 × 4 = 20 byte, cioè 0x14.',
        diagnosi: [
          { se: ['2018', '0x2018', '2018h'], msg: 'Questo è l’indirizzo della settima. Dopo un fault il programma riparte dall’istruzione che ha fallito.' },
          { se: ['2020', '0x2020', '2020h'], msg: 'Venti byte in esadecimale si scrivono 0x14.' },
          { se: ['2000', '0x2000', '2000h'], msg: 'Le prime cinque istruzioni sono ritirate, e la loro ripetizione ne raddoppierebbe gli effetti.' }
        ],
        altro: 'Occorre l’indirizzo della sesta istruzione.',
        indizi: ['La sesta è preceduta da cinque istruzioni.', '5 × 4 = 20 byte, cioè 0x14.', '0x2000 + 0x14.'],
        svolgimento: ['Istruzioni che precedono la sesta: 5.', 'Distanza: 5 × 4 = 20 = 0x14.', 'Indirizzo salvato: 0x2014.'] },
      { d: 'Perché il processore scarta le istruzioni successive a quella con il fault, anche se avevano già calcolato un risultato?', guida: 'Si scelga la risposta.', o: [
        { t: 'Perché il gestore deve trovare lo stato che si otterrebbe eseguendo le istruzioni una alla volta', ok: true, fb: 'Eseguite in sequenza, le istruzioni successive al fault non avrebbero avuto inizio.' },
        { t: 'Perché i loro risultati sono errati', fb: 'I risultati potrebbero essere corretti. Sono scartati poiché nel programma quelle istruzioni seguono il fault.' },
        { t: 'Perché ogni ingresso richiede di annullare tutte le istruzioni in corso', fb: 'Le istruzioni più vecchie del fault devono poter terminare. Il processore invalida solo il lavoro che non deve produrre effetti.' }] }
    ]
  }
});
