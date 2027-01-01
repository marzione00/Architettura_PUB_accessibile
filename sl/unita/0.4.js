'use strict';
SL.registra('0.4', {
  titolo: 'Uso del laboratorio',
  obiettivo: 'Obiettivo: percorrere le cinque fasi di un’unità e impiegare tutti i comandi di un esperimento.',
  concetti: [['richiami', 'Richiami'], ['idea', 'Idea'], ['esperimento', 'Esperimento'], ['riproduci', 'Esecuzione'], ['bilancio', 'Bilancio']],
  filigrana: ['riproduci', 'esperimento', 'idea'],
  richiami: {
    guida: 'I tre riquadri riprendono le unità precedenti. In ciascuno è indicata l’unità in cui è stata introdotta la nozione.',
    carte: [
      { sim: 'cpu', da: 'Dall’unità 0.1', t: 'Le quattro parti', d: 'La calcolatrice mostra come collaborano tastiera, memoria, processore e schermo.' },
      { sim: 'operation', da: 'Dall’unità 0.2', t: 'Programma e dati', d: 'Un programma è una sequenza ordinata di istruzioni. Durante l’esecuzione resta invariato, mentre i dati cambiano.' },
      { sim: 'puntatore', da: 'Dall’unità 0.3', t: 'Posizione e peso', d: 'Il valore di una cifra è il prodotto fra la cifra e il peso della posizione occupata.' }
    ],
    domanda: { d: 'Quante fasi compaiono nella barra sotto il titolo?', o: [
      { t: '3', fb: 'Le caselle della barra posta sotto il titolo sono cinque.' },
      { t: '5', ok: true, fb: 'Richiami, esposizione, esperimento, esecuzione guidata e bilancio.' },
      { t: '7', fb: 'Le caselle della barra posta sotto il titolo sono cinque.' }
    ] }
  },
  idea: {
    titolo: 'Le cinque fasi di un’unità',
    termini: ['esperimento', 'previsione', 'passo'],
    testo: [
      'La barra sotto il titolo mostra le cinque fasi dell’unità. La fase in corso è evidenziata. Si può passare da una fase all’altra in qualsiasi momento.',
      'I richiami riprendono le nozioni già incontrate. L’esposizione introduce l’argomento e permette di consultare le definizioni dei termini evidenziati. La terza fase presenta l’[[esperimento]] e chiede una [[previsione]] sul risultato.',
      'Per esempio, una lampada inizialmente spenta cambia stato due volte. Al primo comando si accende, al secondo si spegne. Per prevedere lo stato finale basta contare quante volte cambia stato.',
      'Nella quarta fase ogni [[passo]] mostra che cosa è cambiato. Nel modo «Osserva» si può avanzare, tornare indietro o avviare la riproduzione automatica. Nel modo «Guidato» alcune domande richiedono una risposta prima di continuare.',
      'Il bilancio riassume la regola e propone esercizi. Dopo un’esecuzione completa mostra anche il confronto fra previsione ed esito. Gli esercizi a risposta scritta offrono tre indizi e uno svolgimento.'
    ]
  },
  esperimento: {
    faremo: [
      'All’inizio le tre lampade sono spente. Ogni comando agisce su una sola lampada. Se è spenta si accende. Se è accesa si spegne.',
      'Per la previsione si consideri il numero di comandi indicato nella domanda. Nella fase 4 si potrà modificare il numero di comandi e formulare una nuova previsione.'
    ],
    vedrai: [
      ['idea', 'Le tre lampade', 'Accanto al numero di ogni lampada si legge il suo stato, «accesa» o «spenta».'],
      ['richiami', 'La sequenza dei comandi', 'Il titolo del passo indica quale comando viene eseguito e su quale lampada agisce.'],
      ['riproduci', 'I pulsanti', 'Nel modo «Osserva», «Passo successivo» avanza di un passo e «Riproduzione» avvia l’avanzamento automatico. La barra permette di scegliere un passo.']
    ]
  },
  lab: {
    titolo: 'Tre lampade e una sequenza di comandi',
    scena: { w: 860, h: 300 },
    atti: ['Preparazione', 'I comandi', 'Bilancio'],
    nota: 'Il numero dei passi dipende dal numero di comandi selezionato: un passo per ogni comando, oltre a quello iniziale e a quello finale.',
    controlli: [{ id: 'n', tipo: 'num', eti: 'Comandi da eseguire', min: 4, max: 8, salti: [1], valore: 5 }],
    previsione: {
      domanda: (p) => 'Vengono eseguiti i primi ' + p.n + ' comandi della sequenza 1, 2, 1, 3, 2, 2, 1, 3. Ogni numero indica la lampada da invertire. Quante lampade risultano accese al termine?',
      opzioni: () => [0, 1, 2, 3]
    },
    confronto: (pred, esito) => 'La previsione indicava ' + pred + (pred === 1 ? ' lampada accesa' : ' lampade accese') + '. ' + (esito === 1 ? 'Alla fine resta accesa una lampada. ' : 'Alla fine restano accese ' + esito + ' lampade. ') + (pred === esito ? 'La previsione coincide con l’esito.' : 'Una lampada invertita un numero pari di volte ritorna spenta: occorre contare le occorrenze di ciascun numero nella sequenza.'),
    costruisci(p) {
      const el = SL.el, SEQ = [1, 2, 1, 3, 2, 2, 1, 3].slice(0, p.n), passi = [];
      const on = [false, false, false];
      const quadro = (k) => {
        const els = [];
        on.forEach((a, j) => els.push(el.box('L' + j, 150 + j * 200, 14, 160, 110, 'lampada ' + (j + 1), a ? 'accesa' : 'spenta', k >= 0 && SEQ[k] === j + 1 ? (a ? 'on' : 'att') : a ? 'on' : 'off', { sim: 'idea', simL: 50 })));
        els.push(el.nota('tc', 38, 150, 'ELENCO DEI COMANDI', 'mono'));
        SEQ.forEach((c, j) => els.push(el.box('c' + j, 38 + j * 98, 180, 94, 64, 'comando ' + (j + 1), 'inverti ' + c, j === k ? 'att' : j < k ? 'on' : '', { cls: 'stretta' })));
        return els;
      };
      const accese = () => on.filter(Boolean).length;
      const hud = (k) => [['Comando', k == null ? '·' : (k + 1) + ' di ' + SEQ.length, 'a'], ['Lampade accese', accese(), 'c']];
      passi.push({ atto: 0, titolo: 'Stato iniziale', hud: hud(null), els: quadro(-1),
        testo: 'Le tre lampade sono spente. Nel modo «Osserva» si può eseguire il primo comando con «Passo successivo». Nel modo «Guidato» occorre prima rispondere alla domanda.' });
      SEQ.forEach((c, k) => {
        const prima = on[c - 1];
        const chiedi = { d: 'Il prossimo comando inverte la lampada ' + c + ', che ora è ' + (prima ? 'accesa' : 'spenta') + '. In quale stato si troverà dopo il comando?', o: ['accesa', 'spenta'], g: prima ? 1 : 0, no: 'Il comando inverte lo stato: una lampada ' + (prima ? 'accesa si spegne.' : 'spenta si accende.') };
        if (passi.length) passi[passi.length - 1].chiedi = chiedi;
        on[c - 1] = !prima;
        passi.push({ atto: 1, titolo: 'Comando ' + (k + 1) + ': inversione della lampada ' + c, calc: 'lampada ' + c + ': ' + (prima ? 'accesa → spenta' : 'spenta → accesa'), hud: hud(k), els: quadro(k),
          testo: 'La lampada ' + c + ' era ' + (prima ? 'accesa e si spegne' : 'spenta e si accende') + '. ' + (accese() === 1 ? 'Ora è accesa una sola lampada.' : 'Lampade accese in totale: ' + accese() + '.') + (k === 1 ? ' «Passo precedente» consente di tornare indietro in qualsiasi momento.' : k === 2 ? ' Nel modo «Osserva» la barra permette di raggiungere direttamente un altro passo.' : '') });
      });
      passi.push({ atto: 2, titolo: 'Sequenza terminata', calc: 'lampade accese = ' + accese(), hud: hud(null), els: quadro(SEQ.length),
        testo: 'Tutti i comandi sono stati eseguiti. Sotto la scena compare il confronto fra la previsione e l’esito. Modificando il numero di comandi, in alto, l’esperimento si ripete su un caso diverso.' });
      return { passi, esito: accese() };
    }
  },
  bilancio: {
    regola: [
      'La terza fase richiede una previsione. Nella quarta si può seguire ogni comando e nella quinta si ritrovano il risultato e gli esercizi.',
      'Per spiegare una differenza fra previsione ed esito si può tornare al primo comando che ha prodotto un effetto inatteso.'
    ],
    errori: [
      ['Formulare la previsione a caso.', 'Per controllare la previsione si può annotare lo stato di ciascuna lampada dopo ogni comando.'],
      ['Osservare la scena senza leggere la descrizione.', 'Ogni passo motiva il cambiamento avvenuto sulla scena.'],
      ['Limitarsi al caso proposto.', 'Dopo cinque comandi resta accesa una lampada. Si può prevedere che cosa accadrà aggiungendo il sesto comando, poi verificarlo.']
    ],
    saFare: ['Passare da una fase all’altra mediante la barra posta sotto il titolo.', 'Formulare una previsione e confrontarla con l’esito.', 'Impiegare i modi «Osserva» e «Guidato», e modificare i dati di un esperimento.'],
    esercizi: [
      { d: 'Esercizio dimostrativo sul funzionamento della correzione: quanto vale 6 + 7? Prima della risposta corretta è utile inserire 67 oppure 42, e leggere i commenti.', segnaposto: 'Un numero', giuste: ['13'],
        ok: 'La somma è 13. Aggiungendo prima 4 a 6 si ottiene 10. Rimane da aggiungere 3.',
        diagnosi: [
          { se: ['67'], msg: 'Si ottiene 67 scrivendo le due cifre una accanto all’altra. Il segno + richiede di sommare i due numeri.' },
          { se: ['42'], msg: '42 è il prodotto di 6 e 7. Qui è richiesta la somma.' },
          { se: ['1'], msg: '1 è la differenza fra 7 e 6. Qui è richiesta la somma.' }
        ],
        altro: 'Partendo da 6, si avanzi di sette unità. Il primo numero che si incontra è 7.',
        indizi: ['Si può scomporre 7 in due parti e usare la prima per portare 6 a 10.', 'Per passare da 6 a 10 occorre 4. Si può scrivere 7 come 4 + 3.', 'Dopo 6 + 4 rimane da calcolare 10 + 3.'],
        svolgimento: ['6 + 7 = 13.', 'Lo svolgimento è disponibile dopo due tentativi oppure appena si dà la risposta corretta.'] },
      { d: 'Secondo esercizio dimostrativo, a scelta. Una lampada spenta riceve tre volte di seguito il comando che ne inverte lo stato. In quale stato si trova al termine?', guida: 'Si scelga la risposta. Ogni opzione dispone di un proprio commento.', o: [
        { t: 'Accesa', ok: true, fb: 'Dopo la prima inversione è accesa, dopo la seconda è spenta, dopo la terza è di nuovo accesa.' },
        { t: 'Spenta', fb: 'Sarebbe spenta dopo due inversioni. La terza la riaccende.' },
        { t: 'Dipende dalle altre lampade', fb: 'Ogni comando agisce su una sola lampada, senza effetti sulle altre.' }] }
    ]
  }
});
