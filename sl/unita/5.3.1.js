'use strict';
SL.unita531 = (() => {
  const inizio = (p) => (p.pol === 'prio' ? p.t : p.fine);
  // fase: 0 l'inizio · 1 il risveglio · 2 la decisione · 3 l'inizio di B · 4 la misura
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], ini = inizio(p), fino = f === 0 ? 0 : f === 1 ? p.t : f === 2 ? ini : 10, passo = o.wc + 4;
    els.push(el.nota(pre + 't0', o.x, o.y, 'PROCESSORE · chi esegue in ogni millisecondo', 'mono'), el.nota(pre + 't1', o.x, o.y + 84, 'PROCESSO B · D attende il disco · P pronto · E esegue', 'mono'));
    for (let k = 0; k < 10; k++) {
      const vis = k < fino, chi = k < ini ? 'A' : 'B';
      els.push(el.cella(pre + 'c' + k, o.x + k * passo, o.y + 24, o.wc, 34, vis ? chi : '', vis ? (chi === 'B' ? 'att' : 'on') : '', { gi: String(k), piccola: true }));
      const st = k < p.t ? 'D' : k < ini ? 'P' : 'E';
      els.push(el.cella(pre + 'b' + k, o.x + k * passo, o.y + 108, o.wc, 34, vis ? st : '', vis ? (st === 'P' ? 'err' : st === 'E' ? 'att' : 'zero') : '', { piccola: true }));
    }
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const fasi = ['All’istante 0 A usa la CPU e B è bloccato sul disco.'];
      if (f >= 1) fasi.push('Da 0 a ' + p.t + ' ms A esegue e B attende il disco. A ' + p.t + ' ms B torna pronto.');
      if (f >= 2) fasi.push(ini === p.t ? 'B ottiene subito il turno.' : 'Da ' + p.t + ' a ' + ini + ' ms A continua a eseguire e B è pronto in coda.');
      if (f >= 3) fasi.push('Da ' + ini + ' a 10 ms B esegue e A è pronto.');
      els.push(el.testo(pre + 'lettura', fasi.join(' ')));
    }
    return els;
  };
  return { inizio, quadro };
})();
SL.registra('5.3.1', {
  titolo: 'Eventi che attivano lo scheduler',
  obiettivo: 'Obiettivo: riconoscere quando lo scheduler può cambiare l’assegnazione della CPU e calcolare l’attesa fra il risveglio e la ripresa.',
  concetti: [['interrupt', 'Un evento attiva lo scheduler'], ['coda', 'Lo stato di pronto precede il servizio'], ['clock', 'L’attesa dopo il risveglio']],
  filigrana: ['coda', 'interrupt', 'clock'],
  richiami: {
    carte: [
      { sim: 'process', da: 'Dall’unità 4.2.4', t: 'Lo scheduler', d: 'La parte del kernel che seleziona il processo successivo da eseguire.' },
      { sim: 'coda', da: 'Dall’unità 5.1.2', t: 'Pronto e bloccato', d: 'Un processo pronto può eseguire appena riceve la CPU. Per un processo bloccato deve prima verificarsi l’evento atteso.' },
      { sim: 'clock', da: 'Dall’unità 4.7.5', t: 'Dal dato alla ripresa', d: 'Fra la disponibilità dei dati e il risveglio possono trascorrere il tempo di notifica e quello del gestore. Dal risveglio alla ripresa si attende la CPU.' }
    ],
    domanda: { d: 'Prima di proseguire: un processo diviene pronto all’istante 2 ms e inizia l’esecuzione all’istante 5 ms. Quanto ha atteso fra i pronti?', o: [
      { t: '3 ms', ok: true, fb: '5 − 2 = 3.' },
      { t: '5 ms', fb: 'L’attesa fra i pronti si conta dall’istante in cui è divenuto pronto, qui a 2 ms.' },
      { t: '2 ms', fb: 'Il risveglio avviene a 2 ms. L’attesa termina quando il processo riceve la CPU a 5 ms.' }
    ] }
  },
  idea: {
    titolo: 'Dal completamento della lettura alla ripresa',
    termini: ['prelazione', 'tempo di attesa'],
    testo: [
      'Mentre A usa la CPU, B attende il disco. Un processo che alterna lunghi periodi di calcolo e poche operazioni di ingresso e uscita si dice `CPU-bound`. Se invece esegue brevi calcoli fra frequenti richieste ai dispositivi, si dice `I/O-bound`. Durante il blocco di B lo scheduler può usare la CPU per far avanzare A.',
      'Se A termina o si blocca, lo scheduler sceglie un altro processo pronto, se ce n’è uno. Altrimenti la CPU resta inattiva finché un processo diventa pronto. Alla scadenza del turno, all’arrivo di un nuovo processo o al risveglio di B, la politica stabilisce se A può continuare. Si ha [[prelazione]] quando il sistema toglie la CPU ad A mentre potrebbe ancora eseguire e lo riporta fra i pronti per far eseguire un altro processo.',
      { fig: 'scena', w: 720, h: 176, titolo: 'B torna pronto a 2 ms e riprende a 5 ms', nota: 'Ogni cella indica il millisecondo che inizia all’istante scritto sotto la prima riga. B attende il disco per 2 ms e la CPU per altri 3 ms.', els: SL.unita531.quadro('g', { t: 2, fine: 5, pol: 'turno' }, 4, { x: 10, y: 0, wc: 64 }) },
      'Il [[tempo di attesa]] di un processo è la somma dei periodi che trascorre fra i pronti senza usare la CPU. Nel diagramma il kernel completa la gestione della lettura a 2 ms e rende B pronto. A conserva la CPU fino alla scadenza del turno, a 5 ms. B attende quindi 5 − 2 = 3 ms. I primi 2 ms sono tempo di blocco sul disco.',
      'Se B ha la precedenza e la politica permette di interrompere A al risveglio di B, il dispatcher può assegnare la CPU a B già a 2 ms. Trascurando i tempi del kernel, l’attesa di B fra i pronti è zero. Da quell’istante è A ad attendere. Una scelta che anticipa il servizio di B può quindi ritardare il completamento di A.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgano l’istante in cui il kernel risveglia B, la scadenza prevista per il turno di A e la regola di assegnazione della CPU.',
      'Si confrontino le due righe del diagramma a parità di tempi. Si provi anche il caso in cui il risveglio coincide con la scadenza del turno.'
    ],
    vedrai: [
      ['clock', 'Il processore', 'La cella con indice k mostra chi usa la CPU da k a k + 1 ms.'],
      ['process', 'Lo stato di B', 'D indica il blocco sul disco, P l’attesa fra i pronti ed E l’esecuzione.']
    ]
  },
  lab: {
    titolo: 'Il risveglio di B',
    scena: { w: 860, h: 176 },
    atti: ['L’inizio', 'Il risveglio', 'La decisione', 'La misura'],
    controlli: [
      { id: 't', tipo: 'scelta', eti: 'Risveglio di B', opzioni: [[2, '2 ms'], [3, '3 ms'], [4, '4 ms'], [5, '5 ms']], valore: 2 },
      { id: 'fine', tipo: 'scelta', eti: 'Scadenza prevista per A', opzioni: [[5, '5 ms'], [8, '8 ms']], valore: 5 },
      { id: 'pol', tipo: 'scelta', eti: 'Politica', opzioni: [['turno', 'A conserva il turno fino alla scadenza'], ['prio', 'B ha la precedenza, con prelazione']], valore: 'turno' }
    ],
    nota: 'Una CPU. Il risveglio, la scelta e il cambio sono istantanei. Se gli eventi coincidono, B entra fra i pronti prima che A torni in coda. Dal primo turno di B fino a 10 ms non avvengono altri cambi.',
    previsione: {
      domanda: (p) => 'A usa la CPU da 0 ms e il suo turno è previsto fino a ' + p.fine + ' ms. B si risveglia a ' + p.t + ' ms. ' + (p.t === p.fine ? 'Alla scadenza B precede A in coda.' : p.pol === 'turno' ? 'A può terminare il turno in corso.' : 'B ha la precedenza e può interrompere A.') + ' Quanto attende B fra i pronti dopo il risveglio?',
      opzioni: (p) => Array.from(new Set([0, p.fine - p.t, p.t, p.fine])).sort((a, b) => a - b).map(v => [v, v + ' ms'])
    },
    confronto: (pred, esito, p) => {
      const motivo = p.t === p.fine ? 'Il turno di A scade proprio quando B torna pronto.' : p.pol === 'prio' ? 'B interrompe A al risveglio.' : 'A conserva la CPU fino a ' + p.fine + ' ms.';
      return 'La previsione indicava ' + pred + ' ms di attesa. ' + motivo + ' Fra il risveglio e la ripresa trascorrono ' + (p.t + esito) + ' − ' + p.t + ' = ' + esito + ' ms.' + (pred === esito ? ' La previsione è corretta.' : '');
    },
    costruisci(p) {
      const U = SL.unita531, passi = [], ini = U.inizio(p), att = ini - p.t, prio = p.pol === 'prio';
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, wc: 78 });
      const hud = (f) => [['Risveglio di B', f >= 1 ? p.t + ' ms' : '·', 'a'], ['Ripresa di B', f >= 3 ? ini + ' ms' : '·'], ['Attesa', f >= 4 ? att + ' ms' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Prima del risveglio', 'A sta usando la CPU. B ha chiesto una lettura ed è bloccato in attesa dei dati.', {});
      P(1, 1, 'Il kernel risveglia B', 'Il disco segnala il completamento della lettura. Il gestore verifica il risultato e rende B pronto a ' + p.t + ' ms. Lo scheduler deve ancora scegliere chi eseguirà.', { calc: 'B pronto a ' + p.t + ' ms', chiedi: { d: 'Quale intervallo va escluso dall’attesa di B fra i pronti?', o: ['Il blocco sul disco', 'Il tempo trascorso in coda dopo il risveglio'], g: 0, no: 'Finché la lettura è in corso B è bloccato. Solo quando è pronto può attendere il turno in coda.' } });
      P(2, 2, 'La scelta dello scheduler', p.t === p.fine ? 'Il risveglio coincide con la scadenza del turno. B entra in coda prima di A e ottiene il turno successivo.' : prio ? 'B ha la precedenza al risveglio. Lo scheduler interrompe A prima della scadenza prevista e A torna fra i pronti.' : 'A conserva la CPU fino a ' + p.fine + ' ms. Alla scadenza del turno A si accoda dopo B.', { calc: 'turno di A da 0 a ' + ini + ' ms' });
      P(3, 2, 'La ripresa di B', 'Il dispatcher assegna la CPU a B a ' + ini + ' ms. Fino alla fine del diagramma B esegue e A rimane pronto.', { calc: 'B esegue da ' + ini + ' ms' });
      P(4, 3, 'L’attesa dopo il risveglio', 'B è tornato pronto a ' + p.t + ' ms e ha ripreso a ' + ini + ' ms. ' + (att === 0 ? 'I due istanti coincidono e B non ha trascorso tempo in coda.' : 'B ha atteso la CPU per ' + att + ' ms. Il tempo del blocco precedente rimane escluso dal calcolo.'), { calc: ini + ' − ' + p.t + ' = ' + att + ' ms', esito: ['attesa di ' + att + ' ms', ''] });
      return { passi, esito: att };
    }
  },
  bilancio: {
    regola: [
      'Il blocco e la terminazione liberano la CPU. Un arrivo, un risveglio o la scadenza di un turno possono indurre lo scheduler a cambiare il processo in esecuzione.',
      'Per misurare l’attesa fra i pronti dopo un risveglio si sottrae l’istante del risveglio da quello della ripresa.'
    ],
    errori: [
      ['Contare nell’attesa il tempo impiegato dal dispositivo.', 'Finché il dato è assente, il processo è bloccato. L’attesa del processore ha inizio al risveglio.'],
      ['Ritenere che un processo risvegliato esegua immediatamente.', 'Se la CPU è occupata, la ripresa dipende dalla politica e dagli altri processi pronti.'],
      ['Considerare la prelazione priva di costi.', 'Il processo interrotto torna in coda. Inoltre il passaggio a un altro processo richiede tempo.']
    ],
    saFare: ['Riconoscere gli eventi che possono richiedere una scelta.', 'Calcolare l’attesa di un processo dopo il risveglio.', 'Distinguere una politica con prelazione da una senza.'],
    esercizi: [
      { d: 'Il kernel risveglia B a 12 ms dopo una lettura dalla rete. A conserva il turno fino a 20 ms, quando B riprende a eseguire. Quanto ha atteso fra i pronti, in millisecondi?', segnaposto: 'Un numero', giuste: ['8', '8ms', 'otto'],
        ok: '20 − 12 = 8 ms.',
        diagnosi: [
          { se: ['20', '20ms'], msg: 'Questo è l’istante in cui inizia l’esecuzione. L’attesa si conta dal risveglio, a 12 ms.' },
          { se: ['12', '12ms'], msg: 'Questo è l’istante del risveglio. Fino ad allora il processo era bloccato.' },
          { se: ['0', '0ms'], msg: 'L’attesa sarebbe zero se B riprendesse subito. Qui A prosegue fino a 20 ms.' }
        ],
        altro: 'Il valore è diverso. Si sottragga l’istante del risveglio da quello in cui inizia l’esecuzione.',
        indizi: ['Risveglio: 12 ms.', 'Inizio dell’esecuzione: 20 ms.', '20 − 12 = 8.'],
        svolgimento: ['Pronto da: 12 ms.', 'In esecuzione da: 20 ms.', 'Attesa: 8 ms.'] },
      { d: 'Quale evento lascia invariati sia i processi pronti sia il turno in corso, in assenza di altri eventi?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il processo in esecuzione somma due registri', ok: true, fb: 'Un’istruzione ordinaria lascia invariata l’assegnazione del processore.' },
        { t: 'Il processo in esecuzione termina', fb: 'Il turno termina e la CPU può passare a un altro processo.' },
        { t: 'Un processo bloccato riceve il dato che attendeva', fb: 'Il kernel può ora aggiungere il processo alla coda dei pronti.' }] },
      { d: 'Al risveglio di B lo scheduler interrompe A prima della scadenza, lo rimette fra i pronti e assegna la CPU a B. Quale nome ha questo evento?', guida: 'Si scelga la risposta.', o: [
        { t: 'Prelazione', ok: true, fb: 'Il processore è sottratto a un processo che non lo ha ceduto.' },
        { t: 'Blocco', fb: 'Un processo si blocca quando attende un evento. In questo caso il processo che perde il processore resta pronto.' },
        { t: 'Terminazione', fb: 'A può ancora eseguire ed è tornato fra i pronti.' }] }
    ],
    sfida: ['cslez5_3_01_scheduling', 'Tempi di attesa, risposta e completamento']
  }
});
