// Narração das aulas: voz neural da Microsoft (a do "Ler em voz alta" do Edge), pelo pacote msedge-tts. Precisa de internet.
//
// Cada cena é narrada de uma vez só, como uma pessoa lendo o texto inteiro: a entonação segue de uma frase para a
// outra, sem "recomeçar" a cada fala. O serviço devolve o tempo de cada palavra, e é por ele que se sabe onde cada
// fala começa e termina (para sincronizar a animação e as legendas).
// Se o serviço recusar a cena inteira, as falas são narradas uma a uma, como antes.
//
// Tudo fica guardado em audio/, com nome tirado da voz, do ritmo e do texto: o que não mudou não é narrado de novo.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const ffmpeg = require('ffmpeg-static');

const PASTA = path.join(__dirname, '..', 'audio');
const SR = 24000;            // amostras por segundo do áudio
const ENTRE_FALAS = 0.15;    // respiro a mais entre uma fala e a seguinte, além da pausa natural da voz (s)
const TICKS = 1e7;           // o serviço mede o tempo em unidades de 100 nanossegundos
fs.mkdirSync(PASTA, { recursive: true });

const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const espera = ms => new Promise(ok => setTimeout(ok, ms));

// Pede o áudio ao serviço; com "tempos", pede também o tempo de cada palavra. Tenta de novo quando a conexão cai.
async function sintetizar(voz, ritmo, texto, tempos, tentativas) {
    const chave = hash(`${voz}|${ritmo}|${tempos ? 'cena|' : ''}${texto}`);
    const mp3 = path.join(PASTA, `${chave}.mp3`), json = path.join(PASTA, `${chave}.json`);
    if (fs.existsSync(mp3) && (!tempos || fs.existsSync(json))) return { chave, mp3, json };
    const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
    const tmp = path.join(PASTA, `tmp-${chave}`);
    for (let vez = 1; ; vez++) {
        const tts = new MsEdgeTTS();
        try {
            fs.rmSync(tmp, { recursive: true, force: true });
            fs.mkdirSync(tmp, { recursive: true });
            await tts.setMetadata(voz, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, tempos ? { wordBoundaryEnabled: true } : undefined);
            const r = await tts.toFile(tmp, texto.replace(/&/g, 'e').replace(/</g, ''), { rate: ritmo });
            if (tempos) fs.renameSync(r.metadataFilePath, json);
            fs.renameSync(r.audioFilePath, mp3);
            return { chave, mp3, json };
        } catch (e) {
            if (vez >= tentativas) throw new Error(`a narração falhou em "${texto.slice(0, 60)}...": ${e.message}`);
            await espera(2000 * vez + Math.random() * 2000);
        } finally {
            fs.rmSync(tmp, { recursive: true, force: true });
            try { tts.close(); } catch (e) { /* já fechada */ }
        }
    }
}

// Amostras do áudio (16 bits, mono, 24 kHz). "corte" tira o silêncio do começo e do fim.
function amostras(mp3, corte) {
    const wav = mp3.replace(/\.mp3$/, corte ? '.wav' : '-cheio.wav');
    if (!fs.existsSync(wav)) {
        const c = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03';
        execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-i', mp3, ...(corte ? ['-af', `${c},areverse,${c},areverse`] : []),
            '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', wav]);
    }
    const b = fs.readFileSync(wav);
    let p = 12;
    while (b.toString('ascii', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
    return b.subarray(p + 8, p + 8 + b.readUInt32LE(p + 4));
}

// Tempo de cada palavra, na ordem: [{ texto, ini, fim }] em segundos
function palavras(json) {
    const s = fs.readFileSync(json, 'utf8'), out = [];
    const re = /"Type":\s*"WordBoundary",\s*"Data":\s*\{\s*"Offset":\s*(\d+),\s*"Duration":\s*(\d+),\s*"text":\s*\{\s*"Text":\s*"((?:[^"\\]|\\.)*)"/g;
    for (let m; (m = re.exec(s));) out.push({ texto: JSON.parse(`"${m[3]}"`), ini: m[1] / TICKS, fim: (Number(m[1]) + Number(m[2])) / TICKS });
    return out;
}

const corta = (buf, a, b) => buf.subarray(Math.max(0, Math.round(a * SR)) * 2, Math.min(buf.length / 2, Math.round(b * SR)) * 2);

// Narra as falas de uma cena. Devolve uma lista, uma por fala: { som (amostras), fala (s, onde a voz começa dentro de "som"),
// dur (s, quanto dura a voz) }. Entre uma fala e a seguinte já vem a pausa natural da voz.
async function narrarCena(voz, ritmo, falas) {
    try {
        const texto = falas.join(' ');
        const { mp3, json } = await sintetizar(voz, ritmo, texto, true, 4);
        const todas = amostras(mp3, false), ps = palavras(json);
        // em que fala está cada palavra: procura a palavra no texto, da esquerda para a direita
        const inicios = []; let pos = 0;
        falas.forEach(f => { inicios.push(pos); pos += f.length + 1; });
        const porFala = falas.map(() => []);
        let cursor = 0;
        ps.forEach(p => {
            const i = texto.indexOf(p.texto, cursor);
            if (i < 0) return;
            cursor = i + p.texto.length;
            let k = inicios.length - 1; while (inicios[k] > i) k--;
            porFala[k].push(p);
        });
        if (porFala.some(l => !l.length)) throw new Error('tempo das palavras incompleto');
        const ini = porFala.map(l => l[0].ini), fim = porFala.map(l => l[l.length - 1].fim);
        // cada pedaço vai de pouco antes da fala até o começo da seguinte (a pausa natural fica junto)
        const de = ini.map(x => Math.max(0, x - 0.06));
        return falas.map((_, k) => {
            const ate = k < falas.length - 1 ? de[k + 1] : fim[k] + 0.12;
            const som = Buffer.concat([corta(todas, de[k], ate), k < falas.length - 1 ? silencio(ENTRE_FALAS) : Buffer.alloc(0)]);
            return { som, fala: ini[k] - de[k], dur: fim[k] - ini[k] };
        });
    } catch (e) {
        // plano B: uma fala de cada vez, com a pausa fixa de antes
        console.warn(`  (narrando fala a fala: ${e.message.slice(0, 90)})`);
        const out = [];
        for (let k = 0; k < falas.length; k++) {
            const { mp3 } = await sintetizar(voz, ritmo, falas[k], false, 6);
            const som = amostras(mp3, true);
            out.push({ som: Buffer.concat([som, k < falas.length - 1 ? silencio(0.38) : Buffer.alloc(0)]), fala: 0, dur: som.length / 2 / SR });
        }
        return out;
    }
}

function silencio(seg) { return Buffer.alloc(Math.round(seg * SR) * 2); }

// Cabeçalho WAV para as amostras
function wav(dados) {
    const cab = Buffer.alloc(44);
    cab.write('RIFF', 0); cab.writeUInt32LE(36 + dados.length, 4); cab.write('WAVEfmt ', 8); cab.writeUInt32LE(16, 16);
    cab.writeUInt16LE(1, 20); cab.writeUInt16LE(1, 22); cab.writeUInt32LE(SR, 24); cab.writeUInt32LE(SR * 2, 28);
    cab.writeUInt16LE(2, 32); cab.writeUInt16LE(16, 34); cab.write('data', 36); cab.writeUInt32LE(dados.length, 40);
    return Buffer.concat([cab, dados]);
}

module.exports = { narrarCena, silencio, wav, SR };
