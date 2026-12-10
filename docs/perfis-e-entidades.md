# Perfis e Entidades

_Versão 1 · aprovada pelo Nicolas em 01/12/2026 · atualizada em 02/12/2026 (matrículas por corretor e perguntas dos exercícios, ver seção 10), em 03/12/2026 (seção 11), em 08/12/2026 (falta na prova, mínimo de 60% por exercício e pedidos dos corretores) e em 10/12/2026 (revisão geral, ver seção 12)_

Este documento é a **regra do protótipo**: o que cada perfil pode fazer, quais informações o sistema guarda e como elas se ligam. As telas e as permissões do código seguem o que está escrito aqui. Se uma regra mudar, ela muda **primeiro aqui** e depois no código.

Base: respostas do gestor na 1ª reunião e decisões D-01 a D-07 em [lacunas-e-perguntas.md](lacunas-e-perguntas.md).

**Sobre o nome "PTAM":** neste documento, PTAM é o trabalho em PDF que alguns cursos exclusivos pedem como parte da avaliação (RF-16; o parecer de avaliação é o exemplo dos slides). Não é o sistema PTAM do CRECI. Desde 08/12/2026, as telas do protótipo chamam essa entrega de **"trabalho do curso"**; as chaves do código (`ptam.enviar`, `ptam.analisar`) não mudaram.

Todos os detalhes que não tinham sido discutidos foram propostos neste documento e aprovados pelo Nicolas em 01/12/2026 (ver seção 9).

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

Quem é: funcionário de uma Regional (ex.: CRECI-SP). Ligado a **uma** Regional. Uma Regional pode ter mais de um Administrador Regional.

Responsabilidades:
- Criar, editar, encerrar e excluir os cursos **da sua Regional** (D-01).
- Responder aos pedidos do Master para alterar cursos da sua Regional (aceitar ou recusar).
- Responder aos pedidos dos corretores sobre os cursos da sua Regional: revisão de nota, remarcação de prova e outros assuntos (L-27, proposta a validar).
- Agendar a prova presencial das turmas da sua Regional e lançar as notas (D-03).
- Gerar e **enviar** os relatórios da sua Regional ao Master (D-04).

O que vê: tudo que é da sua Regional (cursos, turmas, alunos, notas). Não vê nada de outras Regionais.

### Administrador Master

Quem é: a administração central do EAD. Também é ligado a uma Regional (a sua), que escolhe no login; isso não limita o que ele vê.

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
| Criar, editar, encerrar, excluir curso | `curso.gerenciar` | — | Só da sua Regional | Só os nacionais |
| Pedir criação, alteração ou exclusão de curso de uma Regional | `curso.pedir` | — | — | Sim (vale só depois do aceite do Regional) |
| Responder pedido de alteração | `pedido.responder` | — | Sim (da sua Regional) | — |
| Abrir pedido (Meus Pedidos) | `solicitacao.criar` | Sim | — | — |
| Responder pedido de corretor sobre o cadastro (mudar de Regional, corrigir e-mail) | `solicitacao.cadastro` | — | — | Sim |
| Responder pedido de corretor sobre curso (revisão de nota, remarcar prova, outros) | `solicitacao.curso` | — | Sim (da sua Regional) | — |
| Agendar prova presencial | `prova.agendar` | — | Sim (da sua Regional) | — |
| Lançar e corrigir nota presencial | `prova.notas` | — | Sim (da sua Regional) | — |
| Analisar PTAM | `ptam.analisar` | — | — | Sim |
| Gerar relatório | `relatorio.gerar` | — | Sim (da sua Regional) | Sim (só cursos nacionais) |
| Enviar relatório ao Master | `relatorio.enviar` | — | Sim | — |
| Ler relatórios recebidos | `relatorio.receber` | — | — | Sim |
| Gerenciar administradores | `usuarios.gerenciar` | — | — | Sim |
| Validar certificado por código | `certificado.meus` (mesma tela) | Sim, em Meus Certificados (D-05) | — | — |

Regra geral: **o Regional sempre atua só na sua Regional**. Isso vale para tudo o que ele vê e faz, e o sistema confere em toda ação, não só escondendo botões.

---

## 3. Login

O login segue o EAD real: **Regional → perfil → e-mail → link de acesso** (D-06).

1. A pessoa escolhe a Regional e o perfil (Corretor, Administrador Regional ou Administrador Master).
2. Informa o e-mail @creci.org.br.
3. O sistema confere se o e-mail combina com o que foi escolhido:
   - **Corretor:** o e-mail precisa estar no cadastro de corretores ativos daquela Regional (D-07);
   - **Administrador Regional ou Master:** o e-mail precisa estar na lista de administradores, com esse perfil e essa Regional.
4. Se não combinar, o acesso é negado com o motivo (ex.: "Este e-mail está cadastrado na CRECI-SP. Volte e escolha essa Regional.").
5. O link de acesso continua simulado (validade de 20 min, RN-16).

Para a demonstração, ao escolher o perfil, o campo de e-mail já vem com uma conta de exemplo daquela Regional, e a dica abaixo do campo lista as outras contas de exemplo.

Um mesmo e-mail não pode ser de corretor e de administrador. A tela Usuários do Master recusa esse cadastro.

Quando um administrador é destituído do cargo, o Master escolhe **Corretor de Imóveis** no perfil dele, na tela Usuários, e confirma. A conta sai da lista de administradores e passa a entrar como Corretor da mesma Regional, com o mesmo e-mail (D-08). O Master não faz isso com a própria conta.

---

## 4. Entidades (o que o sistema guarda)

| Entidade | O que é | Informações principais |
|----------|---------|------------------------|
| **Regional** | Um CRECI regional | sigla, nome, estado |
| **Corretor** | Registro do cadastro de corretores ativos | nome, CRECI, e-mail, Regional, situação (ativo ou inativo), telefone, data de nascimento, foto |
| **Administrador** | Quem pode entrar como Regional ou Master | nome, e-mail, perfil, Regional, matrícula, telefone, data de nascimento, foto |
| **Curso** | O conteúdo: aulas, regras e texto do certificado | título, tipo (Padrão ou Exclusivo), dono (Nacional ou uma Regional), categoria, carga horária, prazo em dias (Padrão), texto do certificado, situação (ativo ou encerrado) |
| **Aula** | Uma aula do curso | ordem, título, vídeo, duração, tem exercício?, PDF ou texto de apoio (opcional, L-11) |
| **Questão** | Pergunta de múltipla escolha de uma aula, escrita por quem cria ou edita o curso | enunciado, de 2 a 5 alternativas, resposta certa |
| **Turma** | Uma edição de curso Exclusivo. Pertence ao curso, que é de uma Regional | curso, nome, período de inscrição, período do curso, vagas (L-24), situação (aberta ou encerrada), data e local da prova |
| **Matrícula** | A inscrição de um corretor em um curso (ou turma) | corretor, curso, turma (se Exclusivo), Regional do corretor na inscrição, data da inscrição, prazo em dias que valia na inscrição (Padrão), data do resultado, situação (em andamento, aprovado, reprovado), motivo da reprovação, resultado em %, avaliação do curso |
| **Progresso da aula** | Como o corretor está em cada aula | assistiu?, tentativas do exercício (até 3), maior nota, lembrete enviado?, precisa reassistir? |
| **Nota presencial** | Nota da prova de um aluno do Exclusivo | matrícula, nota em %, quem lançou, quando; falta na prova: ausente?, justificativa, nova data (se remarcada), quem registrou |
| **Entrega de PTAM** | Cada envio de PDF | matrícula, arquivo, data, situação (Em análise, Concluído, Reapresentar, Rejeitado), parecer, quem analisou, histórico de envios e análises |
| **Certificado** | Comprovante de aprovação | matrícula, código de validação, data de emissão, nome do corretor, datas e texto como estavam na emissão |
| **Pedido de alteração** | Pedido do Master para mexer em curso de uma Regional | curso, Regional, tipo (criar, editar, encerrar, reabrir, excluir), mudanças pedidas, situação (pendente, aceito, recusado), motivo da recusa, quem pediu e quem respondeu, datas |
| **Pedido de corretor** | Pedido do corretor ao Master ou à Regional (L-27) | corretor, assunto (mudança de Regional, correção de e-mail, revisão de nota, remarcação de prova, outro), destino (Master ou Regional), curso (se houver), texto, situação (pendente, aceito, recusado), resposta, quem respondeu, datas |
| **Relatório enviado** | Fotografia dos dados que o Regional enviou | Regional, quem enviou, data do envio, período, filtros usados, linhas do relatório, avaliações dos cursos (separadas das linhas, sem o nome do aluno) |
| **Notificação** | Aviso para um usuário | destinatário (o corretor; ou o perfil e a Regional, para administradores), texto, data, lida? |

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
- Se duas Regionais oferecem um curso com o mesmo nome (ex.: "Avaliação Imobiliária e PTAM" em SP e no RJ), são **dois cursos**, um de cada Regional, cada um com as suas turmas. Assim cada Regional gerencia o seu (D-01).
- O corretor só vê e só se inscreve em cursos **Nacionais** ou da **sua Regional** (L-14).
- Uma **matrícula** liga um corretor a um curso (e à turma, no Exclusivo).
- O corretor pode ter várias matrículas no mesmo curso ao longo do tempo (depois de reprovar), mas **só uma em andamento** e **nenhuma nova depois de aprovado** (RN-12, RN-13).
- No Exclusivo, o reprovado pode se inscrever em **outra turma** do mesmo curso, mas não na mesma (L-09).
- Cada aula pode ter **até 3 tentativas** de exercício; vale a maior nota (L-21).
- Uma matrícula pode ter **várias entregas de PTAM** (reapresentações sem limite, L-12), mas só uma em análise de cada vez.
- O **certificado** só existe para matrícula aprovada, e cada um tem um código único. O que está escrito nele não muda depois da emissão, mesmo que o curso seja editado.
- **Tudo o que é do aluno pertence à matrícula**: progresso das aulas, nota da prova, PTAM e certificado. Meus Cursos, Prova presencial, Atividades dos cursos (fila de PTAM) e relatórios leem da mesma lista de matrículas, então mostram sempre a mesma coisa.
- As **vagas ocupadas** de uma turma são as matrículas dela.
- A matrícula tem uma **situação**, igual em todas as telas: *Em andamento*, *Habilitado para prova* (concluiu as aulas on-line), *Aguardando PTAM* (a nota da prova já aprova, mas o PTAM ainda não foi aprovado), *Aprovado* ou *Reprovado*.
- A matrícula reprovada **não é apagada**: fica no histórico, com a nota e o PTAM. O PTAM vale para aquela matrícula; em outra turma, o corretor envia de novo.

---

## 6. Fluxos entre perfis

### Master altera curso de uma Regional (D-02)
1. O Master abre o curso na pasta da Regional e faz a mudança: editar, encerrar, reabrir ou excluir. Para criar, escolhe a Regional no campo "Onde o curso fica" da tela Criar curso.
2. A mudança **não vale ainda**: vira um pedido pendente, e só o(s) Administrador(es) Regional(is) daquela Regional recebe(m) a notificação.
3. Na tela **Pedidos**, o Regional vê o que muda (hoje × depois) e **aceita** ou **recusa**. A recusa exige motivo.
4. Se aceitar, a mudança é aplicada. Nos dois casos, o Master é notificado (com o motivo, se recusado).
5. O Master acompanha, na mesma tela Pedidos, a situação de tudo o que pediu.

Enquanto houver pedido pendente, o curso não aceita outro pedido. O Regional continua podendo editar o curso. **Pedido desatualizado não pode ser aceito (10/12/2026):** se o Regional editou o curso depois do pedido, ou se o pedido apagaria aula ou turma que passou a ter alunos, o pedido aparece bloqueado com o motivo, e o Regional só pode recusar; o Master refaz o pedido sobre o curso como está. Pedido de exclusão não pode ser aceito se o curso passou a ter alunos.

### Prova presencial (D-03)
1. O Regional agenda data, horário e local da prova da turma, na tela **Prova presencial**. A data não pode ser antes do início da turma. O aluno não escolhe data.
2. Os alunos da turma veem o agendamento na aula "Prova presencial" e em Meus Cursos, e recebem uma notificação (também se a prova for remarcada).
3. Só recebe nota o aluno **habilitado para prova**: quem concluiu todas as aulas on-line (L-19).
4. Depois da prova, o Regional lança as notas, uma a uma ou por planilha.
5. O sistema decide sozinho: **60 % ou mais**, aprovado (com PTAM aprovado, quando o curso exigir) e certificado emitido; **abaixo**, reprovado e perde o acesso à turma, podendo se inscrever em outra. Com 60 % ou mais e PTAM ainda não aprovado, o aluno fica **Aguardando PTAM**, e o certificado sai quando o Master aprovar o PTAM.
6. O Regional pode corrigir a nota, sempre com motivo. A correção fica registrada (quem, quando, nota antiga, nota nova e motivo) (RNF-06). Uma correção pode aprovar quem tinha reprovado; mas a nota de quem já foi aprovado (certificado emitido) não pode cair abaixo de 60 %.
7. O Master não lança nem corrige notas; acompanha os resultados pelos relatórios enviados.
8. **Falta na prova (L-25, 08/12/2026, a validar com o gestor).** A presença é conferida no local pela Regional (documento e lista de presença). No sistema, o Regional marca o aluno habilitado como **Ausente**, a partir do dia da prova:
   - **sem justificativa:** o aluno é reprovado na turma (motivo: ausência) e pode se inscrever em outra, como quem tira menos de 60 %;
   - **com justificativa:** a Regional remarca a prova só para esse aluno (justificativa, nova data, horário e local). Vale **uma vez**; uma nova falta reprova. O aluno é avisado e vê a nova data;
   - se a justificativa chegar depois da reprovação por falta, a Regional ainda pode remarcar, enquanto o aluno não entrou em outra turma do curso;
   - fica registrado quem marcou, quando e a justificativa (RNF-06).

### PTAM
1. O corretor envia o PDF; a entrega fica "Em análise".
2. O Master analisa: **Concluído** (aprovado), **Reapresentar** (ajustes técnicos, o corretor corrige e envia de novo) ou **Rejeitado** (não atende aos critérios principais).
3. Em "Reapresentar", o corretor pode enviar de novo, sem limite de vezes. "Rejeitado" encerra a matrícula naquela turma como **reprovada**; o corretor é avisado e pode se inscrever em outra turma do curso.
4. Cada envio e cada análise ficam no histórico do PTAM (quem, quando e o quê). O corretor e o Master veem esse histórico.
5. Quando o PTAM é aprovado e a nota da prova já era de 60 % ou mais, o aluno é aprovado e o certificado é emitido.
6. O Master pode reabrir a análise de um PTAM rejeitado; a matrícula volta a valer, se o corretor ainda não entrou em outra turma do curso. PTAM aprovado de quem já recebeu o certificado não é reaberto.

### Inscrição em turma (curso Exclusivo)
1. A turma só aceita inscrição entre a data de abertura e a data de fim das inscrições, e enquanto tiver vaga.
2. Fora do período, o corretor vê quando a próxima turma abre as inscrições (ou que as inscrições foram encerradas).

### Relatórios (D-04)
1. O Regional gera o relatório da sua Regional (filtros por curso, período, resultado e aluno). O relatório mostra também a nota da prova presencial.
2. Ao clicar em **Enviar ao Master**, pode escrever uma observação. O sistema guarda uma fotografia dos dados naquele momento, com os filtros usados. Relatório vazio não é enviado.
3. O Master recebe uma notificação. Na aba **Recebidos das Regionais**, vê a lista (Regional, data, quem enviou, filtros, total), com a marca "novo" até abrir. Os dados não mudam depois de enviados, mesmo que uma nota seja corrigida depois.
4. Na aba **Cursos nacionais**, o Master gera ao vivo o relatório só dos cursos nacionais, que são dele.
5. O Regional vê a lista do que a sua Regional já enviou; não vê os envios de outras Regionais.

---

## 7. Regras de proteção dos dados

- **Curso com alunos não é excluído**, só **encerrado**: sai do catálogo, mas o histórico, as notas e os certificados continuam. Só curso sem nenhuma matrícula pode ser excluído de verdade.
- **Vagas** de uma turma não podem ficar abaixo do número de inscritos.
- Mudança nas **aulas** de um curso com alunos em andamento: não se pode apagar aula já feita por algum aluno.
- O Regional não consegue agir em dado de outra Regional, mesmo digitando o endereço da tela.
- **Perguntas** de um exercício em curso com alunos: o texto e a alternativa certa podem ser corrigidos (valem para as próximas tentativas), mas a quantidade de perguntas das aulas existentes não muda, porque a nota final é acertos ÷ total de questões.
- **Exigir PTAM** não muda depois que o curso tem alunos.
- Cada corretor só vê as próprias matrículas, certificados e avisos.
- Ao sair da conta, filtros, buscas e rascunhos da sessão são apagados; quem entra depois no mesmo navegador não herda nada.

---

## 8. O que muda no protótipo em relação a hoje

| Hoje | Depois |
|------|--------|
| Login: escolhe perfil e Regional, e qualquer e-mail entra | Continua escolhendo perfil e Regional, mas o e-mail é conferido no cadastro |
| Só o Master cria curso | Regional cria os da sua Regional; Master cria os nacionais e pede alteração nos regionais |
| Catálogo do Master numa lista só | Pastas: Nacional + uma por Regional |
| Notas presenciais com o Master, sem ligação com a matrícula | Regional agenda a prova e lança notas; a nota aprova ou reprova o aluno |
| Relatórios ao vivo para os dois administradores | Regional gera e envia; Master lê os recebidos |
| "Validar certificado" no menu dos administradores | Conferência por código só em Meus Certificados, do corretor (D-05) |
| Cada turma Exclusiva é um curso separado | Curso Exclusivo com turmas, dentro da Regional dona do curso |
| Curso só podia ser criado | Curso pode ser editado, encerrado, reaberto e excluído (excluir só sem alunos) |
| Aula só com vídeo | Vídeo + PDF ou texto de apoio opcional |
| Permissões espalhadas pelas telas | Uma tabela só (seção 2), conferida pelos testes |

---

## 9. Decisões aprovadas em 01/12/2026

1. **Turmas:** o curso Exclusivo tem turmas (um curso, várias turmas), sempre dentro da Regional dona do curso.
2. **Relatórios dos cursos nacionais:** o Master gera relatório só dos cursos nacionais, que são dele.
3. **Administradores por Regional:** uma Regional pode ter mais de um Administrador Regional.
4. **Pedido pendente:** um curso só pode ter um pedido do Master pendente de cada vez.
5. Também aprovados: um e-mail não pode ser de corretor e de administrador ao mesmo tempo; aula já feita por algum aluno não pode ser apagada.

---

## 10. Atualização de 02/12/2026 (a validar com o gestor)

Feita a pedido do Nicolas, para o protótipo seguir o desenho das seções 4 e 5.

1. **Matrículas por corretor.** Antes, o protótipo guardava um único progresso, usado por qualquer corretor que entrasse. Agora cada corretor tem as suas matrículas, e o tempo (dias) passa para todas elas.
2. **Situação "Aguardando PTAM".** Nova situação, para a mesma matrícula não aparecer como "Aprovado" numa tela e "Habilitado para prova" em outra.
3. **Perguntas dos exercícios.** Quem cria ou edita o curso escreve as perguntas de cada aula (de 2 a 5 alternativas, uma certa). Antes, todos os exercícios vinham de um banco fixo.
4. **Cadastro do curso.** O formulário passou a ter descrição, categoria e, no Exclusivo, a opção de exigir o envio do PTAM.

As regras novas que isso trouxe (quantidade de perguntas travada em curso com alunos; PTAM não muda em curso com alunos; correção de nota só é barrada abaixo de 60 % para quem já tem certificado) são decisão de projeto e ainda não foram apresentadas ao gestor.

Na mesma data, também a validar com o gestor:

5. **PTAM rejeitado encerra a matrícula** como reprovada, e o corretor pode entrar em outra turma. Antes, o aluno ficava parado, sem poder reenviar nem se inscrever de novo.
6. **Período de inscrição da turma** passou a valer: fora das datas, a turma não aceita inscrição.
7. **Curso Padrão sem nenhuma pergunta:** só aprova quem assistiu a todas as aulas dentro do prazo. Antes, 0 de 0 questões contava como 100 % e aprovava no fim do prazo quem não tinha visto nada.
8. **Protótipo:** os dados ficam guardados no navegador e voltam ao recarregar a página ("Restaurar dados de exemplo" volta ao começo). Não é regra do sistema real, onde os dados ficam no servidor.

## 11. Ideias de outras plataformas de cursos (03/12/2026, a validar com o gestor)

Na primeira reunião, o gestor sugeriu buscar ideias em outros sites de cursos on-line. A lista completa, com as sugestões para o novo EAD, está na [apresentação, seção 05 "Ideias de outras plataformas"](../apresentacao/index.html#ideias). As seis ideias recomendadas já funcionam no protótipo:

1. **Continuar o vídeo de onde parou.** A posição do vídeo fica guardada por pessoa, curso e aula. Recomeça do início se a pessoa mal começou (menos de 5 segundos) ou se estava nos últimos 5 segundos. No vídeo simulado, o play faz o vídeo andar 60 vezes mais rápido.
2. **Avaliação do curso pelo aluno.** Depois de aprovado, o corretor dá uma nota de 1 a 5 e, se quiser, um comentário (até 500 caracteres), e pode alterar depois. A avaliação fica na matrícula. Os administradores veem a nota média por curso no catálogo e, nos relatórios, as notas e os comentários **sem o nome do aluno**. O relatório enviado ao Master leva as avaliações das inscrições enviadas. O CSV do relatório não traz a avaliação, porque ele tem o nome do aluno.
3. **Avise-me quando abrir turma.** No curso Exclusivo sem turma com inscrição aberta e vaga (lotada, fora do período, sem turma ou reprovado nas turmas abertas), o corretor pede o aviso. Quando uma turma passa a aceitar a inscrição dele (turma nova, mais vagas ou período que começou), ele recebe a notificação e sai da lista. O Administrador Regional vê quantos esperam no cartão do curso e ao editar as turmas. Curso encerrado não avisa.
4. **Colocar a prova presencial na agenda.** Na aula da prova e em Meus Cursos: Google Agenda, Outlook ou arquivo .ics (abre no celular e no Outlook do computador, com lembrete um dia antes). O horário vai sem fuso: vale o horário local do corretor, que está na Regional da prova. A duração é a da aula presencial do curso.
5. **Compartilhar o certificado no LinkedIn.** Abre o formulário "Adicionar licença ou certificado" do perfil do corretor, já preenchido com o curso, o CRECI da Regional, o mês e o ano e o código. Como não há página pública de validação (D-05), o LinkedIn mostra o código, mas não um link para conferir.
6. **Legendas e transcrição.** Quem cria ou edita o curso envia a legenda de cada aula (.vtt ou .srt, até 1 MB). A legenda aparece sobre o vídeo (botão CC), e a transcrição da aula é montada a partir dela, com o tempo de cada trecho. Clicar num trecho leva o vídeo até ele.

Decisões de projeto que vieram com as ideias e ainda não foram apresentadas ao gestor: avaliação sem o nome do aluno para os administradores; avaliação só depois da aprovação; limite de 1 MB para a legenda.

---

## 12. Revisão geral de 10/12/2026 (a validar com o gestor)

Regras propostas pelo Nicolas na revisão do protótipo. Todas estão aplicadas e testadas; as perguntas correspondentes estão em [lacunas-e-perguntas.md](lacunas-e-perguntas.md).

1. **Início e fim da turma exclusiva (L-28).** As aulas abrem a partir do primeiro dia da turma, mesmo para quem se inscreveu antes. Depois do último dia, quem não concluiu as aulas on-line é reprovado na turma e pode se inscrever em outra. Quem concluiu (habilitado) continua esperando a prova ou a nota.
2. **Data da prova (L-29).** Nota e falta só são registradas a partir do dia da prova do aluno (a da turma ou a remarcada), e só para quem concluiu as aulas on-line até esse dia; quem conclui depois recebe uma nova data. A nota é um número inteiro de 0 a 100. A remarcação com justificativa vale uma vez e pode ser feita antes da data.
3. **Prazo do curso Padrão (L-30).** O prazo de cada matrícula é o que valia na inscrição. Mudar o prazo do curso vale para as novas inscrições. Cinco dias antes do fim, o aluno recebe um aviso.
4. **Regional da matrícula (L-35).** A matrícula guarda a Regional do corretor no dia da inscrição, e é ela que vale nos relatórios, mesmo que o corretor mude de Regional depois.
5. **Curso com alunos.** Aula ou turma com alunos não é apagada, as vagas não ficam abaixo dos inscritos, a quantidade de perguntas de uma aula já feita não muda, e curso exclusivo com alunos em andamento não ganha aula nova. Vale ao salvar a edição e ao aceitar um pedido do Master.
6. **Trabalho devolvido.** Enquanto o corretor não reenvia o trabalho marcado como "Reapresentar", a análise fica só para leitura.
7. **Dados do perfil.** Telefone, data de nascimento e foto pertencem à conta da pessoa (corretor ou administrador).
8. **Avaliações anônimas.** O quadro de avaliações não é filtrado pela busca por nome do aluno, o relatório enviado guarda as avaliações separadas das linhas dos alunos, e curso com menos de 3 aprovados no relatório não mostra as avaliações (L-36).

Ficaram como estão, à espera de decisão do gestor (L-31 a L-34): certificado no fim do prazo com 60% sem todas as aulas concluídas, reassistir a aula sem limite de vezes, trabalho em PDF sem data limite e carga horária informada livremente.
