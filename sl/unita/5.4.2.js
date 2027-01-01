'use strict';
SL.unita542 = (() => {
  const durata = (p) => Math.ceil(p.n / p.k);
  const nome = (p, i) => 'T' + (p.ordine === 'inv' ? p.n - i : i + 1);
  // Nei due esempi a turni ogni thread torna in coda dopo 1 ms.
  const griglia = (pre, p, fatti, o) => {
    const el = SL.el, els = [], righe = [], T = durata(p) * (o.giri || 1);
    for (let c = 0; c < p.k; c++) {
      els.push(el.nota(pre + 'n' + c, o.x, o.y + c * 40 + 8, 'core ' + c, 'mono'));
      const riga = [];
      for (let t = 0; t < Math.min(fatti, T); t++) {
        const i = (t % durata(p)) * p.k + c, occupato = i < p.n;
        const valore = occupato ? nome(p, i) : 'libero';
        const stato = occupato ? (t === fatti - 1 && !o.fine ? 'att' : 'on') : 'off';
        els.push(el.cella(pre + c + 't' + t, o.x + 76 + t * (o.wc + 4), o.y + c * 40, o.wc, 32, valore, stato, { piccola: true, gi: c === p.k - 1 ? String(t) : '' }));
        riga.push(valore);
      }
      righe.push(riga);
    }
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const descr = righe[0].map((_, t) => 'Da ' + t + ' a ' + (t + 1) + ' ms, ' + righe.map((r, c) => 'core ' + c + ' ' + r[t]).join(', ') + '.');
      els.push(el.testo(pre + 'lettura', descr.join(' ') || 'Nessun turno eseguito. Core disponibili ' + p.k + '.'));
    }
    return els;
  };
  return { durata, nome, griglia };
})();
SL.registra('5.4.2', {
  titolo: 'Concorrenza ed esecuzione simultanea',
  obiettivo: 'Obiettivo: distinguere l’alternanza dalla simultaneità e calcolare quanto impiegano thread indipendenti di uguale durata su uno o più core.',
  concetti: [['thread', 'Intervalli di vita sovrapposti'], ['cpu', 'Esecuzione nel medesimo istante'], ['clock', 'Il numero dei gruppi fissa la durata']],
  filigrana: ['thread', 'cpu', 'clock'],
  richiami: {
    carte: [
      { sim: 'cpu', da: 'Dall’unità 5.3.5', t: 'Il core', d: 'Nel modello del capitolo ogni core esegue un solo flusso di istruzioni alla volta.' },
      { sim: 'thread', da: 'Dall’unità 5.4.1', t: 'I thread di un processo', d: 'Più flussi di istruzioni che condividono la memoria.' },
      { sim: 'coda', da: 'Dall’unità 5.3.3', t: 'Il round-robin', d: 'Quando un turno finisce e il lavoro può proseguire, il thread torna in fondo alla coda dei pronti.' }
    ],
    domanda: { d: 'Prima di proseguire: nel modello con un solo flusso per core, due thread sullo stesso core possono eseguire nel medesimo istante?', o: [
      { t: 'No, si alternano', ok: true, fb: 'Un core esegue un flusso per volta. I due thread avanzano a turno.' },
      { t: 'Sì, se appartengono al medesimo processo', fb: 'Condividere la memoria non aumenta il numero di flussi che il core può eseguire nello stesso istante.' },
      { t: 'Sì, con un time slice sufficientemente breve', fb: 'Un time slice breve li alterna rapidamente, e produce soltanto l’apparenza di un’esecuzione simultanea.' }
    ] }
  },
  idea: {
    titolo: 'Due thread su uno o due core',
    termini: ['concorrenza', 'parallelismo'],
    testo: [
      'T1 e T2 sono pronti a 0 ms e richiedono 3 ms di calcolo ciascuno. Su un core che esegue un flusso alla volta, il round-robin con turni di 1 ms può farli avanzare a turno. Se parte T1, da 0 a 1 ms esegue T1, da 1 a 2 ms esegue T2 e da 2 a 3 ms riprende T1. Le attività avanzano nello stesso periodo, anche se in ogni istante esegue un solo thread. È un esempio di [[concorrenza]].',
      { fig: 'scena', w: 720, h: 78, titolo: 'Un core e sei turni', nota: 'Ogni colonna dura 1 ms e inizia all’istante indicato. Con cambi istantanei T1 termina a 5 ms e T2 a 6 ms. Invertendo la coda iniziale terminerebbe prima T2.', els: SL.unita542.griglia('a', { n: 2, k: 1 }, 6, { x: 10, y: 8, wc: 86, giri: 3, fine: true }) },
      'Se il sistema assegna un core a ciascuno dei due thread, entrambi eseguono da 0 a 3 ms. Questa esecuzione simultanea prende il nome di [[parallelismo]]. Il lavoro complessivo resta di 6 ms di CPU. Il tempo trascorso si dimezza perché i due thread sono indipendenti e nel modello non ci sono costi di avvio o di cambio.',
      { fig: 'scena', w: 720, h: 116, titolo: 'Gli stessi due thread su due core', nota: 'Ogni colonna mostra i due thread nello stesso millisecondo. Anche scambiando i core assegnati, i due thread terminano insieme a 3 ms.', els: SL.unita542.griglia('b', { n: 2, k: 2 }, 3, { x: 10, y: 8, wc: 86, giri: 3, fine: true }) },
      'Anche su un solo core, fra due accessi di T1 alla memoria può intervenire T2. Se i due thread si scambiano dati, occorre coordinare gli accessi indipendentemente dal numero di core.',
      'Nel laboratorio cambia la durata del lavoro. Ogni thread richiede 1 ms senza interruzioni. Tutti sono pronti a 0 ms e lo scheduler assegna subito i core liberi finché ci sono thread pronti. Con cinque thread e due core, per esempio, il primo gruppo di due termina a 1 ms e il secondo a 2 ms. Il thread rimasto completa il lavoro a 3 ms.',
      { fig: 'scena', w: 720, h: 122, titolo: 'Cinque thread da 1 ms su due core', nota: 'In questa traccia T5 esegue da 2 a 3 ms. Con l’ordine inverso il turno finale toccherebbe a T1.', els: SL.unita542.griglia('g', { n: 5, k: 2 }, 3, { x: 10, y: 8, wc: 86, fine: true }) },
      'Con cinque thread da 1 ms, un solo core impiega 5 ms. Due core ne impiegano 3 e quattro ne impiegano 2. Passando da uno a due e poi a quattro core rimane ogni volta un ultimo gruppo incompleto, che richiede comunque un millisecondo intero.',
      'Se n thread pronti insieme richiedono ciascuno d millisecondi ininterrotti su uno dei k core identici, basta dividere n per k e arrotondare per eccesso. Si ottiene il numero di gruppi, da moltiplicare per d. La formula presuppone thread indipendenti, assegnazioni immediate e costi di cambio trascurabili. Se un thread deve aspettare il risultato di un altro, la durata può aumentare.'
    ]
  },
  esperimento: {
    faremo: [
      'I thread sono pronti insieme e ciascuno esegue per 1 ms senza interruzioni. Si scelgono il numero di thread, i core disponibili e l’ordine in cui assegnare i thread ai core.',
      'A parità di core, invertire l’ordine cambia il momento in cui i singoli thread ricevono la CPU o il core assegnato. Il tempo complessivo resta lo stesso. Variando il numero dei core si può poi confrontare la durata delle esecuzioni.'
    ],
    vedrai: [
      ['cpu', 'I core nel tempo', 'Ogni riga corrisponde a un core e ogni colonna a 1 ms. La cella indica il thread in esecuzione oppure la parola «libero».']
    ]
  },
  lab: {
    titolo: 'Thread e core',
    scena: { w: 860, h: 204 },
    atti: ['I thread', 'I gruppi', 'La durata'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Thread', opzioni: [[2, '2'], [3, '3'], [5, '5'], [8, '8']], valore: 5 },
      { id: 'k', tipo: 'scelta', eti: 'Core', opzioni: [[1, '1'], [2, '2'], [4, '4']], valore: 2 },
      { id: 'ordine', tipo: 'scelta', eti: 'Ordine di assegnazione', opzioni: [['dir', 'da T1 in avanti'], ['inv', 'dall’ultimo a T1']], valore: 'dir' }
    ],
    nota: 'Ogni core disponibile riceve subito un thread, a partire dal core 0. Ogni turno dura 1 ms e completa il lavoro. I cambi sono istantanei.',
    previsione: {
      domanda: (p) => p.n + ' thread indipendenti sono pronti a 0 ms. Ogni thread usa un core per 1 ms senza interruzioni. Core disponibili ' + p.k + '. Si parte da ' + SL.unita542.nome(p, 0) + ' e si occupano subito tutti i core necessari. Dopo quanti millisecondi hanno terminato tutti?',
      opzioni: (p) => Array.from(new Set([1, Math.max(1, Math.floor(p.n / p.k)), Math.ceil(p.n / p.k), p.n])).sort((a, b) => a - b).map((v) => [v, v + ' ms'])
    },
    confronto: (pred, esito, p) => 'La previsione era di ' + pred + ' ms. Il gruppo termina a ' + esito + ' ms. ' + (pred === esito ? 'La previsione è corretta.' : 'Il limite è di ' + p.k + ' thread al millisecondo. Anche un solo thread residuo occupa un intervallo intero.'),
    costruisci(p) {
      const U = SL.unita542, el = SL.el, T = U.durata(p), passi = [], resto = p.n % p.k;
      const quadro = (fatti, fine) => [el.nota('t0', 20, 0, 'CORE · una colonna per millisecondo', 'mono')].concat(U.griglia('q', p, fatti, { x: 20, y: 24, wc: 84, fine }));
      const P = (fatti, fine, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Thread terminati', Math.min(p.n, fatti * p.k) + ' di ' + p.n, 'a'], ['Massimo simultaneo', String(Math.min(p.n, p.k))], ['Durata', fine ? T + ' ms' : '·', 'c']], els: quadro(fatti, fine) }, extra));

      P(0, false, 0, 'I thread pronti', 'A 0 ms sono pronti tutti i thread, da T1 a T' + p.n + '. La traccia li assegna in ordine ' + (p.ordine === 'inv' ? 'decrescente' : 'crescente') + ' a partire da ' + U.nome(p, 0) + '.', { chiedi: { d: 'Che cosa succede alla durata totale invertendo l’ordine di assegnazione?', o: ['Resta invariata', 'Il lavoro finisce più tardi', 'Il lavoro finisce prima'], g: 0, no: 'I thread sono indipendenti, partono dalla stessa coda e richiedono tutti 1 ms. L’ordine lascia invariato il numero di gruppi.' } });
      for (let t = 0; t < T; t++) {
        const quanti = Math.min(p.k, p.n - t * p.k), altri = p.n - t * p.k - quanti, liberi = p.k - quanti;
        const assegnati = Array.from({ length: quanti }, (_, c) => U.nome(p, t * p.k + c) + ' sul core ' + c);
        const attesa = altri ? (altri === 1 ? ' Un altro thread aspetta il turno.' : ' Altri ' + altri + ' thread aspettano il turno.') : '';
        const inattivi = liberi ? (liberi === 1 ? ' Un core resta libero.' : ' Restano liberi ' + liberi + ' core.') : '';
        P(t + 1, false, 1, 'Da ' + t + ' a ' + (t + 1) + ' ms', 'In questo intervallo ' + (quanti === 1 ? 'esegue ' : 'eseguono ') + assegnati.join(', ') + '.' + attesa + inattivi, { calc: 'Gruppo ' + (t + 1) + ' con ' + quanti + ' thread' });
      }
      const gruppi = T === 1 ? 'Basta un solo gruppo.' : 'Occorrono ' + T + ' gruppi.';
      const spiegazione = resto === 0 ? 'Ogni core lavora in tutti gli intervalli.' : 'Nell’ultimo intervallo ' + (resto === 1 ? 'esegue un solo thread.' : 'eseguono ' + resto + ' thread.');
      P(T, true, 2, 'La durata', gruppi + ' ' + spiegazione + ' Con turni da 1 ms il lavoro termina a ' + T + ' ms.' + (p.k === 1 ? ' Su questo core i thread avanzano a turno.' : ''), { calc: T + ' × 1 ms = ' + T + ' ms', esito: [T + ' ms', ''] });
      return { passi, esito: T };
    }
  },
  bilancio: {
    regola: [
      'Thread concorrenti possono avanzare a turno su un solo core. Nelle tracce del laboratorio il parallelismo richiede che più core lavorino nello stesso intervallo.',
      'Per thread indipendenti pronti insieme, con turni ininterrotti di uguale durata e assegnazione immediata, il numero di gruppi è il rapporto fra thread e core arrotondato per eccesso. La durata totale è il numero di gruppi per la durata di un turno.'
    ],
    errori: [
      ['Impiegare concorrenza e parallelismo come sinonimi.', 'Sul singolo core del modello i thread possono alternarsi senza mai eseguire insieme.'],
      ['Arrotondare per difetto il numero dei gruppi.', 'Un gruppo incompleto occupa comunque un intervallo intero.'],
      ['Attendersi che il raddoppio dei core dimezzi sempre il tempo.', 'Oltre il numero dei thread pronti, i core aggiuntivi restano liberi.']
    ],
    saFare: ['Distinguere concorrenza e parallelismo.', 'Calcolare la durata di più thread su più core.', 'Riconoscere i casi in cui i core aggiuntivi sono inutili.'],
    esercizi: [
      { d: 'Undici thread indipendenti, pronti insieme, richiedono ciascuno 1 ms senza interruzioni. I 4 core disponibili ricevono subito il thread successivo a ogni fine turno. Dopo quanti millisecondi hanno terminato tutti?', segnaposto: 'Un numero', giuste: ['3', '3ms', 'tre'],
        ok: 'Due gruppi completi servono 8 thread, e i 3 residui occupano un terzo millisecondo.',
        diagnosi: [
          { se: ['2', '2ms'], msg: 'Due millisecondi servono 8 thread. Ne restano 3.' },
          { se: ['11', '11ms'], msg: 'Undici millisecondi occorrerebbero con un solo core.' },
          { se: ['2.75'], msg: 'Il gruppo incompleto occupa comunque un millisecondo intero.' }
        ],
        altro: 'Il numero è diverso. Si dividano i thread per i core e si arrotondi per eccesso.',
        indizi: ['In ogni millisecondo eseguono al massimo 4 thread.', 'Dopo 2 ms ne restano 3.', 'Occorre un terzo millisecondo.'],
        svolgimento: ['Millisecondo 0: 4 thread.', 'Millisecondo 1: 4 thread.', 'Millisecondo 2: 3 thread.', 'Durata: 3 ms.'] },
      { d: 'Una macchina ha 8 core e serve solo tre thread da 1 ms. I tre iniziano insieme, ciascuno su un core diverso. Quanti core restano senza lavoro?', segnaposto: 'Un numero', giuste: ['5', 'cinque'],
        ok: 'I thread pronti sono soltanto 3: gli altri 5 core non hanno nulla da eseguire.',
        diagnosi: [
          { se: ['0', 'zero'], msg: 'Un thread occupa un solo core. Tre thread non possono impegnarne otto.' },
          { se: ['3', 'tre'], msg: 'Tre sono i core occupati. La domanda riguarda quelli liberi.' }
        ],
        altro: 'Il numero è diverso. Si sottraggano dai core i thread pronti.',
        indizi: ['Ogni thread occupa un core.', 'I core occupati sono 3.', '8 − 3 = 5.'],
        svolgimento: ['Core: 8.', 'Thread pronti: 3.', 'Core liberi: 5.'] },
      { d: 'Su una CPU che esegue un solo flusso per volta, T1 esegue da 0 a 1 ms, T2 da 1 a 2 ms e poi riprende T1. Quale affermazione è corretta?', guida: 'Si scelga la risposta.', o: [
        { t: 'I thread sono concorrenti e si alternano sulla CPU', ok: true, fb: 'Esistono insieme e si alternano sull’unico core.' },
        { t: 'I thread eseguono in parallelo, a turni brevi', fb: 'L’alternanza è diversa dall’esecuzione nel medesimo istante.' },
        { t: 'Il secondo thread ha inizio soltanto al termine del primo', fb: 'Quando T2 inizia, T1 deve ancora completare l’ultimo turno.' }] }
    ],
    sfida: ['cslez5_4_02_threads', 'Concorrenza, parallelismo e isolamento']
  }
});
