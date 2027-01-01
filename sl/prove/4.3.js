'use strict';
/* Prova del capitolo 4.3: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const H2 = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0'), E2 = (v) => { const h = v.toString(16), l = h.padStart(2, '0'); return Array.from(new Set([l, '0x' + l, l + 'h', h, '0x' + h, h + 'h'])); };

  SL.registraProva('4.3', { domande: [
    // 4.3.1 · il ciclo della lettura, oppure il ritardo
    (r) => {
      const fine = r.int(3, 9), t = r.int(1, 14), letto = Math.max(fine, t), cosa = t > fine && r.int(0, 1) === 1 ? 1 : 0;
      const testa = 'Un driver avvia una misura al ciclo 0. Il risultato è disponibile dall’inizio del ciclo ' + fine + '. Dal ciclo ' + t + ' il driver controlla STATUS a ogni ciclo e legge DATA nello stesso ciclo in cui trova READY a 1. ';
      if (cosa === 0) { const giuste = I(letto); return { u: '4.3.1', d: testa + 'In quale ciclo legge il dato?', segnaposto: 'Un numero', giuste,
        ok: t < fine ? 'Al ciclo ' + t + ' READY vale ancora 0. Il dato diviene leggibile al ciclo ' + fine + '.' : 'Al ciclo ' + t + ' READY vale già 1, e il driver legge immediatamente.',
        diagnosi: DIAG(giuste, [
          { se: I(t < fine ? t : fine), msg: t < fine ? 'Al ciclo ' + t + ' la misura è ancora in corso, e READY vale 0.' : 'Il dato è pronto dal ciclo ' + fine + '. Il driver inizia i controlli al ciclo ' + t + '.' },
          { se: I(t + fine), msg: 'I due numeri sono istanti, contati entrambi dal ciclo 0. Vale il maggiore dei due.' }
        ]),
        altro: 'La lettura richiede che il dato sia pronto e che il driver abbia iniziato i controlli.',
        indizi: ['READY passa a 1 al ciclo ' + fine + '.', 'Il driver legge STATUS dal ciclo ' + t + '.', 'Vale il maggiore fra ' + fine + ' e ' + t + '.'],
        svolgimento: ['Dato pronto: ciclo ' + fine + '.', 'Prima lettura di STATUS: ciclo ' + t + '.', 'Lettura del dato: ciclo ' + letto + '.'] }; }
      const giuste = I(t - fine);
      return { u: '4.3.1', d: testa + 'Di quanti cicli la lettura è in ritardo rispetto al primo ciclo utile?', segnaposto: 'Un numero', giuste,
        ok: 'Si sottrae il ciclo di disponibilità da quello di lettura. Il ritardo è ' + t + ' − ' + fine + ' = ' + (t - fine) + (t - fine === 1 ? ' ciclo.' : ' cicli.'),
        diagnosi: DIAG(giuste, [
          { se: I(t), msg: 'Questo è il ciclo della lettura. Il ritardo si conta dal ciclo in cui il dato era pronto.' },
          { se: I(fine), msg: 'Questo è il ciclo in cui il dato diviene pronto.' },
          { se: I(0), msg: 'Il dato era pronto prima della lettura del driver.' }
        ]),
        altro: 'Il ritardo si conta dalla fine della misura al primo controllo utile.',
        indizi: ['Il dato è pronto dal ciclo ' + fine + '.', 'Il driver lo legge al ciclo ' + t + '.', t + ' − ' + fine + '.'],
        svolgimento: ['Dato pronto: ciclo ' + fine + '.', 'Lettura: ciclo ' + t + '.', 'Ritardo: ' + (t - fine === 1 ? 'un ciclo.' : (t - fine) + ' cicli.')] };
    },
    // 4.3.2 · ritardo e lavoro del polling
    (r) => {
      const per = r.scegli([4, 5, 8, 10, 12, 20]), t = r.int(per + 1, 6 * per - 1), costo = r.scegli([3, 4, 5]), n = Math.ceil(t / per), cosa = r.int(0, 1);
      const testa = 'Un driver controlla una periferica ogni ' + per + ' µs, a partire da ' + per + ' µs. Ogni controllo costa ' + costo + ' cicli di processore. Un evento avviene a ' + t + ' µs e resta rilevabile. A parità di istante l’evento precede il controllo. ';
      if (cosa === 0) { const v = n * per - t, giuste = I(v).concat([v + '\u00b5s', v + '\u03bcs']); return { u: '4.3.2', d: testa + 'Quanti microsecondi trascorrono fra l’evento e la sua scoperta?', segnaposto: 'Un numero', giuste,
        ok: v === 0 ? 'Il controllo a ' + t + ' µs rileva subito l’evento. Il ritardo è nullo.' : 'Il primo controllo utile avviene a ' + (n * per) + ' µs. Il ritardo è ' + (n * per) + ' − ' + t + ' = ' + v + ' µs.',
        diagnosi: DIAG(giuste, [
          v ? { se: I(t - (n - 1) * per), msg: 'Questa è la distanza dal controllo precedente, avvenuto prima dell’evento.' } : null,
          { se: I(n * per), msg: 'Questo è l’istante della scoperta. Il ritardo si conta dall’evento.' },
          { se: I(per), msg: 'Questo è il periodo. Il ritardo resta inferiore al periodo e vale zero se l’evento coincide con il controllo.' }
        ]),
        altro: 'Si cerchi il primo multiplo di ' + per + ' maggiore o uguale a ' + t + '. Da questo istante si sottragga quello dell’evento.',
        indizi: ['I controlli avvengono ai multipli di ' + per + '.', 'Il primo utile è a ' + (n * per) + ' µs.', (n * per) + ' − ' + t + '.'],
        svolgimento: ['Controlli: ' + Array.from({ length: n }, (_, k) => (k + 1) * per).join(', ') + ' µs.', 'Primo controllo utile: ' + (n * per) + ' µs.', 'Ritardo: ' + v + ' µs.'] }; }
      const v = n * costo, giuste = I(v);
      return { u: '4.3.2', d: testa + 'Quanti cicli ha impiegato il driver in controlli fino alla scoperta, compreso quello utile?', segnaposto: 'Un numero', giuste,
        ok: 'I controlli sono ' + n + ', da ' + costo + ' cicli ciascuno: ' + n + ' × ' + costo + ' = ' + v + '.',
        diagnosi: DIAG(giuste, [
          { se: I((n - 1) * costo), msg: 'Il totale comprende i controlli a vuoto e quello utile.' },
          { se: I(costo), msg: costo === n ? 'Il numero dei controlli coincide con il costo di un controllo. Per il totale occorre moltiplicare questi due valori.' : 'Il costo di un controllo va moltiplicato per il numero dei controlli.' },
          { se: I(n), msg: 'Questo è il numero dei controlli. Ognuno costa ' + costo + ' cicli.' }
        ]),
        altro: 'Si contino tutti i controlli fino a quello utile, compreso, e si moltiplichi per ' + costo + '.',
        indizi: ['Il primo controllo utile è a ' + (n * per) + ' µs.', 'I controlli fino a tale istante sono ' + n + '.', n + ' × ' + costo + '.'],
        svolgimento: ['Controlli: ' + n + '.', 'Costo di ciascuno: ' + costo + ' cicli.', 'Totale: ' + v + ' cicli.'] };
    },
    // 4.3.3 · il vettore e la voce della IDT, oppure l'ordine delle conferme
    (r) => {
      if (r.int(0, 1) === 0) {
        const q = r.int(0, 15), v = 32 + q, cosa = r.int(0, 1), giusto = cosa ? 16 * v : v, giuste = I(giusto);
        return { u: '4.3.3', d: 'Un controller degli interrupt assegna alla linea n il vettore 32 + n. Una periferica attiva la linea ' + q + '. ' + (cosa ? 'Quanti byte separano dall’inizio della IDT la voce impiegata, se ogni voce occupa 16 byte?' : 'Quale vettore riceve il processore?'), segnaposto: 'Un numero', giuste,
          ok: cosa ? 'Il vettore è 32 + ' + q + ' = ' + v + ', e la voce dista ' + v + ' × 16 = ' + (16 * v) + ' byte.' : 'Il vettore è 32 + ' + q + ' = ' + v + '.',
          diagnosi: DIAG(giuste, [
            cosa ? { se: I(16 * q), msg: 'Alla linea va prima aggiunto 32: il vettore è ' + v + '.' } : { se: I(q), msg: 'Il controller dell’esercizio usa la base 32. Al numero della linea si aggiunge questa base.' },
            cosa ? { se: I(v), msg: 'Questo è il vettore. La distanza in byte si ottiene moltiplicandolo per 16.' } : { se: I(16 * v), msg: 'Questa è la distanza in byte della voce. Il vettore è il numero della voce.' },
            cosa ? { se: I(8 * v), msg: 'Le voci occupano 16 byte, il doppio di 8.' } : null
          ]),
          altro: cosa ? 'Si ricavi prima il vettore e lo si moltiplichi per 16.' : 'Alla linea assegnata si sommi la base 32.',
          indizi: cosa ? ['Vettore: 32 + ' + q + '.', 'Ogni voce occupa 16 byte.', v + ' × 16.'] : ['I primi 32 vettori sono riservati.', 'La linea 0 riceve il vettore 32.', '32 + ' + q + '.'],
          svolgimento: cosa ? ['Vettore: ' + v + '.', 'Voce: ' + v + ' × 16.', 'Distanza: ' + (16 * v) + ' byte.'] : ['Linea: ' + q + '.', 'Vettore: 32 + ' + q + '.', 'Vettore: ' + v + '.'] };
      }
      const caso = r.int(0, 2), q = r.int(1, 12);
      const testa = 'Una sola periferica usa la linea ' + q + ', sensibile al livello. Il controller verifica la linea appena riceve EOI e conserva ogni nuova richiesta. ';
    const D = ['Il gestore rimuove la causa nella periferica e poi invia EOI. Non arrivano altri dati.', 'Il gestore invia EOI mentre il dato è ancora da leggere e la linea è attiva.', 'Il gestore rimuove la causa nella periferica e termina senza inviare EOI.'][caso];
    const OPZ = ['Il servizio si chiude senza nuove richieste', 'Il controller registra una seconda richiesta', 'Il servizio resta aperto e blocca le richieste di priorità pari o inferiore'];
    const PERCHE = ['A EOI la linea è già a riposo e il controller chiude il servizio.', 'A EOI la linea è ancora attiva. La CPU potrà accettare la richiesta quando IF e priorità lo consentiranno.', 'La linea è tornata a riposo, ma al controller manca la conferma di fine servizio.'];
    const no = [
      ['', 'A EOI la linea è già a riposo.', 'EOI chiude il servizio in corso.'],
      ['La linea è ancora attiva quando il controller la verifica.', '', 'EOI chiude il primo servizio. La linea attiva provoca una nuova richiesta.'],
      ['La periferica ha disattivato la linea. Al controller manca ancora EOI.', 'La linea è a riposo. Il servizio precedente resta aperto.', '']
    ];
    const voce = k => ({ t: OPZ[k], ...(k === caso ? { ok: true, fb: PERCHE[k] } : { fb: no[caso][k] }) });
    return { u: '4.3.3', d: testa + D + ' Che cosa accade nel modello di priorità del laboratorio?', guida: 'Si scelga la risposta.', o: [caso, ...[0, 1, 2].filter(k => k !== caso)].map(voce) };
    },
    // 4.3.4 · il costo di una coda raggruppata, oppure un registro W1C
    (r) => {
      if (r.int(0, 1) === 0) {
        const b = r.scegli([2, 4, 5, 8, 10, 16]), n = r.int(b + 1, 6 * b), fisso = r.scegli([30, 40, 50]), dato = r.scegli([2, 3, 4]), irq = Math.ceil(n / b), cosa = r.int(0, 1), v = cosa ? irq * fisso + n * dato : irq, giuste = I(v);
        const testa = 'Un controller riceve ' + n + ' campioni e invia un interrupt ogni ' + b + ' campioni. A fine serie invia un altro interrupt solo se rimangono dati da segnalare. ';
        return { u: '4.3.4', d: testa + (cosa ? 'Un ingresso nel gestore costa ' + fisso + ' cicli, la lettura di un campione ' + dato + '. Quanti cicli occorrono complessivamente?' : 'Quanti interrupt sono prodotti?'), segnaposto: 'Un numero', giuste,
          ok: cosa ? 'Gli interrupt sono ' + irq + ': ' + irq + ' × ' + fisso + ' + ' + n + ' × ' + dato + ' = ' + v + '.' : (n % b ? (Math.floor(n / b) === 1 ? 'Un gruppo completo' : Math.floor(n / b) + ' gruppi completi') + (n % b === 1 ? ' e un gruppo di un solo campione richiedono in tutto ' : ' e un gruppo con i campioni rimasti richiedono in tutto ') + irq + ' interrupt.' : n + ' diviso ' + b + ' dà ' + irq + ', senza resto.'),
          diagnosi: DIAG(giuste, [
            n % b ? { se: I(cosa ? Math.floor(n / b) * fisso + n * dato : Math.floor(n / b)), msg: n % b === 1 ? 'Anche l’ultimo campione richiede un interrupt a fine serie.' : 'I campioni residui richiedono un interrupt a fine serie.' } : null,
            cosa ? { se: I(irq * fisso), msg: 'Mancano le letture dei campioni, ' + dato + ' cicli ciascuna.' } : { se: I(n), msg: 'Questo sarebbe il numero con un interrupt per campione.' },
            cosa ? { se: I(n * (fisso + dato)), msg: 'Questo sarebbe il costo con un interrupt per campione.' } : null
          ]),
          altro: cosa ? 'Si contino gli interrupt arrotondando per eccesso, poi si sommino ingressi e letture.' : 'Si dividano i campioni per la dimensione del gruppo, arrotondando per eccesso.',
          indizi: [n + ' / ' + b + ' = ' + Math.floor(n / b) + (n % b ? ' con resto ' + (n % b) + '.' : ', senza resto.'), n % b ? 'I dati residui richiedono una sola notifica aggiuntiva.' : 'Tutti i gruppi sono completi.', cosa ? irq + ' × ' + fisso + ' + ' + n + ' × ' + dato + '.' : n % b ? 'Al quoziente intero si aggiunga 1.' : 'Il quoziente conta tutti gli interrupt.'],
          svolgimento: cosa ? ['Interrupt: ' + irq + '.', 'Ingressi: ' + irq + ' × ' + fisso + ' = ' + (irq * fisso) + '.', 'Letture: ' + n + ' × ' + dato + ' = ' + (n * dato) + '.', 'Totale: ' + v + ' cicli.'] : ['Gruppi pieni: ' + Math.floor(n / b) + '.', n % b ? (n % b === 1 ? 'Un campione residuo forma l’ultimo gruppo.' : 'Campioni residui: ' + (n % b) + ', un gruppo in più.') : 'Nessun campione residuo.', 'Interrupt: ' + irq + '.'] };
      }
      const pesi = r.mescola([1, 2, 4, 8]), nomi = ['READY', 'ERROR', 'OVERRUN'], att = [pesi[0], pesi[1], pesi[2]], stato = r.scegli([att[0] | att[1], att[0] | att[1] | att[2], att[0] | att[2]]);
      const accesi = [0, 1, 2].filter((k) => stato & att[k]), k0 = r.scegli(accesi), cosa = r.int(0, 1);
      const legenda = [0, 1, 2].map((k) => nomi[k] + ' è il bit di peso ' + att[k]).join(', ');
      if (cosa === 0) { const giuste = E2(att[k0]); return { u: '4.3.4', d: 'Un registro di stato segue la regola W1C. ' + legenda + '. Il registro vale ' + H2(stato) + '. Quale maschera con un solo bit a 1 cancella ' + nomi[k0] + '? Si risponda in esadecimale.', segnaposto: 'Esadecimale', giuste,
        ok: 'Si scrive 1 nel solo bit da cancellare: ' + H2(att[k0]) + '.',
        diagnosi: DIAG(giuste, [
          { se: E2(stato & ~att[k0]), msg: 'Il valore residuo indica quali flag devono rimanere attivi. Nella maschera va selezionato il flag da cancellare.' },
          { se: E2(stato), msg: 'In questo modo si cancellerebbero tutti i flag a 1.' },
          { se: E2(0), msg: 'Uno zero non cancella alcun flag.' }
        ]),
        altro: 'Si scriva 1 soltanto nel bit del flag da cancellare.',
        indizi: ['Ogni 1 scritto cancella il proprio flag.', nomi[k0] + ' è il bit di peso ' + att[k0] + '.', 'Il valore è ' + H2(att[k0]) + '.'],
        svolgimento: ['Flag da cancellare: ' + nomi[k0] + '.', 'Peso: ' + att[k0] + '.', 'Valore da scrivere: ' + H2(att[k0]) + '.'] }; }
      const scritto = r.scegli([att[k0], stato & ~att[k0], stato]), dopo = stato & ~scritto, giuste = E2(dopo);
      return { u: '4.3.4', d: 'Un registro di stato segue la regola W1C. ' + legenda + '. Il registro vale ' + H2(stato) + '. Il driver vi scrive ' + H2(scritto) + '. Quanto vale il registro immediatamente dopo? Si risponda in esadecimale.', segnaposto: 'Esadecimale', giuste,
        ok: 'Ogni bit a 1 del valore scritto cancella il proprio flag: da ' + H2(stato) + ' resta ' + H2(dopo) + '.',
        diagnosi: DIAG(giuste, [
          { se: E2(scritto), msg: 'Il valore scritto è la maschera. Per trovare il nuovo stato si azzerano i flag indicati dagli 1 della maschera.' },
          { se: E2(stato), msg: 'Questo è lo stato iniziale. Ogni 1 della maschera cancella il flag corrispondente.' }
        ]),
        altro: 'Si azzerino nel registro i bit che nel valore scritto valgono 1.',
        indizi: ['Il registro vale ' + H2(stato) + '.', 'Il valore scritto, ' + H2(scritto) + ', indica i bit da azzerare.', 'Gli altri bit restano invariati.'],
        svolgimento: ['Prima: ' + H2(stato) + '.', 'Bit cancellati: quelli a 1 in ' + H2(scritto) + '.', 'Dopo: ' + H2(dopo) + '.'] };
    }
  ] });
})();
