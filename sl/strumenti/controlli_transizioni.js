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

// Le risposte che rappresentano percorsi conservano maiuscole, spazi e punti.
function verificaPercorso(x) {
  const radice = new Nodo();
  SL.esercizio(radice, x, 1, []);
  const corpo = radice.zona('corpo');
  const risposta = x.giuste[0];
  const verifica = (valore, ok) => {
    corpo.querySelector('input').value = valore;
    corpo.querySelector('[data-b="verifica"]').emetti('click');
    assert.match(corpo.zona('esito').innerHTML, ok ? /CORRETTO/ : /DA RIVEDERE/, valore);
  };
  verifica(risposta.toUpperCase(), false);
  verifica(risposta.replace('/home', '/ho me'), false);
  verifica(risposta.replace('.', ','), false);
  verifica(' ' + risposta + ' ', true);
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

(async () => {
  verificaCapitolo11();
  console.log('Casi limite e correzione dei percorsi verificati in 1.1');
  for (const { id } of SL.unitaInOrdine) await verifica(id);
  console.log('Bilanci verificati prima e dopo la nuova esecuzione', SL.unitaInOrdine.length);
  await guidato('4.5.3', 'disc', 'sstf', 'fcfs');
  await guidato('6.7.2', 'dir', 'x', 'r');
  await guidato('5.1.2', 'ev', 'timer', 'fine');
  console.log('Disponibilità del modo guidato verificata in 4.5.3, 6.7.2 e 5.1.2');
})().catch((err) => { console.error(err); process.exitCode = 1; });
