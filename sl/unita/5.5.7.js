'use strict';
SL.unita557 = (() => {
  // Il conteggio delle conferme è esterno alla cella atomica dei posti.
  const esegui = (p) => {
    let posti = p.posti, conf = 0;
    const visto = { A: null, B: null }, S = [];
    const reg = (chi, op, atteso) => S.push({ posti, conf, va: visto.A, vb: visto.B, op, chi, atteso });
    reg('', '');
    const leggi = (chi, op) => { visto[chi] = posti; reg(chi, op); };
    if (p.conf === 'fuori') {
      for (const chi of ['A', 'B']) leggi(chi, 'controlla');
      for (const chi of ['A', 'B']) {
        if (visto[chi] === 0) { reg(chi, 'rinuncia'); continue; }
        // Errore intenzionale. La saturazione nasconde la conferma in eccesso.
        posti = Math.max(0, posti - 1);
        conf++;
        reg(chi, 'lock · prenota · unlock');
      }
    } else if (p.conf === 'dentro') {
      for (const chi of ['A', 'B']) {
        leggi(chi, 'lock · controlla');
        if (visto[chi] === 0) { reg(chi, 'rinuncia · unlock'); continue; }
        posti--;
        conf++;
        reg(chi, 'prenota · unlock');
      }
    } else {
      for (const chi of ['A', 'B']) leggi(chi, 'legge');
      for (const chi of ['A', 'B']) {
        while (visto[chi] > 0) {
          const atteso = visto[chi];
          visto[chi] = posti;
          if (posti !== atteso) { reg(chi, 'confronto fallito', atteso); continue; }
          posti = atteso - 1;
          conf++;
          reg(chi, 'scambio riuscito', atteso);
          break;
        }
        if (visto[chi] === 0) reg(chi, 'rinuncia');
      }
    }
    return S;
  };
  const conferme = p => esegui(p).slice(-1)[0].conf;
  const disponibilita = v => v === 1 ? '1 posto libero' : v + ' posti liberi';
  const scena = (pre, s, p, o) => {
    const el = SL.el, w3 = (o.w - 20) / 3;
    return [el.box(pre + 'a', o.x, o.y, w3, o.h, 'cliente A · ha visto', s.va == null ? '·' : s.va + (s.va === 1 ? ' posto libero' : ' posti liberi'), s.chi === 'A' ? 'att' : s.va == null ? '' : 'on', { cls: 'stretta' }),
      el.box(pre + 'c', o.x + w3 + 10, o.y, w3, o.h, 'posti liberi', String(s.posti), /prenota|riuscito/.test(s.op) ? 'att' : 'on', { cls: 'stretta' }),
      el.box(pre + 'b', o.x + 2 * (w3 + 10), o.y, w3, o.h, 'cliente B · ha visto', s.vb == null ? '·' : s.vb + (s.vb === 1 ? ' posto libero' : ' posti liberi'), s.chi === 'B' ? 'att' : s.vb == null ? '' : 'on', { cls: 'stretta' }),
      el.box(pre + 'o', o.x, o.y + o.h + 12, 2 * w3 + 10, o.h, 'operazione', s.op ? s.chi + ' · ' + s.op : '·', s.op ? (/fallito|rinuncia/.test(s.op) ? 'zero' : 'att') : '', { cls: 'stretta' }),
      el.box(pre + 'k', o.x + 2 * (w3 + 10), o.y + o.h + 12, w3, o.h, 'conferme inviate', String(s.conf), s.conf > p.posti ? 'err' : 'on', { cls: 'stretta' })];
  };
  return { conferme, disponibilita, esegui, scena };
})();
SL.registra('5.5.7', {
  titolo: 'Aggiornamenti condizionati e granularità dei lock',
  obiettivo: 'Obiettivo: stabilire se una prenotazione è ancora valida quando il numero di posti cambia e confrontare la protezione con mutex con il confronto e scambio.',
  concetti: [['lente', 'Il controllo precede l’azione'], ['conflitto', 'Il dato può cambiare nel frattempo'], ['lucchetto', 'Controllo e modifica in un’operazione']],
  filigrana: ['conflitto', 'lucchetto', 'lente'],
  richiami: {
    carte: [
      { sim: 'lucchetto', da: 'Dall’unità 5.5.2', t: 'I confini della sezione critica', d: 'Per aggiornare il contatore sotto mutex si protegge la sequenza dalla lettura alla scrittura.' },
      { sim: 'conflitto', da: 'Dall’unità 5.5.1', t: 'L’operazione atomica', d: 'Un’operazione indivisibile, che nessun thread può osservare in uno stato intermedio.' },
      { sim: 'conflitto', da: 'Dall’unità 5.5.1', t: 'La corsa critica', d: 'La correttezza dipende dall’ordine relativo delle operazioni concorrenti.' }
    ],
    domanda: { d: 'Prima di proseguire: un thread legge una cella atomica, acquisisce il lock e decide senza rileggere la cella. Su che cosa si fonda la decisione?', o: [
      { t: 'Su un valore che nel frattempo può essere cambiato', ok: true, fb: 'Fra la lettura e l’ingresso nel lock un altro thread può avere modificato il dato.' },
      { t: 'Sul valore corrente, garantito dal lock', fb: 'Il lock protegge le operazioni al suo interno. La lettura è avvenuta all’esterno.' },
      { t: 'Su un valore indefinito', fb: 'Il valore letto era corretto in quel momento, e può essere stato superato.' }
    ] }
  },
  idea: {
    titolo: 'L’ultimo posto disponibile',
    termini: ['controlla e poi agisci', 'confronto e scambio'],
    testo: [
      'A e B chiedono l’ultimo posto sullo stesso volo. Il programma legge il numero di posti liberi e, se trova un valore positivo, registra la prenotazione. Nello schema [[controlla e poi agisci]] è necessario che la condizione valga ancora quando si prende la decisione. Qui ogni lettura della cella è indivisibile, come in 5.5.1.',
      'Nella versione difettosa entrambi leggono 1 prima di acquisire il lock. Il programma riduce il conteggio di un’unità senza mai scendere sotto zero e invia la conferma a chiunque abbia superato il controllo iniziale. A porta il conteggio a 0 e riceve la conferma. Quando tocca a B, la cella resta a 0 e parte una seconda conferma. Il solo conteggio dei posti liberi nasconde l’errore.',
      { fig: 'scena', w: 720, h: 138, titolo: 'Due controlli all’esterno del lock', nota: 'Entrambi hanno letto 1. La seconda conferma assegna un posto già occupato.', els: SL.unita557.scena('g', SL.unita557.esegui({ conf: 'fuori', posti: 1 })[4], { posti: 1 }, { x: 10, y: 0, w: 700, h: 54 }) },
      'Con il controllo sotto lock, A verifica la disponibilità e registra la prenotazione prima di rilasciare il lock. B trova 0 e rinuncia. La granularità indica quali dati protegge ciascun lock. Se ogni operazione riguarda un solo volo, un lock per volo permette di aggiornare voli diversi in parallelo. Con un unico lock per tutti i voli anche questi aggiornamenti devono attendersi.',
      'Per aggiornare una sola cella si può usare il [[confronto e scambio]] atomico, o CAS, nella variante forte. Se il valore atteso è positivo e coincide con quello della cella, il programma lo sostituisce con il valore diminuito di 1. Solo il successo autorizza la conferma. In caso di discordanza la cella resta invariata e il tentativo fornisce il valore trovato. Con 0 il cliente rinuncia, altrimenti riprova usando il nuovo valore atteso.',
      'Con due posti entrambi leggono 2. A riesce a sostituire 2 con 1. Anche B si aspetta 2, trova 1 e fallisce. Con il secondo tentativo B sostituisce 1 con 0. Il CAS riguarda il solo conteggio. La traccia assume che a ogni successo segua una conferma, senza guasti o annullamenti.'
    ]
  },
  esperimento: {
    faremo: [
      'Si scelgano la disponibilità iniziale e il metodo di prenotazione. Con il controllo esterno e con il CAS i due clienti leggono entrambi prima della prima modifica. A tenta di prenotare per primo.',
      'Con un posto si confrontino il numero di conferme e la disponibilità finale. Con due posti si segua il valore atteso da B al primo tentativo e a quello successivo.'
    ],
    vedrai: [
      ['lente', 'I valori trovati dai clienti', 'Le celle ai lati riportano l’ultimo valore osservato da ciascun cliente, anche in caso di confronto fallito.'],
      ['memory', 'La cella e le conferme', 'Al centro i posti liberi. In basso l’operazione in corso e le conferme inviate.']
    ]
  },
  lab: {
    titolo: 'Due clienti sullo stesso volo',
    scena: { w: 860, h: 140 },
    atti: ['L’inizio', 'Le operazioni', 'Il totale'],
    controlli: [
      { id: 'conf', tipo: 'scelta', eti: 'Il programma', opzioni: [['fuori', 'controllo all’esterno del lock, modifica all’interno'], ['dentro', 'controllo e modifica all’interno del lock'], ['cas', 'impiega il confronto e scambio']], valore: 'fuori' },
      { id: 'posti', tipo: 'scelta', eti: 'Posti liberi', opzioni: [[0, '0'], [1, '1'], [2, '2']], valore: 1 }
    ],
    nota: 'Ogni cliente chiede un solo posto. Dopo un confronto fallito il cliente riprova se ci sono ancora posti liberi.',
    previsione: {
      domanda: (p) => 'Disponibilità iniziale di ' + SL.unita557.disponibilita(p.posti) + '. ' + (p.conf === 'fuori' ? 'A e B controllano prima di qualsiasi modifica. Chi ha visto posti liberi riceve conferma senza una seconda verifica.' : p.conf === 'dentro' ? 'A e B verificano e prenotano sotto lo stesso lock, uno alla volta.' : 'A e B leggono la disponibilità e usano il confronto e scambio solo se trovano posti liberi. Se il valore cambia riprovano finché ottengono un posto o trovano zero.') + ' Quante conferme invia il sistema?',
      opzioni: () => [0, 1, 2].map((v) => [v, String(v)])
    },
    confronto: (pred, esito, p) => 'La previsione indicava ' + pred + '. Il sistema invia ' + esito + (esito === 1 ? ' conferma. ' : ' conferme. ') + (pred === esito ? 'La previsione coincide con l’esito.' : p.posti === 0 ? 'Entrambi hanno trovato zero posti.' : p.posti === 2 ? 'Ci sono posti per entrambi.' : p.conf === 'fuori' ? 'I due controlli precedono la prima prenotazione.' : 'B scopre che A ha preso l’ultimo posto.'),
    costruisci(p) {
      const U = SL.unita557, S = U.esegui(p), passi = [], n = S[S.length - 1].conf, troppe = n > p.posti;
      const P = (k, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: [['Posti liberi', String(S[k].posti), 'a'], ['Visti', (S[k].va == null ? '·' : S[k].va) + ' e ' + (S[k].vb == null ? '·' : S[k].vb)], ['Conferme', String(S[k].conf), 'c']], els: U.scena('q', S[k], p, { x: 20, y: 0, w: 820, h: 56 }) }, extra));
      const D = (s, prec) => {
          const v = s.chi === 'A' ? s.va : s.vb;
          if (s.atteso != null) {
            const tentativo = s.chi + ' tenta di sostituire ' + s.atteso + ' con ' + (s.atteso - 1) + '. ';
            if (s.atteso !== v) return tentativo + 'Il confronto trova ' + v + ' e lascia la cella invariata. ' + (v ? 'Resta un posto. B può riprovare con valore atteso ' + v + '.' : 'I posti sono esauriti.');
            return tentativo + 'Il valore coincide. Il sistema aggiorna la cella e invia una conferma al cliente ' + s.chi + '.';
          }
          if (/rinuncia/.test(s.op)) return s.chi + ' ha trovato zero posti e rinuncia.' + (/unlock/.test(s.op) ? ' Rilascia il lock.' : '');
          if (/legge|controlla/.test(s.op)) return s.chi + (/lock/.test(s.op) ? ' acquisisce il lock e trova ' : ' legge ') + U.disponibilita(v) + '.';
          if (prec.posti === 0) return 'B acquisisce il lock senza ripetere il controllo. Il contatore resta a 0, ma il programma invia comunque la conferma. B rilascia il lock.';
          return s.chi + (p.conf === 'fuori' ? ' acquisisce il lock senza ripetere il controllo' : ' mantiene il lock') + ' e riduce i posti da ' + prec.posti + ' a ' + s.posti + '. Il sistema invia la conferma e ' + s.chi + ' rilascia il lock.';
        };

      P(0, 0, 'Due richieste', 'Il volo ha ' + U.disponibilita(p.posti) + '. Per rispettare la disponibilità il sistema deve inviare al massimo una conferma per posto.', {});
      for (let k = 1; k < S.length; k++) { const s = S[k], extra = { calc: s.chi + ': ' + s.op };
        if (k === 2 && p.conf === 'fuori') extra.chiedi = { d: 'A ha appena controllato la disponibilità. Quale valore trova B?', o: [U.disponibilita(p.posti), U.disponibilita(p.posti === 0 ? 1 : p.posti - 1)], g: 0, no: 'Finora A ha solo letto la cella.' };
          if (s.op === 'confronto fallito') extra.chiedi = { d: 'B si aspettava ' + s.atteso + ' e trova ' + s.vb + '. Come deve procedere?', o: ['Confermare subito', 'Riprovare con valore atteso 1', 'Rinunciare perché i posti sono esauriti'], g: s.vb === 0 ? 2 : 1, no: s.vb === 0 ? 'Il tentativo ha trovato 0. Non restano posti.' : 'Il tentativo non ha assegnato un posto a B. Ne resta uno, quindi B può ritentare.' };
        P(k, 1, s.chi + ' · ' + s.op.split(' · ')[0], D(s, S[k - 1]), extra); }
      const risultato = troppe ? 'B ha usato il controllo precedente alla prenotazione di A. Il conteggio si è fermato a 0, ma il sistema ha inviato due conferme per un solo posto.' : p.posti === 0 ? 'A e B hanno trovato zero posti disponibili. Nessuno ha ricevuto una conferma.' : p.posti === 1 ? 'Solo A ha ricevuto conferma. B ha trovato il conteggio a 0 e ha rinunciato.' : 'Entrambi hanno ricevuto conferma.' + (p.conf === 'cas' ? ' B ha ottenuto il secondo posto al nuovo tentativo.' : p.conf === 'fuori' ? ' Con un solo posto lo stesso programma avrebbe inviato una conferma di troppo.' : ' Ciascuno ha verificato la disponibilità sotto lock.');
        P(S.length - 1, 2, troppe ? 'Una conferma in eccesso' : 'Il totale delle conferme', risultato, { esito: [n + (n === 1 ? ' conferma' : ' conferme'), troppe ? 'no' : 'si'] });
      return { passi, esito: n };
    }
  },
  bilancio: {
    regola: [
      'Prima di confermare una prenotazione bisogna riservare un posto ancora libero. Una lettura precedente può essere superata.',
      'Si può tenere il lock dal controllo alla modifica oppure tentare un confronto e scambio sul conteggio e verificare l’esito.'
    ],
    errori: [
      ['Controllare all’esterno del lock e modificare all’interno.', 'All’ingresso nel lock, il risultato del controllo può essere superato.'],
      ['Verificare la correttezza sul solo dato finale.', 'Il dato può risultare corretto mentre le azioni compiute sono in eccesso.'],
      ['Ignorare il fallimento di un confronto e scambio.', 'Nel CAS forte il valore trovato differisce da quello atteso. Può esserci ancora un posto disponibile.']
    ],
    saFare: ['Riconoscere lo schema controlla e poi agisci.', 'Prevedere il numero delle azioni compiute nei diversi casi.', 'Descrivere il funzionamento del confronto e scambio.'],
    esercizi: [
      { d: 'Restano 3 posti. Cinque clienti controllano la disponibilità all’esterno del lock, tutti prima di qualunque modifica, e ricevono conferma se il controllo iniziale ha avuto successo. Sotto lock il programma riduce il conteggio senza scendere sotto 0 e senza ripetere la verifica. Quante conferme sono inviate?', segnaposto: 'Un numero', giuste: ['5', 'cinque'],
        ok: 'Tutti e cinque hanno trovato posti liberi, e tutti e cinque confermano.',
        diagnosi: [
          { se: ['3', 'tre'], msg: 'Tre sarebbero le conferme corrette. In questo caso nessuno ripete il controllo, e tutti si ritengono autorizzati.' },
          { se: ['2', 'due'], msg: 'Due sono le conferme in eccesso. Quelle inviate sono cinque.' }
        ],
        altro: 'Si contino i clienti che hanno visto almeno un posto libero al momento del controllo.',
        indizi: ['Tutti controllano prima di ogni modifica.', 'Tutti trovano 3 posti liberi.', 'Tutti confermano: 5.'],
        svolgimento: ['Controlli: 3, 3, 3, 3, 3.', 'Controlli iniziali superati: 5.', 'Conferme: 5, per 3 posti.'] },
      { d: 'Una cella vale 1. Il thread A esegue un confronto e scambio forte con valore atteso 1 e valore nuovo 0. Immediatamente dopo, il thread B esegue la medesima operazione. Quanto vale la cella al termine?', segnaposto: 'Un numero', giuste: ['0', 'zero'],
        ok: 'L’operazione di A riesce e scrive 0. Quella di B trova 0 al posto di 1, fallisce, e lascia la cella a 0.',
        diagnosi: [
          { se: ['1', 'uno'], msg: 'L’operazione di A trova 1, come atteso, e scrive 0.' },
          { se: ['-1', '−1'], msg: 'L’operazione di B fallisce, poiché la cella contiene ormai 0, e lascia invariata la cella.' }
        ],
        altro: 'Si confronti il valore atteso da B con quello lasciato da A.',
        indizi: ['A: la cella vale 1, come atteso. Scrive 0.', 'B: la cella vale 0, diverso da 1. Fallisce.', 'La cella resta a 0.'],
        svolgimento: ['A: confronto riuscito, cella = 0.', 'B: confronto fallito, cella invariata.', 'Valore finale: 0.'] },
      { d: 'Un sistema di prenotazione impiega un solo lock per tutti i voli. Lo si sostituisce con un lock per ciascun volo. Che cosa cambia?', guida: 'Si scelga la risposta.', o: [
        { t: 'Le prenotazioni di voli diversi possono procedere in parallelo', ok: true, fb: 'Una granularità più fine riduce le attese, al costo di più lock da gestire.' },
        { t: 'Le prenotazioni sul medesimo volo possono sovrapporsi', fb: 'Sul medesimo volo il lock è il medesimo, e la mutua esclusione resta.' },
        { t: 'Nulla, poiché il numero dei lock è indifferente', fb: 'Con un solo lock anche i clienti di voli diversi competono per acquisirlo.' }] }
    ],
    sfida: ['cslez5_5_05_semaphores', 'Errori di sincronizzazione']
  }
});
