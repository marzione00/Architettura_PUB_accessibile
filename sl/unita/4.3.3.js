'use strict';
SL.unita433 = (() => {
  /* Un solo dato. IF resta a 0 fino a IRETQ. Il controller conserva un’eventuale seconda richiesta.
     ordine 'prima': toglie la causa, poi EOI · ordine 'dopo': EOI con la linea ancora attiva */
  const quadro = (pre, p, f, o) => {
    const el = SL.el, v = 32 + p.q, bene = p.ack === 'prima', doppia = !bene && p.modo !== 'fronte', els = [], x2 = o.x + o.w + o.gap, x3 = x2 + o.w + o.gap, py = o.h + 14;
    const linea = f < (bene ? 3 : 4), causa = linea;
    const ctl = ['in attesa', 'in servizio', 'in servizio', bene ? 'in servizio' : doppia ? 'nuova richiesta' : 'libero', doppia ? 'pendente' : 'libero', doppia ? 'in servizio' : 'libero', 'libero'][f];
    const gest = ['·', '·', 'ingresso, IF = 0', bene ? 'legge DATA' : 'invia EOI', bene ? 'invia EOI' : 'legge DATA', doppia ? 'rientra, IF = 0' : 'ritorno, IF = 1', 'ritorno, IF = 1'][f];
    els.push(el.box(pre + 'a', o.x, o.y, o.w, o.h, 'linea ' + p.q + (p.modo === 'fronte' ? ' · fronte' : ' · livello'), linea ? 'attiva' : 'a riposo', linea ? (f === 0 ? 'att' : 'err') : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x, o.y + py, o.w, o.h, 'motivo della richiesta', causa ? 'un dato da prelevare' : 'rimosso', causa ? 'on' : 'zero', { cls: 'stretta' }),
      el.box(pre + 'c', x2, o.y, o.w, o.h, 'controller · vettore', f >= 1 ? '32 + ' + p.q + ' = ' + v : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'd', x2, o.y + py, o.w, o.h, 'controller · stato', ctl, (doppia && (f === 3 || f === 4)) ? 'err' : f >= 1 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'e', x3, o.y, o.w, o.h, 'scostamento nella IDT', f >= 2 ? v + ' × 16 = ' + (16 * v) + ' byte' : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'g', x3, o.y + py, o.w, o.h, 'processore · gestore', gest, f >= 3 && f <= 4 ? 'att' : f >= 2 ? 'on' : '', { cls: 'stretta' }));
    els.push(el.linea(pre + 'l1', o.x + o.w, o.y + o.h / 2, x2, o.y + o.h / 2, f === 1 || (doppia && f === 3) ? 'att' : ''), el.linea(pre + 'l2', x2 + o.w, o.y + o.h / 2, x3, o.y + o.h / 2, f === 2 || (doppia && f === 5) ? 'att' : ''));
    if (o.esito) els.push(el.box(pre + 'h', o.x, o.y + 2 * py + 6, 3 * o.w + 2 * o.gap, o.h, 'ingressi nel gestore per un solo dato', f < 2 ? '·' : doppia && f >= 5 ? '2' : '1', doppia && f >= 5 ? 'err' : f >= 2 ? 'on' : '', { cls: 'stretta' }));
    return els;
  };
  return { quadro };
})();
SL.registra('4.3.3', {
  titolo: 'Instradamento, vettori e conferma dell’interrupt',
  obiettivo: 'Obiettivo: ricavare dal vettore la posizione della voce nella IDT e distinguere gli effetti della lettura del dato da quelli del comando di fine servizio.',
  concetti: [['interrupt', 'Dalla linea al vettore'], ['tabella', 'Dal vettore al gestore'], ['scudo', 'Linea a livello o a fronte']],
  filigrana: ['interrupt', 'tabella', 'scudo'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 4.1.3', t: 'La IDT', d: 'Nella IDT del modello x86-64 la voce del vettore v dista 16 × v byte dall’inizio. I vettori da 0 a 31 sono riservati all’architettura.' },
      { sim: 'interrupt', da: 'Dall’unità 4.1.7', t: 'Il controller degli interrupt', d: 'Il controller ordina le richieste per priorità. Per accettare un interrupt mascherabile la CPU deve anche avere IF a 1.' },
      { sim: 'dispositivo', da: 'Dall’unità 4.3.2', t: 'La richiesta di interruzione', d: 'Il controller del dispositivo segnala un evento. Il driver deve ancora prelevare il dato.' }
    ],
    domanda: { d: 'Prima di proseguire: quanti byte separano dall’inizio della IDT la voce del vettore 33?', o: [
      { t: '528', ok: true, fb: 'Ogni voce occupa 16 byte: 33 × 16 = 528.' },
      { t: '33', fb: 'Il vettore è un indice. La distanza in byte si ottiene moltiplicandolo per 16.' },
      { t: '264', fb: 'Le voci occupano 16 byte, il doppio di 8.' }
    ] }
  },
  idea: {
    titolo: 'Dalla richiesta alla fine del servizio',
    termini: ['linea di interruzione', 'interrupt a livello', 'eoi'],
    testo: [
      'Quando il controller di una periferica attiva una [[linea di interruzione]], l’I/O APIC consulta la configurazione di quell’ingresso. Invia la richiesta con il vettore scelto al Local APIC del processore di destinazione. Il Local APIC tiene conto delle priorità. Alcuni dispositivi inviano invece un messaggio di interruzione (MSI) senza usare una linea dedicata.',
      'Nel PC tradizionale della dispensa, un controller PIC programmato con base 32 associa alla tastiera su IRQ 1 il vettore 33. La CPU usa la voce 33 della IDT per raggiungere il gestore, che legge il codice del tasto e lo deposita in memoria. Nell’esperimento si usa la stessa numerazione, 32 + numero della linea. Con un I/O APIC il vettore è configurabile per ciascun ingresso.',
      'Nel dispositivo simulato basta leggere il dato per far tornare la linea a riposo. Il gestore invia anche un comando di fine servizio, [[eoi|EOI]] (End of Interrupt), al controller degli interrupt. Questo comando aggiorna lo stato del servizio. Il ritorno al programma avviene con `iretq`.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Una richiesta sulla linea 1', nota: 'Linea 1, vettore 33, voce della IDT a 528 byte dall’inizio. Una sola periferica usa questa linea e la tiene attiva fino alla lettura del dato.', els: SL.unita433.quadro('g', { q: 1, ack: 'prima' }, 2, { x: 10, y: 8, w: 222, gap: 17, h: 56 }) },
      'Con un [[interrupt a livello]] il controller verifica se la linea è ancora attiva dopo EOI. Se lo è, può inoltrare un’altra richiesta. Con un interrupt a fronte conta invece la transizione prescelta, qui il passaggio da riposo ad attivo. Per generare un’altra richiesta occorre un nuovo fronte.',
      'Nell’esperimento il controller esamina la linea appena riceve EOI. Se rileva un’altra richiesta, la conserva anche quando la linea torna a riposo. Il gestore tiene IF a 0. Solo dopo il ritorno, quando IF torna a 1, la CPU può accettare la richiesta in attesa.'
    ]
  },
  esperimento: {
    faremo: [
      'Una periferica presenta un solo dato. Si scelgono la linea, il modo di rilevare la richiesta e l’ordine fra lettura di DATA e invio di EOI.',
      'Si invii prima EOI con la linea sensibile al livello, poi si ripeta la prova con la linea sensibile al fronte. Il numero di ingressi può cambiare anche se il gestore legge DATA una volta sola.'
    ],
    vedrai: [
      ['dispositivo', 'La periferica', 'A sinistra compaiono lo stato della linea e la presenza del dato.'],
      ['interrupt', 'Il controller', 'Al centro si seguono il vettore e lo stato della richiesta.'],
      ['cpu', 'Il processore', 'A destra si leggono la distanza della voce dall’inizio della IDT e l’azione del gestore.']
    ]
  },
  lab: {
    titolo: 'Il servizio di una richiesta',
    scena: { w: 860, h: 246 },
    atti: ['La richiesta', 'L’instradamento', 'Lettura ed EOI', 'L’esito'],
    controlli: [
      { id: 'ack', tipo: 'scelta', eti: 'Azioni del gestore', opzioni: [['prima', 'rimuove la causa, poi invia EOI'], ['dopo', 'invia EOI, poi rimuove la causa']], valore: 'prima' },
      { id: 'q', tipo: 'scelta', eti: 'Linea della periferica', opzioni: [[1, '1'], [4, '4'], [11, '11']], valore: 1 },
      { id: 'modo', tipo: 'scelta', eti: 'Sensibilità della linea', opzioni: [['livello', 'al livello'], ['fronte', 'al fronte di attivazione']], valore: 'livello' }
    ],
    nota: 'Il vettore della linea n è 32 + n. Il controller esamina la linea al ricevimento di EOI e conserva ogni nuova richiesta fino alla consegna. IF resta a 0 fino al ritorno.',
    previsione: {
      domanda: (p) => 'La linea ' + p.q + ' è sensibile al ' + (p.modo === 'fronte' ? 'fronte di attivazione' : 'livello') + '. Si attiva una sola volta e resta attiva fino alla lettura del dato. Il gestore ' + (p.ack === 'prima' ? 'legge DATA e poi invia EOI' : 'invia EOI prima di leggere DATA') + '. Il controller riesamina subito la linea a ogni EOI e conserva le richieste in attesa. Quante volte entra la CPU nel gestore?',
      opzioni: () => [['no', 'Una volta'], ['si', 'Due volte']]
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'La previsione indicava ' + (pred === 'si' ? 'due ingressi. ' : 'un solo ingresso. ')) + (esito === 'si' ? 'La linea ancora attiva a EOI ha causato un secondo ingresso dopo il primo ritorno.' : p.modo === 'fronte' ? 'Un solo ingresso. La linea è passata da riposo ad attiva una sola volta.' : 'Un solo ingresso. La linea era già a riposo quando il controller ha ricevuto EOI.'),
    costruisci(p) {
      const U = SL.unita433, passi = [], v = 32 + p.q, off = 16 * v, bene = p.ack === 'prima', fronte = p.modo === 'fronte', doppia = !bene && !fronte;
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'PERIFERICA', 'mono'), SL.el.nota('t1', 300, 0, 'CONTROLLER DEGLI INTERRUPT', 'mono'), SL.el.nota('t2', 580, 0, 'PROCESSORE', 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 24, w: 264, gap: 14, h: 58, esito: true }));
      const hud = (f) => [['Linea', String(p.q), 'a'], ['Vettore', f >= 1 ? String(v) : '·'], ['Chiamate del gestore', f >= 2 ? String(doppia && f >= 5 ? 2 : 1) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'La richiesta', 'Un dato è pronto. La periferica attiva la linea ' + p.q + ' e la mantiene attiva fino alla lettura. ' + (fronte ? 'Il controller riconosce il passaggio da riposo ad attivo.' : 'Il controller rileva il livello attivo.'),
        { chiedi: { d: 'Il controller assegna alla linea n il vettore 32 + n. Quale vettore corrisponde alla linea ' + p.q + '?', o: [String(p.q), String(v), String(16 * p.q)], g: 1, no: '32 + ' + p.q + ' = ' + v + '. La base scelta per il modello è 32.' } });
      P(1, 1, 'Dalla linea al vettore', 'Alla linea ' + p.q + ' corrisponde il vettore ' + v + '. La CPU ha IF a 1 e la priorità consente la consegna. Quando la CPU accetta la richiesta, il controller la segna in servizio.', { calc: '32 + ' + p.q + ' = ' + v });
      P(2, 1, 'Dal vettore al gestore', 'La CPU raggiunge il gestore tramite la voce ' + v + ' della IDT, a ' + off + ' byte dall’inizio. L’ingresso tramite interrupt gate salva lo stato di ritorno e azzera IF. Il dato attende ancora nella periferica.', { calc: v + ' × 16 = ' + off + ' byte' });
      P(3, 2, bene ? 'Prima la lettura' : 'Prima EOI', bene ? 'Quando il gestore legge DATA, la periferica riporta la linea a riposo. Il controller degli interrupt attende ancora EOI.' : 'Quando EOI chiude il servizio nel controller, la linea è ancora attiva. ' + (fronte ? 'Il livello stabile non produce un altro fronte.' : 'Il controller registra una seconda richiesta. Con IF a 0 la CPU ne rinvia l’accettazione.'), { calc: bene ? 'linea a riposo · servizio in corso' : doppia ? 'linea attiva · nuova richiesta' : 'linea attiva · nessun nuovo fronte' });
      P(4, 2, bene ? 'Invio di EOI' : 'Lettura del dato', bene ? 'Il gestore invia EOI quando la linea è già a riposo. Il controller chiude il servizio.' : 'Al primo ingresso il gestore legge DATA e la linea torna a riposo. ' + (fronte ? 'Il controller non ha ricevuto un altro fronte di attivazione.' : 'La richiesta che il controller ha già registrato rimane in attesa.'), { calc: doppia ? 'richiesta pendente · IF = 0' : 'nessuna richiesta pendente' });
      if (doppia) {
        P(5, 3, 'Il secondo ingresso', 'Il primo `iretq` ripristina IF a 1. La CPU può ora accettare la richiesta pendente con il vettore ' + v + '. All’ingresso IF torna a 0. Il gestore controlla lo stato e trova la periferica senza dati da leggere.', { calc: 'secondo ingresso · nessun nuovo dato' });
        P(6, 3, 'Fine del secondo servizio', 'Con la linea a riposo il gestore invia EOI e ritorna con `iretq`. Il controller è libero. I due ingressi hanno prodotto una sola lettura di DATA.', { calc: '2 ingressi · 1 lettura', esito: ['due ingressi', 'no'] });
      } else {
        P(5, 3, 'Il ritorno', 'Il gestore ritorna con `iretq` e IF torna a 1. Il controller è libero e nessuna richiesta è in attesa.', { calc: '1 ingresso · 1 lettura', esito: ['un ingresso', 'si'] });
      }
      return { passi, esito: doppia ? 'si' : 'no' };
    }
  },
  bilancio: {
    regola: [
      'Il controller degli interrupt associa un vettore alla richiesta. Nel modello x86-64 il vettore seleziona una voce di 16 byte nella IDT.',
      'La lettura di DATA disattiva la linea del dispositivo simulato. Il comando EOI chiude il servizio nel controller degli interrupt. Con una linea sensibile al livello, anticipare EOI può causare un secondo ingresso.'
    ],
    errori: [
      ['Ritenere che EOI disattivi la linea.', 'EOI è rivolto al controller. La linea è disattivata dalla periferica, quando il motivo della richiesta è rimosso.'],
      ['Impiegare il numero della linea come vettore.', 'Nel modello si aggiunge la base 32. In generale occorre conoscere la configurazione del controller.'],
      ['Omettere EOI.', 'Nel modello il controller continuerebbe a considerare la richiesta in servizio, trattenendo le altre di priorità pari o inferiore.']
    ],
    saFare: ['Ricavare il vettore dal numero della linea.', 'Determinare la voce della IDT per quel vettore.', 'Distinguere una richiesta a livello da una a fronte.'],
    esercizi: [
      { d: 'Un controller assegna alla linea n il vettore 32 + n. Quanti byte separano dall’inizio della IDT la voce impiegata dalla linea 6?', segnaposto: 'Un numero', giuste: ['608', 'seicentootto'],
        ok: 'Il vettore è 32 + 6 = 38, e la voce dista 38 × 16 = 608 byte.',
        diagnosi: [
          { se: ['96', 'novantasei'], msg: 'Alla linea va prima aggiunto 32: il vettore è 38.' },
          { se: ['38', 'trentotto'], msg: 'Il trentotto è il vettore. La distanza in byte si ottiene moltiplicandolo per 16.' },
          { se: ['304'], msg: 'Le voci occupano 16 byte, il doppio di 8.' }
        ],
        altro: 'Si ricavi prima il vettore, poi si moltiplichi per 16.',
        indizi: ['Vettore: 32 + 6.', 'Ogni voce occupa 16 byte.', '38 × 16.'],
        svolgimento: ['Vettore: 32 + 6 = 38.', 'Voce: 38 × 16.', 'Distanza: 608 byte.'] },
      { d: 'Nel modello, una linea sensibile al livello è ancora attiva quando il gestore invia EOI. Quale azione compie il controller?', guida: 'Si scelga la risposta.', o: [
        { t: 'Registra una nuova richiesta', ok: true, fb: 'Il controller riesamina la linea ancora attiva. La CPU attende il ripristino di IF prima di accettare questa richiesta.' },
        { t: 'Disattiva la linea', fb: 'La linea è comandata dalla periferica. Il controller può soltanto osservarla.' },
        { t: 'Attende il ritorno prima di riesaminare la linea', fb: 'Il controller esamina la linea a EOI. Il ritorno con IRETQ riguarda lo stato della CPU.' }] },
      { d: 'Nel modello di priorità del laboratorio un gestore rimuove la causa nella periferica e omette l’invio di EOI. Qual è la conseguenza?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il controller trattiene le richieste di priorità pari o inferiore', ok: true, fb: 'Per il controller il servizio è ancora in corso, e le richieste meno urgenti restano pendenti.' },
        { t: 'La medesima richiesta è consegnata due volte', fb: 'Una seconda consegna può avvenire quando EOI giunge con la linea ancora attiva. In questo caso EOI è del tutto assente.' },
        { t: 'Nessuna, poiché la linea è già a riposo', fb: 'La periferica ha concluso. Il controller, invece, attende ancora la conferma.' }] }
    ],
    sfida: ['cslez4_3_03_io_interrupts_03', 'Consegna e riconoscimento di un interrupt']
  }
});
