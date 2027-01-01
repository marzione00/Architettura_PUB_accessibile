'use strict';
/* Strumenti comuni alle unità del Modulo II (x86-64): scrittura dei numeri, viste dei registri,
   disegno sul palco di registri, bit, flag e listati. I registri sono numeri interi a 64 bit (BigInt). */
SL.x86 = (() => {
  const M64 = 0xFFFFFFFFFFFFFFFFn;
  const u64 = (v) => BigInt.asUintN(64, BigInt(v));
  // Scrittura esadecimale con un numero fisso di cifre.
  const esa = (v, cifre) => '0x' + u64(v).toString(16).toUpperCase().padStart(cifre || 2, '0');
  const esa2 = (v) => Number(v).toString(16).toUpperCase().padStart(2, '0');
  // Gli otto byte di un registro, dal più significativo.
  const byteDi = (v) => { const out = []; let x = u64(v); for (let k = 0; k < 8; k++) { out.unshift(Number(x & 255n)); x >>= 8n; } return out; };
  // Larghezza in bit della vista indicata da un nome di registro: rax 64, eax 32, ax 16, al 8; r8 64, r8d 32, r8w 16, r8b 8.
  const larghezza = (nome) => {
    const n = nome.toLowerCase();
    if (/^r\d+$/.test(n)) return 64; if (/^r\d+d$/.test(n)) return 32; if (/^r\d+w$/.test(n)) return 16; if (/^r\d+b$/.test(n)) return 8;
    if (n[0] === 'r') return 64; if (n[0] === 'e') return 32; if (/[lh]$/.test(n) && n.length <= 3 && !/^(sp|bp|si|di)$/.test(n)) return 8; return 16;
  };
  /* Scrittura in una vista di un registro. Le viste da 8 e da 16 bit conservano gli altri bit;
     la vista da 32 bit azzera la metà alta, come prescrive l'architettura a 64 bit. */
  const scrivi = (vecchio, bit, valore) => {
    const v = BigInt.asUintN(bit, BigInt(valore));
    if (bit >= 32) return v;
    const m = (1n << BigInt(bit)) - 1n;
    return (u64(vecchio) & ~m & M64) | v;
  };
  const leggi = (reg, bit) => BigInt.asUintN(bit, u64(reg));
  const dentro = (r, k) => !!r && k >= r[0] && k < r[1];

  /* Disegno: la striscia degli otto byte di un registro, dal più significativo.
     o.att, o.err, o.on: intervalli [da, a) di posizioni nella striscia (0 è il byte più significativo). */
  const registro = (pre, v, o) => {
    const x = o.x == null ? 40 : o.x, passo = o.passo || 62;
    return byteDi(v).map((b, k) => SL.el.cella(pre + k, x + k * passo, o.y, passo - 6, o.h || 50, esa2(b), dentro(o.err, k) ? 'err' : dentro(o.att, k) ? 'att' : dentro(o.on, k) ? 'on' : (o.st || ''), { cls: 'minuta', so: o.indici === false ? null : 'byte ' + (7 - k) }));
  };
  // Disegno: gli otto bit di un byte, dal bit 7 al bit 0. o.att: elenco dei bit da mettere in evidenza.
  const bit = (pre, v, o) => {
    const x = o.x == null ? 40 : o.x, passo = o.passo || 62;
    return Array.from({ length: 8 }, (_, k) => {
      const b = (v >> (7 - k)) & 1;
      return SL.el.cella(pre + k, x + k * passo, o.y, passo - 6, o.h || 50, String(b), (o.att || []).includes(7 - k) ? 'att' : o.st || (b ? 'on' : 'zero'), { piccola: true, so: o.indici === false ? null : 'bit ' + (7 - k) });
    });
  };
  /* Disegno: gli n bit di un valore (n fino a 32), dal più significativo. o.att, o.on, o.err, o.off: elenchi di posizioni;
     o.vuoto: posizioni mostrate con un puntino; o.tagli: posizioni dopo le quali lasciare uno spazio di o.gap punti;
     o.indici: false per togliere i numeri sopra le caselle, oppure una funzione che sceglie quali mostrare. */
  const fila = (pre, v, n, o) => Array.from({ length: n }, (_, j) => {
    const k = n - 1 - j, b = Math.floor(v / Math.pow(2, k)) % 2, passo = o.passo || 44;
    const x = (o.x == null ? 40 : o.x) + j * passo + (o.tagli || []).filter((t) => t > k).length * (o.gap || 10);
    const vuoto = (o.vuoto || []).includes(k);
    const st = (o.err || []).includes(k) ? 'err' : (o.att || []).includes(k) ? 'att' : vuoto || (o.off || []).includes(k) ? 'off' : (o.on || []).includes(k) ? 'on' : o.st != null ? o.st : (b ? 'on' : 'zero');
    return SL.el.cella(pre + k, x, o.y, passo - 4, o.h || 40, vuoto ? '·' : String(b), st, { piccola: true, cls: 'minuta', so: o.indici === false ? null : typeof o.indici === 'function' ? o.indici(k) : String(k) });
  });
  /* Disegno: un tratto di pila, una casella da otto byte per riga, con gli indirizzi più alti in alto.
     righe: [{ a: indirizzo, txt, nota, st }]; o.rsp: indirizzo contenuto in RSP; o.rbp: indirizzo contenuto in RBP. */
  const pila = (pre, righe, o) => {
    const x = o.x == null ? 40 : o.x, w = o.w || 200, passo = o.passo || 46, els = [];
    righe.forEach((r, k) => {
      const y = o.y + k * passo, cima = r.a === o.rsp, base = o.rbp != null && r.a === o.rbp;
      if (cima || base) els.push(SL.el.nota(pre + 'p' + k, x, y + 10, cima && base ? 'RSP RBP' : cima ? 'RSP →' : 'RBP →', 'mono minuta', cima ? 'att' : 'on'));
      els.push(SL.el.nota(pre + 'a' + k, x + 78, y + 10, '0x' + r.a.toString(16).toUpperCase(), 'mono minuta', cima ? 'att' : ''));
      els.push(SL.el.cella(pre + 'c' + k, x + 140, y, w, passo - 6, r.txt == null ? '·' : String(r.txt), r.st || (r.txt == null ? 'off' : 'on'), { piccola: true, cls: 'minuta' }));
      if (r.nota) els.push(SL.el.nota(pre + 'n' + k, x + 150 + w, y + 10, r.nota, 'mono minuta', r.st === 'att' ? 'att' : r.st === 'err' ? 'err' : ''));
    });
    if (o.descriviPila && SL.el.testo) {
      // Mantiene uniti indirizzo, dato e ruolo della cella anche in una scena a più colonne.
      els.forEach(e => { e.desc = false; });
      const voci = righe.filter(r => r.txt != null).map(r => {
        const a = '0x' + r.a.toString(16).toUpperCase();
        return a + (r.a === o.rsp ? ' (cima, RSP)' : '') + (r.a === o.rbp ? ' (RBP)' : '') +
          ', ' + r.txt + (r.nota ? ' (' + r.nota + ')' : '') + (r.st === 'att' ? ', in evidenza' : '') + '.';
      });
      els.push(SL.el.testo(pre + 'testo', 'Pila in ordine di indirizzo decrescente. ' + voci.join(' ')));
    }
    return els;
  };
  // Disegno: un listato, una riga per istruzione. righe: [[indirizzo, testo]]; corrente: la riga in esecuzione.
  const listato = (pre, righe, corrente, o) => righe.map((r, k) => SL.el.box(pre + k, o.x == null ? 40 : o.x, o.y + k * (o.passo || 66), o.w || 250, (o.passo || 66) - 8, r[0], r[1], k === corrente ? 'att' : corrente != null && k < corrente ? 'on' : '', { cls: 'stretta' }));
  // Disegno: una casella per flag. valori: { CF: 0, ZF: 1 }; o.att: nomi dei flag appena scritti.
  const flag = (pre, valori, o) => Object.keys(valori).map((n, k) => SL.el.box(pre + n, o.x + k * (o.passo || 90), o.y, (o.passo || 90) - 10, o.h || 58, n, valori[n] == null ? '·' : String(valori[n]), (o.att || []).includes(n) ? 'att' : valori[n] ? 'on' : ''));
  // Scrittura in binario di un byte, a gruppi di quattro.
  const bin8 = (v) => (v & 255).toString(2).padStart(8, '0').replace(/(....)(....)/, '$1 $2');
  // Lettura con segno, in complemento a due, di una configurazione di w bit (w fino a 32).
  const conSegno = (v, w) => { const m = Math.pow(2, w); v = ((v % m) + m) % m; return v >= m / 2 ? v - m : v; };
  // Somma e differenza di due configurazioni di w bit, con il risultato conservato e i quattro flag.
  const fuori = (sv, w) => (sv > Math.pow(2, w - 1) - 1 || sv < -Math.pow(2, w - 1) ? 1 : 0);
  const somma = (a, b, w) => { const m = Math.pow(2, w), vero = a + b, r = vero % m, sa = conSegno(a, w), sb = conSegno(b, w); return { vero, r, sa, sb, sv: sa + sb, sr: conSegno(r, w), cf: vero >= m ? 1 : 0, of: fuori(sa + sb, w), zf: r === 0 ? 1 : 0, sf: r >= m / 2 ? 1 : 0 }; };
  const differenza = (a, b, w) => { const m = Math.pow(2, w), vero = a - b, r = ((vero % m) + m) % m, sa = conSegno(a, w), sb = conSegno(b, w); return { vero, r, sa, sb, sv: sa - sb, sr: conSegno(r, w), cf: a < b ? 1 : 0, of: fuori(sa - sb, w), zf: r === 0 ? 1 : 0, sf: r >= m / 2 ? 1 : 0 }; };
  // Scrittura di un numero con il segno meno tipografico e i gruppi di tre cifre.
  const num = (v) => (v < 0 ? '−' : '') + SL.num(Math.abs(v));

  /* Esperimento comune alle unità 2.2.1 (somma) e 2.2.6 (differenza): la stessa operazione su w bit,
     letta senza segno e con segno, con i flag che ne derivano. tipo: 'add' oppure 'sub'. */
  const labFlag = (tipo, scelteA, scelteB, predefiniti) => {
    const ADD = tipo === 'add', SEGNO = ADD ? '+' : '−';
    const NOMI = { '00': 'nessuno dei due', '10': 'soltanto CF', '01': 'soltanto OF', '11': 'CF e OF' };
    const prepara = ({ w, a, b }) => {
      const estendi = (v) => w === 'segno' && v >= 128 ? v + 0xFF00 : v;
      return { w: w === 'segno' ? 16 : w, a: estendi(a), b: estendi(b) };
    };
    const conto = (p) => ADD ? somma(p.a, p.b, p.w) : differenza(p.a, p.b, p.w);
    const HX = (v, w) => '0x' + v.toString(16).toUpperCase().padStart(w / 4, '0');
    return {
      titolo: ADD ? 'Una somma, due letture, due flag' : 'Una differenza, due letture, quattro flag',
      scena: { w: 860, h: 318 },
      atti: ADD ? ['Gli addendi', 'Il risultato conservato', 'Senza segno', 'Con segno', 'I flag insieme'] : ['Gli operandi', 'Il risultato conservato', 'Senza segno', 'Con segno', 'Segno e zero', 'I flag insieme'],
      controlli: [
        { id: 'w', tipo: 'scelta', eti: 'Preparazione dei byte', opzioni: [[8, '8 bit'], [16, '16 bit con zeri'], ['segno', '16 bit con estensione del segno']], valore: 8 },
        { id: 'a', tipo: 'scelta', eti: ADD ? 'Primo addendo' : 'Minuendo', opzioni: scelteA.map((v) => [v, HX(v, 8)]), valore: predefiniti[0] },
        { id: 'b', tipo: 'scelta', eti: ADD ? 'Secondo addendo' : 'Sottraendo', opzioni: scelteB.map((v) => [v, HX(v, 8)]), valore: predefiniti[1] }
      ],
      previsione: {
        domanda: (scelta) => {
          const p = prepara(scelta);
          return 'Su ' + p.w + ' bit si calcola ' + HX(p.a, p.w) + ' ' + SEGNO + ' ' + HX(p.b, p.w) + '. Quali flag varranno 1 fra CF e OF?';
        },
        opzioni: () => [['00', 'Nessuno dei due'], ['10', 'Soltanto CF'], ['01', 'Soltanto OF'], ['11', 'CF e OF']]
      },
      confronto: (pred, esito, scelta) => {
        const p = prepara(scelta), c = conto(p), limite = 2 ** (p.w - 1);
        const motivo = ADD ? 'La somma senza segno vale ' + num(c.vero) + (c.cf ? ' e supera ' : ' e non supera ') + num(2 ** p.w - 1) + '.'
          : 'Senza segno ' + num(p.a) + (c.cf ? ' è minore di ' : ' è maggiore o uguale a ') + num(p.b) + '.';
        return (pred === esito ? 'Previsione corretta.' : 'La previsione era «' + NOMI[pred] + '».') + ' ' + motivo +
          ' CF vale ' + c.cf + '. Il risultato esatto con segno vale ' + num(c.sv) + (c.of ? ' ed esce dall’intervallo ' : ' e rientra nell’intervallo ') +
          'da ' + num(-limite) + ' a ' + num(limite - 1) + '. OF vale ' + c.of + '.';
      },
      costruisci(scelta) {
        const p = prepara(scelta);
        const el = SL.el, passi = [], w = p.w, c = conto(p), max = Math.pow(2, w) - 1, smin = -Math.pow(2, w - 1), smax = Math.pow(2, w - 1) - 1;
        const A = HX(p.a, w), B = HX(p.b, w), R = HX(c.r, w), COL = [230, 430, 630], RIGA = [28, 96, 164];
        const st = { fl: ADD ? { CF: null, OF: null } : { CF: null, OF: null, SF: null, ZF: null } };
        const quadro = (o) => {
          o = o || {};
          const els = [el.nota('h0', 230, 0, ADD ? 'PRIMO ADDENDO' : 'MINUENDO', 'mono'), el.nota('h1', 430, 0, ADD ? 'SECONDO ADDENDO' : 'SOTTRAENDO', 'mono'), el.nota('h2', 630, 0, 'RISULTATO IN ' + w + ' BIT', 'mono'),
            el.nota('r0', 40, 42, 'i bit, in esadecimale', 'mono'), el.nota('r1', 40, 110, 'letti senza segno', 'mono', o.riga === 1 ? 'att' : ''), el.nota('r2', 40, 178, 'letti con segno', 'mono', o.riga === 2 ? 'att' : '')];
          const cella = (id, col, riga, txt, vista, forte) => els.push(el.cella(id, COL[col], RIGA[riga], col === 2 ? 190 : 180, 52, vista ? txt : '·', !vista ? 'off' : forte === 'err' ? 'err' : forte ? 'att' : 'on', { piccola: true }));
          cella('a0', 0, 0, A, true); cella('b0', 1, 0, B, true); cella('c0', 2, 0, R, o.fase >= 2, o.fase === 2);
          cella('a1', 0, 1, num(p.a), o.fase >= 1, o.riga === 1 && o.fase === 1); cella('b1', 1, 1, num(p.b), o.fase >= 1, o.riga === 1 && o.fase === 1); cella('c1', 2, 1, num(c.r), o.fase >= 3, o.fase === 3 ? (c.cf ? 'err' : true) : false);
          cella('a2', 0, 2, num(c.sa), o.fase >= 1, false); cella('b2', 1, 2, num(c.sb), o.fase >= 1, false); cella('c2', 2, 2, num(c.sr), o.fase >= 4, o.fase === 4 ? (c.of ? 'err' : true) : false);
          els.push(el.box('op', 40, 240, 170, 62, 'operazione', (ADD ? 'A + B' : 'A − B') + ' su ' + w + ' bit', '', { cls: 'stretta' }));
          flag('f', st.fl, { x: 230, y: 240, passo: ADD ? 200 : 150, h: 62, att: o.flag || [] }).forEach((e) => els.push(e));
          return els;
        };
        const hud = () => [['Larghezza', w + ' bit', 'a'], ['CF · OF', (st.fl.CF == null ? '·' : st.fl.CF) + ' · ' + (st.fl.OF == null ? '·' : st.fl.OF)], ['Risultato', st.vis ? R : '·', 'c']];
        const P = (o, atto, titolo, testo, extra) => passi.push(Object.assign({ atto, titolo, testo, hud: hud(), els: quadro(o) }, extra));

        const come = w === 8 ? 'Si usano direttamente i due byte.' : scelta.w === 'segno'
          ? 'Per ogni byte si copia il bit 7 nelle otto posizioni aggiunte. Il valore con segno resta invariato.'
          : 'A ciascun byte si antepongono otto zeri. Il valore senza segno resta invariato.';
        const operazione = num(c.sa) + ' ' + SEGNO + ' ' + (c.sb < 0 ? '(' + num(c.sb) + ')' : num(c.sb));
        P({ fase: 0 }, 0, 'Gli operandi su ' + w + ' bit', come + ' Gli operandi di ' + (ADD ? 'ADD' : 'SUB') + ' sono ' + A + ' e ' + B + '.', { calc: A + ' ' + SEGNO + ' ' + B });
        P({ fase: 1, riga: 1 }, 0, 'Le due letture degli operandi', 'Senza segno si leggono ' + num(p.a) + ' e ' + num(p.b) + '. In complemento a due si leggono ' + num(c.sa) + ' e ' + num(c.sb) + (c.sa === p.a && c.sb === p.b ? '. Entrambi i bit di segno valgono 0.' : '. Dove il bit di segno vale 1 si sottrae ' + num(max + 1) + ' dal valore senza segno.'),
          { chiedi: ADD ? { d: 'Il massimo senza segno su ' + w + ' bit è ' + num(max) + '. La somma ' + num(p.a) + ' + ' + num(p.b) + ' produrrà un riporto uscente?', o: ['Sì', 'No'], g: c.cf ? 0 : 1, no: num(c.vero) + (c.cf ? ' supera ' : ' non supera ') + num(max) + '.' }
            : { d: 'Per sottrarre ' + num(p.b) + ' da ' + num(p.a) + ' servirà un prestito oltre il bit più significativo?', o: ['Sì', 'No'], g: c.cf ? 0 : 1, no: 'Senza segno ' + num(p.a) + (c.cf ? ' è minore di ' : ' è maggiore o uguale a ') + num(p.b) + '.' } });
        st.vis = true;
        P({ fase: 2 }, 1, 'Il risultato conservato', (ADD ? 'ADD' : 'SUB') + ' conserva i ' + w + ' bit più bassi del risultato, cioè ' + R + '. I passi successivi spiegano i flag prodotti dalla stessa istruzione.', { calc: A + ' ' + SEGNO + ' ' + B + ' → ' + R });
        st.fl.CF = c.cf;
        const senza = num(p.a) + ' ' + SEGNO + ' ' + num(p.b) + ' = ' + num(c.vero);
        const motivo = ADD ? (c.cf ? 'Il riporto supera il bit più significativo.' : 'La somma è rappresentabile su ' + w + ' bit.')
          : (c.cf ? 'La differenza è negativa e occorre un prestito oltre il bit più significativo.' : 'La differenza è maggiore o uguale a zero.');
        P({ fase: 3, riga: 1, flag: ['CF'] }, 2, 'La lettura senza segno e CF', 'Con gli operandi senza segno si ottiene ' + senza + '. ' + motivo + ' CF vale ' + c.cf + ' e i bit conservati rappresentano ' + num(c.r) + '.',
          { calc: senza + ' · CF = ' + c.cf, chiedi: { d: (ADD ? 'La somma ' : 'La differenza ') + operazione + ' rientra nell’intervallo con segno da ' + num(smin) + ' a ' + num(smax) + '?', o: ['Sì', 'No'], g: c.of ? 1 : 0, no: operazione + ' = ' + num(c.sv) + (c.of ? ', fuori dall’intervallo.' : ', entro i limiti indicati.') } });
        st.fl.OF = c.of;
        P({ fase: 4, riga: 2, flag: ['OF'] }, 3, 'La lettura con segno e OF', 'In complemento a due il calcolo esatto dà ' + operazione + ' = ' + num(c.sv) + '. ' + (c.of ? 'Il valore è fuori dall’intervallo da ' + num(smin) + ' a ' + num(smax) + '. Si legge ' + num(c.sr) + ' nei bit conservati. OF vale 1.' : 'Il risultato è rappresentabile su ' + w + ' bit. OF vale 0.'),
          { calc: operazione + ' = ' + num(c.sv) + ' · OF = ' + c.of });
        if (!ADD) {
          st.fl.SF = c.sf; st.fl.ZF = c.zf;
          P({ fase: 5, flag: ['SF', 'ZF'] }, 4, 'SF e ZF', 'Il bit ' + (w - 1) + ' di ' + R + ' vale ' + c.sf + ', quindi SF vale ' + c.sf + '. ' + (c.zf ? 'I due operandi sono uguali. Tutti i bit della differenza valgono 0 e ZF vale 1.' : 'Almeno un bit della differenza vale 1 e ZF vale 0.'),
            { calc: 'SF = ' + c.sf + ' · ZF = ' + c.zf, chiedi: { d: 'In complemento a due il primo operando è minore del secondo?', o: ['Sì', 'No'], g: c.sf !== c.of ? 0 : 1, no: 'SF vale ' + c.sf + ' e OF vale ' + c.of + '. Il primo operando è minore se i due flag sono diversi.' } });
        }
        P({ fase: 6 }, ADD ? 4 : 5, 'I flag insieme', 'Il registro contiene ' + R + '. ' + (c.cf && c.of ? 'Nessuna delle due letture dà il risultato esatto.' : c.cf ? 'Solo la lettura con segno dà il risultato esatto.' : c.of ? 'Solo la lettura senza segno dà il risultato esatto.' : 'Entrambe le letture danno il rispettivo risultato esatto.') +
          (ADD ? ' CF segnala il riporto e OF l’overflow con segno.' : ' Con segno ' + num(c.sa) + (c.sf !== c.of ? ' è minore di ' : c.zf ? ' è uguale a ' : ' è maggiore di ') + num(c.sb) + '.'),
          { calc: 'CF = ' + c.cf + ' · OF = ' + c.of + (ADD ? '' : ' · SF = ' + c.sf + ' · ZF = ' + c.zf) });
        return { passi, esito: '' + c.cf + c.of };
      }
    };
  };
  /* Disegno: una traccia di esecuzione. ist: testi delle righe; colonne: intestazioni; T: valori riga per riga
     (null = ignoto); riga: ultima riga compilata; leggi: colonne lette, nella riga precedente; scrive: colonna scritta. */
  const traccia = (o) => {
    const passo = o.passo || 54, wI = o.wI || 260, wc = o.wc || 116, x0 = 40 + wI + 30, gap = wc + 12;
    const els = [SL.el.nota('th', 40, 0, 'ISTRUZIONE', 'mono')];
    o.colonne.forEach((n, j) => els.push(SL.el.nota('th' + j, x0 + j * gap, 0, n, 'mono', j === o.evid ? 'att' : '')));
    // Una riga di T uguale a null è un’istruzione saltata: resta spenta, con un trattino nelle caselle.
    o.ist.forEach((t, k) => els.push(SL.el.box('ti' + k, 40, 30 + k * passo, wI, passo - 8, null, t, o.T[k] === null && k <= o.riga ? 'off' : k === o.riga ? 'att' : k < o.riga ? 'on' : '', { cls: 'stretta' })));
    o.T.forEach((r, k) => (r || o.colonne.map(() => '−')).forEach((v, j) => {
      const vista = k <= o.riga && r !== null;
      els.push(SL.el.cella('tc' + k + '_' + j, x0 + j * gap, 30 + k * passo, wc, passo - 8, r === null && k <= o.riga ? '−' : !vista ? '·' : v == null ? '?' : (typeof v === 'number' ? num(v) : String(v)),
        !vista || v == null ? 'off' : (o.leggi || []).includes(j) && k === o.riga - 1 ? 'att' : k === o.riga && j === o.scrive ? 'att' : 'on', { piccola: true }));
    }));
    return els;
  };
  return { u64, esa, esa2, byteDi, larghezza, scrivi, leggi, registro, bit, fila, pila, listato, flag, bin8, conSegno, somma, differenza, num, labFlag, traccia };
})();

/* Strumenti comuni alle unità sulla CPU del caso di studio (capitoli 3.3–3.6), come nella dispensa:
   otto mnemonici e undici forme, con la destinazione per prima, e il solo flag ZF.
   Un'istruzione è { n, a: registro rA, b: registro rB, c: costante }. I nomi n sono:
   'halt', 'nop', 'rr' (mov rA, rB), 'ir' (mov rB, V), 'mr' (mov rA, D(rB)), 'rm' (mov D(rB), rA),
   'add', 'sub', 'and', 'or' (OP rA, rB, con il risultato in rA) e 'je' (je Dest). */
SL.isa = (() => {
  const REG = ['rax', 'rcx', 'rdx', 'rbx', 'rsp', 'rbp', 'rsi', 'rdi', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14'];
  const OP = { add: 0, sub: 1, and: 2, or: 3 };
  const ICODE = { halt: 0, nop: 1, rr: 2, ir: 3, mr: 4, rm: 5, op: 6, je: 7 };
  // La dispensa lascia generico il codice di funzione di je («7 fn»): si adotta 3, il codice della condizione «uguale» in Y86-64.
  const FN_JE = 3;
  const FORMA = { halt: 'halt', nop: 'nop', rr: 'mov rA, rB', ir: 'mov rB, V', mr: 'mov rA, D(rB)', rm: 'mov D(rB), rA', add: 'add rA, rB', sub: 'sub rA, rB', and: 'and rA, rB', or: 'or rA, rB', je: 'je Dest' };
  const classe = (n) => (Object.hasOwn(OP, n) ? 'op' : n);
  const conRegistri = (n) => ['rr', 'ir', 'mr', 'rm', 'op'].includes(classe(n));
  const conCostante = (n) => ['ir', 'mr', 'rm', 'je'].includes(classe(n));
  const lung = (n) => 1 + (conRegistri(n) ? 1 : 0) + (conCostante(n) ? 8 : 0);
  const esa2 = (v) => v.toString(16).toUpperCase().padStart(2, '0');
  const esa = (v) => (v < 0 ? '−0x' + (-v).toString(16).toUpperCase() : '0x' + v.toString(16).toUpperCase());
  const num = (v) => (v < 0 ? '−' + (-v) : String(v));
  // Passare un BigInt per le parole che Number non può rappresentare esattamente.
  const intero = v => {
    if (typeof v === 'number' && !Number.isSafeInteger(v)) throw new RangeError('Per questo valore occorre BigInt');
    return BigInt(v);
  };
  const esatto = x => Number.isSafeInteger(Number(x)) ? Number(x) : x;
  const indirizzo = x => esatto(BigInt.asUintN(64, intero(x)));
  const le8 = v => {
    let x = BigInt.asUintN(64, intero(v));
    return Array.from({ length: 8 }, () => { const b = Number(x & 255n); x >>= 8n; return b; });
  };
  const idReg = r => (r == null ? 15 : REG.indexOf(r));
  const registro = r => {
    const id = idReg(r);
    if (id < 0 || id >= 15) throw new RangeError('Registro richiesto da questa forma');
    return id;
  };
  const byteIst = (i) => {
    if (!Object.hasOwn(FORMA, i.n)) throw new RangeError('Istruzione sconosciuta');
    const c = classe(i.n), b = [(ICODE[c] << 4) | (c === 'op' ? OP[i.n] : c === 'je' ? FN_JE : 0)];
    if (conRegistri(i.n)) b.push(((c === 'ir' ? 15 : registro(i.a)) << 4) | registro(i.b));
    if (conCostante(i.n)) le8(i.c).forEach((x) => b.push(x));
    return b;
  };
  // Decodifica stretta delle undici forme della dispensa (pp. 269, 281, 286).
  // La finestra comincia al PC. I byte oltre la lunghezza non fanno parte dell’istruzione.
  const perCodice = new Map(Object.keys(FORMA).map(n => [
    (ICODE[classe(n)] << 4) | (n === 'je' ? FN_JE : OP[n] ?? 0), n
  ]));
  const decodifica = bytes => {
    const primo = bytes[0], n = perCodice.get(primo);
    if (!bytes.length) return { stato: 'SADR', causa: 'prelievo' };
    if (!n) return { stato: 'SINS', causa: primo >>> 4 > 7 ? 'icode' : 'ifun' };
    const lunghezza = lung(n), i = { n };
    if (bytes.length < lunghezza) return { stato: 'SADR', causa: 'prelievo' };
    let k = 1;
    if (conRegistri(n)) {
      const r = bytes[k++], a = r >>> 4, b = r & 15;
      if ((n === 'ir' ? a !== 15 : a === 15) || b === 15) return { stato: 'SINS', causa: 'registri' };
      if (n !== 'ir') i.a = REG[a];
      i.b = REG[b];
    }
    if (conCostante(n)) {
      let x = 0n;
      for (let j = k + 7; j >= k; j--) x = (x << 8n) | BigInt(bytes[j]);
      i.c = esatto(n === 'je' ? x : BigInt.asIntN(64, x));
    }
    return { stato: n === 'halt' ? 'SHLT' : 'SAOK', i, lunghezza, icode: primo >>> 4, ifun: primo & 15 };
  };
  // Testo dell'istruzione. La costante di mov rB, V è scritta in decimale, salvo i.hex; lo spostamento in decimale.
  const testo = (i) => {
    const c = classe(i.n), V = i.hex ? esa(i.c).replace('−', '-') : String(i.c), D = String(i.c || 0);
    return c === 'rr' ? 'mov ' + i.a + ', ' + i.b : c === 'ir' ? 'mov ' + i.b + ', ' + V : c === 'mr' ? 'mov ' + i.a + ', ' + D + '(' + i.b + ')'
      : c === 'rm' ? 'mov ' + D + '(' + i.b + '), ' + i.a : c === 'op' ? i.n + ' ' + i.a + ', ' + i.b : c === 'je' ? 'je ' + (i.et || esa(i.c)) : i.n;
  };
  const mnemonico = (n) => (['rr', 'ir', 'mr', 'rm'].includes(n) ? 'mov' : n);
  // Risultato in complemento a due. Si conserva BigInt oltre l’intervallo sicuro di Number.
  const alu = (n, x, y) => {
    const X = intero(x), Y = intero(y);
    return esatto(BigInt.asIntN(64, n === 'sub' ? X - Y : n === 'and' ? X & Y : n === 'or' ? X | Y : X + Y));
  };
  /* I valori delle sei fasi di un'istruzione, secondo le tabelle della dispensa.
     s: { R: { registro: valore }, M: { indirizzo: valore di 8 byte }, zf, pc }. I dati sono parole a indirizzi distinti, senza sovrapposizioni. Lo stato s non viene modificato. */
  const fasi = (i, s) => {
    const c = classe(i.n), R = (r) => (r == null ? undefined : s.R[r] || 0), f = { icode: ICODE[c], ifun: c === 'op' ? OP[i.n] : c === 'je' ? FN_JE : 0, valP: indirizzo(intero(s.pc) + BigInt(lung(i.n))) };
    f.rA = conRegistri(i.n) ? (c === 'ir' ? null : i.a) : null; f.rB = conRegistri(i.n) ? i.b : null; f.valC = conCostante(i.n) ? i.c : null;
    f.srcA = c === 'op' || c === 'rm' ? i.a : null; f.srcB = ['rr', 'mr', 'rm', 'op'].includes(c) ? i.b : null;
    f.valA = R(f.srcA); f.valB = R(f.srcB);
    f.aluA = c === 'op' ? f.valA : c === 'rr' ? 0 : ['ir', 'mr', 'rm'].includes(c) ? f.valC : null;
    f.aluB = c === 'op' || c === 'rr' || c === 'mr' || c === 'rm' ? f.valB : c === 'ir' ? 0 : null;
    f.aluFun = c === 'op' ? i.n : f.aluA == null ? null : 'add';
    f.valE = f.aluFun ? alu(f.aluFun, f.aluA, f.aluB) : null;
    if (c === 'mr' || c === 'rm') f.valE = indirizzo(f.valE);
    f.zf = c === 'op' ? (f.valE === 0 ? 1 : 0) : s.zf;
    f.cnd = c === 'je' ? s.zf : null;
    f.mem = c === 'mr' ? 'leggi' : c === 'rm' ? 'scrivi' : null;
    f.valM = c === 'mr' ? s.M[f.valE] || 0 : null;
    f.dstE = c === 'op' || c === 'rr' ? i.a : c === 'ir' ? i.b : null; f.dstM = c === 'mr' ? i.a : null;
    f.pcNuovo = c === 'je' && f.cnd ? indirizzo(i.c) : c === 'halt' ? s.pc : f.valP;
    f.codiceStato = c === 'halt' ? 'SHLT' : 'SAOK';
    return f;
  };
  // Lo stato dopo l'istruzione: una copia di s con registri, memoria, ZF e PC aggiornati.
  const esegui = (i, s) => {
    const f = fasi(i, s), R = Object.assign({}, s.R), M = Object.assign({}, s.M);
    if (f.dstE) R[f.dstE] = f.valE; if (f.dstM) R[f.dstM] = f.valM; if (f.mem === 'scrivi') M[f.valE] = f.valA;
    return { R, M, zf: f.zf, pc: f.pcNuovo, f };
  };
  // Registri letti in Decode e registri scritti in Write back: servono al conteggio delle dipendenze.
  const letti = (i) => { const f = fasi(i, { R: {}, M: {}, zf: 0, pc: 0 }); return [f.srcA, f.srcB].filter((r) => r != null).filter((r, k, a) => a.indexOf(r) === k); };
  const scritti = (i) => { const f = fasi(i, { R: {}, M: {}, zf: 0, pc: 0 }); return [f.dstE, f.dstM].filter((r) => r != null); };
  return { REG, OP, ICODE, FN_JE, FORMA, classe, conRegistri, conCostante, lung, esa2, esa, num, le8, idReg, byteIst, decodifica, testo, mnemonico, alu, fasi, esegui, letti, scritti };
})();

/* Diagramma di una pipeline: una riga per istruzione, una colonna per ciclo.
   righe: [{ n: 'I1', da: 1, s: ['F', 'D', 'E', 'M', 'W'], err: [cicli da segnare] }], dove s[j] è lo stadio occupato nel ciclo da + j.
   o: { x, y, passo, py, h, cicli, fino: ultimo ciclo mostrato, evid: ciclo in evidenza }. */
SL.pipe = (() => {
  const stadioIn = (r, c) => { const j = c - r.da; return j >= 0 && j < r.s.length ? r.s[j] : null; };
  const diagramma = (pre, righe, o) => {
    const x = o.x == null ? 150 : o.x, passo = o.passo || 60, h = o.h || 28, py = o.py || 34, els = [];
    for (let c = 1; c <= o.cicli; c++) els.push(SL.el.nota(pre + 'c' + c, x + (c - 1) * passo + passo / 2 - (c > 9 ? 12 : 7), o.y, String(c), 'mono minuta', c === o.evid ? 'att' : ''));
    righe.forEach((r, k) => {
      els.push(SL.el.nota(pre + 'n' + k, o.xn == null ? 20 : o.xn, o.y + 28 + k * py, r.n, 'mono minuta', r.st || ''));
      for (let c = 1; c <= o.cicli; c++) {
        const s = stadioIn(r, c), vista = o.fino == null || c <= o.fino;
        if (s) els.push(SL.el.cella(pre + k + '_' + c, x + (c - 1) * passo, o.y + 24 + k * py, passo - 6, h, vista ? s : '·', !vista ? 'off' : s === '○' ? 'zero' : (r.err || []).includes(c) ? 'err' : c === o.evid ? 'att' : 'on', { piccola: true, cls: 'minuta' }));
      }
    });
    return els;
  };
  // La fila dei cinque stadi con i loro occupanti. occ: cinque testi (vuoto se manca); o: { x, y, w, h, gap, st: [stati], et: [etichette] }
  const NOMI = ['F', 'D', 'E', 'M', 'W'];
  const stadi = (pre, occ, o) => {
    const w = o.w || 158, gap = o.gap == null ? 8 : o.gap, h = o.h || 74;
    return NOMI.map((s, j) => SL.el.box(pre + j, o.x + j * (w + gap), o.y, w, h, (o.et && o.et[j]) || 'stadio ' + s, occ[j] || 'vuoto', (o.st && o.st[j]) || (occ[j] ? 'on' : 'off'), { cls: 'stretta' }));
  };
  return { stadioIn, diagramma, stadi, NOMI };
})();

/* Strumenti del Modulo IV: eventi che deviano il flusso di controllo, e la scena comune alle unità 4.1.1 e 4.1.2. */
SL.kern = (() => {
  const H = (v) => '0x' + v.toString(16).toUpperCase();
  // ripresa: 'seguente' = dall'istruzione successiva · 'stessa' = l'istruzione viene ripetuta · 'nessuna' = ripresa non garantita
  const EVENTI = {
    irq: { nome: 'interrupt del timer', classe: 'interrupt', ripresa: 'seguente', lung: 4, ist: 'add rax, 8' },
    pf: { nome: 'pagina assente', classe: 'fault', ripresa: 'stessa', lung: 4, ist: 'mov rax, [rdi+8]' },
    bp: { nome: 'breakpoint', classe: 'trap', ripresa: 'seguente', lung: 1, ist: 'int3' },
    abort: { nome: 'guasto grave', classe: 'abort', ripresa: 'nessuna', lung: 4, ist: 'add rax, 8' }
  };
  const ripresa = (ev, pc) => { const e = EVENTI[ev]; return e.ripresa === 'nessuna' ? 'nessuna' : pc + (e.ripresa === 'seguente' ? e.lung : 0); };
  /* Scena: tre istruzioni in fila, il gestore sotto, l'indirizzo salvato e la ripresa.
     fase: 0 il programma avanza · 1 l'evento · 2 l'indirizzo salvato · 3 il gestore lavora · 4 la ripresa.
     o: { x, y, w (larghezza di una istruzione), gap, h, classe: true per mostrare la classe dell'evento } */
  const flusso = (pre, ev, pc, f, o) => {
    const el = SL.el, e = EVENTI[ev], r = ripresa(ev, pc), valido = r !== 'nessuna', w = o.w, gap = o.gap, h = o.h, x = o.x, y = o.y, y2 = y + h + 32, els = [];
    const ind = [pc - 4, pc, pc + e.lung], testi = ['add rbx, 8', e.ist, 'add rax, 1'];
    ind.forEach((a, k) => els.push(el.box(pre + 'i' + k, x + k * (w + gap), y, w, h, 'indirizzo ' + H(a), testi[k], k === 0 ? 'on' : k === 1 ? (f === 0 ? 'att' : f >= 1 && f <= 3 ? (e.ripresa === 'stessa' || e.ripresa === 'nessuna' ? 'err' : 'on') : r === a ? 'att' : e.ripresa === 'nessuna' ? 'err' : 'on') : f >= 4 && r === a ? 'att' : '', { cls: 'stretta' })));
    els.push(el.box(pre + 'e', x, y2, w, h, 'evento', f >= 1 ? e.nome : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }));
    els.push(el.box(pre + 'g', x + w + gap, y2, w, h, 'gestore del kernel', f === 3 ? 'al lavoro' : f > 3 ? (valido ? 'ritorno' : 'nessun ritorno') : 'in attesa', f === 3 ? 'att' : f > 3 ? 'on' : '', { cls: 'stretta' }));
    els.push(el.box(pre + 's', x + 2 * (w + gap), y2, w, h, 'indirizzo salvato', f >= 2 ? (valido ? H(r) : 'non affidabile') : '·', f === 2 ? (valido ? 'att' : 'err') : f > 2 ? (r ? 'on' : 'err') : '', { cls: 'stretta' }));
    els.push(el.linea(pre + 'l1', x + w + gap + w / 2, y + h, x + w + gap + w / 2, y2, f === 3 ? 'att' : f > 3 ? 'on' : ''));
    if (o.classe) els.push(el.box(pre + 'c', x, y2 + h + 20, w, h, 'classe dell’evento', f >= 1 ? e.classe : '·', f === 1 ? 'att' : f > 1 ? 'on' : '', { cls: 'stretta' }));
    els.push(el.box(pre + 'r', x + (o.classe ? w + gap : 0), y2 + h + 20, o.classe ? 2 * w + gap : 3 * w + 2 * gap, h, 'alla ripresa', f >= 4 ? (valido ? 'RIP = ' + H(r) + (e.ripresa === 'stessa' ? ' · l’istruzione viene ripetuta' : ' · si prosegue con la seguente') : 'ripresa non garantita') : '·', f >= 4 ? (valido ? 'att' : 'err') : '', { cls: 'stretta' }));
    return els;
  };
  return { H, EVENTI, ripresa, flusso };
})();
