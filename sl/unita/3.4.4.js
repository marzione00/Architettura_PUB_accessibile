'use strict';
SL.registra('3.4.4', {
  titolo: 'Equazioni di controllo, traccia e verifica',
  obiettivo: 'Obiettivo: ricavare i segnali che governano una lettura o una scrittura e verificare gli effetti su registri, memoria e PC.',
  concetti: [['mux', 'Regole di selezione'], ['memory', 'Indirizzo e direzione'], ['lente', 'La verifica mediante una traccia']],
  filigrana: ['mux', 'memory', 'tabella'],
  richiami: {
    carte: [
      { sim: 'alu', da: 'Dall’unità 3.4.2', t: 'Gli ingressi dell’ALU', d: 'Per accedere ai dati l’ALU somma lo spostamento valC, selezionato da ALU A, e la base valB, selezionata da ALU B.' },
      { sim: 'mux', da: 'Dall’unità 3.1.4', t: 'I segnali di controllo', d: 'L’unità di controllo legge l’istruzione e ne ricava i comandi per i blocchi del percorso dati.' },
      { sim: 'tabella', da: 'Dall’unità 3.3.3', t: 'La lettura dalla memoria', d: '`mov rA, D(rB)` legge la parola valM all’indirizzo valE e la deposita in rA attraverso la porta M.' }
    ],
    domanda: { d: 'Prima di proseguire: in `mov rax, 8(rbx)`, attraverso quale porta del banco è scritto RAX?', o: [
      { t: 'La porta M, che riceve valM', ok: true, fb: 'La porta M scrive la parola valM nel registro indicato da dstM.' },
      { t: 'La porta E, che riceve valE', fb: 'valE è l’indirizzo della parola. Il dato letto è valM.' },
      { t: 'La memoria scrive direttamente nel registro', fb: 'Ogni scrittura di un registro passa da una porta del banco.' }
    ] }
  },
  idea: {
    titolo: 'Poche regole per l’intero percorso dati',
    termini: ['equazione di controllo'],
    testo: [
      'I byte 40 03 e 50 03, seguiti dallo stesso spostamento, indicano gli stessi registri e portano al medesimo indirizzo. Il primo codice richiede una lettura, il secondo una scrittura. Nella CPU del corso circuiti combinatori ricavano dai campi dell’istruzione i comandi da inviare ai blocchi del percorso dati. Per questo si parla di controllo cablato. Una [[equazione di controllo]] esprime la regola che determina un singolo segnale.',
      'Nel prelievo, Instr valid verifica che icode indichi una categoria prevista. La validità della codifica richiede anche i controlli su ifun e sui campi dei registri dell’unità 3.3.4. Need regids vale 1 per le categorie da 2 a 6. Need valC vale 1 per 3, 4, 5 e 7. Per icode = 4 e icode = 5 entrambi valgono 1, quindi la lunghezza è 1 + 1 + 8 = 10 byte.',
      'Il codice 6 seleziona valA e valB per l’ALU e abilita l’aggiornamento di ZF. A parità di categoria, ifun distingue somma, sottrazione, AND e OR. Le categorie 4 e 5 selezionano invece valC e valB. L’ALU calcola l’indirizzo valE e Set ZF rimane a 0.',
      'Per un accesso valido, Mem addr riceve valE. Il comando Mem read vale 1 se icode = 4 e Mem write vale 1 se icode = 5. Solo in scrittura serve anche il dato valA su Mem data. Per le altre categorie i due comandi valgono zero. Se la parola supera il limite della memoria, SADR blocca la scrittura anche quando la categoria la richiede.',
      { fig: 'scena', w: 720, h: 190, titolo: 'Una lettura e una scrittura a confronto', nota: 'L’ALU opera in modo identico. Solo la lettura abilita una porta di scrittura del banco.', els: [
        SL.el.nota('h1', 230, 0, 'mov rA, D(rB)', 'mono'), SL.el.nota('h2', 480, 0, 'mov D(rB), rA', 'mono'),
        SL.el.nota('r1', 0, 34, 'ALU A · ALU B', 'mono minuta'), SL.el.box('a1', 230, 22, 230, 34, null, 'valC · valB', 'on', { cls: 'stretta' }), SL.el.box('b1', 480, 22, 230, 34, null, 'valC · valB', 'on', { cls: 'stretta' }),
        SL.el.nota('r2', 0, 74, 'Mem read · Mem write', 'mono minuta'), SL.el.box('a2', 230, 62, 230, 34, null, '1 · 0', 'att', { cls: 'stretta' }), SL.el.box('b2', 480, 62, 230, 34, null, '0 · 1', 'att', { cls: 'stretta' }),
        SL.el.nota('r3', 0, 114, 'dstE · porta E', 'mono minuta'), SL.el.box('a3', 230, 102, 230, 34, null, 'F', '', { cls: 'stretta' }), SL.el.box('b3', 480, 102, 230, 34, null, 'F', '', { cls: 'stretta' }),
        SL.el.nota('r4', 0, 154, 'dstM · porta M', 'mono minuta'), SL.el.box('a4', 230, 142, 230, 34, null, 'rA', 'att', { cls: 'stretta' }), SL.el.box('b4', 480, 142, 230, 34, null, 'F', '', { cls: 'stretta' })
      ] },
      'I campi dstE e dstM indicano i numeri dei registri destinatari. La porta E riceve valE e seleziona rA per le operazioni aritmetiche e logiche e per `mov rA, rB`, oppure rB per `mov rB, V`. La porta M riceve valM e seleziona rA solo per `mov rA, D(rB)`. Per ciascuna porta il codice F esclude la scrittura.',
      'Nel quinto ciclo dell’esempio della dispensa il PC vale 0x1F, RBX e RDX valgono entrambi 0x100 e ZF vale 0. Per `mov 0(rdx), rbx`, valA e valE coincidono. Uno scambio fra dato e indirizzo potrebbe quindi sfuggire alla verifica. Al fronte la memoria riceve 0x100 a partire da 0x100, il PC passa a 0x29 e ZF rimane a 0. Per verificare i collegamenti conviene ripetere la traccia con valori diversi per la base e il dato.'
    ]
  },
  esperimento: {
    faremo: [
      'Con RBX = 0x60 l’accesso inizia a 0x68. Se RAX vale 0x2B e la parola in memoria vale 0x51, i due versi del trasferimento si distinguono osservando quale dei valori compare sia in RAX sia in memoria dopo il fronte.',
      'Impostando anche la parola in memoria a 0x2B, i contenuti da confrontare diventano uguali. Per capire quale scrittura sia avvenuta occorre allora esaminare le abilitazioni e i numeri di destinazione.'
    ],
    vedrai: [
      ['bus', 'I valori', 'La prima riga mostra gli operandi, l’indirizzo calcolato e l’eventuale parola letta.'],
      ['mux', 'I segnali di controllo', 'Le righe centrali raccolgono gli ingressi dell’ALU, Mem addr, le abilitazioni, dstE e dstM.'],
      ['register', 'Lo stato', 'La riga in basso mostra RBX, RAX, la parola in memoria, il PC e ZF.']
    ]
  },
  lab: {
    titolo: 'Una lettura e una scrittura dal medesimo stato',
    scena: { w: 860, h: 306 },
    atti: ['Decodifica', 'L’ALU', 'L’indirizzo per la memoria', 'Lettura oppure scrittura', 'I registri da scrivere', 'Il fronte'],
    controlli: [
      { id: 'op', tipo: 'scelta', eti: 'Istruzione', opzioni: [['mr', 'mov rax, 8(rbx)'], ['rm', 'mov 8(rbx), rax']], valore: 'mr' },
      { id: 'b', tipo: 'scelta', eti: 'RBX', opzioni: [[0x60, '0x60'], [0x200, '0x200']], valore: 0x60 },
      { id: 'v', tipo: 'scelta', eti: 'RAX', opzioni: [[0x2B, '0x2B'], [0x7, '0x7']], valore: 0x2B },
      { id: 'm', tipo: 'scelta', eti: 'Parola in memoria', opzioni: [[0x51, '0x51'], [0x9, '0x9'], [0x2B, '0x2B']], valore: 0x51 }
    ],
    nota: 'I sei passi descrivono una sola istruzione valida. Il PC parte da 0x40 e ZF da 1. Le otto celle a partire da RBX + 8 sono tutte disponibili.',
    previsione: {
      domanda: (p) => { const H = SL.isa.esa; return 'Lo stato iniziale è RBX = ' + H(p.b) + ' e RAX = ' + H(p.v) + ', e la parola all’indirizzo ' + H(p.b + 8) + ' contiene ' + H(p.m) + '. La CPU esegue `' + (p.op === 'mr' ? 'mov rax, 8(rbx)' : 'mov 8(rbx), rax') + '`. Quale operazione esegue la memoria dei dati?'; },
      opzioni: (p) => { const H = SL.isa.esa; return [['W' + H(p.b + 8), 'Scrive all’indirizzo ' + H(p.b + 8)], ['W' + H(p.b), 'Scrive all’indirizzo ' + H(p.b)], ['R' + H(p.b + 8), 'Legge all’indirizzo ' + H(p.b + 8)], ['R' + H(p.b), 'Legge all’indirizzo ' + H(p.b)]]; }
    },
    confronto: (pred, esito, p) => { const T = (k) => (k[0] === 'W' ? 'una scrittura all’indirizzo ' : 'una lettura all’indirizzo ') + k.slice(1); return 'La previsione indicava ' + T(pred) + '. La memoria esegue ' + T(esito) + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'In entrambe le forme Mem addr vale valE = RBX + 8. ' + (p.op === 'mr' ? '`mov rA, D(rB)` legge dalla memoria. Mem read vale 1.' : '`mov D(rB), rA` scrive in memoria. Mem write vale 1.')); },
    costruisci(p) {
      const el = SL.el, I = SL.isa, H = I.esa, passi = [], leggi = p.op === 'mr', ind = p.b + 8, ist = { n: p.op, a: 'rax', b: 'rbx', c: 8 };
      const s0 = { R: { rax: p.v, rbx: p.b }, M: {}, zf: 1, pc: 0x40 }; s0.M[ind] = p.m;
      const f = I.fasi(ist, s0), s1 = I.esegui(ist, s0);
      const st = { v: {}, sg: {}, rax: p.v, mem: p.m, pc: s0.pc, zf: s0.zf, ck: 'nel ciclo' };
      const quadro = (o) => {
        const els = [];
        ['valA', 'valB', 'valC', 'valE', 'valM'].forEach((n, k) => els.push(el.box('v' + n, 20 + k * 166, 0, 158, 58, n, st.v[n] === undefined ? '·' : st.v[n] === null ? '·' : H(st.v[n]), (o.nuovi || []).includes(n) ? 'att' : st.v[n] === undefined ? '' : st.v[n] === null ? 'off' : 'on', { cls: 'stretta' })));
        [['aluA', 'ALU A'], ['aluB', 'ALU B'], ['addr', 'Mem addr'], ['rw', 'Mem read · Mem write'], ['dstE', 'dstE'], ['dstM', 'dstM']].forEach((x, k) => els.push(el.box('s' + x[0], 20 + (k % 3) * 276, 74 + Math.floor(k / 3) * 68, 268, 60, x[1], st.sg[x[0]] == null ? '·' : st.sg[x[0]], (o.segnali || []).includes(x[0]) ? 'att' : st.sg[x[0]] == null ? '' : 'on', { cls: 'stretta' })));
        els.push(el.box('rb', 20, 226, 116, 66, 'RBX', H(p.b), 'on', { cls: 'stretta' }),
          el.box('ra', 146, 226, 116, 66, 'RAX', H(st.rax), o.fronte && leggi ? 'att' : 'on', { cls: 'stretta' }),
          el.box('mm', 272, 226, 206, 66, 'parola a ' + H(ind), H(st.mem), o.fronte && !leggi ? 'att' : 'on', { cls: 'stretta' }),
          el.box('pc', 488, 226, 112, 66, 'PC', H(st.pc), o.fronte ? 'att' : 'on', { cls: 'stretta' }),
          el.box('zf', 610, 226, 90, 66, 'ZF', String(st.zf), 'on', { cls: 'stretta' }),
          el.box('ck', 710, 226, 134, 66, 'clock', st.ck, o.fronte ? 'att' : '', { cls: 'stretta' }));
        if (el.testo && st.sg.rw) {
          els.find(e => e.id === 'srw').desc = false;
          els.push(el.testo('direzione', leggi ? 'Mem read vale 1 e Mem write vale 0. La memoria fornisce valM.' : 'Mem read vale 0 e Mem write vale 1. Mem data riceve ' + H(f.valA) + '.'));
        }
        return els;
      };
      const hud = () => [['Istruzione', leggi ? 'mov rax, 8(rbx)' : 'mov 8(rbx), rax', 'a'], ['Mem addr', st.sg.addr || '·'], ['RAX', H(st.rax), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      st.v = { valA: f.valA ?? null, valB: f.valB, valC: f.valC };
      P({ nuovi: leggi ? ['valB', 'valC'] : ['valA', 'valB', 'valC'] }, 0, 'Decodifica', 'Il prelievo riconosce icode = ' + f.icode + ' e ricava valC = 8 e valP = ' + H(f.valP) + '. ' + (leggi ? 'La porta B legge la base valB = R[rbx] = ' + H(p.b) + '. Il contenuto iniziale di RAX non serve per la lettura.' : 'La porta A legge il dato valA = R[rax] = ' + H(p.v) + ' e la porta B legge la base valB = R[rbx] = ' + H(p.b) + '.'),
        { calc: 'valB = ' + H(p.b) + (leggi ? '' : ' · valA = ' + H(p.v)), chiedi: { d: 'La CPU deve calcolare l’indirizzo della parola. Quali ingressi selezioneranno ALU A e ALU B?', o: ['valC e valB', 'valA e valB', '0 e valB'], g: 0, no: 'Negli accessi alla memoria l’ALU somma lo spostamento valC e la base valB.' } });
      st.v.valE = f.valE; st.sg.aluA = 'valC = 8'; st.sg.aluB = 'valB = ' + H(p.b);
      P({ nuovi: ['valE'], segnali: ['aluA', 'aluB'] }, 1, 'L’ALU', 'ALU A seleziona valC e ALU B seleziona valB, quindi l’ALU somma i due valori. Si ottiene valE = ' + H(p.b) + ' + 8 = ' + H(ind) + '. Set ZF vale 0, e ZF resta invariato. Il calcolo dell’indirizzo è comune alle due forme di `mov`.', { calc: 'valE = ' + H(p.b) + ' + 8 = ' + H(ind) });
      st.sg.addr = 'valE = ' + H(ind);
      P({ segnali: ['addr'] }, 2, 'L’indirizzo per la memoria', 'Mem addr riceve ' + H(ind) + '. In entrambe le forme la parola occupa otto celle, da ' + H(ind) + ' a ' + H(ind + 7) + '.',
        { calc: 'Mem addr = ' + H(ind), chiedi: { d: 'La memoria deve leggere oppure scrivere?', o: ['Leggere', 'Scrivere'], g: leggi ? 0 : 1, no: leggi ? '`mov rA, D(rB)` porta un dato dalla memoria a un registro. Mem read vale 1.' : '`mov D(rB), rA` porta un dato da un registro alla memoria. Mem write vale 1.' } });
      st.sg.rw = f.mem === 'leggi' ? '1 · 0' : '0 · 1'; st.v.valM = f.valM;
      P({ segnali: ['rw'], nuovi: leggi ? ['valM'] : ['valA'] }, 3, leggi ? 'Una lettura' : 'Una scrittura', leggi ? 'Mem read vale 1 e Mem write vale 0. Dalla parola all’indirizzo ' + H(ind) + ' si ottiene valM = ' + H(f.valM) + '.' : 'Mem write vale 1 e Mem read vale 0. Mem data riceve valA = ' + H(p.v) + ', che al fronte sostituirà la parola all’indirizzo ' + H(ind) + '. La memoria non deve fornire un dato in uscita.', { calc: 'Mem read · Mem write = ' + st.sg.rw });
      st.sg.dstE = f.dstE ? f.dstE.toUpperCase() : 'F'; st.sg.dstM = f.dstM ? 'rA = ' + f.dstM.toUpperCase() : 'F';
      P({ segnali: ['dstE', 'dstM'] }, 4, 'Le destinazioni nel banco', leggi ? 'La porta E è disabilitata da dstE = F. Il numero di registro in dstM è 0, quello di RAX. Al fronte la porta M scriverà valM in RAX.' : 'Con dstE = dstM = F i registri generali conservano i loro valori. Al fronte saranno abilitati il PC e la scrittura della memoria dati.', { calc: 'dstE = F · dstM = ' + (leggi ? '0 (RAX)' : 'F') });
      st.ck = 'sale ↑'; st.rax = s1.R.rax; st.mem = s1.M[ind]; st.pc = s1.pc; st.zf = s1.zf;
      P({ fronte: true }, 5, 'Il fronte', (leggi ? 'La porta M scrive ' + H(s1.R.rax) + ' in RAX e la memoria conserva il dato letto.' : 'La memoria scrive ' + H(s1.M[ind]) + ' a partire da ' + H(ind) + ' e RAX conserva il dato trasmesso.') + (p.m === p.v ? ' La destinazione conteneva già questo valore.' : '') + ' In entrambi i casi il PC avanza di dieci byte, da 0x40 a ' + H(st.pc) + ', e ZF resta a ' + st.zf + '.',
        { calc: (leggi ? 'R[rax] ← M8[' + H(ind) + ']' : 'M8[' + H(ind) + '] ← R[rax]') + ' = ' + H(leggi ? s1.R.rax : s1.M[ind]), esito: [(leggi ? 'lettura a ' : 'scrittura a ') + H(ind), 'si'] });
      return { passi, esito: (leggi ? 'R' : 'W') + H(ind) };
    }
  },
  bilancio: {
    regola: [
      'Un’equazione di controllo specifica come ricavare un comando dai segnali disponibili. Negli accessi ai dati l’ALU somma valC e valB e presenta l’indirizzo valE su Mem addr. In scrittura Mem data riceve valA.',
      '`mov rA, D(rB)` attiva Mem read e scrive valM in rA attraverso la porta M, con dstM = rA. `mov D(rB), rA` attiva Mem write e dstE e dstM valgono F.'
    ],
    errori: [
      ['Attivare contemporaneamente Mem read e Mem write.', 'In un ciclo la memoria dei dati legge oppure scrive, quindi al massimo una delle due abilitazioni vale 1.'],
      ['Scrivere valE nel registro di destinazione di una lettura.', 'valE è l’indirizzo. Il registro riceve valM attraverso la porta M, e dstE vale F.'],
      ['Aggiornare ZF dopo un `mov`.', 'Set ZF vale 1 soltanto per le istruzioni aritmetiche e logiche.']
    ],
    saFare: ['Scrivere Mem addr, Mem read e Mem write per le istruzioni che impiegano la memoria.', 'Indicare dstE e dstM per ogni forma di istruzione.', 'Verificare un’equazione con una traccia che parte da uno stato noto.'],
    esercizi: [
      { d: 'Per quale istruzione il segnale Mem write vale 1?', guida: 'Si scelga la risposta.', o: [
        { t: 'mov D(rB), rA', ok: true, fb: 'È la sola forma che scrive una parola in memoria.' },
        { t: 'mov rA, D(rB)', fb: 'Questa forma legge dalla memoria. Si attiva Mem read.' },
        { t: 'add rA, rB', fb: 'Le istruzioni aritmetiche operano soltanto sui registri, e le due abilitazioni della memoria valgono 0.' }] },
      { d: 'Per `mov rbx, 291`, quale registro indica dstE?', guida: 'Si scelga la risposta.', o: [
        { t: 'RBX, cioè rB', ok: true, fb: 'Nella forma `mov rB, V` la destinazione è rB, e il campo rA vale F.' },
        { t: 'F, nessun registro', fb: 'La costante transita nell’ALU e deve raggiungere un registro attraverso la porta E.' },
        { t: 'RBX, attraverso dstM', fb: 'La porta M serve a scrivere il dato letto dalla memoria. Qui la costante arriva dalla porta E.' }] }
    ],
    sfida: ['cslez3_4_03_random_assembly', 'Segnali di controllo di SEQ']
  }
});
