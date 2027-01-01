#!/usr/bin/env node
'use strict';
// node sl/strumenti/controlli_transizioni.js
// Esegue i gestori delle fasi 4 e 5 con un DOM minimo. Per tastiera, focus e
// descrizione delle scene occorre anche un controllo nel browser.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const contesto = vm.createContext({
  window: { addEventListener() {}, scrollTo() {} },
  document: { addEventListener() {}, getElementById() { return null; } },
  console
});
function carica(nome) {
  const file = path.resolve(__dirname, '..', nome + '.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), contesto, { filename: file });
}
carica('js/nucleo');
const SL = contesto.SL = contesto.window.SL;
['js/scena', 'dati/corso', 'dati/glossario', 'dati/telemetria', 'dati/macchina',
 'js/laboratorio', 'js/unita', 'js/prova'].forEach(carica);
SL.unitaInOrdine.forEach(({ id }) => carica('unita/' + id));
SL.scena = () => ({ mostra() {}, smonta() {} });
if (SL.scorrevole) SL.scorrevole = () => () => {};

class Nodo {
  constructor() {
    this.figli = new Map();
    this.eventi = new Map();
    this.innerHTML = '';
    this.classList = { toggle() {} };
    this.style = {};
  }
  addEventListener(tipo, f) { this.eventi.set(tipo, f); }
  emetti(tipo, dati) { this.eventi.get(tipo)(dati); }
  querySelector(sel) {
    if (!this.figli.has(sel)) this.figli.set(sel, new Nodo());
    return this.figli.get(sel);
  }
  querySelectorAll(sel) {
    if (!['[data-k]', '[data-es]'].includes(sel)) return [];
    const campo = sel.slice(6, -1);
    const re = new RegExp('data-' + campo + '="([0-9]+)"', 'g');
    return Array.from(this.innerHTML.matchAll(re), (m) => {
      const nodo = this.querySelector(campo + m[1]);
      nodo.dataset = { [campo]: m[1] };
      return nodo;
    });
  }
  zona(k) { return this.querySelector('[data-r="' + k + '"]'); }
}

const valore = (x) => Array.isArray(x) ? x[0] : x;
function cambia(lab, dataset) {
  lab.zona('comandi').emetti('click', { target: { closest: () => ({ dataset }) } });
}
function termina(lab) {
  const barra = lab.zona('barra');
  barra.emetti('input', { target: { value: barra.max } });
  assert.match(lab.zona('esito').innerHTML, /Previsione ed esito/);
}
async function verifica(id) {
  let smonta;
  async function apri(fase) {
    if (smonta) smonta();
    const pagina = new Nodo();
    smonta = SL.viste.u(pagina, { a: id, b: String(fase) });
    await new Promise((ok) => setImmediate(ok));
    assert.match(pagina.innerHTML, /id="fasi"/, 'Fase ' + fase + ' non disponibile in ' + id);
    return pagina;
  }
  const lab = (await apri(4)).zona('lab');
  const prevedi = () => lab.zona('prev').querySelector('k0').emetti('click');
  prevedi();
  termina(lab);
  const c = SL.unita[id].lab.controlli[0];
  const dati = { c: c.id };
  if (c.tipo === 'num') dati.d = c.valore === c.max ? '-1' : '1';
  else {
    const altro = c.opzioni.map(valore).find((v) => v !== c.valore);
    assert.ok(altro != null, id);
    dati.s = String(altro);
  }
  cambia(lab, dati);
  assert.equal(lab.zona('prev').hidden, false, id);
  prevedi();
  const prima = (await apri(5)).innerHTML;
  assert.doesNotMatch(prima, /Previsione ed esito/, 'Confronto prematuro in ' + id);
  assert.match(prima, /data-es="0"/, 'Mancano gli esercizi in ' + id);
  termina((await apri(4)).zona('lab'));
  assert.match((await apri(5)).innerHTML, /Previsione ed esito/, 'Confronto mancante in ' + id);
  smonta();
}

async function guidato(id, c, conDomanda, senzaDomanda) {
  const pagina = new Nodo();
  const smonta = SL.viste.u(pagina, { a: id, b: '4' });
  await new Promise((ok) => setImmediate(ok));
  const lab = pagina.zona('lab');
  for (const [s, attesa] of [[senzaDomanda, false], [conDomanda, true], [senzaDomanda, false]]) {
    cambia(lab, { c, s });
    assert.equal(lab.zona('modi').hidden, !attesa, 'Modo guidato in ' + id + ' con ' + s);
    const def = SL.unita[id].lab;
    const traccia = def.costruisci({ ...SL.parametriIniziali(def), [c]: s });
    assert.equal(traccia.passi.slice(0, -1).some((p) => !!p.chiedi), attesa, id);
    assert.ok(!traccia.passi.at(-1).chiedi, 'Domanda sul passo finale in ' + id);
  }
  smonta();
}

function verificaRisposte(x, giuste, errate) {
  const radice = new Nodo();
  SL.esercizio(radice, x, 1, []);
  const corpo = radice.zona('corpo');
  const verifica = (valore, ok) => {
    corpo.querySelector('input').value = valore;
    corpo.querySelector('[data-b="verifica"]').emetti('click');
    assert.match(corpo.zona('esito').innerHTML, ok ? /CORRETTO/ : /DA RIVEDERE/, valore);
  };
  errate.forEach((v) => verifica(v, false));
  giuste.forEach((v) => verifica(v, true));
}

function verificaPercorso(x) {
  const risposta = x.giuste[0];
  verificaRisposte(x, [' ' + risposta + ' '], [
    risposta.toUpperCase(), risposta.replace('/home', '/ho me'), risposta.replace('.', ',')
  ]);
}

function verificaCapitolo11() {
  const lab = (n, p) => SL.unita['1.1.' + n].lab.costruisci(p);
  const riga = lab(1, { parola: 'Aè', dest: 'file' });
  assert.equal(riga.esito, 4);
  const valori = riga.passi.at(-1).els.filter((e) => e.t === 'cella' && e.txt);
  assert.deepEqual(Array.from(valori, (e) => Number(e.txt)), [65, 195, 168, 10]);
  assert.equal(lab(2, { s: 4, q: 3 }).esito, 111);
  assert.equal(lab(3, { caso: 'manca' }).esito, 'hello.o');
  const ricerca = lab(4, { da: '/home/bruno', via: 'dati/voti.txt' });
  assert.equal(ricerca.esito, 'nessun file');
  const stato = (id) => ricerca.passi.at(-1).els.find((e) => e.id === id).st;
  assert.equal(stato('p0'), 'err');
  assert.equal(stato('p1'), '');
  assert.equal(lab(5, { cod: 1 }).esito, 702);
  for (const [cmd, apertura, totale] of [['s', 0, 1], ['a', 2, 4], ['t', 2, 2]]) {
    const file = lab(6, { cmd, n: 2, k: 2 });
    assert.equal(file.passi[3].hud[0][1], apertura);
    assert.equal(file.esito, totale);
  }
  carica('prove/1.1');
  verificaPercorso(SL.unita['1.1.4'].bilancio.esercizi[0]);
  const domanda = SL.componiProva('1.1', 27).find((q) => q.u === '1.1.4');
  verificaPercorso(domanda);
}

function verificaCapitolo12() {
  const lab = (n, p) => SL.unita['1.2.' + n].lab.costruisci(p);
  const elemento = (passo, id) => passo.els.find((e) => e.id === id);
  const soglie = lab(1, { caso: 'soglie' });
  assert.equal(soglie.esito, 2);
  assert.equal([0, 1, 2, 3].map((k) => elemento(soglie.passi.at(-1), 'r' + k).txt).join(''), '10??');

  const controllo = SL.unita['1.2.2'].lab.controlli[0];
  assert.equal(controllo.min, 0);
  assert.equal(controllo.max, 255);
  for (let n = 0; n <= 255; n++) {
    const { passi, esito } = lab(2, { n });
    const fine = passi.at(-1);
    const bit = n.toString(2).padStart(8, '0');
    assert.equal(Array.from({ length: 8 }, (_, k) => elemento(fine, 'c' + k).txt).join(''), bit);
    assert.equal(esito, bit.split('1').length - 1);
    assert.equal(elemento(fine, 'h1').txt + elemento(fine, 'h2').txt, n.toString(16).padStart(2, '0').toUpperCase());
    for (const passo of passi) assert.ok(Number.isFinite(elemento(passo, 'res').v));
  }

  for (const conv of ['little', 'big']) {
    const simmetrico = lab(3, { conv, num: '12ABAB12' });
    assert.match(simmetrico.passi.at(-1).calc, /→ 0x12ABAB12$/);
    const ordinario = lab(3, { conv, num: '0000012C' });
    assert.equal(ordinario.esito, conv === 'little' ? '2C' : '00');
    assert.match(ordinario.passi.at(-2).calc, /→ 0x0000012C$/);
    assert.match(ordinario.passi.at(-1).calc, /→ 0x2C010000$/);
  }
  const ascii = lab(4, { testo: 'A0 b' });
  assert.equal(ascii.esito, 48);
  if (SL.descrivi) {
    for (const passo of ascii.passi) {
      const descrizione = SL.descrivi(passo.els);
      for (const nome of ['Esadecimale', 'Decimale', 'Carattere ASCII']) {
        assert.ok(descrizione.includes('<th scope="row">' + nome + '</th>'), nome);
      }
    }
  }
  verificaRisposte(SL.unita['1.2.3'].bilancio.esercizi[0], ['0C', '0x0c'], ['C', '0xC', 'C0']);
  verificaRisposte(SL.unita['1.2.4'].bilancio.esercizi[0], ['Hi!'], ['hi!', 'HI!', 'H i!', 'Hi']);
}

function verificaCapitolo13() {
  const lab = (n, p) => SL.unita['1.3.' + n].lab.costruisci(p);
  const elemento = (passo, id) => passo.els.find((e) => e.id === id);
  assert.equal(lab(1, { x: 0, y: 0, c: 0 }).esito, 0);
  assert.equal(lab(1, { x: 3, y: 2, c: 2 }).esito, 35);
  for (const [ch, car] of [['A', 'A'], ['è', 'è'], ['€', '€'], ['f', '😀']]) {
    const { passi, esito } = lab(2, { ch });
    const dati = Buffer.from(car, 'utf8');
    assert.equal(esito, [0, 7, 11, 16, 21][dati.length]);
    for (const [i, byte] of dati.entries()) assert.equal(Number(elemento(passi[0], 'h' + i).txt), byte);
  }
  assert.equal(lab(3, { f: 48000, c: 2, b: 24, s: 8 }).esito, 2304000);
  for (let L = 0; L <= 6; L++) for (let R = 0; R <= 6; R++) {
    const { passi, esito } = lab(4, { L, R });
    assert.equal(esito, L <= R ? 2 + L : 2);
    for (const passo of passi) {
      const pos = passo.hud[0][1];
      assert.equal(elemento(passo, 'cu').x, 40 + pos * 90);
      if (pos >= 2) assert.equal(Number(elemento(passo, 'b2').txt), R + 2 - pos);
      if (SL.descrivi) assert.ok(SL.descrivi(passo.els).includes('Cursore in posizione ' + pos));
    }
  }
  for (const r of ['txt', 'le', 'be']) assert.equal(lab(5, { o: 5, r }).esito, 'non leggibile');
  const testo = lab(5, { o: 4, r: 'txt' });
  assert.equal(testo.esito, '[SOH][NUL]');
  if (SL.descrivi) assert.ok(SL.descrivi(testo.passi.at(-1).els).includes(testo.esito));
  const prova = lab(5, { o: 2, r: 'le' });
  assert.equal(elemento(prova.passi.at(-2), 'va').txt, '13330');
  assert.equal(elemento(prova.passi.at(-1), 'va').txt, '4660');
}

function verificaCapitolo14() {
  const lab = (n, p) => SL.unita['1.4.' + n].lab.costruisci(p);
  const elemento = (passo, id) => passo.els.find((e) => e.id === id);
  for (let n = -128; n < 0; n++) {
    const { passi, esito } = lab(1, { n });
    assert.equal(esito, 256 + n);
    for (const passo of passi.slice(1)) {
      const bits = Array.from({ length: 8 }, (_, j) => elemento(passo, 'b' + j).txt).join('');
      const byte = Buffer.from([parseInt(bits, 2)]);
      assert.equal(Number(elemento(passo, 'q2').txt), byte.readUInt8());
      assert.equal(Number(elemento(passo, 'q3').txt.replace('−', '-')), byte.readInt8());
    }
  }
  const minimo = lab(1, { n: -128 });
  assert.equal(minimo.passi[2].hud[1][1], 0);
  assert.match(minimo.passi[2].testo, /zero/);
  const controlli = SL.unita['1.4.2'].lab.controlli;
  const valori = (id) => controlli.find((c) => c.id === id).opzioni.map(([v]) => v);
  for (const op of valori('op')) for (const a of valori('a')) for (const b of valori('b')) {
    const { passi } = lab(2, { op, a, b });
    const fine = passi.at(-1), sub = op === 'sub';
    const byte = (sub ? a - b : a + b) & 255;
    const riporto = sub ? a >= b : a + b >= 256;
    const segniDiversi = (a ^ b) >= 128;
    const overflow = (sub === segniDiversi) && ((a ^ byte) >= 128);
    assert.equal(fine.hud[2][1], byte.toString(2).padStart(8, '0'));
    assert.equal(elemento(fine, 'f1').txt, riporto ? 'sì' : 'no');
    assert.equal(elemento(fine, 'f2').txt, overflow ? 'sì' : 'no');
  }
  const convertito = lab(3, { a: -1, b: 1 });
  assert.equal(convertito.esito, 'falso');
  for (const passo of convertito.passi) {
    const valore = elemento(passo, 'ta');
    if (valore.et.startsWith('unsigned')) assert.equal(valore.txt.replace(/\s/g, ''), '4294967295');
  }
  assert.equal(lab(3, { a: 5, b: 5 }).esito, 'falso');
  for (const [a, b, atteso] of [[40, 0, 0], [17, 15, 255], [16, 16, 'rifiutato'], [40, 20, 'rifiutato']]) {
    const { passi, esito } = lab(4, { a, b });
    assert.equal(esito, atteso);
    if (!b) assert.ok(passi.every((p) => elemento(p, 'li').txt === '·'));
    if (atteso === 'rifiutato') assert.equal(elemento(passi.at(-1), 'de').txt, 'invariato');
  }
  carica('prove/1.4');
  const domanda = SL.componiProva('1.4', 27)[1];
  const bin = domanda.giuste[0];
  verificaRisposte(domanda, [bin, '0b' + bin], ['0x' + parseInt(bin, 2).toString(16)]);
}

function verificaCapitolo15() {
  const lab = (n, p) => SL.unita['1.5.' + n].lab.costruisci(p);
  const elemento = (passo, id) => passo.els.find((e) => e.id === id);
  const tabelle = { AND: '0001', OR: '0111', XOR: '0110', NAND: '1110', NOR: '1000', NOT: '10' };
  for (const [g1, attesa] of Object.entries(tabelle)) {
    const { passi, esito } = lab(1, { g1, g2: 'no' });
    const uscite = passi.filter((s) => s.atto === 1 && s.titolo.includes('uscita'));
    assert.equal(uscite.map((s) => elemento(s, 'y').txt).join(''), attesa);
    assert.equal(esito, attesa.split('1').length - 1);
    if (g1 === 'NOT') assert.ok(passi.every((s) => !elemento(s, 'ib')));
  }
  const parita = lab(1, { g1: 'XOR', g2: 'XOR' });
  assert.equal(parita.esito, 4);
  assert.equal(elemento(parita.passi.at(-2), 'y').txt, '1');

  const funzioni = { diversi: '0110', almeno: '0111', uguali: '1001', soloA: '0010', mai: '1110', zero: '0000', uno: '1111' };
  for (const [f, attesa] of Object.entries(funzioni)) {
    const { passi } = lab(2, { f });
    const collaudo = passi.filter((s) => s.atto === 3);
    assert.equal(collaudo.map((s) => elemento(s, 'or').txt.slice(-1)).join(''), attesa);
    assert.ok(collaudo.every((s) => s.esito[1] === 'si'));
  }
  assert.equal(lab(2, { f: 'mai' }).esito, 4);
  assert.equal(lab(3, { x: 165, m: 15, op: 'clr' }).esito, '0xA0');
  assert.equal(lab(3, { x: 165, m: 255, op: 'xor' }).esito, '0x5A');
  assert.equal(lab(3, { x: 165, m: 0, op: 'and' }).esito, '0x00');
  for (let d1 = 1; d1 <= 4; d1++) for (let d2 = 1; d2 <= 6; d2++) {
    const { passi, esito } = lab(4, { d1, d2 });
    const zeri = passi.at(-1).els.filter((e) => e.id.startsWith('Y') && e.txt === '0');
    assert.equal(zeri.length, esito);
    assert.equal(esito, d2 > d1 ? d2 - d1 : 0);
  }
  for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) {
    const { passi, esito } = lab(5, { a, b });
    const fine = passi.at(-1);
    const bits = ['u3', 's3', 's2', 's1', 's0'].map((id) => elemento(fine, id).txt).join('');
    assert.equal(parseInt(bits, 2), a + b);
    const riporti = [2, 4, 8, 16].filter((m) => a % m + b % m >= m);
    assert.equal(esito, riporti.length);
    if (SL.descrivi) assert.match(SL.descrivi(fine.els), /Colonna 3\..*Riporto uscente [01]/);
  }
  for (const [s, m, tutti, uno] of [[5, 7, false, true], [5, 0, true, false], [15, 15, true, true], [0, 15, false, false]]) {
    for (const [q, invio] of Object.entries({ tutti, uno })) {
      assert.equal(lab(6, { s, m, q }).esito, invio ? 'parte' : 'attende');
    }
  }
  verificaRisposte(SL.unita['1.5.3'].bilancio.esercizi[0], ['05', '0x05', '05h'], ['5', '0x5']);
  verificaRisposte(SL.unita['1.5.6'].bilancio.esercizi[0], ['02', '0x02', '02h'], ['2', '0x2']);
}

function verificaCapitolo16() {
  const lab = (n, p) => SL.unita['1.6.' + n].lab.costruisci(p);
  const elemento = (passo, id) => passo.els.find((e) => e.id === id);
  const compatto = (t) => t.replace(/\s/g, '');
  assert.equal(lab(1, { f: '1/256' }).esito, 8);
  assert.equal(lab(1, { f: '1/512' }).esito, 9);
  const decimo = lab(1, { f: '1/10' });
  assert.equal(decimo.esito, 'mai');
  assert.match(decimo.passi.at(-1).calc, /0,09765625 = 0,00234375$/);
  for (const [w, atteso] of [
    [0, '+0'], [0x80000000, '−0'], [1, '2^−149'], [0x007FFFFF, '8388607×2^−149'],
    [0x00800000, '2^−126'], [0x3E200000, '0,15625'], [0x41280000, '10,5'],
    [0x7F800000, '+∞'], [0xFF800000, '−∞'], [0x7FC00000, 'NaN']
  ]) {
    const { passi, esito } = lab(2, { w });
    assert.equal(compatto(esito), atteso);
    assert.ok(SL.unita['1.6.2'].lab.previsione.opzioni({ w }).includes(esito));
    const fine = passi.at(-1);
    assert.equal(elemento(fine, 'va').txt, esito);
    const buf = Buffer.alloc(4);
    buf.writeUInt32BE(w);
    const n = buf.readFloatBE();
    const classe = Number.isNaN(n) ? 'NaN' : !Number.isFinite(n) ? 'infinito' : n === 0 ? 'zero' :
      Math.abs(n) < 2 ** -126 ? 'subnormale' : 'normale';
    assert.equal(elemento(fine, 'fa').txt, classe);
    assert.equal(passi.length, n !== 0 && Number.isFinite(n) ? 9 : 7);
  }
  for (const [x, k, atteso] of [[16777216, 1, 16777216], [16777218, 1, 16777220], [33554432, 4, 33554432]]) {
    const { passi, esito } = lab(3, { x, k });
    assert.equal(esito, atteso);
    assert.equal(Number(compatto(elemento(passi.at(-1), 'ex').txt)), x + k);
  }
  // Il valore di ogni riga deve restare coerente con le cifre e l’esponente mostrati.
  function valore(passo, id) {
    const e = Number(elemento(passo, 'n' + id).txt.split('^')[1]);
    let v = 0;
    for (let j = 0; j < 10; j++) v += Number(elemento(passo, id + j)?.txt || 0) * 2 ** (e + 1 - j);
    return v;
  }
  for (const sb of [8, 10, 12, 15]) for (let d = 0; d <= 5; d++) {
    const { passi, esito } = lab(4, { sb, d });
    const b = sb / 2 ** d;
    for (const passo of passi) {
      assert.equal(valore(passo, 'a'), 8);
      assert.equal(valore(passo, 'b'), b);
    }
    assert.equal(valore(passi.at(-3), 's'), 8 + b);
    assert.equal(valore(passi.at(-1), 's'), esito);
  }
  assert.equal(lab(4, { sb: 8, d: 4 }).esito, 8);
  assert.equal(lab(4, { sb: 10, d: 4 }).esito, 9);
  assert.equal(lab(4, { sb: 15, d: 1 }).esito, 16);
  verificaRisposte(SL.unita['1.6.1'].bilancio.esercizi[0], ['11'], ['0,11', '110']);
  verificaRisposte(SL.unita['1.6.3'].bilancio.esercizi[0], ['16 777 216', '16.777.216'], ['16777217']);
}

function verificaCapitolo17() {
  const T = SL.tlm, lab = (i, p) => SL.unita['1.7.' + i].lab.costruisci(p);
  const bytes = T.codifica('Nord', -35, 1.5);
  assert.equal(bytes.map(T.esa).join(' '), '54 4C 4D 31 04 4E 6F 72 64 DD FF 00 00 C0 3F');
  for (let n = 0; n <= 15; n++) {
    const pos = [0, 4, 5, 9, 11, 15].filter((x) => x <= n).at(-1);
    const lettura = T.leggi(bytes.slice(0, n));
    assert.equal(lettura.esito, n === 15 ? 'nessuno' : 'struttura');
    assert.equal(lettura.traccia.at(-1).cur, pos);
    const r = lab(1, { n });
    assert.equal(r.esito, pos);
    assert.ok(r.passi.some((x) => x.chiedi));
    if (SL.descrivi) assert.ok(SL.descrivi(r.passi.at(-1).els).includes('Cursore in posizione ' + pos + '.'));
  }
  for (let i = 0; i < 4; i++) {
    const copia = bytes.slice(); copia[i] ^= 1;
    assert.equal(T.leggi(copia).esito, 'firma');
  }
  for (const nome of ['', 'A'.repeat(255)]) {
    const r = T.leggi(T.codifica(nome, -400, 0));
    assert.equal(r.valori.nome, nome);
    assert.equal(r.esito, 'nessuno');
  }
  for (const d of [-32768, -401, -400, 0, 850, 851, 32767]) {
    const r = T.leggi(T.codifica('Est', d, 5));
    assert.equal(r.valori.temp, d);
    assert.equal(r.esito, d < -400 || d > 850 ? 'dominio' : 'nessuno');
  }
  for (const v of [-Infinity, -1, 0, 1.5, 5, 12, Infinity, NaN]) {
    const r = T.leggi(T.codifica('Est', 0, v));
    assert.equal(r.esito, v >= 0 && v <= 5 ? 'nessuno' : 'dominio');
  }
  for (const nome of ['È', 'A'.repeat(256)]) assert.throws(() => T.codifica(nome, 0, 0), /Nome/);
  for (const d of [-32769, 32768, 0.1]) assert.throws(() => T.codifica('', d, 0), /Temperatura/);
  assert.throws(() => T.temperatura([0]), /Larghezza/);
  assert.throws(() => T.tensione([0, 0, 0]), /Larghezza/);
  assert.throws(() => T.temperatura([0, 256]), /Byte/);
  assert.match(lab(2, { nome: 'Ovest', temp: 850, volt: 0 }).passi.at(-1).calc, /85,0 °C · 0 V/);
  assert.equal(lab(3, { L: 4096, A: 4096, lim: 50331648 }).esito, 'ok');
  assert.equal(lab(3, { L: 4096, A: 4096, lim: 50331647 }).esito, 'limite');
  assert.throws(() => lab(3, { L: 1, A: 0, lim: 1 }), /Dimensioni/);
  for (const R of ['n', 3, 4, 5, 6, 7]) for (let v = 0; v < 8; v++) {
    const esito = lab(4, { W: v & 1, O: (v >> 1) & 1, A: v >> 2, R }).esito;
    assert.equal(esito, R !== 'n' ? 'forma' : [3, 5, 7].includes(v) ? 'ok' : 'politica');
  }
  for (const n of [5, 6, 10]) assert.equal(lab(5, { q: 10, n }).esito, n === 5 ? 'si' : 'no');
  for (const [caso, quanti] of Object.entries({ assente: 0, permesso: 0, firma: 4, vuoto: 0, valido: 15 })) {
    assert.equal(lab(6, { caso }).passi.at(-1).hud[1][1], quanti);
  }
  const esiti = { firma: 'firma', versione: 'firma', lungo: 'struttura', lung: 'nome', corto: 'struttura', tronco: 'struttura',
    temp: 'dominio', tens: 'dominio', nan: 'dominio', infinito: 'dominio', extra: 'struttura', nessuno: 'nessuno', valida: 'nessuno' };
  for (const [guasto, atteso] of Object.entries(esiti)) {
    const r = lab(7, { nome: 'Nord', guasto });
    assert.equal(r.esito, atteso);
    if (guasto === 'extra') assert.equal(r.passi.at(-1).hud[2][1], '5 su 6');
    if (guasto === 'valida') assert.match(r.passi.at(-1).calc, /−3,6 °C/);
  }
}


function verificaCapitolo21() {
  const lab = (i, p) => SL.unita['2.1.' + i].lab.costruisci(p);
  const campo = (passo, id) => passo.els.find((el) => el.id === id).txt;
  for (const [a, b, al, cf, zf] of [[0, 0, 0, 0, 1], [1, 1, 2, 0, 0], [255, 1, 0, 1, 1], [255, 32, 31, 1, 0]]) {
    const { passi, esito } = lab(1, { a, b });
    assert.equal(esito, 'AL dopo ADD = ' + al + ' · CF = ' + cf + ', ZF = ' + zf);
    assert.equal(passi[6].hud[0][1], '0x401004');
    assert.equal(passi[6].hud[2][1], cf + ' · ' + zf);
    assert.equal(passi.at(-1).hud[0][1], '0x401006');
    assert.equal(passi.at(-1).hud[1][1], '0x07 · 7');
    assert.equal(passi.at(-1).hud[2][1], passi[6].hud[2][1]);
  }
  for (const [dest, fonte, hex, intatti] of [
    ['al', 'imm', 'FFFFFFFFFFFFFFFF', 7],
    ['ax', 'imm', 'FFFFFFFFFFFF00FF', 6],
    ['ax', 'mem', 'FFFFFFFFFFFFCDFF', 6],
    ['eax', 'mem', '0000000001EFCDFF', 0],
    ['rax', 'mem', '8967452301EFCDFF', 0]
  ]) {
    const { passi, esito } = lab(2, { dest, fonte, b: 255 });
    assert.equal(esito, intatti);
    assert.equal(Array.from({ length: 8 }, (_, j) => campo(passi.at(-1), 'd' + j)).join(''), hex);
  }
  const traccia = lab(3, { x: 5, d: 3 });
  assert.equal(traccia.passi[0].hud[2][1], '?');
  assert.equal(traccia.esito, 16);
  assert.equal(Number(traccia.passi.at(-1).hud[2][1]), 8);
  for (const alu of [1, 2, 3]) {
    const { passi, esito } = lab(4, { alu, x: 4, per: 0.4 });
    const fine = passi.at(-1);
    assert.equal(esito, alu === 1 ? 3 : 2);
    assert.equal(campo(fine, 'k2'), alu === 1 ? '1,2 ns' : '0,8 ns');
    assert.equal(campo(fine, 'r8'), '15');
    assert.equal(campo(fine, 'r9'), '10');
    assert.equal(campo(fine, 'g0' + (esito - 1)), 'add r8, r9');
  }
}


function verificaCapitolo22() {
  const lab = (i, p) => SL.unita['2.2.' + i].lab.costruisci(p);
  const campo = (passo, id) => passo.els.find((el) => el.id === id).txt;
  for (const [w, atteso, flag] of [[8, '0x00', '10'], [16, '0x0100', '00'], ['segno', '0x0000', '10']]) {
    const somma = lab(1, { w, a: 255, b: 1 });
    assert.equal(campo(somma.passi.at(-1), 'c0'), atteso);
    assert.equal(somma.esito, flag);
  }
  assert.equal(lab(1, { w: 8, a: 128, b: 128 }).esito, '11');
  assert.equal(lab(2, { a: 4, b: -7, c: 0 }).esito, -28);
  assert.equal(lab(4, { a: -3, b: 2 }).esito, -19);
  for (const [a, b, prep, q, r] of [[17, 16, 1, 1, 1], [7, 8, 1, 0, 7], [64, 8, 1, 8, 0], [17, 0, 1], [17, 16, 0]]) {
    const div = lab(3, { a, b, prep }), fine = div.passi.at(-1);
    if (q == null) {
      assert.equal(div.esito, b ? '#DE · quoziente troppo grande' : '#DE · divisore zero');
      assert.equal(campo(fine, 'rax'), String(a));
      assert.equal(campo(fine, 'rdx'), prep ? '0' : '16');
    } else {
      assert.equal(div.esito, 'RAX = ' + q + ', RDX = ' + r);
      assert.equal(campo(div.passi[3], 'rax'), String(a));
      assert.equal(campo(div.passi[4], 'rax'), String(q));
      assert.equal(campo(div.passi[4], 'rdx'), String(r));
    }
  }
  for (const op of ['add', 'lea']) {
    const { passi } = lab(5, { op, x: 0xFFFFFFFF, z: 0 });
    assert.equal(passi[1].hud[0][1], 0xFFFFFFFF);
    assert.equal(passi[2].hud[0][1], 0);
    assert.equal(passi[2].hud[1][1], op === 'add' ? 1 : 0);
    assert.equal(passi.at(-1).hud[2][1], op === 'add' ? '0x401020' : '0x401005');
  }
  for (const [w, bit, of, sf] of [[8, '0x7F', 1, 0], [16, '0x007F', 0, 0], ['segno', '0xFF7F', 0, 1]]) {
    const fine = lab(6, { w, a: 128, b: 1 }).passi.at(-1);
    assert.equal(campo(fine, 'c0'), bit);
    assert.equal(campo(fine, 'fOF'), String(of));
    assert.equal(campo(fine, 'fSF'), String(sf));
  }
  for (const [a, b, cmp, cf, risultato] of [[2, 9, 1, 1, 14], [2, 10, 0, 1, -14], [2, -1, 0, 1, -14], [0, 10, 0, 0, 0]]) {
    const score = lab(7, { a, b, c: 0 }), fine = score.passi.at(-1);
    assert.equal(score.esito, risultato);
    assert.equal(campo(fine, 'cf'), String(cmp));
    assert.equal(fine.hud[1][1], cf);
  }
}


function verificaCapitolo23() {
  const lab = (n, p) => SL.unita['2.3.' + n].lab.costruisci(p);
  const finale = (t) => t.passi[t.passi.length - 1].els;
  const campo = (t, id) => finale(t).find((e) => e.id === id);
  assert.equal(lab(1, { d: 1, w: 1, e: 's' }).esito, '0xFFFFFFF0');
  assert.equal(lab(1, { d: 1, w: 1, e: 'z' }).esito, '0x000000F0');
  assert.equal(lab(1, { d: 4, w: 4, e: 's' }).esito, '0x12345678');
  // Stessa memoria per letture coincidenti, disallineate e a cavallo dei limiti.
  for (const [i, s, d, indirizzo, valore] of [
    [0, 4, 0, '0x1000', 10], [4, 4, 0, '0x1010', 50], [5, 4, 0, '0x1014', 0],
    [1, 1, 0, '0x1001', 0x14000000], [5, 1, -8, '0x0FFD', 0xA000000],
    [2, 8, 0, '0x1010', 50], [5, 8, 16, '0x1038', 0]
  ]) {
    const t = lab(2, { i, s, d });
    assert.equal(t.esito, indirizzo);
    assert.equal(campo(t, 'mov').txt, 'EAX = ' + valore);
  }
  for (const [r, c, a, v] of [[0, 0, '0x3000', 0], [3, 4, '0x304C', 34]]) {
    const t = lab(3, { r, c });
    assert.equal(t.esito, a);
    assert.equal(campo(t, 'v2').txt, 'EAX = ' + v);
    if (SL.descrivi) assert.ok(SL.descrivi(finale(t)).includes('mov eax, [rdi + rax*4] → EAX = ' + v));
  }
  for (const [o, dimensione, interno, coda, n] of [
    ['cns', 12, 3, 2, 4], ['csn', 8, 1, 0, 4], ['ncs', 8, 1, 0, 0],
    ['nsc', 8, 0, 1, 0], ['scn', 8, 1, 0, 4], ['snc', 12, 2, 3, 4]
  ]) {
    const t = lab(4, { o, k: 3 }), d = SL.unita234.disponi(o);
    assert.equal(t.esito, dimensione);
    assert.equal(d.interno, interno);
    assert.equal(d.coda, coda);
    assert.equal(Number(campo(t, 'en').txt), 0x4000 + 3 * dimensione + n);
    if (SL.descrivi) assert.ok(SL.descrivi(finale(t)).includes('riempimento'));
  }
  for (const q of [2, 3, 4]) {
    const t = lab(5, { p: 2, q });
    assert.equal(t.esito, q === 2 ? 99 : 30);
    assert.equal(campo(t, 'cf').txt, q === 4 ? '0' : '1');
    assert.equal(campo(t, 'li2').st, q === 4 ? 'off' : 'on');
    assert.equal(campo(t, 'a3').txt, q === 3 ? '99' : '40');
    const errata = t.esito === 30 ? 99 : 30;
    const commento = SL.unita['2.3.5'].lab.confronto(errata, t.esito, { p: 2, q });
    assert.ok(commento.includes('restituisce ' + t.esito + '.'));
    assert.equal(commento.includes('Il salto evita'), q === 4);
  }
  const sib = lab(6, { b: 'rdi', i: 'rsi', s: 8 });
  assert.equal(campo(sib, 'b2').txt, 'F7');
  assert.equal(campo(sib, 'r4').txt, '0x6018');
  const opzioni = SL.unita['2.3.6'].lab.previsione.opzioni({ b: 'rax', i: 'rcx', s: 1 });
  assert.equal(opzioni.filter((s) => s.includes('*1]')).length, 1);
}

function verificaCapitolo24() {
  const traccia = (n, p) => SL.unita['2.4.' + n].lab.costruisci(p);
  const hex = (x) => '0x' + x.toString(16).toUpperCase().padStart(2, '0');
  // Modello indipendente su stringhe di otto bit, inclusa la posizione di CF.
  for (let x = 0; x < 256; x++) {
    const bit = x.toString(2).padStart(8, '0');
    for (let k = 1; k < 8; k++) {
      for (const op of ['shl', 'shr', 'sar']) {
        const c = SL.unita241.calcola(x, op, k);
        const dopo = op === 'shl' ? bit.slice(k).padEnd(8, '0') : bit.slice(0, -k).padStart(8, op === 'shr' ? '0' : bit[0]);
        assert.equal(c.r, parseInt(dopo, 2));
        assert.equal(c.cf, Number(bit[op === 'shl' ? k - 1 : 8 - k]));
      }
    }
  }
  const sinistra = traccia(1, { x: 129, k: 1, op: 'shl' });
  assert.equal(sinistra.esito, '0x02');
  assert.equal(sinistra.passi[2].hud[2][1], '1');
  for (const x of [0, 0x5A, 0x80, 255]) {
    for (let k = 0; k < 8; k++) {
      const iniziale = (x >> k) & 1;
      for (const op of ['or', 'and', 'xor', 'test']) {
        const t = traccia(2, { x, k, op }), hud = t.passi.at(-1).hud;
        const bit = { or: 1, and: 0, xor: 1 - iniziale, test: iniziale }[op];
        assert.equal(hud[1][1], String(bit));
        assert.equal(t.esito, op === 'test' ? 'ZF = ' + (1 - bit) : hex(x + (bit - iniziale) * (2 ** k)));
      }
    }
  }
  for (const [h, l, m, byte] of [[9, 9, 'si', 0x99], [9, 37, 'no', 0xB5], [3, 37, 'no', 0x35],
    [9, 37, 'si', 0x95], [26, 248, 'no', 0xF8], [26, 248, 'si', 0xA8], [0, 0, 'si', 0]]) {
    const t = traccia(3, { h, l, m }), fin = t.passi.at(-1);
    assert.ok(t.passi[2].chiedi.o.length >= 2);
    assert.equal(t.esito, hex(byte));
    assert.equal(t.passi[3].hud[0][1], t.esito);
    assert.equal(fin.hud[0][1], t.esito);
    assert.equal(fin.esito[1], h <= 15 && l <= 15 ? 'si' : 'no');
    if (SL.descrivi) assert.ok(SL.descrivi(fin.els).includes('OR ha scritto in AL il byte ' + t.esito));
  }
  for (const [v, k, w, val] of [[0x0F88, 7, 5, 31], [0x0070, 7, 5, 0], [65535, 8, 8, 255], [0x1234, 0, 4, 4]]) {
    const t = traccia(4, { v, k, w });
    assert.equal(t.esito, val);
    if (!val && k) assert.match(t.passi.at(-1).testo, /spostamento di 7 posizioni/);
  }
  for (const [op, a, b, i, parola] of [[35, 3, 5, 4660, '0x8C651234'], [63, 31, 31, 65535, '0xFFFFFFFF'], [0, 0, 0, 0, '0x00000000']]) {
    const t = traccia(5, { op, a, b, i }), fin = t.passi.at(-1);
    assert.equal(t.esito, parola);
    assert.equal(t.passi[5].calc.split(' OR ').length, 4);
    assert.ok(fin.els.find((e) => e.id === 'dec').txt.endsWith(' = ' + a));
    if (SL.descrivi) assert.ok(SL.descrivi(fin.els).includes('registro A nei bit da 25 a 21 con i bit ' + a.toString(2).padStart(5, '0')));
  }
  carica('prove/2.4');
  // Si forza il caso AL = maschera. In questo caso l’AND da solo lascerebbe già AL invariato.
  const dati = [0x80, 7];
  const test = SL.prove['2.4'].domande[1]({ int: () => dati.shift(), scegli: () => 'test' });
  assert.equal(new Set(test.o.map((r) => r.t)).size, 4);
  assert.equal(test.o.find((r) => r.ok).t, 'ZF = 0, AL = 0x80');
  for (let variante = 1; variante <= 999; variante++) {
    const prova = SL.componiProva('2.4', variante);
    for (const q of prova) {
      if (!q.o) assert.ok(!q.segnaposto.includes('0x'));
    }
    const campo = prova[3], maschera = prova[4];
    const [dato] = campo.d.match(/0x[0-9A-F]+/g);
    const [w, k] = campo.d.match(/\d+/g).slice(-2).map(Number);
    const [larghezza, posizione] = maschera.d.match(/\d+/g).slice(-2).map(Number);
    assert.ok(campo.giuste.includes(String(Math.floor(Number(dato) / 2 ** k) % 2 ** w)));
    assert.ok(maschera.giuste.includes(parseInt('1'.repeat(larghezza) + '0'.repeat(posizione), 2).toString(16)));
  }
}

function verificaCapitolo25() {
  const traccia = (n, p) => SL.unita['2.5.' + n].lab.costruisci(p);
  const valore = (passo, id) => passo.els.find(e => e.id === id).txt;
  for (const req of ['write', 'getpid']) {
    const { passi, esito } = traccia(1, { req, n: 12 });
    assert.equal(esito, req === 'write' ? 12 : 417);
    assert.equal(valore(passi.at(-1), 'k1'), req === 'write' ? '0x401018' : '0x401007');
    assert.equal(valore(passi.at(-1), 'r0'), String(esito));
  }
  // Il quarto argomento resta 34 anche quando la lunghezza nulla provoca EINVAL.
  for (const e of ['ok', 'err']) {
    for (let k = 1; k <= 6; k++) {
      const { passi, esito } = traccia(2, { k, e });
      assert.equal(esito, ['RDI', 'RSI', 'RDX', 'R10', 'R8', 'R9'][k - 1]);
      assert.equal(valore(passi[0], 'f1'), e === 'ok' ? '4096' : '0');
      assert.equal(valore(passi[3], 's3'), '34');
      assert.equal(valore(passi[3], 'rcx'), '0x401216');
      assert.equal(valore(passi[4], 'rax'), e === 'ok' ? '0x7F0000' : '−22');
      assert.equal(valore(passi.at(-1), 'fin'), e === 'ok' ? '0x7F0000' : 'MAP_FAILED');
      assert.equal(valore(passi.at(-1), 'err'), e === 'ok' ? '·' : '22');
    }
  }
  for (const cap of [0, 3, 5, 8, 12]) {
    for (const out of [2, 5, 8]) {
      const { passi, esito } = traccia(3, { cap, out });
      const blocco = 'LINUXSYSTEMS'.slice(0, cap).slice(0, 8);
      assert.equal(esito, blocco.slice(out).length);
      assert.equal(valore(passi[0], 'rax'), '0');
      assert.equal(valore(passi[1], 'rax'), String(blocco.length));
      assert.equal(passi.length, !cap ? 2 : esito ? 7 : 5);
      if (cap) {
        assert.equal(valore(passi[2], 'rax'), '1');
        assert.equal(valore(passi[2], 'rdx'), String(blocco.length));
      }
      if (esito) {
        assert.equal(valore(passi[4], 'rax'), '1');
        assert.equal(valore(passi[4], 'rsi'), '0x700' + out);
        assert.equal(valore(passi[4], 'rdx'), String(esito));
      }
      const uscita = passi.at(-1).els.filter(x => /^u[0-7]$/.test(x.id)).map(x => x.txt).join('');
      assert.equal(uscita, blocco.padEnd(8, '·'));
    }
  }
  for (const f of ['ok', 'no', 'perm']) {
    for (const mm of ['si', 'no']) {
      const ultimo = traccia(4, { f, mm }).passi.at(-1);
      assert.equal(valore(ultimo, 'k4'), '417');
      assert.equal(valore(ultimo, 'm5').includes('FD_CLOEXEC'), f !== 'ok');
      assert.equal(valore(ultimo, 'k3'), { ok: 'nessun ritorno ad A', no: '−2', perm: '−13' }[f]);
      assert.equal(valore(ultimo, 'm3'), mm === 'no' ? 'nessuna' : f === 'ok' ? 'eliminata' : 'una pagina, 4096 byte');
    }
  }
  for (const m of ['dup', 'open']) {
    const { passi, esito } = traccia(5, { m, n: 3, k: 3 });
    assert.equal(esito, m === 'dup' ? 'DEF' : 'ABC');
    assert.equal(valore(passi.at(-1), 'd1'), m === 'dup' ? '6' : '3');
    assert.ok(passi[3].calc.includes('→ 3 · buffer'));
  }
  for (const c of [-1, 0, 7, 255, 256, 263, 300, 512]) {
    const { passi, esito } = traccia(6, { c });
    assert.equal(esito, c & 255);
    assert.equal(Number(valore(passi.at(-1), 'g1')), (c & 255) << 8);
    assert.equal(valore(passi.at(-1), 'g2'), String(c & 255));
  }
}

function verificaCapitolo26() {
  const traccia = (n, p) => SL.unita['2.6.' + n].lab.costruisci(p);
  const valore = (passo, id) => passo.els.find(e => e.id === id).txt;
  const sedi = ['RDI', 'RSI', 'RDX', 'RCX', 'R8', 'R9', '[rsp + 8]', '[rsp + 16]'];
  for (let i = 1; i <= 8; i++) {
    const { passi, esito } = traccia(1, { i, b: 10 });
    const fine = passi.at(-1);
    assert.equal(esito, sedi[i - 1]);
    assert.equal(valore(fine, 'rsp'), '0x7FE8');
    assert.equal(valore(fine, 'sc3'), '0x401234');
    assert.equal(valore(fine, 'sc2'), '16');
    assert.equal(valore(fine, 'sc1'), '17');
    if (SL.descrivi) assert.ok(SL.descrivi(fine.els).includes('0x7FE8 (cima, RSP), 0x401234'));
  }
  for (const loc of [0, 16, 32]) {
    const { passi, esito } = traccia(2, { a: 0x40021B, loc });
    assert.equal(esito, '0x400220');
    assert.equal(valore(passi[1], 'sc1'), esito);
    assert.equal(valore(passi[2], 'sc2'), '77');
    assert.equal(Math.min(...passi.map(p => Number(p.hud[1][1]))), 0x7FE0 - loc);
    if (loc) assert.equal(valore(passi[5], 'sc' + (2 + loc / 8)), '5');
    assert.equal(valore(passi.at(-2), 'rip'), loc ? '0x400415' : '0x400409');
    assert.equal(passi.at(-2).hud[1][1], '0x7FE8');
    const fine = passi.at(-1);
    assert.equal(fine.hud[1][1], '0x7FF0');
    assert.equal(valore(fine, 'rbx'), '77');
    assert.equal(valore(fine, 'eax'), '5');
    assert.equal(valore(fine, 'rip'), esito);
  }
  for (const [a, b] of [[128, 1], [127, 255], [255, 255]]) {
    for (const t of ['jb', 'jl']) {
      const { passi, esito } = traccia(3, { a, b, t });
      const segno = x => t === 'jb' ? x : (x << 24) >> 24;
      const salta = segno(a) < segno(b);
      assert.equal(Number(esito), salta ? a : b);
      assert.equal(valore(passi[1], 'fOF'), String(Number(a !== b)));
      assert.equal(valore(passi[1], 'fZF'), String(Number(a === b)));
      assert.equal(valore(passi.at(-1), 'cond'), salta ? 'condizione vera' : 'condizione falsa');
    }
  }
  for (let n = 0; n <= 5; n++) {
    const { passi, esito } = traccia(4, { n });
    const fine = passi.at(-1);
    assert.equal(esito, n * (n + 1) / 2);
    assert.equal(valore(passi[1], 'zf'), '1');
    assert.equal(valore(passi[2], 'zf'), n ? '0' : '1');
    assert.equal(fine.hud[2][1], String(n));
    for (let k = 0; k < n; k++) {
      assert.equal(valore(fine, 'ga' + k), String(n - k));
      assert.equal(valore(fine, 'g2' + k), String(n - k - 1));
      assert.equal(valore(fine, 'g3' + k), k === n - 1 ? '1' : '0');
    }
    if (SL.descrivi) {
      const testo = SL.descrivi(fine.els);
      assert.equal(testo.includes('<table>'), n > 0);
      assert.ok(testo.includes('0x401008 dec edi'));
      assert.ok(!/<table>[\s\S]*0x40100[8A][\s\S]*<\/table>/.test(testo));
    }
  }
  for (const [t, registri] of Object.entries({ dd: 2, ll: 0, ld: 1, big: 0 })) {
    for (const x of ['si', 'no']) {
      const { passi, esito } = traccia(5, { t, x });
      assert.equal(esito, registri + Number(x === 'si'));
      assert.equal(valore(passi.at(-1), 'pl'), t === 'big' ? 'la struttura s, 40 byte' : 'nessuno');
      if (x === 'si') assert.equal(valore(passi.at(-1), 'x' + registri), 'double d');
    }
  }
  for (const f of ['abs', 'pos']) {
    for (const a of [-2147483648, -7, 0, 7]) {
      const { passi, esito } = traccia(6, { f, a });
      const limite = f === 'abs' && a === -2147483648;
      assert.equal(esito, limite ? a : f === 'abs' ? Math.abs(a) : Math.max(a, 0));
      assert.equal(valore(passi[2], 'fl'), a < 0 ? '1 e 0' : '0 e 0');
      assert.equal(valore(passi.at(-1), 'fl'), limite ? '1 e 1' : '0 e 0');
      assert.equal(valore(passi.at(-1), 'jg'), a < 0 ? 'prosegue' : 'salta');
    }
  }
}

function verificaCapitolo27() {
  const traccia = (n, p) => SL.unita['2.7.' + n].lab.costruisci(p);
  const valore = (passo, id) => passo.els.find(e => e.id === id).txt;
  const H = a => '0x' + a.toString(16).toUpperCase();
  if (SL.descrivi) {
    const schema = n => SL.descrivi(SL.unita['2.7.' + n].idea.testo.find(x => x.els).els);
    assert.ok(schema(2).includes('Contatore, 4 byte, posizioni da 12 a 15.'));
    assert.ok(schema(3).includes('Sentinella, 8 byte, posizioni da 8 a 15 (in evidenza).'));
    for (const n of [2, 3]) assert.ok(schema(n).includes('Indirizzo di ritorno, 8 byte, posizioni da 24 a 31'));
  }
  for (const s of [16, 32, 48]) {
    for (const k of [4, 8, 16]) {
      const { passi, esito } = traccia(1, { s, k });
      assert.equal(esito, H(0x8FF0 - k));
      assert.equal(valore(passi[4], 'rsp'), H(0x8FF0 - s));
      assert.equal(valore(passi[4], 'rbp'), '0x8FF0');
      assert.equal(valore(passi[4], 'sc' + (2 + Math.ceil(k / 8))), '7 da ' + esito);
      assert.equal(valore(passi[5], 'rbp'), '0x9020');
      assert.equal(valore(passi[6], 'rsp'), '0x9000');
      if (SL.descrivi) assert.ok(SL.descrivi(passi[4].els).includes('4 byte, fino a ' + H(0x8FF3 - k)));
    }
  }
  for (const n of [6, 8, 9, 13, 17, 25, 28]) {
    const fine = traccia(2, { n }).passi.at(-1);
    const oltre = Math.max(n - 8, 0);
    assert.equal(valore(fine, 'b2'), String(oltre));
    assert.ok(fine.calc.endsWith('= ' + oltre + ' byte esterni'));
  }
  for (const s of ['c8', 'c9', 'c28', 'idx', 'nota']) {
    const { passi, esito } = traccia(3, { s });
    const diversa = s === 'c9' || s === 'c28';
    assert.equal(valore(passi[2], 'b3'), diversa ? 'diverse' : 'uguali');
    assert.equal(esito, diversa ? 'Il controllo arresta il programma' : 'Il controllo non segnala differenze');
    if (s === 'nota') assert.ok(valore(passi[4], 'b4').includes('nessun allarme'));
  }
  for (const [o, risultato] of Object.entries({ AB: 14, BA: 11, AA: 10, BB: 16 })) {
    const { passi, esito } = traccia(4, { o, x: 4 });
    assert.equal(esito, risultato);
    assert.equal(passi.at(-1).hud[0][1], '0x7FF0');
    assert.equal(valore(passi.at(-1), 'rax'), String(risultato));
  }
  for (let n = 0; n <= 128; n++) {
    const riserva = SL.unita275.riserva(n);
    assert.ok(riserva >= n && riserva < n + 16);
    assert.equal((0x9FF8 - riserva) % 16, 0);
  }
  for (const n of [8, 16, 24, 40]) {
    for (const t of ['uno', 'foglia', 'chiama']) {
      const { passi, esito } = traccia(5, { t, n });
      assert.equal(esito, t === 'chiama' ? (n === 16 ? 24 : n) : 0);
      if (t === 'chiama') {
        const base = 0x9FF8 - esito;
        assert.equal(valore(passi[3], 'b1'), H(base));
        assert.equal(valore(passi[4], 'b1'), H(base - 8));
        assert.equal(valore(passi[5], 'b1'), H(base));
        assert.equal(valore(passi[6], 'b1'), '0x9FF8');
        assert.equal(valore(passi[4], 'b3'), esito + ' byte');
        if (SL.descrivi) assert.ok(SL.descrivi(passi[4].els).includes(H(base - 8) + ' (cima, RSP), ritorno interno'));
      }
      assert.equal(valore(passi.at(-1), 'b1'), '0xA000');
    }
  }
  for (const caso of ['niente', 'dato', 'ret']) {
    for (const ombra of ['si', 'no']) {
      for (const d of [8, 16]) {
        const { passi, esito } = traccia(6, { caso, ombra, d });
        assert.equal(esito, caso !== 'ret' ? 'ok' : ombra === 'si' ? 'cp' : 'alt');
        assert.equal(passi[0].hud[0][1], '0xA000');
        assert.equal(passi[1].hud[0][1], '0x9FF8');
        assert.equal(passi[2].hud[0][1], '0x9FF0');
        assert.equal(passi.at(-1).hud[0][1], esito === 'cp' ? '0x9FF8' : '0xA000');
        assert.equal(valore(passi.at(-1), 'b2'), ombra === 'si' ? '0x401080' : 'assente');
      }
    }
  }
  for (const cap of [0, 4, 8]) {
    for (const n of [0, 1, 3, 4, 5, 7, 8, 9]) {
      for (const ctrl of ['giusto', 'sbagliato']) {
        const { passi, esito } = traccia(7, { cap, n, ctrl });
        const scritto = n < cap || (ctrl === 'sbagliato' && n === cap);
        assert.equal(esito, ctrl === 'giusto' ? (scritto ? n + 1 : 0) : Number(n === cap));
        assert.equal(valore(passi.at(-1), 'b5'), scritto ? String(n + 1) : '0');
        assert.equal(valore(passi.at(-1), 'm' + n), scritto ? '00' : '·');
        if (SL.descrivi) assert.ok(SL.descrivi(passi[1].els).includes('terminatore ha indice ' + n));
      }
    }
  }
}

function verificaCapitolo31() {
  const traccia = (n, p) => SL.unita['3.1.' + n].lab.costruisci(p);
  const valore = (passo, id) => passo.els.find(e => e.id === id).txt;
  const segno = v => v < 128 ? v : v - 256;
  const hex = v => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
  for (let k = 0; k < 8; k++) {
    const a = k >> 2, b = k >> 1 & 1, c = k & 1;
    const { passi, esito } = traccia(1, { a, b, c });
    assert.equal(esito, [0, 0, 1, 3][a + b + c]);
    assert.equal(valore(passi.at(-1), 'or'), String(Number(a + b + c >= 2)));
  }
  for (const [dati, v] of [['a', [3, 8, 5, 13]], ['b', [9, 9, 4, 0]]]) {
    for (let s = 0; s < 4; s++) {
      const { passi, esito } = traccia(2, { s, dati });
      assert.equal(esito, v[s]);
      assert.equal(valore(passi[2], 'm0'), String(v[s % 2]));
      assert.equal(valore(passi[2], 'm1'), String(v[2 + s % 2]));
      if (SL.descrivi) assert.ok(SL.descrivi(passi.at(-1).els).includes('Uscita I' + s + ', ' + v[s]));
    }
  }
  for (const op of ['add', 'sub']) {
    for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) {
      const { passi, esito } = traccia(3, { op, a, b });
      const esatto = op === 'sub' ? a - b : a + b;
      const c4 = Number(valore(passi.at(-1), 'c4'));
      assert.equal(esito, (esatto + 16) % 16);
      assert.equal(esito + 16 * c4 - (op === 'sub' ? 16 : 0), esatto);
      assert.ok(passi.at(-1).calc.endsWith('= ' + SL.x86.num(esatto)));
      if (op === 'sub' && (esatto < -8 || esatto > 7)) {
        const firmato = esito < 8 ? esito : esito - 16;
        assert.ok(passi.at(-1).testo.includes('questi quattro bit valgono ' + SL.x86.num(firmato) + '.'));
      }
    }
  }
  for (const [f, codice, r] of [['add', '00', 0xDB], ['sub', '01', 0xBD], ['and', '10', 0x0C], ['xor', '11', 0xC3]]) {
    const { passi, esito } = traccia(4, { f, a: 0xCC, b: 0x0F });
    assert.equal(esito, r);
    assert.ok(passi.at(-1).hud[0][1].startsWith(codice));
    assert.equal(valore(passi.at(-1), 'r'), hex(r));
    if (SL.descrivi) assert.ok(SL.descrivi(passi.at(-1).els).includes(hex(r) + ' (selezionato)'));
  }
  const zero = traccia(4, { f: 'add', a: 255, b: 1 }).passi.at(-1);
  assert.equal(valore(zero, 'r'), '0x00');
  assert.equal(valore(zero, 'z'), '1');
  for (const and of [30, 50, 65, 90]) for (const xor of [40, 65]) for (const or of [20, 35]) {
    const { passi, esito } = traccia(5, { and, xor, or });
    assert.equal(esito, Math.max(and + or, xor + or));
    assert.equal(passi.length, and === xor ? 4 : 5);
    assert.equal(passi[0].chiedi.g, and === xor ? 2 : and < xor ? 0 : 1);
    const fin = passi.at(-1);
    assert.equal(valore(fin, 'b3'), (and === xor ? 'AND e XOR' : and < xor ? 'XOR' : 'AND') + ' → OR');
    if (SL.descrivi && and === xor) assert.ok(SL.descrivi(fin.els).includes('due cammini critici'));
  }
  // Confronto indipendente della rete di anticipo con i limiti aritmetici.
  for (let a = 0; a < 256; a++) for (let b = 0; b < 256; b++) {
    const c = SL.unita316.conto({ a, b }), tot = a + b, firmato = segno(a) + segno(b);
    const alti = Math.floor(a / 16) + Math.floor(b / 16);
    assert.equal(c.g, Number(alti >= 16));
    assert.equal(c.p, Number(alti === 15));
    assert.equal(c.c4, Number(a % 16 + b % 16 >= 16));
    assert.equal(c.c7, Number(a % 128 + b % 128 >= 128));
    assert.equal(c.c8, Number(tot >= 256));
    assert.equal(c.zf, Number(tot % 256 === 0));
    assert.equal(c.sf, Number(tot % 256 >= 128));
    assert.equal(c.of, Number(firmato < -128 || firmato > 127));
  }
  const finali = traccia(6, { a: 127, b: 1 }).passi.at(-1);
  assert.equal(valore(finali, 'c7'), '1');
  assert.equal(valore(finali, 'c8'), '0');
  assert.equal(valore(finali, 'flOF'), '1');
  if (SL.descrivi) assert.ok(SL.descrivi(finali.els).includes('C7 = 1. C8 = G OR (P AND C4) = 0'));
  carica('prove/3.1');
  for (let v = 1; v <= 999; v++) {
    const q = SL.componiProva('3.1', v).find(x => x.u === '3.1.3');
    const somma = q.d.match(/parola ([01]{4}) e il riporto finale C4 = ([01])/);
    if (somma) {
      const totale = parseInt(somma[2] + somma[1], 2);
      assert.ok(totale <= 30);
      assert.equal(q.giuste[0], String(totale));
    } else {
      const [, a, op, b] = q.d.match(/calcola (\d+) ([+−]) (\d+)/);
      const n = op === '+' ? Number(a) + Number(b) : a - b;
      assert.equal(q.giuste[0], ((n + 16) % 16).toString(2).padStart(4, '0'));
      if (n < -8) assert.ok(q.ok.includes('in complemento a due vale ' + (n + 16) + '.'));
    }
  }
}

function verificaCapitolo32() {
  const traccia = (n, p) => SL.unita['3.2.' + n].lab.costruisci(p);
  const valore = (passo, id) => passo.els.find(e => e.id === id).txt;
  const bit = [0, 1], indici = [0, 1, 2, 3];
  for (const d of [0, 7, 12]) for (const e1 of bit) for (const e2 of bit) {
    const { passi, esito } = traccia(1, { d, e1, e2 });
    assert.equal(esito, [e1 ? d : 3, e2 ? d : 12].join(','));
    assert.equal(passi[2].hud[1][1], '3');
    assert.equal(passi[2].hud[2][1], '12');
    assert.equal(passi[2].chiedi.o[passi[2].chiedi.g], 'Due');
  }
  // Laboratorio 13, dispensa pp. 260-261. D è stabile attorno a ogni fronte attivo.
  const { QL, QF } = SL.unita322.traccia([0, 1, 1, 0, 0, 1, 1, 0], [1, 1, 0, 0, 1, 0, 1, 1], 0);
  assert.equal(QL.join(''), '01000011');
  assert.equal(QF.join(''), '01111000');
  for (const q of bit) for (const d of bit) for (const e of bit) {
    const { passi, esito } = traccia(2, { q, d, e });
    assert.equal(esito, [e, d].join(','));
    assert.equal(passi.map((x, k) => valore(x, 'ql' + k)).join(''), [q, d, e, e, d].join(''));
    assert.equal(passi.map((x, k) => valore(x, 'qf' + k)).join(''), [q, d, d, d, d].join(''));
    assert.equal(passi[4].esito[0].includes('3 e 4'), e !== d);
  }
  const iniziali = [8, 5, 11, 2];
  for (const a of indici) for (const b of indici) for (const w of indici) for (const en of bit) {
    const { passi, esito } = traccia(3, { a, b, w, en });
    const leggi = j => en && j === w ? 21 : iniziali[j];
    assert.equal(esito, [leggi(a), leggi(b)].join(','));
    for (const [porta, i] of [['pa', a], ['pb', b]]) {
      assert.equal(valore(passi[3], porta), String(iniziali[i]));
      assert.equal(valore(passi[4], porta), '·');
      assert.equal(valore(passi[5], porta), String(leggi(i)));
    }
    for (const i of indici) assert.equal(valore(passi[4], 'r' + i), String(leggi(i)));
  }
  for (const t of [100, 110, 120, 125, 140]) for (const max of [65, 80]) for (const min of [3, 6, 8, 20]) {
    const { passi, esito } = traccia(4, { t, max, min });
    assert.equal(esito, (max <= t - 45 ? 's' : 'n') + (min >= 6 ? 's' : 'n'));
    const fine = passi.at(-1);
    assert.equal(parseInt(valore(fine, 'b2').replace('−', '-')), t - max - 45);
    assert.equal(parseInt(valore(fine, 'b4').replace('−', '-')), min - 6);
    if (SL.descrivi) {
      const descr = SL.descrivi(fine.els);
      assert.ok(descr.includes('Finestra di setup da ' + (t - 15) + ' a ' + t + ' ps.'));
      assert.ok(descr.includes('Finestra di hold da 0 a 18 ps.'));
      assert.ok(!descr.includes('riempimento'));
    }
  }
  const valori = [0, 1, 2], stati = [[0, 1, 2], [1, 2, 0], [2, 0, 2]];
  for (const q of valori) for (const m0 of valori) for (const m1 of valori) for (const m2 of valori) {
    const { passi, esito } = traccia(5, { q, m0, m1, m2 });
    let credito = q, prodotti = 0, restituite = 0;
    for (const [k, m] of [m0, m1, m2].entries()) {
      const calcolo = passi[2 * k + 1], fronte = passi[2 * k + 2], prossimo = stati[credito][m];
      const vendita = m > 0 && prossimo === 0, rimborso = credito === 2 && m === 2;
      assert.equal(valore(calcolo, 'r'), 'credito ' + credito);
      assert.equal(valore(calcolo, 'b2'), 'credito ' + prossimo);
      assert.equal(valore(calcolo, 'b3'), String(Number(vendita)));
      assert.equal(valore(calcolo, 'b4'), String(Number(rimborso)));
      assert.equal(valore(fronte, 'r'), 'credito ' + prossimo);
      const domanda = passi[2 * k].chiedi;
      assert.equal(domanda.g, !m ? 0 : vendita ? 2 : rimborso ? 3 : 1);
      assert.equal(domanda.o[0], 'Attesa senza moneta');
      prodotti += Number(vendita);
      restituite += Number(rimborso);
      credito = prossimo;
    }
    assert.equal(esito, credito);
    assert.equal(q + m0 + m1 + m2, 3 * prodotti + 2 * restituite + credito);
    assert.equal(valore(passi[7], 'n1'), String(prodotti));
    assert.equal(valore(passi[7], 'n2'), String(restituite));
    assert.equal(passi[7].hud[1][1], '·');
  }
  carica('prove/3.2');
  for (let v = 1; v <= 999; v++) {
    const prova = SL.componiProva('3.2', v);
    const banco = prova.find(x => x.u === '3.2.3');
    const [, r0, r1, r2, r3, a, dato, w, en] = banco.d.match(/R0 = (\d+), R1 = (\d+), R2 = (\d+) e R3 = (\d+).*legge R(\d).*presenta (\d+) a R(\d).*abilitazione a (\d)/);
    const dopo = banco.d.includes('dopo la salita del clock, a segnali stabili');
    assert.ok(dopo || banco.d.includes('subito prima della salita'));
    assert.equal(banco.giuste[0], dopo && en === '1' && a === w ? dato : [r0, r1, r2, r3][a]);
    const tempi = prova.find(x => x.u === '3.2.4');
    const [registro, logica, vincolo] = tempi.d.match(/\d+/g).map(Number);
    assert.equal(tempi.giuste[0], String(registro + logica + (tempi.d.includes('setup') ? vincolo : -vincolo)));
  }
}

function verificaCapitolo33() {
  const Y = SL.isa, lab = (n, p) => SL.unita['3.3.' + n].lab.costruisci(p);
  const valore = (passo, id) => passo.els.find(e => e.id === id).txt;
  // Formati del corso. Ogni coppia di byte iniziali ha otto byte nulli a disposizione.
  const dueRegistri = [0x20, 0x40, 0x50, 0x60, 0x61, 0x62, 0x63];
  const nomi = new Map([[0, 'halt'], [16, 'nop'], [32, 'rr'], [48, 'ir'], [64, 'mr'], [80, 'rm'],
    [96, 'add'], [97, 'sub'], [98, 'and'], [99, 'or'], [115, 'je']]);
  let valide = 0;
  for (let x = 0; x < 256; x++) for (let y = 0; y < 256; y++) {
    const a = y >> 4, b = y & 15, bytes = [x, y, 0, 0, 0, 0, 0, 0, 0, 0];
    const valida = [0, 16, 115].includes(x) || (x === 48 && a === 15 && b < 15) ||
      (dueRegistri.includes(x) && a < 15 && b < 15);
    const d = Y.decodifica(bytes);
    assert.equal(d.stato, valida ? x === 0 ? 'SHLT' : 'SAOK' : 'SINS');
    if (!valida) {
      assert.equal(d.causa, x >= 128 ? 'icode' : nomi.has(x) ? 'registri' : 'ifun');
      continue;
    }
    valide++;
    const len = x <= 16 ? 1 : x === 115 ? 9 : [48, 64, 80].includes(x) ? 10 : 2;
    assert.equal(d.lunghezza, len);
    assert.equal(d.i.n, nomi.get(x));
    assert.equal(Y.byteIst(d.i).join(), bytes.slice(0, len).join());
    assert.equal(Y.decodifica(bytes.slice(0, len - 1)).stato, 'SADR');
  }
  assert.equal(valide, 2358);
  const max = (1n << 63n) - 1n, min = -(1n << 63n);
  assert.equal(Y.alu('add', max, 1), min);
  assert.equal(Y.alu('sub', min, 1), max);
  assert.equal(Y.alu('and', -1, max), max);
  assert.equal(Y.alu('or', min, max), -1);
  assert.equal(Y.alu('add', -1, 1), 0);
  assert.equal(Y.le8(0x123456789abcdef0n).map(Y.esa2).join(' '), 'F0 DE BC 9A 78 56 34 12');
  assert.equal(Y.decodifica([0x73, ...Array(8).fill(255)]).i.c, (1n << 64n) - 1n);
  assert.equal(Y.decodifica([0x30, 0xf2, 0x78, 0x56, 0x34, 0x12, 0, 0, 0, 0]).i.c, 0x12345678);
  assert.equal(Y.decodifica([0x30, 0xf2, ...Y.le8(min)]).i.c, min);
  assert.throws(() => Y.le8(2 ** 53), /BigInt/);
  const s = { R: { rax: 85, rbx: 0x1000, rbp: 0x2000 }, pc: 0, zf: 1, M: { 0x1ff8: 0x77 } };
  const lettura = Y.decodifica([0x40, 5, 248, 255, 255, 255, 255, 255, 255, 255]).i;
  assert.equal(lettura.c, -8);
  const leggi = Y.esegui(lettura, s);
  assert.equal(leggi.f.valE, 0x1ff8);
  assert.equal(leggi.f.dstM, 'rax');
  assert.equal(leggi.R.rax, 0x77);
  assert.equal(leggi.zf, 1);
  const scrivi = Y.esegui({ n: 'rm', a: 'rax', b: 'rbx', c: 24 }, s);
  assert.equal(scrivi.M[0x1018], 85);
  assert.equal(s.M[0x1018], undefined);
  assert.equal(s.R.rax, 85);
  const sub = Y.esegui(Y.decodifica([0x61, 0x23]).i, { ...s, pc: 0x14, R: { rdx: 0x200, rbx: 0x100 } });
  assert.equal(sub.R.rdx, 0x100);
  assert.equal(sub.zf, 0);
  assert.equal(sub.pc, 0x16);
  assert.equal(Y.byteIst({ n: 'je', c: 10 + 9 + 1 }).map(Y.esa2).join(' '), '73 14 00 00 00 00 00 00 00');
  // Laboratorio 14. Si riparte dai byte, senza passare attraverso il codificatore.
  const codice = [48, 240, 5, 0, 0, 0, 0, 0, 0, 0, 48, 243, 7, 0, 0, 0, 0, 0, 0, 0, 96, 3, 0];
  let cpu = { R: {}, M: {}, pc: 0, zf: 1 };
  for (const pc of [0, 10, 20, 22]) {
    assert.equal(cpu.pc, pc);
    cpu = Y.esegui(Y.decodifica(codice.slice(pc)).i, cpu);
    assert.equal(cpu.zf, pc < 20 ? 1 : 0);
  }
  assert.equal(cpu.f.codiceStato, 'SHLT');
  assert.equal(cpu.R.rax, 12);
  assert.equal(cpu.R.rbx, 7);
  for (const b of [16, 32, 88]) for (const d of [4, 0, -8]) {
    const { passi, esito } = lab(3, { b, d });
    const dati = Array.from({ length: 8 }, (_, j) => 3 * (b + d + j) % 256);
    assert.equal(esito, dati[0]);
    assert.equal(valore(passi[5], 'r2'), '0x' + dati.reverse().map(Y.esa2).join(''));
    assert.equal(valore(passi[5], 'r3'), '0x4A');
  }
  for (const op of ['mr', 'rm', 'halt', 'ris', 'fun', 'reg']) for (const a of [0, 1, 40, 56, 57, 63, 64]) {
    const { passi, esito } = lab(4, { op, a });
    const mem = ['mr', 'rm'].includes(op);
    assert.equal(esito, mem ? a <= 56 ? 'SAOK' : 'SADR' : op === 'halt' ? 'SHLT' : 'SINS');
    assert.equal(valore(passi[4], 'b4'), mem ? a <= 56 ? 'abilitata' : 'bloccata' : 'nessuna richiesta');
  }
  for (const a of [5, 3, 8]) for (const b of [3, 8]) for (const t of [100, 512]) {
    const { esito, passi } = lab(5, { a, b, t });
    assert.equal(valore(passi[3], 'ra'), String(a));
    assert.equal(valore(passi[3], 'zf'), '1');
    assert.equal(valore(passi[4], 'ra'), Y.num(a - b));
    assert.equal(valore(passi[4], 'zf'), a === b ? '1' : '0');
    assert.equal(valore(passi[4], 'pc'), '0x16');
    assert.equal(esito, a === b ? Y.esa(t) : '0x1F');
  }
  for (const pc of [64, 236, 496]) for (const n of [0, 3, 6]) for (const z of [0, 1]) {
    const { passi, esito } = lab(6, { pc, n, z }), fine = pc + 19 + n;
    assert.equal(esito, Y.esa(fine));
    const contatori = [pc, pc + 10, pc + 19, fine, fine + 1, pc + 10, pc + 19, fine + 1, fine + 1];
    passi.forEach((p, k) => assert.equal(valore(p, 'c1'), Y.esa(contatori[k])));
    assert.equal(valore(passi[6], 'b1'), '73 ' + Y.esa2(fine % 256) + ' ' + Y.esa2(fine >> 8) + ' 00 00 00 00 00 00');
    assert.equal(passi[8].calc, 'ZF = ' + z + ' · PC dopo il salto = ' + Y.esa(z ? fine : pc + 19));
  }
}

function verificaCapitolo34() {
  const Y = SL.isa, lab = (n, p) => SL.unita['3.4.' + n].lab.costruisci(p);
  const valore = (passo, id) => passo.els.find(e => e.id === id).txt;
  const risposta = p => p.chiedi.o[p.chiedi.g];
  // Dispensa, pp. 290–291 e 298. I valori pronti non sovrascrivono lo stato di partenza.
  const partenza = () => ({ R: {}, M: {}, pc: 0, zf: 1 });
  let cpu = Y.esegui({ n: 'ir', b: 'rbx', c: 0x100 }, partenza());
  cpu = Y.esegui({ n: 'ir', b: 'rdx', c: 0x200 }, cpu);
  const sub = { n: 'sub', a: 'rdx', b: 'rbx' }, f = Y.fasi(sub, cpu);
  assert.deepEqual([cpu.pc, cpu.R.rdx, cpu.zf], [0x14, 0x200, 1]);
  assert.deepEqual([f.pcNuovo, f.valE, f.zf], [0x16, 0x100, 0]);
  cpu = Y.esegui(sub, cpu);
  assert.deepEqual([cpu.pc, cpu.R.rdx, cpu.zf], [0x16, 0x100, 0]);
  cpu = Y.esegui({ n: 'je', c: 100 }, cpu);
  assert.deepEqual([cpu.pc, cpu.R.rdx, cpu.zf], [0x1f, 0x100, 0]);
  const dopo = Y.esegui({ n: 'rm', a: 'rbx', b: 'rdx', c: 0 }, cpu);
  assert.equal(cpu.M[0x100], undefined);
  assert.deepEqual([dopo.pc, dopo.M[0x100], dopo.R.rdx, dopo.zf], [0x29, 0x100, 0x100, 0]);
  // Laboratorio 15. Tutti gli indirizzi della consegna sono decimali.
  for (const x of [5, 3]) {
    const codice = [{ n: 'ir', b: 'rax', c: x }, { n: 'ir', b: 'rbx', c: 3 },
      { n: 'sub', a: 'rax', b: 'rbx' }, { n: 'je', c: 100 }];
    let s = partenza();
    for (const [k, i] of codice.entries()) {
      s = Y.esegui(i, s);
      assert.equal(s.f.valP, [10, 20, 22, 31][k]);
      assert.equal(s.f.mem, null);
      if (k === 2) assert.deepEqual([s.f.valA, s.f.valB, s.f.valE], [x, 3, x - 3]);
    }
    assert.deepEqual([s.pc, s.R.rax, s.zf], x === 5 ? [31, 2, 0] : [100, 0, 1]);
  }
  for (const a of [9, 4, -2]) for (const b of [4, 9]) {
    const { passi, esito } = lab(1, { a, b });
    assert.equal(esito, b);
    assert.equal(valore(passi[4], 'svalE'), Y.num(b - a));
    for (const [k, passo] of passi.entries()) {
      assert.equal(valore(passo, 'rb'), Y.num(k < 5 ? b : b - a));
      assert.equal(valore(passo, 'cc'), k < 5 || b === a ? '1' : '0');
      assert.equal(valore(passo, 'pc'), k < 5 ? '0x40' : '0x42');
    }
  }
  for (const op of ['rr', 'ir', 'mr', 'rm', 'add']) for (const b of [112, 512]) for (const v of [43, 7]) {
    const { passi, esito } = lab(2, { op, b, v });
    const mem = op === 'mr' || op === 'rm';
    assert.equal(esito, mem ? b + 8 : op === 'rr' ? b : op === 'ir' ? 291 : b + v);
    assert.equal(risposta(passi[0]), op === 'rr' ? '0' : op === 'add' ? 'valA' : 'valC');
    assert.equal(valore(passi[4], 'rw'), op === 'rm' ? 'nessuna scrittura' : 'RAX ← ' + Y.esa(op === 'mr' ? 85 : esito));
    assert.equal(valore(passi[4], 'mi'), mem ? Y.esa(b + 8) : 'inattiva');
  }
  const carico = Y.esegui({ n: 'mr', a: 'rax', b: 'rax', c: 8 }, { ...partenza(), R: { rax: 32 }, M: { 40: 85 } });
  assert.equal(carico.f.valB, 32);
  assert.equal(carico.R.rax, 85);
  for (const f of [85, 110]) for (const m of [20, 60, 95]) for (const s of [25, 60, 80]) {
    const { passi, esito } = lab(3, { f, m, s });
    assert.equal(esito, f + 30 + 45 + Math.max(m, s) + 15);
    assert.equal(risposta(passi[2]), s === m ? 'Entrambe' : s > m ? 'Solo l’operazione aritmetica' : 'Solo il carico');
    assert.equal(valore(passi[3], 'b4'), '·');
    assert.equal(risposta(passi[3]), esito + ' ps');
    assert.equal(valore(passi[4], 'b4'), esito + ' ps');
  }
  for (const op of ['mr', 'rm']) for (const b of [96, 512]) for (const v of [43, 7]) for (const m of [81, 9, 43]) {
    const { passi, esito } = lab(4, { op, b, v, m }), lettura = op === 'mr';
    assert.equal(esito, (lettura ? 'R' : 'W') + Y.esa(b + 8));
    assert.equal(valore(passi[4], 'srw'), lettura ? '1 · 0' : '0 · 1');
    assert.equal(valore(passi[4], 'sdstE'), 'F');
    assert.equal(valore(passi[4], 'sdstM'), lettura ? 'rA = RAX' : 'F');
    for (const [k, passo] of passi.entries()) {
      assert.equal(valore(passo, 'ra'), Y.esa(k < 5 || !lettura ? v : m));
      assert.equal(valore(passo, 'mm'), Y.esa(k < 5 || lettura ? m : v));
      assert.equal(valore(passo, 'pc'), k < 5 ? '0x40' : '0x4A');
      assert.equal(valore(passo, 'zf'), '1');
    }
  }
  for (const a of [2, 4, 6, 8]) for (const l of [0, 3, 6]) for (const t of [55, 60, 70, 80]) {
    const { passi, esito } = lab(5, { a, l, t });
    const singolo = 240 * (a + l), multi = a * (3 * t) + l * (5 * t);
    assert.equal(esito, multi === singolo ? 'pari' : multi < singolo ? 'multi' : 'seq');
    assert.equal(valore(passi[4], 'b2'), singolo + ' ps');
    assert.equal(valore(passi[4], 'b4'), multi + ' ps');
    assert.equal(valore(passi[4], 'b6').includes('≈'), singolo * 100 % (3 * a + 5 * l) !== 0);
    assert.equal(passi[2].els.some(e => e.id === 'bm'), false);
  }
  carica('prove/3.4');
  for (let v = 1; v <= 999; v++) {
    const prova = SL.componiProva('3.4', v), cerca = n => prova.find(q => q.u === '3.4.' + n);
    const periodo = cerca(3), [f, g, alu, s, m, r] = periodo.d.match(/\d+/g).map(Number);
    assert.equal(periodo.giuste[0], String(f + g + alu + Math.max(s, m) + r));
    const tempo = cerca(5), [a, l, ts, ca, cl, tm] = tempo.d.match(/\d+/g).map(Number);
    const singolo = (a + l) * ts, multi = (ca * a + cl * l) * tm;
    if (tempo.o) {
      const prima = tempo.o.find(o => o.ok).t;
      assert.equal(prima, singolo === multi ? 'Terminano insieme' : singolo < multi ? 'La CPU a ciclo singolo' : 'La CPU multiciclo');
    } else assert.equal(tempo.giuste[0], String(tempo.d.includes('sulla CPU multiciclo') ? multi : singolo));
  }
}

function verificaCapitolo35() {
  const lab = (i, p) => SL.unita['3.5.' + i].lab.costruisci(p);
  const valore = (passo, id) => passo.els.find(e => e.id === id).txt;
  const risposta = p => p.chiedi.o[p.chiedi.g];
  // Una riga per istruzione, un passo per ciclo, un riepilogo alla fine.
  for (const k of [3, 5]) for (const n of [1, 3, 4, 7]) for (const t of [40, 60, 120]) {
    const { passi, esito } = lab(1, { n, k, t });
    const fine = n + k - 1;
    assert.equal(esito, fine);
    assert.equal(passi.length, fine + 1);
    for (let c = 1; c <= fine; c++) {
      const passo = passi[c - 1];
      assert.equal(passo.hud[1][1], String(Math.max(0, c - k + 1)));
      assert.equal(passo.hud[2][1], c * t + ' ps');
      for (let i = 0; i < n; i++) for (let j = 1; j <= k; j++) {
        assert.equal(valore(passo, 'd' + i + '_' + (i + j)), i + j <= c ? String(j) : '·');
      }
    }
    assert.equal(valore(passi[fine], 'b1'), k + ' cicli · ' + k * t + ' ps');
    assert.equal(valore(passi[fine], 'b4'), fine + ' × ' + t + ' = ' + fine * t + ' ps');
  }
  for (const n of [3, 5]) for (let c = 2; c <= 8; c++) {
    const { passi, esito } = lab(2, { n, c });
    const posto = (ciclo, j) => ciclo - j > 0 && ciclo - j <= n ? 'I' + (ciclo - j) : 'vuoto';
    for (const [k, ciclo] of [c - 1, c, c, c + 1, c].entries()) {
      for (let j = 0; j < 5; j++) assert.equal(valore(passi[k], 's' + j), posto(ciclo, j));
    }
    assert.equal(esito ? 'I' + esito : 'vuoto', posto(c, 2));
    assert.equal(risposta(passi[0]), c > 5 ? 'È già uscita' : 'Stadio ' + 'FDEMW'[c - 1]);
    assert.equal(risposta(passi[2]), posto(c + 1, 2).replace('vuoto', 'Nessuna'));
    assert.ok(passi.filter(p => p.chiedi).every(p => p.chiedi.o.length >= 2));
  }
  for (const [h, esito] of Object.entries({ dati: 'dati', no: 'nessuna', flag: 'dati', salto: 'controllo' })) {
    const t = lab(3, { h });
    assert.equal(t.esito, esito);
    if (h === 'flag') assert.equal(risposta(t.passi[0]), '1');
    if (h === 'salto') assert.match(valore(t.passi[3], 'b3'), /cicli 3 e 4.*ciclo 5/);
    if (h === 'dati') assert.match(valore(t.passi[3], 'b3'), /ciclo 3 al ciclo 6/);
  }
  // Dopo W è permessa la lettura dal ciclo seguente. Si simula ogni ingresso
  // provando un ciclo alla volta e si controllano le uscite effettive.
  for (const n of [6, 12, 24, 48]) for (const l of [0, 1, 2]) for (const s of [0, 1, 2]) {
    const t = SL.unita354.traccia({ n, l, s });
    const { passi, esito } = lab(4, { n, l, s });
    assert.equal(t.legami.filter(([a, b]) => b - a === 1).length, l);
    assert.equal(t.legami.filter(([a, b]) => b - a === 2).length, s);
    const scritture = [];
    let prossimo = 1;
    for (let i = 1; i <= n; i++) {
      const sorgenti = t.legami.filter(([, dest]) => dest === i);
      while (sorgenti.some(([a]) => scritture[a] >= prossimo + 1)) prossimo++;
      scritture[i] = prossimo + 4;
      assert.equal(t.F[i], prossimo++);
    }
    assert.equal(esito, scritture[n]);
    const celle = passi[7].els.filter(e => e.t === 'cella');
    assert.equal(celle.length, esito);
    celle.forEach((e, j) => assert.equal(e.st, j < 4 ? 'att' : scritture.includes(j + 1) ? 'on' : 'err'));
    assert.equal(valore(passi[7], 'r2').includes('≈'), (1000 * esito) % n !== 0);
    if (SL.descrivi) assert.ok(SL.descrivi(passi[7].els).includes('cicli totali: ' + esito));
  }
  assert.equal(lab(4, { n: 12, l: 1, s: 1 }).esito, 21);
  const insieme = SL.unita354.traccia({ n: 6, l: 2, s: 2 });
  assert.deepEqual(Array.from(insieme.F).slice(1), [1, 5, 9, 10, 13, 14]);
  assert.deepEqual(Array.from(insieme.attese), [3, 3, 2, 0]);
  assert.equal(insieme.C, 18);
  carica('prove/3.5');
  for (let v = 1; v <= 999; v++) {
    const prova = SL.componiProva('3.5', v);
    const legame = prova.find(q => q.u === '3.5.3');
    if (legame.d.includes('`je ')) {
      assert.match(legame.d, /esecuzione della somma/);
      assert.equal(legame.o.find(o => o.ok).t, 'Una dipendenza del controllo');
    } else if (legame.giuste) {
      const [a, b] = legame.d.match(/\d+/g).map(Number);
      assert.equal(+legame.giuste[0], a + 4 - (b + 1));
    }
    const misura = prova.find(q => q.u === '3.5.4');
    const [n, l, s] = misura.d.match(/\d+/g).map(Number);
    const cicli = n + 4 + 3 * l + 2 * s;
    assert.equal(+misura.giuste[0], misura.d.includes('CPI') ? cicli / n : cicli);
  }
}

function verificaCapitolo36() {
  const lab = (i, p) => SL.unita['3.6.' + i].lab.costruisci(p);
  const valore = (passo, id) => passo.els.find(e => e.id === id).txt;
  for (const n of [3, 6]) for (let c = 4; c <= 7; c++) {
    const { passi, esito } = lab(1, { n, c });
    const finale = passi.at(-1);
    for (let j = 0; j < 5; j++) {
      const i = c + 1 - j;
      assert.equal(valore(finale, 'b' + j), i > n ? 'vuoto' : 'I' + i);
      if (j) assert.equal(valore(finale, 'b' + j), valore(finale, 'a' + (j - 1)));
    }
    assert.equal(esito, c - 3 > n ? 0 : c - 3);
    assert.ok(SL.unita['3.6.1'].lab.previsione.opzioni({ n, c }).length >= 2);
  }
  for (const [k, attesi] of Object.entries({ op: [0x42, 0x1f2], mr: [0x4a, 0x1fa], je1: [0x100, 0x100], je0: [0x49, 0x1f9] })) {
    for (const [g, atteso] of attesi.entries()) {
      const { passi, esito } = lab(2, { k, g });
      assert.equal(esito, atteso);
      assert.equal(valore(passi[2], 'pc'), SL.isa.esa(atteso));
      assert.equal(valore(passi[3], 'mi'), 'legge da ' + SL.isa.esa(atteso));
      assert.match(passi[3].testo, k.startsWith('je') ? /prelievo avviene al ciclo 5/ : /entra.*ciclo 3/);
    }
  }
  for (const [k, somma] of [0, 0, 10, 13].entries()) {
    const { passi, esito } = lab(3, { k });
    const f = passi.at(-1);
    assert.equal(esito, somma);
    assert.equal(valore(f, 'b3'), String(somma));
    assert.equal(valore(f, 'd' + (2 + k) + '_' + (4 + k)), 'D');
    assert.equal(valore(f, 'd' + (2 + k) + '_' + (7 + k)), 'W');
    assert.equal(valore(f, 'd' + (3 + k) + '_' + (8 + k)), 'W');
    assert.ok(passi[0].testo.includes(SL.isa.esa(20 + k)));
  }
  // Ogni lettura in D deve seguire l’ultima scrittura in W, anche fra gruppi.
  for (const [ordine, gruppo] of [['vicino', 'L---UI'], ['separa', 'LI--U']]) {
    for (let g = 1; g <= 10; g++) {
      const t = SL.unita364.traccia(ordine, g);
      const attesa = gruppo.repeat(g);
      assert.equal(t.seq.map(n => n === 'nop' ? '-' : n[0]).join(''), attesa);
      assert.equal(t.cicli, attesa.length + 4);
      assert.equal(t.nop, attesa.length - 3 * g);
      let rax = 0, rcx = 0;
      t.righe.forEach(r => {
        if (r.n.startsWith('L')) rax = r.da + 4;
        if (r.n.startsWith('U')) {
          assert.ok(r.da + 1 > Math.max(rax, rcx));
          rcx = r.da + 4;
        }
      });
      if (g <= 2) assert.equal(lab(4, { ordine, g }).esito, t.cicli);
    }
  }
  for (const g of [2, 4, 8]) for (const t of [50, 65, 80]) {
    const { passi, esito } = lab(5, { g, t });
    const fine = passi.at(-1);
    assert.equal(esito, g * t);
    for (const [r, gruppo] of ['L---UI', 'LI--U'].entries()) {
      const attesi = Array.from('....' + gruppo.repeat(g), c => c === '.' ? 'att' : c === '-' ? 'err' : 'on');
      const celle = fine.els.filter(e => e.t === 'cella' && e.id.startsWith('s' + r + '_'));
      assert.deepEqual(Array.from(celle, e => e.st), attesi);
      assert.equal(valore(fine, 'b' + (4 + r)).includes('≈'), (1000 * attesi.length) % (3 * g) !== 0);
    }
    if (SL.descrivi) assert.match(SL.descrivi(fine.els), /L, nop, nop, nop, U, I.*L, I, nop, nop, U/);
  }
  const arrotondamento = SL.unita['3.6.5'].bilancio.esercizi[1];
  assert.deepEqual(Array.from(arrotondamento.giuste), ['1.176']);
  carica('prove/3.6');
  for (let v = 1; v <= 999; v++) {
    const prova = SL.componiProva('3.6', v);
    const misura = prova.find(q => q.u === '3.6.5');
    const [g, t] = misura.d.match(/\d+/g).map(Number);
    const a = 6 * g + 4, b = 5 * g + 4;
    if (misura.d.includes('millesimo')) {
      const [num, den] = misura.d.includes('accelerazione') ? [a, b] : [misura.d.includes('versione originale') ? a : b, 3 * g];
      const valoreAtteso = Math.round(num * 1000 / den) / 1000;
      assert.ok(misura.giuste.length > 0 && misura.giuste.every(s => +s === valoreAtteso));
    } else {
      assert.equal(+misura.giuste[0], (misura.d.includes('risparmia') ? a - b : a) * t);
    }
  }
}

function verificaCapitolo41() {
  const lab = (i, p) => SL.unita['4.1.' + i].lab.costruisci(p);
  const elemento = (passo, id) => passo.els.find(e => e.id === 'q' + id).txt;
  const hex = n => '0x' + n.toString(16).toUpperCase();
  assert.equal(SL.kern.ripresa('pf', 0), 0);
  assert.equal(SL.kern.ripresa('abort', 0), 'nessuna');
  for (const pc of [0x1010, 0x2040, 0x40f8]) {
    for (const [evento, ripresa] of [['irq', pc + 4], ['bp', pc + 1], ['pf', pc], ['abort', 'nessuna']]) {
      const t = lab(2, { evento, pc });
      assert.equal(t.esito, ripresa);
      assert.equal(elemento(t.passi.at(-1), 's'), evento === 'abort' ? 'non affidabile' : hex(ripresa));
      if (evento === 'irq' || evento === 'pf') assert.equal(lab(1, { evento, pc }).esito, ripresa);
    }
  }
  for (const v of [33, 48, 128]) for (const via of ['hw', 'int']) for (const dpl of [0, 3]) {
    const { passi, esito } = lab(3, { via, v, dpl });
    const gp = via === 'int' && dpl === 0;
    assert.equal(esito, gp ? 'gp' : 'ok');
    assert.equal(passi.at(-1).hud[1][1], hex(0x4000 + 16 * v));
    assert.equal(elemento(passi.at(-1), 'p'), gp ? '#GP · 0x81A0' : 'RIP = ' + hex(0x8000 + 32 * v));
  }
  for (const k of [2, 4, 6]) for (const r of [12, 30]) {
    const { passi, esito } = lab(4, { k, r });
    const fin = passi.at(-1);
    assert.equal(esito, r + k - 1);
    assert.equal(+passi[4].hud[1][1], esito);
    assert.equal(+fin.hud[1][1], r + 6);
    assert.equal(elemento(fin, 'c'), hex(0x1000 + 4 * (k - 1)));
    assert.equal(+elemento(fin, 'b'), 6 - k);
    for (let j = 1; j <= 6; j++) {
      assert.equal(elemento(passi[4], 'i' + j), j < k ? 'ritirata' : j === k ? 'fault' : 'scartata');
      assert.equal(elemento(fin, 'i' + j), j < k ? 'ritirata' : j === k ? 'ripetuta' : 'completata');
    }
  }
  for (const r of [0x2000, 0x2008]) for (const e of ['pf', 'de']) for (const n of [4, 8, 15]) {
    const { passi, esito } = lab(5, { r, e, n });
    const fin = passi.at(-1), hw = e === 'pf' ? 48 : 40;
    assert.equal(esito, 0x1fd0 - 8 * n);
    assert.deepEqual(Array.from(passi, f => +f.hud[1][1]), [r, 0x2000, 0x1fd8, 0x1fd0, esito, esito]);
    assert.equal(+fin.hud[2][1], r - esito);
    assert.equal(elemento(fin, 'b1'), hw + ' byte');
    assert.equal(elemento(fin, 'b2'), 0x2000 - esito - hw + ' byte');
    if (SL.descrivi) {
      const txt = SL.descrivi(fin.els);
      assert.match(txt, /0x1FF8, SS.*0x1FF0, RSP.*0x1FE8, RFLAGS.*0x1FE0, CS.*0x1FD8, RIP/);
      assert.ok(txt.includes(e === 'pf' ? '0x1FD0, codice di errore' : '0x1FD0, 0 (dallo stub)'));
      assert.ok(txt.includes(hex(esito) + ' (cima, RSP)'));
    }
  }
  for (const r of [37, 120]) for (const salva of ['si', 'no']) {
    const { passi, esito } = lab(6, { salva, r });
    assert.equal(esito, salva === 'si' ? r : 255);
    assert.deepEqual(Array.from(passi, f => +elemento(f, 'a')), [r, r, r, 255, esito, esito, esito]);
    assert.equal(elemento(passi[3], 'd'), salva === 'si' ? String(r) : 'assente');
    assert.equal(elemento(passi[5], 'b'), '0x4010');
  }
  for (const q of [3, 4, 5, 7]) for (const iflag of ['uno', 'zero']) {
    const { passi, esito } = lab(7, { iflag, q });
    const n = q > 4 && iflag === 'uno', fin = passi.at(-1);
    assert.equal(esito, n ? 'subito' : 'dopo');
    assert.deepEqual(Array.from(passi, f => +elemento(f, 'f3')), n ? [0, 1, 1, 1, 2, 1, 0] : [0, 1, 1, 1, 1, 0, 1, 0]);
    assert.equal(passi[5].hud[0][1], n ? 'gestore A' : 'programma');
    if (!n) {
      assert.match(elemento(passi[5], 'r'), /pendente/);
      assert.match(elemento(passi[6], 'r'), /in servizio/);
      assert.doesNotMatch(passi[6].esito[0], /pendente/);
    }
    assert.equal(elemento(fin, 'r'), 'servita');
    assert.deepEqual(Array.from(fin.hud, h => h[1]), ['programma', '1', '0']);
    if (SL.descrivi) assert.match(SL.descrivi(fin.els), /frame sulla pila: 0.*programma.*IF = 1.*seconda richiesta: servita/);
  }
  carica('prove/4.1');
  for (let v = 1; v <= 999; v++) {
    const prova = SL.componiProva('4.1', v);
    const q = prova.find(x => x.u === '4.1.7');
    if (!q.o) {
      const priorita = q.d.match(/-?\d+/g).map(Number);
      assert.ok(priorita.length === 4 && priorita.every(p => p > 0));
      const ingressi = priorita.filter((p, i) => p > Math.max(...priorita.slice(0, i)));
      assert.equal(+q.giuste[0], ingressi.length);
    }
  }
}

function verificaCapitolo42() {
  const lab = (i, p) => SL.unita['4.2.' + i].lab.costruisci(p);
  const elemento = (passo, id) => passo.els.find(e => e.id === 'q' + id);
  const testo = (passo, id) => elemento(passo, id).txt;
  for (const [s, nr, ruolo] of [['read', 0, 'r'], ['write', 1, 'w'], ['exit', 60, 'x']]) {
    for (const a of [0, 3, 7]) {
      const { esito, passi } = lab(1, { s, a });
      assert.equal(esito, ruolo);
      assert.equal(testo(passi[0], 'a'), String(nr));
      assert.equal(testo(passi[1], 'c'), '0x4012');
      assert.equal(testo(passi[2], 'e'), s);
      assert.equal(testo(passi.at(-1), 'a'), s === 'exit' ? 'nessun ritorno' : 'RAX = 8');
    }
  }
  for (const fd of ['ok', 'ro', 'bad']) for (const n of [2, 4, 8]) {
    const { esito, passi } = lab(2, { fd, n });
    assert.equal(esito, fd === 'ok' ? n : -9);
    for (const [j, f] of passi.entries()) {
      const leggiCelle = pre => Array.from({ length: 8 }, (_, i) => testo(f, pre + i)).join('');
      assert.equal(leggiCelle('b'), 'COMPUTER');
      assert.equal(leggiCelle('p'), (j >= 3 && fd === 'ok' ? 'COMPUTER'.slice(0, n) : '').padEnd(8, '·'));
    }
    assert.equal(testo(passi[2], 't'), { ok: 'pipe, in scrittura', ro: 'pipe, in lettura', bad: 'voce vuota' }[fd]);
  }
  for (const n of [12, 20]) for (const cap of [5, 8, 20]) for (const esito of ['ok', 'errore']) {
    const p = { esito, n, cap }, t = lab(3, p);
    const k = esito === 'ok' ? Math.min(n, cap) : 0;
    assert.equal(t.esito, k === n ? 'fine' : (0x5000 + k) + ':' + (n - k));
    const q = t.passi[1].chiedi;
    assert.equal(q.o[q.g], String(k));
    assert.equal(new Set(q.o).size, q.o.length);
    const ultimo = t.passi.at(-1);
    assert.equal(+ultimo.hud[2][1], n - k);
    assert.equal(ultimo.els.filter(e => e.t === 'cella' && e.st === 'on').length, k);
    if (k) {
      let giri = 0;
      for (let resto = n; resto > 0; resto -= cap) giri++;
      assert.equal(SL.unita423.conti(p).giri, giri);
    }
    if (SL.descrivi && k === 5) assert.match(SL.descrivi(ultimo.els), /indice 5 e indirizzo 0x5005/);
  }
  for (const modo of ['blocco', 'subito']) for (const t of [0, 3, 5, 9]) {
    const { esito, passi } = lab(4, { modo, t });
    const attesa = t > 0 && modo === 'blocco', fine = attesa ? t + 1 : 0;
    assert.equal(esito, fine);
    for (const [i, f] of passi.entries()) {
      const ora = parseInt(f.hud[1][1], 10);
      const byte = t > 0 && ora >= t && (!attesa || ora < fine);
      assert.equal(+testo(f, 'q2'), Number(byte));
      const risultato = !i || ora < fine ? '·' : t === 0 ? '0' : attesa ? '1' : '−11';
      assert.equal(testo(f, 'q3'), 'RAX = ' + risultato);
      // Il diagramma deve fermarsi all’istante corrente anche fra due tacche.
      const origine = elemento(f, 'k0').x + 4, scala = (elemento(f, 'k14').x + 4 - origine) / 14;
      for (const e of f.els.filter(x => /^qs\d/.test(x.id))) assert.ok(e.x + e.w <= origine + scala * ora);
    }
    if (attesa) {
      assert.equal(testo(passi[3], 'q1'), 'pronto');
      assert.equal(testo(passi[4], 'q1'), 'in esecuzione');
      if (SL.descrivi) assert.ok(SL.descrivi(passi.at(-1).els).includes('Pronto da ' + t + ' a ' + fine + ' ms'));
    }
  }
  for (const [chi, bit] of [['owner', 0o400], ['group', 0o040], ['other', 0o004]]) {
    for (let m = 0; m < 512; m++) {
      const perm = m.toString(8).padStart(3, '0');
      assert.equal(SL.unita425.ammesso({ chi, perm }), !!(m & bit));
      if (['600', '640', '644', '004'].includes(perm)) assert.equal(lab(5, { chi, perm }).esito, m & bit ? 3 : -13);
    }
  }
}

function verificaCapitolo43() {
  const lab = (i, p) => SL.unita['4.3.' + i].lab.costruisci(p);
  const testo = (passo, id) => passo.els.find(e => e.id === 'q' + id).txt;
  for (const t of [1, 2, 3, 4, 5, 6]) {
    const { passi, esito } = lab(1, { t, d: 0x7C });
    const ciclo = t < 4 ? 4 : t;
    assert.equal(esito, ciclo);
    assert.equal(testo(passi[2], 'q3'), t < 4 ? '·' : '0x7C');
    assert.equal(testo(passi[3], 'q3'), '0x7C');
    assert.equal(passi.at(-1).els.filter(e => /^qst\d+$/.test(e.id)).length, ciclo - t + 1);
    assert.equal(testo(passi.at(-1), 'c' + ciclo), '1');
    assert.equal(testo(passi.at(-1), 'q2'), 'READY = 0');
    assert.equal(testo(passi.at(-1), 'q3'), '·');
    assert.equal(testo(passi.at(-1), 'q4'), 'ha 0x7C');
  }
  for (const p of [4, 8, 16]) for (const t of [16, 19, 22, 24, 37]) {
    let n = 1;
    while (n * p < t) n++;
    const { passi, esito } = lab(2, { t, p });
    assert.equal(esito, n * p - t);
    assert.equal(passi[1].els.filter(e => /^qp\d+$/.test(e.id)).length, n - 1);
    assert.equal(passi[2].els.filter(e => /^qp\d+$/.test(e.id)).length, n);
    assert.equal(passi.at(-1).hud[2][1], 4 * n + ' cicli');
    assert.equal(testo(passi.at(-1), 'q3'), (t + 2) + ' µs (+2 µs)');
    if (t === 22 && p === 4) assert.match(passi.at(-1).testo, /stesso istante.*quanto un interrupt/);
  }
  for (const modo of ['fronte', 'livello']) for (const ack of ['prima', 'dopo']) {
    const { passi, esito } = lab(3, { modo, ack, q: 11 });
    const altra = modo === 'livello' && ack === 'dopo';
    assert.equal(esito, altra ? 'si' : 'no');
    assert.equal(testo(passi[2], 'e'), '43 × 16 = 688 byte');
    assert.equal(testo(passi[4], 'a'), 'a riposo');
    assert.equal(testo(passi[4], 'h'), '1');
    assert.equal(testo(passi[4], 'd'), altra ? 'pendente' : 'libero');
    assert.equal(passi.filter(f => testo(f, 'g') === 'legge DATA').length, 1);
    assert.equal(testo(passi.at(-1), 'h'), altra ? '2' : '1');
    assert.equal(testo(passi.at(-1), 'd'), 'libero');
    assert.match(testo(passi.at(-1), 'g'), /IF = 1/);
  }
  for (const [n, b, gruppi] of [[9, 8, 2], [25, 4, 7], [40, 8, 5], [40, 1, 40]]) {
    for (const [ack, stato] of [[0, 5], [1, 4], [4, 1], [5, 0]]) {
      const { passi, esito } = lab(4, { n, b, ack });
      const domanda = passi[0].chiedi;
      assert.ok(new Set(domanda.o).size >= 2);
      assert.equal(domanda.o[domanda.g], String(gruppi));
      assert.equal(passi[2].hud[1][1], '·');
      assert.equal(passi[3].hud[1][1], String(40 * gruppi + 3 * n));
      assert.equal(esito, stato);
      assert.equal(passi.at(-1).esito[1], ack === 1 ? 'si' : 'no');
    }
  }
}

function verificaCapitolo44() {
  const lab = (i, p) => SL.unita['4.4.' + i].lab.costruisci(p);
  const testo = (passo, id) => passo.els.find(e => e.id === id).txt;
  for (const [a, dest] of [[0, 'ram'], [127, 'ram'], [128, 'ctl'], [143, 'ctl'], [144, 'no'], [255, 'no']]) {
    assert.equal(SL.unita441.dest(a), dest);
  }
  for (const cmd of ['r', 'w']) for (const [a, dato] of [[36, '0x24'], [132, '0x84'], [144, null]]) {
    const { passi } = lab(1, { a, cmd, master: 'ctl' });
    assert.equal(testo(passi[1], 'qb'), 'ha il turno');
    assert.equal(testo(passi[4], 'qc'), 'bus libero');
    assert.equal(testo(passi[4], 'qg'), dato ? (cmd === 'r' ? dato : '0xA5') + ' · ACK' : 'errore di indirizzo');
  }
  for (const [t, tot] of [['bus', 400], ['link', 800], ['ddr', 1600]]) {
    const { passi } = lab(2, { w: 32, f: 100, t });
    const fine = passi.at(-1);
    assert.equal(fine.hud[2][1], tot + ' MB/s');
    for (const id of ['qd0', 'qd1']) assert.equal(testo(fine, id), tot / 2 + ' MB/s');
  }
  for (const [n, w] of [[2, 0], [4, 2], [6, 2]]) for (const modo of ['singole', 'raffica']) {
    const { passi, esito } = lab(3, { n, w, modo });
    const fine = passi.at(-1);
    const cicli = fine.els.filter(e => /^c\d+$/.test(e.id)).map(e => e.txt).join('');
    const richiesta = 'I' + 'A'.repeat(w);
    assert.equal(cicli, modo === 'singole' ? (richiesta + 'D').repeat(n) : richiesta + 'D'.repeat(n));
    assert.equal(esito, cicli.length);
    assert.equal(fine.hud[2][1], String(4 * n));
    assert.ok(fine.testo.includes(' ' + 10 * esito + ' ns.'));
  }
  for (const [pol, ordine] of [['rr', 'CAB'], ['fissa', 'ABC']]) {
    const { passi, esito } = lab(4, { pol, last: 'B', oss: 'B' });
    for (let i = 0; i < 3; i++) {
      const passo = passi[2 + i];
      if (pol === 'rr') assert.equal(testo(passo, 'ar1'), ordine[i]);
      for (let j = 0; j < 3; j++) assert.equal(testo(passo, 'r' + ordine[j]), j <= i ? 'servito' : 'in attesa');
    }
    assert.equal(esito, pol === 'rr' ? 10 : 5);
    assert.equal(passi.at(-1).hud[2][1], 'dopo ' + (esito + 5) + ' cicli');
  }
  for (const [usc, durata] of [['solo', 29], ['stessa', 37], ['distinta', 29]]) {
    const { passi, esito } = lab(5, { b: 64, q: 2, usc });
    assert.equal(esito, durata);
    assert.equal(testo(passi[3], 'qp'), 'pronto');
    assert.equal(testo(passi[3], 'qr'), '·');
    assert.equal(testo(passi[4], 'qr'), 'ricevuto');
    assert.equal(passi[4].hud[0][1], durata + ' µs');
    assert.equal(testo(passi[5], 'qq2'), (durata - 13) + ' µs');
  }
}

function verificaCapitolo45() {
  const lab = (i, p) => SL.unita['4.5.' + i].lab.costruisci(p);
  const el = (passo, id) => passo.els.find(e => e.id === id);
  const risposta = q => q.o[q.g];
  for (const [rpm, f, primo, tempo] of [[7200, 0, 5, 6], [7200, 4, 1, 10.17], [5400, 6, 7, 14.33], [15000, 2, 3, 7]]) {
    const { passi, esito } = lab(1, { rpm, f, s: 6 });
    assert.equal(esito, tempo);
    assert.equal(el(passi[0], 'qc2').so, 'testina');
    assert.equal(el(passi[1], 'qc7').so, 'testina');
    assert.equal(el(passi[1], 'qs' + primo).so, 'testina');
    assert.equal(el(passi[4], 'qs5').so, 'testina');
    assert.equal(passi[2].calc.includes('≈'), rpm !== 15000);
    if (f === 6) assert.match(passi[3].testo, /S7, S0, S1, S2, S3, S4/);
  }
  for (const [l, n, b, ultimo, fine, tempo] of [[20, 8, 512, 27, 14335, 6032], [0, 256, 4096, 255, 1048575, 14192]]) {
    const { passi, esito } = lab(2, { l, n, b });
    assert.equal(esito, tempo);
    assert.equal(risposta(passi[0].chiedi), String(ultimo));
    assert.equal(el(passi[0], 'qb' + ultimo), undefined);
    assert.equal(el(passi[1], 'qp1').txt, String(ultimo));
    assert.ok(passi[3].testo.replace(/ /g, '').includes(String(fine)));
    assert.equal(el(passi[5], 'qt2').txt, (tempo - 6000) + ' µs');
  }
  const es = SL.unita['4.5.2'].bilancio.esercizi;
  verificaRisposte(es[0], ['49 152 byte', '49.152'], ['49,152', '49152 ms']);
  verificaRisposte(es[2], ['8200', '8.200 µs', '8 200 μs'], ['8,200', '8200 ms', '208 µs']);
  for (const [pos, cache, disc, ordine, totale] of [
    [40, 'vuota', 'fcfs', '80,15,55', 145], [40, 'vuota', 'sstf', '55,80,15', 105],
    [40, 'hit', 'fcfs', '15,55', 65], [40, 'hit', 'sstf', '55,15', 55],
    [35, 'vuota', 'sstf', '15,55,80', 85], [35, 'hit', 'sstf', '15,55', 60]
  ]) {
    const { passi, esito } = lab(3, { pos, cache, disc });
    assert.equal(esito, totale);
    const prima = cache === 'hit' ? 1 : 0;
    assert.equal(el(passi[0], 'b2').txt, '80, 15, 55');
    if (prima) assert.equal(el(passi[1], 'b2').txt, '15, 55');
    if (disc === 'sstf') {
      assert.equal(risposta(passi[prima].chiedi), 'Cilindro ' + ordine.split(',')[0]);
      assert.equal(el(passi[prima], 'b4').txt, '0');
    }
    assert.equal(passi.slice(prima + 1, -1).map(p => p.hud[0][1].split(' ')[1]).join(','), ordine);
    assert.equal(el(passi.at(-1), 'b2').txt, 'nessuna');
    assert.equal(el(passi.at(-1), 'b3').txt, passi.at(-1).hud[1][1]);
    assert.equal(el(passi.at(-1), 'b4').txt, String(totale));
  }
}

function verificaCapitolo46() {
  const lab = (i, p) => SL.unita['4.6.' + i].lab.costruisci(p);
  const el = (passo, id) => passo.els.find(e => e.id === id);
  const risposta = q => q.o[q.g];
  // RAID 10 con specchi (0, 1) e (2, 3). Stesso numero di guasti, esiti diversi.
  for (const g of ['g01', 'g02', 'g03', 'g12', 'g13', 'g23']) {
    const ok = g !== 'g01' && g !== 'g23';
    const { passi, esito } = lab(1, { liv: 'r10', g });
    assert.equal(esito, ok ? 'si' : 'no');
    assert.equal(risposta(passi[2].chiedi), ok ? 'Due' : 'Una');
    assert.equal(el(passi[3], 'qq1').txt, '4 TB');
    assert.equal(lab(1, { liv: 'r5', g }).esito, 'no');
    assert.equal(lab(1, { liv: 'r6', g }).esito, 'si');
  }
  for (const [g, dato] of [['g0', '0x15'], ['g3', '0x66']]) {
    const fine = lab(1, { liv: 'r5', g }).passi.at(-1);
    assert.ok(fine.calc.endsWith('= ' + dato));
    assert.equal(el(fine, 'qd' + g[1]).txt, 'guasto');
  }
  for (const [a, b, n, bit, parita, dato] of [
    [0x55, 0x33, 0xAA, '0', '0x99', '0xAA'], [0xC3, 0x33, 0, '1', '0x33', '0x00']
  ]) {
    const { passi } = lab(2, { a, b, n });
    assert.equal(risposta(passi[0].chiedi), bit);
    assert.equal(el(passi[0], 'rph').txt, '·');
    assert.equal(el(passi[4], 'rqh').txt, parita);
    assert.equal(el(passi[5], 'rph').txt, parita);
    assert.equal(el(passi[6], 'rxh').txt, dato);
    assert.equal(passi[5].hud[1][1], '2');
    assert.equal(passi[6].hud[1][1], '4');
    assert.equal(passi[6].hud[2][1], '2');
  }
  for (const l of [0, 1]) {
    const { passi, esito } = lab(3, { l, n: 2, v: 99 });
    assert.equal(esito, 'P3');
    assert.equal(el(passi[2], 'qm' + l).txt, '→ P' + l);
    assert.equal(el(passi[5], 'qm' + l).txt, '→ P2');
    assert.equal(risposta(passi[5].chiedi), 'P' + l + ' e P2');
    const fine = passi.at(-1);
    assert.equal(el(fine, 'qm' + l).txt, '→ P3');
    assert.equal(el(fine, 'qp3').txt, '100');
    assert.equal(el(fine, 'qp2').txt, '99');
    for (const k of [l, 2]) assert.equal(el(fine, 'qp' + k).et, 'P' + k + ' invalida');
    assert.equal(el(fine, 'qm' + (1 - l)).txt, '→ P' + (1 - l));
  }
  for (const [v, tempo] of [[0, 2200], [1, 2450], [3, 2950], [5, 3450], [7, 3950]]) {
    const { passi, esito } = lab(4, { st: 'gc', v });
    assert.equal(esito, tempo);
    assert.equal(passi.at(-1).hud[1][1], String(v + 1));
    for (let k = 0; k < 8; k++) {
      assert.equal(el(passi[2], 'qa' + k).txt, 'x');
      assert.equal(el(passi[2], 'qb' + k).txt, k < v ? 'V' : '·');
      assert.equal(el(passi[3], 'qa' + k).txt, '·');
    }
    const libera = lab(4, { st: 'free', v });
    assert.equal(libera.esito, 200);
    assert.equal(libera.passi.at(-1).hud[1][1], '1');
    assert.equal(el(libera.passi[0], 'qb7').txt, '·');
    assert.equal(el(libera.passi[1], 'qb7').txt, 'N');
  }
  verificaRisposte(SL.unita['4.6.4'].bilancio.esercizi[0], ['3450', '3.450 µs', '3 450 μs'], ['3,450', '3450 ms', '3250 µs']);
}

function verificaCapitolo47() {
  const lab = (i, p) => SL.unita['4.7.' + i].lab.costruisci(p);
  const el = (passo, id) => passo.els.find(e => e.id === 'q' + id);
  for (const [s, n, esito, soglia] of [[16, 4, 'pari', 5], [16, 5, 'dma', 5], [32, 6, 'pio', 7], [32, 7, 'dma', 7], [64, 12, 'pari', 13], [64, 13, 'dma', 13]]) {
    const t = lab(1, { n, s });
    assert.equal(t.esito, esito);
    assert.equal(el(t.passi[5], 'q3').txt, soglia + ' parole');
  }
  for (const d of ['rx', 'tx']) {
    for (const [n, w, lunghezze, fine] of [[1, 16, [1], '0x6000'], [8, 8, [8], '0x6007'], [17, 16, [16, 1], '0x6010'], [37, 8, [8, 8, 8, 8, 5], '0x6024']]) {
      const { passi, esito } = lab(2, { n, w, d });
      assert.equal(esito, lunghezze.length);
      assert.equal(passi[0].chiedi.g, d === 'rx' ? 1 : 0);
      assert.ok(!el(passi[0], 'x0') && !el(passi[1], 'x0'));
      lunghezze.forEach((v, j) => assert.equal(el(passi[3], 'x' + j).txt, String(v)));
      assert.equal(el(passi[4], 'q2').txt, fine);
    }
  }
  // Gli slot completati sono da recuperare, distinti sia da quelli attivi sia da quelli liberi.
  for (const [cap, rich, fin, attivi, conclusi, liberi] of [[8, 7, 3, 4, 3, 4], [4, 3, 5, 0, 3, 4], [8, 12, 0, 8, 0, 0], [8, 12, 1, 7, 1, 1]]) {
    const { passi, esito } = lab(3, { cap, rich, fin });
    assert.equal(esito, liberi);
    for (const f of [3, 4]) {
      const p = passi[f], r = f === 3 ? conclusi : 0;
      assert.equal(el(p, 'q2').txt, String(attivi));
      assert.equal(el(p, 'q3').txt, String(r));
      assert.equal(p.hud[0][1], String(attivi));
      assert.equal(p.hud[2][1], String(liberi - r));
      assert.equal(el(p, 'q1').txt, String(Math.max(0, rich - cap)));
      for (let k = 0; k < cap; k++) {
        assert.equal(el(p, 's' + k).txt, k < r ? 'fatto' : k >= conclusi && k < conclusi + attivi ? 'DISP' : '·');
      }
    }
  }
  for (const [op, val, trad] of [['ok', 34, '0x300C'], ['cache', 17, '0x300C'], ['ptr', 'no', 'rifiutato']]) {
    const { passi, esito } = lab(4, { off: 12, op });
    assert.equal(esito, val);
    assert.equal(el(passi[3], 'd').txt, op === 'ptr' ? '0x900C' : '0x500C');
    assert.equal(el(passi[4], 'e').txt, trad);
    assert.equal(el(passi[5], 'c').txt, op === 'cache' ? '17' : '34');
  }
  for (const [b, s, pronto, ripresa] of [[4, 8, 47, 55], [0, 0, 43, 43], [12, 0, 55, 55]]) {
    const { passi, esito } = lab(5, { t: 40, b, s });
    assert.equal(esito, ripresa - 40);
    assert.equal(el(passi[3], 'i2').txt, pronto + ' µs');
    assert.equal(el(passi[4], 'i3').txt, ripresa + ' µs');
    assert.equal(passi[3].chiedi.o[passi[3].chiedi.g], 'Lo scheduler');
  }
}

function verificaCapitolo51() {
  const lab = (i, p) => SL.unita['5.1.' + i].lab.costruisci(p);
  const el = (passo, id) => passo.els.find(e => e.id === 'q' + id);
  for (const pagine of ['private', 'comune']) {
    for (const w of ['A', 'B']) for (const r of ['A', 'B']) {
      const { passi, esito } = lab(1, { pagine, w, r, dato: 23 });
      assert.equal(esito, pagine === 'comune' || w === r ? 23 : 0);
      assert.equal(el(passi[5], 'm' + r).txt, 'x = ' + esito);
      assert.equal(el(passi[5], 'tB').txt, pagine === 'comune' ? '→ blocco 5' : '→ blocco 8');
      assert.equal(passi[4].chiedi.g, r === 'A' ? 0 : 1);
    }
  }
  for (const pronti of [0, 1, 2]) {
    const cpu = p => p.hud[0][1], stato = p => p.hud[2][1];
    const io = lab(2, { ev: 'io', pronti }), t = lab(2, { ev: 'timer', pronti }), fine = lab(2, { ev: 'fine', pronti });
    // La previsione riguarda il primo evento, prima che lo scheduler scelga di nuovo.
    for (const x of [io, t, fine]) assert.equal(x.esito, stato(x.passi[1]));
    assert.equal(io.esito, 'bloccato');
    assert.equal(cpu(io.passi[2]), pronti ? 'B' : 'libera');
    assert.equal(stato(io.passi[3]), 'pronto');
    assert.equal(io.passi[3].hud[1][1], pronti === 2 ? 'C, A' : 'A');
    assert.equal(cpu(io.passi[4]), pronti === 2 ? 'C' : 'A');
    assert.equal(el(io.passi[4], 'e').et, pronti ? 'evento · 5 ms' : 'evento · 4 ms');
    assert.equal(t.esito, 'pronto');
    assert.equal(cpu(t.passi[2]), pronti ? 'B' : 'A');
    assert.equal(fine.esito, 'terminato');
    assert.equal(cpu(fine.passi[2]), pronti ? 'B' : 'libera');
  }
  for (const [n, ripresa] of [[1, '0x1004'], [3, '0x100C'], [8, '0x1020']]) {
    for (const m of [2, 6]) {
      const { passi, esito } = lab(3, { n, m });
      assert.equal(esito, Number(ripresa));
      for (const k of [2, 5]) assert.equal(el(passi[k], 'c').txt, 'nel kernel');
      assert.equal(el(passi[4], 'a').txt, ripresa);
      assert.equal(el(passi[4], 'b').txt, '0x2400');
      assert.equal(el(passi[5], 'b').txt, m === 2 ? '0x2408' : '0x2418');
      assert.equal(el(passi[6], 'c').txt, ripresa + ' · di A');
      assert.equal(el(passi[6], 'i' + n).so, 'PC');
    }
  }
  // A 0x2400, 14 istruzioni da 8 byte danno PC = 0x2470.
  // Interpretare "112" come esadecimale darebbe 0x2512, non 0x2112.
  carica('prove/5.1');
  const prova = SL.componiProva('5.1', 23).find(q => q.u === '5.1.3');
  assert.ok(prova.giuste.includes('0x2470'));
  assert.ok(prova.diagnosi.some(d => d.se.includes('0x2512')));
  assert.ok(!prova.diagnosi.some(d => d.se.includes('0x2112')));
  for (const not of ['si', 'no', 'altra']) {
    const { passi, esito } = lab(4, { not, pag: 2 });
    assert.equal(passi[1].hud[1][1], 'kernel');
    assert.equal(esito, not === 'si' ? 'pronto' : 'bloccato');
    assert.equal(el(passi[4], 'q1').txt, not === 'si' ? 'A' : 'vuota');
    assert.equal(el(passi[4], 'q2').txt, not === 'si' ? 'vuota' : 'A');
    assert.equal(el(passi[5], 'tb').txt, '→ blocco 9');
    assert.equal(passi[5].hud[1][1], 'B');
  }
}

function verificaCapitolo52() {
  const lab = (i, p) => SL.unita['5.2.' + i].lab.costruisci(p);
  const el = (passo, id) => passo.els.find(e => e.id === 'q' + id);
  const errore = lab(1, { x: 9, chi: 'errore' });
  assert.equal(errore.esito, 'errore');
  assert.ok(errore.passi.every(f => !el(f, 'pf') && !el(f, 'tf') && !el(f, 'b1')));
  const due = lab(1, { x: 9, chi: 'entrambi' });
  assert.equal(due.esito, '10,10');
  assert.equal(el(due.passi[5], 'b0').txt, 'x = 9');
  assert.equal(el(due.passi[6], 'b0').txt, 'x = 10');
  assert.equal(el(due.passi[6], 'b1').txt, 'x = 10');
  for (const caso of ['tty', 'file', 'senza']) {
    const { passi, esito } = lab(2, { caso, parola: 'ciao' });
    const output = passi[passi.length - 2], fine = passi[passi.length - 1];
    assert.equal(esito, caso === 'file' ? 'file' : 'tty');
    assert.equal(el(output, 'c1').txt, caso === 'file' ? 'file' : 'term.');
    assert.equal(el(output, 'c3').txt, caso === 'senza' ? 'file' : 'lib.');
    assert.ok(!el(fine, 'c1'));
    assert.equal(el(fine, 's1').txt, 'term.');
    if (caso === 'senza') assert.equal(el(fine, 'b').txt, 'vuoto');
  }
  for (const caso of ['ok', 'ko', 'perm']) for (const marca of ['si', 'no']) {
    const { passi, esito } = lab(3, { caso, marca });
    assert.equal(esito, caso === 'ok' && marca === 'si' ? 'solo3' : 'tutti');
    assert.ok(passi.every(f => f.hud[1][1] === '71'));
    assert.equal(el(passi[3], 'b').txt, 'nel kernel');
    assert.equal(el(passi[4], 'b').txt, caso === 'ok' ? 'ingresso di analisi' : 'ramo di errore');
    assert.equal(el(passi[4], 'c').txt, { ok: 'nessun ritorno', ko: '−1 · ENOENT', perm: '−1 · EACCES' }[caso]);
    assert.equal(el(passi[5], 'e').txt === 'chiuso', esito === 'solo3');
  }
  for (const ordine of ['padre', 'figlio']) for (const st of [13, 269, 'segnale']) {
    const { passi, esito } = lab(4, { st, ordine });
    assert.equal(esito, ordine === 'padre' ? 'risveglia' : 'conserva');
    assert.equal(el(passi[2], 'b').txt, 'zombie');
    assert.equal(el(passi[2], 'a').txt, ordine === 'padre' ? 'pronto a riprendere' : 'chiama waitpid');
    assert.equal(el(passi[3], 'b').txt, 'raccolto');
    assert.equal(el(passi[3], 'd').txt, '52');
    assert.equal(el(passi[4], 'e').txt, st === 'segnale' ? 'falso' : 'vero');
    assert.equal(el(passi[4], 'g').et, st === 'segnale' ? 'WTERMSIG' : 'WEXITSTATUS');
    assert.equal(el(passi[4], 'g').txt, st === 'segnale' ? 'SIGTERM' : '13');
  }
  for (const m of ['T1', 'lib']) {
    const esce = lab(5, { m, fa: 'exit' }).passi;
    assert.equal(esce[3].hud[0][1], '1');
    assert.equal(esce[4].hud[0][1], '0');
    assert.equal(el(esce[4], 'g').txt, 'assente');
    assert.equal(el(lab(5, { m, fa: 'exec' }).passi[3], 'g').txt, 'assente');
    assert.equal(lab(5, { m, fa: 'lock' }).esito, m === 'T1' ? 'bloccato' : 'prosegue');
  }
  carica('prove/5.2');
  const pid = SL.componiProva('5.2', 1).find(q => q.u === '5.2.3');
  assert.ok(pid.giuste.includes('412'));
  assert.match(pid.d, /inizia a eseguire il nuovo programma/);
}

function verificaCapitolo53() {
  const lab = (i, p) => SL.unita['5.3.' + i].lab.costruisci(p);
  const el = (passo, id) => passo.els.find(e => e.id === id);
  for (const pol of ['prio', 'turno']) {
    assert.equal(lab(1, { pol, t: 5, fine: 5 }).esito, 0);
    assert.equal(lab(1, { pol, t: 2, fine: 5 }).esito, pol === 'prio' ? 0 : 3);
  }
  for (const [pol, totale, media] of [['fcfs', 19, '≈ 6,33 ms'], ['sjf', 5, '≈ 1,67 ms']]) {
    const prova = lab(2, { a: 8, pol });
    assert.equal(prova.esito, totale);
    assert.equal(prova.passi[5].hud[2][1], media);
    assert.equal(prova.passi[5].els.filter(e => e.t === 'cella').length, 12);
  }
  assert.equal(lab(2, { a: 3, pol: 'sjf' }).passi[5].hud[0][1], 'C, A, B');
  assert.equal(lab(2, { a: 3, pol: 'fcfs' }).passi[5].hud[2][1], '3 ms');
  for (const [q, cambi, prima] of [[1, 8, 2], [2, 5, 3], [4, 3, 5], [5, 2, 6]]) {
    const rr = lab(3, { q, s: 1 }), fine = rr.passi[rr.passi.length - 1];
    assert.equal(rr.esito, prima);
    assert.equal(fine.hud[0][1], (10 + cambi) + ' ms');
    assert.equal(fine.els.filter(e => e.txt === 'K').length, cambi);
    assert.equal(rr.passi[0].chiedi.g, q < 5 ? 1 : 2);
    assert.equal(SL.unita533.traccia({ q, s: 0 }).fine, 10);
  }
  for (const caso of ['base', 'eredita']) {
    const { passi, esito } = lab(4, { caso, l: 2, m: 4 });
    assert.equal(esito, caso === 'base' ? 6 : 2);
    assert.equal(el(passi[3], 'qm').txt, caso === 'base' ? 'terminato' : 'pronto · 4 ms di CPU');
    assert.equal(passi[4].hud[1][1], 'di H');
    assert.equal(passi[5].hud[1][1], 'libero');
    for (const id of ['qh', 'qm', 'ql']) assert.equal(el(passi[5], id).txt, 'terminato');
  }
  for (const [n, k, fine, inattivo] of [[4, 4, 5, 5], [5, 2, 3, 0], [8, 3, 5, 1], [8, 4, 5, 1]]) {
    const c = lab(5, { n, k });
    assert.equal(c.esito, fine);
    assert.equal(c.passi[3].hud[2][1], inattivo + ' ms');
  }
  carica('prove/5.3');
  const valori = ['15', '6', '6', '4', '2'];
  for (const d of SL.componiProva('5.3', 1)) assert.equal(d.giuste[0], valori[Number(d.u.slice(-1)) - 1]);
}

function verificaCapitolo54() {
  const lab = (i, p) => SL.unita['5.4.' + i].lab.costruisci(p);
  const el = (passo, id) => passo.els.find(e => e.id === 'q' + id);
  for (const x of [3, 5, 9]) for (const ord of ['prima', 'dopo']) {
    const { passi, esito } = lab(1, { x, ord });
    assert.equal(esito, ord === 'prima' ? 5 : x);
    assert.equal(el(passi[1], 'b').txt, ord === 'prima' ? '5' : '3');
    assert.equal(el(passi[2], 'h').txt, String(x));
    assert.equal(el(passi[3], 'd').txt, 'nessuno');
    assert.equal(el(passi[3], 'b').txt, String(esito));
  }
  for (const ordine of ['dir', 'inv']) for (const k of [1, 2, 4]) {
    const { passi, esito } = lab(2, { n: 2, k, ordine });
    assert.equal(esito, k === 1 ? 2 : 1);
    const fine = passi[passi.length - 1];
    assert.equal(el(fine, '0t0').txt, ordine === 'dir' ? 'T1' : 'T2');
    assert.equal(el(fine, k === 1 ? '0t1' : '1t0').txt, ordine === 'dir' ? 'T2' : 'T1');
    assert.equal(fine.els.filter(e => e.txt === 'libero').length, k === 4 ? 2 : 0);
  }
  assert.equal(lab(2, { n: 5, k: 2, ordine: 'inv' }).esito, 3);
  for (const [w, c, max] of [[1, 4, 0], [2, 4, 1], [4, 1, 1], [4, 2, 2], [4, 4, 3]]) {
    const { passi, esito } = lab(3, { w, c });
    assert.equal(esito, max);
    assert.equal(el(passi[3], 'w0').gi, 'bloccato');
    assert.equal(passi[3].hud[0][1], String(3 - max));
    assert.equal(passi[3].hud[1][1], String(w - 1 - max));
  }
  for (const [caso, valori, join] of [['el', '0, 1, 2', 3], ['loop', '3, 3, 3', 3], ['primo', '1, 2', 2], ['eagain', '0, 1', 2]]) {
    const { passi, esito } = lab(4, { caso, n: 3 });
    assert.equal(esito, valori);
    assert.equal(passi[4].hud[2][1], String(join));
    assert.equal(passi[4].els.filter(e => e.t === 'box' && e.txt.endsWith('join')).length, join);
    if (join === 2) assert.match(el(passi[4], caso === 'primo' ? 'w0' : 'w2').txt, /EAGAIN/);
  }
  for (const org of ['thread', 'proc']) for (const g of ['A', 'B', 'C', 'no']) {
    const { passi, esito } = lab(5, { org, g });
    assert.equal(esito, g === 'no' ? 3 : org === 'thread' ? 0 : 2);
    assert.equal(passi[3].els.filter(e => e.txt === 'terminato').length, 3 - esito);
    assert.match(el(passi[3], 's').txt, /^attivo/);
  }
  carica('prove/5.4');
  const valori = ['18', '4', '2', '4', '0'];
  for (const d of SL.componiProva('5.4', 1)) assert.equal(d.giuste[0], valori[Number(d.u.slice(-1)) - 1]);
}

function verificaCapitolo55() {
  const lab = (i, p) => SL.unita['5.5.' + i].lab.costruisci(p);
  const el = (passo, id) => passo.els.find(e => e.id === 'q' + id).txt;
  for (const x of [4, 10]) {
    const ordini = new Set();
    for (const [ord, seq] of Object.entries(SL.unita551.ORD)) {
      ordini.add(seq.join(' '));
      const { passi, esito } = lab(1, { x, ord });
      const sovrapposti = seq[1].endsWith('l');
      assert.equal(esito, x + (sovrapposti ? 1 : 2));
      assert.equal(el(passi[4], 'c'), String(esito));
      assert.equal(passi.find(p => p.chiedi).chiedi.g, sovrapposti ? 0 : 1);
    }
    assert.equal(ordini.size, 6);
  }
  for (const zona of ['nessuna', 'scrittura', 'tutto']) {
    const { passi, esito } = lab(2, { x: 10, zona });
    assert.equal(esito, zona === 'tutto' ? 12 : 11);
    assert.equal(el(passi[passi.length - 1], 'b'), zona === 'tutto' ? '11' : '10');
    if (zona === 'tutto') assert.equal(el(passi[3], 'w'), 'B');
  }
  for (const n of [2, 3, 5]) {
    const precoce = lab(3, { n, leggi: 'uno' });
    assert.equal(precoce.esito, n * 2 - 1);
    assert.match(precoce.passi[precoce.passi.length - 1].testo, /acquisisce M/);
    assert.equal(lab(3, { n, leggi: 'due' }).esito, n * 2);
  }
  for (const caso of ['relaxed', 'ra', 'mutex']) {
    const { passi, esito } = lab(4, { v: 42, caso });
    assert.equal(esito, caso === 'relaxed' ? 'due' : 'uno');
    assert.equal(el(passi[4], 'g'), caso === 'relaxed' ? '0 oppure 42' : '42');
  }
  for (const modo of ['blocco', 'spin']) for (const r of [0, 2]) {
    const { passi, esito } = lab(5, { modo, d: 8, r });
    assert.equal(esito, modo === 'spin' ? 8 : 0);
    assert.equal(el(passi[3], 'b' + (modo === 'spin' ? 8 : 8 + r)), 'B');
  }
  const attesa = lab(6, { ord: 'ww', s: 0 }).passi;
  assert.equal(el(attesa[2], 'c'), 'A, B');
  assert.equal(el(attesa[3], 'c'), 'B');
  assert.equal(el(attesa[3], 'n'), '0');
  assert.equal(el(attesa[4], 'c'), 'vuota');
  assert.equal(el(lab(6, { ord: 'prima', s: 2 }).passi[1], 'n'), '3');
  for (const conf of ['fuori', 'dentro', 'cas']) {
    for (const posti of [0, 1, 2]) {
      const { passi, esito } = lab(7, { conf, posti });
      assert.equal(esito, conf === 'fuori' && posti === 1 ? 2 : posti);
      assert.equal(el(passi[passi.length - 1], 'c'), '0');
      if (conf === 'cas' && posti) {
        assert.match(el(passi[4], 'o'), /fallito/);
        assert.equal(el(passi[4], 'k'), '1');
        assert.equal(el(passi[4], 'c'), String(posti - 1));
        assert.match(el(passi[5], 'o'), posti === 2 ? /riuscito/ : /rinuncia/);
      }
    }
  }
  carica('prove/5.5');
  const valori = ['37', '48', '26', 'Soltanto 75', '0', '2', '3'];
  for (const d of SL.componiProva('5.5', 1)) assert.equal(d.o ? d.o.find(o => o.ok).t : d.giuste[0], valori[Number(d.u.slice(-1)) - 1]);
}

function verificaCapitolo56() {
  const lab = (i, p) => SL.unita['5.6.' + i].lab.costruisci(p);
  for (const cap of [1, 2, 3, 4]) for (const n of [1, 2]) {
    const { passi, esito } = lab(1, { cap, n });
    assert.equal(esito, n - 1);
    for (const passo of passi) {
      const [v, t, p] = passo.hud.map(h => Number(h[1]));
      assert.ok(Math.min(v, t, p) >= 0);
      assert.equal(v + t + p, cap);
    }
    const fine = passi[passi.length - 1].hud;
    assert.equal(Number(fine[2][1]), Math.min(cap, n));
    if (cap < n) assert.match(passi[passi.length - 2].testo, /si blocca/);
  }
  for (const buf of ['pieno', 'vuoto']) for (const ord of ['vm', 'mv']) for (const primo of ['P', 'C']) {
    const p = { buf, ord, primo }, T = SL.unita562.traccia(p), fine = T[T.length - 1];
    const ciclo = primo === 'P' && buf === 'pieno' && ord === 'mv';
    assert.equal(lab(2, p).esito, ciclo ? 'no' : 'si');
    assert.equal(fine.dip, ciclo ? 2 : 0);
    assert.equal(fine.mutex, ciclo ? 'P' : '');
    assert.equal(fine.cella, true);
    assert.equal(fine.vuoti, 0);
    assert.equal(fine.pieni, ciclo || (primo === 'C' && buf === 'vuoto') ? 0 : 1);
    for (const s of T) {
      if (s.dip === 3) assert.equal(s.pieni, 0);
      if (s.dip === 1) assert.equal(s.vuoti, 0);
      if (s.titolo === 'C · up(vuoti)') assert.equal(s.vuoti, primo === 'P' ? 0 : 1);
    }
  }
  for (const primo of ['c1', 'c2', 'spurio']) for (const modo of ['while', 'if']) {
    const p = { primo, modo }, T = SL.unita563.traccia(p), fine = T[T.length - 1];
    const attesa = primo !== 'c1' && modo === 'while';
    assert.equal(lab(3, p).esito, primo === 'c1' ? 'rimuove' : attesa ? 'attende' : 'errore');
    assert.equal(T[2].mutex, primo === 'spurio' ? '' : 'P');
    assert.equal(fine.n, 0);
    assert.equal(fine.cond, attesa ? 'C1' : '');
    assert.equal(fine.mutex, attesa ? '' : 'C1');
    assert.equal(fine.guasto, primo !== 'c1' && !attesa);
  }
  for (const k of [0, 1, 3]) for (const pol of ['lettori', 'arrivo']) {
    const T = SL.unita564.traccia({ k, pol }), turno = T.find(s => s.scrive);
    assert.equal(turno.attivi.join(','), 'S');
    assert.equal(turno.coda.length, pol === 'arrivo' ? k : 0);
    assert.equal(turno.sorpassi, pol === 'arrivo' ? 0 : k);
    assert.equal(lab(4, { k, pol }).esito, turno.sorpassi);
    if (!k) assert.equal(T[T.length - 1].scrive, true);
  }
  for (const ordB of ['comune', 'opposto']) for (const inter of ['seq', 'alt']) {
    const p = { ordB, inter }, T = SL.unita565.traccia(p), fine = T[T.length - 1];
    const ciclo = ordB === 'opposto' && inter === 'alt';
    assert.equal(lab(5, p).esito, ciclo ? 'no' : 'si');
    assert.equal(fine.dip, ciclo ? 3 : 0);
    assert.equal(fine.X + fine.Y, ciclo ? 'AB' : '');
    if (inter === 'seq') assert.ok(T.every(s => !s.dip));
  }
  carica('prove/5.6');
  const genera = SL.prove['5.6'].domande;
  const estremi = { int: (a, b) => b, mescola: x => x, scegli: x => x[0] };
  const singola = genera[1]({ ...estremi, int: (a, b) => a === 0 || b === 4 ? a : b });
  assert.equal(singola.giuste[0], '4'); // 1 posto, 5 produttori, un solo prelievo possibile
  const massimo = genera[4]({ ...estremi, int: (a, b) => a === 0 ? 0 : b });
  assert.equal(massimo.giuste[0], '0');
  assert.match(massimo.svolgimento[1], /Nessun rango/);
  const seq = genera[4]({ ...estremi, int: (a, b) => b === 2 ? 0 : b });
  assert.match(seq.o.find(o => o.ok).fb, /trova liberi/);
}

function verificaCapitolo57() {
  const lab = (i, p) => {
    const l = SL.unita['5.7.' + i].lab, t = l.costruisci(p);
    assert.equal(l.previsione.opzioni(p).filter(([x]) => x === t.esito).length, 1);
    for (const f of t.passi) assert.ok(f.titolo !== l.atti[f.atto]);
    return t;
  };
  for (const [caso, ordine, fermi] of [['una', '', 'AB'], ['finisce', 'CAB', ''], ['chiede', '', 'ABC'], ['coda', '', 'ABC']]) {
    const r = SL.unita571.riduci(caso);
    assert.equal(r.ordine.join(''), ordine);
    assert.equal(r.bloccati.join(''), fermi);
    assert.equal(lab(1, { caso }).esito, fermi ? 'blocco' : 'completa');
  }
  for (const [regola, esclusa] of Object.entries({ nessuna: 'nessuna', ranghi: 'circolare', insieme: 'possesso', cede: 'possesso', revoca: 'prelazione' })) {
    const p = { regola }, t = SL.unita572.traccia(p);
    assert.equal(lab(2, p).esito, esclusa);
    assert.equal(t[t.length - 1].stallo, regola === 'nessuna');
    if (regola === 'insieme') assert.ok(t.every(f => f.X === f.Y));
    if (regola === 'revoca') assert.ok(t.some(f => f.A === 'sospeso' && f.X === '' && f.Y === 'B'));
  }
  const iniziale = JSON.stringify(SL.unita573.PROC);
  for (const a of [0, 1]) for (const b of [0, 1, 2]) for (const modo of ['stato', 'domanda']) {
    const r = SL.unita573.prova(a, b, modo);
    const atteso = b === 0 ? 'dati' : modo === 'domanda' ? (!a ? 'manca' : b === 1 ? 'no' : 'ABC') : b === 2 ? (a ? 'ABC' : 'CAB') : a ? 'BAC' : 'no';
    assert.equal(r.seq.join('') || r.esito, atteso);
    assert.equal(lab(3, { a, b, modo }).esito, atteso.length === 3 ? 'si' : atteso);
    assert.equal(r.sicuro, ['dati', 'manca'].includes(atteso) ? null : atteso !== 'no');
    if (r.sicuro) assert.equal(r.disp.join(','), [3 + a, 1 + b].join(','));
    for (const g of r.passi) if (g.chi) for (const i of [0, 1]) {
      const prestito = g.chi.max[i] - g.chi.ha[i];
      assert.ok(prestito <= g.prima[i]);
      assert.equal(g.dopo[i], g.prima[i] - prestito + g.chi.max[i]);
    }
    assert.equal(JSON.stringify(SL.unita573.PROC), iniziale);
  }
  for (const vittima of ['A', 'B']) for (const dopo of ['riprova', 'lascia']) {
    const p = { vittima, dopo }, t = SL.unita574.traccia(p), fine = t[t.length - 1];
    const a = vittima === 'A', dato = a ? 'X' : 'Y', lock = a ? 'lx' : 'ly';
    assert.equal(t.map(s => s.att).join('').slice(0, 6), '022110');
    assert.equal(t[3][dato], a ? 15 : 27);
    assert.equal(t[4][dato], a ? 10 : 20);
    assert.equal(t[4][dato], lab(4, p).esito);
    assert.equal(t[4][lock], vittima);
    assert.equal(t[5][lock], a ? 'B' : 'A');
    assert.equal(fine.lx + fine.ly, '');
    const incremento = dopo === 'riprova' ? 12 : a ? 7 : 5;
    assert.equal(fine.X, 10 + incremento);
    assert.equal(fine.Y, 20 + incremento);
  }
  for (const caso of ['starve', 'live', 'dead', 'timer']) for (const n of [2, 3, 5]) {
    const t = lab(5, { caso, n });
    assert.equal(t.esito, caso === 'starve' ? n : 0);
    t.passi.forEach((f, k) => {
      const g = Math.min(k, n);
      assert.equal(Number(f.hud[0][1]), caso === 'live' ? 2 * g : caso === 'starve' ? g : 0);
      assert.equal(Number(f.hud[1][1]), caso === 'starve' ? g : 0);
    });
    if (caso === 'timer') assert.match(t.passi[t.passi.length - 1].esito[0], /temporanea/);
  }
  carica('prove/5.7');
  const genera = SL.prove['5.7'].domande;
  const r = { int: (a, b) => b, mescola: x => x, scegli: x => x[2] };
  assert.equal(genera[1](r).o.find(o => o.ok).t, 'Possesso e attesa');
  const valori = [4, 0, 1, 0, 0];
  const limite = genera[2]({ ...r, int: (a, b) => valori.length ? valori.shift() : b });
  assert.equal(limite.o[0].ok, true); // La sola istanza è già assegnata a P1, che può terminare.
  for (const k of [0, 3]) {
    const q = genera[4]({ ...r, scegli: x => x[k] });
    assert.match(q.d, /0 nuovi tentativi e 0 operazioni/);
    assert.equal(q.o[k].ok, true);
  }
}

(async () => {
  verificaCapitolo11();
  verificaCapitolo12();
  verificaCapitolo13();
  verificaCapitolo14();
  verificaCapitolo15();
  verificaCapitolo25();
  verificaCapitolo26();
  verificaCapitolo27();
  verificaCapitolo31();
  verificaCapitolo32();
  verificaCapitolo33();
  verificaCapitolo34();
  verificaCapitolo35();
  verificaCapitolo36();
  verificaCapitolo41();
  verificaCapitolo42();
  verificaCapitolo43();
  verificaCapitolo44();
  verificaCapitolo45();
  verificaCapitolo46();
  verificaCapitolo47();
  verificaCapitolo51();
  verificaCapitolo52();
  verificaCapitolo53();
  verificaCapitolo54();
  verificaCapitolo55();
  verificaCapitolo56();
  verificaCapitolo57();
  console.log('Verificati deadlock, starvation e livelock in 5.7');
  console.log('Verificati semafori contatori e sincronizzazione in 5.6');
  console.log('Verificati intercalazioni, mutex, visibilità, attese, semafori e CAS in 5.5');
  console.log('Verificati ordine degli accessi, parallelismo, thread, join e isolamento in 5.4');
  console.log('Verificati risveglio, FCFS, SJF, round-robin, priorità e bilanciamento in 5.3');
  console.log('Verificati fork, redirezione, execve, waitpid e mutex privati in 5.2');
  console.log('Pagine private e condivise, stati, turni, PC salvati e code verificati in 5.1');
  console.log('Costi della CPU, transazioni DMA, recupero, lettura e risveglio verificati in 4.7');
  console.log('Guasti RAID, parità, mappa delle pagine e recupero dei blocchi verificati in 4.6');
  console.log('Tempi del disco, intervalli di byte e percorsi FCFS e SSTF verificati in 4.5');
  console.log('Bus, banda, raffiche, turni e coda del ponte verificati in 4.4');
  console.log('Lettura, polling, EOI, gruppi e flag W1C verificati in 4.3');
  console.log('Ingresso, descrittori, trasferimenti, attesa e permessi verificati in 4.2');
  console.log('RIP, IDT, fault precisi, pila e ritorni da interrupt verificati in 4.1');
  console.log('Fronte, PC, nop, riordino e arrotondamenti verificati in 3.6');
  console.log('Latenza, stadi vuoti, dipendenze e attese condivise verificati in 3.5');
  console.log('Percorsi, fronti, segnali, periodo e cicli per istruzione verificati in 3.4');
  console.log('Codifiche, aritmetica a 64 bit, tracce, stati e assemblaggio verificati in 3.3');
  console.log('Registri, latch, flip-flop, tempi e stati verificati in 3.2');
  console.log('Maggioranza, selezione, ALU, tempi e anticipazione del riporto verificati in 3.1');
  console.log('Frame, limiti, protezioni, allineamento e stringhe verificati in 2.7');
  console.log('Pila, ritorni, confronti, cicli, argomenti e limiti con segno verificati in 2.6');
  console.log('Registri, errori, I/O, execve, dup e terminazione verificati in 2.5');
  verificaCapitolo24();
  console.log('Scorrimenti, flag, maschere e composizione dei campi verificati in 2.4');
  verificaCapitolo23();
  console.log('Caricamenti, indirizzi, allineamento e limiti verificati in 2.3');
  verificaCapitolo22();
  console.log('Estensioni, calcoli, eccezioni di DIV e flag dopo CMP e NEG verificati in 2.2');
  verificaCapitolo21();
  console.log('Flag, viste di RAX, traccia e tempi di esecuzione verificati in 2.1');
  verificaCapitolo17();
  console.log('Campi TLM1, limiti, permessi, somme, redirezione e rilettura verificati in 1.7');
  verificaCapitolo16();
  console.log('Frazioni, classi binary32, pareggi e somme a quattro cifre verificati in 1.6');
  console.log('Tabelle di verità, maschere, impulsi, sommatori e condizioni verificati in 1.5');
  console.log('Complemento a due, somme, differenze, conversioni e prodotti verificati in 1.4');
  console.log('RGB, UTF-8, PCM, cursore e ordine dei byte verificati in 1.3');
  console.log('Soglie, 256 valori del byte, ordine e testo ASCII verificati in 1.2');
  console.log('Casi limite e correzione dei percorsi verificati in 1.1');
  for (const { id } of SL.unitaInOrdine) await verifica(id);
  console.log('Bilanci verificati prima e dopo la nuova esecuzione', SL.unitaInOrdine.length);
  await guidato('4.5.3', 'disc', 'sstf', 'fcfs');
  await guidato('6.7.2', 'dir', 'x', 'r');
  await guidato('5.1.2', 'ev', 'timer', 'fine');
  console.log('Disponibilità del modo guidato verificata in 4.5.3, 6.7.2 e 5.1.2');
})().catch((err) => { console.error(err); process.exitCode = 1; });
