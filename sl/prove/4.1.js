'use strict';
/* Prova del capitolo 4.1: una domanda per unità. */
(() => {
  const I = SL.scritture.intero, ESA = SL.scritture.esa, H = SL.kern.H;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const ORD = ['', 'prima', 'seconda', 'terza', 'quarta', 'quinta', 'sesta', 'settima', 'ottava', 'nona', 'decima'];

  SL.registraProva('4.1', { domande: [
    // 4.1.1 · l'indirizzo di ripresa dopo il timer o dopo una pagina assente
    (r) => {
      const pc = 0x1000 + 4 * r.int(1, 900), irq = r.int(0, 1) === 1, v = irq ? pc + 4 : pc, giuste = ESA(v, 4);
      return { u: '4.1.1', d: 'Un’istruzione di lettura di 4 byte inizia a ' + H(pc) + '. ' + (irq ? 'Il processore completa la lettura e accetta un interrupt del timer prima dell’istruzione contigua.' : 'La lettura provoca un fault per pagina assente. Il gestore rende disponibile la pagina.') + ' Il gestore lascia invariato il RIP salvato. Da quale indirizzo riprende il programma? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste,
        ok: irq ? 'La lettura è conclusa. L’istruzione contigua si trova a ' + H(pc) + ' + 4 = ' + H(v) + '.' : 'La lettura va ripetuta dall’indirizzo iniziale.',
        diagnosi: DIAG(giuste, [
          { se: ESA(irq ? pc : pc + 4, 4), msg: irq ? 'Il processore ha accettato il timer dopo la lettura. Occorre l’indirizzo dell’istruzione contigua.' : 'Dopo aver reso disponibile la pagina, l’istruzione interrotta va ripetuta.' },
          { se: ESA(pc + 1, 4), msg: 'L’istruzione occupa 4 byte.' }
        ]),
        altro: 'La lunghezza va aggiunta solo se la lettura si è conclusa.',
        indizi: [irq ? 'Il processore completa l’istruzione prima di servire il timer.' : 'Il fault ha interrotto la lettura.', irq ? 'Il programma riprende dall’istruzione seguente.' : 'Il programma riprende dalla medesima istruzione.', irq ? H(pc) + ' + 4.' : 'L’indirizzo è ' + H(pc) + '.'],
        svolgimento: [irq ? 'Evento: interrupt, accettato dopo l’istruzione.' : 'Evento: pagina assente, durante l’istruzione.', irq ? 'Ripresa dalla seguente.' : 'Ripresa dalla medesima istruzione.', 'RIP = ' + H(v) + '.'] };
    },
    // 4.1.2 · classificare un evento, oppure trovare l'indirizzo salvato
    (r) => {
      if (r.int(0, 2) > 0) {
        const CASI = [['un’istruzione `div` divide per zero', 0], ['un’istruzione legge un dato da una pagina assente', 0], ['il processore segnala un breakpoint dopo aver eseguito `int3`', 1], ['la tastiera invia al processore una richiesta alla pressione di un tasto', 2], ['il timer segnala la scadenza di un intervallo', 2], ['la scheda di rete segnala l’arrivo di nuovi dati', 2], ['un circuito di controllo segnala un guasto dell’hardware che ha compromesso lo stato del processore', 3]];
        const NOMI = ['Fault', 'Trap', 'Interrupt', 'Abort'], PERCHE = ['Un fault è rilevato durante un’istruzione, che resta incompiuta.', 'Una trap è segnalata dopo l’istruzione che la provoca.', 'Un interrupt è asincrono rispetto alle istruzioni del programma. Può provenire da un timer o da una periferica.', 'Un abort segnala un guasto grave, dopo il quale la ripresa è priva di garanzie.'];
        const c = r.scegli(CASI);
        return { u: '4.1.2', d: 'Qual è la classe dell’evento che si verifica quando ' + c[0] + '?', guida: 'Si scelga la risposta.', o: [{ t: NOMI[c[1]], ok: true, fb: PERCHE[c[1]] }].concat([0, 1, 2, 3].filter((k) => k !== c[1]).map((k) => ({ t: NOMI[k], fb: PERCHE[k] }))) };
      }
      const pc = 0x2000 + r.int(1, 2000), caso = r.int(0, 2), L = caso === 1 ? 1 : r.int(2, 7), v = caso === 0 ? pc : pc + L, giuste = ESA(v, 4);
      const frase = caso === 0 ? 'Una lettura provoca un fault prima che l’istruzione si completi' : caso === 1 ? 'È una `int3`, che provoca una trap' : 'Il processore la completa e accetta un interrupt del timer prima di eseguire l’istruzione contigua';
      return { u: '4.1.2', d: 'Un’istruzione di ' + (L === 1 ? 'un' : L) + ' byte ha inizio all’indirizzo ' + H(pc) + '. ' + frase + '. Quale indirizzo è salvato per la ripresa? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste,
        ok: caso === 0 ? 'Il fault lascia incompiuta la lettura. Il RIP salvato identifica l’istruzione da ripetere.' : 'Il RIP salvato indica l’istruzione contigua a ' + H(pc) + ' + ' + L + ' = ' + H(v) + '.',
        diagnosi: DIAG(giuste, [
          { se: ESA(caso === 0 ? pc + L : pc, 4), msg: caso === 0 ? 'Questo è l’indirizzo della seguente. Un fault lascia l’istruzione incompiuta.' : 'Questo è l’indirizzo dell’istruzione stessa, che in questo caso è stata completata.' },
          { se: ESA(pc + 4, 4), msg: 'L’istruzione occupa ' + (L === 1 ? 'un byte' : L + ' byte') + '.' }
        ]),
        altro: 'In questa sequenza la lunghezza va aggiunta solo se l’istruzione è completa.',
        indizi: [caso === 0 ? 'Un fault è rilevato durante l’istruzione.' : caso === 1 ? 'Una trap è segnalata dopo l’istruzione.' : 'Il timer è stato accettato dopo il completamento.', caso === 0 ? 'Il fault identifica l’istruzione da ripetere.' : 'Il programma riprende dalla seguente.', caso === 0 ? 'L’indirizzo è ' + H(pc) + '.' : H(pc) + ' + ' + L + '.'],
        svolgimento: ['Classe: ' + ['fault', 'trap', 'interrupt'][caso] + '.', caso === 0 ? 'Istruzione incompiuta.' : 'Istruzione completata, lunga ' + L + ' byte.', 'Indirizzo salvato: ' + H(v) + '.'] };
    },
    // 4.1.3 · l'indirizzo di una voce della IDT, oppure il controllo dei privilegi
    (r) => {
      if (r.int(0, 1) === 0) {
        const base = r.scegli([0x1000, 0x4000, 0x8000, 0xA000]), v = r.int(2, 120), a = base + 16 * v, giuste = ESA(a, 4);
        return { u: '4.1.3', d: 'Una IDT completa in modalità a 64 bit ha inizio all’indirizzo ' + H(base) + ', con voci da 16 byte. A quale indirizzo si trova la voce del vettore ' + v + '? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste,
          ok: 'La voce dista ' + v + ' × 16 = ' + (16 * v) + ' byte, cioè ' + H(16 * v) + ': l’indirizzo è ' + H(a) + '.',
          diagnosi: DIAG(giuste, [
            { se: ESA(base + v, 4), msg: 'Il vettore va moltiplicato per 16, la lunghezza di una voce.' },
            { se: ESA(base + 8 * v, 4), msg: 'Le voci occupano 16 byte, il doppio di 8.' },
            { se: ESA(base + 16 * (v + 1), 4), msg: 'I vettori si contano da zero: la voce ' + v + ' è preceduta da ' + v + ' voci.' },
            { se: [String(base.toString(16)) + String(16 * v)], msg: 'Lo spostamento va sommato alla base. Accostare le cifre produce un altro indirizzo.' }
          ]),
          altro: 'Ogni voce che precede quella richiesta aggiunge 16 byte all’indirizzo di base.',
          indizi: ['La voce ' + v + ' è preceduta da ' + v + ' voci da 16 byte.', v + ' × 16 = ' + (16 * v) + ', cioè ' + H(16 * v) + '.', H(base) + ' + ' + H(16 * v) + '.'],
          svolgimento: ['Distanza: ' + v + ' × 16 = ' + (16 * v) + ' byte.', (16 * v) + ' = ' + H(16 * v) + '.', 'Indirizzo: ' + H(base) + ' + ' + H(16 * v) + ' = ' + H(a) + '.'] };
      }
      const sw = r.int(0, 2) > 0, v = r.int(32, 200), dpl = r.scegli([0, 3]), ok = !sw || dpl === 3;
      return { u: '4.1.3', d: 'È in esecuzione un programma di livello 3. ' + (sw ? 'Il programma esegue `int ' + v + '`' : 'Il processore ha accettato un interrupt esterno sul vettore ' + v) + '. La voce ' + v + ' della IDT ha DPL ' + dpl + '. Il gate è presente e gli altri controlli sono superati. Come si comporta il processore?', guida: 'Si scelga la risposta.', o: [
        { t: 'Entra nel gestore indicato dalla voce', ok, fb: ok ? (sw ? 'La condizione CPL ≤ DPL diviene 3 ≤ 3, che è vera.' : 'Per un interrupt esterno già accettato manca il controllo CPL ≤ DPL del gate previsto per `int n`.') : 'Occorre CPL ≤ DPL, e 3 ≤ 0 è falso.' },
        { t: 'Solleva #GP per violazione di privilegio', ok: !ok, fb: !ok ? 'La condizione CPL ≤ DPL diviene 3 ≤ 0, che è falsa.' : sw ? 'Con DPL 3 la voce è disponibile anche ai programmi di livello 3.' : 'Per l’interrupt esterno il processore non confronta il CPL con il DPL del gate.' },
        { t: 'La richiesta è ignorata e l’esecuzione prosegue', fb: sw ? 'Un’istruzione `int` produce sempre un ingresso oppure un’eccezione.' : 'Il processore ha già accettato la richiesta e il gate è valido.' }] };
    },
    // 4.1.4 · lo stato visto dal gestore dopo un fault nella pipeline
    (r) => {
      const n = r.int(6, 10), k = r.int(2, n), c = r.int(1, 3), reg = r.int(5, 60), base = r.scegli([0x1000, 0x2000, 0x3000]), cosa = r.int(0, 2), val = reg + c * (k - 1), ind = base + 4 * (k - 1);
      const testa = 'A partire da ' + H(base) + ' il processore ha acquisito ' + n + ' istruzioni consecutive di 4 byte. Ciascuna aggiunge ' + c + ' allo stesso registro, inizialmente pari a ' + reg + '. La ' + ORD[k] + ' genera un fault preciso prima di scrivere il risultato. ';
      if (cosa === 0) { const giuste = I(val); return { u: '4.1.4', d: testa + 'Quale valore del registro trova il gestore?', segnaposto: 'Un numero', giuste,
        ok: (k === 2 ? 'Solo la prima istruzione ha modificato il registro. ' : 'Le prime ' + (k - 1) + ' istruzioni hanno modificato il registro. ') + reg + ' + ' + (k - 1) + ' × ' + c + ' = ' + val + '.',
        diagnosi: DIAG(giuste, [
          { se: I(reg + c * k), msg: 'L’istruzione con il fault non ha scritto il risultato.' },
          { se: I(reg + c * n), msg: 'Le istruzioni successive sono scartate insieme ai loro risultati provvisori.' },
          { se: I(reg), msg: 'Le istruzioni che precedono il fault hanno già modificato il registro.' },
          { se: I(reg + (k - 1)), msg: 'Ogni istruzione somma ' + c + '.' }
        ]),
        altro: 'Contano solo gli incrementi che precedono il fault.',
        indizi: [(k === 2 ? 'È stata ritirata solo la prima istruzione.' : 'Le istruzioni ritirate sono ' + (k - 1) + '.'), 'Ciascuna somma ' + c + '.', reg + ' + ' + (k - 1) + ' × ' + c + '.'],
        svolgimento: ['Istruzioni ritirate: ' + (k - 1) + '.', 'Incremento: ' + (k - 1) + ' × ' + c + ' = ' + (c * (k - 1)) + '.', 'Registro: ' + reg + ' + ' + (c * (k - 1)) + ' = ' + val + '.'] }; }
      if (cosa === 1) { const giuste = ESA(ind, 4); return { u: '4.1.4', d: testa + 'Quale indirizzo è salvato? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste,
        ok: 'La ' + ORD[k] + ' istruzione si trova a ' + (k - 1) + ' × 4 = ' + (4 * (k - 1)) + ' byte dall’inizio. Il suo indirizzo è ' + H(ind) + '.',
        diagnosi: DIAG(giuste, [
          { se: ESA(ind + 4, 4), msg: 'Questo è l’indirizzo dell’istruzione seguente. Il RIP salvato indica l’istruzione che ha causato il fault.' },
          { se: ESA(base, 4), msg: 'Le istruzioni ritirate hanno già modificato il registro. Ripeterle raddoppierebbe il loro contributo.' },
          { se: ESA(base + k - 1, 4), msg: 'Ogni istruzione occupa 4 byte.' }
        ]),
        altro: 'Il RIP salvato contiene l’indirizzo della ' + ORD[k] + ' istruzione.',
        indizi: [(k === 2 ? 'Prima dell’istruzione con il fault c’è solo la prima.' : 'La ' + ORD[k] + ' istruzione è preceduta da ' + (k - 1) + ' istruzioni.'), (k - 1) + ' × 4 = ' + (4 * (k - 1)) + ', cioè ' + H(4 * (k - 1)) + '.', H(base) + ' + ' + H(4 * (k - 1)) + '.'],
        svolgimento: ['Istruzioni che precedono il fault: ' + (k - 1) + '.', 'Distanza: ' + (4 * (k - 1)) + ' byte = ' + H(4 * (k - 1)) + '.', 'Indirizzo salvato: ' + H(ind) + '.'] }; }
      const giuste = I(n - k).concat(n === k ? ['nessuna', 'zero'] : []);
      return { u: '4.1.4', d: testa + 'Quante istruzioni successive a quella con il fault sono scartate?', segnaposto: 'Un numero', giuste,
        ok: n === k ? 'Il fault riguarda l’ultima istruzione. Nessuna istruzione la segue.' : n === k + 1 ? 'Dopo la ' + ORD[k] + ' resta solo l’ultima istruzione, che viene scartata.' : 'Dopo la ' + ORD[k] + ' ne restano ' + n + ' − ' + k + ' = ' + (n - k) + ', tutte scartate.',
        diagnosi: DIAG(giuste, [
          { se: I(k - 1), msg: 'Queste sono le istruzioni precedenti, che sono ritirate.' },
          { se: I(n - k + 1), msg: 'La domanda riguarda soltanto le successive, esclusa quella con il fault.' },
          { se: I(n), msg: 'Le istruzioni che precedono il fault restano valide.' }
        ]),
        altro: 'Il conteggio parte subito dopo l’istruzione che ha generato il fault.',
        indizi: ['Le istruzioni sono ' + n + '.', 'Il fault riguarda la ' + ORD[k] + '.', n + ' − ' + k + '.'],
        svolgimento: ['Istruzioni complessive: ' + n + '.', 'Fino a quella con il fault: ' + k + '.', 'Successive, scartate: ' + (n - k) + '.'] };
    },
    // 4.1.5 · la cima della pila alla fine dell'ingresso
    (r) => {
      const top = 0x2000 + 8 * r.int(0, 200), ev = r.int(0, 2), cod = ev === 0, n = r.int(3, 15), base = top - top % 16, hw = 40 + (cod ? 8 : 0), sw = 8 * (n + (cod ? 0 : 1)), fine = base - hw - sw, cosa = r.int(0, 2);
      const testa = 'All’ingresso dal modo utente a 64 bit la cima della pila del kernel è a ' + H(top) + '. Il processore la allinea per difetto a 16 byte. L’evento è ' + ['un fault per pagina assente, con codice di errore', 'una divisione intera per zero, senza codice di errore', 'un interrupt del timer, senza codice di errore'][ev] + '. Se manca il codice, lo stub del modello inserisce uno zero. Poi salva ' + n + ' registri. Ogni cella occupa 8 byte. ';
      if (cosa === 0) { const giuste = ESA(fine, 4); return { u: '4.1.5', d: testa + 'Quanto vale RSP al termine dello stub? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste,
        ok: 'Cima allineata ' + H(base) + ', meno ' + hw + ' byte del processore e ' + sw + ' dello stub. RSP vale ' + H(fine) + '.',
        diagnosi: DIAG(giuste, [
          { se: ESA(base - hw, 4), msg: 'Dopo il processore interviene lo stub, che deposita altri ' + sw + ' byte.' },
          top !== base ? { se: ESA(top - hw - sw, 4), msg: 'Lo scarto di 8 byte può dipendere dall’allineamento iniziale o dalla cella del codice di errore. Occorre contare sia gli 8 byte saltati sia la cella per il codice o lo zero.' } : null,
          { se: ESA(base - 40 - 8 * n, 4), msg: 'Fra i cinque campi e i registri è presente una cella per il codice di errore o per lo zero inserito dallo stub.' },
          { se: ESA(base + hw + sw, 4), msg: 'La pila cresce verso gli indirizzi bassi. RSP diminuisce.' }
        ]),
        altro: 'Dalla cima allineata si sottraggono sia i byte scritti dal processore sia quelli dello stub.',
        indizi: ['Cima allineata: ' + H(base) + '.', 'Il processore deposita ' + hw + ' byte, lo stub ' + sw + '.', H(base) + ' − ' + (hw + sw) + ', cioè − ' + H(hw + sw) + '.'],
        svolgimento: ['Allineamento: ' + H(top) + ' → ' + H(base) + '.', 'Processore: ' + hw + ' byte. Stub: ' + sw + ' byte.', 'RSP = ' + H(base) + ' − ' + H(hw + sw) + ' = ' + H(fine) + '.'] }; }
      if (cosa === 1) { const giuste = I(sw); return { u: '4.1.5', d: testa + 'Quanti byte ha depositato lo stub?', segnaposto: 'Un numero', giuste,
        ok: cod ? 'Soltanto i registri: ' + n + ' × 8 = ' + sw + ' byte.' : 'Lo zero di riempimento e i registri: ' + (n + 1) + ' × 8 = ' + sw + ' byte.',
        diagnosi: DIAG(giuste, [
          { se: I(cod ? sw + 8 : sw - 8), msg: cod ? 'Il codice di errore è già stato depositato dal processore, e lo stub omette lo zero.' : 'Manca lo zero che occupa il posto del codice di errore.' },
          { se: I(sw / 8), msg: 'Queste sono le celle. Ciascuna occupa 8 byte.' },
          { se: I(hw + sw), msg: 'Una parte di questi byte è stata depositata dal processore.' }
        ]),
        altro: 'Ogni cella depositata dallo stub aggiunge 8 byte al conteggio.',
        indizi: [cod ? 'Il codice di errore è già sulla pila.' : 'Lo stub deposita uno zero in luogo del codice.', 'Poi salva ' + n + ' registri.', (cod ? n : n + 1) + ' × 8.'],
        svolgimento: ['Celle dello stub: ' + (cod ? n : n + 1) + '.', 'Ogni cella: 8 byte.', 'Byte: ' + sw + '.'] }; }
      const giuste = I(hw);
      return { u: '4.1.5', d: testa + 'Quanti byte ha depositato il processore, senza contare l’allineamento?', segnaposto: 'Un numero', giuste,
        ok: cod ? 'Cinque valori del frame e il codice di errore: 6 × 8 = 48 byte.' : 'I cinque valori del frame: 5 × 8 = 40 byte.',
        diagnosi: DIAG(giuste, [
          { se: I(cod ? 40 : 48), msg: cod ? 'Per un fault di pagina il processore scrive anche il codice di errore dopo il frame.' : 'Questo evento è privo di codice di errore. Lo zero è depositato dallo stub.' },
          { se: I(hw + sw), msg: 'Una parte di questi byte è stata depositata dallo stub.' },
          { se: I(hw / 8), msg: 'Queste sono le celle. Ciascuna occupa 8 byte.' }
        ]),
        altro: 'Il codice di errore si aggiunge al frame solo per gli eventi che lo prevedono.',
        indizi: ['Il frame ha cinque valori.', cod ? 'Il fault di pagina richiede un codice di errore.' : 'Questo evento è privo di valori aggiuntivi.', (cod ? 6 : 5) + ' × 8.'],
        svolgimento: ['Frame: 5 valori.', cod ? 'Codice di errore: 1 valore.' : 'Nessun codice di errore.', 'Byte: ' + hw + '.'] };
    },
    // 4.1.6 · un registro attraverso stub e gestore
    (r) => {
      const a = r.int(10, 99), b = r.int(100, 199), x = r.int(200, 255), y = r.int(1, 9), salvati = r.scegli(['soltanto RAX', 'soltanto RBX', 'RAX e RBX', 'nessun registro']), chi = r.scegli(['RAX', 'RBX']);
      const salvo = /RAX e RBX/.test(salvati) || salvati === 'soltanto ' + chi, mio = chi === 'RAX' ? a : b, suo = chi === 'RAX' ? x : y, v = salvo ? mio : suo, giuste = I(v);
    const azione = salvati === 'nessun registro' ? 'Lo stub non salva né ripristina alcun registro' : 'Lo stub salva e ripristina ' + salvati;
      return { u: '4.1.6', d: 'Un programma ha RAX = ' + a + ' e RBX = ' + b + ' quando si verifica un interrupt. ' + azione + '. Il gestore scrive ' + x + ' in RAX e ' + y + ' in RBX. Quanto vale ' + chi + ' alla ripresa?', segnaposto: 'Un numero', giuste,
        ok: salvo ? chi + ' è stato salvato sulla pila e ripristinato prima di IRETQ. Vale ' + mio + '.' : chi + ' conserva il valore scritto dal gestore, ' + suo + '.',
        diagnosi: DIAG(giuste, [
          { se: I(salvo ? suo : mio), msg: salvo ? 'La copia sulla pila è ripristinata prima di IRETQ e sostituisce il valore scritto dal gestore.' : 'Nessuna copia di ' + chi + ' può riportare il valore del programma. IRETQ ripristina soltanto il frame.' },
          { se: I(chi === 'RAX' ? b : a), msg: 'Questo è il valore dell’altro registro.' },
          { se: I(0), msg: 'Nessuna operazione azzera i registri al ritorno.' }
        ]),
        altro: 'Il risultato dipende dalla presenza di una copia di ' + chi + ' da ripristinare.',
        indizi: [azione + '.', 'Il gestore scrive ' + suo + ' in ' + chi + '.', salvo ? 'La copia è ripristinata.' : 'IRETQ lascia invariati RAX e RBX.'],
        svolgimento: [chi + (salvo ? ' è salvato sulla pila.' : ' non è salvato.'), 'Il gestore scrive ' + suo + ' in ' + chi + '.', 'Alla ripresa ' + chi + ' = ' + v + '.'] };
    },
    // 4.1.7 · una seconda richiesta, oppure il numero di frame
    (r) => {
      if (r.int(0, 1) === 0) {
        const pa = r.int(2, 6), q = r.scegli([pa - 1, pa + 1, pa + 2, pa]), ifa = r.int(0, 1) === 1, n = ifa && q > pa;
        return { u: '4.1.7', d: 'Un gestore di priorità ' + pa + ' ha ' + (ifa ? 'riportato IF a 1' : 'lasciato IF a 0') + '. Mantiene questo valore durante il servizio. Arriva una richiesta mascherabile di priorità ' + q + '. Nel modello un numero più alto indica un’urgenza maggiore. Che cosa accade?', guida: 'Si scelga la risposta.', o: [
          { t: 'Sospende il gestore ed entra in servizio', ok: n, fb: n ? 'La priorità ' + q + ' supera ' + pa + ' e IF vale 1.' : q > pa ? 'Con IF a 0 il processore rinvia anche una richiesta più urgente.' : 'Il controller trattiene le richieste di priorità pari o inferiore a quella in servizio.' },
          { t: 'Resta pendente fino al termine del gestore', ok: !n, fb: !n ? (q > pa ? 'Con IF a 0 il processore rinvia gli interrupt mascherabili.' : 'La priorità ' + q + ' non supera ' + pa + '. Il controller trattiene la richiesta.') : 'La priorità è maggiore e IF vale 1. La richiesta può essere servita subito.' },
          { t: 'Va perduta', fb: 'Il controller registra la richiesta e la conserva finché è pendente.' }] };
      }
      const p0 = r.int(1, 3), seq = [p0 + r.int(1, 3)]; seq.push(seq[0] + r.scegli([-1, 1, 2])); seq.push(Math.max(1, seq[1] + r.scegli([-2, 1, 3])));
      let cima = p0, frame = 1; seq.forEach((q) => { if (q > cima) { cima = q; frame++; } });
      const giuste = I(frame);
      return { u: '4.1.7', d: 'Un gestore di priorità ' + p0 + ' ha sospeso il programma. Arrivano in ordine tre richieste mascherabili di priorità ' + seq.join(', ') + '. A ogni arrivo il gestore in esecuzione ha già riabilitato gli interrupt. Nessun gestore è ancora terminato. Una priorità maggiore corrisponde a un numero più alto. Quanti frame ci sono sulla pila dopo la decisione sull’ultima richiesta?', segnaposto: 'Un numero', giuste,
        ok: 'Un frame per il programma sospeso, più uno per ogni richiesta accettata: ' + frame + '.',
        diagnosi: DIAG(giuste, [
          { se: I(frame - 1), msg: 'Va contato anche il primo frame, quello che riporta al programma.' },
          { se: I(4), msg: 'Una richiesta è accettata soltanto se la sua priorità supera quella del servizio in corso. Le altre restano pendenti.' },
          { se: I(1), msg: 'Con IF a 1 una richiesta più urgente sospende il gestore in corso. Il processore deposita un nuovo frame.' }
        ]),
        altro: 'Al frame iniziale si aggiunge un frame ogni volta che una richiesta supera la priorità in servizio in quell’istante.',
        indizi: ['Il primo frame riporta al programma.', 'Una richiesta entra soltanto se supera la priorità in servizio.', 'Le richieste rinviate restano pendenti, senza frame.'],
        svolgimento: (() => { let c = p0, f = 1; const out = ['All’inizio: 1 frame, priorità in servizio ' + p0 + '.']; seq.forEach((q) => { if (q > c) { f++; out.push('Richiesta ' + q + ' > ' + c + ': accettata, ' + f + ' frame.'); c = q; } else out.push('Richiesta ' + q + ' ≤ ' + c + ': pendente.'); }); return out; })() };
    }
  ] });
})();
