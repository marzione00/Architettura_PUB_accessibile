'use strict';
SL.registra('3.6.1', {
  titolo: 'Dalla sovrapposizione alla pipeline controllata',
  obiettivo: 'Obiettivo: ricostruire il passaggio di un’istruzione da uno stadio al successivo e distinguere i segnali calcolati nel ciclo da quelli già memorizzati.',
  concetti: [['register', 'I registri di pipeline'], ['clock', 'Il fronte comune'], ['pipeline', 'Una posizione per ciclo']],
  filigrana: ['pipeline', 'register', 'clock'],
  richiami: {
    carte: [
      { sim: 'flipflop', da: 'Dall’unità 3.2.2', t: 'Il flip-flop', d: 'Cattura il dato al fronte di salita e lo conserva fino al fronte successivo.' },
      { sim: 'cpu', da: 'Dall’unità 3.4.1', t: 'Lo stato cambia al fronte', d: 'Durante il ciclo la logica calcola i nuovi valori. Al fronte i registri abilitati acquisiscono i dati ormai stabili.' },
      { sim: 'tabella', da: 'Dall’unità 3.5.2', t: 'L’istantanea di un ciclo', d: 'In ogni ciclo ciascuno stadio ospita al massimo un’istruzione.' }
    ],
    domanda: { d: 'Due registri sono collegati in serie, il primo contiene 7 e il secondo 3. Al fronte ciascuno cattura il proprio ingresso. Che cosa contiene il secondo immediatamente dopo?', o: [
      { t: '7', ok: true, fb: 'Il secondo registro cattura il valore che il primo mostrava prima del fronte.' },
      { t: '3', fb: 'Il 3 era il contenuto precedente, sostituito al fronte.' },
      { t: 'Il valore nuovo del primo registro', fb: 'Il valore nuovo del primo registro compare dopo il fronte, quando il secondo ha già acquisito il 7.' }
    ] }
  },
  idea: {
    titolo: 'Un registro fra stadi consecutivi',
    termini: ['cpu con pipeline', 'registro di pipeline'],
    testo: [
      'Nel ciclo 5 di una [[cpu con pipeline|CPU con pipeline]] possono trovarsi cinque istruzioni diverse. Mentre F preleva I5, D decodifica I4, E esegue I3, M tratta I2 e W conclude I1. Per scrivere il risultato di I1 serve ancora il nome del suo registro di destinazione. Quello di I4, ora in decodifica, potrebbe essere diverso.',
      'Un [[registro di pipeline]] conserva insieme i dati e i segnali di controllo di una stessa istruzione. Il registro D riceve da F i campi dell’istruzione, fra cui `icode` e `ifun`. In E arrivano gli operandi e i comandi per l’ALU. M riceve il risultato dell’ALU e, per una scrittura in memoria, anche il dato da scrivere. W conserva i valori da trasferire al banco dei registri e le rispettive destinazioni.',
      { fig: 'scena', w: 720, h: 112, titolo: 'Le istruzioni nei cinque stadi al ciclo 5', nota: 'I1 è entrata al ciclo 1. Le sigle da I1 a I5 identificano le istruzioni in corso, ciascuna con i propri dati.', els:
        SL.pipe.stadi('g', ['I5', 'I4', 'I3', 'I2', 'I1'], { x: 10, y: 8, w: 124, gap: 20, h: 64 })
          .concat([0, 1, 2, 3].map((j) => SL.el.linea('gl' + j, 10 + j * 144 + 124, 40, 10 + (j + 1) * 144, 40, 'on'))) },
      'Il registro F ha un compito diverso. Conserva l’indirizzo di prelievo, eventualmente previsto. La scelta del PC rientra nello stadio F e precede la lettura della memoria delle istruzioni. Nel diagramma I5 indica quale istruzione si preleva a quell’indirizzo.',
      'Il prefisso maiuscolo identifica un campo registrato. Se per I3 valgono `E_valA` = 3 ed `E_valB` = 7, una somma produce `e_valE` = 10. La minuscola indica l’uscita della logica di E. Durante il ciclo 5 il campo `M_valE` appartiene ancora a I2.',
      'Al fronte che chiude il ciclo 5 i registri abilitati acquisiscono insieme i rispettivi ingressi. Al ciclo 6 `M_valE` vale 10 per I3 ed E contiene gli operandi di I4. Gli operandi di I4 compaiono solo dopo il fronte e potranno influire su M al fronte successivo. Senza attese, ogni istruzione avanza così di uno stadio per ciclo.'
    ]
  },
  esperimento: {
    faremo: [
      'I1 entra in F al ciclo 1. I controlli permettono di scegliere la lunghezza del flusso e il ciclo che precede il fronte da osservare.',
      'Si confrontino M prima del fronte e W dopo il fronte. Con tre istruzioni al ciclo 7, l’ultima è già in W. Il passaggio al ciclo 8 mostra come si svuota la pipeline.'
    ],
    vedrai: [
      ['register', 'Prima del fronte', 'La prima riga indica l’istruzione presente in ciascuno stadio.'],
      ['clock', 'Gli ingressi', 'La seconda riga identifica a quale istruzione si riferiscono i dati in ingresso.'],
      ['pipeline', 'Dopo il fronte', 'L’ultima riga mostra gli stadi nel ciclo successivo.']
    ]
  },
  lab: {
    titolo: 'Un fronte, cinque catture',
    scena: { w: 860, h: 292 },
    atti: ['Prima del fronte', 'Gli ingressi', 'Il fronte', 'Una posizione per ciclo'],
    controlli: [
      { id: 'n', tipo: 'scelta', eti: 'Istruzioni del flusso', opzioni: [[3, '3'], [6, '6']], valore: 6 },
      { id: 'c', tipo: 'scelta', eti: 'Ciclo prima del fronte', opzioni: [[4, '4'], [5, '5'], [6, '6'], [7, '7']], valore: 4 }
    ],
    nota: 'Le istruzioni avanzano senza stalli. Uno stadio vuoto non elabora alcuna istruzione valida.',
    previsione: {
      domanda: (p) => 'Un flusso di ' + p.n + ' istruzioni indipendenti entra nella pipeline dal ciclo 1, un’istruzione per ciclo. Il ciclo ' + p.c + ' sta per terminare. Quale istruzione occuperà lo stadio W immediatamente dopo il fronte?',
      opzioni: (p) => Array.from(new Set([0, ...[3, 4, 2].map((j) => SL.unita361.occ(p.n, p.c, j))])).sort((a, b) => a - b).map((v) => [v, v ? 'I' + v : 'Nessuna'])
    },
    confronto: (pred, esito, p) => {
      const nome = v => v ? 'I' + v : 'nessuna istruzione';
      const msg = pred === esito ? 'Previsione corretta.' : 'La previsione indicava ' + nome(pred) + '.';
      return msg + (esito ? ' Dopo il fronte W ospita I' + esito + ', che prima era in M.' : ' Dopo il fronte W è vuoto perché M era già vuoto.');
    },
    costruisci(p) {
      const el = SL.el, U = SL.unita361, passi = [], n = p.n, c = p.c, ST = SL.pipe.NOMI;
      const A = ST.map((_, j) => U.occ(n, c, j)), B = ST.map((_, j) => U.occ(n, c + 1, j)), nome = (i) => (i ? 'I' + i : '');
      const elenco = (v) => { const x = ST.map((s, j) => (v[j] ? 'I' + v[j] + ' in ' + s : null)).filter(Boolean); return x.length ? x.join(', ') : 'nessuna istruzione'; };
      const quadro = (f) => {
        const els = [el.nota('t0', 20, 0, 'PRIMA DEL FRONTE · CICLO ' + c, 'mono', f < 2 ? 'att' : '')];
        SL.pipe.stadi('a', A.map(nome), { x: 20, y: 22, h: 66, st: A.map((i, j) => (f === 3 && j === 3 ? 'att' : i ? 'on' : 'off')) }).forEach((e) => els.push(e));
        ST.forEach((s, j) => els.push(el.cella('i' + j, 29 + j * 166, 122, 140, 30, f >= 1 ? (B[j] ? 'I' + B[j] : 'vuoto') : '·', f === 1 ? (B[j] ? 'att' : 'zero') : f > 1 && B[j] ? 'on' : 'off', { so: 'ingresso di ' + s })));
        els.push(el.nota('t1', 20, 170, 'DOPO IL FRONTE · CICLO ' + (c + 1), 'mono', f >= 2 ? 'att' : ''));
        SL.pipe.stadi('b', f >= 2 ? B.map(nome) : ['·', '·', '·', '·', '·'], { x: 20, y: 192, h: 66, st: B.map((i, j) => (f < 2 ? 'off' : f === 2 ? (i ? 'att' : 'off') : f === 3 && j === 4 ? (i ? 'att' : 'zero') : i ? 'on' : 'off')) }).forEach((e) => els.push(e));
        return els;
      };
      const hud = (f) => { const v = f < 2 ? A : B; return [['Ciclo', String(f < 2 ? c : c + 1), 'a'], ['Stadi occupati', String(v.filter(Boolean).length)], ['In W', v[4] ? 'I' + v[4] : 'nessuna', 'c']]; };
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));
      const riga = (v, sep) => ST.map((s, j) => s + sep + (v[j] ? 'I' + v[j] : '·')).join('  ');

      P(0, 0, 'Durante il ciclo ' + c, 'Durante il ciclo ' + c + (A.filter(Boolean).length === 1 ? ' resta soltanto ' : ' si osservano ') + elenco(A) + '. Le uscite dei registri restano stabili fino al fronte.',
        { calc: 'ciclo ' + c + ':  ' + riga(A, ' '), chiedi: { d: 'Quando E esegue una somma, quale registro riceve il risultato al fronte?', o: ['Nel registro E', 'Nel registro M', 'Nel registro W'], g: 1, no: 'Ogni stadio prepara l’ingresso del registro che lo segue. A E segue M.' } });
      P(1, 1, 'Gli ingressi preparati', (A[3] ? 'Lo stadio M prepara per W i dati di I' + A[3] + '.' : 'Poiché M è vuoto, W non riceverà dati validi.') + (B[0] ? ' Per F è pronto l’indirizzo di I' + B[0] + '.' : ' Il flusso è esaurito e non ci sono altri prelievi.'), { calc: 'ingressi:  ' + riga(B, ' ← ') });
      P(2, 2, 'Il fronte', 'Sul fronte di salita i cinque registri acquisiscono insieme i dati in ingresso.' + (A[4] ? ' I' + A[4] + ' esce da W.' : '') + ' Ciclo ' + (c + 1) + ': ' + elenco(B) + '.', { calc: 'ciclo ' + (c + 1) + ':  ' + riga(B, ' ') });
      P(3, 3, 'Lo stadio W', B[4] ? 'I' + B[4] + ' passa da M a W. Nel registro W sono ora disponibili i dati preparati in M per questa istruzione.' : 'L’ultima istruzione è uscita da W. Tutti e cinque gli stadi sono vuoti.', { calc: 'istruzione in W dopo il fronte = istruzione in M prima del fronte', esito: [B[4] ? 'in W: I' + B[4] : 'W vuoto', 'si'] });
      P(4, 3, 'Una sola posizione', A[2] ? 'W acquisisce il risultato di M prima che compaiano i nuovi dati in uscita dal registro M. I' + A[2] + ' passa ora da E a M e arriverà in W al ciclo ' + (c + 2) + '.' : (A[3] ? 'M ha trasferito a W i dati dell’ultima istruzione. Poiché E era vuoto, ora anche M è vuoto.' : 'Con il flusso esaurito non entra alcuna istruzione in F. La pipeline resta vuota dopo l’uscita di I' + n + '.'), { calc: 'M al ciclo ' + c + ' → W al ciclo ' + (c + 1), esito: [B[4] ? 'in W: I' + B[4] : 'W vuoto', 'si'] });
      return { passi, esito: B[4] };
    }
  },
  bilancio: {
    regola: [
      'F conserva un indirizzo di prelievo. I registri D, E, M e W mantengono insieme dati e segnali di controllo delle rispettive istruzioni.',
      'In assenza di stalli ogni istruzione avanza di uno stadio al fronte. Per esempio, il risultato `e_valE` della somma diventa `M_valE` nel ciclo successivo.'
    ],
    errori: [
      ['Ritenere che un’istruzione attraversi più registri nel medesimo fronte.', 'Un registro acquisisce il risultato già pronto al suo ingresso. Il nuovo dato in uscita può contribuire solo alla cattura successiva.'],
      ['Confondere lo stadio con il registro.', 'Il registro conserva i dati. Lo stadio è la logica che li elabora durante il ciclo.'],
      ['Trascurare lo stadio F quando il flusso è terminato.', 'Dopo l’ultimo prelievo lo stadio F resta vuoto, mentre le istruzioni già entrate continuano ad avanzare.']
    ],
    saFare: ['Indicare il contenuto di ogni registro dopo un fronte.', 'Distinguere le uscite di un registro dai suoi ingressi.', 'Leggere le sigle con la maiuscola e con la minuscola.'],
    esercizi: [
      { d: 'Al ciclo 6 di un flusso di otto istruzioni indipendenti si osservano I6 in F, I5 in D, I4 in E, I3 in M e I2 in W. Quale istruzione occupa lo stadio E dopo il fronte? Si risponda con il suo numero.', segnaposto: 'Un numero', giuste: ['5', 'i5', 'cinque'],
        ok: 'Il registro E riceve i dati dell’istruzione che prima del fronte si trovava in D, cioè I5.',
        diagnosi: [
          { se: ['4', 'i4'], msg: 'I4 è l’istruzione che E conteneva prima del fronte. Al fronte passa in M.' },
          { se: ['6', 'i6'], msg: 'I6 passa da F a D: avanza di una sola posizione.' },
          { se: ['3', 'i3'], msg: 'I3 si trova più avanti: al fronte passa da M a W.' }
        ],
        altro: 'Per ricostruire E dopo il fronte si parte dallo stadio che lo precede.',
        indizi: ['Ogni istruzione avanza di una posizione.', 'Il registro E riceve dallo stadio D.', 'Prima del fronte D conteneva I5.'],
        svolgimento: ['Prima del fronte: D = I5.', 'Al fronte il registro E cattura il risultato dello stadio D.', 'Dopo il fronte: E = I5.'] },
      { d: 'Che cosa indica la sigla `W_valM`?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il campo valM conservato nel registro W', ok: true, fb: 'La maiuscola iniziale indica un valore conservato in un registro di pipeline.' },
        { t: 'Il valore valM che uno stadio sta calcolando in questo ciclo', fb: 'Un valore in corso di calcolo ha l’iniziale minuscola, come `m_valM`.' },
        { t: 'La parola che lo stadio W scrive nella memoria dei dati', fb: 'Lo stadio W scrive nel banco dei registri. valM è la parola letta dalla memoria nello stadio M, giunta ora al registro W.' }] },
      { d: 'Un flusso di quattro istruzioni indipendenti entra nella CPU con pipeline dal ciclo 1. Quale istruzione occupa lo stadio D dopo il fronte che chiude il ciclo 4? Si risponda con il suo numero.', segnaposto: 'Un numero', giuste: ['4', 'i4', 'quattro'],
        ok: 'Al ciclo 4 lo stadio F ospita I4. Al fronte I4 passa in D.',
        diagnosi: [
          { se: ['5', 'i5'], msg: 'Il flusso ha quattro istruzioni: I5 non esiste, e dopo il fronte lo stadio F resta vuoto.' },
          { se: ['3', 'i3'], msg: 'I3 occupa D prima del fronte. Al fronte passa in E.' }
        ],
        altro: 'Si determini l’istruzione che al ciclo 4 occupa F: al fronte passa in D.',
        indizi: ['Al ciclo 4 entra in F la quarta istruzione.', 'Al fronte ogni istruzione avanza di una posizione.', 'Da F si passa a D.'],
        svolgimento: ['Ciclo 4: F = I4, D = I3, E = I2, M = I1.', 'Al fronte I4 passa da F a D.', 'Ciclo 5: D = I4, e F resta vuoto.'] }
    ],
    sfida: ['cslez3_6_01_random_assembly', 'Istruzioni presenti nei cinque stadi']
  }
});
// L'istruzione che occupa lo stadio j (0 = F … 4 = W) al ciclo c, in un flusso di n istruzioni: 0 se lo stadio è vuoto.
SL.unita361 = { occ: (n, c, j) => { const i = c - j; return i >= 1 && i <= n ? i : 0; } };
