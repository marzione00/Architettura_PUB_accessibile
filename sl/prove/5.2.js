'use strict';
/* Prova del capitolo 5.2: una domanda per unità. */
(() => {
  const I = SL.scritture.intero;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };

  SL.registraProva('5.2', { domande: [
    // 5.2.1 · una variabile dopo fork, oppure chi riceve quale valore
    (r) => {
      if (r.int(0, 3) === 0) { const pid = r.int(1200, 9800), zero = r.int(0, 1) === 0; return { u: '5.2.1', d: 'Immediatamente dopo una chiamata a fork, un processo esamina il valore restituito e trova ' + (zero ? 0 : pid) + '. Quale conclusione può trarre?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'È il padre e il numero è il PID del figlio', ok: !zero, fb: zero ? 'Al padre fork restituisce un numero positivo. Lo 0 va al figlio.' : 'Soltanto il padre riceve un numero positivo.' },
        { t: 'È il figlio', ok: zero, fb: zero ? 'Al figlio fork restituisce 0.' : 'Il valore positivo identifica il figlio ed è restituito al padre.' },
        { t: 'La chiamata è fallita', ok: false, fb: 'Se la creazione fallisce, la funzione restituisce −1 e il chiamante resta solo.' }]) }; }
      const n = r.int(5, 60), a = r.int(2, 9), b = r.int(2, 9), opF = r.scegli(['−', '+']), chi = r.scegli(['padre', 'figlio']), vp = n + a, vf = opF === '−' ? n - b : n + b, v = chi === 'padre' ? vp : vf, giuste = I(v);
      return { u: '5.2.1', d: 'Un processo ha una variabile privata n uguale a ' + n + ' e chiama fork con successo. Il padre esegue n = n + ' + a + ' e il figlio esegue n = n ' + opF + ' ' + b + '. Quanto vale n nel ' + chi + '?', segnaposto: 'Un numero', giuste,
        ok: 'Il ' + chi + ' parte da ' + n + ' e applica soltanto la propria operazione: ' + v + '.',
        diagnosi: DIAG(giuste, [
          { se: I(chi === 'padre' ? vf : vp), msg: 'Questo è il valore nel ' + (chi === 'padre' ? 'figlio' : 'padre') + '.' },
          { se: I(opF === '−' ? n + a - b : n + a + b), msg: 'Questo risultato si ottiene combinando le due operazioni. Ciascun processo modifica la propria copia di n.' },
          { se: I(n), msg: 'Il ' + chi + ' ha eseguito la propria operazione.' }
        ]),
        altro: 'Il valore è diverso. Si applichi al valore di partenza soltanto l’operazione del ' + chi + '.',
        indizi: ['Al momento di fork, n vale ' + n + ' in entrambi.', 'Il ' + chi + ' esegue n = n ' + (chi === 'padre' ? '+ ' + a : opF + ' ' + b) + '.', 'Il risultato è ' + v + '.'],
        svolgimento: ['Dopo fork: padre ' + n + ', figlio ' + n + '.', 'Padre: ' + n + ' + ' + a + ' = ' + vp + '.', 'Figlio: ' + n + ' ' + opF + ' ' + b + ' = ' + vf + '.'] };
    },
    // 5.2.2 · il primo descrittore libero, oppure la destinazione dell'uscita
    (r) => {
      if (r.int(0, 1) === 0) { const tutti = [0, 1, 2, 3, 4, 5, 6], buco = r.int(3, 6), aperti = tutti.filter((x) => x < buco || (x > buco && r.int(0, 1) === 1)), giuste = I(buco); return { u: '5.2.2', d: 'Un processo ha aperti soltanto i descrittori ' + aperti.slice(0, -1).join(', ') + ' e ' + aperti[aperti.length - 1] + '. Apre con successo un altro file. Quale descrittore gli assegna il kernel?', segnaposto: 'Un numero', giuste,
        ok: 'Il kernel assegna il più piccolo descrittore libero: ' + buco + '.',
        diagnosi: DIAG(giuste, [
          { se: I(aperti[aperti.length - 1] + 1), msg: 'Il kernel assegna il più piccolo numero libero, anche quando sono impiegati numeri maggiori.' },
          { se: I(aperti.length), msg: 'Si cerchi il primo numero libero a partire da zero, anche se i descrittori aperti hanno numeri più alti.' },
          { se: I(1), msg: 'Il descrittore 1 è già occupato.' }
        ]),
        altro: 'Il numero è diverso. Si scorrano i numeri da 0 fino al primo non impiegato.',
        indizi: ['Sono occupati ' + aperti.join(', ') + '.', 'Il kernel assegna il più piccolo libero.', 'È il ' + buco + '.'],
        svolgimento: ['Occupati: ' + aperti.join(', ') + '.', 'Primo libero: ' + buco + '.'] }; }
      const parola = r.scegli(['ciao', 'fatto', 'pronto', 'ok']), nome = r.scegli(['esito.txt', 'note.txt', 'log.txt']), caso = r.scegli(['tty', 'file', 'senza']);
      const fb = caso === 'tty' ? 'Senza redirezione il figlio eredita il descrittore 1 della shell, che conduce al terminale.' : caso === 'file' ? 'Dopo dup2 il descrittore 1 del figlio conduce al file.' : 'Senza dup2 il file è aperto su un altro descrittore. Il programma scrive sul descrittore 1, ancora collegato al terminale.';
      return { u: '5.2.2', d: 'La shell ha il descrittore 1 collegato al terminale. Avvia il comando esterno «/bin/echo ' + parola + (caso === 'tty' ? '»' : ' > ' + nome + '»') + '. Il figlio creato con fork ' + (caso === 'tty' ? 'carica immediatamente echo' : caso === 'file' ? 'apre ' + nome + ', lo collega al descrittore 1 con dup2 e carica echo' : 'apre ' + nome + ' su un altro descrittore e carica echo senza chiamare dup2') + '. Dove compare la parola scritta da echo?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'Sul terminale', ok: caso !== 'file', fb },
        { t: caso === 'tty' ? 'In un file ordinario' : 'Nel file ' + nome, ok: caso === 'file', fb },
        { t: 'Sia sul terminale sia in un file ordinario', ok: false, fb }]) };
    },
    // 5.2.3 · descrittori aperti dopo execve, oppure il PID
    (r) => {
      const pid = r.int(100, 900), extra = r.mescola([3, 4, 5, 6, 7]).slice(0, r.int(2, 4)).sort((a, b) => a - b), marcati = extra.filter(() => r.int(0, 1) === 1), aperti = [0, 1, 2].concat(extra), ok = r.int(0, 2) > 0;
      const M = marcati.length === 0 ? 'Nessuno è marcato close-on-exec.' : marcati.length === 1 ? 'Solo il ' + marcati[0] + ' è marcato close-on-exec.' : 'Sono marcati close-on-exec solo i descrittori ' + marcati.slice(0, -1).join(', ') + ' e ' + marcati[marcati.length - 1] + '.';
      const testa = 'Un processo con PID ' + pid + ' ha aperti soltanto i descrittori ' + aperti.slice(0, -1).join(', ') + ' e ' + aperti[aperti.length - 1] + '. ' + M + (ok ? ' La chiamata a execve riesce. ' : ' Il percorso richiesto è assente ed execve restituisce −1. ');
      if (r.int(0, 3) === 0) { const giuste = I(pid); return { u: '5.2.3', d: testa + (ok ? 'Qual è il PID del processo che inizia a eseguire il nuovo programma?' : 'Qual è il PID del processo che riprende nel ramo di errore?'), segnaposto: 'Un numero', giuste,
        ok: ok ? 'Il nuovo programma viene eseguito dal processo ' + pid + '. Il codice del vecchio programma dopo execve non viene eseguito.' : 'Il programma chiamante gestisce l’errore nello stesso processo, con PID ' + pid + '.',
        diagnosi: DIAG(giuste, [
          { se: I(pid + 1), msg: 'Un PID nuovo è assegnato da fork. execve agisce sul processo che la chiama.' },
          { se: I(0), msg: 'Lo 0 è il valore che fork restituisce al figlio. Il PID è un dato diverso.' }
        ]),
        altro: 'Il numero è diverso. execve agisce sul processo che la chiama, senza crearne altri.',
        indizi: [ok ? 'Il processo esegue una nuova immagine.' : 'Il programma di avvio è ancora in memoria.', 'Il PID si riferisce al processo.', 'Il PID è ancora ' + pid + '.'],
        svolgimento: ['PID prima della chiamata: ' + pid + '.', 'PID dopo: ' + pid + '.'] }; }
      const v = ok ? aperti.length - marcati.length : aperti.length, giuste = I(v);
      return { u: '5.2.3', d: testa + 'Quanti di questi descrittori restano aperti?', segnaposto: 'Un numero', giuste,
        ok: ok ? 'Il caricamento riesce: restano ' + aperti.length + ' − ' + marcati.length + ' = ' + v + ' descrittori.' : 'La execve fallisce e nessun descrittore è chiuso: i descrittori restano ' + v + '.',
        diagnosi: DIAG(giuste, [
          ok ? { se: I(aperti.length), msg: 'Il kernel ha chiuso i descrittori contrassegnati. Numeri da escludere dal conteggio: ' + marcati.join(', ') + '.' } : { se: I(aperti.length - marcati.length), msg: 'Il file manca e il programma chiamante conserva anche i descrittori marcati.' },
          { se: I(0), msg: ok ? 'Almeno i descrittori 0, 1 e 2 restano aperti perché sono privi di contrassegno.' : 'L’errore di percorso lascia aperti tutti i descrittori, anche quelli marcati.' },
          { se: I(marcati.length), msg: 'Questo numero conta i descrittori marcati. La domanda riguarda quelli che restano aperti.' }
        ]),
        altro: 'Il numero è diverso. Si escludano i descrittori marcati soltanto se il caricamento è riuscito.',
        indizi: ['I descrittori aperti sono ' + aperti.length + '.', ok ? (marcati.length ? 'Il kernel chiude solo i descrittori con questi numeri: ' + marcati.join(', ') + '.' : 'Nessun descrittore ha il contrassegno di chiusura.') : 'L’errore precede la sostituzione del programma e lascia aperti tutti i descrittori.', 'Restano ' + v + '.'],
        svolgimento: ['Aperti prima: ' + aperti.join(', ') + '.', ok ? 'Chiusi da execve: ' + (marcati.length ? marcati.join(', ') : 'nessuno') + '.' : 'execve fallita: nessuno chiuso.', 'Aperti dopo: ' + v + '.'] };
    },
    // 5.2.4 · il valore di waitpid, WEXITSTATUS, oppure la condizione del figlio
    (r) => {
      const pid = r.int(300, 4000), cod = r.scegli([0, 1, 2, 3, 7, 13, 42, 127]), cosa = r.int(0, 2);
      if (cosa === 2) { const prima = r.int(0, 1) === 0; return { u: '5.2.4', d: (prima ? 'Il figlio termina con _exit mentre il padre svolge altro lavoro. Il padre chiamerà waitpid in seguito.' : 'Il padre è bloccato in waitpid in attesa del figlio. Il figlio termina con _exit.') + ' Con la gestione predefinita, che cosa accade alla terminazione del figlio, prima della raccolta?', guida: 'Si scelga la risposta.', o: r.mescola([
        { t: 'Il figlio resta zombie e il padre deve ancora chiamare waitpid', ok: prima, fb: prima ? 'Il padre troverà lo stato già disponibile quando chiamerà waitpid.' : 'Il padre ha già chiesto lo stato. Può completare la raccolta quando riprende.' },
        { t: 'Il figlio resta zombie e il kernel risveglia il padre bloccato in waitpid', ok: !prima, fb: prima ? 'Il padre sta svolgendo altro lavoro e deve ancora chiamare waitpid.' : 'Il risveglio rende pronto il padre. La raccolta si completa quando il padre riprende la chiamata.' },
        { t: 'Il figlio torna fra i processi pronti', ok: false, fb: 'Un processo terminato ha cessato di eseguire istruzioni.' }]) }; }
      const v = cosa === 0 ? pid : cod, giuste = I(v), testa = 'Un figlio con PID ' + pid + ' termina chiamando _exit(' + cod + '). Il padre ne raccoglie lo stato con waitpid(' + pid + ', &stato, 0). ';
      return { u: '5.2.4', d: testa + (cosa === 0 ? 'Quale valore restituisce waitpid?' : 'WIFEXITED(stato) risulta vero. Quanto vale WEXITSTATUS(stato)?'), segnaposto: 'Un numero', giuste,
        ok: cosa === 0 ? 'waitpid restituisce il PID del figlio raccolto, ' + pid + '.' : 'WEXITSTATUS estrae il codice passato a _exit, ' + cod + '.',
        diagnosi: DIAG(giuste, [
          { se: I(cosa === 0 ? cod : pid), msg: cosa === 0 ? 'Questo è il codice di uscita, che si estrae dallo stato con WEXITSTATUS.' : 'Questo è il PID del figlio, restituito da waitpid.' },
          cosa === 0 ? { se: I(0), msg: 'Con opzioni zero, quando la raccolta riesce waitpid restituisce un PID positivo.' } : null
        ]),
        altro: cosa === 0 ? 'Il numero è diverso. waitpid identifica il processo terminato.' : 'Il numero è diverso. Si consideri l’argomento della _exit del figlio.',
        indizi: cosa === 0 ? ['waitpid identifica il figlio raccolto.', 'Il figlio ha PID ' + pid + '.', 'Il valore restituito è ' + pid + '.'] : ['Il figlio ha chiamato _exit(' + cod + ').', 'WEXITSTATUS estrae tale numero dallo stato.', 'Vale ' + cod + '.'],
        svolgimento: ['Valore restituito da waitpid: ' + pid + '.', 'Codice di uscita: ' + cod + '.'] };
    },
    // 5.2.5 · quanti thread, oppure la sorte del figlio
    (r) => {
      if (r.int(0, 1) === 0) { const n = r.int(2, 9), cosa = r.int(0, 2), v = cosa === 0 ? 1 : cosa === 1 ? n : n + 1, giuste = I(v); return { u: '5.2.5', d: 'Un processo ha ' + n + ' thread. Uno di essi chiama fork con successo. Tutti i thread restano attivi. ' + ['Quanti thread ha il figlio appena creato?', 'Quanti thread ha il padre immediatamente dopo?', 'Quanti thread sono presenti complessivamente, fra padre e figlio?'][cosa], segnaposto: 'Un numero', giuste,
        ok: 'fork duplica soltanto il thread che l’ha chiamata: 1 nel figlio, ' + n + ' nel padre, ' + (n + 1) + ' complessivamente.',
        diagnosi: DIAG(giuste, [
          { se: I(cosa === 0 ? n : cosa === 1 ? n - 1 : 2 * n), msg: cosa === 0 ? 'Il figlio riceve una copia del solo thread chiamante.' : cosa === 1 ? 'Il thread che chiama fork resta anche nel padre.' : 'Nel figlio è presente un solo thread, la copia del chiamante.' },
          cosa === 2 ? { se: I(n), msg: 'Il totale comprende i thread del padre (' + n + ') e il thread del figlio.' } : null
        ]),
        altro: 'Il numero è diverso. fork lascia invariati i thread del padre e ne crea uno solo nel figlio.',
        indizi: ['Il padre conserva tutti i suoi thread.', 'Il figlio riceve la copia del solo chiamante.', 'Figlio 1, padre ' + n + ', totale ' + (n + 1) + '.'],
        svolgimento: ['Thread del padre: ' + n + '.', 'Thread del figlio: 1.', 'Complessivamente: ' + (n + 1) + '.'] }; }
      const occ = r.int(0, 2) > 0, fa = r.scegli(['exec', 'exit', 'lock']), e = fa === 'exec' ? 0 : fa === 'exit' ? 1 : occ ? 2 : 3;
      const fb = ['La sostituzione elimina la vecchia immagine e con essa la copia privata di M.', 'Il ramo di errore termina il figlio con _exit(127) senza richiedere M.', 'T1 può rilasciare soltanto il mutex del padre. Nel modello la copia del figlio resta occupata.', 'Nel modello il figlio trova libera la propria copia di M. Questo esito non autorizza l’uso di un mutex ereditato in un programma reale.'][e];
      const azione = fa === 'exec' ? 'Nel figlio execve riesce.' : fa === 'exit' ? 'Nel figlio execve restituisce −1 e il ramo di errore chiama _exit(127).' : 'Nel modello didattico il figlio attende che la copia di M sia libera. Solo T1 potrebbe liberarla se fosse occupata.';
      return { u: '5.2.5', d: 'In un processo con due thread, T2 chiama fork con successo ' + (occ ? 'mentre T1 possiede il mutex privato M' : 'mentre il mutex privato M è libero') + '. ' + azione + ' Qual è l’esito per il figlio?', guida: 'Si scelga la risposta.', o: r.mescola(['Esegue il nuovo programma', 'Termina con codice 127', 'Nel modello resta in attesa di M', 'Nel modello trova M libero e prosegue'].map((t, k) => ({ t, ok: k === e, fb }))) };
    }
  ] });
})();
