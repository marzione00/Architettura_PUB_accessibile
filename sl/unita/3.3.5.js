'use strict';
SL.registra('3.3.5', {
  titolo: 'Tracce complete delle istruzioni',
  obiettivo: 'Obiettivo: ricostruire le sei fasi di `sub` e `je` e determinare il PC dopo il salto.',
  concetti: [['tabella', 'Una riga per fase'], ['flag', 'ZF, scritto da sub e letto da je'], ['puntatore', 'Due candidati per il PC']],
  filigrana: ['tabella', 'flag', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'strati', da: 'Dall’unità 3.3.3', t: 'Le sei fasi', d: 'Per ogni istruzione si considerano prelievo, decodifica, esecuzione, memoria, scrittura e aggiornamento del PC. Alcune fasi possono rimanere inattive.' },
      { sim: 'flag', da: 'Dall’unità 3.3.1', t: 'ZF', d: 'Le istruzioni aritmetiche e logiche pongono ZF a 1 quando il risultato è zero, e a 0 negli altri casi.' },
      { sim: 'puntatore', da: 'Dall’unità 3.3.2', t: 'Il successore valP', d: 'valP = PC + lunghezza è l’indirizzo dell’istruzione che segue in memoria.' }
    ],
    domanda: { d: 'Prima di proseguire: un `je` occupa 9 byte e ha inizio all’indirizzo 0x16. Quanto vale il suo valP?', o: [
      { t: '0x1F', ok: true, fb: 'Al byte del codice si aggiungono otto byte di destinazione. Si ha quindi 0x16 + 9 = 0x1F.' },
      { t: '0x18', fb: 'Un `je` contiene anche la destinazione, una costante di otto byte.' },
      { t: '0x20', fb: '`je` occupa nove byte perché manca il byte dei registri.' }
    ] }
  },
  idea: {
    titolo: 'Una riga per fase',
    termini: ['tabella delle fasi', 'cnd'],
    testo: [
      'La sottrazione richiede la lettura di due registri generali. Per decidere se prendere un salto condizionato basta invece leggere ZF. Nella [[tabella delle fasi]] si riportano, per ciascuna delle sei fasi, i valori letti, i risultati calcolati e le destinazioni delle scritture. Da queste indicazioni si ricavano i collegamenti del circuito studiato nel capitolo 3.4.',
      'Per `sub rA, rB` il prelievo ricava icode:ifun = 6:1, i numeri dei registri e valP = PC + 2. In decodifica il banco fornisce valA = R[rA] e valB = R[rB], dove R[r] indica il contenuto del registro r. In esecuzione l’ALU calcola valE = valA − valB e determina il nuovo ZF. La memoria dati rimane inattiva. Il banco scrive il risultato in rA attraverso la porta E e il PC riceve valP.',
      { fig: 'scena', w: 720, h: 232, titolo: 'La tabella delle fasi di je Dest', nota: 'La decodifica, la memoria e la scrittura restano inattive. Il valore di Cnd determina il nuovo PC.', els: [
        SL.el.nota('a1', 0, 12, 'prelievo', 'mono'), SL.el.box('b1', 180, 0, 540, 34, null, 'icode:ifun = 7:3 · valC = Dest · valP = PC + 9', 'on', { cls: 'stretta' }),
        SL.el.nota('a2', 0, 50, 'decodifica', 'mono'), SL.el.box('b2', 180, 38, 540, 34, null, 'nessun registro', 'off', { cls: 'stretta' }),
        SL.el.nota('a3', 0, 88, 'esecuzione', 'mono'), SL.el.box('b3', 180, 76, 540, 34, null, 'Cnd = Cond(ZF, ifun)', 'att', { cls: 'stretta' }),
        SL.el.nota('a4', 0, 126, 'memoria', 'mono'), SL.el.box('b4', 180, 114, 540, 34, null, 'nessun accesso', 'off', { cls: 'stretta' }),
        SL.el.nota('a5', 0, 164, 'scrittura', 'mono'), SL.el.box('b5', 180, 152, 540, 34, null, 'nessun registro', 'off', { cls: 'stretta' }),
        SL.el.nota('a6', 0, 202, 'PC', 'mono'), SL.el.box('b6', 180, 190, 540, 34, null, 'PC = Cnd ? valC : valP', 'att', { cls: 'stretta' })
      ] },
      'Per `je` il prelievo fornisce entrambi i possibili indirizzi. Il primo, valP, segue in memoria i nove byte del salto. Il secondo, valC, è la destinazione assoluta codificata nell’istruzione. In esecuzione l’unità Cond ricava il segnale [[cnd|Cnd]] da ZF e da ifun. Per `je` vale Cnd = ZF. Con Cnd = 1 il salto è preso e il PC riceve valC. Con Cnd = 0 si prosegue da valP.',
      'Per verificare l’uguaglianza di due registri, si può quindi far seguire `je` a `sub`. Una `mov` interposta conserva ZF e lascia valido il confronto. Una `add` lo aggiorna e il salto dipende allora dalla somma.'
    ]
  },
  esperimento: {
    faremo: [
      'La traccia parte da `sub rax, rbx` all’indirizzo 0x14 e prosegue con `je` a 0x16. Si possono variare gli operandi della sottrazione e la destinazione del salto.',
      'Con RAX = 5 e RBX = 3 la differenza vale 2. Ripetendo il calcolo con entrambi i registri a 3 si può seguire l’effetto dell’uguaglianza prima su ZF, poi su Cnd e infine sul PC.'
    ],
    vedrai: [
      ['strati', 'Le fasi', 'La prima riga indica l’istruzione e la fase in corso.'],
      ['tabella', 'I valori', 'La seconda riga raccoglie valC, valP, valA, valB, valE e Cnd.'],
      ['flag', 'Stato e PC', 'In basso compaiono RAX, ZF e il contatore di programma.']
    ]
  },
  lab: {
    titolo: 'Una sottrazione e il suo salto',
    scena: { w: 860, h: 300 },
    atti: ['sub: prelievo e decodifica', 'sub: esecuzione', 'sub: scrittura e PC', 'je: prelievo', 'je: esecuzione', 'je: aggiornamento del PC'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'RAX', opzioni: [[5, '5'], [3, '3'], [8, '8']], valore: 5 },
      { id: 'b', tipo: 'scelta', eti: 'RBX', opzioni: [[3, '3'], [8, '8']], valore: 3 },
      { id: 't', tipo: 'scelta', eti: 'Destinazione', opzioni: [[0x64, '0x64'], [0x200, '0x200']], valore: 0x64 }
    ],
    nota: 'I primi cinque passi riguardano sub, gli ultimi tre je. All’inizio ZF vale 1. I riquadri in basso mostrano lo stato ai fronti di clock.',
    previsione: {
      domanda: (p) => { const H = SL.isa.esa; return 'All’indirizzo 0x14 si trova `sub rax, rbx`, e all’indirizzo 0x16 `je ' + H(p.t) + '`. RAX vale ' + p.a + ' e RBX vale ' + p.b + '. Quale valore riceve il PC dopo il salto?'; },
      opzioni: (p) => { const H = SL.isa.esa; return [0x16, 0x1F, p.t].map((v) => [H(v), H(v)]); }
    },
    confronto: (pred, esito, p) => { const H = SL.isa.esa, z = p.a === p.b; return 'La previsione indicava ' + pred + '. Dopo il salto il PC vale ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : pred === '0x16' ? '0x16 è l’indirizzo del `je` stesso. Il PC riceve valC oppure valP del salto.' : z ? 'La differenza ' + p.a + ' − ' + p.b + ' è zero, quindi ZF = 1, Cnd = 1, e il PC riceve la destinazione ' + H(p.t) + '.' : 'La differenza ' + p.a + ' − ' + p.b + ' è diversa da zero, quindi ZF = 0, Cnd = 0, e il PC riceve valP = 0x16 + 9 = 0x1F.'); },
    costruisci(p) {
      const el = SL.el, I = SL.isa, H = I.esa, N = I.num, passi = [], FASI = ['prelievo', 'decodifica', 'esecuzione', 'memoria', 'scrittura', 'PC'];
      const sub = { n: 'sub', a: 'rax', b: 'rbx' }, je = { n: 'je', c: p.t }, s0 = { R: { rax: p.a, rbx: p.b }, M: {}, zf: 1, pc: 0x14 };
      const f1 = I.fasi(sub, s0), s1 = I.esegui(sub, s0), f2 = I.fasi(je, s1), fine = f2.pcNuovo;
      const st = { ist: 'sub', f: 0, v: {}, rax: p.a, zf: 1, pc: 0x14 };
      const quadro = (o) => {
        const els = [el.box('is', 20, 0, 150, 40, null, st.ist === 'sub' ? 'sub rax, rbx' : 'je ' + H(p.t), 'on', { cls: 'stretta' })];
        FASI.forEach((n, k) => els.push(el.box('f' + k, 180 + k * 112, 0, 106, 40, null, n, k === st.f ? 'att' : k < st.f ? 'on' : '', { cls: 'stretta' })));
        ['valC', 'valP', 'valA', 'valB', 'valE', 'Cnd'].forEach((n, k) => {
          const v = st.v[n], txt = v === undefined ? '·' : v === null ? '·' : n === 'valP' || n === 'valC' ? H(v) : N(v);
          els.push(el.box('v' + n, 20 + k * 138, 56, 130, 62, n, txt, (o.nuovi || []).includes(n) ? 'att' : v === undefined ? '' : v === null ? 'off' : 'on', { cls: 'stretta' }));
        });
        els.push(el.nota('tc', 20, 136, 'CANDIDATI DEL PC', 'mono', st.ist === 'je' && st.f === 5 ? 'att' : ''),
          el.box('k1', 20, 160, 200, 60, 'valP', H(st.v.valP), o.pc && (st.ist === 'sub' || !f2.cnd) ? 'att' : '', { cls: 'stretta' }),
          el.box('k2', 230, 160, 200, 60, 'valC', st.ist === 'je' ? H(p.t) : 'assente', st.ist !== 'je' ? 'off' : o.pc && f2.cnd ? 'att' : '', { cls: 'stretta' }),
          el.box('ra', 20, 232, 200, 60, 'RAX', N(st.rax), o.rax ? 'att' : 'on', { cls: 'stretta' }),
          el.box('zf', 230, 232, 200, 60, 'ZF', String(st.zf), o.zf ? 'att' : st.zf ? 'on' : '', { cls: 'stretta' }),
          el.box('pc', 470, 160, 374, 132, 'PC', H(st.pc), o.pc ? 'att' : 'on', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Istruzione', st.ist, 'a'], ['ZF', String(st.zf)], ['PC', H(st.pc), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      st.v = { valC: null, valP: f1.valP };
      P({ nuovi: ['valP'] }, 0, 'sub: prelievo', 'Il PC vale 0x14. Il primo byte, 61, indica icode:ifun = 6:1, cioè `sub`. Il byte dei registri, 03, indica rA = RAX e rB = RBX. Manca la costante. L’istruzione occupa 2 byte, quindi valP = 0x14 + 2 = 0x16.',
        { calc: 'valP = 0x14 + 2 = 0x16' });
      st.f = 1; st.v.valA = f1.valA; st.v.valB = f1.valB;
      P({ nuovi: ['valA', 'valB'] }, 0, 'sub: decodifica', 'Il banco dei registri riceve i numeri di RAX e di RBX sulle porte di lettura A e B, e fornisce valA = R[rax] = ' + p.a + ' e valB = R[rbx] = ' + p.b + '.',
        { calc: 'valA = ' + p.a + ' · valB = ' + p.b, chiedi: { d: 'Quale differenza calcolerà l’ALU?', o: [N(p.a - p.b), N(p.b - p.a), N(p.a + p.b)].filter((x, k, a) => a.indexOf(x) === k), g: 0, no: 'L’ALU calcola valA − valB, cioè RAX − RBX = ' + p.a + ' − ' + p.b + ' = ' + N(p.a - p.b) + '.' } });
      st.f = 2; st.v.valE = f1.valE;
      P({ nuovi: ['valE'] }, 1, 'sub: esecuzione', 'L’ALU calcola valE = valA − valB = ' + p.a + ' − ' + p.b + ' = ' + N(f1.valE) + '. Dal risultato si ricava il nuovo valore di ZF. Prima del fronte di clock il riquadro di ZF mostra ancora il valore iniziale.',
        { calc: 'valE = ' + N(f1.valE), chiedi: { d: 'Il risultato vale ' + N(f1.valE) + '. Quale valore riceverà ZF al fronte di clock?', o: ['0', '1'], g: f1.zf, no: 'ZF vale 1 soltanto quando il risultato è zero.' } });
      st.f = 4;
      P({}, 2, 'sub: memoria e scrittura', 'La memoria dati rimane inattiva. La porta E riceve valE e dstE seleziona RAX. ' + (f1.zf ? 'Poiché il risultato è zero, ZF conserverà il valore 1.' : 'Poiché il risultato è diverso da zero, ZF passerà da 1 a 0.'), { calc: 'valE = ' + N(f1.valE) + ' · nuovo ZF = ' + f1.zf });
      st.f = 5; st.pc = s1.pc; st.rax = s1.R.rax; st.zf = s1.zf;
      P({ pc: true, rax: true, zf: true }, 2, 'sub: aggiornamento del PC', 'Al fronte di clock RAX riceve ' + N(st.rax) + ', ZF riceve ' + st.zf + ' e il PC riceve valP = 0x16. Qui inizia `je`.', { calc: 'PC = valP = 0x16' });
      st.ist = 'je'; st.f = 0; st.v = { valC: p.t, valP: f2.valP, valA: null, valB: null, valE: null };
      P({ nuovi: ['valC', 'valP'] }, 3, 'je: prelievo', 'Il primo byte, 73, indica icode:ifun = 7:3, cioè `je`. Gli otto byte successivi codificano la destinazione valC = ' + H(p.t) + '. L’istruzione occupa 9 byte, quindi valP = 0x16 + 9 = 0x1F. La decodifica non legge alcun registro.',
        { calc: 'valC = ' + H(p.t) + ' · valP = 0x1F', chiedi: { d: 'Il salto deve esaminare un dato dello stato. Quale?', o: ['ZF', 'RAX', 'RBX'], g: 0, no: '`je` usa il valore di ZF lasciato da `sub`.' } });
      st.f = 2; st.v.Cnd = f2.cnd;
      P({ nuovi: ['Cnd'], zf: true }, 4, 'je: esecuzione', 'L’ALU resta inattiva. L’unità Cond legge ZF = ' + s1.zf + ' e ifun = 3, la condizione «uguale», e produce Cnd = ' + f2.cnd + '. Il salto lascia invariati i registri generali, la memoria dati e ZF.',
        { calc: 'Cnd = Cond(ZF = ' + s1.zf + ', 3) = ' + f2.cnd, chiedi: { d: 'Cnd vale ' + f2.cnd + '. Quale candidato riceverà il PC?', o: ['valC = ' + H(p.t), 'valP = 0x1F'], g: f2.cnd ? 0 : 1, no: 'Il PC riceve valC se Cnd vale 1, valP se vale 0.' } });
      st.f = 5; st.pc = fine;
      P({ pc: true }, 5, 'je: aggiornamento del PC', f2.cnd ? 'Con Cnd = 1 il salto è preso e il PC riceve valC = ' + H(p.t) + '. L’istruzione all’indirizzo 0x1F non sarà eseguita in questo passaggio.' : 'Con Cnd = 0 il salto non è preso. Il PC riceve valP = 0x1F, l’indirizzo dell’istruzione che segue in memoria. La destinazione ' + H(p.t) + ' è rimasta inutilizzata.',
        { calc: 'PC = ' + (f2.cnd ? 'valC' : 'valP') + ' = ' + H(fine), esito: ['PC = ' + H(fine), 'si'] });
      return { passi, esito: H(fine) };
    }
  },
  bilancio: {
    regola: [
      '`sub rA, rB` calcola valE = valA − valB, aggiorna ZF, deposita valE in rA attraverso la porta E e assegna al PC valP = PC + 2.',
      '`je Dest` ricava valC = Dest e valP = PC + 9, non legge registri generali, calcola Cnd da ZF e assegna al PC valC se Cnd vale 1, valP in caso contrario.'
    ],
    errori: [
      ['Attribuire a `je` la scrittura di ZF.', 'Il salto si limita a leggere ZF. Lo scrive l’ultima istruzione aritmetica o logica che lo precede.'],
      ['Assegnare al PC la destinazione in ogni caso.', 'Con Cnd = 0 il PC riceve valP, l’indirizzo dell’istruzione che segue il salto.'],
      ['Contare 10 byte per `je`.', 'Ai fini della lunghezza si contano il byte di codice e gli otto di destinazione.']
    ],
    saFare: ['Compilare la tabella delle fasi di `sub` e di `je`.', 'Calcolare Cnd a partire da ZF.', 'Indicare quale valore riceve il PC dopo un salto.'],
    esercizi: [
      { d: 'Un `je 0x200` ha inizio all’indirizzo 0x124, e ZF vale 0. Quale valore riceve il PC? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x130', giuste: ['0x12d', '12d', '12dh'],
        ok: 'Con ZF = 0 si ha Cnd = 0, e il PC riceve valP = 0x124 + 9 = 0x12D.',
        diagnosi: [
          { se: ['0x200', '200', '200h'], msg: 'La destinazione è scelta soltanto con ZF = 1. Qui ZF vale 0.' },
          { se: ['0x12e', '12e', '12eh'], msg: '`je` occupa 9 byte, perché non ha il byte dei registri.' },
          { se: ['0x124', '124', '124h'], msg: 'Questo è l’indirizzo del salto stesso. Il PC riceve valC oppure valP.' }
        ],
        altro: 'ZF determina Cnd. Con Cnd = 0 occorre sommare al PC la lunghezza di `je`.',
        indizi: ['Per `je`, Cnd vale 1 soltanto quando ZF vale 1.', 'Con Cnd = 0 il PC riceve valP.', 'valP = 0x124 + 9.'],
        svolgimento: ['ZF = 0, quindi Cnd = 0.', 'valP = 0x124 + 9 = 0x12D.', 'PC = 0x12D.'] },
      { d: 'In quale fase `je` stabilisce se il salto è preso?', guida: 'Si scelga la risposta.', o: [
        { t: 'Nella fase di esecuzione', ok: true, fb: 'L’unità Cond calcola Cnd da ZF e da ifun nella fase di esecuzione. L’aggiornamento del PC impiega poi Cnd.' },
        { t: 'Nella fase di decodifica', fb: 'La decodifica legge i registri, e `je` non ne nomina alcuno.' },
        { t: 'Nella fase di prelievo', fb: 'Il prelievo ricava valC e valP, entrambi necessari. La scelta richiede ZF, esaminato in esecuzione dopo la decodifica.' }] }
    ],
    sfida: ['cslez3_3_03_random_assembly', 'Registri sorgente e destinazione']
  }
});
