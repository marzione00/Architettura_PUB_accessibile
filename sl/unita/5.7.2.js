'use strict';
SL.unita572 = (() => {
  const ESCLUSA = { nessuna: 'nessuna', ranghi: 'circolare', insieme: 'possesso', cede: 'possesso', revoca: 'prelazione' };
  const NOME = { nessuna: 'nessuna', circolare: 'attesa circolare', possesso: 'possesso e attesa', prelazione: 'assenza di prelazione' };
  const traccia = (p) => {
    const T = [], r = p.regola;
    const S = (atto, titolo, testo, s, extra) => T.push(Object.assign({ atto, titolo, testo, X: '', Y: '', A: 'pronto', B: 'pronto', acc: '', stallo: false }, s, extra ? { extra } : {}));
    if (r === 'nessuna') {
      S(0, 'Richieste in ordine opposto', 'A chiederà prima X e poi Y. B chiederà prima Y e poi X. Ciascuno rilascerà i lock solo dopo averli ottenuti entrambi.', {});
      S(1, 'A · lock(X)', 'Il thread A acquisisce X.', { X: 'A', A: 'ha X', acc: 'XA' }, { calc: 'X di A' });
      S(1, 'B · lock(Y)', 'B acquisisce Y.', { X: 'A', Y: 'B', A: 'ha X', B: 'ha Y', acc: 'YB' }, { calc: 'Y di B' });
      S(1, 'A · lock(Y)', 'La richiesta di Y blocca A, che conserva X. Solo B può rilasciare Y.', { X: 'A', Y: 'B', A: 'ha X · attende Y', B: 'ha Y', acc: 'A' }, { calc: 'A possiede e attende', chiedi: { d: 'A è bloccato e possiede X. Il sistema può sottrargli X per assegnarlo a B?', o: ['No, un lock è rilasciato soltanto dal proprietario', 'Sì, quando occorre a un altro thread'], g: 0, no: 'I lock sono senza prelazione: restano al proprietario fino al suo rilascio.' } });
      S(1, 'B · lock(X)', 'B si blocca sulla richiesta di X senza rilasciare Y. Ora ciascun thread aspetta un rilascio dell’altro.', { X: 'A', Y: 'B', A: 'ha X · attende Y', B: 'ha Y · attende X', acc: 'B', stallo: true }, { calc: 'A attende B · B attende A' });
      S(2, 'Il ciclo blocca A e B', 'I lock sono esclusivi e il sistema non può revocarli. Ogni thread trattiene un lock mentre aspetta quello dell’altro. Nessuno può procedere.', { X: 'A', Y: 'B', A: 'ha X · attende Y', B: 'ha Y · attende X', stallo: true }, { esito: ['deadlock · nessuna condizione esclusa', 'no'] });
    } else if (r === 'ranghi') {
      S(0, 'La regola dei ranghi', 'X ha rango 1 e Y ha rango 2. Ogni thread che richiede entrambi i lock deve cominciare da X.', {});
      S(1, 'A · lock(X)', 'Il thread A acquisisce X, il lock di rango inferiore.', { X: 'A', A: 'ha X', acc: 'XA' }, { calc: 'X di A' });
      S(1, 'B · lock(X)', 'Anche B chiede X. Poiché X è di A, B aspetta senza possedere altri lock.', { X: 'A', A: 'ha X', B: 'attende X', acc: 'B' }, { calc: 'B attende A', chiedi: { d: 'B attende A. Può formarsi anche l’attesa opposta, di A verso B?', o: ['No, B non possiede lock e ad A basta Y, che è libero', 'Sì, appena A richiede Y'], g: 0, no: 'Per imporre un’attesa ad A, B dovrebbe possedere Y. Con i ranghi B lo richiederà soltanto dopo avere ottenuto X.' } });
      S(1, 'A · lock(Y)', 'A richiede Y, di rango superiore. Nessun thread lo possiede: A lo acquisisce.', { X: 'A', Y: 'A', A: 'ha X e Y', B: 'attende X', acc: 'YA' }, { calc: 'Y di A' });
      S(1, 'A completa e rilascia', 'A termina il lavoro e rilascia i due lock. Come nella traccia di 5.6.5, X passa a B che torna pronto.', { X: 'B', A: 'ha finito', B: 'pronto con X', acc: 'XB' }, { calc: 'X di B' });
      S(1, 'B · lock(Y), lavoro, rilascio', 'B acquisisce Y, completa il lavoro e rilascia entrambi i lock.', { A: 'ha finito', B: 'ha finito', acc: 'B' }, { calc: 'X e Y liberi' });
      S(2, 'Il rango impedisce il ciclo', 'Entrambi hanno finito il lavoro. Lungo una catena di richieste i ranghi crescono a ogni passo. Nessuna catena può chiudersi sul rango iniziale.', { A: 'ha finito', B: 'ha finito' }, { esito: ['esclusa: attesa circolare', 'si'] });
    } else if (r === 'insieme') {
      S(0, 'La regola dell’insieme completo', 'Il protocollo concede i lock soltanto tutti insieme, con una richiesta indivisibile: l’intero insieme, oppure nessun lock.', {});
      S(1, 'A richiede X e Y insieme', 'A presenta una sola richiesta per i due lock. Poiché entrambi sono liberi, A li riceve insieme.', { X: 'A', Y: 'A', A: 'ha X e Y', acc: 'XYA' }, { calc: 'X e Y di A' });
      S(1, 'B richiede X e Y insieme', 'B presenta la propria richiesta. Poiché i lock sono occupati, B aspetta senza ricevere alcuna assegnazione parziale.', { X: 'A', Y: 'A', A: 'ha X e Y', B: 'attende · possiede 0 lock', acc: 'B' }, { calc: 'B possiede 0 lock', chiedi: { d: 'B è in attesa. Quanti lock possiede?', o: ['Nessuno', 'Uno, quello libero per primo'], g: 0, no: 'La richiesta è indivisibile: finché manca anche un solo lock, B non possiede alcun lock.' } });
      S(1, 'A completa e rilascia', 'A termina il lavoro e rilascia i due lock.', { A: 'ha finito', B: 'attende · possiede 0 lock', acc: 'A' }, { calc: 'X e Y liberi' });
      S(1, 'B riceve entrambi i lock', 'Ora l’intero insieme è libero. B lo riceve, completa il lavoro e rilascia i lock.', { A: 'ha finito', B: 'ha finito', acc: 'B' }, { calc: 'X e Y liberi' });
      S(2, 'Nessuna assegnazione parziale', 'La richiesta indivisibile esclude il possesso durante l’attesa. Un thread potrebbe però trattenere fin dall’inizio anche un lock che gli servirà solo alla fine.', { A: 'ha finito', B: 'ha finito' }, { esito: ['esclusa: possesso e attesa', 'si'] });
    } else if (r === 'cede') {
      S(0, 'La regola del rilascio', 'Ogni thread prova a prendere il secondo lock senza bloccarsi. Se il tentativo fallisce, il thread stesso rilascia il primo lock prima di attendere e riprovare. I dati sono ancora intatti.', {});
      S(1, 'A · lock(X)', 'Il thread A acquisisce X.', { X: 'A', A: 'ha X', acc: 'XA' }, { calc: 'X di A' });
      S(1, 'B · lock(Y)', 'B acquisisce Y.', { X: 'A', Y: 'B', A: 'ha X', B: 'ha Y', acc: 'YB' }, { calc: 'Y di B' });
      S(1, 'A prova a prendere Y e rilascia X', 'Il tentativo su Y fallisce perché B possiede Y. Senza mettersi in coda, A rilascia X. B può ora richiederlo.', { Y: 'B', A: 'si ritira · riproverà', B: 'ha Y', acc: 'A' }, { calc: 'X libero', chiedi: { d: 'A ha rilasciato X. Quale stato trova B quando richiede X?', o: ['X è libero e B può acquisirlo', 'X ancora in possesso di A'], g: 0, no: 'Il proprietario A ha rilasciato X dopo il tentativo fallito su Y.' } });
      S(1, 'B · lock(X), lavoro, rilascio', 'B richiede X, che ora è libero: lo acquisisce, completa il lavoro e rilascia entrambi i lock.', { A: 'si ritira · riproverà', B: 'ha finito', acc: 'B' }, { calc: 'X e Y liberi' });
      S(1, 'A ripete il tentativo e completa', 'A riprende dall’inizio: acquisisce X, quindi Y, completa il lavoro e rilascia i lock.', { A: 'ha finito', B: 'ha finito', acc: 'A' }, { calc: 'X e Y liberi' });
      S(2, 'Il proprietario rilascia il lock', 'A ha atteso senza trattenere X. Il sistema non gli ha sottratto il lock. In questa sequenza B ha potuto finire per primo. Se i due rinunciassero e riprovassero sempre insieme potrebbero continuare a fallire.', { A: 'ha finito', B: 'ha finito' }, { esito: ['esclusa: possesso e attesa', 'si'] });
    } else {
      S(0, 'Risorse revocabili', 'Qui X e Y sono risorse esclusive gestite dal sistema. Il gestore può sospendere il possessore, salvare il suo stato e riprendere la risorsa in caso di conflitto.', {});
      S(1, 'Due assegnazioni', 'Il gestore assegna X ad A e Y a B. Per terminare serviranno entrambe le risorse a ciascun thread.', { X: 'A', Y: 'B', A: 'ha X', B: 'ha Y', acc: 'XY' });
      S(1, 'A chiede Y', 'A attende Y senza rilasciare X. Prima che B chieda X, il gestore decide di sospendere A.', { X: 'A', Y: 'B', A: 'ha X · attende Y', B: 'ha Y', acc: 'A' }, { chiedi: { d: 'Chi può riprendere X senza un rilascio volontario di A?', o: ['Il gestore, dopo aver salvato lo stato di A', 'B, ignorando il proprietario di X'], g: 0, no: 'Solo il gestore può sospendere A e predisporne la ripresa in sicurezza.' } });
      S(1, 'Il gestore revoca X', 'Il gestore salva lo stato di A, ritira la richiesta di Y e libera X. A rimane sospeso senza risorse.', { Y: 'B', A: 'sospeso', B: 'ha Y', acc: 'XA' }, { calc: 'X libera · Y di B' });
      S(1, 'B ottiene X e termina', 'B ottiene X, termina usando entrambe le risorse e le restituisce al gestore.', { A: 'sospeso', B: 'ha finito', acc: 'B' });
      S(1, 'A riprende', 'Il gestore assegna di nuovo X ad A e ne ripristina lo stato. A ottiene anche Y, termina e libera entrambe le risorse.', { A: 'ha finito', B: 'ha finito', acc: 'A' });
      S(2, 'Il gestore può revocare la risorsa', 'La possibilità di revocare X esclude l’assenza di prelazione. Il costo comprende il salvataggio e il ripristino dello stato di A.', { A: 'ha finito', B: 'ha finito' }, { esito: ['esclusa: assenza di prelazione', 'si'] });
    }
    return T;
  };
  const quadro = (pre, regola, s, fine, o) => {
    const el = SL.el, w2 = (o.w - 10) / 2, w4 = (o.w - 30) / 4, a = (c) => s.acc.indexOf(c) >= 0, chi = (v) => (v ? 'di ' + v : regola === 'revoca' ? 'libera' : 'libero'), esc = ESCLUSA[regola];
    const tipo = regola === 'revoca' ? 'risorsa ' : 'lock ';
    const C = [['mutua esclusione', ''], ['possesso e attesa', 'possesso'], ['senza prelazione', 'prelazione'], ['attesa circolare', 'circolare']];
    return [
      el.box(pre + 'X', o.x, o.y, w2, 54, tipo + 'X', chi(s.X), a('X') ? 'att' : s.X ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'Y', o.x + w2 + 10, o.y, w2, 54, tipo + 'Y', chi(s.Y), a('Y') ? 'att' : s.Y ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'A', o.x, o.y + 64, w2, 54, 'thread A', s.A, s.stallo ? 'err' : a('A') ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'B', o.x + w2 + 10, o.y + 64, w2, 54, 'thread B', s.B, s.stallo ? 'err' : a('B') ? 'att' : 'on', { cls: 'stretta' })
    ].concat(C.map((c, k) => el.box(pre + 'c' + k, o.x + k * (w4 + 10), o.y + 128, w4, 54, c[0], c[1] && c[1] === esc ? 'esclusa' : s.stallo ? 'presente' : '·', c[1] && c[1] === esc ? (fine ? 'att' : 'on') : s.stallo ? 'err' : '', { cls: 'stretta' })));
  };
  return { ESCLUSA, NOME, traccia, quadro };
})();
SL.registra('5.7.2', {
  titolo: 'Le condizioni di Coffman e la prevenzione',
  obiettivo: 'Obiettivo: riconoscere le quattro condizioni necessarie per un deadlock fra risorse riutilizzabili e individuare su quale condizione agisce direttamente ogni regola di prevenzione.',
  concetti: [['scudo', 'Quattro condizioni, tutte necessarie'], ['lucchetto', 'L’esclusione di una è sufficiente'], ['bilancio', 'Ogni regola ha un costo']],
  filigrana: ['scudo', 'lucchetto', 'stallo'],
  richiami: {
    carte: [
      { sim: 'lucchetto', da: 'Dall’unità 5.6.5', t: 'I ranghi dei lock', d: 'Il rango del lock richiesto deve superare quello di ogni lock ancora in possesso del thread.' },
      { sim: 'stallo', da: 'Dall’unità 5.7.1', t: 'Il ciclo nel grafo', d: 'Se le richieste bloccano i processi e nessuno può rilasciare risorse prima di terminare, con una sola istanza per tipo basta un ciclo per dimostrare il deadlock.' },
      { sim: 'clock', da: 'Dall’unità 5.3.1', t: 'La prelazione', d: 'Lo scheduler può interrompere un thread e assegnare la CPU a un altro. Il thread interrotto conserva i lock che possiede.' }
    ],
    domanda: { d: 'Prima di proseguire: due thread chiedono entrambi una sola volta X e poi Y e li rilasciano al termine. Possono bloccarsi a vicenda su questi due lock?', o: [
      { t: 'No, chi trova X occupato attende senza possedere Y', ok: true, fb: 'Nessuno dei due può possedere Y in attesa di X.' },
      { t: 'Sì, se le acquisizioni si alternano', fb: 'Con l’ordine comune l’alternanza blocca il secondo thread già su X.' },
      { t: 'Sì, se i core sono due', fb: 'Anche su core diversi entrambi i thread devono acquisire X prima di Y.' }
    ] }
  },
  idea: {
    titolo: 'Quattro condizioni necessarie',
    termini: ['condizioni di coffman', 'possesso e attesa', 'attesa circolare', 'prevenzione del deadlock'],
    testo: [
      'Nel deadlock fra due lock esclusivi A ha X e aspetta Y, mentre B ha Y e aspetta X. Per capire come impedire il blocco conviene riconoscere le quattro [[condizioni di coffman|condizioni di Coffman]]. Nel modello delle risorse riutilizzabili sono tutte necessarie.',
      'La mutua esclusione consente a un solo thread per volta di usare una data istanza. Si ha [[possesso e attesa]] quando un thread conserva una risorsa mentre ne aspetta un’altra. L’assenza di prelazione impedisce al sistema di revocare la risorsa al proprietario. Nell’[[attesa circolare]] ogni thread del ciclo aspetta una risorsa posseduta dal successivo, fino a tornare al primo.',
      { fig: 'scena', w: 720, h: 190, titolo: 'Senza regole: le quattro condizioni insieme', nota: 'A e B si attendono a vicenda. Solo il proprietario può rilasciare ciascun lock.', els: SL.unita572.quadro('g', 'nessuna', SL.unita572.traccia({ regola: 'nessuna' })[4], true, { x: 10, y: 4, w: 700 }) },
      'La [[prevenzione del deadlock]] impone una regola che esclude almeno una delle quattro condizioni lungo ogni percorso di esecuzione. Per una tabella immutabile, per esempio, tutti possono leggere contemporaneamente. Per aggiornare in esclusiva dati condivisi serve invece una regola diversa.',
      'Con i ranghi crescenti ogni richiesta rispetta lo stesso ordine e nessuna attesa può chiudere un ciclo. Una richiesta indivisibile di tutti i lock elimina il possesso durante l’attesa, ma può occupare in anticipo lock che serviranno solo alla fine. Un’alternativa è provare ad acquisire il secondo lock senza bloccarsi. Se il tentativo fallisce, il proprietario rilascia il primo prima di aspettare. Occorre lasciare i dati coerenti e ripetere i controlli quando si riparte.',
      'La prelazione sulle risorse richiede che il sistema possa sottrarle a chi le possiede. È praticabile, per esempio, se il gestore può sospendere il lavoro, salvare lo stato necessario e ripristinarlo in seguito. Interrompere un thread sulla CPU lascia invece i suoi mutex occupati. Trasferire un mutex nel mezzo di un aggiornamento rischierebbe di esporre dati incoerenti.'
    ]
  },
  esperimento: {
    faremo: [
      'A e B hanno bisogno di X e Y. Il laboratorio confronta le richieste senza vincoli di ordine, i ranghi crescenti, la richiesta indivisibile, il rilascio da parte del proprietario e la revoca da parte del gestore.',
      'In tutti i casi tranne l’ultimo X e Y sono lock ordinari. Nel caso della revoca sono risorse per le quali il gestore sa salvare e ripristinare lo stato.'
    ],
    vedrai: [
      ['lucchetto', 'Risorse e thread', 'In alto: i proprietari di X e Y. Al centro: chi procede e chi attende.'],
      ['scudo', 'Le quattro condizioni', '«Esclusa» indica la condizione su cui agisce direttamente la regola. Gli altri riquadri restano neutri. Nel caso di stallo compaiono tutte e quattro le condizioni.']
    ]
  },
  lab: {
    titolo: 'Chi rilascia X e in quale momento',
    scena: { w: 860, h: 194 },
    atti: ['La regola', 'Le acquisizioni', 'L’esito'],
    controlli: [
      { id: 'regola', tipo: 'scelta', eti: 'Regola di prevenzione', opzioni: [['nessuna', 'nessuna'], ['ranghi', 'ranghi crescenti: X prima di Y'], ['insieme', 'tutti i lock in una sola richiesta'], ['cede', 'tentativo senza blocco e rilascio volontario'], ['revoca', 'revoca da parte del gestore']], valore: 'ranghi' }
    ],
    nota: 'Si considera l’effetto diretto della regola. Se nessuno aspetta trattenendo risorse, anche il ciclo è impossibile come conseguenza.',
    previsione: {
      domanda: (p) => 'Ad A e B servono X e Y. ' + ({ nessuna: 'A prende X e B prende Y. Ciascuno si blocca sul lock dell’altro e trattiene il proprio fino al termine. I lock non sono revocabili.', ranghi: 'Ogni thread deve chiedere i lock per rango crescente, prima X e poi Y.', insieme: 'Ogni thread presenta una sola richiesta indivisibile per entrambi i lock.', cede: 'Se il tentativo di ottenere il secondo lock fallisce, il thread stesso rilascia il primo prima di aspettare.', revoca: 'Il gestore può sospendere il possessore, salvarne lo stato e revocare la risorsa anche senza un rilascio volontario.' })[p.regola] + ' Quale condizione di Coffman viene esclusa direttamente dalla regola?',
      opzioni: () => [['nessuna', 'Nessuna'], ['possesso', 'Possesso e attesa'], ['prelazione', 'Assenza di prelazione'], ['circolare', 'Attesa circolare']]
    },
    confronto: (pred, esito, p) => {
      const N = SL.unita572.NOME;
      const motivo = { nessuna: 'A e B si bloccano a vicenda e conservano i lock.', ranghi: 'I ranghi crescono a ogni richiesta e impediscono il ciclo.', insieme: 'Chi aspetta non ha ancora ricevuto alcun lock.', cede: 'Il proprietario rilascia il lock prima di aspettare. Nessun gestore glielo sottrae.', revoca: 'Il gestore riprende X anche senza il consenso del possessore.' };
      return 'Previsione: ' + N[pred] + '. Condizione esclusa direttamente: ' + N[esito] + '. ' + motivo[p.regola];
    },
    costruisci(p) {
      const U = SL.unita572, T = U.traccia(p);
      const passi = T.map((s, k) => Object.assign({ atto: s.atto, titolo: s.titolo, testo: s.testo, hud: [[p.regola === 'revoca' ? 'Risorsa X' : 'Lock X', s.X ? 'di ' + s.X : p.regola === 'revoca' ? 'libera' : 'libero', 'a'], [p.regola === 'revoca' ? 'Risorsa Y' : 'Lock Y', s.Y ? 'di ' + s.Y : p.regola === 'revoca' ? 'libera' : 'libero', 'c'], ['Regola', { nessuna: 'nessuna', ranghi: 'ranghi', insieme: 'insieme', cede: 'rilascio', revoca: 'revoca' }[p.regola]]], els: U.quadro('b', p.regola, s, k === T.length - 1, { x: 20, y: 4, w: 820 }) }, s.extra || {}));
      return { passi, esito: U.ESCLUSA[p.regola] };
    }
  },
  bilancio: {
    regola: [
      'In un deadlock fra risorse riutilizzabili coesistono mutua esclusione, possesso e attesa, assenza di prelazione e attesa circolare.',
      'Per prevenire il blocco basta escludere una condizione. Se è il proprietario a rilasciare i lock prima di attendere, viene meno il possesso durante l’attesa. Se il gestore può sottrarli, viene meno l’assenza di prelazione.'
    ],
    errori: [
      ['Ritenere che ogni condizione, singolarmente, produca un deadlock.', 'Sono condizioni necessarie: occorre la loro presenza contemporanea.'],
      ['Ritenere che i ranghi eliminino il possesso e attesa.', 'Un thread può possedere un lock e attenderne uno di rango superiore. È escluso il ciclo.'],
      ['Considerare la prevenzione priva di costo.', 'Ogni regola limita la libertà dei thread, occupa i lock più a lungo, oppure impone la ripetizione di lavoro.']
    ],
    saFare: ['Elencare le quattro condizioni.', 'Associare a un protocollo la condizione che esclude.', 'Confrontare i costi di due protocolli.'],
    esercizi: [
      { d: 'Un protocollo obbliga ogni thread a richiedere tutti i lock necessari con una sola richiesta indivisibile. Quale condizione esclude direttamente?', guida: 'Si scelga la risposta.', o: [
        { t: 'Possesso e attesa', ok: true, fb: 'Il gestore lascia il thread senza lock finché non può assegnargli l’intero insieme.' },
        { t: 'Attesa circolare', fb: 'Il ciclo diviene impossibile come conseguenza. La condizione esclusa direttamente è un’altra: nessun thread attende in possesso di un lock.' },
        { t: 'Mutua esclusione', fb: 'I lock restano esclusivi.' }] },
      { d: 'I lock sono esclusivi e senza prelazione. Un thread può attendere mentre ne trattiene altri, purché rispetti l’ordine di rango strettamente crescente. Quante delle quattro condizioni possono verificarsi?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'L’attesa circolare è esclusa dai ranghi. Ne restano tre, insufficienti per un deadlock.',
        diagnosi: [
          { se: ['4', 'quattro'], msg: 'I ranghi crescenti rendono impossibile l’attesa circolare.' },
          { se: ['1', 'uno'], msg: 'Una è la condizione esclusa. La domanda riguarda quelle che restano possibili.' },
          { se: ['0', 'zero'], msg: 'I ranghi impediscono il ciclo, ma permettono ancora di aspettare trattenendo un lock esclusivo e non revocabile.' }
        ],
        altro: 'Si contino le condizioni ancora possibili dopo aver escluso l’attesa circolare.',
        indizi: ['Le condizioni sono quattro.', 'I ranghi escludono l’attesa circolare.', '4 − 1 = 3.'],
        svolgimento: ['Condizioni: 4.', 'Escluse dai ranghi: 1.', 'Possibili: 3.'] },
      { d: 'Per quale ragione è sufficiente escludere una sola delle quattro condizioni?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il deadlock richiede che si verifichino tutte insieme', ok: true, fb: 'Per esempio, i ranghi impediscono il deadlock anche se le altre tre condizioni restano possibili.' },
        { t: 'Le altre tre scompaiono di conseguenza', fb: 'Con i ranghi crescenti le altre tre condizioni possono ancora verificarsi.' },
        { t: 'Una sola è la causa effettiva', fb: 'Nessuna delle quattro è sufficiente da sola.' }] }
    ],
    sfida: ['cslez5_7_02_deadlock', 'Condizioni di Coffman']
  }
});
