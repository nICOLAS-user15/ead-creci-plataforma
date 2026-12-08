(async () => {
    const out = [];
    const errors = [];
    window.addEventListener('error', e => errors.push(String(e.message)));
    const check = (name, cond, extra = '') => out.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  -> ' + extra}`);
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    // contas do cadastro simulado (dados.js)
    const CONTA = { corretor: ['SP', 'monteiro.lobato'], admin_regional: ['MG', 'helena.prado'], admin_master: ['SP', 'ricardo.alves'] };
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
    // nova tentativa no exercício de uma aula já feita (L-21)
    const retry = (courseId, idx, certo) => {
        openClassroom(courseId); openLesson(idx); retryQuiz();
        const cr = STATE.classroom;
        quizFor(courseId, idx).forEach((q, qi) => { cr.answers[qi] = certo ? q.answer : (q.answer + 1) % q.options.length; });
        submitQuiz();
        closeModal();
    };
    // matrícula em andamento, aprovada e reprovações de um corretor (por padrão, o Monteiro Lobato)
    const ML = 'monteiro.lobato';
    const ativa = (courseId, email = ML) => matriculaAtiva(courseId, email);
    const falhas = (email = ML) => reprovacoes(email);
    // aula de formulário com exercício de uma pergunta (RF-15: quem cria o curso escreve as perguntas)
    const aula = title => ({ title, quiz: true, video: null, pdf: null, text: null, questions: [{ q: `Pergunta de ${title}?`, options: ['Certa', 'Errada', 'Outra'], answer: 0 }] });
    // linha de um aluno na tela Prova presencial
    const linha = (courseId, turma, name) => examRows(courseById(courseId), turma).find(r => r.name === name);
    const turmaOk = { name: '', seats: 20, seatsTaken: 0, enrollFrom: '2027-01-01', enrollTo: '2027-01-31', classFrom: '2027-02-01', classTo: '2027-03-31', closed: false };
    const termsOpen = () => $('#modal').classList.contains('active') && !!$('#terms-check');
    const enroll = id => { enrollCourse(id); $('#terms-check').checked = true; confirmEnroll(id); };

    try {
        check('tela de login não tem validação de certificado (D-05)', !$('#app-login [onclick*="alid"]'));

        // D-06 / D-07: o e-mail é conferido com o perfil e a Regional escolhidos
        check('e-mail fora do cadastro é recusado', /cadastro de corretores ativos/.test(tryLogin('corretor', 'SP', 'fulano.qualquer')));
        check('corretor na Regional errada é recusado', /CRECI-SP/.test(tryLogin('corretor', 'MG', 'monteiro.lobato')));
        check('corretor não entra como Administrador Master', /Administrador Master/.test(tryLogin('admin_master', 'SP', 'monteiro.lobato')));
        check('Administrador Regional não entra como Master', /Administrador Master/.test(tryLogin('admin_master', 'MG', 'helena.prado')));
        check('e-mail recusado não abre a plataforma', !STATE.loggedIn && STATE.loginStep === 3);
        selectRegional('MG'); selectProfile('admin_regional');
        check('e-mail de exemplo da Regional escolhida já vem preenchido', ['helena.prado', 'paulo.souza'].includes($('#login-email').value), $('#login-email').value);

        await loginAs('corretor');
        // D-05: o corretor valida certificados em Meus Certificados
        switchView('certificados');
        fillCode('8812-C04A');
        check('corretor valida certificado por código em Meus Certificados', /Certificado válido/.test($('#val-result').textContent), $('#val-result').textContent.slice(0, 80));
        fillCode('0000-AAAA');
        check('código inexistente é recusado', /não encontrado/.test($('#val-result').textContent));
        switchView('catalogo');
        check('nome do usuário vem do cadastro', currentUser().name === 'Monteiro Lobato' && userEmail() === 'monteiro.lobato@creci.org.br');
        check('home do corretor é Todos os Cursos', STATE.view === 'catalogo', STATE.view);
        const navs = $$('.nav-section[data-perm="aula.cursar"] .nav-link').map(b => b.textContent.trim());
        check('abas na ordem do PPTX', navs.join('|') === 'Todos os Cursos|Meus Cursos|Meus Certificados', navs.join('|'));

        // "Continuar" leva direto à próxima aula que o aluno pode fazer; com a próxima trancada, mostra a lista
        switchView('meus-cursos');
        $('#view-root .course-row button.btn-primary').click();
        check('"Continuar" abre direto a próxima aula disponível', STATE.classroom?.courseId === 'c1' && STATE.classroom.lessonIdx === 1 && /Juros Simples/.test($('#modal-body h3')?.textContent || ''), JSON.stringify(STATE.classroom));
        closeModal();
        switchView('catalogo');

        // RN-04
        check('aula 2 do c1 liberada (aula 1 concluída)', lessonState(courseById('c1'), 1).key === 'available');
        check('aula 3 travada até concluir a 2', lessonState(courseById('c1'), 2).reason === 'Conclua a aula anterior', lessonState(courseById('c1'), 2).reason);

        // M1: curso exclusivo com vídeo, PDF, legendas e perguntas próprias (o mesmo curso em três Regionais)
        const x1a = courseById('x1').lessons;
        check('curso exclusivo tem vídeo, PDF, legendas e perguntas próprias nas 3 aulas on-line', x1a.slice(0, 3).every(l => l.video && /^midia\/x1-aula\d-.*\.mp4$/.test(l.video.url) && l.pdf && l.captions.cues.length > 5 && l.questions.length === 3) && !x1a[3].video && /PTAM/.test(x1a[0].questions[0].q), JSON.stringify(x1a[0].video));
        check('o curso igual das outras Regionais recebe as mesmas aulas, em cópia própria', ['x3', 'x4'].every(id => courseById(id).lessons[1].video.url === x1a[1].video.url && courseById(id).lessons[1].questions !== x1a[1].questions && courseById(id).lessons[1].questions[0].q === x1a[1].questions[0].q));

        // L-26 (M2): a aula só é concluída, e a próxima só abre, com 60% no exercício
        doLesson('c1', 1, false);
        let enr = ativa('c1');
        check('abaixo de 60% a tentativa fica guardada, mas a aula não é concluída', enr.lessons.l2.attempts.length === 1 && enr.lessons.l2.correct === 0 && !enr.lessons.l2.done, JSON.stringify(enr.lessons.l2));
        check('aula 3 continua travada enquanto o exercício da 2 está abaixo de 60%', lessonState(courseById('c1'), 2).reason === 'Conclua a aula anterior', JSON.stringify(lessonState(courseById('c1'), 2)));
        openClassroom('c1'); openLesson(1);
        check('o exercício mostra em qual tentativa o aluno está e a regra dos 60%', /Tentativa 2 de 3/.test($('#quiz-rule')?.textContent || '') && /60%/.test($('#quiz-rule').textContent), $('#quiz-rule')?.textContent);
        closeModal();
        retry('c1', 1, false);
        check('2 tentativas abaixo de 60%: ainda pode refazer, sem reassistir', enr.lessons.l2.attempts.length === 2 && !enr.lessons.l2.mustRewatch && !enr.lessons.l2.done);
        openClassroom('c1'); openLesson(1); retryQuiz();
        quizFor('c1', 1).forEach((q, qi) => { STATE.classroom.answers[qi] = (q.answer + 1) % q.options.length; });
        submitQuiz();
        check('3 tentativas abaixo de 60%: precisa reassistir a aula', enr.lessons.l2.mustRewatch === true && enr.lessons.l2.watched === false && !enr.lessons.l2.done && lessonState(courseById('c1'), 1).porNota === true, JSON.stringify(enr.lessons.l2));
        check('quem vai reassistir não vê o gabarito, recebe o botão "Reassistir a aula" e uma notificação', !!$('#btn-rewatch') && !$('#quiz-form .quiz-opt.correct') && visibleNotifs().some(n => /não atingiu 60%/.test(n.msg)));
        rewatchLesson();
        check('a aula volta ao vídeo, com o aviso das 3 tentativas', /não atingiu 60%/.test($('#rewatch-alert')?.textContent || '') && !$('#quiz-form'), $('#rewatch-alert')?.textContent);
        markWatched();
        check('reassistir devolve as 3 tentativas e guarda as antigas no histórico', !enr.lessons.l2.mustRewatch && enr.lessons.l2.attempts.length === 0 && enr.lessons.l2.attemptsAnteriores.length === 3 && /Tentativa 1 de 3/.test($('#quiz-rule')?.textContent || ''), JSON.stringify(enr.lessons.l2));
        closeModal();
        doLesson('c1', 1, true);
        check('com 60% ou mais a aula é concluída e a próxima abre na hora', enr.lessons.l2.done === true && enr.lessons.l2.correct === 3 && enr.lessons.l2.doneDay === SIM.day && lessonState(courseById('c1'), 2).key === 'available', JSON.stringify(enr.lessons.l2));

        // L-21: 3 tentativas, vale a maior nota
        retry('c1', 1, false);
        check('tentativa pior não derruba a maior nota nem reabre a aula', enr.lessons.l2.correct === 3 && enr.lessons.l2.attempts.length === 2 && enr.lessons.l2.done === true, JSON.stringify(enr.lessons.l2));
        retry('c1', 1, false);
        retry('c1', 1, true);
        check('não há 4ª tentativa', enr.lessons.l2.attempts.length === 3);

        // aprovação: com cada exercício em 60% ou mais, concluir a última aula aprova na hora
        for (let i = 0; i < 4; i++) {
            advanceDay();
            const l = courseById('c1').lessons[i];
            if ((enr.lessons[l.id] || {}).done) continue;
            if (l.quiz) doLesson('c1', i, true); else { openClassroom('c1'); openLesson(i); markWatched(); completeLesson(); closeModal(); }
        }
        check('c1 aprovado com 100%', isCompleted('c1') && matriculaAprovada('c1').pct === 100, JSON.stringify(matriculaAprovada('c1')));
        check('certificado gerado para a matrícula aprovada', CERTS.some(c => c.courseId === 'c1' && c.corretor === ML && c.matriculaId === matriculaAprovada('c1').id));
        enrollCourse('c1');
        check('aprovado não se inscreve de novo', !termsOpen());
        openCertificate(CERTS.find(c => c.courseId === 'c1').id);
        check('certificado mostra texto com coringas', /por ter concluído o curso Matemática Financeira e HP12C, com início em/.test($('#modal-body').textContent), $('#modal-body').textContent.slice(0, 200));
        closeModal();

        // RN-07: prazo encerrado
        enroll('c2');
        // RN-06 / L-03: aula 1 abre amanhã; 48 h depois vem o lembrete; 24 h após o lembrete, reassistir
        for (let i = 0; i < 3; i++) advanceDay();
        const c2l1 = () => ativa('c2').lessons[courseById('c2').lessons[0].id] || {};
        check('lembrete após 48 h sem exercício', c2l1().reminded === true && lessonState(courseById('c2'), 0).reminded === true, JSON.stringify(c2l1()));
        advanceDay();
        check('sem exercício 24 h após o lembrete: reassistir a aula', c2l1().mustRewatch === true && c2l1().watched === false, JSON.stringify(c2l1()));
        openClassroom('c2'); openLesson(0); markWatched(); closeModal();
        check('reassistir libera o exercício e reinicia o prazo', !c2l1().mustRewatch && c2l1().deadlineFrom === SIM.day, JSON.stringify(c2l1()));
        for (let i = 0; i < 27; i++) advanceDay();
        check('c2 reprovado por prazo (31 dias)', !isEnrolled('c2') && falhas().some(m => m.courseId === 'c2' && m.motivo === 'prazo-encerrado'), JSON.stringify(falhas()[0]));
        const mC2 = falhas().find(m => m.courseId === 'c2');
        check('a matrícula reprovada fica guardada no histórico (RN-14)', mC2.status === 'reprovado' && MATRICULAS.includes(mC2));
        check('reprovado Padrão pode se inscrever de novo, e os termos explicam a regra dos 60%', (enrollCourse('c2'), termsOpen()) && /60%/.test($('#modal-body').textContent) && /assistir à aula de novo/.test($('#modal-body').textContent));
        closeModal();
        check('o tempo passa para todos: outro corretor também reprova por prazo', falhas('daniela.torres').some(m => m.courseId === 'c9' && m.motivo === 'prazo-encerrado'));

        // Exclusivo com turmas (L-09): prova abaixo de 60% reprova na turma; o aluno pode entrar em outra
        const x1 = courseById('x1');
        // Período de inscrição da turma: datas relativas ao dia simulado, para o teste não depender do calendário
        const dia = d => isoOfDay(SIM.day + d);
        const t2De = x1.turmas[1].enrollFrom;
        Object.assign(x1.turmas[0], { enrollTo: dia(-1) });                       // inscrições já fecharam
        Object.assign(x1.turmas[1], { enrollFrom: dia(5), enrollTo: dia(60) });   // ainda não abriram
        enrollCourse('x1');
        check('fora do período de inscrições a turma não aceita inscrição', !termsOpen() && turmasForEnrollment(x1).motivo === 'fora-do-periodo');
        check('o aviso diz quando a próxima turma abre inscrições', turmasForEnrollment(x1).proximaAbertura === dia(5));
        // as duas turmas abertas hoje (a abertura volta à data original, que é antes do início das aulas)
        Object.assign(x1.turmas[0], { enrollTo: dia(10) });
        Object.assign(x1.turmas[1], { enrollFrom: t2De });
        enrollCourse('x1');
        check('inscrição em Exclusivo oferece as turmas abertas', termsOpen() && $$('input[name="enroll-turma"]').length === 2, String($$('input[name="enroll-turma"]').length));
        $('#terms-check').checked = true; confirmEnroll('x1');
        const naTurma = t => MATRICULAS.filter(m => m.courseId === 'x1' && m.turmaId === t).length;
        check('vaga contada na turma escolhida (vagas ocupadas = matrículas da turma)', ativa('x1').turmaId === 't1' && turmaById(x1, 't1').seatsTaken === 9 && naTurma('t1') === 9, JSON.stringify(turmaById(x1, 't1').seatsTaken));
        ativa('x1').exam = { score: 50, log: [] };
        const l = courseById('x1').lessons;
        l.forEach(le => { if (le.type !== 'presencial') ativa('x1').lessons[le.id] = { done: true, score: 100, correct: 3, doneDay: SIM.day }; });
        checkCompletion(ativa('x1'));
        check('x1 reprovado com nota 50% e perdeu acesso', !isEnrolled('x1') && wasFailed('x1') && falhas()[0].turmaId === 't1');
        enrollCourse('x1');
        const offered = $$('input[name="enroll-turma"]').map(i => i.value);
        check('reprovado em Exclusivo só pode entrar em outra turma', termsOpen() && offered.join() === 't2', offered.join());
        $('#terms-check').checked = true; confirmEnroll('x1');
        check('reinscrição ficou na outra turma', ativa('x1')?.turmaId === 't2' && turmaById(x1, 't2').seatsTaken === 1 && naTurma('t2') === 1, JSON.stringify(ativa('x1')));
        Object.assign(courseById('x2').turmas[0], { enrollTo: dia(10) });
        enrollCourse('x2');
        check('turma lotada não abre inscrição', !termsOpen() && turmasForEnrollment(courseById('x2')).motivo === 'turma-lotada');

        // Admin master
        await loginAs('admin_master');
        check('home do admin é Gestão (PTAM)', STATE.view === 'admin', STATE.view);

        // Ajuda: o Manual do Aluno abre em outra guia, e a plataforma continua na guia atual
        const guias = []; const abrirDeVerdade = window.open;
        window.open = (url, alvo) => { guias.push([String(url), alvo]); return {}; };
        $$('a[data-manual]').forEach(a => a.click());
        window.open = abrirDeVerdade;
        check('os 4 links de Ajuda abrem o Manual do Aluno em outra guia', guias.length === 4 && guias.every(g => /manual-do-aluno\.html$/.test(g[0]) && g[1] === '_blank') && STATE.loggedIn, JSON.stringify(guias));
        check('menu tem Relatórios e Criar curso', !!$('[data-view="relatorios"]:not([hidden])') && !!$('[data-view="criar-curso"]:not([hidden])'));
        switchView('relatorios');
        check('Master abre Relatórios na aba de recebidos (D-04)', !$('#report-tbody') && /Nenhum relatório recebido/.test($('#view-root').textContent));
        setReportTab('nacionais');
        let rows = $$('#report-tbody tr').length;
        check('relatório do Master só tem cursos nacionais (D-04)', rows >= 6 && reportRows().every(r => Permissoes.donoDoCurso(courseById(r.courseId)) === Permissoes.NACIONAL), String(rows));
        check('Master não vê Notas presenciais (D-03)', $('.nav-link[data-view="notas"]').hidden);
        switchView('certificados');
        check('Validar certificado saiu do menu dos administradores (D-05)', STATE.view !== 'certificados', STATE.view);

        // D-06: o Master mantém a lista de administradores
        switchView('usuarios');
        check('Master abre a tela Usuários', STATE.view === 'usuarios' && $$('#users-tbody tr').length === ADMINISTRADORES.length, STATE.view);
        Object.assign(STATE.adminDraft, { nome: 'Teste', email: 'joao.silva', perfil: 'admin_regional', regional: 'SP' });
        addAdmin();
        check('e-mail de corretor não vira administrador', !ADMINISTRADORES.some(a => a.email === 'joao.silva'));
        Object.assign(STATE.adminDraft, { nome: 'Marcos Lima', email: 'marcos.lima', perfil: 'admin_regional', regional: 'PR' });
        addAdmin();
        check('Master adiciona Administrador Regional', ADMINISTRADORES.some(a => a.email === 'marcos.lima' && a.regional === 'PR'));
        removeAdmin('ricardo.alves');
        check('Master não remove a si mesmo', ADMINISTRADORES.some(a => a.email === 'ricardo.alves'));
        // Administrador destituído do cargo vira Corretor (04/12/2026)
        Object.assign(STATE.adminDraft, { nome: 'Paula Reis', email: 'paula.reis', perfil: 'admin_regional', regional: 'PR' });
        addAdmin();
        check('lista de perfis oferece Corretor, menos para o próprio Master', $$('#users-tbody select[aria-label^="Perfil"]').every(s => !!s.querySelector('option[value="corretor"]') === !s.disabled));
        updateAdmin('paula.reis', 'perfil', 'corretor');
        check('transformar em Corretor pede confirmação', $('#modal').classList.contains('active') && ADMINISTRADORES.some(a => a.email === 'paula.reis'));
        demoteAdmin('paula.reis');
        check('administrador destituído vira Corretor da mesma Regional', !ADMINISTRADORES.some(a => a.email === 'paula.reis') && corretorByEmail('paula.reis')?.regional === 'PR' && !$('#modal').classList.contains('active'));
        check('ex-administrador entra como Corretor e não mais como administrador', Permissoes.conferirAcesso({ perfil: 'corretor', regional: 'PR', email: 'paula.reis' }, CORRETORES_ATIVOS, ADMINISTRADORES).ok && !Permissoes.conferirAcesso({ perfil: 'admin_regional', regional: 'PR', email: 'paula.reis' }, CORRETORES_ATIVOS, ADMINISTRADORES).ok);
        demoteAdmin('ricardo.alves');
        check('Master não transforma a si mesmo em Corretor', ADMINISTRADORES.some(a => a.email === 'ricardo.alves'));
        switchView('relatorios');
        switchView('catalogo');
        check('Master lista cursos de todas as Regionais', ['SP', 'RJ', 'MG', 'PR', Permissoes.NACIONAL].every(d => visibleCourses().some(c => Permissoes.donoDoCurso(c) === d)));
        const folders = $$('#catalog-grid details.course-folder').map(d => d.dataset.owner);
        check('catálogo do Master em pastas, Nacional primeiro (D-02)', folders[0] === Permissoes.NACIONAL && ['SP', 'RJ', 'MG', 'PR'].every(r => folders.includes(r)), folders.join());
        check('Master tem botões nos cursos nacionais e das Regionais (D-02)', !!$('details[data-owner="SP"] [onclick^="editCourse"]') && !!$('details[data-owner="NACIONAL"] [onclick^="editCourse"]'));
        switchView('relatorios');
        check('relatório inclui reprovações da sessão', /Reprovado/.test($('#report-tbody').textContent));
        toggleReportFilter('results', 'reprovado', true);
        const onlyFail = $$('#report-tbody .badge').every(b => b.textContent.trim() === 'Reprovado');
        check('filtro Resultado=Reprovado', onlyFail && $$('#report-tbody tr').length >= 2);
        toggleReportFilter('regionals', 'RJ', true);
        check('filtro Regional=RJ', $$('#report-tbody tr').length === 1, String($$('#report-tbody tr').length));
        logout();
        check('ao sair da conta, os filtros do relatório são apagados', !STATE.report.regionals.length && !STATE.report.results.length && STATE.view === null && STATE.courseDraft === null);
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
        // RF-15: quem cria o curso escreve as perguntas de cada exercício
        Object.assign(STATE.courseDraft, { title: 'Inteligência Artificial', description: '  Como usar IA no dia a dia do corretor.  ', category: 'Vendas', lessons: [aula('Introdução'), { ...aula('Prompts'), questions: [] }], deadlineDays: 20, certText: 'Concluiu [nome_curso] em [dt_fim_curso]' });
        saveCourse();
        check('exercício sem pergunta é recusado', COURSES.length === n0 && STATE.courseDraft.tab === 'estrutura' && STATE.courseDraft.lessons[1].qOpen === true);
        draftAddQuestion(1);
        check('formulário mostra os campos da pergunta', !!$('#cd-l1-q0') && $$('input[name="cd-l1-q0-certa"]').length === 3 && !!$('#cd-description') && !!$('#cd-category'));
        draftQuestion(1, 0, 'O que é um prompt?'); draftOption(1, 0, 0, 'Um pedido'); draftOption(1, 0, 1, 'Uma resposta'); draftOption(1, 0, 2, 'Um pedido');
        saveCourse();
        check('pergunta sem alternativa certa marcada ou com alternativas repetidas é recusada', COURSES.length === n0);
        draftOption(1, 0, 2, 'Um contrato'); draftAnswer(1, 0, 0);
        draftAddOption(1, 0); draftOption(1, 0, 3, 'Um imposto'); draftRemoveOption(1, 0, 1);
        saveCourse();
        const novo = COURSES[COURSES.length - 1];
        check('curso criado pelo Master é nacional e entra no catálogo', COURSES.length === n0 + 1 && novo.title === 'Inteligência Artificial' && novo.deadlineDays === 20 && Permissoes.donoDoCurso(novo) === Permissoes.NACIONAL && STATE.view === 'catalogo');
        check('curso guarda descrição, categoria e as perguntas escritas', novo.description === 'Como usar IA no dia a dia do corretor.' && novo.category === 'Vendas' && novo.lessons[1].questions.length === 1 && novo.lessons[1].questions[0].options.join() === 'Um pedido,Um contrato,Um imposto' && novo.lessons[1].questions[0].answer === 0, JSON.stringify(novo.lessons[1].questions));
        check('o exercício da aula usa as perguntas escritas', quizFor(novo.id, 1)[0].q === 'O que é um prompt?' && quizFor(novo.id, 0).length === 1);
        switchView('criar-curso');
        Object.assign(STATE.courseDraft, { type: 'exclusivo', regional: 'MG', title: 'Turma X', lessons: [aula('A')], turmas: [{ ...turmaOk }] });
        saveCourse();
        const pedidoCriar = PEDIDOS[0];
        check('curso de Regional criado pelo Master vira pedido, não curso (D-02)', COURSES.length === n0 + 1 && pedidoCriar?.tipo === 'criar' && pedidoCriar.regional === 'MG' && pedidoCriar.status === 'pendente', JSON.stringify(pedidoCriar));
        check('Regional de MG é avisado do pedido', NOTIFS.admin_regional.some(n => n.regional === 'MG' && /Turma X/.test(n.msg)));

        // Master edita e encerra curso nacional; não mexe em curso de Regional
        editCourse('c9');
        check('Master abre a edição de curso nacional', STATE.view === 'criar-curso' && STATE.courseDraft.editingId === 'c9' && STATE.courseDraft.hasStudents, STATE.view);
        const c9Lessons = courseById('c9').lessons.map(le => le.id).join();
        draftRemoveLesson(0);
        STATE.courseDraft.title = 'Financiamento Imobiliário e Crédito (2027)';
        draftAddLesson(); Object.assign(STATE.courseDraft.lessons[STATE.courseDraft.lessons.length - 1], aula('Aula nova'));
        draftAddQuestion(0);
        check('curso com alunos: a quantidade de perguntas das aulas existentes não muda', STATE.courseDraft.lessons[0].questions.length === 3);
        STATE.courseDraft.lessons[0].questions[0].q = 'Enunciado corrigido?';
        saveCourse();
        check('curso com alunos: o texto da pergunta pode ser corrigido', courseById('c9').lessons[0].questions[0].q === 'Enunciado corrigido?');
        const c9After = courseById('c9').lessons.map(le => le.id);
        check('edição muda o nome, mantém as aulas com alunos e acrescenta aula', courseById('c9').title.endsWith('(2027)') && c9After.slice(0, -1).join() === c9Lessons && new Set(c9After).size === c9After.length, c9After.join());
        switchView('catalogo');
        // Master pede mudanças em cursos de SP; nada muda até o Regional responder
        editCourse('x1');
        check('Master abre a edição de curso de Regional como pedido', STATE.view === 'criar-curso' && STATE.courseDraft.editingId === 'x1' && /vira um <b>pedido<\/b>/.test($('#view-root').innerHTML), STATE.view);
        STATE.courseDraft.title = 'Avaliação Imobiliária e PTAM (nova versão)';
        saveCourse();
        check('edição pedida não muda o curso antes do aceite', courseById('x1').title === 'Avaliação Imobiliária e PTAM' && pendingRequest('x1')?.tipo === 'editar');
        toggleCourseClosed('x1');
        check('só um pedido pendente por curso', PEDIDOS.filter(p => p.courseId === 'x1').length === 1 && !courseById('x1').closed);
        toggleCourseClosed('x2');
        check('pedido de encerramento não encerra antes do aceite', pendingRequest('x2')?.tipo === 'encerrar' && !courseById('x2').closed);
        switchView('pedidos');
        check('Master acompanha os pedidos enviados', STATE.view === 'pedidos' && $$('#view-root [data-request]').length === 3 && !$('#view-root [onclick^="answerRequest"]'), String($$('#view-root [data-request]').length));
        deleteCourse('c9');
        check('curso com alunos não é excluído: a tela oferece encerrar', !!courseById('c9') && /não pode ser excluído/.test($('#modal-title').textContent), $('#modal-title').textContent);
        toggleCourseClosed('c9');
        check('Master encerra curso nacional', courseById('c9').closed === true);
        check('Master não responde os próprios pedidos', (answerRequest(PEDIDOS[0].id, true), PEDIDOS[0].status === 'pendente'));

        // Admin regional
        await loginAs('admin_regional', 'PR', 'marcos.lima');
        check('administrador adicionado pelo Master consegue entrar', STATE.loggedIn && STATE.profile === 'admin_regional' && currentUser().name === 'Marcos Lima');
        check('Admin Regional não abre a tela Usuários', (switchView('usuarios'), STATE.view !== 'usuarios') && $('.nav-link[data-view="usuarios"]').hidden, STATE.view);

        await loginAs('admin_regional', 'MG');
        check('home do Admin Regional é Relatórios', STATE.view === 'relatorios', STATE.view);

        // D-02: o Regional de MG só vê e só responde pedidos da sua Regional
        check('Regional de MG não recebe aviso de pedido de SP', !visibleNotifs().some(n => /nova versão|Vendas de Alto Padrão/.test(n.msg)) && visibleNotifs().some(n => /Turma X/.test(n.msg)));
        switchView('pedidos');
        check('Regional de MG vê só o pedido da sua Regional', visibleRequests().length === 1 && visibleRequests()[0].regional === 'MG' && $$('#view-root [data-request]').length === 1, String(visibleRequests().length));
        answerRequest(pendingRequest('x1').id, true);
        check('Regional de MG não aceita pedido de SP', courseById('x1').title === 'Avaliação Imobiliária e PTAM' && !!pendingRequest('x1'));
        const nCursos = COURSES.length;
        answerRequest(pedidoCriar.id, true);
        const criadoPorPedido = COURSES[COURSES.length - 1];
        check('Regional aceita o pedido de criação e o curso passa a existir', COURSES.length === nCursos + 1 && criadoPorPedido.title === 'Turma X' && criadoPorPedido.regional === 'MG' && pedidoCriar.status === 'aceito', JSON.stringify(pedidoCriar.status));
        check('Master é avisado do aceite', NOTIFS.admin_master.some(n => /aceito pela CRECI-MG/.test(n.title)));
        check('Admin Regional não vê Atividades dos cursos no menu', $('.nav-link[data-view="admin"]').hidden);
        switchView('admin');
        check('Admin Regional não acessa PTAM por URL/estado', STATE.view !== 'admin', STATE.view);
        switchView('relatorios');
        const regs = $$('#report-tbody td:nth-child(3)').map(td => td.textContent.trim());
        check('Admin Regional vê só a própria Regional', regs.length >= 2 && regs.every(r => r === 'CRECI-MG'), regs.join(','));
        check('Admin Regional não vê filtro de Regional', !$('[onclick*="regionals"]'));
        switchView('catalogo');
        check('Admin Regional lista só os cursos da sua Regional (D-01)', visibleCourses().length >= 2 && visibleCourses().every(c => Permissoes.donoDoCurso(c) === 'MG'), visibleCourses().map(c => c.id).join(','));

        // D-01: o Regional cria cursos da sua Regional
        switchView('criar-curso');
        check('Admin Regional acessa Criar curso', STATE.view === 'criar-curso' && !$('.nav-link[data-view="criar-curso"]').hidden, STATE.view);
        const n1 = COURSES.length;
        Object.assign(STATE.courseDraft, { type: 'exclusivo', title: 'Turma X', lessons: [aula('A')], requiresPtam: true });
        saveCourse();
        check('exclusivo sem datas é recusado na aba Inscrição', COURSES.length === n1 && STATE.courseDraft.tab === 'inscricao');
        STATE.courseDraft.turmas = [{ ...turmaOk }];
        draftTab('estrutura');
        check('Exclusivo tem a opção de exigir PTAM', !!$('#cd-ptam') && $('#cd-ptam').checked);
        saveCourse();
        const turmaX = COURSES[COURSES.length - 1];
        check('curso criado pelo Regional fica na Regional dele', COURSES.length === n1 + 1 && turmaX.regional === 'MG' && turmaX.turmas[0].seats === 20 && turmaX.turmas[0].name === 'Turma MG 2027.1', JSON.stringify(turmaX.turmas));
        check('curso Exclusivo criado com exigência de PTAM', turmaX.requiresPtam === true);

        // Editar: nova turma no curso; vagas nunca abaixo dos inscritos
        editCourse(turmaX.id);
        draftAddTurma();
        Object.assign(STATE.courseDraft.turmas[1], { ...turmaOk, classFrom: '2027-08-01', classTo: '2027-10-31' });
        saveCourse();
        check('turma nova já nasce sem alunos e sem prova agendada', turmaX.turmas.every(t => t.seatsTaken === 0 && t.exam === null) && reportRows().length > 0);
        check('Regional acrescenta turma ao curso', turmaX.turmas.map(t => t.id).join() === 't1,t2' && turmaX.turmas[1].name === 'Turma MG 2027.2', JSON.stringify(turmaX.turmas.map(t => t.name)));
        editCourse('x4');
        STATE.courseDraft.turmas[0].seats = 2;
        saveCourse();
        check('vagas não ficam abaixo dos inscritos', courseById('x4').turmas[0].seats === 35 && STATE.view === 'criar-curso');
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
        check('Regional cria curso Padrão da sua Regional', COURSES.length === n1 + 2 && descartavel.scope === 'MG', descartavel.scope);
        deleteCourse(descartavel.id); confirmDeleteCourse(descartavel.id);
        check('curso sem alunos é excluído', COURSES.length === n1 + 1 && !courseById(descartavel.id));
        deleteCourse('x4'); confirmDeleteCourse('x4');
        check('curso com alunos continua existindo', !!courseById('x4'));
        closeModal();
        switchView('criar-curso');
        Object.assign(STATE.courseDraft, { type: 'padrao', scope: 'Nacional', title: 'Curso Y', lessons: [aula('A')] });
        saveCourse();
        check('Admin Regional não cria curso nacional nem de outra Regional', COURSES.length === n1 + 1);

        // L-11 / L-16: a aula tem vídeo de verdade e, se quiser, PDF e texto de apoio
        // (formulário limpo: o rascunho recusado acima continuava marcado como curso nacional)
        STATE.courseDraft = COURSE_DRAFT_EMPTY();
        switchView('criar-curso');
        const fileInput = file => ({ files: [file], value: 'x' });
        STATE.courseDraft.title = 'Curso com conteúdo';
        draftTab('certificado');
        check('pré-visualização do certificado já aparece preenchida ao abrir a aba', /concluído o curso Curso com conteúdo, com início em \d{2}\/\d{2}\/\d{4} e término em \d{2}\/\d{2}\/\d{4}/.test($('#cd-cert-preview').textContent), $('#cd-cert-preview').textContent);
        draftTab('estrutura');
        STATE.courseDraft.lessons[0] = aula('Aula com vídeo');
        draftLessonFile(0, 'video', fileInput(new File(['x'], 'aula.avi', { type: 'video/x-msvideo' })));
        check('vídeo em formato não aceito é recusado', !STATE.courseDraft.lessons[0].video);
        draftLessonFile(0, 'video', fileInput(new File(['x'], 'aula1.mp4', { type: 'video/mp4' })));
        draftLessonFile(0, 'pdf', fileInput(new File(['%PDF-1.4'], 'apostila.pdf', { type: 'application/pdf' })));
        draftLessonText(0, true);
        draftLesson(0, 'text', '  Leia o capítulo 2.  ');
        const formHtml = $('#view-root').innerHTML;
        check('formulário mostra o vídeo, o PDF e o campo de texto', /aula1\.mp4/.test(formHtml) && /apostila\.pdf/.test(formHtml) && !!$('#cd-l0-text'));
        saveCourse();
        const comConteudo = COURSES[COURSES.length - 1];
        const aulaC = comConteudo.lessons[0];
        check('aula guarda vídeo, PDF e texto de apoio', aulaC.video?.name === 'aula1.mp4' && aulaC.pdf?.name === 'apostila.pdf' && aulaC.text === 'Leia o capítulo 2.', JSON.stringify(aulaC));
        openClassroom(comConteudo.id, true); openLesson(0);
        check('sala de aula mostra o vídeo e o material de apoio', !!$('#modal-body video.lesson-video') && /Leia o capítulo 2/.test($('#modal-body').textContent) && !!$('#modal-body a.file-pill'));
        closeModal();
        editCourse(comConteudo.id);
        check('edição traz o conteúdo da aula', STATE.courseDraft.lessons[0].video?.name === 'aula1.mp4' && STATE.courseDraft.lessons[0].text === 'Leia o capítulo 2.');
        draftLessonClear(0, 'pdf');
        saveCourse();
        check('PDF removido na edição; o vídeo continua', !comConteudo.lessons[0].pdf && comConteudo.lessons[0].video?.name === 'aula1.mp4');
        deleteCourse(comConteudo.id); confirmDeleteCourse(comConteudo.id);

        // D-03 / L-06: prova presencial com o Regional, só da sua Regional
        switchView('notas');
        check('Admin Regional acessa Prova presencial', STATE.view === 'notas', STATE.view);
        check('Regional de MG só vê turmas de MG', examTurmas().length >= 1 && examTurmas().every(x => x.course.regional === 'MG'), examTurmas().map(x => x.key).join());
        selectExamTurma('x4:t1');
        const x4t1 = courseById('x4').turmas[0];
        simulateXlsx();
        check('sem prova agendada não há importação de notas', !STATE.importPreview && !x4t1.exam);
        Object.assign($('#ex-date'), { value: '' }); $('#ex-time').value = '09:00'; $('#ex-place').value = 'Sede CRECI-MG';
        saveExamSchedule();
        check('agendamento sem data é recusado', !x4t1.exam);
        $('#ex-date').value = '2026-12-19';
        saveExamSchedule();
        check('Regional agenda a prova da turma', x4t1.exam?.date === '2026-12-19' && x4t1.exam.place === 'Sede CRECI-MG', JSON.stringify(x4t1.exam));
        simulateXlsx();
        check('planilha traz só os habilitados sem nota da turma', STATE.importPreview.rows.map(r => r.name).join() === 'Leandro Veiga,Patrícia Gomes' && STATE.importPreview.rows.every(r => r.regional === 'MG'), JSON.stringify(STATE.importPreview.rows));
        confirmImport();
        const leandro = linha('x4', x4t1, 'Leandro Veiga'), patricia = linha('x4', x4t1, 'Patrícia Gomes');
        check('importação aprova e reprova pela nota (60%)', leandro.grade === 85 && leandro.situacao === 'aprovado' && patricia.grade === 55 && patricia.situacao === 'reprovado', `${leandro.situacao},${patricia.situacao}`);
        check('aluno de turma aprovado recebe certificado, como qualquer corretor', CERTS.some(c => c.corretor === 'leandro.veiga' && c.courseId === 'x4' && c.name === 'Leandro Veiga'));
        check('quem não está habilitado continua em andamento na mesma lista', linha('x4', x4t1, 'Roberto Mendes').situacao === 'andamento');

        // D-04: o Regional envia o relatório ao Master (uma fotografia dos dados)
        switchView('relatorios');
        setReportText('q', 'ninguém com este nome');
        openSendReport();
        check('relatório vazio não é enviado', SENT_REPORTS.length === 0 && !$('#send-note'));
        setReportText('q', '');
        openSendReport();
        $('#send-note').value = 'Fechamento de novembro';
        confirmSendReport($('#send-note').value);
        const relMG = SENT_REPORTS[0];
        check('Regional envia o relatório da sua Regional', relMG?.regional === 'MG' && relMG.rows.length >= 3 && relMG.rows.every(r => r.regional === 'MG') && relMG.note === 'Fechamento de novembro', JSON.stringify(relMG && relMG.rows.map(r => r.name)));
        check('relatório leva a nota da prova presencial', relMG.rows.some(r => r.name === 'Leandro Veiga' && r.grade === 85 && r.result === 'aprovado'));
        check('Master é avisado do relatório', NOTIFS.admin_master.some(n => /Relatório recebido da CRECI-MG/.test(n.title)));
        switchView('notas'); selectExamTurma('x4:t1');
        correctGrade(patricia.id, 70, 'Revisão da prova');
        check('correção depois do envio não muda o relatório enviado', relMG.rows.find(r => r.name === 'Patrícia Gomes').grade === 55 && reportRows().find(r => r.name === 'Patrícia Gomes').grade === 70);
        check('nota que aprova sem PTAM aprovado: "Aguardando PTAM" na prova e no relatório', linha('x4', x4t1, 'Patrícia Gomes').situacao === 'aguardando-ptam' && reportRows().find(r => r.name === 'Patrícia Gomes').result === 'aguardando-ptam' && !CERTS.some(c => c.corretor === 'patricia.gomes'));

        // Regional de SP responde os pedidos de SP: recusa um (com motivo) e aceita outro
        await loginAs('admin_regional', 'SP', 'carla.dias');
        check('Regional de SP não vê o relatório enviado por MG', !SENT_REPORTS.some(r => canOn('relatorio.enviar', r.regional)));

        // Relatório do Regional: filtro por cursos da Regional ou cursos nacionais
        switchView('relatorios');
        const todasSP = reportFiltered().length;
        check('a tela separa os cursos da Regional dos cursos nacionais', /Cursos da CRECI-SP/.test($('#view-root').textContent) && /Cursos nacionais/.test($('#view-root').textContent));
        toggleReportFilter('origins', 'nacional', true);
        const nacSP = reportFiltered();
        check('Regional filtra só os cursos nacionais e vê neles só os corretores da sua Regional', nacSP.length > 0 && nacSP.every(r => courseOrigin(r.courseId) === 'nacional' && r.regional === 'SP'), JSON.stringify(nacSP.map(r => [r.courseId, r.regional])));
        toggleReportFilter('origins', 'nacional', false); toggleReportFilter('origins', 'regional', true);
        const regSP = reportFiltered();
        check('Regional filtra só os cursos da sua Regional', regSP.length > 0 && regSP.every(r => courseById(r.courseId).regional === 'SP') && regSP.length + nacSP.length === todasSP, `${regSP.length}+${nacSP.length} de ${todasSP}`);
        clearReportFilters();
        check('limpar filtros tira o tipo de curso', STATE.report.origins.length === 0 && reportFiltered().length === todasSP);
        check('Regional de SP vê os pedidos pendentes no menu', $('#nav-count-pedidos').textContent === '2' && !$('#nav-count-pedidos').hidden, $('#nav-count-pedidos').textContent);
        const pedidoEditar = pendingRequest('x1');
        answerRequest(pedidoEditar.id, false, '   ');
        check('recusa sem motivo não é aceita', pedidoEditar.status === 'pendente');
        openRejectRequest(pedidoEditar.id);
        $('#reject-reason').value = 'O nome do curso é definido pela Regional.';
        answerRequest(pedidoEditar.id, false, $('#reject-reason').value);
        check('Regional recusa com motivo e o curso não muda', pedidoEditar.status === 'recusado' && courseById('x1').title === 'Avaliação Imobiliária e PTAM' && pedidoEditar.reason.startsWith('O nome'));
        check('Master recebe o motivo da recusa', NOTIFS.admin_master.some(n => /recusado/.test(n.title) && /definido pela Regional/.test(n.msg)));
        answerRequest(pendingRequest('x2').id, true);
        check('Regional aceita o encerramento e o curso é encerrado', courseById('x2').closed === true && !pendingRequest('x2'));
        check('curso com pedido respondido aceita novo pedido', Regras.podeCriarPedido(PEDIDOS, 'x1').ok);

        // Prova presencial de ponta a ponta com o Monteiro Lobato (inscrito na Turma SP 2027.1)
        switchView('notas');
        selectExamTurma('x1:t2');
        const x1t1 = courseById('x1').turmas[0], x1t2 = courseById('x1').turmas[1];
        const mlT2 = linha('x1', x1t2, 'Monteiro Lobato').id;
        const nota = () => (matriculaById(mlT2).exam || {}).score ?? null;
        launchGrade(mlT2, 80);
        check('nota não é lançada sem prova agendada', nota() == null);
        $('#ex-date').value = '2026-12-01'; $('#ex-time').value = '09:00'; $('#ex-place').value = 'Sede CRECI-SP, Rua Pamplona, 1200';
        saveExamSchedule();
        check('prova antes do início da turma é recusada', !x1t2.exam);
        $('#ex-date').value = '2027-05-10';
        saveExamSchedule();
        check('corretor da turma é avisado do agendamento', !!x1t2.exam && NOTIFS.corretor.some(n => n.title === 'Prova presencial agendada' && /10\/05\/2027/.test(n.msg)), JSON.stringify(x1t2.exam));
        launchGrade(mlT2, 80);
        check('aluno que não concluiu as aulas on-line não recebe nota', nota() == null);
        courseById('x1').lessons.forEach(le => { if (le.type !== 'presencial') matriculaById(mlT2).lessons[le.id] = { done: true, score: 100, correct: 3, doneDay: SIM.day }; });
        check('concluídas as aulas on-line, o aluno fica habilitado (L-19)', linha('x1', x1t2, 'Monteiro Lobato').situacao === 'habilitado');
        launchGrade(mlT2, 40);
        check('nota abaixo de 60% reprova na hora', !ativa('x1') && falhas()[0].turmaId === 't2' && falhas()[0].motivo === 'prova-presencial');
        correctGrade(mlT2, 75, '  ');
        check('correção sem motivo é recusada', !ativa('x1'));
        correctGrade(mlT2, 75, 'Erro de digitação');
        const exame = matriculaById(mlT2).exam;
        check('correção para 75% refaz o resultado (aguarda o PTAM)', ativa('x1')?.id === mlT2 && exame.score === 75 && exame.log.length === 2 && exame.log[1].reason === 'Erro de digitação' && linha('x1', x1t2, 'Monteiro Lobato').situacao === 'aguardando-ptam', JSON.stringify(exame));
        check('a turma em que o aluno já tinha reprovado não pode mais ser alterada', (selectExamTurma('x1:t1'), !gradeEditable(linha('x1', x1t1, 'Monteiro Lobato').m)));
        simulateXlsx();
        check('planilha da Turma SP 2026.2 traz só a aluna habilitada sem nota', STATE.importPreview.rows.map(r => r.name).join() === 'Júlia Andrade', JSON.stringify(STATE.importPreview.rows.map(r => r.name)));
        confirmImport();
        const julia = () => linha('x1', x1t1, 'Júlia Andrade'), igor = () => linha('x1', x1t1, 'Igor Fontana');
        check('nota importada aprova a aluna (PTAM já aprovado) e emite o certificado', julia().grade === 85 && julia().situacao === 'aprovado' && CERTS.some(c => c.corretor === 'julia.andrade'));
        correctGrade(julia().id, 40, 'Revisão');
        check('aprovado (certificado emitido) não cai abaixo de 60% na correção', julia().grade === 85);
        correctGrade(igor().id, 65, 'Revisão da prova');
        check('correção de reprovado para 65% aprova e fica registrada', igor().grade === 65 && igor().situacao === 'aprovado' && igor().log.length === 2 && igor().log[1].by === 'Carla Dias');
        check('reprovado que volta a ser aprovado continua com o PTAM dele', ptamOf(igor().m)?.status === 'completed');

        // L-25: falta na prova presencial (Carlos Eduardo, Turma SP 2026.2, prova em 28/11)
        const carlos = () => linha('x1', x1t1, 'Carlos Eduardo');
        registerAbsence(carlos().id, 'reprovar');
        check('quem não concluiu as aulas on-line não é marcado como ausente', carlos().m.status === 'andamento' && !carlos().m.ausencia);
        courseById('x1').lessons.forEach(le => { if (le.type !== 'presencial') carlos().m.lessons[le.id] = { done: true, score: 100, correct: 3, doneDay: SIM.day }; });
        refresh();
        check('habilitado sem nota tem os botões Lançar e Ausente', /Lançar/.test($(`tr[data-row="${carlos().id}"]`).textContent) && /Ausente/.test($(`tr[data-row="${carlos().id}"]`).textContent));
        openAbsence(carlos().id);
        check('janela de ausência oferece as duas opções', $$('input[name="abs-opcao"]').length === 2 && $('#abs-fields').hidden);
        registerAbsence(carlos().id, 'remarcar', { reason: ' ', date: '2026-12-01', time: '09:00', place: 'Sede CRECI-SP' });
        check('remarcar sem justificativa é recusado', carlos().m.status === 'andamento' && !carlos().m.ausencia && !$('#abs-error').hidden);
        registerAbsence(carlos().id, 'reprovar');
        check('falta sem justificativa reprova na turma e avisa o corretor', isAbsent(carlos().m) && carlos().situacao === 'reprovado' && NOTIFS.corretor.some(n => n.to === 'carlos.eduardo' && /ausência na prova presencial/.test(n.msg) && /outra turma/.test(n.msg)), JSON.stringify(carlos().m.ausencia));
        check('ausente não recebe nota', (launchGrade(carlos().id, 80), carlos().grade == null));
        registerAbsence(carlos().id, 'remarcar', { reason: 'Atestado médico', date: '2026-12-01', time: '10:00', place: 'Sede CRECI-SP' });
        check('falta justificada depois: a matrícula volta e a prova é remarcada só para o aluno', carlos().situacao === 'habilitado' && provaRemarcada(carlos().m)?.date === '2026-12-01' && x1t1.exam.date === '2026-11-28' && NOTIFS.corretor.some(n => n.to === 'carlos.eduardo' && n.title === 'Prova presencial remarcada' && /01\/12\/2026/.test(n.msg)), JSON.stringify(carlos().m.ausencia));
        registerAbsence(carlos().id, 'remarcar', { reason: 'Outro atestado', date: '2026-12-05', time: '10:00', place: 'Sede CRECI-SP' });
        check('a prova só é remarcada uma vez por falta', provaRemarcada(carlos().m).date === '2026-12-01' && carlos().m.ausencia.remarcacoes === 1);
        launchGrade(carlos().id, 70);
        check('nota da prova remarcada vale como as outras, e o registro da falta fica guardado', carlos().grade === 70 && carlos().m.ausencia.log.length === 2 && carlos().m.ausencia.log.every(e => e.by === 'Carla Dias'));

        // D-04: o Master lê o relatório recebido
        await loginAs('admin_master');
        switchView('relatorios'); setReportTab('recebidos');
        check('Master vê o relatório recebido de MG como novo', !relMG.readAt && $$('#sent-reports tr').length === 1 && /novo/.test($('#sent-reports').textContent));
        openSentReport(relMG.id);
        check('Master abre o relatório e ele fica lido', !!relMG.readAt && $$('#sent-report-rows tr').length === relMG.rows.length);
        closeModal();
        check('Master não envia relatório', !can('relatorio.enviar') && (openSendReport(), !$('#send-note')));

        // Matrículas por corretor: cada um vê só os seus cursos, certificados e avisos
        await loginAs('corretor', 'RJ', 'ana.costa');
        switchView('meus-cursos');
        check('outro corretor vê só as próprias matrículas', isEnrolled('x3') && !isEnrolled('x1') && !isCompleted('c1') && !/Matemática Financeira/.test($('#view-root').textContent) && /Avaliação Imobiliária/.test($('#view-root').textContent));
        check('outro corretor vê só os próprios certificados, com o nome dele', myCertificates().length === 1 && myCertificates()[0].name === 'Ana Beatriz Costa' && myCertificates()[0].code === '8812-C04A');
        openCertificate(CERTS.find(c => c.corretor === ML).id);
        check('corretor não abre certificado de outro corretor', !$('#modal').classList.contains('active'));
        openCertificate(myCertificates()[0].id);
        check('certificado sai com início e término preenchidos', /com início em \d{2}\/\d{2}\/\d{4} e término em \d{2}\/\d{2}\/\d{4}/.test($('#modal-body').textContent) && /Ana Beatriz Costa/.test($('#modal-body').textContent), $('#modal-body').textContent.slice(0, 200));
        closeModal();
        check('avisos de um corretor não aparecem para outro', visibleNotifs().every(n => n.to === 'ana.costa') && NOTIFS.corretor.some(n => n.to === ML));
        check('corretor do RJ não vê curso Exclusivo de SP', !visibleCourses().some(c => c.id === 'x1'));

        // PTAM ligado à matrícula: o Monteiro envia, o Master aprova e o certificado sai (a nota 75% já aprovava)
        await loginAs('corretor');
        check('corretor aguardando PTAM continua inscrito e sem certificado', isEnrolled('x1') && !CERTS.some(c => c.corretor === ML && c.courseId === 'x1'));
        handlePtamFile({ files: [new File(['%PDF-1.4'], 'ptam_monteiro.pdf', { type: 'application/pdf' })], value: 'x' }, 'x1');
        const ptamML = studentPtam('x1');
        check('PTAM enviado fica ligado à matrícula do corretor', ptamML?.matriculaId === mlT2 && ptamML.status === 'analyzing' && ptamML.corretor === 'Monteiro Lobato');
        await loginAs('admin_master');
        switchView('admin');
        openPtamReview(ptamML.id);
        check('Master vê o histórico do PTAM ao avaliar', /Enviou ptam_monteiro\.pdf/.test($('#modal-body').textContent));
        setPtamStatus(ptamML.id, 'resubmit');
        check('Reapresentar sem comentário é recusado', ptamML.status === 'analyzing' && !$('#ptam-note-error').hidden);
        setPtamStatus(ptamML.id, 'completed');
        check('PTAM aprovado pelo Master libera o certificado de quem já tinha nota', matriculaById(mlT2).status === 'aprovado' && CERTS.some(c => c.corretor === ML && c.courseId === 'x1'));
        check('a análise do PTAM fica registrada (quem e quando)', ptamML.history.length === 2 && ptamML.history[1].by === 'Ricardo Alves' && /Concluído/.test(ptamML.history[1].text), JSON.stringify(ptamML.history));

        check('PTAM aprovado com certificado emitido não reabre a análise', !podeReabrirPtam(ptamML).ok);

        // PTAM rejeitado encerra a matrícula (antes o aluno ficava parado, sem saída)
        const mJoao = () => MATRICULAS.find(m => m.corretor === 'joao.silva' && m.courseId === 'x1');
        openPtamReview('p1');
        $('#ptam-note').value = 'Laudo sem ART.';
        setPtamStatus('p1', 'rejected');
        check('PTAM rejeitado reprova a matrícula do corretor', mJoao().status === 'reprovado' && mJoao().motivo === 'ptam-rejeitado', JSON.stringify(mJoao()));
        check('o corretor é avisado do motivo e do próximo passo', NOTIFS.corretor.some(n => n.to === 'joao.silva' && /trabalho do curso foi rejeitado/.test(n.msg) && /outra turma/.test(n.msg)));
        openPtamReview('p1');
        setPtamStatus('p1', 'analyzing');
        check('reabrir a análise do PTAM rejeitado devolve a matrícula', mJoao().status === 'andamento' && PTAM_QUEUE.find(p => p.id === 'p1').status === 'analyzing');
        check('exemplo: a Fernanda, com PTAM rejeitado, aparece como reprovada', MATRICULAS.find(m => m.corretor === 'fernanda.lima' && m.courseId === 'x1').status === 'reprovado');

        // Dados guardados no navegador: voltam depois de recarregar a página
        salvarDados();
        const nMat = MATRICULAS.length, diaSalvo = SIM.day, nPed = PEDIDOS.length;
        MATRICULAS.push({ id: 'temp', corretor: ML, courseId: 'c1', lessons: {}, status: 'andamento' });
        SIM.day += 5; PEDIDOS.length = 0;
        check('dados guardados voltam ao recarregar (matrículas, dia simulado, pedidos)', carregarDados() && MATRICULAS.length === nMat && SIM.day === diaSalvo && PEDIDOS.length === nPed && !matriculaById('temp'));
        check('a sessão de quem entrou fica guardada na aba', lerSessao()?.profile === 'admin_master' && lerSessao()?.view === STATE.view);
        localStorage.setItem(DADOS_CHAVE, JSON.stringify({ versao: 'antiga', listas: {}, objetos: {} }));
        check('dados de uma versão antiga do protótipo são descartados', !carregarDados() && !localStorage.getItem(DADOS_CHAVE) && MATRICULAS.length === nMat);
        salvarDados();

        /* ===== Ideias de outras plataformas (03/12/2026) ===== */
        await loginAs('corretor');

        // Comemoração da aprovação: o Monteiro foi aprovado em x1 pelo Master enquanto estava fora
        check('aprovado enquanto estava fora vê a comemoração ao entrar', $('#modal').classList.contains('active') && !!$('#celebra') && /Parabéns, Monteiro/.test($('#modal-body').textContent) && /Avaliação Imobiliária/.test($('#modal-body').textContent) && !matriculaAprovada('x1').celebrar, $('#modal-body').textContent.slice(0, 120));
        check('a comemoração oferece o certificado e a avaliação do curso', !!$('#celebra-cert') && /Avaliar o curso/.test($('#modal-footer').textContent) && $$('#celebra .celebra-confete i').length > 20);
        $('#celebra-cert').click();
        check('o atalho leva a Meus Certificados e abre o certificado do curso', STATE.view === 'certificados' && /CERTIFICADO DE CONCLUSÃO/.test($('#modal-body').textContent) && /Avaliação Imobiliária/.test($('#modal-body').textContent));
        closeModal();
        check('a comemoração aparece uma vez só', (switchView('meus-cursos'), !$('#modal').classList.contains('active')));

        // Aula 1 de Matemática Financeira: vídeo de verdade, PDF de apoio, legendas e exercício sobre porcentagem e fluxo de caixa
        openClassroom('c1', true); openLesson(0);
        check('curso concluído: a consulta mostra o exercício com as respostas certas, sem aceitar resposta', $$('#answer-key .quiz-q').length === quizFor('c1', 0).length && $$('#answer-key .quiz-opt.correct').length === quizFor('c1', 0).length && !$('#answer-key input') && /Sua nota neste exercício: 100%/.test($('#modal-body').textContent), $('#answer-key')?.textContent.slice(0, 120));
        const aula1 = courseById('c1').lessons[0];
        check('Aula 1 toca o vídeo da pasta midia', $('#lesson-video')?.getAttribute('src') === 'midia/aula1-introducao-a-matematica-financeira.mp4' && !$('#mock-player'), $('#lesson-video')?.getAttribute('src'));
        check('transcrição da Aula 1 com os 37 trechos do vídeo', $$('.transcript-cue').length === 37 && /fluxo de caixa/.test($('.transcript').textContent));
        check('PDF de apoio da Aula 1 abre a partir da pasta midia', !!$('a.file-pill[href="midia/aula1-introducao-a-matematica-financeira.pdf"]'));
        check('Aula 1 tem exercício com 3 perguntas', aula1.quiz && aula1.questions.length === 3 && /comissão/.test(aula1.questions[0].q), JSON.stringify(aula1.questions.map(q => q.q)));
        closeModal();

        // Aula 2 de Matemática Financeira: vídeo de verdade, PDF de apoio, legendas e perguntas sobre juros (arquivos em prototipo/midia)
        openClassroom('c1', true); openLesson(1);
        const aula2 = courseById('c1').lessons[1];
        check('Aula 2 toca o vídeo da pasta midia', $('#lesson-video')?.getAttribute('src') === 'midia/aula2-juros-simples-e-compostos.mp4' && !$('#mock-player'), $('#lesson-video')?.getAttribute('src'));
        check('vídeo da Aula 2 tem a faixa de legendas em português', $('#lesson-video track')?.getAttribute('kind') === 'subtitles' && /^blob:/.test($('#lesson-video track')?.getAttribute('src') || ''));
        check('Aula 2 mostra onde o corretor parou (01:02)', /Você parou em\s*01:02/.test($('#resume-note')?.textContent || ''), $('#resume-note')?.textContent);
        check('transcrição da Aula 2 com os 41 trechos do vídeo', $$('.transcript-cue').length === 41 && /juros sobre juros/.test($('.transcript').textContent));
        check('PDF de apoio da Aula 2 abre a partir da pasta midia', !!$('a.file-pill[href="midia/aula2-juros-simples-e-compostos.pdf"]'));
        check('exercício da Aula 2 pergunta sobre juros', aula2.questions.length === 3 && aula2.questions.every(q => /juros/i.test(q.q)), JSON.stringify(aula2.questions.map(q => q.q)));
        videoProgress({ currentTime: 91.4 });
        check('assistir guarda a posição e destaca o trecho da transcrição', VIDEO_POS[videoPosKey('c1', 'l2')] === 91 && /6 meses/.test($('.transcript-cue.current')?.textContent || ''), $('.transcript-cue.current')?.textContent);
        restartVideo();
        check('"Começar do início" no vídeo de verdade zera a posição', VIDEO_POS[videoPosKey('c1', 'l2')] === 0 && !$('#resume-note'));
        closeModal();
        check('a posição do vídeo é de cada pessoa', videoPosKey('c1', 'l2') === 'monteiro.lobato|c1|l2' && VIDEO_POS['ana.costa|c1|l2'] === undefined);

        // Vídeo simulado (aula sem vídeo enviado): toca, continua de onde parou e mostra legendas.
        // Todas as aulas dos cursos nacionais têm vídeo de verdade: o da Aula 3 de Matemática Financeira é tirado só durante este teste.
        const aula3 = courseById('c1').lessons[2], aula3Real = { video: aula3.video, duration: aula3.duration, captions: aula3.captions };
        delete aula3.video; aula3.duration = '35min';
        courseById('c1').lessons[2].captions = { name: 'teste.vtt', cues: [{ ini: 0, fim: 300, texto: 'Conhecendo a HP12C' }, { ini: 300, fim: 600, texto: 'A tecla CHS troca o sinal' }, { ini: 600, fim: 2100, texto: 'A tecla FV calcula o valor futuro' }] };
        VIDEO_POS[videoPosKey('c1', 'l3')] = 720;
        openClassroom('c1', true); openLesson(2);
        check('aula mostra onde o corretor parou o vídeo (12:00)', /Você parou em\s*12:00/.test($('#resume-note')?.textContent || '') && $('#mock-time').textContent === '12:00', $('#resume-note')?.textContent);
        check('legenda da fala daquele momento aparece sobre o vídeo', /tecla FV/.test($('#mock-caption').textContent) && !$('#mock-caption').hidden, $('#mock-caption').textContent);
        check('transcrição da aula com todos os trechos', $$('.transcript-cue').length === 3);
        seekVideo(360);
        check('clicar num trecho da transcrição leva o vídeo até ele', $('#mock-time').textContent === '06:00' && VIDEO_POS[videoPosKey('c1', 'l3')] === 360 && /CHS/.test($('#mock-caption').textContent), $('#mock-caption').textContent);
        mockToggleCc();
        check('botão CC esconde a legenda', $('#mock-caption').hidden);
        mockToggleCc();
        mockTogglePlay();
        await sleep(700);
        mockTogglePlay();
        const posTocada = VIDEO_POS[videoPosKey('c1', 'l3')];
        check('vídeo simulado toca e a posição fica guardada', posTocada > 360 && !STATE.classroom.mock.playing, String(posTocada));
        backToLessons(); openLesson(2);
        check('ao voltar à aula, continua de onde parou', $('#mock-time').textContent === Regras.formatarTempo(posTocada) && !!$('#resume-note'));
        restartVideo();
        check('"Começar do início" zera a posição', VIDEO_POS[videoPosKey('c1', 'l3')] === 0 && !$('#resume-note') && $('#mock-time').textContent === '00:00');
        closeModal();
        Object.assign(aula3, aula3Real);
        delete VIDEO_POS[videoPosKey('c1', 'l3')];

        // Avaliação do curso pelo aluno
        switchView('meus-cursos');
        check('curso concluído sem avaliação mostra o botão Avaliar', $$('#view-root [onclick="openRating(\'c3\')"]').length === 1);
        openRating('c3');
        saveRating();
        check('avaliação sem estrelas é recusada', !matriculaAprovada('c3').rating && $('#modal').classList.contains('active'));
        setRatingStars(4);
        $('#rating-comment').value = 'Aprendi a usar a luz natural nas fotos.';
        saveRating();
        check('avaliação fica guardada na matrícula aprovada', matriculaAprovada('c3').rating?.stars === 4 && /luz natural/.test(matriculaAprovada('c3').rating.comment), JSON.stringify(matriculaAprovada('c3').rating));
        check('Meus Cursos mostra as estrelas dadas', /★★★★☆/.test($('#view-root').textContent));

        // Certificado no LinkedIn
        switchView('certificados');
        check('cada certificado tem o botão do LinkedIn', $$('#view-root a[href*="linkedin.com/profile/add"]').length === myCertificates().length);
        const certC3 = myCertificates().find(c => c.courseId === 'c3');
        openCertificate(certC3.id);
        const lk = new URL($('#modal-footer a[href*="linkedin"]').href);
        check('LinkedIn abre com curso, CRECI e código preenchidos', lk.searchParams.get('name') === certC3.courseTitle && lk.searchParams.get('organizationName') === 'CRECI-SP' && lk.searchParams.get('certId') === certC3.code, lk.href);
        closeModal();

        // Prova presencial na agenda (aluno da Turma SP 2026.2, prova agendada e sem nota)
        await loginAs('corretor', 'SP', 'marcos.pereira');
        switchView('meus-cursos');
        check('aviso da prova oferece "Adicionar à agenda"', $$('#view-root [onclick="openExamCalendar(\'x1\')"]').length === 1);
        openExamCalendar('x1');
        const gLink = new URL($('#modal-body a[href*="calendar.google.com"]').href);
        check('Google Agenda recebe data, horário (3 h de prova) e local', gLink.searchParams.get('dates') === '20261128T090000/20261128T120000' && /Rua Pamplona/.test(gLink.searchParams.get('location')), gLink.href);
        check('Outlook e arquivo .ics também são oferecidos', !!$('#modal-body a[href*="outlook.office.com"]') && /\.ics/.test($('#modal-body').textContent));
        check('arquivo .ics da prova traz o lembrete de um dia antes', /TRIGGER:-P1D/.test(Regras.gerarIcs(examEvent(courseById('x1')))));
        closeModal();

        // Avise-me quando abrir turma (Perícia Judicial, CRECI-PR: inscrições encerradas)
        await loginAs('corretor', 'PR', 'fabiana.rocha');
        switchView('catalogo');
        check('curso sem turma aberta oferece "Avise-me"', /joinWaitlist\('x5'\)/.test($('#catalog-grid').innerHTML));
        joinWaitlist('x5');
        check('corretor entra na lista de espera', !!waitlistEntry('x5') && /leaveWaitlist\('x5'\)/.test($('#catalog-grid').innerHTML));
        joinWaitlist('x5');
        check('não entra duas vezes na mesma lista', LISTA_ESPERA.filter(e => e.courseId === 'x5').length === 1);
        await loginAs('admin_regional', 'PR', 'eliane.kowalski');
        switchView('catalogo');
        check('Regional vê quantos esperam turma no cartão do curso', /1 esperando turma/.test($('#catalog-grid').textContent));
        editCourse('x5');
        draftTab('inscricao');
        check('ao editar, o Regional é lembrado de quem pediu aviso', /pediram aviso quando abrir uma turma/.test($('#view-root').textContent));
        STATE.courseDraft.turmas.push({ name: '', seats: 25, seatsTaken: 0, enrollFrom: dia(-1), enrollTo: dia(30), classFrom: dia(31), classTo: dia(90), closed: false, exam: null });
        saveCourse();
        check('turma nova com inscrição aberta avisa quem pediu e o tira da lista', !waitlistEntry('x5', 'fabiana.rocha') && NOTIFS.corretor.some(n => n.to === 'fabiana.rocha' && n.title === 'Inscrições abertas' && /Perícia Judicial/.test(n.msg)), JSON.stringify(courseById('x5').turmas.map(t => [t.name, t.enrollFrom, t.enrollTo])));
        check('lista de espera de curso encerrado continua esperando', waitlistCount('x2') === 3 && courseById('x2').closed);

        // Legenda enviada por quem cria o curso
        STATE.courseDraft = COURSE_DRAFT_EMPTY();
        switchView('criar-curso');
        draftLessonCaptions(0, { files: [new File(['WEBVTT\n\n00:00.000 --> 00:02.000\nBoas-vindas\n\n00:02.000 --> 00:05.000\nVamos começar'], 'aula1.vtt', { type: 'text/vtt' })], value: 'x' });
        await sleep(150);
        check('legenda .vtt enviada vira falas da aula', STATE.courseDraft.lessons[0].captions?.cues.length === 2 && /aula1\.vtt/.test($('#view-root').textContent), JSON.stringify(STATE.courseDraft.lessons[0].captions));
        draftLessonCaptions(0, { files: [new File(['texto qualquer'], 'errada.srt', { type: '' })], value: 'x' });
        await sleep(150);
        check('arquivo de legenda sem tempos é recusado', STATE.courseDraft.lessons[0].captions?.name === 'aula1.vtt');

        // Relatório: avaliações sem o nome do aluno
        await loginAs('admin_master');
        switchView('relatorios'); setReportTab('nacionais');
        const painel = $('#ratings-panel')?.textContent || '';
        check('relatório mostra a nota média e os comentários do curso', /Fotografia de Imóveis/.test(painel) && /luz natural/.test(painel) && /Direito Imobiliário/.test(painel), painel.slice(0, 200));
        check('comentários aparecem sem o nome de quem avaliou', !/Monteiro|Beatriz|João/.test(painel));
        check('catálogo do Master mostra a nota média do curso', (switchView('catalogo'), /4,5 \(2\)/.test($('#catalog-grid').textContent)), $('#catalog-grid').textContent.match(/\d,\d \(\d+\)/g)?.join(' '));
        STATE.courseDraft = COURSE_DRAFT_EMPTY();

        // L-27 (M5): pedidos dos corretores. Cadastro vai para o Master; curso vai para a Regional.
        check('administrador não tem "Meus Pedidos" no menu', $('.nav-link[data-view="meus-pedidos"]').hidden && (switchView('meus-pedidos'), STATE.view !== 'meus-pedidos'));
        await loginAs('corretor');
        switchView('meus-pedidos');
        check('corretor abre Meus Pedidos e vê só os próprios pedidos', STATE.view === 'meus-pedidos' && !$('.nav-link[data-view="meus-pedidos"]').hidden && mySolics().length >= 1 && mySolics().every(s => s.corretor === ML) && $$('#view-root [data-solic]').length === mySolics().length, String(mySolics().length));
        openNewSolic();
        check('mudar de Regional: o formulário avisa que quem responde é o Master', /Administrador Master/.test($('#sol-quem').textContent) && !$('#sol-f-regional').hidden && $('#sol-f-curso').hidden && $('#sol-f-email').hidden, $('#sol-quem').textContent);
        submitSolic();
        check('pedido sem Regional e sem motivo não é enviado', !$('#sol-error').hidden && /nova Regional/.test($('#sol-error').textContent) && /motivo/.test($('#sol-error').textContent), $('#sol-error').textContent);
        $('#sol-regional').value = 'RJ'; $('#sol-texto').value = 'Mudei para o Rio de Janeiro.';
        submitSolic();
        const solReg = SOLICITACOES[0];
        check('pedido de mudança de Regional fica pendente, com destino Master', solReg.corretor === ML && solReg.tipo === 'regional' && solReg.destino === 'master' && solReg.status === 'pendente' && solReg.novaRegional === 'RJ' && NOTIFS.admin_master[0].title === 'Pedido de corretor', JSON.stringify(solReg));
        openNewSolic(); $('#sol-tipo').value = 'remarcar'; toggleSolicFields();
        check('remarcar prova: quem responde é a Regional, e o formulário pede o curso', /Administrador Regional/.test($('#sol-quem').textContent) && !$('#sol-f-curso').hidden && $('#sol-f-regional').hidden, $('#sol-quem').textContent);
        const cursoProva = solicCourses()[0];
        $('#sol-curso').value = cursoProva.id; $('#sol-texto').value = 'Estarei em viagem na data da prova.';
        submitSolic();
        const solProva = SOLICITACOES[0];
        check('pedido de curso vai para a Regional do curso', solProva.tipo === 'remarcar' && solProva.destino === 'regional' && solProva.regional === cursoProva.regional && solProva.courseId === cursoProva.id && NOTIFS.admin_regional[0].regional === cursoProva.regional, JSON.stringify(solProva));
        openNewSolic(); $('#sol-tipo').value = 'remarcar'; toggleSolicFields();
        $('#sol-curso').value = cursoProva.id; $('#sol-texto').value = 'Pedindo de novo.';
        submitSolic();
        check('não aceita dois pedidos iguais pendentes', SOLICITACOES.filter(s => s.corretor === ML && s.tipo === 'remarcar' && s.status === 'pendente').length === 1 && /pedido igual/.test($('#sol-error').textContent), $('#sol-error').textContent);
        closeModal();

        await loginAs('admin_regional', 'SP', 'carla.dias');
        check('Regional vê no menu que há pedido de corretor pendente', Number($('#nav-count-pedidos').textContent) >= 1 && !$('#nav-count-pedidos').hidden, $('#nav-count-pedidos').textContent);
        switchView('pedidos');
        check('a tela Pedidos abre na aba de cursos e tem a aba "De corretores"', STATE.pedidosTab === 'cursos' && /De corretores \(\d+\)/.test($('#tab-solic').textContent) && !$('#view-root [data-solic]'), $('#tab-solic')?.textContent);
        setPedidosTab('corretores');
        check('Regional vê os pedidos de curso da sua Regional, e não os de cadastro', visibleSolics().includes(solProva) && !visibleSolics().includes(solReg) && visibleSolics().every(s => s.destino === 'regional' && s.regional === STATE.regional) && $$('#view-root [data-solic]').length === visibleSolics().length, String(visibleSolics().length));
        check('Regional não responde pedido de cadastro', (answerSolic(solReg.id, true, ''), solReg.status === 'pendente'));
        check('recusar pedido de corretor exige motivo', (answerSolic(solProva.id, false, ''), solProva.status === 'pendente'));
        openAnswerSolic(solProva.id, true);
        $('#sol-resposta').value = 'Prova remarcada na tela Prova presencial.';
        answerSolic(solProva.id, true, $('#sol-resposta').value);
        check('Regional atende o pedido e o corretor é avisado', solProva.status === 'aceito' && solProva.answeredBy === currentUser().name && NOTIFS.corretor[0].to === ML && /Pedido atendido/.test(NOTIFS.corretor[0].title) && /Prova remarcada/.test(NOTIFS.corretor[0].msg), JSON.stringify(NOTIFS.corretor[0]));

        await loginAs('admin_master');
        switchView('pedidos'); setPedidosTab('corretores');
        check('Master vê só os pedidos de cadastro', visibleSolics().includes(solReg) && !visibleSolics().includes(solProva) && visibleSolics().every(s => s.destino === 'master') && $$('#view-root [data-solic]').length === visibleSolics().length, String(visibleSolics().length));
        answerSolic(solReg.id, true, 'Cadastro atualizado.');
        check('Master atende a mudança de Regional e o cadastro do corretor muda', solReg.status === 'aceito' && corretorByEmail(ML).regional === 'RJ' && /CRECI-RJ/.test(NOTIFS.corretor[0].msg), JSON.stringify(corretorByEmail(ML)));
        const acesso = regional => Permissoes.conferirAcesso({ perfil: 'corretor', regional, email: ML }, CORRETORES_ATIVOS, ADMINISTRADORES).ok;
        check('depois da mudança, o corretor entra pela nova Regional e não pela antiga', acesso('RJ') === true && acesso('SP') === false);
        corretorByEmail(ML).regional = 'SP'; // o resto do cenário usa o Monteiro em SP

        // foco preso no modal
        await loginAs('corretor');
        check('corretor de SP não vê o curso criado pela Regional MG', !visibleCourses().some(c => c.id === turmaX.id) && visibleCourses().some(c => c.title === 'Inteligência Artificial'));
        check('curso encerrado some do catálogo do corretor', !visibleCourses().some(c => c.id === 'c9') && (enrollCourse('c9'), !termsOpen()));
        openProfile();
        const box = $('#modal-box');
        const fs = $$('button:not([disabled]), input:not([disabled]), select, textarea', box).filter(e => e.offsetParent);
        fs[fs.length - 1].focus();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
        check('Tab no último elemento volta ao primeiro (modal)', box.contains(document.activeElement) && document.activeElement === fs[0], document.activeElement.outerHTML.slice(0, 60));
    } catch (e) {
        out.push('ERRO NO CENÁRIO: ' + e.stack);
    }
    out.push(errors.length ? 'ERROS JS: ' + errors.join(' | ') : 'sem erros de JS');
    const pre = document.createElement('pre'); pre.id = 'smoke-out'; pre.textContent = out.join('\n');
    document.body.appendChild(pre);
})();
