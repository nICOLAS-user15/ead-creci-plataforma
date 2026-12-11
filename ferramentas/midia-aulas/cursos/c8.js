/*
 * Curso c8: Ética Profissional e a Lei 6.530/78 — roteiro das aulas (falas, cenas, PDF e perguntas).
 * A Aula 1 não tem exercício, por isso não tem perguntas.
 */
'use strict';

module.exports = {
    id: 'c8', curso: 'Ética Profissional e a Lei 6.530/78', voz: 'francisca', icone: 'badge-check', total: 3,
    aulas: [
        {
            n: 1, titulo: 'A profissão regulamentada',
            arquivo: 'c8-aula1-a-profissao-regulamentada', proxima: 'Código de Ética Profissional',
            topicos: ['A lei da profissão', 'Quem pode exercer', 'COFECI e CRECI'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Boas-vindas ao curso de Ética Profissional e a {Lei 6.530/78|lei seis mil quinhentos e trinta}.',
                    'Nesta primeira aula, vamos conhecer a lei que regulamenta a profissão de corretor de imóveis: quem pode exercer, o que o corretor faz e qual é o papel do COFECI e do CRECI.',
                ] },
                { tipo: 'destaque', titulo: 'A lei da profissão',
                    rotulo: 'Regulamenta a profissão desde 1978', grande: 'Lei 6.530', sub: 'e o Decreto 81.871, que a detalha',
                    icones: ['book-open', 'handshake', 'message-circle'],
                    itens: [
                        'Define quem é o corretor de imóveis.',
                        'O corretor intermedeia compra, venda, permuta e locação.',
                        'Também pode opinar sobre a comercialização de imóveis.'],
                    falas: [
                        'A profissão é regulamentada pela {Lei 6.530, de 1978|lei seis mil quinhentos e trinta, de mil novecentos e setenta e oito}.',
                        'É ela que define quem é o corretor de imóveis.',
                        'Segundo a lei, o corretor faz a intermediação na compra, na venda, na permuta e na locação de imóveis.',
                        'E também pode opinar sobre a comercialização imobiliária.',
                    ] },
                { tipo: 'passos', titulo: 'Quem pode exercer', itens: [
                    ['Formação', 'Título de Técnico em Transações Imobiliárias.'],
                    ['Inscrição', 'Registro no CRECI da região onde vai atuar.'],
                    ['Identificação', 'O número de inscrição aparece nos anúncios e nos documentos.'],
                ], nota: 'Atuar sem inscrição é exercício ilegal da profissão', falas: [
                    'Para exercer a profissão, são necessários três passos.',
                    'A formação: o título de Técnico em Transações Imobiliárias.',
                    'A inscrição: o registro no CRECI da região onde o corretor vai atuar.',
                    'E a identificação: o número de inscrição deve aparecer nos anúncios e nos documentos.',
                    'Quem atua sem inscrição, pratica o exercício ilegal da profissão.',
                ] },
                { tipo: 'comparar', titulo: 'COFECI e CRECI',
                    a: { nome: 'COFECI', icone: 'landmark', itens: [
                        'É o Conselho Federal.',
                        'Edita as normas da profissão, como o Código de Ética.',
                        'Julga os recursos vindos dos conselhos regionais.'] },
                    b: { nome: 'CRECI', icone: 'building-2', itens: [
                        'É o Conselho Regional.',
                        'Faz a inscrição dos corretores e das imobiliárias.',
                        'Fiscaliza o exercício da profissão na sua região.'] },
                    falas: [
                        'A profissão é organizada em um sistema, formado pelo COFECI e pelos CRECIs.',
                        'O COFECI é o Conselho Federal. Ele edita as normas da profissão, como o Código de Ética e julga os recursos vindos dos conselhos regionais.',
                        'O CRECI é o Conselho Regional. Ele faz a inscrição dos corretores e das imobiliárias e fiscaliza o exercício da profissão na sua região.',
                    ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Lei 6.530/78', 'Regulamenta a profissão de corretor.'],
                    ['Para exercer', 'Formação técnica e inscrição no CRECI.'],
                    ['COFECI', 'Conselho Federal: edita as normas.'],
                    ['CRECI', 'Conselho Regional: inscreve e fiscaliza.'],
                ], falas: [
                    'Para resumir: a profissão é regulamentada por lei. Para exercer, é preciso ter a formação e a inscrição no CRECI.',
                    'O COFECI edita as normas e o CRECI inscreve e fiscaliza.',
                    'O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos conhecer o Código de Ética Profissional. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. A lei da profissão'],
                ['p', 'A profissão de corretor de imóveis é regulamentada pela Lei 6.530, de 12 de maio de 1978, e pelo Decreto 81.871/78, que detalha a lei. Ser uma profissão regulamentada significa que só pode exercê-la quem cumpre os requisitos legais.'],
                ['h', '2. O que faz o corretor'],
                ['p', 'Compete ao corretor de imóveis exercer a intermediação na compra, venda, permuta e locação de imóveis, podendo, ainda, opinar quanto à comercialização imobiliária (Lei 6.530/78, art. 3º).'],
                ['h', '3. Quem pode exercer'],
                ['l', [
                    'Quem possui o título de Técnico em Transações Imobiliárias (art. 2º).',
                    'Quem está inscrito no CRECI da região em que atua.',
                    'As imobiliárias (pessoas jurídicas) também precisam de inscrição no CRECI.',
                ]],
                ['d', 'O número de inscrição no CRECI deve constar nos anúncios e nos documentos do corretor. Atuar sem inscrição é exercício ilegal da profissão.'],
                ['h', '4. O sistema COFECI-CRECI'],
                ['t', ['', 'COFECI', 'CRECI'], [
                    ['O que é', 'Conselho Federal de Corretores de Imóveis', 'Conselho Regional de Corretores de Imóveis'],
                    ['Atuação', 'Em todo o país', 'Na sua região'],
                    ['Principais funções', 'Editar as normas da profissão e julgar recursos', 'Inscrever, orientar e fiscalizar os profissionais'],
                ], [0.22, 0.39, 0.39]],
                ['p', 'Os conselhos existem para disciplinar e fiscalizar o exercício da profissão. Isso protege a sociedade e valoriza o profissional que trabalha de forma correta.'],
            ],
        },
        {
            n: 2, titulo: 'Código de Ética Profissional',
            arquivo: 'c8-aula2-codigo-de-etica-profissional', proxima: 'Processo disciplinar',
            topicos: ['O que é o Código', 'Deveres com o cliente', 'O que é proibido'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Nesta aula, vamos conhecer o Código de Ética Profissional do corretor de imóveis.',
                    'Você vai ver o que é o Código, os principais deveres com o cliente e as condutas que são proibidas.',
                ] },
                { tipo: 'destaque', titulo: 'O que é o Código',
                    rotulo: 'Resolução do COFECI, de 1992', grande: 'Nº 326', sub: 'O Código de Ética Profissional',
                    icones: ['users', 'handshake', 'building-2'],
                    itens: [
                        'Deveres com os clientes.',
                        'Deveres com os colegas de profissão.',
                        'Deveres com a profissão e com o Conselho.'],
                    falas: [
                        'O Código de Ética foi aprovado pela {Resolução 326|resolução trezentos e vinte e seis} do COFECI, em mil novecentos e noventa e dois.',
                        'Ele reúne os deveres do corretor com os clientes.',
                        'Com os colegas de profissão.',
                        'E com a própria profissão e o Conselho.',
                    ] },
                { tipo: 'cartoes', titulo: 'Deveres com o cliente', itens: [
                    ['search', 'Conhecer o negócio', 'Antes de oferecer, saiba tudo sobre o imóvel e sobre a documentação.'],
                    ['circle-check', 'Dizer a verdade', 'Informe dados corretos, sem esconder o que desvaloriza o imóvel.'],
                    ['receipt', 'Prestar contas', 'Dê recibo e preste contas dos valores que receber.'],
                ], falas: [
                    'Entre os deveres com o cliente, três se destacam.',
                    'Conhecer o negócio: antes de oferecer, saiba tudo sobre o imóvel e sobre a documentação.',
                    'Dizer a verdade: informe dados corretos, sem esconder o que desvaloriza o imóvel.',
                    'E prestar contas: dê recibo e preste contas dos valores que receber.',
                ] },
                { tipo: 'cartoes', titulo: 'O que é proibido', itens: [
                    ['megaphone-off', 'Anunciar sem autorização', 'Todo anúncio precisa de autorização por escrito.'],
                    ['user-x', 'Desviar cliente de colega', 'A concorrência deve ser leal.'],
                    ['wallet', 'Reter valores', 'O dinheiro do cliente não é do corretor.'],
                ], nota: 'Descumprir o Código pode levar a um processo disciplinar', falas: [
                    'E o que o Código proíbe? Veja três exemplos.',
                    'Anunciar um imóvel sem autorização por escrito.',
                    'Desviar o cliente de um colega. A concorrência deve ser leal.',
                    'E reter valores que pertencem ao cliente.',
                    'Descumprir o Código pode levar a um processo disciplinar, que é o assunto da próxima aula.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Código de Ética', 'Resolução COFECI 326/92.'],
                    ['Deveres', 'Conhecer o negócio, dizer a verdade e prestar contas.'],
                    ['Proibições', 'Anunciar sem autorização e concorrência desleal.'],
                ], falas: [
                    'Para resumir: o Código de Ética orienta a conduta do corretor com os clientes, com os colegas e com a profissão.',
                    'Conheça o negócio, diga a verdade e preste contas. E nunca anuncie sem autorização.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos falar do processo disciplinar. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. O que é o Código de Ética'],
                ['p', 'O Código de Ética Profissional dos Corretores de Imóveis foi aprovado pela Resolução COFECI 326/92. Ele define como o corretor deve se comportar em relação aos clientes, aos colegas, à profissão e ao Conselho. Vale para todos os inscritos, pessoas físicas e jurídicas.'],
                ['h', '2. Deveres com o cliente'],
                ['l', [
                    'Inteirar-se de todas as circunstâncias do negócio antes de oferecê-lo.',
                    'Apresentar dados rigorosamente certos, sem omitir detalhes que depreciem o imóvel.',
                    'Recusar a transação que saiba ser ilegal, injusta ou imoral.',
                    'Prestar contas e dar recibo das quantias que receber.',
                    'Zelar pelos interesses que lhe foram confiados.',
                ]],
                ['h', '3. Deveres com os colegas e com a profissão'],
                ['l', [
                    'Tratar os colegas com respeito e praticar concorrência leal.',
                    'Não desviar cliente de outro corretor.',
                    'Manter-se atualizado e zelar pelo bom nome da profissão.',
                    'Manter os dados de inscrição em dia e colaborar com a fiscalização do Conselho.',
                ]],
                ['h', '4. Exemplos de condutas proibidas'],
                ['t', ['Conduta', 'Por que é proibida'], [
                    ['Anunciar imóvel sem autorização por escrito', 'O proprietário decide quem pode oferecer o seu imóvel.'],
                    ['Esconder defeito ou pendência do imóvel', 'O cliente tem direito à informação correta.'],
                    ['Reter valores do cliente', 'O dinheiro recebido em nome do cliente pertence a ele.'],
                    ['Desviar cliente de colega', 'Fere a lealdade entre os profissionais.'],
                ], [0.45, 0.55]],
                ['d', 'Na dúvida sobre uma conduta, faça a pergunta: eu agiria assim se o cliente estivesse vendo? Se a resposta for não, não faça.'],
            ],
            perguntas: [
                ['Qual norma aprovou o Código de Ética Profissional dos Corretores de Imóveis?',
                    ['Resolução COFECI 326/92', 'Lei 8.245/91', 'Lei 6.766/79'], 0],
                ['O imóvel tem um problema que diminui o seu valor. O que o corretor deve fazer?',
                    ['Esconder o problema até a assinatura', 'Informar o cliente, com dados corretos', 'Avisar apenas se o cliente perguntar duas vezes'], 1],
                ['Qual destas condutas é proibida pelo Código de Ética?',
                    ['Prestar contas ao cliente', 'Recusar um negócio ilegal', 'Anunciar um imóvel sem autorização por escrito'], 2],
            ],
        },
        {
            n: 3, titulo: 'Processo disciplinar',
            arquivo: 'c8-aula3-processo-disciplinar', proxima: null,
            topicos: ['Como começa', 'As etapas', 'As sanções'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Esta é a última aula do curso.',
                    'Vamos entender o processo disciplinar: como ele começa, quais são as etapas e quais sanções podem ser aplicadas.',
                ] },
                { tipo: 'comparar', titulo: 'Como começa',
                    a: { nome: 'Fiscalização', icone: 'search-check', itens: [
                        'O fiscal do CRECI encontra uma irregularidade.',
                        'É lavrado um auto de infração.',
                        'Exemplo: anúncio sem o número do CRECI.'] },
                    b: { nome: 'Denúncia', icone: 'message-square-warning', itens: [
                        'Um cliente ou um colega apresenta uma queixa.',
                        'O CRECI analisa se há indícios.',
                        'Exemplo: valores não repassados ao cliente.'] },
                    falas: [
                        'O processo disciplinar pode começar de duas formas.',
                        'Pela fiscalização: o fiscal do CRECI encontra uma irregularidade e lavra um auto de infração. Por exemplo, um anúncio sem o número do CRECI.',
                        'Ou por denúncia: um cliente ou um colega, apresenta uma queixa e o CRECI analisa se há indícios. Por exemplo, valores que não foram repassados ao cliente.',
                    ] },
                { tipo: 'passos', titulo: 'As etapas', itens: [
                    ['Notificação', 'O corretor é avisado do que está sendo apurado.'],
                    ['Defesa', 'Ele apresenta a sua versão e as suas provas.'],
                    ['Julgamento', 'O CRECI analisa o caso e decide.'],
                    ['Recurso', 'Quem não concordar pode recorrer ao COFECI.'],
                ], nota: 'O direito de defesa é garantido em todas as etapas', falas: [
                    'O processo segue quatro etapas.',
                    'A notificação: o corretor é avisado do que está sendo apurado.',
                    'A defesa: ele apresenta a sua versão e as suas provas.',
                    'O julgamento: o CRECI analisa o caso e decide.',
                    'E o recurso: quem não concordar com a decisão, pode recorrer ao COFECI.',
                    'Em todas as etapas, o direito de defesa é garantido.',
                ] },
                { tipo: 'tabela', titulo: 'As sanções',
                    cab: ['Sanção', 'O que significa'], larguras: [0.34, 0.66], linhas: [
                    ['Advertência verbal', 'Aviso sobre a conduta'],
                    ['Censura', 'Repreensão registrada'],
                    ['Multa', 'Pagamento em dinheiro'],
                    ['Suspensão', 'Inscrição suspensa por até 90 dias'],
                    ['Cancelamento', 'Perda da inscrição no CRECI'],
                ], falas: [
                    'A lei prevê cinco sanções, da mais leve à mais grave.',
                    'A advertência verbal: um aviso sobre a conduta.',
                    'A censura: uma repreensão, que fica registrada.',
                    'A multa.',
                    'A suspensão da inscrição, por até noventa dias.',
                    'E o cancelamento da inscrição. Nesse caso, a pessoa não pode mais exercer a profissão.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Início', 'Fiscalização ou denúncia.'],
                    ['Etapas', 'Notificação, defesa, julgamento e recurso.'],
                    ['Sanções', 'Da advertência ao cancelamento.'],
                ], falas: [
                    'Para resumir: o processo começa pela fiscalização ou por uma denúncia. O corretor é notificado, se defende e é julgado pelo CRECI, com recurso ao COFECI.',
                    'As sanções vão da advertência, ao cancelamento da inscrição.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Parabéns por concluir o curso!',
                ] },
            ],
            pdf: [
                ['h', '1. Para que serve o processo disciplinar'],
                ['p', 'O processo disciplinar é o caminho usado pelo CRECI para apurar se um corretor ou uma imobiliária descumpriu a lei ou o Código de Ética. Ele protege a sociedade e também o profissional, que só pode ser punido depois de se defender.'],
                ['h', '2. Como começa'],
                ['l', [
                    'Pela fiscalização: o fiscal do CRECI constata a irregularidade e lavra o auto de infração.',
                    'Por denúncia: um cliente, um colega ou qualquer pessoa apresenta uma queixa ao Conselho.',
                ]],
                ['h', '3. As etapas'],
                ['t', ['Etapa', 'O que acontece'], [
                    ['Notificação', 'O profissional é informado do que está sendo apurado.'],
                    ['Defesa', 'Ele apresenta a sua versão por escrito e as provas que tiver.'],
                    ['Julgamento', 'O CRECI analisa o caso e decide se houve infração.'],
                    ['Recurso', 'Da decisão do CRECI cabe recurso ao COFECI.'],
                ], [0.24, 0.76]],
                ['d', 'O direito de defesa é garantido em todas as etapas. Recebeu uma notificação? Responda dentro do prazo indicado nela.'],
                ['h', '4. As sanções'],
                ['p', 'As sanções disciplinares estão no art. 21 da Lei 6.530/78:'],
                ['l', [
                    'Advertência verbal.',
                    'Censura.',
                    'Multa.',
                    'Suspensão da inscrição, por até 90 dias.',
                    'Cancelamento da inscrição, com apreensão da carteira profissional.',
                ]],
                ['p', 'A sanção é escolhida conforme a gravidade da falta e o histórico do profissional.'],
                ['h', '5. Como evitar'],
                ['l', [
                    'Tenha autorização por escrito para todo imóvel que anunciar.',
                    'Coloque o seu nome e o número do CRECI em toda a publicidade.',
                    'Guarde recibos e preste contas de tudo o que receber.',
                    'Mantenha o seu cadastro no CRECI atualizado.',
                ]],
            ],
            perguntas: [
                ['De que formas o processo disciplinar pode começar?',
                    ['Somente por decisão de um juiz', 'Pela fiscalização do CRECI ou por denúncia', 'Somente a pedido do próprio corretor'], 1],
                ['A quem o corretor pode recorrer da decisão do CRECI?',
                    ['À prefeitura', 'Ao cartório de registro de imóveis', 'Ao COFECI'], 2],
                ['Qual é a sanção mais grave prevista na Lei 6.530/78?',
                    ['Cancelamento da inscrição', 'Advertência verbal', 'Censura'], 0],
            ],
        },
    ],
};
