'use strict';
SL.unita541 = (() => {
  const H0 = 5, R0 = 3;
  const letto = (p) => (p.ord === 'dopo' ? p.x : H0);
  // Gli accessi a h sono indivisibili e seguono l’ordine scelto.
  const quadri = (p) => {
    const iniziale = { h: H0, r1: p.x, r2: R0, chi: '', att: '' };
    const scrivi = (q) => ({ ...q, h: q.r1, chi: 'T1', att: 'h' });
    const leggi = (q) => ({ ...q, r2: q.h, chi: 'T2', att: 'r2' });
    const dopo = p.ord === 'dopo';
    const primo = dopo ? scrivi(iniziale) : leggi(iniziale);
    const secondo = dopo ? leggi(primo) : scrivi(primo);
    return [iniziale, primo, secondo, { ...secondo, chi: '', att: 'r2' }];
  };
  const scena = (pre, q, o) => {
    const el = SL.el, w3 = (o.w - 2 * o.gap) / 3;
    const els = [el.nota(pre + 't0', o.x, o.y, 'THREAD T1', 'mono'), el.nota(pre + 't1', o.x + w3 + o.gap, o.y, 'MEMORIA · comune', 'mono'), el.nota(pre + 't2', o.x + 2 * (w3 + o.gap), o.y, 'THREAD T2', 'mono'),
      el.box(pre + 'a', o.x, o.y + 24, w3, o.h, 'registro r di T1', String(q.r1), q.chi === 'T1' ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'h', o.x + w3 + o.gap, o.y + 24, w3, o.h, 'cella h', String(q.h), q.att === 'h' ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + 2 * (w3 + o.gap), o.y + 24, w3, o.h, 'registro r di T2', String(q.r2), q.att === 'r2' ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x, o.y + 24 + o.h + 12, w3, o.h, 'pila di T1', 'chiamate di T1', 'on', { cls: 'stretta' }),
      el.box(pre + 'd', o.x + w3 + o.gap, o.y + 24 + o.h + 12, w3, o.h, 'accesso a h', q.chi === 'T1' ? 'T1 scrive' : q.chi === 'T2' ? 'T2 legge' : 'nessuno', q.chi ? 'att' : '', { cls: 'stretta' }),
      el.box(pre + 'e', o.x + 2 * (w3 + o.gap), o.y + 24 + o.h + 12, w3, o.h, 'pila di T2', 'chiamate di T2', 'on', { cls: 'stretta' })];
    if (el.testo) {
      els.forEach((e) => { e.desc = false; });
      const accesso = q.chi === 'T1' ? 'T1 scrive in h. ' : q.chi === 'T2' ? 'T2 legge h. ' : '';
      els.push(el.testo(pre + 'lettura', accesso + 'Registro di T1 uguale a ' + q.r1 + ', cella comune h uguale a ' + q.h + ', registro di T2 uguale a ' + q.r2 + '. Ciascun thread usa la propria pila.'));
    }
    return els;
  };
  return { H0, R0, letto, quadri, scena };
})();
SL.registra('5.4.1', {
  titolo: 'Memoria condivisa e registri dei thread',
  obiettivo: 'Obiettivo: distinguere la memoria comune dallo stato di ciascun thread e ricavare il valore letto da T2 in due ordini di accesso.',
  concetti: [['thread', 'Più flussi, una sola memoria'], ['register', 'Registri e pila di ciascun thread'], ['memory', 'Una cella comune come tramite']],
  filigrana: ['thread', 'memory', 'register'],
  richiami: {
    carte: [
      { sim: 'thread', da: 'Dall’unità 5.2.5', t: 'Il thread', d: 'Un flusso di istruzioni interno a un processo, con contatore di programma e pila propri.' },
      { sim: 'process', da: 'Dall’unità 5.1.1', t: 'L’isolamento fra processi', d: 'Due spazi di indirizzamento distinti possono avere pagine private e pagine esplicitamente condivise.' },
      { sim: 'register', da: 'Dall’unità 5.1.3', t: 'Il contesto', d: 'Quando il kernel sospende un flusso di esecuzione, ne salva i registri per poterlo riprendere dallo stesso punto.' }
    ],
    domanda: { d: 'Prima di proseguire: due processi scrivono allo stesso indirizzo virtuale, ciascuno in una propria pagina privata. Le due scritture interferiscono?', o: [
      { t: 'No, le scritture riguardano dati privati distinti', ok: true, fb: 'Le due pagine sono private. Anche se inizialmente condividono un blocco fisico, la copia su scrittura separa i dati quando occorre.' },
      { t: 'Sì, prevale l’ultima scrittura', fb: 'Una pagina condivisa potrebbe rendere visibili entrambe le scritture. Qui le pagine sono private.' },
      { t: 'Sì, se eseguono il medesimo programma', fb: 'Eseguire lo stesso programma lascia separati i dati privati delle due esecuzioni.' }
    ] }
  },
  idea: {
    titolo: 'Elementi comuni ed elementi privati',
    termini: ['memoria condivisa fra thread', 'sincronizzazione fra thread'],
    testo: [
      'Un programma legge una serie di dati da un file ed elabora ciascun dato prima di scrivere il risultato. Se la lettura del secondo dato è indipendente dal calcolo sul primo, un thread può occuparsi della lettura e un altro del calcolo. Entrambi possono accedere allo stesso oggetto nella [[memoria condivisa fra thread|memoria condivisa]]. Condividono lo spazio di indirizzamento, compresi codice, dati globali e heap, e la tabella dei descrittori dei file aperti.',
      'Per riprendere ciascun thread nel punto giusto servono il suo contatore di programma e gli altri registri. Ogni thread usa anche una pila distinta per le chiamate di funzione. La pila si trova nello spazio di indirizzamento comune. Un altro thread può accedere a un oggetto della pila attraverso un puntatore valido, purché l’oggetto esista ancora e gli accessi siano coordinati. Anche un oggetto ottenuto con `malloc` è raggiungibile dagli altri thread se ne conoscono l’indirizzo.',
      { fig: 'scena', w: 720, h: 152, titolo: 'T1 ha scritto 9 in h prima della lettura di T2', nota: 'La cella comune è cambiata. Il registro di T2 contiene ancora il valore precedente, 3.', els: SL.unita541.scena('g', SL.unita541.quadri({ x: 9, ord: 'dopo' })[1], { x: 10, y: 0, w: 700, gap: 12, h: 50 }) },
      'Nel modello ogni accesso alla cella h è indivisibile e tutti gli accessi seguono l’ordine indicato. All’inizio h contiene 5 e il registro r di T2 contiene 3. T1 scrive 9 in h. Nella figura il registro di T2 vale ancora 3, perché T2 deve ancora copiare h nel registro. Se T2 legge adesso, ottiene 9. Se legge prima della scrittura, ottiene 5 e conserva quel valore anche dopo la scrittura.',
      'Per garantire che T2 riceva 9 occorre imporre un ordine. Per esempio, T1 può segnalare a T2 che il dato è pronto dopo averlo scritto. T2 legge solo dopo aver ricevuto la segnalazione. È un esempio di [[sincronizzazione fra thread|sincronizzazione]]. In C, una lettura e una scrittura concorrenti sullo stesso intero ordinario senza la sincronizzazione necessaria hanno comportamento indefinito. Il risultato del programma in quel caso non è limitato ai due esiti del modello.'
    ]
  },
  esperimento: {
    faremo: [
      'T1 scrive nella cella comune h il valore del proprio registro. T2 legge h una sola volta. Si scelgono il valore da scrivere e la posizione della lettura rispetto alla scrittura.',
      'A parità di valore scritto, invertire l’ordine dei due accessi permette di osservare che cosa cambia nel registro di T2 e che cosa resta uguale in h.'
    ],
    vedrai: [
      ['register', 'I registri', 'Ai lati compaiono i registri e le pile dei due thread.'],
      ['memory', 'La cella comune', 'Al centro: la cella h, raggiungibile da entrambi.']
    ]
  },
  lab: {
    titolo: 'Un valore da un thread all’altro',
    scena: { w: 860, h: 156 },
    atti: ['L’inizio', 'Gli accessi', 'L’esito'],
    controlli: [
      { id: 'x', tipo: 'scelta', eti: 'Valore da passare', opzioni: [[3, '3'], [5, '5'], [9, '9'], [15, '15'], [40, '40']], valore: 9 },
      { id: 'ord', tipo: 'scelta', eti: 'T2 legge', opzioni: [['dopo', 'dopo la scrittura di T1'], ['prima', 'prima della scrittura di T1']], valore: 'dopo' }
    ],
    nota: 'Ogni traccia fissa un possibile ordine di due accessi indivisibili. Inizialmente h contiene 5 e il registro di T2 contiene 3.',
    previsione: {
      domanda: (p) => 'La cella comune h contiene 5, e il registro r di T2 contiene 3. T1 scrive ' + p.x + ' in h. T2 copia h nel proprio registro ' + (p.ord === 'dopo' ? 'dopo' : 'prima di') + ' questa scrittura. Quanto vale al termine il registro r di T2?',
      opzioni: (p) => Array.from(new Set([3, 5, p.x])).map((n) => [n, String(n)])
    },
    confronto: (pred, esito, p) => 'Per il registro di T2 la previsione era ' + pred + '. ' + (p.ord === 'dopo' ? 'T2 ha letto il valore scritto da T1, cioè ' + p.x + '.' : 'T2 ha letto il valore iniziale di h, cioè 5.') + (p.x === 5 ? ' La scrittura di 5 lascia invariato il contenuto della cella.' : '') + (pred === esito ? ' La previsione è corretta.' : ''),
    costruisci(p) {
      const U = SL.unita541, Q = U.quadri(p), passi = [], dopo = p.ord === 'dopo', v = U.letto(p);
      const P = (k, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Cella h', String(Q[k].h), 'a'], ['r di T1', String(Q[k].r1)], ['r di T2', String(Q[k].r2), 'c']], els: U.scena('q', Q[k], { x: 20, y: 0, w: 820, gap: 14, h: 52 }) }, extra));

      P(0, 0, 'Due thread, una cella', 'T1 e T2 appartengono allo stesso processo e conoscono entrambi l’indirizzo della cella h, che contiene 5. T1 ha nel proprio registro il valore da passare, ' + p.x + '. Il registro di T2 contiene 3.', {});
      if (dopo) {
        P(1, 1, 'T1 scrive', 'T1 copia in h il valore del proprio registro, ' + p.x + '. ' + (p.x === 5 ? 'La cella conteneva già 5.' : 'La scrittura sostituisce il 5 iniziale.'), { calc: 'h ← ' + p.x, chiedi: { d: 'Quanto vale il registro di T2 prima della lettura?', o: ['5', '3'], g: 1, no: 'Finora solo T1 ha eseguito un accesso. Il registro di T2 conserva il valore iniziale.' } });
        P(2, 1, 'T2 legge', 'In questa traccia T2 legge dopo la scrittura di T1. Copia quindi ' + p.x + ' da h nel proprio registro.' + (p.x === 3 ? ' La lettura avviene anche se il valore del registro resta 3.' : ''), { calc: 'r di T2 ← h = ' + p.x });
        P(3, 2, 'Il risultato', 'T2 ha letto il valore scritto da T1. ' + (p.x === 5 ? 'In questo caso il solo risultato non permette di ricostruire l’ordine degli accessi.' : 'Con l’ordine inverso avrebbe letto 5.'), { esito: ['r di T2 = ' + v, ''] });
      } else {
        P(1, 1, 'T2 legge per primo', 'T2 trova in h il valore iniziale 5 e lo copia nel registro al posto di 3.', { calc: 'r di T2 ← h = 5' });
        P(2, 1, 'T1 scrive', 'T1 scrive ' + p.x + ' in h. La lettura di T2 è già avvenuta.', { calc: 'h ← ' + p.x, chiedi: { d: 'Quanto vale ora il registro di T2?', o: ['3', '5'], g: 1, no: 'T2 ha già copiato in r il contenuto iniziale di h. La scrittura di T1 riguarda la memoria.' } });
        P(3, 2, 'Il risultato', 'T2 conserva il valore 5 che ha letto prima della scrittura. ' + (p.x === 5 ? 'Anche invertendo i due accessi leggerebbe 5.' : 'Per leggere il nuovo valore ' + p.x + ' dovrebbe accedere di nuovo a h.'), { esito: ['r di T2 = ' + v, ''] });
      }
      return { passi, esito: v };
    }
  },
  bilancio: {
    regola: [
      'I thread dello stesso processo condividono lo spazio di indirizzamento. Ogni thread conserva i propri registri e usa una pila distinta per le chiamate.',
      'Una lettura copia nel registro il valore osservato nella cella comune. La sincronizzazione può garantire che una scrittura preceda quella lettura.'
    ],
    errori: [
      ['Ritenere che una scrittura nella cella comune aggiorni i registri degli altri thread.', 'I registri cambiano soltanto con le istruzioni del thread a cui appartengono.'],
      ['Presupporre l’ordine fra due thread.', 'Una traccia mostra un ordine possibile. Per garantire l’ordine necessario al programma occorre coordinare gli accessi.'],
      ['Trattare i thread come processi.', 'I processi hanno spazi di indirizzamento distinti e possono condividere pagine. I thread di un processo usano lo stesso spazio.']
    ],
    saFare: ['Elencare ciò che i thread condividono e ciò che è privato.', 'Seguire un valore da un registro a una cella comune e a un altro registro.', 'Spiegare la funzione della sincronizzazione.'],
    esercizi: [
      { d: 'Una cella comune contiene 20. Il thread T1 vi scrive 35. In seguito il thread T2 la copia nel proprio registro, che conteneva 8. Quanto vale il registro di T2?', segnaposto: 'Un numero', giuste: ['35', 'trentacinque'],
        ok: 'T2 legge dopo la scrittura, e trova 35.',
        diagnosi: [
          { se: ['20', 'venti'], msg: 'Venti era il contenuto prima della scrittura di T1. T2 legge dopo.' },
          { se: ['8', 'otto'], msg: 'Otto era il contenuto del registro prima della lettura, che lo sostituisce.' }
        ],
        altro: 'Il valore è diverso. Si segua la cella: prima la scrittura di T1, poi la lettura di T2.',
        indizi: ['Dopo la scrittura la cella contiene 35.', 'T2 copia la cella nel registro.', 'Il registro vale 35.'],
        svolgimento: ['Cella: 20, poi 35.', 'Registro di T2: 8, poi 35.'] },
      { d: 'La cella comune contiene 20 e il registro di T2 vale 8. T2 copia la cella nel registro. Solo in seguito T1 scrive 35 nella cella. Quanto vale il registro di T2?', segnaposto: 'Un numero', giuste: ['20', 'venti'],
        ok: 'T2 ha letto quando la cella conteneva ancora 20.',
        diagnosi: [
          { se: ['35', 'trentacinque'], msg: 'La scrittura è avvenuta dopo la lettura. Il registro non si aggiorna automaticamente.' },
          { se: ['8', 'otto'], msg: 'La lettura ha sostituito l’8 con il contenuto della cella.' }
        ],
        altro: 'Il valore è diverso. Si determini il contenuto della cella nel momento della lettura.',
        indizi: ['La lettura avviene per prima.', 'In quel momento la cella contiene 20.', 'Il registro vale 20, e resta tale.'],
        svolgimento: ['Lettura di T2: registro = 20.', 'Scrittura di T1: cella = 35.', 'Registro di T2: ancora 20.'] },
      { d: 'Quale struttura usa ciascun thread per la propria sequenza di chiamate?', guida: 'Si scelga la risposta.', o: [
        { t: 'La pila', ok: true, fb: 'Ogni thread usa la propria pila. Gli oggetti della pila si trovano nello spazio di indirizzamento del processo.' },
        { t: 'La tabella delle pagine', fb: 'Le traduzioni degli indirizzi riguardano lo spazio comune del processo.' },
        { t: 'I file aperti', fb: 'La tabella dei descrittori è comune ai thread del processo.' }] }
    ],
    sfida: ['cslez5_4_01_threads', 'Risorse condivise e stato privato']
  }
});
