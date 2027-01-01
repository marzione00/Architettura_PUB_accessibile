'use strict';
SL.registra('2.7.3', {
  titolo: 'Protezioni e loro limiti',
  obiettivo: 'Obiettivo: stabilire che cosa rivela il confronto della sentinella e distinguere il suo compito da quello dei permessi di memoria e dell’ASLR.',
  concetti: [['scudo', 'La sentinella'], ['bilancio', 'Il controllo prima di RET'], ['lente', 'I limiti della difesa']],
  filigrana: ['scudo', 'bilancio', 'lente'],
  richiami: {
    carte: [
      { sim: 'scudo', da: 'Dall’unità 2.7.2', t: 'Traboccamento', d: 'Una copia più lunga del buffer supera i limiti dell’oggetto. Gli effetti sugli altri dati dipendono dalla disposizione in memoria.' },
      { sim: 'pila', da: 'Dall’unità 2.7.1', t: 'Epilogo', d: 'In un ritorno ordinario le ultime istruzioni rilasciano lo spazio locale, ripristinano i registri salvati e restituiscono il controllo al chiamante.' },
      { sim: 'memory', da: 'Dall’unità 2.5.4', t: 'Mappatura', d: 'Un intervallo di indirizzi al quale il kernel ha associato memoria, con i relativi permessi di impiego.' }
    ],
    domanda: { d: 'Prima di proseguire: nello schema dell’unità 2.7.2 quale dei seguenti dati occupa gli indirizzi più alti?', o: [
      { t: 'L’indirizzo di ritorno', ok: true, fb: 'Nel disegno l’indirizzo di ritorno occupa gli ultimi otto byte, dopo la copia salvata di RBP.' },
      { t: 'Il RBP salvato', fb: 'Nel disegno il RBP salvato precede immediatamente l’indirizzo di ritorno.' },
      { t: 'Le altre variabili locali', fb: 'Nel disegno le variabili locali si trovano a indirizzi inferiori a quello del RBP salvato.' }
    ] }
  },
  idea: {
    titolo: 'Un valore di guardia fra i dati e il ritorno',
    termini: ['sentinella', 'memoria non eseguibile', 'aslr'],
    testo: [
      'Una funzione può controllare all’uscita se un particolare valore del frame è cambiato. Quando la protezione è prevista, il compilatore inserisce il codice che salva e verifica quel valore, chiamato [[sentinella]]. La scelta delle funzioni protette dipende dalle opzioni di compilazione e dagli oggetti che rimangono sulla pila.',
      'Il prologo copia nel frame un valore di riferimento, di solito inizializzato con una componente casuale. Prima del ritorno, l’epilogo confronta la copia con il valore atteso. In caso di discordanza la routine di errore termina il programma prima di RET. La figura mostra una delle possibili posizioni della sentinella.',
      { fig: 'scena', w: 720, h: 96, titolo: 'Il frame con la sentinella, per indirizzi crescenti', nota: 'Una copia che parte dal buffer incontra la sentinella prima del RBP salvato e dell’indirizzo di ritorno.', els: [
        ['a', 0, 170, 'buffer', 'on', 0, 7],
        ['b', 178, 180, 'sentinella', 'att', 8, 15],
        ['c', 366, 170, 'RBP salvato', '', 16, 23],
        ['d', 544, 176, 'ritorno', '', 24, 31]
      ].flatMap(([id, x, w, nome, stato, da, a], i) => {
        const misura = (a - da + 1) + ' byte', intervallo = 'da ' + da + ' a ' + a;
        const campo = SL.el.box(id, x, 0, w, 54, nome, misura, stato, { cls: 'stretta' });
        const nota = SL.el.nota('p' + (i + 1), x, 62, intervallo, 'mono minuta');
        if (!SL.el.testo) return [campo, nota];
        campo.desc = nota.desc = false;
        const voce = nome === 'ritorno' ? 'Indirizzo di ritorno' : nome[0].toUpperCase() + nome.slice(1);
        return [campo, nota, SL.el.testo('voce' + id, voce + ', ' + misura + ', posizioni ' + intervallo + (stato === 'att' ? ' (in evidenza).' : '.'))];
      }) },
      'Il confronto riguarda gli otto byte della sentinella al momento della verifica. Una differenza segnala un’alterazione. L’uguaglianza, invece, lascia aperta la possibilità che nel frattempo sia cambiato un altro dato del frame.',
      'Il sistema può togliere il permesso di esecuzione alle pagine della pila. In una pagina di [[memoria non eseguibile]] il processore impedisce il prelievo di istruzioni, anche quando i dati sono leggibili e scrivibili. L’[[aslr|ASLR]] rende meno prevedibile la posizione di alcune aree. Su Linux possono variare, fra l’altro, la base della pila, le librerie e la posizione del codice di un eseguibile predisposto per il caricamento a indirizzi diversi.',
      'Le aree interessate dipendono dal sistema e dal programma. Un indirizzo può anche ripetersi fra due esecuzioni. Per stabilire se una copia è lecita occorre comunque confrontare la lunghezza con lo spazio disponibile prima della scrittura.'
    ]
  },
  esperimento: {
    faremo: [
      'Cinque casi illustrano il confronto fra la sentinella del frame e il valore atteso. Il disegno distingue la posizione dei byte scritti da quella dei byte che alla fine hanno un valore diverso.',
      'Una copia di nove byte e una di otto danno esiti diversi nel modello. Negli altri casi si può confrontare lo stato della sentinella con quello della cella del ritorno.'
    ],
    vedrai: [
      ['memory', 'Il frame, byte per byte', 'Le due file mostrano 32 byte. Le celle esterne al buffer con contenuto diverso da quello iniziale sono segnalate.'],
      ['scudo', 'Le due sentinelle', 'Al centro: il valore atteso e quello trovato nel frame.'],
      ['bilancio', 'L’esito', 'Il confronto indica se il controllo della sentinella interrompe il ritorno.']
    ]
  },
  lab: {
    titolo: 'Cinque scritture e la sentinella',
    scena: { w: 860, h: 372 },
    atti: ['La sentinella nel frame', 'La scrittura', 'Il controllo prima di RET', 'L’esito', 'L’oggetto della verifica'],
    controlli: [
      { id: 's', tipo: 'scelta', eti: 'Caso', opzioni: [['c8', 'copia di 8 byte'], ['c9', 'copia di 9 byte'], ['c28', 'più zone alterate'], ['idx', 'dato di controllo alterato'], ['nota', 'scrittura con valore invariato']], valore: 'c9' }
    ],
    nota: 'I casi descrivono stati di una memoria simulata. Il controllo si limita al confronto fra il riferimento e la copia nel frame.',
    previsione: {
      domanda: (p) => 'Il buffer occupa gli spostamenti da 0 a 7 e la sentinella da 8 a 15. Il primo byte della sentinella vale 00. ' + SL.unita273.DESCR[p.s] + ' Qual è l’esito del controllo prima di RET?',
      opzioni: () => SL.unita273.ESITI.slice()
    },
    confronto: (pred, esito, p) => (pred === esito ? esito + '. ' : 'Previsione «' + pred + '». ' + esito + '. ') + SL.unita273.conto(p.s).perche,
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita273, c = U.conto(p.s), passi = [];
      const HV = (b) => '0x' + b.slice().reverse().map(X.esa2).join('').replace(/^0+(?=.)/, '');
      const quadro = (o) => {
        const M = o.dopo ? c.dopo : U.ORIG, els = [el.nota('z1', 20, 0, 'BUFFER', 'mono'), el.nota('z2', 428, 0, 'SENTINELLA', 'mono', o.fase >= 2 ? 'att' : 'on'), el.nota('z3', 20, 108, 'RBP SALVATO', 'mono'), el.nota('z4', 428, 108, 'INDIRIZZO DI RITORNO', 'mono')];
        for (let b = 0; b < 32; b++) {
          const cambiato = o.dopo && c.scritti.includes(b), diverso = cambiato && M[b] !== U.ORIG[b];
          els.push(el.cella('y' + b, 20 + (b % 16) * 51, b < 16 ? 46 : 154, 47, 40, M[b] == null ? '·' : X.esa2(M[b]), M[b] == null ? 'off' : diverso && b >= 8 ? 'err' : cambiato ? (b < 8 ? 'on' : 'att') : b >= 8 && b < 16 && o.fase >= 2 ? 'att' : '', { piccola: true, cls: 'minuta', so: String(b) }));
        }
        const trov = M.slice(8, 16);
        els.push(el.box('b1', 20, 216, 400, 60, 'valore di riferimento', HV(U.ORIG.slice(8, 16)), o.fase >= 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 440, 216, 400, 60, 'sentinella trovata nel frame', HV(trov), o.fase >= 2 ? (c.rilevata ? 'err' : 'att') : '', { cls: 'stretta' }),
          el.box('b3', 20, 290, 250, 66, 'confronto', o.fase >= 2 ? (c.rilevata ? 'diverse' : 'uguali') : '·', o.fase === 2 ? 'att' : o.fase > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('b4', 280, 290, 560, 66, 'esito del controllo', o.fase >= 3 ? (c.rilevata ? 'arresto prima di RET' : c.ritAlterato ? 'nessun allarme, ritorno alterato' : 'nessun allarme') : '·', o.fase >= 3 ? (c.rilevata ? 'att' : c.ritAlterato ? 'err' : 'on') : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (o) => [['Sentinella', o.fase >= 2 ? (c.rilevata ? 'alterata' : 'intatta') : '·', 'a'], ['Ritorno', o.dopo ? (c.ritAlterato ? 'alterato' : 'intatto') : 'intatto'], ['Esito', o.fase >= 3 ? (c.rilevata ? 'arresto' : 'nessun allarme') : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o), els: quadro(o) }, extra));

      P({ fase: 0 }, 0, 'La sentinella nel frame', 'Per rendere confrontabili i cinque casi il modello usa sempre lo stesso riferimento, 0x5A3C91E7D204A600. La copia nel frame occupa gli otto byte successivi al buffer. In ordine little-endian il primo byte vale 00.',
        { chiedi: { d: 'Quale valore deve rileggere l’epilogo per il confronto?', o: ['Il RBP salvato', 'La sentinella del frame', 'La lunghezza del buffer'], g: 1, no: 'Il controllo confronta la sentinella nel frame con il valore di riferimento.' } });
      P({ fase: 1, dopo: true }, 1, c.titolo, c.racconto, { calc: c.calc });
      P({ fase: 2, dopo: true }, 2, 'Il confronto', 'L’epilogo rilegge gli otto byte della sentinella e li confronta con il valore atteso. ' + c.perche,
        { calc: HV(c.dopo.slice(8, 16)) + (c.rilevata ? ' ≠ ' : ' = ') + HV(U.ORIG.slice(8, 16)), chiedi: { d: 'Il confronto dà due valori ' + (c.rilevata ? 'diversi' : 'uguali') + '. Il controllo interrompe il ritorno?', o: ['Sì', 'No'], g: c.rilevata ? 0 : 1, no: c.rilevata ? 'La differenza fa intervenire la routine di errore prima di RET.' : 'Con due valori uguali questo controllo non segnala errori.' } });
      P({ fase: 3, dopo: true }, 3, c.rilevata ? 'Arresto prima di RET' : 'Il confronto è superato',
        c.rilevata ? 'La funzione passa alla routine di errore. ' + (c.ritAlterato ? 'Anche la cella del ritorno risulta alterata.' : 'La cella del ritorno è intatta. È bastato un cambiamento nella sentinella per far fallire la verifica.') :
          c.ritAlterato ? 'Lo stato del frame mostra un indirizzo di ritorno alterato. La verifica della sentinella da sola non certifica l’integrità di quella cella.' :
            'La copia nel frame coincide con il riferimento e l’indirizzo di ritorno è ancora quello salvato da CALL.', { calc: c.esito });
      P({ fase: 4, dopo: true }, 4, 'Che cosa si può concludere', c.morale + ' Il controllo della capacità va eseguito prima della scrittura, quando è ancora possibile rifiutare la richiesta.',
        { calc: c.calc, esito: [c.esito, c.rilevata || p.s === 'c8' ? 'si' : 'no'] });
      return { passi, esito: c.esito };
    }
  },
  bilancio: {
    regola: [
      'Nelle funzioni protette il prologo salva una sentinella nel frame. Se all’uscita il valore differisce dal riferimento, la funzione segnala l’errore prima di RET.',
      'I permessi di esecuzione riguardano le pagine di memoria. L’ASLR riduce la prevedibilità degli indirizzi. La validità degli indici e delle lunghezze va verificata nel programma.'
    ],
    errori: [
      ['Ritenere che la sentinella protegga l’intero frame.', 'Il confronto riguarda solo il valore di guardia. Un’altra variabile può aver subito modifiche.'],
      ['Dedurre da una sentinella invariata la correttezza del ritorno.', 'Per valutare il ritorno serve una verifica dell’indirizzo salvato. Il confronto della sentinella non lo include.'],
      ['Considerare le difese un sostituto della correzione.', 'Le difese riducono le conseguenze di un errore. Il programma resta scorretto finché scrive oltre i limiti.']
    ],
    saFare: ['Descrivere la posizione della sentinella e il momento del controllo.', 'Stabilire se una scrittura è rilevata dal controllo.', 'Citare un caso in cui la sentinella resta invariata e il frame è comunque alterato.'],
    esercizi: [
      { d: 'Nel frame di questa unità il buffer occupa gli spostamenti da 0 a 7 e la sentinella quelli da 8 a 15. Quanti byte al massimo può scrivere una copia, partendo dallo spostamento 0, restando interamente nel buffer?', segnaposto: 'Un numero', giuste: ['8', 'otto'],
        ok: 'Con 8 byte la copia scrive gli spostamenti da 0 a 7 e riempie il buffer. Il nono byte cadrebbe sullo spostamento 8, il primo della sentinella.',
        diagnosi: [
          { se: ['7'], msg: 'Con 7 byte resta ancora libero l’ultimo byte del buffer, allo spostamento 7. La copia può scriverne uno in più.' },
          { se: ['9'], msg: 'Il nono byte cade sullo spostamento 8, che appartiene alla sentinella.' },
          { se: ['15', '16'], msg: 'Gli spostamenti da 8 a 15 appartengono alla sentinella. La copia deve arrestarsi prima.' }
        ],
        altro: 'Il primo indice è 0 e l’ultimo è 7. Entrambi appartengono al buffer.',
        indizi: ['Il buffer occupa gli spostamenti da 0 a 7.', 'Da 0 a 7 si contano 8 spostamenti.', 'Una copia di 8 byte raggiunge lo spostamento 7.'],
        svolgimento: ['Buffer: spostamenti da 0 a 7, cioè 8 byte.', 'Una copia di 8 byte scrive esattamente quelli.', 'Il nono byte sarebbe già esterno al buffer.'] },
      { d: 'Nel modello la sentinella segue subito il buffer. Una copia supera il limite di un byte e il primo byte della sentinella resta diverso dal riferimento. Che cosa accade nell’epilogo?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il controllo prima di RET rileva la differenza e arresta il programma', ok: true, fb: 'Il byte in eccesso cade sul primo byte della sentinella. Al controllo i due valori differiscono, e il programma è arrestato.' },
        { t: 'Nulla, perché un byte è insufficiente per raggiungere l’indirizzo di ritorno', fb: 'L’indirizzo di ritorno è invariato, e tuttavia la sentinella è cambiata. Il controllo la confronta per intero, ed è sufficiente un byte diverso.' },
        { t: 'La scrittura è bloccata nel momento in cui avviene', fb: 'Nel modello il confronto avviene nell’epilogo, dopo la scrittura.' }] }
    ]
  }
});
/* Le cinque scritture dell'esperimento. Il frame: buffer 0–7, sentinella 8–15, RBP salvato 16–23, ritorno 24–31. */
SL.unita273 = (() => {
  const ORIG = [null, null, null, null, null, null, null, null, 0x00, 0xA6, 0x04, 0xD2, 0xE7, 0x91, 0x3C, 0x5A, 0x20, 0x90, 0, 0, 0, 0, 0, 0, 0x34, 0x12, 0x40, 0, 0, 0, 0, 0];
  const ESITI = ['Il controllo arresta il programma', 'Il controllo non segnala differenze'];
  const DESCR = {
    c8: 'La copia riempie esattamente il buffer di otto byte.',
    c9: 'Nello schema una copia di nove byte di valore 41 esadecimale inizia dallo spostamento 0.',
    c28: 'Nel frame risultano diversi dal previsto sia la sentinella sia i dati del ritorno.',
    idx: 'Il solo dato che differisce da quello iniziale è l’indirizzo di ritorno.',
    nota: 'Una scrittura fuori limite interessa un byte della sentinella, ma il valore letto alla fine coincide con quello iniziale.'
  };
  const conto = (s) => {
    const dopo = ORIG.slice(), scritti = [];
    // I casi di errore descrivono differenze fra due fotografie del frame.
    if (s === 'idx') { dopo[24] = 0x88; scritti.push(24); }
    else {
      const n = { c8: 8, c9: 9, c28: 28, nota: 9 }[s];
      for (let b = 0; b < n; b++) {
        scritti.push(b);
        if (s !== 'nota' || b < 8) dopo[b] = 0x41;
      }
    }
    const rilevata = ORIG.slice(8, 16).some((v, k) => dopo[8 + k] !== v);
    const ritAlterato = ORIG.slice(24, 32).some((v, k) => dopo[24 + k] !== v);
    const T = {
      c8: ['Il buffer pieno', 'I dati occupano le otto celle disponibili. Il primo byte della sentinella appartiene già alla zona successiva.', '8 byte nel buffer', 'Nessun byte della sentinella è stato scritto.', 'La lunghezza della copia coincide con la capacità.'],
      c9: ['Un byte in eccesso', 'Il nono byte occupa nel disegno la prima posizione della sentinella. Il valore esadecimale passa da 00 a 41.', '1 byte oltre il limite', 'Il primo byte della sentinella è diverso.', 'Un solo byte diverso basta a far fallire il confronto.'],
      c28: ['Più zone alterate', 'Il disegno mostra differenze nella sentinella, nella copia di RBP e nella cella del ritorno.', 'tre zone alterate oltre il buffer', 'Gli otto byte della sentinella sono diversi da quelli attesi.', 'Il confronto rileva una differenza senza indicare quali altri dati abbiano subito modifiche.'],
      idx: ['Un dato di controllo alterato', 'Nella cella del ritorno compare un valore inatteso. La copia di RBP e la sentinella coincidono con i valori iniziali.', 'un dato di controllo alterato', 'La sentinella è rimasta intatta.', 'Il confronto non include la cella del ritorno.'],
      nota: ['Una scrittura con valore invariato', 'Il disegno evidenzia un byte scritto fuori dal buffer. Il suo valore finale è uguale a quello di partenza.', '1 byte esterno, valore invariato', 'I valori confrontati coincidono.', 'La verifica confronta valori e non registra gli accessi. Anche scrivere lo stesso valore fuori dal buffer è un errore.']
    }[s];
    return { dopo, scritti, rilevata, ritAlterato, titolo: T[0], racconto: T[1], calc: T[2], perche: T[3], morale: T[4], esito: ESITI[rilevata ? 0 : 1] };
  };
  return { ORIG, DESCR, ESITI, conto };
})();
