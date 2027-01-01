'use strict';
SL.registra('2.7.6', {
  titolo: 'Pila ombra e protezioni complementari',
  obiettivo: 'Obiettivo: confrontare gli indirizzi di ritorno sulle due pile e riconoscere quali errori nei dati locali restano fuori dal confronto.',
  concetti: [['pila', 'Due pile'], ['bilancio', 'Il confronto di RET'], ['scudo', 'Difese complementari']],
  filigrana: ['pila', 'scudo', 'bilancio'],
  richiami: {
    carte: [
      { sim: 'pila', da: 'Dall’unità 2.6.2', t: 'CALL e RET', d: 'CALL salva sulla pila ordinaria l’indirizzo dell’istruzione successiva. In un ritorno regolare RET lo usa per riprendere nel chiamante.' },
      { sim: 'conflitto', da: 'Dall’unità 2.7.2', t: 'Un dato di controllo fra i dati', d: 'In alcuni frame l’indirizzo di ritorno si trova vicino ai dati locali. Una scrittura fuori limite può alterarlo.' },
      { sim: 'scudo', da: 'Dall’unità 2.7.3', t: 'I limiti della sentinella', d: 'Il controllo segnala una differenza fra la sentinella riletta e il riferimento. Da solo non verifica l’integrità di altri dati.' }
    ],
    domanda: { d: 'Prima di proseguire: il confronto della sentinella dà due valori uguali. Che cosa si può concludere sull’indirizzo di ritorno?', o: [
      { t: 'Il confronto da solo non ne garantisce l’integrità', ok: true, fb: 'La funzione ha confrontato il valore di guardia con il riferimento. L’indirizzo di ritorno è un dato diverso.' },
      { t: 'È certamente quello originale', fb: 'L’uguaglianza riguarda i valori della sentinella. Per verificare l’indirizzo serve un controllo distinto.' },
      { t: 'È stato certamente modificato', fb: 'Anche un frame intatto supera il controllo della sentinella.' }
    ] }
  },
  idea: {
    titolo: 'Una copia protetta dell’indirizzo di ritorno',
    termini: ['pila ombra'],
    testo: [
      'Il chiamante si aspetta di riprendere all’istruzione che segue CALL. Se il valore salvato sulla pila ordinaria cambia, per rilevare la differenza al ritorno serve un riferimento indipendente.',
      'Quando la [[pila ombra]] è attiva, il processore conserva una seconda copia dell’indirizzo in una zona di memoria protetta. Le normali istruzioni di scrittura, come MOV, non possono modificarla. Nel modello è CALL a inserire l’indirizzo in entrambe le pile.',
      'Al ritorno RET confronta le due copie. Se coincidono, il ritorno può proseguire. Se differiscono, il processore solleva un’[[eccezione del processore|eccezione]] di protezione del flusso di controllo, indicata con #CP. Il salto viene impedito. La gestione successiva dell’errore spetta al sistema operativo.',
      { fig: 'scena', w: 720, h: 150, titolo: 'Due copie del medesimo indirizzo', nota: 'Una normale istruzione MOV può modificare i dati della pila ordinaria. La copia sulla pila ombra è protetta da queste scritture.', els: [
        SL.el.zona('z1', 10, 6, 330, 138, 'PILA ORDINARIA'), SL.el.zona('z2', 380, 6, 330, 138, 'PILA OMBRA'),
        SL.el.cella('a1', 30, 38, 130, 40, '0x401080', 'on', { piccola: true, cls: 'minuta' }), SL.el.nota('m1', 172, 50, 'indirizzo di ritorno', 'mono minuta'),
        SL.el.cella('a2', 30, 90, 130, 40, '7', '', { piccola: true, cls: 'minuta' }), SL.el.nota('m2', 172, 102, 'dato locale', 'mono minuta'),
        SL.el.cella('b1', 400, 38, 130, 40, '0x401080', 'att', { piccola: true, cls: 'minuta' }), SL.el.nota('m3', 542, 50, 'copia protetta', 'mono minuta'),
        SL.el.nota('n1', 400, 102, 'copia salvata da CALL', 'mono minuta')
      ] },
      'Quando cambia il valore di un contatore locale, il confronto fra gli indirizzi può riuscire anche se il calcolo ha già prodotto un risultato errato. La sentinella verifica il proprio valore, la pila ombra verifica il ritorno e il controllo dei limiti previene gli accessi fuori dall’oggetto.',
      'Su x86 la pila ombra fa parte della tecnologia CET, Control-flow Enforcement Technology. Per usarla nello spazio utente occorrono il supporto del processore, un sistema operativo predisposto e l’attivazione per il programma in esecuzione.'
    ]
  },
  esperimento: {
    faremo: [
      'La chiamata deve tornare a 0x401080. Il modello confronta un frame intatto con due casi di errore, uno sul dato locale e l’altro sull’indirizzo di ritorno ordinario.',
      'A parità di errore, la presenza della copia protetta può modificare l’esito di RET. La verifica termina al trasferimento del controllo o alla segnalazione di #CP.'
    ],
    vedrai: [
      ['pila', 'La pila ordinaria', 'A sinistra: l’indirizzo di ritorno e il dato locale della funzione.'],
      ['scudo', 'La pila ombra', 'A destra: la copia dell’indirizzo di ritorno, quando il meccanismo è attivo.'],
      ['bilancio', 'Il confronto', 'In basso: i due valori prelevati da RET e l’esito.']
    ]
  },
  lab: {
    titolo: 'Due copie dell’indirizzo di ritorno',
    scena: { w: 860, h: 410 },
    atti: ['Prima della chiamata', 'CALL', 'All’interno della funzione', 'Il confronto', 'L’esito'],
    controlli: [
      { id: 'caso', tipo: 'scelta', eti: 'Scrittura errata', opzioni: [['niente', 'nessuna'], ['ret', 'sull’indirizzo di ritorno'], ['dato', 'sul dato locale']], valore: 'ret' },
      { id: 'd', tipo: 'scelta', eti: 'Scarto sull’indirizzo', opzioni: [[8, '8 byte'], [16, '16 byte']], valore: 8 },
      { id: 'ombra', tipo: 'scelta', eti: 'Pila ombra', opzioni: [['si', 'attiva'], ['no', 'disattivata']], valore: 'si' }
    ],
    nota: 'Lo scarto riguarda solo l’indirizzo alterato. Il listato è parziale e il modello assume destinazioni valide e accessibili, senza altri errori o controlli.',
    previsione: {
      domanda: (p) => 'CALL salva l’indirizzo di ritorno 0x401080. ' + SL.unita276.DESCR[p.caso].replace('#a', SL.unita276.HA(0x401080 + p.d)) + ' La pila ombra è ' + (p.ombra === 'si' ? 'attiva' : 'disattivata') + '. Nel modello tutte le destinazioni indicate sono valide. Qual è l’effetto di RET?',
      opzioni: (p) => [['ok', 'Ritorno a 0x401080'], ['alt', 'Salta a ' + SL.unita276.HA(0x401080 + p.d)], ['cp', 'Eccezione #CP, senza salto']]
    },
    confronto: (pred, esito, p) => {
      const N = { ok: 'ritorno a 0x401080', alt: 'salto a ' + SL.unita276.HA(0x401080 + p.d), cp: 'eccezione #CP' };
      return (pred === esito ? 'Esito previsto, ' + N[esito] + '. ' : 'Previsione «' + N[pred] + '», esito «' + N[esito] + '». ') + (esito === 'cp' ? 'Le copie differiscono e il processore impedisce il ritorno.' :
        esito === 'alt' ? 'La copia ordinaria è alterata. Nel modello manca il controllo sulla seconda copia.' :
          p.caso === 'dato' ? 'Il dato locale è cambiato. RET usa l’indirizzo di ritorno, che è rimasto intatto.' : 'La funzione riprende nel chiamante all’istruzione successiva a CALL.');
    },
    costruisci(p) {
      const el = SL.el, X = SL.x86, U = SL.unita276, HA = U.HA, passi = [], C = p.caso, attiva = p.ombra === 'si', ALT = 0x401080 + p.d;
      const st = { rit: null, omb: null, dato: null, rsp: 0xA000, concluso: false, letto: null, lettoO: null, esito: '' };
      const LIS = [['0x40107B', 'call f'], ['0x401080', 'mov rbx, rax'], ['0x4011A0', 'f: sub rsp, 8'], ['corpo omesso', 'dati locali'], ['0x4011C2', 'add rsp, 8'], ['0x4011C6', 'ret']];
      const quadro = (o) => {
        const els = [el.nota('n1', 20, 0, 'Listato parziale', 'mono')];
        X.listato('l', LIS, o.riga, { x: 20, y: 24, w: 230, passo: 55 }).forEach(e => { if (e.st === 'on') e.st = ''; els.push(e); });
        els.push(el.zona('z1', 262, 0, 340, 238, 'PILA ORDINARIA'), el.zona('z2', 620, 0, 220, 238, attiva ? 'PILA OMBRA' : 'PILA OMBRA · SPENTA', attiva ? '' : 'off'));
        X.pila('s', [
          { a: 0xA000, txt: 'del chiamante' },
          { a: 0x9FF8, txt: st.rit == null || st.concluso ? null : HA(st.rit), st: st.concluso ? null : o.colpoRit ? 'err' : o.leggi ? 'att' : null },
          { a: 0x9FF0, txt: st.dato == null ? null : String(st.dato), st: o.colpoDato ? 'err' : null }
        ], { x: 274, y: 34, w: 170, passo: 50, rsp: st.rsp, descriviPila: true }).forEach(e => els.push(e));
        els.push(el.nota('q1', 280, 190, st.rit == null || st.concluso ? '' : '0x9FF8: indirizzo di ritorno', 'mono minuta'), el.nota('q2', 280, 210, st.dato == null ? '' : '0x9FF0: dato locale', 'mono minuta'));
        els.push(el.cella('o1', 640, 84, 180, 44, attiva && st.omb != null && !st.concluso ? HA(st.omb) : '·', !attiva || st.omb == null || st.concluso ? 'off' : o.leggi ? 'att' : 'on', { piccola: true, cls: 'minuta' }),
          el.nota('q3', 640, 150, attiva ? st.concluso ? 'copia rimossa' : st.omb == null ? 'in attesa di CALL' : 'copia protetta' : 'nessuna copia', 'mono minuta'));
        els.push(el.box('b1', 262, 256, 276, 66, 'valore letto da RET', st.letto == null ? '·' : HA(st.letto), o.leggi ? 'att' : st.letto != null ? 'on' : '', { cls: 'stretta' }),
          el.box('b2', 548, 256, 292, 66, 'copia letta dalla pila ombra', !attiva ? 'assente' : st.lettoO == null ? '·' : HA(st.lettoO), !attiva ? 'off' : o.leggi ? 'att' : st.lettoO != null ? 'on' : '', { cls: 'stretta' }),
          el.box('b3', 262, 332, 578, 66, 'esito di RET', st.esito || '·', o.fine ? (o.male ? 'err' : 'att') : '', { cls: 'stretta' }));
        if (el.testo) {
          const indirizzo = st.concluso || st.rit == null ? 'nessuna copia attiva per questa chiamata' : 'indirizzo di ritorno ' + HA(st.rit) + (o.colpoRit ? ' alterato' : '');
          els.push(el.testo('stato', 'Pila ordinaria, ' + indirizzo + (st.dato == null ? '' : ', dato locale ' + st.dato + (o.colpoDato ? ' alterato' : '')) + '. Pila ombra ' +
            (!attiva ? 'disattivata.' : st.concluso || st.omb == null ? 'senza una copia attiva per questa chiamata.' : 'con copia protetta ' + HA(st.omb) + '.')));
          els.filter(e => /^(z[12]|q[123]|o1)$/.test(e.id)).forEach(e => { e.desc = false; });
        }
        return els;
      };
      const hud = () => [['RSP', HA(st.rsp), 'a'], ['Pila ombra', !attiva ? 'disattivata' : st.omb == null || st.concluso ? '·' : HA(st.omb)], ['Esito', st.esito || '·', 'c']];
      const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

      P({ riga: 0 }, 0, 'Prima della chiamata', 'RSP vale 0xA000 ed è allineato a 16 byte. La CALL comincia a 0x40107B e occupa cinque byte. L’istruzione successiva è a 0x401080. ' + (attiva ? 'La pila ombra è attiva.' : 'La pila ombra è disattivata.'),
        { calc: '0x40107B + 5 = 0x401080', chiedi: { d: attiva ? 'Su quante pile CALL depositerà l’indirizzo 0x401080?' : 'Con la pila ombra disattivata, in quante posizioni sarà conservato l’indirizzo 0x401080?', o: ['Una', 'Due'], g: attiva ? 1 : 0, no: attiva ? 'Con il meccanismo attivo CALL scrive due copie: una sulla pila ordinaria e una sulla pila ombra.' : 'Senza pila ombra l’indirizzo si trova soltanto sulla pila ordinaria.' } });
      st.rit = 0x401080; st.rsp = 0x9FF8; if (attiva) st.omb = 0x401080;
      P({ riga: 0 }, 1, attiva ? 'CALL scrive due copie' : 'CALL scrive una copia', 'CALL sottrae 8 a RSP e salva 0x401080 nella cella a 0x9FF8. ' + (attiva ? 'Il processore salva lo stesso valore sulla pila ombra.' : 'Il modello conserva la sola copia ordinaria.'), { calc: 'RSP = 0xA000 − 8 = 0x9FF8' });
      st.dato = 7; st.rsp = 0x9FF0;
      P({ riga: 2 }, 2, 'Il dato locale', 'SUB riserva otto byte a partire da 0x9FF0. Il corpo della funzione, omesso nel listato, vi scrive 7. ' + (attiva ? 'Una scrittura ordinaria non può modificare la copia sulla pila ombra.' : 'L’indirizzo di ritorno si trova nella cella adiacente.'), { calc: '[0x9FF0] = 7' });
      if (C === 'ret') {
        st.rit = ALT;
        P({ riga: 3, colpoRit: true }, 2, 'Il ritorno alterato', 'Nel caso simulato il valore letto a 0x9FF8 differisce da quello salvato da CALL di ' + p.d + ' byte. ' + (attiva ? 'La copia protetta è ancora 0x401080.' : 'È disponibile la sola copia ordinaria.'),
          { calc: '0x401080 + ' + p.d + ' = ' + HA(ALT), chiedi: attiva ? { d: 'RET confronterà le due copie dell’indirizzo. Sono uguali?', o: ['Sì', 'No'], g: 1, no: 'La pila ordinaria contiene ' + HA(ALT) + ', la pila ombra 0x401080.' } : null });
      } else if (C === 'dato') {
        st.dato = 99;
        P({ riga: 3, colpoDato: true }, 2, 'La scrittura errata', 'Un errore produce una scrittura sulla cella 0x9FF0. Il dato locale passa da 7 a 99. L’indirizzo di ritorno, nella cella adiacente, resta 0x401080.',
          { calc: '[0x9FF0] = 99', chiedi: attiva ? { d: 'RET confronterà le due copie dell’indirizzo di ritorno. Sono uguali?', o: ['Sì', 'No'], g: 0, no: 'La scrittura ha modificato il dato locale. Le due copie dell’indirizzo valgono entrambe 0x401080.' } : null });
      } else {
        P({ riga: 3 }, 2, 'Nessuna scrittura errata', 'La funzione esegue il proprio corpo senza errori. Ogni scrittura cade nella cella a cui era destinata, e l’indirizzo di ritorno resta 0x401080.', { calc: 'indirizzo di ritorno: 0x401080' });
      }
      if (!passi.at(-1).chiedi) delete passi.at(-1).chiedi;
      st.rsp = 0x9FF8; st.dato = null;
      P({ riga: 4 }, 3, 'Il rilascio del dato locale', 'ADD riporta RSP a 0x9FF8. La cella del dato locale esce dal frame attivo e la cima indica la copia ordinaria del ritorno.', { calc: 'RSP = 0x9FF0 + 8 = 0x9FF8' });
      st.letto = st.rit; if (attiva) st.lettoO = st.omb;
      const discordanza = attiva && st.letto !== st.lettoO;
      P({ riga: 5, leggi: true }, 3, attiva ? 'Il confronto di RET' : 'La sola copia ordinaria', 'RET legge ' + HA(st.letto) + ' dalla pila ordinaria' + (attiva ? ' e ' + HA(st.lettoO) + ' da quella protetta. Le due copie ' + (discordanza ? 'sono diverse.' : 'coincidono.') : '. Poiché la pila ombra è disattivata, il processore non esegue il confronto.'), { calc: attiva ? HA(st.letto) + (discordanza ? ' ≠ ' : ' = ') + HA(st.lettoO) : 'nessun confronto' });
      const esito = discordanza ? 'cp' : st.letto !== 0x401080 ? 'alt' : 'ok';
      st.esito = esito === 'cp' ? 'eccezione #CP' : esito === 'alt' ? 'salta a ' + HA(ALT) : 'ritorno a 0x401080';
      if (discordanza) {
        P({ riga: 5, leggi: true, fine: true }, 4, 'Il ritorno è impedito', 'Il processore solleva #CP. La scena conserva i valori al confronto. Il sistema operativo riceve l’eccezione e la simulazione si ferma prima della sua gestione.', { calc: '#CP, nessun salto', esito: ['eccezione #CP', 'si'] });
      } else {
        st.concluso = true; st.rsp = 0xA000;
        P({ riga: esito === 'alt' ? null : 1, fine: true, male: C !== 'niente' }, 4,
          esito === 'alt' ? 'Una destinazione inattesa' : C === 'dato' ? 'Ritorno regolare con un dato errato' : 'Ritorno regolare',
          (esito === 'alt' ? 'Nel modello la destinazione ' + HA(ALT) + ' è valida, ma diversa da quella attesa dal chiamante. Il confronto con la copia protetta avrebbe rilevato la differenza.' :
            'Il programma riprende a 0x401080, subito dopo CALL.' + (C === 'dato' ? ' Durante il calcolo il dato locale valeva 99 anziché 7. RET non verifica quel dato.' : ' L’indirizzo salvato è rimasto intatto.')) +
            ' RSP torna al valore iniziale di 0xA000.', { calc: 'RIP = ' + HA(st.letto), esito: [st.esito, C === 'niente' ? 'si' : 'no'] });
      }
      return { passi, esito };
    }
  },
  bilancio: {
    regola: [
      'Con la pila ombra attiva, CALL salva l’indirizzo di ritorno su due pile e RET confronta le due copie. Una differenza provoca l’eccezione #CP, e il salto è escluso.',
      'Il confronto riguarda soltanto gli indirizzi di ritorno. I dati locali restano affidati alle altre difese e, in primo luogo, al controllo dei limiti scritto nel codice.'
    ],
    errori: [
      ['Ritenere che la pila ombra protegga i dati.', 'Un dato locale alterato lascia identiche le due copie dell’indirizzo, e RET ritorna regolarmente.'],
      ['Ritenere che l’eccezione #CP ripari il danno.', 'Il processore impedisce il ritorno e segnala il problema. La cella sulla pila ordinaria resta alterata.'],
      ['Considerare una sola protezione sufficiente.', 'La sentinella verifica il valore di guardia e la pila ombra confronta gli indirizzi di ritorno. La causa della scrittura errata va corretta nel codice.']
    ],
    saFare: ['Indicare dove CALL salva l’indirizzo di ritorno quando la pila ombra è attiva.', 'Prevedere l’esito di RET quando una delle due copie è stata alterata.', 'Distinguere gli errori rilevati dalla pila ombra da quelli che essa lascia passare.'],
    esercizi: [
      { d: 'Una CALL si trova all’indirizzo 0x4010F3, occupa 5 byte e salva l’indirizzo di ritorno su entrambe le pile. Prima di RET una scrittura errata somma 0x10 alla copia sulla pila ordinaria. Quale valore preleva RET dalla pila ombra? Si risponda in esadecimale.', segnaposto: 'Indirizzo esadecimale', giuste: ['0x4010f8', '4010f8', '4010f8h'],
        ok: 'L’indirizzo di ritorno è 0x4010F3 + 5 = 0x4010F8. La copia sulla pila ombra resta invariata, mentre la pila ordinaria contiene 0x401108.',
        diagnosi: [
          { se: ['0x401108', '401108'], msg: 'Il valore indicato è quello sulla pila ordinaria dopo la scrittura. La pila ombra conserva la copia originale.' },
          { se: ['0x4010f3', '4010f3'], msg: 'Il valore indicato è l’indirizzo della CALL. L’indirizzo di ritorno è quello dell’istruzione successiva, 5 byte più avanti.' },
          { se: ['0x401103', '401103'], msg: 'È stato sommato 0x10 all’indirizzo della CALL. La copia sulla pila ombra è l’indirizzo dell’istruzione successiva, e nessuna scrittura la modifica.' }
        ],
        altro: 'CALL salva l’indirizzo dell’istruzione successiva. Sulla pila ombra è rimasto il valore iniziale.',
        indizi: ['CALL salva l’indirizzo dell’istruzione successiva.', '0x4010F3 + 5 = 0x4010F8.', 'La scrittura errata raggiunge soltanto la pila ordinaria.'],
        svolgimento: ['Indirizzo di ritorno: 0x4010F3 + 5 = 0x4010F8.', 'Pila ordinaria dopo la scrittura: 0x4010F8 + 0x10 = 0x401108.', 'Pila ombra: 0x4010F8, invariata. RET trova due valori diversi e solleva #CP.'] },
      { d: 'Con la pila ombra attiva, una scrittura oltre i limiti modifica un contatore locale e lascia invariato l’indirizzo di ritorno. Che cosa accade quando la funzione giunge a RET?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il ritorno avviene senza segnalare l’errore sul contatore', ok: true, fb: 'Le due copie dell’indirizzo coincidono. I dati locali sono estranei alla pila ombra.' },
        { t: 'Il processore solleva l’eccezione #CP', fb: 'L’eccezione deriva da due copie diverse dell’indirizzo di ritorno. In questo caso sono identiche.' },
        { t: 'La pila ombra ripristina il valore del contatore', fb: 'La pila ombra conserva una copia dell’indirizzo di ritorno. RET non ha una copia del contatore da cui ripristinarlo.' }] }
    ]
  }
});
SL.unita276 = {
  HA: (a) => '0x' + a.toString(16).toUpperCase(),
  DESCR: { niente: 'Prima di RET nessuna scrittura è errata.', ret: 'Prima di RET una scrittura errata modifica l’indirizzo sulla pila ordinaria in #a.', dato: 'Prima di RET una scrittura errata modifica un dato locale e lascia invariato l’indirizzo di ritorno.' }
};
