'use strict';
SL.unita551 = (() => {
  const ORD = { serie: ['Al', 'As', 'Bl', 'Bs'], inter: ['Al', 'Bl', 'As', 'Bs'], inter2: ['Al', 'Bl', 'Bs', 'As'], serieB: ['Bl', 'Bs', 'Al', 'As'], interB: ['Bl', 'Al', 'Bs', 'As'], interB2: ['Bl', 'Al', 'As', 'Bs'] };
  const ordine = (id) => ORD[id].map(op => op[0] + (op[1] === 'l' ? ' legge' : ' scrive')).join(', ');
  // esegue la sequenza e restituisce gli stati dopo ogni operazione
  const esegui = (p) => { let c = p.x, ra = null, rb = null; const S = [{ c, ra, rb, op: '' }]; ORD[p.ord].forEach((op) => { if (op === 'Al') ra = c; else if (op === 'Bl') rb = c; else if (op === 'As') c = ra + 1; else c = rb + 1; S.push({ c, ra, rb, op }); }); return S; };
  const finale = (p) => { const S = esegui(p); return S[S.length - 1].c; };
  const scena = (pre, s, o) => {
    const el = SL.el, w3 = (o.w - 2 * o.gap) / 3, T = { Al: 'A legge', As: 'A scrive', Bl: 'B legge', Bs: 'B scrive' };
    return [el.box(pre + 'a', o.x, o.y, w3, o.h, 'registro di A · privato', s.ra == null ? '·' : String(s.ra), s.op === 'Al' ? 'att' : s.ra == null ? '' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + w3 + o.gap, o.y, w3, o.h, 'contatore · condiviso', String(s.c), s.op === 'As' || s.op === 'Bs' ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + 2 * (w3 + o.gap), o.y, w3, o.h, 'registro di B · privato', s.rb == null ? '·' : String(s.rb), s.op === 'Bl' ? 'att' : s.rb == null ? '' : 'on', { cls: 'stretta' }),
      el.box(pre + 'o', o.x + w3 + o.gap, o.y + o.h + 12, w3, o.h, 'operazione', s.op ? T[s.op] : '·', s.op ? 'att' : '', { cls: 'stretta' })];
  };
  return { ORD, ordine, esegui, finale, scena };
})();
SL.registra('5.5.1', {
  titolo: 'Intercalazioni e aggiornamenti persi',
  obiettivo: 'Obiettivo: ricostruire il valore del contatore dalle letture di due thread e identificare le sequenze che perdono un incremento.',
  concetti: [['thread', 'Due thread, un contatore'], ['register', 'Lettura, somma, scrittura'], ['conflitto', 'Un incremento è perduto']],
  filigrana: ['conflitto', 'thread', 'register'],
  richiami: {
    carte: [
      { sim: 'thread', da: 'Dall’unità 5.4.1', t: 'Cella comune, registri privati', d: 'Una scrittura in memoria non aggiorna i registri degli altri thread.' },
      { sim: 'coda', da: 'Dall’unità 5.3.1', t: 'La prelazione', d: 'Il sistema può togliere la CPU a un thread pronto a proseguire e assegnarla a un altro.' },
      { sim: 'thread', da: 'Dall’unità 5.4.2', t: 'La concorrenza', d: 'Due thread possono avanzare nello stesso periodo anche quando hanno a disposizione un solo core.' }
    ],
    domanda: { d: 'Prima di proseguire: un thread ha copiato il valore di una cella nel proprio registro. Un altro thread modifica la cella. Che cosa contiene il registro del primo?', o: [
      { t: 'Il valore copiato, ormai superato', ok: true, fb: 'La scrittura cambia la cella. Il primo thread conserva la copia nel registro.' },
      { t: 'Il valore nuovo', fb: 'Per ottenere il nuovo valore occorre leggere di nuovo la cella.' },
      { t: 'Un valore indefinito', fb: 'Il registro conserva esattamente il valore copiato.' }
    ] }
  },
  idea: {
    titolo: 'L’incremento è composto da più operazioni',
    termini: ['intercalazione', 'aggiornamento perso', 'corsa critica', 'operazione atomica'],
    testo: [
      'Un servizio ha già ricevuto quattro richieste. Ne arrivano altre due, una per il thread A e una per B. Entrambi eseguono `contatore = contatore + 1`. Nel modello ogni thread legge la cella comune, calcola in privato la somma e scrive il risultato nella cella. I registri nella figura conservano i valori letti. Per calcolare la somma ciascun thread usa la propria copia.',
      'Se A legge 4 e scrive 5 prima che B legga, B trova 5 e scrive 6. Nella figura A legge ancora per primo, ma B legge prima che A scriva. Entrambi partono da 4 e scrivono 5. Il secondo ordine degli accessi è un esempio di [[intercalazione]] in cui le due richieste fanno crescere il contatore di una sola unità.',
      { fig: 'scena', w: 720, h: 138, titolo: 'A e B leggono 4 prima delle due scritture', nota: 'B scrive 5 quando la cella contiene già 5. Per contare anche la seconda richiesta occorrerebbe arrivare a 6.', els: SL.unita551.scena('g', SL.unita551.esegui({ x: 4, ord: 'inter' })[4], { x: 10, y: 0, w: 700, gap: 12, h: 54 }) },
      'B ha calcolato il nuovo valore senza tener conto dell’incremento di A. Si ha così un [[aggiornamento perso]]. Anche se B scrivesse prima di A, il risultato sarebbe 5. Quando la correttezza dipende dall’ordine relativo delle operazioni concorrenti si parla di [[corsa critica]]. Basta un solo core se fra la lettura e la scrittura di A il sistema dà il turno a B.',
      'Come in 5.4.1, gli accessi alla cella seguono un ordine comune. Ogni accesso è un’[[operazione atomica]]. Gli altri thread possono intervenire fra i due accessi che compongono l’incremento. In C occorre distinguere questo modello da un programma che accede senza sincronizzazione a un intero ordinario. Se due thread compiono accessi in conflitto senza l’ordinamento richiesto, il comportamento è indefinito.'
    ]
  },
  esperimento: {
    faremo: [
      'A e B incrementano una volta ciascuno il contatore. Si scelgano il valore iniziale e l’ordine dei quattro accessi alla cella comune.',
      'Ogni thread legge prima di scrivere. Fra i sei ordini possibili si confrontino due tracce in cui A legge per primo ma il risultato cambia.'
    ],
    vedrai: [
      ['register', 'I registri', 'Ai lati restano visibili i valori che A e B usano per calcolare le somme.'],
      ['memory', 'Il contatore', 'Al centro compaiono il valore corrente e l’ultimo accesso.']
    ]
  },
  lab: {
    titolo: 'Due incrementi, quattro accessi alla cella',
    scena: { w: 860, h: 140 },
    atti: ['L’inizio', 'Le operazioni', 'L’esito'],
    controlli: [
      { id: 'x', tipo: 'scelta', eti: 'Valore iniziale', opzioni: [[4, '4'], [10, '10']], valore: 4 },
      { id: 'ord', tipo: 'scelta', eti: 'Ordine', opzioni: ['inter', 'serie', 'inter2', 'interB', 'serieB', 'interB2'].map(id => [id, SL.unita551.ordine(id)]), valore: 'inter' }
    ],
    nota: 'Fra lo stato iniziale e il risultato ci sono quattro accessi. Ogni scrittura include il calcolo locale della somma.',
    previsione: {
      domanda: (p) => 'Il contatore vale ' + p.x + '. Ogni thread aggiunge 1 al valore che legge. Gli accessi avvengono in questo ordine. ' + SL.unita551.ordine(p.ord) + '. Qual è il valore finale?',
      opzioni: (p) => [[p.x, p.x + ', come all’inizio'], [p.x + 1, String(p.x + 1)], [p.x + 2, String(p.x + 2)]]
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + '. Il contatore vale ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : esito === p.x + 2 ? 'La seconda lettura avviene dopo la prima scrittura e trova ' + (p.x + 1) + '.' : 'Le due letture restituiscono ' + p.x + '. Ogni thread scrive ' + (p.x + 1) + '.'),
    costruisci(p) {
      const U = SL.unita551, S = U.esegui(p), passi = [], fin = S[4].c, perso = fin === p.x + 1;
      const P = (k, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Contatore', String(S[k].c), 'a'], ['Registro di A', S[k].ra == null ? '·' : String(S[k].ra)], ['Registro di B', S[k].rb == null ? '·' : String(S[k].rb), 'c']], els: U.scena('q', S[k], { x: 20, y: 0, w: 820, gap: 14, h: 56 }) }, extra));
      const T = { Al: ['A legge', (s) => 'A copia il valore nel proprio registro: ' + s.ra + '.'], Bl: ['B legge', (s) => 'B copia il valore nel proprio registro: ' + s.rb + '.'], As: ['A scrive', (s) => 'A calcola ' + s.ra + ' + 1 e scrive ' + (s.ra + 1) + '.'], Bs: ['B scrive', (s) => 'B calcola ' + s.rb + ' + 1 e scrive ' + (s.rb + 1) + '.'] };

      P(0, 0, 'Due richieste', 'Il contatore vale ' + p.x + '. Giungono due richieste, una ad A e una a B. Dopo due incrementi dovrebbe valere ' + (p.x + 2) + '.', {});
      for (let k = 1; k <= 4; k++) { const op = S[k].op, prima = S[k - 1]; let extra = { calc: T[op][0] };
        if (k === 2 && op[1] === 'l') extra.chiedi = { d: S[1].op[0] + ' ha letto ' + p.x + '. Quale valore legge ora ' + op[0] + '?', o: [String(p.x), String(p.x + 1)], g: 0, no: 'Nessuno dei due thread ha ancora scritto nella cella.' };
        if (k === 3 && op[1] === 'l') extra.chiedi = { d: S[1].op[0] + ' ha già scritto. Quale valore legge ' + op[0] + '?', o: [String(p.x), String(p.x + 1)], g: 1, no: 'La scrittura di ' + S[1].op[0] + ' ha portato il contatore a ' + (p.x + 1) + '.' };
        P(k, 1, T[op][0], T[op][1](S[k]) + (k === 4 && perso ? ' Il contatore conteneva già ' + prima.c + ': questa scrittura lascia invariato il valore.' : ''), extra); }
      P(4, 2, perso ? 'Un aggiornamento perso' : 'Entrambe le richieste contate', 'Il contatore vale ' + fin + '. ' + (perso ? 'I due thread hanno letto ' + p.x + ' prima di scrivere. Anche invertendo le scritture si perde un incremento.' : S[1].op[0] + ' ha completato l’incremento prima che ' + S[3].op[0] + ' leggesse. La seconda somma parte da ' + (p.x + 1) + '.'), { esito: [fin + (perso ? ' · un incremento perso' : ' · corretto'), perso ? 'no' : 'si'] });
      return { passi, esito: fin };
    }
  },
  bilancio: {
    regola: [
      'Nel modello ogni thread legge, somma 1 e scrive. Se le due letture precedono entrambe le scritture, uno dei due incrementi va perso.',
      'Una corsa critica permette a un ordine degli accessi di produrre un risultato scorretto.'
    ],
    errori: [
      ['Dedurre l’atomicità dal numero di righe.', 'Per stabilire se l’incremento è indivisibile servono le garanzie dell’operazione usata.'],
      ['Affidarsi alle sole prove.', 'Ripetere una prova può riprodurre sempre un ordine favorevole.'],
      ['Ritenere che il problema richieda più core.', 'Sono sufficienti un core e una prelazione fra la lettura e la scrittura.']
    ],
    saFare: ['Scomporre un incremento in lettura, calcolo e scrittura.', 'Seguire un’intercalazione e ricavarne il valore finale.', 'Riconoscere un aggiornamento perso.'],
    esercizi: [
      { d: 'Un contatore vale 20. Tre thread, A, B e C, lo incrementano una volta ciascuno. Tutti leggono prima che qualcuno scriva. Poi ciascuno scrive il valore letto più 1. Quanto vale il contatore al termine?', segnaposto: 'Un numero', giuste: ['21', 'ventuno'],
        ok: 'Tutti e tre hanno letto 20, e tutti scrivono 21.',
        diagnosi: [
          { se: ['23', 'ventitre'], msg: 'Sarebbe 23 se ogni thread leggesse dopo la scrittura del precedente. In questo caso leggono tutti 20.' },
          { se: ['22', 'ventidue'], msg: 'Nessuno dei tre ha osservato la scrittura di un altro: tutti operano su 20.' }
        ],
        altro: 'Per ciascun thread si scriva il valore letto accanto alla somma che deposita nel contatore.',
        indizi: ['Le tre letture avvengono prima di ogni scrittura.', 'Ogni thread ha nel registro 20.', 'Ognuno scrive 21.'],
        svolgimento: ['Letture: 20, 20, 20.', 'Scritture: 21, 21, 21.', 'Valore finale: 21.'] },
      { d: 'Tre thread incrementano una volta ciascuno il contatore, che passa da 20 a 21. Quanti incrementi sono andati perduti?', segnaposto: 'Un numero', giuste: ['2', 'due'],
        ok: 'Gli incrementi erano tre, e il contatore è cresciuto di uno: 3 − 1 = 2.',
        diagnosi: [
          { se: ['1', 'uno'], msg: 'Il contatore doveva raggiungere 23 e vale 21: mancano due unità.' },
          { se: ['3', 'tre'], msg: 'Un incremento è stato registrato: il contatore è passato da 20 a 21.' }
        ],
        altro: 'Si sottragga l’aumento effettivo del contatore dal numero di richieste.',
        indizi: ['Valore atteso: 20 + 3 = 23.', 'Valore ottenuto: 21.', '23 − 21 = 2.'],
        svolgimento: ['Atteso: 23.', 'Ottenuto: 21.', 'Persi: 2.'] },
      { d: 'Su un calcolatore con un solo core, due thread incrementano il medesimo contatore con lettura e scrittura separate, senza protezione. Può verificarsi un aggiornamento perso?', guida: 'Si scelga la risposta.', o: [
        { t: 'Sì, se la prelazione cade fra la lettura e la scrittura di un thread', ok: true, fb: 'Se B completa l’incremento fra lettura e scrittura di A, A sovrascrive il risultato di B.' },
        { t: 'No, su un core i thread non eseguono insieme', fb: 'I thread si alternano, e l’alternanza può verificarsi durante un incremento.' },
        { t: 'No, l’incremento è una sola riga', fb: 'Qui gli accessi alla cella sono due anche se il programma li esprime su una sola riga.' }] }
    ],
    sfida: ['cslez5_5_01_semaphores', 'Corse sui dati e aggiornamenti persi']
  }
});
