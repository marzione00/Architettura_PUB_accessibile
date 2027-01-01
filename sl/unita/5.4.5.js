'use strict';
SL.unita545 = (() => {
  const vivi = (p) => (p.g === 'no' ? 3 : p.org === 'thread' ? 0 : 2);
  // fase: 0 il servizio · 1 l'accesso · 2 il segnale · 3 chi resta
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], th = p.org === 'thread', guasto = p.g !== 'no', w3 = (o.w - 20) / 3;
    els.push(el.box(pre + 's', o.x, o.y, o.w, 46, 'supervisore · processo separato', f >= 3 && guasto ? 'attivo · stato raccolto' : 'attivo', f >= 3 && guasto ? 'att' : 'on', { cls: 'stretta' }));
    els.push(el.nota(pre + 't', o.x, o.y + 60, th ? 'UN PROCESSO · tre thread, una sola memoria' : 'TRE PROCESSI · spazi di indirizzamento distinti', 'mono'));
    ['A', 'B', 'C'].forEach((n, k) => { const colp = guasto && n === p.g, morto = f >= 2 && guasto && (th || colp); els.push(el.box(pre + n, o.x + k * (w3 + 10), o.y + 84, w3, 54, n + (th ? ' · thread' : ' · processo'), morto ? 'terminato' : f >= 1 && colp ? 'accesso vietato' : 'serve richieste', morto ? 'err' : f === 1 && colp ? 'att' : 'on', { cls: 'stretta' })); });
    return els;
  };
  return { vivi, quadro };
})();
SL.registra('5.4.5', {
  titolo: 'Isolamento dei guasti in processi e thread',
  obiettivo: 'Obiettivo: stabilire quali lavoratori restano attivi dopo un errore di accesso alla memoria con l’azione predefinita di SIGSEGV.',
  concetti: [['thread', 'Il thread che riceve il segnale'], ['scudo', 'Il processo che termina'], ['process', 'Il ruolo del supervisore']],
  filigrana: ['scudo', 'thread', 'process'],
  richiami: {
    carte: [
      { sim: 'thread', da: 'Dall’unità 5.4.1', t: 'La memoria condivisa', d: 'I thread di un processo condividono lo spazio di indirizzamento. Una pagina scrivibile può contenere dati usati da più thread.' },
      { sim: 'process', da: 'Dall’unità 5.1.1', t: 'L’isolamento fra processi', d: 'Ogni processo ha il suo spazio di indirizzamento. La protezione delle sue pagine private si distingue dalla condivisione esplicita di memoria.' },
      { sim: 'interrupt', da: 'Dall’unità 4.1.2', t: 'Il fault', d: 'Il processore segnala un problema nell’esecuzione di un’istruzione. Se il kernel può rimuoverne la causa, la stessa istruzione può ripartire.' }
    ],
    domanda: { d: 'Prima di proseguire: due thread possono scrivere sulla stessa pagina. La normale protezione della pagina impedisce a uno di modificare per errore un dato usato dall’altro?', o: [
      { t: 'No, la pagina è scrivibile per entrambi', ok: true, fb: 'I permessi della pagina consentono la scrittura anche quando il programma ha scelto l’oggetto sbagliato.' },
      { t: 'Sì, ogni thread ha la propria tabella delle pagine', fb: 'I due thread condividono la stessa mappatura scrivibile.' },
      { t: 'Sì, se i thread hanno priorità diverse', fb: 'La priorità riguarda il processore, senza alcun effetto sulla protezione della memoria.' }
    ] }
  },
  idea: {
    titolo: 'L’estensione di un guasto',
    termini: ['sigsegv', 'isolamento dei guasti'],
    testo: [
      'Tre lavoratori, A, B e C, rispondono alle richieste di un servizio. Se sono thread dello stesso processo possono scambiarsi dati attraverso la memoria comune. Se sono processi distinti possono comunicare con una pipe o con una regione di memoria condivisa. La scelta influisce anche su quello che accade quando B tenta di leggere una pagina a cui il processo non ha accesso.',
      'Il processore segnala un fault. In questo esempio il kernel non può autorizzare l’accesso e indirizza il segnale [[sigsegv|SIGSEGV]] al thread che ha eseguito l’istruzione. L’azione predefinita del segnale termina l’intero processo. Questo accade anche se la lettura vietata non ha modificato alcun dato.',
      { fig: 'scena', w: 720, h: 150, titolo: 'B riceve SIGSEGV nel processo che esegue A, B e C', nota: 'La terminazione coinvolge anche A e C. Il supervisore esterno ha raccolto lo stato del figlio. Il servizio non è ancora ripartito.', els: SL.unita545.quadro('g', { org: 'thread', g: 'B' }, 3, { x: 10, y: 0, w: 700 }) },
      'Quando A, B e C sono tre processi indipendenti, lo stesso segnale termina solo B. I due superstiti possono continuare a servire richieste. Questo è un esempio di [[isolamento dei guasti]]. La separazione protegge le pagine private. Se però B aveva già alterato dati condivisi o gli altri lavoratori dipendevano da un suo risultato, il servizio può risentirne anche dopo la terminazione di B.',
      'Nell’esempio il supervisore è il processo padre. Con `waitpid` raccoglie lo stato del figlio terminato. Se `WIFSIGNALED` è vero, `WTERMSIG` identifica il segnale. Il supervisore può avviare un sostituto per B o ricreare l’unico processo che ospitava i tre thread. Le richieste interrotte potranno essere riprese solo se il servizio prevede un meccanismo di recupero.'
    ]
  },
  esperimento: {
    faremo: [
      'Si sceglie se i tre lavoratori sono thread di un processo o processi indipendenti, ciascuno con un solo thread. Un secondo controllo permette di scegliere chi tenta la lettura vietata o di osservare il servizio senza guasti.',
      'L’esperimento segue la consegna del segnale, la terminazione e la raccolta dello stato. Il conteggio finale riguarda i soli lavoratori, prima di qualunque riavvio.'
    ],
    vedrai: [
      ['process', 'Il supervisore', 'Il padre resta attivo e raccoglie lo stato del figlio che termina.'],
      ['thread', 'I lavoratori', 'In basso: i tre lavoratori, con il loro stato.']
    ]
  },
  lab: {
    titolo: 'Dal segnale alla raccolta dello stato',
    scena: { w: 860, h: 150 },
    atti: ['Il servizio', 'L’errore', 'Le conseguenze'],
    controlli: [
      { id: 'org', tipo: 'scelta', eti: 'I lavoratori sono', opzioni: [['thread', 'tre thread di un processo'], ['proc', 'tre processi']], valore: 'thread' },
      { id: 'g', tipo: 'scelta', eti: 'Accesso vietato', opzioni: [['B', 'lo compie B'], ['A', 'lo compie A'], ['C', 'lo compie C'], ['no', 'nessuno']], valore: 'B' }
    ],
    nota: 'Si considera l’azione predefinita di SIGSEGV. Il supervisore è esterno e il conteggio precede ogni riavvio. I lavoratori non dipendono dai risultati degli altri.',
    previsione: {
      domanda: (p) => 'Un servizio ha tre lavoratori, A, B e C, realizzati come ' + (p.org === 'thread' ? 'thread del medesimo processo' : 'tre processi distinti') + '. ' + (p.g === 'no' ? 'Nessun lavoratore compie errori.' : p.g + ' tenta di leggere una pagina di memoria vietata, e riceve SIGSEGV.') + ' Quanti lavoratori restano attivi prima di eventuali riavvii?',
      opzioni: () => [[0, 'Nessuno'], [2, 'Due'], [3, 'Tre']]
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + '. Restano attivi ' + esito + ' lavoratori. ' + (pred === esito ? 'La previsione coincide con l’esito.' : p.g === 'no' ? 'Senza errori nessun lavoratore è terminato.' : p.org === 'thread' ? 'L’azione predefinita termina il processo di cui fanno parte i tre thread.' : 'Il segnale termina soltanto il processo di ' + p.g + '. Gli altri due hanno memoria propria.'),
    costruisci(p) {
      const U = SL.unita545, v = U.vivi(p), passi = [], th = p.org === 'thread', guasto = p.g !== 'no';
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Organizzazione', th ? 'thread' : 'processi', 'a'], ['Terminati', f >= 2 && guasto ? String(3 - v) : '0'], ['Attivi alla fine', f >= 2 ? String(v) : '·', 'c']], els: U.quadro('q', p, f, { x: 20, y: 0, w: 820 }) }, extra));

      P(0, 0, 'Il servizio in funzione', th ? 'Il supervisore ha avviato un solo processo figlio. I tre lavoratori sono thread di quel figlio.' : 'Il supervisore ha avviato tre figli indipendenti. A, B e C corrispondono ciascuno a un figlio diverso.', {});
      P(1, 1, guasto ? 'La lettura vietata' : 'Accessi consentiti', guasto ? p.g + ' tenta di leggere una pagina senza averne il permesso. Il processore segnala un fault che il kernel non può risolvere.' : 'Tutti i lavoratori accedono a pagine che possono leggere. Il servizio prosegue regolarmente.', guasto ? {
        chiedi: { d: 'A chi è diretto SIGSEGV per questa istruzione?', o: [th ? 'Al thread ' + p.g : 'All’unico thread del processo ' + p.g, 'Al supervisore', 'A tutti i thread del sistema'], g: 0, no: 'Il segnale è diretto al thread che ha tentato la lettura vietata.' }
      } : {});
      P(2, 2, guasto ? 'La terminazione' : 'Il servizio prosegue', guasto ? 'Il kernel indirizza SIGSEGV al thread che ha tentato la lettura. L’azione predefinita termina ' + (th ? 'il processo che ospita tutti e tre i lavoratori.' : 'solo il processo ' + p.g + '. Gli altri due continuano a lavorare.') : 'In questa traccia nessun accesso produce SIGSEGV e nessun processo termina.', { calc: 'Lavoratori terminati ' + (3 - v) });
      P(3, 2, 'Il conteggio dei lavoratori', !guasto ? 'I tre lavoratori sono attivi. Il supervisore non ha alcuno stato di terminazione da raccogliere.' : 'Il supervisore raccoglie con waitpid lo stato di un solo figlio. ' + (th ? 'Quel figlio ospitava i tre thread e il servizio ora è fermo.' : 'Restano attivi ' + ['A', 'B', 'C'].filter(n => n !== p.g).join(' e ') + '. Il supervisore può avviare un sostituto per ' + p.g + '.'), { esito: [v + ' attivi', ''] });
      return { passi, esito: v };
    }
  },
  bilancio: {
    regola: [
      'Nel caso studiato SIGSEGV è diretto al thread che ha tentato l’accesso. L’azione predefinita termina il processo con tutti i suoi thread.',
      'Un processo separato può raccogliere lo stato del figlio terminato e avviare un sostituto. La continuità del servizio dipende anche dalle risorse e dai dati condivisi.'
    ],
    errori: [
      ['Ritenere che termini soltanto il thread responsabile dell’errore.', 'Il destinatario del segnale è un thread, mentre la terminazione predefinita riguarda l’intero processo.'],
      ['Collocare il supervisore all’interno del processo sorvegliato.', 'Con la terminazione del processo verrebbe meno anche quel supervisore.'],
      ['Adottare sempre i processi in quanto più robusti.', 'Il beneficio dell’isolamento va valutato insieme ai costi di comunicazione e alla necessità di condividere dati.']
    ],
    saFare: ['Prevedere quali lavoratori sopravvivono a un errore di memoria.', 'Distinguere il destinatario del segnale dal processo che termina.', 'Confrontare thread e processi per costo e robustezza.'],
    esercizi: [
      { d: 'Un servizio ha 8 lavoratori, realizzati come thread del medesimo processo. Uno di essi compie un accesso vietato e riceve SIGSEGV, con l’azione predefinita. Quanti lavoratori restano attivi?', segnaposto: 'Un numero', giuste: ['0', 'zero', 'nessuno'],
        ok: 'Il segnale termina il processo, e con esso tutti gli 8 thread.',
        diagnosi: [
          { se: ['7', 'sette'], msg: 'Sette resterebbero se i lavoratori fossero processi distinti. In questo caso sono thread di un solo processo.' },
          { se: ['8', 'otto'], msg: 'L’azione predefinita di SIGSEGV è la terminazione del processo.' }
        ],
        altro: 'Il numero è diverso. Si determini il processo al quale appartengono gli altri sette.',
        indizi: ['SIGSEGV termina il processo responsabile.', 'Tutti i lavoratori sono thread di quel processo.', 'Non ne resta alcuno.'],
        svolgimento: ['Processo terminato: quello con gli 8 thread.', 'Lavoratori attivi: 0.'] },
      { d: 'Un servizio ha 8 lavoratori in processi indipendenti. Uno riceve SIGSEGV con azione predefinita dopo un accesso vietato. Prima di ogni riavvio, quanti lavoratori restano attivi?', segnaposto: 'Un numero', giuste: ['7', 'sette'],
        ok: 'Termina soltanto il processo responsabile: 8 − 1 = 7.',
        diagnosi: [
          { se: ['0', 'zero'], msg: 'Questo è l’esito con i thread. I processi hanno memorie separate.' },
          { se: ['8', 'otto'], msg: 'Il processo responsabile è comunque terminato.' }
        ],
        altro: 'Il numero è diverso. Il segnale riguarda un solo processo.',
        indizi: ['Ogni lavoratore è un processo distinto.', 'Termina il processo responsabile dell’errore.', '8 − 1 = 7.'],
        svolgimento: ['Processi: 8.', 'Terminati: 1.', 'Attivi: 7.'] },
      { d: 'Per quale ragione il supervisore di un servizio è un processo separato dai lavoratori?', guida: 'Si scelga la risposta.', o: [
        { t: 'Per poter rilevare la fine di un figlio e riavviare il servizio', ok: true, fb: 'All’interno del medesimo processo terminerebbe insieme a essi.' },
        { t: 'I processi sono più veloci dei thread', fb: 'Il tempo di esecuzione dipende dal lavoro svolto. Qui conta che il supervisore resti attivo.' },
        { t: 'Un thread non può creare altri thread', fb: 'Un thread può crearne altri. La ragione è restare all’esterno del processo guasto.' }] }
    ],
    sfida: ['cslez5_4_05_threads', 'Stack, cambi di thread e isolamento dei guasti']
  }
});
