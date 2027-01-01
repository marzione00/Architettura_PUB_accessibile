'use strict';
SL.registra('2.7.5', {
  titolo: 'Ottimizzazioni della pila e dettagli ABI',
  obiettivo: 'Obiettivo: calcolare lo spazio da riservare per i dati locali e per l’allineamento, distinguendolo dagli otto byte usati da CALL.',
  concetti: [['pila', 'Calcoli nei registri'], ['memory', 'La zona rossa'], ['bilancio', 'RSP multiplo di 16']],
  filigrana: ['pila', 'memory', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'pila', da: 'Dall’unità 2.6.2', t: 'CALL e lo spazio locale', d: 'CALL sottrae 8 a RSP per depositare l’indirizzo di ritorno. Una funzione riserva spazio sottraendo altri byte a RSP.' },
      { sim: 'memory', da: 'Dall’unità 2.3.4', t: 'Multipli richiesti', d: 'Alcuni dati devono cominciare a un indirizzo multiplo di un numero fissato. In esadecimale, i multipli di 16 terminano con la cifra 0.' },
      { sim: 'alu', da: 'Dall’unità 2.2.4', t: 'LEA per i calcoli', d: 'LEA calcola una somma e la scrive in un registro, senza accedere alla memoria e senza modificare i flag.' }
    ],
    domanda: { d: 'Prima di proseguire: quale di questi indirizzi è un multiplo di 16?', o: [
      { t: '0x9FE0', ok: true, fb: 'In esadecimale i multipli di 16 terminano con la cifra 0.' },
      { t: '0x9FF8', fb: 'L’ultima cifra è 8: l’indirizzo è un multiplo di 8, e diviso 16 dà resto 8.' },
      { t: '0x9FE4', fb: 'L’ultima cifra è 4: l’indirizzo è un multiplo di 4, e diviso 16 dà resto 4.' }
    ] }
  },
  idea: {
    titolo: 'Lo spazio effettivamente necessario',
    termini: ['funzione foglia', 'zona rossa', 'allineamento della pila'],
    testo: [
      'Il compilatore può indirizzare i dati locali tramite RSP oppure usare un riferimento fisso come RBP. La scelta dipende dal codice e dalle opzioni di compilazione. Anche quando RBP serve per altri calcoli, al ritorno deve avere il valore che aveva all’ingresso.',
      'Una [[funzione foglia]] non esegue altre chiamate. Può quindi sfruttare per tutta la sua esecuzione la [[zona rossa]] prevista dalla convenzione System V AMD64 nello spazio utente. Sono i 128 byte fra RSP − 128 e RSP − 1. La convenzione richiede che il codice eseguito in risposta a un segnale o a un’interruzione li preservi. La figura mostra le prime due celle immediatamente sotto la cima.',
      { fig: 'scena', w: 720, h: 150, titolo: 'La zona rossa di una funzione foglia', nota: 'RSP resta fisso sull’indirizzo di ritorno. I temporanei si trovano sotto, entro 128 byte.', els:
        SL.x86.pila('p', [{ a: 0x9FF8, txt: 'indirizzo di ritorno', nota: '[rsp]', st: 'on' }, { a: 0x9FF0, txt: 'temporaneo', nota: '[rsp - 8]', st: 'att' }, { a: 0x9FE8, txt: 'temporaneo', nota: '[rsp - 16]', st: 'att' }], { x: 60, y: 6, w: 260, rsp: 0x9FF8, descriviPila: true }) },
      'Anche una funzione che ne chiama altre può usare la zona rossa per dati che smettono di servirle prima della chiamata. CALL e la funzione chiamata possono riutilizzare quello spazio. Un dato ancora necessario al ritorno deve quindi rimanere altrove, per esempio in un registro preservato o nello spazio riservato sullo stack.',
      'Per l’[[allineamento della pila]] negli esempi di questa unità RSP deve essere multiplo di 16 subito prima di CALL. All’ingresso della funzione il resto è 8, perché CALL ha salvato un indirizzo di otto byte. Per la prossima chiamata conta la variazione complessiva di RSP, inclusi eventuali PUSH. Alcuni tipi di argomento possono richiedere un allineamento maggiore.',
      'Con RSP a 0x9FF8 e nessun registro da salvare, riservare 16 byte porta a 0x9FE8. Per avere 16 byte disponibili e una cima allineata prima della prossima CALL, la funzione può sottrarre 24 e arrivare a 0x9FE0.'
    ]
  },
  esperimento: {
    faremo: [
      'Tre funzioni entrano con RSP a 0x9FF8. La prima usa solo registri per il calcolo. La seconda usa la zona rossa per un temporaneo. Alla terza il temporaneo serve anche dopo una chiamata.',
      'Il disegno distingue la dimensione del temporaneo dalla sua prima parola di otto byte, l’unica letta e scritta nel listato. Con un temporaneo di 16 byte nella terza funzione si vede anche lo spazio richiesto dall’allineamento.'
    ],
    vedrai: [
      ['operation', 'Il listato', 'A sinistra: le istruzioni della funzione scelta.'],
      ['pila', 'La pila', 'Al centro: l’indirizzo di ritorno e le celle sottostanti.'],
      ['bilancio', 'RSP e il resto', 'In basso: il valore di RSP e il suo resto nella divisione per 16.']
    ]
  },
  lab: {
    titolo: 'Tre funzioni, tre impieghi della pila',
    scena: { w: 860, h: 384 },
    atti: ['All’ingresso', 'La memoria necessaria', 'La collocazione del temporaneo', 'La chiamata e la rilettura', 'Il ritorno'],
    controlli: [
      { id: 't', tipo: 'scelta', eti: 'Funzione', opzioni: [['uno', 'aggiunta di 1 all’argomento'], ['foglia', 'foglia con un temporaneo'], ['chiama', 'temporaneo conservato attraverso una chiamata']], valore: 'chiama' },
      { id: 'n', tipo: 'scelta', eti: 'Temporaneo', opzioni: [[8, '8 byte'], [16, '16 byte'], [24, '24 byte'], [40, '40 byte']], valore: 24 }
    ],
    nota: 'Si misura solo la riserva esplicita con SUB. Il modello non salva altri registri e usa dati allineati a otto byte. La dimensione scelta riguarda la seconda e la terza funzione.',
    previsione: {
      domanda: (p) => 'All’ingresso di una funzione RSP vale 0x9FF8. ' + SL.unita275.DESCR[p.t].replace('#n', p.n) + ' Quanti byte riserva al minimo con SUB, senza altri salvataggi e con allineamento a 16 prima delle chiamate?',
      opzioni: (p) => { const N = SL.unita275.riserva(p.n); return Array.from(new Set([0, p.n, N, p.n + 16])).sort((a, b) => a - b).map((v) => [v, v + ' byte']); }
    },
    confronto: (pred, esito, p) => 'Previsione ' + pred + ' byte. ' + (p.t === 'uno' ? 'Il calcolo usa solo registri, quindi la riserva è di 0 byte.' : p.t === 'foglia' ? 'I ' + p.n + ' byte rientrano nella zona rossa. La funzione può evitare SUB.' : 'Partendo da 0x9FF8, la riserva minima per ' + p.n + ' byte di dati è ' + esito + ' byte. RSP prima di CALL vale ' + SL.unita275.HA(0x9FF8 - esito) + '.'),
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita275, passi = [], T = p.t, n = p.n, N = U.riserva(n), HA = U.HA, mosso = T === 'chiama' ? N : 0;
      const LIS = T === 'uno' ? ['lea eax, [rdi + 1]', 'ret'] : T === 'foglia' ? ['mov [rsp - ' + n + '], rdi', 'mov rax, [rsp - ' + n + ']', 'ret'] : ['sub rsp, ' + N, 'mov [rsp], rdi', 'call altra', 'mov rax, [rsp]', 'add rsp, ' + N, 'ret'];
      const st = { rsp: 0x9FF8, temp: false, ris: false, chiamata: false, finita: false };
      const quadro = (o) => {
        const els = [el.nota('n1', 20, 0, 'Funzione', 'mono'), el.nota('n2', 300, 0, 'Pila', 'mono')];
        LIS.forEach((t, k) => els.push(el.box('i' + k, 20, 24 + k * 44, 250, 38, null, t, o.riga === k ? 'att' : o.riga > k ? 'on' : '', { cls: 'stretta' })));
        const righe = [{ a: 0xA000, txt: 'del chiamante' }, { a: 0x9FF8, txt: st.finita ? null : '0x401234', nota: st.finita ? null : 'ritorno esterno' }];
        const base = 0x9FF8 - (T === 'foglia' ? n : N);
        for (let j = 1; j <= 6; j++) {
          const a = 0x9FF8 - 8 * j, inTemp = st.temp && a >= base && a < base + n;
          const inRis = st.ris && j <= N / 8, rit2 = st.chiamata && a === st.rsp;
          righe.push({ a, txt: rit2 ? 'ritorno interno' : inTemp ? (a === base ? 'copia di RDI' : 'temporaneo') : inRis ? 'riservata' : null,
            nota: rit2 ? 'CALL interna' : inTemp ? (a === base ? 'primi 8 byte' : 'spazio non scritto') : inRis && a >= base + n ? 'per l’allineamento' : null,
            st: rit2 || (inTemp && o.cella && a === base) ? 'att' : null });
        }
        X.pila('s', righe, { x: 300, y: 24, w: 170, passo: 34, rsp: st.rsp, descriviPila: true }).forEach(e => els.push(e));
        if (el.testo) els[1].desc = false;
        els.push(el.box('b1', 20, 304, 250, 66, 'RSP', HA(st.rsp), o.rsp ? 'att' : 'on', { cls: 'stretta' }),
          el.box('b2', 290, 304, 270, 66, 'resto di RSP diviso 16', String(st.rsp % 16), o.resto ? 'att' : '', { cls: 'stretta' }),
          el.box('b3', 580, 304, 260, 66, 'riserva con SUB', (st.ris || o.fine ? mosso : 0) + ' byte', o.fine ? 'att' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (o) => [['RSP', HA(st.rsp), 'a'], ['Resto diviso 16', String(st.rsp % 16)], ['Riserva con SUB', (st.ris || o.fine ? mosso : 0) + ' byte', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o), els: quadro(o) }, extra));

      P({ resto: true }, 0, 'All’ingresso', 'Prima della chiamata RSP era a 0xA000. Dopo il salvataggio del ritorno vale 0x9FF8. Il resto della divisione per 16 è quindi 8.',
        { chiedi: { d: T === 'uno' ? 'Per aggiungere 1 all’argomento serve spazio locale in memoria?' : T === 'foglia' ? 'Per questo temporaneo di ' + n + ' byte nella zona rossa serve spostare RSP?' : 'Il temporaneo di ' + n + ' byte serve anche dopo la chiamata. Può restare nella zona rossa per tutto il tempo?', o: ['Sì', 'No'], g: 1, no: T === 'uno' ? 'LEA svolge il calcolo usando registri.' : T === 'foglia' ? 'Il temporaneo rientra nei 128 byte disponibili sotto RSP.' : 'La funzione chiamata può riutilizzare la memoria sotto la cima. Il valore deve restare disponibile anche dopo il ritorno.' } });
      const ritorno = riga => {
        st.finita = true; st.temp = false; st.rsp = 0xA000;
        P({ riga, fine: true }, 4, 'Il ritorno al chiamante', 'RET legge l’indirizzo 0x401234 dalla cella a 0x9FF8 e riporta RSP a 0xA000. ' +
          (mosso ? 'La funzione ha riservato ' + mosso + ' byte con SUB. Il salvataggio del ritorno interno ha usato altri otto byte solo durante la chiamata.' :
            T === 'foglia' ? 'La funzione ha usato la zona rossa senza riservare byte con SUB.' : 'Il calcolo non ha richiesto una riserva locale.'),
          { calc: 'riserva con SUB = ' + mosso + ' byte', esito: [mosso + ' byte', 'si'] });
      };
      if (T === 'uno') {
        P({ riga: 0 }, 1, 'Il calcolo nei registri', 'LEA calcola RDI + 1 e ne scrive i 32 bit bassi in EAX. Il risultato è letto come intero senza segno a 32 bit. RSP rimane invariato fino a RET.', { calc: 'EAX = (RDI + 1) modulo 2³²' });
        ritorno(1);
        return { passi, esito: 0 };
      }
      P({}, 1, 'Un temporaneo da conservare', 'Il temporaneo occupa ' + n + ' byte. ' + (T === 'foglia' ? 'La funzione li usa nella zona rossa perché nessuna chiamata ne interrompe il lavoro.' : 'La funzione lo rilegge al ritorno da un’altra funzione. Occorre spazio che rimanga disponibile anche durante la chiamata.'), { calc: 'temporaneo di ' + n + ' byte' });
      if (T === 'foglia') {
        st.temp = true;
        P({ riga: 0, cella: true }, 2, 'Sotto RSP', 'Il temporaneo comincia a ' + HA(0x9FF8 - n) + '. MOV vi scrive gli otto byte di RDI.' + (n > 8 ? ' Le altre celle del temporaneo restano disponibili per eventuali altri dati.' : ''), { calc: '0x9FF8 − ' + n + ' = ' + HA(0x9FF8 - n) });
        P({ riga: 1, cella: true }, 3, 'La rilettura', 'La seconda MOV legge gli stessi otto byte in RAX. Fra le due operazioni RSP è rimasto a 0x9FF8 e nessuna chiamata ha riutilizzato la zona rossa.', { calc: 'RAX = valore iniziale di RDI' });
        ritorno(2);
        return { passi, esito: 0 };
      }
      st.rsp = 0x9FF8 - N; st.ris = true;
      P({ riga: 0, rsp: true, resto: true }, 2, N === n ? 'La riserva' : 'Gli otto byte per l’allineamento', 'La funzione sottrae ' + N + ' a RSP, che scende a ' + HA(st.rsp) + '. ' + (N === n ? 'Sono esattamente i ' + n + ' byte necessari, sufficienti anche per l’allineamento: 8 + ' + n + ' = ' + (8 + n) + ' è un multiplo di 16.' : 'Per i dati bastano ' + n + ' byte. Riservando solo questi, RSP scenderebbe a ' + HA(0x9FF8 - n) + ', che diviso 16 dà resto 8. Con ' + N + ' si ottiene un multiplo di 16, come la convenzione richiede prima di una CALL. Gli 8 byte aggiuntivi restano inutilizzati.'),
        { calc: '0x9FF8 − ' + N + ' = ' + HA(st.rsp), chiedi: { d: 'Dopo aver scritto il primo dato la funzione eseguirà `call altra`. Dove sarà depositato l’indirizzo di ritorno di tale chiamata?', o: [HA(st.rsp - 8), HA(st.rsp), HA(st.rsp + 8)].sort(), g: [HA(st.rsp - 8), HA(st.rsp), HA(st.rsp + 8)].sort().indexOf(HA(st.rsp - 8)), no: 'CALL sottrae 8 a RSP e scrive nella nuova cima: ' + HA(st.rsp) + ' − 8 = ' + HA(st.rsp - 8) + '.' } });
      st.temp = true;
      P({ riga: 1, cella: true }, 2, 'Il primo dato del temporaneo', 'Il temporaneo comincia a ' + HA(st.rsp) + '. MOV vi scrive gli otto byte di RDI. Prima di CALL la cima è allineata e indica il primo byte di questo dato.', { calc: 'RSP = ' + HA(st.rsp) });
      st.chiamata = true; st.rsp -= 8;
      P({ riga: 2, rsp: true }, 3, 'All’ingresso di altra', 'La chiamata interna ha sottratto otto byte a RSP per l’indirizzo di ritorno. Il primo dato del temporaneo è rimasto a ' + HA(st.rsp + 8) + ', subito sopra la nuova cima.', { calc: HA(st.rsp + 8) + ' − 8 = ' + HA(st.rsp) });
      st.chiamata = false; st.rsp += 8;
      P({ riga: 3, cella: true }, 3, 'La rilettura dopo la chiamata', 'Al ritorno da altra, RSP è di nuovo a ' + HA(st.rsp) + '. MOV rilegge in RAX gli otto byte salvati prima della chiamata.', { calc: 'RAX = valore iniziale di RDI' });
      st.rsp += N; st.temp = false; st.ris = false;
      P({ riga: 4, rsp: true, fine: true }, 4, 'Il rilascio dello spazio locale', 'ADD restituisce i ' + N + ' byte riservati. In cima rimane l’indirizzo di ritorno al chiamante esterno.', { calc: HA(st.rsp - N) + ' + ' + N + ' = ' + HA(st.rsp) });
      ritorno(5);
      return { passi, esito: mosso };
    }
  },
  bilancio: {
    regola: [
      'La zona rossa di System V AMD64 offre 128 byte sotto RSP per dati temporanei che possono cessare di essere validi alla prima chiamata.',
      'Nel modello, subito prima di CALL, RSP è un multiplo di 16. Se il prologo usa solo SUB, la riserva deve coprire i dati e dare resto 8 nella divisione per 16.'
    ],
    errori: [
      ['Contare sulla zona rossa anche dopo una chiamata.', 'Il ritorno interno e il lavoro della funzione chiamata possono occupare lo spazio sotto la cima precedente.'],
      ['Trascurare l’allineamento richiesto alla chiamata.', 'Con RSP uguale a 0x9FF8 e 16 byte da conservare, la sottrazione di 16 porta a 0x9FE8, che diviso 16 dà resto 8. Ne vanno sottratti 24.'],
      ['Scambiare l’assenza di SUB per assenza di accessi alla pila.', 'Una funzione foglia può usare la zona rossa. Anche RET legge un indirizzo dalla pila ordinaria.']
    ],
    saFare: ['Riconoscere una funzione foglia e indicare dove può conservare i temporanei.', 'Calcolare la riserva che rispetta l’allineamento prima di una CALL.', 'Spiegare perché una funzione compilata può essere priva di una riserva esplicita.'],
    esercizi: [
      { d: 'All’ingresso di una funzione RSP vale 0x7FF8. La funzione deve conservare 32 byte in memoria attraverso una chiamata. Prima della CALL soltanto SUB modifica RSP. Qual è il minimo numero di byte da sottrarre a RSP affinché lo spazio sia sufficiente e RSP, prima della CALL, sia un multiplo di 16?', segnaposto: 'Un numero', giuste: ['40', 'quaranta'],
        ok: 'Con 32 byte RSP scenderebbe a 0x7FD8, che diviso 16 dà resto 8. Con 40 scende a 0x7FD0, un multiplo di 16.',
        diagnosi: [
          { se: ['32'], msg: 'I dati entrano, ma 0x7FF8 − 32 = 0x7FD8, che diviso 16 dà resto 8. La riserva, sommata agli 8 byte della CALL, deve dare un multiplo di 16.' },
          { se: ['48'], msg: 'Con 48 byte RSP scenderebbe a 0x7FC8, che diviso 16 dà resto 8. Il numero cercato è minore.' },
          { se: ['24'], msg: 'L’allineamento sarebbe rispettato, ma 24 byte sono insufficienti per conservarne 32.' }
        ],
        altro: 'Fra le riserve di almeno 32 byte serve la più piccola che, sommata a 8, dia un multiplo di 16.',
        indizi: ['All’ingresso RSP è un multiplo di 16 più 8.', 'La riserva più 8 deve essere un multiplo di 16: quindi 8, 24, 40, 56.', 'Il minimo di tali numeri che sia almeno 32.'],
        svolgimento: ['Riserve che rispettano l’allineamento: 8, 24, 40, 56.', 'Occorrono almeno 32 byte.', 'La minima adatta è 40: 0x7FF8 − 0x28 = 0x7FD0.'] },
      { d: 'Nello spazio utente di System V AMD64 una funzione usa otto byte in `[rsp - 16]` per un temporaneo. A quale condizione può affidarsi alla zona rossa?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il dato serve solo prima della prossima chiamata e RSP resta fermo durante il suo uso', ok: true, fb: 'Gli otto byte rientrano nella zona rossa. Anche una funzione che eseguirà altre chiamate può usarli fino a quel momento.' },
        { t: 'Il dato può rimanere lì durante qualunque chiamata', fb: 'La funzione chiamata può riutilizzare le celle che si trovavano sotto la cima.' },
        { t: 'La funzione deve prima sottrarre 128 a RSP', fb: 'I 128 byte della zona rossa si trovano già sotto la cima corrente. Per usarli come spazio temporaneo non occorre spostarla.' }] }
    ],
    sfida: ['cslez2_7_05_random_assembly_05', 'Allineamento, registri salvati e indirizzo di ritorno']
  }
});
SL.unita275 = {
  HA: a => '0x' + a.toString(16).toUpperCase(),
  // Il minimo N >= n con N + 8 divisibile per 16, anche per taglie non multiple di otto.
  riserva: n => 16 * Math.ceil((n + 8) / 16) - 8,
  DESCR: { uno: 'La funzione usa solo `lea eax, [rdi + 1]` e `ret`.', foglia: 'Una funzione foglia può usare la zona rossa di System V AMD64 per un temporaneo di #n byte.', chiama: 'Un temporaneo di #n byte deve restare in memoria durante una chiamata interna.' }
};
