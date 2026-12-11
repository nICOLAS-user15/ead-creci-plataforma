/*
 * Curso c10: Técnicas de Negociação e Atendimento — roteiro das aulas (falas, cenas, PDF e perguntas).
 * Tipos de cena em comum/modelo-cenas.js; como escrever as falas em comum/curso.js.
 */
'use strict';

module.exports = {
    id: 'c10', curso: 'Técnicas de Negociação e Atendimento', voz: 'francisca', icone: 'handshake', total: 3,
    aulas: [
        {
            n: 1, titulo: 'Atendimento consultivo',
            arquivo: 'c10-aula1-atendimento-consultivo', proxima: 'Contornando objeções',
            topicos: ['Vender ou orientar', 'As perguntas certas', 'Do perfil ao imóvel'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Boas-vindas ao curso de Técnicas de Negociação e Atendimento.',
                    'Nesta primeira aula, vamos falar do atendimento consultivo: a diferença entre empurrar um imóvel e orientar uma escolha, as perguntas certas e como chegar ao imóvel ideal.',
                ] },
                { tipo: 'comparar', titulo: 'Vender ou orientar?',
                    a: { nome: 'Atendimento comum', icone: 'megaphone', itens: [
                        'Começa mostrando os imóveis.',
                        'Fala mais do que ouve.',
                        'O cliente sente que está sendo pressionado.'] },
                    b: { nome: 'Atendimento consultivo', icone: 'ear', itens: [
                        'Começa com perguntas.',
                        'Ouve mais do que fala.',
                        'O cliente sente que está sendo ajudado.'] },
                    falas: [
                        'Existem dois jeitos de atender.',
                        'No atendimento comum, o corretor começa mostrando os imóveis e fala mais do que ouve. O cliente sente que está sendo pressionado.',
                        'No atendimento consultivo, o corretor começa com perguntas e ouve mais do que fala. O cliente sente que está sendo ajudado. E quem se sente ajudado, confia.',
                    ] },
                { tipo: 'cartoes', titulo: 'As perguntas certas', itens: [
                    ['heart', 'O motivo', 'Por que você está procurando um imóvel agora?'],
                    ['wallet', 'O orçamento', 'Quanto pretende investir, e como pretende pagar?'],
                    ['calendar', 'O prazo', 'Para quando você precisa do imóvel?'],
                ], nota: 'Prefira perguntas abertas: elas não se respondem com sim ou não', falas: [
                    'Três perguntas ajudam a entender o cliente.',
                    'O motivo: por que você está procurando um imóvel agora?',
                    'O orçamento: quanto pretende investir e como pretende pagar?',
                    'E o prazo: para quando você precisa do imóvel?',
                    'Prefira as perguntas abertas, aquelas que não se respondem com sim ou não. Elas fazem o cliente contar a história dele.',
                ] },
                { tipo: 'passos', titulo: 'Do perfil ao imóvel', itens: [
                    ['Ouça e anote', 'Registre o que o cliente disse, com as palavras dele.'],
                    ['Confirme', 'Repita o que entendeu e pergunte se está certo.'],
                    ['Selecione poucos imóveis', 'Dois ou três que atendem ao que foi pedido.'],
                    ['Explique a escolha', 'Diga por que cada imóvel combina com o perfil.'],
                ], falas: [
                    'Com as respostas, você chega ao imóvel em quatro passos.',
                    'Ouça e anote o que o cliente disse, com as palavras dele.',
                    'Confirme: repita o que entendeu e pergunte se está certo.',
                    'Selecione poucos imóveis. Dois ou três, que atendem ao que foi pedido.',
                    'E explique a escolha: diga por que cada imóvel combina com o perfil dele.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Consultivo', 'Perguntar e ouvir antes de oferecer.'],
                    ['Três perguntas', 'Motivo, orçamento e prazo.'],
                    ['Poucas opções', 'Dois ou três imóveis bem escolhidos.'],
                ], falas: [
                    'Para resumir: no atendimento consultivo, você pergunta e ouve, antes de oferecer.',
                    'Descubra o motivo, o orçamento e o prazo. E apresente poucas opções, bem escolhidas.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos aprender a contornar objeções. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. O que é o atendimento consultivo'],
                ['p', 'É o atendimento em que o corretor age como um consultor: primeiro entende a necessidade do cliente e só depois apresenta os imóveis. A compra de um imóvel é uma das maiores decisões da vida de uma família, e o cliente valoriza quem o ajuda a decidir bem.'],
                ['t', ['', 'Atendimento comum', 'Atendimento consultivo'], [
                    ['Começa com', 'A lista de imóveis', 'Perguntas'],
                    ['O corretor', 'Fala mais', 'Ouve mais'],
                    ['O cliente sente', 'Pressão', 'Ajuda e confiança'],
                ], [0.26, 0.37, 0.37]],
                ['h', '2. As perguntas certas'],
                ['l', [
                    'Motivo: por que você está procurando um imóvel agora?',
                    'Orçamento: quanto pretende investir e como pretende pagar?',
                    'Prazo: para quando você precisa do imóvel?',
                    'Rotina: quem vai morar no imóvel? Onde trabalham e estudam?',
                    'Prioridades: do que você não abre mão? O que seria apenas um bônus?',
                ]],
                ['d', 'Prefira perguntas abertas, que começam com "como", "por que", "o que". Elas fazem o cliente contar a sua história, e é nela que estão as informações mais importantes.'],
                ['h', '3. Do perfil ao imóvel'],
                ['l', [
                    'Ouça e anote, usando as palavras do cliente.',
                    'Confirme o que entendeu antes de buscar os imóveis.',
                    'Selecione dois ou três imóveis: opções demais confundem.',
                    'Explique por que cada imóvel combina com o que foi pedido.',
                ]],
                ['h', '4. Erros comuns'],
                ['l', [
                    'Interromper o cliente para falar de um imóvel.',
                    'Mostrar imóveis fora do orçamento informado.',
                    'Esquecer o que foi dito no primeiro atendimento.',
                ]],
            ],
            perguntas: [
                ['Como começa o atendimento consultivo?',
                    ['Com perguntas para entender o cliente', 'Com a lista completa de imóveis', 'Com a proposta de preço'], 0],
                ['Qual destas é uma pergunta aberta?',
                    ['Você gostou do imóvel?', 'O que é mais importante para você em um imóvel?', 'Você tem pressa?'], 1],
                ['Quantos imóveis a aula recomenda apresentar depois de entender o perfil?',
                    ['Todos os disponíveis', 'Apenas um, sem alternativa', 'Dois ou três, bem escolhidos'], 2],
            ],
        },
        {
            n: 2, titulo: 'Contornando objeções',
            arquivo: 'c10-aula2-contornando-objecoes', proxima: 'Fechamento e proposta',
            topicos: ['O que é uma objeção', 'As mais comuns', 'Um método em quatro passos'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Nesta aula, vamos falar das objeções.',
                    'Você vai ver o que é uma objeção, quais são as mais comuns e um método simples, em quatro passos, para responder a cada uma delas.',
                ] },
                { tipo: 'destaque', titulo: 'O que é uma objeção',
                    rotulo: 'Não é uma recusa', grande: 'Dúvida', sub: 'Uma objeção é um pedido de mais informação',
                    icones: ['thumbs-up', 'message-circle', 'handshake'],
                    itens: [
                        'Quem não tem interesse, nem comenta.',
                        'A objeção mostra o que falta esclarecer.',
                        'Bem respondida, aproxima o fechamento.'],
                    falas: [
                        'Objeção é aquilo que o cliente diz quando algo o impede de avançar. Mas ela não é uma recusa. É uma dúvida.',
                        'Pense bem: quem não tem interesse, nem comenta.',
                        'A objeção mostra, exatamente, o que falta esclarecer.',
                        'E, bem respondida, ela aproxima o fechamento.',
                    ] },
                { tipo: 'cartoes', titulo: 'As mais comuns', itens: [
                    ['banknote', '"Está caro"', 'Compare com imóveis parecidos vendidos na mesma região.'],
                    ['map-pin', '"É longe"', 'Mostre o tempo real de deslocamento e o que há por perto.'],
                    ['clock', '"Vou pensar"', 'Pergunte, com calma, o que ainda gera dúvida.'],
                ], falas: [
                    'Três objeções aparecem quase sempre.',
                    '"Está caro". Responda com dados: compare com imóveis parecidos, vendidos na mesma região.',
                    '"É longe". Mostre o tempo real de deslocamento e o que há por perto.',
                    'E "vou pensar". Pergunte, com calma, o que ainda gera dúvida.',
                ] },
                { tipo: 'passos', titulo: 'Um método em quatro passos', itens: [
                    ['Ouça até o fim', 'Não interrompa nem se defenda.'],
                    ['Reconheça', 'Mostre que entendeu a preocupação.'],
                    ['Pergunte', 'Descubra o que está por trás da objeção.'],
                    ['Responda com fatos', 'Dados e exemplos, nunca pressão.'],
                ], falas: [
                    'Para qualquer objeção, use este método.',
                    'Um: ouça até o fim. Não interrompa, nem se defenda.',
                    'Dois: reconheça. Mostre que entendeu a preocupação.',
                    'Três: pergunte. Descubra o que está por trás da objeção.',
                    'E quatro: responda com fatos. Dados e exemplos. Nunca pressão.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Objeção', 'É uma dúvida, não uma recusa.'],
                    ['Comuns', 'Preço, localização e "vou pensar".'],
                    ['Método', 'Ouvir, reconhecer, perguntar e responder.'],
                ], falas: [
                    'Para resumir: a objeção é uma dúvida e mostra o que falta esclarecer.',
                    'Ouça, reconheça, pergunte e responda com fatos.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos falar do fechamento e da proposta. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. O que é uma objeção'],
                ['p', 'Objeção é a razão que o cliente apresenta para não avançar na compra: o preço, a localização, o momento. Ela não significa falta de interesse. Na maioria das vezes, é um pedido de mais informação ou de mais segurança para decidir.'],
                ['h', '2. As objeções mais comuns'],
                ['t', ['O cliente diz', 'O que pode estar por trás', 'Como responder'], [
                    ['"Está caro"', 'Não viu valor suficiente ou o imóvel passa do orçamento.', 'Compare com imóveis parecidos da região e mostre os diferenciais.'],
                    ['"É longe"', 'Medo de perder tempo no dia a dia.', 'Mostre o tempo real de deslocamento e os serviços por perto.'],
                    ['"Vou pensar"', 'Há uma dúvida que ele ainda não contou.', 'Pergunte o que ainda gera dúvida e combine um retorno.'],
                    ['"Preciso falar com a família"', 'A decisão não é só dele.', 'Ofereça uma nova visita com todos presentes.'],
                ], [0.24, 0.36, 0.4]],
                ['h', '3. O método em quatro passos'],
                ['l', [
                    'Ouça até o fim, sem interromper e sem se defender.',
                    'Reconheça: "entendo a sua preocupação com o valor".',
                    'Pergunte: "caro em relação a quê?" ou "o que faria você se sentir seguro?".',
                    'Responda com fatos: dados de mercado, documentos, exemplos.',
                ]],
                ['d', 'Nunca responda a uma objeção com pressão ou com informação falsa, como inventar outro interessado. Além de afastar o cliente, isso fere o Código de Ética.'],
                ['h', '4. Quando a objeção é real'],
                ['p', 'Às vezes, o imóvel de fato não serve para o cliente. Nesse caso, o melhor caminho é reconhecer e apresentar outra opção. O cliente que percebe a sua sinceridade volta e indica você.'],
            ],
            perguntas: [
                ['Segundo a aula, o que uma objeção costuma indicar?',
                    ['Que o cliente não tem nenhum interesse', 'Que há uma dúvida a esclarecer', 'Que o atendimento deve ser encerrado'], 1],
                ['Qual é o primeiro passo do método para responder a uma objeção?',
                    ['Oferecer um desconto', 'Apresentar outro imóvel', 'Ouvir até o fim, sem interromper'], 2],
                ['O cliente diz que o imóvel "está caro". Qual é a melhor resposta?',
                    ['Comparar com imóveis parecidos vendidos na região', 'Dizer que há outro comprador, mesmo sem haver', 'Insistir até ele aceitar'], 0],
            ],
        },
        {
            n: 3, titulo: 'Fechamento e proposta',
            arquivo: 'c10-aula3-fechamento-e-proposta', proxima: null,
            topicos: ['Os sinais de compra', 'A proposta por escrito', 'Depois do sim'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Esta é a última aula do curso.',
                    'Vamos falar do fechamento: como perceber que o cliente está pronto, o que colocar na proposta por escrito e o que fazer depois do sim.',
                ] },
                { tipo: 'cartoes', titulo: 'Os sinais de compra', itens: [
                    ['sofa', 'Imagina morar', 'Comenta onde ficariam os móveis ou o quarto das crianças.'],
                    ['circle-help', 'Pergunta detalhes', 'Quer saber de condomínio, documentação e prazos.'],
                    ['rotate-ccw', 'Volta ao imóvel', 'Pede uma segunda visita ou traz a família.'],
                ], nota: 'Percebeu os sinais? Pergunte: "vamos fazer uma proposta?"', falas: [
                    'O cliente dá sinais de que está pronto.',
                    'Ele se imagina morando: comenta onde ficariam os móveis ou o quarto das crianças.',
                    'Ele pergunta detalhes: quer saber do condomínio, da documentação e dos prazos.',
                    'E ele volta ao imóvel: pede uma segunda visita ou traz a família.',
                    'Percebeu os sinais? Pergunte, com naturalidade: vamos fazer uma proposta?',
                ] },
                { tipo: 'passos', titulo: 'A proposta por escrito', itens: [
                    ['Quem e o quê', 'Os dados do comprador e a identificação do imóvel.'],
                    ['Valor e pagamento', 'Quanto oferece, e como vai pagar.'],
                    ['Condições', 'Por exemplo: depende da aprovação do financiamento.'],
                    ['Validade', 'Até quando a proposta vale.'],
                ], falas: [
                    'A proposta deve ser sempre por escrito, com quatro pontos.',
                    'Quem e o quê: os dados do comprador e a identificação do imóvel.',
                    'Valor e pagamento: quanto ele oferece e como vai pagar.',
                    'As condições: por exemplo, se a compra depende da aprovação do financiamento.',
                    'E a validade: até quando a proposta vale.',
                ] },
                { tipo: 'destaque', titulo: 'Depois do sim',
                    rotulo: 'A negociação boa é aquela em que', grande: 'Todos', sub: 'saem satisfeitos: comprador, vendedor e você',
                    icones: ['file-check', 'receipt', 'phone'],
                    itens: [
                        'Leve a proposta ao proprietário, sem demora.',
                        'Deixe a comissão combinada por escrito.',
                        'Acompanhe até a entrega das chaves.'],
                    falas: [
                        'E depois do sim? Uma boa negociação é aquela em que todos saem satisfeitos.',
                        'Leve a proposta ao proprietário, sem demora.',
                        'Deixe a comissão combinada por escrito.',
                        'E acompanhe o negócio até a entrega das chaves. É esse cuidado que traz as indicações.',
                    ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Sinais', 'Imagina morar, pergunta detalhes e volta.'],
                    ['Proposta', 'Por escrito, com valor, condições e validade.'],
                    ['Depois', 'Acompanhe até a entrega das chaves.'],
                ], falas: [
                    'Para resumir: observe os sinais de compra e convide o cliente a fazer a proposta.',
                    'Coloque tudo por escrito e acompanhe o negócio até o fim.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Parabéns por concluir o curso!',
                ] },
            ],
            pdf: [
                ['h', '1. Os sinais de compra'],
                ['p', 'Antes de dizer que quer comprar, o cliente costuma mostrar que está pronto. Perceber esses sinais evita dois erros: forçar o fechamento cedo demais e deixar passar o momento certo.'],
                ['l', [
                    'Ele se imagina no imóvel: fala dos móveis, da reforma, do quarto de cada um.',
                    'Ele pergunta detalhes: condomínio, IPTU, documentação, data de entrega.',
                    'Ele volta: pede outra visita ou traz alguém da família.',
                    'Ele fala de dinheiro: pergunta sobre a entrada, o financiamento, a margem de negociação.',
                ]],
                ['h', '2. A proposta por escrito'],
                ['t', ['Item', 'O que deve constar'], [
                    ['Partes e imóvel', 'Nome e documentos do comprador; endereço e matrícula do imóvel.'],
                    ['Valor', 'O preço oferecido.'],
                    ['Pagamento', 'Sinal, entrada, financiamento, FGTS, datas.'],
                    ['Condições', 'Por exemplo: aprovação do crédito, entrega do imóvel desocupado.'],
                    ['Validade', 'O prazo para o proprietário responder.'],
                ], [0.26, 0.74]],
                ['d', 'Proposta combinada só de boca gera desentendimento. Por escrito e assinada, ela protege o comprador, o vendedor e o corretor.'],
                ['h', '3. A comissão'],
                ['p', 'A remuneração do corretor é devida quando ele alcança o resultado previsto no contrato de mediação, ainda que o negócio não se conclua por arrependimento das partes (Código Civil, art. 725). Por isso, deixe a comissão combinada por escrito, com o valor e o momento do pagamento.'],
                ['h', '4. Depois do sim'],
                ['l', [
                    'Leve a proposta ao proprietário sem demora e transmita a resposta com fidelidade.',
                    'Ajude as partes a reunir os documentos para o contrato.',
                    'Acompanhe o financiamento, a escritura e o registro.',
                    'Esteja presente na entrega das chaves.',
                ]],
                ['p', 'O cliente bem atendido até o fim é a melhor fonte de novas indicações.'],
            ],
            perguntas: [
                ['Qual destes é um sinal de compra?',
                    ['O cliente pergunta sobre o condomínio e a documentação', 'O cliente não responde mais às mensagens', 'O cliente cancela a visita'], 0],
                ['O que não pode faltar em uma proposta por escrito?',
                    ['A opinião do corretor sobre o comprador', 'Apenas o nome do bairro', 'Valor, forma de pagamento, condições e validade'], 2],
                ['Por que a comissão deve ser combinada por escrito?',
                    ['Porque só assim o imóvel pode ser visitado', 'Para evitar dúvidas sobre o valor e o momento do pagamento', 'Porque substitui o contrato de compra e venda'], 1],
            ],
        },
    ],
};
