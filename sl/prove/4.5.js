'use strict';
/* Prova del capitolo 4.5: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const CON = (v, coda) => I(v).concat(coda.map((c) => v + c));
  // Conserva punti e spazi delle migliaia senza confonderli con la virgola decimale.
  const interoConUnita = (v, unita) => {
    const numeri = I(v);
    if (numeri.length > 1) numeri.push(numeri[1].replace(/\./g, ' '));
    return numeri.flatMap(n => [n, ...unita.flatMap(u => [n + u, n + ' ' + u])]);
  };
  const MS = (v) => CON(v, ['ms', 'millisecondi']), US = (v) => interoConUnita(v, ['µs', 'μs', 'us', 'microsecondi']), CIL = (v) => CON(v, ['cilindri']);
  const FR = { 1: 'un quarto di giro', 2: 'mezzo giro', 3: 'tre quarti di giro' };
  const frequenza = (rpm) => {
    const f = rpm / 60;
    const valori = Number.isInteger(f) ? [f] : [Math.round(f * 100) / 100, Math.round(f * 10) / 10];
    return { se: valori.flatMap(MS), msg: 'Dividendo i giri al minuto per 60 si ottengono i giri al secondo. Per la durata in millisecondi di un giro si calcola 60 000 ÷ ' + rpm + '.' };
  };

  SL.registraProva('4.5', { domande: [
    // 4.5.1 · durata di un giro, attesa media, oppure tempo fino al primo byte
    (r) => {
      const D = r.scegli([[3000, 20, [1, 2, 3]], [5000, 12, [1, 2, 3]], [7500, 8, [1, 2, 3]], [15000, 4, [1, 2, 3]], [6000, 10, [2]], [10000, 6, [2]]]), rpm = D[0], giro = D[1], cosa = r.int(0, 3);
      if (cosa === 0) { const giuste = MS(giro); return { u: '4.5.1', d: 'Un disco ruota a ' + rpm + ' giri al minuto. Quanti millisecondi dura un giro?', segnaposto: 'Un numero', giuste,
        ok: '60 000 ÷ ' + rpm + ' = ' + giro + ' ms.',
        diagnosi: DIAG(giuste, [
          frequenza(rpm),
          { se: MS(giro / 2), msg: 'Il valore corrisponde a metà giro. Un giro intero dura il doppio.' }
        ]),
        altro: 'Per ricavare il periodo in millisecondi si divide 60 000 per il numero di giri compiuti in un minuto.',
        indizi: ['Un minuto vale 60 000 ms.', 'In tale tempo il disco compie ' + rpm + ' giri.', '60 000 ÷ ' + rpm + ' = ' + giro + '.'],
        svolgimento: ['Millisecondi in un minuto: 60 000.', 'Giri in un minuto: ' + rpm + '.', 'Un giro: ' + giro + ' ms.'] }; }
      if (cosa === 1) { const giuste = MS(giro / 2); return { u: '4.5.1', d: 'Un disco ruota a ' + rpm + ' giri al minuto. Al termine del seek tutte le posizioni angolari sono equiprobabili. Quanti millisecondi dura in media il ritardo di rotazione?', segnaposto: 'Un numero', giuste,
        ok: 'Un giro dura ' + giro + ' ms. Con posizioni angolari equiprobabili si attende in media mezzo giro, cioè ' + giro / 2 + ' ms.',
        diagnosi: DIAG(giuste, [
          { se: MS(giro), msg: 'Questa è la durata di un giro intero. In media il settore dista mezzo giro.' },
          frequenza(rpm)
        ]),
        altro: 'Il ritardo medio corrisponde alla metà del tempo necessario per un giro.',
        indizi: ['Per ricavare la durata di un giro si dividono 60 000 ms per ' + rpm + '.', 'Un giro dura ' + giro + ' ms.', 'Metà giro: ' + giro / 2 + ' ms.'],
        svolgimento: ['Un giro: 60 000 ÷ ' + rpm + ' = ' + giro + ' ms.', 'Attesa media: ' + giro + ' ÷ 2 = ' + giro / 2 + ' ms.'] }; }
      const k = r.scegli(D[2]), s = r.int(2, 12), rot = giro * k / 4, v = s + rot, giuste = MS(v);
      return { u: '4.5.1', d: 'Un disco ruota a ' + rpm + ' giri al minuto. Il seek dura ' + s + ' ms. Al termine del seek il disco deve compiere ancora ' + FR[k] + ' prima che passi il settore richiesto. Quanti millisecondi trascorrono dall’inizio del seek all’inizio della lettura?', segnaposto: 'Un numero', giuste,
        ok: 'Un giro dura ' + giro + ' ms. Per ' + FR[k] + (rot === 1 ? ' occorre 1 ms.' : ' occorrono ' + rot + ' ms.') + ' Il tempo totale è ' + s + ' + ' + rot + ' = ' + v + ' ms.',
        diagnosi: DIAG(giuste, [
          { se: MS(rot), msg: rot === s ? 'Seek e attesa durano entrambi ' + s + ' ms. Il tempo richiesto comprende le due durate.' : 'Il ritardo di rotazione va sommato al seek di ' + s + ' ms.' },
          { se: MS(s + giro), msg: 'Questo tempo comprende un giro intero. Dopo il seek il disco deve compiere solo ' + FR[k] + '.' },
          k !== 2 ? { se: MS(s + giro / 2), msg: 'Mezzo giro darebbe il ritardo medio per posizioni equiprobabili. In questa lettura il disco deve compiere ' + FR[k] + '.' } : null,
          { se: MS(s), msg: 'Questo è il solo seek. Segue l’attesa che il settore giunga sotto la testina.' }
        ]),
        altro: 'Al seek si aggiunge il tempo necessario a compiere la frazione di giro indicata.',
        indizi: ['Un giro dura 60 000 ÷ ' + rpm + ' = ' + giro + ' ms.', 'La frazione mancante vale ' + giro + ' × ' + k + ' ÷ 4 = ' + rot + ' ms.', s + ' + ' + rot + ' = ' + v + '.'],
        svolgimento: ['Un giro: ' + giro + ' ms.', 'Rotazione residua: ' + rot + ' ms.', 'Seek: ' + s + ' ms.', 'Inizio della lettura: ' + v + ' ms.'] };
    },
    // 4.5.2 · ultimo blocco, byte di partenza, oppure tempo di servizio
    (r) => {
      const b = r.scegli([512, 1024, 2048, 4096]), l = r.int(1, 200), n = r.scegli([4, 8, 16, 32, 64]), cosa = r.int(0, 2);
      if (cosa === 0) { const v = l + n - 1, giuste = I(v); return { u: '4.5.2', d: 'Una lettura ha inizio al blocco ' + l + ' e comprende ' + n + ' blocchi consecutivi. Qual è il numero dell’ultimo blocco letto?', segnaposto: 'Un numero', giuste,
        ok: l + ' + ' + n + ' − 1 = ' + v + '.',
        diagnosi: DIAG(giuste, [
          { se: I(l + n), msg: 'Il blocco ' + l + ' è già compreso nel conteggio: l’ultimo è ' + l + ' + ' + n + ' − 1.' },
          { se: I(n), msg: 'Questo è il numero dei blocchi. Il primo blocco è quello di numero ' + l + '.' },
          { se: I(v - 1), msg: 'L’intervallo da ' + l + ' a ' + (v - 1) + ', estremi inclusi, comprende ' + (n - 1) + ' blocchi.' }
        ]),
        altro: 'Il blocco iniziale è compreso fra i ' + n + ' da leggere. Dopo il blocco ' + l + ' ne restano ' + (n - 1) + '.',
        indizi: ['Il primo blocco ha numero ' + l + '.', 'Ne seguono altri ' + (n - 1) + '.', l + ' + ' + (n - 1) + ' = ' + v + '.'],
        svolgimento: ['Primo: ' + l + '.', 'Ultimo: ' + l + ' + ' + n + ' − 1 = ' + v + '.'] }; }
      if (cosa === 1) { const v = l * b, giuste = interoConUnita(v, ['byte']); return { u: '4.5.2', d: 'I blocchi di un disco contengono ' + b + ' byte. Blocchi e byte sono numerati da zero. A quale byte ha inizio il blocco ' + l + '?', letterale: true, segnaposto: 'Numero intero', giuste,
        ok: l + ' × ' + b + ' = ' + v + '.',
        diagnosi: DIAG(giuste, [
          { se: I((l + 1) * b), msg: l === 1 ? 'Prima del blocco 1 c’è soltanto il blocco 0.' : 'Prima del blocco ' + l + ' ci sono ' + l + ' blocchi, dal numero 0 al numero ' + (l - 1) + '.' },
          { se: I((l - 1) * b), msg: 'La numerazione inizia da 0. Prima del blocco ' + l + (l === 1 ? ' c’è un blocco intero.' : ' ci sono ' + l + ' blocchi interi.') },
          { se: I(l + b), msg: 'Numero del blocco e dimensione vanno moltiplicati.' }
        ]),
        altro: 'Il prodotto del numero del blocco per la sua dimensione indica il byte iniziale. È sufficiente scrivere l’intero in cifre.',
        indizi: [(l === 1 ? 'Il blocco 0 precede il blocco 1.' : 'Il blocco ' + l + ' è preceduto da ' + l + ' blocchi.'), 'Ogni blocco occupa ' + b + ' byte.', l + ' × ' + b + ' = ' + v + '.'],
        svolgimento: ['Blocchi precedenti: ' + l + '.', 'Byte: ' + l + ' × ' + b + ' = ' + v + '.'] }; }
      const s = r.int(2, 9), rot = r.int(1, 5), byte = n * b, tras = byte / 128, v = (s + rot) * 1000 + tras, giuste = US(v);
      return { u: '4.5.2', d: 'Un disco legge ' + n + ' blocchi consecutivi da ' + b + ' byte. Il posizionamento iniziale comprende ' + s + ' ms di seek e ' + rot + ' ms di ritardo di rotazione. Il trasferimento prosegue senza interruzioni a 128 byte/µs. Qual è il tempo di servizio in microsecondi?', letterale: true, segnaposto: 'Intero in µs', giuste,
        ok: (s + rot) + ' ms sono ' + (s + rot) * 1000 + ' µs. Il trasferimento richiede ' + byte + ' ÷ 128 = ' + tras + ' µs e il servizio dura in tutto ' + v + ' µs.',
        diagnosi: DIAG(giuste, [
          { se: US(s + rot + tras), msg: 'Per sommare i tempi occorre una sola unità di misura. Il posizionamento dura ' + (s + rot) + ' ms, cioè ' + (s + rot) * 1000 + ' µs.' },
          { se: US(tras), msg: 'Questo è il solo trasferimento. Mancano seek e rotazione.' },
          { se: US((s + rot) * 1000), msg: 'Questo è il solo posizionamento. Manca il trasferimento.' },
          { se: US(n * (s + rot) * 1000 + tras), msg: 'Il posizionamento precede il trasferimento continuo di tutti i blocchi. Si conta una sola volta.' }
        ]),
        altro: 'Il tempo di servizio è la somma del posizionamento e del trasferimento, entrambi espressi in microsecondi.',
        indizi: ['Posizionamento: ' + s + ' + ' + rot + ' = ' + (s + rot) + ' ms, cioè ' + (s + rot) * 1000 + ' µs.', 'Byte: ' + n + ' × ' + b + ' = ' + byte + '. Trasferimento: ' + byte + ' ÷ 128 = ' + tras + ' µs.', (s + rot) * 1000 + ' + ' + tras + ' = ' + v + '.'],
        svolgimento: ['Seek e ritardo di rotazione: (' + s + ' + ' + rot + ') × 1000 = ' + (s + rot) * 1000 + ' µs.', 'Byte richiesti: ' + byte + '.', 'Trasferimento: ' + tras + ' µs.', 'Servizio: ' + v + ' µs.'] };
    },
    // 4.5.3 · il cammino della testina
    (r) => {
      // A parità di distanza mantiene la precedenza di chi è arrivato prima, anche dopo un accesso in cache.
      const giro = (pos, coda, sstf) => {
        const q = coda.slice(), t = [];
        let p = pos, tot = 0, pari = false;
        while (q.length) {
          const distanze = q.map(x => Math.abs(x - p));
          const i = sstf ? distanze.indexOf(Math.min(...distanze)) : 0;
          const uguali = sstf && distanze.lastIndexOf(distanze[i]) !== i;
          pari = pari || uguali;
          const a = q.splice(i, 1)[0];
          tot += distanze[i];
          t.push([p, a, distanze[i], uguali]);
          p = a;
        }
        return { tot, t, pari };
      };
      let pos, coda; do { pos = 5 * r.int(0, 20); coda = r.mescola([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]).slice(0, 3).map((x) => 5 * x); } while (coda.includes(pos) || giro(pos, coda, true).pari);
      const sstf = r.int(0, 1) === 1, cache = r.int(0, 3) === 0, eff = cache ? coda.slice(1) : coda, G = giro(pos, eff, sstf), A = giro(pos, eff, !sstf), v = G.tot, giuste = CIL(v);
      const unaVolta = (() => { const q = eff.slice().sort((x, y) => Math.abs(x - pos) - Math.abs(y - pos)); let p = pos, tot = 0; q.forEach((x) => { tot += Math.abs(x - p); p = x; }); return tot; })();
      return { u: '4.5.3', d: 'La testina parte dal cilindro ' + pos + '. In ordine di arrivo le letture già in coda riguardano i cilindri ' + coda.join(', ') + '. ' + (cache ? 'La cache soddisfa soltanto la prima richiesta. ' : 'La cache è vuota. ') + (sstf ? 'A parità di distanza ha precedenza la richiesta arrivata prima. ' : '') + 'Quanti cilindri percorre complessivamente la testina con la regola ' + (sstf ? 'SSTF' : 'FCFS') + '?', segnaposto: 'Un numero', giuste,
        ok: (G.pari ? 'A parità di distanza si segue l’ordine di arrivo. ' : '') + 'Il percorso è ' + pos + ' → ' + G.t.map((x) => x[1]).join(' → ') + ': ' + G.t.map((x) => x[2]).join(' + ') + ' = ' + v + ' cilindri.',
        diagnosi: DIAG(giuste, [
          { se: CIL(A.tot), msg: sstf ? 'Questo è il cammino con FCFS. SSTF confronta di nuovo le distanze dopo ogni lettura.' : 'Questo è il cammino con SSTF. FCFS segue l’ordine di arrivo.' },
          cache ? { se: CIL(giro(pos, coda, sstf).tot), msg: 'La cache serve la prima richiesta. La testina parte dalla posizione indicata per raggiungere una delle due richieste rimaste.' } : null,
          sstf ? { se: CIL(unaVolta), msg: 'La selezione della più vicina va ripetuta dopo ogni lettura, dalla nuova posizione.' } : null,
          { se: CIL(eff.reduce((x, y) => x + y, 0)), msg: 'Questo valore coincide con la somma dei numeri dei cilindri richiesti al disco. Il cammino si ottiene sommando le distanze fra posizioni successive.' }
        ]),
        altro: 'Il cammino comprende lo spostamento iniziale e le distanze fra i cilindri letti in ordine di servizio.',
        indizi: [(cache ? 'Il disco deve servire soltanto i cilindri ' + eff.join(' e ') + '. ' : '') + (G.pari ? 'Le due destinazioni distano entrambe ' + G.t[0][2] + ' cilindri. La richiesta per ' + G.t[0][1] + ' precede l’altra in coda.' : sstf ? 'Da ' + pos + ' la richiesta più vicina è quella per ' + G.t[0][1] + '.' : 'La prima lettura riguarda il cilindro ' + G.t[0][1] + '.'), 'Ordine: ' + G.t.map((x) => x[1]).join(', ') + '.', G.t.map((x) => x[2]).join(' + ') + ' = ' + v + '.'],
        svolgimento: G.t.map((x) => (x[3] ? 'Precedenza per ordine di arrivo. ' : '') + x[0] + ' → ' + x[1] + ': |' + x[1] + ' − ' + x[0] + '| = ' + x[2] + ' cilindri.').concat(['Cammino: ' + v + ' cilindri.']) };
    }
  ] });
})();
