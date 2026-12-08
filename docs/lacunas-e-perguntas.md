# Lacunas e Perguntas — Agenda de Alinhamento

Perguntas construtivas para o gestor, originadas das contradições e omissões encontradas nos PPTX (D1 = Projeto, D2 = Telas). Cada pergunta traz a **evidência**, a **hipótese de trabalho** usada no protótipo enquanto não houver resposta e o **impacto** de errar.

Prioridade: **P1** bloqueia regra central · **P2** afeta uma tela ou fluxo · **P3** detalhe.

## Pauta da Reunião com o Stakeholder

| # | Pri. | Tema | Pergunta | Evidência | Hipótese adotada no protótipo | Resposta | Status |
|---|------|------|----------|-----------|-------------------------------|----------|--------|
| L-01 | P1 | Liberação das aulas | Em curso Padrão, a próxima aula libera **no dia seguinte**, **24 h após o exercício anterior** ou **ao concluir o exercício**? | D1 s2: "Aula 1 no dia seguinte à inscrição; seguintes condicionadas à conclusão da atividade anterior". D2 s5: "disponibilizada após 24 horas da realização do exercício da aula anterior" | Aula 1 no dia seguinte; demais 24 h após o exercício anterior | **Gestor (1ª reunião, ~24/11/2026):** a próxima aula libera logo que o aluno conclui o exercício da anterior, sem espera de 24 h | Respondido |
| L-02 | P1 | Perfis | O perfil **Revisor** existe como perfil separado? Hoje D1 lista Administrador/Revisor/Regional e D2 mostra só "admin master" e "admin da Regional". Quem analisa PTAM e edita notas de prova? | D1 s7; D2 s15, s23, s29 | 3 perfis no protótipo (Corretor, Admin Master, Admin Regional); Revisor **não** implementado | **Gestor (1ª reunião, ~24/11/2026):** não haverá perfil Revisor separado; análise de PTAM e edição de notas ficam com os administradores. **Nicolas, 01/12/2026:** PTAM com o Master; notas da prova presencial com o Regional (ver D-03) | Respondido |
| L-03 | P1 | Prazo da atividade | O que acontece se o aluno não fizer o exercício em **48 h**? Perde a aula, reprova, ou o prazo só vale como lembrete? | D1 s2: "48h após disponibilização" sem consequência | Apenas aviso visual; sem bloqueio | **Gestor (1ª reunião, ~24/11/2026):** após 48 h sem fazer o exercício, o aluno recebe um lembrete. **Nicolas, 01/12/2026:** se não fizer em 24 h após o lembrete, precisa reassistir a aula. Regra mantida como decisão de projeto do protótipo; ainda não foi apresentada ao gestor | Respondido |
| L-04 | P1 | Certificado | Em curso Padrão o certificado sai **ao terminar a última aula** (D1) ou **quando o prazo do curso encerra** e o sistema analisa o aproveitamento (D2)? | D1 s2 vs D2 s5 e s7 | Certificado ao concluir a última aula com ≥ 60 % | **Gestor (1ª reunião, ~24/11/2026):** o certificado sai assim que o aluno conclui a última aula (confirma a hipótese) | Respondido |
| L-05 | P1 | Escala da nota | A nota é **percentual** (aprovação ≥ 60 %) ou **0 a 10**? A tela de edição de nota mostra "5.33". Então 60 % = 6,0? | D1 s2; D2 s22 | Exercícios em %; prova presencial em 0–10 (mínimo 6,0) | **Gestor (1ª reunião, ~24/11/2026):** nota em porcentagem; aprova com 60 %. **Nicolas, 30/11/2026:** a prova presencial também passa a ser em porcentagem | Respondido |
| L-06 | P2 | Prova presencial | Quem **agenda** a prova (aluno ou Regional) e onde? A tela 2 fixa "Sede do CRECISP, Rua Pamplona, 1200", mas D1 diz "agendada pela Regional" | D1 s2; D2 s7 | Local e data por Regional, definidos pela Regional | **Nicolas, 01/12/2026:** o Administrador Regional agenda a prova (data e local) e também lança as notas (confirma a hipótese) | Respondido |
| L-07 | P2 | Certificados | A tela "Meus Certificados" só tem imagem. Existe **validação pública** do certificado (código/QR)? Isso consta no briefing mas não no texto dos PPTX | Briefing; D2 s4, s14 | Página pública de validação por código | **Nicolas, 01/12/2026:** sim, validação por código, feita pelo corretor em Meus Certificados. Sai do menu dos administradores; não há validação na tela de login | Respondido |
| L-08 | P1 | Login e elegibilidade | (a) Como o corretor **sem e-mail @creci.org.br** entra ("Não lembrou ou não possuo")? (b) O sistema consulta o cadastro oficial para confirmar que é corretor **ativo**? | D2 s1; D1 s2 | Só `@creci.org.br`; sem fluxo alternativo | **Gestor (1ª reunião, ~24/11/2026):** o e-mail @creci.org.br é obrigatório; sem ele o corretor não entra. **Nicolas, 01/12/2026:** parte (b) é decisão de projeto do protótipo; o login confere o e-mail num cadastro simulado de corretores ativos (ver D-07) | Respondido |
| L-09 | P2 | Reprovação em Exclusivo | Reprovado em turma exclusiva pode **refazer em outra turma** do mesmo curso? D1 só diz "perde o acesso na turma reprovada" | D1 s2 | Pode refazer em nova turma | **Nicolas, 01/12/2026:** sim, pode fazer o curso em outra turma (confirma a hipótese) | Respondido |
| L-10 | P3 | Tutorial | Qual o conteúdo do tutorial (passos, vídeo, texto)? É exibido no 1º acesso ou sempre acessível? | D1 s3; D2 s1–s2 (imagem) | Tutorial curto acessível a qualquer momento | — | Aberto |
| L-11 | P2 | Conteúdo da aula | Quais **tipos de conteúdo** a aula suporta (só vídeo, texto, PDF de apoio)? As telas D2 s9–s12 só têm imagem | D2 s9–s12 | Vídeo + exercício | **Nicolas, 01/12/2026:** a aula é um vídeo. Quem cria ou edita o curso pode, se quiser, adicionar um PDF ou um texto de apoio | Respondido |
| L-12 | P2 | Fluxo do PTAM | (a) Quantas **reapresentações** são permitidas e em que prazo? (b) Diferença entre *Rejeitado* e *Reapresentar*? (c) Tamanho máximo do PDF? | D2 s23 | Reapresentação ilimitada; Rejeitado encerra | **Nicolas, 01/12/2026:** (a) sem limite de reapresentações. (b) *Concluído*: aprovado, o corretor pode receber o certificado; *Reapresentar*: há ajustes técnicos, o corretor corrige e envia de novo; *Rejeitado*: não atende aos critérios principais. (c) não definido | Respondido (c em aberto) |
| L-13 | P2 | Importação XLSX | (a) O que é a coluna "Diploma"? (b) A importação **gera** certificados para todas as linhas, ou só confirma notas? (c) E linhas com erro? | D2 s21 | Importa notas e libera certificados dos aprovados; erros listados | — | Aberto |
| L-14 | P2 | Padrão regional | Curso Padrão pode ser "Regional". Isso restringe o catálogo pela **Regional do aluno** (vinda de onde: CRECI do cadastro)? | D1 s2 | Regional do cadastro do corretor | **Nicolas, 01/12/2026:** sim. O corretor escolhe a Regional no login, como no EAD real, e o sistema confere no cadastro se ele é dessa Regional (ver D-06) | Respondido |
| L-15 | P2 | Migração | Os dados do Moodle (histórico, certificados já emitidos, alunos em andamento) serão **migrados**? | — (não consta) | Fora do protótipo | **Nicolas, 01/12/2026:** não haverá migração dos dados do Moodle | Respondido |
| L-16 | P2 | Vídeos | Onde ficam hospedados os vídeos (servidor próprio, YouTube não listado, Vimeo)? | — (não consta) | Vídeo simulado | **Nicolas, 01/12/2026:** os vídeos ficam dentro da própria plataforma, exibidos na tela da aula. Isso entra no comparativo de custos (armazenamento e transmissão). No protótipo, o vídeo é enviado em MP4 ou WebM, até 2 GB, e o PDF de apoio até 20 MB (limites propostos, a validar) | Respondido (limites em aberto) |
| L-17 | P3 | Estatísticas | Quais indicadores compõem "Estatísticas Gerais"? A tela é imagem | D2 s28 | Totais por curso e por resultado | — | Aberto |
| L-18 | P3 | Edições | Cursos com "Edição 315/316" são as **turmas** dos Exclusivos? Como são numeradas? | D2 s31 | Edição = turma | — | Aberto |
| L-19 | P3 | Status "Habilitado para Prova" | Qual regra torna o aluno habilitado (concluir todas as aulas? mínimo de nota?) | D2 s31 | Concluiu todas as aulas online | **Nicolas, 01/12/2026 (decisão de projeto):** habilitado = concluiu todas as aulas on-line da turma; só habilitado recebe nota da prova | Respondido |
| L-20 | P2 | Dados reais nos slides | O slide D2 s23 parece conter nomes e e-mails **reais** de corretores. Podem ser usados na apresentação? | D2 s23 | Protótipo usa só dados fictícios | — | Aberto |

### Perguntas surgidas ao corrigir o protótipo

| # | Pri. | Tema | Pergunta | Hipótese adotada no protótipo | Status |
|---|------|------|----------|-------------------------------|--------|
| L-21 | P1 | Tentativas | O aluno pode **refazer** um exercício? Se pode, vale a 1ª nota ou a melhor? Como a nota final é a soma de todos os acertos, tentativas ilimitadas tornariam a reprovação impossível | **Uma tentativa por exercício** | **Respondido pelo gestor (1ª reunião, ~24/11/2026):** 3 tentativas por exercício; vale a maior nota |
| L-22 | P2 | Regional na inscrição | No curso exclusivo, o aluno **escolhe a Regional** na inscrição (D2 s6)? O protótipo pede a Regional já no login, como o EAD antigo | Regional escolhida no login | **Respondido (Nicolas, 01/12/2026):** a Regional continua sendo escolhida no login, como no EAD real, e é conferida no cadastro (ver D-06) |
| L-23 | P2 | Admin Regional | O Admin Regional também avalia PTAM? D1 diz que a Regional tem "relatórios e navegação"; quem avalia upload é o Revisor | Admin Regional avalia PTAM da sua Regional (por falta do perfil Revisor) | **Respondido (Nicolas, 30/11/2026):** só o Administrador Master analisa PTAM |
| L-24 | P3 | Vagas | Turma exclusiva tem **limite de vagas**? Não consta nos PPTX | Limite de vagas mantido como proposta | **Respondido (Nicolas, 01/12/2026):** sim; quem cria o curso define o limite de vagas |

| L-25 | P2 | Falta na prova presencial | O que acontece com o aluno que **não comparece** à prova presencial? Como a presença é conferida? Não consta nos PPTX | Até 08/12/2026, o aluno ficava "Habilitado para prova" sem nota, para sempre | **Nicolas, 08/12/2026 (decisão de projeto, a validar com o gestor):** a presença é conferida no local pela Regional (documento e lista de presença). No sistema, o Administrador Regional marca o aluno como **Ausente**: sem justificativa, ele é reprovado na turma e pode se inscrever em outra; com justificativa, a Regional remarca a prova só para ele, **uma vez** |

## Decisões de estrutura dos perfis (01/12/2026)

Decisões do Nicolas para organizar os perfis na v2.0. O detalhamento fica em [perfis-e-entidades.md](perfis-e-entidades.md).

| # | Decisão |
|---|---------|
| D-01 | O **Administrador Regional** cria, edita e exclui cursos **só da sua Regional**. |
| D-02 | O **Administrador Master** vê todos os cursos, separados em pastas por Regional. Pode criar, editar e excluir cursos de uma Regional **somente com o aceite** do Administrador Regional responsável. Os cursos nacionais (válidos para todas as Regionais) pertencem ao Master. |
| D-03 | O Administrador Regional agenda a prova presencial e lança as notas dos alunos da sua Regional. |
| D-04 | O Administrador Regional **envia** os relatórios da sua Regional ao Master. O Master vê **só os relatórios enviados**, não os dados ao vivo das Regionais. |
| D-05 | A validação de certificado por código fica só em Meus Certificados, do corretor. Sai do menu dos administradores. _Revisada em 01/12/2026: a primeira versão criava uma validação pública na tela de login, que foi retirada._ |
| D-06 | O login continua como no EAD real: a pessoa escolhe a Regional, o perfil e informa o e-mail. O sistema confere se o e-mail está cadastrado para esse perfil e essa Regional (corretores no cadastro de corretores ativos; administradores na lista mantida pelo Master, inclusive o Master, que também tem a sua Regional). Se não combinar, o acesso é negado. _Revisada em 01/12/2026: a primeira versão tirava a escolha de perfil e Regional._ |
| D-07 | O corretor só entra se o e-mail estiver no cadastro de corretores ativos (simulado no protótipo). |
| D-08 | O Master pode **transformar um administrador em Corretor**, quando a pessoa é destituída do cargo. A conta sai da lista de administradores e passa a entrar como Corretor da mesma Regional, com o mesmo e-mail (04/12/2026). No protótipo o número do CRECI dessa pessoa é fictício. |

## Inconsistências editoriais (sem pergunta, só correção)

- D2 s18, tela do certificado: aparece o texto "Digite seu e-mail @creci.org.br" junto ao botão "Atualizar texto". Provável resto copiado da tela de login. Vamos ignorar.
- D1 s2: cabeçalho diz "Padrão / Exclusivo", mas o texto da aprovação mistura "turma" e "curso". Usamos "turma" para Exclusivo e "curso" para Padrão.

## Pontos Pendentes

1. Apresentar ao gestor as decisões de projeto do Nicolas: reassistir a aula (L-03), cadastro de corretores ativos (L-08 b) e a estrutura dos perfis (D-01 a D-07).
2. Perguntas ainda abertas, de menor prioridade: L-10, L-13, L-17, L-18, L-19, L-20 e o tamanho máximo do PDF (L-12 c).
3. Confirmar com o gestor o conteúdo das telas que só existem como imagem (Meus Certificados, estatísticas).
4. Apresentar as seis ideias de outras plataformas já colocadas no protótipo (seção 11 de [perfis-e-entidades.md](perfis-e-entidades.md)) e as decisões que vieram com elas: avaliação sem o nome do aluno, avaliação só depois da aprovação e limite de 1 MB para a legenda.
5. Perguntar se o certificado deve ter QR code com página pública de conferência. Hoje não tem (D-05), e por isso o certificado no LinkedIn sai sem link para conferir.
6. Administrador transformado em Corretor (D-08): confirmar de onde vem o número do CRECI dessa pessoa no sistema real (cadastro do CRECI) e o que fazer se ela não for corretora ativa.
7. Tela "Atividades dos cursos" do Master (chamada "Pareceres PTAM" até 04/12/2026): ela vem do slide 23 de "Telas e navegação" ("Gerenciar Atividades de Cursos", RF-26), que é a fila dos trabalhos em PDF enviados pelos alunos dos cursos exclusivos. Não é o sistema PTAM. O nome foi trocado em 04/12/2026 para seguir o slide e não confundir; confirmar com o gestor se a tela continua assim. Em 08/12/2026, as telas passaram a dizer "trabalho do curso" (ou "trabalho em PDF") no lugar de "PTAM": é uma atividade de avaliação do curso exclusivo, e o PTAM é só o exemplo de trabalho do curso de avaliação imobiliária. Neste documento e nos outros, "PTAM" continua sendo o nome dessa entrega.
8. Falta na prova presencial (L-25): confirmar com o gestor as duas saídas (reprovar sem justificativa; remarcar uma vez com justificativa), quais justificativas a Regional aceita e se há prazo para apresentá-las.
