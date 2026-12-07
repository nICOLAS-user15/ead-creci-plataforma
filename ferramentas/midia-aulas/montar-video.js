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
const crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
const ffmpeg = require('ffmpeg-static');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const AULA = process.argv[2];
const EM_DADOS = /^c\d+-\d+$/.test(AULA || '');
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
    voz: 'pt-BR-FranciscaNeural', ritmo: '-4%', // um pouco mais devagar, em tom de aula
    legendas: path.join(AQUI, AULA, 'legendas.json'), quadros: path.join(AQUI, AULA, 'quadros'),
};
const { nome: NOME, roteiro, W, H, desenhar } = A;
const VOZ = A.voz, RITMO = A.ritmo; // voz neural da Microsoft (a do "Ler em voz alta" do Edge); precisa de internet
// As aulas em dados são mais curtas e simples: som e imagem um pouco mais leves, para o arquivo ficar pequeno
const CRF = EM_DADOS ? '25' : '23', SOM = EM_DADOS ? '80k' : '128k';
const FPS = 30, SR = 24000;
const INICIO = 0.7, PAUSA = 0.38, FIM = 1.0; // silêncio no começo da cena, entre as falas e no fim da cena (s)

fs.mkdirSync(path.join(AQUI, 'audio'), { recursive: true });

/* ---------- narração ---------- */
// Cada fala vira um arquivo em audio/, com nome tirado do texto: fala que não mudou não é gerada de novo.
async function narrar(fala) {
    const chave = crypto.createHash('sha1').update(`${VOZ}|${RITMO}|${fala}`).digest('hex').slice(0, 16);
    const mp3 = path.join(AQUI, 'audio', `${chave}.mp3`), wav = path.join(AQUI, 'audio', `${chave}.wav`);
    if (!fs.existsSync(mp3)) {
        const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
        const tmp = path.join(AQUI, 'audio', `tmp-${chave}`);
        // o serviço de voz às vezes derruba a conexão: tenta de novo algumas vezes antes de desistir
        for (let vez = 1; ; vez++) {
            const tts = new MsEdgeTTS();
            try {
                fs.rmSync(tmp, { recursive: true, force: true });
                fs.mkdirSync(tmp, { recursive: true });
                await tts.setMetadata(VOZ, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
                const { audioFilePath } = await tts.toFile(tmp, fala, { rate: RITMO });
                fs.renameSync(audioFilePath, mp3);
                fs.rmSync(tmp, { recursive: true, force: true });
                break;
            } catch (e) {
                fs.rmSync(tmp, { recursive: true, force: true });
                if (vez >= 8) throw new Error(`a narração falhou na fala "${fala.slice(0, 70)}...": ${e.message}`);
                await new Promise(ok => setTimeout(ok, 2000 * vez + Math.random() * 2000));
            } finally { try { tts.close(); } catch (e) { /* já fechada */ } }
        }
    }
    if (!fs.existsSync(wav)) {
        // tira o silêncio do começo e do fim: as pausas são as definidas aqui em cima
        const corte = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03';
        execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-i', mp3, '-af', `${corte},areverse,${corte},areverse`, '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', wav]);
    }
    // amostras do WAV (procura o bloco "data")
    const b = fs.readFileSync(wav);
    let p = 12;
    while (b.toString('ascii', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
    return b.subarray(p + 8, p + 8 + b.readUInt32LE(p + 4));
}
const silencio = seg => Buffer.alloc(Math.round(seg * SR) * 2);

(async () => {
    /* ---------- linha do tempo ---------- */
    const pcm = [], legendas = [], cenas = [];
    let t = 0;
    const junta = buf => { pcm.push(buf); t += buf.length / 2 / SR; };
    for (const c of roteiro) {
        const cena = { id: c.id, titulo: c.titulo, ini: t, F: [], D: [] };
        junta(silencio(INICIO));
        for (let j = 0; j < c.falas.length; j++) {
            const [fala, trechos] = c.falas[j];
            const som = await narrar(fala);
            const d = som.length / 2 / SR;
            cena.F.push(t - cena.ini); cena.D.push(d);
            // legenda: o tempo da fala é dividido entre os trechos, pelo tamanho de cada um
            const total = trechos.reduce((s, x) => s + x.length, 0);
            let a = t;
            trechos.forEach((texto, k) => {
                const fim = k === trechos.length - 1 ? t + d + PAUSA * 0.8 : a + d * texto.length / total;
                legendas.push({ ini: Math.round(a * 10) / 10, fim: Math.round(fim * 10) / 10, texto });
                a = fim;
            });
            junta(som);
            junta(silencio(j === c.falas.length - 1 ? FIM : PAUSA));
        }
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
    const dados = Buffer.concat(pcm);
    const cab = Buffer.alloc(44);
    cab.write('RIFF', 0); cab.writeUInt32LE(36 + dados.length, 4); cab.write('WAVEfmt ', 8); cab.writeUInt32LE(16, 16);
    cab.writeUInt16LE(1, 20); cab.writeUInt16LE(1, 22); cab.writeUInt32LE(SR, 24); cab.writeUInt32LE(SR * 2, 28);
    cab.writeUInt16LE(2, 32); cab.writeUInt16LE(16, 34); cab.write('data', 36); cab.writeUInt32LE(dados.length, 40);
    const narracao = path.join(AQUI, 'audio', `narracao-${AULA}.wav`);
    fs.writeFileSync(narracao, Buffer.concat([cab, dados]));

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
