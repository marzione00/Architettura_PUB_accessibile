'use strict';
SL.registra('2.5.5', {
  titolo: 'Identità dei descrittori e stato aperto condiviso',
  obiettivo: 'Obiettivo: prevedere da quale byte riprende la lettura di un file dopo dup o dopo una seconda apertura.',
  concetti: [['tabella', 'Tre livelli'], ['puntatore', 'La posizione corrente'], ['fork', 'Condivisione o indipendenza']],
  filigrana: ['tabella', 'puntatore', 'file'],
  richiami: {
    carte: [
      { sim: 'file', da: 'Dall’unità 2.5.3', t: 'Descrittore di file', d: 'Un intero non negativo con cui un processo indica, per esempio, un file aperto.' },
      { sim: 'puntatore', da: 'Dall’unità 1.3.4', t: 'Cursore di lettura', d: 'Il cursore indica la posizione del prossimo byte da leggere. Dopo una lettura avanza del numero di byte effettivamente letti.' },
      { sim: 'memory', da: 'Dall’unità 2.3.5', t: 'Aliasing', d: 'Due puntatori con il medesimo indirizzo indicano la medesima cella: ciò che l’uno scrive, l’altro lo legge.' }
    ],
    domanda: { d: 'Prima di proseguire: un file contiene i byte ABCDEF. Un programma ne legge i primi 2, poi altri 2 dal medesimo descrittore. Quali byte ottiene la seconda lettura?', o: [
      { t: 'CD', ok: true, fb: 'La prima lettura ha fatto avanzare il cursore di due posizioni. La seconda riprende da tale punto.' },
      { t: 'AB', fb: 'In tal modo il cursore sarebbe tornato all’inizio. Ogni lettura lo fa avanzare dei byte letti.' },
      { t: 'EF', fb: 'Dopo la prima lettura il cursore si trova sulla posizione 2, che contiene C.' }
    ] }
  },
  idea: {
    titolo: 'Dove risiede la posizione nel file',
    termini: ['descrizione di file aperto', 'posizione corrente', 'dup'],
    testo: [
      'Un programma apre un file ordinario in lettura e ottiene il descrittore 3. Il numero 3 individua una casella nella tabella dei descrittori del processo. Per determinare da dove inizierà la prossima lettura occorre seguire il riferimento contenuto in quella casella.',
      'La casella rimanda a una [[descrizione di file aperto]], che il kernel crea all’apertura. Qui sono registrati il modo di accesso e la [[posizione corrente]], misurata in byte dall’inizio del file. La descrizione rimanda a sua volta al file. Dopo una lettura dei primi tre byte, la posizione vale 3 e il prossimo byte è il quarto.',
      { fig: 'scena', w: 720, h: 110, titolo: 'Dal descrittore ai byte', nota: 'La casella 3 rimanda a una descrizione con posizione 3. Il prossimo byte da leggere è D. La coincidenza dei due numeri è casuale.', els: [
        SL.el.box('a', 0, 20, 190, 60, 'tabella del processo', 'descrittore 3', 'on', { cls: 'stretta' }), SL.el.box('b', 240, 20, 240, 60, 'descrizione di file aperto', 'posizione corrente: 3', 'att', { cls: 'stretta' }), SL.el.box('c', 530, 20, 190, 60, 'file', 'A B C D E F', '', { cls: 'stretta' }),
        SL.el.linea('l1', 190, 50, 240, 50, 'on'), SL.el.linea('l2', 480, 50, 530, 50, 'att')] },
      'Con [[dup]] il kernel assegna il più piccolo descrittore libero e lo fa puntare alla stessa descrizione. Ogni lettura attraverso uno dei due descrittori fa avanzare la posizione comune del numero di byte letti. Alcuni attributi appartengono alla singola casella. Sul nuovo descrittore FD_CLOEXEC è disattivato anche se era attivo sull’originale.',
      'Aprendo di nuovo lo stesso file in lettura si ottiene una seconda descrizione, con posizione iniziale zero. Le letture tramite il primo descrittore lasciano invariata questa seconda posizione.',
      'Il caso di `dup` richiama l’aliasing dell’unità 2.3.5. Due nomi diversi permettono di accedere allo stesso stato. Per stabilire se due descrittori condividono la posizione occorre sapere come sono stati ottenuti.'
    ]
  },
  esperimento: {
    faremo: [
      'Il programma apre in lettura un file di dieci byte, da A a J, e riceve il descrittore 3. Il descrittore 4 può provenire da `dup(3)` o da una seconda apertura.',
      'La prima lettura usa il descrittore 3, la seconda il 4. A parità di lunghezze, cambiando l’origine del secondo descrittore cambia il punto da cui parte la seconda lettura.'
    ],
    vedrai: [
      ['tabella', 'La tabella dei descrittori', 'A sinistra: le caselle da 0 a 4 del processo.'],
      ['puntatore', 'Le descrizioni', 'Al centro: le descrizioni di file aperto, ciascuna con la propria posizione corrente.'],
      ['file', 'Il file', 'In basso: i dieci byte del file, con le linee che indicano la posizione di ogni descrizione.']
    ]
  },
  lab: {
    titolo: 'Due descrittori, una o due posizioni',
    scena: { w: 860, h: 356 },
    atti: ['Tre livelli', 'Il secondo descrittore', 'La prima lettura', 'La seconda lettura', 'La posizione finale'],
    controlli: [
      { id: 'm', tipo: 'scelta', eti: 'Origine del descrittore 4', opzioni: [['dup', 'dup del descrittore 3'], ['open', 'una seconda apertura']], valore: 'dup' },
      { id: 'n', tipo: 'num', eti: 'Byte letti dal descrittore 3', min: 2, max: 4, salti: [1], valore: 3 },
      { id: 'k', tipo: 'num', eti: 'Byte letti dal descrittore 4', min: 2, max: 3, salti: [1], valore: 3 }
    ],
    nota: 'Il file contiene dieci byte: le lettere da A a J, nelle posizioni da 0 a 9.',
    previsione: {
      domanda: (p) => 'Un file contiene le lettere da A a J. Il programma lo ha aperto in lettura e ha ottenuto il descrittore 3. Ha poi ottenuto il 4 ' + (p.m === 'dup' ? 'con dup dal descrittore 3' : 'con una seconda apertura del medesimo file') + '. Il programma legge ' + p.n + ' byte dal descrittore 3 e poi ' + p.k + ' byte dal descrittore 4. Quali byte ottiene la seconda lettura?',
      opzioni: (p) => { const F = 'ABCDEFGHIJ'; return Array.from(new Set([F.slice(p.n, p.n + p.k), F.slice(0, p.k), F.slice(p.k, 2 * p.k), F.slice(p.n + p.k, p.n + 2 * p.k)])).slice(0, 3).sort(); }
    },
    confronto: (pred, esito, p) => 'Previsione «' + pred + '». La seconda lettura copia «' + esito + '» nel buffer perché ' + (p.m === 'dup' ? 'la prima ha portato la posizione condivisa a ' + p.n + '.' : 'la posizione della seconda descrizione era ancora a zero all’inizio della lettura.'),
    costruisci(p) {
      const el = SL.el, passi = [], F = 'ABCDEFGHIJ', DUP = p.m === 'dup', l1 = F.slice(0, p.n), da2 = DUP ? p.n : 0, l2 = F.slice(da2, da2 + p.k);
      const st = { fd4: false, d1: 0, d2: null, r1: null, r2: null };
      const FX = (i) => 300 + i * 54;
      const quadro = (o) => {
        const els = [el.nota('n1', 20, 0, 'TABELLA DEI DESCRITTORI', 'mono'), el.nota('n2', 300, 100, 'DESCRIZIONI DI FILE APERTO', 'mono'), el.nota('n3', 228, 280, 'IL FILE', 'mono')];
        for (let j = 0; j < 5; j++) els.push(el.box('fd' + j, 20, 26 + j * 50, 200, 44, 'descrittore ' + j, j < 3 ? 'terminale' : j === 3 ? 'rinvia a D1' : st.fd4 ? (DUP ? 'rinvia a D1' : 'rinvia a D2') : 'libero', j === o.fd ? 'att' : j < 3 ? '' : j === 4 && !st.fd4 ? '' : 'on', { cls: 'stretta' }));
        els.push(el.box('r1', 300, 26, 250, 56, 'lettura dal descrittore 3', st.r1 || '·', o.fd === 3 && st.r1 ? 'att' : st.r1 ? 'on' : '', { cls: 'stretta' }),
          el.box('r2', 570, 26, 250, 56, 'lettura dal descrittore 4', st.r2 || '·', o.fd === 4 && st.r2 ? 'att' : st.r2 ? 'on' : '', { cls: 'stretta' }),
          el.box('d1', 300, 126, 250, 56, 'D1 · posizione corrente', String(st.d1), o.mossa === 1 ? 'att' : 'on', { cls: 'stretta' }),
          el.linea('a3', 220, 198, 300, 160, o.fd === 3 ? 'att' : 'on'), el.linea('p1', 425, 182, FX(Math.min(st.d1, 9)) + 25, 268, o.mossa === 1 ? 'att' : 'on'));
        if (st.d2 != null) els.push(el.box('d2', 570, 126, 250, 56, 'D2 · posizione corrente', String(st.d2), o.mossa === 2 ? 'att' : 'on', { cls: 'stretta' }), el.linea('p2', 695, 182, FX(st.d2) + 25, 268, o.mossa === 2 ? 'att' : 'on'));
        if (st.fd4) els.push(DUP ? el.linea('a4', 220, 248, 300, 172, o.fd === 4 ? 'att' : 'on') : el.linea('a4', 220, 248, 570, 178, o.fd === 4 ? 'att' : 'on'));
        for (let i = 0; i < 10; i++) els.push(el.cella('f' + i, FX(i), 268, 50, 44, F[i], (o.letti || []).includes(i) ? 'att' : '', { piccola: true, gi: String(i) }));
        if (el.testo) {
          els.forEach(e => { if (e.t === 'nota' || e.t === 'linea') e.desc = false; });
          const prossima = (d, i) => d + ' indica il byte ' + F[i] + ' alla posizione ' + i + '.';
          els.push(el.testo('posizioni', 'File da A a J. ' + prossima('D1', st.d1) + (st.d2 != null ? ' ' + prossima('D2', st.d2) : st.fd4 ? ' I descrittori 3 e 4 condividono la posizione.' : ' Il descrittore 4 è libero.')));
        }
        return els;
      };
      const hud = () => [['Posizione di D1', String(st.d1), 'a'], ['Posizione di D2', st.d2 == null ? (st.fd4 ? 'D2 assente' : '·') : String(st.d2)], ['Seconda lettura', st.r2 || '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const intervallo = (da, quanti) => Array.from({ length: quanti }, (_, i) => da + i);

      P({ fd: 3 }, 0, 'Dal descrittore al file', 'I descrittori 0, 1 e 2 sono collegati al terminale. Aprendo il file il programma ha ottenuto il primo numero libero, 3. La casella 3 rimanda alla descrizione D1, la cui posizione iniziale è 0.',
        { chiedi: { d: 'Il programma ottiene ora il descrittore 4 ' + (DUP ? 'con dup(3).' : 'con una seconda apertura del medesimo file.') + ' Quante descrizioni di questo file avrà il programma?', o: ['Una', 'Due'], g: DUP ? 0 : 1, no: DUP ? 'Il nuovo descrittore ottenuto con dup rinvia alla descrizione già esistente.' : 'Ogni apertura crea una nuova descrizione, anche quando il file è il medesimo.' } });
      st.fd4 = true; if (!DUP) st.d2 = 0;
      P({ fd: 4, mossa: DUP ? 0 : 2 }, 1, DUP ? 'Una posizione condivisa' : 'Una seconda descrizione', DUP ? 'Il primo numero libero è 4. Con dup(3) anche la casella 4 rimanda a D1, quindi entrambe usano la stessa posizione.' : 'La seconda apertura crea una descrizione D2 con posizione iniziale zero. Il descrittore 3 rimanda a D1 e il 4 a D2.', { calc: DUP ? '3 → D1 · 4 → D1' : '3 → D1 · 4 → D2' });
      st.d1 = p.n; st.r1 = l1;
      const o2 = Array.from(new Set([0, p.n])).map(String);
      P({ fd: 3, mossa: 1, letti: intervallo(0, p.n) }, 2, 'La prima lettura', 'Il programma legge ' + p.n + ' byte dal descrittore 3. Il kernel segue il rinvio fino a D1, trova la posizione 0 e consegna i byte ' + l1 + '. Fa poi avanzare la posizione di D1 fino a ' + p.n + '.',
        { calc: 'read(3, …, ' + p.n + ') → ' + p.n + ' · buffer «' + l1 + '»', chiedi: { d: 'Ora il programma leggerà ' + p.k + ' byte dal descrittore 4. Da quale posizione del file partirà la lettura?', o: o2, g: o2.indexOf(String(da2)), no: DUP ? 'Il descrittore 4 rinvia a D1, la cui posizione è ora ' + p.n + '.' : 'Il descrittore 4 rinvia a D2, la cui posizione è rimasta a 0.' } });
      if (DUP) st.d1 += p.k;
      else st.d2 = p.k;
      st.r2 = l2;
      P({ fd: 4, mossa: DUP ? 1 : 2, letti: intervallo(da2, p.k) }, 3, 'La seconda lettura', 'Il descrittore 4 rimanda a ' + (DUP ? 'D1' : 'D2') + '. A partire dalla posizione ' + da2 + ' il kernel copia «' + l2 + '» nel buffer. La posizione passa a ' + (da2 + p.k) + ' e read restituisce ' + p.k + '.', { calc: 'read(4, …, ' + p.k + ') → ' + p.k + ' · buffer «' + l2 + '»' });
      P({ mossa: 0 }, 4, 'La posizione finale', DUP ? 'Le due letture hanno fatto avanzare la stessa posizione. Il prossimo byte sarà ' + F[st.d1] + ' con entrambi i descrittori.' : st.d1 === st.d2 ? 'Le due letture avevano la stessa lunghezza. Il prossimo byte sarà ' + F[st.d1] + ' in entrambi i casi, anche se le posizioni sono indipendenti.' : 'Il prossimo byte sarà ' + F[st.d1] + ' con il descrittore 3 e ' + F[st.d2] + ' con il 4. Ciascuna posizione dipende solo dalla lettura effettuata tramite la propria descrizione.', { calc: DUP ? 'D1 a ' + st.d1 : 'D1 a ' + st.d1 + ' · D2 a ' + st.d2, esito: ['seconda lettura: ' + l2, 'si'] });
      return { passi, esito: l2 };
    }
  },
  bilancio: {
    regola: [
      'Un descrittore rinvia a una descrizione di file aperto, e la descrizione rinvia al file. La posizione corrente appartiene alla descrizione.',
      'Con dup due descrittori condividono una descrizione, e quindi la posizione. Due aperture del medesimo file creano due descrizioni con posizioni indipendenti.'
    ],
    errori: [
      ['Attribuire la posizione al descrittore.', 'Dopo dup i descrittori 3 e 4 sono due numeri diversi, e tuttavia le loro letture proseguono l’una dopo l’altra.'],
      ['Attribuire la posizione al file.', 'Due aperture del medesimo file hanno due posizioni. Una lettura dalla prima lascia invariata la seconda.'],
      ['Considerare dup equivalente a una seconda apertura.', 'In entrambi i casi è creato un nuovo descrittore. Soltanto con la seconda apertura è creata anche una nuova posizione.']
    ],
    saFare: ['Distinguere descrittore, descrizione di file aperto e file.', 'Prevedere il byte da cui parte una lettura dopo dup.', 'Prevedere il byte da cui parte una lettura dopo una seconda apertura.'],
    esercizi: [
      { d: 'Un file contiene i byte ABCDEFGH. Il programma lo apre in lettura e riceve il descrittore 3, poi ottiene il 4 con dup(3). Il programma legge 3 byte dal descrittore 4, poi 2 byte dal descrittore 3. Quali lettere ottiene la seconda lettura?', segnaposto: 'Due lettere', giuste: ['de', 'd e', 'd,e'],
        ok: 'I due descrittori condividono la descrizione. La prima lettura porta la posizione a 3, e la seconda consegna i byte nelle posizioni 3 e 4: D ed E.',
        diagnosi: [
          { se: ['ab'], msg: 'In tal modo i due descrittori avrebbero posizioni indipendenti, come dopo due aperture. Con dup la posizione è una sola.' },
          { se: ['abc', 'def'], msg: 'La seconda lettura richiede 2 byte.' },
          { se: ['cd'], msg: 'La prima lettura ha consegnato 3 byte, A, B e C. La posizione è 3, dove si trova D.' }
        ],
        altro: 'La prima lettura fa avanzare la posizione comune. Le due lettere richieste iniziano da quella posizione.',
        indizi: ['Dopo dup esiste una sola descrizione, con una sola posizione.', 'La prima lettura, di 3 byte, porta la posizione a 3.', 'Le posizioni 3 e 4 contengono D ed E.'],
        svolgimento: ['dup: i descrittori 3 e 4 rinviano alla medesima descrizione.', 'Lettura di 3 byte dal 4: ABC. Posizione: 3.', 'Lettura di 2 byte dal 3: parte dalla posizione 3 e consegna DE.'] },
      { d: 'Un programma apre due volte in lettura lo stesso file ordinario di dieci byte e ottiene i descrittori 3 e 4. Legge 5 byte dal descrittore 3. Da quale posizione partirà la prima lettura dal descrittore 4?', guida: 'Si scelga la risposta.', o: [
        { t: 'Dalla posizione 0', ok: true, fb: 'Le due aperture hanno creato due descrizioni. La lettura dal descrittore 3 ha spostato soltanto la posizione della prima.' },
        { t: 'Dalla posizione 5', fb: 'Ciò avverrebbe dopo dup. Due aperture creano due descrizioni, ciascuna con la propria posizione.' },
        { t: 'Dalla fine del file', fb: 'La posizione di una descrizione appena creata è 0, l’inizio del file.' }] }
    ],
    sfida: ['cslez2_5_05_random_assembly_05', 'Sequenze di letture e scritture']
  }
});
