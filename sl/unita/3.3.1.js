'use strict';
SL.registra('3.3.1', {
  titolo: 'Dalla logica all’ISA',
  obiettivo: 'Obiettivo: distinguere la codifica di un’istruzione dai suoi effetti e prevedere quali valori avranno RBX, ZF e PC dopo `mov`, `add` o `sub`.',
  concetti: [['file', 'Le regole fra programma e hardware'], ['register', 'Lo stato della CPU'], ['flag', 'Stato modificato e stato invariato']],
  filigrana: ['cpu', 'file', 'flag'],
  richiami: {
    carte: [
      { sim: 'register', da: 'Dall’unità 2.1.1', t: 'Lo stato architetturale', d: 'L’insieme di ciò che un programma può leggere o modificare: registri, memoria, puntatore di istruzione e flag.' },
      { sim: 'file', da: 'Dall’unità 2.1.3', t: 'La sintassi Intel', d: 'La destinazione precede la sorgente: `add rbx, rax` somma RAX a RBX e scrive il risultato in RBX.' },
      { sim: 'riproduci', da: 'Dall’unità 3.2.3', t: 'Il banco di registri', d: 'Il banco dell’unità 3.2.3 aveva due porte di lettura e una di scrittura. L’indirizzo seleziona un registro, il dato è la parola che contiene.' }
    ],
    domanda: { d: 'Prima di proseguire: nel Modulo II, quale registro contiene l’indirizzo della prossima istruzione da eseguire?', o: [
      { t: 'Il puntatore di istruzione, RIP', ok: true, fb: 'Se il programma prosegue in sequenza, RIP avanza di tanti byte quanti ne occupa l’istruzione.' },
      { t: 'Il puntatore alla pila, RSP', fb: 'RSP contiene l’indirizzo della cima della pila.' },
      { t: 'Il registro RAX', fb: 'RAX è un registro generale. Può contenere, per esempio, il risultato intero di una funzione.' }
    ] }
  },
  idea: {
    titolo: 'Le regole delle istruzioni e lo stato della CPU',
    termini: ['isa', 'cpu del caso di studio', 'contatore di programma', 'codice di stato'],
    testo: [
      'Nella CPU della dispensa i byte `61 30` indicano `sub rbx, rax`. La CPU legge RBX e RAX, sottrae il secondo valore dal primo e scrive la differenza in RBX. La codifica e gli effetti sullo stato visibile al programma fanno parte della [[isa|ISA]], dall’inglese instruction set architecture. La stessa ISA può essere realizzata con circuiti diversi.',
      'La [[cpu del caso di studio|CPU del caso di studio]] usa una variante di Y86-64, il repertorio didattico di Bryant e O’Hallaron. La dispensa adotta otto mnemonici, `mov`, `add`, `sub`, `and`, `or`, `je`, `nop` e `halt`. Con le quattro forme di `mov` si arriva a undici codifiche di base. Nelle istruzioni a due operandi la destinazione precede la sorgente, come nella sintassi Intel del Modulo II.',
      'Lo stato comprende quindici registri generali da 64 bit, la memoria, il [[contatore di programma]] (PC), il flag ZF e un [[codice di stato]] che indica se l’esecuzione può proseguire. Il PC indica da dove prelevare l’istruzione e svolge il ruolo di RIP in x86-64. Qui i registri generali arrivano a R14. La macchina x86-64 del Modulo II comprende anche R15 e usa più flag.',
      { fig: 'scena', w: 720, h: 96, titolo: 'Lo stato della CPU del caso di studio', nota: 'In `sub rbx, rax` la CPU aggiorna RBX, ZF e PC. Una scrittura può lasciare invariato il valore precedente.', els: [
        SL.el.box('s1', 0, 6, 160, 64, 'registri', '15 da 64 bit', 'on', { cls: 'stretta' }), SL.el.box('s2', 172, 6, 130, 64, 'memoria', 'byte', 'on', { cls: 'stretta' }),
        SL.el.box('s3', 314, 6, 120, 64, 'PC', 'indirizzo', 'att', { cls: 'stretta' }), SL.el.box('s4', 446, 6, 120, 64, 'flag', 'ZF', 'on', { cls: 'stretta' }), SL.el.box('s5', 578, 6, 142, 64, 'codice di stato', 'regolare', '', { cls: 'stretta' })
      ] },
      'Con RBX = −7 e RAX = 7, `add rbx, rax` produce 0 e `sub rbx, rax` produce −14. Le due operazioni, come `and` e `or`, impostano ZF a 1 se tutti i 64 bit del risultato sono zero e a 0 negli altri casi. In `mov rbx, rax` il valore 7 passa da RAX a RBX e ZF conserva il valore precedente.',
      'Ognuna delle tre istruzioni fra registri occupa due byte. Se il primo è all’indirizzo 0x40, il secondo è a 0x41 e la CPU prosegue a 0x42. RAX, la memoria dei dati e gli altri registri generali rimangono invariati.'
    ]
  },
  esperimento: {
    faremo: [
      'Ogni esecuzione parte con il PC a 0x40 e ZF a 1. I controlli assegnano i valori iniziali di RAX e RBX e scelgono una delle tre istruzioni. I passi mostrano separatamente gli effetti di una sola istruzione.',
      'Con RAX e RBX entrambi a 100, `mov` riscrive 100 e `sub` scrive 0. ZF vale 1 in entrambi i casi. La differenza fra conservare il flag e aggiornarlo emerge confrontando le due operazioni con RAX a 7.'
    ],
    vedrai: [
      ['file', 'L’istruzione', 'In alto: il testo dell’istruzione e i suoi due byte.'],
      ['register', 'I registri', 'Al centro: RAX, RBX e il contatore di programma.'],
      ['flag', 'Il flag', 'A destra: ZF, prima e dopo l’istruzione.']
    ]
  },
  lab: {
    titolo: 'Tre istruzioni sul medesimo stato',
    scena: { w: 860, h: 290 },
    atti: ['Lo stato iniziale', 'Che cosa legge', 'Che cosa scrive', 'Il flag ZF', 'Il contatore di programma'],
    controlli: [
      { id: 'op', tipo: 'scelta', eti: 'Istruzione', opzioni: [['add', 'add rbx, rax'], ['sub', 'sub rbx, rax'], ['rr', 'mov rbx, rax']], valore: 'add' },
      { id: 'a', tipo: 'scelta', eti: 'RAX', opzioni: [[7, '7'], [0, '0'], [-3, '−3'], [100, '100']], valore: 7 },
      { id: 'b', tipo: 'scelta', eti: 'RBX', opzioni: [[-7, '−7'], [5, '5'], [100, '100']], valore: -7 }
    ],
    nota: 'I cinque passi descrivono gli effetti sullo stato. I numeri nei registri sono letti con segno e i byte del programma sono in esadecimale.',
    previsione: {
      domanda: (p) => 'Lo stato iniziale è RAX = ' + SL.isa.num(p.a) + ' e RBX = ' + SL.isa.num(p.b) + '. La CPU esegue `' + SL.isa.testo({ n: p.op, a: 'rbx', b: 'rax' }) + '`. Quanto vale RBX al termine?',
      opzioni: (p) => Array.from(new Set([p.a, p.b, p.a + p.b, p.b - p.a, p.a - p.b])).sort((x, y) => x - y).map((v) => [v, SL.isa.num(v)])
    },
    confronto: (pred, esito, p) => { const N = SL.isa.num, PA = (v) => (v < 0 ? '(' + N(v) + ')' : N(v)); return 'La previsione indicava ' + N(pred) + '. Al termine RBX vale ' + N(esito) + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.op === 'rr' ? '`mov rbx, rax` copia il secondo operando, RAX, nel primo, RBX.' : p.op === 'add' ? '`add rbx, rax` somma RAX a RBX: ' + N(p.b) + ' + ' + PA(p.a) + '.' : '`sub rbx, rax` sottrae il secondo operando dal primo: RBX − RAX, cioè ' + N(p.b) + ' − ' + PA(p.a) + '.'); },
    costruisci(p) {
      const el = SL.el, I = SL.isa, N = I.num, passi = [], ist = { n: p.op, a: 'rbx', b: 'rax' }, byte = I.byteIst(ist).map(I.esa2).join(' ');
      const arit = p.op !== 'rr', s0 = { R: { rax: p.a, rbx: p.b }, M: {}, zf: 1, pc: 0x40 }, f = I.fasi(ist, s0), r = f.valE, PA = (v) => (v < 0 ? '(' + N(v) + ')' : N(v));
      const st = { rbx: p.b, zf: 1, pc: 0x40 };
      const quadro = (o) => [
        el.box('i', 20, 8, 400, 66, 'istruzione all’indirizzo 0x40', I.testo(ist), 'on', { cls: 'stretta' }), el.box('by', 440, 8, 200, 66, 'i suoi byte', byte, o.pc ? 'att' : '', { cls: 'stretta' }),
        el.box('rb', 20, 100, 200, 76, 'RBX · destinazione', N(st.rbx), o.leggiB || o.scrivi ? 'att' : 'on', { cls: 'stretta' }),
        el.box('ra', 240, 100, 200, 76, 'RAX · secondo operando', N(p.a), o.leggiA ? 'att' : 'on', { cls: 'stretta' }),
        el.box('pc', 20, 200, 200, 76, 'PC', I.esa(st.pc), o.pc ? 'att' : 'on', { cls: 'stretta' }),
        el.box('al', 240, 200, 200, 76, arit ? 'ALU' : 'copia', o.calc ? (arit ? N(p.b) + (p.op === 'add' ? ' + ' : ' − ') + PA(p.a) : N(p.a)) : '·', o.calc ? 'att' : '', { cls: 'stretta' }),
        el.box('zf', 480, 100, 160, 76, 'ZF', String(st.zf), o.zf && arit ? 'att' : st.zf ? 'on' : '', { cls: 'stretta' }),
        el.nota('tn', 480, 222, o.fine ? 'RAX e memoria invariati' : '', 'mono minuta')
      ];
      const hud = () => [['PC', I.esa(st.pc), 'a'], ['RBX', N(st.rbx), 'c'], ['ZF', String(st.zf)]];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Lo stato di partenza', 'Il PC vale 0x40, e a quell’indirizzo si trova l’istruzione `' + I.testo(ist) + '`. I registri contengono RAX = ' + N(p.a) + ' e RBX = ' + N(p.b) + '. ZF, lasciato da un’istruzione precedente, vale 1.',
        { chiedi: { d: 'In `' + I.testo(ist) + '`, quale registro riceverà il risultato?', o: ['RAX', 'RBX'], g: 1, no: 'Nella CPU del caso di studio, come nella sintassi Intel, il primo operando è la destinazione.' } });
      P({ leggiA: true, leggiB: arit, calc: true }, 1, arit ? 'Legge due registri' : 'Legge un registro', arit ? 'L’istruzione legge entrambi i registri: RBX, che vale ' + N(p.b) + ', e RAX, che vale ' + N(p.a) + '. L’ALU calcola ' + (p.op === 'add' ? 'RBX + RAX' : 'RBX − RAX') + ' = ' + N(p.b) + (p.op === 'add' ? ' + ' : ' − ') + PA(p.a) + ' = ' + N(r) + '.' : 'L’istruzione legge soltanto il secondo operando, RAX, che vale ' + N(p.a) + '. Il contenuto precedente di RBX è irrilevante.', { calc: arit ? N(p.b) + (p.op === 'add' ? ' + ' : ' − ') + PA(p.a) + ' = ' + N(r) : 'valore da copiare: ' + N(p.a) });
      st.rbx = r;
      P({ scrivi: true, calc: true }, 2, 'Scrittura in RBX', 'L’istruzione scrive ' + N(r) + ' in RBX. ' + (r === p.b ? 'Il registro conteneva già questo valore.' : 'Il valore precedente era ' + N(p.b) + '.') + ' RAX è stato soltanto letto e conserva ' + N(p.a) + '.',
        { calc: 'RBX = ' + N(r), chiedi: { d: arit ? 'Il risultato vale ' + N(r) + '. Quanto varrà ZF?' : '`mov` è una copia. Quale effetto ha su ZF?', o: arit ? ['0', '1'] : ['ZF resta invariato', 'ZF è azzerato'], g: arit ? f.zf : 0, no: arit ? 'ZF vale 1 soltanto quando il risultato è zero.' : 'Soltanto le istruzioni aritmetiche e logiche scrivono ZF.' } });
      st.zf = f.zf;
      P({ zf: true }, 3, arit ? 'L’aggiornamento di ZF' : 'ZF invariato', arit ? (f.zf ? 'Il risultato è zero. L’operazione scrive 1 in ZF, che valeva già 1.' : 'Il risultato vale ' + N(r) + '. Poiché almeno un bit è a 1, ZF passa da 1 a 0.') : 'La copia in RBX lascia ZF a 1, indipendentemente dal dato copiato. Un eventuale `je` leggerebbe il flag lasciato dall’ultima operazione aritmetica o logica.',
        { calc: 'ZF = ' + st.zf, chiedi: { d: 'L’istruzione occupa due byte, e il PC vale 0x40. Quanto varrà il PC al termine?', o: ['0x41', '0x42', '0x4A'], g: 1, no: 'Il PC avanza della lunghezza dell’istruzione: 0x40 + 2 = 0x42.' } });
      st.pc = f.pcNuovo;
      P({ pc: true, fine: true }, 4, 'L’avanzamento del PC', 'I byte ' + byte + ' occupano gli indirizzi 0x40 e 0x41. Il PC passa a 0x42. ' + (r === p.b && st.zf === 1 ? 'Solo il PC cambia valore.' : 'Alla fine RBX vale ' + N(r) + ' e ZF vale ' + st.zf + '.') + ' RAX e la memoria dei dati conservano i valori iniziali.',
        { calc: 'PC = 0x40 + 2 = 0x42', esito: ['RBX = ' + N(r), 'si'] });
      return { passi, esito: r };
    }
  },
  bilancio: {
    regola: [
      'Una ISA stabilisce, per ogni istruzione, la rappresentazione in bit e l’effetto sullo stato. Lo stato della CPU del caso di studio comprende quindici registri, la memoria, il PC, il flag ZF e un codice di stato.',
      'Nelle istruzioni a due operandi la destinazione è a sinistra. `sub rbx, rax` calcola RBX − RAX e aggiorna ZF. `mov rbx, rax` copia RAX in RBX e conserva ZF.'
    ],
    errori: [
      ['Leggere gli operandi nell’ordine della sorgente seguita dalla destinazione.', 'In `add rbx, rax` la destinazione è RBX, l’operando di sinistra.'],
      ['Attendersi che ogni istruzione modifichi ZF.', 'Le copie come `mov` lasciano ZF invariato.'],
      ['Trascurare il PC.', 'In queste tre istruzioni il PC avanza di due byte. Un salto può portarlo altrove e `halt` arresta l’esecuzione.']
    ],
    saFare: ['Elencare le parti dello stato della CPU del caso di studio.', 'Individuare la destinazione e il secondo operando di un’istruzione.', 'Prevedere registri, ZF e PC dopo `mov`, `add` e `sub`.'],
    esercizi: [
      { d: 'Il registro RAX vale 5 e RBX vale 12. Dopo `sub rbx, rax`, quanto vale RBX?', segnaposto: 'Un numero', giuste: ['7', 'sette'],
        ok: '`sub rbx, rax` calcola RBX − RAX: 12 − 5 = 7.',
        diagnosi: [
          { se: ['-7', '−7'], msg: '−7 è il risultato di RAX − RBX. Per `sub rbx, rax` si calcola RBX − RAX.' },
          { se: ['17', 'diciassette'], msg: 'Questa è la somma. `sub` calcola una differenza.' },
          { se: ['5', 'cinque'], msg: 'Questo è il valore di RAX, che resta invariato. La domanda riguarda RBX.' }
        ],
        altro: 'Dal valore iniziale di RBX si sottragga il contenuto di RAX.',
        indizi: ['La destinazione è RBX, il secondo operando è RAX.', '`sub` calcola il primo operando meno il secondo.', '12 − 5.'],
        svolgimento: ['Destinazione: RBX = 12. Secondo operando: RAX = 5.', 'RBX − RAX = 12 − 5 = 7.', 'RBX = 7, e ZF = 0.'] },
      { d: 'Quale di queste istruzioni non scrive ZF, qualunque sia il risultato?', guida: 'Si scelga la risposta.', o: [
        { t: 'mov rbx, rax', ok: true, fb: 'È una copia fra registri, e le copie lasciano invariato ZF.' },
        { t: 'add rbx, rax', fb: 'Le istruzioni aritmetiche aggiornano ZF secondo il risultato.' },
        { t: 'sub rbx, rax', fb: 'Anche la differenza è calcolata dall’ALU, che aggiorna ZF.' }] }
    ],
    sfida: ['cslez3_3_04_random_assembly', 'Operazioni Y86-64 e codici di condizione']
  }
});
