// Attributi, sicurezza degli stili, slot degli incantatori e modelli pronti.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const leggi = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const riga = (f, inizio) => { const r = leggi(f).split('\n').find((x) => x.startsWith(inizio)); assert.ok(r, inizio); return r; };
const pezzo = (f, da, a) => { const t = leggi(f), i = t.indexOf(da), z = t.indexOf(a, i); assert.ok(i >= 0 && z > i, da); return t.slice(i, z); };

const ctx = vm.createContext({});
vm.runInContext(['const STILI=', 'const esc=', 'const okStile=', 'const hex='].map((x) => riga('js/markdown.js', x)).join('\n')
  + '\n' + pezzo('js/markdown.js', 'function attr(', 'function applica(')
  + '\n' + pezzo('js/blocchi.js', 'const SLOT=', ';') + ';', ctx);
const { esc, okStile, hex, attr, SLOT } = vm.runInContext('({esc,okStile,hex,attr,SLOT})', ctx);

test('il testo non può diventare codice HTML', () => {
  assert.doesNotMatch(esc('<img src=x onerror="a()">'), /[<>"]/);
});

test('passano solo gli stili permessi', () => {
  assert.ok(okStile('color', '#8e2f35'));
  assert.ok(!okStile('position', 'fixed'));
  assert.ok(!okStile('background-color', 'url(https://esempio.test/x)'));
  assert.ok(!okStile('width', '1px;position:fixed'));
});

test('i colori si scrivono in esadecimale', () => {
  assert.equal(hex('rgb(142, 47, 53)'), '#8e2f35');
});

test('gli attributi dei blocchi si leggono', () => {
  const r = attr('nota,largo,width:200px');
  assert.deepEqual([...r.cl], ['nota', 'largo']);
  assert.deepEqual({ ...r.st }, { width: '200px' });
});

test('slot degli incantatori dal livello 1 al 20', () => {
  assert.equal(SLOT.length, 20);
  assert.deepEqual([...SLOT[4]], [4, 3, 2]);
  assert.deepEqual([...SLOT[19]], [4, 3, 3, 3, 3, 2, 2, 1, 1]);
});
