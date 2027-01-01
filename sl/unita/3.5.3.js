'use strict';
SL.registra('3.5.3', {
  titolo: 'Dipendenze fra le istruzioni',
  obiettivo: 'Obiettivo: individuare il dato che un’istruzione riceve da un’altra, verificare quando è disponibile e distinguere questo legame dalla scelta del percorso dopo un salto.',
  concetti: [['conflitto', 'Il valore da leggere'], ['pipeline', 'I cicli di lettura e scrittura'], ['bilancio', 'La scelta dopo un salto']],
  filigrana: ['conflitto', 'pipeline', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'tabella', da: 'Dall’unità 3.5.2', t: 'Il diagramma ideale', d: 'Ogni istruzione avanza di uno stadio per ciclo: F, D, E, M, W.' },
      { sim: 'cpu', da: 'Dall’unità 3.4.1', t: 'La regola della CPU a ciclo singolo', d: 'All’inizio di ogni istruzione la CPU sequenziale dispone dei risultati delle istruzioni precedenti.' },
      { sim: 'flag', da: 'Dall’unità 3.3.5', t: 'ZF fra sub e je', d: 'Nella CPU sequenziale `sub` calcola la differenza e aggiorna ZF al fronte di clock. Il successivo `je` usa ZF per ricavare Cnd.' }
    ],
    domanda: { d: 'I2 entra un ciclo dopo I1. Senza attese, quando I1 si trova nello stadio W, in quale stadio si trova I2?', o: [
      { t: 'Nello stadio M', ok: true, fb: 'I2 è entrata un ciclo dopo I1, e la segue a una posizione di distanza.' },
      { t: 'Nello stadio E', fb: 'I2 sarebbe in E se fosse entrata due cicli dopo I1.' },
      { t: 'Nello stadio W', fb: 'Uno stadio ospita una sola istruzione per ciclo.' }
    ] }
  },
  idea: {
    titolo: 'Dal valore prodotto al prossimo prelievo',
    termini: ['dipendenza dei dati', 'dipendenza del controllo'],
    testo: [
      'Con RAX = 7 e RBX = 4, la sequenza `mov rax, 50`, `add rbx, rax` deve lasciare 54 in RBX. Se la somma usasse ancora 7, si otterrebbe 11. Il diagramma mostra che cosa accadrebbe lasciando avanzare entrambe le istruzioni senza alcuna verifica.',
      'Il valore 50 passa dalla prima istruzione alla seconda. Questo legame è una [[dipendenza dei dati]] di tipo RAW (read after write). Nell’ordine del programma la lettura segue la scrittura. In una pipeline occorre verificare se il nuovo valore è disponibile quando serve.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Una dipendenza dei dati', nota: 'Senza attese, add leggerebbe RAX in D al ciclo 3. La scrittura di mov avviene in W alla fine del ciclo 5.', els:
        [SL.el.nota('asse', 20, 4, 'CICLO', 'mono'), ...SL.pipe.diagramma('g', [{ n: 'mov rax, 50', da: 1, s: ['F', 'D', 'E', 'M', 'W'], err: [5] }, { n: 'add rbx, rax', da: 2, s: ['F', 'D', 'E', 'M', 'W'], err: [3] }], { x: 170, y: 4, passo: 72, cicli: 6, py: 40, h: 30 })] },
      'Nel modello del corso la somma deve leggere il registro aggiornato. Se la scrittura avviene alla fine del ciclo 5, il primo ciclo utile per la lettura è il 6. Per spostare D dal ciclo 3 al 6 si possono inserire tre istruzioni `nop`. Ciascuna occupa un posto nella sequenza e lascia invariati i dati. Il capitolo 3.6 riprende il calcolo.',
      'Anche un indirizzo può richiedere un risultato precedente. Se alla somma segue `mov 100(rbx), rdx`, la CPU deve usare il nuovo RBX come base. Con RBX = 54 e spostamento decimale 100, scrive il contenuto di RDX in memoria a partire dall’indirizzo 154.',
      'Nella coppia `sub rdx, rbx`, `je stop` il dato trasmesso è il flag ZF. Se la differenza è zero, ZF vale 1 e il salto porta a `stop`. Negli altri casi si prosegue in sequenza. L’esecuzione di un’istruzione che il salto può scavalcare ha una [[dipendenza del controllo]] da `je`.',
      'Una CPU può aspettare la decisione oppure prevedere il percorso e iniziare il prelievo. Se la previsione è errata, la CPU deve scartare il lavoro sul percorso sbagliato prima che alteri lo stato del programma. Il costo in cicli dipende da come la macchina gestisce il vincolo.'
    ]
  },
  esperimento: {
    faremo: [
      'Per la coppia `mov` e `add` si confrontano due sorgenti della somma, RAX e RCX. Il diagramma rappresenta i cicli prima di eventuali correzioni.',
      'La coppia `sub` e `je` è osservata due volte. Prima si segue ZF, poi si determina quando può riprendere il prelievo se la CPU attende la decisione.'
    ],
    vedrai: [
      ['tabella', 'Il diagramma', 'Ogni riga segue un’istruzione. Le colonne indicano i cicli senza attese fra le due istruzioni.'],
      ['conflitto', 'Il dato o l’indirizzo', 'I due riquadri indicano quale informazione serve e quando diventa disponibile.'],
      ['bilancio', 'La conseguenza', 'Il riquadro finale indica se occorre rinviare la lettura o il prelievo.']
    ]
  },
  lab: {
    titolo: 'Tre coppie e quattro confronti',
    scena: { w: 860, h: 312 },
    atti: ['Il programma', 'Il dato richiesto', 'La disponibilità', 'La conseguenza'],
    controlli: [
      { id: 'h', tipo: 'scelta', eti: 'Confronto', opzioni: [['dati', 'mov e add con RAX'], ['no', 'mov e add con RCX'], ['flag', 'Da sub a je'], ['salto', 'Dopo je']], valore: 'dati' }
    ],
    nota: 'Il banco dei registri rende disponibile in D dal ciclo successivo il valore scritto in W. ZF ha un percorso distinto. Il prelievo dopo il salto attende la decisione.',
    previsione: {
      domanda: (p) => SL.unita353.DOM[p.h],
      opzioni: () => [['dati', 'Una dipendenza dei dati'], ['controllo', 'Una dipendenza del controllo'], ['nessuna', 'Nessuna dipendenza']]
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'La previsione indicava ' + SL.unita353.NOME[pred] + '. ') + SL.unita353.PERCHE[p.h],
    costruisci(p) {
      const el = SL.el, U = SL.unita353, passi = [], S = U.SCENE[p.h];
      const quadro = (o) => {
        const els = [el.nota('t0', 20, 0, 'CICLO', 'mono')];
        SL.pipe.diagramma('d', S.righe(o.fase), { x: 190, y: 0, passo: 72, cicli: 6, py: 40, h: 30, fino: o.c, evid: o.evid }).forEach((e) => els.push(e));
        els.push(el.box('b1', 20, 140, 400, 92, 'informazione richiesta', o.fase >= 1 ? S.legge : '·', o.fase === 1 ? 'att' : o.fase > 1 ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 440, 140, 404, 92, 'quando è disponibile', o.fase >= 2 ? S.quando : '·', o.fase === 2 ? 'att' : o.fase > 2 ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 20, 244, 824, 56, 'conseguenza', o.fase >= 3 ? S.conseguenza : '·', o.fase >= 3 ? 'att' : '', { cls: 'stretta' }));
        return els;
      };
      const hud = (o) => [['Coppia', U.BREVE[p.h], 'a'], ['Ciclo', o.evid ? String(o.evid) : '·'], ['Legame', o.fase >= 3 ? U.NOME[S.esito] : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o), els: quadro(o) }, extra));

      P({ c: 2, fase: 0 }, 0, 'Il programma', S.t[0], { chiedi: S.chiedi });
      P({ c: 3, evid: 3, fase: 1 }, 1, S.titoli[0], S.t[1], { calc: S.calc[0] });
      P({ c: S.evid, evid: S.evid, fase: 2 }, 2, S.titoli[1], S.t[2], { calc: S.calc[1] });
      P({ c: 6, fase: 3 }, 3, S.fine, S.t[3], { calc: S.calc[2], esito: [U.NOME[S.esito], 'si'] });
      return { passi, esito: S.esito };
    }
  },
  bilancio: {
    regola: [
      'Una dipendenza RAW lega chi produce un valore a chi lo legge. Il confronto fra il ciclo di disponibilità e quello di uso stabilisce se occorre attendere.',
      'Fra `sub` e `je` il valore trasmesso è ZF. Il controllo riguarda invece le istruzioni che vengono eseguite solo per uno dei due esiti di `je`.'
    ],
    errori: [
      ['Supporre che due istruzioni vicine debbano sempre attendersi.', 'Dopo `mov rax, 50`, la somma `add rbx, rcx` usa RBX e RCX. Può proseguire mentre la prima istruzione prepara RAX.'],
      ['Confondere la destinazione con un operando letto.', 'In `add rbx, rax` sono letti sia RBX sia RAX: la dipendenza si presenta se la prima istruzione scrive uno dei due.'],
      ['Cercare il dato di `je` fra i registri generali.', 'Il salto legge ZF. Nella coppia studiata `sub` aggiorna questo flag alla fine di E.']
    ],
    saFare: ['Riconoscere una dipendenza dei dati fra due istruzioni.', 'Riconoscere una dipendenza del controllo.', 'Indicare sul diagramma il ciclo in cui un registro è letto e quello in cui è scritto.'],
    esercizi: [
      { d: 'Nella sequenza `mov rax, 50`, `add rbx, rax`, `mov 100(rbx), rdx`, quale istruzione fornisce direttamente la base usata dalla terza?', guida: 'Si scelga la risposta.', o: [
        { t: 'La seconda, che scrive RBX', ok: true, fb: 'La terza impiega RBX come base dell’indirizzo, e RBX è calcolato dalla seconda.' },
        { t: 'La prima, che scrive RAX', fb: 'La terza legge RBX e RDX. RAX non compare fra i suoi operandi.' },
        { t: 'Nessuna delle due', fb: 'La terza legge RBX, che la seconda ha appena scritto.' }] },
      { d: 'Nel diagramma senza attese, la prima istruzione di una coppia scrive un registro nello stadio W al ciclo 5. La seconda lo legge nello stadio D al ciclo 3. Di quanti cicli la lettura precede la scrittura?', segnaposto: 'Un numero', giuste: ['2', 'due'],
        ok: 'La lettura avviene al ciclo 3, la scrittura al ciclo 5: 5 − 3 = 2 cicli prima.',
        diagnosi: [
          { se: ['3', 'tre'], msg: 'Per rendere sicura la lettura la si sposterebbe dal ciclo 3 al 6. La domanda confronta invece gli indici 3 e 5 del diagramma iniziale.' },
          { se: ['5', 'cinque'], msg: 'Il ciclo 5 è quello della scrittura. Va sottratto il ciclo della lettura.' },
          { se: ['8', 'otto'], msg: 'I due cicli vanno sottratti, non sommati.' }
        ],
        altro: 'La distanza richiesta è la differenza fra gli indici di W e D nel diagramma senza attese.',
        indizi: ['La scrittura avviene al ciclo 5.', 'La lettura avviene al ciclo 3.', '5 − 3.'],
        svolgimento: ['La lettura cade nel ciclo 3 e la scrittura nel ciclo 5.', 'La distanza fra questi cicli è 5 − 3 = 2. Il nuovo valore è leggibile dal ciclo 6.'] }
    ],
    sfida: ['cslez3_5_03_random_assembly', 'Dipendenze di lettura dopo scrittura']
  }
});
SL.unita353 = (() => {
  const F5 = ['F', 'D', 'E', 'M', 'W'];
  const BREVE = { dati: 'mov e add con RAX', no: 'mov e add con RCX', flag: 'Da sub a je', salto: 'Dopo je' };
  const NOME = { dati: 'dipendenza dei dati', controllo: 'dipendenza del controllo', nessuna: 'nessuna dipendenza' };
  const DOM = {
    dati: 'Quale legame ha `add rbx, rax` con il precedente `mov rax, 50`?',
    no: 'Quale legame ha `add rbx, rcx` con il precedente `mov rax, 50`?',
    flag: 'Dopo `sub rdx, rbx` si esegue `je stop`. Di quale tipo è il legame fra queste due istruzioni?',
    salto: 'Dopo `sub rdx, rbx` si esegue `je stop`. Quando la condizione è vera, il programma prosegue oltre la somma che segue il salto. Quale legame ha l’esecuzione della somma con `je`?'
  };
  const PERCHE = {
    dati: 'La somma usa il nuovo RAX. Fra `mov` e `add` c’è una dipendenza dei dati.',
    no: 'La somma usa RBX e RCX. La scrittura di RAX da parte di `mov` non crea alcuna dipendenza fra le due istruzioni.',
    flag: 'ZF è il dato che `sub` fornisce a `je`. Fra queste istruzioni c’è una dipendenza dei dati.',
    salto: 'La somma si esegue soltanto se il salto prosegue in sequenza. La dipendenza da `je` riguarda il controllo.'
  };
  const SCENE = {
    dati: { esito: 'dati', evid: 5, fine: 'La prima lettura utile',
      righe: (f) => [{ n: 'mov rax, 50', da: 1, s: F5, err: f >= 2 ? [5] : [] }, { n: 'add rbx, rax', da: 2, s: F5, err: f >= 1 ? [3] : [] }],
      legge: 'RBX e RAX in D al ciclo 3', quando: 'Nuovo RAX in D dal ciclo 6', conseguenza: 'Per leggere 50 occorre spostare D dal ciclo 3 al ciclo 6.',
      titoli: ['La lettura di RAX', 'La scrittura di RAX'], calc: ['add legge RAX al ciclo 3', 'mov scrive RAX al ciclo 5', 'dipendenza dei dati'],
      chiedi: { d: '`add rbx, rax` scrive RBX. Quali registri legge?', o: ['RBX e RAX', 'Soltanto RAX', 'Soltanto RBX'], g: 0, no: '`add rbx, rax` calcola RBX + RAX, e legge quindi entrambi i registri.' },
      t: ['RAX contiene 7 e RBX contiene 4. La CPU preleva `mov rax, 50` al ciclo 1 e `add rbx, rax` al ciclo 2. Il diagramma mostra il tentativo senza attese.',
        'Al ciclo 3 la somma è in D. Leggerebbe ancora 7 in RAX e calcolerebbe 4 + 7 = 11. Intanto `mov` è in E.',
        'La scrittura di 50 in RAX avviene alla fine del ciclo 5. Per ottenere 4 + 50 = 54, la somma deve leggere RAX dal ciclo 6 in poi.',
        'La distanza fra D e W nel diagramma iniziale è di due cicli. La lettura va spostata di tre cicli perché anche durante il ciclo 5 il nuovo dato è ancora indisponibile. Tre `nop` fra le istruzioni spostano il prelievo della somma al ciclo 5 e D al ciclo 6.'] },
    no: { esito: 'nessuna', evid: 5, fine: 'Due istruzioni senza attese',
      righe: () => [{ n: 'mov rax, 50', da: 1, s: F5 }, { n: 'add rbx, rcx', da: 2, s: F5 }],
      legge: 'RBX e RCX in D al ciclo 3', quando: 'Entrambi disponibili al ciclo 3', conseguenza: 'La lettura di RBX e RCX può precedere la scrittura di RAX.',
      titoli: ['La lettura di RBX e RCX', 'La scrittura di RAX'], calc: ['add legge RBX e RCX al ciclo 3', 'mov scrive RAX al ciclo 5', 'nessuna dipendenza'],
      chiedi: { d: '`add rbx, rcx` legge un registro scritto da `mov rax, 50`?', o: ['Sì', 'No'], g: 1, no: 'La prima istruzione scrive soltanto RAX, che la seconda non legge.' },
      t: ['La CPU preleva `mov rax, 50` al ciclo 1 e `add rbx, rcx` al ciclo 2. Il nuovo valore da scrivere è ancora 50.',
        'La seconda istruzione legge RBX e RCX nello stadio D, al ciclo 3. Nessuno dei due è scritto dalla prima istruzione.',
        'Alla fine del ciclo 5 `mov` scrive RAX. La lettura di RBX e RCX al ciclo 3 resta valida.',
        'Le due istruzioni terminano alla fine dei cicli 5 e 6. La sostituzione di RAX con RCX fra gli operandi di `add` elimina la dipendenza dalla prima istruzione.'] },
    flag: { esito: 'dati', evid: 4, fine: 'ZF arriva in tempo',
      righe: () => [{ n: 'sub rdx, rbx', da: 1, s: F5 }, { n: 'je stop', da: 2, s: F5 }],
      legge: 'ZF prodotto da sub', quando: 'ZF in E per je al ciclo 4', conseguenza: 'La decisione usa il nuovo ZF senza attendere la scrittura di RDX.',
      titoli: ['Il risultato di sub', 'Il flag per je'], calc: ['sub in E al ciclo 3', 'je in E al ciclo 4', 'dipendenza dei dati · nessuna attesa per ZF'],
      chiedi: { d: 'Se RDX e RBX contengono entrambi 9, quale ZF produce `sub rdx, rbx`?', o: ['0', '1'], g: 1, no: 'La differenza 9 − 9 è zero. In questo caso ZF vale 1.' },
      t: ['Al ciclo 1 entra `sub rdx, rbx` e al ciclo 2 entra `je stop`. RDX e RBX contengono entrambi 9.',
        'Al ciclo 3 `sub` calcola 9 − 9. Il registro del flag acquisisce ZF = 1 alla fine del ciclo. In D il salto non richiede letture dal banco dei registri generali.',
        'Al ciclo 4 `je` usa il nuovo ZF in E e ricava Cnd = 1. La destinazione è `stop`.',
        'Fra `sub` e `je` esiste una dipendenza dei dati. ZF è disponibile in tempo. La scrittura di RDX al ciclo 5 riguarda un risultato che `je` non usa.'] },
    salto: { esito: 'controllo', evid: 4, fine: 'La scelta del prelievo',
      righe: () => [{ n: 'sub rdx, rbx', da: 1, s: F5 }, { n: 'je stop', da: 2, s: F5 }],
      legge: 'Indirizzo dopo je', quando: 'Cnd alla fine del ciclo 4', conseguenza: 'F attende nei cicli 3 e 4. Al ciclo 5 preleva da stop.',
      titoli: ['Due indirizzi possibili', 'La destinazione scelta'], calc: ['F in attesa al ciclo 3', 'ZF = 1 · Cnd = 1', 'primo prelievo dopo je al ciclo 5'],
      chiedi: { d: 'Il salto entra in F al ciclo 2. In quale ciclo raggiunge E?', o: ['Ciclo 2', 'Ciclo 3', 'Ciclo 4'], g: 2, no: 'Il salto passa per F, D ed E in tre cicli consecutivi.' },
      t: ['La CPU preleva `sub rdx, rbx` al ciclo 1 e `je stop` al ciclo 2. RDX e RBX valgono 9. Fra il salto e `stop` si trova una somma. Il diagramma rappresenta le due istruzioni che determinano il percorso.',
        'Al ciclo 3 il salto è in D. Il prelievo della somma sarebbe corretto solo se il salto proseguisse in sequenza. In questa macchina F attende la decisione.',
        'La sottrazione ha prodotto zero. Al ciclo 4 il salto trova ZF = 1 e calcola Cnd = 1 in E. Anche in questo ciclo F attende.',
        'Al ciclo 5 F preleva l’istruzione a `stop` mentre il salto è in M. La somma viene scavalcata. Con ZF = 0 la CPU avrebbe prelevato la somma, sempre al ciclo 5. La sua esecuzione dipende dal controllo esercitato da `je`.'] }
  };
  return { BREVE, NOME, DOM, PERCHE, SCENE };
})();
