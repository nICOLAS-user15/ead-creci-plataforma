/*
 * PDF de apoio da Aula 1 (Introdução à Matemática Financeira).
 */
'use strict';
const { novoPdf, brl } = require('../comum/pdf.js');
const { nome } = require('./conteudo.js');

const { doc, W, L, titulo, par, itens, formula, tabela, espaco, fechar, cores } = novoPdf({
    nome,
    titulo: 'Aula 1: Introdução à Matemática Financeira',
    subtitulo: 'Leia junto com o vídeo da aula. Tempo de leitura: cerca de 10 minutos.',
    rodape: 'EAD CRECI · Matemática Financeira e HP12C · Aula 1 · material de demonstração do protótipo',
});
const pct = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

titulo('1. Por que estudar matemática financeira');
par('Ela aparece em quase toda conversa de negócio do corretor:');
itens([
    'Comissão: um percentual sobre o valor da venda.',
    'Aluguel: o reajuste anual pelo índice previsto no contrato.',
    'Financiamento: parcela, prazo e total pago.',
    'Valorização: quanto o imóvel subiu ou caiu, em porcentagem.',
]);
par('Quem domina essas contas explica melhor, erra menos e passa mais segurança para o cliente.');

titulo('2. Porcentagem');
par('"Por cento" quer dizer "por cem". 6% são 6 partes de cada 100. Para calcular, divida a taxa por 100 e multiplique pelo valor.');
formula('Parte = Valor × taxa ÷ 100');
tabela(['Taxa', 'Em número', 'Sobre R$ 500.000,00'],
    [1, 5, 6, 10, 50].map(t =>
        [`${t}%`, (t / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 }), brl(500000 * t / 100)]),
    [110, 140, W - 250]);
par(`Exemplo: comissão de 6% numa venda de R$ 500.000,00 = 500.000 × 0,06 = ${brl(30000)}.`);

titulo('3. Aumentos e descontos: o fator');
par('Em vez de calcular o percentual e depois somar ou subtrair, multiplique direto pelo fator:');
formula('Aumento: × (1 + taxa)     Desconto: × (1 – taxa)');
tabela(['Operação', 'Fator', 'Sobre R$ 200.000,00'], [
    ['Aumento de 5%', '1,05', brl(200000 * 1.05)],
    ['Aumento de 10%', '1,10', brl(200000 * 1.10)],
    ['Desconto de 10%', '0,90', brl(200000 * 0.90)],
    ['Desconto de 25%', '0,75', brl(200000 * 0.75)],
], [160, 100, W - 260]);
par('Cuidado: um aumento e um desconto de mesma taxa não se anulam, porque o segundo incide sobre o valor já alterado.', { bold: true });
itens([
    `R$ 200.000,00 × 1,10 = ${brl(220000)} (valorizou 10%).`,
    `${brl(220000)} × 0,90 = ${brl(198000)} (caiu 10%): ficou R$ 2.000,00 abaixo do valor inicial.`,
    'Dois aumentos seguidos de 10% somam 21%, e não 20%: 1,10 × 1,10 = 1,21.',
]);
par('Para saber quanto um valor variou, em porcentagem:');
formula('Variação = (novo – antigo) ÷ antigo × 100');
par(`Exemplo: um imóvel comprado por R$ 250.000,00 vale hoje R$ 280.000,00. Variação = 30.000 ÷ 250.000 × 100 = ${pct(12)}%.`);

titulo('4. Reajuste de aluguel');
par('O contrato de locação define o índice de reajuste (por exemplo, IGP-M ou IPCA) e a data. O novo valor é o aluguel atual multiplicado pelo fator do índice acumulado em 12 meses.');
par(`Exemplo: aluguel de R$ 2.000,00 com índice de 4,5% no período = 2.000 × 1,045 = ${brl(2090)}.`);

titulo('5. O valor do dinheiro no tempo');
par('R$ 1.000,00 hoje valem mais do que R$ 1.000,00 daqui a um ano, por dois motivos:');
itens([
    'O dinheiro de hoje pode ser aplicado e render juros até lá.',
    `A inflação reduz o poder de compra. Com 5% de inflação no ano, R$ 1.000,00 vão comprar, daqui a um ano, o que hoje custa 1.000 ÷ 1,05 = ${brl(1000 / 1.05)}.`,
]);
par('Por isso, valores em datas diferentes não podem ser somados nem comparados diretamente. Antes, é preciso levá-los para a mesma data, o que faremos nas próximas aulas.', { bold: true });

titulo('6. O diagrama de fluxo de caixa', 340);
par('É uma linha do tempo com setas. Seta para cima: dinheiro que entra. Seta para baixo: dinheiro que sai. Exemplo de um financiamento, visto pelo cliente: ele recebe R$ 300.000,00 hoje e paga 12 parcelas mensais.');
espaco(150);
// Linha do tempo: o cliente recebe R$ 300.000,00 hoje (seta azul) e paga 12 parcelas (setas douradas).
{
    const y0 = doc.y + 70, x0 = L + 40, passo = (W - 90) / 12, cor = cores.NAVY;
    doc.moveTo(L + 20, y0).lineTo(L + W - 20, y0).lineWidth(1.4).strokeColor(cor).stroke();
    const setaV = (x, y1, y2, c) => {
        doc.moveTo(x, y1).lineTo(x, y2).lineWidth(2).strokeColor(c).stroke();
        const d = y2 < y1 ? 1 : -1;
        doc.polygon([x, y2], [x - 4, y2 + 7 * d], [x + 4, y2 + 7 * d]).fill(c);
    };
    setaV(x0, y0, y0 - 58, '#2563eb');
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#2563eb')
        .text('+ R$ 300.000,00 (recebe)', x0 + 8, y0 - 60, { lineBreak: false });
    for (let k = 1; k <= 12; k++) setaV(x0 + k * passo, y0, y0 + 34, cores.GOLD);
    for (let k = 0; k <= 12; k++)
        doc.font('Helvetica').fontSize(8).fillColor(cores.MUTED)
            .text(String(k), x0 + k * passo - 10, y0 + 42, { width: 20, align: 'center', lineBreak: false });
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor(cores.GOLD)
        .text('– parcelas mensais (paga)', x0 + passo, y0 + 58,
            { width: 12 * passo - passo, align: 'center', lineBreak: false });
    doc.x = L; doc.y = y0 + 82;
}
par('A HP12C usa a mesma ideia: o que entra é positivo e o que sai é negativo (a tecla CHS troca o sinal).');

titulo('7. Na HP12C', 230);
tabela(['Tecla', 'Resultado'], [
    ['500000  ENTER  6  %', `${brl(30000).replace('R$ ', '')} (6% de 500.000)`],
    ['250000  ENTER  280000  D%', `${pct(12)} (variação de 250.000 para 280.000, em %)`],
    ['2000  ENTER  4,5  %  +', `${brl(2090).replace('R$ ', '')} (aluguel reajustado em 4,5%)`],
], [180, W - 180]);
par('Na calculadora, a tecla D% aparece como um triângulo seguido de % ("delta porcentagem"): ela calcula a variação percentual entre dois valores.');

titulo('8. Exercício resolvido');
par('Um imóvel é vendido por R$ 350.000,00, com comissão de 6%, dividida igualmente entre dois corretores. Quanto recebe cada um?');
itens([
    `Comissão total: 350.000 × 0,06 = ${brl(21000)}.`,
    `Cada corretor: 21.000 ÷ 2 = ${brl(10500)}.`,
]);
par('Agora, volte à aula e responda o exercício. Você tem até 3 tentativas, e vale a maior nota.', { bold: true });

fechar();
