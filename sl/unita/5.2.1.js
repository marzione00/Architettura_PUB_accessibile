'use strict';
SL.unita521 = (() => {
  const finali = (p) => ({
    padre: p.x + Number(p.chi === 'padre' || p.chi === 'entrambi'),
    figlio: p.chi === 'errore' ? null : p.x + Number(p.chi === 'figlio' || p.chi === 'entrambi')
  });
  const chiave = (p) => { const f = finali(p); return f.figlio === null ? 'errore' : f.padre + ',' + f.figlio; };
  // Fasi 0, 1, 2: chiamata, ritorno e letture. 3, 4, 5: prima scrittura. 6: incremento dell’altro processo.
  const stato = (p, f) => {
    const errore = p.chi === 'errore', figlio = !errore && f > 0;
    const primo = p.chi === 'entrambi' ? 'padre' : p.chi;
    const copia = figlio && primo !== 'nessuno' && f >= 4;
    const b12 = p.x + Number(f === 6 && p.chi === 'entrambi'), b20 = p.x + Number(f >= 5);
    const blocco = (chi) => copia && primo === chi ? 20 : 12;
    return { errore, figlio, primo, copia, b12, b20, blocco, leggi: (chi) => blocco(chi) === 20 ? b20 : b12 };
  };
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], w3 = (o.w - 2 * o.gap) / 3;
    const { errore, figlio, primo, copia, b12, b20, blocco } = stato(p, f);
    const pagina = (chi) => f === 3 && primo === chi ? 'err' : f === 4 && primo === chi ? 'att' : 'on';
    els.push(el.box(pre + 'pp', o.x, o.y, w3, o.h, 'chiamante · PID 80', f === 0 ? 'chiama fork' : errore ? 'fork restituisce −1' : 'padre · ritorno 81', f === 1 ? (errore ? 'err' : 'att') : 'on', { cls: 'stretta' }),
      el.box(pre + 'tp', o.x + w3 + o.gap, o.y, w3, o.h, 'PID 80 · pagina di x', 'blocco ' + blocco('padre'), pagina('padre'), { cls: 'stretta' }),
      el.box(pre + 'b0', o.x + 2 * (w3 + o.gap), o.y, w3, o.h, 'memoria · blocco 12', 'x = ' + b12, f === 2 || f === 6 ? 'att' : 'on', { cls: 'stretta' }));
    if (figlio) els.push(el.box(pre + 'pf', o.x, o.y + o.h + 14, w3, o.h, 'figlio · PID 81', 'fork restituisce 0', f === 1 ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'tf', o.x + w3 + o.gap, o.y + o.h + 14, w3, o.h, 'PID 81 · pagina di x', 'blocco ' + blocco('figlio'), pagina('figlio'), { cls: 'stretta' }));
    if (copia) els.push(el.box(pre + 'b1', o.x + 2 * (w3 + o.gap), o.y + o.h + 14, w3, o.h, 'memoria · blocco 20', 'x = ' + b20, 'att', { cls: 'stretta' }));
    return els;
  };
  return { finali, chiave, quadro, stato };
})();
SL.registra('5.2.1', {
  titolo: 'Creazione per duplicazione',
  obiettivo: 'Obiettivo: distinguere i tre esiti di fork e calcolare quanto vale una variabile privata dopo le scritture del padre e del figlio.',
  concetti: [['fork', 'Un processo ne genera un altro'], ['process', 'I valori restituiti da fork'], ['memory', 'La copia avviene alla prima scrittura']],
  filigrana: ['fork', 'process', 'memory'],
  richiami: {
    carte: [
      { sim: 'process', da: 'Dall’unità 5.1.1', t: 'Lo spazio di indirizzamento', d: 'Due tabelle diverse possono far corrispondere lo stesso indirizzo virtuale a un unico blocco fisico.' },
      { sim: 'tabella', da: 'Dall’unità 5.1.4', t: 'Il PCB', d: 'Il kernel conserva nella scheda di ciascun processo il PID e i riferimenti alle sue risorse.' },
      { sim: 'privilegi', da: 'Dall’unità 2.5.1', t: 'La chiamata di sistema', d: 'La richiesta di un servizio al kernel.' }
    ],
    domanda: { d: 'Prima di proseguire: due processi hanno tabelle delle pagine che conducono al medesimo blocco fisico. Le sole letture dei due processi possono modificare i dati di quel blocco?', o: [
      { t: 'No, nessuno dei due può alterare i dati letti dall’altro', ok: true, fb: 'Per cambiare il contenuto della memoria ordinaria occorre una scrittura.' },
      { t: 'Sì, le letture interferiscono', fb: 'Una lettura lascia il contenuto invariato.' },
      { t: 'Sì, il blocco appartiene a un solo processo', fb: 'Le tabelle di più processi possono indicare lo stesso blocco anche per dati condivisi in scrittura.' }
    ] }
  },
  idea: {
    titolo: 'La duplicazione di un processo',
    termini: ['fork', 'copia su scrittura'],
    testo: [
      'Il processo 80 esegue `pid = fork()`. Se [[fork]] riesce, il kernel crea un figlio, per esempio con PID 81. Entrambi proseguono dal punto che segue la chiamata. Il padre trova 81 in `pid` e il figlio vi trova 0. Il risultato permette quindi di scegliere due rami diversi del programma. L’ordine in cui i due processi li eseguono dipende dallo scheduler.',
      'Se la creazione fallisce, solo il processo 80 prosegue. La funzione C restituisce −1 e indica la causa in `errno`. Il programma deve distinguere `pid < 0`, `pid == 0` e `pid > 0`. Un controllo che raggruppi tutti i valori diversi da zero confonde il fallimento con la riuscita nel padre.',
      { fig: 'scena', w: 720, h: 138, titolo: 'Dopo fork, il figlio ha incrementato x', nota: 'Nel blocco 20 il figlio legge 7. Il padre legge ancora 6 nel blocco 12.', els: SL.unita521.quadro('g', { x: 6, chi: 'figlio' }, 5, { x: 10, y: 0, w: 700, gap: 12, h: 54 }) },
      'Prima di fork la variabile privata x vale 6. Il figlio riceve lo stesso valore e può modificarlo indipendentemente dal padre. Linux evita di duplicare subito i dati con la [[copia su scrittura]]. Nell’esempio entrambe le tabelle indicano il blocco 12 e impediscono temporaneamente le scritture. Una regione che i processi hanno invece scelto di condividere in scrittura mantiene la condivisione.',
      'Quando il figlio tenta di incrementare x, la CPU segnala al kernel una violazione della protezione della pagina. Il kernel riconosce che la scrittura è ammessa su una copia privata. Duplica il contenuto nel blocco 20, aggiorna la tabella del figlio e fa ripetere l’istruzione. Il padre legge ancora 6 nel blocco 12. Se ora incrementa anche lui x, ciascuno legge 7.',
      { sottotitolo: 'Quale processo chiama di nuovo fork?' },
      'Se dopo una prima chiamata solo il padre ne esegue una seconda, si contano tre processi. Se entrambi la eseguono, se ne contano quattro. Si suppone che tutte le chiamate riescano e che nessuno termini nel frattempo.',
      'Con tre creazioni successive si ottengono quattro processi disposti a catena se a ogni passo prosegue solo il nuovo figlio. Se invece prosegue sempre il processo iniziale, i tre figli hanno lo stesso padre. In Linux la radice dell’albero dei processi utente è il processo con PID 1 che il kernel avvia durante l’inizializzazione.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgano il valore iniziale di x e l’esito di fork. In caso di successo si può far incrementare x al padre, al figlio, a entrambi o a nessuno dei due.',
      'Si confrontino il numero di blocchi occupati e i valori letti dai processi. Si parta da x uguale a 9 e si verifichi il risultato di due incrementi, uno per processo.'
    ],
    vedrai: [
      ['process', 'I due processi', 'Il processo 80 e, se la creazione riesce, il figlio 81. Per ciascuno compare il risultato di fork.'],
      ['tabella', 'Le tabelle', 'Il numero del blocco che ciascun processo usa per leggere x.'],
      ['memory', 'La memoria fisica', 'Il valore di x nei blocchi in uso.']
    ]
  },
  lab: {
    titolo: 'Padre e figlio dopo fork',
    scena: { w: 860, h: 140 },
    atti: ['Prima di fork', 'Il risultato', 'La scrittura', 'La fine'],
    controlli: [
      { id: 'x', tipo: 'scelta', eti: 'Valore di x', opzioni: [[6, '6'], [9, '9'], [10, '10'], [41, '41']], valore: 6 },
      { id: 'chi', tipo: 'scelta', eti: 'Evento', opzioni: [['figlio', 'incrementa solo il figlio'], ['padre', 'incrementa solo il padre'], ['entrambi', 'incrementano entrambi'], ['nessuno', 'nessun incremento'], ['errore', 'fork fallisce']], valore: 'figlio' }
    ],
    nota: 'Variabile privata in una pagina residente. Quando scrivono entrambi, nel laboratorio comincia il padre. Il blocco 12 può essere riutilizzato da chi ne resta l’unico utente.',
    previsione: {
      domanda: (p) => 'Nel processo 80 la variabile privata x vale ' + p.x + '. ' + (p.chi === 'errore' ? 'La funzione fork restituisce −1. Il ramo di errore lascia x invariata.' : 'La creazione riesce. ' + (p.chi === 'nessuno' ? 'Nessuno modifica x.' : p.chi === 'entrambi' ? 'Padre e figlio incrementano ciascuno la propria x di uno.' : 'Solo il ' + p.chi + ' incrementa x di uno.')) + ' Chi può leggere x e con quale valore?',
      opzioni: (p) => [[p.x + ',' + p.x, p.x + ' in entrambi'], [p.x + ',' + (p.x + 1), p.x + ' nel padre, ' + (p.x + 1) + ' nel figlio'], [(p.x + 1) + ',' + p.x, (p.x + 1) + ' nel padre, ' + p.x + ' nel figlio'], [(p.x + 1) + ',' + (p.x + 1), (p.x + 1) + ' in entrambi'], ['errore', p.x + ' nel solo processo 80']]
    },
    confronto: (pred, esito, p) => {
      const nome = (k) => k === 'errore' ? p.x + ' nel solo processo 80' : k.split(',').join(' nel padre e ') + ' nel figlio';
      const motivo = p.chi === 'errore' ? 'La creazione è fallita.' : p.chi === 'nessuno' ? 'Entrambi leggono nel blocco 12.' : p.chi === 'entrambi' ? 'Ciascuno ha incrementato la propria copia una volta.' : 'Solo il ' + p.chi + ' ha cambiato la propria x.';
      return 'La previsione indicava ' + nome(pred) + '. Si legge ' + nome(esito) + '. ' + (pred === esito ? 'La previsione è corretta. ' : '') + motivo;
    },
    costruisci(p) {
      const U = SL.unita521, passi = [], fin = U.finali(p), entrambi = p.chi === 'entrambi';
      const primo = entrambi ? 'padre' : p.chi, altro = primo === 'padre' ? 'figlio' : 'padre';
      const P = (f, atto, titolo, testo, extra) => {
        const s = U.stato(p, f);
        const hud = [['x nel processo 80', String(s.leggi('padre')), 'a'], ['x nel figlio', s.figlio ? String(s.leggi('figlio')) : 'assente'], ['Blocchi con x', s.copia ? '2' : '1', 'c']];
        const els = U.quadro('q', p, f, { x: 20, y: 0, w: 820, gap: 14, h: 56 });
        passi.push({ atto, titolo, testo, hud, els, ...extra });
      };
      P(0, 0, 'Prima di fork', 'Il processo 80 legge x nel blocco 12. La variabile vale ' + p.x + '. Il processo chiama fork.', {
        chiedi: { d: 'Se la creazione riesce, che cosa restituisce fork nel nuovo processo?', o: ['Il PID del padre', 'Zero', 'Il PID del figlio'], g: 1, no: 'Il figlio riceve zero. Il padre riceve il PID del figlio.' }
      });
      if (p.chi === 'errore') {
        P(1, 1, 'La creazione fallisce', 'La funzione restituisce −1 al processo 80. Solo il chiamante esegue il ramo di errore e può consultare errno.', { calc: 'fork → −1' });
        P(2, 3, 'Il solo chiamante', 'Il processo 80 legge ancora ' + p.x + ' nel blocco 12. Il kernel non ha creato alcun figlio.', { esito: ['solo PID 80', ''] });
        return { passi, esito: U.chiave(p) };
      }
      P(1, 1, 'Il figlio 81', 'Il kernel crea il figlio e prepara la sua tabella delle pagine. La voce per x indica il blocco 12 anche nel figlio.', { calc: 'padre: 81 · figlio: 0' });
      P(2, 1, 'Due letture', 'Entrambi leggono ' + p.x + ' nel blocco 12. Per ora le due tabelle consentono solo la lettura di questa pagina.', { calc: 'x = ' + p.x + ' in entrambi' });
      if (p.chi !== 'nessuno') {
        P(3, 2, 'Il ' + primo + ' tenta la scrittura', 'Il ' + primo + ' esegue x = x + 1. La CPU rileva la protezione della pagina e trasferisce il controllo al kernel. Il blocco 12 contiene ancora il valore iniziale.', { calc: 'scrittura sospesa' });
        P(4, 2, 'La copia', 'Il kernel copia la pagina nel blocco 20 e aggiorna la tabella del ' + primo + '. Il ' + altro + ' usa ancora il blocco 12. I due blocchi contengono per ora gli stessi dati.', { calc: primo + ': pagina di x → blocco 20' });
        P(5, entrambi ? 2 : 3, 'La scrittura riesce', 'Il ' + primo + ' ripete la scrittura. Nel blocco 20 x vale ' + (p.x + 1) + '. Il ' + altro + ' legge ancora ' + p.x + ' nel blocco 12.', { calc: p.x + ' + 1 = ' + (p.x + 1) });
        if (entrambi) P(6, 3, 'L’incremento del figlio', 'Il blocco 12 serve ormai solo al figlio. Il kernel può renderlo scrivibile senza duplicarlo. Il figlio parte da ' + p.x + ' e ottiene ' + fin.figlio + ' nel proprio blocco.', { calc: p.x + ' + 1 = ' + fin.figlio });
      } else P(5, 3, 'Le sole letture', 'Entrambi continuano a leggere ' + p.x + ' nel blocco 12. Il kernel ha evitato di copiare questa pagina.');
      passi[passi.length - 1].esito = ['padre ' + fin.padre + ', figlio ' + fin.figlio, ''];
      return { passi, esito: U.chiave(p) };
    }
  },
  bilancio: {
    regola: [
      'Se fork riesce, il padre riceve il PID del figlio e il figlio riceve zero. Se fallisce, il solo chiamante riceve −1.',
      'La variabile privata è indipendente fin dalla creazione. La copia su scrittura permette di rimandare la separazione fisica delle pagine fino a quando serve.'
    ],
    errori: [
      ['Attendersi che una modifica del figlio sia visibile nel padre.', 'La scrittura sulla pagina privata riguarda solo il processo che la esegue.'],
      ['Scambiare i due valori restituiti.', 'Lo 0 va al figlio. Il padre riceve il PID del figlio.'],
      ['Ritenere che fork copi immediatamente l’intera memoria.', 'Nel laboratorio si copia solo la pagina che il primo scrittore deve separare dall’altro processo.']
    ],
    saFare: ['Riconoscere padre e figlio dal valore restituito.', 'Prevedere il valore di una variabile nei due processi.', 'Indicare il momento in cui una pagina è effettivamente copiata.'],
    esercizi: [
      { d: 'Un processo ha una variabile privata n uguale a 20 e chiama fork con successo. Il padre esegue n = n + 5 e il figlio esegue n = n − 3. Quanto vale n nel figlio?', segnaposto: 'Un numero', giuste: ['17', 'diciassette'],
        ok: 'Il figlio parte da 20 e sottrae 3. La somma eseguita dal padre riguarda un’altra cella.',
        diagnosi: [
          { se: ['22'], msg: 'Si ottiene 22 applicando entrambe le operazioni alla stessa variabile. Dopo fork le variabili sono due.' },
          { se: ['25'], msg: 'Questo è il valore nel padre.' },
          { se: ['20'], msg: 'Il figlio ha eseguito la propria sottrazione.' }
        ],
        altro: 'Il valore è diverso. Si applichi al valore di partenza soltanto l’operazione del figlio.',
        indizi: ['Al momento di fork, n vale 20 in entrambi.', 'Il figlio esegue n = n − 3.', '20 − 3 = 17.'],
        svolgimento: ['Dopo fork: padre 20, figlio 20.', 'Padre: 20 + 5 = 25.', 'Figlio: 20 − 3 = 17.'] },
      { d: 'Immediatamente dopo fork, un processo esamina il valore restituito e trova 4312. Quale conclusione può trarre?', guida: 'Si scelga la risposta.', o: [
        { t: 'È il padre e 4312 è il PID del figlio', ok: true, fb: 'Soltanto il padre riceve un numero positivo.' },
        { t: 'È il figlio, e 4312 è il proprio PID', fb: 'Al figlio fork restituisce 0.' },
        { t: 'È il figlio, e 4312 è il PID del padre', fb: 'Al figlio fork restituisce 0, qualunque sia il PID del padre.' }] },
      { d: 'Una pagina privata residente è gestita con copia su scrittura. Dopo fork, padre e figlio si limitano a leggerla. Quante copie fisiche di quella pagina esistono?', guida: 'Si scelga la risposta.', o: [
        { t: 'Una, condivisa in sola lettura', ok: true, fb: 'La copia su scrittura duplica una pagina soltanto alla prima modifica.' },
        { t: 'Due, una per processo', fb: 'Questo sarebbe il caso senza la copia su scrittura.' },
        { t: 'Nessuna, poiché la pagina resta al padre', fb: 'Il figlio la raggiunge attraverso la propria tabella e può leggerla.' }] }
    ],
    sfida: ['cslez5_2_01_process_control', 'Valori restituiti da fork']
  }
});
