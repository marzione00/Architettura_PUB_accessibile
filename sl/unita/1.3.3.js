'use strict';
SL.registra('1.3.3', {
  titolo: 'Dimensionare una registrazione PCM',
  obiettivo: 'Obiettivo: calcolare il numero e la dimensione dei campioni di una registrazione PCM di durata nota.',
  concetti: [['suono', 'Campione'], ['clock', 'Frequenza'], ['byte', 'Byte']],
  filigrana: ['suono', 'clock', 'byte'],
  richiami: {
    carte: [
      { sim: 'pixel', da: 'Dall’unità 1.3.1', t: 'I canali di un’immagine RGB', d: 'Nel formato dell’esempio ogni pixel occupa tre byte. A ogni componente di colore corrisponde un byte.' },
      { sim: 'byte', da: 'Dall’unità 1.2.1', t: 'Bit e byte', d: 'Otto bit formano un byte. Con n bit sono possibili 2 elevato a n combinazioni.' },
      { sim: 'clock', da: 'Dall’unità 1.2.1', t: 'Dalla tensione al numero', d: 'Il ricevitore distingue due intervalli di tensione, uno per lo 0 e uno per l’1.' }
    ],
    domanda: { d: 'Prima di proseguire: quanti byte occorrono per scrivere un numero di 16 bit?', o: [
      { t: '1', fb: 'Un byte contiene 8 bit. Sedici bit ne occupano due.' },
      { t: '2', ok: true, fb: 'Sedici bit formano due gruppi di otto.' },
      { t: '16', fb: 'Sedici è il numero dei bit. I byte sono gruppi di otto bit.' }
    ] }
  },
  idea: {
    titolo: 'Il suono misurato a intervalli regolari',
    termini: ['campione', 'frequenza di campionamento', 'profondità', 'pcm'],
    testo: [
      'Il microfono converte le variazioni di pressione dell’aria in un segnale elettrico. Per registrarlo si misura la tensione a intervalli regolari. Il valore misurato in un istante prende il nome di [[campione]].',
      'La [[frequenza di campionamento]] indica quante misure si eseguono in un secondo per ciascun canale. Si esprime in hertz (Hz). A 48 000 Hz intercorre 1/48 000 di secondo fra due misure consecutive. In stereo, a ogni istante di misura si raccolgono due valori, uno per il canale sinistro e uno per il destro.',
      'Fra due misure consecutive un segnale che oscilla rapidamente può tornare allo stesso valore a ogni misura. I campioni sembrerebbero quelli di un segnale costante. Per ricostruire l’andamento del segnale occorre quindi limitarne le frequenze in rapporto alla frequenza di campionamento.',
      'La codifica [[pcm|PCM]] lineare approssima ogni valore con uno dei livelli disponibili, equidistanti fra loro. La [[profondità]] indica quanti bit rappresentano il livello scelto. A parità di intervallo, passare da 8 a 16 bit porta i livelli da 256 a 65 536 e riduce la distanza fra due livelli consecutivi.',
      { fig: 'celle', titolo: 'Un istante di una registrazione stereo a 16 bit', nota: 'I due byte del canale sinistro e i due del destro si riferiscono allo stesso istante.', celle: [
        { so: 'sinistro', v: '··', st: 'amb', gi: 'byte 0' }, { so: 'sinistro', v: '··', st: 'amb', gi: 'byte 1' }, { so: 'destro', v: '··', st: 'on', gi: 'byte 2' }, { so: 'destro', v: '··', st: 'on', gi: 'byte 3' }] },
      'Per calcolare lo spazio dei soli campioni, si suppone che i byte siano consecutivi, senza compressione né byte aggiuntivi. Un secondo di audio stereo a 48 000 Hz contiene 48 000 × 2 = 96 000 campioni. A 16 bit, ossia 2 byte per campione, occorrono 192 000 byte. Per 30 secondi occorrono 192 000 × 30 = 5 760 000 byte.',
      'Se il lettore riproduce questi dati a 24 000 Hz, consuma metà dei campioni al secondo e la registrazione dura un minuto. Se invece legge un solo byte per campione, separa i due byte che descrivono lo stesso livello e altera il segnale.'
    ]
  },
  esperimento: {
    faremo: [
      'La simulazione calcola lo spazio occupato dai campioni PCM per una durata da uno a otto secondi. Ogni campione occupa uno, due o tre byte secondo la profondità scelta.',
      'Il passaggio da uno a due canali, a parità di frequenza, profondità e durata, permette di confrontare le dimensioni di una registrazione mono e di una stereo.'
    ],
    vedrai: [
      ['suono', 'I tre livelli', 'I tre riquadri indicano i byte per campione, per istante di misura e per secondo.'],
      ['clock', 'I secondi', 'Ogni casella rappresenta un secondo della registrazione.'],
      ['byte', 'La dimensione', 'Il totale aumenta a ogni secondo registrato.']
    ]
  },
  lab: {
    titolo: 'Lo spazio occupato da un suono',
    scena: { w: 860, h: 330 },
    atti: ['I parametri', 'Un campione', 'Un istante', 'Un secondo', 'L’intera durata'],
    nota: 'Il numero di passi dipende dalla durata: ogni secondo registrato aggiunge un passo.',
    controlli: [
      { id: 'f', tipo: 'scelta', eti: 'Frequenza per canale (Hz)', opzioni: [[8000, '8000'], [22050, '22 050'], [44100, '44 100'], [48000, '48 000']], valore: 44100 },
      { id: 'c', tipo: 'scelta', eti: 'Canali', opzioni: [[1, 'Uno'], [2, 'Due']], valore: 2 },
      { id: 'b', tipo: 'scelta', eti: 'Bit per campione', opzioni: [[8, '8'], [16, '16'], [24, '24']], valore: 16 },
      { id: 's', tipo: 'num', eti: 'Durata', min: 1, max: 8, salti: [1], valore: 5, unita: 's' }
    ],
    previsione: {
      domanda: (p) => 'La registrazione dura ' + p.s + (p.s === 1 ? ' secondo' : ' secondi') + ', con ' + SL.num(p.f) + ' campioni al secondo per canale, ' + (p.c === 1 ? 'un canale' : 'due canali') + ' e ' + p.b + ' bit per campione. Quanti byte occupano i soli campioni PCM senza byte aggiuntivi?',
      opzioni: (p) => { const N = SL.num; const T = p.f * p.c * (p.b / 8) * p.s; const s = new Set([T, p.f * p.c * p.b * p.s, p.f * (p.b / 8) * p.s, p.f * p.c * (p.b / 8)]); if (s.size < 3) s.add(T * 2); if (s.size < 3) s.add(T * 4); return Array.from(s).sort((a, b) => a - b).map((v) => [v, N(v)]); }
    },
    confronto: (pred, esito, p) => {
      const N = SL.num;
      const dettaglio = pred === esito ? 'La previsione è corretta.' :
        pred === 8 * esito ? 'Questo è il totale in bit. Per ottenere i byte si divide per otto.' :
        'Il numero di campioni per canale è ' + N(p.f) + ' × ' + p.s + ' = ' + N(p.f * p.s) + '.';
      return dettaglio + ' Per ' + N(p.f * p.s * p.c) + ' campioni da ' + p.b / 8 + ' byte occorrono ' + N(esito) + ' byte.';
    },
    costruisci(p) {
      const el = SL.el, passi = [];
      const N = SL.num;
      const bc = p.b / 8, bi = bc * p.c, bs = bi * p.f;
      let liv = 0, sec = 0;
      const quadro = (o) => {
        o = o || {};
        const els = [
          el.box('cm', 40, 16, 200, 84, 'un campione', liv >= 1 ? bc + ' byte' : '·', o.att === 1 ? 'att' : liv >= 1 ? 'on' : '', { sim: 'suono' }),
          el.box('is', 300, 16, 200, 84, 'un istante', liv >= 2 ? bi + ' byte' : '·', o.att === 2 ? 'att' : liv >= 2 ? 'on' : '', { sim: 'bit' }),
          el.box('se', 560, 16, 260, 84, 'un secondo', liv >= 3 ? N(bs) + ' byte' : '·', o.att === 3 ? 'att' : liv >= 3 ? 'on' : '', { sim: 'clock' }),
          el.linea('l1', 240, 58, 300, 58, liv >= 2 ? 'on' : ''), el.linea('l2', 500, 58, 560, 58, liv >= 3 ? 'on' : ''),
          el.nota('n1', 246, 30, '× ' + p.c, 'mono', liv >= 2 ? 'on' : ''), el.nota('n2', 506, 30, '× f', 'mono', liv >= 3 ? 'on' : ''),
          el.nota('t2', 40, 126, 'I SECONDI REGISTRATI', 'mono')
        ];
        for (let k = 0; k < p.s; k++) els.push(el.cella('s' + k, 40 + k * 98, 156, 88, 50, (k + 1) + ' s', o.sec === k ? 'att' : k < sec ? 'on' : '', { piccola: true }));
        els.push(el.box('to', 40, 240, 480, 76, 'dimensione raggiunta', N(sec * bs) + ' byte', o.fine ? 'att' : sec ? 'on' : '', { sim: 'byte', riga: true }));
        return els;
      };
      const hud = () => [['Byte per campione', liv >= 1 ? bc : '·', 'a'], ['Byte per istante', liv >= 2 ? bi : '·'], ['Byte al secondo', liv >= 3 ? N(bs) : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'I quattro parametri', 'La registrazione dura ' + p.s + (p.s === 1 ? ' secondo' : ' secondi') + ' e ha ' + (p.c === 1 ? 'un canale' : 'due canali') + '. Per ciascun canale si acquisiscono ' + N(p.f) + ' campioni al secondo. La profondità è di ' + p.b + ' bit.',
        { chiedi: { d: 'Un campione è scritto con ' + p.b + ' bit. Quanti byte occupa?', o: p.b === 24 ? ['2', '3', '24'] : ['1', '2', String(p.b)], g: p.b === 8 ? 0 : 1, no: 'Un byte contiene otto bit, quindi ' + p.b + ' bit occupano ' + p.b + ' ÷ 8 byte.' } });
      liv = 1;
      P({ att: 1 }, 1, 'Un campione occupa ' + bc + ' byte', 'Ogni campione è un numero di ' + p.b + ' bit. Otto bit formano un byte, quindi il campione occupa ' + bc + ' byte.',
        Object.assign({ calc: p.b + ' ÷ 8 = ' + bc + ' byte' }, p.c === 2 ? { chiedi: { d: 'La registrazione è stereo. Quanti campioni vengono scritti a ogni istante?', o: ['1', '2', '4'], g: 1, no: 'A ogni istante si esegue una misura per ciascun canale. I canali sono due.' } } : {}));
      liv = 2;
      P({ att: 2 }, 2, 'Un istante occupa ' + bi + ' byte', p.c === 1
        ? 'In mono si scrive un solo campione per istante di misura. Occorre quindi spazio per ' + bc + ' byte.'
        : 'A ogni istante vengono scritti due campioni, uno per il canale sinistro e uno per il destro. Un istante occupa ' + bc + ' × 2 byte.', { calc: bc + ' × ' + p.c + ' = ' + bi + ' byte' });
      liv = 3;
      P({ att: 3 }, 3, 'Un secondo occupa ' + N(bs) + ' byte', 'In un secondo si ripetono ' + N(p.f) + ' misure per canale. A ogni istante di misura si registrano ' + bi + ' byte in totale.', { calc: bi + ' × ' + N(p.f) + ' = ' + N(bs) + ' byte' });
      for (let k = 0; k < p.s; k++) {
        sec = k + 1;
        P({ sec: k }, 4, 'Secondo ' + sec + ' di ' + p.s, 'In questo secondo si aggiungono ' + N(bs) + ' byte. Il totale sale a ' + N(sec * bs) + ' byte.', { calc: N(k * bs) + ' + ' + N(bs) + ' = ' + N(sec * bs) });
      }
      const T = bs * p.s;
      P({ fine: true }, 4, 'La dimensione completa', 'In ' + p.s + (p.s === 1 ? ' secondo' : ' secondi') + ' ogni canale fornisce ' + N(p.s * p.f) + ' campioni. In totale i campioni sono ' + N(p.s * p.f * p.c) + ' e occupano ' + N(T) + ' byte.', { calc: bc + ' × ' + p.c + ' × ' + N(p.f) + ' × ' + p.s + ' = ' + N(T) + ' byte' });
      return { passi, esito: T };
    }
  },
  bilancio: {
    regola: [
      'Un suono si conserva misurandolo a intervalli regolari. Ogni misura è un campione, scritto con un numero fisso di bit.',
      'Per i dati PCM senza byte aggiuntivi si moltiplicano i byte per campione, il numero di canali, la frequenza per canale in hertz e la durata in secondi. Il calcolo esclude le altre parti del file.'
    ],
    errori: [
      ['Lasciare la profondità in bit.', 'Il calcolo si esegue in byte: 16 bit sono 2 byte, 24 bit sono 3.'],
      ['Trascurare i canali.', 'A parità di durata, frequenza e profondità, i campioni stereo occupano il doppio dello spazio dei campioni mono.'],
      ['Confondere frequenza e durata.', 'La frequenza indica quante misure sono comprese in un secondo. La durata indica quanti secondi sono stati registrati.']
    ],
    saFare: ['Definire il campione e la frequenza di campionamento.', 'Calcolare i byte di un secondo di registrazione.', 'Calcolare la dimensione di una registrazione di durata data.'],
    esercizi: [
      { d: 'Una telefonata è registrata in PCM mono con 8000 campioni al secondo e 8 bit per campione. Quanti byte occupano i soli campioni di un minuto?', segnaposto: 'Un numero di byte', giuste: ['480000', '480 000', '480.000'],
        ok: 'Un secondo occupa 8000 byte, e un minuto ne contiene sessanta.',
        diagnosi: [
          { se: ['8000', '8 000', '8.000'], msg: 'Il valore indicato è la dimensione di un secondo. Un minuto dura sessanta secondi.' },
          { se: ['3840000', '3 840 000', '3.840.000'], msg: '3 840 000 è il totale in bit. Con 8 bit per campione ogni campione occupa un byte.' },
          { se: ['64000', '64 000', '64.000'], msg: '64 000 è il numero di bit per secondo. Si converta in byte e si tenga conto dei 60 secondi.' }
        ],
        altro: 'Il numero è diverso. Si calcolino dapprima i byte di un secondo, e si moltiplichi poi per i secondi di un minuto.',
        indizi: ['Un campione di 8 bit occupa un byte.', 'In un secondo i campioni sono 8000, su un solo canale.', 'Un minuto contiene 60 secondi.'],
        svolgimento: ['Un campione: 8 ÷ 8 = 1 byte. Un istante, con un canale: 1 byte.', 'Un secondo: 1 × 8000 = 8000 byte.', 'Un minuto: 8000 × 60 = 480 000 byte.'] },
      { d: 'Due registrazioni PCM hanno la stessa profondità e la stessa durata. La prima è stereo a 22 050 Hz per canale, la seconda mono a 44 100 Hz. Come cambia lo spazio occupato dai campioni passando dalla prima alla seconda?', guida: 'Si scelga la risposta.', o: [
        { t: 'Raddoppia', fb: 'La frequenza raddoppia, mentre i canali si dimezzano.' },
        { t: 'Resta uguale', ok: true, fb: 'In un secondo si raccolgono 2 × 22 050 = 44 100 campioni in stereo e 1 × 44 100 = 44 100 in mono.' },
        { t: 'Si dimezza', fb: 'I canali si dimezzano, mentre la frequenza raddoppia.' }] }
    ]
  }
});
