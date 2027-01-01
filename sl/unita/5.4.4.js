'use strict';
SL.unita544 = (() => {
  // L’indice del worker coincide con quello del tentativo, anche dopo un errore.
  const tentativi = (p) => Array.from({ length: p.n }, (_, i) => ({
    i, fallito: (p.caso === 'eagain' && i === p.n - 1) || (p.caso === 'primo' && i === 0),
    arg: p.caso === 'loop' ? '&i' : '&a[' + i + ']',
    valore: p.caso === 'loop' ? p.n : i
  }));
  const letti = (p) => tentativi(p).filter(t => !t.fallito).map(t => t.valore);
  const chiave = (p) => letti(p).join(', ');
  // La simulazione distingue le creazioni, il rilascio del mutex, le letture e i join.
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], lista = tentativi(p), loop = p.caso === 'loop', ww = (o.w - (p.n - 1) * 10) / p.n;
    els.push(el.nota(pre + 't0', o.x, o.y, loop ? 'VARIABILE DEL CREATORE' : 'ARRAY DEL CREATORE · una cella per tentativo', 'mono'));
    if (loop) els.push(el.cella(pre + 'i', o.x, o.y + 42, 120, 34, String(f >= 1 ? p.n : 0), f === 1 ? 'att' : 'on', { so: 'i', piccola: true }));
    else for (let k = 0; k < p.n; k++) els.push(el.cella(pre + 'a' + k, o.x + k * (ww + 10), o.y + 42, ww, 34, String(k), f === 3 && !lista[k].fallito ? 'att' : 'on', { so: 'a[' + k + ']', piccola: true }));
    els.push(el.nota(pre + 't1', o.x, o.y + 92, 'TENTATIVI · in ordine di indice, a partire da 0', 'mono'));
    lista.forEach(({ i, fallito, arg, valore }) => {
      const dato = f === 0 ? 'da creare' : fallito ? 'EAGAIN · assente' : arg + (f === 1 ? ' · attesa' : f === 2 ? ' · via' : ' → ' + valore + (f === 4 ? ' · join' : ''));
      const stato = f === 0 ? '' : fallito ? 'err' : f >= 3 ? 'att' : 'on';
      els.push(el.box(pre + 'w' + i, o.x + i * (ww + 10), o.y + 116, ww, 54, 'worker ' + i, dato, stato, { cls: 'stretta' }));
    });
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const dati = loop ? 'La variabile i vale ' + (f ? p.n : 0) + '.' : 'Array del creatore. ' + lista.map(t => 'Cella ' + t.i + ' con valore ' + t.i).join(', ') + '.';
      const esiti = lista.map(t => {
        if (t.fallito) return 'Tentativo ' + t.i + ' fallito con EAGAIN. Nessun thread creato.';
        const oggetto = loop ? 'della variabile i' : 'della cella ' + t.i;
        return 'Il worker ' + t.i + ' riceve l’indirizzo ' + oggetto + (f === 1 ? ' e attende il mutex.' : f === 2 ? ' e può procedere appena acquisisce il mutex.' : ' e legge ' + t.valore + (f === 4 ? '. Join completato.' : '.'));
      });
      els.push(el.testo(pre + 'lettura', dati + ' ' + (f ? esiti.join(' ') : 'Nessun tentativo ancora eseguito.')));
    }
    return els;
  };
  return { tentativi, letti, chiave, quadro };
})();
SL.registra('5.4.4', {
  titolo: 'Argomenti e raccolta dei thread POSIX',
  obiettivo: 'Obiettivo: stabilire quali oggetti leggono i thread creati con pthread_create e per quali identificatori chiamare pthread_join.',
  concetti: [['thread', 'Creazione e attesa di un thread'], ['puntatore', 'L’argomento è un indirizzo'], ['memory', 'Il dato letto dipende dall’oggetto indicato']],
  filigrana: ['thread', 'puntatore', 'memory'],
  richiami: {
    carte: [
      { sim: 'puntatore', da: 'Dall’unità 2.3.5', t: 'Il puntatore', d: 'Un puntatore a un intero può indicare l’indirizzo di una cella. Copiare il puntatore lascia il dato nella cella originaria.' },
      { sim: 'memory', da: 'Dall’unità 2.3.2', t: 'L’array', d: 'Una sequenza di celle del medesimo tipo, numerate da 0.' },
      { sim: 'fork', da: 'Dall’unità 5.2.4', t: 'waitpid', d: 'Con waitpid un padre può raccogliere lo stato di un figlio già terminato o attenderne la fine.' }
    ],
    domanda: { d: 'Prima di proseguire: tre puntatori a intero indicano lo stesso oggetto valido e inizializzato. Se nessuno lo modifica, quanti valori diversi si possono leggere attraverso quei puntatori?', o: [
      { t: 'Uno solo', ok: true, fb: 'Il medesimo indirizzo indica la medesima cella, che ha un solo contenuto.' },
      { t: 'Tre', fb: 'I puntatori sono tre, mentre la cella indicata è una.' },
      { t: 'Dipende dal numero di thread che leggono', fb: 'La cella è una, e il suo contenuto è il medesimo per tutti.' }
    ] }
  },
  idea: {
    titolo: 'Quale dato raggiunge il puntatore',
    termini: ['pthread_create', 'pthread_join'],
    testo: [
      'In un programma POSIX, la chiamata `pthread_create(&t, NULL, lavoro, arg)` avvia un thread che esegue `lavoro(arg)`. Se [[pthread_create]] restituisce zero, il creatore trova in `t` l’identificatore del nuovo thread. La funzione di avvio riceve una copia del valore di `arg`, di tipo `void *`. Se questo valore è l’indirizzo di un intero, la copia riguarda il puntatore. Il contenuto dell’intero si legge in seguito.',
      'Il nuovo thread può iniziare a lavorare prima che il creatore prosegua il ciclo. Se `main` annuncia ogni creazione prima della chiamata, il messaggio del thread 3 può precedere l’annuncio del thread 4. Deve però seguire l’annuncio della propria creazione. Con cinque creazioni riuscite partecipano in tutto sei thread, compreso quello iniziale. Al termine del ciclo alcuni potrebbero già aver finito.',
      { fig: 'scena', w: 720, h: 186, titolo: 'Tre worker, tre celle e tre join completati', nota: 'I risultati sono elencati per indice del worker. La figura lascia aperto l’ordine in cui i thread hanno letto.', els: SL.unita544.quadro('g', { caso: 'el', n: 3 }, 4, { x: 10, y: 0, w: 700 }) },
      'Per assegnare i numeri 0, 1 e 2 ai tre thread di lavoro, detti worker, il creatore prepara un array `a` con quei valori. Al worker di indice `i` passa `&a[i]`. Le celle restano valide e invariate fino a quando i worker hanno finito di usarle. Ogni worker ritrova il proprio numero anche se legge per ultimo.',
      'Passare a tutti `&i` ha un altro effetto. Nel laboratorio `i` è dichiarata prima del ciclo e il creatore possiede un mutex per tutta la durata del ciclo. Ciascun worker deve acquisirlo prima della lettura e rilasciarlo subito dopo. Quando il creatore lo libera, `i` vale 3 e tutti leggono 3. Senza questa sincronizzazione, leggere un intero ordinario mentre il creatore lo incrementa può produrre in C un comportamento indefinito.',
      'Il creatore rilascia il mutex prima di chiamare [[pthread_join]] per ciascun worker creato. Se un worker è già terminato, la chiamata può concludersi subito. Un join riuscito permette anche di raccogliere il risultato del thread. Qui si usa `pthread_join(t, NULL)` perché il risultato non serve. Un thread creato in modalità `detached` libera invece le proprie risorse alla terminazione e non ammette il join.',
      'Se mancano risorse o si raggiunge un limite di sistema, `pthread_create` può restituire `EAGAIN`. Per quel tentativo non si ottiene un nuovo thread. Il programma registra gli identificatori solo dopo una creazione riuscita. In questo modo può raccogliere tutti i worker creati anche se il primo tentativo fallisce.'
    ]
  },
  esperimento: {
    faremo: [
      'Il creatore tenta di avviare tre o quattro worker numerati a partire da zero. Si confrontano una cella distinta per ciascuno, la variabile i comune e due casi di errore nella creazione.',
      'I worker leggono sotto la protezione del mutex, dopo il ciclo. I risultati sono disposti secondo gli indici dei tentativi riusciti. Le letture possono avvenire in un ordine diverso.'
    ],
    vedrai: [
      ['memory', 'I dati del creatore', 'In alto: l’array, oppure la variabile i del ciclo.'],
      ['thread', 'I worker', 'Ogni riquadro indica l’argomento e il valore letto oppure il tentativo fallito. L’ultimo passo indica i join riusciti.']
    ]
  },
  lab: {
    titolo: 'Che cosa legge ogni worker',
    scena: { w: 860, h: 186 },
    atti: ['Il creatore', 'Le creazioni', 'Le letture', 'I join'],
    controlli: [
      { id: 'caso', tipo: 'scelta', eti: 'Argomento', opzioni: [['el', 'l’indirizzo di una cella per ciascuno'], ['loop', 'a tutti l’indirizzo di i'], ['eagain', 'array, ultimo tentativo fallito'], ['primo', 'array, primo tentativo fallito']], valore: 'el' },
      { id: 'n', tipo: 'scelta', eti: 'Tentativi di creazione', opzioni: [[3, '3'], [4, '4']], valore: 3 }
    ],
    nota: 'Il ciclo parte da i = 0 e incrementa i anche dopo un errore. Il creatore conserva i dati e rilascia il mutex dopo il ciclo. Tutti i worker creati sono di tipo joinable.',
    previsione: {
      domanda: (p) => 'Il creatore tenta di avviare ' + p.n + ' worker. ' + (p.caso === 'loop' ? 'Passa a tutti &i.' : 'Al worker di indice i passa &a[i], con a[i] = i.') + (p.caso === 'primo' ? ' Fallisce solo il primo tentativo.' : p.caso === 'eagain' ? ' Fallisce solo l’ultimo tentativo.' : ' Tutti i tentativi riescono.') + ' Il mutex consente la lettura solo dopo il ciclo. Quali valori leggono i worker, elencati per indice crescente?',
      opzioni: (p) => {
        const numeri = Array.from({ length: p.n }, (_, i) => i);
        return [numeri, numeri.map(() => p.n), numeri.slice(0, -1), numeri.slice(1)].map(a => [a.join(', '), a.join(', ')]);
      }
    },
    confronto: (pred, esito, p) => 'Valori previsti (' + pred + '), valori letti per indice (' + esito + '). ' + (pred === esito ? 'La previsione è corretta.' : p.caso === 'loop' ? 'Tutti i puntatori indicano i, che dopo il ciclo vale ' + p.n + '.' : p.caso === 'el' ? 'Ogni worker legge una cella con il proprio indice.' : 'Manca il worker di indice ' + (p.caso === 'primo' ? 0 : p.n - 1) + '. Gli altri leggono le rispettive celle.'),
    costruisci(p) {
      const U = SL.unita544, L = U.letti(p), passi = [], loop = p.caso === 'loop', creati = L.length;
      const fallito = U.tentativi(p).find(t => t.fallito);
      const indici = U.tentativi(p).filter(t => !t.fallito).map(t => t.i).join(', ');
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Thread creati', f >= 1 ? String(creati) : '0', 'a'], ['Valori letti', f >= 3 ? L.join(', ') : '·'], ['Join', f >= 4 ? String(creati) : '0', 'c']], els: U.quadro('q', p, f, { x: 20, y: 0, w: 820 }) }, extra));

      P(0, 0, 'Il creatore acquisisce il mutex', 'Il creatore acquisisce il mutex prima di avviare il ciclo. ' + (loop ? 'La variabile i è dichiarata fuori dal ciclo e vale inizialmente 0.' : 'L’array contiene gli interi da 0 a ' + (p.n - 1) + ' nelle celle di uguale indice.'), {});
      P(1, 1, 'I tentativi di creazione', (loop ? 'Il creatore passa &i a ogni chiamata e incrementa i a ogni iterazione. Alla fine i vale ' + p.n + '.' : 'Al tentativo di indice i il creatore passa &a[i].') + (fallito ? ' Il tentativo ' + fallito.i + ' restituisce EAGAIN. Il creatore conserva solo gli identificatori validi.' : '') + ' In questa traccia i worker creati attendono tutti il mutex.', { calc: creati + ' creazioni riuscite su ' + p.n, chiedi: { d: 'Che cosa ha ricevuto come argomento la funzione di ciascun worker?', o: ['Una copia del contenuto della cella', 'Una copia del puntatore alla cella'], g: 1, no: 'L’argomento indica dove leggere. Il worker accede all’intero solo dopo aver acquisito il mutex.' } });
      P(2, 2, 'Il rilascio del mutex', 'Il ciclo è finito. Il creatore libera il mutex prima di attendere i worker. Ora ciascuno può acquisirlo a turno, leggere e rilasciarlo. L’ordine di acquisizione può variare.', {});
      P(3, 2, 'Le letture', loop ? 'Tutti i puntatori indicano la stessa variabile i, che conserva il valore finale ' + p.n + '. I worker leggono quindi lo stesso numero.' : 'I worker con indici ' + indici + ' leggono le rispettive celle.' + (fallito ? ' Nessun worker legge a[' + fallito.i + '].' : '') + ' La riga riporta i risultati per indice crescente.', { calc: 'Valori letti (' + L.join(', ') + ')' });
      P(4, 3, 'I join completati', 'Il creatore completa i join per i worker con indici ' + indici + '.' + (fallito ? ' Il tentativo ' + fallito.i + ' è escluso perché è fallito.' : '') + ' Dopo questi join il creatore può lasciar terminare la funzione che contiene ' + (loop ? 'i.' : 'l’array.'), { calc: 'Join riusciti ' + creati, esito: [L.join(', '), ''] });
      return { passi, esito: U.chiave(p) };
    }
  },
  bilancio: {
    regola: [
      'Un worker riceve una copia del puntatore passato a pthread_create. L’oggetto indicato deve restare valido fino all’ultimo accesso e le letture devono essere coordinate con eventuali scritture.',
      'Il programma del laboratorio esegue una sola chiamata a pthread_join per ogni creazione riuscita. Il numero di chiamate può superare quello delle attese effettive.'
    ],
    errori: [
      ['Passare a tutti i thread l’indirizzo della variabile del ciclo.', 'Tutti leggono la medesima cella, con il valore presente in quel momento.'],
      ['Attendere un numero di thread pari alle creazioni richieste.', 'Se una creazione è fallita, i thread da attendere sono in numero minore.'],
      ['Uscire dalla funzione mentre un worker usa ancora una variabile automatica locale.', 'Accedere a quella variabile dopo il ritorno della funzione ha comportamento indefinito.']
    ],
    saFare: ['Prevedere il valore letto da un thread attraverso il suo argomento.', 'Contare i worker da raccogliere con un join.', 'Spiegare per quale ragione i dati passati devono restare validi.'],
    esercizi: [
      { d: 'Il creatore dichiara i prima del ciclo. Per i da 0 a 4 crea un thread a ogni iterazione, passa &i e incrementa i. Un mutex consente le letture solo dopo il ciclo, mentre i è ancora valida. Quale valore legge il primo thread creato?', segnaposto: 'Un numero', giuste: ['5', 'cinque'],
        ok: 'Al termine del ciclo i vale 5, e tutti i thread leggono la medesima cella.',
        diagnosi: [
          { se: ['0', 'zero'], msg: 'Zero era il valore di i al momento della creazione. Il thread legge in seguito, attraverso l’indirizzo.' },
          { se: ['4', 'quattro'], msg: 'Quattro è l’ultimo valore per cui il ciclo esegue. Al termine i è incrementata ancora, e vale 5.' }
        ],
        altro: 'Il numero è diverso. Si determini il valore di i dopo l’ultima iterazione del ciclo.',
        indizi: ['Il thread ha ricevuto un indirizzo, quello di i.', 'Legge dopo la fine del ciclo.', 'In quel momento i vale 5.'],
        svolgimento: ['Argomento: &i.', 'Valore di i al termine del ciclo: 5.', 'Valore letto: 5.'] },
      { d: 'Un programma tenta di creare 8 thread di tipo joinable e raccoglie ciascun thread creato. Sei chiamate riescono, e due falliscono con EAGAIN. Quante chiamate a pthread_join deve eseguire?', segnaposto: 'Un numero', giuste: ['6', 'sei'],
        ok: 'Si attende ogni thread creato con successo: 6.',
        diagnosi: [
          { se: ['8', 'otto'], msg: 'Due thread non sono mai stati creati, e pertanto è impossibile attenderli.' },
          { se: ['2', 'due'], msg: 'Due sono le creazioni fallite. I join riguardano i thread esistenti.' }
        ],
        altro: 'Il numero è diverso. Si contino i thread effettivamente esistenti.',
        indizi: ['Le creazioni riuscite sono 6.', 'Ogni thread esistente va atteso una volta.', 'Join: 6.'],
        svolgimento: ['Richiesti: 8.', 'Creati: 6.', 'Join: 6.'] },
      { d: 'Una funzione crea un thread passandogli l’indirizzo di una propria variabile automatica locale. Poi ritorna subito, senza attendere la lettura. Qual è il rischio?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il thread può tentare di accedere alla variabile dopo la fine della sua vita', ok: true, fb: 'Al ritorno della funzione il suo frame è abbandonato, e l’indirizzo indica memoria riutilizzabile.' },
        { t: 'Il thread non è creato', fb: 'La creazione riesce. Il problema sorge in seguito, alla lettura.' },
        { t: 'Il thread legge sempre 0', fb: 'Accedere alla variabile dopo la fine della sua vita ha comportamento indefinito in C.' }] }
    ],
    sfida: ['cslez5_4_04_threads', 'Creazione, join e durata degli argomenti']
  }
});
