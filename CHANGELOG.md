# Histórico de versões

Cada versão tem uma marcação (tag) no GitHub, que permite abrir o projeto exatamente como estava naquele momento.

## v2.0 (em desenvolvimento)

Segunda versão, construída a partir do retorno da primeira reunião com o gestor.

### Protótipo
- Ícone próprio da plataforma (`prototipo/icone.svg`), usado como favicon e marca.
- Meu Perfil, Notificações, Ajuda e Validar certificado assumidos como funcionalidades do protótipo, mesmo não constando nos requisitos originais.

- Regras ajustadas às respostas do gestor na primeira reunião:
  - a próxima aula abre logo após o exercício da anterior (antes: 24 h depois);
  - 3 tentativas por exercício, valendo a maior nota (antes: 1 tentativa);
  - lembrete após 48 h sem fazer o exercício; sem exercício 24 h depois do lembrete, o aluno reassiste a aula (proposta do Nicolas, a validar com o gestor);
  - nota da prova presencial em porcentagem, mínimo 60% (antes: 0 a 10, mínimo 6,0);
  - só o Administrador Master analisa PTAM; o Administrador Regional fica com relatórios e cursos da sua Regional.
- Manual do Aluno atualizado com as regras novas.
- Perfis reorganizados conforme `docs/perfis-e-entidades.md` (01/12/2026):
  - permissões reunidas em um arquivo só (`prototipo/js/permissoes.js`), em vez de espalhadas pelas telas;
  - o Administrador Regional cria cursos da sua Regional e importa as notas presenciais; no catálogo, vê só os cursos da sua Regional;
  - o Administrador Master cria só cursos nacionais, e o relatório dele mostra só os cursos nacionais;
  - a validação de certificado saiu do menu dos administradores e fica só em Meus Certificados, do corretor;
  - o login confere o e-mail: só entra quem está cadastrado para o perfil e a Regional escolhidos (antes, qualquer e-mail entrava);
  - tela Usuários do Master, para adicionar, alterar e remover administradores;
  - curso Exclusivo com turmas: cada turma tem datas e vagas; o aluno escolhe a turma na inscrição e, reprovado, pode entrar em outra turma;
  - catálogo do Master em pastas: Nacional e uma por Regional;
  - cursos podem ser editados, encerrados, reabertos e excluídos por quem os gerencia. Curso com alunos não é excluído, só encerrado; as vagas não ficam abaixo dos inscritos; aula já feita por alunos não é apagada;
  - pedido de alteração: quando o Master cria, edita, encerra, reabre ou exclui curso de uma Regional, a mudança vira um pedido; o Regional aceita ou recusa (com motivo) na tela Pedidos, e o Master é avisado. Um pedido pendente por curso;
  - notificações com Regional: aviso de uma Regional não aparece para administradores de outra;
  - prova presencial de ponta a ponta: o Administrador Regional agenda data, horário e local por turma (o aluno não escolhe mais a data), lança as notas dos habilitados (uma a uma ou por planilha) e corrige com motivo registrado; a nota aprova ou reprova na hora; a tela "Notas presenciais" virou "Prova presencial";
  - relatórios enviados: o Administrador Regional envia ao Master uma fotografia do relatório da sua Regional (com observação); o Master lê os recebidos numa aba própria e gera ao vivo só os cursos nacionais; o relatório mostra a nota da prova presencial;
  - contas de exemplo de corretor e Administrador Regional nas 27 Regionais.
- Conteúdo de verdade nas aulas (L-11 e L-16): quem cria ou edita o curso envia o vídeo de cada aula (MP4 ou WebM, até 2 GB) e, se quiser, um PDF de apoio (até 20 MB) e um texto de apoio. O corretor assiste ao vídeo na tela da aula, e a aula conta como assistida quando o vídeo termina. Aula sem vídeo continua com o vídeo simulado. No protótipo, os arquivos ficam só no navegador enquanto a página estiver aberta. Os limites de tamanho são proposta e ainda serão validados.

- Matrículas por corretor (02/12/2026): cada corretor tem as suas matrículas, com progresso, nota da prova, PTAM e certificado. Antes havia um progresso único, usado por qualquer corretor que entrasse.
  - Meus Cursos, Meus Certificados e notificações mostram só o que é do corretor que entrou;
  - Prova presencial, fila de PTAM e relatórios leem da mesma lista de matrículas. Os alunos das turmas de exemplo agora são corretores do cadastro, com conta para entrar;
  - vagas ocupadas de uma turma = matrículas da turma;
  - nova situação "Aguardando PTAM": a nota da prova já aprova, mas o certificado só sai com o PTAM aprovado. Aparece igual na Prova presencial e nos relatórios;
  - a nota lançada pelo Regional e o PTAM aprovado pelo Master aprovam, reprovam e emitem certificado para qualquer aluno (antes, só para o corretor de demonstração);
  - a matrícula reprovada fica guardada com a nota e o PTAM. Se a nota for corrigida, o PTAM já aprovado continua valendo;
  - o PTAM guarda o histórico de envios e análises (quem e quando), visível para o corretor e para o Master;
  - o certificado guarda o nome, as datas e o texto do dia da emissão. Os certificados de exemplo deixaram de mostrar "início em —";
  - o tempo simulado (+1 dia) passa para todas as matrículas, não só para quem clicou;
  - na tela de login, a dica mostra só as contas de exemplo da Regional escolhida.
- Perguntas dos exercícios e cadastro do curso (02/12/2026):
  - quem cria ou edita o curso escreve as perguntas de cada aula: enunciado, de 2 a 5 alternativas e a alternativa certa. Exercício sem pergunta, alternativa em branco ou repetida e pergunta sem alternativa certa são recusados;
  - em curso com alunos, o texto e a alternativa certa podem ser corrigidos, mas a quantidade de perguntas das aulas existentes não muda;
  - o formulário do curso ganhou descrição, categoria e, no Exclusivo, a opção de exigir o envio do PTAM (não muda depois que o curso tem alunos);
  - o pedido do Master mostra ao Regional também a descrição, a categoria, o PTAM e as perguntas.

- Correções (02/12/2026):
  - período de inscrição da turma: fora das datas, a turma não aceita inscrição, e o corretor vê quando a próxima abre. Antes, as datas eram só informativas;
  - PTAM rejeitado: encerra a matrícula como reprovada, e o corretor pode se inscrever em outra turma. Antes, o aluno ficava parado, com a mensagem "procure a sua Regional". O Master pode reabrir a análise (a matrícula volta a valer); PTAM aprovado de quem já tem certificado não reabre;
  - curso Padrão sem nenhuma pergunta: só aprova quem assiste a todas as aulas. Antes, aprovava no fim do prazo quem não tinha visto nada (0 de 0 contava como 100%);
  - ao sair da conta, filtros do relatório, buscas e rascunhos são apagados. Antes, o próximo usuário via o relatório com os filtros do anterior;
  - os dados ficam guardados no navegador e voltam ao recarregar a página, inclusive quem entrou (na mesma aba) e os vídeos e PDFs enviados. "Restaurar dados de exemplo" (menu do usuário e rodapé do login) volta ao começo.
  - exemplo atualizado: a corretora de exemplo com PTAM rejeitado (hoje, Fernanda Leite), aparece como reprovada na Turma SP 2026.2;
  - Criar curso, aba Certificado: a pré-visualização aparecia vazia até alguém digitar no texto. Agora já abre preenchida, com o nome do curso e as datas da primeira turma (Exclusivo) ou de um aluno que se inscreve hoje (Padrão).

- Ideias de outras plataformas de cursos (03/12/2026), pedidas pelo gestor na primeira reunião. A lista está em `apresentacao/ideias-outras-plataformas.html`; as seis recomendadas entraram no protótipo:
  - continuar o vídeo de onde parou: a posição fica guardada por pessoa, curso e aula, com "Começar do início". O vídeo simulado agora toca (60 vezes mais rápido) e, ao chegar ao fim, marca a aula como assistida;
  - avaliação do curso pelo aluno: depois de aprovado, nota de 1 a 5 e comentário opcional, em Meus Cursos (e logo após a aprovação). Os administradores veem a nota média no catálogo e, nos relatórios, as notas e os comentários sem o nome do aluno;
  - "Avise-me" quando abrir turma: no curso Exclusivo sem turma aberta, o corretor pede o aviso e é notificado quando uma turma passa a aceitar a inscrição dele. O Regional vê quantos esperam;
  - prova presencial na agenda: Google Agenda, Outlook ou arquivo .ics com lembrete um dia antes, na aula da prova e em Meus Cursos;
  - certificado no LinkedIn: abre o formulário do perfil já preenchido com o curso, o CRECI, a data e o código;
  - legendas e transcrição: quem cria o curso envia a legenda (.vtt ou .srt); ela aparece sobre o vídeo (botão CC), e a transcrição da aula sai dela, com clique para ir ao trecho. Exemplo na Aula 2 de Matemática Financeira;
  - dados de exemplo: avaliações em cursos concluídos, três corretores esperando turma de "Vendas de Alto Padrão", e o corretor de exemplo (hoje, Lucas Almeida) parado em 12:00 na Aula 2 de Matemática Financeira;
  - dados guardados no navegador por versões anteriores do protótipo são descartados uma vez, para os exemplos novos aparecerem.

- Aula 2 de Matemática Financeira completa para a demonstração (04/12/2026), para o gestor ver a aula como o corretor vê:
  - vídeo de 3 minutos sobre juros simples e compostos, com narração em voz neural, cenas animadas, diagramas e 41 legendas sincronizadas (`prototipo/midia/aula2-juros-simples-e-compostos.mp4`). A primeira versão, de slides parados com a voz do Windows, foi refeita no mesmo dia;
  - PDF de apoio de 3 páginas, com fórmulas, tabela comparando os dois regimes, teclas da HP12C e exercício resolvido (`prototipo/midia/aula2-juros-simples-e-compostos.pdf`);
  - exercício com 3 perguntas sobre juros, no lugar das perguntas genéricas;
  - os arquivos ficam fixos na pasta `prototipo/midia`: funcionam em qualquer computador e não somem com "Restaurar dados de exemplo";
  - o corretor de exemplo agora parou a Aula 2 em 01:02, no começo dos juros compostos. O teste do vídeo simulado passou para a Aula 3;
  - os programas que geram o vídeo e o PDF ficam em `ferramentas/midia-aulas/` (o protótipo não depende deles).
- Acabamento visual (07/12/2026), no mesmo nível de detalhe da página de apresentação, sem mudar telas, cores ou textos já validados pelo gestor:
  - fundo da plataforma com duas luzes suaves que se movem devagar, e linha azul do topo em movimento;
  - painéis com brilho que segue o mouse (`prototipo/js/acabamento.js`); indicadores com faixa de cor no topo e número em degradê;
  - cartões de curso sobem mais, com um reflexo passando na capa; botões principais e barras de progresso em degradê;
  - cabeçalho das telas e item ativo do menu em degradê; as partes de cada tela aparecem uma depois da outra;
  - quem desativa animações no sistema vê tudo parado.
- Aulas dos cursos nacionais revistas (07/12/2026):
  - narração mais natural: cada cena é lida de uma vez, sem a voz "recomeçar" a cada frase; o tempo de cada palavra, devolvido pelo serviço de voz, mantém a animação e as legendas sincronizadas (`ferramentas/midia-aulas/comum/narracao.js`). Saíram as vírgulas antes de "e" e "ou" que criavam pausas artificiais;
  - vozes escolhidas a partir de amostras (`amostras-de-voz.js`): Francisca nos cursos com voz feminina e Antonio nos com voz masculina, no ritmo normal. As Aulas 1 e 2 de Matemática Financeira também foram narradas de novo;
  - o nome do curso nos vídeos, na narração e nos PDFs passou a ser o mesmo do protótipo em 6 cursos que estavam diferentes (por exemplo, "Marketing Digital Imobiliário"). O `conferir.js` agora acusa nome diferente;
  - PDFs de apoio no padrão dos de Matemática Financeira: além do conteúdo, cada um tem "Na prática" (uma situação do dia a dia e como agir), "Resumo da aula" e "Exercício resolvido", diferente das perguntas do exercício (`cursos/pdf-pratica.js`). Passaram de 1 a 2 para 2 páginas; as tabelas aceitam texto em mais de uma linha;
  - legendas: números com ponto, como "Lei 6.766", não são mais cortados como fim de frase.
- Todos os cursos nacionais com aulas completas (07/12/2026):
  - as 34 aulas dos 10 cursos nacionais têm vídeo narrado e animado, legendas com transcrição, PDF de apoio e exercício com perguntas do assunto (antes, só as Aulas 1 e 2 de Matemática Financeira);
  - 32 vídeos novos, de 1 min 31 s a 2 min 26 s cada, cerca de 1 hora no total, com 776 legendas; 32 PDFs de 1 a 2 páginas; 90 perguntas novas, no lugar das perguntas genéricas;
  - as aulas novas são escritas em dados (`ferramentas/midia-aulas/cursos/`, um arquivo por curso) e desenhadas por um modelo de cenas com sete tipos (abertura, cartões, passos, comparação, destaque, tabela e resumo);
  - programas novos: `montar-tudo.js`, `montar-pdf.js`, `gerar-dados.js` (escreve `prototipo/js/dados-aulas.js`) e `conferir.js`; a narração tenta de novo sozinha quando o serviço de voz cai; as tabelas dos PDFs aceitam texto de mais de uma linha;
  - a pasta `prototipo/midia` passou a ter cerca de 110 MB;
  - o conteúdo é de demonstração: precisa de revisão de quem ensina cada matéria antes de virar curso de verdade;
  - a apresentação ganhou três vídeos de outros cursos na seção "Aulas de verdade".
- Aula 1 de Matemática Financeira completa (04/12/2026), no mesmo padrão da Aula 2:
  - vídeo de 2 min 49 s, com narração em voz neural, 7 cenas animadas e 37 legendas: porcentagem, aumentos e descontos (o fator), valor do dinheiro no tempo e diagrama de fluxo de caixa;
  - PDF de apoio de 3 páginas, com tabelas, o diagrama de fluxo de caixa, teclas da HP12C e exercício resolvido;
  - a Aula 1 passou a ter exercício, com 3 perguntas (antes não tinha);
  - os programas passaram a gerar qualquer aula: `ferramentas/midia-aula2/` virou `ferramentas/midia-aulas/`, com uma pasta por aula e as peças de desenho em comum.

- Ajustes pedidos em 04/12/2026:
  - a linha colorida do topo (login e plataforma) ficou toda azul, sem o vermelho no fim;
  - tela Usuários: o Master pode transformar um administrador em Corretor, quando a pessoa é destituída do cargo. Pede confirmação; a conta sai da lista de administradores e passa a entrar como Corretor da mesma Regional (D-08);
  - login no celular: o botão Voltar ficou maior, com contorno e área de toque de 44 px.
  - a tela "Pareceres PTAM" do Master passou a se chamar "Atividades dos cursos", como no slide 23 de "Telas e navegação" (RF-26). É a fila dos trabalhos em PDF (PTAM) dos cursos exclusivos, e o nome antigo confundia com o sistema PTAM. Os avisos ao Master também mudaram de nome.
- Animação da tela de login mais interativa (07/12/2026). A cena continua a mesma: prédios que sobem, janelas acesas, ícones subindo, lua ou sol, aviãozinho e estrela cadente. O que entrou:
  - profundidade: céu, ícones e prédios se deslocam um pouco com o mouse, cada camada numa medida;
  - uma luz suave acompanha o mouse e, no tema escuro, linhas finas ligam o mouse às estrelas próximas;
  - os ícones perto do mouse se afastam devagar e ficam mais visíveis;
  - com o mouse sobre um prédio, as janelas acendem de baixo para cima;
  - clicar ou tocar no fundo solta um aviãozinho de papel daquele ponto (no máximo 3 de cada vez). Clique em botão, campo ou painel não solta avião;
  - com "reduzir movimento" ligado no sistema, continua o quadro parado, sem interação.
- Manual do Aluno com visual novo (07/12/2026), com o mesmo texto de antes:
  - abertura no estilo da tela de acesso, com grade, prédios com janelas acesas e ícones que flutuam e acompanham o mouse;
  - busca no manual: mostra só os tópicos com a palavra, destaca o trecho, aceita palavra sem acento e abre a dúvida frequente que tiver a palavra. A tecla "/" leva à busca;
  - cada tópico ganhou um ícone e entra com animação ao rolar; os passos viraram uma linha do tempo, e as dúvidas frequentes abrem com animação;
  - sumário que marca o tópico em que a pessoa está, barra de leitura no topo e "voltar ao topo" com anel de progresso;
  - o botão Imprimir saiu da página. Imprimir pelo navegador (Ctrl+P) continua saindo limpo, sem menu nem animação;
  - fundo com animação leve, só de enfeite: dois brilhos suaves (azul e dourado) que andam devagar e a grade deslizando, como na tela de acesso.

- Revisão final dos textos (07/12/2026): o Manual do Aluno passou a dizer que o certificado é conferido pelo código em Meus Certificados, sem página pública, como na regra D-05 (antes dizia "qualquer pessoa"). O STATUS e o comparativo com o Moodle foram atualizados com as regras e os números atuais.

- Falta na prova presencial (08/12/2026, pergunta L-25). Os slides não diziam o que acontece com quem não comparece, e o aluno habilitado ficava sem nota para sempre. Agora, na tela Prova presencial, o Administrador Regional marca o aluno como **Ausente** (a presença é conferida no local, com documento e lista de presença):
  - falta sem justificativa: o aluno é reprovado naquela turma e pode se inscrever em outra, como quem tira menos de 60%;
  - falta justificada: a Regional remarca a prova só para esse aluno, com justificativa, nova data, horário e local. Vale uma vez; uma nova falta reprova;
  - se a justificativa chegar depois, a Regional ainda pode remarcar, enquanto o aluno não entrou em outra turma do curso;
  - a ausência só pode ser registrada a partir do dia da prova, e fica registrado quem marcou, quando e a justificativa;
  - o aluno é avisado e vê a nova data na aula da prova, em Meus Cursos e na agenda. O Manual do Aluno e os termos de participação explicam a regra;
  - regra proposta pelo Nicolas, a validar com o gestor.
- "PTAM" virou "trabalho do curso" nas telas (08/12/2026). O trabalho em PDF que alguns cursos exclusivos pedem é uma atividade de avaliação do curso, e o nome PTAM confundia com o sistema PTAM do CRECI:
  - a situação "Aguardando PTAM" passou a ser "Aguardando trabalho"; "Envio do PTAM (PDF)" virou "Trabalho do curso (PDF)", com uma frase que explica para que serve; "Exige envio do PTAM" virou "Exige trabalho em PDF";
  - a tela "Atividades dos cursos" do Master, os avisos, o Manual do Aluno e a apresentação seguem o mesmo nome;
  - o nome PTAM continua só onde é o assunto: o curso "Avaliação Imobiliária e PTAM", em que o trabalho é um parecer de avaliação;
  - no Manual do Aluno, o trabalho rejeitado deixou de dizer "procure a sua Regional": a matrícula na turma é encerrada e o aluno pode entrar em outra, como na regra de 02/12.
- Três melhorias pedidas em 08/12/2026:
  - relatório do Administrador Regional: filtro novo "Tipo de curso" (cursos da Regional ou cursos nacionais), e a lista de cursos aparece separada nesses dois grupos. Nos cursos nacionais, o Regional continua vendo só as inscrições dos corretores da sua Regional, agora com teste que garante isso;
  - exercícios com as respostas certas: no curso que o corretor já concluiu, a consulta de cada aula mostra as perguntas do exercício com a alternativa certa destacada e a nota que ele tirou. É só leitura e não muda a nota. O protótipo guarda quantas questões o aluno acertou, não quais alternativas marcou;
  - comemoração ao concluir o curso: janela com troféu, confete, o código do certificado e os botões "Ver meu certificado" (leva a Meus Certificados e abre o certificado, pronto para imprimir) e "Avaliar o curso". Quem é aprovado enquanto está fora, pela nota da prova ou pelo trabalho, vê a comemoração na próxima vez que entra. Quem desativa animações no sistema vê a janela sem o confete.
- Ajuda em outra guia (08/12/2026): os quatro links do Manual do Aluno (tela de acesso, janela de ajuda, menu lateral e menu do usuário) já pediam nova guia, mas houve relato de o manual abrir na mesma guia no Chrome. Agora a guia é aberta também pelo programa (`abrirManual`, em `prototipo/js/inicio.js`); se o navegador não deixar, o link segue o caminho normal.
- Curso exclusivo com aulas de verdade (08/12/2026). O curso "Avaliação Imobiliária e PTAM" ganhou vídeo narrado, legendas, transcrição, PDF de apoio e perguntas próprias nas 3 aulas on-line (Normas ABNT para Avaliação, Métodos de Avaliação e Elaboração do Parecer). O mesmo curso existe em SP, RJ e MG, e as três Regionais recebem as mesmas aulas. Com isso são 37 aulas com vídeo: 34 dos cursos nacionais e 3 do exclusivo. O conteúdo é material de demonstração, como o dos cursos nacionais. As ferramentas de `ferramentas/midia-aulas/` passaram a aceitar roteiros de cursos exclusivos (`cursos/x1.js`) e o campo `tambem`, que leva as mesmas aulas ao curso igual de outras Regionais.
- Mínimo de 60% em cada exercício (08/12/2026, pergunta L-26, proposta do Nicolas a validar com o gestor). Antes, bastava enviar o exercício para a próxima aula abrir, mesmo errando tudo. Agora a aula só é concluída, e a próxima só abre, quando o aluno acerta pelo menos 60% do exercício. Abaixo disso ele refaz, enquanto tiver tentativas. Usadas as 3 tentativas sem chegar a 60%, precisa assistir à aula de novo e ganha 3 novas tentativas; o gabarito não aparece nesse caso. Vale para cursos Padrão e Exclusivos. A maior nota continua valendo. Consequência: no curso Padrão, quem conclui todas as aulas já tem 60% ou mais, então a reprovação passa a acontecer só por prazo. A tela do exercício mostra em qual tentativa o aluno está, e os termos de inscrição e o Manual do Aluno explicam a regra.
- Pedidos dos corretores (08/12/2026, pergunta L-27, proposta do Nicolas a validar com o gestor). O corretor tem "Meus Pedidos" no menu, em Conta. Ele escolhe o assunto e o formulário diz quem responde: mudança de Regional e correção do e-mail vão para o Administrador Master; revisão da nota da prova, remarcação da prova e outros assuntos vão para o Administrador Regional (da Regional do curso). Os administradores respondem na tela Pedidos, na aba nova "De corretores", atendendo ou recusando (a recusa exige motivo), e o corretor recebe a resposta por notificação. Mudança de Regional atendida altera o cadastro do corretor, que passa a entrar pela nova Regional. Correção de e-mail fica só registrada no protótipo. Para nota e prova, a Regional faz a alteração na tela Prova presencial e responde o pedido. Um pedido igual pendente de cada vez. Três permissões novas: `solicitacao.criar`, `solicitacao.cadastro` e `solicitacao.curso`.
- Botão "Continuar" (08/12/2026): em Meus Cursos e no catálogo, o botão abria a lista de aulas do curso, e o aluno ainda precisava achar e clicar na aula. Agora ele abre direto a próxima aula que o aluno pode fazer (ou a prova presencial, quando é a vez dela). Se a próxima aula ainda está trancada, abre a lista, que mostra o motivo. Um teste de navegador novo (267 no total; 317 somando os dois).
- Apresentação sem o slide "O próximo passo" (08/12/2026): o slide 8 saiu, e "Como o projeto está organizado" passou a ser o 8. A biblioteca de aulas ganhou o curso exclusivo, os números foram atualizados e as regras a confirmar ganharam os itens 13 (60% por exercício) e 14 (pedidos dos corretores).
- Revisão geral do protótipo (10/12/2026). Uma leitura completa do código, das regras e dos documentos encontrou erros e regras incompletas, corrigidos aqui:
  - **Prova presencial.** A importação de planilha confere cada linha de novo na hora de gravar: antes, um aluno marcado como ausente depois da leitura da planilha recebia a nota, voltava a ser aprovado e ganhava certificado. A nota e a falta só são registradas a partir do dia da prova, e a nota é um número inteiro (59,5 era aceito e arredondado para 60, aprovando o aluno). A prova pode ser remarcada antes da data, com justificativa, uma vez: é assim que a Regional atende o pedido "Remarcar a prova" do corretor (L-29). Só fez a prova quem concluiu as aulas on-line até o dia dela: quem conclui depois não recebe nota nem falta daquela prova, e a Regional marca uma nova data para ele. A nova data não pode estar no passado e, para quem ainda está nas aulas, precisa ficar dentro da turma.
  - **Pedidos do Master.** Um pedido de edição guardava o curso como estava no dia do pedido. Se a Regional aceitasse depois de alunos se inscreverem, turmas e aulas com alunos podiam ser apagadas; se a Regional tivesse editado o curso, as alterações dela eram desfeitas. Agora o pedido desatualizado aparece bloqueado, com o motivo, e a Regional só pode recusar.
  - **Edição de curso.** A conferência "aula ou turma com alunos não some" passou para as regras (`conflitosEdicaoCurso`) e vale ao salvar e ao aceitar pedido. Curso exclusivo com alunos em andamento não ganha aula nova. Editar um curso que foi excluído nesse meio-tempo não o recria. Carga horária, prazo e vagas só aceitam número inteiro a partir de 1. As inscrições de uma turma não podem terminar depois do fim dela.
  - **Início e fim da turma exclusiva (L-28, proposta a validar).** As aulas só abrem a partir do primeiro dia da turma. Quem não conclui as aulas on-line até o último dia é reprovado na turma e pode se inscrever em outra.
  - **Prazo do curso Padrão (L-30, proposta a validar).** O prazo de cada aluno é o do dia da inscrição e fica guardado na matrícula; mudar o prazo do curso vale só para novas inscrições. O prazo aparece nos termos, em Meus Cursos e na sala de aula, e o aluno é avisado cinco dias antes do fim.
  - **Relatórios.** As avaliações dos cursos ficaram de fato anônimas: a busca por nome do aluno não filtra mais o quadro de avaliações, e o relatório enviado guarda as avaliações separadas das linhas dos alunos. Cada matrícula guarda a Regional do corretor na inscrição, e é ela que vale no relatório (L-35). O arquivo CSV não deixa um texto virar fórmula no Excel. Curso com menos de 3 alunos aprovados no relatório não mostra as avaliações, porque daria para saber de quem são (L-36).
  - **Meu Perfil.** Telefone, data de nascimento e foto passaram a ser de cada conta (antes, eram do perfil: quem entrava depois no mesmo computador via os dados do anterior). O texto indica "Meus Pedidos" para mudar de Regional ou corrigir o e-mail.
  - **Trabalho do curso.** Trabalho devolvido ("Reapresentar") fica só para leitura até o corretor reenviar; antes, podia ser aprovado direto. Ao reabrir uma análise, o comentário antigo não vai junto com a nova decisão.
  - **Usuários.** A matrícula de um administrador novo não repete a de outro depois de uma remoção. Quem deixou o cargo e virou Corretor pode voltar a ser administrador, se não tiver feito nenhum curso. Trabalho de matrícula já encerrada (prova, falta ou fim da turma) não é mais avaliado.
  - **Telas do aluno.** No curso exclusivo, o exercício diz "libera a próxima aula" (a nota final é a da prova). Prova que já passou não é oferecida para a agenda: o aluno vê "aguardando a Regional lançar a nota". Vídeo visto até o fim recomeça do início na próxima vez. Os avisos mostram "Hoje", "Ontem" ou a data.
  - **Dados de exemplo.** As datas das turmas, provas, matrículas e certificados são contadas a partir do dia em que o protótipo é aberto, para a demonstração não envelhecer. Nomes de pessoas conhecidas saíram dos exemplos (o corretor de demonstração passou a ser Lucas Almeida, `lucas.almeida`).
  - Manual do Aluno, apresentação e documentos atualizados com essas regras. Uma segunda revisão, independente, conferiu todas essas alterações e apontou doze ajustes, já incluídos acima. Perguntas novas para o gestor: L-28 a L-36 em `docs/lacunas-e-perguntas.md`.
- Correções de 11/12/2026, encontradas numa nova leitura de todo o código:
  - **Prova presencial.** O aluno que já tinha usado a remarcação e concluiu as aulas depois da nova data ficava "Habilitado" para sempre, sem nenhum botão. Agora a Regional pode registrar a falta, e ele é reprovado na turma. Mudar a data da prova da turma avisa só quem ainda vai fazer essa prova (antes avisava também quem já tinha nota ou prova remarcada).
  - **Aluno.** Um corretor não vê mais, no "+1 dia", a aprovação de outro aluno. A comemoração aparece também quando a aprovação vem pelo fim do prazo. A barra do curso exclusivo chega a 100% com a prova aprovada. O total de "Aulas disponíveis" não conta a prova sem data. Reassistir a aula por perder o prazo do exercício devolve as 3 tentativas, como no reassistir por nota. Vídeo que voltou a ser encontrado no navegador não mostra mais o aviso de arquivo faltando.
  - **Textos.** Mensagens com o nome de uma pessoa não usam mais "aprovado", "avisado" ou "ele": a frase vale para homens e mulheres. Plurais certos com um item só ("1 aula", "1 corretor pediu aviso", "1 linha exportada"). O catálogo conta só as aulas on-line, sem a prova. Os termos do curso exclusivo trazem o prazo de 48 horas do exercício, e nenhum curso diz mais que toda aula tem exercício.
  - **Telas dos administradores.** Reabrir a análise de um trabalho não reenvia ao corretor o motivo antigo. O pedido de exclusão não diz "nunca teve alunos" quando o curso já tem. O perfil do administrador não repete "Matrícula". O formulário de curso mostra o erro também ao lado do campo. O aviso de curso criado cita o "Catálogo de cursos", nome do menu do administrador. O aviso de turma aberta aparece com os números já atualizados.
  - **Outros.** Links entre o protótipo e a apresentação funcionam também abrindo os arquivos direto do computador. A apresentação mostra o mesmo número de testes nos dois lugares (59 e 310). A busca de Regional aceita "creci sp", com espaço. Datas simuladas não mudam de dia com horário de verão (fora do Brasil). `normalize` e `isoToBr`, usadas em várias telas, foram para `utilitarios.js`; uma função sem uso saiu.
  - **Ferramentas de vídeo.** `gerar-dados.js` não grava mais o arquivo das aulas quando faltam vídeos, PDFs ou legendas (antes, rodar sem a pasta de legendas apagava as aulas do protótipo); `--parcial` grava assim mesmo. A divisão das legendas não trava com texto vazio ou palavra muito comprida, e `folha-de-quadros.js` explica como usar quando falta a aula.
- Acabamento de 15/12/2026, a partir de uma análise do projeto inteiro (jornada do corretor, telas dos administradores, visual e documentos):
  - **Sala de aula.** Fechar a janela da aula para o vídeo (antes, a narração podia continuar tocando por cima da tela seguinte). Depois de passar no exercício, e também ao rever uma aula concluída, aparece o botão "Ir para a próxima aula".
  - **Meus Cursos.** Bloco novo "Cursos sem aprovação", com a data, o motivo, o aproveitamento e o botão para se inscrever de novo (ou tentar outra turma); o catálogo marca esses cursos com "Sem aprovação em…". Curso com prova aprovada e trabalho do curso pendente deixa de dizer "Todas as aulas concluídas": a linha e o bloco "Precisa de atenção" dizem que falta enviar o trabalho ou que ele está em análise. O aviso da nota da prova diz se a nota atingiu o mínimo e qual é o próximo passo.
  - **Avisos e notificações.** Os avisos no canto da tela ficam mais tempo quando o texto é longo (de 3,5 a 12 segundos), têm botão de fechar e não somem enquanto o mouse está em cima. Cada notificação é clicável: marca como lida e abre a tela do assunto (certificados, pedidos, relatórios, atividades dos cursos).
  - **Confirmações.** Passam a pedir confirmação: encerrar ou reabrir curso, aceitar pedido do Master (com destaque quando é exclusão), remover administrador ou mudar o perfil ou a Regional dele (com aviso quando é o único Administrador Regional da Regional), lançar nota abaixo de 60%, rejeitar trabalho do curso (segundo clique, com aviso), remarcar prova ou agendar em data que já passou, e limpar o formulário de curso.
  - **Cancelar pedido.** O Master pode cancelar um pedido que a Regional ainda não respondeu (a Regional é avisada, e o curso volta a aceitar outro pedido). O corretor pode cancelar um pedido seu ainda sem resposta.
  - **Dados de exemplo do Master.** O Master já começa com dois relatórios recebidos (um ainda não lido) e dois pedidos (um pendente e um recusado, com o motivo); antes, as duas telas abriam vazias.
  - **Textos.** Fim dos "(s)" que restavam ("2 vagas livres de 30", "3 inscrições: 1 aprovado…"). As vagas do curso exclusivo dizem "vagas livres" para o corretor e "vagas ocupadas" para o administrador (antes, "12/30 vagas"). "On-line" escrito do mesmo jeito no protótipo e no Manual do Aluno. O botão de importação de notas se chama "Importar planilha de exemplo" e explica que as notas são fictícias. A tela de erro ficou em linguagem simples, com o botão "Tentar de novo".
  - Manual do Aluno atualizado (cancelar pedido, cursos sem aprovação). Os dados guardados no navegador de versões anteriores são descartados na primeira abertura, para os exemplos novos aparecerem.

- Revisão de segurança (16/12/2026), feita depois de o projeto ficar visível no perfil do GitHub:
  - faixa no topo da tela de acesso avisando que é um protótipo de estudo, e não o site oficial do CRECI; a palavra "Protótipo" entrou no título das três páginas, que também pedem aos buscadores para não aparecer nas pesquisas;
  - a Regional escolhida ao adicionar ou mudar um administrador, ao pedir mudança de Regional e ao criar curso é conferida contra a lista de Regionais; valor fora da lista é recusado;
  - a foto de perfil é guardada uma vez só (antes, duas) e o limite passou de 2 MB para 1 MB, para uma foto grande não impedir o navegador de guardar os dados;
  - os testes automáticos do GitHub rodam só com permissão de leitura.

### Material de apresentação
- A página `apresentacao/` ficou só com o que é para o gestor: o protótipo, o resumo da v2 e as ideias de outras plataformas (04/12/2026).
- A apresentação da v1 saiu da página. Ela continua guardada na marcação `v1.0`.
- A página de apresentação foi refeita para guiar o gestor pela v2 (07/12/2026). Tem fundo animado, números da v2, cartões "como era / como ficou" que viram com um clique, abas por perfil, os vídeos das Aulas 1 e 2, as seis ideias, o próximo passo e os três materiais. O "Modo apresentação" abre em tela cheia e avança pelas setas do teclado. A página funciona sem internet, com as fontes e os ícones de `prototipo/vendor`, e respeita quem desativa animações no sistema.
- O roteiro da demonstração saiu do GitHub e fica só no computador de quem apresenta, na pasta `material-local/` (ignorada pelo Git).
- O resumo da v2 ganhou o administrador transformado em Corretor e o nome novo da tela "Atividades dos cursos".
- Ideias de outras plataformas: a seção "Valem a pena mais tarde, no sistema real" passou a se chamar "Sugestões para o novo EAD" e recebeu o assistente com inteligência artificial; saíram a ideia de pontos, medalhas e ranking, a seção "Não recomendo agora" e as perguntas ao gestor (que seguem em `docs/lacunas-e-perguntas.md`).
- Apresentação numa página só (07/12/2026): o resumo da v2 e as ideias de outras plataformas entraram em `apresentacao/index.html`, e as duas páginas separadas (`resumo-v2.html` e `ideias-outras-plataformas.html`) foram apagadas. Elas continuam no histórico do Git. A página ganhou a lista das 12 regras novas aplicadas, as ideias em duas abas ("Já no protótipo" e "Para o sistema real") com os critérios de escolha, a seção "Regras propostas, a confirmar" e a seção "Como o projeto está organizado", com links para o repositório, o histórico, os testes, os documentos e a v1.0. Ao imprimir, sai tudo aberto. O texto deixou de citar a primeira reunião.
- README com um bloco "Comece por aqui" (protótipo, apresentação e histórico) e um resumo do que a v2 trouxe. O login do protótipo ganhou o link "Sobre o projeto", que leva à apresentação.
- No README, a apresentação passou a ser o primeiro link do "Comece por aqui", antes do protótipo, e a versão atual (v2.0, em desenvolvimento) ganhou link para o repositório, como a v1.0 (07/12/2026).
- Apresentação atualizada (07/12/2026):
  - a seção "Aulas de verdade" virou uma biblioteca: o leitor escolhe um dos 10 cursos nacionais e uma das 34 aulas, assiste ao vídeo ali mesmo e abre o PDF da aula. Cada aula mostra a duração e se tem exercício. Antes, eram só cinco vídeos fixos;
  - os textos das aulas foram corrigidos: a narração é por voz sintética, feita para o protótipo, e os PDFs têm caso na prática, resumo e exercício resolvido;
  - seção nova "Experimente você mesmo", com o passo a passo para entrar e um roteiro curto para cada perfil (Corretor, Administrador Regional e Administrador Master), com a conta de exemplo de cada um;
  - a página ficou adaptada para celular: menu de seções num botão, textos e cartões em uma coluna, cursos e abas numa fila que rola para o lado, e sem o "Modo apresentação", que é feito para tela grande.

### Organização do código
- `app.js` (2.800 linhas) dividido em 18 arquivos por assunto, em `prototipo/js/`. O código não mudou, só foi reorganizado.
- `regras.js` movido para `prototipo/js/regras.js`.
- Código comentado e organizado, sem mudar o funcionamento: cada arquivo tem um cabeçalho curto, os arquivos grandes estão divididos em seções e as linhas longas foram quebradas. Os comentários ficaram curtos, em português e sem códigos internos.
- Texto da tela de notas presenciais sem o código interno "(L-19)".
- Ferramenta de vídeos: as legendas passam a ser divididas no fim das frases, como era a intenção. Antes, um erro na regra de divisão fazia o corte só pelo tamanho do texto. Vale para os próximos vídeos gerados; os atuais continuam como estão.

### Testes e automação
- Testes rodam sozinhos no GitHub a cada push (`.github/workflows/testes.yml`).
- Teste novo confere se a tabela de permissões do código é igual à do documento de perfis.
- Teste de navegador corrigido: usa um perfil de navegador descartável e explica o motivo quando não consegue rodar.
- Cenário de navegador corrigido (02/12/2026): as 4 verificações de vídeo e PDF da aula falhavam, porque reaproveitavam um formulário recusado no passo anterior.
- Testes novos para as matrículas por corretor, o PTAM ligado à matrícula e as perguntas dos exercícios.
- Testes novos para as seis ideias de outras plataformas: 6 de regras e 31 verificações de navegador.
- Testes novos para a Aula 2 com vídeo, PDF e legendas de verdade: 8 verificações de navegador.
- Testes novos para o administrador transformado em Corretor: 5 verificações de navegador (221 no total).
- Testes novos para a Aula 1 com vídeo, PDF, legendas e exercício: 4 verificações de navegador (225 no total). O teste de reprovação do curso de Matemática Financeira passou de 33% para 50%, porque a Aula 1 agora tem exercício.
- Testes novos para a falta na prova presencial (08/12/2026): 2 de regras (45 no total) e 9 verificações de navegador (234 no total; 279 somando os dois).
- Testes novos para o filtro do relatório, o gabarito na consulta e a comemoração da aprovação (08/12/2026): 9 verificações de navegador (243 no total; 288 somando os dois).
- Teste novo para os links de Ajuda (08/12/2026): 1 verificação de navegador (244 no total; 289 somando os dois).
- Testes novos para o curso exclusivo com vídeo, os 60% por exercício e os pedidos dos corretores (08/12/2026): 5 de regras e permissões (50 no total) e 22 verificações de navegador a mais (266 no total; 316 somando os dois). O trecho do cenário que reprovava o aluno por nota no curso Padrão foi reescrito, porque essa reprovação deixou de existir.
- A verificação do aviso "pediram aviso" (11/12/2026) passou a esperar a frase no singular, "1 corretor pediu aviso", que é o caso do cenário.
- Testes novos para o acabamento de 15/12/2026 (próxima aula, avisos, notificações clicáveis, confirmações, cancelamento de pedidos, cursos sem aprovação e dados de exemplo do Master): 26 verificações de navegador a mais (337 no total; 396 somando os de regras e permissões).

### Documentação
- Plano de etapas e tecnologias atualizado (dependências locais e fontes).
- Este histórico de versões.
- Documento de perfis e entidades (`docs/perfis-e-entidades.md`): o que cada perfil pode fazer e como os dados se ligam.

## v1.0 (23/11/2026)

Versão apresentada ao gestor na primeira reunião. Marcação `v1.0`.

- Protótipo navegável com 3 perfis (Corretor, Administrador Master, Administrador Regional).
- Regras de negócio separadas e testadas (`regras.js`).
- Matriz de requisitos, agenda de perguntas, comparativo com o Moodle, plano de etapas e log de prompts em `docs/`.
- Manual do Aluno e documento de apresentação.
- Publicado no GitHub Pages e funcionando sem internet.
