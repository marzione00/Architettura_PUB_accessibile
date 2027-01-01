'use strict';
SL.unita425 = (() => {
  const RWX = (c) => (c & 4 ? 'r' : '-') + (c & 2 ? 'w' : '-') + (c & 1 ? 'x' : '-');
  const cifre = (perm) => [Number(perm[0]), Number(perm[1]), Number(perm[2])];
  const classe = (chi) => ({ owner: 0, group: 1, other: 2 })[chi];
  const ammesso = (p) => (cifre(p.perm)[classe(p.chi)] & 4) !== 0;
  const NOMI = ['proprietario', 'gruppo', 'altri'];
  const CHI = ['Il proprietario', 'Un membro del gruppo del file diverso dal proprietario', 'Un utente che non è il proprietario e non appartiene al gruppo del file'];
  // fase: 0 la richiesta · 1 il meccanismo · 2 i permessi · 3 la classe · 4 il bit di lettura · 5 l'esito
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = cifre(p.perm), k = classe(p.chi), ok = ammesso(p), els = [], x2 = o.x + o.w1 + o.gap, x3 = x2 + o.w2 + o.gap, py = o.h + 14, wc = (o.w2 - 16) / 3;
    els.push(el.box(pre + 'r', o.x, o.y, o.w1, o.h, 'richiesta', 'open, sola lettura', f === 0 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'm', o.x, o.y + py, o.w1, o.h, 'meccanismo', f >= 1 ? 'SYSCALL · RAX = 2' : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'i', o.x, o.y + 2 * py, o.w1, o.h, 'richiedente', NOMI[k], f === 3 ? 'att' : 'on', { cls: 'stretta' }));
    c.forEach((v, j) => els.push(el.cella(pre + 'c' + j, x2 + j * (wc + 8), o.y + 18, wc, o.h - 18, f >= 2 ? v + ' · ' + RWX(v) : '·', f >= 3 && j === k ? (f === 3 || f === 4 ? 'att' : 'on') : f >= 2 ? (f === 2 ? 'on' : 'zero') : 'off', { piccola: true, cls: 'minuta', so: NOMI[j] })));
    els.push(el.box(pre + 'f', x2, o.y + py, o.w2, o.h, 'permessi del file', '0' + p.perm, f === 2 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', x2, o.y + 2 * py, o.w2, o.h, 'lettura · ' + NOMI[k], f >= 4 ? (ok ? 'presente' : 'assente') : '·', f === 4 ? (ok ? 'att' : 'err') : f > 4 ? (ok ? 'on' : 'err') : '', { cls: 'stretta' }));
    els.push(el.box(pre + 'p', x3, o.y, o.w1, o.h, 'politica', f >= 4 ? (ok ? 'accesso concesso' : 'accesso negato') : '·', f === 4 ? (ok ? 'att' : 'err') : f > 4 ? (ok ? 'on' : 'err') : '', { cls: 'stretta' }),
      el.box(pre + 'e', x3, o.y + py, o.w1, o.h, 'valore restituito', f >= 5 ? 'RAX = ' + (ok ? 3 : '−13') : 'RAX = ·', f >= 5 ? (ok ? 'att' : 'err') : '', { cls: 'stretta' }),
      el.box(pre + 't', x3, o.y + 2 * py, o.w1, o.h, 'descrittori', f >= 5 ? (ok ? 'nuova voce 3' : 'invariati') : '·', f >= 5 ? 'on' : '', { cls: 'stretta' }));
    return els;
  };
  return { RWX, cifre, classe, ammesso, NOMI, CHI, quadro };
})();
SL.registra('4.2.5', {
  titolo: 'Meccanismo, politica e struttura del sistema operativo',
  obiettivo: 'Obiettivo: distinguere il meccanismo di ingresso dalla politica di accesso e stabilire quale terna di permessi decide l’apertura di un file in lettura.',
  concetti: [['gate', 'Un medesimo ingresso per ogni programma'], ['privilegi', 'La regola che stabilisce l’esito'], ['scudo', 'Accesso concesso oppure negato']],
  filigrana: ['privilegi', 'gate', 'scudo'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 4.2.1', t: 'Lo smistamento', d: 'Nell’interfaccia Linux x86-64 nativa, SYSCALL raggiunge un punto comune. Il kernel riconosce il servizio dal numero ricevuto in RAX.' },
      { sim: 'privilegi', da: 'Dall’unità 1.7.4', t: 'La politica di accesso', d: 'La regola che stabilisce chi può compiere un’operazione.' },
      { sim: 'bit', da: 'Dall’unità 1.2.2', t: 'Tre bit', d: 'Tre bit hanno i pesi 4, 2 e 1, e rappresentano i numeri da 0 a 7.' }
    ],
    domanda: { d: 'Prima di proseguire: tre bit con i pesi 4, 2 e 1 valgono, nell’ordine, 1, 1 e 0. Quale numero rappresentano?', o: [
      { t: '6', ok: true, fb: 'Sono attivi i pesi 4 e 2: 4 + 2 = 6.' },
      { t: '3', fb: 'Il tre corrisponde a 2 + 1, cioè ai bit 0, 1 e 1.' },
      { t: '110', fb: 'Questa è la scrittura dei tre bit. Il loro valore è 4 + 2 = 6.' }
    ] }
  },
  idea: {
    titolo: 'L’ingresso e la decisione',
    termini: ['meccanismo e politica', 'bit di permesso', 'eacces'],
    testo: [
      'Un file di appunti ha permessi 0640. Il proprietario può leggerlo, così come una collega che appartiene al gruppo del file. Un terzo utente, esterno al gruppo e diverso dal proprietario, riceve un errore. I tre programmi hanno chiesto di aprire lo stesso file in lettura.',
      'La distinzione tra [[meccanismo e politica]] spiega questa differenza. L’ingresso nel kernel, lo smistamento e la ricerca del file fanno parte del meccanismo di apertura. La politica stabilisce a chi è consentito l’accesso. Modificando i permessi del file si può cambiare la decisione senza cambiare il codice di ingresso.',
      'Nel modello si considerano i nove [[bit di permesso]] di un file ordinario, senza privilegi speciali né regole aggiuntive. Il kernel sceglie una sola terna. Al proprietario si applica la prima. Se il richiedente è un’altra persona e appartiene al gruppo del file, applica la seconda. In tutti gli altri casi usa la terza. Se manca un permesso nella terna scelta, la ricerca si ferma.',
      { fig: 'scena', w: 720, h: 222, titolo: 'Lettura di un file con permessi 0600 da parte di un utente esterno al gruppo', nota: 'Il richiedente non è il proprietario. La terza cifra vale 0 e l’apertura in lettura fallisce.', els: SL.unita425.quadro('g', { chi: 'other', perm: '600' }, 5, { x: 10, y: 8, w1: 176, w2: 308, gap: 20, h: 58 }) },
      'Lo zero iniziale di 0640 indica la base otto. Ogni cifra successiva combina tre pesi, 4 per la lettura, 2 per la scrittura e 1 per l’esecuzione. Il 6 del proprietario equivale a 4 + 2. Il 4 del gruppo concede la sola lettura. Con 0644 la lettura è consentita anche agli altri. Con 0600 solo il proprietario può leggere e scrivere.',
      'Il laboratorio usa il servizio diretto `open`, numero 2 su Linux x86-64. In caso di successo il kernel restituisce il più basso descrittore libero. Qui è 3 perché 0, 1 e 2 sono occupati e 3 è libero. Se i permessi impediscono l’apertura, il programma trova −13 in RAX, cioè [[eacces|EACCES]], e non ottiene alcun descrittore.',
      'Il nome della funzione C non identifica necessariamente il servizio invocato. Per esempio, da glibc 2.26 la funzione `open` usa normalmente `openat`. In caso di accesso negato restituisce −1 e registra 13 in `errno`.'
    ]
  },
  esperimento: {
    faremo: [
      'Il programma chiede di aprire in sola lettura un file esistente e raggiungibile. Si possono variare i permessi e la relazione fra il richiedente e il file.',
      'Con 0640 il confronto fra gruppo e altri mette in evidenza la seconda cifra. Con 0004 solo la terza terna concede la lettura. Quest’ultimo caso permette di controllare se il proprietario possa usare i permessi degli altri.'
    ],
    vedrai: [
      ['gate', 'La richiesta', 'A sinistra compaiono il servizio richiesto e la classe del richiedente.'],
      ['privilegi', 'I permessi', 'Al centro ogni cifra è affiancata dai simboli r, w e x dei permessi presenti.'],
      ['scudo', 'La decisione', 'A destra si leggono l’esito del controllo e gli effetti sulla tabella dei descrittori.']
    ]
  },
  lab: {
    titolo: 'Chi può aprire il file in lettura',
    scena: { w: 860, h: 250 },
    atti: ['La richiesta', 'Il meccanismo', 'La politica', 'L’esito'],
    controlli: [
      { id: 'chi', tipo: 'scelta', eti: 'Richiedente', opzioni: [['other', 'esterno al gruppo e non proprietario'], ['group', 'nel gruppo e non proprietario'], ['owner', 'proprietario']], valore: 'other' },
      { id: 'perm', tipo: 'scelta', eti: 'Permessi del file', opzioni: [['600', '0600'], ['640', '0640'], ['644', '0644'], ['004', '0004']], valore: '600' }
    ],
    nota: 'Contano solo i nove bit del file. Il primo descrittore libero è 3 e si osserva il risultato diretto del kernel.',
    previsione: {
      domanda: (p) => SL.unita425.CHI[SL.unita425.classe(p.chi)] + ' chiede di aprire in sola lettura un file con permessi 0' + p.perm + '. Il primo descrittore libero è 3. Quale valore restituisce il kernel in RAX?',
      opzioni: () => [[3, '3, un nuovo descrittore'], [-13, '−13, accesso negato'], [0, '0']]
    },
    confronto: (pred, esito, p) => { const U = SL.unita425, k = U.classe(p.chi); return (pred === esito ? 'Previsione corretta. ' : 'La previsione indicava ' + (pred < 0 ? '−13' : pred) + '. ') + 'La cifra della classe «' + U.NOMI[k] + '» è ' + U.cifre(p.perm)[k] + (esito < 0 ? '. Manca il permesso di lettura e RAX vale −13.' : '. La lettura è consentita e il nuovo descrittore è 3.'); },
    costruisci(p) {
      const U = SL.unita425, passi = [], c = U.cifre(p.perm), k = U.classe(p.chi), ok = U.ammesso(p), v = ok ? 3 : -13, R = ok ? '3' : '−13';
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 8, w1: 240, w2: 300, gap: 20, h: 62 });
      const hud = (f) => [['Richiedente', U.NOMI[k], 'a'], ['Cifra applicata', f >= 3 ? String(c[k]) : '·'], ['RAX', f >= 5 ? R : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));
      const descr = (v2) => (v2 === 0 ? 'nessun permesso' : [v2 & 4 ? 'lettura' : null, v2 & 2 ? 'scrittura' : null, v2 & 1 ? 'esecuzione' : null].filter(Boolean).join(' e '));

      P(0, 0, 'La richiesta', U.CHI[k] + ' chiede di aprire il file in sola lettura. Il percorso è valido e il primo descrittore libero è 3.', {});
      P(1, 1, 'Il meccanismo', 'Il programma prepara RAX = 2 per open. RDI punta al nome del file e RSI specifica l’apertura in sola lettura. Con SYSCALL il processore passa al livello 0. Il kernel seleziona il servizio richiesto.', { calc: 'RAX = 2 → open',
        chiedi: { d: 'Nei tre casi cambia il punto di ingresso di SYSCALL?', o: ['Sì', 'No'], g: 1, no: 'Il processore usa lo stesso ingresso. Il kernel controlla i permessi durante l’apertura.' } });
      P(2, 2, 'I permessi del file', 'Nei permessi 0' + p.perm + ' le tre cifre indicano, nell’ordine, ' + descr(c[0]) + ' per il proprietario, ' + descr(c[1]) + ' per il gruppo e ' + descr(c[2]) + ' per gli altri.', { calc: c.map((x, j) => U.NOMI[j] + ' ' + U.RWX(x)).join(' · ') });
      P(3, 2, 'La classe del richiedente', ['Il richiedente è il proprietario. Vale la prima cifra anche se le altre concedono più permessi.', 'Il richiedente appartiene al gruppo del file e il proprietario è un’altra persona. Vale la seconda cifra.', 'Il richiedente è esterno al gruppo del file e il proprietario è un’altra persona. Vale la terza cifra.'][k], { calc: U.NOMI[k] + ' · ' + c[k] + ' = ' + U.RWX(c[k]) });
      P(4, 2, 'Il permesso di lettura', 'La lettura corrisponde al bit di peso 4. Nella cifra ' + c[k] + (ok ? ' il bit è presente e il kernel può aprire il file.' : ' il bit è assente. Il kernel nega l’apertura senza provare un’altra classe.'), { calc: 'peso 4 in ' + c[k] + ': ' + (ok ? 'presente' : 'assente') });
      P(5, 3, ok ? 'Il descrittore' : 'L’errore', ok ? 'Il kernel associa la voce libera 3 al file aperto e restituisce 3 in RAX. Il programma potrà usare questo numero per leggere.' : 'Il kernel restituisce −13 in RAX per EACCES. La voce 3 rimane libera. Se il programma avesse usato la funzione C open, avrebbe ricevuto −1 con errno pari a 13.', { calc: 'RAX = ' + R, esito: ['RAX = ' + R, ok ? 'si' : 'no'] });
      return { passi, esito: v };
    }
  },
  bilancio: {
    regola: [
      'Per questa richiesta il meccanismo comprende l’ingresso e lo smistamento verso open. La politica di accesso associa i permessi del file alla classe del richiedente.',
      'Con i soli nove bit di permesso vale una terna alla volta. I pesi 4, 2 e 1 indicano lettura, scrittura ed esecuzione. Se manca il bit richiesto, il servizio restituisce −13.'
    ],
    errori: [
      ['Attribuire a ogni utente un ingresso distinto.', 'Le richieste seguono lo stesso ingresso. Il controllo dei permessi può avere esiti diversi.'],
      ['Leggere 0644 come un numero in base dieci.', 'Ogni cifra va letta separatamente, come somma dei pesi 4, 2 e 1.'],
      ['Applicare al proprietario la cifra degli altri.', 'Il kernel seleziona una sola cifra: la prima per il proprietario, la seconda per il gruppo, la terza per tutti gli altri.']
    ],
    saFare: ['Distinguere il meccanismo dalla politica.', 'Leggere le tre cifre dei permessi di un file.', 'Indicare se un’apertura in lettura è concessa.'],
    esercizi: [
      { d: 'Nel modello dei nove bit un file ha permessi 0640. Un utente diverso dal proprietario ed estraneo al gruppo ne richiede l’apertura in lettura. Quale risultato diretto di open compare in RAX?', guida: 'Si scelga la risposta.', o: [
        { t: '−13', ok: true, fb: 'Agli altri si applica la terza cifra, 0, priva di qualsiasi permesso.' },
        { t: '3', fb: 'La lettura è concessa al proprietario e al gruppo. Il richiedente rientra nella terza classe.' },
        { t: '−9', fb: 'Il valore −9 è EBADF, l’errore di un descrittore non valido. Un accesso negato è EACCES, −13.' }] },
      { d: 'Quale cifra descrive i permessi di lettura e di esecuzione, senza la scrittura?', segnaposto: 'Una cifra', giuste: ['5', 'cinque'],
        ok: 'Lettura 4 più esecuzione 1: 5.',
        diagnosi: [
          { se: ['6', 'sei'], msg: 'Il sei è 4 + 2, lettura e scrittura.' },
          { se: ['3', 'tre'], msg: 'Il tre è 2 + 1, scrittura ed esecuzione.' },
          { se: ['7', 'sette'], msg: 'Il sette comprende anche la scrittura.' }
        ],
        altro: 'La cifra combina i pesi di lettura ed esecuzione.',
        indizi: ['La lettura vale 4.', 'L’esecuzione vale 1.', '4 + 1.'],
        svolgimento: ['Lettura: 4.', 'Esecuzione: 1.', 'Cifra: 5.'] },
      { d: 'Un amministratore modifica i permessi di un file da 0600 a 0644. Che cosa è cambiato nel sistema?', guida: 'Si scelga la risposta.', o: [
        { t: 'La politica, poiché ora anche gli altri utenti possono leggere', ok: true, fb: 'Il meccanismo, cioè SYSCALL, lo smistamento e la routine di open, è rimasto identico.' },
        { t: 'Il meccanismo, poiché ora open entra nel kernel in un altro modo', fb: 'L’ingresso nel kernel è invariato. È cambiata la regola che il kernel applica.' },
        { t: 'Nulla, fino alla riapertura del file da parte del proprietario', fb: 'Il kernel usa i nuovi permessi per le successive richieste di apertura.' }] }
    ],
    sfida: ['cslez4_2_05_syscalls_05', 'Selezione del servizio e funzione di libreria']
  }
});
