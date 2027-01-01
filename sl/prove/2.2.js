'use strict';
/* Prova del capitolo 2.2: una domanda per unità. */
(() => {
  const I = SL.scritture.intero, X = SL.x86, N = X.num;
  const H2 = (v) => '0x' + X.esa2(v), PAR = (v) => (v < 0 ? '(' + N(v) + ')' : N(v));

  SL.registraProva('2.2', { domande: [
    // 2.2.1 · CF e OF dopo una somma su otto bit
    (r) => {
      // Ogni intervallo produce la coppia CF, OF scelta, senza tentativi casuali.
      const caso = r.int(0, 3);
      let a, b;
      if (caso === 0) { a = r.int(0, 127); b = r.int(0, 127 - a); }           // 0, 0
      if (caso === 1) { a = r.int(129, 255); b = r.int(256 - a, 127); }       // 1, 0
      if (caso === 2) { a = r.int(1, 127); b = r.int(128 - a, 127); }         // 0, 1
      if (caso === 3) { a = r.int(128, 255); b = r.int(128, 383 - a); }       // 1, 1
      const c = X.somma(a, b, 8);
      const SPIEGA = 'La somma senza segno vale ' + c.vero + (c.cf ? ' e supera 255. CF vale 1.' : ' e rientra in otto bit. CF vale 0.') +
        ' Con segno ' + N(c.sa) + ' + ' + PAR(c.sb) + ' = ' + N(c.sv) + (c.of ? ', fuori dall’intervallo da −128 a 127. OF vale 1.' : ', entro i limiti da −128 a 127. OF vale 0.') +
        ' Nel registro resta ' + H2(c.r) + '.';
      const opz = (cf, of, t) => ({ t, ok: cf === c.cf && of === c.of, fb: SPIEGA });
      return { u: '2.2.1', d: 'Su otto bit il processore calcola `' + H2(a) + ' + ' + H2(b) + '`. Quali flag valgono 1 fra CF e OF?', o: [opz(0, 0, 'Nessuno dei due'), opz(1, 0, 'Soltanto CF'), opz(0, 1, 'Soltanto OF'), opz(1, 1, 'CF e OF')] };
    },
    // 2.2.2 · tre argomenti, tre istruzioni
    (r) => {
      const a = r.int(2, 9), b = r.scegli([-6, -4, -3, 3, 5, 7, 8]), c = r.int(1, 12), forma = r.int(0, 1);
      const R = { edi: a, esi: b, edx: c }, ord = forma === 0 ? ['edi', 'esi', 'edx'] : ['esi', 'edx', 'edi'];
      const x = R[ord[0]], y = R[ord[1]], z = R[ord[2]], prod = x * y, fin = prod + z;
      const righe = ['`mov eax, ' + ord[0] + '`', '`imul eax, ' + ord[1] + '`', '`add eax, ' + ord[2] + '`'];
      return { u: '2.2.2', d: 'All’ingresso di una funzione EDI = ' + a + ', ESI = ' + N(b) + ' ed EDX = ' + c + '. Le istruzioni di calcolo sono ' + righe.join(', ') + '. Quale valore con segno si legge in EAX al ritorno?', segnaposto: 'Un numero, con il segno', giuste: I(fin),
        ok: 'Il prodotto ' + PAR(x) + ' × ' + PAR(y) + ' vale ' + N(prod) + '. Sommando ' + PAR(z) + ' si ottiene ' + N(fin) + '.',
        diagnosi: [
          { se: I(x * (y + z)), msg: 'Questo valore corrisponde a ' + PAR(x) + ' × (' + N(y) + ' + ' + PAR(z) + '). Qui IMUL precede ADD.' },
          { se: I(prod), msg: 'Il valore indicato è il prodotto. Resta l’ultima istruzione, che aggiunge il contenuto di ' + ord[2].toUpperCase() + '.' },
          { se: I(Math.abs(prod) + z).concat(I(-fin)), msg: 'Il prodotto con segno vale ' + N(prod) + '. A questo valore si aggiunge ' + N(z) + '.' },
          { se: I(a * b + c), msg: 'Il primo fattore proviene da ' + ord[0].toUpperCase() + '.' }
        ],
        altro: 'Il valore è diverso. Si compili la traccia di EAX, una riga per istruzione.',
        indizi: ['Dopo la prima istruzione EAX vale ' + N(x) + '.', 'Dopo la seconda EAX vale ' + PAR(x) + ' × ' + PAR(y) + ' = ' + N(prod) + '.', 'La terza aggiunge il contenuto di ' + ord[2].toUpperCase() + ', che vale ' + N(z) + '.'],
        svolgimento: [righe[0] + ': EAX = ' + N(x) + '.', righe[1] + ': EAX = ' + PAR(x) + ' × ' + PAR(y) + ' = ' + N(prod) + '.', righe[2] + ': EAX = ' + N(prod) + ' + ' + PAR(z) + ' = ' + N(fin) + '.'] };
    },
    // 2.2.3 · quoziente e resto di DIV
    (r) => {
      const b = r.int(3, 12);
      const a = r.scegli([r.int(0, b - 1), b + r.int(0, b - 1), b * r.int(2, 15), r.int(20, 200)]);
      const q = Math.floor(a / b), resto = a % b, chiede = r.scegli(['rax', 'rdx']), giusto = chiede === 'rax' ? q : resto;
      return { u: '2.2.3', d: 'RDX contiene 0, RAX contiene ' + a + ' e RCX contiene ' + b + '. Quanto vale ' + chiede.toUpperCase() + ' dopo `div rcx`?', segnaposto: 'Un numero', giuste: I(giusto),
        ok: a + ' = ' + q + ' × ' + b + ' + ' + resto + '. RAX contiene il quoziente ' + q + ' e RDX il resto ' + resto + '.',
        diagnosi: [
          { se: I(chiede === 'rax' ? resto : q), msg: chiede === 'rax' ? 'Il valore indicato è il resto, scritto in RDX. RAX riceve il quoziente.' : 'Il valore indicato è il quoziente, scritto in RAX. RDX riceve il resto.' },
          { se: I(a), msg: 'Il valore indicato è il dividendo. Dopo DIV, RAX contiene il quoziente e RDX il resto.' },
          { se: chiede === 'rdx' ? ['0'] : I(q + 1), msg: chiede === 'rdx' ? 'RDX riceve il resto. Per ottenerlo si sottragga dal dividendo il prodotto del quoziente per il divisore.' : (q + 1) + ' × ' + b + ' supera il dividendo, ' + a + '.' }
        ],
        altro: 'Il valore è diverso. Si calcoli quante volte ' + b + ' è contenuto in ' + a + ' e quale resto si ottiene.',
        indizi: ['RAX riceve il quoziente e RDX il resto.', 'Si cerchi il massimo multiplo di ' + b + ' che non superi ' + a + '.', 'Questo multiplo è ' + q * b + '. La differenza fra ' + a + ' e ' + q * b + ' è il resto.'],
        svolgimento: ['Con RDX = 0 il dividendo vale ' + a + '.', 'Il quoziente è ' + q + ' perché ' + q + ' × ' + b + ' ≤ ' + a + ' < ' + (q + 1) + ' × ' + b + '.', 'Il resto è ' + a + ' − ' + q * b + ' = ' + resto + '.', 'DIV scrive ' + q + ' in RAX e ' + resto + ' in RDX.'] };
    },
    // 2.2.4 · il valore scritto da una LEA
    (r) => {
      const x = r.int(2, 20), y = r.int(2, 9), s = r.scegli([2, 4, 8]), d = r.scegli([-6, -4, 3, 5, 8, 12]), giusto = x + y * s + d;
      const ESPR = '[rdi + rsi*' + s + (d < 0 ? ' - ' + (-d) : ' + ' + d) + ']';
      return { u: '2.2.4', d: 'RDI contiene ' + x + ' e RSI contiene ' + y + '. Quanto vale RAX dopo `lea rax, ' + ESPR + '`?', segnaposto: 'Un numero', giuste: I(giusto),
        ok: 'L’espressione vale base + indice × scala + spiazzamento: ' + x + ' + ' + y + ' × ' + s + (d < 0 ? ' − ' + (-d) : ' + ' + d) + ' = ' + N(giusto) + '.',
        diagnosi: [
          { se: I((x + y) * s + d), msg: 'La scala moltiplica soltanto l’indice, cioè RSI. La base è sommata in seguito.' },
          { se: I(x + y * s), msg: 'Questo è il valore di base + indice × scala. Occorre includere lo spiazzamento.' },
          { se: I(x + y + s + d), msg: 'La scala moltiplica l’indice: ' + y + ' × ' + s + '.' },
          { se: I(x + y * s - d), msg: 'Lo spiazzamento è ' + N(d) + '. Si aggiunge con il segno indicato.' }
        ],
        altro: 'Il valore è diverso. Si calcoli dapprima indice × scala, poi si sommino la base e lo spiazzamento.',
        indizi: ['La base è RDI, l’indice è RSI, la scala è ' + s + '.', 'Indice × scala: ' + y + ' × ' + s + ' = ' + y * s + '.', 'Lo spiazzamento vale ' + N(d) + '.'],
        svolgimento: ['Indice × scala: ' + y + ' × ' + s + ' = ' + y * s + '.', 'Aggiunta della base: ' + y * s + ' + ' + x + ' = ' + (y * s + x) + '.', 'Aggiunta dello spiazzamento: ' + (y * s + x) + (d < 0 ? ' − ' + (-d) : ' + ' + d) + ' = ' + N(giusto) + '.'] };
    },
    // 2.2.5 · stesso numero, flag diversi
    (r) => {
      const add = r.int(0, 1) === 1, x = r.scegli([0, 6, 41, 4294967295]), z = r.int(0, 1), dopo = (x + 1) % 4294967296, zf = add ? (dopo === 0 ? 1 : 0) : z;
      const HX = (v) => (v > 99 ? '0xFFFFFFFF' : String(v)), T = (e, f) => 'EAX = ' + e + ', ZF = ' + f;
      const SPIEGA = 'Nei 32 bit di EAX si legge ' + dopo + '. ' + (add ? 'ADD aggiorna ZF in base al risultato, quindi ZF vale ' + zf + '.' : 'LEA lascia invariati i flag. ZF conserva il valore ' + z + '.');
      return { u: '2.2.5', d: 'EAX contiene ' + HX(x) + ' e ZF vale ' + z + '. Il processore esegue `' + (add ? 'add eax, 1' : 'lea eax, [rax + 1]') + '`. Che cosa contengono EAX e ZF subito dopo?', o: [
        { t: T(dopo, zf), ok: true, fb: SPIEGA },
        { t: T(dopo, 1 - zf), fb: SPIEGA },
        { t: T(HX(x), z), fb: 'L’istruzione aumenta EAX di uno, e il registro quindi cambia. ' + SPIEGA }] };
    },
    // 2.2.6 · i quattro flag di una sottrazione
    (r) => {
      const w = r.scegli([8, 16]), reg = w === 8 ? 'al' : 'ax', m = 2 ** w, h = m / 2;
      const a = r.scegli([5, 16, h - 1, h, h + 16, m - 56, 0, 100]);
      const b = r.scegli([1, 5, 10, 100, h, m - 56, m - 1]);
      const c = X.differenza(a, b, w), T = (f) => 'CF = ' + f[0] + ', OF = ' + f[1] + ', SF = ' + f[2] + ', ZF = ' + f[3], giusta = [c.cf, c.of, c.sf, c.zf];
      const SPIEGA = 'Il risultato su ' + w + ' bit è ' + X.esa(c.r, w / 4) + '. Senza segno ' + N(a) + ' − ' + N(b) + (c.cf ? ' richiede un prestito esterno. CF vale 1.' : ' non richiede un prestito esterno. CF vale 0.') +
        ' Con segno ' + N(c.sa) + ' − ' + PAR(c.sb) + ' = ' + N(c.sv) + (c.of ? ', fuori dall’intervallo. OF vale 1.' : ', entro i limiti. OF vale 0.') +
        ' Il bit ' + (w - 1) + ' vale ' + c.sf + ', quindi SF vale ' + c.sf + '. ' + (c.zf ? 'Il risultato è zero e ZF vale 1.' : 'Il risultato è diverso da zero e ZF vale 0.');
      const opzioni = [giusta, ...giusta.map((_, i) => giusta.map((bit, j) => i === j ? 1 - bit : bit))];
      return { u: '2.2.6', d: reg.toUpperCase() + ' contiene ' + X.esa(a, w / 4) + ' e il processore esegue `sub ' + reg + ', ' + X.esa(b, w / 4) + '`. Quanto valgono CF, OF, SF e ZF?', o: opzioni.map((f, i) => ({ t: T(f), ok: i === 0, fb: SPIEGA })) };
    },
    // 2.2.7 · il valore restituito da score
    (r) => {
      const a = r.int(1, 9), c = r.int(0, 9), b = r.scegli([3, 9, 10, 11, 50, -1, -7]), bu = b < 0 ? b + 4294967296 : b, cand = 7 * a + c, salta = bu < 10, ris = salta ? cand : -cand;
      return { u: '2.2.7', d: 'Una funzione riceve a = ' + a + ' in EDI, b = ' + N(b) + ' in ESI e c = ' + c + ' in EDX. Il suo corpo è `lea eax, [rdi*8]`, `sub eax, edi`, `add eax, edx`, `cmp esi, 10`, `jb fine`, `neg eax`, e all’etichetta fine si trova `ret`. Quale valore con segno restituisce in EAX?', segnaposto: 'Un numero, con il segno', giuste: I(ris),
        ok: 'Il candidato vale 7 × ' + a + ' + ' + c + ' = ' + cand + '. Letto senza segno, b vale ' + SL.num(bu) + (salta ? ', minore di 10: il salto avviene e il candidato è restituito invariato.' : ', maggiore o uguale a 10: il salto è escluso e NEG cambia il segno.'),
        diagnosi: [
          { se: I(-ris), msg: salta ? 'Il valore senza segno di b è minore di 10. JB salta a fine e il programma evita NEG.' : b < 0 ? 'Il confronto è senza segno: per JB il valore ' + N(b) + ' è ' + SL.num(bu) + ', molto superiore a 10. Il salto è escluso e NEG cambia il segno.' : 'Il valore di b è maggiore o uguale a 10, e quindi JB prosegue in sequenza e NEG cambia il segno.' },
          { se: I(7 * a).concat(I(-7 * a)), msg: 'Il candidato vale 7 × ' + a + ' + ' + c + '. ADD usa il valore di EDX.' },
          { se: I(8 * a + c).concat(I(-(8 * a + c))), msg: 'A `lea eax, [rdi*8]` segue `sub eax, edi`: il coefficiente di a è 7.' }
        ],
        altro: 'Il valore è diverso. Si calcoli dapprima il candidato 7a + c, poi si stabilisca se il salto avviene.',
        indizi: ['Le prime tre istruzioni lasciano in EAX il valore 7a + c.', 'CMP e JB confrontano b con 10, con b letto senza segno.', 'Se il salto è escluso, NEG cambia il segno di EAX.'],
        svolgimento: ['Candidato: 7 × ' + a + ' + ' + c + ' = ' + cand + '.', 'Senza segno b vale ' + SL.num(bu) + (salta ? ', minore di 10. CF = 1.' : ', maggiore o uguale a 10. CF = 0.'), salta ? 'JB salta a fine, e NEG è omessa.' : 'JB prosegue in sequenza, e NEG cambia il segno.', 'Valore restituito: ' + N(ris) + '.'] };
    }
  ] });
})();
