'use strict';
SL.registra('2.2.5', {
  titolo: 'Leggere gli effetti di un’istruzione',
  obiettivo: 'Obiettivo: stabilire se ADD e LEA danno lo stesso valore in EAX e prevedere il percorso scelto da JZ.',
  concetti: [['lente', 'Effetti'], ['flag', 'Chi scrive i flag'], ['puntatore', 'Salto condizionale']],
  filigrana: ['lente', 'flag', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'flag', da: 'Dall’unità 2.1.1', t: 'Il flag ZF', d: 'Dopo ADD, ZF vale 1 se tutti i bit del risultato conservato sono zero. MOV lascia invariato il flag.' },
      { sim: 'puntatore', da: 'Dall’unità 2.2.3', t: 'LEA e i flag', d: 'LEA scrive nella destinazione il valore di un’espressione e lascia invariati sia la memoria sia i flag.' },
      { sim: 'puntatore', da: 'Dall’unità 2.1.1', t: 'RIP', d: 'RIP contiene l’indirizzo della prossima istruzione. Quando il programma prosegue in sequenza, RIP avanza della lunghezza dell’istruzione.' }
    ],
    domanda: { d: 'Prima di proseguire: EAX contiene 5 e ZF vale 1. Il processore esegue `mov eax, 0`. Quanto vale ZF subito dopo?', o: [
      { t: '1, come in precedenza', ok: true, fb: 'MOV copia senza eseguire calcoli e lascia invariati i flag, anche quando il valore copiato è zero.' },
      { t: 'Dipende dal contenuto precedente di EAX', fb: 'MOV lascia invariati i flag, qualunque sia il valore copiato e qualunque sia il valore sostituito.' },
      { t: '0', fb: 'MOV lascia invariati i flag. ZF valeva 1 e conserva il valore 1.' }
    ] }
  },
  idea: {
    titolo: 'Quale istruzione ha scritto ZF',
    termini: ['effetti di un’istruzione', 'salto condizionale', 'jz'],
    testo: [
      'EAX contiene 5 e ZF vale 1. Si vuole aggiungere uno e poi eseguire un salto se il risultato è zero. Sia `add eax, 1` sia `lea eax, [rax + 1]` lasciano 6 in EAX. Solo la prima, però, aggiorna ZF.',
      'Gli [[effetti di un’istruzione|effetti]] di un’istruzione comprendono le modifiche a registri, flag, memoria e RIP. Per ricostruirli conviene annotare prima quali dati legge l’istruzione e poi che cosa scrive. In entrambi gli esempi la scrittura in EAX azzera la metà alta di RAX. Nessuna delle due istruzioni accede a dati in memoria.',
      'Un [[salto condizionale]] sceglie quale indirizzo scrivere in RIP in base a una condizione. L’istruzione [[jz|JZ]] legge ZF. Se ZF vale 1, RIP riceve l’indirizzo di destinazione del salto. Se ZF vale 0, l’esecuzione prosegue in sequenza. JZ lascia invariati i flag.',
      'Dopo ADD il risultato è 6 e ZF vale 0. JZ prosegue in sequenza. Dopo LEA il flag conserva il valore iniziale 1 e JZ salta. Per prevedere il salto occorre risalire all’ultima istruzione che ha scritto ZF.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Effetti di ADD e LEA', nota: 'Entrambe scrivono in EAX. Solo ADD aggiorna i flag aritmetici. La colonna dei dati riguarda gli accessi alla memoria durante il calcolo.', els: [
        SL.el.nota('h1', 300, 0, 'SCRIVE EAX', 'mono'), SL.el.nota('h2', 440, 0, 'AGGIORNA ZF', 'mono'), SL.el.nota('h3', 580, 0, 'DATI IN MEMORIA', 'mono'),
        SL.el.box('i1', 10, 26, 260, 50, null, 'add eax, 1', '', { cls: 'stretta' }), SL.el.cella('a1', 300, 26, 120, 50, 'sì', 'on', { piccola: true }), SL.el.cella('b1', 440, 26, 120, 50, 'sì', 'att', { piccola: true }), SL.el.cella('c1', 580, 26, 120, 50, 'no', 'zero', { piccola: true }),
        SL.el.box('i2', 10, 88, 260, 50, null, 'lea eax, [rax + 1]', '', { cls: 'stretta' }), SL.el.cella('a2', 300, 88, 120, 50, 'sì', 'on', { piccola: true }), SL.el.cella('b2', 440, 88, 120, 50, 'no', 'att', { piccola: true }), SL.el.cella('c2', 580, 88, 120, 50, 'no', 'zero', { piccola: true })] },
      'LEA calcola RAX + 1 e conserva in EAX i 32 bit bassi. Per questo risultato bastano i 32 bit bassi di RAX anche quando il valore della metà alta è ignoto. Con EAX = 0xFFFFFFFF, dopo l’incremento in EAX resta zero. ADD pone ZF a 1. LEA lo lascia al valore iniziale.',
      'Per stabilire se una sostituzione è lecita bisogna sapere quali effetti saranno usati in seguito. Se prima di JZ un’altra istruzione riscrive ZF, il salto dipende dal nuovo valore. Se invece il salto segue subito l’incremento, occorre considerare anche ZF prima di sostituire ADD con LEA.'
    ]
  },
  esperimento: {
    faremo: [
      'I controlli fissano il valore di EAX, il valore iniziale di ZF e l’istruzione usata per l’incremento. Subito dopo si esegue `jz 0x401020`.',
      'Con EAX = 5 e ZF = 1 si può cambiare soltanto l’istruzione. Il confronto si ripete con EAX = 0xFFFFFFFF e ZF = 0. In ciascun caso il valore di RIP permette di riconoscere il percorso seguito.'
    ],
    vedrai: [
      ['tabella', 'Il programma', 'A sinistra: l’istruzione scelta, il salto e le due possibili prosecuzioni.'],
      ['register', 'Lo stato', 'A destra: EAX, ZF e RIP.'],
      ['lente', 'Gli effetti', 'Le caselle indicano le scritture in EAX e ZF e gli eventuali accessi ai dati in memoria.']
    ]
  },
  lab: {
    titolo: 'L’incremento di EAX seguito da JZ',
    scena: { w: 860, h: 340 },
    atti: ['Lo stato di partenza', 'L’aumento', 'Il salto', 'Il confronto'],
    controlli: [
      { id: 'op', tipo: 'scelta', eti: 'Istruzione di aumento', opzioni: [['lea', 'lea eax, [rax + 1]'], ['add', 'add eax, 1']], valore: 'lea' },
      { id: 'x', tipo: 'scelta', eti: 'EAX prima', opzioni: [[5, '5'], [4294967295, '0xFFFFFFFF'], [0, '0']], valore: 5 },
      { id: 'z', tipo: 'scelta', eti: 'ZF prima', opzioni: [[1, '1'], [0, '0']], valore: 1 }
    ],
    previsione: {
      domanda: (p) => 'EAX contiene ' + (p.x > 9 ? '0xFFFFFFFF' : p.x) + ' e ZF vale ' + p.z + '. Il processore esegue `' + (p.op === 'add' ? 'add eax, 1' : 'lea eax, [rax + 1]') + '` e poi `jz 0x401020`. Qual è l’esito del salto?',
      opzioni: () => [['salta', 'Salto a 0x401020'], ['prosegue', 'Prosecuzione a 0x401005']]
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + (pred === 'salta' ? 'un salto.' : 'la prosecuzione in sequenza.')) +
      (p.op === 'lea' ? ' LEA conserva ZF = ' + p.z + '.' : ' ADD scrive ' + ((p.x + 1) % 4294967296) + ' in EAX e pone ZF a ' + +(p.x === 4294967295) + '.') +
      ' Dopo JZ, RIP vale ' + (esito === 'salta' ? '0x401020.' : '0x401005.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      const ADD = p.op === 'add', dopo = (p.x + 1) % 4294967296, zfDopo = ADD ? (dopo === 0 ? 1 : 0) : p.z, salta = zfDopo === 1;
      const zfAltra = ADD ? p.z : (dopo === 0 ? 1 : 0), HX = (v) => '0x' + v.toString(16).toUpperCase().padStart(8, '0');
      const TESTO = ADD ? 'add eax, 1' : 'lea eax, [rax + 1]';
      const s = { eax: p.x, zf: p.z, rip: '0x401000' };
      const RIGHE = [['0x401000', TESTO], ['0x401003', 'jz 0x401020'], ['0x401005', 'prosecuzione in sequenza'], ['0x401020', 'destinazione del salto']];
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 40, 0, 'IL PROGRAMMA', 'mono')];
        RIGHE.forEach((r, k) => els.push(el.box('i' + k, 40, 28 + k * 62 + (k === 3 ? 14 : 0), 270, 54, r[0], r[1], o.riga === k ? 'att' : (o.fatte || []).includes(k) ? 'on' : '', { cls: 'stretta' })));
        els.push(el.box('eax', 350, 28, 230, 70, 'EAX', HX(s.eax), o.att === 'eax' ? 'att' : '', { cls: 'stretta' }));
        els.push(el.box('zf', 600, 28, 100, 70, 'ZF', String(s.zf), o.att === 'zf' ? 'att' : s.zf ? 'on' : ''));
        els.push(el.box('rip', 720, 28, 110, 70, 'RIP', s.rip, o.att === 'rip' ? 'att' : '', { cls: 'stretta' }));
        els.push(el.nota('t2', 350, 120, 'GLI EFFETTI DI ' + (ADD ? 'ADD' : 'LEA'), 'mono'));
        els.push(el.box('c1', 350, 146, 150, 70, 'scrive EAX', o.c >= 1 ? 'sì' : '·', o.c >= 1 ? 'on' : ''));
        els.push(el.box('c2', 515, 146, 150, 70, 'aggiorna ZF', o.c >= 2 ? (ADD ? 'sì' : 'no') : '·', o.c >= 2 ? 'att' : ''));
        els.push(el.box('c3', 680, 146, 150, 70, 'dati in memoria', o.c >= 2 ? 'no' : '·', ''));
        els.push(el.box('dec', 350, 240, 480, 74, o.altra ? 'confronto con l’altra istruzione' : 'decisione di JZ', o.dec || '·', o.dec ? ((o.altra ? zfAltra : salta) ? 'att' : 'on') : '', { sim: 'puntatore', riga: true, cls: 'stretta' }));
        return els;
      };
      const hud = () => [['EAX', s.eax, 'a'], ['ZF', s.zf], ['RIP', s.rip, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Lo stato di partenza', 'EAX contiene ' + HX(p.x) + ' e ZF vale ' + p.z + '. RIP indica ' + TESTO + '. Nelle codifiche scelte ADD e LEA occupano tre byte e il salto breve ne occupa due.');
      P({ riga: 0, att: 'eax' }, 1, 'Il calcolo prima della scrittura',
        (ADD ? 'ADD aggiunge uno al valore di EAX.' : 'LEA calcola RAX + 1. La destinazione EAX riceverà solo i 32 bit bassi.') +
        ' Il risultato su 32 bit sarà ' + HX(dopo) + '. I registri nella scena conservano ancora i valori di partenza.',
        { calc: HX(p.x) + ' + 1 → ' + HX(dopo), chiedi: { d: 'ZF vale ' + p.z + '. Quanto varrà dopo `' + TESTO + '`?', o: ['0', '1'], g: zfDopo, no: ADD ? 'ADD aggiorna ZF. Il risultato su 32 bit ' + (dopo === 0 ? 'è zero.' : 'è diverso da zero.') : 'LEA conserva il valore iniziale di ZF.' } });
      s.eax = dopo; s.zf = zfDopo; s.rip = '0x401003';
      P({ riga: 0, att: 'zf', c: 2 }, 1, 'Lo stato dopo ' + (ADD ? 'ADD' : 'LEA'),
        'EAX contiene ' + HX(dopo) + '. ' + (ADD ? 'ADD ha aggiornato ZF in base ai 32 bit del risultato.' : 'LEA ha conservato il valore precedente di ZF.') + ' RIP indica JZ.',
        { calc: 'EAX = ' + HX(dopo) + ' · ZF = ' + zfDopo, chiedi: { d: 'Quale indirizzo indicherà RIP dopo JZ?', o: ['0x401003', '0x401005', '0x401020'], g: salta ? 2 : 1, no: 'Con ZF = 1 JZ salta a 0x401020. Altrimenti RIP avanza di due byte.' } });
      P({ riga: 1, fatte: [0], att: 'zf', c: 2, dec: 'ZF = ' + zfDopo + (salta ? ' → salta' : ' → prosegue') }, 2, 'JZ legge ZF', 'Il salto condizionale esamina soltanto il flag. ZF vale ' + zfDopo + ', quindi ' + (salta ? 'la condizione «zero» è vera e il salto è eseguito.' : 'la condizione «zero» è falsa e il salto non è eseguito.'), { calc: 'jz: ZF = ' + zfDopo, esito: [salta ? 'salta' : 'prosegue', salta ? 'si' : 'no'] });
      s.rip = salta ? '0x401020' : '0x401005';
      P({ riga: salta ? 3 : 2, fatte: [0, 1], att: 'rip', c: 2, dec: 'RIP ← ' + s.rip }, 2, salta ? 'RIP riceve la destinazione' : 'RIP avanza in sequenza', salta ? 'JZ trasferisce il controllo a 0x401020. Si salta quindi l’istruzione a 0x401005.' : 'Il salto non avviene. Alla posizione di JZ si aggiungono i due byte della sua codifica.', { calc: 'RIP = ' + s.rip });
      P({ riga: salta ? 3 : 2, fatte: [0, 1], c: 2, altra: true, dec: (ADD ? 'con LEA' : 'con ADD') + ': ZF = ' + zfAltra + (zfAltra ? ' → salta' : ' → prosegue') }, 3, 'Con l’altra istruzione', 'Se l’aumento fosse stato eseguito con ' + (ADD ? 'LEA' : 'ADD') + ', EAX conterrebbe il medesimo valore, ' + HX(dopo) + ', e ZF varrebbe ' + zfAltra + '. ' + (zfAltra === zfDopo ? 'Con i dati scelti JZ seguirebbe lo stesso percorso.' : 'In questo caso JZ seguirebbe l’altro percorso.'), { calc: (ADD ? 'add' : 'lea') + ': ZF = ' + zfDopo + ' · ' + (ADD ? 'lea' : 'add') + ': ZF = ' + zfAltra });
      return { passi, esito: salta ? 'salta' : 'prosegue' };
    }
  },
  bilancio: {
    regola: [
      'Per confrontare due istruzioni occorre verificare quali registri e flag scrivono, se accedono alla memoria e come procede l’esecuzione. Il codice successivo può dipendere da uno soltanto di questi effetti.',
      'JZ salta se ZF vale 1. ADD e SUB aggiornano ZF. MOV e LEA lo conservano.'
    ],
    errori: [
      ['Considerare soltanto il registro di destinazione.', 'Dopo `lea eax, [rax + 1]` EAX può valere zero mentre ZF vale 0. Il flag descrive un’operazione precedente.'],
      ['Ritenere che JZ esamini un registro.', 'JZ legge soltanto ZF. Il suo valore dipende dall’ultima istruzione che ha scritto ZF, anche se il risultato è finito in un altro registro.'],
      ['Sostituire ADD con LEA senza esaminare le istruzioni successive.', 'Se un salto usa ZF prima che venga riscritto, la sostituzione può cambiare il percorso.']
    ],
    saFare: ['Elencare gli effetti di ADD, LEA e MOV su registri e flag.', 'Prevedere se un JZ salta, risalendo all’istruzione che ha scritto ZF.', 'Stabilire se due istruzioni sono intercambiabili in un dato punto del programma.'],
    esercizi: [
      { d: 'EAX contiene 7 e ZF vale 1. Il processore esegue `lea eax, [rax + 1]` e poi `jz fine`. Qual è l’esito?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il salto è eseguito, perché ZF è rimasto a 1', ok: true, fb: 'LEA lascia invariati i flag. JZ trova ancora ZF = 1, anche se EAX vale 8.' },
        { t: 'Il salto non è eseguito, perché EAX vale 8', fb: 'JZ legge ZF e ignora EAX. LEA ha lasciato ZF al valore precedente, cioè 1.' },
        { t: 'L’esito è imprevedibile', fb: 'L’esito è determinato: ZF valeva 1 e nessuna delle due istruzioni lo ha modificato.' }] },
      { d: 'RIP contiene 0x401003, dove comincia un’istruzione `jz 0x401020` lunga 2 byte. ZF vale 0. Quanto vale RIP dopo l’istruzione? Si risponda in esadecimale.', segnaposto: 'Un indirizzo esadecimale', giuste: ['0x401005', '401005', '401005h'],
        ok: 'Con ZF = 0 il salto è escluso, e RIP avanza oltre i due byte di JZ: 0x401003 + 2 = 0x401005.',
        diagnosi: [
          { se: ['0x401020', '401020'], msg: 'Il valore indicato è la destinazione del salto, impiegata soltanto quando ZF vale 1. In questo caso ZF vale 0.' },
          { se: ['0x401003', '401003'], msg: 'Il valore indicato è l’indirizzo di JZ. Con ZF = 0 RIP avanza oltre i due byte di JZ.' },
          { se: ['0x401004', '401004'], msg: 'L’istruzione occupa due byte, e RIP avanza quindi di due.' }
        ],
        altro: 'L’indirizzo è diverso. Si stabilisca dapprima se il salto è eseguito, in base a ZF, e poi il valore di RIP.',
        indizi: ['JZ salta quando ZF vale 1.', 'In questo caso ZF vale 0, e l’esecuzione prosegue quindi in sequenza.', 'L’istruzione successiva comincia due byte dopo 0x401003.'],
        svolgimento: ['ZF = 0: la condizione «zero» è falsa.', 'Il salto non avviene. RIP avanza di due byte.', 'RIP = 0x401003 + 2 = 0x401005.'] }
    ],
    sfida: ['cslez2_2_04_random_assembly_04', 'Complemento, scorrimenti e uguaglianza']
  }
});
