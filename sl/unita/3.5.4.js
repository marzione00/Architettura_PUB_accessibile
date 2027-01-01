'use strict';
SL.unita354 = (() => {
  const D3 = (x) => x.toFixed(3).replace('.', ',');
  const rapporto = (a, n) => a + ' / ' + n + (1000 * a % n ? ' ≈ ' : ' = ') + D3(a / n);
  // I primi legami sono fra vicini. Per i successivi si lascia un’istruzione in mezzo.
  // Se lo spazio finisce, l’ultima coppia si sovrappone alla precedente.
  const traccia = ({ n, l, s }) => {
    const legami = [];
    for (let i = 1; i <= l; i++) legami.push([i, i + 1]);
    for (let i = 1; i <= s; i++) {
      const fine = Math.min(n, 1 + l + 2 * i);
      legami.push([fine - 2, fine]);
    }
    // Per ogni istruzione dipendente, F + 1 (D) deve superare F del produttore + 4 (W).
    const F = [0], uscite = [1, 1, 1, 1], attese = [];
    let d = 0, b = 0;
    for (let i = 1; i <= n; i++) {
      const vincolo = legami.find(a => a[1] === i);
      const primo = F[i - 1] + 1;
      F[i] = vincolo ? Math.max(primo, F[vincolo[0]] + 4) : primo;
      if (vincolo) {
        const extra = F[i] - primo, vicino = vincolo[0] === i - 1;
        if (vicino) d += extra;
        else b += extra;
        attese.push(extra);
        for (let j = 0; j < extra; j++) uscite.push(vicino ? 3 : 4);
      }
      uscite.push(2);
    }
    return { legami, F, uscite, attese, d, b, C: uscite.length };
  };
  const frase = ({ legami }) => legami.length
    ? 'I valori passano ' + legami.map(([a, b]) => 'da I' + a + ' a I' + b).join(', ') + '.'
    : 'Le istruzioni sono indipendenti.';
  const striscia = (pre, traccia, fase, o) => {
    const passo = o.w / traccia.uscite.length;
    return traccia.uscite.map((tipo, i) => {
      const st = fase < tipo ? 'off' : tipo === 1 ? 'att' : tipo === 2 ? 'on' : 'err';
      return SL.el.cella(pre + i, o.x + i * passo, o.y, passo - 3, o.h, '', st);
    });
  };
  return { D3, rapporto, traccia, frase, striscia };
})();
SL.registra('3.5.4', {
  titolo: 'Dal throughput ideale al CPI misurato',
  obiettivo: 'Obiettivo: ricostruire i cicli di attesa da un elenco di dipendenze e calcolare il costo medio per istruzione utile in una pipeline di cinque stadi.',
  concetti: [['clock', 'Il conteggio dei cicli effettivi'], ['stallo', 'Le penalità'], ['bilancio', 'Il CPI come media']],
  filigrana: ['bilancio', 'clock', 'stallo'],
  richiami: {
    carte: [
      { sim: 'bilancio', da: 'Dall’unità 2.1.4', t: 'Il CPI', d: 'Il CPI medio è il rapporto fra i cicli trascorsi e il numero di istruzioni eseguite nell’intervallo osservato.' },
      { sim: 'pipeline', da: 'Dall’unità 3.5.1', t: 'Il flusso ideale', d: 'Con una nuova istruzione a ogni ciclo e senza attese, una pipeline vuota di cinque stadi completa N istruzioni in N + 4 cicli.' },
      { sim: 'conflitto', da: 'Dall’unità 3.5.3', t: 'Le dipendenze', d: 'In questa macchina il banco dei registri rende disponibile in D il valore scritto in W dal ciclo successivo alla scrittura.' }
    ],
    domanda: { d: 'Una pipeline vuota di cinque stadi riceve 10 istruzioni, una per ciclo. In quanti cicli completa il lavoro senza attese?', o: [
      { t: '14 cicli', ok: true, fb: 'L’ultima istruzione entra al ciclo 10 e raggiunge l’ultimo stadio quattro cicli dopo.' },
      { t: '10 cicli', fb: 'Al ciclo 10 l’ultima istruzione è appena entrata. Occorrono altri 4 cicli per l’uscita.' },
      { t: '50 cicli', fb: 'Le istruzioni si sovrappongono, e dopo la prima ne esce una per ciclo.' }
    ] }
  },
  idea: {
    titolo: 'Il conteggio dei cicli effettivi',
    termini: ['penalità', 'quota di riempimento'],
    testo: [
      'Un programma esegue 12 istruzioni utili. Se la prima entra al ciclo 1 e l’ultima termina al ciclo 21, il [[cpi|CPI]] per istruzione utile vale 21 / 12 = 1,75. Nel totale dei cicli rientrano anche le eventuali `nop`. Al denominatore restano le 12 istruzioni del programma originale.',
      'La pipeline parte vuota. Nei primi quattro cicli nessuna istruzione raggiunge W. Senza attese il programma finirebbe al ciclo 16. I cinque cicli aggiuntivi costituiscono la [[penalità]] dovuta alle dipendenze.',
      'I2 usa un registro scritto da I1. Con I1 in F al ciclo 1, la scrittura in W avviene alla fine del ciclo 5. Per leggere il risultato in D al ciclo 6, I2 deve entrare in F al ciclo 5. Il prelievo slitta dal ciclo 2 al 5, con tre cicli di attesa.',
      'I4 usa a sua volta un registro scritto da I2. Dopo il prelievo di I2 al ciclo 5 entra I3 al ciclo 6. Per I4 il primo prelievo sicuro cade al ciclo 9, due cicli dopo il 7. Dal ciclo 10 in poi il prelievo riprende senza altre attese.',
      { fig: 'scena', w: 720, h: 150, titolo: 'I cicli visti dall’uscita', nota: 'Le uscite utili avvengono al ciclo 5, ai cicli 9 e 10 e dal 13 al 21. Le cinque caselle di attesa sono ai cicli 6, 7, 8, 11 e 12.', els: SL.unita354.striscia('g', SL.unita354.traccia({ n: 12, l: 1, s: 1 }), 4, { x: 20, y: 8, w: 680, h: 34 }).concat([
        SL.el.box('ga', 20, 62, 160, 60, 'riempimento', '4', 'att', { cls: 'stretta' }), SL.el.box('gb', 194, 62, 160, 60, 'uscite utili', '12', 'on', { cls: 'stretta' }),
        SL.el.box('gc', 368, 62, 160, 60, 'penalità', '3 + 2', 'err', { cls: 'stretta' }), SL.el.box('gd', 542, 62, 158, 60, 'CPI', '1,75', '', { cls: 'stretta' })]) },
      'Due dipendenze possono condividere un’attesa. Se I5 usa il risultato di I3, che entra al ciclo 6, il primo ingresso sicuro per I5 cade al ciclo 10. È già il suo turno, subito dopo I4. Il nuovo vincolo lascia il totale a 21 cicli. Perciò, a parità di numero di dipendenze, conta anche quali istruzioni sono coinvolte.',
      'Per N istruzioni utili e P cicli aggiuntivi, il costo medio vale 1 + 4 / N + P / N. Il termine 4 / N è la [[quota di riempimento]]. Raddoppiando N la quota si dimezza. Anche P / N si dimezza se P resta fisso. Se invece raddoppiano sia N sia P, il contributo delle attese resta uguale.',
      'Nell’esempio della dispensa, 100 istruzioni con 15 cicli di attesa richiedono 119 cicli partendo da una pipeline vuota. Includendo il riempimento si ottiene 119 / 100 = 1,19. Escludendolo si ottiene 115 / 100 = 1,15. Un confronto richiede la stessa convenzione per entrambe le misure.'
    ]
  },
  esperimento: {
    faremo: [
      'I comandi fissano il numero di istruzioni utili e le dipendenze fra registri. La previsione elenca le coppie nell’ordine di scrittura e lettura. Il calcolo parte dal primo ciclo in cui ciascun valore si può leggere.',
      'Si provino sei istruzioni con due dipendenze fra vicine e due a distanza due. Per l’ultimo vincolo si confronti il primo prelievo sicuro con il turno già assegnato all’ultima istruzione.'
    ],
    vedrai: [
      ['clock', 'Le uscite in ordine', 'Le caselle rappresentano i cicli di clock. La prima uscita utile cade al ciclo 5.'],
      ['stallo', 'Le attese', 'I riquadri separano i cicli iniziali, le uscite utili e i ritardi effettivi per i due gruppi di dipendenze.'],
      ['bilancio', 'La misura', 'Il totale dei cicli permette di ricavare il CPI per istruzione utile e la quota di riempimento.']
    ]
  },
  lab: {
    titolo: 'Il contatore dei cicli',
    scena: { w: 860, h: 292 },
    atti: ['Il tratto', 'Il flusso ideale', 'Le penalità', 'La misura'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Istruzioni utili', opzioni: [[6, '6'], [12, '12'], [24, '24'], [48, '48']], valore: 12 },
      { id: 'l', tipo: 'scelta', eti: 'Dipendenze fra istruzioni adiacenti', opzioni: [[0, 'nessuna'], [1, '1'], [2, '2']], valore: 1 },
      { id: 's', tipo: 'scelta', eti: 'Dipendenze a distanza due', opzioni: [[0, 'nessuna'], [1, '1'], [2, '2']], valore: 1 }
    ],
    nota: 'Ogni lettura in D deve seguire la scrittura in W. Tra i due prelievi occorrono almeno quattro cicli. Si rinvia il prelievo solo quanto serve. Le medie sono espresse al millesimo.',
    previsione: {
      domanda: p => 'Una pipeline vuota di cinque stadi esegue ' + p.n + ' istruzioni utili. ' + SL.unita354.frase(SL.unita354.traccia(p)) + ' I1 entra al ciclo 1. Ogni istruzione entra appena possibile, almeno un ciclo dopo la precedente e almeno quattro cicli dopo chi produce il dato. In quale ciclo esce l’ultima?',
      opzioni: p => Array.from(new Set([SL.unita354.traccia(p).C, p.n + 4 + 3 * p.l + 2 * p.s, p.n + 3 * p.l + 2 * p.s, p.n + 4 + p.l + p.s, 5 * p.n])).sort((a, b) => a - b).map(v => [v, 'Ciclo ' + v])
    },
    confronto: (pred, esito, p) => {
      const t = SL.unita354.traccia(p);
      return (pred === esito ? 'Previsione corretta. ' : 'La previsione indicava il ciclo ' + pred + '. ') + 'I' + p.n + ' entra al ciclo ' + t.F[p.n] + ' e termina al ciclo ' + esito + '. ' +
        (t.b < 2 * p.s ? 'L’attesa di I5 copre anche il vincolo fra I4 e I6.' : t.d + t.b ? 'Ai ' + (p.n + 4) + ' cicli ideali si aggiungono ' + (t.d + t.b) + ' cicli di attesa.' : 'La sequenza procede senza attese.');
    },
    costruisci(p) {
      const el = SL.el, U = SL.unita354, passi = [], N = p.n, t = U.traccia(p);
      const { d, b, C } = t, { D3, rapporto } = U;
      const parziale = [null, 4, N + 4, N + 4 + d, C, C, C, C];
      const quadro = (f) => {
        const els = [el.nota('t0', 20, 0, 'CICLI E USCITE UTILI', 'mono'), el.nota('t1', 20, 62, 'ciclo 1', 'mono')];
        if (f >= 4) els.push(el.nota('t2', 826 - ('ciclo ' + C).length * 8.4, 62, 'ciclo ' + C, 'mono'));
        U.striscia('s', t, f, { x: 20, y: 22, w: 820, h: 32 }).forEach((e) => els.push(e));
        els.push(el.box('p1', 20, 92, 196, 76, 'riempimento', f >= 1 ? '4' : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }),
          el.box('p2', 228, 92, 196, 76, 'uscite utili', f >= 2 ? String(N) : '·', f === 2 ? 'att' : f > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('p3', 436, 92, 196, 76, 'fra vicine', f >= 3 ? (p.l ? p.l + ' × 3 = ' + d : '0') : '·', f === 3 ? (d ? 'err' : 'att') : f > 3 ? 'on' : '', { cls: 'stretta' }),
          el.box('p4', 644, 92, 196, 76, 'a distanza due', f >= 4 ? (p.s < 2 ? String(b) : t.attese.slice(p.l).join(' + ') + ' = ' + b) : '·', f === 4 ? (b ? 'err' : 'att') : f > 4 ? 'on' : '', { cls: 'stretta' }),
          el.box('r1', 20, 190, 264, 90, 'cicli totali', f >= 5 ? String(C) : '·', f === 5 ? 'att' : f > 5 ? 'on' : '', { cls: 'stretta' }),
          el.box('r2', 298, 190, 264, 90, 'CPI', f >= 6 ? rapporto(C, N) : '·', f === 6 ? 'att' : f > 6 ? 'on' : '', { cls: 'stretta' }),
          el.box('r3', 576, 190, 264, 90, 'quota di riempimento', f >= 7 ? rapporto(4, N) : '·', f === 7 ? 'att' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (f) => [['Istruzioni utili', String(N), 'a'], ['Cicli contati', parziale[f] == null ? '·' : String(parziale[f])], ['CPI', f >= 6 ? D3(C / N) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      const dettaglio = (inizio, fine) => t.legami.slice(inizio, fine).map(([a, z], j) => {
        const primo = t.F[z - 1] + 1, limite = t.F[a] + 4, extra = t.attese[inizio + j];
        return 'I' + a + ' scrive il registro alla fine del ciclo ' + limite + '. ' +
          (extra ? 'Per leggerlo in D al ciclo ' + (limite + 1) + ', il prelievo di I' + z + ' slitta dal ciclo ' + primo + ' al ' + t.F[z] + '.'
            : 'Il prelievo di I' + z + ' cade già al ciclo ' + primo + '. La lettura al ciclo ' + (primo + 1) + ' rispetta il vincolo.');
      }).join(' ');
      const senzaUscite = t.uscite.flatMap((tipo, j) => tipo > 2 ? [j + 1] : []);
      P(0, 0, 'Il programma', 'La pipeline parte vuota e completa ' + N + ' istruzioni utili. ' + U.frase(t) + ' Ogni casella rappresenta un ciclo. I passi ricostruiscono il conteggio per gruppi, mantenendo le caselle in ordine cronologico.',
        { chiedi: { d: 'I1 entra in F al ciclo 1. In quale ciclo attraversa W?', o: ['Ciclo 1', 'Ciclo 4', 'Ciclo 5'], g: 2, no: 'I1 percorre F, D, E e M prima di attraversare W.' } });
      P(1, 1, 'Il riempimento', 'I1 attraversa F, D, E e M nei primi quattro cicli. Nessuna istruzione ha ancora raggiunto W.', { calc: '4 cicli · 0 uscite' });
      P(2, 1, 'I cicli con un’uscita utile', 'Ogni istruzione utile occupa W per un ciclo. La prima esce al ciclo 5. Contando i quattro cicli iniziali e le ' + N + ' uscite si ottengono ' + (N + 4) + ' cicli prima di aggiungere le attese.', { calc: '4 + ' + N + ' = ' + (N + 4) });
      P(3, 2, 'Istruzioni adiacenti', p.l ? dettaglio(0, p.l) : 'Fra istruzioni consecutive non occorre attendere la scrittura di un registro. Il totale parziale resta di ' + (N + 4) + ' cicli.',
        { calc: p.l + ' × 3 = ' + d + ' cicli' });
      P(4, 2, 'Istruzioni a distanza due', p.s ? dettaglio(p.l) : 'Nessuna istruzione richiede un valore prodotto due posizioni prima. Questa voce aggiunge zero cicli.',
        { calc: p.s ? 'cicli aggiunti a distanza due · ' + t.attese.slice(p.l).join(' + ') : 'nessun ciclo aggiunto',
          chiedi: { d: 'Quale rapporto fornisce il CPI per istruzione utile?', o: ['Istruzioni utili diviso cicli', 'Cicli diviso istruzioni utili'], g: 1, no: 'Si distribuiscono tutti i cicli trascorsi fra le istruzioni utili completate.' } });
      P(5, 3, 'I cicli totali', (senzaUscite.length ? 'Dopo il riempimento mancano uscite utili nei cicli ' + senzaUscite.join(', ') + '.' : 'Dal ciclo 5 si ha un’uscita utile a ogni ciclo.') +
        ' I' + N + ' entra al ciclo ' + t.F[N] + ' e termina al ciclo ' + C + '.', { calc: '4 + ' + N + ' + ' + d + ' + ' + b + ' = ' + C, esito: [C + ' cicli', ''] });
      P(6, 3, 'Il CPI', 'Il programma completa ' + N + ' istruzioni utili in ' + C + ' cicli. Il costo medio è di ' + D3(C / N) + ' cicli per istruzione utile. Ogni istruzione attraversa comunque cinque stadi.',
        { calc: 'CPI = ' + rapporto(C, N), esito: ['CPI ' + D3(C / N), ''] });
      P(7, 3, 'L’incidenza del riempimento', 'La quota di riempimento vale ' + D3(4 / N) + ' cicli per istruzione utile. ' +
        (d + b === 0 ? 'Il resto del tempo è interamente occupato dalle uscite utili.' : 'Le attese incidono per ' + D3((d + b) / N) + ' cicli per istruzione utile. Il riempimento pesa ' + (4 > d + b ? 'più delle' : 4 === d + b ? 'quanto le' : 'meno delle') + ' attese.') +
        ' Raddoppiando il numero di istruzioni utili si dimezza la quota di riempimento.', { calc: 'quota di riempimento · ' + rapporto(4, N), esito: [C + ' cicli · CPI ' + D3(C / N), ''] });
      return { passi, esito: C };
    }
  },
  bilancio: {
    regola: [
      'La pipeline a cinque stadi parte vuota. Per N istruzioni utili e P cicli di attesa effettivi il totale è N + 4 + P. Ogni lettura in D deve avvenire dopo la scrittura in W del registro richiesto.',
      'Il CPI per istruzione utile vale (N + 4 + P) / N. Il contributo del riempimento è 4 / N. Quello delle attese è P / N e dipende dal programma.'
    ],
    errori: [
      ['Trascurare il riempimento.', 'I primi 4 cicli non completano alcuna istruzione, e fanno parte della durata del tratto.'],
      ['Sommare i ritardi calcolati per ogni coppia isolata.', 'Per ogni nuovo prelievo si sceglie il primo ciclo che rispetta insieme il turno e tutti i vincoli sui dati.'],
      ['Attendersi un CPI intero.', 'Il CPI è una media sul tratto misurato, e può avere una parte decimale.']
    ],
    saFare: ['Contare i cicli di un tratto con riempimento e penalità.', 'Calcolare il CPI dai due conteggi.', 'Distinguere la quota di riempimento dall’incidenza delle penalità.'],
    esercizi: [
      { d: 'Una pipeline di cinque stadi parte vuota ed esegue 20 istruzioni utili. Una dipendenza fra istruzioni vicine aggiunge tre cicli. Una dipendenza a distanza due aggiunge altri due cicli. Quanti cicli occorrono in tutto?', segnaposto: 'Un numero', giuste: ['29', 'ventinove'],
        ok: 'Riempimento 4, uscite 20, ritardi 3 + 2: complessivamente 29 cicli.',
        diagnosi: [
          { se: ['25', 'venticinque'], msg: 'Mancano i 4 cicli di riempimento, durante i quali nessuna istruzione esce.' },
          { se: ['27', 'ventisette'], msg: 'La dipendenza fra istruzioni adiacenti costa tre cicli, quella a distanza due ne costa due.' },
          { se: ['24', 'ventiquattro'], msg: 'Questo è il flusso ideale. Vanno aggiunti i cinque cicli di ritardo.' },
          { se: ['30', 'trenta'], msg: 'Il riempimento dura 4 cicli: al quinto la prima istruzione attraversa già l’ultimo stadio.' }
        ],
        altro: 'Al tempo ideale di 20 + 4 cicli si aggiungono i due ritardi indicati.',
        indizi: ['Il flusso ideale occupa 20 + 4 cicli.', 'La dipendenza fra istruzioni adiacenti costa 3 cicli.', 'Quella a distanza due ne costa 2: 24 + 3 + 2.'],
        svolgimento: ['Flusso ideale: 20 + 4 = 24 cicli.', 'Dipendenza adiacente: 3 cicli.', 'Dipendenza a distanza due: 2 cicli.', 'Totale: 24 + 3 + 2 = 29 cicli.'] },
      { d: 'Un programma completa 20 istruzioni utili in 29 cicli, comprese le attese. Qual è il CPI per istruzione utile?', segnaposto: 'Un numero con la virgola', giuste: ['1.45', '1.450'],
        ok: '29 / 20 = 1,45 cicli per istruzione.',
        diagnosi: [
          { se: ['0.69', '0.690', '0.6897', '0.7'], msg: 'La divisione è invertita. I cicli vanno divisi per le istruzioni.' },
          { se: ['1.2', '1.20', '1.200'], msg: 'Questo valore tiene conto del solo riempimento. I cicli misurati sono 29.' },
          { se: ['1', '1.0'], msg: 'Il valore 1 è quello del flusso ideale a regime. In questo caso i cicli sono 29 per 20 istruzioni.' }
        ],
        altro: 'Il costo medio si ottiene dividendo il tempo in cicli per le 20 istruzioni utili.',
        indizi: ['CPI significa cicli per istruzione.', 'I cicli sono 29, le istruzioni 20.', '29 / 20.'],
        svolgimento: ['Cicli: 29.', 'Istruzioni completate: 20.', 'CPI = 29 / 20 = 1,45.'] },
      { d: 'Una pipeline vuota di cinque stadi esegue 10 istruzioni utili in una prova e 100 in un’altra. Riparte vuota ogni volta e in ciascuna prova perde 2 cicli in attese. Quale tratto ha il CPI per istruzione utile minore?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il secondo, poiché riempimento e penalità si distribuiscono su più istruzioni', ok: true, fb: 'Il primo impiega 16 cicli per 10 istruzioni, CPI 1,6. Il secondo ne impiega 106 per 100, CPI 1,06.' },
        { t: 'Il primo, poiché ha meno istruzioni da eseguire', fb: 'Il tratto più breve termina prima. I suoi 6 cicli aggiuntivi si distribuiscono su sole 10 istruzioni.' },
        { t: 'Sono uguali, poiché le penalità sono le medesime', fb: 'I cicli aggiuntivi sono i medesimi, 6. Divisi per 10 incidono per 0,6, divisi per 100 per 0,06.' }] }
    ],
    sfida: ['cslez3_5_04_random_assembly', 'Conteggio e sovrapposizione degli stalli']
  }
});
