'use strict';
SL.unita417 = (() => {
  const annida = (p) => p.iflag === 'uno' && p.q > 4;
  /* fase: 0 il programma · 1 il primo interrupt · 2 dopo il prologo · 3 la seconda richiesta · 4 il servizio
     · 5 il primo IRETQ · 6 il seguito · 7 il ritorno di B se differito */
  const stato = (p, f) => {
    const n = annida(p), ifa = p.iflag === 'uno';
    if (f === 0) return { chi: 'programma', IF: 1, frame: 0, rich: 'nessuna' };
    if (f === 1) return { chi: 'gestore A · p = 4', IF: 0, frame: 1, rich: 'nessuna' };
    if (f === 2) return { chi: 'gestore A · p = 4', IF: ifa ? 1 : 0, frame: 1, rich: 'nessuna' };
    if (f === 3) return { chi: 'gestore A · p = 4', IF: ifa ? 1 : 0, frame: 1, rich: 'B · ' + p.q + ' · in arrivo' };
    if (f === 4) return n ? { chi: 'gestore B · p = ' + p.q, IF: 0, frame: 2, rich: 'B · ' + p.q + ' · in servizio' } : { chi: 'gestore A · p = 4', IF: ifa ? 1 : 0, frame: 1, rich: 'B · ' + p.q + ' · pendente' };
    if (f === 5) return n ? { chi: 'gestore A · priorità 4', IF: 1, frame: 1, rich: 'servita' } : { chi: 'programma', IF: 1, frame: 0, rich: 'B · ' + p.q + ' · pendente' };
    return n || f === 7 ? { chi: 'programma', IF: 1, frame: 0, rich: 'servita' } : { chi: 'gestore B · p = ' + p.q, IF: 0, frame: 1, rich: 'B · ' + p.q + ' · in servizio' };
  };
  const quadro = (pre, p, f, o) => {
    const el = SL.el, s = stato(p, f), n = annida(p), els = [], x2 = o.x + o.w + o.gap, x3 = x2 + o.w + o.gap, py = o.h + 14;
    els.push(el.box(pre + 'f1', o.x, o.y, o.w, o.h, 'pila · primo frame', s.frame >= 1 ? 'ripresa: programma' : '·', s.frame >= 1 ? (f === 1 ? 'att' : 'on') : '', { cls: 'stretta' }),
      el.box(pre + 'f2', o.x, o.y + py, o.w, o.h, 'pila · secondo frame', s.frame >= 2 ? 'ripresa: gestore A' : '·', s.frame >= 2 ? 'att' : '', { cls: 'stretta' }),
      el.box(pre + 'f3', o.x, o.y + 2 * py, o.w, o.h, 'frame sulla pila', String(s.frame), f === 4 && n ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', x2, o.y, o.w, o.h, 'in esecuzione', s.chi, f === 1 || (f === 4 && n) || f >= 5 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'i', x2, o.y + py, o.w, o.h, 'flag di interruzione', 'IF = ' + s.IF, f === 2 ? 'att' : s.IF ? 'on' : 'zero', { cls: 'stretta' }),
      el.box(pre + 'r', x2, o.y + 2 * py, o.w, o.h, 'seconda richiesta', s.rich, f === 3 ? 'att' : /pendente/.test(s.rich) ? 'err' : /servizio/.test(s.rich) ? 'att' : s.rich === 'nessuna' ? '' : 'on', { cls: 'stretta' }),
      el.box(pre + 'k', x3, o.y, o.w, o.h, 'priorità: ' + p.q + ' > 4', f >= 3 ? (p.q > 4 ? 'vero' : 'falso') : '·', f === 3 ? 'att' : f > 3 ? (p.q > 4 ? 'on' : 'off') : '', { cls: 'stretta' }),
      el.box(pre + 'm', x3, o.y + py, o.w, o.h, 'IF all’arrivo di B', f >= 3 ? (p.iflag === 'uno' ? '1 · abilitati' : '0 · mascherati') : '·', f === 3 ? 'att' : f > 3 ? (p.iflag === 'uno' ? 'on' : 'off') : '', { cls: 'stretta' }),
      el.box(pre + 'e', x3, o.y + 2 * py, o.w, o.h, 'servizio di B', f >= 4 ? (n ? 'durante A' : 'dopo A') : '·', f >= 4 ? (n ? 'att' : 'on') : '', { cls: 'stretta' }));
    return els;
  };
  return { annida, stato, quadro };
})();
SL.registra('4.1.7', {
  titolo: 'Ripresa, annidamento e priorità',
  obiettivo: 'Obiettivo: stabilire se una seconda richiesta di interrupt sospende il gestore in corso oppure attende, e in quale ordine avvengono i ritorni.',
  concetti: [['interrupt', 'Due richieste, un processore'], ['flag', 'Il flag IF'], ['pila', 'Frame sovrapposti']],
  filigrana: ['interrupt', 'pila', 'flag'],
  richiami: {
    carte: [
      { sim: 'pila', da: 'Dall’unità 4.1.5', t: 'Il frame di interruzione', d: 'A ogni ingresso il processore deposita sulla pila del kernel i valori necessari per il ritorno.' },
      { sim: 'gate', da: 'Dall’unità 4.1.6', t: 'IRETQ', d: 'Al ritorno IRETQ preleva dal frame RIP, CS, RFLAGS, RSP e SS. Il registro RFLAGS comprende il bit IF.' },
      { sim: 'pila', da: 'Dall’unità 2.6.1', t: 'L’ordine della pila', d: 'L’ultimo dato depositato è il primo a essere prelevato.' }
    ],
    domanda: { d: 'Prima di proseguire: sulla pila sono depositati prima il frame X e poi il frame Y. Quale dei due è rimosso dalla prima IRETQ?', o: [
      { t: 'Il frame Y', ok: true, fb: 'IRETQ rimuove il frame in cima, cioè quello depositato per ultimo.' },
      { t: 'Il frame X', fb: 'Il frame Y si trova in cima. X rimane sulla pila fino al ritorno successivo.' },
      { t: 'Entrambi', fb: 'Ogni IRETQ rimuove un solo frame.' }
    ] }
  },
  idea: {
    titolo: 'Un gestore all’interno di un altro',
    termini: ['controller degli interrupt', 'richiesta pendente', 'flag di interruzione', 'interrupt mascherabile', 'annidamento'],
    testo: [
      'Il gestore A sta servendo una periferica quando arriva la richiesta B. Il [[controller degli interrupt]] confronta le priorità. Nel modello del laboratorio un numero più alto indica una priorità maggiore. Il controller può presentare B al processore solo se B supera la priorità in servizio. A parità di priorità, come nel caso di una priorità inferiore, B rimane registrata nel controller come [[richiesta pendente]].',
      'Per accettare un [[interrupt mascherabile]] il processore deve avere a 1 il [[flag di interruzione]] IF in RFLAGS. Con IF a 0 anche una richiesta più urgente resta in attesa. IF non blocca le eccezioni né gli interrupt non mascherabili. Qui ogni ingresso avviene attraverso un interrupt gate, che fa salvare RFLAGS e poi azzera IF. Un trap gate lascerebbe IF invariato.',
      'Una volta salvato il contesto, A può riabilitare gli interrupt mascherabili. Se B ha priorità maggiore e il processore può accettarla, A viene sospeso. Si ha allora un [[annidamento]]. Il gestore B si esegue mentre il lavoro di A è ancora incompleto.',
      { fig: 'scena', w: 720, h: 206, titolo: 'B interrompe A con priorità 5 contro 4', nota: 'IF valeva 1 all’arrivo di B e vale 0 all’ingresso nel suo gestore. Dei due frame il più recente riporta ad A e il primo al programma.', els: SL.unita417.quadro('g', { q: 5, iflag: 'uno' }, 4, { x: 10, y: 8, w: 222, gap: 17, h: 54 }) },
      'A ogni ingresso il processore salva un frame. In uscita il gestore segnala al controller la fine del servizio. L’istruzione IRETQ ha un compito distinto. Preleva il frame più recente e ripristina anche il valore salvato di IF. Se B ha interrotto A, la prima IRETQ riporta ad A e la seconda al programma.',
      'Nel laboratorio il gestore termina con IF a 0 prima di segnalare la fine del servizio. Una richiesta rimasta in attesa può quindi essere accettata dopo il ritorno di A, anche prima che il programma esegua un’altra istruzione.'
    ]
  },
  esperimento: {
    faremo: [
      'Il programma viene sospeso per servire A, di priorità 4. I controlli fissano la priorità di B e il valore di IF dopo il prologo di A.',
      'A parità di IF si possono confrontare le priorità 3, 4 e 5. Con priorità 5 si può poi variare IF. Il numero massimo di frame permette di distinguere l’annidamento da due servizi consecutivi.'
    ],
    vedrai: [
      ['pila', 'La pila del kernel', 'Ogni frame indica quale codice riprenderà al ritorno.'],
      ['cpu', 'Il processore', 'Al centro compaiono il codice in esecuzione, il valore corrente di IF e lo stato di B.'],
      ['lente', 'Le due condizioni', 'A destra restano visibili il confronto delle priorità e il valore di IF al momento della richiesta B.']
    ]
  },
  lab: {
    titolo: 'Una seconda richiesta',
    scena: { w: 860, h: 246 },
    atti: ['Il primo interrupt', 'La seconda richiesta', 'Il servizio', 'I ritorni'],
    controlli: [
      { id: 'iflag', tipo: 'scelta', eti: 'Il gestore A, dopo il prologo', opzioni: [['uno', 'riporta IF a 1'], ['zero', 'lascia IF a 0']], valore: 'uno' },
      { id: 'q', tipo: 'scelta', eti: 'Priorità della seconda richiesta', opzioni: [[3, '3'], [4, '4'], [5, '5'], [7, '7']], valore: 5 }
    ],
    nota: 'A ha priorità 4. Il percorso con annidamento dura sette passi, quello con servizi consecutivi otto. Entrambi terminano nel programma.',
    previsione: {
      domanda: (p) => 'Il gestore A, di priorità 4, ' + (p.iflag === 'uno' ? 'ha riportato IF a 1' : 'ha lasciato IF a 0') + '. Si presenta una richiesta di priorità ' + p.q + '. Che cosa accade?',
      opzioni: () => [['subito', 'Sospende A e viene servita subito'], ['dopo', 'Resta pendente fino al termine del gestore A']]
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'La previsione indicava un servizio ' + (pred === 'subito' ? 'durante A. ' : 'dopo A. ')) + (esito === 'subito' ? 'B ha sospeso A. La priorità ' + p.q + ' supera 4 e IF valeva 1.' : 'B ha atteso il ritorno di A. ' + (p.q <= 4 ? 'La priorità ' + p.q + ' non supera 4.' + (p.iflag === 'zero' ? ' Anche IF era a 0.' : '') : 'IF era a 0, anche se la priorità superava 4.')),
    costruisci(p) {
      const U = SL.unita417, passi = [], n = U.annida(p), ifa = p.iflag === 'uno', alta = p.q > 4;
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'PILA DEL KERNEL', 'mono'), SL.el.nota('t1', 300, 0, 'PROCESSORE', 'mono'), SL.el.nota('t2', 580, 0, 'CONDIZIONI', 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 24, w: 264, gap: 14, h: 58 }));
      const hud = (f) => { const s = U.stato(p, f); return [['In esecuzione', s.chi.split(' · ')[0], 'a'], ['IF', String(s.IF)], ['Frame sulla pila', String(s.frame), 'c']]; };
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Il programma', 'Il programma è in esecuzione in modo utente con IF a 1. Sulla pila del kernel non ci sono frame di interrupt attivi.', {});
      P(1, 0, 'Il primo interrupt', 'Una periferica di priorità 4 richiede l’intervento. Il processore deposita il primo frame, quello che riporta al programma, ed entra nel gestore A. L’ingresso attraverso un interrupt gate azzera IF. Il frame conserva IF a 1.', { calc: 'ingresso: IF = 0 · 1 frame',
        chiedi: { d: 'Finché IF vale 0, il processore accetta un interrupt mascherabile?', o: ['Sì', 'No'], g: 1, no: 'Con IF a 0 gli interrupt mascherabili sono rinviati, e restano pendenti nel controller.' } });
      P(2, 1, 'Dopo il prologo', ifa ? 'A ha salvato il contesto ed eseguito `sti` con IF a 0. IF sale a 1. In questa sequenza il processore completa anche l’istruzione successiva a `sti` prima di poter accettare un nuovo interrupt mascherabile.' : 'A ha salvato il contesto e lascia IF a 0. Gli interrupt mascherabili restano disabilitati.', { calc: 'IF = ' + (ifa ? 1 : 0) });
      P(3, 1, 'La richiesta B', 'Arriva B con priorità ' + p.q + '. ' + (alta ? 'La priorità supera 4 e il controller presenta B al processore.' : 'La priorità ' + (p.q === 4 ? 'è uguale a quella di A.' : 'è inferiore a quella di A.') + ' Il controller trattiene B.') + ' Al momento della richiesta IF vale ' + (ifa ? 1 : 0) + '.', { calc: p.q + ' > 4: ' + (alta ? 'vero' : 'falso') + ' · IF = ' + (ifa ? 1 : 0) });
      P(4, 2, n ? 'B sospende A' : 'B attende', n ? 'Il processore salva un secondo frame con il punto di ripresa di A e IF a 1. All’ingresso in B azzera nuovamente IF.' : (alta ? 'La priorità è sufficiente, ma IF vale 0.' : 'La priorità di B non supera quella di A.' + (ifa ? '' : ' Anche IF è a 0.')) + ' B resta pendente e A prosegue.', { calc: n ? '2 frame · gestore B' : 'B pendente', esito: [n ? 'servizio durante A' : 'B pendente', n ? 'si' : ''] });
      P(5, 3, 'Il primo ritorno', n ? 'B segnala la fine del servizio al controller. IRETQ rimuove il secondo frame e ripristina IF a 1 dal valore salvato per A. A riprende il lavoro. Resta il frame del programma.' : 'A conclude il servizio con IF a 0 e lo segnala al controller. IRETQ ripristina il contesto di ritorno del programma, compreso IF a 1. La richiesta B è ancora pendente.', { calc: n ? 'IRETQ → A · 1 frame' : 'IRETQ → programma · IF = 1' });
      P(6, 3, n ? 'Il ritorno da A' : 'Il servizio di B', n ? 'A conclude il servizio e lo segnala al controller con IF a 0. La seconda IRETQ preleva dal primo frame l’indirizzo di ripresa e i flag del programma. IF torna a 1.' : 'Ora il processore accetta B. Salva un nuovo frame con il punto di ripresa del programma ed entra nel gestore B con IF a 0. Il frame di A è già stato rimosso.', { calc: n ? 'ritorni B → A · 0 frame' : 'B in servizio · 1 frame', esito: [n ? 'servizio durante A' : 'servizio dopo A', 'si'] });
      if (!n) P(7, 3, 'Il ritorno da B', 'B segnala la fine del servizio. IRETQ rimuove il suo frame, ripristina IF a 1 e riporta il controllo al programma. I due gestori hanno usato la pila in successione, con un solo frame alla volta.', { calc: 'ritorni A → B · 0 frame', esito: ['servizio dopo A', 'si'] });
      return { passi, esito: n ? 'subito' : 'dopo' };
    }
  },
  bilancio: {
    regola: [
      'Nel modello adottato una richiesta mascherabile può sospendere A se ha priorità strettamente maggiore e gli interrupt sono abilitati al momento della richiesta.',
      'In caso di annidamento i ritorni avvengono in ordine inverso agli ingressi. IRETQ ripristina IF dal frame che rimuove. La fine del servizio si segnala separatamente al controller.'
    ],
    errori: [
      ['Considerare una sola delle due condizioni.', 'Il controller confronta le priorità. Il processore verifica IF.'],
      ['Ritenere che una richiesta rinviata vada perduta.', 'Il controller la mantiene pendente fino a quando può essere servita.'],
      ['Confondere i due punti di ritorno di B.', 'Se B ha sospeso A, riprende A. Se B è entrato dopo il ritorno di A, riprende il programma.']
    ],
    saFare: ['Applicare le due condizioni per l’annidamento.', 'Contare i frame presenti sulla pila del kernel.', 'Indicare il codice al quale riporta ciascuna IRETQ.'],
    esercizi: [
      { d: 'Un gestore di priorità 2 ha riportato IF a 1. Si presentano, in successione, una richiesta di priorità 6 e, durante il suo servizio con IF a 1, una di priorità 9. Quanti frame sono presenti sulla pila del kernel durante l’esecuzione del terzo gestore?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'I tre frame conservano i punti di ripresa del programma e dei gestori di priorità 2 e 6.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'Va contato anche il primo frame, quello che riporta al programma.' },
          { se: ['1', 'uno'], msg: 'Ogni ingresso deposita un frame, e nessun gestore è ancora tornato.' }
        ],
        altro: 'Ogni ingresso a cui deve ancora seguire IRETQ conta per un frame.',
        indizi: ['Il primo ingresso sospende il programma.', 'Il secondo sospende il gestore di priorità 2.', 'Il terzo sospende il gestore di priorità 6.'],
        svolgimento: ['Frame 1: ripresa del programma.', 'Frame 2: ripresa del gestore di priorità 2.', 'Frame 3: ripresa del gestore di priorità 6.'] },
      { d: 'Un gestore di priorità 4 lascia IF a 0 fino al ritorno. Si presenta una richiesta mascherabile di priorità 7. Che cosa accade?', guida: 'Si scelga la risposta.', o: [
        { t: 'Resta pendente fino al ritorno del gestore', ok: true, fb: 'La priorità supera 4. IF a 0 impedisce al processore di accettare la richiesta.' },
        { t: 'È servita immediatamente, poiché è più urgente', fb: 'La priorità è una delle due condizioni. Con IF a 0 il processore rinvia gli interrupt mascherabili.' },
        { t: 'Va perduta', fb: 'Il controller registra la richiesta e la presenta non appena IF torna a 1.' }] },
      { d: 'A interrompe il programma e B interrompe A. Quando viene ripristinato IF dal frame del programma?', guida: 'Si scelga la risposta.', o: [
        { t: 'Quando l’ultima IRETQ ripristina RFLAGS dal primo frame', ok: true, fb: 'Al ritorno da B si recuperano i flag di A. Solo al ritorno da A si leggono i flag del programma, anche se IF valeva 1 in entrambi i frame.' },
        { t: 'All’inizio del secondo gestore', fb: 'L’ingresso in B attraverso un interrupt gate azzera IF e conserva i flag di A nel secondo frame.' },
        { t: 'Mai, finché il kernel non lo imposta esplicitamente', fb: 'Il kernel esegue IRETQ. Questa istruzione ripristina IF dal frame.' }] }
    ],
    sfida: ['cslez4_1_04_exceptions_04', 'Mascheramento e privilegi']
  }
});
