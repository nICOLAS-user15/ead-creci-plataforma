/*
 * Testes das regras de negócio (js/regras.js).
 * Executar: node --test prototipo/tests
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../js/regras.js');

/* ---------- Aprovação, prazos, turmas e cadastro de curso ---------- */

test('RN-10: 60% exato aprova; 59,x% reprova (sem arredondar para cima)', () => {
    assert.equal(R.aprovadoPadrao(3, 5), true);    // 60,0%
    assert.equal(R.aprovadoPadrao(6, 10), true);
    assert.equal(R.aprovadoPadrao(29, 49), false); // 59,18% (arredondaria p/ 59)
    assert.equal(R.aprovadoPadrao(149, 249), false); // 59,84% arredondaria para 60 e não pode aprovar
    assert.equal(R.percentual(149, 249), 60);      // exibição arredonda...
    assert.equal(R.aprovadoPadrao(1, 2), false);   // 50%
});

test('RN-09 / L-05 Exclusivo: prova em porcentagem; 60% aprova, 59,9% reprova; nota ausente não aprova', () => {
    assert.equal(R.aprovadoExclusivo(60), true);
    assert.equal(R.aprovadoExclusivo(59.9), false);
    assert.equal(R.aprovadoExclusivo(53.3), false);
    assert.equal(R.aprovadoExclusivo(null), false);
    assert.equal(R.aprovadoExclusivo(''), false);
    assert.equal(R.aprovadoExclusivo('abc'), false);
});

test('RN-04 / L-01: aula 1 libera no dia seguinte; demais logo após concluir o exercício da anterior', () => {
    const aulas = [{ concluidaDia: null }, { concluidaDia: null }, { concluidaDia: null }];
    assert.equal(R.diaLiberacaoAula(0, 7, aulas), 8);
    assert.equal(R.diaLiberacaoAula(1, 7, aulas), Infinity); // anterior não concluída
    aulas[0].concluidaDia = 8;
    assert.equal(R.diaLiberacaoAula(1, 7, aulas), 8);        // no mesmo dia, sem espera
    aulas[1].concluidaDia = 12;                               // concluiu atrasado
    assert.equal(R.diaLiberacaoAula(2, 7, aulas), 12);
});

test('L-21: 3 tentativas por exercício; vale a maior nota', () => {
    assert.equal(R.TENTATIVAS_POR_EXERCICIO, 3);
    assert.equal(R.tentativasRestantes([]), 3);
    assert.equal(R.tentativasRestantes([{ acertos: 1 }, { acertos: 2 }]), 1);
    assert.equal(R.tentativasRestantes([{ acertos: 1 }, { acertos: 2 }, { acertos: 0 }]), 0);
    assert.equal(R.melhorTentativa([{ acertos: 1 }, { acertos: 3 }, { acertos: 2 }]).acertos, 3);
    assert.equal(R.melhorTentativa([]), null);
});

test('RN-06 / L-03: lembrete após 48 h sem exercício; reassistir 24 h depois do lembrete', () => {
    assert.equal(R.situacaoPrazoAtividade(10, 10), 'no-prazo');
    assert.equal(R.situacaoPrazoAtividade(10, 11), 'no-prazo');   // 24 h
    assert.equal(R.situacaoPrazoAtividade(10, 12), 'lembrete');   // 48 h
    assert.equal(R.situacaoPrazoAtividade(10, 13), 'reassistir'); // 48 h + 24 h
});

test('RN-07/RN-13: prazo encerrado avalia o aproveitamento; questão não respondida conta como erro', () => {
    const base = { totalQuestoes: 12, totalAulas: 4, inscricaoDia: 10, prazoDias: 30 };
    // 1 aula feita, 3/3 certas: 3 de 12 = 25%
    let r = R.avaliarPadrao({ ...base, acertos: 3, aulasConcluidas: 1, diaAtual: 41 });
    assert.equal(r.status, 'reprovado');
    assert.equal(r.motivo, 'prazo-encerrado');
    // 3 aulas feitas e todas certas: 9 de 12 = 75% -> aprovado pelo aproveitamento
    r = R.avaliarPadrao({ ...base, acertos: 9, aulasConcluidas: 3, diaAtual: 41 });
    assert.equal(r.status, 'aprovado');
});

test('RN-07: no último dia do prazo o aluno ainda participa', () => {
    const e = { totalQuestoes: 12, totalAulas: 4, inscricaoDia: 10, prazoDias: 30, acertos: 3, aulasConcluidas: 1 };
    assert.equal(R.avaliarPadrao({ ...e, diaAtual: 40 }).status, 'andamento');
    assert.equal(R.avaliarPadrao({ ...e, diaAtual: 41 }).status, 'reprovado');
});

test('RN-11 / L-04: concluir a última aula com 60% ou mais aprova na hora', () => {
    const e = { totalQuestoes: 12, totalAulas: 4, aulasConcluidas: 4, diaAtual: 15, inscricaoDia: 10, prazoDias: 30 };
    assert.equal(R.avaliarPadrao({ ...e, acertos: 8, podeMelhorar: true }).status, 'aprovado'); // 66%
    assert.equal(R.avaliarPadrao({ ...e, acertos: 7, podeMelhorar: false }).status, 'reprovado'); // 58%, sem tentativas
    assert.equal(R.avaliarPadrao({ ...e, acertos: 7, podeMelhorar: false }).motivo, 'ultima-aula');
});

test('L-21: abaixo de 60% com tentativas sobrando continua em andamento até o prazo', () => {
    const e = { totalQuestoes: 12, totalAulas: 4, aulasConcluidas: 4, inscricaoDia: 10, prazoDias: 30, acertos: 7,
        podeMelhorar: true };
    const r = R.avaliarPadrao({ ...e, diaAtual: 15 });
    assert.equal(r.status, 'andamento');
    assert.equal(r.motivo, 'pode-refazer');
    assert.equal(R.avaliarPadrao({ ...e, diaAtual: 41 }).status, 'reprovado'); // prazo encerrado
});

test('RN-12/RN-13: aprovado não repete; reprovado Padrão repete; reprovado Exclusivo só em outra turma', () => {
    assert.equal(R.podeInscrever({ tipo: 'padrao', aprovado: true }).motivo, 'ja-aprovado');
    assert.equal(R.podeInscrever({ tipo: 'padrao', aprovado: false, reprovadoNestaTurma: true }).ok, true);
    assert.equal(R.podeInscrever({ tipo: 'exclusivo', aprovado: false, reprovadoNestaTurma: true }).ok, false);
    assert.equal(R.podeInscrever({ tipo: 'padrao', inscritoAgora: true }).motivo, 'ja-inscrito');
});

test('Exclusivo: sem nota fica em andamento; abaixo de 60% reprova', () => {
    assert.equal(R.avaliarExclusivo(null).status, 'andamento');
    assert.equal(R.avaliarExclusivo(85).status, 'aprovado');
    assert.equal(R.avaliarExclusivo(85).pct, 85);
    assert.equal(R.avaliarExclusivo(50).status, 'reprovado');
});

test('RF-23: coringas do certificado são substituídos; desconhecidos ficam visíveis', () => {
    const v = { nome_curso: 'Perito Judicial', dt_inicio_curso: '01/03/2027', dt_fim_curso: '31/03/2027' };
    assert.equal(R.preencherCoringas(R.TEXTO_CERTIFICADO_PADRAO, v),
        'por ter concluído o curso Perito Judicial, com início em 01/03/2027 e término em 31/03/2027.');
    assert.equal(R.preencherCoringas('curso [nome_curso_x]', v), 'curso [nome_curso_x]');
    assert.equal(R.preencherCoringas('fim [dt_fim_curso]', { nome_curso: 'x' }), 'fim —');
    assert.equal(R.preencherCoringas(null, v), '');
});

test('RF-22: validação do cadastro de curso', () => {
    const ok = { titulo: 'IA', tipo: 'padrao', aulas: ['Aula 1'], prazoDias: 30 };
    assert.deepEqual(R.validarCurso(ok), []);
    assert.equal(R.validarCurso({ ...ok, titulo: '  ' })[0].campo, 'titulo');
    assert.equal(R.validarCurso({ ...ok, aulas: [''] })[0].campo, 'aulas');
    assert.equal(R.validarCurso({ ...ok, aulas: ['A', ''] })[0].mensagem, 'Há aula sem título. Preencha ou remova.');
    assert.equal(R.validarCurso({ ...ok, prazoDias: 0 })[0].campo, 'prazoDias');

    const turma = { vagas: 20, inscricaoDe: '2027-01-01', inscricaoAte: '2027-01-31', turmaDe: '2027-02-01',
        turmaAte: '2027-03-01' };
    const ex = (mudanca = {}) => ({ titulo: 'X', tipo: 'exclusivo', aulas: ['A'], turmas: [{ ...turma, ...mudanca }] });
    assert.deepEqual(R.validarCurso(ex()), []);
    assert.equal(R.validarCurso(ex({ turmaDe: '' }))[0].campo, 'datas');
    assert.match(R.validarCurso(ex({ inscricaoAte: '2026-12-01' }))[0].mensagem, /fim das inscrições/);
    assert.match(R.validarCurso(ex({ turmaDe: '2026-12-15' }))[0].mensagem, /antes de abrir/);
    assert.equal(R.validarCurso(ex({ vagas: 0 }))[0].campo, 'vagas');
    assert.equal(R.validarCurso(ex({ turmaDe: '' }))[0].aba, 'inscricao');
    assert.equal(R.validarCurso({ ...ex(), turmas: [] })[0].campo, 'turmas');
    assert.match(R.validarCurso(ex({ vagas: 10, inscritos: 12 }))[0].mensagem, /abaixo dos 12 inscritos/);
    assert.match(R.validarCurso({ ...ex(), turmas: [turma, { ...turma, vagas: 0 }] })[0].mensagem, /^Turma 2: /);
});

test('L-09: reprovado em turma exclusiva pode se inscrever em outra turma do mesmo curso', () => {
    const t1 = { id: 't1', vagas: 40, inscritos: 31 }, t2 = { id: 't2', vagas: 40, inscritos: 5 };
    assert.deepEqual(R.turmasParaInscricao([t1, t2]).turmas.map(t => t.id), ['t1', 't2']);
    assert.deepEqual(R.turmasParaInscricao([t1, t2], ['t1']).turmas.map(t => t.id), ['t2']);
    assert.equal(R.turmasParaInscricao([t1], ['t1']).motivo, 'reprovado-nesta-turma');
    assert.equal(R.turmasParaInscricao([{ id: 't1', vagas: 30, inscritos: 30 }]).motivo, 'turma-lotada');
    assert.equal(R.turmasParaInscricao([{ ...t1, encerrada: true }]).motivo, 'sem-turma-aberta');
    assert.equal(R.turmasParaInscricao([]).motivo, 'sem-turma-aberta');
});

test('turma só aceita inscrição dentro do período de inscrições', () => {
    const t1 = { id: 't1', vagas: 40, inscritos: 3, inscricaoDe: '2026-09-01', inscricaoAte: '2026-11-30' };
    const t2 = { id: 't2', vagas: 40, inscritos: 0, inscricaoDe: '2026-11-01', inscricaoAte: '2027-01-31' };
    assert.deepEqual(R.turmasParaInscricao([t1, t2], [], '2026-11-15').turmas.map(t => t.id), ['t1', 't2']);
    assert.deepEqual(R.turmasParaInscricao([t1, t2], [], '2026-12-02').turmas.map(t => t.id),
        ['t2'], 'inscrições da t1 já fecharam');
    assert.deepEqual(R.turmasParaInscricao([t1, t2], [], '2026-11-30').turmas.map(t => t.id),
        ['t1', 't2'], 'o último dia ainda vale');
    assert.deepEqual(R.turmasParaInscricao([t1], [], '2026-12-02'),
        { turmas: [], motivo: 'fora-do-periodo', proximaAbertura: null });
    assert.deepEqual(R.turmasParaInscricao([t2], [], '2026-10-01'),
        { turmas: [], motivo: 'fora-do-periodo', proximaAbertura: '2026-11-01' });
    assert.equal(R.turmasParaInscricao([t1, t2], ['t2'], '2026-12-02').motivo, 'reprovado-nesta-turma');
});

test('curso Padrão sem nenhuma pergunta: só aprova quem assistiu a todas as aulas', () => {
    const base = { acertos: 0, totalQuestoes: 0, totalAulas: 4, inscricaoDia: 0, prazoDias: 30, podeMelhorar: false };
    assert.deepEqual(R.avaliarPadrao({ ...base, aulasConcluidas: 4, diaAtual: 10 }),
        { status: 'aprovado', pct: 100, motivo: 'ultima-aula' });
    assert.deepEqual(R.avaliarPadrao({ ...base, aulasConcluidas: 1, diaAtual: 10 }),
        { status: 'andamento', pct: 25, motivo: null });
    assert.deepEqual(R.avaliarPadrao({ ...base, aulasConcluidas: 0, diaAtual: 31 }),
        { status: 'reprovado', pct: 0, motivo: 'prazo-encerrado' }, 'antes: 0 de 0 virava 100% e aprovava');
    assert.deepEqual(R.avaliarPadrao({ ...base, aulasConcluidas: 4, diaAtual: 31 }),
        { status: 'aprovado', pct: 100, motivo: 'prazo-encerrado' });
});

test('curso com alunos não é excluído, só encerrado', () => {
    assert.equal(R.podeExcluirCurso(0).ok, true);
    assert.deepEqual(R.podeExcluirCurso(3), { ok: false, motivo: 'tem-alunos' });
});

test('D-02: um pedido pendente por curso; recusa exige motivo', () => {
    const pedidos = [{ courseId: 'x1', status: 'pendente' }, { courseId: 'x2', status: 'recusado' }];
    assert.equal(R.podeCriarPedido(pedidos, 'x1').motivo, 'pedido-pendente');
    assert.equal(R.podeCriarPedido(pedidos, 'x2').ok, true, 'pedido já respondido não bloqueia');
    assert.equal(R.podeCriarPedido(pedidos, null).ok, true, 'pedido de criação não tem curso');
    assert.equal(R.validarRespostaPedido(pedidos[0], true), null);
    assert.match(R.validarRespostaPedido(pedidos[0], false, '  '), /motivo/);
    assert.equal(R.validarRespostaPedido(pedidos[0], false, 'Datas erradas'), null);
    assert.match(R.validarRespostaPedido(pedidos[1], true), /já foi respondido/);
});

test('D-03 / L-06: agendamento da prova presencial pelo Regional', () => {
    const ok = { data: '2026-12-12', hora: '09:00', local: 'Sede CRECI-SP' };
    assert.deepEqual(R.validarAgendamentoProva(ok, '2026-10-01'), []);
    assert.match(R.validarAgendamentoProva({ ...ok, data: '' })[0], /data/);
    assert.match(R.validarAgendamentoProva({ ...ok, data: '2026-09-01' }, '2026-10-01')[0], /antes do início/);
    assert.match(R.validarAgendamentoProva({ ...ok, hora: '25:00' })[0], /horário/);
    assert.match(R.validarAgendamentoProva({ ...ok, local: ' ' })[0], /local/);
});

test('L-19: habilitado para prova ao concluir todas as aulas on-line', () => {
    assert.equal(R.habilitadoParaProva(3, 3), true);
    assert.equal(R.habilitadoParaProva(2, 3), false);
    assert.equal(R.habilitadoParaProva(0, 0), false);
});

test('nota presencial: 0 a 100; correção não derruba aprovado (certificado emitido)', () => {
    assert.equal(R.notaValida(0), true);
    assert.equal(R.notaValida('85'), true);
    assert.equal(R.notaValida(''), false);
    assert.equal(R.notaValida(101), false);
    assert.equal(R.notaValida('abc'), false);
    assert.equal(R.podeCorrigirNota(50, 70).ok, true, 'reprovado pode ser corrigido para aprovado');
    assert.equal(R.podeCorrigirNota(70, 85).ok, true);
    assert.equal(R.podeCorrigirNota(70, 40).motivo, 'certificado-emitido');
    assert.equal(R.podeCorrigirNota(null, 40).ok, true, 'primeiro lançamento');
    assert.equal(R.podeCorrigirNota(70, -1).motivo, 'nota-invalida');
});

test('D-04: resumo do relatório e envio só com linhas da própria Regional', () => {
    const linhas = [
        { result: 'aprovado', regional: 'MG' }, { result: 'reprovado', regional: 'MG' },
        { result: 'andamento', regional: 'MG' }, { result: 'habilitado', regional: 'MG' },
    ];
    assert.deepEqual(R.resumoRelatorio(linhas), { total: 4, aprovados: 1, reprovados: 1, emCurso: 2 });
    assert.deepEqual(R.resumoRelatorio([]), { total: 0, aprovados: 0, reprovados: 0, emCurso: 0 });
    assert.equal(R.validarEnvioRelatorio(linhas, 'MG'), null);
    assert.match(R.validarEnvioRelatorio([], 'MG'), /vazio/);
    assert.match(R.validarEnvioRelatorio([...linhas, { result: 'aprovado', regional: 'SP' }], 'MG'), /outra Regional/);
});

test('L-11 / L-16: vídeo em MP4 ou WebM e PDF de apoio, com limite de tamanho', () => {
    const MB = 1024 * 1024;
    assert.equal(R.validarArquivoAula('video', { nome: 'aula1.mp4', tipo: 'video/mp4', tamanho: 300 * MB }), null);
    assert.equal(R.validarArquivoAula('video', { nome: 'AULA.WEBM', tipo: '', tamanho: MB }),
        null, 'extensão em maiúsculas');
    assert.match(R.validarArquivoAula('video', { nome: 'aula.avi', tipo: 'video/x-msvideo', tamanho: MB }),
        /MP4 ou WebM/);
    assert.match(R.validarArquivoAula('video', { nome: 'aula.mp4', tipo: 'video/mp4', tamanho: 2049 * MB }), /2 GB/);
    assert.equal(R.validarArquivoAula('pdf', { nome: 'apostila.pdf', tipo: 'application/pdf', tamanho: 20 * MB }),
        null);
    assert.match(R.validarArquivoAula('pdf', { nome: 'apostila.pdf', tipo: 'application/pdf', tamanho: 21 * MB }),
        /20 MB/);
    assert.match(R.validarArquivoAula('pdf', { nome: 'apostila.docx', tipo: '', tamanho: MB }), /PDF/);
    assert.match(R.validarArquivoAula('pdf', { nome: 'vazio.pdf', tipo: 'application/pdf', tamanho: 0 }), /vazio/);
});

test('duração do vídeo e tamanho do arquivo para exibir', () => {
    assert.equal(R.formatarDuracao(45), '45s');
    assert.equal(R.formatarDuracao(12 * 60 + 20), '12min');
    assert.equal(R.formatarDuracao(65 * 60), '1h05min');
    assert.equal(R.formatarDuracao(120 * 60), '2h');
    assert.equal(R.formatarDuracao(NaN), null);
    assert.equal(R.formatarTamanho(500 * 1024), '500 KB');
    assert.equal(R.formatarTamanho(12.4 * 1024 * 1024), '12,4 MB');
});

test('RF-15: perguntas do exercício escritas por quem cria o curso', () => {
    const q = (extra = {}) => ({ enunciado: 'Qual lei regulamenta a profissão?',
        alternativas: ['Lei 6.530/78', 'Lei 8.245/91', 'Lei 10.406/02'], correta: 0, ...extra });
    assert.equal(R.validarQuestoes([q()]), null);
    assert.match(R.validarQuestoes([]), /ao menos uma pergunta/);
    assert.match(R.validarQuestoes([q({ enunciado: '  ' })]), /enunciado da pergunta 1/);
    assert.match(R.validarQuestoes([q(), q({ alternativas: ['Só uma'] })]),
        /pergunta 2 precisa de ao menos 2 alternativas/);
    assert.match(R.validarQuestoes([q({ alternativas: ['A', 'B', 'C', 'D', 'E', 'F'] })]), /no máximo 5/);
    assert.match(R.validarQuestoes([q({ alternativas: ['A', ' '] })]), /preencha todas as alternativas/);
    assert.match(R.validarQuestoes([q({ alternativas: ['Sim', 'sim '] })]), /repetidas/);
    assert.match(R.validarQuestoes([q({ correta: null })]), /marque a alternativa certa/);
    assert.match(R.validarQuestoes([q({ correta: 3 })]), /marque a alternativa certa/);
    // no cadastro do curso: aula sem exercício (null) não é conferida; a mensagem diz qual aula tem o problema
    const curso = { titulo: 'Curso', tipo: 'padrao', aulas: ['A', 'B'], prazoDias: 30 };
    assert.deepEqual(R.validarCurso({ ...curso, questoesPorAula: [[q()], null] }), []);
    const erro = R.validarCurso({ ...curso, questoesPorAula: [[q()], []] })[0];
    assert.deepEqual([erro.aba, erro.campo, erro.aula], ['estrutura', 'questoes', 1]);
    assert.match(erro.mensagem, /^Aula 2: inclua ao menos uma pergunta/);
});

test('situação da matrícula é a mesma em todas as telas (inclui "aguardando PTAM")', () => {
    const m = (extra = {}) => ({ status: 'andamento', exclusivo: true, aulasOnlineConcluidas: 3, totalAulasOnline: 3,
        notaProva: null, ...extra });
    assert.equal(R.situacaoMatricula(m({ aulasOnlineConcluidas: 2 })), 'andamento');
    assert.equal(R.situacaoMatricula(m()), 'habilitado');
    assert.equal(R.situacaoMatricula(m({ notaProva: 75 })), 'aguardando-ptam'); // a nota aprova, falta o PTAM
    assert.equal(R.situacaoMatricula(m({ status: 'aprovado', notaProva: 75 })), 'aprovado');
    assert.equal(R.situacaoMatricula(m({ status: 'reprovado', notaProva: 40 })), 'reprovado');
    assert.equal(R.situacaoMatricula(m({ exclusivo: false })), 'andamento'); // Padrão não tem prova presencial
    assert.equal(R.resumoRelatorio([{ result: 'aguardando-ptam' }, { result: 'habilitado' }, { result: 'aprovado' }]).emCurso,
        2);
});

test('L-25: falta sem justificativa reprova; a ausência só é registrada a partir do dia da prova', () => {
    const f = (extra = {}) => ({ opcao: 'reprovar', dataProva: '2026-11-28', hoje: '2026-12-08', ...extra });
    assert.deepEqual(R.validarAusencia(f()), []);
    assert.deepEqual(R.validarAusencia(f({ hoje: '2026-11-28' })), []);
    assert.match(R.validarAusencia(f({ hoje: '2026-11-27' }))[0], /ainda não aconteceu/);
    assert.match(R.validarAusencia(f({ opcao: 'outra' }))[0], /Escolha/);
});

test('L-25: falta justificada remarca a prova uma vez, com justificativa, data, horário e local', () => {
    const f = (extra = {}) => ({ opcao: 'remarcar', justificativa: 'Atestado médico', data: '2026-12-15', hora: '09:00',
        local: 'Sede CRECI-SP', remarcacoes: 0, dataProva: '2026-11-28', hoje: '2026-12-08', ...extra });
    assert.deepEqual(R.validarAusencia(f(), '2026-10-01'), []);
    assert.match(R.validarAusencia(f({ justificativa: '  ' }))[0], /justificativa/);
    assert.match(R.validarAusencia(f({ data: '' }))[0], /data da prova/);
    assert.match(R.validarAusencia(f({ data: '2026-12-09' }), '2026-12-12')[0], /antes do início da turma/);
    assert.match(R.validarAusencia(f({ data: '2026-12-07' }), '2026-10-01')[0], /não pode estar no passado/);
    // quem ainda não concluiu as aulas faz a prova dentro da turma
    assert.match(R.validarAusencia(f({ limite: '2026-12-14' }), '2026-10-01')[0], /dentro do período da turma/);
    assert.deepEqual(R.validarAusencia(f({ limite: '2026-12-15' }), '2026-10-01'), []);
    assert.equal(R.REMARCACOES_POR_FALTA, 1);
    assert.equal(R.podeRemarcarProvaPorFalta(0), true);
    assert.equal(R.podeRemarcarProvaPorFalta(1), false);
    assert.match(R.validarAusencia(f({ remarcacoes: 1 }))[0], /já teve a prova remarcada/);
    // sem justificativa, mesmo quem já teve a prova remarcada pode ser reprovado pela nova falta
    assert.deepEqual(R.validarAusencia(f({ opcao: 'reprovar', remarcacoes: 1 })), []);
});

/* ---------- Vídeo, legendas, avaliação, agenda, exercício e pedidos ---------- */

test('continuar o vídeo de onde parou: retoma do ponto, mas recomeça se mal começou ou se já estava no fim', () => {
    assert.equal(R.duracaoEmSegundos('30min'), 1800);
    assert.equal(R.duracaoEmSegundos('1h05min'), 3900);
    assert.equal(R.duracaoEmSegundos('3h'), 10800);
    assert.equal(R.duracaoEmSegundos('45s'), 45);
    assert.equal(R.duracaoEmSegundos('meia hora'), null);
    assert.equal(R.formatarTempo(720), '12:00');
    assert.equal(R.formatarTempo(3723), '1:02:03');
    assert.equal(R.posicaoParaRetomar(720, 1800), 720);
    assert.equal(R.posicaoParaRetomar(720.8, 1800), 720);
    assert.equal(R.posicaoParaRetomar(3, 1800), 0);      // mal começou
    assert.equal(R.posicaoParaRetomar(1797, 1800), 0);   // já estava no fim
    assert.equal(R.posicaoParaRetomar(undefined, 1800), 0);
    assert.equal(R.posicaoParaRetomar(720, Infinity), 720); // vídeo de verdade antes de saber a duração
});

test('legendas: lê .vtt e .srt, monta o .vtt do player e acha a fala de cada momento', () => {
    const srt = R.lerLegenda('1\r\n00:00:01,500 --> 00:00:04,000\r\nOlá <i>turma</i>\r\n\r\n2\r\n00:00:05,000 --> 00:00:07,000\r\nSegunda fala\r\n');
    assert.deepEqual(srt.legendas,
        [{ ini: 1.5, fim: 4, texto: 'Olá turma' }, { ini: 5, fim: 7, texto: 'Segunda fala' }]);
    const vtt = R.lerLegenda('WEBVTT\n\n00:01.000 --> 00:03.250 align:start\nPrimeira\nlinha dupla\n\nNOTE comentário\n\n01:00:00.000 --> 01:00:02.000\nDepois de uma hora');
    assert.equal(vtt.legendas.length, 2);
    assert.equal(vtt.legendas[0].texto, 'Primeira linha dupla');
    assert.equal(vtt.legendas[1].ini, 3600);
    assert.ok(R.lerLegenda('isto não é legenda').erro);
    assert.ok(R.lerLegenda('00:00:05,000 --> 00:00:02,000\nfim antes do início').erro);
    assert.equal(R.gerarVtt([{ ini: 1, fim: 3.25, texto: 'Oi' }]), 'WEBVTT\n\n00:00:01.000 --> 00:00:03.250\nOi\n');
    assert.equal(R.legendaNoTempo(srt.legendas, 2).texto, 'Olá turma');
    assert.equal(R.legendaNoTempo(srt.legendas, 4.5), null); // entre duas falas
    assert.equal(R.validarArquivoAula('legenda', { nome: 'aula1.srt', tipo: '', tamanho: 2000 }), null);
    assert.match(R.validarArquivoAula('legenda', { nome: 'aula1.docx', tipo: '', tamanho: 2000 }), /\.vtt ou \.srt/);
    assert.match(R.validarArquivoAula('legenda', { nome: 'aula1.vtt', tipo: 'text/vtt', tamanho: 2 * 1024 * 1024 }),
        /limite de 1 MB/);
});

test('avaliação do curso: nota de 1 a 5, comentário até 500 caracteres; média com uma casa', () => {
    assert.equal(R.validarAvaliacao({ estrelas: 5, comentario: '' }), null);
    assert.match(R.validarAvaliacao({ estrelas: 0 }), /1 a 5/);
    assert.match(R.validarAvaliacao({ estrelas: 6 }), /1 a 5/);
    assert.match(R.validarAvaliacao({ estrelas: 4.5 }), /1 a 5/);
    assert.match(R.validarAvaliacao({ estrelas: 4, comentario: 'x'.repeat(501) }), /500/);
    const r = R.resumoAvaliacoes([5, 4, 4, 'x', 6]);
    assert.equal(r.total, 3);
    assert.equal(r.media, 4.3);
    assert.deepEqual(r.porEstrela, { 1: 0, 2: 0, 3: 0, 4: 2, 5: 1 });
    assert.equal(R.resumoAvaliacoes([]).media, null);
});

test('avise-me: entra na lista quem não consegue se inscrever por falta de turma', () => {
    ['turma-lotada', 'fora-do-periodo', 'sem-turma-aberta', 'reprovado-nesta-turma']
        .forEach(m => assert.equal(R.podeEntrarNaListaEspera(m), true, m));
    ['ja-aprovado', 'ja-inscrito', null].forEach(m => assert.equal(R.podeEntrarNaListaEspera(m), false, String(m)));
    // quando a lista é conferida, vale a mesma regra da inscrição: turma nova com vaga e no período avisa
    const lotada = { id: 't1', vagas: 5, inscritos: 5, inscricaoDe: '2026-09-01', inscricaoAte: '2026-12-31' };
    assert.equal(R.turmasParaInscricao([lotada], [], '2026-12-03').motivo, 'turma-lotada');
    const nova = { id: 't2', vagas: 20, inscritos: 0, inscricaoDe: '2026-12-01', inscricaoAte: '2027-01-31' };
    assert.deepEqual(R.turmasParaInscricao([lotada, nova], [], '2026-12-03').turmas.map(t => t.id), ['t2']);
});

test('prova na agenda: .ics com horário local e lembrete; links do Google Agenda e do Outlook', () => {
    const ev = { titulo: 'Prova presencial: Avaliação, PTAM', data: '2027-05-10', hora: '09:00', duracaoMin: 180,
        local: 'Sede CRECI-SP; Rua Pamplona, 1200', descricao: 'Leve documento', uid: 'prova-x1' };
    const ics = R.gerarIcs(ev);
    assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
    assert.match(ics, /\r\nDTSTART:20270510T090000\r\n/);   // sem Z: horário local de quem adiciona
    assert.match(ics, /\r\nDTEND:20270510T120000\r\n/);     // 3 horas de prova
    // vírgula e ponto e vírgula escapados
    assert.ok(ics.includes('\r\nSUMMARY:Prova presencial: Avaliação\\, PTAM\r\n'));
    assert.ok(ics.includes('\r\nLOCATION:Sede CRECI-SP\\; Rua Pamplona\\, 1200\r\n'));
    assert.match(ics, /\r\nTRIGGER:-P1D\r\n/);              // lembrete um dia antes
    const g = new URL(R.linkGoogleAgenda(ev));
    assert.equal(g.hostname, 'calendar.google.com');
    assert.equal(g.searchParams.get('dates'), '20270510T090000/20270510T120000');
    assert.equal(g.searchParams.get('location'), ev.local);
    const o = new URL(R.linkOutlook(ev));
    assert.equal(o.searchParams.get('startdt'), '2027-05-10T09:00:00');
    assert.equal(o.searchParams.get('enddt'), '2027-05-10T12:00:00');
    // prova que passa da meia-noite muda o dia
    assert.match(R.gerarIcs({ ...ev, hora: '23:00', duracaoMin: 120 }), /DTEND:20270511T010000/);
});

test('certificado no LinkedIn: formulário do perfil já preenchido com curso, CRECI, mês e ano e código', () => {
    const u = new URL(R.linkLinkedinCertificado({ curso: 'Fotografia de Imóveis', organizacao: 'CRECI-SP',
        data: '15/05/2026', codigo: '1544-E33F' }));
    assert.equal(u.hostname, 'www.linkedin.com');
    assert.equal(u.pathname, '/profile/add');
    assert.equal(u.searchParams.get('startTask'), 'CERTIFICATION_NAME');
    assert.equal(u.searchParams.get('name'), 'Fotografia de Imóveis');
    assert.equal(u.searchParams.get('organizationName'), 'CRECI-SP');
    assert.equal(u.searchParams.get('issueYear'), '2026');
    assert.equal(u.searchParams.get('issueMonth'), '5');
    assert.equal(u.searchParams.get('certId'), '1544-E33F');
});

test('L-26: a aula só é concluída com 60% no exercício; 3 tentativas abaixo disso pedem reassistir a aula', () => {
    assert.equal(R.situacaoExercicio([], 3), 'refazer');                 // ainda não tentou
    assert.equal(R.situacaoExercicio([{ acertos: 1 }], 3), 'refazer');   // 33%: tenta de novo
    assert.equal(R.situacaoExercicio([{ acertos: 1 }, { acertos: 0 }], 3), 'refazer');
    // 3 tentativas, nenhuma com 60%
    assert.equal(R.situacaoExercicio([{ acertos: 1 }, { acertos: 0 }, { acertos: 1 }], 3), 'reassistir');
    assert.equal(R.situacaoExercicio([{ acertos: 2 }], 3), 'atingiu');   // 2 de 3 = 66,7%
    // vale a melhor, mesmo na última
    assert.equal(R.situacaoExercicio([{ acertos: 0 }, { acertos: 0 }, { acertos: 2 }], 3), 'atingiu');
    assert.equal(R.situacaoExercicio([{ acertos: 3 }], 5), 'atingiu');   // 60% exatos
    assert.equal(R.situacaoExercicio([{ acertos: 2 }], 5), 'refazer');   // 40%
});

test('L-27: pedido do corretor vai para o Master (cadastro) ou para a Regional (curso)', () => {
    assert.equal(R.destinoSolicitacao('regional'), 'master');
    assert.equal(R.destinoSolicitacao('email'), 'master');
    assert.equal(R.destinoSolicitacao('nota'), 'regional');
    assert.equal(R.destinoSolicitacao('remarcar'), 'regional');
    assert.equal(R.destinoSolicitacao('outro'), 'regional');
    assert.equal(R.destinoSolicitacao('apagar-tudo'), null);
});

test('L-27: o formulário do pedido confere o que cada tipo exige', () => {
    const base = { regionalAtual: 'SP', emailAtual: 'lucas.almeida', texto: 'Mudei de cidade.' };
    assert.deepEqual(R.validarSolicitacao({ ...base, tipo: 'regional', novaRegional: 'RJ' }, []), []);
    assert.match(R.validarSolicitacao({ ...base, tipo: 'regional', novaRegional: '' }, [])[0], /nova Regional/);
    assert.match(R.validarSolicitacao({ ...base, tipo: 'regional', novaRegional: 'SP' }, [])[0], /mesma/);
    assert.deepEqual(R.validarSolicitacao({ ...base, tipo: 'regional', novaRegional: 'RJ', regionais: ['SP', 'RJ'] }, []), []);
    assert.match(R.validarSolicitacao({ ...base, tipo: 'regional', novaRegional: 'ZZ', regionais: ['SP', 'RJ'] }, [])[0],
        /desconhecida/, 'Regional fora da lista é recusada');
    assert.deepEqual(R.validarSolicitacao({ ...base, tipo: 'email', novoEmail: 'l.almeida', emailsEmUso: ['lucas.almeida'] }, []),
        []);
    assert.match(R.validarSolicitacao({ ...base, tipo: 'email', novoEmail: 'l@almeida' }, [])[0], /inválido/);
    assert.match(R.validarSolicitacao({ ...base, tipo: 'email', novoEmail: 'lucas.almeida' }, [])[0], /mesmo/);
    assert.match(R.validarSolicitacao({ ...base, tipo: 'email', novoEmail: 'joao.silva', emailsEmUso: ['joao.silva'] }, [])[0],
        /outra pessoa/);
    assert.match(R.validarSolicitacao({ ...base, tipo: 'nota', courseId: '' }, [])[0], /curso/);
    assert.deepEqual(R.validarSolicitacao({ ...base, tipo: 'remarcar', courseId: 'x1' }, []), []);
    assert.match(R.validarSolicitacao({ ...base, tipo: 'outro', texto: '  ' }, [])[0], /motivo/);
    assert.match(R.validarSolicitacao({ ...base, tipo: '' }, [])[0], /tipo/);
    // um pedido igual pendente de cada vez (por curso, nos pedidos de curso); respondido, pode pedir de novo
    const pendente = [{ tipo: 'remarcar', courseId: 'x1', status: 'pendente' }];
    assert.match(R.validarSolicitacao({ ...base, tipo: 'remarcar', courseId: 'x1' }, pendente)[0], /pedido igual/);
    assert.deepEqual(R.validarSolicitacao({ ...base, tipo: 'remarcar', courseId: 'x2' }, pendente), []);
    assert.deepEqual(R.validarSolicitacao({ ...base, tipo: 'remarcar', courseId: 'x1' }, [{ ...pendente[0], status: 'recusado' }]),
        []);
});

test('L-27: recusar pedido de corretor exige motivo; pedido respondido não muda', () => {
    const s = { status: 'pendente' };
    assert.equal(R.validarRespostaSolicitacao(s, true, ''), null);
    assert.match(R.validarRespostaSolicitacao(s, false, '  '), /motivo/);
    assert.equal(R.validarRespostaSolicitacao(s, false, 'A nota está correta.'), null);
    assert.match(R.validarRespostaSolicitacao({ status: 'aceito' }, true, ''), /já foi respondido/);
});

/* ---------- Turmas, prova presencial e edição de curso ---------- */

test('L-28: no Exclusivo, a Aula 1 não abre antes do início da turma', () => {
    const aulas = [{ concluidaDia: null }, { concluidaDia: null }];
    assert.equal(R.diaLiberacaoAula(0, 7, aulas, 40), 40);   // inscrito antes: espera o início da turma
    assert.equal(R.diaLiberacaoAula(0, 50, aulas, 40), 51);  // turma já começou: dia seguinte à inscrição
    assert.equal(R.diaLiberacaoAula(0, 7, aulas, null), 8);  // Padrão: sem turma
    assert.equal(R.diaLiberacaoAula(1, 7, [{ concluidaDia: 41 }, { concluidaDia: null }], 40), 41);
});

test('L-28: no fim da turma, reprova quem não concluiu as aulas on-line; habilitado continua', () => {
    const f = (extra = {}) => ({ turmaAte: '2026-12-18', hoje: '2026-12-19', aulasOnlineConcluidas: 2,
        totalAulasOnline: 3, ...extra });
    assert.equal(R.reprovaNoFimDaTurma(f()), true);
    assert.equal(R.reprovaNoFimDaTurma(f({ hoje: '2026-12-18' })), false, 'o último dia da turma ainda vale');
    assert.equal(R.reprovaNoFimDaTurma(f({ aulasOnlineConcluidas: 3 })), false, 'habilitado espera a prova ou a nota');
    assert.equal(R.reprovaNoFimDaTurma(f({ turmaAte: '' })), false);
});

test('nota da prova: só número inteiro, e só a partir do dia da prova', () => {
    assert.equal(R.notaValida(59.5), false);
    assert.equal(R.notaValida('60'), true);
    assert.equal(R.notaValida(100), true);
    assert.equal(R.avaliarExclusivo(59).status, 'reprovado');
    assert.equal(R.avaliarExclusivo(59).pct, 59);
    assert.equal(R.provaJaAconteceu('2026-11-28', '2026-11-27'), false);
    assert.equal(R.provaJaAconteceu('2026-11-28', '2026-11-28'), true);
    assert.equal(R.provaJaAconteceu('', '2026-11-28'), false);
});

test('L-25: a prova pode ser remarcada antes da data, com justificativa; a falta, só depois', () => {
    const f = (extra = {}) => ({ opcao: 'remarcar', justificativa: 'Viagem a trabalho', data: '2026-12-20',
        hora: '09:00', local: 'Sede', remarcacoes: 0, dataProva: '2026-12-15', hoje: '2026-12-10', ...extra });
    assert.deepEqual(R.validarAusencia(f(), '2026-10-01'), []);
    assert.match(R.validarAusencia(f({ opcao: 'reprovar' }))[0], /ainda não aconteceu/);
    assert.deepEqual(R.validarAusencia(f({ opcao: 'reprovar', hoje: '2026-12-15' })),
        [], 'no dia da prova a falta já pode ser registrada');
    assert.match(R.validarAusencia(f({ remarcacoes: 1 }))[0], /já teve a prova remarcada/);
});

test('só fez a prova quem concluiu as aulas on-line até o dia dela', () => {
    assert.equal(R.podiaFazerProva(40, 45), true);
    assert.equal(R.podiaFazerProva(45, 45), true, 'concluir no dia da prova ainda vale');
    assert.equal(R.podiaFazerProva(46, 45), false, 'concluiu depois: não fez aquela prova');
    assert.equal(R.podiaFazerProva(null, 45), false);
});

test('RN-07: aviso de prazo cinco dias antes do fim, uma vez', () => {
    assert.equal(R.diaDeAvisarPrazo(35, 10, 30), true);   // limite = 40; aviso no dia 35
    assert.equal(R.diaDeAvisarPrazo(34, 10, 30), false);
    assert.equal(R.diaDeAvisarPrazo(36, 10, 30), false);
    assert.equal(R.diaDeAvisarPrazo(10, 10, 5), false, 'curso de 5 dias ou menos não tem aviso');
});

test('edição de curso com alunos: não apaga aula nem turma com alunos, nem muda a quantidade de perguntas', () => {
    const atual = { aulas: [{ id: 'l1', titulo: 'Aula 1', perguntas: 3 }, { id: 'l2', titulo: 'Aula 2', perguntas: 3 }],
        turmas: [{ id: 't1', nome: 'Turma 1', vagas: 40, inscritos: 8 }, { id: 't2', nome: 'Turma 2', vagas: 40, inscritos: 0 }] };
    const novo = (extra = {}) => ({ aulas: atual.aulas, turmas: atual.turmas, ...extra });
    assert.deepEqual(R.conflitosEdicaoCurso(atual, novo(), true), []);
    assert.match(R.conflitosEdicaoCurso(atual, novo({ turmas: [atual.turmas[1]] }), true)[0],
        /"Turma 1" tem 8 inscritos e não pode ser apagada/);
    assert.deepEqual(R.conflitosEdicaoCurso(atual, novo({ turmas: [atual.turmas[0]] }), true),
        [], 'turma sem alunos pode sair');
    assert.match(R.conflitosEdicaoCurso(atual, novo({ turmas: [{ ...atual.turmas[0], vagas: 5 }, atual.turmas[1]] }), true)[0],
        /vagas não podem ficar abaixo/);
    assert.match(R.conflitosEdicaoCurso(atual, novo({ aulas: [atual.aulas[0]] }), true)[0],
        /"Aula 2" já foi feita por alunos e não pode ser apagada/);
    assert.match(R.conflitosEdicaoCurso(atual, novo({ aulas: [atual.aulas[0], { ...atual.aulas[1], perguntas: 2 }] }), true)[0],
        /quantidade de perguntas não muda/);
    // curso sem alunos: aulas podem ser trocadas à vontade
    assert.deepEqual(R.conflitosEdicaoCurso({ ...atual, turmas: [] }, novo({ aulas: [atual.aulas[0]], turmas: [] }), false),
        []);
    // Exclusivo com alunos em andamento não ganha aula nova
    const comNova = novo({ aulas: [...atual.aulas, { id: 'l3', titulo: 'Aula 3', perguntas: 1 }] });
    assert.deepEqual(R.conflitosEdicaoCurso(atual, comNova, true, false), []);
    assert.match(R.conflitosEdicaoCurso(atual, comNova, true, true)[0], /alunos em andamento/);
});

test('cadastro de curso: carga horária, prazo e vagas em números inteiros', () => {
    const ok = { titulo: 'IA', tipo: 'padrao', aulas: ['Aula 1'], prazoDias: 30, cargaHoraria: 10 };
    assert.deepEqual(R.validarCurso(ok), []);
    assert.equal(R.validarCurso({ ...ok, cargaHoraria: 0 })[0].campo, 'cargaHoraria');
    assert.equal(R.validarCurso({ ...ok, cargaHoraria: 2.5 })[0].campo, 'cargaHoraria');
    assert.equal(R.validarCurso({ ...ok, prazoDias: 1.5 })[0].campo, 'prazoDias');
    const turma = { inscricaoDe: '2027-01-01', inscricaoAte: '2027-01-31', turmaDe: '2027-02-01',
        turmaAte: '2027-03-31', vagas: 20 };
    const excl = t => R.validarCurso({ titulo: 'X', tipo: 'exclusivo', aulas: ['Aula 1'], cargaHoraria: 10,
        turmas: [{ ...turma, ...t }] });
    assert.deepEqual(excl({}), []);
    assert.equal(excl({ vagas: 0 })[0].campo, 'vagas');
    assert.equal(excl({ vagas: 2.5 })[0].campo, 'vagas');
    assert.match(excl({ inscricaoAte: '2027-04-15' })[0].mensagem,
        /inscrições não podem terminar depois do fim da turma/);
});

test('prova na agenda: o carimbo do arquivo .ics é a hora em que foi gerado, em UTC', () => {
    const ev = { titulo: 'Prova', data: '2027-05-10', hora: '09:00', duracaoMin: 60, local: 'Sede', descricao: '',
        uid: 'p1' };
    assert.match(R.gerarIcs(ev, new Date(Date.UTC(2026, 11, 10, 14, 5, 9))), /\r\nDTSTAMP:20261210T140509Z\r\n/);
    assert.match(R.gerarIcs(ev), /\r\nDTSTAMP:\d{8}T\d{6}Z\r\n/);
});
