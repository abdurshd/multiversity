/* Writes the English translation file for an episode from its script:
   node scripts/export-episode-text.cjs hitler-rise hitlerRise */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText, filename);

const [chapterId, file] = process.argv.slice(2);
const mod = require(path.resolve(__dirname, `../src/experience/scripts/${file}.ts`));
const script = Object.values(mod).find((value) => value && value.chapterId === chapterId);
if (!script) throw new Error(`No script for ${chapterId} in ${file}.ts`);
const { localizeScript } = require('../src/experience/localizeScript.ts');

const out = {};
const prefix = `experience-${chapterId}:`;
localizeScript(script, (key, options) => {
    const parts = key.slice(prefix.length).split('.');
    let node = out;
    parts.slice(0, -1).forEach((part) => { node = node[part] ??= {}; });
    node[parts.at(-1)] = options.defaultValue;
    return options.defaultValue;
});
const target = path.resolve(__dirname, `../src/locales/en/experience/${chapterId}.json`);
fs.writeFileSync(target, JSON.stringify(out, null, 2) + '\n');
const count = JSON.stringify(out).match(/":"/g)?.length ?? 0;
console.log(`Wrote ${target} (${count} strings)`);
