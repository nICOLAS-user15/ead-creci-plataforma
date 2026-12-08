// Leva as aulas escritas em dados (cursos/) ao protótipo: gera prototipo/js/dados-aulas.js com o vídeo, o PDF,
// as legendas e as perguntas de cada aula. Rode depois de montar os vídeos e os PDFs (node montar-tudo.js).
// Uso:  node gerar-dados.js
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
    const mp4 = path.join(PROTO, 'midia', `${aula.arquivo}.mp4`), pdf = path.join(PROTO, 'midia', `${aula.arquivo}.pdf`);
    if (![mp4, pdf, legendas].every(f => fs.existsSync(f))) return faltam.push(chave);
    const cues = JSON.parse(fs.readFileSync(legendas, 'utf8'));
    const duracao = `${Math.max(1, Math.round(cues[cues.length - 1].fim / 60))}min`;
    const item = {
        n: aula.n, duration: duracao,
        video: { name: `${aula.arquivo}.mp4`, size: fs.statSync(mp4).size, url: `midia/${aula.arquivo}.mp4`, duration: duracao },
        pdf: { name: `${aula.arquivo}.pdf`, size: fs.statSync(pdf).size, url: `midia/${aula.arquivo}.pdf` },
        captions: { name: `${aula.arquivo}.vtt`, cues: cues.map(c => [c.ini, c.fim, c.texto]) },
    };
    if (aula.perguntas && aula.perguntas.length) item.questions = aula.perguntas.map(([q, options, answer]) => ({ q, options, answer }));
    (cursos[curso.id] = cursos[curso.id] || []).push(item);
    // o mesmo curso oferecido por outras Regionais usa as mesmas aulas (ex.: x1 em SP, x3 no RJ e x4 em MG)
    (curso.tambem || []).forEach(outro => { iguais[outro] = curso.id; });
    n++;
});
if (faltam.length) console.log(`Ficaram de fora (falta vídeo, PDF ou legenda): ${faltam.join(', ')}`);

const linhas = Object.entries(cursos).map(([id, aulas]) =>
    `    ${id}: [\n${aulas.map(a => '        ' + JSON.stringify(a)).join(',\n')},\n    ],`).join('\n');
const saida = `/* ============================================================
   AULAS COM VÍDEO, PDF E LEGENDAS (arquivo gerado)
   Não edite à mão: este arquivo é escrito por ferramentas/midia-aulas/gerar-dados.js,
   a partir dos roteiros em ferramentas/midia-aulas/cursos/. Para mudar uma aula, mude o roteiro e gere de novo.
   Cada item liga uma aula ao seu vídeo e ao seu PDF (pasta midia/), às legendas e às perguntas do exercício.
   ============================================================ */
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
