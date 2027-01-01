'use strict';
SL.unita473 = (() => {
  const conto = (p) => { const pub = Math.min(p.cap, p.rich), rit = Math.min(pub, p.fin); return { pub, rit, attesa: p.rich - pub, attivi: pub - rit, liberi: p.cap - pub + rit }; };
  // fase: 0 l'anello vuoto · 1 la preparazione · 2 la pubblicazione · 3 i completamenti · 4 il recupero
  const stato = (p, c, f) => ({
    attivi: f < 2 ? 0 : f === 2 ? c.pub : c.attivi,
    daRecuperare: f === 3 ? c.rit : 0,
    liberi: f === 0 ? p.cap : f < 4 ? p.cap - c.pub : c.liberi
  });
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conto(p), s = stato(p, c, f), els = [], passo = o.wc + 4;
    els.push(el.nota(pre + 't', o.x, o.y, 'ANELLO DI DESCRITTORI · ' + p.cap + ' slot', 'mono'));
    for (let k = 0; k < p.cap; k++) {
      const usato = k < c.pub, finito = k < c.rit;
      const txt = !usato || f === 0 ? '·' : f === 1 ? 'prep' : f === 2 ? 'DISP' : f === 3 ? (finito ? 'fatto' : 'DISP') : finito ? '·' : 'DISP';
      const st = !usato || f === 0 ? '' : f === 1 ? 'on' : f === 2 ? 'att' : f === 3 ? (finito ? 'zero' : 'att') : finito ? '' : 'att';
      els.push(el.cella(pre + 's' + k, o.x + k * passo, o.y + 42, o.wc, 34, txt, st, { so: 'slot ' + k, piccola: true }));
    }
    if (el.testo) {
      const nomi = { '·': 'libero', prep: 'in preparazione presso il driver', DISP: 'del dispositivo', fatto: 'completato, da recuperare' };
      const slot = els.filter(e => e.t === 'cella').map((e, k) => 'Slot ' + k + ' ' + nomi[e.txt]);
      els.forEach(e => { e.desc = false; });
      els.push(el.testo(pre + 'lettura', 'Anello di ' + p.cap + ' slot. ' + slot.join('. ') + '.'));
    }
    const w5 = (o.w - 40) / 5;
    [['richieste', String(p.rich), 0], ['in attesa', f >= 1 ? String(c.attesa) : '·', 1], ['in carico', String(s.attivi), 2], ['da recuperare', String(s.daRecuperare), 3], ['slot liberi', String(s.liberi), 4]].forEach((r, k) => els.push(el.box(pre + 'q' + k, o.x + k * (w5 + 10), o.y + 96, w5, 54, r[0], r[1], f === r[2] ? 'att' : f > r[2] ? 'on' : k === 4 ? 'on' : '', { cls: 'stretta' })));
    return els;
  };
  return { conto, stato, quadro };
})();
SL.registra('4.7.3', {
  titolo: 'Interfacce, descrittori e proprietà dei buffer',
  obiettivo: 'Obiettivo: seguire le richieste DMA in un anello di descrittori, e indicare in ogni istante quali slot appartengono al driver e quali al dispositivo.',
  concetti: [['coda', 'Un anello di slot riutilizzabili'], ['lucchetto', 'Uno slot ha un solo proprietario'], ['dispositivo', 'Il recupero libera lo slot']],
  filigrana: ['coda', 'lucchetto', 'dispositivo'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 4.7.2', t: 'Il descrittore di trasferimento', d: 'Indirizzo, lunghezza e direzione di un trasferimento affidato al dispositivo.' },
      { sim: 'interrupt', da: 'Dall’unità 4.3.4', t: 'Il raggruppamento', d: 'Un dispositivo può segnalare più eventi con un solo interrupt.' },
      { sim: 'coda', da: 'Dall’unità 4.5.3', t: 'La coda', d: 'Le richieste che un dispositivo non può servire immediatamente restano in attesa.' }
    ],
    domanda: { d: 'Prima di proseguire: una struttura dispone di 8 posizioni libere, e deve accogliere 12 richieste. Quante richieste restano in attesa?', o: [
      { t: '4', ok: true, fb: 'Otto richieste sono accolte, e 12 − 8 = 4 attendono una posizione.' },
      { t: '8', fb: 'Otto sono le richieste accolte.' },
      { t: '12', fb: 'Le prime otto posizioni sono occupate immediatamente.' }
    ] }
  },
  idea: {
    titolo: 'La proprietà del descrittore',
    termini: ['anello di descrittori', 'proprietà dello slot'],
    testo: [
      'In un [[anello di descrittori]] il driver può preparare diverse richieste prima che il dispositivo concluda la prima. Ciascuna richiesta occupa una posizione numerata, detta slot, e indica un buffer distinto. Il driver percorre gli slot in ordine. Dopo l’ultimo riparte dallo slot 0, se è libero.',
      'Se il driver riscrivesse il descrittore durante il trasferimento, il dispositivo potrebbe combinare il nuovo indirizzo con la lunghezza precedente. Il protocollo di [[proprietà dello slot]] stabilisce chi può modificarlo. Il driver prepara i campi e poi pubblica la richiesta. Da quel momento il dispositivo ha in uso lo slot e il buffer.',
      'Il driver può controllare lo stato previsto dal protocollo senza toccare i dati in corso di trasferimento. Qui il dispositivo rende visibile il completamento quando ha finito di usare il buffer. Lo slot passa al driver, che deve ancora verificarne l’esito e recuperarlo prima di riutilizzarlo. Un solo interrupt può segnalare più completamenti.',
      { fig: 'scena', w: 720, h: 158, titolo: 'L’anello dopo il recupero di tre slot', nota: 'Gli slot da 3 a 6 restano al dispositivo. Il driver ha recuperato gli slot da 0 a 2. Lo slot 7 è sempre rimasto libero.', els: SL.unita473.quadro('g', { cap: 8, rich: 7, fin: 3 }, 4, { x: 10, y: 0, wc: 76, w: 700 }) },
      'Con otto slot inizialmente liberi e dodici richieste, il driver ne pubblica otto. Le altre quattro attendono fuori dall’anello. Se il dispositivo ne conclude tre, cinque restano a suo carico. Dopo il recupero ci sono tre slot liberi e ancora quattro richieste in attesa, finché il driver non ne pubblica altre.'
    ]
  },
  esperimento: {
    faremo: [
      'Si parte da un anello vuoto. Il driver assegna gli slot a partire da 0 e pubblica in una volta tutte le richieste che trovano posto.',
      'Il dispositivo conclude le richieste in ordine fino al limite scelto o fino a esaurirle. Il driver recupera gli slot corrispondenti. L’esperimento termina prima del loro riuso.'
    ],
    vedrai: [
      ['coda', 'L’anello', 'Il punto indica uno slot libero, «prep» uno in preparazione, «DISP» uno affidato al dispositivo e «fatto» uno da recuperare.'],
      ['tabella', 'I conteggi', 'Le richieste in attesa sono fuori dall’anello. Fra gli slot si distinguono quelli in carico al dispositivo, quelli da recuperare e quelli liberi.']
    ]
  },
  lab: {
    titolo: 'Un ciclo dell’anello',
    scena: { w: 860, h: 158 },
    atti: ['L’anello', 'La pubblicazione', 'Il recupero'],
    controlli: [
      { id: 'cap', tipo: 'scelta', eti: 'Slot', opzioni: [[4, '4'], [8, '8']], valore: 8 },
      { id: 'rich', tipo: 'scelta', eti: 'Richieste', opzioni: [[3, '3'], [7, '7'], [12, '12']], valore: 7 },
      { id: 'fin', tipo: 'scelta', eti: 'Limite dei completamenti', opzioni: [[0, '0'], [1, '1'], [3, '3'], [5, '5']], valore: 3 }
    ],
    nota: 'Un solo gruppo di richieste. Il dispositivo ne conclude tante quante indica il limite, o tutte se ne ha ricevute meno.',
    previsione: {
      domanda: (p) => 'Da un anello vuoto di ' + p.cap + ' slot, il driver pubblica tutte le richieste che trovano posto fra le ' + p.rich + ' arrivate. ' + (p.fin === 0 ? 'Il dispositivo non ne conclude nessuna.' : p.fin === 1 ? 'Il dispositivo ne conclude una.' : 'Il dispositivo ne conclude ' + p.fin + ' o tutte se ne ha ricevute meno.') + ' Quanti slot sono liberi dopo il recupero, prima di una nuova pubblicazione?',
      opzioni: (p) => { const c = SL.unita473.conto(p); return Array.from(new Set([c.liberi, p.cap - c.pub, c.rit, p.cap])).sort((a, b) => a - b).map((v) => [v, String(v)]); }
    },
    confronto: (pred, esito, p) => {
      const c = SL.unita473.conto(p);
      return 'Slot liberi previsti ' + pred + ', effettivi ' + esito + '. ' + (pred === esito ? 'La previsione è corretta.' : 'Agli slot mai usati si aggiungono quelli recuperati. Il calcolo dà ' + (p.cap - c.pub) + ' + ' + c.rit + ' = ' + c.liberi + '.');
    },
    costruisci(p) {
      const U = SL.unita473, c = U.conto(p), passi = [];
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, wc: p.cap === 8 ? 92 : 120, w: 820 });
      const hud = (f) => {
        const s = U.stato(p, c, f);
        return [['Del dispositivo', String(s.attivi), 'a'], ['In attesa', f >= 1 ? String(c.attesa) : '·'], ['Liberi', String(s.liberi), 'c']];
      };
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'L’anello vuoto', 'L’anello ha ' + p.cap + ' slot, e tutti appartengono al driver. Le richieste di trasferimento da avviare sono ' + p.rich + '.', {});
      P(1, 0, 'La preparazione', 'Il driver prepara i descrittori negli slot da 0 a ' + (c.pub - 1) + '. ' + (c.attesa === 0 ? 'Tutte le richieste trovano posto. ' + (p.cap - c.pub === 1 ? 'Rimane libero un solo slot.' : 'Rimangono liberi ' + (p.cap - c.pub) + ' slot.') : 'Le altre ' + c.attesa + ' richieste rimangono in attesa fuori dall’anello.'), { calc: 'preparati ' + c.pub + ' · in attesa ' + c.attesa });
      P(2, 1, 'La pubblicazione', 'Il driver segnala al dispositivo che i descrittori sono pronti. Con questa operazione la proprietà di ' + c.pub + ' slot passa al dispositivo, insieme ai buffer che indicano.', { calc: 'slot del dispositivo: ' + c.pub, chiedi: { d: 'Può il driver aggiornare la lunghezza nello slot 0 dopo averlo pubblicato?', o: ['Sì, lo slot è nella memoria condivisa', 'No, lo slot appartiene al dispositivo'], g: 1, no: 'Dopo la pubblicazione il dispositivo potrebbe leggere lo slot in qualsiasi momento. Il driver deve attendere il completamento.' } });
      P(3, 2, 'I completamenti', c.rit === 0 ? 'Tutte le richieste pubblicate sono ancora in carico al dispositivo. Il driver non ha slot da recuperare.' : (c.rit === 1 ? 'Il dispositivo ha terminato il trasferimento dello slot 0.' : 'Il dispositivo ha concluso i trasferimenti degli slot da 0 a ' + (c.rit - 1) + '.') + (c.rit < p.fin ? ' Le richieste pubblicate sono esaurite prima di raggiungere il limite di ' + p.fin + '.' : '') + ' La dicitura «fatto» indica che il driver può verificare l’esito prima del riuso.', { calc: 'da recuperare ' + c.rit + ' · del dispositivo ' + c.attivi });
      const prossime = Math.min(c.attesa, c.liberi);
      const seguito = c.attesa === 0 ? ' Nessuna richiesta attende uno slot.' : ' Restano fuori dall’anello ' + c.attesa + ' richieste. ' + (prossime === 0 ? 'Tutti gli slot sono ancora occupati.' : prossime === 1 ? 'Nel prossimo gruppo troverebbe posto una richiesta.' : 'Nel prossimo gruppo troverebbero posto ' + prossime + ' richieste.');
      P(4, 2, 'Il recupero', (c.rit === 0 ? 'In assenza di completamenti il numero di slot liberi rimane invariato.' : 'Il driver verifica gli esiti e libera ' + (c.rit === 1 ? 'lo slot 0.' : 'gli slot da 0 a ' + (c.rit - 1) + '.')) + seguito, { calc: p.cap + ' − ' + c.pub + ' + ' + c.rit + ' = ' + c.liberi, esito: [c.liberi === 1 ? '1 slot libero' : c.liberi + ' slot liberi', ''] });
      return { passi, esito: c.liberi };
    }
  },
  bilancio: {
    regola: [
      'Il driver prepara lo slot e lo cede al dispositivo con la pubblicazione. Al completamento lo slot torna al driver, che lo rende libero con il recupero.',
      'Pubblicati = il minore fra slot e richieste. Liberi dopo il recupero = slot − pubblicati + completamenti recuperati.'
    ],
    errori: [
      ['Modificare uno slot già pubblicato.', 'Il dispositivo potrebbe leggere una combinazione di campi precedenti e nuovi.'],
      ['Confondere una richiesta in attesa con una richiesta attiva.', 'Una richiesta in attesa è ancora priva di slot. Una richiesta attiva è già affidata al dispositivo, che potrebbe ancora dover iniziare il trasferimento.'],
      ['Considerare libero uno slot appena completato.', 'Lo slot torna libero quando il driver ha osservato il completamento e lo ha recuperato.']
    ],
    saFare: ['Indicare a chi appartiene uno slot in ogni fase.', 'Calcolare richieste pubblicate e richieste in attesa.', 'Calcolare gli slot liberi dopo il recupero.'],
    esercizi: [
      { d: 'Un anello ha 16 slot inizialmente liberi. Il driver pubblica 10 richieste e poi recupera 4 completamenti. Quanti slot sono liberi?', segnaposto: 'Un numero', giuste: ['10', 'dieci'],
        ok: 'Restano 16 − 10 = 6 slot liberi. Dopo il recupero diventano 6 + 4 = 10.',
        diagnosi: [
          { se: ['6', 'sei'], msg: 'Sei erano liberi dopo la pubblicazione. Vanno aggiunti i 4 slot recuperati.' },
          { se: ['4', 'quattro'], msg: 'Quattro sono gli slot recuperati. Erano già presenti 6 slot mai impiegati.' },
          { se: ['12', 'dodici'], msg: 'I completamenti liberano slot fra quelli pubblicati: 16 − 10 + 4.' }
        ],
        altro: 'Il numero è diverso. Si parta dagli slot rimasti liberi dopo la pubblicazione e si aggiungano quelli recuperati.',
        indizi: ['Dopo la pubblicazione: 16 − 10 = 6 liberi.', 'Recuperati: 4.', '6 + 4 = 10.'],
        svolgimento: ['Liberi dopo la pubblicazione: 6.', 'Recuperati: 4.', 'Liberi: 10.'] },
      { d: 'Un anello ha 8 slot, tutti liberi. Giungono 13 richieste. Quante restano in attesa di uno slot?', segnaposto: 'Un numero', giuste: ['5', 'cinque'],
        ok: 'Otto sono pubblicate, e 13 − 8 = 5 attendono.',
        diagnosi: [
          { se: ['8', 'otto'], msg: 'Otto sono le richieste pubblicate. Quelle in attesa sono le rimanenti.' },
          { se: ['13', 'tredici'], msg: 'Le prime otto trovano immediatamente uno slot.' }
        ],
        altro: 'Il numero è diverso. Si sottraggano dalle richieste gli slot disponibili.',
        indizi: ['Gli slot sono 8.', 'Le richieste sono 13.', '13 − 8 = 5.'],
        svolgimento: ['Pubblicate: 8.', 'In attesa: 13 − 8 = 5.'] },
      { d: 'Per quale ragione il driver deve astenersi dal riscrivere uno slot fra la pubblicazione e il completamento?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il dispositivo potrebbe leggere campi di due richieste diverse', ok: true, fb: 'Per esempio il nuovo indirizzo con la lunghezza precedente.' },
        { t: 'Lo slot diviene di sola lettura per il processore', fb: 'La memoria resta scrivibile. Il divieto deriva dalla regola di proprietà.' },
        { t: 'La scrittura produrrebbe un secondo interrupt', fb: 'Nel modello il dispositivo segnala il completamento. Riscrivere il descrittore può compromettere il trasferimento.' }] }
    ],
    sfida: ['cslez4_7_02_dma_02', 'Driver e gestione delle richieste']
  }
});
