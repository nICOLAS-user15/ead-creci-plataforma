/*
 * Curso c2: Direito Imobiliário Aplicado — roteiro das aulas (falas, cenas, PDF e perguntas).
 * Tipos de cena em comum/modelo-cenas.js; como escrever as falas em comum/curso.js.
 */
'use strict';

module.exports = {
    id: 'c2', curso: 'Direito Imobiliário Aplicado', voz: 'francisca', icone: 'scale', total: 4,
    aulas: [
        {
            n: 1, titulo: 'Contratos de Compra e Venda',
            arquivo: 'c2-aula1-contratos-de-compra-e-venda', proxima: 'Lei do Inquilinato',
            topicos: ['O que o contrato precisa ter', 'Promessa x escritura', 'O sinal'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Que bom ter você aqui, no curso de Direito Imobiliário Aplicado.',
                    'Nesta primeira aula, vamos falar do contrato que está no centro do seu trabalho: a compra e venda. O que ele precisa ter, a diferença entre promessa e escritura e para que serve o sinal.',
                ] },
                { tipo: 'cartoes', titulo: 'O que todo contrato precisa ter', itens: [
                    ['users', 'As partes', 'Quem vende e quem compra, com nome, documentos e estado civil.'],
                    ['house', 'O imóvel', 'Bem identificado: endereço, descrição e o número da matrícula.'],
                    ['banknote', 'O preço', 'O valor e a forma de pagamento: à vista, parcelado ou financiado.'],
                ], falas: [
                    'Todo contrato de compra e venda se apoia em três pontos.',
                    'Primeiro, as partes: quem vende e quem compra, bem identificados, com documentos e estado civil.',
                    'Segundo, o imóvel. Ele precisa estar descrito sem deixar dúvida, de preferência com o número da matrícula.',
                    'E terceiro, o preço: o valor e como ele vai ser pago.',
                ] },
                { tipo: 'comparar', titulo: 'Promessa ou escritura?',
                    a: { nome: 'Promessa de compra e venda', icone: 'file-pen-line', itens: [
                        'É um contrato preliminar: as partes se comprometem a fechar o negócio.',
                        'Pode ser feita por instrumento particular.',
                        'Comum quando o pagamento é parcelado ou depende de financiamento.'] },
                    b: { nome: 'Escritura pública', icone: 'stamp', itens: [
                        'É feita no tabelionato de notas.',
                        'Exigida, em regra, para imóveis acima de 30 salários mínimos.',
                        'É o documento levado ao Registro de Imóveis.'] },
                    nota: 'Só é dono quem registra: a propriedade passa com o registro na matrícula',
                    falas: [
                        'Muita gente confunde a promessa de compra e venda com a escritura. Vamos separar as duas.',
                        'A promessa é um contrato preliminar. As partes se comprometem a fechar o negócio mais à frente. É comum quando o pagamento é parcelado ou depende de um financiamento.',
                        'Já a escritura pública é feita no tabelionato de notas. Em regra, a lei exige a escritura para imóveis acima de trinta salários mínimos. E é ela que vai para o Registro de Imóveis.',
                        'E guarde esta frase: só é dono quem registra. A propriedade só passa para o comprador com o registro na matrícula.',
                    ] },
                { tipo: 'destaque', titulo: 'O sinal',
                    rotulo: 'Também chamado de arras', grande: 'Sinal', sub: 'Valor pago para confirmar o negócio',
                    itens: [
                        'Confirma o negócio e, depois, entra como parte do preço.',
                        'Se quem pagou o sinal desiste, em regra perde o valor.',
                        'Se quem recebeu desiste, em regra devolve em dobro.'],
                    falas: [
                        'Agora, o sinal, que a lei chama de arras. É um valor pago para confirmar o negócio.',
                        'Se tudo der certo, o sinal entra como parte do preço.',
                        'Se quem pagou o sinal desistir, em regra, perde esse valor.',
                        'E se quem recebeu desistir, em regra, devolve em dobro. Por isso, o contrato deve dizer com clareza o que acontece em caso de desistência.',
                    ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Três pontos', 'Partes, imóvel e preço, sempre bem identificados.'],
                    ['Promessa', 'Contrato preliminar, usado quando o pagamento não é à vista.'],
                    ['Escritura', 'Feita no tabelionato e levada ao registro.'],
                    ['Sinal', 'Confirma o negócio. Quem desiste, em regra, perde.'],
                ], falas: [
                    'Para resumir: o contrato precisa de partes, imóvel e preço bem definidos. A promessa prepara o negócio e a escritura, levada ao registro, transfere a propriedade.',
                    'E o sinal confirma o compromisso das duas partes.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos falar da Lei do Inquilinato. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. O que é a compra e venda'],
                ['p', 'É o contrato em que uma parte se obriga a transferir a propriedade de um bem, e a outra, a pagar o preço em dinheiro (Código Civil, art. 481). No mercado imobiliário, é o contrato mais comum do dia a dia do corretor.'],
                ['h', '2. Os três pontos do contrato'],
                ['t', ['Ponto', 'O que conferir'], [
                    ['Partes', 'Nome, CPF ou CNPJ, estado civil e regime de bens. Cônjuge assina junto, quando a lei exige.'],
                    ['Imóvel', 'Endereço, descrição e número da matrícula no Registro de Imóveis.'],
                    ['Preço', 'Valor total, forma de pagamento, datas e o que acontece em caso de atraso.'],
                ], [0.2, 0.8]],
                ['h', '3. Promessa de compra e venda e escritura'],
                ['t', ['', 'Promessa', 'Escritura pública'], [
                    ['O que é', 'Contrato preliminar', 'Contrato definitivo'],
                    ['Onde é feita', 'Instrumento particular ou público', 'Tabelionato de notas'],
                    ['Quando se usa', 'Pagamento parcelado ou financiado', 'Negócio pronto para ser concluído'],
                ], [0.24, 0.38, 0.38]],
                ['p', 'A escritura pública é exigida, em regra, para negócios com imóveis de valor acima de 30 salários mínimos (Código Civil, art. 108). No financiamento bancário, o próprio contrato do banco tem força de escritura.'],
                ['d', 'Só é dono quem registra. A propriedade do imóvel só passa para o comprador com o registro do título na matrícula (Código Civil, art. 1.245).'],
                ['h', '4. O sinal (arras)'],
                ['l', [
                    'É o valor pago para confirmar o negócio. Se o contrato for cumprido, entra como parte do preço.',
                    'Se quem deu o sinal não cumprir o contrato, a outra parte pode ficar com o valor.',
                    'Se quem recebeu o sinal não cumprir, deve devolver o valor mais o equivalente (o "dobro").',
                    'O contrato deve dizer com clareza o que acontece em caso de desistência (Código Civil, arts. 417 a 420).',
                ]],
                ['h', '5. Cuidados do corretor'],
                ['l', [
                    'Peça a matrícula atualizada do imóvel antes de redigir a proposta.',
                    'Confira se quem assina é o dono que consta na matrícula, ou tem procuração para isso.',
                    'Deixe a comissão combinada por escrito.',
                ]],
            ],
            perguntas: [
                ['Quais são os três pontos que todo contrato de compra e venda precisa definir?',
                    ['Partes, imóvel e preço', 'Fiador, aluguel e prazo', 'Banco, taxa de juros e parcelas'], 0],
                ['Quando a propriedade do imóvel passa para o comprador?',
                    ['Com a assinatura da promessa de compra e venda', 'Com o pagamento do sinal', 'Com o registro do título na matrícula do imóvel'], 2],
                ['Em regra, o que acontece quando quem pagou o sinal desiste do negócio?',
                    ['Recebe o sinal de volta em dobro', 'Perde o valor do sinal', 'Recebe o sinal de volta com juros'], 1],
            ],
        },
        {
            n: 2, titulo: 'Lei do Inquilinato',
            arquivo: 'c2-aula2-lei-do-inquilinato', proxima: 'Registro de Imóveis',
            topicos: ['Para que serve a lei', 'Deveres de cada um', 'Garantias', 'Fim da locação'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Bem-vindo de volta.',
                    'Hoje o assunto é a Lei do Inquilinato, a lei que organiza o aluguel de imóveis urbanos. Vamos ver os deveres de cada parte, as garantias e como a locação termina.',
                ] },
                { tipo: 'comparar', titulo: 'Deveres de cada um',
                    a: { nome: 'Locador (dono)', icone: 'key-round', itens: [
                        'Entregar o imóvel em condições de uso.',
                        'Garantir o uso tranquilo durante o contrato.',
                        'Pagar as despesas extraordinárias do condomínio.'] },
                    b: { nome: 'Locatário (inquilino)', icone: 'user-round', itens: [
                        'Pagar o aluguel e os encargos em dia.',
                        'Cuidar do imóvel como se fosse seu.',
                        'Devolver o imóvel como recebeu, salvo o desgaste normal.'] },
                    falas: [
                        'A {Lei 8.245, de 1991|Lei oito mil duzentos e quarenta e cinco, de mil novecentos e noventa e um}, diz o que cabe a cada lado.',
                        'O locador, que é o dono, deve entregar o imóvel em condições de uso e garantir que o inquilino use o imóvel com tranquilidade. As despesas extraordinárias do condomínio também são dele.',
                        'O locatário, que é o inquilino, deve pagar o aluguel em dia, cuidar do imóvel como se fosse seu e devolver do jeito que recebeu, descontado o desgaste normal.',
                    ] },
                { tipo: 'cartoes', titulo: 'As garantias da locação', itens: [
                    ['piggy-bank', 'Caução', 'Depósito de até 3 meses de aluguel, devolvido ao final.'],
                    ['handshake', 'Fiança', 'Uma pessoa, o fiador, responde pela dívida do inquilino.'],
                    ['shield-check', 'Seguro-fiança', 'Uma seguradora cobre o aluguel que não for pago.'],
                    ['landmark', 'Cotas de fundo', 'Cessão de cotas de um fundo de investimento.'],
                ], nota: 'O contrato só pode ter uma garantia',
                    falas: [
                        'Para proteger o dono, a lei permite quatro tipos de garantia.',
                        'A caução, que é um depósito de até três meses de aluguel.',
                        'A fiança, em que outra pessoa, o fiador, responde pela dívida.',
                        'O seguro-fiança, contratado com uma seguradora.',
                        'E a cessão de cotas de um fundo de investimento.',
                        'Mas atenção: o contrato só pode ter uma dessas garantias. Exigir duas é proibido.',
                    ] },
                { tipo: 'passos', titulo: 'Como a locação termina', itens: [
                    ['O inquilino quer sair', 'Avisa por escrito, com 30 dias de antecedência.'],
                    ['Saída antes do prazo', 'Paga multa proporcional ao tempo que falta.'],
                    ['Falta de pagamento', 'O dono pode pedir o despejo na Justiça.'],
                ], falas: [
                    'E como a locação termina?',
                    'Se o contrato já está por prazo indeterminado e o inquilino quer sair, ele avisa por escrito, com trinta dias de antecedência.',
                    'Se sair antes do fim do prazo combinado, paga a multa, mas só proporcional ao tempo que falta.',
                    'E se o inquilino deixar de pagar, o dono pode pedir o despejo na Justiça.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Deveres', 'O dono entrega e garante o uso. O inquilino paga e conserva.'],
                    ['Garantias', 'Quatro tipos, mas só uma por contrato.'],
                    ['Saída', 'Aviso de 30 dias. Multa proporcional antes do prazo.'],
                ], falas: [
                    'Para resumir: a lei divide os deveres entre o dono e o inquilino e permite quatro garantias, mas só uma por contrato.',
                    'Na saída, vale o aviso de trinta dias e a multa é sempre proporcional.',
                    'Agora, responda o exercício desta aula. O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula: Registro de Imóveis. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. Para que serve a Lei do Inquilinato'],
                ['p', 'A Lei 8.245/1991 regula a locação de imóveis urbanos, residenciais e comerciais. Ela define os deveres do locador (dono) e do locatário (inquilino), as garantias permitidas e as formas de terminar a locação.'],
                ['h', '2. Deveres de cada parte'],
                ['t', ['Locador (dono)', 'Locatário (inquilino)'], [
                    ['Entregar o imóvel em condições de uso', 'Pagar o aluguel e os encargos em dia'],
                    ['Garantir o uso tranquilo do imóvel', 'Usar o imóvel para o fim combinado'],
                    ['Pagar despesas extraordinárias do condomínio', 'Pagar despesas ordinárias do condomínio'],
                    ['Dar recibo do que for pago', 'Devolver o imóvel como recebeu'],
                ]],
                ['p', 'Despesas ordinárias são as do dia a dia do prédio (limpeza, salários, consumo). Extraordinárias são obras e reformas que interessam à estrutura do edifício (arts. 22 e 23).'],
                ['h', '3. Garantias (art. 37)'],
                ['t', ['Garantia', 'Como funciona'], [
                    ['Caução', 'Depósito em dinheiro de até 3 meses de aluguel, devolvido ao final com rendimento.'],
                    ['Fiança', 'O fiador responde pela dívida, se o inquilino não pagar.'],
                    ['Seguro-fiança', 'Uma seguradora cobre os aluguéis e encargos não pagos.'],
                    ['Cotas de fundo', 'Cessão fiduciária de cotas de fundo de investimento.'],
                ], [0.25, 0.75]],
                ['d', 'O contrato só pode ter uma modalidade de garantia. Exigir mais de uma no mesmo contrato é proibido por lei.'],
                ['h', '4. Como a locação termina'],
                ['l', [
                    'Contrato por prazo indeterminado: o inquilino pode sair avisando por escrito com 30 dias de antecedência (art. 6º).',
                    'Saída antes do fim do prazo: o inquilino paga a multa combinada, proporcional ao tempo que falta (art. 4º).',
                    'Falta de pagamento: o dono pode propor ação de despejo. O inquilino pode evitar o despejo pagando a dívida no prazo dado pela lei.',
                    'Durante o prazo do contrato, o dono não pode pedir o imóvel de volta sem motivo previsto em lei.',
                ]],
                ['h', '5. Reajuste do aluguel'],
                ['p', 'O aluguel é reajustado uma vez por ano, pelo índice previsto no contrato (por exemplo, IPCA ou IGP-M). Não é permitido vincular o aluguel ao salário mínimo ou a moeda estrangeira.'],
            ],
            perguntas: [
                ['Quantas modalidades de garantia um contrato de locação pode ter ao mesmo tempo?',
                    ['Apenas uma', 'Até duas', 'Quantas o dono quiser'], 0],
                ['A caução em dinheiro pode ser de, no máximo:',
                    ['1 mês de aluguel', '3 meses de aluguel', '6 meses de aluguel'], 1],
                ['O inquilino que sai antes do fim do prazo do contrato paga a multa:',
                    ['Sempre no valor total', 'Em dobro', 'Proporcional ao tempo que falta'], 2],
            ],
        },
        {
            n: 3, titulo: 'Registro de Imóveis',
            arquivo: 'c2-aula3-registro-de-imoveis', proxima: 'Responsabilidade Civil do Corretor',
            topicos: ['A matrícula', 'Registro x averbação', 'A certidão'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Vamos para a terceira aula.',
                    'Hoje você vai entender o Registro de Imóveis: o que é a matrícula, a diferença entre registro e averbação e por que pedir sempre a certidão atualizada.',
                ] },
                { tipo: 'destaque', titulo: 'A matrícula do imóvel',
                    rotulo: 'É como o RG do imóvel', grande: 'Matrícula', sub: 'Cada imóvel tem um número só seu',
                    itens: [
                        'Fica no cartório de Registro de Imóveis da região.',
                        'Conta a história do imóvel: quem foi dono e quem é hoje.',
                        'Mostra dívidas e restrições, como hipoteca e penhora.'],
                    falas: [
                        'Pense na matrícula como o {RG|érre gê} do imóvel. Cada imóvel tem um número só seu.',
                        'Ela fica no cartório de Registro de Imóveis da região onde o imóvel está.',
                        'A matrícula conta a história do imóvel: quem já foi dono e quem é o dono hoje.',
                        'E mostra também se existe alguma dívida ou restrição, como uma hipoteca ou uma penhora.',
                    ] },
                { tipo: 'comparar', titulo: 'Registro ou averbação?',
                    a: { nome: 'Registro', icone: 'file-check-2', itens: [
                        'Cria ou transfere direitos sobre o imóvel.',
                        'Exemplos: compra e venda, doação, hipoteca.'] },
                    b: { nome: 'Averbação', icone: 'file-pen-line', itens: [
                        'Anota uma mudança no imóvel ou no dono.',
                        'Exemplos: construção, casamento, quitação de dívida.'] },
                    falas: [
                        'Dentro da matrícula, existem dois tipos de anotação.',
                        'O registro cria ou transfere um direito. É o caso da compra e venda, da doação e da hipoteca.',
                        'Já a averbação anota uma mudança: uma construção no terreno, o casamento do dono ou a quitação de uma dívida.',
                    ] },
                { tipo: 'passos', titulo: 'Antes de qualquer negócio', itens: [
                    ['Peça a certidão da matrícula', 'Atualizada, emitida há poucos dias.'],
                    ['Confira o dono', 'Quem vende é quem está na matrícula?'],
                    ['Procure restrições', 'Hipoteca, penhora, usufruto ou indisponibilidade.'],
                    ['Compare com o imóvel real', 'A área e a construção batem com o que está escrito?'],
                ], falas: [
                    'Antes de qualquer negócio, siga quatro passos.',
                    'Peça a certidão atualizada da matrícula.',
                    'Confira se quem está vendendo é mesmo quem aparece como dono.',
                    'Procure restrições, como hipoteca, penhora ou usufruto.',
                    'E compare o que está escrito com o imóvel de verdade: a área e a construção precisam bater.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Matrícula', 'O documento que identifica o imóvel e conta a sua história.'],
                    ['Registro', 'Transfere ou cria direitos, como na compra e venda.'],
                    ['Averbação', 'Anota mudanças, como uma construção.'],
                    ['Certidão', 'Peça sempre a versão atualizada.'],
                ], falas: [
                    'Para resumir: a matrícula identifica o imóvel. O registro transfere direitos e a averbação anota mudanças.',
                    'E a certidão atualizada é o primeiro documento que você deve pedir.',
                    'Agora é com você: responda o exercício. O material de apoio está logo abaixo do vídeo. Na próxima aula: a responsabilidade civil do corretor. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. Para que serve o Registro de Imóveis'],
                ['p', 'O Registro de Imóveis é o cartório que guarda a situação jurídica de cada imóvel. A lei que organiza os registros públicos é a Lei 6.015/1973. É pelo registro que a propriedade passa de uma pessoa para outra (Código Civil, art. 1.245).'],
                ['h', '2. A matrícula'],
                ['p', 'Cada imóvel tem uma matrícula, com um número próprio, no cartório da região onde ele fica. Nela aparecem:'],
                ['l', [
                    'A descrição do imóvel: localização, área e confrontações.',
                    'Quem é o proprietário e como ele adquiriu o imóvel.',
                    'Os atos anteriores: vendas, doações, heranças.',
                    'Os ônus e restrições: hipoteca, alienação fiduciária, penhora, usufruto.',
                ]],
                ['h', '3. Registro e averbação'],
                ['t', ['', 'Registro', 'Averbação'], [
                    ['Para que serve', 'Cria ou transfere direitos', 'Anota mudanças'],
                    ['Exemplos', 'Compra e venda, doação, hipoteca', 'Construção, casamento, quitação'],
                    ['Na matrícula', 'Aparece como R-1, R-2...', 'Aparece como Av-1, Av-2...'],
                ], [0.22, 0.39, 0.39]],
                ['h', '4. A certidão da matrícula'],
                ['p', 'A certidão é a cópia oficial da matrícula, emitida pelo cartório. Antes de qualquer negócio:'],
                ['l', [
                    'Peça a certidão atualizada (emitida há poucos dias).',
                    'Confira se o vendedor é o proprietário que consta na matrícula.',
                    'Verifique se há ônus ou restrições.',
                    'Compare a descrição com o imóvel real: área construída não averbada é um problema comum.',
                ]],
                ['d', 'Contrato sem registro vale entre as partes, mas não transfere a propriedade. Oriente o cliente a registrar.'],
            ],
            perguntas: [
                ['O que é a matrícula de um imóvel?',
                    ['O carnê do IPTU', 'O documento do Registro de Imóveis que identifica o imóvel e conta a sua história', 'O contrato de compra e venda'], 1],
                ['Uma construção feita no terreno entra na matrícula por meio de:',
                    ['Averbação', 'Escritura de doação', 'Contrato de locação'], 0],
                ['Antes de um negócio, o corretor deve pedir:',
                    ['Uma certidão antiga da matrícula, que o dono já tenha', 'Apenas a conta de luz', 'A certidão atualizada da matrícula'], 2],
            ],
        },
        {
            n: 4, titulo: 'Responsabilidade Civil do Corretor',
            arquivo: 'c2-aula4-responsabilidade-civil-do-corretor', proxima: null,
            topicos: ['O dever de informar', 'Quando o corretor responde', 'Como se proteger'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Chegamos à última aula do curso.',
                    'Hoje o assunto é a sua responsabilidade como corretor: o dever de informar, quando o corretor pode ter que indenizar e como se proteger no dia a dia.',
                ] },
                { tipo: 'destaque', titulo: 'O dever de informar',
                    rotulo: 'Código Civil, art. 723', grande: 'Informar', sub: 'Com diligência e prudência',
                    itens: [
                        'Contar ao cliente tudo o que souber sobre o negócio.',
                        'Avisar dos riscos e da segurança da transação.',
                        'Quem esconde ou omite pode responder por perdas e danos.'],
                    falas: [
                        'O Código Civil diz que o corretor deve trabalhar com diligência e prudência e informar o cliente.',
                        'Isso quer dizer contar tudo o que você souber sobre o andamento do negócio.',
                        'E avisar dos riscos e de tudo o que possa afetar a segurança da transação.',
                        'Quem esconde ou omite uma informação importante pode ter que pagar perdas e danos.',
                    ] },
                { tipo: 'cartoes', titulo: 'Quando o corretor responde', itens: [
                    ['eye-off', 'Omitir um problema', 'Saber de uma dívida ou de um defeito e não avisar o cliente.'],
                    ['megaphone', 'Anunciar o que não existe', 'Prometer área, vaga ou documento que o imóvel não tem.'],
                    ['file-x-2', 'Não conferir documentos', 'Fechar o negócio sem olhar a matrícula do imóvel.'],
                ], falas: [
                    'Veja três situações que costumam gerar indenização.',
                    'Omitir um problema: saber de uma dívida ou de um defeito e não avisar.',
                    'Anunciar o que não existe: prometer uma área, uma vaga ou um documento que o imóvel não tem.',
                    'E não conferir os documentos, fechando o negócio sem olhar a matrícula.',
                ] },
                { tipo: 'passos', titulo: 'Como se proteger', itens: [
                    ['Confira os documentos', 'Matrícula atualizada e certidões.'],
                    ['Registre por escrito', 'O que foi informado e o que foi combinado.'],
                    ['Anuncie só o que é verdade', 'E com autorização do dono.'],
                    ['Na dúvida, peça ajuda', 'Indique um advogado ou consulte o CRECI.'],
                ], falas: [
                    'A boa notícia é que se proteger é simples.',
                    'Confira sempre os documentos.',
                    'Registre por escrito o que você informou e o que foi combinado.',
                    'Anuncie só o que é verdade e com autorização do dono.',
                    'E, na dúvida, peça ajuda: indique um advogado ou consulte o seu {CRECI|créci}.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Dever de informar', 'O corretor conta ao cliente tudo o que sabe do negócio.'],
                    ['Responsabilidade', 'Omitir, enganar ou não conferir pode gerar indenização.'],
                    ['Proteção', 'Documentos conferidos e tudo por escrito.'],
                ], falas: [
                    'Para resumir: informar é um dever do corretor. Omitir, enganar ou deixar de conferir pode gerar indenização.',
                    'E a sua melhor proteção é conferir os documentos e registrar tudo por escrito.',
                    'Responda o exercício desta aula e consulte o material de apoio, logo abaixo do vídeo. Esta foi a última aula do curso. Parabéns por chegar até aqui!',
                ] },
            ],
            pdf: [
                ['h', '1. O contrato de corretagem'],
                ['p', 'Pelo contrato de corretagem, o corretor se obriga a aproximar as partes para que elas fechem um negócio (Código Civil, arts. 722 a 729). A comissão é devida quando o corretor alcança o resultado previsto, mesmo que o negócio não se conclua por arrependimento das partes (art. 725).'],
                ['h', '2. O dever de informar'],
                ['d', 'O corretor deve executar a mediação com diligência e prudência e prestar ao cliente todas as informações sobre o andamento do negócio, a segurança, os riscos e tudo o que possa influir no resultado (art. 723).'],
                ['p', 'Quem descumpre esse dever pode responder por perdas e danos. Na relação com o consumidor, também se aplica o Código de Defesa do Consumidor.'],
                ['h', '3. Situações que geram responsabilidade'],
                ['t', ['Situação', 'Exemplo'], [
                    ['Omitir um problema', 'Não avisar de uma penhora que aparece na matrícula.'],
                    ['Informação falsa', 'Anunciar área ou vaga de garagem que o imóvel não tem.'],
                    ['Falta de cuidado', 'Fechar o negócio sem pedir a matrícula atualizada.'],
                    ['Anúncio sem autorização', 'Divulgar imóvel sem autorização escrita do dono.'],
                ], [0.32, 0.68]],
                ['h', '4. Como se proteger'],
                ['l', [
                    'Peça a matrícula atualizada e as certidões antes de apresentar a proposta.',
                    'Registre por escrito (e-mail ou mensagem) as informações passadas ao cliente.',
                    'Tenha autorização de venda ou de locação por escrito.',
                    'Anuncie apenas o que consta nos documentos do imóvel.',
                    'Não dê parecer jurídico: em caso de dúvida, indique um advogado.',
                ]],
                ['h', '5. Além da indenização'],
                ['p', 'A mesma conduta pode ter consequências em três campos: civil (indenização), ético-disciplinar (processo no CRECI, com as penalidades da Lei 6.530/1978) e, em casos graves, criminal.'],
            ],
            perguntas: [
                ['Segundo o Código Civil, o corretor deve prestar ao cliente:',
                    ['Somente as informações que ajudem a fechar o negócio', 'Todas as informações sobre o negócio, inclusive os riscos', 'Apenas o valor da comissão'], 1],
                ['Qual destas situações pode gerar dever de indenizar?',
                    ['Pedir a matrícula atualizada', 'Registrar por escrito o que foi combinado', 'Saber de uma penhora no imóvel e não avisar o comprador'], 2],
                ['Uma boa forma de o corretor se proteger é:',
                    ['Conferir os documentos e registrar tudo por escrito', 'Evitar falar dos problemas do imóvel', 'Anunciar o imóvel antes de falar com o dono'], 0],
            ],
        },
    ],
};
