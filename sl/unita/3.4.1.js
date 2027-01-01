'use strict';
SL.registra('3.4.1', {
  titolo: 'Dalle fasi dell’ISA a una macchina sincrona',
  obiettivo: 'Obiettivo: distinguere i valori calcolati durante un ciclo da quelli conservati nei registri prima e dopo il fronte di salita.',
  concetti: [['cpu', 'Sei fasi, un solo ciclo'], ['bus', 'Segnali che si propagano'], ['clock', 'Lo stato cambia al fronte']],
  filigrana: ['cpu', 'clock', 'strati'],
  richiami: {
    carte: [
      { sim: 'strati', da: 'Dall’unità 3.3.3', t: 'Le sei fasi', d: 'La tabella di un’istruzione distingue prelievo, decodifica, esecuzione, memoria, scrittura e aggiornamento del PC.' },
      { sim: 'clock', da: 'Dall’unità 3.2.2', t: 'Il fronte del clock', d: 'Un flip-flop campiona il dato al fronte di salita. L’uscita si assesta dopo il ritardo del dispositivo.' },
      { sim: 'register', da: 'Dall’unità 3.2.3', t: 'Il banco di registri', d: 'Le porte di lettura forniscono i dati senza attendere il clock. Al fronte scrivono solo le porte abilitate.' }
    ],
    domanda: { d: 'Prima di proseguire: in `sub rbx, rax`, con RAX = 9 e RBX = 4, che cosa calcola l’ALU?', o: [
      { t: '4 − 9 = −5', ok: true, fb: '`sub` sottrae il secondo operando dal primo. Qui calcola RBX − RAX.' },
      { t: '9 − 4 = 5', fb: 'Il secondo operando, RAX, è sottratto dal primo, RBX.' },
      { t: '4 + 9 = 13', fb: '`sub` calcola una differenza.' }
    ] }
  },
  idea: {
    titolo: 'L’intera istruzione fra due fronti',
    termini: ['cpu a ciclo singolo'],
    testo: [
      'Con RBX = 4 e RAX = 9, la sottrazione `sub rbx, rax` produce −5. Per un tratto del ciclo l’uscita dell’ALU vale già −5 mentre RBX contiene ancora 4. La differenza fra questi due valori permette di seguire il passaggio da uno stato della CPU al successivo.',
      'In una [[cpu a ciclo singolo|CPU a ciclo singolo]] le sei fasi di un’istruzione si svolgono fra due fronti di salita consecutivi. La memoria delle istruzioni fornisce i byte a partire dal PC. Nel modello del corso la lettura delle istruzioni, dei registri e dei dati è combinatoria. Come l’ALU e i multiplexer, i circuiti di lettura rispondono alle variazioni degli ingressi dopo un ritardo di propagazione.',
      { fig: 'scena', w: 720, h: 198, titolo: 'Dai segnali allo stato della CPU', nota: 'Ogni riga collega un valore alla sua destinazione. Il clock è comune. L’istruzione determina quali scritture sono abilitate.', els: [
        SL.el.nota('h1', 10, 0, 'DURANTE IL CICLO', 'mono'), SL.el.nota('h2', 410, 0, 'AL FRONTE DI SALITA', 'mono'),
        ...[
          ['Indirizzo successivo', 'PC'],
          ['Risultato valE o dato letto valM', 'Registro di destinazione'],
          ['Confronto del risultato con zero', 'Flag ZF'],
          ['Indirizzo valE e dato valA', 'Memoria dati in scrittura']
        ].flatMap(([dato, stato], k) => {
          const y = 28 + k * 42;
          return [SL.el.box('d' + k, 0, y, 350, 36, null, dato, 'on', { cls: 'stretta' }),
            { ...SL.el.linea('l' + k, 350, y + 18, 400, y + 18, 'on'), desc: false },
            SL.el.box('s' + k, 400, y, 318, 36, null, stato, 'att', { cls: 'stretta' })];
        })
      ] },
      'Le fasi descrivono dipendenze fra operazioni. Alcuni calcoli possono procedere in parallelo. Per esempio, appena è nota la lunghezza di `sub`, un sommatore può calcolare valP = PC + 2 mentre il banco fornisce gli operandi all’ALU. La sottrazione produce valE e il circuito che controlla se il risultato è nullo prepara il nuovo valore di ZF.',
      'Al fronte successivo gli elementi abilitati acquisiscono insieme i valori preparati. Le operazioni aritmetiche e logiche aggiornano ZF. Solo `mov D(rB), rA` scrive nella memoria dati. Una porta del banco con destinazione F non scrive alcun registro. In caso di errore intervengono i controlli dell’unità 3.3.4.',
      'Nel programma della dispensa, all’inizio del terzo ciclo il PC vale 0x14, RDX vale 0x200, RBX vale 0x100 e ZF vale 1. Durante il ciclo `sub rdx, rbx` prepara 0x100, ZF = 0 e il prossimo PC = 0x16. Al fronte la CPU acquisisce questi valori. Nel quarto ciclo `je` legge quindi ZF = 0 e prepara il PC = 0x1F, che sarà acquisito al fronte seguente.'
    ]
  },
  esperimento: {
    faremo: [
      'Il laboratorio usa `sub rbx, rax` all’indirizzo 0x40. Le due righe dei segnali e dello stato permettono di confrontare valE e RBX nello stesso istante.',
      'Con RAX = 9 e RBX = 4 si ottiene un risultato negativo. Con entrambi i registri a 4 la differenza è zero e ZF riceve di nuovo il valore 1. Una scrittura abilitata può quindi lasciare invariato il contenuto del registro.'
    ],
    vedrai: [
      ['strati', 'Le fasi attraversate', 'La prima riga indica l’operazione in esame.'],
      ['bus', 'I segnali', 'La seconda riga mostra i valori calcolati durante il ciclo.'],
      ['register', 'Lo stato', 'In basso compaiono PC, registri, ZF e i valori pronti per il fronte.']
    ]
  },
  lab: {
    titolo: 'Una sottrazione in un solo ciclo',
    scena: { w: 860, h: 300 },
    atti: ['L’inizio del ciclo', 'I segnali si propagano', 'I valori sono disponibili', 'Il fronte', 'Il ciclo successivo'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'RAX', opzioni: [[9, '9'], [4, '4'], [-2, '−2']], valore: 9 },
      { id: 'b', tipo: 'scelta', eti: 'RBX', opzioni: [[4, '4'], [9, '9']], valore: 4 }
    ],
    nota: 'I sette passi descrivono un ciclo e l’inizio del successivo. All’inizio ZF vale 1 e il PC vale 0x40. Dopo ogni fronte si mostrano le uscite assestate.',
    previsione: {
      domanda: (p) => 'La CPU a ciclo singolo sta eseguendo `sub rbx, rax` con RAX = ' + SL.isa.num(p.a) + ' e RBX = ' + p.b + '. L’ALU ha appena prodotto valE, e il fronte del clock deve ancora giungere. Che cosa contiene RBX in questo istante?',
      opzioni: (p) => Array.from(new Set([p.b, p.b - p.a, p.a])).sort((x, y) => x - y).map((v) => [v, SL.isa.num(v)])
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + SL.isa.num(pred) + '. Prima del fronte RBX contiene ' + SL.isa.num(esito) + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'Il risultato ' + SL.isa.num(p.b - p.a) + ' è valE, un valore sui fili. Il registro lo cattura soltanto al fronte, e fino ad allora conserva il contenuto precedente.'),
    costruisci(p) {
      const el = SL.el, N = SL.isa.num, passi = [], FASI = ['prelievo', 'decodifica', 'esecuzione', 'memoria', 'scrittura', 'PC'], I = SL.isa;
      const ist = { n: 'sub', a: 'rbx', b: 'rax' }, s0 = { R: { rax: p.a, rbx: p.b }, zf: 1, pc: 0x40, M: {} };
      const s1 = I.esegui(ist, s0), { valE: r, zf, valP } = s1.f;
      const st = { f: -1, s: {}, rbx: p.b, zf: 1, pc: 0x40, att: false, ck: 'dopo il fronte' };
      const quadro = (o) => {
        const els = [];
        FASI.forEach((n, k) => els.push(el.box('f' + k, 20 + k * 138, 0, 130, 40, null, n, k === st.f ? 'att' : k < st.f ? 'on' : '', { cls: 'stretta' })));
        [['byte', 'byte letti'], ['valA', 'valA'], ['valB', 'valB'], ['valE', 'valE'], ['cc', 'ZF calcolato'], ['valP', 'valP']].forEach((x, k) => els.push(el.box('s' + x[0], 20 + k * 138, 54, 130, 62, x[1], st.s[x[0]] == null ? '·' : st.s[x[0]], (o.nuovi || []).includes(x[0]) ? 'att' : st.s[x[0]] == null ? '' : 'on', { cls: 'stretta' })));
        els.push(el.nota('ts', 20, 132, 'STATO · CAMBIA SOLTANTO AL FRONTE', 'mono', o.fronte ? 'att' : ''),
          el.box('pc', 20, 160, 150, 66, 'PC', '0x' + st.pc.toString(16).toUpperCase(), o.fronte ? 'att' : 'on', { cls: 'stretta' }),
          el.box('rb', 180, 160, 150, 66, 'RBX', N(st.rbx), o.fronte ? 'att' : 'on', { cls: 'stretta' }),
          el.box('ra', 340, 160, 150, 66, 'RAX', N(p.a), 'on', { cls: 'stretta' }),
          el.box('cc', 500, 160, 190, 66, 'ZF', String(st.zf), o.fronte ? 'att' : 'on', { cls: 'stretta' }),
          el.box('ck', 700, 160, 146, 66, 'clock', st.ck, o.fronte ? 'att' : '', { cls: 'stretta' }),
          el.nota('p1', 28, 238, st.att ? 'nuovo PC 0x42' : '', 'mono minuta', 'att'), el.nota('p2', 188, 238, st.att ? 'nuovo RBX ' + N(r) : '', 'mono minuta', 'att'), el.nota('p3', 508, 238, st.att ? 'nuovo ZF ' + zf : '', 'mono minuta', 'att'));
        if (el.testo) {
          els.filter(e => /^f\d$/.test(e.id) || e.t === 'box' && e.txt === '·').forEach(e => { e.desc = false; });
          if (st.f >= 0) els.push(el.testo('fase', 'Fase in esame, ' + FASI[st.f] + '.'));
        }
        return els;
      };
      const hud = () => [['Fase', st.f < 0 ? 'inizio' : FASI[st.f], 'a'], ['valE', st.s.valE == null ? '·' : st.s.valE], ['RBX', N(st.rbx), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const PA = p.a < 0 ? '(' + N(p.a) + ')' : String(p.a);

      P({}, 0, 'Un fronte è appena trascorso', 'All’inizio del ciclo le uscite dei registri si sono assestate. Si leggono PC = 0x40, RAX = ' + N(p.a) + ', RBX = ' + p.b + ', ZF = 1. Da questo istante e fino al prossimo fronte lo stato resterà invariato, mentre i segnali attraversano la logica.',
        { chiedi: { d: 'Durante il ciclo, quale elemento fornisce l’indirizzo dal quale leggere l’istruzione?', o: ['Il PC', 'Il registro RAX', 'L’ALU'], g: 0, no: 'Il PC contiene l’indirizzo dell’istruzione da prelevare, e resta invariato per tutto il ciclo.' } });
      st.f = 0; st.ck = 'nel ciclo'; st.s.byte = I.byteIst(ist).map(I.esa2).join(' '); st.s.valP = I.esa(valP);
      P({ nuovi: ['byte', 'valP'] }, 1, 'Prelievo', 'All’indirizzo 0x40 si leggono i byte 61 e 30. Il primo identifica `sub` con icode 6 e ifun 1. Il secondo indica rA = RBX, il registro numero 3, e rB = RAX, il registro numero 0. Un sommatore dedicato calcola valP = 0x40 + 2 = 0x42.', { calc: 'icode 6 · ifun 1 · valP = 0x42' });
      st.f = 1; st.s.valA = String(p.b); st.s.valB = N(p.a);
      P({ nuovi: ['valA', 'valB'] }, 1, 'Decodifica', 'I numeri dei due registri giungono alle porte di lettura A e B del banco. Si ottengono valA = R[rbx] = ' + p.b + ' e valB = R[rax] = ' + N(p.a) + '. La lettura è combinatoria e avviene senza attendere alcun fronte.', { calc: 'valA = ' + p.b + ' · valB = ' + N(p.a) });
      st.f = 2; st.s.valE = N(r); st.s.cc = String(zf);
      P({ nuovi: ['valE', 'cc'] }, 1, 'Esecuzione', 'L’ALU calcola valE = valA − valB = ' + p.b + ' − ' + PA + ' = ' + N(r) + '. Il circuito di confronto con zero prepara il valore ' + zf + ' all’ingresso di ZF.',
        { calc: 'valE = ' + p.b + ' − ' + PA + ' = ' + N(r), chiedi: { d: 'L’ALU ha prodotto valE = ' + N(r) + '. In questo istante RBX ha già acquisito il risultato?', o: ['Sì', 'No'], g: 1, no: 'Il registro cambia soltanto al fronte. Per il momento contiene ancora ' + p.b + '.' } });
      st.f = 4; st.att = true; st.ck = 'prima di salire';
      P({ nuovi: ['valE', 'cc', 'valP'] }, 2, 'I valori pronti per la scrittura', 'La memoria dati rimane inattiva. La porta E del banco riceve valE e dstE seleziona RBX. Il nuovo valore del flag è pronto all’ingresso di ZF e valP all’ingresso del PC. I registri conservano ancora i contenuti iniziali.', { calc: 'in attesa del fronte · RBX, ZF, PC' });
      st.f = 5; st.rbx = s1.R.rbx; st.zf = s1.zf; st.pc = s1.pc; st.att = false; st.ck = 'salita ↑';
      P({ fronte: true }, 3, 'Il fronte di salita', 'Il fronte di salita fa acquisire insieme i tre valori. Dopo il ritardo di uscita, RBX contiene ' + N(r) + ' e il PC vale 0x42. ' + (zf ? 'Il risultato è zero, quindi ZF riceve ancora 1.' : 'Il risultato è diverso da zero, quindi ZF passa da 1 a 0.'), { calc: 'RBX = ' + N(r) + ' · ZF = ' + zf + ' · PC = 0x42' });
      st.f = -1; st.s = {}; st.ck = 'dopo il fronte';
      P({}, 4, 'Il ciclo successivo', 'Il prelievo riparte dall’indirizzo 0x42. Se l’istruzione successiva legge RBX, il banco le fornisce ' + N(r) + '. RAX conserva il valore ' + N(p.a) + '.',
        { calc: 'PC = 0x42', esito: ['RBX = ' + N(r) + ' dopo il fronte', 'si'] });
      return { passi, esito: p.b };
    }
  },
  bilancio: {
    regola: [
      'Fra due fronti consecutivi la logica combinatoria prepara i risultati di un’istruzione. Al fronte di salita gli elementi di stato abilitati acquisiscono i dati ai rispettivi ingressi.',
      'La CPU conserva i dati fra i cicli nel PC, nei registri generali, in ZF e nella memoria dati. Il codice di stato segnala l’esito dell’istruzione.'
    ],
    errori: [
      ['Ritenere che le sei fasi occupino sei cicli.', 'Nella CPU a ciclo singolo le sei fasi descrivono il lavoro svolto entro un solo periodo. Alcuni segnali si propagano in parallelo.'],
      ['Ritenere che valE entri immediatamente nel registro.', 'Fino al fronte valE è un valore sui fili, e il registro conserva il contenuto precedente.'],
      ['Attendersi aggiornamenti in istanti diversi.', 'Per `sub` il registro di destinazione, ZF e PC acquisiscono i dati al medesimo fronte, anche se un valore si ripete.']
    ],
    saFare: ['Elencare gli elementi di stato della CPU a ciclo singolo.', 'Distinguere un valore sui fili da un valore memorizzato.', 'Indicare che cosa cambia al fronte per un’operazione aritmetica.'],
    esercizi: [
      { d: 'Nella CPU a ciclo singolo, quale di questi valori è memorizzato al fronte di salita?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il contenuto del registro di destinazione', ok: true, fb: 'Il banco dei registri è un elemento di stato. La porta abilitata scrive al fronte.' },
        { t: 'L’uscita dell’ALU, valE', fb: 'L’ALU è combinatoria. La sua uscita segue gli ingressi durante il ciclo.' },
        { t: 'I valori letti dal banco, valA e valB', fb: 'La lettura del banco è combinatoria, e segue gli indirizzi presentati alle porte.' }] },
      { d: 'La CPU a ciclo singolo esegue `sub rbx, rax` con RAX = 3 e RBX = 10. Quanto vale RBX dopo il fronte che chiude il ciclo, a uscite assestate?', segnaposto: 'Un numero', giuste: ['7', 'sette'],
        ok: 'valE = valA − valB = 10 − 3 = 7, e al fronte RBX lo cattura.',
        diagnosi: [
          { se: ['-7', '−7'], msg: '−7 corrisponde a RAX − RBX. `sub` sottrae il secondo operando dal primo.' },
          { se: ['10', 'dieci'], msg: 'Questo è il contenuto prima del fronte. Dopo il fronte il registro contiene valE.' },
          { se: ['13', 'tredici'], msg: 'Questa è la somma. `sub` calcola una differenza.' }
        ],
        altro: 'Al fronte RBX riceve la differenza fra il contenuto iniziale di RBX e quello di RAX.',
        indizi: ['valA è il contenuto di RBX, valB quello di RAX.', 'valE = valA − valB.', '10 − 3.'],
        svolgimento: ['valA = 10, valB = 3.', 'valE = 10 − 3 = 7.', 'Al fronte: RBX = 7.'] }
    ],
    sfida: ['cslez3_4_05_random_assembly', 'Selezione del PC e stato successivo']
  }
});
