'use strict';
SL.registra('3.1.1', {
  titolo: 'Dalla specifica booleana ai blocchi del percorso dati',
  obiettivo: 'Obiettivo: tradurre una specifica espressa a parole in un circuito di porte e verificare che due circuiti diversi calcolino la medesima funzione.',
  concetti: [['tabella', 'Dalla richiesta alla tabella'], ['porta', 'Tre coppie e una OR'], ['bilancio', 'Due circuiti, una funzione']],
  filigrana: ['porta', 'tabella', 'gate'],
  richiami: {
    carte: [
      { sim: 'porta', da: 'Dall’unità 1.5.1', t: 'AND e OR', d: 'La AND dà 1 soltanto quando entrambi gli ingressi valgono 1. La OR dà 1 quando almeno un ingresso vale 1.' },
      { sim: 'tabella', da: 'Dall’unità 1.5.2', t: 'La sintesi', d: 'Ogni riga con uscita 1 si riconosce con una AND, dopo aver negato gli ingressi che nella riga valgono 0. Se le righe sono più di una, una OR riunisce i risultati.' },
      { sim: 'alu', da: 'Dall’unità 1.5.5', t: 'Il riporto del sommatore', d: 'Il sommatore completo produce un riporto in uscita quando almeno due dei suoi tre ingressi valgono 1.' }
    ],
    domanda: { d: 'Quante righe ha la tabella di verità di una funzione con tre ingressi?', o: [
      { t: '8', ok: true, fb: 'Ogni ingresso raddoppia le combinazioni: 2 × 2 × 2 = 8.' },
      { t: '6', fb: 'A ciascuno dei due valori di A corrispondono quattro coppie di valori di B e C. In tutto sono otto righe.' },
      { t: '3', fb: 'Tre è il numero degli ingressi. Le righe sono le loro combinazioni, che sono 8.' }
    ] }
  },
  idea: {
    titolo: 'Dalle parole al circuito',
    termini: ['funzione di maggioranza', 'circuiti equivalenti', 'circuito combinatorio', 'percorso dati'],
    testo: [
      'Tre sensori sorvegliano lo stesso varco. Ciascuno trasmette 1 se rileva l’apertura e 0 altrimenti. Per evitare che una sola segnalazione errata faccia scattare l’allarme, la spia deve accendersi se e solo se almeno due sensori segnalano l’apertura.',
      'Questa specifica determina lo stato della spia per ciascuna delle otto combinazioni dei tre ingressi. Nella tabella, per esempio, la riga 101 accende la spia e la riga 100 la lascia spenta. L’uscita riproduce il bit più frequente fra i tre, secondo la [[funzione di maggioranza]].',
      { fig: 'celle', titolo: 'La maggioranza di tre bit', nota: 'Ogni terna indica, nell’ordine, A, B e C. Nella cella 1 significa spia accesa e 0 spia spenta.', celle: [
        { so: '000', v: '0' }, { so: '001', v: '0' }, { so: '010', v: '0' }, { so: '011', v: '1', st: 'on' }, { so: '100', v: '0' }, { so: '101', v: '1', st: 'on' }, { so: '110', v: '1', st: 'on' }, { so: '111', v: '1', st: 'on' }] },
      'Nella notazione della dispensa il punto indica AND, il segno + indica OR e la barra sopra una lettera indica NOT. Le righe 011, 101, 110 e 111 danno la formula Ā·B·C + A·B̄·C + A·B·C̄ + A·B·C. Ciascuno dei quattro termini riconosce una riga.',
      'Nelle righe 011 e 111 cambiano solo i valori di A. Per riconoscerle insieme basta verificare B·C. Abbinando anche 101 e 110, ciascuna con 111, si ottengono A·C e A·B. Si può usare 111 in tutte e tre le coppie perché ripetere un termine in una OR lascia invariato il risultato. La formula si riduce così ad A·B + A·C + B·C.',
      'La prima formula richiede quattro AND, tre NOT e una OR. Per la seconda bastano tre AND e una OR. Il conteggio presuppone che sia disponibile una porta con tutti gli ingressi necessari per ciascun termine e per la OR finale.',
      'Le due reti sono [[circuiti equivalenti]] perché le uscite coincidono in tutte le righe della tabella, anche se possono impiegare tempi diversi per stabilizzarsi. In un [[circuito combinatorio]], una volta assestati i segnali, l’uscita dipende soltanto dagli ingressi attuali. Per esempio, passando da 101 a 111 la spia resta accesa a regime.',
      'La stessa funzione di maggioranza determina il riporto del sommatore completo. Nel processore i circuiti combinatori, come i sommatori, lavorano insieme ai registri che conservano gli operandi e i risultati. Entrambi fanno parte del [[percorso dati]].'
    ]
  },
  esperimento: {
    faremo: [
      'Ogni sensore è collegato a due delle tre porte AND. La OR raccoglie le loro uscite e comanda la spia.',
      'Con A e C a 1 si può cambiare soltanto B e confrontare le righe 101 e 111. Conviene registrare separatamente il numero di AND con uscita 1 e lo stato della spia.'
    ],
    vedrai: [
      ['input', 'I sensori', 'A sinistra: i tre bit A, B e C.'],
      ['porta', 'Le coppie', 'Al centro: tre porte AND, una per coppia di sensori.'],
      ['output', 'La spia', 'A destra: la OR che riunisce le tre coppie e la spia.']
    ]
  },
  lab: {
    titolo: 'Tre sensori, una spia',
    scena: { w: 860, h: 300 },
    atti: ['I sensori', 'Le tre coppie', 'La OR', 'Il confronto'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'Sensore A', opzioni: [[0, '0'], [1, '1']], valore: 1 },
      { id: 'b', tipo: 'scelta', eti: 'Sensore B', opzioni: [[0, '0'], [1, '1']], valore: 0 },
      { id: 'c', tipo: 'scelta', eti: 'Sensore C', opzioni: [[0, '0'], [1, '1']], valore: 1 }
    ],
    nota: 'Le tre AND lavorano in parallelo. La simulazione le esamina una alla volta per mostrare il contributo di ciascuna coppia.',
    previsione: {
      domanda: (p) => 'I sensori valgono A = ' + p.a + ', B = ' + p.b + ' e C = ' + p.c + '. Quante delle tre porte AND, una per coppia di sensori, daranno 1?',
      opzioni: () => [0, 1, 2, 3]
    },
    confronto: (pred, esito) => {
      const motivo = esito === 3 ? 'Tutte e tre le AND ricevono due 1 e danno 1.' :
        esito === 1 ? 'I due sensori a 1 formano una sola coppia, quindi una sola AND dà 1.' : 'Al massimo un sensore segnala l’apertura, quindi nessuna AND dà 1.';
      return 'Previsione ' + pred + '. ' + motivo +
        (pred === 2 ? ' Se due coppie hanno entrambi gli ingressi a 1, tutti e tre i sensori valgono 1. Anche la terza AND dà 1.' : '');
    },
    costruisci(p) {
      const el = SL.el, passi = [], V = { A: p.a, B: p.b, C: p.c }, n = p.a + p.b + p.c;
      const COPPIE = [['A', 'B'], ['A', 'C'], ['B', 'C']], YS = { A: 50, B: 136, C: 222 }, YA = [42, 128, 214];
      const and = [null, null, null]; let or = null, accese = 0;
      const quadro = (o) => {
        const els = [el.nota('t1', 30, 0, 'SENSORI', 'mono'), el.nota('t2', 300, 0, 'UNA AND PER COPPIA', 'mono'), el.nota('t3', 600, 0, 'OR E SPIA', 'mono')];
        ['A', 'B', 'C'].forEach((k) => els.push(el.cella('s' + k, 40, YS[k], 70, 52, String(V[k]), o.coppia != null && COPPIE[o.coppia].includes(k) ? 'att' : V[k] ? 'on' : 'zero', { so: k })));
        COPPIE.forEach((c, k) => {
          c.forEach((s, j) => els.push(el.linea('w' + k + j, 110, YS[s] + 26, 300, YA[k] + 22 + j * 24, V[s] ? 'on' : '')));
          els.push(el.box('g' + k, 300, YA[k], 190, 68, c[0] + ' AND ' + c[1], and[k] == null ? '·' : String(and[k]), o.coppia === k ? 'att' : and[k] == null ? 'off' : and[k] ? 'on' : '', { cls: 'stretta' }));
          els.push(el.linea('v' + k, 490, YA[k] + 34, 600, 142 + k * 20, and[k] ? 'on' : ''));
        });
        els.push(el.box('or', 600, 120, 110, 84, 'OR', or == null ? '·' : String(or), o.or ? 'att' : or == null ? 'off' : or ? 'on' : '', { cls: 'stretta' }),
          el.linea('wo', 710, 162, 750, 162, or ? 'on' : ''),
          el.box('sp', 750, 120, 96, 84, 'spia', or == null ? '·' : or ? 'accesa' : 'spenta', o.fine ? 'att' : or == null ? 'off' : or ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Sensori a 1', String(n), 'a'], ['AND a 1 finora', and[0] == null ? '·' : String(accese)], ['Spia', or == null ? '·' : or ? 'accesa' : 'spenta', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Tre bit in ingresso', 'I sensori trasmettono A = ' + p.a + ', B = ' + p.b + ' e C = ' + p.c + '. ' + (n === 0 ? 'Nessuno segnala l’apertura.' : n === 1 ? 'Uno solo segnala l’apertura.' : n === 2 ? 'Due segnalano l’apertura.' : 'Tutti e tre segnalano l’apertura.') + ' La specifica richiede la spia accesa con almeno due segnalazioni.',
        { chiedi: { d: 'Secondo la specifica, con ' + n + (n === 1 ? ' sensore' : ' sensori') + ' a 1 la spia deve accendersi?', o: ['Sì', 'No'], g: n >= 2 ? 0 : 1, no: 'La spia si accende con almeno due sensori a 1. Qui il numero di segnalazioni è ' + n + '.' } });
      COPPIE.forEach((c, k) => {
        and[k] = V[c[0]] & V[c[1]]; if (and[k]) accese++;
        const succ = COPPIE[k + 1];
        P({ coppia: k }, 1, 'La coppia ' + c[0] + ', ' + c[1], 'La ' + (k === 0 ? 'prima' : k === 1 ? 'seconda' : 'terza') + ' AND riceve ' + c[0] + ' = ' + V[c[0]] + ' e ' + c[1] + ' = ' + V[c[1]] + '. ' + (and[k] ? 'I due ingressi valgono 1. Questa coppia basta ad accendere la spia.' : 'Almeno uno dei due vale 0, quindi la porta dà 0.'),
          { calc: V[c[0]] + ' AND ' + V[c[1]] + ' = ' + and[k], chiedi: succ ? { d: 'La prossima AND riceve ' + succ[0] + ' = ' + V[succ[0]] + ' e ' + succ[1] + ' = ' + V[succ[1]] + '. Quale valore dà?', o: ['0', '1'], g: V[succ[0]] & V[succ[1]], no: 'La AND dà 1 soltanto quando entrambi gli ingressi valgono 1.' } : { d: 'Le tre AND hanno dato ' + and.join(', ') + '. Quale valore darà la OR che le riunisce?', o: ['0', '1'], g: accese ? 1 : 0, no: 'La OR dà 1 quando almeno uno dei suoi ingressi vale 1.' } });
      });
      or = accese ? 1 : 0;
      P({ or: true }, 2, 'La OR riunisce le coppie', 'La OR riceve ' + and.join(', ') + '. ' + (or ? 'Almeno un ingresso vale 1, quindi l’uscita vale 1 e la spia si accende.' : 'Tutti gli ingressi valgono 0, quindi l’uscita vale 0 e la spia resta spenta.'), { calc: and.join(' OR ') + ' = ' + or });
      P({ fine: true }, 3, 'Il confronto con la tabella', 'Con ' + n + (n === 1 ? ' sensore' : ' sensori') + ' a 1 la specifica richiede la spia ' + (n >= 2 ? 'accesa' : 'spenta') + ', e il circuito la ' + (or ? 'accende' : 'lascia spenta') + '. Nella tabella la riga ' + p.a + p.b + p.c + ' ha uscita ' + or + '. Per verificare l’equivalenza con il circuito a otto porte occorre confrontare anche le altre sette righe.',
        { calc: 'A·B + A·C + B·C = ' + and.join(' OR ') + ' = ' + or, esito: [or ? 'spia accesa' : 'spia spenta', 'si'] });
      return { passi, esito: accese };
    }
  },
  bilancio: {
    regola: [
      'Una specifica si traduce elencando tutti i casi in una tabella di verità. La tabella fissa la funzione, e i circuiti capaci di realizzarla sono molti.',
      'La maggioranza di tre bit vale A·B + A·C + B·C. Due circuiti sono equivalenti quando hanno la medesima tabella di verità.'
    ],
    errori: [
      ['Dedurre la velocità dal solo numero di porte.', 'Contano i ritardi delle singole porte e il modo in cui sono collegate. Le tre AND delle coppie lavorano in parallelo.'],
      ['Giudicare equivalenti due circuiti sulla base di pochi casi.', 'Occorre esaminare tutte le righe. Con tre ingressi sono otto, e una sola riga diversa è sufficiente a distinguere due funzioni.'],
      ['Confondere «almeno due» con «esattamente due».', 'Con tre sensori a 1 la spia deve restare accesa, poiché la specifica richiede almeno due segnalazioni.']
    ],
    saFare: ['Tradurre una richiesta a parole in una tabella di verità.', 'Costruire la maggioranza di tre bit con tre AND e una OR.', 'Verificare l’equivalenza di due circuiti confrontando le tabelle.'],
    esercizi: [
      { d: 'Una seconda spia deve accendersi quando esattamente due sensori su tre valgono 1. In quante righe della tabella di verità la sua uscita vale 1?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'Le righe sono 011, 101 e 110. La riga 111 ha tre sensori a 1 e resta esclusa.',
        diagnosi: [
          { se: ['4', 'quattro'], msg: 'Quattro sono le righe con almeno due sensori a 1. In questo caso la riga 111 va esclusa, poiché i sensori a 1 sono tre.' },
          { se: ['2', 'due'], msg: 'Due è il numero di sensori richiesto. La domanda riguarda le righe della tabella che soddisfano la richiesta.' },
          { se: ['8', 'otto'], msg: 'Otto sono tutte le righe della tabella. Vanno contate soltanto quelle con due sensori a 1.' }
        ],
        altro: 'Si scrivano le otto combinazioni e si contino quelle che contengono due 1 e uno 0.',
        indizi: ['Le combinazioni di tre bit sono otto.', 'Si cercano quelle con due 1 e uno 0.', 'Lo 0 può occupare tre posizioni diverse.'],
        svolgimento: ['Combinazioni con due 1: 011, 101, 110.', 'La riga 111 ne contiene tre e va esclusa.', 'Righe con uscita 1: 3.'] },
      { d: 'Quale formula calcola la maggioranza dei tre bit A, B e C?', guida: 'Il prodotto AB indica A AND B. La formula deve dare 1 anche per 111.', o: [
        { t: 'AB OR AC OR BC', ok: true, fb: 'Ciascun prodotto verifica una delle tre coppie. La OR dà 1 quando almeno una coppia ha entrambi i bit a 1.' },
        { t: 'A AND B AND C', fb: 'Questa formula vale 1 soltanto quando tutti e tre i bit valgono 1. Alla maggioranza ne sono sufficienti due.' },
        { t: 'A OR B OR C', fb: 'Questa formula vale 1 già con un solo bit a 1.' },
        { t: 'A XOR B XOR C', fb: 'Questa formula vale 1 quando i bit a 1 sono in numero dispari, quindi anche con uno solo.' }] }
    ],
    sfida: ['cslez3_1_01_random_assembly', 'Funzioni booleane di uno o più ingressi']
  }
});
