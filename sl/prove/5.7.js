'use strict';
/* Prova del capitolo 5.7: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };

  SL.registraProva('5.7', { domande: [
    // 5.7.1 · catena o ciclo: processi bloccati, oppure processi del ciclo
    (r) => {
      const n = r.int(3, 5), j = r.int(0, 2) === 0 ? 0 : r.int(1, n - 1), cosa = r.int(0, 1), righe = [];
      for (let i = 1; i <= n; i++) righe.push('P' + i + ' possiede R' + i + (i < n ? ' e richiede R' + (i + 1) : j ? ' e richiede R' + j : ' e dispone di tutte le risorse necessarie'));
      const bloccati = j ? n : 0, ciclo = j ? n - j + 1 : 0, v = cosa === 0 ? bloccati : ciclo, giuste = I(v);
      return { u: '5.7.1', d: 'Ogni risorsa ha una sola istanza esclusiva. Le richieste elencate sono le uniche e bloccano senza scadenza. Chi ottiene quanto gli serve termina e libera le risorse. Non sono previste revoche. ' + righe.join('. ') + '. ' + (cosa === 0 ? 'Quanti processi restano bloccati indefinitamente?' : 'Quanti processi fanno parte di un ciclo?'), segnaposto: 'Un numero', giuste,
        ok: j ? 'La richiesta di P' + n + ' chiude il ciclo su P' + j + '. Del ciclo fanno parte ' + ciclo + ' processi, da P' + j + ' a P' + n + '. ' + (j > 1 ? 'Anche chi precede P' + j + ' dipende dal ciclo, direttamente o lungo la catena. In tutto restano bloccati ' + n + ' processi.' : 'Tutti i processi appartengono al ciclo.') : 'P' + n + ' termina e libera R' + n + '. Anche gli altri processi possono terminare a ritroso fino a P1. Nessuno resta bloccato.',
        diagnosi: DIAG(giuste, cosa === 0 ? [
          j > 1 ? { se: I(ciclo), msg: 'Questi sono i processi del ciclo. Anche un processo esterno che attende una risorsa del ciclo resta bloccato indefinitamente.' } : null,
          !j ? { se: I(n - 1), msg: 'L’attesa di questi processi ha un termine perché P' + n + ' può finire e liberare la propria risorsa.' } : null,
          !j ? { se: I(n), msg: 'P' + n + ' dispone di tutte le risorse necessarie. Al termine, consente agli altri di procedere.' } : { se: I(0), msg: 'Le frecce tornano a un processo già incontrato: è presente un ciclo.' }
        ] : [
          j > 1 ? { se: I(n), msg: 'Questi sono tutti i processi bloccati. Al ciclo appartengono soltanto quelli da P' + j + ' a P' + n + '.' } : null,
          !j ? { se: I(n), msg: 'Le frecce terminano senza tornare a un processo già incontrato: si tratta di una catena.' } : { se: I(0), msg: 'P' + n + ' richiede una risorsa posseduta da un processo che lo precede: le frecce formano un ciclo.' },
          j > 1 ? { se: I(j), msg: 'Vanno contati i processi da P' + j + ' a P' + n + ', estremi compresi.' } : null
        ]),
        altro: 'Si segua ogni richiesta fino al possessore della risorsa. Un ciclo si riconosce quando il percorso torna a un processo già incontrato.',
        indizi: ['Va considerato il comportamento dell’ultimo processo, P' + n + '.', j ? 'P' + n + ' richiede R' + j + ', che appartiene a P' + j + '.' : 'P' + n + ' può terminare e rilasciare R' + n + '.', cosa === 0 ? 'Bloccati indefinitamente: ' + bloccati + '.' : 'Processi nel ciclo: ' + ciclo + '.'],
        svolgimento: ['Processi: ' + n + '.', j ? 'Ciclo: da P' + j + ' a P' + n + ', ' + ciclo + ' processi.' : 'Nessun ciclo.', 'Bloccati indefinitamente: ' + bloccati + '.'] };
    },
    // 5.7.2 · la condizione esclusa da un protocollo
    (r) => {
      const P = r.scegli([
        ['Ogni thread acquisisce i lock per rango strettamente crescente.', 'circolare'],
        ['Ogni thread richiede tutti i lock necessari con una sola richiesta indivisibile.', 'possesso'],
        ['Se il tentativo non bloccante di acquisire un altro lock fallisce, il thread stesso libera quelli che possiede prima di aspettare.', 'possesso'],
        ['Prima di richiedere un nuovo lock, un thread deve avere rilasciato tutti quelli che possedeva.', 'possesso'],
        ['Per risolvere un conflitto il gestore può sospendere il possessore di una risorsa, salvarne lo stato e revocare la risorsa anche contro la sua volontà.', 'prelazione'],
        ['I lock sono numerati. Il numero di un nuovo lock deve superare tutti quelli dei lock ancora in possesso del thread.', 'circolare'],
        ['Tutti i thread consultano contemporaneamente la stessa tabella di sola lettura senza acquisire lock.', 'mutua']
      ]);
      const fb = { circolare: 'I ranghi crescono a ogni passaggio. Per chiudere un ciclo occorrerebbe tornare a un rango già incontrato.', possesso: 'Chi deve aspettare non trattiene lock. Anche quando il thread li libera di propria iniziativa, il gestore non glieli sottrae.', prelazione: 'Il gestore può riprendere la risorsa senza attendere che il possessore la rilasci.', mutua: 'La consultazione della tabella consente accessi simultanei alla stessa risorsa.' }[P[1]];
      return { u: '5.7.2', d: 'Un sistema adotta questo protocollo. ' + P[0] + ' Quale condizione di Coffman esclude direttamente questa regola?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'Mutua esclusione', ok: P[1] === 'mutua', fb },
        { t: 'Possesso e attesa', ok: P[1] === 'possesso', fb },
        { t: 'Assenza di prelazione', ok: P[1] === 'prelazione', fb },
        { t: 'Attesa circolare', ok: P[1] === 'circolare', fb }]) };
    },
    // 5.7.3 · disponibile dopo un completamento, oppure verdetto della prova di sicurezza
    (r) => {
      if (r.int(0, 4) < 2) { const a = r.int(0, 3), b = r.int(0, 3), p1 = r.int(0, 3), p2 = r.int(0, 3), n1 = r.int(0, a), n2 = r.int(0, b), m1 = p1 + n1, m2 = p2 + n2, cosa = r.int(0, 1), d0 = cosa === 0 ? a : b, ha = cosa === 0 ? p1 : p2, mx = cosa === 0 ? m1 : m2, v = d0 + ha, giuste = I(v), nome = cosa === 0 ? 'X' : 'Y';
        return { u: '5.7.3', d: 'Le coppie seguono l’ordine (X,Y). Il disponibile è (' + a + ',' + b + '). Un processo possiede (' + p1 + ',' + p2 + ') e ha dichiarato un massimo di (' + m1 + ',' + m2 + '). Riceve quanto gli manca per raggiungere il massimo, termina e restituisce tutto. Le altre assegnazioni restano invariate. Quante istanze di ' + nome + ' sono disponibili al termine?', segnaposto: 'Un numero', giuste,
          ok: 'Al disponibile si aggiungono le istanze che il processo possedeva: ' + d0 + ' + ' + ha + ' = ' + v + '.',
          diagnosi: DIAG(giuste, [
            { se: I(d0 + mx), msg: 'Questo risultato corrisponde alla somma del disponibile e del massimo. Le istanze prestate erano già comprese nel disponibile iniziale.' },
            { se: I(d0), msg: 'Al termine, il processo libera anche le istanze che possedeva.' },
            { se: I(d0 - (mx - ha)), msg: 'Questo è il disponibile durante il prestito. Al termine il processo restituisce tutte le istanze.' },
            { se: I(cosa === 0 ? b + p2 : a + p1), msg: 'Questa è l’altra componente. La domanda riguarda ' + nome + '.' }
          ]),
          altro: 'Per la risorsa ' + nome + ' si sommino le istanze libere all’inizio e quelle già in possesso del processo.',
          indizi: ['Disponibile di ' + nome + ': ' + d0 + '.', 'Il processo possedeva ' + ha + ' ' + nome + '.', d0 + ' + ' + ha + ' = ' + v + '.'],
          svolgimento: ['Disponibile: (' + a + ',' + b + ').', 'Posseduto: (' + p1 + ',' + p2 + ').', 'Dopo: (' + (a + p1) + ',' + (b + p2) + ').'] }; }
      const libere = r.int(0, 3), ha = [r.int(0, 3), r.int(0, 3), r.int(0, 3)];
      const assegnate = ha.reduce((s, n) => s + n, 0), D = libere + assegnate === 0 ? 1 : libere;
      const totale = D + assegnate, bs = ha.map(h => r.int(0, Math.min(4, totale - h)));
      let disp = D; const fatti = []; let mosso = true;
      while (mosso) { mosso = false; for (let i = 0; i < 3; i++) if (fatti.indexOf(i) < 0 && bs[i] <= disp) { disp += ha[i]; fatti.push(i); mosso = true; break; } }
      const e = fatti.length === 3 ? 0 : fatti.length === 0 ? 1 : 2;
      const fb = 'I bisogni residui sono ' + bs.join(', ') + '. ' + (e === 0 ? 'Nell’ordine ' + fatti.map((i) => 'P' + (i + 1)).join(', ') + ' ognuno trova il proprio bisogno coperto.' : e === 1 ? 'Con ' + D + (D === 1 ? ' istanza libera' : ' istanze libere') + ' nessun bisogno è coperto.' : 'Dopo ' + fatti.map((i) => 'P' + (i + 1)).join(' e ') + ' il disponibile vale ' + disp + '. Ogni processo rimasto ne richiederebbe di più per raggiungere il massimo.');
      return { u: '5.7.3', d: 'Si considera un solo tipo di risorsa. Istanze totali: ' + totale + '. Istanze libere: ' + D + '. ' + [0, 1, 2].map((i) => 'P' + (i + 1) + ' possiede ' + ha[i] + (ha[i] === 1 ? ' istanza' : ' istanze') + ' e ha dichiarato un massimo di ' + (ha[i] + bs[i])).join('. ') + '. Si simulano le richieste fino ai massimi e la restituzione di tutte le istanze al termine di ogni processo. Che cosa mostra la prova di sicurezza?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'Esiste un ordine di completamento sicuro per tutti', ok: e === 0, fb },
        { t: 'Lo stato è insicuro e nessun bisogno è coperto all’inizio', ok: e === 1, fb },
        { t: 'Almeno un processo può terminare nella simulazione, ma manca una sequenza sicura per tutti', ok: e === 2, fb }]) };
    },
    // 5.7.4 · un dato dopo il rollback, oppure il valore finale dopo il recupero
    (r) => {
      if (r.int(0, 1) === 0) { const nomi = r.mescola(['P', 'Q', 'R', 'S', 'T']).slice(0, 3), prima = [], dopo = []; nomi.forEach(() => { const a = r.int(1, 9); let b = r.int(1, 9); if (b === a) b = a === 9 ? 1 : a + 1; prima.push(a); dopo.push(b); }); const k = r.int(0, 2), giuste = I(prima[k]);
        return { u: '5.7.4', d: 'Una transazione mantiene i lock esclusivi e registra nel log i valori precedenti alle scritture. Ha portato ' + nomi.map((n, i) => n + ' da ' + prima[i] + ' a ' + dopo[i]).join(', ') + '. Il gestore la annulla. Quanto vale ' + nomi[k] + ' dopo il rollback?', segnaposto: 'Un numero', giuste,
          ok: 'Il rollback ripristina in ' + nomi[k] + ' il valore annotato nel log: ' + prima[k] + '.',
          diagnosi: DIAG(giuste, [
            { se: I(dopo[k]), msg: 'Questo è il valore scritto dalla transazione. Il rollback lo annulla.' },
            { se: I(0), msg: 'Il rollback ripristina il valore precedente, annotato nel log.' }
          ]),
          altro: 'Il log conserva il valore di ' + nomi[k] + ' precedente alla scrittura. Si consideri solo la modifica di questo dato.',
          indizi: ['Il log annota il valore precedente di ogni dato modificato.', 'Per ' + nomi[k] + ' il log indica il valore ' + prima[k] + '.', 'Dopo il rollback ' + nomi[k] + ' vale ' + prima[k] + '.'],
          svolgimento: ['Log: ' + nomi.map((n, i) => n + ' era ' + prima[i]).join(', ') + '.', 'Dopo il rollback ' + nomi[k] + ' = ' + prima[k] + '.'] }; }
      const x0 = r.int(10, 40), y0 = r.int(10, 40), da = r.int(2, 5), db = r.int(6, 9), vA = r.int(0, 1) === 0, rip = r.int(0, 1) === 0, cosa = r.scegli(['X', 'Y']), base = cosa === 'X' ? x0 : y0;
      const v = base + (vA ? db : da) + (rip ? (vA ? da : db) : 0), giuste = I(v), V = vA ? 'A' : 'B', S = vA ? 'B' : 'A';
      return { u: '5.7.4', d: 'X vale ' + x0 + ' e Y vale ' + y0 + '. La transazione A deve aggiungere ' + da + ' prima a X e poi a Y. La transazione B deve aggiungere ' + db + ' prima a Y e poi a X. Ciascuna ha eseguito la prima modifica e attende il lock esclusivo dell’altra. Il gestore esegue il rollback di ' + V + ' prima di liberarne il lock. La transazione ' + S + ' termina e conferma. ' + (rip ? 'Poi ' + V + ' riparte dall’inizio e conferma entrambe le scritture.' : 'La transazione ' + V + ' viene abbandonata.') + ' Quanto vale ' + cosa + ' al termine?', segnaposto: 'Un numero', giuste,
        ok: rip ? 'Ogni transazione contribuisce una sola volta: ' + base + ' + ' + (vA ? db : da) + ' + ' + (vA ? da : db) + ' = ' + v + '.' : 'Resta soltanto il lavoro di ' + S + ': ' + base + ' + ' + (vA ? db : da) + ' = ' + v + '.',
        diagnosi: DIAG(giuste, [
          !rip ? { se: I(base + da + db), msg: 'Il lavoro di ' + V + ' è stato annullato senza un nuovo tentativo.' } : { se: I(base + (vA ? db : da)), msg: 'Dopo il recupero ' + V + ' riparte dall’inizio e conferma le due modifiche.' },
          { se: I(base), msg: S + ' modifica anche ' + cosa + '.' },
          rip ? null : { se: I(base + (vA ? da : db)), msg: 'Questo è il contributo di ' + V + ', che è stata annullata. Resta quello di ' + S + '.' }
        ]),
        altro: 'Dopo il rollback si consideri l’effetto di ' + S + ' su ' + cosa + '.' + (rip ? ' Si aggiunga poi il contributo del nuovo tentativo di ' + V + '.' : ''),
        indizi: ['Dopo il rollback di ' + V + ', il dato che aveva modificato torna al valore iniziale.', S + ' aggiunge in tutto ' + (vA ? db : da) + ' a X e a Y.', rip ? V + ' al nuovo tentativo aggiunge ' + (vA ? da : db) + ' a X e a Y. ' + cosa + ' = ' + v + '.' : V + ' è abbandonata. ' + cosa + ' = ' + v + '.'],
        svolgimento: ['Valore iniziale di ' + cosa + ': ' + base + '.', 'Contributo di ' + S + ': ' + (vA ? db : da) + '.', 'Contributo di ' + V + ': ' + (rip ? (vA ? da : db) : 0) + '.', cosa + ' = ' + v + '.'] };
    },
    // 5.7.5 · dipendenze, attività e completamenti nella finestra osservata
    (r) => {
      const caso = r.scegli(['dead', 'live', 'starve', 'timer']), T = r.scegli([5, 10, 30, 60]);
      const N = caso === 'live' || caso === 'starve' ? r.int(2, 90) * 100 : 0;
      const M = caso === 'starve' ? r.int(5, Math.min(90, N / 10)) * 10 : 0;
      const [traccia, fb] = {
        dead: ['A trattiene X in attesa di Y. B trattiene Y in attesa di X. I lock sono esclusivi, senza revoca. Entrambi sono sospesi senza scadenza e possono rilasciare solo dopo aver ottenuto i due lock.', 'Il ciclo impedisce a entrambi di liberare il lock che serve all’altro.'],
        timer: ['A e B non trattengono lock. Un timer li risveglierà subito dopo la fine della traccia.', 'I due zeri dipendono da una sospensione con scadenza certa.'],
        live: ['Si contano i tentativi sul secondo lock. A e B partono con un lock ciascuno. Entrambi falliscono prima che uno dei due rilasci il proprio lock. Poi lo cedono e lo riacquisiscono. Si suppone che ripetano questa sequenza indefinitamente.', 'A e B reagiscono l’uno all’altro. Ogni coppia di tentativi ricrea lo stesso conflitto.'],
        starve: ['Si contano le nuove richieste di accesso e quante vengono servite. La richiesta S era già in attesa all’inizio e poteva essere servita. Si suppone che il gestore continui a servire altre richieste senza mai scegliere S.', 'Il servizio prosegue e S continua a essere scavalcata.']
      }[caso];
      return { u: '5.7.5', d: 'In ' + T + ' secondi si osservano ' + N + ' nuovi tentativi e ' + M + ' operazioni completate. ' + traccia + ' Quale situazione descrive la traccia?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'Deadlock', ok: caso === 'dead', fb },
        { t: 'Livelock', ok: caso === 'live', fb },
        { t: 'Starvation', ok: caso === 'starve', fb },
        { t: 'Attesa temporanea', ok: caso === 'timer', fb }]) };
    }
  ] });
})();
