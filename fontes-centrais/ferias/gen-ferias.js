// Gera as imagens da Central de Férias (fal.ai Flux dev, ~US$ 0,025 cada). Lê a FAL_KEY do .env.local sem imprimi-la.
// Uso: node gen-ferias.js <.env.local> <pasta-de-saída> <colorir|maker> <candidatos> [arquivos específicos...]
// colorir → PNG preto e branco puro (limiar), 1240×1654 (A4 a ~150 dpi na área útil). maker → JPG 800×600.
// Curadoria: olhar a folha de contato e copiar a escolhida para public/assets/ferias/<colorir|maker>/<arquivo>.<ext>
const fs = require('fs'); const path = require('path'); const sharp = require('sharp');
const [ENV, OUT, TIPO, NC, ...only] = process.argv.slice(2); const N = +NC || 2;
const KEY = (fs.readFileSync(ENV, 'utf8').match(/^FAL_KEY=(.+)$/m) || [])[1].trim().replace(/^["']|["']$/g, '');
const { COLORIR, MAKER } = require('./imagens.js');
const NIVEL = {
  1: 'very simple, very thick bold outlines, few large shapes, big empty areas to color, no background details',
  2: 'simple, thick clean outlines, a few background elements, medium sized areas',
  3: 'detailed full scene, clean outlines, many medium and small areas to color',
};
const promptColorir = (n, s) => `Black and white coloring book page for children: ${s}. ${NIVEL[n]}. Pure white background, crisp black line art only, closed shapes, no shading, no gray, no hatching, no color, no text, no letters, no border frame, centered composition, original cute cartoon style.`;
const promptMaker = s => `Bright friendly flat illustration of ${s}, homemade kids craft project made at home with simple materials, on a light wooden table, soft pastel background, no people, no hands, no text, no letters, clean modern children's book illustration style.`;
// traço preto puro: realça (normalise) antes do limiar, corta a sobra branca e centraliza com margem na proporção A4
async function linhaPB(buf, saida) {
  const pb = await sharp(buf).flatten({ background: '#fff' }).grayscale().normalise().threshold(185).toBuffer();
  const cortado = await sharp(pb).trim({ background: '#ffffff', threshold: 20 }).toBuffer();
  const meio = await sharp(cortado).resize(1160, 1560, { fit: 'inside', withoutEnlargement: false, kernel: 'lanczos3' }).threshold(160).toBuffer();
  const m = await sharp(meio).metadata();
  await sharp({ create: { width: 1240, height: 1654, channels: 3, background: '#fff' } }).composite([{ input: meio, left: Math.round((1240 - m.width) / 2), top: Math.round((1654 - m.height) / 2) }])
    .grayscale().png({ compressionLevel: 9, palette: true, colours: 2 }).toFile(saida);
}
module.exports.linhaPB = linhaPB;
async function uma(arq, prompt, suf) {
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch('https://fal.run/fal-ai/flux/dev', { method: 'POST', headers: { Authorization: 'Key ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, image_size: TIPO === 'colorir' ? 'portrait_4_3' : 'landscape_4_3', num_images: 1, num_inference_steps: 28, seed: Math.random() * 1e6 | 0, enable_safety_checker: true }) });
      if (!r.ok) throw new Error('http ' + r.status + ' ' + (await r.text()).slice(0, 120));
      const j = await r.json(); const b = Buffer.from(await (await fetch(j.images[0].url)).arrayBuffer());
      if (TIPO === 'colorir') { fs.writeFileSync(path.join(OUT, arq + '-' + suf + '.raw.jpg'), b); await linhaPB(b, path.join(OUT, arq + '-' + suf + '.png')); }
      else await sharp(b).resize(800, 600).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, arq + '-' + suf + '.jpg'));
      return arq;
    } catch (e) { if (t === 2) return arq + ' (FALHOU: ' + e.message + ')'; }
  }
}
if (require.main === module) (async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const lista = TIPO === 'colorir' ? COLORIR.map(x => [x[0], promptColorir(x[3], x[4])]) : MAKER.map(x => [x[0], promptMaker(x[1])]);
  const fila = lista.filter(x => !only.length || only.includes(x[0])).flatMap(([a, p]) => Array.from({ length: N }, (_, i) => [a, p, 'abcdef'[i]]));
  const res = [];
  for (let i = 0; i < fila.length; i += 6) res.push(...await Promise.all(fila.slice(i, i + 6).map(x => uma(...x))));
  console.log(res.filter(x => x.includes('FALHOU')).join('\n') || 'todas geradas: ' + res.length);
})();
