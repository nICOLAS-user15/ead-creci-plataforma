/*
 * Curso c12: LGPD para o Mercado Imobiliário — roteiro das aulas (falas, cenas, PDF e perguntas).
 * Tipos de cena em comum/modelo-cenas.js; como escrever as falas em comum/curso.js.
 */
'use strict';

module.exports = {
    id: 'c12', curso: 'LGPD para o Mercado Imobiliário', voz: 'francisca', icone: 'shield-check', total: 2,
    aulas: [
        {
            n: 1, titulo: 'Princípios da LGPD',
            arquivo: 'c12-aula1-principios-da-lgpd', proxima: 'Dados no dia a dia da imobiliária',
            topicos: ['O que é dado pessoal', 'Quem é quem', 'Os princípios'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Boas-vindas ao curso de {LGPD|éle gê pê dê} para o Mercado Imobiliário.',
                    'Nesta primeira aula, você vai entender o que a Lei Geral de Proteção de Dados protege, quem é quem na lei e os princípios que orientam o uso dos dados dos seus clientes.',
                ] },
                { tipo: 'comparar', titulo: 'O que é dado pessoal',
                    a: { nome: 'Dado pessoal', icone: 'user', itens: [
                        'Qualquer informação que identifica uma pessoa.',
                        'Exemplos: nome, CPF, telefone e e-mail.',
                        'Também: endereço e comprovante de renda.'] },
                    b: { nome: 'Dado sensível', icone: 'shield-alert', itens: [
                        'Informação que pode gerar discriminação.',
                        'Exemplos: saúde, religião e biometria.',
                        'Exige cuidado redobrado.'] },
                    falas: [
                        'A lei protege os dados pessoais. Mas o que é isso?',
                        'Dado pessoal é qualquer informação que identifica uma pessoa: nome, {CPF|cê pê éfe}, telefone, e-mail, endereço e até o comprovante de renda.',
                        'Já o dado sensível é a informação que pode gerar discriminação, como dados de saúde, religião e biometria. Ele exige cuidado redobrado.',
                    ] },
                { tipo: 'cartoes', titulo: 'Quem é quem', itens: [
                    ['user', 'Titular', 'A pessoa a quem os dados se referem: o seu cliente.'],
                    ['building-2', 'Controlador', 'Quem decide o que fazer com os dados: a imobiliária ou o corretor.'],
                    ['landmark', 'ANPD', 'A autoridade nacional que fiscaliza o cumprimento da lei.'],
                ], falas: [
                    'A lei dá nome a cada participante.',
                    'O titular é a pessoa a quem os dados se referem. No seu dia a dia, é o cliente.',
                    'O controlador é quem decide o que fazer com os dados: a imobiliária ou o corretor.',
                    'E a {ANPD|á êne pê dê} é a autoridade nacional, que fiscaliza o cumprimento da lei.',
                ] },
                { tipo: 'passos', titulo: 'Os princípios', itens: [
                    ['Finalidade', 'Use o dado só para o motivo informado ao cliente.'],
                    ['Necessidade', 'Peça apenas o que é preciso para aquele serviço.'],
                    ['Transparência', 'Explique, de forma clara, o que será feito com os dados.'],
                    ['Segurança', 'Proteja os dados contra acessos indevidos.'],
                ], nota: 'A lei traz dez princípios: estes são os mais presentes no dia a dia', falas: [
                    'A lei traz dez princípios. Quatro deles aparecem todos os dias.',
                    'Finalidade: use o dado só para o motivo informado ao cliente.',
                    'Necessidade: peça apenas o que é preciso para aquele serviço.',
                    'Transparência: explique, de forma clara, o que será feito com os dados.',
                    'E segurança: proteja os dados contra acessos indevidos.',
                    'Os outros princípios estão no material de apoio.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Dado pessoal', 'Informação que identifica uma pessoa.'],
                    ['Titular', 'O cliente é o dono dos dados.'],
                    ['Controlador', 'Quem decide o uso dos dados.'],
                    ['Princípios', 'Finalidade, necessidade, transparência e segurança.'],
                ], falas: [
                    'Para resumir: dado pessoal é toda informação que identifica alguém. O cliente é o titular e você ou a imobiliária, é o controlador.',
                    'Use os dados com finalidade clara, peça só o necessário, seja transparente e cuide da segurança.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos levar tudo isso para a rotina da imobiliária. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. O que é a LGPD'],
                ['p', 'A Lei Geral de Proteção de Dados Pessoais (Lei 13.709/2018) define como empresas, profissionais e órgãos públicos devem tratar os dados das pessoas. Tratar é tudo o que se faz com o dado: coletar, guardar, usar, compartilhar e apagar. A lei vale para dados em papel e em meio digital.'],
                ['h', '2. Dado pessoal e dado sensível'],
                ['t', ['', 'Dado pessoal', 'Dado pessoal sensível'], [
                    ['O que é', 'Informação que identifica ou pode identificar uma pessoa', 'Informação que pode gerar discriminação'],
                    ['Exemplos', 'Nome, CPF, RG, telefone, e-mail, endereço, renda', 'Saúde, religião, origem racial, opinião política, biometria'],
                ], [0.18, 0.41, 0.41]],
                ['h', '3. Quem é quem'],
                ['l', [
                    'Titular: a pessoa a quem os dados se referem.',
                    'Controlador: quem decide como os dados serão tratados (a imobiliária ou o corretor autônomo).',
                    'Operador: quem trata os dados em nome do controlador (por exemplo, a empresa do sistema de cadastro).',
                    'Encarregado: a pessoa indicada para atender os titulares e a autoridade.',
                    'ANPD: a Autoridade Nacional de Proteção de Dados, que orienta, fiscaliza e aplica as sanções.',
                ]],
                ['h', '4. Os dez princípios (art. 6º)'],
                ['t', ['Princípio', 'Em poucas palavras'], [
                    ['Finalidade', 'Usar o dado para um propósito legítimo e informado.'],
                    ['Adequação', 'O uso deve combinar com a finalidade informada.'],
                    ['Necessidade', 'Coletar apenas o mínimo necessário.'],
                    ['Livre acesso', 'O titular pode consultar os seus dados.'],
                    ['Qualidade dos dados', 'Manter os dados corretos e atualizados.'],
                    ['Transparência', 'Informar de forma clara o que é feito.'],
                    ['Segurança', 'Proteger contra acessos indevidos e perdas.'],
                    ['Prevenção', 'Agir antes que o problema aconteça.'],
                    ['Não discriminação', 'Não usar os dados para discriminar.'],
                    ['Responsabilização', 'Conseguir demonstrar que a lei é cumprida.'],
                ], [0.3, 0.7]],
                ['h', '5. Quando o tratamento é permitido'],
                ['p', 'O tratamento precisa de uma base legal (art. 7º). As mais comuns na imobiliária são o consentimento do titular, a execução de contrato (ou dos passos anteriores a ele, a pedido do titular) e o cumprimento de obrigação legal.'],
            ],
            perguntas: [
                ['O que é um dado pessoal?',
                    ['Apenas o número do CPF', 'Qualquer informação que identifica ou pode identificar uma pessoa', 'Somente informações publicadas na internet'], 1],
                ['Na LGPD, quem é o titular dos dados?',
                    ['A pessoa a quem os dados se referem', 'A imobiliária que guarda o cadastro', 'A empresa do sistema de computador'], 0],
                ['O que diz o princípio da necessidade?',
                    ['Guardar todos os dados para sempre', 'Pedir o máximo de dados, por garantia', 'Coletar apenas os dados necessários para a finalidade'], 2],
            ],
        },
        {
            n: 2, titulo: 'Dados no dia a dia da imobiliária',
            arquivo: 'c12-aula2-dados-no-dia-a-dia-da-imobiliaria', proxima: null,
            topicos: ['Onde os dados estão', 'Boas práticas', 'Direitos do cliente'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Esta é a última aula do curso.',
                    'Agora, vamos levar a lei para a rotina: onde estão os dados na imobiliária, as boas práticas de cada dia e os direitos do cliente.',
                ] },
                { tipo: 'cartoes', titulo: 'Onde os dados estão', itens: [
                    ['clipboard-list', 'Fichas e contratos', 'Cadastros, propostas e cópias de documentos.'],
                    ['message-circle', 'Conversas', 'Mensagens no celular, com fotos de documentos.'],
                    ['table', 'Planilhas e sistemas', 'Listas de contatos interessados e de clientes.'],
                ], falas: [
                    'Primeiro, perceba onde os dados estão.',
                    'Nas fichas e nos contratos: cadastros, propostas e cópias de documentos.',
                    'Nas conversas: mensagens no celular, muitas vezes com fotos de documentos.',
                    'E nas planilhas e nos sistemas: as listas de contatos interessados e de clientes.',
                ] },
                { tipo: 'passos', titulo: 'Boas práticas', itens: [
                    ['Peça só o necessário', 'Comprovante de renda é para a locação, não para uma visita.'],
                    ['Explique o uso', 'Diga para que o dado será usado e com quem será compartilhado.'],
                    ['Guarde com segurança', 'Senha no celular e no computador; papel em armário fechado.'],
                    ['Não repasse listas', 'Contatos de clientes não são para vender nem emprestar.'],
                    ['Descarte o que não usa', 'Apague ou destrua o que não é mais necessário.'],
                ], falas: [
                    'Cinco boas práticas resolvem a maior parte dos problemas.',
                    'Peça só o necessário. O comprovante de renda é para a locação, não para uma simples visita.',
                    'Explique o uso: diga para que o dado será usado e com quem será compartilhado.',
                    'Guarde com segurança: senha no celular e no computador e papel em armário fechado.',
                    'Não repasse listas. Os contatos dos clientes não são para vender, nem para emprestar.',
                    'E descarte o que não usa: apague ou destrua, o que não é mais necessário.',
                ] },
                { tipo: 'destaque', titulo: 'Direitos do cliente',
                    rotulo: 'O titular dos dados pode pedir', grande: 'Acesso', sub: 'correção e exclusão dos seus dados',
                    icones: ['eye', 'pen-line', 'trash-2'],
                    itens: [
                        'Saber quais dados a imobiliária guarda.',
                        'Corrigir o que estiver errado ou desatualizado.',
                        'Pedir a exclusão, quando a guarda não for obrigatória.'],
                    falas: [
                        'O cliente, como titular, tem direitos. E você precisa saber atender.',
                        'Ele pode pedir para saber quais dados a imobiliária guarda.',
                        'Pode corrigir o que estiver errado ou desatualizado.',
                        'E pode pedir a exclusão, quando a guarda não for obrigatória por lei ou por contrato.',
                    ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Onde', 'Fichas, conversas e planilhas.'],
                    ['Práticas', 'Pedir o mínimo, explicar e proteger.'],
                    ['Direitos', 'Acesso, correção e exclusão.'],
                    ['Vazou?', 'Avise o responsável imediatamente.'],
                ], falas: [
                    'Para resumir: os dados estão nas fichas, nas conversas e nas planilhas. Peça o mínimo, explique o uso e proteja.',
                    'Atenda aos pedidos do cliente. E, se um dado vazar ou um aparelho for perdido, avise o responsável imediatamente.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Parabéns por concluir o curso!',
                ] },
            ],
            pdf: [
                ['h', '1. Onde os dados estão'],
                ['t', ['Lugar', 'Exemplos de dados'], [
                    ['Fichas e contratos', 'Nome, CPF, RG, estado civil, endereço, renda, dados do fiador.'],
                    ['Conversas no celular', 'Telefone, fotos de documentos, comprovantes.'],
                    ['Planilhas e sistemas', 'Listas de interessados, histórico de atendimento.'],
                    ['Anúncios e fotos', 'Imagens que mostram moradores, placas de carros ou objetos pessoais.'],
                ], [0.3, 0.7]],
                ['h', '2. Boas práticas'],
                ['l', [
                    'Peça apenas os dados necessários para cada etapa: para agendar uma visita, nome e telefone bastam.',
                    'Explique para que os dados serão usados e com quem serão compartilhados (banco, seguradora, cartório).',
                    'Use senha no celular e no computador, e não compartilhe a sua conta.',
                    'Guarde os documentos em papel em armário fechado.',
                    'Não envie documentos de clientes para grupos de mensagens.',
                    'Não venda, empreste ou aproveite listas de contatos para outra finalidade.',
                    'Apague ou destrua o que não precisa mais ser guardado.',
                ]],
                ['h', '3. Direitos do titular (art. 18)'],
                ['l', [
                    'Confirmar se a imobiliária trata os seus dados e ter acesso a eles.',
                    'Corrigir dados incompletos, errados ou desatualizados.',
                    'Pedir a eliminação dos dados tratados com o seu consentimento.',
                    'Retirar o consentimento que deu.',
                    'Saber com quem os dados foram compartilhados.',
                ]],
                ['p', 'Alguns dados precisam ser guardados mesmo depois do pedido de exclusão, quando a lei ou o contrato exigem (por exemplo, documentos de uma locação em andamento).'],
                ['h', '4. Se algo der errado'],
                ['p', 'Perda de celular, envio de documento para a pessoa errada e acesso indevido ao sistema são exemplos de incidentes de segurança. Avise imediatamente o responsável na imobiliária. Quando o incidente pode causar risco ou dano relevante aos titulares, o controlador deve comunicar a ANPD e os titulares (art. 48).'],
                ['d', 'O descumprimento da LGPD pode levar a advertência e a multa de até 2% do faturamento, limitada a R$ 50 milhões por infração (art. 52), além do dano à confiança dos clientes.'],
            ],
            perguntas: [
                ['Para agendar uma simples visita ao imóvel, quais dados é razoável pedir?',
                    ['Nome e telefone', 'Comprovante de renda e extrato bancário', 'Cópia de todos os documentos da família'], 0],
                ['O que fazer com a lista de contatos de clientes da imobiliária?',
                    ['Vender para outras empresas', 'Compartilhar em grupos de mensagens', 'Usar apenas para a finalidade informada, sem repassar'], 2],
                ['Qual destes é um direito do titular dos dados?',
                    ['Exigir desconto no aluguel', 'Pedir a correção de dados errados ou desatualizados', 'Consultar os dados de outros clientes'], 1],
            ],
        },
    ],
};
