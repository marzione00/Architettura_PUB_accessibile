'use strict';
SL.registra('3.2.2', {
  titolo: 'Latch, flip-flop e clock',
  obiettivo: 'Obiettivo: ricostruire gli stati di un latch SR e confrontare le uscite di un latch D e di un flip-flop D quando il dato cambia a clock alto.',
  concetti: [['flipflop', 'Due porte in retroazione reciproca'], ['clock', 'Un livello oppure un istante'], ['lente', 'La lettura di una traccia nel tempo']],
  filigrana: ['flipflop', 'clock', 'porta'],
  richiami: {
    carte: [
      { sim: 'riproduci', da: 'Dall’unità 3.2.1', t: 'Retroazione e fronte', d: 'Nel registro dell’unità precedente la retroazione riporta Q al multiplexer. Con Carica = 0 le celle acquisiscono di nuovo la stessa parola.' },
      { sim: 'porta', da: 'Dall’unità 1.5.1', t: 'La porta NOR', d: 'Equivale a una OR seguita da una NOT, e dà 1 soltanto quando entrambi gli ingressi valgono 0.' },
      { sim: 'clock', da: 'Dall’unità 1.5.4', t: 'Il ritardo delle porte', d: 'I segnali impiegano tempo per attraversare le porte. Le tabelle di verità descrivono i valori dopo l’assestamento.' }
    ],
    domanda: { d: 'Prima di proseguire: quanto vale NOT (1 OR 0)?', o: [
      { t: '0', ok: true, fb: 'La OR dà 1, poiché un ingresso vale 1. La NOT lo trasforma in 0.' },
      { t: '1', fb: 'Uno è il risultato della sola OR. La NOT che segue lo inverte.' },
      { t: 'Dipende dall’ordine degli ingressi', fb: 'Per la OR l’ordine degli ingressi è indifferente: 1 OR 0 e 0 OR 1 danno entrambi 1.' }
    ] }
  },
  idea: {
    titolo: 'Dal latch SR al campionamento sul fronte',
    termini: ['latch sr', 'latch d', 'flip-flop'],
    testo: [
      'Due porte NOR possono conservare un bit se l’uscita di ciascuna ritorna a un ingresso dell’altra. Nel [[latch sr|latch SR]] della figura la NOR superiore riceve anche R e produce Q. Quella inferiore riceve anche S e produce la seconda uscita, indicata con Q̅.',
      'Con S = 1 e R = 0 la porta inferiore dà 0. La NOR superiore riceve così due zeri e porta Q a 1. Quando S torna a 0, il valore 1 di Q mantiene a 0 l’uscita inferiore. Con S = 0 e R = 1 si ottiene invece Q = 0. Anche questo stato si conserva quando entrambi gli ingressi tornano a 0.',
      { fig: 'scena', w: 720, h: 170, titolo: 'Il latch SR, con Q = 1', nota: 'Con S = R = 0 la NOR superiore riceve due zeri e dà 1. La NOR inferiore riceve 0 e 1 e dà 0.', els: [
        SL.el.cella('r', 20, 24, 60, 40, '0', 'zero', { piccola: true, so: 'R' }), SL.el.cella('s', 20, 112, 60, 40, '0', 'zero', { piccola: true, so: 'S' }),
        SL.el.box('n1', 260, 10, 170, 62, 'NOR', '1', 'on', { cls: 'stretta' }), SL.el.box('n2', 260, 102, 170, 62, 'NOR', '0', '', { cls: 'stretta' }),
        SL.el.linea('a1', 80, 44, 260, 24, ''), SL.el.linea('a2', 80, 132, 260, 148, ''),
        SL.el.linea('q1', 430, 40, 600, 40, 'on'), SL.el.linea('q2', 430, 133, 600, 133, ''),
        SL.el.linea('x1', 480, 40, 480, 80, 'on'), SL.el.linea('x2', 480, 80, 226, 80, 'on'), SL.el.linea('x3', 226, 80, 226, 118, 'on'), SL.el.linea('x4', 226, 118, 260, 118, 'on'),
        SL.el.linea('y1', 530, 133, 530, 92, ''), SL.el.linea('y2', 530, 92, 200, 92, ''), SL.el.linea('y3', 200, 92, 200, 52, ''), SL.el.linea('y4', 200, 52, 260, 52, ''),
        SL.el.cella('q', 600, 24, 60, 40, '1', 'att', { piccola: true, so: 'Q' }), SL.el.cella('nq', 600, 112, 60, 42, '0', 'zero', { piccola: true, so: 'Q̅' })
      ] },
      'La combinazione S = R = 1 è vietata. Entrambe le NOR danno 0 e le uscite perdono la complementarità. Se poi i due ingressi tornano a 0 quasi insieme, il valore finale di Q dipende dai tempi di rilascio e dai ritardi delle porte. La tabella logica da sola non permette di prevederlo.',
      'Nel [[latch d|latch D]] il dato D e l’abilitazione EN generano i due comandi secondo le relazioni `S = EN AND D` e `R = EN AND (NOT D)`. A segnali stabili i comandi si escludono a vicenda. Con EN = 0 valgono entrambi 0. Con EN = 1 il latch è trasparente e Q segue D dopo il ritardo delle porte. Alla chiusura il latch conserva l’ultimo dato stabile.',
      'Se EN coincide con il clock, una variazione di D durante il livello alto raggiunge Q. Per campionare D una sola volta per ciclo si può usare un [[flip-flop]] D con due latch in serie. Il primo è aperto a clock basso e si chiude alla salita. Il secondo si apre alla salita e trasferisce in uscita il bit trattenuto dal primo. Le variazioni successive di D a clock alto si fermano al primo latch.',
      'Nei registri del corso il fronte attivo è la salita da 0 a 1. Esistono anche flip-flop che campionano alla discesa da 1 a 0. In entrambi i casi il dato deve restare stabile attorno al fronte attivo e l’uscita si assesta dopo un breve ritardo.'
    ]
  },
  esperimento: {
    faremo: [
      'Il clock abilita un latch D quando è alto e comanda un flip-flop D sul fronte di salita. I due dispositivi partono dallo stesso stato e ricevono lo stesso dato D. I controlli fissano il bit iniziale, D alla prima salita e D durante il resto del livello alto.',
      'Con D a 1 alla salita e a 0 poco dopo, il terzo intervallo mostra la differenza tra le due celle. Il quarto indica quale bit rimane memorizzato in ciascuna. Ripetendo la prova con D costante si ottengono due tracce uguali.'
    ],
    vedrai: [
      ['clock', 'Il clock', 'Prima riga: il livello del clock in cinque intervalli successivi.'],
      ['input', 'Il dato', 'Seconda riga: il valore di D.'],
      ['flipflop', 'Le due uscite', 'Terza e quarta riga: Q del latch e Q del flip-flop.']
    ]
  },
  lab: {
    titolo: 'Il medesimo dato, due celle',
    scena: { w: 860, h: 300 },
    atti: ['Clock basso', 'Prima salita', 'D a clock alto', 'Discesa', 'Seconda salita'],
    controlli: [
      { id: 'q', tipo: 'scelta', eti: 'Bit conservato all’inizio', opzioni: [[0, '0'], [1, '1']], valore: 0 },
      { id: 'd', tipo: 'scelta', eti: 'D al primo fronte', opzioni: [[0, '0'], [1, '1']], valore: 1 },
      { id: 'e', tipo: 'scelta', eti: 'D a clock ancora alto', opzioni: [[0, '0'], [1, '1']], valore: 0 }
    ],
    nota: 'Ogni colonna riporta i valori a segnali stabili. Nel quarto intervallo D può variare solo dopo la chiusura del latch. Le due salite aprono gli intervalli 2 e 5.',
    previsione: {
      domanda: (p) => 'Un latch D attivo a livello alto e un flip-flop D attivo in salita conservano entrambi ' + p.q + '. Al fronte di salita D vale ' + p.d + '. Poi, a clock ancora alto, D ' + (p.e === p.d ? 'resta a ' + p.d : 'passa a ' + p.e) + '. A segnali stabili, prima della discesa del clock, quanto valgono le due uscite?',
      opzioni: () => [['0,0', 'Latch 0, flip-flop 0'], ['0,1', 'Latch 0, flip-flop 1'], ['1,0', 'Latch 1, flip-flop 0'], ['1,1', 'Latch 1, flip-flop 1']]
    },
    confronto: (pred, esito, p) => { const T = (k) => 'latch ' + k[0] + ', flip-flop ' + k[2]; return 'La previsione indicava ' + T(pred) + '. Prima della discesa del clock le uscite valgono ' + T(esito) + '. ' + (pred === esito ? 'La previsione coincide con l’esito.' : 'Il flip-flop ha catturato D al fronte, quando valeva ' + p.d + ', e da allora lo ignora. Il latch resta aperto per tutto il livello alto, quindi presenta l’ultimo valore di D, che è ' + p.e + '.'); },
    costruisci(p) {
      const el = SL.el, passi = [], q = p.q, d = p.d, e = p.e;
      const CK = [0, 1, 1, 0, 1], D = [d, d, e, d, d], XC = (k) => 200 + k * 130;
      const { QL, QF } = SL.unita322.traccia(CK, D, q);
      const quadro = (o) => {
        const t = o.t, els = [el.nota('r0', 20, 52, 'clock', 'mono'), el.nota('r1', 20, 112, 'dato D', 'mono'), el.nota('r2', 20, 182, 'Q del latch', 'mono', o.latch ? 'att' : ''), el.nota('r3', 20, 242, 'Q del flip-flop', 'mono', o.ff ? 'att' : ''),
          el.nota('f1', XC(1), 0, '↑ fronte', 'mono minuta', t === 1 ? 'att' : ''), el.nota('f4', XC(4), 0, '↑ fronte', 'mono minuta', t === 4 ? 'att' : ''), el.nota('f3', XC(3), 0, '↓ discesa', 'mono minuta', t === 3 ? 'att' : '')];
        for (let k = 0; k < 5; k++) {
          const vista = k <= t, qui = k === t;
          const c = (id, y, v, txt, forte) => els.push(el.cella(id + k, XC(k), y, 116, 44, vista ? txt : '·', !vista ? 'off' : qui && forte ? 'att' : v ? 'on' : 'zero', { piccola: true, cls: 'minuta' }));
          c('ck', 38, CK[k], CK[k] ? 'alto' : 'basso', false);
          c('d', 98, D[k], String(D[k]), o.dato);
          c('ql', 168, QL[k], String(QL[k]), o.latch);
          c('qf', 228, QF[k], String(QF[k]), o.ff);
        }
        els.push(el.cursore('cur', XC(t), 282, 116));
        if (el.testo) {
          const evento = ['clock basso', 'prima salita', 'clock ancora alto', 'clock basso dopo la discesa', 'seconda salita'][t];
          els.push(el.testo('momento', 'Intervallo ' + (t + 1) + ', ' + evento + '. D = ' + D[t] + '. Il latch mostra ' + QL[t] + ' e il flip-flop mostra ' + QF[t] + '.'));
        }
        return els;
      };
      const hud = (t) => [['Clock', CK[t] ? 'alto' : 'basso', 'a'], ['Q del latch', String(QL[t])], ['Q del flip-flop', String(QF[t]), 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(o.t), els: quadro(o) }, extra));

      P({ t: 0 }, 0, 'Prima del fronte', 'Con il clock basso le due celle conservano ' + q + ', mentre D vale ' + d + '. Il latch è chiuso e il flip-flop attende la salita del clock.',
        { chiedi: { d: 'Il clock è basso. In questo istante il latch D trasferisce il dato in uscita?', o: ['Sì', 'No'], g: 1, no: 'Il latch è aperto soltanto mentre la sua abilitazione, in questo caso il clock, è al livello alto.' } });
      P({ t: 1, latch: true, ff: true }, 1, 'Prima salita', 'Il flip-flop campiona D al fronte di salita. Il latch si apre e segue D. ' + (q === d ? 'Le uscite rimangono a ' + q + ', il valore che le celle contenevano già.' : 'Dopo il ritardo di propagazione entrambe le uscite passano da ' + q + ' a ' + d + '.'),
        { calc: 'Q del latch = ' + d + ' · Q del flip-flop = ' + d, chiedi: { d: 'Il clock resta alto. Quale delle due celle continua a seguire D?', o: ['Il latch', 'Il flip-flop'], g: 0, no: 'Il flip-flop considera D soltanto nell’istante del fronte. Il latch resta aperto per tutto il livello alto.' } });
      P({ t: 2, dato: true, latch: true }, 2, e === d ? 'D resta costante' : 'Il latch segue D', 'Mentre il clock è ancora alto, D ' + (e === d ? 'rimane a ' + d + '. Il latch è aperto, ma il dato coincide con quello che il flip-flop ha campionato alla salita.' : 'passa da ' + d + ' a ' + e + '. Il latch segue il dato e mostra ' + e + '. Il flip-flop conserva ' + d + ', il valore campionato alla salita.'),
        { calc: 'Q del latch = ' + e + ' · Q del flip-flop = ' + d });
      P({ t: 3, latch: true, dato: true }, 3, 'Il latch si chiude', 'Alla discesa del clock il latch si chiude con D = ' + e + '. Il flip-flop conserva ' + d + '. ' + (e === d ? 'Durante il livello basso D rimane a ' + d + '.' : 'Solo dopo la chiusura D torna a ' + d + '. Il latch mantiene ' + e + ' per tutto il livello basso.'),
        { calc: 'Q del latch = ' + e + ' · Q del flip-flop = ' + d, chiedi: e !== d ? { d: 'Al prossimo fronte di salita D vale ' + d + '. Come si comporteranno le due uscite?', o: ['Resteranno diverse', 'Torneranno uguali'], g: 1, no: 'Al fronte il flip-flop cattura ' + d + ' e il latch si riapre su ' + d + ': entrambe le uscite valgono ' + d + '.' } : null });
      if (!passi[passi.length - 1].chiedi) delete passi[passi.length - 1].chiedi;
      P({ t: 4, latch: true, ff: true }, 4, 'Seconda salita', 'Il flip-flop campiona di nuovo ' + d + ' e il latch si riapre. ' + (e === d ? 'Le uscite coincidono in tutti e cinque gli intervalli.' : 'Le uscite tornano uguali. Negli intervalli 3 e 4 il latch mostrava ' + e + ' e il flip-flop ' + d + '. Il confronto richiesto dalla previsione riguarda l’intervallo 3.'),
        { calc: 'Q del latch = ' + d + ' · Q del flip-flop = ' + d, esito: [e === d ? 'uscite sempre uguali' : 'uscite diverse negli intervalli 3 e 4', e === d ? 'si' : ''] });
      return { passi, esito: QL[2] + ',' + QF[2] };
    }
  },
  bilancio: {
    regola: [
      'Nel latch a NOR un impulso sul solo S imposta Q a 1 e un impulso sul solo R lo azzera. Con entrambi gli ingressi a 0 il latch conserva uno stato valido. La coppia (1, 1) è vietata.',
      'Il latch attivo alto segue D finché EN = 1. Il flip-flop del laboratorio campiona D alle sole salite del clock. Durante il livello alto una variazione di D può quindi separare le due uscite.'
    ],
    errori: [
      ['Impiegare latch e flip-flop come sinonimi.', 'Il latch è sensibile a un livello, il flip-flop a un fronte. Con un dato che cambia a clock alto le loro uscite divergono.'],
      ['Ritenere che il flip-flop segua D mentre il clock è alto.', 'Dopo il fronte il flip-flop ignora D. Esso lo considera di nuovo soltanto al fronte di salita successivo.'],
      ['Attivare contemporaneamente S e R.', 'Con S e R entrambi a 1 le due NOR danno 0. Se i comandi si disattivano quasi insieme, i ritardi possono determinare quale stato si stabilisce.']
    ],
    saFare: ['Spiegare come due NOR incrociate conservino un bit.', 'Distinguere la cella sensibile al livello da quella sensibile al fronte.', 'Seguire nel tempo le uscite di un latch e di un flip-flop, dato l’andamento del clock e di D.'],
    esercizi: [
      { d: 'Un latch SR realizzato con due NOR conserva Q = 0. Gli ingressi passano a S = 1 e R = 0, rimangono in questa condizione fino all’assestamento e poi tornano entrambi a 0. Quanto vale Q al termine?', guida: 'Si scelga la risposta.', o: [
        { t: '1', ok: true, fb: 'S ha portato Q a 1. Con S e R di nuovo a 0, le due porte mantengono quel valore.' },
        { t: '0', fb: 'Lo stato iniziale è stato modificato dall’1 su S. Una volta tornati a 0 gli ingressi, il latch conserva il valore nuovo.' },
        { t: 'Dipende dai ritardi delle porte', fb: 'L’impulso su S dura abbastanza da stabilire Q = 1 mentre R resta a 0. Il risultato è determinato.' }] },
      { d: 'Il clock abilita un latch D a livello alto e comanda un flip-flop D in salita. Entrambe le celle conservano 1 e ricevono lo stesso dato D. Al fronte di salita D vale 0. Mentre il clock è ancora alto, D sale a 1 e vi resta. A segnali stabili, prima della discesa del clock, quanto valgono le due uscite?', guida: 'Si scelga la risposta.', o: [
        { t: 'Latch 1, flip-flop 0', ok: true, fb: 'Il flip-flop ha catturato 0 al fronte. Il latch, ancora aperto, ha seguito D fino a 1.' },
        { t: 'Latch 0, flip-flop 1', fb: 'I ruoli sono scambiati: il latch segue D durante il livello alto, mentre il flip-flop resta sul valore del fronte.' },
        { t: 'Latch 1, flip-flop 1', fb: 'Il flip-flop ha catturato D al fronte, quando valeva 0, e ignora la variazione successiva.' },
        { t: 'Latch 0, flip-flop 0', fb: 'Il latch è aperto per tutto il livello alto, quindi segue D quando sale a 1.' }] }
    ],
    sfida: ['cslez3_2_03_random_assembly', 'Acquisizione sul fronte di clock']
  }
});
SL.unita322 = {
  // Ogni campione descrive l’intervallo a segnali assestati. La traccia parte a clock basso.
  traccia(clock, dati, iniziale) {
    const QL = [], QF = [];
    let latch = iniziale, ff = iniziale;
    clock.forEach((alto, k) => {
      if (alto) latch = dati[k];
      if (alto && clock[k - 1] === 0) ff = dati[k];
      QL.push(latch);
      QF.push(ff);
    });
    return { QL, QF };
  }
};
