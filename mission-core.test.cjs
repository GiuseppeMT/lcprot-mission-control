const assert=require('node:assert/strict');require('./mission-core.js');
const g=globalThis.LCMissionCore.guessFromName;
const C=[{id:'a',name:'Controllo'},{id:'b',name:'Siccità'},{id:'c',name:'Ombra'},{id:'d',name:'Alta luce'}];
assert.deepEqual(g('controllo_P1.csv',C),{conditionId:'a',bio:'C-P1'});
assert.deepEqual(g('SICCITÀ-pianta2.csv',C),{conditionId:'b',bio:'S-P2'});
assert.deepEqual(g('alta_luce_rep4.csv',C),{conditionId:'d',bio:'A-P4'});
assert.deepEqual(g('misura_01.csv',C),{conditionId:'',bio:''});
// Conditions with the same initial get distinct prefixes, so IDs stay unique across conditions.
const D=[{id:'x',name:'Controllo'},{id:'y',name:'Caldo'}];
assert.equal(g('controllo_P1.csv',D).bio,'CO-P1');assert.equal(g('caldo_P1.csv',D).bio,'CA-P1');
// A condition name contained in a longer one: the longest match wins.
assert.equal(g('ombra_parziale_P1.csv',[{id:'o',name:'Ombra'},{id:'op',name:'Ombra parziale'}]).conditionId,'op');
console.log('mission-core: OK');
