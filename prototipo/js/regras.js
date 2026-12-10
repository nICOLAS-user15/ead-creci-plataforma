/*
 * Regras de negócio da Plataforma EAD CRECI.
 *
 * Funções puras: não acessam a página nem o estado global. Recebem dados e devolvem decisões.
 * No sistema real, estas funções serão o núcleo do back-end. Aqui rodam no navegador e também
 * no Node (tests/regras.test.js), o que permite testar cada regra sem abrir a tela.
 *
 * Origem das regras: docs/requisitos.md (RN-xx).
 * Premissas ainda sem resposta do gestor: docs/lacunas-e-perguntas.md.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.Regras = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const APROVACAO_MINIMA_PCT = 60;     // RN-10: pelo menos 60% no Resultado Final
    const QUESTOES_POR_EXERCICIO = 3;    // quantidade nos cursos de exemplo; quem cria o curso escreve quantas quiser
    const TENTATIVAS_POR_EXERCICIO = 3;  // L-21: 3 tentativas; vale a maior nota
    const ATRASO_PRIMEIRA_AULA_DIAS = 1; // RN-04: a Aula 1 abre no dia seguinte à inscrição
    const PRAZO_ATIVIDADE_HORAS = 48;    // RN-06: depois disso o aluno recebe um lembrete (L-03)
    const PRAZO_APOS_LEMBRETE_HORAS = 24; // L-03 (proposta): sem exercício 24 h após o lembrete, reassiste a aula
    const LEMBRETE_APOS_DIAS = PRAZO_ATIVIDADE_HORAS / 24;
    const REASSISTIR_APOS_DIAS = (PRAZO_ATIVIDADE_HORAS + PRAZO_APOS_LEMBRETE_HORAS) / 24;

    /* Percentual com arredondamento só para exibição. */
    function percentual(acertos, total) {
        return total > 0 ? Math.round((acertos / total) * 100) : 100;
    }

    /* RN-10 sem erro de arredondamento: 59,6% NÃO pode virar 60%.
       Compara inteiros: acertos/total >= 60/100  <=>  acertos*100 >= 60*total */
    function aprovadoPadrao(acertos, total) {
        if (total <= 0) return true;
        return acertos * 100 >= APROVACAO_MINIMA_PCT * total;
    }

    /* RN-09 (Exclusivo): resultado = nota da prova presencial, em porcentagem (L-05). */
    function aprovadoExclusivo(nota) {
        if (nota === null || nota === undefined || nota === '' || Number.isNaN(Number(nota))) return false;
        return Number(nota) >= APROVACAO_MINIMA_PCT;
    }

    /* RN-04: dia em que a aula `idx` é liberada.
       - Aula 1: dia seguinte à inscrição.
       - Demais: assim que o aluno conclui o exercício da anterior (L-01).
       `aulas` = [{ concluidaDia: number|null }, ...]  (dia simulado em que concluiu)
       `inicioTurmaDia` (só Exclusivo, L-28): as aulas não abrem antes do início da turma, mesmo para quem
       se inscreveu antes. Quem entra com a turma já começada segue a regra normal (dia seguinte à inscrição).
       Retorna Infinity enquanto a anterior não foi concluída. */
    function diaLiberacaoAula(idx, inscricaoDia, aulas, inicioTurmaDia = null) {
        const primeira = Math.max(inscricaoDia + ATRASO_PRIMEIRA_AULA_DIAS, inicioTurmaDia == null ? -Infinity : inicioTurmaDia);
        if (idx === 0) return primeira;
        const anterior = aulas[idx - 1];
        if (!anterior || anterior.concluidaDia === null || anterior.concluidaDia === undefined) return Infinity;
        return Math.max(primeira, anterior.concluidaDia);
    }

    /* L-21: melhor tentativa de um exercício. `tentativas` = [{ acertos }, ...] */
    function melhorTentativa(tentativas) {
        return (tentativas || []).reduce((melhor, t) => (!melhor || t.acertos > melhor.acertos ? t : melhor), null);
    }

    function tentativasRestantes(tentativas) {
        return Math.max(0, TENTATIVAS_POR_EXERCICIO - (tentativas || []).length);
    }

    /* L-26 (proposta do Nicolas, 08/12/2026, a validar com o gestor): a aula só é concluída, e a próxima
       só abre, quando o exercício atinge 60%. Abaixo disso, o aluno refaz enquanto tiver tentativas;
       usadas as 3 sem atingir 60%, precisa reassistir a aula e ganha 3 novas tentativas.
       `tentativas` = as da rodada atual. Devolve 'atingiu' | 'refazer' | 'reassistir'. */
    function situacaoExercicio(tentativas, totalQuestoes) {
        const melhor = melhorTentativa(tentativas);
        if (melhor && aprovadoPadrao(melhor.acertos, totalQuestoes)) return 'atingiu';
        return tentativasRestantes(tentativas) > 0 ? 'refazer' : 'reassistir';
    }

    /* RN-06 / L-03: situação do prazo de um exercício ainda não feito.
       `inicioDia` = dia em que o prazo começou a contar (liberação da aula, ou o dia
       em que o aluno reassistiu a aula). Dias simulados inteiros: 48 h = 2 dias.
       Devolve 'no-prazo' | 'lembrete' | 'reassistir'. */
    function situacaoPrazoAtividade(inicioDia, diaAtual) {
        const dias = diaAtual - inicioDia;
        if (dias >= REASSISTIR_APOS_DIAS) return 'reassistir';
        if (dias >= LEMBRETE_APOS_DIAS) return 'lembrete';
        return 'no-prazo';
    }

    /* RN-07: último dia de participação em curso Padrão. */
    function diaLimiteCurso(inscricaoDia, prazoDias) {
        return inscricaoDia + prazoDias;
    }

    /* RN-07: o aluno é avisado quando faltam poucos dias para o prazo do curso Padrão acabar.
       Devolve true só no dia do aviso (uma vez), e só se o curso durar mais do que o próprio aviso. */
    const AVISO_PRAZO_DIAS = 5;
    function diaDeAvisarPrazo(diaAtual, inscricaoDia, prazoDias) {
        return Number(prazoDias) > AVISO_PRAZO_DIAS && diaAtual === diaLimiteCurso(inscricaoDia, prazoDias) - AVISO_PRAZO_DIAS;
    }

    /* RN-09 a RN-13 para curso PADRÃO.
       Entrada: { acertos, totalQuestoes, aulasConcluidas, totalAulas,
                  diaAtual, inscricaoDia, prazoDias, podeMelhorar }
       `acertos` soma a MELHOR tentativa de cada exercício (L-21).
       `totalQuestoes` conta TODAS as questões do curso: o que não foi
       respondido conta como erro (RN-09: "total de questões de todos os exercícios").
       `podeMelhorar` = ainda resta tentativa em algum exercício que não está com 100%.
       - Concluiu a última aula com 60% ou mais: aprovado na hora (L-04).
       - Concluiu abaixo de 60% mas ainda pode refazer: continua em andamento.
       - Prazo encerrado, ou abaixo de 60% sem tentativas: decide pelo aproveitamento.
       Saída: { status: 'andamento'|'aprovado'|'reprovado', pct, motivo } */
    function avaliarPadrao(e) {
        const concluiuTudo = e.aulasConcluidas >= e.totalAulas;
        const prazoEncerrado = e.diaAtual > diaLimiteCurso(e.inscricaoDia, e.prazoDias);
        // Curso sem nenhuma pergunta: não há aproveitamento para medir, então vale ter assistido a todas as aulas.
        // Sem isso, 0 de 0 questões daria 100% e o aluno seria aprovado no fim do prazo sem ter visto nada.
        const semQuestoes = !(e.totalQuestoes > 0);
        const pct = semQuestoes ? percentual(e.aulasConcluidas, e.totalAulas) : percentual(e.acertos, e.totalQuestoes);
        const ok = semQuestoes ? concluiuTudo : aprovadoPadrao(e.acertos, e.totalQuestoes);

        if (prazoEncerrado) return { status: ok ? 'aprovado' : 'reprovado', pct, motivo: 'prazo-encerrado' };
        if (concluiuTudo && ok) return { status: 'aprovado', pct, motivo: 'ultima-aula' };
        if (concluiuTudo && !e.podeMelhorar) return { status: 'reprovado', pct, motivo: 'ultima-aula' };
        return { status: 'andamento', pct, motivo: concluiuTudo ? 'pode-refazer' : null };
    }

    /* RN-09 a RN-13 para curso EXCLUSIVO: decide pela nota da prova presencial. */
    function avaliarExclusivo(nota) {
        if (nota === null || nota === undefined) return { status: 'andamento', pct: null, motivo: null };
        return {
            status: aprovadoExclusivo(nota) ? 'aprovado' : 'reprovado',
            // sem arredondar: a nota é um número inteiro (notaValida). 59,5 arredondado viraria "reprovado com 60%".
            pct: Number(nota),
            motivo: 'prova-presencial',
        };
    }

    /* RN-12 / RN-13: pode se inscrever? Aprovado não repete; reprovado repete (Padrão).
       Em Exclusivo, reprovado só em OUTRA turma (premissa; pergunta L-09). */
    function podeInscrever({ tipo, aprovado, inscritoAgora, reprovadoNestaTurma }) {
        if (inscritoAgora) return { ok: false, motivo: 'ja-inscrito' };
        if (aprovado) return { ok: false, motivo: 'ja-aprovado' };
        if (tipo === 'exclusivo' && reprovadoNestaTurma) return { ok: false, motivo: 'reprovado-nesta-turma' };
        return { ok: true, motivo: null };
    }

    /* RF-23: coringas do texto do certificado (D2 s18).
       Coringa desconhecido, como [nome_curso_], fica como está, para o admin perceber o erro. */
    const TEXTO_CERTIFICADO_PADRAO =
        'por ter concluído o curso [nome_curso], com início em [dt_inicio_curso] e término em [dt_fim_curso].';

    function preencherCoringas(texto, valores) {
        return String(texto || '').replace(/\[(nome_curso|dt_inicio_curso|dt_fim_curso)\]/g,
            (_, chave) => (valores && valores[chave] != null && valores[chave] !== '' ? valores[chave] : '—'));
    }

    /* RF-22: validação do cadastro de curso. Devolve lista de erros (vazia = válido),
       cada um com a aba onde o admin deve corrigir. */
    function validarCurso(c) {
        const erros = [];
        const aulasValidas = (c.aulas || []).filter(t => String(t || '').trim());
        if (!String(c.titulo || '').trim()) erros.push({ aba: 'estrutura', campo: 'titulo', mensagem: 'Informe o nome do curso.' });
        if (!aulasValidas.length) erros.push({ aba: 'estrutura', campo: 'aulas', mensagem: 'Inclua ao menos uma aula com título.' });
        if ((c.aulas || []).length !== aulasValidas.length && aulasValidas.length) erros.push({ aba: 'estrutura', campo: 'aulas', mensagem: 'Há aula sem título. Preencha ou remova.' });
        // Carga horária: só confere se foi informada (vai impressa no certificado)
        if (c.cargaHoraria !== undefined && !(Number.isInteger(Number(c.cargaHoraria)) && Number(c.cargaHoraria) >= 1)) {
            erros.push({ aba: 'estrutura', campo: 'cargaHoraria', mensagem: 'Informe a carga horária em horas inteiras (1 ou mais).' });
        }
        if (c.tipo === 'padrao') {
            if (!(Number.isInteger(Number(c.prazoDias)) && Number(c.prazoDias) >= 1)) erros.push({ aba: 'inscricao', campo: 'prazoDias', mensagem: 'O prazo de participação deve ter ao menos 1 dia.' });
        } else {
            // Exclusivo acontece em turmas; cada uma tem suas datas e vagas (L-24)
            const turmas = c.turmas || [];
            if (!turmas.length) erros.push({ aba: 'inscricao', campo: 'turmas', mensagem: 'Inclua ao menos uma turma.' });
            turmas.forEach((t, i) => {
                const erro = (campo, mensagem) => erros.push({ aba: 'inscricao', campo, mensagem: turmas.length > 1 ? `Turma ${i + 1}: ${mensagem}` : mensagem });
                const datas = [t.inscricaoDe, t.inscricaoAte, t.turmaDe, t.turmaAte];
                if (datas.some(d => !d)) erro('datas', 'Informe as datas de inscrição e da turma.');
                else if (t.inscricaoAte < t.inscricaoDe) erro('datas', 'O fim das inscrições não pode ser antes do início.');
                else if (t.turmaAte < t.turmaDe) erro('datas', 'O fim da turma não pode ser antes do início.');
                else if (t.turmaDe < t.inscricaoDe) erro('datas', 'A turma não pode começar antes de abrir as inscrições.');
                else if (t.inscricaoAte > t.turmaAte) erro('datas', 'As inscrições não podem terminar depois do fim da turma.');
                if (!(Number.isInteger(Number(t.vagas)) && Number(t.vagas) >= 1)) erro('vagas', 'Informe ao menos 1 vaga (número inteiro).');
                else if (Number(t.vagas) < Number(t.inscritos || 0)) erro('vagas', `As vagas não podem ficar abaixo dos ${t.inscritos} inscritos.`);
            });
        }
        // Perguntas dos exercícios: uma lista por aula (null = aula sem exercício). Só confere se a lista foi informada.
        (c.questoesPorAula || []).forEach((questoes, i) => {
            if (questoes === null || questoes === undefined) return;
            const erro = validarQuestoes(questoes);
            if (erro) erros.push({ aba: 'estrutura', campo: 'questoes', aula: i, mensagem: `Aula ${i + 1}: ${erro}` });
        });
        return erros;
    }

    /* Perguntas de múltipla escolha de um exercício (RF-15), escritas por quem cria o curso.
       questoes = [{ enunciado, alternativas: [texto, ...], correta: índice }]
       Devolve null (ok) ou a mensagem do primeiro problema. */
    const MIN_ALTERNATIVAS = 2;
    const MAX_ALTERNATIVAS = 5;
    function validarQuestoes(questoes) {
        if (!(questoes || []).length) return 'inclua ao menos uma pergunta no exercício.';
        for (let i = 0; i < questoes.length; i++) {
            const q = questoes[i] || {};
            const n = `pergunta ${i + 1}`;
            const alternativas = (q.alternativas || []).map(a => String(a || '').trim());
            if (!String(q.enunciado || '').trim()) return `escreva o enunciado da ${n}.`;
            if (alternativas.length < MIN_ALTERNATIVAS) return `a ${n} precisa de ao menos ${MIN_ALTERNATIVAS} alternativas.`;
            if (alternativas.length > MAX_ALTERNATIVAS) return `a ${n} pode ter no máximo ${MAX_ALTERNATIVAS} alternativas.`;
            if (alternativas.some(a => !a)) return `preencha todas as alternativas da ${n}.`;
            if (new Set(alternativas.map(a => a.toLowerCase())).size !== alternativas.length) return `a ${n} tem alternativas repetidas.`;
            if (!Number.isInteger(q.correta) || q.correta < 0 || q.correta >= alternativas.length) return `marque a alternativa certa da ${n}.`;
        }
        return null;
    }

    /* Turmas em que o aluno pode se inscrever (L-09): abertas, com vaga e em que ele não foi reprovado.
       turmas = [{ id, vagas, inscritos, encerrada }]; reprovadas = ids das turmas em que foi reprovado. */
    function turmasParaInscricao(turmas, reprovadas = [], hoje = null) {
        const abertas = (turmas || []).filter(t => !t.encerrada);
        // Período de inscrição da turma (datas AAAA-MM-DD). Sem "hoje", não confere as datas.
        const noPeriodo = abertas.filter(t => !hoje || ((!t.inscricaoDe || t.inscricaoDe <= hoje) && (!t.inscricaoAte || hoje <= t.inscricaoAte)));
        const novas = noPeriodo.filter(t => !reprovadas.includes(t.id));
        const comVaga = novas.filter(t => Number(t.inscritos || 0) < Number(t.vagas));
        if (comVaga.length) return { turmas: comVaga, motivo: null };
        if (!abertas.length) return { turmas: [], motivo: 'sem-turma-aberta' };
        if (!noPeriodo.length) {
            // a próxima turma que vai abrir inscrições, para o aviso dizer quando
            const futuras = abertas.filter(t => t.inscricaoDe && t.inscricaoDe > hoje).map(t => t.inscricaoDe).sort();
            return { turmas: [], motivo: 'fora-do-periodo', proximaAbertura: futuras[0] || null };
        }
        if (!novas.length) return { turmas: [], motivo: 'reprovado-nesta-turma' };
        return { turmas: [], motivo: 'turma-lotada' };
    }

    /* Proteção dos dados (seção 7 do documento de perfis): curso que já teve aluno não é excluído, só encerrado,
       para o histórico, as notas e os certificados continuarem valendo. */
    function podeExcluirCurso(matriculas) {
        return Number(matriculas) > 0 ? { ok: false, motivo: 'tem-alunos' } : { ok: true, motivo: null };
    }

    /* Proteção dos dados na edição: o que uma mudança não pode fazer em curso que já tem alunos.
       Vale para a edição direta e para o aceite de um pedido do Master: o pedido guarda o curso como estava
       no dia em que foi feito, e alunos podem ter entrado depois.
       atual / novo = { aulas: [{ id, titulo, perguntas }], turmas: [{ id, nome, vagas, inscritos }] }
       (em `atual`, `inscritos` é a quantidade de hoje). Devolve a lista de problemas (vazia = pode gravar).
       `semAulaNova` = curso Exclusivo com alunos em andamento: uma aula a mais mudaria o que eles precisam
       concluir para fazer a prova (quem já estava habilitado deixaria de estar). */
    function conflitosEdicaoCurso(atual, novo, temAlunos, semAulaNova = false) {
        const erros = [];
        const novasTurmas = (novo && novo.turmas) || [], novasAulas = (novo && novo.aulas) || [];
        ((atual && atual.turmas) || []).forEach(t => {
            const inscritos = Number(t.inscritos) || 0;
            if (!inscritos) return;
            const n = novasTurmas.find(x => x.id === t.id);
            if (!n) erros.push(`A turma "${t.nome}" tem ${inscritos} inscrito(s) e não pode ser apagada.`);
            else if (Number(n.vagas) < inscritos) erros.push(`A turma "${t.nome}" tem ${inscritos} inscrito(s): as vagas não podem ficar abaixo disso.`);
        });
        if (temAlunos) {
            ((atual && atual.aulas) || []).forEach(a => {
                const n = novasAulas.find(x => x.id === a.id);
                if (!n) erros.push(`A aula "${a.titulo}" já foi feita por alunos e não pode ser apagada.`);
                else if (Number(n.perguntas) !== Number(a.perguntas)) erros.push(`A aula "${a.titulo}" já foi feita por alunos: a quantidade de perguntas não muda.`);
            });
        }
        if (semAulaNova && novasAulas.some(n => !((atual && atual.aulas) || []).some(a => a.id === n.id))) {
            erros.push('Há alunos em andamento neste curso. Uma aula nova mudaria o que eles precisam concluir para fazer a prova: acrescente a aula quando as turmas atuais terminarem.');
        }
        return erros;
    }

    /* D-02: o Master altera curso de Regional por pedido, que só vale com o aceite do Regional.
       Um curso só pode ter um pedido pendente de cada vez (seção 6 do documento de perfis).
       Pedido de criação (cursoId vazio) não tem curso ainda, então não esbarra nessa regra. */
    function podeCriarPedido(pedidos, cursoId) {
        if (!cursoId) return { ok: true, motivo: null };
        const pendente = (pedidos || []).some(p => p.courseId === cursoId && p.status === 'pendente');
        return pendente ? { ok: false, motivo: 'pedido-pendente' } : { ok: true, motivo: null };
    }

    /* D-03 / L-06: o Administrador Regional agenda a prova presencial da turma.
       prova = { data, hora, local } com data AAAA-MM-DD; turmaDe = início das aulas da turma. */
    function validarAgendamentoProva(prova, turmaDe) {
        const erros = [];
        if (!prova.data) erros.push('Informe a data da prova.');
        else if (turmaDe && prova.data < turmaDe) erros.push('A prova não pode ser antes do início da turma.');
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(prova.hora || ''))) erros.push('Informe o horário da prova (ex.: 09:00).');
        if (!String(prova.local || '').trim()) erros.push('Informe o local da prova.');
        return erros;
    }

    /* L-19: o aluno fica "habilitado para prova" quando conclui todas as aulas on-line da turma. */
    function habilitadoParaProva(aulasOnlineConcluidas, totalAulasOnline) {
        return totalAulasOnline > 0 && aulasOnlineConcluidas >= totalAulasOnline;
    }

    /* Nota da prova presencial (L-05): porcentagem de 0 a 100, em número inteiro (sem casas decimais). */
    function notaValida(nota) {
        const n = Number(nota);
        return String(nota ?? '').trim() !== '' && Number.isInteger(n) && n >= 0 && n <= 100;
    }

    /* A nota e a falta só podem ser registradas a partir do dia da prova (datas AAAA-MM-DD). */
    function provaJaAconteceu(dataProva, hoje) {
        return !!dataProva && !!hoje && hoje >= dataProva;
    }

    /* L-28 (proposta, a validar com o gestor): fim da turma do curso Exclusivo.
       Passado o último dia da turma, quem não concluiu as aulas on-line é reprovado na turma e pode entrar em outra.
       Quem concluiu as aulas continua na turma, esperando a prova, a nota ou a análise do trabalho.
       Devolve true quando a matrícula deve ser encerrada. */
    function reprovaNoFimDaTurma({ turmaAte, hoje, aulasOnlineConcluidas, totalAulasOnline }) {
        if (!turmaAte || !hoje || hoje <= turmaAte) return false;
        return !habilitadoParaProva(aulasOnlineConcluidas, totalAulasOnline);
    }

    /* Correção de nota (D-03, RNF-06): o Regional pode corrigir, e a correção fica registrada.
       Se o aluno já foi aprovado, o certificado já foi emitido; a correção não pode derrubar a nota abaixo de 60%. */
    function podeCorrigirNota(notaAtual, notaNova) {
        if (!notaValida(notaNova)) return { ok: false, motivo: 'nota-invalida' };
        if (notaAtual != null && aprovadoExclusivo(notaAtual) && !aprovadoExclusivo(notaNova)) return { ok: false, motivo: 'certificado-emitido' };
        return { ok: true, motivo: null };
    }

    /* L-25: falta na prova presencial. A presença é conferida no local pela Regional, que registra o resultado:
       - falta sem justificativa ('reprovar'): o aluno é reprovado na turma e pode se inscrever em outra;
       - falta justificada ('remarcar'): a Regional marca nova data só para esse aluno, uma única vez.
         Vale também antes da prova, para quem avisa com justificativa que não poderá comparecer.
       f = { opcao, justificativa, data, hora, local, remarcacoes (quantas já teve), dataProva, hoje } (datas AAAA-MM-DD) */
    const REMARCACOES_POR_FALTA = 1;
    function podeRemarcarProvaPorFalta(remarcacoes) { return (Number(remarcacoes) || 0) < REMARCACOES_POR_FALTA; }
    function validarAusencia(f, turmaDe) {
        if (f.opcao !== 'reprovar' && f.opcao !== 'remarcar') return ['Escolha o que fazer com a falta.'];
        // A falta só existe depois da prova. Remarcar pode ser antes: é o caso de quem avisa, com justificativa, que não poderá ir.
        if (f.opcao === 'reprovar') {
            return f.dataProva && f.hoje && !provaJaAconteceu(f.dataProva, f.hoje)
                ? ['A prova deste aluno ainda não aconteceu. A ausência só pode ser registrada a partir do dia da prova.'] : [];
        }
        if (!podeRemarcarProvaPorFalta(f.remarcacoes)) return ['Este aluno já teve a prova remarcada por falta. Uma nova falta reprova na turma.'];
        const erros = [];
        if (!String(f.justificativa || '').trim()) erros.push('Informe a justificativa da falta.');
        // a nova data é uma prova que ainda vai acontecer
        if (f.data && f.hoje && f.data < f.hoje) erros.push('A nova data da prova não pode estar no passado.');
        // quem ainda não concluiu as aulas on-line precisa fazer a prova dentro da turma (depois do fim dela, seria reprovado: L-28)
        if (f.data && f.limite && f.data > f.limite) erros.push('Este aluno ainda não concluiu as aulas on-line: a nova data precisa ficar dentro do período da turma.');
        return erros.concat(validarAgendamentoProva({ data: f.data, hora: f.hora, local: f.local }, turmaDe));
    }

    /* O aluno podia fazer a prova? Só quem concluiu as aulas on-line ATÉ o dia da prova.
       Quem conclui depois não fez aquela prova: não recebe nota nem falta dela, e precisa de uma nova data. */
    function podiaFazerProva(diaUltimaAula, diaProva) {
        return diaUltimaAula != null && diaProva != null && diaUltimaAula <= diaProva;
    }

    /* Situação de uma matrícula, igual em todas as telas (Prova presencial, relatórios).
       m = { status: 'andamento'|'aprovado'|'reprovado', exclusivo, aulasOnlineConcluidas, totalAulasOnline, notaProva }
       Em andamento no Exclusivo: 'habilitado' quando concluiu as aulas on-line (L-19);
       'aguardando-ptam' quando a nota da prova já aprova, mas o PTAM ainda não foi aprovado. */
    function situacaoMatricula(m) {
        if (m.status !== 'andamento') return m.status;
        if (!m.exclusivo || !habilitadoParaProva(m.aulasOnlineConcluidas, m.totalAulasOnline)) return 'andamento';
        return aprovadoExclusivo(m.notaProva) ? 'aguardando-ptam' : 'habilitado';
    }

    /* Relatórios (RF-27, D-04): totais por resultado. "Em curso" junta em andamento, habilitados para a prova e quem aguarda o PTAM. */
    function resumoRelatorio(linhas) {
        const conta = r => (linhas || []).filter(l => l.result === r).length;
        return { total: (linhas || []).length, aprovados: conta('aprovado'), reprovados: conta('reprovado'), emCurso: conta('andamento') + conta('habilitado') + conta('aguardando-ptam') };
    }

    /* D-04: o Regional só envia relatório com pelo menos uma linha, e só da própria Regional. */
    function validarEnvioRelatorio(linhas, regional) {
        if (!(linhas || []).length) return 'O relatório está vazio. Ajuste os filtros antes de enviar.';
        if (linhas.some(l => l.regional !== regional)) return 'O relatório tem alunos de outra Regional.';
        return null;
    }

    /* Resposta do Regional: aceitar ou recusar. Recusa exige motivo, para o Master entender o porquê. */
    function validarRespostaPedido(pedido, aceitar, motivoRecusa) {
        if (!pedido || pedido.status !== 'pendente') return 'Este pedido já foi respondido.';
        if (!aceitar && !String(motivoRecusa || '').trim()) return 'Informe o motivo da recusa.';
        return null;
    }

    /* L-27 (proposta do Nicolas, 08/12/2026, a validar com o gestor): pedidos dos corretores.
       Quem responde depende do assunto: cadastro (Regional, e-mail) é com o Master; curso (nota, prova, outros) é com a Regional. */
    const DESTINO_SOLICITACAO = { regional: 'master', email: 'master', nota: 'regional', remarcar: 'regional', outro: 'regional' };
    function destinoSolicitacao(tipo) { return DESTINO_SOLICITACAO[tipo] || null; }

    /* f = { tipo, regionalAtual, novaRegional, emailAtual, novoEmail, emailsEmUso, courseId, texto };
       `doCorretor` = pedidos que ele já fez. Devolve a lista de erros (vazia = pode enviar). */
    function validarSolicitacao(f, doCorretor) {
        if (!destinoSolicitacao(f.tipo)) return ['Escolha o tipo do pedido.'];
        const erros = [];
        const comCurso = f.tipo === 'nota' || f.tipo === 'remarcar';
        if (f.tipo === 'regional') {
            if (!f.novaRegional) erros.push('Escolha a nova Regional.');
            else if (f.novaRegional === f.regionalAtual) erros.push('A nova Regional é a mesma do seu cadastro.');
        }
        if (f.tipo === 'email') {
            const email = String(f.novoEmail || '').toLowerCase();
            if (!/^[a-z0-9]+([._][a-z0-9]+)*$/.test(email)) erros.push('E-mail inválido. Use só a parte antes de @creci.org.br, com letras, números, ponto ou sublinhado.');
            else if (email === f.emailAtual) erros.push('O e-mail informado é o mesmo do seu cadastro.');
            else if ((f.emailsEmUso || []).includes(email)) erros.push('Este e-mail já é usado por outra pessoa.');
        }
        if (comCurso && !f.courseId) erros.push('Escolha o curso.');
        if (!String(f.texto || '').trim()) erros.push('Explique o motivo do pedido.');
        const repetido = (doCorretor || []).some(p => p.status === 'pendente' && p.tipo === f.tipo && (!comCurso || p.courseId === f.courseId));
        if (!erros.length && repetido && f.tipo !== 'outro') erros.push('Você já tem um pedido igual aguardando resposta.');
        return erros;
    }

    function validarRespostaSolicitacao(solicitacao, aceitar, resposta) {
        if (!solicitacao || solicitacao.status !== 'pendente') return 'Este pedido já foi respondido.';
        if (!aceitar && !String(resposta || '').trim()) return 'Informe o motivo da recusa.';
        return null;
    }

    /* L-11 / L-16: conteúdo da aula. O vídeo fica na própria plataforma; PDF e texto de apoio são opcionais.
       Formatos que os navegadores tocam sem instalar nada. Os limites de tamanho são proposta do protótipo (a validar). */
    const ARQUIVOS_AULA = {
        video: { rotulo: 'vídeo', extensoes: ['mp4', 'webm'], mimes: ['video/mp4', 'video/webm'], maxMB: 2048, formatos: 'MP4 ou WebM' },
        pdf:   { rotulo: 'PDF',   extensoes: ['pdf'],         mimes: ['application/pdf'],         maxMB: 20,   formatos: 'PDF' },
        legenda: { rotulo: 'arquivo de legenda', extensoes: ['vtt', 'srt'], mimes: ['text/vtt'], maxMB: 1, formatos: '.vtt ou .srt' },
    };

    /* arquivo = { nome, tipo (MIME), tamanho (bytes) }. Devolve null (ok) ou a mensagem de erro. */
    function validarArquivoAula(tipo, arquivo) {
        const regra = ARQUIVOS_AULA[tipo];
        if (!regra) return 'Tipo de arquivo desconhecido.';
        const ext = String(arquivo && arquivo.nome || '').toLowerCase().split('.').pop();
        const mime = String(arquivo && arquivo.tipo || '').toLowerCase();
        if (!regra.extensoes.includes(ext) && !regra.mimes.includes(mime)) return `Envie o ${regra.rotulo} em formato ${regra.formatos}.`;
        if (!(Number(arquivo.tamanho) > 0)) return 'O arquivo está vazio.';
        if (Number(arquivo.tamanho) > regra.maxMB * 1024 * 1024) {
            return `O ${regra.rotulo} passa do limite de ${regra.maxMB >= 1024 ? `${regra.maxMB / 1024} GB` : `${regra.maxMB} MB`}.`;
        }
        return null;
    }

    /* Duração do vídeo (segundos) no formato usado nas aulas: '45s', '12min', '1h05min'. */
    function formatarDuracao(segundos) {
        const s = Math.round(Number(segundos));
        if (!(s > 0)) return null;
        if (s < 60) return `${s}s`;
        const min = Math.round(s / 60);
        if (min < 60) return `${min}min`;
        const h = Math.floor(min / 60), resto = min % 60;
        return resto ? `${h}h${String(resto).padStart(2, '0')}min` : `${h}h`;
    }

    /* Tamanho de arquivo para exibir: '850 KB', '12,4 MB', '1,2 GB'. */
    function formatarTamanho(bytes) {
        const b = Number(bytes) || 0;
        if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024))} KB`;
        if (b < 1024 * 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
        return `${(b / 1024 / 1024 / 1024).toFixed(1).replace('.', ',')} GB`;
    }

    /* ===== Ideias de outras plataformas (03/12/2026) ===== */

    /* Duração escrita nas aulas ('45s', '30min', '1h05min', '3h') em segundos. null se não der para ler. */
    function duracaoEmSegundos(texto) {
        const m = /^\s*(?:(\d+)\s*h)?\s*(?:(\d+)\s*min)?\s*(?:(\d+)\s*s)?\s*$/i.exec(String(texto || ''));
        if (!m || (!m[1] && !m[2] && !m[3])) return null;
        return (Number(m[1] || 0) * 3600) + (Number(m[2] || 0) * 60) + Number(m[3] || 0);
    }

    /* Tempo do vídeo para exibir: '04:05' ou '1:02:03'. */
    function formatarTempo(segundos) {
        const s = Math.max(0, Math.floor(Number(segundos) || 0));
        const h = Math.floor(s / 3600), min = Math.floor((s % 3600) / 60), seg = s % 60;
        const dois = n => String(n).padStart(2, '0');
        return h ? `${h}:${dois(min)}:${dois(seg)}` : `${dois(min)}:${dois(seg)}`;
    }

    /* Continuar o vídeo de onde parou (YouTube, Udemy, Coursera).
       Recomeça do início se a pessoa mal começou (menos de 5 s) ou se já estava no fim (últimos 5 s). */
    const RETOMAR_MARGEM_SEGUNDOS = 5;
    function posicaoParaRetomar(posicao, duracao) {
        const p = Number(posicao) || 0, d = Number(duracao) || 0;
        if (p < RETOMAR_MARGEM_SEGUNDOS) return 0;
        if (d > 0 && p >= d - RETOMAR_MARGEM_SEGUNDOS) return 0;
        return Math.floor(p);
    }

    /* Legendas (acessibilidade, Lei 13.146/2015 art. 63). Lê arquivo WebVTT (.vtt) ou SubRip (.srt).
       Devolve { legendas: [{ ini, fim, texto }] } (segundos) ou { erro }. */
    function lerTempoLegenda(t) {
        const m = /^(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})$/.exec(String(t).trim());
        if (!m) return null;
        return Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4].padEnd(3, '0')) / 1000;
    }
    function lerLegenda(conteudo) {
        const texto = String(conteudo || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
        const legendas = [];
        texto.split(/\n\s*\n/).forEach(bloco => {
            const linhas = bloco.split('\n').filter(l => l.trim() !== '');
            const i = linhas.findIndex(l => l.includes('-->'));
            if (i < 0) return;
            const [ini, fim] = linhas[i].split('-->').map(p => lerTempoLegenda(p.trim().split(/\s+/)[0]));
            const fala = linhas.slice(i + 1).join(' ').replace(/<[^>]+>/g, '').trim();
            if (ini == null || fim == null || fim <= ini || !fala) return;
            legendas.push({ ini, fim, texto: fala });
        });
        if (!legendas.length) return { erro: 'Não foi possível ler a legenda. Envie um arquivo .vtt ou .srt com os tempos e as falas.' };
        legendas.sort((a, b) => a.ini - b.ini);
        return { legendas };
    }
    /* Legendas → arquivo WebVTT, que o player do navegador mostra sobre o vídeo */
    function gerarVtt(legendas) {
        const tempo = s => {
            const ms = Math.round(Number(s) * 1000);
            const h = Math.floor(ms / 3600000), min = Math.floor(ms / 60000) % 60, seg = Math.floor(ms / 1000) % 60, resto = ms % 1000;
            return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}.${String(resto).padStart(3, '0')}`;
        };
        return `WEBVTT\n\n${(legendas || []).map(l => `${tempo(l.ini)} --> ${tempo(l.fim)}\n${l.texto}`).join('\n\n')}\n`;
    }
    /* Fala que aparece no tempo `segundos` (ou null) */
    function legendaNoTempo(legendas, segundos) {
        return (legendas || []).find(l => segundos >= l.ini && segundos < l.fim) || null;
    }

    /* Avaliação do curso pelo aluno (Udemy, Coursera, Alura): nota de 1 a 5 e comentário opcional. */
    const AVALIACAO_COMENTARIO_MAX = 500;
    function validarAvaliacao(a) {
        const estrelas = Number(a && a.estrelas);
        if (!Number.isInteger(estrelas) || estrelas < 1 || estrelas > 5) return 'Escolha uma nota de 1 a 5 estrelas.';
        if (String((a && a.comentario) || '').trim().length > AVALIACAO_COMENTARIO_MAX) return `O comentário pode ter até ${AVALIACAO_COMENTARIO_MAX} caracteres.`;
        return null;
    }
    /* notas = [1..5, ...] → { total, media (uma casa), porEstrela: { 1: n, ..., 5: n } } */
    function resumoAvaliacoes(notas) {
        const validas = (notas || []).map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 5);
        const porEstrela = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        validas.forEach(n => { porEstrela[n] += 1; });
        const media = validas.length ? Math.round(validas.reduce((s, n) => s + n, 0) / validas.length * 10) / 10 : null;
        return { total: validas.length, media, porEstrela };
    }

    /* Avise-me quando abrir turma: o corretor entra na lista quando não consegue se inscrever
       por falta de turma (lotada, fora do período, sem turma ou reprovado nas turmas abertas).
       motivo = o de turmasParaInscricao. */
    const MOTIVOS_LISTA_ESPERA = ['turma-lotada', 'fora-do-periodo', 'sem-turma-aberta', 'reprovado-nesta-turma'];
    function podeEntrarNaListaEspera(motivo) { return MOTIVOS_LISTA_ESPERA.includes(motivo); }

    /* Colocar a prova presencial na agenda (Google Agenda, Outlook e arquivo .ics para o celular).
       ev = { titulo, data 'AAAA-MM-DD', hora 'HH:MM', duracaoMin, local, descricao, uid }.
       O horário vai sem fuso: a agenda usa o horário local de quem adiciona (o corretor está na Regional da prova). */
    function inicioFimEvento(ev) {
        const [a, m, d] = String(ev.data).split('-').map(Number);
        const [h, min] = String(ev.hora).split(':').map(Number);
        const inicio = new Date(Date.UTC(a, m - 1, d, h, min));
        const fim = new Date(inicio.getTime() + (Number(ev.duracaoMin) || 120) * 60000);
        const fmt = dt => `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(2, '0')}${String(dt.getUTCDate()).padStart(2, '0')}T${String(dt.getUTCHours()).padStart(2, '0')}${String(dt.getUTCMinutes()).padStart(2, '0')}00`;
        const iso = dt => `${fmt(dt).slice(0, 4)}-${fmt(dt).slice(4, 6)}-${fmt(dt).slice(6, 8)}T${fmt(dt).slice(9, 11)}:${fmt(dt).slice(11, 13)}:00`;
        return { inicio: fmt(inicio), fim: fmt(fim), inicioIso: iso(inicio), fimIso: iso(fim) };
    }
    function textoIcs(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
    function gerarIcs(ev, agora = new Date()) {
        const t = inicioFimEvento(ev);
        // DTSTAMP é o momento em que o arquivo foi gerado, em UTC (RFC 5545), e não o horário da prova
        const dois = n => String(n).padStart(2, '0');
        const carimbo = `${agora.getUTCFullYear()}${dois(agora.getUTCMonth() + 1)}${dois(agora.getUTCDate())}T${dois(agora.getUTCHours())}${dois(agora.getUTCMinutes())}${dois(agora.getUTCSeconds())}Z`;
        return [
            'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EAD CRECI//Prova presencial//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
            'BEGIN:VEVENT', `UID:${textoIcs(ev.uid || `${t.inicio}@ead.creci`)}`, `DTSTAMP:${carimbo}`,
            `DTSTART:${t.inicio}`, `DTEND:${t.fim}`, `SUMMARY:${textoIcs(ev.titulo)}`, `LOCATION:${textoIcs(ev.local)}`, `DESCRIPTION:${textoIcs(ev.descricao)}`,
            'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Lembrete da prova presencial', 'TRIGGER:-P1D', 'END:VALARM',
            'END:VEVENT', 'END:VCALENDAR', '',
        ].join('\r\n');
    }
    function linkGoogleAgenda(ev) {
        const t = inicioFimEvento(ev);
        const p = new URLSearchParams({ action: 'TEMPLATE', text: ev.titulo, dates: `${t.inicio}/${t.fim}`, location: ev.local || '', details: ev.descricao || '' });
        return `https://calendar.google.com/calendar/render?${p.toString()}`;
    }
    function linkOutlook(ev) {
        const t = inicioFimEvento(ev);
        const p = new URLSearchParams({ path: '/calendar/action/compose', rru: 'addevent', subject: ev.titulo, startdt: t.inicioIso, enddt: t.fimIso, location: ev.local || '', body: ev.descricao || '' });
        return `https://outlook.office.com/calendar/0/deeplink/compose?${p.toString()}`;
    }

    /* Compartilhar o certificado no LinkedIn (Coursera, LinkedIn Learning, Alura): abre o formulário
       "Adicionar licença ou certificado" do perfil já preenchido. cert = { curso, organizacao, data 'DD/MM/AAAA', codigo } */
    function linkLinkedinCertificado(cert) {
        const [, mes, ano] = String(cert.data || '').split('/');
        const p = new URLSearchParams({ startTask: 'CERTIFICATION_NAME', name: cert.curso, organizationName: cert.organizacao, certId: cert.codigo });
        if (ano && mes) { p.set('issueYear', ano); p.set('issueMonth', String(Number(mes))); }
        return `https://www.linkedin.com/profile/add?${p.toString()}`;
    }

    return {
        duracaoEmSegundos, formatarTempo, posicaoParaRetomar, RETOMAR_MARGEM_SEGUNDOS,
        lerLegenda, gerarVtt, legendaNoTempo,
        validarAvaliacao, resumoAvaliacoes, AVALIACAO_COMENTARIO_MAX,
        MOTIVOS_LISTA_ESPERA, podeEntrarNaListaEspera,
        gerarIcs, linkGoogleAgenda, linkOutlook, linkLinkedinCertificado,
        ARQUIVOS_AULA, validarArquivoAula, formatarDuracao, formatarTamanho,
        TEXTO_CERTIFICADO_PADRAO, preencherCoringas, validarCurso,
        APROVACAO_MINIMA_PCT, QUESTOES_POR_EXERCICIO, TENTATIVAS_POR_EXERCICIO,
        PRAZO_ATIVIDADE_HORAS, PRAZO_APOS_LEMBRETE_HORAS, ATRASO_PRIMEIRA_AULA_DIAS,
        percentual, aprovadoPadrao, aprovadoExclusivo,
        diaLiberacaoAula, diaLimiteCurso, AVISO_PRAZO_DIAS, diaDeAvisarPrazo,
        melhorTentativa, tentativasRestantes, situacaoExercicio, situacaoPrazoAtividade,
        avaliarPadrao, avaliarExclusivo, podeInscrever, turmasParaInscricao, podeExcluirCurso,
        podeCriarPedido, validarRespostaPedido, conflitosEdicaoCurso,
        destinoSolicitacao, validarSolicitacao, validarRespostaSolicitacao,
        validarAgendamentoProva, habilitadoParaProva, notaValida, podeCorrigirNota, provaJaAconteceu, podiaFazerProva, reprovaNoFimDaTurma,
        REMARCACOES_POR_FALTA, podeRemarcarProvaPorFalta, validarAusencia,
        resumoRelatorio, validarEnvioRelatorio,
        validarQuestoes, MIN_ALTERNATIVAS, MAX_ALTERNATIVAS, situacaoMatricula,
    };
});
