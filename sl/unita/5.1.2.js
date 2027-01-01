'use strict';
SL.unita512 = (() => {
  const ESITO = { io: 'bloccato', timer: 'pronto', fine: 'terminato' };
  // L’esito previsto riguarda il primo evento, anche quando il racconto prosegue.
  const quadri = (p) => {
    const altri = ['B', 'C'].slice(0, p.pronti), io = p.ev === 'io';
    const pronti = p.ev === 'timer' ? altri.concat('A') : altri;
    const disco = io ? ['A'] : [], usciti = p.ev === 'fine' ? ['A'] : [];
    const q = (t, run, pronti, disco, usciti, ev) => ({ t, run, pronti, disco, usciti, ev });
    const inizio = q(0, 'A', altri, [], [], 'turno di A');
    const evento = q(1, 'kernel', pronti, disco, usciti, io ? 'lettura di A' : p.ev === 'timer' ? 'fine del turno di A' : 'uscita di A');
    const primo = pronti[0] || 'libera', coda = pronti.slice(1);
    const turno = q(1, primo, coda, disco, usciti, pronti.length ? 'CPU a ' + primo : 'nessun pronto');
    const Q = [inizio, evento, turno];
    if (io) {
      const risveglio = coda.concat('A'), occupata = primo === 'B';
      Q.push(q(4, occupata ? 'B' : 'kernel', risveglio, [], [], 'risveglio di A'));
      // Se B è in esecuzione, alla scadenza del suo turno torna in fondo alla coda.
      const fila = occupata ? risveglio.concat('B') : risveglio;
      Q.push(q(occupata ? 5 : 4, fila[0], fila.slice(1), [], [], occupata ? 'fine del turno di B' : 'CPU ad A'));
    }
    return Q;
  };
  const statoA = q => q.run === 'A' ? 'in esecuzione' : q.disco.includes('A') ? 'bloccato' : q.usciti.includes('A') ? 'terminato' : 'pronto';
  const scena = (pre, q, evid, o) => {
    const el = SL.el, els = [], fila = (id, x, tit, lista, st) => { els.push(el.nota(pre + id + 't', x, o.y, tit, 'mono')); for (let k = 0; k < 3; k++) els.push(el.cella(pre + id + k, x + k * (o.wc + 4), o.y + 24, o.wc, 36, lista[k] || '·', lista[k] ? (lista[k] === 'A' && evid ? 'att' : st) : '', { piccola: true })); };
    els.push(el.nota(pre + 'rt', o.x, o.y, 'CPU', 'mono'), el.cella(pre + 'r', o.x, o.y + 24, o.wr, 36, q.run || '·', q.run ? (q.run === 'A' && evid ? 'att' : 'on') : '', { piccola: true }));
    fila('p', o.x + o.wr + o.gap, 'PRONTI · in coda', q.pronti, 'on');
    fila('d', o.x + o.wr + 2 * o.gap + 3 * (o.wc + 4), 'BLOCCATI · disco', q.disco, 'zero');
    els.push(el.box(pre + 'e', o.x, o.y + 80, o.w * 0.5 - 6, 54, 'evento · ' + q.t + ' ms', q.ev, q.ev === '·' ? '' : 'att', { cls: 'stretta' }), el.box(pre + 'u', o.x + o.w * 0.5 + 6, o.y + 80, o.w * 0.5 - 6, 54, 'terminati', q.usciti.length ? q.usciti.join(', ') : 'nessuno', q.usciti.length ? 'off' : '', { cls: 'stretta' }));
    if (el.testo) {
      els.filter(e => e.t !== 'box').forEach(e => { e.desc = false; });
      const lista = l => l.join(', ') || 'nessuno';
      els.push(el.testo(pre + 'lettura', 'CPU ' + q.run + '. Pronti in ordine di turno, ' + lista(q.pronti) + '. In attesa del disco, ' + lista(q.disco) + '.'));
    }
    return els;
  };
  const intervalli = () => {
    const el = SL.el, els = [];
    // Le larghezze sono proporzionali alle durate 1, 3 e 2 ms.
    for (const [t, durata, a, b] of [[0, 1, 'esegue', 'pronto'], [1, 3, 'bloccato', 'esegue'], [4, 2, 'esegue', 'terminato']]) {
      const fine = t + durata;
      for (const [k, nome, stato] of [[0, 'A', a], [1, 'B', b]]) {
        const box = el.box('tempo' + nome + t, 12 + t * 116, k * 66, 116 * durata - 6, 60, nome + ' · ' + t + '-' + fine + ' ms', stato, stato === 'esegue' ? 'att' : 'on', { cls: 'stretta' });
        if (el.testo) box.desc = false;
        els.push(box);
      }
      if (el.testo) els.push(el.testo('tempo' + t, 'Da ' + t + ' a ' + fine + ' ms. A ' + a + ', B ' + b + '.'));
    }
    return els;
  };
  return { ESITO, quadri, statoA, scena, intervalli };
})();
SL.registra('5.1.2', {
  titolo: 'Dall’esecuzione agli stati di pronto e bloccato',
  obiettivo: 'Obiettivo: ricostruire gli stati di un processo a partire dagli eventi e stabilire chi usa la CPU in ciascun intervallo.',
  concetti: [['process', 'Un flusso per processo, una CPU'], ['coda', 'Pronto, in attesa del solo turno'], ['disco', 'Bloccato, in attesa di un evento']],
  filigrana: ['process', 'coda', 'clock'],
  richiami: {
    carte: [
      { sim: 'process', da: 'Dall’unità 4.2.4', t: 'La chiamata bloccante', d: 'Una lettura bloccante può sospendere il processo se i dati richiesti non sono ancora disponibili.' },
      { sim: 'process', da: 'Dall’unità 4.2.4', t: 'Lo scheduler', d: 'Il componente del kernel che sceglie quale flusso pronto riceverà la CPU.' },
      { sim: 'clock', da: 'Dall’unità 4.7.5', t: 'Dal risveglio alla ripresa', d: 'Dopo la verifica della lettura il gestore risveglia il processo. La CPU può essergli assegnata subito o dopo altri turni.' },
      { sim: 'interrupt', da: 'Dall’unità 4.1.1', t: 'L’interrupt del timer', d: 'Una richiesta che permette al kernel di riprendere il controllo alla scadenza di un intervallo.' }
    ],
    domanda: { d: 'Prima di proseguire: un processo è sospeso dentro una lettura in attesa dei dati. Assegnargli la CPU basta per completare la lettura?', o: [
      { t: 'No, occorre che arrivino i dati', ok: true, fb: 'La CPU può svolgere altro lavoro mentre il controller completa la lettura.' },
      { t: 'Sì, terminerebbe prima', fb: 'Senza i dati il processo non può proseguire, con o senza processore.' },
      { t: 'Sì, soltanto in modo kernel', fb: 'Il modo di esecuzione lascia invariata l’assenza dei dati.' }
    ] }
  },
  idea: {
    titolo: 'Il turno di CPU e l’attesa di un evento',
    termini: ['in esecuzione (stato)', 'pronto (stato)', 'coda dei pronti', 'bloccato (stato)', 'time slice', 'dispatcher'],
    testo: [
      'Alla creazione il kernel prepara le risorse del nuovo processo. Quando il processo può iniziare, diventa [[pronto (stato)|pronto]] ed entra nella [[coda dei pronti]]. Lo scheduler sceglie a chi dare il turno. Il [[dispatcher]] ripristina il contesto scelto e gli assegna la CPU. Il processo passa così allo stato [[in esecuzione (stato)|in esecuzione]].',
      'Qui ogni processo ha un solo flusso di esecuzione. Su una CPU i processi avanzano a turno. La multiprogrammazione permette di tenere più processi in memoria, il multitasking ripartisce fra loro il tempo di CPU. Più CPU possono eseguire processi diversi nello stesso istante (multiprocessing). Con nove processi pronti e quattro CPU libere se ne possono eseguire al massimo quattro insieme.',
      'A richiede una lettura bloccante. Se i dati sono già disponibili, la chiamata può concludersi subito. Se A deve aspettarli, diventa [[bloccato (stato)|bloccato]]. Lo scheduler può allora scegliere B. Quando il gestore verifica il completamento e risveglia A, il kernel rimette A fra i pronti. Lo scheduler può sceglierlo subito oppure lasciare che B prosegua.',
      { fig: 'scena', w: 720, h: 138, titolo: 'Una lettura sospende A', nota: 'A attende i dati. B, che era il primo della coda, ha ricevuto la CPU. C attende soltanto il turno.', els: SL.unita512.scena('g', SL.unita512.quadri({ ev: 'io', pronti: 2 })[2], true, { x: 10, y: 0, w: 700, wr: 110, wc: 80, gap: 30 }) },
      'Il [[time slice]], o quanto, limita la durata del turno. Se scade mentre il processo ha ancora lavoro da svolgere, nel modello il kernel lo rimette in fondo alla coda. Se manca un altro candidato, lo scheduler può sceglierlo di nuovo. Il processo che termina, invece, esce dall’insieme dei candidati e non riceverà altri turni.',
      { fig: 'scena', w: 720, h: 132, titolo: 'Sei millisecondi su una CPU', nota: 'A chiede i dati a 1 ms. All’istante 4 ms B termina e il gestore risveglia A. Lo scheduler sceglie subito A. Si trascurano i tempi del kernel.', els: SL.unita512.intervalli() },
      'Nel diagramma A usa la CPU per 1 + 2 = 3 ms e passa 3 ms in attesa del disco. B occupa la CPU per quei 3 ms. Il risveglio e la ripresa di A cadono entrambi a 4 ms. Nel laboratorio il turno di B dura più a lungo e si può osservare anche il tempo trascorso da A fra i pronti.'
    ]
  },
  esperimento: {
    faremo: [
      'A usa la CPU. All’istante 1 ms si verifica uno dei tre eventi proposti nei comandi. La coda iniziale può essere vuota, contenere solo B oppure B e C.',
      'Si prevede lo stato di A subito dopo il primo evento. Nel caso della lettura, la traccia prosegue fino al risveglio e alla successiva assegnazione della CPU. Il tempo dei passaggi nel kernel è trascurato.'
    ],
    vedrai: [
      ['process', 'La CPU', 'È indicato chi la usa. La dicitura «kernel» distingue una decisione in corso dalla CPU libera.'],
      ['coda', 'I pronti', 'Lo scheduler sceglie il primo in coda. Un processo che torna pronto si aggiunge in fondo.'],
      ['disco', 'I bloccati', 'Chi aspetta il disco resta fuori dalla coda dei pronti. Il riquadro dell’evento ne indica l’istante.']
    ]
  },
  lab: {
    titolo: 'L’evento che riguarda A',
    scena: { w: 860, h: 140 },
    atti: ['L’inizio', 'L’evento', 'Il nuovo turno', 'Il seguito'],
    controlli: [
      { id: 'ev', tipo: 'scelta', eti: 'Evento', opzioni: [['io', 'A deve attendere i dati del disco'], ['timer', 'scade il time slice di A'], ['fine', 'A termina']], valore: 'io' },
      { id: 'pronti', tipo: 'scelta', eti: 'Pronti all’inizio', opzioni: [[0, 'nessuno'], [1, 'B'], [2, 'B e C']], valore: 2 }
    ],
    nota: 'Una CPU. Lo scheduler sceglie il primo in coda. Chi si risveglia o esaurisce il turno torna in fondo. Il risveglio lascia proseguire il turno in corso.',
    previsione: {
      domanda: (p) => 'A è in esecuzione. All’istante 1 ms ' + (p.ev === 'io' ? 'chiede una lettura bloccante e deve attendere il disco.' : p.ev === 'timer' ? 'esaurisce il turno e ha ancora calcoli da svolgere.' : 'termina normalmente.') + ' Qual è il nuovo stato di A prima della prossima scelta dello scheduler?',
      opzioni: () => [['pronto', 'Pronto'], ['bloccato', 'Bloccato'], ['terminato', 'Terminato']]
    },
    confronto: (pred, esito, p) => {
      const motivo = p.ev === 'io' ? 'Il risveglio avviene solo a 4 ms.' : p.ev === 'timer' ? 'A può proseguire appena ottiene un turno.' : 'A ha concluso l’esecuzione.';
      return 'La previsione indicava ' + pred + '. Subito dopo l’evento a 1 ms A risulta ' + esito + '. ' + motivo + (pred === esito ? ' La previsione è corretta.' : '');
    },
    costruisci(p) {
      const U = SL.unita512, Q = U.quadri(p), passi = [], altri = Q[0].pronti;
      const hud = q => [['CPU', q.run, 'a'], ['Pronti', q.pronti.join(', ') || 'nessuno'], ['Stato di A', U.statoA(q), 'c']];
      const P = (k, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(Q[k]), els: U.scena('q', Q[k], true, { x: 20, y: 0, w: 820, wr: 130, wc: 96, gap: 40 }) }, extra));
      P(0, 0, 'Il turno di A', 'A usa la CPU a partire da 0 ms. ' + (altri.length ? 'In coda ' + (altri.length === 1 ? 'attende B.' : 'attendono B e C, in questo ordine.') : 'La coda dei pronti è vuota.') + ' Nessuno attende il disco.', {});
      if (p.ev === 'io') {
        P(1, 1, 'La lettura di A', 'Al tempo 1 ms A chiede una lettura bloccante e i dati mancano ancora. Il kernel sospende A fino al completamento della richiesta.', { esito: ['A bloccato a 1 ms', ''] });
        P(2, 2, altri.length ? 'La CPU passa a B' : 'La CPU resta libera', altri.length ? 'Lo scheduler sceglie B e il dispatcher gli assegna la CPU. Il turno di B dura 4 ms, dall’istante 1 all’istante 5 ms.' : 'A è l’unico processo e attende il disco. Lo scheduler non ha candidati a cui assegnare la CPU.', { chiedi: { d: 'Quando il gestore risveglierà A, quale passaggio avverrà per primo?', o: ['A riceverà direttamente la CPU', 'A entrerà fra i pronti'], g: 1, no: 'Il risveglio consente allo scheduler di prendere in considerazione A. L’assegnazione della CPU richiede una scelta.' } });
        P(3, 3, 'Il risveglio di A', 'Al tempo 4 ms il gestore verifica la lettura e risveglia A. ' + (altri.length ? 'B prosegue il turno. ' + (p.pronti === 2 ? 'In coda C precede A.' : 'A è il primo dei pronti.') : 'Ora il kernel può assegnare la CPU all’unico processo pronto.'), { calc: 'attesa del disco = 4 − 1 = 3 ms' });
        P(4, 3, 'La scelta successiva', !altri.length ? 'A riceve la CPU a 4 ms, nello stesso istante del risveglio. Dal blocco alla ripresa ha atteso solo il disco.' : 'All’istante 5 ms scade il turno di B. B torna in fondo alla coda. ' + (p.pronti === 2 ? 'Lo scheduler sceglie C, che precedeva A. Il processo A è pronto da 1 ms e attende ancora il turno.' : 'Lo scheduler sceglie A. Dopo i 3 ms di attesa del disco, A ha atteso il turno per 1 ms.'), { esito: ['A ' + U.statoA(Q[4]) + ' a ' + Q[4].t + ' ms', ''] });
      } else {
        const timer = p.ev === 'timer';
        if (timer) {
          P(1, 1, 'Scade il turno di A', 'All’istante 1 ms il timer riporta il controllo al kernel. A ha ancora calcoli da svolgere e torna fra i pronti.', { esito: ['A pronto a 1 ms', ''], chiedi: { d: 'Quale processo sceglierà lo scheduler?', o: ['A', 'B', 'Nessuno'], g: altri.length ? 1 : 0, no: 'Lo scheduler esamina la coda dopo il reinserimento di A e sceglie chi si trova in testa.' } });
        } else {
          P(1, 1, 'A termina', 'Al termine del primo millisecondo A conclude il lavoro. Il kernel libera le risorse di A e può conservare il PID e l’esito per il processo che li richiederà.', { esito: ['A terminato a 1 ms', ''] });
        }
        P(2, 2, 'La scelta successiva', altri.length ? 'Lo scheduler sceglie B perché è il primo in coda e il dispatcher gli assegna la CPU.' + (timer ? ' A resta fra i pronti.' : ' A ha terminato e non rientra in coda.') : timer ? 'Solo A è pronto. Lo scheduler gli assegna un altro turno, senza passare a un diverso processo.' : 'Dopo la terminazione di A la coda è vuota. La CPU rimane libera.', { esito: ['A ' + U.statoA(Q[2]), ''] });
      }
      return { passi, esito: U.ESITO[p.ev] };
    }
  },
  bilancio: {
    regola: [
      'Il processo in esecuzione usa la CPU. Un processo pronto attende il turno. Un processo bloccato deve prima ottenere i dati o la risorsa che attende.',
      'Il risveglio rende il processo pronto. Lo scheduler sceglie tra i pronti e il dispatcher assegna la CPU al processo scelto.'
    ],
    errori: [
      ['Considerare bloccato un processo a cui è scaduto il time slice.', 'Tale processo potrebbe proseguire immediatamente: è pronto.'],
      ['Considerare in esecuzione un processo all’arrivo del dato che attendeva.', 'Il dato lo rende pronto. Per eseguire gli occorre anche il processore.'],
      ['Collocare un processo bloccato nella coda dei pronti.', 'Lo scheduler potrebbe scegliere un processo che deve ancora attendere un evento.']
    ],
    saFare: ['Riconoscere lo stato di un processo.', 'Indicare in quale stato lo porta un evento.', 'Separare l’arrivo del dato dall’assegnazione del processore.'],
    esercizi: [
      { d: 'Un processo è in esecuzione quando il timer segnala la fine del suo time slice. Il processo ha ancora calcoli da svolgere. In quale stato passa prima della scelta successiva?', guida: 'Si scelga la risposta.', o: [
        { t: 'Pronto', ok: true, fb: 'Gli manca soltanto un nuovo turno.' },
        { t: 'Bloccato', fb: 'È bloccato un processo che attende un evento. Questo processo potrebbe proseguire immediatamente.' },
        { t: 'Terminato', fb: 'Il processo ha ancora calcoli da svolgere.' }] },
      { d: 'Un processo bloccato attendeva dati dalla rete. Il gestore riceve tutti i dati e lo risveglia. Qual è il primo passaggio di stato?', guida: 'Si scelga la risposta.', o: [
        { t: 'Passa da bloccato a pronto', ok: true, fb: 'L’evento si è verificato, e ora gli manca soltanto il processore.' },
        { t: 'Riprende immediatamente l’esecuzione', fb: 'Lo scheduler può sceglierlo subito, dopo il passaggio fra i pronti.' },
        { t: 'Resta bloccato fino al time slice successivo', fb: 'L’evento che attendeva si è verificato, e viene meno la ragione dello stato bloccato.' }] },
      { d: 'La coda dei pronti contiene, nell’ordine, B, C e D. Il processo A, in esecuzione, esaurisce il time slice. Alla scadenza ogni processo torna in fondo e lo scheduler sceglie il primo. Non ci sono altri arrivi. Dopo quanti altri turni A riceverà di nuovo il processore?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'A passa all’ultima posizione della coda: B, C, D, A. Prima di A sono eseguiti tre processi.',
        diagnosi: [
          { se: ['4', 'quattro'], msg: 'I processi che precedono A sono tre: B, C e D.' },
          { se: ['0', 'zero', '1', 'uno'], msg: 'A torna all’ultima posizione della coda, dopo B, C e D.' }
        ],
        altro: 'Il numero è diverso. Si scriva la coda dopo il ritorno di A e si contino i processi che lo precedono.',
        indizi: ['A torna pronto, all’ultima posizione.', 'La coda diviene B, C, D, A.', 'A è preceduto da tre processi.'],
        svolgimento: ['Coda dopo la scadenza: B, C, D, A.', 'Turni prima di A: 3.'] }
    ],
    sfida: ['cslez5_1_02_processes', 'Transizioni fra gli stati di un processo']
  }
});
