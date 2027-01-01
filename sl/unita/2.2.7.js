'use strict';
SL.registra('2.2.7', {
  titolo: 'Traduzione completa di un calcolo aritmetico',
  obiettivo: 'Obiettivo: seguire il calcolo di 7a + c e stabilire quale valore restituisce la funzione dopo il confronto di b con 10.',
  concetti: [['alu', 'Calcolo del candidato'], ['bilancio', 'CMP'], ['puntatore', 'JB e NEG']],
  filigrana: ['bilancio', 'puntatore', 'tabella'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 2.2.4', t: 'Sette volte a', d: 'Per ottenere i 32 bit bassi di 7a si può calcolare 8a con `lea eax, [rdi*8]` e poi sottrarre a con `sub eax, edi`.' },
      { sim: 'flag', da: 'Dall’unità 2.2.6', t: 'CF dopo una sottrazione', d: 'Vale 1 quando il primo operando, letto senza segno, è minore del secondo.' },
      { sim: 'puntatore', da: 'Dall’unità 2.2.5', t: 'I salti condizionali', d: 'Un salto condizionale può leggere uno o più flag. Se la condizione è vera, RIP riceve l’indirizzo di destinazione del salto.' }
    ],
    domanda: { d: 'Prima di proseguire: quale valore senza segno rappresentano i 32 bit che codificano −1 in complemento a due?', o: [
      { t: '4 294 967 295', ok: true, fb: 'I bit di −1 sono tutti a 1, e letti senza segno danno il massimo: 2 elevato a 32, meno 1.' },
      { t: '1', fb: 'Il complemento a due di 1 ha tutti i bit a 1. Letti senza segno, essi valgono il massimo del tipo.' },
      { t: '2 147 483 648', fb: 'Il valore indicato è quello del solo bit di segno. In −1 sono a 1 tutti e trentadue i bit.' }
    ] }
  },
  idea: {
    titolo: 'La funzione score e la soglia 10',
    termini: ['cmp', 'jb', 'neg'],
    testo: [
      'La funzione `score` riceve tre interi di 32 bit in EDI, ESI ed EDX. La funzione calcola 7a + c e decide se cambiarne il segno confrontando b con 10. Se il valore senza segno di b è minore di 10, restituisce 7a + c. Altrimenti restituisce −(7a + c). Il chiamante legge il risultato con segno in EAX.',
      'Il valore provvisorio, detto candidato, si calcola in tre istruzioni. Con `lea eax, [rdi*8]` si conservano i 32 bit bassi di 8a. Questi dipendono solo da EDI. Poi `sub eax, edi` dà 7a e `add eax, edx` aggiunge c. Nei casi proposti il candidato e il suo opposto sono rappresentabili con segno su 32 bit.',
      'Il confronto deve lasciare intatti gli argomenti e il candidato. L’istruzione [[cmp|CMP]] calcola la differenza fra i suoi operandi e aggiorna i flag come SUB, senza scrivere la differenza. Dopo `cmp esi, 10` i flag descrivono b − 10 ed ESI contiene ancora b.',
      'Il salto [[jb|JB]] avviene quando CF vale 1. In questo punto CF segnala se b − 10 ha richiesto un prestito oltre il bit 31. Per b = 9 la risposta è sì e il programma salta a `fine`. Per b = 10 la differenza è zero, quindi ZF vale 1 e CF vale 0. Il programma prosegue con l’istruzione successiva.',
      { fig: 'scena', w: 720, h: 296, titolo: 'La funzione score', nota: 'Tre istruzioni di calcolo, un confronto, un salto. NEG è eseguita soltanto quando il salto non avviene.', els: [
        SL.el.box('i1', 10, 6, 300, 36, null, 'lea eax, [rdi*8]', 'on', { cls: 'stretta' }), SL.el.nota('n1', 330, 14, 'EAX = 8a', 'mono'),
        SL.el.box('i2', 10, 48, 300, 36, null, 'sub eax, edi', 'on', { cls: 'stretta' }), SL.el.nota('n2', 330, 56, 'EAX = 7a', 'mono'),
        SL.el.box('i3', 10, 90, 300, 36, null, 'add eax, edx', 'on', { cls: 'stretta' }), SL.el.nota('n3', 330, 98, 'EAX = 7a + c, il candidato', 'mono'),
        SL.el.box('i4', 10, 132, 300, 36, null, 'cmp esi, 10', 'att', { cls: 'stretta' }), SL.el.nota('n4', 330, 140, 'flag di b − 10', 'mono', 'att'),
        SL.el.box('i5', 10, 174, 300, 36, null, 'jb fine', 'att', { cls: 'stretta' }), SL.el.nota('n5', 330, 182, 'salta se b < 10, senza segno', 'mono', 'att'),
        SL.el.box('i6', 10, 216, 300, 36, null, 'neg eax', '', { cls: 'stretta' }), SL.el.nota('n6', 330, 224, 'EAX = −(7a + c)', 'mono'),
        SL.el.box('i7', 10, 258, 300, 36, null, 'fine: ret', 'on', { cls: 'stretta' }), SL.el.nota('n7', 330, 266, 'ritorno al chiamante', 'mono')] },
      'Se il salto non avviene, `neg eax` sottrae il candidato da zero. L’istruzione [[neg|NEG]] scrive il risultato in EAX e aggiorna i flag. In particolare, CF vale 1 se il candidato era diverso da zero. Il salto ha già usato il valore di CF prodotto da CMP. In entrambi i percorsi si arriva a `fine`, l’etichetta che indica l’indirizzo di `ret`. Questa istruzione riporta il controllo al chiamante.',
      'Il valore 0xFFFFFFFF in ESI permette di distinguere due confronti. Senza segno vale 4 294 967 295, quindi JB lascia eseguire NEG. Con segno vale −1 e sarebbe minore di 10. Per questa seconda interpretazione si dovrebbe scegliere un salto che confronta SF e OF, come si vedrà nell’unità 2.6.3.'
    ]
  },
  esperimento: {
    faremo: [
      'La traccia di `score` mostra a, b e c in EDI, ESI ed EDX. Per i bit 0xFFFFFFFF il controllo di b indica −1. Il riquadro «b senza segno» riporta il valore usato nel confronto.',
      'Con b = 9 il salto evita NEG. Con b = 10 e poi con b = −1 si può seguire CF dalla riga di CMP a quella di NEG e verificare quando cambia.'
    ],
    vedrai: [
      ['tabella', 'La funzione', 'Il listato comprende le sette istruzioni da LEA a RET.'],
      ['register', 'La traccia', 'Le colonne riportano i registri dopo ogni istruzione. I trattini indicano la riga saltata.'],
      ['flag', 'Il confronto', 'La casella «CF dopo CMP» conserva il valore letto da JB. «CF corrente» segue anche le scritture successive.']
    ]
  },
  lab: {
    titolo: 'La funzione score, dall’ingresso al ritorno',
    scena: { w: 860, h: 428 },
    atti: ['L’ingresso', 'Il candidato', 'Il confronto', 'La decisione', 'Il ritorno'],
    nota: 'Se JB salta, il programma passa direttamente a RET. Nella traccia la riga di NEG contiene trattini.',
    controlli: [
      { id: 'a', tipo: 'num', eti: 'a, in EDI', min: 0, max: 9, salti: [1], valore: 2 },
      { id: 'b', tipo: 'scelta', eti: 'b, in ESI', opzioni: [[9, '9'], [10, '10'], [11, '11'], [12, '12'], [3, '3'], [200, '200'], [-1, '−1']], valore: 9 },
      { id: 'c', tipo: 'num', eti: 'c, in EDX', min: 0, max: 5, salti: [1], valore: 1 }
    ],
    previsione: {
      domanda: (p) => 'La funzione score riceve a = ' + p.a + ', b = ' + SL.x86.num(p.b) + ' e c = ' + p.c + '. Il risultato è 7a + c se b, letto senza segno su 32 bit, è minore di 10. Negli altri casi è −(7a + c). Quale valore con segno restituisce la funzione?',
      opzioni: (p) => { const k = 7 * p.a + p.c; return (k ? [-k, -7 * p.a, 7 * p.a, k] : [-1, 0, 1]).filter((v, i, t) => t.indexOf(v) === i).sort((x, y) => x - y).map((v) => [v, SL.x86.num(v)]); }
    },
    confronto: (pred, esito, p) => {
      const k = 7 * p.a + p.c, bu = p.b >>> 0;
      return (pred === esito ? 'Previsione corretta.' : 'La previsione era ' + SL.x86.num(pred) + '.') + ' Il candidato vale ' + k + '. Letto senza segno, b vale ' + SL.num(bu) +
        (bu < 10 ? '. JB salta a fine.' : '. Il programma esegue NEG.') + ' Il risultato è ' + SL.x86.num(esito) + '.';
    },
    costruisci(p) {
      const el = SL.el, X = SL.x86, N = X.num, passi = [];
      const a = p.a, b = p.b, c = p.c, bu = b >>> 0, cand = 7 * a + c, cf = bu < 10 ? 1 : 0, salta = cf === 1, ris = salta || cand === 0 ? cand : -cand;
      const IST = ['all’ingresso', 'lea eax, [rdi*8]', 'sub eax, edi', 'add eax, edx', 'cmp esi, 10', 'jb fine', 'neg eax', 'fine: ret'];
      const T = [[a, b, c, null], [a, b, c, 8 * a], [a, b, c, 7 * a], [a, b, c, cand], [a, b, c, cand], [a, b, c, cand], salta ? null : [a, b, c, ris], [a, b, c, ris]];
      const s = { cf: null, confronto: null };
      const quadro = (o) => X.traccia({ ist: IST, colonne: ['EDI · a', 'ESI · b', 'EDX · c', 'EAX'], T, riga: o.riga, leggi: o.leggi, scrive: o.scrive, evid: 3, passo: 40, wI: 240, wc: 100 }).concat([
        el.box('cf', 40, 360, 240, 58, 'CF dopo CMP', s.confronto == null ? '·' : String(s.confronto), o.att === 'cf' ? 'att' : s.confronto ? 'on' : '', { cls: 'stretta' }),
        el.box('dec', 310, 360, 520, 58, 'lavoro della riga', o.lavoro || '·', o.lavoro ? (o.forte ? 'att' : 'on') : '', { cls: 'stretta' })]);
      const hud = (k) => [['EAX', T[Math.min(k, 7)] && T[Math.min(k, 7)][3] != null ? N(T[Math.min(k, 7)][3]) : k >= 6 ? N(cand) : '?', 'a'], ['CF corrente', s.cf == null ? '·' : s.cf], ['b senza segno', SL.num(bu), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.riga), els: quadro(o) }, extra));

      P({ riga: 0 }, 0, 'L’ingresso nella funzione', 'I tre argomenti si trovano nei registri della convenzione: a = ' + a + ' in EDI, b = ' + N(b) + ' in ESI, c = ' + c + ' in EDX.' + (b < 0 ? ' I bit di ESI sono 0xFFFFFFFF, il complemento a due di −1.' : ''));
      P({ riga: 1, leggi: [0], scrive: 3, lavoro: a + ' × 8 = ' + 8 * a }, 1, 'Otto volte a', 'LEA calcola RDI × 8. In EAX si leggono i 32 bit bassi del prodotto.', { calc: a + ' × 8 = ' + 8 * a });
      s.cf = 0; // 8a ≥ a e i valori scelti sono piccoli. Anche 7a + c rientra in 32 bit.
      P({ riga: 2, leggi: [0, 3], scrive: 3, lavoro: 8 * a + ' − ' + a + ' = ' + 7 * a }, 1, 'Sette volte a', 'SUB sottrae a da 8a. Per i dati scelti la sottrazione non richiede un prestito oltre il bit 31. CF vale 0.', { calc: 8 * a + ' − ' + a + ' = ' + 7 * a });
      P({ riga: 3, leggi: [2, 3], scrive: 3, lavoro: 7 * a + ' + ' + c + ' = ' + cand }, 1, 'Il candidato', 'ADD aggiunge c. EAX contiene ora 7a + c = ' + cand + ', il valore che la funzione restituirà invariato oppure cambiato di segno.',
        { calc: 7 * a + ' + ' + c + ' = ' + cand, chiedi: { d: 'La prossima istruzione è `cmp esi, 10`. Che cosa cambierà nei quattro registri della traccia?', o: ['Nessuno dei quattro registri cambia', 'ESI diventerà b − 10', 'EAX sarà azzerato'], g: 0, no: 'CMP esegue la sottrazione e ne scarta la differenza. I quattro registri restano invariati.' } });
      s.cf = cf; s.confronto = cf;
      P({ riga: 4, leggi: [1], att: 'cf', lavoro: SL.num(bu) + ' − 10' + (cf ? ' richiede un prestito' : ' senza prestito esterno'), forte: true }, 2, 'Il confronto', 'CMP calcola ESI − 10 e scrive i flag. ' + (b < 0 ? 'Letto senza segno, il contenuto di ESI è ' + SL.num(bu) + '. ' : '') + (cf ? 'Il minuendo, ' + SL.num(bu) + ', è minore di 10: la sottrazione richiede un prestito e CF vale 1.' : bu === 10 ? 'I due operandi sono uguali: la differenza è zero, non occorre un prestito esterno e CF vale 0.' : 'Il minuendo, ' + SL.num(bu) + ', è maggiore di 10: nessun prestito è richiesto e CF vale 0.') + ' I registri della traccia restano invariati.',
        { calc: SL.num(bu) + ' − 10 · CF = ' + cf, chiedi: { d: 'CF vale ' + cf + '. Quale sarà l’effetto di `jb fine`?', o: ['Salta a fine', 'Prosegue con NEG'], g: salta ? 0 : 1, no: salta ? 'CF vale 1, e la condizione «inferiore» è quindi vera.' : 'JB salta solo se CF vale 1. Con CF = 0 si esegue NEG.' } });
      P({ riga: 5, att: 'cf', lavoro: salta ? 'CF = 1 → salto a fine' : 'CF = 0 → prosecuzione in sequenza', forte: true }, 3, salta ? 'Il salto avviene' : 'Il salto non avviene', salta ? 'JB legge CF, lo trova a 1 e scrive in RIP l’indirizzo dell’etichetta fine. L’istruzione NEG è omessa.' : 'JB legge CF, lo trova a 0 e lascia avanzare RIP all’istruzione successiva, cioè NEG.', { calc: 'jb: CF = ' + cf, esito: [salta ? 'salta' : 'prosegue', salta ? 'si' : 'no'] });
      if (!salta) {
        s.cf = cand === 0 ? 0 : 1;
        P({ riga: 6, leggi: [3], scrive: 3, lavoro: '0 − ' + cand + ' = ' + N(ris) }, 3, 'La negazione',
          'NEG calcola 0 − ' + cand + ' e scrive ' + N(ris) + ' in EAX. ' + (cand === 0 ? 'Con un operando nullo CF vale 0.' : 'Il candidato era diverso da zero, quindi il nuovo CF vale 1.') + ' Il valore letto prima da JB resta indicato nella casella «CF dopo CMP».', { calc: '0 − ' + cand + ' = ' + N(ris) });
      }
      P({ riga: 7, lavoro: 'valore restituito ' + N(ris) }, 4, 'Il ritorno',
        'RET riporta il controllo al chiamante, che legge ' + N(ris) + ' in EAX. ' + (salta ? 'I trattini nella riga di NEG indicano che il salto ha escluso questa istruzione.' : bu === 10 ? 'Per b = 10 la condizione stretta di JB è falsa. La funzione ha eseguito NEG.' : 'Il confronto senza segno ha dato ' + SL.num(bu) + ' > 10. La funzione ha eseguito NEG.'), { calc: 'score(' + a + ', ' + N(b) + ', ' + c + ') = ' + N(ris) });
      return { passi, esito: ris };
    }
  },
  bilancio: {
    regola: [
      'CMP aggiorna i flag come una sottrazione e conserva gli operandi. Subito dopo CMP, JB salta se il primo operando senza segno è minore del secondo.',
      'NEG sottrae il valore della destinazione da zero. Anche NEG aggiorna CF. Nel programma score, JB ha già letto il flag prima che NEG possa modificarlo.'
    ],
    errori: [
      ['Attribuire l’uguaglianza al ramo errato.', 'JB salta soltanto con «minore». Con operandi uguali CF vale 0 e l’esecuzione prosegue.'],
      ['Leggere con segno un confronto senza segno.', 'Su 32 bit, 0xFFFFFFFF rappresenta −1 oppure 4 294 967 295. Dopo CMP, JB usa CF per il confronto senza segno.'],
      ['Ritenere che CMP modifichi un registro.', 'CMP lascia invariati i registri degli operandi. Dopo `cmp esi, 10`, ESI contiene ancora b.']
    ],
    saFare: ['Leggere una coppia CMP e salto condizionale come una condizione sui due operandi.', 'Seguire i due percorsi di una funzione fino al punto in cui si riuniscono.', 'Compilare la traccia di una funzione completa e ricavarne il valore restituito.'],
    esercizi: [
      { d: 'ESI contiene 10. Il processore esegue `cmp esi, 10` e poi `jb fine`. Qual è l’esito del salto?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il salto non avviene, e l’esecuzione prosegue in sequenza', ok: true, fb: 'La differenza è zero e nessun prestito è richiesto: CF vale 0. «Inferiore» esclude l’uguaglianza.' },
        { t: 'Il salto avviene, perché 10 è uguale a 10', fb: 'JB salta quando il primo operando è minore del secondo. Con operandi uguali CF vale 0.' },
        { t: 'Dipende dal contenuto di EAX', fb: 'CMP confronta ESI con 10, e JB legge il flag CF che ne risulta. EAX è estraneo alla decisione.' }] },
      { d: 'La funzione score riceve a = 3, b = 12 e c = 2. Dopo aver calcolato 7a + c, esegue `cmp esi, 10` e poi `jb fine`. Se il salto non avviene, esegue `neg eax` prima di tornare al chiamante. Quale valore con segno restituisce?', segnaposto: 'Un numero, con il segno', giuste: ['-23', '−23'],
        ok: 'Il candidato vale 7 × 3 + 2 = 23. Dodici supera la soglia e il salto è escluso. NEG cambia il segno, e il valore restituito è −23.',
        diagnosi: [
          { se: ['23'], msg: 'Il valore indicato è il candidato. Con b = 12 il salto non avviene, e NEG ne cambia il segno.' },
          { se: ['-21', '−21', '21'], msg: 'Il candidato comprende anche c: 7 × 3 + 2.' },
          { se: ['-26', '−26', '26'], msg: 'Il coefficiente di a è 7: otto volte a, meno una volta a.' }
        ],
        altro: 'Il valore è diverso. Si calcoli dapprima il candidato 7a + c, poi si stabilisca se b è minore di 10.',
        indizi: ['Il candidato è 7a + c.', 'Con a = 3 e c = 2 il candidato vale 23.', 'Dodici è maggiore di 10, e NEG è quindi eseguita.'],
        svolgimento: ['Candidato: 7 × 3 + 2 = 23.', 'Confronto: 12 − 10 non richiede un prestito esterno, CF = 0.', 'JB non salta, e NEG cambia il segno.', 'Valore restituito: −23.'] }
    ],
    sfida: ['cslez2_2_05_random_assembly_05', 'Confronti e selezione condizionale']
  }
});
