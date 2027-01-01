'use strict';
/* Prova del capitolo 5.1: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const H = (v) => '0x' + v.toString(16).toUpperCase(), EH = (v) => { const h = v.toString(16); return [h, '0x' + h, h + 'h']; };

  SL.registraProva('5.1', { domande: [
    // 5.1.1 · una sequenza di scritture in processi diversi, poi una lettura
    (r) => {
      const N = r.int(0, 1) === 0 ? ['A', 'B'] : ['A', 'B', 'C'], ind = r.scegli([0x1000, 0x2000, 0x4000, 0x8000]), k = r.int(2, 4), ops = [], mem = {};
      const usati = new Set(); for (let j = 0; j < k; j++) { let v; do { v = r.int(1, 99); } while (usati.has(v)); usati.add(v); const chi = r.scegli(N); ops.push([chi, v]); mem[chi] = v; }
      const lett = r.scegli(N), v = mem[lett] == null ? 0 : mem[lett], giuste = I(v), ultimo = ops[ops.length - 1][1];
      return { u: '5.1.1', d: 'I processi ' + N.slice(0, -1).join(', ') + ' e ' + N[N.length - 1] + ' eseguono lo stesso programma. Ciascuno ha una copia privata di x a ' + H(ind) + ', inizialmente a 0. ' + ops.map((o) => o[0] + ' scrive ' + o[1] + ' in x').join(', poi ') + '. Infine ' + lett + ' legge x a ' + H(ind) + '. Quale valore trova?', segnaposto: 'Un numero', giuste,
        ok: mem[lett] == null ? lett + ' non ha mai scritto nella propria cella, che vale ancora 0.' : lett + ' ritrova nella sua copia di x l’ultimo valore che vi ha scritto, cioè ' + v + '.',
        diagnosi: DIAG(giuste, [
          { se: I(ultimo), msg: 'L’ultima scrittura è di ' + ops[ops.length - 1][0] + ' e modifica soltanto la sua copia di x. A leggere è ' + lett + '.' },
          { se: I(ops.reduce((x, o) => x + o[1], 0)), msg: 'Ogni scrittura sostituisce il valore precedente nella copia privata di chi scrive. I valori non si sommano.' },
          mem[lett] != null ? { se: I(0), msg: lett + ' ha già modificato la sua copia di x.' } : null
        ]),
        altro: 'Per ricostruire il valore di x si seguano solo le scritture di ' + lett + '.',
        indizi: ['In questo esercizio x è privata e le copie occupano celle distinte.', mem[lett] == null ? lett + ' non compare fra i processi che hanno scritto.' : 'L’ultima scrittura di ' + lett + ' è ' + v + '.', 'La cella di ' + lett + ' contiene ' + v + '.'],
        svolgimento: N.map((x) => 'Cella di ' + x + ': ' + (mem[x] == null ? 0 : mem[x]) + '.').concat([lett + ' legge ' + v + '.']) };
    },
    // 5.1.2 · lo stato dopo un evento, oppure i turni di attesa in coda
    (r) => {
      if (r.int(0, 3) === 0) { const coda = r.mescola(['B', 'C', 'D', 'E', 'F']).slice(0, r.int(1, 4)), giuste = I(coda.length); return { u: '5.1.2', d: 'La coda dei pronti contiene ' + (coda.length === 1 ? 'solo ' : 'nell’ordine ') + coda.join(', ') + '. A esaurisce il time slice. Alla scadenza del turno il processo torna in fondo e lo scheduler sceglie il primo della coda. Durante il confronto non ci sono arrivi, blocchi o terminazioni. Quanti turni di altri processi trascorrono prima che A riceva di nuovo il processore?', segnaposto: 'Un numero', giuste,
        ok: 'A passa all’ultima posizione della coda: ' + coda.concat(['A']).join(', ') + '. È preceduto da ' + coda.length + (coda.length === 1 ? ' processo.' : ' processi.'),
        diagnosi: DIAG(giuste, [
          { se: I(coda.length + 1), msg: 'Il turno di A è escluso dal conteggio. Prima di A tocca a ' + coda.join(', ') + '.' },
          { se: I(0), msg: 'A rientra in fondo alla coda, dietro a chi era già pronto.' }
        ]),
        altro: 'Il numero è diverso. Si scriva la coda dopo il ritorno di A e si contino i processi che lo precedono.',
        indizi: ['A torna pronto, all’ultima posizione della coda.', 'La coda diviene ' + coda.concat(['A']).join(', ') + '.', 'Processi che precedono A: ' + coda.length + '.'],
        svolgimento: ['Coda dopo la scadenza: ' + coda.concat(['A']).join(', ') + '.', 'Turni prima di A: ' + coda.length + '.'] }; }
      const E = r.scegli([
        ['è in esecuzione e chiede una lettura bloccante dal disco. I dati devono ancora arrivare', 'Bloccato', 'Il processo deve attendere i dati prima di poter proseguire.'],
      ['è in esecuzione e si sospende in attesa di un carattere dalla tastiera', 'Bloccato', 'Per proseguire occorre che arrivi il carattere richiesto.'],
      ['è in esecuzione quando scade il suo turno. Ha altri calcoli da svolgere e il kernel lo rimette in coda', 'Pronto', 'Al processo manca soltanto un altro turno di CPU.'],
      ['è bloccato in attesa di dati dal disco. Il gestore lo risveglia e la CPU resta al processo che la stava usando', 'Pronto', 'La lettura è conclusa. L’assegnazione della CPU dipende dallo scheduler.'],
      ['è pronto. Lo scheduler lo sceglie e il dispatcher gli consegna la CPU', 'In esecuzione', 'Dopo la scelta e il ripristino del contesto, il processo usa la CPU.'],
      ['è in esecuzione e conclude normalmente il suo lavoro', 'Terminato', 'Il processo ha concluso l’esecuzione e non riceverà altri turni.']
      ]);
      return { u: '5.1.2', d: 'Un processo ' + E[0] + '. Qual è lo stato del processo subito dopo questo evento?', guida: 'Si scelga la risposta.', o: r.mescola(['Pronto', 'Bloccato', 'In esecuzione', 'Terminato'].map((t) => ({ t, ok: t === E[1], fb: E[2] }))) };
    },
    // 5.1.3 · il contatore salvato, oppure le istruzioni completate
    (r) => {
      const base = r.scegli([0x1000, 0x2400, 0x3000, 0x4800, 0x7000]), L = r.scegli([4, 4, 8]), n = r.int(2, 15), pc = base + L * n;
      if (r.int(0, 2) > 0) { const giuste = EH(pc); return { u: '5.1.3', d: 'Un processo ha inizio all’indirizzo ' + H(base) + '. Le istruzioni sono consecutive, senza salti. Ciascuna occupa ' + L + ' byte. Il timer lo interrompe dopo che ha completato ' + n + ' istruzioni. Quale valore salva il kernel come contatore di programma? Si risponda in esadecimale.', segnaposto: 'Un indirizzo', giuste,
        ok: n + ' × ' + L + ' = ' + L * n + ', che si scrive ' + H(L * n) + '. ' + H(base) + ' + ' + H(L * n) + ' = ' + H(pc) + '.',
        diagnosi: DIAG(giuste, [
          { se: EH(base + n), msg: 'È stato sommato il numero di istruzioni. Ognuna occupa ' + L + ' byte: lo spostamento è ' + L * n + '.' },
          { se: EH(pc - L), msg: H(pc - L) + ' è l’indirizzo dell’ultima istruzione completata. La successiva si trova ' + L + ' byte più avanti.' },
          { se: EH(base + parseInt(String(L * n), 16)), msg: 'Lo spostamento ' + L * n + ' è in base dieci. In esadecimale si scrive ' + H(L * n) + '.' },
          { se: EH(base), msg: 'Il processo riprende dal punto raggiunto: il contatore è avanzato di ' + L * n + ' byte.' }
        ]),
        altro: 'L’indirizzo è diverso. Si moltiplichino le istruzioni per ' + L + ' e si sommi il risultato, in esadecimale, a ' + H(base) + '.',
        indizi: [n + ' istruzioni occupano ' + L * n + ' byte.', L * n + ' = ' + Math.floor(L * n / 16) + ' × 16 + ' + (L * n) % 16 + ', cioè ' + H(L * n) + '.', H(base) + ' + ' + H(L * n) + ' = ' + H(pc) + '.'],
        svolgimento: ['Byte percorsi: ' + n + ' × ' + L + ' = ' + L * n + '.', L * n + ' = ' + H(L * n) + '.', 'Contatore salvato: ' + H(pc) + '.'] }; }
      const giuste = I(n);
      return { u: '5.1.3', d: 'Un processo ha inizio all’indirizzo ' + H(base) + '. Esegue in sequenza istruzioni senza salti, ciascuna di ' + L + ' byte. Al cambio di contesto il kernel salva il contatore di programma ' + H(pc) + '. Quante istruzioni aveva completato?', segnaposto: 'Un numero', giuste,
        ok: H(pc) + ' − ' + H(base) + ' = ' + H(L * n) + ', cioè ' + L * n + ' byte. ' + L * n + ' ÷ ' + L + ' = ' + n + '.',
        diagnosi: DIAG(giuste, [
          { se: I(L * n), msg: 'Questi sono i byte percorsi. Ogni istruzione ne occupa ' + L + '.' },
          { se: I(n + 1), msg: 'Il contatore indica l’istruzione successiva, ancora da eseguire.' },
          { se: I(n - 1), msg: 'Le istruzioni completate sono tutte quelle che precedono l’indirizzo salvato.' }
        ]),
        altro: 'Il numero è diverso. Si sottragga l’indirizzo iniziale dal contatore salvato e si divida per ' + L + '.',
        indizi: ['Differenza: ' + H(pc) + ' − ' + H(base) + ' = ' + H(L * n) + '.', H(L * n) + ' vale ' + L * n + ' in base dieci.', L * n + ' ÷ ' + L + ' = ' + n + '.'],
        svolgimento: ['Byte percorsi: ' + H(L * n) + ' = ' + L * n + '.', 'Istruzioni: ' + L * n + ' ÷ ' + L + ' = ' + n + '.'] };
    },
    // 5.1.4 · una voce della tabella, oppure la coda in cui si trova un PCB
    (r) => {
      if (r.int(0, 1) === 0) { const bl = r.mescola([2, 3, 4, 5, 6, 7, 9, 11, 12, 14]).slice(0, 4), pag = r.int(0, 3), giuste = I(bl[pag]); return { u: '5.1.4', d: 'Il dispatcher attiva la tabella delle pagine indicata nel PCB di un processo. La tabella associa le pagine 0, 1, 2 e 3 ai blocchi ' + bl.slice(0, 3).join(', ') + ' e ' + bl[3] + ' della memoria fisica. Il processo accede a un indirizzo della pagina ' + pag + '. In quale blocco si trova il dato?', segnaposto: 'Un numero', giuste,
        ok: 'La voce della pagina ' + pag + ' indica il blocco ' + bl[pag] + '.',
        diagnosi: DIAG(giuste, [
          pag > 0 ? { se: I(bl[pag - 1]), msg: 'Il blocco ' + bl[pag - 1] + ' corrisponde alla pagina ' + (pag - 1) + '. Le pagine sono numerate da 0.' } : null,
          { se: I(pag), msg: 'Questo è il numero della pagina. Il blocco si legge nella tabella.' }
        ]),
        altro: 'Il numero è diverso. Si contino le voci della tabella a partire dalla pagina 0.',
        indizi: ['La pagina 0 corrisponde al blocco ' + bl[0] + '.', 'Le voci seguono l’ordine delle pagine: ' + bl.join(', ') + '.', 'Pagina ' + pag + ' → blocco ' + bl[pag] + '.'],
        svolgimento: ['Pagine 0, 1, 2, 3 → blocchi ' + bl.join(', ') + '.', 'Pagina ' + pag + ' → blocco ' + bl[pag] + '.'] }; }
      const E = r.scegli([
        ['è sospeso in attesa della lettura richiesta al disco D. La lettura è ancora in corso', 'Nella coda di attesa del disco D', 'Il processo è bloccato perché i dati richiesti al disco D non sono ancora disponibili.'],
      ['attendeva la risposta del disco D. Il gestore lo ha risvegliato e un altro processo prosegue il turno', 'Nella coda dei pronti', 'La condizione di attesa è soddisfatta. Il processo deve ancora ottenere la CPU.'],
      ['ha esaurito il time slice e ha ancora calcoli da svolgere. La CPU è passata a un altro processo', 'Nella coda dei pronti', 'Il processo può proseguire al prossimo turno.'],
      ['è sospeso in attesa di un pacchetto di rete che deve ancora arrivare', 'Nella coda di attesa della scheda di rete', 'Per proseguire occorre ricevere il pacchetto atteso dalla rete.']
      ]);
      return { u: '5.1.4', d: 'Un processo ' + E[0] + '. Nel modello del capitolo, quale coda contiene un riferimento al PCB del processo descritto?', guida: 'Si scelga la risposta.', o: r.mescola(['Nella coda dei pronti', 'Nella coda di attesa del disco D', 'Nella coda di attesa della scheda di rete'].map((t) => ({ t, ok: t === E[1], fb: E[2] }))) };
    }
  ] });
})();
