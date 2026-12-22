// Écrit ../<épisode>/tl.json (ligne de temps de la planche) pour les scripts Python du son : EP=ep15-couvreur node dump_tl.js
const fs = require('fs'), vm = require('vm'), path = require('path'), D = path.join(__dirname, '..', process.env.EP);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(`const EP = ${JSON.stringify(process.env.EP)};\n` + [path.join(__dirname, 'fiches.js'), path.join(D, 'timing.js'), path.join(__dirname, 'tl.js')].map((f) => fs.readFileSync(f, 'utf8')).join('\n') + '\nthis.TL = TL;', ctx);
fs.writeFileSync(path.join(D, 'tl.json'), JSON.stringify(ctx.TL, null, 1));
console.log(process.env.EP, 'FIN', ctx.TL.FIN.toFixed(2), 'END', ctx.TL.END.toFixed(2));
