// Gera amostras de voz para escolher a narração: o mesmo trecho de aula, lido por cada voz disponível.
// Uso:  node amostras-de-voz.js      cria amostras/index.html (abra no navegador e ouça)
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ffmpeg = require('ffmpeg-static');
const { narrarCena, silencio, wav } = require('./comum/narracao.js');
const { carregarAula, falado } = require('./comum/curso.js');

const VOZES = [
    ['pt-BR-ThalitaMultilingualNeural', 'Thalita', 'feminina, brasileira (a mais nova das três brasileiras)'],
    ['pt-BR-FranciscaNeural', 'Francisca', 'feminina, brasileira (a das Aulas 1 e 2 de Matemática Financeira)'],
    ['pt-BR-AntonioNeural', 'Antonio', 'masculina, brasileira'],
    ['en-US-AvaMultilingualNeural', 'Ava', 'feminina, multilíngue (fala português, pode ter leve sotaque)'],
    ['en-US-EmmaMultilingualNeural', 'Emma', 'feminina, multilíngue (fala português, pode ter leve sotaque)'],
    ['en-US-AndrewMultilingualNeural', 'Andrew', 'masculina, multilíngue (fala português, pode ter leve sotaque)'],
    ['en-US-BrianMultilingualNeural', 'Brian', 'masculina, multilíngue (fala português, pode ter leve sotaque)'],
];
const SAIDA = path.join(__dirname, 'amostras');
fs.mkdirSync(SAIDA, { recursive: true });

// Trecho: a cena "O sinal" da Aula 1 de Direito Imobiliário
const { aula } = carregarAula('c2-1');
const cena = aula.cenas.find(c => c.titulo === 'O sinal');
const falas = cena.falas.map(falado);

(async () => {
    const itens = [];
    for (const [voz, nome, desc] of VOZES) {
        process.stdout.write(`${nome}... `);
        try {
            const pedacos = await narrarCena(voz, '+0%', falas);
            const w = path.join(SAIDA, `${nome}.wav`), m = path.join(SAIDA, `${nome}.mp3`);
            fs.writeFileSync(w, wav(Buffer.concat([silencio(0.3), ...pedacos.map(p => p.som)])));
            execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-i', w, '-b:a', '96k', m]);
            fs.unlinkSync(w);
            itens.push({ nome, desc, arq: `${nome}.mp3` });
            console.log('ok');
        } catch (e) { console.log('falhou:', e.message.slice(0, 80)); }
    }
    const html = `<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>Amostras de voz</title>
<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;color:#0f172a}h1{font-size:24px}
.v{border:1px solid #cbd5e1;border-radius:12px;padding:14px 18px;margin:12px 0}.v b{font-size:18px}.v p{margin:4px 0 10px;color:#475569}
audio{width:100%}blockquote{background:#f1f5f9;border-left:4px solid #1d4ed8;margin:0;padding:12px 16px;color:#334155}</style>
<h1>Amostras de voz para as aulas</h1>
<p>Todas leem o mesmo trecho (Direito Imobiliário, Aula 1, cena "O sinal"), já com a narração nova: a cena é lida de uma vez, sem recomeçar a cada frase.</p>
<blockquote>${falas.join(' ')}</blockquote>
${itens.map(i => `<div class="v"><b>${i.nome}</b><p>${i.desc}</p><audio controls preload="none" src="${i.arq}"></audio></div>`).join('\n')}
</html>`;
    fs.writeFileSync(path.join(SAIDA, 'index.html'), html);
    console.log(`\nAbra ${path.join(SAIDA, 'index.html')}`);
})();
