'use strict';
SL.unita523 = (() => {
  const aperti = (p) => (p.caso === 'ok' && p.marca === 'si' ? 'solo3' : 'tutti');
  // fase: 0 la preparazione · 1 la marcatura · 2 la chiamata · 3 la ricerca · 4 l'immagine · 5 chi esegue
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], ok = p.caso === 'ok', marc = p.marca === 'si', w3 = (o.w - 20) / 3, fatto = ok && f >= 4, chiuso4 = fatto && marc;
    els.push(el.box(pre + 'a', o.x, o.y, w3, o.h, 'processo · PID 71', fatto ? 'programma: analisi' : 'programma: avvio', f === 4 && ok ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + w3 + 10, o.y, w3, o.h, 'contatore di programma', fatto ? (f === 4 ? 'ingresso di analisi' : 'in analisi') : f >= 4 ? 'ramo di errore' : f >= 2 ? 'nel kernel' : 'in avvio', f >= 4 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + 2 * (w3 + 10), o.y, w3, o.h, 'esito di execve', f < 2 ? 'da chiamare' : f < 4 ? 'in corso' : ok ? 'nessun ritorno' : '−1 · ' + (p.caso === 'ko' ? 'ENOENT' : 'EACCES'), f >= 4 ? (ok ? 'on' : 'err') : '', { cls: 'stretta' }));
    els.push(el.box(pre + 'd', o.x, o.y + o.h + 14, w3, o.h, 'fd 3 · file di lavoro', 'aperto', 'on', { cls: 'stretta' }),
      el.box(pre + 'e', o.x + w3 + 10, o.y + o.h + 14, w3, o.h, 'fd 4 · file temporaneo', chiuso4 ? 'chiuso' : marc && f >= 1 ? 'aperto · close-on-exec' : 'aperto', chiuso4 ? 'off' : f === 1 && marc ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'g', o.x + 2 * (w3 + 10), o.y + o.h + 14, w3, o.h, 'percorso richiesto', ok ? '/bin/analisi' : p.caso === 'ko' ? '/bin/analisy' : '/bin/bozza', f === 3 ? (ok ? 'att' : 'err') : 'on', { cls: 'stretta' }));
    return els;
  };
  return { aperti, quadro };
})();
SL.registra('5.2.3', {
  titolo: 'Sostituire il programma di un processo',
  obiettivo: 'Obiettivo: individuare il programma in esecuzione e i descrittori rimasti aperti dopo un caricamento riuscito o un errore di execve.',
  concetti: [['process', 'Il PID resta invariato'], ['file', 'I descrittori del nuovo programma'], ['scudo', 'Il ritorno in caso di errore']],
  filigrana: ['process', 'file', 'fork'],
  richiami: {
    carte: [
      { sim: 'process', da: 'Dall’unità 2.5.4', t: 'execve', d: 'La chiamata di sistema che carica un eseguibile nel processo che la invoca.' },
      { sim: 'process', da: 'Dall’unità 2.5.4', t: 'L’immagine di processo', d: 'Le mappature di memoria e lo stato dei registri necessari per eseguire il programma.' },
      { sim: 'file', da: 'Dall’unità 2.5.2', t: 'errno', d: 'Dopo un ritorno di −1 da execve, il programma C può leggere la causa in errno.' }
    ],
    domanda: { d: 'Prima di proseguire: nell’unità precedente il figlio della shell carica il programma echo. Il suo PID cambia?', o: [
      { t: 'No, il figlio mantiene il proprio PID', ok: true, fb: 'Il caricamento di un programma sostituisce il contenuto del processo, e ne conserva l’identità.' },
      { t: 'Sì, ogni programma ha il proprio PID', fb: 'Il PID appartiene al processo. Un processo può cambiare programma.' },
      { t: 'Sì, è creato un processo nuovo', fb: 'La shell ha già creato il figlio con fork. È il figlio a caricare echo.' }
    ] }
  },
  idea: {
    titolo: 'Dal programma di avvio al nuovo eseguibile',
    termini: ['close-on-exec'],
    testo: [
      'Nel programma di avvio del processo 71, la riga che segue `execve` gestisce un errore. Per capire quando la si raggiunge, si consideri prima il caricamento riuscito. Il kernel sostituisce le vecchie mappature con quelle del nuovo programma, prepara dati e pila e imposta il punto di ingresso. Nel caso di un eseguibile collegato dinamicamente, può essere il caricatore a ricevere per primo il controllo.',
      'Il PID resta 71. Il programma precedente ha cessato di esistere in quel processo, quindi nemmeno alla fine del nuovo programma si torna alla riga successiva alla chiamata. La funzione `execl` della famiglia `exec`, usata nella dispensa per avviare `ls`, segue la stessa regola.',
      { fig: 'scena', w: 720, h: 138, titolo: 'Il processo 71 dopo il caricamento di analisi', nota: 'Il programma analisi trova aperto il descrittore 3. Sul 4 era attivo il contrassegno di chiusura.', els: SL.unita523.quadro('g', { caso: 'ok', marca: 'si' }, 5, { x: 10, y: 0, w: 700, h: 54 }) },
      'Il processo usa il descrittore 3 per un file di lavoro che servirà anche ad analisi. Il descrittore 4, invece, serve solo durante l’avvio. Il programma può impostare sul 4 il contrassegno [[close-on-exec]] (`FD_CLOEXEC`). Il 4 rimane utilizzabile fino alla sostituzione dell’immagine. Il 3 passa al nuovo programma, come il descrittore 1 di echo nell’esempio della shell.',
      'Se manca il file richiesto, il kernel lascia intatta l’immagine di avvio. La funzione C restituisce −1 e indica `ENOENT` in `errno`. Se il file esiste e manca il permesso di eseguirlo, si ottiene invece `EACCES`. In entrambi i casi il programma di avvio riprende dalla riga successiva a `execve` con i due descrittori aperti. Può segnalare l’errore e terminare, per esempio con `_exit(127)` nel caso del comando assente.'
    ]
  },
  esperimento: {
    faremo: [
      'Il processo 71 esegue avvio e usa due descrittori, il 3 per il file di lavoro e il 4 per un file temporaneo. Si scelgano il percorso richiesto e il contrassegno del 4.',
      'Con il contrassegno attivo si confrontino i tre percorsi. A ogni passo si osservino il contatore di programma e lo stato del descrittore 4.'
    ],
    vedrai: [
      ['process', 'Il processo', 'Il programma associato al PID 71, la posizione del contatore di programma e l’esito della chiamata.'],
      ['file', 'I descrittori', 'Lo stato delle due voci e il percorso passato a execve.']
    ]
  },
  lab: {
    titolo: 'Caricamento, file assente e permesso negato',
    scena: { w: 860, h: 140 },
    atti: ['La preparazione', 'La chiamata', 'Dopo la chiamata'],
    controlli: [
      { id: 'caso', tipo: 'scelta', eti: 'Percorso', opzioni: [['ok', 'eseguibile valido'], ['ko', 'file assente'], ['perm', 'esecuzione negata']], valore: 'ok' },
      { id: 'marca', tipo: 'scelta', eti: 'Descrittore 4', opzioni: [['si', 'marcato close-on-exec'], ['no', 'senza marcatura']], valore: 'si' }
    ],
    nota: 'I percorsi sono esempi. Si assume che analisi sia un eseguibile statico valido e che il caricamento riesca. Gli altri due percorsi producono errori prima della sostituzione.',
    previsione: {
      domanda: (p) => 'Il descrittore 3 è privo di contrassegno. Il 4 ' + (p.marca === 'si' ? 'è marcato close-on-exec.' : 'è anch’esso privo di contrassegno.') + ' Il processo 71 chiama execve. ' + (p.caso === 'ok' ? 'Il caricamento riesce.' : p.caso === 'ko' ? 'Il file manca.' : 'Manca il permesso di esecuzione.') + ' Quali dei due descrittori restano aperti?',
      opzioni: () => [['tutti', 'Il 3 e il 4'], ['solo3', 'Soltanto il 3'], ['nessuno', 'Nessuno dei due']]
    },
    confronto: (pred, esito, p) => {
      const N = { tutti: 'entrambi', solo3: 'solo il 3', nessuno: 'nessuno dei due' };
      const motivo = p.caso !== 'ok' ? 'L’errore precede la sostituzione. Avvio conserva entrambi i descrittori.' : p.marca === 'si' ? 'Il kernel chiude il 4 durante il caricamento di analisi. Il 3 rimane aperto.' : 'Nessun descrittore era marcato. Analisi può usare sia il 3 sia il 4.';
      return 'Descrittori previsti: ' + N[pred] + '. ' + motivo + (pred === esito ? ' La previsione è corretta.' : '');
    },
    costruisci(p) {
      const U = SL.unita523, passi = [], ok = p.caso === 'ok', marc = p.marca === 'si', es = U.aperti(p);
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, h: 56 });
      const hud = (f) => [['Programma', ok && f >= 4 ? 'analisi' : 'avvio', 'a'], ['PID', '71'], ['Fra 3 e 4', f >= 4 && es === 'solo3' ? '3' : '3 e 4', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      const assente = p.caso === 'ko', codice = assente ? 'ENOENT' : 'EACCES';
      const percorso = ok ? '/bin/analisi' : assente ? '/bin/analisy' : '/bin/bozza';
      P(0, 0, 'Il programma di avvio', 'Il processo 71 usa il descrittore 3 per il file di lavoro e il 4 per il file temporaneo.');
      P(1, 0, marc ? 'Il contrassegno sul 4' : 'Due descrittori senza contrassegno', marc ? 'Il programma imposta FD_CLOEXEC sul descrittore 4. Per ora può usarlo ancora.' : 'Il programma lascia entrambi i descrittori privi del contrassegno di chiusura.');
      P(2, 1, 'La richiesta', 'Avvio chiama execve con il percorso ' + percorso + '. La CPU passa al codice del kernel.');
      P(3, 1, 'La verifica del file', ok ? 'Il kernel trova un eseguibile valido e autorizza il caricamento. Nell’esempio ci sono tutte le risorse necessarie.' : assente ? 'Nel nome del file compare una y finale al posto della i. Il kernel non trova il percorso indicato.' : 'Il kernel trova il file e verifica i permessi. Il processo 71 non ha il permesso di eseguirlo.', {
        chiedi: { d: 'Quale istruzione utente eseguirà ora il processo 71?', o: ['Quella che segue la chiamata in avvio', 'Quella al punto di ingresso di analisi'], g: ok ? 1 : 0, no: ok ? 'Al caricamento riuscito il kernel sostituisce l’immagine di avvio. La vecchia sequenza si interrompe.' : 'L’errore durante la verifica lascia in memoria il programma che ha effettuato la chiamata.' }
      });
      P(4, 2, ok ? 'Il punto di ingresso' : 'Il ramo di errore', ok ? 'Il kernel installa l’immagine di analisi e prepara il contatore di programma per il nuovo ingresso. ' + (marc ? 'Durante la sostituzione chiude il descrittore 4.' : 'I descrittori 3 e 4 rimangono aperti.') : 'La funzione C restituisce −1 con errno uguale a ' + codice + '. Avvio può leggere il codice di errore. Entrambi i descrittori sono ancora aperti.', { calc: ok ? 'PC ← ingresso di analisi' : 'execve → −1 · ' + codice });
      P(5, 2, ok ? 'Il nuovo programma' : 'Il programma di avvio prosegue', ok ? 'Il processo 71 esegue analisi. Il file di lavoro è accessibile tramite il 3.' + (marc ? ' Il descrittore 4 è chiuso.' : ' Anche il 4 è disponibile.') + ' La riga di avvio che segue execve non viene eseguita.' : 'Il processo 71 esegue ancora avvio. Può segnalare l’errore o riprovare con un altro percorso.' + (marc ? ' Sul 4 resta attivo il contrassegno.' : ''), { esito: [es === 'solo3' ? 'aperto soltanto il 3' : 'aperti il 3 e il 4', ''] });
      return { passi, esito: es };
    }
  },
  bilancio: {
    regola: [
      'Se execve riesce, il nuovo programma prende il posto del precedente. Il PID resta invariato e il kernel chiude i descrittori marcati close-on-exec.',
      'Un ritorno di −1 indica che execve è fallita. Negli errori di percorso e di permesso il programma chiamante conserva i descrittori e trova la causa in errno.'
    ],
    errori: [
      ['Scrivere dopo execve la prosecuzione ordinaria del programma.', 'Se il caricamento riesce tale codice non è mai eseguito.'],
      ['Ritenere che execve crei un processo.', 'La creazione del processo è avvenuta prima, con fork. Il caricamento conserva il PID.'],
      ['Ritenere che la marcatura chiuda immediatamente il descrittore.', 'Il descrittore resta aperto fino a una execve riuscita.']
    ],
    saFare: ['Indicare che cosa conserva e che cosa sostituisce execve.', 'Prevedere quali descrittori passano al nuovo programma.', 'Riconoscere il ramo di errore dopo una execve.'],
    esercizi: [
      { d: 'Un processo con PID 208 ha aperti i descrittori 0, 1, 2, 5 e 6. Solo il 6 è marcato close-on-exec. Chiama execve, che riesce. Quanti descrittori trova aperti il nuovo programma?', segnaposto: 'Un numero', giuste: ['4', 'quattro'],
        ok: 'Restano 0, 1, 2 e 5. Il 6 è chiuso durante il caricamento.',
        diagnosi: [
          { se: ['5', 'cinque'], msg: 'Il descrittore 6 era marcato close-on-exec, e una execve riuscita lo chiude.' },
          { se: ['0', 'zero'], msg: 'I descrittori restano aperti dopo execve, a meno che siano marcati.' },
          { se: ['1', 'uno'], msg: 'È chiuso soltanto il descrittore marcato. Gli altri quattro restano.' }
        ],
        altro: 'Il numero è diverso. Si sottraggano dai cinque descrittori quelli marcati close-on-exec.',
        indizi: ['I descrittori aperti sono cinque.', 'Uno è marcato.', '5 − 1 = 4.'],
        svolgimento: ['Aperti prima: 0, 1, 2, 5, 6.', 'Chiuso da execve: 6.', 'Aperti dopo: 4.'] },
      { d: 'Un processo con PID 208 chiama execve con successo. Qual è il PID del processo che esegue il nuovo programma?', segnaposto: 'Un numero', giuste: ['208'],
        ok: 'execve cambia il programma e conserva il processo.',
        diagnosi: [
          { se: ['209'], msg: 'Un PID nuovo è assegnato da fork. execve non crea processi.' },
          { se: ['0', 'zero'], msg: 'Lo 0 è il valore che fork restituisce al figlio. La domanda riguarda il PID, che resta invariato.' }
        ],
        altro: 'Il numero è diverso. Il processo resta quello del chiamante, con il suo PID.',
        indizi: ['execve sostituisce l’immagine.', 'L’identità del processo resta.', 'Il PID è ancora 208.'],
        svolgimento: ['PID prima di execve: 208.', 'PID dopo: 208.'] },
      { d: 'Il controllo torna da execve alla riga successiva del programma chiamante. Che cosa si può concludere?', guida: 'Si scelga la risposta.', o: [
        { t: 'execve è fallita', ok: true, fb: 'Una execve riuscita non ritorna mai al chiamante.' },
        { t: 'Il nuovo programma ha terminato', fb: 'Quando il nuovo programma termina, termina il processo. Il codice precedente non esiste più.' },
        { t: 'Il nuovo programma è stato avviato in parallelo', fb: 'execve sostituisce il flusso esistente, senza crearne un secondo.' }] }
    ],
    sfida: ['cslez5_2_03_process_control', 'Sostituzione del programma con exec']
  }
});
