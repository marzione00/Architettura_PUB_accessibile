'use strict';
SL.registra('3.2.5', {
  titolo: 'Dallo stato memorizzato alle macchine a stati',
  obiettivo: 'Obiettivo: ricavare dal credito e dalla moneta i segnali di uscita e il credito successivo, distinguendo il calcolo della rete dal caricamento del registro.',
  concetti: [['register', 'Conservare soltanto l’informazione necessaria'], ['tabella', 'Una regola per ogni caso'], ['riproduci', 'Un passo a ogni fronte']],
  filigrana: ['riproduci', 'register', 'tabella'],
  richiami: {
    carte: [
      { sim: 'register', da: 'Dall’unità 3.2.1', t: 'Stato e retroazione', d: 'Un registro conserva una parola, e l’uscita riportata all’ingresso consente di riscriverla o di modificarla.' },
      { sim: 'tabella', da: 'Dall’unità 3.1.1', t: 'Dalla specifica alla tabella', d: 'Una richiesta a parole si traduce elencando tutti i casi, con l’uscita richiesta per ciascuno.' },
      { sim: 'clock', da: 'Dall’unità 3.2.4', t: 'Il modello sincrono', d: 'Lo stato cambia soltanto ai fronti. Fra un fronte e il successivo la logica combinatoria prepara i valori nuovi.' }
    ],
    domanda: { d: 'Prima di proseguire: un distributore consegna il prodotto quando il credito raggiunge esattamente 3 unità. Ha già ricevuto 2 unità, e riceve una moneta da 1. Quale azione deve compiere?', o: [
      { t: 'Consegnare il prodotto', ok: true, fb: 'Due più uno dà tre, il prezzo esatto.' },
      { t: 'Attendere altre monete', fb: 'Il totale versato raggiunge 3 unità, cioè il prezzo.' },
      { t: 'Restituire la moneta', fb: 'Con questa moneta il credito raggiunge il prezzo esatto.' }
    ] }
  },
  idea: {
    titolo: 'Conservare soltanto l’informazione necessaria',
    termini: ['macchina a stati', 'transizione'],
    testo: [
      'Un distributore vende un prodotto a 3 unità. Con una moneta da 2 oppure con due monete da 1 si raggiunge lo stesso credito. In entrambi i casi, alla successiva moneta da 1 il distributore consegna il prodotto. Per decidere come reagire ai prossimi ingressi basta conservare il credito accumulato.',
      'Il distributore è una [[macchina a stati]] con tre stati, corrispondenti ai crediti 0, 1 e 2. Il registro contiene il credito corrente. Durante il ciclo una rete combinatoria usa quel credito e l’ingresso per calcolare il credito successivo e i segnali Consegna e Restituisce. Alla salita del clock il registro acquisisce il nuovo credito e il distributore esegue l’azione indicata. Questa [[transizione]] può anche lasciare invariato il credito.',
      'L’ingresso 0 indica che manca la moneta. Gli ingressi 1 e 2 indicano il valore della moneta ricevuta. Se la somma è inferiore a 3, diventa il credito successivo. Con 3 esatti il distributore consegna il prodotto e azzera il credito. Se la somma supera 3, restituisce per intero l’ultima moneta e conserva il credito precedente.',
      { fig: 'scena', w: 720, h: 198, titolo: 'Le nove transizioni del distributore', nota: 'La riga indica il credito corrente, la colonna l’ingresso. Ogni casella riporta l’azione e il credito dopo il fronte. Con ingresso 0 entrambe le uscite valgono 0.', els: [
        SL.el.nota('h0', 136, 0, 'NESSUNA', 'mono'), SL.el.nota('h1', 308, 0, 'MONETA DA 1', 'mono'), SL.el.nota('h2', 526, 0, 'MONETA DA 2', 'mono'),
        ...[0, 1, 2].flatMap(q => {
          const y = 28 + q * 56;
          return [
            SL.el.nota('s' + q, 4, y + 14, 'credito ' + q, 'mono'),
            SL.el.box('z' + q, 104, y, 150, 48, null, 'resta a ' + q, '', { cls: 'stretta' }),
            SL.el.box('a' + q, 262, y, 208, 48, null, ['sale a 1', 'sale a 2', 'consegna, credito 0'][q], q === 2 ? 'on' : '', { cls: 'stretta' }),
            SL.el.box('b' + q, 478, y, 238, 48, null, ['sale a 2', 'consegna, credito 0', 'restituisce, credito 2'][q], q === 2 ? 'att' : q === 1 ? 'on' : '', { cls: 'stretta' })
          ];
        })
      ] },
      'Per il registro di stato bastano due bit. I codici 00, 01 e 10 rappresentano i crediti 0, 1 e 2. Se il registro parte da uno di questi valori, le nove transizioni della tabella lo mantengono fra i tre codici ammessi. Il codice 11 rimane inutilizzato.',
      'Nel circuito dell’unità 3.2.1 la retroazione riporta il dato memorizzato al multiplexer. Qui riporta il credito alla rete che calcola la transizione. Anche il processore dei prossimi capitoli usa lo stato corrente, che comprende fra l’altro i registri, i flag e l’indirizzo dell’istruzione da eseguire, per preparare gli aggiornamenti successivi.'
    ]
  },
  esperimento: {
    faremo: [
      'In tre cicli il distributore riceve tre ingressi. I controlli fissano il credito iniziale e, per ogni ciclo, il valore della moneta oppure 0 se manca la moneta. I conteggi dei prodotti consegnati e delle monete restituite servono a riepilogare la prova e restano esterni al circuito.',
      'A partire da credito 0 si confrontino le sequenze 2, 2, 1 e 2, 1, 2. Il valore complessivo delle monete è lo stesso. Per spiegare la differenza di credito finale occorre individuare il ciclo in cui il distributore restituisce una moneta.'
    ],
    vedrai: [
      ['register', 'Gli stati', 'In alto a sinistra: i tre crediti possibili, con lo stato attuale in evidenza.'],
      ['input', 'Gli ingressi', 'In alto a destra: i tre ingressi. Lo zero indica un ciclo senza moneta.'],
      ['tabella', 'La rete e le uscite', 'In basso: la somma, lo stato successivo e i segnali Consegna e Restituisce.']
    ]
  },
  lab: {
    titolo: 'Tre cicli del distributore',
    scena: { w: 860, h: 300 },
    atti: ['Lo stato iniziale', 'Il primo ingresso', 'Il secondo ingresso', 'Il terzo ingresso', 'Il bilancio'],
    controlli: [
      { id: 'q', tipo: 'scelta', eti: 'Credito di partenza', opzioni: [[0, '0'], [1, '1'], [2, '2']], valore: 0 },
      { id: 'm0', tipo: 'scelta', eti: 'Primo ingresso', opzioni: [[0, 'nessuna moneta'], [1, 'moneta da 1'], [2, 'moneta da 2']], valore: 2 },
      { id: 'm1', tipo: 'scelta', eti: 'Secondo ingresso', opzioni: [[0, 'nessuna moneta'], [1, 'moneta da 1'], [2, 'moneta da 2']], valore: 2 },
      { id: 'm2', tipo: 'scelta', eti: 'Terzo ingresso', opzioni: [[0, 'nessuna moneta'], [1, 'moneta da 1'], [2, 'moneta da 2']], valore: 1 }
    ],
    nota: 'Tra il passo iniziale e il bilancio si alternano calcolo e salita del clock. Al fronte la scena conserva i segnali appena campionati e mostra il credito aggiornato.',
    previsione: {
      domanda: (p) => 'Con 3 unità esatte il distributore consegna un prodotto e azzera il credito. Se il totale supera 3 restituisce l’ultima moneta. Il distributore parte con credito ' + p.q + ' e riceve nell’ordine: ' + [p.m0, p.m1, p.m2].map(SL.unita325.NOME).join(', ') + '. Qual è il credito finale?',
      opzioni: () => [[0, 'Credito 0'], [1, 'Credito 1'], [2, 'Credito 2']]
    },
    confronto: (pred, esito, p) => { const U = SL.unita325, t = U.traccia(p); return 'La previsione indicava credito ' + pred + '. Il credito finale del distributore è ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'I crediti dopo i tre ingressi sono ' + t.map((x) => x.dopo).join(', ') + '. ' + (t.some((x) => x.rest) ? 'Una moneta che porterebbe il totale oltre 3 è restituita, e il credito resta invariato.' : t.some((x) => x.eroga) ? 'Quando il totale raggiunge 3 il prodotto è consegnato e il credito torna a 0.' : 'Il totale è rimasto sempre sotto 3.')); },
    costruisci(p) {
      const el = SL.el, U = SL.unita325, passi = [], M = [p.m0, p.m1, p.m2], T = U.traccia(p), ORD = ['primo', 'secondo', 'terzo'];
      const st = { q: p.q, k: -1, calc: null, erog: 0, rest: 0, ck: 'basso' };
      const quadro = (o) => {
        const c = st.calc, els = [el.nota('t1', 40, 0, 'STATO ATTUALE', 'mono'), el.nota('t2', 560, 0, 'INGRESSI', 'mono')];
        [0, 1, 2].forEach((k) => els.push(el.box('s' + k, 40 + k * 160, 26, 146, 60, 'stato', 'credito ' + k, st.q === k ? 'att' : c && c.dopo === k ? 'on' : '', { cls: 'stretta' })));
        M.forEach((m, k) => els.push(el.cella('m' + k, 560 + k * 96, 50, 84, 44, String(m), k === st.k ? 'att' : k < st.k ? 'off' : m ? 'on' : 'zero', { piccola: true, so: ORD[k] })));
        els.push(el.box('b1', 40, 112, 206, 72, o.fronte ? 'somma al fronte' : 'credito + moneta', c ? c.prima + ' + ' + c.m + ' = ' + (c.prima + c.m) : '·', o.logica ? 'att' : c ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 258, 112, 206, 72, o.fronte ? 'stato acquisito' : 'stato successivo', c ? 'credito ' + c.dopo : '·', o.logica ? 'att' : c ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 476, 112, 180, 72, 'Consegna', c ? String(c.eroga) : '·', c && c.eroga ? 'att' : c ? '' : 'off', { cls: 'stretta' }),
          el.box('b4', 668, 112, 176, 72, 'Restituisce', c ? String(c.rest) : '·', c && c.rest ? 'att' : c ? '' : 'off', { cls: 'stretta' }),
          el.box('r', 40, 210, 206, 72, 'registro di stato', 'credito ' + st.q, o.fronte ? 'att' : 'on', { cls: 'stretta' }),
          el.box('ck', 258, 210, 206, 72, 'clock', st.ck, o.fronte ? 'att' : '', { cls: 'stretta' }),
          el.box('n1', 476, 210, 180, 72, 'prodotti consegnati', String(st.erog), o.fronte && c && c.eroga ? 'att' : st.erog ? 'on' : '', { cls: 'stretta' }),
          el.box('n2', 668, 210, 176, 72, 'monete restituite', String(st.rest), o.fronte && c && c.rest ? 'att' : st.rest ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Credito', String(st.q), 'a'], ['Ingresso', st.k < 0 || st.k >= M.length ? '·' : M[st.k] ? 'moneta da ' + M[st.k] : 'nessuna'], ['Consegnati', String(st.erog), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const OPZ = ['Attesa senza moneta', 'Aumento del credito', 'Consegna del prodotto', 'Restituzione della moneta'];
      const domanda = (k, q) => ({ d: 'Il credito è ' + q + '. Al ' + ORD[k] + ' ingresso ' + (M[k] ? 'arriva una moneta da ' + M[k] : 'manca la moneta') + '. Quale azione compie il distributore?', o: OPZ, g: M[k] === 0 ? 0 : q + M[k] < 3 ? 1 : q + M[k] === 3 ? 2 : 3, no: M[k] === 0 ? 'Senza moneta il distributore attende e conserva il credito.' : 'La somma è ' + q + ' + ' + M[k] + ' = ' + (q + M[k]) + '. Sotto 3 il credito aumenta, a 3 il prodotto viene consegnato e oltre 3 il distributore restituisce la moneta.' });

      P({}, 0, 'Lo stato di partenza', 'Il registro di stato contiene credito ' + p.q + '. Il prodotto costa 3 unità. Gli ingressi si presenteranno uno per ciclo: ' + M.map(U.NOME).join(', ') + '.', { chiedi: domanda(0, p.q) });
      T.forEach((c, k) => {
        st.k = k; st.calc = c; st.ck = 'basso';
        P({ logica: true }, k + 1, 'Il calcolo prima del fronte', 'Al ' + ORD[k] + ' ingresso ' + (c.m ? 'arriva una moneta da ' + c.m : 'manca la moneta') + '. Il registro contiene ancora ' + c.prima + '. ' + (c.m === 0 ? 'Il credito successivo resta ' + c.dopo + ' ed entrambe le uscite valgono 0.' : c.eroga ? 'Il totale raggiunge 3. La rete porta Consegna a 1 e prepara il credito 0.' : c.rest ? 'Il totale di 4 supera il prezzo. La rete porta Restituisce a 1 e prepara di nuovo il credito 2.' : 'Il totale è inferiore a 3. Il credito successivo è ' + c.dopo + ' ed entrambe le uscite valgono 0.'),
          { calc: c.prima + ' + ' + c.m + ' = ' + (c.prima + c.m) + ' → credito ' + c.dopo });
        st.q = c.dopo; st.erog += c.eroga; st.rest += c.rest; st.ck = 'sale ↑';
        P({ fronte: true }, k + 1, c.prima === c.dopo ? 'Al fronte lo stato resta invariato' : 'Al fronte lo stato cambia', 'Alla salita del clock ' + (c.eroga ? 'il distributore consegna il prodotto e azzera il credito.' : c.rest ? 'il distributore restituisce la moneta da 2. Il registro conserva il credito di 2 unità.' : c.m ? 'il registro carica ' + c.dopo + ' al posto di ' + c.prima + '. Il distributore trattiene la moneta.' : 'il registro acquisisce di nuovo ' + c.prima + '. Il distributore resta in attesa.'),
          { calc: 'credito ' + c.prima + ' → credito ' + c.dopo, chiedi: k < 2 ? domanda(k + 1, c.dopo) : null });
        if (!passi[passi.length - 1].chiedi) delete passi[passi.length - 1].chiedi;
      });
      st.ck = 'alto'; st.calc = null; st.k = 3;
      P({}, 4, 'Tre ingressi, tre transizioni', 'Il distributore ha consegnato ' + st.erog + (st.erog === 1 ? ' prodotto' : ' prodotti') + ', ha restituito ' + st.rest + (st.rest === 1 ? ' moneta' : ' monete') + ' e conserva credito ' + st.q + '. La prossima azione dipenderà da questo credito e dal prossimo ingresso. I conteggi del bilancio non entrano nel calcolo.',
        { calc: 'stato finale: credito ' + st.q, esito: ['credito ' + st.q, 'si'] });
      return { passi, esito: st.q };
    }
  },
  bilancio: {
    regola: [
      'Nel distributore la rete combinatoria calcola il credito successivo e le uscite usando il credito corrente e l’ingresso. Il registro acquisisce il credito successivo al fronte di salita.',
      'Il credito può restare invariato sia quando manca la moneta sia quando il distributore la restituisce. Solo nel secondo caso il segnale Restituisce vale 1.'
    ],
    errori: [
      ['Conservare più informazione del necessario.', 'Dopo due sequenze che hanno lasciato lo stesso credito, a parità di ingressi futuri si ottengono le stesse azioni. L’ordine delle monete può però cambiare il credito raggiunto.'],
      ['Determinare l’uscita sulla base del solo ingresso.', 'Una moneta da 2 produce l’aumento del credito, la consegna del prodotto oppure la restituzione, secondo lo stato in cui la macchina si trova.'],
      ['Modificare lo stato a metà ciclo.', 'Lo stato cambia soltanto al fronte. Nel resto del ciclo la rete combinatoria prepara lo stato successivo.']
    ],
    saFare: ['Individuare l’informazione che una macchina deve conservare e il numero di stati necessari.', 'Seguire una sequenza di ingressi, una transizione per fronte.', 'Riconoscere in una macchina a stati il registro e la rete combinatoria.'],
    esercizi: [
      { d: 'Il prodotto costa 3 unità. Con una somma superiore al prezzo il distributore restituisce l’ultima moneta. Con credito iniziale 0 riceve nell’ordine le monete da 2, 2, 1 e 1. Qual è il credito finale?', segnaposto: 'Un numero', giuste: ['1', 'uno'],
        ok: 'I crediti successivi sono 2, ancora 2 poiché la seconda moneta è restituita, 0 dopo la consegna, e infine 1.',
        diagnosi: [
          { se: ['0', 'zero'], msg: 'La seconda moneta da 2 viene restituita. Delle sei unità introdotte ne restano quattro, sufficienti per un solo prodotto.' },
          { se: ['2', 'due'], msg: 'Dopo la terza moneta il totale vale 3: il prodotto è consegnato e il credito torna a 0. Resta da considerare la quarta moneta.' },
          { se: ['3', 'tre'], msg: 'Il credito conservato vale al massimo 2. Quando il totale raggiunge 3 il prodotto è consegnato e il credito torna a 0.' }
        ],
        altro: 'Per ogni moneta si annoti il credito dopo l’eventuale consegna o restituzione.',
        indizi: ['Dopo la prima moneta il credito è 2.', 'La seconda moneta porterebbe a 4: è restituita, e il credito resta 2.', 'La terza porta a 3: consegna, credito 0. Segue l’ultima moneta.'],
        svolgimento: ['0 + 2 = 2: credito 2.', '2 + 2 = 4: moneta restituita, credito 2.', '2 + 1 = 3: consegna, credito 0. Poi 0 + 1 = 1: credito 1.'] },
      { d: 'Una macchina a stati ha tre stati. Quanti flip-flop occorrono, al minimo, per il suo registro di stato?', guida: 'Si scelga la risposta.', o: [
        { t: '2', ok: true, fb: 'Due bit formano quattro combinazioni, sufficienti per tre stati.' },
        { t: '3', fb: 'Con un flip-flop per stato si userebbero tre bit. La codifica 00, 01, 10 ne richiede solo due.' },
        { t: '1', fb: 'Un solo bit distingue due stati, e in questo caso gli stati sono tre.' }] }
    ]
  }
});
SL.unita325 = {
  NOME: (m) => (m ? 'moneta da ' + m : 'nessuna moneta'),
  // Le tre transizioni: credito prima, moneta, credito dopo, uscite.
  traccia: (p) => { let q = p.q; return [p.m0, p.m1, p.m2].map((m) => { const tot = q + m, prima = q, eroga = m > 0 && tot === 3 ? 1 : 0, rest = tot > 3 ? 1 : 0; q = eroga ? 0 : rest ? q : tot; return { prima, m, dopo: q, eroga, rest }; }); }
};
