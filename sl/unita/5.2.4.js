'use strict';
SL.unita524 = (() => {
  // fase: 0 l'inizio · 1 il primo evento · 2 il secondo evento · 3 la raccolta · 4 dopo
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], prima = p.ordine === 'figlio', w3 = (o.w - 20) / 3;
    const figlio = f === 0 || (!prima && f === 1) ? 'attivo' : f <= 2 ? 'zombie' : 'raccolto';
    const padre = f === 0 ? 'attivo' : f >= 3 ? 'in esecuzione' : prima ? (f === 1 ? 'lavora' : 'chiama waitpid') : (f === 1 ? 'bloccato in waitpid' : 'pronto a riprendere');
    const segnale = p.st === 'segnale';
    const scheda = figlio === 'raccolto' ? 'eliminata' : figlio === 'zombie' ? (segnale ? 'PID 52 · SIGTERM' : 'PID 52 · codice ' + (p.st & 255)) : 'PID 52 · attivo';
    els.push(el.box(pre + 'a', o.x, o.y, w3, o.h, 'padre · PID 50', padre, /waitpid/.test(padre) ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + w3 + 10, o.y, w3, o.h, 'figlio · PID 52', figlio, figlio === 'zombie' ? 'zero' : figlio === 'raccolto' ? 'off' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + 2 * (w3 + 10), o.y, w3, o.h, 'scheda nel kernel', scheda, figlio === 'zombie' ? 'att' : figlio === 'raccolto' ? 'off' : 'on', { cls: 'stretta' }));
    els.push(el.box(pre + 'd', o.x, o.y + o.h + 14, w3, o.h, 'risultato di waitpid', f >= 3 ? '52' : 'non disponibile', f === 3 ? 'att' : f > 3 ? 'on' : '', { cls: 'stretta' }),
      el.box(pre + 'e', o.x + w3 + 10, o.y + o.h + 14, w3, o.h, 'WIFEXITED', f >= 4 ? (segnale ? 'falso' : 'vero') : 'da verificare', f === 4 ? 'att' : '', { cls: 'stretta' }),
      el.box(pre + 'g', o.x + 2 * (w3 + 10), o.y + o.h + 14, w3, o.h, segnale && f >= 4 ? 'WTERMSIG' : 'WEXITSTATUS', f >= 4 ? (segnale ? 'SIGTERM' : String(p.st & 255)) : 'non valutato', f === 4 ? 'att' : '', { cls: 'stretta' }));
    return els;
  };
  return { quadro };
})();
SL.registra('5.2.4', {
  titolo: 'Attesa, terminazione e registrazione finale del processo',
  obiettivo: 'Obiettivo: distinguere la fine del figlio dalla raccolta del suo stato e leggere il risultato di waitpid nei due possibili ordini degli eventi.',
  concetti: [['process', 'La terminazione del figlio'], ['tabella', 'Lo stato conservato nel kernel'], ['fork', 'La raccolta da parte del padre']],
  filigrana: ['process', 'fork', 'tabella'],
  richiami: {
    carte: [
      { sim: 'process', da: 'Dall’unità 1.1.5', t: 'Il codice di uscita', d: 'Alla terminazione normale il programma restituisce un codice. Per convenzione zero indica il successo.' },
      { sim: 'process', da: 'Dall’unità 2.5.6', t: 'waitpid', d: 'Con il PID di un figlio e le opzioni a zero, il padre può attenderne la fine e raccoglierne lo stato.' },
      { sim: 'tabella', da: 'Dall’unità 5.1.4', t: 'Il PCB', d: 'La scheda raccoglie i dati che servono al kernel per gestire un processo.' }
    ],
    domanda: { d: 'Prima di proseguire: la shell avvia un comando in un figlio che termina normalmente. In quale modo apprende se il comando è riuscito?', o: [
      { t: 'Con la raccolta del codice di uscita del figlio', ok: true, fb: 'La shell ricava il codice di uscita dallo stato che il kernel le consegna.' },
      { t: 'Con la lettura della memoria del figlio', fb: 'Il kernel rilascia lo spazio di indirizzamento del figlio quando termina.' },
      { t: 'Con l’esame del contenuto del terminale', fb: 'Un comando può riuscire senza stampare alcun messaggio.' }
    ] }
  },
  idea: {
    titolo: 'Che cosa resta di un processo terminato',
    termini: ['zombie', 'stato di terminazione'],
    testo: [
      'Il processo 52 termina mentre il padre, con PID 50, sta ancora lavorando. Il kernel chiude i descrittori del figlio e rilascia il suo spazio di indirizzamento. Gli altri processi conservano i propri riferimenti ai file aperti. La chiusura di un descrittore, da sola, lascia al suo posto un normale file con nome.',
      'Con la gestione predefinita della terminazione, il kernel conserva il PID, lo [[stato di terminazione]] e alcuni dati sull’uso delle risorse. Fino alla raccolta il figlio è uno [[zombie]]. Ha smesso di eseguire istruzioni e occupa ancora una voce nella tabella dei processi. Se queste voci si esauriscono, una nuova fork può fallire.',
      { fig: 'scena', w: 720, h: 138, titolo: 'Il figlio 52 fra la terminazione e la raccolta', nota: 'Il figlio è terminato con codice 13. Il padre può ancora ottenerne lo stato dal kernel.', els: SL.unita524.quadro('g', { st: 13, ordine: 'figlio' }, 1, { x: 10, y: 0, w: 700, h: 54 }) },
      'Il padre chiama `waitpid(52, &stato, 0)`. Se il figlio è già terminato, può raccoglierne subito lo stato. Se il figlio è ancora attivo, il padre si blocca. La fine del figlio lo rende pronto e, quando riprende, può completare la raccolta. In entrambi i casi la chiamata riuscita restituisce 52 e scrive lo stato nella variabile indicata. Con `wait(&stato)` il padre può raccogliere un figlio qualsiasi. Con `wait(NULL)` rinuncia a leggere lo stato.',
      { sottotitolo: 'Come si interpreta lo stato' },
      'Se il figlio restituisce un valore da main oppure chiama exit o _exit, `WIFEXITED(stato)` è vero. Solo allora si usa `WEXITSTATUS(stato)` per leggere gli otto bit meno significativi del valore. Con `_exit(269)` si ottiene 13, perché 269 = 256 + 13. Su Linux lo stato in questo esempio vale 0x0D00. Il valore 13 descrive l’esito di una terminazione normale, anche se per il programma può indicare un errore.',
      'Se invece un segnale ha terminato il figlio, `WIFSIGNALED(stato)` è vero e `WTERMSIG(stato)` identifica il segnale. In questo caso manca un codice di uscita da estrarre.',
      { sottotitolo: 'Se il padre termina per primo' },
      'Il figlio ancora vivo resta orfano e può continuare a eseguire il suo programma. In Linux lo adotta il più vicino antenato incaricato di raccogliere questi processi, se presente. Altrimenti lo adotta il processo con PID 1 del suo spazio dei PID. Anche gli zombie lasciati dal padre passano al nuovo genitore per la raccolta.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgano la causa della terminazione del figlio 52 e l’ordine fra la sua fine e la richiesta del padre 50.',
      'Si confrontino il momento in cui lo stato diventa disponibile e quello in cui il padre lo riceve. Si ripeta poi la prova con _exit(13) e _exit(269).'
    ],
    vedrai: [
      ['process', 'I processi e la scheda', 'Lo stato del padre e del figlio accanto alla registrazione nel kernel. «Attivo» indica un processo ancora in vita.'],
      ['tabella', 'La raccolta', 'Il PID restituito da waitpid e i dati ricavati dallo stato dopo la raccolta.']
    ]
  },
  lab: {
    titolo: 'Terminazione e raccolta',
    scena: { w: 860, h: 140 },
    atti: ['L’inizio', 'I due eventi', 'La raccolta'],
    controlli: [
      { id: 'st', tipo: 'scelta', eti: 'Terminazione del figlio', opzioni: [[0, '_exit(0)'], [13, '_exit(13)'], [127, '_exit(127)'], [269, '_exit(269)'], ['segnale', 'segnale SIGTERM']], valore: 13 },
      { id: 'ordine', tipo: 'scelta', eti: 'Avviene prima', opzioni: [['figlio', 'la fine del figlio'], ['padre', 'la chiamata a waitpid']], valore: 'figlio' }
    ],
    nota: 'Il padre attende solo il figlio 52 con opzioni zero. Si assume la gestione predefinita della terminazione e una raccolta senza interruzioni. Nel caso del segnale, SIGTERM termina il figlio.',
    previsione: {
      domanda: (p) => (p.ordine === 'figlio' ? 'Il figlio 52 termina mentre il padre svolge altro lavoro. Il padre chiamerà waitpid più tardi.' : 'Il padre è bloccato in waitpid in attesa del figlio 52. Il figlio termina.') + ' Quale effetto ha la terminazione prima che il padre raccolga lo stato?',
      opzioni: () => [['conserva', 'Il kernel conserva lo stato per una futura chiamata del padre'], ['risveglia', 'Il kernel conserva lo stato e risveglia il padre in attesa'], ['pronto', 'Il figlio torna fra i processi pronti']]
    },
    confronto: (pred, esito) => {
      const N = { conserva: 'stato disponibile per la richiesta futura', risveglia: 'risveglio del padre in attesa', pronto: 'figlio di nuovo pronto' };
      const motivo = esito === 'conserva' ? 'Il padre deve ancora chiamare waitpid. Troverà lo stato già disponibile.' : 'Il padre torna pronto. La raccolta si completa quando riprende la chiamata.';
      return 'Previsione: ' + N[pred] + '. ' + motivo + (pred === esito ? ' La previsione è corretta.' : pred === 'pronto' ? ' Chi termina non può più riprendere il turno.' : '');
    },
    costruisci(p) {
      const U = SL.unita524, passi = [], prima = p.ordine === 'figlio', segnale = p.st === 'segnale';
      const codice = segnale ? null : p.st & 255;
      const fine = segnale ? 'Il segnale SIGTERM termina il figlio.' : 'Il figlio chiama _exit(' + p.st + ').';
      const quadro = (f) => U.quadro('q', p, f, { x: 20, y: 0, w: 820, gap: 14, h: 56 });
      const hud = (f) => [['Figlio', f === 0 || (!prima && f === 1) ? 'attivo' : f <= 2 ? 'zombie' : 'raccolto', 'a'], ['waitpid', f >= 3 ? '52' : '·'], ['Codice di uscita', f >= 4 ? (segnale ? 'assente' : String(codice)) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push({ atto, titolo, testo, hud: hud(f), els: quadro(f), ...extra });
      P(0, 0, 'Padre e figlio', 'Il processo 50 ha creato il figlio 52 con fork. Ciascuno ha la propria scheda nel kernel.');
      if (prima) {
        P(1, 1, 'Il figlio termina', fine + ' Il kernel rilascia lo spazio di indirizzamento del figlio e ne conserva lo stato. Il padre prosegue il proprio lavoro.', { calc: 'stato disponibile' });
        P(2, 1, 'La richiesta del padre', 'Il padre chiede lo stato del figlio 52. L’informazione è già disponibile e il padre può raccoglierla senza attendere.', { calc: 'waitpid(52, &stato, 0)' });
      } else {
        P(1, 1, 'La richiesta del padre', 'Il padre chiede lo stato del figlio 52, che sta ancora lavorando. Con opzioni zero la chiamata blocca il padre.', { calc: 'waitpid(52, &stato, 0)' });
        P(2, 1, 'Il risveglio del padre', fine + ' Il kernel registra lo stato e rende pronto il padre. Il figlio rimane zombie fino alla raccolta.', { calc: 'padre: bloccato → pronto' });
      }
      passi[2].chiedi = { d: 'Quale dato restituirà waitpid al termine della raccolta?', o: ['Il PID 52', 'Il PID 50', 'Lo stato di terminazione'], g: 0, no: 'Il valore restituito identifica il figlio raccolto. Lo stato viene scritto separatamente nella variabile del padre.' };
      P(3, 2, 'La raccolta', (prima ? 'Il padre raccoglie lo stato.' : 'Il padre riprende e completa la raccolta.') + ' Il kernel elimina la scheda del figlio. La funzione restituisce 52 e la variabile stato contiene le informazioni sulla terminazione.', { calc: 'waitpid → 52' });
      const lettura = segnale ? 'WIFEXITED è falso e WIFSIGNALED è vero. Con WTERMSIG il padre identifica il segnale che ha terminato il figlio, SIGTERM. In questo caso WEXITSTATUS non è applicabile.' : 'Poiché WIFEXITED è vero, il padre usa WEXITSTATUS e legge ' + codice + '. ' + (p.st > 255 ? 'Del valore 269 passato a _exit restano gli otto bit meno significativi. Si ottiene 269 − 256 = 13.' : codice === 0 ? 'Zero indica per convenzione il successo.' : 'Il significato di questo codice dipende dal programma.');
      P(4, 2, 'La lettura dello stato', lettura, { calc: segnale ? 'WTERMSIG(stato) = SIGTERM' : 'WEXITSTATUS(stato) = ' + codice, esito: [prima ? 'stato già disponibile' : 'padre risvegliato', ''] });
      return { passi, esito: prima ? 'conserva' : 'risveglia' };
    }
  },
  bilancio: {
    regola: [
      'Con la gestione predefinita, un figlio terminato rimane zombie fino alla raccolta. Se il padre attendeva già il figlio, il kernel lo risveglia.',
      'La raccolta riuscita restituisce il PID del figlio. Se WIFEXITED è vero, WEXITSTATUS estrae dallo stato il codice di uscita.'
    ],
    errori: [
      ['Confondere il valore restituito da waitpid con il codice di uscita.', 'Il primo è un PID e identifica il processo terminato. Il secondo ne indica l’esito.'],
      ['Impiegare lo stato di terminazione come codice di uscita.', 'Il codice è disponibile solo dopo una terminazione normale. Se un segnale termina il figlio, si identifica il segnale con WTERMSIG.'],
      ['Omettere la raccolta dei figli.', 'Gli zombie occupano voci nella tabella dei processi. Se le voci si esauriscono, il kernel non può creare altri processi.']
    ],
    saFare: ['Definire uno zombie.', 'Distinguere PID del figlio, stato di terminazione e codice di uscita.', 'Prevedere gli esiti nei due ordini possibili.'],
    esercizi: [
      { d: 'Un figlio con PID 734 termina chiamando _exit(3). Il padre raccoglie lo stato con waitpid(734, &stato, 0). Quale valore restituisce waitpid?', segnaposto: 'Un numero', giuste: ['734'],
        ok: 'waitpid restituisce il PID del figlio raccolto.',
        diagnosi: [
          { se: ['3', 'tre'], msg: 'Il 3 è il codice di uscita, che si estrae dallo stato con WEXITSTATUS.' },
          { se: ['0', 'zero'], msg: 'Con opzioni zero la raccolta riuscita restituisce il PID del figlio.' }
        ],
        altro: 'Il numero è diverso. waitpid identifica il processo terminato.',
        indizi: ['waitpid identifica il figlio raccolto.', 'Il figlio ha PID 734.', 'Il valore restituito è 734.'],
        svolgimento: ['Valore restituito: PID del figlio, 734.', 'Codice di uscita, nello stato: 3.'] },
      { d: 'Il figlio 734 chiama _exit(3). Il padre ne raccoglie lo stato e verifica che WIFEXITED sia vero. Quanto vale WEXITSTATUS?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'WEXITSTATUS estrae il codice passato a _exit.',
        diagnosi: [
          { se: ['734'], msg: 'Questo è il PID del figlio, restituito da waitpid.' },
          { se: ['0', 'zero'], msg: 'Lo 0 indicherebbe successo. Il figlio ha chiamato _exit(3).' }
        ],
        altro: 'Il numero è diverso. Si consideri l’argomento della _exit del figlio.',
        indizi: ['Il figlio ha chiamato _exit(3).', 'WEXITSTATUS estrae tale numero dallo stato.', 'Vale 3.'],
        svolgimento: ['Codice di uscita: 3.', 'WEXITSTATUS: 3.'] },
      { d: 'Con la gestione predefinita un programma crea mille figli. Tutti terminano e il padre rimane vivo senza raccogliere alcuno stato. Che cosa resta nel kernel?', guida: 'Si scelga la risposta.', o: [
        { t: 'Mille zombie occupano altrettante righe della tabella dei processi', ok: true, fb: 'Gli esiti non sono stati raccolti, e il kernel deve conservarli.' },
        { t: 'Gli spazi di indirizzamento dei mille figli restano tutti allocati', fb: 'Il kernel ha rilasciato gli spazi di indirizzamento. Conserva ancora le registrazioni finali.' },
        { t: 'Nessuna, poiché il kernel elimina autonomamente i figli terminati', fb: 'Il kernel conserva l’esito finché il padre non lo richiede.' }] }
    ],
    sfida: ['cslez5_2_04_process_control', 'Terminazione, wait e processi zombie']
  }
});
