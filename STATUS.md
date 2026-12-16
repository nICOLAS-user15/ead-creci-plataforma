# Painel Executivo — Status do Projeto

_Atualizado em 16/12/2026_

**Versão em andamento:** v2.0 · **última versão fechada:** v1.0 (ver [CHANGELOG.md](CHANGELOG.md))

## Marcos da v1.0 (até 23/11/2026)

- [x] Leitura dos PPTXs de apresentação (texto dos 38 slides; imagens não lidas)
- [ ] Análise do EAD atual (Moodle): faltam dados da instalação (ver comparativo-moodle.md §5)
- [x] Prototipagem inicial (`prototipo/`, 3 perfis)
- [x] Levantamento de requisitos: 30 RF, 16 RN, 8 RNF com origem por slide
- [x] Agenda de alinhamento com o stakeholder: 24 perguntas (7 de prioridade P1)
- [x] Log de engenharia de prompts iniciado (16 registros; revisão humana pendente)
- [x] Comparativo Moodle × sob medida (estrutura e contagem pronta; custos a levantar)
- [x] Definição de tecnologias e etapas
- [x] Auditoria e correção do protótipo contra a matriz: regras separadas, Relatórios, Criar Curso (ver docs/auditoria-e-melhorias.md)
- [x] Testes: 11 de regras + 32 de navegador
- [x] Protótipo publicado no GitHub Pages e funcionando sem internet (dependências em `prototipo/vendor/`)
- [x] Ajustes finais: aba renomeada para Meus Cursos, toasts mais curtos, manual do aluno corrigido no celular
- [x] Primeira reunião com o gestor (por volta de 24/11/2026)

## Marcos da v2.0 (em andamento)

- [x] Ícone próprio (`prototipo/icone.svg`) como favicon e marca, 25/11/2026
- [x] Plano de etapas e tecnologias revisado, 26/11/2026
- [x] Decisão: funções além dos requisitos originais (perfil, notificações, ajuda, validação de certificado) ficam no protótipo sem etiqueta, 26/11/2026
- [x] Código do protótipo dividido por assunto em `prototipo/js/`, 26/11/2026
- [x] Testes automáticos no GitHub a cada push, 26/11/2026
- [x] Marcação de versões (tag `v1.0`) e histórico em CHANGELOG.md, 26/11/2026
- [x] Respostas da primeira reunião registradas em [docs/lacunas-e-perguntas.md](docs/lacunas-e-perguntas.md), 30/11/2026
- [x] Regras do protótipo ajustadas às respostas: liberação imediata, 3 tentativas, lembrete/reassistir, prova em %, PTAM só com o Master, 30/11/2026
- [x] Respostas sobre prova presencial, certificado, turmas, conteúdo da aula, PTAM, vagas, migração e vídeos registradas, 01/12/2026
- [x] Documento de perfis e entidades ([docs/perfis-e-entidades.md](docs/perfis-e-entidades.md)) aprovado, 01/12/2026
- [x] Permissões reunidas em `prototipo/js/permissoes.js`, com teste que confere o código contra o documento, 01/12/2026
- [x] Login com e-mail conferido no cadastro e tela de Usuários do Master, 01/12/2026
- [x] Cursos com turmas, catálogo do Master em pastas, editar, encerrar e excluir curso, 01/12/2026
- [x] Pedido de alteração do Master em curso de Regional, com aceite do Regional, 01/12/2026
- [x] Prova presencial de ponta a ponta (agendar, lançar nota, aprovar ou reprovar, corrigir com registro), 01/12/2026
- [x] Relatórios enviados pelo Regional e recebidos pelo Master, 01/12/2026 (fim da reestruturação pelo documento de perfis)
- [x] Material da reunião da v2 em `apresentacao/` (a apresentação da v1 saiu da página e continua na marcação `v1.0`), 01/12/2026
- [x] Aulas com vídeo de verdade e PDF ou texto de apoio, enviados por quem cria ou edita o curso, 01/12/2026
- [x] Matrículas por corretor: cada corretor com os seus cursos, notas, PTAM e certificados; todas as telas leem da mesma lista, 02/12/2026
- [x] Perguntas dos exercícios escritas por quem cria o curso; formulário do curso com descrição, categoria e exigência de PTAM, 02/12/2026
- [x] Correções: período de inscrição da turma, PTAM rejeitado, curso sem exercícios, filtros ao sair e dados guardados ao recarregar, 02/12/2026
- [x] Ideias de outras plataformas de cursos, pedidas pelo gestor na primeira reunião ([apresentação, seção 06](apresentacao/index.html#ideias)), 03/12/2026
- [x] As seis ideias recomendadas no protótipo: continuar o vídeo de onde parou, avaliação do curso, "Avise-me" quando abrir turma, prova na agenda, certificado no LinkedIn, legendas e transcrição, 03/12/2026
- [x] Aula 2 de Matemática Financeira com vídeo animado e narrado, legendas, PDF de apoio e exercício sobre juros, para a demonstração; programas em `ferramentas/midia-aulas/`, 04/12/2026
- [x] Todos os 10 cursos nacionais com vídeo narrado, legendas, PDF de apoio e exercício em todas as 34 aulas (cerca de 1 hora de vídeo novo); roteiros em `ferramentas/midia-aulas/cursos/`, 07/12/2026
- [x] Aula 1 de Matemática Financeira com vídeo animado e narrado, legendas, PDF de apoio e exercício (porcentagem, aumentos e descontos, valor do dinheiro no tempo, fluxo de caixa), 04/12/2026
- [x] Ajustes: linha do topo toda azul, administrador transformado em Corretor pelo Master, botão Voltar maior no login pelo celular, tela "Pareceres PTAM" renomeada para "Atividades dos cursos", 04/12/2026
- [x] Página `apresentacao/` só com o que é para o gestor (protótipo, resumo da v2 e ideias). A apresentação da v1 saiu (continua na marcação `v1.0`) e o roteiro da demonstração ficou só no computador local, 04/12/2026
- [x] Apresentação em página única (07/12/2026): números, antes e depois, perfis, biblioteca com as 37 aulas, roteiro "Experimente você mesmo", ideias, regras a confirmar e links do projeto (o slide "O próximo passo" saiu em 08/12/2026); funciona também no celular
- [x] Tela de login com animação interativa (mouse e toque) e Manual do Aluno com visual novo, busca e animações, 07/12/2026
- [x] Falta na prova presencial: o Administrador Regional marca o aluno como ausente; sem justificativa, reprova na turma; com justificativa, a prova é remarcada uma vez (L-25), 08/12/2026
- [x] "PTAM" virou "trabalho do curso" nas telas, no Manual do Aluno e na apresentação, para não confundir com o sistema PTAM, 08/12/2026
- [x] Relatório do Administrador Regional com filtro por cursos da Regional ou cursos nacionais; exercícios com as respostas certas na consulta do curso concluído; comemoração da aprovação com atalho para o certificado, 08/12/2026
- [x] Curso exclusivo com aulas de verdade: "Avaliação Imobiliária e PTAM" (SP, RJ e MG) ganhou vídeo narrado, legendas, PDF de apoio e perguntas próprias nas 3 aulas on-line; são 37 aulas com vídeo no total, 08/12/2026
- [x] Exercício com mínimo de 60% para abrir a próxima aula; 3 tentativas abaixo disso, o aluno reassiste a aula e ganha 3 novas tentativas (L-26, proposta do Nicolas, a validar com o gestor), 08/12/2026
- [x] Pedidos dos corretores: "Meus Pedidos" no menu do corretor; mudança de Regional e correção de e-mail vão para o Master; revisão de nota, remarcação de prova e outros assuntos vão para a Regional; resposta na aba "De corretores" da tela Pedidos (L-27, proposta do Nicolas, a validar com o gestor), 08/12/2026
- [x] Revisão geral do protótipo (10/12/2026): correção de erros na prova presencial, na edição de cursos e nos pedidos do Master; regras novas de início e fim de turma, de data da prova e de prazo do curso (L-28 a L-30, L-35 e L-36, propostas do Nicolas, a validar com o gestor); dados de exemplo com datas contadas a partir de hoje e nomes fictícios neutros; perfil por conta; avaliações realmente anônimas
- [x] Código organizado e comentado, sem mudar o funcionamento: cabeçalho curto em cada arquivo, seções nos arquivos grandes e comentários em português; texto da tela de notas sem código interno; legendas dos próximos vídeos divididas no fim das frases, 11/12/2026
- [x] Nova revisão de todo o código, com correções: aluno que ficava travado como habilitado na prova presencial, avisos da prova só para quem é afetado, textos sem "aprovado" ou "avisado" junto do nome da pessoa, plurais, progresso do curso exclusivo, links da apresentação e proteção para `gerar-dados.js` não apagar as aulas, 11/12/2026
- [x] Acabamento do protótipo, a partir de uma análise do projeto inteiro: o vídeo para ao fechar a aula, botão "Ir para a próxima aula", bloco "Cursos sem aprovação", aviso do trabalho do curso pendente, notificações clicáveis, avisos que ficam mais tempo na tela, confirmação antes das ações que não têm volta, cancelamento de pedidos e dados de exemplo para o Master, 15/12/2026
- [x] Testes: 59 de regras e permissões + 337 verificações de navegador (396), rodando no GitHub a cada push
- [x] Protótipo conferido de ponta a ponta nos três perfis (corretor, Administrador Regional e Administrador Master), 63 verificações, todas certas, 11/12/2026
- [x] Revisão de segurança do repositório e do protótipo: aviso de protótipo na tela de acesso, páginas fora dos buscadores, Regional conferida nos formulários, foto de perfil guardada uma vez só e testes do GitHub só com leitura, 16/12/2026
- [ ] Reunião com o gestor para apresentar a v2. **A v2.0 só fecha aqui** (marcação `v2.0` depois da reunião)

## Situação Atual

- **Fase:** 4 (Validação) com o gestor, em paralelo à evolução do protótipo (v2.0)
- **Bloqueios:** nenhum nas regras centrais; as 8 perguntas P1 das reuniões foram respondidas; na revisão de 10/12/2026 surgiram duas P1 novas: a L-28 (início e fim da turma, com proposta aplicada) e a L-31 (certificado no fim do prazo, aberta)
- **Riscos:** reassistir a aula (L-03), cadastro de corretores ativos (L-08 b), a estrutura dos perfis (D-01 a D-08), as regras de 02/12 (seção 10 do documento de perfis) a falta na prova presencial (L-25), o mínimo de 60% por exercício (L-26), os pedidos dos corretores (L-27) e as regras de 10/12 (L-28 a L-30 e L-35) são decisões do Nicolas e ainda precisam ser apresentadas ao gestor; os vídeos hospedados na plataforma (L-16) aumentam o custo de infraestrutura

## Próximos passos

1. Levar a v2 ao gestor, com as decisões de projeto do Nicolas (L-03, L-08 b, L-25 a L-30, L-35, D-01 a D-08), as perguntas novas (L-31 a L-34) e a decisão sobre construir o sistema real (etapa 6 do plano)
2. Obter dados do Moodle atual para fechar o custo, incluindo armazenamento e transmissão de vídeos

## Decisões em aberto

Ver [docs/lacunas-e-perguntas.md](docs/lacunas-e-perguntas.md).
