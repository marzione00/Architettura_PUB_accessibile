'use strict';
SL.registra('3.1.6', {
  titolo: 'Implementazioni alternative e flag di stato',
  obiettivo: 'Obiettivo: calcolare il riporto di un gruppo di quattro bit dai segnali G e P e ricavare ZF, SF, CF e OF per una somma a otto bit.',
  concetti: [['alu', 'Generare oppure propagare'], ['clock', 'Un riporto disponibile in anticipo'], ['flag', 'Dal risultato ai flag']],
  filigrana: ['alu', 'flag', 'clock'],
  richiami: {
    carte: [
      { sim: 'clock', da: 'Dall’unità 3.1.5', t: 'Il cammino critico del sommatore', d: 'Nel caso peggiore il riporto può attraversare in serie tutte le celle. A parità di ritardo per cella, il tempo cresce con il numero di bit.' },
      { sim: 'alu', da: 'Dall’unità 3.1.3', t: 'Il riporto di un gruppo', d: 'In un gruppo di quattro colonne il riporto in uscita vale 1 se il totale dei due addendi senza segno e del riporto entrante supera 15.' },
      { sim: 'flag', da: 'Dall’unità 2.2.1', t: 'CF e OF', d: 'Dopo ADD, CF segnala un riporto oltre il bit più significativo. OF vale 1 se la somma con segno esce dall’intervallo rappresentabile.' }
    ],
    domanda: { d: 'Un gruppo di quattro bit somma 1111 e 0001, senza alcun riporto entrante. Il gruppo produce un riporto in uscita?', o: [
      { t: 'Sì, perché la somma vale 16', ok: true, fb: 'Quindici più uno dà sedici, che supera il massimo rappresentabile in quattro bit.' },
      { t: 'No, perché una sola colonna contiene due 1', fb: 'Il riporto della colonna 0 trova un 1 in ciascuna delle colonne successive e le attraversa tutte.' },
      { t: 'Soltanto in presenza di un riporto entrante', fb: 'La somma vale già 16 senza riporto entrante, quindi il riporto in uscita è prodotto in ogni caso.' }
    ] }
  },
  idea: {
    titolo: 'Come si anticipa il riporto',
    termini: ['segnale di generazione', 'segnale di propagazione', 'anticipo del riporto'],
    testo: [
      'Si consideri la somma di due byte. Il gruppo basso comprende le colonne da 0 a 3 e invia al gruppo alto il riporto C4. Il gruppo alto comprende le colonne da 4 a 7 e produce il riporto finale C8.',
      'Il gruppo alto può stabilire come risponderà a C4 mentre il gruppo basso sta ancora calcolando. Per descrivere i casi si sommano i valori senza segno delle due metà alte, escludendo C4. Con 3 e 12 si arriva a 15. Il riporto C8 vale 0 se C4 vale 0 e sale a 1 se C4 vale 1.',
      'Con una somma maggiore di 15 si ha un riporto anche se C4 vale 0. Il [[segnale di generazione]] G vale allora 1. Con una somma di 15 il gruppo trasmette C4 e il [[segnale di propagazione]] P vale 1. Sotto 15 anche l’aggiunta di 1 lascia il totale entro 15 e il gruppo assorbe il riporto. In questo caso G e P valgono entrambi 0.',
      { fig: 'scena', w: 720, h: 104, titolo: 'Tre possibili risposte del gruppo alto', nota: 'La somma indicata in ogni riquadro esclude C4. G e P dipendono soltanto dai bit dei due addendi.', els: [
        [7, 0, 'assorbe', '', 0, 0], [3, 12, 'propaga', 'att', 0, 1], [9, 7, 'genera', 'on', 1, 0]
      ].flatMap(([a, b, azione, stato, g, p], i) => {
        const x = 10 + 240 * i, somma = a + ' + ' + b + ' = ' + (a + b);
        const box = SL.el.box('f' + i, x, 4, 220, 64, somma, azione, stato, { cls: 'stretta' });
        const nota = SL.el.nota('g' + i, x + 8, 78, 'G = ' + g + ', P = ' + p, 'mono minuta', stato);
        if (!SL.el.testo) return [box, nota];
        box.desc = nota.desc = false;
        return [box, nota, SL.el.testo('caso' + i, somma + '. Il gruppo ' + azione + ' il riporto. G = ' + g + ', P = ' + p + '.')];
      }) },
      'Il circuito ricava G e P direttamente dai bit. Per ogni colonna si calcola g con la AND dei due bit e p con la XOR. Per due colonne, numerate 1 per quella alta e 0 per quella bassa, si ha G = g₁ OR (p₁ AND g₀). Il riporto nasce nella colonna alta oppure nasce in quella bassa e attraversa quella alta. Per trasmettere il riporto entrante occorre che lo propaghino entrambe, perciò P = p₁ AND p₀.',
      'La stessa regola combina due coppie di colonne in un gruppo di quattro. Una volta disponibili G, P e C4, il circuito calcola C8 = G OR (P AND C4). Questa tecnica di [[anticipo del riporto]] può accorciare il percorso critico perché evita di attendere in sequenza tutti i riporti intermedi.',
      'Nella somma a otto bit ZF è la negazione della OR degli otto bit del risultato. SF copia il bit 7 e CF il riporto C8. Il riporto entrante nella colonna 7 si indica con C7. Se C7 e C8 sono diversi, la somma con segno esce dall’intervallo rappresentabile. Vale quindi OF = C7 XOR C8.',
      'Per 0x7F + 0x01 il totale è 128. Servono otto bit senza segno e il risultato supera il massimo con segno, 127. Si ottengono CF = 0 e OF = 1. Per 0xFF + 0x01 il totale senza segno è 256 e quello con segno è −1 + 1 = 0. Si ottengono CF = 1 e OF = 0.'
    ]
  },
  esperimento: {
    faremo: [
      'Si dividono gli addendi in due gruppi di quattro bit. La simulazione mostra prima C4, poi G e P. Nel circuito i due gruppi possono preparare i rispettivi segnali in parallelo.',
      'Con 0x3C + 0xC4 e con 0x9A + 0x76 il riporto finale vale 1. Il confronto fra G e P permette di capire in quale caso il gruppo alto lo genera e in quale lo propaga.'
    ],
    vedrai: [
      ['bit', 'I due byte', 'In alto: i bit di A e di B, separati in gruppo alto e gruppo basso.'],
      ['alu', 'I riporti', 'Al centro: C4 fra i due gruppi, C7 in ingresso alla colonna 7 e C8 in uscita.'],
      ['flag', 'G, P e i flag', 'In basso: i segnali del gruppo alto, la formula del riporto e i quattro flag.']
    ]
  },
  lab: {
    titolo: 'Il riporto del gruppo alto',
    scena: { w: 860, h: 322 },
    atti: ['I due gruppi', 'Il gruppo basso', 'Il gruppo alto', 'Il riporto finale', 'I flag'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'A', opzioni: [[0x7F, '0x7F'], [0x3C, '0x3C'], [0xF8, '0xF8'], [0x9A, '0x9A']], valore: 0x7F },
      { id: 'b', tipo: 'scelta', eti: 'B', opzioni: [[0x01, '0x01'], [0xC4, '0xC4'], [0x08, '0x08'], [0x76, '0x76']], valore: 0x01 }
    ],
    nota: 'Quando P = 1 il gruppo alto trasmette C4. In questo caso, se C4 vale 0, anche C8 vale 0.',
    previsione: {
      domanda: (p) => 'Si sommano i byte A = ' + SL.unita316.H(p.a) + ' e B = ' + SL.unita316.H(p.b) + ', divisi in due gruppi di quattro bit. Il gruppo alto produce un riporto in uscita?',
      opzioni: () => [['no', 'No'], ['gen', 'Sì, generato dal gruppo alto'], ['prop', 'Sì, il gruppo alto propaga C4']]
    },
    confronto: (pred, esito, p) => {
      const c = SL.unita316.conto(p), nomi = { no: 'C8 nullo', gen: 'generazione', prop: 'propagazione di C4' };
      return (pred === esito ? 'Previsione confermata per il caso «' + nomi[esito] + '».' : 'La previsione era «' + nomi[pred] + '». Si verifica il caso «' + nomi[esito] + '».') + ' La somma dei gruppi alti è ' + (c.ha + c.hb) +
        (c.g ? '. Il gruppo genera C8 = 1 per entrambi i valori di C4.' : c.p ? '. Il gruppo trasmette C4, quindi C8 = ' + c.c4 + '.' : '. Anche con C4 = 1 il totale resterebbe entro 15.');
    },
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita316, H = U.H, passi = [], c = U.conto(p), B4 = (v) => v.toString(2).padStart(4, '0');
      const FO = { x: 230, passo: 54, tagli: [4], gap: 70, h: 38, indici: false };
      const st = { basso: false, gp: false, fine: false, flag: false };
      const quadro = (o) => {
        const els = [el.nota('t1', 230, 0, 'GRUPPO ALTO', 'mono', o.alto ? 'att' : ''), el.nota('t2', 516, 0, 'GRUPPO BASSO', 'mono', o.basso ? 'att' : ''),
          el.nota('na', 20, 38, 'A = ' + H(p.a), 'mono'), el.nota('nb', 20, 92, 'B = ' + H(p.b), 'mono'), el.nota('nc', 20, 152, 'riporti', 'mono'), el.nota('ns', 20, 194, 'S' + (st.fine ? ' = ' + H(c.s) : ''), 'mono')];
        const att = o.alto ? [7, 6, 5, 4] : o.basso ? [3, 2, 1, 0] : [];
        X.fila('a', p.a, 8, Object.assign({ y: 26, att }, FO)).forEach((e) => els.push(e));
        X.fila('b', p.b, 8, Object.assign({ y: 80, att }, FO)).forEach((e) => els.push(e));
        X.fila('s', c.s, 8, Object.assign({ y: 182, vuoto: st.fine ? [] : st.basso ? [7, 6, 5, 4] : [7, 6, 5, 4, 3, 2, 1, 0], att: o.somma || [] }, FO)).forEach((e) => els.push(e));
        els.push(el.cella('c4', 458, 146, 46, 30, st.basso ? String(c.c4) : '·', !st.basso ? 'off' : o.c4 ? 'att' : c.c4 ? 'on' : 'zero', { cls: 'minuta', so: 'C4' }),
          el.cella('c7', 259, 146, 46, 30, st.fine ? String(c.c7) : '·', !st.fine ? 'off' : o.flag ? 'att' : c.c7 ? 'on' : 'zero', { cls: 'minuta', so: 'C7' }),
          el.cella('c8', 170, 146, 46, 30, st.fine ? String(c.c8) : '·', !st.fine ? 'off' : o.c8 ? 'att' : c.c8 ? 'on' : 'zero', { cls: 'minuta', so: 'C8' }));
        els.push(el.box('g', 20, 240, 96, 72, 'G', st.gp ? String(c.g) : '·', o.gp ? 'att' : !st.gp ? 'off' : c.g ? 'on' : '', { cls: 'stretta' }),
          el.box('pp', 126, 240, 96, 72, 'P', st.gp ? String(c.p) : '·', o.gp ? 'att' : !st.gp ? 'off' : c.p ? 'on' : '', { cls: 'stretta' }),
          el.box('f', 232, 240, 262, 72, 'G OR (P AND C4)', st.fine ? String(c.c8) : '·', o.c8 ? 'att' : !st.fine ? 'off' : c.c8 ? 'on' : '', { cls: 'stretta' }));
        X.flag('fl', st.flag ? { ZF: c.zf, SF: c.sf, CF: c.c8, OF: c.of } : { ZF: null, SF: null, CF: null, OF: null }, { x: 510, y: 240, passo: 86, h: 72, att: o.flag ? ['ZF', 'SF', 'CF', 'OF'] : [] }).forEach((e) => els.push(e));
        if (el.testo) {
          els.forEach(e => { e.desc = false; });
          const gruppi = (v) => H(v) + ', gruppo alto ' + B4(v >> 4) + ', gruppo basso ' + B4(v & 15);
          els.push(el.testo('dati', 'A vale ' + gruppi(p.a) + '. B vale ' + gruppi(p.b) + '.'));
          if (st.basso) els.push(el.testo('parziale', 'I quattro bit bassi della somma sono ' + B4(c.s & 15) + '. C4 = ' + c.c4 + '.'));
          if (st.gp) els.push(el.testo('segnali', 'Nel gruppo alto G = ' + c.g + ', P = ' + c.p + '.'));
          if (st.fine) els.push(el.testo('totale', 'C7 = ' + c.c7 + '. C8 = G OR (P AND C4) = ' + c.c8 + '. S vale ' + gruppi(c.s) + '.'));
          if (st.flag) els.push(el.testo('esito', 'ZF = ' + c.zf + ', SF = ' + c.sf + ', CF = ' + c.c8 + ', OF = ' + c.of + '.'));
        }
        return els;
      };
      const hud = () => [['A + B', H(p.a) + ' + ' + H(p.b), 'a'], ['G e P', st.gp ? c.g + ' e ' + c.p : '·'], ['Riporto finale', st.fine ? String(c.c8) : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Un byte, due gruppi', 'A vale ' + H(p.a) + ' e B vale ' + H(p.b) + '. Ogni byte è diviso in un gruppo alto e un gruppo basso di quattro bit. Per A i due gruppi valgono ' + B4(c.ha) + ' e ' + B4(c.la) + ', per B valgono ' + B4(c.hb) + ' e ' + B4(c.lb) + '.',
        { chiedi: { d: 'Il gruppo basso somma ' + c.la + ' e ' + c.lb + ', e il totale è ' + (c.la + c.lb) + '. Il gruppo basso produce un riporto verso il gruppo alto?', o: ['Sì', 'No'], g: c.c4 ? 0 : 1, no: 'Quattro bit producono un riporto in uscita quando la somma supera 15. In questo caso vale ' + (c.la + c.lb) + '.' } });
      st.basso = true;
      P({ basso: true, c4: true, somma: [3, 2, 1, 0] }, 1, 'Il gruppo basso', 'Il gruppo basso somma ' + B4(c.la) + ' e ' + B4(c.lb) + ', cioè ' + c.la + ' + ' + c.lb + ' = ' + (c.la + c.lb) + '. ' + (c.c4 ? 'Il totale supera 15: nei quattro bit resta ' + (c.s & 15) + ' e il riporto C4 vale 1.' : 'Il totale è rappresentabile in quattro bit, e il riporto C4 vale 0.') + ' In un sommatore a propagazione il percorso fino a C4 può attraversare quattro celle.',
        { calc: c.la + ' + ' + c.lb + ' = ' + (c.la + c.lb) + ' → C4 = ' + c.c4, chiedi: { d: 'Gli operandi del gruppo alto valgono ' + c.ha + ' e ' + c.hb + ', e la loro somma è ' + (c.ha + c.hb) + '. Come tratta il gruppo alto un riporto entrante?', o: ['Lo assorbe', 'Lo propaga', 'Ne produce uno in ogni caso'], g: c.g ? 2 : c.p ? 1 : 0, no: 'Sotto 15 il gruppo assorbe, con 15 esatti propaga, sopra 15 genera. In questo caso la somma vale ' + (c.ha + c.hb) + '.' } });
      st.gp = true;
      P({ alto: true, gp: true }, 2, 'I segnali del gruppo alto', 'I valori delle due metà alte danno ' + c.ha + ' + ' + c.hb + ' = ' + (c.ha + c.hb) + '. ' + (c.g ? 'La somma supera 15, quindi il gruppo genera un riporto qualunque sia il riporto entrante: G = 1.' : c.p ? 'La somma vale esattamente 15: in ogni colonna i due bit sono diversi, e un riporto entrante le attraverserebbe tutte. P = 1.' : 'La somma è minore di 15: anche con l’aggiunta di un riporto entrante, il gruppo resta entro i quattro bit. G = 0 e P = 0.') + ' Nelle colonne 7 e 6 la coppia (g, p) vale (' + c.alta.g + ', ' + c.alta.p + '), nelle colonne 5 e 4 vale (' + c.bassa.g + ', ' + c.bassa.p + ').',
        { calc: 'G = ' + c.alta.g + ' OR (' + c.alta.p + ' AND ' + c.bassa.g + ') = ' + c.g + ', P = ' + c.alta.p + ' AND ' + c.bassa.p + ' = ' + c.p, chiedi: { d: 'Con G = ' + c.g + ', P = ' + c.p + ' e C4 = ' + c.c4 + ', quanto vale G OR (P AND C4)?', o: ['0', '1'], g: c.c8, no: 'P AND C4 vale ' + (c.p & c.c4) + ', e la OR con G = ' + c.g + ' dà ' + c.c8 + '.' } });
      st.fine = true;
      P({ c8: true, somma: [7, 6, 5, 4] }, 3, 'Il riporto finale', 'Il riporto in uscita dal byte vale G OR (P AND C4) = ' + c.g + ' OR (' + c.p + ' AND ' + c.c4 + ') = ' + c.c8 + '. ' + (c.g ? 'Esso è stato generato dal gruppo alto.' : c.c8 ? 'Si tratta del riporto del gruppo basso, propagato dal gruppo alto.' : c.c4 ? 'Il riporto del gruppo basso è stato assorbito dal gruppo alto.' : 'Nessun riporto esce dal byte.') + ' Per le quattro cifre alte, la somma ' + c.ha + ' + ' + c.hb + ' + ' + c.c4 + ' lascia ' + B4(c.s >> 4) + '. Il risultato è ' + H(c.s) + '.',
        { calc: c.g + ' OR (' + c.p + ' AND ' + c.c4 + ') = ' + c.c8 });
      st.flag = true;
      P({ flag: true }, 4, 'I quattro flag', 'ZF vale ' + c.zf + (c.zf ? ', poiché tutti i bit del risultato valgono 0.' : ', poiché almeno un bit del risultato vale 1.') + ' SF copia il bit più a sinistra, ' + c.sf + '. CF copia il riporto finale, ' + c.c8 + '. Per OF si confrontano i riporti della colonna 7, C7 = ' + c.c7 + ' e C8 = ' + c.c8 + (c.of ? '. Sono diversi, quindi OF vale 1.' : '. Sono uguali, quindi OF vale 0.'),
        { calc: 'ZF = ' + c.zf + ' · SF = ' + c.sf + ' · CF = ' + c.c8 + ' · OF = ' + c.of });
      P({ flag: true, c8: true }, 4, 'Due letture del medesimo byte', 'Senza segno la somma esatta è ' + p.a + ' + ' + p.b + ' = ' + (p.a + p.b) + (c.c8 ? ', che richiede un nono bit: CF = 1.' : ', rappresentabile in otto bit: CF = 0.') + ' Con segno è ' + X.num(c.sa) + ' + ' + (c.sb < 0 ? '(' + X.num(c.sb) + ')' : X.num(c.sb)) + ' = ' + X.num(c.sa + c.sb) + (c.of ? ', esterna all’intervallo da −128 a 127: OF = 1.' : ', interna all’intervallo da −128 a 127: OF = 0.') + ' Il programma può usare CF per il calcolo senza segno oppure OF per quello con segno.',
        { calc: 'CF = ' + c.c8 + ' · OF = ' + c.of, esito: [H(c.s) + ' · CF = ' + c.c8 + ' · OF = ' + c.of, 'si'] });
      return { passi, esito: c.g ? 'gen' : c.c8 ? 'prop' : 'no' };
    }
  },
  bilancio: {
    regola: [
      'Con la convenzione XOR, G vale 1 se la somma dei due gruppi di quattro bit supera 15 e P vale 1 se la somma è esattamente 15. In questa somma si esclude C4. Il riporto finale vale G OR (P AND C4).',
      'Per la somma a otto bit, ZF è la negazione della OR dei bit del risultato, SF è il bit 7, CF è C8 e OF vale C7 XOR C8.'
    ],
    errori: [
      ['Ritenere che G e P dipendano dal riporto entrante.', 'Si ricavano dai bit dei due addendi e si possono calcolare in parallelo con C4.'],
      ['Considerare propagazione ogni somma elevata.', 'Il gruppo propaga soltanto con una somma di 15 esatti. Con 14 assorbe il riporto entrante, con 16 ne genera uno in ogni caso.'],
      ['Confondere CF e OF.', 'La somma 127 + 1 lascia CF = 0 e OF = 1: il totale 128 è rappresentabile in otto bit senza segno ed è esterno all’intervallo con segno.']
    ],
    saFare: ['Calcolare G e P di un gruppo dai suoi bit.', 'Ricavare il riporto in uscita da G, P e dal riporto entrante.', 'Indicare da quali fili del sommatore si ricava ciascun flag.'],
    esercizi: [
      { d: 'Il gruppo alto di un sommatore riceve gli operandi 1010 e 0101. Quanto valgono i suoi segnali G e P?', guida: 'Per il segnale di propagazione di ogni colonna si usa la XOR.', o: [
        { t: 'G = 0 e P = 1', ok: true, fb: 'Dieci più cinque dà 15 esatti: in ogni colonna i due bit sono diversi, e il gruppo propaga.' },
        { t: 'G = 1 e P = 0', fb: 'Il gruppo genera quando la somma supera 15. In questo caso vale 15 esatti.' },
        { t: 'G = 0 e P = 0', fb: 'Tale esito richiederebbe una somma minore di 15. In questo caso la somma vale 15.' }] },
      { d: 'Su otto bit si calcola 0x50 + 0x30, cioè 80 + 48. Quali flag valgono 1 fra CF e OF?', guida: 'Si confronti il totale con i due massimi, 255 senza segno e 127 con segno.', o: [
        { t: 'Soltanto OF', ok: true, fb: 'Il totale 128 è rappresentabile in otto bit, quindi CF = 0. Con segno, 128 supera 127, quindi OF = 1.' },
        { t: 'Soltanto CF', fb: 'CF richiede un totale senza segno oltre 255. In questo caso il totale è 128.' },
        { t: 'Nessuno dei due', fb: 'Con segno il massimo è 127, e il totale 128 lo supera di uno.' },
        { t: 'CF e OF', fb: 'Il totale senza segno, 128, è rappresentabile in otto bit: CF vale 0.' }] }
    ]
  }
});
SL.unita316 = {
  H: (v) => '0x' + SL.x86.esa2(v),
  conto: (p) => {
    const la = p.a & 15, lb = p.b & 15, ha = p.a >> 4, hb = p.b >> 4, c4 = la + lb > 15 ? 1 : 0;
    // Le coppie di colonne si compongono con la stessa regola delle singole colonne.
    const bit = i => ({ g: ((p.a & p.b) >> i) & 1, p: ((p.a ^ p.b) >> i) & 1 });
    const unisci = (h, l) => ({ g: h.g | (h.p & l.g), p: h.p & l.p });
    const alta = unisci(bit(7), bit(6)), bassa = unisci(bit(5), bit(4));
    const { g, p: pp } = unisci(alta, bassa), c8 = g | (pp & c4), s = (p.a + p.b) & 255;
    const sei = bit(6), c7 = sei.g | (sei.p & (bassa.g | (bassa.p & c4)));
    const sa = SL.x86.conSegno(p.a, 8), sb = SL.x86.conSegno(p.b, 8);
    return { la, lb, ha, hb, alta, bassa, c4, g, p: pp, c8, s, c7, of: c7 ^ c8, zf: s === 0 ? 1 : 0, sf: s >> 7, sa, sb };
  }
};
