'use strict';
SL.registra('2.2.3', {
  titolo: 'Moltiplicazione, divisione e calcolo dell’indirizzo efficace',
  obiettivo: 'Obiettivo: preparare il dividendo, ricavare quoziente e resto, riconoscere le due cause di #DE e usare LEA per un calcolo.',
  concetti: [['alu', 'DIV: quoziente e resto'], ['conflitto', 'Eccezione #DE'], ['puntatore', 'LEA']],
  filigrana: ['alu', 'conflitto', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'operation', da: 'Dall’unità 1.4.4', t: 'La divisione intera', d: 'Per 255 diviso 13 il quoziente è 19 e il resto è 8. Infatti 19 × 13 + 8 = 255 e 8 è minore di 13.' },
      { sim: 'operation', da: 'Dall’unità 2.2.2', t: 'IMUL', d: 'Con `imul eax, esi` il prodotto sostituisce il primo fattore in EAX. Se occorrono più di 32 bit si conservano i 32 bit bassi.' },
      { sim: 'memory', da: 'Dall’unità 2.1.2', t: 'Le parentesi quadre', d: 'In `mov rax, [rbx]` le parentesi racchiudono l’indirizzo iniziale degli otto byte da leggere.' }
    ],
    domanda: { d: 'Prima di proseguire: nella divisione intera di 17 per 5, quanto valgono quoziente e resto?', o: [
      { t: '3 e 2', ok: true, fb: 'Tre gruppi da cinque danno quindici, con un resto di due: 3 × 5 + 2 = 17.' },
      { t: '3 e 4', fb: 'Il resto è la differenza fra 17 e 3 × 5, cioè 2.' },
      { t: '2 e 7', fb: 'Un resto di 7 supera il divisore: da sette unità residue si ricava ancora un gruppo da cinque.' }
    ] }
  },
  idea: {
    titolo: 'Il doppio registro RDX:RAX e le espressioni di indirizzo',
    termini: ['div', 'eccezione del processore', 'indirizzo efficace', 'spiazzamento', 'lea'],
    testo: [
      'Il prodotto di due interi di 64 bit può richiedere 128 bit. Per conservarli tutti, `mul rcx` moltiplica RAX per RCX senza segno e scrive i 64 bit alti in RDX e i 64 bassi in RAX. La coppia si indica con RDX:RAX. Per il prodotto con segno si usa `imul rcx`. Con due operandi, invece, `imul rax, rcx` scrive soltanto i 64 bit bassi in RAX.',
      'Nella divisione senza segno con `div rcx` la coppia RDX:RAX contiene il dividendo. Il suo valore è RDX × 2⁶⁴ + RAX. L’unico operando esplicito di [[div|DIV]] è il divisore, qui RCX. Se si vuole dividere il solo valore di RAX, prima si azzera RDX. Basta `mov edx, 0` perché scrivere in EDX azzera anche i 32 bit alti di RDX.',
      'A divisione conclusa RAX contiene il quoziente e RDX il resto. Per verificarli si moltiplica il quoziente per il divisore e si aggiunge il resto. Si deve riottenere il dividendo e il resto deve essere minore del divisore. I flag aritmetici dopo DIV sono indefiniti.',
      { fig: 'scena', w: 720, h: 100, titolo: 'I registri di DIV, prima e dopo', nota: 'Prima di DIV si hanno RDX = 0, RAX = 17 e RCX = 5. Dopo DIV si leggono 3 in RAX e 2 in RDX. Infatti 3 × 5 + 2 = 17 e 2 < 5.', els: [
        SL.el.box('a', 10, 8, 120, 80, 'RDX', '0', ''), SL.el.box('b', 140, 8, 120, 80, 'RAX', '17', 'on'), SL.el.box('c', 270, 8, 120, 80, 'RCX', '5', 'on'),
        SL.el.linea('l', 390, 48, 440, 48, 'att'), SL.el.box('d', 440, 8, 130, 80, 'RAX · quoziente', '3', 'att'), SL.el.box('e', 580, 8, 130, 80, 'RDX · resto', '2', 'att')] },
      'Se il divisore è zero oppure il quoziente supera il massimo di 64 bit, `div rcx` genera l’[[eccezione del processore|eccezione]] #DE (divide error). Il controllo passa al codice che il sistema operativo ha predisposto per l’eccezione e i registri RAX e RDX conservano i valori precedenti alla divisione. Per esempio, con RDX = 1, RAX = 0 e RCX = 1, il quoziente sarebbe 2⁶⁴. Per rappresentarlo occorrerebbero 65 bit.',
      'Per dividere con segno un intero di 64 bit in RAX, `cqo` estende il segno in RDX. Poi `idiv rcx` calcola il quoziente troncato verso zero. Con −17 e 4 si ottengono −4 e il resto −1. Infatti (−4) × 4 + (−1) = −17. Un resto diverso da zero ha il segno del dividendo.',
      'Alcuni prodotti per piccole costanti si possono calcolare con le stesse operazioni che servono per formare un indirizzo. L’[[indirizzo efficace]] può avere la forma base + indice × scala + spiazzamento. La base e l’indice sono valori di registri. La scala può valere 1, 2, 4 o 8. Lo [[spiazzamento]] è una costante, anche negativa. I termini assenti danno un contributo nullo e la scala sottintesa è 1.',
      'Con RDI = 10 e RSI = 3, `lea rax, [rdi + rsi*4]` scrive in RAX il numero 10 + 3 × 4 = 22. L’istruzione [[lea|LEA]] lascia invariati i flag e non legge dati in memoria. Usando `mov rax, [rdi + rsi*4]` il processore tenterebbe di leggere otto byte a partire dall’indirizzo 22.'
    ]
  },
  esperimento: {
    faremo: [
      'Il valore iniziale di RDX è 16. Con `mov edx, 0` il dividendo coincide con il valore di RAX. Omettendo la copia, il dividendo cresce di 16 × 2⁶⁴.',
      'Il primo caso è 17 diviso 5. Portando il divisore a 16 si ottengono quoziente e resto uguali. Si può poi omettere la copia e confrontare l’esito con quello della divisione per zero.'
    ],
    vedrai: [
      ['register', 'I tre registri', 'In alto: RDX, RAX e RCX, con il ruolo che DIV assegna a ciascuno.'],
      ['alu', 'La divisione', 'Al centro: il calcolo del quoziente e del resto.'],
      ['scudo', 'La verifica', 'In basso: la relazione che ricostruisce il dividendo, oppure l’eccezione.']
    ]
  },
  lab: {
    titolo: 'Una divisione con DIV',
    scena: { w: 860, h: 320 },
    atti: ['La preparazione', 'Il divisore', 'I due risultati', 'La verifica'],
    nota: 'Se DIV genera #DE, la traccia si arresta prima della scrittura dei risultati.',
    controlli: [
      { id: 'a', tipo: 'scelta', eti: 'Metà bassa del dividendo, in RAX', opzioni: [17, 100, 255, 7, 64, 0], valore: 17 },
      { id: 'b', tipo: 'scelta', eti: 'Divisore, in RCX', opzioni: [5, 0, 3, 8, 16, 1], valore: 5 },
      { id: 'prep', tipo: 'scelta', eti: 'Preparazione di RDX', opzioni: [[1, 'mov edx, 0'], [0, 'RDX resta a 16']], valore: 1 }
    ],
    previsione: {
      domanda: (p) => 'RAX contiene ' + p.a + ', RCX contiene ' + p.b + ' e RDX contiene 16. ' + (p.prep === 0 ? 'Si esegue direttamente `div rcx`.' : 'Si esegue `mov edx, 0` prima di `div rcx`.') + ' Qual è l’esito della divisione?',
      opzioni: (p) => {
        const q = p.b ? Math.floor(p.a / p.b) : 0, r = p.b ? p.a % p.b : 0;
        const T = (x, y) => 'RAX = ' + x + ', RDX = ' + y;
        const alternative = [T(q, r), q === r ? T(q + 1, r) : T(r, q), '#DE · divisore zero', '#DE · quoziente troppo grande'];
        return alternative.sort().map((t) => [t, t]);
      }
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta.' : 'La previsione era «' + pred + '».') +
      (p.b === 0 ? ' Il divisore è zero. DIV genera #DE e non scrive risultati.'
        : p.prep === 0 ? ' RDX contiene 16, almeno quanto il divisore. Il quoziente richiederebbe più di 64 bit. DIV genera #DE.'
          : ' ' + esito + '. La verifica dà ' + Math.floor(p.a / p.b) + ' × ' + p.b + ' + ' + p.a % p.b + ' = ' + p.a + '.'),
    costruisci(p) {
      const el = SL.el, passi = [], a = p.a, b = p.b, prepara = p.prep !== 0;
      const s = { rdx: '16', rax: String(a), rcx: String(b) };
      const quadro = (o) => {
        o = o || {};
        const st = (k) => (o.err === k ? 'err' : o.att === k ? 'att' : '');
        return [
          el.nota('t1', 40, 0, 'I REGISTRI DI DIV', 'mono'),
          el.box('rdx', 40, 28, 250, 84, o.dopo ? 'RDX · resto' : 'RDX · metà alta', s.rdx, st('rdx') || (o.dopo ? 'on' : ''), { sim: 'register', riga: true }),
          el.box('rax', 305, 28, 250, 84, o.dopo ? 'RAX · quoziente' : 'RAX · metà bassa', s.rax, st('rax') || (o.dopo ? 'on' : ''), { sim: 'register', riga: true }),
          el.box('rcx', 570, 28, 260, 84, 'RCX · divisore', s.rcx, st('rcx'), { sim: 'register', riga: true }),
          el.box('ist', 40, 132, 250, 70, 'istruzione', o.ist || '·', o.ist ? 'att' : '', { cls: 'stretta' }),
          el.box('cal', 305, 132, 525, 70, 'calcolo', o.calcolo || '·', o.calcolo ? (o.male ? 'err' : 'on') : '', { sim: 'alu', riga: true, cls: 'stretta' }),
          el.box('ver', 40, 222, 790, 78, o.male ? 'esito' : 'verifica', o.verifica || '·', o.verifica ? (o.male ? 'err' : 'on') : '', { sim: o.male ? 'conflitto' : 'scudo', riga: true, cls: 'stretta' })
        ];
      };
      const hud = () => [['RAX', s.rax, 'a'], ['RDX', s.rdx], ['RCX', s.rcx, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'I registri prima della preparazione', 'RAX contiene ' + a + ' e RCX contiene ' + b + '. In RDX è rimasto 16 da un calcolo precedente.');
      if (prepara) s.rdx = '0';
      const alto = Number(s.rdx), errore = !b ? '#DE · divisore zero' : alto >= b ? '#DE · quoziente troppo grande' : null;
      const motivo = !b ? 'RCX contiene zero. La divisione per zero è indefinita.'
        : errore ? 'Il dividendo vale 16 × 2⁶⁴ + ' + a + '. Poiché il divisore è al massimo 16, il quoziente è almeno 2⁶⁴. In RAX il massimo è 2⁶⁴ − 1.'
          : 'La metà alta è zero e il divisore è positivo. Il quoziente non può superare il dividendo, che entra in RAX.';
      P({ att: 'rdx', ist: prepara ? 'mov edx, 0' : null }, 0, prepara ? 'Azzeramento di RDX' : 'La metà alta resta a 16',
        prepara ? 'La scrittura in EDX azzera tutto RDX. Il dividendo è ' + a + '.' : 'La copia è stata omessa. Il contributo della metà alta al dividendo è 16 × 2⁶⁴.',
        { calc: 'RDX:RAX = ' + alto + ':' + a, chiedi: { d: 'Con RDX = ' + alto + ' e RCX = ' + b + ', DIV può scrivere il quoziente in RAX?', o: ['Sì', 'No'], g: errore ? 1 : 0, no: motivo } });
      if (errore) {
        P({ err: b ? 'rdx' : 'rcx', ist: 'div rcx', calcolo: b ? 'quoziente ≥ 2⁶⁴' : 'divisore = 0', male: true }, 1,
          b ? 'Il quoziente supera il massimo' : 'Il divisore è zero', motivo, { calc: errore, esito: ['impossibile', 'no'] });
        P({ err: b ? 'rdx' : 'rcx', ist: 'div rcx', male: true, verifica: errore }, 3, 'L’eccezione #DE',
          'DIV si interrompe senza scrivere risultati. RAX contiene ancora ' + a + ' e RDX contiene ancora ' + alto + '. Il controllo passa al codice che il sistema operativo ha predisposto per l’eccezione.', { calc: errore });
        return { passi, esito: errore };
      }
      const q = Math.floor(a / b), r = a % b;
      P({ att: 'rcx', ist: 'div rcx' }, 1, 'La divisione è possibile', motivo, { calc: a + ' ÷ ' + b });
      const resti = Array.from(new Set([0, r, b, q, r + 1])).sort((x, y) => x - y);
      const gruppi = q === 0 ? 'Il quoziente è zero perché il dividendo è minore del divisore.' : q === 1 ? 'Si può formare un solo gruppo da ' + b + '.' : 'Si possono formare ' + q + ' gruppi da ' + b + '.';
      P({ ist: 'div rcx', calcolo: q + ' × ' + b + ' = ' + q * b }, 2, 'Calcolo del quoziente',
        gruppi + ' La traccia mostra ancora i registri prima di DIV.',
        { calc: 'quoziente = ' + q, chiedi: { d: 'Quanto resta di ' + a + ' dopo aver sottratto ' + q + ' × ' + b + '?', o: resti.map(String), g: resti.indexOf(r), no: 'Il resto si calcola sottraendo ' + q * b + ' da ' + a + '.' } });
      s.rax = String(q);
      s.rdx = String(r);
      P({ att: 'rdx', ist: 'div rcx', calcolo: a + ' − ' + q + ' × ' + b + ' = ' + r, dopo: true }, 2, 'I due risultati di DIV',
        'Al termine della stessa istruzione si leggono il quoziente ' + q + ' in RAX e il resto ' + r + ' in RDX. RCX contiene ancora ' + b + '.', { calc: 'resto = ' + a + ' − ' + q * b + ' = ' + r });
      P({ dopo: true, calcolo: 'quoziente ' + q + ' · resto ' + r, verifica: q + ' × ' + b + ' + ' + r + ' = ' + a + ' · ' + r + ' < ' + b }, 3, 'La verifica',
        'Aggiungendo il resto ' + r + ' al prodotto ' + q + ' × ' + b + ' si riottiene il dividendo ' + a + '. Anche il secondo controllo è soddisfatto perché ' + r + ' è minore di ' + b + '.', { calc: q + ' × ' + b + ' + ' + r + ' = ' + a });
      return { passi, esito: 'RAX = ' + q + ', RDX = ' + r };
    }
  },
  bilancio: {
    regola: [
      'Con un divisore di 64 bit DIV divide RDX:RAX senza segno. Per dividere il solo valore di RAX si azzera prima RDX. DIV scrive il quoziente in RAX e il resto in RDX.',
      'Un divisore nullo o un quoziente troppo grande per la destinazione provoca #DE. LEA calcola un indirizzo efficace e lo scrive in un registro, lasciando invariati i flag e la memoria.'
    ],
    errori: [
      ['Trascurare il valore iniziale di RDX.', 'Con `div rcx`, se RCX è positivo e RDX è maggiore o uguale a RCX, il quoziente è almeno 2⁶⁴.'],
      ['Cercare il resto in RAX.', 'RAX riceve il quoziente. Il resto è scritto in RDX.'],
      ['Ritenere che LEA legga la memoria.', 'Le parentesi quadre, in LEA, racchiudono soltanto l’espressione da calcolare. Il valore scritto è l’indirizzo calcolato.']
    ],
    saFare: ['Preparare RDX e RAX per una divisione con DIV.', 'Leggere quoziente e resto e verificarli con la relazione che ricostruisce il dividendo.', 'Calcolare il valore scritto da una LEA.'],
    esercizi: [
      { d: 'RDX contiene 0, RAX contiene 47 e RCX contiene 6. Quanto vale RDX dopo `div rcx`?', segnaposto: 'Un numero', giuste: ['5', 'cinque'],
        ok: 'Il 6 è contenuto sette volte in 47, e 7 × 6 = 42. Il resto, 47 − 42 = 5, è scritto in RDX.',
        diagnosi: [
          { se: ['7', 'sette'], msg: 'Il valore indicato è il quoziente, scritto in RAX. RDX riceve il resto.' },
          { se: ['0', 'zero'], msg: 'Zero era il contenuto di RDX prima della divisione. DIV vi scrive il resto.' },
          { se: ['47'], msg: 'Il valore indicato è il dividendo. Dopo DIV, RAX contiene il quoziente e RDX il resto.' }
        ],
        altro: 'Il valore è diverso. Si calcoli quante volte 6 è contenuto in 47 e quale resto si ottiene.',
        indizi: ['DIV scrive il quoziente in RAX e il resto in RDX.', 'Il 6 è contenuto sette volte in 47.', '7 × 6 fa 42.'],
        svolgimento: ['Dividendo: RDX:RAX = 47.', 'Il quoziente intero è 7 perché 7 × 6 ≤ 47 < 8 × 6. DIV lo scrive in RAX.', 'Resto: 47 − 42 = 5, scritto in RDX.', 'Riscontro: 7 × 6 + 5 = 47.'] },
      { d: 'RDI contiene 10 e RSI contiene 3. Che cosa contiene RAX dopo `lea rax, [rdi + rsi*4]`?', guida: 'Si scelga la risposta.', o: [
        { t: '22', ok: true, fb: 'LEA calcola l’espressione fra parentesi: 10 + 3 × 4 = 22.' },
        { t: '52', fb: 'La scala moltiplica soltanto l’indice: 10 + 3 × 4. Il valore 52 deriverebbe da (10 + 3) × 4.' },
        { t: 'Il contenuto della cella di indirizzo 22', fb: 'LEA si limita al calcolo e scrive il numero 22. Con MOV e la stessa sorgente si tenterebbe di leggere otto byte.' }] }
    ]
  }
});
