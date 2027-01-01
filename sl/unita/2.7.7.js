'use strict';
SL.registra('2.7.7', {
  titolo: 'Verifiche per una revisione di sicurezza della memoria',
  obiettivo: 'Obiettivo: verificare che una stringa C entri nella destinazione, contando i byte del testo e il terminatore prima della copia.',
  concetti: [['char', 'La stringa e il terminatore'], ['bilancio', 'Lunghezza minore della capacità'], ['lente', 'Le domande di una revisione']],
  filigrana: ['char', 'lente', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'char', da: 'Dalle unità 1.2.4 e 1.3.2', t: 'ASCII e UTF-8', d: 'In UTF-8 ogni carattere ASCII occupa un byte. Per altri punti di codice servono da due a quattro byte.' },
      { sim: 'conflitto', da: 'Dall’unità 2.7.2', t: 'La copia senza controllo', d: 'Se una copia supera la capacità del buffer, in C il comportamento è indefinito. In una simulazione si possono indicare le celle che sarebbero fuori limite.' },
      { sim: 'puntatore', da: 'Dall’unità 2.3.5', t: 'Il confronto prima dell’accesso', d: 'Un controllo confronta la posizione richiesta con la fine dell’area ed esegue un salto quando l’accesso cadrebbe all’esterno.' }
    ],
    domanda: { d: 'Prima di proseguire: un buffer di 8 byte ha le celle numerate a partire da 0. Qual è il primo indice esterno al buffer?', o: [
      { t: '8', ok: true, fb: 'Le otto celle hanno gli indici da 0 a 7. L’indice 8 è il primo esterno.' },
      { t: '7', fb: 'La cella 7 è l’ultima del buffer: contando da 0, otto celle raggiungono l’indice 7.' },
      { t: '9', fb: 'L’indice 9 supera di due posizioni l’ultimo indice valido, che è 7.' }
    ] }
  },
  idea: {
    titolo: 'Lo spazio per il terminatore',
    termini: ['terminatore', 'errore di uno'],
    testo: [
      'Durante la revisione di una copia di stringhe occorre prima stabilire quali byte siano leggibili nella sorgente e quali scrivibili nella destinazione. La funzione dell’esempio riceve una sorgente valida di lunghezza nota e una capacità espressa in byte. Se manca spazio, deve rifiutare la richiesta senza modificare la destinazione.',
      'Una stringa ordinaria in C termina al primo byte di valore zero, il [[terminatore]]. La lunghezza n conta i byte che lo precedono. Il testo ASCII `ciao` ha lunghezza 4 e richiede cinque byte in memoria. In UTF-8 la lettera «è» scritta come U+00E8 usa i due byte C3 A8, ai quali si aggiunge 00 per la stringa completa.',
      { fig: 'celle', titolo: 'La parola ciao in un buffer di 8 byte', nota: 'Quattro caratteri, cinque byte occupati. Il terminatore si trova nella cella di indice 4.', celle: [
        { so: '0', v: 'c', st: 'on' }, { so: '1', v: 'i', st: 'on' }, { so: '2', v: 'a', st: 'on' }, { so: '3', v: 'o', st: 'on' }, { so: '4', v: '00', st: 'amb', gi: 'fine' }, { so: '5', v: '·' }, { so: '6', v: '·' }, { so: '7', v: '·' }] },
      'Con una capacità C positiva gli indici validi vanno da 0 a C − 1. Il terminatore deve trovare posto all’indice n, quindi occorre `n < C`. Con capacità zero manca anche lo spazio per il terminatore della stringa vuota.',
      'Scrivere `n <= C` ammette una lunghezza in più. Questo [[errore di uno]] si manifesta quando n è uguale a C. Per esempio, otto byte di testo riempiono un buffer di otto byte e lasciano il terminatore all’esterno.',
      'Il confronto diretto fra n e C evita di sommare 1 a una lunghezza che potrebbe essere già al massimo rappresentabile. La routine esegue il confronto prima della copia. In caso di successo scrive tutti i byte, compreso lo zero finale.',
      'Una verifica utile considera le lunghezze immediatamente sotto la capacità, uguali alla capacità e appena superiori. In ciascun caso vanno confrontati l’esito dichiarato dalla routine e il contenuto effettivo della destinazione.'
    ]
  },
  esperimento: {
    faremo: [
      'La sorgente contiene solo lettere ASCII. Il numero n misura i byte di testo prima del terminatore. Cambiando n e la capacità C si può individuare la prima richiesta che la routine deve respingere.',
      'Il confronto fra `n < C` e `n <= C` è particolarmente utile per n e C entrambi uguali a 8 e per la stringa vuota con capacità zero. Nel secondo caso il solo byte da scrivere è il terminatore.'
    ],
    vedrai: [
      ['byte', 'La memoria', 'In alto: le celle del buffer con i rispettivi indici, seguite da posizioni esterne al buffer.'],
      ['char', 'La stringa', 'Al centro: i caratteri da copiare e il terminatore.'],
      ['bilancio', 'Il controllo', 'In basso: i numeri confrontati, l’esito e i byte scritti.']
    ]
  },
  lab: {
    titolo: 'Il terminatore è contenuto nel buffer?',
    scena: { w: 860, h: 330 },
    atti: ['La richiesta', 'Lo spazio necessario', 'Il controllo', 'La copia', 'Il bilancio'],
    controlli: [
      { id: 'cap', tipo: 'scelta', eti: 'Capacità del buffer, C', opzioni: [[8, '8 byte'], [4, '4 byte'], [0, '0 byte']], valore: 8 },
      { id: 'n', tipo: 'scelta', eti: 'Byte di testo ASCII, n', opzioni: [[0, '0'], [1, '1'], [3, '3'], [4, '4'], [5, '5'], [7, '7'], [8, '8'], [9, '9']], valore: 8 },
      { id: 'ctrl', tipo: 'scelta', eti: 'Condizione verificata', opzioni: [['giusto', 'n < C'], ['sbagliato', 'n <= C']], valore: 'giusto' }
    ],
    nota: 'Con il controllo corretto si prevedono i byte scritti in totale. Con il confronto errato si contano i byte esterni al buffer. La capacità zero indica che manca spazio scrivibile.',
    previsione: {
      domanda: (p) => 'Il testo ASCII occupa ' + p.n + ' byte prima del terminatore. Il buffer ha capacità ' + p.cap + ' byte. La routine copia tutta la stringa, terminatore compreso, solo se `' + (p.ctrl === 'giusto' ? 'n < C' : 'n <= C') + '`. In caso contrario rifiuta senza scrivere. ' + (p.ctrl === 'giusto' ? 'Quanti byte scrive in totale?' : 'Quanti byte risulterebbero esterni al buffer nella simulazione?'),
      opzioni: (p) => (p.ctrl === 'giusto' ? Array.from(new Set([0, p.n, p.n + 1])).sort((a, b) => a - b) : [0, 1, 2]).map((v) => [v, v + ' byte'])
    },
    confronto: (pred, esito, p) => {
      const tipo = p.ctrl === 'giusto' ? 'byte totali' : 'byte esterni';
      return 'Conteggio dei ' + tipo + '. Previsione ' + pred + ', risultato ' + esito + '. ' +
        (p.n < p.cap ? 'La capacità è sufficiente per la stringa completa di ' + (p.n + 1) + ' byte.' :
          p.n === p.cap && p.ctrl !== 'giusto' ? 'L’uguaglianza fa accettare la richiesta, ma il terminatore cade fuori dal buffer.' :
            'La routine rifiuta la richiesta e lascia invariata la destinazione.');
    },
    costruisci(p) {
      const el = SL.el, passi = [], C = p.cap, n = p.n, giusto = p.ctrl === 'giusto', W = 'SISTEMILAB', testo = W.slice(0, n), X0 = 34, PS = 66;
      const cond = giusto ? n < C : n <= C, COND = giusto ? 'n < C' : 'n <= C', SEGNO = giusto ? ' < ' : ' <= ';
      const st = { scritti: 0, ctrl: null }, GLI = n === 8 ? 'gli ' : 'i ', AGLI = n === 8 ? 'Agli ' : 'Ai ';
      const quadro = (o) => {
        const els = [el.nota('t1', 20, 0, 'LA MEMORIA', 'mono')], YA = 46, YB = 168;
        for (let k = 0; k < 12; k++) {
          const dentro = k < C, scritta = k < st.scritti;
          els.push(el.cella('m' + k, X0 + k * PS, YA, PS - 4, 44, scritta ? (k < n ? W[k] : '00') : '·', scritta ? (!dentro ? 'err' : o.nuovi && k >= o.da ? 'att' : 'on') : dentro ? '' : 'off', { piccola: true, cls: 'minuta', so: String(k) }));
        }
        if (o.bersaglio) els.push(el.cursore('cur', X0 + n * PS, YA + 48, PS - 4));
        if (C > 0) els.push(el.linea('lb', X0, YA + 60, X0 + C * PS - 4, YA + 60, 'on'), el.nota('nb', X0, YA + 66, 'buffer, indici da 0 a ' + (C - 1), 'mono minuta', 'on'));
        els.push(el.nota('nf', X0 + C * PS, YA + 66, C > 0 ? 'fuori dal buffer' : 'capacità zero, nessuna posizione disponibile', 'mono minuta'));
        els.push(el.nota('t2', 20, YB - 26, 'LA STRINGA DA COPIARE', 'mono'));
        for (let k = 0; k <= n; k++) els.push(el.cella('s' + k, X0 + k * PS, YB, PS - 4, 44, k < n ? W[k] : '00', k === n ? (o.term ? 'att' : 'on') : (o.rifiuto ? 'off' : 'on'), { piccola: true, cls: 'minuta' }));
        els.push(el.nota('nt', X0 + (n + 1) * PS + 6, YB + 14, '← terminatore', 'mono minuta', o.term ? 'att' : ''));
        els.push(el.box('b1', 20, 234, 148, 84, 'byte di testo, n', String(n), 'on', { cls: 'stretta' }),
          el.box('b2', 178, 234, 148, 84, 'byte necessari', o.fase >= 1 ? String(n + 1) : '·', o.fase === 1 ? 'att' : o.fase > 1 ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 336, 234, 148, 84, 'capacità, C', String(C), 'on', { cls: 'stretta' }),
          el.box('b4', 494, 234, 176, 84, COND, st.ctrl == null ? '·' : st.ctrl ? 'vero' : 'falso', o.fase === 2 ? 'att' : st.ctrl == null ? '' : 'on', { cls: 'stretta' }),
          el.box('b5', 680, 234, 166, 84, 'byte scritti', String(st.scritti), o.fine ? (o.male ? 'err' : 'att') : st.scritti ? 'on' : '', { cls: 'stretta' }));
        if (el.testo) {
          // Il cursore e la linea di delimitazione del buffer hanno un equivalente testuale.
          els.filter(e => !/^b[1-5]$/.test(e.id)).forEach(e => { e.desc = false; });
          const indice = o.bersaglio || st.scritti > n ? ' Il terminatore ha indice ' + n + (n < C ? ', interno al buffer.' : ', esterno al buffer.') : '';
          const scrittura = st.scritti ? (n ? 'Testo scritto «' + testo + '». ' : '') +
            (st.scritti > n ? 'Terminatore 00 scritto' + (n >= C ? ' fuori dal buffer.' : ' nel buffer.') : 'Terminatore ancora da scrivere.') : 'Destinazione invariata.';
          els.push(el.testo('memoria', FINO + indice + ' ' + scrittura),
            el.testo('sorgente', 'Sorgente ASCII, ' + (n ? '«' + testo + '» e terminatore 00.' : 'solo terminatore 00.')));
        }
        return els;
      };
      const hud = () => [['Byte di testo', String(n), 'a'], ['Capacità', C + ' byte'], ['Byte scritti', String(st.scritti), 'c']];
      const P = (o, atto, titolo, testoP, extra) => passi.push(Object.assign({ atto, titolo, testo: testoP, hud: hud(), els: quadro(o) }, extra));
      const FINO = C > 0 ? 'Il buffer di ' + C + ' byte ha gli indici da 0 a ' + (C - 1) + '.' : 'Il buffer ha capacità 0 ed è privo di celle.';

      P({ fase: 0 }, 0, 'La richiesta', (n ? 'Il testo ASCII `' + testo + '` occupa ' + n + ' byte prima del terminatore.' : 'La stringa vuota contiene solo il terminatore.') + ' ' + FINO,
        { chiedi: { d: 'Con ' + n + ' byte di testo ASCII, quanti byte richiede l’intera stringa C?', o: [n, n + 1, n + 2].map(String), g: 1, no: 'Ai byte del testo va aggiunto lo zero finale. La dimensione complessiva è ' + n + ' + 1 = ' + (n + 1) + ' byte.' } });
      P({ fase: 1, term: true, bersaglio: true }, 1, 'Lo spazio necessario', (n === 0 ? 'Alla stringa vuota serve un byte, quello del terminatore.' : n === 1 ? 'Al primo byte di testo segue il terminatore.' : AGLI + n + ' byte del testo si aggiunge lo zero finale e occorrono ' + (n + 1) + ' byte.') + ' La posizione prevista per il terminatore ha indice ' + n + '.',
        { calc: n + ' + 1 = ' + (n + 1) + ' byte', chiedi: { d: 'La cella di indice ' + n + ' appartiene al buffer?', o: ['Sì', 'No'], g: n < C ? 0 : 1, no: FINO + (n < C ? ' L’indice ' + n + ' rientra in questo intervallo.' : C > 0 ? ' L’indice ' + n + ' sta oltre.' : '') } });
      st.ctrl = cond;
      P({ fase: 2, bersaglio: true, term: true }, 2, 'Il controllo, prima della scrittura', giusto
        ? 'Prima di iniziare la copia la routine confronta la lunghezza con la capacità. La condizione `n < C`, cioè ' + n + ' < ' + C + ', è ' + (cond ? 'vera. L’indice del terminatore rientra fra quelli del buffer, e la copia può partire.' : 'falsa. Il terminatore cadrebbe all’esterno del buffer, e la copia è rifiutata prima dell’inizio.')
        : 'Prima di iniziare la copia la routine confronta la lunghezza con la capacità, e la condizione è scritta `n <= C`. Con ' + n + ' <= ' + C + ' risulta ' + (cond ? 'vera, e la copia parte.' : 'falsa, e la copia è rifiutata.') + (n === C ? ' La condizione corretta, `n < C`, sarebbe risultata falsa.' : ' In questo caso la condizione corretta, `n < C`, avrebbe dato il medesimo esito.'),
        { calc: n + SEGNO + C + ': ' + (cond ? 'vero' : 'falso') });
      if (!cond) {
        P({ fase: 3, rifiuto: true }, 3, 'La richiesta respinta', 'Il confronto ha dato esito falso. La routine segnala l’errore e lascia invariata la destinazione, senza copiare neppure una parte del testo.', { calc: 'byte scritti = 0' });
        P({ fase: 4, rifiuto: true, fine: true }, 4, 'Il bilancio', (C === 0 && n === 0 ? 'Anche per la stringa vuota manca un byte, quello del terminatore.' : n === C ? 'Il testo riempirebbe tutte le celle disponibili. Per il terminatore occorre una cella in più.' : 'Alla stringa completa servono ' + (n + 1) + ' byte e la destinazione ne offre ' + C + '.') + ' Il rifiuto evita ogni scrittura.', { calc: n + ' + 1 > ' + C, esito: [giusto ? '0 byte scritti' : '0 byte esterni al buffer', 'si'] });
        return { passi, esito: 0 };
      }
      const fuori = n >= C ? 1 : 0;
      if (n > 0) {
        st.scritti = n;
        P({ fase: 3, nuovi: true, da: 0 }, 3, 'I caratteri', 'La routine copia ' + (n === 1 ? 'il carattere nella cella 0.' : GLI + n + ' caratteri nelle celle da 0 a ' + (n - 1) + '.') + (n === C ? ' Il buffer è pieno fino all’ultima cella, e il terminatore deve ancora essere scritto.' : ''), { calc: 'byte scritti: ' + n });
      }
      st.scritti = n + 1;
      P({ fase: 3, nuovi: true, da: n, term: true, male: !!fuori }, 3, fuori ? 'Il terminatore cade all’esterno' : 'Il terminatore', fuori
        ? 'Nel modello il terminatore occupa la posizione ' + n + ', già esterna al buffer. In un programma C la scrittura fuori limite ha comportamento indefinito.'
        : 'Il byte di valore zero va nella cella di indice ' + n + (n === C - 1 ? ', l’ultima del buffer. La stringa lo riempie esattamente.' : '. Le celle successive del buffer restano invariate.'), { calc: '[' + n + '] = 00' });
      if (fuori) P({ fase: 4, fine: true, male: true }, 4, 'Il bilancio', 'Con n uguale a C il confronto `n <= C` accetta la richiesta. Il terminatore è il solo byte esterno. La condizione `n < C` avrebbe respinto la copia prima della prima scrittura.', { calc: n + ' + 1 > ' + C, esito: ['1 byte esterno al buffer', 'no'] });
      else P({ fase: 4, fine: true }, 4, 'Il bilancio', (n ? 'La stringa completa occupa ' + (n + 1) + ' byte, tutti nel buffer.' : 'Il terminatore è il solo byte scritto e rientra nel buffer.') + (giusto ? '' : ' Con n minore di C le due condizioni danno lo stesso esito. Per distinguerle serve il caso n uguale a C.'), { calc: n + ' + 1 <= ' + C, esito: [giusto ? (n + 1) + (n ? ' byte scritti' : ' byte scritto') : '0 byte esterni al buffer', 'si'] });
      return { passi, esito: giusto ? n + 1 : fuori };
    }
  },
  bilancio: {
    regola: [
      'Se n è la lunghezza in byte prima dello zero finale, una stringa C occupa n + 1 byte. Entra nella destinazione di capacità C se e solo se n < C.',
      'Il controllo precede la copia e riguarda la richiesta intera. Quando fallisce, la routine rifiuta senza scrivere alcun byte.'
    ],
    errori: [
      ['Scrivere il confronto come `n <= C`.', 'Con n uguale a C i caratteri riempiono il buffer e il terminatore cade nella prima cella esterna.'],
      ['Eseguire il controllo dopo la copia.', 'A quel punto la scrittura oltre i limiti è già avvenuta, e il controllo può soltanto constatarla.'],
      ['Trascurare la capacità zero.', 'Anche la stringa vuota richiede un byte per il terminatore. In un buffer privo di celle nessuna stringa è contenuta.'],
      ['Provare la routine soltanto con testi brevi.', 'L’errore di questo confronto si manifesta in un solo caso, quello in cui la lunghezza è uguale alla capacità. Tale caso va provato espressamente.']
    ],
    saFare: ['Calcolare il numero di byte occupati da una stringa, terminatore compreso.', 'Stabilire se una stringa è contenuta in un buffer mediante il confronto fra lunghezza e capacità.', 'Riconoscere un confronto scritto con il segno errato e il caso in cui fallisce.'],
    esercizi: [
      { d: 'Un buffer ha capacità 16 byte. Qual è il numero massimo di caratteri ASCII di una stringa C che vi è contenuta per intero, terminatore compreso?', segnaposto: 'Un numero', giuste: ['15', 'quindici'],
        ok: 'Con 15 caratteri il terminatore occupa la cella di indice 15, l’ultima del buffer.',
        diagnosi: [
          { se: ['16'], msg: 'Con 16 caratteri le celle da 0 a 15 sono tutte occupate, e il terminatore richiederebbe la cella 16, la prima esterna.' },
          { se: ['17'], msg: 'Il buffer ha 16 celle. Una stringa richiede i caratteri più un byte per il terminatore.' },
          { se: ['14'], msg: 'Con 14 caratteri il terminatore occupa la cella 14 e la cella 15 resta libera: è disponibile un carattere in più.' }
        ],
        altro: 'Nelle 16 celle del buffer devono trovare posto sia i byte del testo sia lo zero finale.',
        indizi: ['Una stringa di n caratteri ASCII occupa n + 1 byte.', 'Deve valere n + 1 ≤ 16, cioè n < 16.', 'Il massimo intero minore di 16.'],
        svolgimento: ['Byte occupati: n + 1.', 'Condizione: n < 16.', 'Massimo: n = 15, con il terminatore nella cella 15.'] },
      { d: 'Una routine copia una stringa di n byte di testo più il terminatore in un buffer di capacità C positiva dopo avere verificato `n <= C`. Con quale lunghezza il controllo è superato e la copia scrive all’esterno del buffer?', guida: 'Si scelga la risposta.', o: [
        { t: 'n uguale a C', ok: true, fb: 'I caratteri occupano le celle da 0 a C − 1 e il terminatore cade nella cella C, la prima esterna.' },
        { t: 'n uguale a C − 1', fb: 'Il terminatore occupa la cella C − 1, l’ultima del buffer. L’intera stringa resta all’interno.' },
        { t: 'n uguale a C + 1', fb: 'La condizione `n <= C` risulta falsa, e la routine rifiuta la copia.' }] }
    ]
  }
});
