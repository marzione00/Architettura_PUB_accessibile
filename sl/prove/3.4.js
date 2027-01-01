'use strict';
/* Prova del capitolo 3.4: una domanda per unità, sulla CPU a ciclo singolo del caso di studio. */
(() => {
  const I = SL.scritture.intero, ESA = SL.scritture.esa, C = SL.isa, H = C.esa, N = C.num;
  const DIAG = (giuste, lista) => { const visti = new Set(giuste); return lista.filter((x) => { if (!x || visti.has(x.se[0])) return false; visti.add(x.se[0]); return true; }); };
  const PS = (v) => I(v).concat(I(v).map((x) => x + 'ps'));

  SL.registraProva('3.4', { domande: [
    // 3.4.1 · un registro prima e dopo il fronte
    (r) => {
      const reg = r.mescola(['rax', 'rbx', 'rcx', 'rdx']), d = reg[0], s = reg[1], a = r.int(1, 15), b0 = r.int(1, 20), b = b0 === a ? b0 + 1 : b0, op = r.scegli(['add', 'sub']), quando = r.scegli(['prima', 'dopo', 'dopo']), qf = quando === 'prima' ? 'subito prima del fronte di salita' : 'dopo il fronte di salita, a uscite assestate';
      const nuovo = op === 'add' ? b + a : b - a, giusto = quando === 'dopo' ? nuovo : b, giuste = I(giusto), D = d.toUpperCase(), S = s.toUpperCase();
      return { u: '3.4.1', d: 'La CPU a ciclo singolo esegue `' + op + ' ' + d + ', ' + s + '` con ' + D + ' = ' + b + ' e ' + S + ' = ' + a + '. Si considera il fronte che conclude l’istruzione. Quanto vale ' + D + ' ' + qf + '?', segnaposto: 'Un numero', giuste,
        ok: quando === 'prima' ? 'Prima del fronte il registro conserva il contenuto precedente. Il risultato ' + N(nuovo) + ' è ancora valE, un valore sui fili.' : 'valE = ' + b + (op === 'add' ? ' + ' : ' − ') + a + ' = ' + N(nuovo) + ', e al fronte ' + D + ' lo cattura.',
        diagnosi: DIAG(giuste, [
          { se: I(quando === 'prima' ? nuovo : b), msg: quando === 'prima' ? 'Questo è valE, presente sui fili. Il registro lo cattura soltanto al fronte.' : 'Questo è il contenuto prima del fronte. Quando le uscite si sono assestate il registro contiene valE.' },
          op === 'sub' ? { se: I(a - b), msg: 'Questo numero coincide con la differenza fra il secondo operando e il primo. `sub` sottrae il secondo operando dal primo.' } : null,
          { se: I(op === 'add' ? b - a : b + a), msg: 'L’istruzione è `' + op + '`. Si controlli il segno dell’operazione.' },
          { se: I(a), msg: 'Questo è il secondo operando, ' + S + ', che resta invariato.' }
        ]),
        altro: 'Prima del fronte il registro conserva il dato iniziale. Dopo il fronte, a uscite assestate, contiene il risultato dell’ALU.',
        indizi: ['valA = ' + b + ', valB = ' + a + '.', 'valE = valA ' + (op === 'add' ? '+' : '−') + ' valB = ' + N(nuovo) + '.', quando === 'prima' ? 'Prima del fronte il registro contiene ancora valA.' : 'Dopo il fronte il registro contiene valE.'],
        svolgimento: ['valA = ' + b + ', valB = ' + a + '.', 'valE = ' + b + (op === 'add' ? ' + ' : ' − ') + a + ' = ' + N(nuovo) + '.', D + ' ' + qf + ' vale ' + N(giusto) + '.'] };
    },
    // 3.4.2 · gli ingressi dell'ALU, oppure l'indirizzo di una scrittura in memoria
    (r) => {
      if (r.int(0, 1)) {
        const CASI = [['add rax, rbx', 0], ['or rcx, rdx', 0], ['mov rax, 16(rbx)', 1], ['mov 8(rcx), rax', 1], ['mov rax, 5', 2], ['mov rbx, 291', 2], ['mov rax, rbx', 3], ['mov rcx, rdx', 3]];
        const c = r.scegli(CASI), OPZ = ['ALU A = valA e ALU B = valB', 'ALU A = valC e ALU B = valB', 'ALU A = valC e ALU B = 0', 'ALU A = 0 e ALU B = valB'];
        const PERCHE = ['Le istruzioni aritmetiche e logiche combinano i due registri letti.', 'Negli accessi alla memoria l’ALU somma lo spostamento valC e la base valB.', 'La costante transita nell’ALU, che le somma zero.', 'Il valore del registro rB transita nell’ALU, che gli somma zero.'];
        const altre = [0, 1, 2, 3].filter((k) => k !== c[1]);
        return { u: '3.4.2', d: 'La CPU a ciclo singolo esegue `' + c[0] + '`. Quali valori selezionano ALU A e ALU B?', guida: 'Si scelga la risposta.', o: [{ t: OPZ[c[1]], ok: true, fb: PERCHE[c[1]] }].concat(altre.map((k) => ({ t: OPZ[k], fb: 'La coppia proposta serve per ' + ['le operazioni aritmetiche e logiche', 'gli accessi alla memoria dati', 'il trasferimento di una costante', 'la copia fra registri'][k] + '. ' + PERCHE[c[1]] }))) };
      }
      const b = 0x100 + 8 * r.int(1, 200), dd = 8 * r.int(0, 8), v = r.int(1, 255), rb = r.scegli(['rbx', 'rcx', 'rbp']), giusto = b + dd, giuste = ESA(giusto, 3), RB = rb.toUpperCase();
      return { u: '3.4.2', d: 'La CPU a ciclo singolo esegue `mov ' + dd + '(' + rb + '), rax` con ' + RB + ' = ' + H(b) + ' e RAX = ' + H(v) + '. A quale indirizzo è scritto il valore ' + H(v) + '? Si risponda in esadecimale.', segnaposto: 'Un indirizzo esadecimale', giuste,
        ok: 'valE = valB + valC = ' + H(b) + ' + ' + H(dd) + ' = ' + H(giusto) + '. È il segnale Mem addr, e valA = ' + H(v) + ' raggiunge Mem data.',
        diagnosi: DIAG(giuste, [
          dd ? { se: ESA(b, 3), msg: 'Questa è la base. Va sommato lo spostamento, ' + dd + '.' } : null,
          dd ? { se: ESA(b + parseInt(String(dd), 16), 3), msg: 'Lo spostamento ' + dd + ' è decimale. In esadecimale vale ' + H(dd) + '.' } : null,
          { se: ESA(v, 3), msg: 'Questo è il dato. La domanda riguarda l’indirizzo della parola in cui è scritto.' },
          { se: ESA(b + dd + v, 3), msg: 'Il dato resta escluso dall’ALU, che calcola soltanto l’indirizzo, base più spostamento.' }
        ]),
        altro: 'All’indirizzo di base si somma lo spostamento, scritto in decimale nell’istruzione. RAX fornisce il dato da memorizzare.',
        indizi: ['ALU B = valB = ' + H(b) + '.', 'ALU A = valC = ' + dd + ' = ' + H(dd) + '.', H(b) + ' + ' + H(dd) + '.'],
        svolgimento: ['valB = ' + H(b) + ', valC = ' + dd + '.', 'valE = ' + H(b) + ' + ' + H(dd) + ' = ' + H(giusto) + '.', 'M8[' + H(giusto) + '] = ' + H(v) + '.'] };
    },
    // 3.4.3 · il periodo minimo
    (r) => {
      const f = 5 * r.int(14, 24), g = 5 * r.int(5, 9), al = 5 * r.int(8, 14), m = 5 * r.int(4, 26), se = 5 * r.int(3, 20), mg = 5 * r.int(2, 5), com = f + g + al, A = com + se, L = com + m, lim = Math.max(A, L), giuste = PS(lim + mg);
      return { u: '3.4.3', d: 'In una CPU a ciclo singolo il prelievo richiede ' + f + ' ps, la lettura dei registri ' + g + ' ps e l’ALU ' + al + ' ps. Un’operazione aritmetica attraversa poi un selettore da ' + se + ' ps, mentre un carico interroga la memoria dei dati, che richiede ' + m + ' ps. Nessun altro percorso supera il più lento fra questi due. Il ritardo di uscita e il tempo di setup richiedono in totale altri ' + mg + ' ps. Qual è il periodo minimo, in picosecondi?', segnaposto: 'Un numero di picosecondi', giuste,
        ok: 'Il percorso aritmetico richiede ' + A + ' ps e quello del carico ' + L + ' ps. ' + (A === L ? 'Entrambi fissano lo stesso limite.' : 'Il limite dipende dal ' + (A > L ? 'percorso aritmetico.' : 'carico.')) + ' Con uscita e setup si ottengono ' + lim + ' + ' + mg + ' = ' + (lim + mg) + ' ps.',
        diagnosi: DIAG(giuste, [
          { se: PS(lim), msg: 'Questo è il ritardo massimo della logica. Per uscita e setup occorrono altri ' + mg + ' ps.' },
          { se: PS(Math.min(A, L) + mg), msg: 'Questo tempo basta per il percorso più breve. Il clock deve consentire anche il completamento dell’altro.' },
          { se: PS(com + se + m + mg), msg: 'Selettore e memoria appartengono a percorsi alternativi. Si considera il massimo dei due ritardi.' },
          { se: PS(com + mg), msg: 'Dopo l’ALU occorre includere il ritardo del selettore per l’aritmetica e quello della memoria per il carico.' }
        ]),
        altro: 'Al massimo fra i due ritardi si aggiungono i tempi di uscita e di setup.',
        indizi: ['Tratto comune: ' + f + ' + ' + g + ' + ' + al + ' = ' + com + ' ps.', 'Aritmetica: ' + com + ' + ' + se + ' = ' + A + '. Carico: ' + com + ' + ' + m + ' = ' + L + '.', 'max(' + A + ', ' + L + ') + ' + mg + ' ps.'],
        svolgimento: ['Percorso aritmetico: ' + com + ' + ' + se + ' = ' + A + ' ps.', 'Percorso del carico: ' + com + ' + ' + m + ' = ' + L + ' ps.', 'Periodo minimo: max(' + A + ', ' + L + ') + ' + mg + ' = ' + lim + ' + ' + mg + ' = ' + (lim + mg) + ' ps.'] };
    },
    // 3.4.4 · la direzione dell'accesso, oppure i registri scritti
    (r) => {
      if (r.int(0, 1)) {
        const CASI = [['mov 8(rbx), rax', 0], ['mov 0(rbp), rcx', 0], ['mov rax, 8(rbx)', 1], ['mov rcx, 16(rbp)', 1], ['add rax, rbx', 2], ['mov rax, 291', 2], ['je 0x200', 2]];
        const c = r.scegli(CASI), OPZ = ['Scrittura all’indirizzo valE con Mem write = 1', 'Lettura all’indirizzo valE con Mem read = 1', 'Nessun accesso con Mem read = Mem write = 0'];
        const fb = (k) => (k === c[1] ? (c[1] === 0 ? '`mov D(rB), rA` scrive valA nella parola all’indirizzo calcolato dall’ALU.' : c[1] === 1 ? '`mov rA, D(rB)` legge la parola all’indirizzo calcolato dall’ALU.' : 'Questa istruzione non accede alla memoria dei dati.') : (c[1] === 2 ? 'Questa istruzione lascia inattiva la memoria dei dati, e le due abilitazioni valgono 0.' : c[1] === 0 ? 'La forma `mov D(rB), rA` porta un dato da un registro alla memoria. Si attiva Mem write.' : 'La forma `mov rA, D(rB)` porta un dato dalla memoria a un registro. Si attiva Mem read.'));
        return { u: '3.4.4', d: 'La CPU a ciclo singolo esegue `' + c[0] + '`. Quale operazione compie la memoria dei dati?', guida: 'Si scelga la risposta.', o: OPZ.map((tx, k) => (k === c[1] ? { t: tx, ok: true, fb: fb(k) } : { t: tx, fb: fb(k) })) };
      }
      const CASI = [['mov rax, 8(rbx)', 'F', 'RAX'], ['mov 8(rbx), rax', 'F', 'F'], ['add rcx, rdx', 'RCX', 'F'], ['mov rdx, 77', 'RDX', 'F'], ['mov rsi, rdi', 'RSI', 'F']];
      const c = r.scegli(CASI), giusta = 'dstE = ' + c[1] + ', dstM = ' + c[2];
      const OPZ = Array.from(new Set([giusta, 'dstE = ' + c[2] + ', dstM = ' + c[1], 'dstE = F, dstM = F', 'dstE = RAX, dstM = RAX', 'dstE = RBX, dstM = F', 'dstE = F, dstM = RBX'])).slice(0, 4);
      const perche = c[2] !== 'F' ? 'La porta M scrive la parola valM in ' + c[2] + '. Poiché valE è l’indirizzo, dstE vale F.' : c[1] !== 'F' ? 'La porta E scrive valE in ' + c[1] + '. La porta M è disabilitata da dstM = F.' : 'Una scrittura in memoria lascia invariati i registri generali. Entrambe le destinazioni del banco valgono F.';
      return { u: '3.4.4', d: 'La CPU a ciclo singolo esegue `' + c[0] + '`. Quali valori assumono dstE e dstM?', guida: 'Si scelga la risposta.', o: OPZ.map((tx) => (tx === giusta ? { t: tx, ok: true, fb: perche } : { t: tx, fb: perche })) };
    },
    // 3.4.5 · i tempi della CPU a ciclo singolo e della CPU multiciclo
    (r) => {
      const a = r.int(2, 12), l = r.int(1, 8), t = 5 * r.int(9, 18), per = r.scegli([200, 240, 300]), n = a + l, cm = 3 * a + 5 * l, ts = per * n, tm = cm * t, cosa = r.int(0, 2);
      const base = 'Un programma esegue ' + a + ' operazioni aritmetiche e ' + l + (l === 1 ? ' carico' : ' carichi') + '. La CPU a ciclo singolo impiega un ciclo da ' + per + ' ps per istruzione. Una CPU multiciclo impiega 3 cicli per ogni operazione e 5 per ogni carico, con un periodo di ' + t + ' ps. ';
      if (cosa === 2) {
        const esito = ts < tm ? 0 : tm < ts ? 1 : 2, perche = 'La CPU a ciclo singolo impiega ' + n + ' × ' + per + ' = ' + ts + ' ps. La CPU multiciclo richiede 3 × ' + a + ' + 5 × ' + l + ' = ' + cm + ' cicli. Il tempo è ' + cm + ' × ' + t + ' = ' + tm + ' ps.';
        return { u: '3.4.5', d: base + 'Quale CPU termina per prima?', guida: 'Si scelga la risposta.', o: ['La CPU a ciclo singolo', 'La CPU multiciclo', 'Terminano insieme'].map((x, k) => (k === esito ? { t: x, ok: true, fb: perche } : { t: x, fb: perche })) };
      }
      const giusto = cosa ? tm : ts, giuste = PS(giusto);
      return { u: '3.4.5', d: base + (cosa ? 'Quanto dura il programma sulla CPU multiciclo, in picosecondi?' : 'Quanto dura il programma sulla CPU a ciclo singolo, in picosecondi?'), segnaposto: 'Un numero di picosecondi', giuste,
        ok: cosa ? 'I cicli sono 3 × ' + a + ' + 5 × ' + l + ' = ' + cm + ', e ' + cm + ' × ' + t + ' = ' + tm + ' ps.' : 'La CPU a ciclo singolo impiega un ciclo per istruzione. Il tempo è ' + n + ' × ' + per + ' = ' + ts + ' ps.',
        diagnosi: DIAG(giuste, [
          { se: PS(cosa ? ts : tm), msg: cosa ? 'Questo è il tempo della CPU a ciclo singolo. La domanda riguarda la CPU multiciclo.' : 'Questo è il tempo della CPU multiciclo. La domanda riguarda la CPU a ciclo singolo.' },
          { se: PS(cosa ? n * t : cm * per), msg: cosa ? 'Questo tempo corrisponde a un ciclo per istruzione. Sulla CPU multiciclo ciascuna operazione richiede 3 cicli e ciascun carico 5.' : 'Questo tempo corrisponde a ' + cm + ' cicli. La CPU a ciclo singolo ne richiede ' + n + '.' },
          { se: I(cosa ? cm : n), msg: 'Questo è il numero dei cicli. Va moltiplicato per il periodo.' }
        ]),
        altro: 'Si contino i cicli della CPU indicata e si moltiplichino per il suo periodo.',
        indizi: cosa ? ['Operazioni: 3 × ' + a + ' = ' + 3 * a + ' cicli.', 'Carichi: 5 × ' + l + ' = ' + 5 * l + ' cicli.', cm + ' × ' + t + '.'] : ['Le istruzioni sono ' + a + ' + ' + l + ' = ' + n + '.', 'Ogni ciclo dura ' + per + ' ps.', n + ' × ' + per + '.'],
        svolgimento: cosa ? ['Cicli: ' + 3 * a + ' + ' + 5 * l + ' = ' + cm + '.', 'Periodo: ' + t + ' ps.', 'Tempo: ' + cm + ' × ' + t + ' = ' + tm + ' ps.'] : ['Cicli: ' + n + '.', 'Periodo: ' + per + ' ps.', 'Tempo: ' + n + ' × ' + per + ' = ' + ts + ' ps.'] };
    }
  ] });
})();
