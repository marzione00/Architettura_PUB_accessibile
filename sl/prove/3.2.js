'use strict';
/* Prova del capitolo 3.2: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const PS = (v) => I(v).concat([v + 'ps']);

  SL.registraProva('3.2', { domande: [
    // 3.2.1 · un registro con il comando Carica, per tre fronti
    (r) => {
      const v = r.mescola([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, 4), q0 = v[0], d = v.slice(1), e = r.scegli([[0, 1, 0], [1, 0, 0], [1, 1, 0], [0, 1, 1], [1, 0, 1], [0, 0, 1], [0, 0, 0], [1, 1, 1]]);
      let q = q0; const storia = []; d.forEach((x, k) => { if (e[k]) q = x; storia.push(q); });
      const giuste = I(q), primo = e.indexOf(1);
      return { u: '3.2.1', d: 'Un registro contiene ' + q0 + '. A tre fronti di salita consecutivi il bus D porta ' + d[0] + ', ' + d[1] + ' e ' + d[2] + ', e il comando Carica vale ' + e[0] + ', ' + e[1] + ' e ' + e[2] + '. Che cosa contiene il registro dopo il terzo fronte?', segnaposto: 'Un numero', giuste,
        ok: 'I valori del registro dopo ciascuna salita sono ' + storia.join(', ') + '. A ogni fronte con Carica = 0 riscrive il proprio contenuto.',
        diagnosi: DIAG(giuste, [
          { se: I(d[2]), msg: 'Al terzo fronte Carica vale 0: il registro riscrive il proprio contenuto e ignora il bus.' },
          { se: I(q0), msg: 'In almeno un ciclo il comando Carica aveva valore 1. Il dato sul bus ha sostituito il valore iniziale.' },
          primo >= 0 ? { se: I(d[primo]), msg: 'Questo è il primo valore caricato. Un fronte successivo con Carica = 1 lo ha sostituito.' } : null,
          { se: I(d[0]), msg: 'Al primo fronte Carica vale ' + e[0] + (e[0] ? '. Una delle salite successive ha caricato un altro dato.' : ', quindi il valore sul bus è ignorato.') }
        ]),
        altro: 'Si cerchi l’ultima salita con Carica = 1. Se Carica resta sempre a 0, il registro mantiene la parola iniziale.',
        indizi: d.map((x, k) => (k === 0 ? 'Primo' : k === 1 ? 'Secondo' : 'Terzo') + ' fronte, Carica = ' + e[k] + ': il registro ' + (e[k] ? 'copia il bus, che porta ' + x + '.' : 'mantiene il dato precedente.')),
        svolgimento: storia.map((x, k) => 'Dopo il ' + (k === 0 ? 'primo' : k === 1 ? 'secondo' : 'terzo') + ' fronte: ' + x + '.') };
    },
    // 3.2.2 · latch e flip-flop davanti allo stesso dato, oppure una sequenza su un latch SR
    (r) => {
      if (r.int(0, 1) === 0) {
        const q = r.int(0, 1), d = r.int(0, 1), e = r.int(0, 2) > 0 ? 1 - d : d, giusta = e + ',' + d;
        const T = (k) => 'Latch ' + k[0] + ', flip-flop ' + k[2];
        const fb = (k) => (k === giusta ? 'Il flip-flop ha catturato ' + d + ' al fronte. Il latch, aperto per tutto il livello alto, mostra l’ultimo valore di D, che è ' + e + '.' : Number(k[2]) !== d ? 'Il flip-flop cattura D al fronte, quando vale ' + d + ', e poi lo ignora fino al fronte successivo.' : 'Il latch resta aperto per tutto il livello alto, quindi mostra l’ultimo valore di D, che è ' + e + '.');
        return { u: '3.2.2', d: 'Il clock abilita un latch D a livello alto e comanda un flip-flop D in salita. Le due celle ricevono lo stesso dato D e contengono inizialmente ' + q + '. Al fronte di salita D vale ' + d + '. Mentre il clock è ancora alto, D ' + (e === d ? 'resta a ' + d : 'passa a ' + e) + '. A segnali stabili, prima della discesa del clock, quanto valgono le due uscite?', guida: 'Si scelga la risposta.',
          o: ['0,0', '0,1', '1,0', '1,1'].map((k) => (k === giusta ? { t: T(k), ok: true, fb: fb(k) } : { t: T(k), fb: fb(k) })) };
      }
      const q0 = r.int(0, 1), seq = [r.scegli(['S', 'R']), r.scegli(['S', 'R']), r.scegli(['S', 'R'])].slice(0, r.int(2, 3)), q = seq[seq.length - 1] === 'S' ? 1 : 0, giuste = [String(q)];
      return { u: '3.2.2', d: 'Un latch SR a due NOR parte da Q = ' + q0 + '. Riceve nell’ordine impulsi su ' + seq.join(', ') + '. Durante ogni impulso l’altro ingresso resta a 0. Dopo ciascun impulso gli ingressi tornano entrambi a 0. Ogni fase dura fino all’assestamento delle uscite. Quanto vale Q al termine?', segnaposto: '0 oppure 1', giuste,
        ok: 'È determinante l’ultimo impulso: un 1 su ' + seq[seq.length - 1] + ' porta Q a ' + q + ', e con gli ingressi di nuovo a 0 il latch conserva quel valore.',
        diagnosi: [{ se: [String(1 - q)], msg: 'Un 1 su S porta Q a 1, un 1 su R lo porta a 0. Dopo l’ultimo impulso, che è su ' + seq[seq.length - 1] + ', il latch mantiene Q = ' + q + '.' }],
        altro: 'La risposta è un solo bit. Si seguano gli impulsi nell’ordine: S porta Q a 1, R lo porta a 0.',
        indizi: ['Un 1 su S porta Q a 1.', 'Un 1 su R porta Q a 0.', 'L’ultimo impulso è su ' + seq[seq.length - 1] + '.'],
        svolgimento: seq.map((x, k) => 'Impulso ' + (k + 1) + ' su ' + x + ': Q = ' + (x === 'S' ? 1 : 0) + '.').concat(['Con S e R a 0 il valore è conservato: Q = ' + q + '.']) };
    },
    // 3.2.3 · una lettura dal banco, prima o dopo una scrittura
    (r) => {
      const R = r.mescola([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]).slice(0, 5), v = R[4], a = r.int(0, 3), w = r.int(0, 2) > 0 ? a : r.int(0, 3), en = r.int(0, 3) > 0 ? 1 : 0, quando = r.scegli(['prima', 'dopo']), qf = quando === 'prima' ? 'subito prima della salita del clock' : 'dopo la salita del clock, a segnali stabili';
      const giusto = quando === 'dopo' && en && w === a ? v : R[a], giuste = I(giusto);
      return { u: '3.2.3', d: 'Un banco con letture combinatorie e scrittura alla salita del clock contiene R0 = ' + R[0] + ', R1 = ' + R[1] + ', R2 = ' + R[2] + ' e R3 = ' + R[3] + '. La porta A legge R' + a + '. La porta di scrittura presenta ' + v + ' a R' + w + ' con l’abilitazione a ' + en + '. Che cosa mostra la porta A ' + qf + '?', segnaposto: 'Un numero', giuste,
        ok: quando === 'prima' ? 'Prima del fronte nessun registro è cambiato, e la porta mostra il contenuto di R' + a + '.' : !en ? 'Con l’abilitazione a 0 nessun registro carica, e R' + a + ' contiene la parola precedente.' : w === a ? 'Al fronte R' + a + ' ha caricato ' + v + ', e la porta che lo legge mostra la parola nuova.' : 'La scrittura ha modificato R' + w + '. La porta A legge R' + a + ', che è rimasto invariato.',
        diagnosi: DIAG(giuste, [
          { se: I(v), msg: !en ? 'L’abilitazione vale 0. Nessun registro acquisisce il dato di scrittura.' : w !== a ? 'La scrittura riguarda R' + w + ' e la porta A legge R' + a + '.' : 'Il dato di scrittura entra in R' + w + ' soltanto alla salita del clock. Prima della salita la porta mostra ancora ' + R[a] + '.' },
          { se: I(R[a]), msg: 'Questa è la parola che R' + a + ' conteneva prima del fronte. La scrittura, abilitata, lo ha appena modificato.' },
          { se: I(R[w]), msg: 'Questo è il contenuto iniziale di R' + w + ', il registro indicato dalla scrittura. La porta A legge R' + a + '.' },
          { se: I(a), msg: 'Questo è l’indirizzo. La porta mostra la parola contenuta nel registro con quel numero.' }
        ]),
        altro: 'La porta A legge R' + a + '. Il dato nuovo è visibile solo se la scrittura è abilitata, la destinazione è R' + a + ' e la lettura avviene a uscite stabili dopo il fronte.',
        indizi: ['Il valore iniziale di R' + a + ' è ' + R[a] + '.', en ? 'La scrittura è abilitata e riguarda R' + w + '.' : 'Il segnale di abilitazione vale 0 e impedisce la scrittura.', quando === 'prima' ? 'La lettura precede la salita del clock.' : en && w === a ? 'La lettura segue la scrittura sullo stesso registro.' : 'Il registro letto resta invariato.'],
        svolgimento: ['Inizialmente R' + a + ' contiene ' + R[a] + '.', en ? 'Alla salita R' + w + ' acquisisce ' + v + '.' : 'Alla salita tutti i registri mantengono il proprio valore.', 'La porta A mostra ' + giusto + ' ' + qf + '.'] };
    },
    // 3.2.4 · il periodo minimo, oppure il margine di hold
    (r) => {
      if (r.int(0, 1) === 0) {
        const tq = 5 * r.int(3, 8), cr = 5 * r.int(12, 40), su = 5 * r.int(2, 5), giusto = tq + cr + su, giuste = PS(giusto);
        return { u: '3.2.4', d: 'Un registro mostra la parola nuova entro ' + tq + ' ps dal fronte. La logica ha un cammino critico di ' + cr + ' ps, e il registro di arrivo richiede un setup di ' + su + ' ps. Con fronti simultanei ai due registri, quale periodo minimo garantisce il setup su questo percorso, in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste,
          ok: 'Il periodo deve coprire i tre tempi in successione: ' + tq + ' + ' + cr + ' + ' + su + ' = ' + giusto + ' ps.',
          diagnosi: DIAG(giuste, [
            { se: I(tq + cr), msg: 'Manca il tempo di setup: il dato deve essere stabile ' + su + ' ps prima del fronte.' },
            { se: I(cr + su), msg: 'Manca il ritardo di uscita del registro di partenza, ' + tq + ' ps.' },
            { se: I(cr), msg: 'Questo è il solo cammino critico della logica. Vanno aggiunti l’uscita del registro e il setup.' }
          ]),
          altro: 'Al ritardo massimo del registro si aggiungano quello della logica e il tempo di setup.',
          indizi: ['Il ritardo massimo del registro vale ' + tq + ' ps.', 'Il ritardo massimo della logica vale ' + cr + ' ps.', 'Il dato deve arrivare ' + su + ' ps prima del fronte successivo.'],
          svolgimento: ['Uscita del registro: ' + tq + ' ps.', 'Cammino critico: ' + cr + ' ps. Setup: ' + su + ' ps.', 'Periodo minimo: ' + giusto + ' ps.'] };
      }
      const tq = r.int(6, 15), lm = r.int(2, 14), h = r.int(12, 22), arrivo = tq + lm, giusto = arrivo - h, giuste = I(giusto).concat(I(giusto).map((x) => x + 'ps'));
      return { u: '3.2.4', d: 'I due registri ricevono il fronte nello stesso istante. Il ritardo minimo dal clock a Q vale ' + tq + ' ps e quello della logica vale ' + lm + ' ps. Il registro di arrivo richiede un hold di ' + h + ' ps. Quanto vale il margine di hold, cioè il ritardo minimo complessivo meno il tempo di hold? Si risponda in picosecondi, con il segno meno se il margine è negativo.', segnaposto: 'Un numero di picosecondi', giuste,
        ok: 'La prima variazione è possibile dopo ' + tq + ' + ' + lm + ' = ' + arrivo + ' ps. Il margine è ' + arrivo + ' − ' + h + ' = ' + SL.x86.num(giusto) + ' ps' + (giusto < 0 ? '. L’hold è violato anche se si allunga il periodo.' : giusto === 0 ? '. Il vincolo è rispettato al limite.' : '. Il vincolo è rispettato.'),
        diagnosi: DIAG(giuste, [
          { se: I(arrivo), msg: 'Questo è il ritardo minimo complessivo. Va sottratto il tempo di hold.' },
          giusto !== 0 ? { se: I(-giusto), msg: 'Il segno è invertito: il margine è l’arrivo più precoce meno il tempo di hold.' } : null,
          { se: I(lm - h), msg: 'All’arrivo contribuisce anche l’uscita del registro, ' + tq + ' ps.' },
          { se: I(tq - h), msg: 'All’arrivo contribuisce anche il percorso della logica, ' + lm + ' ps.' }
        ]),
        altro: 'Dalla somma dei due ritardi minimi si sottragga il tempo di hold.',
        indizi: ['Arrivo più precoce: uscita rapida del registro più percorso breve della logica.', tq + ' + ' + lm + ' = ' + arrivo + ' ps.', arrivo + ' − ' + h + '.'],
        svolgimento: ['Arrivo più precoce: ' + tq + ' + ' + lm + ' = ' + arrivo + ' ps.', 'Hold richiesto: ' + h + ' ps.', 'Margine: ' + arrivo + ' − ' + h + ' = ' + SL.x86.num(giusto) + ' ps.'] };
    },
    // 3.2.5 · il distributore dopo quattro monete: credito finale, oppure prodotti consegnati
    (r) => {
      const q0 = r.int(0, 2), m = [r.int(1, 2), r.int(1, 2), r.int(1, 2), r.int(1, 2)], cosa = r.int(0, 1);
      let q = q0, erog = 0, rest = 0; const righe = [], crediti = [];
      m.forEach((x) => { const t = q + x; if (t === 3) { erog++; righe.push(q + ' + ' + x + ' = 3: consegna, credito 0.'); q = 0; } else if (t > 3) { rest++; righe.push(q + ' + ' + x + ' = ' + t + ': moneta restituita, credito ' + q + '.'); } else { righe.push(q + ' + ' + x + ' = ' + t + ': credito ' + t + '.'); q = t; } crediti.push(q); });
      const giusto = cosa ? erog : q, giuste = I(giusto), tot = q0 + m[0] + m[1] + m[2] + m[3];
      return { u: '3.2.5', d: 'Con 3 unità esatte il distributore consegna il prodotto e azzera il credito. Se la somma supera 3, restituisce l’ultima moneta e conserva il credito precedente. Il distributore parte con credito ' + q0 + ' e riceve nell’ordine le monete da ' + m.join(', ') + '. ' + (cosa ? 'Quanti prodotti consegna?' : 'Qual è il credito finale?'), segnaposto: 'Un numero', giuste,
        ok: 'I crediti dopo ciascuna moneta sono ' + crediti.join(', ') + '. Il distributore ha consegnato ' + erog + (erog === 1 ? ' prodotto' : ' prodotti') + ' e ha restituito ' + rest + (rest === 1 ? ' moneta.' : ' monete.'),
        diagnosi: DIAG(giuste, cosa ? [
          { se: I(Math.floor(tot / 3)), msg: 'Dividere per 3 la somma iniziale di credito e monete includerebbe anche le monete restituite. Ogni consegna richiede un totale esatto di 3.' },
          { se: I(q), msg: 'Questo è il credito finale. La domanda riguarda i prodotti consegnati.' },
          { se: I(erog + 1), msg: 'Il prodotto è consegnato soltanto quando il totale vale 3 esatti.' }
        ] : [
          { se: I(tot % 3), msg: 'Sommando tutte le monete prima di calcolare il resto si conterebbero anche le monete restituite. Quando la somma supera 3 il credito resta invariato.' },
          { se: I(erog), msg: 'Questo è il numero dei prodotti consegnati. La domanda riguarda il credito finale.' },
          { se: I(3), msg: 'Il credito conservato vale al massimo 2. Con 3 esatti il prodotto è consegnato e il credito torna a 0.' }
        ]),
        altro: 'Per ogni moneta si annotino il credito raggiunto e l’eventuale consegna o restituzione.',
        indizi: ['Sotto 3 il credito aumenta.', 'Con 3 esatti il prodotto è consegnato e il credito torna a 0.', 'Oltre 3 la moneta è restituita e il credito resta invariato.'],
        svolgimento: righe.concat([cosa ? 'Prodotti consegnati: ' + erog + '.' : 'Credito finale: ' + q + '.']) };
    }
  ] });
})();
