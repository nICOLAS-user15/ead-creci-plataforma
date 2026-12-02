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
  - exemplo atualizado: a Fernanda Lima, com PTAM rejeitado, aparece como reprovada na Turma SP 2026.2;
  - Criar curso, aba Certificado: a pré-visualização aparecia vazia até alguém digitar no texto. Agora já abre preenchida, com o nome do curso e as datas da primeira turma (Exclusivo) ou de um aluno que se inscreve hoje (Padrão).

### Organização do código
- `app.js` (2.800 linhas) dividido em 18 arquivos por assunto, em `prototipo/js/`. O código não mudou, só foi reorganizado.
- `regras.js` movido para `prototipo/js/regras.js`.

### Testes e automação
- Testes rodam sozinhos no GitHub a cada push (`.github/workflows/testes.yml`).
- Teste novo confere se a tabela de permissões do código é igual à do documento de perfis.
- Teste de navegador corrigido: usa um perfil de navegador descartável e explica o motivo quando não consegue rodar.
- Cenário de navegador corrigido (02/12/2026): as 4 verificações de vídeo e PDF da aula falhavam, porque reaproveitavam um formulário recusado no passo anterior.
- Testes novos para as matrículas por corretor, o PTAM ligado à matrícula e as perguntas dos exercícios.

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
