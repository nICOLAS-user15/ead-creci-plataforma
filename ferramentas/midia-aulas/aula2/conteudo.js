// Roteiro da Aula 2 (Juros Simples e Compostos): o que a voz fala e o que aparece na legenda.
// Cada cena tem um id (o desenho dela está em cenas.js) e uma lista de falas.
// fala = texto lido pela voz (números por extenso); legenda = o que aparece escrito (com números).
// A legenda pode ter mais de um trecho: o tempo da fala é dividido entre eles, pelo tamanho de cada um.
'use strict';

module.exports = {
    nome: 'aula2-juros-simples-e-compostos', // nome do vídeo, do PDF e da legenda em prototipo/midia
    cenas: [
    {
        id: 'abertura', titulo: 'Juros Simples e Compostos',
        falas: [
            ['Olá! Que bom ter você aqui. Hoje, a gente vai entender, de um jeito simples, a diferença entre juros simples e juros compostos.',
                ['Olá! Que bom ter você aqui.', 'Hoje, a gente vai entender, de um jeito simples, a diferença entre juros simples e juros compostos.']],
            ['E, mais importante: como isso ajuda você a orientar o seu cliente na hora de financiar um imóvel.',
                ['E, mais importante: como isso ajuda você a orientar o seu cliente na hora de financiar um imóvel.']],
        ],
    },
    {
        id: 'termos', titulo: 'Os nomes que vamos usar',
        falas: [
            ['Antes de tudo, vamos combinar alguns nomes. O capital é o valor inicial: o dinheiro que foi aplicado, ou financiado.',
                ['Antes de tudo, vamos combinar alguns nomes.', 'O capital (C) é o valor inicial: o dinheiro que foi aplicado ou financiado.']],
            ['A taxa é o percentual de juros cobrado a cada período. Por exemplo, um por cento ao mês. E o prazo é a quantidade de períodos.',
                ['A taxa (i) é o percentual de juros cobrado a cada período. Por exemplo, 1% ao mês.', 'E o prazo (n) é a quantidade de períodos.']],
            ['Os juros são o quanto esse dinheiro rendeu, ou custou. E o montante é o total no fim: o capital mais os juros.',
                ['Os juros (J) são o quanto esse dinheiro rendeu, ou custou.', 'E o montante (M) é o total no fim: o capital mais os juros.']],
        ],
    },
    {
        id: 'simples', titulo: 'Juros simples',
        falas: [
            ['Vamos começar pelos juros simples. Aqui, os juros são calculados sempre sobre o capital inicial.',
                ['Vamos começar pelos juros simples.', 'Aqui, os juros são calculados sempre sobre o capital inicial.']],
            ['Imagine cem mil reais, a um por cento ao mês. Todo mês, rendem os mesmos mil reais. Nem mais, nem menos.',
                ['Imagine R$ 100 mil, a 1% ao mês.', 'Todo mês, rendem os mesmos R$ 1.000. Nem mais, nem menos.']],
            ['Depois de doze meses, são doze mil reais de juros, e um montante de cento e doze mil.',
                ['Depois de 12 meses, são R$ 12 mil de juros, e um montante de R$ 112 mil.']],
        ],
    },
    {
        id: 'compostos', titulo: 'Juros compostos',
        falas: [
            ['Nos juros compostos, a história muda. Os juros de cada mês passam a fazer parte da conta do mês seguinte.',
                ['Nos juros compostos, a história muda.', 'Os juros de cada mês passam a fazer parte da conta do mês seguinte.']],
            ['No primeiro mês, rendem mil reais. No segundo, a taxa já incide sobre cento e um mil. E assim por diante. É o famoso juros sobre juros.',
                ['No primeiro mês, rendem R$ 1.000.', 'No segundo, a taxa já incide sobre R$ 101 mil. E assim por diante.', 'É o famoso "juros sobre juros".']],
            ['Com os mesmos números, depois de doze meses, o montante chega a cento e doze mil, seiscentos e oitenta e dois reais e cinquenta centavos.',
                ['Com os mesmos números, depois de 12 meses, o montante chega a R$ 112.682,50.']],
        ],
    },
    {
        id: 'diferenca', titulo: 'A diferença cresce com o prazo',
        falas: [
            ['Parece pouca diferença, não é? E no começo, é mesmo. Em seis meses, são pouco mais de cento e cinquenta reais.',
                ['Parece pouca diferença, não é? E no começo, é mesmo.', 'Em 6 meses, são pouco mais de R$ 150.']],
            ['Mas olhe o que acontece com o tempo. Em cinco anos, a diferença já passa de vinte e um mil reais.',
                ['Mas olhe o que acontece com o tempo.', 'Em 5 anos, a diferença já passa de R$ 21 mil.']],
            ['E em dez anos, ela ultrapassa cento e dez mil. Quanto maior o prazo, mais os juros compostos se afastam.',
                ['E em 10 anos, ela ultrapassa R$ 110 mil.', 'Quanto maior o prazo, mais os juros compostos se afastam.']],
        ],
    },
    {
        id: 'mercado', titulo: 'No financiamento imobiliário',
        falas: [
            ['E por que isso importa para você, corretor? Porque o financiamento imobiliário usa juros compostos.',
                ['E por que isso importa para você, corretor?', 'Porque o financiamento imobiliário usa juros compostos.']],
            ['Veja um exemplo: um financiamento de trezentos mil reais, com parcelas fixas. Ao passar de vinte para trinta anos, a parcela cai menos de trezentos reais.',
                ['Veja um exemplo: um financiamento de R$ 300 mil, com parcelas fixas.', 'Ao passar de 20 para 30 anos, a parcela cai menos de R$ 300.']],
            ['Só que o total de juros sobe cerca de duzentos e quarenta mil reais. Por isso, mostre sempre ao cliente as duas coisas: a parcela, e o total pago.',
                ['Só que o total de juros sobe cerca de R$ 240 mil.', 'Por isso, mostre sempre ao cliente as duas coisas: a parcela e o total pago.']],
        ],
    },
    {
        id: 'taxa', titulo: 'Taxa nominal × taxa efetiva',
        falas: [
            ['Mais um cuidado: um por cento ao mês não é a mesma coisa que doze por cento ao ano.',
                ['Mais um cuidado: 1% ao mês não é a mesma coisa que 12% ao ano.']],
            ['Como os juros se acumulam, a taxa efetiva chega a doze vírgula sessenta e oito por cento ao ano. Ao comparar propostas, compare sempre taxas do mesmo período.',
                ['Como os juros se acumulam, a taxa efetiva chega a 12,68% ao ano.', 'Ao comparar propostas, compare sempre taxas do mesmo período.']],
            ['Na próxima aula, vamos fazer essa conta juntos, na HP doze C.',
                ['Na próxima aula, vamos fazer essa conta juntos, na HP12C.']],
        ],
    },
    {
        id: 'resumo', titulo: 'Para resumir',
        falas: [
            ['Então, para resumir: nos juros simples, os juros incidem sempre sobre o capital inicial. Nos compostos, sobre o montante acumulado.',
                ['Então, para resumir: nos juros simples, os juros incidem sempre sobre o capital inicial.', 'Nos compostos, sobre o montante acumulado.']],
            ['E é o prazo que faz a diferença crescer.',
                ['E é o prazo que faz a diferença crescer.']],
            ['Agora é com você: responda o exercício desta aula. São até três tentativas. O material de apoio, em PDF, está logo abaixo do vídeo. Até a próxima aula!',
                ['Agora é com você: responda o exercício desta aula. São até 3 tentativas.', 'O material de apoio, em PDF, está logo abaixo do vídeo. Até a próxima aula!']],
        ],
    },
]};
