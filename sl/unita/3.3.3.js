'use strict';
SL.registra('3.3.3', {
  titolo: 'Semantica delle istruzioni e flusso dei dati',
  obiettivo: 'Obiettivo: seguire una lettura di otto byte attraverso le sei fasi e distinguere l’indirizzo dei dati, la parola letta e il nuovo PC.',
  concetti: [['strati', 'Le sei fasi logiche'], ['memory', 'Indirizzo e contenuto'], ['byte', 'Otto celle, una parola']],
  filigrana: ['strati', 'memory', 'alu'],
  richiami: {
    carte: [
      { sim: 'hex', da: 'Dall’unità 3.3.2', t: 'valC e valP', d: 'La costante contenuta nell’istruzione prende il nome di valC. L’indirizzo dell’istruzione che segue in memoria prende il nome di valP.' },
      { sim: 'memory', da: 'Dall’unità 2.1.2', t: 'Base più spostamento', d: 'L’indirizzo di una cella si ottiene sommando al contenuto di un registro di base uno spostamento scritto nell’istruzione.' },
      { sim: 'byte', da: 'Dall’unità 1.2.3', t: 'Una parola, otto celle', d: 'Una parola di 64 bit occupa otto celle consecutive. In little-endian la prima contiene il byte meno significativo.' }
    ],
    domanda: { d: 'Prima di proseguire: il registro di base vale 16 e lo spostamento vale 4. A quale indirizzo si trova la cella?', o: [
      { t: '20', ok: true, fb: 'L’indirizzo è la somma di base e spostamento: 16 + 4.' },
      { t: '64', fb: 'Base e spostamento si sommano, senza moltiplicarsi.' },
      { t: '12', fb: 'Lo spostamento, in questo caso positivo, va sommato alla base.' }
    ] }
  },
  idea: {
    titolo: 'Il percorso di una parola dalla memoria a RAX',
    termini: ['fase di prelievo', 'fase di decodifica', 'fase di esecuzione', 'fase di memoria', 'fase di scrittura', 'aggiornamento del pc'],
    testo: [
      'Il programma contiene `mov rax, 4(rbx)` all’indirizzo 0x40. Se RBX vale 16, la parola da caricare in RAX comincia all’indirizzo 20. Per ricostruire il percorso dal primo byte dell’istruzione al nuovo PC si distinguono sei fasi logiche. Più fasi possono svolgersi nello stesso ciclo di clock.',
      'La [[fase di prelievo]] legge i byte dell’istruzione dal PC, separa icode e ifun ed estrae i campi presenti. Qui trova 40 03, uno spostamento valC = 4 e una lunghezza di dieci byte. Il successore in memoria è a valP = 0x4A. Nella [[fase di decodifica]] il numero 3 seleziona RBX e la porta B fornisce valB = 16. Nella [[fase di esecuzione]] l’ALU calcola l’indirizzo valE = 16 + 4 = 20.',
      'La [[fase di memoria]] legge le celle dalla 20 alla 27 e ne ricava la parola valM in ordine little-endian. La [[fase di scrittura]] invia valM alla porta M del banco e seleziona RAX come destinazione. L’[[aggiornamento del pc|aggiornamento del PC]] sceglie 0x4A, l’indirizzo dell’istruzione seguente. Nel circuito a ciclo singolo del prossimo capitolo RAX e PC acquisiscono i due valori allo stesso fronte.',
      { fig: 'scena', w: 720, h: 96, titolo: 'Le sei fasi di `mov rax, 4(rbx)`', nota: 'Con RBX = 16, valE indica la prima cella da leggere e valM è la parola da scrivere in RAX.', els: [
        SL.el.box('f1', 0, 6, 112, 64, 'prelievo', 'valC = 4', 'att', { cls: 'stretta' }), SL.el.box('f2', 122, 6, 112, 64, 'decodifica', 'valB = 16', 'on', { cls: 'stretta' }),
        SL.el.box('f3', 244, 6, 112, 64, 'esecuzione', 'valE = 20', 'on', { cls: 'stretta' }), SL.el.box('f4', 366, 6, 112, 64, 'memoria', 'valM', 'on', { cls: 'stretta' }),
        SL.el.box('f5', 488, 6, 112, 64, 'scrittura', 'RAX', 'on', { cls: 'stretta' }), SL.el.box('f6', 610, 6, 110, 64, 'PC', '0x4A', '', { cls: 'stretta' })
      ] },
      'Il banco del capitolo 3.2 aveva una sola porta di scrittura. La CPU della dispensa ne usa due. La porta M riceve la parola letta dalla memoria, la porta E il risultato valE dell’ALU. Per esempio, `add rax, rbx` usa E e lascia inattive la memoria dei dati e la porta M. L’unità di controllo seleziona le risorse necessarie a ciascuna istruzione.',
      'Invertendo gli operandi si ottiene `mov 4(rbx), rax`. L’ALU calcola ancora l’indirizzo 20, mentre la porta A fornisce il contenuto di RAX come valA. La memoria scrive quegli otto byte nelle celle dalla 20 alla 27. Entrambe le porte di scrittura del banco restano inattive e ZF conserva il proprio valore, come nella lettura.'
    ]
  },
  esperimento: {
    faremo: [
      'L’istruzione `mov rax, D(rbx)` si trova a 0x40. Nella memoria dei dati la cella di indirizzo a contiene gli otto bit meno significativi di 3 × a. I controlli impostano la base RBX e lo spostamento D.',
      'Con RBX = 16 si confrontino gli spostamenti 4 e −8. Cambiano l’indirizzo dei dati e gli otto byte trasferiti in RAX. Il codice occupa dieci byte in entrambi i casi, perciò l’indirizzo successivo nel programma resta 0x4A.'
    ],
    vedrai: [
      ['strati', 'Le sei fasi', 'In alto: la fase in corso, in evidenza.'],
      ['alu', 'I valori', 'Più in basso: valC, valP, valB, valE e valM, nell’ordine in cui sono prodotti.'],
      ['memory', 'Memoria e registri', 'In basso: le otto celle lette, poi RBX, RAX e il PC.']
    ]
  },
  lab: {
    titolo: 'Una lettura dalla memoria, fase per fase',
    scena: { w: 860, h: 316 },
    atti: ['Prelievo', 'Decodifica', 'Esecuzione', 'Memoria', 'Scrittura', 'Aggiornamento del PC'],
    controlli: [
      { id: 'b', tipo: 'scelta', eti: 'Base, RBX', opzioni: [[16, '16'], [32, '32'], [88, '88']], valore: 16 },
      { id: 'd', tipo: 'scelta', eti: 'Spostamento', opzioni: [[4, '4'], [0, '0'], [-8, '−8']], valore: 4 }
    ],
    nota: 'Le sei fasi descrivono una sola istruzione. Le celle sono numerate in decimale e contengono byte esadecimali. La cella di indirizzo a vale (3 × a) modulo 256.',
    previsione: {
      domanda: (p) => 'Ogni cella della memoria dei dati contiene il triplo del proprio indirizzo, modulo 256. Il registro RBX vale ' + p.b + '. Si esegue `mov rax, ' + p.d + '(rbx)`. Quale byte occupa la posizione meno significativa di RAX?',
      opzioni: (p) => { const U = SL.unita333, a = p.b + p.d; return Array.from(new Set([U.cella(a), U.cella(a + 7), U.cella(p.b), a & 255])).sort((x, y) => x - y).map((v) => [v, '0x' + SL.isa.esa2(v)]); }
    },
    confronto: (pred, esito, p) => { const H = (v) => '0x' + SL.isa.esa2(v), a = p.b + p.d; return 'La previsione indicava ' + H(pred) + '. Il byte meno significativo di RAX è ' + H(esito) + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'L’indirizzo è ' + p.b + ' + ' + (p.d < 0 ? '(' + SL.isa.num(p.d) + ')' : p.d) + ' = ' + a + '. In little-endian la prima cella, quella all’indirizzo ' + a + ', dà il byte meno significativo: 3 × ' + a + ' = ' + 3 * a + (3 * a >= 256 ? '. Il resto della divisione per 256 è ' + esito : '') + ', cioè ' + H(esito) + '.'); },
    costruisci(p) {
      const el = SL.el, Y = SL.isa, U = SL.unita333, N = Y.num, passi = [], ist = { n: 'mr', a: 'rax', b: 'rbx', c: p.d }, byte = Y.byteIst(ist).map(Y.esa2);
      const valE = Y.alu('add', p.b, p.d), celle = Array.from({ length: 8 }, (_, k) => U.cella(valE + k));
      const parola = celle.reduceRight((x, v) => (x << 8n) | BigInt(v), 0n);
      const f = Y.fasi(ist, { R: { rbx: p.b }, M: { [valE]: parola }, zf: 1, pc: 0x40 });
      const valM = '0x' + f.valM.toString(16).toUpperCase().padStart(16, '0'), FASI = ['prelievo', 'decodifica', 'esecuzione', 'memoria', 'scrittura', 'PC'];
      const st = { f: 0, valC: false, valB: false, valE: false, valM: false, rax: false, pc: 0x40 };
      const quadro = (o) => {
        const els = [];
        FASI.forEach((n, k) => els.push(el.box('f' + k, 20 + k * 138, 0, 130, 40, null, n, k === st.f ? 'att' : k < st.f ? 'on' : '', { cls: 'stretta' })));
        els.push(el.box('v1', 20, 54, 150, 62, 'valC', st.valC ? N(p.d) : '·', o.nuovo === 'valC' ? 'att' : st.valC ? 'on' : '', { cls: 'stretta' }),
          el.box('v2', 180, 54, 150, 62, 'valP', st.valC ? Y.esa(f.valP) : '·', o.nuovo === 'valC' || o.nuovo === 'pc' ? 'att' : st.valC ? 'on' : '', { cls: 'stretta' }),
          el.box('v3', 340, 54, 150, 62, 'valB', st.valB ? String(p.b) : '·', o.nuovo === 'valB' ? 'att' : st.valB ? 'on' : '', { cls: 'stretta' }),
          el.box('v4', 500, 54, 150, 62, 'valE', st.valE ? String(valE) : '·', o.nuovo === 'valE' ? 'att' : st.valE ? 'on' : '', { cls: 'stretta' }),
          el.nota('ni', 664, 64, Y.testo(ist), 'mono minuta'), el.nota('nb', 664, 88, byte.slice(0, 3).join(' ') + ' …', 'mono minuta', st.f === 0 ? 'att' : ''));
        els.push(el.nota('tm', 20, 122, 'MEMORIA DEI DATI, DA valE', 'mono', st.f === 3 ? 'att' : ''));
        celle.forEach((b, k) => els.push(el.cella('m' + k, 20 + k * 66, 176, 60, 42, st.valE ? Y.esa2(b) : '·', !st.valE ? 'off' : o.nuovo === 'valM' ? 'att' : st.valM ? 'on' : '', { piccola: true, cls: 'minuta', so: st.valE ? String(valE + k) : '' })));
        els.push(el.box('v5', 560, 156, 286, 62, 'valM', st.valM ? valM : '·', o.nuovo === 'valM' ? 'att' : st.valM ? 'on' : '', { cls: 'stretta' }),
          el.box('r1', 20, 236, 170, 66, 'RBX', String(p.b), o.nuovo === 'valB' ? 'att' : 'on', { cls: 'stretta' }),
          el.box('r2', 200, 236, 350, 66, st.rax && st.f === 4 ? 'ingresso di RAX' : 'RAX', st.rax ? valM : 'valore precedente', o.nuovo === 'rax' ? 'att' : st.rax ? 'on' : '', { cls: 'stretta' }),
          el.box('r3', 560, 236, 286, 66, 'PC', Y.esa(st.pc), o.nuovo === 'pc' ? 'att' : 'on', { cls: 'stretta' }));
        if (el.testo) {
          els.push(el.testo('operandi', 'Codifica dell’istruzione in esadecimale, ' + byte.join(' ') + '.'));
          if (st.valE) els.push(el.testo('ordine', 'Indirizzi decimali da ' + valE + ' a ' + (valE + 7) + '. Il byte di peso minore è 0x' + Y.esa2(celle[0]) + '.'));
        }
        return els;
      };
      const hud = () => [['Fase', FASI[st.f], 'a'], ['valE', st.valE ? String(valE) : '·'], ['PC', Y.esa(st.pc), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const PD = p.d < 0 ? '(' + N(p.d) + ')' : String(p.d), opzE = Array.from(new Set([p.b + p.d, p.b - p.d, p.b * 2, p.d])).sort((x, y) => x - y);

      st.valC = true;
      P({ nuovo: 'valC' }, 0, 'Prelievo', 'Dal PC a 0x40 si leggono i byte ' + byte.join(' ') + '. Il codice 40 indica una lettura di memoria. Il byte 03 identifica RAX e RBX. Gli ultimi otto byte codificano valC = ' + N(p.d) + (p.d < 0 ? ' in complemento a due' : '') + '. Il successore è a valP = 0x40 + 10 = 0x4A.',
        { calc: 'valC = ' + N(p.d) + ' · valP = 0x4A', chiedi: { d: 'La decodifica richiede il contenuto di un registro. Quale?', o: ['RAX', 'RBX'], g: 1, no: 'RBX è la base dell’indirizzo, e va letto. RAX è la destinazione: sarà scritto, e il suo contenuto precedente è irrilevante.' } });
      st.f = 1; st.valB = true;
      P({ nuovo: 'valB' }, 1, 'Decodifica', 'Il numero 3 sulla porta B seleziona RBX. Il registro fornisce la base valB = ' + p.b + '. La porta A resta inattiva perché RAX è la destinazione della lettura.',
        { calc: 'valB = ' + p.b, chiedi: { d: 'Con valB = ' + p.b + ' e valC = ' + N(p.d) + ', quale indirizzo calcolerà l’ALU?', o: opzE.map(N), g: opzE.indexOf(valE), no: 'L’ALU somma base e spostamento: ' + p.b + ' + ' + PD + ' = ' + valE + '.' } });
      st.f = 2; st.valE = true;
      P({ nuovo: 'valE' }, 2, 'Esecuzione', 'L’ALU somma base e spostamento. L’indirizzo iniziale è valE = ' + p.b + ' + ' + PD + ' = ' + valE + '. L’addizione serve a localizzare la parola. Come per ogni `mov`, ZF rimane invariato.',
        { calc: 'valE = ' + p.b + ' + ' + PD + ' = ' + valE, chiedi: { d: 'La parola da leggere occupa otto celle a partire dall’indirizzo ' + valE + '. Qual è l’indirizzo dell’ultima?', o: [valE + 1, valE + 7, valE + 8].map(String), g: 1, no: 'Otto celle a partire da ' + valE + ': la prima è ' + valE + ', l’ultima è ' + valE + ' + 7 = ' + (valE + 7) + '.' } });
      st.f = 3; st.valM = true;
      const primo = 3 * valE;
      P({ nuovo: 'valM' }, 3, 'Memoria', 'La memoria fornisce le otto celle da ' + valE + ' a ' + (valE + 7) + '. Per la prima si calcola 3 × ' + valE + ' = ' + primo + (primo >= 256 ? '. Il resto della divisione per 256 è ' + celle[0] : '') + ', cioè 0x' + Y.esa2(celle[0]) + '. Questo byte compare a destra in valM. A sinistra si legge 0x' + Y.esa2(celle[7]) + ', il byte dell’ultima cella.',
        { calc: 'valM = ' + valM });
      st.f = 4; st.rax = true;
      P({ nuovo: 'rax' }, 4, 'Scrittura', 'La porta M riceve la parola ' + valM + '. Il codice dstM = 0 seleziona RAX per la scrittura. RBX conserva il valore ' + p.b + ' e la porta E resta inattiva.',
        { calc: 'dato per RAX = valM' });
      st.f = 5; st.pc = f.pcNuovo;
      P({ nuovo: 'pc' }, 5, 'Aggiornamento del PC', 'Alla conclusione dell’istruzione RAX contiene ' + valM + ' e il PC vale 0x4A. L’indirizzo ' + valE + ' riguarda il dato, mentre 0x4A indica da dove prelevare la prossima istruzione.',
        { calc: 'PC = valP = 0x4A', esito: ['byte basso di RAX: ' + Y.esa2(celle[0]), 'si'] });
      return { passi, esito: celle[0] };
    }
  },
  bilancio: {
    regola: [
      'Le sei fasi logiche sono prelievo, decodifica, esecuzione, memoria, scrittura e aggiornamento del PC. Una fase può lasciare inattiva la risorsa corrispondente.',
      'In `mov rA, D(rB)` l’ALU calcola l’indirizzo valE = valB + valC, la memoria fornisce la parola valM che ha inizio a quell’indirizzo, e la scrittura la deposita in rA attraverso la porta M.'
    ],
    errori: [
      ['Scambiare valE con valM.', 'Per una lettura valE è l’indirizzo calcolato dall’ALU. valM è la parola che la memoria contiene a quell’indirizzo.'],
      ['Leggere una sola cella.', 'Una parola di 64 bit occupa otto celle, da valE a valE + 7.'],
      ['Ricomporre la parola a partire dal byte errato.', 'In little-endian la cella all’indirizzo valE contiene il byte meno significativo.']
    ],
    saFare: ['Elencare le sei fasi nell’ordine corretto.', 'Indicare quale valore produce ciascuna fase.', 'Seguire una `mov rA, D(rB)` dal prelievo all’aggiornamento del PC.'],
    esercizi: [
      { d: 'Si esegue `mov rax, 24(rbx)` con RBX = 100. Quanto vale valE?', segnaposto: 'Un numero', giuste: ['124', 'centoventiquattro'],
        ok: 'valE = valB + valC = 100 + 24 = 124.',
        diagnosi: [
          { se: ['100', 'cento'], msg: 'Questo è valB, la base. Va sommato lo spostamento valC.' },
          { se: ['24', 'ventiquattro'], msg: 'Questo è valC, lo spostamento. Va sommato alla base valB.' },
          { se: ['131'], msg: 'Questo è l’indirizzo dell’ultima cella letta. valE è l’indirizzo della prima.' }
        ],
        altro: 'Si sommino il contenuto del registro di base e lo spostamento.',
        indizi: ['valB è il contenuto di RBX.', 'valC è lo spostamento scritto nell’istruzione.', '100 + 24.'],
        svolgimento: ['valB = 100.', 'valC = 24.', 'valE = 100 + 24 = 124.'] },
      { d: 'In quale fase `mov rA, D(rB)` deposita la parola letta nel registro di destinazione?', guida: 'Si scelga la risposta.', o: [
        { t: 'Nella fase di scrittura', ok: true, fb: 'La fase di memoria produce valM, e la fase di scrittura lo deposita nel banco dei registri.' },
        { t: 'Nella fase di memoria', fb: 'La fase di memoria legge la parola e la rende disponibile come valM. Il registro la riceve nella fase successiva.' },
        { t: 'Nella fase di esecuzione', fb: 'Nell’esecuzione l’ALU calcola l’indirizzo valE. Il dato sarà letto soltanto nella fase successiva.' }] }
    ],
    sfida: ['cslez3_3_05_random_assembly', 'Memoria, scrittura dei risultati e aggiornamento del PC']
  }
});
SL.unita333 = { cella: (a) => (((3 * a) % 256) + 256) % 256 };
