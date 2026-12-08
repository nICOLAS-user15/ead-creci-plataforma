/*
 * Quem pode fazer o quê. Cópia fiel da seção 2 de docs/perfis-e-entidades.md.
 * Se uma regra mudar, ela muda primeiro no documento e depois aqui.
 * Não depende da tela: roda no navegador (window.Permissoes) e nos testes do Node.
 */
(function (raiz, fabrica) {
    const modulo = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = modulo;
    else raiz.Permissoes = modulo;
})(this, function () {
    'use strict';

    // Dono de um curso que vale para todas as Regionais
    const NACIONAL = 'NACIONAL';

    /*
     * Alcance de cada permissão:
     *   'sim'               pode, sem depender de Regional
     *   'todas'             em qualquer Regional
     *   'propria'           só na Regional do usuário
     *   'nacional'          só nos cursos nacionais
     *   'nacional+propria'  nos cursos nacionais e nos da Regional do usuário
     *   'regionais'         em qualquer Regional, mas não nos cursos nacionais
     * Perfil ausente na linha = não pode.
     */
    const TABELA = {
        'curso.inscrever':    { corretor: 'nacional+propria' },
        'aula.cursar':        { corretor: 'sim' },
        'certificado.meus':   { corretor: 'sim' },
        'ptam.enviar':        { corretor: 'sim' },
        'curso.listar':       { admin_regional: 'propria', admin_master: 'todas' },
        'curso.gerenciar':    { admin_regional: 'propria', admin_master: 'nacional' },
        'curso.pedir':        { admin_master: 'regionais' },
        'pedido.responder':   { admin_regional: 'propria' },
        'solicitacao.criar':    { corretor: 'sim' },
        'solicitacao.cadastro': { admin_master: 'sim' },
        'solicitacao.curso':    { admin_regional: 'propria' },
        'prova.agendar':      { admin_regional: 'propria' },
        'prova.notas':        { admin_regional: 'propria' },
        'ptam.analisar':      { admin_master: 'todas' },
        'relatorio.gerar':    { admin_regional: 'propria', admin_master: 'nacional' },
        'relatorio.enviar':   { admin_regional: 'propria' },
        'relatorio.receber':  { admin_master: 'sim' },
        'usuarios.gerenciar': { admin_master: 'sim' },
    };

    // Telas da plataforma e as permissões que dão acesso a cada uma (basta uma)
    const TELAS = {
        'catalogo':    ['curso.inscrever', 'curso.listar'],
        'meus-cursos': ['aula.cursar'],
        'certificados':['certificado.meus'],
        'admin':       ['ptam.analisar'],
        'notas':       ['prova.notas'],
        'relatorios':  ['relatorio.gerar', 'relatorio.receber'],
        'criar-curso': ['curso.gerenciar'],
        'usuarios':    ['usuarios.gerenciar'],
        'pedidos':     ['pedido.responder', 'curso.pedir', 'solicitacao.cadastro', 'solicitacao.curso'],
        'meus-pedidos':['solicitacao.criar'],
    };

    const NOME_PERFIL = { corretor: 'corretor', admin_regional: 'Administrador Regional', admin_master: 'Administrador Master' };

    /*
     * Login (D-06): a pessoa escolhe Regional e perfil, como no EAD real, e o e-mail é conferido:
     * corretor no cadastro de corretores ativos (D-07); administradores na lista mantida pelo Master.
     * escolha = { perfil, regional, email } (email sem o @creci.org.br)
     * Devolve { ok: true, conta } ou { ok: false, motivo }.
     */
    function conferirAcesso(escolha, corretores, administradores) {
        const email = String(escolha.email || '').toLowerCase();
        const lista = escolha.perfil === 'corretor' ? corretores : administradores.filter(a => a.perfil === escolha.perfil);
        const conta = lista.find(c => c.email === email);
        if (!conta) {
            return { ok: false, motivo: escolha.perfil === 'corretor'
                ? 'Este e-mail não está no cadastro de corretores ativos. Procure a sua Regional.'
                : `Este e-mail não está cadastrado como ${NOME_PERFIL[escolha.perfil]}.` };
        }
        if (conta.regional !== escolha.regional) {
            return { ok: false, motivo: `Este e-mail está cadastrado na CRECI-${conta.regional}. Volte e escolha essa Regional.` };
        }
        return { ok: true, conta };
    }

    /*
     * Cadastro de administrador pelo Master. Um e-mail não pode ser de corretor e de administrador (seção 3 do documento),
     * nem aparecer duas vezes na lista. Devolve a lista de erros (vazia = pode salvar).
     */
    function validarAdministrador(novo, administradores, corretores) {
        const erros = [];
        const email = String(novo.email || '').toLowerCase();
        if (!String(novo.nome || '').trim()) erros.push('Informe o nome.');
        if (!/^[a-z0-9]+([._][a-z0-9]+)*$/.test(email)) erros.push('E-mail inválido. Use só a parte antes de @creci.org.br, com letras, números, ponto ou sublinhado.');
        else if (administradores.some(a => a.email === email)) erros.push('Este e-mail já está na lista de administradores.');
        else if (corretores.some(c => c.email === email)) erros.push('Este e-mail é de um corretor. O mesmo e-mail não pode ser de corretor e de administrador.');
        if (!['admin_regional', 'admin_master'].includes(novo.perfil)) erros.push('Escolha o perfil.');
        if (!novo.regional) erros.push('Escolha a Regional.');
        return erros;
    }

    function alcance(perfil, acao) {
        if (!TABELA[acao]) throw new Error(`Permissão desconhecida: ${acao}`);
        return TABELA[acao][perfil] || null;
    }

    function pode(perfil, acao) { return !!alcance(perfil, acao); }

    // usuario = { perfil, regional }; dono = NACIONAL ou a sigla da Regional (ex.: 'SP')
    function podeEm(usuario, acao, dono) {
        switch (alcance(usuario.perfil, acao)) {
            case 'sim':
            case 'todas': return true;
            case 'propria': return dono === usuario.regional;
            case 'nacional': return dono === NACIONAL;
            case 'nacional+propria': return dono === NACIONAL || dono === usuario.regional;
            case 'regionais': return dono !== NACIONAL;
            default: return false;
        }
    }

    function podeVerTela(perfil, tela) { return (TELAS[tela] || []).some(acao => pode(perfil, acao)); }

    // Exclusivo é sempre de uma Regional; Padrão é nacional ou de uma Regional (RN-02)
    function donoDoCurso(curso) {
        if (curso.type === 'exclusivo') return curso.regional;
        return curso.scope === 'Nacional' ? NACIONAL : curso.scope;
    }

    return { NACIONAL, TABELA, TELAS, alcance, pode, podeEm, podeVerTela, donoDoCurso, conferirAcesso, validarAdministrador };
});
