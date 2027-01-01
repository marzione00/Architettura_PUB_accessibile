'use strict';
SL.unita413 = (() => {
  const H = SL.kern.H, BASE = 0x4000;
  const voce = (v) => BASE + 16 * v, gestore = (v) => 0x8000 + 32 * v;
  const ammesso = (p) => p.via === 'hw' || 3 <= p.dpl;
  // fase: 0 la richiesta · 1 l'indice · 2 la voce · 3 il controllo · 4 l'esito
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], ok = ammesso(p), sw = p.via === 'int', x2 = o.x + o.w1 + o.gap, x3 = x2 + o.w2 + o.gap, py = o.h + 16;
    els.push(el.box(pre + 'r', o.x, o.y, o.w1, o.h, 'richiesta', sw ? 'int ' + p.v : 'una periferica', f === 0 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x, o.y + py, o.w1, o.h, 'livello corrente', 'CPL = 3', f === 3 && sw ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'v', o.x, o.y + 2 * py, o.w1, o.h, 'vettore', String(p.v), f === 1 ? 'att' : 'on', { cls: 'stretta' }));
    [-1, 0, 1].forEach((d, k) => els.push(el.cella(pre + 't' + k, x2, o.y + k * (o.hc + 8), o.w2, o.hc, 'voce ' + (p.v + d) + ' · ' + H(voce(p.v + d)), d === 0 && f >= 1 ? (f <= 2 ? 'att' : 'on') : d === 0 ? '' : 'off', { piccola: true, cls: 'minuta' })));
    els.push(el.box(pre + 'd', x2, o.y + 2 * py, o.w2, o.h, 'contenuto della voce ' + p.v, f >= 2 ? 'gestore ' + H(gestore(p.v)) + ' · DPL ' + p.dpl : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }));
    els.push(el.box(pre + 'k', x3, o.y, o.w1, o.h, 'DPL della voce', f >= 3 ? (sw ? 'CPL ≤ DPL: ' + (ok ? 'vero' : 'falso') : 'non confrontato') : '·', f === 3 ? (ok ? 'att' : 'err') : f > 3 ? (ok ? 'on' : 'err') : '', { cls: 'stretta' }),
      el.box(pre + 'e', x3, o.y + py, o.w1, o.h, 'esito', f >= 4 ? (ok ? 'ingresso al gestore' : 'eccezione #GP') : '·', f >= 4 ? (ok ? 'att' : 'err') : '', { cls: 'stretta' }),
      el.box(pre + 'p', x3, o.y + 2 * py, o.w1, o.h, 'ingresso nel kernel', f >= 4 ? (ok ? 'RIP = ' + H(gestore(p.v)) : '#GP · ' + H(gestore(13))) : '·', f >= 4 ? (ok ? 'on' : 'err') : '', { cls: 'stretta' }));
    els.push(el.linea(pre + 'l1', o.x + o.w1, o.y + 2 * py + o.h / 2, x2, o.y + o.hc + 8 + o.hc / 2, f === 1 ? 'att' : ''), el.linea(pre + 'l2', x2 + o.w2, o.y + 2 * py + o.h / 2, x3, o.y + o.h / 2, f === 3 ? 'att' : ''));
    return els;
  };
  return { H, BASE, voce, gestore, ammesso, quadro };
})();
SL.registra('4.1.3', {
  titolo: 'Vettori, privilegi e ingresso protetto',
  obiettivo: 'Obiettivo: calcolare l’indirizzo di una voce della IDT e distinguere il controllo applicato a `int n` da quello previsto per un interrupt di periferica.',
  concetti: [['tabella', 'Un numero individua il gestore'], ['privilegi', 'Le richieste ammesse per ciascun livello'], ['scudo', 'Il rifiuto del processore']],
  filigrana: ['tabella', 'privilegi', 'scudo'],
  richiami: {
    carte: [
      { sim: 'gate', da: 'Dall’unità 4.1.1', t: 'Il gestore', d: 'Routine del kernel che serve un evento.' },
      { sim: 'privilegi', da: 'Dall’unità 2.5.1', t: 'Due modi di funzionamento', d: 'In Linux su x86-64 i programmi utente operano con permessi limitati. Il kernel configura l’accesso alle risorse del sistema.' },
      { sim: 'hex', da: 'Dall’unità 1.2.4', t: 'L’esadecimale', d: 'Sedici si scrive 0x10. La moltiplicazione per sedici aggiunge uno zero in coda.' }
    ],
    domanda: { d: 'Quanto vale 16 × 3, scritto in esadecimale?', o: [
      { t: '0x30', ok: true, fb: 'La moltiplicazione per sedici sposta le cifre esadecimali di una posizione: 3 diviene 0x30, cioè 48.' },
      { t: '0x48', fb: 'Quarantotto è il valore in base dieci. In base sedici si scrive 0x30.' },
      { t: '0x13', fb: '0x13 vale 16 + 3 = 19. Il prodotto è 48, cioè 0x30.' }
    ] }
  },
  idea: {
    titolo: 'Una tabella di ingressi controllati',
    termini: ['vettore di interruzione', 'idt', 'livello di privilegio', 'dpl', 'protezione generale'],
    testo: [
      'Il processore distingue gli eventi mediante un [[vettore di interruzione|vettore]], un numero da 0 a 255. Su x86 i primi 32 vettori sono riservati all’architettura. Il vettore 0 corrisponde all’errore di divisione, il 3 al breakpoint e il 14 al fault di pagina. Il sistema può destinare altri vettori alle richieste delle periferiche.',
      'Nel percorso di ingresso studiato il vettore v seleziona una voce della [[idt|IDT]]. In modalità a 64 bit ogni voce occupa 16 byte. Il registro IDTR fornisce la base e il limite della tabella. Con base 0x4000, la voce 48 inizia a 0x4000 + 48 × 16 = 0x4300. Il processore legge il descrittore a quell’indirizzo per ricavare l’indirizzo del gestore.',
      { fig: 'scena', w: 720, h: 226, titolo: 'Una periferica richiede l’intervento sul vettore 48', nota: 'Con base 0x4000, la voce 48 si trova a 0x4300. Nel modello il gestore indicato dalla voce inizia a 0x8600.', els: SL.unita413.quadro('g', { v: 48, via: 'hw', dpl: 0 }, 4, { x: 10, y: 8, w1: 190, w2: 280, gap: 20, h: 56, hc: 40 }) },
      'Il [[livello di privilegio]] corrente, CPL, indica i privilegi del codice in esecuzione. Su x86 varia da 0 a 3. Linux usa normalmente il livello 3 per i programmi utente e il livello 0 per il kernel.',
      'Quando un programma esegue `int n`, la CPU confronta il CPL con il [[dpl|DPL]] della voce n. Per superare il controllo occorre CPL ≤ DPL. Con CPL 3 e DPL 0 il tentativo provoca un fault di [[protezione generale]] (#GP, vettore 13). Con DPL 3 il programma supera il controllo. Il livello del codice di destinazione dipende dal segmento selezionato, anche quando il DPL della voce è 3.',
      'Il confronto vale anche per `int3`. Per un fault rilevato dalla CPU o un interrupt di periferica già accettato, il DPL della voce non limita l’ingresso. Restano le verifiche di validità del descrittore e della destinazione. L’istruzione `syscall` dell’unità 2.5.1 usa un percorso distinto dalla IDT.'
    ]
  },
  esperimento: {
    faremo: [
      'Si consideri una richiesta con vettore 48 mentre il programma opera al livello 3. La CPU può riceverla da una periferica o in seguito a `int 48`.',
      'Con DPL 0 si confrontino i due ingressi. Ripetendo il confronto con DPL 3 si può verificare quale dei due esiti cambia.'
    ],
    vedrai: [
      ['interrupt', 'La richiesta', 'La prima colonna identifica l’origine, il CPL e il numero del vettore.'],
      ['tabella', 'La IDT', 'La colonna centrale separa l’indirizzo della voce dal suo contenuto.'],
      ['scudo', 'Il controllo', 'L’ultima colonna indica se si confrontano CPL e DPL e a quale gestore passa il controllo.']
    ]
  },
  lab: {
    titolo: 'Due vie di accesso alla stessa voce',
    scena: { w: 860, h: 256 },
    atti: ['La richiesta', 'La voce', 'Il controllo', 'L’esito'],
    controlli: [
      { id: 'via', tipo: 'scelta', eti: 'Origine', opzioni: [['int', 'istruzione int del programma'], ['hw', 'richiesta di una periferica']], valore: 'int' },
      { id: 'v', tipo: 'scelta', eti: 'Vettore', opzioni: [[33, '33'], [48, '48'], [128, '128']], valore: 48 },
      { id: 'dpl', tipo: 'scelta', eti: 'DPL della voce', opzioni: [[0, '0'], [3, '3']], valore: 0 }
    ],
    nota: 'La IDT inizia a 0x4000. Le voci sono valide e presenti, i gestori sono di livello 0 e le richieste delle periferiche sono già accettate. Gli indirizzi dei gestori sono esemplificativi.',
    previsione: {
      domanda: (p) => 'Il programma ha CPL 3. ' + (p.via === 'int' ? 'Esegue `int ' + p.v + '`.' : 'La CPU accetta un interrupt di periferica con vettore ' + p.v + '.') + ' La voce ' + p.v + ' della IDT è valida, presente e ha DPL ' + p.dpl + '. Qual è l’esito del controllo di accesso?',
      opzioni: () => [['ok', 'Entra nel gestore indicato dalla voce'], ['gp', 'Rifiuta l’ingresso e solleva #GP']]
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + (pred === 'ok' ? 'l’ingresso richiesto.' : 'un fault #GP.')) + (p.via === 'hw' ? ' Per un interrupt già accettato la CPU usa la voce richiesta senza confrontare CPL e DPL.' : p.dpl === 3 ? ' Il controllo 3 ≤ 3 consente l’ingresso richiesto.' : ' Poiché 3 supera 0, il processore segnala #GP.'),
    costruisci(p) {
      const U = SL.unita413, H = U.H, passi = [], sw = p.via === 'int', ok = U.ammesso(p), a = U.voce(p.v), g = U.gestore(p.v);
      const quadro = (f) => [SL.el.nota('t0', 290, 0, 'IDT · INIZIO ' + H(U.BASE), 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 24, w1: 240, w2: 300, gap: 20, h: 62, hc: 44 }));
      const hud = (f) => [['Vettore', String(p.v), 'a'], ['Indirizzo della voce', f >= 1 ? H(a) : '·'], ['Esito', f >= 4 ? (ok ? 'gestore' : '#GP') : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'La richiesta', (sw ? 'Il programma esegue `int ' + p.v + '`.' : 'La CPU accetta un interrupt di periferica con vettore ' + p.v + '.') + ' Il livello corrente è 3. Per trovare la voce della IDT serve l’indice ' + p.v + '.',
        { chiedi: { d: 'Ogni voce della IDT occupa 16 byte. Quanti byte separano la voce ' + p.v + ' dall’inizio della tabella?', o: [String(p.v), String(8 * p.v), String(16 * p.v)], g: 2, no: 'La voce ' + p.v + ' è preceduta da ' + p.v + ' voci da 16 byte: ' + p.v + ' × 16 = ' + (16 * p.v) + '.' } });
      P(1, 1, 'L’indice nella tabella', 'La tabella ha inizio a ' + H(U.BASE) + '. La voce ' + p.v + ' si trova ' + p.v + ' × 16 = ' + (16 * p.v) + ' byte più avanti. In esadecimale ' + (16 * p.v) + ' si scrive ' + H(16 * p.v) + ', e l’indirizzo della voce è ' + H(a) + '.', { calc: H(U.BASE) + ' + ' + H(16 * p.v) + ' = ' + H(a) });
      P(2, 1, 'Il contenuto della voce', 'Dal descrittore a ' + H(a) + ' il processore ricava l’indirizzo ' + H(g) + ' e il DPL ' + p.dpl + '. La distanza fra gli indirizzi dei gestori è una scelta dell’esempio.', { calc: 'gestore ' + H(g) + ' · DPL ' + p.dpl });
      P(3, 2, 'Il controllo del DPL', sw ? 'Per `int ' + p.v + '` il processore verifica se il livello corrente, 3, è minore o uguale al DPL della voce, ' + p.dpl + '. La condizione è ' + (ok ? 'vera.' : 'falsa.') : 'Per la richiesta della periferica il processore verifica la validità della voce senza confrontarne il DPL con il CPL.', { calc: sw ? '3 ≤ ' + p.dpl + ': ' + (ok ? 'vero' : 'falso') : 'nessun confronto CPL, DPL' });
      P(4, 3, ok ? 'L’ingresso' : 'Il rifiuto', ok ? 'Il gestore scelto opera al livello 0. La CPU inizia a eseguirlo a ' + H(g) + '.' : 'Il tentativo provoca #GP. La CPU usa la voce 13 a ' + H(U.voce(13)) + ' e raggiunge il gestore di #GP a ' + H(U.gestore(13)) + '. Il RIP salvato indica l’istruzione `int` che ha provocato il fault.', { calc: ok ? 'RIP = ' + H(g) : '#GP · RIP = ' + H(U.gestore(13)), esito: [ok ? 'ingresso richiesto' : 'eccezione #GP', ok ? 'si' : 'no'] });
      P(4, 3, 'La funzione del DPL', sw ? 'Con lo stesso vettore, un interrupt di periferica già accettato raggiungerebbe il gestore a ' + H(g) + ' anche con DPL 0.' : 'Se il programma eseguisse `int ' + p.v + '`, la CPU confronterebbe CPL 3 e DPL ' + p.dpl + '. ' + (p.dpl === 3 ? 'Il controllo avrebbe esito positivo.' : 'Il tentativo provocherebbe #GP.'), { calc: 'DPL della voce = ' + p.dpl, esito: [ok ? 'ingresso richiesto' : 'eccezione #GP', ok ? 'si' : 'no'] });
      return { passi, esito: ok ? 'ok' : 'gp' };
    }
  },
  bilancio: {
    regola: [
      'L’indirizzo della voce v della IDT a 64 bit è base + 16 × v. Il descrittore fornisce le informazioni per raggiungere il gestore.',
      'Con `int n` occorre CPL ≤ DPL. Se il controllo fallisce la CPU segnala #GP. Una richiesta di periferica già accettata non è soggetta a questo confronto.'
    ],
    errori: [
      ['Impiegare il vettore come indirizzo.', 'Il vettore è un indice. L’indirizzo della voce si ottiene moltiplicandolo per 16 e aggiungendo l’inizio della tabella.'],
      ['Confondere il DPL della voce con il livello del gestore.', 'Un programma con CPL 3 può usare `int n` su una voce con DPL 3 che conduce a un gestore al livello 0.'],
      ['Dedurre dal DPL che una periferica debba attendere.', 'Il DPL della voce limita gli ingressi richiesti dal software. La consegna degli interrupt segue regole proprie.']
    ],
    saFare: ['Calcolare l’indirizzo di una voce della IDT.', 'Applicare la condizione CPL ≤ DPL a un’istruzione int.', 'Distinguere una richiesta software da una richiesta di periferica.'],
    esercizi: [
      { d: 'Una IDT ha inizio all’indirizzo 0x4000, con voci da 16 byte. A quale indirizzo si trova la voce del vettore 14? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste: ['40e0', '0x40e0', '40e0h'],
        ok: 'Il vettore 14 dista 14 × 16 = 224 byte, cioè 0xE0: la voce è a 0x40E0.',
        diagnosi: [
          { se: ['400e', '0x400e', '400eh'], msg: 'Il vettore va moltiplicato per 16, la lunghezza di una voce.' },
          { se: ['4070', '0x4070', '4070h'], msg: 'Le voci occupano 16 byte, il doppio di 8.' },
          { se: ['4224', '0x4224', '4224h'], msg: '224 è in base dieci. In esadecimale si scrive 0xE0.' },
          { se: ['4140', '0x4140', '4140h'], msg: 'La moltiplicazione per 16 aggiunge uno zero alla scrittura esadecimale del vettore: 14 è 0xE, e diviene 0xE0.' }
        ],
        altro: 'Si moltiplichi il vettore per 16, si scriva il prodotto in esadecimale e lo si sommi a 0x4000.',
        indizi: ['La voce 14 è preceduta da 14 voci da 16 byte.', '14 × 16 = 224, cioè 0xE0.', '0x4000 + 0xE0.'],
        svolgimento: ['Distanza: 14 × 16 = 224 byte.', '224 = 0xE0.', 'Indirizzo: 0x4000 + 0xE0 = 0x40E0.'] },
      { d: 'Un programma di livello 3 esegue `int 14`. La voce 14, quella della pagina assente, ha DPL 0. Che cosa accade?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il processore solleva #GP', ok: true, fb: 'La condizione 3 ≤ 0 è falsa, e l’ingresso è rifiutato.' },
        { t: 'È eseguito il gestore della pagina assente', fb: 'Quel gestore tratterebbe un fault di pagina rilevato dalla CPU. Con `int` il processore controlla il DPL.' },
        { t: 'L’istruzione è ignorata', fb: 'Il processore segnala il tentativo con un’eccezione, in seguito alla quale il kernel può terminare il programma.' }] },
      { d: 'Durante l’esecuzione di un programma di livello 3, la CPU accetta una richiesta di periferica sul vettore 40. La voce è valida, presente e ha DPL 0. Che cosa accade?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il processore entra nel gestore della voce 40', ok: true, fb: 'Il DPL della voce non limita questo ingresso da periferica.' },
        { t: 'Il processore solleva #GP, poiché 3 ≤ 0 è falso', fb: 'Per questa periferica la CPU non confronta il CPL con il DPL della voce.' },
        { t: 'La richiesta attende che il programma termini', fb: 'Il processore accetta la richiesta al confine fra due istruzioni, senza attendere la fine del programma.' }] }
    ],
    sfida: ['cslez4_1_01_exceptions_01', 'Vettori e voci della IDT']
  }
});
