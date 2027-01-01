'use strict';
SL.registra('1.7.1', {
  titolo: 'Un metodo per interpretare dati binari reali',
  obiettivo: 'Obiettivo: percorrere un record un campo alla volta, verificando prima di ogni lettura che i byte necessari siano stati ricevuti.',
  concetti: [['tabella', 'Record'], ['puntatore', 'Cursore'], ['scudo', 'Byte rimasti']],
  filigrana: ['tabella', 'scudo', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 1.3.4', t: 'Campi e cursore', d: 'Un formato elenca i campi nell’ordine in cui compaiono. Il cursore è il numero del prossimo byte da leggere.' },
      { sim: 'scudo', da: 'Dall’unità 1.3.5', t: 'Cinque domande per ogni campo', d: 'Dove comincia, quanto è largo, se i byte sono tutti disponibili, in quale ordine vanno considerati, che cosa significano.' },
      { sim: 'char', da: 'Dall’unità 1.2.4', t: 'I codici ASCII', d: 'Ogni carattere corrisponde a un byte: la T è 0x54, la L è 0x4C, la M è 0x4D, la cifra 1 è 0x31.' }
    ],
    domanda: { d: 'Prima di proseguire: un lettore ha ricevuto 12 byte e il cursore è sul byte 9. Quanti byte restano da leggere?', o: [
      { t: '3', ok: true, fb: 'I byte rimasti sono 12 − 9 = 3: quelli di posto 9, 10 e 11.' },
      { t: '4', fb: 'I byte ricevuti occupano i posti da 0 a 11. Dal posto 9 in avanti ce ne sono tre.' },
      { t: '9', fb: 'Nove sono i byte già consumati. Quelli rimasti sono 12 − 9.' }
    ] }
  },
  idea: {
    titolo: 'Dove comincia e dove finisce un campo',
    termini: ['record'],
    testo: [
      'Il sensore «Nord» invia alla stazione meteorologica il proprio nome, la temperatura dell’aria e la tensione della batteria. Al lettore arrivano quindici byte. Per ricavarne le due misure deve prima separare i caratteri del nome dai numeri.',
      'Il gruppo di campi che descrive questa rilevazione costituisce un [[record]]. Per la telemetria, cioè la trasmissione a distanza delle misure, il sensore e la stazione usano un formato comune che in questo esempio prende il nome di TLM1.',
      'Il formato TLM1 prevede cinque campi, sempre nello stesso ordine. Il primo è la [[firma]], formata dai quattro caratteri ASCII «TLM1». Il secondo è un byte che dichiara la lunghezza del nome. Il terzo è il nome del sensore, con un carattere ASCII per byte. Il quarto è la temperatura, in due byte. Il quinto è la tensione, in quattro byte.',
      { fig: 'scena', w: 790, h: 124, titolo: 'Il record del sensore «Nord»', nota: 'Quindici byte complessivi. Sopra ogni cella è indicato il numero del relativo posto, contato da zero.',
        els: SL.tlm.striscia('g', SL.tlm.codifica('Nord', -35, 1.5), { x: 20, y: 30, cur: 15 }).concat(SL.tlm.nomi('n', 4, { x: 20, y: 92, cur: 15 })) },
      'Le posizioni si contano da zero. La firma e il byte della lunghezza occupano le prime cinque posizioni. Con un nome di quattro byte la temperatura comincia in posizione 9, con un nome di sei in posizione 11. La tensione comincia due posizioni più avanti.',
      'Il cursore indica la posizione iniziale del prossimo campo. Per stabilirne la larghezza si consulta il formato oppure, nel caso del nome, il byte appena letto. I byte disponibili sono quelli ricevuti meno quelli già consumati.',
      'Prima di interpretare un campo il lettore verifica di averne ricevuto tutti i byte. Se la trasmissione si interrompe dopo il terzo byte della tensione, il quarto manca. Completarlo con uno zero introdurrebbe un dato che il sensore non ha inviato.',
      'Questi tre passaggi riprendono il metodo dell’unità 1.3.5. Nell’unità successiva si esaminano l’ordine dei byte e il significato di ciascun campo.'
    ]
  },
  esperimento: {
    faremo: [
      'Un lettore riceve il record del sensore «Nord», lungo quindici byte. Un controllo fissa quanti di tali byte giungono a destinazione: tutti, oppure soltanto i primi.',
      'Con dieci byte ricevuti il nome è completo e la temperatura è ancora incompleta. Con undici il lettore può avanzare fino all’inizio della tensione. Il cursore mostra la differenza.'
    ],
    vedrai: [
      ['memory', 'Il record', 'In alto: i quindici posti del record. Quelli rimasti vuoti sono spenti.'],
      ['puntatore', 'Il cursore', 'La barra sotto i byte, che indica il primo byte ancora da leggere.'],
      ['scudo', 'Il controllo', 'In basso: il campo richiesto, i byte rimasti e l’esito del confronto.']
    ]
  },
  lab: {
    titolo: 'Un record soggetto a interruzione',
    scena: { w: 860, h: 270 },
    atti: ['Il record ricevuto', 'I campi iniziali', 'Il nome', 'Le misure', 'L’esito'],
    nota: 'Il numero di passi dipende dai dati: la lettura si arresta al primo campo incompleto.',
    controlli: [
      { id: 'n', tipo: 'num', eti: 'Byte ricevuti', min: 0, max: 15, salti: [1], valore: 14 }
    ],
    previsione: {
      domanda: (p) => 'Il record completo è lungo 15 byte e ' + (p.n === 1 ? 'ne è giunto 1' : 'ne sono giunti ' + p.n) + '. A quale posizione si fermerà il cursore, contando da zero?',
      opzioni: (p) => Array.from(new Set([0, 4, 5, 9, 11, 15, p.n])).sort((a, b) => a - b)
    },
    confronto: (pred, esito, p) => 'La previsione indicava la posizione ' + pred + '. Il cursore si è fermato in posizione ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : esito === 15 ? 'I cinque campi erano completi, e il cursore ha quindi raggiunto la fine del record.' : 'Il cursore avanza soltanto di campi interi. Il campo che comincia al byte ' + esito + ' è incompleto' + (p.n > esito ? ', e i byte ricevuti oltre tale punto restano inutilizzati.' : '.')),
    costruisci(p) {
      const el = SL.el, T = SL.tlm, passi = [];
      const n = p.n, arr = T.codifica('Nord', -35, 1.5).slice(0, n);
      const esa = (da, a) => arr.slice(da, a).map(T.esa).join(' ');
      let cur = 0, letti = 0, lung;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 40, 0, 'IL RECORD DEL SENSORE «NORD» · RICEZIONE ' + n + ' BYTE SU 15', 'mono')];
        T.striscia('m', arr, { y: 46, tot: 15, cur, att: o.att, err: o.err }).forEach((e) => els.push(e));
        T.nomi('f', lung, { y: 116, campo: o.campo, cur }).forEach((e) => els.push(e));
        els.push(el.cursore('cu', 40 + cur * 50, 104, 44));
        if (el.testo) els.push(el.testo('pos', 'Cursore in posizione ' + cur + '. Byte disponibili da questa posizione in poi: ' + (n - cur) + '.'));
        els.push(el.box('b1', 40, 170, 300, 76, 'campo richiesto', o.chiede || '·', o.box === 1 ? 'att' : '', { sim: 'tabella', riga: true, cls: 'stretta' }));
        els.push(el.box('b2', 360, 170, 190, 76, 'byte rimasti', String(n - cur), o.box === 2 ? 'att' : '', { sim: 'memory', riga: true }));
        els.push(el.box('b3', 570, 170, 260, 76, 'esito', o.esito || '·', o.esito ? (o.male ? 'err' : 'on') : '', { sim: 'scudo', riga: true, cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Cursore', cur, 'a'], ['Byte rimasti', n - cur], ['Campi letti', letti, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));
      const ATTO = { firma: 1, lung: 1, nome: 2, temp: 3, tens: 3 };
      const IL = { firma: 'La firma', lung: 'La lunghezza del nome', nome: 'Il nome', temp: 'La temperatura', tens: 'La tensione' };
      const DOVE = { firma: 'Il formato stabilisce che la firma è larga quattro byte.', lung: 'Il formato stabilisce che la lunghezza del nome occupa un byte.', nome: 'La larghezza del nome è il numero appena letto nel campo precedente.', temp: 'Il formato stabilisce che la temperatura è larga due byte.', tens: 'Il formato stabilisce che la tensione è larga quattro byte.' };
      const LETTO = {
        firma: () => 'I quattro byte ' + esa(0, 4) + ' corrispondono alla firma «TLM1».',
        lung: () => 'Il byte ' + esa(4, 5) + ' indica un nome di ' + lung + ' byte. Ora si conoscono le posizioni iniziali della temperatura e della tensione, rispettivamente ' + (5 + lung) + ' e ' + (7 + lung) + '.',
        nome: () => 'I byte ' + esa(5, cur) + ' corrispondono al nome «' + String.fromCharCode(...arr.slice(5, cur)) + '».',
        temp: () => 'I due byte ' + esa(cur - 2, cur) + ' formano il campo della temperatura. L’unità successiva ne ricava il valore in gradi.',
        tens: () => 'I quattro byte ' + esa(cur - 4, cur) + ' formano il campo della tensione.'
      };
      const resto = (r) => r === 0 ? 'non resta alcun byte' : r === 1 ? 'resta un byte' : 'restano ' + r + ' byte';
      P({}, 0, 'Ricezione del record', 'Il cursore parte dalla posizione 0 e il lettore dispone di ' + n + ' byte. Le celle vuote indicano eventuali byte mancanti.',
        { chiedi: { d: 'La firma richiede quattro byte. È già possibile leggerla per intero?', o: ['Sì', 'No'], g: n >= 4 ? 0 : 1, no: 'Byte ricevuti: ' + n + '. Per cominciare ne occorrono almeno quattro.' } });
      let fermo = false;
      for (let i = 0; i < 5; i++) {
        const c = T.campi(lung ?? 0)[i];
        const rim = n - cur, ok = c.larghezza <= rim, fine = c.da + c.larghezza;
        const chiede = (c.id === 'lung' ? 'lunghezza' : c.nome) + ' · ' + c.larghezza + ' byte';
        P({ box: 2, campo: c.id, chiede, esito: ok ? 'campo completo' : 'campo incompleto', male: !ok }, ATTO[c.id], IL[c.id] + ' richiede ' + c.larghezza + ' byte',
          'Il cursore è in posizione ' + cur + '. ' + DOVE[c.id] + ' Da qui ' + resto(rim) + '. Il campo ' + (ok ? 'è completo.' : 'è incompleto.'),
          { calc: c.larghezza + ' ≤ ' + rim + ' ?', esito: [ok ? 'sì' : 'no', ok ? 'si' : 'no'] });
        if (!ok) {
          const manca = c.larghezza - rim;
          P({ campo: c.id, chiede, esito: 'campo incompleto', male: true, att: [c.da, n], err: [Math.max(n, c.da), fine] }, 4, 'I byte mancanti',
            'La lettura richiederebbe i byte dalla posizione ' + c.da + ' alla posizione ' + (fine - 1) + '. ' + (manca === 1 ? 'Manca l’ultimo byte.' : 'Mancano ' + manca + ' byte.') + ' Il lettore verifica la disponibilità prima di accedere ai dati.',
            { calc: 'byte mancanti: ' + c.larghezza + ' − ' + rim + ' = ' + manca });
          P({ campo: c.id, chiede, esito: 'lettura interrotta', male: true }, 4, 'Il lettore con controllo si arresta',
            'Il cursore resta in posizione ' + cur + ', all’inizio del campo incompleto. Il lettore segnala l’interruzione senza consumare altri byte.',
            { calc: 'cursore finale = ' + cur });
          fermo = true;
          break;
        }
        const prima = cur;
        if (c.id === 'lung') lung = arr[cur];
        cur = fine; letti++;
        P({ campo: c.id, chiede, esito: 'campo letto', att: [c.da, fine] }, ATTO[c.id], IL[c.id] + (c.id === 'nome' ? ' è stato letto' : ' è stata letta'),
          LETTO[c.id]() + ' Il cursore avanza di ' + c.larghezza + '.',
          Object.assign({ calc: 'cursore: ' + prima + ' + ' + c.larghezza + ' = ' + cur },
            c.id === 'lung' || c.id === 'temp' ? { chiedi: {
              d: 'Per ' + (c.id === 'lung' ? 'il nome' : 'la tensione') + ' servono quattro byte. Dalla posizione ' + cur + ' ' + resto(n - cur) + '. La lettura può proseguire?',
              o: ['Sì', 'No'], g: n - cur >= 4 ? 0 : 1,
              no: 'Il lettore confronta la larghezza del campo con i byte disponibili. ' + (n - cur >= 4 ? 'Quattro byte sono disponibili.' : 'Il campo è incompleto.')
            } } : null));
      }
      if (!fermo) P({ esito: 'record completo' }, 4, 'Il record è completo', 'I cinque campi occupano i byte da 0 a 14. La posizione 15 indica la fine del record. Restano zero byte da leggere.', { calc: 'cursore finale = 15 = byte ricevuti' });
      return { passi, esito: cur };
    }
  },
  bilancio: {
    regola: [
      'Un record si legge un campo alla volta, nell’ordine fissato dal formato. Per ogni campo si stabilisce dove comincia, quanto è largo e se i byte necessari sono stati ricevuti. L’interpretazione è l’ultimo passaggio.',
      'Il cursore avanza di campi interi. Al primo campo incompleto la lettura si arresta, e il cursore resta all’inizio di tale campo.'
    ],
    errori: [
      ['Interpretare un campo ricevuto in parte.', 'Tre byte su quattro non formano una tensione. Attribuire un valore al quarto byte cambierebbe i dati ricevuti.'],
      ['Calcolare le posizioni prima di leggere la lunghezza del nome.', 'La temperatura e la tensione cominciano dopo il nome, e la loro posizione è quindi nota soltanto dopo la lettura del byte di lunghezza.'],
      ['Arrestare il cursore sull’ultimo byte ricevuto.', 'Il cursore segna l’inizio del primo campo incompleto. I byte ricevuti oltre tale punto appartengono a un campo che resta illeggibile.']
    ],
    saFare: ['Elencare i campi del record TLM1 e la larghezza di ciascuno.', 'Calcolare il byte da cui comincia un campo, dato il nome del sensore.', 'Stabilire su quale campo si arresta la lettura di un record interrotto.'],
    esercizi: [
      { d: 'Un sensore TLM1 ha un nome di 6 byte. Da quale byte comincia il campo della tensione?', segnaposto: 'Il numero di un byte', giuste: ['13', 'tredici', 'byte13'],
        ok: 'La firma occupa 4 byte, la lunghezza 1, il nome 6 e la temperatura 2: complessivamente 13 byte precedono la tensione.',
        diagnosi: [
          { se: ['11', 'undici'], msg: 'Undici vale per un nome di quattro byte. In questo caso il nome ne occupa sei.' },
          { se: ['12', 'dodici'], msg: 'Sono stati contati dodici byte prima della tensione. Va verificata l’inclusione del byte che dichiara la lunghezza del nome.' },
          { se: ['17', 'diciassette'], msg: 'Diciassette è la lunghezza dell’intero record. La tensione comincia quattro byte prima della fine.' },
          { se: ['14', 'quattordici'], msg: 'I posti si contano da zero: se tredici byte precedono la tensione, il suo primo byte è il numero 13.' }
        ],
        altro: 'Il numero è diverso. Si sommino le larghezze dei quattro campi che precedono la tensione.',
        indizi: ['La tensione è l’ultimo campo. La precedono firma, lunghezza, nome e temperatura.', 'Le larghezze dei quattro campi sono 4, 1, 6 e 2.', 'La somma 4 + 1 + 6 + 2 dà il numero del primo byte della tensione.'],
        svolgimento: ['Firma: byte da 0 a 3.', 'Lunghezza del nome: byte 4.', 'Nome: byte da 5 a 10.', 'Temperatura: byte 11 e 12.', 'La tensione comincia al byte 13.'] },
      { d: 'Di un record TLM1 con un nome di 4 byte sono arrivati i primi 10 byte. Qual è il primo campo incompleto?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il nome', fb: 'Il nome occupa i byte da 5 a 8, tutti ricevuti.' },
        { t: 'La temperatura', ok: true, fb: 'La temperatura occupa i byte 9 e 10. Del campo è stato ricevuto soltanto il byte 9, e il cursore si arresta quindi su di esso.' },
        { t: 'La tensione', fb: 'La tensione comincia al byte 11. Essa è preceduta da un campo interrotto.' }] }
    ]
  }
});
