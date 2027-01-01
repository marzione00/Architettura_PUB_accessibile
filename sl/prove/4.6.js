'use strict';
/* Prova del capitolo 4.6: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const CON = (v, coda) => I(v).concat(coda.map((c) => v + c));
  const TB = v => CON(v, ['tb', 'terabyte']);
  const US = v => {
    const numeri = I(v);
    if (numeri.length > 1) numeri.push(numeri[1].replace(/\./g, ' '));
    return numeri.flatMap(x => [x, ...['µs', 'μs', 'us', 'microsecondi'].flatMap(u => [x + u, x + ' ' + u])]);
  };
  const H2 = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0'), E2 = (v) => { const h = v.toString(16), l = h.padStart(2, '0'); return Array.from(new Set([l, '0x' + l, l + 'h', h, '0x' + h, h + 'h'])); };
  const B8 = (v) => { const b = v.toString(2).padStart(8, '0'); return b.slice(0, 4) + ' ' + b.slice(4); };

  SL.registraProva('4.6', { domande: [
    // 4.6.1 · capacità utile, oppure guasti sopportati
    (r) => {
      const liv = r.scegli(['0', '1', '5', '6', '10']), n = liv === '10' ? r.scegli([4, 6, 8]) : r.scegli([4, 5, 6, 8]), c = r.scegli([1, 2, 4, 8]);
      const utili = { 0: n, 1: 1, 5: n - 1, 6: n - 2, 10: n / 2 }[liv], sopporta = { 0: 0, 1: n - 1, 5: 1, 6: 2, 10: 1 }[liv];
      const testa = n + ' dischi da ' + c + ' TB sono organizzati in RAID ' + liv + (liv === '10' ? ', con due dischi per specchio' : liv === '1' ? ', ciascuno con una copia completa' : '') + '. ';
      if (r.int(0, 2) > 0) { const v = utili * c, giuste = TB(v); return { u: '4.6.1', d: testa + 'Qual è la capacità utile, in terabyte?', segnaposto: 'Un numero', giuste,
        ok: (liv === '0' ? 'Senza ridondanza tutti i dischi contengono dati' : liv === '1' ? 'Ogni disco contiene una copia completa del volume' : liv === '5' ? 'La parità occupa l’equivalente di un disco' : liv === '6' ? 'Le due parità occupano l’equivalente di due dischi' : 'Ogni coppia ha la capacità di un disco') + '. La capacità utile è ' + utili + ' × ' + c + ' = ' + v + ' TB.',
        diagnosi: DIAG(giuste, [
          { se: TB(n * c), msg: 'Questa è la capacità grezza. Una parte dello spazio è destinata alla ridondanza.' },
          liv === '6' ? { se: TB((n - 1) * c), msg: 'Questa è la capacità di un RAID 5. In RAID 6 ogni striscia ha due blocchi di parità.' } : null,
          liv === '5' ? { se: TB((n - 2) * c), msg: 'Questa è la capacità di un RAID 6. In RAID 5 ogni striscia ha un solo blocco di parità.' } : null,
          liv === '10' ? { se: TB(c), msg: 'Ogni coppia offre ' + c + ' TB. Il volume comprende ' + n / 2 + ' coppie.' } : null,
          liv === '1' && n % 2 === 0 ? { se: TB(n * c / 2), msg: 'Con queste copie complete, per rappresentare tutti i dati basta lo spazio di un disco.' } : null
        ]),
        altro: 'La capacità grezza è ' + n * c + ' TB. ' + (liv === '0' ? 'Tutto lo spazio è disponibile per i dati.' : liv === '1' ? 'Il contenuto è identico su tutti i dischi.' : liv === '10' ? 'Per ogni coppia si conta la capacità di un solo disco.' : 'Si sottragga lo spazio occupato dalla parità distribuita.'),
        indizi: ['La capacità di un disco è ' + c + ' TB.', 'Per i dati resta ' + (utili === 1 ? 'la capacità di un disco.' : 'l’equivalente di ' + utili + ' dischi.'), utili + ' × ' + c + ' = ' + v + ' TB.'],
        svolgimento: ['La capacità grezza è ' + n + ' × ' + c + ' = ' + n * c + ' TB.', 'La ridondanza occupa ' + (n - utili) + ' × ' + c + ' = ' + (n - utili) * c + ' TB.', 'La capacità utile è ' + n * c + ' − ' + (n - utili) * c + ' = ' + v + ' TB.'] }; }
      const giuste = I(sopporta);
      return { u: '4.6.1', d: testa + 'Qual è il numero massimo di guasti che il volume tollera per qualsiasi scelta dei dischi guasti, prima di ogni riparazione? Si assumano integri tutti gli altri dischi.', segnaposto: 'Un numero', giuste,
        ok: liv === '0' ? 'Nessuno, poiché ogni blocco esiste in una sola copia.' : liv === '1' ? 'È sufficiente che resti un disco: ' + n + ' − 1 = ' + sopporta + '.' : liv === '5' ? 'Con una parità per striscia il controller ricostruisce un solo blocco mancante.' : liv === '6' ? 'Con due parità indipendenti il controller ricostruisce fino a due blocchi mancanti per striscia.' : 'Un guasto è sempre tollerato. Due guasti nella stessa coppia renderebbero inaccessibili entrambe le copie dei suoi blocchi.',
        diagnosi: DIAG(giuste, [
          liv === '10' ? { se: I(n / 2), msg: 'Con un guasto per coppia il volume resta leggibile. Occorre considerare anche il caso in cui entrambi i dischi di una coppia si guastano.' } : null,
          liv === '0' ? { se: I(1), msg: 'RAID 0 è privo di copie e di parità, e il primo guasto comporta la perdita di alcuni blocchi.' } : null,
          liv === '5' ? { se: I(2), msg: 'Due guasti sono il limite di RAID 6. RAID 5 ha una sola parità.' } : null,
          liv === '6' ? { se: I(1), msg: 'Un guasto è il limite di RAID 5. RAID 6 ha due parità.' } : null,
          liv === '1' ? { se: I(n), msg: 'Deve restare almeno un disco con la copia.' } : null
        ]),
        altro: 'Si cerchi il minor numero di guasti che può rendere il volume incompleto. La tolleranza garantita è inferiore di uno.',
        indizi: liv === '0' ? ['Ogni blocco si trova su un solo disco.', 'Copie e parità sono assenti.', 'Nessun guasto è tollerato: 0.'] : liv === '1' ? ['Ogni disco contiene tutto il volume.', 'È sufficiente un superstite.', n + ' − 1 = ' + sopporta + '.'] : liv === '10' ? ['Ogni blocco ha due copie, sui due dischi di una coppia.', 'Il caso peggiore è costituito da due guasti nella medesima coppia.', 'Il numero garantito è 1.'] : ['Ogni striscia ha ' + (liv === '5' ? 'una parità' : 'due parità') + '.', 'Ogni disco guasto sottrae un blocco a ciascuna striscia. Le relazioni di parità sono indipendenti.', 'Guasti tollerati: ' + sopporta + '.'],
        svolgimento: [liv === '0' ? 'Protezione: nessuna.' : liv === '1' ? 'Copie complete: ' + n + '.' : liv === '10' ? 'Copie di ogni blocco: 2, nella medesima coppia.' : 'Parità per striscia: ' + sopporta + '.', 'Numero di guasti sempre tollerato: ' + sopporta + '.'] };
    },
    // 4.6.2 · parità, parità aggiornata, oppure byte ricostruito
    (r) => {
      let a, b, n; do { a = r.int(1, 255); b = r.int(1, 255); n = r.int(0, 255); } while (a === b || n === a || n === b || (a ^ b) === n);
      const cosa = r.int(0, 2), pv = a ^ b, pn = n ^ b;
      if (cosa === 0) { const giuste = E2(pv); return { u: '4.6.2', d: 'In una striscia RAID 5 con due blocchi di dati si considerano i byte nella stessa posizione. A = ' + H2(a) + ' e B = ' + H2(b) + '. Quanto vale la parità P? Si risponda in esadecimale.', segnaposto: 'Un byte', giuste,
        ok: B8(a) + ' XOR ' + B8(b) + ' = ' + B8(pv) + ', cioè ' + H2(pv) + '.',
        diagnosi: DIAG(giuste, [
          { se: E2(a | b), msg: 'Questo è OR. XOR dà 0 dove entrambi i bit valgono 1.' },
          { se: E2(a & b), msg: 'Questo è AND. XOR segnala le colonne in cui i bit sono diversi.' },
          { se: E2((a + b) & 255), msg: 'Questo valore coincide con gli otto bit meno significativi della somma. Lo XOR opera colonna per colonna, senza riporti.' }
        ]),
        altro: 'Il valore è diverso. Si scrivano i due byte in binario e si confrontino le colonne.',
        indizi: ['P = A XOR B.', H2(a) + ' è ' + B8(a) + ', ' + H2(b) + ' è ' + B8(b) + '.', 'Il risultato è ' + B8(pv) + '.'],
        svolgimento: ['A = ' + B8(a) + '.', 'B = ' + B8(b) + '.', 'P = ' + B8(pv) + ' = ' + H2(pv) + '.'] }; }
      if (cosa === 1) { const giuste = E2(pn); return { u: '4.6.2', d: 'In una striscia RAID 5 il byte di parità vale P = ' + H2(pv) + '. Il byte corrispondente di A, che valeva ' + H2(a) + ', è riscritto con ' + H2(n) + '. Quanto vale la nuova parità? Si risponda in esadecimale.', segnaposto: 'Un byte', giuste,
        ok: H2(pv) + ' XOR ' + H2(a) + ' = ' + H2(b) + ', e ' + H2(b) + ' XOR ' + H2(n) + ' = ' + H2(pn) + '.',
        diagnosi: DIAG(giuste, [
          { se: E2(pv ^ n), msg: 'Lo XOR della parità precedente con il nuovo A dà ' + H2(pv ^ n) + '. Manca ancora lo XOR con ' + H2(a) + '.' },
          { se: E2(a ^ n), msg: 'Questo è lo XOR fra il valore precedente e il nuovo di A. Va applicato alla parità precedente, ' + H2(pv) + '.' },
          { se: E2(pv), msg: 'Questa è la vecchia parità. Cambiando un solo byte di A cambia anche il corrispondente byte di parità.' }
        ]),
        altro: 'Il valore è diverso. Si applichino alla parità precedente due XOR: con il valore precedente di A e con il nuovo.',
        indizi: ['P nuova = P precedente XOR A precedente XOR A nuovo.', H2(pv) + ' XOR ' + H2(a) + ' = ' + H2(b) + '.', H2(b) + ' XOR ' + H2(n) + ' = ' + H2(pn) + '.'],
        svolgimento: [H2(pv) + ' XOR ' + H2(a) + ' = ' + H2(b) + ': è il contributo degli altri dati.', H2(b) + ' XOR ' + H2(n) + ' = ' + H2(pn) + '.'] }; }
      const giuste = E2(a);
      return { u: '4.6.2', d: 'Una striscia RAID 5 contiene due blocchi di dati A e B e la parità P. Il disco di A si guasta. Nella stessa posizione degli altri due blocchi si leggono B = ' + H2(b) + ' e la parità P = ' + H2(pv) + '. Quanto valeva A? Si risponda in esadecimale.', segnaposto: 'Un byte', giuste,
        ok: B8(b) + ' XOR ' + B8(pv) + ' = ' + B8(a) + ', cioè ' + H2(a) + '.',
        diagnosi: DIAG(giuste, [
          { se: E2(b | pv), msg: 'Questo è OR. Per ricavare il blocco mancante occorre XOR.' },
          { se: E2(b & pv), msg: 'Questo è AND. Per ricavare il blocco mancante occorre XOR.' },
          { se: E2(pv), msg: 'La parità da sola contiene anche il contributo di B, che va rimosso con uno XOR.' }
        ]),
        altro: 'Il valore è diverso. Si calcoli B XOR P in binario.',
        indizi: ['A = B XOR P.', H2(b) + ' è ' + B8(b) + ', ' + H2(pv) + ' è ' + B8(pv) + '.', 'Il risultato è ' + B8(a) + '.'],
        svolgimento: ['B = ' + B8(b) + '.', 'P = ' + B8(pv) + '.', 'A = ' + B8(a) + ' = ' + H2(a) + '.'] };
    },
    // 4.6.3 · la pagina corrente, oppure le pagine invalide
    (r) => {
      const s = r.int(0, 3), k = r.int(2, 4), f = r.int(s + 2, 12), ultima = f + k - 1, lista = Array.from({ length: k }, (_, j) => 'P' + (f + j));
      const testa = 'In un’unità a stato solido una pagina logica si trova nella pagina fisica P' + s + '. Per ' + k + ' aggiornamenti consecutivi il controller usa le pagine libere ' + lista.slice(0, -1).join(', ') + ' e ' + lista[k - 1] + ', in quest’ordine. Nessun blocco viene cancellato. ';
      if (r.int(0, 1) === 0) { const giuste = ['p' + ultima, String(ultima)]; return { u: '4.6.3', d: testa + 'In quale pagina fisica si trova alla fine il valore corrente?', segnaposto: 'Una pagina', giuste,
        ok: 'La mappa cambia a ogni aggiornamento. Alla fine indica P' + ultima + '.',
        diagnosi: DIAG(giuste, [
          { se: ['p' + s, String(s)], msg: 'La pagina di partenza conserva il dato iniziale. La mappa cambia già al primo aggiornamento.' },
          { se: ['p' + f, String(f)], msg: 'P' + f + ' riceve il primo aggiornamento. ' + (k === 2 ? 'Segue un secondo aggiornamento.' : 'Ne seguono altri ' + (k - 1) + '.') },
          { se: ['p' + (ultima + 1), String(ultima + 1)], msg: 'Le pagine usate per i nuovi valori sono ' + k + ', da P' + f + ' a P' + ultima + '.' }
        ]),
        altro: 'Si segua la voce della mappa dopo ogni scrittura, fino all’ultima pagina della sequenza.',
        indizi: ['Il primo aggiornamento è scritto in P' + f + '.', 'Gli aggiornamenti sono ' + k + '.', 'L’ultimo è scritto in P' + ultima + '.'],
        svolgimento: lista.map((x, j) => 'Aggiornamento ' + (j + 1) + ': ' + x + '.').concat(['La mappa indica P' + ultima + '. Sono invalide ' + ['P' + s].concat(lista.slice(0, -2)).join(', ') + ' e ' + lista[k - 2] + '.']) }; }
      const giuste = I(k);
      return { u: '4.6.3', d: testa + 'Quante pagine fisiche contengono alla fine versioni superate di quel dato?', segnaposto: 'Un numero', giuste,
        ok: 'Sono invalide ' + ['P' + s].concat(lista.slice(0, -2)).join(', ') + ' e ' + lista[k - 2] + '. Solo P' + ultima + ' contiene la versione corrente.',
        diagnosi: DIAG(giuste, [
          { se: I(k - 1), msg: 'Anche la pagina di partenza, P' + s + ', contiene una versione superata.' },
          { se: I(k + 1), msg: 'L’ultima pagina scritta, P' + ultima + ', contiene la versione corrente.' },
          { se: I(1), msg: 'Ogni aggiornamento rende invalida la pagina precedente. Gli aggiornamenti sono ' + k + '.' }
        ]),
        altro: 'Il numero è diverso. Si elenchino le pagine che hanno contenuto il dato e si escluda l’ultima.',
        indizi: ['Il dato ha occupato P' + s + ' e ' + k + ' pagine nuove.', 'Complessivamente sono ' + (k + 1) + ' pagine, e soltanto l’ultima è valida.', (k + 1) + ' − 1 = ' + k + '.'],
        svolgimento: ['Pagine che hanno contenuto il dato: ' + (k + 1) + '.', 'Valida: P' + ultima + '.', 'Le pagine invalide sono ' + k + ' (' + ['P' + s].concat(lista.slice(0, -1)).join(', ') + ').'] };
    },
    // 4.6.4 · latenza di una scrittura, oppure amplificazione
    (r) => {
      const v = r.int(1, 7), tr = r.scegli([25, 50]), tp = r.scegli([200, 250, 300]), te = r.scegli([1500, 2000, 3000]), cosa = r.int(0, 3);
      const testa = 'In un SSD le operazioni avvengono in sequenza su pagine di uguale dimensione. La lettura di una pagina richiede ' + tr + ' µs, la programmazione ' + tp + ' µs, la cancellazione di un blocco ' + te + ' µs. ';
      if (cosa === 3) { const giuste = US(tp); return { u: '4.6.4', d: testa + 'Il computer richiede la scrittura di una pagina. Il controller la programma subito in una pagina libera. Un altro blocco contiene ' + (v === 1 ? 'una pagina valida' : v + ' pagine valide') + '. Quanto dura la scrittura, in microsecondi?', letterale: true, segnaposto: 'Intero in µs', giuste,
        ok: 'Con una pagina già libera è sufficiente la programmazione richiesta: ' + tp + ' µs.',
        diagnosi: DIAG(giuste, [
          { se: US(v * (tr + tp) + te + tp), msg: 'Nessun blocco va recuperato: la pagina libera è già disponibile.' },
          { se: US(tp + te), msg: 'La pagina libera è già cancellata. In questa richiesta non si attende alcuna cancellazione.' }
        ]),
        altro: 'Il valore è diverso. Si determinino le operazioni necessarie quando una pagina libera è già disponibile.',
        indizi: ['Nessuna migrazione è necessaria.', 'Nessuna cancellazione è necessaria.', 'Resta la programmazione: ' + tp + ' µs.'],
        svolgimento: ['Migrazioni: nessuna.', 'Cancellazione: nessuna.', 'Programmazione richiesta: ' + tp + ' µs.'] }; }
      const coda = 'Il computer chiede di scrivere una pagina. Prima di servirlo, il controller deve recuperare un blocco con ' + (v === 1 ? 'una pagina valida' : v + ' pagine valide') + '. Il recupero comprende la copia dei dati validi e la cancellazione del blocco. ';
      if (cosa === 2) { const giuste = I(v + 1); return { u: '4.6.4', d: testa + coda + 'Quanto vale l’amplificazione di scrittura?', segnaposto: 'Un numero', giuste,
        ok: (v === 1 ? 'Una copia' : v + ' copie') + ' più la pagina richiesta: ' + (v + 1) + ' programmazioni per una pagina.',
        diagnosi: DIAG(giuste, [
          { se: I(v), msg: 'Al numero delle copie va aggiunta la programmazione richiesta dal computer.' },
          { se: I(1), msg: 'Il rapporto vale 1 quando si programma solo la pagina richiesta. Qui si programmano anche le copie dei dati validi.' }
        ]),
        altro: 'Si contino tutte le pagine programmate, compresa quella richiesta. Il denominatore è 1.',
        indizi: [(v === 1 ? 'Si copia una pagina.' : 'Si copiano ' + v + ' pagine.'), 'Si scrive anche la pagina richiesta.', (v + 1) + ' ÷ 1 = ' + (v + 1) + '.'],
        svolgimento: ['Programmazioni per le copie: ' + v + '.', 'Programmazione richiesta: 1.', 'Amplificazione: ' + (v + 1) + '.'] }; }
      const tot = v * (tr + tp) + te + tp, giuste = US(tot);
      return { u: '4.6.4', d: testa + coda + 'Quanto dura la scrittura, in microsecondi?', letterale: true, segnaposto: 'Intero in µs', giuste,
        ok: 'Per le copie occorrono ' + v + ' × ' + (tr + tp) + ' = ' + v * (tr + tp) + ' µs. Con la cancellazione e la scrittura richiesta si ottengono ' + v * (tr + tp) + ' + ' + te + ' + ' + tp + ' = ' + tot + ' µs.',
        diagnosi: DIAG(giuste, [
          { se: US(tot - tp), msg: 'Alle copie e alla cancellazione si aggiunge la programmazione della pagina richiesta, ' + tp + ' µs.' },
          { se: US(v * tp + te + tp), msg: 'Ogni migrazione comprende anche la lettura della pagina: ' + (tr + tp) + ' µs.' },
          { se: US(te + tp), msg: 'Al tempo di cancellazione e programmazione si aggiunge il tempo per copiare i dati validi.' },
          { se: US(v * (tr + tp) + tp), msg: 'Il recupero comprende anche la cancellazione del blocco, ' + te + ' µs.' }
        ]),
        altro: 'Il valore è diverso. Si sommino migrazioni, cancellazione e scrittura richiesta.',
        indizi: ['Una migrazione: ' + tr + ' + ' + tp + ' = ' + (tr + tp) + ' µs.', 'Migrazioni: ' + v + ' × ' + (tr + tp) + ' = ' + v * (tr + tp) + ' µs.', v * (tr + tp) + ' + ' + te + ' + ' + tp + ' = ' + tot + '.'],
        svolgimento: ['Migrazioni: ' + v + ' × ' + (tr + tp) + ' = ' + v * (tr + tp) + ' µs.', 'Cancellazione: ' + te + ' µs.', 'Scrittura richiesta: ' + tp + ' µs.', 'Latenza: ' + tot + ' µs.'] };
    }
  ] });
})();
