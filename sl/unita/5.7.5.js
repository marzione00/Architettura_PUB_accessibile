'use strict';
SL.unita575 = (() => {
  const conti = (p, giri) => (p.caso === 'starve' ? { tent: giri, fatti: giri } : p.caso === 'live' ? { tent: 2 * giri, fatti: 0 } : { tent: 0, fatti: 0 });
  const RIGHE = { starve: ['LETTORI · uno entra prima che l’altro esca', 'SCRITTORE S · attende l’accesso esclusivo'], live: ['THREAD A · prova a prendere Y', 'THREAD B · prova a prendere X'], dead: ['THREAD A · ha X, attende Y', 'THREAD B · ha Y, attende X'], timer: ['THREAD A · attende il timer', 'THREAD B · attende il timer'] };
  const CELLE = { starve: ['ha letto', 'attende'], live: ['ritenta', 'ritenta'], dead: ['bloccato', 'bloccato'], timer: ['attende', 'attende'] };
  // giri: giri già avvenuti · n: giri in programma
  const quadro = (pre, p, giri, fine, o) => {
    const el = SL.el, els = [], c = conti(p, giri), passo = o.wc + 6, w3 = (o.w - 20) / 3, st1 = p.caso === 'starve' ? 'on' : p.caso === 'live' ? 'zero' : p.caso === 'timer' ? '' : 'err', st2 = p.caso === 'starve' ? 'err' : st1;
    els.push(el.nota(pre + 't0', o.x, o.y, RIGHE[p.caso][0], 'mono'), el.nota(pre + 't1', o.x, o.y + 84, RIGHE[p.caso][1], 'mono'));
    for (let k = 0; k < p.n; k++) {
      const vis = k < giri, cur = k === giri - 1 && !fine;
      els.push(el.cella(pre + 'a' + k, o.x + k * passo, o.y + 24, o.wc, 32, vis ? CELLE[p.caso][0] : '', vis ? (cur ? 'att' : st1) : '', { gi: 'int. ' + (k + 1), piccola: true }));
      els.push(el.cella(pre + 'b' + k, o.x + k * passo, o.y + 108, o.wc, 32, vis ? CELLE[p.caso][1] : '', vis ? (cur ? 'att' : st2) : '', { piccola: true }));
    }
    els.push(el.box(pre + 'q0', o.x, o.y + 152, w3, 54, 'tentativi', String(c.tent), 'on', { cls: 'stretta' }));
    els.push(el.box(pre + 'q1', o.x + w3 + 10, o.y + 152, w3, 54, 'operazioni completate', String(c.fatti), c.fatti ? 'on' : giri && p.caso !== 'timer' ? 'err' : '', { cls: 'stretta' }));
    els.push(el.box(pre + 'q2', o.x + 2 * (w3 + 10), o.y + 152, w3, 54, 'senza completamenti', giri === 0 ? '·' : p.caso === 'starve' ? 'S' : 'A e B', giri && p.caso !== 'timer' ? 'err' : '', { cls: 'stretta' }));
    return els;
  };
  const inizio = {
    starve: 'Un lettore è già attivo. Lo scrittore S aspetta senza possedere lock. In ogni intervallo entra un nuovo lettore e subito dopo il precedente finisce ed esce.',
    live: 'A possiede X e B possiede Y. In ogni intervallo entrambi provano a prendere il secondo lock. Entrambi falliscono prima di qualsiasi rilascio, poi liberano e riprendono ciascuno il lock iniziale. Per terminare servono entrambi i lock.',
    dead: 'A trattiene X e aspetta Y, mentre B trattiene Y e aspetta X. I due lock sono esclusivi e non possono essere revocati. I thread sono sospesi senza scadenza e possono rilasciare solo dopo aver ottenuto entrambi i lock.',
    timer: 'A e B sono sospesi senza trattenere lock. Un timer li risveglierà dopo la fine della traccia.'
  };
  const motivo = {
    starve: 'In ogni intervallo termina una lettura e S resta in attesa.',
    live: 'Ogni intervallo contiene due tentativi falliti. Nessuno ottiene entrambi i lock.',
    dead: 'Le due richieste sono già in attesa all’inizio. Nessuno dei due thread può liberare il proprio lock.',
    timer: 'Il timer scade dopo l’ultimo intervallo. Fino ad allora i thread rimangono sospesi.'
  };
  return { conti, quadro, inizio, motivo };
})();
SL.registra('5.7.5', {
  titolo: 'Distinguere starvation e livelock nelle tracce',
  obiettivo: 'Obiettivo: interpretare le richieste e i rilasci di una traccia per distinguere deadlock, starvation, livelock e attesa temporanea.',
  concetti: [['lente', 'Contare tentativi e completamenti'], ['riproduci', 'Attività senza avanzamento'], ['clock', 'Una richiesta sempre rinviata']],
  filigrana: ['lente', 'riproduci', 'clock'],
  richiami: {
    carte: [
      { sim: 'clock', da: 'Dall’unità 5.6.4', t: 'La starvation', d: 'Con la precedenza ai lettori, uno scrittore può attendere indefinitamente se c’è sempre almeno un lettore attivo.' },
      { sim: 'stallo', da: 'Dall’unità 5.6.2', t: 'Il deadlock', d: 'In un ciclo di attese su lock esclusivi senza scadenza né revoca, ciascuno trattiene il lock che serve a un altro.' },
      { sim: 'scudo', da: 'Dall’unità 5.7.2', t: 'Rilascio e nuovo tentativo', d: 'Se il tentativo di ottenere un secondo lock fallisce subito, il thread può rilasciare il primo prima di aspettare.' }
    ],
    domanda: { d: 'Prima di proseguire: con la precedenza ai lettori, uno scrittore attende mentre nuovi lettori entrano prima che i precedenti finiscano e questi ultimi escono. Il sistema svolge lavoro?', o: [
      { t: 'Sì, i lettori terminano le letture mentre lo scrittore aspetta', ok: true, fb: 'La presenza continua di lettori impedisce l’accesso esclusivo.' },
      { t: 'No, ogni attività è sospesa', fb: 'I lettori entrano ed escono. Soltanto lo scrittore è sospeso.' },
      { t: 'Sì, e lo scrittore entrerà al prossimo turno', fb: 'Finché i lettori giungono prima dell’uscita dell’ultimo, il turno dello scrittore è rinviato.' }
    ] }
  },
  idea: {
    titolo: 'Che cosa impedisce a un thread di proseguire',
    termini: ['livelock', 'attesa casuale'],
    testo: [
      'Due thread possono aspettare senza completare alcuna operazione. Se sono entrambi sospesi in attesa di un timer che scatterà, l’attesa ha un termine. Se invece ciascuno aspetta il lock esclusivo dell’altro e nessuno può rilasciarlo, si è formato un deadlock. Anche due thread che consumano tempo di CPU potrebbero dipendere l’uno dall’altro in questo modo, se l’attesa fosse attiva.',
      'Per riconoscere una starvation occorre seguire la singola richiesta. Con la precedenza ai lettori, per esempio, un nuovo lettore può entrare prima che esca l’ultimo dei precedenti. Se questo accade ogni volta, i lettori completano le letture e lo scrittore aspetta indefinitamente. In senso ampio anche un thread coinvolto in un deadlock attende senza fine. Qui il termine starvation indica l’esclusione di una richiesta mentre altre vengono servite.',
      'Un tentativo non bloccante permette a un thread di reagire a un conflitto. A ha X e prova a prendere Y. B ha Y e prova a prendere X. Entrambi i tentativi falliscono prima che uno dei due rilasci il proprio lock. A e B allora lo rilasciano, aspettano per lo stesso tempo e riprendono ciascuno il lock iniziale. Se continuano a reagire così l’uno all’altro, cambiano stato senza mai completare l’operazione. Questo fenomeno prende il nome di [[livelock]].',
      { fig: 'scena', w: 720, h: 212, titolo: 'Sei tentativi in tre iterazioni', nota: 'Si contano solo i tentativi di acquisire il secondo lock. Ogni volta entrambi falliscono e i due thread ripartono dalla stessa situazione.', els: SL.unita575.quadro('g', { caso: 'live', n: 3 }, 3, true, { x: 10, y: 4, w: 700, wc: 120 }) },
      'I contatori aiutano a ricostruire l’attività osservata. Due zeri, da soli, sono compatibili sia con un’attesa temporanea sia con un deadlock. Anche molti tentativi falliti potrebbero precedere un successo. Per valutare la possibilità di avanzare servono le cause delle attese, le regole di rilascio e le ipotesi su ciò che può accadere dopo la fine della traccia.',
      'Prima di riprovare, ciascun thread può scegliere un’[[attesa casuale]]. Se A e B scelgono in modo indipendente fra 1 e 2 ms con uguale probabilità, in due casi su quattro aspettano lo stesso tempo. Tempi diversi possono dare a uno dei due la possibilità di finire. Per lo scrittore, invece, si può impedire ai lettori arrivati dopo di lui di superarlo. Il suo turno arriverà se chi lo precede termina e lo scheduler gli permette di eseguire.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgono la situazione e il numero di intervalli da osservare. Nel caso del timer, la scadenza è garantita e cade dopo l’ultimo intervallo.',
      'Si contano le nuove richieste di lettura oppure i tentativi di prendere il secondo lock. Sono escluse le richieste già in attesa all’inizio e le riacquisizioni del primo lock. Si confrontino i contatori del blocco reciproco con quelli del timer.'
    ],
    vedrai: [
      ['riproduci', 'Gli intervalli', 'Le due righe mostrano l’attività dei partecipanti in ciascun intervallo.'],
      ['lente', 'I contatori', 'In basso: tentativi, operazioni concluse e partecipanti che non hanno terminato alcuna operazione.']
    ]
  },
  lab: {
    titolo: 'Dai contatori alle cause dell’attesa',
    scena: { w: 860, h: 216 },
    atti: ['L’inizio', 'Gli intervalli', 'La diagnosi'],
    controlli: [
      { id: 'caso', tipo: 'scelta', eti: 'Situazione', opzioni: [['starve', 'i lettori continuano, S attende'], ['live', 'A e B cedono e ritentano insieme'], ['dead', 'A e B aspettano il lock dell’altro'], ['timer', 'A e B aspettano un timer']], valore: 'live' },
      { id: 'n', tipo: 'scelta', eti: 'Intervalli osservati', opzioni: [[2, '2'], [3, '3'], [5, '5']], valore: 3 }
    ],
    nota: 'Ogni colonna copre un intervallo. Nel caso dei lettori e in quello dei tentativi simultanei si valuta che cosa accadrebbe se la sequenza si ripetesse indefinitamente.',
    previsione: {
      domanda: (p) => SL.unita575.inizio[p.caso] + ' Quante operazioni si concludono in tutto nei ' + p.n + ' intervalli osservati?',
      opzioni: (p) => [0, p.n, 2 * p.n].map((v) => [v, String(v)])
    },
    confronto: (pred, esito, p) => 'Previsione: ' + pred + '. Operazioni completate: ' + esito + '. ' + SL.unita575.motivo[p.caso],
    costruisci(p) {
      const U = SL.unita575, passi = [], caso = p.caso;
      const P = (giri, fine, atto, titolo, testo, extra) => { const c = U.conti(p, giri); passi.push(Object.assign({ atto, titolo, testo, hud: [['Tentativi', String(c.tent), 'a'], ['Completate', String(c.fatti), 'c'], ['Intervallo', giri + ' di ' + p.n]], els: U.quadro('b', p, giri, fine, { x: 20, y: 4, w: 820, wc: p.n === 5 ? 150 : 180 }) }, extra)); };
      P(0, false, 0, 'Le richieste già presenti', U.inizio[caso], {});
      for (let k = 1; k <= p.n; k++) {
        const c = U.conti(p, k);
        const testo = {
          starve: 'Il lettore ' + (k + 1) + ' entra prima che il lettore ' + k + ' termini ed esca. S aspetta ancora e non possiede alcun lock.',
          live: 'I tentativi ' + (c.tent - 1) + ' e ' + c.tent + ' falliscono entrambi. Solo ora A libera X e B libera Y. Dopo la stessa pausa A riacquisisce X e B riacquisisce Y.',
          dead: 'Le richieste sono ancora pendenti. A trattiene X in attesa di Y e B trattiene Y in attesa di X.',
          timer: 'Il timer non è ancora scaduto. A e B restano sospesi senza trattenere risorse di cui l’altro abbia bisogno.'
        }[caso];
        const quesito = {
          starve: { d: 'Quale lettore ha terminato?', o: ['Il primo', 'Il secondo'], g: 0, no: 'Il secondo entra prima che il primo esca e rimane a leggere.' },
          live: { d: 'Quanti tentativi di ottenere il secondo lock sono falliti prima del primo rilascio?', o: ['Uno', 'Due'], g: 1, no: 'A e B hanno provato a prendere il secondo lock quando entrambi i lock erano ancora occupati.' },
          dead: { d: 'Chi potrebbe liberare per primo il lock richiesto dall’altro?', o: ['Nessuno dei due', 'B perché ha già Y'], g: 0, no: 'Anche B è sospeso e potrebbe rilasciare Y solo dopo aver ottenuto X.' },
          timer: { d: 'Per risvegliare A occorre che B rilasci una risorsa?', o: ['Sì, perché sono entrambi sospesi', 'No, basta la scadenza del timer'], g: 1, no: 'Entrambi dipendono da un evento esterno che avverrà anche se rimangono sospesi.' }
        }[caso];
        P(k, false, 1, 'Intervallo ' + k, testo, { calc: 'tentativi ' + c.tent + ' · completate ' + c.fatti, ...(k === 1 ? { chiedi: quesito } : {}) });
      }
      const f = U.conti(p, p.n);
      const esiti = { starve: 'Starvation di S se l’esclusione continua', live: 'Livelock se i tentativi restano sincronizzati', dead: 'Deadlock di A e B', timer: 'Attesa temporanea' };
      P(p.n, true, 2, 'Il destino delle richieste', U.motivo[caso] + ' ' + ({
        starve: 'Se ogni nuovo lettore può continuare a precedere S e c’è sempre qualcuno che legge, S subisce starvation.',
        live: 'Se i due thread ripetono per sempre la stessa sequenza di tentativi e rilasci, si ha livelock.',
        dead: 'Il ciclo su lock esclusivi senza scadenza né revoca prova il deadlock. Con il timer i contatori sarebbero identici.',
        timer: 'I contatori coincidono con quelli del deadlock, ma la scadenza del timer renderà entrambi i thread pronti.'
      })[caso], { calc: 'tentativi ' + f.tent + ' · completate ' + f.fatti, esito: [esiti[caso], caso === 'dead' ? 'no' : ''] });
      return { passi, esito: f.fatti };
    }
  },
  bilancio: {
    regola: [
      'Nel deadlock ciascuno dipende da un rilascio che non può avvenire. Nel livelock le reazioni reciproche impediscono di concludere il lavoro. Nella starvation qui considerata una richiesta aspetta indefinitamente mentre altre vengono servite.',
      'I contatori vanno interpretati alla luce delle dipendenze. Attese casuali indipendenti possono separare i tentativi. Una politica equa limita i sorpassi di una richiesta in attesa.'
    ],
    errori: [
      ['Confondere l’attività con l’avanzamento.', 'In un livelock i thread possono anche fare pause fra i tentativi. Ogni volta tornano al punto di partenza.'],
      ['Definire deadlock ogni mancanza di risultati.', 'Un’attesa temporanea può dare gli stessi conteggi. Si verifichi chi può ancora soddisfare le richieste.'],
      ['Ricavare la diagnosi da poche iterazioni.', 'Per concludere che un’esclusione o una serie di tentativi durerà indefinitamente occorrono altre informazioni.']
    ],
    saFare: ['Contare tentativi e completamenti in una traccia.', 'Distinguere deadlock, livelock e starvation.', 'Associare a ciascuna situazione il suo rimedio.'],
    esercizi: [
      { d: 'In 10 secondi due thread compiono 4 000 tentativi di acquisire il secondo lock e non completano alcuna operazione. Ogni volta entrambi falliscono, cedono il primo lock e lo riacquisiscono insieme. Come si chiama il fenomeno se la sequenza si ripete indefinitamente?', guida: 'Si scelga la risposta.', o: [
        { t: 'Livelock', ok: true, fb: 'Ogni thread reagisce all’altro e i due ricreano a ogni giro la situazione iniziale.' },
        { t: 'Deadlock', fb: 'I thread rilasciano e riacquisiscono i lock a ogni giro. Nessuna richiesta rimane bloccata in un ciclo di attese.' },
        { t: 'Starvation', fb: 'Nella starvation il sistema completa lavoro. In questo caso i completamenti sono zero.' }] },
      { d: 'Un servizio completa 500 richieste, tutte arrivate dopo una richiesta S che potrebbe essere servita. Quale fenomeno si verifica se le nuove richieste continuano a scavalcare S per un tempo indefinito?', guida: 'Si scelga la risposta.', o: [
        { t: 'Starvation', ok: true, fb: 'Il servizio continua a evadere altre richieste mentre rinvia S indefinitamente.' },
        { t: 'Livelock', fb: 'In un livelock le operazioni completate resterebbero a zero.' },
        { t: 'Deadlock', fb: 'S potrebbe essere servita. A impedirlo è la politica di scelta delle richieste.' }] },
      { d: 'Due thread in livelock tentano di prendere il secondo lock all’istante 0 e poi ogni 10 ms. Quanti tentativi compie ciascuno da 0 ms incluso a 1 000 ms escluso?', segnaposto: 'Un numero', giuste: ['100', 'cento'],
        ok: 'Ogni thread compie 100 tentativi, il primo a 0 ms e l’ultimo a 990 ms.',
        diagnosi: [
          { se: ['200', 'duecento'], msg: 'Duecento sono i tentativi dei due thread insieme. La domanda riguarda ciascuno.' },
          { se: ['10', 'dieci'], msg: 'Dieci millisecondi è l’intervallo fra due tentativi. Un secondo ne contiene molti.' },
          { se: ['0', 'zero'], msg: 'Zero sono le operazioni completate. I tentativi continuano.' }
        ],
        altro: 'Si contino i multipli di 10 da 0 a 990, estremi compresi.',
        indizi: ['Un secondo sono 1 000 ms.', 'Fra un tentativo e il successivo trascorrono 10 ms.', '1 000 / 10 = 100.'],
        svolgimento: ['Istanti inclusi in ms: 0, 10, …, 990.', 'Per thread: 990 / 10 + 1 = 100.', 'In totale: 200 tentativi.'] }
    ],
    sfida: ['cslez5_7_01_deadlock', 'Stallo, attesa indefinita e livelock']
  }
});
