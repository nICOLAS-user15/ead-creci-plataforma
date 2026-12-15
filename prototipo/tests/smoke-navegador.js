/*
 * Cenário de teste de navegador: percorre os fluxos do protótipo e escreve PASS/FAIL na página.
 * Executado por rodar-smoke.js, que injeta este arquivo no final do index.html.
 */
(async () => {
    const out = [];
    const errors = [];
    window.addEventListener('error', e => errors.push(String(e.message)));

    /* ---------- Funções de apoio ---------- */

    // relatórios e pedidos que já vêm nos dados de exemplo
    const REL_EX = SENT_REPORTS.length, PED_EX = PEDIDOS.length;

    // registra PASS ou FAIL; na falha, `extra` mostra o valor encontrado
    const check = (name, cond, extra = '') =>
        out.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  -> ' + extra}`);
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    // contas do cadastro simulado (dados.js)
    const CONTA = { corretor: ['SP', 'lucas.almeida'], admin_regional: ['MG', 'helena.prado'],
        admin_master: ['SP', 'ricardo.alves'] };
    // tenta entrar; devolve a mensagem de erro do e-mail ('' se o e-mail foi aceito)
    const tryLogin = (p, reg, email) => {
        if (STATE.loggedIn) logout();
        selectRegional(reg); selectProfile(p);
        $('#login-email').value = email; submitEmail();
        return $('#login-email-error').hidden ? '' : $('#login-email-error').textContent;
    };
    const loginAs = async (p, reg = CONTA[p][0], email = CONTA[p][1]) => {
        const erro = tryLogin(p, reg, email);
        if (erro) throw new Error(`login de ${email} recusado: ${erro}`);
        openMagicLink();
        await sleep(700);
    };
    // faz o exercício da aula idx do curso; certo = true acerta tudo, false erra tudo
    const doLesson = (courseId, idx, certo) => {
        openClassroom(courseId); openLesson(idx); markWatched();
        const cr = STATE.classroom;
        const qs = quizFor(courseId, idx);
        qs.forEach((q, qi) => { cr.answers[qi] = certo ? q.answer : (q.answer + 1) % q.options.length; });
        submitQuiz();
        closeModal();
    };
    // nova tentativa no exercício de uma aula já feita
    const retry = (courseId, idx, certo) => {
        openClassroom(courseId); openLesson(idx); retryQuiz();
        const cr = STATE.classroom;
        quizFor(courseId, idx).forEach((q, qi) => {
            cr.answers[qi] = certo ? q.answer : (q.answer + 1) % q.options.length;
        });
        submitQuiz();
        closeModal();
    };
    // matrícula em andamento, aprovada e reprovações de um corretor (por padrão, o Lucas Almeida)
    const ML = 'lucas.almeida';
    const ativa = (courseId, email = ML) => matriculaAtiva(courseId, email);
    const falhas = (email = ML) => reprovacoes(email);
    // aula do formulário de curso, com exercício de uma pergunta
    const aula = title => ({ title, quiz: true, video: null, pdf: null, text: null,
        questions: [{ q: `Pergunta de ${title}?`, options: ['Certa', 'Errada', 'Outra'], answer: 0 }] });
    // linha de um aluno na tela Prova presencial
    const linha = (courseId, turma, name) => examRows(courseById(courseId), turma).find(r => r.name === name);
    const turmaOk = { name: '', seats: 20, seatsTaken: 0, enrollFrom: '2027-01-01', enrollTo: '2027-01-31',
        classFrom: '2027-02-01', classTo: '2027-03-31', closed: false };
    // datas contadas a partir do dia simulado (os exemplos de dados.js também são relativos a hoje)
    const dia = n => isoOfDay(SIM.day + n);
    const compacta = iso => iso.replace(/-/g, '');
    const termsOpen = () => $('#modal').classList.contains('active') && !!$('#terms-check');
    const enroll = id => { enrollCourse(id); $('#terms-check').checked = true; confirmEnroll(id); };

    try {
        /* ---------- Login ---------- */

        check('tela de login não tem validação de certificado (D-05)', !$('#app-login [onclick*="alid"]'));

        // o e-mail é conferido com o perfil e a Regional escolhidos
        check('e-mail fora do cadastro é recusado',
            /cadastro de corretores ativos/.test(tryLogin('corretor', 'SP', 'fulano.qualquer')));
        check('corretor na Regional errada é recusado', /CRECI-SP/.test(tryLogin('corretor', 'MG', 'lucas.almeida')));
        check('corretor não entra como Administrador Master',
            /Administrador Master/.test(tryLogin('admin_master', 'SP', 'lucas.almeida')));
        check('Administrador Regional não entra como Master',
            /Administrador Master/.test(tryLogin('admin_master', 'MG', 'helena.prado')));
        check('e-mail recusado não abre a plataforma', !STATE.loggedIn && STATE.loginStep === 3);
        selectRegional('MG'); selectProfile('admin_regional');
        check('e-mail de exemplo da Regional escolhida já vem preenchido',
            ['helena.prado', 'paulo.souza'].includes($('#login-email').value), $('#login-email').value);

        /* ---------- Corretor: certificados, aulas, tentativas e aprovação ---------- */

        await loginAs('corretor');
        // o corretor valida certificados em Meus Certificados
        switchView('certificados');
        fillCode('8812-C04A');
        check('corretor valida certificado por código em Meus Certificados',
            /Certificado válido/.test($('#val-result').textContent), $('#val-result').textContent.slice(0, 80));
        fillCode('0000-AAAA');
        check('código inexistente é recusado', /não encontrado/.test($('#val-result').textContent));
        switchView('catalogo');
        check('nome do usuário vem do cadastro',
            currentUser().name === 'Lucas Almeida' && userEmail() === 'lucas.almeida@creci.org.br');
        check('home do corretor é Todos os Cursos', STATE.view === 'catalogo', STATE.view);
        const navs = $$('.nav-section[data-perm="aula.cursar"] .nav-link').map(b => b.textContent.trim());
        check('abas na ordem do PPTX',
            navs.join('|') === 'Todos os Cursos|Meus Cursos|Meus Certificados', navs.join('|'));

        // "Continuar" leva direto à próxima aula que o aluno pode fazer; com a próxima trancada, mostra a lista
        switchView('meus-cursos');
        $('#view-root .course-row button.btn-primary').click();
        check('"Continuar" abre direto a próxima aula disponível',
            STATE.classroom?.courseId === 'c1' && STATE.classroom.lessonIdx === 1
                && /Juros Simples/.test($('#modal-body h3')?.textContent || ''),
            JSON.stringify(STATE.classroom));
        closeModal();
        switchView('catalogo');

        // liberação das aulas
        check('aula 2 do c1 liberada (aula 1 concluída)', lessonState(courseById('c1'), 1).key === 'available');
        check('aula 3 travada até concluir a 2',
            lessonState(courseById('c1'), 2).reason === 'Conclua a aula anterior',
            lessonState(courseById('c1'), 2).reason);

        // curso Exclusivo com vídeo, PDF, legendas e perguntas próprias (o mesmo curso em três Regionais)
        const x1a = courseById('x1').lessons;
        check('curso exclusivo tem vídeo, PDF, legendas e perguntas próprias nas 3 aulas on-line',
            x1a.slice(0, 3).every(l => l.video && /^midia\/x1-aula\d-.*\.mp4$/.test(l.video.url) && l.pdf
                && l.captions.cues.length > 5 && l.questions.length === 3)
                && !x1a[3].video && /PTAM/.test(x1a[0].questions[0].q),
            JSON.stringify(x1a[0].video));
        check('o curso igual das outras Regionais recebe as mesmas aulas, em cópia própria',
            ['x3', 'x4'].every(id => courseById(id).lessons[1].video.url === x1a[1].video.url
                && courseById(id).lessons[1].questions !== x1a[1].questions
                && courseById(id).lessons[1].questions[0].q === x1a[1].questions[0].q));

        // a aula só é concluída, e a próxima só abre, com 60% no exercício
        doLesson('c1', 1, false);
        let enr = ativa('c1');
        check('abaixo de 60% a tentativa fica guardada, mas a aula não é concluída',
            enr.lessons.l2.attempts.length === 1 && enr.lessons.l2.correct === 0 && !enr.lessons.l2.done,
            JSON.stringify(enr.lessons.l2));
        check('aula 3 continua travada enquanto o exercício da 2 está abaixo de 60%',
            lessonState(courseById('c1'), 2).reason === 'Conclua a aula anterior',
            JSON.stringify(lessonState(courseById('c1'), 2)));
        openClassroom('c1'); openLesson(1);
        check('o exercício mostra em qual tentativa o aluno está e a regra dos 60%',
            /Tentativa 2 de 3/.test($('#quiz-rule')?.textContent || '') && /60%/.test($('#quiz-rule').textContent),
            $('#quiz-rule')?.textContent);
        closeModal();
        retry('c1', 1, false);
        check('2 tentativas abaixo de 60%: ainda pode refazer, sem reassistir',
            enr.lessons.l2.attempts.length === 2 && !enr.lessons.l2.mustRewatch && !enr.lessons.l2.done);
        openClassroom('c1'); openLesson(1); retryQuiz();
        quizFor('c1', 1).forEach((q, qi) => { STATE.classroom.answers[qi] = (q.answer + 1) % q.options.length; });
        submitQuiz();
        check('3 tentativas abaixo de 60%: precisa reassistir a aula',
            enr.lessons.l2.mustRewatch === true && enr.lessons.l2.watched === false && !enr.lessons.l2.done
                && lessonState(courseById('c1'), 1).porNota === true,
            JSON.stringify(enr.lessons.l2));
        check('quem vai reassistir não vê o gabarito, recebe o botão "Reassistir a aula" e uma notificação',
            !!$('#btn-rewatch') && !$('#quiz-form .quiz-opt.correct')
                && visibleNotifs().some(n => /não atingiu 60%/.test(n.msg)));
        rewatchLesson();
        check('a aula volta ao vídeo, com o aviso das 3 tentativas',
            /não atingiu 60%/.test($('#rewatch-alert')?.textContent || '') && !$('#quiz-form'),
            $('#rewatch-alert')?.textContent);
        markWatched();
        check('reassistir devolve as 3 tentativas e guarda as antigas no histórico',
            !enr.lessons.l2.mustRewatch && enr.lessons.l2.attempts.length === 0
                && enr.lessons.l2.attemptsAnteriores.length === 3
                && /Tentativa 1 de 3/.test($('#quiz-rule')?.textContent || ''),
            JSON.stringify(enr.lessons.l2));
        closeModal();
        doLesson('c1', 1, true);
        check('com 60% ou mais a aula é concluída e a próxima abre na hora',
            enr.lessons.l2.done === true && enr.lessons.l2.correct === 3 && enr.lessons.l2.doneDay === SIM.day
                && lessonState(courseById('c1'), 2).key === 'available',
            JSON.stringify(enr.lessons.l2));
        // aula concluída: o botão leva direto para a aula seguinte
        openClassroom('c1'); openLesson(1);
        check('aula concluída oferece "Ir para a próxima aula"', !!$('#btn-next-lesson'));
        $('#btn-next-lesson').click();
        check('o botão abre a aula seguinte', STATE.classroom.lessonIdx === 2);
        closeModal();

        // 3 tentativas; vale a maior nota
        retry('c1', 1, false);
        check('tentativa pior não derruba a maior nota nem reabre a aula',
            enr.lessons.l2.correct === 3 && enr.lessons.l2.attempts.length === 2 && enr.lessons.l2.done === true,
            JSON.stringify(enr.lessons.l2));
        retry('c1', 1, false);
        retry('c1', 1, true);
        check('não há 4ª tentativa', enr.lessons.l2.attempts.length === 3);

        // aprovação: com cada exercício em 60% ou mais, concluir a última aula aprova na hora
        for (let i = 0; i < 4; i++) {
            advanceDay();
            const l = courseById('c1').lessons[i];
            if ((enr.lessons[l.id] || {}).done) continue;
            if (l.quiz) doLesson('c1', i, true);
            else { openClassroom('c1'); openLesson(i); markWatched(); completeLesson(); closeModal(); }
        }
        check('c1 aprovado com 100%',
            isCompleted('c1') && matriculaAprovada('c1').pct === 100, JSON.stringify(matriculaAprovada('c1')));
        check('certificado gerado para a matrícula aprovada',
            CERTS.some(c => c.courseId === 'c1' && c.corretor === ML && c.matriculaId === matriculaAprovada('c1').id));
        enrollCourse('c1');
        check('aprovado não se inscreve de novo', !termsOpen());
        openCertificate(CERTS.find(c => c.courseId === 'c1').id);
        check('certificado mostra texto com coringas',
            /por ter concluído o curso Matemática Financeira e HP12C, com início em/.test($('#modal-body').textContent),
            $('#modal-body').textContent.slice(0, 200));
        closeModal();

        /* ---------- Prazos do curso Padrão ---------- */

        enroll('c2');
        // a aula 1 abre amanhã; 48 h depois vem o lembrete; 24 h após o lembrete, reassistir
        for (let i = 0; i < 3; i++) advanceDay();
        const c2l1 = () => ativa('c2').lessons[courseById('c2').lessons[0].id] || {};
        check('lembrete após 48 h sem exercício',
            c2l1().reminded === true && lessonState(courseById('c2'), 0).reminded === true, JSON.stringify(c2l1()));
        advanceDay();
        check('sem exercício 24 h após o lembrete: reassistir a aula',
            c2l1().mustRewatch === true && c2l1().watched === false, JSON.stringify(c2l1()));
        openClassroom('c2'); openLesson(0); markWatched(); closeModal();
        check('reassistir libera o exercício e reinicia o prazo',
            !c2l1().mustRewatch && c2l1().deadlineFrom === SIM.day, JSON.stringify(c2l1()));
        for (let i = 0; i < 27; i++) advanceDay();
        check('c2 reprovado por prazo (31 dias)',
            !isEnrolled('c2') && falhas().some(m => m.courseId === 'c2' && m.motivo === 'prazo-encerrado'),
            JSON.stringify(falhas()[0]));
        const mC2 = falhas().find(m => m.courseId === 'c2');
        check('a matrícula reprovada fica guardada no histórico (RN-14)',
            mC2.status === 'reprovado' && MATRICULAS.includes(mC2));
        check('reprovado Padrão pode se inscrever de novo, e os termos explicam a regra dos 60%',
            (enrollCourse('c2'), termsOpen()) && /60%/.test($('#modal-body').textContent)
                && /assistir à aula de novo/.test($('#modal-body').textContent));
        closeModal();
        check('o tempo passa para todos: outro corretor também reprova por prazo',
            falhas('daniela.torres').some(m => m.courseId === 'c9' && m.motivo === 'prazo-encerrado'));

        /* ---------- Curso Exclusivo com turmas ---------- */

        // prova abaixo de 60% reprova na turma; o aluno pode entrar em outra
        const x1 = courseById('x1');
        // período de inscrição relativo ao dia simulado, para o teste não depender do calendário
        const dia = d => isoOfDay(SIM.day + d);
        const t2De = x1.turmas[1].enrollFrom;
        Object.assign(x1.turmas[0], { enrollTo: dia(-1) });                       // inscrições já fecharam
        Object.assign(x1.turmas[1], { enrollFrom: dia(5), enrollTo: dia(60) });   // ainda não abriram
        enrollCourse('x1');
        check('fora do período de inscrições a turma não aceita inscrição',
            !termsOpen() && turmasForEnrollment(x1).motivo === 'fora-do-periodo');
        check('o aviso diz quando a próxima turma abre inscrições', turmasForEnrollment(x1).proximaAbertura === dia(5));
        // as duas turmas abertas hoje (a abertura volta à data original, que é antes do início das aulas)
        Object.assign(x1.turmas[0], { enrollTo: dia(10) });
        Object.assign(x1.turmas[1], { enrollFrom: t2De });
        enrollCourse('x1');
        check('inscrição em Exclusivo oferece as turmas abertas',
            termsOpen() && $$('input[name="enroll-turma"]').length === 2,
            String($$('input[name="enroll-turma"]').length));
        $('#terms-check').checked = true; confirmEnroll('x1');
        const naTurma = t => MATRICULAS.filter(m => m.courseId === 'x1' && m.turmaId === t).length;
        check('vaga contada na turma escolhida (vagas ocupadas = matrículas da turma)',
            ativa('x1').turmaId === 't1' && turmaById(x1, 't1').seatsTaken === 9 && naTurma('t1') === 9,
            JSON.stringify(turmaById(x1, 't1').seatsTaken));
        ativa('x1').exam = { score: 50, log: [] };
        const l = courseById('x1').lessons;
        l.forEach(le => {
            if (le.type !== 'presencial') ativa('x1').lessons[le.id] = { done: true, score: 100, correct: 3, doneDay: SIM.day };
        });
        checkCompletion(ativa('x1'));
        check('x1 reprovado com nota 50% e perdeu acesso',
            !isEnrolled('x1') && wasFailed('x1') && falhas()[0].turmaId === 't1');
        enrollCourse('x1');
        const offered = $$('input[name="enroll-turma"]').map(i => i.value);
        check('reprovado em Exclusivo só pode entrar em outra turma',
            termsOpen() && offered.join() === 't2', offered.join());
        $('#terms-check').checked = true; confirmEnroll('x1');
        check('reinscrição ficou na outra turma',
            ativa('x1')?.turmaId === 't2' && turmaById(x1, 't2').seatsTaken === 1 && naTurma('t2') === 1,
            JSON.stringify(ativa('x1')));
        Object.assign(courseById('x2').turmas[0], { enrollTo: dia(10) });
        enrollCourse('x2');
        check('turma lotada não abre inscrição',
            !termsOpen() && turmasForEnrollment(courseById('x2')).motivo === 'turma-lotada');

        /* ---------- Administrador Master ---------- */

        await loginAs('admin_master');
        check('home do admin é Gestão (PTAM)', STATE.view === 'admin', STATE.view);

        // Ajuda: o Manual do Aluno abre em outra guia, e a plataforma continua na guia atual
        const guias = []; const abrirDeVerdade = window.open;
        window.open = (url, alvo) => { guias.push([String(url), alvo]); return {}; };
        $$('a[data-manual]').forEach(a => a.click());
        window.open = abrirDeVerdade;
        check('os 4 links de Ajuda abrem o Manual do Aluno em outra guia',
            guias.length === 4 && guias.every(g => /manual-do-aluno\.html$/.test(g[0]) && g[1] === '_blank')
                && STATE.loggedIn,
            JSON.stringify(guias));
        check('menu tem Relatórios e Criar curso',
            !!$('[data-view="relatorios"]:not([hidden])') && !!$('[data-view="criar-curso"]:not([hidden])'));
        switchView('relatorios');
        check('Master abre Relatórios na aba de recebidos (D-04)',
            !$('#report-tbody') && REL_EX >= 1 && $$('#sent-reports tr').length === REL_EX
                && /novo/.test($('#sent-reports').textContent));
        setReportTab('nacionais');
        let rows = $$('#report-tbody tr').length;
        check('relatório do Master só tem cursos nacionais (D-04)',
            rows >= 6
                && reportRows().every(r => Permissoes.donoDoCurso(courseById(r.courseId)) === Permissoes.NACIONAL),
            String(rows));
        check('Master não vê Notas presenciais (D-03)', $('.nav-link[data-view="notas"]').hidden);
        switchView('certificados');
        check('Validar certificado saiu do menu dos administradores (D-05)', STATE.view !== 'certificados', STATE.view);

        // o Master mantém a lista de administradores
        switchView('usuarios');
        check('Master abre a tela Usuários',
            STATE.view === 'usuarios' && $$('#users-tbody tr').length === ADMINISTRADORES.length, STATE.view);
        Object.assign(STATE.adminDraft,
            { nome: 'Teste', email: 'joao.silva', perfil: 'admin_regional', regional: 'SP' });
        addAdmin();
        check('e-mail de corretor não vira administrador', !ADMINISTRADORES.some(a => a.email === 'joao.silva'));
        Object.assign(STATE.adminDraft,
            { nome: 'Marcos Lima', email: 'marcos.lima', perfil: 'admin_regional', regional: 'PR' });
        addAdmin();
        check('Master adiciona Administrador Regional',
            ADMINISTRADORES.some(a => a.email === 'marcos.lima' && a.regional === 'PR'));
        removeAdmin('ricardo.alves');
        check('Master não remove a si mesmo', ADMINISTRADORES.some(a => a.email === 'ricardo.alves'));
        // administrador destituído do cargo vira Corretor
        Object.assign(STATE.adminDraft,
            { nome: 'Paula Reis', email: 'paula.reis', perfil: 'admin_regional', regional: 'PR' });
        addAdmin();
        check('lista de perfis oferece Corretor, menos para o próprio Master',
            $$('#users-tbody select[aria-label^="Perfil"]').every(s => !!s.querySelector('option[value="corretor"]') === !s.disabled));
        updateAdmin('paula.reis', 'perfil', 'corretor');
        check('transformar em Corretor pede confirmação',
            $('#modal').classList.contains('active') && ADMINISTRADORES.some(a => a.email === 'paula.reis'));
        demoteAdmin('paula.reis');
        check('administrador destituído vira Corretor da mesma Regional',
            !ADMINISTRADORES.some(a => a.email === 'paula.reis') && corretorByEmail('paula.reis')?.regional === 'PR'
                && !$('#modal').classList.contains('active'));
        check('ex-administrador entra como Corretor e não mais como administrador',
            Permissoes.conferirAcesso({ perfil: 'corretor', regional: 'PR', email: 'paula.reis' },
                CORRETORES_ATIVOS, ADMINISTRADORES).ok
                && !Permissoes.conferirAcesso({ perfil: 'admin_regional', regional: 'PR', email: 'paula.reis' },
                    CORRETORES_ATIVOS, ADMINISTRADORES).ok);
        demoteAdmin('ricardo.alves');
        check('Master não transforma a si mesmo em Corretor', ADMINISTRADORES.some(a => a.email === 'ricardo.alves'));
        switchView('relatorios');
        switchView('catalogo');
        check('Master lista cursos de todas as Regionais',
            ['SP', 'RJ', 'MG', 'PR', Permissoes.NACIONAL].every(d => visibleCourses().some(c => Permissoes.donoDoCurso(c) === d)));
        const folders = $$('#catalog-grid details.course-folder').map(d => d.dataset.owner);
        check('catálogo do Master em pastas, Nacional primeiro (D-02)',
            folders[0] === Permissoes.NACIONAL && ['SP', 'RJ', 'MG', 'PR'].every(r => folders.includes(r)),
            folders.join());
        check('Master tem botões nos cursos nacionais e das Regionais (D-02)',
            !!$('details[data-owner="SP"] [onclick^="editCourse"]')
                && !!$('details[data-owner="NACIONAL"] [onclick^="editCourse"]'));
        switchView('relatorios');
        check('relatório inclui reprovações da sessão', /Reprovado/.test($('#report-tbody').textContent));
        toggleReportFilter('results', 'reprovado', true);
        const onlyFail = $$('#report-tbody .badge').every(b => b.textContent.trim() === 'Reprovado');
        check('filtro Resultado=Reprovado', onlyFail && $$('#report-tbody tr').length >= 2);
        toggleReportFilter('regionals', 'RJ', true);
        check('filtro Regional=RJ', $$('#report-tbody tr').length === 1, String($$('#report-tbody tr').length));
        logout();
        check('ao sair da conta, os filtros do relatório são apagados',
            !STATE.report.regionals.length && !STATE.report.results.length && STATE.view === null
                && STATE.courseDraft === null);
        await loginAs('admin_master');
        switchView('relatorios'); setReportTab('nacionais');
        check('quem entra depois vê o relatório sem filtro', $$('#report-tbody tr').length > 1);
        clearReportFilters();
        setReportText('q', 'beatriz nogueira');
        check('busca por aluno', $$('#report-tbody tr').length === 1);
        setReportText('q', '');

        // Criar curso
        switchView('criar-curso');
        const n0 = COURSES.length;
        saveCourse();
        check('curso sem nome é recusado', COURSES.length === n0 && STATE.courseDraft.tab === 'estrutura');
        // quem cria o curso escreve as perguntas de cada exercício
        Object.assign(STATE.courseDraft, {
            title: 'Inteligência Artificial', description: '  Como usar IA no dia a dia do corretor.  ',
            category: 'Vendas', lessons: [aula('Introdução'), { ...aula('Prompts'), questions: [] }],
            deadlineDays: 20, certText: 'Concluiu [nome_curso] em [dt_fim_curso]' });
        saveCourse();
        check('exercício sem pergunta é recusado',
            COURSES.length === n0 && STATE.courseDraft.tab === 'estrutura'
                && STATE.courseDraft.lessons[1].qOpen === true);
        draftAddQuestion(1);
        check('formulário mostra os campos da pergunta',
            !!$('#cd-l1-q0') && $$('input[name="cd-l1-q0-certa"]').length === 3 && !!$('#cd-description')
                && !!$('#cd-category'));
        draftQuestion(1, 0, 'O que é um prompt?');
        draftOption(1, 0, 0, 'Um pedido');
        draftOption(1, 0, 1, 'Uma resposta');
        draftOption(1, 0, 2, 'Um pedido');
        saveCourse();
        check('pergunta sem alternativa certa marcada ou com alternativas repetidas é recusada', COURSES.length === n0);
        draftOption(1, 0, 2, 'Um contrato'); draftAnswer(1, 0, 0);
        draftAddOption(1, 0); draftOption(1, 0, 3, 'Um imposto'); draftRemoveOption(1, 0, 1);
        saveCourse();
        const novo = COURSES[COURSES.length - 1];
        check('curso criado pelo Master é nacional e entra no catálogo',
            COURSES.length === n0 + 1 && novo.title === 'Inteligência Artificial' && novo.deadlineDays === 20
                && Permissoes.donoDoCurso(novo) === Permissoes.NACIONAL && STATE.view === 'catalogo');
        check('curso guarda descrição, categoria e as perguntas escritas',
            novo.description === 'Como usar IA no dia a dia do corretor.' && novo.category === 'Vendas'
                && novo.lessons[1].questions.length === 1
                && novo.lessons[1].questions[0].options.join() === 'Um pedido,Um contrato,Um imposto'
                && novo.lessons[1].questions[0].answer === 0,
            JSON.stringify(novo.lessons[1].questions));
        check('o exercício da aula usa as perguntas escritas',
            quizFor(novo.id, 1)[0].q === 'O que é um prompt?' && quizFor(novo.id, 0).length === 1);
        switchView('criar-curso');
        Object.assign(STATE.courseDraft,
            { type: 'exclusivo', regional: 'MG', title: 'Turma X', lessons: [aula('A')], turmas: [{ ...turmaOk }] });
        saveCourse();
        const pedidoCriar = PEDIDOS[0];
        check('curso de Regional criado pelo Master vira pedido, não curso (D-02)',
            COURSES.length === n0 + 1 && pedidoCriar?.tipo === 'criar' && pedidoCriar.regional === 'MG'
                && pedidoCriar.status === 'pendente',
            JSON.stringify(pedidoCriar));
        check('Regional de MG é avisado do pedido',
            NOTIFS.admin_regional.some(n => n.regional === 'MG' && /Turma X/.test(n.msg)));

        // Master edita e encerra curso nacional; não mexe em curso de Regional
        editCourse('c9');
        check('Master abre a edição de curso nacional',
            STATE.view === 'criar-curso' && STATE.courseDraft.editingId === 'c9' && STATE.courseDraft.hasStudents,
            STATE.view);
        const c9Lessons = courseById('c9').lessons.map(le => le.id).join();
        draftRemoveLesson(0);
        STATE.courseDraft.title = 'Financiamento Imobiliário e Crédito (2027)';
        draftAddLesson();
        Object.assign(STATE.courseDraft.lessons[STATE.courseDraft.lessons.length - 1], aula('Aula nova'));
        draftAddQuestion(0);
        check('curso com alunos: a quantidade de perguntas das aulas existentes não muda',
            STATE.courseDraft.lessons[0].questions.length === 3);
        STATE.courseDraft.lessons[0].questions[0].q = 'Enunciado corrigido?';
        saveCourse();
        check('curso com alunos: o texto da pergunta pode ser corrigido',
            courseById('c9').lessons[0].questions[0].q === 'Enunciado corrigido?');
        const c9After = courseById('c9').lessons.map(le => le.id);
        check('edição muda o nome, mantém as aulas com alunos e acrescenta aula',
            courseById('c9').title.endsWith('(2027)') && c9After.slice(0, -1).join() === c9Lessons
                && new Set(c9After).size === c9After.length,
            c9After.join());
        switchView('catalogo');
        // Master pede mudanças em cursos de SP; nada muda até o Regional responder
        editCourse('x1');
        check('Master abre a edição de curso de Regional como pedido',
            STATE.view === 'criar-curso' && STATE.courseDraft.editingId === 'x1'
                && /vira um <b>pedido<\/b>/.test($('#view-root').innerHTML),
            STATE.view);
        STATE.courseDraft.title = 'Avaliação Imobiliária e PTAM (nova versão)';
        saveCourse();
        check('edição pedida não muda o curso antes do aceite',
            courseById('x1').title === 'Avaliação Imobiliária e PTAM' && pendingRequest('x1')?.tipo === 'editar');
        toggleCourseClosed('x1');
        check('só um pedido pendente por curso',
            PEDIDOS.filter(p => p.courseId === 'x1').length === 1 && !courseById('x1').closed);
        toggleCourseClosed('x2');
        check('pedido de encerramento não encerra antes do aceite',
            pendingRequest('x2')?.tipo === 'encerrar' && !courseById('x2').closed);
        switchView('pedidos');
        check('Master acompanha os pedidos enviados',
            STATE.view === 'pedidos' && $$('#view-root [data-request]').length === PED_EX + 3
                && !$('#view-root [onclick^="askAcceptRequest"]') && !!$('#view-root [onclick^="askCancelRequest"]'),
            String($$('#view-root [data-request]').length));
        deleteCourse('c9');
        check('curso com alunos não é excluído: a tela oferece encerrar',
            !!courseById('c9') && /não pode ser excluído/.test($('#modal-title').textContent),
            $('#modal-title').textContent);
        toggleCourseClosed('c9');
        check('Master encerra curso nacional', courseById('c9').closed === true);
        check('Master não responde os próprios pedidos',
            (answerRequest(PEDIDOS[0].id, true), PEDIDOS[0].status === 'pendente'));

        /* ---------- Administrador Regional ---------- */

        await loginAs('admin_regional', 'PR', 'marcos.lima');
        check('administrador adicionado pelo Master consegue entrar',
            STATE.loggedIn && STATE.profile === 'admin_regional' && currentUser().name === 'Marcos Lima');
        check('Admin Regional não abre a tela Usuários',
            (switchView('usuarios'), STATE.view !== 'usuarios') && $('.nav-link[data-view="usuarios"]').hidden,
            STATE.view);

        await loginAs('admin_regional', 'MG');
        check('home do Admin Regional é Relatórios', STATE.view === 'relatorios', STATE.view);

        // o Regional de MG só vê e só responde pedidos da sua Regional
        check('Regional de MG não recebe aviso de pedido de SP',
            !visibleNotifs().some(n => /nova versão|Vendas de Alto Padrão/.test(n.msg))
                && visibleNotifs().some(n => /Turma X/.test(n.msg)));
        switchView('pedidos');
        check('Regional de MG vê só o pedido da sua Regional',
            visibleRequests().every(p => p.regional === 'MG')
                && visibleRequests().filter(p => p.status === 'pendente').length === 1
                && $$('#view-root [data-request]').length === visibleRequests().length,
            String(visibleRequests().length));
        answerRequest(pendingRequest('x1').id, true);
        check('Regional de MG não aceita pedido de SP',
            courseById('x1').title === 'Avaliação Imobiliária e PTAM' && !!pendingRequest('x1'));
        const nCursos = COURSES.length;
        answerRequest(pedidoCriar.id, true);
        const criadoPorPedido = COURSES[COURSES.length - 1];
        check('Regional aceita o pedido de criação e o curso passa a existir',
            COURSES.length === nCursos + 1 && criadoPorPedido.title === 'Turma X' && criadoPorPedido.regional === 'MG'
                && pedidoCriar.status === 'aceito',
            JSON.stringify(pedidoCriar.status));
        check('Master é avisado do aceite', NOTIFS.admin_master.some(n => /aceito pela CRECI-MG/.test(n.title)));
        check('Admin Regional não vê Atividades dos cursos no menu', $('.nav-link[data-view="admin"]').hidden);
        switchView('admin');
        check('Admin Regional não acessa PTAM por URL/estado', STATE.view !== 'admin', STATE.view);
        switchView('relatorios');
        const regs = $$('#report-tbody td:nth-child(3)').map(td => td.textContent.trim());
        check('Admin Regional vê só a própria Regional',
            regs.length >= 2 && regs.every(r => r === 'CRECI-MG'), regs.join(','));
        check('Admin Regional não vê filtro de Regional', !$('[onclick*="regionals"]'));
        switchView('catalogo');
        check('Admin Regional lista só os cursos da sua Regional (D-01)',
            visibleCourses().length >= 2 && visibleCourses().every(c => Permissoes.donoDoCurso(c) === 'MG'),
            visibleCourses().map(c => c.id).join(','));

        // o Regional cria cursos da sua Regional
        switchView('criar-curso');
        check('Admin Regional acessa Criar curso',
            STATE.view === 'criar-curso' && !$('.nav-link[data-view="criar-curso"]').hidden, STATE.view);
        const n1 = COURSES.length;
        Object.assign(STATE.courseDraft,
            { type: 'exclusivo', title: 'Turma X', lessons: [aula('A')], requiresPtam: true });
        saveCourse();
        check('exclusivo sem datas é recusado na aba Inscrição',
            COURSES.length === n1 && STATE.courseDraft.tab === 'inscricao');
        STATE.courseDraft.turmas = [{ ...turmaOk }];
        draftTab('estrutura');
        check('Exclusivo tem a opção de exigir PTAM', !!$('#cd-ptam') && $('#cd-ptam').checked);
        saveCourse();
        const turmaX = COURSES[COURSES.length - 1];
        check('curso criado pelo Regional fica na Regional dele',
            COURSES.length === n1 + 1 && turmaX.regional === 'MG' && turmaX.turmas[0].seats === 20
                && turmaX.turmas[0].name === 'Turma MG 2027.1',
            JSON.stringify(turmaX.turmas));
        check('curso Exclusivo criado com exigência de PTAM', turmaX.requiresPtam === true);

        // Editar: nova turma no curso; vagas nunca abaixo dos inscritos
        editCourse(turmaX.id);
        draftAddTurma();
        Object.assign(STATE.courseDraft.turmas[1], { ...turmaOk, classFrom: '2027-08-01', classTo: '2027-10-31' });
        saveCourse();
        check('turma nova já nasce sem alunos e sem prova agendada',
            turmaX.turmas.every(t => t.seatsTaken === 0 && t.exam === null) && reportRows().length > 0);
        check('Regional acrescenta turma ao curso',
            turmaX.turmas.map(t => t.id).join() === 't1,t2' && turmaX.turmas[1].name === 'Turma MG 2027.2',
            JSON.stringify(turmaX.turmas.map(t => t.name)));
        editCourse('x4');
        STATE.courseDraft.turmas[0].seats = 2;
        saveCourse();
        check('vagas não ficam abaixo dos inscritos',
            courseById('x4').turmas[0].seats === 35 && STATE.view === 'criar-curso');
        draftRemoveTurma(0);
        check('turma com inscritos não é removida', STATE.courseDraft.turmas.length === 1);
        cancelCourseEdit();
        editCourse('x1');
        check('Regional de MG não edita curso de SP', !STATE.courseDraft.editingId);

        // Excluir: só curso sem alunos
        switchView('criar-curso');
        Object.assign(STATE.courseDraft, { title: 'Curso para excluir', lessons: [aula('A')] });
        saveCourse();
        const descartavel = COURSES[COURSES.length - 1];
        check('Regional cria curso Padrão da sua Regional',
            COURSES.length === n1 + 2 && descartavel.scope === 'MG', descartavel.scope);
        deleteCourse(descartavel.id); confirmDeleteCourse(descartavel.id);
        check('curso sem alunos é excluído', COURSES.length === n1 + 1 && !courseById(descartavel.id));
        deleteCourse('x4'); confirmDeleteCourse('x4');
        check('curso com alunos continua existindo', !!courseById('x4'));
        closeModal();
        switchView('criar-curso');
        Object.assign(STATE.courseDraft, { type: 'padrao', scope: 'Nacional', title: 'Curso Y', lessons: [aula('A')] });
        saveCourse();
        check('Admin Regional não cria curso nacional nem de outra Regional', COURSES.length === n1 + 1);

        // a aula tem vídeo de verdade e, se quiser, PDF e texto de apoio
        // formulário limpo: o rascunho recusado acima ainda estava marcado como curso nacional
        STATE.courseDraft = COURSE_DRAFT_EMPTY();
        switchView('criar-curso');
        const fileInput = file => ({ files: [file], value: 'x' });
        STATE.courseDraft.title = 'Curso com conteúdo';
        draftTab('certificado');
        check('pré-visualização do certificado já aparece preenchida ao abrir a aba',
            /concluído o curso Curso com conteúdo, com início em \d{2}\/\d{2}\/\d{4} e término em \d{2}\/\d{2}\/\d{4}/.test($('#cd-cert-preview').textContent),
            $('#cd-cert-preview').textContent);
        draftTab('estrutura');
        STATE.courseDraft.lessons[0] = aula('Aula com vídeo');
        draftLessonFile(0, 'video', fileInput(new File(['x'], 'aula.avi', { type: 'video/x-msvideo' })));
        check('vídeo em formato não aceito é recusado', !STATE.courseDraft.lessons[0].video);
        draftLessonFile(0, 'video', fileInput(new File(['x'], 'aula1.mp4', { type: 'video/mp4' })));
        draftLessonFile(0, 'pdf', fileInput(new File(['%PDF-1.4'], 'apostila.pdf', { type: 'application/pdf' })));
        draftLessonText(0, true);
        draftLesson(0, 'text', '  Leia o capítulo 2.  ');
        const formHtml = $('#view-root').innerHTML;
        check('formulário mostra o vídeo, o PDF e o campo de texto',
            /aula1\.mp4/.test(formHtml) && /apostila\.pdf/.test(formHtml) && !!$('#cd-l0-text'));
        saveCourse();
        const comConteudo = COURSES[COURSES.length - 1];
        const aulaC = comConteudo.lessons[0];
        check('aula guarda vídeo, PDF e texto de apoio',
            aulaC.video?.name === 'aula1.mp4' && aulaC.pdf?.name === 'apostila.pdf'
                && aulaC.text === 'Leia o capítulo 2.',
            JSON.stringify(aulaC));
        openClassroom(comConteudo.id, true); openLesson(0);
        check('sala de aula mostra o vídeo e o material de apoio',
            !!$('#modal-body video.lesson-video') && /Leia o capítulo 2/.test($('#modal-body').textContent)
                && !!$('#modal-body a.file-pill'));
        closeModal();
        editCourse(comConteudo.id);
        check('edição traz o conteúdo da aula',
            STATE.courseDraft.lessons[0].video?.name === 'aula1.mp4'
                && STATE.courseDraft.lessons[0].text === 'Leia o capítulo 2.');
        draftLessonClear(0, 'pdf');
        saveCourse();
        check('PDF removido na edição; o vídeo continua',
            !comConteudo.lessons[0].pdf && comConteudo.lessons[0].video?.name === 'aula1.mp4');
        deleteCourse(comConteudo.id); confirmDeleteCourse(comConteudo.id);

        /* ---------- Prova presencial (Regional de MG) ---------- */

        switchView('notas');
        check('Admin Regional acessa Prova presencial', STATE.view === 'notas', STATE.view);
        check('Regional de MG só vê turmas de MG',
            examTurmas().length >= 1 && examTurmas().every(x => x.course.regional === 'MG'),
            examTurmas().map(x => x.key).join());
        selectExamTurma('x4:t1');
        const x4t1 = courseById('x4').turmas[0];
        simulateXlsx();
        check('sem prova agendada não há importação de notas', !STATE.importPreview && !x4t1.exam);
        Object.assign($('#ex-date'), { value: '' });
        $('#ex-time').value = '09:00';
        $('#ex-place').value = 'Sede CRECI-MG';
        saveExamSchedule();
        check('agendamento sem data é recusado', !x4t1.exam);
        $('#ex-date').value = dia(9);
        saveExamSchedule();
        check('Regional agenda a prova da turma',
            x4t1.exam?.date === dia(9) && x4t1.exam.place === 'Sede CRECI-MG', JSON.stringify(x4t1.exam));
        // remarcar pelo formulário pede confirmação; desistir mantém a data
        $('#ex-date').value = dia(10);
        askExamSchedule();
        check('remarcar a prova pede confirmação', !!$('#confirm-ok') && x4t1.exam.date === dia(9)
            && /Remarcar prova/.test($('#modal-title').textContent));
        closeModal();
        refresh();
        check('desistir de remarcar mantém a data', x4t1.exam.date === dia(9) && $('#ex-date').value === dia(9));
        simulateXlsx();
        check('antes do dia da prova não há importação de notas, e a tela explica',
            !STATE.importPreview && !!$('#exam-future'));
        const leandroL = () => linha('x4', x4t1, 'Leandro Veiga');
        launchGrade(leandroL().id, 80);
        check('nota não é lançada antes do dia da prova', leandroL().grade == null);
        registerAbsence(leandroL().id, 'reprovar');
        check('falta não é registrada antes do dia da prova',
            leandroL().m.status === 'andamento' && !leandroL().m.ausencia);
        check('antes da prova, a linha do habilitado oferece só "Remarcar"',
            /Remarcar/.test($(`tr[data-row="${leandroL().id}"]`).textContent)
                && !/Lançar|Ausente/.test($(`tr[data-row="${leandroL().id}"]`).textContent));
        x4t1.exam.date = dia(0); // chegou o dia da prova
        refresh();
        simulateXlsx();
        check('planilha traz só os habilitados sem nota da turma',
            STATE.importPreview.rows.map(r => r.name).join() === 'Leandro Veiga,Patrícia Gomes'
                && STATE.importPreview.rows.every(r => r.regional === 'MG'),
            JSON.stringify(STATE.importPreview.rows));
        confirmImport();
        const leandro = linha('x4', x4t1, 'Leandro Veiga'), patricia = linha('x4', x4t1, 'Patrícia Gomes');
        check('importação aprova e reprova pela nota (60%)',
            leandro.grade === 85 && leandro.situacao === 'aprovado' && patricia.grade === 55
                && patricia.situacao === 'reprovado',
            `${leandro.situacao},${patricia.situacao}`);
        check('aluno de turma aprovado recebe certificado, como qualquer corretor',
            CERTS.some(c => c.corretor === 'leandro.veiga' && c.courseId === 'x4' && c.name === 'Leandro Veiga'));
        check('quem não está habilitado continua em andamento na mesma lista',
            linha('x4', x4t1, 'Roberto Mendes').situacao === 'andamento');

        // o Regional envia o relatório ao Master (uma cópia dos dados daquele momento)
        switchView('relatorios');
        setReportText('q', 'ninguém com este nome');
        openSendReport();
        check('relatório vazio não é enviado', SENT_REPORTS.length === REL_EX && !$('#send-note'));
        setReportText('q', '');
        openSendReport();
        $('#send-note').value = 'Fechamento de novembro';
        confirmSendReport($('#send-note').value);
        const relMG = SENT_REPORTS[0];
        check('Regional envia o relatório da sua Regional',
            relMG?.regional === 'MG' && relMG.rows.length >= 3 && relMG.rows.every(r => r.regional === 'MG')
                && relMG.note === 'Fechamento de novembro',
            JSON.stringify(relMG && relMG.rows.map(r => r.name)));
        check('relatório leva a nota da prova presencial',
            relMG.rows.some(r => r.name === 'Leandro Veiga' && r.grade === 85 && r.result === 'aprovado'));
        check('Master é avisado do relatório',
            NOTIFS.admin_master.some(n => /Relatório recebido da CRECI-MG/.test(n.title)));
        switchView('notas'); selectExamTurma('x4:t1');
        correctGrade(patricia.id, 70, 'Revisão da prova');
        check('correção depois do envio não muda o relatório enviado',
            relMG.rows.find(r => r.name === 'Patrícia Gomes').grade === 55
                && reportRows().find(r => r.name === 'Patrícia Gomes').grade === 70);
        check('nota que aprova sem PTAM aprovado: "Aguardando PTAM" na prova e no relatório',
            linha('x4', x4t1, 'Patrícia Gomes').situacao === 'aguardando-ptam'
                && reportRows().find(r => r.name === 'Patrícia Gomes').result === 'aguardando-ptam'
                && !CERTS.some(c => c.corretor === 'patricia.gomes'));

        /* ---------- Regional de SP: relatório, pedidos e prova presencial ---------- */

        await loginAs('admin_regional', 'SP', 'carla.dias');
        check('Regional de SP não vê o relatório enviado por MG',
            !SENT_REPORTS.some(r => canOn('relatorio.enviar', r.regional)));

        // relatório do Regional: filtro por cursos da Regional ou cursos nacionais
        switchView('relatorios');
        const todasSP = reportFiltered().length;
        check('a tela separa os cursos da Regional dos cursos nacionais',
            /Cursos da CRECI-SP/.test($('#view-root').textContent)
                && /Cursos nacionais/.test($('#view-root').textContent));
        toggleReportFilter('origins', 'nacional', true);
        const nacSP = reportFiltered();
        check('Regional filtra só os cursos nacionais e vê neles só os corretores da sua Regional',
            nacSP.length > 0 && nacSP.every(r => courseOrigin(r.courseId) === 'nacional' && r.regional === 'SP'),
            JSON.stringify(nacSP.map(r => [r.courseId, r.regional])));
        toggleReportFilter('origins', 'nacional', false); toggleReportFilter('origins', 'regional', true);
        const regSP = reportFiltered();
        check('Regional filtra só os cursos da sua Regional',
            regSP.length > 0 && regSP.every(r => courseById(r.courseId).regional === 'SP')
                && regSP.length + nacSP.length === todasSP,
            `${regSP.length}+${nacSP.length} de ${todasSP}`);
        clearReportFilters();
        check('limpar filtros tira o tipo de curso',
            STATE.report.origins.length === 0 && reportFiltered().length === todasSP);
        check('Regional de SP vê os pedidos pendentes no menu',
            $('#nav-count-pedidos').textContent === '2' && !$('#nav-count-pedidos').hidden,
            $('#nav-count-pedidos').textContent);
        // pedidos do Master para SP: recusa um (com motivo) e aceita outro
        const pedidoEditar = pendingRequest('x1');
        answerRequest(pedidoEditar.id, false, '   ');
        check('recusa sem motivo não é aceita', pedidoEditar.status === 'pendente');
        openRejectRequest(pedidoEditar.id);
        $('#reject-reason').value = 'O nome do curso é definido pela Regional.';
        answerRequest(pedidoEditar.id, false, $('#reject-reason').value);
        check('Regional recusa com motivo e o curso não muda',
            pedidoEditar.status === 'recusado' && courseById('x1').title === 'Avaliação Imobiliária e PTAM'
                && pedidoEditar.reason.startsWith('O nome'));
        check('Master recebe o motivo da recusa',
            NOTIFS.admin_master.some(n => /recusado/.test(n.title) && /definido pela Regional/.test(n.msg)));
        answerRequest(pendingRequest('x2').id, true);
        check('Regional aceita o encerramento e o curso é encerrado',
            courseById('x2').closed === true && !pendingRequest('x2'));
        check('curso com pedido respondido aceita novo pedido', Regras.podeCriarPedido(PEDIDOS, 'x1').ok);

        // Prova presencial de ponta a ponta com o Lucas Almeida (inscrito na Turma SP 2027.1)
        switchView('notas');
        selectExamTurma('x1:t2');
        const x1t1 = courseById('x1').turmas[0], x1t2 = courseById('x1').turmas[1];
        const mlT2 = linha('x1', x1t2, 'Lucas Almeida').id;
        const nota = () => (matriculaById(mlT2).exam || {}).score ?? null;
        x1t2.exam = null; refresh(); // a turma seguinte começa sem prova agendada neste cenário
        launchGrade(mlT2, 80);
        check('nota não é lançada sem prova agendada', nota() == null);
        $('#ex-date').value = isoOfDay(dayOfIso(x1t2.classFrom) - 5);
        $('#ex-time').value = '09:00';
        $('#ex-place').value = 'Sede CRECI-SP, Rua Pamplona, 1200';
        saveExamSchedule();
        check('prova antes do início da turma é recusada', !x1t2.exam);
        const provaT2 = isoOfDay(dayOfIso(x1t2.classFrom) + 30);
        $('#ex-date').value = provaT2;
        saveExamSchedule();
        check('corretor da turma é avisado do agendamento',
            !!x1t2.exam
                && NOTIFS.corretor.some(n => n.title === 'Prova presencial agendada'
                    && n.msg.includes(isoToBr(provaT2))),
            JSON.stringify(x1t2.exam));
        launchGrade(mlT2, 80);
        check('aluno que não concluiu as aulas on-line não recebe nota', nota() == null);
        courseById('x1').lessons.forEach(le => {
            if (le.type !== 'presencial')
                matriculaById(mlT2).lessons[le.id] = { done: true, score: 100, correct: 3, doneDay: SIM.day };
        });
        check('concluídas as aulas on-line, o aluno fica habilitado (L-19)',
            linha('x1', x1t2, 'Lucas Almeida').situacao === 'habilitado');
        launchGrade(mlT2, 40);
        check('habilitado não recebe nota antes do dia da prova', nota() == null && !!ativa('x1'));
        x1t2.exam.date = dia(0); // chegou o dia da prova
        launchGrade(mlT2, 59.5);
        check('nota quebrada é recusada (só número inteiro)', nota() == null && !!ativa('x1'));
        // pelo botão Lançar, nota abaixo de 60% pede confirmação antes
        refresh();
        $(`#grade-${mlT2}`).value = '40';
        askLaunchGrade(mlT2);
        check('nota abaixo de 60% pede confirmação antes de lançar',
            !!$('#confirm-ok') && nota() == null && /reprovado nesta turma/.test($('#confirm-body').textContent));
        closeModal();
        check('desistir não lança a nota', nota() == null && !!ativa('x1'));
        launchGrade(mlT2, 40);
        check('nota abaixo de 60% reprova na hora',
            !ativa('x1') && falhas()[0].turmaId === 't2' && falhas()[0].motivo === 'prova-presencial');
        correctGrade(mlT2, 75, '  ');
        check('correção sem motivo é recusada', !ativa('x1'));
        correctGrade(mlT2, 75, 'Erro de digitação');
        const exame = matriculaById(mlT2).exam;
        check('correção para 75% refaz o resultado (aguarda o PTAM)',
            ativa('x1')?.id === mlT2 && exame.score === 75 && exame.log.length === 2
                && exame.log[1].reason === 'Erro de digitação'
                && linha('x1', x1t2, 'Lucas Almeida').situacao === 'aguardando-ptam',
            JSON.stringify(exame));
        check('a turma em que o aluno já tinha reprovado não pode mais ser alterada',
            (selectExamTurma('x1:t1'), !gradeEditable(linha('x1', x1t1, 'Lucas Almeida').m)));
        simulateXlsx();
        check('planilha da turma em curso traz só a aluna habilitada sem nota',
            STATE.importPreview.rows.map(r => r.name).join() === 'Júlia Andrade',
            JSON.stringify(STATE.importPreview.rows.map(r => r.name)));
        const julia = () => linha('x1', x1t1, 'Júlia Andrade'), igor = () => linha('x1', x1t1, 'Igor Fontana');
        // planilha já lida, e a aluna é marcada como ausente antes de a importação ser confirmada
        registerAbsence(julia().id, 'reprovar');
        check('aluna marcada como ausente com a planilha aberta',
            isAbsent(julia().m) && julia().situacao === 'reprovado');
        check('a conferência da planilha tira a linha de quem ficou ausente e avisa',
            !!$('#import-fora') && STATE.importPreview.rows.length === 1
                && importRowsValidas(STATE.importPreview, selectedExamTurma()).length === 0,
            $('#import-fora')?.textContent);
        const certsAntes = CERTS.length;
        confirmImport();
        check('importação não dá nota (nem certificado) a quem foi marcado como ausente',
            julia().grade == null && julia().situacao === 'reprovado' && isAbsent(julia().m)
                && CERTS.length === certsAntes,
            JSON.stringify(julia().m.exam));
        // desfaz a ausência do cenário e importa de novo
        Object.assign(julia().m, { status: 'andamento', motivo: null, endDay: null, ausencia: null });
        refresh();
        simulateXlsx();
        confirmImport();
        check('nota importada aprova a aluna (PTAM já aprovado) e emite o certificado',
            julia().grade === 85 && julia().situacao === 'aprovado' && CERTS.some(c => c.corretor === 'julia.andrade'));
        correctGrade(julia().id, 40, 'Revisão');
        check('aprovado (certificado emitido) não cai abaixo de 60% na correção', julia().grade === 85);
        correctGrade(igor().id, 65, 'Revisão da prova');
        check('correção de reprovado para 65% aprova e fica registrada',
            igor().grade === 65 && igor().situacao === 'aprovado' && igor().log.length === 2
                && igor().log[1].by === 'Carla Dias');
        check('reprovado que volta a ser aprovado continua com o PTAM dele', ptamOf(igor().m)?.status === 'completed');

        // falta na prova presencial (Carlos Eduardo, turma em curso, prova já realizada)
        const carlos = () => linha('x1', x1t1, 'Carlos Eduardo');
        const provaT1 = x1t1.exam.date, remarcada = dia(0);
        registerAbsence(carlos().id, 'reprovar');
        check('quem não concluiu as aulas on-line não é marcado como ausente',
            carlos().m.status === 'andamento' && !carlos().m.ausencia);
        courseById('x1').lessons.forEach(le => {
            if (le.type !== 'presencial')
                carlos().m.lessons[le.id] = { done: true, score: 100, correct: 3, doneDay: SIM.day };
        });
        refresh();
        // concluiu as aulas depois da prova da turma: não fez aquela prova
        check('quem conclui as aulas depois da prova não recebe nota nem falta dela: só nova data',
            carlos().situacao === 'habilitado' && !canReceiveGrade(carlos(), selectedExamTurma())
                && /Remarcar/.test($(`tr[data-row="${carlos().id}"]`).textContent)
                && !/Lançar|Ausente/.test($(`tr[data-row="${carlos().id}"]`).textContent)
                && (launchGrade(carlos().id, 80), carlos().grade == null)
                && (registerAbsence(carlos().id, 'reprovar'), carlos().m.status === 'andamento'),
            $(`tr[data-row="${carlos().id}"]`).textContent);
        // como se tivesse concluído as aulas antes da prova
        courseById('x1').lessons.forEach(le => {
            if (le.type !== 'presencial') carlos().m.lessons[le.id].doneDay = dayOfIso(x1t1.exam.date) - 1;
        });
        refresh();
        check('habilitado sem nota tem os botões Lançar e Ausente',
            /Lançar/.test($(`tr[data-row="${carlos().id}"]`).textContent)
                && /Ausente/.test($(`tr[data-row="${carlos().id}"]`).textContent));
        openAbsence(carlos().id);
        check('janela de ausência oferece as duas opções',
            $$('input[name="abs-opcao"]').length === 2 && $('#abs-fields').hidden);
        registerAbsence(carlos().id,
            'remarcar', { reason: ' ', date: remarcada, time: '09:00', place: 'Sede CRECI-SP' });
        check('remarcar sem justificativa é recusado',
            carlos().m.status === 'andamento' && !carlos().m.ausencia && !$('#abs-error').hidden);
        registerAbsence(carlos().id, 'reprovar');
        check('falta sem justificativa reprova na turma e avisa o corretor',
            isAbsent(carlos().m) && carlos().situacao === 'reprovado'
                && NOTIFS.corretor.some(n => n.to === 'carlos.eduardo' && /ausência na prova presencial/.test(n.msg)
                    && /outra turma/.test(n.msg)),
            JSON.stringify(carlos().m.ausencia));
        check('ausente não recebe nota', (launchGrade(carlos().id, 80), carlos().grade == null));
        registerAbsence(carlos().id,
            'remarcar', { reason: 'Atestado médico', date: remarcada, time: '10:00', place: 'Sede CRECI-SP' });
        check('falta justificada depois: a matrícula volta e a prova é remarcada só para o aluno',
            carlos().situacao === 'habilitado' && provaRemarcada(carlos().m)?.date === remarcada
                && x1t1.exam.date === provaT1
                && NOTIFS.corretor.some(n => n.to === 'carlos.eduardo' && n.title === 'Prova presencial remarcada'
                    && n.msg.includes(isoToBr(remarcada))),
            JSON.stringify(carlos().m.ausencia));
        registerAbsence(carlos().id,
            'remarcar', { reason: 'Outro atestado', date: dia(3), time: '10:00', place: 'Sede CRECI-SP' });
        check('a prova só é remarcada uma vez por falta',
            provaRemarcada(carlos().m).date === remarcada && carlos().m.ausencia.remarcacoes === 1);
        launchGrade(carlos().id, 70);
        check('nota da prova remarcada vale como as outras, e o registro da falta fica guardado',
            carlos().grade === 70 && carlos().m.ausencia.log.length === 2
                && carlos().m.ausencia.log.every(e => e.by === 'Carla Dias'));

        // Remarcação pedida ANTES da prova (é como a Regional atende o pedido "Remarcar a prova" do corretor)
        const marcos = () => linha('x1', x1t1, 'Marcos Pereira');
        x1t1.exam.date = dia(9); refresh(); // a prova da turma ainda vai acontecer
        const novaM = isoOfDay(Math.min(SIM.day + 12, dayOfIso(x1t1.classTo)));
        registerAbsence(marcos().id,
            'remarcar',
            { reason: 'Viagem', date: isoOfDay(dayOfIso(x1t1.classTo) + 1), time: '14:00', place: 'Sede CRECI-SP' });
        check('quem ainda está nas aulas não tem a prova remarcada para depois do fim da turma',
            !provaRemarcada(marcos().m));
        registerAbsence(marcos().id,
            'remarcar', { reason: 'Viagem', date: dia(-3), time: '14:00', place: 'Sede CRECI-SP' });
        check('a nova data da prova não pode estar no passado', !provaRemarcada(marcos().m));
        registerAbsence(marcos().id,
            'remarcar',
            { reason: 'Viagem a trabalho na data da prova', date: novaM, time: '14:00', place: 'Sede CRECI-SP' });
        check('prova remarcada antes da data, com justificativa: vale só para o aluno e ele é avisado',
            provaRemarcada(marcos().m)?.date === novaM && marcos().m.status === 'andamento'
                && x1t1.exam.date === dia(9)
                && /antes da prova/.test(marcos().m.ausencia.log[0].text || JSON.stringify(marcos().m.ausencia.log[0]))
                && NOTIFS.corretor.some(n => n.to === 'marcos.pereira' && n.title === 'Prova presencial remarcada'),
            JSON.stringify(marcos().m.ausencia));
        registerAbsence(marcos().id,
            'remarcar', { reason: 'De novo', date: dia(15), time: '14:00', place: 'Sede CRECI-SP' });
        check('a remarcação antecipada também só vale uma vez', provaRemarcada(marcos().m).date === novaM);
        marcos().m.exam = null; marcos().m.ausencia = null; // volta o Marcos para a prova da turma
        x1t1.exam.date = provaT1;

        /* ---------- Master: relatório recebido; corretores separados; PTAM ---------- */

        // o Master lê o relatório recebido
        await loginAs('admin_master');
        switchView('relatorios'); setReportTab('recebidos');
        check('Master vê o relatório recebido de MG como novo',
            !relMG.readAt && $$('#sent-reports tr').length === REL_EX + 1 && /novo/.test($('#sent-reports').textContent));
        openSentReport(relMG.id);
        check('Master abre o relatório e ele fica lido',
            !!relMG.readAt && $$('#sent-report-rows tr').length === relMG.rows.length);
        closeModal();
        check('Master não envia relatório', !can('relatorio.enviar') && (openSendReport(), !$('#send-note')));

        // matrículas por corretor: cada um vê só os seus cursos, certificados e avisos
        await loginAs('corretor', 'RJ', 'ana.costa');
        switchView('meus-cursos');
        check('outro corretor vê só as próprias matrículas',
            isEnrolled('x3') && !isEnrolled('x1') && !isCompleted('c1')
                && !/Matemática Financeira/.test($('#view-root').textContent)
                && /Avaliação Imobiliária/.test($('#view-root').textContent));
        check('outro corretor vê só os próprios certificados, com o nome dele',
            myCertificates().length === 1 && myCertificates()[0].name === 'Ana Beatriz Costa'
                && myCertificates()[0].code === '8812-C04A');
        openCertificate(CERTS.find(c => c.corretor === ML).id);
        check('corretor não abre certificado de outro corretor', !$('#modal').classList.contains('active'));
        openCertificate(myCertificates()[0].id);
        check('certificado sai com início e término preenchidos',
            /com início em \d{2}\/\d{2}\/\d{4} e término em \d{2}\/\d{2}\/\d{4}/.test($('#modal-body').textContent)
                && /Ana Beatriz Costa/.test($('#modal-body').textContent),
            $('#modal-body').textContent.slice(0, 200));
        closeModal();
        check('avisos de um corretor não aparecem para outro',
            visibleNotifs().every(n => n.to === 'ana.costa') && NOTIFS.corretor.some(n => n.to === ML));
        check('corretor do RJ não vê curso Exclusivo de SP', !visibleCourses().some(c => c.id === 'x1'));

        // PTAM ligado à matrícula: o Lucas envia, o Master aprova e o certificado sai (a nota 75% já aprovava)
        await loginAs('corretor');
        check('corretor aguardando PTAM continua inscrito e sem certificado',
            isEnrolled('x1') && !CERTS.some(c => c.corretor === ML && c.courseId === 'x1'));
        handlePtamFile({ files: [new File(['%PDF-1.4'], 'ptam_lucas.pdf', { type: 'application/pdf' })], value: 'x' },
            'x1');
        const ptamML = studentPtam('x1');
        check('PTAM enviado fica ligado à matrícula do corretor',
            ptamML?.matriculaId === mlT2 && ptamML.status === 'analyzing' && ptamML.corretor === 'Lucas Almeida');
        await loginAs('admin_master');
        switchView('admin');
        openPtamReview(ptamML.id);
        check('Master vê o histórico do PTAM ao avaliar', /Enviou ptam_lucas\.pdf/.test($('#modal-body').textContent));
        setPtamStatus(ptamML.id, 'resubmit');
        check('Reapresentar sem comentário é recusado', ptamML.status === 'analyzing' && !$('#ptam-note-error').hidden);
        setPtamStatus(ptamML.id, 'completed');
        check('PTAM aprovado pelo Master libera o certificado de quem já tinha nota',
            matriculaById(mlT2).status === 'aprovado' && CERTS.some(c => c.corretor === ML && c.courseId === 'x1'));
        check('a análise do PTAM fica registrada (quem e quando)',
            ptamML.history.length === 2 && ptamML.history[1].by === 'Ricardo Alves'
                && /Concluído/.test(ptamML.history[1].text),
            JSON.stringify(ptamML.history));

        check('PTAM aprovado com certificado emitido não reabre a análise', !podeReabrirPtam(ptamML).ok);

        // PTAM rejeitado encerra a matrícula, para o aluno não ficar parado sem saída
        const mJoao = () => MATRICULAS.find(m => m.corretor === 'joao.silva' && m.courseId === 'x1');
        openPtamReview('p1');
        $('#ptam-note').value = 'Laudo sem ART.';
        askRejectPtam('p1', $('#ptam-reject'));
        check('rejeitar o trabalho pede um segundo clique, com aviso',
            mJoao().status !== 'reprovado' && !$('#ptam-reject-warn').hidden
                && /Confirmar rejeição/.test($('#ptam-reject').textContent));
        askRejectPtam('p1', $('#ptam-reject'));
        check('PTAM rejeitado reprova a matrícula do corretor',
            mJoao().status === 'reprovado' && mJoao().motivo === 'ptam-rejeitado', JSON.stringify(mJoao()));
        check('o corretor é avisado do motivo e do próximo passo',
            NOTIFS.corretor.some(n => n.to === 'joao.silva' && /trabalho do curso foi rejeitado/.test(n.msg)
                && /outra turma/.test(n.msg)));
        openPtamReview('p1');
        setPtamStatus('p1', 'analyzing');
        check('reabrir a análise do PTAM rejeitado devolve a matrícula',
            mJoao().status === 'andamento' && PTAM_QUEUE.find(p => p.id === 'p1').status === 'analyzing');
        check('exemplo: a Fernanda, com PTAM rejeitado, aparece como reprovada',
            MATRICULAS.find(m => m.corretor === 'fernanda.leite' && m.courseId === 'x1').status === 'reprovado');

        /* ---------- Dados guardados no navegador ---------- */

        // os dados voltam depois de recarregar a página
        salvarDados();
        const nMat = MATRICULAS.length, diaSalvo = SIM.day, nPed = PEDIDOS.length;
        MATRICULAS.push({ id: 'temp', corretor: ML, courseId: 'c1', lessons: {}, status: 'andamento' });
        SIM.day += 5; PEDIDOS.length = 0;
        check('dados guardados voltam ao recarregar (matrículas, dia simulado, pedidos)',
            carregarDados() && MATRICULAS.length === nMat && SIM.day === diaSalvo && PEDIDOS.length === nPed
                && !matriculaById('temp'));
        check('a sessão de quem entrou fica guardada na aba',
            lerSessao()?.profile === 'admin_master' && lerSessao()?.view === STATE.view);
        localStorage.setItem(DADOS_CHAVE, JSON.stringify({ versao: 'antiga', listas: {}, objetos: {} }));
        check('dados de uma versão antiga do protótipo são descartados',
            !carregarDados() && !localStorage.getItem(DADOS_CHAVE) && MATRICULAS.length === nMat);
        salvarDados();

        /* ---------- Recursos de estudo: comemoração, vídeo, avaliação e agenda ---------- */

        await loginAs('corretor');

        // comemoração da aprovação: o Lucas foi aprovado em x1 pelo Master enquanto estava fora
        check('aprovado enquanto estava fora vê a comemoração ao entrar',
            $('#modal').classList.contains('active') && !!$('#celebra')
                && /Parabéns, Lucas/.test($('#modal-body').textContent)
                && /Avaliação Imobiliária/.test($('#modal-body').textContent) && !matriculaAprovada('x1').celebrar,
            $('#modal-body').textContent.slice(0, 120));
        check('a comemoração oferece o certificado e a avaliação do curso',
            !!$('#celebra-cert') && /Avaliar o curso/.test($('#modal-footer').textContent)
                && $$('#celebra .celebra-confete i').length > 20);
        $('#celebra-cert').click();
        check('o atalho leva a Meus Certificados e abre o certificado do curso',
            STATE.view === 'certificados' && /CERTIFICADO DE CONCLUSÃO/.test($('#modal-body').textContent)
                && /Avaliação Imobiliária/.test($('#modal-body').textContent));
        closeModal();
        check('a comemoração aparece uma vez só',
            (switchView('meus-cursos'), !$('#modal').classList.contains('active')));

        // Aula 1 de Matemática Financeira: vídeo, PDF de apoio, legendas e exercício (porcentagem e fluxo de caixa)
        openClassroom('c1', true); openLesson(0);
        check('curso concluído: a consulta mostra o exercício com as respostas certas, sem aceitar resposta',
            $$('#answer-key .quiz-q').length === quizFor('c1', 0).length
                && $$('#answer-key .quiz-opt.correct').length === quizFor('c1', 0).length && !$('#answer-key input')
                && /Sua nota neste exercício: 100%/.test($('#modal-body').textContent),
            $('#answer-key')?.textContent.slice(0, 120));
        const aula1 = courseById('c1').lessons[0];
        check('Aula 1 toca o vídeo da pasta midia',
            $('#lesson-video')?.getAttribute('src') === 'midia/aula1-introducao-a-matematica-financeira.mp4'
                && !$('#mock-player'),
            $('#lesson-video')?.getAttribute('src'));
        check('transcrição da Aula 1 com os 37 trechos do vídeo',
            $$('.transcript-cue').length === 37 && /fluxo de caixa/.test($('.transcript').textContent));
        check('PDF de apoio da Aula 1 abre a partir da pasta midia',
            !!$('a.file-pill[href="midia/aula1-introducao-a-matematica-financeira.pdf"]'));
        check('Aula 1 tem exercício com 3 perguntas',
            aula1.quiz && aula1.questions.length === 3 && /comissão/.test(aula1.questions[0].q),
            JSON.stringify(aula1.questions.map(q => q.q)));
        closeModal();

        // Aula 2 de Matemática Financeira: vídeo, PDF de apoio, legendas e perguntas sobre juros
        openClassroom('c1', true); openLesson(1);
        const aula2 = courseById('c1').lessons[1];
        check('Aula 2 toca o vídeo da pasta midia',
            $('#lesson-video')?.getAttribute('src') === 'midia/aula2-juros-simples-e-compostos.mp4'
                && !$('#mock-player'),
            $('#lesson-video')?.getAttribute('src'));
        check('vídeo da Aula 2 tem a faixa de legendas em português',
            $('#lesson-video track')?.getAttribute('kind') === 'subtitles'
                && /^blob:/.test($('#lesson-video track')?.getAttribute('src') || ''));
        check('Aula 2 mostra onde o corretor parou (01:02)',
            /Você parou em\s*01:02/.test($('#resume-note')?.textContent || ''), $('#resume-note')?.textContent);
        check('transcrição da Aula 2 com os 41 trechos do vídeo',
            $$('.transcript-cue').length === 41 && /juros sobre juros/.test($('.transcript').textContent));
        check('PDF de apoio da Aula 2 abre a partir da pasta midia',
            !!$('a.file-pill[href="midia/aula2-juros-simples-e-compostos.pdf"]'));
        check('exercício da Aula 2 pergunta sobre juros',
            aula2.questions.length === 3 && aula2.questions.every(q => /juros/i.test(q.q)),
            JSON.stringify(aula2.questions.map(q => q.q)));
        videoProgress({ currentTime: 91.4 });
        check('assistir guarda a posição e destaca o trecho da transcrição',
            VIDEO_POS[videoPosKey('c1', 'l2')] === 91
                && /6 meses/.test($('.transcript-cue.current')?.textContent || ''),
            $('.transcript-cue.current')?.textContent);
        restartVideo();
        check('"Começar do início" no vídeo de verdade zera a posição',
            VIDEO_POS[videoPosKey('c1', 'l2')] === 0 && !$('#resume-note'));
        closeModal();
        check('a posição do vídeo é de cada pessoa',
            videoPosKey('c1', 'l2') === 'lucas.almeida|c1|l2' && VIDEO_POS['ana.costa|c1|l2'] === undefined);

        // vídeo simulado (aula sem vídeo enviado): toca, continua de onde parou e mostra legendas
        // como todas as aulas nacionais têm vídeo, o da Aula 3 é tirado só durante este trecho
        const aula3 = courseById('c1').lessons[2],
            aula3Real = { video: aula3.video, duration: aula3.duration, captions: aula3.captions };
        delete aula3.video; aula3.duration = '35min';
        courseById('c1').lessons[2].captions = { name: 'teste.vtt',
            cues: [{ ini: 0, fim: 300, texto: 'Conhecendo a HP12C' },
                { ini: 300, fim: 600, texto: 'A tecla CHS troca o sinal' },
                { ini: 600, fim: 2100, texto: 'A tecla FV calcula o valor futuro' }] };
        VIDEO_POS[videoPosKey('c1', 'l3')] = 720;
        openClassroom('c1', true); openLesson(2);
        check('aula mostra onde o corretor parou o vídeo (12:00)',
            /Você parou em\s*12:00/.test($('#resume-note')?.textContent || '')
                && $('#mock-time').textContent === '12:00',
            $('#resume-note')?.textContent);
        check('legenda da fala daquele momento aparece sobre o vídeo',
            /tecla FV/.test($('#mock-caption').textContent) && !$('#mock-caption').hidden,
            $('#mock-caption').textContent);
        check('transcrição da aula com todos os trechos', $$('.transcript-cue').length === 3);
        seekVideo(360);
        check('clicar num trecho da transcrição leva o vídeo até ele',
            $('#mock-time').textContent === '06:00' && VIDEO_POS[videoPosKey('c1', 'l3')] === 360
                && /CHS/.test($('#mock-caption').textContent),
            $('#mock-caption').textContent);
        mockToggleCc();
        check('botão CC esconde a legenda', $('#mock-caption').hidden);
        mockToggleCc();
        mockTogglePlay();
        await sleep(700);
        mockTogglePlay();
        const posTocada = VIDEO_POS[videoPosKey('c1', 'l3')];
        check('vídeo simulado toca e a posição fica guardada',
            posTocada > 360 && !STATE.classroom.mock.playing, String(posTocada));
        backToLessons(); openLesson(2);
        check('ao voltar à aula, continua de onde parou',
            $('#mock-time').textContent === Regras.formatarTempo(posTocada) && !!$('#resume-note'));
        restartVideo();
        check('"Começar do início" zera a posição',
            VIDEO_POS[videoPosKey('c1', 'l3')] === 0 && !$('#resume-note') && $('#mock-time').textContent === '00:00');
        closeModal();
        Object.assign(aula3, aula3Real);
        delete VIDEO_POS[videoPosKey('c1', 'l3')];

        // Avaliação do curso pelo aluno
        switchView('meus-cursos');
        check('curso concluído sem avaliação mostra o botão Avaliar',
            $$('#view-root [onclick="openRating(\'c3\')"]').length === 1);
        openRating('c3');
        saveRating();
        check('avaliação sem estrelas é recusada',
            !matriculaAprovada('c3').rating && $('#modal').classList.contains('active'));
        setRatingStars(4);
        $('#rating-comment').value = 'Aprendi a usar a luz natural nas fotos.';
        saveRating();
        check('avaliação fica guardada na matrícula aprovada',
            matriculaAprovada('c3').rating?.stars === 4 && /luz natural/.test(matriculaAprovada('c3').rating.comment),
            JSON.stringify(matriculaAprovada('c3').rating));
        check('Meus Cursos mostra as estrelas dadas', /★★★★☆/.test($('#view-root').textContent));

        // Certificado no LinkedIn
        switchView('certificados');
        check('cada certificado tem o botão do LinkedIn',
            $$('#view-root a[href*="linkedin.com/profile/add"]').length === myCertificates().length);
        const certC3 = myCertificates().find(c => c.courseId === 'c3');
        openCertificate(certC3.id);
        const lk = new URL($('#modal-footer a[href*="linkedin"]').href);
        check('LinkedIn abre com curso, CRECI e código preenchidos',
            lk.searchParams.get('name') === certC3.courseTitle
                && lk.searchParams.get('organizationName') === 'CRECI-SP'
                && lk.searchParams.get('certId') === certC3.code,
            lk.href);
        closeModal();

        // Prova presencial na agenda (aluno da Turma SP 2026.2, prova agendada e sem nota)
        await loginAs('corretor', 'SP', 'marcos.pereira');
        switchView('meus-cursos');
        check('prova que já passou não é oferecida para a agenda',
            $$('#view-root [onclick="openExamCalendar(\'x1\')"]').length === 0
                && /a prova da sua turma foi em/.test($('#view-root').textContent));
        const provaFutura = dia(9);
        courseById('x1').turmas[0].exam.date = provaFutura;
        switchView('meus-cursos');
        check('aviso da prova oferece "Adicionar à agenda"',
            $$('#view-root [onclick="openExamCalendar(\'x1\')"]').length === 1);
        check('Meus Cursos mostra até quando vai a turma',
            /Turma até \d{2}\/\d{2}\/\d{4}/.test($('#view-root [data-until]')?.textContent || ''));
        openExamCalendar('x1');
        const gLink = new URL($('#modal-body a[href*="calendar.google.com"]').href);
        check('Google Agenda recebe data, horário (3 h de prova) e local',
            gLink.searchParams.get('dates') === `${compacta(provaFutura)}T090000/${compacta(provaFutura)}T120000`
                && /Rua Pamplona/.test(gLink.searchParams.get('location')),
            gLink.href);
        check('Outlook e arquivo .ics também são oferecidos',
            !!$('#modal-body a[href*="outlook.office.com"]') && /\.ics/.test($('#modal-body').textContent));
        check('arquivo .ics da prova traz o lembrete de um dia antes',
            /TRIGGER:-P1D/.test(Regras.gerarIcs(examEvent(courseById('x1')))));
        closeModal();

        // Avise-me quando abrir turma (Perícia Judicial, CRECI-PR: inscrições encerradas)
        await loginAs('corretor', 'PR', 'fabiana.rocha');
        switchView('catalogo');
        check('curso sem turma aberta oferece "Avise-me"', /joinWaitlist\('x5'\)/.test($('#catalog-grid').innerHTML));
        joinWaitlist('x5');
        check('corretor entra na lista de espera',
            !!waitlistEntry('x5') && /leaveWaitlist\('x5'\)/.test($('#catalog-grid').innerHTML));
        joinWaitlist('x5');
        check('não entra duas vezes na mesma lista', LISTA_ESPERA.filter(e => e.courseId === 'x5').length === 1);
        await loginAs('admin_regional', 'PR', 'eliane.kowalski');
        switchView('catalogo');
        check('Regional vê quantos esperam turma no cartão do curso',
            /1 esperando turma/.test($('#catalog-grid').textContent));
        editCourse('x5');
        draftTab('inscricao');
        check('ao editar, o Regional é lembrado de quem pediu aviso',
            /1 corretor pediu aviso quando abrir uma turma/.test($('#view-root').textContent));
        STATE.courseDraft.turmas.push({ name: '', seats: 25, seatsTaken: 0, enrollFrom: dia(-1), enrollTo: dia(30),
            classFrom: dia(31), classTo: dia(90), closed: false, exam: null });
        saveCourse();
        check('turma nova com inscrição aberta avisa quem pediu e o tira da lista',
            !waitlistEntry('x5', 'fabiana.rocha')
                && NOTIFS.corretor.some(n => n.to === 'fabiana.rocha' && n.title === 'Inscrições abertas'
                    && /Perícia Judicial/.test(n.msg)),
            JSON.stringify(courseById('x5').turmas.map(t => [t.name, t.enrollFrom, t.enrollTo])));
        check('lista de espera de curso encerrado continua esperando',
            waitlistCount('x2') === 3 && courseById('x2').closed);

        // Legenda enviada por quem cria o curso
        STATE.courseDraft = COURSE_DRAFT_EMPTY();
        switchView('criar-curso');
        draftLessonCaptions(0, { files: [new File(
            ['WEBVTT\n\n00:00.000 --> 00:02.000\nBoas-vindas\n\n00:02.000 --> 00:05.000\nVamos começar'],
            'aula1.vtt', { type: 'text/vtt' })], value: 'x' });
        await sleep(150);
        check('legenda .vtt enviada vira falas da aula',
            STATE.courseDraft.lessons[0].captions?.cues.length === 2 && /aula1\.vtt/.test($('#view-root').textContent),
            JSON.stringify(STATE.courseDraft.lessons[0].captions));
        draftLessonCaptions(0, { files: [new File(['texto qualquer'], 'errada.srt', { type: '' })], value: 'x' });
        await sleep(150);
        check('arquivo de legenda sem tempos é recusado', STATE.courseDraft.lessons[0].captions?.name === 'aula1.vtt');

        // Relatório: avaliações sem o nome do aluno
        await loginAs('admin_master');
        switchView('relatorios'); setReportTab('nacionais');
        const painel = $('#ratings-panel')?.textContent || '';
        check('relatório mostra a nota média e os comentários do curso',
            /Fotografia de Imóveis/.test(painel) && /luz natural/.test(painel) && /Direito Imobiliário/.test(painel),
            painel.slice(0, 200));
        check('comentários aparecem sem o nome de quem avaliou', !/Lucas|Beatriz|João/.test(painel));
        check('catálogo do Master mostra a nota média do curso',
            (switchView('catalogo'), /4,5 \(2\)/.test($('#catalog-grid').textContent)),
            $('#catalog-grid').textContent.match(/\d,\d \(\d+\)/g)?.join(' '));
        STATE.courseDraft = COURSE_DRAFT_EMPTY();

        /* ---------- Pedidos dos corretores ---------- */

        // pedido de cadastro vai para o Master; pedido de curso vai para a Regional
        check('administrador não tem "Meus Pedidos" no menu',
            $('.nav-link[data-view="meus-pedidos"]').hidden
                && (switchView('meus-pedidos'), STATE.view !== 'meus-pedidos'));
        await loginAs('corretor');
        switchView('meus-pedidos');
        check('corretor abre Meus Pedidos e vê só os próprios pedidos',
            STATE.view === 'meus-pedidos' && !$('.nav-link[data-view="meus-pedidos"]').hidden
                && mySolics().length >= 1 && mySolics().every(s => s.corretor === ML)
                && $$('#view-root [data-solic]').length === mySolics().length,
            String(mySolics().length));
        openNewSolic();
        check('mudar de Regional: o formulário avisa que quem responde é o Master',
            /Administrador Master/.test($('#sol-quem').textContent) && !$('#sol-f-regional').hidden
                && $('#sol-f-curso').hidden && $('#sol-f-email').hidden,
            $('#sol-quem').textContent);
        submitSolic();
        check('pedido sem Regional e sem motivo não é enviado',
            !$('#sol-error').hidden && /nova Regional/.test($('#sol-error').textContent)
                && /motivo/.test($('#sol-error').textContent),
            $('#sol-error').textContent);
        $('#sol-regional').value = 'RJ'; $('#sol-texto').value = 'Mudei para o Rio de Janeiro.';
        submitSolic();
        const solReg = SOLICITACOES[0];
        check('pedido de mudança de Regional fica pendente, com destino Master',
            solReg.corretor === ML && solReg.tipo === 'regional' && solReg.destino === 'master'
                && solReg.status === 'pendente' && solReg.novaRegional === 'RJ'
                && NOTIFS.admin_master[0].title === 'Pedido de corretor',
            JSON.stringify(solReg));
        openNewSolic(); $('#sol-tipo').value = 'remarcar'; toggleSolicFields();
        check('remarcar prova: quem responde é a Regional, e o formulário pede o curso',
            /Administrador Regional/.test($('#sol-quem').textContent) && !$('#sol-f-curso').hidden
                && $('#sol-f-regional').hidden,
            $('#sol-quem').textContent);
        const cursoProva = solicCourses()[0];
        $('#sol-curso').value = cursoProva.id; $('#sol-texto').value = 'Estarei em viagem na data da prova.';
        submitSolic();
        const solProva = SOLICITACOES[0];
        check('pedido de curso vai para a Regional do curso',
            solProva.tipo === 'remarcar' && solProva.destino === 'regional'
                && solProva.regional === cursoProva.regional && solProva.courseId === cursoProva.id
                && NOTIFS.admin_regional[0].regional === cursoProva.regional,
            JSON.stringify(solProva));
        openNewSolic(); $('#sol-tipo').value = 'remarcar'; toggleSolicFields();
        $('#sol-curso').value = cursoProva.id; $('#sol-texto').value = 'Pedindo de novo.';
        submitSolic();
        check('não aceita dois pedidos iguais pendentes',
            SOLICITACOES.filter(s => s.corretor === ML && s.tipo === 'remarcar' && s.status === 'pendente').length === 1
                && /pedido igual/.test($('#sol-error').textContent),
            $('#sol-error').textContent);
        closeModal();

        await loginAs('admin_regional', 'SP', 'carla.dias');
        check('Regional vê no menu que há pedido de corretor pendente',
            Number($('#nav-count-pedidos').textContent) >= 1 && !$('#nav-count-pedidos').hidden,
            $('#nav-count-pedidos').textContent);
        switchView('pedidos');
        check('a tela Pedidos abre na aba de cursos e tem a aba "De corretores"',
            STATE.pedidosTab === 'cursos' && /De corretores \(\d+\)/.test($('#tab-solic').textContent)
                && !$('#view-root [data-solic]'),
            $('#tab-solic')?.textContent);
        setPedidosTab('corretores');
        check('Regional vê os pedidos de curso da sua Regional, e não os de cadastro',
            visibleSolics().includes(solProva) && !visibleSolics().includes(solReg)
                && visibleSolics().every(s => s.destino === 'regional' && s.regional === STATE.regional)
                && $$('#view-root [data-solic]').length === visibleSolics().length,
            String(visibleSolics().length));
        check('Regional não responde pedido de cadastro',
            (answerSolic(solReg.id, true, ''), solReg.status === 'pendente'));
        check('recusar pedido de corretor exige motivo',
            (answerSolic(solProva.id, false, ''), solProva.status === 'pendente'));
        openAnswerSolic(solProva.id, true);
        $('#sol-resposta').value = 'Prova remarcada na tela Prova presencial.';
        answerSolic(solProva.id, true, $('#sol-resposta').value);
        check('Regional atende o pedido e o corretor é avisado',
            solProva.status === 'aceito' && solProva.answeredBy === currentUser().name && NOTIFS.corretor[0].to === ML
                && /Pedido atendido/.test(NOTIFS.corretor[0].title) && /Prova remarcada/.test(NOTIFS.corretor[0].msg),
            JSON.stringify(NOTIFS.corretor[0]));

        await loginAs('admin_master');
        switchView('pedidos'); setPedidosTab('corretores');
        check('Master vê só os pedidos de cadastro',
            visibleSolics().includes(solReg) && !visibleSolics().includes(solProva)
                && visibleSolics().every(s => s.destino === 'master')
                && $$('#view-root [data-solic]').length === visibleSolics().length,
            String(visibleSolics().length));
        answerSolic(solReg.id, true, 'Cadastro atualizado.');
        check('Master atende a mudança de Regional e o cadastro do corretor muda',
            solReg.status === 'aceito' && corretorByEmail(ML).regional === 'RJ'
                && /CRECI-RJ/.test(NOTIFS.corretor[0].msg),
            JSON.stringify(corretorByEmail(ML)));
        const acesso = regional => Permissoes.conferirAcesso({ perfil: 'corretor', regional, email: ML },
            CORRETORES_ATIVOS, ADMINISTRADORES).ok;
        check('depois da mudança, o corretor entra pela nova Regional e não pela antiga',
            acesso('RJ') === true && acesso('SP') === false);
        corretorByEmail(ML).regional = 'SP'; // o resto do cenário usa o Lucas em SP

        /* ---------- Pedidos desatualizados, fim da turma, avisos e perfil ---------- */

        { // bloco próprio: os nomes daqui não se misturam com os do resto do cenário
            // pedido do Master que ficou desatualizado não pode ser aceito
            await loginAs('admin_master');
            editCourse('x4');
            STATE.courseDraft.title = 'Gestão de Locação (revisado)';
            saveCourse();
            const pedX4 = pendingRequest('x4'), x4 = courseById('x4');
            check('Master pede a edição de um curso de MG',
                pedX4?.tipo === 'editar' && x4.title !== 'Gestão de Locação (revisado)',
                JSON.stringify(pedX4 && pedX4.tipo));
            await loginAs('admin_regional');
            const turmasPedido = pedX4.dados.turmas,
                nTurmas = x4.turmas.length,
                nMat = MATRICULAS.filter(m => m.courseId === 'x4').length;
            pedX4.dados.turmas = []; // como se o pedido tivesse sido feito antes de a turma ter alunos
            switchView('pedidos');
            check('pedido que apagaria turma com alunos aparece bloqueado, com o motivo',
                !!$('#view-root [data-request-block]')
                    && /não pode ser apagada/.test($('#view-root [data-request-block]').textContent)
                    && $(`#view-root [onclick="askAcceptRequest('${pedX4.id}')"]`).disabled,
                ($('#view-root [data-request-block]') || {}).textContent);
            answerRequest(pedX4.id, true);
            check('aceitar o pedido bloqueado não apaga a turma nem as matrículas',
                pedX4.status === 'pendente' && x4.turmas.length === nTurmas
                    && MATRICULAS.filter(m => m.courseId === 'x4' && turmaById(x4, m.turmaId)).length === nMat);
            pedX4.dados.turmas = turmasPedido;
            x4.version = (x4.version || 1) + 1; // a Regional editou o curso depois do pedido
            answerRequest(pedX4.id, true);
            check('pedido feito sobre uma versão antiga do curso não é aceito',
                pedX4.status === 'pendente' && /alterado pela Regional/.test(requestBlock(pedX4)),
                String(requestBlock(pedX4)));
            x4.version = pedX4.version;
            answerRequest(pedX4.id, true);
            check('pedido em dia é aceito normalmente',
                pedX4.status === 'aceito' && x4.title === 'Gestão de Locação (revisado)'
                    && x4.turmas.length === nTurmas,
                pedX4.status);

            // fim da turma: quem não concluiu as aulas on-line é reprovado; habilitado continua esperando a prova
            const x4t = x4.turmas[0], fimT = x4t.classTo;
            const emAula = examRows(x4, x4t).find(r => r.situacao === 'andamento'),
                habil = examRows(x4, x4t).find(r => r.situacao === 'habilitado');
            checkCompletion(emAula.m);
            check('antes do fim da turma ninguém é reprovado por ela', emAula.m.status === 'andamento');
            x4t.classTo = dia(-1);
            checkCompletion(emAula.m);
            // um habilitado de verdade: outro aluno em andamento, com todas as aulas on-line concluídas
            const x1c = courseById('x1'), x1ta = x1c.turmas[0], fimX1 = x1ta.classTo;
            const hab = examRows(x1c, x1ta).find(r => r.m.status === 'andamento' && r.grade == null);
            x1c.lessons.forEach(le => {
                if (le.type !== 'presencial')
                    hab.m.lessons[le.id] = { done: true, score: 100, correct: 3, doneDay: SIM.day };
            });
            x1ta.classTo = dia(-1);
            checkCompletion(hab.m);
            x1ta.classTo = fimX1;
            check('turma encerrada reprova quem não concluiu as aulas on-line e avisa o corretor',
                emAula.m.status === 'reprovado' && emAula.m.motivo === 'turma-encerrada'
                    && NOTIFS.corretor.some(n => n.to === emAula.m.corretor && /turma terminou/.test(n.msg)),
                JSON.stringify([emAula.m.status, emAula.m.motivo]));
            check('habilitado não é reprovado pelo fim da turma',
                situacaoMatricula(hab.m) === 'habilitado' && hab.m.status === 'andamento',
                JSON.stringify([hab.name, hab.m.status]));
            x4t.classTo = fimT;

            // aulas do Exclusivo só abrem no início da turma
            const t2 = courseById('x1').turmas[1];
            const inicioT2 = dayOfIso(t2.classFrom);
            check('inscrito antes do início da turma: a Aula 1 abre no primeiro dia de aula',
                inicioT2 > SIM.day + 1
                    && lessonRelease({ courseId: 'x1', turmaId: 't2', enrolledDay: SIM.day, lessons: {} }, 0) === inicioT2,
                `${inicioT2} / ${SIM.day}`);
            check('no Padrão, a Aula 1 continua abrindo no dia seguinte à inscrição',
                lessonRelease({ courseId: 'c1', enrolledDay: SIM.day, lessons: {} }, 0) === SIM.day + 1);

            check('toda matrícula guarda a Regional do corretor na inscrição', MATRICULAS.every(m => !!m.regional));

            // Avisos com data; CSV sem fórmulas; matrículas de administrador sem repetição
            pushNotif('admin_regional', { regional: 'MG', icon: 'bell', title: 'Aviso de teste', msg: 'x' });
            check('aviso guarda o dia em que foi criado',
                NOTIFS.admin_regional[0].day === SIM.day && notifWhen(NOTIFS.admin_regional[0]) === 'Hoje'
                    && notifWhen({ day: SIM.day - 1 }) === 'Ontem'
                    && notifWhen({ day: SIM.day - 5 }) === fmtDay(SIM.day - 5));
            check('CSV não deixa texto virar fórmula no Excel',
                csvCell('=1+1') === `"'=1+1"` && csvCell('@x') === `"'@x"` && csvCell('Ana "B"') === '"Ana ""B"""'
                    && csvCell(85) === '"85"');
            check('matrículas de administrador não se repetem',
                new Set(ADMINISTRADORES.map(a => a.matricula)).size === ADMINISTRADORES.length);
            {
                await loginAs('admin_master');
                switchView('usuarios');
                const novo = (nome, email) => {
                    Object.assign(STATE.adminDraft, { nome, email, perfil: 'admin_regional', regional: 'PR' });
                    addAdmin();
                    return ADMINISTRADORES.find(a => a.email === email);
                };
                const a1 = novo('Teste Um', 'teste.um'), m1 = a1.matricula;
                removeAdmin('teste.um');
                if ($('#modal').classList.contains('active'))
                    $('#modal-footer .btn-danger, #modal-footer .btn-primary')?.click();
                const fora = !ADMINISTRADORES.some(a => a.email === 'teste.um');
                const a2 = novo('Teste Dois', 'teste.dois');
                check('matrícula de administrador removido não é reaproveitada',
                    fora && !!a2 && a2.matricula !== m1 && Number(a2.matricula) > Number(m1),
                    JSON.stringify([fora, m1, a2 && a2.matricula]));
            }

            // Trabalho devolvido ("Reapresentar") espera o reenvio: não pode ser aprovado direto
            const trab = PTAM_QUEUE.find(p => p.status === 'analyzing');
            if (trab) {
                const antes = trab.status; trab.status = 'resubmit';
                await loginAs('admin_master');
                setPtamStatus(trab.id, 'completed');
                check('trabalho devolvido ao corretor não é aprovado antes do reenvio', trab.status === 'resubmit');
                openPtamReview(trab.id);
                check('janela do trabalho devolvido fica só para leitura',
                    !!$('#ptam-waiting') && !$('#modal-footer [onclick*="completed"]'));
                closeModal();
                trab.status = antes;
            }

            // Avaliações anônimas: a busca por nome não filtra o quadro de avaliações
            await loginAs('admin_master');
            switchView('relatorios'); setReportTab('gerar'); clearReportFilters();
            const quadro = $('#report-ratings').innerHTML, comAval = MATRICULAS.find(m => m.rating);
            setReportText('q', corretorNome(comAval.corretor));
            check('buscar um aluno pelo nome não reduz o quadro de avaliações a ele',
                reportFiltered().length < reportFiltered(true).length && $('#report-ratings').innerHTML === quadro
                    && ratingEntries(reportFiltered(true)).length > 1);
            setReportText('q', '');
            const poucos = reportFiltered(true).filter(r => r.result === 'aprovado')
                .reduce((n, r) => (n[r.courseId] = (n[r.courseId] || 0) + 1, n), {});
            check('curso com menos de 3 aprovados não mostra as avaliações (daria para saber de quem são)',
                ratingEntries(reportFiltered(true)).every(e => e.oculto ? (poucos[e.courseId] || 0) < 3
                    && !e.ratingComment && !e.rating : poucos[e.courseId] >= 3)
                    && ratingEntries(reportFiltered(true)).some(e => e.oculto) === !!$('#report-ratings [data-ratings-hidden]'));
            check('as avaliações não carregam o nome nem a matrícula de quem avaliou',
                ratingEntries(reportFiltered(true)).every(e => !('name' in e) && !('matriculaId' in e))
                    && reportRows().every(r => !('rating' in r)));
            clearReportFilters();

            // Meu Perfil: telefone, nascimento e foto são de cada conta
            await loginAs('corretor', 'RJ', 'ana.costa');
            openProfile();
            $('#pf-phone').value = '(21) 98888-7777';
            saveProfile();
            check('corretora altera o próprio telefone',
                corretorByEmail('ana.costa').phone === '(21) 98888-7777' && USERS.corretor.phone === '(21) 98888-7777',
                JSON.stringify(corretorByEmail('ana.costa').phone));
            await loginAs('corretor');
            check('outro corretor não herda o telefone de quem usou o computador antes',
                USERS.corretor.phone !== '(21) 98888-7777' && USERS.corretor.phone === corretorByEmail(ML).phone
                    && !!USERS.corretor.phone,
                USERS.corretor.phone);
            openProfile();
            check('Meu Perfil indica Meus Pedidos para mudar Regional ou e-mail',
                /Meus Pedidos/.test($('#modal-body').textContent)
                    && !/procure a sua Regional/.test($('#modal-body').textContent));
            closeModal();

            // Prazo do curso Padrão: fica guardado na inscrição e aparece na sala de aula
            const livre = visibleCourses().find(c => c.type === 'padrao' && !c.closed && !isEnrolled(c.id)
                && !isCompleted(c.id));
            enroll(livre.id);
            const mPad = ativa(livre.id), prazoAntes = courseDeadlineDay(livre, mPad), diasAntes = livre.deadlineDays;
            check('a inscrição guarda o prazo do curso e a Regional do corretor',
                mPad.deadlineDays === courseDeadlineDays(livre) && mPad.regional === 'SP',
                JSON.stringify([mPad.deadlineDays, mPad.regional]));
            livre.deadlineDays = courseDeadlineDays(livre) + 45;
            check('mudar o prazo do curso não muda o prazo de quem já está inscrito',
                courseDeadlineDay(livre, mPad) === prazoAntes && courseDeadlineDays(livre) === mPad.deadlineDays + 45);
            livre.deadlineDays = diasAntes;
            openClassroom(livre.id);
            check('sala de aula mostra até quando vai o prazo do curso',
                $('#course-deadline')?.textContent.includes(`Prazo do curso: até ${fmtDay(prazoAntes)}`),
                ($('#course-deadline') || {}).textContent);
            switchView('meus-cursos');
            check('Meus Cursos mostra o prazo de cada curso Padrão',
                $$('#view-root [data-until]').some(e => e.textContent.includes(`Prazo: até ${fmtDay(prazoAntes)}`)));
            for (let i = 0; i < mPad.deadlineDays - Regras.AVISO_PRAZO_DIAS; i++) advanceDay();
            check('cinco dias antes do fim do prazo, o corretor é avisado',
                NOTIFS.corretor.some(n => n.to === ML && /Faltam 5 dias para o prazo/.test(n.title)
                    && n.msg.includes(livre.title))
                    && !!ativa(livre.id),
                String(SIM.day));
        }

        /* ---------- Fechamento: catálogo do corretor e foco no modal ---------- */

        await loginAs('corretor');
        check('corretor de SP não vê o curso criado pela Regional MG',
            !visibleCourses().some(c => c.id === turmaX.id)
                && visibleCourses().some(c => c.title === 'Inteligência Artificial'));
        check('curso encerrado some do catálogo do corretor',
            !visibleCourses().some(c => c.id === 'c9') && (enrollCourse('c9'), !termsOpen()));
        /* ---------- Acabamento: avisos, notificações, confirmações e cancelamentos ---------- */

        // aviso (toast): fica mais tempo quando o texto é longo e pode ser fechado
        check('aviso longo fica mais tempo na tela',
            toastDuration('oi', 'info') === 3500 && toastDuration('x'.repeat(100), 'info') === 7500
                && toastDuration('x'.repeat(500), 'info') === 12000);
        showToast('Aviso de teste', 'info');
        const aviso = $('#toast-stack').lastElementChild;
        aviso.querySelector('.toast-close').click();
        check('aviso tem botão de fechar', !aviso.classList.contains('show'));

        // fechar a janela esvazia o conteúdo (o vídeo da aula para de tocar)
        openModal({ title: 'Teste', body: '<video id="video-teste"></video>' });
        closeModal();
        check('fechar a janela tira o vídeo da página', !$('#video-teste') && $('#modal-body').innerHTML === '');

        // confirmação: desistir não faz nada; confirmar executa a ação uma vez
        let sim = 0, nao = 0;
        askConfirm({ title: 'Teste', html: 'Confirmar?', onConfirm: () => { sim += 1; }, onCancel: () => { nao += 1; } });
        closeModal();
        check('fechar a confirmação conta como desistir', sim === 0 && nao === 1);
        askConfirm({ title: 'Teste', html: 'Confirmar?', onConfirm: () => { sim += 1; }, onCancel: () => { nao += 1; } });
        $('#confirm-ok').click();
        check('confirmar executa a ação uma vez', sim === 1 && nao === 1 && !$('#modal').classList.contains('active'));

        // notificação: o clique marca como lida e abre a tela do assunto
        pushNotif('corretor', { to: STATE.emailLocal, icon: 'award', title: 'Aviso de teste', msg: 'Teste', view: 'certificados' });
        const avisoId = visibleNotifs()[0].id;
        $('#notif-list .notif-item').click();
        check('clique na notificação abre a tela do assunto e marca como lida',
            STATE.view === 'certificados' && visibleNotifs().find(n => n.id === avisoId).read === true);

        // cursos sem aprovação aparecem em Meus Cursos, com o motivo
        const livre = visibleCourses().find(c => c.type === 'padrao' && !isEnrolled(c.id) && !isCompleted(c.id) && !wasFailed(c.id));
        MATRICULAS.push({ id: 'm-teste', corretor: STATE.emailLocal, courseId: livre.id, regional: STATE.regional,
            status: 'reprovado', pct: 40, motivo: 'prazo-encerrado', enrolledDay: SIM.day - 40, endDay: SIM.day - 1, lessons: {} });
        switchView('meus-cursos');
        const semAprov = reprovacoesPendentes();
        check('Meus Cursos lista os cursos sem aprovação, com o motivo',
            semAprov.some(m => m.id === 'm-teste') && $$('#failed-courses tbody tr').length === semAprov.length
                && /O prazo do curso terminou/.test($('#failed-courses').textContent)
                && /Inscrever-se de novo/.test($('#failed-courses').textContent),
            String(semAprov.length));
        switchView('catalogo');
        check('catálogo marca o curso sem aprovação', /Sem aprovação em/.test($('#catalog-grid').textContent));
        MATRICULAS.splice(MATRICULAS.findIndex(m => m.id === 'm-teste'), 1);

        // o corretor cancela um pedido que ainda não foi respondido
        SOLICITACOES.unshift({ id: 'sol-teste', tipo: 'outro', destino: 'regional', corretor: STATE.emailLocal,
            name: 'Teste', creci: '', regional: STATE.regional, texto: 'Pedido de teste', status: 'pendente',
            createdAt: todayStr(), answeredBy: null, answeredAt: null, resposta: '' });
        switchView('meus-pedidos');
        check('pedido pendente do corretor tem "Cancelar pedido"', !!$('[data-solic="sol-teste"] [onclick^="askCancelSolic"]'));
        askCancelSolic('sol-teste');
        $('#confirm-ok').click();
        check('corretor cancela o pedido pendente',
            SOLICITACOES.find(s => s.id === 'sol-teste').status === 'cancelado'
                && !$('[data-solic="sol-teste"] [onclick^="askCancelSolic"]'));

        // Master: encerrar curso de Regional pede confirmação; o pedido pode ser cancelado
        await loginAs('admin_master');
        switchView('catalogo');
        const alvo = COURSES.find(c => Permissoes.donoDoCurso(c) !== Permissoes.NACIONAL && !pendingRequest(c.id) && !c.closed);
        const nPedidos = PEDIDOS.length;
        askToggleCourseClosed(alvo.id);
        check('encerrar curso pede confirmação antes', !!$('#confirm-ok') && PEDIDOS.length === nPedidos && !alvo.closed);
        closeModal();
        check('desistir da confirmação não cria pedido', PEDIDOS.length === nPedidos);
        askToggleCourseClosed(alvo.id);
        $('#confirm-ok').click();
        const pedAlvo = pendingRequest(alvo.id);
        check('confirmar envia o pedido de encerramento', !!pedAlvo && pedAlvo.tipo === 'encerrar' && !alvo.closed);
        switchView('pedidos'); setPedidosTab('cursos');
        askCancelRequest(pedAlvo.id);
        $('#confirm-ok').click();
        check('Master cancela o pedido pendente e o curso aceita outro pedido',
            pedAlvo.status === 'cancelado' && !pendingRequest(alvo.id) && Regras.podeCriarPedido(PEDIDOS, alvo.id).ok
                && NOTIFS.admin_regional.some(n => /Pedido cancelado/.test(n.title) && n.regional === pedAlvo.regional));

        // Master: remover administrador pede confirmação e avisa quando é o único da Regional
        switchView('usuarios');
        const unico = ADMINISTRADORES.find(a => a.perfil === 'admin_regional'
            && ADMINISTRADORES.filter(x => x.perfil === 'admin_regional' && x.regional === a.regional).length === 1);
        const nAdmins = ADMINISTRADORES.length;
        askRemoveAdmin(unico.email);
        check('remover administrador pede confirmação e avisa do único da Regional',
            ADMINISTRADORES.length === nAdmins && /único Administrador Regional/.test($('#confirm-body').textContent));
        closeModal();
        askUpdateAdmin(unico.email, 'perfil', 'admin_master');
        check('mudar o perfil pede confirmação', unico.perfil === 'admin_regional' && !!$('#confirm-ok'));
        closeModal();
        check('desistir mantém o perfil', unico.perfil === 'admin_regional' && ADMINISTRADORES.length === nAdmins);
        askRemoveAdmin(unico.email);
        $('#confirm-ok').click();
        check('confirmar remove o administrador', ADMINISTRADORES.length === nAdmins - 1);

        // Master: os dados de exemplo já trazem relatórios recebidos e pedidos
        check('dados de exemplo do Master: relatórios recebidos e pedidos', REL_EX >= 1 && PED_EX === 2
            && SENT_REPORTS.filter(r => /^rel-ex/.test(r.id)).every(r => r.rows.length > 0 && r.rows.every(x => x.regional === r.regional)));

        await loginAs('corretor');
        // o Tab fica preso dentro do modal aberto
        openProfile();
        const box = $('#modal-box');
        const fs = $$('button:not([disabled]), input:not([disabled]), select, textarea', box).filter(e => e.offsetParent);
        fs[fs.length - 1].focus();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
        check('Tab no último elemento volta ao primeiro (modal)',
            box.contains(document.activeElement) && document.activeElement === fs[0],
            document.activeElement.outerHTML.slice(0, 60));
    } catch (e) {
        out.push('ERRO NO CENÁRIO: ' + e.stack);
    }
    out.push(errors.length ? 'ERROS JS: ' + errors.join(' | ') : 'sem erros de JS');
    const pre = document.createElement('pre'); pre.id = 'smoke-out'; pre.textContent = out.join('\n');
    document.body.appendChild(pre);
})();
