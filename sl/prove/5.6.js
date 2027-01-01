'use strict';
/* Prova del capitolo 5.6: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const LET = (da, n) => { const l = []; for (let j = 0; j < n; j++) l.push('L' + (da + j)); return l; };

  SL.registraProva('5.6', { domande: [
    // 5.6.1 · vuoti, pieni oppure posti in transito
    (r) => {
      if (r.int(0, 2) === 0) { const cap = r.int(4, 12), tr = r.int(0, 2), V = r.int(0, cap - tr), Pn = cap - tr - V, giuste = I(tr);
        return { u: '5.6.1', d: 'Un buffer limitato ha ' + cap + ' posti. In un certo istante il semaforo vuoti vale ' + V + ' e il semaforo pieni vale ' + Pn + '. Quanti posti sono in transito?', segnaposto: 'Un numero', giuste,
          ok: cap + ' − ' + V + ' − ' + Pn + ' = ' + tr + '.',
          diagnosi: DIAG(giuste, [
            { se: I(V + Pn), msg: 'Questa è la somma dei due semafori. I posti in transito sono la differenza rispetto a ' + cap + '.' },
            { se: I(cap), msg: 'Questa è la capacità. Si sottraggano i posti contati dai due semafori.' }
          ]),
          altro: 'Il numero è diverso. Si applichi l’invariante: vuoti, pieni e posti in transito, sommati, sono pari alla capacità.',
          indizi: ['La capacità è ' + cap + '.', 'vuoti + pieni = ' + (V + Pn) + '.', cap + ' − ' + (V + Pn) + ' = ' + tr + '.'],
          svolgimento: ['Capacità: ' + cap + '.', 'Vuoti più pieni: ' + (V + Pn) + '.', 'In transito: ' + tr + '.'] }; }
      const cap = r.int(4, 12), a = r.int(1, cap - 1), b = r.int(0, a), t = r.int(0, 1), cosa = r.scegli(['vuoti', 'pieni']);
      const vuoti = cap - a + b - t, pieni = a - b, v = cosa === 'vuoti' ? vuoti : pieni, giuste = I(v);
      return { u: '5.6.1', d: 'Un buffer limitato ha ' + cap + ' posti, inizialmente tutti vuoti. Il produttore completa ' + a + (a === 1 ? ' inserimento.' : ' inserimenti.') + (b ? ' Poi il consumatore completa ' + b + (b === 1 ? ' prelievo.' : ' prelievi.') : ' Nessuno preleva.') + (t ? ' Il produttore ottiene un altro posto con down(vuoti) e si ferma prima di up(pieni). È l’unica operazione in corso.' : ' Nessuna operazione è in corso.') + ' Quanto vale il semaforo ' + cosa + '?', segnaposto: 'Un numero', giuste,
        ok: cosa === 'vuoti' ? cap + ' − ' + a + ' + ' + b + (t ? ' − 1' : '') + ' = ' + vuoti + '.' : a + ' − ' + b + ' = ' + pieni + (t ? '. Il dato in lavorazione deve ancora essere pubblicato.' : '.'),
        diagnosi: DIAG(giuste, cosa === 'vuoti' ? [
          t ? { se: I(cap - a + b), msg: 'Manca il posto prenotato: la down(vuoti) del produttore ha già sottratto un posto.' } : null,
          b > 0 ? { se: I(cap - a - t), msg: 'Ogni prelievo completato restituisce un posto a vuoti.' } : null,
          { se: I(pieni), msg: 'Questo è il valore di pieni. La domanda riguarda i posti liberi.' }
        ] : [
          t ? { se: I(pieni + 1), msg: 'Il dato in lavorazione entrerà nel conteggio soltanto con la up(pieni).' } : null,
          b > 0 ? { se: I(a), msg: 'Ogni prelievo completato ha sottratto un dato a pieni.' } : null,
          { se: I(vuoti), msg: 'Questo è il valore di vuoti. La domanda riguarda i dati pubblicati.' }
        ]),
        altro: 'Il valore è diverso. Si seguano i posti: ogni inserimento ne sposta uno da vuoti a pieni, ogni prelievo compie lo spostamento opposto.',
        indizi: ['Inizialmente vuoti vale ' + cap + ' e pieni vale 0.', 'Dopo ' + a + (a === 1 ? ' inserimento' : ' inserimenti') + ' e ' + b + (b === 1 ? ' prelievo' : ' prelievi') + ': vuoti ' + (cap - a + b) + ', pieni ' + pieni + '.', t ? 'La prenotazione in corso sottrae un posto a vuoti: ' + vuoti + '. Il semaforo pieni resta ' + pieni + '.' : 'Nessun posto è in transito.'],
        svolgimento: ['Vuoti: ' + vuoti + '.', 'Pieni: ' + pieni + '.', 'In transito: ' + t + '.'] };
    },
    // 5.6.2 · esito secondo l'ordine di acquisizione, oppure produttori ancora bloccati
    (r) => {
      if (r.int(0, 2) === 0) { const c = r.int(1, 4), m = r.int(2, 5), j = r.int(1, Math.min(c, m)), v = m - j, giuste = I(v);
        return { u: '5.6.2', d: 'Un buffer di ' + c + (c === 1 ? ' posto è pieno. L’unico dato è disponibile. ' : ' posti è pieno. Tutti i dati sono disponibili. ') + m + ' produttori si bloccano su down(vuoti) prima di richiedere il mutex. Un consumatore completa ' + j + (j === 1 ? ' prelievo, compresa la up(vuoti).' : ' prelievi, ciascuno con la sua up(vuoti).') + ' Nessun produttore riprende a eseguire istruzioni nel frattempo. Quanti sono ancora bloccati su vuoti?', segnaposto: 'Un numero', giuste,
          ok: 'Ogni up(vuoti) assegna il posto al primo in coda. Produttori ancora in attesa: ' + m + ' − ' + j + ' = ' + v + '.',
          diagnosi: DIAG(giuste, [
            { se: I(j), msg: 'Questo è il numero dei produttori risvegliati. La domanda riguarda quelli ancora in coda.' },
            { se: I(m), msg: 'Ogni prelievo completato sblocca un produttore.' },
            { se: I(0), msg: 'Ogni up sblocca un produttore. Le up sono ' + j + ' su una coda iniziale di ' + m + ' produttori.' }
          ]),
          altro: 'Il numero è diverso. Si conti un produttore sbloccato per ogni up(vuoti).',
          indizi: ['In coda su vuoti sono presenti ' + m + ' produttori.', 'I prelievi completati sono ' + j + '.', m + ' − ' + j + ' = ' + v + '.'],
          svolgimento: ['Produttori in coda: ' + m + '.', 'Produttori risvegliati: ' + j + '.', 'Ancora bloccati: ' + v + '.'] }; }
      const c = r.int(1, 4), pieno = r.int(0, 2) > 0, vm = r.int(0, 1) === 0, e = !pieno ? 0 : vm ? 1 : 2;
      const fb = e === 0 ? 'P trova un posto disponibile e il mutex libero. Può completare l’inserimento prima che C inizi.' : e === 1 ? 'P attende su vuoti senza trattenere il mutex. C preleva e sblocca P con up(vuoti).' : 'P attende su vuoti trattenendo il mutex. C si blocca sullo stesso mutex prima del prelievo.';
      return { u: '5.6.2', d: 'Un buffer di ' + c + (c === 1 ? ' posto' : ' posti') + (pieno ? ' è pieno.' : ' ha un solo posto libero.') + ' Il mutex è libero e nessuna operazione è in corso. P inizia con ' + (vm ? 'down(vuoti) e poi lock(mutex).' : 'lock(mutex) e poi down(vuoti).') + ' Solo quando P si blocca o termina, C tenta un prelievo con down(pieni) e poi lock(mutex). Che cosa accade?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'P inserisce il proprio dato prima che C inizi', ok: e === 0, fb },
        { t: 'P inserisce il proprio dato dopo un prelievo di C', ok: e === 1, fb },
        { t: 'P e C restano bloccati indefinitamente', ok: e === 2, fb }]) };
    },
    // 5.6.3 · consumatori che tornano ad attendere, oppure elementi rimasti
    (r) => {
      const c = r.int(2, 6), d = r.int(1, 6), cosa = r.int(0, 1), att = Math.max(0, c - d), resto = Math.max(0, d - c), v = cosa === 0 ? att : resto, giuste = I(v);
      return { u: '5.6.3', d: 'Una coda è vuota e ' + c + ' consumatori sono in attesa sulla medesima condizione. Un produttore deposita ' + d + (d === 1 ? ' elemento' : ' elementi') + ' e li risveglia tutti. Non ci sono altri depositi. A turno, sotto mutex, ciascuno verifica nel ciclo se la coda contiene dati. Se trova dati, preleva un solo elemento. Altrimenti torna in attesa. ' + (cosa === 0 ? 'Quanti consumatori tornano ad attendere?' : 'Quanti elementi restano in coda?'), segnaposto: 'Un numero', giuste,
        ok: 'Prelievi riusciti: ' + Math.min(c, d) + '. Consumatori che tornano in attesa: ' + att + '. Elementi rimasti: ' + resto + '.',
        diagnosi: DIAG(giuste, cosa === 0 ? [
          { se: I(Math.min(c, d)), msg: 'Questi sono i consumatori che trovano un elemento. La domanda riguarda gli altri.' },
          { se: I(c), msg: 'Un consumatore che ottiene il mutex mentre la coda contiene elementi trova il predicato vero.' },
          { se: I(resto), msg: 'Questo è il numero degli elementi residui in coda.' }
        ] : [
          { se: I(Math.min(c, d)), msg: 'Questi sono gli elementi rimossi. La domanda riguarda quelli residui.' },
          { se: I(d), msg: 'Ogni consumatore che trova il predicato vero rimuove un elemento.' },
          { se: I(att), msg: 'Questo è il numero dei consumatori tornati ad attendere.' }
        ]),
        altro: 'Il numero è diverso. Si considerino i consumatori uno per volta: ciascuno rimuove un elemento, se ne trova.',
        indizi: ['Gli elementi sono ' + d + ', i consumatori ' + c + '.', 'Prelievi possibili: ' + Math.min(c, d) + '.', cosa === 0 ? c + ' − ' + Math.min(c, d) + ' = ' + att + '.' : d + ' − ' + Math.min(c, d) + ' = ' + resto + '.'],
        svolgimento: ['Rimozioni: ' + Math.min(c, d) + '.', 'Consumatori che tornano ad attendere: ' + att + '.', 'Elementi residui: ' + resto + '.'] };
    },
    // 5.6.4 · lettori davanti allo scrittore, oppure chi entra dopo uno scrittore
    (r) => {
      if (r.int(0, 1) === 0) { const lett = r.int(0, 1) === 0, k = r.int(1, 6), v = lett ? k + 1 : 1, giuste = I(v);
        return { u: '5.6.4', d: 'L1 sta leggendo quando lo scrittore S chiede di entrare. Prima che L1 termini ' + (k === 1 ? 'arriva un altro lettore' : 'arrivano altri ' + k + ' lettori') + '. Si applica ' + (lett ? 'la precedenza ai lettori' : 'l’ordine di arrivo') + '. Quanti lettori in totale, compreso L1, accedono ai dati prima di S?', segnaposto: 'Un numero', giuste,
          ok: lett ? 'Ogni nuovo lettore trova una lettura in corso ed entra: 1 + ' + k + ' = ' + v + '.' : 'I nuovi lettori si accodano dopo S. Prima di S legge soltanto L1.',
          diagnosi: DIAG(giuste, [
            { se: I(lett ? 1 : k + 1), msg: lett ? 'Questo sarebbe l’esito con l’ordine di arrivo. Con la precedenza ai lettori i nuovi lettori entrano immediatamente.' : 'Questo sarebbe l’esito con la precedenza ai lettori. In questo caso i nuovi lettori si accodano dopo S.' },
            { se: I(lett ? k : 0), msg: lett ? 'Va contato anche L1, che stava già leggendo.' : 'L1 stava già leggendo all’arrivo di S.' }
          ]),
          altro: 'Il numero è diverso. Si stabilisca per ogni nuovo lettore se entra immediatamente oppure si accoda dopo S.',
          indizi: ['L1 è già all’interno.', lett ? 'Ogni nuovo lettore entra immediatamente, prima di S.' : 'Ogni nuovo lettore si accoda dopo S.', 'Lettori prima di S: ' + v + '.'],
          svolgimento: ['Lettore iniziale: 1.', 'Nuovi lettori entrati prima di S: ' + (lett ? k : 0) + '.', 'Totale: ' + v + '.'] }; }
      const g = r.int(0, 3), h = r.int(1, 2), fila = ['S1'].concat(LET(2, g), ['S2'], LET(2 + g, h)), v = g > 0 ? g : 1, giuste = I(v);
      return { u: '5.6.4', d: 'In ordine di arrivo si ammette uno scrittore da solo oppure il gruppo di lettori consecutivi in testa. L1 sta leggendo. Giungono, in quest’ordine: ' + fila.join(', ') + '. Escono prima L1 e quindi S1. Quanti thread accedono ai dati immediatamente dopo l’uscita di S1?', segnaposto: 'Un numero', giuste,
        ok: g > 0 ? 'Dopo S1 la coda ha inizio con ' + (g === 1 ? 'un lettore, che entra.' : g + ' lettori consecutivi, che entrano insieme.') + ' S2 attende.' : 'Dopo S1 il primo della coda è S2, che entra in modo esclusivo.',
        diagnosi: DIAG(giuste, g > 0 ? [
          { se: I(g + 1), msg: 'S2 è uno scrittore, e uno scrittore entra soltanto in modo esclusivo.' },
          { se: I(g + h), msg: 'Chi arriva dopo S2 deve aspettare che S2 scriva.' },
          g > 1 ? { se: I(1), msg: 'I lettori consecutivi in testa alla coda entrano insieme.' } : null
        ] : [
          { se: I(h), msg: 'Quei lettori devono attendere il turno di S2.' },
          { se: I(h + 1), msg: 'Uno scrittore entra soltanto in modo esclusivo.' },
          { se: I(0), msg: 'I dati sono liberi, e in testa alla coda è presente S2.' }
        ]),
        altro: 'Il numero è diverso. Si scriva la coda dopo l’uscita di S1, e si ammettano i thread in testa: tutti i lettori consecutivi, oppure un solo scrittore.',
        indizi: ['Dopo l’uscita di S1 la coda è: ' + fila.slice(1).join(', ') + '.', g > 0 ? 'In testa sono presenti ' + g + (g === 1 ? ' lettore.' : ' lettori consecutivi.') : 'In testa è presente uno scrittore.', 'Thread ammessi: ' + v + '.'],
        svolgimento: ['Fila: ' + fila.slice(1).join(', ') + '.', 'Entrano: ' + (g > 0 ? LET(2, g).join(', ') : 'S2') + '.', 'Numero: ' + v + '.'] };
    },
    // 5.6.5 · ranghi ancora ammessi, oppure esito di due ordini di acquisizione
    (r) => {
      if (r.int(0, 1) === 0) { const N = r.int(4, 9), rr = r.int(1, N), v = N - rr, giuste = I(v);
        return { u: '5.6.5', d: 'In un programma ci sono ' + N + ' lock con ranghi distinti da 1 a ' + N + '. Vanno richiesti in ordine strettamente crescente. Un thread possiede soltanto il lock di rango ' + rr + '. Quanti lock può ancora richiedere senza alcun rilascio?', segnaposto: 'Un numero', giuste,
          ok: 'Sono ammessi i ranghi maggiori di ' + rr + ': ' + N + ' − ' + rr + ' = ' + v + '.',
          diagnosi: DIAG(giuste, [
            rr > 1 ? { se: I(rr - 1), msg: 'Questi sono i lock di rango inferiore, ormai esclusi.' } : null,
            { se: I(N - 1), msg: 'Sono ammessi soltanto i ranghi maggiori di ' + rr + '.' },
            { se: I(N), msg: 'Il lock di rango ' + rr + ' è già in suo possesso, e quelli di rango inferiore sono esclusi.' }
          ]),
          altro: 'Il numero è diverso. Si contino i ranghi maggiori di quello posseduto.',
          indizi: ['Il thread possiede il rango ' + rr + '.', v ? 'Il primo rango ammesso è ' + (rr + 1) + ' e il massimo è ' + N + '.' : 'Il thread ha già il lock di rango massimo.', N + ' − ' + rr + ' = ' + v + '.'],
          svolgimento: ['Rango posseduto: ' + rr + '.', v ? v === 1 ? 'Unico rango ammesso: ' + N + '.' : 'Ranghi ammessi: da ' + (rr + 1) + ' a ' + N + '.' : 'Nessun rango è maggiore.', 'Lock che può richiedere: ' + v + '.'] }; }
      const n = r.scegli([['X', 'Y'], ['M', 'N'], ['R', 'S'], ['P', 'Q']]), opp = r.int(0, 1) === 0, alt = r.int(0, 2) > 0, blocco = opp && alt;
      const fb = !alt ? 'A rilascia entrambi i lock prima che B inizi. B li trova liberi.' : blocco ? 'Ciascuno trattiene il lock che serve all’altro. Entrambi si bloccano sulla seconda richiesta.' : 'B attende il primo lock senza possederne altri. A può completare il lavoro e liberare entrambi i lock per B.';
      return { u: '5.6.5', d: 'Il thread A richiede ' + n[0] + ' e poi ' + n[1] + '. Il thread B richiede ' + (opp ? n[1] + ' e poi ' + n[0] : n[0] + ' e poi ' + n[1]) + '. ' + (alt ? 'Appena A ottiene il primo lock, B presenta la sua prima richiesta. Poi A presenta la seconda e B lo fa appena può.' : 'A completa il lavoro e rilascia entrambi i lock prima dell’inizio di B.') + ' Ciascuno rilascia i lock soltanto dopo averli ottenuti entrambi. Che cosa accade?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'A e B completano entrambi', ok: !blocco, fb },
        { t: 'A e B restano bloccati indefinitamente', ok: blocco, fb },
        { t: 'Soltanto A completa, e B resta bloccato indefinitamente', ok: false, fb }]) };
    }
  ] });
})();
