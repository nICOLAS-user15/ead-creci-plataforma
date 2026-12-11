/*
 * Curso c5: Documentação de Loteamentos — roteiro das aulas (falas, cenas, PDF e perguntas).
 * Tipos de cena em comum/modelo-cenas.js; como escrever as falas em comum/curso.js.
 */
'use strict';

module.exports = {
    id: 'c5', curso: 'Documentação de Loteamentos', voz: 'antonio', icone: 'map', total: 3,
    aulas: [
        {
            n: 1, titulo: 'Parcelamento do Solo Urbano',
            arquivo: 'c5-aula1-parcelamento-do-solo-urbano', proxima: 'Licenciamento Ambiental',
            topicos: ['Loteamento x desmembramento', 'O que o lote precisa ter', 'Do projeto à venda'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Boas-vindas ao curso de Documentação de Loteamentos.',
                    'Nesta primeira aula, vamos entender como uma área grande vira lotes. Você vai ver a diferença entre loteamento e desmembramento, o que o lote precisa ter e o caminho do projeto até a venda.',
                ] },
                { tipo: 'comparar', titulo: 'Loteamento ou desmembramento?',
                    a: { nome: 'Loteamento', icone: 'map', itens: [
                        'Divide a área em lotes para construção.',
                        'Abre ruas novas ou prolonga as que existem.',
                        'Reserva áreas públicas, como praças.'] },
                    b: { nome: 'Desmembramento', icone: 'scissors', itens: [
                        'Também divide a área em lotes.',
                        'Aproveita as ruas que já existem.',
                        'Não abre nem prolonga vias.'] },
                    nota: 'As duas formas são tratadas pela Lei 6.766, de 1979',
                    falas: [
                        'A lei conhece duas formas de dividir uma área urbana.',
                        'No loteamento, a área é dividida em lotes e são abertas ruas novas ou prolongadas as que existem. Também são reservadas áreas públicas, como praças.',
                        'No desmembramento, a área também é dividida em lotes, mas aproveitando as ruas que já existem. Nenhuma via é aberta.',
                        'As duas formas são tratadas pela {Lei 6.766, de 1979|lei seis mil setecentos e sessenta e seis, de mil novecentos e setenta e nove}.',
                    ] },
                { tipo: 'destaque', titulo: 'O que o lote precisa ter',
                    rotulo: 'Área mínima do lote, em regra', grande: '125 m²', sub: 'e frente mínima de 5 metros',
                    icones: ['droplets', 'zap', 'route'],
                    itens: [
                        'Água potável e esgoto.',
                        'Energia elétrica e iluminação pública.',
                        'Ruas e escoamento da água da chuva.'],
                    falas: [
                        'A lei também diz o que o lote precisa ter. Em regra, a área mínima é de cento e vinte e cinco metros quadrados, com frente de cinco metros. O município pode exigir mais.',
                        'E o loteamento precisa de infraestrutura básica: água potável e esgoto.',
                        'Energia elétrica e iluminação pública.',
                        'E ruas, com escoamento da água da chuva.',
                    ] },
                { tipo: 'passos', titulo: 'Do projeto à venda', itens: [
                    ['Diretrizes', 'O loteador pede à prefeitura as regras para a área.'],
                    ['Projeto', 'Desenho dos lotes, das ruas e das áreas públicas.'],
                    ['Aprovação', 'A prefeitura analisa e aprova o projeto.'],
                    ['Registro', 'O loteamento é levado ao Registro de Imóveis.'],
                    ['Venda', 'Só depois do registro os lotes podem ser vendidos.'],
                ], falas: [
                    'Veja o caminho, do projeto até a venda.',
                    'Primeiro, o loteador pede à prefeitura as diretrizes: as regras para aquela área.',
                    'Depois, faz o projeto, com o desenho dos lotes, das ruas e das áreas públicas.',
                    'A prefeitura analisa e aprova.',
                    'Aprovado, o loteamento é levado ao Registro de Imóveis.',
                    'E só depois do registro, os lotes podem ser vendidos. Vender lote de loteamento não registrado é proibido e é crime.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Loteamento', 'Divide a área e abre ruas novas.'],
                    ['Desmembramento', 'Divide a área sem abrir ruas.'],
                    ['Infraestrutura', 'Água, esgoto, energia e ruas.'],
                    ['Registro', 'Sem registro, o lote não pode ser vendido.'],
                ], falas: [
                    'Para resumir: o loteamento abre ruas novas e o desmembramento aproveita as que existem.',
                    'O lote precisa de tamanho mínimo e de infraestrutura. E a venda só pode começar depois do registro.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos falar do licenciamento ambiental. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. O que é o parcelamento do solo'],
                ['p', 'É a divisão de uma área maior (a gleba) em lotes destinados à construção. Nas cidades, o parcelamento segue a Lei 6.766/79 e as leis de cada município, como o plano diretor e a lei de zoneamento.'],
                ['h', '2. Loteamento e desmembramento'],
                ['t', ['', 'Loteamento', 'Desmembramento'], [
                    ['Divide a área em lotes', 'Sim', 'Sim'],
                    ['Abre ou prolonga ruas', 'Sim', 'Não'],
                    ['Usa as ruas que já existem', 'Pode usar', 'Sempre'],
                ], [0.4, 0.3, 0.3]],
                ['p', 'As definições estão no art. 2º da Lei 6.766/79.'],
                ['h', '3. Requisitos do lote e do loteamento'],
                ['l', [
                    'Área mínima de 125 m² e frente mínima de 5 metros, em regra (art. 4º, II). O município pode fixar medidas maiores.',
                    'Infraestrutura básica: escoamento da água da chuva, iluminação pública, esgoto, água potável, energia elétrica e vias de circulação (art. 2º, § 5º).',
                    'Áreas destinadas a ruas, praças e equipamentos públicos, conforme a lei municipal.',
                ]],
                ['h', '4. Do projeto à venda'],
                ['l', [
                    'Diretrizes: a prefeitura informa as regras para a área.',
                    'Projeto: desenho dos lotes, das ruas e das áreas públicas.',
                    'Aprovação pela prefeitura.',
                    'Registro no Registro de Imóveis, em até 180 dias depois da aprovação (art. 18).',
                    'Venda dos lotes.',
                ]],
                ['d', 'É proibido vender ou prometer vender lote de loteamento não registrado (art. 37). Fazer isso é crime (art. 50). Antes de divulgar, o corretor deve pedir o número do registro do loteamento.'],
            ],
            perguntas: [
                ['Qual é a diferença entre loteamento e desmembramento?',
                    ['O loteamento abre ou prolonga ruas; o desmembramento usa as que já existem', 'O desmembramento só existe na zona rural', 'Não há diferença: são dois nomes para a mesma coisa'], 0],
                ['Em regra, qual é a área mínima de um lote, segundo a Lei 6.766/79?',
                    ['50 m²', '125 m²', '500 m²'], 1],
                ['A partir de que momento os lotes podem ser vendidos?',
                    ['Assim que o projeto fica pronto', 'Depois da aprovação da prefeitura, mesmo sem registro', 'Depois do registro do loteamento no Registro de Imóveis'], 2],
            ],
        },
        {
            n: 2, titulo: 'Licenciamento Ambiental',
            arquivo: 'c5-aula2-licenciamento-ambiental', proxima: 'Documentação para Cartório',
            topicos: ['As três licenças', 'Áreas que pedem cuidado', 'O papel do corretor'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Nesta aula, o assunto é o licenciamento ambiental.',
                    'Você vai conhecer as três licenças de um loteamento, as áreas que não podem ser ocupadas e o que o corretor deve conferir antes de vender.',
                ] },
                { tipo: 'passos', titulo: 'As três licenças', itens: [
                    ['Licença Prévia (LP)', 'Aprova o local e a ideia do projeto.'],
                    ['Licença de Instalação (LI)', 'Autoriza o início das obras.'],
                    ['Licença de Operação (LO)', 'Confirma que as exigências foram cumpridas.'],
                ], nota: 'Cada licença tem prazo de validade e condições a cumprir', falas: [
                    'O licenciamento ambiental costuma ter três licenças, uma depois da outra.',
                    'A licença prévia aprova o local e a ideia do projeto.',
                    'A licença de instalação autoriza o início das obras.',
                    'E a licença de operação confirma que as exigências foram cumpridas.',
                    'Cada licença tem prazo de validade e condições a cumprir.',
                ] },
                { tipo: 'cartoes', titulo: 'Áreas que pedem cuidado', itens: [
                    ['waves', 'Margens de rios', 'Faixas ao longo dos rios e ao redor das nascentes são de preservação permanente.'],
                    ['mountain', 'Terrenos muito inclinados', 'Inclinação igual ou maior que 30% não pode ser loteada, salvo exigências especiais.'],
                    ['cloud-rain', 'Áreas alagadiças', 'Só podem ser loteadas depois de garantido o escoamento da água.'],
                ], falas: [
                    'Algumas áreas pedem cuidado e nem sempre podem ser ocupadas.',
                    'As margens dos rios e o entorno das nascentes, são áreas de preservação permanente.',
                    'Os terrenos muito inclinados, com inclinação de trinta por cento ou mais, não podem ser loteados, a não ser que o poder público faça exigências especiais.',
                    'E as áreas alagadiças só podem ser loteadas depois de garantido o escoamento da água.',
                ] },
                { tipo: 'destaque', titulo: 'O papel do corretor',
                    rotulo: 'Antes de oferecer o lote', grande: 'Confira', sub: 'Licença em dia protege o comprador e você',
                    itens: [
                        'Peça ao loteador as licenças ambientais.',
                        'Veja se o lote não fica em área de preservação.',
                        'Informe ao comprador as restrições de uso.'],
                    falas: [
                        'E qual é o papel do corretor? Conferir, antes de oferecer o lote.',
                        'Peça ao loteador as licenças ambientais.',
                        'Veja se o lote não fica em área de preservação.',
                        'E informe ao comprador as restrições de uso, quando existirem. Isso protege o comprador e protege você.',
                    ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Três licenças', 'Prévia, de instalação e de operação.'],
                    ['Preservação', 'Margens de rios e nascentes são protegidas.'],
                    ['Conferir', 'Peça as licenças antes de oferecer o lote.'],
                ], falas: [
                    'Para resumir: o loteamento passa por três licenças. A prévia, a de instalação e a de operação.',
                    'Margens de rios, nascentes, terrenos muito inclinados e áreas alagadiças, pedem cuidado. E o corretor confere a documentação antes de vender.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos ver a documentação para o cartório. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. Por que existe o licenciamento ambiental'],
                ['p', 'Um loteamento muda o terreno: retira vegetação, movimenta terra e altera o caminho da água da chuva. O licenciamento ambiental é o procedimento em que o órgão ambiental avalia esses efeitos e define as condições para o empreendimento.'],
                ['h', '2. As três licenças'],
                ['t', ['Licença', 'O que faz'], [
                    ['Prévia (LP)', 'Aprova a localização e a concepção do projeto e define as exigências das fases seguintes.'],
                    ['De Instalação (LI)', 'Autoriza o início das obras, conforme o projeto aprovado.'],
                    ['De Operação (LO)', 'Confirma que as exigências das licenças anteriores foram cumpridas.'],
                ], [0.28, 0.72]],
                ['p', 'As três licenças estão previstas na Resolução CONAMA 237/97. O órgão responsável e os documentos pedidos variam conforme o estado e o município.'],
                ['h', '3. Áreas que pedem cuidado'],
                ['l', [
                    'Áreas de preservação permanente: faixas ao longo dos rios e ao redor das nascentes, entre outras (Lei 12.651/2012, o Código Florestal).',
                    'Terrenos com declividade igual ou superior a 30%, salvo se atendidas exigências específicas (Lei 6.766/79, art. 3º).',
                    'Terrenos alagadiços e sujeitos a inundações, antes de garantido o escoamento da água (Lei 6.766/79, art. 3º).',
                    'Terrenos aterrados com material nocivo à saúde, antes de saneados (Lei 6.766/79, art. 3º).',
                ]],
                ['h', '4. O que o corretor deve conferir'],
                ['l', [
                    'Se o loteamento tem as licenças ambientais e se estão dentro da validade.',
                    'Se o lote oferecido não está em área de preservação.',
                    'Se há restrições de uso (por exemplo, área do lote que não pode ser construída).',
                ]],
                ['d', 'Na dúvida, peça os documentos por escrito ao loteador e oriente o comprador a consultar a prefeitura. Informar as restrições faz parte do dever do corretor de prestar informações corretas sobre o negócio.'],
            ],
            perguntas: [
                ['Qual licença autoriza o início das obras do loteamento?',
                    ['Licença Prévia', 'Licença de Instalação', 'Licença de Operação'], 1],
                ['Qual destas áreas é de preservação permanente?',
                    ['A faixa ao longo das margens de um rio', 'Qualquer terreno plano', 'A área reservada para a portaria'], 0],
                ['O que o corretor deve fazer antes de oferecer um lote?',
                    ['Confiar apenas no material de divulgação', 'Esperar o comprador perguntar', 'Pedir as licenças e conferir se o lote tem restrições'], 2],
            ],
        },
        {
            n: 3, titulo: 'Documentação para Cartório',
            arquivo: 'c5-aula3-documentacao-para-cartorio', proxima: null,
            topicos: ['O prazo do registro', 'Os documentos', 'Depois do registro'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Esta é a última aula do curso.',
                    'Vamos ver como o loteamento chega ao Registro de Imóveis: o prazo, os documentos e o que muda depois do registro.',
                ] },
                { tipo: 'destaque', titulo: 'O prazo do registro',
                    rotulo: 'Depois da aprovação da prefeitura', grande: '180 dias', sub: 'para levar o loteamento ao registro',
                    icones: ['calendar', 'triangle-alert', 'ban'],
                    itens: [
                        'O prazo conta da data da aprovação.',
                        'Perdido o prazo, a aprovação perde a validade.',
                        'Sem registro, não há venda.'],
                    falas: [
                        'Depois que a prefeitura aprova o projeto, o loteador tem cento e oitenta dias para levar o loteamento ao Registro de Imóveis.',
                        'O prazo conta da data da aprovação.',
                        'Se o prazo for perdido, a aprovação perde a validade.',
                        'E, como você já viu, sem registro, não há venda.',
                    ] },
                { tipo: 'cartoes', titulo: 'Os documentos', itens: [
                    ['file-text', 'Do terreno', 'Título de propriedade e certidões do imóvel e do loteador.'],
                    ['map', 'Do projeto', 'Projeto aprovado pela prefeitura e cronograma das obras.'],
                    ['file-pen-line', 'Da venda', 'Modelo do contrato que será assinado com os compradores.'],
                ], nota: 'A lista completa está no artigo 18 da Lei 6.766', falas: [
                    'Os documentos se dividem em três grupos.',
                    'Os do terreno: o título de propriedade e as certidões do imóvel e do loteador.',
                    'Os do projeto: o projeto aprovado pela prefeitura e o cronograma das obras.',
                    'E os da venda: o modelo do contrato que será assinado com os compradores.',
                    'A lista completa está no artigo dezoito da {Lei 6.766|lei seis mil setecentos e sessenta e seis}.',
                ] },
                { tipo: 'passos', titulo: 'Depois do registro', itens: [
                    ['Edital', 'O cartório publica o pedido, para quem quiser contestar.'],
                    ['Registro', 'Sem contestação, o loteamento é registrado.'],
                    ['Matrícula por lote', 'Cada lote ganha a sua própria matrícula.'],
                    ['Áreas públicas', 'Ruas e praças passam a pertencer ao município.'],
                ], falas: [
                    'E o que acontece no cartório?',
                    'Primeiro, o cartório publica um edital com o pedido, para quem quiser contestar.',
                    'Sem contestação, o loteamento é registrado.',
                    'A partir daí, cada lote ganha a sua própria matrícula.',
                    'E as ruas e as praças passam a pertencer ao município.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Prazo', '180 dias depois da aprovação.'],
                    ['Documentos', 'Do terreno, do projeto e da venda.'],
                    ['Registro', 'Cada lote ganha a sua matrícula.'],
                ], falas: [
                    'Para resumir: o loteador tem cento e oitenta dias para registrar o loteamento, com os documentos do terreno, do projeto e da venda.',
                    'Depois do registro, cada lote tem a sua matrícula e pode ser vendido com segurança.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Parabéns por concluir o curso!',
                ] },
            ],
            pdf: [
                ['h', '1. Por que registrar'],
                ['p', 'O registro no Registro de Imóveis é o que dá existência legal ao loteamento. É com ele que cada lote passa a ter matrícula própria e pode ser vendido. O registro também dá segurança ao comprador, que pode consultar toda a documentação no cartório.'],
                ['h', '2. O prazo'],
                ['d', 'O loteamento aprovado deve ser levado ao Registro de Imóveis em até 180 dias. Passado o prazo, a aprovação perde a validade (Lei 6.766/79, art. 18).'],
                ['h', '3. Os documentos'],
                ['t', ['Grupo', 'Documentos principais'], [
                    ['Do terreno', 'Título de propriedade, histórico dos títulos e certidões do imóvel e do loteador (tributos, ações e protestos).'],
                    ['Do projeto', 'Ato de aprovação da prefeitura, projeto aprovado e cronograma das obras, com a garantia de execução.'],
                    ['Da venda', 'Exemplar do contrato padrão de promessa de venda.'],
                ], [0.22, 0.78]],
                ['p', 'A lista completa está no art. 18 da Lei 6.766/79. O cartório pode orientar sobre a forma de apresentação de cada documento.'],
                ['h', '4. O que acontece no cartório'],
                ['l', [
                    'O oficial examina os documentos e publica um edital com o pedido de registro.',
                    'Quem se sentir prejudicado pode contestar dentro do prazo do edital (art. 19).',
                    'Sem contestação, o loteamento é registrado.',
                    'Cada lote recebe a sua matrícula.',
                    'As ruas, as praças e as demais áreas públicas passam ao domínio do município (art. 22).',
                ]],
                ['h', '5. O que o corretor deve pedir'],
                ['l', [
                    'O número do registro do loteamento e o cartório onde foi feito.',
                    'A matrícula do lote oferecido.',
                    'O contrato padrão, para explicar as condições ao comprador.',
                ]],
            ],
            perguntas: [
                ['Qual é o prazo para levar o loteamento aprovado ao Registro de Imóveis?',
                    ['30 dias', '180 dias', '5 anos'], 1],
                ['O que acontece com cada lote depois do registro do loteamento?',
                    ['Passa a pertencer ao município', 'Fica sem documento até a venda', 'Ganha a sua própria matrícula'], 2],
                ['Depois do registro, a quem passam a pertencer as ruas e as praças do loteamento?',
                    ['Ao município', 'Ao loteador', 'Ao primeiro comprador'], 0],
            ],
        },
    ],
};
