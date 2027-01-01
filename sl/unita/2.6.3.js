'use strict';
SL.registra('2.6.3', {
  titolo: 'Il flusso di controllo dentro una funzione',
  obiettivo: 'Obiettivo: stabilire dai flag quale ramo esegue un salto con segno o senza segno e quale byte rimane in AL.',
  concetti: [['bilancio', 'Confronto e salto'], ['segno', 'Due ordini'], ['fork', 'Rami che si riuniscono']],
  filigrana: ['fork', 'segno', 'flag'],
  richiami: {
    carte: [
      { sim: 'bilancio', da: 'Dall’unità 2.2.7', t: 'CMP e JB', d: 'CMP esegue una sottrazione, scrive i flag e scarta la differenza. JB salta quando CF vale 1.' },
      { sim: 'flag', da: 'Dall’unità 2.2.6', t: 'I flag di una sottrazione', d: 'CF segnala il prestito, cioè un minuendo senza segno minore del sottraendo. OF segnala che il risultato con segno è esterno all’intervallo. SF copia il bit di segno.' },
      { sim: 'segno', da: 'Dall’unità 1.4.1', t: 'Due letture', d: 'Una stessa sequenza di bit può rappresentare valori diversi a seconda che la si legga senza segno o in complemento a due.' }
    ],
    domanda: { d: 'Prima di proseguire: quanto vale il byte 0xFF letto in complemento a due?', o: [
      { t: '−1', ok: true, fb: 'Senza segno vale 255. Il bit di segno è 1, e si sottrae quindi 256: 255 − 256 = −1.' },
      { t: '255', fb: 'Il valore indicato è la lettura senza segno. In complemento a due, con il bit di segno a 1, il valore è negativo.' },
      { t: '−127', fb: 'In tal modo il primo bit sarebbe letto come un segno meno anteposto agli altri sette. In complemento a due si sottrae 256 al valore senza segno.' }
    ] }
  },
  idea: {
    titolo: 'Il medesimo confronto, due esiti',
    termini: ['jl', 'jge', 'jmp'],
    testo: [
      'Il compilatore può tradurre un `if` in un confronto seguito da un salto condizionale. In sintassi Intel, `cmp al, bl` calcola i flag della sottrazione AL − BL e lascia i due registri invariati. Il salto sceglie quale istruzione eseguire in base a quei flag.',
      'Il byte 0xFF rappresenta 255 senza segno e −1 in complemento a due. Confrontandolo con 0x01, il primo valore è maggiore di 1 e il secondo minore di 1. I flag scritti da CMP sono gli stessi in entrambe le letture.',
      { fig: 'scena', w: 720, h: 130, titolo: 'Il byte 0xFF confrontato con il byte 0x01', nota: 'Il confronto è uno solo. I due salti ne forniscono due letture.', els: [
        SL.el.box('a', 0, 10, 200, 100, 'cmp al, bl', '0xFF e 0x01', 'att'),
        SL.el.box('b', 260, 0, 460, 54, 'senza segno · JB', '255 è maggiore di 1: nessun salto', 'on', { cls: 'stretta' }),
        SL.el.box('c', 260, 66, 460, 54, 'con segno · JL', '−1 è minore di 1: salto', 'on', { cls: 'stretta' }),
        SL.el.linea('l1', 200, 44, 260, 27, 'on'), SL.el.linea('l2', 200, 76, 260, 93, 'on')] },
      'Nell’ordine senza segno, JB salta se la sottrazione richiede un prestito (CF = 1) e JAE salta se CF = 0. Per l’ordine con segno, [[jl|JL]] salta quando SF e OF sono diversi e [[jge|JGE]] quando sono uguali.',
      'Con AL = 0x80 e BL = 0x01, la differenza con segno è −128 − 1 = −129. Il risultato non rientra in otto bit con segno, perciò OF vale 1. Il byte basso è 0x7F e il suo bit di segno vale 0. Se si guardasse solo SF si perderebbe il segno della differenza esatta. JL prende il salto perché SF e OF sono diversi.',
      'Quando il primo ramo deve evitare il secondo, un salto incondizionato [[jmp|JMP]] può portare al punto di riunione. Nel frammento dell’esperimento basta il salto condizionale perché un solo ramo richiede una copia. Se i due byte sono uguali, sia JL sia JB lasciano eseguire la copia e il valore rimane invariato.',
      'Un salto dopo CMP permette di ricostruire l’ordine usato in quel confronto. Il tipo dichiarato nel sorgente può restare incerto, per esempio se il programma ha convertito uno degli operandi. Il compilatore può anche esprimere la scelta con un trasferimento condizionale come `cmovl`, senza introdurre due percorsi.'
    ]
  },
  esperimento: {
    faremo: [
      'Il frammento riceve due byte già in AL e BL e conserva in AL il minimo. Il salto JL confronta i valori con segno, JB quelli senza segno.',
      'Con gli stessi byte iniziali, il cambio di salto lascia invariati i flag di CMP. Il confronto fra i due percorsi mostra quando il secondo byte viene copiato in AL.'
    ],
    vedrai: [
      ['segno', 'I due byte', 'In alto a sinistra: AL e BL, ciascuno con le proprie due letture.'],
      ['flag', 'I flag', 'Al centro: CF, OF, SF e ZF dopo il confronto.'],
      ['operation', 'Il listato', 'A destra: le quattro istruzioni, con l’eventuale istruzione omessa indicata anche nel testo.']
    ]
  },
  lab: {
    titolo: 'Il minore di due byte, secondo due ordini',
    scena: { w: 860, h: 358 },
    atti: ['Due byte, due letture', 'Il confronto', 'La condizione del salto', 'Il ramo eseguito', 'Il byte restituito'],
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'Byte in AL', opzioni: [[0xFF, '0xFF'], [0x80, '0x80'], [0x7F, '0x7F'], [0x05, '0x05']], valore: 0xFF },
      { id: 'b', tipo: 'scelta', eti: 'Byte in BL', opzioni: [[0x01, '0x01'], [0x90, '0x90'], [0x10, '0x10'], [0xFF, '0xFF']], valore: 0x01 },
      { id: 't', tipo: 'scelta', eti: 'Salto', opzioni: [['jl', 'JL, con segno'], ['jb', 'JB, senza segno']], valore: 'jl' }
    ],
    nota: 'Le due letture si riferiscono ai byte iniziali. Il riquadro di AL mostra il valore corrente. CMP calcola la differenza solo per impostare i flag.',
    previsione: {
      domanda: (p) => 'AL contiene ' + SL.unita263.H(p.a) + ' e BL contiene ' + SL.unita263.H(p.b) + '. Il frammento esegue `cmp al, bl`, `' + p.t + ' fine`, `mov al, bl` e, all’etichetta fine, `ret`. Quale byte contiene AL al ritorno?',
      opzioni: (p) => Array.from(new Set([p.a, p.b, (p.a - p.b) & 255])).sort((x, y) => x - y).map(SL.unita263.H)
    },
    confronto: (pred, esito, p) => { const c = SL.x86.differenza(p.a, p.b, 8), h = SL.x86.num; return 'Previsione ' + pred + '. ' + (p.t === 'jl' ? 'JL confronta ' + h(c.sa) + ' e ' + h(c.sb) + ' con segno.' : 'JB confronta ' + p.a + ' e ' + p.b + ' senza segno.') + ' Il minimo in AL è ' + esito + (p.a === p.b ? '. La copia lascia invariato il byte.' : '.'); },
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita263, N = X.num, passi = [], c = X.differenza(p.a, p.b, 8), JL = p.t === 'jl';
      const salta = JL ? c.sf !== c.of : c.cf === 1, ris = salta ? p.a : p.b, altro = (JL ? c.cf === 1 : c.sf !== c.of) ? p.a : p.b;
      const LIS = [['0x401000', 'cmp al, bl'], ['0x401002', p.t + ' 0x401006'], ['0x401004', 'mov al, bl'], ['0x401006', 'ret']];
      const st = { fl: { CF: null, OF: null, SF: null, ZF: null }, al: p.a };
      const quadro = (o) => {
        const els = [el.box('va', 20, 0, 270, 62, 'AL prima ' + U.H(p.a) + ' · senza/con segno', p.a + ' e ' + N(c.sa), o.vals ? 'att' : 'on', { cls: 'stretta' }),
          el.box('vb', 20, 72, 270, 62, 'BL prima ' + U.H(p.b) + ' · senza/con segno', p.b + ' e ' + N(c.sb), o.vals ? 'att' : 'on', { cls: 'stretta' }),
          el.box('dif', 20, 144, 270, 62, 'differenza scartata da CMP', st.fl.CF == null ? '·' : U.H(c.r), o.cmp ? 'att' : '', { cls: 'stretta' })];
        X.flag('f', st.fl, { x: 310, y: 0, passo: 70, h: 62, att: o.flag || [] }).forEach((e) => els.push(e));
        els.push(el.box('cond', 310, 72, 270, 62, JL ? 'JL salta se SF ≠ OF' : 'JB salta se CF vale 1', o.fase >= 2 ? (salta ? 'condizione vera' : 'condizione falsa') : '·', o.fase === 2 ? 'att' : o.fase > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('ramo', 310, 144, 270, 62, 'esito del salto', o.fase >= 2 ? (salta ? 'salta a 0x401006' : 'prosegue con MOV') : '·', o.fase === 2 || o.fase === 3 ? 'att' : o.fase > 3 ? 'on' : '', { cls: 'stretta' }));
        X.listato('li', LIS, o.riga, { x: 600, y: 0, w: 240, passo: 52 }).forEach((e, k) => { if (o.fase >= 3 && salta && k === 2) e.st = 'off'; els.push(e); });
        els.push(el.box('al', 20, 228, 270, 66, 'AL', U.H(st.al), o.al ? 'att' : '', { cls: 'stretta' }),
          el.box('sen', 310, 228, 530, 66, 'il frammento ha scelto', o.fase >= 4 ? 'il minore ' + (JL ? 'con segno' : 'senza segno') + ': ' + (JL ? N(X.conSegno(ris, 8)) : ris) : '·', o.fase >= 4 ? 'on' : '', { cls: 'stretta' }),
          el.box('alt', 20, 304, 820, 46, null, o.fase >= 4 ? 'con ' + (JL ? 'JB' : 'JL') + ' al posto di ' + (JL ? 'JL' : 'JB') + ', AL conterrebbe ' + U.H(altro) : '·', o.fase >= 4 && altro !== ris ? 'att' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Salto', p.t.toUpperCase(), 'a'], ['CF · OF · SF', st.fl.CF == null ? '·' : c.cf + ' · ' + c.of + ' · ' + c.sf], ['AL', U.H(st.al), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      const minU = p.a < p.b, minS = c.sa < c.sb;
      P({ fase: 0, vals: true }, 0, 'I valori iniziali', 'In AL il byte ' + U.H(p.a) + ' vale ' + p.a + ' senza segno e ' + N(c.sa) + ' con segno. In BL il byte ' + U.H(p.b) + ' vale rispettivamente ' + p.b + ' e ' + N(c.sb) + '.',
        { chiedi: { d: 'Il frammento usa ' + (JL ? 'JL per il confronto con segno.' : 'JB per il confronto senza segno.') + ' Quale relazione vale fra gli operandi?', o: ['AL < BL', 'AL = BL', 'AL > BL'], g: p.a === p.b ? 1 : (JL ? minS : minU) ? 0 : 2, no: JL ? 'Con segno AL vale ' + N(c.sa) + ' e BL vale ' + N(c.sb) + '.' : 'Senza segno AL vale ' + p.a + ' e BL vale ' + p.b + '.' } });
      st.fl = { CF: c.cf, OF: c.of, SF: c.sf, ZF: c.zf };
      P({ fase: 1, riga: 0, cmp: true, flag: ['CF', 'OF', 'SF', 'ZF'] }, 1, 'I flag di CMP', 'La differenza su otto bit è ' + U.H(c.r) + ', quindi SF vale ' + c.sf + ' e ZF vale ' + c.zf + '. Senza segno ' + p.a + ' − ' + p.b + (c.cf ? ' richiede un prestito (CF = 1).' : ' non richiede un prestito (CF = 0).') + ' La differenza esatta con segno è ' + N(c.sv) + (c.of ? ', fuori dall’intervallo da −128 a 127 (OF = 1).' : ', compresa fra −128 e 127 (OF = 0).'),
        { calc: U.H(p.a) + ' − ' + U.H(p.b) + ' → ' + U.H(c.r), chiedi: { d: JL ? 'JL salta quando SF e OF sono diversi. In questo caso SF vale ' + c.sf + ' e OF vale ' + c.of + '. Il salto avviene?' : 'JB salta quando CF vale 1. In questo caso CF vale ' + c.cf + '. Il salto avviene?', o: ['Sì', 'No'], g: salta ? 0 : 1, no: JL ? 'SF e OF sono ' + (c.sf !== c.of ? 'diversi: la condizione è vera.' : 'uguali: la condizione è falsa.') : 'CF vale ' + c.cf + ': la condizione è ' + (c.cf ? 'vera.' : 'falsa.') } });
      P({ fase: 2, riga: 1, flag: JL ? ['SF', 'OF'] : ['CF'] }, 2, salta ? 'Il salto a RET' : 'La prosecuzione con MOV', (JL ? 'JL confronta SF e OF, che qui sono ' + (salta ? 'diversi.' : 'uguali.') : 'JB controlla il prestito e trova CF = ' + c.cf + '.') + (salta ? ' Il primo operando è minore e il controllo passa a 0x401006.' : ' Il primo operando è ' + (p.a === p.b ? 'uguale al secondo' : 'maggiore del secondo') + ' e il controllo passa a 0x401004.'), { calc: JL ? 'SF = ' + c.sf + ' · OF = ' + c.of : 'CF = ' + c.cf });
      if (!salta) st.al = p.b;
      P({ fase: 3, riga: salta ? 3 : 2, al: !salta }, 3, salta ? 'MOV omessa' : 'MOV eseguita', salta ? 'Il salto ha oltrepassato `mov al, bl`, quindi AL conserva il valore ' + U.H(p.a) + '.' : 'L’istruzione `mov al, bl` copia ' + U.H(p.b) + ' in AL.' + (p.a === p.b ? ' I due byte erano uguali e il valore di AL resta lo stesso.' : ''), { calc: 'AL = ' + U.H(st.al) });
      P({ fase: 4, riga: 3, al: true }, 4, 'Il byte restituito', 'A RET il minimo è ' + U.H(ris) + '. ' + (altro !== ris ? 'Con l’altro salto il minimo sarebbe ' + U.H(altro) + ' perché solo uno dei due byte ha il bit di segno a 1.' : 'I due byte hanno lo stesso bit di segno, quindi il loro ordine relativo resta uguale nelle due letture.'), { calc: 'AL = ' + U.H(ris), esito: ['AL = ' + U.H(ris), 'si'] });
      return { passi, esito: U.H(ris) };
    }
  },
  bilancio: {
    regola: [
      'CMP scrive i flag di una sottrazione, e il salto ne stabilisce la lettura. Per i numeri senza segno JB e JAE esaminano CF. Per i numeri con segno JL e JGE confrontano SF con OF.',
      'JL salta se SF e OF sono diversi, JGE se sono uguali. JMP trasferisce sempre il controllo alla destinazione specificata.'
    ],
    errori: [
      ['Impiegare JB per numeri con segno.', 'Il byte 0xFF vale −1. Confrontato con 1, JB prosegue in sequenza, e −1 è trattato come il maggiore.'],
      ['Esaminare soltanto SF per l’ordine con segno.', 'Per 0x80 e 0x01 la differenza è 0x7F, con SF a 0. Tuttavia −128 è minore di 1: lo rivela OF, che vale 1.'],
      ['Interpretare il confronto in senso inverso.', 'Dopo `cmp al, bl`, il salto JL avviene quando AL è minore di BL. La condizione riguarda il primo operando.']
    ],
    saFare: ['Scegliere il salto adatto al tipo dei dati confrontati.', 'Stabilire se JL e JB saltano, a partire dai flag.', 'Ricostruire il ramo eseguito dopo un confronto.'],
    esercizi: [
      { d: 'AL contiene 0x7F e BL contiene 0xFF. Quale byte contiene AL dopo `cmp al, bl`, `jl fine`, `mov al, bl` e, all’etichetta fine, `ret`? Si risponda in esadecimale.', segnaposto: 'Byte esadecimale', giuste: ['0xff', 'ff', 'ffh'],
        ok: 'Con segno AL vale 127 e BL vale −1. AL è maggiore, JL prosegue in sequenza, e MOV copia BL in AL.',
        diagnosi: [
          { se: ['0x7f', '7f'], msg: 'Ciò varrebbe nell’ordine senza segno, dove 127 è minore di 255. JL impiega l’ordine con segno, e 0xFF vale −1.' },
          { se: ['0x80', '80'], msg: 'Il valore indicato è la differenza calcolata da CMP, che è scartata. In AL resta uno dei due byte di partenza.' }
        ],
        altro: 'JL usa il confronto con segno. La copia di BL in AL avviene soltanto se il salto non viene preso.',
        indizi: ['Con segno 0x7F vale 127 e 0xFF vale −1.', 'JL salta se AL è minore di BL. In questo caso 127 è maggiore di −1.', 'Il salto è escluso, e `mov al, bl` è eseguita.'],
        svolgimento: ['AL = 127, BL = −1, letti con segno.', '127 − (−1) = 128. Il byte 0x80 dà SF = 1, mentre lo sforamento dà OF = 1. JL non salta.', '`mov al, bl` copia 0xFF in AL.', 'Il frammento restituisce 0xFF, cioè −1, il minore con segno.'] },
      { d: 'AL contiene 0x80 e BL contiene 0x01. Dopo `cmp al, bl` i flag valgono CF = 0, OF = 1, SF = 0. Quale effetto avrebbe ciascuno dei due salti, considerato separatamente?', guida: 'Si scelga la risposta.', o: [
        { t: 'JL salta, JB prosegue', ok: true, fb: 'SF e OF sono diversi: con segno −128 è minore di 1. CF vale 0: senza segno 128 è superiore a 1.' },
        { t: 'JB salta, JL prosegue', fb: 'JB richiede CF a 1, e in questo caso CF vale 0. JL richiede SF diverso da OF, condizione qui soddisfatta.' },
        { t: 'Saltano entrambi', fb: 'JB richiede CF a 1, e in questo caso CF vale 0: senza segno 128 è superiore a 1.' },
        { t: 'Proseguono entrambi', fb: 'SF vale 0 e OF vale 1: sono diversi, e JL salta. Con segno 0x80 vale −128.' }] }
    ],
    sfida: ['cslez2_6_03_random_assembly_03', 'Valore restituito, confronti e salti']
  }
});
SL.unita263 = { H: (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0') };
