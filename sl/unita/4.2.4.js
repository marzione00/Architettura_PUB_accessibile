'use strict';
SL.unita424 = (() => {
  // fase: 0 la chiamata · 1 l'esame della pipe · 2 l'attesa · 3 l'arrivo del byte · 4 l'assegnazione del processore · 5 il confronto
  // Con t = 0 la pipe è vuota e tutti i descrittori di scrittura sono chiusi.
  const tempo = (p, f, fine) => [0, 0, 2, p.t, p.t + 1, fine][f];
  const quadro = (pre, p, f, o) => {
    const el = SL.el, t = p.t, eof = t === 0, bl = !eof && p.modo === 'blocco', T = o.T || 14, u = o.w / T, els = [];
    for (let k = 0; k <= T; k += 2) els.push(el.nota(pre + 'k' + k, o.x + k * u - 4, o.y, String(k), 'mono minuta'));
    const seg = (id, da, a, txt, st) => els.push(el.cella(pre + id, o.x + da * u, o.y + 22, (a - da) * u - (a - da === 1 ? 1 : 3), o.hc, txt, st, { piccola: true, cls: 'minuta' }));
    const ora = tempo(p, f, T);
    if (bl) {
      if (f >= 2) seg('s1', 0, Math.min(ora, t), 'sospeso', f === 2 ? 'att' : 'zero');
      if (f >= 4) seg('s2', t, t + 1, 'pronto', f === 4 ? 'att' : 'on');
      if (f >= 5) seg('s3', t + 1, T, 'in esecuzione', 'att');
    } else if (f >= 2) seg('s1', 0, ora, f === 2 ? 'esegue' : 'in esecuzione', 'on');
    if (!eof && f >= 3) els.push(el.nota(pre + 'ev', o.x + t * u - 4, o.y + 22 + o.hc + 6, '↑ byte a ' + t + ' ms', 'mono minuta', 'att'));
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const evento = eof ? 'Pipe vuota, tutti gli scrittori hanno chiuso.' : f >= 3 ? 'Arrivo del byte a ' + t + ' ms.' : 'Nessun byte arrivato.';
      const storia = !f ? 'Richiesta a 0 ms.' : !bl ? 'Ritorno a 0 ms. Il lettore prosegue in modo utente.' : f < 3 ? 'Lettore sospeso da 0 ms.' : 'Sospeso da 0 a ' + t + ' ms. Pronto da ' + t + (f >= 4 ? ' a ' + (t + 1) + ' ms. Di nuovo in esecuzione da ' + (t + 1) + ' ms.' : ' ms.');
      els.push(el.testo(pre + 'tempi', 'Tempo osservato fino a ' + ora + ' ms. ' + evento + ' ' + storia));
    }
    if (o.conti) {
      const y2 = o.y + 22 + o.hc + 40, w = (o.w - 3 * o.gap) / 4;
      const stato = f === 0 ? 'chiama read' : bl ? (f <= 2 ? 'sospeso' : f === 3 ? 'pronto' : 'in esecuzione') : 'in esecuzione';
      const nellaPipe = eof || f < 3 || (bl && f >= 4) ? 0 : 1;
      els.push(el.box(pre + 'q1', o.x, y2, w, o.h, 'processo lettore', stato, f >= 1 && f <= 3 && bl ? 'att' : 'on', { cls: 'stretta' }),
        el.box(pre + 'q2', o.x + w + o.gap, y2, w, o.h, 'byte nella pipe', String(nellaPipe), f === 3 ? 'att' : 'on', { cls: 'stretta' }),
        el.box(pre + 'q3', o.x + 2 * (w + o.gap), y2, w, o.h, 'valore restituito', bl ? (f >= 4 ? 'RAX = 1' : 'RAX = ·') : (f >= 1 ? (eof ? 'RAX = 0' : 'RAX = −11') : 'RAX = ·'), (bl ? f === 4 : f === 1) ? 'att' : (bl ? f > 4 : f > 1) ? 'on' : '', { cls: 'stretta' }),
        el.box(pre + 'q4', o.x + 3 * (w + o.gap), y2, w, o.h, 'fine della chiamata', bl ? (f >= 4 ? (t + 1) + ' ms' : '·') : (f >= 1 ? '0 ms' : '·'), (bl ? f >= 4 : f >= 1) ? 'att' : '', { cls: 'stretta' }));
    }
    return els;
  };
  return { tempo, quadro };
})();
SL.registra('4.2.4', {
  titolo: 'Quando una chiamata di sistema si blocca',
  obiettivo: 'Obiettivo: ricostruire quando termina una lettura da una pipe vuota e distinguere l’attesa di dati dalla fine del flusso.',
  concetti: [['coda', 'L’attesa all’interno della chiamata'], ['clock', 'Risveglio e ripresa'], ['scudo', 'EAGAIN e fine dei dati']],
  filigrana: ['clock', 'coda', 'scudo'],
  richiami: {
    carte: [
      { sim: 'bus', da: 'Dall’unità 4.2.2', t: 'La pipe', d: 'I byte immessi all’estremità di scrittura si leggono nello stesso ordine all’altra estremità.' },
      { sim: 'scudo', da: 'Dall’unità 4.2.2', t: 'Il valore restituito', d: 'Il risultato diretto di una lettura può essere positivo, nullo oppure negativo. Solo il primo caso indica che sono arrivati dati.' },
      { sim: 'interrupt', da: 'Dall’unità 4.1.1', t: 'Il timer', d: 'Un interrupt del timer può riportare il controllo al kernel, che può scegliere un altro processo da eseguire.' }
    ],
    domanda: { d: 'Prima di proseguire: un programma chiama read su una pipe che contiene già 3 byte, chiedendone 1. Che cosa accade?', o: [
      { t: 'La read restituisce 1 senza attendere altri dati', ok: true, fb: 'Il kernel può soddisfare la richiesta con il primo byte disponibile.' },
      { t: 'La read attende che la pipe si riempia', fb: 'Per una lettura è sufficiente la presenza di almeno un byte.' },
      { t: 'La read restituisce 3', fb: 'Il programma ha richiesto un solo byte, e gli altri due restano nella pipe.' }
    ] }
  },
  idea: {
    titolo: 'Una pipe vuota può ancora ricevere dati',
    termini: ['chiamata bloccante', 'scheduler', 'o_nonblock', 'eagain'],
    testo: [
      'Un programma chiede un byte a una pipe vuota. Se almeno un descrittore di scrittura è ancora aperto, altri dati possono arrivare. Se sono tutti chiusi, `read` restituisce zero e segnala la fine del flusso. I byte presenti alla chiusura dell’ultimo scrittore restano leggibili fino a esaurimento. Una richiesta di zero byte non permette di riconoscere la fine del flusso.',
      'Con la pipe vuota e uno scrittore presente, una [[chiamata bloccante]] può sospendere il lettore nel kernel. Finché resta sospeso, il lettore non usa la CPU. Nell’esempio il processo ha un solo flusso di esecuzione e il kernel può assegnare la CPU a un altro processo.',
      'Quando arriva un byte, il kernel risveglia il lettore. Da quel momento il lettore è pronto. Lo [[scheduler]] stabilisce quando assegnargli la CPU. Alla ripresa il lettore prosegue la stessa `read` nel kernel, ricontrolla la pipe, copia il byte disponibile e torna in modo utente con RAX = 1.',
      { fig: 'scena', w: 720, h: 96, titolo: 'Dall’arrivo del byte alla ripresa della lettura', nota: 'Il processo è sospeso fino a 5 ms, pronto fino a 6 ms, poi di nuovo in esecuzione.', els: SL.unita424.quadro('g', { modo: 'blocco', t: 5 }, 5, { x: 16, y: 4, w: 690, hc: 30, T: 12 }) },
      'Con l’opzione [[o_nonblock|O_NONBLOCK]] la lettura restituisce il controllo senza aspettare dati. Se la pipe è vuota ma uno scrittore può ancora scrivere, il risultato diretto è −11, cioè [[eagain|EAGAIN]]. La funzione C restituisce −1 e pone `errno` a 11. Se non restano scrittori, anche la lettura non bloccante restituisce zero.',
      'Dopo EAGAIN la prima richiesta è conclusa. Per prelevare un byte arrivato più tardi occorre una nuova lettura. Il programma può intanto svolgere altro lavoro o attendere che il canale diventi leggibile.'
    ]
  },
  esperimento: {
    faremo: [
      'All’istante zero un unico lettore chiede un byte a una pipe vuota. Uno scrittore può inviare il byte dopo 3, 5 o 9 ms. Si può anche scegliere il caso in cui tutti gli scrittori hanno già chiuso.',
      'Nel modello il risveglio coincide con l’arrivo del byte. Il lettore sospeso ottiene la CPU un millisecondo più tardi. Si trascurano i tempi di ingresso, copia e ritorno. Il lettore mantiene aperta la pipe e non esegue altre letture.'
    ],
    vedrai: [
      ['clock', 'L’asse del tempo', 'Le barre mostrano gli intervalli già trascorsi, in millisecondi.'],
      ['bus', 'La pipe', 'Il conteggio indica quanti byte restano da leggere.'],
      ['register', 'L’esito', 'I riquadri a destra indicano il risultato in RAX e quando termina la lettura.']
    ]
  },
  lab: {
    titolo: 'Una read su una pipe vuota',
    scena: { w: 860, h: 190 },
    atti: ['La chiamata', 'L’attesa', 'L’arrivo del byte', 'Il confronto'],
    controlli: [
      { id: 'modo', tipo: 'scelta', eti: 'Modo della lettura', opzioni: [['blocco', 'bloccante'], ['subito', 'non bloccante (O_NONBLOCK)']], valore: 'blocco' },
      { id: 't', tipo: 'scelta', eti: 'Scrittori e arrivo del byte', opzioni: [[3, 'a 3 ms'], [5, 'a 5 ms'], [9, 'a 9 ms'], [0, 'tutti chiusi prima della read']], valore: 5 }
    ],
    nota: 'Il lettore chiede un byte una sola volta. Nel modello il risveglio coincide con l’arrivo del dato, la CPU torna al lettore 1 ms dopo e il tempo di copia è trascurabile.',
    previsione: {
      domanda: (p) => 'A 0 ms un processo chiede un byte a una pipe vuota in modo ' + (p.modo === 'blocco' ? 'bloccante' : 'non bloccante') + '. ' + (p.t ? 'Il byte arriverà a ' + p.t + ' ms. Se il lettore si sospende, riavrà la CPU 1 ms dopo l’arrivo.' : 'Tutti i descrittori di scrittura sono già chiusi.') + ' A quale istante termina la read nel modello?',
      opzioni: (p) => p.t ? [[0, 'A 0 ms'], [p.t, 'A ' + p.t + ' ms'], [p.t + 1, 'A ' + (p.t + 1) + ' ms']] : [[0, 'A 0 ms'], [1, 'A 1 ms'], ['attesa', 'Resta in attesa di dati']]
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : pred === 'attesa' ? 'La previsione indicava un’attesa senza termine. ' : 'La previsione indicava ' + pred + ' ms. ') + 'La read termina a ' + esito + ' ms. ' + (!p.t ? 'La pipe è vuota e tutti gli scrittori hanno chiuso. RAX vale 0 in entrambi i modi.' : p.modo === 'subito' ? 'Con O_NONBLOCK il lettore riceve EAGAIN e può riprovare più tardi.' : 'Il lettore torna pronto a ' + p.t + ' ms e riprende a eseguire la chiamata un millisecondo dopo.'),
    costruisci(p) {
      const U = SL.unita424, passi = [], t = p.t, eof = t === 0, bl = !eof && p.modo === 'blocco', fine = bl ? t + 1 : 0;
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'TEMPO IN MILLISECONDI · STATO DEL LETTORE', 'mono')].concat(U.quadro('q', p, f, { x: 24, y: 22, w: 812, hc: 32, conti: true, h: 58, gap: 14 }));
      const hud = (f) => [['Modo', p.modo === 'blocco' ? 'bloccante' : 'non bloccante', 'a'], ['Tempo', U.tempo(p, f, 14) + ' ms'], ['Fine della read', (bl ? f >= 4 : f >= 1) ? fine + ' ms' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      if (eof) {
        P(0, 0, 'Una pipe senza scrittori', 'Il lettore chiede un byte. La pipe è vuota e tutti i descrittori di scrittura sono chiusi.', { chiedi: { d: 'La lettura può ancora ricevere un byte da questa pipe?', o: ['Sì, dopo un’attesa', 'No, il flusso è terminato'], g: 1, no: 'Non restano dati nella pipe e tutti i descrittori di scrittura sono chiusi.' } });
        P(1, 1, 'La fine del flusso', 'Il kernel restituisce zero senza sospendere il lettore. Il risultato segnala la fine del flusso perché la richiesta riguardava un byte.', { calc: 'RAX = 0 · fine a 0 ms' });
        P(5, 2, 'Il significato di zero', 'La richiesta era di un byte. La lettura termina a 0 ms in entrambi i modi e il programma prosegue fino al termine della traccia. Se avesse chiesto zero byte, lo stesso risultato non avrebbe permesso di riconoscere la fine del flusso.', { calc: 'richiesto 1 byte · letti 0', esito: ['fine a 0 ms', 'si'] });
        return { passi, esito: fine, atti: ['La richiesta', 'Il risultato', 'Il confronto'] };
      }
      P(0, 0, 'La chiamata', 'Il lettore chiede un byte a una pipe vuota. Lo scrittore tiene aperta la propria estremità e invierà il byte a ' + t + ' ms.',
        { chiedi: { d: 'La pipe vuota indica già la fine del flusso?', o: ['Sì, mancano i dati', 'No, uno scrittore può ancora inviare dati'], g: 1, no: 'La fine del flusso richiede sia la pipe vuota sia la chiusura di tutte le estremità di scrittura.' } });
      P(1, 0, 'La verifica del kernel', bl ? 'La pipe è vuota e uno scrittore è ancora presente. Il kernel sospende il lettore in attesa dei dati. La read resta in corso.' : 'La pipe è vuota e uno scrittore è ancora presente. Con O_NONBLOCK il kernel restituisce −11, cioè EAGAIN. Il modello trascura il tempo di esecuzione della chiamata.', { calc: bl ? 'lettore sospeso' : 'RAX = −11 · fine a 0 ms', esito: bl ? undefined : ['fine a 0 ms', 'si'] });
      P(2, 1, 'A 2 ms', bl ? 'Il lettore è ancora sospeso nel kernel. Un altro processo sta usando la CPU.' : 'Il lettore sta eseguendo altre operazioni. La prima richiesta è conclusa e il programma non ha ancora chiamato di nuovo read.', {});
      P(3, 2, 'L’arrivo del byte', 'A ' + t + ' ms lo scrittore immette un byte nella pipe. ' + (bl ? 'Il kernel risveglia il lettore, che ora è pronto. Il byte resta nella pipe fino alla ripresa della chiamata.' : 'La lettura precedente è terminata a 0 ms. Il nuovo byte rimane nella pipe.'), { calc: bl ? t + ' ms · lettore pronto' : t + ' ms · 1 byte nella pipe' });
      P(4, 2, bl ? 'La ripresa nel kernel' : 'Il byte in attesa', bl ? 'A ' + fine + ' ms lo scheduler assegna la CPU al lettore. La stessa read riprende nel kernel, copia il byte nel buffer e restituisce 1 al programma.' : 'A ' + (t + 1) + ' ms il byte è ancora disponibile. Il programma potrà ottenerlo con un’altra read.', { calc: bl ? 'RAX = 1 · fine a ' + fine + ' ms' : '1 byte nella pipe', esito: ['fine a ' + fine + ' ms', 'si'] });
      P(5, 3, 'I due modi a confronto', bl ? 'L’arrivo del byte e il risveglio coincidono a ' + t + ' ms. La read termina a ' + fine + ' ms. Con O_NONBLOCK sarebbe terminata a 0 ms con EAGAIN.' : 'La read è terminata a 0 ms e a 14 ms la pipe contiene ancora il byte. Con una lettura bloccante il programma lo avrebbe ricevuto a ' + (t + 1) + ' ms.', { calc: 'con attesa ' + (t + 1) + ' ms · senza attesa 0 ms', esito: ['fine a ' + fine + ' ms', 'si'] });
      return { passi, esito: fine };
    }
  },
  bilancio: {
    regola: [
      'Per una lettura di un byte su una pipe vuota con scrittori, il lettore può attendere nel kernel o ricevere EAGAIN in modo non bloccante. Il risveglio rende il lettore pronto a riprendere la chiamata.',
      'Quando la pipe è vuota e tutti i descrittori di scrittura sono chiusi, la stessa richiesta restituisce zero in entrambi i modi.'
    ],
    errori: [
      ['Far terminare la read all’arrivo del byte.', 'All’arrivo il lettore diviene pronto, e per proseguire deve ricevere il processore.'],
      ['Trattare EAGAIN come un guasto.', 'Il codice segnala soltanto che in quel momento il dato è assente. La medesima chiamata, in seguito, può riuscire.'],
      ['Ritenere perduto il byte giunto dopo EAGAIN.', 'Il byte resta nella pipe finché una read lo preleva.']
    ],
    saFare: ['Distinguere una chiamata bloccante da una non bloccante.', 'Separare l’arrivo del dato, il risveglio e l’assegnazione del processore.', 'Interpretare il valore −11.'],
    esercizi: [
      { d: 'Un unico lettore richiede un byte in modo bloccante da una pipe vuota. L’arrivo del byte lo risveglia dopo 8 ms. Ottiene la CPU 2 ms più tardi. Si trascura il tempo di copia e ritorno. Dopo quanti millisecondi termina la read?', segnaposto: 'Un numero', giuste: ['10', 'dieci', '10ms'],
        ok: 'Il byte giunge a 8 ms, il processore a 8 + 2 = 10 ms.',
        diagnosi: [
          { se: ['8', 'otto', '8ms'], msg: 'A 8 ms il lettore torna pronto. Per terminare la read deve ricevere il processore.' },
          { se: ['2', 'due', '2ms'], msg: 'I 2 ms si contano dal risveglio, che avviene a 8 ms.' },
          { se: ['0', 'zero', '0ms'], msg: 'Nel modo bloccante la read attende il byte.' }
        ],
        altro: 'Il tempo totale comprende l’attesa dei dati e quella del processore.',
        indizi: ['Il lettore torna pronto a 8 ms.', 'Riceve il processore 2 ms dopo.', '8 + 2.'],
        svolgimento: ['Arrivo del byte e risveglio: 8 ms.', 'Attesa del processore: 2 ms.', 'Fine della read: 10 ms.'] },
      { d: 'A 0 ms un lettore chiede un byte con O_NONBLOCK su una pipe vuota. Lo scrittore invierà un byte a 8 ms. Quale risultato riceve il lettore in RAX e quando?', guida: 'Si scelga la risposta.', o: [
        { t: '−11, immediatamente', ok: true, fb: 'La pipe è vuota e la read ritorna all’istante 0 con EAGAIN.' },
        { t: '1, dopo 8 ms', fb: 'A 8 ms arriva il dato. La chiamata non bloccante si era già conclusa.' },
        { t: '0, immediatamente', fb: 'Uno zero indicherebbe che i dati sono terminati. In questo caso lo scrittore è ancora attivo e il kernel risponde con EAGAIN.' }] },
      { d: 'Una read non bloccante restituisce EAGAIN. Un byte arriva a 8 ms. L’unico lettore tiene aperta la pipe senza fare altre letture. Dove si trova il byte a 20 ms?', guida: 'Si scelga la risposta.', o: [
        { t: 'Nella pipe', ok: true, fb: 'La pipe conserva i byte finché una read li preleva.' },
        { t: 'Nel buffer del programma', fb: 'Nel buffer i byte giungono soltanto durante una read.' },
        { t: 'È andato perduto', fb: 'Un byte scritto in una pipe resta disponibile al lettore.' }] }
    ]
  }
});
