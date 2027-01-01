'use strict';
SL.registra('1.3.1', {
  titolo: 'La codifica come accordo tra significato e byte',
  obiettivo: 'Obiettivo: trovare il byte di una componente di colore a partire dalla riga e dalla colonna di un pixel.',
  concetti: [['pixel', 'Pixel'], ['byte', 'Byte'], ['puntatore', 'Spostamento']],
  filigrana: ['pixel', 'byte', 'memory'],
  richiami: {
    carte: [
      { sim: 'char', da: 'Dall’unità 1.2.4', t: 'La codifica', d: 'Il byte 0x41 vale 65 come numero naturale. Letto secondo la tabella ASCII rappresenta la lettera A.' },
      { sim: 'byte', da: 'Dall’unità 1.2.1', t: 'Il byte', d: 'Con otto bit si possono rappresentare i 256 numeri interi da 0 a 255.' },
      { sim: 'puntatore', da: 'Dall’unità 1.1.2', t: 'Lo spostamento', d: 'Distanza di una cella dalla prima della fila. La prima cella ha spostamento zero.' }
    ],
    domanda: { d: 'Qual è il valore massimo che si ottiene sommando i pesi degli otto bit di un byte?', o: [
      { t: '256', fb: 'Le combinazioni sono 256 e la prima è lo zero. Il massimo è quindi 255.' },
      { t: '255', ok: true, fb: 'Le 256 combinazioni rappresentano i numeri da 0 a 255.' },
      { t: '128', fb: 'Il numero 128 è il peso del bit più a sinistra. Con tutti i bit a 1 si raggiunge 255.' }
    ] }
  },
  idea: {
    titolo: 'L’immagine come fila di byte',
    termini: ['pixel', 'canale'],
    testo: [
      'Il byte `0x41` può rappresentare anche il livello di grigio di un punto di un’immagine. In una scala da 0 (nero) a 255 (bianco), il valore 65 indica un grigio scuro. Per ricostruire l’immagine occorre sapere a quale punto corrisponde ciascun byte.',
      'In un’immagine a griglia ogni elemento, o [[pixel]], occupa una posizione individuata da una colonna e da una riga. Per descriverne il colore, il formato RGB usa tre componenti, dette [[canale|canali]]. Le iniziali inglesi indicano il rosso (red), il verde (green) e il blu (blue).',
      'Nel formato qui adottato ogni canale occupa un byte. Il valore 0 indica il livello minimo e 255 il massimo. La terna (255, 0, 0) dà il rosso pieno. Portando al massimo anche il verde si ottiene il giallo (255, 255, 0). Con tutti e tre i valori a zero si ottiene il nero.',
      { fig: 'celle', titolo: 'Due pixel, sei byte', nota: 'Il primo pixel è rosso, il secondo è giallo. Ogni pixel occupa tre byte consecutivi.', celle: [
        { so: 'rosso', v: '255', st: 'amb', gi: 'byte 0' }, { so: 'verde', v: '0', st: 'amb', gi: 'byte 1' }, { so: 'blu', v: '0', st: 'amb', gi: 'byte 2' },
        { so: 'rosso', v: '255', st: 'on', gi: 'byte 3' }, { so: 'verde', v: '255', st: 'on', gi: 'byte 4' }, { so: 'blu', v: '0', st: 'on', gi: 'byte 5' }] },
      'Le colonne si contano da sinistra e le righe dall’alto, entrambe a partire da zero. La coppia (x, y) indica prima la colonna x e poi la riga y. I pixel si scrivono da sinistra a destra, una riga dopo l’altra, senza spazi fra le righe. Gli spostamenti in byte si misurano dall’inizio dei dati del primo pixel.',
      'Si consideri il pixel (4, 3) in un’immagine larga 20 pixel. Le prime tre righe contengono 3 × 20 = 60 pixel. Nella riga 3 altri quattro pixel precedono quello cercato. I 64 pixel occupano 64 × 3 = 192 byte. Il rosso si trova quindi allo spostamento 192, il verde a 193 e il blu a 194.',
      'In generale, se W è il numero di pixel per riga, il rosso si trova a 3 × (y × W + x). Per il verde si aggiunge 1, per il blu 2. Alcuni formati aggiungono byte alla fine di ogni riga. Se la riga occupa in tutto S byte, lo spostamento del rosso diventa y × S + 3 × x.'
    ]
  },
  esperimento: {
    faremo: [
      'L’immagine ha quattro colonne e tre righe. I dodici pixel occupano 36 byte consecutivi, tre per pixel nell’ordine rosso, verde, blu.',
      'La simulazione conta prima le righe complete che precedono il pixel scelto, poi i pixel alla sua sinistra. Il confronto fra canali dello stesso pixel mostra quale parte dello spostamento dipende dal colore scelto.'
    ],
    vedrai: [
      ['pixel', 'La griglia', 'La griglia «L’immagine» riporta il colore di ogni pixel. Righe e colonne partono da zero.'],
      ['memory', 'La fila in memoria', 'Per ciascun pixel, da p0 a p11, compare lo spostamento del primo byte.'],
      ['lente', 'I tre byte del pixel', 'Individuato il pixel, compaiono i tre valori con il nome del canale e la posizione in memoria.']
    ]
  },
  lab: {
    titolo: 'Individuazione di un byte in un’immagine',
    scena: { w: 860, h: 352 },
    atti: ['L’immagine e la fila', 'Le righe soprastanti', 'I pixel a sinistra', 'Dal pixel al byte'],
    nota: 'Il numero di passi dipende dal pixel scelto: la fila viene percorsa un pixel alla volta, fino a quello cercato.',
    controlli: [
      { id: 'x', tipo: 'num', eti: 'Colonna', min: 0, max: 3, salti: [1], valore: 2 },
      { id: 'y', tipo: 'num', eti: 'Riga', min: 0, max: 2, salti: [1], valore: 1 },
      { id: 'c', tipo: 'scelta', eti: 'Canale', opzioni: [[0, 'Rosso'], [1, 'Verde'], [2, 'Blu']], valore: 1 }
    ],
    previsione: {
      domanda: (p) => 'L’immagine RGB ha 4 pixel per riga, 3 byte per pixel e nessun byte aggiuntivo. A quale spostamento in byte si trova il canale ' + ['rosso', 'verde', 'blu'][p.c] + ' del pixel in colonna ' + p.x + ', riga ' + p.y + '?',
      opzioni: (p) => { const i = p.y * 4 + p.x, s = new Set([3 * i + p.c, i, 3 * i, 3 * (p.x * 4 + p.y) + p.c, i + p.c, 3 * (p.y * 3 + p.x) + p.c]); for (let k = 1; s.size < 4; k++) s.add(3 * i + p.c + 3 * k); return Array.from(s).sort((a, b) => a - b); }
    },
    confronto: (pred, esito, p) => {
      const i = p.y * 4 + p.x;
      const dettaglio = pred === esito ? 'La previsione coincide con il risultato.' :
        pred === i ? 'Prima del pixel scelto si contano ' + i + ' pixel da tre byte ciascuno.' :
        pred === 3 * i ? 'Questa è la posizione del rosso. Per il canale scelto si aggiunge ' + p.c + '.' :
        'Ogni riga completa occupa 12 byte e ogni pixel a sinistra ne occupa 3.';
      return dettaglio + ' Lo spostamento in byte è 12 × ' + p.y + ' + 3 × ' + p.x + ' + ' + p.c + ' = ' + esito + '.';
    },
    costruisci(p) {
      const el = SL.el, passi = [];
      const TINTE = ['rosso', 'giallo', 'verde', 'nero', 'blu', 'bianco', 'rosso', 'verde', 'giallo', 'nero', 'blu', 'bianco'];
      const RGB = { rosso: [255, 0, 0], giallo: [255, 255, 0], verde: [0, 255, 0], nero: [0, 0, 0], blu: [0, 0, 255], bianco: [255, 255, 255] };
      const CAN = ['rosso', 'verde', 'blu'];
      const idx = p.y * 4 + p.x, off = 3 * idx + p.c, val = RGB[TINTE[idx]];
      let contati = 0;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 40, 0, 'L’IMMAGINE · 4 × 3 PIXEL', 'mono'), el.nota('t2', 40, 250, 'LA FILA IN MEMORIA · 12 PIXEL, 36 BYTE', 'mono')];
        for (let k = 0; k < 12; k++) {
          const r = Math.floor(k / 4), c = k % 4;
          const st = o.riga === r || o.pixel === k ? 'att' : k < contati ? 'on' : (o.trovato && k === idx ? 'att' : '');
          els.push(el.cella('g' + k, 96 + c * 60, 50 + r * 60, 54, 54, '', st, { cls: 'tinta-' + TINTE[k], so: r === 0 ? 'col ' + c : null }));
          els.push(el.cella('s' + k, 40 + k * 65, 300, 59, 40, 'p' + k, st, { cls: 'minuta', so: 'byte ' + 3 * k }));
        }
        for (let r = 0; r < 3; r++) els.push(el.nota('r' + r, 40, 66 + r * 60, 'riga ' + r, 'mono', o.riga === r ? 'att' : ''));
        if (o.zoom) {
          els.push(el.nota('t3', 420, 0, 'I TRE BYTE DEL PIXEL p' + idx, 'mono'));
          val.forEach((v, j) => els.push(el.cella('z' + j, 420 + j * 130, 56, 110, 70, String(v), o.scelto && j === p.c ? 'att' : 'on', { so: 'byte ' + (3 * idx + j), gi: CAN[j] })));
        }
        return els;
      };
      const hud = () => [['Pixel precedenti', contati, 'a'], ['Pixel cercato', 'col ' + p.x + ', riga ' + p.y], ['Canale', CAN[p.c], 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'La griglia e la fila', 'L’immagine ha tre righe di quattro pixel. In memoria i dodici pixel sono disposti in un’unica fila, una riga dopo l’altra: p0 è il pixel in alto a sinistra, p11 quello in basso a destra. Si cerca il pixel in colonna ' + p.x + ', riga ' + p.y + '.');
      if (p.y === 0) P({ riga: 0 }, 1, 'Nessuna riga soprastante', 'La riga 0 apre l’immagine. Restano da contare soltanto i pixel a sinistra della colonna scelta.', { calc: 'righe sopra: 0 → pixel precedenti: 0' });
      for (let r = 0; r < p.y; r++) for (let c = 0; c < 4; c++) {
        const k = r * 4 + c; const q = quadro({ pixel: k }); contati += 1;
        passi.push({ atto: 1, titolo: 'Riga ' + r + ', colonna ' + c, testo: 'Il pixel p' + k + ' precede la riga ' + p.y + '.' + (c === 3 ? ' Con questo pixel si completa il conteggio della riga ' + r + '.' : ''), calc: c === 3 ? 'riga ' + r + ' completa · pixel precedenti: ' + contati : 'pixel precedenti: ' + (contati - 1) + ' + 1 = ' + contati, hud: hud(), els: q });
      }
      if (p.x === 0) P({ riga: p.y }, 2, 'Nessun pixel a sinistra', 'Nella riga ' + p.y + ' il pixel cercato è il primo, in colonna 0. Il conteggio resta invariato.', { calc: 'pixel precedenti: ' + contati });
      for (let c = 0; c < p.x; c++) {
        const k = p.y * 4 + c; const q = quadro({ pixel: k }); contati += 1;
        passi.push({ atto: 2, titolo: 'Il pixel p' + k + ' nella riga scelta', testo: 'Nella riga ' + p.y + ' il pixel in colonna ' + c + ' precede quello cercato. Il conteggio arriva a ' + contati + '.', calc: 'pixel precedenti: ' + (contati - 1) + ' + 1 = ' + contati, hud: hud(), els: q });
      }
      P({ trovato: true }, 3, 'Il pixel cercato è p' + idx, 'Il numero di p' + idx + ' coincide con il conteggio dei pixel precedenti. Si ottiene moltiplicando la riga per 4 e aggiungendo la colonna.',
        Object.assign({ calc: p.y + ' × 4 + ' + p.x + ' = ' + idx }, idx > 0 ? { chiedi: { d: 'I pixel precedenti sono ' + idx + '. Quanti byte occupano complessivamente?', o: [String(idx), String(2 * idx), String(3 * idx)], g: 2, no: 'Ogni pixel occupa tre byte, uno per ciascun canale. I byte precedenti sono ' + idx + ' × 3.' } } : {}));
      P({ trovato: true, zoom: true }, 3, 'Il primo byte del pixel', 'Ogni pixel precedente occupa tre byte. Il primo byte del pixel p' + idx + ' si trova quindi allo spostamento ' + 3 * idx + ', e i suoi tre canali occupano gli spostamenti ' + 3 * idx + ', ' + (3 * idx + 1) + ' e ' + (3 * idx + 2) + '.',
        { calc: idx + ' × 3 = ' + 3 * idx, chiedi: { d: 'I canali sono scritti nell’ordine rosso, verde, blu. Quanti byte occorre aggiungere per raggiungere il ' + CAN[p.c] + '?', o: ['0', '1', '2'], g: p.c, no: 'Il rosso è il primo dei tre e aggiunge 0, il verde aggiunge 1, il blu aggiunge 2.' } });
      P({ trovato: true, zoom: true, scelto: true }, 3, 'Il byte del canale ' + CAN[p.c], 'Il canale ' + CAN[p.c] + ' è il ' + ['primo', 'secondo', 'terzo'][p.c] + ' dei tre e aggiunge ' + p.c + '. Il byte cercato si trova allo spostamento ' + off + ' e contiene ' + val[p.c] + '. Il pixel è ' + TINTE[idx] + ': rosso ' + val[0] + ', verde ' + val[1] + ', blu ' + val[2] + '.',
        { calc: '3 × (' + p.y + ' × 4 + ' + p.x + ') + ' + p.c + ' = ' + off });
      return { passi, esito: off };
    }
  },
  bilancio: {
    regola: [
      'Nel formato RGB dell’esperimento i tre canali occupano un byte ciascuno. I pixel sono disposti per righe consecutive senza byte aggiuntivi.',
      'Lo spostamento di un canale è 3 × (riga × larghezza + colonna), più 0, 1 o 2 secondo il canale. Righe e colonne si contano da zero.'
    ],
    errori: [
      ['Arrestarsi al numero del pixel.', 'Il numero del pixel indica quanti pixel lo precedono. Per ottenere i byte va moltiplicato per tre.'],
      ['Scambiare riga e colonna.', 'La riga indica quante righe intere precedono il pixel. La colonna indica quanti pixel aggiungere nella riga scelta.'],
      ['Contare da uno.', 'La prima riga è la riga 0 e la prima colonna è la colonna 0, così come il primo byte ha spostamento 0.']
    ],
    saFare: ['Definire un pixel e un canale.', 'Calcolare lo spostamento di un canale date riga, colonna e larghezza.', 'Indicare gli elementi dell’accordo necessari alla rilettura di un’immagine.'],
    esercizi: [
      { d: 'Un’immagine RGB ha 10 pixel per riga e 3 byte per pixel. Le righe sono consecutive, senza byte aggiuntivi. Contando da zero, qual è lo spostamento in byte del pixel in colonna 4, riga 2?', segnaposto: 'Uno spostamento', giuste: ['72'],
        ok: 'I pixel precedenti sono 2 × 10 + 4 = 24, e 24 × 3 = 72.',
        diagnosi: [
          { se: ['24'], msg: 'Il valore indicato è il numero dei pixel precedenti. Ogni pixel occupa tre byte.' },
          { se: ['126'], msg: '126 corrisponde alla colonna 2 della riga 4. La riga richiesta è la 2 e la colonna è la 4.' },
          { se: ['75'], msg: '75 è l’inizio del pixel successivo. Il conteggio si ferma prima del pixel cercato.' }
        ],
        altro: 'Si contino i pixel che precedono quello cercato e si moltiplichi il risultato per tre.',
        indizi: ['Sopra la riga 2 si trovano due righe intere.', 'I pixel precedenti sono 2 × 10 + 4.', 'Ogni pixel precedente occupa tre byte.'],
        svolgimento: ['Righe intere sopra: 2, per 10 pixel ciascuna, cioè 20 pixel.', 'Pixel a sinistra nella riga: 4. In totale 24 pixel precedenti.', 'Spostamento: 24 × 3 = 72.'] },
      { d: 'Un programma legge un’immagine assumendo che i canali siano nell’ordine blu, verde, rosso, mentre sono scritti nell’ordine rosso, verde, blu. Come appare un pixel rosso pieno?', guida: 'Si scelga la risposta.', o: [
        { t: 'Rosso', fb: 'Il primo byte vale 255 e il programma lo interpreta come blu. Il colore cambia.' },
        { t: 'Blu', ok: true, fb: 'Il programma assegna il valore 255 al blu e il valore 0 al verde e al rosso.' },
        { t: 'Nero', fb: 'Un byte vale 255, e una delle tre luci è quindi alla massima intensità.' }] }
    ],
    sfida: ['lez03_04_rgb_image_size', 'Immagini RGB e indirizzi dei pixel']
  }
});
