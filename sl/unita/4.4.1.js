'use strict';
SL.unita441 = (() => {
  const H2 = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
  const dest = (a) => (a < 128 ? 'ram' : a < 144 ? 'ctl' : 'no');
  const NOMI = { ram: 'la RAM', ctl: 'il controller B', no: 'nessuno' }, CHI = { cpu: 'il processore', ctl: 'il controller A' };
  // fase: 0 le richieste · 1 l'arbitraggio · 2 indirizzo e comando · 3 la decodifica · 4 lo scambio
  const quadro = (pre, p, f, o) => {
    const el = SL.el, d = dest(p.a), ok = d !== 'no', lett = p.cmd === 'r', els = [], x2 = o.x + o.w + o.gap, x3 = x2 + o.w + o.gap, py = o.h + 12;
    els.push(el.box(pre + 'a', o.x, o.y, o.w, o.h, 'iniziatore · processore', f === 0 ? 'richiede il bus' : p.master === 'cpu' ? f === 4 ? 'turno concluso' : 'ha il turno' : 'attende', f >= 1 && p.master === 'cpu' ? 'att' : f >= 1 ? 'zero' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x, o.y + py, o.w, o.h, 'iniziatore · controller A', f === 0 ? 'richiede il bus' : p.master === 'ctl' ? f === 4 ? 'turno concluso' : 'ha il turno' : 'attende', f >= 1 && p.master === 'ctl' ? 'att' : f >= 1 ? 'zero' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x, o.y + 2 * py, o.w, o.h, 'arbitro', f >= 1 ? f === 4 ? 'bus libero' : 'turno a ' + (p.master === 'cpu' ? 'processore' : 'controller A') : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }));
    els.push(el.box(pre + 'd', x2, o.y, o.w, o.h, 'bus · comando', f >= 2 ? (lett ? 'lettura' : 'scrittura') : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'e', x2, o.y + py, o.w, o.h, 'bus · indirizzo', f >= 2 ? H2(p.a) : '·', f === 2 || f === 3 ? 'att' : f > 3 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'g', x2, o.y + 2 * py, o.w, o.h, f < 4 || !ok ? 'bus · esito' : lett ? 'dato letto · esito' : 'dato scritto · esito', f >= 4 ? (ok ? H2(lett ? p.a : 0xA5) + ' · ACK' : 'errore di indirizzo') : '·', f >= 4 ? (ok ? 'att' : 'err') : '', { cls: 'stretta' }));
    [['ram', 'RAM · da 0x00 a 0x7F'], ['ctl', 'B · da 0x80 a 0x8F'], ['no', 'da 0x90 a 0xFF']].forEach((r, k) => els.push(el.box(pre + 'm' + k, x3, o.y + k * py, o.w, o.h, r[1], f >= 3 && d === r[0] ? (r[0] === 'no' ? 'nessun componente' : r[0] === 'ram' ? 'selezionata' : 'selezionato') : r[0] === 'no' ? 'nessun componente' : '·', f >= 3 && d === r[0] ? (r[0] === 'no' ? 'err' : 'att') : f >= 3 ? 'off' : '', { cls: 'stretta' })));
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const ordine = f === 0 ? 'Entrambi chiedono il bus.' : 'Turno assegnato al ' + (p.master === 'cpu' ? 'processore. Il controller A attende.' : 'controller A. Il processore attende.');
      const comando = f >= 2 ? (lett ? ' Lettura' : ' Scrittura') + ' all’indirizzo ' + H2(p.a) + '.' : '';
      const scelta = f >= 3 ? (ok ? ' Risponde ' + NOMI[d] + '.' : ' Nessun destinatario.') : '';
      const fine = f === 4 ? (ok ? ' Byte ' + (lett ? 'letto ' : 'scritto ') + H2(lett ? p.a : 0xA5) + ', conferma ACK.' : ' Errore di indirizzo.') + ' Bus libero.' : '';
      els.push(el.testo(pre + 'testo', 'Gli iniziatori sono il processore e il controller A. ' + ordine + comando + scelta + fine + ' Mappa degli indirizzi. RAM da 0x00 a 0x7F, controller B da 0x80 a 0x8F, nessun componente da 0x90 a 0xFF.'));
    }
    return els;
  };
  return { H2, dest, NOMI, CHI, quadro };
})();
SL.registra('4.4.1', {
  titolo: 'Regole di comunicazione di un’interconnessione',
  obiettivo: 'Obiettivo: seguire una transazione su un bus condiviso, indicando l’iniziatore che ottiene il turno, il componente che risponde all’indirizzo e la conclusione dello scambio.',
  concetti: [['bus', 'Le linee del bus'], ['semaforo', 'Una transazione per volta'], ['tabella', 'L’indirizzo seleziona il componente']],
  filigrana: ['bus', 'tabella', 'semaforo'],
  richiami: {
    carte: [
      { sim: 'bus', da: 'Dall’unità 3.1.2', t: 'Il bus', d: 'Le linee di un bus parallelo trasportano insieme i bit di una parola.' },
      { sim: 'dispositivo', da: 'Dall’unità 4.3.1', t: 'I registri del dispositivo', d: 'Il controller espone registri con regole di lettura e scrittura specifiche per ciascun dispositivo.' },
      { sim: 'hex', da: 'Dall’unità 1.2.2', t: 'L’esadecimale', d: '0x80 vale 128 in base dieci e 0x90 vale 144.' }
    ],
    domanda: { d: 'Prima di proseguire: gli indirizzi da 0x80 a 0x8F sono riservati a un controller. Quanti sono?', o: [
      { t: '16', ok: true, fb: 'Da 0x80 a 0x8F varia soltanto l’ultima cifra esadecimale, che assume sedici valori.' },
      { t: '15', fb: 'Vanno contati entrambi gli estremi: da 0 a F i valori sono sedici.' },
      { t: '8', fb: 'L’ultima cifra va da 0 a F, cioè sedici valori.' }
    ] }
  },
  idea: {
    titolo: 'L’iniziatore e il componente che risponde',
    termini: ['bus condiviso', 'transazione', 'arbitro', 'mappa degli indirizzi'],
    testo: [
      'Un [[bus condiviso]] collega processore, memoria e periferiche attraverso un insieme di linee comuni. Nel bus parallelo qui considerato le linee di indirizzo identificano una posizione, quelle di controllo indicano l’operazione e quelle dei dati trasportano il valore letto o scritto.',
      'Il componente che avvia una [[transazione]] si chiama iniziatore. In questo esempio sia il processore sia il controller A possono avviare uno scambio. Se chiedono il bus insieme, l’[[arbitro]] assegna il turno a uno dei due. L’altro attende che il bus torni libero.',
      'Ottenuto il turno, l’iniziatore presenta l’indirizzo e il comando di lettura o scrittura. Le otto linee di indirizzo permettono di distinguere 256 posizioni da un byte. Secondo la [[mappa degli indirizzi]], la RAM occupa le posizioni da 0x00 a 0x7F. Un secondo controller, B, espone sedici registri da 0x80 a 0x8F. Gli indirizzi da 0x90 a 0xFF restano liberi.',
      { fig: 'scena', w: 720, h: 204, titolo: 'Il processore legge il registro 4 del controller B', nota: 'Il controller B sottrae la base 0x80 dall’indirizzo 0x84. Il registro 4 contiene per ipotesi il byte 0x84.', els: SL.unita441.quadro('g', { a: 132, cmd: 'r', master: 'cpu' }, 4, { x: 10, y: 8, w: 222, gap: 17, h: 54 }) },
      'In lettura il componente selezionato fornisce il dato all’iniziatore. In scrittura è l’iniziatore a inviarlo. In questo modello il destinatario conferma lo scambio con il segnale ACK. Per un indirizzo libero la conferma manca e, allo scadere del tempo previsto, l’iniziatore rileva un errore.'
    ]
  },
  esperimento: {
    faremo: [
      'Il processore e il controller A chiedono il bus insieme. I comandi permettono di scegliere chi ottiene il turno, l’indirizzo e l’operazione.',
      'Una lettura a 0x84 e una a 0x90 permettono di distinguere la decisione dell’arbitro dalla risposta del destinatario. A parità di indirizzo, invertire il turno cambia chi avvia la lettura.'
    ],
    vedrai: [
      ['semaforo', 'Gli iniziatori', 'Il processore e il controller A chiedono il bus. L’arbitro assegna il turno.'],
      ['bus', 'Il bus', 'Il bus mostra comando, indirizzo ed esito dello scambio.'],
      ['tabella', 'La mappa degli indirizzi', 'La mappa distingue la RAM, i registri del controller B e gli indirizzi liberi.']
    ]
  },
  lab: {
    titolo: 'Una transazione sul bus',
    scena: { w: 860, h: 232 },
    atti: ['Le richieste', 'Il turno', 'L’indirizzo', 'Lo scambio'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'Indirizzo', opzioni: [[36, '0x24'], [132, '0x84'], [144, '0x90']], valore: 132 },
      { id: 'cmd', tipo: 'scelta', eti: 'Comando', opzioni: [['r', 'lettura'], ['w', 'scrittura di 0xA5']], valore: 'r' },
      { id: 'master', tipo: 'scelta', eti: 'Turno concesso', opzioni: [['cpu', 'al processore'], ['ctl', 'al controller A']], valore: 'cpu' }
    ],
    nota: 'I cinque passi descrivono fasi logiche. A ogni nuova prova i byte della RAM e dei registri di B contengono il valore del proprio indirizzo.',
    previsione: {
      domanda: (p) => 'L’iniziatore pone sul bus l’indirizzo ' + SL.unita441.H2(p.a) + '. La RAM occupa gli indirizzi da 0x00 a 0x7F, i registri del controller B quelli da 0x80 a 0x8F. Gli altri indirizzi sono liberi. Quale componente risponde?',
      opzioni: () => [['ram', 'La RAM'], ['ctl', 'Il controller B'], ['no', 'Nessuno, con errore di indirizzo']]
    },
    confronto: (pred, esito, p) => { const U = SL.unita441; return (pred === esito ? 'Previsione corretta. ' : 'Previsione da rivedere. ') + 'L’indirizzo ' + U.H2(p.a) + (esito === 'ram' ? ' rientra nell’intervallo della RAM.' : esito === 'ctl' ? ' seleziona il registro ' + (p.a - 128) + ' del controller B.' : ' supera 0x8F, l’ultimo indirizzo assegnato. Nessun componente risponde.'); },
    costruisci(p) {
      const U = SL.unita441, H2 = U.H2, passi = [], d = U.dest(p.a), ok = d !== 'no', lett = p.cmd === 'r', chi = U.CHI[p.master], altro = p.master === 'cpu' ? U.CHI.ctl : U.CHI.cpu, off = d === 'ctl' ? p.a - 128 : p.a;
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'INIZIATORI', 'mono'), SL.el.nota('t1', 300, 0, 'BUS', 'mono'), SL.el.nota('t2', 580, 0, 'MAPPA DEGLI INDIRIZZI', 'mono')].map(e => SL.el.testo ? { ...e, desc: false } : e).concat(U.quadro('q', p, f, { x: 20, y: 24, w: 264, gap: 14, h: 56 }));
      const hud = (f) => [['Indirizzo', H2(p.a), 'a'], ['Risponde', f >= 3 ? U.NOMI[d] : '·'], ['Esito', f >= 4 ? (ok ? 'ACK' : 'errore') : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Due richieste', 'Il processore e il controller A chiedono il bus nello stesso istante. Solo uno dei due può usare le linee di indirizzo in questo scambio.', {});
      P(1, 1, 'Il turno', 'L’arbitro concede il bus a un solo iniziatore, in questo caso ' + (p.master === 'cpu' ? 'al processore' : 'al controller A') + '. L’altro iniziatore, ' + altro + ', resta in attesa fino al termine dello scambio.', { calc: 'turno: ' + chi.replace('il ', '') });
      P(2, 2, 'Indirizzo e comando', 'Ottenuto il turno, ' + chi + ' presenta il comando di ' + (lett ? 'lettura' : 'scrittura') + ' e l’indirizzo ' + H2(p.a) + '. La RAM e il controller B ricevono entrambi la richiesta.',
        { calc: (lett ? 'lettura' : 'scrittura') + ' · indirizzo ' + H2(p.a), chiedi: { d: 'L’indirizzo ' + H2(p.a) + ' vale ' + p.a + ' in base dieci. A quale intervallo appartiene?', o: ['Da 0 a 127', 'Da 128 a 143', 'Oltre 143'], g: d === 'ram' ? 0 : d === 'ctl' ? 1 : 2, no: p.a + (d === 'ram' ? ' è minore di 128.' : d === 'ctl' ? ' è compreso fra 128 e 143.' : ' è maggiore di 143.') } });
      P(3, 2, 'Il componente che risponde', d === 'ram' ? 'L’indirizzo appartiene all’intervallo della RAM. Gli altri componenti lo ignorano, e la RAM seleziona la propria cella numero ' + off + '.' : d === 'ctl' ? 'L’indirizzo appartiene all’intervallo del controller B, che ha inizio a 0x80. B calcola il numero del registro con la sottrazione ' + H2(p.a) + ' − 0x80 = ' + off + '. La RAM ignora la richiesta.' : 'L’indirizzo supera 0x8F, l’ultimo assegnato. Nessun componente lo riconosce come proprio.', { calc: ok ? U.NOMI[d].replace(/^(la|il) /, '') + ' · posizione ' + off : 'nessun componente selezionato', esito: [ok ? 'risponde ' + U.NOMI[d] : 'nessuna risposta', ok ? 'si' : 'no'] });
      P(4, 3, ok ? 'Lo scambio' : 'L’errore', ok ? (lett ? U.NOMI[d].replace(/^l/, 'L').replace(/^i/, 'I') + ' pone sul bus il byte ' + H2(p.a) + ' e conferma con ACK. L’iniziatore lo acquisisce e il bus torna libero.' : 'L’iniziatore pone sul bus il byte 0xA5. ' + U.NOMI[d].replace(/^l/, 'L').replace(/^i/, 'I') + ' lo registra e conferma con ACK. Il bus torna libero.') : 'Alla scadenza del tempo previsto l’iniziatore rileva l’assenza di ACK e segnala un errore di indirizzo. Il bus torna libero senza che alcun destinatario abbia acquisito un byte.', { calc: ok ? 'ACK · byte ' + H2(lett ? p.a : 0xA5) : 'errore di indirizzo', esito: [ok ? 'risponde ' + U.NOMI[d] : 'nessuna risposta', ok ? 'si' : 'no'] });
      return { passi, esito: d };
    }
  },
  bilancio: {
    regola: [
      'Su questo bus l’arbitro sceglie chi avvia la transazione. Una volta ottenuto il turno, l’iniziatore invia il comando e l’indirizzo.',
      'L’indirizzo posto sul bus seleziona, attraverso la mappa degli indirizzi, il componente che risponde. Se nessun intervallo lo contiene, la transazione si conclude con un errore.'
    ],
    errori: [
      ['Ritenere che il turno sul bus sia sufficiente a completare la richiesta.', 'Il turno autorizza la richiesta, mentre la risposta dipende dall’indirizzo.'],
      ['Impiegare l’indirizzo del bus come numero del registro.', 'Il numero del registro si ottiene sottraendo la base dell’intervallo. Per 0x84 si ha 0x84 − 0x80 = 4.'],
      ['Ammettere la risposta di due componenti.', 'Gli intervalli della mappa non si sovrappongono, e ogni indirizzo appartiene al più a un componente.']
    ],
    saFare: ['Descrivere le fasi di una transazione.', 'Determinare il componente che risponde a un indirizzo.', 'Riconoscere un errore di indirizzo.'],
    esercizi: [
      { d: 'In una mappa i registri da un byte di un controller occupano gli indirizzi da 0x80 a 0x8F. Quale registro del controller, contando da 0, corrisponde all’indirizzo 0x8B?', segnaposto: 'Un numero', giuste: ['11', 'undici', 'b', '0b', '0bh', '0xb', '0x0b'],
        ok: '0x8B − 0x80 = 0x0B, cioè 11.',
        diagnosi: [
          { se: ['139'], msg: 'Questo è l’indirizzo sul bus in base dieci. Va sottratto l’inizio dell’intervallo, 128.' },
          { se: ['8b', '0x8b'], msg: 'Questo è l’indirizzo sul bus. Il numero del registro si conta dall’inizio dell’intervallo.' },
          { se: ['12', 'dodici'], msg: 'Il primo registro è il numero 0, all’indirizzo 0x80.' }
        ],
        altro: 'Il numero del registro è la distanza in byte dall’indirizzo 0x80.',
        indizi: ['L’intervallo ha inizio a 0x80.', '0x8B − 0x80 = 0x0B.', '0x0B vale 11.'],
        svolgimento: ['Indirizzo: 0x8B.', 'Inizio dell’intervallo: 0x80.', 'Registro: 0x0B = 11.'] },
      { d: 'Sul bus rispondono solo la RAM da 0x00 a 0x7F e il controller da 0x80 a 0x8F. Il processore ottiene il bus e richiede la lettura dell’indirizzo 0xA0. Che cosa accade?', guida: 'Si scelga la risposta.', o: [
        { t: 'Nessun componente risponde, e la transazione termina con un errore', ok: true, fb: '0xA0 supera 0x8F, l’ultimo indirizzo assegnato.' },
        { t: 'Risponde il controller', fb: 'L’intervallo del controller termina a 0x8F.' },
        { t: 'L’arbitro nega il turno', fb: 'L’arbitro stabilisce soltanto quale iniziatore può impiegare il bus, senza esaminare l’indirizzo.' }] },
      { d: 'Due iniziatori richiedono il bus nel medesimo istante. Quale azione compie l’arbitro?', guida: 'Si scelga la risposta.', o: [
        { t: 'Concede il turno a uno dei due e lascia l’altro in attesa', ok: true, fb: 'Il bus condiviso può trasportare una transazione per volta.' },
        { t: 'Autorizza entrambi a trasmettere insieme', fb: 'Due indirizzi e due dati sui medesimi fili si sovrapporrebbero.' },
        { t: 'Annulla entrambe le richieste', fb: 'Entrambe le richieste rimangono valide mentre l’arbitro decide quale servire per prima.' }] }
    ]
  }
});
