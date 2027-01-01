'use strict';
SL.unita535 = (() => {
  const conto = (p) => { const c0 = p.n - p.k, c1 = 1 + p.k, fine = Math.max(c0, c1); return { c0, c1, fine, ozio: 2 * fine - (p.n + 1), tot: p.n + 1 }; };
  // fase: 0 le code · 1 lo spostamento · 2 l'esecuzione · 3 il conto
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], c = conto(p), q0 = f >= 1 ? c.c0 : p.n, q1 = f >= 1 ? c.c1 : 1, fine = Math.max(q0, q1);
    [[q0, 'CORE 0'], [q1, 'CORE 1']].forEach((r, j) => {
      const carico = r[0] + (r[0] === 1 ? ' processo' : ' processi');
      const titolo = f < 2 ? carico + ' in coda' : 'lavoro ' + r[0] + ' ms';
      els.push(el.nota(pre + 't' + j, o.x, o.y + j * 90, r[1] + ' · ' + titolo, 'mono'));
      for (let k = 0; k < (f < 2 ? r[0] : fine); k++) {
        const lav = k < r[0], spost = j === 1 && f === 1 && k >= 1;
        const cella = el.cella(pre + j + 'c' + k, o.x + k * (o.wc + 4), o.y + 24 + j * 90, o.wc, 34, lav ? 'L' : 'libero', lav ? (spost ? 'att' : 'on') : 'err', { gi: f >= 2 ? String(k) : '', piccola: true });
        if (el.testo) cella.desc = false;
        els.push(cella);
      }
      if (el.testo && f >= 2) {
        const lavoro = r[0] ? 'Lavora da 0 a ' + r[0] + ' ms.' : 'Nessun processo assegnato.';
        const pausa = r[0] < fine ? ' Inattivo da ' + r[0] + ' a ' + fine + ' ms.' : ' Nessuna inattività.';
        els.push(el.testo(pre + 'lettura' + j, 'Core ' + j + '. ' + lavoro + pausa));
      }
    });
    return els;
  };
  return { conto, quadro };
})();
SL.registra('5.3.5', {
  titolo: 'Scheduling su più CPU',
  obiettivo: 'Obiettivo: calcolare la durata del lavoro distribuito su due core e il tempo in cui ciascun core resta inattivo.',
  concetti: [['cpu', 'Due core in parallelo'], ['bilancio', 'Code lunghe e code corte'], ['coda', 'Il trasferimento di processi fra le code']],
  filigrana: ['cpu', 'coda', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'coda', da: 'Dall’unità 5.1.2', t: 'La coda dei pronti', d: 'L’elenco dei processi a cui manca soltanto il processore.' },
      { sim: 'bus', da: 'Dall’unità 4.4.2', t: 'Risorse che operano insieme', d: 'Due collegamenti indipendenti sommano le loro capacità.' },
      { sim: 'clock', da: 'Dall’unità 5.3.3', t: 'Il tempo di completamento', d: 'Il tempo che passa dall’arrivo di un processo alla sua fine. Se arriva a 0 ms e termina a 6 ms, il suo tempo di completamento è 6 ms.' }
    ],
    domanda: { d: 'Prima di proseguire: due collegamenti indipendenti trasferiscono un blocco al secondo ciascuno. Il primo ha 6 blocchi in coda, il secondo 1. I blocchi restano nelle rispettive code. Partendo insieme, dopo quanti secondi sono stati trasferiti tutti?', o: [
      { t: '6', ok: true, fb: 'È determinante la coda più lunga. Il secondo collegamento resta libero per 5 secondi.' },
      { t: '7', fb: 'I due collegamenti operano insieme: l’ultimo blocco è trasferito quando si esaurisce la coda più lunga.' },
      { t: '4', fb: 'Quattro secondi sarebbero sufficienti se i blocchi cambiassero coda. In questo caso ciascun blocco resta nella propria.' }
    ] }
  },
  idea: {
    titolo: 'Come distribuire il lavoro fra due core',
    termini: ['core', 'bilanciamento del carico', 'migrazione di un processo'],
    testo: [
      'Un processore può contenere più unità di calcolo, ciascuna chiamata [[core]]. Un sistema con due core può eseguire due processi contemporaneamente. Lo scheduler deve decidere a quale core assegnare ciascun processo. Nel modello i core hanno la stessa velocità e ciascuno esegue un processo alla volta.',
      'Una possibile organizzazione prevede una coda dei pronti per ciascun core. A 0 ms sono pronti sette processi da 1 ms ciascuno, sei sul core 0 e uno sul core 1. I cambi sono istantanei. Il core 1 finisce a 1 ms e rimane inattivo fino a 6 ms, quando il core 0 termina l’ultimo processo.',
      { fig: 'scena', w: 720, h: 178, titolo: 'Sei processi su un core, uno sull’altro', nota: 'Ogni cella indica 1 ms. L significa lavoro, «libero» inattività. Il gruppo termina a 6 ms, dopo 5 ms di inattività del core 1.', els: SL.unita535.quadro('g', { n: 6, k: 0 }, 3, { x: 10, y: 0, wc: 78 }) },
      'In 6 ms i due core dispongono complessivamente di 2 × 6 = 12 ms di calcolo. Ne usano 7, quindi ne restano inutilizzati 5. Per il [[bilanciamento del carico]] lo scheduler può trasferire lavoro da una coda all’altra. Ogni spostamento è una [[migrazione di un processo|migrazione]]. Se prima dell’avvio due processi passano dal core 0 al core 1, i carichi diventano 4 e 3 ms. Il gruppo finisce a 4 ms e l’inattività scende a 1 ms.',
      'Con sette processi indivisibili da 1 ms, almeno un core deve eseguirne quattro. Anche trasferendo tre processi si raggiunge il minimo di 4 ms, con i carichi scambiati. Se i processi durano tempi diversi, occorre invece valutare il lavoro di ciascuna coda. Un solo processo da 6 ms impegna il core più di quattro da 1 ms.',
      'Nel modello le migrazioni sono istantanee. Su una macchina reale un processo che riprende su un altro core può dover ricaricare dati presenti nella cache del primo. Il vantaggio di distribuire meglio il lavoro va quindi confrontato con il costo dello spostamento.'
    ]
  },
  esperimento: {
    faremo: [
      'Ogni processo richiede 1 ms e il core 1 ha un solo processo in coda. I controlli fissano la lunghezza iniziale della coda del core 0 e il numero di processi da trasferire al core 1.',
      'Dopo il trasferimento, le due righe mostrano quando ciascun core lavora e quanto resta inattivo. Confrontando i risultati si può verificare se più distribuzioni danno la stessa durata minima.'
    ],
    vedrai: [
      ['cpu', 'I due core', 'Prima dell’avvio ogni L indica un processo in coda. Poi ogni cella vale 1 ms, con L per il lavoro e «libero» per l’inattività.']
    ]
  },
  lab: {
    titolo: 'Bilanciare due code',
    scena: { w: 860, h: 178 },
    atti: ['Le code', 'Il bilanciamento', 'L’esecuzione', 'Il totale'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Processi sul core 0', opzioni: [[4, '4'], [5, '5'], [6, '6'], [8, '8']], valore: 6 },
      { id: 'k', tipo: 'scelta', eti: 'Processi trasferiti al core 1', opzioni: [[0, 'nessuno'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], valore: 0 }
    ],
    nota: 'I due core partono a 0 ms. Ogni processo dura 1 ms. Trasferimenti e cambi di contesto sono istantanei.',
    previsione: {
      domanda: (p) => 'Il core 0 ha ' + p.n + ' processi da 1 ms e il core 1 ne ha uno. ' + (p.k === 0 ? 'I processi restano nelle rispettive code.' : 'Prima dell’avvio lo scheduler sposta ' + (p.k === 1 ? 'un processo' : p.k + ' processi') + ' dal core 0 al core 1.') + ' A quale istante termina l’ultimo processo?',
      opzioni: (p) => { const c = SL.unita535.conto(p); return Array.from(new Set([c.fine, p.n, Math.ceil((p.n + 1) / 2), p.n + 1])).sort((a, b) => a - b).map((v) => [v, v + ' ms']); }
    },
    confronto: (pred, esito, p) => {
      const c = SL.unita535.conto(p);
      return 'La previsione era di ' + pred + ' ms. I carichi dei due core sono di ' + c.c0 + ' e ' + c.c1 + ' ms. Il gruppo termina a ' + esito + ' ms.' + (pred === esito ? ' La previsione è corretta.' : ' Occorre prendere il massimo dei due tempi.');
    },
    costruisci(p) {
      const U = SL.unita535, c = U.conto(p), passi = [], meglio = Math.ceil((p.n + 1) / 2);
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, wc: 96 });
      const hud = (f) => [[f < 2 ? 'In coda' : 'Assegnati', (f >= 1 ? c.c0 : p.n) + ' e ' + (f >= 1 ? c.c1 : 1), 'a'], ['Fine', f >= 2 ? c.fine + ' ms' : '·'], ['Inattività', f >= 3 ? c.ozio + ' ms' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Due code sbilanciate', 'Sono pronti ' + c.tot + ' processi da 1 ms. La coda del core 0 ne contiene ' + p.n + ', quella del core 1 ne contiene 1.', {});
      const migrazione = p.k ? 'Lo scheduler trasferisce ' + (p.k === 1 ? 'un processo' : p.k + ' processi') + ' dal core 0 al core 1.' : 'Lo scheduler lascia invariate le code.';
      P(1, 1, p.k ? 'La migrazione' : 'Nessun trasferimento', migrazione + ' Il carico del core 0 è di ' + c.c0 + ' ms e quello del core 1 di ' + c.c1 + ' ms.', {
        calc: p.n + ' − ' + p.k + ' = ' + c.c0 + ' · 1 + ' + p.k + ' = ' + c.c1,
        chiedi: { d: 'Quale regola dà sempre la durata del gruppo sui due core in parallelo?', o: ['Prendere il minimo dei due carichi', 'Prendere il massimo dei due carichi', 'Sommare i due carichi'], g: 1, no: 'Il gruppo finisce quando anche l’ultimo core ha completato il proprio lavoro.' }
      });
      const lavoro = c.c0 === 0 ? 'Il core 0 resta inattivo per tutta l’esecuzione.' : c.c0 === c.c1 ? 'I due core finiscono insieme, senza tempi morti.' : 'Il core ' + (c.c0 < c.c1 ? 0 : 1) + ' finisce prima e resta inattivo per ' + c.ozio + ' ms.';
      P(2, 2, 'L’esecuzione', 'Dall’istante 0 ciascun core esegue i processi assegnati al ritmo di uno al millisecondo. ' + lavoro + ' L’ultimo processo termina a ' + c.fine + ' ms.', { calc: 'max(' + c.c0 + ', ' + c.c1 + ') = ' + c.fine + ' ms', esito: ['Fine a ' + c.fine + ' ms', ''] });
      const ottimi = Math.floor(c.tot / 2) - 1;
      const scelta = c.tot % 2 ? 'Spostando ' + ottimi + ' o ' + (ottimi + 1) + ' processi' : 'Spostando ' + ottimi + ' processi';
      P(3, 3, 'Il totale', 'In ' + c.fine + ' ms i due core dispongono in tutto di ' + 2 * c.fine + ' ms di calcolo e ne usano ' + c.tot + '. ' + scelta + ' dalla coda iniziale del core 0 si ottiene la durata minima di ' + meglio + ' ms.', { calc: '2 × ' + c.fine + ' − ' + c.tot + ' = ' + c.ozio + ' ms di inattività', esito: ['Fine a ' + c.fine + ' ms', c.fine === meglio ? 'si' : ''] });
      return { passi, esito: c.fine };
    }
  },
  bilancio: {
    regola: [
      'Se i core partono insieme, la durata del gruppo è il massimo dei tempi necessari a ciascun core per completare il lavoro assegnato.',
      'Il tempo di inattività totale si ricava moltiplicando la durata del gruppo per il numero dei core e sottraendo i tempi di lavoro. Con processi di uguale durata e core identici conviene rendere le code il più possibile uniformi.'
    ],
    errori: [
      ['Sommare le durate delle due code.', 'I core operano in parallelo e conta quello che finisce per ultimo.'],
      ['Trasferire troppi processi.', 'Oltre il punto di equilibrio lo sbilanciamento si ripresenta sull’altra coda.'],
      ['Considerare la migrazione sempre priva di costo.', 'Ricaricare dati nella cache del nuovo core può rallentare il processo.']
    ],
    saFare: ['Calcolare l’istante in cui termina un gruppo di processi su due core.', 'Contare il tempo di calcolo inutilizzato.', 'Determinare la distribuzione più equilibrata.'],
    esercizi: [
      { d: 'Due core partono insieme e hanno in coda rispettivamente 9 e 3 processi da 1 ms, con cambi istantanei. Senza alcun trasferimento, quanti millisecondi di calcolo restano inutilizzati fino alla fine del gruppo?', segnaposto: 'Un numero', giuste: ['6', '6ms', 'sei'],
        ok: 'Il gruppo termina a 9 ms. I core offrivano 18 ms, i processi ne hanno impiegati 12.',
        diagnosi: [
          { se: ['9', '9ms'], msg: 'Il gruppo termina dopo 9 ms. Il tempo inutilizzato è 2 × 9 − 12.' },
          { se: ['3', '3ms'], msg: 'Il core con 3 processi termina a 3 ms e resta inattivo fino a 9, per 6 ms.' },
          { se: ['12', '12ms'], msg: 'Dodici è il calcolo svolto. Il tempo inutilizzato è la parte residua dei 18 ms offerti.' }
        ],
        altro: 'Il valore è diverso. Si determini la durata del gruppo, la si moltiplichi per i due core e si sottragga il calcolo svolto.',
        indizi: ['La coda più lunga dura 9 ms.', 'I due core offrono 18 ms.', '18 − 12 = 6.'],
        svolgimento: ['Durata: 9 ms.', 'Offerti: 2 × 9 = 18 ms.', 'Impiegati: 12 ms.', 'Inutilizzati: 6 ms.'] },
      { d: 'Due core identici partono insieme con 9 e 3 processi da 1 ms. Cambi e trasferimenti sono istantanei. Quanti processi occorre spostare dalla coda lunga alla corta prima dell’avvio per terminare nel minor tempo?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'Con 3 trasferimenti le code divengono 6 e 6, e il gruppo termina a 6 ms.',
        diagnosi: [
          { se: ['6', 'sei'], msg: 'Sei è la lunghezza delle code bilanciate. I processi da trasferire sono 9 − 6.' },
          { se: ['4', 'quattro'], msg: 'Con 4 trasferimenti le code sarebbero 5 e 7, e il gruppo terminerebbe a 7 ms.' },
          { se: ['2', 'due'], msg: 'Con 2 trasferimenti le code sarebbero 7 e 5. È possibile trasferirne ancora uno.' }
        ],
        altro: 'Il numero è diverso. Si ricerchi il trasferimento che rende uguali le due code.',
        indizi: ['I processi sono complessivamente 12.', 'Code uguali: 6 e 6.', '9 − 6 = 3 processi da trasferire.'],
        svolgimento: ['Totale: 12 processi.', 'Obiettivo: 6 per coda.', 'Trasferimenti: 3.'] },
      { d: 'Perché una piccola differenza di carico può rendere poco conveniente una migrazione?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il processo potrebbe dover ricaricare dati nella cache del nuovo core', ok: true, fb: 'Il guadagno del bilanciamento deve superare questo costo.' },
        { t: 'Un processo può eseguire soltanto sul core su cui è stato creato', fb: 'In assenza di vincoli di affinità, lo scheduler può spostare il processo su un altro core.' },
        { t: 'Le code devono restare di lunghezza diversa', fb: 'Con carichi identici e migrazioni gratuite minimizzare la differenza fra i tempi di lavoro è vantaggioso.' }] }
    ]
  }
});
