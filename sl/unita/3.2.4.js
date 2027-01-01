'use strict';
SL.registra('3.2.4', {
  titolo: 'Il modello sincrono e i limiti temporali',
  obiettivo: 'Obiettivo: calcolare i margini di setup e di hold fra due registri e stabilire quale margine cambia se si allunga il periodo.',
  concetti: [['clock', 'Da un fronte al successivo'], ['lente', 'Il dato più tardivo'], ['conflitto', 'Il dato più precoce']],
  filigrana: ['clock', 'register', 'conflitto'],
  richiami: {
    carte: [
      { sim: 'lente', da: 'Dall’unità 3.1.5', t: 'Il cammino critico', d: 'Il ritardo del cammino critico dà un limite superiore al tempo di assestamento della logica combinatoria.' },
      { sim: 'flipflop', da: 'Dall’unità 3.2.2', t: 'La cattura al fronte', d: 'Il flip-flop D dell’esempio campiona il bit alla salita del clock. Q si assesta dopo il ritardo della cella.' },
      { sim: 'clock', da: 'Dall’unità 2.1.4', t: 'Il periodo', d: 'Il periodo T separa due salite consecutive del clock. A 4 GHz vale 0,25 ns, cioè 250 ps.' }
    ],
    domanda: { d: 'Prima di proseguire: un circuito combinatorio ha un cammino critico di 85 ps. È garantito che l’uscita sia già stabile 60 ps dopo la variazione degli ingressi?', o: [
      { t: 'No, l’uscita può essere ancora provvisoria', ok: true, fb: 'Finché il percorso più lento non ha risposto, l’uscita può cambiare ancora.' },
      { t: 'Sì, quasi tutti i percorsi hanno già risposto', fb: 'È sufficiente un solo percorso ancora in corso per rendere provvisoria l’uscita.' },
      { t: 'Sì, il ritardo riguarda soltanto i registri', fb: 'Il ritardo riguarda le porte della logica. I registri devono attendere che sia trascorso.' }
    ] }
  },
  idea: {
    titolo: 'I due vincoli temporali',
    termini: ['modello sincrono', 'tempo di setup', 'tempo di hold'],
    testo: [
      'Nel [[modello sincrono]] qui adottato, il fronte di salita del clock raggiunge i due registri nello stesso istante. Al tempo 0 il registro di arrivo campiona il risultato del ciclo precedente. Alla stessa salita il registro di partenza acquisisce la parola che la rete combinatoria elaborerà durante il ciclo. Se il periodo è T, il nuovo risultato dovrà essere stabile prima della salita al tempo T.',
      { fig: 'scena', w: 720, h: 130, titolo: 'Un percorso fra due registri', nota: 'Al fronte il registro di sinistra acquisisce un nuovo ingresso e quello di destra campiona il risultato del ciclo precedente.', els: [
        SL.el.box('r1', 20, 10, 150, 70, 'registro', 'di partenza', 'on', { cls: 'stretta' }), SL.el.linea('l1', 170, 45, 270, 45, 'on'),
        SL.el.box('lg', 270, 10, 180, 70, 'logica', 'combinatoria', 'att', { cls: 'stretta' }), SL.el.linea('l2', 450, 45, 550, 45, 'on'),
        SL.el.box('r2', 550, 10, 150, 70, 'registro', 'di arrivo', 'on', { cls: 'stretta' }),
        SL.el.linea('c1', 95, 80, 95, 112, ''), SL.el.linea('c2', 95, 112, 625, 112, ''), SL.el.linea('c3', 625, 112, 625, 80, ''), SL.el.nota('nc', 330, 92, 'clock', 'mono minuta')
      ] },
      'Il [[tempo di setup]] è l’intervallo per il quale l’ingresso deve essere già stabile prima della salita al tempo T. Per stabilire entro quando il dato sarà valido si sommano il ritardo massimo dal clock all’uscita Q del registro di partenza e il ritardo massimo della logica. Con 30 ps per il registro, 65 ps per la logica e 15 ps di setup, il periodo richiesto è di almeno 30 + 65 + 15 = 110 ps.',
      'Il [[tempo di hold]] riguarda la salita al tempo 0. Per 18 ps dopo quella salita il registro di arrivo richiede ancora il dato precedente. Se Q può iniziare a variare dopo 12 ps e la prima variazione attraversa la logica in almeno 8 ps, l’ingresso del registro di arrivo resta stabile per almeno 20 ps. Questo limite indica quando il dato precedente può iniziare a cambiare. Il dato nuovo può assestarsi molto più tardi.',
      'Il margine di setup si ottiene sottraendo dal periodo il ritardo massimo complessivo e il tempo di setup. Il margine di hold è il ritardo minimo complessivo meno il tempo di hold. Il modello trascura gli scarti fra i fronti dei due registri e le variazioni del periodo. Un margine nullo soddisfa il vincolo al limite. Un margine negativo indica che la cattura corretta non è garantita.',
      'Un periodo più lungo aumenta il margine di setup. Per l’hold conta la prima variazione dopo la stessa salita che avvia il calcolo, quindi spostare la salita successiva lascia invariato il margine. Se si introduce un ritardo sul percorso rapido per correggere l’hold, occorre verificare di nuovo anche il setup.'
    ]
  },
  esperimento: {
    faremo: [
      'Il registro di partenza mantiene la parola precedente per almeno 12 ps e garantisce la nuova entro 30 ps. Il registro di arrivo richiede 15 ps di setup e 18 ps di hold. I controlli impostano il periodo e i ritardi massimo e minimo della logica.',
      'Con ritardi di 65 e 6 ps e periodo di 110 ps, entrambi i margini sono nulli. Riducendo il ritardo minimo a 3 ps e poi portando il periodo a 140 ps si osserva quale margine cambia a ogni intervento.'
    ],
    vedrai: [
      ['clock', 'I due fronti', 'Le linee verticali: il fronte che avvia il dato e quello che lo cattura.'],
      ['lente', 'Il percorso lento', 'In alto: il limite di assestamento e i 15 ps prima della seconda salita.'],
      ['conflitto', 'Il percorso rapido', 'In basso: la prima variazione possibile e i 18 ps dopo la prima salita.']
    ]
  },
  lab: {
    titolo: 'Due registri e una rete logica',
    scena: { w: 860, h: 320 },
    atti: ['Il fronte di partenza', 'L’assestamento', 'Il controllo di setup', 'La prima variazione', 'Il controllo di hold', 'I due margini'],
    controlli: [
      { id: 't', tipo: 'scelta', eti: 'Periodo del clock', opzioni: [[100, '100 ps'], [110, '110 ps'], [120, '120 ps'], [125, '125 ps'], [140, '140 ps']], valore: 120 },
      { id: 'max', tipo: 'scelta', eti: 'Ritardo massimo della logica', opzioni: [[65, '65 ps'], [80, '80 ps']], valore: 65 },
      { id: 'min', tipo: 'scelta', eti: 'Ritardo minimo della logica', opzioni: [[3, '3 ps'], [6, '6 ps'], [8, '8 ps'], [20, '20 ps']], valore: 8 }
    ],
    nota: 'La scala è in picosecondi. I ritardi minimi indicano la prima variazione possibile, quelli massimi il limite di assestamento.',
    previsione: {
      domanda: (p) => 'Dopo il fronte l’uscita del registro può iniziare a variare a 12 ps ed è stabile entro 30 ps. La logica impiega da ' + p.min + ' a ' + p.max + ' ps. Il registro di arrivo richiede 15 ps di setup e 18 ps di hold, e il periodo è di ' + p.t + ' ps. Quali condizioni sono rispettate?',
      opzioni: () => [['ss', 'Setup e hold'], ['sn', 'Soltanto il setup'], ['ns', 'Soltanto l’hold'], ['nn', 'Nessuna delle due']]
    },
    confronto: (pred, esito, p) => { const N = { ss: 'setup e hold', sn: 'soltanto il setup', ns: 'soltanto l’hold', nn: 'nessuna delle due' }; return 'La previsione indicava: ' + N[pred] + '. Esito: ' + N[esito] + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'Per il setup occorrono 30 + ' + p.max + ' + 15 = ' + (45 + p.max) + ' ps, da confrontare con il periodo di ' + p.t + ' ps. Per l’hold la prima variazione è possibile dopo 12 + ' + p.min + ' = ' + (12 + p.min) + ' ps, da confrontare con 18 ps.'); },
    costruisci(p) {
      const el = SL.el, passi = [], T = p.t, X0 = 190, K = 4.5, tardi = 30 + p.max, presto = 12 + p.min, ms = T - tardi - 15, mh = presto - 18;
      const S = (v) => (v === 0 ? '' : v > 0 ? '+' : '−') + Math.abs(v) + ' ps';
      const st = { tardi: false, setup: false, presto: false, hold: false };
      const quadro = (o) => {
        const els = [el.nota('t0', X0 - 6, 0, '0', 'mono minuta'), el.nota('tT', X0 + T * K - 60, 0, 'T = ' + T + ' ps', 'mono minuta', o.setup ? 'att' : ''),
          el.linea('f0', X0, 20, X0, 214, o.lancio ? 'att' : 'on'), el.linea('fT', X0 + T * K, 20, X0 + T * K, 214, o.setup ? 'att' : 'on'),
          el.nota('l1', 16, 36, 'stabile entro', 'mono', o.tardi ? 'att' : ''), el.nota('l2', 16, 82, 'finestra di setup', 'mono', o.setup ? 'att' : ''),
          el.nota('l3', 16, 136, 'prima variazione', 'mono', o.presto ? 'att' : ''), el.nota('l4', 16, 182, 'finestra di hold', 'mono', o.hold ? 'att' : '')];
        els.push(el.barra('s1', X0, 30, 30 * K, 26, st.tardi ? 1 : 0), el.barra('s2', X0 + 30 * K, 30, p.max * K, 26, st.tardi ? 1 : 0),
          Object.assign(el.barra('sw', X0 + (T - 15) * K, 76, 15 * K, 26, st.setup ? 1 : 0), st.setup && ms < 0 ? { st: 'err' } : null),
          el.barra('h1', X0, 130, 12 * K, 26, st.presto ? 1 : 0), el.barra('h2', X0 + 12 * K, 130, p.min * K, 26, st.presto ? 1 : 0),
          Object.assign(el.barra('hw', X0, 176, 18 * K, 26, st.hold ? 1 : 0), st.hold && mh < 0 ? { st: 'err' } : null));
        els.push(el.box('b1', 16, 232, 198, 76, 'stabile entro', st.tardi ? tardi + ' ps' : '·', o.tardi ? 'att' : st.tardi ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 224, 232, 198, 76, 'margine di setup', st.setup ? S(ms) : '·', !st.setup ? '' : ms < 0 ? 'err' : o.setup || o.fine ? 'att' : 'on', { cls: 'stretta' }),
          el.box('b3', 432, 232, 198, 76, 'ritardo minimo', st.presto ? presto + ' ps' : '·', o.presto ? 'att' : st.presto ? 'on' : '', { cls: 'stretta' }),
          el.box('b4', 640, 232, 204, 76, 'margine di hold', st.hold ? S(mh) : '·', !st.hold ? '' : mh < 0 ? 'err' : o.hold || o.fine ? 'att' : 'on', { cls: 'stretta' }));
        if (el.testo) {
          els.forEach(e => { if (e.t !== 'box') e.desc = false; });
          els.push(el.testo('tempi', 'Fronti di salita a 0 e ' + T + ' ps.'));
          if (st.tardi) els.push(el.testo('massimo', 'Ritardi massimi del registro e della logica, 30 e ' + p.max + ' ps.'));
          if (st.setup) els.push(el.testo('prima', 'Finestra di setup da ' + (T - 15) + ' a ' + T + ' ps.'));
          if (st.presto) els.push(el.testo('minimo', 'Ritardi minimi del registro e della logica, 12 e ' + p.min + ' ps.'));
          if (st.hold) els.push(el.testo('dopo', 'Finestra di hold da 0 a 18 ps.'));
        }
        return els;
      };
      const hud = () => [['Periodo', T + ' ps', 'a'], ['Margine di setup', st.setup ? S(ms) : '·'], ['Margine di hold', st.hold ? S(mh) : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ lancio: true }, 0, 'Un fronte, due effetti', 'Alla salita del clock al tempo 0 il registro di arrivo campiona il dato del ciclo precedente. Il registro di partenza acquisisce il nuovo ingresso. La sua uscita può iniziare a cambiare dopo 12 ps. La prossima salita è a ' + T + ' ps.',
        { chiedi: { d: 'La parola nuova dovrà essere catturata al fronte successivo. Per stabilire se arriva in tempo, quale percorso della logica va considerato?', o: ['Il più lento', 'Il più rapido'], g: 0, no: 'Se arriva in tempo il dato che segue il percorso più lento, arrivano in tempo tutti gli altri.' } });
      st.tardi = true;
      P({ tardi: true }, 1, 'Tempo massimo di assestamento', 'L’uscita del registro di partenza è stabile entro 30 ps. La logica impiega al massimo altri ' + p.max + ' ps. Il dato è quindi stabile all’ingresso del registro di arrivo entro ' + tardi + ' ps dalla prima salita.', { calc: '30 + ' + p.max + ' = ' + tardi + ' ps' });
      st.setup = true;
      P({ setup: true }, 2, ms >= 0 ? 'Il setup è rispettato' : 'Il setup è violato', 'Il dato deve essere stabile 15 ps prima della seconda salita, quindi entro ' + (T - 15) + ' ps. Il limite di assestamento è ' + tardi + ' ps. ' + (ms === 0 ? 'I due tempi coincidono e il margine è nullo.' : ms > 0 ? 'Restano ' + ms + ' ps di margine.' : 'Mancano ' + (-ms) + ' ps per garantire il setup.') + ' Il periodo richiesto è di almeno 30 + ' + p.max + ' + 15 = ' + (tardi + 15) + ' ps.',
        { calc: T + ' − ' + tardi + ' − 15 = ' + S(ms).replace(' ps', '') + ' ps', chiedi: { d: 'Si consideri ora l’hold. Con un periodo più lungo, cambia il ritardo minimo fra la prima salita e una variazione del dato?', o: ['Sì, arriva più tardi', 'No, resta invariato'], g: 1, no: 'Il ritardo minimo si misura dalla prima salita e rimane invariato se si sposta la seconda.' } });
      st.presto = true;
      P({ presto: true }, 3, 'Prima variazione possibile', 'Dalla salita al tempo 0 trascorrono almeno 12 ps prima che cambi l’uscita del registro di partenza. La logica aggiunge almeno ' + p.min + ' ps. Il dato precedente resta quindi stabile all’ingresso del registro di arrivo per almeno ' + presto + ' ps.', { calc: '12 + ' + p.min + ' = ' + presto + ' ps' });
      st.hold = true;
      P({ hold: true }, 4, mh >= 0 ? 'L’hold è rispettato' : 'L’hold è violato', 'Il dato precedente deve restare stabile per 18 ps dopo la prima salita. La prima variazione è possibile a ' + presto + ' ps. ' + (mh === 0 ? 'Il dato resta stabile per il tempo richiesto, con margine nullo.' : mh > 0 ? 'Restano ' + mh + ' ps di margine.' : 'Può quindi arrivare con ' + (-mh) + ' ps di anticipo e compromettere la cattura.'), { calc: presto + ' − 18 = ' + S(mh) });
      const esito = (ms >= 0 ? 's' : 'n') + (mh >= 0 ? 's' : 'n');
      P({ fine: true }, 5, 'I due margini', (ms >= 0 ? 'Il periodo di ' + T + ' ps soddisfa il setup.' : 'Per il setup servono almeno ' + (tardi + 15) + ' ps di periodo con questi ritardi.') + (mh >= 0 ? ' Il ritardo minimo di ' + presto + ' ps soddisfa l’hold.' : ' Per l’hold occorrono almeno altri ' + (-mh) + ' ps di ritardo sul percorso rapido. Allungare il periodo lascia invariato questo margine. Dopo una modifica al circuito vanno ricontrollati entrambi i vincoli.'),
        { calc: 'setup ' + S(ms) + ' · hold ' + S(mh), esito: [ms >= 0 && mh >= 0 ? 'condizioni rispettate' : ms < 0 && mh < 0 ? 'setup e hold violati' : ms < 0 ? 'setup violato' : 'hold violato', ms >= 0 && mh >= 0 ? 'si' : 'no'] });
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'Per il setup il periodo deve essere almeno pari alla somma dei ritardi massimi del registro e della logica più il tempo di setup.',
      'Per l’hold la somma dei ritardi minimi del registro e della logica deve essere maggiore o uguale al tempo di hold. Entrambi i tempi si misurano dalla stessa salita.'
    ],
    errori: [
      ['Allungare il periodo per correggere una violazione di hold.', 'L’hold riguarda ciò che accade immediatamente dopo un fronte. Lo spostamento del fronte successivo lascia invariata la condizione.'],
      ['Impiegare i ritardi massimi anche per l’hold.', 'Per l’hold conta la prima variazione possibile, che dipende dai ritardi minimi.'],
      ['Trascurare il ritardo di uscita del registro.', 'Il ritardo dal clock a Q entra con il suo massimo nel setup e con il suo minimo nell’hold.']
    ],
    saFare: ['Calcolare il periodo minimo di un percorso fra due registri.', 'Verificare la condizione di hold con i ritardi minimi.', 'Indicare il rimedio adatto a una violazione di setup e a una di hold.'],
    esercizi: [
      { d: 'Un registro mostra la parola nuova entro 25 ps dal fronte. La logica ha un cammino critico di 140 ps, e il registro di arrivo richiede un setup di 20 ps. Con fronti simultanei ai due registri, quale periodo minimo garantisce il setup su questo percorso, in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste: ['185', '185ps'],
        ok: 'Il periodo deve coprire i tre tempi in successione: 25 + 140 + 20 = 185 ps.',
        diagnosi: [
          { se: ['165', '165ps'], msg: 'Manca il tempo di setup: il dato deve essere stabile 20 ps prima del fronte.' },
          { se: ['160', '160ps'], msg: 'Manca il ritardo di uscita del registro di partenza, 25 ps.' },
          { se: ['140', '140ps'], msg: 'Questo è il solo cammino critico della logica. Vanno aggiunti l’uscita del registro e il setup.' }
        ],
        altro: 'Al ritardo massimo del registro si aggiungano quello della logica e il tempo di setup.',
        indizi: ['Il registro impiega al massimo 25 ps.', 'Il dato attraversa la logica in 140 ps nel caso peggiore.', 'Il dato deve arrivare 20 ps prima del fronte successivo.'],
        svolgimento: ['Uscita del registro: 25 ps.', 'Cammino critico: 140 ps. Setup: 20 ps.', 'Periodo minimo: 25 + 140 + 20 = 185 ps.'] },
      { d: 'I due registri ricevono il fronte nello stesso istante. Il ritardo minimo dal clock a Q vale 10 ps e quello della logica vale 5 ps. Il registro di arrivo richiede un hold di 18 ps. Con quanti picosecondi di anticipo rispetto alla fine dell’hold può arrivare la prima variazione?', segnaposto: 'Un numero di picosecondi', giuste: ['3', '3ps', 'tre'],
        ok: 'La prima variazione è possibile dopo 10 + 5 = 15 ps, e l’hold ne richiede 18: mancano 3 ps.',
        diagnosi: [
          { se: ['15', '15ps'], msg: 'Questo è l’istante in cui arriva il dato più precoce. Va confrontato con i 18 ps dell’hold.' },
          { se: ['13', '13ps'], msg: 'All’arrivo contribuisce anche l’uscita del registro, 10 ps, oltre ai 5 ps della logica.' },
          { se: ['8', '8ps'], msg: 'All’arrivo contribuisce anche il percorso della logica, 5 ps, oltre ai 10 ps del registro.' }
        ],
        altro: 'Si calcoli l’arrivo più precoce e lo si sottragga dal tempo di hold.',
        indizi: ['Arrivo più precoce: uscita rapida del registro più percorso breve della logica.', '10 + 5 = 15 ps.', '18 − 15.'],
        svolgimento: ['Arrivo più precoce: 10 + 5 = 15 ps.', 'Hold richiesto: 18 ps.', 'Anticipo: 18 − 15 = 3 ps.'] }
    ]
  }
});
