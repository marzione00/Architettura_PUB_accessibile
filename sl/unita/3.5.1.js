'use strict';
SL.registra('3.5.1', {
  titolo: 'Sovrapposizione, throughput e latenza',
  obiettivo: 'Obiettivo: calcolare la latenza, il ritmo delle uscite e il tempo necessario a completare una sequenza di istruzioni.',
  concetti: [['pipeline', 'Più istruzioni in esecuzione contemporanea'], ['clock', 'Latenza e throughput'], ['bilancio', 'Il numero complessivo di cicli']],
  filigrana: ['pipeline', 'clock', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'clock', da: 'Dall’unità 3.4.5', t: 'Un’istruzione alla volta', d: 'Nel modello multiciclo studiato, la CPU conclude tutti i passi di un’istruzione prima di iniziare la successiva. Può usare lo stesso circuito in più passi.' },
      { sim: 'register', da: 'Dall’unità 3.2.4', t: 'Registri e logica', d: 'Al fronte attivo il registro abilitato acquisisce la parola in ingresso. Dopo il ritardo di uscita la nuova parola è disponibile alla logica successiva.' },
      { sim: 'bilancio', da: 'Dall’unità 2.1.4', t: 'Cicli e tempo', d: 'A periodo costante il tempo di esecuzione è il numero di cicli moltiplicato per il periodo.' }
    ],
    domanda: { d: 'Una CPU esegue un’istruzione alla volta e impiega 5 cicli per ciascuna. Quanti cicli richiedono 7 istruzioni?', o: [
      { t: '35', ok: true, fb: 'Le sette istruzioni occupano sette intervalli consecutivi di cinque cicli. Il totale è 7 × 5 = 35.' },
      { t: '11', fb: 'Per finire in 11 cicli, dopo la prima uscita al ciclo 5 occorrerebbe un’uscita a ogni ciclo. Qui la seconda istruzione inizia solo al ciclo 6.' },
      { t: '7', fb: 'Sette è il numero di istruzioni. Ciascuna occupa cinque cicli.' }
    ] }
  },
  idea: {
    titolo: 'Istruzioni sovrapposte nel tempo',
    termini: ['pipeline', 'stadio', 'latenza', 'throughput'],
    testo: [
      'Nel primo ciclo la CPU preleva I1. Nel secondo, mentre decodifica I1, può già prelevare I2 se i due circuiti lavorano in parallelo. Questa sovrapposizione è alla base della [[pipeline]].',
      'Il prelievo e la decodifica occupano ciascuno uno [[stadio]]. Al fronte di clock i registri fra gli stadi acquisiscono i risultati parziali e i segnali di controllo. Così, mentre il primo stadio lavora su I2, il secondo dispone ancora dei dati di I1.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Tre istruzioni in una pipeline di cinque stadi', nota: 'I numeri in alto indicano i cicli. Al ciclo 3 le istruzioni I1, I2 e I3 occupano rispettivamente gli stadi 3, 2 e 1. Gli stadi 4 e 5 sono vuoti.', els:
        [SL.el.nota('asse', 10, 6, 'CICLO', 'mono'), ...SL.pipe.diagramma('g', [{ n: 'I1', da: 1, s: ['1', '2', '3', '4', '5'] }, { n: 'I2', da: 2, s: ['1', '2', '3', '4', '5'] }, { n: 'I3', da: 3, s: ['1', '2', '3', '4', '5'] }], { x: 110, y: 6, passo: 84, cicli: 7, py: 38, h: 30 })] },
      'La [[latenza]] di I1 si misura dall’inizio del ciclo 1 alla fine del ciclo 5. Con un periodo T di 40 ps vale 5 × 40 = 200 ps. Anche I2 impiega 200 ps, dall’inizio del ciclo 2 alla fine del ciclo 6.',
      'Il [[throughput]] si calcola dividendo le istruzioni completate per il tempo trascorso. Nella figura le tre uscite avvengono a 200, 240 e 280 ps. La media sull’intera sequenza è di 3 istruzioni in 280 ps, circa 10,71 miliardi di istruzioni al secondo (GIPS). Se il flusso continua senza interruzioni, a regime esce un’istruzione ogni 40 ps, ossia 25 GIPS.',
      'In una pipeline vuota entrano N istruzioni in cicli consecutivi. Ognuna avanza di uno stadio per ciclo. Con k stadi la latenza è k × T. I primi k − 1 cicli trascorrono senza uscite. La prima istruzione termina al ciclo k e le altre N − 1 nei cicli successivi. In tutto occorrono N + k − 1 cicli per N ≥ 1.',
      'Il periodo minimo dipende dallo stadio più lento. Nell’esempio della dispensa, i registri richiedono complessivamente 20 ps per uscita e setup a ogni passaggio. Con 300 ps di logica combinatoria in un solo stadio occorrono 320 ps per risultato. Dividendo il lavoro in tre stadi da 100 ps ciascuno, il periodo scende a 120 ps. Un’istruzione impiega 360 ps e a regime esce un risultato ogni 120 ps.',
      'Se gli stessi 300 ps si distribuiscono in 50, 150 e 100 ps, tutti gli stadi devono rispettare il periodo di 150 + 20 = 170 ps. La latenza sale a 510 ps. Con sei stadi da 50 ps il periodo scende a 70 ps e la latenza vale 420 ps. Accorciare gli stadi aumenta il peso relativo dei 20 ps richiesti dai registri.'
    ]
  },
  esperimento: {
    faremo: [
      'I comandi permettono di variare separatamente il periodo, il numero di stadi e la lunghezza della sequenza. Il diagramma mostra il percorso delle istruzioni a partire dalla pipeline vuota.',
      'Con tre istruzioni e cinque stadi, si confrontino il primo ciclo in cui manca un nuovo ingresso e quello della prima uscita. Si ripeta poi la misura con una sola istruzione, a parità di periodo e di stadi.'
    ],
    vedrai: [
      ['pipeline', 'Il diagramma', 'Ogni riga segue un’istruzione. Il numero in una casella indica lo stadio che occupa in quel ciclo.'],
      ['clock', 'Le uscite', 'Il contatore registra le istruzioni completate entro la fine del ciclo indicato.'],
      ['bilancio', 'Le misure', 'I riquadri riportano la latenza, i cicli della prima e dell’ultima uscita e la durata della sequenza.']
    ]
  },
  lab: {
    titolo: 'Un flusso di istruzioni indipendenti',
    scena: { w: 860, h: 330 },
    atti: ['Prima delle uscite', 'La prima uscita', 'Le uscite successive', 'Il tempo complessivo'],
    controlli: [
      { id: 'k', tipo: 'scelta', eti: 'Stadi', opzioni: [[5, '5'], [3, '3']], valore: 5 },
      { id: 'n', tipo: 'scelta', eti: 'Istruzioni', opzioni: [[1, '1'], [3, '3'], [4, '4'], [7, '7']], valore: 7 },
      { id: 't', tipo: 'scelta', eti: 'Periodo', opzioni: [[40, '40 ps'], [60, '60 ps'], [120, '120 ps']], valore: 40 }
    ],
    nota: 'Ogni passo corrisponde a un ciclo, salvo il riepilogo finale. Le caselle attenuate indicano i passaggi ancora da compiere. Le medie in GIPS sono arrotondate a due decimali quando occorre.',
    previsione: {
      domanda: (p) => 'La pipeline ha ' + p.k + ' stadi e parte vuota. ' + (p.n === 1 ? 'Nel ciclo 1 entra una sola istruzione.' : 'Dal ciclo 1 entrano ' + p.n + ' istruzioni, una per ciclo.') + ' Ogni istruzione avanza di uno stadio per ciclo. In quale ciclo si conclude la sequenza?',
      opzioni: (p) => Array.from(new Set([p.k + p.n - 1, p.k * p.n, p.k + p.n, p.n, p.k - 1])).filter((v) => v > 0).sort((a, b) => a - b).map((v) => [v, 'Ciclo ' + v])
    },
    confronto: (pred, esito, p) => 'Ciclo previsto ' + pred + '. ' + (pred === esito ? 'Previsione corretta. ' : '') + 'I' + p.n + ' entra al ciclo ' + p.n + ' e attraversa poi altri ' + (p.k - 1) + ' stadi. Esce alla fine del ciclo ' + esito + '.',
    costruisci(p) {
      const el = SL.el, passi = [], k = p.k, n = p.n, T = p.t, tot = k + n - 1;
      const righe = Array.from({ length: n }, (_, i) => ({ n: 'I' + (i + 1), da: i + 1, s: Array.from({ length: k }, (_, j) => String(j + 1)) }));
      const usciteA = (c) => Math.max(0, Math.min(n, c - k + 1));
      const quadro = (o) => {
        const c = o.c, els = [el.nota('t0', 20, 0, 'CICLO', 'mono')];
        SL.pipe.diagramma('d', righe, { x: 150, y: 0, passo: 60, cicli: tot, py: 30, h: 24, fino: c, evid: c }).forEach((e) => els.push(e));
        els.push(el.box('b1', 20, 252, 196, 66, 'latenza', o.lat ? k + ' cicli · ' + k * T + ' ps' : '·', o.lat === 2 ? 'att' : o.lat ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 226, 252, 196, 66, 'prima uscita', c >= k ? 'ciclo ' + k : '·', o.prima ? 'att' : c >= k ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 432, 252, 196, 66, 'ultima uscita', c >= tot ? 'ciclo ' + tot : '·', o.ultima ? 'att' : c >= tot ? 'on' : '', { cls: 'stretta' }),
          el.box('b4', 638, 252, 206, 66, 'tempo totale', o.fine ? tot + ' × ' + T + ' = ' + tot * T + ' ps' : '·', o.fine ? 'att' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (c) => [['Ciclo', String(c), 'a'], ['Istruzioni uscite', String(usciteA(c))], ['Tempo trascorso', c * T + ' ps', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.c), els: quadro(o) }, extra));
const gips = (num, ps) => String(Number((1000 * num / ps).toFixed(2))).replace('.', ',');
      const prima = { d: 'In quale ciclo I1 occuperà l’ultimo stadio?', o: [k - 1, k, k + 1].map(v => 'Ciclo ' + v), g: 1,
        no: 'I1 occupa lo stadio 1 al ciclo 1. Dopo altri ' + (k - 1) + ' passaggi raggiunge lo stadio ' + k + '.' };
      const intervallo = { d: 'Quanti cicli separano le uscite di I1 e I2?', o: ['1', String(k)], g: 0,
        no: 'I2 è entrata un ciclo dopo I1. Entrambe avanzano alla stessa velocità.' };
      for (let c = 1; c <= tot; c++) {
        const occupati = Math.min(c, n) - usciteA(c - 1), vuoti = k - occupati;
        const ingresso = c <= n ? 'Entra I' + c + '.' : c === n + 1 ? 'I' + n + ' ha lasciato il primo stadio, che ora resta vuoto.' : 'Il primo stadio resta vuoto.';
        const stato = ' Nel ciclo ' + c + (occupati === 1 ? ' è occupato un solo stadio su ' : ' sono occupati ' + occupati + ' stadi su ') + k + '.';
        const uscita = c < k ? ' I1 attraversa lo stadio ' + c + '. Alla fine del ciclo il conteggio delle uscite è ancora zero.'
          : c === k ? ' I1 termina dopo ' + k + ' cicli da ' + T + ' ps. La sua latenza è di ' + k * T + ' ps.' + (n === 1 ? ' Con questa uscita la pipeline torna vuota.' : '')
            : ' Alla fine del ciclo esce I' + usciteA(c) + ', a ' + T + ' ps di distanza da I' + (usciteA(c) - 1) + '.' + (c === tot ? ' La pipeline torna vuota.' : '');
        const extra = { calc: 'stadi vuoti nel ciclo ' + c + ' = ' + k + ' − ' + occupati + ' = ' + vuoti };
        if (c === 1) extra.chiedi = prima;
        if (c === k && n > 1) extra.chiedi = intervallo;
        if (c === k + 1 && n > 2) extra.chiedi = {
          d: 'In quale ciclo uscirà I' + n + '?', o: [tot - 1, tot, tot + 1].map(v => 'Ciclo ' + v), g: 1,
          no: 'I2 è uscita al ciclo ' + c + '. Le istruzioni che restano sono ' + (n - 2) + '. A ogni ciclo ne esce una.' };
        P({ c, lat: c === k ? 2 : c > k ? 1 : 0, prima: c === k, ultima: c === tot }, c < k ? 0 : c === k ? 1 : 2,
          c === tot ? (n === 1 ? 'L’unica uscita' : 'L’ultima uscita') : c === k ? 'La prima uscita' : 'Ciclo ' + c, ingresso + stato + uscita, extra);
      }
      const media = gips(n, tot * T), regime = gips(1, T);
      P({ c: tot, lat: 1, fine: true }, 3, 'Il tempo complessivo',
        n === 1 ? 'Il tempo totale coincide con la latenza di I1. Durante ciascuno dei ' + k + ' cicli un solo stadio ha lavorato su I1. Per misurare la distanza fra due uscite occorrono almeno due istruzioni.'
          : 'La sequenza dura ' + tot * T + ' ps. Il throughput medio è di ' + media + ' GIPS. A regime, con un’uscita ogni ' + T + ' ps, si raggiungono ' + regime + ' GIPS. Se le ' + n + ' istruzioni occupassero una alla volta gli stessi ' + k + ' stadi da ' + T + ' ps, occorrerebbero ' + n * k * T + ' ps.',
        { calc: '(' + n + ' + ' + k + ' − 1) × ' + T + ' = ' + tot * T + ' ps', esito: ['ultima uscita al ciclo ' + tot, 'si'] });
      return { passi, esito: tot };
    }
  },
  bilancio: {
    regola: [
      'Se ogni istruzione attraversa k stadi in k cicli di periodo T, la latenza vale k × T. Con un’uscita a ogni ciclo il throughput a regime vale 1/T.',
      'Partendo da una pipeline vuota, N istruzioni consecutive senza attese richiedono N + k − 1 cicli. Il throughput medio si ottiene dividendo N per la durata totale.'
    ],
    errori: [
      ['Dedurre la latenza dal solo periodo.', 'Con tre stadi da 120 ps la latenza è 360 ps. Con sei da 70 ps sale a 420 ps.'],
      ['Moltiplicare stadi per istruzioni.', 'Il prodotto k × N conta le singole occupazioni degli stadi. Più occupazioni possono cadere nello stesso ciclo.'],
      ['Usare il ritmo a regime per tutto il flusso.', 'I primi k − 1 cicli trascorrono senza uscite. Con una sola istruzione il tempo totale è k × T.']
    ],
    saFare: ['Distinguere latenza e throughput.', 'Calcolare il ciclo in cui esce l’ultima istruzione di un flusso.', 'Confrontare il tempo di una pipeline con quello di una macchina che procede con un’istruzione alla volta.'],
    esercizi: [
      { d: 'Un’istruzione attraversa 5 stadi senza attese, un ciclo da 50 ps per stadio. Qual è la latenza di un’istruzione, in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste: ['250', '250ps'],
        ok: 'L’istruzione attraversa 5 stadi, uno per ciclo: 5 × 50 = 250 ps.',
        diagnosi: [
          { se: ['50', '50ps'], msg: 'A regime due uscite consecutive distano 50 ps. La latenza è il tempo di attraversamento di tutti gli stadi.' },
          { se: ['10', '10ps'], msg: 'Il periodo va moltiplicato per il numero degli stadi.' },
          { se: ['5'], msg: 'Cinque è il numero dei cicli. La domanda riguarda il tempo, in picosecondi.' }
        ],
        altro: 'Fra il primo ingresso e la prima uscita trascorre un periodo da 50 ps per ciascuno stadio.',
        indizi: ['La latenza riguarda una sola istruzione.', 'Ogni stadio occupa un periodo.', 'Il tempo è quello di 5 periodi da 50 ps.'],
        svolgimento: ['L’istruzione avanza di uno stadio a ogni ciclo.', 'Per i cinque stadi occorrono 5 × 50 = 250 ps.'] },
      { d: 'In una pipeline vuota di 5 stadi entrano 20 istruzioni indipendenti, una per ciclo e senza attese. Alla fine di quale ciclo esce l’ultima?', segnaposto: 'Un numero', giuste: ['24', 'ventiquattro'],
        ok: 'La prima esce al ciclo 5, e le altre 19 nei cicli successivi: 5 + 20 − 1 = 24.',
        diagnosi: [
          { se: ['100', 'cento'], msg: 'Cento cicli occorrerebbero eseguendo un’istruzione alla volta in cinque cicli. Nella pipeline le istruzioni si sovrappongono.' },
          { se: ['25', 'venticinque'], msg: 'Sommando 5 e 20 la prima istruzione, che esce al ciclo 5, è contata due volte. Va sottratto 1.' },
          { se: ['20', 'venti'], msg: 'Al ciclo 20 l’ultima istruzione entra nel primo stadio. Deve ancora attraversare gli altri quattro.' }
        ],
        altro: 'Dopo la prima uscita resta da contare un ciclo per ciascuna delle altre 19 istruzioni.',
        indizi: ['La prima esce al ciclo 5.', 'Dopo la prima restano 19 istruzioni, una per ciclo.', '5 + 19.'],
        svolgimento: ['I1 esce alla fine del ciclo 5. Seguono altre 19 uscite.', 'I20 termina al ciclo 5 + 19 = 24. Anche il calcolo dal suo ingresso dà 20 + 4 = 24.'] }
    ],
    sfida: ['cslez3_5_02_random_assembly', 'Latenza, produttività e accelerazione']
  }
});
