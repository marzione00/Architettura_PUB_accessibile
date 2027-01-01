'use strict';
SL.unita574 = (() => {
  // A: X += 5, poi Y += 5. B: Y += 7, poi X += 7. Valori iniziali X 10, Y 20.
  const X0 = 10, Y0 = 20, DA = 5, DB = 7;
  const ripristino = (p) => (p.vittima === 'A' ? X0 : Y0);
  const traccia = (p) => {
    const vA = p.vittima === 'A', V = p.vittima, S_ = vA ? 'B' : 'A', riprova = p.dopo === 'riprova', T = [];
    const S = (atto, titolo, testo, s, extra) => T.push(Object.assign({ atto, titolo, testo, X: X0 + DA, Y: Y0 + DB, lx: 'A', ly: 'B', A: 'ha X · attende Y', B: 'ha Y · attende X', logA: 'X era ' + X0, logB: 'Y era ' + Y0, att: 2, acc: '' }, s, extra ? { extra } : {}));
    S(0, 'Le prime scritture', 'A prende il lock X, annota nel log che X vale 10 e porta X a 15. B prende il lock Y, annota che Y vale 20 e porta Y a 27. I lock sono esclusivi e restano acquisiti fino alla conferma o al termine del ripristino.', { A: 'ha X · attiva', B: 'ha Y · attiva', att: 0 }, { calc: 'X = 15 · Y = 27' });
    S(0, 'Le richieste reciproche', 'Per aggiungere 5 anche a Y, A chiede il lock di B. Per aggiungere 7 anche a X, B chiede il lock di A. Le due richieste restano in attesa senza scadenza.', { acc: 'AB' }, { calc: 'A attende B · B attende A' });
    S(1, 'Un ciclo fra due transazioni', 'Il gestore controlla le attese e trova il ciclo A → B → A. La transazione scelta per l’annullamento è ' + V + '.', { acc: V }, { calc: 'vittima: ' + V, chiedi: { d: 'Si può assegnare subito il lock ' + (vA ? 'X' : 'Y') + ' a ' + S_ + '?', o: ['No, il dato contiene una modifica ancora da annullare', 'Sì, basta interrompere il ciclo'], g: 0, no: 'Se il gestore passasse subito il lock a ' + S_ + ', questa transazione userebbe un valore che deve ancora essere ripristinato.' } });
    const attesa = { [V]: vA ? 'ha X · in annullamento' : 'ha Y · in annullamento', att: 1, attesa: S_ + ' attende ' + V, acc: V };
    S(2, 'Ritiro della richiesta di ' + V, 'Il gestore ritira la richiesta di ' + V + ' per il lock ' + (vA ? 'Y' : 'X') + '. Il ciclo si spezza, ma ' + S_ + ' deve ancora attendere. Il lock sul dato da ripristinare resta a ' + V + '.', attesa, { calc: attesa.attesa });
    const ripristinato = vA ? { X: X0, logA: 'applicato', acc: 'xA' } : { Y: Y0, logB: 'applicato', acc: 'yB' };
    S(2, 'Ripristino sotto protezione', 'Il gestore legge il log di ' + V + '. ' + (vA ? 'La voce «X era 10» permette di riportare X da 15 a 10. Y resta a 27.' : 'La voce «Y era 20» permette di riportare Y da 27 a 20. X resta a 15.'), { ...attesa, ...ripristinato }, { calc: vA ? 'X 15 → 10' : 'Y 27 → 20' });
    const entrambi = { ...ripristinato, lx: S_, ly: S_, [V]: 'annullata', [S_]: 'ha X e Y', ['log' + V]: 'chiuso', att: 0, acc: (vA ? 'x' : 'y') + S_ };
    S(2, 'Passaggio del lock a ' + S_, 'Ora il gestore libera il lock ' + (vA ? 'X' : 'Y') + ' e lo assegna a ' + S_ + '. La transazione può eseguire la seconda scrittura a partire dal valore ripristinato.', entrambi, { calc: 'attese: nessuna' });
    const x1 = vA ? X0 + DB : X0 + DA, y1 = vA ? Y0 + DB : Y0 + DA;
    S(3, 'La seconda scrittura di ' + S_, vA ? 'B annota nel log che X vale 10 e aggiunge 7 a X. Aveva già aggiornato Y.' : 'La transazione A annota nel log che Y vale 20 e aggiunge 5 a Y. Aveva già aggiornato X.', { ...entrambi, X: x1, Y: y1, ['log' + S_]: vA ? 'Y era 20 · X era 10' : 'X era 10 · Y era 20' }, { calc: vA ? 'X = 10 + 7 = 17' : 'Y = 20 + 5 = 25' });
    const fine = { X: x1, Y: y1, lx: '', ly: '', att: 0, [V]: 'annullata', [S_]: 'ha completato', logA: 'chiuso', logB: 'chiuso' };
    S(3, 'Conferma di ' + S_, 'La transazione ' + S_ + ' conferma entrambe le modifiche e libera i due lock. ' + (riprova ? 'La transazione annullata può ricominciare.' : 'La transazione annullata non verrà ripetuta.'), fine, { calc: 'X = ' + x1 + ' · Y = ' + y1 });
    const xf = riprova ? X0 + DA + DB : x1, yf = riprova ? Y0 + DA + DB : y1;
    if (riprova) {
      const diNuovo = { ...fine, X: xf, Y: yf, lx: V, ly: V, [V]: 'ha X e Y', ['log' + V]: vA ? 'X era 17 · Y era 27' : 'Y era 25 · X era 15', acc: 'xy' + V };
      S(3, 'Nuovo tentativo di ' + V, 'La transazione ' + V + ' riparte dall’inizio. Per ogni dato acquisisce il lock, registra il valore appena confermato da ' + S_ + ' e ' + (vA ? 'aggiunge 5, prima a X e poi a Y.' : 'aggiunge 7, prima a Y e poi a X.'), diNuovo, { calc: 'X = ' + xf + ' · Y = ' + yf });
    }
    const conclusione = riprova ? 'La transazione ' + V + ' conferma e rilascia i lock. Ognuna delle due transazioni ha contribuito una sola volta ai valori finali.' : 'Sui dati resta il solo contributo di ' + S_ + '.';
    S(4, 'Valori ripristinati e valori finali', conclusione + ' Subito dopo il rollback ' + (vA ? 'X valeva 10' : 'Y valeva 20') + '. Dopo le scritture successive X vale ' + xf + ' e Y vale ' + yf + '.', { ...fine, X: xf, Y: yf, [V]: riprova ? 'ha completato' : 'abbandonata' }, { esito: ['dopo il rollback · ' + (vA ? 'X' : 'Y') + ' = ' + ripristino(p), ''] });
    return T;
  };
  const quadro = (pre, s, o) => {
    const el = SL.el, w2 = (o.w - 10) / 2, w3 = (o.w - 20) / 3, a = (c) => s.acc.indexOf(c) >= 0, st = (c, rosso) => (rosso ? 'err' : a(c) ? 'att' : 'on');
    return [
      el.box(pre + 'x', o.x, o.y, w2, 54, 'dato X · lock ' + (s.lx ? 'di ' + s.lx : 'libero'), String(s.X), st('x', false), { cls: 'stretta' }),
      el.box(pre + 'y', o.x + w2 + 10, o.y, w2, 54, 'dato Y · lock ' + (s.ly ? 'di ' + s.ly : 'libero'), String(s.Y), st('y', false), { cls: 'stretta' }),
      el.box(pre + 'A', o.x, o.y + 64, w2, 54, 'transazione A', s.A, st('A', s.att === 2 && !a('A')), { cls: 'stretta' }),
      el.box(pre + 'B', o.x + w2 + 10, o.y + 64, w2, 54, 'transazione B', s.B, st('B', s.att === 2 && !a('B')), { cls: 'stretta' }),
      el.box(pre + 'la', o.x, o.y + 128, w3, 54, 'log di A', s.logA, s.logA === 'applicato' ? 'att' : s.logA.indexOf('era') >= 0 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'lb', o.x + w3 + 10, o.y + 128, w3, 54, 'log di B', s.logB, s.logB === 'applicato' ? 'att' : s.logB.indexOf('era') >= 0 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'w', o.x + 2 * (w3 + 10), o.y + 128, w3, 54, 'attese', s.att === 2 ? 'ciclo fra A e B' : s.attesa || 'nessuna', s.att === 2 ? 'err' : '', { cls: 'stretta' })
    ];
  };
  return { ripristino, traccia, quadro };
})();
SL.registra('5.7.4', {
  titolo: 'Rilevamento e recupero',
  obiettivo: 'Obiettivo: ricostruire il ciclo delle attese e seguire l’annullamento di una transazione fino al rilascio dei lock e all’eventuale nuovo tentativo.',
  concetti: [['lente', 'La ricerca di un ciclo fra le attese'], ['journal', 'Un log per il ripristino'], ['riproduci', 'Annullamento, rilascio, nuovo tentativo']],
  filigrana: ['lente', 'journal', 'stallo'],
  richiami: {
    carte: [
      { sim: 'stallo', da: 'Dall’unità 5.7.1', t: 'Il ciclo', d: 'Per lock esclusivi a istanza singola un ciclo di richieste bloccanti senza scadenza né revoca basta a riconoscere un deadlock.' },
      { sim: 'scudo', da: 'Dall’unità 5.7.2', t: 'Senza prelazione', d: 'Se il lock non è revocabile, chi lo richiede deve attendere che il possessore lo liberi.' },
      { sim: 'lucchetto', da: 'Dall’unità 5.5.2', t: 'La sezione critica', d: 'Durante una modifica in corso, i dati protetti possono essere incoerenti.' }
    ],
    domanda: { d: 'Prima di proseguire: un thread possiede un lock e ha modificato metà dei dati protetti. Il sistema gli sottrae il lock e lo assegna a un altro thread. Che cosa trova il secondo thread?', o: [
      { t: 'Dati con una modifica incompleta, eventualmente incoerenti', ok: true, fb: 'Il lock aveva la funzione di nascondere quello stato intermedio.' },
      { t: 'I dati precedenti alla modifica', fb: 'Nessuna operazione ha annullato la parte di modifica già eseguita.' },
      { t: 'I dati a modifica completata', fb: 'Il primo thread è stato interrotto prima del termine.' }
    ] }
  },
  idea: {
    titolo: 'Come riprendere il lavoro dopo un blocco',
    termini: ['rilevamento del deadlock', 'transazione sui dati', 'rollback'],
    testo: [
      'Quando un blocco è raro e costa poco ripetere il lavoro perso, può convenire intervenire solo se si verifica. Al costo della prevenzione o dell’evitamento si sostituiscono quelli dei controlli e degli eventuali recuperi. Una quarta possibilità è ignorare il rischio. In tal caso, se si forma un deadlock, può essere necessario un intervento manuale con perdita di lavoro.',
      'Per il [[rilevamento del deadlock]] il gestore può esaminare le attese a intervalli regolari o quando una richiesta si blocca. Con lock esclusivi senza revoca né scadenza, una freccia da A a B significa che A attende un lock di B. Se le frecce formano un ciclo, nessuno dei partecipanti può proseguire da solo. Con più istanze equivalenti bisogna anche verificare se altri processi possano liberarne, come nell’unità 5.7.1.',
      'Per esempio, la transazione A deve aumentare di 5 sia X sia Y. Quando si blocca, ha già scritto il nuovo valore di X. Se B ricevesse subito il lock su X, potrebbe basare i propri calcoli su un aggiornamento che verrà annullato.',
      'Una [[transazione sui dati|transazione]] rende atomico l’insieme delle modifiche, che vengono confermate o annullate in blocco. Sul bus dell’unità 4.4.1 la stessa parola indicava uno scambio fra dispositivi. Qui il gestore conserva in un log il valore precedente a ogni scrittura. Per eseguire il [[rollback]] ripercorre il log a ritroso, così anche un dato modificato più volte torna al valore iniziale. Il ripristino avviene sotto la protezione dei lock e riguarda solo gli effetti registrati e reversibili. Un messaggio già consegnato all’esterno, per esempio, richiederebbe un altro rimedio.',
      { fig: 'scena', w: 720, h: 190, titolo: 'Due transazioni in ciclo, con i loro log', nota: 'Ogni log conserva il valore precedente del dato modificato, necessario per annullare la transazione.', els: SL.unita574.quadro('g', SL.unita574.traccia({ vittima: 'A', dopo: 'riprova' })[1], { x: 10, y: 4, w: 700 }) },
      'Il gestore sceglie una transazione del ciclo, detta vittima. In questo modello ne ritira la richiesta, ne annulla le modifiche e solo allora libera i lock. Le transazioni rimaste possono proseguire se dispongono delle risorse necessarie. Il gestore può tener conto del lavoro da rifare e del numero di tentativi già falliti. Scegliere sempre la vittima meno costosa rischia di escludere indefinitamente la stessa transazione.'
    ]
  },
  esperimento: {
    faremo: [
      'A aggiorna prima X e poi Y. B procede nell’ordine opposto. Si sceglie quale transazione annullare quando ciascuna attende la seconda risorsa e se ripeterla dopo la conferma dell’altra.',
      'Si osservi quando scompare il ciclo e quanto deve ancora aspettare la transazione rimasta. Si confronti il valore subito dopo il rollback con quello alla fine dell’esperimento.'
    ],
    vedrai: [
      ['memory', 'I dati e i loro lock', 'Accanto a ogni dato compare il proprietario del lock che lo protegge.'],
      ['thread', 'Le transazioni', 'Al centro: lo stato di A e di B.'],
      ['journal', 'I log e le attese', 'In basso: le voci del log e le richieste ancora in attesa.']
    ]
  },
  lab: {
    titolo: 'La risoluzione di un ciclo con un rollback',
    scena: { w: 860, h: 194 },
    atti: ['Lo stallo', 'Il rilevamento', 'Il rollback', 'La ripresa', 'L’esito'],
    controlli: [
      { id: 'vittima', tipo: 'scelta', eti: 'Transazione da annullare', opzioni: [['A', 'A'], ['B', 'B']], valore: 'A' },
      { id: 'dopo', tipo: 'scelta', eti: 'Dopo il rollback', opzioni: [['riprova', 'ripeti la transazione annullata'], ['lascia', 'abbandona la transazione annullata']], valore: 'riprova' }
    ],
    nota: 'La transazione A aggiunge 5 prima a X e poi a Y. La transazione B aggiunge 7 prima a Y e poi a X. I lock sono esclusivi.',
    previsione: {
      domanda: (p) => 'A ha portato X da 10 a 15 e B ha portato Y da 20 a 27. In seguito A e B si sono bloccate a vicenda. Il gestore annulla ' + p.vittima + ' con un rollback. Quanto vale ' + (p.vittima === 'A' ? 'X' : 'Y') + ' subito dopo il ripristino, prima di ogni altra scrittura?',
      opzioni: (p) => (p.vittima === 'A' ? [10, 15, 0] : [20, 27, 0]).map((v) => [v, String(v)])
    },
    confronto: (pred, esito, p) => 'Previsione: ' + pred + '. Subito dopo il rollback ' + (p.vittima === 'A' ? 'X' : 'Y') + ' vale ' + esito + '. ' + (pred === esito ? 'Il log riporta proprio questo valore.' : pred === 0 ? 'Un azzeramento cancellerebbe anche il valore precedente.' : 'La scrittura della vittima viene annullata. Il gestore recupera il valore precedente dal log.'),
    costruisci(p) {
      const U = SL.unita574, T = U.traccia(p);
      const passi = T.map((s) => Object.assign({ atto: s.atto, titolo: s.titolo, testo: s.testo, hud: [['Dato X', String(s.X), 'a'], ['Dato Y', String(s.Y), 'c'], ['Attese', s.att === 2 ? 'in ciclo' : s.attesa || 'nessuna']], els: U.quadro('b', s, { x: 20, y: 4, w: 820 }) }, s.extra || {}));
      return { passi, esito: U.ripristino(p) };
    }
  },
  bilancio: {
    regola: [
      'Con lock esclusivi, richieste bloccanti senza scadenza e nessuna revoca, un ciclo nelle attese effettive rivela un deadlock.',
      'Il gestore ritira la richiesta della vittima, ripristina i dati protetti e poi libera i lock. Un eventuale nuovo tentativo riparte dai valori confermati nel frattempo.'
    ],
    errori: [
      ['Liberare il lock prima di ripristinare i dati.', 'Gli altri thread osserverebbero una modifica incompleta.'],
      ['Selezionare sempre la medesima vittima.', 'Quella transazione sarebbe annullata a ogni tentativo: una starvation.'],
      ['Ritenere che il rollback azzeri i dati.', 'Il rollback ripristina i valori precedenti, annotati nel log.']
    ],
    saFare: ['Riconoscere un ciclo fra le attese in corso.', 'Ricostruire i dati dopo un rollback per mezzo del log.', 'Seguire la ripresa delle transazioni residue.'],
    esercizi: [
      { d: 'Per quale ragione, nell’esperimento, è insufficiente sottrarre il lock a una delle due transazioni?', guida: 'Si scelga la risposta.', o: [
        { t: 'I dati protetti da quel lock contengono una modifica incompleta', ok: true, fb: 'Il gestore ripristina il valore precedente prima di assegnare il lock all’altra transazione.' },
        { t: 'Il gestore non può mai intervenire sui lock delle transazioni', fb: 'Il gestore può liberarlo. Il problema è lo stato dei dati.' },
        { t: 'L’altra transazione rifiuterebbe il lock', fb: 'L’altra transazione lo attende.' }] },
      { d: 'Una transazione mantiene i lock esclusivi sui tre dati che ha modificato. Ha portato P da 4 a 9, Q da 7 a 2, R da 1 a 6. È selezionata come vittima. Quanto vale Q dopo il rollback?', segnaposto: 'Un numero', giuste: ['7', 'sette'],
        ok: 'Il rollback ripristina in Q il valore annotato nel log: 7.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'Due è il valore scritto dalla transazione. Il rollback lo annulla.' },
          { se: ['0', 'zero'], msg: 'Il rollback ripristina il valore precedente, annotato nel log.' },
          { se: ['4', 'quattro', '1', 'uno'], msg: 'Quello è il valore precedente di un altro dato. Va considerata la riga di Q.' }
        ],
        altro: 'Per annullare la modifica di Q da 7 a 2 serve il valore registrato nel log prima della scrittura.',
        indizi: ['Il log annota il valore precedente di ogni dato modificato.', 'Per Q il log indica il valore 7.', 'Dopo il rollback Q vale 7.'],
        svolgimento: ['Log: P era 4, Q era 7, R era 1.', 'Il gestore ripristina R, poi Q e infine P.', 'Q = 7.'] },
      { d: 'Quattro transazioni attendono lock esclusivi senza scadenza né revoca. T1 attende T2, T2 attende T3, T3 e T4 attendono T1. Ottenuto il lock richiesto, ciascuna termina e libera i suoi lock. Non ci sono altre richieste. Qual è il numero minimo di transazioni da annullare affinché nessuna resti bloccata indefinitamente?', segnaposto: 'Un numero', giuste: ['1', 'una', 'uno'],
        ok: 'Basta annullare una delle tre transazioni del ciclo. Anche T4 potrà proseguire quando si libererà il lock che attende.',
        diagnosi: [
          { se: ['3', 'tre'], msg: 'Per interrompere un ciclo è sufficiente rimuovere uno dei suoi elementi.' },
          { se: ['2', 'due'], msg: 'T4 è esterna al ciclo e può proseguire dopo il rilascio del lock che attende.' },
          { se: ['4', 'quattro'], msg: 'Il ciclo è uno solo, ed è sufficiente interromperlo in un punto.' }
        ],
        altro: 'Si elimini T1 dal grafo e si verifichi se rimane un ciclo fra le altre transazioni.',
        indizi: ['Il ciclo è T1, T2, T3.', 'T4 attende una transazione del ciclo, senza farne parte.', 'Un ciclo si interrompe con l’annullamento di una sola transazione.'],
        svolgimento: ['Il ciclo T1 → T2 → T3 → T1 richiede un intervento.', 'Annullando T1, si rendono disponibili i suoi lock. T3 e T4 possono terminare, eventualmente una dopo l’altra. T2 può terminare dopo T3.', 'Una vittima è necessaria e sufficiente.'] }
    ]
  }
});
