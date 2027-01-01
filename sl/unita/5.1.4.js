'use strict';
SL.unita514 = (() => {
  const TB = { 0: 5, 1: 7, 2: 9 };
  // fase: 0 le schede · 1 A chiede il disco · 2 lo scheduler sceglie B · 3 B accede alla memoria · 4 il disco · 5 il bilancio
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], arr = p.not === 'si', w2 = (o.w - 12) / 2, w3 = (o.w - 24) / 3;
    const statoA = f === 0 ? 'in esecuzione' : f >= 4 && arr ? 'pronto' : 'bloccato', codaA = f === 0 ? 'nessuna coda' : f >= 4 && arr ? 'coda dei pronti' : 'attesa lettura D';
    const statoB = f <= 1 ? 'pronto' : 'in esecuzione';
    els.push(el.box(pre + 'a', o.x, o.y, w2, o.h, 'scheda · PID 34 · A', statoA + ' · ' + codaA, f === 1 || f === 4 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + w2 + 12, o.y, w2, o.h, 'scheda · PID 35 · B', statoB + (f <= 1 ? ' · coda dei pronti' : ' · tabella TB'), f === 2 ? 'att' : 'on', { cls: 'stretta' }));
    els.push(el.box(pre + 'q1', o.x, o.y + o.h + 14, w3, o.h, 'coda dei pronti', f <= 1 ? 'B' : f >= 4 && arr ? 'A' : 'vuota', f === 2 || (f === 4 && arr) ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'q2', o.x + w3 + 12, o.y + o.h + 14, w3, o.h, 'attesa lettura di A', f >= 1 && !(f >= 4 && arr) ? 'A' : 'vuota', f === 1 || f === 4 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'tb', o.x + 2 * (w3 + 12), o.y + o.h + 14, w3, o.h, 'TB · pagina ' + p.pag, f >= 3 ? '→ blocco ' + TB[p.pag] : f === 2 ? 'in uso' : '·', f === 3 ? 'att' : f >= 2 ? 'on' : '', { cls: 'stretta' }));
    return els;
  };
  return { TB, quadro };
})();
SL.registra('5.1.4', {
  titolo: 'Quali dati conserva il kernel',
  obiettivo: 'Obiettivo: collegare i dati della scheda di un processo al cambio di contesto, alla traduzione degli indirizzi e al risveglio dopo una lettura.',
  concetti: [['tabella', 'Una scheda per processo'], ['coda', 'Le code e i riferimenti alle schede'], ['memory', 'Il riferimento alla tabella delle pagine']],
  filigrana: ['tabella', 'coda', 'process'],
  richiami: {
    carte: [
      { sim: 'interrupt', da: 'Dall’unità 4.3.2', t: 'La notifica del dispositivo', d: 'Un interrupt segnala un evento. Il driver deve ancora verificare lo stato del dispositivo e stabilire quale richiesta è stata servita.' },
      { sim: 'register', da: 'Dall’unità 5.1.3', t: 'Il cambio di contesto', d: 'Il kernel conserva per ogni processo i valori necessari a riprendere l’esecuzione.' },
      { sim: 'coda', da: 'Dall’unità 5.1.2', t: 'Pronto e bloccato', d: 'Al processo pronto manca il turno, al processo bloccato manca un evento.' },
      { sim: 'tabella', da: 'Dall’unità 5.1.1', t: 'La tabella delle pagine', d: 'Per ogni pagina presente indica il blocco di memoria fisica corrispondente e i permessi di accesso.' }
    ],
    domanda: { d: 'Prima di proseguire: il disco completa una lettura. Come fa il kernel a individuare l’unico processo sospeso per quella lettura?', o: [
      { t: 'Con la registrazione compiuta al momento della richiesta', ok: true, fb: 'Il kernel registra per ogni processo in attesa l’evento atteso.' },
      { t: 'Con una richiesta al processo in esecuzione', fb: 'Il kernel può riconoscere la richiesta anche se nessun processo usa la CPU.' },
      { t: 'Con il risveglio di tutti i processi bloccati', fb: 'Gli altri processi potrebbero attendere operazioni ancora in corso.' }
    ] }
  },
  idea: {
    titolo: 'La scheda del processo',
    termini: ['pcb', 'coda di attesa'],
    testo: [
      'Alla creazione di un processo, il kernel gli assegna un PID e prepara una scheda, il blocco di controllo del processo ([[pcb|PCB]], process control block). Per identificarlo registra anche il PID del processo che lo ha creato (PPID) e informazioni sull’utente, come il suo identificatore (UID).',
      'Oltre all’identità, la scheda raccoglie tre gruppi di informazioni. Il contesto salvato comprende il PC, il puntatore alla pila, i registri e i flag necessari alla ripresa. Per scegliere a chi assegnare la CPU il kernel tiene traccia dello stato, della priorità e del tempo di CPU già usato. I riferimenti alle risorse permettono di ritrovare le strutture della memoria e i file aperti. Questi dati possono risiedere in strutture collegate al PCB.',
      'Un processo sospeso per una lettura compare in una [[coda di attesa]] legata alla condizione che deve verificarsi. Quando il dispositivo segnala un completamento, il driver controlla a quale richiesta si riferisce e ne verifica l’esito. Se i dati attesi da A sono disponibili, il kernel aggiorna lo stato di A e lo inserisce fra i pronti. Le code possono contenere riferimenti ai PCB, senza copiare ogni volta l’intera scheda.',
      { fig: 'scena', w: 720, h: 138, titolo: 'La lettura di A è conclusa', nota: 'La scheda di A passa nella coda dei pronti. B resta in esecuzione, con la sua tabella TB.', els: SL.unita514.quadro('g', { pag: 2, not: 'si' }, 4, { x: 10, y: 0, w: 700, h: 54 }) },
      'Il laboratorio usa due processi e una sola CPU. A si sospende per leggere dal disco D. Lo scheduler sceglie B e il dispatcher ripristina i suoi registri. Dal PCB di B ricava anche il riferimento alla tabella delle pagine TB. In questo esempio TB associa la pagina 2 al blocco 9. Se il gestore risveglia A, B prosegue fino al termine del turno e TB resta attiva.',
      'Quando un processo termina, il sistema rilascia risorse come i riferimenti ai file aperti. Nei sistemi Unix il kernel può conservare ancora il PID e l’esito, in modo che il processo padre possa raccoglierlo. Il capitolo 5.2 segue anche questa fase.'
    ]
  },
  esperimento: {
    faremo: [
      'In questo esempio le pagine 0, 1 e 2 di B corrispondono ai blocchi 5, 7 e 9. Si sceglie la pagina a cui B accede mentre A aspetta il disco D.',
      'Il disco può completare la lettura di A, segnalare la fine di un’altra richiesta oppure rimanere in attività. Il confronto mostra quando la scheda di A torna fra i pronti.'
    ],
    vedrai: [
      ['tabella', 'Le schede', 'Per A e B compaiono il PID e lo stato. Durante il turno di B è indicata anche la tabella attiva.'],
      ['coda', 'Le code', 'La coda dei pronti raccoglie chi attende la CPU. La seconda coda riguarda soltanto la lettura richiesta da A.'],
      ['memory', 'La tabella di B', 'La voce di TB relativa alla pagina richiesta individua il blocco di memoria.']
    ]
  },
  lab: {
    titolo: 'L’impiego delle schede',
    scena: { w: 860, h: 140 },
    atti: ['Le schede', 'La richiesta', 'Il turno di B', 'Il disco'],
    controlli: [
      { id: 'pag', tipo: 'scelta', eti: 'B accede alla pagina', opzioni: [[0, '0'], [1, '1'], [2, '2']], valore: 2 },
      { id: 'not', tipo: 'scelta', eti: 'Risposta del disco', opzioni: [['si', 'lettura di A completata'], ['altra', 'altra richiesta completata'], ['no', 'nessun completamento']], valore: 'si' }
    ],
    nota: 'B conserva la CPU per tutto il suo turno. In TB le pagine 0, 1 e 2 corrispondono ai blocchi 5, 7 e 9. Sono mostrate solo le code rilevanti per A e B.',
    previsione: {
      domanda: (p) => 'A è sospeso in attesa di una lettura dal disco D. Durante il turno di B ' + (p.not === 'si' ? 'il gestore conferma che i dati di A sono disponibili.' : p.not === 'altra' ? 'il disco completa soltanto un’altra richiesta.' : 'il disco non segnala alcun completamento.') + ' B prosegue il turno. In quale stato si trova A?',
      opzioni: () => [['esecuzione', 'In esecuzione'], ['pronto', 'Pronto'], ['bloccato', 'Bloccato']]
    },
    confronto: (pred, esito, p) => {
      const nome = pred === 'esecuzione' ? 'in esecuzione' : pred;
      const motivo = p.not === 'si' ? 'Il kernel ha risvegliato A e B conserva la CPU.' : p.not === 'altra' ? 'La notifica riguarda una richiesta diversa da quella di A.' : 'La lettura di A è ancora in corso.';
      return 'La previsione indicava ' + nome + '. A è ' + esito + '. ' + motivo + (pred === esito ? ' La previsione è corretta.' : '');
    },
    costruisci(p) {
      const U = SL.unita514, passi = [], arr = p.not === 'si', bl = U.TB[p.pag];
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, h: 56 });
      const hud = (f) => [['Stato di A', f === 0 ? 'in esecuzione' : f >= 4 && arr ? 'pronto' : 'bloccato', 'a'], ['CPU', f === 0 ? 'A' : f === 1 ? 'kernel' : 'B'], ['Pagina ' + p.pag, f >= 3 ? 'blocco ' + bl : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Due schede', 'Il kernel identifica A con il PID 34 e B con il PID 35. A usa la CPU. Solo B è nella coda dei pronti.', {});
      P(1, 1, 'La richiesta di A', 'A deve attendere i dati del disco D. Il kernel salva il contesto di A e collega il PCB 34 alla coda di attesa della lettura. Lo scheduler sceglie B.', { calc: 'PCB 34 → attesa della lettura', chiedi: { d: 'Da quale struttura ricava il dispatcher il riferimento alla tabella da attivare?', o: ['Dal PCB di B', 'Dal PCB di A', 'Dal registro del disco'], g: 0, no: 'La tabella da attivare appartiene al processo che sta per ricevere la CPU.' } });
      P(2, 2, 'Il turno di B', 'Il dispatcher usa il PCB 35 per ripristinare i registri di B e attivarne la tabella TB. B lascia la coda dei pronti ed entra in esecuzione.', { calc: 'PCB 35 → tabella TB' });
      P(3, 2, 'L’accesso alla memoria', 'B accede alla pagina ' + p.pag + '. La voce corrispondente in TB indica il blocco ' + bl + ' della memoria fisica. La posizione del byte nel blocco rimane invariata.', { calc: 'pagina ' + p.pag + ' → blocco ' + bl });
      const evento = arr ? 'I dati di A sono disponibili' : p.not === 'altra' ? 'Un’altra richiesta è conclusa' : 'La lettura è ancora in corso';
      const testo = arr ? 'Il gestore verifica il buon esito della lettura di A. Il kernel risveglia A, ne aggiorna il PCB e lo inserisce fra i pronti.' : p.not === 'altra' ? 'Il gestore riconosce che il completamento segnalato dal disco riguarda una richiesta diversa. I dati di A mancano ancora.' : 'Il disco D non ha ancora segnalato alcun completamento. La condizione per risvegliare A resta insoddisfatta.';
      P(4, 3, evento, testo + ' B prosegue il turno.', { calc: arr ? 'PCB 34 → coda dei pronti' : 'PCB 34 resta in attesa della lettura' });
      P(5, 3, 'La posizione delle schede', (arr ? 'Al processo A manca soltanto la CPU. La coda della sua lettura è vuota.' : 'A è ancora bloccato sulla lettura e la coda dei pronti è vuota.') + ' La tabella attiva rimane TB perché la CPU è assegnata a B.', { esito: ['A ' + (arr ? 'pronto' : 'bloccato'), ''] });
      return { passi, esito: arr ? 'pronto' : 'bloccato' };
    }
  },
  bilancio: {
    regola: [
      'Il PCB raccoglie identità, contesto della CPU, dati per lo scheduling e riferimenti alle risorse del processo.',
      'Il kernel aggiorna lo stato del processo e i collegamenti alle code interessate. Nel modello il processo in esecuzione è fuori da entrambe le code.'
    ],
    errori: [
      ['Ritenere che alla risposta di un dispositivo il kernel esamini tutti i processi.', 'Il kernel rintraccia chi attende attraverso le informazioni associate alla richiesta completata.'],
      ['Trascurare la tabella delle pagine nel cambio di contesto.', 'Con la tabella sbagliata, un indirizzo potrebbe indicare una cella diversa o risultare inaccessibile.'],
      ['Confondere la coda dei pronti con una coda di attesa.', 'Nella prima si attende il processore, nella seconda un evento.']
    ],
    saFare: ['Elencare il contenuto di un PCB.', 'Seguire una scheda fra coda di attesa e coda dei pronti.', 'Spiegare il modo in cui il dispatcher individua la tabella di un processo.'],
    esercizi: [
      { d: 'Il gestore verifica che i dati richiesti da un processo bloccato sul disco D sono disponibili. Al risveglio come cambia la posizione del suo PCB nel modello?', guida: 'Si scelga la risposta.', o: [
        { t: 'Lo sposta dalla coda di attesa di D alla coda dei pronti', ok: true, fb: 'Lo stato passa da bloccato a pronto.' },
        { t: 'Lo pone immediatamente in esecuzione', fb: 'Il passaggio fra i pronti precede la scelta dello scheduler, anche se la CPU è libera.' },
        { t: 'Lo lascia nella coda di D fino al turno successivo', fb: 'L’evento si è verificato, e la permanenza in tale coda sarebbe priva di ragione.' }] },
      { d: 'La tabella di un processo associa le pagine 0, 1, 2 e 3 ai blocchi 12, 4, 9 e 6. Il processo accede a un indirizzo della pagina 3. In quale blocco della memoria fisica si trova il dato?', segnaposto: 'Un numero', giuste: ['6', 'sei'],
        ok: 'La quarta voce della tabella, quella della pagina 3, indica il blocco 6.',
        diagnosi: [
          { se: ['9', 'nove'], msg: 'Il blocco 9 corrisponde alla pagina 2. Le pagine sono numerate da 0.' },
          { se: ['3', 'tre'], msg: 'Tre è il numero della pagina. Il blocco si legge nella tabella.' }
        ],
        altro: 'Il numero è diverso. Si contino le voci della tabella a partire dalla pagina 0.',
        indizi: ['La pagina 0 corrisponde al blocco 12.', 'La pagina 1 al 4, la pagina 2 al 9.', 'La pagina 3 al blocco 6.'],
        svolgimento: ['Pagine 0, 1, 2, 3 → blocchi 12, 4, 9, 6.', 'Pagina 3 → blocco 6.'] },
      { d: 'Nel modello del capitolo, quale elemento non è memorizzato nel PCB?', guida: 'Si scelga la risposta.', o: [
        { t: 'Le istruzioni del programma', ok: true, fb: 'Le istruzioni si trovano nella memoria del processo. Il PCB contiene i dati con cui il kernel lo gestisce.' },
        { t: 'Il contatore di programma salvato', fb: 'Fa parte dei registri salvati al cambio di contesto.' },
        { t: 'Il riferimento alla tabella delle pagine', fb: 'Il dispatcher usa questo riferimento per attivare le traduzioni del processo scelto.' }] }
    ],
    sfida: ['cslez5_1_03_processes', 'Contesto salvato e PCB']
  }
});
