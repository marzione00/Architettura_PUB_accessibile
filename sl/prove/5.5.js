'use strict';
/* Prova del capitolo 5.5: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const MS = (v) => I(v).concat([v + 'ms', v + (v === 1 ? 'millisecondo' : 'millisecondi')]);
  const mancanti = m => m === 1 ? 'manca ancora un incremento' : 'mancano ancora ' + m + ' incrementi';

  SL.registraProva('5.5', { domande: [
    // 5.5.1 · il contatore dopo k incrementi, con g letture anticipate
    (r) => {
      const x = r.int(3, 60), k = r.int(2, 5), g = r.int(1, k), v = g === 1 ? x + k : x + 1 + (k - g), giuste = I(v);
      return { u: '5.5.1', d: 'Un contatore vale ' + x + '. ' + k + ' thread leggono una volta ciascuno la cella e scrivono il valore letto più 1. I singoli accessi sono indivisibili. ' + (g === 1 ? 'I thread procedono uno alla volta, ciascuno dalla lettura alla scrittura.' : g === k ? 'Tutti leggono prima che qualcuno scriva. Seguono le scritture in successione.' : 'I primi ' + g + ' leggono prima di qualunque scrittura e poi scrivono. I successivi incrementi si completano uno alla volta dopo queste scritture.') + ' Quanto vale il contatore al termine?', segnaposto: 'Un numero', giuste,
        ok: g === 1 ? 'Ogni incremento parte dal risultato precedente. Il totale vale ' + x + ' + ' + k + ' = ' + v + '.' : 'I primi ' + g + ' thread leggono ' + x + ' e scrivono ' + (x + 1) + '. Il contatore cresce di una sola unità.' + (k === g ? '' : ' Con gli incrementi successivi si ottiene ' + (x + 1) + ' + ' + (k - g) + ' = ' + v + '.'),
        diagnosi: DIAG(giuste, [
          g > 1 ? { se: I(x + k), msg: 'Questo sarebbe il valore senza aggiornamenti persi. I ' + g + ' thread del primo gruppo hanno letto ' + x + '.' } : { se: I(x + 1), msg: 'Questo sarebbe l’esito se tutti leggessero ' + x + '. In questo caso ogni thread legge dopo la scrittura del precedente.' },
          { se: I(x), msg: 'Almeno una scrittura di ' + (x + 1) + ' avviene.' },
          g > 1 && g < k ? { se: I(x + 1), msg: 'I thread rimanenti leggono dopo le scritture precedenti, e i loro incrementi sono registrati.' } : null
        ]),
        altro: 'Si scriva per ogni thread la coppia formata dal valore letto e dal valore scritto, poi si individui l’ultima scrittura.',
        indizi: [g === 1 ? 'Dopo il primo incremento ogni thread legge il risultato precedente.' : 'Le prime ' + g + ' letture restituiscono ' + x + '.', g === 1 ? 'Nessun incremento va perso.' : 'Ogni thread del primo gruppo scrive ' + (x + 1) + '. Incrementi persi nel gruppo → ' + (g - 1) + '.', 'Valore finale → ' + x + ' + ' + k + ' − ' + (g - 1) + ' = ' + v + '.'],
        svolgimento: ['Incrementi richiesti: ' + k + '.', 'Incrementi persi: ' + (g === 1 ? 0 : g - 1) + '.', 'Valore finale: ' + v + '.'] };
    },
    // 5.5.2 · il caso peggiore secondo i confini della sezione critica
    (r) => {
      const x = r.int(5, 80), k = r.int(2, 6), zona = r.scegli(['nessuna', 'scrittura', 'tutto']), v = zona === 'tutto' ? x + k : x + 1, giuste = I(v);
      return { u: '5.5.2', d: 'Un contatore vale ' + x + '. Ognuno dei ' + k + ' thread legge la cella e scrive il valore letto più 1. I singoli accessi sono indivisibili. ' + (zona === 'nessuna' ? 'Nessun thread usa un mutex.' : zona === 'scrittura' ? 'Tutti usano lo stesso mutex solo per la scrittura.' : 'Tutti tengono lo stesso mutex dalla lettura alla scrittura inclusa.') + ' Qual è il minimo valore finale possibile?', segnaposto: 'Un numero', giuste,
        ok: zona === 'tutto' ? 'La lettura è interna alla sezione critica: nessun incremento è perso, e il contatore vale ' + v + '.' : 'Nel caso peggiore tutti leggono ' + x + ' prima di ogni scrittura, e tutti scrivono ' + v + '.',
        diagnosi: DIAG(giuste, [
          { se: I(zona === 'tutto' ? x + 1 : x + k), msg: zona === 'tutto' ? 'Questo esito sarebbe possibile se tutti leggessero prima delle scritture. In questo caso la lettura è protetta.' : zona === 'scrittura' ? 'Questo è il caso migliore. Le letture sono all’esterno del mutex, e possono avvenire tutte prima delle scritture.' : 'Questo è il caso migliore. Senza mutex le letture possono precedere tutte le scritture.' },
          { se: I(x), msg: 'Ogni thread scrive almeno ' + (x + 1) + ', perché ogni lettura restituisce almeno ' + x + '.' }
        ]),
        altro: 'Si verifichi se tutti i thread possono leggere il valore iniziale prima che qualcuno scriva.',
        indizi: [zona === 'tutto' ? 'Ogni incremento è una sezione critica completa.' : 'Le letture non sono protette.', zona === 'tutto' ? 'Dopo il primo incremento ogni thread legge il risultato precedente.' : 'Nel caso peggiore tutti leggono ' + x + '.', 'Valore finale: ' + v + '.'],
        svolgimento: zona === 'tutto' ? ['Incrementi: ' + k + '.', 'Persi: 0.', 'Valore finale: ' + v + '.'] : ['Letture: tutte ' + x + '.', 'Scritture: tutte ' + (x + 1) + '.', 'Valore finale: ' + v + '.'] };
    },
    // 5.5.3 · il totale letto dal creatore
    (r) => {
      const w = r.int(2, 6), n = r.int(3, 30), tot = w * n, pres = r.int(0, 2) === 0, m = pres ? r.int(1, n - 1) : 0, v = tot - m, giuste = I(v);
      return { u: '5.5.3', d: w + ' lavoratori eseguono ' + n + ' incrementi ciascuno su un contatore inizialmente a 0. Tutti proteggono ogni incremento con lo stesso mutex. ' + (pres ? 'Il creatore legge sotto questo mutex. Tutti i lavoratori tranne uno hanno finito. All’ultimo ' + mancanti(m) + '.' : 'Il creatore legge dopo il successo di tutti i join.') + ' Quale valore trova?', segnaposto: 'Un numero', giuste,
        ok: pres ? 'Al momento della lettura ' + mancanti(m) + '. Il valore è ' + tot + ' − ' + m + ' = ' + v + '.' : w + ' × ' + n + ' = ' + tot + ', senza incrementi persi.',
        diagnosi: DIAG(giuste, [
          pres ? { se: I(tot), msg: 'Questo sarà il totale definitivo. Al momento della lettura ' + mancanti(m) + '.' } : { se: I(n), msg: 'Questi sono gli incrementi di un solo lavoratore.' },
          pres ? { se: I(tot - n), msg: 'Anche l’ultimo lavoratore ha già eseguito una parte dei suoi incrementi: ' + (n - m) + '.' } : { se: I(tot - 1), msg: 'Dopo tutti i join ogni incremento è avvenuto, e il mutex li conserva tutti.' }
        ]),
        altro: 'Dal numero di incrementi previsti si sottraggano quelli ancora da eseguire.',
        indizi: ['Incrementi complessivi: ' + w + ' × ' + n + ' = ' + tot + '.', pres ? 'Incrementi ancora da eseguire → ' + m + '.' : 'Dopo i join sono avvenuti tutti.', pres ? tot + ' − ' + m + ' = ' + v + '.' : 'Valore letto: ' + tot + '.'],
        svolgimento: ['Totale definitivo: ' + tot + '.', 'Incrementi mancanti: ' + m + '.', 'Valore letto: ' + v + '.'] };
    },
    // 5.5.4 · i valori che il consumatore può trovare
    (r) => {
      const vecchio = r.scegli([0, 0, 5, 12]), nuovo = vecchio + r.int(10, 80), caso = r.scegli(['nessuna', 'ra', 'mutex']);
      const fb = caso === 'nessuna' ? 'Con accessi relaxed al segnale manca la sincronizzazione fra i thread. Per il dato sono ammessi il valore iniziale e quello scritto.' : caso === 'ra' ? 'La acquire legge il segnale della release. La scrittura del dato precede quindi la lettura e nessuno riscrive il dato.' : 'Il consumatore acquisisce lo stesso mutex dopo il rilascio del produttore e trova il nuovo valore.';
      return { u: '5.5.4', d: 'Una cella atomica contiene ' + vecchio + ' e un segnale atomico vale 0. Il produttore scrive ' + nuovo + ' nella cella e poi 1 nel segnale. Il consumatore legge 1 dal segnale e quindi legge la cella. ' + (caso === 'nessuna' ? 'I quattro accessi sono relaxed, senza altra sincronizzazione.' : caso === 'ra' ? 'Il produttore pubblica il segnale con una release e il consumatore lo legge con una acquire.' : 'Ciascuno tiene lo stesso mutex per entrambi i propri accessi.') + ' Non ci sono altre scritture. Quali valori ammette il modello per la lettura della cella?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'Soltanto ' + nuovo, ok: caso !== 'nessuna', fb },
        { t: vecchio + ' oppure ' + nuovo, ok: caso === 'nessuna', fb },
        { t: 'Soltanto ' + vecchio, ok: false, fb }]) };
    },
    // 5.5.5 · processore consumato, oppure istante in cui si ottiene il lock
    (r) => {
      const d = r.int(1, 12), rs = r.int(1, 4), spin = r.int(0, 1) === 0, cosa = r.int(0, 1), v = cosa === 0 ? (spin ? d : 0) : (spin ? d : d + rs), giuste = MS(v);
      return { u: '5.5.5', d: 'Un thread è l’unico in attesa di un lock che si libera dopo ' + d + ' ms. ' + (spin ? 'Esegue un ciclo continuo su un core dedicato e acquisisce il lock al rilascio.' : 'Resta bloccato fino al rilascio e acquisisce il lock appena riprende, ' + rs + ' ms più tardi.') + ' ' + (cosa === 0 ? 'Quanti millisecondi di CPU consuma prima del rilascio?' : 'Quanti millisecondi trascorrono dalla richiesta all’acquisizione?'), segnaposto: 'Un numero', giuste,
        ok: cosa === 0 ? (spin ? 'Nell’attesa attiva il thread esegue per tutta la durata: ' + d + ' ms.' : 'Un thread sospeso non esegue e consuma 0 ms.') : (spin ? 'Il thread in attesa attiva rileva immediatamente il rilascio: ' + d + ' ms.' : d + ' ms di attesa più ' + rs + ' ms di risveglio: ' + v + ' ms.'),
        diagnosi: DIAG(giuste, cosa === 0 ? [
          { se: MS(spin ? 0 : d), msg: spin ? 'Zero sarebbe il consumo di un thread sospeso. In questo caso il thread è in attesa attiva.' : 'Questo sarebbe il consumo con l’attesa attiva. Un thread sospeso lascia libero il core.' },
          !spin ? { se: MS(d + rs), msg: 'Questo è l’istante in cui ottiene il lock. Durante l’attesa del rilascio il thread non esegue.' } : null
        ] : [
          spin ? { se: MS(2 * d), msg: 'L’attesa si svolge mentre il proprietario usa il lock. I due intervalli coincidono.' } : { se: MS(d), msg: 'A ' + d + ' ms il lock è libero. Il thread deve ancora tornare in esecuzione.' },
          { se: MS(0), msg: 'Il lock resta occupato per ' + d + ' ms.' }
        ]),
        altro: 'Si distinguano il tempo trascorso dalla richiesta e il tempo in cui il thread usa la CPU.',
        indizi: ['Il lock è rilasciato a ' + d + ' ms.', spin ? 'Nell’attesa attiva il thread esegue per l’intera durata.' : 'Un thread sospeso non esegue, e al rilascio va risvegliato.', 'Risposta: ' + v + ' ms.'],
        svolgimento: ['Rilascio: ' + d + ' ms.', 'Processore consumato nell’attesa: ' + (spin ? d : 0) + ' ms.', 'Lock ottenuto a ' + (spin ? d : d + rs) + ' ms.'] };
    },
    // 5.5.6 · valore oppure coda dopo una sequenza di down e up
    (r) => {
      const s = r.int(0, 3), k = r.int(4, 6), nomi = ['A', 'B', 'C', 'D', 'E', 'F'], ops = []; let n = s, w = 0; const coda = [], traccia = [];
      for (let j = 0; j < k; j++) {
        if (r.int(0, 2) > 0) {
          const chi = nomi[w++];
          ops.push(chi + ' esegue down');
          if (n > 0) n--;
          else coda.push(chi);
        } else {
          ops.push('Un thread esegue up');
          if (coda.length) coda.shift();
          else n++;
        }
        traccia.push(ops[j] + '. Valore ' + n + ', coda ' + (coda.join(', ') || 'vuota') + '.');
      }
      const cosa = r.int(0, 1), v = cosa === 0 ? n : coda.length, giuste = I(v);
      return { u: '5.5.6', d: 'Un semaforo contatore parte da ' + s + ' con coda vuota. Ogni up assegna il permesso al primo in coda o, se nessuno attende, incrementa il valore. ' + ops.join('. ') + '. ' + (cosa === 0 ? 'Quale valore ha il semaforo al termine?' : 'Quanti thread sono bloccati in coda al termine?'), segnaposto: 'Un numero', giuste,
        ok: 'Al termine il semaforo vale ' + n + ', e la coda ' + (coda.length === 0 ? 'è vuota.' : coda.length === 1 ? 'contiene ' + coda[0] + '.' : 'contiene ' + coda.join(', ') + '.'),
        diagnosi: DIAG(giuste, [
          { se: I(cosa === 0 ? coda.length : n), msg: cosa === 0 ? 'Questo è il numero dei thread in coda. La domanda riguarda il valore del semaforo.' : 'Questo è il valore del semaforo. La domanda riguarda la coda.' },
          { se: I(cosa === 0 ? s + ops.length - w : w), msg: cosa === 0 ? 'Una up aumenta il valore solo a coda vuota. Una down con permessi disponibili ne prende uno.' : 'Le richieste già soddisfatte non fanno parte della coda.' }
        ]),
        altro: 'Si annotino separatamente i permessi liberi e le richieste in attesa dopo ogni operazione.',
        indizi: ['down: se il valore è maggiore di zero scende di 1, altrimenti il thread è posto in coda.', 'up: se la coda contiene un thread lo risveglia, altrimenti il valore sale di 1.', 'Al termine: valore ' + n + ', thread in coda ' + coda.length + '.'],
        svolgimento: ['Valore iniziale ' + s + ', coda vuota.', ...traccia] };
    },
    // 5.5.7 · conferme inviate, oppure esito di una serie di confronti e scambi
    (r) => {
      if (r.int(0, 2) === 0) {
        let c = r.int(1, 4), nuovo;
        const c0 = c, k = r.int(2, 4), ops = [], traccia = [];
        for (let j = 0; j < k; j++) {
          const att = r.int(0, 1) === 0 ? c : r.int(0, 4);
          nuovo = r.int(0, 9);
          ops.push('atteso ' + att + ', nuovo ' + nuovo);
          const prima = c, ok = c === att;
          if (ok) c = nuovo;
          traccia.push('Tentativo ' + (j + 1) + '. Atteso ' + att + ', trovato ' + prima + '. ' + (ok ? 'Confronto riuscito, scrittura di ' + nuovo : 'Confronto fallito, la cella resta a ' + c) + '.');
        }
        const giuste = I(c);
        return { u: '5.5.7', d: 'Una cella vale ' + c0 + '. Sono eseguite, in quest’ordine, ' + k + ' operazioni di confronto e scambio forte (' + ops.join(' / ') + ')' + '. Quanto vale la cella al termine?', segnaposto: 'Un numero', giuste,
          ok: 'Ogni operazione scrive il valore nuovo soltanto se la cella contiene quello atteso. Al termine la cella vale ' + c + '.',
          diagnosi: DIAG(giuste, [
            { se: I(nuovo), msg: 'L’ultima operazione scrive soltanto se trova nella cella il valore atteso.' },
            { se: I(c0), msg: 'Almeno una delle operazioni trova il valore atteso e modifica la cella.' }
          ]),
          altro: 'Per ogni tentativo si confronti il valore atteso con quello lasciato dal tentativo precedente.',
          indizi: ['Il valore iniziale della cella è ' + c0 + '.', 'Un’operazione con valore atteso diverso dal contenuto fallisce e lascia invariata la cella.', 'Valore finale: ' + c + '.'],
          svolgimento: ['Valore iniziale: ' + c0 + '.', ...traccia, 'Valore finale: ' + c + '.'] }; }
      const posti = r.int(1, 4), cl = posti + r.int(1, 4), schema = r.scegli(['fuori', 'dentro', 'cas']), v = schema === 'fuori' ? cl : posti, giuste = I(v);
      return { u: '5.5.7', d: (posti === 1 ? 'Resta 1 posto libero.' : 'Restano ' + posti + ' posti liberi.') + ' Il sistema riceve ' + cl + ' richieste di un posto ciascuna. ' + (schema === 'fuori' ? 'Tutti i controlli precedono la prima prenotazione. Il programma conferma ogni richiesta che ha superato quel controllo senza verificare di nuovo i posti sotto lock.' : schema === 'dentro' ? 'Per ogni richiesta il programma acquisisce lo stesso lock, verifica i posti, prenota e conferma solo se trova disponibilità, poi rilascia il lock.' : 'Per ciascuna richiesta il programma tenta il confronto e scambio per ridurre di uno i posti. Conferma al successo, rinuncia a zero e riprova dopo un fallimento se restano posti. Tutte le richieste si concludono.') + ' Quante conferme sono inviate?', segnaposto: 'Un numero', giuste,
        ok: schema === 'fuori' ? 'Tutte le richieste hanno superato la verifica iniziale. Il sistema invia ' + cl + ' conferme.' : 'Ogni conferma richiede un posto disponibile. ' + (posti === 1 ? 'Si conferma una sola prenotazione.' : 'Si confermano ' + posti + ' prenotazioni.'),
        diagnosi: DIAG(giuste, [
          { se: I(schema === 'fuori' ? posti : cl), msg: schema === 'fuori' ? 'Questo è il numero di posti. La verifica iniziale ha avuto successo per tutte le richieste.' : 'Questo sarebbe possibile con una verifica iniziale mai ripetuta. Qui ogni conferma richiede che resti almeno un posto.' },
          { se: I(cl - posti), msg: 'La differenza fra richieste e posti indica di quanto la domanda supera la disponibilità.' }
        ]),
        altro: 'Si verifichi se il programma riconosce che i posti sono finiti prima di inviare la conferma successiva.',
        indizi: [schema === 'fuori' ? 'Tutti controllano prima di ogni modifica.' : 'Ogni cliente decide sul valore corrente della cella.', schema === 'fuori' ? 'Tutti trovano ' + posti + (posti === 1 ? ' posto libero.' : ' posti liberi.') : 'Dopo ' + posti + (posti === 1 ? ' prenotazione' : ' prenotazioni') + ' la cella vale 0.', 'Conferme: ' + v + '.'],
        svolgimento: ['Posti: ' + posti + '. Clienti: ' + cl + '.', 'Richieste accettate dal programma: ' + v + '.', 'Conferme: ' + v + '.'] };
    }
  ] });
})();
