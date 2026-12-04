// PDF de apoio da Aula 2 (Juros Simples e Compostos), com pdfkit e as fontes padrão do PDF (Helvetica).
'use strict';
const fs = require('fs');
const PDFDocument = require('pdfkit');

const brl = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const simples = n => 100000 * (1 + 0.01 * n);
const composto = n => 100000 * Math.pow(1.01, n);

const NAVY = '#0b1f3a', GOLD = '#b08a2e', INK = '#1e293b', MUTED = '#64748b', LINE = '#d8dee8', SOFT = '#f3f6fa';
const doc = new PDFDocument({ bufferPages: true, size: 'A4', margins: { top: 56, bottom: 60, left: 60, right: 60 }, info: { Title: 'Aula 2: Juros Simples e Compostos (material de apoio)', Author: 'EAD CRECI (protótipo)', Subject: 'Matemática Financeira e HP12C' } });
doc.pipe(fs.createWriteStream(require('path').join(__dirname, '..', '..', 'prototipo', 'midia', 'aula2-juros-simples-e-compostos.pdf')));
const W = doc.page.width - 120;
const L = 60;

function titulo(t, espaco = 190) {
    if (doc.y > doc.page.height - espaco) doc.addPage();
    doc.moveDown(0.6).font('Helvetica-Bold').fontSize(14).fillColor(NAVY).text(t, L);
    doc.moveTo(L, doc.y + 3).lineTo(L + 40, doc.y + 3).lineWidth(2).strokeColor(GOLD).stroke();
    doc.moveDown(0.6);
}
function par(t, o = {}) { doc.font(o.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10.5).fillColor(INK).text(t, L, doc.y, { width: W, lineGap: 2.5, ...o }); doc.moveDown(0.45); }
function itens(lista) { lista.forEach(t => { doc.font('Helvetica').fontSize(10.5).fillColor(INK).text(`•  ${t}`, L + 8, doc.y, { width: W - 8, lineGap: 2.5 }); doc.moveDown(0.2); }); doc.moveDown(0.3); }
// Caixa de fórmula. sup = expoente desenhado menor e mais alto, depois do texto principal.
function formula(texto, sup = '', resto = '') {
    const y = doc.y, h = 40;
    doc.rect(L, y, W, h).fill(SOFT);
    doc.rect(L, y, 4, h).fill(GOLD);
    doc.font('Helvetica-Bold').fontSize(17).fillColor(NAVY);
    const x0 = L + 22, ty = y + 12;
    doc.text(texto, x0, ty, { lineBreak: false });
    let x = x0 + doc.widthOfString(texto);
    if (sup) { doc.fontSize(11).text(sup, x + 1, ty - 5, { lineBreak: false }); x += doc.widthOfString(sup) + 3; doc.fontSize(17); }
    if (resto) doc.text(resto, x, ty, { lineBreak: false });
    doc.x = L; doc.y = y + h + 12;
}
function tabela(cab, linhas, larguras, destacarUltima = false) {
    let y = doc.y;
    const linha = (cels, bold, fundo) => {
        const h = 22;
        if (y + h > doc.page.height - 75) { doc.addPage(); y = doc.page.margins.top; }
        if (fundo) doc.rect(L, y, W, h).fill(fundo);
        let x = L + 8;
        cels.forEach((c, i) => { doc.font(bold || (destacarUltima && i === cels.length - 1) ? 'Helvetica-Bold' : 'Helvetica').fontSize(10).fillColor(bold ? NAVY : INK).text(c, x, y + 6.5, { width: larguras[i] - 10, lineBreak: false }); x += larguras[i]; });
        y += h;
        doc.moveTo(L, y).lineTo(L + W, y).lineWidth(0.6).strokeColor(LINE).stroke();
    };
    linha(cab, true, '#e6ecf4');
    linhas.forEach(l => linha(l, false));
    doc.x = L; doc.y = y + 10;
}

// Capa (topo da primeira página)
doc.rect(0, 0, doc.page.width, 118).fill(NAVY);
doc.rect(0, 118, doc.page.width, 4).fill(GOLD);
doc.font('Helvetica-Bold').fontSize(9).fillColor('#d9b85c').text('EAD CRECI · MATEMÁTICA FINANCEIRA E HP12C · MATERIAL DE APOIO', L, 34);
doc.font('Helvetica-Bold').fontSize(24).fillColor('#ffffff').text('Aula 2: Juros Simples e Compostos', L, 52);
doc.font('Helvetica').fontSize(11).fillColor('#c9d6ea').text('Leia junto com o vídeo da aula. Tempo de leitura: cerca de 10 minutos.', L, 86);
doc.x = L; doc.y = 146;

titulo('1. Os termos que vamos usar');
tabela(['Símbolo', 'Nome', 'O que é'], [
    ['C', 'Capital', 'O valor inicial (aplicado ou financiado).'],
    ['i', 'Taxa de juros', 'Percentual por período, por exemplo 1% ao mês (0,01).'],
    ['n', 'Prazo', 'Quantidade de períodos, na mesma unidade da taxa.'],
    ['J', 'Juros', 'Quanto o dinheiro rendeu (ou custou).'],
    ['M', 'Montante', 'Capital + juros: M = C + J.'],
], [70, 110, W - 180]);
par('Regra de ouro: a taxa e o prazo precisam estar na mesma unidade de tempo. Taxa ao mês com prazo em meses; taxa ao ano com prazo em anos.', { bold: true });

titulo('2. Juros simples');
par('Os juros são calculados sempre sobre o capital inicial. A cada período, rende-se o mesmo valor.');
formula('J = C × i × n');
par('Exemplo: R$ 100.000,00 aplicados a 1% ao mês, por 12 meses.');
itens(['J = 100.000 × 0,01 × 12 = R$ 12.000,00', 'M = 100.000 + 12.000 = R$ 112.000,00']);

titulo('3. Juros compostos');
par('Os juros de cada período entram na base de cálculo do período seguinte: são os "juros sobre juros". É o regime usado nos financiamentos, nas aplicações e no cartão de crédito.');
formula('M = C × (1 + i)', 'n');
par('Mesmo exemplo: R$ 100.000,00 a 1% ao mês, por 12 meses.');
itens([`M = 100.000 × 1,01¹² = ${brl(composto(12))}`, `J = ${brl(composto(12))} – 100.000 = ${brl(composto(12) - 100000)}`]);

titulo('4. A diferença cresce com o prazo');
par('Montante de um capital de R$ 100.000,00 a 1% ao mês:');
tabela(['Prazo', 'Montante simples', 'Montante composto', 'Diferença'],
    [1, 6, 12, 24, 60, 120].map(n => [`${n} ${n === 1 ? 'mês' : 'meses'}`, brl(simples(n)), brl(composto(n)), brl(composto(n) - simples(n))]),
    [90, (W - 90) / 3, (W - 90) / 3, (W - 90) / 3], true);
par('No primeiro mês os dois regimes dão o mesmo resultado. A partir daí, os juros compostos se afastam cada vez mais. Em 10 anos, a diferença passa de R$ 110 mil.');

titulo('5. Taxa nominal × taxa efetiva');
par('Uma taxa de 1% ao mês, capitalizada mensalmente, não equivale a 12% ao ano. A conta correta é:');
formula('(1 + 0,01)', '12', ` – 1 = ${((Math.pow(1.01, 12) - 1) * 100).toFixed(2).replace('.', ',')}% ao ano`);
itens(['12% ao ano é a taxa nominal: apenas multiplica a taxa mensal por 12.', '12,68% ao ano é a taxa efetiva: é o que de fato incide com juros compostos.', 'Ao comparar propostas de financiamento, compare sempre taxas efetivas, no mesmo período (ao mês com ao mês, ao ano com ao ano). Peça também o Custo Efetivo Total (CET), que inclui seguros e tarifas.']);

titulo('6. No dia a dia do corretor');
itens([
    'Prazo mais longo reduz a parcela, mas aumenta muito o total de juros. Mostre ao cliente as duas coisas: a parcela e o total pago.',
    'Uma pequena diferença de taxa pesa muito em 20 ou 30 anos. Vale simular mais de um banco.',
    'Antecipar parcelas ou amortizar o saldo reduz os juros futuros, porque diminui a base de cálculo.',
]);

titulo('7. Na HP12C (prévia da próxima aula)', 290);
par('Montante de R$ 100.000,00 a 1% ao mês por 12 meses:');
tabela(['Tecla', 'O que faz'], [
    ['f  CLX', 'Limpa os registradores financeiros.'],
    ['100000  CHS  PV', 'Valor presente (o sinal negativo indica saída de dinheiro).'],
    ['1  i', 'Taxa de 1% por período.'],
    ['12  n', 'Doze períodos.'],
    ['FV', `Calcula o valor futuro: ${brl(composto(12)).replace('R$ ', '')}.`],
], [140, W - 140]);

titulo('8. Exercício resolvido');
par('Um cliente aplica R$ 50.000,00 a 0,8% ao mês por 24 meses. Quanto terá no fim, em juros simples e em juros compostos?');
itens([
    `Simples: J = 50.000 × 0,008 × 24 = ${brl(50000 * 0.008 * 24)}; M = ${brl(50000 * (1 + 0.008 * 24))}.`,
    `Compostos: M = 50.000 × 1,008 elevado a 24 = ${brl(50000 * Math.pow(1.008, 24))}; J = ${brl(50000 * Math.pow(1.008, 24) - 50000)}.`,
    `Diferença: ${brl(50000 * Math.pow(1.008, 24) - 50000 * (1 + 0.008 * 24))} a favor dos juros compostos.`,
]);
par('Agora, volte à aula e responda o exercício. Você tem até 3 tentativas, e vale a maior nota.', { bold: true });

// Rodapé com o número da página em todas as páginas
const total = doc.bufferedPageRange().count;
for (let i = 0; i < total; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    const y = doc.page.height - 38;
    doc.moveTo(L, y - 8).lineTo(L + W, y - 8).lineWidth(0.5).strokeColor(LINE).stroke();
    doc.font('Helvetica').fontSize(8).fillColor(MUTED)
        .text('EAD CRECI · Matemática Financeira e HP12C · Aula 2 · material de demonstração do protótipo', L, y, { width: W, lineBreak: false });
    doc.text(`Página ${i + 1} de ${total}`, L, y, { width: W, align: 'right', lineBreak: false });
}
doc.end();
console.log('ok, páginas:', total);
