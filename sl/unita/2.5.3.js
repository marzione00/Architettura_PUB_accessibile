'use strict';
SL.registra('2.5.3', {
  titolo: 'I/O tramite descrittori di file',
  obiettivo: 'Obiettivo: usare i conteggi restituiti da read e write per copiare soltanto i byte letti e riprendere una scrittura parziale.',
  concetti: [['file', 'Descrittori'], ['memory', 'Il buffer'], ['puntatore', 'Trasferimenti parziali']],
  filigrana: ['file', 'memory', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'gate', da: 'Dall’unità 2.5.1', t: 'Il servizio write', d: 'Per write si preparano il numero 1 in RAX, il descrittore in RDI, l’indirizzo in RSI e la lunghezza in RDX. In caso di successo RAX indica quanti byte sono stati scritti.' },
      { sim: 'input', da: 'Dalle unità 1.1.1 e 1.7.6', t: 'Canali standard', d: 'Un programma avviato dalla shell dispone di solito di un ingresso standard e di due uscite, una delle quali per i messaggi di errore.' },
      { sim: 'puntatore', da: 'Dall’unità 2.3.5', t: 'Puntatore', d: 'Un valore che contiene un indirizzo. La somma di un numero di byte lo fa avanzare nella memoria.' }
    ],
    domanda: { d: 'Prima di proseguire: che cosa contiene RAX dopo una chiamata a write conclusa senza errori?', o: [
      { t: 'Il numero di byte scritti', ok: true, fb: 'Il kernel scrive in RAX il numero di byte effettivamente consegnati.' },
      { t: 'Il numero del servizio, cioè 1', fb: 'È il contenuto di RAX prima di SYSCALL. Al ritorno il kernel lo ha sostituito con il risultato.' },
      { t: 'L’indirizzo del messaggio', fb: 'L’indirizzo è contenuto in RSI. In RAX è restituito il numero di byte scritti.' }
    ] }
  },
  idea: {
    titolo: 'Il numero di byte restituito dal kernel',
    termini: ['descrittore di file', 'buffer', 'trasferimento parziale'],
    testo: [
      'Il programma indica un file aperto, un terminale o una connessione di rete con un [[descrittore di file]], un intero non negativo valido per quel processo. Per convenzione 0 indica l’ingresso standard, 1 l’uscita standard e 2 l’uscita di errore. Chi avvia il programma può reindirizzarli o chiuderli.',
      'Su Linux x86-64 `read` (servizio 0) e `write` (servizio 1) ricevono il descrittore in RDI, l’indirizzo di una zona di memoria detta [[buffer]] in RSI e il numero massimo di byte in RDX. La lettura deposita i dati nel buffer, la scrittura li preleva.',
      'In caso di successo RAX indica quanti byte sono stati trasferiti. Se il conteggio è positivo e inferiore alla richiesta si ha un [[trasferimento parziale]]. Per esempio, una lettura di otto byte da un file in cui ne restano cinque può restituire cinque. Una scrittura può riuscire solo in parte se si esaurisce lo spazio sul dispositivo.',
      { fig: 'celle', titolo: 'Un buffer di otto byte dopo una lettura che ne ha restituiti cinque', nota: 'Le prime cinque celle contengono i byte letti. Le ultime tre conservano il contenuto precedente, e vanno escluse.', celle: [
        { so: '0x7000', v: 'L', st: 'on' }, { so: '0x7001', v: 'I', st: 'on' }, { so: '0x7002', v: 'N', st: 'on' }, { so: '0x7003', v: 'U', st: 'on' }, { so: '0x7004', v: 'X', st: 'on' }, { so: '0x7005', v: '?', st: '' }, { so: '0x7006', v: '?', st: '' }, { so: '0x7007', v: '?', st: '' }] },
      'Su un file ordinario, quando si richiede almeno un byte, il risultato zero di `read` indica che la posizione di lettura ha raggiunto o superato la fine del file. Una richiesta di zero byte può restituire zero anche se ci sono ancora dati da leggere.',
      'Dopo una lettura di cinque byte, il programma copia il valore 5 da RAX a RDX prima di caricare in RAX il numero di `write`. Se la prima scrittura ne trasferisce due, la seconda parte da 0x7002 e ne richiede tre. A ogni scrittura riuscita il programma avanza di quanto ha scritto e sottrae la stessa quantità dal conteggio residuo.',
      'Un risultato negativo di `read` o `write` richiede una gestione dell’errore. Usarlo come lunghezza senza segno produrrebbe un conteggio enorme. Se una scrittura di lunghezza positiva restituisce zero, ripeterla senza ulteriori controlli rischia di bloccare il programma in un ciclo senza progresso.'
    ]
  },
  esperimento: {
    faremo: [
      'Il programma legge da un file ordinario nel buffer di otto byte a 0x7000. L’esperimento segue un solo blocco, anche quando il file contiene più di otto byte.',
      'Il numero di byte disponibili determina quanto entra nel buffer. Il limite della prima scrittura determina se occorre una seconda chiamata. Con il file vuoto la copia termina già alla lettura.'
    ],
    vedrai: [
      ['file', 'Il file e l’uscita', 'In alto i byte che restano nel file, in basso quelli già giunti all’uscita.'],
      ['memory', 'Il buffer', 'Al centro: le otto celle del buffer con i rispettivi indirizzi, e un segno sotto la cella indicata da RSI.'],
      ['register', 'I registri', 'A destra: RAX, RSI e RDX, e il numero di byte ancora da scrivere.']
    ]
  },
  lab: {
    titolo: 'Una lettura, una scrittura e i byte residui',
    scena: { w: 860, h: 372 },
    atti: ['La lettura', 'La scrittura', 'Il resto', 'Il blocco copiato'],
    controlli: [
      { id: 'cap', tipo: 'scelta', eti: 'Byte rimasti nel file', opzioni: [[0, '0'], [3, '3'], [5, '5'], [8, '8'], [12, '12']], valore: 5 },
      { id: 'out', tipo: 'scelta', eti: 'Limite della prima scrittura', opzioni: [[2, '2'], [5, '5'], [8, '8']], valore: 2 }
    ],
    nota: 'Nel modello read trasferisce il minimo fra 8 e i byte disponibili. La prima write accetta il minimo fra la richiesta e il limite scelto. La seconda accetta l’intero residuo.',
    previsione: {
      domanda: (p) => 'Nel file restano ' + p.cap + ' byte. Il programma ne richiede 8 e offre quelli letti all’uscita, con un limite iniziale di ' + p.out + ' byte. Quanti byte del blocco richiedono una seconda scrittura?',
      opzioni: (p) => { const r = Math.min(8, p.cap), w = Math.min(r, p.out); return Array.from(new Set([r - w, 8 - w, r, 0, w, 1])).slice(0, 4).sort((a, b) => a - b).map((v) => [v, String(v)]); }
    },
    confronto: (pred, esito, p) => { const r = Math.min(8, p.cap); return 'Previsione ' + pred + '. ' + (r ? 'Dopo la prima scrittura il residuo era di ' + r + ' − ' + (r - esito) + ' = ' + esito + ' byte.' : 'La lettura ha restituito zero. Nessun byte richiede una scrittura.'); },
    costruisci(p) {
      const el = SL.el, passi = [], FILE = 'LINUXSYSTEMS'.slice(0, p.cap), r = Math.min(8, p.cap), w1 = Math.min(r, p.out), resto = r - w1, HA = (a) => '0x' + a.toString(16).toUpperCase();
      const st = { letti: 0, scritti: 0, rax: 0, rsi: '0x7000', rdx: 8, call: '·' };
      const quadro = (o) => {
        const els = [el.nota('n1', 20, 0, 'FILE, DESCRITTORE 3 · ' + (p.cap ? 'BYTE LETTI ATTENUATI' : 'VUOTO'), 'mono'), el.nota('n2', 20, 92, 'BUFFER DEL PROGRAMMA', 'mono'), el.nota('n3', 20, 218, 'USCITA, DESCRITTORE 1', 'mono')];
        for (let j = 0; j < p.cap; j++) els.push(el.cella('f' + j, 20 + j * 46, 24, 40, 40, FILE[j], j < st.letti ? 'off' : o.leggo ? (j < r ? 'att' : '') : 'on', { piccola: true }));
        for (let j = 0; j < 8; j++) els.push(el.cella('b' + j, 20 + j * 68, 118, 62, 44, j < st.letti ? FILE[j] : '?', j >= st.letti ? '' : j < st.scritti ? 'on' : 'att', { piccola: true, gi: HA(0x7000 + j) }));
        els.push(el.cursore('cur', 20 + (parseInt(st.rsi, 16) - 0x7000) * 68, 188, 62));
        for (let j = 0; j < 8; j++) els.push(el.cella('u' + j, 20 + j * 46, 242, 40, 40, j < st.scritti ? FILE[j] : '·', j < st.scritti ? (o.scrivo && j >= o.scrivo[0] ? 'att' : 'on') : 'off', { piccola: true }));
        els.push(el.box('rax', 600, 24, 240, 58, 'RAX', st.rax == null ? '·' : String(st.rax), o.rax ? 'att' : '', { cls: 'stretta' }),
          el.box('rsi', 600, 92, 240, 58, 'RSI, indirizzo di partenza', st.rsi, o.rsi ? 'att' : 'on', { cls: 'stretta' }),
          el.box('rdx', 600, 160, 240, 58, 'RDX, numero massimo', String(st.rdx), o.rdx ? 'att' : 'on', { cls: 'stretta' }),
          el.box('res', 600, 228, 240, 58, 'byte ancora da scrivere', String(st.letti - st.scritti), o.resto ? 'att' : '', { cls: 'stretta' }),
          el.box('call', 20, 304, 820, 58, 'chiamata e valore restituito', st.call, o.call ? 'att' : '', { cls: 'stretta' }));
        if (el.testo) {
          els.forEach(e => { if (e.t === 'nota' || e.t === 'cella') e.desc = false; });
          const dati = (s) => s ? '«' + s + '»' : 'nessun byte';
          els.push(el.testo('dati', 'File sul descrittore 3. ' + (FILE.length > st.letti ? 'Da leggere «' + FILE.slice(st.letti) + '».' : 'Nessun byte da leggere.') + ' Buffer da 0x7000 a 0x7007. ' + (st.letti ? 'La lettura ha copiato «' + FILE.slice(0, st.letti) + '».' : 'Nessun dato copiato.') + ' Celle invariate, ' + (8 - st.letti) + '. Il cursore indica ' + st.rsi + '. Uscita 1, ' + dati(FILE.slice(0, st.scritti)) + '. Ancora da scrivere, ' + dati(FILE.slice(st.scritti, st.letti)) + '.'));
        }
        return els;
      };
      const hud = () => [['Letti', String(st.letti), 'a'], ['Scritti', String(st.scritti)], ['Da scrivere', String(st.letti - st.scritti), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      const o0 = Array.from(new Set([r, 8, p.cap, 0, 1])).sort((a, b) => a - b);
      st.call = 'read(3, 0x7000, 8)';
      P({ leggo: true, call: true, rdx: true }, 0, 'La richiesta di lettura', 'Il programma seleziona read con RAX = 0 e indica il file con RDI = 3. RSI contiene l’indirizzo 0x7000 e RDX la capacità del buffer, 8 byte.',
        { calc: 'read(3, 0x7000, 8)', chiedi: { d: 'Nel file restano ' + p.cap + ' byte e la richiesta è di 8. Quanti byte restituirà read?', o: o0.map(String), g: o0.indexOf(r), no: p.cap < 8 ? 'Il file ne ha soltanto ' + p.cap + ': la lettura si arresta a tale numero e restituisce ' + r + '.' : 'Il programma ha richiesto al massimo 8 byte: la lettura si arresta a 8.' } });
      st.letti = r; st.rax = r; st.call = 'read(3, 0x7000, 8) → ' + r;
      if (!r) {
        P({ rax: true, call: true }, 0, 'Fine del file', 'La richiesta era di otto byte e read ha restituito zero. Il buffer è rimasto invariato e il programma termina la copia senza chiamare write.', { calc: 'RAX = 0', esito: ['nessuna scrittura', 'si'] });
        return { passi, esito: 0 };
      }
      P({ rax: true, call: true }, 0, r < 8 ? 'Una lettura parziale' : 'Il buffer pieno', 'Il kernel ha copiato ' + r + ' byte nel buffer e ne restituisce il numero in RAX. ' + (r < 8 ? 'Le ultime ' + (8 - r) + ' celle conservano il contenuto precedente.' : p.cap > 8 ? 'Nel file ci sono ancora ' + (p.cap - 8) + ' byte da leggere.' : 'Con questa lettura sono stati prelevati tutti i byte del file.'), { calc: 'RAX = ' + r });
      const o2 = Array.from(new Set([w1, r, p.out, 0, 1])).sort((a, b) => a - b);
      st.rdx = st.rax; st.rax = 1; st.call = 'write(1, 0x7000, ' + r + ')';
      P({ rdx: true, call: true }, 1, 'La richiesta di scrittura', 'Il programma copia in RDX il conteggio restituito da read, ' + r + ', poi carica 1 in RAX per selezionare write e 1 in RDI per indicare l’uscita standard.' + (r < 8 ? ' Con RDX = 8 includerebbe anche dati estranei alla lettura.' : ''),
        { calc: 'write(1, 0x7000, ' + r + ')', chiedi: { d: 'L’uscita accetta al più ' + p.out + ' byte, e la richiesta è di ' + r + '. Quanti byte restituirà write?', o: o2.map(String), g: o2.indexOf(w1), no: w1 < r ? 'L’uscita ne accetta soltanto ' + p.out + ': la scrittura si arresta a tale numero e restituisce ' + w1 + '.' : 'L’uscita può accettarli tutti: la scrittura restituisce ' + r + '.' } });
      st.scritti = w1; st.rax = w1; st.call = 'write(1, 0x7000, ' + r + ') → ' + w1;
      const o3 = [0x7000, 0x7000 + w1, 0x7000 + r];
      P({ rax: true, call: true, resto: true, scrivo: [0] }, 1, resto ? 'Una scrittura parziale' : 'Una scrittura completa', 'La prima scrittura ha trasferito ' + w1 + ' byte su ' + r + '. ' + (resto ? (resto === 1 ? 'Resta da scrivere un byte.' : 'Restano da scrivere ' + resto + ' byte.') : 'La scrittura del blocco è completa.'),
        Object.assign({ calc: 'RAX = ' + w1 }, resto ? { chiedi: { d: 'I primi ' + w1 + ' byte sono già in uscita. Da quale indirizzo deve riprendere la scrittura?', o: o3.map(HA), g: 1, no: 'Il primo byte ancora da scrivere si trova ' + w1 + ' posizioni dopo l’inizio del buffer: 0x7000 + ' + w1 + ' = ' + HA(0x7000 + w1) + '.' } } : {}));
      if (resto) {
        st.rsi = HA(0x7000 + w1); st.rdx = resto; st.rax = 1; st.call = 'write(1, ' + st.rsi + ', ' + resto + ')';
        P({ rsi: true, rdx: true, call: true }, 2, 'Il primo byte ancora da scrivere', 'Il programma somma il risultato di write a RSI e lo sottrae da RDX. L’indirizzo diventa ' + st.rsi + ' e il conteggio scende a ' + resto + '. Ora può ricaricare 1 in RAX per la seconda write.', { calc: '0x7000 + ' + w1 + ' = ' + st.rsi + ' · ' + r + ' − ' + w1 + ' = ' + resto });
        st.scritti = r; st.rax = resto; st.call = 'write(1, ' + st.rsi + ', ' + resto + ') → ' + resto;
        P({ rax: true, call: true, resto: true, scrivo: [w1] }, 2, 'Il resto in uscita', 'Con la seconda scrittura l’uscita accetta ' + (resto === 1 ? 'l’ultimo byte.' : 'gli ultimi ' + resto + ' byte.') + ' Il conteggio restituito in RAX, ' + resto + ', coincide con la lunghezza richiesta.', { calc: 'RAX = ' + resto });
      }
      P({ resto: true }, 3, 'Il blocco copiato', 'Il programma ha completato la copia del blocco di ' + r + ' byte. ' + (p.cap > r ? 'I ' + (p.cap - r) + ' byte ancora nel file richiedono una nuova lettura.' : 'A file invariato, la prossima lettura di otto byte restituirà zero.'), { calc: 'richiesti 8 · letti ' + r + ' · scritti subito ' + w1, esito: ['residuo dopo la prima write = ' + resto, 'si'] });
      return { passi, esito: resto };
    }
  },
  bilancio: {
    regola: [
      'Quando read o write ha successo, RAX contiene il numero di byte trasferiti. Su un file ordinario una lettura di lunghezza positiva che restituisce zero segnala la fine del file.',
      'Un risultato positivo di read dà la lunghezza da passare a write. Dopo ogni scrittura parziale l’indirizzo avanza del numero di byte scritti e il conteggio si riduce della stessa quantità.'
    ],
    errori: [
      ['Scrivere tanti byte quanti ne contiene il buffer.', 'Se la lettura ha restituito 5 byte su 8, le ultime tre celle contengono dati precedenti. Vanno scritti 5 byte.'],
      ['Ignorare il valore restituito da write.', 'Una scrittura di 5 byte che ne restituisce 2 ne ha lasciati 3 nel buffer. Senza una seconda chiamata vanno perduti.'],
      ['Ripetere la scrittura dall’inizio del buffer.', 'I primi byte sono già stati scritti. Una ripresa dall’inizio li farebbe comparire due volte.']
    ],
    saFare: ['Leggere il valore restituito da read e impiegarlo come conteggio per write.', 'Riconoscere una scrittura parziale dal valore restituito.', 'Calcolare indirizzo e conteggio della scrittura successiva.'],
    esercizi: [
      { d: 'Un programma richiede 16 byte e read restituisce 10. La scrittura che segue riceve tutti i byte letti, e l’uscita ne accetta 4. Quanti byte restano da scrivere?', segnaposto: 'Un numero', giuste: ['6', 'sei'],
        ok: 'La lettura restituisce 10 byte. La scrittura ne offre 10 e ne consegna 4: ne restano 6.',
        diagnosi: [
          { se: ['12'], msg: 'In tal modo il calcolo parte da 16, i byte richiesti. La lettura ne ha restituiti 10, ed è questo il numero offerto alla scrittura.' },
          { se: ['10'], msg: 'Dieci sono i byte letti. Quattro sono già stati scritti.' },
          { se: ['4'], msg: 'Quattro sono i byte scritti. La domanda riguarda quelli rimasti.' }
        ],
        altro: 'Il residuo si ottiene sottraendo i byte già scritti dal numero di byte letti.',
        indizi: ['La richiesta di 16 byte indica il massimo.', 'La lettura ne ha trasferiti 10 e la scrittura ne ha accettati 4.', 'Il residuo vale 10 − 4.'],
        svolgimento: ['Lettura: richiesti 16, ricevuti 10.', 'Scrittura: offerti 10, accettati 4.', 'Restano 10 − 4 = 6 byte.'] },
      { d: 'Una scrittura di 10 byte a partire dall’indirizzo 0x7000 restituisce 4. Come vanno impostati RSI e RDX per la chiamata successiva?', guida: 'Si scelga la risposta.', o: [
        { t: 'RSI = 0x7004, RDX = 6', ok: true, fb: 'L’indirizzo avanza dei 4 byte già scritti, e il conteggio scende a 10 − 4 = 6.' },
        { t: 'RSI = 0x7000, RDX = 6', fb: 'Il conteggio è corretto. Con una ripresa da 0x7000, tuttavia, i primi byte sarebbero scritti una seconda volta e gli ultimi resterebbero nel buffer.' },
        { t: 'RSI = 0x7004, RDX = 10', fb: 'L’indirizzo è corretto. Con un conteggio di 10 la scrittura oltrepasserebbe la fine dei dati, fino a 0x700D.' }] }
    ],
    sfida: ['cslez2_5_02_random_assembly_02', 'Lettura in un buffer e scrittura di porzioni']
  }
});
