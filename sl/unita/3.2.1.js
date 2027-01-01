'use strict';
SL.registra('3.2.1', {
  titolo: 'Dalla logica combinatoria allo stato memorizzato',
  obiettivo: 'Obiettivo: distinguere lo stato di un registro dal dato sul bus e ricavare il contenuto dopo il fronte di salita per entrambi i valori di Carica.',
  concetti: [['register', 'Un circuito dotato di memoria'], ['clock', 'L’istante della scrittura'], ['riproduci', 'La conservazione mediante riscrittura']],
  filigrana: ['register', 'clock', 'mux'],
  richiami: {
    carte: [
      { sim: 'gate', da: 'Dall’unità 3.1.1', t: 'Circuiti senza memoria', d: 'Dopo l’assestamento le uscite dipendono solo dagli ingressi attuali. Per esempio, con un ingresso a 0 una AND dà 0 qualunque sia il valore dell’altro.' },
      { sim: 'mux', da: 'Dall’unità 3.1.2', t: 'Il multiplexer', d: 'Copia sull’uscita l’ingresso indicato dal comando. Con due ingressi è sufficiente un bit di comando.' },
      { sim: 'clock', da: 'Dall’unità 2.1.4', t: 'Il ciclo di clock', d: 'Il periodo è l’intervallo fra due passaggi consecutivi del clock da 0 a 1. La frequenza è l’inverso del periodo.' }
    ],
    domanda: { d: 'Prima di proseguire: un multiplexer a due ingressi riceve I0 = 3 e I1 = 7, con il comando S = 0. Quale valore si presenta in uscita?', o: [
      { t: '3', ok: true, fb: 'Con S = 0 il multiplexer copia l’ingresso I0.' },
      { t: '7', fb: 'L’ingresso I1 è selezionato quando S vale 1. In questo caso S vale 0.' },
      { t: '10', fb: 'Il multiplexer copia uno dei due ingressi, senza sommarli.' }
    ] }
  },
  idea: {
    titolo: 'Il dato sul bus e la parola nel registro',
    termini: ['circuito sequenziale', 'fronte di salita', 'retroazione'],
    testo: [
      'Sul bus è presente la parola 0111. Due registri collegati al bus contengono ancora 0011 e 1100, le parole che hanno caricato in precedenza. Per spiegare la differenza occorre conoscere lo stato di ciascun registro. Un [[circuito sequenziale]] conserva informazioni sugli eventi precedenti, mentre in un circuito combinatorio gli ingressi attuali bastano a determinare le uscite a regime.',
      'Il registro di quattro bit ha quattro celle con un clock comune. Il passaggio del clock da 0 a 1 è il [[fronte di salita]]. In questo modello, a ogni salita le celle acquisiscono in parallelo i quattro bit al loro ingresso. Dopo un breve ritardo la parola compare sull’uscita Q e rimane stabile fino al successivo aggiornamento. Si suppone che gli ingressi siano stabili attorno al fronte.',
      'Un multiplexer sceglie quale parola presentare alle celle. Con Carica = 1 seleziona il bus esterno D. Con Carica = 0 seleziona Q, così al fronte il registro acquisisce di nuovo la parola che contiene. Il collegamento che riporta Q a un ingresso del multiplexer è una [[retroazione]].',
      { fig: 'scena', w: 720, h: 170, titolo: 'Un registro con il comando Carica', nota: 'Il bus porta 0111. Con Carica = 0 il multiplexer riporta 0011 all’ingresso del registro.', els: [
        SL.el.box('d', 10, 14, 110, 56, 'bus D', '0111', '', { cls: 'stretta' }), SL.el.linea('l1', 120, 42, 230, 60, ''),
        SL.el.box('m', 230, 40, 150, 76, 'MUX · Carica = 0', '0011', 'att', { cls: 'stretta' }), SL.el.linea('l2', 380, 78, 470, 78, 'on'),
        SL.el.box('r', 470, 40, 150, 76, 'registro', 'Q = 0011', 'on', { cls: 'stretta' }),
        SL.el.linea('f1', 620, 78, 680, 78, 'att'), SL.el.linea('f2', 680, 78, 680, 150, 'att'), SL.el.linea('f3', 680, 150, 180, 150, 'att'), SL.el.linea('f4', 180, 150, 180, 100, 'att'), SL.el.linea('f5', 180, 100, 230, 100, 'att'),
        SL.el.nota('n1', 400, 128, 'retroazione', 'mono minuta', 'att'), SL.el.nota('n2', 520, 12, 'clock', 'mono minuta'), SL.el.linea('c', 545, 30, 545, 40, '')
      ] },
      'Ogni registro ha il proprio comando. Se solo il primo carica dal bus, dopo il fronte le due parole sono 0111 e 1100. Se i due comandi valgono 1, i registri acquisiscono 0111 allo stesso fronte.',
      'Nel processore anche i flag e l’indirizzo della prossima istruzione fanno parte dello stato. La logica combinatoria usa i valori correnti per preparare quelli che i registri acquisiranno al fronte successivo.'
    ]
  },
  esperimento: {
    faremo: [
      'Due registri di quattro bit, R1 e R2, sono collegati al medesimo bus D. All’inizio R1 contiene 3 e R2 contiene 12. I controlli fissano il dato sul bus e il comando Carica di ciascun registro.',
      'Con il bus a 7 si confrontano i casi in cui i due comandi sono entrambi a 0 o entrambi a 1. Con il bus a 12 si può poi cambiare il comando di R2 e osservare da dove proviene la parola che il registro acquisisce.'
    ],
    vedrai: [
      ['bus', 'Il bus D', 'In alto: il dato esterno, comune ai due multiplexer.'],
      ['mux', 'I multiplexer', 'Al centro: per ogni registro, la scelta fra il dato esterno e la retroazione.'],
      ['register', 'I registri', 'In basso: le parole conservate, con la linea di retroazione sulla destra.']
    ]
  },
  lab: {
    titolo: 'Due registri, un solo bus',
    scena: { w: 860, h: 310 },
    atti: ['Prima del fronte', 'I due multiplexer', 'Il fronte di salita', 'Dopo il fronte'],
    controlli: [
      { id: 'd', tipo: 'scelta', eti: 'Dato sul bus D', opzioni: [[7, '7'], [12, '12'], [0, '0']], valore: 7 },
      { id: 'e1', tipo: 'scelta', eti: 'Carica di R1', opzioni: [[0, '0'], [1, '1']], valore: 1 },
      { id: 'e2', tipo: 'scelta', eti: 'Carica di R2', opzioni: [[0, '0'], [1, '1']], valore: 0 }
    ],
    nota: 'I cinque passi descrivono un solo fronte. I due multiplexer lavorano in parallelo. I valori in uscita sono quelli a segnali stabili.',
    previsione: {
      domanda: (p) => 'R1 contiene 3 e R2 contiene 12. Sul bus D è presente ' + p.d + '. Il comando Carica vale ' + p.e1 + ' per R1 e ' + p.e2 + ' per R2. Che cosa contengono i registri dopo il fronte di salita?',
      opzioni: (p) => Array.from(new Set(['3,12', p.d + ',12', '3,' + p.d, p.d + ',' + p.d])).map((k) => [k, 'R1 = ' + k.split(',')[0] + ' e R2 = ' + k.split(',')[1]])
    },
    confronto: (pred, esito, p) => { const T = (k) => 'R1 = ' + k.split(',')[0] + ' e R2 = ' + k.split(',')[1]; return 'La previsione indicava ' + T(pred) + '. Dopo il fronte: ' + T(esito) + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'Un registro con Carica = 1 copia il bus, uno con Carica = 0 riscrive il proprio contenuto. In questo caso Carica vale ' + p.e1 + ' per R1 e ' + p.e2 + ' per R2.'); },
    costruisci(p) {
      const el = SL.el, passi = [], B4 = (v) => v.toString(2).padStart(4, '0'), E = [p.e1, p.e2], X = [250, 560];
      const st = { q: [3, 12], in: [null, null], ck: 'basso' };
      const V = (v) => v + ' · ' + B4(v);
      const quadro = (o) => {
        const els = [el.box('d', 20, 14, 150, 64, 'bus D', V(p.d), 'on', { cls: 'stretta' }), el.linea('bus', 170, 46, 800, 46, 'on'),
          el.box('ck', 20, 216, 150, 74, 'clock', st.ck, o.fronte ? 'att' : '', { cls: 'stretta' })];
        [0, 1].forEach((k) => {
          const x = X[k], sel = st.in[k] != null, daBus = E[k] === 1;
          els.push(el.linea('b' + k, x + 50, 46, x + 50, 110, sel && daBus ? 'on' : ''),
            el.box('m' + k, x, 110, 190, 66, 'MUX R' + (k + 1) + ' · Carica = ' + E[k], sel ? String(st.in[k]) : '·', o.mux === k ? 'att' : sel ? 'on' : 'off', { cls: 'stretta' }),
            el.linea('i' + k, x + 95, 176, x + 95, 216, sel ? 'on' : ''),
            el.box('r' + k, x, 216, 190, 74, 'R' + (k + 1), V(st.q[k]), o.fronte || o.fine ? 'att' : 'on', { cls: 'stretta' }),
            el.linea('f1' + k, x + 190, 253, x + 222, 253, sel && !daBus ? 'att' : ''), el.linea('f2' + k, x + 222, 253, x + 222, 143, sel && !daBus ? 'att' : ''), el.linea('f3' + k, x + 222, 143, x + 190, 143, sel && !daBus ? 'att' : ''));
        });
        return els;
      };
      const hud = () => [['Bus D', String(p.d), 'a'], ['R1', String(st.q[0])], ['R2', String(st.q[1]), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const scelta = (k) => (E[k] ? p.d : st.q[k]);

      P({}, 0, 'Lo stato prima del fronte', 'R1 contiene 3 e R2 contiene 12. I due multiplexer ricevono dal bus D il valore ' + p.d + '. Con il clock basso le uscite dei registri rimangono invariate.',
        { chiedi: { d: 'Il comando Carica di R1 vale ' + p.e1 + '. Quale valore presenta il multiplexer all’ingresso di R1?', o: ['3', String(p.d)], g: p.e1, no: 'Con Carica = 0 è selezionata la retroazione, cioè il contenuto del registro. Con Carica = 1 è selezionato il bus.' } });
      st.in[0] = scelta(0);
      P({ mux: 0 }, 1, 'Il multiplexer di R1', p.e1 ? 'Con Carica = 1 il multiplexer di R1 presenta il dato del bus, ' + p.d + '. Prima del fronte R1 contiene ancora 3.' : 'Con Carica = 0 il multiplexer riporta all’ingresso di R1 la parola già memorizzata, 3.', { calc: 'ingresso di R1 = ' + st.in[0] });
      st.in[1] = scelta(1);
      P({ mux: 1 }, 1, 'Il multiplexer di R2', p.e2 ? 'Nello stesso intervallo il multiplexer di R2 seleziona il bus perché Carica vale 1. L’ingresso di R2 vale ' + p.d + '. Il registro contiene ancora 12.' : 'Nello stesso intervallo il multiplexer di R2 seleziona la retroazione perché Carica vale 0. La parola 12 ritorna all’ingresso di R2.',
        { calc: 'ingresso di R2 = ' + st.in[1], chiedi: { d: 'In questo circuito quanti registri campionano l’uscita del proprio multiplexer al fronte di salita?', o: ['Uno', 'Due', 'Nessuno'], g: 1, no: 'Ogni registro copia il proprio ingresso a ogni fronte. Con Carica = 0 il valore copiato è il suo stesso contenuto.' } });
      st.q = [st.in[0], st.in[1]]; st.ck = 'sale ↑';
      P({ fronte: true }, 2, 'Il fronte di salita', 'Al fronte di salita i due registri acquisiscono in parallelo le parole scelte dai multiplexer. A uscite stabili, R1 ' + (p.e1 ? 'passa da 3 a ' + p.d : 'riscrive 3') + ' e R2 ' + (p.e2 ? (p.d === 12 ? 'carica dal bus lo stesso 12 che già conteneva' : 'passa da 12 a ' + p.d) : 'riscrive 12') + '.', { calc: 'R1 = ' + st.q[0] + ' · R2 = ' + st.q[1] });
      st.ck = 'alto';
      P({ fine: true }, 3, 'Fino al prossimo fronte di salita', 'R1 contiene ' + st.q[0] + ' e R2 contiene ' + st.q[1] + '. ' + (p.d === 12 ? 'R2 ha acquisito 12 ' + (p.e2 ? 'dal bus' : 'dalla retroazione') + '. Dal solo valore di R2 non si può risalire al suo comando Carica.' : p.e1 && p.e2 ? 'Entrambi hanno caricato la parola del bus.' : !p.e1 && !p.e2 ? 'Entrambi hanno conservato la parola iniziale.' : 'Solo R' + (p.e1 ? 1 : 2) + ' ha caricato il dato del bus.') + ' Eventuali variazioni successive sul bus lasciano invariate le uscite fino al prossimo fronte di salita.',
        { calc: 'R1 = ' + st.q[0] + ' · R2 = ' + st.q[1], esito: ['R1 = ' + st.q[0] + ' · R2 = ' + st.q[1], 'si'] });
      return { passi, esito: st.q[0] + ',' + st.q[1] };
    }
  },
  bilancio: {
    regola: [
      'Un registro conserva una parola di stato. Nel circuito studiato le celle campionano in parallelo l’uscita del multiplexer a ogni fronte di salita.',
      'Con Carica = 1 la parola acquisita proviene dal bus D. Con Carica = 0 proviene dall’uscita Q del registro stesso.'
    ],
    errori: [
      ['Confondere il dato sul bus con il valore memorizzato.', 'Il multiplexer può cambiare uscita fra due fronti di salita. Il registro acquisisce il dato al fronte, se sono rispettati i tempi di stabilità.'],
      ['Deducere che Carica valga 0 perché Q è rimasta invariata.', 'Se la parola sul bus coincide con quella memorizzata, anche con Carica = 1 si ottiene lo stesso valore.'],
      ['Attendersi il medesimo valore in due registri collegati allo stesso bus.', 'Ciascuno ha il proprio comando Carica, e conserva l’ultima parola caricata.']
    ],
    saFare: ['Distinguere un circuito combinatorio da uno sequenziale.', 'Prevedere il contenuto di un registro dopo un fronte, dato il comando Carica.', 'Spiegare come la retroazione consenta a un registro di conservare una parola.'],
    esercizi: [
      { d: 'Un registro contiene 9. A tre fronti di salita consecutivi il bus D porta 4, 6 e 2, e il comando Carica vale 0, 1 e 0. Che cosa contiene il registro dopo il terzo fronte?', segnaposto: 'Un numero', giuste: ['6', 'sei'],
        ok: 'Al primo fronte il registro riscrive 9, al secondo carica 6, al terzo riscrive 6.',
        diagnosi: [
          { se: ['2', 'due'], msg: 'Al terzo fronte Carica vale 0: il registro riscrive il proprio contenuto e ignora il bus.' },
          { se: ['9', 'nove'], msg: 'Al secondo fronte Carica vale 1, e il registro copia il bus, che porta 6.' },
          { se: ['4', 'quattro'], msg: 'Al primo fronte Carica vale 0, quindi il 4 sul bus è ignorato.' }
        ],
        altro: 'Per ogni fronte si annoti il dato sul bus soltanto se Carica vale 1. Negli altri casi si riporti la parola precedente.',
        indizi: ['Primo fronte, Carica = 0: il registro resta a 9.', 'Secondo fronte, Carica = 1: il registro copia il bus.', 'Terzo fronte, Carica = 0: il registro conserva il valore del secondo fronte.'],
        svolgimento: ['Dopo il primo fronte: 9.', 'Dopo il secondo fronte: 6.', 'Dopo il terzo fronte: 6.'] },
      { d: 'In un registro con il comando Carica, che cosa presenta il multiplexer all’ingresso del registro quando Carica vale 0?', guida: 'Si scelga la risposta.', o: [
        { t: 'L’uscita Q del registro stesso', ok: true, fb: 'Si tratta della retroazione: riscrivendo il proprio contenuto, il registro lo conserva.' },
        { t: 'Il dato sul bus D', fb: 'Il bus è selezionato quando Carica vale 1.' },
        { t: 'Una parola di tutti zeri', fb: 'Con una parola di zeri il registro sarebbe azzerato a ogni fronte e perderebbe il contenuto.' }] }
    ],
    sfida: ['cslez3_2_04_random_assembly', 'Caricamento e modifica di un registro a quattro bit']
  }
});
