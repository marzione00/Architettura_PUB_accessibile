'use strict';
SL.registra('2.1.3', {
  titolo: 'Lettura di brevi sequenze di istruzioni',
  obiettivo: 'Obiettivo: leggere una sequenza di MOV e ADD compilando una traccia, cioè annotando il contenuto dei registri dopo ogni istruzione.',
  concetti: [['tabella', 'Traccia'], ['puntatore', 'Destinazione e sorgente'], ['register', 'Copie indipendenti']],
  filigrana: ['tabella', 'register', 'alu'],
  richiami: {
    carte: [
      { sim: 'operation', da: 'Dall’unità 2.1.1', t: 'MOV e ADD', d: 'MOV copia un valore nella destinazione. ADD somma un valore alla destinazione e vi scrive il risultato.' },
      { sim: 'register', da: 'Dall’unità 2.1.1', t: 'Gli effetti di una scrittura', d: 'Le istruzioni considerate scrivono nella destinazione e fanno avanzare RIP. ADD aggiorna anche i flag aritmetici.' },
      { sim: 'strati', da: 'Dall’unità 2.1.2', t: 'Le viste da 32 bit', d: 'EAX ed ECX sono le metà basse di RAX e di RCX. Una scrittura in una vista da 32 bit azzera la metà alta.' }
    ],
    domanda: { d: 'Prima di proseguire: EAX contiene 9. Il processore esegue una MOV che copia EAX in ECX. Quanto vale EAX subito dopo?', o: [
      { t: '9', ok: true, fb: 'MOV copia. La sorgente viene letta e conserva il proprio contenuto.' },
      { t: '0', fb: 'MOV lascia invariata la sorgente. Il nome suggerisce uno spostamento, mentre l’operazione è una copia.' },
      { t: 'Un valore imprevedibile', fb: 'La sorgente viene soltanto letta, e resta quindi 9.' }
    ] }
  },
  idea: {
    titolo: 'Lettura di un programma una riga alla volta',
    termini: ['sintassi intel', 'traccia di esecuzione'],
    testo: [
      'Nel tratto di programma in esame ogni istruzione viene eseguita una volta, nell’ordine del listato. Per ricavare i valori finali bastano lo stato iniziale e le regole di MOV e ADD.',
      'Il corso adotta la [[sintassi intel|sintassi Intel]]. Nelle forme di MOV e ADD con due operandi si scrive prima la destinazione e poi la sorgente. In `add eax, ecx` la destinazione EAX fornisce il primo addendo e riceve la somma. ECX fornisce il secondo addendo e conserva il proprio valore.',
      'Anche in `mov ecx, eax` i due registri sono distinti. La copia lascia inalterato EAX e ne scrive il valore in ECX. Da quel momento i registri contengono lo stesso numero. Una modifica successiva di uno dei due lascia invariato l’altro.',
      'In `add eax, eax` la sorgente coincide con la destinazione. Entrambi gli addendi sono il valore che EAX conteneva prima dell’istruzione. Il processore scrive in EAX i 32 bit bassi del doppio di quel valore.',
      'Una [[traccia di esecuzione]] registra gli effetti di ciascuna istruzione. La prima riga descrive lo stato iniziale. Il punto interrogativo indica un valore ignoto. Ogni riga successiva riporta i valori dei registri dopo l’istruzione indicata.',
      { fig: 'scena', w: 620, h: 232, titolo: 'Una traccia di tre istruzioni', nota: 'La copia porta 5 in ECX. La somma successiva scrive 6 in EAX e lascia 5 in ECX.', els: [
        SL.el.nota('h1', 300, 0, 'EAX', 'mono'), SL.el.nota('h2', 440, 0, 'ECX', 'mono'),
        SL.el.box('i0', 10, 26, 250, 44, null, 'stato iniziale', '', { cls: 'stretta' }), SL.el.cella('a0', 280, 26, 120, 44, '?', 'off', { piccola: true }), SL.el.cella('c0', 420, 26, 120, 44, '?', 'off', { piccola: true }),
        SL.el.box('i1', 10, 78, 250, 44, null, 'mov eax, 5', '', { cls: 'stretta' }), SL.el.cella('a1', 280, 78, 120, 44, '5', 'att', { piccola: true }), SL.el.cella('c1', 420, 78, 120, 44, '?', 'off', { piccola: true }),
        SL.el.box('i2', 10, 130, 250, 44, null, 'mov ecx, eax', '', { cls: 'stretta' }), SL.el.cella('a2', 280, 130, 120, 44, '5', '', { piccola: true }), SL.el.cella('c2', 420, 130, 120, 44, '5', 'att', { piccola: true }),
        SL.el.box('i3', 10, 182, 250, 44, null, 'add eax, 1', '', { cls: 'stretta' }), SL.el.cella('a3', 280, 182, 120, 44, '6', 'att', { piccola: true }), SL.el.cella('c3', 420, 182, 120, 44, '5', '', { piccola: true })] },
      'Nella figura la seconda istruzione legge il 5 scritto dalla prima. La terza modifica soltanto EAX fra i due registri della tabella. Si può quindi ricostruire il valore finale di ECX risalendo fino alla riga della copia.',
      'La traccia segue solo EAX ed ECX. Ogni scrittura in una di queste viste azzera la metà alta del registro corrispondente. Le due colonne omettono gli aggiornamenti di RIP e dei flag.'
    ]
  },
  esperimento: {
    faremo: [
      'Quattro istruzioni agiscono su EAX ed ECX. I controlli fissano il valore iniziale da caricare in EAX e il numero da aggiungervi. Gli indirizzi del listato corrispondono a istruzioni di cinque, tre, due e due byte.',
      'Per ciascuna istruzione si individuano i valori letti nella riga precedente. La terza istruzione copia il risultato parziale in ECX. Nell’ultima riga si può verificare quale dei due registri conserva la copia.'
    ],
    vedrai: [
      ['tabella', 'Il programma', 'A sinistra: le quattro istruzioni con i relativi indirizzi.'],
      ['register', 'La traccia', 'Al centro: una riga per istruzione, con il contenuto di EAX e di ECX dopo la sua esecuzione.'],
      ['alu', 'L’operazione in corso', 'A destra: i valori letti dall’istruzione e il calcolo svolto.']
    ]
  },
  lab: {
    titolo: 'Quattro istruzioni, due registri',
    scena: { w: 860, h: 330 },
    atti: ['Lo stato iniziale', 'La prima somma', 'La copia', 'La seconda somma', 'Il risultato'],
    controlli: [
      { id: 'x', tipo: 'num', eti: 'Numero di partenza', min: 0, max: 30, salti: [1, 5], valore: 5 },
      { id: 'd', tipo: 'num', eti: 'Incremento della prima somma', min: 1, max: 9, salti: [1], valore: 3 }
    ],
    previsione: {
      domanda: (p) => 'Il programma è: `mov eax, ' + p.x + '`, `add eax, ' + p.d + '`, `mov ecx, eax`, `add eax, ecx`. Quanto varrà EAX al termine?',
      opzioni: (p) => Array.from(new Set([2 * (p.x + p.d), p.x + p.d, p.x + 2 * p.d, 2 * p.x + p.d])).sort((a, b) => a - b)
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'La previsione era ' + pred + '. ') +
      'Prima della quarta istruzione EAX ed ECX contengono entrambi ' + (p.x + p.d) + '. La somma dà ' + esito + ' e viene scritta solo in EAX.',
    costruisci(p) {
      const el = SL.el, passi = [];
      const x = p.x, d = p.d, s1 = x + d, fin = 2 * s1;
      const IST = [['0x401000', 'mov eax, ' + x], ['0x401005', 'add eax, ' + d], ['0x401008', 'mov ecx, eax'], ['0x40100A', 'add eax, ecx']];
      // La traccia: riga 0 è lo stato iniziale, poi una riga per istruzione. null indica un contenuto ignoto.
      const T = [[null, null], [x, null], [s1, null], [s1, s1], [fin, s1]], SCRIVE = [null, 0, 0, 1, 0];
      const Y = (k) => 30 + k * 56, V = (v) => (v == null ? '?' : String(v));
      const quadro = (o) => {
        o = o || {};
        const fatte = o.fatte, els = [el.nota('h0', 40, 0, 'ISTRUZIONE', 'mono'), el.nota('h1', 330, 0, 'EAX DOPO', 'mono'), el.nota('h2', 470, 0, 'ECX DOPO', 'mono')];
        els.push(el.box('i0', 40, Y(0), 260, 48, null, 'stato iniziale', '', { cls: 'stretta' }));
        IST.forEach((r, k) => els.push(el.box('i' + (k + 1), 40, Y(k + 1), 260, 48, r[0], r[1], o.riga === k + 1 ? 'att' : k + 1 <= fatte ? 'on' : '', { cls: 'stretta' })));
        for (let k = 0; k <= 4; k++) for (let c = 0; c < 2; c++) {
          const visibile = k <= fatte, v = T[k][c];
          els.push(el.cella('t' + k + c, 330 + c * 140, Y(k), 120, 48, visibile ? V(v) : '·', !visibile ? 'off' : o.leggi && o.leggi.includes(k + ':' + c) ? 'att' : k === fatte && SCRIVE[k] === c && o.scritta ? 'att' : v == null ? 'off' : 'on', { piccola: true }));
        }
        els.push(el.box('lav', 620, 30, 210, 104, 'valori letti', o.letti || '·', o.letti ? 'on' : '', { sim: 'lente', cls: 'stretta' }));
        els.push(el.box('cal', 620, 148, 210, 104, 'calcolo', o.calcolo || '·', o.calcolo ? 'att' : '', { sim: 'alu', cls: 'stretta' }));
        return els;
      };
      const hud = (k) => [['Istruzioni eseguite', k + ' su 4', 'a'], ['EAX', V(T[k][0])], ['ECX', V(T[k][1]), 'c']];
      const P = (k, o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(k), els: quadro(Object.assign({ fatte: k }, o)) }, extra));

      P(0, {}, 0, 'Lo stato iniziale', 'I punti interrogativi indicano che i valori iniziali di EAX ed ECX sono ignoti. Il programma scrive in ciascuno dei due registri prima di usarne il contenuto.');
      P(0, { riga: 1, letti: 'immediato ' + x }, 1, 'Prima istruzione: i valori letti', 'La destinazione è EAX, la sorgente è l’immediato ' + x + '. MOV legge soltanto la sorgente: il contenuto precedente di EAX viene ignorato.', { calc: 'mov eax, ' + x });
      P(1, { riga: 1, scritta: true, letti: 'immediato ' + x, calcolo: 'EAX ← ' + x }, 1, 'Prima istruzione: il registro scritto', 'EAX riceve ' + x + '. ECX è estraneo all’istruzione e conserva il contenuto precedente, ancora ignoto.', { calc: 'EAX = ' + x });
      P(1, { riga: 2, leggi: ['1:0'], letti: 'EAX = ' + x + ' · immediato ' + d }, 1, 'Seconda istruzione: i valori letti', 'ADD legge entrambi gli operandi: la destinazione EAX, che vale ' + x + ', e l’immediato ' + d + '.', { calc: 'add eax, ' + d });
      P(2, { riga: 2, scritta: true, letti: 'EAX = ' + x + ' · immediato ' + d, calcolo: x + ' + ' + d + ' = ' + s1 }, 1, 'Seconda istruzione: il registro scritto', 'La prima somma sostituisce ' + x + ' con ' + s1 + ' in EAX. Il registro ECX conserva il valore iniziale, ancora ignoto.',
        { calc: x + ' + ' + d + ' = ' + s1, chiedi: { d: 'La prossima istruzione è `mov ecx, eax`. Dopo la sua esecuzione, quanto varrà EAX?', o: [String(s1), '0', 'Un valore ignoto'], g: 0, no: 'MOV legge la sorgente e la lascia invariata. EAX conserva ' + s1 + '.' } });
      P(2, { riga: 3, leggi: ['2:0'], letti: 'EAX = ' + s1 }, 2, 'Terza istruzione: i valori letti', 'In questo caso la destinazione è ECX e la sorgente è EAX. MOV legge EAX, che vale ' + s1 + '.', { calc: 'mov ecx, eax' });
      const opz = Array.from(new Set([s1, fin, 0])).sort((a, b) => a - b).map(String);
      P(3, { riga: 3, scritta: true, letti: 'EAX = ' + s1, calcolo: 'ECX ← ' + s1 }, 2, 'Terza istruzione: il registro scritto', 'ECX riceve una copia di ' + s1 + '. La MOV lascia EAX invariato, quindi entrambi i registri contengono il risultato della prima somma.',
        { calc: 'ECX = ' + s1, chiedi: { d: 'L’ultima istruzione è `add eax, ecx`. Dopo la sua esecuzione, quanto varrà ECX?', o: opz, g: opz.indexOf(String(s1)), no: 'La destinazione è EAX. ECX è la sorgente: viene letto e resta ' + s1 + '.' } });
      P(3, { riga: 4, leggi: ['3:0', '3:1'], letti: 'EAX = ' + s1 + ' · ECX = ' + s1 }, 3, 'Quarta istruzione: i valori letti', 'ADD legge i due operandi prima di scrivere: EAX vale ' + s1 + ' ed ECX vale ' + s1 + '.', { calc: 'add eax, ecx' });
      P(4, { riga: 4, scritta: true, letti: 'EAX = ' + s1 + ' · ECX = ' + s1, calcolo: s1 + ' + ' + s1 + ' = ' + fin }, 3, 'Quarta istruzione: il registro scritto', 'La somma, ' + fin + ', è scritta nella destinazione EAX. ECX conserva la copia della prima somma.', { calc: s1 + ' + ' + s1 + ' = ' + fin });
      P(4, {}, 4, 'La traccia completa', 'Al termine ECX conserva la prima somma, ' + s1 + '. EAX ne contiene il doppio, ' + fin + '. Con i valori selezionabili il massimo è 2 × (30 + 9) = 78, che rientra in 32 bit.', { calc: 'EAX = 2 × (' + x + ' + ' + d + ') = ' + fin });
      return { passi, esito: fin };
    }
  },
  bilancio: {
    regola: [
      'In sintassi Intel la destinazione di MOV e ADD precede la sorgente. Se i due nomi indicano lo stesso registro, come in `add eax, eax`, il valore precedente fornisce entrambi gli addendi.',
      'Una riga della traccia riporta i valori dopo l’istruzione. Per un registro rimasto intatto si ricopia il valore della riga precedente.'
    ],
    errori: [
      ['Leggere gli operandi al contrario.', 'In `mov ecx, eax` il registro scritto è ECX. EAX è la sorgente e resta invariato.'],
      ['Impiegare un valore non più attuale.', 'Prima di impiegare un registro è opportuno risalire la traccia fino all’ultima riga che lo ha scritto.'],
      ['Ritenere che due registri con lo stesso valore siano collegati.', 'Dopo una copia i due registri sono indipendenti. Una scrittura in uno lascia invariato l’altro.']
    ],
    saFare: ['Leggere un’istruzione in sintassi Intel, distinguendo destinazione e sorgente.', 'Compilare la traccia di una breve sequenza di MOV e ADD.', 'Ricavare dalla traccia la formula calcolata dal programma.'],
    esercizi: [
      { d: 'Si compili la traccia di questo programma: `mov eax, 4`, `mov ecx, eax`, `add ecx, 3`, `add eax, ecx`. Quanto vale EAX al termine?', segnaposto: 'Un numero', giuste: ['11', '0xb', '0x0b'],
        ok: 'Dopo la terza istruzione ECX vale 7 ed EAX vale ancora 4. L’ultima somma dà 4 + 7 = 11.',
        diagnosi: [
          { se: ['8'], msg: 'Il risultato 8 corrisponde a 4 + 4. Prima dell’ultima somma la terza istruzione aumenta ECX di 3.' },
          { se: ['7'], msg: 'Questo è il valore finale di ECX. EAX riceve la somma dei due registri.' },
          { se: ['14'], msg: 'Il risultato 14 richiederebbe due addendi uguali a 7. La terza istruzione porta ECX a 7 e lascia EAX a 4.' }
        ],
        altro: 'Il valore è diverso. Si scriva una riga per istruzione, con due colonne, e si riporti ogni volta il registro che resta invariato.',
        indizi: ['Dopo le prime due istruzioni EAX ed ECX valgono entrambi 4.', 'La terza istruzione scrive soltanto ECX, che diventa 7.', 'L’ultima istruzione legge EAX = 4 ed ECX = 7.'],
        svolgimento: ['`mov eax, 4`: EAX = 4.', '`mov ecx, eax`: EAX = 4, ECX = 4.', '`add ecx, 3`: EAX = 4, ECX = 7.', '`add eax, ecx`: EAX = 4 + 7 = 11, ECX = 7.'] },
      { d: 'EAX contiene 6. Quanto vale dopo `add eax, eax`?', guida: 'Si scelga la risposta.', o: [
        { t: '12', ok: true, fb: 'Il valore iniziale di EAX fornisce entrambi gli addendi. La somma 6 + 6 dà 12.' },
        { t: '6', fb: 'ADD scrive il risultato nella destinazione, che viene quindi modificata.' },
        { t: '24', fb: 'La somma è eseguita una sola volta, sui valori letti prima della scrittura: 6 + 6.' }] }
    ]
  }
});
