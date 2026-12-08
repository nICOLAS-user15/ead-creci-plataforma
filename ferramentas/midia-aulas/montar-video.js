// Monta o vídeo de uma aula: narração (voz neural) + cenas animadas + legendas sincronizadas.
// Há dois jeitos de escrever uma aula:
//   - em pasta própria (aula1, aula2), com as cenas desenhadas à mão em cenas.js;
//   - em dados (cursos/c2.js), desenhada pelo modelo de cenas. A aula 1 do curso c2 se chama "c2-1".
// Uso:  node montar-video.js aula1             gera o vídeo em prototipo/midia e as legendas em aula1/legendas.json
//       node montar-video.js c2-1              o mesmo, para uma aula em dados (legendas em legendas/c2-1.json)
//       node montar-video.js aula1 --quadros  só salva imagens de conferência, sem gerar o vídeo
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const ffmpeg = require('ffmpeg-static');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const AULA = process.argv[2];
const EM_DADOS = /^[cx]\d+-\d+$/.test(AULA || '');
if (!AULA || (!EM_DADOS && !fs.existsSync(path.join(__dirname, AULA, 'conteudo.js')))) {
    console.error('Diga qual aula montar, por exemplo: node montar-video.js aula1   ou   node montar-video.js c2-1');
    process.exit(1);
}
const AQUI = __dirname;
const MIDIA = path.join(AQUI, '..', '..', 'prototipo', 'midia');
const FONTES = path.join(AQUI, '..', '..', 'prototipo', 'vendor', 'fonts');
fs.readdirSync(FONTES).forEach(f => GlobalFonts.registerFromPath(path.join(FONTES, f)));

// Aula em dados: tudo vem de comum/curso.js. Aula em pasta: conteudo.js e cenas.js da pasta.
const A = EM_DADOS ? require('./comum/curso.js').carregarAula(AULA) : {
    nome: require(`./${AULA}/conteudo.js`).nome, roteiro: require(`./${AULA}/conteudo.js`).cenas, ...require(`./${AULA}/cenas.js`),
    voz: 'pt-BR-FranciscaNeural', ritmo: '+0%', // a mesma voz e o mesmo ritmo das aulas em dados (Francisca)
    legendas: path.join(AQUI, AULA, 'legendas.json'), quadros: path.join(AQUI, AULA, 'quadros'),
};
const { nome: NOME, roteiro, W, H, desenhar } = A;
const VOZ = A.voz, RITMO = A.ritmo; // voz neural da Microsoft; ver comum/narracao.js
// As aulas em dados são mais curtas e simples: som e imagem um pouco mais leves, para o arquivo ficar pequeno
const CRF = EM_DADOS ? '25' : '23', SOM = EM_DADOS ? '80k' : '128k';
const FPS = 30;
const { narrarCena, silencio, wav, SR } = require('./comum/narracao.js');
const INICIO = 0.7, FIM = 1.0, PAUSA = 0.38; // silêncio no começo e no fim da cena; PAUSA: a legenda fica um pouco depois da fala (s)

(async () => {
    /* ---------- linha do tempo ---------- */
    const pcm = [], legendas = [], cenas = [];
    let t = 0;
    const junta = buf => { pcm.push(buf); t += buf.length / 2 / SR; };
    for (const c of roteiro) {
        const cena = { id: c.id, titulo: c.titulo, ini: t, F: [], D: [] };
        junta(silencio(INICIO));
        // a cena é narrada de uma vez (ver comum/narracao.js); cada pedaço traz uma fala e a pausa até a seguinte
        const pedacos = await narrarCena(VOZ, RITMO, c.falas.map(f => f[0]));
        pedacos.forEach(({ som, fala, dur: d }, j) => {
            const trechos = c.falas[j][1];
            const t0 = t + fala;
            cena.F.push(t0 - cena.ini); cena.D.push(d);
            // legenda: o tempo da fala é dividido entre os trechos, pelo tamanho de cada um
            const total = trechos.reduce((s, x) => s + x.length, 0);
            let a = t0;
            trechos.forEach((texto, k) => {
                const fim = k === trechos.length - 1 ? t0 + d + PAUSA * 0.8 : a + d * texto.length / total;
                legendas.push({ ini: Math.round(a * 10) / 10, fim: Math.round(fim * 10) / 10, texto });
                a = fim;
            });
            junta(som);
        });
        junta(silencio(FIM));
        cena.dur = t - cena.ini;
        cenas.push(cena);
    }
    const total = t;
    console.log(`duração ${total.toFixed(1)} s (${Math.floor(total / 60)} min ${Math.round(total % 60)} s), ${legendas.length} legendas`);

    const canvas = createCanvas(W, H), ctx = canvas.getContext('2d');
    const quadro = tg => {
        let i = cenas.findIndex(c => tg < c.ini + c.dur); if (i < 0) i = cenas.length - 1;
        desenhar(ctx, cenas[i], i, cenas.length, tg - cenas[i].ini, tg / total);
    };

    if (process.argv.includes('--quadros')) {
        // imagens de conferência: o meio e o fim de cada cena
        fs.mkdirSync(A.quadros, { recursive: true });
        cenas.forEach((c, i) => [0.5, 0.97].forEach((f, k) => {
            quadro(c.ini + c.dur * f);
            fs.writeFileSync(path.join(A.quadros, `cena${i + 1}-${k ? 'fim' : 'meio'}.png`), canvas.toBuffer('image/png'));
        }));
        return console.log(`quadros salvos em ${path.relative(AQUI, A.quadros)}`);
    }

    /* ---------- áudio ---------- */
    const narracao = path.join(AQUI, 'audio', `narracao-${AULA}.wav`);
    fs.writeFileSync(narracao, wav(Buffer.concat(pcm)));

    /* ---------- vídeo: cada quadro é desenhado e enviado ao ffmpeg ---------- */
    fs.mkdirSync(MIDIA, { recursive: true });
    const saida = path.join(MIDIA, `${NOME}.mp4`);
    const ff = spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y',
        '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
        '-i', narracao,
        '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-pix_fmt', 'yuv420p', '-g', String(FPS * 4),
        '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', SOM, '-ar', '48000', '-ac', '1',
        '-movflags', '+faststart', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.ceil(total * FPS);
    for (let f = 0; f < n; f++) {
        quadro(f / FPS);
        if (!ff.stdin.write(canvas.data())) await new Promise(ok => ff.stdin.once('drain', ok));
        if (f % (FPS * 20) === 0) process.stdout.write(`\r${Math.round(f / n * 100)}%  `);
    }
    ff.stdin.end();
    await new Promise((ok, erro) => ff.on('close', cod => cod ? erro(new Error(`ffmpeg saiu com ${cod}`)) : ok()));

    fs.mkdirSync(path.dirname(A.legendas), { recursive: true });
    fs.writeFileSync(A.legendas, JSON.stringify(legendas, null, 1));
    console.log(`\rvídeo: ${saida} (${(fs.statSync(saida).size / 1024 / 1024).toFixed(2)} MB)`);
    console.log(`legendas: ${path.relative(AQUI, A.legendas)} (rode "node ${EM_DADOS ? 'gerar-dados.js' : 'atualizar-dados.js ' + AULA}" para levar ao protótipo)`);
})().catch(e => { console.error('ERRO:', e && e.message || e); process.exit(1); });
