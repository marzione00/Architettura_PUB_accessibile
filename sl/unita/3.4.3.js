'use strict';
SL.registra('3.4.3', {
  titolo: 'Temporizzazione e aggiornamento dello stato',
  obiettivo: 'Obiettivo: calcolare il periodo minimo dai ritardi dei percorsi e riconoscere quando più istruzioni impongono lo stesso limite.',
  concetti: [['clock', 'Un periodo per tutte le istruzioni'], ['lente', 'Il percorso più lento'], ['bilancio', 'Il tempo inutilizzato']],
  filigrana: ['clock', 'lente', 'cpu'],
  richiami: {
    carte: [
      { sim: 'lente', da: 'Dall’unità 3.1.5', t: 'Il cammino critico', d: 'I ritardi massimi dei blocchi in serie si sommano. Fra percorsi alternativi si considera il totale maggiore.' },
      { sim: 'clock', da: 'Dall’unità 3.2.4', t: 'Il periodo minimo', d: 'Con fronti simultanei il periodo deve coprire il ritardo massimo di uscita del registro, il ritardo della logica e il tempo di setup. Il vincolo di hold si verifica separatamente.' },
      { sim: 'cpu', da: 'Dall’unità 3.4.1', t: 'Un’istruzione per ciclo', d: 'Nella CPU a ciclo singolo tutti i segnali di un’istruzione si propagano entro il medesimo ciclo.' }
    ],
    domanda: { d: 'Prima di proseguire: tre blocchi in serie hanno ritardi massimi di 85, 30 e 45 ps. Entro quanto tempo si assesta l’uscita dell’ultimo?', o: [
      { t: '160 ps', ok: true, fb: 'I blocchi operano in successione, e i ritardi si sommano.' },
      { t: '85 ps', fb: 'Ottantacinque picosecondi sono sufficienti al primo blocco. Gli altri due devono ancora rispondere.' },
      { t: '45 ps', fb: 'L’ultimo blocco opera sui dati corretti soltanto quando i primi due hanno risposto.' }
    ] }
  },
  idea: {
    titolo: 'Il periodo minimo e il percorso più lento',
    termini: ['istruzione limitante'],
    testo: [
      'Il PC e i registri della CPU a ciclo singolo ricevono un fronte di salita ogni T secondi. Anche se un programma esegue quasi soltanto somme, il periodo T deve bastare per tutte le istruzioni supportate. Se il fronte arriva troppo presto, il dato all’ingresso di un registro potrebbe ancora variare nella finestra di setup.',
      'Il laboratorio confronta due percorsi. Entrambi comprendono il prelievo, la lettura dei registri e l’ALU. Dopo l’ALU, per `add` si considera il ritardo di un selettore verso la porta E e per `mov rA, D(rB)` quello della lettura della memoria dati verso la porta M. Gli altri ritardi combinatori sono inclusi nei blocchi indicati. Si assume che nessun altro percorso sia più lento.',
      { fig: 'scena', w: 720, h: 120, titolo: 'Due istruzioni, due percorsi', nota: 'I primi tre blocchi sono comuni. L’ultimo tratto distingue l’operazione aritmetica dal carico.', els: [
        SL.el.nota('r1', 0, 16, 'add', 'mono'), SL.el.box('a1', 130, 2, 130, 40, null, 'prelievo', 'on', { cls: 'stretta' }), SL.el.box('a2', 266, 2, 110, 40, null, 'registri', 'on', { cls: 'stretta' }), SL.el.box('a3', 382, 2, 110, 40, null, 'ALU', 'on', { cls: 'stretta' }), SL.el.box('a4', 498, 2, 100, 40, null, 'selettore', '', { cls: 'stretta' }),
        SL.el.nota('r2', 0, 76, 'mov rA, D(rB)', 'mono minuta'), SL.el.box('b1', 130, 62, 130, 40, null, 'prelievo', 'on', { cls: 'stretta' }), SL.el.box('b2', 266, 62, 110, 40, null, 'registri', 'on', { cls: 'stretta' }), SL.el.box('b3', 382, 62, 110, 40, null, 'ALU', 'on', { cls: 'stretta' }), SL.el.box('b4', 498, 62, 222, 40, null, 'memoria dei dati', 'att', { cls: 'stretta' })
      ] },
      'Si sommano i ritardi massimi lungo ciascun percorso. Se A e L sono i totali della logica per l’operazione aritmetica e la lettura, si ottiene T minimo = max(A, L) + R. Il termine R comprende il ritardo di uscita del registro di partenza e il tempo di setup di quello di arrivo, qui uguali per i due percorsi. Si assumono fronti simultanei e vincoli di hold soddisfatti. L’[[istruzione limitante]] è quella che richiede il tempo maggiore. In caso di parità entrambe le istruzioni impongono lo stesso limite.',
      'Con A = 185 ps, L = 255 ps e R = 15 ps il periodo minimo è 270 ps. Per `add` basterebbero 185 + 15 = 200 ps. Restano 70 ps di margine rispetto al vincolo di setup, ma il nuovo prelievo comincia comunque al fronte successivo.',
      'Nell’esempio della dispensa i tempi sono diversi. Prelievo, lettura dei registri, ALU e lettura dei dati richiedono 180 + 90 + 120 + 220 ps. Ai 610 ps così ottenuti si aggiungono 65 ps per selezione e controllo e 25 ps di setup. Con i soli ritardi indicati si ottengono 700 ps, pari a una frequenza massima di circa 1,43 GHz.'
    ]
  },
  esperimento: {
    faremo: [
      'La lettura dei registri richiede 30 ps, l’ALU 45 ps e il termine R vale 15 ps. I comandi regolano il prelievo, il selettore del percorso aritmetico e la lettura della memoria dati.',
      'Con il selettore a 25 ps, riducendo il tempo della memoria da 95 a 20 ps si sposta il limite dal carico all’operazione aritmetica. Con entrambi i blocchi a 60 ps, accelerarne uno solo lascia invariato il periodo minimo.'
    ],
    vedrai: [
      ['clock', 'L’asse del tempo', 'La scala in alto misura in picosecondi i ritardi cumulati.'],
      ['lente', 'I due percorsi', 'Ogni barra rappresenta il ritardo di un blocco. Le due righe partono dalla stessa origine.'],
      ['bilancio', 'Il conto', 'In basso compaiono i due totali e il periodo minimo, comprensivo di R.']
    ]
  },
  lab: {
    titolo: 'La durata necessaria del ciclo',
    scena: { w: 860, h: 300 },
    atti: ['Il tratto comune', 'Il percorso aritmetico', 'Il percorso del carico', 'L’istruzione limitante', 'Il periodo'],
    controlli: [
      { id: 'f', tipo: 'scelta', eti: 'Prelievo', opzioni: [[85, '85 ps'], [110, '110 ps']], valore: 85 },
      { id: 'm', tipo: 'scelta', eti: 'Memoria dei dati', opzioni: [[95, '95 ps'], [60, '60 ps'], [20, '20 ps']], valore: 95 },
      { id: 's', tipo: 'scelta', eti: 'Selettore', opzioni: [[25, '25 ps'], [60, '60 ps'], [80, '80 ps']], valore: 25 }
    ],
    nota: 'Le barre rappresentano i ritardi della logica. Per il periodo si aggiungono 15 ps complessivi di uscita e setup.',
    previsione: {
      domanda: (p) => 'Il prelievo richiede ' + p.f + ' ps, la lettura dei registri 30 ps e l’ALU 45 ps. Un’operazione aritmetica attraversa poi un selettore da ' + p.s + ' ps, mentre un carico interroga la memoria dei dati, che richiede ' + p.m + ' ps. Gli altri percorsi non sono più lenti. Uscita dei registri e setup richiedono in totale 15 ps. Qual è il periodo minimo?',
      opzioni: (p) => { const c = p.f + 75, a = c + p.s, l = c + p.m; return Array.from(new Set([Math.max(a, l) + 15, Math.max(a, l), Math.min(a, l) + 15, c + p.s + p.m + 15])).sort((x, y) => x - y).map((v) => [v, v + ' ps']); }
    },
    confronto: (pred, esito, p) => { const c = p.f + 75, a = c + p.s, l = c + p.m; return 'La previsione indicava ' + pred + ' ps. Il periodo minimo è ' + esito + ' ps. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'Il percorso aritmetico dura ' + a + ' ps e quello del carico ' + l + ' ps. Al massimo fra i due tempi si aggiungono 15 ps per uscita e setup.'); },
    costruisci(p) {
      const el = SL.el, passi = [], X0 = 180, K = 2.2, com = p.f + 75, A = com + p.s, L = com + p.m, lim = Math.max(A, L), T = lim + 15, pari = A === L;
      const st = { com: false, a: false, l: false, confronto: false, t: false };
      const riga = (pre, y, ultimo, nomeU, vis, visU, critico) => {
        const segs = [[0, p.f, 'prel.'], [p.f, 30, 'reg.'], [p.f + 30, 45, 'ALU'], [com, ultimo, nomeU]], els = [];
        segs.forEach((s, k) => {
          const v = k < 3 ? vis : visU;
          els.push(Object.assign(el.barra(pre + k, X0 + s[0] * K, y, s[1] * K - 3, 30, v ? 1 : 0), critico && v ? { st: 'att' } : null),
            el.nota(pre + 'n' + k, X0 + s[0] * K + 2, y - 20, v ? s[2] : '', 'mono minuta'));
        });
        return els;
      };
      const quadro = (o) => {
        const els = [el.nota('t0', 20, 0, 'RITARDI IN PS', 'mono')];
        for (let k = 0; k <= 300; k += 50) els.push(el.nota('k' + k, X0 + k * K - (k < 100 ? 6 : 12), 0, String(k), 'mono minuta'));
        els.push(el.nota('la', 20, 62, 'aritmetica', 'mono', st.confronto && A === lim ? 'att' : ''), el.nota('ll', 20, 138, 'carico', 'mono', st.confronto && L === lim ? 'att' : ''));
        riga('a', 56, p.s, 'sel.', st.com, st.a, st.confronto && A === lim).forEach((e) => els.push(e));
        riga('l', 132, p.m, 'mem.', st.com, st.l, st.confronto && L === lim).forEach((e) => els.push(e));
        if (st.t) els.push(el.linea('per', X0 + T * K, 24, X0 + T * K, 180, 'att'), el.nota('np', X0 + T * K - 70, 186, 'periodo', 'mono minuta', 'att'));
        els.push(el.box('b1', 20, 216, 196, 72, 'tratto comune', st.com ? com + ' ps' : '·', o.com ? 'att' : st.com ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 226, 216, 196, 72, 'percorso aritmetico', st.a ? A + ' ps' : '·', o.a ? 'att' : st.a ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 432, 216, 196, 72, 'percorso del carico', st.l ? L + ' ps' : '·', o.l ? 'att' : st.l ? 'on' : '', { cls: 'stretta' }),
          el.box('b4', 638, 216, 206, 72, 'periodo minimo', st.t ? T + ' ps' : '·', st.t ? 'att' : '', { cls: 'stretta' }));
        if (el.testo && st.confronto) els.push(el.testo('vincolo', (pari ? 'Entrambi i percorsi sono limitanti.' : A > L ? 'Limita il periodo il percorso aritmetico.' : 'Limita il periodo il carico.') + (st.t ? ' Il periodo comprende anche 15 ps per uscita e setup.' : '')));
        return els;
      };
      const hud = () => [['Aritmetica', st.a ? A + ' ps' : '·', 'a'], ['Carico', st.l ? L + ' ps' : '·'], ['Periodo', st.t ? T + ' ps' : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      st.com = true;
      P({ com: true }, 0, 'Tre blocchi in comune', 'Le due istruzioni hanno il medesimo inizio. Il prelievo richiede ' + p.f + ' ps, la lettura dei registri 30 ps, l’ALU 45 ps. Entro ' + p.f + ' + 30 + 45 = ' + com + ' ps l’uscita dell’ALU è disponibile per entrambe.',
        { calc: p.f + ' + 30 + 45 = ' + com + ' ps', chiedi: { d: 'L’operazione aritmetica attraversa ancora un selettore da ' + p.s + ' ps. Quanto dura il suo percorso?', o: Array.from(new Set([com, com + p.s, com + p.s + p.m])).map((v) => v + ' ps'), g: 1, no: 'Al tratto comune si aggiunge il solo selettore. Il totale è ' + com + ' + ' + p.s + ' = ' + A + '.' } });
      st.a = true;
      P({ a: true }, 1, 'L’operazione aritmetica', 'Per un’operazione come `add` il risultato dell’ALU attraversa il selettore che lo riporta al banco dei registri. Il percorso dura ' + com + ' + ' + p.s + ' = ' + A + ' ps. La memoria dei dati non è interrogata.', { calc: com + ' + ' + p.s + ' = ' + A + ' ps' });
      st.l = true;
      P({ l: true }, 2, 'Il carico', 'Per un carico come `mov rA, D(rB)` l’uscita dell’ALU è un indirizzo, e la memoria dei dati impiega ' + p.m + ' ps per fornire la parola. Il percorso dura ' + com + ' + ' + p.m + ' = ' + L + ' ps.',
        { calc: com + ' + ' + p.m + ' = ' + L + ' ps', chiedi: { d: 'Quali istruzioni impongono il limite sul periodo?', o: ['Solo l’operazione aritmetica', 'Solo il carico', 'Entrambe'], g: pari ? 2 : L > A ? 1 : 0, no: pari ? 'I percorsi durano entrambi ' + lim + ' ps. Ciascuno impone lo stesso limite.' : 'Il ritardo maggiore è ' + lim + ' ps. L’altro percorso richiede ' + Math.min(A, L) + ' ps.' } });
      st.confronto = true;
      const opzioni = Array.from(new Set([lim, T, Math.min(A, L) + 15, com + p.m + p.s + 15])).sort((x, y) => x - y);
      P({}, 3, pari ? 'Due percorsi limitanti' : L > A ? 'Il carico determina il limite' : 'L’operazione aritmetica determina il limite', pari ? 'Il selettore e la memoria dati richiedono entrambi ' + p.s + ' ps. Poiché il tratto iniziale è comune, i due percorsi impongono lo stesso limite.' : 'Dopo il tratto comune il selettore richiede ' + p.s + ' ps e la memoria dati ' + p.m + ' ps. Il percorso ' + (L > A ? 'del carico' : 'aritmetico') + ' richiede quindi ' + Math.abs(L - A) + ' ps in più.',
        { calc: 'max(' + A + ', ' + L + ') = ' + lim + ' ps', chiedi: { d: 'Il ritardo di uscita e il tempo di setup richiedono in tutto 15 ps. Qual è il periodo minimo?', o: opzioni.map(v => v + ' ps'), g: opzioni.indexOf(T), no: 'Al ritardo massimo si aggiungono i 15 ps una sola volta. Si ottiene ' + lim + ' + 15 = ' + T + ' ps.' } });
      st.t = true;
      P({}, 4, 'Periodo minimo e margine di setup', 'Il periodo minimo è ' + lim + ' + 15 = ' + T + ' ps. ' + (pari ? 'Entrambi i percorsi hanno margine di setup nullo. Accorciare solo uno dei due tratti finali lascia invariato il limite imposto dall’altro.' : 'Per ' + (A < L ? 'l’operazione aritmetica' : 'il carico') + ' servirebbero ' + Math.min(A, L) + ' + 15 = ' + (Math.min(A, L) + 15) + ' ps. Il margine di setup è ' + T + ' − ' + (Math.min(A, L) + 15) + ' = ' + Math.abs(A - L) + ' ps.') + ' Se si accorcia il tratto comune, si riducono entrambi i ritardi.',
        { calc: 'T = ' + lim + ' + 15 = ' + T + ' ps', esito: [T + ' ps', 'si'] });
      return { passi, esito: T };
    }
  },
  bilancio: {
    regola: [
      'Il periodo minimo copre il massimo fra i ritardi dei percorsi, più i tempi di uscita e di setup se non sono già inclusi.',
      'A periodo fissato, il margine di setup di ciascun percorso è la differenza fra il periodo e il tempo richiesto da quel percorso, inclusi uscita e setup.'
    ],
    errori: [
      ['Dimensionare il periodo sull’istruzione più frequente.', 'È determinante la più lenta, anche se rara. Un solo carico eseguito con un periodo troppo breve potrebbe far acquisire un valore provvisorio.'],
      ['Sommare i percorsi di istruzioni diverse.', 'In ogni ciclo si esegue una sola istruzione. I percorsi sono alternativi, ed è determinante il più lungo.'],
      ['Assumere che l’istruzione limitante sia sempre il carico.', 'Dipende dai ritardi. Con una memoria rapida e un selettore lento, l’istruzione limitante diviene l’operazione aritmetica.']
    ],
    saFare: ['Sommare i ritardi dei blocchi attraversati da un’istruzione.', 'Individuare l’istruzione limitante.', 'Calcolare il periodo minimo e il margine di setup di ciascun percorso.'],
    esercizi: [
      { d: 'In una CPU a ciclo singolo il prelievo richiede 100 ps, la lettura dei registri 40 ps, l’ALU 60 ps e la memoria dei dati 120 ps. Il carico attraversa i quattro blocchi ed è l’istruzione limitante. Uscita e setup dei registri richiedono altri 20 ps complessivi. Qual è il periodo minimo, in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste: ['340', '340ps'],
        ok: 'Il percorso del carico dura 100 + 40 + 60 + 120 = 320 ps, e con uscita e setup si ottengono 340 ps.',
        diagnosi: [
          { se: ['320', '320ps'], msg: 'Questo è il percorso del carico. Mancano i 20 ps di uscita e setup.' },
          { se: ['220', '220ps'], msg: 'Manca la memoria dei dati, che il carico deve interrogare dopo l’ALU.' },
          { se: ['200', '200ps'], msg: 'Questo è il tratto fino all’ALU. Restano da includere 120 ps per la memoria e 20 ps per uscita e setup.' }
        ],
        altro: 'Ai quattro ritardi del carico si aggiungono una sola volta i tempi di uscita e di setup.',
        indizi: ['Il carico attraversa prelievo, registri, ALU e memoria.', '100 + 40 + 60 + 120 = 320.', '320 + 20.'],
        svolgimento: ['Percorso del carico: 100 + 40 + 60 + 120 = 320 ps.', 'Uscita e setup: 20 ps.', 'Periodo minimo: 340 ps.'] },
      { d: 'Nella medesima CPU il periodo è di 340 ps. Un’operazione aritmetica richiederebbe 220 ps complessivi, uscita e setup compresi. Qual è il margine di setup del percorso aritmetico, in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste: ['120', '120ps'],
        ok: 'Il margine vale 340 − 220 = 120 ps.',
        diagnosi: [
          { se: ['340', '340ps'], msg: 'Questa è la durata del ciclo. La domanda riguarda il margine rispetto al tempo richiesto.' },
          { se: ['220', '220ps'], msg: 'Il percorso richiede 220 ps. Il margine si calcola sottraendo questo tempo dal periodo.' },
          { se: ['560', '560ps'], msg: 'Il margine è la differenza fra periodo e tempo richiesto.' }
        ],
        altro: 'Dal periodo di 340 ps si sottrae il tempo richiesto dal percorso aritmetico.',
        indizi: ['Il ciclo dura 340 ps per tutte le istruzioni.', 'All’operazione aritmetica sono sufficienti 220 ps.', '340 − 220.'],
        svolgimento: ['Periodo: 340 ps.', 'Tempo richiesto: 220 ps.', 'Margine di setup: 340 − 220 = 120 ps.'] }
    ],
    sfida: ['cslez3_4_04_random_assembly', 'Cammino critico e periodo di clock']
  }
});
