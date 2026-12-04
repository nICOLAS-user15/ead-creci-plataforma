// Depois de gerar o vídeo ou o PDF: copia os tempos das legendas (legendas.json) e o tamanho dos arquivos
// para a Aula 2 em prototipo/js/dados.js, para a legenda e a transcrição continuarem sincronizadas.
'use strict';
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..', '..', 'prototipo');
const arquivo = path.join(raiz, 'js', 'dados.js');
const legendas = require('./legendas.json');
let s = fs.readFileSync(arquivo, 'utf8');

const ini = s.indexOf('        cues: [\n', s.indexOf("name: 'aula2-juros-simples-e-compostos.vtt'"));
const fim = s.indexOf('        ].map(([ini, fim, texto])', ini);
if (ini < 0 || fim < 0) throw new Error('Não achei a lista de legendas da Aula 2 em dados.js');
const linhas = legendas.map(c => `            [${c.ini}, ${c.fim}, ${JSON.stringify(c.texto)}],`).join('\n');
s = s.slice(0, ini) + '        cues: [\n' + linhas + '\n' + s.slice(fim);

['mp4', 'pdf'].forEach(ext => {
    const nome = `aula2-juros-simples-e-compostos.${ext}`;
    const tamanho = fs.statSync(path.join(raiz, 'midia', nome)).size;
    const antes = s;
    s = s.replace(new RegExp(`(name: '${nome.replace(/\./g, '\\.')}', size: )\\d+`), `$1${tamanho}`);
    if (s === antes && !s.includes(`size: ${tamanho}`)) throw new Error(`Não achei o tamanho de ${nome} em dados.js`);
});

fs.writeFileSync(arquivo, s);
console.log(`dados.js atualizado: ${legendas.length} legendas, até ${legendas[legendas.length - 1].fim} s`);
