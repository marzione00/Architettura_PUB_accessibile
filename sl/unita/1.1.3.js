'use strict';
SL.registra('1.1.3', {
  titolo: 'Dal sorgente al file eseguibile',
  obiettivo: 'Obiettivo: elencare le quattro trasformazioni che conducono dal testo di un programma a un file eseguibile e indicare il prodotto di ciascuna.',
  concetti: [['file', 'Sorgente'], ['operation', 'Compilatore'], ['pila', 'Libreria'], ['riproduci', 'Eseguibile']],
  filigrana: ['operation', 'file', 'pila'],
  richiami: {
    carte: [
      { sim: 'operation', da: 'Dall’unità 0.2', t: 'Le istruzioni', d: 'Il processore esegue istruzioni elementari, una alla volta.' },
      { sim: 'pila', da: 'Dall’unità 1.1.1', t: 'Funzioni e libreria', d: 'Il programma hello chiama la funzione puts della libreria standard del C per scrivere una riga di testo.' }
    ],
    domanda: { d: 'Prima di proseguire: chi fornisce le istruzioni della funzione puts usata da hello?', o: [
      { t: 'L’autore di hello', fb: 'In hello compare la chiamata a puts. Le istruzioni della funzione si trovano nella libreria.' },
      { t: 'Gli autori della libreria', ok: true, fb: 'Altri programmi in C possono usare la stessa funzione chiamandola per nome.' },
      { t: 'Il processore', fb: 'Il processore esegue le istruzioni di puts, scritte dagli autori della libreria.' }
    ] }
  },
  idea: {
    titolo: 'Dal testo sorgente al codice macchina',
    termini: ['sorgente', 'compilatore', 'linguaggio assembly', 'codice macchina', 'file oggetto', 'linker', 'file eseguibile'],
    testo: [
      'Il file `hello.c` contiene il [[sorgente]], il testo del programma scritto in C. Il processore esegue istruzioni in una forma diversa. Per seguire la traduzione, nel laboratorio si conserva il risultato di ciascuna delle quattro tappe in un file distinto.',
      'Il preprocessore esegue la direttiva `#include <stdio.h>`. Il testo che ne risulta, `hello.i`, contiene la dichiarazione di `puts`, che specifica come si può chiamare la funzione. Il [[compilatore]] traduce il testo C in [[linguaggio assembly]], dove le istruzioni del processore hanno nomi leggibili. Il risultato è `hello.s`.',
      'L’assemblatore traduce queste istruzioni in [[codice macchina]] e produce il [[file oggetto]] `hello.o`. Qui è già presente l’istruzione di chiamata. Il file indica anche che il nome `puts` si riferisce a una funzione definita altrove.',
      'Il [[linker]] cerca la definizione di `puts` nella libreria e produce il [[file eseguibile]] `hello`. Nel modello la funzione viene inclusa nell’eseguibile. Se si usa una libreria condivisa, parte del collegamento può invece avvenire all’avvio o durante l’esecuzione.',
      { fig: 'scena', w: 720, h: 150, titolo: 'La catena di costruzione di hello', nota: 'A partire da hello.c si ottengono, nell’ordine, hello.i, hello.s, hello.o e hello. Il linker usa anche la libreria.', els: [
        SL.el.box('f0', 10, 20, 120, 60, 'sorgente', 'hello.c', 'on'), SL.el.box('f1', 155, 20, 120, 60, 'preparato', 'hello.i', ''), SL.el.box('f2', 300, 20, 120, 60, 'assembly', 'hello.s', ''), SL.el.box('f3', 445, 20, 120, 60, 'oggetto', 'hello.o', ''), SL.el.box('f4', 590, 20, 120, 60, 'eseguibile', 'hello', 'att'),
        SL.el.linea('a', 130, 50, 155, 50), SL.el.linea('b', 275, 50, 300, 50), SL.el.linea('c', 420, 50, 445, 50), SL.el.linea('d', 565, 50, 590, 50),
        SL.el.nota('n1', 96, 96, 'preprocessore', 'mono'), SL.el.nota('n2', 238, 116, 'compilatore', 'mono'), SL.el.nota('n3', 380, 96, 'assemblatore', 'mono'), SL.el.nota('n4', 548, 116, 'linker', 'mono')] },
      'Un messaggio di errore indica dove il problema è emerso. Per esempio, il compilatore segnala una parentesi mancante nella chiamata a `puts`. Se una funzione è dichiarata ma manca la sua definizione, le prime tre tappe possono riuscire. Quando il linker segnala un riferimento non definito, conviene controllare sia il nome usato nel sorgente sia i file e le librerie forniti al linker.'
    ]
  },
  esperimento: {
    faremo: [
      'All’inizio è presente soltanto `hello.c`. Ogni tappa mostra il file in ingresso, lo strumento che lo elabora e il risultato.',
      'Si può completare la costruzione, fermarsi dopo la compilazione o tentare il collegamento senza la libreria. La dichiarazione di `puts` è disponibile in tutti e tre i casi.'
    ],
    vedrai: [
      ['file', 'I cinque file', 'In alto. Sono evidenziati via via che vengono prodotti.'],
      ['operation', 'I quattro strumenti', 'Al centro. Il numero della tappa e il nome dello strumento compaiono anche sopra la scena.'],
      ['pila', 'La libreria', 'In basso a destra. È richiesta soltanto dall’ultima tappa.']
    ]
  },
  lab: {
    titolo: 'La catena di costruzione',
    scena: { w: 860, h: 320 },
    atti: ['Preparazione', 'Dal testo all’assembly', 'Dall’assembly all’eseguibile', 'Bilancio'],
    nota: 'Un arresto dopo la compilazione è una scelta. Se manca la libreria, il collegamento fallisce.',
    controlli: [{ id: 'caso', tipo: 'scelta', eti: 'Situazione', opzioni: [['completa', 'Catena completa'], ['fermata', 'Arresto dopo il compilatore'], ['manca', 'Libreria mancante']], valore: 'completa' }],
    previsione: {
      domanda: (p) => ({ completa: 'La catena viene eseguita per intero.', fermata: 'La catena viene arrestata subito dopo il compilatore.', manca: 'La dichiarazione di puts è disponibile. Al linker manca la libreria che contiene la funzione.' }[p.caso]) + ' Qual è l’ultimo file prodotto?',
      opzioni: () => ['hello.i', 'hello.s', 'hello.o', 'hello']
    },
    confronto: (pred, esito, p) => 'File previsto: ' + pred + '. Ultimo file prodotto: ' + esito + '. ' + ({ manca: 'Le prime tre tappe riescono. Senza la definizione di puts il linker non produce hello.', fermata: 'La costruzione si ferma dopo la seconda tappa, prima che intervenga l’assemblatore.', completa: 'Il linker trova puts nella libreria e produce l’eseguibile.' })[p.caso],
    costruisci(p) {
      const el = SL.el, passi = [];
      const FILE = [['hello.c', 'sorgente'], ['hello.i', 'C preparato'], ['hello.s', 'assembly'], ['hello.o', 'file oggetto'], ['hello', 'eseguibile']];
      const STR = [['preprocessore', 'Include il contenuto di stdio.h, che fornisce la dichiarazione di puts.'],
        ['compilatore', 'Traduce il testo in istruzioni per il processore, ancora espresse con nomi leggibili.'],
        ['assemblatore', 'Traduce le istruzioni in codice macchina e registra il riferimento esterno a puts.'],
        ['linker', 'Per collegare la chiamata in hello.o cerca la definizione di puts nella libreria.']];
      const fatto = [true, false, false, false, false];
      let ultimo = 'hello.c', errore = false;
      const X = (k) => 20 + k * 168;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('tf', 20, 0, 'I FILE', 'mono'), el.nota('ts', 20, 134, 'GLI STRUMENTI', 'mono')];
        FILE.forEach((f, k) => els.push(el.box('f' + k, X(k), 28, 148, 84, f[1], f[0], o.file === k ? 'att' : fatto[k] ? 'on' : 'off', { sim: 'file', simL: 28 })));
        STR.forEach((s, k) => els.push(el.box('s' + k, 104 + k * 168, 160, 148, 68, 'tappa ' + (k + 1), s[0], o.str === k ? (o.err ? 'err' : 'att') : 'off', { sim: 'operation', simL: 26 })));
        els.push(el.box('lib', 600, 246, 164, 68, 'libreria', p.caso === 'manca' ? 'assente' : 'contiene puts', o.lib ? (p.caso === 'manca' ? 'err' : 'att') : (p.caso === 'manca' ? 'off' : ''), { sim: 'pila', simL: 26 }));
        if (o.pacco != null) els.push(el.pacco('pk', o.pacco[0], o.pacco[1], o.pacco[2], o.pacco[3]));
        return els;
      };
      const hud = (k) => [['Tappa', k == null ? '·' : (k + 1) + ' di 4', 'a'], ['Strumento', k == null ? '·' : STR[k][0]], ['Ultimo file', ultimo, 'c']];
      passi.push({ atto: 0, titolo: 'Il sorgente è pronto', hud: hud(), els: quadro({ file: 0 }),
        testo: 'Il file hello.c contiene il testo del programma. Gli altri quattro file devono ancora essere prodotti.' });
      const tappe = p.caso === 'fermata' ? 2 : 4;
      for (let k = 0; k < tappe; k++) {
        const atto = k < 2 ? 1 : 2;
        passi.push({ atto, titolo: 'File in ingresso · ' + FILE[k][0], hud: hud(k), els: quadro({ file: k, str: k, pacco: [104 + k * 168 + 30, 120, FILE[k][0]] }),
          testo: 'La tappa ' + (k + 1) + ' parte da ' + FILE[k][0] + '.',
          chiedi: { d: 'Qual è il compito di questo strumento?', o: ['Includere il testo richiesto da hello.c', 'Tradurre il C in assembly', 'Produrre codice macchina nel file oggetto', 'Collegare il file oggetto alla libreria'], g: k, no: STR[k][1] } });
        if (k === 3) {
          passi.push({ atto, titolo: 'Il linker cerca puts', hud: hud(k), els: quadro({ str: k, lib: true, err: p.caso === 'manca' }),
            testo: p.caso === 'manca' ? 'Nel file oggetto la chiamata a puts è irrisolta. Il linker cerca il codice di puts nella libreria, che risulta indisponibile.' : 'Nel file oggetto la chiamata a puts è irrisolta. Il linker individua il codice di puts nella libreria.' });
          if (p.caso === 'manca') {
            errore = true;
            passi.push({ atto, titolo: 'Errore: riferimento non definito', calc: 'puts: nessun codice da collegare', esito: ['ERRORE DEL LINKER', 'no'], hud: hud(k), els: quadro({ str: k, lib: true, err: true }),
              testo: 'Il linker non trova la definizione di puts. Resta disponibile hello.o, prodotto dall’assemblatore.' });
            break;
          }
        }
        passi.push({ atto, titolo: 'Tappa ' + (k + 1) + ' · ' + STR[k][0], hud: hud(k), els: quadro({ str: k }),
          testo: STR[k][1] });
        fatto[k + 1] = true; ultimo = FILE[k + 1][0];
        passi.push({ atto, titolo: 'File prodotto · ' + FILE[k + 1][0], calc: FILE[k][0] + ' → ' + FILE[k + 1][0], hud: hud(k), els: quadro({ file: k + 1, pacco: [X(k + 1) + 20, 120, FILE[k + 1][0], 'att'] }),
          testo: 'Lo strumento ha prodotto ' + FILE[k + 1][0] + ', ' + ['il testo C con la dichiarazione di puts.', 'il programma in linguaggio assembly.', 'il file oggetto con il codice macchina e il riferimento a puts.', 'il file eseguibile, pronto per l’avvio.'][k] });
      }
      passi.push({ atto: 3, titolo: errore ? 'La catena si è interrotta' : p.caso === 'fermata' ? 'La catena si è arrestata come richiesto' : 'La catena è completa', calc: 'ultimo file: ' + ultimo, hud: hud(), els: quadro({ file: FILE.findIndex((f) => f[0] === ultimo) }),
        testo: errore ? 'L’ultimo file prodotto è hello.o. Per ottenere hello occorre ripetere il collegamento con la libreria che definisce puts.' : p.caso === 'fermata' ? 'L’ultimo file prodotto è hello.s. L’arresto a questo punto consente di leggere le istruzioni scelte dal compilatore per il programma.' : 'L’ultimo file prodotto è hello, il file eseguibile. Dei cinque file è il solo che il sistema operativo può caricare e avviare.' });
      return { passi, esito: ultimo };
    }
  },
  bilancio: {
    regola: [
      'Dal sorgente al file eseguibile si succedono quattro tappe: preparazione del testo, compilazione, conversione in codice macchina e collegamento con le librerie.',
      'Dei cinque file dell’esempio, solo `hello` è pronto per l’avvio. Il file `hello.o` contiene già codice macchina, ma richiede ancora il collegamento.'
    ],
    errori: [
      ['Confondere il comando con la singola tappa.', 'Un solo comando, come `gcc hello.c -o hello`, può avviare tutti gli strumenti. Il compilatore in senso stretto esegue la seconda tappa.'],
      ['Dedurre da un vecchio file oggetto che la compilazione è riuscita.', 'Si verifichi che il file risalga alla costruzione in esame.'],
      ['Attribuire ogni errore del linker a una libreria assente.', 'Anche un nome scritto diversamente nella chiamata e nella definizione può impedire il collegamento.']
    ],
    saFare: ['Elencare le quattro tappe e il file prodotto da ciascuna.', 'Riconoscere dal messaggio la tappa in cui viene segnalato un errore.', 'Spiegare la necessità del linker.'],
    esercizi: [
      { d: 'Dopo la produzione del file oggetto compare il messaggio «riferimento non definito a calcola». Quale strumento segnala il problema?', guida: 'Si scelga lo strumento.', o: [
        { t: 'Il compilatore', fb: 'Il compilatore può tradurre una chiamata se dispone della dichiarazione della funzione.' },
        { t: 'L’assemblatore', fb: 'L’assemblatore lascia irrisolte le chiamate a funzioni esterne, senza verificarne l’esistenza.' },
        { t: 'Il linker', ok: true, fb: 'Il linker cerca la definizione di calcola nei file oggetto e nelle librerie disponibili. Se manca, segnala il riferimento non definito.' }] },
      { d: 'Partendo da hello.c, quanti file nuovi produce la catena completa del laboratorio, compresi quelli intermedi?', segnaposto: 'Un numero', giuste: ['4'],
        ok: 'I file nuovi sono hello.i, hello.s, hello.o e hello.',
        diagnosi: [
          { se: ['5'], msg: 'I cinque file comprendono hello.c, già presente all’inizio.' },
          { se: ['1'], msg: 'L’eseguibile è uno solo. Nel conto rientrano anche i file intermedi.' },
          { se: ['3'], msg: 'Ne manca uno. Le tappe sono quattro, e ciascuna produce un file.' }
        ],
        altro: 'Il conto è diverso. Si elenchino le tappe e si scriva accanto a ciascuna il file che produce.',
        indizi: ['Le tappe sono quattro.', 'Ogni tappa produce esattamente un file.', 'Il sorgente esisteva già, e resta escluso dal conto.'],
        svolgimento: ['Preparazione: hello.i. Compilatore: hello.s.', 'Assemblatore: hello.o. Linker: hello.', 'I file nuovi sono quattro.'] }
    ],
    sfida: ['lez01_05_build_pipeline', 'Dal sorgente C al programma eseguibile']
  }
});
