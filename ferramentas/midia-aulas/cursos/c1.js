/*
 * Curso c1: Matemática Financeira e HP12C — roteiro das aulas 3 e 4 (falas, cenas, PDF e perguntas).
 * As aulas 1 e 2 têm cenas próprias, nas pastas aula1/ e aula2/.
 */
'use strict';

module.exports = {
    id: 'c1', curso: 'Matemática Financeira e HP12C', voz: 'francisca', icone: 'calculator', total: 4,
    aulas: [
        {
            n: 3, titulo: 'Operando a HP12C',
            arquivo: 'c1-aula3-operando-a-hp12c', proxima: 'Tabela SAC vs. PRICE',
            topicos: ['Como ela calcula', 'As 5 teclas financeiras', 'Um exemplo completo'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Bem-vindo à terceira aula.',
                    'Hoje você vai perder o medo da {HP12C|HP doze cê}. Vamos ver como ela faz as contas, quais são as cinco teclas financeiras e resolver um exemplo completo.',
                ] },
                { tipo: 'comparar', titulo: 'Um jeito diferente de calcular',
                    a: { nome: 'Calculadora comum', icone: 'calculator', itens: [
                        'Você digita a conta na ordem em que fala.',
                        'Exemplo: 2 + 3 =',
                        'O resultado aparece ao apertar o igual.'] },
                    b: { nome: 'HP12C', icone: 'keyboard', itens: [
                        'Primeiro os números, depois a operação.',
                        'Exemplo: 2 ENTER 3 +',
                        'Não existe tecla de igual.'] },
                    falas: [
                        'A primeira surpresa é o jeito de calcular.',
                        'Na calculadora comum, você digita dois, mais, três e aperta o igual.',
                        'Na {HP12C|HP doze cê}, você digita primeiro os números e só depois a operação: dois, {ENTER|ênter}, três e mais. Ela não tem tecla de igual. Com um pouco de prática, fica até mais rápido.',
                    ] },
                { tipo: 'tabela', titulo: 'As cinco teclas financeiras',
                    cab: ['Tecla', 'O que guarda', 'Exemplo'], larguras: [0.16, 0.44, 0.4], linhas: [
                    ['n', 'Número de períodos', '12 meses'],
                    ['i', 'Taxa de juros por período', '1% ao mês'],
                    ['PV', 'Valor presente: o valor hoje', 'R$ 10.000,00'],
                    ['PMT', 'Valor de cada parcela', 'R$ 500,00 por mês'],
                    ['FV', 'Valor futuro: o valor no fim', 'R$ 11.268,25'],
                ], falas: [
                    'Na primeira linha do teclado, ficam as cinco teclas financeiras.',
                    'A tecla {n|ene} guarda o número de períodos.',
                    'A tecla {i|í} guarda a taxa de juros de cada período.',
                    '{PV|Pê vê} é o valor presente: quanto o dinheiro vale hoje.',
                    '{PMT|Pê eme tê} é o valor de cada parcela.',
                    'E {FV|éfe vê} é o valor futuro. Você informa o que sabe e a calculadora descobre o que falta.',
                ] },
                { tipo: 'passos', titulo: 'Exemplo: R$ 10.000 a 1% ao mês, por 12 meses', itens: [
                    ['f  CLX', 'Limpa a memória antes de começar.'],
                    ['10000  CHS  PV', 'O dinheiro sai do bolso: por isso, o sinal negativo.'],
                    ['1  i', 'A taxa é de 1% ao mês.'],
                    ['12  n', 'São 12 meses.'],
                    ['FV', 'O visor mostra 11.268,25.'],
                ], falas: [
                    'Vamos ao exemplo. Você aplica dez mil reais, a um por cento ao mês, por doze meses. Quanto terá no final?',
                    'Primeiro, limpe a memória: aperte {f|éfe} e depois {CLX|cê éle xis}.',
                    'Digite dez mil, aperte {CHS|cê agá ésse} para trocar o sinal e depois {PV|pê vê}. O sinal fica negativo, porque o dinheiro está saindo do seu bolso.',
                    'Digite um e aperte {i|í}.',
                    'Digite doze e aperte {n|ene}.',
                    'Agora, aperte {FV|éfe vê}. O visor mostra onze mil, duzentos e sessenta e oito reais e vinte e cinco centavos.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Números primeiro', 'Digite os números e, depois, a operação.'],
                    ['Cinco teclas', 'n, i, PV, PMT e FV: informe o que sabe.'],
                    ['Sinal', 'Dinheiro que sai é negativo: use CHS.'],
                    ['Memória', 'Limpe antes de cada conta nova.'],
                ], falas: [
                    'Para resumir: na {HP12C|HP doze cê}, os números vêm primeiro. As cinco teclas financeiras guardam prazo, taxa, valor presente, parcela e valor futuro.',
                    'Dinheiro que sai é negativo. E limpe sempre a memória antes de uma conta nova.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula: tabela {SAC|sáqui} e tabela {PRICE|práice}. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. Como a HP12C calcula'],
                ['p', 'A HP12C usa a notação polonesa reversa (RPN): primeiro você digita os números e, só depois, a operação. Não existe tecla de igual.'],
                ['t', ['Conta', 'Calculadora comum', 'HP12C'], [
                    ['2 + 3', '2  +  3  =', '2  ENTER  3  +'],
                    ['10 x 5', '10  x  5  =', '10  ENTER  5  x'],
                    ['200 + 10%', '200  +  10  %', '200  ENTER  10  %  +'],
                ], [0.24, 0.38, 0.38]],
                ['h', '2. As cinco teclas financeiras'],
                ['t', ['Tecla', 'Significado', 'O que guarda'], [
                    ['n', 'Número de períodos', 'O prazo: meses ou anos'],
                    ['i', 'Taxa de juros', 'A taxa de cada período, em %'],
                    ['PV', 'Valor presente', 'O valor hoje (capital ou financiamento)'],
                    ['PMT', 'Pagamento', 'O valor de cada parcela'],
                    ['FV', 'Valor futuro', 'O valor ao final do prazo'],
                ], [0.14, 0.33, 0.53]],
                ['p', 'Você informa os valores que conhece e aperta a tecla do que quer descobrir. A taxa e o prazo precisam estar na mesma unidade: taxa ao mês com prazo em meses.'],
                ['h', '3. O sinal dos valores'],
                ['d', 'Dinheiro que sai do seu bolso é negativo; dinheiro que entra é positivo. Use a tecla CHS para trocar o sinal.'],
                ['p', 'Por isso, quando você informa PV positivo (recebeu um empréstimo), a calculadora devolve PMT ou FV negativos (o que você vai pagar).'],
                ['h', '4. Exemplo resolvido'],
                ['p', 'Aplicação de R$ 10.000,00 a 1% ao mês, por 12 meses. Qual é o valor no final?'],
                ['t', ['Teclas', 'O que faz'], [
                    ['f  CLX', 'Limpa a memória'],
                    ['10000  CHS  PV', 'Valor aplicado, com sinal negativo'],
                    ['1  i', 'Taxa de 1% ao mês'],
                    ['12  n', 'Prazo de 12 meses'],
                    ['FV', 'Resultado: 11.268,25'],
                ], [0.35, 0.65]],
                ['h', '5. Dicas'],
                ['l', [
                    'Limpe a memória (f CLX) antes de cada conta nova.',
                    'Se aparecer a letra "c" no visor, a calculadora está em juros compostos também para períodos quebrados (STO EEX liga e desliga).',
                    'Para duas casas decimais no visor: f 2.',
                ]],
            ],
            perguntas: [
                ['Na HP12C, como se calcula 2 + 3?',
                    ['2  +  3  =', '2  ENTER  3  +', '+  2  3  ENTER'], 1],
                ['Para que serve a tecla CHS?',
                    ['Trocar o sinal do número', 'Limpar a memória', 'Calcular o valor futuro'], 0],
                ['R$ 10.000,00 aplicados a 1% ao mês, por 12 meses, com juros compostos, viram:',
                    ['R$ 11.200,00', 'R$ 10.120,00', 'R$ 11.268,25'], 2],
            ],
        },
        {
            n: 4, titulo: 'Tabela SAC vs. PRICE',
            arquivo: 'c1-aula4-tabela-sac-vs-price', proxima: null,
            topicos: ['Como cada tabela funciona', 'Um exemplo com números', 'Qual escolher'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Esta é a última aula do curso.',
                    'Todo cliente que financia um imóvel pergunta: tabela {SAC|sáqui} ou tabela {PRICE|práice}? Hoje você vai aprender a diferença, ver um exemplo com números e saber orientar a escolha.',
                ] },
                { tipo: 'comparar', titulo: 'Como cada tabela funciona',
                    a: { nome: 'SAC', icone: 'trending-down', itens: [
                        'A amortização é igual todo mês.',
                        'A parcela começa mais alta e vai caindo.',
                        'No total, paga-se menos juros.'] },
                    b: { nome: 'PRICE', icone: 'equal', itens: [
                        'A parcela é igual todo mês.',
                        'Começa mais baixa que a do SAC.',
                        'No total, paga-se mais juros.'] },
                    falas: [
                        'Toda parcela tem duas partes: os juros e a amortização, que é o que realmente abate a dívida.',
                        'No {SAC|sáqui}, a amortização é igual todo mês. Como a dívida cai mais rápido, os juros diminuem e a parcela vai ficando menor.',
                        'Na {PRICE|práice}, a parcela é que é igual todo mês. Ela começa mais baixa, mas, no começo, quase tudo é juro. No total, paga-se mais.',
                    ] },
                { tipo: 'tabela', titulo: 'R$ 120 mil em 120 meses, a 1% ao mês',
                    cab: ['', 'SAC', 'PRICE'], larguras: [0.36, 0.32, 0.32], linhas: [
                    ['1ª parcela', 'R$ 2.200,00', 'R$ 1.721,65'],
                    ['Parcela 60', 'R$ 1.610,00', 'R$ 1.721,65'],
                    ['Última parcela', 'R$ 1.010,00', 'R$ 1.721,65'],
                    ['Total de juros', 'R$ 72.600,00', 'R$ 86.598,17'],
                ], falas: [
                    'Veja um exemplo: cento e vinte mil reais, em cento e vinte meses, a um por cento ao mês.',
                    'A primeira parcela do {SAC|sáqui} é de dois mil e duzentos reais. Na {PRICE|práice}, mil setecentos e vinte e um.',
                    'Na metade do prazo, o {SAC|sáqui} já está mais barato: mil seiscentos e dez reais.',
                    'A última parcela do {SAC|sáqui} é de apenas mil e dez reais.',
                    'E, no total, o {SAC|sáqui} paga cerca de quatorze mil reais a menos de juros.',
                ] },
                { tipo: 'cartoes', titulo: 'Qual escolher?', itens: [
                    ['trending-down', 'SAC', 'Para quem consegue pagar mais no começo e quer gastar menos no total.'],
                    ['equal', 'PRICE', 'Para quem precisa de uma parcela menor agora, ou quer parcelas iguais.'],
                    ['search-check', 'Compare sempre', 'Peça as duas simulações ao banco e olhe o custo total.'],
                ], falas: [
                    'E qual é a melhor? Depende do cliente.',
                    'O {SAC|sáqui} serve para quem consegue pagar mais no começo e quer gastar menos no total.',
                    'A {PRICE|práice} serve para quem precisa de uma parcela menor agora ou prefere parcelas sempre iguais.',
                    'Em qualquer caso, peça ao banco as duas simulações e compare o custo total.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['SAC', 'Amortização constante e parcelas que diminuem.'],
                    ['PRICE', 'Parcelas iguais do começo ao fim.'],
                    ['Custo', 'No mesmo prazo e taxa, o SAC paga menos juros.'],
                ], falas: [
                    'Para resumir: no {SAC|sáqui}, a parcela começa maior e diminui. Na {PRICE|práice}, ela é sempre igual.',
                    'No mesmo prazo e na mesma taxa, o {SAC|sáqui} paga menos juros.',
                    'Responda o exercício desta aula e consulte o material de apoio, logo abaixo do vídeo. Esta foi a última aula do curso. Parabéns por chegar até aqui!',
                ] },
            ],
            pdf: [
                ['h', '1. Juros e amortização'],
                ['p', 'Toda parcela de financiamento tem duas partes: os juros, calculados sobre o saldo devedor, e a amortização, que é a parte que abate a dívida.'],
                ['d', 'Parcela = amortização + juros'],
                ['h', '2. Os dois sistemas'],
                ['t', ['', 'SAC', 'PRICE'], [
                    ['O que é constante', 'A amortização', 'A parcela'],
                    ['Parcelas', 'Começam altas e diminuem', 'Iguais do começo ao fim'],
                    ['Saldo devedor', 'Cai mais rápido', 'Cai devagar no começo'],
                    ['Total de juros', 'Menor', 'Maior'],
                ], [0.3, 0.35, 0.35]],
                ['h', '3. Exemplo: R$ 120.000,00 em 120 meses, a 1% ao mês'],
                ['t', ['', 'SAC', 'PRICE'], [
                    ['Amortização do 1º mês', 'R$ 1.000,00', 'R$ 521,65'],
                    ['Juros do 1º mês', 'R$ 1.200,00', 'R$ 1.200,00'],
                    ['1ª parcela', 'R$ 2.200,00', 'R$ 1.721,65'],
                    ['Parcela 60', 'R$ 1.610,00', 'R$ 1.721,65'],
                    ['Última parcela', 'R$ 1.010,00', 'R$ 1.721,65'],
                    ['Total de juros', 'R$ 72.600,00', 'R$ 86.598,17'],
                ], [0.36, 0.32, 0.32]],
                ['p', 'No SAC, a amortização é 120.000 / 120 = R$ 1.000,00 por mês. Na PRICE, a parcela sai da HP12C: 120000 PV, 1 i, 120 n, PMT.'],
                ['h', '4. Como orientar o cliente'],
                ['l', [
                    'SAC: para quem tem renda para a parcela inicial mais alta e quer pagar menos juros.',
                    'PRICE: para quem precisa de uma parcela inicial menor ou prefere parcelas iguais.',
                    'O banco limita a parcela a uma parte da renda. Como a 1ª parcela do SAC é maior, ele exige renda maior.',
                    'Peça as duas simulações e compare o custo efetivo total (CET), que inclui seguros e tarifas.',
                ]],
            ],
            perguntas: [
                ['No sistema SAC, o que é igual em todos os meses?',
                    ['A amortização', 'A parcela', 'Os juros'], 0],
                ['Na tabela PRICE, as parcelas são:',
                    ['Crescentes', 'Iguais do começo ao fim', 'Decrescentes'], 1],
                ['No mesmo prazo e na mesma taxa, qual sistema paga menos juros no total?',
                    ['PRICE', 'Os dois pagam o mesmo', 'SAC'], 2],
            ],
        },
    ],
};
