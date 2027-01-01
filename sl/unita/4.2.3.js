'use strict';
SL.unita423 = (() => {
  const H = SL.kern.H, BASE = 0x5000;
  const conti = (p) => { const ok = p.esito === 'ok', k = ok ? Math.min(p.n, p.cap) : 0; return { ok, k, rax: ok ? k : -9, ptr: BASE + k, resto: p.n - k, giri: ok ? Math.ceil(p.n / p.cap) : 0 }; };
  // fase: 0 la richiesta · 1 la risposta · 2 i byte confermati · 3 il nuovo puntatore · 4 la nuova lunghezza · 5 il ciclo
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conti(p), els = [], passo = o.w / 20;
    for (let i = 0; i < p.n; i++) els.push(el.cella(pre + 'b' + i, o.x + i * passo, o.y, passo - 4, o.hc, String(i), f >= 2 && i < c.k ? 'on' : f >= 3 && i === c.k ? 'att' : 'zero', { piccola: true }));
    els.push(el.nota(pre + 'n0', o.x, o.y + o.hc + 6, H(BASE), 'mono minuta', f < 3 || c.k === 0 ? 'att' : ''));
    if (f >= 3 && c.k > 0 && c.k < p.n) els.push(el.nota(pre + 'n1', o.x + c.k * passo, o.y + o.hc + 6, H(c.ptr), 'mono minuta', 'att'));
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const stato = f < 2 ? 'Conteggio dei byte confermati ancora da esaminare.' : !c.ok ? 'Nessun byte confermato. Il primo resta all’indirizzo ' + H(BASE) + '.' : 'Confermati i byte da 0 a ' + (c.k - 1) + '.' + (!c.resto ? ' Trasferimento completo.' : f >= 3 ? ' Il primo byte residuo ha indice ' + c.k + ' e indirizzo ' + H(c.ptr) + '.' : '');
      els.push(el.testo(pre + 'testo', 'Buffer di ' + p.n + ' byte a ' + H(BASE) + ', indici da 0 a ' + (p.n - 1) + '. ' + stato));
    }
    if (o.conti) {
      const y2 = o.y + o.hc + 40, w = (o.w - 3 * o.gap) / 4;
      const B = (id, k, eti, txt, da, st) => el.box(pre + id, o.x + k * (w + o.gap), y2, w, o.h, eti, f >= da ? txt : '·', f === da ? (st || 'att') : f > da ? (st === 'err' ? 'err' : 'on') : '', { cls: 'stretta' });
      els.push(B('q1', 0, 'richiesta', H(BASE) + ' · ' + p.n + ' byte', 0), B('q2', 1, 'risposta del kernel', 'RAX = ' + (c.ok ? c.k : '−9'), 1, c.ok ? 'att' : 'err'), B('q3', 2, 'inizio residuo', c.resto ? 'RSI = ' + H(c.ptr) : 'nessuno', 3), B('q4', 3, 'byte residui', c.resto ? 'RDX = ' + c.resto : '0', 4));
    }
    return els;
  };
  return { H, BASE, conti, quadro };
})();
SL.registra('4.2.3', {
  titolo: 'Convalida, valori di ritorno e avanzamento parziale',
  obiettivo: 'Obiettivo: calcolare il puntatore e la lunghezza dopo una scrittura parziale e decidere quando terminare il ciclo o gestire un errore.',
  concetti: [['puntatore', 'Il punto di ripresa'], ['bilancio', 'I byte residui'], ['scudo', 'Il caso del descrittore invalido']],
  filigrana: ['puntatore', 'bilancio', 'scudo'],
  richiami: {
    carte: [
      { sim: 'puntatore', da: 'Dall’unità 2.5.3', t: 'Il trasferimento parziale', d: 'Una write può consegnare meno byte di quelli richiesti. Il valore restituito ne indica il numero.' },
      { sim: 'scudo', da: 'Dall’unità 4.2.2', t: 'EBADF', d: 'Con un descrittore non valido il kernel restituisce −9, senza copiare alcun byte.' },
      { sim: 'hex', da: 'Dall’unità 1.2.4', t: 'L’esadecimale', d: 'A 0x5009 segue 0x500A, e a 0x500F segue 0x5010.' }
    ],
    domanda: { d: 'Prima di proseguire: un buffer ha inizio all’indirizzo 0x5000. A quale indirizzo si trova il suo sesto byte?', o: [
      { t: '0x5005', ok: true, fb: 'Il primo byte è a 0x5000, e il sesto si trova cinque posizioni più avanti.' },
      { t: '0x5006', fb: 'A 0x5006 si trova il settimo byte, poiché il primo è a 0x5000.' },
      { t: '0x5060', fb: 'Ogni byte incrementa l’indirizzo di una unità.' }
    ] }
  },
  idea: {
    titolo: 'Il conteggio dei byte consegnati',
    termini: ['ciclo di scrittura'],
    testo: [
      'Un programma chiede di scrivere dodici byte in un file. Il sistema può accettarne solo cinque, per esempio se il file raggiunge il limite di dimensione consentito. Il risultato positivo 5 indica un trasferimento parziale. Per proseguire occorre che la destinazione possa ricevere altri dati.',
      'Con il buffer a 0x5000, i cinque byte scritti occupano gli indirizzi da 0x5000 a 0x5004. Il primo byte rimasto si trova a 0x5005. La richiesta successiva parte da lì e riguarda sette byte. Sul file la posizione di scrittura avanza dei cinque byte trasferiti. Nel programma tocca al chiamante aggiornare il puntatore in RSI e la lunghezza in RDX.',
      { fig: 'scena', w: 720, h: 86, titolo: 'Dodici byte richiesti, cinque confermati', nota: 'La prima chiamata ha scritto i byte da 0 a 4. Restano quelli da 5 a 11, a partire da 0x5005.', els: SL.unita423.quadro('g', { n: 12, cap: 5, esito: 'ok' }, 4, { x: 10, y: 8, w: 700, hc: 34 }) },
      'A ogni iterazione del [[ciclo di scrittura]] il programma legge il nuovo conteggio. Dopo un risultato positivo aggiunge quel numero al puntatore e lo sottrae dai byte residui. Il ciclo termina quando il residuo arriva a zero. Se una richiesta di lunghezza positiva restituisce zero, ripeterla senza controlli rischia di produrre un ciclo senza progresso.',
      'Un risultato negativo indica un errore. Con EBADF la verifica del descrittore fallisce prima della copia. Il programma conserva il puntatore e la lunghezza e controlla la destinazione prima di riprovare. Per altri errori gli effetti dipendono dall’operazione e dal dispositivo.',
      'La pipe dell’unità precedente ha regole specifiche. Su Linux, per scritture fino a PIPE_BUF compreso (4096 byte), lo spazio insufficiente può far attendere il chiamante. In modo non bloccante la stessa richiesta fallisce senza trasferire dati. Se restano cinque byte liberi, una richiesta di dodici deve quindi attendere o fallire senza inserire nella pipe neppure i primi cinque.'
    ]
  },
  esperimento: {
    faremo: [
      'Il laboratorio usa una destinazione simulata. Se la chiamata riesce, accetta a ogni passo il minore fra i byte ancora da scrivere e il limite scelto. L’altra possibilità è un errore EBADF.',
      'Il diagramma mostra il buffer dopo la prima chiamata. Il confronto fra i limiti di 5 e 20 byte permette di verificare quando occorra una seconda richiesta.'
    ],
    vedrai: [
      ['memory', 'Il buffer', 'Ogni cella porta l’indice di un byte. La numerazione inizia da zero.'],
      ['register', 'Richiesta e risposta', 'La prima coppia di riquadri mostra i dati iniziali e il risultato della chiamata.'],
      ['puntatore', 'La parte residua', 'Gli ultimi due riquadri mostrano da dove ripartire e quanti byte restano.']
    ]
  },
  lab: {
    titolo: 'Dopo la prima write',
    scena: { w: 860, h: 188 },
    atti: ['La richiesta', 'La risposta', 'L’aggiornamento', 'Il ciclo'],
    controlli: [
      { id: 'esito', tipo: 'scelta', eti: 'La chiamata', opzioni: [['ok', 'riesce'], ['errore', 'fallisce con EBADF']], valore: 'ok' },
      { id: 'n', tipo: 'scelta', eti: 'Byte da consegnare', opzioni: [[12, '12'], [20, '20']], valore: 12 },
      { id: 'cap', tipo: 'scelta', eti: 'Limite per chiamata in byte', opzioni: [[5, '5'], [8, '8'], [20, '20']], valore: 5 }
    ],
    nota: 'Il buffer inizia a 0x5000. Il limite vale per ogni chiamata riuscita. In caso di EBADF occorre correggere il descrittore prima di riprovare.',
    previsione: {
      domanda: (p) => 'Il programma chiama write con RSI = 0x5000 e RDX = ' + p.n + '. ' + (p.esito === 'ok' ? 'RAX al ritorno vale ' + Math.min(p.n, p.cap) + '.' : 'RAX vale −9 (EBADF). Il programma corregge il descrittore.') + ' Quale richiesta resta da eseguire?',
      opzioni: (p) => {
        const k = Math.min(p.n, p.cap), v = [[0x5000 + ':' + p.n, 'RSI = 0x5000 e RDX = ' + p.n]];
        if (k < p.n) v.push([(0x5000 + k) + ':' + (p.n - k), 'RSI = ' + SL.kern.H(0x5000 + k) + ' e RDX = ' + (p.n - k)], [0x5000 + ':' + (p.n - k), 'RSI = 0x5000 e RDX = ' + (p.n - k)]);
        v.push([(0x5000 + k) + ':' + p.n, 'RSI = ' + SL.kern.H(0x5000 + k) + ' e RDX = ' + p.n], ['fine', 'Nessuna, il trasferimento è completo']);
        return v;
      }
    },
    confronto: (pred, esito, p) => {
      const nome = v => SL.unita['4.2.3'].lab.previsione.opzioni(p).find(o => o[0] === v)[1];
      const inizio = pred === esito ? 'Previsione corretta. ' : 'Previsione scelta «' + nome(pred) + '». ';
      return inizio + (esito === 'fine' ? 'Tutti i byte sono stati scritti.' : nome(esito) + '. ' + (p.esito === 'errore' ? 'EBADF precede la copia. Dopo la correzione del descrittore restano da inviare tutti i byte.' : 'Il conteggio restituito fa avanzare il puntatore e riduce il residuo della stessa quantità.'));
    },
    costruisci(p) {
      const U = SL.unita423, H = U.H, passi = [], c = U.conti(p), R = c.ok ? String(c.k) : '−9';
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'BUFFER DEL PROGRAMMA', 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 24, w: 820, hc: 36, conti: true, h: 60, gap: 14 }));
      const hud = (f) => [['Byte richiesti', String(p.n), 'a'], ['Byte confermati', f >= 1 ? String(c.k) : '·'], ['Byte residui', f >= 4 ? String(c.resto) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'La richiesta', 'Il buffer contiene ' + p.n + ' byte, da ' + H(U.BASE) + ' a ' + H(U.BASE + p.n - 1) + '. Il programma chiama write con RSI = ' + H(U.BASE) + ' e RDX = ' + p.n + '. La richiesta copre l’intero buffer.', {});
      const quantita = [...new Set([p.n, Math.min(p.n, p.cap), 0])];
      P(1, 1, 'La risposta del kernel', c.ok ? 'La destinazione accetta ' + c.k + ' byte. ' + (c.resto ? 'Il risultato positivo indica una scrittura parziale.' : 'La prima chiamata trasferisce tutto il buffer.') : 'La verifica del descrittore fallisce. Il kernel restituisce −9, il valore di EBADF, prima di copiare dati.', { calc: 'RAX = ' + R,
        chiedi: { d: 'Quanti byte ha scritto questa chiamata?', o: quantita.map(String), g: quantita.indexOf(c.k), no: c.ok ? 'Il risultato positivo in RAX indica il numero di byte scritti.' : 'EBADF indica che il controllo del descrittore ha impedito la copia.' } });
      P(2, 2, 'I byte confermati', c.ok ? 'I primi ' + c.k + ' byte, da ' + H(U.BASE) + ' a ' + H(U.BASE + c.k - 1) + ', sono stati scritti. Il loro ultimo indice è ' + (c.k - 1) + '.' : 'Il programma deve ancora trasferire l’intero buffer. Il numero 9 identifica l’errore.', { calc: 'confermati: ' + c.k });
      P(3, 2, 'Il puntatore', c.resto ? (c.ok ? 'Il byte di indice ' + c.k + ' è il primo ancora da scrivere. Per ripartire da quel byte il programma prepara RSI = ' + H(c.ptr) + '.' : 'Il primo byte da scrivere resta a ' + H(U.BASE) + '. Avanzare di nove posizioni farebbe saltare i primi nove byte.') : 'Il calcolo porta al primo indirizzo oltre il buffer. Nessuna nuova chiamata deve leggere da questo indirizzo.', { calc: H(U.BASE) + ' + ' + c.k + ' = ' + H(c.ptr) });
      const risultato = c.resto ? 'RSI = ' + H(c.ptr) + ' · RDX = ' + c.resto : 'consegna completa';
      P(4, 2, 'La lunghezza residua', c.ok ? (c.resto ? 'Dai ' + p.n + ' byte iniziali il programma sottrae i ' + c.k + ' già scritti. Per la prossima chiamata prepara RDX = ' + c.resto + '.' : 'La lunghezza residua è zero. Il ciclo termina senza altre scritture.') : 'Il residuo coincide con la richiesta iniziale di ' + p.n + ' byte. Prima di ritentare il programma deve ottenere un descrittore valido per la scrittura.', { calc: p.n + ' − ' + c.k + ' = ' + c.resto, esito: [risultato, c.ok ? 'si' : 'no'] });
      const quote = Array.from({ length: c.giri }, (_, i) => Math.min(p.cap, p.n - i * p.cap));
      P(5, 3, c.ok ? 'Il ciclo di scrittura' : 'Il controllo del descrittore', c.ok ? (c.resto ? 'La scena mostra il residuo della prima scrittura. Se il limite resta di ' + p.cap + ' byte e ogni chiamata riesce, in tutto occorrono ' + c.giri + ' chiamate. A ogni ritorno il programma userà il conteggio effettivo in RAX.' : 'Una sola chiamata ha trasferito i ' + p.n + ' byte richiesti.') : 'Il descrittore potrebbe essere chiuso o aperto solo in lettura. Una volta corretta la destinazione in RDI, il programma può riprovare con gli stessi valori di RSI e RDX.', { calc: c.ok ? (c.resto ? quote.join(' + ') + ' = ' : '') + p.n + ' byte' : 'nessun avanzamento', esito: [risultato, c.ok ? 'si' : 'no'] });
      return { passi, esito: c.resto ? c.ptr + ':' + c.resto : 'fine' };
    }
  },
  bilancio: {
    regola: [
      'Dopo una scrittura di k byte, il programma avanza il puntatore di k posizioni e riduce di k il conteggio residuo. Se il residuo è zero ha finito.',
      'Il codice di errore non è un conteggio. Con EBADF nessun byte è stato scritto. Prima di ritentare occorre controllare il descrittore.'
    ],
    errori: [
      ['Ripartire dall’inizio del buffer.', 'I byte confermati sono già stati consegnati. Un nuovo invio li consegnerebbe due volte.'],
      ['Aggiornare soltanto la lunghezza.', 'Con il puntatore invariato la chiamata successiva invierebbe di nuovo i primi byte, e gli ultimi andrebbero perduti.'],
      ['Usare −9 per aggiornare il puntatore.', 'Sottrarre 9 riporterebbe il puntatore prima del buffer. Il valore −9 segnala EBADF.']
    ],
    saFare: ['Calcolare il puntatore per la chiamata successiva.', 'Calcolare i byte residui.', 'Trattare un valore negativo come un errore, senza avanzare.'],
    esercizi: [
      { d: 'Un programma chiama write con RSI = 0x7000 e RDX = 30. Il kernel restituisce 11. Quale valore va scritto in RSI per la chiamata successiva? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste: ['700b', '0x700b', '700bh'],
        ok: 'Il puntatore avanza dei byte confermati: 0x7000 + 11 = 0x700B.',
        diagnosi: [
          { se: ['7011', '0x7011', '7011h'], msg: 'Undici in esadecimale si scrive 0xB.' },
          { se: ['7000', '0x7000', '7000h'], msg: 'I primi 11 byte sono già stati consegnati. Una ripresa da questo indirizzo li invierebbe di nuovo.' },
          { se: ['701e', '0x701e', '701eh'], msg: 'Questo è l’indirizzo che segue la fine del buffer. Sono stati consegnati soltanto 11 byte.' }
        ],
        altro: 'Al puntatore iniziale si aggiunge il numero di byte scritti, espresso in esadecimale.',
        indizi: ['I byte confermati sono 11.', '11 in esadecimale è 0xB.', '0x7000 + 0xB.'],
        svolgimento: ['Byte confermati: 11 = 0xB.', 'Nuovo puntatore: 0x7000 + 0xB.', 'RSI = 0x700B.'] },
      { d: 'Una write richiede 30 byte e ne trasferisce 11. Quale valore va scritto in RDX per la chiamata successiva?', segnaposto: 'Un numero', giuste: ['19', 'diciannove'],
        ok: 'La lunghezza diminuisce dei byte confermati: 30 − 11 = 19.',
        diagnosi: [
          { se: ['30', 'trenta'], msg: 'Con la lunghezza invariata la chiamata richiederebbe 11 byte oltre la fine del buffer.' },
          { se: ['11', 'undici'], msg: 'Questi sono i byte già consegnati. Occorrono quelli residui.' }
        ],
        altro: 'Il conteggio residuo è la differenza fra byte richiesti e byte scritti.',
        indizi: ['Erano richiesti 30 byte.', 'Ne sono stati consegnati 11.', '30 − 11.'],
        svolgimento: ['Richiesti: 30.', 'Confermati: 11.', 'RDX = 19.'] },
      { d: 'Una write con RSI = 0x7000 e RDX = 30 restituisce −9. Come si preparano RSI e RDX dopo aver corretto il descrittore?', guida: 'Si scelga la risposta.', o: [
        { t: 'Con RSI = 0x7000 e RDX = 30', ok: true, fb: 'La verifica del descrittore è fallita prima della copia.' },
        { t: 'Con RSI = 0x7009 e RDX = 21', fb: 'Il 9 è il codice dell’errore. Nessun byte è stato consegnato.' },
        { t: 'Con RSI = 0x6FF7 e RDX = 39', fb: 'Sottrarre 9 sposterebbe il puntatore prima dell’inizio del buffer.' }] }
    ],
    sfida: ['cslez4_2_04_syscalls_04', 'Trasferimenti parziali, EOF ed errori']
  }
});
