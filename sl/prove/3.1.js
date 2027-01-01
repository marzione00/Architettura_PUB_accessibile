'use strict';
/* Prova del capitolo 3.1: una domanda per unità. */
(() => {
  const I = SL.scritture.intero, ESA = SL.scritture.esa;
  const H2 = (v) => '0x' + SL.x86.esa2(v), B4 = (v) => (v & 15).toString(2).padStart(4, '0');
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };

  SL.registraProva('3.1', { domande: [
    // 3.1.1 · le AND accese nel circuito della maggioranza, oppure le righe a 1 di una specifica
    (r) => {
      if (r.int(0, 1) === 0) {
        const a = r.int(0, 1), b = r.int(0, 1), c = r.int(0, 1), n = a + b + c, giusto = a * b + a * c + b * c, giuste = I(giusto);
        return { u: '3.1.1', d: 'Il circuito della maggioranza, A·B + A·C + B·C, riceve A = ' + a + ', B = ' + b + ' e C = ' + c + '. Quante delle sue tre porte AND danno 1?', segnaposto: 'Un numero', giuste,
          ok: 'Le tre AND danno, in ordine, ' + (a & b) + ', ' + (a & c) + ' e ' + (b & c) + '. ' + (n === 3 ? 'Tutte e tre le coppie hanno entrambi gli ingressi a 1.' : n === 2 ? 'Una sola coppia ha entrambi gli ingressi a 1.' : 'Nessuna coppia ha entrambi gli ingressi a 1.'),
          diagnosi: DIAG(giuste, [
            { se: I(n), msg: 'Questo è il numero degli ingressi a 1. La domanda riguarda le coppie in cui entrambi gli ingressi valgono 1.' },
            { se: I(2), msg: 'Se due coppie hanno entrambi gli ingressi a 1, tutti e tre i sensori valgono 1. Anche la terza AND dà 1.' },
            { se: I(n >= 2 ? 1 : 0), msg: 'Questo è il valore della spia. Le AND con uscita 1 vanno contate singolarmente.' }
          ]),
          altro: 'Si calcolino A·B, A·C e B·C, poi si contino gli 1.',
          indizi: ['Le coppie sono A con B, A con C, B con C.', 'Una AND dà 1 soltanto con entrambi gli ingressi a 1.', 'A·B = ' + (a & b) + ', A·C = ' + (a & c) + ', B·C = ' + (b & c) + '.'],
          svolgimento: ['A·B = ' + (a & b) + '.', 'A·C = ' + (a & c) + '.', 'B·C = ' + (b & c) + '. In tutto: ' + giusto + '.'] };
      }
      const CASI = [['almeno due ingressi valgono 1', 4, '011, 101, 110, 111'], ['esattamente due ingressi valgono 1', 3, '011, 101, 110'], ['esattamente un ingresso vale 1', 3, '001, 010, 100'], ['almeno un ingresso vale 1', 7, 'tutte tranne 000'], ['tutti e tre gli ingressi valgono 1', 1, '111'], ['nessun ingresso vale 1', 1, '000'], ['al massimo un ingresso vale 1', 4, '000, 001, 010, 100']];
      const k = r.scegli(CASI), giuste = I(k[1]);
      return { u: '3.1.1', d: 'Una specifica richiede che l’uscita di un circuito a tre ingressi valga 1 se e solo se ' + k[0] + '. In quante righe della tabella di verità l’uscita vale 1?', segnaposto: 'Un numero', giuste,
        ok: k[1] === 1 ? 'La sola riga con uscita 1 è ' + k[2] + '.' : 'Le combinazioni ammesse sono ' + k[2] + '.',
        diagnosi: DIAG(giuste, [
          { se: I(8), msg: 'Otto sono tutte le righe della tabella. Vanno contate soltanto quelle che soddisfano la richiesta.' },
          { se: I(3), msg: 'Tre righe contengono un solo 1 e altre tre ne contengono due. Occorre verificare la condizione anche per 000 e 111.' },
          { se: I(4), msg: 'Quattro righe contengono almeno due 1. In questa domanda si contano le righe in cui ' + k[0] + '.' },
          { se: I(2), msg: 'Le righe vanno cercate fra tutte le otto combinazioni di tre bit.' }
        ]),
        altro: 'Si scrivano le otto combinazioni e si segnino quelle che soddisfano la richiesta.',
        indizi: ['Le combinazioni di tre bit sono otto, da 000 a 111.', 'Per ciascuna si contano gli ingressi a 1.', 'Si considerino quelle in cui ' + k[0] + '.'],
        svolgimento: ['Le combinazioni sono 000, 001, 010, 011, 100, 101, 110 e 111.', 'Si ottiene 1 per ' + k[2] + '.', 'Il numero di righe con uscita 1 è ' + k[1] + '.'] };
    },
    // 3.1.2 · l'uscita di un multiplexer a quattro ingressi, oppure i bit di comando
    (r) => {
      if (r.int(0, 2) > 0) {
        const v = r.mescola([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, 4), s = r.int(0, 3), s1 = s >> 1, s0 = s & 1, rov = 2 * s0 + s1, giuste = I(v[s]);
        return { u: '3.1.2', d: 'Un multiplexer a quattro ingressi di quattro bit riceve I0 = ' + v[0] + ', I1 = ' + v[1] + ', I2 = ' + v[2] + ' e I3 = ' + v[3] + '. Il comando vale S1 S0 = ' + s1 + s0 + '. Quale valore si presenta in uscita?', segnaposto: 'Un numero', giuste,
          ok: 'Il comando esprime il numero 2 × ' + s1 + ' + ' + s0 + ' = ' + s + ', e il multiplexer copia I' + s + '.',
          diagnosi: DIAG(giuste, [
            rov !== s ? { se: I(v[rov]), msg: 'Scambiando i due bit si selezionerebbe I' + rov + '. Il bit di sinistra, S1, pesa 2, e quello di destra, S0, pesa 1.' } : null,
            { se: I(v[s ^ 1]), msg: 'Questo è l’altro elemento della medesima coppia. Al primo livello la scelta spetta a S0, che vale ' + s0 + '.' },
            { se: I(v[s ^ 2]), msg: 'Questa parola proviene dall’altra coppia. Al secondo livello la scelta spetta a S1, che vale ' + s1 + '.' },
            { se: I(s), msg: 'Questo è il numero dell’ingresso scelto. La domanda riguarda il valore portato da quell’ingresso.' }
          ]),
          altro: 'Si calcoli 2 × S1 + S0 e si prenda l’ingresso con quel numero.',
          indizi: ['S1 = ' + s1 + ' e S0 = ' + s0 + '.', '2 × ' + s1 + ' + ' + s0 + ' = ' + s + '.', 'L’uscita riproduce l’ingresso I' + s + '.'],
          svolgimento: ['Comando: S1 = ' + s1 + ', S0 = ' + s0 + '.', 'Posizione: 2 × ' + s1 + ' + ' + s0 + ' = ' + s + '.', 'Uscita: I' + s + ' = ' + v[s] + '.'] };
      }
      const n = r.int(1, 6), N = 1 << n, giuste = I(n);
      return { u: '3.1.2', d: 'Un multiplexer deve scegliere fra ' + N + ' ingressi. Qual è il numero minimo di bit di comando?', segnaposto: 'Un numero', giuste,
        ok: 'Con ' + n + ' bit si formano ' + N + ' combinazioni, una per ingresso.',
        diagnosi: DIAG(giuste, [
          { se: I(N), msg: 'Questo è il numero degli ingressi. Ogni bit di comando in più raddoppia gli ingressi distinguibili.' },
          { se: I(N / 2), msg: 'Con ' + (N / 2) + ' bit si distinguono ' + (2 ** (N / 2)) + ' ingressi. Basta il più piccolo numero di bit che permetta di distinguere ' + N + ' ingressi.' },
          { se: I(n + 1), msg: 'Con ' + (n + 1) + ' bit le combinazioni sarebbero ' + 2 * N + ', il doppio del necessario.' },
          n > 1 ? { se: I(n - 1), msg: 'Con ' + (n - 1) + ' bit le combinazioni sarebbero ' + N / 2 + ', la metà del necessario.' } : null
        ]),
        altro: 'Si cerchi l’esponente n per cui 2ⁿ vale ' + N + '.',
        indizi: ['Senza bit di comando esiste una sola combinazione.', 'Ogni bit raddoppia il numero delle combinazioni.', 'Partendo da 1 si contino i raddoppi necessari per raggiungere ' + N + '.'],
        svolgimento: ['Combinazioni necessarie: ' + N + '.', '2 elevato a ' + n + ' vale ' + N + '.', 'Bit di comando: ' + n + '.'] };
    },
    // 3.1.3 · la parola del sommatore-sottrattore, oppure il totale ricostruito
    (r) => {
      if (r.int(0, 2) > 0) {
        const a = r.int(1, 15), b = r.int(1, 15), sub = r.int(0, 2) > 0, giusto = (sub ? a - b : a + b) & 15, giuste = [B4(giusto)];
        return { u: '3.1.3', d: 'Un sommatore-sottrattore a quattro bit con operandi senza segno calcola ' + a + (sub ? ' − ' : ' + ') + b + '. Quale parola conserva? Si risponda in binario.', segnaposto: 'Quattro cifre binarie', giuste,
          ok: sub ? 'Il circuito somma ' + B4(a) + ', ' + B4(b ^ 15) + ' e 1. La parola ' + B4(giusto) + ' vale ' + giusto + ' senza segno. ' +
          (a < b ? 'C4 = 0. Con il prestito la differenza vale ' + giusto + ' − 16 = ' + SL.x86.num(a - b) + '.' : 'C4 = 1. La differenza senza prestito vale ' + giusto + '.') +
          (a - b < -8 || a - b > 7 ? ' Il valore esatto è fuori dall’intervallo da −8 a 7. La parola letta in complemento a due vale ' + SL.x86.num(giusto > 7 ? giusto - 16 : giusto) + '.' : '') :
          'La somma senza segno è ' + (a + b) + '. I quattro bit di peso minore sono ' + B4(giusto) + '.',
          diagnosi: DIAG(giuste, [
            sub ? { se: [B4(a + (b ^ 15))], msg: 'Questa parola si ottiene con C0 = 0. Dopo avere invertito i bit di B va aggiunto 1.' } : null,
            { se: [B4(sub ? a + b : a - b)], msg: sub ? 'Questa è la parola della somma. Nella sottrazione i bit di B risultano invertiti dalle XOR.' : 'Questa è la parola della differenza. Nella somma i bit di B attraversano le XOR invariati.' },
            sub ? { se: [B4(b - a)], msg: 'Questa è la parola di ' + b + ' − ' + a + '. Qui si deve sottrarre ' + b + ' da ' + a + '.' } : null
          ]),
          altro: 'Si scrivano gli operandi in binario' + (sub ? ', si invertano i bit di B, si sommi e si aggiunga 1' : ' e si sommino colonna per colonna') + ', conservando soltanto quattro bit.',
          indizi: [a + ' vale ' + B4(a) + ' e ' + b + ' vale ' + B4(b) + '.', sub ? 'I bit di B invertiti sono ' + B4(b ^ 15) + ', e il riporto entrante vale 1.' : 'Il riporto entrante vale 0.', 'Si conservino i quattro bit più a destra del totale.'],
          svolgimento: sub ? ['Bit di B invertiti: ' + B4(b ^ 15) + '.', B4(a) + ' + ' + B4(b ^ 15) + ' + 1 = ' + (a + (b ^ 15) + 1).toString(2).padStart(4, '0') + '.', 'Parola di quattro bit: ' + B4(giusto) + '.'] : [B4(a) + ' + ' + B4(b) + ' = ' + (a + b).toString(2).padStart(4, '0') + '.', 'Si conservano i quattro bit più a destra.', 'Parola: ' + B4(giusto) + '.'] };
      }
      const w = r.int(0, 15), c = w === 15 ? 0 : r.int(0, 1), giuste = I(w + 16 * c);
      return { u: '3.1.3', d: 'La somma di due numeri senza segno di quattro bit con C0 = 0 lascia la parola ' + B4(w) + ' e il riporto finale C4 = ' + c + '. Quanto vale il totale senza segno prima di scartare il riporto?', segnaposto: 'Un numero', giuste,
        ok: 'La parola vale ' + w + ' e il riporto finale pesa 16: ' + w + ' + 16 × ' + c + ' = ' + (w + 16 * c) + '.',
        diagnosi: DIAG(giuste, [
          c ? { se: I(w), msg: 'Questo è il valore della sola parola. Il riporto finale vale 1 e pesa 16.' } : { se: I(w + 16), msg: 'Il riporto finale vale 0, quindi alla parola non va aggiunto nulla.' },
          c ? { se: I(w + 1), msg: 'Il riporto finale esce oltre la colonna di peso 8, e pesa 16.' } : null,
          c ? { se: I(w + 8), msg: 'Otto è il peso della colonna 3. Il riporto C4 esce oltre e pesa 16.' } : null
        ]),
        altro: 'Si calcoli il valore della parola e si aggiunga 16 se il riporto finale vale 1.',
        indizi: ['La parola ' + B4(w) + ' vale ' + w + '.', 'C4 pesa 16.', w + ' + 16 × ' + c + '.'],
        svolgimento: ['Parola: ' + B4(w) + ' = ' + w + '.', 'Riporto finale: 16 × ' + c + ' = ' + 16 * c + '.', 'Totale: ' + (w + 16 * c) + '.'] };
    },
    // 3.1.4 · il byte in uscita dall'ALU
    (r) => {
      const f = r.scegli(['add', 'sub', 'and', 'xor']), a = r.int(1, 255), b = r.int(0, 3) === 0 ? a : r.int(1, 255);
      const C = { add: (a + b) & 255, sub: (a - b) & 255, and: a & b, xor: a ^ b, or: a | b }, NOMI = { add: 'somma', sub: 'differenza A − B', and: 'AND', xor: 'XOR', or: 'OR' }, giusto = C[f], giuste = ESA(giusto, 2);
      const codici = { add: '00', sub: '01', and: '10', xor: '11' };
      const sbagli = [...new Set(Object.values(C))].filter(v => v !== giusto).map(v => {
        const nomi = Object.keys(C).filter(k => C[k] === v).map(k => NOMI[k]);
        return { se: ESA(v, 2), msg: 'Il byte ' + H2(v) + ' si ottiene con ' + nomi.join(' oppure ') + '. Il comando ' + codici[f] + ' richiede «' + NOMI[f] + '».' };
      });
      return { u: '3.1.4', d: 'Un’ALU da otto bit riceve A = ' + H2(a) + ' e B = ' + H2(b) + ' con il comando ' + codici[f] + ' «' + NOMI[f] + '». Quale byte si presenta in uscita? Si risponda in esadecimale.', segnaposto: 'Per esempio 0x1F', giuste,
        ok: (f === 'add' ? a + ' + ' + b + ' = ' + (a + b) + (a + b > 255 ? ', e negli otto bit resta ' + giusto + '.' : '.') : f === 'sub' ? a + ' − ' + b + ' = ' + SL.x86.num(a - b) + (a < b ? ', e negli otto bit resta ' + giusto + '.' : '.') : SL.x86.bin8(a) + ' ' + NOMI[f] + ' ' + SL.x86.bin8(b) + ' = ' + SL.x86.bin8(giusto) + '.') + ' In uscita si legge ' + H2(giusto) + '. ZF vale ' + (giusto === 0 ? 1 : 0) + '.',
        diagnosi: DIAG(giuste, sbagli),
        altro: (f === 'add' || f === 'sub' ? 'Si esegua l’operazione sui valori e si conservi il resto modulo 256.' : 'Si scrivano i due byte in binario e si applichi l’operazione posizione per posizione.'),
        indizi: [H2(a) + ' vale ' + a + ', in binario ' + SL.x86.bin8(a) + '.', H2(b) + ' vale ' + b + ', in binario ' + SL.x86.bin8(b) + '.', f === 'add' ? 'Si sommino i due valori e, se il totale supera 255, si sottragga 256.' : f === 'sub' ? 'Si sottragga e, se il risultato è negativo, si aggiunga 256.' : f === 'and' ? 'Resta a 1 ogni posizione in cui i due bit valgono 1.' : 'Resta a 1 ogni posizione in cui i due bit sono diversi.'],
        svolgimento: [H2(a) + ' = ' + SL.x86.bin8(a) + ', ' + H2(b) + ' = ' + SL.x86.bin8(b) + '.', f === 'add' ? a + ' + ' + b + ' = ' + (a + b) + (a + b > 255 ? '. Sottraendo 256 si ottiene ' + giusto + '.' : '.') : f === 'sub' ? a + ' − ' + b + ' = ' + SL.x86.num(a - b) + (a < b ? '. Aggiungendo 256 si ottiene ' + giusto + '.' : '.') : 'Posizione per posizione: ' + SL.x86.bin8(giusto) + '.', 'Byte in uscita: ' + H2(giusto) + '.'] };
    },
    // 3.1.5 · il tempo di assestamento, oppure il cammino critico del sommatore
    (r) => {
      if (r.int(0, 2) > 0) {
        const a = 5 * r.int(4, 18), x = 5 * r.int(4, 18), o = 5 * r.int(3, 8), lento = Math.max(a, x), giuste = I(lento + o).concat([lento + o + 'ps']);
        return { u: '3.1.5', d: 'Una AND da ' + a + ' ps e una XOR da ' + x + ' ps operano in parallelo e forniscono i risultati a una OR da ' + o + ' ps. Con ingressi stabili dal tempo zero, qual è il ritardo massimo in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste,
          ok: 'Il percorso attraverso la AND richiede al massimo ' + (a + o) + ' ps e quello attraverso la XOR ' + (x + o) + ' ps. ' + (a === x ? 'Entrambi sono critici.' : 'Il limite è ' + (lento + o) + ' ps.'),
          diagnosi: DIAG(giuste, [
            { se: I(a + x + o), msg: 'Questa è la somma di tutti i ritardi. AND e XOR lavorano in parallelo.' },
            { se: I(Math.min(a, x) + o), msg: 'Questa somma riguarda il percorso più breve. Occorre confrontare i due percorsi fino all’uscita della OR.' },
            { se: I(lento), msg: 'Questo valore copre i due rami in parallelo. Manca il ritardo della OR.' }
          ]),
          altro: 'Si prenda il maggiore fra i ritardi dei due rami e si aggiunga quello della OR.',
          indizi: ['I due rami operano in parallelo.', 'Il maggiore dei due ritardi è ' + lento + ' ps.', lento + ' + ' + o + '.'],
          svolgimento: ['Arrivi dei due rami: ' + a + ' ps e ' + x + ' ps.', 'Il massimo è ' + lento + ' ps.', 'Uscita affidabile: ' + lento + ' + ' + o + ' = ' + (lento + o) + ' ps.'] };
      }
      const n = r.scegli([4, 8, 16, 32, 64]), d = 5 * r.int(3, 9), giuste = I(n * d).concat([n * d + 'ps']);
      return { u: '3.1.5', d: 'In un sommatore a propagazione di riporto ogni cella impiega ' + d + ' ps per produrre il proprio riporto. Nel caso peggiore, dopo quanti picosecondi è disponibile il riporto finale di un sommatore a ' + n + ' bit?', segnaposto: 'Un numero di picosecondi', giuste,
        ok: 'Nel caso peggiore il riporto attraversa tutte le ' + n + ' celle, una dopo l’altra: ' + n + ' × ' + d + ' = ' + n * d + ' ps.',
        diagnosi: DIAG(giuste, [
          { se: I(d), msg: 'Questo tempo è sufficiente a una sola cella. Nel caso peggiore ciascuna deve attendere il riporto della precedente.' },
          { se: I((n - 1) * d), msg: 'Le celle da attraversare sono ' + n + ', dalla colonna 0 alla colonna ' + (n - 1) + '.' },
          { se: I(n + d), msg: 'Le celle operano in serie, e i loro ritardi si sommano: ' + n + ' volte ' + d + ' ps.' }
        ]),
        altro: 'Le celle sono in serie, quindi i loro ritardi si sommano.',
        indizi: ['Il riporto finale esce dall’ultima cella.', 'Nel caso peggiore ogni cella attende la precedente.', n + ' × ' + d + '.'],
        svolgimento: ['Celle in serie: ' + n + '.', 'Ritardo di ciascuna: ' + d + ' ps.', 'Cammino critico: ' + n + ' × ' + d + ' = ' + n * d + ' ps.'] };
    },
    // 3.1.6 · G, P e riporto di un gruppo, oppure CF e OF di una somma
    (r) => {
      if (r.int(0, 1) === 0) {
        const tipo = r.int(0, 2), ha = r.int(1, 14), hb = tipo === 1 ? 15 - ha : tipo === 2 ? r.int(16 - ha, 15) : r.int(0, 14 - ha), c = r.int(0, 1), tot = ha + hb;
        const O = [['G = 0 e P = 0, e il riporto in uscita vale 0', 'Tale esito richiederebbe una somma dei due operandi minore di 15. In questo caso la somma vale ' + tot + '.', 'La somma dei due operandi vale ' + tot + ', meno di 15: un riporto entrante sarebbe assorbito.'],
          ['G = 0 e P = 1, e il riporto in uscita vale ' + c, 'Il gruppo propaga soltanto quando la somma dei due operandi vale 15 esatti. In questo caso vale ' + tot + '.', 'La somma dei due operandi vale 15 esatti: il gruppo propaga il riporto entrante, che vale ' + c + '.'],
          ['G = 1 e P = 0, e il riporto in uscita vale 1', 'Il gruppo genera quando la somma dei due operandi supera 15. In questo caso vale ' + tot + '.', 'La somma dei due operandi vale ' + tot + ', oltre 15: il riporto in uscita è prodotto qualunque sia il riporto entrante.']];
        return { u: '3.1.6', d: 'Il gruppo alto di un sommatore riceve gli operandi ' + B4(ha) + ' e ' + B4(hb) + ', e dal gruppo basso giunge il riporto C4 = ' + c + '. Quanto valgono G, P e il riporto in uscita?', guida: 'Per ogni colonna il segnale di propagazione è la XOR dei due bit.', o: O.map((x, k) => (k === tipo ? { t: x[0], ok: true, fb: x[2] } : { t: x[0], fb: x[1] })) };
      }
      const a = r.int(1, 255), b = r.int(1, 255), cf = a + b > 255 ? 1 : 0, sa = a > 127 ? a - 256 : a, sb = b > 127 ? b - 256 : b, of = sa + sb > 127 || sa + sb < -128 ? 1 : 0, giusta = '' + cf + of;
      const T = { '00': 'Nessuno dei due', '10': 'Soltanto CF', '01': 'Soltanto OF', '11': 'CF e OF' };
      const perche = 'Senza segno il totale vale ' + (a + b) + (cf ? ', oltre 255.' : ', entro 255.') + ' Con segno vale ' + SL.x86.num(sa + sb) + (of ? ', esterno all’intervallo da −128 a 127.' : ', interno all’intervallo da −128 a 127.');
      return { u: '3.1.6', d: 'Su otto bit si calcola ' + H2(a) + ' + ' + H2(b) + '. Quali flag valgono 1 fra CF e OF?', guida: 'Si considerino sia la somma senza segno sia quella con segno.', o: ['00', '10', '01', '11'].map((k) => (k === giusta ? { t: T[k], ok: true, fb: perche } : { t: T[k], fb: perche })) };
    }
  ] });
})();
