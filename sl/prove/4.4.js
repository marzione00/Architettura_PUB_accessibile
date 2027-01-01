'use strict';
/* Prova del capitolo 4.4: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const H2 = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
  const CON = (v, coda) => I(v).concat(coda.map((c) => v + c));
  const MB = (v) => I(v).flatMap(x => [x, x + ' MB/s', x + 'MB/s']);
  const CI = (v) => CON(v, [v === 1 ? 'ciclo' : 'cicli']), US = (v) => CON(v, ['µs', 'μs', 'us', 'microsecondi']);

  SL.registraProva('4.4', { domande: [
    // 4.4.1 · chi risponde a un indirizzo, oppure il numero del registro
    (r) => {
      const base = r.scegli([0x80, 0xA0, 0xC0]), fine = base + 15, testa = 'Sul bus rispondono solo la RAM da 0x00 a 0x7F e i registri da un byte di un controller da ' + H2(base) + ' a ' + H2(fine) + '. ';
      if (r.int(0, 1) === 0) {
        const n = r.int(1, 15), a = base + n, giuste = Array.from(new Set(I(n).concat(SL.scritture.esa(n, 2))));
        return { u: '4.4.1', d: testa + 'Quale registro del controller, contando da 0, corrisponde all’indirizzo ' + H2(a) + '?', segnaposto: 'Un numero', giuste,
          ok: H2(a) + ' − ' + H2(base) + ' = ' + n + '.',
          diagnosi: DIAG(giuste, [
            { se: I(a), msg: 'Questo è l’indirizzo sul bus in base dieci. Va sottratto l’inizio dell’intervallo, ' + base + '.' },
            { se: [a.toString(16), '0x' + a.toString(16)], msg: 'Questo è l’indirizzo sul bus. Il numero del registro si conta dall’inizio dell’intervallo.' },
            { se: I(n + 1), msg: 'Il primo registro è il numero 0, all’indirizzo ' + H2(base) + '.' }
          ]),
          altro: 'Il numero del registro è la distanza in byte dall’inizio dell’intervallo.',
          indizi: ['L’intervallo del controller ha inizio a ' + H2(base) + '.', 'In base dieci: ' + a + ' − ' + base + '.', a + ' − ' + base + ' = ' + n + '.'],
          svolgimento: ['Indirizzo: ' + H2(a) + ' = ' + a + '.', 'Inizio dell’intervallo: ' + H2(base) + ' = ' + base + '.', 'Registro: ' + n + '.'] };
      }
      const cat = r.scegli(['ram', 'ctl', 'no']), a = cat === 'ram' ? r.int(0, 127) : cat === 'ctl' ? r.int(base, fine) : (base > 128 && r.int(0, 1) === 0 ? r.int(128, base - 1) : r.int(fine + 1, 255));
      const perche = cat === 'ram' ? H2(a) + ' è minore di 0x80 e appartiene alla RAM.' : cat === 'ctl' ? H2(a) + ' sta fra ' + H2(base) + ' e ' + H2(fine) + '.' : H2(a) + ' è esterno ai due intervalli.';
      return { u: '4.4.1', d: testa + 'Un iniziatore ottiene il turno e pone sul bus l’indirizzo ' + H2(a) + '. Quale componente risponde?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'La RAM', ok: cat === 'ram', fb: perche },
        { t: 'Il controller', ok: cat === 'ctl', fb: perche },
        { t: 'Nessuno, e la transazione si conclude con un errore', ok: cat === 'no', fb: perche }]) };
    },
    // 4.4.2 · la banda aggregata
    (r) => {
      const w = r.scegli([16, 32, 64]), f = r.scegli([25, 50, 100, 125, 200, 250]), ddr = r.int(0, 1) === 1, link = r.int(1, 2), b = w / 8, beat = ddr ? 2 : 1, tot = b * beat * f * link, giuste = MB(tot);
      return { u: '4.4.2', d: 'Due flussi continui di dati impiegano ' + (link === 1 ? 'un solo bus condiviso, largo ' : 'due link indipendenti, uno per flusso, larghi ') + w + ' bit, con un clock a ' + f + ' MHz in modo ' + (ddr ? 'DDR' : 'SDR') + '. Qual è la banda aggregata di picco in MB/s, senza pause né cicli di controllo?', letterale: true, segnaposto: 'Intero in MB/s', giuste,
        ok: b + ' byte × ' + beat + ' × ' + f + ' MHz × ' + link + ' = ' + tot + ' MB/s.',
        diagnosi: DIAG(giuste, [
          { se: MB(w * beat * f * link), msg: 'Questo valore esprime la banda in megabit al secondo. Dividendo la larghezza per otto si ottengono ' + b + ' byte per trasferimento.' },
          ddr ? { se: MB(b * f * link), msg: 'In modo DDR ogni ciclo comprende due trasferimenti.' } : { se: MB(b * 2 * f * link), msg: 'In modo SDR ogni ciclo comprende un solo trasferimento.' },
          link === 2 ? { se: MB(b * beat * f), msg: 'Questa è la capacità di un link. I link attivi insieme sono due.' } : { se: MB(b * beat * f * 2), msg: 'I due flussi si alternano sul medesimo bus, che resta una sola risorsa.' }
        ]),
        altro: 'Si calcola il picco di un collegamento dai byte per trasferimento, dai trasferimenti per ciclo e dalla frequenza in MHz. Si sommano poi le capacità dei collegamenti indipendenti. È sufficiente scrivere il numero intero.',
        indizi: [w + ' bit sono ' + b + ' byte.', 'Trasferimenti per ciclo: ' + beat + '. Collegamenti attivi insieme: ' + link + '.', b + ' × ' + beat + ' × ' + f + ' × ' + link + ' = ' + tot + '.'],
        svolgimento: ['Byte per trasferimento: ' + w + ' ÷ 8 = ' + b + '.', 'Un collegamento: ' + b + ' × ' + beat + ' × ' + f + ' = ' + b * beat * f + ' MB/s.', 'Collegamenti attivi insieme: ' + link + '.', 'Banda aggregata: ' + tot + ' MB/s.'] };
    },
    // 4.4.3 · i cicli di una raffica o di transazioni singole, oppure il risparmio
    (r) => {
      const n = r.int(2, 12), w = r.int(0, 5), raff = 1 + w + n, sing = n * (2 + w), cosa = r.int(0, 2), testa = 'A bus già assegnato, ogni richiesta occupa un ciclo di indirizzo e comando' + (w === 0 ? ' senza attese.' : w === 1 ? ' seguito da un ciclo di attesa.' : ' seguito da ' + w + ' cicli di attesa.') + ' Il bus trasferisce poi una parola per ciclo. Vanno trasferite ' + n + ' parole consecutive. ';
      if (cosa === 2) { const v = sing - raff, giuste = CI(v); return { u: '4.4.3', d: testa + 'Quanti cicli consente di risparmiare una raffica rispetto a ' + n + ' transazioni singole?', segnaposto: 'Un numero', giuste,
        ok: 'Transazioni singole: ' + sing + ' cicli. Raffica: ' + raff + ' cicli. La differenza è ' + v + '.',
        diagnosi: DIAG(giuste, [
          { se: CI(raff), msg: 'Questa è la durata della raffica. Il risparmio è la differenza con le transazioni singole.' },
          { se: CI(sing), msg: 'Questa è la durata delle transazioni singole. Va sottratta la durata della raffica.' },
          { se: CI(n * (1 + w)), msg: 'Anche la raffica comprende una fase di indirizzo e attesa. ' + (n === 2 ? 'Si risparmia una sola ripetizione.' : 'Si risparmiano ' + (n - 1) + ' ripetizioni.') }
        ]),
        altro: 'Il risparmio è la durata totale delle transazioni singole meno quella della raffica.',
        indizi: ['Singole: ' + n + ' × (1 + ' + w + ' + 1).', 'Raffica: 1 + ' + w + ' + ' + n + '.', sing + ' − ' + raff + ' = ' + v + '.'],
        svolgimento: ['Transazioni singole (richiesta, attese e dato): ' + n + ' × (1 + ' + w + ' + 1) = ' + sing + ' cicli.', 'Raffica (richiesta, attese e dati): 1 + ' + w + ' + ' + n + ' = ' + raff + ' cicli.', 'Risparmio: ' + (v === 1 ? 'un ciclo.' : v + ' cicli.')] }; }
      const R = cosa === 0, v = R ? raff : sing, giuste = CI(v);
      return { u: '4.4.3', d: testa + 'Quanti cicli occorrono complessivamente con ' + (R ? 'una sola raffica?' : n + ' transazioni singole?'), segnaposto: 'Un numero', giuste,
        ok: R ? '1 + ' + w + ' + ' + n + ' = ' + raff + ' cicli.' : 'Ogni transazione dura 1 + ' + w + ' + 1 = ' + (2 + w) + ' cicli, e ' + n + ' × ' + (2 + w) + ' = ' + sing + '.',
        diagnosi: DIAG(giuste, [
          { se: CI(R ? sing : raff), msg: R ? 'Questa è la durata delle transazioni singole. La raffica comprende indirizzo e attesa una sola volta.' : 'Questa è la durata della raffica. Per ogni parola occorre una richiesta separata.' },
          { se: CI(n), msg: 'Questi sono i soli cicli di dati. Vanno aggiunti i cicli di richiesta e le eventuali attese.' },
          R ? { se: CI(w + n), msg: 'Manca il ciclo di indirizzo.' } : { se: CI(n * (1 + w)), msg: 'A ogni transazione va aggiunto il ciclo in cui è trasferito il dato.' }
        ]),
        altro: 'Ogni richiesta occupa un ciclo di indirizzo e le eventuali attese. Si aggiunge poi un ciclo per parola.',
        indizi: R ? ['L’indirizzo si presenta una volta.', 'Indirizzo e attesa: 1 + ' + w + ' = ' + (1 + w) + (w === 0 ? ' ciclo.' : ' cicli.'), (1 + w) + ' + ' + n + ' = ' + raff + '.'] : ['Ogni parola ha la propria transazione.', 'Una transazione: 1 + ' + w + ' + 1 = ' + (2 + w) + ' cicli.', n + ' × ' + (2 + w) + ' = ' + sing + '.'],
        svolgimento: R ? ['Indirizzo: 1 ciclo.', 'Attesa: ' + (w === 1 ? 'un ciclo.' : w + ' cicli.'), 'Dati: ' + n + ' cicli.', 'Totale: ' + raff + ' cicli.'] : ['Una transazione (richiesta, attese e dato): 1 + ' + w + ' + 1 = ' + (2 + w) + ' cicli.', 'Transazioni: ' + n + '.', 'Totale: ' + sing + ' cicli.'] };
    },
    // 4.4.4 · attesa o completamento di un richiedente
    (r) => {
      const IDS = ['A', 'B', 'C'], rr = r.int(0, 2) > 0, last = r.scegli(IDS), oss = r.scegli(IDS), T = r.scegli([4, 5, 6, 8]), fine = r.int(0, 1) === 1;
      const ord = (rot, l) => { const s = rot ? (IDS.indexOf(l) + 1) % 3 : 0; return IDS.slice(s).concat(IDS.slice(0, s)); };
      const o = ord(rr, last), pos = o.indexOf(oss), v = T * pos + (fine ? T : 0), giuste = CI(v), altra = T * ord(!rr, last).indexOf(oss) + (fine ? T : 0), daUltimo = T * ((IDS.indexOf(oss) - IDS.indexOf(last) + 3) % 3) + (fine ? T : 0);
      return { u: '4.4.4', d: 'A, B e C presentano insieme una richiesta ciascuno a bus libero. Durante i tre turni non arrivano altre richieste. L’arbitro adotta ' + (rr ? 'il round-robin con ordine circolare A, B, C' : 'la priorità fissa A, B, C') + '. Il turno precedente era di ' + last + '. Ogni turno dura ' + T + ' cicli. ' + (fine ? 'Quanti cicli sono trascorsi dall’arrivo delle richieste quando ' + oss + ' ha completato il suo turno?' : 'Dopo quanti cicli di attesa ha inizio il turno di ' + oss + '?'), segnaposto: 'Un numero', giuste,
        ok: 'L’ordine è ' + o.join(', ') + '. ' + oss + (pos === 0 ? ' inizia subito.' : pos === 1 ? ' attende un turno.' : ' attende due turni.') + ' Attesa = ' + T + ' × ' + pos + ' = ' + T * pos + ' cicli.' + (fine ? ' Tempo di risposta = ' + T * pos + ' + ' + T + ' = ' + v + ' cicli.' : ''),
        diagnosi: DIAG(giuste, [
          { se: CI(altra), msg: rr ? 'Questo sarebbe il risultato con la priorità fissa. La rotazione riprende dal successivo di ' + last + '.' : 'Questo sarebbe il risultato con il round-robin. La priorità fissa ignora l’ultimo servito.' },
          rr ? { se: CI(daUltimo), msg: 'Dopo ' + last + ' la rotazione riparte da ' + o[0] + '. Il nuovo turno di ' + last + ' viene per ultimo.' } : null,
          { se: CI(fine ? T * pos : T * pos + T), msg: fine ? 'Questo è l’inizio del turno. Per il completamento vanno aggiunti i ' + T + ' cicli del turno.' : 'Questo è il completamento. L’attesa termina quando il turno ha inizio.' }
        ]),
        altro: 'Il calcolo parte dal numero di turni che precedono ' + oss + '.',
        indizi: [rr ? 'Dopo ' + last + ' la rotazione riprende da ' + o[0] + '.' : 'Con queste tre richieste la priorità fissa dà l’ordine A, B, C.', 'Ordine: ' + o.join(', ') + '. Turni prima di ' + oss + ': ' + pos + '.', fine ? T + ' × ' + pos + ' + ' + T + ' = ' + v + '.' : T + ' × ' + pos + ' = ' + v + '.'],
        svolgimento: ['Ordine dei turni: ' + o.join(', ') + '.', 'Turni che precedono ' + oss + ': ' + pos + '.', 'Attesa: ' + T + ' × ' + pos + ' = ' + T * pos + ' cicli.'].concat(fine ? ['Completamento: ' + T * pos + ' + ' + T + ' = ' + v + ' cicli.'] : []) };
    },
    // 4.4.5 · la latenza attraverso un ponte
    (r) => {
      const b = r.scegli([32, 64, 96, 128, 160, 192, 256]), vin = r.scegli([16, 32]), vout = r.scegli([8, 16]), tp = r.int(1, 3), q = r.int(0, 4), usc = r.scegli(['solo', 'stessa', 'distinta']);
      const rx = b / vin, tx = b / vout, dav = q + (usc === 'stessa' ? 1 : 0), v = rx + tp + dav * tx + tx, giuste = US(v);
      return { u: '4.4.5', d: 'Un pacchetto di ' + b + ' byte entra in un ponte store-and-forward a ' + vin + ' byte/µs. Ricevuto il pacchetto, il ponte impiega ' + tp + ' µs per scegliere l’uscita da ' + vout + ' byte/µs. A quel punto ' + (q === 0 ? 'la coda iniziale è vuota' : q === 1 ? 'resta da trasmettere un pacchetto intero' : 'restano da trasmettere ' + q + ' pacchetti interi') + '. ' + (usc === 'stessa' ? 'Un altro ingresso aggiunge un pacchetto con precedenza sulla stessa uscita. ' : usc === 'distinta' ? 'Un altro flusso usa un ingresso e un’uscita indipendenti. ' : '') + 'Tutti i pacchetti hanno la stessa dimensione. Trascurando la propagazione, qual è la latenza del primo pacchetto descritto, in microsecondi?', segnaposto: 'Un numero', giuste,
        ok: rx + ' µs di ricezione, ' + tp + ' µs nel ponte, ' + dav * tx + ' µs di attesa e ' + tx + ' µs di invio danno ' + v + ' µs.',
        diagnosi: DIAG(giuste, [
          { se: US(v - tp), msg: 'Manca il tempo impiegato dal ponte, ' + tp + ' µs.' },
          usc === 'stessa' ? { se: US(v - tx), msg: 'Ogni invio dura ' + tx + ' µs. Sulla stessa uscita passano sia il pacchetto dell’altro ingresso sia quello osservato, oltre alla coda iniziale.' } : null,
          usc === 'distinta' ? { se: US(v + tx), msg: 'Il secondo flusso impiega un’altra uscita e procede in parallelo.' } : null,
          { se: US(rx + tp + dav * tx), msg: 'Dopo la coda va aggiunto l’invio del pacchetto stesso, ' + tx + ' µs.' },
          vin !== vout ? { se: US(rx + tp + dav * rx + rx), msg: 'Coda e invio dipendono dalla velocità dell’uscita, ' + vout + ' byte per microsecondo.' } : null
        ]),
        altro: 'La latenza comprende la ricezione, la scelta dell’uscita, l’attesa e l’invio del pacchetto osservato.',
        indizi: ['Ricezione: ' + b + ' ÷ ' + vin + ' = ' + rx + ' µs. Un pacchetto sull’uscita: ' + b + ' ÷ ' + vout + ' = ' + tx + ' µs.', 'Pacchetti che precedono: ' + dav + '. Coda: ' + dav * tx + ' µs.', rx + ' + ' + tp + ' + ' + dav * tx + ' + ' + tx + ' = ' + v + '.'],
        svolgimento: ['Ricezione: ' + b + ' ÷ ' + vin + ' = ' + rx + ' µs.', 'Ponte: ' + tp + ' µs.', 'Coda: ' + dav + ' × ' + tx + ' = ' + dav * tx + ' µs.', 'Invio: ' + tx + ' µs.', 'Latenza: ' + v + ' µs.'] };
    }
  ] });
})();
