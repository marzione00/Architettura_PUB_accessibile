'use strict';
SL.registra('2.4.3', {
  titolo: 'Impacchettare campi e costruire valori vincolati',
  obiettivo: 'Obiettivo: riunire due numeri in un byte e riconoscere quando la rilettura dei due campi restituisce i valori iniziali.',
  concetti: [['byte', 'Due campi in un byte'], ['scudo', 'La maschera come vincolo'], ['porta', 'Riunire con OR']],
  filigrana: ['byte', 'scudo', 'porta'],
  richiami: {
    carte: [
      { sim: 'operation', da: 'Dall’unità 2.4.1', t: 'SHL', d: 'L’istruzione sposta i bit verso sinistra e fa entrare zeri da destra. I bit che superano il bordo escono dal registro.' },
      { sim: 'porta', da: 'Dall’unità 2.4.2', t: 'AND e OR con una maschera', d: 'AND conserva i bit dove la maschera vale 1 e azzera gli altri. OR imposta a 1 i bit selezionati e conserva gli altri.' },
      { sim: 'hex', da: 'Dall’unità 1.2.2', t: 'Cifra esadecimale', d: 'Ogni cifra esadecimale corrisponde a quattro bit, e vale da 0 a 15.' }
    ],
    domanda: { d: 'Quanto vale `0xA0 OR 0x05`?', o: [
      { t: '0xA5', ok: true, fb: 'I due byte hanno bit accesi in metà diverse. OR li riunisce senza alcuna interferenza reciproca.' },
      { t: '0x00', fb: 'Il valore indicato è il risultato di AND: nessuna colonna ha entrambi i bit a 1. Per OR è sufficiente un solo bit a 1.' },
      { t: '0xAF', fb: 'La metà bassa di 0x05 è 0101, e passa invariata: la cifra bassa del risultato è 5.' }
    ] }
  },
  idea: {
    titolo: 'Due numeri piccoli in un solo byte',
    termini: ['semibyte', 'impacchettamento'],
    testo: [
      'Il byte di autorizzazione dell’unità 1.7.4 riunisce tre informazioni di un bit ciascuna. Lo stesso principio di [[impacchettamento]] permette di memorizzare in un byte due numeri da 0 a 15. Ciascuno occupa un [[semibyte]], cioè quattro bit che corrispondono a una cifra esadecimale.',
      'Nell’esempio AL contiene 10 e DL contiene 5. Con `shl al, 4` il 10 passa nella metà alta di AL, che diventa `0xA0`. L’istruzione `and dl, 0x0F` azzera la metà alta di DL mantenendo il valore 5. A questo punto `or al, dl` riunisce i due contributi in AL.',
      { fig: 'celle', titolo: 'I valori 10 e 5 riuniti nel byte 0xA5', nota: 'La metà alta contiene 1010, cioè 10, la cifra A. La metà bassa contiene 0101, cioè 5.', celle: [
        { so: 'bit 7', v: '1', st: 'amb' }, { so: 'bit 6', v: '0', st: 'amb' }, { so: 'bit 5', v: '1', st: 'amb' }, { so: 'bit 4', v: '0', st: 'amb' }, { so: 'bit 3', v: '0', st: 'on' }, { so: 'bit 2', v: '1', st: 'on' }, { so: 'bit 1', v: '0', st: 'on' }, { so: 'bit 0', v: '1', st: 'on' }] },
      'Se DL contiene 37, cioè `0x25`, la maschera conserva solo il 5. Senza maschera, il bit 5 di DL contribuisce anche al campo alto. Con 9 nel campo alto il risultato passa da `0x95` a `0xB5`. Con 3 rimane `0x35` perché quel bit era già a 1. In entrambi i casi il campo basso restituisce 5.',
      'Per estrarre i due campi con istruzioni che sovrascrivono il registro di partenza si può usare una copia del byte. Dopo `mov dl, al`, l’istruzione `and dl, 0x0F` estrae il campo basso in DL e `shr al, 4` estrae quello alto in AL. Sul byte `0xA5` si ritrovano così 5 in DL e 10 in AL.',
      'Se occorre conservare i valori esatti, il programma deve verificarne l’intervallo prima di combinarli. In AL lo scorrimento di quattro posizioni elimina i bit alti del primo valore. In un registro più largo quei bit possono restare e interferire con altri campi. Per conservare solo i quattro bit bassi di ciascun valore si applica la maschera a entrambi prima dello scorrimento.'
    ]
  },
  esperimento: {
    faremo: [
      'AL contiene il valore da collocare nei bit da 7 a 4 e DL quello destinato ai bit da 3 a 0. La maschera su DL si può includere o escludere.',
      'Il caso con DL uguale a 37 permette di confrontare i due programmi. Cambiando AL da 9 a 3 si vede quando la sovrapposizione modifica il campo alto e quando lo lascia invariato.'
    ],
    vedrai: [
      ['bit', 'Tre file di bit', 'Al centro: AL, DL e il byte finale. Una linea verticale separa il campo alto dal campo basso.'],
      ['operation', 'Le istruzioni', 'A destra: le istruzioni, una per passo.'],
      ['lente', 'La rilettura', 'In basso: i due valori riletti dal byte finale.']
    ]
  },
  lab: {
    titolo: 'Un byte costruito da due valori',
    scena: { w: 860, h: 352 },
    atti: ['Due valori, un byte', 'Il campo alto in posizione', 'Il campo basso', 'L’unione', 'La rilettura'],
    controlli: [
      { id: 'h', tipo: 'scelta', eti: 'Valore per il campo alto', opzioni: [[9, '9'], [3, '3'], [12, '12'], [26, '26'], [0, '0'], [15, '15']], valore: 9 },
      { id: 'l', tipo: 'scelta', eti: 'Valore per il campo basso', opzioni: [[5, '5'], [9, '9'], [37, '37'], [248, '248'], [0, '0'], [15, '15']], valore: 5 },
      { id: 'm', tipo: 'scelta', eti: 'Maschera su DL', opzioni: [['si', 'presente'], ['no', 'assente']], valore: 'si' }
    ],
    nota: 'I valori 26, 37 e 248 superano 15 e richiedono più di quattro bit.',
    previsione: {
      domanda: (p) => 'AL contiene ' + p.h + ' e DL contiene ' + p.l + '. Il programma esegue `shl al, 4`, ' + (p.m === 'si' ? '`and dl, 0x0F`, ' : '') + '`or al, dl`. Quale byte conterrà AL?',
      opzioni: (p) => { const U = SL.unita243; return Array.from(new Set([U.esito(p), U.esito({ h: p.h, l: p.l, m: p.m === 'si' ? 'no' : 'si' }), ((p.l & 15) << 4) | (p.h & 15), (p.h | p.l) & 255, (p.h & 15) << 4, p.l & 15, 0, 15, 240, 255])).slice(0, 4).sort((a, b) => a - b).map(U.H); }
    },
    confronto: (pred, esito, p) => {
      const H = SL.unita243.H, a = (p.h << 4) & 255, d = p.m === 'si' ? p.l & 15 : p.l;
      return (pred === esito ? 'Il byte previsto è corretto. ' : 'La previsione era ' + pred + '. ') +
        'Prima di OR, AL vale ' + H(a) + ' e DL vale ' + H(d) + '. Il risultato ' + esito + ' contiene ' + ((a | d) >> 4) + ' nella metà alta e ' + (d & 15) + ' in quella bassa.';
    },
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita243, passi = [], M = p.m === 'si';
      const a1 = (p.h << 4) & 255, d1 = M ? p.l & 15 : p.l, r = a1 | d1, guasti = [4, 5, 6, 7].filter((b) => ((d1 >> b) & 1) && !((a1 >> b) & 1));
      const integri = (r >> 4) === p.h && (r & 15) === p.l;
      const LIS = [['il campo alto in posizione', 'shl al, 4']].concat(M ? [['l’azzeramento dei bit in eccesso', 'and dl, 0x0F']] : []).concat([['l’unione', 'or al, dl']]);
      const st = { al: p.h, dl: p.l, r: null };
      const quadro = (o) => {
        const els = [el.nota('t1', 110, 0, 'CAMPO ALTO', 'mono'), el.nota('t2', 350, 0, 'CAMPO BASSO', 'mono'), el.linea('div', 347, 24, 347, 264, ''),
          el.nota('n1', 20, 66, st.r == null ? 'AL' : 'AL prima', 'mono'), el.nota('n2', 20, 146, 'DL', 'mono'), el.nota('n3', 20, 226, 'AL dopo', 'mono')];
        X.bit('a', st.r == null ? st.al : a1, { x: 110, y: 50, passo: 60, att: o.al || [] }).forEach((e) => els.push(e));
        X.bit('d', st.dl, { x: 110, y: 130, passo: 60, indici: false, att: o.dl || [] }).forEach((e) => { if (o.sporchi && o.sporchi.includes(7 - Number(e.id.slice(1)))) e.st = 'err'; els.push(e); });
        if (st.r == null) for (let j = 0; j < 8; j++) els.push(el.cella('r' + j, 110 + j * 60, 210, 54, 50, '·', 'off', { piccola: true }));
        else X.bit('r', st.r, { x: 110, y: 210, passo: 60, indici: false, att: o.fine ? [] : [0, 1, 2, 3, 4, 5, 6, 7].filter((b) => !guasti.includes(b)) }).forEach((e) => { if (guasti.includes(7 - Number(e.id.slice(1)))) e.st = 'err'; els.push(e); });
        X.listato('li', LIS, o.riga, { x: 610, y: 36, w: 230, passo: 62 }).forEach((e) => els.push(e));
        els.push(el.box('ril', 20, 284, 570, 58, 'i due valori riletti dal byte', o.fine ? 'campo alto ' + (r >> 4) + ' · campo basso ' + (r & 15) : '·', o.fine ? (integri ? 'on' : 'err') : '', { cls: 'stretta' }),
          el.box('fin', 610, 284, 230, 58, 'AL alla fine', st.r == null ? '·' : U.H(st.r), o.fine ? 'att' : st.r != null ? 'on' : '', { cls: 'stretta' }));
        if (el.testo) {
          els.forEach((e) => { if (['t1', 't2', 'div'].includes(e.id)) e.desc = false; });
          els.push(el.testo('campi', 'Il campo alto occupa i bit da 7 a 4, il basso i bit da 3 a 0.' +
            (st.r == null ? '' : ' OR ha scritto in AL il byte ' + U.H(st.r) + '.')));
        }
        return els;
      };
      const hud = () => [['AL', U.H(st.al), 'a'], ['DL', U.H(st.dl)], ['Byte finale', st.r == null ? '·' : U.H(st.r), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const GRANDE = (v) => v > 15;

      P({}, 0, 'Due valori, un byte', 'AL contiene ' + p.h + ', destinato al campo alto, e DL contiene ' + p.l + ', destinato al campo basso. Ogni campo è largo quattro bit e accoglie numeri da 0 a 15. ' + (GRANDE(p.h) && GRANDE(p.l) ? 'Entrambi i valori superano 15.' : GRANDE(p.h) ? 'Il valore ' + p.h + ' supera il massimo di 15 per il campo alto.' : GRANDE(p.l) ? 'Il valore ' + p.l + ' supera il massimo di 15 per il campo basso.' : 'Entrambi i valori rientrano nell’intervallo.'),
        { chiedi: { d: 'Di quante posizioni deve scorrere AL per portare i quattro bit bassi nel campo alto?', o: ['2', '4', '8'], g: 1, no: 'Il campo alto comincia dal bit 4. I bit di AL devono salire di quattro posizioni.' } });
      st.al = a1;
      P({ riga: 0, al: [4, 5, 6, 7] }, 1, 'Il campo alto in posizione', 'SHL fa salire i bit di AL di quattro posizioni, e nel campo basso entrano zeri. AL vale ora ' + U.H(a1) + '. ' + (GRANDE(p.h) ? 'Il valore ' + p.h + ' occupava cinque bit: il più alto è uscito dal registro, e nel campo sono rimasti i quattro bit bassi, che valgono ' + (p.h & 15) + '.' : 'Il valore ' + p.h + ' è contenuto per intero nei quattro bit del campo.'), { calc: X.bin8(p.h) + ' → ' + X.bin8(a1) });
      if (M) {
        st.dl = d1;
        P({ riga: 1, dl: [0, 1, 2, 3] }, 2, 'La maschera sul campo basso', 'La maschera 0x0F, in binario 0000 1111, lascia passare i quattro bit bassi di DL e azzera gli altri. ' + (GRANDE(p.l) ? 'Il valore ' + p.l + ' aveva bit accesi nella metà alta: sono stati azzerati, e DL vale ora ' + d1 + '.' : 'Il valore ' + p.l + ' era già contenuto in quattro bit, e DL resta invariato.'), { calc: X.bin8(p.l) + ' AND 0000 1111 = ' + X.bin8(d1), chiedi: U.domandaOr(p) });
      } else {
        P({ sporchi: GRANDE(p.l) ? [4, 5, 6, 7].filter((b) => (p.l >> b) & 1) : [] }, 2, 'Nessuna maschera', 'Il programma omette la maschera e impiega DL invariato. ' + (GRANDE(p.l) ? 'Il valore ' + p.l + ' ha bit accesi anche nella metà alta, ' + X.bin8(p.l).slice(0, 4) + ', che cadono nelle colonne del campo alto.' : 'Il valore ' + p.l + ' è contenuto in quattro bit, e la metà alta di DL è già a zero.'), { calc: 'DL = ' + X.bin8(p.l), chiedi: U.domandaOr(p) });
      }
      st.al = r; st.r = r;
      const effetto = guasti.length ? 'DL porta a 1 ' + (guasti.length === 1 ? 'il bit ' : 'i bit ') + guasti.slice().reverse().join(', ') + ' di AL. Il campo alto passa da ' + (a1 >> 4) + ' a ' + (r >> 4) + '.'
        : d1 > 15 ? 'I bit a 1 nella metà alta di DL coincidono con bit già a 1 in AL. Il campo alto conserva il valore ' + (r >> 4) + '.'
          : 'Nella metà alta DL contiene solo zeri e nella metà bassa AL contiene solo zeri. OR conserva il contributo di ciascun campo.';
      P({ riga: LIS.length - 1 }, 3, guasti.length ? 'Come cambia il campo alto' : 'L’unione', effetto + ' OR scrive ' + U.H(r) + ' in AL.', { calc: X.bin8(a1) + ' OR ' + X.bin8(d1) + ' = ' + X.bin8(r) });
      const cause = [];
      if (GRANDE(p.h)) cause.push('Lo scorrimento ha ridotto ' + p.h + ' a ' + (p.h & 15) + ' nel campo alto.');
      if (GRANDE(p.l)) cause.push('Del valore ' + p.l + ' restano nel campo basso i quattro bit che rappresentano ' + (p.l & 15) + '.');
      if (guasti.length) cause.push('Senza maschera, OR ha anche cambiato il campo alto da ' + (p.h & 15) + ' a ' + (r >> 4) + '.');
      P({ riga: LIS.length - 1, fine: true }, 4, 'La rilettura', 'Dal byte ' + U.H(r) + ' si estraggono ' + (r >> 4) + ' nel campo alto e ' + (r & 15) + ' nel campo basso. ' +
        (integri ? 'La coppia coincide con i due valori iniziali.' : cause.join(' ')),
        { calc: U.H(r) + ' → ' + (r >> 4) + ' e ' + (r & 15), esito: ['AL = ' + U.H(r) + (integri ? ' · valori conservati' : ' · perdita di dati'), integri ? 'si' : 'no'] });
      return { passi, esito: U.H(r) };
    }
  },
  bilancio: {
    regola: [
      'Lo scorrimento porta i quattro bit bassi di AL nel campo alto. La maschera limita DL ai quattro bit bassi, poi OR unisce i due campi in AL.',
      'La maschera evita interferenze fra campi. Il controllo dell’intervallo serve a scoprire prima della codifica se un valore richiede più di quattro bit.'
    ],
    errori: [
      ['Riunire con OR un valore senza maschera.', 'Con 9 nel campo alto e 37 nel campo basso si ottiene 0x95 soltanto con la maschera. Senza, il bit 5 di 37 altera il campo alto, e il byte vale 0xB5.'],
      ['Ritenere che la maschera corregga il valore.', 'La maschera riduce 37 a 5. 5 e 37 hanno gli stessi quattro bit bassi, quindi il byte finale non permette di distinguerli.'],
      ['Omettere lo scorrimento.', 'Senza `shl al, 4` i due valori occupano le medesime colonne, e OR li sovrappone.']
    ],
    saFare: ['Riunire due valori di quattro bit in un byte.', 'Prevedere l’effetto di un valore troppo grande, con e senza maschera.', 'Rileggere i due campi con AND e SHR.'],
    esercizi: [
      { d: 'AL contiene 0x07 e DL contiene 0x9C. Quale byte contiene AL dopo `shl al, 4`, `and dl, 0x0F` e `or al, dl`? Si risponda in esadecimale.', segnaposto: 'Due cifre esadecimali', giuste: ['0x7c', '7c', '7ch'],
        ok: 'Lo scorrimento porta 7 nel campo alto: 0x70. La maschera riduce 0x9C a 0x0C. L’unione dà 0x7C.',
        diagnosi: [
          { se: ['0xfc', 'fc'], msg: 'In tal modo DL entra nell’OR senza maschera. La seconda istruzione azzera la sua metà alta: 0x9C diventa 0x0C.' },
          { se: ['0xc7', 'c7'], msg: 'I due campi sono scambiati. Lo scorrimento riguarda AL, che occupa il campo alto.' },
          { se: ['0x9f', '9f'], msg: '0x07 OR 0x9C dà 0x9F prima dello scorrimento e della maschera. Entrambi gli operandi cambiano prima di OR.' },
          { se: ['0x0f', '0f', 'f'], msg: '0x07 OR 0x0C dà 0x0F. Lo scorrimento porta prima il 7 nella metà alta di AL.' }
        ],
        altro: 'Prima di OR, la cifra bassa di AL e la cifra alta di DL devono valere zero.',
        indizi: ['Dopo `shl al, 4`, AL vale 0x70.', 'Dopo `and dl, 0x0F`, DL vale 0x0C.', 'OR riunisce 0x70 e 0x0C.'],
        svolgimento: ['`shl al, 4`: 0000 0111 diventa 0111 0000, cioè 0x70.', '`and dl, 0x0F`: 1001 1100 diventa 0000 1100, cioè 0x0C.', '`or al, dl`: 0111 0000 OR 0000 1100 = 0111 1100.', 'AL = 0x7C.'] },
      { d: 'AL contiene il byte 0xB6, formato da due campi di quattro bit. Quale istruzione lascia in AL il valore del campo alto?', guida: 'Si scelga la risposta.', o: [
        { t: 'shr al, 4', ok: true, fb: 'I quattro bit alti scendono nelle posizioni basse e a sinistra entrano zeri: AL vale 0x0B, cioè 11.' },
        { t: 'and al, 0x0F', fb: 'La maschera 0x0F conserva la metà bassa: AL varrebbe 0x06, il campo basso.' },
        { t: 'shl al, 4', fb: 'Lo scorrimento a sinistra elimina appunto il campo alto: AL varrebbe 0x60.' }] }
    ],
    sfida: ['cslez2_4_02_random_assembly_02', 'Modificare bit e combinare semibyte']
  }
});
SL.unita243 = (() => {
  const H = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
  const esito = (p) => ((p.h << 4) & 255) | (p.m === 'si' ? p.l & 15 : p.l);
  const domandaOr = (p) => { const r = esito(p), o = Array.from(new Set([r, esito({ h: p.h, l: p.l, m: p.m === 'si' ? 'no' : 'si' }), ((p.l & 15) << 4) | (p.h & 15), (p.h << 4) & 255, p.l & 15, 0, 15, 240])).slice(0, 3).sort((a, b) => a - b); return { d: 'AL contiene ' + H((p.h << 4) & 255) + ' e DL contiene ' + H(p.m === 'si' ? p.l & 15 : p.l) + '. Quale byte produrrà `or al, dl`?', o: o.map(H), g: o.indexOf(r), no: 'OR accende ogni colonna in cui almeno uno dei due bit vale 1: ' + SL.x86.bin8((p.h << 4) & 255) + ' OR ' + SL.x86.bin8(p.m === 'si' ? p.l & 15 : p.l) + ' = ' + SL.x86.bin8(r) + '.' }; };
  return { H, esito, domandaOr };
})();
