/*
 * Gera prototipo/js/dados-aulas.js com vídeo, PDF, legendas e perguntas das aulas em cursos/.
 * Rode depois de montar os vídeos e os PDFs (node montar-tudo.js).
 */
// Uso: node gerar-dados.js
'use strict';
const fs = require('fs');
const path = require('path');
const { carregarAula, todasAsChaves } = require('./comum/curso.js');

const PROTO = path.join(__dirname, '..', '..', 'prototipo');
const cursos = {};
const iguais = {}; // curso que repete as aulas de outro: { x3: 'x1' }
let n = 0;
const faltam = [];
todasAsChaves().forEach(chave => {
    const { aula, curso, legendas } = carregarAula(chave);
    const mp4 = path.join(PROTO, 'midia', `${aula.arquivo}.mp4`),
        pdf = path.join(PROTO, 'midia', `${aula.arquivo}.pdf`);
    if (![mp4, pdf, legendas].every(f => fs.existsSync(f))) return faltam.push(chave);
    const cues = JSON.parse(fs.readFileSync(legendas, 'utf8'));
    const duracao = `${Math.max(1, Math.round(cues[cues.length - 1].fim / 60))}min`;
    // Campos com os mesmos nomes que o protótipo usa nas aulas.
    const item = {
        n: aula.n, duration: duracao,
        video: {
            name: `${aula.arquivo}.mp4`, size: fs.statSync(mp4).size,
            url: `midia/${aula.arquivo}.mp4`, duration: duracao
        },
        pdf: { name: `${aula.arquivo}.pdf`, size: fs.statSync(pdf).size, url: `midia/${aula.arquivo}.pdf` },
        captions: { name: `${aula.arquivo}.vtt`, cues: cues.map(c => [c.ini, c.fim, c.texto]) },
    };
    if (aula.perguntas && aula.perguntas.length)
        item.questions = aula.perguntas.map(([q, options, answer]) => ({ q, options, answer }));
    (cursos[curso.id] = cursos[curso.id] || []).push(item);
    // O mesmo curso oferecido por outras Regionais usa as mesmas aulas (ex.: x1 em SP, x3 no RJ e x4 em MG).
    (curso.tambem || []).forEach(outro => { iguais[outro] = curso.id; });
    n++;
});
if (faltam.length) console.log(`Ficaram de fora (falta vídeo, PDF ou legenda): ${faltam.join(', ')}`);

// Monta o texto do arquivo gerado; o cabeçalho e o código dentro do modelo vão para dados-aulas.js.
const linhas = Object.entries(cursos).map(([id, aulas]) =>
    `    ${id}: [\n${aulas.map(a => '        ' + JSON.stringify(a)).join(',\n')},\n    ],`).join('\n');
const saida = `/*
 * Aulas com vídeo, PDF, legendas e exercício. Arquivo gerado: não edite à mão.
 * Para mudar uma aula, edite o roteiro em ferramentas/midia-aulas/cursos/ e rode gerar-dados.js.
 */
const AULAS_COM_MIDIA = {
${linhas}
};
// Cursos iguais oferecidos por outras Regionais usam as mesmas aulas.
Object.entries(${JSON.stringify(iguais)}).forEach(([outro, origem]) => { AULAS_COM_MIDIA[outro] = JSON.parse(JSON.stringify(AULAS_COM_MIDIA[origem])); });
Object.entries(AULAS_COM_MIDIA).forEach(([cursoId, aulas]) => aulas.forEach(({ n, captions, questions, ...resto }) => {
    const aula = courseById(cursoId).lessons[n - 1];
    Object.assign(aula, resto, { captions: { name: captions.name, cues: captions.cues.map(([ini, fim, texto]) => ({ ini, fim, texto })) } });
    if (questions && aula.quiz) aula.questions = questions; // aula sem exercício continua sem perguntas
}));
`;
fs.writeFileSync(path.join(PROTO, 'js', 'dados-aulas.js'), saida);
console.log(`prototipo/js/dados-aulas.js: ${n} aulas de ${Object.keys(cursos).length} cursos`);
