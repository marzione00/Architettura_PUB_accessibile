'use strict';
SL.registra('1.5.6', {
  titolo: 'Ragionamento booleano nel codice di sistema',
  obiettivo: 'Obiettivo: interrogare un byte di stato con una maschera, scegliere fra «tutti» e «almeno uno» e distinguere gli operatori logici dagli operatori bit a bit.',
  concetti: [['flag', 'Bit di stato'], ['scudo', 'Maschera'], ['conflitto', 'Condizione']],
  filigrana: ['flag', 'scudo', 'porta'],
  richiami: {
    carte: [
      { sim: 'scudo', da: 'Dall’unità 1.5.3', t: 'La maschera', d: 'Un byte scelto per indicare le posizioni di interesse. Con la AND si conservano soltanto i bit selezionati dalla maschera.' },
      { sim: 'porta', da: 'Dall’unità 1.5.1', t: 'La AND', d: 'Vale 1 soltanto quando entrambi gli ingressi valgono 1.' },
      { sim: 'scudo', da: 'Dall’unità 1.4.4', t: 'La precondizione', d: 'Condizione da verificare prima di un’operazione, affinché il risultato sia valido.' }
    ],
    domanda: { d: 'Prima di proseguire: quanto vale `0x05 & 0x07`?', o: [
      { t: '0x07', fb: 'Il valore indicato è il risultato della OR. Con la AND si conservano soltanto i bit a 1 in entrambi i byte.' },
      { t: '0x05', ok: true, fb: 'In binario 0101 & 0111 dà 0101: la maschera conserva tutti i bit di 0x05.' },
      { t: '0x02', fb: 'Il valore indicato è il bit che manca a 0x05 per raggiungere 0x07. La AND restituisce i bit comuni.' }
    ] }
  },
  idea: {
    titolo: 'Le condizioni per inviare un comando',
    termini: ['bit di stato', 'operatore logico', 'cortocircuito'],
    testo: [
      'Una stampante comunica al programma un byte che descrive diverse condizioni. Per ciascuna usa un [[bit di stato]], che vale 1 se la condizione è vera e 0 se è falsa. Un byte permette così di registrare fino a otto condizioni.',
      'Nell’esempio il bit 0 indica che la stampante è in linea, il bit 1 che c’è carta, il bit 2 che il coperchio è chiuso e il bit 3 che c’è inchiostro. I quattro bit alti valgono 0 e nelle figure si omettono. Il byte `0x05`, cioè 0000 0101, indica che la stampante è in linea e il coperchio è chiuso. Mancano carta e inchiostro.',
      'In C si usano qui due valori `unsigned int`, stato e maschera m. Per sapere se c’è carta basta verificare `(stato & 0x02u) != 0u`. Per controllare più condizioni insieme si pongono a 1 i bit corrispondenti di m. Con `m = 0x07u` si controllano il collegamento, la carta e il coperchio.',
      'Il programma invia il comando se il controllo scelto ha esito positivo. La prova `(stato & m) != 0u` richiede almeno una condizione vera. La prova `(stato & m) == m` le richiede tutte. Con m uguale a zero la prima prova fallisce e la seconda riesce, perché nessun bit richiesto manca. Le parentesi contano. Il C interpreta `stato & m == m` come `stato & (m == m)`, che equivale a `stato & 1`.',
      { fig: 'celle', titolo: 'I quattro bit bassi dello stato e della maschera', nota: 'Il risultato 0101 è diverso da zero e diverso dalla maschera: almeno una condizione è vera, e manca la carta.', celle: [
        { so: 'inchiostro', v: '0', gi: 'non richiesto' }, { so: 'coperchio', v: '1', st: 'on', gi: 'chiuso' }, { so: 'carta', v: '0', st: 'amb', gi: 'manca' }, { so: 'in linea', v: '1', st: 'on', gi: 'sì' }] },
      'Gli [[operatore logico|operatori logici]] `&&`, `||` e `!` interpretano zero come falso e ogni altro valore come vero. Restituiscono un `int` di valore 0 o 1. In 110 e 001 nessuna colonna contiene due 1. Quindi `6 & 1` vale 0 e `6 | 1` vale 7. Poiché entrambi gli operandi sono diversi da zero, `6 && 1` e `6 || 1` valgono 1, mentre `!6` vale 0.',
      'Il [[cortocircuito]] evita di valutare il secondo operando di `&&` se il primo è falso e quello di `||` se il primo è vero. Con d intero, per `d = 0` l’espressione `d != 0 && 10 / d > 3` è falsa e `d == 0 || 10 / d > 3` è vera. In entrambi i casi il programma evita la divisione per zero.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgono i quattro bit bassi del byte di stato, la maschera e il confronto da eseguire. Il laboratorio simula la decisione del programma di inviare un comando. L’esecuzione fisica della stampa dipende anche dalla stampante.',
      'Si calcola la AND una colonna alla volta, poi si confrontano i risultati dei due controlli sullo stesso stato.'
    ],
    vedrai: [
      ['flag', 'Le quattro condizioni', 'In alto: accese quelle vere nello stato scelto.'],
      ['scudo', 'Stato, maschera e AND', 'Tre righe di bit, allineate sotto le condizioni.'],
      ['conflitto', 'La decisione', 'La scena indica se il programma invia il comando ed elenca i bit richiesti che mancano.']
    ]
  },
  lab: {
    titolo: 'Invio del comando di stampa',
    scena: { w: 860, h: 352 },
    atti: ['Lo stato', 'La AND con la maschera', 'Il confronto', 'Il verdetto'],
    nota: 'Le quattro cifre indicano i bit da 3 a 0. Con una maschera vuota nessun bit è richiesto.',
    controlli: [
      { id: 's', tipo: 'scelta', eti: 'Stato', opzioni: [[7, '0111'], [5, '0101'], [3, '0011'], [14, '1110'], [8, '1000'], [15, '1111'], [0, '0000']], valore: 5 },
      { id: 'm', tipo: 'scelta', eti: 'Bit richiesti', opzioni: [[7, 'in linea, carta, coperchio'], [3, 'in linea, carta'], [15, 'tutti e quattro'], [0, 'nessuno']], valore: 7 },
      { id: 'q', tipo: 'scelta', eti: 'Condizione', opzioni: [['tutti', 'tutti i bit richiesti'], ['uno', 'almeno un bit richiesto']], valore: 'tutti' }
    ],
    previsione: {
      domanda: (p) => 'I quattro bit bassi dello stato sono ' + p.s.toString(2).padStart(4, '0') + ' e la maschera dei bit richiesti è ' + p.m.toString(2).padStart(4, '0') + '. Il programma verifica se sono accesi ' + (p.q === 'tutti' ? 'tutti i bit richiesti' : 'uno o più bit richiesti') + '. Quale decisione prende?',
      opzioni: () => [['parte', 'Invia il comando'], ['attende', 'Attende']]
    },
    confronto: (pred, esito, p) => 'Azione prevista: ' + (pred === 'parte' ? 'invio' : 'attesa') + '. Azione del programma: ' + (esito === 'parte' ? 'invio' : 'attesa') + '. ' +
      (p.m === 0 ? 'Con la maschera vuota la AND dà 0. Il risultato è uguale alla maschera.' :
        p.q === 'tutti' ? 'Per richiedere tutti i bit si confronta il risultato con la maschera.' : 'Per richiedere almeno un bit basta un risultato diverso da zero.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      const NOMI = ['inchiostro', 'coperchio', 'carta', 'in linea'];           // dal bit 3 al bit 0
      const B4 = (v) => v.toString(2).padStart(4, '0').split('').map(Number);
      const H = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
      const St = B4(p.s), Ma = B4(p.m), and = p.s & p.m, manca = p.m & ~p.s & 15;
      const tutti = and === p.m, uno = and !== 0;
      const esito = (p.q === 'tutti' ? tutti : uno) ? 'parte' : 'attende';
      const R = [null, null, null, null];
      let verdetto = null, mancanti = null;
      const X = (j) => 196 + j * 166;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('n1', 40, 112, 'stato', 'mono'), el.nota('n2', 40, 164, 'maschera', 'mono'), el.nota('n3', 40, 230, 'stato & m', 'mono', 'att'), el.linea('li', 196, 206, 846, 206, 'att')];
        for (let j = 0; j < 4; j++) {
          els.push(el.box('f' + j, X(j), 8, 152, 62, 'bit ' + (3 - j), NOMI[j], St[j] ? 'on' : 'off', { cls: 'stretta' }));
          els.push(el.cella('s' + j, X(j) + 48, 96, 56, 44, String(St[j]), o.col === j ? 'att' : St[j] ? 'on' : 'zero', { piccola: true }));
          els.push(el.cella('m' + j, X(j) + 48, 148, 56, 44, String(Ma[j]), o.col === j ? 'att' : Ma[j] ? 'on' : 'zero', { piccola: true }));
          els.push(el.cella('r' + j, X(j) + 48, 216, 56, 46, R[j] === null ? '·' : String(R[j]), o.col === j ? 'att' : R[j] === null ? 'off' : (o.manca && Ma[j] && !St[j] ? 'err' : R[j] ? 'on' : 'zero'), { piccola: true }));
        }
        els.push(el.box('ve', 40, 280, 400, 62, 'esito', verdetto || '·', verdetto ? (esito === 'parte' ? 'on' : 'err') : '', { sim: 'conflitto', riga: true }));
        els.push(el.box('mn', 470, 280, 370, 62, 'bit richiesti mancanti', mancanti === null ? '·' : mancanti, mancanti && mancanti !== 'nessuno' ? 'err' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Stato', H(p.s), 'a'], ['Maschera', H(p.m)], ['Stato & maschera', R.includes(null) ? '·' : H(and), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const vere = NOMI.filter((n, j) => St[j]);
      const persi = NOMI.filter((n, j) => Ma[j] && !St[j]);
      const frase = (uno1, piu) => (persi.length === 1 ? uno1 + ' la condizione «' + persi[0] + '»' : piu + ' le condizioni «' + persi.join('», «') + '»');

      P({}, 0, 'Lo stato della stampante', 'Nel byte di stato ' + H(p.s) + ' i quattro bit bassi sono ' + St.join('') + '. ' +
        (vere.length ? 'Condizioni vere: ' + vere.join(', ') + '.' : 'Nessuna condizione è vera.') + ' Il programma usa la maschera ' + H(p.m) +
        (p.q === 'tutti' ? ' e richiede tutti i bit selezionati.' : ' e richiede almeno un bit selezionato.'),
        { chiedi: { d: 'Nella colonna del bit 3 lo stato vale ' + St[0] + ' e la maschera vale ' + Ma[0] + '. Quanto vale la AND?', o: ['0', '1'], g: St[0] & Ma[0], no: 'La AND vale 1 soltanto quando entrambi i bit valgono 1. Dove la maschera vale 0 il risultato è 0, qualunque sia lo stato.' } });
      for (let j = 0; j < 4; j++) {
        R[j] = St[j] & Ma[j];
        P({ col: j }, 1, 'Il bit ' + (3 - j) + ': ' + NOMI[j], Ma[j]
          ? 'La maschera vale 1: questa condizione è richiesta. Lo stato vale ' + St[j] + ', quindi la AND dà ' + R[j] + (St[j] ? '. La condizione è soddisfatta.' : '. La condizione manca.')
          : 'La maschera vale 0: questa condizione è irrilevante. La AND dà 0 qualunque sia lo stato, che in questo caso vale ' + St[j] + '.', { calc: St[j] + ' & ' + Ma[j] + ' = ' + R[j] });
      }
      P({}, 1, 'Il risultato della AND', 'I quattro bit bassi del risultato sono ' + R.join('') + '. Il valore ' + H(and) + ' conserva gli 1 dello stato presenti anche nella maschera.',
        { calc: H(p.s) + ' & ' + H(p.m) + ' = ' + H(and), chiedi: { d: p.q === 'tutti' ? 'Il risultato è ' + H(and) + ' e la maschera è ' + H(p.m) + '. Sono uguali?' : 'Il risultato è ' + H(and) + '. È diverso da zero?', o: ['Sì', 'No'], g: (p.q === 'tutti' ? tutti : uno) ? 0 : 1, no: p.q === 'tutti' ? 'Il risultato vale ' + R.join('') + ' e la maschera vale ' + Ma.join('') + '.' : 'Il risultato vale ' + R.join('') + '.' } });
      P({}, 2, p.q === 'tutti' ? 'Il confronto con la maschera' : 'Il confronto con lo zero', p.q === 'tutti'
        ? 'La condizione è «tutti i bit richiesti». Il risultato deve essere uguale alla maschera intera: ' + H(and) + (tutti ? ' è uguale a ' : ' è diverso da ') + H(p.m) + '.'
        : 'La condizione è «almeno un bit richiesto». È sufficiente che il risultato sia diverso da zero: ' + H(and) + (uno ? ' è diverso da zero.' : ' è zero.'),
        { calc: p.q === 'tutti' ? '(' + H(p.s) + ' & ' + H(p.m) + ') == ' + H(p.m) + ' ?' : '(' + H(p.s) + ' & ' + H(p.m) + ') != 0 ?', esito: [(p.q === 'tutti' ? tutti : uno) ? 'sì' : 'no', (p.q === 'tutti' ? tutti : uno) ? 'si' : 'no'] });
      mancanti = manca ? NOMI.filter((n, j) => Ma[j] && !St[j]).join(', ') : 'nessuno';
      P({ manca: true }, 2, 'I bit mancanti', manca
        ? 'I bit richiesti e spenti si individuano con un’ulteriore operazione: i bit a 1 nella maschera e a 0 nello stato, cioè maschera & ~stato. In questo caso il risultato è ' + H(manca) + ': ' + frase('manca', 'mancano') + '.'
        : p.m === 0 ? 'La maschera vuota non richiede alcun bit. Il numero di bit mancanti è zero.' : 'Tutti i bit richiesti sono accesi. La AND fra la maschera e lo stato invertito dà zero.', { calc: H(p.m) + 'u & ~' + H(p.s) + 'u = ' + H(manca) });
      verdetto = esito === 'parte' ? 'comando inviato' : 'in attesa';
      P({ manca: true }, 3, 'La decisione del programma', (p.q === 'tutti'
        ? 'Il programma richiede che il risultato sia uguale alla maschera.'
        : 'Il programma richiede che il risultato sia diverso da zero.') +
        (esito === 'parte' ? ' La condizione è vera. Il programma invia il comando.' : ' La condizione è falsa. Il programma attende.'));
      P({ manca: true }, 3, 'Confronto fra i due criteri', p.m === 0
        ? 'La maschera vuota vale 0, come il risultato della AND. Il criterio «tutti» è soddisfatto perché nessun bit richiesto manca. Il criterio «almeno uno» richiede un risultato diverso da zero e fallisce.'
        : tutti === uno ? (tutti ? 'Tutti i bit selezionati valgono 1. Entrambi i criteri autorizzano l’invio.' : 'Tutti i bit selezionati valgono 0. In entrambi i casi il programma attende.')
        : 'Il risultato ' + H(and) + ' è diverso da zero e dalla maschera. «Almeno uno» autorizza l’invio benché ' + frase('manchi', 'manchino') + '. «Tutti» lo impedisce.',
        { calc: 'tutti: ' + (tutti ? 'sì' : 'no') + ' · almeno uno: ' + (uno ? 'sì' : 'no') });
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'Un byte di stato raccoglie più condizioni, una per bit. Per interrogarlo si calcola stato & maschera e si confronta il risultato.',
      'Un risultato diverso da zero indica che almeno un bit richiesto è acceso. Un risultato uguale alla maschera indica che lo sono tutti. Gli operatori logici &&, || e ! valutano la verità di ciascun operando e restituiscono 0 oppure 1.'
    ],
    errori: [
      ['Confrontare con zero quando occorrono tutti i bit.', 'Il confronto con zero è soddisfatto da un solo bit. Per richiederli tutti si confronta con la maschera.'],
      ['Scrivere & al posto di &&.', 'Con 6 e 1 la AND bit a bit dà 0, mentre quella logica dà 1. I due operatori calcolano funzioni diverse.'],
      ['Porre la precondizione dopo l’operazione.', 'Il cortocircuito protegge soltanto quanto segue. La condizione di sicurezza va scritta per prima.']
    ],
    saFare: ['Interrogare un bit di stato con una maschera.', 'Scegliere il confronto corretto per «tutti» e per «almeno uno».', 'Distinguere gli operatori bit a bit da quelli logici e illustrare il cortocircuito.'],
    esercizi: [
      { d: 'Lo stato vale `0x05` e la maschera dei bit richiesti vale `0x07`. Quanto vale maschera & ~stato, cioè il byte dei bit richiesti mancanti? Si usino due cifre esadecimali.', segnaposto: 'Due cifre esadecimali', giuste: ['02', '0x02', '02h'],
        ok: 'In binario 0111 & 1010 dà 0010: manca il bit 1.',
        diagnosi: [
          { se: ['2', '0x2', '2h'], msg: 'Il valore è corretto. Per indicare il byte si usino entrambe le cifre, con uno zero iniziale.' },
          { se: ['05', '0x05', '5', '0x5'], msg: 'Il valore indicato è stato & maschera, cioè i bit richiesti presenti. Sono richiesti quelli mancanti.' },
          { se: ['07', '0x07', '7', '0x7'], msg: 'Il valore indicato è la maschera intera. Vanno esclusi i bit che nello stato sono già accesi.' },
          { se: ['fa', '0xfa'], msg: 'Il valore indicato è lo stato invertito. Manca la AND con la maschera, che conserva soltanto i bit richiesti.' }
        ],
        altro: 'Il valore è diverso. Si invertano i bit dello stato e si calcoli la AND con la maschera.',
        indizi: ['Lo stato 0x05 è 0101, e invertito sui quattro bit bassi diventa 1010.', 'La maschera 0x07 è 0111.', 'La AND di 0111 e 1010 conserva soltanto il bit 1.'],
        svolgimento: ['~stato, sui quattro bit bassi: 1010.', 'maschera & ~stato: 0111 & 1010 = 0010.', 'Il risultato è 0x02: manca il bit 1.'] },
      { d: 'In un programma C, quanto valgono le espressioni `6 & 1` e `6 && 1`?', guida: 'Si scelga la risposta.', o: [
        { t: '0 e 1', ok: true, fb: 'Le cifre 1 di 110 e di 001 occupano posizioni diverse. La AND bit a bit dà 0. Entrambi i numeri sono diversi da zero, perciò la AND logica dà 1.' },
        { t: '1 e 1', fb: 'La AND bit a bit confronta le colonne: 110 e 001 non hanno 1 nella stessa posizione.' },
        { t: '0 e 0', fb: 'La AND logica considera ogni operando per intero. Sia 6 sia 1 sono diversi da zero, cioè veri.' }] }
    ],
    sfida: ['lez05_04_c_bitwise_expression', 'Espressioni e maschere in C']
  }
});
