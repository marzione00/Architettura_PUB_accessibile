'use strict';
SL.registra('2.6.5', {
  titolo: 'Argomenti aggregati e chiamate variadiche',
  obiettivo: 'Obiettivo: assegnare i registri ai membri di una struttura e calcolare il minimo valore ammesso in AL per una chiamata variadica.',
  concetti: [['virgola', 'I registri XMM'], ['tabella', 'Strutture come argomenti'], ['register', 'Il registro AL']],
  filigrana: ['tabella', 'virgola', 'register'],
  richiami: {
    carte: [
      { sim: 'input', da: 'Dall’unità 2.6.1', t: 'Registri e pila', d: 'Per gli interi di 64 bit dell’esempio precedente la convenzione System V AMD64 assegna nell’ordine RDI, RSI, RDX, RCX, R8 e R9. I successivi passano sulla pila.' },
      { sim: 'tabella', da: 'Dall’unità 2.3.4', t: 'Struttura', d: 'Un gruppo di membri di tipo anche diverso. La sua dimensione comprende il riempimento.' },
      { sim: 'virgola', da: 'Dall’unità 1.6.2', t: 'Virgola mobile', d: 'Su questa piattaforma il tipo double del C usa il formato in virgola mobile a precisione doppia e occupa otto byte.' }
    ],
    domanda: { d: 'Prima di proseguire: quanti byte occupa una struttura con due soli membri double e allineamento naturale su Linux x86-64?', o: [
      { t: '16', ok: true, fb: 'Ogni double occupa 8 byte e comincia a un multiplo di 8. Due membri occupano 16 byte, senza riempimento.' },
      { t: '8', fb: 'Otto byte sono sufficienti per un solo double. I membri sono due.' },
      { t: '24', fb: 'Fra due double il riempimento è superfluo, poiché il secondo comincia allo spostamento 8, che è già un multiplo di 8.' }
    ] }
  },
  idea: {
    titolo: 'Argomenti diversi dagli interi',
    termini: ['registro xmm', 'passaggio per valore', 'funzione variadica'],
    testo: [
      'Una funzione che riceve un `long`, un `double` e un secondo `long` trova gli interi in RDI e RSI e il numero in virgola mobile in XMM0. Nella convenzione System V AMD64 i primi otto [[registro xmm|registri XMM]], da XMM0 a XMM7, formano una serie indipendente dai registri generali per gli argomenti `float` e `double`.',
      'Quando una funzione riceve una struttura in C con il [[passaggio per valore]], dispone di una propria copia logica dei membri. Per stabilire dove passano i dati, l’ABI considera la dimensione, il tipo e l’allineamento dei membri, oltre ai registri disponibili. Negli esempi, `long` e `double` sono allineati e occupano otto byte ciascuno. I due blocchi di una struttura da 16 byte possono quindi usare due registri, uno per membro.',
      { fig: 'scena', w: 720, h: 130, titolo: 'Due strutture, due modalità', nota: 'La funzione riceve prima un puntatore in RDI. La struttura mista usa RSI e XMM0. Quella di 40 byte passa sulla pila, compreso il primo double.', els: [
        SL.el.box('a', 0, 0, 330, 54, 'struttura di 16 byte', 'long a · double x', 'on', { cls: 'stretta' }), SL.el.box('a1', 390, 0, 150, 54, 'primo blocco', 'RSI', 'on', { cls: 'stretta' }), SL.el.box('a2', 560, 0, 150, 54, 'secondo blocco', 'XMM0', 'on', { cls: 'stretta' }),
        SL.el.box('b', 0, 70, 330, 54, 'struttura di 40 byte', 'double x · char s[32]', 'att', { cls: 'stretta' }), SL.el.box('b1', 390, 70, 320, 54, 'per intero', 'sulla pila', 'att', { cls: 'stretta' }),
        SL.el.linea('l1', 330, 27, 390, 27, 'on'), SL.el.linea('l2', 330, 97, 390, 97, 'att'),
          SL.el.linea('l3', 360, 27, 360, 61, 'on'), SL.el.linea('l4', 360, 61, 635, 61, 'on'), SL.el.linea('l5', 635, 61, 635, 54, 'on')] },
      'Anche una struttura di due `long` può finire sulla pila. Se cinque interi hanno già occupato i primi cinque registri generali, rimane solo R9. Per la struttura ne servono due, quindi l’intero argomento passa in memoria e R9 resta disponibile per un eventuale intero successivo. Anche un membro disallineato può imporre il passaggio in memoria.',
      'Una [[funzione variadica]] accetta un numero variabile di argomenti. In `printf` la stringa di formato stabilisce come interpretarli. Per le chiamate variadiche della convenzione qui studiata, AL fornisce un limite superiore al numero di registri vettoriali usati per tutti gli argomenti, compresi quelli fissi. Il valore ammesso va dal numero effettivo di registri usati fino a 8 incluso.',
      'Il laboratorio chiede il valore minimo di AL, che coincide con il conteggio effettivo. Una struttura con due `double` in XMM0 e XMM1 richiede almeno 2. Se invece un `double` fa parte della struttura di 40 byte passata sulla pila, quel membro non occupa alcun registro XMM.'
    ]
  },
  esperimento: {
    faremo: [
      'La funzione variadica dell’esempio accetta un formato definito dal programma. Il formato descrive una struttura passata per valore e un eventuale `double` aggiuntivo. Il puntatore alla stringa occupa RDI.',
      'Cambiando il tipo della struttura cambiano i registri disponibili per il `double` che segue. Il conteggio dei registri XMM assegnati determina il minimo ammesso in AL.'
    ],
    vedrai: [
      ['tabella', 'La struttura', 'In alto: la struttura scelta, divisa in blocchi di otto byte.'],
      ['register', 'Le due serie di registri', 'Al centro: a sinistra i registri generali, a destra i registri XMM.'],
      ['pila', 'La pila e AL', 'In basso: ciò che è depositato sulla pila, e il valore minimo di AL.']
    ]
  },
  lab: {
    titolo: 'La collocazione di una struttura e il minimo di AL',
    scena: { w: 860, h: 372 },
    atti: ['La chiamata', 'La dimensione', 'La collocazione di ogni blocco', 'L’argomento aggiuntivo', 'Il registro AL'],
    controlli: [
      { id: 't', tipo: 'scelta', eti: 'Struttura', opzioni: [['dd', 'due double'], ['ll', 'due long'], ['ld', 'un long e un double'], ['big', 'un double e 32 caratteri']], valore: 'dd' },
      { id: 'x', tipo: 'scelta', eti: 'Un double dopo la struttura', opzioni: [['si', 'presente'], ['no', 'assente']], valore: 'si' }
    ],
    nota: 'Il modello usa strutture con allineamento naturale e registri disponibili dopo il puntatore in RDI. Il chiamante imposta AL al minimo consentito.',
    previsione: {
      domanda: (p) => { const U = SL.unita265, T = U.TIPI[p.t]; return 'Una funzione variadica riceve l’indirizzo di una stringa di formato, una struttura `' + T.nome + '` di ' + T.dim + ' byte passata per valore' + (p.x === 'si' ? ' e un argomento di tipo double' : '') + '. Qual è il minimo valore ammesso in AL alla chiamata?'; },
      opzioni: () => [[0, '0'], [1, '1'], [2, '2'], [3, '3']]
    },
    confronto: (pred, esito, p) => { const c = SL.unita265.conto(p); return 'Previsione ' + pred + '. Il minimo è ' + c.xmmS.length + ' + ' + (c.xmmD ? 1 : 0) + ' = ' + esito + '. ' + (pred > esito ? 'Il valore previsto è ammesso come limite superiore, ma supera il minimo richiesto.' : pred < esito ? 'Un valore inferiore escluderebbe almeno un registro usato dagli argomenti.' : 'Il primo termine conta i registri XMM della struttura e il secondo quelli degli argomenti successivi.'); },
    costruisci(p) {
      const el = SL.el, U = SL.unita265, c = U.conto(p), T = c.T, passi = [], EX = p.x === 'si';
      const st = { gp: { RDI: 'formato' }, xmm: {}, pila: null, al: null };
      const quadro = (o) => {
        const els = [el.box('ch', 20, 0, 820, 50, 'la chiamata', 'funzione(formato, s' + (EX ? ', d)' : ')'), o.fase === 0 ? 'att' : '', { cls: 'stretta' }),
          el.box('str', 20, 62, 330, 62, 'la struttura s · ' + T.dim + ' byte', T.breve, o.fase === 1 ? 'att' : 'on', { cls: 'stretta' }),
          el.nota('n1', 20, 138, 'Registri generali', 'mono'), el.nota('n2', 450, 138, 'Registri XMM', 'mono')];
        T.pezzi.forEach((t, k) => els.push(el.box('pz' + k, 362 + k * (T.pezzi.length > 2 ? 96 : 240), 62, T.pezzi.length > 2 ? 90 : 232, 62, 'blocco ' + (k + 1), t, o.fase === 2 ? 'att' : o.fase > 2 ? 'on' : '', { cls: 'stretta' })));
        ['RDI', 'RSI', 'RDX'].forEach((r, k) => els.push(el.box('g' + k, 20 + k * 140, 162, 130, 58, r, st.gp[r] || '·', (o.nuovi || []).includes(r) ? 'att' : st.gp[r] ? 'on' : '', { cls: 'stretta' })));
        ['XMM0', 'XMM1', 'XMM2'].forEach((r, k) => els.push(el.box('x' + k, 450 + k * 132, 162, 124, 58, r, st.xmm[r] || '·', (o.nuovi || []).includes(r) ? 'att' : st.xmm[r] ? 'on' : '', { cls: 'stretta' })));
        els.push(el.box('pl', 20, 234, 410, 58, 'argomenti sulla pila', st.pila || (o.fase < 2 ? '·' : 'nessuno'), (o.nuovi || []).includes('pila') ? 'att' : st.pila ? 'on' : '', { cls: 'stretta' }),
          el.box('al', 450, 234, 390, 58, 'AL · minimo ammesso', st.al == null ? '·' : String(st.al), o.fase === 4 ? 'att' : '', { cls: 'stretta' }),
          el.box('rg', 20, 306, 820, 58, 'regola applicata', o.regola || '·', o.regola ? 'on' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = () => [['Struttura', T.dim + ' byte', 'a'], ['Registri XMM impiegati', String(Object.keys(st.xmm).length)], ['AL', st.al == null ? '·' : String(st.al), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ fase: 0, nuovi: ['RDI'] }, 0, 'Il primo argomento', 'Il puntatore alla stringa di formato usa RDI, il primo registro generale. Segue la struttura s, passata per valore' + (EX ? ', poi un altro argomento d di tipo double.' : '.'),
        { chiedi: { d: 'La struttura ' + T.breve + ' occupa ' + T.dim + ' byte. I membri hanno allineamento naturale e i registri necessari per i tipi piccoli sono liberi. Dove passa la struttura?', o: ['Nei registri', 'Sulla pila'], g: T.mem ? 1 : 0, no: T.mem ? 'I cinque blocchi della struttura con il vettore di caratteri passano insieme in memoria.' : 'I due membri allineati occupano ciascuno un blocco di otto byte. Per entrambi è disponibile un registro della serie richiesta.' } });
      P({ fase: 1, regola: T.mem ? 'cinque blocchi da otto byte sulla pila' : 'due blocchi allineati con registri disponibili' }, 1, T.mem ? 'Cinque blocchi' : 'Due blocchi', 'La struttura `' + T.nome + '` occupa ' + T.dim + ' byte. ' + (T.mem ? 'Il double occupa il primo blocco e il vettore di caratteri i quattro successivi. Tutti e cinque passano in memoria.' : 'Ciascuno dei due membri occupa un blocco di otto byte. Per ogni blocco il tipo determina la serie di registri da usare.'), { calc: T.dim + ' ÷ 8 = ' + T.pezzi.length });
      if (T.mem) st.pila = 'la struttura s, 40 byte';
      else { let ig = 0, ix = 0; T.classi.forEach((cl, k) => { if (cl === 'int') st.gp[c.gpS[ig++]] = T.pezzi[k]; else st.xmm[c.xmmS[ix++]] = T.pezzi[k]; }); }
      P({ fase: 2, nuovi: T.mem ? ['pila'] : c.gpS.concat(c.xmmS), regola: T.mem ? 'l’intera struttura è in memoria' : 'blocco intero: registro generale · blocco in virgola mobile: registro XMM' }, 2, T.mem ? 'Una copia sulla pila' : 'Un registro per ogni blocco', (T.mem ? 'Il chiamante copia sulla pila i 40 byte della struttura, compreso il double x. Per questa struttura il conteggio dei registri XMM resta a zero.'
        : T.classi.map((cl, k) => 'Il ' + (k ? 'secondo' : 'primo') + ' blocco, `' + T.pezzi[k] + '`, ' + (cl === 'int' ? 'contiene un intero e riceve il primo registro generale libero, ' : 'contiene un numero in virgola mobile e riceve il primo registro XMM libero, ') + c.sedi[k] + '.').join(' ') + (c.gpS.length ? ' RDI era già occupato dal formato.' : ' I registri generali, dopo RDI, restano liberi.')),
        EX ? { chiedi: { d: 'Alla struttura segue il double d. In quale registro sarà trasmesso?', o: ['XMM0', 'XMM1', 'XMM2'], g: ['XMM0', 'XMM1', 'XMM2'].indexOf(c.xmmD), no: 'Il double riceve il primo registro XMM ancora libero. ' + (c.xmmS.length ? 'La struttura usa ' + c.xmmS.join(' e ') + ', quindi il successivo è ' + c.xmmD + '.' : 'XMM0 è ancora libero.') } } : {});
      if (EX) {
        st.xmm[c.xmmD] = 'double d';
        P({ fase: 3, nuovi: [c.xmmD], regola: 'double aggiuntivo nel primo registro XMM libero' }, 3, 'Il double aggiuntivo', 'Il valore d passa in ' + c.xmmD + '. ' + (T.mem ? 'La struttura è sulla pila e ha lasciato libero XMM0.' : c.xmmS.length ? 'La struttura occupa già ' + c.xmmS.join(' e ') + '.' : 'I due long della struttura usano registri generali.'), { calc: 'd → ' + c.xmmD });
      } else {
        P({ fase: 3, regola: 'nessun altro argomento' }, 3, 'La struttura è l’ultimo argomento', c.xmmS.length ? 'Il conteggio comprende solo i registri assegnati alla struttura, ' + c.xmmS.join(' e ') + '.' : 'Né il puntatore al formato né la struttura richiedono un registro XMM.', { calc: 'registri XMM impiegati = ' + c.al });
      }
      st.al = c.al;
      P({ fase: 4, regola: c.al + ' ≤ AL ≤ 8' }, 4, 'Il minimo ammesso in AL', (c.al ? 'Gli argomenti usano ' + Object.keys(st.xmm).join(', ') + '.' : 'Nessun argomento usa un registro XMM.') + ' Il chiamante sceglie il minimo, ' + c.al + ', ed esegue `mov eax, ' + c.al + '` prima di CALL. Anche i valori superiori fino a 8 sarebbero ammessi.', { calc: 'AL minimo = ' + c.al, esito: ['AL minimo = ' + c.al, 'si'] });
      return { passi, esito: c.al };
    }
  },
  bilancio: {
    regola: [
      'Per gli argomenti scalari di tipo double, la sequenza da XMM0 a XMM7 è indipendente dai registri generali usati per interi e puntatori.',
      'La collocazione di una struttura dipende dalla classificazione dei suoi blocchi e dai registri disponibili. Nelle chiamate variadiche del laboratorio il minimo ammesso in AL è il numero di registri XMM assegnati.'
    ],
    errori: [
      ['Contare insieme le due serie di registri.', 'Dopo un intero in RDI, il primo double va in XMM0, e l’intero successivo in RSI.'],
      ['Assegnare un solo registro a una struttura di due long.', 'Se rimane un solo registro generale, la struttura deve passare per intero sulla pila.'],
      ['Calcolare AL contando i double degli argomenti.', 'È determinante il numero di registri XMM assegnati. Un double all’interno di una struttura collocata sulla pila ne lascia invariato il conteggio.']
    ],
    saFare: ['Assegnare i registri ad argomenti interi e in virgola mobile alternati.', 'Stabilire se una struttura è trasmessa nei registri o sulla pila.', 'Calcolare il minimo di AL per una chiamata variadica.'],
    esercizi: [
      { d: 'Un programma chiama `printf` con una stringa di formato, un intero e due numeri di tipo double. Qual è il valore minimo ammesso in AL al momento della chiamata?', segnaposto: 'Un numero', giuste: ['2', 'due'],
        ok: 'I due double sono trasmessi in XMM0 e XMM1. I registri XMM impiegati sono 2.',
        diagnosi: [
          { se: ['3'], msg: 'Tre è un limite superiore ammesso. Il minimo si ottiene contando i registri XMM usati dai due double.' },
          { se: ['4'], msg: 'Quattro è un limite superiore ammesso e coincide con il totale degli argomenti. Il puntatore e l’intero usano registri generali.' },
          { se: ['5', '6', '7', '8'], msg: 'Il valore è ammesso, ma è superiore al minimo. I due double occupano un registro XMM ciascuno.' },
          { se: ['0', '1'], msg: 'Ogni double occupa un registro XMM. La funzione ne riceve due.' }
        ],
        altro: 'I valori da 2 a 8 sono ammessi. La domanda richiede il più piccolo, pari al numero di registri XMM effettivamente usati.',
        indizi: ['Il formato è un indirizzo, ed è trasmesso in RDI. L’intero è trasmesso in RSI.', 'I due double sono trasmessi in XMM0 e XMM1.', 'Il valore minimo di AL è il numero di registri XMM impiegati.'],
        svolgimento: ['Formato: RDI. Intero: RSI.', 'Primo double: XMM0. Secondo double: XMM1.', 'Registri XMM impiegati: 2. Quindi il minimo di AL vale 2.'] },
      { d: 'Una funzione riceve, nell’ordine, un long, un double e un altro long. In quali registri sono ricevuti?', guida: 'Si scelga la risposta.', o: [
        { t: 'RDI, XMM0, RSI', ok: true, fb: 'Le due serie sono indipendenti. Gli interi ricevono RDI e RSI, il double riceve il primo registro XMM.' },
        { t: 'RDI, XMM1, RDX', fb: 'In tal modo le posizioni sarebbero contate insieme. Ogni serie ha il proprio conteggio: il primo double va in XMM0, il secondo intero in RSI.' },
        { t: 'RDI, RSI, RDX', fb: 'I registri generali contengono interi e indirizzi. Un double è trasmesso in un registro XMM.' }] }
    ]
  }
});
/* Le quattro strutture dell'esperimento e la loro sistemazione secondo la convenzione. */
SL.unita265 = (() => {
  const TIPI = {
    dd: { nome: 'struct { double x; double y; }', breve: 'double x · double y', dim: 16, pezzi: ['double x', 'double y'], classi: ['sse', 'sse'] },
    ll: { nome: 'struct { long a; long b; }', breve: 'long a · long b', dim: 16, pezzi: ['long a', 'long b'], classi: ['int', 'int'] },
    ld: { nome: 'struct { long a; double x; }', breve: 'long a · double x', dim: 16, pezzi: ['long a', 'double x'], classi: ['int', 'sse'] },
    big: { nome: 'struct { double x; char s[32]; }', breve: 'double x · char s[32]', dim: 40, pezzi: ['x', 's[0…7]', 's[8…15]', 's[16…23]', 's[24…31]'], classi: [], mem: true }
  };
  const conto = (p) => {
    const T = TIPI[p.t], GP = ['RSI', 'RDX'], XM = ['XMM0', 'XMM1', 'XMM2'], gpS = [], xmmS = [], sedi = [];
    if (!T.mem) T.classi.forEach((cl) => { if (cl === 'int') { gpS.push(GP[gpS.length]); sedi.push(gpS[gpS.length - 1]); } else { xmmS.push(XM[xmmS.length]); sedi.push(xmmS[xmmS.length - 1]); } });
    const xmmD = p.x === 'si' ? XM[xmmS.length] : null;
    return { T, gpS, xmmS, sedi, xmmD, al: xmmS.length + (xmmD ? 1 : 0) };
  };
  return { TIPI, conto };
})();
