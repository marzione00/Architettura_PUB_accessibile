'use strict';
SL.registra('2.6.6', {
  titolo: 'Un metodo di analisi del codice macchina',
  obiettivo: 'Obiettivo: ricavare da un listato i dati letti e il risultato di ogni ramo, verificando i valori di confine.',
  concetti: [['lente', 'Quattro domande'], ['fork', 'Un ramo alla volta'], ['bilancio', 'La descrizione per casi']],
  filigrana: ['lente', 'fork', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'segno', da: 'Dall’unità 2.6.3', t: 'JGE', d: 'Dopo un confronto, salta quando il primo operando è maggiore o uguale al secondo, letti con segno.' },
      { sim: 'segno', da: 'Dall’unità 2.2.7', t: 'NEG', d: 'Sottrae l’operando da zero alla larghezza scelta. Per il minimo con segno i bit restano invariati e OF vale 1.' },
      { sim: 'tabella', da: 'Dall’unità 2.2.4', t: 'La traccia con le lettere', d: 'Accanto a ogni registro si può annotare una formula in funzione dei dati iniziali per seguire il calcolo anche senza sceglierne i valori.' }
    ],
    domanda: { d: 'Prima di proseguire: EAX contiene −7. Che cosa contiene dopo `neg eax`?', o: [
      { t: '7', ok: true, fb: 'La differenza 0 − (−7) vale 7 e rientra in 32 bit con segno.' },
      { t: '−7', fb: 'NEG calcola 0 − (−7), quindi il risultato è positivo.' },
      { t: '0', fb: 'Zero si otterrebbe con `xor eax, eax`. Qui NEG sottrae −7 da zero.' }
    ] }
  },
  idea: {
    titolo: 'Quattro domande su una funzione sconosciuta',
    termini: ['disassemblatore'],
    testo: [
      'Il [[disassemblatore]] traduce in istruzioni i byte del codice macchina. Per esempio, `objdump -dr -Mintel funzione.o` mostra le istruzioni di un file oggetto, gli eventuali simboli e le posizioni che il linker dovrà correggere. I commenti del sorgente e molti nomi di variabili si perdono durante la compilazione.',
      'Le prime due domande riguardano i dati letti all’ingresso e il registro del risultato. Gli esempi seguono la convenzione System V AMD64 e prevedono un risultato intero con segno a 32 bit in EAX. Una lettura di EDI usa i 32 bit bassi di RDI. Da sola dice poco sul tipo originario o sul numero di parametri dichiarati, perché alcuni possono restare inutilizzati.',
      { fig: 'scena', w: 720, h: 76, titolo: 'Le quattro domande, nell’ordine', nota: 'Per ogni percorso si seguono i dati dall’ingresso fino al ritorno.', els: [
        SL.el.box('a', 0, 0, 170, 60, 'prima', 'gli ingressi', 'on', { cls: 'stretta' }), SL.el.box('b', 183, 0, 170, 60, 'seconda', 'l’uscita', 'on', { cls: 'stretta' }),
        SL.el.box('c', 366, 0, 170, 60, 'terza', 'quali rami', 'att', { cls: 'stretta' }), SL.el.box('d', 549, 0, 170, 60, 'quarta', 'quale risultato', 'att', { cls: 'stretta' })] },
      'Le altre due domande riguardano i percorsi possibili e il valore che arriva a ciascun ritorno. Dopo un salto condizionale conviene annotare la condizione che porta a ciascun ramo e seguire le espressioni nei registri. I rami possono riunirsi prima di una sola RET oppure terminare con ritorni distinti.',
      'Due funzioni che restituiscono 7 quando ricevono 7 possono comportarsi diversamente con −7. Per distinguerle si può scegliere un valore per ramo e poi esaminare i confini, come lo zero e il minimo rappresentabile. A 32 bit con segno, l’opposto di −2 147 483 648 supera il massimo di una unità.',
      'Per confrontare il listato con il sorgente C, `gcc -E funzione.c` mostra il testo dopo il preprocessore, `gcc -S funzione.c` produce assembly e `gcc -c funzione.c` genera il file oggetto. Con `-O2` una moltiplicazione può diventare una LEA e un salto può sparire. Il confronto fra i risultati dei singoli casi aiuta a riconoscere lo stesso calcolo in listati diversi.'
    ]
  },
  esperimento: {
    faremo: [
      'Le due funzioni differiscono nella quarta istruzione. Con un argomento negativo si vede come questa istruzione cambia EAX e i flag.',
      'Il confronto fra le due esecuzioni con zero mostra quale ramo include l’uguaglianza. Con il minimo a 32 bit si può verificare se il risultato matematico è rappresentabile.'
    ],
    vedrai: [
      ['operation', 'Il listato', 'A sinistra: le cinque istruzioni, come le mostrerebbe un disassemblatore.'],
      ['register', 'I registri e i flag', 'La scena indica quale istruzione ha aggiornato SF e OF e quale percorso ha scelto JGE.'],
      ['bilancio', 'La descrizione per casi', 'A destra: il valore restituito dalla funzione su ciascun ramo.']
    ]
  },
  lab: {
    titolo: 'Una funzione senza nome',
    scena: { w: 860, h: 348 },
    atti: ['Gli ingressi', 'La copia', 'La decisione', 'Il ramo', 'Il punto di riunione', 'Un nome per la funzione'],
    controlli: [
      { id: 'f', tipo: 'scelta', eti: 'Funzione', opzioni: [['abs', 'la prima'], ['pos', 'la seconda']], valore: 'abs' },
      { id: 'a', tipo: 'scelta', eti: 'Argomento, in EDI', opzioni: [[-7, '−7'], [7, '7'], [0, '0'], [-50, '−50'], [23, '23'], [-2147483648, '−2 147 483 648']], valore: -7 }
    ],
    nota: 'EDI ed EAX si leggono come interi con segno a 32 bit.',
    previsione: {
      domanda: (p) => 'Una funzione entra con EDI = ' + SL.x86.num(p.a) + ' ed esegue `mov eax, edi`, `cmp edi, 0`, `jge fine`, `' + SL.unita266.QUARTA[p.f] + '` e, all’etichetta fine, `ret`. Quanto vale EAX letto con segno a 32 bit al ritorno?',
      opzioni: (p) => Array.from(new Set([SL.unita266.calcola(p.f, p.a), p.a, -p.a, 0, Math.abs(p.a), p.a + 1])).slice(0, 4).sort((x, y) => x - y).map((v) => [v, SL.x86.num(v)])
    },
    confronto: (pred, esito, p) => 'Previsione ' + SL.x86.num(pred) + ', risultato in EAX ' + SL.x86.num(esito) + '. ' + (p.a >= 0 ? 'JGE salta a RET e lascia intatta la copia di EDI.' : p.f === 'pos' ? 'Per un argomento negativo JGE prosegue verso XOR, che azzera EAX.' : p.a === -2147483648 ? 'Il valore 2 147 483 648 supera il massimo con segno. NEG lascia in EAX gli stessi bit e imposta OF a 1.' : 'Per un argomento negativo JGE prosegue verso NEG, che in questo caso ne calcola l’opposto esatto.'),
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita266, N = X.num, passi = [], a = p.a, ABS = p.f === 'abs', neg = a < 0, ris = U.calcola(p.f, a);
      const LIS = [['0x401000', 'mov eax, edi'], ['0x401002', 'cmp edi, 0'], ['0x401005', 'jge 0x401009'], ['0x401007', U.QUARTA[p.f]], ['0x401009', 'ret']];
      const limite = ABS && a === -2147483648, ramoNeg = ABS ? '−a su 32 bit, con segno' : 'restituisce 0';
      const st = { eax: null, sf: null, of: null, fonte: '', salto: null, casi: [null, null], nome: null, breve: null };
      const quadro = (o) => {
        const els = [];
        X.listato('li', LIS, o.riga, { x: 20, y: 0, w: 240, passo: 56 }).forEach((e, k) => { if (o.saltata && k === 3) e.st = 'off'; els.push(e); });
        els.push(el.box('edi', 280, 0, 170, 62, 'EDI · argomento a', N(a), o.reg === 'edi' ? 'att' : 'on', { cls: 'stretta' }),
          el.box('eax', 280, 74, 170, 62, 'EAX · il risultato', st.eax == null ? '?' : N(st.eax), o.reg === 'eax' ? 'att' : '', { cls: 'stretta' }),
          el.box('fl', 280, 148, 170, 62, 'SF e OF' + st.fonte, st.sf == null ? '·' : st.sf + ' e ' + st.of, o.reg === 'fl' ? 'att' : '', { cls: 'stretta' }),
          el.box('jg', 280, 222, 170, 62, 'JGE', st.salto == null ? '·' : st.salto ? 'salta' : 'prosegue', o.reg === 'jg' ? 'att' : '', { cls: 'stretta' }),
          el.nota('n1', 470, 4, 'risposte per ramo', 'mono'),
          el.box('q1', 470, 28, 370, 46, 'gli ingressi', o.dom >= 1 ? 'a, un intero con segno, in EDI' : '·', o.dom === 1 ? 'att' : o.dom > 1 ? 'on' : '', { cls: 'stretta' }),
          el.box('q2', 470, 80, 370, 46, 'l’uscita', o.dom >= 1 ? 'il contenuto di EAX' : '·', o.dom === 1 ? 'att' : o.dom > 1 ? 'on' : '', { cls: 'stretta' }),
          el.box('q3', 470, 132, 370, 46, 'ramo per a maggiore o uguale a 0', st.casi[0] || '·', o.caso === 0 ? 'att' : st.casi[0] ? 'on' : '', { cls: 'stretta' }),
          el.box('q4', 470, 184, 370, 46, 'ramo per a negativo', st.casi[1] || '·', o.caso === 1 ? 'att' : st.casi[1] ? 'on' : '', { cls: 'stretta' }),
          el.box('q5', 470, 238, 370, 46, 'la funzione calcola', st.nome || '·', st.nome ? 'att' : '', { cls: 'stretta' }),
          el.box('fin', 20, 294, 820, 46, null, o.fine ? 'per a = ' + N(a) + ' restituisce ' + N(ris) : '·', o.fine ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Argomento', N(a), 'a'], ['EAX', st.eax == null ? '?' : N(st.eax)], ['Calcolo', st.breve || '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ dom: 1, reg: 'edi' }, 0, 'Gli ingressi e l’uscita', 'La prima MOV copia in EAX i 32 bit di EDI. Per riconoscere gli ingressi servono anche le eventuali letture di altri registri degli argomenti. Al ritorno EAX si legge come intero con segno.',
        { chiedi: { d: 'Quanti registri degli argomenti vengono letti nel listato?', o: ['Uno', 'Due', 'Nessuno'], g: 0, no: 'MOV e CMP leggono entrambe EDI. Il listato scrive in EAX prima di usarlo nel calcolo.' } });
      st.eax = a;
      P({ dom: 2, riga: 0, reg: 'eax' }, 1, 'Una copia dell’argomento', 'Dopo MOV sia EDI sia EAX contengono l’argomento a. Il confronto successivo legge EDI lasciando intatta la copia in EAX.', { calc: 'EAX = a = ' + N(a) });
      st.sf = neg ? 1 : 0; st.of = 0; st.fonte = ' da CMP';
      P({ dom: 2, riga: 1, reg: 'fl' }, 2, 'Il confronto con zero', 'CMP sottrae 0 da EDI e scrive i flag. La differenza è l’argomento stesso, ' + N(a) + ': SF ne copia il segno e vale ' + st.sf + ', mentre OF vale 0, poiché la sottrazione di zero lascia il valore all’interno dell’intervallo.',
        { calc: N(a) + ' − 0 · SF = ' + st.sf + ' · OF = 0', chiedi: { d: 'JGE salta quando SF e OF sono uguali, cioè quando EDI è maggiore o uguale a zero. Con EDI = ' + N(a) + ', il salto avviene?', o: ['Sì', 'No'], g: neg ? 1 : 0, no: neg ? 'L’argomento è negativo: SF vale 1, OF vale 0, e il salto è escluso.' : 'L’argomento è maggiore o uguale a zero: SF e OF valgono entrambi 0, e il salto avviene.' } });
      st.salto = !neg;
      if (!neg) st.casi[0] = 'restituisce a';
      P({ dom: 2, riga: 2, reg: 'jg', caso: neg ? null : 0 }, 2, neg ? 'Il salto non avviene' : 'Il salto avviene', neg ? 'SF e OF sono diversi. JGE prosegue con la quarta istruzione a 0x401007.' : 'I due flag sono uguali. JGE salta a 0x401009, dove EAX contiene ancora a.', { calc: neg ? 'ramo per a < 0' : 'ramo per a ≥ 0' });
      if (neg) {
        st.eax = ris; st.casi[1] = ramoNeg;
        st.sf = Number(ris < 0); st.of = Number(limite); st.fonte = ABS ? ' da NEG' : ' da XOR';
        P({ dom: 2, riga: 3, reg: 'eax', caso: 1 }, 3, limite ? 'Il minimo con segno' : ABS ? 'Il cambio di segno' : 'L’azzeramento',
          limite ? 'L’opposto matematico è 2 147 483 648. Su 32 bit NEG produce ancora 0x80000000, che con segno vale −2 147 483 648. Ora SF e OF valgono 1. JGE aveva già letto i flag di CMP.' :
            ABS ? 'NEG sottrae ' + N(a) + ' da zero e scrive ' + N(ris) + ' in EAX. Il risultato è positivo e rappresentabile, quindi SF e OF valgono entrambi 0.' :
              'Lo XOR di EAX con sé stesso azzera il registro. Il risultato ha il bit di segno a zero e anche OF vale 0.',
          { calc: limite ? 'EAX = 0x80000000 · OF = 1' : ABS ? '−(' + N(a) + ') = ' + N(ris) : 'EAX = 0' });
      } else {
        P({ dom: 2, riga: 4, saltata: true, caso: 0 }, 3, 'La quarta istruzione omessa', 'Su questo ramo l’istruzione `' + U.QUARTA[p.f] + '` resta ineseguita. Per stabilire il comportamento della funzione con un argomento negativo occorre seguire anche l’altro ramo, con un altro valore di prova oppure con le lettere.', { calc: 'EAX = a = ' + N(a) });
      }
      st.casi = ['restituisce a', ramoNeg];
      P({ dom: 3, riga: 4, reg: 'eax', saltata: !neg, fine: true }, 4, 'I rami si riuniscono', 'Entrambi i rami arrivano a RET all’indirizzo 0x401009. Per a ≥ 0 rimane la copia di EDI. Per a < 0 il valore in EAX dipende da `' + U.QUARTA[p.f] + '`.', { calc: 'EAX = ' + N(ris) });
      st.nome = ABS ? '|a| se rappresentabile, altrimenti a' : 'la parte positiva di a';
      st.breve = limite ? 'overflow' : ABS ? 'valore assoluto' : 'parte positiva';
      P({ dom: 3, riga: 4, saltata: !neg, fine: true }, 5, ABS ? 'Il limite del valore assoluto' : 'La parte positiva',
        ABS ? 'Il risultato coincide con il valore assoluto per tutti gli interi con segno a 32 bit tranne il minimo. In quel caso il registro conserva il valore negativo e OF segnala il superamento del limite.' :
          'Il risultato è il maggiore fra a e zero. Anche il minimo con segno diventa zero, mentre la funzione con NEG in quel caso conserva il valore di partenza.',
        { calc: limite ? 'EAX = ' + N(ris) + ' · OF = 1' : ABS ? '|' + N(a) + '| = ' + N(ris) : 'max(' + N(a) + ', 0) = ' + N(ris), esito: ['restituisce ' + N(ris), 'si'] });
      return { passi, esito: ris };
    }
  },
  bilancio: {
    regola: [
      'La convenzione di chiamata aiuta a riconoscere gli ingressi usati e il registro del risultato. I parametri mai letti possono restare invisibili nel codice macchina.',
      'A ogni percorso si associa la condizione che lo rende possibile e il valore che arriva al ritorno. La larghezza dei registri stabilisce se la formula matematica è valida anche agli estremi.'
    ],
    errori: [
      ['Provare la funzione con un solo valore.', 'Con l’argomento 7 le due funzioni dell’esperimento restituiscono entrambe 7. Si distinguono soltanto sugli argomenti negativi.'],
      ['Trascurare i valori di confine.', 'JGE include lo zero fra i valori che saltano a RET. All’estremo negativo, NEG lascia invariato il minimo con segno e imposta OF.'],
      ['Leggere le istruzioni come se fossero tutte eseguite.', 'Qui il salto supera la quarta istruzione e porta direttamente a RET, comune ai due rami.']
    ],
    saFare: ['Riconoscere gli ingressi usati e il risultato in base alla convenzione di chiamata.', 'Seguire separatamente i rami di un salto condizionale.', 'Scrivere la descrizione per casi e ricavarne il calcolo svolto dalla funzione.'],
    esercizi: [
      { d: 'Una funzione esegue `mov eax, edi`, `cmp edi, esi`, `jge fine`, `mov eax, esi` e, all’etichetta fine, `ret`. Entra con EDI = −3 ed ESI = −8. Quanto vale EAX al ritorno, letto con segno?', segnaposto: 'Un numero, con il segno', giuste: ['-3', '−3'],
        ok: 'Poiché −3 è maggiore di −8, JGE salta a RET e lascia in EAX la copia di EDI.',
        diagnosi: [
          { se: ['-8', '−8'], msg: 'La seconda MOV copierebbe −8 in EAX. JGE la salta perché −3 è maggiore di −8.' },
          { se: ['5'], msg: 'Il valore indicato è la differenza calcolata da CMP, che è scartata. In EAX resta uno dei due argomenti.' },
          { se: ['3', '8'], msg: 'La funzione restituisce uno dei due argomenti invariato, con il proprio segno.' }
        ],
        altro: 'La seconda MOV può sostituire la copia di EDI solo se JGE prosegue in sequenza.',
        indizi: ['Dopo la prima istruzione EAX contiene −3.', 'JGE salta se EDI è maggiore o uguale a ESI, con segno: −3 è maggiore di −8.', 'Il salto avviene e oltrepassa `mov eax, esi`.'],
        svolgimento: ['`mov eax, edi`: EAX = −3.', '`cmp edi, esi`: confronto fra −3 e −8, con segno.', '−3 è maggiore: JGE salta a fine.', 'La funzione restituisce −3.'] },
      { d: 'Una funzione esegue `mov eax, edi`, `cmp edi, esi`, `jge fine`, `mov eax, esi` e, all’etichetta fine, `ret`. Gli ingressi in EDI ed ESI e il risultato in EAX sono interi con segno a 32 bit. Che cosa calcola?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il massimo dei due argomenti, letti con segno', ok: true, fb: 'Se il primo è maggiore o uguale al secondo, il salto lascia in EAX la copia del primo. Altrimenti MOV copia il secondo.' },
        { t: 'Il minore dei due argomenti, letti con segno', fb: 'JGE oltrepassa la seconda MOV quando il primo argomento è maggiore o uguale: in tal caso resta il primo, cioè il maggiore.' },
        { t: 'La differenza fra i due argomenti', fb: 'La differenza è calcolata da CMP soltanto per scrivere i flag, ed è poi scartata.' }] }
    ],
    sfida: ['cslez2_6_05_random_assembly_05', 'Argomenti e lettura del codice ottimizzato']
  }
});
SL.unita266 = { QUARTA: { abs: 'neg eax', pos: 'xor eax, eax' }, calcola: (f, a) => (a >= 0 ? a : f === 'abs' ? (-a | 0) : 0) };
