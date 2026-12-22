// Écrit tl.json (ligne de temps de la planche) pour les scripts Python du son : node dump_tl.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'timing.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, 'tl.js'), 'utf8') + '\nthis.TL = TL;', ctx);
fs.writeFileSync(path.join(__dirname, 'tl.json'), JSON.stringify(ctx.TL, null, 1));
console.log('tl.json', 'FIN', ctx.TL.FIN.toFixed(2), 'END', ctx.TL.END.toFixed(2));
