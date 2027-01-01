'use strict';
SL.registra('1.5.1', {
  titolo: 'Funzioni booleane e porte elementari',
  obiettivo: 'Obiettivo: indicare che cosa calcolano le porte AND, OR, NOT e XOR, compilare la tabella di verità di una porta e seguire un segnale attraverso due porte in cascata.',
  concetti: [['porta', 'Porta logica'], ['tabella', 'Tabella di verità'], ['bit', 'Bit']],
  filigrana: ['porta', 'tabella', 'bit'],
  richiami: {
    carte: [
      { sim: 'bit', da: 'Dall’unità 1.2.1', t: 'Il bit', d: 'Un bit vale 0 oppure 1. Nei circuiti del capitolo le due fasce di tensione, bassa e alta, rappresentano questi valori.' },
      { sim: 'bit', da: 'Dall’unità 1.2.1', t: 'Le combinazioni', d: 'Con due bit le combinazioni sono quattro: 00, 01, 10 e 11. Ogni bit aggiunto le raddoppia.' },
      { sim: 'cpu', da: 'Dall’unità 0.1', t: 'Il processore', d: 'È la parte del calcolatore che esegue le operazioni. Il capitolo ne esamina i componenti elementari.' }
    ],
    domanda: { d: 'Prima di proseguire: quante combinazioni diverse possono assumere tre bit?', o: [
      { t: '6', fb: 'Le combinazioni si raddoppiano a ogni bit: 2, 4, 8. Il terzo bit raddoppia le quattro combinazioni dei primi due.' },
      { t: '8', ok: true, fb: 'Due per due per due: da 000 a 111.' },
      { t: '3', fb: 'Tre è il numero dei bit. Ciascuno raddoppia le combinazioni del gruppo.' }
    ] }
  },
  idea: {
    titolo: 'Dai segnali di ingresso all’uscita',
    termini: ['funzione booleana', 'and', 'or', 'not', 'porta logica', 'xor', 'tabella di verità'],
    testo: [
      'Due tasti A e B possono essere premuti insieme. A ciascuno corrisponde un bit che vale 1 quando il tasto è premuto. Una spia si accende se entrambi i tasti sono premuti, una seconda se ne è premuto almeno uno. Per ogni spia una [[funzione booleana]] associa alla coppia di bit un solo bit di uscita, 1 per la spia accesa e 0 per la spia spenta.',
      'La prima spia segue la regola della [[and|AND]], la seconda quella della [[or|OR]]. Se si preme soltanto A, le uscite valgono rispettivamente 0 e 1. Se si premono entrambi i tasti, le due spie si accendono. Una terza funzione, la [[not|NOT]], riceve un solo bit e lo inverte. Applicata ad A, vale 1 quando il tasto è rilasciato.',
      'Una [[porta logica]] è un circuito che realizza una funzione booleana elementare. Ogni filo di ingresso porta una tensione che rappresenta un bit. A ingressi stabili, dopo il tempo necessario al circuito per reagire, la tensione in uscita rappresenta il risultato.',
      'Per segnalare la pressione di un solo tasto si usa la [[xor|XOR]]. A differenza della OR, la XOR dà 0 anche quando entrambi gli ingressi valgono 1. Altre due porte, NAND e NOR, invertono rispettivamente il risultato della AND e della OR.',
      'La [[tabella di verità]] elenca tutte le combinazioni degli ingressi con la rispettiva uscita. La NOT ha due righe. Le porte a due ingressi ne hanno quattro, che per convenzione seguono l’ordine binario 00, 01, 10, 11.',
      { fig: 'celle', titolo: 'La tabella di verità della porta AND', nota: 'Sopra ogni casella i due ingressi, all’interno l’uscita. La AND vale 1 in una sola riga.', celle: [
        { so: 'A=0 B=0', v: '0' }, { so: 'A=0 B=1', v: '0' }, { so: 'A=1 B=0', v: '0' }, { so: 'A=1 B=1', v: '1', st: 'on' }] },
      'In una cascata, l’uscita M della prima porta entra nella seconda. Con due XOR si ottengono `M = A XOR B` e `Y = M XOR C`. Per A, B e C tutti a 1 la prima porta dà 0 e la seconda dà 1. La cascata indica se il numero di ingressi a 1 è dispari. Su tre ingressi questo accade sia con un solo 1 sia con tre.'
    ]
  },
  esperimento: {
    faremo: [
      'Scelta una porta, se ne compila la tabella di verità una riga alla volta. Per ogni riga si applicano gli ingressi e si osserva l’uscita.',
      'La seconda porta, se presente, combina il valore intermedio M con un nuovo ingresso C. Questo ingresso raddoppia il numero di righe.'
    ],
    vedrai: [
      ['porta', 'Il circuito', 'A sinistra: gli ingressi, le porte e l’uscita. Un filo che porta 1 è acceso.'],
      ['tabella', 'La tabella', 'A destra: una riga per ogni combinazione degli ingressi, compilata progressivamente.'],
      ['bit', 'Il valore intermedio', 'Con due porte, il filo M porta l’uscita della prima all’ingresso della seconda.']
    ]
  },
  lab: {
    titolo: 'Compilazione di una tabella di verità',
    scena: { w: 860, h: 312 },
    atti: ['Il circuito', 'Le righe della tabella', 'Il conteggio'],
    nota: 'Ogni ingresso indipendente raddoppia le righe. Il segnale M dipende dalla prima porta e si calcola in ciascuna riga.',
    controlli: [
      { id: 'g1', tipo: 'scelta', eti: 'Prima porta', opzioni: ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'NOT'], valore: 'XOR' },
      { id: 'g2', tipo: 'scelta', eti: 'Seconda porta', opzioni: [['no', 'Nessuna'], ['AND', 'AND'], ['OR', 'OR'], ['XOR', 'XOR']], valore: 'no' }
    ],
    previsione: {
      domanda: (p) => 'La porta ' + p.g1 + (p.g2 === 'no' ? ' lavora da sola.' : ' alimenta una porta ' + p.g2 + '.') + ' La tabella ha ' + ((p.g1 === 'NOT' ? 2 : 4) * (p.g2 === 'no' ? 1 : 2)) + ' righe. In quante l’uscita vale 1?',
      opzioni: (p) => Array.from({ length: 1 + (p.g1 === 'NOT' ? 2 : 4) * (p.g2 === 'no' ? 1 : 2) }, (_, n) => n)
    },
    confronto: (pred, esito, p) => 'Righe previste con uscita 1: ' + pred + '. Righe trovate: ' + esito + '. ' + (pred === esito ? 'Il conteggio conferma la previsione.' : p.g2 === 'no' ? 'Si applichi la regola della porta ' + p.g1 + ' a ciascuna combinazione.' : 'Per ciascuna riga si calcoli M prima di applicare la porta ' + p.g2 + '.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      const G = { NOT: (a) => 1 - a, AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b) };
      const REGOLA = { NOT: 'inverte A', AND: 'vale 1 soltanto quando entrambi gli ingressi valgono 1', OR: 'vale 1 quando almeno un ingresso vale 1', XOR: 'vale 1 quando i due ingressi sono diversi', NAND: 'vale 0 soltanto quando entrambi gli ingressi valgono 1', NOR: 'vale 1 soltanto quando entrambi gli ingressi valgono 0' };
      const due = p.g2 !== 'no', singola = p.g1 === 'NOT', N = (singola ? 2 : 4) * (due ? 2 : 1);
      const riga = (r) => {
        const ingressi = due ? r >> 1 : r;
        const a = singola ? ingressi : ingressi >> 1, b = ingressi & 1, c = r & 1;
        const m = G[p.g1](a, b);
        return { a, b, c, m, y: due ? G[p.g2](m, c) : m };
      };
      const dati = (q) => 'A = ' + q.a + (singola ? '' : ', B = ' + q.b);
      const calcolo = (q) => (singola ? 'NOT ' + q.a : q.a + ' ' + p.g1 + ' ' + q.b) + ' = ' + q.m;
      const tab = Array.from({ length: N }, () => ({ m: null, y: null }));
      const COL = (singola ? ['A'] : ['A', 'B']).concat(due ? ['C', 'M', 'Y'] : ['Y']);
      const quadro = (o) => {
        o = o || {};
        const v = o.r == null ? null : riga(o.r), acc = (x) => (x ? 'on' : '');
        const els = [
          el.box('ia', 40, 30, 84, 48, 'A', v ? String(v.a) : '·', v ? (v.a ? 'on' : 'zero') : '', { cls: 'stretta' }),
          el.box('g1', 200, 52, 140, 66, 'porta 1', p.g1, o.porta === 1 ? 'att' : '', { sim: 'porta', riga: true }),
          el.linea('la', 124, 54, 200, singola ? 85 : 72, v && v.a ? 'on' : '')
        ];
        if (!singola) els.push(el.box('ib', 40, 100, 84, 48, 'B', v ? String(v.b) : '·', v ? (v.b ? 'on' : 'zero') : '', { cls: 'stretta' }),
          el.linea('lb', 124, 124, 200, 98, v && v.b ? 'on' : ''));
        if (!due) {
          els.push(el.box('y', 420, 60, 96, 50, 'Y', o.y != null ? String(o.y) : '·', o.y != null ? (o.y ? 'on' : 'zero') : '', { cls: 'stretta' }), el.linea('ly', 340, 85, 420, 85, o.y ? 'on' : ''));
        } else {
          els.push(el.box('ic', 40, 222, 84, 48, 'C', v ? String(v.c) : '·', v ? (v.c ? 'on' : 'zero') : '', { cls: 'stretta' }),
            el.box('g2', 380, 160, 140, 66, 'porta 2', p.g2, o.porta === 2 ? 'att' : '', { sim: 'porta', riga: true }),
            el.linea('lm', 340, 85, 380, 178, o.m ? 'on' : ''), el.linea('lc', 124, 246, 380, 208, v && v.c ? 'on' : ''),
            el.nota('nm', 352, 96, 'M = ' + (o.m != null ? o.m : '·'), 'mono', o.m ? 'on' : ''),
            el.box('y', 550, 168, 76, 50, 'Y', o.y != null ? String(o.y) : '·', o.y != null ? (o.y ? 'on' : 'zero') : '', { cls: 'stretta' }), el.linea('ly', 520, 193, 550, 193, o.y ? 'on' : ''));
        }
        const x0 = due ? 652 : 700;
        for (let r = 0; r < N; r++) {
          const q = riga(r), val = (singola ? [q.a] : [q.a, q.b]).concat(due ? [q.c, tab[r].m, tab[r].y] : [tab[r].y]);
          val.forEach((x, c) => els.push(el.cella('t' + r + '-' + c, x0 + c * 40, 30 + r * 33, 34, 27, x === null ? '' : String(x), o.r === r ? 'att' : x === null ? 'off' : (c >= COL.length - (due ? 2 : 1) ? acc(x) || 'zero' : 'zero'), { cls: 'minuta', so: r === 0 ? COL[c] : null })));
        }
        return els;
      };
      const fatte = () => tab.filter((t) => t.y !== null).length;
      const hud = (r) => [['Riga', r == null ? '·' : (r + 1) + ' di ' + N, 'a'], ['Righe compilate', fatte()], ['Uscite a 1', tab.filter((t) => t.y === 1).length, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.r), els: quadro(o) }, extra));
      const domanda = (r) => {
        const q = riga(r);
        return { d: 'Nella prossima riga ' + dati(q) + '. Quanto vale ' + (due ? 'M' : 'Y') + ' all’uscita della porta ' + p.g1 + '?',
          o: ['0', '1'], g: q.m, no: 'La porta ' + p.g1 + ' ' + REGOLA[p.g1] + '.' };
      };
      P({}, 0, 'Il circuito e la tabella vuota', 'La porta ' + p.g1 + ' riceve ' + (singola ? 'A' : 'A e B') +
        (due ? ' e produce M. La porta ' + p.g2 + ' combina M con C per dare Y.' : ' e produce Y.') +
        ' La tabella ha ' + N + ' righe.', { chiedi: domanda(0) });
      for (let r = 0; r < N; r++) {
        const q = riga(r);
        if (due) {
          tab[r].m = q.m;
          P({ r, porta: 1, m: q.m }, 1, 'Riga ' + (r + 1) + ': il valore intermedio', 'Gli ingressi sono ' + dati(q) + ', C = ' + q.c +
            '. Con questi valori la porta ' + p.g1 + ' produce M = ' + q.m + '. Il segnale C entra solo nella seconda porta.', { calc: calcolo(q), chiedi: {
              d: 'La porta ' + p.g2 + ' riceve M = ' + q.m + ' e C = ' + q.c + '. Quanto vale Y?',
              o: ['0', '1'], g: q.y, no: 'La porta ' + p.g2 + ' ' + REGOLA[p.g2] + '.' } });
          tab[r].y = q.y;
          P({ r, porta: 2, m: q.m, y: q.y }, 1, 'Riga ' + (r + 1) + ': l’uscita', 'La porta ' + p.g2 + ' riceve M = ' + q.m + ' e C = ' + q.c + ', e produce Y = ' + q.y + '. La riga è completa.', Object.assign({ calc: q.m + ' ' + p.g2 + ' ' + q.c + ' = ' + q.y }, r === 0 || r === 4 ? { chiedi: domanda(r + 1) } : {}));
        } else {
          P({ r }, 1, 'Riga ' + (r + 1) + (singola ? ': l’ingresso' : ': gli ingressi'), 'La combinazione della riga corrente è ' + dati(q) + '.', { calc: dati(q) });
          tab[r].y = q.y;
          P({ r, porta: 1, y: q.y }, 1, 'Riga ' + (r + 1) + ': l’uscita', 'La porta ' + p.g1 + ' ' + REGOLA[p.g1] + '. Con ' + dati(q) + ' si ottiene Y = ' + q.y + '.', Object.assign({ calc: calcolo(q) }, r < 2 && r + 1 < N ? { chiedi: domanda(r + 1) } : {}));
        }
      }
      const uni = tab.filter((t) => t.y === 1).length;
      P({}, 2, 'La tabella è completa', 'L’uscita vale 1 in ' + uni + (uni === 1 ? ' riga su ' : ' righe su ') + N + '. ' + (due ? 'Ogni riga è stata risolta in due passaggi, seguendo il verso del segnale: prima la porta ' + p.g1 + ', poi la porta ' + p.g2 + '.' : 'La tabella conferma la regola: la porta ' + p.g1 + ' ' + REGOLA[p.g1] + '.'), { calc: 'uscite a 1: ' + uni + ' su ' + N });
      return { passi, esito: uni };
    }
  },
  bilancio: {
    regola: [
      'La AND vale 1 quando entrambi gli ingressi valgono 1, la OR quando almeno uno vale 1, la XOR quando sono diversi. La NOT inverte il proprio ingresso.',
      'La tabella di verità elenca l’uscita per ogni combinazione degli ingressi. In una cascata si risolve una porta alla volta, nel verso in cui il segnale avanza.'
    ],
    errori: [
      ['Confondere OR e XOR.', 'Con entrambi gli ingressi a 1 la OR dà 1 e la XOR dà 0.'],
      ['Omettere il valore intermedio.', 'In una cascata l’uscita della prima porta va calcolata e annotata prima di risolvere la seconda.'],
      ['Omettere righe della tabella.', 'Con n ingressi indipendenti servono 2^n righe. Ogni ingresso aggiunto ne raddoppia il numero.']
    ],
    saFare: ['Indicare l’uscita di AND, OR, NOT e XOR per ogni combinazione.', 'Compilare la tabella di verità di una porta.', 'Seguire un segnale attraverso due porte in cascata.'],
    esercizi: [
      { d: 'Una porta ha la seguente tabella di verità: con ingressi 00 l’uscita è 0, con 01 è 1, con 10 è 1, con 11 è 0. Di quale porta si tratta?', guida: 'Si scelga la risposta.', o: [
        { t: 'OR', fb: 'La OR dà 1 anche con entrambi gli ingressi a 1. In questo caso l’ultima riga vale 0.' },
        { t: 'XOR', ok: true, fb: 'L’uscita vale 1 esattamente nelle due righe in cui gli ingressi sono diversi.' },
        { t: 'NAND', fb: 'La NAND dà 1 anche nella riga 00. In questo caso la prima riga vale 0.' }] },
      { d: 'I due ingressi di una porta NAND valgono entrambi 1. Quanto vale l’uscita?', segnaposto: '0 oppure 1', giuste: ['0'],
        ok: 'La AND di 1 e 1 dà 1, e la NOT che la segue lo inverte in 0.',
        diagnosi: [{ se: ['1'], msg: 'Il valore indicato è il risultato della AND. La NAND aggiunge una NOT in uscita.' }],
        altro: 'L’uscita di una porta è un bit: 0 oppure 1.',
        indizi: ['Una NAND è una AND seguita da una NOT.', 'La AND di 1 e 1 vale 1.', 'La NOT trasforma 1 in 0.'],
        svolgimento: ['Prima porta, AND: 1 e 1 danno 1.', 'Seconda porta, NOT: 1 diventa 0.', 'L’uscita della NAND è 0.'] }
    ],
    sfida: ['lez05_01_single_gate', 'Calcolare l’uscita delle porte']
  }
});
