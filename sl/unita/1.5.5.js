'use strict';
SL.registra('1.5.5', {
  titolo: 'Dalle porte all’aritmetica',
  obiettivo: 'Obiettivo: ricavare le espressioni del bit di somma e del riporto e collegare quattro sommatori completi per sommare due numeri senza segno.',
  concetti: [['alu', 'Sommatore'], ['porta', 'Porte'], ['pila', 'Riporto']],
  filigrana: ['alu', 'porta', 'pila'],
  richiami: {
    carte: [
      { sim: 'pila', da: 'Dall’unità 1.4.2', t: 'La somma di una colonna', d: 'Si sommano due bit e il riporto in arrivo. Il totale fornisce un bit che resta nella colonna e un riporto che passa a sinistra.' },
      { sim: 'porta', da: 'Dall’unità 1.5.1', t: 'XOR, AND, OR', d: 'La XOR vale 1 quando gli ingressi sono diversi, la AND quando valgono entrambi 1, la OR quando almeno uno vale 1.' },
      { sim: 'clock', da: 'Dall’unità 1.5.4', t: 'Il ritardo', d: 'Ogni porta risponde dopo un certo tempo. Il risultato è valido quando il percorso più lento si è assestato.' }
    ],
    domanda: { d: 'Prima di proseguire: in una colonna si sommano 1, 1 e un riporto in arrivo che vale 1. Che cosa si scrive?', o: [
      { t: '1, con riporto 1', ok: true, fb: 'Il totale è tre, che in binario si scrive 11.' },
      { t: '0, con riporto 1', fb: 'La risposta corrisponde al caso in cui il totale è due. In questo caso gli 1 sono tre.' },
      { t: '3', fb: 'Una colonna binaria contiene soltanto 0 oppure 1. Il tre si scrive 11: un bit resta e uno viene riportato.' }
    ] }
  },
  idea: {
    titolo: 'Una colonna, cinque porte',
    termini: ['sommatore completo', 'sommatore a propagazione di riporto'],
    testo: [
      'In una colonna si sommano due bit A e B e il riporto in arrivo C. Due funzioni booleane degli stessi tre ingressi calcolano il bit di somma S e il riporto uscente R. Il primo resta nella colonna, il secondo passa alla colonna di peso doppio.',
      'Il totale soddisfa quindi la relazione `A + B + C = 2 × R + S`. Per esempio, con A = B = C = 1 il totale è 3. In binario si scrive 11, perciò R e S valgono entrambi 1.',
      { fig: 'celle', titolo: 'Le due uscite contano gli ingressi a 1', nota: 'La cifra di sinistra è il riporto in uscita, quella di destra è il bit della somma.', celle: [
        { so: 'nessun 1', v: '00', gi: 'zero' }, { so: 'un 1', v: '01', st: 'on', gi: 'uno' }, { so: 'due 1', v: '10', st: 'amb', gi: 'due' }, { so: 'tre 1', v: '11', st: 'amb', gi: 'tre' }] },
      'Senza il riporto in arrivo bastano una XOR per la somma e una AND per il riporto. Questo circuito si chiama semisommatore. Per includere C, una prima XOR calcola `P = A XOR B` e una seconda calcola `S = P XOR C`. S vale 1 se uno o tre ingressi valgono 1.',
      'Il riporto R vale 1 quando almeno due ingressi valgono 1. Se A e B valgono entrambi 1, il riporto è certo. Se sono diversi, vale quanto C. Si ottiene `R = (A AND B) OR (C AND P)`. Riutilizzando P bastano in tutto due XOR, due AND e una OR. Questa è una realizzazione del [[sommatore completo]].',
      'Nel [[sommatore a propagazione di riporto]] ogni colonna ha un sommatore completo. La colonna 0, a destra, riceve un riporto iniziale pari a 0. Le altre ricevono il riporto della colonna di peso immediatamente inferiore.',
      'Con `1111 + 0001` la colonna 0 genera un riporto e tutte le altre lo trasmettono. Con `1111 + 1111` ogni colonna genera un riporto qualunque sia quello entrante. Il numero di riporti vale quattro in entrambi i casi. Solo nel primo il riporto finale dipende da tutta la catena. Il tempo di assestamento nel caso peggiore aumenta con il numero delle colonne.'
    ]
  },
  esperimento: {
    faremo: [
      'Due numeri di quattro bit sono sommati da quattro sommatori completi in serie. Si parte dalla colonna di destra e si segue il riporto verso sinistra.',
      'In ogni colonna i passaggi sono tre: la XOR dei due addendi, il bit della somma, il riporto che esce verso la colonna successiva.'
    ],
    vedrai: [
      ['bit', 'Gli addendi', 'In alto: i bit di A e di B, colonna per colonna. La colonna 0 è a destra.'],
      ['porta', 'La prima XOR', 'Al centro di ogni colonna: il risultato intermedio impiegato da entrambe le uscite.'],
      ['pila', 'I riporti', 'Sotto: a destra di ogni colonna il riporto che entra, a sinistra quello che esce.']
    ]
  },
  lab: {
    titolo: 'Quattro sommatori in serie',
    scena: { w: 860, h: 330 },
    atti: ['I due numeri', 'Colonna 0', 'Colonna 1', 'Colonna 2', 'Colonna 3', 'Il risultato'],
    nota: 'Si conta ogni colonna che produce un riporto di valore 1, compresa la colonna 3. La lunghezza della catena di propagazione dipende dagli addendi.',
    controlli: [
      { id: 'a', tipo: 'num', eti: 'A', min: 0, max: 15, salti: [1], valore: 11, pronti: [7, 11, 15] },
      { id: 'b', tipo: 'num', eti: 'B', min: 0, max: 15, salti: [1], valore: 6, pronti: [1, 6, 9] }
    ],
    previsione: {
      domanda: (p) => 'Si sommano ' + p.a + ' e ' + p.b + ', cioè ' + p.a.toString(2).padStart(4, '0') + ' e ' + p.b.toString(2).padStart(4, '0') + ', con quattro sommatori completi. Quanti di essi produrranno un riporto in uscita?',
      opzioni: () => [0, 1, 2, 3, 4]
    },
    confronto: (pred, esito) => 'Riporti previsti: ' + pred + '. Riporti prodotti: ' + esito + '. ' + (pred === esito ? 'Il conteggio conferma la previsione.' : 'Per ciascuna colonna si contino i bit a 1, incluso il riporto in arrivo. Con due o tre bit a 1 esce un riporto.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      const bit = (v, i) => (v >> i) & 1;
      const xc = (i) => 60 + (3 - i) * 196;
      const P1 = [null, null, null, null], S = [null, null, null, null], C = [0, null, null, null, null];   // C[i]: riporto che entra nella colonna i
      let prodotti = 0;
      const quadro = (o) => {
        o = o || {};
        const els = [];
        for (let i = 0; i < 4; i++) {
          const x = xc(i), qui = o.col === i;
          els.push(el.cella('a' + i, x + 22, 28, 58, 44, String(bit(p.a, i)), qui && o.f === 1 ? 'att' : bit(p.a, i) ? 'on' : 'zero', { piccola: true, so: 'A' + i }));
          els.push(el.cella('b' + i, x + 96, 28, 58, 44, String(bit(p.b, i)), qui && o.f === 1 ? 'att' : bit(p.b, i) ? 'on' : 'zero', { piccola: true, so: 'B' + i }));
          els.push(el.box('x' + i, x, 98, 176, 54, 'A XOR B', P1[i] === null ? '·' : String(P1[i]), qui && o.f === 1 ? 'att' : P1[i] === null ? 'off' : P1[i] ? 'on' : '', { cls: 'stretta' }));
          els.push(el.cella('e' + i, x + 112, 196, 54, 38, C[i] === null ? '·' : String(C[i]), qui && o.f === 2 ? 'att' : C[i] ? 'on' : C[i] === null ? 'off' : 'zero', { cls: 'minuta', so: 'entra' }));
          els.push(el.cella('u' + i, x + 10, 196, 54, 38, C[i + 1] === null ? '·' : String(C[i + 1]), qui && o.f === 3 ? 'att' : C[i + 1] ? 'on' : C[i + 1] === null ? 'off' : 'zero', { cls: 'minuta', so: 'esce' }));
          if (i < 3) els.push(el.linea('r' + i, x + 10, 215, x - 30, 215, C[i + 1] ? 'on' : ''));
          els.push(el.cella('s' + i, x + 59, 264, 58, 46, S[i] === null ? '·' : String(S[i]), qui && o.f === 2 ? 'att' : S[i] === null ? 'off' : S[i] ? 'on' : 'zero', { piccola: true, gi: null, so: 'S' + i }));
        }
        if (el.testo) {
          els.forEach((e) => { e.desc = false; });
          const v = (n) => n === null ? 'da calcolare' : n;
          for (let i = 0; i < 4; i++) els.push(el.testo('col' + i,
            'Colonna ' + i + (o.col === i ? ' in esame' : '') + '. A = ' + bit(p.a, i) + ', B = ' + bit(p.b, i) +
            '. Riporto in arrivo ' + v(C[i]) + '. A XOR B = ' + v(P1[i]) + '. Bit di somma ' + v(S[i]) + '. Riporto uscente ' + v(C[i + 1]) + '.'));
        }
        return els;
      };
      const hud = (i) => [['A + B', p.a + ' + ' + p.b, 'a'], ['Colonna', i == null ? '·' : i], ['Riporti prodotti', prodotti, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.col), els: quadro(o) }, extra));

      P({}, 0, 'Due numeri di quattro bit', 'A vale ' + p.a + ', in binario ' + p.a.toString(2).padStart(4, '0') + '. B vale ' + p.b + ', in binario ' + p.b.toString(2).padStart(4, '0') + '. A ogni colonna corrisponde un sommatore completo, e il primo a destra riceve un riporto in arrivo che vale 0.',
        { chiedi: { d: 'Nella colonna 0, A vale ' + bit(p.a, 0) + ' e B vale ' + bit(p.b, 0) + '. Quanto vale A XOR B?', o: ['0', '1'], g: bit(p.a, 0) ^ bit(p.b, 0), no: 'La XOR vale 1 quando i due ingressi sono diversi.' } });
      for (let i = 0; i < 4; i++) {
        const a = bit(p.a, i), b = bit(p.b, i), c = C[i], x = a ^ b, s = x ^ c, co = (a & b) | (c & x), uni = a + b + c;
        P1[i] = x;
        P({ col: i, f: 1 }, i + 1, 'Colonna ' + i + ': la XOR degli addendi', 'I bit degli addendi valgono ' + a + ' e ' + b + '. Sono ' + (x ? 'diversi' : 'uguali') + ', quindi la prima XOR dà ' + x + '.',
          { calc: a + ' XOR ' + b + ' = ' + x, chiedi: { d: 'La prima XOR ha dato ' + x + ' e il riporto in arrivo vale ' + c + '. Quanto vale il bit della somma?', o: ['0', '1'], g: s, no: 'Il bit della somma è la XOR fra il risultato della prima porta e il riporto in arrivo: vale 1 quando i due sono diversi.' } });
        S[i] = s;
        P({ col: i, f: 2 }, i + 1, 'Colonna ' + i + ': il bit della somma', 'La seconda XOR combina ' + x + ' con il riporto in arrivo ' + c + '. Il bit di somma vale ' + s + '. Il numero di ingressi a 1 è ' + uni + (s ? ', dispari.' : ', pari.'),
          { calc: x + ' XOR ' + c + ' = ' + s, chiedi: { d: 'In questa colonna la somma dei tre ingressi vale ' + uni + '. Il riporto uscente vale 1?', o: ['Sì', 'No'], g: co ? 0 : 1, no: 'Il riporto esce quando almeno due dei tre ingressi valgono 1.' } });
        C[i + 1] = co; if (co) prodotti++;
        P({ col: i, f: 3 }, i + 1, 'Colonna ' + i + ': il riporto in uscita', (co
          ? (a & b ? 'I due addendi valgono entrambi 1, e ciò è sufficiente a produrre un riporto.' : 'Gli addendi sono diversi e il riporto in arrivo vale 1: gli ingressi a 1 sono due, ed esce quindi un riporto.')
          : 'Gli ingressi a 1 sono meno di due, e nessun riporto esce.') + (i < 3 ? ' Il valore ' + co + ' passa al sommatore della colonna ' + (i + 1) + '.' : ' Il riporto finale vale ' + co + '.'),
          { calc: '(' + a + ' AND ' + b + ') OR (' + c + ' AND ' + x + ') = ' + co });
      }
      const tot = p.a + p.b;
      const binario = String(C[4]) + S.slice().reverse().join('');
      P({}, 5, 'Il risultato', 'Il riporto finale vale ' + C[4] + '. Anteposto ai quattro bit di somma forma ' + binario +
        ', cioè ' + tot + ' in base dieci. ' + (C[4] ? 'Il risultato richiede cinque bit.' : 'Il risultato rientra in quattro bit.'),
        { calc: p.a + ' + ' + p.b + ' = ' + tot + ' (in binario ' + binario + ')' });
      return { passi, esito: prodotti };
    }
  },
  bilancio: {
    regola: [
      'Un sommatore completo riceve due bit e un riporto. Il bit della somma è la XOR dei tre ingressi. Il riporto esce quando almeno due ingressi valgono 1.',
      'Disponendo in serie un sommatore per colonna, con il riporto di ciascuno collegato al successivo, si sommano numeri di qualunque larghezza.'
    ],
    errori: [
      ['Trascurare il riporto in arrivo.', 'Ogni colonna ha tre ingressi. Il riporto in arrivo ha lo stesso peso dei due bit della colonna.'],
      ['Confondere il numero di riporti con la lunghezza della propagazione.', 'Con due addendi a 1 nella colonna, il riporto uscente vale 1 anche se quello entrante è 0.'],
      ['Scambiare le due uscite.', 'Il bit della somma resta nella colonna e ne ha il peso. Il riporto ha peso doppio e appartiene alla colonna successiva.']
    ],
    saFare: ['Calcolare le due uscite di un sommatore completo.', 'Indicare quali porte producono il bit della somma e quali il riporto.', 'Seguire il riporto lungo una serie di sommatori.'],
    esercizi: [
      { d: 'Un sommatore completo riceve A = 1, B = 0 e un riporto in arrivo che vale 1. Quali sono le sue uscite?', guida: 'Si scelga la risposta.', o: [
        { t: 'Bit di somma 1, riporto 0', fb: 'Gli ingressi a 1 sono due. Il totale è due, che in binario si scrive 10.' },
        { t: 'Bit di somma 0, riporto 1', ok: true, fb: 'Due ingressi a 1: il totale è due, cioè 10. Il bit della somma è 0 e il riporto è 1.' },
        { t: 'Bit di somma 1, riporto 1', fb: 'Le uscite indicate corrispondono a tre ingressi a 1. In questo caso B vale 0.' }] },
      { d: 'Quattro sommatori in serie calcolano 1111 + 0001 con riporto iniziale 0. Quanti forniscono un riporto uscente di valore 1?', segnaposto: 'Un numero da 0 a 4', giuste: ['4', 'quattro'],
        ok: 'Il riporto si origina nella colonna 0 e attraversa tutte le altre, poiché in ciascuna incontra un 1.',
        diagnosi: [
          { se: ['1', 'uno'], msg: 'Il riporto della colonna 0 entra nella colonna 1, dove incontra un altro 1. Il riporto va seguito fino all’ultima colonna.' },
          { se: ['0', 'zero'], msg: 'Nella colonna 0 si sommano 1 e 1: il totale è due, e un riporto esce.' },
          { se: ['3', 'tre'], msg: 'Anche l’ultima colonna riceve un riporto e contiene un 1. Il riporto esce dalla serie.' }
        ],
        altro: 'Il numero è diverso. Si parta dalla colonna di destra e si porti il riporto alla colonna successiva, una alla volta.',
        indizi: ['Colonna 0: 1 + 1 dà due, esce un riporto.', 'Colonna 1: 1 + 0 più il riporto dà due, esce un riporto.', 'Le colonne 2 e 3 si comportano come la colonna 1.'],
        svolgimento: ['Colonna 0: 1 + 1 = 10, riporto 1.', 'Colonne 1, 2 e 3: 1 + 0 + 1 = 10, riporto 1 in ciascuna.', 'I riporti prodotti sono 4, e il risultato è 10000, cioè sedici.'] }
    ]
  }
});
