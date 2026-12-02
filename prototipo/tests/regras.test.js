// Executar: node --test prototipo/tests
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../js/regras.js');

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
    // 3 aulas feitas e todas certas: 9 de 12 = 75% -> aprovado pelo aproveitamento (D2 s5)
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
    const e = { totalQuestoes: 12, totalAulas: 4, aulasConcluidas: 4, inscricaoDia: 10, prazoDias: 30, acertos: 7, podeMelhorar: true };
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

    const turma = { vagas: 20, inscricaoDe: '2027-01-01', inscricaoAte: '2027-01-31', turmaDe: '2027-02-01', turmaAte: '2027-03-01' };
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
    assert.deepEqual(R.turmasParaInscricao([t1, t2], [], '2026-12-02').turmas.map(t => t.id), ['t2'], 'inscrições da t1 já fecharam');
    assert.deepEqual(R.turmasParaInscricao([t1, t2], [], '2026-11-30').turmas.map(t => t.id), ['t1', 't2'], 'o último dia ainda vale');
    assert.deepEqual(R.turmasParaInscricao([t1], [], '2026-12-02'), { turmas: [], motivo: 'fora-do-periodo', proximaAbertura: null });
    assert.deepEqual(R.turmasParaInscricao([t2], [], '2026-10-01'), { turmas: [], motivo: 'fora-do-periodo', proximaAbertura: '2026-11-01' });
    assert.equal(R.turmasParaInscricao([t1, t2], ['t2'], '2026-12-02').motivo, 'reprovado-nesta-turma');
});

test('curso Padrão sem nenhuma pergunta: só aprova quem assistiu a todas as aulas', () => {
    const base = { acertos: 0, totalQuestoes: 0, totalAulas: 4, inscricaoDia: 0, prazoDias: 30, podeMelhorar: false };
    assert.deepEqual(R.avaliarPadrao({ ...base, aulasConcluidas: 4, diaAtual: 10 }), { status: 'aprovado', pct: 100, motivo: 'ultima-aula' });
    assert.deepEqual(R.avaliarPadrao({ ...base, aulasConcluidas: 1, diaAtual: 10 }), { status: 'andamento', pct: 25, motivo: null });
    assert.deepEqual(R.avaliarPadrao({ ...base, aulasConcluidas: 0, diaAtual: 31 }), { status: 'reprovado', pct: 0, motivo: 'prazo-encerrado' }, 'antes: 0 de 0 virava 100% e aprovava');
    assert.deepEqual(R.avaliarPadrao({ ...base, aulasConcluidas: 4, diaAtual: 31 }), { status: 'aprovado', pct: 100, motivo: 'prazo-encerrado' });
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
    assert.equal(R.validarArquivoAula('video', { nome: 'AULA.WEBM', tipo: '', tamanho: MB }), null, 'extensão em maiúsculas');
    assert.match(R.validarArquivoAula('video', { nome: 'aula.avi', tipo: 'video/x-msvideo', tamanho: MB }), /MP4 ou WebM/);
    assert.match(R.validarArquivoAula('video', { nome: 'aula.mp4', tipo: 'video/mp4', tamanho: 2049 * MB }), /2 GB/);
    assert.equal(R.validarArquivoAula('pdf', { nome: 'apostila.pdf', tipo: 'application/pdf', tamanho: 20 * MB }), null);
    assert.match(R.validarArquivoAula('pdf', { nome: 'apostila.pdf', tipo: 'application/pdf', tamanho: 21 * MB }), /20 MB/);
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
    const q = (extra = {}) => ({ enunciado: 'Qual lei regulamenta a profissão?', alternativas: ['Lei 6.530/78', 'Lei 8.245/91', 'Lei 10.406/02'], correta: 0, ...extra });
    assert.equal(R.validarQuestoes([q()]), null);
    assert.match(R.validarQuestoes([]), /ao menos uma pergunta/);
    assert.match(R.validarQuestoes([q({ enunciado: '  ' })]), /enunciado da pergunta 1/);
    assert.match(R.validarQuestoes([q(), q({ alternativas: ['Só uma'] })]), /pergunta 2 precisa de ao menos 2 alternativas/);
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
    const m = (extra = {}) => ({ status: 'andamento', exclusivo: true, aulasOnlineConcluidas: 3, totalAulasOnline: 3, notaProva: null, ...extra });
    assert.equal(R.situacaoMatricula(m({ aulasOnlineConcluidas: 2 })), 'andamento');
    assert.equal(R.situacaoMatricula(m()), 'habilitado');
    assert.equal(R.situacaoMatricula(m({ notaProva: 75 })), 'aguardando-ptam'); // a nota aprova, falta o PTAM
    assert.equal(R.situacaoMatricula(m({ status: 'aprovado', notaProva: 75 })), 'aprovado');
    assert.equal(R.situacaoMatricula(m({ status: 'reprovado', notaProva: 40 })), 'reprovado');
    assert.equal(R.situacaoMatricula(m({ exclusivo: false })), 'andamento'); // Padrão não tem prova presencial
    assert.equal(R.resumoRelatorio([{ result: 'aguardando-ptam' }, { result: 'habilitado' }, { result: 'aprovado' }]).emCurso, 2);
});
