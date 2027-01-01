'use strict';
SL.registra('1.6.1', {
  titolo: 'Frazioni binarie, scala e precisione',
  obiettivo: 'Obiettivo: convertire una frazione in binario, stabilire se la scrittura termina e calcolare l’errore quando ci si ferma dopo otto cifre.',
  concetti: [['virgola', 'Virgola'], ['bilancio', 'Pesi'], ['lente', 'Precisione']],
  filigrana: ['virgola', 'bilancio', 'bit'],
  richiami: {
    carte: [
      { sim: 'bilancio', da: 'Dalle unità 0.3 e 1.2.2', t: 'I pesi delle posizioni', d: 'Ogni posizione ha un peso. Spostandosi verso sinistra il peso si moltiplica per la base: per dieci nel decimale, per due nel binario.' },
      { sim: 'bit', da: 'Dall’unità 1.2.2', t: 'Leggere un numero binario', d: 'Il valore è la somma dei pesi delle posizioni che contengono 1.' },
      { sim: 'segno', da: 'Dall’unità 1.4.1', t: 'La larghezza è fissata', d: 'Con un numero fissato di bit si può distinguere solo un numero finito di valori.' }
    ],
    domanda: { d: 'Prima di proseguire: nel numero decimale 0,25 quale peso ha la posizione occupata dalla cifra 5?', o: [
      { t: 'Un decimo', fb: 'Un decimo è il peso della prima posizione dopo la virgola, quella del 2.' },
      { t: 'Un centesimo', ok: true, fb: 'La seconda posizione dopo la virgola ha peso un centesimo: 0,25 è due decimi più cinque centesimi.' },
      { t: 'Cinque', fb: 'Cinque è la cifra. Il suo peso dipende dalla posizione, che qui è la seconda dopo la virgola.' }
    ] }
  },
  idea: {
    titolo: 'I pesi oltre la virgola',
    termini: ['frazione binaria', 'precisione'],
    testo: [
      'Nel numero decimale 0,25 il 2 vale due decimi e il 5 vale cinque centesimi. A ogni passo verso destra il peso della posizione si divide per dieci.',
      'In una [[frazione binaria]] il peso si dimezza a ogni passo. Le prime tre posizioni dopo la virgola valgono 1/2, 1/4 e 1/8. Nella scrittura binaria 0,101 contribuiscono la prima e la terza, per un totale di 5/8. Con una parte intera si sommano i due contributi. Per esempio, 101,101 in base due vale 5 + 0,625 = 5,625.',
      { fig: 'celle', titolo: 'Il numero binario 0,101', nota: 'Un mezzo più un ottavo: 0,5 + 0,125 = 0,625.', celle: [
        { so: '1/2', v: '1', st: 'on', gi: '0,5' }, { so: '1/4', v: '0', gi: '0' }, { so: '1/8', v: '1', st: 'on', gi: '0,125' }] },
      'Per ricavare le cifre si parte dalla sola parte frazionaria. Il raddoppio sposta la prima cifra binaria dopo la virgola al posto delle unità. La parte intera del doppio, 0 oppure 1, è la cifra cercata. La parte frazionaria rimasta è il resto da raddoppiare al passo successivo.',
      'Con 0,625 il primo doppio è 1,25. Si scrive 1 e resta 0,25. Al secondo passo si ottiene 0,5 e si scrive 0. Al terzo il doppio vale 1, quindi l’ultima cifra è 1 e il resto è nullo. Si ritrova così 0,101 in base due.',
      'Una scrittura che termina dopo k posizioni vale un intero diviso per 2^k. Riducendo la frazione ai minimi termini, il denominatore resta una potenza di due. Vale anche il viceversa. Per esempio, 3/12 si riduce a 1/4 e richiede due posizioni. Nel denominatore di 1/10 resta il fattore 5. Dopo la prima cifra 0 il gruppo 0011 si ripete senza fine, dando 0,000110011… in binario.',
      'La [[precisione]] limita il numero di cifre disponibili. Nell’esperimento la virgola è fissa e si conservano le prime otto cifre frazionarie. Il valore ottenuto per troncamento è un multiplo di 1/256. La frazione 1/512 termina alla nona cifra, mentre 1/10 ha una scrittura periodica. Entrambe lasciano un resto dopo otto passi, per motivi diversi.'
    ]
  },
  esperimento: {
    faremo: [
      'Scelta una frazione, se ne determinano le cifre binarie con il procedimento del raddoppio. Ogni cifra richiede due passaggi: il raddoppio, e la lettura della cifra con il calcolo del resto.',
      'Al termine si confronta il valore delle prime otto cifre con la frazione iniziale. Il denominatore ridotto permette di stabilire se basterebbero altre cifre per scrivere il valore esatto.'
    ],
    vedrai: [
      ['virgola', 'Il resto', 'È il valore da raddoppiare al passo successivo. Dopo k cifre la parte ancora da aggiungere alla somma vale resto diviso per 2^k.'],
      ['bit', 'Le otto posizioni', 'Al centro, con i pesi indicati sopra: un mezzo, un quarto, e così di seguito.'],
      ['bilancio', 'La somma dei pesi', 'In basso: il valore delle cifre scritte finora, da confrontare con la frazione di partenza.']
    ]
  },
  lab: {
    titolo: 'Una frazione, un raddoppio alla volta',
    scena: { w: 860, h: 320 },
    atti: ['La frazione', 'I raddoppi', 'Il bilancio'],
    nota: 'Ogni cifra richiede due passi. Se dopo otto cifre il resto è diverso da zero, si calcola anche l’errore.',
    controlli: [{ id: 'f', tipo: 'scelta', eti: 'Frazione', opzioni: [['1/2', '0,5'], ['5/8', '0,625'], ['3/8', '0,375'], ['13/16', '0,8125'], ['1/256', '1/256'], ['1/512', '1/512'], ['1/10', '0,1'], ['1/5', '0,2']], valore: '5/8' }],
    previsione: {
      domanda: (p) => 'Per la frazione ' + p.f + ', qual è il numero minimo di cifre binarie dopo la virgola necessario per una scrittura esatta?',
      opzioni: () => [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [8, '8'], [9, '9'], ['mai', 'Nessun numero di cifre è sufficiente']]
    },
    confronto: (pred, esito, p) => {
      const descrivi = (v) => v === 'mai' ? 'scrittura periodica' : v + (v === 1 ? ' cifra' : ' cifre');
      return 'Previsione: ' + descrivi(pred) + '. Per ' + p.f + ' si ottiene ' + descrivi(esito) + '. ' +
        (esito === 'mai' ? 'Il denominatore ridotto contiene il fattore 5.' : 'Il denominatore ridotto è 2^' + esito + '.');
    },
    costruisci(p) {
      const el = SL.el, passi = [];
      const parti = p.f.split('/').map(Number);
      let num = parti[0];
      const den = parti[1];
      const D = (n, d) => String(n / d).replace('.', ',');
      const PESI = ['1/2', '1/4', '1/8', '1/16', '1/32', '1/64', '1/128', '1/256'];
      const cifre = [], visti = [num];
      let somma = 0, periodo = null; // somma in 256-esimi
      const quadro = (o) => {
        o = o || {};
        const els = [
          el.box('re', 40, 14, 250, 76, o.doppio != null ? 'doppio del resto' : 'resto del passo', o.doppio != null ? D(o.doppio, den) : D(num, den), o.att === 're' ? 'att' : num === 0 ? 'on' : '', { sim: 'virgola', riga: true }),
          el.nota('z', 40, 152, '0,', 'forte'),
          el.box('so', 40, 232, 420, 76, 'somma dei pesi scritti', D(somma, 256), o.att === 'so' ? 'att' : '', { sim: 'bilancio', riga: true }),
          el.box('or', 490, 232, 340, 76, 'frazione di partenza', D(parti[0], den), '', { sim: 'lente', riga: true })
        ];
        PESI.forEach((w, j) => els.push(el.cella('c' + j, 96 + j * 90, 134, 76, 60, cifre[j] == null ? '·' : String(cifre[j]), o.cifra === j ? 'att' : cifre[j] == null ? 'off' : cifre[j] ? 'on' : 'zero', { so: w })));
        return els;
      };
      const hud = () => [['Cifre scritte', cifre.length, 'a'], ['Resto', D(num, den)], ['Totale dei pesi', D(somma, 256), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ att: 're' }, 0, 'La frazione da scrivere', 'Si deve scrivere ' + D(num, den) + ' con cifre binarie dopo la virgola. Il primo raddoppio usa la frazione iniziale. Si dispone di otto posizioni.',
        { chiedi: { d: 'Il primo passaggio raddoppia ' + D(num, den) + '. Il doppio è ' + D(2 * num, den) + '. Quale cifra va nella posizione di peso un mezzo?', o: ['0', '1'], g: 2 * num >= den ? 1 : 0, no: 'La cifra è 1 quando il doppio raggiunge o supera 1, cioè quando il numero contiene almeno un mezzo.' } });
      for (let j = 0; j < 8 && num !== 0; j++) {
        const doppio = 2 * num, bit = doppio >= den ? 1 : 0;
        P({ att: 're', doppio, cifra: j }, 1, 'Raddoppio per la posizione ' + PESI[j], 'Il resto è ' + D(num, den) + '. Il suo doppio è ' + D(doppio, den) + (bit ? ', che raggiunge o supera 1.' : ', che resta inferiore a 1.'), { calc: D(num, den) + ' × 2 = ' + D(doppio, den) });
        cifre.push(bit); num = doppio - bit * den; somma += bit * (256 >> (j + 1));
        const ripete = num !== 0 && visti.includes(num);
        if (ripete && periodo === null) periodo = cifre.slice(visti.indexOf(num)).join('');
        visti.push(num);
        P({ cifra: j, att: 'so' }, 1, 'La cifra di peso ' + PESI[j] + ' è ' + bit, (bit ? 'La parte intera del doppio è 1. Sottraendo 1 si ottiene il resto ' + D(num, den) + '.' : 'Il doppio è minore di 1. Si scrive 0 e si usa come nuovo resto ' + D(num, den) + '.') + (num === 0 ? ' Il resto è zero e la scrittura è completa.' : ripete ? ' Questo resto è già comparso: da questo punto le cifre si ripetono.' : ''),
          Object.assign({ calc: bit ? D(doppio, den) + ' − 1 = ' + D(num, den) : 'resto = ' + D(num, den) }, j === 1 && num !== 0 ? { chiedi: { d: 'Il resto è ' + D(num, den) + ' e il suo doppio è ' + D(2 * num, den) + '. Quale sarà la prossima cifra?', o: ['0', '1'], g: 2 * num >= den ? 1 : 0, no: 'La cifra è 1 quando il doppio raggiunge o supera 1.' } } : {}));
      }
      // Le frazioni proposte sono già ridotte. Otto cifre possono non bastare anche per una scrittura finita.
      const k = Math.log2(den), esito = Number.isInteger(k) ? k : 'mai';
      const sommaScritta = '0,' + cifre.join('') + ' in base due vale ' + D(somma, 256);
      if (num === 0) {
        P({ att: 'so' }, 2, 'La scrittura è esatta', 'Il resto si annulla dopo ' + k + (k === 1 ? ' cifra.' : ' cifre.') +
          ' La somma dei pesi coincide con il valore iniziale.', { calc: sommaScritta });
      } else {
        const errore = D(num, den * 256);
        P({ att: 'so' }, 2, 'Il valore troncato', 'Le otto cifre danno ' + somma + '/256 in base dieci. Il resto del passo è ' +
          D(num, den) + '. Per riportarlo alla scala iniziale occorre dividerlo per 256.', { calc: sommaScritta,
          chiedi: { d: 'Il denominatore ridotto è ' + den + '. La scrittura binaria termina?', o: ['Sì', 'No'], g: periodo ? 1 : 0,
            no: 'Una frazione ridotta ha una scrittura finita se e solo se il denominatore è una potenza di due.' } });
        P({ att: 'so' }, 2, periodo ? 'Una scrittura periodica' : 'La nona posizione',
          'L’errore di troncamento vale ' + D(num, den) + ' / 256 = ' + errore + '. ' +
          (periodo ? 'Il ritorno a un resto già incontrato produce di nuovo il gruppo ' + periodo + '. Il denominatore contiene il fattore 5.'
            : 'Il denominatore 512 è 2^9. La nona cifra, di peso 1/512, vale 1 e completa la scrittura 0,000000001 in base due.'),
          { calc: D(parti[0], den) + ' − ' + D(somma, 256) + ' = ' + errore });
      }
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'Dopo la virgola i pesi binari sono un mezzo, un quarto, un ottavo, e così di seguito. Le cifre si determinano raddoppiando: se il doppio raggiunge 1 la cifra è 1 e si sottrae l’unità.',
      'La scrittura binaria di una frazione è finita se e solo se il denominatore della frazione ridotta è una potenza di due. Anche una scrittura finita può richiedere più posizioni di quelle disponibili.'
    ],
    errori: [
      ['Confondere il resto con l’errore.', 'Dopo otto cifre di 1/10 il resto è 0,6. L’errore è 0,6 diviso per 256, cioè 0,00234375.'],
      ['Leggere i pesi come decimi.', 'In binario 0,1 vale un mezzo, e 0,01 vale un quarto.'],
      ['Omettere la sottrazione dell’unità.', 'Dopo una cifra 1 il resto è il doppio meno uno. Proseguendo con il doppio intero le cifre successive risultano errate.']
    ],
    saFare: ['Leggere una frazione binaria sommando i pesi dopo la virgola.', 'Determinare le cifre binarie di una frazione con il raddoppio.', 'Riconoscere le frazioni prive di una scrittura binaria finita.'],
    esercizi: [
      { d: 'Come si scrive in binario il numero decimale 0,75? Si scrivano soltanto le due cifre dopo la virgola.', segnaposto: 'Cifre binarie', giuste: ['11'],
        ok: 'Il doppio di 0,75 è 1,5: cifra 1, resta 0,5. Il doppio di 0,5 è 1: cifra 1, resta zero.',
        diagnosi: [
          { se: ['0.11', '.11', '110'], msg: 'Il valore è corretto. La risposta richiede solo le prime due cifre dopo la virgola.' },
          { se: ['75', '0.75'], msg: 'Le cifre indicate sono quelle decimali. In binario le posizioni dopo la virgola hanno peso un mezzo e un quarto.' },
          { se: ['101', '0.101'], msg: 'La scrittura 0,101 vale un mezzo più un ottavo, cioè 0,625.' },
          { se: ['1', '0.1'], msg: 'Una sola cifra dà un mezzo. Manca un quarto per raggiungere 0,75.' }
        ],
        altro: 'Le cifre sono diverse. Si applichi il raddoppio due volte, sottraendo l’unità quando compare.',
        indizi: ['0,75 è un mezzo più un quarto.', 'Il doppio di 0,75 è 1,5: la prima cifra è 1 e resta 0,5.', 'Il doppio di 0,5 è 1: la seconda cifra è 1 e il resto è nullo.'],
        svolgimento: ['0,75 × 2 = 1,5 → cifra 1, resto 0,5.', '0,5 × 2 = 1 → cifra 1, resto 0.', 'La scrittura è 0,11.'] },
      { d: 'Quale di queste frazioni ha una scrittura binaria finita?', guida: 'Si scelga la risposta.', o: [
        { t: 'Un terzo', fb: 'Il denominatore tre non è una potenza di due. In binario un terzo si scrive 0,010101…' },
        { t: 'Tre sedicesimi', ok: true, fb: 'Sedici è due alla quarta: sono sufficienti quattro cifre, 0,0011.' },
        { t: 'Un decimo', fb: 'Dieci contiene il fattore cinque. Dopo la prima cifra frazionaria, che vale 0, il gruppo 0011 si ripete indefinitamente.' }] }
    ],
    sfida: ['lez06_01_fractional_binary', 'Frazioni binarie e pesi posizionali']
  }
});
