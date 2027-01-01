'use strict';
SL.registra('2.2.6', {
  titolo: 'Flag di condizione e larghezza',
  obiettivo: 'Obiettivo: ricavare CF, OF, SF e ZF dopo una sottrazione e confrontare due modi di estendere gli operandi da otto a sedici bit.',
  concetti: [['flag', 'CF, OF, SF, ZF'], ['operation', 'Sottrazione'], ['segno', 'Bit di segno e larghezza']],
  filigrana: ['flag', 'segno', 'operation'],
  richiami: {
    carte: [
      { sim: 'flag', da: 'Dall’unità 2.2.1', t: 'CF e OF', d: 'Dopo ADD, CF indica il riporto uscente. OF segnala che la somma esatta con segno è fuori dall’intervallo rappresentabile.' },
      { sim: 'operation', da: 'Dall’unità 2.2.4', t: 'SUB', d: 'L’istruzione sottrae la sorgente dalla destinazione, vi scrive la differenza e aggiorna i flag.' },
      { sim: 'segno', da: 'Dall’unità 1.4.1', t: 'Il bit di segno', d: 'In complemento a due il bit più a sinistra vale 1 nei numeri negativi. Su otto bit è il bit 7, su sedici il bit 15.' }
    ],
    domanda: { d: 'Prima di proseguire: su otto bit, in complemento a due, qual è il minimo numero rappresentabile, e con quali bit?', o: [
      { t: '−128, cioè 1000 0000', ok: true, fb: 'Il bit più a sinistra ha peso −128, e con tutti gli altri a zero si ottiene il minimo.' },
      { t: '−127, cioè 1111 1111', fb: 'I bit 1111 1111 valgono −1. Il minimo si ottiene con il solo bit di segno a 1.' },
      { t: '−255, cioè 1111 1111', fb: 'Su otto bit l’intervallo con segno si estende da −128 a 127.' }
    ] }
  },
  idea: {
    titolo: 'Quattro flag per una sottrazione',
    termini: ['prestito', 'flag di segno'],
    testo: [
      'Il risultato di 0x80 − 1 su otto bit è 0x7F. La sottrazione 128 − 1 dà 127. Se però 0x80 rappresenta −128, il risultato esatto è −129. Il valore conservato è positivo anche se la differenza esatta è negativa.',
      'SUB sottrae la sorgente dalla destinazione e conserva i w bit più bassi della differenza. Per capire che cosa rappresentano questi bit si possono esaminare quattro dei flag aritmetici.',
      'In una sottrazione in colonna, se una cifra è insufficiente, si chiede un [[prestito]] alla colonna di peso superiore. Il prestito può restare interno al registro, come in 0x80 − 1. CF vale 1 soltanto se occorre un prestito oltre il bit più significativo. Questo accade quando il minuendo senza segno è minore del sottraendo. Per esempio, su otto bit 5 − 10 dà 0xFB, ossia 251, e CF vale 1.',
      'OF riguarda la lettura con segno. Per 5 − 10 la differenza −5 è rappresentabile e OF vale 0. Per −128 − 1 il valore −129 scende sotto il minimo di otto bit e OF vale 1.',
      { fig: 'celle', titolo: '0x80 − 0x01 su otto bit', nota: 'Il risultato è 0x7F. Senza segno 128 − 1 = 127, valore corretto: CF = 0. Con segno −128 − 1 dovrebbe dare −129: OF = 1.', celle: [
        { so: 'bit 7', v: '0', st: 'amb', gi: 'SF = 0' }, { so: 'bit 6', v: '1', st: 'on' }, { so: 'bit 5', v: '1', st: 'on' }, { so: 'bit 4', v: '1', st: 'on' }, { so: 'bit 3', v: '1', st: 'on' }, { so: 'bit 2', v: '1', st: 'on' }, { so: 'bit 1', v: '1', st: 'on' }, { so: 'bit 0', v: '1', st: 'on' }] },
      'Il [[flag di segno]] (SF) copia il bit più significativo del risultato conservato. Per 0x7F vale 0. Quando OF vale 1, il segno della differenza esatta è opposto a quello indicato da SF. Quindi nella lettura con segno il primo operando è minore del secondo se SF e OF sono diversi. ZF vale 1 quando la differenza è zero, cioè se gli operandi sono uguali.',
      'Per ripetere il calcolo su sedici bit si può aggiungere un byte di zeri a 0x80. Si ottiene 0x0080, cioè 128. Se si vuole conservare −128, con l’estensione del segno si ottiene 0xFF80. Sottraendo 1 si hanno rispettivamente 0x007F e 0xFF7F, cioè 127 e −129 in complemento a due. Ora entrambi i valori sono rappresentabili.'
    ]
  },
  esperimento: {
    faremo: [
      'Il primo calcolo è 0x80 − 1 su otto bit. Per ripeterlo su sedici bit si può riempire il byte alto con zeri oppure con copie del bit di segno.',
      'Il confronto fra i tre casi mostra perché la lettura di SF richiede anche OF. Con due operandi uguali, per esempio 5 e 5, si può verificare quando ZF vale 1.'
    ],
    vedrai: [
      ['hex', 'I bit', 'La prima riga mostra minuendo, sottraendo e differenza in esadecimale.'],
      ['segno', 'Le due letture', 'Le due righe successive riportano i valori senza segno e in complemento a due.'],
      ['flag', 'I flag', 'Le caselle di CF, OF, SF e ZF si completano durante la spiegazione.']
    ]
  },
  lab: SL.x86.labFlag('sub', [128, 5, 0, 200, 127], [1, 10, 5, 200, 255], [128, 1]),
  bilancio: {
    regola: [
      'Dopo SUB, CF vale 1 se il minuendo senza segno è minore del sottraendo. OF vale 1 se la differenza esatta con segno esce dall’intervallo rappresentabile.',
      'SF copia il bit più significativo della differenza conservata. ZF segnala che tutti i bit valgono zero. Per confrontare gli operandi con segno si verifica se SF e OF sono diversi.'
    ],
    errori: [
      ['Interpretare SF come «il risultato esatto è negativo».', 'SF descrive i bit conservati. Quando OF vale 1, il segno dei bit conservati è l’opposto di quello del risultato esatto.'],
      ['Impiegare CF per confrontare numeri con segno.', 'CF risponde alla domanda «minore» nella lettura senza segno. Per i numeri con segno occorrono SF e OF insieme.'],
      ['Trascurare la larghezza.', 'Con segno, 0x80 su 8 bit vale −128 e 0x0080 su 16 bit vale 128. Sottraendo 1 si ottiene OF = 1 nel primo caso e OF = 0 nel secondo.']
    ],
    saFare: ['Ricavare CF, OF, SF e ZF dopo una sottrazione su 8 e su 16 bit.', 'Collegare CF = 1 al confronto «minore» fra numeri senza segno.', 'Spiegare perché un flag cambia quando cambia la larghezza.'],
    esercizi: [
      { d: 'AL contiene 0x05 e il processore esegue `sub al, 0x0A`. Fra CF, OF, SF e ZF, quali valgono 1?', guida: 'Si scelga la risposta.', o: [
        { t: 'CF e SF', ok: true, fb: 'Senza segno 5 è minore di 10, e occorre quindi un prestito: CF = 1. Il risultato è 0xFB, con il bit più a sinistra a 1: SF = 1. La differenza −5 è rappresentabile e diversa da zero. OF e ZF valgono 0.' },
        { t: 'Soltanto SF', fb: 'SF vale 1, ed è corretto. Manca CF: senza segno 5 è minore di 10, e la sottrazione richiede un prestito.' },
        { t: 'CF e OF', fb: 'Con segno la differenza esatta è −5, che rientra nell’intervallo da −128 a 127. OF resta a 0.' },
        { t: 'Nessuno', fb: 'Il risultato, 0xFB, ha il bit più a sinistra a 1, e la sottrazione senza segno ha richiesto un prestito.' }] },
      { d: 'AL contiene 0x80 e il processore esegue `sub al, 1`. Quanto vale AL dopo l’istruzione? Si risponda in esadecimale.', segnaposto: 'Due cifre esadecimali', giuste: ['0x7f', '7f', '7fh'],
        ok: 'Senza segno 128 − 1 = 127, cioè 0x7F. Con segno la differenza esatta sarebbe −129, esterna all’intervallo: OF vale 1.',
        diagnosi: [
          { se: ['0x81', '81'], msg: '0x81 si ottiene con 0x80 + 1. SUB richiede 0x80 − 1.' },
          { se: ['127'], msg: 'Il valore è corretto. La risposta è richiesta in esadecimale.' },
          { se: ['0xff', 'ff'], msg: 'Va riesaminato il prestito: sottraendo 1 da 1000 0000 si ottiene 0111 1111.' }
        ],
        altro: 'Il valore è diverso. Si scriva 0x80 in binario e si sottragga 1 a partire dal bit meno significativo.',
        indizi: ['In binario 0x80 è 1000 0000.', 'Sottraendo 1, il prestito percorre tutti gli zeri fino al bit 7.', 'Il risultato è 0111 1111.'],
        svolgimento: ['0x80 = 1000 0000 = 128 senza segno.', '128 − 1 = 127 = 0111 1111.', 'In esadecimale: 0x7F.', 'CF = 0, ZF = 0, SF = 0, OF = 1.'] }
    ],
    sfida: ['cslez2_2_03_random_assembly_03', 'Differenze e operazioni logiche']
  }
});
