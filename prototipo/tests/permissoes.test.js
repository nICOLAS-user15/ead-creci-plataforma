/*
 * Testes das permissões por perfil e Regional (js/permissoes.js).
 * Executar: node --test prototipo/tests
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const P = require('../js/permissoes.js');

const corretorSP = { perfil: 'corretor', regional: 'SP' };
const regionalSP = { perfil: 'admin_regional', regional: 'SP' };
const master = { perfil: 'admin_master', regional: null };

test('a tabela do código é a mesma do documento de perfis (seção 2)', () => {
    const doc = fs.readFileSync(path.join(__dirname, '../../docs/perfis-e-entidades.md'), 'utf8');
    const linhas = doc.split(/\r?\n/).filter(l => /^\| .* \| `[a-z]+\.[a-z]+` \|/.test(l));
    const noDoc = {};
    linhas.forEach(l => {
        const cel = l.split('|').slice(1, -1).map(c => c.trim());
        const chave = cel[1].replace(/`/g, '');
        noDoc[chave] = { corretor: cel[2] !== '—', admin_regional: cel[3] !== '—', admin_master: cel[4] !== '—' };
    });
    assert.deepEqual(Object.keys(noDoc).sort(), Object.keys(P.TABELA).sort(), 'as mesmas permissões nos dois lugares');
    for (const [chave, perfis] of Object.entries(noDoc)) {
        for (const [perfil, sim] of Object.entries(perfis)) {
            assert.equal(P.pode(perfil, chave), sim, `${chave} para ${perfil}`);
        }
    }
});

test('corretor vê cursos nacionais e da sua Regional, não os de outras', () => {
    assert.equal(P.podeEm(corretorSP, 'curso.inscrever', P.NACIONAL), true);
    assert.equal(P.podeEm(corretorSP, 'curso.inscrever', 'SP'), true);
    assert.equal(P.podeEm(corretorSP, 'curso.inscrever', 'MG'), false);
});

test('D-01: Regional gerencia só os cursos da sua Regional', () => {
    assert.equal(P.podeEm(regionalSP, 'curso.gerenciar', 'SP'), true);
    assert.equal(P.podeEm(regionalSP, 'curso.gerenciar', 'MG'), false);
    assert.equal(P.podeEm(regionalSP, 'curso.gerenciar', P.NACIONAL), false);
});

test('D-02: Master gerencia direto só os nacionais; nos regionais, só por pedido', () => {
    assert.equal(P.podeEm(master, 'curso.gerenciar', P.NACIONAL), true);
    assert.equal(P.podeEm(master, 'curso.gerenciar', 'SP'), false);
    assert.equal(P.podeEm(master, 'curso.pedir', 'SP'), true);
    assert.equal(P.podeEm(master, 'curso.pedir', P.NACIONAL), false);
    assert.equal(P.podeEm(master, 'curso.listar', 'MG'), true);
});

test('D-03 e PTAM: prova e notas com o Regional; PTAM só com o Master', () => {
    assert.equal(P.podeEm(regionalSP, 'prova.notas', 'SP'), true);
    assert.equal(P.podeEm(regionalSP, 'prova.notas', 'RJ'), false);
    assert.equal(P.pode('admin_master', 'prova.notas'), false);
    assert.equal(P.pode('admin_regional', 'ptam.analisar'), false);
    assert.equal(P.podeEm(master, 'ptam.analisar', 'RJ'), true);
});

test('D-04: Regional envia relatório; Master recebe e gera só dos cursos nacionais', () => {
    assert.equal(P.pode('admin_regional', 'relatorio.enviar'), true);
    assert.equal(P.pode('admin_master', 'relatorio.enviar'), false);
    assert.equal(P.pode('admin_master', 'relatorio.receber'), true);
    assert.equal(P.podeEm(master, 'relatorio.gerar', P.NACIONAL), true);
    assert.equal(P.podeEm(master, 'relatorio.gerar', 'SP'), false);
});

test('telas: cada perfil só abre as suas', () => {
    assert.equal(P.podeVerTela('corretor', 'meus-cursos'), true);
    assert.equal(P.podeVerTela('corretor', 'relatorios'), false);
    assert.equal(P.podeVerTela('admin_regional', 'notas'), true);
    assert.equal(P.podeVerTela('admin_regional', 'admin'), false);
    assert.equal(P.podeVerTela('admin_regional', 'criar-curso'), true);
    assert.equal(P.podeVerTela('admin_master', 'notas'), false);
    assert.equal(P.podeVerTela('admin_master', 'certificados'), false);
    assert.equal(P.podeVerTela('admin_master', 'tela-que-nao-existe'), false);
});

test('dono do curso: Exclusivo é da Regional; Padrão é nacional ou regional', () => {
    assert.equal(P.donoDoCurso({ type: 'exclusivo', regional: 'RJ' }), 'RJ');
    assert.equal(P.donoDoCurso({ type: 'padrao', scope: 'Nacional' }), P.NACIONAL);
    assert.equal(P.donoDoCurso({ type: 'padrao', scope: 'MG' }), 'MG');
});

const CORRETORES = [{ email: 'lucas.almeida', regional: 'SP' }];
const ADMINS = [
    { email: 'helena.prado', perfil: 'admin_regional', regional: 'MG' },
    { email: 'ricardo.alves', perfil: 'admin_master', regional: 'DF' },
];

test('D-06: login confere o e-mail com o perfil e a Regional escolhidos', () => {
    const entra = (perfil, regional, email) => P.conferirAcesso({ perfil, regional, email }, CORRETORES, ADMINS);
    assert.equal(entra('corretor', 'SP', 'lucas.almeida').ok, true);
    assert.equal(entra('corretor', 'SP', 'Lucas.Almeida').ok, true, 'maiúsculas não importam');
    assert.equal(entra('admin_regional', 'MG', 'helena.prado').conta.email, 'helena.prado');
    assert.equal(entra('admin_master', 'DF', 'ricardo.alves').ok, true);
    assert.match(entra('corretor', 'SP', 'fulano').motivo, /cadastro de corretores ativos/);
    assert.match(entra('corretor', 'MG', 'lucas.almeida').motivo, /CRECI-SP/);
    assert.match(entra('admin_master', 'MG', 'helena.prado').motivo,
        /Administrador Master/, 'Regional não entra como Master');
    assert.match(entra('admin_regional', 'SP', 'helena.prado').motivo, /CRECI-MG/);
    assert.equal(entra('admin_regional', 'SP', 'lucas.almeida').ok, false, 'corretor não entra como administrador');
});

test('cadastro de administrador: e-mail único e nunca de corretor', () => {
    const ok = { nome: 'Paulo', email: 'paulo.souza', perfil: 'admin_regional', regional: 'MG' };
    assert.deepEqual(P.validarAdministrador(ok, ADMINS, CORRETORES), []);
    assert.match(P.validarAdministrador({ ...ok, email: 'helena.prado' }, ADMINS, CORRETORES)[0], /já está na lista/);
    assert.match(P.validarAdministrador({ ...ok, email: 'lucas.almeida' }, ADMINS, CORRETORES)[0], /é de um corretor/);
    assert.match(P.validarAdministrador({ ...ok, email: 'paulo@souza' }, ADMINS, CORRETORES)[0], /inválido/);
    assert.equal(P.validarAdministrador({ nome: '', email: '', perfil: '', regional: '' }, ADMINS, CORRETORES).length,
        4);
    assert.deepEqual(P.validarAdministrador(ok, ADMINS, CORRETORES, ['SP', 'MG']), []);
    assert.match(P.validarAdministrador({ ...ok, regional: "X');alert(1);('" }, ADMINS, CORRETORES, ['SP', 'MG'])[0],
        /desconhecida/, 'Regional fora da lista é recusada');
});

test('permissão escrita errada é erro, não "não pode"', () => {
    assert.throws(() => P.pode('corretor', 'curso.inscreve'), /desconhecida/);
});

test('L-27: corretor abre pedido; Master responde os de cadastro e a Regional os de curso da sua Regional', () => {
    assert.equal(P.pode('corretor', 'solicitacao.criar'), true);
    assert.equal(P.pode('admin_regional', 'solicitacao.criar'), false);
    assert.equal(P.pode('admin_master', 'solicitacao.cadastro'), true);
    assert.equal(P.pode('admin_regional', 'solicitacao.cadastro'), false);
    assert.equal(P.podeEm(regionalSP, 'solicitacao.curso', 'SP'), true);
    assert.equal(P.podeEm(regionalSP, 'solicitacao.curso', 'MG'), false);
    assert.equal(P.podeEm(master, 'solicitacao.curso', 'SP'), false);
    assert.equal(P.podeVerTela('corretor', 'meus-pedidos'), true);
    assert.equal(P.podeVerTela('admin_master', 'meus-pedidos'), false);
    assert.equal(P.podeVerTela('corretor', 'pedidos'), false);
});
