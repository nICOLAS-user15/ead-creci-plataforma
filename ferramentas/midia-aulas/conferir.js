// Confere os roteiros em cursos/: ícones que existem, tipos de cena, perguntas com 3 alternativas e nomes de arquivo.
// Uso: node conferir.js
'use strict';
const { carregarCurso, todasAsChaves, falado } = require('./comum/curso.js');
const { existe } = require('./comum/icone.js');
const { TIPOS } = require('./comum/modelo-cenas.js');
let erros = 0, falas = 0, palavras = 0;
const erro = (onde, msg) => { erros++; console.log(`ERRO ${onde}: ${msg}`); };
const ic = (onde, nome) => { if (!existe(nome)) erro(onde, `ícone não existe: ${nome}`); };
const chaves = todasAsChaves();
[...new Set(chaves.map(c => c.split('-')[0]))].forEach(id => {
    const curso = carregarCurso(id);
    ic(id, curso.icone);
    curso.aulas.forEach(a => {
        const onde = `${id}-${a.n}`;
        if (!/^[a-z0-9-]+$/.test(a.arquivo) || !a.arquivo.startsWith(`${id}-aula${a.n}-`)) erro(onde, `nome de arquivo fora do padrão: ${a.arquivo}`);
        if (a.cenas[0].tipo !== 'abertura' || a.cenas[a.cenas.length - 1].tipo !== 'resumo') erro(onde, 'a aula deve começar com abertura e terminar com resumo');
        a.cenas.forEach((c, i) => {
            if (!TIPOS.includes(c.tipo)) erro(onde, `cena ${i}: tipo ${c.tipo}`);
            if (c.tipo !== 'abertura' && !c.titulo) erro(onde, `cena ${i}: sem título`);
            if (c.tipo === 'cartoes') c.itens.forEach(x => ic(onde, x[0]));
            if (c.tipo === 'comparar') [c.a, c.b].forEach(x => ic(onde, x.icone));
            if (c.icones) c.icones.forEach(x => ic(onde, x));
            c.falas.forEach(f => { falas++; palavras += falado(f).split(/\s+/).length; if (/[{}|]/.test(falado(f))) erro(onde, `chaves mal fechadas: ${f.slice(0, 50)}`); });
        });
        (a.perguntas || []).forEach(([q, ops, certa]) => { if (ops.length !== 3 || !(certa >= 0 && certa < 3) || !q) erro(onde, `pergunta mal formada: ${q}`); });
        if (a.perguntas && a.perguntas.length !== 3) erro(onde, 'o exercício deve ter 3 perguntas');
        if (!a.pdf || a.pdf.length < 4) erro(onde, 'PDF muito curto');
        // caracteres que a fonte do PDF (Helvetica padrão) não tem
        const ruim = JSON.stringify(a.pdf).match(/[^\x00-\xFF–—“”‘’•…€]/g);
        if (ruim) erro(onde, `PDF com caractere que a fonte não tem: ${[...new Set(ruim)].join(' ')}`);
    });
});
console.log(`${chaves.length} aulas, ${falas} falas, ${palavras} palavras narradas (cerca de ${Math.round(palavras / 150)} min de vídeo no total)`);
console.log(erros ? `${erros} erro(s)` : 'Tudo certo.');
process.exit(erros ? 1 : 0);
