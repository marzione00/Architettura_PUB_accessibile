'use strict';
SL.registra('1.7.7', {
  titolo: 'Laboratorio conclusivo',
  obiettivo: 'Obiettivo: seguire una misura dalla codifica alla rilettura, individuare il primo controllo fallito e riconoscere le alterazioni che il lettore può accettare.',
  concetti: [['riproduci', 'Andata e ritorno'], ['tabella', 'Struttura'], ['scudo', 'Dominio']],
  filigrana: ['esperimento', 'scudo', 'bus'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 1.7.1', t: 'I byte disponibili', d: 'Per ogni campo si confronta la larghezza con i byte disponibili a partire dal cursore.' },
      { sim: 'strati', da: 'Dall’unità 1.7.2', t: 'Una regola per campo', d: 'La temperatura è un intero con segno in decimi di grado. La tensione è in virgola mobile a 32 bit. Entrambe sono trasmesse in ordine little-endian.' },
      { sim: 'conflitto', da: 'Dall’unità 1.6.2', t: 'Le parole speciali', d: 'In binary32, con E = 255 si ha un infinito se F = 0 e un NaN se F è diverso da zero.' }
    ],
    domanda: { d: 'Prima di proseguire: i quattro byte 00 00 C0 BF, in ordine little-endian, formano la parola 0xBFC00000. Rispetto a 0x3FC00000, che vale 1,5, che cosa cambia?', o: [
      { t: 'Il segno: vale −1,5', ok: true, fb: 'Fra 3 e B cambia soltanto il bit più a sinistra, che è il bit di segno. Esponente e mantissa restano uguali.' },
      { t: 'L’esponente: vale 3', fb: 'Il bit che cambia è il primo della parola, cioè il bit di segno. L’esponente occupa gli otto bit successivi.' },
      { t: 'Nulla: vale ancora 1,5', fb: 'La prima cifra esadecimale passa da 3 a B, cioè da 0011 a 1011. Si accende il bit di segno.' }
    ] }
  },
  idea: {
    titolo: 'Andata, ritorno e valori ammessi',
    termini: ['andata e ritorno', 'dominio'],
    testo: [
      'Il sensore misura −3,5 gradi e 1,5 volt. Entrambi i valori si possono codificare esattamente nel formato TLM1. Dopo aver scritto il record, il laboratorio lo rilegge e confronta le misure ottenute con quelle iniziali.',
      'Questa è una prova di [[andata e ritorno]]. Un errore nell’ordine dei byte o nella scala può cambiare il valore riletto. Quando la codifica richiede un arrotondamento, il termine di confronto è il valore atteso dopo l’arrotondamento.',
      'Il laboratorio conosce sia l’originale sia la copia. La stazione riceve soltanto la copia e deve decidere se accettarla sulla base dei dati disponibili.',
      'In questo esempio ogni messaggio contiene un solo record. Il lettore verifica la firma, la disponibilità dei byte di ogni campo e i codici ASCII del nome. Dopo la tensione deve aver consumato tutti i byte del messaggio.',
      'I due byte della temperatura possono rappresentare da −32 768 a 32 767 decimi di grado. Il [[dominio]] ammesso dalla stazione è più ristretto e va da −40,0 a 85,0 °C, estremi inclusi. Per la tensione servono valori finiti da 0 a 5 volt inclusi. Gli infiniti e i [[nan|NaN]] sono esclusi.',
      { fig: 'scena', w: 760, h: 100, titolo: 'Valori rappresentabili nel tipo e valori misurabili dal sensore', nota: 'La fascia accesa è il dominio della temperatura. Il resto della barra comprende le temperature rappresentabili che la stazione rifiuta.', els: [
        SL.el.nota('a', 10, 6, '−3276,8 °C', 'mono'), SL.el.nota('b', 656, 6, '3276,7 °C', 'mono'),
        Object.assign(SL.el.barra('r', 10, 36, 740, 22, 0), { desc: false }),
        Object.assign(SL.el.cella('d', 375.5, 32, 14.1, 30, '', 'on'), { desc: false }),
        SL.el.nota('c', 300, 72, 'da −40,0 a 85,0 °C', 'mono', 'on')] },
      'Un solo bit può portare una tensione da 1,5 a −1,5 volt. Il campo è completo e la stazione rifiuta il valore negativo. Un altro cambiamento di un solo bit può portare la temperatura da −3,5 a −3,6 gradi. Entrambi i valori rientrano nel dominio.',
      'Il primo controllo fallito individua la regola violata. La causa può trovarsi in un campo precedente. Per esempio, una lunghezza eccessiva può far leggere come caratteri del nome i byte della temperatura.'
    ]
  },
  esperimento: {
    faremo: [
      'Il sensore codifica le due misure. I controlli permettono di scegliere il nome e di lasciare il record intatto oppure modificare i byte durante la trasmissione.',
      'Il confronto fra una copia intatta e una copia con la temperatura cambiata di un decimo mostra quali informazioni mancano al lettore.'
    ],
    vedrai: [
      ['memory', 'Il record codificato', 'In alto: i byte prodotti dal sensore.'],
      ['bus', 'La copia ricevuta', 'Al centro: i byte ricevuti dal lettore, con il cursore. Il passo di trasmissione indica le differenze rispetto all’originale.'],
      ['scudo', 'I controlli', 'In basso: il campo in lettura, il controllo applicato e il suo esito.']
    ]
  },
  lab: {
    titolo: 'Dalla misura ai byte, e ritorno',
    scena: { w: 860, h: 350 },
    atti: ['La codifica', 'La trasmissione', 'La rilettura', 'L’esito'],
    nota: 'Il numero di passi dipende dai dati: la rilettura si arresta al primo controllo fallito.',
    controlli: [
      { id: 'nome', tipo: 'scelta', eti: 'Nome del sensore', opzioni: ['Est', 'Nord', 'Ovest'], valore: 'Nord' },
      { id: 'guasto', tipo: 'scelta', eti: 'Guasto durante la trasmissione', opzioni: [['tens', 'un bit della tensione si inverte'], ['nessuno', 'nessuno'], ['tronco', 'gli ultimi due byte si perdono'], ['firma', 'il primo byte diventa 58'], ['lung', 'la lunghezza del nome cresce di due'], ['temp', 'la temperatura diventa 10 27'], ['nan', 'l’ultimo byte diventa 7F'],
        ['versione', 'la firma diventa TLM2'], ['corto', 'la copia termina a metà della temperatura'], ['lungo', 'la lunghezza diventa FF'],
        ['extra', 'si aggiunge un byte 00'], ['valida', 'il byte DD diventa DC'], ['infinito', 'la tensione diventa 00 00 80 7F']], valore: 'tens' }
    ],
    previsione: {
      domanda: (p) => 'Il sensore «' + p.nome + '» trasmette −3,5 gradi e 1,5 volt. Durante la trasmissione ' + { tens: 'si inverte il bit più a sinistra dell’ultimo byte', nessuno: 'la copia resta identica all’originale', tronco: 'gli ultimi due byte si perdono', firma: 'il primo byte passa da 54 a 58', lung: 'il byte della lunghezza cresce di due', temp: 'i due byte della temperatura diventano 10 27', nan: 'l’ultimo byte passa da 3F a 7F',
        versione: 'la firma diventa «TLM2»', corto: 'il messaggio termina dopo il primo byte della temperatura', lungo: 'la lunghezza del nome diventa FF',
        extra: 'si aggiunge un byte 00 alla fine', valida: 'la temperatura passa da DD FF a DC FF', infinito: 'la tensione diventa 00 00 80 7F' }[p.guasto] + '. Quale controllo arresterà la rilettura?',
      opzioni: () => [['nessuno', 'Nessuno: il record viene accettato'], ['firma', 'Il controllo della firma'], ['struttura', 'Il controllo sul numero di byte'], ['nome', 'Il controllo sui caratteri del nome'], ['dominio', 'Un controllo sui valori ammessi']]
    },
    confronto: (pred, esito, p) => {
      const N = { nessuno: 'nessun controllo arresta il record', firma: 'il controllo della firma', struttura: 'il controllo sul numero di byte', nome: 'il controllo sui caratteri del nome', dominio: 'un controllo sui valori ammessi' };
      const PERCHE = { tens: 'La struttura del record è intatta. Il bit invertito è il bit di segno della tensione, che diventa negativa ed è esterna al dominio.', nessuno: 'La copia è identica all’originale e supera i sei controlli.', tronco: 'I due byte perduti appartengono alla tensione, che richiede quattro byte e ne trova due.', firma: 'La firma è il primo campo, e con un byte diverso il confronto fallisce immediatamente.', lung: 'I byte per leggere il nome con la nuova lunghezza sono disponibili. Il nome comprende tuttavia i due byte della temperatura, che superano 7F.', temp: 'I due byte formano 10 000 decimi, cioè 1000,0 gradi: un valore ben formato ed esterno al dominio.', nan: 'La parola 0x7FC00000 rappresenta un NaN. La tensione deve essere finita.',
        versione: 'Il quarto byte della firma è diverso da quello richiesto.', corto: 'Manca il secondo byte della temperatura.', lungo: 'Il record non contiene i 255 byte dichiarati per il nome.',
        extra: 'Dopo la tensione resta un byte in eccesso.', valida: 'Anche −3,6 gradi rientrano nel dominio.', infinito: 'La parola 0x7F800000 rappresenta un infinito positivo.' }[p.guasto];
      return (pred === esito ? 'Previsione corretta. ' : 'La previsione indicava «' + N[pred] + '». L’esito è «' + N[esito] + '». ') + PERCHE;
    },
    costruisci(p) {
      const el = SL.el, T = SL.tlm, passi = [];
      const n = p.nome.length, B = T.codifica(p.nome, -35, 1.5), N = B.length, iT = 5 + n, iV = 7 + n;
      const H = (v, cifre) => '0x' + v.toString(16).toUpperCase().padStart(cifre, '0');
      const esa = (b, da, a) => b.slice(da, a).map(T.esa).join(' ');
      // La copia, con il guasto scelto. «diff» è l’intervallo dei posti cambiati.
      let C = B.slice(), diff = null;
      if (p.guasto === 'tronco') { C = B.slice(0, N - 2); diff = [N - 2, N]; }
      if (p.guasto === 'firma') { C[0] = 0x58; diff = [0, 1]; }
      if (p.guasto === 'lung') { C[4] = n + 2; diff = [4, 5]; }
      if (p.guasto === 'temp') { C[iT] = 0x10; C[iT + 1] = 0x27; diff = [iT, iT + 2]; }
      if (p.guasto === 'tens') { C[N - 1] = 0xBF; diff = [N - 1, N]; }
      if (p.guasto === 'nan') { C[N - 1] = 0x7F; diff = [N - 1, N]; }
      if (p.guasto === 'versione') { C[3] = 0x32; diff = [3, 4]; }
      if (p.guasto === 'corto') { C = B.slice(0, iT + 1); diff = [iT + 1, N]; }
      if (p.guasto === 'lungo') { C[4] = 255; diff = [4, 5]; }
      if (p.guasto === 'extra') { C.push(0); diff = [N, N + 1]; }
      if (p.guasto === 'valida') { C[iT] = 0xDC; diff = [iT, iT + 1]; }
      if (p.guasto === 'infinito') { C[N - 2] = 0x80; C[N - 1] = 0x7F; diff = [N - 2, N]; }
      const s = { fase: 'codifica', scritti: 0, copia: false, cur: 0, superati: 0 };
      const tot = Math.max(N, C.length), passo = tot > 16 ? 45 : 48;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('cA', 40, 0, 'IL RECORD CODIFICATO DAL SENSORE «' + p.nome.toUpperCase() + '»', 'mono')];
        T.striscia('a', B.slice(0, s.scritti), { y: 40, passo, tot, att: o.scrive }).forEach((e) => els.push(e));
        if (s.copia) {
          els.push(el.nota('cB', 40, 100, 'LA COPIA RICEVUTA DAL LETTORE · ' + C.length + ' BYTE', 'mono'));
          T.striscia('c', C, { y: 150, passo, tot, cur: s.cur, att: o.att, err: o.err }).forEach((e) => els.push(e));
          if (s.fase !== 'viaggio') {
            const campi = T.campi(s.n2 ?? 0);
            T.nomi('f', s.n2, { y: 220, passo, campo: o.campo, cur: s.cur }).forEach((e, i) => { if (campi[i].da <= s.cur) els.push(e); });
            els.push(el.cursore('cu', 40 + s.cur * passo, 208, 44));
            if (el.testo) els.push(el.testo('pos', 'Cursore in posizione ' + s.cur + '. Controlli superati: ' + s.superati + ' su 6.'));
          }
        }
        const E = s.fase === 'codifica' ? ['campo', 'valore da scrivere', 'byte prodotti'] : ['campo', 'controllo', 'esito'];
        els.push(el.box('b1', 40, 262, 190, 76, E[0], o.b1 || '·', o.box === 1 ? 'att' : '', { sim: 'tabella', riga: true, cls: 'stretta' }));
        els.push(el.box('b2', 245, 262, 300, 76, E[1], o.b2 || '·', o.box === 2 ? 'att' : '', { sim: s.fase === 'codifica' ? 'input' : 'scudo', riga: true, cls: 'stretta' }));
        els.push(el.box('b3', 560, 262, 270, 76, E[2], o.b3 || '·', o.b3 ? (o.male ? 'err' : 'on') : '', { sim: s.fase === 'codifica' ? 'byte' : 'lucchetto', riga: true, cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Fase', s.fase, 'a'], ['Cursore', s.fase === 'rilettura' || s.fase === 'esito' ? s.cur : '·'], ['Controlli superati', s.superati + ' su 6', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      // Atto primo: la codifica.
      P({}, 0, 'La misura da trasmettere', 'Il sensore «' + p.nome + '» ha misurato −3,5 gradi e 1,5 volt. Per trasmettere la misura deve convertirla in un record TLM1, eseguendo in ordine inverso i passaggi dell’unità 1.7.2.');
      s.scritti = 4;
      P({ scrive: [0, 4], box: 1, b1: 'firma', b2: '«TLM1»', b3: esa(B, 0, 4) }, 0, 'La firma', 'Il sensore scrive i quattro codici ASCII della firma TLM1.', { calc: '«TLM1» → ' + esa(B, 0, 4) });
      s.scritti = 5 + n;
      P({ scrive: [4, 5 + n], box: 1, b1: 'lunghezza e nome', b2: n + ' · «' + p.nome + '»', b3: esa(B, 4, 5 + n) }, 0, 'La lunghezza e il nome', 'Il sensore scrive la lunghezza del nome, ' + n + ' byte, seguita dai codici ASCII dei caratteri.', { calc: n + ' e «' + p.nome + '» → ' + esa(B, 4, 5 + n) });
      s.scritti = 7 + n;
      P({ scrive: [iT, iT + 2], box: 1, b1: 'temperatura', b2: '−3,5 °C', b3: esa(B, iT, iT + 2) }, 0, 'La temperatura', 'Con il fattore di scala dieci, −3,5 gradi sono −35 decimi. In complemento a due su sedici bit −35 è 0xFFDD, e in ordine little-endian il byte meno significativo precede l’altro.', { calc: '−3,5 °C → −35 → 0xFFDD → DD FF' });
      s.scritti = N;
      P({ scrive: [iV, iV + 4], box: 1, b1: 'tensione', b2: '1,5 V', b3: esa(B, iV, iV + 4) }, 0, 'La tensione', 'In virgola mobile a 32 bit, 1,5 volt sono la parola 0x3FC00000: segno 0, campo E = 127, esponente 127 − 127 = 0 e mantissa 1,5. In ordine little-endian diventa 00 00 C0 3F. Il record è completo e conta ' + N + ' byte.', { calc: '1,5 V → 0x3FC00000 → 00 00 C0 3F' });

      // Atto secondo: il viaggio.
      s.fase = 'viaggio'; s.copia = true;
      const VIAGGIO = {
        nessuno: 'La copia giunge identica all’originale, byte per byte.',
        versione: 'Il quarto byte passa da 31 a 32. La firma ora è «TLM2».',
        corto: 'L’ultimo byte ricevuto è DD, il primo dei due della temperatura.',
        lungo: 'Il byte di lunghezza passa da ' + T.esa(n) + ' a FF, cioè 255.',
        extra: 'Dopo la tensione compare un byte 00 in più.',
        valida: 'Il primo byte della temperatura passa da DD a DC. La differenza riguarda soltanto il bit meno significativo.',
        infinito: 'Gli ultimi due byte della tensione passano da C0 3F a 80 7F.',
        tronco: 'Gli ultimi due byte si perdono durante la trasmissione, e la copia conta ' + (N - 2) + ' byte.',
        firma: 'Il primo byte giunge alterato: 58 in luogo di 54.',
        lung: 'Il byte della lunghezza giunge alterato: ' + T.esa(n + 2) + ' in luogo di ' + T.esa(n) + '.',
        temp: 'I due byte della temperatura giungono alterati: 10 27 in luogo di DD FF.',
        tens: 'L’ultimo byte giunge alterato: BF in luogo di 3F. In binario 0011 1111 è diventato 1011 1111, e risulta quindi alterato un solo bit.',
        nan: 'L’ultimo byte giunge alterato: 7F in luogo di 3F. In binario 0011 1111 è diventato 0111 1111, e risulta quindi alterato un solo bit.'
      }[p.guasto];
      P({ err: diff }, 1, 'La copia ricevuta', 'Il record è trasmesso al lettore. ' + VIAGGIO + ' Il lettore dispone soltanto della copia.',
        { calc: p.guasto === 'nessuno' ? 'byte alterati: 0' : C.length < N ? 'byte perduti: ' + (N - C.length) : C.length > N ? 'byte aggiunti: 1' : 'byte alterati: ' + (diff[1] - diff[0]), chiedi: { d: 'Il lettore può confrontare la copia con l’originale per accertare se è stata alterata?', o: ['Sì', 'No'], g: 1, no: 'L’originale è rimasto al sensore. Per valutare la copia il lettore dispone delle regole del formato e del dominio delle grandezze.' } });

      // Atto terzo: la rilettura, un controllo dopo l’altro.
      s.fase = 'rilettura';
      const { traccia, valori: v, esito } = T.leggi(C);
      const titoli = { firma: 'La firma', lung: 'La lunghezza del nome', nome: 'Il nome', temp: 'La temperatura', tens: 'La tensione', fine: 'La fine del record' };
      for (const c of traccia) {
        const { id, da, fine, errore, larghezza, rim } = c;
        s.cur = c.cur; s.superati = c.superati;
        const byte = esa(C, da, fine);
        const o = { campo: id, box: 2, b1: id === 'lung' ? 'lunghezza' : c.nome, b3: errore ? 'fallito' : 'superato', male: !!errore };
        o[errore ? 'err' : 'att'] = [da, fine];
        const extra = { esito: errore ? ['no', 'no'] : ['sì', 'si'] };
        let testo;
        if (id === 'fine') {
          o.b2 = s.cur + ' = ' + C.length + ' ?';
          testo = 'Il lettore confronta la posizione finale del cursore, ' + s.cur + ', con il numero di byte ricevuti, ' + C.length + '. ' +
            (errore ? 'Resta un byte in eccesso. Il formato richiede un solo record per messaggio.' : 'Il messaggio termina subito dopo la tensione.');
          if (errore) o.err = [da, C.length];
        } else if (errore === 'struttura') {
          o.b2 = larghezza + ' ≤ ' + rim + ' ?';
          testo = 'Il campo richiede ' + larghezza + ' byte. Dalla posizione ' + da + ' ' + (rim === 1 ? 'ne resta uno.' : 'ne restano ' + rim + '.') + ' La lettura si ferma prima di interpretare il campo.';
          o.att = [da, C.length]; o.err = [C.length, fine];
        } else if (id === 'firma') {
          o.b2 = 'firma = «TLM1» ?';
          testo = 'I quattro byte ' + byte + ' corrispondono a «' + v.firma + '». ' + (errore ? 'La firma richiesta è «TLM1». Anche una sola differenza basta per rifiutare il record.' : 'Tutti e quattro coincidono con la firma attesa.');
        } else if (id === 'lung') {
          s.n2 = v.lung;
          o.b2 = '1 ≤ ' + rim + ' ?';
          testo = 'Il byte di lunghezza ' + byte + ' indica ' + v.lung + ' byte per il nome. Il passo successivo verifica se sono disponibili.';
          extra.calc = '0x' + byte + ' = ' + v.lung;
        } else if (id === 'nome') {
          o.b2 = 'ogni byte ≤ 7F ?';
          testo = 'Il campo del nome contiene i ' + larghezza + ' byte ' + byte + '. ' + (errore ? 'DD e FF superano 7F, il limite dei codici ASCII. Il lettore si ferma sul nome.' : 'I codici ASCII formano il nome «' + v.nome + '».');
          if (errore) {
            const primo = da + C.slice(da, fine).findIndex((x) => x > 127);
            o.att = [da, primo]; o.err = [primo, fine];
          } else if (v.temp !== undefined) {
            const ok = traccia[3].errore === null;
            extra.chiedi = { d: 'I due byte successivi danno ' + T.gradi(v.temp) + ' °C. La temperatura rientra fra −40,0 e 85,0 °C?', o: ['Sì', 'No'], g: ok ? 0 : 1,
              no: ok ? 'La temperatura è compresa fra i due estremi inclusi.' : 'La temperatura supera 85,0 °C.' };
          }
        } else if (id === 'temp') {
          o.b2 = '−40 ≤ ' + T.gradi(v.temp) + ' ≤ 85 ?';
          testo = 'I byte ' + byte + ' formano la parola ' + H(v.temp & 65535, 4) + '. In complemento a due vale ' + SL.num(v.temp) + ' decimi di grado. La temperatura di ' + T.gradi(v.temp) + ' °C ' + (errore ? 'supera il massimo di 85 °C.' : 'rientra nel dominio del sensore.');
        } else {
          const parola = '0x' + C.slice(da, fine).reverse().map(T.esa).join('');
          o.b2 = 'valore finito tra 0 e 5 ?';
          testo = 'I byte ' + byte + ' formano la parola ' + parola + '. ';
          if (Number.isNaN(v.tens)) testo += 'E = 255 e F è diverso da zero. La parola rappresenta un NaN, escluso dalle tensioni ammesse.';
          else if (!Number.isFinite(v.tens)) testo += 'Con E = 255, F = 0 e segno positivo si ottiene un infinito positivo. La stazione accetta soltanto tensioni finite.';
          else {
            testo += 'La tensione di ' + T.virgola(v.tens) + ' volt ' + (errore ? 'è negativa e quindi fuori dal dominio.' : 'rientra nel dominio della batteria.');
            extra.calc = '0 ≤ ' + T.virgola(v.tens) + ' ≤ 5 ?';
          }
        }
        if (!extra.calc) extra.calc = o.b2;
        P(o, 2, titoli[id], testo, extra);
        if (errore) {
          s.fase = 'esito';
          const motivo = id === 'fine' ? 'Il byte in eccesso viola il formato del messaggio.' :
            errore === 'nome' ? 'Il controllo sui caratteri del nome ha rilevato il problema. Dal confronto con l’originale emerge la causa. La lunghezza alterata ha incluso nel nome i due byte della temperatura.' :
            errore === 'dominio' ? 'Il campo è completo. Il valore ricavato dai byte è fuori dal dominio ammesso dalla stazione.' :
            errore === 'firma' ? 'La firma è diversa da TLM1. Il lettore si ferma prima di leggere la lunghezza del nome.' :
            'Mancano i byte necessari per completare il campo. Il cursore resta in posizione ' + s.cur + '.';
          P({ b1: c.nome, b2: 'rilettura interrotta', b3: 'record rifiutato', male: true }, 3, 'Il record è rifiutato', motivo, { calc: 'controlli superati: ' + s.superati + ' su 6' });
          return { passi, esito };
        }
      }
      s.fase = 'esito';
      const coincide = v.nome === p.nome && v.temp === -35 && v.tens === 1.5;
      const misura = '«' + v.nome + '» · ' + T.gradi(v.temp) + ' °C · ' + T.virgola(v.tens) + ' V';
      P({ b1: 'record', b2: 'sei controlli su sei', b3: 'record accettato' }, 3,
        coincide ? 'La misura coincide con l’originale' : 'La stazione accetta una misura diversa',
        'Il lettore accetta la misura ' + misura + '. ' + (coincide ? 'Nel laboratorio il confronto con l’originale conferma che nome, temperatura e tensione coincidono.' : 'Il laboratorio può confrontarla con l’originale. Il sensore aveva inviato −3,5 °C. La differenza di un decimo sfugge al lettore perché anche il nuovo valore rientra nel dominio.'),
        { calc: misura });
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'La prova di andata e ritorno confronta il dato riletto con il valore atteso dopo la codifica. Per questo confronto il laboratorio conserva la misura originale.',
      'Il lettore verifica la struttura del messaggio e il dominio delle misure. Si ferma al primo errore. Una modifica che rispetta entrambe le condizioni può passare inosservata.'
    ],
    errori: [
      ['Considerare valido un record soltanto perché è ben formato.', 'Un bit invertito può lasciare intatta la struttura e trasformare 1,5 volt in −1,5 volt. Il dominio va controllato separatamente.'],
      ['Trascurare le parole speciali della virgola mobile.', 'Con un NaN sia x < 0 sia x > 5 danno falso. Invece x ≠ x dà vero. Il lettore richiede una tensione finita compresa fra 0 e 5 volt.'],
      ['Proseguire dopo un controllo fallito.', 'Una lunghezza errata può spostare i confini dei campi successivi. Il lettore segnala il primo errore e scarta la copia.']
    ],
    saFare: ['Codificare una misura in un record TLM1 e rileggerla.', 'Distinguere un controllo di struttura da un controllo di dominio.', 'Stabilire se una modifica viene rilevata e da quale controllo.'],
    esercizi: [
      { d: 'Si codifichi la temperatura di −1,0 gradi per un record TLM1. Si scrivano i due byte nell’ordine in cui compaiono nel record.', segnaposto: 'Due byte, per esempio 1A 2B', giuste: ['f6ff', '0xf60xff', 'f6.ff', 'f6-ff'],
        ok: '−1,0 gradi sono −10 decimi. Su sedici bit: 65 536 − 10 = 65 526, cioè 0xFFF6. In ordine little-endian: F6 FF.',
        diagnosi: [
          { se: ['fff6', '0xfff6', '0xff0xf6', 'ff.f6'], msg: 'La parola è corretta. Nel record i byte sono disposti in ordine little-endian, a partire dal meno significativo.' },
          { se: ['0a00', '000a', '0x000a'], msg: 'Sono stati codificati +10 decimi. La temperatura è inferiore a zero, e occorre quindi il complemento a due.' },
          { se: ['ffff', '0xffff'], msg: '0xFFFF è −1. L’intero da codificare conta i decimi: −1,0 gradi sono −10 decimi.' },
          { se: ['f600', '00f6', 'f6'], msg: 'Il byte basso è corretto. Per −10 il byte alto è FF perché 65 536 − 10 = 0xFFF6. Per altri valori negativi può essere diverso.' }
        ],
        altro: 'I byte sono diversi. Si proceda in tre passaggi: fattore di scala, complemento a due su sedici bit, ordine dei byte.',
        indizi: ['−1,0 gradi sono −10 decimi.', '−10 su sedici bit è 65 536 − 10 = 65 526, cioè 0xFFF6.', 'In ordine little-endian si scrive prima il byte meno significativo.'],
        svolgimento: ['Fattore di scala: −1,0 × 10 = −10.', 'Complemento a due: 65 536 − 10 = 65 526 = 0xFFF6.', 'Ordine little-endian: prima F6, poi FF.', 'Nel record: F6 FF.'] },
      { d: 'Un record completo ha firma, lunghezza, nome e temperatura validi. Gli ultimi quattro sono `00 00 C0 BF`. Quale azione compie un lettore completo?', guida: 'Si scelga la risposta.', o: [
        { t: 'La accetta, poiché la struttura è corretta', fb: 'La struttura è corretta, e la tensione letta vale −1,5 volt: un valore esterno al dominio, che va da 0 a 5.' },
        { t: 'La rifiuta al controllo sul numero di byte', fb: 'I quattro byte della tensione sono tutti disponibili. Il difetto risiede nel valore che formano.' },
        { t: 'La rifiuta al controllo sul dominio', ok: true, fb: 'La parola 0xBFC00000 vale −1,5. La batteria di un sensore fornisce una tensione fra 0 e 5 volt.' }] }
    ]
  }
});
