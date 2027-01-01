'use strict';
SL.registra('1.1.4', {
  titolo: 'Nomi, file e shell',
  obiettivo: 'Obiettivo: seguire un percorso relativo da una directory data e riconoscere il primo nome che manca.',
  concetti: [['file', 'File'], ['folder', 'Directory'], ['puntatore', 'Percorso'], ['terminale', 'Shell']],
  filigrana: ['folder', 'file', 'terminale'],
  richiami: {
    carte: [
      { sim: 'riproduci', da: 'Dall’unità 1.1.3', t: 'Il file eseguibile', d: 'È l’ultimo file della catena di costruzione, il solo che può essere avviato.' },
      { sim: 'file', da: 'Dall’unità 1.1.1', t: 'Il file', d: 'Un file ordinario su disco conserva una sequenza di dati. L’uscita standard di hello può essere collegata a un file.' },
      { sim: 'gate', da: 'Dall’unità 1.1.1', t: 'Il sistema operativo', d: 'Gestisce le risorse condivise, come lo schermo e il disco, per conto di tutti i programmi.' }
    ],
    domanda: { d: 'Prima di proseguire: quale file della catena di costruzione può essere avviato?', o: [
      { t: 'Il sorgente', fb: 'Il sorgente di hello è testo C. Occorre tradurlo e collegarlo alla libreria.' },
      { t: 'Il file oggetto', fb: 'Il file hello.o contiene il riferimento a puts che il linker deve ancora risolvere.' },
      { t: 'Il file eseguibile', ok: true, fb: 'Il linker produce hello nel formato che il sistema operativo può caricare e avviare.' }
    ] }
  },
  idea: {
    titolo: 'Directory, percorsi e shell',
    termini: ['directory', 'percorso', 'directory corrente', 'shell'],
    testo: [
      'Ada e Bruno hanno ciascuno un file di nome `hello`. Il comando `./hello` avvia l’uno o l’altro secondo la directory da cui si dà il comando.',
      'Una [[directory]] associa nomi a file o ad altre directory. Nell’albero della figura si parte dalla radice, indicata con `/`. Per raggiungere il file di Ada si attraversano `home` e `ada` e si cerca `hello`. La sequenza `/home/ada/hello` è un [[percorso]] assoluto perché comincia dalla radice.',
      { fig: 'scena', w: 700, h: 324, titolo: 'Un piccolo albero di directory e file', nota: 'Nell’albero ci sono due file distinti chiamati hello, uno in /home/ada e uno in /home/bruno. Ada ha anche dati/voti.txt e Bruno ha note.txt. Il file hosts si trova in /etc.', els: [
        SL.el.linea('a', 350, 40, 220, 72), SL.el.linea('b', 350, 40, 540, 72), SL.el.linea('c', 220, 110, 120, 140), SL.el.linea('d', 220, 110, 340, 140), SL.el.linea('e', 540, 110, 540, 140),
        SL.el.linea('f', 120, 178, 60, 210), SL.el.linea('g', 120, 178, 190, 210), SL.el.linea('h', 340, 178, 305, 210), SL.el.linea('i', 340, 178, 430, 210), SL.el.linea('j', 60, 248, 60, 280),
        SL.el.box('r', 300, 4, 100, 36, null, '/', 'att'), SL.el.box('ho', 170, 72, 100, 38, null, 'home', 'att'), SL.el.box('et', 490, 72, 100, 38, null, 'etc', 'att'),
        SL.el.box('ad', 70, 140, 100, 38, null, 'ada', 'att'), SL.el.box('br', 290, 140, 100, 38, null, 'bruno', 'att'), SL.el.box('hs', 490, 140, 100, 38, null, 'hosts', 'on'),
        SL.el.box('da', 10, 210, 100, 38, null, 'dati', 'att'), SL.el.box('h1', 140, 210, 100, 38, null, 'hello', 'on'), SL.el.box('no', 250, 210, 110, 38, null, 'note.txt', 'on'), SL.el.box('h2', 380, 210, 100, 38, null, 'hello', 'on'),
        SL.el.box('vo', 5, 280, 110, 38, null, 'voti.txt', 'on')] },
      'Se manca la barra iniziale, il percorso è relativo. Il punto di partenza è la [[directory corrente]] del programma. Per esempio, da `/home/ada` il percorso `dati/voti.txt` conduce a `/home/ada/dati/voti.txt`. In questo albero maiuscole, minuscole e spazi distinguono i nomi.',
      'Il punto (`.`) indica la directory appena raggiunta e la coppia di punti (`..`) quella che la contiene. Alla radice entrambi i nomi lasciano invariata la posizione. Da `/home/ada`, seguendo `../bruno/note.txt` si risale a `/home`, si entra in `bruno` e si trova `note.txt`.',
      'La [[shell]] è il programma che interpreta i comandi. Con `./hello` chiede al sistema operativo di avviare il file `hello` della directory corrente. In `/home/ada` si avvia il programma di Ada, in `/home/bruno` quello di Bruno. In `/home/ada/dati` la ricerca fallisce perché lì manca `hello`.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgono la directory di partenza e un percorso relativo. La ricerca procede un nome alla volta e si arresta al primo nome assente.',
      'Nell’albero, sia `ada` sia `bruno` si trovano sotto `/home`. Le due directory contengono ciascuna un file `hello`. In `ada` si trova anche la directory `dati` con il file `voti.txt`, mentre in `bruno` si trova `note.txt`. Dalla radice si raggiunge anche `/etc/hosts`.'
    ],
    vedrai: [
      ['folder', 'L’albero', 'La radice e i suoi discendenti occupano cinque livelli. La voce «Posizione raggiunta» indica dove si trova la ricerca.'],
      ['puntatore', 'Il percorso', 'In alto, suddiviso nei suoi nomi. Il nome in esame è evidenziato.'],
      ['file', 'La destinazione', 'Il bilancio indica il percorso assoluto del file o il nome che ha interrotto la ricerca.']
    ]
  },
  lab: {
    titolo: 'Risoluzione di un percorso, un nome alla volta',
    scena: { w: 860, h: 384 },
    atti: ['Preparazione', 'I nomi del percorso', 'Bilancio'],
    nota: 'Il numero dei passi dipende dal percorso: due passi per ogni nome, la lettura e l’aggiornamento della posizione.',
    controlli: [
      { id: 'da', tipo: 'scelta', eti: 'Directory di partenza', opzioni: [['/home/ada', '/home/ada'], ['/home/bruno', '/home/bruno'], ['/home/ada/dati', '/home/ada/dati']], valore: '/home/ada' },
      { id: 'via', tipo: 'scelta', eti: 'Percorso', opzioni: [['./hello', './hello'], ['dati/voti.txt', 'dati/voti.txt'], ['../bruno/note.txt', '../bruno/note.txt'], ['../../etc/hosts', '../../etc/hosts'], ['../hello', '../hello']], valore: '../bruno/note.txt' }
    ],
    previsione: {
      domanda: (p) => 'La directory corrente è ' + p.da + '. Il percorso da risolvere è ' + p.via + '. Qual è la destinazione?',
      opzioni: () => ['/home/ada/hello', '/home/bruno/hello', '/home/ada/dati/voti.txt', '/home/bruno/note.txt', '/etc/hosts', 'nessun file']
    },
    confronto: (pred, esito) => 'Previsione: ' + pred + '. Esito: ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'Si controlli la directory raggiunta dopo ogni nome. Il punto lascia invariata la posizione e la coppia di punti fa risalire fino al livello superiore, se presente.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      // nodo: [nome, genitore, x, y, èDirectory]
      const N = { '/': ['/', null, 380, 60, 1], '/home': ['home', '/', 230, 130, 1], '/etc': ['etc', '/', 600, 130, 1], '/home/ada': ['ada', '/home', 120, 200, 1], '/home/bruno': ['bruno', '/home', 380, 200, 1], '/etc/hosts': ['hosts', '/etc', 600, 200, 0],
        '/home/ada/dati': ['dati', '/home/ada', 40, 270, 1], '/home/ada/hello': ['hello', '/home/ada', 180, 270, 0], '/home/bruno/note.txt': ['note.txt', '/home/bruno', 320, 270, 0], '/home/bruno/hello': ['hello', '/home/bruno', 460, 270, 0], '/home/ada/dati/voti.txt': ['voti.txt', '/home/ada/dati', 40, 330, 0] };
      const parti = p.via.split('/');
      let qui = p.da, fine = parti.length;
      const visti = new Set([p.da]);
      const quadro = (k) => {
        const els = [el.nota('tp', 20, 0, 'PERCORSO', 'mono')];
        parti.forEach((s, j) => els.push(el.box('p' + j, 120 + j * 130, 0, 118, 36, null, s, j === k ? (k === fine ? 'err' : 'att') : j < k ? 'on' : '')));
        Object.keys(N).forEach((id) => {
          const n = N[id];
          if (n[1]) els.push(el.linea('l' + id, N[n[1]][2] + 60, N[n[1]][3] + 40, n[2] + 60, n[3], visti.has(id) && visti.has(n[1]) ? 'att' : ''));
          els.push(el.box('n' + id, n[2], n[3], 120, 40, null, n[0], id === qui ? (n[4] ? 'att' : 'on') : n[4] ? '' : 'off', { sim: n[4] ? 'folder' : 'file', simL: 24, riga: true, cls: 'stretta' }));
        });
        return els;
      };
      const hud = (nome) => [['Nome in esame', nome == null ? '·' : nome, 'a'], ['Posizione raggiunta', qui, 'c']];
      passi.push({ atto: 0, titolo: 'Punto di partenza', hud: hud(), els: quadro(-1),
        testo: 'Il percorso ' + p.via + ' è relativo. La ricerca parte dalla directory corrente ' + p.da + '.' });
      for (let k = 0; k < fine; k++) {
        const s = parti[k];
        const tipo = s === '.' || (s === '..' && qui === '/') ? 0 : s === '..' ? 1 : 2;
        const meta = s === '.' ? qui : s === '..' ? (N[qui][1] || '/') : (qui === '/' ? '/' + s : qui + '/' + s);
        passi.push({ atto: 1, titolo: 'Il nome «' + s + '»', hud: hud(s), els: quadro(k),
          testo: 'La ricerca è arrivata a ' + qui + '. Il prossimo nome del percorso è «' + s + '».',
          chiedi: { d: 'Come si interpreta «' + s + '» in questa posizione?', o: ['Si resta nella directory raggiunta', 'Si risale di un livello', 'Si cerca «' + s + '» nella directory raggiunta'], g: tipo, no: 'Il punto lascia invariata la posizione. La coppia di punti fa risalire di un livello, salvo alla radice. Per gli altri nomi si consulta la directory raggiunta.' } });
        if (!N[meta]) {
          fine = k;
          passi.push({ atto: 1, titolo: 'Nome assente', calc: qui + ' non contiene «' + s + '»', esito: ['PERCORSO INTERROTTO', 'no'], hud: hud(s), els: quadro(k),
            testo: 'In ' + qui + ' manca «' + s + '».' + (k + 1 < parti.length ? ' La ricerca si ferma prima di esaminare il resto del percorso.' : ' La ricerca termina senza trovare il file.') });
        } else {
          const prima = qui; qui = meta; visti.add(qui);
          passi.push({ atto: 1, titolo: tipo === 0 ? 'Posizione invariata: ' + qui : tipo === 1 ? 'Risalita a ' + qui : 'Discesa in ' + qui, calc: prima + ' → ' + qui, hud: hud(s), els: quadro(k),
            testo: tipo === 0 ? 'Nessuna variazione: la posizione resta ' + qui + '.' : tipo === 1 ? 'La posizione risale di un livello, a ' + qui + '.' : (N[qui][4] ? 'Il nome indica una directory. La posizione scende in ' + qui + '.' : 'Il nome indica un file: è stato raggiunto ' + qui + '.') });
        }
      }
      const esito = fine === parti.length && !N[qui][4] ? qui : 'nessun file';
      passi.push({ atto: 2, titolo: esito === 'nessun file' ? 'Nessun file raggiunto' : 'Destinazione raggiunta', calc: p.da + ' + ' + p.via + ' → ' + esito, hud: hud(), els: quadro(fine),
        testo: esito === 'nessun file' ? 'La ricerca di ' + p.via + ' da ' + p.da + ' si interrompe in ' + qui + ' perché manca «' + parti[fine] + '».' : 'Da ' + p.da + ' il percorso ' + p.via + ' conduce a ' + esito + '. Il percorso assoluto parte dalla radice.' });
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'Un percorso assoluto comincia con una barra e parte dalla radice. Un percorso relativo parte dalla directory corrente.',
      'Si legge un nome alla volta. `.` indica la directory già raggiunta, `..` la sua directory superiore o la radice se ci si trova già lì. Se un nome manca, la ricerca si interrompe.'
    ],
    errori: [
      ['Trascurare il punto di partenza.', 'Per stabilire dove conduce un percorso relativo serve la directory corrente.'],
      ['Contare i punti separatamente.', 'Una coppia di punti indica un solo passaggio al livello superiore.'],
      ['Usare solo il nome finale.', 'Nell’esempio i due file hello si distinguono risalendo alle directory che li contengono.']
    ],
    saFare: ['Distinguere un percorso assoluto da uno relativo.', 'Risolvere un percorso che contiene i nomi punto e due punti.', 'Convertire un percorso relativo nel percorso assoluto corrispondente.'],
    esercizi: [
      { d: 'La directory corrente è `/home/ada/dati`. Si scriva il percorso assoluto equivalente a `../../bruno/note.txt`, senza `.` o `..` come componenti e con una sola barra tra i nomi.', letterale: true, segnaposto: '/…', eti: 'Il percorso assoluto', giuste: ['/home/bruno/note.txt'],
        ok: 'La prima coppia di punti conduce a /home/ada, la seconda a /home. Da qui si scende in bruno e si raggiunge note.txt.',
        diagnosi: [
          { se: ['/home/ada/bruno/note.txt'], msg: 'Per arrivare a /home/ada basta una risalita. Il percorso ne richiede due.' },
          { se: ['/bruno/note.txt'], msg: 'Da /home/ada/dati due risalite conducono a /home. Per arrivare alla radice ne servirebbe una terza.' },
          { se: ['/home/ada/dati/bruno/note.txt'], msg: 'Prima di cercare bruno occorre risalire di due livelli.' },
          { se: ['/home/ada/dati/../../bruno/note.txt'], msg: 'Il percorso è assoluto e raggiunge il file giusto. Per ottenere la forma richiesta occorre ancora risolvere le due coppie di punti.' },
          { se: ['home/bruno/note.txt'], msg: 'I nomi sono corretti. Un percorso assoluto comincia con la barra della radice.' }
        ],
        altro: 'Si controllino le due risalite e i nomi. Ogni lettera, compresa la distinzione tra maiuscole e minuscole, deve coincidere con quella dell’albero.',
        indizi: ['La prima coppia di punti conduce da /home/ada/dati a /home/ada.', 'La seconda coppia conduce a /home.', 'Da /home si scende in bruno, dove si trova note.txt.'],
        svolgimento: ['Si parte da /home/ada/dati.', 'Due risalite: /home/ada, poi /home.', 'Si scende in bruno e si raggiunge /home/bruno/note.txt.'] },
      { d: 'Nell’albero della figura si digita `./hello` una volta in /home/ada e una volta in /home/bruno. Che cosa indica nei due casi?', guida: 'Si scelga la risposta.', o: [
        { t: 'Lo stesso file', fb: 'Il punto indica la directory corrente, che nei due casi è diversa.' },
        { t: 'Due file diversi', ok: true, fb: 'Il percorso è relativo: nel primo caso indica /home/ada/hello, nel secondo /home/bruno/hello.' },
        { t: 'Nessun file', fb: 'In entrambe le directory dell’esempio esiste un file di nome hello.' }] }
    ],
    sfida: ['lez01_03_special_paths', 'Nomi e percorsi nel file system']
  }
});
