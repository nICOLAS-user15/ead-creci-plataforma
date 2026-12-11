/*
 * Copia para prototipo/js/dados.js os tempos das legendas e o tamanho dos arquivos de uma aula em pasta.
 * Rode depois de gerar o vídeo ou o PDF, para legenda e transcrição continuarem sincronizadas.
 */
// Uso: node atualizar-dados.js aula1
'use strict';
const fs = require('fs');
const path = require('path');

const AULA = process.argv[2];
if (!AULA || !fs.existsSync(path.join(__dirname, AULA, 'legendas.json'))) {
    console.error('Diga qual aula atualizar (e gere o vídeo dela antes), por exemplo: node atualizar-dados.js aula1');
    process.exit(1);
}
const { nome } = require(`./${AULA}/conteudo.js`);
const legendas = require(`./${AULA}/legendas.json`);
const raiz = path.join(__dirname, '..', '..', 'prototipo');
const arquivo = path.join(raiz, 'js', 'dados.js');
let s = fs.readFileSync(arquivo, 'utf8');

// Troca a lista de legendas (cues) da aula pelos tempos novos.
const ini = s.indexOf('        cues: [\n', s.indexOf(`name: '${nome}.vtt'`));
const fim = s.indexOf('        ].map(([ini, fim, texto])', ini);
if (s.indexOf(`name: '${nome}.vtt'`) < 0 || ini < 0 || fim < 0)
    throw new Error(`Não achei a lista de legendas de ${nome} em dados.js`);
const linhas = legendas.map(c => `            [${c.ini}, ${c.fim}, ${JSON.stringify(c.texto)}],`).join('\n');
s = s.slice(0, ini) + '        cues: [\n' + linhas + '\n' + s.slice(fim);

// Atualiza o tamanho do vídeo e do PDF.
['mp4', 'pdf'].forEach(ext => {
    const arq = `${nome}.${ext}`;
    const tamanho = fs.statSync(path.join(raiz, 'midia', arq)).size;
    const antes = s;
    s = s.replace(new RegExp(`(name: '${arq.replace(/\./g, '\\.')}', size: )\\d+`), `$1${tamanho}`);
    if (s === antes && !s.includes(`name: '${arq}', size: ${tamanho}`))
        throw new Error(`Não achei o tamanho de ${arq} em dados.js`);
});

fs.writeFileSync(arquivo, s);
console.log(`dados.js atualizado (${AULA}): ${legendas.length} legendas, até ${legendas[legendas.length - 1].fim} s`);
