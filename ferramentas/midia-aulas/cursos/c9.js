/*
 * Curso c9: Financiamento Imobiliário e Crédito — roteiro das aulas (falas, cenas, PDF e perguntas).
 * Os valores dos exemplos foram calculados: confira de novo se mudar prazo, taxa ou valor.
 */
'use strict';

module.exports = {
    id: 'c9', curso: 'Financiamento Imobiliário e Crédito', voz: 'antonio', icone: 'landmark', total: 4,
    aulas: [
        {
            n: 1, titulo: 'Sistemas de financiamento',
            arquivo: 'c9-aula1-sistemas-de-financiamento', proxima: 'FGTS na compra do imóvel',
            topicos: ['SFH e SFI', 'A garantia do banco', 'SAC e PRICE'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Boas-vindas ao curso de Financiamento Imobiliário e Crédito.',
                    'Nesta primeira aula, vamos conhecer os dois sistemas de financiamento do país, a garantia que o banco pede e as duas formas mais comuns de calcular as parcelas.',
                ] },
                { tipo: 'comparar', titulo: 'SFH e SFI',
                    a: { nome: 'SFH', icone: 'house', itens: [
                        'Sistema Financeiro da Habitação.',
                        'Usa recursos da poupança e do FGTS.',
                        'Tem limite para o valor do imóvel e para os juros.'] },
                    b: { nome: 'SFI', icone: 'building-2', itens: [
                        'Sistema de Financiamento Imobiliário.',
                        'Usa recursos do mercado.',
                        'Atende imóveis acima do limite do SFH.'] },
                    falas: [
                        'No Brasil, existem dois sistemas de financiamento.',
                        'O S F H, Sistema Financeiro da Habitação, usa recursos da poupança e do FGTS. Ele tem limite para o valor do imóvel e para os juros. É o sistema que permite usar o FGTS.',
                        'O S F I, Sistema de Financiamento Imobiliário, usa recursos do mercado. Ele atende os imóveis acima do limite do S F H, com condições combinadas entre o banco e o cliente.',
                    ] },
                { tipo: 'destaque', titulo: 'A garantia do banco',
                    rotulo: 'A garantia mais usada hoje', grande: 'Alienação', sub: 'fiduciária: o imóvel garante a dívida',
                    icones: ['key', 'file-text', 'badge-check'],
                    itens: [
                        'O comprador mora no imóvel desde o início.',
                        'A propriedade fica em nome do banco até a quitação.',
                        'Quitou a dívida, o imóvel passa a ser do comprador.'],
                    falas: [
                        'Para emprestar, o banco pede uma garantia. A mais usada hoje é a alienação fiduciária.',
                        'Funciona assim: o comprador mora no imóvel desde o início.',
                        'Mas a propriedade fica em nome do banco, até a quitação.',
                        'Quitou a dívida, o imóvel passa a ser, de vez, do comprador.',
                    ] },
                { tipo: 'tabela', titulo: 'R$ 300 mil em 360 meses, a 0,8% ao mês',
                    cab: ['', 'SAC', 'PRICE'], larguras: [0.36, 0.32, 0.32], linhas: [
                    ['1ª parcela', 'R$ 3.233,33', 'R$ 2.544,48'],
                    ['Última parcela', 'R$ 840,00', 'R$ 2.544,48'],
                    ['Total de juros', 'R$ 433.200,00', 'R$ 616.012,77'],
                ], nota: 'Valores sem seguros e sem correção monetária', falas: [
                    'E como as parcelas são calculadas? Veja um exemplo: trezentos mil reais, em trinta anos, a zero vírgula oito por cento ao mês.',
                    'Na tabela SAC, a primeira parcela é de três mil duzentos e trinta e três reais. Na PRICE, é menor: dois mil quinhentos e quarenta e quatro.',
                    'No SAC, a parcela cai todo mês e a última é de oitocentos e quarenta reais. Na PRICE, ela fica igual até o fim.',
                    'E no total de juros, o SAC sai mais barato: quatrocentos e trinta e três mil, contra seiscentos e dezesseis mil na PRICE.',
                    'Os valores do exemplo não incluem os seguros, nem a correção monetária.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['SFH', 'Poupança e FGTS, com limites.'],
                    ['SFI', 'Recursos do mercado, sem os limites do SFH.'],
                    ['Garantia', 'O imóvel fica em nome do banco até a quitação.'],
                    ['SAC x PRICE', 'SAC cai todo mês; PRICE é fixa.'],
                ], falas: [
                    'Para resumir: o S F H tem limites e permite usar o FGTS. O S F I atende os imóveis de maior valor.',
                    'O imóvel garante a dívida. E, no SAC, a parcela começa maior, mas o total de juros é menor.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos falar do FGTS. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. Os dois sistemas'],
                ['t', ['', 'SFH', 'SFI'], [
                    ['Nome', 'Sistema Financeiro da Habitação', 'Sistema de Financiamento Imobiliário'],
                    ['De onde vem o dinheiro', 'Poupança e FGTS', 'Recursos captados no mercado'],
                    ['Limites', 'Valor máximo do imóvel e teto de juros', 'Condições combinadas entre banco e cliente'],
                    ['Uso do FGTS', 'Permitido, cumpridas as regras', 'Em regra, não'],
                ], [0.26, 0.37, 0.37]],
                ['p', 'O valor máximo do imóvel no SFH é definido pelo Conselho Monetário Nacional e muda de tempos em tempos. Antes de orientar o cliente, confira o limite em vigor no site do banco.'],
                ['h', '2. A garantia: alienação fiduciária'],
                ['p', 'Na alienação fiduciária (Lei 9.514/97), o comprador tem a posse do imóvel e pode morar nele, mas a propriedade fica em nome do banco até a quitação. Se as parcelas deixarem de ser pagas, o banco pode retomar o imóvel e levá-lo a leilão, por um procedimento feito no cartório.'],
                ['h', '3. SAC e PRICE'],
                ['l', [
                    'SAC (Sistema de Amortização Constante): todo mês se paga a mesma parte da dívida. Como os juros são calculados sobre o que falta pagar, a parcela diminui com o tempo.',
                    'PRICE: a parcela é igual do começo ao fim. No início, a maior parte da parcela é de juros.',
                ]],
                ['p', 'Exemplo: R$ 300.000,00 em 360 meses, a 0,8% ao mês, sem seguros e sem correção monetária.'],
                ['t', ['', 'SAC', 'PRICE'], [
                    ['1ª parcela', 'R$ 3.233,33', 'R$ 2.544,48'],
                    ['Última parcela', 'R$ 840,00', 'R$ 2.544,48'],
                    ['Total de juros', 'R$ 433.200,00', 'R$ 616.012,77'],
                ], [0.34, 0.33, 0.33]],
                ['d', 'No mesmo prazo e com a mesma taxa, o SAC cobra menos juros no total. Em troca, exige uma renda maior no começo, porque a primeira parcela é mais alta.'],
            ],
            perguntas: [
                ['Qual sistema usa recursos da poupança e do FGTS e tem limite para o valor do imóvel?',
                    ['SFH', 'SFI', 'SAC'], 0],
                ['Na alienação fiduciária, em nome de quem fica a propriedade do imóvel até a quitação?',
                    ['Do corretor', 'Do banco', 'Do cartório'], 1],
                ['No mesmo prazo e com a mesma taxa, em qual tabela se paga menos juros no total?',
                    ['Na PRICE', 'É sempre igual nas duas', 'No SAC'], 2],
            ],
        },
        {
            n: 2, titulo: 'FGTS na compra do imóvel',
            arquivo: 'c9-aula2-fgts-na-compra-do-imovel', proxima: 'Análise de crédito',
            topicos: ['Como o FGTS pode ser usado', 'As regras para o comprador', 'As regras para o imóvel'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Nesta aula, vamos falar do FGTS na compra do imóvel.',
                    'Você vai ver de que formas o saldo pode ser usado e quais são as regras para o comprador e para o imóvel.',
                ] },
                { tipo: 'cartoes', titulo: 'Como o FGTS pode ser usado', itens: [
                    ['door-open', 'Na entrada', 'O saldo paga uma parte ou todo o valor da compra.'],
                    ['trending-down', 'Na dívida', 'O saldo diminui ou quita o que falta pagar do financiamento.'],
                    ['calendar', 'Nas parcelas', 'O saldo paga uma parte das prestações por um período.'],
                ], falas: [
                    'O FGTS pode ser usado de três formas.',
                    'Na entrada: o saldo paga uma parte ou todo o valor da compra.',
                    'Na dívida: o saldo diminui ou quita, o que falta pagar do financiamento.',
                    'E nas parcelas: o saldo paga uma parte das prestações, por um período.',
                ] },
                { tipo: 'passos', titulo: 'As regras para o comprador', itens: [
                    ['Três anos de FGTS', 'Somando todos os empregos, seguidos ou não.'],
                    ['Sem outro financiamento', 'Não ter financiamento ativo no SFH.'],
                    ['Sem outro imóvel', 'Não ser dono de imóvel residencial na cidade onde mora ou trabalha.'],
                ], falas: [
                    'Para usar o FGTS, o comprador precisa cumprir três regras.',
                    'Ter, no mínimo, três anos de trabalho com FGTS, somando todos os empregos, seguidos ou não.',
                    'Não ter outro financiamento ativo no Sistema Financeiro da Habitação.',
                    'E não ser dono de imóvel residencial na cidade onde mora ou onde trabalha.',
                ] },
                { tipo: 'destaque', titulo: 'As regras para o imóvel',
                    rotulo: 'O FGTS é para a casa própria', grande: 'Moradia', sub: 'O imóvel deve ser residencial e urbano',
                    icones: ['house', 'map-pin', 'file-check'],
                    itens: [
                        'Serve para morar, não para investir ou alugar.',
                        'Fica na cidade onde o comprador mora ou trabalha.',
                        'Tem a matrícula regular, sem pendências.'],
                    falas: [
                        'O imóvel também tem regras. O FGTS é para a casa própria.',
                        'O imóvel deve servir para morar. Não para investir, nem para alugar.',
                        'Deve ficar na cidade onde o comprador mora ou trabalha.',
                        'E precisa ter a matrícula regular, sem pendências.',
                    ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Usos', 'Entrada, dívida ou parcelas.'],
                    ['Comprador', 'Três anos de FGTS e sem outro imóvel na cidade.'],
                    ['Imóvel', 'Residencial, urbano e para moradia.'],
                ], falas: [
                    'Para resumir: o FGTS pode entrar na compra, diminuir a dívida ou ajudar nas parcelas.',
                    'O comprador precisa de três anos de FGTS e não pode ter outro imóvel na cidade. E o imóvel deve ser para moradia.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos ver como o banco analisa o crédito. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. O que é o FGTS'],
                ['p', 'O Fundo de Garantia do Tempo de Serviço é uma conta aberta em nome do trabalhador, na qual o empregador deposita um valor todo mês. Uma das situações em que o saldo pode ser sacado é a compra da casa própria.'],
                ['h', '2. Formas de uso'],
                ['t', ['Uso', 'Como funciona'], [
                    ['Na compra', 'O saldo paga parte ou todo o preço, na entrada ou à vista.'],
                    ['Na dívida', 'O saldo amortiza (diminui) ou quita o saldo devedor do financiamento.'],
                    ['Nas parcelas', 'O saldo paga parte do valor das prestações por um período.'],
                ], [0.24, 0.76]],
                ['h', '3. Regras para o comprador'],
                ['l', [
                    'Ter, no mínimo, três anos de trabalho sob o regime do FGTS, somando períodos seguidos ou não.',
                    'Não ter financiamento ativo no SFH, em qualquer lugar do país.',
                    'Não ser proprietário de imóvel residencial urbano no município onde mora ou trabalha.',
                ]],
                ['h', '4. Regras para o imóvel'],
                ['l', [
                    'Ser residencial e urbano.',
                    'Destinar-se à moradia do comprador.',
                    'Ficar no município onde o comprador mora ou trabalha.',
                    'Estar com a matrícula regular no Registro de Imóveis.',
                    'Ter valor dentro do limite do SFH.',
                ]],
                ['d', 'As regras do FGTS são definidas pelo Conselho Curador e podem mudar. Antes de fechar o negócio, confirme as condições em vigor com o banco ou no site do FGTS.'],
                ['h', '5. O papel do corretor'],
                ['p', 'Pergunte ao cliente, logo no começo, se ele pretende usar o FGTS. Isso muda o valor da entrada, o tipo de imóvel que ele pode comprar e os documentos que precisam ser separados (como o extrato do FGTS e a carteira de trabalho).'],
            ],
            perguntas: [
                ['Qual é o tempo mínimo de trabalho com FGTS para usar o saldo na compra do imóvel?',
                    ['Seis meses', 'Três anos', 'Dez anos'], 1],
                ['Para qual finalidade o imóvel comprado com FGTS deve servir?',
                    ['Moradia do comprador', 'Aluguel para terceiros', 'Uso comercial'], 0],
                ['Qual destas situações impede o uso do FGTS?',
                    ['Ter trabalhado em mais de uma empresa', 'Morar de aluguel', 'Já ser dono de imóvel residencial na cidade onde mora'], 2],
            ],
        },
        {
            n: 3, titulo: 'Análise de crédito',
            arquivo: 'c9-aula3-analise-de-credito', proxima: 'Simulações na prática',
            topicos: ['O que o banco analisa', 'A regra da renda', 'Como ajudar o cliente'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Nesta aula, o assunto é a análise de crédito.',
                    'Você vai ver o que o banco analisa antes de aprovar um financiamento, a regra da renda e como você pode ajudar o seu cliente a se preparar.',
                ] },
                { tipo: 'cartoes', titulo: 'O que o banco analisa', itens: [
                    ['wallet', 'A renda', 'Quanto a pessoa ganha e se consegue comprovar.'],
                    ['history', 'O histórico', 'Se paga as contas em dia e se tem dívidas em aberto.'],
                    ['house', 'O imóvel', 'Um engenheiro avalia o valor e confere a documentação.'],
                ], falas: [
                    'O banco analisa três coisas.',
                    'A renda: quanto a pessoa ganha e se consegue comprovar.',
                    'O histórico: se ela paga as contas em dia e se tem dívidas em aberto.',
                    'E o imóvel: um engenheiro avalia o valor e o banco confere a documentação.',
                ] },
                { tipo: 'destaque', titulo: 'A regra da renda',
                    rotulo: 'A parcela pode comprometer, em regra, até', grande: '30%', sub: 'da renda bruta da família',
                    icones: ['calculator', 'users', 'triangle-alert'],
                    itens: [
                        'Renda de R$ 8.000: parcela de até R$ 2.400.',
                        'A renda pode ser somada com a de outra pessoa.',
                        'Outras dívidas diminuem o valor aprovado.'],
                    falas: [
                        'Agora, a regra da renda. Em regra, a parcela pode comprometer até trinta por cento da renda bruta da família.',
                        'Por exemplo: com renda de oito mil reais, a parcela pode ser de até dois mil e quatrocentos.',
                        'A renda pode ser somada com a de outra pessoa, como o cônjuge. É a composição de renda.',
                        'E atenção: outras dívidas, como o financiamento de um carro, diminuem o valor aprovado.',
                    ] },
                { tipo: 'passos', titulo: 'Como ajudar o cliente', itens: [
                    ['Simule antes', 'Mostre uma faixa de preço que cabe na renda.'],
                    ['Separe os documentos', 'Identidade, comprovantes de renda e de endereço.'],
                    ['Confira o nome', 'Pendências no CPF costumam barrar o crédito.'],
                    ['Planeje a entrada', 'O banco não financia todo o valor do imóvel.'],
                ], falas: [
                    'Você pode ajudar o cliente em quatro pontos.',
                    'Simule antes: mostre uma faixa de preço que cabe na renda dele.',
                    'Ajude a separar os documentos: identidade, comprovantes de renda e de endereço.',
                    'Oriente a conferir o nome. Pendências no CPF costumam barrar o crédito.',
                    'E lembre da entrada: o banco não financia todo o valor do imóvel.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Banco analisa', 'Renda, histórico e imóvel.'],
                    ['Renda', 'Parcela de até 30% da renda, em regra.'],
                    ['Preparação', 'Simular, separar documentos e planejar a entrada.'],
                ], falas: [
                    'Para resumir: o banco olha a renda, o histórico e o imóvel. A parcela, em regra, não passa de trinta por cento da renda.',
                    'E um cliente bem preparado tem o crédito aprovado mais rápido.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos fazer simulações na prática. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. O que é a análise de crédito'],
                ['p', 'É a avaliação que o banco faz antes de emprestar: ele quer saber se o comprador tem condições de pagar as parcelas e se o imóvel serve como garantia da dívida.'],
                ['h', '2. O que o banco analisa'],
                ['t', ['Ponto', 'O que é verificado'], [
                    ['Renda', 'Valor e comprovação: holerite, declaração do imposto de renda, extratos bancários.'],
                    ['Histórico', 'Pagamentos em dia, dívidas em aberto e restrições no CPF.'],
                    ['Imóvel', 'Avaliação do valor por engenheiro e análise da matrícula e das certidões.'],
                ], [0.2, 0.8]],
                ['h', '3. A regra da renda'],
                ['p', 'Em regra, os bancos aceitam que a parcela comprometa até 30% da renda bruta familiar. O percentual exato depende do banco e do perfil do cliente.'],
                ['t', ['Renda bruta familiar', 'Parcela de até 30%'], [
                    ['R$ 5.000,00', 'R$ 1.500,00'],
                    ['R$ 8.000,00', 'R$ 2.400,00'],
                    ['R$ 12.000,00', 'R$ 3.600,00'],
                ], [0.5, 0.5]],
                ['l', [
                    'Composição de renda: duas ou mais pessoas somam as rendas e assumem a dívida juntas.',
                    'Outras dívidas (cartão, carro, empréstimos) reduzem o valor que o banco aprova.',
                    'A idade do comprador limita o prazo do financiamento.',
                ]],
                ['h', '4. Como ajudar o cliente'],
                ['l', [
                    'Faça uma simulação antes de visitar imóveis: evita frustração.',
                    'Entregue uma lista de documentos e ajude a conferir.',
                    'Oriente a regularizar pendências no CPF antes de dar entrada no pedido.',
                    'Lembre que há uma entrada a pagar e custos extras, como o ITBI e o registro.',
                ]],
                ['d', 'Nunca prometa a aprovação do crédito. Quem decide é o banco. O que o corretor pode fazer é preparar bem o cliente e o processo.'],
            ],
            perguntas: [
                ['Em regra, até quanto da renda bruta familiar a parcela pode comprometer?',
                    ['30%', '60%', '90%'], 0],
                ['O que é a composição de renda?',
                    ['O cálculo dos juros do financiamento', 'A avaliação do imóvel pelo engenheiro', 'A soma da renda de duas ou mais pessoas para o financiamento'], 2],
                ['O que o corretor deve evitar ao falar de crédito com o cliente?',
                    ['Fazer uma simulação antes das visitas', 'Prometer que o crédito será aprovado', 'Entregar a lista de documentos'], 1],
            ],
        },
        {
            n: 4, titulo: 'Simulações na prática',
            arquivo: 'c9-aula4-simulacoes-na-pratica', proxima: null,
            topicos: ['Os dados da simulação', 'O resultado', 'Os custos além da parcela'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Esta é a última aula do curso.',
                    'Vamos juntar tudo em uma simulação completa: os dados que você precisa, como ler o resultado e os custos que vão além da parcela.',
                ] },
                { tipo: 'passos', titulo: 'Os dados da simulação', itens: [
                    ['Valor do imóvel: R$ 300.000', 'O preço combinado com o vendedor.'],
                    ['Entrada: R$ 60.000', 'Vinte por cento do valor, com recursos próprios ou FGTS.'],
                    ['Valor financiado: R$ 240.000', 'O que o banco vai emprestar.'],
                    ['Prazo e taxa', '240 meses (20 anos), a 0,9% ao mês.'],
                ], falas: [
                    'Toda simulação começa com quatro dados.',
                    'O valor do imóvel: no nosso exemplo, trezentos mil reais.',
                    'A entrada: sessenta mil reais, que são vinte por cento do valor.',
                    'O valor financiado: a diferença, duzentos e quarenta mil reais.',
                    'E o prazo e a taxa: vinte anos, a zero vírgula nove por cento ao mês.',
                ] },
                { tipo: 'tabela', titulo: 'O resultado',
                    cab: ['', 'SAC', 'PRICE'], larguras: [0.36, 0.32, 0.32], linhas: [
                    ['1ª parcela', 'R$ 3.160,00', 'R$ 2.444,67'],
                    ['Última parcela', 'R$ 1.009,00', 'R$ 2.444,67'],
                    ['Renda mínima (30%)', 'R$ 10.533,33', 'R$ 8.148,90'],
                ], nota: 'Valores sem seguros e sem correção monetária', falas: [
                    'Veja o resultado, nas duas tabelas.',
                    'A primeira parcela é de três mil cento e sessenta reais no SAC e de dois mil quatrocentos e quarenta e quatro na PRICE.',
                    'A última parcela do SAC cai para mil e nove reais. Na PRICE, continua a mesma.',
                    'E a renda mínima, pela regra dos trinta por cento, é de cerca de dez mil e quinhentos reais no SAC e de oito mil cento e cinquenta na PRICE.',
                    'Lembre: são valores sem os seguros e sem a correção monetária.',
                ] },
                { tipo: 'cartoes', titulo: 'Os custos além da parcela', itens: [
                    ['landmark', 'ITBI', 'Imposto municipal pago na transferência do imóvel.'],
                    ['stamp', 'Cartório', 'Registro do contrato na matrícula do imóvel.'],
                    ['shield-check', 'Seguros e tarifas', 'Seguros obrigatórios e a avaliação do imóvel pelo banco.'],
                ], nota: 'Compare as propostas pelo CET: o custo efetivo total', falas: [
                    'E o comprador precisa se preparar para outros custos.',
                    'O I T B I: o imposto municipal, pago na transferência do imóvel.',
                    'O cartório: o registro do contrato na matrícula.',
                    'E os seguros e as tarifas: os seguros obrigatórios e a avaliação do imóvel pelo banco.',
                    'Para comparar as propostas dos bancos, olhe o C E T: o custo efetivo total, que soma juros, seguros e tarifas.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Dados', 'Valor, entrada, prazo e taxa.'],
                    ['Resultado', 'Parcela e renda mínima em cada tabela.'],
                    ['Custos extras', 'ITBI, cartório, seguros e tarifas.'],
                    ['CET', 'Use para comparar os bancos.'],
                ], falas: [
                    'Para resumir: com o valor, a entrada, o prazo e a taxa, você simula a parcela e descobre a renda necessária.',
                    'Avise o cliente dos custos extras e compare os bancos pelo custo efetivo total.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Parabéns por concluir o curso!',
                ] },
            ],
            pdf: [
                ['h', '1. Para que simular'],
                ['p', 'A simulação mostra, antes da visita ao banco, se o imóvel cabe no bolso do cliente. Com ela, o corretor oferece imóveis na faixa certa de preço e evita negócios que travam na análise de crédito.'],
                ['h', '2. Os dados do exemplo'],
                ['t', ['Dado', 'Valor'], [
                    ['Valor do imóvel', 'R$ 300.000,00'],
                    ['Entrada (20%)', 'R$ 60.000,00'],
                    ['Valor financiado', 'R$ 240.000,00'],
                    ['Prazo', '240 meses (20 anos)'],
                    ['Taxa de juros', '0,9% ao mês'],
                ], [0.5, 0.5]],
                ['h', '3. O resultado'],
                ['t', ['', 'SAC', 'PRICE'], [
                    ['1ª parcela', 'R$ 3.160,00', 'R$ 2.444,67'],
                    ['Última parcela', 'R$ 1.009,00', 'R$ 2.444,67'],
                    ['Renda mínima (parcela de até 30%)', 'R$ 10.533,33', 'R$ 8.148,90'],
                ], [0.44, 0.28, 0.28]],
                ['p', 'Como foi calculado: no SAC, a amortização é de R$ 1.000,00 por mês (240.000 dividido por 240) e os juros do primeiro mês são de R$ 2.160,00 (0,9% de 240.000). Na PRICE, a parcela fixa pode ser obtida na HP12C: 240000 CHS PV, 0,9 i, 240 n, PMT.'],
                ['p', 'Os valores não incluem os seguros nem a correção monetária do contrato. A simulação do banco traz o valor completo.'],
                ['h', '4. Custos além da parcela'],
                ['l', [
                    'ITBI: imposto municipal sobre a transmissão do imóvel. A alíquota varia conforme o município.',
                    'Registro do contrato no Registro de Imóveis.',
                    'Tarifa de avaliação do imóvel, cobrada pelo banco.',
                    'Seguros obrigatórios: de morte e invalidez permanente (MIP) e de danos físicos ao imóvel (DFI), pagos junto com a parcela.',
                ]],
                ['d', 'Para comparar as propostas de bancos diferentes, use o CET (Custo Efetivo Total): ele soma os juros, os seguros e as tarifas em uma taxa só.'],
            ],
            perguntas: [
                ['O imóvel custa R$ 300.000,00 e a entrada é de 20%. Qual é o valor financiado?',
                    ['R$ 60.000,00', 'R$ 240.000,00', 'R$ 280.000,00'], 1],
                ['A parcela é de R$ 2.444,67. Pela regra dos 30%, qual é a renda mínima aproximada?',
                    ['R$ 4.900,00', 'R$ 24.400,00', 'R$ 8.150,00'], 2],
                ['O que o CET (Custo Efetivo Total) permite comparar?',
                    ['As propostas de bancos diferentes, somando juros, seguros e tarifas', 'O valor do ITBI entre municípios', 'O tamanho dos imóveis'], 0],
            ],
        },
    ],
};
