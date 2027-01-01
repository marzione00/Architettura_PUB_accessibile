'use strict';
SL.unita543 = (() => {
  const insieme = (p) => Math.min(3, p.w - 1, p.c);
  // fase: 0 la dotazione · 1 U1 si blocca · 2 i worker rimasti · 3 l'esecuzione
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], m = insieme(p), wu = (o.w - 3 * 10) / 4;
    els.push(el.nota(pre + 't0', o.x, o.y, 'THREAD UTENTE · visti dal programma', 'mono'));
    for (let k = 0; k < 4; k++) {
      const blocco = k === 0 && f >= 1, esegue = f === 3 && k >= 1 && k <= m;
      els.push(el.cella(pre + 'u' + k, o.x + k * (wu + 10), o.y + 24, wu, 34, 'U' + (k + 1), blocco ? 'err' : esegue ? 'att' : 'on', { gi: blocco ? 'in lettura' : esegue ? 'esegue su W' + (k + 1) : 'pronto', piccola: true }));
    }
    els.push(el.nota(pre + 't1', o.x, o.y + 84, 'THREAD DEL KERNEL · visti dallo scheduler', 'mono'));
    for (let k = 0; k < p.w; k++) {
      const blocco = k === 0 && f >= 1, esegue = f === 3 && k >= 1 && k <= m;
      els.push(el.cella(pre + 'w' + k, o.x + k * (wu + 10), o.y + 108, wu, 34, 'W' + (k + 1), blocco ? 'err' : esegue ? 'att' : 'on', { gi: blocco ? 'bloccato' : esegue ? 'core ' + (k - 1) : 'disponibile', piccola: true }));
    }
    if (el.testo) {
      const stati = els.filter(e => e.t === 'cella').map(e => e.txt + ' ' + e.gi);
      els.forEach(e => { e.desc = false; });
      els.push(el.testo(pre + 'lettura', 'Thread utente. ' + stati.slice(0, 4).join(', ') + '. Thread del kernel. ' + stati.slice(4).join(', ') + '.'));
    }
    return els;
  };
  return { insieme, quadro };
})();
SL.registra('5.4.3', {
  titolo: 'Chi decide quale thread eseguire?',
  obiettivo: 'Obiettivo: distinguere le scelte della libreria da quelle del kernel e calcolare quanti thread possono eseguire insieme durante una lettura bloccante.',
  concetti: [['thread', 'Thread del programma'], ['privilegi', 'Thread del kernel'], ['strati', 'L’associazione fra i due livelli']],
  filigrana: ['thread', 'strati', 'privilegi'],
  richiami: {
    carte: [
      { sim: 'thread', da: 'Dall’unità 5.4.2', t: 'Concorrenza e parallelismo', d: 'Nel modello un core esegue un thread alla volta. Più thread pronti possono quindi alternarsi anche su un solo core.' },
      { sim: 'process', da: 'Dall’unità 4.2.4', t: 'La chiamata bloccante', d: 'Una lettura bloccante su una pipe vuota con almeno uno scrittore aperto può sospendere il chiamante in attesa di dati.' },
      { sim: 'coda', da: 'Dall’unità 5.3.1', t: 'Lo scheduler', d: 'Lo scheduler assegna i core alle entità che conosce.' }
    ],
    domanda: { d: 'Prima di proseguire: lo scheduler del kernel può scegliere direttamente fra due flussi che solo una libreria distingue?', o: [
      { t: 'No, assegna i core soltanto alle entità che conosce', ok: true, fb: 'La libreria sceglie quale dei due flussi far avanzare quando riceve tempo di CPU.' },
      { t: 'Sì, se il core è libero', fb: 'Un core libero è assegnato a una delle entità note al kernel.' },
      { t: 'Sì, attraverso la libreria', fb: 'La libreria effettua una scelta distinta da quella del kernel.' }
    ] }
  },
  idea: {
    titolo: 'Due livelli di thread',
    termini: ['thread utente', 'thread del kernel', 'modello uno a uno'],
    testo: [
      'Un programma ha quattro attività, da U1 a U4. La libreria conserva per ciascun [[thread utente]] i dati necessari a riprendere il lavoro. Lo scheduler del sistema operativo sceglie fra le entità a cui può assegnare una CPU. Nel modello ciascuna di queste entità si chiama [[thread del kernel]] e si indica con W. Un thread W può eseguire codice del programma.',
      'Nel modello molti a uno, la libreria alterna U1, U2, U3 e U4 su un solo thread W1. Può passare da un’attività all’altra senza entrare nel kernel. Se però U1 effettua una lettura che blocca W1 nel kernel, gli altri tre restano pronti nella libreria e nessuno di loro può avanzare. Il risultato cambia se la libreria usa operazioni non bloccanti o dispone di altri thread W.',
      { fig: 'scena', w: 720, h: 170, titolo: 'Quattro thread utente e due thread del kernel', nota: 'La lettura di U1 blocca W1. In questa traccia la libreria assegna U2 a W2. Avrebbe potuto scegliere anche U3 o U4.', els: SL.unita543.quadro('g', { w: 2, c: 4 }, 3, { x: 10, y: 0, w: 700 }) },
      'Con due thread del kernel e quattro attività la libreria può adottare un modello molti a molti. Mentre W1 è bloccato, W2 può eseguire U2, U3 e U4 a turno. Anche con quattro core disponibili, solo una delle tre attività può essere in esecuzione in un dato istante.',
      'Nel [[modello uno a uno]] ogni thread utente corrisponde a un thread distinto del kernel. È il caso dei thread POSIX su Linux con la libreria NPTL. Se la lettura di U1 blocca W1, con quattro core disponibili possono eseguire insieme U2, U3 e U4. Con due core possono eseguirne al massimo due. Il limite è il minore fra il numero di attività pronte, i thread W utilizzabili e i core disponibili. Raggiungerlo richiede che gli abbinamenti siano possibili e che lo scheduler li effettui.'
    ]
  },
  esperimento: {
    faremo: [
      'Un programma ha quattro thread utente. Si scelgono il numero di thread del kernel e il numero di core disponibili per il programma. La lettura di U1 blocca W1 per tutta la parte restante della traccia.',
      'Il laboratorio mostra una possibile assegnazione che utilizza tutti i core necessari, nei limiti dei thread W rimasti disponibili. I thread in attesa del turno restano distinti da quelli bloccati nella lettura.'
    ],
    vedrai: [
      ['thread', 'I thread utente', 'In alto: i quattro thread del programma, con il loro stato.'],
      ['privilegi', 'I thread del kernel', 'La seconda riga mostra i thread W del programma e il core assegnato a ciascuno di quelli in esecuzione.']
    ]
  },
  lab: {
    titolo: 'Quali attività possono proseguire durante la lettura',
    scena: { w: 860, h: 172 },
    atti: ['La dotazione', 'Il blocco', 'L’esecuzione'],
    controlli: [
      { id: 'w', tipo: 'scelta', eti: 'Thread del kernel', opzioni: [[1, '1 · molti a uno'], [2, '2 · molti a molti'], [4, '4 · uno a uno']], valore: 2 },
      { id: 'c', tipo: 'scelta', eti: 'Core', opzioni: [[1, '1'], [2, '2'], [4, '4']], valore: 4 }
    ],
    nota: 'Ogni core esegue un thread per volta. Se ci sono meno di quattro thread W, la libreria può assegnare ogni attività pronta a qualunque W libero. Durante la lettura non vengono creati altri W.',
    previsione: {
      domanda: (p) => 'Per U1, U2, U3 e U4 il programma dispone di ' + (p.w === 1 ? 'un solo thread del kernel' : p.w + ' thread del kernel') + '. Core disponibili ' + p.c + '. La lettura di U1 blocca W1 nel kernel. Al massimo quanti degli altri tre thread utente possono eseguire insieme?',
      opzioni: () => [0, 1, 2, 3].map((v) => [v, v === 0 ? 'Nessuno' : String(v)])
    },
    confronto: (pred, esito, p) => 'La previsione era di ' + pred + ' thread in esecuzione. Il massimo è ' + esito + '. ' + (pred === esito ? 'La previsione è corretta.' : 'Per le tre attività pronte la disponibilità è di ' + (p.w - 1) + ' thread W utilizzabili e ' + p.c + ' core. Occorre prendere il minimo dei tre valori.'),
    costruisci(p) {
      const U = SL.unita543, m = U.insieme(p), passi = [], disp = p.w - 1;
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Thread in coda', String(f === 0 ? 4 : f === 3 ? 3 - m : 3), 'a'], ['W liberi', String(f === 0 ? p.w : f === 3 ? disp - m : disp)], ['In esecuzione', f === 3 ? String(m) : '·', 'c']], els: U.quadro('q', p, f, { x: 20, y: 0, w: 820 }) }, extra));

      P(0, 0, 'Prima della lettura', 'Prima della lettura i quattro thread utente sono tutti pronti. ' + (p.w === 4 ? 'Ognuno ha il proprio thread del kernel.' : p.w === 1 ? 'La libreria li alterna su W1.' : 'La libreria può assegnarli a W1 e W2.') + ' Il programma dispone di ' + p.c + ' core.', {});
      P(1, 1, 'U1 si blocca', 'U1 esegue su W1 e chiede una lettura bloccante. I dati mancano e il kernel sospende W1. U2, U3 e U4 sono ancora pronti.', { chiedi: { d: 'Quanti thread W del programma restano utilizzabili durante la lettura?', o: ['Nessuno', 'Uno', 'Due', 'Tre'], g: disp, no: 'Dal numero iniziale di thread W va tolto W1, che attende i dati.' } });
      P(2, 1, 'I thread disponibili', disp === 0 ? 'Finché W1 resta bloccato, la libreria non può far avanzare le altre tre attività, anche con core liberi.' : disp === 1 ? 'Solo W2 è disponibile. La libreria può scegliere una delle tre attività pronte e farla eseguire su W2.' : 'W2, W3 e W4 sono disponibili e ciascuno può eseguire il proprio thread utente. Per farli avanzare tutti insieme servono tre core.', { calc: p.w + ' − 1 = ' + disp });
      const esecuzione = Array.from({ length: m }, (_, k) => 'U' + (k + 2) + ' su W' + (k + 2) + ' al core ' + k);
      const coda = m === 1 ? ' Due attività attendono il turno.' : m === 2 ? ' Una sola attività attende il turno.' : ' Tutte le attività pronte hanno ricevuto un core.';
      P(3, 2, m ? 'Una possibile assegnazione' : 'Il programma attende', m ? 'La traccia assegna ' + esecuzione.join(', ') + '.' + coda : 'Il programma non può avanzare. Gli altri processi del sistema possono usare i core liberi.', { calc: 'min(3, ' + disp + ', ' + p.c + ') = ' + m, esito: [m + ' in esecuzione', ''] });
      return { passi, esito: m };
    }
  },
  bilancio: {
    regola: [
      'Un thread utente può avanzare solo se ha a disposizione sia un thread del kernel sia un core.',
      'Il massimo simultaneo è limitato dal numero di attività pronte, dai thread del kernel utilizzabili e dai core disponibili. Nel modello uno a uno il blocco di W1 lascia agli altri thread la possibilità di avanzare.'
    ],
    errori: [
      ['Contare soltanto i core.', 'A ogni attività in esecuzione serve anche un thread W.'],
      ['Confondere un thread pronto con uno bloccato.', 'Nel modello molti a uno la lettura blocca W1. Gli altri thread utente restano pronti in attesa che W1 torni disponibile.'],
      ['Ritenere il modello molti a uno adatto a più core.', 'Il kernel conosce una sola entità, e le assegna al più un core.']
    ],
    saFare: ['Distinguere thread utente e thread del kernel.', 'Prevedere l’effetto di una chiamata bloccante nei diversi modelli.', 'Calcolare il numero dei thread che eseguono insieme.'],
    esercizi: [
      { d: 'Un programma ha 6 thread utente pronti, associati a 3 thread del kernel, ed è eseguito su 8 core. Nessun thread è bloccato. Ogni attività può usare qualunque thread del kernel disponibile. Quante possono eseguire al massimo nello stesso istante?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'Il minore fra 6, 3 e 8 è 3.',
        diagnosi: [
          { se: ['6', 'sei'], msg: 'I thread del kernel sono 3 e ciascuno esegue un solo thread utente per volta.' },
          { se: ['8', 'otto'], msg: 'Otto sono i core. Mancano i thread del kernel per impiegarli tutti.' }
        ],
        altro: 'Il numero è diverso. Si consideri il minore fra thread pronti, thread del kernel e core.',
        indizi: ['Thread pronti: 6.', 'Thread del kernel: 3. Core: 8.', 'Il minore è 3.'],
        svolgimento: ['Pronti: 6.', 'Thread del kernel: 3.', 'Core: 8.', 'In esecuzione: 3.'] },
      { d: 'Nel modello molti a uno, una lettura sospende nel kernel l’unico thread W. Che cosa accade agli altri thread utente del programma?', guida: 'Si scelga la risposta.', o: [
        { t: 'Quelli pronti restano in attesa che W torni disponibile', ok: true, fb: 'Il kernel conosce una sola entità, e l’ha sospesa.' },
        { t: 'Proseguono sui core liberi', fb: 'Senza un thread del kernel disponibile, i core liberi sono inutili.' },
        { t: 'Sono terminati', fb: 'Nessuna entità li termina. Restano pronti, in attesa che la lettura si concluda.' }] },
      { d: 'Quale costo può crescere passando dal modello molti a uno a quello uno a uno?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il costo di mantenere più entità di scheduling nel kernel', ok: true, fb: 'Il kernel conserva lo stato di ciascun thread W e può sceglierlo separatamente. Un cambio può avvenire anche per effetto di un interrupt del timer.' },
        { t: 'Un blocco arresta l’intero programma', fb: 'Questo è il difetto di molti a uno.' },
        { t: 'Il programma può impiegare un solo core', fb: 'Anche questo è un limite di molti a uno.' }] }
    ],
    sfida: ['cslez5_4_03_threads', 'Modelli di associazione tra thread']
  }
});
