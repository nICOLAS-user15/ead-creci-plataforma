/*
 * Curso x1: Avaliação Imobiliária e PTAM (Exclusivo) — roteiro das aulas (falas, cenas, PDF e perguntas).
 * Vale também para x3 (RJ) e x4 (MG), pelo campo "tambem". A Aula 4 é a prova presencial, sem vídeo.
 */
'use strict';

module.exports = {
    id: 'x1', tambem: ['x3', 'x4'], curso: 'Avaliação Imobiliária e PTAM', voz: 'antonio', icone: 'file-check-2', total: 3,
    aulas: [
        {
            n: 1, titulo: 'Normas ABNT para Avaliação',
            arquivo: 'x1-aula1-normas-abnt-para-avaliacao', proxima: 'Métodos de Avaliação',
            topicos: ['O que é o PTAM', 'A norma de avaliação', 'Quem pode assinar'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Boas-vindas ao curso de Avaliação Imobiliária.',
                    'Nesta primeira aula, você vai entender o que é o parecer técnico de avaliação, qual norma orienta esse trabalho e quem pode assinar o documento.',
                ] },
                { tipo: 'destaque', titulo: 'O que é o PTAM',
                    rotulo: 'O documento do corretor avaliador', grande: 'PTAM', sub: 'Parecer Técnico de Avaliação Mercadológica',
                    icones: ['house', 'search-check', 'file-check-2'],
                    itens: [
                        'Indica o valor de mercado de um imóvel.',
                        'É fundamentado em pesquisa, e não em opinião.',
                        'Serve para venda, locação, partilha e garantia.'],
                    falas: [
                        'O {PTAM|pê tê a eme} é o Parecer Técnico de Avaliação Mercadológica.',
                        'É o documento em que o corretor indica o valor de mercado de um imóvel.',
                        'Esse valor não é uma opinião: ele é fundamentado em pesquisa de mercado.',
                        'O parecer é usado em vendas, em locações, em partilhas de bens e em garantias.',
                    ] },
                { tipo: 'tabela', titulo: 'A norma de avaliação',
                    cab: ['Parte da NBR 14.653', 'Do que trata'], larguras: [0.34, 0.66], linhas: [
                    ['Parte 1', 'Procedimentos gerais, válidos para toda avaliação'],
                    ['Parte 2', 'Imóveis urbanos: casas, apartamentos, terrenos'],
                    ['Parte 3', 'Imóveis rurais: sítios e fazendas'],
                ], falas: [
                    'A avaliação de bens segue uma norma da {ABNT|a bê ene tê}: a {NBR 14.653|ene bê erre quatorze mil seiscentos e cinquenta e três}.',
                    'A parte um traz os procedimentos gerais, que valem para toda avaliação.',
                    'A parte dois trata dos imóveis urbanos, como casas, apartamentos e terrenos.',
                    'E a parte três trata dos imóveis rurais, como sítios e fazendas.',
                ] },
                { tipo: 'passos', titulo: 'Quem pode assinar', itens: [
                    ['Inscrição', 'Corretor com inscrição ativa no CRECI.'],
                    ['Formação', 'Curso de avaliação de imóveis reconhecido.'],
                    ['Cadastro', 'Registro no Cadastro Nacional de Avaliadores Imobiliários.'],
                ], nota: 'O parecer do corretor é regulamentado pela Resolução COFECI 1.066/2007', falas: [
                    'Quem pode assinar o parecer? São três requisitos.',
                    'A inscrição: o corretor deve estar com a inscrição ativa no CRECI.',
                    'A formação: ele precisa ter um curso de avaliação de imóveis reconhecido.',
                    'E o cadastro: o registro no Cadastro Nacional de Avaliadores Imobiliários.',
                    'Essas regras estão na {Resolução COFECI 1.066, de 2007|resolução do COFECI mil e sessenta e seis, de dois mil e sete}.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['PTAM', 'Parecer que indica o valor de mercado.'],
                    ['NBR 14.653', 'Norma da ABNT para avaliação de bens.'],
                    ['Fundamento', 'Pesquisa de mercado, e não opinião.'],
                    ['Quem assina', 'Corretor inscrito, formado e cadastrado.'],
                ], falas: [
                    'Para resumir: o parecer técnico indica o valor de mercado de um imóvel, com base em pesquisa.',
                    'A norma de referência é a da {ABNT|a bê ene tê}, e quem assina é o corretor inscrito, com formação e cadastro de avaliador.',
                    'O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos conhecer os métodos de avaliação. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. O que é o PTAM'],
                ['p', 'PTAM é a sigla de Parecer Técnico de Avaliação Mercadológica. É o documento em que o corretor de imóveis indica, de forma fundamentada, o valor de mercado de um imóvel em uma data determinada.'],
                ['p', 'A Lei 6.530/78 (art. 3º) dá ao corretor a competência de opinar quanto à comercialização imobiliária. O parecer é a forma organizada e documentada de exercer essa competência.'],
                ['h', '2. Para que serve'],
                ['l', [
                    'Definir o preço de venda ou o valor do aluguel.',
                    'Partilha de bens em inventários e em separações.',
                    'Garantias em operações de crédito.',
                    'Apoio em processos judiciais e em negociações.',
                ]],
                ['h', '3. A norma de avaliação'],
                ['t', ['Parte da NBR 14.653', 'Do que trata'], [
                    ['Parte 1', 'Procedimentos gerais, válidos para toda avaliação de bens'],
                    ['Parte 2', 'Imóveis urbanos: casas, apartamentos, salas e terrenos'],
                    ['Parte 3', 'Imóveis rurais: sítios, chácaras e fazendas'],
                ], [0.34, 0.66]],
                ['p', 'A NBR 14.653 é a norma da ABNT (Associação Brasileira de Normas Técnicas) para a avaliação de bens. Ela define os conceitos, os métodos e os cuidados que tornam uma avaliação confiável.'],
                ['h', '4. Quem pode assinar'],
                ['l', [
                    'Corretor de imóveis com inscrição ativa no CRECI.',
                    'Com formação em avaliação de imóveis reconhecida.',
                    'Inscrito no Cadastro Nacional de Avaliadores Imobiliários (CNAI).',
                ]],
                ['d', 'O parecer do corretor é regulamentado pela Resolução COFECI 1.066/2007. Antes de emitir um parecer, confira a versão atual da resolução e as orientações do seu CRECI.'],
            ],
            perguntas: [
                ['O que o PTAM indica?',
                    ['O valor de mercado de um imóvel, com fundamento em pesquisa', 'O valor do imposto devido na venda', 'O valor da comissão do corretor'], 0],
                ['Qual norma da ABNT trata da avaliação de bens?',
                    ['NBR 9.050', 'NBR 14.653', 'NBR 5.410'], 1],
                ['Qual resolução do COFECI regulamenta o parecer do corretor avaliador?',
                    ['Resolução 326/92', 'Resolução 458/95', 'Resolução 1.066/2007'], 2],
            ],
        },
        {
            n: 2, titulo: 'Métodos de Avaliação',
            arquivo: 'x1-aula2-metodos-de-avaliacao', proxima: 'Elaboração do Parecer',
            topicos: ['Os métodos mais usados', 'O comparativo, passo a passo', 'Um exemplo com números'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Bem-vindo à segunda aula.',
                    'Hoje você vai conhecer os métodos de avaliação mais usados, ver o método comparativo passo a passo e acompanhar um exemplo com números.',
                ] },
                { tipo: 'cartoes', titulo: 'Os métodos mais usados', itens: [
                    ['scale', 'Comparativo', 'Compara o imóvel com outros parecidos, à venda ou vendidos na região.'],
                    ['key-round', 'Renda', 'Calcula o valor a partir do aluguel que o imóvel pode gerar.'],
                    ['hammer', 'Evolutivo', 'Soma o valor do terreno ao custo da construção.'],
                ], falas: [
                    'Existem vários métodos de avaliação. Três são os mais usados.',
                    'O comparativo: ele compara o imóvel com outros parecidos, à venda ou vendidos na mesma região.',
                    'O método da renda: ele calcula o valor a partir do aluguel que o imóvel pode gerar.',
                    'E o evolutivo: ele soma o valor do terreno ao custo da construção.',
                ] },
                { tipo: 'passos', titulo: 'O comparativo, passo a passo', itens: [
                    ['Pesquisar', 'Reúna imóveis parecidos, na mesma região.'],
                    ['Calcular', 'Divida o preço pela área: é o valor do metro quadrado.'],
                    ['Ajustar', 'Considere as diferenças de estado, andar e vagas.'],
                    ['Aplicar', 'Multiplique o valor médio pela área do imóvel avaliado.'],
                ], nota: 'Quanto mais parecidos os imóveis pesquisados, mais confiável o resultado', falas: [
                    'O método comparativo é o mais usado pelo corretor. Ele tem quatro passos.',
                    'Pesquisar: reúna imóveis parecidos, na mesma região.',
                    'Calcular: divida o preço pela área, para chegar ao valor do metro quadrado.',
                    'Ajustar: considere as diferenças, como o estado de conservação, o andar e as vagas de garagem.',
                    'E aplicar: multiplique o valor médio do metro quadrado pela área do imóvel avaliado.',
                    'Quanto mais parecidos forem os imóveis pesquisados, mais confiável será o resultado.',
                ] },
                { tipo: 'tabela', titulo: 'Um exemplo com números',
                    cab: ['Imóvel pesquisado', 'Preço', 'Área', 'Valor do m²'], larguras: [0.31, 0.25, 0.17, 0.27], linhas: [
                    ['Apartamento A', 'R$ 480.000,00', '80 m²', 'R$ 6.000,00'],
                    ['Apartamento B', 'R$ 620.000,00', '100 m²', 'R$ 6.200,00'],
                    ['Apartamento C', 'R$ 549.000,00', '90 m²', 'R$ 6.100,00'],
                    ['Média', '', '', 'R$ 6.100,00'],
                ], falas: [
                    'Veja um exemplo. Foram pesquisados três apartamentos parecidos, no mesmo bairro.',
                    'O primeiro custa quatrocentos e oitenta mil reais e tem oitenta metros quadrados: seis mil reais por metro.',
                    'O segundo sai por seis mil e duzentos reais por metro. E o terceiro, por seis mil e cem.',
                    'A média é de seis mil e cem reais por metro quadrado.',
                    'Se o imóvel avaliado tem oitenta e cinco metros quadrados, o valor estimado é de quinhentos e dezoito mil e quinhentos reais.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Comparativo', 'Imóveis parecidos, na mesma região.'],
                    ['Renda', 'Valor a partir do aluguel.'],
                    ['Evolutivo', 'Terreno mais construção.'],
                    ['Na prática', 'Valor médio do m² vezes a área.'],
                ], falas: [
                    'Para resumir: o comparativo usa imóveis parecidos, o método da renda parte do aluguel e o evolutivo soma terreno e construção.',
                    'No comparativo, o valor médio do metro quadrado, multiplicado pela área, dá o valor estimado.',
                    'O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos montar o parecer. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. Os métodos mais usados'],
                ['t', ['Método', 'Como funciona', 'Quando usar'], [
                    ['Comparativo direto de dados de mercado', 'Compara o imóvel com outros semelhantes, à venda ou vendidos', 'Quando há imóveis parecidos na região'],
                    ['Renda (capitalização da renda)', 'Calcula o valor a partir do aluguel que o imóvel pode gerar', 'Imóveis comerciais e de investimento'],
                    ['Evolutivo', 'Soma o valor do terreno ao custo da construção, com depreciação', 'Imóveis diferentes dos demais da região'],
                    ['Involutivo', 'Parte do que pode ser construído e vendido no terreno', 'Terrenos para incorporação'],
                ], [0.3, 0.4, 0.3]],
                ['h', '2. O método comparativo, passo a passo'],
                ['l', [
                    'Pesquise imóveis semelhantes, na mesma região, com fonte e data.',
                    'Calcule o valor do metro quadrado de cada um: preço dividido pela área.',
                    'Ajuste as diferenças: estado de conservação, andar, vagas, posição.',
                    'Calcule a média e multiplique pela área do imóvel avaliado.',
                ]],
                ['d', 'Preço anunciado não é preço de venda. É comum aplicar um desconto de negociação sobre os anúncios, e esse critério deve estar escrito no parecer.'],
                ['h', '3. Exemplo'],
                ['t', ['Imóvel pesquisado', 'Preço', 'Área', 'Valor do m²'], [
                    ['Apartamento A', 'R$ 480.000,00', '80 m²', 'R$ 6.000,00'],
                    ['Apartamento B', 'R$ 620.000,00', '100 m²', 'R$ 6.200,00'],
                    ['Apartamento C', 'R$ 549.000,00', '90 m²', 'R$ 6.100,00'],
                ], [0.31, 0.25, 0.17, 0.27]],
                ['p', 'Média: (6.000 + 6.200 + 6.100) ÷ 3 = R$ 6.100,00 por m². Para um apartamento de 85 m²: 85 × 6.100 = R$ 518.500,00.'],
                ['h', '4. O método da renda, em uma conta'],
                ['p', 'Valor do imóvel = aluguel mensal ÷ taxa de rendimento mensal. Um imóvel alugado por R$ 2.500,00, em uma região em que o rendimento esperado é de 0,5% ao mês, vale cerca de 2.500 ÷ 0,005 = R$ 500.000,00.'],
            ],
            perguntas: [
                ['Qual método compara o imóvel com outros parecidos da mesma região?',
                    ['Método evolutivo', 'Método comparativo', 'Método da renda'], 1],
                ['Um apartamento de 80 m² custa R$ 480.000,00. Qual é o valor do metro quadrado?',
                    ['R$ 6.000,00', 'R$ 4.800,00', 'R$ 8.000,00'], 0],
                ['O valor médio é de R$ 6.100,00 por m². Quanto vale, pela média, um imóvel de 85 m²?',
                    ['R$ 488.000,00', 'R$ 610.000,00', 'R$ 518.500,00'], 2],
            ],
        },
        {
            n: 3, titulo: 'Elaboração do Parecer',
            arquivo: 'x1-aula3-elaboracao-do-parecer', proxima: null,
            topicos: ['As partes do parecer', 'Vistoria e pesquisa', 'Erros que derrubam um parecer'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Esta é a última aula em vídeo do curso.',
                    'Hoje você vai aprender a montar o parecer: quais são as partes do documento, como fazer a vistoria e a pesquisa e quais erros evitar.',
                ] },
                { tipo: 'passos', titulo: 'As partes do parecer', itens: [
                    ['Identificação', 'Quem pediu o parecer e para qual finalidade.'],
                    ['O imóvel', 'Endereço, matrícula, medidas e estado de conservação.'],
                    ['Método', 'Qual método foi usado e os dados da pesquisa.'],
                    ['Conclusão', 'O valor, a data de referência e a assinatura.'],
                ], nota: 'O parecer leva o nome, o número do CRECI e a assinatura do corretor', falas: [
                    'Um parecer bem feito tem quatro partes.',
                    'A identificação: quem pediu o parecer e para qual finalidade.',
                    'O imóvel: o endereço, a matrícula, as medidas e o estado de conservação.',
                    'O método: qual método foi usado e os dados da pesquisa.',
                    'E a conclusão: o valor, a data de referência e a assinatura.',
                    'O parecer leva o nome, o número do CRECI e a assinatura do corretor.',
                ] },
                { tipo: 'comparar', titulo: 'Vistoria e pesquisa',
                    a: { nome: 'Vistoria', icone: 'camera', itens: [
                        'Visite o imóvel pessoalmente.',
                        'Confira as medidas e o estado de conservação.',
                        'Fotografe os ambientes e a fachada.'] },
                    b: { nome: 'Pesquisa', icone: 'search', itens: [
                        'Reúna imóveis parecidos, na mesma região.',
                        'Anote a fonte e a data de cada um.',
                        'Guarde os anúncios usados na conta.'] },
                    falas: [
                        'Duas tarefas sustentam o parecer: a vistoria e a pesquisa.',
                        'Na vistoria, visite o imóvel pessoalmente. Confira as medidas e o estado de conservação e fotografe os ambientes e a fachada.',
                        'Na pesquisa, reúna imóveis parecidos, na mesma região. Anote a fonte e a data de cada um e guarde os anúncios usados na conta.',
                    ] },
                { tipo: 'cartoes', titulo: 'Erros que derrubam um parecer', itens: [
                    ['x', 'Valor sem conta', 'Indicar um valor sem mostrar de onde ele veio.'],
                    ['map', 'Pesquisa fraca', 'Usar imóveis de outra região ou muito diferentes.'],
                    ['clock', 'Sem data', 'Esquecer a data de referência: o mercado muda.'],
                ], nota: 'Neste curso, o parecer é o trabalho entregue em PDF', falas: [
                    'Três erros derrubam um parecer.',
                    'Indicar um valor sem mostrar de onde ele veio.',
                    'Fazer uma pesquisa fraca, com imóveis de outra região ou muito diferentes.',
                    'E esquecer a data de referência. O mercado muda, e o valor vale para aquela data.',
                    'Neste curso, o parecer é o trabalho que você entrega em PDF. Use esta aula como roteiro.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Partes', 'Identificação, imóvel, método e conclusão.'],
                    ['Vistoria', 'Visita, medidas e fotos.'],
                    ['Pesquisa', 'Imóveis parecidos, com fonte e data.'],
                    ['Conclusão', 'Valor, data de referência e assinatura.'],
                ], falas: [
                    'Para resumir: o parecer tem identificação, descrição do imóvel, método e conclusão.',
                    'A vistoria e a pesquisa sustentam o valor, e a conclusão traz a data de referência e a assinatura.',
                    'O material de apoio, em PDF, está logo abaixo do vídeo. Depois do exercício, o próximo passo é a prova presencial. Bons estudos!',
                ] },
            ],
            pdf: [
                ['h', '1. As partes do parecer'],
                ['t', ['Parte', 'O que deve conter'], [
                    ['Identificação', 'Quem solicitou o parecer e a finalidade (venda, locação, partilha, garantia)'],
                    ['O imóvel', 'Endereço, matrícula, medidas, padrão construtivo, estado de conservação e fotos'],
                    ['Método', 'O método utilizado, os imóveis pesquisados e os ajustes feitos'],
                    ['Conclusão', 'O valor de mercado, a data de referência, o nome, o CRECI e a assinatura do corretor'],
                ], [0.25, 0.75]],
                ['h', '2. A vistoria'],
                ['l', [
                    'Visite o imóvel pessoalmente, de preferência de dia.',
                    'Confira as medidas com a matrícula e com o carnê do IPTU.',
                    'Registre o estado de conservação, com fotos dos ambientes e da fachada.',
                    'Observe a vizinhança: comércio, transporte, segurança e ruído.',
                ]],
                ['h', '3. A pesquisa de mercado'],
                ['l', [
                    'Use imóveis da mesma região e do mesmo tipo.',
                    'Anote, para cada um: endereço aproximado, área, preço, fonte e data.',
                    'Guarde os anúncios e as informações usados na conta.',
                ]],
                ['h', '4. Erros que derrubam um parecer'],
                ['t', ['Erro', 'Como evitar'], [
                    ['Valor sem demonstração', 'Mostre a conta: os imóveis pesquisados e o valor do m² de cada um.'],
                    ['Pesquisa fraca', 'Use imóveis parecidos e da mesma região.'],
                    ['Falta da data de referência', 'Escreva a data em que o valor foi apurado.'],
                    ['Falta de identificação', 'Assine, com o nome e o número do CRECI.'],
                ], [0.38, 0.62]],
                ['d', 'Neste curso, o parecer é o trabalho entregue em PDF, analisado pelo Administrador Master. Use as quatro partes desta aula como roteiro antes de enviar.'],
            ],
            perguntas: [
                ['O que a conclusão do parecer deve trazer?',
                    ['Apenas o endereço do imóvel', 'O valor, a data de referência e a assinatura', 'A lista de clientes do corretor'], 1],
                ['Por que o parecer precisa da data de referência?',
                    ['Porque o mercado muda e o valor vale para aquela data', 'Porque a data define a comissão', 'Porque o cartório exige em toda matrícula'], 0],
                ['Qual destes é um erro em um parecer?',
                    ['Fotografar o imóvel na vistoria', 'Anotar a fonte de cada imóvel pesquisado', 'Indicar um valor sem mostrar de onde ele veio'], 2],
            ],
        },
    ],
};
