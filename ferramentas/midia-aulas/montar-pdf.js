/*
 * Gera em prototipo/midia o PDF de apoio de uma aula escrita em dados (cursos/<curso>.js).
 */
// Uso: node montar-pdf.js c2-1    (uma aula)
//      node montar-pdf.js todas   (todas as aulas em dados)
'use strict';
const { novoPdf } = require('./comum/pdf.js');
const { carregarAula, todasAsChaves } = require('./comum/curso.js');
const PRATICA = require('./cursos/pdf-pratica.js');

function montar(chave) {
    const { aula, curso } = carregarAula(chave);
    const p = novoPdf({
        nome: aula.arquivo, curso: curso.curso,
        titulo: `Aula ${aula.n}: ${aula.titulo}`,
        subtitulo: 'Leia junto com o vídeo da aula. Tempo de leitura: cerca de 10 minutos.',
        rodape: `EAD CRECI · ${curso.curso} · Aula ${aula.n} · material de demonstração do protótipo`,
    });
    // Blocos do campo "pdf": h título, p parágrafo, n negrito, l lista, d destaque,
    // t tabela ([cabeçalho], [linhas], [frações das larguras]).
    aula.pdf.forEach(([tipo, a, b, c]) => {
        if (tipo === 'h') p.titulo(a, 150);
        else if (tipo === 'p') p.par(a);
        else if (tipo === 'n') p.par(a, { bold: true });
        else if (tipo === 'l') p.itens(a);
        else if (tipo === 'd') p.destaque(a);
        else if (tipo === 't') p.tabela(a, b, (c || a.map(() => 1 / a.length)).map(f => f * p.W));
        else throw new Error(`${chave}: bloco de PDF desconhecido: ${tipo}`);
    });
    // Depois do conteúdo: na prática, resumo da aula, exercício resolvido e o fecho.
    const extra = PRATICA[chave];
    if (!extra) throw new Error(`${chave}: falta a parte prática em cursos/pdf-pratica.js`);
    let num = aula.pdf.filter(b => b[0] === 'h').length;
    p.titulo(`${++num}. Na prática`, 150);
    p.par(extra.caso[0]);
    p.itens(extra.caso[1]);
    const resumo = aula.cenas[aula.cenas.length - 1];
    p.titulo(`${++num}. Resumo da aula`, 150);
    p.tabela(['Ponto', 'Em poucas palavras'], resumo.itens, [0.3 * p.W, 0.7 * p.W]);
    p.titulo(`${++num}. Exercício resolvido`, 150);
    p.par(extra.resolvido[0], { bold: true });
    p.itens(extra.resolvido[1]);
    p.par(aula.exercicio ? 'Agora, volte à aula e responda o exercício. Você tem até 3 tentativas, e vale a maior nota.'
        : `Esta aula não tem exercício. ${aula.proxima ? `Siga para a próxima aula: ${aula.proxima}.` : ''}`, { bold: true });
    process.stdout.write(`${chave} (${aula.arquivo}.pdf): `);
    p.fechar();
}

const alvo = process.argv[2];
if (!alvo) { console.error('Diga a aula, por exemplo: node montar-pdf.js c2-1   (ou "todas")'); process.exit(1); }
(alvo === 'todas' ? todasAsChaves() : [alvo]).forEach(montar);
