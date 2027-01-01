'use strict';
{
const misure = (p) => ({ puliti: [0.4, 2.3, 0.7, 3.1], disturbo: [0.3, 1.4, 2.6, 0.5], soglie: [2.0, 0.8, 0.9, 1.9] }[p.caso]);
const volt = (v) => v.toFixed(1).replace('.', ',') + ' V';
SL.registra('1.2.1', {
  titolo: 'Dagli stati fisici ai simboli binari',
  obiettivo: 'Obiettivo: riconoscere le tensioni che garantiscono la lettura di 0 o di 1 e calcolare quante combinazioni si possono formare con più bit.',
  concetti: [['bit', 'Bit'], ['byte', 'Byte'], ['clock', 'Soglia']],
  filigrana: ['bit', 'byte', 'clock'],
  richiami: {
    carte: [
      { sim: 'memory', da: 'Dall’unità 0.1', t: 'La memoria', d: 'La memoria del calcolatore conserva i dati in caselle, a disposizione del processore.' },
      { sim: 'puntatore', da: 'Dall’unità 0.3', t: 'Le cifre', d: 'La notazione decimale impiega dieci cifre, da 0 a 9. Il peso di ciascuna dipende dalla posizione.' }
    ],
    domanda: { d: 'Prima di proseguire: quante cifre diverse impiega la notazione ordinaria?', o: [
      { t: '9', fb: 'Oltre alle nove cifre da 1 a 9 si conta anche lo zero.' },
      { t: '10', ok: true, fb: 'Le cifre vanno da 0 a 9 e sono dieci.' },
      { t: '11', fb: 'Il dieci si scrive con due cifre, 1 e 0. Le cifre sono dieci, da 0 a 9.' }
    ] }
  },
  idea: {
    titolo: 'Come si riconosce un bit',
    termini: ['bit', 'soglia', 'byte'],
    testo: [
      'Sul primo filo di un circuito si misurano 0,3 volt e sul secondo 0,7 volt. Le tensioni sono diverse, ma il ricevitore dell’esempio le interpreta entrambe come 0. Un [[bit]] può assumere due valori, 0 e 1. A ciascuno corrisponde una fascia di tensioni.',
      'Il costruttore specifica due [[soglia|soglie]] per il ricevitore. Nelle condizioni di funzionamento previste, la soglia bassa è la massima tensione che garantisce la lettura di 0. La soglia alta è la minima tensione che garantisce la lettura di 1. Nell’esempio i due limiti valgono rispettivamente 0,8 V e 2,0 V.',
      'Se un disturbo porta la tensione da 0,3 a 0,7 V, la lettura resta 0. Se invece la porta a 0,9 V, la misura cade tra le due soglie. In questa zona il costruttore non garantisce quale dei due valori verrà letto. Il punto interrogativo nella simulazione indica questa incertezza.',
      { fig: 'scena', w: 620, h: 190, titolo: 'Le tre fasce del ricevitore', nota: 'A 0,8 V si legge ancora 0 e a 2,0 V si legge già 1. Nella zona intermedia, per esempio a 1,4 V, manca la garanzia di lettura.', els: [
        SL.el.box('a', 20, 10, 580, 50, 'a partire da 2,0 volt', 'si legge 1', 'on'),
        SL.el.box('m', 20, 70, 580, 50, 'oltre 0,8 V e sotto 2,0 V', 'lettura non garantita', 'err'),
        SL.el.box('b', 20, 130, 580, 50, 'fino a 0,8 volt', 'si legge 0', '')] },
      'Due bit permettono di distinguere quattro combinazioni, `00`, `01`, `10` e `11`. A ciascuna si può aggiungere uno 0 o un 1. Il terzo bit porta quindi le combinazioni a otto e il quarto a sedici.',
      'Con n bit si formano 2ⁿ combinazioni, cioè il prodotto di n fattori uguali a 2. Otto bit formano un [[byte]]. Le sue 2⁸ = 256 combinazioni possono rappresentare, per esempio, i numeri interi da 0 a 255. Lo zero conta come uno dei 256 valori.'
    ]
  },
  esperimento: {
    faremo: [
      'Il ricevitore esamina quattro fili. Per ogni misura si verifica se la tensione è al massimo 0,8 V oppure almeno 2,0 V. La previsione riguarda il numero di fili per cui la lettura è garantita.',
      'Si calcola poi quante sequenze diverse possono trasmettere quattro fili quando ciascuno può portare, indipendentemente dagli altri, uno 0 o un 1.'
    ],
    vedrai: [
      ['clock', 'I quattro fili', 'Ogni colonna corrisponde a un filo. In alto compare la tensione misurata.'],
      ['strati', 'Le tre fasce', 'Sotto ogni misura è evidenziata la fascia in cui essa cade: alta, intermedia o bassa.'],
      ['bit', 'La casella del bit', 'In fondo a ogni colonna compare la cifra letta, oppure un punto interrogativo.']
    ]
  },
  lab: {
    titolo: 'Tensioni su quattro fili',
    scena: { w: 860, h: 330 },
    atti: ['Preparazione', 'Le misure', 'Conteggio delle combinazioni', 'Bilancio'],
    nota: 'Il modello verifica prima la soglia bassa. Se la tensione supera 0,8 V, la confronta anche con la soglia alta.',
    controlli: [{ id: 'caso', tipo: 'scelta', eti: 'Misure', opzioni: [['puliti', 'Segnali regolari'], ['disturbo', 'Un filo disturbato'], ['soglie', 'Misure sulle soglie']], valore: 'disturbo' }],
    previsione: {
      domanda: (p) => 'Sui quattro fili si misurano ' + misure(p).map(volt).join(', ') + '. Si legge 0 fino a 0,8 V inclusi e 1 da 2,0 V inclusi. Per quanti fili è garantita la lettura?',
      opzioni: () => [0, 1, 2, 3, 4]
    },
    confronto: (pred, esito, p) => {
      const incerte = misure(p).filter((v) => v > 0.8 && v < 2).map(volt);
      return 'Fili con lettura garantita nella previsione: ' + pred + ' su 4. Risultato: ' + esito + ' su 4. ' + (incerte.length === 0 ? 'Tutte le tensioni rientrano nelle fasce ammesse.' : 'Nella zona intermedia ' + (incerte.length === 1 ? 'cade solo la misura di ' : 'cadono le misure di ') + incerte.join(' e ') + '.');
    },
    costruisci(p) {
      const M = misure(p);
      const el = SL.el, passi = [];
      const letti = [null, null, null, null];      // '0' | '1' | '?'
      const fascia = [null, null, null, null];     // 'b' | 'm' | 'a'
      const quadro = (att, prova, conto) => {
        const els = [];
        M.forEach((v, k) => {
          const x = 30 + k * 205, visto = k <= att || letti[k] !== null;
          els.push(el.box('m' + k, x, 6, 180, 58, 'filo ' + (k + 1), visto ? volt(v) : '· · ·', k === att ? 'att' : '', { desc: false }));
          const st = (f) => (fascia[k] === f ? (f === 'm' ? 'err' : 'on') : (k === att && prova === f ? 'att' : 'off'));
          // Le tre fasce sono descritte da una frase per filo, che dice la misura, la fascia e la cifra letta.
          const solo = { desc: false };
          els.push(el.box('a' + k, x, 76, 180, 36, null, 'da 2,0 V in su', st('a'), solo), el.box('z' + k, x, 116, 180, 36, null, 'zona intermedia', st('m'), solo), el.box('b' + k, x, 156, 180, 36, null, 'fino a 0,8 V', st('b'), solo));
          const NF = { a: 'fascia alta, da 2,0 V in su', m: 'zona intermedia, oltre 0,8 V e sotto 2,0 V', b: 'fascia bassa, fino a 0,8 V' };
          const misura = visto ? volt(v) : 'misura non ancora eseguita';
          const confronto = k === att && prova ? ' Confronto con la ' + NF[prova] + '.' : '';
          const risultato = letti[k] === null ? '' : letti[k] === '?' ? ' Lettura non garantita.' : ' Si legge ' + letti[k] + '.';
          els.push(el.testo('d' + k, 'Filo ' + (k + 1) + ' · ' + misura + (fascia[k] ? ', ' + NF[fascia[k]] : '') + '.' + confronto + risultato));
          els.push(el.cella('r' + k, x + 60, 214, 60, 60, letti[k] === null ? '·' : letti[k], letti[k] === null ? '' : letti[k] === '?' ? 'err' : letti[k] === '1' ? 'on' : 'zero', solo));
        });
        if (conto) els.push(el.nota('cc', 30, 292, conto, 'forte', 'on'));
        return els;
      };
      const garantiti = () => letti.filter((x) => x === '0' || x === '1').length;
      const hud = (k) => [['Filo in esame', k == null ? '·' : k + 1, 'a'], ['Misura', k == null ? '·' : volt(M[k])], ['Bit garantiti', garantiti(), 'c']];
      passi.push({ atto: 0, titolo: 'Il ricevitore è pronto', hud: hud(null), els: quadro(-1),
        testo: 'Quattro fili giungono al ricevitore. Le soglie sono 0,8 volt per la fascia bassa e 2,0 volt per la fascia alta. Le misure devono ancora essere eseguite.' });
      M.forEach((v, k) => {
        const giusta = v <= 0.8 ? 0 : v >= 2.0 ? 2 : 1;
        passi.push({ atto: 1, titolo: 'Misura sul filo ' + (k + 1), calc: 'tensione = ' + volt(v), hud: hud(k), els: quadro(k),
          testo: 'Lo strumento legge ' + volt(v) + ' sul filo ' + (k + 1) + '. Occorre stabilire in quale fascia cade la misura.',
          chiedi: { d: 'In quale fascia cade ' + volt(v) + '?', o: ['Fascia bassa: si legge 0', 'Zona intermedia: nessuna garanzia', 'Fascia alta: si legge 1'], g: giusta,
            no: ['Fino a 0,8 V inclusi la lettura è 0.', 'Oltre 0,8 V e sotto 2,0 V la lettura non è garantita.', 'Da 2,0 V inclusi la lettura è 1.'][giusta] } });
        passi.push({ atto: 1, titolo: 'Confronto con la soglia bassa', calc: volt(v) + ' ≤ 0,8 V ?', esito: v <= 0.8 ? ['SÌ', 'si'] : ['NO', ''], hud: hud(k), els: quadro(k, 'b'),
          testo: v <= 0.8 ? 'La misura rientra nella fascia bassa, che comprende anche 0,8 V.' : 'La tensione supera 0,8 V. Occorre confrontarla anche con la soglia alta.' });
        if (v > 0.8) passi.push({ atto: 1, titolo: 'Confronto con la soglia alta', calc: volt(v) + ' ≥ 2,0 V ?', esito: v >= 2.0 ? ['SÌ', 'si'] : ['NO', 'no'], hud: hud(k), els: quadro(k, 'a'),
          testo: v >= 2.0 ? 'La misura rientra nella fascia alta, che comprende anche 2,0 V.' : 'La misura è superiore a 0,8 V e inferiore a 2,0 V. Rientra quindi nella zona intermedia.' });
        fascia[k] = ['b', 'm', 'a'][giusta];
        letti[k] = ['0', '?', '1'][giusta];
        passi.push({ atto: 1, titolo: letti[k] === '?' ? 'Nessun bit garantito' : 'Il filo ' + (k + 1) + ' porta ' + letti[k], calc: 'filo ' + (k + 1) + ' → ' + letti[k], hud: hud(k), els: quadro(k),
          testo: letti[k] === '?' ? 'Per questa misura le soglie non garantiscono la lettura di un bit. Il punto interrogativo segnala che il valore è incerto.' : 'Il ricevitore legge ' + letti[k] + ' sul filo ' + (k + 1) + '.' });
      });
      let combinazioni = 1;
      for (let k = 1; k <= 4; k++) {
        combinazioni *= 2;
        passi.push({ atto: 2, titolo: k === 1 ? 'Un filo, due combinazioni' : 'Aggiunta del filo ' + k, calc: k === 1 ? '2' : (combinazioni / 2) + ' × 2 = ' + combinazioni, hud: hud(null), els: quadro(-1, null, (k === 1 ? 'Con 1 filo' : 'Con ' + k + ' fili') + ': ' + combinazioni + ' combinazioni'),
          testo: k === 1 ? 'Si considera ora la capacità dei fili, indipendentemente dalle tensioni appena misurate. Su un filo si possono trasmettere due valori.' : 'A ciascuna delle ' + (combinazioni / 2) + ' sequenze si può aggiungere 0 oppure 1. Si ottengono così ' + combinazioni + ' combinazioni.' });
      }
      const g = garantiti();
      passi.push({ atto: 3, titolo: 'Risultato delle misure', calc: letti.join(' '), hud: hud(null), els: quadro(-1, null, 'Bit garantiti: ' + g + ' su 4'),
        testo: 'Nella sequenza ' + letti.join('') + ' la lettura è garantita per ' + g + ' fili su 4.' + (g === 4 ? ' La sequenza è quindi determinata in tutte le posizioni.' : ' Assegnando 0 o 1 a ogni punto interrogativo si ottengono ' + (2 ** (4 - g)) + ' sequenze compatibili con le misure.') });
      return { passi, esito: g };
    }
  },
  bilancio: {
    regola: [
      'Nel ricevitore dell’esempio una tensione fino a 0,8 V inclusi garantisce la lettura di 0. A partire da 2,0 V inclusi si legge 1. La zona intermedia esclude entrambe le soglie.',
      'A ogni bit aggiunto le combinazioni raddoppiano. Con n bit sono 2ⁿ e con un byte sono 2⁸ = 256.'
    ],
    errori: [
      ['Arrotondare una misura della zona intermedia.', 'A 1,9 V la soglia alta di 2,0 V non è ancora raggiunta.'],
      ['Sommare in luogo di moltiplicare.', 'Con 5 bit le combinazioni sono 32: ogni bit raddoppia il conto precedente.'],
      ['Confondere bit e byte.', 'Il byte è un gruppo di otto bit.']
    ],
    saFare: ['Stabilire quale lettura è garantita dalle soglie di un ricevitore.', 'Calcolare il numero di combinazioni offerte da n bit.', 'Spiegare perché tensioni leggermente diverse possono rappresentare lo stesso bit.'],
    esercizi: [
      { d: 'Un ricevitore ha le soglie a 0,8 V e a 2,0 V. Su tre fili, da sinistra a destra, si misurano 0,4 V, 2,3 V e 0,7 V. Quali sono le tre cifre lette?', segnaposto: 'Tre cifre', giuste: ['010'],
        ok: 'La prima e la terza misura non superano 0,8 V e valgono 0. La seconda raggiunge 2,0 V e vale 1.',
        diagnosi: [
          { se: ['101'], msg: 'La sequenza 101 corrisponde a una misura alta, una bassa e una alta. Si confronti il primo valore con 0,8 V.' },
          { se: ['2'], msg: 'Occorre indicare una cifra per filo e mantenere anche lo zero iniziale.' },
          { se: ['0?0', '0x0', '00'], msg: 'La misura di 2,3 V supera la soglia alta di 2,0 V, ed è quindi una lettura garantita.' },
          { se: ['011'], msg: 'Si controlli il terzo filo. La tensione di 0,7 V è inferiore a 0,8 V.' },
          { se: ['110'], msg: 'Si controlli il primo filo. La tensione di 0,4 V è inferiore a 0,8 V.' },
          { se: ['10'], msg: 'Si richiedono tre cifre. Anche lo zero iniziale indica la lettura di un filo.' }
        ],
        altro: 'Le cifre sono diverse. Si confronti ogni misura prima con 0,8 V e poi, se necessario, con 2,0 V.',
        indizi: ['Per il primo filo occorre stabilire se 0,4 V supera 0,8 V.', 'La seconda misura, 2,3 V, va confrontata con la soglia alta.', 'Le tre misure cadono, nell’ordine, nella fascia bassa, in quella alta e in quella bassa.'],
        svolgimento: ['0,4 V non supera 0,8 V, quindi si legge 0.', '2,3 V supera 2,0 V, quindi si legge 1.', '0,7 V non supera 0,8 V, quindi si legge 0. Le cifre sono 0, 1, 0.'] },
      { d: 'Quante combinazioni diverse si possono formare con 5 bit?', segnaposto: 'Un numero', giuste: ['32'],
        ok: 'Il conto raddoppia cinque volte: 2, 4, 8, 16, 32.',
        diagnosi: [
          { se: ['10'], msg: 'Con due bit ci sono quattro sequenze. Il terzo bit le porta a otto. Si continui fino al quinto bit.' },
          { se: ['25'], msg: 'I bit sono cinque e ciascuno ha due valori possibili. Servono quindi cinque fattori uguali a 2.' },
          { se: ['16'], msg: 'Sedici sono le combinazioni di 4 bit. Manca un raddoppio.' },
          { se: ['64'], msg: 'Sessantaquattro sono le combinazioni di 6 bit. Con cinque bit le combinazioni sono la metà.' }
        ],
        altro: 'Il numero è diverso. Si parta da 2 per un solo bit e si raddoppi a ogni bit aggiunto.',
        indizi: ['Con 1 bit le combinazioni sono 2, con 2 bit sono 4.', 'Proseguendo, 3 bit ne offrono 8 e 4 bit ne offrono 16.', 'Manca un ultimo raddoppio.'],
        svolgimento: ['Con 1 bit: 2. Con 2 bit: 4. Con 3 bit: 8. Con 4 bit: 16.', 'Con 5 bit: 16 × 2 = 32.'] }
    ],
    sfida: ['lez02_01_voltage_to_bits', 'Bit, byte e capacità di rappresentazione']
  }
});
}
