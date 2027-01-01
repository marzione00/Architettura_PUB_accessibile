'use strict';
SL.registra('2.6.4', {
  titolo: 'Leggere una funzione compilata',
  obiettivo: 'Obiettivo: ricostruire la somma eseguita da un ciclo distinguendo il valore aggiunto a EAX dal valore di EDI dopo il decremento.',
  concetti: [['riproduci', 'Un salto all’indietro'], ['tabella', 'Preparazione, corpo, uscita'], ['lente', 'La traccia delle iterazioni']],
  filigrana: ['riproduci', 'tabella', 'lente'],
  richiami: {
    carte: [
      { sim: 'flag', da: 'Dall’unità 2.2.5', t: 'ZF e JZ', d: 'Per le operazioni aritmetiche qui usate, ZF vale 1 se il risultato alla larghezza scelta è zero. JZ salta quando ZF vale 1.' },
      { sim: 'flag', da: 'Dall’unità 2.4.2', t: 'TEST', d: 'L’istruzione calcola l’AND dei due operandi e conserva soltanto i flag. Con il medesimo registro in entrambe le posizioni, ZF indica se il registro vale zero.' },
      { sim: 'tabella', da: 'Dall’unità 2.1.3', t: 'Traccia di esecuzione', d: 'La tabella che riporta il contenuto dei registri dopo ogni istruzione.' }
    ],
    domanda: { d: 'Prima di proseguire: che cosa contiene EAX dopo `xor eax, eax`?', o: [
      { t: 'Zero', ok: true, fb: 'Lo XOR fra due bit uguali dà sempre 0, quindi tutti i bit di EAX diventano zero.' },
      { t: 'Il doppio del valore precedente', fb: 'Il raddoppio si ottiene con una somma o con uno scorrimento. XOR di un registro con sé stesso dà sempre zero.' },
      { t: 'Il valore precedente, invariato', fb: 'Il registro resterebbe invariato con OR oppure con AND. XOR di un registro con sé stesso dà sempre zero.' }
    ] }
  },
  idea: {
    titolo: 'Un salto all’indietro',
    termini: ['ciclo del programma', 'dec', 'jnz'],
    testo: [
      'Nel laboratorio 9 della dispensa un salto incondizionato riporta il controllo al confronto che apre il [[ciclo del programma|ciclo]]. Il salto condizionale porta invece all’uscita quando l’indice raggiunge il numero di elementi. Con i dati 4, 7 e 2 l’accumulatore assume in successione i valori 4, 11 e 13.',
      'Il ciclo di questa unità usa un contatore decrescente. EAX parte da zero ed EDI contiene n. A ogni iterazione `add eax, edi` aggiunge il valore corrente del contatore alla somma, poi `dec edi` riduce il contatore di uno. Il salto condizionale alla fine del corpo decide se eseguire un’altra iterazione.',
      { fig: 'scena', w: 720, h: 190, titolo: 'La somma da n a 1 per n positivo', nota: 'La figura mostra il caso n positivo. JNZ torna ad ADD quando il decremento lascia EDI diverso da zero. Il listato completo verifica anche n all’ingresso.', els: [
        SL.el.box('a', 150, 0, 300, 44, 'preparazione', 'xor eax, eax', 'on', { cls: 'stretta' }),
        SL.el.box('b', 150, 52, 300, 44, 'corpo', 'add eax, edi', 'att', { cls: 'stretta' }), SL.el.box('c', 150, 100, 300, 44, 'corpo', 'dec edi', 'att', { cls: 'stretta' }),
        SL.el.box('d', 150, 148, 300, 40, 'controllo', 'jnz verso ADD', '', { cls: 'stretta' }),
        SL.el.linea('l1', 450, 168, 520, 168, 'att'), SL.el.linea('l2', 520, 168, 520, 74, 'att'), SL.el.linea('l3', 520, 74, 450, 74, 'att'),
        SL.el.nota('n', 534, 112, 'se ZF = 0', 'mono minuta')] },
      'L’istruzione [[dec|DEC]] aggiorna fra gli altri il flag ZF, lasciando invariato CF. Il salto [[jnz|JNZ]] torna ad ADD se ZF vale 0. Qui legge il flag prodotto da DEC, anche se ADD aveva già aggiornato ZF poco prima.',
      'Per n uguale a zero la somma non ha termini. Prima del corpo `test edi, edi` calcola l’AND di EDI con sé stesso e `jz` salta a RET se il risultato è zero. Senza questo controllo il primo decremento trasformerebbe 0 in 0xFFFFFFFF. Un contatore a 32 bit tornerebbe a zero dopo 4 294 967 296 decrementi in tutto.',
      'Nella traccia con n = 4, la prima riga registra 4 come addendo e 3 come valore di EDI dopo DEC. Le righe successive usano come addendo il contatore lasciato dalla riga precedente. Alla fine EAX contiene 4 + 3 + 2 + 1 = 10. Per somme più grandi il registro conserva i 32 bit bassi.'
    ]
  },
  esperimento: {
    faremo: [
      'Il listato contiene sette istruzioni. Il valore iniziale di EDI, selezionabile da 0 a 5, determina quante volte il processore esegue il corpo.',
      'La traccia separa le istruzioni della prima iterazione e raggruppa le successive in un passo ciascuna. Con n uguale a zero il salto iniziale porta direttamente a RET.'
    ],
    vedrai: [
      ['operation', 'Il listato', 'A sinistra: le sette istruzioni, con le istruzioni del passo in evidenza.'],
      ['register', 'I registri', 'In alto a destra: l’accumulatore EAX, il contatore EDI e il flag ZF.'],
      ['tabella', 'La tabella delle iterazioni', 'A destra: una riga per ogni iterazione del ciclo.']
    ]
  },
  lab: {
    titolo: 'Un ciclo seguito iterazione per iterazione',
    scena: { w: 860, h: 372 },
    atti: ['La funzione', 'La preparazione', 'La prima iterazione', 'Le iterazioni successive', 'L’uscita'],
    controlli: [
      { id: 'n', tipo: 'num', eti: 'n, in EDI', min: 0, max: 5, salti: [1], valore: 4 }
    ],
    nota: 'Il numero di passi dipende da n: ogni iterazione oltre la prima occupa un passo.',
    previsione: {
      domanda: (p) => 'Una funzione entra con EDI = ' + p.n + ' ed esegue `xor eax, eax`, `test edi, edi`, `jz` verso l’uscita, poi ripete `add eax, edi`, `dec edi` e `jnz` verso ADD. Quanto vale EAX al ritorno?',
      opzioni: (p) => Array.from(new Set([p.n * (p.n + 1) / 2, p.n, p.n * (p.n - 1) / 2, p.n * p.n, p.n + 1])).slice(0, 4).sort((a, b) => a - b).map((v) => [v, String(v)])
    },
    confronto: (pred, esito, p) => 'Previsione ' + pred + '. ' + (p.n === 0 ? 'JZ salta a RET prima della prima somma e in EAX rimane zero.' : p.n === 1 ? 'L’unico addendo è 1. Dopo il decremento EDI vale zero ed EAX contiene 1.' : 'Gli addendi letti da EDI danno ' + Array.from({ length: p.n }, (_, k) => p.n - k).join(' + ') + ' = ' + esito + '.'),
    costruisci(p) {
      const el = SL.el, passi = [], n = p.n;
      const LIS = [['0x401000', 'xor eax, eax'], ['0x401002', 'test edi, edi'], ['0x401004', 'jz 0x40100C'], ['0x401006', 'add eax, edi'], ['0x401008', 'dec edi'], ['0x40100A', 'jnz 0x401006'], ['0x40100C', 'ret']];
      const st = { eax: null, edi: n, zf: null, giri: [], compiute: 0, parte: '·' };
      const quadro = (o) => {
        const els = [];
        LIS.forEach(([indirizzo, istruzione], k) => {
          const attiva = o.riga === k || (o.intera && k >= 3 && k <= 5);
          const riga = indirizzo + '  ' + istruzione;
          const grafica = el.box('li' + k, 20, k * 45, 250, 39, null, riga, attiva ? 'att' : '', { cls: 'stretta' });
          // La vicinanza visiva alle celle del ciclo non fa del listato una colonna della tabella.
          if (el.testo) {
            grafica.desc = false;
            els.push(el.testo('istr' + k, riga + (attiva ? ' (in evidenza)' : '')));
          }
          els.push(grafica);
        });
        els.push(el.box('eax', 290, 0, 170, 60, 'EAX, accumulatore', st.eax == null ? '?' : String(st.eax), o.reg === 'eax' ? 'att' : 'on', { cls: 'stretta' }),
          el.box('edi', 470, 0, 170, 60, 'EDI, contatore', String(st.edi), o.reg === 'edi' ? 'att' : 'on', { cls: 'stretta' }),
          el.box('zf', 650, 0, 190, 60, 'ZF', st.zf == null ? '·' : String(st.zf), o.reg === 'zf' || o.reg === 'edi' ? 'att' : '', { cls: 'stretta' }));
        if (n) els.push(el.nota('h0', 290, 76, 'GIRO', 'mono minuta'), el.nota('ha', 360, 76, 'ADDENDO', 'mono minuta'),
          el.nota('h1', 458, 76, 'EAX DOPO ADD', 'mono minuta'), el.nota('h2', 594, 76, 'EDI DOPO DEC', 'mono minuta'), el.nota('h3', 730, 76, 'ZF DOPO DEC', 'mono minuta'));
        else els.push(el.box('vuota', 290, 96, 550, 56, null, 'Nessuna iterazione con n = 0', 'on', { cls: 'stretta' }));
        for (let k = 0; k < n; k++) {
          const g = st.giri[k], ult = k === st.giri.length - 1 && o.giro;
          const cella = (id, x, w, v) => el.cella(id + k, x, 100 + k * 42, w, 36, v == null ? '·' : String(v),
            g && v != null ? (ult ? 'att' : 'on') : 'off', { piccola: true, cls: 'minuta' });
          els.push(cella('g0', 290, 60, k + 1), cella('ga', 360, 88, g && g.addendo),
            cella('g1', 458, 126, g && g.eax), cella('g2', 594, 126, g && g.edi), cella('g3', 730, 110, g && g.zf));
        }
        els.push(el.box('par', 20, 318, 820, 48, 'parte della funzione', st.parte, o.parte ? 'att' : 'on', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['EAX', st.eax == null ? '?' : String(st.eax), 'a'], ['EDI', String(st.edi)], ['Iterazioni compiute', String(st.compiute), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Sette istruzioni e un salto all’indietro', 'La funzione riceve n = ' + n + ' in EDI. Fra le sue sette istruzioni, la sesta salta all’indietro, verso la quarta: è l’indizio di un ciclo. Le istruzioni quattro e cinque ne costituiscono il corpo.',
        { chiedi: { d: 'La prima istruzione è `xor eax, eax`. Qual è il suo effetto?', o: ['Azzeramento di EAX', 'Raddoppio di EAX', 'EAX invariato'], g: 0, no: 'XOR di un registro con sé stesso dà zero in ogni bit. È la preparazione dell’accumulatore.' } });
      st.eax = 0; st.zf = 1; st.parte = 'preparazione';
      P({ riga: 0, reg: 'eax', parte: true }, 1, 'L’accumulatore a zero', 'XOR azzera EAX e imposta ZF a 1. La prossima istruzione aggiornerà ZF in base al contatore.', { calc: 'EAX = 0 · ZF = 1' });
      st.zf = n === 0 ? 1 : 0; st.parte = 'controllo iniziale';
      P({ riga: 1, reg: 'zf', parte: true }, 1, 'Il controllo iniziale', 'TEST calcola l’AND di EDI con sé stesso, lasciando EDI invariato. Il risultato è ' + n + ' e ZF vale ' + st.zf + '.',
        { calc: 'ZF = ' + st.zf, chiedi: { d: 'La prossima istruzione è `jz 0x40100C`, che salta quando ZF vale 1. Il salto avviene?', o: ['Sì', 'No'], g: n === 0 ? 0 : 1, no: n === 0 ? 'ZF vale 1, poiché EDI è zero: il salto avviene e oltrepassa il ciclo.' : 'ZF vale 0, poiché EDI è diverso da zero: il salto è escluso.' } });
      if (n === 0) {
        P({ riga: 2, parte: true }, 1, 'Il ciclo omesso', 'Con ZF a 1, JZ salta a 0x40100C e il processore esegue direttamente RET. Nessuna istruzione ADD o DEC è stata eseguita.', { calc: 'salto a 0x40100C' });
      } else {
        P({ riga: 2, parte: true }, 1, 'L’ingresso nel ciclo', 'ZF vale 0, e JZ prosegue in sequenza. L’esecuzione entra nel corpo del ciclo.', { calc: 'nessun salto' });
        st.eax += st.edi; st.zf = Number(st.eax === 0); st.giri.push({ addendo: st.edi, eax: st.eax, edi: null, zf: null }); st.parte = 'corpo, iterazione 1';
        P({ riga: 3, reg: 'eax', giro: true, parte: true }, 2, 'La prima iterazione: la somma', 'ADD somma EDI a EAX. L’accumulatore passa da 0 a ' + n + '.', { calc: '0 + ' + n + ' = ' + n });
        st.edi = n - 1; st.zf = n - 1 === 0 ? 1 : 0; st.giri[0].edi = n - 1; st.giri[0].zf = st.zf;
        P({ riga: 4, reg: 'edi', giro: true, parte: true }, 2, 'La prima iterazione: il contatore', 'DEC sottrae 1 a EDI, che scende a ' + (n - 1) + ', e scrive ZF. ' + (st.zf ? 'Il contatore ha raggiunto zero, e ZF vale 1.' : 'Il contatore è ancora diverso da zero, e ZF vale 0.'),
          { calc: n + ' − 1 = ' + (n - 1) + ' · ZF = ' + st.zf, chiedi: { d: 'La prossima istruzione è `jnz 0x401006`, che salta quando ZF vale 0. Il ciclo si ripete?', o: ['Sì', 'No'], g: st.zf ? 1 : 0, no: st.zf ? 'ZF vale 1: il salto è escluso, e il ciclo termina.' : 'ZF vale 0: il salto torna a 0x401006, e comincia un’altra iterazione.' } });
        st.compiute = 1; st.parte = 'condizione di uscita';
        P({ riga: 5, giro: true, parte: true }, 2, st.zf ? 'Il salto non avviene' : 'Il salto all’indietro', 'JNZ esamina ZF, scritto da DEC. ' + (st.zf ? 'Vale 1, e il salto è escluso: il ciclo è terminato dopo una sola iterazione.' : 'Vale 0, e il salto riporta l’esecuzione a 0x401006, l’istruzione ADD. Comincia la seconda iterazione, con EDI che vale ' + (n - 1) + '.'), { calc: st.zf ? 'uscita dal ciclo' : 'salto a 0x401006' });
        for (let k = 2; k <= n; k++) {
          const t = n - k + 1, prima = st.eax;
          st.eax += t; st.edi = t - 1; st.zf = t - 1 === 0 ? 1 : 0; st.compiute = k; st.giri.push({ addendo: t, eax: st.eax, edi: st.edi, zf: st.zf }); st.parte = 'corpo e condizione, iterazione ' + k;
          P({ riga: 5, intera: true, reg: 'eax', giro: true, parte: true }, 3, 'L’iterazione ' + k, 'ADD somma ' + t + ' a EAX, che passa da ' + prima + ' a ' + st.eax + '. DEC porta EDI a ' + st.edi + '. ' + (st.zf ? 'ZF vale 1, e JNZ prosegue in sequenza: il ciclo è terminato.' : 'ZF vale 0, e JNZ torna indietro per un’altra iterazione.'), { calc: prima + ' + ' + t + ' = ' + st.eax });
        }
      }
      st.parte = 'uscita';
      P({ riga: 6, reg: 'eax', parte: true }, 4, 'Il valore restituito', 'Il chiamante legge ' + st.eax + ' in EAX. ' + (n === 0 ? 'Il salto iniziale ha lasciato invariato l’accumulatore.' : n === 1 ? 'L’unica iterazione ha sommato 1 prima di portare EDI a zero.' : 'La colonna degli addendi riporta ' + st.giri.map(g => g.addendo).join(', ') + '. La colonna di EDI dopo DEC termina a zero, quando la somma è completa.'), { calc: 'EAX = ' + st.eax, esito: ['EAX = ' + st.eax, 'si'] });
      return { passi, esito: st.eax };
    }
  },
  bilancio: {
    regola: [
      'Un ciclo ha un percorso che può riportare il controllo a istruzioni già eseguite. Per ricostruirlo occorre identificare lo stato iniziale, il corpo e la condizione che porta all’uscita.',
      'Nel listato TEST e JZ evitano il corpo se il contatore è già nullo. Dopo ogni DEC, JNZ ripete il corpo se il nuovo valore è diverso da zero.'
    ],
    errori: [
      ['Omettere la verifica iniziale con n uguale a zero.', 'Con DEC e JNZ su EDI il contatore attraverserebbe tutti i valori di 32 bit prima di tornare a zero.'],
      ['Contare un’iterazione in più o in meno.', 'Con il contatore a 4 il corpo è eseguito quattro volte, con i valori 4, 3, 2 e 1.'],
      ['Ritenere che JNZ esamini il registro.', 'JNZ esamina ZF, scritto dall’ultima istruzione che lo ha modificato. In questo ciclo è DEC.']
    ],
    saFare: ['Riconoscere un ciclo dal salto all’indietro.', 'Distinguere preparazione, corpo e condizione di uscita.', 'Compilare la tabella delle iterazioni e ricavarne il calcolo svolto dal ciclo.'],
    esercizi: [
      { d: 'Una funzione esegue `xor eax, eax`, poi ripete `add eax, edi`, `dec edi` e `jnz` verso ADD. Entra con EDI = 6. Quanto vale EAX quando il ciclo termina?', segnaposto: 'Un numero', giuste: ['21', 'ventuno'],
        ok: 'Il corpo è eseguito sei volte, e somma 6, 5, 4, 3, 2 e 1. Il totale è 21.',
        diagnosi: [
          { se: ['6'], msg: 'Sei è il valore sommato alla prima iterazione. Il ciclo prosegue finché EDI raggiunge zero.' },
          { se: ['15'], msg: 'Il valore 15 è la somma da 1 a 5. Il ciclo include anche 6 nella prima iterazione.' },
          { se: ['20'], msg: 'Anche l’ultima iterazione, con EDI uguale a 1, esegue la somma prima che DEC porti il contatore a zero.' },
          { se: ['36'], msg: 'A ogni iterazione si somma il valore corrente di EDI, che diminuisce: 6, poi 5, poi 4, e così via.' }
        ],
        altro: 'Per ogni iterazione la somma usa il valore di EDI prima del decremento.',
        indizi: ['A ogni iterazione il valore corrente di EDI si somma a EAX, poi EDI scende di 1.', 'I valori sommati sono 6, 5, 4, 3, 2 e 1.', '6 + 5 + 4 + 3 + 2 + 1.'],
        svolgimento: ['Iterazione 1: EAX = 6, EDI = 5.', 'Iterazione 2: EAX = 11, EDI = 4. Iterazione 3: EAX = 15, EDI = 3.', 'Iterazione 4: EAX = 18, EDI = 2. Iterazione 5: EAX = 20, EDI = 1.', 'Iterazione 6: EAX = 21, EDI = 0. ZF vale 1, e il ciclo termina.'] },
      { d: 'Un ciclo termina con `dec ecx` seguito da `jnz inizio`. All’ingresso ECX vale 3. Solo DEC lo modifica e il ciclo non ha altre uscite. Quante volte è eseguito il corpo?', guida: 'Si scelga la risposta.', o: [
        { t: '3', ok: true, fb: 'Il corpo è eseguito con ECX uguale a 3, a 2 e a 1. Dopo il terzo DEC il contatore è zero, e JNZ prosegue in sequenza.' },
        { t: '2', fb: 'Anche l’iterazione con ECX uguale a 1 è eseguita: il controllo segue il corpo.' },
        { t: '4', fb: 'Dopo il terzo DEC il contatore vale zero, ZF vale 1 e il salto è escluso.' }] }
    ],
    sfida: ['cslez2_6_02_random_assembly_02', 'Disassemblaggio, simboli e debugger']
  }
});
