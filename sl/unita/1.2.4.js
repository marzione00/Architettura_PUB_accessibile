'use strict';
SL.registra('1.2.4', {
  titolo: 'Leggere i byte e dichiararne il significato',
  obiettivo: 'Obiettivo: leggere gli stessi byte come numeri o come testo ASCII e distinguere il codice di una cifra dal suo valore.',
  concetti: [['byte', 'Byte'], ['char', 'Carattere'], ['hex', 'Esadecimale']],
  filigrana: ['char', 'byte', 'file'],
  richiami: {
    carte: [
      { sim: 'byte', da: 'Dall’unità 1.2.1', t: 'Il byte', d: 'Otto bit affiancati, con 256 combinazioni. Il loro significato è stabilito per convenzione.' },
      { sim: 'hex', da: 'Dall’unità 1.2.2', t: 'Leggere un byte', d: 'Per ottenere un valore da 0 a 255 si sommano i pesi delle posizioni con cifra 1. In esadecimale si scrive con due cifre.' },
      { sim: 'terminale', da: 'Dall’unità 1.1.1', t: 'I caratteri hanno un codice', d: 'Per scrivere «Aè» nell’esempio di puts si trasmettono 65 per «A» e la coppia 195 e 168 per «è», poi il fine riga.' }
    ],
    domanda: { d: 'Prima di proseguire: quanto vale in base dieci il byte 0x41?', o: [
      { t: '41', fb: 'Il prefisso 0x indica la base sedici. Il 4 ha peso 16, quindi il calcolo è 4 × 16 + 1.' },
      { t: '65', ok: true, fb: 'La prima cifra ha peso 16 e la seconda ha peso 1: 4 × 16 + 1 = 65.' },
      { t: '5', fb: 'La somma 4 + 1 darebbe lo stesso peso alle due cifre. La prima cifra ha peso 16.' }
    ] }
  },
  idea: {
    titolo: 'Il byte 0x41 come numero e come lettera',
    termini: ['codifica', 'ascii', 'tipo'],
    testo: [
      'Una cella contiene il byte `0x41`. Se rappresenta un numero da 0 a 255, il suo valore è 4 × 16 + 1 = 65. In un testo che usa i codici di hello, quel byte rappresenta la lettera «A». Per scegliere la lettura adatta serve conoscere la convenzione usata per scrivere il dato.',
      'La regola che associa i dati alle sequenze di bit si chiama [[codifica]]. La tabella [[ascii|ASCII]] assegna 128 codici, da 0 a 127, a lettere, cifre, segni e caratteri di controllo. Bastano sette bit. Nei testi dell’esempio ogni codice occupa un byte con il bit più a sinistra a zero. La lettera «è» richiede una codifica diversa, che sarà descritta nell’unità 1.3.2.',
      { fig: 'celle', titolo: 'Quattro caratteri della tabella ASCII', nota: 'Le cifre vanno da 48 a 57, le maiuscole da 65 a 90 e le minuscole da 97 a 122. Il simbolo ␣ indica lo spazio. Il punto esclamativo ha codice 33.', celle: [
        { so: 'codice 32', v: '␣', gi: 'spazio' }, { so: 'codice 48', v: '0', st: 'amb', gi: 'cifra' }, { so: 'codice 65', v: 'A', st: 'on', gi: 'maiuscola' }, { so: 'codice 97', v: 'a', st: 'on', gi: 'minuscola' }] },
      'Il carattere «0» ha codice 48 (`0x30`). Il numero zero si scrive invece `0x00` in un byte. I codici delle dieci cifre sono consecutivi, quindi quello di «7» è 48 + 7 = 55. Per ricavare il valore della cifra a partire dal codice si esegue l’operazione inversa, 55 − 48 = 7.',
      'Lo spazio ha codice 32 e occupa un byte. Anche il fine riga usato da `puts` nell’esempio Unix occupa un byte, di valore 10. I byte di un testo ASCII seguono l’ordine dei caratteri. Si legge sempre `41 42` come «AB», anche su una macchina little-endian, perché i due byte rappresentano due caratteri distinti.',
      'Il [[tipo]] di un dato stabilisce quali valori può assumere e quali operazioni si possono eseguire su di esso. Per leggere un file occorre anche sapere come sono organizzati i dati. Un programma può ricavare queste informazioni dal formato concordato con chi ha scritto il file. L’estensione del nome è solo un indizio.'
    ]
  },
  esperimento: {
    faremo: [
      'Ogni cella contiene un byte, indicato con due cifre esadecimali. Per ciascuno si calcola il valore in base dieci e si individua il carattere corrispondente nella tabella ASCII.',
      'In ogni sequenza compare una cifra. Per prevederne il codice si somma il suo valore a 48, il codice di «0». Alla fine si verifica il calcolo con una sottrazione.'
    ],
    vedrai: [
      ['memory', 'La fila di celle', 'In alto, con il contenuto scritto in esadecimale.'],
      ['hex', 'La lettura come numero', 'Sotto ogni cella, il valore del byte in base dieci.'],
      ['char', 'La lettura come carattere', 'In basso, il carattere che la tabella ASCII assegna a quel valore.']
    ]
  },
  lab: {
    titolo: 'La stessa fila, due letture',
    scena: { w: 860, h: 350 },
    atti: ['Preparazione', 'Le due letture', 'La cifra scritta come carattere', 'Bilancio'],
    nota: 'Per ciascun byte compaiono, nell’ordine, la scrittura esadecimale, il valore in base dieci e il carattere ASCII.',
    controlli: [{ id: 'testo', tipo: 'scelta', eti: 'Fila di byte', opzioni: [['Ciao 7', '43 69 61 6F 20 37'], ['A0 b', '41 30 20 62'], ['Tre 3', '54 72 65 20 33']], valore: 'Ciao 7' }],
    previsione: {
      domanda: (p) => { const c = p.testo.match(/\d/)[0]; return 'La fila comprende il carattere «' + c + '». Qual è il suo codice ASCII in base dieci?'; },
      opzioni: (p) => { const d = Number(p.testo.match(/\d/)[0]); return Array.from(new Set([d, 30 + d, 48, 48 + d])).sort((a, b) => a - b); }
    },
    confronto: (pred, esito, p) => {
      const c = p.testo.match(/\d/)[0];
      return 'Codice previsto: ' + pred + '. Per «' + c + '» il codice ASCII è 48 + ' + c + ' = ' + esito + '. Sottraendo 48 si ritrova il valore della cifra, ' + c + '.';
    },
    costruisci(p) {
      const testo = p.testo, n = testo.length, el = SL.el, passi = [];
      const cod = Array.from(testo).map((c) => c.charCodeAt(0));
      const H = (v) => (v < 16 ? '0' : '') + v.toString(16).toUpperCase();
      const mostra = (c) => (c === ' ' ? '␣' : c);
      const classe = (v) => (v === 32 ? 3 : v >= 48 && v <= 57 ? 2 : v >= 65 && v <= 90 ? 0 : 1);
      const nomeClasse = ['una lettera maiuscola', 'una lettera minuscola', 'una cifra', 'lo spazio'];
      const aperte = cod.map(() => false), numeri = cod.map(() => false), lettere = cod.map(() => false);
      // Le etichette a sinistra diventano intestazioni di riga nella scena testuale.
      const passoX = Math.min(140, Math.floor(660 / n)), X = (k) => 180 + Math.floor((660 - passoX * n) / 2) + k * passoX;
      const quadro = (att, extra) => {
        const els = [el.nota('r1', 20, 69, 'Esadecimale', 'mono'), el.nota('r2', 20, 160, 'Decimale', 'mono'), el.nota('r3', 20, 251, 'Carattere ASCII', 'mono')];
        cod.forEach((v, k) => {
          els.push(el.cella('h' + k, X(k), 46, 96, 64, aperte[k] ? H(v) : '· ·', k === att ? 'att' : aperte[k] ? 'zero' : '', { so: 'cella ' + k }));
          els.push(el.cella('d' + k, X(k), 144, 96, 50, numeri[k] ? String(v) : '', numeri[k] ? (k === att ? 'att' : 'zero') : 'off', { piccola: true }));
          els.push(el.cella('c' + k, X(k), 228, 96, 64, lettere[k] ? mostra(testo[k]) : '', lettere[k] ? 'on' : 'off', { gi: lettere[k] && v === 32 ? 'spazio' : null }));
        });
        if (extra) els.push(el.nota('ex', 30, 322, extra, 'mono', 'att'));
        return els;
      };
      const hud = (k) => [['Byte in esame', k == null ? '·' : '0x' + H(cod[k]), 'a'], ['Come numero', k == null || !numeri[k] ? '·' : cod[k]], ['Come carattere', k == null || !lettere[k] ? '·' : (testo[k] === ' ' ? 'spazio' : testo[k]), 'c']];
      passi.push({ atto: 0, titolo: 'I byte in memoria', hud: hud(null), els: quadro(-1),
        testo: 'Le ' + n + ' celle contengono un byte ciascuna. Si procede dalla cella 0 verso destra.' });
      cod.forEach((v, k) => {
        aperte[k] = true;
        passi.push({ atto: 1, titolo: 'Lettura della cella ' + k, calc: '0x' + H(v), hud: hud(k), els: quadro(k),
          testo: 'La cella ' + k + ' contiene 0x' + H(v) + '. Per leggerlo in base dieci si moltiplica la prima cifra per 16 e si aggiunge il valore della seconda.' });
        numeri[k] = true;
        const a = parseInt(H(v)[0], 16), b = parseInt(H(v)[1], 16);
        passi.push({ atto: 1, titolo: 'Lettura come numero', calc: a + ' × 16 + ' + b + ' = ' + v, hud: hud(k), els: quadro(k),
          testo: 'Il byte 0x' + H(v) + ' vale ' + v + ' in base dieci. Questo numero individua una voce della tabella ASCII.',
          chiedi: { d: 'A quale gruppo della tabella ASCII appartiene il codice ' + v + '?', o: ['una lettera maiuscola (da 65 a 90)', 'una lettera minuscola (da 97 a 122)', 'una cifra (da 48 a 57)', 'lo spazio (32)'], g: classe(v),
            no: 'Si confronti ' + v + ' con gli intervalli: 32 è lo spazio, da 48 a 57 si trovano le cifre, da 65 a 90 le maiuscole, da 97 a 122 le minuscole.' } });
        lettere[k] = true;
        passi.push({ atto: 1, titolo: 'Lettura come carattere', calc: v + ' → ' + (testo[k] === ' ' ? 'spazio' : '«' + testo[k] + '»'), hud: hud(k), els: quadro(k),
          testo: 'Il codice ASCII ' + v + ' indica ' + nomeClasse[classe(v)] + (testo[k] === ' ' ? '. Nella scena lo spazio è indicato da ␣ e occupa una cella.' : ', «' + testo[k] + '».') });
      });
      const kd = testo.search(/\d/), d = Number(testo[kd]);
      passi.push({ atto: 2, titolo: 'Il carattere «' + d + '» e il numero ' + d, calc: cod[kd] + ' − 48 = ' + d, hud: hud(kd), els: quadro(kd, 'Codice del carattere «' + d + '»: ' + cod[kd] + ' · valore della cifra: ' + d),
        testo: 'La cella ' + kd + ' contiene il codice ' + cod[kd] + ' della cifra «' + d + '». Sottraendo 48, il codice di «0», si ottiene ' + d + '.' });
      passi.push({ atto: 3, titolo: 'Due letture della stessa fila', calc: '«' + testo + '»', hud: hud(null), els: quadro(-1, 'Come numeri: ' + cod.join(', ')),
        testo: 'Come numeri, i ' + n + ' byte valgono ' + cod.join(', ') + '. Come testo ASCII formano «' + testo + '». In entrambe le letture il contenuto della memoria è rimasto invariato.' });
      return { passi, esito: cod[kd] };
    }
  },
  bilancio: {
    regola: [
      'Per interpretare i byte occorre conoscere la codifica e sapere come raggrupparli. Nel testo ASCII dell’esempio si legge un byte alla volta.',
      'Per ricavare il valore di una cifra dal suo codice ASCII si sottrae 48. La regola si applica ai soli codici delle cifre, da 48 a 57.'
    ],
    errori: [
      ['Trattare «7» come 7.', 'Il carattere «7» ha codice 55. Per ottenere il numero sette occorre sottrarre 48.'],
      ['Trascurare gli spazi.', 'Lo spazio ha codice 32 e occupa una cella, benché sullo schermo sia invisibile.'],
      ['Cercare il significato all’interno del byte.', 'Il byte 0x41 è 65 oppure «A» secondo la codifica dichiarata da chi lo usa.']
    ],
    saFare: ['Leggere un byte come numero e come carattere ASCII.', 'Passare dal carattere di una cifra al suo valore.', 'Spiegare quali informazioni servono per interpretare una sequenza di byte.'],
    esercizi: [
      { d: 'Tre celle contengono, in esadecimale, i byte `48 69 21`. Si scriva il testo ASCII corrispondente, rispettando maiuscole, minuscole e punteggiatura.', letterale: true, segnaposto: 'Tre caratteri', giuste: ['Hi!'],
        ok: 'I valori sono 72, 105 e 33: una H maiuscola, una i minuscola e il punto esclamativo.',
        diagnosi: [
          { se: ['hi!', 'HI!', 'hI!'], msg: 'Si controllino le maiuscole e le minuscole. Il codice 72 appartiene all’intervallo da 65 a 90 e il codice 105 a quello da 97 a 122.' },
          { se: ['H i !', 'H i!', 'Hi !'], msg: 'Gli spazi della consegna separano i byte. Un vero spazio nel testo richiederebbe il byte 0x20.' },
          { se: ['7210533', '72 105 33', '72,105,33', '72, 105, 33', '72.105.33'], msg: 'I tre valori decimali sono corretti. Si cerchi il carattere di ciascuno nella tabella ASCII.' },
          { se: ['Hi'], msg: 'Le prime due lettere sono corrette. Il terzo byte, 0x21, vale 33 e corrisponde a un segno di punteggiatura.' },
          { se: ['48i!', '0i!'], msg: 'Il byte 0x48 non è il carattere «0», che ha codice 48 in base dieci. In esadecimale 48 vale 4 × 16 + 8 = 72.' }
        ],
        altro: 'I caratteri sono diversi. Si converta ogni byte in base dieci, poi si usino gli intervalli della tabella: maiuscole da 65, minuscole da 97.',
        indizi: ['Il primo byte vale 4 × 16 + 8 = 72. La A maiuscola ha codice 65.', 'Il secondo byte vale 6 × 16 + 9 = 105. La a minuscola ha codice 97.', 'Il terzo byte vale 33, il codice del punto esclamativo.'],
        svolgimento: ['0x48 = 72: è la maiuscola che dista 7 posti da A, cioè H.', '0x69 = 105: è la minuscola che dista 8 posti da a, cioè i.', '0x21 = 33: è il punto esclamativo. Il testo è Hi!'] },
      { d: 'Un programma aggiunge 1 al codice ASCII del carattere «9». Quale valore ottiene in base dieci?', guida: 'Si scelga il valore.',
        o: [
          { t: '10', fb: 'La somma 9 + 1 vale 10. Qui il primo addendo è il codice ASCII di «9», cioè 57.' },
          { t: '58', ok: true, fb: 'Il carattere «9» ha codice 57. Sommando 1 al codice si ottiene 58.' },
          { t: '91', fb: 'Il testo «91» si ottiene accostando due cifre. L’operazione richiesta è la somma di 57 e 1.' }
        ] }
    ],
    sfida: ['lez02_05_utf8_bytes_and_ascii', 'Byte occupati da ASCII e UTF-8']
  }
});
