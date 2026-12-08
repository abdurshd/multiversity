/* Records the spoken lines of the story episodes as clips the player picks up:
   node scripts/record-voice.cjs <provider> <lang> [chapter-id ...]

   provider "cartesia": needs CARTESIA_API_KEY and CARTESIA_VOICE_ID (a voice for <lang>);
                        optional CARTESIA_MODEL (default sonic-3.6) and CARTESIA_VERSION.
   provider "speko":    needs SPEKO_API_KEY and the @spekoai/sdk package (npm i --no-save @spekoai/sdk);
                        optional SPEKO_TTS (default google-tts:gemini-3.8-flash-tts) and SPEKO_VOICE (default Charon).

   Lines come from scripts/voice-lines.cjs. A clip is written to
   public/voice/<chapter-id>/<lang>/<hash>.mp3 (24 kHz mono, 40 kbit/s, needs ffmpeg on the PATH);
   lines that already have a clip are skipped, so the run can be repeated after a failure.
   public/voice/<chapter-id>/<lang>.json is written once every line of the chapter has its clip. */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const EPISODES = {
    'timur-legacy': 'timur',
    'russian-empire': 'russianEmpire',
    'us-independence': 'usIndependence',
    'french-revolution': 'frenchRevolution',
    'lincoln-era': 'lincolnEra',
    'lenin-revolution': 'leninRevolution',
    'world-war-1': 'worldWar1',
    'world-war-2': 'worldWar2',
    'korea-destiny': 'koreanWar',
    'ussr-collapse': 'ussrCollapse',
    'hitler-rise': 'hitlerRise',
    'cold-war': 'coldWar',
    'future-earth': 'futureEarth',
    'ai-revolution': 'aiRevolution',
    'covid-pandemic': 'covidPandemic',
};

const [provider, lang, ...wanted] = process.argv.slice(2);
if (!['cartesia', 'speko'].includes(provider) || !lang) {
    throw new Error('usage: record-voice.cjs <cartesia|speko> <lang> [chapter-id ...]');
}
// characters per second a normal take falls in; Korean packs more sound into each character
const PACE = { ko: [2.5, 14], en: [7, 26], uz: [7, 26] };
const chapters = wanted.length ? wanted : Object.keys(EPISODES);
const root = path.resolve(__dirname, '..');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'voice-'));

function need(name) {
    const value = process.env[name];
    if (!value) throw new Error(`${name} is not set`);
    return value;
}

/** Returns { bytes, contentType } for one line. */
async function cartesia(text) {
    const response = await fetch('https://api.cartesia.ai/tts/bytes', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${need('CARTESIA_API_KEY')}`,
            'Cartesia-Version': process.env.CARTESIA_VERSION || '2026-08-14',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model_id: process.env.CARTESIA_MODEL || 'sonic-3.6',
            transcript: text,
            voice: { id: need('CARTESIA_VOICE_ID') },
            language: lang,
            output_format: { container: 'wav', encoding: 'pcm_s16le', sample_rate: 24000 },
        }),
    });
    if (!response.ok) throw new Error(`Cartesia ${response.status}: ${(await response.text()).slice(0, 200)}`);
    return { bytes: Buffer.from(await response.arrayBuffer()), contentType: 'audio/wav' };
}

let spekoClient = null;
async function speko(text) {
    if (!spekoClient) {
        const { Speko } = await import('@spekoai/sdk');
        spekoClient = new Speko({ apiKey: need('SPEKO_API_KEY') });
    }
    // one provider, model and voice for every line, so the narrator keeps one voice
    const result = await spekoClient.synthesize(text, {
        language: lang,
        voice: process.env.SPEKO_VOICE || 'Charon',
        constraints: { allowedProviders: { tts: [process.env.SPEKO_TTS || 'google-tts:gemini-3.8-flash-tts'] } },
    });
    // result.audio is a Uint8Array that may be a view into a larger buffer
    return { bytes: Buffer.from(result.audio), contentType: result.contentType || 'audio/wav' };
}

function toMp3({ bytes, contentType }, target) {
    const source = path.join(scratch, 'clip.bin');
    fs.writeFileSync(source, bytes);
    const rate = /rate=(\d+)/.exec(contentType)?.[1];
    const input = contentType.startsWith('audio/pcm') ? ['-f', 's16le', '-ar', rate || '24000', '-ac', '1', '-i', source] : ['-i', source];
    fs.mkdirSync(path.dirname(target), { recursive: true });
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...input, '-ac', '1', '-ar', '24000', '-b:a', '40k', target]);
}

function seconds(file) {
    return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());
}

(async () => {
    const speak = provider === 'cartesia' ? cartesia : speko;
    for (const chapterId of chapters) {
        const file = EPISODES[chapterId];
        if (!file) throw new Error(`Unknown chapter ${chapterId}`);
        const listFile = path.join(scratch, `${chapterId}-${lang}.json`);
        execFileSync('node', [path.join(__dirname, 'voice-lines.cjs'), chapterId, file, lang, listFile]);
        const lines = JSON.parse(fs.readFileSync(listFile, 'utf8'));
        const folder = path.join(root, 'public', 'voice', chapterId, lang);
        let made = 0;
        for (const line of lines) {
            const target = path.join(folder, `${line.hash}.mp3`);
            if (fs.existsSync(target)) continue;
            for (let attempt = 1; ; attempt++) {
                try {
                    toMp3(await speak(line.text), target);
                    // a clip far too short or too long for its text is a failed take
                    const length = seconds(target);
                    const pace = line.text.length / length;
                    const [low, high] = PACE[lang] || [6, 30];
                    // one-word lines carry fixed lead-in and tail silence, so only the length is checked
                    if (length < 0.4 || (line.text.length >= 15 && (pace < low || pace > high))) throw new Error(`odd pace ${pace.toFixed(1)} chars/s`);
                    break;
                } catch (error) {
                    fs.rmSync(target, { force: true });
                    if (attempt >= 3) throw new Error(`${chapterId} ${line.hash}: ${error.message}`);
                    await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
                }
            }
            made += 1;
        }
        const have = lines.filter((line) => fs.existsSync(path.join(folder, `${line.hash}.mp3`))).map((line) => line.hash);
        if (have.length === lines.length) fs.writeFileSync(path.join(root, 'public', 'voice', chapterId, `${lang}.json`), JSON.stringify(have.sort()));
        console.log(`${chapterId} ${lang}: ${made} recorded, ${have.length} of ${lines.length} clips present`);
    }
    fs.rmSync(scratch, { recursive: true, force: true });
})().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
