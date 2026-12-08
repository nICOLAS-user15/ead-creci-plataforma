// Carrega uma aula escrita em dados (cursos/<curso>.js) e entrega o que os programas precisam:
// o roteiro com as falas e as legendas, o desenho das cenas, a voz e os nomes dos arquivos.
//
// Como escrever uma fala: um texto só serve para a voz e para a legenda. Quando o que se fala é
// diferente do que se escreve, use chaves: {escrito|falado}. Exemplo:
//   'A {Lei 8.245/91|Lei oito mil duzentos e quarenta e cinco} trata das locações.'
'use strict';
const fs = require('fs');
const path = require('path');

const VOZES = {
    // vozes neurais da Microsoft, pelo "Ler em voz alta" do Edge (pacote msedge-tts). São vozes sintéticas.
    thalita: { voz: 'pt-BR-ThalitaMultilingualNeural', ritmo: '+0%' },
    antonio: { voz: 'pt-BR-AntonioNeural', ritmo: '+0%' },
    francisca: { voz: 'pt-BR-FranciscaNeural', ritmo: '+0%' },
};

const falado = s => s.replace(/\{([^|}]*)\|([^}]*)\}/g, '$2');
const escrito = s => s.replace(/\{([^|}]*)\|([^}]*)\}/g, '$1');

// Divide o texto da legenda em trechos de até ~90 letras, de preferência no fim das frases.
function trechos(texto, max = 92) {
    // fim de frase: pontuação seguida de espaço ou do fim do texto (o ponto de "6.766" ou de "R$ 300.000" não conta)
    const frases = texto.match(/.*?[.!?:;]+["”)]?(?=s|$)|.+$/g).map(s => s.trim()).filter(Boolean);
    const out = [];
    frases.forEach(f => {
        // frase comprida: corta nas vírgulas, em partes parecidas
        const partes = [];
        let resto = f;
        while (resto.length > max) {
            const alvo = Math.min(max, Math.ceil(resto.length / Math.ceil(resto.length / max)) + 12);
            let c = resto.lastIndexOf(', ', alvo);
            if (c < 25) c = resto.lastIndexOf(' ', alvo);
            partes.push(resto.slice(0, c + 1).trim()); resto = resto.slice(c + 1).trim();
        }
        partes.push(resto);
        partes.forEach(p => {
            const ult = out[out.length - 1];
            if (ult && (ult + ' ' + p).length <= max && (ult.length < 30 || p.length < 30)) out[out.length - 1] = ult + ' ' + p;
            else out.push(p);
        });
    });
    return out;
}

function carregarCurso(id) {
    const arq = path.join(__dirname, '..', 'cursos', `${id}.js`);
    if (!fs.existsSync(arq)) throw new Error(`Não existe cursos/${id}.js`);
    return require(arq);
}

// chave = "c2-1" (curso c2, aula 1)
function carregarAula(chave) {
    const [id, num] = chave.split('-');
    const curso = carregarCurso(id);
    const aula = curso.aulas.find(x => x.n === Number(num));
    if (!aula) throw new Error(`O curso ${id} não tem a aula ${num} em cursos/${id}.js`);
    const { desenhoDaAula } = require('./modelo-cenas.js');
    const { W, H } = require('./desenho.js');
    const v = VOZES[curso.voz];
    if (!v) throw new Error(`Voz desconhecida em cursos/${id}.js: ${curso.voz}`);
    aula.exercicio = !!(aula.perguntas && aula.perguntas.length);
    const roteiro = aula.cenas.map((c, i) => ({
        id: `s${i}`, titulo: c.titulo || aula.titulo,
        falas: c.falas.map(f => [falado(f), trechos(escrito(f))]),
    }));
    return {
        chave, curso, aula, nome: aula.arquivo, roteiro, W, H, voz: v.voz, ritmo: v.ritmo,
        desenhar: desenhoDaAula(aula, curso),
        legendas: path.join(__dirname, '..', 'legendas', `${chave}.json`),
        quadros: path.join(__dirname, '..', 'quadros', chave),
    };
}

// Todas as aulas escritas em dados, na ordem dos cursos: ["c1-3", "c1-4", "c2-1", ..., "x1-1"]
// (c = cursos nacionais; x = cursos exclusivos, que vêm depois)
function todasAsChaves() {
    return fs.readdirSync(path.join(__dirname, '..', 'cursos')).filter(f => /^[cx]\d+\.js$/.test(f))
        .sort((a, b) => a[0].localeCompare(b[0]) || parseInt(a.slice(1)) - parseInt(b.slice(1)))
        .flatMap(f => { const id = f.replace('.js', ''); return carregarCurso(id).aulas.map(a => `${id}-${a.n}`); });
}

module.exports = { carregarAula, carregarCurso, todasAsChaves, falado, escrito, trechos, VOZES };
