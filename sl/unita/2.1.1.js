'use strict';
SL.registra('2.1.1', {
  titolo: 'Stato architetturale ed esecuzione',
  obiettivo: 'Obiettivo: elencare le parti dello stato di un processore x86-64 e seguire un’istruzione dalla lettura dei suoi byte fino all’avanzamento di RIP.',
  concetti: [['register', 'Stato architetturale'], ['puntatore', 'RIP'], ['flag', 'Flag']],
  filigrana: ['register', 'flag', 'cpu'],
  richiami: {
    carte: [
      { sim: 'register', da: 'Dall’unità 1.1.2', t: 'Registri e memoria', d: 'Il processore conserva nei registri i dati sui quali opera. La memoria è una successione di celle, ciascuna con il proprio indirizzo.' },
      { sim: 'file', da: 'Dall’unità 1.1.3', t: 'Il linguaggio assembly', d: 'Le istruzioni del processore scritte con nomi leggibili. Nei listati di questa unità ogni riga mostra una singola istruzione in codice macchina.' },
      { sim: 'pila', da: 'Dall’unità 1.4.2', t: 'Il riporto uscente', d: 'Se una somma supera la larghezza della parola, il riporto dell’ultima colonna esce e nella parola restano i bit bassi.' }
    ],
    domanda: { d: 'Prima di proseguire: su otto bit si calcola 255 + 1. Quale byte resta nella parola?', o: [
      { t: '0x00', ok: true, fb: 'Il risultato esatto, 256, in binario è un 1 seguito da otto zeri. L’1 esce come riporto e restano gli otto zeri.' },
      { t: '0xFF', fb: 'Sommando 1 a 1111 1111 ogni colonna produce un riporto e scrive 0. Il byte cambia per intero.' },
      { t: '0x100', fb: '0x100 è 256. Per rappresentare quel valore servono nove bit e AL ne contiene otto.' }
    ] }
  },
  idea: {
    titolo: 'Lo stato della macchina, un’istruzione alla volta',
    termini: ['stato architetturale', 'puntatore di istruzione', 'flag', 'mov', 'add', 'immediato'],
    testo: [
      'Il programma che apre il modulo copia un numero in un registro e gli somma un secondo numero. Per seguire le due operazioni si possono affiancare i byte che il processore x86-64 legge in memoria e la loro scrittura in [[linguaggio assembly]].',
      'Lo [[stato architetturale]] comprende i valori che l’architettura rende visibili al programma. Il laboratorio ne mostra una parte. Oltre ai registri che contengono i dati e alla memoria, si seguono il [[puntatore di istruzione]] RIP e due [[flag]]. Fra un’istruzione e la successiva, RIP indica da quale indirizzo proseguire. Ciascun flag è un bit che conserva il valore assegnato dall’ultima istruzione che lo ha aggiornato.',
      { fig: 'scena', w: 760, h: 100, titolo: 'Gli elementi dello stato considerati', nota: 'RIP e i flag sono mostrati separatamente dai registri che contengono i dati.', els: [
        SL.el.box('a', 10, 8, 178, 80, 'registri', 'RAX, RBX …', '', { sim: 'register', riga: true, cls: 'stretta' }),
        SL.el.box('b', 198, 8, 178, 80, 'memoria', 'le celle', '', { sim: 'memory', riga: true, cls: 'stretta' }),
        SL.el.box('c', 386, 8, 178, 80, 'RIP', 'indirizzo', 'att', { sim: 'puntatore', riga: true, cls: 'stretta' }),
        SL.el.box('d', 574, 8, 176, 80, 'flag', 'CF, ZF …', 'on', { sim: 'flag', riga: true, cls: 'stretta' })] },
      'La lettura procede in tre passaggi. Si individuano i byte a partire da RIP, si determina l’operazione e si registra lo stato dopo l’istruzione. Qui l’esecuzione prosegue in sequenza, perciò per ottenere il nuovo RIP si somma all’indirizzo iniziale la lunghezza dell’istruzione in byte. Questi passaggi descrivono come leggere il programma, indipendentemente dai tempi dei circuiti.',
      'Nel listato `mov al, 255` l’istruzione [[mov|MOV]] copia 255 in AL. Poi `add al, 1` esegue una [[add|ADD]] che somma 1 al valore di AL e scrive il risultato nello stesso registro. In entrambi i casi la destinazione precede la sorgente. Il numero codificato direttamente nell’istruzione si chiama [[immediato]].',
      'AL indica gli otto bit più bassi di RAX. La somma 255 + 1 dà 256, che in binario richiede nove bit. In AL restano gli otto bit bassi, tutti a zero.',
      'Fra i flag aggiornati da ADD, CF (carry flag) vale 1 se c’è un riporto oltre il bit più alto della destinazione. ZF (zero flag) vale 1 se il risultato scritto è zero. Per 255 + 1 valgono entrambi 1. Anche 0 + 0 lascia zero in AL, con CF = 0 e ZF = 1.',
      'MOV conserva i flag. Se a 255 + 1 segue `mov al, 7`, il nuovo contenuto di AL è 7 e ZF vale ancora 1 perché descrive il risultato della somma.'
    ]
  },
  esperimento: {
    faremo: [
      'Il programma copia il primo numero in AL e gli somma il secondo. Una terza istruzione, `mov al, 7`, permette di verificare quali informazioni sulla somma restano disponibili.',
      'Con 255 + 1 e 0 + 0 si ottiene lo stesso byte. Con 240 + 32 il riporto vale 1 e il byte è diverso da zero. La scena mostra separatamente il calcolo e lo stato dopo ciascuna istruzione.'
    ],
    vedrai: [
      ['tabella', 'Il programma', 'A sinistra: le istruzioni, ciascuna con l’indirizzo a cui comincia.'],
      ['register', 'Lo stato', 'A destra: RIP, i flag CF e ZF, e sotto gli otto bit di AL.'],
      ['alu', 'L’operazione in corso', 'In basso: i byte letti all’indirizzo scritto in RIP e il calcolo svolto.']
    ]
  },
  lab: {
    titolo: 'Una somma fra due MOV',
    scena: { w: 860, h: 330 },
    atti: ['Lo stato iniziale', 'La prima MOV', 'La somma', 'La seconda MOV'],
    controlli: [
      { id: 'a', tipo: 'num', eti: 'Numero da copiare in AL', min: 0, max: 255, salti: [1, 16], valore: 255 },
      { id: 'b', tipo: 'scelta', eti: 'Numero da aggiungere', opzioni: [[1, '1'], [0, '0'], [32, '32']], valore: 1 }
    ],
    previsione: {
      domanda: (p) => 'Il programma esegue `mov al, ' + p.a + '`, `add al, ' + p.b + '` e `mov al, 7`. Quanto vale AL dopo ADD e quanto valgono CF e ZF dopo l’ultima MOV?',
      opzioni: (p) => {
        const { r, cf, zf } = SL.x86.somma(p.a, p.b, 8);
        const T = (al, c, z) => 'AL dopo ADD = ' + al + ' · CF = ' + c + ', ZF = ' + z;
        return [T(r, cf, zf), T(r, 1 - cf, zf), T(r, cf, 1 - zf), T(r === 7 ? 8 : 7, cf, zf)].sort().map((t) => [t, t]);
      }
    },
    confronto: (pred, esito, p) => {
      const { vero, r, cf, zf } = SL.x86.somma(p.a, p.b, 8);
      return (pred === esito ? 'Previsione corretta. ' : 'La previsione era «' + pred + '». ') +
        'La somma esatta è ' + vero + '. In AL restano gli otto bit bassi, che valgono ' + r + '. Dopo `mov al, 7` i flag della somma restano CF = ' + cf + ' e ZF = ' + zf + '.';
    },
    costruisci(p) {
      const el = SL.el, X = SL.x86, passi = [];
      const { a, b } = p, { vero, r, cf, zf } = X.somma(a, b, 8);
      const mov = 'B0 ' + X.esa2(a), add = '04 ' + X.esa2(b);
      const s = { rip: 0x401000, al: 0x3C, cf: 0, zf: 0 };
      const RIP = () => '0x' + s.rip.toString(16).toUpperCase();
      const RIGHE = [['0x401000', 'mov al, ' + a], ['0x401002', 'add al, ' + b], ['0x401004', 'mov al, 7']];
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 40, 0, 'IL PROGRAMMA IN MEMORIA', 'mono')];
        X.listato('i', RIGHE, o.riga, { x: 40, y: 28, w: 250, passo: 68 }).forEach((e) => els.push(e));
        els.push(el.box('rip', 330, 28, 240, 60, 'RIP · prossima istruzione', RIP(), o.att === 'rip' ? 'att' : '', { cls: 'stretta' }));
        X.flag('f', { CF: s.cf, ZF: s.zf }, { x: 590, y: 28, passo: 122, h: 60, att: o.flag ? ['CF', 'ZF'] : [] }).forEach((e) => els.push(e));
        els.push(el.nota('t2', 330, 106, 'AL · GLI OTTO BIT PIÙ BASSI DI RAX · ' + X.esa(s.al, 2) + ' = ' + s.al, 'mono'));
        X.bit('b', s.al, { x: 330, y: 158, st: o.att === 'al' ? 'att' : null }).forEach((e) => els.push(e));
        els.push(el.box('letti', 40, 246, 250, 70, 'byte letti', o.letti || '·', o.letti ? 'on' : '', { sim: 'byte', riga: true }));
        els.push(el.box('calc', 330, 246, 500, 70, 'operazione in corso', o.lavoro || '·', o.lavoro ? (o.forte ? 'att' : 'on') : '', { sim: 'alu', riga: true, cls: 'stretta' }));
        if (el.testo) els.push(el.testo('stato', 'RIP = ' + RIP() + '. AL = ' + s.al + ', CF = ' + s.cf + ', ZF = ' + s.zf + '.'));
        return els;
      };
      const hud = () => [['RIP', RIP(), 'a'], ['AL', X.esa(s.al, 2) + ' · ' + s.al], ['CF · ZF', s.cf + ' · ' + s.zf, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ riga: 0 }, 0, 'Lo stato iniziale', 'La prima istruzione si trova all’indirizzo 0x401000 indicato da RIP. All’inizio AL contiene 0x3C e i flag CF e ZF valgono zero.');
      P({ riga: 0, att: 'rip', letti: mov }, 1, 'I byte della prima MOV', 'Il byte B0 indica una copia in AL. Il byte successivo, ' + X.esa2(a) + ', rappresenta l’immediato ' + a + '.',
        { calc: mov + ' → mov al, ' + a });
      P({ riga: 0, letti: mov, lavoro: 'AL ← ' + a }, 1, 'La destinazione della copia', 'La MOV sostituirà il contenuto di AL con ' + X.bin8(a) + ' e conserverà i flag. Il riquadro dei registri mostra ancora lo stato iniziale.',
        { calc: 'AL ← ' + X.esa(a, 2), chiedi: { d: 'La MOV occupa due byte a partire da 0x401000. Quanto varrà RIP dopo la copia?', o: ['0x401001', '0x401002', '0x401004'], g: 1, no: 'In questo tratto il programma procede in sequenza. RIP avanza di due byte.' } });
      s.al = a; s.rip += 2;
      P({ riga: 1, att: 'al' }, 1, 'Dopo la prima MOV', 'AL vale ' + a + ' e i due flag valgono ancora zero. RIP indica la ADD che comincia in posizione 0x401002.', { calc: '0x401000 + 2 = 0x401002' });
      const opz = Array.from(new Set([r, vero, a, (r + 1) & 255, (r + 255) & 255])).sort((x, y) => x - y).map(String);
      P({ riga: 1, att: 'rip', letti: add }, 2, 'I byte della ADD', 'Il primo byte, 04, indica una somma con destinazione AL. Il secondo, ' + X.esa2(b) + ', è l’immediato ' + b + '.',
        { calc: add + ' → add al, ' + b, chiedi: { d: 'AL contiene ' + a + '. Quale valore vi scriverà `add al, ' + b + '`?', o: opz, g: opz.indexOf(String(r)), no: 'La somma esatta vale ' + vero + (cf ? '. Gli otto bit bassi rappresentano ' + (vero - 256) + '.' : ' e rientra in otto bit.') } });
      P({ riga: 1, letti: add, lavoro: a + ' + ' + b + ' = ' + vero }, 2, 'Il calcolo su otto bit',
        'La somma esatta vale ' + vero + '. ' + (cf ? 'Il riporto oltre il bit 7 vale 1. In AL verranno scritti gli otto bit bassi.' : 'La somma rientra in un byte e il riporto oltre il bit 7 vale zero.'),
        { calc: vero + ' → ' + cf + ' | ' + X.bin8(r) + ' (riporto | byte)' });
      s.al = r; s.cf = cf; s.zf = zf; s.rip += 2;
      P({ riga: 2, att: 'al', flag: true, lavoro: 'AL = ' + r + ' · CF = ' + cf + ' · ZF = ' + zf }, 2, 'Dopo la ADD',
        'La ADD scrive ' + r + ' in AL e aggiorna i flag. CF vale ' + cf + ' perché ' + (cf ? 'è uscito un riporto.' : 'la somma rientra nel byte.') +
        ' ZF vale ' + zf + ' perché il byte scritto è ' + (zf ? 'zero.' : 'diverso da zero.') + ' RIP è avanzato di altri due byte.',
        { calc: '0x401002 + 2 = 0x401004' });
      const flag = ['CF = 0, ZF = 0', 'CF = 0, ZF = 1', 'CF = 1, ZF = 0', 'CF = 1, ZF = 1'];
      P({ riga: 2, att: 'rip', letti: 'B0 07', lavoro: 'AL ← 7' }, 3, 'La seconda MOV', 'La prossima istruzione scrive 7 in AL. Prima della copia AL contiene il risultato della somma, ' + r + '.',
        { calc: 'B0 07 → mov al, 7', chiedi: { d: 'Quali valori avranno i flag dopo questa MOV?', o: flag, g: 2 * cf + zf, no: 'MOV conserva i flag dell’ultima ADD. Il valore copiato in AL non influisce su ZF.' } });
      s.al = 7; s.rip += 2;
      P({ att: 'al', lavoro: 'AL ← 7' }, 3, 'Dopo la seconda MOV',
        'Il registro AL contiene 7 e RIP indica la posizione subito successiva alle tre istruzioni. CF e ZF descrivono ancora la somma ' + a + ' + ' + b + (zf ? '. ZF vale 1 anche se ora AL contiene un valore diverso da zero.' : '.'),
        { calc: 'AL = 7 · CF = ' + cf + ' · ZF = ' + zf });
      return { passi, esito: 'AL dopo ADD = ' + r + ' · CF = ' + cf + ', ZF = ' + zf };
    }
  },
  bilancio: {
    regola: [
      'Il modello segue i registri dei dati, la memoria, RIP e i flag. Per le istruzioni qui esaminate, l’indirizzo successivo si ottiene aggiungendo a RIP il numero di byte dell’istruzione.',
      'Dopo ADD, CF segnala il riporto oltre la destinazione e ZF indica se i bit scritti sono tutti zero. La MOV successiva conserva entrambi i flag.'
    ],
    errori: [
      ['Ritenere che MOV sposti il dato.', 'MOV copia. Con due registri distinti la copia lascia invariato il registro sorgente.'],
      ['Leggere il risultato senza i flag.', 'AL uguale a 0 dopo una somma può derivare da 0 + 0 oppure da 255 + 1. La distinzione è data da CF.'],
      ['Ritenere che ogni istruzione scriva i flag.', 'MOV li lascia invariati. I flag descrivono l’ultima istruzione che li ha scritti, che può precedere di molte righe.']
    ],
    saFare: ['Elencare le parti dello stato architetturale.', 'Descrivere i tre passaggi con cui il processore esegue un’istruzione.', 'Prevedere AL, CF e ZF dopo una somma su otto bit.'],
    esercizi: [
      { d: 'AL contiene 0xF0. Il processore esegue `add al, 0x20`. Quanto vale AL dopo l’istruzione? Si risponda in esadecimale.', segnaposto: 'Due cifre esadecimali', giuste: ['0x10', '10', '10h'],
        ok: 'La somma esatta è 0x110, che richiede nove bit. In AL restano le due cifre basse, 0x10, e CF vale 1.',
        diagnosi: [
          { se: ['0x110', '110', '110h'], msg: 'Il valore 0x110 richiede nove bit. Nel registro restano le due cifre basse, e il riporto è registrato in CF.' },
          { se: ['0xf0', 'f0'], msg: 'Questo è il contenuto di partenza. ADD scrive il risultato nella destinazione.' },
          { se: ['16'], msg: 'Il valore è corretto. È richiesto in esadecimale.' },
          { se: ['272'], msg: 'Questa è la somma esatta in base dieci. In AL sono scritti soltanto gli otto bit bassi.' }
        ],
        altro: 'Il valore è diverso. Si sommino le due quantità in esadecimale e si conservino le due cifre basse.',
        indizi: ['0xF0 + 0x20 fa 0x110.', 'AL dispone di due cifre esadecimali.', 'La cifra eccedente è il riporto, registrato in CF.'],
        svolgimento: ['Valore esatto della somma: 0xF0 + 0x20 = 0x110, cioè 240 + 32 = 272.', 'In otto bit restano le due cifre basse: 0x10.', 'Il riporto è uscito, e quindi CF = 1. Il byte è diverso da zero, e quindi ZF = 0.'] },
      { d: 'Dopo una ADD i flag valgono CF = 1 e ZF = 1. Subito dopo il processore esegue `mov al, 7`. Quanto valgono i flag?', guida: 'Si scelga la risposta.', o: [
        { t: 'CF = 1, ZF = 1', ok: true, fb: 'MOV lascia entrambi i flag al valore stabilito dalla somma. ZF descrive ancora il risultato della ADD.' },
        { t: 'CF = 0, ZF = 0', fb: 'Sarebbe così se MOV scrivesse i flag in base al valore copiato. MOV li lascia invariati.' },
        { t: 'CF = 0, ZF = 1', fb: 'MOV lascia invariati entrambi i flag, CF compreso.' }] }
    ],
    sfida: ['cslez2_1_01_random_assembly_01', 'Registri, ALU e unità di controllo']
  }
});
