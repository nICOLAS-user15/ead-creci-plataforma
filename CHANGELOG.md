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

### Organização do código
- `app.js` (2.800 linhas) dividido em 18 arquivos por assunto, em `prototipo/js/`. O código não mudou, só foi reorganizado.
- `regras.js` movido para `prototipo/js/regras.js`.

### Testes e automação
- Testes rodam sozinhos no GitHub a cada push (`.github/workflows/testes.yml`).
- Teste novo confere se a tabela de permissões do código é igual à do documento de perfis.
- Teste de navegador corrigido: usa um perfil de navegador descartável e explica o motivo quando não consegue rodar.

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
