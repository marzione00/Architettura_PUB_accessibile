'use strict';
SL.unita431 = (() => {
  const FINE = 4, H = SL.kern.H;
  // fase: 0 il comando · 1 la conversione · 2 la prima lettura di STATUS · 3 attesa oppure via libera · 4 la lettura di DATA · 5 READY torna a 0
  const quadro = (pre, p, f, o) => {
    const el = SL.el, els = [], t = p.t, presto = t < FINE, letto = Math.max(FINE, t), passo = o.w / 7;
    const ora = [0, 1, t, presto ? FINE : t, letto, letto][f], pronto = f >= 5 ? 0 : f >= 3 ? 1 : f === 2 ? (presto ? 0 : 1) : 0;
    for (let k = 0; k <= 6; k++) {
      const visto = k <= ora, v = k >= FINE && k <= letto ? 1 : 0;
      els.push(el.cella(pre + 'c' + k, o.x + k * passo, o.y, passo - 6, o.hc, visto ? String(v) : '·', !visto ? 'off' : k === ora && f >= 2 && f <= 4 ? 'att' : v ? 'on' : 'zero', { piccola: true, so: 'ciclo ' + k }));
    }
    if (f >= 2) {
      const ultimo = f === 2 ? t : letto;
      for (let k = t; k <= ultimo; k++) els.push(el.nota(pre + 'st' + k, o.x + k * passo, o.y + o.hc + 5, '↑ STATUS', 'mono minuta', f < 4 && k === ultimo ? 'att' : ''));
    }
    if (f >= 4) els.push(el.nota(pre + 'n2', o.x + letto * passo, o.y + o.hc + 25, '↑ DATA', 'mono minuta', 'att'));
    if (el.testo) {
      els.forEach(e => { e.desc = false; });
      const inizio = 'READY a inizio ciclo. ' + (ora < FINE ? (ora ? 'Vale 0 nei cicli da 0 a ' + ora + '.' : 'Vale 0 al ciclo 0.') : 'Vale 0 nei cicli da 0 a 3 e 1 ' + (ora === FINE ? 'al ciclo 4.' : 'dal ciclo 4 al ciclo ' + ora + '.'));
      const stato = f < 2 ? '' : ' STATUS, cicli di lettura: ' + Array.from({ length: (f === 2 ? t : letto) - t + 1 }, (_, i) => t + i).join(', ') + '.';
      els.push(el.testo(pre + 'tempi', inizio + stato + (f >= 4 ? ' Lettura di DATA al ciclo ' + letto + '.' : '') + (f === 5 ? ' Dopo il prelievo READY vale 0.' : '') + (o.conti && !pronto ? ' DATA non contiene un campione valido.' : '')));
    }
    if (o.conti) {
      const y2 = o.y + o.hc + 52, w = (o.w - 6 - 3 * o.gap) / 4;
      els.push(el.box(pre + 'q1', o.x, y2, w, o.h, 'ultimo comando', 'START', f === 0 ? 'att' : 'on', { cls: 'stretta' }),
        el.box(pre + 'q2', o.x + w + o.gap, y2, w, o.h, 'registro STATUS', 'READY = ' + pronto, f === 2 || f === 5 ? 'att' : pronto ? 'on' : 'zero', { cls: 'stretta' }),
        el.box(pre + 'q3', o.x + 2 * (w + o.gap), y2, w, o.h, 'registro DATA', pronto ? H(p.d) : '·', f === 4 ? 'att' : pronto ? 'on' : '', { cls: 'stretta' }),
        el.box(pre + 'q4', o.x + 3 * (w + o.gap), y2, w, o.h, 'il driver', ['scrive START', 'prima del test', 'legge STATUS', presto ? 'rilegge STATUS' : 'può leggere', 'legge DATA', 'ha ' + H(p.d)][f], f >= 2 && f <= 4 ? 'att' : 'on', { cls: 'stretta' }));
    }
    return els;
  };
  return { FINE, H, quadro };
})();
SL.registra('4.3.1', {
  titolo: 'Interfaccia del controller e notifiche',
  obiettivo: 'Obiettivo: seguire una misura attraverso i registri del controller e calcolare il ritardo fra la disponibilità del campione e la sua lettura.',
  concetti: [['dispositivo', 'Il controller fra periferica e processore'], ['register', 'Comando, stato, dato'], ['clock', 'Lettura anticipata e lettura tardiva']],
  filigrana: ['dispositivo', 'register', 'clock'],
  richiami: {
    carte: [
      { sim: 'dispositivo', da: 'Dall’unità 1.1.1', t: 'I dispositivi', d: 'Le parti del calcolatore che lo mettono in comunicazione con l’esterno.' },
      { sim: 'privilegi', da: 'Dall’unità 2.5.1', t: 'Il kernel', d: 'Gestisce le risorse e controlla le richieste dei programmi. Qui il kernel si occupa anche degli accessi alle periferiche.' },
      { sim: 'bit', da: 'Dall’unità 2.1.1', t: 'Un flag', d: 'Un bit che segnala una condizione. Nell’esempio il valore 1 indica che la condizione è vera.' }
    ],
    domanda: { d: 'Prima di proseguire: un termometro digitale impiega 4 cicli del proprio orologio per una misura. Se la misura ha inizio al ciclo 0, da quale ciclo il numero è disponibile?', o: [
      { t: 'Dal ciclo 4', ok: true, fb: 'La misura occupa i cicli 0, 1, 2 e 3, e il risultato è pronto all’inizio del ciclo 4.' },
      { t: 'Dal ciclo 0', fb: 'Al ciclo 0 la misura ha appena avuto inizio.' },
      { t: 'Dal ciclo 3', fb: 'Durante il ciclo 3 la misura è ancora in corso.' }
    ] }
  },
  idea: {
    titolo: 'La comunicazione con una periferica',
    termini: ['controller del dispositivo', 'driver', 'registro del dispositivo'],
    testo: [
      'Per misurare la temperatura, il kernel invia un comando al circuito che governa il sensore. Il circuito, detto [[controller del dispositivo|controller]], avvia la conversione e conserva il risultato finché il processore lo preleva.',
      'Il processore accede a tre [[registro del dispositivo|registri del dispositivo]]. Scrivendo START in COMMAND avvia la misura. Durante la conversione il bit READY di STATUS vale 0. Quando il controller deposita il campione in DATA, porta READY a 1.',
      'Il [[driver]] è il componente software che conosce il protocollo del controller. Nell’esempio il resto del kernel gli chiede una misura. Il driver controlla STATUS e legge DATA solo quando trova READY a 1. Con READY a 0 il contenuto di DATA potrebbe risalire alla misura precedente.',
      { fig: 'scena', w: 720, h: 110, titolo: 'READY a inizio ciclo, prima del prelievo', nota: 'Il driver trova READY a 0 ai cicli 2 e 3. Al ciclo 4 lo trova a 1 e legge DATA. La lettura riporta READY a 0.', els: SL.unita431.quadro('g', { t: 2, d: 0x41 }, 5, { x: 10, y: 27, w: 700, hc: 30 }) },
      'Il registro indica se il dato è disponibile. L’istante in cui il driver lo preleva dipende anche dalla frequenza dei controlli. Se la misura termina al ciclo 4 e il primo controllo avviene al ciclo 5, il campione resta nel controller per un ciclo.',
      'Una tastiera tradizionale con controller 8042 usa un protocollo simile. La porta 0x64 permette di leggere lo stato e di scrivere comandi. Il bit 0 dello stato (OBF) indica che si può leggere un byte dalla porta 0x60. Nel caso di un tasto, verificati la provenienza e gli eventuali errori, il driver conserva in memoria il byte del codice di scansione. Un tasto può produrre più byte. Il carattere dipende anche dalla disposizione della tastiera e dai tasti modificatori.'
    ]
  },
  esperimento: {
    faremo: [
      'Il controller completa la misura all’inizio del ciclo 4. Si scelgono il valore del campione e il ciclo del primo controllo. Da quel momento il driver legge STATUS a ogni ciclo finché trova READY a 1.',
      'Nel modello il controllo riuscito e la lettura di DATA avvengono nello stesso ciclo del dispositivo. Si confrontino i primi controlli ai cicli 2, 4 e 5. Per ciascun caso si misuri quanto resta in attesa il campione.'
    ],
    vedrai: [
      ['clock', 'I cicli del dispositivo', 'Le celle riportano READY all’inizio di ogni ciclo. Le frecce indicano le letture.'],
      ['register', 'I tre registri', 'I riquadri mostrano l’ultimo comando, lo stato attuale e il campione valido. Il punto indica che manca un dato valido.'],
      ['dispositivo', 'Il driver', 'L’ultimo riquadro mostra l’operazione del driver e il valore che conserva dopo il prelievo.']
    ]
  },
  lab: {
    titolo: 'Una misura, dal comando al dato',
    scena: { w: 860, h: 222 },
    atti: ['Il comando', 'La misura', 'La lettura dello stato', 'Il dato'],
    controlli: [
      { id: 't', tipo: 'scelta', eti: 'Prima lettura di STATUS', opzioni: [[1, 'al ciclo 1'], [2, 'al ciclo 2'], [3, 'al ciclo 3'], [4, 'al ciclo 4'], [5, 'al ciclo 5'], [6, 'al ciclo 6']], valore: 2 },
      { id: 'd', tipo: 'scelta', eti: 'Valore misurato', opzioni: [[0x41, '0x41'], [0x7C, '0x7C']], valore: 0x41 }
    ],
    nota: 'READY nella riga dei cicli precede la lettura. Il registro STATUS mostra anche l’effetto del prelievo nello stesso ciclo.',
    previsione: {
      domanda: (p) => 'Il driver avvia la misura al ciclo 0. Il controller la completa al ciclo 4. Il driver legge STATUS per la prima volta al ciclo ' + p.t + '. Ripete il controllo a ogni ciclo e legge DATA nello stesso ciclo in cui trova READY a 1. In quale ciclo legge DATA?',
      opzioni: (p) => Array.from(new Set([p.t, 4, p.t + 4])).sort((a, b) => a - b).map((v) => [v, 'Al ciclo ' + v])
    },
    confronto: (pred, esito, p) => (pred === esito ? 'Previsione corretta. ' : 'Il ciclo previsto era il ' + pred + '. ') + 'Il driver legge DATA al ciclo ' + esito + '. ' + (p.t < 4 ? 'Ripete il controllo fino al termine della misura.' : p.t === 4 ? 'Il primo controllo coincide con la fine della misura.' : 'Il campione era pronto dal ciclo 4. Il ritardo è di ' + (p.t === 5 ? 'un ciclo.' : 'due cicli.')),
    costruisci(p) {
      const U = SL.unita431, H = U.H, passi = [], t = p.t, presto = t < U.FINE, letto = Math.max(U.FINE, t);
      const quadro = (f) => [SL.el.nota('t0', 20, 0, 'READY A INIZIO CICLO', 'mono')].concat(U.quadro('q', p, f, { x: 20, y: 48, w: 826, hc: 34, conti: true, h: 58, gap: 14 }));
      const hud = (f) => [['Ciclo', String([0, 1, t, presto ? U.FINE : t, letto, letto][f]), 'a'], ['READY', String(f >= 5 ? 0 : f >= 3 ? 1 : f === 2 ? (presto ? 0 : 1) : 0)], ['Dato letto', f >= 4 ? H(p.d) : '·', 'c']];
      const P = (f, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(f), els: quadro(f) }, extra));

      P(0, 0, 'Il comando', 'Al ciclo 0 il driver scrive START nel registro COMMAND. Il controller avvia la misura. READY vale 0.', { calc: 'COMMAND = START · READY = 0' });
      P(1, 1, 'La misura', 'All’inizio del ciclo 1 è trascorso il primo dei quattro cicli necessari alla conversione. DATA non contiene ancora il nuovo campione.', { calc: 'misura in corso fino al ciclo 4',
        chiedi: { d: 'Al ciclo ' + t + ' il driver leggerà STATUS. Quale valore avrà READY?', o: ['0', '1'], g: presto ? 0 : 1, no: presto ? 'La misura termina al ciclo 4. Al ciclo ' + t + ' è ancora in corso, e READY vale 0.' : 'La misura è terminata al ciclo 4. Al ciclo ' + t + ' READY vale 1.' } });
      P(2, 2, 'La prima lettura di STATUS', 'Al ciclo ' + t + ' il driver legge il registro STATUS. ' + (presto ? 'READY vale 0: la misura è ancora in corso. Una lettura di DATA in questo ciclo darebbe un valore privo di significato.' : t === U.FINE ? 'READY vale 1: la misura è appena terminata, e il dato è disponibile.' : 'Il campione è in DATA dal ciclo 4. READY vale ancora 1.'), { calc: 'ciclo ' + t + ': READY = ' + (presto ? 0 : 1) });
      P(3, 2, presto ? 'Il controllo riuscito' : 'Il campione è pronto', presto ? (t < 3 ? 'Il driver trova ancora 0 ' + (t === 1 ? 'ai cicli 2 e 3.' : 'al ciclo 3.') + ' ' : '') + 'Al ciclo 4 il controller deposita il campione in DATA. Il driver rilegge STATUS e trova READY a 1.' : 'Il primo controllo ha trovato READY a 1. Il driver può leggere subito DATA.', { calc: 'letture di STATUS: ' + (letto - t + 1) });
      P(4, 3, 'La lettura di DATA', 'Al ciclo ' + letto + ' il driver legge il registro DATA e ottiene ' + H(p.d) + ', cioè ' + p.d + ' in base dieci.' + (t > U.FINE ? ' Dal ciclo 4 ' + (t === 5 ? 'è trascorso un ciclo.' : 'sono trascorsi due cicli.') : ''), { calc: 'ciclo ' + letto + ': DATA = ' + H(p.d), esito: ['lettura al ciclo ' + letto, 'si'] });
      P(5, 3, 'READY torna a 0', 'Il driver conserva il campione. Nello stesso ciclo, dopo la lettura, il controller riporta READY a 0. Il valore 1 nella riga in alto descrive l’inizio del ciclo.', { calc: 'READY = 0', esito: ['lettura al ciclo ' + letto, 'si'] });
      return { passi, esito: letto };
    }
  },
  bilancio: {
    regola: [
      'Per questo sensore il driver scrive START in COMMAND, legge STATUS e preleva il campione da DATA quando READY vale 1.',
      'Se il driver inizia i controlli in anticipo e li ripete a ogni ciclo, preleva il dato appena la misura termina. Se inizia più tardi, lo preleva al primo controllo.'
    ],
    errori: [
      ['Leggere DATA senza esaminare STATUS.', 'Con READY a 0 il registro DATA contiene un valore precedente, oppure privo di significato.'],
      ['Confondere i registri del dispositivo con quelli del processore.', 'Il protocollo del controller stabilisce quali accessi sono ammessi e quali effetti producono.'],
      ['Contare due volte lo stesso campione.', 'La lettura di DATA azzera READY. Una seconda lettura senza una nuova misura non fornisce un altro campione.']
    ],
    saFare: ['Descrivere il compito di COMMAND, STATUS e DATA.', 'Indicare quando il driver può leggere il dato.', 'Calcolare il ritardo di una lettura tardiva.'],
    esercizi: [
      { d: 'Un controller completa una misura 6 cicli dopo il comando, dato al ciclo 0. Il driver legge STATUS al ciclo 9, trova READY a 1 e legge immediatamente DATA. Di quanti cicli è ritardata la lettura rispetto al primo ciclo utile?', segnaposto: 'Un numero', giuste: ['3', 'tre'],
        ok: 'Il dato era pronto dal ciclo 6, e la lettura avviene al ciclo 9: 9 − 6 = 3 cicli.',
        diagnosi: [
          { se: ['9', 'nove'], msg: 'Il nove è il ciclo della lettura. Il ritardo si conta dal ciclo in cui il dato era pronto.' },
          { se: ['6', 'sei'], msg: 'Il sei è il ciclo in cui il dato diviene pronto.' },
          { se: ['0', 'zero'], msg: 'Il dato era pronto prima della lettura del driver.' }
        ],
        altro: 'Si sottragga dal ciclo di prelievo il ciclo in cui il campione diventa disponibile.',
        indizi: ['Il dato è pronto dal ciclo 6.', 'Il driver lo legge al ciclo 9.', '9 − 6.'],
        svolgimento: ['Dato pronto: ciclo 6.', 'Lettura: ciclo 9.', 'Ritardo: 3 cicli.'] },
      { d: 'Durante una nuova misura, il driver legge STATUS al ciclo 2 e trova READY a 0. Quale operazione deve compiere?', guida: 'Si scelga la risposta.', o: [
        { t: 'Ripetere il controllo di STATUS al ciclo successivo', ok: true, fb: 'La misura è in corso. Il dato sarà valido soltanto quando READY passerà a 1.' },
        { t: 'Leggere comunque DATA', fb: 'Con READY a 0 il registro DATA non contiene il risultato di questa misura.' },
        { t: 'Scrivere di nuovo START', fb: 'La misura è già in corso. Per conoscere lo stato della conversione occorre leggere STATUS.' }] },
      { d: 'Nell’esempio del sensore, quale componente software realizza il protocollo di accesso ai registri?', guida: 'Si scelga la risposta.', o: [
        { t: 'Il driver di quella periferica', ok: true, fb: 'Il driver traduce la richiesta di misura nella sequenza di accessi a COMMAND, STATUS e DATA.' },
        { t: 'Il programma dell’utente', fb: 'In questo sistema il programma chiede al kernel di acquisire la misura.' },
        { t: 'Il processore', fb: 'Il processore esegue le istruzioni del driver. Il costruttore del controller stabilisce il significato dei registri.' }] }
    ],
    sfida: ['cslez4_3_01_io_interrupts_01', 'Registri di comando, stato e dati']
  }
});
