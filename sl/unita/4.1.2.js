'use strict';
SL.registra('4.1.2', {
  titolo: 'Interrupt, fault, trap e abort',
  obiettivo: 'Obiettivo: distinguere interrupt, fault, trap e abort e stabilire se l’indirizzo salvato permette di riprendere il programma.',
  concetti: [['interrupt', 'Dall’esterno oppure dall’istruzione'], ['lente', 'Durante oppure dopo'], ['conflitto', 'L’assenza di ripresa']],
  filigrana: ['interrupt', 'conflitto', 'lente'],
  richiami: {
    carte: [
      { sim: 'gate', da: 'Dall’unità 4.1.1', t: 'Il gestore', d: 'Il kernel esegue il codice che tratta l’evento. Se è possibile riprendere il programma, il punto di partenza dipende dal lavoro già completato.' },
      { sim: 'interrupt', da: 'Dall’unità 4.1.1', t: 'Due riprese diverse', d: 'Negli esempi, dopo la richiesta del timer si prosegue con l’istruzione seguente. Dopo aver reso disponibile la pagina si ripete la lettura.' },
      { sim: 'conflitto', da: 'Dall’unità 2.2.3', t: 'L’eccezione del processore', d: 'Evento provocato da un’istruzione, come la divisione per zero, che trasferisce il controllo al sistema operativo.' }
    ],
    domanda: { d: 'Il processore accetta un interrupt del timer appena conclusa una somma di 4 byte che inizia a 0x2040. Quale indirizzo è salvato?', o: [
      { t: '0x2044', ok: true, fb: 'L’istruzione è completata, e il programma riprende dalla seguente.' },
      { t: '0x2040', fb: 'Questo indirizzo sarebbe salvato se l’istruzione fosse rimasta incompiuta, come dopo una pagina assente.' },
      { t: '0x2041', fb: 'L’istruzione occupa 4 byte, e la seguente ha inizio dopo l’ultimo.' }
    ] }
  },
  idea: {
    titolo: 'Quattro classi di eventi',
    termini: ['fault', 'trap', 'breakpoint', 'abort'],
    testo: [
      'Il timer può scadere durante qualunque istruzione. Il suo interrupt è asincrono rispetto al programma. Un’istruzione `div` con divisore zero provoca invece un’[[eccezione del processore|eccezione]] sincrona. Per interpretare l’indirizzo salvato occorre distinguere tre classi di eccezioni.',
      'In caso di [[fault]] il processore salva l’indirizzo dell’istruzione che lo ha causato. Una lettura può ripartire quando il kernel rende disponibile la pagina. La divisione intera per zero genera il fault #DE. Nel laboratorio 17 della dispensa Linux invia al processo il segnale `SIGFPE`. Con l’azione predefinita il processo termina, anche se il processore ha salvato l’indirizzo di `div`.',
      'Una [[trap]] si segnala dopo il completamento dell’istruzione. Per esempio, `int3` crea un [[breakpoint]], un punto di arresto che consente di esaminare il programma. La codifica di `int3` occupa un byte. Se l’istruzione inizia a 0x1010, il processore salva 0x1011. Il programma di diagnosi può poi modificare il punto di ripresa.',
      { fig: 'scena', w: 720, h: 196, titolo: 'Le quattro classi a confronto', nota: 'L’istruzione ha inizio a 0x1010. Negli esempi il caricamento e la somma occupano 4 byte, int3 ne occupa 1.', els: (() => {
        const el = SL.el, els = [], col = ['origine', 'momento', 'indirizzo salvato'], righe = [['interrupt', ['timer', 'fra istruzioni', '0x1014'], 'on'], ['fault', ['l’istruzione', 'durante', '0x1010'], 'att'], ['trap', ['l’istruzione', 'dopo', '0x1011'], 'on'], ['abort', ['un guasto', 'punto incerto', 'non affidabile'], 'err']];
        col.forEach((c, k) => els.push(el.nota('gh' + k, 136 + k * 196, 0, c, 'mono minuta')));
        righe.forEach((r, j) => { els.push(el.nota('gn' + j, 10, 34 + j * 40, r[0], 'mono minuta', r[2] === 'on' ? '' : r[2])); r[1].forEach((v, k) => els.push(el.cella('gc' + j + '_' + k, 130 + k * 196, 26 + j * 40, 184, 30, v, r[2], { piccola: true, cls: 'minuta' }))); });
        return els; })() },
      'Un [[abort]] può segnalare un guasto tanto grave da compromettere lo stato del processore. Il valore salvato potrebbe non identificare l’istruzione responsabile. Nell’esempio il programma si arresta.',
      'Per stabilire dove riprendere si segue il flusso di esecuzione. Dopo un salto completato e preso, un interrupt salva l’indirizzo di destinazione del salto. La somma fra indirizzo iniziale e lunghezza vale per le istruzioni che proseguono in sequenza.'
    ]
  },
  esperimento: {
    faremo: [
      'I controlli selezionano uno dei quattro eventi e l’indirizzo dell’istruzione centrale. Le istruzioni circostanti restano le stesse.',
      'Si confrontino il punto di arresto prodotto da `int3` e la lettura da una pagina assente. Nel caso del guasto grave si verifichi se esiste un indirizzo di ripresa affidabile.'
    ],
    vedrai: [
      ['puntatore', 'Il programma', 'L’istruzione centrale e la sua lunghezza dipendono dall’evento scelto.'],
      ['interrupt', 'L’evento', 'La scena associa all’evento il gestore e il valore salvato.'],
      ['lente', 'La classe e la ripresa', 'L’ultima riga specifica se e da dove può riprendere il programma.']
    ]
  },
  lab: {
    titolo: 'Quattro eventi e il significato di RIP',
    scena: { w: 860, h: 276 },
    atti: ['L’istruzione', 'La classe', 'L’indirizzo salvato', 'La ripresa'],
    controlli: [
      { id: 'evento', tipo: 'scelta', eti: 'Evento', opzioni: [['bp', 'breakpoint (int3)'], ['pf', 'pagina assente'], ['irq', 'interrupt del timer'], ['abort', 'guasto grave']], valore: 'bp' },
      { id: 'pc', tipo: 'scelta', eti: 'Indirizzo dell’istruzione', opzioni: [[0x1010, '0x1010'], [0x2040, '0x2040'], [0x40F8, '0x40F8']], valore: 0x1010 }
    ],
    nota: 'Si considera il valore salvato dalla CPU. Nei tre casi con ripresa il gestore lascia invariato quel valore e il programma prosegue.',
    previsione: {
      domanda: (p) => { const e = SL.kern.EVENTI[p.evento]; return 'L’istruzione `' + e.ist + '` inizia a ' + SL.kern.H(p.pc) + ' e occupa ' + (e.lung === 1 ? 'un byte' : e.lung + ' byte') + '. ' + ({ irq: 'La CPU accetta la richiesta del timer subito dopo la somma.', pf: 'La pagina del dato risulta assente.', bp: 'L’istruzione genera un breakpoint.', abort: 'Un guasto grave compromette lo stato del processore.' })[p.evento] + ' Quale indirizzo di ripresa può indicare il processore in modo affidabile?'; },
      opzioni: (p) => [[p.pc, SL.kern.H(p.pc) + ', la medesima istruzione'], [p.pc + 1, SL.kern.H(p.pc + 1)], [p.pc + 4, SL.kern.H(p.pc + 4)], ['nessuna', 'Nessuno affidabile']]
    },
    confronto: (pred, esito, p) => { const nome = v => v === 'nessuna' ? 'nessun indirizzo affidabile' : SL.kern.H(v); return (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + nome(pred) + '.') + ' Esito: ' + nome(esito) + '. ' + ({ bp: '`int3` occupa un byte ed è stata completata.', pf: 'La lettura va ripetuta.', irq: 'La CPU ha completato la somma di quattro byte.', abort: 'Lo stato del processore è compromesso.' })[p.evento]; },
    costruisci(p) {
      const K = SL.kern, H = K.H, passi = [], pc = p.pc, e = K.EVENTI[p.evento], r = K.ripresa(p.evento, pc), valido = r !== 'nessuna', R = valido ? H(r) : 'non affidabile';
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'PROGRAMMA IN MODO UTENTE', 'mono')].concat(K.flusso('q', p.evento, pc, f, { x: 20, y: 24, w: 264, gap: 14, h: 62, classe: true }));
      const hud = (f) => [['Evento', e.nome, 'a'], ['Classe', f >= 1 ? e.classe : '·'], ['Indirizzo salvato', f >= 2 ? R : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'L’istruzione in esame', 'All’indirizzo ' + H(pc) + ' si trova `' + e.ist + '`. Occupa ' + (e.lung === 1 ? 'un byte' : e.lung + ' byte') + ' e l’istruzione successiva in memoria inizia a ' + H(pc + e.lung) + '.',
        { chiedi: { d: 'Qual è l’origine dell’evento «' + e.nome + '»?', o: ['Una richiesta del timer', 'L’istruzione in esecuzione', 'Un guasto grave del processore'], g: p.evento === 'irq' ? 0 : p.evento === 'abort' ? 2 : 1, no: p.evento === 'irq' ? 'La scadenza del timer è indipendente dalla somma.' : p.evento === 'abort' ? 'In questo caso un guasto ha compromesso lo stato della CPU.' : 'La causa è nell’esecuzione di `' + e.ist + '`.' } });
      P(1, 1, 'La classe', ({ bp: 'Il processore segnala la trap dopo aver completato `int3`.', pf: 'L’accesso alla pagina assente genera un fault prima che la lettura modifichi RAX.', irq: 'La CPU accetta l’interrupt del timer al termine della somma.', abort: 'Il guasto compromette lo stato della CPU. Il caso rappresentato è un abort.' })[p.evento], { calc: 'classe: ' + e.classe });
      P(2, 2, 'L’indirizzo salvato', valido ? (e.classe === 'fault' ? 'La lettura non è terminata. Il processore salva il suo indirizzo, ' + R + '.' : 'L’istruzione è completa. Il processore salva l’indirizzo successivo, ' + H(pc) + ' + ' + e.lung + ' = ' + R + '.') : 'Il guasto impedisce di individuare un punto sicuro da cui proseguire.', { calc: 'indirizzo salvato: ' + R });
      P(3, 2, 'Il gestore', ({ bp: 'Il kernel segnala l’arresto al programma di diagnosi. Nell’esempio si prosegue senza modificare il RIP salvato.', pf: 'Il kernel rende disponibile la pagina e permette di ripetere la lettura.', irq: 'Il kernel registra la scadenza e lascia proseguire lo stesso programma.', abort: 'Il kernel interrompe l’esecuzione del programma interessato dal guasto.' })[p.evento], { calc: 'gestore in esecuzione' });
      P(4, 3, valido ? 'La ripresa' : 'Nessuna ripresa', valido ? 'Il programma riprende a ' + R + (e.classe === 'fault' ? ' e ripete la lettura, che ora può riuscire.' : ', subito dopo `' + e.ist + '`.') : 'L’indirizzo ' + H(pc + e.lung) + ' identifica il byte successivo alla somma in memoria. Questa informazione da sola non rende possibile la ripresa.', { calc: valido ? 'RIP = ' + R : 'ripresa non garantita', esito: [valido ? 'RIP = ' + R : 'ripresa non garantita', valido ? 'si' : 'no'] });
      return { passi, esito: r };
    }
  },
  bilancio: {
    regola: [
      'L’interrupt del timer nasce indipendentemente dal programma. Il fault della lettura e la trap di `int3` dipendono dall’istruzione eseguita.',
      'Per il fault si salva l’indirizzo dell’istruzione da ripetere. Per la trap e l’interrupt si salva il punto da cui proseguire. Con un abort la ripresa può essere impossibile.'
    ],
    errori: [
      ['Trattare una trap come un fault.', 'Dopo `int3` il processore salva l’indirizzo del byte seguente. Rieseguire `int3` produrrebbe un’altra trap.'],
      ['Impiegare sempre 4 byte per individuare la seguente.', 'La lunghezza dipende dall’istruzione. `int3` occupa un solo byte.'],
      ['Dedurre dall’indirizzo salvato che la ripresa sia sempre possibile.', 'Un guasto grave può rendere inaffidabili sia i dati sia il punto di ripresa.']
    ],
    saFare: ['Classificare un evento in una delle quattro classi.', 'Indicare se l’istruzione è stata completata.', 'Calcolare l’indirizzo salvato per la ripresa.'],
    esercizi: [
      { d: 'Un programma di diagnosi inserisce `int3`, lunga un byte, all’indirizzo 0x5020. Quale indirizzo è salvato quando il programma la esegue? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste: ['5021', '0x5021', '5021h'],
        ok: 'Una trap è segnalata dopo l’istruzione: 0x5020 + 1 = 0x5021.',
        diagnosi: [
          { se: ['5020', '0x5020', '5020h'], msg: 'Ciò varrebbe per un fault. Una trap è segnalata a istruzione terminata.' },
          { se: ['5024', '0x5024', '5024h'], msg: '`int3` occupa un solo byte.' }
        ],
        altro: 'Si considerino il completamento di `int3` e la sua lunghezza di un byte.',
        indizi: ['`int3` provoca una trap.', 'Una trap è segnalata dopo l’istruzione.', '0x5020 + 1.'],
        svolgimento: ['Classe: trap.', 'Lunghezza di `int3`: 1 byte.', 'Indirizzo salvato: 0x5021.'] },
      { d: 'Un’istruzione `div` divide per zero. A quale classe appartiene l’evento?', guida: 'Si scelga la risposta.', o: [
        { t: 'Fault', ok: true, fb: 'L’errore è rilevato durante l’istruzione, prima che produca un risultato. L’indirizzo salvato è quello della `div`.' },
        { t: 'Trap', fb: 'Una trap è segnalata dopo il termine dell’istruzione. In questo caso la divisione non può produrre alcun risultato.' },
        { t: 'Interrupt', fb: 'Un interrupt proviene dall’esterno. In questo caso la causa è l’istruzione stessa.' },
        { t: 'Abort', fb: 'L’hardware funziona correttamente, e lo stato del programma è integro. L’errore risiede nei dati del programma.' }] },
      { d: 'Il controller della tastiera invia al processore una richiesta quando si preme un tasto. A quale classe appartiene l’evento?', guida: 'Si scelga la risposta.', o: [
        { t: 'Interrupt', ok: true, fb: 'La richiesta proviene da una periferica, in un istante estraneo all’attività del programma.' },
        { t: 'Fault', fb: 'Un fault deriva da un’istruzione che non riesce a completarsi. La tastiera è esterna al programma.' },
        { t: 'Trap', fb: 'Una trap è provocata da un’istruzione del programma. La tastiera è esterna.' }] }
    ],
    sfida: ['cslez4_1_02_exceptions_02', 'Classificare fault, trap e interrupt']
  }
});
