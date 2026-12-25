/* Lists every line an episode speaks aloud, with the clip file name the player looks for:
   node scripts/voice-lines.cjs <chapter-id> <scriptFile> <lang> [out.json]
   Each entry is { hash, speaker, text }. A recorded clip for a line belongs at
   public/voice/<chapter-id>/<lang>/<hash>.mp3, and public/voice/<chapter-id>/<lang>.json
   lists the hashes that exist. The hash mirrors lineHash in src/experience/audio/voice.ts. */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText, filename);

const [chapterId, file, lang, outFile] = process.argv.slice(2);
if (!chapterId || !file || !lang) throw new Error('usage: voice-lines.cjs <chapter-id> <scriptFile> <lang> [out.json]');
const mod = require(path.resolve(__dirname, `../src/experience/scripts/${file}.ts`));
const source = Object.values(mod).find((value) => value && value.chapterId === chapterId);
if (!source) throw new Error(`No script for ${chapterId} in ${file}.ts`);
const { localizeScript } = require('../src/experience/localizeScript.ts');
// same file-name exception as EXPERIENCE_FILE in src/i18n.ts
const localeFile = { 'timur-legacy': 'timur' }[chapterId] ?? chapterId;
const locale = JSON.parse(fs.readFileSync(path.resolve(__dirname, `../src/locales/${lang}/experience/${localeFile}.json`), 'utf8'));
const prefix = `experience-${chapterId}:`;
const script = localizeScript(source, (key, options) => {
    const value = key.slice(prefix.length).split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), locale);
    return typeof value === 'string' ? value : options.defaultValue;
});

function lineHash(text) {
    let h = 0x811c9dc5;
    const s = text.trim();
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
}

const lines = new Map();
const add = (text, speaker) => {
    if (typeof text !== 'string' || !text.trim()) return;
    const hash = lineHash(text);
    if (!lines.has(hash)) lines.set(hash, { hash, speaker: speaker ?? '', text: text.trim() });
};
for (const beat of Object.values(script.beats)) {
    for (const line of beat.narration ?? []) add(line.text, line.speaker);
    for (const hotspot of beat.hotspots ?? []) add(hotspot.description, hotspot.speaker ? script.characters?.[hotspot.speaker]?.name : undefined);
    if (beat.kind === 'ride') for (const line of [...beat.calls, ...beat.arrivals.early.narration, ...beat.arrivals.late.narration]) add(line.text, line.speaker);
    if (beat.kind === 'sneak') for (const line of [{ text: beat.prompt }, ...beat.goals.flatMap((g) => g.done ?? []), beat.stir, beat.lost, beat.halt, ...beat.answers.map((a) => a.reply)]) add(line.text, line.speaker);
    if (beat.kind === 'choice') {
        add(beat.prompt);
        for (const option of beat.options ?? []) add(`${option.label}. ${option.description}`, option.speaker);
    }
}
for (const ending of script.endings ?? []) {
    for (const line of ending.epilogue ?? []) add(line.text, line.speaker);
}
// lines spoken by the episodes that keep their own layout
if (chapterId === 'russian-empire') {
    const text = require('../src/experience/russia/text.ts').RUSSIA_TEXT[lang];
    for (const name of ['standDown', 'guarded', 'civic', 'officers', 'abolition', 'defer']) add(`${text[name]}. ${text[`${name}Text`]}`);
}
for (const reply of Object.values(locale.dispatch ?? {})) add(reply.text);
for (const line of Object.values(locale.street?.voice ?? {})) add(line, locale.street.name);
const list = [...lines.values()];
if (outFile) fs.writeFileSync(outFile, JSON.stringify(list, null, 1) + '\n');
console.log(`${chapterId} ${lang}: ${list.length} lines, ${list.reduce((sum, line) => sum + line.text.length, 0)} characters`);
