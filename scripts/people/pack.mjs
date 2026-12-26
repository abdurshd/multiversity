/* Shrinks the exported people for the web: WebP textures and meshopt geometry.
   Install the tools outside the project first, then point NODE_PATH-style at them:
     npm i --prefix /tmp/gt @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions sharp meshoptimizer
     node scripts/people/pack.mjs /tmp/gt <folder with .glb> public/people */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const [tools, from, to, ...only] = process.argv.slice(2);
const need = createRequire(path.join(path.resolve(tools), 'package.json'));
const { NodeIO } = need('@gltf-transform/core');
const { ALL_EXTENSIONS } = need('@gltf-transform/extensions');
const { dedup, prune, weld, meshopt, resample, textureCompress } = need('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder } = need('meshoptimizer');
const sharp = need('sharp');

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
fs.mkdirSync(to, { recursive: true });
const files = fs.readdirSync(from).filter(f => f.endsWith('.glb') && (!only.length || only.includes(f.slice(0, -4))));
let total = 0;
const work = async () => {
    for (let f = files.shift(); f; f = files.shift()) {
        const doc = await io.read(path.join(from, f));
        for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
            const plain = !p.getMaterial()?.getBaseColorTexture();
            if (plain && !f.startsWith('c-')) p.setAttribute('COLOR_0', null);
        }
        await doc.transform(
            // two garments of one colour stay two materials: the app lays each at its own depth
            dedup({ keepUniqueNames: true }), resample(), prune({ keepAttributes: true }), weld(),
            textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^(?!normalTexture).*$/, quality: 82 }),
            textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^normalTexture$/, quality: 84 }),
            meshopt({ encoder: MeshoptEncoder, level: 'high' }),
        );
        const out = await io.writeBinary(doc);
        total += out.byteLength;
        fs.writeFileSync(path.join(to, f), out);
    }
};
await Promise.all([work(), work(), work()]);
console.log(fs.readdirSync(to).length, 'files', (total / 1048576).toFixed(1), 'MB');
