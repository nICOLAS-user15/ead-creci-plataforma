/*
 * Monta os vídeos e os PDFs das aulas escritas em dados (cursos/), várias ao mesmo tempo.
 * No fim, rode "node gerar-dados.js" para levar tudo ao protótipo.
 */
// Uso: node montar-tudo.js             (só o que ainda não foi montado)
//      node montar-tudo.js c4 c9-2     (só o curso c4 e a aula 2 do c9)
//      node montar-tudo.js --refazer   (tudo de novo)
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { carregarAula, todasAsChaves } = require('./comum/curso.js');

const JUNTAS = 3; // quantas aulas montar ao mesmo tempo
const args = process.argv.slice(2);
const refazer = args.includes('--refazer');
const pedidas = args.filter(a => !a.startsWith('--'));
const MIDIA = path.join(__dirname, '..', '..', 'prototipo', 'midia');

let chaves = todasAsChaves();
if (pedidas.length) chaves = chaves.filter(k => pedidas.includes(k) || pedidas.includes(k.split('-')[0]));
// Sem pedido nem --refazer, pula as aulas que já têm vídeo e legendas.
const fila = chaves.filter(k => {
    const a = carregarAula(k);
    return refazer || pedidas.length || !fs.existsSync(a.legendas) || !fs.existsSync(path.join(MIDIA, `${a.nome}.mp4`));
});
console.log(`${fila.length} aula(s) para montar${fila.length ? ': ' + fila.join(', ') : ''}`);

/** Roda outro script desta pasta para uma aula e devolve o código de saída e o que ele imprimiu. */
const roda = (programa, chave) => new Promise(ok => {
    const p = spawn(process.execPath, [path.join(__dirname, programa), chave], { cwd: __dirname });
    let saida = '';
    p.stdout.on('data', d => saida += d); p.stderr.on('data', d => saida += d);
    p.on('close', cod => ok({ cod, saida }));
});

const falhas = [];

/** Tira aulas da fila, uma por vez, e monta o vídeo e depois o PDF de cada uma. */
async function trabalhador() {
    for (let k; (k = fila.shift());) {
        const t0 = Date.now();
        const v = await roda('montar-video.js', k);
        // Linha "vídeo:" (ou o erro) do montar-video.js, sem a pasta: nome do arquivo e tamanho.
        const linha = (v.saida.split(/[\r\n]+/).find(l => /^(vídeo:|ERRO)/.test(l)) || '')
            .replace(/^vídeo: .*[\\/]/, '');
        if (v.cod) { falhas.push(k); console.log(`${k}  FALHOU  ${linha}`); continue; }
        const p = await roda('montar-pdf.js', k);
        if (p.cod) {
            falhas.push(k);
            console.log(`${k}  FALHOU no PDF  ${p.saida.trim().split('\n').pop()}`);
            continue;
        }
        console.log(`${k}  pronto em ${Math.round((Date.now() - t0) / 1000)} s  ${linha}`);
    }
}

Promise.all(Array.from({ length: JUNTAS }, trabalhador)).then(() => {
    console.log(falhas.length
        ? `Falharam: ${falhas.join(', ')}. Rode de novo para tentar só essas.`
        : 'Tudo montado.');
    process.exit(falhas.length ? 1 : 0);
});
