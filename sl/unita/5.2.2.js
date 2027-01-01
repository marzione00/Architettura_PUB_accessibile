'use strict';
SL.unita522 = (() => {
  const DOVE = { tty: 'tty', file: 'file', senza: 'tty' };
  // fase: 0 il comando · 1 fork · 2 open · 3 dup2 · 4 close · 5 exec e scrittura · 6 il prompt
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], red = p.caso !== 'tty', dup = p.caso === 'file', w2 = (o.w - o.gap) / 2, wf = (w2 - 3 * 6) / 4;
    const fd1 = dup && f >= 3 ? 'file' : 'terminale', fd3 = red && f >= 2 && !(dup && f >= 4) ? 'file' : 'lib.';
    const tab = (id, x, tit, voci, att) => { els.push(el.nota(pre + id + 't', x, o.y, tit, 'mono')); voci.forEach((v, k) => els.push(el.cella(pre + id + k, x + k * (wf + 6), o.y + 42, wf, 34, v, v === 'lib.' ? '' : att === k ? 'att' : v === 'file' ? 'zero' : 'on', { so: 'fd ' + k, piccola: true }))); };
    tab('s', o.x, 'SHELL · tabella dei descrittori', ['term.', 'term.', 'term.', 'lib.'], f === 6 ? 1 : -1);
    if (f >= 1 && f < 6) tab('c', o.x + w2 + o.gap, f >= 5 ? 'FIGLIO · esegue echo' : 'FIGLIO · copia della shell', ['term.', fd1 === 'terminale' ? 'term.' : 'file', 'term.', fd3], f === 2 ? 3 : f === 3 || f === 5 ? 1 : f === 4 ? 3 : -1);
    const w3 = (o.w - 20) / 3, dest = DOVE[p.caso];
    els.push(el.box(pre + 'a', o.x, o.y + 96, w3, 54, 'terminale', f >= 6 ? (dest === 'tty' ? p.parola + ' · poi il prompt' : 'il prompt') : f >= 5 && dest === 'tty' ? p.parola : 'nessuna uscita', f >= 5 && (dest === 'tty' || f >= 6) ? 'att' : '', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + w3 + 10, o.y + 96, w3, 54, 'file esito.txt', !red || f < 2 ? 'assente' : f >= 5 && dest === 'file' ? p.parola : 'vuoto', f >= 5 && dest === 'file' ? 'att' : red && f >= 2 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + 2 * (w3 + 10), o.y + 96, w3, 54, 'la shell', f === 0 ? 'legge il comando' : f >= 6 ? 'figlio raccolto' : 'attende il figlio', f === 6 ? 'att' : 'on', { cls: 'stretta' }));
    if (el.testo) {
      els.filter(e => e.t !== 'box').forEach(e => { e.desc = false; });
      const shell = 'Shell. I descrittori 0, 1 e 2 indicano il terminale. Il 3 è libero.';
      const figlio = f === 0 ? 'Il figlio deve ancora essere creato.' : f === 6 ? 'Il figlio è terminato e i suoi descrittori sono chiusi.' :
        'Figlio. I descrittori 0 e 2 indicano il terminale. Il descrittore 1 indica ' + (fd1 === 'file' ? 'esito.txt' : 'il terminale') + '. Il 3 ' + (fd3 === 'file' ? 'indica esito.txt.' : 'è libero.') + (f === 5 ? ' Il figlio esegue echo.' : ' Il figlio esegue codice della shell.');
      els.push(el.testo(pre + 'lettura', shell + ' ' + figlio));
    }
    return els;
  };
  return { DOVE, quadro };
})();
SL.registra('5.2.2', {
  titolo: 'Avvio di un comando e redirezione dell’uscita',
  obiettivo: 'Obiettivo: seguire il descrittore 1 nella shell e nel figlio e stabilire dove finisce la riga scritta dal comando.',
  concetti: [['terminale', 'La shell crea un figlio'], ['tabella', 'Il figlio predispone i descrittori'], ['file', 'Il comando scrive sul medesimo descrittore']],
  filigrana: ['terminale', 'fork', 'file'],
  richiami: {
    carte: [
      { sim: 'fork', da: 'Dall’unità 5.2.1', t: 'fork', d: 'Il figlio eredita una copia della tabella dei descrittori. Le due tabelle fanno inizialmente riferimento agli stessi file aperti.' },
      { sim: 'file', da: 'Dall’unità 2.5.3', t: 'Il descrittore di file', d: 'È il numero di una voce nella tabella del processo. Il descrittore 1 indica l’uscita standard.' },
      { sim: 'terminale', da: 'Dall’unità 1.1.6', t: 'La redirezione', d: 'Con > la shell predispone l’uscita standard del comando verso un file. Se il file ordinario esiste, l’apertura ne azzera la lunghezza.' }
    ],
    domanda: { d: 'Prima di proseguire: un programma scrive sempre sul descrittore 1. Da che cosa dipende la destinazione dei byte?', o: [
      { t: 'Dall’oggetto a cui il descrittore 1 è collegato in tale processo', ok: true, fb: 'Il numero è fisso. Il collegamento è registrato nella tabella dei descrittori del processo.' },
      { t: 'Dal nome del programma', fb: 'Lo stesso programma può scrivere su destinazioni diverse usando il descrittore 1.' },
      { t: 'Dal terminale, che decide se accettarli', fb: 'Il kernel consulta la tabella del processo per stabilire se i byte sono diretti al terminale.' }
    ] }
  },
  idea: {
    titolo: 'Il percorso di una riga di testo',
    termini: ['dup2'],
    testo: [
      'Il comando `/bin/echo ciao` scrive la parola «ciao» seguita da un carattere di fine riga. Il percorso esplicito seleziona un programma esterno. Con il solo nome `echo` molte shell eseguirebbero invece un comando interno. Qui la shell interattiva crea un figlio con fork e ne attende la fine prima di mostrare il nuovo prompt.',
      'All’inizio la shell ha aperti solo i descrittori 0, 1 e 2, tutti collegati al terminale. Con `/bin/echo ciao > esito.txt` il figlio apre il file in scrittura, creandolo o svuotandolo. Ottiene il numero libero più basso, il 3. La chiamata `dup2(3, 1)` sostituisce il collegamento del descrittore 1. Ora 1 e 3 fanno riferimento alla stessa apertura del file e ne condividono la posizione di scrittura. Il figlio può chiudere il 3.',
      { fig: 'scena', w: 720, h: 156, titolo: '/bin/echo ciao > esito.txt, dopo close(3)', nota: 'Nel figlio il descrittore 1 conduce al file esito.txt. Nella shell conduce ancora al terminale, indicato con «term.». La sigla «lib.» indica una voce libera.', els: SL.unita522.quadro('g', { caso: 'file', parola: 'ciao' }, 4, { x: 10, y: 0, w: 700, gap: 20 }) },
      'Il figlio esegue ancora codice della shell quando chiama [[dup2]]. Solo dopo chiede al kernel di caricare `/bin/echo` con `execve`. Il programma scrive sul descrittore 1 che trova aperto. Se il figlio si fosse limitato ad aprire il file sul 3, la riga sarebbe comparsa sul terminale e il file sarebbe rimasto vuoto.',
      'La shell conserva la propria tabella e mostra il prompt sul terminale quando ha raccolto l’esito del figlio. Se invece l’apertura del file fallisce, il figlio deve segnalare l’errore e terminare prima di avviare il comando. Lo stesso vale se fallisce la duplicazione del descrittore.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgano la parola e il comando. Nella variante difettosa il figlio apre il file e omette dup2.',
      'Si segua il descrittore 1 nelle due tabelle e si confrontino il contenuto del file e le righe che compaiono sul terminale.'
    ],
    vedrai: [
      ['tabella', 'Le tabelle dei descrittori', 'La shell conserva le sue voci. La tabella del figlio compare dopo fork e scompare alla terminazione. «term.» indica il terminale, «lib.» una voce libera e «file» esito.txt.'],
      ['terminale', 'Le destinazioni', 'Sono riportate la parola scritta e la comparsa del nuovo prompt. Il file esito.txt inizialmente è assente.']
    ]
  },
  lab: {
    titolo: 'Dal comando alla scrittura',
    scena: { w: 860, h: 156 },
    atti: ['Il comando', 'La preparazione', 'La scrittura', 'Il ritorno'],
    controlli: [
      { id: 'caso', tipo: 'scelta', eti: 'Comando', opzioni: [['tty', '/bin/echo PAROLA'], ['file', '/bin/echo PAROLA > esito.txt'], ['senza', 'redirezione senza dup2']], valore: 'file' },
      { id: 'parola', tipo: 'scelta', eti: 'Parola', opzioni: [['ciao', 'ciao'], ['fatto', 'fatto']], valore: 'ciao' }
    ],
    nota: 'Il programma è esterno e tutte le chiamate eseguite riescono. Il descrittore 3 è libero all’inizio e i descrittori aperti passano al programma caricato.',
    previsione: {
      domanda: (p) => 'La shell avvia «/bin/echo ' + p.parola + (p.caso === 'tty' ? '' : ' > esito.txt') + '»' + (p.caso === 'senza' ? '. Per errore il figlio apre il file e avvia echo senza chiamare dup2' : '') + '. Dove è scritta la parola «' + p.parola + '»?',
      opzioni: () => [['tty', 'Sul terminale'], ['file', 'Nel file esito.txt'], ['due', 'In entrambi']]
    },
    confronto: (pred, esito, p) => { const N = { tty: 'sul terminale', file: 'nel file', due: 'in entrambi' }; return 'La previsione indicava: ' + N[pred] + '. La parola è scritta ' + N[esito] + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.caso === 'file' ? 'Dopo dup2 il descrittore 1 del figlio conduce soltanto al file.' : p.caso === 'senza' ? 'Il file è aperto sul 3. Senza dup2 il descrittore 1 di echo resta collegato al terminale.' : 'Senza redirezione il figlio eredita il descrittore 1 della shell, che conduce al terminale.'); },
    costruisci(p) {
      const U = SL.unita522, passi = [], dest = U.DOVE[p.caso];
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, gap: 28 });
      const hud = (f) => [['fd 1 del figlio', f < 1 ? 'assente' : f === 6 ? 'chiuso' : p.caso === 'file' && f >= 3 ? 'esito.txt' : 'terminale', 'a'], ['fd 1 della shell', 'terminale'], ['La parola', f >= 5 ? (dest === 'file' ? 'nel file' : 'sul terminale') : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Il comando', 'La shell legge la riga «/bin/echo ' + p.parola + (p.caso === 'tty' ? '»' : ' > esito.txt»') + '. I suoi descrittori 0, 1 e 2 conducono tutti al terminale.', {});
      P(1, 1, 'fork', 'La shell chiama fork. Il figlio eredita una copia della tabella dei descrittori: anche il suo descrittore 1 conduce al terminale. In questa esecuzione la shell si mette subito in attesa del figlio.', {});
      if (p.caso !== 'tty') {
        P(2, 1, 'Il figlio apre il file', 'Il figlio, che esegue ancora codice della shell, crea esito.txt e lo apre in scrittura. Il file è ancora vuoto. Il kernel gli assegna il primo descrittore libero, il 3.', { calc: 'open → fd 3' });
        if (p.caso === 'file') {
          P(3, 1, 'dup2(3, 1)', 'Il figlio sostituisce il collegamento del descrittore 1 con quello del 3. Entrambi indicano ora la stessa apertura di esito.txt.', { calc: 'fd 1 → esito.txt', chiedi: { d: 'Se ora il figlio chiude il 3, perderà anche il collegamento del descrittore 1 al file?', o: ['Sì, chiude il file per tutti', 'No, il descrittore 1 conserva il riferimento'], g: 1, no: 'La chiusura del 3 libera una sola voce nella tabella del figlio. Il riferimento del descrittore 1 rimane valido.' } });
          P(4, 1, 'Il figlio chiude il 3', 'Il figlio libera il descrittore 3. Gli basta il descrittore 1 per scrivere nel file.', { calc: 'close(3)' });
        }
      }
      P(5, 2, 'Il programma echo scrive la riga', 'Il figlio carica /bin/echo con execve. Il programma scrive «' + p.parola + '» e un carattere di fine riga sul descrittore 1. ' + (dest === 'file' ? 'La riga finisce in esito.txt.' : p.caso === 'senza' ? 'La riga compare sul terminale. Il file aperto sul 3 rimane vuoto.' : 'La riga compare sul terminale.'), { calc: 'fd 1 · ' + p.parola.length + ' + 1 = ' + (p.parola.length + 1) + ' byte' });
      P(6, 3, 'Il nuovo prompt', 'Alla terminazione di echo il kernel chiude i descrittori del figlio. La shell ne raccoglie lo stato e mostra il prompt sul terminale.' + (dest === 'file' ? ' La riga è rimasta nel file.' : ' Il prompt segue la riga scritta da echo.'), { esito: [dest === 'file' ? 'nel file' : 'sul terminale', ''] });
      return { passi, esito: dest };
    }
  },
  bilancio: {
    regola: [
      'Nella shell del laboratorio il figlio esegue un comando esterno. La shell attende la fine del figlio e ne raccoglie l’esito.',
      'Il figlio apre il file e collega il descrittore 1 a quella apertura con dup2. Dopo la chiusura del descrittore superfluo può caricare il programma.'
    ],
    errori: [
      ['Supporre che echo debba aprire il file di destinazione.', 'Il programma si limita a scrivere sul descrittore 1. Il collegamento è stato predisposto in precedenza.'],
      ['Attendersi che cambi anche l’uscita della shell.', 'Il figlio modifica la propria copia della tabella. Quella della shell resta invariata.'],
      ['Aprire il file e omettere dup2.', 'Il file resta vuoto sul descrittore 3. La riga arriva al terminale tramite il descrittore 1.']
    ],
    saFare: ['Porre in ordine le chiamate che eseguono un comando.', 'Seguire il descrittore 1 nel padre e nel figlio.', 'Indicare la destinazione dell’uscita di un comando rediretto.'],
    esercizi: [
      { d: 'Un processo ha aperti solo i descrittori 0, 1 e 2. Apre con successo un file e poi ne duplica il descrittore sull’uscita standard. Quale numero di descrittore ha ricevuto dall’apertura?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'Il primo numero libero è 3. La successiva duplicazione modifica il descrittore 1.',
        diagnosi: [
          { se: ['1', 'uno'], msg: 'Il descrittore 1 è già occupato dall’uscita standard.' },
          { se: ['4', 'quattro'], msg: 'Il primo numero libero dopo 0, 1 e 2 è il 3.' }
        ],
        altro: 'Il numero è diverso. Si determini il più piccolo descrittore non ancora impiegato.',
        indizi: ['Sono occupati 0, 1 e 2.', 'Il kernel assegna il più piccolo libero.', 'È il 3.'],
        svolgimento: ['Occupati: 0, 1, 2.', 'Primo libero: 3.'] },
      { d: 'Nella shell interattiva del laboratorio il figlio esegue un comando con «> esito.txt». Dove compare il prompt successivo della shell?', guida: 'Si scelga la risposta.', o: [
        { t: 'Sul terminale', ok: true, fb: 'La redirezione ha modificato la tabella del figlio. Quella della shell indica ancora il terminale.' },
        { t: 'Nel file esito.txt', fb: 'Nel file è scritta l’uscita del comando. La shell scrive con la propria tabella.' },
        { t: 'Da nessuna parte, finché il file resta aperto', fb: 'Il file era aperto nel figlio, che ha terminato.' }] },
      { d: 'Per quale ragione la redirezione è predisposta dopo fork e prima del caricamento del programma?', guida: 'Si scelga la risposta.', o: [
        { t: 'In tale intervallo il figlio esegue ancora codice della shell, e modifica soltanto la propria tabella', ok: true, fb: 'Prima di fork sarebbe modificata la tabella della shell. Dopo il caricamento il codice della shell non sarebbe più presente.' },
        { t: 'Il kernel vieta l’apertura di file prima di fork', fb: 'La shell può aprire il file prima di fork. La sola apertura sul 3 lascia invariato il descrittore 1.' },
        { t: 'Il programma caricato richiede tempo per l’avvio', fb: 'Questa scelta permette al figlio di modificare la propria tabella prima di cedere il controllo al comando.' }] }
    ],
    sfida: ['cslez5_2_05_process_control', 'Fork condizionali e sequenze della shell']
  }
});
