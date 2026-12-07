// Gera o PDF de apoio de uma aula escrita em dados (cursos/<curso>.js), em prototipo/midia.
// Uso:  node montar-pdf.js c2-1        uma aula
//       node montar-pdf.js todas       todas as aulas em dados
// Blocos do PDF (campo "pdf" da aula):
//   ['h', 'Título da seção']   ['p', 'Parágrafo']   ['l', ['item', 'item']]   ['d', 'Regra em destaque']
//   ['n', 'Frase em negrito']  ['t', ['Coluna', 'Coluna'], [['célula', 'célula'], ...], [frações das larguras]]
'use strict';
const { novoPdf } = require('./comum/pdf.js');
const { carregarAula, todasAsChaves } = require('./comum/curso.js');

function montar(chave) {
    const { aula, curso } = carregarAula(chave);
    const p = novoPdf({
        nome: aula.arquivo, curso: curso.curso,
        titulo: `Aula ${aula.n}: ${aula.titulo}`,
        subtitulo: 'Leia junto com o vídeo da aula. Tempo de leitura: cerca de 5 minutos.',
        rodape: `EAD CRECI · ${curso.curso} · Aula ${aula.n} · material de demonstração do protótipo`,
    });
    aula.pdf.forEach(([tipo, a, b, c]) => {
        if (tipo === 'h') p.titulo(a, 150);
        else if (tipo === 'p') p.par(a);
        else if (tipo === 'n') p.par(a, { bold: true });
        else if (tipo === 'l') p.itens(a);
        else if (tipo === 'd') p.destaque(a);
        else if (tipo === 't') p.tabela(a, b, (c || a.map(() => 1 / a.length)).map(f => f * p.W));
        else throw new Error(`${chave}: bloco de PDF desconhecido: ${tipo}`);
    });
    process.stdout.write(`${chave} (${aula.arquivo}.pdf): `);
    p.fechar();
}

const alvo = process.argv[2];
if (!alvo) { console.error('Diga a aula, por exemplo: node montar-pdf.js c2-1   (ou "todas")'); process.exit(1); }
(alvo === 'todas' ? todasAsChaves() : [alvo]).forEach(montar);
