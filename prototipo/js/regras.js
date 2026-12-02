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
       Retorna Infinity enquanto a anterior não foi concluída. */
    function diaLiberacaoAula(idx, inscricaoDia, aulas) {
        const primeira = inscricaoDia + ATRASO_PRIMEIRA_AULA_DIAS;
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
            pct: Math.round(Number(nota)),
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
        if (c.tipo === 'padrao') {
            if (!(Number(c.prazoDias) >= 1)) erros.push({ aba: 'inscricao', campo: 'prazoDias', mensagem: 'O prazo de participação deve ter ao menos 1 dia.' });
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
                if (!(Number(t.vagas) >= 1)) erro('vagas', 'Informe ao menos 1 vaga.');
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

    /* Nota da prova presencial (L-05): porcentagem de 0 a 100. */
    function notaValida(nota) {
        const n = Number(nota);
        return String(nota ?? '').trim() !== '' && Number.isFinite(n) && n >= 0 && n <= 100;
    }

    /* Correção de nota (D-03, RNF-06): o Regional pode corrigir, e a correção fica registrada.
       Se o aluno já foi aprovado, o certificado já foi emitido; a correção não pode derrubar a nota abaixo de 60%. */
    function podeCorrigirNota(notaAtual, notaNova) {
        if (!notaValida(notaNova)) return { ok: false, motivo: 'nota-invalida' };
        if (notaAtual != null && aprovadoExclusivo(notaAtual) && !aprovadoExclusivo(notaNova)) return { ok: false, motivo: 'certificado-emitido' };
        return { ok: true, motivo: null };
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

    /* L-11 / L-16: conteúdo da aula. O vídeo fica na própria plataforma; PDF e texto de apoio são opcionais.
       Formatos que os navegadores tocam sem instalar nada. Os limites de tamanho são proposta do protótipo (a validar). */
    const ARQUIVOS_AULA = {
        video: { rotulo: 'vídeo', extensoes: ['mp4', 'webm'], mimes: ['video/mp4', 'video/webm'], maxMB: 2048, formatos: 'MP4 ou WebM' },
        pdf:   { rotulo: 'PDF',   extensoes: ['pdf'],         mimes: ['application/pdf'],         maxMB: 20,   formatos: 'PDF' },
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

    return {
        ARQUIVOS_AULA, validarArquivoAula, formatarDuracao, formatarTamanho,
        TEXTO_CERTIFICADO_PADRAO, preencherCoringas, validarCurso,
        APROVACAO_MINIMA_PCT, QUESTOES_POR_EXERCICIO, TENTATIVAS_POR_EXERCICIO,
        PRAZO_ATIVIDADE_HORAS, PRAZO_APOS_LEMBRETE_HORAS, ATRASO_PRIMEIRA_AULA_DIAS,
        percentual, aprovadoPadrao, aprovadoExclusivo,
        diaLiberacaoAula, diaLimiteCurso,
        melhorTentativa, tentativasRestantes, situacaoPrazoAtividade,
        avaliarPadrao, avaliarExclusivo, podeInscrever, turmasParaInscricao, podeExcluirCurso,
        podeCriarPedido, validarRespostaPedido,
        validarAgendamentoProva, habilitadoParaProva, notaValida, podeCorrigirNota,
        resumoRelatorio, validarEnvioRelatorio,
        validarQuestoes, MIN_ALTERNATIVAS, MAX_ALTERNATIVAS, situacaoMatricula,
    };
});
