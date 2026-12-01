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

        // RN-04
        check('aula 2 do c1 liberada (aula 1 concluída)', lessonState(courseById('c1'), 1).key === 'available');
        check('aula 3 travada até concluir a 2', lessonState(courseById('c1'), 2).reason === 'Conclua a aula anterior', lessonState(courseById('c1'), 2).reason);

        // L-01: a próxima aula abre logo após o exercício
        doLesson('c1', 1, false);
        let enr = PROGRESS.enrollments.c1;
        check('exercício guarda a tentativa e o dia', enr.lessons.l2.attempts.length === 1 && enr.lessons.l2.correct === 0 && enr.lessons.l2.doneDay === PROGRESS.simDay, JSON.stringify(enr.lessons.l2));
        check('aula 3 abre logo após o exercício', lessonState(courseById('c1'), 2).key === 'available', JSON.stringify(lessonState(courseById('c1'), 2)));

        // L-21: 3 tentativas, vale a maior nota
        retry('c1', 1, true);
        check('2ª tentativa melhora a nota (3/3)', enr.lessons.l2.correct === 3 && enr.lessons.l2.attempts.length === 2, JSON.stringify(enr.lessons.l2));
        retry('c1', 1, false);
        check('3ª tentativa pior não derruba a maior nota', enr.lessons.l2.correct === 3 && enr.lessons.l2.attempts.length === 3, JSON.stringify(enr.lessons.l2));
        retry('c1', 1, true);
        check('não há 4ª tentativa', enr.lessons.l2.attempts.length === 3);

        // RN-11 / RN-13: abaixo de 60% com tentativas sobrando continua; sem tentativas, reprova
        doLesson('c1', 2, false); retry('c1', 2, false); retry('c1', 2, false);
        doLesson('c1', 3, false);
        check('abaixo de 60% com tentativas sobrando continua inscrito', isEnrolled('c1'));
        retry('c1', 3, false); retry('c1', 3, false);
        check('c1 reprovado sem tentativas (3/9 = 33%)', !isEnrolled('c1') && !isCompleted('c1') && PROGRESS.history[0]?.result === 'reprovado' && PROGRESS.history[0].pct === 33, JSON.stringify(PROGRESS.history[0]));
        check('reprovado Padrão pode se inscrever de novo', (enrollCourse('c1'), termsOpen()));
        closeModal();

        // aprovação
        enroll('c1');
        check('reinscrição criou matrícula', isEnrolled('c1'));
        for (let i = 0; i < 4; i++) { advanceDay(); const l = courseById('c1').lessons[i]; if (l.quiz) doLesson('c1', i, true); else { openClassroom('c1'); openLesson(i); markWatched(); completeLesson(); closeModal(); } }
        check('c1 aprovado com 100%', isCompleted('c1') && PROGRESS.completed.c1.pct === 100, JSON.stringify(PROGRESS.completed.c1));
        check('certificado gerado', CERTS.some(c => c.courseId === 'c1'));
        enrollCourse('c1');
        check('aprovado não se inscreve de novo', !termsOpen());
        openCertificate(CERTS.find(c => c.courseId === 'c1').id);
        check('certificado mostra texto com coringas', /por ter concluído o curso Matemática Financeira e HP12C, com início em/.test($('#modal-body').textContent), $('#modal-body').textContent.slice(0, 200));
        closeModal();

        // RN-07: prazo encerrado
        enroll('c2');
        // RN-06 / L-03: aula 1 abre amanhã; 48 h depois vem o lembrete; 24 h após o lembrete, reassistir
        for (let i = 0; i < 3; i++) advanceDay();
        const c2l1 = () => PROGRESS.enrollments.c2.lessons[courseById('c2').lessons[0].id] || {};
        check('lembrete após 48 h sem exercício', c2l1().reminded === true && lessonState(courseById('c2'), 0).reminded === true, JSON.stringify(c2l1()));
        advanceDay();
        check('sem exercício 24 h após o lembrete: reassistir a aula', c2l1().mustRewatch === true && c2l1().watched === false, JSON.stringify(c2l1()));
        openClassroom('c2'); openLesson(0); markWatched(); closeModal();
        check('reassistir libera o exercício e reinicia o prazo', !c2l1().mustRewatch && c2l1().deadlineFrom === PROGRESS.simDay, JSON.stringify(c2l1()));
        for (let i = 0; i < 27; i++) advanceDay();
        check('c2 reprovado por prazo (31 dias)', !isEnrolled('c2') && PROGRESS.history.some(h => h.courseId === 'c2' && h.motivo === 'prazo-encerrado'), JSON.stringify(PROGRESS.history[0]));

        // Exclusivo com turmas (L-09): prova abaixo de 60% reprova na turma; o aluno pode entrar em outra
        const x1 = courseById('x1');
        enrollCourse('x1');
        check('inscrição em Exclusivo oferece as turmas abertas', termsOpen() && $$('input[name="enroll-turma"]').length === 2, String($$('input[name="enroll-turma"]').length));
        $('#terms-check').checked = true; confirmEnroll('x1');
        check('vaga contada na turma escolhida', PROGRESS.enrollments.x1.turmaId === 't1' && turmaById(x1, 't1').seatsTaken === 32, JSON.stringify(PROGRESS.enrollments.x1));
        PROGRESS.exams.x1 = { date: 'x', place: 'y', score: 50 };
        const l = courseById('x1').lessons;
        l.forEach(le => { if (le.type !== 'presencial') PROGRESS.enrollments.x1.lessons[le.id] = { done: true, score: 100, correct: 3, doneDay: PROGRESS.simDay }; });
        checkCompletion('x1');
        check('x1 reprovado com nota 50% e perdeu acesso', !isEnrolled('x1') && wasFailed('x1') && PROGRESS.history[0].turmaId === 't1');
        enrollCourse('x1');
        const offered = $$('input[name="enroll-turma"]').map(i => i.value);
        check('reprovado em Exclusivo só pode entrar em outra turma', termsOpen() && offered.join() === 't2', offered.join());
        $('#terms-check').checked = true; confirmEnroll('x1');
        check('reinscrição ficou na outra turma', PROGRESS.enrollments.x1?.turmaId === 't2' && turmaById(x1, 't2').seatsTaken === 6, JSON.stringify(PROGRESS.enrollments.x1));
        enrollCourse('x2');
        check('turma lotada não abre inscrição', !termsOpen());

        // Admin master
        await loginAs('admin_master');
        check('home do admin é Gestão (PTAM)', STATE.view === 'admin', STATE.view);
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
        clearReportFilters();
        setReportText('q', 'beatriz');
        check('busca por aluno', $$('#report-tbody tr').length === 1);
        setReportText('q', '');

        // Criar curso
        switchView('criar-curso');
        const n0 = COURSES.length;
        saveCourse();
        check('curso sem nome é recusado', COURSES.length === n0 && STATE.courseDraft.tab === 'estrutura');
        Object.assign(STATE.courseDraft, { title: 'Inteligência Artificial', lessons: [{ title: 'Introdução', quiz: true }, { title: 'Prompts', quiz: true }], deadlineDays: 20, certText: 'Concluiu [nome_curso] em [dt_fim_curso]' });
        saveCourse();
        const novo = COURSES[COURSES.length - 1];
        check('curso criado pelo Master é nacional e entra no catálogo', COURSES.length === n0 + 1 && novo.title === 'Inteligência Artificial' && novo.deadlineDays === 20 && Permissoes.donoDoCurso(novo) === Permissoes.NACIONAL && STATE.view === 'catalogo');
        switchView('criar-curso');
        Object.assign(STATE.courseDraft, { type: 'exclusivo', regional: 'MG', title: 'Turma X', lessons: [{ title: 'A', quiz: true }], turmas: [{ ...turmaOk }] });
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
        draftAddLesson(); STATE.courseDraft.lessons[STATE.courseDraft.lessons.length - 1].title = 'Aula nova';
        saveCourse();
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
        check('Admin Regional não vê Pareceres PTAM no menu', $('.nav-link[data-view="admin"]').hidden);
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
        Object.assign(STATE.courseDraft, { type: 'exclusivo', title: 'Turma X', lessons: [{ title: 'A', quiz: true }] });
        saveCourse();
        check('exclusivo sem datas é recusado na aba Inscrição', COURSES.length === n1 && STATE.courseDraft.tab === 'inscricao');
        STATE.courseDraft.turmas = [{ ...turmaOk }];
        saveCourse();
        const turmaX = COURSES[COURSES.length - 1];
        check('curso criado pelo Regional fica na Regional dele', COURSES.length === n1 + 1 && turmaX.regional === 'MG' && turmaX.turmas[0].seats === 20 && turmaX.turmas[0].name === 'Turma MG 2027.1', JSON.stringify(turmaX.turmas));

        // Editar: nova turma no curso; vagas nunca abaixo dos inscritos
        editCourse(turmaX.id);
        draftAddTurma();
        Object.assign(STATE.courseDraft.turmas[1], { ...turmaOk, classFrom: '2027-08-01', classTo: '2027-10-31' });
        saveCourse();
        check('turma nova já nasce sem alunos e sem prova agendada', turmaX.turmas.every(t => Array.isArray(t.roster) && t.exam === null) && reportRows().length > 0);
        check('Regional acrescenta turma ao curso', turmaX.turmas.map(t => t.id).join() === 't1,t2' && turmaX.turmas[1].name === 'Turma MG 2027.2', JSON.stringify(turmaX.turmas.map(t => t.name)));
        editCourse('x4');
        STATE.courseDraft.turmas[0].seats = 5;
        saveCourse();
        check('vagas não ficam abaixo dos inscritos', courseById('x4').turmas[0].seats === 35 && STATE.view === 'criar-curso');
        draftRemoveTurma(0);
        check('turma com inscritos não é removida', STATE.courseDraft.turmas.length === 1);
        cancelCourseEdit();
        editCourse('x1');
        check('Regional de MG não edita curso de SP', !STATE.courseDraft.editingId);

        // Excluir: só curso sem alunos
        switchView('criar-curso');
        Object.assign(STATE.courseDraft, { title: 'Curso para excluir', lessons: [{ title: 'A', quiz: true }] });
        saveCourse();
        const descartavel = COURSES[COURSES.length - 1];
        check('Regional cria curso Padrão da sua Regional', COURSES.length === n1 + 2 && descartavel.scope === 'MG', descartavel.scope);
        deleteCourse(descartavel.id); confirmDeleteCourse(descartavel.id);
        check('curso sem alunos é excluído', COURSES.length === n1 + 1 && !courseById(descartavel.id));
        deleteCourse('x4'); confirmDeleteCourse('x4');
        check('curso com alunos continua existindo', !!courseById('x4'));
        closeModal();
        switchView('criar-curso');
        Object.assign(STATE.courseDraft, { type: 'padrao', scope: 'Nacional', title: 'Curso Y', lessons: [{ title: 'A', quiz: true }] });
        saveCourse();
        check('Admin Regional não cria curso nacional nem de outra Regional', COURSES.length === n1 + 1);

        // L-11 / L-16: a aula tem vídeo de verdade e, se quiser, PDF e texto de apoio
        switchView('criar-curso');
        const fileInput = file => ({ files: [file], value: 'x' });
        STATE.courseDraft.title = 'Curso com conteúdo';
        STATE.courseDraft.lessons[0].title = 'Aula com vídeo';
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
        check('importação aprova e reprova pela nota (60%)', x4t1.roster[0].grade === 85 && x4t1.roster[1].grade === 55 && examRows(courseById('x4'), x4t1).map(r => r.situacao).join() === 'aprovado,reprovado');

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
        correctGrade('a7', 70, 'Revisão da prova');
        check('correção depois do envio não muda o relatório enviado', relMG.rows.find(r => r.name === 'Patrícia Gomes').grade === 55 && reportRows().find(r => r.name === 'Patrícia Gomes').grade === 70);

        // Regional de SP responde os pedidos de SP: recusa um (com motivo) e aceita outro
        await loginAs('admin_regional', 'SP', 'carla.dias');
        check('Regional de SP não vê o relatório enviado por MG', !SENT_REPORTS.some(r => canOn('relatorio.enviar', r.regional)));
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

        // Prova presencial de ponta a ponta com o corretor de demonstração (inscrito na Turma SP 2027.1)
        switchView('notas');
        selectExamTurma('x1:t2');
        const x1t2 = courseById('x1').turmas[1];
        launchGrade('demo', 80);
        check('nota não é lançada sem prova agendada', !PROGRESS.exams.x1 || PROGRESS.exams.x1.score == null);
        $('#ex-date').value = '2026-12-01'; $('#ex-time').value = '09:00'; $('#ex-place').value = 'Sede CRECI-SP, Rua Pamplona, 1200';
        saveExamSchedule();
        check('prova antes do início da turma é recusada', !x1t2.exam);
        $('#ex-date').value = '2027-05-10';
        saveExamSchedule();
        check('corretor da turma é avisado do agendamento', !!x1t2.exam && NOTIFS.corretor.some(n => n.title === 'Prova presencial agendada' && /10\/05\/2027/.test(n.msg)), JSON.stringify(x1t2.exam));
        launchGrade('demo', 80);
        check('aluno que não concluiu as aulas on-line não recebe nota', !PROGRESS.exams.x1 || PROGRESS.exams.x1.score == null);
        courseById('x1').lessons.forEach(le => { if (le.type !== 'presencial') PROGRESS.enrollments.x1.lessons[le.id] = { done: true, score: 100, correct: 3, doneDay: PROGRESS.simDay }; });
        check('concluídas as aulas on-line, o aluno fica habilitado (L-19)', examRows(courseById('x1'), x1t2)[0].situacao === 'habilitado');
        launchGrade('demo', 40);
        check('nota abaixo de 60% reprova na hora', !isEnrolled('x1') && PROGRESS.history[0].turmaId === 't2' && PROGRESS.history[0].motivo === 'prova-presencial');
        correctGrade('demo', 75, '  ');
        check('correção sem motivo é recusada', !isEnrolled('x1'));
        correctGrade('demo', 75, 'Erro de digitação');
        check('correção para 75% refaz o resultado (aguarda o PTAM)', isEnrolled('x1') && PROGRESS.exams.x1.score === 75 && PROGRESS.exams.x1.log.length === 2 && PROGRESS.exams.x1.log[1].reason === 'Erro de digitação', JSON.stringify(PROGRESS.exams.x1));
        check('a turma em que o aluno já tinha reprovado não pode mais ser alterada', (selectExamTurma('x1:t1'), !demoGradeEditable(selectedExamTurma())));
        simulateXlsx();
        check('planilha da Turma SP 2026.2 traz só a aluna habilitada sem nota', STATE.importPreview.rows.map(r => r.id).join() === 'a3', JSON.stringify(STATE.importPreview.rows.map(r => r.id)));
        confirmImport();
        const roster = courseById('x1').turmas[0].roster;
        check('nota importada aprova a aluna', roster[2].grade === 85);
        correctGrade('a3', 40, 'Revisão');
        check('aprovado (certificado emitido) não cai abaixo de 60% na correção', roster[2].grade === 85);
        correctGrade('a2', 65, 'Revisão da prova');
        check('correção de reprovado para 65% aprova e fica registrada', roster[1].grade === 65 && roster[1].log.length === 2 && roster[1].log[1].by === 'Carla Dias');

        // D-04: o Master lê o relatório recebido
        await loginAs('admin_master');
        switchView('relatorios'); setReportTab('recebidos');
        check('Master vê o relatório recebido de MG como novo', !relMG.readAt && $$('#sent-reports tr').length === 1 && /novo/.test($('#sent-reports').textContent));
        openSentReport(relMG.id);
        check('Master abre o relatório e ele fica lido', !!relMG.readAt && $$('#sent-report-rows tr').length === relMG.rows.length);
        closeModal();
        check('Master não envia relatório', !can('relatorio.enviar') && (openSendReport(), !$('#send-note')));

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
