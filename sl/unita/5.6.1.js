'use strict';
SL.unita561 = (() => {
  // fatti: inserimenti completati · fase dell'inserimento in corso: 0 nessuno, 1 prenotato, 2 scritto
  const stato = (cap, fatti, fase) => ({ vuoti: cap - fatti - (fase > 0 ? 1 : 0), transito: fase > 0 ? 1 : 0, pieni: fatti });
  const quadro = (pre, cap, fatti, fase, acc, o) => {
    const el = SL.el, els = [], s = stato(cap, fatti, fase), w4 = (o.w - 30) / 4;
    els.push(el.nota(pre + 't0', o.x, o.y, 'I POSTI DEL BUFFER', 'mono'));
    for (let k = 0; k < cap; k++) {
      const pub = k < fatti, cur = k === fatti && fase > 0;
      els.push(el.cella(pre + 'p' + k, o.x + k * (o.wc + 6), o.y + 24, o.wc, 34, pub ? 'pubblicato' : cur ? (fase === 1 ? 'prenotato' : 'scritto') : 'vuoto', pub ? 'on' : cur ? 'att' : '', { gi: 'posto ' + k, piccola: true }));
    }
    [['vuoti · semaforo', String(s.vuoti), 'v'], ['in transito', String(s.transito), 't'], ['pieni · semaforo', String(s.pieni), 'p'], ['somma', s.vuoti + ' + ' + s.transito + ' + ' + s.pieni + ' = ' + cap, 's']].forEach((r, k) => els.push(el.box(pre + 'q' + k, o.x + k * (w4 + 10), o.y + 86, w4, 54, r[0], r[1], acc.indexOf(r[2]) >= 0 ? 'att' : 'on', { cls: 'stretta' })));
    return els;
  };
  return { stato, quadro };
})();
SL.registra('5.6.1', {
  titolo: 'Derivare il buffer limitato dai suoi invarianti',
  obiettivo: 'Obiettivo: distinguere la prenotazione di un posto dalla scrittura e dalla pubblicazione del dato e verificare come si conserva la capacità del buffer.',
  concetti: [['semaforo', 'Due semafori: vuoti e pieni'], ['bilancio', 'Una somma che resta costante'], ['memory', 'Un dato scritto in attesa di pubblicazione']],
  filigrana: ['semaforo', 'memory', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'semaforo', da: 'Dall’unità 5.5.6', t: 'Il semaforo', d: 'Se il contatore è positivo, down lo decrementa. A zero il thread si accoda. Nel modello del corso up assegna il permesso al primo in coda oppure, a coda vuota, incrementa il contatore.' },
      { sim: 'lucchetto', da: 'Dall’unità 5.2.5', t: 'Il mutex', d: 'Un meccanismo che ammette un thread per volta su una struttura condivisa.' },
      { sim: 'memory', da: 'Dall’unità 2.5.3', t: 'Il buffer', d: 'Una zona di memoria impiegata come deposito temporaneo per i dati in trasferimento.' }
    ],
    domanda: { d: 'Prima di proseguire: un semaforo vale 0 e la sua coda è vuota. Un thread esegue down. Che cosa accade?', o: [
      { t: 'Il thread è bloccato e posto in coda', ok: true, fb: 'Con il valore a zero la risorsa non è disponibile, e il thread attende.' },
      { t: 'Il semaforo scende a −1 e il thread prosegue', fb: 'Nel modello del corso il valore resta a zero e il thread si mette in coda.' },
      { t: 'La down è ignorata', fb: 'Una down ha sempre effetto: decrementa il valore oppure blocca il thread.' }
    ] }
  },
  idea: {
    titolo: 'Due contatori e un mutex per un buffer di N posti',
    termini: ['produttore e consumatore', 'buffer limitato', 'posto in transito', 'invariante'],
    testo: [
      'Un thread riceve blocchi di dati dalla rete. Un altro li elabora e a volte sta ancora lavorando su un blocco quando arriva il successivo. Nello schema [[produttore e consumatore]] il primo thread deposita i blocchi in una coda da cui il secondo li preleva in ordine di arrivo. Se la coda ha N posti, con N positivo, è un [[buffer limitato]].',
      'Con il buffer vuoto, il semaforo vuoti vale N e il semaforo pieni vale 0. Il primo conta i permessi disponibili per inserire, il secondo quelli per prelevare. Per proteggere il buffer e i suoi indici la dispensa usa un terzo semaforo, binario, chiamato mutex e inizializzato a 1. In questo protocollo chi lo acquisisce lo rilascia.',
      'Il produttore esegue down(vuoti). Ottenuto un permesso, acquisisce il mutex, scrive nella cella i, aggiorna i con (i + 1) modulo N e rilascia il mutex. Infine esegue up(pieni). Il consumatore inizia con down(pieni), preleva dalla cella j e aggiorna j allo stesso modo sotto il mutex. Dopo il rilascio esegue up(vuoti). Entrambi gli indici partono da 0 e dopo la cella N − 1 tornano a 0.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Un solo produttore ha scritto nella prima cella', nota: 'Il dato è già in memoria. Il semaforo pieni vale ancora 0, e quel posto è in transito.', els: SL.unita561.quadro('g', 4, 0, 2, 't', { x: 10, y: 4, w: 700, wc: 150 }) },
      'Dal momento in cui un thread ottiene il permesso fino alla up sul contatore opposto, si conta un [[posto in transito]]. Chi sta ancora aspettando sulla down non ha prenotato nulla. Se la up trova una coda, il permesso passa direttamente al primo thread in attesa. Si chiude una prenotazione e se ne apre un’altra, mentre il semaforo resta a zero.',
      'L’uguaglianza vuoti + pieni + posti in transito = N è un [[invariante]]. Vale all’inizio. Ogni permesso ottenuto da un contatore sposta un’unità in transito, ogni restituzione la rimette a disposizione o la passa a chi attende. Scrivere in memoria o spostare un indice lascia la somma invariata.',
      'Con più produttori, due down(vuoti) possono riuscire entrambe. Il primo a ottenere il mutex scriverà nella cella i. Il permesso riguarda la capacità, senza indicare una cella specifica. Anche le up(pieni) autorizzano prelievi in ordine di coda, a prescindere da quale produttore le esegua.'
    ]
  },
  esperimento: {
    faremo: [
      'Un solo produttore tenta uno o due inserimenti in un buffer inizialmente vuoto. I controlli regolano la capacità e il numero di tentativi. Il consumatore resta inattivo.',
      'La traccia distingue prenotazione, scrittura sotto mutex e pubblicazione. Con un solo posto il secondo tentativo mostra che cosa accade quando manca lo spazio.'
    ],
    vedrai: [
      ['memory', 'I posti del buffer', 'Ogni cella indica se è vuota, prenotata, scritta o pubblicata.'],
      ['semaforo', 'I tre gruppi di posti', 'In basso: vuoti, in transito e pieni, e accanto la loro somma.']
    ]
  },
  lab: {
    titolo: 'Un posto, dalla prenotazione alla pubblicazione',
    scena: { w: 860, h: 152 },
    atti: ['Il buffer vuoto', 'Gli inserimenti', 'Il bilancio'],
    controlli: [
      { id: 'cap', tipo: 'scelta', eti: 'Capacità del buffer', opzioni: [[1, '1 posto'], [2, '2 posti'], [3, '3 posti'], [4, '4 posti']], valore: 4 },
      { id: 'n', tipo: 'scelta', eti: 'Inserimenti tentati', opzioni: [[1, '1'], [2, '2']], valore: 1 }
    ],
    nota: 'Gli indici partono da 0. Il consumatore resta inattivo anche se il produttore esaurisce lo spazio.',
    previsione: {
      domanda: (p) => p.n > p.cap ? 'Il produttore ha pubblicato un dato nell’unico posto del buffer. Nessuno preleva. Ora tenta una seconda down(vuoti). Quanto vale pieni dopo il tentativo?' : 'Il buffer è vuoto e ha ' + p.cap + (p.cap === 1 ? ' posto.' : ' posti.') + ' Il produttore ha scritto ' + (p.n === 1 ? 'il primo dato' : 'il secondo dato dopo aver pubblicato il primo') + ' e deve ancora eseguire up(pieni). Nessuno preleva. Quanto vale pieni?',
      opzioni: () => [0, 1, 2].map((v) => [v, String(v)])
    },
    confronto: (pred, esito, p) => 'Previsione: ' + pred + '. Il semaforo pieni vale ' + esito + '. ' + (p.n > p.cap ? 'Il secondo tentativo si ferma su vuoti. Il primo dato resta disponibile.' : p.n === 1 ? 'Il primo dato è scritto, ma manca ancora la prima up(pieni).' : 'Solo il primo inserimento ha già eseguito up(pieni).'),
    costruisci(p) {
      const U = SL.unita561, passi = [];
      const P = (fatti, fase, acc, atto, titolo, testo, extra) => { const s = U.stato(p.cap, fatti, fase); passi.push(Object.assign({ atto, titolo, testo, hud: [['Vuoti', String(s.vuoti), 'a'], ['In transito', String(s.transito)], ['Pieni', String(s.pieni), 'c']], els: U.quadro('b', p.cap, fatti, fase, acc, { x: 20, y: 4, w: 820, wc: 130 }) }, extra)); };
      P(0, 0, 'v', 0, 'Tutti i posti sono disponibili', 'Il buffer ha ' + p.cap + (p.cap === 1 ? ' posto libero.' : ' posti liberi.') + ' Il mutex è libero e vale 1. Il semaforo vuoti vale ' + p.cap + ', pieni vale 0 e nessun posto è in transito.', { calc: p.cap + ' + 0 + 0 = ' + p.cap });
      const fatti = Math.min(p.n, p.cap), blocco = p.n > fatti;
      for (let j = 0; j < fatti; j++) {
        const nome = p.n === 1 ? '' : j === 0 ? ' · primo elemento' : ' · secondo elemento', v0 = p.cap - j;
        P(j, 1, 'vt', 1, 'down(vuoti)' + nome, 'Il produttore richiede un posto libero. Il semaforo vuoti scende da ' + v0 + ' a ' + (v0 - 1) + '. Il posto ' + j + ' è prenotato. Poiché il produttore è uno solo, l’indice di scrittura individua già la cella che userà.', Object.assign({ calc: 'vuoti ' + v0 + ' → ' + (v0 - 1) + ' · in transito 1' }, j === 0 ? { chiedi: { d: 'Il posto 0 è prenotato. A quale gruppo appartiene ora?', o: ['Ai vuoti', 'È in transito', 'Ai pieni'], g: 1, no: 'Il produttore lo ha sottratto ai vuoti con la down, e lo consegnerà ai pieni soltanto con la up.' } } : {}));
        P(j, 2, 't', 1, 'Scrittura sotto mutex' + nome, 'Il produttore acquisisce il mutex, scrive il dato nel posto ' + j + ', porta l’indice di scrittura a ' + ((j + 1) % p.cap) + ' e rilascia il mutex. Il dato è nella memoria del buffer. Il semaforo pieni vale ancora ' + j + '. Per questo inserimento manca ancora la up(pieni).', { calc: 'pieni = ' + j + ' · dato scritto, da pubblicare' });
        P(j + 1, 0, 'p', 1, 'up(pieni)' + nome, 'Con la pubblicazione del dato il semaforo pieni sale da ' + j + ' a ' + (j + 1) + '. ' + (j === 0 ? 'Il prossimo prelievo leggerà la cella 0.' : 'Il consumatore leggerà prima la cella 0, poi la cella 1.'), { calc: 'pieni ' + j + ' → ' + (j + 1) + ' · in transito 0' });
      }
      if (blocco) P(fatti, 0, 'v', 1, 'Seconda down(vuoti)', 'Il produttore trova vuoti a 0 e si blocca prima di acquisire il mutex. La cella contiene ancora il primo dato. Per sbloccare il produttore occorrerebbe la up(vuoti) di un consumatore.', { calc: 'vuoti = 0 · nessuna nuova prenotazione' });
      const f = U.stato(p.cap, fatti, 0), esito = blocco ? fatti : fatti - 1;
      P(fatti, 0, 's', 2, blocco ? 'Il produttore attende spazio' : 'La capacità resta invariata', (blocco ? 'Il secondo tentativo si è fermato sulla down e il semaforo pieni è rimasto a 1.' : 'Subito prima dell’ultima pubblicazione pieni valeva ' + esito + '. Ora vale ' + fatti + '.') + ' I posti in transito sono 0. La somma dei tre conteggi è rimasta pari a ' + p.cap + '.', { calc: f.vuoti + ' + 0 + ' + f.pieni + ' = ' + p.cap, esito: ['pieni valeva ' + esito, ''] });
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'Produttore: down(vuoti), scrittura sotto mutex, up(pieni). Consumatore: down(pieni), prelievo sotto mutex, up(vuoti).',
      'In ogni istante vuoti + pieni + posti in transito = capacità del buffer.'
    ],
    errori: [
      ['Leggere solo perché il dato è in memoria.', 'Il consumatore deve ottenere un permesso con down(pieni) e poi acquisire il mutex.'],
      ['Sommare solo vuoti e pieni.', 'Va contata anche ogni prenotazione che attende la up sul semaforo opposto.'],
      ['Impiegare un solo semaforo per entrambe le attese.', 'Le attese sono due e diverse: lo spazio per il produttore, i dati per il consumatore.']
    ],
    saFare: ['Seguire un posto da vuoti a pieni.', 'Calcolare i posti in transito da capacità, vuoti e pieni.', 'Distinguere un dato scritto da un dato pubblicato.'],
    esercizi: [
      { d: 'Un buffer ha 8 posti. In un certo istante il semaforo vuoti vale 3 e il semaforo pieni vale 4. Quanti posti sono in transito?', segnaposto: 'Un numero', giuste: ['1', 'uno'],
        ok: '8 − 3 − 4 = 1: un thread ha ottenuto un permesso e deve ancora eseguire la up sul semaforo opposto.',
        diagnosi: [
          { se: ['7', 'sette'], msg: 'Questa è la somma dei due semafori. I posti in transito sono la differenza rispetto a 8.' },
          { se: ['0', 'zero'], msg: 'Tre più quattro dà 7, e i posti sono 8.' }
        ],
        altro: 'Il numero è diverso. Si applichi l’invariante: i tre gruppi, sommati, sono pari alla capacità.',
        indizi: ['La capacità è 8.', 'vuoti + pieni = 3 + 4 = 7.', '8 − 7 = 1.'],
        svolgimento: ['Capacità: 8.', 'Vuoti più pieni: 7.', 'In transito: 1.'] },
      { d: 'Un buffer di 5 posti è vuoto. Il produttore completa 3 inserimenti. Poi il consumatore completa 1 prelievo. Quanto vale il semaforo vuoti?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: '5 − 3 + 1 = 3.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'Questo è il valore prima del prelievo. Il consumatore, con up(vuoti), restituisce un posto.' },
          { se: ['4', 'quattro'], msg: 'Gli inserimenti completati sono 3, e ciascuno ha sottratto un posto a vuoti.' },
          { se: ['1', 'uno'], msg: 'Uno è il numero dei prelievi. La domanda riguarda i posti liberi.' }
        ],
        altro: 'Il valore è diverso. Si parta da 5, si sottragga un posto per ogni inserimento e se ne aggiunga uno per ogni prelievo.',
        indizi: ['Inizialmente vuoti vale 5.', 'Tre inserimenti: 5 − 3 = 2.', 'Un prelievo: 2 + 1 = 3.'],
        svolgimento: ['Vuoti iniziali: 5.', 'Dopo 3 inserimenti: 2.', 'Dopo 1 prelievo: 3.'] },
      { d: 'Un produttore e un consumatore condividono una cella inizialmente vuota. Il produttore ha scritto il dato e deve ancora eseguire up(pieni). Il consumatore esegue down(pieni) con pieni a 0. Che cosa accade?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il consumatore si blocca fino alla pubblicazione', ok: true, fb: 'La up(pieni) assegna il permesso al consumatore in coda. Il contatore resta a 0.' },
        { t: 'Il consumatore legge il dato, che è già in memoria', fb: 'La presenza fisica è insufficiente. Con pieni a zero il consumatore resta in attesa.' },
        { t: 'Il consumatore riceve un errore', fb: 'Una down su un semaforo a zero pone il thread in attesa, senza segnalare errori.' }] }
    ],
    sfida: ['cslez5_6_01_classical_sync', 'Condizioni e risorse nel produttore-consumatore']
  }
});
