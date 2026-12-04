// Roteiro da Aula 1 (Introdução à Matemática Financeira): o que a voz fala e o que aparece na legenda.
// Cada cena tem um id (o desenho dela está em cenas.js) e uma lista de falas.
// fala = texto lido pela voz (números por extenso); legenda = o que aparece escrito (com números).
// A legenda pode ter mais de um trecho: o tempo da fala é dividido entre eles, pelo tamanho de cada um.
'use strict';

module.exports = {
    nome: 'aula1-introducao-a-matematica-financeira', // nome do vídeo, do PDF e da legenda em prototipo/midia
    cenas: [
        {
            id: 'abertura', titulo: 'Introdução à Matemática Financeira',
            falas: [
                ['Olá! Seja bem-vindo ao curso de Matemática Financeira e HP doze C.',
                    ['Olá! Seja bem-vindo ao curso de Matemática Financeira e HP12C.']],
                ['Nesta primeira aula, vamos ver as ideias que aparecem em todo o curso: porcentagem, aumentos e descontos, o valor do dinheiro no tempo, e o diagrama de fluxo de caixa.',
                    ['Nesta primeira aula, vamos ver as ideias que aparecem em todo o curso:', 'porcentagem, aumentos e descontos, o valor do dinheiro no tempo e o diagrama de fluxo de caixa.']],
            ],
        },
        {
            id: 'diaadia', titulo: 'No dia a dia do corretor',
            falas: [
                ['Pode parecer coisa de banco, mas a matemática financeira está no seu dia a dia.',
                    ['Pode parecer coisa de banco, mas a matemática financeira está no seu dia a dia.']],
                ['Ela aparece no cálculo da comissão, no reajuste do aluguel, na simulação do financiamento, e na conversa sobre a valorização do imóvel.',
                    ['Ela aparece no cálculo da comissão, no reajuste do aluguel,', 'na simulação do financiamento e na conversa sobre a valorização do imóvel.']],
                ['Quem domina essas contas passa mais segurança para o cliente.',
                    ['Quem domina essas contas passa mais segurança para o cliente.']],
            ],
        },
        {
            id: 'porcentagem', titulo: 'Porcentagem: uma parte de cem',
            falas: [
                ['Vamos começar pela porcentagem. Por cento quer dizer: por cem. Seis por cento são seis partes de cada cem.',
                    ['Vamos começar pela porcentagem.', 'Por cento quer dizer "por cem". 6% são 6 partes de cada 100.']],
                ['Para calcular, divida a taxa por cem, e multiplique pelo valor. Seis por cento vira zero vírgula zero seis.',
                    ['Para calcular, divida a taxa por 100 e multiplique pelo valor.', '6% vira 0,06.']],
                ['Numa venda de quinhentos mil reais, a comissão de seis por cento é de trinta mil reais.',
                    ['Numa venda de R$ 500 mil, a comissão de 6% é de R$ 30 mil.']],
            ],
        },
        {
            id: 'fator', titulo: 'Aumentos e descontos',
            falas: [
                ['Um atalho que ajuda muito é o fator. Para aumentar dez por cento, multiplique por um vírgula um. Para dar dez por cento de desconto, multiplique por zero vírgula nove.',
                    ['Um atalho que ajuda muito é o fator.', 'Para aumentar 10%, multiplique por 1,10.', 'Para dar 10% de desconto, multiplique por 0,90.']],
                ['Agora, um cuidado. Um imóvel de duzentos mil reais valoriza dez por cento, e vai a duzentos e vinte mil.',
                    ['Agora, um cuidado.', 'Um imóvel de R$ 200 mil valoriza 10% e vai a R$ 220 mil.']],
                ['Se depois ele cair dez por cento, não volta aos duzentos mil: fica em cento e noventa e oito mil. Porque o desconto incide sobre o valor novo, que é maior.',
                    ['Se depois ele cair 10%, não volta aos R$ 200 mil: fica em R$ 198 mil.', 'Porque o desconto incide sobre o valor novo, que é maior.']],
            ],
        },
        {
            id: 'tempo', titulo: 'O valor do dinheiro no tempo',
            falas: [
                ['Agora, a ideia mais importante do curso: o valor do dinheiro no tempo.',
                    ['Agora, a ideia mais importante do curso: o valor do dinheiro no tempo.']],
                ['Mil reais hoje valem mais do que mil reais daqui a um ano. Primeiro, porque o dinheiro de hoje pode ser aplicado, e render juros.',
                    ['R$ 1.000 hoje valem mais do que R$ 1.000 daqui a um ano.', 'Primeiro, porque o dinheiro de hoje pode ser aplicado e render juros.']],
                ['Segundo, por causa da inflação. Com cinco por cento de inflação no ano, aqueles mil reais vão comprar, daqui a um ano, o que hoje custa cerca de novecentos e cinquenta e dois reais.',
                    ['Segundo, por causa da inflação.', 'Com 5% de inflação no ano, os R$ 1.000 vão comprar, daqui a um ano, o que hoje custa cerca de R$ 952.']],
                ['Por isso, valores em datas diferentes não podem ser comparados diretamente.',
                    ['Por isso, valores em datas diferentes não podem ser comparados diretamente.']],
            ],
        },
        {
            id: 'fluxo', titulo: 'O diagrama de fluxo de caixa',
            falas: [
                ['Para enxergar o tempo, usamos o diagrama de fluxo de caixa. É uma linha do tempo, com setas.',
                    ['Para enxergar o tempo, usamos o diagrama de fluxo de caixa.', 'É uma linha do tempo, com setas.']],
                ['Seta para cima é dinheiro que entra. Seta para baixo é dinheiro que sai.',
                    ['Seta para cima é dinheiro que entra. Seta para baixo é dinheiro que sai.']],
                ['No financiamento, visto pelo cliente: ele recebe o valor hoje, e paga as parcelas todo mês. É assim que a HP doze C pensa, e vamos usar esse desenho nas próximas aulas.',
                    ['No financiamento, visto pelo cliente: ele recebe o valor hoje e paga as parcelas todo mês.', 'É assim que a HP12C pensa, e vamos usar esse desenho nas próximas aulas.']],
            ],
        },
        {
            id: 'resumo', titulo: 'Para resumir',
            falas: [
                ['Para resumir: porcentagem é uma parte de cem. Aumentos e descontos se fazem com o fator, e um não desfaz o outro.',
                    ['Para resumir: porcentagem é uma parte de cem.', 'Aumentos e descontos se fazem com o fator, e um não desfaz o outro.']],
                ['O dinheiro muda de valor com o tempo. E o fluxo de caixa mostra, com setas, o que entra e o que sai.',
                    ['O dinheiro muda de valor com o tempo.', 'E o fluxo de caixa mostra, com setas, o que entra e o que sai.']],
                ['Agora é com você: responda o exercício desta aula. São até três tentativas. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula: juros simples e compostos. Até lá!',
                    ['Agora é com você: responda o exercício desta aula. São até 3 tentativas.', 'O material de apoio, em PDF, está logo abaixo do vídeo.', 'Na próxima aula: juros simples e compostos. Até lá!']],
            ],
        },
    ],
};
