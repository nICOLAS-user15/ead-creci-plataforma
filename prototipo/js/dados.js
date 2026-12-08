/*
 * Dados fictícios: Regionais, perfis, usuários, cursos, perguntas, matrículas, certificados, fila PTAM e notificações.
 * Tudo fica em memória e volta ao estado inicial quando a página é recarregada.
 */
'use strict';

const REGIONAIS = [
    ['RJ', 1, 'Rio de Janeiro'], ['SP', 2, 'São Paulo'], ['RS', 3, 'Rio Grande do Sul'], ['MG', 4, 'Minas Gerais'],
    ['GO', 5, 'Goiás'], ['PR', 6, 'Paraná'], ['PE', 7, 'Pernambuco'], ['DF', 8, 'Distrito Federal'],
    ['BA', 9, 'Bahia'], ['SC', 11, 'Santa Catarina'], ['PA', 12, 'Pará'], ['ES', 13, 'Espírito Santo'],
    ['MS', 14, 'Mato Grosso do Sul'], ['CE', 15, 'Ceará'], ['SE', 16, 'Sergipe'], ['RN', 17, 'Rio Grande do Norte'],
    ['AM', 18, 'Amazonas'], ['MT', 19, 'Mato Grosso'], ['MA', 20, 'Maranhão'], ['PB', 21, 'Paraíba'],
    ['AL', 22, 'Alagoas'], ['PI', 23, 'Piauí'], ['RO', 24, 'Rondônia'], ['TO', 25, 'Tocantins'],
    ['AC', 26, 'Acre'], ['RR', 27, 'Roraima'], ['AP', 28, 'Amapá'],
].map(([sigla, n, estado]) => ({ sigla, n, regiao: `${n}ª Região`, estado }));
const regionalInfo = sigla => REGIONAIS.find(r => r.sigla === sigla) || { sigla, regiao: '', estado: '' };

const PROFILES = {
    corretor: {
        label: 'Corretor de Imóveis', short: 'corretor', icon: 'user-round',
        desc: 'Cursos, aulas diárias, trabalhos em PDF e certificados',
        home: 'catalogo',
    },
    admin_regional: {
        label: 'Administrador Regional', short: 'administrador regional', icon: 'shield',
        desc: 'Cursos, prova presencial e relatórios da sua Regional',
        home: 'relatorios',
    },
    admin_master: {
        label: 'Administrador Master', short: 'administrador master', icon: 'shield-check',
        desc: 'Cursos nacionais, atividades dos cursos e relatórios das Regionais',
        home: 'admin',
    },
};

// Dados de quem está usando cada perfil (preenchidos no login; telefone, nascimento e foto são editáveis em Meu perfil)
const USERS = {
    corretor:       { name: 'Monteiro Lobato', creci: '123456-F', emailLocal: 'monteiro.lobato', phone: '(11) 98765-4321', birth: '1985-04-18', photo: null },
    admin_regional: { name: 'Helena Prado',    creci: 'Matrícula 0392', emailLocal: 'helena.prado', phone: '(11) 3456-7890', birth: '1979-09-02', photo: null },
    admin_master:   { name: 'Ricardo Alves',   creci: 'Matrícula 0007', emailLocal: 'ricardo.alves', phone: '(11) 99876-1234', birth: '1974-01-27', photo: null },
};

/*
 * Quem pode entrar (D-06, D-07). O e-mail é só a parte antes de @creci.org.br.
 * No sistema real, os corretores vêm do cadastro oficial do CRECI e os administradores da lista mantida pelo Master
 * (tela Usuários). Cada corretor tem as suas próprias matrículas, notas, PTAM e certificados (ver MATRICULAS).
 */
// 'Sérgio Barros' → 'sergio.barros' (sem acentos, primeiro e último nome)
function emailFromName(name) {
    const parts = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(' ');
    return `${parts[0]}.${parts[parts.length - 1]}`;
}

const CORRETORES_ATIVOS = [
    { email: 'monteiro.lobato', name: 'Monteiro Lobato',   creci: '123456-F', regional: 'SP' },
    { email: 'joao.silva',      name: 'João da Silva',     creci: '123987-F', regional: 'SP' },
    { email: 'roberto.mendes',  name: 'Roberto Mendes',    creci: '556677-F', regional: 'MG' },
    { email: 'ana.costa',       name: 'Ana Beatriz Costa', creci: '112233-F', regional: 'RJ' },
    // corretores que aparecem nas turmas, na fila de PTAM e nos relatórios de exemplo
    ...[
        ['SP', 'Helena Barbosa', '201311-F'], ['SP', 'Igor Fontana', '201544-F'], ['SP', 'Júlia Andrade', '202087-F'], ['SP', 'Marcos Pereira', '202310-F'],
        ['SP', 'Maria Fernandes', '789012-F'], ['SP', 'Carlos Eduardo', '345678-F'], ['SP', 'Fernanda Lima', '998877-F'],
        ['SP', 'Beatriz Nogueira', '204518-F'], ['SP', 'Eduardo Salles', '205230-F'], ['SP', 'Gustavo Pires', '206044-F'],
        ['RJ', 'Karina Lopes', '118020-F'], ['RJ', 'Carlos Menezes', '119377-F'],
        ['MG', 'Leandro Veiga', '557102-F'], ['MG', 'Patrícia Gomes', '667788-F'], ['MG', 'Daniela Torres', '558940-F'],
        ['PR', 'Mariana Teixeira', '330415-F'],
    ].map(([regional, name, creci]) => ({ email: emailFromName(name), name, creci, regional })),
    // um corretor de exemplo em cada uma das outras Regionais
    ...[
        ['RS', 'Gabriel Rocha'], ['GO', 'Larissa Borges'], ['PR', 'Fabiana Rocha'], ['PE', 'Thiago Cavalcanti'],
        ['DF', 'Camila Queiroz'], ['BA', 'Rafael Sacramento'], ['SC', 'Bruna Schmitt'], ['PA', 'Diego Maia'],
        ['ES', 'Letícia Coutinho'], ['MS', 'Vinícius Arruda'], ['CE', 'Aline Bezerra'], ['SE', 'Felipe Aragão'],
        ['RN', 'Priscila Dantas'], ['AM', 'Rodrigo Tavares'], ['MT', 'Juliana Campos'], ['MA', 'Leonardo Ribeiro'],
        ['PB', 'Tatiane Lucena'], ['AL', 'Marcelo Calheiros'], ['PI', 'Simone Nogueira'], ['RO', 'André Figueiredo'],
        ['TO', 'Vanessa Aguiar'], ['AC', 'Bruno Sales'], ['RR', 'Débora Freitas'], ['AP', 'Caio Monteiro'],
    ].map(([regional, name], i) => ({ email: emailFromName(name), name, creci: `${300100 + i * 137}-F`, regional })),
];
const ADMINISTRADORES = [
    { email: 'carla.dias',    name: 'Carla Dias',    perfil: 'admin_regional', regional: 'SP', matricula: '0215' },
    { email: 'helena.prado',  name: 'Helena Prado',  perfil: 'admin_regional', regional: 'MG', matricula: '0392' },
    { email: 'paulo.souza',   name: 'Paulo Souza',   perfil: 'admin_regional', regional: 'MG', matricula: '0410' },
    { email: 'ricardo.alves', name: 'Ricardo Alves', perfil: 'admin_master',   regional: 'SP', matricula: '0007' },
    // um Administrador Regional de exemplo em cada uma das outras Regionais
    ...[
        ['RJ', 'Sérgio Barros'], ['RS', 'Cláudia Becker'], ['GO', 'Renato Caiado'], ['PR', 'Eliane Kowalski'],
        ['PE', 'Gustavo Arraes'], ['DF', 'Mônica Lacerda'], ['BA', 'Jorge Amaral'], ['SC', 'Sabrina Koch'],
        ['PA', 'Fernando Barata'], ['ES', 'Renata Zanotti'], ['MS', 'Otávio Pedrossian'], ['CE', 'Lúcia Feitosa'],
        ['SE', 'Rogério Franco'], ['RN', 'Sandra Maia'], ['AM', 'Alberto Lins'], ['MT', 'Cristina Maggi'],
        ['MA', 'Edson Lobão'], ['PB', 'Marta Cunha'], ['AL', 'Flávio Palmeira'], ['PI', 'Regina Portela'],
        ['RO', 'Wagner Cassol'], ['TO', 'Daniela Siqueira'], ['AC', 'Márcio Viana'], ['RR', 'Elisa Jucá'], ['AP', 'Nelson Góes'],
    ].map(([regional, name], i) => ({ email: emailFromName(name), name, perfil: 'admin_regional', regional, matricula: String(500 + i).padStart(4, '0') })),
];

const CATEGORIAS = ['Finanças', 'Jurídico', 'Marketing', 'Vendas', 'Gestão', 'Avaliação', 'Mercado'];

function L(id, title, duration, quiz = true, type = 'video') { return { id, title, duration, quiz, type }; }
// Turma de curso Exclusivo: datas no formato AAAA-MM-DD (inscrições de/até, aulas de/até).
// exam = prova presencial agendada pela Regional ({ date, time, place }).
// seatsTaken = vagas ocupadas: é a quantidade de matrículas da turma (calculada mais abaixo, a partir de MATRICULAS).
function T(id, name, seats, enrollFrom, enrollTo, classFrom, classTo) { return { id, name, seats, seatsTaken: 0, enrollFrom, enrollTo, classFrom, classTo, closed: false, exam: null }; }

const COURSES = [
    { id: 'c1', title: 'Matemática Financeira e HP12C', type: 'padrao', scope: 'Nacional', category: 'Finanças', icon: 'calculator', hours: 20, modality: 'Online', edition: 'Edição 357',
      description: 'Domine a HP12C e os conceitos de matemática financeira aplicados ao mercado imobiliário.',
      lessons: [L('l1', 'Introdução à Matemática Financeira', '25min'), L('l2', 'Juros Simples e Compostos', '30min'), L('l3', 'Operando a HP12C', '35min'), L('l4', 'Tabela SAC vs. PRICE', '40min')] },
    { id: 'c2', title: 'Direito Imobiliário Aplicado', type: 'padrao', scope: 'Nacional', category: 'Jurídico', icon: 'scale', hours: 40, modality: 'Online', edition: 'Edição 112',
      description: 'Contratos, locações e jurisprudência atualizada para dar segurança jurídica às transações.',
      lessons: [L('l1', 'Contratos de Compra e Venda', '45min'), L('l2', 'Lei do Inquilinato', '40min'), L('l3', 'Registro de Imóveis', '35min'), L('l4', 'Responsabilidade Civil do Corretor', '30min')] },
    { id: 'c3', title: 'Fotografia de Imóveis com Smartphone', type: 'padrao', scope: 'Nacional', category: 'Marketing', icon: 'camera', hours: 15, modality: 'Online', edition: 'Edição 45',
      description: 'Iluminação, enquadramento e edição básica para valorizar seus anúncios.',
      lessons: [L('l1', 'Fundamentos de Composição', '20min', false), L('l2', 'Iluminação Natural', '25min'), L('l3', 'Edição com Apps Gratuitos', '30min')] },
    { id: 'c4', title: 'Marketing Digital Imobiliário', type: 'padrao', scope: 'Nacional', category: 'Marketing', icon: 'megaphone', hours: 30, modality: 'Online', edition: 'Edição 89',
      description: 'Anúncios, presença em redes sociais e captação de leads orgânicos.',
      lessons: [L('l1', 'Funil de Vendas Digital', '35min'), L('l2', 'Instagram para Corretores', '30min'), L('l3', 'Anúncios Pagos', '40min'), L('l4', 'Métricas e Conversão', '25min')] },
    { id: 'c5', title: 'Documentação de Loteamentos', type: 'padrao', scope: 'Nacional', category: 'Jurídico', icon: 'map', hours: 20, modality: 'Online', edition: 'Edição 23',
      description: 'Aspectos legais, ambientais e urbanísticos na aprovação de novos loteamentos.',
      lessons: [L('l1', 'Parcelamento do Solo Urbano', '40min'), L('l2', 'Licenciamento Ambiental', '35min'), L('l3', 'Documentação para Cartório', '30min')] },
    { id: 'c8', title: 'Ética Profissional e a Lei 6.530/78', type: 'padrao', scope: 'Nacional', category: 'Jurídico', icon: 'badge-check', hours: 10, modality: 'Online', edition: 'Edição 201',
      description: 'Código de Ética, deveres do corretor e as principais infrações disciplinares.',
      lessons: [L('l1', 'A profissão regulamentada', '20min', false), L('l2', 'Código de Ética Profissional', '30min'), L('l3', 'Processo disciplinar', '25min')] },
    { id: 'c9', title: 'Financiamento Imobiliário e Crédito', type: 'padrao', scope: 'Nacional', category: 'Finanças', icon: 'landmark', hours: 25, modality: 'Online', edition: 'Edição 64',
      description: 'SFH, SFI, uso do FGTS, análise de crédito e simulações com o cliente.',
      lessons: [L('l1', 'Sistemas de financiamento', '35min'), L('l2', 'FGTS na compra do imóvel', '25min'), L('l3', 'Análise de crédito', '30min'), L('l4', 'Simulações na prática', '40min')] },
    { id: 'c10', title: 'Técnicas de Negociação e Atendimento', type: 'padrao', scope: 'Nacional', category: 'Vendas', icon: 'handshake', hours: 20, modality: 'Online', edition: 'Edição 133',
      description: 'Da primeira visita ao fechamento: escuta ativa, objeções e proposta.',
      lessons: [L('l1', 'Atendimento consultivo', '30min'), L('l2', 'Contornando objeções', '35min'), L('l3', 'Fechamento e proposta', '30min')] },
    { id: 'c11', title: 'Administração de Locações', type: 'padrao', scope: 'Nacional', category: 'Gestão', icon: 'key-round', hours: 30, modality: 'Online', edition: 'Edição 77',
      description: 'Captação, vistoria, garantias locatícias, reajustes e inadimplência.',
      lessons: [L('l1', 'Captação e vistoria', '30min'), L('l2', 'Garantias locatícias', '35min'), L('l3', 'Reajustes e renovação', '25min'), L('l4', 'Inadimplência e despejo', '40min')] },
    { id: 'c12', title: 'LGPD para o Mercado Imobiliário', type: 'padrao', scope: 'Nacional', category: 'Jurídico', icon: 'shield-check', hours: 12, modality: 'Online', edition: 'Edição 18',
      description: 'Como tratar dados de clientes, proprietários e leads dentro da lei.',
      lessons: [L('l1', 'Princípios da LGPD', '25min'), L('l2', 'Dados no dia a dia da imobiliária', '30min')] },
    { id: 'c13', title: 'Panorama do Mercado Paulista 2026', type: 'padrao', scope: 'SP', category: 'Mercado', icon: 'trending-up', hours: 8, modality: 'Online', edition: 'Edição 3',
      description: 'Indicadores de preço, lançamentos e tendências por região do estado de São Paulo.',
      lessons: [L('l1', 'Indicadores do mercado', '30min', false), L('l2', 'Capital x interior', '30min')] },
    { id: 'c14', title: 'Corretagem de Imóveis Rurais', type: 'padrao', scope: 'MG', category: 'Mercado', icon: 'wheat', hours: 16, modality: 'Online', edition: 'Edição 9',
      description: 'CAR, georreferenciamento, ITR e particularidades da venda de imóveis rurais.',
      lessons: [L('l1', 'Documentação rural', '35min'), L('l2', 'CAR e georreferenciamento', '35min'), L('l3', 'Avaliação de áreas rurais', '40min')] },

    // Exclusivos: cada curso é de uma Regional e acontece em turmas, com prova presencial
    { id: 'x1', title: 'Avaliação Imobiliária e PTAM', type: 'exclusivo', regional: 'SP', category: 'Avaliação', icon: 'file-check-2', hours: 60, modality: 'EAD + Presencial',
      turmas: [T('t1', 'Turma SP 2026.2', 40, '2026-09-01', '2026-11-30', '2026-10-01', '2026-12-18'), T('t2', 'Turma SP 2027.1', 40, '2026-11-01', '2027-01-31', '2027-02-01', '2027-04-30')],
      requiresExam: true, requiresPtam: true,
      description: 'Como elaborar o Parecer Técnico de Avaliação Mercadológica (PTAM). O trabalho do curso é um parecer entregue em PDF, e há prova presencial.',
      lessons: [L('l1', 'Normas ABNT para Avaliação', '50min'), L('l2', 'Métodos de Avaliação', '45min'), L('l3', 'Elaboração do Parecer', '55min'), L('l4', 'Prova presencial', '3h', false, 'presencial')] },
    { id: 'x2', title: 'Vendas de Alto Padrão', type: 'exclusivo', regional: 'SP', category: 'Vendas', icon: 'gem', hours: 40, modality: 'EAD + Presencial',
      turmas: [T('t1', 'Turma SP 2026.2', 5, '2026-09-01', '2026-11-30', '2026-10-01', '2026-12-18')],
      requiresExam: true, requiresPtam: false,
      description: 'Comportamento do cliente de luxo, network e negociação no mercado de alto padrão.',
      lessons: [L('l1', 'Perfil do Cliente de Luxo', '40min'), L('l2', 'Negociação Avançada', '45min'), L('l3', 'Prova presencial', '2h', false, 'presencial')] },
    { id: 'x3', title: 'Avaliação Imobiliária e PTAM', type: 'exclusivo', regional: 'RJ', category: 'Avaliação', icon: 'file-check-2', hours: 60, modality: 'EAD + Presencial',
      turmas: [T('t1', 'Turma RJ 2026.2', 35, '2026-09-01', '2026-11-30', '2026-10-01', '2026-12-18')],
      requiresExam: true, requiresPtam: true,
      description: 'Como elaborar o Parecer Técnico de Avaliação Mercadológica (PTAM). O trabalho do curso é um parecer entregue em PDF, e há prova presencial.',
      lessons: [L('l1', 'Normas ABNT para Avaliação', '50min'), L('l2', 'Métodos de Avaliação', '45min'), L('l3', 'Elaboração do Parecer', '55min'), L('l4', 'Prova presencial', '3h', false, 'presencial')] },
    { id: 'x4', title: 'Avaliação Imobiliária e PTAM', type: 'exclusivo', regional: 'MG', category: 'Avaliação', icon: 'file-check-2', hours: 60, modality: 'EAD + Presencial',
      turmas: [T('t1', 'Turma MG 2026.2', 35, '2026-09-01', '2026-11-30', '2026-10-01', '2026-12-18')],
      requiresExam: true, requiresPtam: true,
      description: 'Como elaborar o Parecer Técnico de Avaliação Mercadológica (PTAM). O trabalho do curso é um parecer entregue em PDF, e há prova presencial.',
      lessons: [L('l1', 'Normas ABNT para Avaliação', '50min'), L('l2', 'Métodos de Avaliação', '45min'), L('l3', 'Elaboração do Parecer', '55min'), L('l4', 'Prova presencial', '3h', false, 'presencial')] },
    { id: 'x5', title: 'Perícia Judicial Imobiliária', type: 'exclusivo', regional: 'PR', category: 'Avaliação', icon: 'gavel', hours: 32, modality: 'EAD + Presencial',
      turmas: [T('t1', 'Turma PR 2026.1', 25, '2026-03-01', '2026-11-30', '2026-04-01', '2026-12-18')],
      requiresExam: true, requiresPtam: false,
      description: 'Atuação do corretor como perito: laudos, quesitos e audiências.',
      lessons: [L('l1', 'O corretor como perito', '40min'), L('l2', 'Laudo pericial', '45min'), L('l3', 'Prova presencial', '2h', false, 'presencial')] },
];
const courseById = id => COURSES.find(c => c.id === id);

// Prova presencial já agendada pela Regional em duas turmas
courseById('x1').turmas[0].exam = { date: '2026-11-28', time: '09:00', place: 'Sede CRECI-SP, Rua Pamplona, 1200' };
courseById('x5').turmas[0].exam = { date: '2026-09-26', time: '14:00', place: 'Sede CRECI-PR, Curitiba' };

/*
 * Perguntas dos exercícios. Cada aula com exercício guarda as suas próprias perguntas (lesson.questions),
 * escritas por quem cria ou edita o curso. Nos cursos de exemplo elas vêm deste banco, 3 por aula.
 * Pergunta = { q: enunciado, options: [alternativas], answer: índice da alternativa certa }.
 */
const QUESTION_BANK = [
    { q: 'Qual lei regulamenta a profissão de corretor de imóveis?', options: ['Lei 8.245/91', 'Lei 6.530/78', 'Lei 10.406/02'], answer: 1 },
    { q: 'Para que serve o PTAM?', options: ['Estimar o valor de mercado de um imóvel', 'Registrar a escritura', 'Calcular o ITBI devido'], answer: 0 },
    { q: 'No sistema SAC, as parcelas de amortização são:', options: ['Crescentes', 'Decrescentes', 'Constantes'], answer: 2 },
    { q: 'A Lei do Inquilinato é a:', options: ['Lei 8.245/91', 'Lei 6.766/79', 'Lei 13.709/18'], answer: 0 },
    { q: 'A LGPD trata principalmente de:', options: ['Licenciamento ambiental', 'Proteção de dados pessoais', 'Registro de imóveis'], answer: 1 },
    { q: 'Qual é o papel do CRECI?', options: ['Conceder financiamentos', 'Emitir matrículas de imóveis', 'Fiscalizar o exercício da profissão'], answer: 2 },
];
function bankQuestions(courseId, idx) {
    const start = hashStr(`${courseId}-${idx}`) % QUESTION_BANK.length;
    return [0, 1, 2].map(k => {
        const q = QUESTION_BANK[(start + k) % QUESTION_BANK.length];
        return { q: q.q, options: [...q.options], answer: q.answer };
    });
}
COURSES.forEach(c => c.lessons.forEach((l, idx) => { l.questions = l.quiz && l.type !== 'presencial' ? bankQuestions(c.id, idx) : []; }));

/*
 * Aulas 1 e 2 de Matemática Financeira, usadas na demonstração: têm vídeo, PDF de apoio, legendas e exercício de verdade.
 * Os arquivos ficam fixos na pasta prototipo/midia (não dependem do navegador, por isso não têm fileKey).
 * Legendas (acessibilidade): falas com tempo de início e fim, em segundos. Quem cria o curso envia um arquivo
 * .vtt ou .srt; a transcrição da aula é montada a partir delas.
 * Os vídeos e os PDFs são gerados pelos programas de ferramentas/midia-aulas.
 */
Object.assign(courseById('c1').lessons[0], {
    duration: '3min',
    video: { name: 'aula1-introducao-a-matematica-financeira.mp4', size: 6351517, url: 'midia/aula1-introducao-a-matematica-financeira.mp4', duration: '3min' },
    pdf: { name: 'aula1-introducao-a-matematica-financeira.pdf', size: 8231, url: 'midia/aula1-introducao-a-matematica-financeira.pdf' },
    captions: {
        name: 'aula1-introducao-a-matematica-financeira.vtt',
        cues: [
            [0.8, 5.8, "Olá! Seja bem-vindo ao curso de Matemática Financeira e HP12C."],
            [5.9, 10.1, "Nesta primeira aula, vamos ver as ideias que aparecem em todo o curso:"],
            [10.1, 16.1, "porcentagem, aumentos e descontos, o valor do dinheiro no tempo e o diagrama de fluxo de caixa."],
            [17.6, 22.5, "Pode parecer coisa de banco, mas a matemática financeira está no seu dia a dia."],
            [22.6, 26, "Ela aparece no cálculo da comissão, no reajuste do aluguel,"],
            [26, 30.6, "na simulação do financiamento e na conversa sobre a valorização do imóvel."],
            [30.7, 34.2, "Quem domina essas contas passa mais segurança para o cliente."],
            [35.8, 38.1, "Vamos começar pela porcentagem."],
            [38.1, 43, "Por cento quer dizer \"por cem\". 6% são 6 partes de cada 100."],
            [43.1, 48.9, "Para calcular, divida a taxa por 100 e multiplique pelo valor."],
            [48.9, 50.4, "6% vira 0,06."],
            [50.5, 55.6, "Numa venda de R$ 500 mil, a comissão de 6% é de R$ 30 mil."],
            [57.2, 60.1, "Um atalho que ajuda muito é o fator."],
            [60.1, 63.4, "Para aumentar 10%, multiplique por 1,10."],
            [63.4, 67.5, "Para dar 10% de desconto, multiplique por 0,90."],
            [67.6, 69.1, "Agora, um cuidado."],
            [69.1, 74.3, "Um imóvel de R$ 200 mil valoriza 10% e vai a R$ 220 mil."],
            [74.4, 79.1, "Se depois ele cair 10%, não volta aos R$ 200 mil: fica em R$ 198 mil."],
            [79.1, 83.3, "Porque o desconto incide sobre o valor novo, que é maior."],
            [84.9, 89.5, "Agora, a ideia mais importante do curso: o valor do dinheiro no tempo."],
            [89.6, 92.9, "R$ 1.000 hoje valem mais do que R$ 1.000 daqui a um ano."],
            [92.9, 97.3, "Primeiro, porque o dinheiro de hoje pode ser aplicado e render juros."],
            [97.4, 99.9, "Segundo, por causa da inflação."],
            [99.9, 108.1, "Com 5% de inflação no ano, os R$ 1.000 vão comprar, daqui a um ano, o que hoje custa cerca de R$ 952."],
            [108.3, 112.9, "Por isso, valores em datas diferentes não podem ser comparados diretamente."],
            [114.5, 118.2, "Para enxergar o tempo, usamos o diagrama de fluxo de caixa."],
            [118.2, 120.5, "É uma linha do tempo, com setas."],
            [120.6, 125.2, "Seta para cima é dinheiro que entra. Seta para baixo é dinheiro que sai."],
            [125.3, 131.2, "No financiamento, visto pelo cliente: ele recebe o valor hoje e paga as parcelas todo mês."],
            [131.2, 136.2, "É assim que a HP12C pensa, e vamos usar esse desenho nas próximas aulas."],
            [137.7, 140.5, "Para resumir: porcentagem é uma parte de cem."],
            [140.5, 145, "Aumentos e descontos se fazem com o fator, e um não desfaz o outro."],
            [145.2, 147.3, "O dinheiro muda de valor com o tempo."],
            [147.3, 151.2, "E o fluxo de caixa mostra, com setas, o que entra e o que sai."],
            [151.3, 156.3, "Agora é com você: responda o exercício desta aula. São até 3 tentativas."],
            [156.3, 160.2, "O material de apoio, em PDF, está logo abaixo do vídeo."],
            [160.2, 164.1, "Na próxima aula: juros simples e compostos. Até lá!"],
        ].map(([ini, fim, texto]) => ({ ini, fim, texto })),
    },
    questions: [
        { q: 'Na venda de um imóvel de R$ 400.000,00, qual é a comissão de 6%?', options: ['R$ 24.000,00', 'R$ 2.400,00', 'R$ 240.000,00'], answer: 0 },
        { q: 'Um imóvel de R$ 300.000,00 valoriza 20% e, depois, desvaloriza 20%. Quanto ele passa a valer?', options: ['R$ 300.000,00', 'R$ 312.000,00', 'R$ 288.000,00'], answer: 2 },
        { q: 'No diagrama de fluxo de caixa, uma seta para baixo representa:', options: ['Dinheiro que entra', 'Dinheiro que sai', 'A taxa de juros do período'], answer: 1 },
    ],
});
Object.assign(courseById('c1').lessons[1], {
    duration: '3min',
    video: { name: 'aula2-juros-simples-e-compostos.mp4', size: 7013570, url: 'midia/aula2-juros-simples-e-compostos.mp4', duration: '3min' },
    pdf: { name: 'aula2-juros-simples-e-compostos.pdf', size: 7455, url: 'midia/aula2-juros-simples-e-compostos.pdf' },
    captions: {
        name: 'aula2-juros-simples-e-compostos.vtt',
        cues: [
            [0.8, 2.5, "Olá! Que bom ter você aqui."],
            [2.5, 9, "Hoje, a gente vai entender, de um jeito simples, a diferença entre juros simples e juros compostos."],
            [9.1, 14.9, "E, mais importante: como isso ajuda você a orientar o seu cliente na hora de financiar um imóvel."],
            [16.4, 19, "Antes de tudo, vamos combinar alguns nomes."],
            [19, 23.7, "O capital (C) é o valor inicial: o dinheiro que foi aplicado ou financiado."],
            [23.8, 28.8, "A taxa (i) é o percentual de juros cobrado a cada período. Por exemplo, 1% ao mês."],
            [28.8, 31.6, "E o prazo (n) é a quantidade de períodos."],
            [31.7, 34.9, "Os juros (J) são o quanto esse dinheiro rendeu, ou custou."],
            [34.9, 38.4, "E o montante (M) é o total no fim: o capital mais os juros."],
            [40, 42, "Vamos começar pelos juros simples."],
            [42, 46, "Aqui, os juros são calculados sempre sobre o capital inicial."],
            [46.2, 48.7, "Imagine R$ 100 mil, a 1% ao mês."],
            [48.7, 53.5, "Todo mês, rendem os mesmos R$ 1.000. Nem mais, nem menos."],
            [53.6, 59, "Depois de 12 meses, são R$ 12 mil de juros, e um montante de R$ 112 mil."],
            [60.5, 62.8, "Nos juros compostos, a história muda."],
            [62.8, 67.1, "Os juros de cada mês passam a fazer parte da conta do mês seguinte."],
            [67.2, 69.4, "No primeiro mês, rendem R$ 1.000."],
            [69.4, 73.9, "No segundo, a taxa já incide sobre R$ 101 mil. E assim por diante."],
            [73.9, 76.3, "É o famoso \"juros sobre juros\"."],
            [76.4, 84.4, "Com os mesmos números, depois de 12 meses, o montante chega a R$ 112.682,50."],
            [86, 90.1, "Parece pouca diferença, não é? E no começo, é mesmo."],
            [90.1, 93.3, "Em 6 meses, são pouco mais de R$ 150."],
            [93.4, 95.9, "Mas olhe o que acontece com o tempo."],
            [95.9, 99.2, "Em 5 anos, a diferença já passa de R$ 21 mil."],
            [99.3, 101.9, "E em 10 anos, ela ultrapassa R$ 110 mil."],
            [101.9, 105.9, "Quanto maior o prazo, mais os juros compostos se afastam."],
            [107.5, 110, "E por que isso importa para você, corretor?"],
            [110, 113.5, "Porque o financiamento imobiliário usa juros compostos."],
            [113.6, 118.6, "Veja um exemplo: um financiamento de R$ 300 mil, com parcelas fixas."],
            [118.6, 123.3, "Ao passar de 20 para 30 anos, a parcela cai menos de R$ 300."],
            [123.4, 126.8, "Só que o total de juros sobe cerca de R$ 240 mil."],
            [126.8, 132.4, "Por isso, mostre sempre ao cliente as duas coisas: a parcela e o total pago."],
            [134, 138.9, "Mais um cuidado: 1% ao mês não é a mesma coisa que 12% ao ano."],
            [139, 143.7, "Como os juros se acumulam, a taxa efetiva chega a 12,68% ao ano."],
            [143.7, 148.4, "Ao comparar propostas, compare sempre taxas do mesmo período."],
            [148.5, 152.8, "Na próxima aula, vamos fazer essa conta juntos, na HP12C."],
            [154.3, 159.6, "Então, para resumir: nos juros simples, os juros incidem sempre sobre o capital inicial."],
            [159.6, 162.4, "Nos compostos, sobre o montante acumulado."],
            [162.5, 165, "E é o prazo que faz a diferença crescer."],
            [165.1, 170.1, "Agora é com você: responda o exercício desta aula. São até 3 tentativas."],
            [170.1, 175.6, "O material de apoio, em PDF, está logo abaixo do vídeo. Até a próxima aula!"],
        ].map(([ini, fim, texto]) => ({ ini, fim, texto })),
    },
    questions: [
        { q: 'R$ 10.000,00 aplicados a juros simples de 2% ao mês, por 5 meses, rendem quanto de juros?', options: ['R$ 1.000,00', 'R$ 1.040,40', 'R$ 200,00'], answer: 0 },
        { q: 'Nos juros compostos, os juros de cada mês são calculados sobre:', options: ['O capital inicial, sempre', 'O montante do mês anterior (capital + juros acumulados)', 'Apenas os juros do mês anterior'], answer: 1 },
        { q: 'Uma taxa de 1% ao mês, com juros compostos, equivale a quanto ao ano?', options: ['Exatamente 12% ao ano', 'Cerca de 12,68% ao ano', 'Cerca de 10% ao ano'], answer: 1 },
    ],
});

/*
 * Onde cada pessoa parou o vídeo de cada aula (continuar de onde parou).
 * Chave: e-mail|curso|aula. Valor: segundos.
 */
const VIDEO_POS = {
    'monteiro.lobato|c1|l2': 62, // o Monteiro parou a Aula 2 em 01:02, no começo dos juros compostos
};
function videoPosKey(courseId, lessonId, email = STATE.emailLocal) { return `${email}|${courseId}|${lessonId}`; }

/*
 * MATRÍCULAS: a inscrição de um corretor em um curso (e na turma, no Exclusivo).
 * É a lista única de onde todas as telas leem: Meus Cursos, Prova presencial, PTAM, relatórios e certificados.
 *   corretor     e-mail (sem @creci.org.br) de quem está no cadastro de corretores ativos
 *   status       'andamento' | 'aprovado' | 'reprovado'
 *   enrolledDay  dia da inscrição; endDay = dia em que foi aprovado ou reprovado (null enquanto em andamento)
 *   lessons      progresso por aula: assistiu, tentativas do exercício, maior nota, lembrete, reassistir
 *   exam         nota da prova presencial: { score, log: [quem, quando, nota, motivo] } (só Exclusivo)
 *   ausencia     falta na prova (L-25): { remarcacoes, prova: nova data só deste aluno ou null, log: [quando, quem, o quê] }
 *   pct, motivo  resultado final em % e o porquê da reprovação
 * Um corretor pode ter várias matrículas no mesmo curso ao longo do tempo (depois de reprovar),
 * mas só uma em andamento e nenhuma nova depois de aprovado (RN-12, RN-13).
 */
const MATRICULAS = [];
let seedMatriculas = 0;
// Matrícula de exemplo. o = { turma, de / ate (datas AAAA-MM-DD) ou dia (dia simulado da inscrição), status, pct, motivo,
//   feitas (quantas aulas on-line concluiu, ou 'todas'), feitasEm (dia em que concluiu), nota e notaEm (prova presencial) }
function M(corretor, courseId, o = {}) {
    const course = courseById(courseId);
    const enrolledDay = o.dia ?? dayOfIso(o.de);
    const status = o.status || 'andamento';
    const online = course.lessons.filter(l => l.type !== 'presencial');
    const lessons = {};
    online.slice(0, o.feitas === 'todas' ? online.length : (o.feitas || 0)).forEach((l, i) => {
        // quem está em andamento fez a última aula "hoje", para o prazo do próximo exercício começar a contar agora
        const doneDay = o.feitasEm ?? (status === 'andamento' ? SIM_DAY_START : enrolledDay + 1 + i);
        const total = l.questions.length;
        lessons[l.id] = l.quiz
            ? { watched: true, done: true, attempts: [{ acertos: total, dia: doneDay }], correct: total, score: 100, total, doneDay }
            : { watched: true, done: true, score: null, doneDay };
    });
    const m = {
        id: `m${++seedMatriculas}`, corretor, courseId, turmaId: o.turma, enrolledDay, lessons, status,
        pct: o.pct ?? null, motivo: o.motivo || null, endDay: o.ate ? dayOfIso(o.ate) : null,
        exam: o.nota == null ? null : { score: o.nota, log: [{ grade: o.nota, by: 'Importação inicial', at: o.notaEm, reason: '' }] },
    };
    MATRICULAS.push(m);
    return m;
}

// Monteiro Lobato (SP), a conta usada na demonstração: um curso em andamento (aula 2 liberada) e um concluído
M('monteiro.lobato', 'c1', { dia: 7, feitas: 1, feitasEm: SIM_DAY_START });
const mC3 = M('monteiro.lobato', 'c3', { de: '2026-04-20', ate: '2026-05-15', status: 'aprovado', pct: 100, feitas: 'todas' });

// Cursos nacionais (Padrão)
const mJoaoC2    = M('joao.silva',       'c2',  { de: '2026-06-10', ate: '2026-07-11', status: 'aprovado', pct: 83, feitas: 'todas' });
const mBeatrizC2 = M('beatriz.nogueira', 'c2',  { de: '2026-08-03', ate: '2026-09-02', status: 'aprovado', pct: 75, feitas: 'todas' });
M('carlos.menezes', 'c2', { de: '2026-08-10', ate: '2026-09-09', status: 'reprovado', pct: 42, motivo: 'prazo-encerrado', feitas: 2 });
M('daniela.torres', 'c9', { dia: 0, feitas: 2 });
const mEduardoC9 = M('eduardo.salles',   'c9',  { de: '2026-08-20', ate: '2026-09-18', status: 'aprovado', pct: 92, feitas: 'todas' });
const mFabianaC10 = M('fabiana.rocha',   'c10', { de: '2026-09-15', ate: '2026-10-12', status: 'aprovado', pct: 78, feitas: 'todas' });
M('gustavo.pires', 'c10', { dia: 4, feitas: 1 });
const mAnaC10    = M('ana.costa',        'c10', { de: '2026-08-25', ate: '2026-09-20', status: 'aprovado', pct: 89, feitas: 'todas' });

// Avaliação Imobiliária e PTAM, CRECI-SP, Turma SP 2026.2 (prova em 28/11): um exemplo de cada situação
const mHelenaX1 = M('helena.barbosa', 'x1', { turma: 't1', de: '2026-09-08', ate: '2026-11-30', status: 'aprovado', pct: 82, feitas: 'todas', nota: 82, notaEm: '30/11/2026' });
M('igor.fontana',    'x1', { turma: 't1', de: '2026-09-09', ate: '2026-11-30', status: 'reprovado', pct: 45, motivo: 'prova-presencial', feitas: 'todas', nota: 45, notaEm: '30/11/2026' });
M('julia.andrade',   'x1', { turma: 't1', de: '2026-09-10', feitas: 'todas' });
M('marcos.pereira',  'x1', { turma: 't1', de: '2026-09-12', feitas: 1 });
M('joao.silva',      'x1', { turma: 't1', de: '2026-09-15', feitas: 2 });
M('maria.fernandes', 'x1', { turma: 't1', de: '2026-09-16', feitas: 2 });
M('carlos.eduardo',  'x1', { turma: 't1', de: '2026-09-20', feitas: 1 });
// PTAM rejeitado em 06/11: a matrícula foi encerrada como reprovada (pode entrar em outra turma)
M('fernanda.lima',   'x1', { turma: 't1', de: '2026-09-22', ate: '2026-11-06', status: 'reprovado', motivo: 'ptam-rejeitado', feitas: 2 });
// Vendas de Alto Padrão, CRECI-SP: turma lotada (5 vagas, 5 inscritos)
['beatriz.nogueira', 'eduardo.salles', 'gustavo.pires', 'maria.fernandes', 'fernanda.lima'].forEach((email, i) => M(email, 'x2', { turma: 't1', de: `2026-09-${String(3 + i).padStart(2, '0')}`, feitas: 1 }));
// Regionais RJ, MG e PR
M('karina.lopes',   'x3', { turma: 't1', de: '2026-09-05', feitas: 1 });
M('ana.costa',      'x3', { turma: 't1', de: '2026-09-07', feitas: 'todas' });
M('leandro.veiga',  'x4', { turma: 't1', de: '2026-09-04', feitas: 'todas' });
M('patricia.gomes', 'x4', { turma: 't1', de: '2026-09-06', feitas: 'todas' });
M('roberto.mendes', 'x4', { turma: 't1', de: '2026-09-11', feitas: 2 });
const mMarianaX5 = M('mariana.teixeira', 'x5', { turma: 't1', de: '2026-04-06', ate: '2026-09-28', status: 'aprovado', pct: 90, feitas: 'todas', nota: 90, notaEm: '28/09/2026' });

/*
 * Avaliação do curso pelo aluno (m.rating): nota de 1 a 5 e comentário opcional, dada depois da aprovação.
 * Os administradores veem as notas e os comentários sem o nome de quem avaliou.
 * O Monteiro Lobato ainda não avaliou "Fotografia de Imóveis", para a demonstração.
 */
[
    [mJoaoC2, 5, 'Muito prático. Os exemplos de contrato ajudaram no dia a dia.'],
    [mBeatrizC2, 4, 'Bom conteúdo, mas a aula de Registro de Imóveis poderia ter mais exemplos.'],
    [mEduardoC9, 5, ''],
    [mFabianaC10, 4, 'Gostei das simulações de negociação.'],
    [mAnaC10, 5, 'Excelente! Uso as técnicas de fechamento toda semana.'],
    [mHelenaX1, 4, 'A prova presencial foi bem organizada.'],
    [mMarianaX5, 3, 'Conteúdo bom, mas as aulas são longas demais para assistir no celular.'],
].forEach(([m, stars, comment]) => { m.rating = { stars, comment, at: fmtDay(dayOfIso('2026-11-20')) }; });

// Vagas ocupadas de cada turma = matrículas da turma (o reprovado continua contando na turma em que esteve)
COURSES.forEach(c => (c.turmas || []).forEach(t => { t.seatsTaken = MATRICULAS.filter(m => m.courseId === c.id && m.turmaId === t.id).length; }));

/*
 * CERTIFICADOS: um por matrícula aprovada, com código único.
 * O nome, as datas e o texto ficam gravados na emissão: editar o curso depois não muda certificado já emitido.
 * o = dados do certificado quando não há matrícula na plataforma (cursos de edições anteriores).
 */
const CERTS = [];
function buildCert(id, code, corretor, m, o = {}) {
    const course = m ? courseById(m.courseId) : null;
    const person = CORRETORES_ATIVOS.find(c => c.email === corretor) || {};
    const cert = {
        id, code, corretor, name: person.name || corretor, matriculaId: m ? m.id : null,
        courseId: course ? course.id : null, courseTitle: course ? course.title : o.courseTitle, hours: course ? course.hours : o.hours,
        regional: (course && course.regional) || person.regional || o.regional,
        from: m ? fmtDay(m.enrolledDay) : o.from, date: m ? fmtDay(m.endDay) : o.date,
    };
    cert.text = Regras.preencherCoringas((course && course.certText) || Regras.TEXTO_CERTIFICADO_PADRAO,
        { nome_curso: cert.courseTitle, dt_inicio_curso: cert.from, dt_fim_curso: cert.date });
    return cert;
}
CERTS.push(
    buildCert('cert-c3', '1544-E33F', 'monteiro.lobato', mC3),
    buildCert('cert-h1', '4678-B17C', 'monteiro.lobato', null, { courseTitle: 'Lucro Imobiliário e Legislação', hours: 30, from: '15/09/2025', date: '17/10/2025' }),
    buildCert('cert-h2', '3291-A09D', 'monteiro.lobato', null, { courseTitle: 'Captação de Imóveis Urbanos', hours: 20, from: '01/07/2025', date: '02/08/2025' }),
    buildCert('cert-s1', '8812-C04A', 'ana.costa', mAnaC10),
    buildCert('cert-s2', '5530-D71B', 'joao.silva', mJoaoC2),
    buildCert('cert-s3', '6120-F5B2', 'beatriz.nogueira', mBeatrizC2),
    buildCert('cert-s4', '7043-A91C', 'eduardo.salles', mEduardoC9),
    buildCert('cert-s5', '2385-D40E', 'fabiana.rocha', mFabianaC10),
    buildCert('cert-s6', '9076-B33A', 'helena.barbosa', mHelenaX1),
    buildCert('cert-s7', '4417-C82F', 'mariana.teixeira', mMarianaX5),
);

/*
 * FILA DE PTAM: cada item é o PTAM de uma matrícula. Os campos principais mostram a entrega atual;
 * history guarda tudo o que aconteceu (envios, reenvios e análises), com data e autor.
 */
const PTAM_STATUS = {
    analyzing: { label: 'Em análise',   badge: 'badge-warning', icon: 'hourglass' },
    completed: { label: 'Concluído',    badge: 'badge-success', icon: 'circle-check' },
    resubmit:  { label: 'Reapresentar', badge: 'badge-primary', icon: 'rotate-ccw' },
    rejected:  { label: 'Rejeitado',    badge: 'badge-danger',  icon: 'circle-x' },
};
const PTAM_QUEUE = [];
function buildPtam(id, m, document, submittedAt) {
    const person = CORRETORES_ATIVOS.find(c => c.email === m.corretor) || {};
    const course = courseById(m.courseId);
    return {
        id, matriculaId: m.id, courseId: m.courseId, corretorEmail: m.corretor,
        corretor: person.name || m.corretor, creci: `CRECI-${person.regional} ${person.creci}`, regional: course.regional,
        document, submittedAt, status: 'analyzing', note: '',
        history: [{ at: submittedAt, by: person.name || m.corretor, text: `Enviou ${document}` }],
    };
}
// PTAM de exemplo: status e comentário da análise já feita pelo Master (quando houver)
function P(id, corretor, courseId, document, submittedAt, status, note = '', analyzedAt = submittedAt) {
    const p = buildPtam(id, MATRICULAS.find(m => m.corretor === corretor && m.courseId === courseId), document, submittedAt);
    if (status !== 'analyzing') {
        Object.assign(p, { status, note });
        p.history.push({ at: analyzedAt, by: 'Ricardo Alves', text: `${PTAM_STATUS[status].label}${note ? `: ${note}` : ''}` });
    }
    PTAM_QUEUE.push(p);
}
P('p1', 'joao.silva',      'x1', 'PTAM_Apto_Moema.pdf',        '28/10/2026', 'analyzing');
P('p2', 'maria.fernandes', 'x1', 'PTAM_Casa_Alphaville.pdf',   '30/10/2026', 'analyzing');
P('p3', 'carlos.eduardo',  'x1', 'PTAM_Terreno_Guarulhos.pdf', '01/11/2026', 'resubmit', 'Faltam as fotos dos comparativos 3 e 4.', '04/11/2026');
P('p4', 'ana.costa',       'x3', 'PTAM_Cobertura_Leblon.pdf',  '25/10/2026', 'completed', '', '29/10/2026');
P('p5', 'roberto.mendes',  'x4', 'PTAM_Sala_Comercial_BH.pdf', '02/11/2026', 'analyzing');
P('p6', 'fernanda.lima',   'x1', 'PTAM_Galpao_Osasco.pdf',     '03/11/2026', 'rejected', 'Método comparativo aplicado sem amostra mínima.', '06/11/2026');
P('p7', 'helena.barbosa',  'x1', 'PTAM_Casa_Perdizes.pdf',     '20/10/2026', 'completed', '', '23/10/2026');
P('p8', 'igor.fontana',    'x1', 'PTAM_Loja_Pinheiros.pdf',    '21/10/2026', 'completed', '', '24/10/2026');
P('p9', 'julia.andrade',   'x1', 'PTAM_Apto_Santana.pdf',      '22/10/2026', 'completed', '', '26/10/2026');
P('p10', 'leandro.veiga',  'x4', 'PTAM_Casa_Pampulha.pdf',     '23/10/2026', 'completed', '', '27/10/2026');

// Relatórios enviados pelos Administradores Regionais ao Master (D-04): fotografias, não mudam depois do envio.
const SENT_REPORTS = [];

// Pedidos do Master para cursos das Regionais (D-02). Preenchido durante a sessão (telas/pedidos.js).
const PEDIDOS = [];

/*
 * Pedidos dos corretores (L-27, proposta a validar). O corretor abre em Meus Pedidos (telas/solicitacoes.js).
 * destino 'master' = cadastro (mudar de Regional, corrigir e-mail); destino 'regional' = curso (nota, prova, outros).
 * Três exemplos: um pendente para o Master e dois já respondidos pela Regional de SP.
 */
const SOLICITACOES = [
    { id: 'sol-ex1', tipo: 'regional', destino: 'master', corretor: 'gustavo.pires', name: 'Gustavo Pires', creci: '206044-F', regional: 'SP', novaRegional: 'RJ', novoEmail: null, courseId: null,
      texto: 'Mudei para o Rio de Janeiro e passei a atuar lá.', status: 'pendente', createdAt: fmtDay(SIM_DAY_START - 2), answeredBy: null, answeredAt: null, resposta: '' },
    { id: 'sol-ex2', tipo: 'nota', destino: 'regional', corretor: 'igor.fontana', name: 'Igor Fontana', creci: '201544-F', regional: 'SP', novaRegional: null, novoEmail: null, courseId: 'x1',
      texto: 'Gostaria que a correção da minha prova fosse conferida.', status: 'recusado', createdAt: fmtDay(SIM_DAY_START - 6), answeredBy: 'Carla Dias', answeredAt: fmtDay(SIM_DAY_START - 5), resposta: 'A prova foi conferida com a folha de respostas, e a nota está correta.' },
    { id: 'sol-ex3', tipo: 'outro', destino: 'regional', corretor: 'monteiro.lobato', name: 'Monteiro Lobato', creci: '123456-F', regional: 'SP', novaRegional: null, novoEmail: null, courseId: null,
      texto: 'O curso de Fotografia vai ter uma nova edição com aula prática?', status: 'aceito', createdAt: fmtDay(SIM_DAY_START - 9), answeredBy: 'Carla Dias', answeredAt: fmtDay(SIM_DAY_START - 8), resposta: 'Ainda não há data. Quando houver, o curso aparece em Todos os Cursos.' },
];

/*
 * Avise-me quando abrir turma: corretores que pediram aviso porque não havia turma com inscrição aberta e vaga.
 * Quando uma turma passa a aceitar a inscrição deles, recebem a notificação e saem da lista (cursos.js).
 * Exemplo: três corretores de SP esperando nova turma de "Vendas de Alto Padrão" (turma lotada).
 */
const LISTA_ESPERA = ['helena.barbosa', 'igor.fontana', 'joao.silva']
    .map((corretor, i) => ({ id: `w${i + 1}`, courseId: 'x2', corretor, since: fmtDay(dayOfIso(`2026-11-${String(20 + i).padStart(2, '0')}`)) }));

// Notificações por perfil. Com "regional", só o usuário daquela Regional vê; com "to", só aquela pessoa (corretores).
const NOTIFS = {
    corretor: [
        { id: 'n1', to: 'monteiro.lobato', icon: 'calendar-clock', title: 'Nova aula liberada', msg: 'Matemática Financeira e HP12C: a Aula 2 já está disponível.', time: 'Hoje, 07:00', read: false },
        { id: 'n2', to: 'monteiro.lobato', icon: 'award', title: 'Certificado disponível', msg: 'Fotografia de Imóveis com Smartphone, 15h.', time: '15/05/2026', read: true },
    ],
    admin_regional: [
        { id: 'n3', icon: 'bar-chart-3', title: 'Novas inscrições', msg: '3 corretores da sua Regional se inscreveram esta semana.', time: 'Hoje, 08:12', read: false },
    ],
    admin_master: [
        { id: 'n4', icon: 'inbox', title: 'Atividades aguardando análise', msg: 'Há trabalhos em PDF de SP e MG esperando análise.', time: 'Ontem, 17:40', read: false },
    ],
};
