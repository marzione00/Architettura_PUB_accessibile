'use strict';
SL.registra('2.2.1', {
  titolo: 'Larghezza, segno e aritmetica a precisione fissa',
  obiettivo: 'Obiettivo: calcolare i bit che ADD scrive nella destinazione e verificare con CF e OF se la somma esatta è rappresentabile nelle due letture.',
  concetti: [['operation', 'Aritmetica modulare'], ['flag', 'CF: senza segno'], ['segno', 'OF: con segno']],
  filigrana: ['flag', 'segno', 'alu'],
  richiami: {
    carte: [
      { sim: 'segno', da: 'Dall’unità 1.4.1', t: 'Il complemento a due', d: 'Su otto bit, una configurazione con il bit di segno a 1 vale la lettura senza segno meno 256.' },
      { sim: 'conflitto', da: 'Dall’unità 1.4.2', t: 'Riporto uscente e overflow', d: 'Il riporto segnala che la somma senza segno supera il massimo. L’overflow indica che la somma con segno esce dall’intervallo rappresentabile.' },
      { sim: 'flag', da: 'Dall’unità 2.1.1', t: 'Il flag CF', d: 'Dopo una ADD il flag CF vale 1 se la somma ha prodotto un riporto oltre l’ultimo bit della destinazione.' }
    ],
    domanda: { d: 'Prima di proseguire: il byte 1000 0000 quanto vale nelle due letture, senza segno e in complemento a due?', o: [
      { t: '128 e −128', ok: true, fb: 'Senza segno il bit più a sinistra ha peso 128. In complemento a due ha peso −128.' },
      { t: '128 e −0', fb: 'Il complemento a due ha un solo zero. Il bit più a sinistra, da solo, vale −128.' },
      { t: '−128 e 128', fb: 'Le due letture sono scambiate: senza segno il byte vale 128.' }
    ] }
  },
  idea: {
    titolo: 'Il riporto e l’overflow nella somma',
    termini: ['aritmetica modulare', 'flag di overflow'],
    testo: [
      'Dopo `add al, 1` con AL = 0xFF il registro contiene zero. Se AL rappresentava 255, la somma esatta è 256 e richiede nove bit. Se rappresentava −1, la somma esatta è proprio zero. Per distinguere i due casi occorre conoscere il significato dei dati.',
      'ADD conserva i w bit più bassi della somma, dove w è la larghezza della destinazione, pari a 8, 16, 32 o 64 bit. Letti senza segno, questi bit rappresentano il resto della divisione per 2 elevato a w. È un esempio di [[aritmetica modulare]]. Su otto bit il modulo è 256, quindi 250 + 10 dà 4. In AX, partendo da 0x00FA, la stessa somma dà 260.',
      'Con operandi senza segno il massimo è 2 elevato a w meno 1. Se la somma supera questo limite, il riporto uscente porta CF a 1. In tutti gli altri casi ADD pone CF a 0.',
      'In complemento a due si considera il [[flag di overflow]] (OF). ADD lo pone a 1 quando la somma esatta con segno esce dall’intervallo rappresentabile. Su otto bit i limiti sono −128 e 127. Nell’esempio 0xFF + 1 si ha quindi CF = 1 e OF = 0.',
      { fig: 'celle', titolo: '127 + 1 su otto bit', nota: 'Senza segno i bit valgono 128, il risultato corretto: CF = 0. Con segno valgono −128, mentre la somma esatta era +128: OF = 1.', celle: [
        { so: 'bit 7', v: '1', st: 'amb', gi: 'segno' }, { so: 'bit 6', v: '0' }, { so: 'bit 5', v: '0' }, { so: 'bit 4', v: '0' }, { so: 'bit 3', v: '0' }, { so: 'bit 2', v: '0' }, { so: 'bit 1', v: '0' }, { so: 'bit 0', v: '0' }] },
      'Con 127 + 1 accade il contrario. Il bit 7 del risultato vale 1 e i bit inferiori valgono 0. La figura mostra perché 128 si può rappresentare senza segno, mentre con segno si legge −128.',
      'I due flag possono anche valere entrambi 1. Se si somma 0x80 a 0x80 su otto bit, la somma senza segno è 256 e quella con segno è −256. Nel registro resta 0x00, come per 0xFF + 1. Il solo byte finale non basta a ricostruire i flag.',
      'Per ripetere una somma su sedici bit occorre scegliere come estendere i dati. Il byte 0xFF diventa 0x00FF se si conserva il valore 255 e 0xFFFF se si conserva il valore −1. Per 127 e 1 entrambe le estensioni danno gli stessi operandi. La somma 128 rientra anche nell’intervallo con segno di sedici bit.'
    ]
  },
  esperimento: {
    faremo: [
      'L’esperimento parte da due byte. Il primo calcolo è 127 + 1 su otto bit. Passando a sedici bit si può scegliere se aggiungere zeri oppure estendere il segno.',
      'Il confronto fra 0xFF + 1 e 0x80 + 0x80 mostra quando due somme danno lo stesso byte e flag diversi. Per ciascuna si possono confrontare i tre modi di preparare gli operandi.'
    ],
    vedrai: [
      ['hex', 'I bit', 'La prima riga riporta i due addendi e il risultato alla larghezza scelta.'],
      ['segno', 'Le due letture', 'Le altre due righe danno i valori decimali senza segno e in complemento a due.'],
      ['flag', 'I flag', 'CF indica il riporto e OF l’overflow con segno.']
    ]
  },
  lab: SL.x86.labFlag('add', [127, 255, 128, 200, 100], [1, 128, 100, 56, 255], [127, 1]),
  bilancio: {
    regola: [
      'Il valore senza segno dei w bit che ADD conserva è il resto della divisione della somma per 2 elevato a w.',
      'CF segnala il superamento del massimo senza segno. OF segnala che la somma con segno è inferiore al minimo o superiore al massimo. Le due verifiche riguardano gli stessi bit.'
    ],
    errori: [
      ['Cercare in CF l’overflow con segno.', 'Su otto bit −1 + 1 dà esattamente 0. Il riporto riguarda la lettura 255 + 1.'],
      ['Scegliere l’istruzione in base al segno.', 'ADD esegue la stessa operazione sui bit per entrambe le letture. Per sapere se la somma è rappresentabile si esamina CF oppure OF.'],
      ['Giudicare senza conoscere la larghezza.', 'La somma 127 + 1 è esterna all’intervallo con segno su otto bit e vi rientra ampiamente su sedici.']
    ],
    saFare: ['Calcolare il risultato conservato da una somma su 8 e su 16 bit.', 'Stabilire il valore di CF e di OF dopo una somma.', 'Indicare il flag che un programma deve considerare, secondo il tipo dei propri dati.'],
    esercizi: [
      { d: 'AL contiene 0xFF e il processore esegue `add al, 1`. Quali flag valgono 1 fra CF e OF?', guida: 'Si scelga la risposta.', o: [
        { t: 'Soltanto CF', ok: true, fb: 'Senza segno 255 + 1 supera 255, e il riporto esce. Con segno −1 + 1 dà 0, che rientra nell’intervallo.' },
        { t: 'Soltanto OF', fb: 'Con segno gli addendi sono −1 e 1, e la somma esatta, 0, rientra nell’intervallo. Il riporto riguarda la somma di 255 e 1.' },
        { t: 'CF e OF', fb: 'La lettura con segno è corretta: −1 + 1 = 0. Soltanto quella senza segno supera il massimo.' },
        { t: 'Nessuno dei due', fb: 'Senza segno la somma esatta è 256, che eccede gli otto bit. Il riporto esce e porta CF a 1.' }] },
      { d: 'AX contiene 0xFFF8 e il processore esegue `add ax, 0x10`. Quanto vale AX dopo l’istruzione? Si risponda in esadecimale.', segnaposto: 'Un valore esadecimale', giuste: ['0x0008', '0008', '0008h', '0x008', '008', '008h', '0x08', '08', '08h', '0x8', '8', '8h'],
        ok: 'La somma esatta è 0x10008, che richiede diciassette bit. In AX restano le quattro cifre basse, 0x0008, e CF vale 1.',
        diagnosi: [
          { se: ['0x10008', '10008'], msg: 'Cinque cifre esadecimali superano i sedici bit di AX. Nel registro restano le quattro cifre basse.' },
          { se: ['0xfff8', 'fff8'], msg: 'Questo è il contenuto di partenza. ADD scrive il risultato nella destinazione.' },
          { se: ['0x1008', '1008'], msg: 'Va riesaminata la somma delle cifre: 0xFFF8 + 0x10 dà 0x10008, con tre zeri intermedi.' }
        ],
        altro: 'Il valore è diverso. Si sommi in esadecimale e si conservino le quattro cifre basse.',
        indizi: ['AX contiene sedici bit. Quante cifre esadecimali vi entrano?', 'Per arrivare da 0xFFF8 a 0x10000 occorrono 8 unità.', 'Di 0x10 ne restano altre 8. Si conservino soltanto le quattro cifre più basse.'],
        svolgimento: ['Valore esatto della somma: 0xFFF8 + 0x10 = 0x10008.', 'Su sedici bit restano le quattro cifre basse: 0x0008.', 'Il riporto è uscito, e quindi CF = 1. Con segno −8 + 16 = 8, valore interno all’intervallo: OF = 0.'] }
    ]
  }
});
