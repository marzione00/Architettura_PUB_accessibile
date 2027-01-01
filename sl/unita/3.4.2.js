'use strict';
SL.registra('3.4.2', {
  titolo: 'Il percorso dati a ciclo singolo',
  obiettivo: 'Obiettivo: ricavare gli ingressi dell’ALU dai campi dell’istruzione e seguire valE fino alla porta E o alla memoria dati.',
  concetti: [['alu', 'Gli operandi dell’ALU'], ['mux', 'Un multiplexer per ingresso'], ['bus', 'Le destinazioni del risultato']],
  filigrana: ['alu', 'bus', 'mux'],
  richiami: {
    carte: [
      { sim: 'cpu', da: 'Dall’unità 3.4.1', t: 'La CPU a ciclo singolo', d: 'Durante il ciclo la logica combinatoria prepara i risultati. Al fronte gli elementi abilitati acquisiscono i dati.' },
      { sim: 'mux', da: 'Dall’unità 3.1.2', t: 'Il multiplexer', d: 'Copia sull’uscita uno dei suoi ingressi, selezionato da un segnale di controllo.' },
      { sim: 'tabella', da: 'Dall’unità 3.3.3', t: 'Base più spostamento', d: 'In `mov rA, D(rB)` l’ALU calcola l’indirizzo valE = valB + valC.' }
    ],
    domanda: { d: 'Prima di proseguire: in `mov rax, 8(rbx)`, quali due valori somma l’ALU?', o: [
      { t: 'valB e valC', ok: true, fb: 'La base letta da RBX e lo spostamento scritto nell’istruzione.' },
      { t: 'valA e valB', fb: 'Due registri si sommano in `add`. In questo caso uno degli addendi è la costante dell’istruzione.' },
      { t: 'valC e valP', fb: 'valP è destinato al PC. L’indirizzo si ottiene dalla base e dallo spostamento.' }
    ] }
  },
  idea: {
    titolo: 'Una sola ALU per impieghi diversi',
    termini: ['alu a', 'alu b', 'mem addr'],
    testo: [
      'Il valore 8 in `mov rax, 8(rbx)` indica di quanto spostarsi rispetto alla base contenuta in RBX. In `mov rax, 8` lo stesso numero è il dato da scrivere in RAX. La CPU del corso usa la stessa ALU nei due casi. Per ricavare l’indirizzo somma 8 alla base, per trasferire la costante somma 8 a zero.',
      'Due multiplexer scelgono gli operandi. Il comando [[alu a|ALU A]] seleziona valA, valC oppure zero. Il comando [[alu b|ALU B]] seleziona valB oppure zero. Per `mov rA, rB` il primo ingresso vale zero e il secondo riceve il contenuto di rB. Per le istruzioni aritmetiche e logiche entrambi gli ingressi provengono dal banco e il campo ifun determina l’operazione, indicata da ALU fun. Le quattro forme di `mov` usano la somma. Per `je`, `nop` e `halt` il risultato dell’ALU non serve.',
      { fig: 'scena', w: 720, h: 192, titolo: 'Gli ingressi dell’ALU, istruzione per istruzione', nota: 'Per ciascuna forma che usa l’ALU, icode determina le sorgenti degli ingressi A e B.', els: [
        SL.el.nota('h0', 0, 0, 'ISTRUZIONE', 'mono'), SL.el.nota('h1', 300, 0, 'ALU A', 'mono'), SL.el.nota('h2', 520, 0, 'ALU B', 'mono'),
        SL.el.nota('a1', 0, 36, 'add, sub, and, or', 'mono minuta'), SL.el.box('b1', 300, 24, 200, 34, null, 'valA', 'on', { cls: 'stretta' }), SL.el.box('c1', 520, 24, 200, 34, null, 'valB', 'on', { cls: 'stretta' }),
        SL.el.nota('a2', 0, 76, 'mov rA, rB', 'mono minuta'), SL.el.box('b2', 300, 64, 200, 34, null, '0', 'att', { cls: 'stretta' }), SL.el.box('c2', 520, 64, 200, 34, null, 'valB', 'on', { cls: 'stretta' }),
        SL.el.nota('a3', 0, 116, 'mov rB, V', 'mono minuta'), SL.el.box('b3', 300, 104, 200, 34, null, 'valC', '', { cls: 'stretta' }), SL.el.box('c3', 520, 104, 200, 34, null, '0', 'att', { cls: 'stretta' }),
        SL.el.nota('a4', 0, 156, 'mov rA, D(rB) · mov D(rB), rA', 'mono minuta'), SL.el.box('b4', 300, 144, 200, 34, null, 'valC', '', { cls: 'stretta' }), SL.el.box('c4', 520, 144, 200, 34, null, 'valB', 'on', { cls: 'stretta' })
      ] },
      'Per le operazioni aritmetiche e logiche, le copie fra registri e i trasferimenti di costanti, la porta E del banco scrive valE nel registro di destinazione. Negli accessi ai dati, valE fornisce invece l’indirizzo [[mem addr|Mem addr]] del primo degli otto byte della parola.',
      'In `mov D(rB), rA` la base valB entra nell’ALU insieme allo spostamento valC. Il dato valA va direttamente all’ingresso Mem data della memoria. In `mov rA, D(rB)` la memoria restituisce la parola valM, che raggiunge la porta M del banco. Se la base e la destinazione coincidono, come in `mov rax, 8(rax)`, il calcolo usa il valore di RAX precedente al fronte.'
    ]
  },
  esperimento: {
    faremo: [
      'Con RBX = 0x70 entrambe le forme di `mov` che accedono alla memoria calcolano l’indirizzo 0x78. Nella lettura la memoria fornisce 0x55. Nella scrittura il dato proviene da RAX.',
      'Con gli stessi valori iniziali si possono poi confrontare `add rax, rbx`, `mov rax, rbx` e `mov rax, 291`. In tutti e tre i casi il risultato passa per la porta E. I multiplexer selezionano tre diverse coppie di operandi.'
    ],
    vedrai: [
      ['register', 'Le letture del banco', 'A sinistra compaiono le letture valA e valB e l’eventuale costante valC.'],
      ['alu', 'I multiplexer e l’ALU', 'Al centro si leggono gli ingressi selezionati e il risultato valE.'],
      ['memory', 'Le destinazioni', 'A destra si segue il dato fino alla memoria o al registro di destinazione.']
    ]
  },
  lab: {
    titolo: 'Cinque istruzioni sul percorso dati',
    scena: { w: 860, h: 290 },
    atti: ['Prelievo e decodifica', 'Gli ingressi dell’ALU', 'Il risultato valE', 'La destinazione', 'Il fronte'],
    controlli: [
      { id: 'op', tipo: 'scelta', eti: 'Istruzione', opzioni: [['add', 'add rax, rbx'], ['rr', 'mov rax, rbx'], ['ir', 'mov rax, 291'], ['mr', 'mov rax, 8(rbx)'], ['rm', 'mov 8(rbx), rax']], valore: 'rm' },
      { id: 'b', tipo: 'scelta', eti: 'RBX', opzioni: [[0x70, '0x70'], [0x200, '0x200']], valore: 0x70 },
      { id: 'v', tipo: 'scelta', eti: 'RAX', opzioni: [[0x2B, '0x2B'], [0x7, '0x7']], valore: 0x2B }
    ],
    nota: 'Il PC parte da 0x40 e ZF vale 1. La memoria dei dati contiene 0x55 nella parola che ha inizio a RBX + 8.',
    previsione: {
      domanda: (p) => { const I = SL.isa; return 'La CPU esegue `' + I.testo(SL.unita342.ist(p.op)) + '` con RBX = ' + I.esa(p.b) + ' e RAX = ' + I.esa(p.v) + '. Quale valore produce l’ALU su valE?'; },
      opzioni: (p) => { const H = SL.isa.esa; return Array.from(new Set([p.v + p.b, p.b + 8, 291, p.v, p.b])).sort((x, y) => x - y).map((v) => [v, H(v)]); }
    },
    confronto: (pred, esito, p) => { const I = SL.isa, H = I.esa, f = SL.unita342.fasi(p); return 'La previsione indicava ' + H(pred) + '. L’ALU produce valE = ' + H(esito) + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'Per `' + I.FORMA[p.op] + '` ALU A seleziona ' + SL.unita342.nomeA(p.op) + ' e ALU B seleziona ' + SL.unita342.nomeB(p.op) + '. L’ALU calcola ' + H(f.aluA) + ' + ' + H(f.aluB) + ' = ' + H(esito) + '.'); },
    costruisci(p) {
      const el = SL.el, I = SL.isa, H = I.esa, U = SL.unita342, passi = [], i = U.ist(p.op), f = U.fasi(p), mem = f.mem, op = p.op;
      const st = { let: false, mux: false, e: false, dest: false, fronte: false, ck: 'nel ciclo' };
      const dest = op === 'rm' ? 'Mem addr e Mem data' : op === 'mr' ? 'Mem addr e porta M' : 'porta E del banco';
      const quadro = (o) => [
        el.box('ra', 20, 14, 170, 66, 'valA · porta A', !st.let ? '·' : f.srcA ? H(f.valA) : 'non letto', o.letti ? 'att' : !st.let ? '' : f.srcA ? 'on' : 'off', { cls: 'stretta' }),
        el.box('rb', 20, 104, 170, 66, 'valB · porta B', !st.let ? '·' : f.srcB ? H(f.valB) : 'non letto', o.letti ? 'att' : !st.let ? '' : f.srcB ? 'on' : 'off', { cls: 'stretta' }),
        el.box('vc', 20, 206, 170, 66, 'valC', !st.let ? '·' : f.valC == null ? 'assente' : H(f.valC), o.letti ? 'att' : !st.let ? '' : f.valC == null ? 'off' : 'on', { cls: 'stretta' }),
        el.box('ma', 240, 14, 150, 66, 'MUX · ALU A', st.mux ? U.nomeA(op) + ' = ' + H(f.aluA) : '·', o.mux ? 'att' : st.mux ? 'on' : '', { cls: 'stretta' }),
        el.box('mb', 240, 104, 150, 66, 'MUX · ALU B', st.mux ? U.nomeB(op) + ' = ' + H(f.aluB) : '·', o.mux ? 'att' : st.mux ? 'on' : '', { cls: 'stretta' }),
        el.linea('l2', 390, 47, 440, 80, st.e ? 'on' : ''), el.linea('l3', 390, 137, 440, 110, st.e ? 'on' : ''),
        el.box('al', 440, 50, 130, 90, 'ALU · ' + (f.aluFun === 'add' ? 'somma' : f.aluFun), st.e ? H(f.valE) : '·', o.alu ? 'att' : st.e ? 'on' : '', { cls: 'stretta' }),
        el.linea('f0', 570, 95, 600, 95, st.dest ? 'att' : ''),
        ...(mem ? [el.linea('f1', 600, 95, 600, 47, st.dest ? 'att' : ''), el.linea('f2', 600, 47, 630, 47, st.dest ? 'att' : '')]
          : [el.linea('f3', 600, 95, 600, 239, st.dest ? 'att' : ''), el.linea('f4', 600, 239, 630, 239, st.dest ? 'att' : '')]),
        ...(op === 'mr' ? [el.linea('datoM', 737, 170, 737, 206, st.dest ? 'att' : '')] : []),
        ...(op === 'rm' ? [el.linea('datoA', 190, 47, 212, 47, st.dest ? 'att' : ''),
          el.linea('datoB', 212, 47, 212, 183, st.dest ? 'att' : ''), el.linea('datoC', 212, 183, 613, 183, st.dest ? 'att' : ''),
          el.linea('datoD', 613, 183, 613, 137, st.dest ? 'att' : ''), el.linea('datoE', 613, 137, 630, 137, st.dest ? 'att' : '')] : []),
        el.box('mi', 630, 14, 214, 66, 'memoria · Mem addr', st.dest ? (mem ? H(f.valE) : 'inattiva') : '·', !st.dest ? '' : mem ? (o.dest ? 'att' : 'on') : 'off', { cls: 'stretta' }),
        el.box('md', 630, 104, 214, 66, op === 'mr' ? 'memoria · valM' : 'memoria · Mem data', !st.dest ? '·' : op === 'rm' ? H(f.valA) : op === 'mr' ? H(f.valM) : 'inattiva', !st.dest ? '' : mem ? (o.dest ? 'att' : 'on') : 'off', { cls: 'stretta' }),
        el.box('rw', 630, 206, 214, 66, op === 'mr' ? 'banco · porta M' : 'banco · porta E', !st.dest ? '·' : op === 'rm' ? 'nessuna scrittura' : (op === 'mr' ? 'RAX ← ' + H(f.valM) : 'RAX ← ' + H(f.valE)), !st.dest ? '' : op === 'rm' ? 'off' : st.fronte ? 'att' : 'on', { cls: 'stretta' }),
        el.box('ck', 240, 196, 150, 50, 'clock', st.ck, o.fronte ? 'att' : '', { cls: 'stretta' })
      ];
      const hud = () => [['Istruzione', I.FORMA[op], 'a'], ['valE', st.e ? H(f.valE) : '·'], ['Uso di valE', st.dest ? (mem ? 'indirizzo' : 'dato') : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      st.let = true;
      P({ letti: true }, 0, 'Prelievo e decodifica', 'All’indirizzo 0x40 i byte ' + I.byteIst(i).slice(0, 2).map(I.esa2).join(' ') + ' identificano `' + I.FORMA[op] + '`. ' + (f.valC == null ? 'La forma è priva di costante.' : 'Gli otto byte successivi danno valC = ' + H(f.valC) + '.') + (f.srcA ? ' Il banco fornisce valA = R[rax] = ' + H(f.valA) + ' e valB = R[rbx] = ' + H(f.valB) + '.' : f.srcB ? ' Il banco fornisce solo valB = R[rbx] = ' + H(f.valB) + '.' : ' La costante proviene dall’istruzione, quindi il banco non deve leggere registri.'),
        { calc: f.valC == null ? (f.srcA ? 'valA = ' + H(f.valA) + ' · ' : '') + 'valB = ' + H(f.valB) : 'valC = ' + H(f.valC), chiedi: { d: 'Quale sorgente selezionerà ALU A per questa istruzione?', o: ['valA', 'valC', '0'], g: ['valA', 'valC', '0'].indexOf(U.nomeA(op)), no: 'ALU A seleziona valA per le istruzioni aritmetiche e logiche, valC per le forme di `mov` con una costante, 0 per `mov rA, rB`.' } });
      st.mux = true;
      P({ mux: true }, 1, 'Gli ingressi dell’ALU', 'Per icode = ' + I.ICODE[I.classe(op)] + ' il primo ingresso riceve ' + U.nomeA(op) + ' e il secondo ' + U.nomeB(op) + '. ' + (op === 'rm' ? 'Il dato valA va alla memoria per la scrittura.' : op === 'ir' ? 'Sommando zero a valC si trasferisce la costante.' : op === 'rr' ? 'Il banco legge RBX. La somma con zero ne conserva il valore.' : op === 'mr' ? 'Lo spostamento e la base determinano l’indirizzo. La destinazione RAX verrà scritta al fronte.' : 'Gli operandi provengono dalle due porte di lettura del banco.'), { calc: 'ALU A = ' + U.nomeA(op) + ' · ALU B = ' + U.nomeB(op) });
      st.e = true;
      P({ alu: true }, 2, 'Il risultato valE', 'L’ALU esegue la somma valE = ' + H(f.aluA) + ' + ' + H(f.aluB) + ' = ' + H(f.valE) + '. ' + (op === 'add' ? 'Il circuito prepara ZF = ' + f.zf + ' per il fronte successivo. Il flag memorizzato vale ancora 1.' : 'Anche se l’ALU esegue una somma, `mov` lascia invariato ZF.'),
        { calc: 'valE = ' + H(f.valE), chiedi: { d: 'Quale ingresso usa valE per questa istruzione?', o: ['L’ingresso degli indirizzi della memoria', 'La porta di scrittura E del banco'], g: mem ? 0 : 1, no: mem ? 'Negli accessi alla memoria valE è l’indirizzo, cioè il segnale Mem addr.' : 'Il risultato di questa istruzione è destinato a un registro, attraverso la porta E.' } });
      st.dest = true;
      P({ dest: true }, 3, 'La destinazione', op === 'rm' ? 'valE raggiunge Mem addr, e valA = ' + H(f.valA) + ' raggiunge Mem data. Mem write vale 1. La parola che ha inizio a ' + H(f.valE) + ' riceverà ' + H(f.valA) + '. Nessun registro è scritto, e dstE e dstM valgono F.' : op === 'mr' ? 'valE raggiunge Mem addr, e Mem read vale 1. La memoria fornisce la parola valM = ' + H(f.valM) + ', che raggiunge la porta M del banco con dstM uguale al numero di RAX.' : 'valE raggiunge la porta di scrittura E del banco, con dstE uguale al numero di RAX. La memoria dei dati resta inattiva.', { calc: 'segnali attivi · ' + dest });
      st.fronte = true; st.ck = 'sale ↑';
      P({ fronte: true }, 4, 'Il fronte', (op === 'rm' ? 'La parola all’indirizzo ' + H(f.valE) + ' riceve ' + H(f.valA) + ' e RAX conserva ' + H(p.v) + '.' : 'La porta ' + (op === 'mr' ? 'M' : 'E') + ' scrive ' + H(op === 'mr' ? f.valM : f.valE) + ' in RAX. La memoria dati rimane invariata.') + ' Al medesimo fronte il PC riceve valP = ' + H(f.valP) + (op === 'add' ? ' e ZF riceve ' + f.zf + '.' : ' e ZF conserva il valore 1.'),
        { calc: op === 'rm' ? 'M8[' + H(f.valE) + '] = ' + H(f.valA) : op === 'mr' ? 'RAX = ' + H(f.valM) : 'RAX = ' + H(f.valE), esito: ['valE = ' + H(f.valE), 'si'] });
      return { passi, esito: f.valE };
    }
  },
  bilancio: {
    regola: [
      'ALU A sceglie fra valA, valC e zero. ALU B sceglie fra valB e zero. Il campo ifun seleziona l’operazione aritmetica o logica. Per le quattro forme di `mov` l’ALU somma gli ingressi.',
      'Quando valE è un dato, la porta E lo scrive nel banco. Negli accessi alla memoria, valE fornisce l’indirizzo. In scrittura valA raggiunge Mem data. In lettura valM raggiunge la porta M del banco.'
    ],
    errori: [
      ['Trasmettere il dato all’ALU.', 'In `mov D(rB), rA` l’ALU calcola soltanto l’indirizzo. Il dato valA è trasmesso direttamente a Mem data.'],
      ['Ritenere che `mov rB, V` non impieghi l’ALU.', 'La costante attraversa l’ALU, che le somma zero, e giunge alla porta E come valE.'],
      ['Usare rA come sorgente del dato da caricare.', 'In `mov rA, D(rB)` la decodifica legge soltanto la base rB. Se rA e rB indicano lo stesso registro, il banco ne legge il valore iniziale come base e lo aggiorna al fronte.']
    ],
    saFare: ['Indicare i valori selezionati da ALU A e da ALU B per ogni forma di istruzione.', 'Indicare le destinazioni di valE.', 'Seguire una lettura e una scrittura della memoria lungo il percorso dati.'],
    esercizi: [
      { d: 'Per `mov rax, rbx`, quali valori sono presenti ai due ingressi dell’ALU?', guida: 'Si scelga la risposta.', o: [
        { t: 'ALU A = 0 e ALU B = valB', ok: true, fb: 'Il valore di RBX transita nell’ALU, che gli somma zero, e raggiunge la porta E.' },
        { t: 'ALU A = valA e ALU B = valB', fb: 'Due registri entrano nell’ALU soltanto per le istruzioni aritmetiche e logiche.' },
        { t: 'ALU A = valC e ALU B = 0', fb: 'Questa è la scelta per `mov rB, V`, che contiene una costante. `mov rA, rB` non ne ha.' }] },
      { d: 'La CPU esegue `mov 16(rbx), rax` con RBX = 0x300 e RAX = 0x2B. A quale indirizzo è scritto il valore 0x2B? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x320', giuste: ['0x310', '310', '310h'],
        ok: 'valE = valB + valC = 0x300 + 16 = 0x310.',
        diagnosi: [
          { se: ['0x300', '300', '300h'], msg: 'Questa è la base. Va sommato lo spostamento, 16, cioè 0x10.' },
          { se: ['0x316', '316', '316h'], msg: 'Lo spostamento 16 è decimale, e in esadecimale vale 0x10.' },
          { se: ['0x2b', '2b', '2bh'], msg: 'Questo è il dato. La domanda riguarda l’indirizzo della parola in cui è scritto.' }
        ],
        altro: 'Lo spostamento è indicato in decimale. Alla base in RBX va aggiunto 0x10.',
        indizi: ['ALU B = valB = 0x300.', 'ALU A = valC = 16 = 0x10.', '0x300 + 0x10.'],
        svolgimento: ['valB = 0x300, valC = 16 = 0x10.', 'valE = 0x300 + 0x10 = 0x310.', 'M8[0x310] = 0x2B.'] }
    ],
    sfida: ['cslez3_4_01_random_assembly', 'Ingressi dell’ALU e aggiornamento dello stack']
  }
});
SL.unita342 = {
  ist: (op) => ({ add: { n: 'add', a: 'rax', b: 'rbx' }, rr: { n: 'rr', a: 'rax', b: 'rbx' }, ir: { n: 'ir', b: 'rax', c: 291 }, mr: { n: 'mr', a: 'rax', b: 'rbx', c: 8 }, rm: { n: 'rm', a: 'rax', b: 'rbx', c: 8 } })[op],
  fasi: (p) => { const s = { R: { rax: p.v, rbx: p.b }, M: {}, zf: 1, pc: 0x40 }; s.M[p.b + 8] = 0x55; return SL.isa.fasi(SL.unita342.ist(p.op), s); },
  nomeA: (op) => (op === 'add' ? 'valA' : op === 'rr' ? '0' : 'valC'),
  nomeB: (op) => (op === 'ir' ? '0' : 'valB')
};
