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
    };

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

    return { NACIONAL, TABELA, TELAS, alcance, pode, podeEm, podeVerTela, donoDoCurso };
});
