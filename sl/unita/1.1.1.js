'use strict';
SL.registra('1.1.1', {
  titolo: 'Un programma, diversi livelli',
  obiettivo: 'Obiettivo: descrivere il tragitto di una riga di testo dal programma che la produce fino alla destinazione e contare i valori trasmessi.',
  concetti: [['terminale', 'Programma'], ['pila', 'Libreria'], ['gate', 'Sistema operativo'], ['char', 'Codice']],
  filigrana: ['terminale', 'char', 'gate'],
  richiami: {
    carte: [
      { sim: 'operation', da: 'Dall’unità 0.2', t: 'Programma e istruzioni', d: 'Un programma specifica le istruzioni da eseguire sui dati.' },
      { sim: 'dispositivo', da: 'Dall’unità 0.1', t: 'I dispositivi di uscita', d: 'Un risultato è reso disponibile all’esterno attraverso un dispositivo di uscita, per esempio lo schermo.' },
      { sim: 'memory', da: 'Dall’unità 0.1', t: 'La memoria', d: 'Nella calcolatrice dell’unità 0.1, la memoria conserva sia gli addendi sia il risultato.' }
    ],
    domanda: { d: 'Prima di proseguire: da quale componente arriva all’esterno il risultato di un calcolo?', o: [
      { t: 'Dal processore', fb: 'Il processore calcola il risultato. Per mostrarlo occorre un dispositivo di uscita.' },
      { t: 'Da un dispositivo di uscita', ok: true, fb: 'Lo schermo, un altoparlante o una stampante sono dispositivi di uscita.' },
      { t: 'Dalla tastiera', fb: 'La tastiera è un dispositivo di ingresso. I risultati sono presentati da un dispositivo di uscita.' }
    ] }
  },
  idea: {
    titolo: 'I livelli attraversati da una riga di testo',
    termini: ['funzione', 'libreria', 'sistema operativo', 'codice', 'uscita standard', 'file'],
    testo: [
      'Il programma hello contiene la chiamata `puts("hello")`. Nella prima esecuzione la parola hello compare sullo schermo e il testo successivo comincia su una nuova riga. Come arriva la parola sullo schermo?',
      '`puts` è una [[funzione]], una parte di programma che si può richiamare per nome. Appartiene alla [[libreria]] standard del linguaggio C, che raccoglie funzioni di uso comune. Il programma indica il testo da scrivere e `puts` aggiunge il fine riga.',
      'Più programmi possono usare lo stesso schermo. Il [[sistema operativo]] ne coordina l’uso, come fa per la tastiera e il disco. Per scrivere la riga, la libreria si rivolge al sistema operativo.',
      'In memoria il testo ha già una rappresentazione numerica. Il [[codice]] di un carattere è il numero che una convenzione gli assegna. Nella parola hello, «h» ha codice 104 ed «e» ha codice 101. Per ciascuna delle cinque lettere basta trasmettere un valore. Nel sistema Unix dell’esempio, il fine riga vale 10.',
      { fig: 'celle', titolo: 'I valori trasmessi da puts("hello")', nota: 'Dopo i cinque valori della parola hello compare il 10 del fine riga.', celle: [
        { so: 'h', v: '104' }, { so: 'e', v: '101' }, { so: 'l', v: '108' }, { so: 'l', v: '108' }, { so: 'o', v: '111' }, { so: 'fine riga', v: '10', st: 'amb' }] },
      'Per alcune lettere servono più valori. Nella rappresentazione scelta per gli esempi, ogni casella contiene un valore da 0 a 255. La lettera «è» occupa due caselle consecutive, con i valori 195 e 168. L’unità 1.3.2 spiega come si ottiene questa coppia.',
      '`puts` scrive sull’[[uscita standard]], un canale che hello trova già aperto all’avvio. Se il canale porta allo schermo, si legge la riga. Chi avvia hello può anche collegarlo a un [[file]] su disco, dove la riga rimane disponibile per una lettura successiva.'
    ]
  },
  esperimento: {
    faremo: [
      'Nel modello la libreria invia la riga al sistema operativo con una sola richiesta di scrittura. In un programma reale può raccogliere più righe prima di inviarle o dividerne una fra più richieste.',
      'La previsione riguarda il numero di valori da trasmettere. Nel testo scelto, ogni lettera occupa una casella tranne «è», che ne occupa due. Il fine riga richiede una casella in più.'
    ],
    vedrai: [
      ['terminale', 'Il programma e la libreria', 'In alto. Il programma chiama `puts`, che legge il testo e aggiunge il fine riga.'],
      ['char', 'I valori da trasmettere', 'Al centro. La coppia 195 e 168 rappresenta un’unica lettera, «è».'],
      ['gate', 'Il sistema operativo', 'In basso a sinistra. Riceve la richiesta e invia la sequenza alla destinazione indicata a destra.']
    ]
  },
  lab: {
    titolo: 'Tragitto di una riga di testo',
    scena: { w: 860, h: 330 },
    atti: ['Preparazione', 'Lettura del testo e fine riga', 'La richiesta al sistema operativo', 'La consegna'],
    nota: 'La scena raggruppa i valori per carattere. Il fine riga ha un passo a sé.',
    controlli: [
      { id: 'parola', tipo: 'scelta', eti: 'Testo', opzioni: [['hello', 'hello'], ['Ciao', 'Ciao'], ['Aè', 'Aè']], valore: 'hello' },
      { id: 'dest', tipo: 'scelta', eti: 'Uscita standard collegata a', opzioni: [['schermo', 'Schermo'], ['file', 'File']], valore: 'schermo' }
    ],
    previsione: {
      domanda: (p) => 'Il programma chiama puts con il testo «' + p.parola + '». Quanti valori contiene la richiesta di scrittura, compreso il fine riga?',
      opzioni: () => [2, 3, 4, 5, 6, 7]
    },
    confronto: (pred, esito, p) => 'Previsione di ' + pred + ' valori. La richiesta ne contiene ' + esito + '. ' + (p.parola === 'Aè' ? 'Un valore per «A», due per «è» e uno per il fine riga danno 1 + 2 + 1 = 4.' : 'Alle ' + p.parola.length + ' lettere corrispondono altrettanti valori. Il fine riga ne aggiunge uno.'),
    costruisci(p) {
      const el = SL.el, passi = [], car = Array.from(p.parola);
      const codici = (c) => (c === 'è' ? [195, 168] : [c.charCodeAt(0)]);
      const fila = [];                                   // {c, v}
      const quadro = (o) => {
        o = o || {};
        const els = [
          el.linea('a', 230, 42, 290, 42, o.via === 'pl' ? 'on' : ''), el.linea('b', 390, 74, 390, 110, o.via === 'lf' ? 'on' : ''), el.linea('c', 150, 196, 150, 236, o.via === 'fs' ? 'on' : ''), el.linea('sd', 300, 276, 540, 276, o.via === 'sd' ? 'on' : ''),
          el.box('p', 20, 10, 210, 64, 'programma', 'puts("' + p.parola + '")', o.att === 'p' ? 'att' : '', { sim: 'terminale', riga: true }),
          el.box('l', 290, 10, 220, 64, 'libreria', o.lib || 'puts', o.att === 'l' ? 'att' : '', { sim: 'pila', riga: true }),
          el.nota('tf', 20, 104, 'VALORI DA TRASMETTERE', 'mono'),
          el.box('s', 20, 240, 280, 74, 'sistema operativo', o.so || 'in attesa', o.att === 's' ? 'att' : '', { sim: 'gate', riga: true }),
          el.box('d', 540, 240, 300, 74, p.dest === 'schermo' ? 'schermo' : 'file', o.arrivo || 'vuoto', o.att === 'd' ? 'on' : '', { sim: p.dest === 'schermo' ? 'terminale' : 'file', riga: true })
        ];
        for (let k = 0; k < 7; k++) els.push(el.cella('f' + k, 20 + k * 92, 148, 80, 50, fila[k] ? String(fila[k].v) : '', fila[k] ? (o.nuovi && o.nuovi.includes(k) ? 'att' : o.partiti ? 'on' : 'zero') : 'off', { piccola: true, so: fila[k] ? fila[k].c : '' }));
        return els;
      };
      const hud = (c) => [['Carattere', c == null ? '·' : c, 'a'], ['Valori in fila', fila.length, 'c'], ['Destinazione', p.dest]];
      passi.push({ atto: 0, titolo: 'Stato iniziale', hud: hud(), els: quadro(),
        testo: 'Il programma contiene l’istruzione che chiama `puts` con il testo «' + p.parola + '». La fila è ancora vuota. L’uscita standard è collegata ' + (p.dest === 'schermo' ? 'allo schermo.' : 'a un file.') });
      passi.push({ atto: 0, titolo: 'La chiamata a puts', hud: hud(), els: quadro({ att: 'l', via: 'pl', lib: 'puts: testo' }),
        testo: 'La funzione `puts` della libreria comincia a leggere i valori che rappresentano il testo in memoria.' });
      car.forEach((c) => {
        const v = codici(c), inizio = fila.length;
        v.forEach((x, j) => fila.push({ c: j === 0 ? c : '', v: x }));
        passi.push({ atto: 1, titolo: 'Il carattere «' + c + '»', calc: '«' + c + '» → ' + v.join(', '), hud: hud(c), els: quadro({ att: 'l', via: 'lf', lib: 'lettura di «' + c + '»', nuovi: v.map((x, j) => inizio + j) }),
          testo: v.length === 1 ? 'Per «' + c + '» si aggiunge alla fila il valore ' + v[0] + '.' : 'I due valori ' + v[0] + ' e ' + v[1] + ' rappresentano insieme la lettera «' + c + '». Entrano nella fila in questo ordine.' });
      });
      passi[passi.length - 1].chiedi = { d: 'La fila contiene tutti i valori del testo fornito a puts. È completa?', o: ['Sì, è completa', 'Manca ancora un valore'], g: 1, no: 'Dopo l’ultimo carattere del testo, puts aggiunge il fine riga.' };
      fila.push({ c: 'fine riga', v: 10 });
      passi.push({ atto: 1, titolo: 'Il fine riga', calc: 'fine riga → 10', hud: hud('fine riga'), els: quadro({ att: 'l', via: 'lf', lib: 'puts: fine riga', nuovi: [fila.length - 1] }),
        testo: 'Dopo l’ultimo carattere `puts` aggiunge il fine riga, di codice 10. La sequenza contiene ora ' + fila.length + ' valori.' });
      const n = fila.length;
      passi.push({ atto: 2, titolo: 'La richiesta di scrittura', calc: n + ' valori sul canale 1', hud: hud(), els: quadro({ att: 's', via: 'fs', so: 'richiesta di scrittura' }),
        testo: 'La libreria indica al sistema operativo il canale 1, che in Unix corrisponde all’uscita standard, i dati e il numero di valori da scrivere (' + n + ').',
        chiedi: { d: 'Da quale informazione il sistema operativo ricava la destinazione?', o: ['Dalle lettere del testo', 'Dal collegamento del canale 1'], g: 1, no: 'Chi avvia hello ha già predisposto il collegamento dell’uscita standard. Il testo può essere lo stesso per entrambe le destinazioni.' } });
      passi.push({ atto: 2, titolo: 'Collegamento del canale 1', calc: 'canale 1 → ' + p.dest, hud: hud(), els: quadro({ att: 's', so: 'canale 1 → ' + p.dest }),
        testo: 'Per questa esecuzione di hello il canale 1 è collegato ' + (p.dest === 'schermo' ? 'allo schermo.' : 'a un file.') });
      passi.push({ atto: 3, titolo: 'Trasmissione della riga', hud: hud(), els: quadro({ att: 's', via: 'sd', so: 'invio di ' + n + ' valori', partiti: true }),
        testo: 'Il sistema operativo trasmette i ' + n + ' valori alla destinazione, nell’ordine in cui compaiono nella sequenza.' });
      passi.push({ atto: 3, titolo: p.dest === 'schermo' ? 'La riga compare sullo schermo' : 'La riga è registrata nel file', calc: n + ' valori trasmessi', hud: hud(), els: quadro({ att: 'd', arrivo: p.parola + ' ⏎', partiti: true }),
        testo: (p.dest === 'schermo' ? 'Il programma che mostra il testo interpreta la sequenza e visualizza «' + p.parola + '».' + (p.parola === 'Aè' ? ' La coppia 195 e 168 produce una sola «è».' : '') + ' Il valore 10 indica la fine della riga.' : 'Il file conserva i ' + n + ' valori nello stesso ordine. Sullo schermo la riga non compare.') + ' Il simbolo ⏎ nella scena indica il fine riga.' });
      return { passi, esito: n };
    }
  },
  bilancio: {
    regola: [
      'Il programma chiama `puts`. La libreria aggiunge il fine riga al testo e chiede al sistema operativo di scrivere i dati sull’uscita standard.',
      'Il collegamento del canale determina la destinazione. Il numero di valori trasmessi dipende invece dal testo e dalla sua rappresentazione.'
    ],
    errori: [
      ['Omettere il fine riga.', 'Per hello si trasmettono i cinque valori delle lettere e il 10 del fine riga.'],
      ['Dare per scontata la scrittura sullo schermo.', 'Il programma scrive sulla propria uscita standard. Il collegamento di quel canale è noto al sistema operativo.'],
      ['Contare sempre un valore per lettera.', 'In «Aè» le lettere sono due. Prima del fine riga si trasmettono già tre valori, 65, 195 e 168.']
    ],
    saFare: ['Elencare i tre livelli attraversati da una riga di testo.', 'Contare i valori trasmessi da puts per scrivere una riga.', 'Spiegare perché lo stesso programma può scrivere sullo schermo o in un file.'],
    esercizi: [
      { d: 'Un programma chiama puts con il testo «Buongiorno». Quanti valori si trasmettono in tutto, compreso il fine riga?', segnaposto: 'Un numero', giuste: ['11'],
        ok: 'Per «Buongiorno» servono dieci valori, uno per lettera. Con il fine riga si arriva a undici.',
        diagnosi: [
          { se: ['10'], msg: 'Dieci è il numero delle lettere. Si aggiunga il fine riga che puts scrive dopo l’ultima.' },
          { se: ['12'], msg: 'Le dieci lettere occupano una casella ciascuna. Per il fine riga ne basta una.' },
          { se: ['1'], msg: 'La scena mostra una richiesta. Si contino i valori che contiene.' }
        ],
        altro: 'Il conto è diverso. Si contino le lettere della parola, una alla volta, e si aggiunga il fine riga.',
        indizi: ['In questa parola ogni lettera occupa una casella.', 'La parola Buongiorno ha dieci lettere.', 'Dopo l’ultima lettera puts aggiunge un valore.'],
        svolgimento: ['In «Buongiorno» le dieci lettere occupano dieci caselle.', 'Il fine riga occupa una casella.', 'In tutto si trasmettono 10 + 1 = 11 valori.'] },
      { d: 'L’uscita standard di hello viene collegata a un file invece che allo schermo. Che cosa occorre modificare in hello?', guida: 'Si indichi che cosa cambia.', o: [
        { t: 'La funzione chiamata', fb: 'Il programma chiama in ogni caso puts. Il collegamento del canale è stabilito all’esterno.' },
        { t: 'Nulla', ok: true, fb: 'Il programma scrive in ogni caso sulla propria uscita standard. Il collegamento di quel canale è stabilito da chi avvia il programma.' },
        { t: 'I valori che rappresentano il testo', fb: 'La sequenza resta la stessa. Il sistema operativo la invia a una destinazione diversa.' }] }
    ],
    sfida: ['lez01_01_layers_order', 'Livelli di astrazione e percorso dei dati']
  }
});
