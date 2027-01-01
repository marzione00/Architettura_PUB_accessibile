'use strict';
/* Prova del capitolo 4.2: una domanda per unità. */
(() => {
  const I = SL.scritture.intero, ESA = SL.scritture.esa, H = SL.kern.H;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const MS = (v) => I(v).concat([v + 'ms']);

  SL.registraProva('4.2', { domande: [
    // 4.2.1 · il servizio richiesto, oppure il valore di RCX
    (r) => {
      if (r.int(0, 2) > 0) {
        const s = r.scegli([[0, 0], [1, 1], [60, 2]]), a = r.int(0, 9), OPZ = ['La lettura dal descrittore ' + a, 'La scrittura sul descrittore ' + a, 'La terminazione con il codice di uscita ' + a], NOMI = ['read', 'write', 'exit'];
        return { u: '4.2.1', d: 'Un programma Linux x86-64 con un solo flusso esegue SYSCALL con RAX = ' + s[0] + ' e RDI = ' + a + '. Quale servizio richiede al kernel?', guida: 'Si scelga la risposta.', o: [{ t: OPZ[s[1]], ok: true, fb: 'Il numero ' + s[0] + ' seleziona ' + NOMI[s[1]] + '. RDI indica ' + (s[1] === 2 ? 'il codice di uscita.' : 'il descrittore di file.') }]
          .concat([0, 1, 2].filter((k) => k !== s[1]).map((k) => ({ t: OPZ[k], fb: 'Per questo servizio RAX dovrebbe valere ' + [0, 1, 60][k] + '. Con RAX = ' + s[0] + ' il kernel seleziona ' + NOMI[s[1]] + '.' }))) };
      }
      const a = 0x4000 + r.int(1, 3000), v = a + 2, giuste = ESA(v, 4);
      return { u: '4.2.1', d: 'L’istruzione SYSCALL di due byte inizia all’indirizzo ' + H(a) + '. Quale valore riceve RCX? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste,
        ok: 'RCX punta all’istruzione successiva. Il suo indirizzo è ' + H(a) + ' + 2 = ' + H(v) + '.',
        diagnosi: DIAG(giuste, [
          { se: ESA(a, 4), msg: 'Questo è l’indirizzo della SYSCALL stessa. RCX riceve quello dell’istruzione seguente.' },
          { se: ESA(a + 4, 4), msg: 'SYSCALL occupa 2 byte.' },
          { se: ESA(a + 1, 4), msg: 'SYSCALL occupa 2 byte.' }
        ]),
        altro: 'RCX riceve l’indirizzo immediatamente successivo ai due byte di SYSCALL.',
        indizi: ['RCX riceve l’indirizzo di ripresa.', 'SYSCALL occupa 2 byte.', H(a) + ' + 2.'],
        svolgimento: ['Indirizzo di SYSCALL: ' + H(a) + '.', 'Lunghezza: 2 byte.', 'RCX = ' + H(v) + '.'] };
    },
    // 4.2.2 · una write verso una pipe
    (r) => {
      const parola = r.scegli(['COMPUTER', 'PROCESSO', 'REGISTRO', 'TASTIERA', 'SEGMENTO', 'ACCUMULO']), n = r.int(2, 7), ok = r.int(0, 2) > 0, cosa = r.int(0, 1);
      const testa = 'RSI punta alla prima lettera di ' + parola + ', un byte per lettera. Il programma esegue write con RDX = ' + n + '. Il descrittore ' + (ok ? 'indica il lato di scrittura di una pipe con un lettore e spazio sufficiente.' : 'è stato chiuso e il numero è ancora libero.') + ' Il buffer è valido. ';
      if (cosa === 0) { const giuste = I(ok ? n : -9); return { u: '4.2.2', d: testa + 'Quale valore trova in RAX al ritorno?', segnaposto: 'Un numero', giuste,
        ok: ok ? 'La voce consente la scrittura. Il kernel copia ' + n + ' byte e ne restituisce il conteggio.' : 'La voce è vuota. Il kernel restituisce −9, l’errore EBADF, senza copiare alcun byte.',
        diagnosi: DIAG(giuste, [
          { se: I(ok ? -9 : n), msg: ok ? 'Il descrittore è valido e la scrittura riesce.' : 'Il descrittore è chiuso. La convalida fallisce prima della copia.' },
          { se: I(8), msg: 'RDX limita la scrittura a ' + n + ' byte.' },
          { se: I(0), msg: ok ? 'I byte sono stati copiati e RAX ne riporta il numero.' : 'Un errore si segnala con un valore negativo.' },
          { se: I(9), msg: 'Il numero 9 è maggiore dei byte richiesti. Per EBADF si avrebbe −9 in RAX.' }
        ]),
        altro: 'Il risultato dipende dalla voce indicata dal descrittore e dal numero di byte richiesti.',
        indizi: [ok ? 'Il descrittore indica una pipe aperta in scrittura.' : 'Il descrittore è già stato chiuso.', ok ? 'Il kernel copia i byte richiesti.' : 'Il kernel risponde con EBADF, codice 9.', ok ? 'RAX = ' + n + '.' : 'RAX = −9.'],
        svolgimento: ['Convalida del descrittore: ' + (ok ? 'riuscita.' : 'fallita.'), ok ? 'Byte copiati: ' + n + '.' : 'Byte copiati: nessuno.', 'RAX = ' + (ok ? n : '−9') + '.'] }; }
      const giuste = ok ? [parola.slice(0, n).toLowerCase()] : ['nessuna', 'nessuno', 'niente', '0'];
      return { u: '4.2.2', d: testa + 'Quali lettere entrano nella pipe? Si scrivano in ordine, oppure si scriva «nessuna».', segnaposto: 'Le lettere, in ordine', giuste,
        ok: ok ? 'RDX = ' + n + ' seleziona i primi ' + n + ' byte del buffer: ' + parola.slice(0, n) + '.' : 'La convalida fallisce prima della copia e la pipe resta invariata.',
        diagnosi: DIAG(giuste, [
          { se: [parola.toLowerCase()], msg: ok ? 'RDX limita la scrittura a ' + n + ' byte.' : 'Il descrittore è chiuso e nessun byte è copiato.' },
          ok ? { se: ['nessuna'], msg: 'Il descrittore è valido e la copia avviene.' } : { se: [parola.slice(0, n).toLowerCase()], msg: 'Queste lettere entrerebbero con un descrittore valido. In questo caso la convalida fallisce.' },
          ok ? { se: [parola.slice(-n).toLowerCase()], msg: 'La write ha inizio dal primo byte del buffer.' } : null
        ]),
        altro: 'Con un descrittore valido la copia parte dalla prima lettera. Con una voce libera la copia non comincia.',
        indizi: [ok ? 'Il descrittore è valido.' : 'Il descrittore è chiuso.', ok ? 'La write ha inizio dal primo byte del buffer.' : 'La convalida precede la copia.', ok ? 'I primi ' + n + ' byte di ' + parola + '.' : 'Nessun byte è copiato.'],
        svolgimento: ['Convalida: ' + (ok ? 'riuscita.' : 'fallita.'), ok ? 'Byte richiesti: ' + n + '.' : 'Nessuna copia.', ok ? 'Nella pipe: ' + parola.slice(0, n) + '.' : 'Nella pipe: nessuna lettera.'] };
    },
    // 4.2.3 · preparare la chiamata successiva
    (r) => {
      const base = 0x5000 + 0x100 * r.int(0, 40), n = r.int(12, 60), ok = r.int(0, 3) > 0, k = ok ? r.int(3, n - 2) : 0, cosa = r.int(0, 1);
      const testa = 'Un programma esegue write con RSI = ' + H(base) + ' e RDX = ' + n + '. ' + (ok ? 'Il kernel restituisce ' + k + '. Il programma prosegue con i soli byte rimasti. ' : 'Il kernel restituisce −9 (EBADF). Il programma corregge il descrittore prima di riprovare. ');
      if (cosa === 0) { const v = base + k, giuste = ESA(v, 4); return { u: '4.2.3', d: testa + 'Quale valore va scritto in RSI per la chiamata successiva? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1A0', giuste,
        ok: ok ? 'Il puntatore avanza dei byte confermati: ' + H(base) + ' + ' + k + ' = ' + H(v) + '.' : 'Con EBADF il controllo precede la copia. Il puntatore resta ' + H(base) + '.',
        diagnosi: DIAG(giuste, [
          ok ? { se: ESA(base, 4), msg: 'I primi ' + k + ' byte sono già stati consegnati. Una ripresa da questo indirizzo li invierebbe di nuovo.' } : { se: ESA(base + 9, 4), msg: 'Il 9 è il codice dell’errore. Nessun byte è stato consegnato.' },
          ok ? { se: ESA(base + parseInt(String(k), 16), 4), msg: 'Il conteggio è decimale. ' + k + ' byte equivalgono a ' + H(k) + ' byte.' + (parseInt(String(k), 16) === n ? ' L’indirizzo indicato è anche quello oltre l’ultimo byte del buffer.' : '') } : { se: ESA(base - 9, 4), msg: 'Il valore −9 segnala EBADF. Aggiungerlo al puntatore porterebbe prima del buffer.' },
          ok ? { se: ESA(base + n, 4), msg: 'Questo è l’indirizzo che segue la fine del buffer. Sono stati consegnati soltanto ' + k + ' byte.' } : null
        ]),
        altro: ok ? 'Il puntatore avanza del numero di byte che la chiamata ha scritto.' : 'EBADF precede la copia. Il primo byte da scrivere resta lo stesso.',
        indizi: ok ? ['I byte confermati sono ' + k + '.', k + ' in esadecimale è ' + H(k) + '.', H(base) + ' + ' + H(k) + '.'] : ['Un valore negativo è un errore.', 'Nessun byte è stato consegnato.', 'Il puntatore resta ' + H(base) + '.'],
        svolgimento: ok ? ['Byte confermati: ' + k + ' = ' + H(k) + '.', 'Nuovo puntatore: ' + H(base) + ' + ' + H(k) + '.', 'RSI = ' + H(v) + '.'] : ['RAX negativo: errore.', 'Byte confermati: 0.', 'RSI = ' + H(base) + '.'] }; }
      const v = n - k, giuste = I(v);
      return { u: '4.2.3', d: testa + 'Quale valore va scritto in RDX per la chiamata successiva?', segnaposto: 'Un numero', giuste,
        ok: ok ? 'La lunghezza diminuisce dei byte confermati: ' + n + ' − ' + k + ' = ' + v + '.' : 'Il controllo del descrittore ha preceduto la copia. La lunghezza resta ' + n + '.',
        diagnosi: DIAG(giuste, [
          ok ? { se: I(n), msg: 'Con la lunghezza invariata la chiamata richiederebbe ' + k + ' byte oltre la fine del buffer.' } : { se: I(n - 9), msg: 'Il 9 è il codice dell’errore. Nessun byte è stato consegnato.' },
          ok ? { se: I(k), msg: 'Questi sono i byte già consegnati. Occorrono quelli residui.' } : { se: I(n + 9), msg: 'Un valore negativo è escluso dai calcoli.' }
        ]),
        altro: ok ? 'Il residuo si ottiene sottraendo i byte scritti da quelli richiesti.' : 'Con EBADF restano da scrivere tutti i byte iniziali.',
        indizi: ok ? ['Erano richiesti ' + n + ' byte.', 'Ne sono stati consegnati ' + k + '.', n + ' − ' + k + '.'] : ['Un valore negativo è un errore.', 'Nessun byte è stato consegnato.', 'La lunghezza resta ' + n + '.'],
        svolgimento: ok ? ['Richiesti: ' + n + '.', 'Confermati: ' + k + '.', 'RDX = ' + v + '.'] : ['RAX negativo: errore.', 'Confermati: 0.', 'RDX = ' + n + '.'] };
    },
    // 4.2.4 · quando termina una read su una pipe vuota
    (r) => {
      const bl = r.int(0, 2) > 0, t = r.int(3, 40), d = r.int(1, 5), cosa = r.int(0, 2) > 0 ? 0 : 1;
      const testa = 'A 0 ms l’unico lettore chiede un byte a una pipe vuota in modo ' + (bl ? 'bloccante' : 'non bloccante') + '. Lo scrittore tiene aperta la pipe e invia un solo byte a ' + t + ' ms. ' + (bl ? 'L’arrivo del byte risveglia il lettore, che riceve la CPU ' + d + ' ms dopo.' : 'Il lettore conserva il proprio descrittore.') + ' Il modello trascura i tempi di ingresso, copia e ritorno. ';
      if (cosa === 0) { const v = bl ? t + d : 0, giuste = MS(v); return { u: '4.2.4', d: testa + 'Dopo quanti millisecondi termina la read?', segnaposto: 'Un numero', giuste,
        ok: bl ? 'Il lettore torna pronto a ' + t + ' ms e riceve il processore a ' + t + ' + ' + d + ' = ' + v + ' ms.' : 'Nel modo non bloccante la read ritorna immediatamente, a 0 ms, con l’errore EAGAIN.',
        diagnosi: DIAG(giuste, [
          bl ? { se: MS(t), msg: 'A ' + t + ' ms il lettore torna pronto. Per terminare la read deve ricevere il processore.' } : { se: MS(t + d), msg: 'La chiamata è già terminata quando arriva il byte. Con O_NONBLOCK il lettore non attende dati.' },
          bl ? { se: MS(0), msg: 'Nel modo bloccante la read attende il byte.' } : { se: MS(t), msg: 'Nel modo non bloccante la read ritorna senza attendere il byte.' },
          bl ? { se: MS(d), msg: 'Il ritardo di ' + d + ' ms decorre dal risveglio a ' + t + ' ms.' } : null
        ]),
        altro: 'Solo in modo bloccante occorre attendere il byte e poi l’assegnazione della CPU.',
        indizi: bl ? ['Il lettore resta sospeso fino a ' + t + ' ms.', 'Attende quindi il processore per ' + d + ' ms.', t + ' + ' + d + '.'] : ['La pipe è vuota.', 'Nel modo non bloccante la read non attende.', 'Termina a 0 ms.'],
        svolgimento: bl ? ['Risveglio: ' + t + ' ms.', 'Attesa del processore: ' + d + ' ms.', 'Fine della read: ' + v + ' ms.'] : ['Pipe vuota, modo non bloccante.', 'RAX = −11, EAGAIN.', 'Fine della read: 0 ms.'] }; }
      const v = bl ? 0 : 1, giuste = I(v).concat(v === 0 ? ['nessuno', 'zero'] : ['uno']);
      return { u: '4.2.4', d: testa + 'Quanti byte contiene la pipe all’istante ' + (t + d + 5) + ' ms, se la pipe resta aperta e non avvengono altre letture o scritture?', segnaposto: 'Un numero', giuste,
        ok: bl ? 'La read bloccante ha prelevato il byte alla ripresa e la pipe è di nuovo vuota.' : 'La read era già terminata con EAGAIN. Il byte giunto in seguito resta nella pipe.',
        diagnosi: DIAG(giuste, [
          { se: I(bl ? 1 : 0), msg: bl ? 'La read bloccante, alla ripresa, preleva il byte dalla pipe.' : 'Nessuna read è in corso all’arrivo del byte, che resta pertanto nella pipe.' }
        ]),
        altro: 'Il byte resta nella pipe fino al prelievo da parte del lettore.',
        indizi: [bl ? 'Il lettore attende il byte all’interno della read.' : 'La read è terminata a 0 ms, senza dati.', 'Il byte giunge a ' + t + ' ms.', bl ? 'La read lo preleva a ' + (t + d) + ' ms.' : 'Nessuna read lo preleva.'],
        svolgimento: ['Byte nella pipe a ' + t + ' ms: 1.', bl ? 'La read riprende e lo preleva.' : 'Nessuna read lo preleva.', 'Byte nella pipe: ' + v + '.'] };
    },
    // 4.2.5 · i permessi decidono l'esito di open
    (r) => {
      const c = [r.scegli([6, 7, 4]), r.scegli([0, 4, 6, 2]), r.scegli([0, 4, 6, 2])], chi = r.int(0, 2), cosa = r.int(0, 2) > 0 ? 'lettura' : 'scrittura', peso = cosa === 'lettura' ? 4 : 2, ok = (c[chi] & peso) !== 0;
      const CHI = ['Il proprietario', 'Un membro del gruppo del file diverso dal proprietario', 'Un utente esterno al gruppo del file e diverso dal proprietario'], NOMI = ['il proprietario', 'il gruppo', 'gli altri'];
      return { u: '4.2.5', d: 'Un file ordinario ha permessi 0' + c.join('') + '. ' + CHI[chi] + ' ne richiede l’apertura in sola ' + cosa + '. Contano solo i nove bit del file e il primo descrittore libero è 3. Quale valore restituisce il servizio diretto open in RAX?', guida: 'Si scelga la risposta.', o: [
        { t: '3, un nuovo descrittore', ok, fb: ok ? 'Per ' + NOMI[chi] + ' vale la cifra ' + c[chi] + ', che contiene il peso ' + peso + ' della ' + cosa + '.' : 'Per ' + NOMI[chi] + ' vale la cifra ' + c[chi] + ', priva del peso ' + peso + ' della ' + cosa + '.' },
        { t: '−13, accesso negato', ok: !ok, fb: !ok ? 'Per ' + NOMI[chi] + ' vale la cifra ' + c[chi] + ', priva del peso ' + peso + ' della ' + cosa + '. Il kernel segnala EACCES.' : 'Per ' + NOMI[chi] + ' vale la cifra ' + c[chi] + ', che contiene il peso ' + peso + ' della ' + cosa + '.' },
        { t: '−9, descrittore non valido', fb: 'EBADF riguarda un descrittore non valido. In questo caso occorre stabilire se i permessi concedono l’apertura.' }] };
    }
  ] });
})();
