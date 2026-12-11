/*
 * PDF de apoio da Aula 2 (Juros Simples e Compostos).
 */
'use strict';
const { novoPdf, brl } = require('../comum/pdf.js');
const { nome } = require('./conteudo.js');

// Montante de R$ 100.000,00 a 1% ao mês, depois de n meses.
const simples = n => 100000 * (1 + 0.01 * n);
const composto = n => 100000 * Math.pow(1.01, n);

const { W, titulo, par, itens, formula, tabela, fechar } = novoPdf({
    nome,
    titulo: 'Aula 2: Juros Simples e Compostos',
    subtitulo: 'Leia junto com o vídeo da aula. Tempo de leitura: cerca de 10 minutos.',
    rodape: 'EAD CRECI · Matemática Financeira e HP12C · Aula 2 · material de demonstração do protótipo',
});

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
    [1, 6, 12, 24, 60, 120].map(n =>
        [`${n} ${n === 1 ? 'mês' : 'meses'}`, brl(simples(n)), brl(composto(n)), brl(composto(n) - simples(n))]),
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

fechar();
