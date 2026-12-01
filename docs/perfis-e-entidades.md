# Perfis e Entidades

_Versão 1 · 01/12/2026 · aguardando aprovação do Nicolas_

Este documento é a **regra do protótipo**: o que cada perfil pode fazer, quais informações o sistema guarda e como elas se ligam. As telas e as permissões do código seguem o que está escrito aqui. Se uma regra mudar, ela muda **primeiro aqui** e depois no código.

Base: respostas do gestor na 1ª reunião e decisões D-01 a D-07 em [lacunas-e-perguntas.md](lacunas-e-perguntas.md).

Marcação usada: **(proposta)** = detalhe que não foi discutido e que este documento sugere. Precisa do seu de acordo.

---

## 1. Os três perfis

### Corretor

Quem é: corretor de imóveis ativo, com e-mail @creci.org.br, ligado a **uma** Regional (vem do cadastro).

Responsabilidades:
- Fazer os cursos em que se inscreveu, dentro dos prazos.
- Enviar o trabalho em PDF (PTAM) quando o curso exigir.
- Comparecer à prova presencial nos cursos Exclusivos.

O que vê: cursos **nacionais** e cursos **da sua Regional**. Não vê cursos de outras Regionais.

### Administrador Regional

Quem é: funcionário de uma Regional (ex.: CRECI-SP). Ligado a **uma** Regional. Uma Regional pode ter mais de um Administrador Regional **(proposta)**.

Responsabilidades:
- Criar, editar, encerrar e excluir os cursos **da sua Regional** (D-01).
- Responder aos pedidos do Master para alterar cursos da sua Regional (aceitar ou recusar).
- Agendar a prova presencial das turmas da sua Regional e lançar as notas (D-03).
- Gerar e **enviar** os relatórios da sua Regional ao Master (D-04).

O que vê: tudo que é da sua Regional (cursos, turmas, alunos, notas). Não vê nada de outras Regionais.

### Administrador Master

Quem é: a administração central do EAD.

Responsabilidades:
- Criar, editar, encerrar e excluir os **cursos nacionais** (D-02).
- Pedir a criação, alteração ou exclusão de cursos de uma Regional. A mudança só vale depois do aceite do Regional (D-02).
- Analisar todos os PTAM (Concluído, Reapresentar ou Rejeitado).
- Receber e ler os relatórios enviados pelas Regionais.
- Manter a lista de administradores (quem é Regional, de qual Regional, e quem é Master).

O que vê: todos os cursos, em pastas por Regional, mais a pasta "Nacional". Dos dados de alunos das Regionais, vê **só o que foi enviado** em relatório (D-04).

---

## 2. Quem pode fazer o quê

**Sim** = pode · **—** = não pode. A coluna "Chave" é o nome que a permissão terá no código.

| Ação | Chave | Corretor | Adm. Regional | Adm. Master |
|------|-------|:--------:|:-------------:|:-----------:|
| Ver catálogo e se inscrever | `curso.inscrever` | Sim (nacionais + sua Regional) | — | — |
| Assistir aulas e fazer exercícios | `aula.cursar` | Sim | — | — |
| Ver seus certificados | `certificado.meus` | Sim | — | — |
| Enviar PTAM | `ptam.enviar` | Sim | — | — |
| Ver lista de cursos (gestão) | `curso.listar` | — | Só da sua Regional | Todos, em pastas |
| Criar, editar, encerrar, excluir curso | `curso.gerenciar` | — | Só da sua Regional | Nacionais: direto. Regionais: por pedido com aceite |
| Responder pedido de alteração | `pedido.responder` | — | Sim (da sua Regional) | — |
| Agendar prova presencial | `prova.agendar` | — | Sim (da sua Regional) | — |
| Lançar e corrigir nota presencial | `prova.notas` | — | Sim (da sua Regional) | — |
| Analisar PTAM | `ptam.analisar` | — | — | Sim |
| Gerar relatório | `relatorio.gerar` | — | Sim (da sua Regional) | Sim (só cursos nacionais) **(proposta)** |
| Enviar relatório ao Master | `relatorio.enviar` | — | Sim | — |
| Ler relatórios recebidos | `relatorio.receber` | — | — | Sim |
| Gerenciar administradores | `usuarios.gerenciar` | — | — | Sim |
| Validar certificado por código | página pública | Qualquer pessoa, sem login (D-05) | | |

Regra geral: **o Regional sempre atua só na sua Regional**. Isso vale para tudo o que ele vê e faz, e o sistema confere em toda ação, não só escondendo botões.

---

## 3. Login

1. A pessoa digita o e-mail @creci.org.br. Não escolhe perfil nem Regional (D-06).
2. O sistema procura o e-mail, nesta ordem:
   - na **lista de administradores**: se achar, entra como Regional (com a sua Regional) ou como Master;
   - no **cadastro de corretores ativos**: se achar, entra como Corretor, com a Regional do cadastro (D-07);
   - se não achar em nenhum: acesso negado, com a orientação de procurar a sua Regional.
3. O link de acesso continua simulado (validade de 20 min, RN-16).

Para a demonstração, a tela de login mostra atalhos com contas de exemplo (um corretor de SP, um de MG, um Regional de SP, um Regional de MG e o Master). O atalho só preenche o e-mail; o perfil continua sendo decidido pelo cadastro.

Uma mesma pessoa não pode ser corretor e administrador com o mesmo e-mail **(proposta)**. Se estiver na lista de administradores, entra como administrador.

---

## 4. Entidades (o que o sistema guarda)

| Entidade | O que é | Informações principais |
|----------|---------|------------------------|
| **Regional** | Um CRECI regional | sigla, nome, estado |
| **Corretor** | Registro do cadastro de corretores ativos | nome, CRECI, e-mail, Regional, situação (ativo ou inativo) |
| **Administrador** | Quem pode entrar como Regional ou Master | nome, e-mail, perfil, Regional (vazio no Master) |
| **Curso** | O conteúdo: aulas, regras e texto do certificado | título, tipo (Padrão ou Exclusivo), dono (Nacional ou uma Regional), categoria, carga horária, prazo em dias (Padrão), texto do certificado, situação (ativo ou encerrado) |
| **Aula** | Uma aula do curso | ordem, título, vídeo, duração, tem exercício?, PDF ou texto de apoio (opcional, L-11) |
| **Questão** | Pergunta de múltipla escolha de uma aula | enunciado, alternativas, resposta certa |
| **Turma** | Uma edição de curso Exclusivo **(proposta)** | curso, Regional, período de inscrição, período do curso, vagas (L-24), data e local da prova |
| **Matrícula** | A inscrição de um corretor em um curso (ou turma) | corretor, curso, turma (se Exclusivo), data da inscrição, situação (em andamento, aprovado, reprovado), resultado em % |
| **Progresso da aula** | Como o corretor está em cada aula | assistiu?, tentativas do exercício (até 3), maior nota, lembrete enviado?, precisa reassistir? |
| **Nota presencial** | Nota da prova de um aluno do Exclusivo | matrícula, nota em %, quem lançou, quando |
| **Entrega de PTAM** | Cada envio de PDF | matrícula, arquivo, data, situação (Em análise, Concluído, Reapresentar, Rejeitado), parecer, quem analisou |
| **Certificado** | Comprovante de aprovação | matrícula, código de validação, data de emissão |
| **Pedido de alteração** | Pedido do Master para mexer em curso de uma Regional | curso, tipo (criar, editar, excluir), mudanças pedidas, situação (pendente, aceito, recusado), motivo da recusa, datas |
| **Relatório enviado** | Fotografia dos dados que o Regional enviou | Regional, quem enviou, data do envio, período, filtros usados, linhas do relatório |
| **Notificação** | Aviso para um usuário | destinatário, texto, data, lida? |

---

## 5. Como as entidades se ligam

```mermaid
erDiagram
    REGIONAL ||--o{ CORRETOR : "tem"
    REGIONAL ||--o{ ADMINISTRADOR : "tem (Regional)"
    REGIONAL ||--o{ CURSO : "é dona de (cursos regionais)"
    CURSO ||--|{ AULA : "tem"
    AULA ||--o{ QUESTAO : "tem"
    CURSO ||--o{ TURMA : "tem (só Exclusivo)"
    CORRETOR ||--o{ MATRICULA : "faz"
    CURSO ||--o{ MATRICULA : "recebe"
    TURMA ||--o{ MATRICULA : "recebe"
    MATRICULA ||--|{ PROGRESSO_AULA : "tem"
    MATRICULA ||--o| NOTA_PRESENCIAL : "tem"
    MATRICULA ||--o{ ENTREGA_PTAM : "tem"
    MATRICULA ||--o| CERTIFICADO : "gera"
    CURSO ||--o{ PEDIDO_ALTERACAO : "recebe"
    REGIONAL ||--o{ RELATORIO_ENVIADO : "envia"
```

Em palavras:

- Todo **curso** tem um dono: **Nacional** (do Master) ou **uma Regional**.
- Curso **Exclusivo** é sempre de uma Regional e acontece em **turmas**. Curso **Padrão** pode ser Nacional ou de uma Regional e não tem turma.
- O corretor só vê e só se inscreve em cursos **Nacionais** ou da **sua Regional** (L-14).
- Uma **matrícula** liga um corretor a um curso (e à turma, no Exclusivo).
- O corretor pode ter várias matrículas no mesmo curso ao longo do tempo (depois de reprovar), mas **só uma em andamento** e **nenhuma nova depois de aprovado** (RN-12, RN-13).
- No Exclusivo, o reprovado pode se inscrever em **outra turma** do mesmo curso, mas não na mesma (L-09).
- Cada aula pode ter **até 3 tentativas** de exercício; vale a maior nota (L-21).
- Uma matrícula pode ter **várias entregas de PTAM** (reapresentações sem limite, L-12), mas só uma em análise de cada vez.
- O **certificado** só existe para matrícula aprovada, e cada um tem um código único.

---

## 6. Fluxos entre perfis

### Master altera curso de uma Regional (D-02)
1. O Master abre o curso na pasta da Regional e faz a mudança (criar, editar ou excluir).
2. A mudança **não vale ainda**: vira um pedido pendente, e o Regional recebe uma notificação.
3. O Regional vê o que muda (antes e depois) e **aceita** ou **recusa**, com motivo.
4. Se aceitar, a mudança é aplicada. Nos dois casos, o Master é notificado.

Enquanto houver pedido pendente, o curso não aceita outro pedido **(proposta)**. O Regional continua podendo editar o curso, e o pedido mostra o aviso de que o curso mudou.

### Prova presencial (D-03)
1. O Regional agenda data e local da prova da turma.
2. Os alunos da turma veem a data e o local em Meus Cursos e recebem uma notificação.
3. Depois da prova, o Regional lança as notas (uma a uma ou por planilha).
4. O sistema decide sozinho: **60 % ou mais**, aprovado e certificado emitido; **abaixo**, reprovado e perde o acesso à turma.
5. A nota pode ser corrigida pelo Regional; a correção fica registrada (quem, quando, nota antiga) (RNF-06).

### PTAM
1. O corretor envia o PDF; a entrega fica "Em análise".
2. O Master analisa: **Concluído** (aprovado), **Reapresentar** (ajustes técnicos, o corretor corrige e envia de novo) ou **Rejeitado** (não atende aos critérios principais).
3. Em "Reapresentar", o corretor pode enviar de novo, sem limite de vezes.

### Relatórios (D-04)
1. O Regional gera o relatório da sua Regional (filtros por curso, período e resultado).
2. Ao clicar em **Enviar ao Master**, o sistema guarda uma fotografia dos dados naquele momento.
3. O Master vê a lista de relatórios recebidos (Regional, data, período) e abre cada um. Os dados não mudam depois de enviados.

---

## 7. Regras de proteção dos dados

- **Curso com alunos não é excluído**, só **encerrado**: sai do catálogo, mas o histórico, as notas e os certificados continuam. Só curso sem nenhuma matrícula pode ser excluído de verdade.
- **Vagas** de uma turma não podem ficar abaixo do número de inscritos.
- Mudança nas **aulas** de um curso com alunos em andamento: não se pode apagar aula já feita por algum aluno **(proposta)**.
- O Regional não consegue agir em dado de outra Regional, mesmo digitando o endereço da tela.

---

## 8. O que muda no protótipo em relação a hoje

| Hoje | Depois |
|------|--------|
| Login: escolhe perfil e Regional na tela | Login só pelo e-mail; o perfil vem do cadastro |
| Só o Master cria curso | Regional cria os da sua Regional; Master cria os nacionais e pede alteração nos regionais |
| Catálogo do Master numa lista só | Pastas: Nacional + uma por Regional |
| Notas presenciais com o Master, sem ligação com a matrícula | Regional agenda a prova e lança notas; a nota aprova ou reprova o aluno |
| Relatórios ao vivo para os dois administradores | Regional gera e envia; Master lê os recebidos |
| "Validar certificado" no menu dos administradores | Página pública, a partir da tela de login |
| Cada turma Exclusiva é um curso separado | Curso Exclusivo com turmas **(proposta)** |
| Aula só com vídeo | Vídeo + PDF ou texto de apoio opcional |
| Permissões espalhadas pelas telas | Uma tabela só (seção 2), conferida pelos testes |

---

## 9. Pontos para você confirmar

1. **Turmas:** o curso Exclusivo passa a ter turmas (um curso, várias turmas), em vez de cada turma ser um curso separado?
2. **Master e relatórios dos cursos nacionais:** o Master pode gerar relatório dos cursos nacionais (que são dele), já que eles não são de nenhuma Regional? Se não, quem relata o andamento dos cursos nacionais?
3. **Mais de um Regional por Regional:** uma Regional pode ter mais de um Administrador Regional?
4. **Pedido pendente:** um curso só pode ter um pedido do Master pendente de cada vez?
