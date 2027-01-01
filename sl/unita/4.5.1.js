'use strict';
SL.unita451 = (() => {
  const ms = (x) => { const r = Math.round(x * 100) / 100; return Number.isInteger(r) ? String(r) : r.toFixed(2).replace('.', ','); };
  const conto = (p) => { const giro = 60000 / p.rpm, rot = giro * p.f / 8; return { giro, rot, tot: p.s + rot }; };
  const R2 = (x) => Math.round(x * 100) / 100;
  const risultato = (x) => (R2(x) === x ? ' = ' : ' ≈ ') + ms(x) + ' ms';
  const settore = (p) => (5 - p.f + 8) % 8;
  const primaDiS5 = (p) => Array.from({ length: p.f }, (_, i) => 'S' + ((settore(p) + i) % 8));
  const FRAZ = { 0: 'nessuna attesa', 2: 'un quarto di giro', 4: 'mezzo giro', 6: 'tre quarti di giro' };
  // fase: 0 la richiesta · 1 il seek · 2 il giro · 3 la rotazione residua · 4 il primo byte
  const quadro = (pre, p, f, o) => {
    const el = SL.el, c = conto(p), els = [], sotto = f >= 4 ? 5 : settore(p), cil = f >= 1 ? 7 : 2;
    els.push(el.nota(pre + 'ta', o.x, o.y, 'CILINDRI · dal bordo verso il centro', 'mono'));
    for (let k = 0; k < 10; k++) els.push(el.cella(pre + 'c' + k, o.x + k * (o.wc + 4), o.y + 42, o.wc, 32, String(k), k === cil ? 'att' : k === 7 ? 'on' : '', k === cil ? { so: 'testina', piccola: true } : { piccola: true }));
    els.push(el.nota(pre + 'tb', o.x, o.y + 92, 'PISTA DEL CILINDRO 7 · dopo S7 ritorna S0', 'mono'));
    for (let k = 0; k < 8; k++) { const qui = f >= 1 && k === sotto, mezzo = f === 3 && ((k - sotto + 8) % 8) < p.f && k !== sotto; els.push(el.cella(pre + 's' + k, o.x + k * (o.ws + 4), o.y + 134, o.ws, 32, 'S' + k, qui ? 'att' : k === 5 ? 'on' : mezzo ? 'zero' : '', { so: qui ? 'testina' : k === 5 ? 'inizio' : '', piccola: true })); }
    const wq = (o.w - 3 * 10) / 4, yq = o.y + 186;
    [['un giro', f >= 2 ? ms(c.giro) + ' ms' : '·', 2], ['seek', f >= 1 ? ms(p.s) + ' ms' : '·', 1], ['rotazione residua', f >= 3 ? ms(c.rot) + ' ms' : '·', 3], ['inizio lettura', f >= 4 ? ms(c.tot) + ' ms' : '·', 4]].forEach((r, k) => els.push(el.box(pre + 'q' + k, o.x + k * (wq + 10), yq, wq, 54, r[0], r[1], f === r[2] ? 'att' : f > r[2] ? 'on' : '', { cls: 'stretta' })));
    if (el.testo) {
      els.filter(e => e.t !== 'box').forEach(e => { e.desc = false; });
      const dove = 'Cilindri da 0 a 9, dal bordo verso il centro. Testina sul cilindro ' + cil + '. La pista richiesta è sul cilindro 7. Dopo S7 ripassa S0.';
      const primo = settore(p);
      const passaggi = primaDiS5(p);
      const stato = f === 0 ? ' Il settore richiesto è S5.' : ' Alla fine del seek inizia S' + primo + '.' +
        (f >= 3 && passaggi.length ? ' Prima di S5 passano, in ordine, ' + passaggi.join(', ') + '.' : '') +
        (f === 4 ? ' La lettura di S5 può iniziare.' : '');
      els.push(el.testo(pre + 'testo', dove + stato));
    }
    return els;
  };
  return { ms, conto, R2, FRAZ, quadro, risultato, settore, primaDiS5 };
})();
SL.registra('4.5.1', {
  titolo: 'Geometria e latenza meccanica',
  obiettivo: 'Obiettivo: individuare il settore richiesto e calcolare quanto tempo trascorre prima che inizi la lettura.',
  concetti: [['disco', 'Piste, cilindri, settori'], ['puntatore', 'Lo spostamento della testina'], ['clock', 'La rotazione del disco']],
  filigrana: ['disco', 'clock', 'puntatore'],
  richiami: {
    carte: [
      { sim: 'dispositivo', da: 'Dall’unità 4.3.1', t: 'Il controller', d: 'Il controller riceve i comandi e governa il dispositivo. Nel disco coordina le operazioni delle testine.' },
      { sim: 'pipeline', da: 'Dall’unità 3.5.1', t: 'La latenza', d: 'Per un’istruzione si misura dall’ingresso al completamento. Qui interessa il tempo che precede l’inizio della lettura.' },
      { sim: 'storage', da: 'Dall’unità 0.1', t: 'La memoria', d: 'La memoria conserva dati che il processore può leggere. Il disco permette di conservarli anche dopo lo spegnimento.' }
    ],
    domanda: { d: 'Prima di proseguire: un minuto contiene 60 secondi. Quanti millisecondi sono?', o: [
      { t: '60 000', ok: true, fb: 'Ogni secondo vale 1000 millisecondi, e 60 × 1000 = 60 000.' },
      { t: '6000', fb: 'Un secondo vale 1000 millisecondi: 60 × 1000 = 60 000.' },
      { t: '3600', fb: 'Un’ora contiene 3600 secondi. Qui occorre convertire in millisecondi i 60 secondi di un minuto.' }
    ] }
  },
  idea: {
    titolo: 'Un dispositivo con parti in movimento',
    termini: ['disco magnetico', 'pista', 'cilindro', 'settore', 'seek', 'ritardo di rotazione'],
    testo: [
      'Un [[disco magnetico]] conserva i dati anche a macchina spenta. Quando il disco è in funzione, i piatti ruotano a velocità costante attorno a un asse comune. Su ciascuna superficie utilizzata una testina legge e scrive i dati lungo anelli concentrici. Ciascun anello è una [[pista]].',
      'Il braccio sposta insieme le testine da una pista all’altra. Le piste allo stesso raggio sulle diverse superfici formano un [[cilindro]]. Se si usano entrambe le facce di due piatti, ogni cilindro comprende quattro piste. Ciascun [[settore]] è una parte di pista e contiene un numero prestabilito di byte. Nella registrazione a zone le piste esterne ospitano più settori di quelle interne.',
      'Con quattro superfici, 2000 piste per superficie, 500 settori in media per pista e 512 byte per settore, la capacità è di 4 × 2000 × 500 × 512 = 2 048 000 000 byte. Usando il gigabyte decimale, pari a un miliardo di byte, si ottengono 2,048 GB.',
      'Il [[seek]] porta la testina sulla pista richiesta. Intanto il disco continua a ruotare. Il tempo che resta da attendere perché inizi a passare il settore desiderato è il [[ritardo di rotazione]]. Un minuto contiene 60 000 ms, quindi a 7200 giri al minuto la durata di un giro è 60 000 ÷ 7200 ≈ 8,33 ms.',
      { fig: 'scena', w: 720, h: 252, titolo: 'Seek di 6 ms, poi mezzo giro a 7200 giri al minuto', nota: 'Lo schema dispone in fila gli otto settori della pista. Al termine del seek inizia S1. Passano S1, S2, S3 e S4 prima che la testina possa leggere S5.', els: SL.unita451.quadro('g', { rpm: 7200, f: 4, s: 6 }, 4, { x: 10, y: 0, wc: 62, ws: 76, w: 700 }) },
      'Nel caso illustrato la testina impiega 6 ms a raggiungere la pista. Al termine del seek manca mezzo giro, circa 4,17 ms. La lettura inizia quindi dopo circa 10,17 ms. Per completarla occorre aggiungere il tempo di trasferimento. Se al termine del seek tutte le posizioni angolari sono equiprobabili, il ritardo medio è di mezzo giro. In una singola lettura può variare da zero a quasi un giro intero.'
    ]
  },
  esperimento: {
    faremo: [
      'La testina parte dal cilindro 2. Il settore da leggere è S5 su una pista del cilindro 7. La frazione di giro indicata dai comandi si riferisce all’istante in cui il braccio raggiunge il cilindro 7.',
      'Variando i giri al minuto a parità di seek e di angolo residuo si può isolare il contributo della rotazione. Se S5 sta già iniziando a passare, la lettura può cominciare appena termina il seek.'
    ],
    vedrai: [
      ['puntatore', 'I cilindri', 'I cilindri sono numerati da 0 a 9 a partire dal bordo esterno.'],
      ['disco', 'La pista', 'Gli otto settori passano in ordine da S0 a S7. Dopo S7 ripassa S0.'],
      ['clock', 'I tempi', 'Dal tempo di un giro si ricava l’attesa da aggiungere al seek.']
    ]
  },
  lab: {
    titolo: 'Il tempo fino all’inizio della lettura',
    scena: { w: 860, h: 262 },
    atti: ['La richiesta', 'Il seek', 'La rotazione', 'La lettura'],
    controlli: [
      { id: 'rpm', tipo: 'scelta', eti: 'Velocità', opzioni: [[5400, '5400 giri/min'], [7200, '7200 giri/min'], [15000, '15 000 giri/min']], valore: 7200 },
      { id: 'f', tipo: 'scelta', eti: 'Giro residuo dopo il seek', opzioni: [[0, 'nulla'], [2, 'un quarto di giro'], [4, 'mezzo giro'], [6, 'tre quarti di giro']], valore: 4 },
      { id: 's', tipo: 'scelta', eti: 'Seek', opzioni: [[3, '3 ms'], [6, '6 ms'], [9, '9 ms']], valore: 6 }
    ],
    nota: 'Si calcola con i valori esatti. I tempi mostrati sono arrotondati al centesimo di millisecondo. La misura si ferma all’inizio della lettura.',
    previsione: {
      domanda: (p) => 'Il disco ruota a ' + p.rpm + ' giri al minuto. Il seek dura ' + p.s + ' ms. ' + (p.f === 0 ? 'Al termine del seek inizia a passare S5.' : 'Per raggiungere S5 occorre attendere ancora ' + SL.unita451.FRAZ[p.f] + '.') + ' Quanto tempo passa dall’inizio del seek all’inizio della lettura?',
      opzioni: (p) => { const U = SL.unita451, c = U.conto(p); return [c.rot, c.tot, p.s + c.giro].map((v) => [U.R2(v), U.ms(v) + ' ms']); }
    },
    confronto: (pred, esito, p) => {
      const U = SL.unita451, c = U.conto(p);
      const motivo = pred === U.R2(c.rot) ? 'Al ritardo di rotazione si somma il seek di ' + p.s + ' ms.' : p.f === 0 ? 'S5 è già in posizione al termine del seek.' : 'Dopo il seek il disco deve compiere solo ' + U.FRAZ[p.f] + '.';
      return (pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + U.ms(pred) + ' ms. ' + motivo) + ' La lettura può iniziare dopo ' + U.ms(esito) + ' ms.';
    },
    costruisci(p) {
      const U = SL.unita451, c = U.conto(p), ms = U.ms, passi = [];
      const periodo = '60 000 ÷ ' + p.rpm + U.risultato(c.giro);
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, wc: 60, ws: 76, w: 820 });
      const hud = (f) => [['Seek', f >= 1 ? ms(p.s) + ' ms' : '·', 'a'], ['Rotazione', f >= 3 ? ms(c.rot) + ' ms' : '·'], ['Inizio lettura', f >= 4 ? ms(c.tot) + ' ms' : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'La richiesta', 'La testina si trova sul cilindro 2. Il dato richiesto occupa il settore S5 di una pista del cilindro 7. Il disco ruota in modo continuo a ' + p.rpm + ' giri al minuto.', {});
      P(1, 1, 'Il seek', 'Il braccio porta la testina dal cilindro 2 al cilindro 7 in ' + p.s + ' ms. Durante lo spostamento il disco continua a ruotare. Quando la testina raggiunge la pista richiesta, comincia a passare il settore S' + U.settore(p) + '.', { calc: 'Seek = ' + p.s + ' ms' });
      P(2, 2, 'La durata di un giro', 'Per ottenere il tempo di un giro si dividono i 60 000 millisecondi di un minuto per il numero di giri compiuti in quel minuto.', { calc: periodo, chiedi: { d: 'Aumentando i giri al minuto, come cambia il tempo di un giro?', o: ['Il tempo aumenta', 'Il tempo diminuisce', 'Il tempo resta uguale'], g: 1, no: 'Se nello stesso minuto il disco compie più giri, ogni giro richiede meno tempo.' } });
      const sequenza = U.primaDiS5(p);
      P(3, 2, 'La rotazione residua', p.f === 0 ? 'S5 comincia a passare proprio alla fine del seek. La testina può iniziare a leggere senza ulteriore attesa.' : 'Prima di S5 passano ' + p.f + ' settori su 8, nell’ordine ' + sequenza.join(', ') + '. Il ritardo corrisponde a ' + U.FRAZ[p.f] + '.', { calc: '(60 000 ÷ ' + p.rpm + ') × ' + p.f + '/8' + U.risultato(c.rot) });
      P(4, 3, 'L’inizio della lettura', 'La lettura di S5 inizia dopo ' + ms(c.tot) + ' ms. ' + (p.f === 4 ? 'In questo caso il ritardo di rotazione coincide con la media teorica di mezzo giro.' : 'Con posizioni angolari equiprobabili il ritardo medio di rotazione sarebbe di ' + ms(c.giro / 2) + ' ms. Per questa lettura è di ' + ms(c.rot) + ' ms.'), { calc: 'Seek + attesa' + (U.R2(c.rot) === c.rot ? ' = ' : ' ≈ ') + ms(p.s) + ' ms + ' + ms(c.rot) + ' ms = ' + ms(c.tot) + ' ms', esito: [ms(c.tot) + ' ms', ''] });
      return { passi, esito: U.R2(c.tot) };
    }
  },
  bilancio: {
    regola: [
      'Durata di un giro in millisecondi = 60 000 ÷ giri al minuto.',
      'La lettura inizia dopo il seek e il ritardo di rotazione. Se la posizione angolare al termine del seek è uniforme sull’intero giro, il ritardo medio è metà del periodo.'
    ],
    errori: [
      ['Dividere i giri al minuto per 60 e arrestare il calcolo.', 'Si ottengono i giri al secondo. La durata di un giro è l’inverso.'],
      ['Valutare la posizione del settore all’inizio del seek.', 'Durante il seek il disco ruota: è rilevante la posizione all’arrivo della testina.'],
      ['Attendersi un seek più breve da un disco più veloce.', 'Il seek dipende dal movimento del braccio. A parità di angolo residuo un disco più veloce impiega meno tempo a compiere la stessa frazione di giro.']
    ],
    saFare: ['Distinguere pista, cilindro e settore.', 'Calcolare la durata di un giro.', 'Sommare seek e ritardo di rotazione.'],
    esercizi: [
      { d: 'Un disco ruota a 6000 giri al minuto. Quanti millisecondi dura un giro?', segnaposto: 'Un numero', giuste: ['10', '10ms', '10millisecondi', 'dieci'],
        ok: '60 000 ÷ 6000 = 10 ms.',
        diagnosi: [
          { se: ['100', '100ms'], msg: 'Cento sono i giri al secondo. La durata di un giro è 60 000 ms diviso i giri al minuto.' },
          { se: ['0.01', '0.01ms'], msg: 'Un giro dura 0,01 secondi. Per esprimere questo tempo in millisecondi si moltiplica per 1000.' },
          { se: ['5', '5ms'], msg: 'Cinque millisecondi sono mezzo giro, l’attesa media. Un giro intero dura il doppio.' }
        ],
        altro: 'La durata di un giro si ottiene dividendo 60 000 ms per il numero di giri compiuti in un minuto.',
        indizi: ['Un minuto vale 60 000 ms.', 'In tale tempo il disco compie 6000 giri.', '60 000 ÷ 6000 = 10.'],
        svolgimento: ['Millisecondi in un minuto: 60 000.', 'Giri in un minuto: 6000.', 'Un giro: 10 ms.'] },
      { d: 'Un disco a 15 000 giri al minuto compie un giro in 4 ms. Il seek dura 5 ms e all’arrivo della testina mancano tre quarti di giro al settore richiesto. Quanti millisecondi trascorrono dall’inizio del seek all’inizio della lettura?', segnaposto: 'Un numero', giuste: ['8', '8ms', '8millisecondi', 'otto'],
        ok: 'Tre quarti di 4 ms sono 3 ms, e 5 + 3 = 8 ms.',
        diagnosi: [
          { se: ['9', '9ms'], msg: 'Con un giro intero si arriverebbe a 9 ms. I tre quarti di giro richiesti durano 3 ms.' },
          { se: ['7', '7ms'], msg: 'Mezzo giro è l’attesa media. In questo caso ne mancano tre quarti.' },
          { se: ['3', '3ms'], msg: 'I 3 ms di rotazione residua seguono i 5 ms di seek.' }
        ],
        altro: 'Al tempo di seek si aggiungono tre quarti dei 4 ms necessari per un giro.',
        indizi: ['Un giro dura 4 ms.', 'Tre quarti di giro: 3 ms.', '5 + 3 = 8.'],
        svolgimento: ['Seek: 5 ms.', 'Rotazione residua: 4 × 3 ÷ 4 = 3 ms.', 'Inizio lettura: 8 ms.'] },
      { d: 'Un disco a 5400 giri al minuto è sostituito con uno a 7200, con lo stesso tempo di seek. Per entrambi al termine del seek manca un quarto di giro. Quale parte dell’attesa diminuisce?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il ritardo di rotazione', ok: true, fb: 'Il quarto di giro passa da circa 2,78 ms a circa 2,08 ms.' },
        { t: 'Il seek', fb: 'Il seek dipende dal movimento del braccio, rimasto invariato.' },
        { t: 'Entrambe, nella medesima misura', fb: 'Soltanto la rotazione è divenuta più rapida.' }] }
    ],
    sfida: ['cslez4_5_02_disks_02', 'Rotazione, posizionamento e tempo di accesso']
  }
});
