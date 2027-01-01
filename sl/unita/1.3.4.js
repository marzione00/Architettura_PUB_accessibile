'use strict';
SL.registra('1.3.4', {
  titolo: 'Formati binari, validazione e contesto',
  obiettivo: 'Obiettivo: verificare se i byte ricevuti bastano per leggere un campo e determinare la posizione finale del cursore.',
  concetti: [['tabella', 'Campo'], ['puntatore', 'Cursore'], ['scudo', 'Validazione']],
  filigrana: ['scudo', 'tabella', 'file'],
  richiami: {
    carte: [
      { sim: 'pixel', da: 'Dalle unità 1.3.1 e 1.3.3', t: 'I parametri di lettura', d: 'Il numero di pixel per riga permette di separare le righe. La frequenza di campionamento determina il tempo fra due misure.' },
      { sim: 'char', da: 'Dall’unità 1.2.4', t: 'I codici ASCII', d: 'Le lettere maiuscole hanno codici da 65 a 90: la P è 0x50, la N è 0x4E, la G è 0x47.' },
      { sim: 'puntatore', da: 'Dall’unità 1.1.2', t: 'Lo spostamento', d: 'La posizione di un byte si indica con la distanza dal primo, che ha spostamento zero.' }
    ],
    domanda: { d: 'Un lettore conosce il numero di campioni di una registrazione mono e la loro profondità. Quale dato gli serve per calcolarne la durata?', o: [
      { t: 'Il numero di byte per campione', fb: 'La profondità permette già di ricavare questo dato. Occorre stabilire quanti campioni riprodurre al secondo.' },
      { t: 'La frequenza di campionamento', ok: true, fb: 'Dividendo il numero di campioni per la frequenza in hertz si ottiene la durata in secondi.' },
      { t: 'Il valore del primo campione', fb: 'Il primo valore indica il livello del segnale in un istante. Per calcolare la durata serve il numero di misure al secondo.' }
    ] }
  },
  idea: {
    titolo: 'La lunghezza di un campo e i byte disponibili',
    termini: ['campo', 'larghezza', 'intestazione', 'firma', 'validazione', 'cursore'],
    testo: [
      'Un programma che registra un suono può scrivere nel file la frequenza di campionamento insieme ai dati audio. Il formato stabilisce come individuare e interpretare ogni parte del file. Una parte con un significato preciso prende il nome di [[campo]]. La sua [[larghezza]] indica quanto spazio occupa.',
      'Molti formati raccolgono all’inizio del file i campi che descrivono i dati successivi. Questo gruppo di campi costituisce l’[[intestazione]]. Per una registrazione PCM può indicare la frequenza di campionamento, la profondità e il numero di canali.',
      'Alcuni formati prevedono una sequenza iniziale di byte, detta [[firma]]. La firma PNG è `89 50 4E 47 0D 0A 1A 0A`. I byte `50 4E 47` corrispondono alle lettere «PNG» in ASCII. Il prefisso `25 50 44 46`, cioè «%PDF», suggerisce invece un documento PDF. Per stabilire se il file è valido occorre controllare anche la struttura dei dati che seguono.',
      'In un messaggio di testo la lunghezza può variare. Nel formato dell’esempio il primo byte indica il tipo di dato e il secondo dichiara quanti byte di contenuto leggere. Il valore 4 si riferisce ai soli byte del testo. Con i due byte dell’intestazione il messaggio ne occupa sei.',
      { fig: 'celle', titolo: 'Un messaggio con tipo, lunghezza e contenuto', nota: 'Il primo campo indica che il contenuto è un testo, il secondo che è lungo quattro byte.', celle: [
        { so: 'tipo', v: '01', st: 'amb', gi: 'byte 0' }, { so: 'lunghezza', v: '04', st: 'amb', gi: 'byte 1' }, { so: 'contenuto', v: 'S', st: 'on', gi: 'byte 2' }, { so: '', v: 'A', st: 'on', gi: 'byte 3' }, { so: '', v: 'L', st: 'on', gi: 'byte 4' }, { so: '', v: 'U', st: 'on', gi: 'byte 5' }] },
      'Se arrivano solo cinque byte, due formano l’intestazione e ne rimangono tre per il testo. Il lettore rileva che manca un byte e si ferma prima di leggere il contenuto. Questo controllo fa parte della [[validazione]], la verifica che i dati rispettino il formato.',
      'Il [[cursore]] indica lo spostamento da cui riprende la lettura. Parte da 0 e raggiunge 2 al termine dell’intestazione. Il lettore dell’esempio accetta il campo se la lunghezza dichiarata è minore o uguale al numero di byte rimasti. In caso contrario segnala che il campo è incompleto e lascia il cursore a 2.',
      'Se i sei byte sono tutti presenti, il lettore termina alla posizione 6, subito dopo il byte 5. Gli eventuali byte successivi restano da interpretare. Anche un campo di lunghezza corretta può contenere dati errati. Per esempio, un testo dichiarato UTF-8 deve rispettare anche le regole della codifica.'
    ]
  },
  esperimento: {
    faremo: [
      'Il lettore riceve sempre i due byte di intestazione. I controlli permettono di variare separatamente la lunghezza dichiarata e il numero di byte arrivati dopo l’intestazione.',
      'Con quattro byte dichiarati si possono confrontare tre casi. Se ne arrivano tre, il lettore rifiuta il campo. Se ne arrivano quattro, la lettura termina alla fine dei dati. Se ne arrivano cinque, resta un byte da interpretare.'
    ],
    vedrai: [
      ['memory', 'Il messaggio ricevuto', 'Ogni cella indica una posizione. Il punto interrogativo segnala un byte mancante.'],
      ['puntatore', 'Il cursore', 'Il valore «Cursore» e la barra indicano la posizione da cui riprendere la lettura.'],
      ['scudo', 'Il controllo', 'I tre riquadri riportano la lunghezza dichiarata, i byte ancora da leggere e l’esito della verifica.']
    ]
  },
  lab: {
    titolo: 'Un campo con la lunghezza dichiarata',
    scena: { w: 860, h: 300 },
    atti: ['Il messaggio', 'I campi di larghezza fissa', 'La validazione', 'L’esito'],
    nota: 'Il numero di passi dipende dai dati: un campo accettato viene consumato un byte alla volta.',
    controlli: [
      { id: 'L', tipo: 'num', eti: 'Lunghezza dichiarata', min: 0, max: 6, salti: [1], valore: 4 },
      { id: 'R', tipo: 'num', eti: 'Byte dopo l’intestazione', min: 0, max: 6, salti: [1], valore: 5 }
    ],
    previsione: {
      domanda: (p) => 'Il cursore parte da 0. Dopo i due byte di intestazione restano ' + p.R + ' byte. Il campo ne richiede ' + p.L + '. Se è incompleto il lettore si ferma prima del contenuto. Quale posizione raggiunge il cursore?',
      opzioni: (p) => { const s = new Set([p.L <= p.R ? 2 + p.L : 2, 2, 2 + p.L, 2 + p.R, 0]); return Array.from(s).sort((a, b) => a - b); }
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'Posizione prevista ' + pred + ', posizione finale ' + esito + '. ') + (p.L > p.R ? 'I byte disponibili sono insufficienti. Il cursore resta a 2, subito dopo l’intestazione.' : 'Il campo è completo. Alla posizione 2 si aggiunge la lunghezza dichiarata, pari a ' + p.L + ' byte.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      const TESTO = 'SALUTI'.split('');
      const H = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
      const tot = 2 + p.R, ok = p.L <= p.R;
      let cur = 0, letti = 0, dich = null;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 40, 0, 'IL MESSAGGIO RICEVUTO · ' + tot + ' BYTE', 'mono')];
        for (let k = 0; k < tot; k++) els.push(el.cella('m' + k, 40 + k * 90, 46, 80, 58, k === 0 ? '0x01' : k === 1 ? H(p.L) : TESTO[k - 2], o.att === k ? 'att' : k < cur ? 'on' : '', { piccola: true, so: 'byte ' + k, gi: k === 0 ? 'tipo' : k === 1 ? 'lunghezza' : null }));
        if (o.oltre) for (let k = tot; k < 2 + p.L; k++) els.push(el.cella('x' + k, 40 + k * 90, 46, 80, 58, '?', 'err', { piccola: true, so: 'byte ' + k, gi: 'mai ricevuto' }));
        els.push(el.cursore('cu', 40 + cur * 90, 136, 80));
        if (el.testo) els.push(el.testo('pos', 'Cursore in posizione ' + cur + (cur === tot ? ', alla fine dei dati ricevuti.' : '.')));
        els.push(el.box('b1', 40, 196, 230, 76, 'lunghezza dichiarata', dich === null ? '·' : String(dich), o.box === 1 ? 'att' : '', { sim: 'tabella', riga: true }));
        els.push(el.box('b2', 300, 196, 230, 76, 'byte rimasti', dich === null ? '·' : String(tot - cur), o.box === 2 ? 'att' : '', { sim: 'memory', riga: true }));
        els.push(el.box('b3', 560, 196, 270, 76, 'esito', o.esito || '·', o.esito ? (o.male ? 'err' : 'on') : '', { sim: 'scudo', riga: true }));
        return els;
      };
      const hud = () => [['Cursore', cur, 'a'], ['Lunghezza dichiarata', dich === null ? '·' : dich], ['Byte del campo letti', letti, 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Ricezione del messaggio', 'Il lettore dispone di ' + tot + ' byte. Il cursore parte da 0. I primi due campi, tipo e lunghezza, richiedono un byte ciascuno.');
      P({ box: 2 }, 1, 'L’intestazione è completa', 'Servono almeno due byte per leggere l’intestazione. I ' + tot + ' byte ricevuti soddisfano la condizione.', { calc: '2 ≤ ' + tot + ' ?', esito: ['sì', 'si'] });
      cur = 1;
      P({ att: 0 }, 1, 'Il campo tipo', 'Il primo byte vale 0x01, che in questo formato significa «testo». Il campo è largo un byte, e il cursore avanza quindi di uno.', { calc: 'cursore: 0 + 1 = 1' });
      cur = 2; dich = p.L;
      P({ att: 1, box: 1 }, 1, 'Il campo lunghezza', 'Il secondo byte vale ' + H(p.L) + ': il messaggio dichiara un contenuto di ' + p.L + ' byte. La posizione 2 segna l’inizio del campo.',
        { calc: 'cursore: 1 + 1 = 2', chiedi: { d: 'Il campo dichiara ' + p.L + ' byte. Dalla posizione 2 sono disponibili ' + p.R + ' byte. Il campo è completo?', o: ['Sì, i byte sono tutti disponibili', 'No, ne mancano'], g: ok ? 0 : 1, no: ok ? 'I byte rimasti sono ' + p.R + ' e ne occorrono ' + p.L + ': sono sufficienti.' : 'I byte rimasti sono ' + p.R + ' e ne occorrono ' + p.L + ': ne mancano ' + (p.L - p.R) + '.' } });
      P({ box: 2, esito: ok ? 'campo accettato' : 'campo rifiutato', male: !ok }, 2, 'Il confronto', 'Sottraendo i due byte già letti dal totale si ottengono ' + p.R + ' byte disponibili. ' + (ok ? 'Il campo di ' + p.L + ' byte è completo.' : 'La lunghezza dichiarata supera il numero di byte disponibili.'),
        { calc: p.L + ' ≤ ' + p.R + ' ?', esito: [ok ? 'sì' : 'no', ok ? 'si' : 'no'] });
      if (ok) {
        for (let k = 0; k < p.L; k++) {
          const o = { att: cur, esito: 'campo accettato' };
          letti++; cur++;
          passi.push({ atto: 3, titolo: 'Byte ' + (k + 1) + ' di ' + p.L + ' del contenuto', testo: 'Il lettore legge «' + TESTO[k] + '» e il cursore avanza alla posizione ' + cur + '.', calc: 'cursore: ' + (cur - 1) + ' + 1 = ' + cur, hud: hud(), els: quadro(o) });
        }
        P({ esito: 'campo accettato' }, 3, 'Fine del campo', (p.L === 0 ? 'Il campo è vuoto e il cursore resta in posizione ' : 'Dopo la lettura di «' + TESTO.slice(0, p.L).join('') + '» il cursore raggiunge la posizione ') + cur + '. ' + (p.R === p.L ? 'La lettura ha raggiunto la fine dei dati.' : p.R - p.L === 1 ? 'Resta un byte da interpretare.' : 'Restano ' + (p.R - p.L) + ' byte da interpretare.'), { calc: 'cursore finale = 2 + ' + p.L + ' = ' + cur });
      } else {
        P({ esito: 'campo rifiutato', male: true, oltre: true }, 3, 'I byte mancanti', 'Il primo byte mancante avrebbe spostamento ' + tot + '. Ogni punto interrogativo indica una posizione oltre la fine dei dati ricevuti.', { calc: 'byte mancanti: ' + p.L + ' − ' + p.R + ' = ' + (p.L - p.R) });
        P({ esito: 'campo rifiutato', male: true }, 3, 'Il lettore con validazione si arresta', 'Il lettore rifiuta il campo prima di leggerne il contenuto. Il cursore resta in posizione 2, subito dopo l’intestazione.', { calc: 'cursore finale = 2' });
      }
      return { passi, esito: cur };
    }
  },
  bilancio: {
    regola: [
      'Un formato elenca i campi di un file: quali sono, in che ordine, con quale larghezza. L’intestazione descrive i dati che seguono.',
      'Una lunghezza dichiarata va confrontata con i byte effettivamente disponibili. Il cursore avanza soltanto quando il campo è completo.'
    ],
    errori: [
      ['Accettare senza verifica la lunghezza dichiarata.', 'Il numero scritto nel file può essere errato o falso. Fa fede soltanto quanto è stato effettivamente ricevuto.'],
      ['Accettare senza verifica l’estensione.', 'Il nome può cambiare. Quando il formato prevede una firma, si verificano sia la firma sia la struttura dei dati.'],
      ['Far avanzare il cursore su un campo rifiutato.', 'In questo lettore il cursore resta all’inizio del campo incompleto. La posizione indica dove riprendere se arrivano altri byte.']
    ],
    saFare: ['Riconoscere i campi di un messaggio e la loro larghezza.', 'Confrontare una lunghezza dichiarata con i byte disponibili.', 'Indicare la posizione del cursore dopo un campo accettato e dopo un campo rifiutato.'],
    esercizi: [
      { d: 'Un lettore ha ricevuto 10 byte e ha già letto i 4 dell’intestazione. L’intestazione dichiara 7 byte di contenuto. Quanti byte mancano per poterlo leggere?', segnaposto: 'Un numero di byte', giuste: ['1', 'uno'],
        ok: 'Restano 10 − 4 = 6 byte e ne occorrono 7.',
        diagnosi: [
          { se: ['6', 'sei'], msg: 'Sei sono i byte rimasti. È richiesto il numero dei byte mancanti per raggiungere i 7 dichiarati.' },
          { se: ['3', 'tre'], msg: 'I 4 byte di intestazione sono compresi nei 10 ricevuti. Si sottragga 4 da 10 e si confronti il risultato con 7.' },
          { se: ['0', 'zero'], msg: 'I byte rimasti sono meno di quelli dichiarati, e il campo è quindi incompleto.' }
        ],
        altro: 'Si contino i byte disponibili dalla posizione 4 in poi e si confronti il risultato con la lunghezza dichiarata.',
        indizi: ['Il cursore è sul byte 4.', 'I byte rimasti sono 10 − 4.', 'Ne occorrono 7 e ne sono disponibili 6.'],
        svolgimento: ['Byte rimasti: 10 − 4 = 6.', 'Byte dichiarati: 7.', 'Byte mancanti: 7 − 6 = 1. Il campo va rifiutato.'] },
      { d: 'Un file si chiama foto.png e comincia con i byte `25 50 44 46`, cioè con i caratteri «%PDF». Quale conclusione giustificano questi quattro byte?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il file è un PNG perché il nome termina in .png', fb: 'I primi quattro byte della firma PNG sono 89 50 4E 47. Il prefisso osservato è diverso.' },
        { t: 'Il prefisso suggerisce un PDF da verificare', ok: true, fb: 'I quattro caratteri sono compatibili con l’inizio di un PDF. Per confermarne la validità si deve esaminare il resto del file.' },
        { t: 'Il file è certamente un PDF valido', fb: 'Anche un file troncato subito dopo «%PDF» avrebbe questi quattro byte.' }] }
    ],
    sfida: ['lez03_05_multi_interpretation', 'Formato e interpretazione dei dati']
  }
});
