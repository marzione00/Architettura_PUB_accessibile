'use strict';
SL.unita552 = (() => {
  // sequenze: ogni voce è [chi, operazione]
  const SEQ = {
    nessuna: [['A', 'legge'], ['B', 'legge'], ['A', 'scrive'], ['B', 'scrive']],
    scrittura: [['A', 'legge'], ['B', 'legge'], ['A', 'lock'], ['A', 'scrive'], ['A', 'unlock'], ['B', 'lock'], ['B', 'scrive'], ['B', 'unlock']],
    tutto: [['A', 'lock'], ['A', 'legge'], ['B', 'attende'], ['A', 'scrive'], ['A', 'unlock'], ['B', 'lock'], ['B', 'legge'], ['B', 'scrive'], ['B', 'unlock']]
  };
  const esegui = (p) => { let c = p.x, r = { A: null, B: null }, m = '', att = ''; const S = [{ c, ra: null, rb: null, m, att, op: null }]; SEQ[p.zona].forEach((e) => { const chi = e[0], op = e[1]; if (op === 'legge') r[chi] = c; else if (op === 'scrive') c = r[chi] + 1; else if (op === 'lock') { m = chi; att = ''; } else if (op === 'unlock') m = ''; else att = chi; S.push({ c, ra: r.A, rb: r.B, m, att, op: e }); }); return S; };
  const finale = (p) => { const S = esegui(p); return S[S.length - 1].c; };
  const scena = (pre, s, zona, o) => {
    const el = SL.el, w3 = (o.w - 2 * o.gap) / 3, chi = s.op ? s.op[0] : '', op = s.op ? s.op[1] : '';
    return [el.box(pre + 'a', o.x, o.y, w3, o.h, 'registro di A', s.ra == null ? '·' : String(s.ra), chi === 'A' && op === 'legge' ? 'att' : s.ra == null ? '' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + w3 + o.gap, o.y, w3, o.h, 'contatore · condiviso', String(s.c), op === 'scrive' ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + 2 * (w3 + o.gap), o.y, w3, o.h, 'registro di B', s.rb == null ? '·' : String(s.rb), chi === 'B' && op === 'legge' ? 'att' : s.rb == null ? '' : 'on', { cls: 'stretta' }),
      el.box(pre + 'o', o.x, o.y + o.h + 12, w3, o.h, 'operazione', s.op ? chi + ' · ' + op : '·', s.op ? (op === 'attende' ? 'err' : 'att') : '', { cls: 'stretta' }),
      el.box(pre + 'm', o.x + w3 + o.gap, o.y + o.h + 12, w3, o.h, 'mutex', zona === 'nessuna' ? 'non impiegato' : s.m ? 'di ' + s.m : 'libero', zona === 'nessuna' ? 'off' : s.m ? 'zero' : 'on', { cls: 'stretta' }),
      el.box(pre + 'w', o.x + 2 * (w3 + o.gap), o.y + o.h + 12, w3, o.h, 'in attesa del mutex', s.att || 'nessuno', s.att ? 'err' : '', { cls: 'stretta' })];
  };
  return { SEQ, esegui, finale, scena };
})();
SL.registra('5.5.2', {
  titolo: 'Scegliere i confini della sezione critica',
  obiettivo: 'Obiettivo: individuare gli accessi da proteggere con lo stesso mutex e spiegare perché due scritture consecutive possono perdere un incremento.',
  concetti: [['lucchetto', 'Un thread per volta nella zona protetta'], ['register', 'La lettura fa parte della decisione'], ['conflitto', 'Un confine errato non protegge']],
  filigrana: ['lucchetto', 'conflitto', 'register'],
  richiami: {
    carte: [
      { sim: 'conflitto', da: 'Dall’unità 5.5.1', t: 'L’aggiornamento perso', d: 'Quando entrambi i thread leggono prima di scrivere, ciascuno calcola il risultato a partire dallo stesso valore.' },
      { sim: 'lucchetto', da: 'Dall’unità 5.2.5', t: 'Il mutex', d: 'Se un thread possiede già il mutex, gli altri devono attenderne il rilascio per acquisirlo.' },
      { sim: 'thread', da: 'Dall’unità 5.4.1', t: 'La sincronizzazione', d: 'Un accordo sull’ordine degli accessi ai dati comuni.' }
    ],
    domanda: { d: 'Prima di proseguire: A e B aggiungono 1 al valore che leggono. Quale sequenza fa perdere un incremento?', o: [
      { t: 'A legge, B legge, A scrive, B scrive', ok: true, fb: 'B usa lo stesso valore di A e scrive lo stesso risultato.' },
      { t: 'A legge, A scrive, B legge, B scrive', fb: 'B legge il valore già aggiornato da A.' },
      { t: 'B legge, B scrive, A legge, A scrive', fb: 'A trova già nel contatore l’incremento di B.' }
    ] }
  },
  idea: {
    titolo: 'L’inizio e il termine della protezione',
    termini: ['sezione critica', 'mutua esclusione'],
    testo: [
      'Il contatore vale 10. A e B devono aggiungere 1 ciascuno. Per proteggere la scrittura, entrambi usano lo stesso mutex M. Con `lock(M)` un thread chiede di acquisirlo e attende se M è occupato. Con `unlock(M)` il thread che lo possiede lo rilascia. Il tratto di programma protetto è la [[sezione critica]]. La [[mutua esclusione]] garantisce che al massimo un thread alla volta si trovi nelle sezioni protette da M.',
      'A e B leggono entrambi 10 prima di chiedere il mutex. Il thread A acquisisce M, scrive 11 e rilascia M. Quando B acquisisce M, nel suo registro è rimasto 10 e la somma dà ancora 11.',
      { fig: 'scena', w: 720, h: 138, titolo: 'Il mutex protegge soltanto la scrittura', nota: 'B possiede il mutex. Ha letto 10 fuori dalla sezione critica e sta per scrivere 11 nella cella che contiene già 11.', els: SL.unita552.scena('g', SL.unita552.esegui({ x: 10, zona: 'scrittura' })[6], 'scrittura', { x: 10, y: 0, w: 700, gap: 12, h: 54 }) },
      'Se entrambi acquisiscono M prima di leggere e lo rilasciano dopo la scrittura, il secondo legge 11 e scrive 12. Il sistema può interrompere A mentre possiede M. B può eseguire altre istruzioni, ma per entrare nella sezione critica deve attendere che A rilasci M.',
      'Nell’esempio del conto corrente della dispensa, un accredito di 700 euro e un addebito di 200 su un saldo di 1000 devono lasciare 1500 euro. Se i due processi leggono entrambi 1000, l’ultima scrittura lascia 1700 oppure 800. Per ottenere 1500 in entrambi gli ordini, i processi possono proteggere lettura, calcolo e scrittura del saldo con lo stesso mutex condiviso fra processi. Se gli importi sono indipendenti dal saldo, i processi possono calcolarli prima di acquisire il mutex.'
    ]
  },
  esperimento: {
    faremo: [
      'Il laboratorio usa gli accessi indivisibili di 5.5.1. Si provino tre varianti dello stesso incremento. Nella prima manca il mutex, nella seconda protegge solo la scrittura e nella terza copre anche la lettura e il calcolo.',
      'Si individui la variante in cui B deve attendere prima di poter leggere il contatore.'
    ],
    vedrai: [
      ['register', 'Registri e contatore', 'I registri ai lati conservano i valori letti. Al centro si vede il contatore.'],
      ['lucchetto', 'Il mutex', 'La riga inferiore indica l’operazione, chi possiede il mutex e chi lo attende.']
    ]
  },
  lab: {
    titolo: 'Tre posizioni del confine',
    scena: { w: 860, h: 140 },
    atti: ['L’inizio', 'Le operazioni', 'L’esito'],
    controlli: [
      { id: 'zona', tipo: 'scelta', eti: 'Il mutex protegge', opzioni: [['nessuna', 'nulla'], ['scrittura', 'la sola scrittura'], ['tutto', 'l’intero incremento']], valore: 'scrittura' },
      { id: 'x', tipo: 'scelta', eti: 'Valore iniziale', opzioni: [[10, '10'], [25, '25']], valore: 10 }
    ],
    nota: 'Ogni traccia mostra il valore finale minimo per la protezione scelta. Il calcolo della somma è incluso nel passo di scrittura.',
    previsione: {
      domanda: (p) => 'Il contatore vale ' + p.x + ', e due thread lo incrementano una volta ciascuno. ' + (p.zona === 'nessuna' ? 'Nessun mutex protegge l’incremento.' : p.zona === 'scrittura' ? 'Ogni thread legge fuori dalla sezione critica e protegge solo la scrittura con lo stesso mutex.' : 'Entrambi usano lo stesso mutex dalla lettura fino alla scrittura.') + ' Qual è il minimo valore finale possibile?',
      opzioni: (p) => [[p.x, String(p.x)], [p.x + 1, String(p.x + 1)], [p.x + 2, String(p.x + 2)]]
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + '. Nel caso peggiore il contatore vale ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.zona === 'tutto' ? 'Con la lettura sotto mutex, il secondo thread legge soltanto dopo la scrittura del primo.' : p.zona === 'scrittura' ? 'A e B hanno letto lo stesso valore prima di acquisire il mutex.' : 'Senza protezione, i due thread possono leggere il medesimo valore.'),
    costruisci(p) {
      const U = SL.unita552, S = U.esegui(p), passi = [], fin = S[S.length - 1].c, perso = fin === p.x + 1;
      const P = (k, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Contatore', String(S[k].c), 'a'], ['Mutex', p.zona === 'nessuna' ? 'non impiegato' : S[k].m ? 'di ' + S[k].m : 'libero'], ['Letti', (S[k].ra == null ? '·' : S[k].ra) + ' e ' + (S[k].rb == null ? '·' : S[k].rb), 'c']], els: U.scena('q', S[k], p.zona, { x: 20, y: 0, w: 820, gap: 14, h: 56 }) }, extra));
      const D = (s, prec) => { const chi = s.op[0], op = s.op[1], altro = chi === 'A' ? 'B' : 'A', reg = chi === 'A' ? s.ra : s.rb; return op === 'legge' ? chi + ' copia il contatore nel proprio registro: ' + reg + '.' + (prec.m === chi ? ' Finché possiede il mutex, l’altro thread deve attendere per accedere al contatore.' : p.zona === 'scrittura' ? ' La lettura avviene all’esterno del mutex.' : '') : op === 'scrive' ? chi + ' calcola ' + reg + ' + 1 e scrive ' + s.c + '.' : op === 'lock' ? chi + ' acquisisce il mutex, che era libero.' : op === 'unlock' ? chi + ' rilascia il mutex.' : chi + ' attende il mutex che appartiene a ' + altro + '. La lettura avverrà dopo l’acquisizione.'; };

      P(0, 0, 'Due incrementi da eseguire', 'Il contatore vale ' + p.x + '. A e B devono incrementarlo una volta ciascuno: il risultato corretto è ' + (p.x + 2) + '. ' + (p.zona === 'nessuna' ? 'Il programma non impiega alcun mutex.' : p.zona === 'scrittura' ? 'Ciascuno legge prima di acquisire il mutex.' : 'Il programma acquisisce il mutex prima della lettura, e lo rilascia dopo la scrittura.'), {});
      for (let k = 1; k < S.length; k++) { const s = S[k], extra = { calc: s.op[0] + ': ' + s.op[1] };
        if (s.op[0] === 'B' && s.op[1] === 'legge') extra.chiedi = { d: 'Quale valore trova B nel contatore?', o: [String(p.x), String(p.x + 1)], g: s.rb === p.x ? 0 : 1, no: s.rb === p.x ? 'A non ha ancora scritto.' : 'A ha già scritto ' + (p.x + 1) + ' e rilasciato il mutex.' };
        P(k, 1, s.op[0] + ' · ' + s.op[1], D(s, S[k - 1]), extra); }
      P(S.length - 1, 2, perso ? 'Un incremento perso' : 'Il risultato corretto', perso ? 'Il contatore vale ' + fin + ' al posto di ' + (p.x + 2) + '. ' + (p.zona === 'scrittura' ? 'Entrambi hanno letto prima di acquisire il mutex. La seconda scrittura ripete la prima.' : 'Entrambe le letture precedono la prima scrittura.') : 'Il contatore vale ' + fin + '. La sezione critica comprendeva la lettura: B ha potuto leggere soltanto dopo l’uscita di A, e ha operato sul valore aggiornato. Con questa protezione nessuna intercalazione può causare la perdita di un incremento.', { esito: [String(fin), perso ? 'no' : 'si'] });
      return { passi, esito: fin };
    }
  },
  bilancio: {
    regola: [
      'Per proteggere un incremento con il mutex, ogni thread deve tenerlo dalla lettura del contatore fino alla scrittura della somma.',
      'Chi accede al dato senza acquisire lo stesso mutex può interferire anche mentre un altro thread lo possiede.'
    ],
    errori: [
      ['Proteggere soltanto la scrittura.', 'Due thread possono leggere lo stesso valore e perdere un incremento.'],
      ['Rilasciare il mutex fra la lettura e la scrittura.', 'Un altro thread può modificare il contatore prima della scrittura.'],
      ['Estendere la sezione critica senza necessità.', 'Il lavoro indipendente dal dato può far attendere gli altri. Chi trattiene il mutex in attesa di un thread che deve acquisirlo può bloccare entrambi.']
    ],
    saFare: ['Individuare le operazioni che formano una sezione critica.', 'Prevedere l’esito di un incremento con confini diversi.', 'Spiegare per quale ragione la lettura va protetta.'],
    esercizi: [
      { d: 'Un contatore vale 50. Quattro thread lo incrementano una volta ciascuno, ciascuno con lo stesso mutex dalla lettura alla scrittura. Quanto vale il contatore al termine?', segnaposto: 'Un numero', giuste: ['54', 'cinquantaquattro'],
        ok: 'Con l’intero incremento protetto, ogni thread opera sul valore lasciato dal precedente: 50 + 4.',
        diagnosi: [
          { se: ['51', 'cinquantuno'], msg: 'Questo sarebbe l’esito se tutti leggessero 50. In questo caso la lettura è sotto mutex.' },
          { se: ['50', 'cinquanta'], msg: 'Ogni thread aggiunge 1 al contatore.' }
        ],
        altro: 'Si segua il contatore dopo ciascuno dei quattro rilasci. Ogni rilascio conclude un incremento.',
        indizi: ['Ogni incremento è una sezione critica completa.', 'Nessun aggiornamento è perso.', '50 + 4 = 54.'],
        svolgimento: ['Incrementi: 4.', 'Persi: 0.', 'Valore finale: 54.'] },
      { d: 'Un contatore vale 50. Quattro thread leggono la cella fuori dal mutex, poi ciascuno acquisisce lo stesso mutex, scrive il valore letto più 1 e lo rilascia. Qual è il minimo valore finale possibile?', segnaposto: 'Un numero', giuste: ['51', 'cinquantuno'],
        ok: 'Nel caso peggiore tutti leggono 50 prima di qualunque scrittura, e tutti scrivono 51.',
        diagnosi: [
          { se: ['54', 'cinquantaquattro'], msg: 'Questo è il caso migliore. La lettura all’esterno del mutex consente a tutti di leggere 50.' },
          { se: ['50', 'cinquanta'], msg: 'Tutti i valori letti sono almeno 50 e ogni scrittura aggiunge 1 al valore letto.' }
        ],
        altro: 'Si provi a disporre tutte le letture prima della prima scrittura. Il mutex lo permette.',
        indizi: ['Le letture non sono protette.', 'Possono avvenire tutte prima delle scritture: tutti leggono 50.', 'Tutti scrivono 51.'],
        svolgimento: ['Letture: 50, 50, 50, 50.', 'Scritture, in successione: 51, 51, 51, 51.', 'Valore finale: 51.'] },
      { d: 'Più thread operano sullo stesso conto con un mutex comune. Ciascuno deve verificare se un saldo è sufficiente e, in caso positivo, sottrarre una somma. Quali operazioni appartengono alla sezione critica?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il controllo e l’eventuale aggiornamento del saldo, insieme', ok: true, fb: 'Così un altro prelievo non può invalidare la verifica prima che sia registrato l’addebito.' },
        { t: 'Soltanto la sottrazione', fb: 'Un altro thread potrebbe ridurre il saldo fra il controllo e la sottrazione.' },
        { t: 'Soltanto il controllo', fb: 'La modifica resterebbe senza protezione.' }] }
    ],
    sfida: ['cslez5_5_02_semaphores', 'Proprietà di una sezione critica']
  }
});
