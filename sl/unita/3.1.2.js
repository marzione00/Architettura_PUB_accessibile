'use strict';
SL.registra('3.1.2', {
  titolo: 'Selezionare un ingresso con un multiplexer',
  obiettivo: 'Obiettivo: ricavare dal comando l’ingresso selezionato e costruire un multiplexer a quattro ingressi con tre selettori a due ingressi.',
  concetti: [['mux', 'La scelta fra dati già disponibili'], ['bit', 'Due bit di comando'], ['bus', 'Parole trasferite per intero']],
  filigrana: ['mux', 'bus', 'bit'],
  richiami: {
    carte: [
      { sim: 'bit', da: 'Dall’unità 1.2.2', t: 'Pesi e combinazioni', d: 'Con n bit si formano 2ⁿ combinazioni. In un numero di due bit la cifra di sinistra pesa 2 e quella di destra pesa 1.' },
      { sim: 'byte', da: 'Dall’unità 1.5.3', t: 'La AND con una maschera', d: 'Dove la maschera vale 1 la AND conserva l’altro bit. Dove vale 0 produce 0.' },
      { sim: 'gate', da: 'Dall’unità 3.1.1', t: 'Circuiti combinatori', d: 'Una volta assestati i segnali, gli ingressi attuali determinano le uscite.' }
    ],
    domanda: { d: 'Quanti bit di comando occorrono come minimo per distinguere quattro ingressi?', o: [
      { t: '2', ok: true, fb: 'Due bit formano quattro combinazioni: 00, 01, 10 e 11.' },
      { t: '4', fb: 'Quattro bit distinguerebbero sedici ingressi. Per quattro ne sono sufficienti due.' },
      { t: '1', fb: 'Un solo bit distingue due ingressi.' }
    ] }
  },
  idea: {
    titolo: 'Una selezione comandata',
    termini: ['multiplexer', 'segnale di selezione', 'bus'],
    testo: [
      'Il secondo operando di una somma può provenire da un registro oppure essere scritto nell’istruzione. Per usare lo stesso sommatore nei due casi occorre scegliere quale dei due valori portare al suo ingresso.',
      'Il [[multiplexer]], abbreviato MUX, riceve i dati su ingressi distinti. Un comando, il [[segnale di selezione]], indica quale dato trasferire all’uscita. Dopo il tempo di propagazione l’uscita riproduce il valore presente sull’ingresso scelto.',
      'Con due dati I0 e I1 di un bit basta un comando S di un bit. Una NOT fornisce S̄. Due AND calcolano S̄·I0 e S·I1 e una OR li riunisce. La formula (NOT S AND I0) OR (S AND I1) dà I0 per S = 0 e I1 per S = 1.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Un multiplexer a due ingressi, con S = 0', nota: 'Entrambi i dati valgono 1. S vale 0, quindi la AND superiore lascia passare I0 e quella inferiore dà 0. La OR restituisce 1.', els: [
        SL.el.cella('i0', 20, 27, 70, 46, '1', 'on', { piccola: true, so: 'I0' }), SL.el.cella('i1', 20, 98, 70, 46, '1', 'on', { piccola: true, so: 'I1' }),
        SL.el.linea('a', 90, 50, 220, 50, 'on'), SL.el.linea('b', 90, 121, 220, 121, 'on'),
        SL.el.box('g0', 220, 12, 190, 60, 'NOT S AND I0', '1', 'on', { cls: 'stretta' }), SL.el.box('g1', 220, 88, 190, 60, 'S AND I1', '0', '', { cls: 'stretta' }),
        SL.el.linea('c', 410, 42, 490, 70, 'on'), SL.el.linea('d', 410, 118, 490, 90, ''),
        SL.el.box('or', 490, 46, 100, 66, 'OR', '1', 'on', { cls: 'stretta' }), SL.el.linea('e', 590, 79, 630, 79, 'on'),
        SL.el.cella('u', 630, 56, 70, 46, '1', 'att', { piccola: true, so: 'uscita' })
      ] },
      'Con quattro ingressi si usano due bit. Qui il comando si scrive S1 S0. S1 pesa 2 e S0 pesa 1, quindi l’indice scelto è 2 × S1 + S0. Nella tabella a p. 241 della dispensa le colonne si chiamano S0 e S1 da sinistra a destra. In entrambe le notazioni il bit di sinistra ha peso 2 e il comando 10 sceglie il terzo ingresso, di indice 2.',
      'Al primo livello due selettori lavorano in parallelo. S0 sceglie fra I0 e I1 e, nello stesso tempo, fra I2 e I3. Al secondo livello S1 sceglie fra i risultati delle due coppie. Per il comando 10 il primo livello fornisce I0 e I2, il secondo restituisce I2.',
      'Nel laboratorio ogni linea dati rappresenta un [[bus]] di quattro fili. Ciascun selettore di parole contiene quattro selettori da un bit, tutti con lo stesso comando. L’intero circuito richiede quindi dodici selettori a due ingressi da un bit. I due bit di comando bastano per qualunque larghezza della parola.'
    ]
  },
  esperimento: {
    faremo: [
      'Il comando iniziale 10 sceglie I2. Passando a 11 cambia soltanto S0. Si possono seguire le due uscite del primo livello e verificare quale raggiunge il secondo.',
      'Nella seconda serie di dati I0 e I1 valgono entrambi 9. Il confronto fra 00 e 01 mostra come possa cambiare l’ingresso selezionato lasciando invariato il dato in uscita.'
    ],
    vedrai: [
      ['input', 'Gli ingressi', 'A sinistra: le quattro parole, da I0 a I3.'],
      ['mux', 'I due livelli', 'Al centro: due multiplexer comandati da S0, poi uno comandato da S1.'],
      ['output', 'L’uscita', 'A destra: la parola scelta, in decimale e in binario.']
    ]
  },
  lab: {
    titolo: 'Quattro parole, una sola uscita',
    scena: { w: 860, h: 352 },
    atti: ['Il comando', 'Il primo livello', 'Il secondo livello', 'La parola in uscita'],
    controlli: [
      { id: 's', tipo: 'scelta', eti: 'Comando, S1 S0', opzioni: [[0, '00'], [1, '01'], [2, '10'], [3, '11']], valore: 2 },
      { id: 'dati', tipo: 'scelta', eti: 'Parole in ingresso', opzioni: [['a', '3, 8, 5, 13'], ['b', '9, 9, 4, 0']], valore: 'a' }
    ],
    nota: 'Le linee dei dati portano quattro bit ciascuna. I collegamenti evidenziati indicano le parole selezionate, anche quando valgono zero.',
    previsione: {
      domanda: (p) => 'Gli ingressi I0, I1, I2 e I3 portano ' + SL.unita312.DATI[p.dati].join(', ') + '. Il comando vale S1 S0 = ' + SL.unita312.B2(p.s) + '. Quale valore giunge in uscita?',
      opzioni: (p) => Array.from(new Set(SL.unita312.DATI[p.dati])).sort((a, b) => a - b)
    },
    confronto: (pred, esito, p) => 'Previsione ' + pred + '. Il comando ' + SL.unita312.B2(p.s) + ' sceglie I' + p.s + ', che porta ' + esito + '.' +
      (p.dati === 'b' && p.s < 2 ? ' Con questi dati anche l’altro ingresso della prima coppia vale 9.' : ''),
    costruisci(p) {
      const el = SL.el, U = SL.unita312, I = U.DATI[p.dati], s = p.s, s1 = s >> 1, s0 = s & 1, passi = [];
      const B4 = (v) => v.toString(2).padStart(4, '0'), YI = [34, 104, 174, 244];
      const st = { m: [null, null], u: null };
      const quadro = (o) => {
        const els = [el.nota('t1', 30, 0, 'INGRESSI', 'mono'), el.nota('t2', 300, 0, 'PRIMO LIVELLO · S0 = ' + s0, 'mono'), el.nota('t3', 548, 0, 'SECONDO LIVELLO · S1 = ' + s1, 'mono')];
        I.forEach((v, k) => {
          const scelto = st.m[k >> 1] != null && (k & 1) === s0;
          els.push(el.cella('i' + k, 40, YI[k] + 12, 70, 46, String(v), o.liv === 1 && o.coppia === (k >> 1) && scelto ? 'att' : scelto ? 'on' : '', { piccola: true, so: 'I' + k }),
            el.nota('b' + k, 122, YI[k] + 26, B4(v), 'mono minuta'),
            el.linea('w' + k, 170, YI[k] + 35, 300, YI[k >> 1 << 1] + 52 + (k & 1) * 36, scelto ? 'on' : ''));
        });
        [0, 1].forEach((j) => {
          els.push(el.box('m' + j, 300, YI[j * 2] + 36, 170, 70, 'MUX · I' + (j * 2) + ' o I' + (j * 2 + 1), st.m[j] == null ? '·' : String(st.m[j]), o.liv === 1 && o.coppia === j ? 'att' : st.m[j] == null ? 'off' : 'on', { cls: 'stretta' }),
            el.linea('v' + j, 470, YI[j * 2] + 71, 560, 150 + j * 44, st.u != null && j === s1 ? 'on' : ''));
        });
        els.push(el.box('m2', 560, 128, 150, 90, 'MUX finale', st.u == null ? '·' : String(st.u), o.liv === 2 ? 'att' : st.u == null ? 'off' : 'on', { cls: 'stretta' }),
          el.linea('wu', 710, 173, 750, 173, st.u != null ? 'on' : ''),
          el.box('u', 750, 128, 96, 90, 'uscita', st.u == null ? '·' : String(st.u), o.fine ? 'att' : st.u == null ? 'off' : 'on', { cls: 'stretta' }),
          el.nota('ub', 760, 228, st.u == null ? '' : B4(st.u), 'mono minuta', o.fine ? 'att' : ''));
        if (el.testo) {
          els.forEach(e => { e.desc = false; });
          els.push(el.testo('dati', 'Ingressi di quattro bit. ' + I.map((v, k) => 'I' + k + ' vale ' + v + ' (' + B4(v) + ')').join(', ') + '.'),
            el.testo('comando', 'Al primo livello S0 vale ' + s0 + '. Al secondo S1 vale ' + s1 + '.'));
          st.m.forEach((v, j) => {
            if (v != null) els.push(el.testo('coppia' + j, 'Fra I' + (2 * j) + ' e I' + (2 * j + 1) + ' passa I' + (2 * j + s0) + ', di valore ' + v + '.'));
          });
          if (st.u != null) els.push(el.testo('risultato', 'Il MUX finale sceglie la ' + (s1 ? 'seconda' : 'prima') + ' coppia. Uscita I' + s + ', ' + st.u + ' (' + B4(st.u) + ').'));
        }
        return els;
      };
      const hud = () => [['Comando', 'S1 S0 = ' + U.B2(s), 'a'], ['Primo livello', (st.m[0] == null ? '·' : st.m[0]) + ' e ' + (st.m[1] == null ? '·' : st.m[1])], ['Uscita', st.u == null ? '·' : String(st.u), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Due bit di comando', 'Agli ingressi giungono le parole ' + I.join(', ') + ', ciascuna su quattro fili. Il comando vale ' + U.B2(s) + ': il bit di sinistra è S1 = ' + s1 + ', quello di destra è S0 = ' + s0 + '. I due bit esprimono il numero 2 × ' + s1 + ' + ' + s0 + ' = ' + s + '.',
        { calc: '2 × ' + s1 + ' + ' + s0 + ' = ' + s, chiedi: { d: 'Il primo livello è comandato da S0, che vale ' + s0 + '. Nella coppia I0, I1 quale ingresso passa?', o: ['I0', 'I1'], g: s0, no: 'Con S0 = 0 passa il primo membro della coppia, con S0 = 1 il secondo.' } });
      st.m[0] = I[s0];
      P({ liv: 1, coppia: 0 }, 1, 'La prima coppia', 'Il primo multiplexer riceve I0 = ' + I[0] + ' e I1 = ' + I[1] + '. Con S0 = ' + s0 + ' lascia passare I' + s0 + ', cioè ' + I[s0] + '.' + (I[0] === I[1] ? ' I due ingressi portano il medesimo valore, e l’uscita sarebbe identica invertendo il solo bit S0.' : ''), { calc: 'S0 = ' + s0 + ' → I' + s0 + ' = ' + I[s0] });
      st.m[1] = I[2 + s0];
      P({ liv: 1, coppia: 1 }, 1, 'La seconda coppia', 'Il secondo multiplexer riceve I2 = ' + I[2] + ' e I3 = ' + I[3] + '. Anche qui S0 vale ' + s0 + '. Passa I' + (2 + s0) + ', cioè ' + I[2 + s0] + '. Le uscite dei due selettori alimentano il livello successivo.',
        { calc: 'S0 = ' + s0 + ' → I' + (2 + s0) + ' = ' + I[2 + s0], chiedi: { d: 'Al secondo livello giungono ' + st.m[0] + ' e ' + st.m[1] + ', e il comando è S1, che vale ' + s1 + '. Quale delle due parole passa?', o: [String(st.m[0]), String(st.m[1])], g: s1, no: 'Con S1 = 0 passa la parola della prima coppia, con S1 = 1 quella della seconda.' } });
      st.u = st.m[s1];
      P({ liv: 2 }, 2, 'La scelta fra le due coppie', 'Il multiplexer finale riceve ' + st.m[0] + ' dalla prima coppia e ' + st.m[1] + ' dalla seconda. Con S1 = ' + s1 + ' lascia passare ' + (s1 ? 'la seconda' : 'la prima') + ': in uscita giunge ' + st.u + '.', { calc: 'S1 = ' + s1 + ' → ' + st.u });
      P({ fine: true }, 3, 'Una parola intera', 'Il comando ' + U.B2(s) + ' seleziona I' + s + '. In uscita si leggono i quattro bit ' + B4(st.u) + ', cioè ' + st.u + ' in decimale. Su ogni filo passa il bit della stessa posizione di I' + s + '. Le altre parole restano presenti agli ingressi.',
        { calc: 'I' + s + ' = ' + st.u + ' = ' + B4(st.u), esito: ['uscita = ' + st.u, 'si'] });
      return { passi, esito: st.u };
    }
  },
  bilancio: {
    regola: [
      'Con n bit di comando un multiplexer può scegliere fra 2ⁿ ingressi. L’indice del primo ingresso è 0. Per N ingressi il numero minimo di bit è il più piccolo intero n per cui 2ⁿ ≥ N.',
      'Un multiplexer di grandi dimensioni si costruisce a livelli, con multiplexer a due ingressi. Per le parole di più bit si affianca un multiplexer per filo, tutti con il medesimo comando.'
    ],
    errori: [
      ['Leggere il comando in ordine inverso.', 'In S1 S0 = 10 il bit di sinistra pesa 2, quindi l’ingresso scelto è I2. A I1 corrisponde il comando 01.'],
      ['Ritenere che gli ingressi scartati siano disattivati.', 'Tutti gli ingressi restano presenti sui rispettivi fili. Il multiplexer ne copia uno e ignora gli altri.'],
      ['Assegnare un comando diverso a ogni bit della parola.', 'I bit di una parola devono seguire il medesimo percorso. Con comandi diversi in uscita giungerebbe una combinazione di bit appartenenti a parole diverse.']
    ],
    saFare: ['Individuare l’ingresso che il multiplexer copia in uscita.', 'Calcolare quanti bit di comando occorrono per un dato numero di ingressi.', 'Descrivere un multiplexer a quattro ingressi come tre selettori su due livelli.'],
    esercizi: [
      { d: 'Un multiplexer a quattro ingressi riceve I0 = 6, I1 = 9, I2 = 12 e I3 = 7. Il comando vale S1 S0 = 01. Quale valore si presenta in uscita?', segnaposto: 'Un numero', giuste: ['9', 'nove'],
        ok: 'Il comando 01 indica l’ingresso di indice 1. Su I1 è presente il valore 9.',
        diagnosi: [
          { se: ['12', 'dodici'], msg: 'Il valore 12 si trova su I2, selezionato da 10. In S1 S0 = 01 il bit di sinistra, che pesa 2, vale 0.' },
          { se: ['6', 'sei'], msg: 'I0 corrisponde al comando 00. In questo caso il bit S0 vale 1.' },
          { se: ['7', 'sette'], msg: 'I3 corrisponde al comando 11. In questo caso il bit S1 vale 0.' },
          { se: ['1', 'uno'], msg: '1 è l’indice dell’ingresso scelto. La domanda chiede il dato presente su I1.' }
        ],
        altro: 'Si calcoli 2 × S1 + S0 e si prenda l’ingresso con quel numero.',
        indizi: ['S1 = 0 e S0 = 1.', '2 × 0 + 1 = 1.', 'L’uscita riproduce l’ingresso I1.'],
        svolgimento: ['Comando: S1 = 0, S0 = 1.', 'Posizione: 2 × 0 + 1 = 1.', 'Uscita: I1 = 9.'] },
      { d: 'Un multiplexer deve scegliere fra 16 ingressi. Qual è il numero minimo di bit di comando?', segnaposto: 'Un numero', giuste: ['4', 'quattro'],
        ok: 'Quattro bit formano 2⁴ = 16 combinazioni, una per ingresso.',
        diagnosi: [
          { se: ['16', 'sedici'], msg: 'Sedici è il numero degli ingressi. Ogni bit di comando in più raddoppia gli ingressi distinguibili.' },
          { se: ['8', 'otto'], msg: 'Con otto bit di comando gli ingressi distinguibili sarebbero 256.' },
          { se: ['3', 'tre'], msg: 'Tre bit formano otto combinazioni, e sono sufficienti per otto ingressi.' }
        ],
        altro: 'Si cerchi l’esponente n per cui 2ⁿ vale 16.',
        indizi: ['Con n bit le combinazioni sono 2ⁿ.', '2, 4, 8, 16.', 'Sedici è la quarta potenza di 2.'],
        svolgimento: ['Combinazioni necessarie: 16.', '2⁴ = 16.', 'Bit di comando: 4.'] }
    ],
    sfida: ['cslez3_1_02_random_assembly', 'Selezione dei dati con multiplexer']
  }
});
SL.unita312 = { DATI: { a: [3, 8, 5, 13], b: [9, 9, 4, 0] }, B2: (s) => s.toString(2).padStart(2, '0') };
