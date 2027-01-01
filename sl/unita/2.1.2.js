'use strict';
SL.registra('2.1.2', {
  titolo: 'Registri, indirizzi e memoria',
  obiettivo: 'Obiettivo: indicare i bit di un registro che corrispondono a ciascuno dei suoi nomi, prevedere l’effetto di una scrittura parziale e riconoscere un operando di memoria.',
  concetti: [['register', 'Registri generali'], ['strati', 'Viste'], ['memory', 'Operando di memoria']],
  filigrana: ['register', 'strati', 'memory'],
  richiami: {
    carte: [
      { sim: 'register', da: 'Dall’unità 2.1.1', t: 'AL dentro RAX', d: 'AL è il nome degli otto bit più bassi del registro RAX. Una MOV copia un valore nella destinazione.' },
      { sim: 'puntatore', da: 'Dall’unità 1.1.2', t: 'Indirizzo e contenuto', d: 'L’indirizzo indica dove si trova una cella di memoria. Il contenuto è il dato conservato nella cella.' },
      { sim: 'byte', da: 'Dall’unità 1.2.3', t: 'L’ordine little-endian', d: 'In ordine little-endian il byte meno significativo di un numero occupa la cella con l’indirizzo più basso.' }
    ],
    domanda: { d: 'Prima di proseguire: un registro di 64 bit quanti byte contiene, e quante cifre esadecimali occorrono per scriverlo?', o: [
      { t: '8 byte, 16 cifre', ok: true, fb: 'Sessantaquattro bit sono otto byte, e ogni byte si scrive con due cifre esadecimali.' },
      { t: '8 byte, 8 cifre', fb: 'Ogni byte richiede due cifre esadecimali, una per ciascun gruppo di quattro bit.' },
      { t: '64 byte, 128 cifre', fb: 'Sessantaquattro è il numero dei bit. I byte sono 64 diviso 8.' }
    ] }
  },
  idea: {
    titolo: 'Un registro con più nomi e la memoria fra parentesi',
    termini: ['registro generale', 'vista di un registro', 'operando', 'operando di memoria'],
    testo: [
      'Il modello x86-64 del corso comprende sedici registri di uso generale da 64 bit. Otto hanno nomi storici, RAX, RBX, RCX, RDX, RSI, RDI, RBP e RSP. Gli altri vanno da R8 a R15. In un [[registro generale]] si possono conservare, per esempio, un numero, un indirizzo oppure otto caratteri ASCII.',
      'Il nome EAX indica i 32 bit bassi di RAX, AX i 16 bit bassi e AL gli 8 bit bassi. Una porzione dotata di un nome si chiama [[vista di un registro|vista]]. Le viste si sovrappongono. Se cambia il byte AL, cambia anche il valore che si legge in AX, EAX e RAX. Esiste anche AH, che indica il secondo byte dal basso, cioè i bit da 8 a 15.',
      { fig: 'scena', w: 760, h: 172, titolo: 'Quattro viste a partire dal byte basso di RAX', nota: 'Il byte 0 è il meno significativo. Le quattro viste in figura comprendono rispettivamente uno, due, quattro e otto byte a partire dal byte 0.',
        els: SL.x86.registro('g', 0x1122334455667788n, { x: 60, y: 30, on: [0, 8] }).concat([
          SL.el.linea('lal', 494, 94, 550, 94, 'att'), SL.el.nota('nal', 566, 84, 'AL · 8 bit', 'mono', 'att'),
          SL.el.linea('lax', 432, 112, 550, 112, 'att'), SL.el.nota('nax', 566, 102, 'AX · 16 bit', 'mono', 'att'),
          SL.el.linea('lea', 308, 130, 550, 130, 'on'), SL.el.nota('nea', 566, 120, 'EAX · 32 bit', 'mono', 'on'),
          SL.el.linea('lra', 60, 148, 550, 148, 'on'), SL.el.nota('nra', 566, 138, 'RAX · 64 bit', 'mono', 'on')]) },
      'Una lettura lascia invariato il registro. Per una scrittura occorre distinguere tre casi. MOV in AL o AX conserva tutti i bit esterni alla vista. MOV in EAX scrive i 32 bit bassi e nello stesso momento azzera i 32 alti. MOV in RAX sostituisce tutti i 64 bit.',
      'Per esempio, dopo `mov eax, 0xFFFFFFFF` il registro RAX vale 0x00000000FFFFFFFF. Con il segno, i 32 bit di EAX rappresentano −1. In RAX lo zero nel bit 63 indica un numero positivo, 4 294 967 295. L’azzeramento della metà alta conserva il valore senza segno.',
      'Un [[operando]] è un dato letto o scritto dall’istruzione. Oltre ai registri e agli immediati si può usare un [[operando di memoria]]. Le parentesi quadre racchiudono l’espressione che fornisce l’indirizzo iniziale. Con `mov al, [0x1000]` si legge un byte all’indirizzo 0x1000. Con `mov al, [rbx]` l’indirizzo è il contenuto di RBX. Se RBX vale 0x1000, `mov al, [rbx + 2]` legge il byte all’indirizzo 0x1002.',
      'Con `mov rax, rbx` si copia il valore di RBX in RAX. Con `mov rax, [rbx]` si leggono otto byte a partire dall’indirizzo contenuto in RBX, supponendo che siano tutti accessibili. Con AX bastano due byte. Se in ordine di indirizzo si trovano `CC DD`, AX riceve 0xDDCC perché il primo byte è il meno significativo.',
      'La quantità di dati richiesta dall’istruzione può differire da quella trasferita fra le memorie. Nell’esempio della dispensa una memoria veloce in SRAM conserva copie di gruppi di 64 byte provenienti dalla memoria principale in DRAM. Se il gruppo resta disponibile, una seconda lettura dello stesso byte o di uno vicino nello stesso gruppo evita un nuovo accesso alla DRAM. A cavallo di un confine possono servire due gruppi anche per leggere due soli byte.',
      'Un collegamento che trasferisce 64 bit alla volta trasporta 8 byte per volta. Servono quindi almeno otto trasferimenti per 64 byte. A 32 miliardi di byte al secondo il solo trasferimento richiede 2 ns. Se prima del trasferimento si attendono 100 ns, nel modello della dispensa il totale è 102 ns. I capitoli 4.4 e 6.1 approfondiscono i collegamenti e i livelli di memoria.'
    ]
  },
  esperimento: {
    faremo: [
      'Il registro RAX parte con otto byte FF. Una MOV scrive nella vista scelta. Si può usare un immediato oppure leggere i dati dalla memoria a partire dall’indirizzo 0x2000.',
      'Il conteggio distingue i byte scritti, quelli azzerati fuori dalla vista e quelli lasciati intatti. Un byte riscritto con lo stesso valore conta fra i byte scritti.'
    ],
    vedrai: [
      ['register', 'RAX prima', 'In alto: gli otto byte del registro prima dell’istruzione, con la vista scelta accesa.'],
      ['strati', 'RAX dopo', 'Al centro: gli otto byte dopo l’istruzione.'],
      ['tabella', 'Il conteggio', 'In basso, i byte della vista, quelli azzerati fuori dalla vista e quelli lasciati intatti.']
    ]
  },
  lab: {
    titolo: 'Scrittura in una vista di RAX',
    scena: { w: 860, h: 352 },
    atti: ['Il registro e l’istruzione', 'Lettura del dato', 'Effetto della scrittura'],
    controlli: [
      { id: 'dest', tipo: 'scelta', eti: 'Destinazione', opzioni: [['al', 'AL · 8 bit'], ['ax', 'AX · 16 bit'], ['eax', 'EAX · 32 bit'], ['rax', 'RAX · 64 bit']], valore: 'ax' },
      { id: 'fonte', tipo: 'scelta', eti: 'Sorgente', opzioni: [['imm', 'Immediato'], ['mem', 'Memoria, RBX = 0x2000']], valore: 'imm' },
      { id: 'b', tipo: 'num', eti: 'Valore immediato o primo byte in memoria', min: 0, max: 255, salti: [1, 16], valore: 171 }
    ],
    previsione: {
      domanda: (p) => 'RAX contiene 0xFFFFFFFFFFFFFFFF. Il processore esegue `mov ' + p.dest + ', ' + (p.fonte === 'mem' ? '[rbx]' : SL.x86.esa(p.b, 2)) + '`. Quanti byte di RAX restano intatti, cioè fuori sia dalla scrittura nella vista sia dall’eventuale azzeramento dei bit alti?',
      opzioni: () => [0, 4, 6, 7]
    },
    confronto: (pred, esito, p) => 'Byte intatti previsti ed effettivi, rispettivamente ' + pred + ' e ' + esito + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.dest === 'eax' ? 'La vista EAX comprende quattro byte. Gli altri quattro vengono azzerati, poiché una scrittura a 32 bit azzera la metà alta del registro.' : p.dest === 'rax' ? 'La vista RAX coincide con il registro intero, e tutti gli otto byte vengono quindi riscritti.' : 'La vista ' + p.dest.toUpperCase() + ' comprende ' + (p.dest === 'al' ? 'un byte' : 'due byte') + ', e le viste da 8 e da 16 bit conservano tutto il resto.'),
    costruisci(p) {
      const el = SL.el, X = SL.x86, passi = [];
      const bit = X.larghezza(p.dest), nb = bit / 8, NOME = p.dest.toUpperCase(), prima = 0xFFFFFFFFFFFFFFFFn;
      const memoria = p.fonte === 'mem', inMemoria = [p.b, 0xCD, 0xEF, 0x01, 0x23, 0x45, 0x67, 0x89];
      const letti = inMemoria.slice(0, nb);
      const valore = memoria ? letti.reduceRight((v, b) => (v << 8n) | BigInt(b), 0n) : BigInt(p.b);
      const dopo = X.scrivi(prima, bit, valore), azzerati = bit === 32 ? 4 : 0, conservati = 8 - nb - azzerati;
      const vista = [8 - nb, 8], dato = memoria ? '[rbx]' : X.esa(p.b, 2), largo = X.esa(valore, 2 * nb);
      const registro = X.esa(dopo, 16), istruzione = 'mov ' + p.dest + ', ' + dato;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 40, 0, 'RAX PRIMA DELL’ISTRUZIONE', 'mono')];
        X.registro('a', prima, { x: 40, y: 44, att: o.vista ? vista : null }).forEach((e) => els.push(e));
        els.push(el.box('ist', 580, 36, 250, 66, 'istruzione', istruzione, o.ist ? 'att' : '', { cls: 'stretta' }));
        const lettura = !o.scritto && memoria;
        els.push(el.nota('t2', 40, 116, lettura ? 'MEMORIA DA 0x2000 · INDIRIZZI CRESCENTI' : o.scritto ? 'RAX DOPO L’ISTRUZIONE' : 'BYTE DELLA DESTINAZIONE', 'mono'));
        if (lettura) {
          inMemoria.forEach((b, k) => els.push(el.cella('d' + k, 40 + k * 62, 160, 56, 50, X.esa2(b), o.largo && k < nb ? 'att' : '', { cls: 'minuta', so: '+' + k })));
        } else if (o.scritto) {
          X.registro('d', dopo, { x: 40, y: 160, att: o.fuori && azzerati ? [0, 4] : vista, on: vista }).forEach((e) => els.push(e));
        } else {
          for (let k = 0; k < 8; k++) els.push(el.cella('d' + k, 40 + k * 62, 160, 56, 50, '·', k >= 8 - nb && o.vista ? 'att' : 'off', { cls: 'minuta', so: 'byte ' + (7 - k) }));
        }
        if (el.testo) els.push(el.testo('lettura', o.scritto ? 'Dopo ' + istruzione + ', RAX = ' + registro + '.' :
          lettura ? 'RBX = 0x2000. Byte per indirizzi crescenti: ' + inMemoria.map(X.esa2).join(' ') + '.' : 'La MOV deve ancora scrivere in ' + NOME + '.'));
        els.push(el.box('dato', 580, 152, 250, 66, 'valore da scrivere', o.largo || '·', o.largo ? 'on' : '', { cls: 'stretta' }));
        els.push(el.box('c1', 40, 262, 250, 76, 'byte nella vista', o.conta ? String(nb) : '·', o.conta ? 'on' : '', { sim: 'strati', riga: true }));
        els.push(el.box('c2', 310, 262, 250, 76, 'azzerati fuori vista', o.conta > 1 ? String(azzerati) : '·', o.conta > 1 ? (azzerati ? 'att' : 'on') : '', { sim: 'conflitto', riga: true }));
        els.push(el.box('c3', 580, 262, 250, 76, 'byte intatti', o.conta > 1 ? String(conservati) : '·', o.conta > 1 ? 'on' : '', { sim: 'lucchetto', riga: true }));
        return els;
      };
      const hud = (k) => [['Destinazione', NOME + ' · ' + bit + ' bit', 'a'], ['Byte della vista', nb], ['Byte intatti', k == null ? '·' : k, 'c']];
      const P = (o, atto, titolo, testo, extra, k) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(k), els: quadro(o) }, extra));

      P({}, 0, 'Il registro prima', 'RAX contiene 0xFFFFFFFFFFFFFFFF: otto byte, tutti a FF. Il byte 0, a destra, è il meno significativo.');
      const opz = ['1', '2', '4', '8'];
      P({ ist: true, vista: true }, 0, 'La destinazione ' + NOME,
        'La MOV ha come destinazione ' + NOME + ', che comprende ' + (bit === 64 ? 'tutto RAX.' : 'i ' + bit + ' bit più bassi di RAX.') +
        (memoria ? ' RBX contiene l’indirizzo iniziale 0x2000. Gli otto byte mostrati sono leggibili.' : ' Il numero ' + dato + ' è scritto nell’istruzione.'),
        { calc: istruzione, chiedi: { d: 'Quanti byte del registro appartengono alla vista ' + NOME + '?', o: opz, g: opz.indexOf(String(nb)), no: NOME + ' indica ' + bit + ' bit. Ogni byte contiene otto bit.' } });
      P({ ist: true, vista: true, largo }, 1, memoria ? 'La lettura in memoria' : 'Il valore immediato',
        memoria ? (nb === 1 ? 'AL richiede il solo byte all’indirizzo 0x2000.' :
          'Si leggono ' + nb + ' byte da 0x2000 a ' + X.esa(0x2000 + nb - 1, 4) + '. Il primo è il meno significativo e compare a destra nella scrittura esadecimale.') :
          'Il numero ' + dato + ' vale ' + p.b + '. Per mostrarlo su ' + bit + ' bit ' + (nb === 1 ? 'bastano le due cifre indicate.' : 'si aggiungono zeri a sinistra. La larghezza dipende dalla destinazione.'),
        { calc: (memoria ? letti.map(X.esa2).join(' ') : dato) + ' → ' + largo,
          chiedi: { d: 'Quanti byte esterni alla vista saranno azzerati dalla MOV?', o: ['0', '4', '8'], g: azzerati ? 1 : 0,
            no: bit === 32 ? 'Scrivere in EAX azzera anche i quattro byte alti di RAX.' : bit === 64 ? 'RAX comprende già tutti gli otto byte.' : 'Una scrittura in ' + NOME + ' lascia intatti i byte esterni.' } });
      // La scrittura in EAX e l’azzeramento della metà alta sono un unico effetto architetturale.
      P({ vista: true, largo, scritto: true, conta: 2 }, 2, 'La scrittura in ' + NOME,
        'La MOV scrive ' + largo + ' in ' + NOME + '. ' + (bit === 32 ? 'La stessa istruzione azzera i quattro byte alti di RAX.' :
          bit === 64 ? 'Tutti gli otto byte provengono dal nuovo valore.' : 'I ' + conservati + ' byte alti conservano il valore FF.'),
        { calc: NOME + ' ← ' + largo }, conservati);
      P({ largo, scritto: true, fuori: true, conta: 2 }, 2, 'Il conteggio dei byte',
        'Degli otto byte di RAX, ' + nb + (nb === 1 ? ' appartiene' : ' appartengono') + ' alla vista. ' +
        (bit === 32 ? 'Altri quattro sono azzerati fuori dalla vista.' : 'La MOV non azzera alcun byte fuori dalla vista.') +
        (p.b === 255 ? ' Il byte 0 vale ancora FF, anche se è stato riscritto.' : ''),
        { calc: 'byte intatti: 8 − ' + nb + ' − ' + azzerati + ' = ' + conservati }, conservati);
      P({ largo, scritto: true, conta: 2 }, 2, 'Il valore finale di RAX', 'Il registro completo vale ' + registro + '. ' +
        (memoria ? 'RBX contiene ancora l’indirizzo 0x2000 e i byte in memoria sono invariati.' : 'La scrittura ha interessato ' + (8 - conservati) + ' byte del registro, compresi quelli eventualmente azzerati fuori dalla vista.'),
        { calc: 'RAX = ' + registro }, conservati);
      return { passi, esito: conservati };
    }
  },
  bilancio: {
    regola: [
      'Un registro generale ha 64 bit e più nomi. Per RAX: EAX indica i 32 bit più bassi, AX i 16 più bassi, AL gli 8 più bassi. Le viste sono porzioni sovrapposte dello stesso registro.',
      'Una scrittura in una vista da 8 o da 16 bit conserva gli altri bit. Una scrittura in una vista da 32 bit azzera i 32 bit alti. In una MOV con sorgente in memoria le parentesi quadre delimitano l’espressione che fornisce l’indirizzo dei dati.'
    ],
    errori: [
      ['Ritenere che EAX e RAX siano registri diversi.', 'Sono due nomi del medesimo registro: EAX è la metà bassa di RAX.'],
      ['Trascurare l’azzeramento della metà alta.', 'Dopo `mov eax, 1` RAX vale 1, qualunque fosse il contenuto precedente. Dopo `mov ax, 1` i sei byte alti restano invariati.'],
      ['Confondere `rbx` e `[rbx]`.', 'Senza parentesi si impiega il contenuto del registro. Con le parentesi tale contenuto diventa un indirizzo, e il dato proviene dalla memoria.']
    ],
    saFare: ['Indicare quali bit di RAX corrispondono a EAX, AX e AL.', 'Prevedere il contenuto di RAX dopo una scrittura in una sua vista.', 'Distinguere un operando registro da un operando di memoria.'],
    esercizi: [
      { d: 'RAX contiene 0x1122334455667788. Il processore esegue `mov eax, 0x99`. Quanto vale RAX dopo l’istruzione? Si risponda in esadecimale.', segnaposto: 'Un numero esadecimale', giuste: ['0x99', '99', '99h', '0x0000000000000099', '0000000000000099', '0x00000099', '00000099'],
        ok: 'La vista EAX riceve 0x00000099, e la scrittura a 32 bit azzera la metà alta: RAX vale 0x0000000000000099.',
        diagnosi: [
          { se: ['0x1122334400000099', '1122334400000099'], msg: 'È stata conservata la metà alta. Una scrittura in EAX azzera i 32 bit alti di RAX.' },
          { se: ['0x1122334455667799', '1122334455667799'], msg: 'È stato sostituito un solo byte, come in una scrittura in AL. La vista EAX comprende quattro byte, e la sua scrittura azzera anche gli altri quattro.' },
          { se: ['0x1122334455660099', '1122334455660099'], msg: 'Sono stati sostituiti due byte, come in una scrittura in AX. La destinazione è in questo caso EAX.' }
        ],
        altro: 'Il valore è diverso. Si stabilisca quanti byte comprende EAX e che cosa accade ai byte esterni alla vista.',
        indizi: ['EAX indica i quattro byte più bassi di RAX.', 'Su 32 bit il valore 0x99 si scrive 0x00000099.', 'Una scrittura in una vista da 32 bit azzera i quattro byte alti.'],
        svolgimento: ['Vista: EAX, quattro byte.', 'Valore di EAX dopo la copia: 0x00000099.', 'Metà alta: azzerata dalla scrittura a 32 bit.', 'RAX = 0x0000000000000099.'] },
      { d: 'RBX contiene 0x2000. In memoria, all’indirizzo 0x2000, si trova il byte 0x41. Che cosa contiene AL dopo `mov al, [rbx]`?', guida: 'Si scelga la risposta.', o: [
        { t: '0x41', ok: true, fb: 'Le parentesi quadre fanno impiegare il contenuto di RBX come indirizzo. Il byte copiato è quello che si trova in memoria a 0x2000.' },
        { t: '0x00', fb: 'Questo è il byte più basso di RBX. Con le parentesi quadre il dato proviene dalla memoria.' },
        { t: '0x20', fb: '0x20 è il secondo byte di RBX a partire dal basso. Il processore usa l’intero valore di RBX come indirizzo e legge il dato in memoria.' }] }
    ],
    sfida: ['cslez2_1_05_random_assembly_05', 'Bus, indirizzi e trasferimenti di dati']
  }
});
