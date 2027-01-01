'use strict';
SL.registra('1.7.5', {
  titolo: 'Risultati numerici e scelta della rappresentazione',
  obiettivo: 'Obiettivo: scegliere fra virgola mobile e intero con scala per una grandezza, e prevedere quando una somma ripetuta in virgola mobile si allontana dal risultato esatto.',
  concetti: [['virgola', 'Virgola mobile'], ['hex', 'Virgola fissa'], ['lente', 'Scarto']],
  filigrana: ['virgola', 'lente', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'virgola', da: 'Dall’unità 1.6.1', t: 'Le frazioni binarie', d: 'Dopo la virgola i pesi sono un mezzo, un quarto, un ottavo. Molte frazioni decimali, scritte in binario, diventano periodiche.' },
      { sim: 'lente', da: 'Dall’unità 1.6.3', t: 'L’arrotondamento', d: 'Nella modalità scelta si arrotonda al valore più vicino. In caso di parità si preferisce la mantissa con l’ultimo bit a zero.' },
      { sim: 'segno', da: 'Dall’unità 1.7.2', t: 'Il fattore di scala', d: 'Un intero che conta decimi rappresenta una grandezza con parte frazionaria: 215 decimi sono 21,5.' }
    ],
    domanda: { d: 'Prima di proseguire: quale di queste frazioni ha una scrittura binaria finita?', o: [
      { t: '1/5', fb: 'Un quinto in binario è periodico: 0,00110011 e così di seguito.' },
      { t: '3/8', ok: true, fb: 'Tre ottavi sono un quarto più un ottavo: in binario 0,011.' },
      { t: '1/10', fb: 'Un decimo in binario è periodico: 0,000110011 e così di seguito.' }
    ] }
  },
  idea: {
    titolo: 'Dieci quote da dieci centesimi',
    termini: ['virgola fissa'],
    testo: [
      'Un programma somma dieci quote di dieci centesimi. Il totale atteso è un euro. Si può calcolare in euro, come numero in virgola mobile, oppure in centesimi, come intero. La differenza fra i due calcoli emerge già dalla prima quota.',
      'In euro la quota è 1/10. In binario la sua scrittura 0,000110011… è periodica. Arrotondata al valore più vicino in binary32, la quota vale circa 0,1000000015 euro.',
      'Il programma parte da zero e aggiunge ogni volta la quota già arrotondata. A ogni passo conserva il risultato in binary32, con arrotondamento al più vicino e pareggio al pari. Dopo cinque somme il risultato è esattamente 0,5 euro. Dopo dieci vale circa 1,0000001192 euro.',
      'In centesimi la quota è 10. Dieci addizioni danno 100, senza errore finché i risultati rientrano nel tipo intero. La scala rimane costante, come per i decimi di grado dell’unità 1.7.2. Questa rappresentazione si chiama [[virgola fissa]]. Per mostrare un importo in euro si separano le ultime due cifre decimali con la virgola.',
      { fig: 'scena', w: 760, h: 96, titolo: 'Dieci addizioni di dieci centesimi', nota: 'A sinistra il calcolo in euro, in virgola mobile a 32 bit. A destra il medesimo calcolo in centesimi interi.', els: [
        SL.el.box('a', 10, 8, 160, 72, 'quota in euro', '0,1000000015', ''), SL.el.linea('l1', 170, 44, 204, 44, 'err'),
        SL.el.box('b', 204, 8, 170, 72, 'dopo dieci somme', '1,0000001192', 'err'),
        SL.el.box('c', 430, 8, 130, 72, 'in centesimi', '10', ''), SL.el.linea('l2', 560, 44, 594, 44, 'on'),
        SL.el.box('d', 594, 8, 156, 72, 'dopo dieci somme', '100', 'on')] },
      'Una frazione ridotta ai minimi termini ha scrittura binaria finita se e solo se il denominatore è una potenza di due. Un quarto di euro si scrive 0,01 in binario e mezzo euro si scrive 0,1. Entrambi rientrano nella precisione e nell’intervallo di binary32. Per 1/10 il fattore 5 del denominatore impedisce una scrittura binaria finita.',
      'La scelta dipende dalla precisione richiesta e dall’intervallo dei valori. Per sommare centesimi basta una scala fissa. Anche una misura come la temperatura può usare una scala fissa se bastano i decimi di grado. La virgola mobile è utile quando i valori hanno ordini di grandezza diversi e si accetta un errore di arrotondamento.'
    ]
  },
  esperimento: {
    faremo: [
      'Il laboratorio somma la stessa quota in euro e in centesimi. I valori in virgola mobile sono mostrati con un massimo di dieci cifre decimali. Il confronto usa i valori prima della presentazione a video.',
      'Lo scarto è il totale in binary32 meno il totale esatto in euro. Con quote di 0,10 euro lo scarto si annulla alla quinta addizione e ricompare alla sesta. Con quote di 0,25 euro rimane nullo in tutti i casi proposti.'
    ],
    vedrai: [
      ['coda', 'Le quote', 'In alto: una cella per ogni quota da sommare.'],
      ['virgola', 'I due totali', 'Al centro: a sinistra il totale in virgola mobile, a destra quello in centesimi.'],
      ['lente', 'Lo scarto', 'In basso: la differenza dal totale esatto, e il confronto fra i due totali.']
    ]
  },
  lab: {
    titolo: 'La medesima somma in due rappresentazioni',
    scena: { w: 860, h: 300 },
    atti: ['La quota', 'Le addizioni', 'Il bilancio'],
    nota: 'Il numero di passi dipende dal numero di addizioni scelto.',
    controlli: [
      { id: 'q', tipo: 'scelta', eti: 'Quota', opzioni: [[10, '0,10 €'], [25, '0,25 €'], [5, '0,05 €'], [50, '0,50 €'], [1, '0,01 €']], valore: 10 },
      { id: 'n', tipo: 'num', eti: 'Numero di addizioni', min: 2, max: 12, salti: [1], valore: 10 }
    ],
    previsione: {
      domanda: (p) => 'Si somma ' + p.n + ' volte la quota di ' + (p.q / 100).toFixed(2).replace('.', ',') + ' euro: una volta in virgola mobile a 32 bit, una volta in centesimi interi. I valori in euro coincideranno esattamente, prima di arrotondare ai centesimi?',
      opzioni: () => [['si', 'Sì, coincidono'], ['no', 'No, sono diversi']]
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'La previsione non coincide con il risultato. ') +
      (esito === 'no' ? 'Resta uno scarto fra i due importi, anche quando a video entrambi mostrano gli stessi centesimi.' :
        p.q % 25 === 0 ? 'La quota e tutte le somme considerate sono esatte in binary32.' : 'Gli arrotondamenti si compensano a questo passo. Con una quota in più i due importi tornano a differire.'),
    costruisci(p) {
      const el = SL.el, passi = [];
      const q = p.q, n = p.n, qf = Math.fround(q / 100), esatta = q % 25 === 0;
      const FR = { 10: ['1/10', 10], 25: ['1/4', 4], 5: ['1/20', 20], 50: ['1/2', 2], 1: ['1/100', 100] }[q];
      const E2 = (c) => (c / 100).toFixed(2).replace('.', ',');
      const F = (x) => (Math.round(x * 100) / 100 === x ? x.toFixed(2) : x.toFixed(10)).replace('.', ',');
      const D = (d) => (d > 0 ? '+' : '−') + Math.abs(d).toFixed(10).replace('.', ',');
      let k = 0, s = 0, c = 0;
      const uguali = () => (c % 25 === 0) && s === c / 100;
      const quadro = (o) => {
        o = o || {};
        const els = [el.nota('t1', 40, 0, 'LA QUOTA DI ' + E2(q) + ' € · DA SOMMARE ' + n + ' VOLTE', 'mono')];
        for (let j = 0; j < n; j++) els.push(el.cella('q' + j, 40 + j * 66, 34, 60, 40, E2(q), j < k ? 'on' : j === o.cur ? 'att' : '', { cls: 'minuta' }));
        const cfr = k > 0 || o.mostra;
        els.push(el.box('bf', 40, 100, 385, 88, 'in virgola mobile, 32 bit', o.f == null ? '·' : o.f, o.foc === 'f' ? 'att' : '', { sim: 'virgola', riga: true }));
        els.push(el.box('bc', 445, 100, 385, 88, 'in centesimi interi', o.c == null ? '·' : o.c, o.foc === 'c' ? 'att' : '', { sim: 'hex', riga: true }));
        els.push(el.box('bs', 40, 206, 385, 76, 'scarto dal totale esatto', !cfr ? '·' : uguali() ? 'nessuno' : D(s - c / 100) + ' €', !cfr ? '' : uguali() ? 'on' : 'err', { sim: 'lente', riga: true }));
        els.push(el.box('bu', 445, 206, 385, 76, 'i due totali', !cfr ? '·' : uguali() ? 'coincidono' : 'sono diversi', !cfr ? '' : uguali() ? 'on' : 'err', { sim: 'bilancio', riga: true }));
        return els;
      };
      const hud = () => [['Addizioni', k + ' su ' + n, 'a'], ['Centesimi', c], ['Virgola mobile', k ? F(s) : '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({}, 0, 'Il medesimo importo in due rappresentazioni', 'La quota è di ' + E2(q) + ' euro. Un programma può conservarla in virgola mobile, come numero di euro, oppure come numero intero di centesimi. La quota è sommata ' + n + ' volte in entrambi i modi.');
      P({ foc: 'c', c: q + (q === 1 ? ' centesimo' : ' centesimi') }, 0, 'La quota in centesimi', 'In centesimi la quota è l’intero ' + q + '. Tutte le quote proposte rientrano nel tipo intero.',
        { calc: E2(q) + ' € = ' + q + (q === 1 ? ' centesimo' : ' centesimi'), chiedi: { d: 'In euro la quota è la frazione ' + FR[0] + '. La sua scrittura binaria è finita?', o: ['Sì', 'No'], g: esatta ? 0 : 1, no: 'Ridotta la frazione ai minimi termini, si verifica se il denominatore è una potenza di due. In questo caso il denominatore è ' + FR[1] + (esatta ? ', che è una potenza di due.' : ', che contiene il fattore 5.') } });
      P({ foc: 'f', f: F(qf) + ' €', c: q + (q === 1 ? ' centesimo' : ' centesimi') }, 0, 'La quota in virgola mobile', 'In euro la quota è la frazione ' + FR[0] + '. ' + (esatta ? 'Il denominatore è una potenza di due, e la scrittura binaria è quindi finita: la quota è conservata esattamente nei 32 bit.' : 'Il denominatore contiene il fattore 5, e la scrittura binaria è quindi periodica. Nei 32 bit è conservato il numero rappresentabile più vicino, che vale circa ' + F(qf) + ' ed è lievemente più ' + (qf > q / 100 ? 'grande' : 'piccolo') + ' della quota esatta.'),
        { calc: E2(q) + ' → ' + F(qf), esito: [esatta ? 'esatta' : 'approssimata', esatta ? 'si' : 'no'] });
      for (let j = 0; j < n; j++) {
        const sp = s, cp = c, vero = s + qf;
        s = Math.fround(vero); c += q;
        const arr = vero !== s, ug = uguali();
        const o = { cur: j, mostra: true, f: F(s) + ' €', c: c + (c === 1 ? ' centesimo = ' : ' centesimi = ') + E2(c) + ' €' }; const els = quadro(o); k = j + 1;
        passi.push({ atto: 1, titolo: 'Addizione ' + k + ' di ' + n,
          testo: 'In centesimi si ottiene ' + cp + ' + ' + q + ' = ' + c + '. ' + (arr ? 'In euro la somma dei due addendi vale circa ' + F(vero) + '. L’arrotondamento in binary32 dà ' + F(s) + '.' : 'La somma dei due addendi in binary32 è rappresentabile senza un ulteriore arrotondamento.') +
              (ug ? (esatta ? ' I due totali coincidono.' : ' Gli errori precedenti si compensano e il totale coincide con il valore esatto.') : ' Lo scarto rispetto al totale esatto è circa ' + D(s - c / 100) + ' euro.'),
          calc: F(sp) + ' + ' + F(qf) + ' → ' + F(s), hud: hud(), els });
      }
      const fine = uguali();
      P({ f: F(s) + ' €', c: c + ' centesimi = ' + E2(c) + ' €' }, 2, fine ? 'I due totali coincidono' : 'I due totali sono diversi',
        fine ? (esatta ? 'Dopo ogni addizione i due totali sono rimasti uguali. La quota di ' + E2(q) + ' euro ha una scrittura binaria esatta, e nessuna somma ha richiesto un arrotondamento.' : 'Dopo ' + n + ' addizioni i due totali coincidono, per effetto di una compensazione fra arrotondamenti. Nei passi precedenti erano diversi, e un’ulteriore addizione li renderebbe nuovamente diversi.')
          : 'Il totale esatto è ' + E2(c) + ' euro. In binary32 si ottengono circa ' + F(s) + ' euro. Alla precisione del centesimo i due importi appaiono uguali. Lo scarto prima di questo arrotondamento è circa ' + D(s - c / 100) + ' euro.',
        { calc: F(s) + (fine ? ' = ' : ' ≠ ') + E2(c) });
      return { passi, esito: fine ? 'si' : 'no' };
    }
  },
  bilancio: {
    regola: [
      'Un valore ha una rappresentazione binaria esatta in un formato fissato se la scrittura binaria è finita e rientra nella precisione e nell’intervallo del formato. Ogni somma può richiedere un nuovo arrotondamento.',
      'Se la scala è fissa, i totali interi sono esatti finché rientrano nel tipo. Con la virgola mobile occorre valutare lo scarto rispetto alla precisione richiesta.'
    ],
    errori: [
      ['Confrontare per uguaglianza un totale in virgola mobile.', 'Dieci addizioni di 0,10 danno circa 1,0000001192. Il confronto con 1 risulta falso.'],
      ['Fondarsi su una coincidenza.', 'Cinque addizioni di 0,10 danno esattamente 0,5 poiché gli arrotondamenti si compensano. La sesta annulla la coincidenza.'],
      ['Convertire in euro a ogni passo.', 'In virgola fissa i calcoli si eseguono sugli interi. La divisione per cento occorre soltanto quando l’importo deve essere mostrato.']
    ],
    saFare: ['Riconoscere le frazioni che la virgola mobile conserva esattamente.', 'Conservare un importo in centesimi interi e convertirlo soltanto al termine.', 'Scegliere fra intero con scala e virgola mobile in base alla grandezza.'],
    esercizi: [
      { d: 'Quale di questi importi in euro è rappresentabile esattamente in binary32?', guida: 'Si scelga la risposta.', o: [
        { t: '0,20 €', fb: 'Venti centesimi sono 1/5, e il cinque è un fattore diverso da due. La scrittura binaria è periodica.' },
        { t: '0,75 €', ok: true, fb: 'Settantacinque centesimi sono 3/4, cioè un mezzo più un quarto: in binario 0,11.' },
        { t: '0,30 €', fb: 'Trenta centesimi sono 3/10, e il dieci contiene il fattore 5. La scrittura binaria è periodica.' }] },
      { d: 'Un programma conserva gli importi in centesimi interi, e somma tre articoli da 0,10 euro e uno da 0,05 euro. Quale intero contiene il totale?', segnaposto: 'Un numero intero', giuste: ['35', 'trentacinque', '35centesimi'],
        ok: 'In centesimi: 10 + 10 + 10 + 5 = 35. Al momento di mostrarlo, il programma scriverà 0,35 euro.',
        diagnosi: [
          { se: ['0.35', '0.35€', '0.35euro'], msg: 'Questo è l’importo in euro. Il programma conserva un intero che conta i centesimi.' },
          { se: ['3.5', '350'], msg: 'Il fattore di scala è cento: un euro vale cento centesimi.' },
          { se: ['30', 'trenta'], msg: 'Sono stati sommati i tre articoli da dieci centesimi. Manca quello da cinque.' }
        ],
        altro: 'Il numero è diverso. Si converta ogni importo in centesimi e si sommino gli interi.',
        indizi: ['0,10 euro sono 10 centesimi.', '0,05 euro sono 5 centesimi.', 'La somma è 10 + 10 + 10 + 5.'],
        svolgimento: ['Tre articoli da 0,10 euro: 3 × 10 = 30 centesimi.', 'Un articolo da 0,05 euro: 5 centesimi.', 'Totale: 30 + 5 = 35 centesimi, cioè 0,35 euro.'] }
    ]
  }
});
