'use strict';
SL.unita554 = (() => {
  const ammessi = (p) => (p.caso === 'relaxed' ? 'due' : 'uno');
  const NOMI = { relaxed: 'accessi atomici relaxed a entrambe le celle', ra: 'una release sul segnale e una acquire che la legge', mutex: 'un mutex per entrambe le celle' };
  // fase: 0 l'inizio · 1 il produttore scrive il dato · 2 pubblica il segnale · 3 il consumatore legge il segnale · 4 legge il dato
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], w3 = (o.w - 20) / 3, rel = p.caso === 'relaxed';
    els.push(el.nota(pre + 't0', o.x, o.y, 'PRODUTTORE', 'mono'), el.nota(pre + 't1', o.x + w3 + 10, o.y, 'VALORI SCRITTI', 'mono'), el.nota(pre + 't2', o.x + 2 * (w3 + 10), o.y, 'CONSUMATORE', 'mono'));
    els.push(el.box(pre + 'a', o.x, o.y + 24, w3, o.h, 'prima scrive', f >= 1 ? 'dato = ' + p.v : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'b', o.x, o.y + 24 + o.h + 12, w3, o.h, 'poi pubblica', f >= 2 ? 'pronto = 1' : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + w3 + 10, o.y + 24, w3, o.h, 'dato scritto', f >= 1 ? String(p.v) : '0', f === 1 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'd', o.x + w3 + 10, o.y + 24 + o.h + 12, w3, o.h, 'segnale scritto', f >= 2 ? '1' : '0', f === 2 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'e', o.x + 2 * (w3 + 10), o.y + 24, w3, o.h, 'prima legge pronto', f >= 3 ? '1' : '·', f === 3 ? 'att' : f > 3 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'g', o.x + 2 * (w3 + 10), o.y + 24 + o.h + 12, w3, o.h, 'poi legge dato', f >= 4 ? (rel ? '0 oppure ' + p.v : String(p.v)) : '·', f >= 4 ? (rel ? 'err' : 'att') : '', { cls: 'stretta' }));
    return els;
  };
  return { ammessi, NOMI, quadro };
})();
SL.registra('5.5.4', {
  titolo: 'Atomicità, visibilità e ordinamento',
  obiettivo: 'Obiettivo: stabilire quali valori può leggere il consumatore in base all’ordine degli accessi e alla sincronizzazione.',
  concetti: [['bit', 'Un accesso indivisibile'], ['lente', 'Il valore osservato dall’altro thread'], ['coda', 'Un ordine fra thread diversi']],
  filigrana: ['lente', 'thread', 'coda'],
  richiami: {
    carte: [
      { sim: 'conflitto', da: 'Dall’unità 5.5.1', t: 'L’operazione atomica', d: 'Un’operazione che avviene per intero, e che nessun thread può osservare in uno stato intermedio.' },
      { sim: 'cache', da: 'Dall’unità 4.7.4', t: 'Il dato rimasto nella cache', d: 'Nel modello del dispositivo che legge solo dalla RAM, la copia della CPU può essere più recente di quella in RAM.' },
      { sim: 'thread', da: 'Dall’unità 5.4.1', t: 'La sincronizzazione', d: 'Un accordo che fissa l’ordine fra gli accessi di thread diversi.' }
    ],
    domanda: { d: 'Prima di proseguire: un thread scrive 7 in una cella e subito dopo la legge. Nessun altro accede alla cella. Ritrova 7?', o: [
      { t: 'Sì, ritrova il valore appena scritto', ok: true, fb: 'La lettura segue la scrittura dello stesso thread e la cella non subisce altre modifiche.' },
      { t: 'Dipende dallo scheduler', fb: 'Un cambio di turno da solo non modifica la cella.' },
      { t: 'Solo se usa un mutex', fb: 'Qui un solo thread accede alla cella.' }
    ] }
  },
  idea: {
    titolo: 'Quando il segnale rende visibile il dato',
    termini: ['visibilità', 'happens-before', 'release e acquire'],
    testo: [
      'Due celle atomiche, `dato` e `pronto`, valgono inizialmente 0. Un produttore scrive 42 in `dato` e poi 1 in `pronto`. Il consumatore legge `pronto` e, se trova 1, legge `dato`. Nessuno esegue altre scritture. L’atomicità di ciascun accesso esclude letture parziali. Resta da stabilire se il consumatore abbia la garanzia di trovare 42.',
      'Nel modello di memoria del C, con tutti e quattro gli accessi di tipo `relaxed`, le modifiche a ciascuna cella hanno un loro ordine. Leggere 1 da `pronto` non sincronizza i due thread. Per `dato` sono ancora ammessi sia 0 sia 42. La [[visibilità]] di una scrittura dipende dalle regole che mettono in relazione gli accessi. Per studiarla qui basta il modello del linguaggio, senza ipotizzare un particolare percorso dei dati fra cache e RAM.',
      { fig: 'scena', w: 720, h: 156, titolo: 'Il consumatore legge 1 con accessi atomici relaxed', nota: 'Al centro compaiono le scritture del produttore. A destra si vedono i due valori ammessi per la lettura del dato.', els: SL.unita554.quadro('g', { caso: 'relaxed', v: 42 }, 4, { x: 10, y: 0, w: 700, h: 50 }) },
      'La relazione [[happens-before]], «accade prima», collega le operazioni che il programma ordina in uno stesso thread e, tramite la sincronizzazione, le operazioni di thread diversi. Se la scrittura di 42 accade prima della lettura di `dato`, in questo esempio il consumatore deve trovare 42. Qui il produttore scrive una sola volta nella cella. Se il produttore scrivesse prima 42 e poi 7 nella stessa cella prima di pubblicare il dato, la lettura sincronizzata troverebbe 7.',
      'Per pubblicare il dato si possono usare [[release e acquire]] sul segnale. Il produttore scrive 1 con una release e il consumatore legge proprio quella scrittura con una acquire. Si ottiene la catena scrittura del dato, release, acquire, lettura del dato. Se invece il consumatore trova 0, il programma rinvia la lettura del dato. Un’altra soluzione consiste nel proteggere entrambe le coppie di accessi con lo stesso mutex. Nel caso illustrato il consumatore lo acquisisce dopo che il produttore lo ha rilasciato.'
    ]
  },
  esperimento: {
    faremo: [
      'Si confrontino gli accessi atomici relaxed, la sincronizzazione sul segnale e la protezione con mutex. In ogni traccia il consumatore legge 1 da pronto.',
      'I passi raggruppano gli accessi per thread. La sequenza delle schermate serve a leggere i due programmi. Per ricavare gli esiti ammessi occorre verificare quale sincronizzazione li collega.'
    ],
    vedrai: [
      ['thread', 'Il produttore', 'A sinistra compaiono le scritture nell’ordine del programma.'],
      ['memory', 'Le celle', 'La colonna centrale riporta i valori iniziali e poi quelli scritti dal produttore.'],
      ['lente', 'Il consumatore', 'A destra compaiono il segnale letto e i possibili valori del dato.']
    ]
  },
  lab: {
    titolo: 'I valori che il consumatore può leggere',
    scena: { w: 860, h: 156 },
    atti: ['L’inizio', 'Il produttore', 'Il consumatore'],
    controlli: [
      { id: 'caso', tipo: 'scelta', eti: 'Garanzia di ordine', opzioni: [['relaxed', 'accessi atomici relaxed'], ['ra', 'release sul segnale, acquire in lettura'], ['mutex', 'un mutex per entrambe le celle']], valore: 'relaxed' },
      { id: 'v', tipo: 'scelta', eti: 'Valore del dato', opzioni: [[42, '42'], [7, '7']], valore: 42 }
    ],
    nota: 'Entrambe le celle sono atomiche. Si parte da due zeri. Il produttore scrive una sola volta in ciascuna cella.',
    previsione: {
      domanda: (p) => 'Le celle atomiche dato e pronto valgono 0. Il produttore scrive ' + p.v + ' in dato e poi 1 in pronto. Il consumatore legge 1 da pronto e quindi legge dato. Con ' + SL.unita554.NOMI[p.caso] + ', quali valori sono ammessi per dato?',
      opzioni: (p) => [['uno', 'Soltanto ' + p.v], ['due', '0 oppure ' + p.v], ['zero', 'Soltanto 0']]
    },
    confronto: (pred, esito, p) => { const N = { uno: 'soltanto ' + p.v, due: '0 oppure ' + p.v, zero: 'soltanto 0' }; return 'Previsione → ' + N[pred] + '. Lettura di dato → ' + N[esito] + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.caso === 'relaxed' ? 'Senza una relazione di ordine fra i due thread, l’osservazione del segnale non garantisce la visibilità del dato.' : p.caso === 'ra' ? 'La acquire ha letto il valore pubblicato dalla release, e la scrittura del dato, che la precedeva, è quindi visibile.' : 'Il consumatore acquisisce lo stesso mutex dopo il rilascio del produttore. Nessuno ha riscritto il dato.'); },
    costruisci(p) {
      const U = SL.unita554, passi = [], rel = p.caso === 'relaxed', ra = p.caso === 'ra';
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Dato scritto', f >= 1 ? String(p.v) : '0', 'a'], ['Segnale scritto', f >= 2 ? '1' : '0'], ['Valori ammessi', f >= 4 ? (rel ? '0, ' + p.v : String(p.v)) : '·', 'c']], els: U.quadro('q', p, f, { x: 20, y: 0, w: 820, h: 52 }) }, extra));

      P(0, 0, 'Due celle, due thread', 'I due thread accedono a due celle atomiche inizializzate a 0. ' + (rel ? 'Le letture e le scritture sono relaxed. Manca una sincronizzazione fra i thread.' : ra ? 'Il produttore pubblicherà il segnale con una scrittura release, e il consumatore lo leggerà con una acquire.' : 'Entrambi i thread accedono alle due celle in possesso del medesimo mutex.'), {});
      P(1, 1, 'Il produttore scrive il dato', 'Il produttore ' + (p.caso === 'mutex' ? 'acquisisce il mutex e ' : '') + 'scrive ' + p.v + ' nella cella dato. Nel suo programma questa è la prima delle due scritture.', { calc: 'dato ← ' + p.v });
      P(2, 1, 'Il produttore pubblica il segnale', 'Il produttore pone a 1 la cella pronto' + (ra ? ', con una scrittura di tipo release.' : p.caso === 'mutex' ? ', e quindi rilascia il mutex.' : '.') + ' Il valore scritto nel segnale è distinto dal dato da comunicare.', { calc: 'pronto ← 1' + (ra ? ' · release' : '') });
      P(3, 2, 'Il consumatore legge il segnale', 'Il consumatore ' + (p.caso === 'mutex' ? 'acquisisce il mutex, dopo il rilascio del produttore, e ' : '') + 'legge pronto' + (ra ? ' con una lettura di tipo acquire' : '') + ', e trova 1. ' + (rel ? 'I due accessi relaxed al segnale lasciano senza sincronizzazione gli accessi al dato.' : ra ? 'La acquire ha letto il valore pubblicato dalla release: fra le due operazioni si stabilisce una relazione di ordine.' : 'Il rilascio del produttore accade prima di questa acquisizione.'), { calc: 'pronto = 1', chiedi: { d: 'Il consumatore ha osservato il segnale. È certo che osserverà anche il dato scritto in precedenza?', o: ['Sì', 'No'], g: rel ? 1 : 0, no: rel ? 'Nessuna relazione di ordine lega la scrittura del dato a questa lettura.' : 'La sincronizzazione ordina la scrittura del dato prima della sua lettura. Non ci sono altre scritture.' } });
      P(4, 2, rel ? 'Due esiti ammessi' : 'Un solo esito ammesso', rel ? 'Per dato il modello ammette sia il valore iniziale 0 sia il valore scritto dal produttore, ' + p.v + '. Su una particolare macchina si potrebbe osservare sempre lo stesso risultato.' : 'Il consumatore legge dato. La scrittura di ' + p.v + ' accade prima di questa lettura, nel senso della relazione happens-before, e nessun altro thread scrive nella cella. Il solo valore ammesso è ' + p.v + '.' + (p.caso === 'mutex' ? ' Dopo la lettura il consumatore rilascia il mutex.' : ''), { calc: rel ? 'dato ∈ {0, ' + p.v + '}' : 'dato = ' + p.v, esito: [rel ? '0 oppure ' + p.v : 'soltanto ' + p.v, rel ? 'no' : 'si'] });
      return { passi, esito: U.ammessi(p) };
    }
  },
  bilancio: {
    regola: [
      'L’atomicità riguarda un singolo accesso. Due celle atomiche con accessi relaxed possono essere osservate senza un ordine comune fra le loro modifiche.',
      'Qui la scrittura del dato è unica. La lettura trova il nuovo valore se la acquire legge il segnale della release o se il consumatore acquisisce il mutex dopo il rilascio del produttore.'
    ],
    errori: [
      ['Dedurre la visibilità dall’atomicità.', 'Una cella atomica è sempre letta per intero, e può comunque restituire un valore superato.'],
      ['Ragionare sull’ordine delle righe del programma di un altro thread.', 'L’ordine del produttore da solo non basta a pubblicare il dato tramite il segnale relaxed.'],
      ['Considerare impossibile un esito mai osservato.', 'Un esito ammesso può non presentarsi su un calcolatore e presentarsi su un altro.']
    ],
    saFare: ['Distinguere atomicità, visibilità e ordinamento.', 'Riconoscere l’esistenza di una relazione happens-before fra due thread.', 'Elencare i valori che una lettura può restituire.'],
    esercizi: [
      { d: 'Dato e segnale valgono 0. Un thread scrive 15 nel dato e poi 1 nel segnale. L’altro legge 1 dal segnale e poi legge il dato. I quattro accessi sono atomici relaxed. Quanti valori diversi ammette il modello per la lettura del dato?', segnaposto: 'Un numero', giuste: ['2', 'due'],
        ok: 'Può trovare 0 oppure 15: due valori.',
        diagnosi: [
          { se: ['1', 'uno'], msg: 'Senza una relazione di ordine fra i thread, la scrittura di 15 può non essere ancora visibile.' },
          { se: ['16'], msg: 'L’accesso è atomico: la cella non è mai letta in uno stato intermedio. I valori possibili sono il precedente e il nuovo.' }
        ],
        altro: 'Si elenchino il valore iniziale e quello scritto, poi si verifichi se la lettura del segnale esclude uno dei due.',
        indizi: ['La cella ha contenuto 0 e poi 15.', 'L’atomicità esclude valori intermedi.', 'Senza sincronizzazione sono ammessi entrambi: 2.'],
        svolgimento: ['Valori della cella: 0, 15.', 'Sincronizzazione fra i thread: assente.', 'Valori ammessi: 2.'] },
      { d: 'Un produttore scrive 15 nella cella e poi pubblica il segnale con una release. Il consumatore legge quel segnale con una acquire e poi legge la cella. In assenza di altre scritture, quanti valori diversi può trovare nella cella?', segnaposto: 'Un numero', giuste: ['1', 'uno'],
        ok: 'La scrittura di 15 accade prima della lettura: il solo valore ammesso è 15.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'La coppia release e acquire crea un ordine fra la scrittura e la lettura del dato.' },
          { se: ['0', 'zero'], msg: 'Il consumatore legge 15. Si chiede quanti valori siano possibili.' }
        ],
        altro: 'Si segua il percorso dalla scrittura del dato alla lettura passando per il segnale.',
        indizi: ['La scrittura del dato precede la release.', 'La acquire legge il valore della release.', 'Resta ammesso soltanto 15: un valore.'],
        svolgimento: ['Scrittura del dato → release → acquire → lettura del dato.', 'Valori ammessi: soltanto 15.'] },
      { d: 'Quale di queste affermazioni riguarda l’atomicità?', guida: 'Si scelga la risposta.', o: [
        { t: 'Nessun thread può osservare una scrittura in uno stato intermedio', ok: true, fb: 'L’atomicità riguarda il singolo accesso, che è indivisibile.' },
        { t: 'Una scrittura è certamente osservabile dagli altri thread', fb: 'Questa affermazione riguarda la visibilità. La sola atomicità del segnale non basta a pubblicare il dato.' },
        { t: 'Le scritture di un thread sono osservate dagli altri nell’ordine del programma', fb: 'Questo è l’ordinamento, che fra thread diversi non è garantito senza sincronizzazione.' }] }
    ]
  }
});
