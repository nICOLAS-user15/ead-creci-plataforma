// Parte prática dos PDFs de apoio das aulas em dados, no mesmo padrão das Aulas 1 e 2 de Matemática Financeira.
// Para cada aula ("c2-1" = curso c2, aula 1):
//   caso:      [situação do dia a dia, [o que fazer, passo a passo]]   -> seção "Na prática"
//   resolvido: [enunciado, [resolução, linha a linha]]                 -> seção "Exercício resolvido"
// O exercício resolvido é diferente das perguntas do exercício da aula, para não entregar as respostas.
// montar-pdf.js junta isto ao conteúdo da aula, com o resumo (tirado da última cena do vídeo) e o fecho.
'use strict';

module.exports = {
    // ---------- c1: Matemática Financeira e HP12C ----------
    'c1-3': {
        caso: ['Na visita, o cliente pergunta quanto renderiam os R$ 20.000,00 que ele tem guardados, se esperasse dois anos para comprar o imóvel. Com a HP12C, você responde em menos de um minuto.', [
            'Limpe a memória: f  CLX.',
            'Informe o que sai do bolso dele hoje, com sinal negativo: 20000  CHS  PV.',
            'Informe a taxa e o prazo na mesma unidade (meses): 0,8  i  e  24  n.',
            'Peça o valor futuro: FV.',
        ]],
        resolvido: ['Quanto terá o cliente que aplicar R$ 20.000,00 a 0,8% ao mês, por 24 meses, com juros compostos?', [
            'Teclas: f CLX, 20000 CHS PV, 0,8 i, 24 n, FV.',
            'O visor mostra 24.214,90.',
            'Resposta: R$ 24.214,90. Os juros do período são de R$ 4.214,90.',
            'Para a conta inversa (a parcela de um empréstimo de R$ 50.000,00 a 1% ao mês, em 24 meses), use: f CLX, 50000 PV, 1 i, 24 n, PMT. O visor mostra -2.353,67: a parcela é de R$ 2.353,67, com sinal negativo porque sai do bolso.',
        ]],
    },
    'c1-4': {
        caso: ['Um casal com renda apertada hoje, mas com expectativa de aumento, está em dúvida entre SAC e PRICE. Você mostra as duas simulações lado a lado.', [
            'Compare a primeira parcela de cada sistema com 30% da renda atual.',
            'Mostre o total de juros pago em cada um até o fim.',
            'Explique que no SAC a parcela cai com o tempo e na PRICE fica igual.',
            'Lembre que, nos dois, pagar parcelas extras reduz os juros.',
        ]],
        resolvido: ['Um financiamento de R$ 100.000,00, em 100 meses, a 1% ao mês. Qual é a primeira e a última parcela no SAC, a parcela da PRICE e o total de juros de cada um?', [
            'SAC: amortização = 100.000 ÷ 100 = R$ 1.000,00 por mês.',
            'SAC, 1ª parcela: 1.000 + 1% de 100.000 = R$ 2.000,00. Última: 1.000 + 1% de 1.000 = R$ 1.010,00.',
            'PRICE (HP12C: 100000 PV, 1 i, 100 n, PMT): R$ 1.586,57 todos os meses.',
            'Total de juros: SAC R$ 50.500,00; PRICE R$ 58.657,43. A diferença é de R$ 8.157,43 a favor do SAC.',
        ]],
    },
    // ---------- c2: Direito Imobiliário Aplicado ----------
    'c2-1': {
        caso: ['Seu cliente quer comprar um apartamento à vista. O vendedor é casado e diz que "a esposa não precisa assinar, porque o imóvel é só dele".', [
            'Peça a certidão atualizada da matrícula: veja em nome de quem está o imóvel e se há ônus.',
            'Peça a certidão de casamento do vendedor, para saber o regime de bens.',
            'Explique que, em regra, a venda de imóvel por pessoa casada precisa da autorização do cônjuge (Código Civil, art. 1.647), salvo no regime de separação absoluta de bens.',
            'Na dúvida, oriente as partes a consultar o tabelião antes de assinar.',
        ]],
        resolvido: ['O comprador pagou R$ 20.000,00 de sinal. Depois, foi o vendedor quem desistiu do negócio, sem motivo previsto no contrato. Quanto o comprador deve receber?', [
            'Quem recebeu o sinal e desistiu deve devolvê-lo mais o equivalente (Código Civil, art. 418).',
            'Devolução: R$ 20.000,00 + R$ 20.000,00 = R$ 40.000,00, com atualização monetária e juros.',
            'Por isso, o contrato deve dizer com clareza o que acontece em caso de desistência de cada lado.',
        ]],
    },
    'c2-2': {
        caso: ['Um inquilino liga dizendo que foi transferido de cidade e precisa sair do apartamento no meio do contrato.', [
            'Leia a cláusula de multa por saída antecipada do contrato.',
            'Verifique se a transferência foi feita pelo empregador: nesse caso, a lei dispensa a multa se ele avisar por escrito com 30 dias de antecedência (Lei 8.245/91, art. 4º, parágrafo único).',
            'Se não houver dispensa, calcule a multa proporcional ao tempo que falta.',
            'Combine a data da vistoria de saída e a entrega das chaves.',
        ]],
        resolvido: ['Contrato de 30 meses, aluguel de R$ 2.000,00 e multa de 3 aluguéis (R$ 6.000,00) por saída antecipada. O inquilino sai depois de 18 meses, sem caso de dispensa. Quanto paga de multa?', [
            'Faltam 30 – 18 = 12 meses para o fim do contrato.',
            'A multa é proporcional ao tempo que falta: 6.000 × 12 ÷ 30.',
            'Resposta: R$ 2.400,00.',
        ]],
    },
    'c2-3': {
        caso: ['Ao ler a certidão da matrícula de um imóvel que você vai vender, aparece o registro de uma hipoteca em favor de um banco.', [
            'Não esconda a informação: avise o comprador.',
            'Pergunte ao vendedor se a dívida já foi paga. Se foi, falta só a averbação do cancelamento.',
            'Se não foi, combine como a dívida será quitada antes ou na assinatura da escritura.',
            'Peça uma nova certidão depois do cancelamento, para confirmar.',
        ]],
        resolvido: ['Classifique cada ato como registro ou averbação: (a) a compra e venda do imóvel; (b) a mudança do nome da rua; (c) a construção de uma casa no terreno; (d) a hipoteca dada a um banco.', [
            '(a) Registro: transfere a propriedade.',
            '(b) Averbação: só atualiza um dado do imóvel.',
            '(c) Averbação: a construção altera a descrição do imóvel.',
            '(d) Registro: cria um direito (garantia) sobre o imóvel.',
            'Regra prática: registro cria, transfere ou extingue direitos; averbação altera ou atualiza informações.',
        ]],
    },
    'c2-4': {
        caso: ['Durante a captação, o vendedor comenta, "de passagem", que há uma ação na Justiça cobrando dívidas dele.', [
            'Anote a informação e peça as certidões de distribuição de ações do vendedor.',
            'Avalie, com a ajuda de um advogado, se a ação pode atingir o imóvel.',
            'Informe o comprador por escrito, antes da proposta.',
            'Guarde a cópia do que foi entregue e da ciência do comprador.',
        ]],
        resolvido: ['O corretor sabia que o imóvel tinha infiltração grave, mas não contou ao comprador, que descobriu depois da compra. O corretor tem responsabilidade?', [
            'Sim. O Código Civil obriga o corretor a prestar ao cliente todas as informações sobre o andamento do negócio e sobre os riscos (art. 723).',
            'Ao esconder um problema que conhecia, ele pode responder por perdas e danos.',
            'Também pode responder no CRECI, por infração ao Código de Ética.',
            'O caminho certo teria sido informar o comprador por escrito antes da proposta.',
        ]],
    },
    // ---------- c3: Fotografia de Imóveis com Smartphone ----------
    'c3-1': {
        caso: ['Você chega para fotografar um apartamento de dois quartos e tem 20 minutos antes de o proprietário sair.', [
            'Faça uma volta rápida pelo imóvel e escolha os 3 melhores ângulos de cada cômodo.',
            'Arrume primeiro a sala e a cozinha, que costumam abrir o anúncio.',
            'Limpe a lente e ligue a grade da câmera.',
            'Fotografe com o celular deitado, na altura do peito, a partir de um canto do cômodo.',
        ]],
        resolvido: ['Uma foto da sala ficou com a janela bem no centro, o celular inclinado e o chão ocupando metade da imagem. O que corrigir?', [
            'Endireite o celular: as paredes e portas devem ficar em pé, sem inclinar.',
            'Suba o celular para a altura do peito: assim o chão ocupa menos espaço.',
            'Desloque o enquadramento para a janela ficar sobre uma das linhas da grade (regra dos terços).',
            'Fotografe de um canto da sala, para mostrar mais do ambiente.',
        ]],
    },
    'c3-2': {
        caso: ['O cliente só pode receber você às 18 h, e a sala tem uma janela grande voltada para o oeste.', [
            'Se puder, remarque para a manhã ou para o meio da tarde, com luz mais suave.',
            'Se não puder, acenda todas as luzes da casa e abra as cortinas.',
            'Fotografe de costas ou de lado para a janela, nunca de frente.',
            'Toque nas partes escuras da tela para ajustar a exposição antes de fotografar.',
        ]],
        resolvido: ['Você fotografou a cozinha de frente para a janela e a foto ficou com a janela "estourada" (branca) e o resto escuro. Como refazer?', [
            'Mude de posição: fique de costas ou de lado para a janela.',
            'Abra a cortina toda, para a luz entrar de forma uniforme.',
            'Acenda as luzes da cozinha para clarear os cantos.',
            'Na tela, toque na parte mais escura e ajuste a exposição. Não use o flash.',
        ]],
    },
    'c3-3': {
        caso: ['Você tem 25 fotos de um imóvel e precisa publicar o anúncio ainda hoje.', [
            'Escolha de 10 a 15 fotos, sem repetir o mesmo ângulo.',
            'Aplique os mesmos ajustes em todas: endireitar, clarear, contraste e cor.',
            'Confira se nada foi apagado ou escondido do imóvel.',
            'Ordene: a melhor foto primeiro (fachada ou sala), depois a sequência de uma visita.',
        ]],
        resolvido: ['Qual destas edições é permitida? (a) clarear uma foto escura; (b) apagar uma mancha de infiltração na parede; (c) trocar o céu nublado por um céu azul que esconde um prédio vizinho; (d) endireitar a foto.', [
            '(a) Permitida: só melhora a visualização.',
            '(b) Não permitida: esconde um defeito do imóvel.',
            '(c) Não permitida: muda o entorno e engana o cliente.',
            '(d) Permitida: corrige a posição da foto.',
            'Regra: a edição pode melhorar a foto, mas não pode mudar o imóvel nem o que está em volta dele.',
        ]],
    },
    // ---------- c4: Marketing Digital Imobiliário ----------
    'c4-1': {
        caso: ['Na segunda-feira, você tem 15 contatos novos de anúncios e 6 pessoas que visitaram imóveis na semana anterior.', [
            'Separe os contatos por etapa: meio do funil (os 15) e fundo (os 6).',
            'Responda primeiro os contatos novos, de preferência na primeira hora.',
            'Para quem visitou, retome a conversa: o que gostou, o que faltou, se quer fazer proposta.',
            'Anote numa planilha simples a etapa de cada pessoa e o próximo passo.',
        ]],
        resolvido: ['Em um mês, 400 pessoas clicaram no anúncio, 40 mandaram mensagem, 10 visitaram e 2 compraram. Em qual etapa você mais perde gente?', [
            'Do clique para a mensagem: 40 de 400 = 10%.',
            'Da mensagem para a visita: 10 de 40 = 25%.',
            'Da visita para a compra: 2 de 10 = 20%.',
            'A maior perda está no topo, do clique para a mensagem: vale revisar o anúncio e facilitar o contato.',
        ]],
    },
    'c4-2': {
        caso: ['Você quer começar a publicar no Instagram, mas tem pouco tempo durante a semana.', [
            'Reserve uma hora por semana para planejar e gravar o conteúdo.',
            'Escolha três dias fixos: por exemplo, segunda, quarta e sexta.',
            'Alterne: um imóvel (vídeo curto), uma dica (carrossel) e bastidores (stories).',
            'Responda os comentários e as mensagens no mesmo dia.',
        ]],
        resolvido: ['Monte uma semana de publicações para um corretor que trabalha com apartamentos na zona sul.', [
            'Segunda: vídeo curto de um minuto mostrando um apartamento (com autorização do proprietário).',
            'Quarta: carrossel com "5 documentos para separar antes de comprar".',
            'Sexta: carrossel sobre o bairro: comércio, escolas e transporte.',
            'Todos os dias: stories com a rotina de visitas e respostas a dúvidas.',
            'Em todas as publicações: nome e número do CRECI.',
        ]],
    },
    'c4-3': {
        caso: ['O proprietário de uma casa pede que você "impulsione" o anúncio dela nas redes sociais.', [
            'Confirme que a autorização de venda está assinada.',
            'Combine por escrito quem paga o anúncio e o valor máximo.',
            'Escolha o público pela região e pela faixa de idade de quem compra esse tipo de imóvel.',
            'Rode por poucos dias, acompanhe e mostre o resultado ao proprietário.',
        ]],
        resolvido: ['Você tem R$ 210,00 para anunciar um apartamento por uma semana. Como dividir?', [
            'Orçamento diário: 210 ÷ 7 = R$ 30,00 por dia.',
            'Nos três primeiros dias, teste duas imagens diferentes, com R$ 15,00 por dia em cada.',
            'No quarto dia, compare as mensagens recebidas e deixe só a imagem que trouxe mais contatos.',
            'Nos dias restantes, os R$ 30,00 diários vão para o anúncio vencedor.',
        ]],
    },
    'c4-4': {
        caso: ['No fim do mês, você quer saber se os anúncios estão valendo a pena.', [
            'Some o valor gasto em anúncios no mês.',
            'Conte os leads, as visitas e as vendas que vieram deles.',
            'Calcule o custo por lead e a conversão de cada etapa.',
            'Compare com o mês anterior e escolha uma única coisa para mudar.',
        ]],
        resolvido: ['Dois anúncios custaram R$ 200,00 cada. O anúncio A trouxe 10 leads e o B, 25 leads. Qual teve o menor custo por lead?', [
            'Anúncio A: 200 ÷ 10 = R$ 20,00 por lead.',
            'Anúncio B: 200 ÷ 25 = R$ 8,00 por lead.',
            'O anúncio B foi mais eficiente: cada contato custou menos da metade.',
            'Antes de desligar o A, confira também quantos leads de cada um viraram visita.',
        ]],
    },
    // ---------- c5: Documentação de Loteamentos ----------
    'c5-1': {
        caso: ['Um loteador procura você para vender os lotes de um empreendimento novo e diz que "o registro sai no mês que vem".', [
            'Peça o número do registro do loteamento no Registro de Imóveis.',
            'Se ainda não houver registro, não anuncie nem aceite reservas com pagamento.',
            'Peça também o projeto aprovado pela prefeitura.',
            'Explique ao loteador que vender lote de loteamento não registrado é crime (Lei 6.766/79, art. 50).',
        ]],
        resolvido: ['Um terreno de 10.000 m² será dividido em lotes, aproveitando as ruas que já existem em volta, sem abrir nenhuma rua nova. É loteamento ou desmembramento?', [
            'Não serão abertas nem prolongadas ruas.',
            'As ruas que já existem serão aproveitadas.',
            'Resposta: desmembramento (Lei 6.766/79, art. 2º, § 2º).',
            'Os lotes continuam tendo de respeitar a área mínima e as regras do município.',
        ]],
    },
    'c5-2': {
        caso: ['Um comprador se interessa por um lote que faz divisa com um córrego.', [
            'Peça ao loteador as licenças ambientais e a planta do loteamento.',
            'Veja se parte do lote está na faixa de preservação ao longo do córrego.',
            'Informe ao comprador, por escrito, a área que não pode ser construída.',
            'Oriente o comprador a confirmar as restrições na prefeitura.',
        ]],
        resolvido: ['Coloque em ordem as licenças de um loteamento: Licença de Operação, Licença Prévia e Licença de Instalação. O que cada uma autoriza?', [
            '1º Licença Prévia: aprova o local e a concepção do projeto.',
            '2º Licença de Instalação: autoriza o início das obras.',
            '3º Licença de Operação: confirma que as exigências foram cumpridas.',
            'Cada licença tem prazo de validade e condições que devem ser cumpridas.',
        ]],
    },
    'c5-3': {
        caso: ['Antes de começar a vender os lotes, você confere a documentação do loteamento.', [
            'Peça a certidão da matrícula de origem, com o registro do loteamento.',
            'Peça a matrícula individual de alguns lotes, para conferir.',
            'Leia o contrato padrão que será assinado com os compradores.',
            'Anote o cartório e o número do registro, para informar nos anúncios e aos clientes.',
        ]],
        resolvido: ['A prefeitura aprovou o loteamento em 10 de março. Até quando o loteador pode levá-lo ao Registro de Imóveis?', [
            'O prazo é de 180 dias, contados da aprovação (Lei 6.766/79, art. 18).',
            'Contando 180 dias a partir de 10 de março, o prazo termina no início de setembro (6 de setembro, em um ano comum).',
            'Depois disso, a aprovação perde a validade e o processo precisa recomeçar.',
        ]],
    },
    // ---------- c8: Ética Profissional e a Lei 6.530/78 ----------
    'c8-1': {
        caso: ['Um amigo que "entende de imóveis", mas não tem inscrição no CRECI, quer dividir com você a comissão de uma venda que ele intermediou sozinho.', [
            'Explique que a intermediação imobiliária é atividade do corretor inscrito no CRECI.',
            'Não empreste o seu nome nem o seu número de inscrição para cobrir o trabalho de outra pessoa.',
            'Se ele quiser trabalhar na área, oriente sobre o curso técnico e a inscrição.',
        ]],
        resolvido: ['Quais destes podem anunciar imóveis de terceiros como corretores? (a) Técnico em Transações Imobiliárias inscrito no CRECI; (b) um estudante do curso técnico; (c) uma imobiliária inscrita no CRECI.', [
            '(a) Sim: tem a formação e a inscrição.',
            '(b) Não: ainda não tem o título nem a inscrição.',
            '(c) Sim: a pessoa jurídica também se inscreve no CRECI.',
            'Em todos os anúncios deve constar o número de inscrição.',
        ]],
    },
    'c8-2': {
        caso: ['Um colega oferece um imóvel a um cliente seu e, depois, você descobre que o mesmo imóvel está na sua carteira, com autorização exclusiva.', [
            'Converse primeiro com o colega, com respeito.',
            'Mostre a autorização exclusiva assinada pelo proprietário.',
            'Proponha uma parceria, se for do interesse do cliente e do proprietário.',
            'Se não houver acordo, procure a orientação do CRECI.',
        ]],
        resolvido: ['Um cliente entrega a você R$ 5.000,00 de sinal para repassar ao vendedor. O vendedor demora a assinar o recibo. O que fazer com o dinheiro?', [
            'O dinheiro pertence ao cliente até ser entregue ao vendedor: não pode ser usado nem retido pelo corretor.',
            'Dê recibo ao cliente pelo valor recebido.',
            'Repasse ao vendedor contra recibo, ou devolva ao cliente se o negócio não se concretizar.',
            'Preste contas por escrito às duas partes.',
        ]],
    },
    'c8-3': {
        caso: ['Você recebe do CRECI uma notificação sobre um anúncio publicado sem o seu número de inscrição.', [
            'Leia com atenção o que está sendo apurado e o prazo de resposta.',
            'Corrija o anúncio imediatamente.',
            'Apresente a sua defesa por escrito, dentro do prazo, com as provas que tiver.',
            'Guarde cópia de tudo o que enviar.',
        ]],
        resolvido: ['Coloque as sanções em ordem, da mais leve à mais grave: multa, advertência verbal, cancelamento da inscrição, censura e suspensão.', [
            '1º Advertência verbal.',
            '2º Censura.',
            '3º Multa.',
            '4º Suspensão da inscrição, por até 90 dias.',
            '5º Cancelamento da inscrição.',
            'A ordem é a do art. 21 da Lei 6.530/78.',
        ]],
    },
    // ---------- c9: Financiamento Imobiliário e Crédito ----------
    'c9-1': {
        caso: ['Um cliente quer comprar um apartamento de R$ 1,8 milhão e usar o FGTS.', [
            'Verifique o limite de valor do imóvel no SFH em vigor, no site do banco.',
            'Se o imóvel estiver acima do limite, o financiamento será pelo SFI, em regra sem uso do FGTS.',
            'Explique a alienação fiduciária: ele mora no imóvel, mas a propriedade fica com o banco até quitar.',
            'Peça simulações em SAC e em PRICE, para comparar.',
        ]],
        resolvido: ['Financiamento de R$ 200.000,00 em 240 meses, a 0,8% ao mês. Quanto é a amortização mensal e a primeira parcela no SAC? E a parcela da PRICE?', [
            'SAC, amortização: 200.000 ÷ 240 = R$ 833,33 por mês.',
            'SAC, juros do 1º mês: 0,8% de 200.000 = R$ 1.600,00. 1ª parcela: 833,33 + 1.600,00 = R$ 2.433,33.',
            'PRICE (HP12C: 200000 PV, 0,8 i, 240 n, PMT): R$ 1.877,34 todos os meses.',
            'Valores sem seguros e sem correção monetária.',
        ]],
    },
    'c9-2': {
        caso: ['Um casal quer usar o FGTS dos dois na entrada do primeiro apartamento.', [
            'Confira se cada um tem pelo menos três anos de trabalho com FGTS, somando os empregos.',
            'Confirme que nenhum dos dois tem financiamento ativo no SFH nem imóvel residencial na cidade.',
            'Peça os extratos do FGTS de cada um.',
            'Confirme que o imóvel é residencial, urbano e será a moradia do casal.',
        ]],
        resolvido: ['Ana tem 4 anos de FGTS e mora de aluguel. Ela é dona de uma casa em outra cidade, onde não mora nem trabalha. Pode usar o FGTS para comprar um apartamento na cidade onde mora?', [
            'Tempo de FGTS: 4 anos, acima do mínimo de 3.',
            'O impedimento é ter imóvel residencial na cidade onde mora ou trabalha. A casa dela fica em outra cidade.',
            'Resposta: em regra, sim, desde que cumpra as demais condições (sem financiamento ativo no SFH e imóvel dentro das regras).',
            'Confirme sempre as regras em vigor com o banco.',
        ]],
    },
    'c9-3': {
        caso: ['Uma cliente tem renda de R$ 6.000,00 e quer uma parcela de R$ 2.900,00. Ela tem também o financiamento de um carro.', [
            'Calcule 30% da renda: R$ 1.800,00. A parcela desejada passa disso.',
            'Pergunte se ela pode compor renda com outra pessoa que vá morar no imóvel.',
            'Explique que a parcela do carro reduz o valor que o banco aprova.',
            'Simule imóveis mais baratos ou uma entrada maior.',
        ]],
        resolvido: ['Bruno ganha R$ 6.000,00 e Carla, R$ 4.500,00. Compondo a renda, eles conseguem uma parcela de R$ 2.900,00, pela regra dos 30%?', [
            'Renda somada: 6.000 + 4.500 = R$ 10.500,00.',
            'Limite da parcela: 30% de 10.500 = R$ 3.150,00.',
            'Resposta: sim, R$ 2.900,00 cabe no limite (se não houver outras dívidas que reduzam a margem).',
        ]],
    },
    'c9-4': {
        caso: ['O cliente aprovou a simulação e pergunta quanto vai precisar ter em dinheiro no dia da compra.', [
            'Some a entrada.',
            'Some o ITBI, conforme a alíquota do município.',
            'Some as custas de registro e a tarifa de avaliação do banco.',
            'Deixe claro que os seguros vêm junto com as parcelas.',
        ]],
        resolvido: ['Imóvel de R$ 400.000,00, com 20% de entrada, financiado em 360 meses a 0,9% ao mês pela PRICE. Qual é o valor financiado, a parcela e a renda mínima pela regra dos 30%?', [
            'Entrada: 20% de 400.000 = R$ 80.000,00. Valor financiado: R$ 320.000,00.',
            'Parcela (HP12C: 320000 PV, 0,9 i, 360 n, PMT): R$ 2.999,17.',
            'Renda mínima: 2.999,17 ÷ 0,30 = cerca de R$ 9.997,00.',
            'Além da entrada, separe o ITBI e o registro. Com ITBI de 3% (alíquota de exemplo), seriam mais R$ 12.000,00.',
        ]],
    },
    // ---------- c10: Técnicas de Negociação e Atendimento ----------
    'c10-1': {
        caso: ['Uma cliente chega dizendo: "quero um apartamento de três quartos, perto do metrô".', [
            'Antes de mostrar imóveis, pergunte o motivo da mudança.',
            'Pergunte o orçamento e a forma de pagamento.',
            'Pergunte o prazo e quem vai morar no imóvel.',
            'Repita o que entendeu e só então selecione dois ou três imóveis.',
        ]],
        resolvido: ['Transforme estas perguntas fechadas em perguntas abertas: (a) "Você quer garagem?"; (b) "O bairro é importante?"; (c) "Tem pressa?".', [
            '(a) "Como vocês usam o carro no dia a dia?"',
            '(b) "O que vocês procuram no bairro onde vão morar?"',
            '(c) "Para quando vocês precisam estar no imóvel novo, e por quê?"',
            'As perguntas abertas fazem o cliente contar detalhes que ajudam a escolher o imóvel certo.',
        ]],
    },
    'c10-2': {
        caso: ['Depois da visita, o cliente diz: "gostei, mas acho que está acima do meu orçamento".', [
            'Agradeça a sinceridade e reconheça a preocupação.',
            'Pergunte qual é o valor confortável para ele e como pretende pagar.',
            'Mostre as condições: entrada, financiamento e parcela simulada.',
            'Se mesmo assim não couber, apresente outra opção mais adequada.',
        ]],
        resolvido: ['O cliente diz: "o apartamento é escuro". Responda usando os quatro passos.', [
            'Ouvir: deixe o cliente terminar de explicar o que o incomodou.',
            'Reconhecer: "entendo, a luz natural faz diferença no dia a dia".',
            'Perguntar: "em quais cômodos a luz é mais importante para você?".',
            'Responder com fatos: mostre a orientação do sol, visite em outro horário ou apresente uma unidade em andar mais alto.',
        ]],
    },
    'c10-3': {
        caso: ['O cliente visitou o imóvel pela segunda vez, trouxe a família e perguntou o valor do condomínio e do IPTU.', [
            'Reconheça os sinais de compra.',
            'Pergunte com naturalidade: "vamos fazer uma proposta?".',
            'Preencha a proposta por escrito com ele, item a item.',
            'Combine o prazo de resposta e leve a proposta ao proprietário no mesmo dia.',
        ]],
        resolvido: ['Monte o roteiro de uma proposta de compra por R$ 380.000,00, com R$ 80.000,00 de entrada e o restante financiado.', [
            'Partes e imóvel: nome e CPF do comprador; endereço e matrícula do imóvel.',
            'Valor: R$ 380.000,00.',
            'Pagamento: R$ 80.000,00 de entrada (sinal e restante na escritura) e R$ 300.000,00 por financiamento bancário.',
            'Condição: o negócio depende da aprovação do crédito.',
            'Validade: por exemplo, 5 dias para o proprietário responder.',
        ]],
    },
    // ---------- c11: Administração de Locações ----------
    'c11-1': {
        caso: ['Um proprietário quer colocar o apartamento para alugar com você e pede um valor acima do mercado.', [
            'Mostre de três a cinco aluguéis de imóveis parecidos na região.',
            'Explique que um preço alto deixa o imóvel vazio por mais tempo, com custo de condomínio e IPTU.',
            'Combine o valor e a sua taxa de administração por escrito.',
            'Agende a vistoria de entrada com fotos antes de anunciar.',
        ]],
        resolvido: ['Na vistoria de saída, você encontra: (a) pintura desbotada; (b) uma porta quebrada; (c) piso gasto no corredor; (d) um vidro trincado que não constava na entrada. O que o inquilino deve reparar?', [
            '(a) Não: desgaste natural do uso.',
            '(b) Sim: dano, não é uso normal.',
            '(c) Não: desgaste natural.',
            '(d) Sim: o laudo de entrada não registra o defeito.',
            'O laudo de entrada, com fotos, é o que permite separar o desgaste do dano.',
        ]],
    },
    'c11-2': {
        caso: ['O proprietário quer exigir fiador e também três meses de caução "para ficar mais seguro".', [
            'Explique que a lei proíbe exigir mais de uma garantia no mesmo contrato.',
            'Apresente as opções e ajude a escolher uma.',
            'Se a escolha for a caução em dinheiro, ela vai para a poupança.',
            'Registre a garantia escolhida no contrato.',
        ]],
        resolvido: ['A caução foi de R$ 4.500,00 (3 aluguéis de R$ 1.500,00) e rendeu R$ 300,00 na poupança. Na saída, há um dano comprovado de R$ 800,00. Quanto o inquilino recebe de volta?', [
            'Caução com rendimentos: 4.500 + 300 = R$ 4.800,00.',
            'Desconto do dano comprovado: 4.800 – 800 = R$ 4.000,00.',
            'Resposta: R$ 4.000,00, com a prestação de contas por escrito.',
        ]],
    },
    'c11-3': {
        caso: ['Faltam dois meses para o aniversário de um contrato de locação.', [
            'Confira no contrato qual é o índice de reajuste.',
            'Calcule o índice acumulado nos últimos 12 meses.',
            'Envie ao inquilino o aviso com o novo valor e a conta.',
            'Se o contrato for comercial, verifique também o prazo da ação renovatória.',
        ]],
        resolvido: ['O aluguel é de R$ 1.800,00 e o índice do contrato acumulou 4,5% em 12 meses. Qual é o novo aluguel?', [
            'Fator do reajuste: 1 + 4,5% = 1,045.',
            'Novo aluguel: 1.800 × 1,045 = R$ 1.881,00.',
            'O próximo reajuste só pode acontecer depois de mais 12 meses.',
        ]],
    },
    'c11-4': {
        caso: ['O inquilino atrasou o aluguel pela primeira vez, há cinco dias, e não responde às mensagens.', [
            'Ligue e mande mensagem, de forma respeitosa.',
            'Envie notificação por escrito com o valor atualizado e o prazo.',
            'Avise o fiador ou a seguradora, conforme a garantia.',
            'Se não houver acordo, oriente o proprietário a procurar um advogado.',
        ]],
        resolvido: ['O inquilino deve 2 aluguéis de R$ 2.000,00, e o contrato prevê multa de 10% por atraso. Na ação de despejo, quanto ele precisa pagar, no mínimo, para manter a locação?', [
            'Aluguéis em atraso: 2 × 2.000 = R$ 4.000,00.',
            'Multa de 10%: R$ 400,00.',
            'Subtotal: R$ 4.400,00.',
            'A esse valor somam-se os aluguéis que vencerem até o pagamento, os juros, a correção, as custas e os honorários do advogado (Lei 8.245/91, art. 62, II).',
        ]],
    },
    // ---------- c12: LGPD para o Mercado Imobiliário ----------
    'c12-1': {
        caso: ['A imobiliária quer usar a lista de clientes que alugaram imóveis para oferecer um seguro residencial de um parceiro.', [
            'Pergunte para que os dados foram coletados (a finalidade informada).',
            'Veja se essa nova finalidade combina com a original e se há base legal.',
            'Se não houver, peça o consentimento dos clientes antes de usar os dados.',
            'Informe com clareza quem é o parceiro e o que ele vai receber.',
        ]],
        resolvido: ['Classifique cada dado: (a) nome e CPF; (b) informação sobre uma doença do cliente; (c) e-mail; (d) religião.', [
            '(a) Dado pessoal.',
            '(b) Dado pessoal sensível (saúde).',
            '(c) Dado pessoal.',
            '(d) Dado pessoal sensível (convicção religiosa).',
            'Os dados sensíveis exigem cuidado redobrado e bases legais mais restritas (Lei 13.709/2018, art. 11).',
        ]],
    },
    'c12-2': {
        caso: ['Um cliente pede que a imobiliária apague todos os dados dele, mas ele tem um contrato de locação em andamento.', [
            'Agradeça e registre o pedido.',
            'Explique que os dados do contrato em andamento precisam ser mantidos.',
            'Apague os dados que não são necessários, como contatos de marketing.',
            'Responda por escrito, dizendo o que foi apagado e o que precisa ser guardado.',
        ]],
        resolvido: ['Um corretor perdeu o celular com fotos de documentos de clientes. O que fazer, na ordem?', [
            '1º Avisar imediatamente o responsável na imobiliária.',
            '2º Bloquear o aparelho e as contas remotamente, se possível.',
            '3º Listar quais clientes tinham documentos no celular.',
            '4º A imobiliária avalia o risco e, se houver risco relevante, comunica a ANPD e os clientes (Lei 13.709/2018, art. 48).',
            'Para evitar: não guarde documentos no celular depois de usar e use senha no aparelho.',
        ]],
    },
    // ---------- x1: Avaliação Imobiliária e PTAM (curso Exclusivo) ----------
    'x1-1': {
        caso: ['Uma família vai dividir a casa dos pais no inventário e pede a você um documento que mostre quanto o imóvel vale.', [
            'Explique que o documento adequado é o PTAM, e não uma simples carta com a sua opinião.',
            'Confirme que você cumpre os requisitos para assinar: inscrição ativa, formação e cadastro de avaliador.',
            'Combine a finalidade (partilha) e a data de referência do valor.',
            'Peça a matrícula atualizada e agende a vistoria.',
        ]],
        resolvido: ['Um cliente quer avaliar um sítio de 5 hectares. Qual parte da NBR 14.653 orienta esse trabalho, e qual parte vale junto com ela?', [
            'Sítio é imóvel rural: a parte específica é a Parte 3.',
            'A Parte 1 (procedimentos gerais) vale para toda avaliação, então é usada junto.',
            'A Parte 2 não se aplica: ela trata dos imóveis urbanos.',
            'Resposta: Parte 3, junto com a Parte 1.',
        ]],
    },
    'x1-2': {
        caso: ['O proprietário quer anunciar o apartamento por R$ 700.000,00 porque "o vizinho pediu isso". Você precisa mostrar o valor de mercado com dados.', [
            'Pesquise de 3 a 5 apartamentos parecidos, no mesmo bairro, e anote a fonte e a data.',
            'Calcule o valor do metro quadrado de cada um.',
            'Tire a média e multiplique pela área do apartamento dele.',
            'Mostre a conta ao proprietário: o número convence mais do que a opinião.',
        ]],
        resolvido: ['Três casas parecidas, no mesmo bairro: 120 m² por R$ 540.000,00; 150 m² por R$ 690.000,00; 130 m² por R$ 611.000,00. Quanto vale, pela média, uma casa de 140 m²?', [
            'Casa 1: 540.000 ÷ 120 = R$ 4.500,00 por m².',
            'Casa 2: 690.000 ÷ 150 = R$ 4.600,00 por m².',
            'Casa 3: 611.000 ÷ 130 = R$ 4.700,00 por m².',
            'Média: (4.500 + 4.600 + 4.700) ÷ 3 = R$ 4.600,00 por m².',
            'Resposta: 140 × 4.600 = R$ 644.000,00.',
        ]],
    },
    'x1-3': {
        caso: ['Você terminou a vistoria e a pesquisa e vai montar o parecer que será entregue como trabalho do curso.', [
            'Abra com a identificação: quem pediu e para qual finalidade.',
            'Descreva o imóvel, com as medidas, o estado de conservação e as fotos.',
            'Mostre o método e a tabela com os imóveis pesquisados.',
            'Feche com o valor, a data de referência, o seu nome, o número do CRECI e a assinatura.',
            'Salve em PDF e confira se o arquivo abre antes de enviar.',
        ]],
        resolvido: ['Um parecer diz apenas: "Após análise, o imóvel vale R$ 450.000,00." O que está faltando?', [
            'A identificação de quem pediu e a finalidade.',
            'A descrição do imóvel: endereço, matrícula, medidas e estado.',
            'O método usado e os imóveis pesquisados, com a conta.',
            'A data de referência do valor.',
            'O nome, o número do CRECI e a assinatura do corretor.',
            'Resposta: quase tudo. Só o valor, sem demonstração, não é um parecer técnico.',
        ]],
    },
};
