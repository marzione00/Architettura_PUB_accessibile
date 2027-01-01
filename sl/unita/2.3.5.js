'use strict';
SL.registra('2.3.5', {
  titolo: 'Validità degli oggetti e aliasing',
  obiettivo: 'Obiettivo: prevedere il valore di `*p` dopo una scrittura in `*q` e riconoscere quando q ha raggiunto la fine dell’array.',
  concetti: [['puntatore', 'Puntatori'], ['memory', 'Accessi allo stesso intero'], ['scudo', 'I limiti dell’array']],
  filigrana: ['puntatore', 'memory', 'scudo'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 2.3.2', t: 'Indirizzo di un elemento', d: 'Base più indice per dimensione. Con interi da 4 byte, l’elemento 2 comincia 8 byte dopo la base.' },
      { sim: 'bilancio', da: 'Dall’unità 2.2.7', t: 'CMP e JB', d: 'CMP aggiorna i flag come una sottrazione e lascia intatti gli operandi. Subito dopo CMP, JB salta se il primo operando è minore del secondo nel confronto senza segno.' },
      { sim: 'memory', da: 'Dall’unità 2.1.2', t: 'Le parentesi quadre', d: 'In `mov eax, [rdi]` il processore legge quattro byte a partire dall’indirizzo contenuto in RDI.' }
    ],
    domanda: { d: 'Prima di proseguire: un array di quattro interi da 4 byte comincia a 0x5000. Qual è il primo indirizzo dopo la fine dell’array?', o: [
      { t: '0x5010', ok: true, fb: 'Quattro elementi da 4 byte occupano 16 byte, da 0x5000 a 0x500F. Il primo indirizzo successivo è 0x5010.' },
      { t: '0x500C', fb: 'All’indirizzo indicato comincia l’ultimo elemento, quello di indice 3. L’array termina quattro byte più avanti.' },
      { t: '0x5004', fb: 'Il valore indicato è l’indirizzo dell’elemento di indice 1. Gli elementi sono quattro.' }
    ] }
  },
  idea: {
    titolo: 'Scrittura e lettura dello stesso elemento',
    termini: ['puntatore', 'aliasing', 'puntatore di fine', 'comportamento indefinito', 'jae'],
    testo: [
      'In C, `int *p = &a[2]` assegna a p l’indirizzo dell’elemento di indice 2. Il valore di p è un [[puntatore]] a un intero. L’espressione `*p` designa quell’intero. Se RDI contiene p e un intero occupa quattro byte, `mov eax, [rdi]` legge il valore di `*p`.',
      'Anche un secondo puntatore q può indicare `a[2]`. In questo caso, dopo `*q = 99` una lettura di `*p` restituisce 99. La possibilità di accedere alla stessa zona di memoria attraverso espressioni diverse si chiama [[aliasing]].',
      { fig: 'scena', w: 720, h: 236, titolo: 'Due puntatori allo stesso intero di quattro byte', nota: 'La scrittura `*q = 99` modifica l’elemento 2. Una lettura di `*p` trova 99.', els: [
        SL.el.box('p', 240, 0, 104, 54, 'p', '0x5008', 'att', { cls: 'stretta' }), SL.el.box('q', 240, 176, 104, 54, 'q', '0x5008', 'on', { cls: 'stretta' }),
        SL.el.cella('c0', 20, 90, 104, 50, '10', '', { gi: '0x5000' }), SL.el.cella('c1', 130, 90, 104, 50, '20', '', { gi: '0x5004' }), SL.el.cella('c2', 240, 90, 104, 50, '99', 'att', { gi: '0x5008' }), SL.el.cella('c3', 350, 90, 104, 50, '40', '', { gi: '0x500C' }),
        SL.el.linea('lp', 250, 54, 250, 90, 'att'), SL.el.linea('lq', 334, 140, 334, 176, 'on'),
        SL.el.nota('n1', 480, 16, 'p indica l’elemento 2', 'mono'), SL.el.nota('n2', 480, 192, 'q indica l’elemento 2', 'mono')] },
      'Una funzione che riceve p e q potrebbe aver già letto `*p` prima della scrittura. Se i due puntatori possono indicare lo stesso intero, riutilizzare il valore precedente senza verifiche può dare un risultato errato. Nel listato del laboratorio la funzione legge `*p` dopo l’eventuale scrittura.',
      'Un puntatore può trovarsi a sua volta in memoria. Se RDI indica la posizione di un puntatore di otto byte a un intero, `mov rax, [rdi]` carica il puntatore. Poi `mov eax, [rax]` legge i quattro byte dell’intero. Per prevedere il risultato occorre conoscere il contenuto di entrambe le zone di memoria.',
      'Per accedere a un elemento in C occorre che l’array esista ancora e che l’indice sia compreso nei limiti. In un array a di quattro elementi le posizioni valide per la lettura vanno da 0 a 3. Si può calcolare anche `a + 4`, il [[puntatore di fine]], e confrontarlo con i puntatori agli elementi dello stesso array.',
      'Leggere o scrivere attraverso `a + 4` produce [[comportamento indefinito]] in C. A livello macchina, una MOV ordinaria ignora i limiti dell’array. Se la memoria è accessibile, la scrittura può modificare altri dati. Se la protezione della memoria impedisce la scrittura, il processore segnala un’eccezione.',
      'Nel laboratorio q può indicare solo un elemento dell’array o la posizione di fine. Basta quindi controllare il limite superiore. Dopo `cmp rsi, rdx` il salto [[jae|JAE]] avviene quando CF vale 0, ossia quando RSI è maggiore o uguale a RDX nel confronto senza segno. Un indirizzo precedente alla base supererebbe questo controllo pur essendo esterno all’array.'
    ]
  },
  esperimento: {
    faremo: [
      'Un array di quattro interi comincia a 0x5000 e contiene 10, 20, 30 e 40. Una funzione riceve due puntatori, p in RDI e q in RSI, e il puntatore di fine in RDX. Se q è interno all’array vi scrive 99, poi legge attraverso p. I controlli fissano l’elemento indicato da ciascun puntatore.',
      'Con p e q entrambi sull’elemento 2, la funzione restituisce 99. Spostando q sull’elemento 3 si modifica solo l’ultimo intero. Alla posizione 4 il salto evita la scrittura e la funzione legge ancora attraverso p.'
    ],
    vedrai: [
      ['memory', 'L’array', 'A sinistra: i quattro elementi con i rispettivi indirizzi, e il limite 0x5010.'],
      ['puntatore', 'I puntatori', 'Sopra e sotto l’array: p, q e il puntatore di fine, collegati alle rispettive posizioni.'],
      ['operation', 'Il listato', 'A destra: le cinque istruzioni della funzione.']
    ]
  },
  lab: {
    titolo: 'Scrivere attraverso q, leggere attraverso p',
    scena: { w: 860, h: 366 },
    atti: ['Due puntatori', 'Il controllo dei limiti', 'La scrittura', 'La lettura', 'Il ritorno'],
    controlli: [
      { id: 'p', tipo: 'num', eti: 'Elemento indicato da p', min: 0, max: 3, salti: [1], valore: 2 },
      { id: 'q', tipo: 'num', eti: 'Posizione indicata da q', min: 0, max: 4, salti: [1], valore: 2 }
    ],
    nota: 'La traccia ha sei passi. Con q in posizione 4, il quarto passo illustra la scrittura saltata e la funzione esegue quattro istruzioni anziché cinque.',
    previsione: {
      domanda: (p) => 'L’array contiene 10, 20, 30 e 40. Il puntatore p indica l’elemento ' + p.p + ' e q ' + (p.q === 4 ? 'coincide con il puntatore di fine' : 'indica l’elemento ' + p.q) + '. La funzione scrive 99 attraverso q, se q è interno all’array, e poi legge attraverso p. Quale valore restituisce?',
      opzioni: (p) => Array.from(new Set([10 * (p.p + 1), 99, p.q < 4 ? 10 * (p.q + 1) : 10 * (p.p + 1)])).sort((a, b) => a - b).map((v) => [v, String(v)])
    },
    confronto: (pred, esito, p) => {
      const motivo = p.q === 4 ? 'Il salto evita la scrittura e lascia intatto l’elemento ' + p.p + '.'
        : p.q === p.p ? 'I puntatori indicano lo stesso intero. La lettura restituisce il valore appena scritto.'
          : 'La scrittura modifica l’elemento ' + p.q + '. La lettura riguarda l’elemento ' + p.p + ', che conserva il valore iniziale.';
      const esordio = pred === esito ? 'Previsione corretta. ' : 'La previsione indicava ' + pred + '. ';
      return esordio + 'La funzione restituisce ' + esito + '. ' + motivo;
    },
    costruisci(p) {
      const el = SL.el, X = SL.x86, passi = [], HA = (a) => '0x' + a.toString(16).toUpperCase();
      const AP = 0x5000 + 4 * p.p, AQ = 0x5000 + 4 * p.q, dentro = p.q < 4, stessa = p.p === p.q, ARR = [10, 20, 30, 40];
      const eax = dentro && stessa ? 99 : ARR[p.p];
      const LIS = [['0x401000', 'cmp rsi, rdx'], ['0x401003', 'jae 0x40100B'], ['0x401005', 'mov dword ptr [rsi], 99'], ['0x40100B', 'mov eax, [rdi]'], ['0x40100D', 'ret']];
      const st = { arr: ARR.slice(), cf: null, eax: null };
      const CX = (k) => 20 + k * 110;
      const quadro = (o) => {
        const els = [];
        for (let k = 0; k < 5; k++) els.push(el.cella('a' + k, CX(k), 120, 104, 50, k < 4 ? String(st.arr[k]) : 'fine', k === 4 ? (o.fuori ? 'err' : 'off') : o.scritta === k ? 'att' : o.letta === k ? 'att' : '', { gi: HA(0x5000 + 4 * k), so: k < 4 ? 'indice ' + k : 'limite' }));
        els.push(el.box('pp', CX(p.p), 0, 104, 56, 'p, in RDI', HA(AP), o.letta != null ? 'att' : 'on', { cls: 'stretta' }), el.linea('lp', CX(p.p) + 8, 56, CX(p.p) + 8, 120, o.letta != null ? 'att' : 'on'));
        els.push(el.box('pq', CX(p.q), 226, 104, 56, 'q, in RSI', HA(AQ), o.scritta != null || o.cmp ? 'att' : 'on', { cls: 'stretta' }), el.linea('lq', CX(p.q) + 96, 170, CX(p.q) + 96, 226, o.scritta != null || o.cmp ? 'att' : 'on'));
        els.push(el.box('pf', CX(4), 0, 104, 56, 'fine, RDX', '0x5010', o.cmp ? 'att' : '', { cls: 'stretta' }), el.linea('lf', CX(4) + 8, 56, CX(4) + 8, 120, o.cmp ? 'att' : ''));
        X.listato('li', LIS, o.riga, { x: 590, y: 0, w: 250, passo: 54 }).forEach((e, k) => { if (o.saltata && k === 2) e.st = 'off'; els.push(e); });
        els.push(el.box('cf', 20, 300, 170, 58, 'CF dopo CMP', st.cf == null ? '·' : String(st.cf), o.cmp ? 'att' : '', { cls: 'stretta' }),
          el.box('al', 202, 300, 220, 58, 'p e q', !dentro ? 'q alla fine' : stessa ? 'stesso elemento' : 'elementi diversi', o.alias ? 'att' : '', { cls: 'stretta' }),
          el.box('ea', 434, 300, 136, 58, 'EAX', st.eax == null ? '·' : String(st.eax), o.letta != null ? 'att' : st.eax != null ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['p', HA(AP), 'a'], ['q', HA(AQ)], ['EAX', st.eax == null ? '·' : String(st.eax), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ alias: true }, 0, stessa ? 'Due puntatori allo stesso elemento' : 'Due puntatori', 'L’array occupa sedici byte, da 0x5000 a 0x500F. RDI contiene p = ' + HA(AP) + ', l’indirizzo dell’elemento ' + p.p + '. RSI contiene q = ' + HA(AQ) + (dentro ? ', l’indirizzo dell’elemento ' + p.q + '. ' : ', il primo indirizzo dopo la fine dell’array: il medesimo valore di RDX. ') + (stessa ? 'La scrittura e la lettura riguardano lo stesso elemento.' : dentro ? 'La scrittura e la lettura riguardano due elementi diversi.' : 'Il limite 0x5010 è esterno all’array. Il disegno indica solo l’indirizzo.'),
        { chiedi: { d: 'La prima istruzione è `cmp rsi, rdx`, che confronta q = ' + HA(AQ) + ' con il puntatore di fine, 0x5010. Quanto varrà CF?', o: ['0', '1'], g: dentro ? 1 : 0, no: dentro ? 'q è inferiore al puntatore di fine: la sottrazione richiede un prestito, e CF vale 1.' : 'q è uguale al puntatore di fine: la sottrazione dà zero senza prestito, e CF vale 0.' } });
      st.cf = dentro ? 1 : 0;
      P({ riga: 0, cmp: true }, 1, 'Il confronto con la fine', 'CMP sottrae RDX da RSI e conserva soltanto i flag. ' + (dentro ? 'Il puntatore q, ' + HA(AQ) + ', è inferiore al puntatore di fine, 0x5010: la sottrazione richiede un prestito e CF vale 1. Fra le cinque posizioni ammesse per q, solo le prime quattro precedono 0x5010. La scrittura riguarda quindi un elemento dell’array.' : 'Il puntatore q è uguale al puntatore di fine, 0x5010: la differenza è zero, nessun prestito è richiesto e CF vale 0. Il valore di q coincide con il limite superiore.'), { calc: HA(AQ) + ' − 0x5010 · CF = ' + st.cf });
      P({ riga: 1 }, 1, dentro ? 'Il salto non avviene' : 'Il salto avviene', 'JAE salta quando CF vale 0, cioè quando il primo operando è maggiore o uguale al secondo nel confronto senza segno. ' + (dentro ? 'In questo caso CF vale 1, il salto è escluso e l’esecuzione prosegue con la scrittura.' : 'In questo caso CF vale 0, e il salto conduce a 0x40100B, oltre la scrittura.'),
        dentro ? { chiedi: { d: 'La prossima istruzione scrive 99 attraverso q. Subito dopo, `mov eax, [rdi]` leggerà attraverso p. Quale valore troverà?', o: [String(ARR[p.p]), '99'], g: stessa ? 1 : 0, no: stessa ? 'p e q contengono il medesimo indirizzo. La lettura trova il valore appena scritto.' : 'La scrittura modifica l’elemento ' + p.q + '. p indica l’elemento ' + p.p + ', che resta invariato.' } } : {});
      if (dentro) {
        st.arr[p.q] = 99;
        P({ riga: 2, scritta: p.q }, 2, 'La scrittura attraverso q', 'L’istruzione scrive il numero 99 nei quattro byte che cominciano all’indirizzo contenuto in RSI. L’elemento ' + p.q + ' passa da ' + ARR[p.q] + ' a 99. La parola chiave `dword ptr` è necessaria: né l’immediato né l’indirizzo indicano il numero di byte da scrivere.', { calc: '[' + HA(AQ) + '] = 99' });
      } else {
        P({ riga: 1, saltata: true, fuori: true }, 2, 'La scrittura omessa', 'Il salto porta direttamente alla lettura. La scrittura avrebbe interessato i byte da 0x5010 a 0x5013, tutti esterni all’array. I dati del problema non specificano se questi byte siano scrivibili né che cosa contengano.', { calc: 'nessuna scrittura' });
      }
      st.eax = eax;
      P({ riga: 3, letta: p.p, saltata: !dentro, alias: true }, 3, 'La lettura attraverso p', 'L’istruzione copia in EAX i quattro byte che cominciano all’indirizzo contenuto in RDI, cioè l’elemento ' + p.p + '. ' + (!dentro ? 'Nessuna scrittura è avvenuta, e il valore è quello iniziale: ' + eax + '.' : stessa ? 'La lettura trova 99: la scrittura eseguita attraverso q è visibile attraverso p, perché p e q indicano lo stesso intero.' : 'La lettura trova ' + eax + ', il valore iniziale: la scrittura ha modificato un altro elemento.'), { calc: 'EAX = [' + HA(AP) + '] = ' + eax });
      P({ riga: 4, saltata: !dentro }, 4, 'Il ritorno', 'La funzione restituisce ' + eax + '. ' + (stessa ? 'Una lettura anticipata di `*p` avrebbe dato ' + ARR[p.p] + ', il valore precedente alla scrittura.' : dentro ? 'Il nuovo valore 99 si trova nell’elemento ' + p.q + '. Il risultato proviene dall’elemento ' + p.p + '.' : 'Il salto ha lasciato intatti tutti e quattro gli elementi.'), { calc: 'EAX = ' + eax, esito: ['EAX = ' + eax, 'si'] });
      return { passi, esito: eax };
    }
  },
  bilancio: {
    regola: [
      'Quando p e q indicano lo stesso intero, una scrittura attraverso q modifica anche il valore che si legge attraverso p.',
      'In C il puntatore di fine si può usare come limite del percorso. Una lettura o scrittura attraverso quel puntatore ha comportamento indefinito. Il confronto con il solo limite superiore richiede che il limite inferiore sia già garantito.'
    ],
    errori: [
      ['Ritenere che due puntatori indichino sempre elementi diversi.', 'È determinante l’indirizzo contenuto nel puntatore. Se p e q valgono entrambi 0x5008, entrambi indicano il terzo intero di questo array.'],
      ['Accedere attraverso il puntatore di fine.', 'L’indirizzo 0x5010 è esterno a un array di sedici byte che comincia a 0x5000. È impiegato soltanto come termine di confronto.'],
      ['Attendersi che il processore impedisca una scrittura esterna ai limiti.', 'Una zona di memoria può essere scrivibile anche oltre l’ultimo elemento. Il programma deve controllare i propri limiti prima di accedere ai dati.']
    ],
    saFare: ['Stabilire se due puntatori indicano lo stesso elemento dell’array.', 'Prevedere il valore letto da un puntatore dopo una scrittura eseguita attraverso un altro.', 'Calcolare il puntatore di fine di un array e riconoscere un accesso esterno ai limiti.'],
    esercizi: [
      { d: 'Un array di sei interi da 4 byte comincia all’indirizzo 0x7000. Quanto vale il suo puntatore di fine? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x7008', giuste: ['0x7018', '7018', '7018h'],
        ok: 'Sei elementi da 4 byte occupano 24 byte, che in esadecimale si scrive 18. Il primo indirizzo dopo l’array è 0x7018.',
        diagnosi: [
          { se: ['0x7024', '7024'], msg: 'Lo spostamento 0x24 vale 36 byte. Per 24 byte si ha 24 = 16 + 8, cioè 0x18.' },
          { se: ['0x7014', '7014'], msg: 'All’indirizzo indicato comincia l’ultimo elemento, quello di indice 5. Il puntatore di fine si trova quattro byte più avanti.' },
          { se: ['0x7006', '7006'], msg: 'In tal modo gli elementi sono contati come byte. Ciascuno ne occupa 4.' },
          { se: ['0x7017', '7017'], msg: 'Il valore indicato è l’ultimo byte dell’array. Il puntatore di fine è il primo indirizzo successivo.' }
        ],
        altro: 'Il puntatore di fine si trova un intero oltre l’inizio dell’ultimo elemento. La distanza dalla base è la dimensione dell’intero array.',
        indizi: ['Il puntatore di fine è base + numero di elementi × dimensione.', '6 × 4 = 24 byte.', '24 in esadecimale si scrive 18.'],
        svolgimento: ['Dimensione dell’array: 6 × 4 = 24 byte.', '24 = 16 + 8, cioè 0x18.', 'Puntatore di fine: 0x7000 + 0x18 = 0x7018.'] },
      { d: 'RDI contiene 0x6000. Gli otto byte all’indirizzo 0x6000 contengono il numero 0x6100, e i quattro byte all’indirizzo 0x6100 contengono 7. Quanto vale EAX dopo `mov rax, [rdi]` seguita da `mov eax, [rax]`?', guida: 'Si scelga la risposta.', o: [
        { t: '7', ok: true, fb: 'Il primo accesso carica in RAX il puntatore 0x6100. Il secondo lo impiega come indirizzo e trova 7.' },
        { t: '0x6100', fb: 'Il valore indicato è il contenuto di RAX dopo la prima istruzione. La seconda lo impiega come indirizzo e legge la cella indicata.' },
        { t: '0x6000', fb: 'Il valore indicato è il contenuto di RDI, che resta invariato. Le due istruzioni leggono dalla memoria.' }] }
    ],
    sfida: ['cslez2_3_04_random_assembly_04', 'Scambi e aggiornamenti di elementi']
  }
});
