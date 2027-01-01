'use strict';
SL.registra('3.4.5', {
  titolo: 'Oltre la CPU a ciclo singolo',
  obiettivo: 'Obiettivo: calcolare i cicli per istruzione e il tempo totale delle due CPU sullo stesso programma e determinare il periodo di parità.',
  concetti: [['bilancio', 'Cicli per istruzione'], ['clock', 'Cicli brevi e più numerosi'], ['lente', 'La dipendenza dal programma']],
  filigrana: ['bilancio', 'clock', 'cpu'],
  richiami: {
    carte: [
      { sim: 'clock', da: 'Dall’unità 3.4.3', t: 'Il periodo a ciclo singolo', d: 'Il periodo minimo copre il tempo richiesto dall’istruzione limitante. Ogni istruzione completata occupa un intero ciclo.' },
      { sim: 'bilancio', da: 'Dall’unità 2.1.4', t: 'Tempo, cicli e periodo', d: 'Con periodo T costante, N istruzioni completate e una media di CPI cicli per istruzione, il tempo di esecuzione è N × CPI × T.' },
      { sim: 'strati', da: 'Dall’unità 3.3.3', t: 'Le fasi', d: 'Una lettura dalla memoria richiede l’indirizzo prodotto dall’ALU. Una somma fra registri può passare direttamente dal calcolo alla scrittura nel banco.' }
    ],
    domanda: { d: 'Prima di proseguire: un programma richiede 18 cicli, con un periodo di clock di 0,5 ns. Quanto dura?', o: [
      { t: '9 ns', ok: true, fb: 'Il tempo totale vale 18 × 0,5 ns = 9 ns.' },
      { t: '36 ns', fb: 'I cicli vanno moltiplicati per il periodo, che vale mezzo nanosecondo.' },
      { t: '18,5 ns', fb: 'Cicli e periodo si moltiplicano, senza sommarsi.' }
    ] }
  },
  idea: {
    titolo: 'La suddivisione del ciclo',
    termini: ['cpu multiciclo'],
    testo: [
      'Una somma fra registri può terminare appena il risultato dell’ALU è stato scritto nel banco. Per un carico, dopo il calcolo dell’indirizzo occorre anche leggere la memoria. Una [[cpu multiciclo|CPU multiciclo]] distribuisce questo lavoro su più cicli e conserva in registri intermedi i risultati che servono nei passi successivi. La durata del passo più lento, compresi i tempi dei registri, determina il periodo minimo.',
      'Nel laboratorio la CPU multiciclo richiede tre cicli per un’operazione aritmetica e cinque per un carico. Sono costi assegnati a questa macchina. Se in una stessa esecuzione si completano A operazioni e L carichi, il numero di istruzioni è N = A + L e quello dei cicli è C = 3A + 5L. Il CPI medio vale C/N. Sulla CPU a ciclo singolo le stesse N istruzioni richiedono N cicli e il CPI vale 1.',
      'Con quattro operazioni e tre carichi il programma esegue sette istruzioni. La CPU multiciclo richiede 3 × 4 + 5 × 3 = 27 cicli, circa 3,86 cicli per istruzione. Per confrontare i tempi si moltiplica il numero esatto di cicli di ciascuna CPU per il suo periodo. Con i periodi della figura il vantaggio della CPU multiciclo è di 1680 − 1485 = 195 ps.',
      { fig: 'scena', w: 720, h: 146, titolo: 'Quattro operazioni aritmetiche e tre carichi', nota: 'Le barre hanno la stessa scala. La differenza fra i tempi è 195 ps.', els: [
        SL.el.nota('r1', 0, 20, 'ciclo singolo', 'mono minuta'), { ...SL.el.barra('b1', 120, 10, 560, 34, 1), desc: false }, SL.el.nota('v1', 120, 50, '7 × 240 = 1680 ps', 'mono minuta'),
        SL.el.nota('r2', 0, 88, 'multiciclo', 'mono'), { ...SL.el.barra('b2', 120, 78, 495, 34, 1), desc: false }, SL.el.nota('v2', 120, 118, '27 × 55 = 1485 ps', 'mono minuta')
      ] },
      'La composizione del programma può cambiare il risultato. Nell’esercizio 3.4.4 della dispensa si confrontano altre due CPU e si considerano soltanto carichi e copie fra registri. La prima richiede sempre 700 ps per istruzione. Sulla seconda ogni ciclo dura 190 ps. Un carico costa cinque cicli, cioè 950 ps, e una copia due cicli, cioè 380 ps. Se p è la frazione di carichi, il tempo medio è 950p + 380(1 − p) = 380 + 570p ps. La seconda CPU è più rapida per p < 320/570, circa il 56,1%.',
      'Fin qui ogni istruzione inizia dopo il completamento della precedente. La CPU multiciclo può riutilizzare uno stesso blocco in passi diversi. Una pipeline permette anche di sovrapporre fasi di istruzioni diverse. Il capitolo 3.5 esamina quando la sovrapposizione è possibile e quando un’istruzione deve attendere.'
    ]
  },
  esperimento: {
    faremo: [
      'Il numero di operazioni e di carichi indica quante istruzioni di ciascun tipo si eseguono. Entrambe le CPU eseguono la stessa sequenza. Il periodo della prima è fisso a 240 ps. Per la seconda si può scegliere il periodo mantenendo i costi di tre cicli per operazione e cinque per carico.',
      'A 60 ps, sei operazioni e sei carichi danno tempi uguali. Mantenendo fisse le sei operazioni, ridurre i carichi a tre permette di isolare il loro contributo. Variando solo il periodo si può poi trovare il punto in cui cambia la CPU più rapida.'
    ],
    vedrai: [
      ['clock', 'I due tempi', 'La lunghezza di ogni barra è proporzionale al tempo totale della CPU.'],
      ['bilancio', 'Il conto', 'I riquadri distinguono il numero di cicli dal tempo in picosecondi.'],
      ['lente', 'La soglia di parità', 'L’ultima riga confronta i tempi e indica il periodo multiciclo che li renderebbe uguali.']
    ]
  },
  lab: {
    titolo: 'Il medesimo programma su due macchine',
    scena: { w: 860, h: 290 },
    atti: ['Il programma', 'Il ciclo singolo', 'La CPU multiciclo', 'Il confronto'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'Operazioni aritmetiche', opzioni: [[2, '2'], [4, '4'], [6, '6'], [8, '8']], valore: 4 },
      { id: 'l', tipo: 'scelta', eti: 'Carichi', opzioni: [[0, '0'], [3, '3'], [6, '6']], valore: 3 },
      { id: 't', tipo: 'scelta', eti: 'Periodo multiciclo', opzioni: [[55, '55 ps'], [60, '60 ps'], [70, '70 ps'], [80, '80 ps']], valore: 55 }
    ],
    nota: 'Per ogni confronto i periodi restano costanti. Il periodo di parità è calcolato a partire dai tempi esatti.',
    previsione: {
      domanda: (p) => 'Un programma esegue ' + p.a + ' operazioni aritmetiche e ' + p.l + ' carichi. La CPU a ciclo singolo impiega un ciclo da 240 ps per istruzione. La CPU multiciclo impiega 3 cicli per ogni operazione e 5 per ogni carico, con un periodo di ' + p.t + ' ps. Quale termina per prima?',
      opzioni: () => [['seq', 'La CPU a ciclo singolo'], ['multi', 'La CPU multiciclo'], ['pari', 'Terminano insieme']]
    },
    confronto: (pred, esito, p) => { const N = { seq: 'la CPU a ciclo singolo', multi: 'la CPU multiciclo', pari: 'la parità dei tempi' }, ts = 240 * (p.a + p.l), cm = 3 * p.a + 5 * p.l; return 'La previsione indicava ' + N[pred] + '. L’esito è ' + N[esito] + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'La CPU a ciclo singolo impiega ' + (p.a + p.l) + ' × 240 = ' + SL.num(ts) + ' ps. La CPU multiciclo impiega ' + cm + ' × ' + p.t + ' = ' + SL.num(cm * p.t) + ' ps. Per stabilire quale CPU termina prima si confrontano i due tempi totali.'); },
    costruisci(p) {
      const el = SL.el, passi = [], n = p.a + p.l, ts = 240 * n, cm = 3 * p.a + 5 * p.l, tm = cm * p.t, X0 = 180, K = 648 / 4500, pari = ts / cm, esatta = (ts * 100) % cm === 0, F = SL.num, FD = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
      const esito = ts < tm ? 'seq' : tm < ts ? 'multi' : 'pari';
      const st = { cs: false, ts: false, cm: false, tm: false, fine: false };
      const quadro = (o) => {
        const els = [el.nota('t0', 20, 0, 'TEMPO, IN PS', 'mono')];
        for (let k = 0; k <= 4500; k += 900) els.push(el.nota('k' + k, X0 + k * K - (k ? 14 : 4), 0, String(k), 'mono minuta'));
        els.push(el.nota('la', 20, 44, 'ciclo singolo', 'mono minuta', st.fine && esito !== 'multi' ? 'att' : ''),
          el.nota('lb', 20, 108, 'multiciclo', 'mono', st.fine && esito !== 'seq' ? 'att' : ''));
        if (st.ts) els.push({ ...el.barra('bs', X0, 36, ts * K, 32, 1), desc: false });
        if (st.tm) els.push({ ...el.barra('bm', X0, 100, tm * K, 32, 1), desc: false });
        els.push(el.box('b1', 20, 160, 196, 54, 'cicli · ciclo singolo', st.cs ? String(n) : '·', o.n === 1 ? 'att' : st.cs ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 226, 160, 196, 54, 'tempo · ciclo singolo', st.ts ? F(ts) + ' ps' : '·', o.n === 2 ? 'att' : st.ts ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 432, 160, 196, 54, 'cicli multiciclo', st.cm ? String(cm) : '·', o.n === 3 ? 'att' : st.cm ? 'on' : '', { cls: 'stretta' }),
          el.box('b4', 638, 160, 206, 54, 'tempo multiciclo', st.tm ? F(tm) + ' ps' : '·', o.n === 4 ? 'att' : st.tm ? 'on' : '', { cls: 'stretta' }),
          el.box('b5', 20, 226, 402, 54, 'termina per prima', !st.fine ? '·' : esito === 'seq' ? 'la CPU a ciclo singolo' : esito === 'multi' ? 'la CPU multiciclo' : 'tempi uguali', st.fine ? 'att' : '', { cls: 'stretta' }),
          el.box('b6', 432, 226, 412, 54, 'periodo multiciclo di parità', st.fine ? (esatta ? '' : '≈ ') + FD(pari) + ' ps' : '·', st.fine ? 'on' : '', { cls: 'stretta' }));
        if (el.testo) {
          els.filter(e => e.t === 'nota' || e.txt === '·').forEach(e => { e.desc = false; });
          els.push(el.testo('dati', 'Stessa sequenza di ' + n + ' istruzioni. Periodi di clock di 240 ps per il ciclo singolo e di ' + p.t + ' ps per il multiciclo.'));
          if (st.fine) els.push(el.testo('differenza', ts === tm ? 'I tempi coincidono.' : 'La differenza fra i tempi è ' + F(Math.abs(ts - tm)) + ' ps.'));
        }
        return els;
      };
      const hud = () => [['Ciclo singolo', st.ts ? F(ts) + ' ps' : '·', 'a'], ['Multiciclo', st.tm ? F(tm) + ' ps' : '·'], ['Termina per prima', !st.fine ? '·' : esito === 'seq' ? 'ciclo singolo' : esito === 'multi' ? 'multiciclo' : 'pari', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const opz = (lista, giusto, f) => { const u = Array.from(new Set(lista)).sort((x, y) => x - y); return { o: u.map(f), g: u.indexOf(giusto) }; };

      const q1 = opz([n, cm, 2 * n], n, String);
      P({}, 0, 'Il programma', 'Le due CPU eseguono nello stesso ordine ' + p.a + ' operazioni aritmetiche e ' + p.l + ' carichi. In tutto si completano ' + n + ' istruzioni. Si considerano i soli cicli di esecuzione, senza attese aggiuntive.',
        { chiedi: { d: 'La CPU a ciclo singolo impiega un ciclo per ogni istruzione. Quanti cicli occorrono per questo programma?', o: q1.o, g: q1.g, no: 'Si conta un ciclo per ciascuna delle istruzioni eseguite. In tutto sono ' + p.a + ' + ' + p.l + ' = ' + n + '.' } });
      st.cs = true; st.ts = true;
      P({ n: 2 }, 1, 'Il tempo a ciclo singolo', 'Il CPI della CPU a ciclo singolo vale 1. Il programma richiede quindi ' + n + ' cicli da 240 ps, per un totale di ' + F(ts) + ' ps.', { calc: n + ' × 240 = ' + F(ts) + ' ps' });
      st.cm = true;
      const q2 = opz([tm, n * p.t, cm * 240], tm, (v) => F(v) + ' ps');
      P({ n: 3 }, 2, 'I cicli della CPU multiciclo', 'Le operazioni aritmetiche richiedono ' + (3 * p.a) + ' cicli e i carichi ' + (5 * p.l) + '. In totale occorrono ' + cm + ' cicli per ' + n + ' istruzioni. Il CPI medio vale ' + cm + '/' + n + ((cm * 100) % n === 0 ? ' = ' : ' ≈ ') + FD(cm / n) + '.',
        { calc: '3 × ' + p.a + ' + 5 × ' + p.l + ' = ' + cm + ' cicli', chiedi: { d: 'Con ' + cm + ' cicli da ' + p.t + ' ps, quanto dura il programma sulla CPU multiciclo?', o: q2.o, g: q2.g, no: 'Il tempo si ottiene moltiplicando i cicli per il periodo. Si ha ' + cm + ' × ' + p.t + ' = ' + F(tm) + ' ps.' } });
      st.tm = true;
      P({ n: 4 }, 2, 'Il tempo della CPU multiciclo', 'Ogni operazione aritmetica richiede 3 × ' + p.t + ' = ' + (3 * p.t) + ' ps. ' + (p.l ? 'Ogni carico richiede 5 × ' + p.t + ' = ' + (5 * p.t) + ' ps.' : 'Questa esecuzione non comprende carichi.') + ' Il tempo totale è ' + F(tm) + ' ps.', { calc: cm + ' × ' + p.t + ' = ' + F(tm) + ' ps' });
      st.fine = true;
      P({}, 3, esito === 'pari' ? 'Tempi uguali' : esito === 'multi' ? 'Termina prima la CPU multiciclo' : 'Termina prima la CPU a ciclo singolo', (esito === 'pari' ? 'Entrambe le CPU completano il programma in ' + F(ts) + ' ps.' : 'La differenza fra i tempi è ' + F(Math.max(ts, tm)) + ' − ' + F(Math.min(ts, tm)) + ' = ' + F(Math.abs(ts - tm)) + ' ps.') + ' Per pareggiare i ' + F(ts) + ' ps della prima CPU, la seconda deve distribuire quel tempo fra ' + cm + ' cicli. Il periodo di parità vale ' + F(ts) + ' / ' + cm + (esatta ? ' = ' : ' ≈ ') + FD(pari) + ' ps. A parità di istruzioni e di costi in cicli, la CPU multiciclo termina prima se il suo periodo è inferiore alla soglia esatta.',
        { calc: F(ts) + ' ps contro ' + F(tm) + ' ps', esito: [esito === 'seq' ? 'ciclo singolo' : esito === 'multi' ? 'multiciclo' : 'parità', esito === 'pari' ? '' : 'si'] });
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'Il CPI medio è il rapporto fra il totale dei cicli e il numero di istruzioni completate. Moltiplicando i cicli per il periodo della CPU si ottiene il tempo totale.',
      'Per lo stesso programma, il periodo multiciclo di parità si ottiene dividendo il tempo della CPU a ciclo singolo per il numero di cicli della CPU multiciclo.'
    ],
    errori: [
      ['Confrontare soltanto i periodi.', 'Con un periodo pari a un quarto e cinque volte i cicli, il tempo totale diventa cinque quarti di quello iniziale.'],
      ['Confrontare soltanto i cicli.', 'Ventisette cicli da 55 ps durano meno di sette cicli da 240 ps.'],
      ['Contare il medesimo numero di cicli per tutte le istruzioni.', 'Nella CPU multiciclo del laboratorio un carico impiega cinque cicli e un’operazione aritmetica tre.']
    ],
    saFare: ['Contare i cicli di un programma sulla CPU a ciclo singolo e su una CPU multiciclo.', 'Calcolare i due tempi di esecuzione.', 'Determinare il periodo con il quale le due CPU avrebbero il medesimo tempo.'],
    esercizi: [
      { d: 'Un programma esegue 10 operazioni aritmetiche e 5 carichi. Una CPU multiciclo impiega 3 cicli per ciascuna operazione e 5 per ciascun carico, con un periodo di 60 ps. Quanto dura il programma, in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste: ['3300', '3.300', '3300ps', '3.300ps'],
        ok: 'I cicli sono 3 × 10 + 5 × 5 = 55, e 55 × 60 = 3300 ps.',
        diagnosi: [
          { se: ['900', '900ps'], msg: '900 ps corrispondono a 15 cicli da 60 ps. In questa CPU un’operazione ne impiega 3 e un carico 5.' },
          { se: ['55'], msg: 'Questo è il numero dei cicli. Va moltiplicato per il periodo.' },
          { se: ['2700', '2.700', '2700ps', '2.700ps'], msg: '2700 ps corrispondono a 45 cicli. Le dieci operazioni ne richiedono 30 e i cinque carichi altri 25.' }
        ],
        altro: 'Si contino i cicli dei due tipi di istruzione, si sommino e si moltiplichi per il periodo.',
        indizi: ['Operazioni: 3 × 10 = 30 cicli.', 'Carichi: 5 × 5 = 25 cicli.', '55 × 60.'],
        svolgimento: ['Cicli: 30 + 25 = 55.', 'Periodo: 60 ps.', 'Tempo: 55 × 60 = 3300 ps.'] },
      { d: 'Il medesimo programma, 10 operazioni aritmetiche e 5 carichi, è eseguito sulla CPU a ciclo singolo con un periodo di 240 ps. Quanto dura, in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste: ['3600', '3.600', '3600ps', '3.600ps'],
        ok: 'La CPU a ciclo singolo impiega un ciclo per istruzione. Il tempo è 15 × 240 = 3600 ps.',
        diagnosi: [
          { se: ['13200', '13.200', '13200ps', '13.200ps'], msg: 'Questo tempo corrisponde a 55 cicli da 240 ps. I 55 cicli riguardano la CPU multiciclo. La CPU a ciclo singolo impiega un ciclo per istruzione.' },
          { se: ['240', '240ps'], msg: 'Questo è un solo ciclo. Il programma ha 15 istruzioni.' },
          { se: ['15'], msg: 'Questo è il numero dei cicli. Va moltiplicato per il periodo.' }
        ],
        altro: 'Ogni istruzione richiede esattamente un ciclo da 240 ps. Si sommino i due conteggi di istruzioni prima di moltiplicare per il periodo.',
        indizi: ['Le istruzioni sono 10 + 5 = 15.', 'Ogni ciclo dura 240 ps.', '15 × 240.'],
        svolgimento: ['Cicli: 15.', 'Periodo: 240 ps.', 'Tempo: 15 × 240 = 3600 ps.'] }
    ]
  }
});
