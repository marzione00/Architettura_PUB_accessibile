'use strict';
(() => {
  const B = [0x48, 0x69, 0x34, 0x12, 0x01, 0x00];
  const sigle = { 0: 'NUL', 1: 'SOH', 18: 'DC2' };
  const C = (v) => sigle[v] ? '[' + sigle[v] + ']' : String.fromCharCode(v);
  SL.registra('1.3.5', {
    titolo: 'Un metodo per decodificare i dati',
    obiettivo: 'Obiettivo: verificare se un campo di due byte è completo e confrontare il risultato di una lettura numerica con quello di una lettura come testo ASCII.',
    concetti: [['lente', 'Metodo'], ['puntatore', 'Cursore'], ['byte', 'Ordine dei byte']],
    filigrana: ['lente', 'byte', 'tabella'],
    richiami: {
      carte: [
        { sim: 'puntatore', da: 'Dall’unità 1.3.4', t: 'Campo, larghezza, cursore', d: 'Un campo occupa un certo numero di byte. Il cursore avanza di tale larghezza soltanto quando il campo è completo.' },
        { sim: 'memory', da: 'Dall’unità 1.2.3', t: 'L’ordine dei byte', d: 'In little-endian il byte meno significativo occupa l’indirizzo più basso. In big-endian lo occupa il più significativo.' },
        { sim: 'char', da: 'Dall’unità 1.2.4', t: 'Numero o carattere', d: 'Lo stesso byte 0x48 è il numero 72 oppure la lettera H, secondo la codifica dichiarata.' }
      ],
      domanda: { d: 'Prima di proseguire: i byte `34 12`, in quest’ordine, vengono letti come un numero little-endian. Quale byte ha il peso maggiore?', o: [
        { t: 'Il primo, 0x34', fb: 'In little-endian il primo byte è il meno significativo. Il peso maggiore va al secondo.' },
        { t: 'Il secondo, 0x12', ok: true, fb: 'Il numero è 0x1234: il byte all’indirizzo più alto è il più significativo.' },
        { t: 'Hanno lo stesso peso', fb: 'Il peso della posizione più significativa è 256. Quello dell’altra posizione è 1.' }
      ] }
    },
    idea: {
      titolo: 'Cinque domande per leggere un campo',
      termini: [],
      testo: [
        'Nel gruppo `48 69 34 12` i primi due byte possono rappresentare «Hi» in ASCII e i successivi il numero `0x1234` in little-endian. Per scegliere questa lettura occorre un’indicazione del formato o del programma che usa i dati. Una volta formulata l’ipotesi, la si può verificare campo per campo.',
        'Lo spostamento iniziale del campo si misura dal primo byte, che ha posizione 0. Se il testo «Hi» occupa le posizioni 0 e 1, il numero comincia alla posizione 2.',
        'Il formato può fissare la larghezza o indicarla in un campo precedente. Nell’esempio il numero occupa due byte.',
        'Dalla posizione 2 alla fine restano 4 − 2 = 2 byte, quanti ne occorrono. Se mancasse il byte finale, il lettore si fermerebbe prima di calcolare il valore.',
        'Nel testo ASCII ogni byte rappresenta un carattere nell’ordine in cui compare. Per un numero di due byte occorre conoscere il peso di ciascun byte. In little-endian il secondo ha peso 256 e il primo ha peso 1.',
        'In `34 12` i byte valgono rispettivamente 52 e 18. Il numero in little-endian vale 18 × 256 + 52 = 4660. Il cursore avanza di due posizioni, dalla 2 alla 4, dove terminano i dati.',
        { fig: 'scena', w: 700, h: 76, titolo: 'Le cinque domande', nota: 'Il controllo alla terza domanda evita di calcolare un valore da un campo incompleto.', els: [
          SL.el.box('q1', 0, 6, 128, 60, '1', 'dove', 'on', { cls: 'stretta' }), SL.el.box('q2', 143, 6, 128, 60, '2', 'quanto', 'on', { cls: 'stretta' }), SL.el.box('q3', 286, 6, 128, 60, '3', 'ci sono', 'att', { cls: 'stretta' }),
          SL.el.box('q4', 429, 6, 128, 60, '4', 'che ordine', 'on', { cls: 'stretta' }), SL.el.box('q5', 572, 6, 128, 60, '5', 'che cosa', 'on', { cls: 'stretta' }),
          SL.el.linea('a', 128, 36, 143, 36, 'on'), SL.el.linea('b', 271, 36, 286, 36, 'on'), SL.el.linea('c', 414, 36, 429, 36, 'on'), SL.el.linea('d', 557, 36, 572, 36, 'on')] },
        'Se il formato prescrivesse il big-endian, `34 12` varrebbe 52 × 256 + 18 = 13 330. L’ordine incide sul risultato quando i due byte sono diversi. Con `12 12` entrambe le letture danno 18 × 256 + 18 = 4626.'
      ]
    },
    esperimento: {
      faremo: [
        'La simulazione propone sei byte in esadecimale. A partire dalla posizione scelta se ne leggono due come numero o come testo ASCII. Le sigle fra parentesi quadre indicano i caratteri di controllo, privi di un segno stampabile.',
        'Alla posizione 4 si trovano ancora due byte. Alla posizione 5 ne resta uno solo. Il confronto fra i due casi mostra quando si può raggiungere la fine dei dati e quando occorre fermarsi prima.'
      ],
      vedrai: [
        ['memory', 'I sei byte', 'Per ogni byte compaiono lo spostamento e il valore in esadecimale. Il cursore indica la posizione di lettura.'],
        ['lente', 'Le cinque domande', 'I riquadri numerati raccolgono le risposte fino al termine della lettura o al primo controllo fallito.'],
        ['tabella', 'Il valore', 'La scena confronta la lettura scelta con una seconda interpretazione dei due byte.']
      ]
    },
    lab: {
      titolo: 'Lettura di un campo di due byte',
      scena: { w: 860, h: 300 },
      atti: ['I byte', 'Inizio, larghezza, disponibilità', 'Ordine e significato', 'Avanzamento del cursore'],
      nota: 'Se i byte sono incompleti la lettura si arresta alla terza domanda, e i passi si riducono.',
      controlli: [
        { id: 'o', tipo: 'num', eti: 'Spostamento', min: 0, max: 5, salti: [1], valore: 2 },
        { id: 'r', tipo: 'scelta', eti: 'Lettura', opzioni: [['le', 'Numero little-endian'], ['be', 'Numero big-endian'], ['txt', 'Testo ASCII']], valore: 'le' }
      ],
      previsione: {
        domanda: (p) => 'I sei byte in esadecimale sono 48 69 34 12 01 00. Le sigle fra parentesi quadre indicano caratteri di controllo. Si legge un campo di due byte allo spostamento ' + p.o + ', come ' + ({ le: 'numero little-endian', be: 'numero big-endian', txt: 'testo ASCII' })[p.r] + '. Che cosa si ottiene?',
        opzioni: (p) => {
          if (p.o > 4) return ['non leggibile', String(B[5]), String(B[4] + 256 * B[5])];
          const a = B[p.o], b = B[p.o + 1];
          return [String(a + 256 * b), String(256 * a + b), C(a) + C(b), 'non leggibile'];
        }
      },
      confronto: (pred, esito, p) => {
        const risultato = pred === esito ? 'La previsione è corretta. ' : 'Il risultato è «' + esito + '». ';
        if (esito === 'non leggibile') return risultato + 'Alla posizione 5 resta un solo byte dei due richiesti.';
        if (pred === 'non leggibile') return risultato + 'Le posizioni ' + p.o + ' e ' + (p.o + 1) + ' rientrano nei sei byte disponibili.';
        if (p.r === 'txt') return risultato + 'La lettura ASCII conserva l’ordine dei due caratteri.';
        return risultato + (p.r === 'le' ? 'In little-endian il secondo byte ha peso 256.' : 'In big-endian il primo byte ha peso 256.');
      },
      costruisci(p) {
        const el = SL.el, passi = [];
        const H = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
        const ok = p.o + 2 <= B.length;
        const a = B[p.o], b = ok ? B[p.o + 1] : null;
        const NOME = { le: 'little-endian', be: 'big-endian', txt: 'testo ASCII' }[p.r];
        const val = !ok ? 'non leggibile' : p.r === 'le' ? String(a + 256 * b) : p.r === 'be' ? String(256 * a + b) : C(a) + C(b);
        const risp = [null, null, null, null, null];
        let cur = p.o, campo = false;
        const DOM = ['inizio del campo', 'larghezza', 'disponibilità', 'ordine dei byte', 'significato'];
        const quadro = (o) => {
          o = o || {};
          const els = [el.nota('t1', 40, 0, 'I SEI BYTE DISPONIBILI', 'mono')];
          B.forEach((v, k) => els.push(el.cella('m' + k, 40 + k * 86, 46, 78, 58, H(v), campo && (k === p.o || k === p.o + 1) ? (o.pesa === k ? 'att' : 'on') : '', { piccola: true, so: 'spost. ' + k, gi: o.pesi && (k === p.o || k === p.o + 1) ? o.pesi[k - p.o] : null })));
          if (campo && !ok) els.push(el.cella('mx', 40 + 6 * 86, 46, 78, 58, '?', 'err', { piccola: true, so: 'spost. 6', gi: 'manca' }));
          els.push(el.cursore('cu', 40 + cur * 86, 140, 78));
          if (el.testo) els.push(el.testo('pos', 'Cursore in posizione ' + cur + (cur === B.length ? ', alla fine dei dati.' : '.')));
          DOM.forEach((d, k) => els.push(el.box('q' + k, 660, 2 + k * 58, 190, 52, (k + 1) + ' · ' + d, o.altra && k === 3 ? o.altra : o.altra && k === 4 ? o.valore : risp[k] === null ? '·' : risp[k], o.dom === k ? (o.male ? 'err' : 'att') : risp[k] === null ? 'off' : 'on', { cls: 'stretta' })));
          els.push(el.box('va', 40, 196, 530, 76, o.altra ? 'per confronto' : 'valore letto', o.valore || '·', o.valore ? (o.male ? 'err' : 'att') : '', { sim: 'tabella', riga: true }));
          return els;
        };
        const hud = () => [['Cursore', 'spost. ' + cur, 'a'], ['Lettura scelta', NOME], ['Domande risolte', risp.filter((x) => x !== null).length + ' di 5', 'c']];
        const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

        P({}, 0, 'Sei byte privi di etichetta', 'I sei byte sono scritti in esadecimale. La lettura scelta è «' + NOME + '». Occorre prima verificare che il campo di due byte sia completo.');
        risp[0] = 'spost. ' + p.o;
        P({ dom: 0 }, 1, 'Prima domanda: inizio del campo', 'Il cursore indica lo spostamento ' + p.o + ', a partire dal quale si cerca il campo.', { calc: 'inizio = ' + p.o });
        risp[1] = '2 byte'; campo = true;
        P({ dom: 1 }, 1, 'Seconda domanda: larghezza', 'Servono i byte alle posizioni ' + p.o + ' e ' + (p.o + 1) + '. Una lettura completa porterebbe il cursore in posizione ' + (p.o + 2) + '.',
          { calc: p.o + ' + 2 = ' + (p.o + 2), chiedi: { d: 'Il campo termina allo spostamento ' + (p.o + 2) + ' escluso, e i byte disponibili sono 6. Il campo è interamente disponibile?', o: ['Sì', 'No'], g: ok ? 0 : 1, no: ok ? 'Il campo occupa gli spostamenti ' + p.o + ' e ' + (p.o + 1) + ', entrambi minori di 6.' : 'Il campo richiede anche lo spostamento 6, e l’ultimo byte disponibile è allo spostamento 5.' } });
        risp[2] = ok ? 'sì' : 'no';
        if (!ok) {
          P({ dom: 2, male: true, valore: 'non leggibile' }, 1, 'Terza domanda: disponibilità dei byte', 'Il campo si estenderebbe fino allo spostamento 6, mentre i byte disponibili terminano al 5. Manca un byte, e la lettura si arresta quindi a questo punto. Nessun valore è calcolato e il cursore resta invariato.', { calc: p.o + ' + 2 ≤ 6 ?', esito: ['no', 'no'] });
          return { passi, esito: val };
        }
        P({ dom: 2 }, 1, 'Terza domanda: disponibilità dei byte', 'La somma di spostamento e larghezza è ' + (p.o + 2) + ', valore che rientra nei 6 byte disponibili. Il campo è completo e la lettura può proseguire.',
          Object.assign({ calc: p.o + ' + 2 ≤ 6 ?', esito: ['sì', 'si'] }, p.r === 'txt' ? {} : { chiedi: { d: 'Si leggono ' + H(a) + ' e ' + H(b) + ' come numero ' + NOME + '. Quale dei due byte ha il peso maggiore?', o: ['Il primo, ' + H(a), 'Il secondo, ' + H(b)], g: p.r === 'le' ? 1 : 0, no: p.r === 'le' ? 'In little-endian il byte all’indirizzo più basso è il meno significativo. Ha peso maggiore il secondo.' : 'In big-endian il byte all’indirizzo più basso è il più significativo. Ha peso maggiore il primo.' } }));
        risp[3] = p.r === 'txt' ? 'uno alla volta' : NOME;
        P({ dom: 3, pesa: p.r === 'le' ? p.o + 1 : p.r === 'be' ? p.o : null, pesi: p.r === 'txt' ? ['1°', '2°'] : p.r === 'le' ? ['× 1', '× 256'] : ['× 256', '× 1'] }, 2, 'Quarta domanda: ordine dei byte', p.r === 'txt'
          ? 'In ASCII ciascun byte rappresenta un carattere. Si legge prima il byte in posizione ' + p.o + ', poi quello in posizione ' + (p.o + 1) + '.'
          : 'La regola è ' + NOME + ', quindi il byte ' + (p.r === 'le' ? 'allo spostamento più alto, ' + H(b) + ',' : 'allo spostamento più basso, ' + H(a) + ',') + ' è il più significativo e contribuisce con 256 volte il proprio valore.');
        risp[4] = val;
        P({ dom: 4, valore: val, pesi: p.r === 'txt' ? ['1°', '2°'] : p.r === 'le' ? ['× 1', '× 256'] : ['× 256', '× 1'] }, 2, 'Quinta domanda: significato', p.r === 'txt'
          ? 'In ASCII ' + H(a) + ' corrisponde a «' + C(a) + '» e ' + H(b) + ' a «' + C(b) + '».' + (sigle[a] || sigle[b] ? ' Le sigle fra parentesi quadre identificano i caratteri di controllo.' : '')
          : 'Il numero vale ' + (p.r === 'le' ? b + ' × 256 + ' + a : a + ' × 256 + ' + b) + ', cioè ' + val + '. In esadecimale si scrive 0x' + (p.r === 'le' ? H(b).slice(2) + H(a).slice(2) : H(a).slice(2) + H(b).slice(2)) + '.',
          { calc: p.r === 'txt' ? H(a) + ' → «' + C(a) + '»   ' + H(b) + ' → «' + C(b) + '»' : (p.r === 'le' ? b + ' × 256 + ' + a : a + ' × 256 + ' + b) + ' = ' + val });
        const altra = p.r === 'le' ? 'big-endian' : 'little-endian';
        const alto = p.r === 'le' ? a : b, basso = p.r === 'le' ? b : a;
        const confronto = alto * 256 + basso;
        P({ altra, valore: String(confronto), pesi: p.r === 'le' ? ['× 256', '× 1'] : ['× 1', '× 256'] }, 2, 'Confronto con la lettura ' + altra,
          'Con la lettura scelta si ottiene «' + val + '». Interpretando gli stessi byte come intero ' + altra + ' si ottiene ' + confronto + '.',
          { calc: alto + ' × 256 + ' + basso + ' = ' + confronto });
        cur = p.o + 2;
        P({ valore: val }, 3, 'Avanzamento del cursore', 'Il campo è stato letto per intero. Il cursore avanza della larghezza del campo e si ferma allo spostamento ' + cur + (cur === 6 ? ', alla fine dei dati.' : ', pronto per il campo successivo.'), { calc: 'cursore: ' + p.o + ' + 2 = ' + cur });
        return { passi, esito: val };
      }
    },
    bilancio: {
      regola: [
        'Ogni campo si legge rispondendo a cinque domande: dove comincia, quanto è largo, se i byte sono tutti disponibili, in quale ordine vanno considerati, che cosa significano.',
        'La verifica di disponibilità precede il calcolo. Dopo la lettura il cursore avanza della larghezza del campo.'
      ],
      errori: [
        ['Calcolare prima di verificare.', 'Se rimane un solo byte di un campo di due, il valore del campo resta indeterminato.'],
        ['Presupporre l’ordine dei byte.', 'I byte 34 12 valgono 4660 in little-endian e 13 330 in big-endian.'],
        ['Far avanzare il cursore del valore letto.', 'Il cursore avanza della larghezza del campo, che in questo caso è 2, qualunque numero sia stato letto.']
      ],
      saFare: ['Elencare le cinque domande nell’ordine corretto.', 'Leggere due byte come numero nelle due convenzioni.', 'Riconoscere un campo non leggibile e motivarne la ragione.'],
      esercizi: [
        { d: 'Un campo di due byte contiene `10 02`, in quest’ordine, ed è un numero little-endian. Quanto vale in base dieci?', segnaposto: 'Un numero', giuste: ['528'],
          ok: 'Il secondo byte ha il peso maggiore: 2 × 256 + 16 = 528.',
          diagnosi: [
            { se: ['4098'], msg: '4098 è il risultato in big-endian. In little-endian il byte di peso maggiore è 0x02.' },
            { se: ['18'], msg: '18 è la somma di 16 e 2. Il contributo del secondo byte è 2 × 256.' },
            { se: ['1002', '210', '0210'], msg: 'In little-endian il numero si scrive 0x0210. Occorre convertirlo in base dieci.' }
          ],
          altro: 'Il valore è diverso. Si stabilisca quale byte ha il peso maggiore, lo si moltiplichi per 256 e si aggiunga l’altro.',
          indizi: ['In little-endian il primo byte è il meno significativo.', '0x10 vale 16 e 0x02 vale 2.', 'Il numero è 2 × 256 + 16.'],
          svolgimento: ['Byte meno significativo: 0x10, cioè 16.', 'Byte più significativo: 0x02, cioè 2, con peso 256.', '2 × 256 + 16 = 512 + 16 = 528.'] },
        { d: 'Un lettore ha stabilito dove comincia un campo e quanto è largo. Qual è il passaggio successivo?', guida: 'Si scelga la risposta.', o: [
          { t: 'Calcolare il valore', fb: 'Il calcolo interviene alla quinta domanda. Occorre prima stabilire se i byte esistono e in quale ordine vanno considerati.' },
          { t: 'Verificare che i byte siano tutti disponibili', ok: true, fb: 'È la terza domanda. In caso di risposta negativa la lettura si arresta senza alcun calcolo.' },
          { t: 'Far avanzare il cursore', fb: 'Il cursore avanza al termine, quando il campo è stato letto per intero.' }] }
      ],
      sfida: ['lez03_01_same_bits_two_meanings', 'Interpretare una sequenza di bit']
    }
  });
})();
