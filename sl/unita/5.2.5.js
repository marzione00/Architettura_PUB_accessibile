'use strict';
SL.unita525 = (() => {
  const esito = (p) => (p.fa === 'exec' ? 'carica' : p.fa === 'exit' ? 'termina' : p.m === 'T1' ? 'bloccato' : 'prosegue');
  // fase: 0 il processo · 1 fork · 2 che cosa c'è nel figlio · 3 l'azione · 4 l'esito
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], occ = p.m === 'T1', e = esito(p), w3 = (o.w - 20) / 3;
    els.push(el.nota(pre + 't0', o.x, o.y, 'PADRE · PID 60', 'mono'),
      el.box(pre + 'a', o.x, o.y + 24, w3, o.h, 'thread T1', occ ? 'possiede il mutex M' : 'lavora', 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + w3 + 10, o.y + 24, w3, o.h, 'thread T2', f === 0 ? 'sta per chiamare fork' : 'prosegue', f === 1 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + 2 * (w3 + 10), o.y + 24, w3, o.h, 'mutex M · padre', occ ? 'occupato da T1' : 'libero', occ ? 'zero' : 'on', { cls: 'stretta' }));
    if (f >= 1) els.push(el.nota(pre + 't1', o.x, o.y + 24 + o.h + 14, 'FIGLIO · PID 61', 'mono'),
      el.box(pre + 'd', o.x, o.y + 48 + o.h + 14, w3, o.h, 'thread T1', 'assente', f === 2 ? 'err' : 'off', { cls: 'stretta' }),
      el.box(pre + 'e', o.x + w3 + 10, o.y + 48 + o.h + 14, w3, o.h, 'figlio · esecuzione', f < 3 ? 'riprende T2' : e === 'carica' ? 'nuovo programma' : e === 'termina' ? (f === 3 ? 'execve → −1' : 'terminato · codice 127') : e === 'bloccato' ? 'attende M' : 'prosegue nel modello', f >= 3 ? (e === 'bloccato' ? 'err' : 'att') : f === 1 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'g', o.x + 2 * (w3 + 10), o.y + 48 + o.h + 14, w3, o.h, 'copia privata di M', copia(p, f), copia(p, f) === 'assente' ? 'off' : occ ? (f >= 2 ? 'err' : 'zero') : 'on', { cls: 'stretta' }));
    return els;
  };
  const copia = (p, f) => {
    if (f === 0 || (p.fa === 'exec' && f >= 3) || (p.fa === 'exit' && f === 4)) return 'assente';
    return p.m === 'T1' ? 'occupata' : 'libera';
  };
  return { esito, quadro, copia };
})();
SL.registra('5.2.5', {
  titolo: 'Fork in un processo multithread',
  obiettivo: 'Obiettivo: spiegare il rischio di usare un mutex privato dopo fork e riconoscere quali operazioni può eseguire il figlio prima di sostituire il programma.',
  concetti: [['thread', 'Più flussi in un processo'], ['fork', 'Il figlio ne eredita uno solo'], ['lucchetto', 'Lo stato del mutex nel figlio']],
  filigrana: ['thread', 'fork', 'lucchetto'],
  richiami: {
    carte: [
      { sim: 'fork', da: 'Dall’unità 5.2.1', t: 'fork', d: 'Dopo una creazione riuscita ogni processo può modificare le proprie variabili private indipendentemente dall’altro.' },
      { sim: 'process', da: 'Dall’unità 5.2.3', t: 'execve', d: 'Se riesce, carica una nuova immagine al posto di quella del chiamante. Il PID resta invariato.' },
      { sim: 'process', da: 'Dall’unità 5.2.4', t: '_exit', d: 'Termina il processo consegnando un codice di uscita.' }
    ],
    domanda: { d: 'Prima di proseguire: al momento di fork, nella memoria del padre una variabile privata ordinaria vale «occupato». Quanto vale la medesima variabile nel figlio, appena creato?', o: [
      { t: '«occupato», come nel padre', ok: true, fb: 'La variabile privata del figlio ha lo stesso valore iniziale di quella del padre.' },
      { t: '«libero», poiché il figlio ha inizio da uno stato azzerato', fb: 'La creazione conserva il valore della variabile considerata.' },
      { t: 'Dipende dal valore restituito da fork', fb: 'Il valore restituito distingue padre e figlio, e lascia invariate le variabili.' }
    ] }
  },
  idea: {
    titolo: 'Quando il thread che possiede il mutex resta nel padre',
    termini: ['thread', 'mutex'],
    testo: [
      'Nel processo 60 due flussi di esecuzione, T1 e T2, aggiornano una struttura comune. Ciascun [[thread]] ha i propri registri, il proprio contatore di programma e la propria pila. I due thread condividono lo spazio di indirizzamento e quindi vedono la stessa struttura. Il capitolo 5.4 riprende questa organizzazione.',
      'Per coordinare gli aggiornamenti, T1 e T2 usano lo stesso [[mutex]] M, privato del processo. Prima di modificare i dati, ciascuno deve acquisire M e al termine deve rilasciarlo. Se T1 lo possiede già, T2 può continuare a svolgere altre operazioni, fra cui chiamare fork.',
      { fig: 'scena', w: 720, h: 190, titolo: 'T2 chiama fork mentre T1 possiede il mutex M', nota: 'Nel modello il figlio riceve una copia privata dello stato di M. Il solo thread presente nel figlio è la copia di T2.', els: SL.unita525.quadro('g', { m: 'T1', fa: 'lock' }, 2, { x: 10, y: 0, w: 700, h: 50 }) },
      'Il figlio 61 riprende dal ritorno di fork nel solo thread che l’ha chiamata. Si supponga che la copia privata di M conservi l’indicazione «occupato» e che una funzione attenda di trovarla libera. L’attesa può durare indefinitamente. Anche quando T1 rilascia M nel padre, modifica solo la memoria del padre.',
      'Il laboratorio illustra questo rischio con un modello semplificato. In un programma reale POSIX non garantisce il comportamento di una funzione che tenti di acquisire quel mutex nel figlio. Anche con M libero, una prova riuscita non garantisce che l’operazione sia corretta.',
      'Nel figlio di un processo con più thread, fino alla sostituzione del programma si possono chiamare soltanto funzioni classificate come `async-signal-safe`, cioè utilizzabili anche in un gestore asincrono di segnali. Fra queste rientrano `close`, `dup2`, `execve` e `_exit`. La funzione `printf`, per esempio, è esclusa.',
      'Una sequenza tipica consiste nel preparare gli argomenti prima di fork e chiamare execve nel figlio. Se il caricamento riesce scompare la vecchia immagine, compresa la copia privata di M. Se la chiamata restituisce −1, il figlio può terminare con `_exit(127)`. La funzione _exit evita le operazioni di pulizia che exit eseguirebbe sui dati della libreria.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgano lo stato di M quando T2 chiama fork e l’azione successiva del figlio. Durante la simulazione lo stato di M nel padre resta costante.',
      'Si osservi la copia di M dopo il caricamento riuscito, dopo il ritorno di errore e dopo _exit. Nel solo modello di attesa si confrontino i due possibili stati iniziali del mutex.'
    ],
    vedrai: [
      ['thread', 'Il padre', 'I due thread del processo 60 e il loro mutex privato.'],
      ['fork', 'Il figlio', 'Il processo 61, il thread che riprende dopo fork e la copia privata di M.']
    ]
  },
  lab: {
    titolo: 'Un solo thread nel figlio',
    scena: { w: 860, h: 196 },
    atti: ['Il padre', 'La duplicazione', 'L’operazione del figlio'],
    controlli: [
      { id: 'm', tipo: 'scelta', eti: 'Al momento di fork, M è', opzioni: [['T1', 'occupato da T1'], ['lib', 'libero']], valore: 'T1' },
      { id: 'fa', tipo: 'scelta', eti: 'Il figlio', opzioni: [['exec', 'chiama execve, che riesce'], ['exit', 'riceve −1 da execve e chiama _exit(127)'], ['lock', 'attende M nel modello didattico']], valore: 'lock' }
    ],
    nota: 'Nel modello una funzione può proseguire solo se trova libera la copia di M. L’esperimento illustra una possibile attesa, senza eseguire operazioni reali su un mutex ereditato.',
    previsione: {
      domanda: (p) => 'T2 chiama fork ' + (p.m === 'T1' ? 'mentre T1 possiede il mutex privato M' : 'mentre il mutex privato M è libero') + '. ' + (p.fa === 'exec' ? 'Nel figlio execve riesce.' : p.fa === 'exit' ? 'Nel figlio execve restituisce −1 e il ramo di errore chiama _exit(127).' : 'Nel modello il figlio attende che la copia di M sia libera. Solo T1 potrebbe liberarla se fosse occupata.') + ' Qual è l’esito?',
      opzioni: () => [['carica', 'Esegue il nuovo programma'], ['termina', 'Termina con codice 127'], ['bloccato', 'Nel modello resta in attesa di M'], ['prosegue', 'Nel modello trova M libero e prosegue']]
    },
    confronto: (pred, esito) => {
      const N = { carica: 'nuovo programma', termina: 'uscita con codice 127', bloccato: 'attesa di M', prosegue: 'prosecuzione con M libero' };
      const motivo = { bloccato: 'T1 può liberare solo il mutex del padre.', prosegue: 'La copia è libera. Il risultato vale solo per il modello.', carica: 'La nuova immagine sostituisce la vecchia, che conteneva M.', termina: 'Il ramo di errore chiama _exit senza acquisire M.' };
      return 'Previsione: ' + N[pred] + '. Esito: ' + N[esito] + '. ' + (pred === esito ? 'La previsione è corretta. ' : '') + motivo[esito];
    },
    costruisci(p) {
      const U = SL.unita525, passi = [], occ = p.m === 'T1', e = U.esito(p);
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, h: 54 });
      const hud = (f) => {
        const finito = f === 4 && e === 'termina';
        const stato = f < 3 ? '·' : e === 'termina' ? (finito ? 'terminato' : 'errore di execve') : { carica: 'nuovo programma', bloccato: 'in attesa', prosegue: 'prosegue' }[e];
        return [['Thread nel figlio', f === 0 ? '·' : finito ? '0' : '1', 'a'], ['Copia di M', U.copia(p, f)], ['Figlio', stato, 'c']];
      };
      const P = (f, atto, titolo, testo, extra) => passi.push({ atto, titolo, testo, hud: hud(f), els: quadro(f), ...extra });
      P(0, 0, 'Il processo 60', 'T1 e T2 condividono lo spazio di indirizzamento. ' + (occ ? 'T1 ha acquisito M per aggiornare una struttura comune.' : 'Nessuno dei due possiede M.') + ' T2 sta per chiamare fork.', {
        chiedi: { d: 'Quali thread riprenderanno nel figlio appena creato?', o: ['Le copie di T1 e T2', 'La sola copia di T2'], g: 1, no: 'Solo il thread che chiama fork ha una copia nel figlio. Entrambi i thread restano nel padre.' }
      });
      P(1, 1, 'Il processo 61', 'Nel figlio riprende la copia di T2, che riceve zero da fork. Nel processo 60 proseguono entrambi i thread. T2 riceve il PID 61.');
      P(2, 1, 'Il mutex privato', occ ? 'Nel modello la copia di M risulta occupata. T1 è rimasto nel padre e può modificare solo il mutex di quel processo.' : 'Il modello conserva lo stato libero di M anche nel figlio.', { calc: 'copia di M: ' + U.copia(p, 2) });
      if (p.fa === 'exec') {
        P(3, 2, 'Il caricamento riesce', 'Il processo 61 sostituisce la propria immagine con execve. La copia privata di M scompare.', { calc: 'execve riuscita' });
        P(4, 2, 'Il nuovo programma', 'Il nuovo programma ha iniziato l’esecuzione con PID 61. Il codice che gestiva un errore di execve apparteneva al programma precedente.', { esito: ['nuovo programma', ''] });
      } else if (p.fa === 'exit') {
        P(3, 2, 'Il percorso manca', 'La funzione execve restituisce −1 con errno uguale a ENOENT. Nel figlio la copia di T2 riprende nel ramo di errore. La vecchia immagine contiene ancora la copia di M.', { calc: 'execve → −1 · ENOENT' });
        P(4, 2, 'Il figlio termina', 'Il figlio chiama _exit(127) e rilascia lo spazio di indirizzamento. Non ci sono più thread attivi nel figlio. Il padre potrà raccogliere lo stato con waitpid.', { calc: '_exit(127)', esito: ['terminato con 127', ''] });
      } else {
        P(3, 2, 'La richiesta nel modello', occ ? 'La funzione trova occupata la copia di M e attende che si liberi.' : 'La funzione trova libera la copia di M. Nel modello la acquisisce, completa il lavoro e la rilascia.', { calc: occ ? 'attesa di M' : 'M disponibile' });
        P(4, 2, 'I limiti del modello', occ ? 'Il figlio rimane in attesa. Un eventuale rilascio da parte di T1 riguarderebbe la memoria del padre. Questa è una possibile conseguenza di una chiamata fuori dalle garanzie di POSIX.' : 'Nel modello il figlio prosegue. Anche se la copia di M risulta libera, in un programma reale restano valide le restrizioni sulle funzioni ammesse dopo fork.', { esito: [occ ? 'in attesa nel modello' : 'prosegue nel modello', occ ? 'no' : ''] });
      }
      return { passi, esito: e };
    }
  },
  bilancio: {
    regola: [
      'Nel figlio riprende solo la copia del thread che ha chiamato fork. La memoria privata può contenere dati relativi agli altri thread, rimasti nel padre.',
      'Prima di sostituire il programma, il figlio di un processo con più thread deve limitarsi alle funzioni async-signal-safe. Può per esempio chiamare execve e, se questa restituisce −1, terminare con _exit.'
    ],
    errori: [
      ['Attendersi nel figlio tutti i thread del padre.', 'Il figlio ha un solo thread. Gli altri restano nel padre.'],
      ['Chiamare funzioni di libreria qualsiasi nel figlio.', 'Occorre verificare che la funzione sia ammessa in questo intervallo. Una libreria può usare internamente un mutex.'],
      ['Considerare sufficiente una prova riuscita.', 'Una prova con M libero lascia inesplorato il caso in cui T1 sta modificando la struttura.']
    ],
    saFare: ['Indicare quale thread riprende nel figlio.', 'Spiegare per quale ragione un mutex ereditato può restare occupato indefinitamente.', 'Riconoscere le azioni sicure fra fork ed execve.'],
    esercizi: [
      { d: 'Un processo ha 5 thread. Uno di essi chiama fork. Quanti thread ha il figlio appena creato?', segnaposto: 'Un numero', giuste: ['1', 'uno'],
        ok: 'fork duplica soltanto il thread che l’ha chiamata.',
        diagnosi: [
          { se: ['5', 'cinque'], msg: 'I cinque thread rimangono nel padre. Soltanto il chiamante ha una copia nel figlio.' },
          { se: ['4', 'quattro'], msg: 'Nel figlio è presente la copia del chiamante, e gli altri quattro mancano.' },
          { se: ['0', 'zero'], msg: 'Un flusso è necessariamente presente: la copia del thread che ha chiamato fork.' }
        ],
        altro: 'Il numero è diverso. Si consideri il thread che ha eseguito fork.',
        indizi: ['fork è stata chiamata da un thread.', 'Soltanto tale thread è duplicato.', 'Il figlio ha 1 thread.'],
        svolgimento: ['Thread del padre: 5.', 'Thread duplicati: quello che chiama fork.', 'Thread del figlio: 1.'] },
      { d: 'Nel figlio di un processo con più thread, un mutex privato risulta occupato da un thread che nel figlio non esiste. Il figlio chiama immediatamente execve, e il caricamento riesce. Il mutex causa problemi?', guida: 'Si scelga la risposta.', o: [
        { t: 'No, l’immagine precedente, con il mutex, è eliminata', ok: true, fb: 'Il nuovo programma ha inizio con una memoria nuova.' },
        { t: 'Sì, il nuovo programma lo trova ancora occupato', fb: 'Il nuovo programma ha un’altra immagine. La copia privata del mutex apparteneva alla vecchia immagine.' },
        { t: 'Sì, execve deve prima acquisirlo', fb: 'Il caricamento non richiede al figlio di acquisire il mutex privato.' }] },
      { d: 'Un programma con più thread chiama fork. Nel figlio una funzione di libreria viene eseguita prima di execve. Tutte le prove riescono. Bastano per stabilire che questa chiamata è ammessa?', guida: 'Si scelga la risposta.', o: [
        { t: 'No, occorre verificare che la funzione sia async-signal-safe', ok: true, fb: 'Le prove possono aver incontrato solo casi con un mutex libero. La classificazione della funzione si verifica nella documentazione.' },
        { t: 'Sì, se funziona nelle prove, funziona sempre', fb: 'Le prove non determinano l’istante in cui gli altri thread acquisiscono i mutex.' },
        { t: 'Sì, la libreria rilascia i mutex durante fork', fb: 'Il rilascio automatico di tutti i mutex privati non è una proprietà di fork.' }] }
    ],
    sfida: ['cslez5_2_02_process_control', 'Risorse ereditate e copia su scrittura']
  }
});
