import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { dadosIlegiveis, guardarPerfil, lerPerfil, lerPerfis, textoSalvo } from '../frontend/dados/armazenamento.js';
import { aoTentarGravar, faltaGravar, fecharPerfil, perfisParaBackup, recarregar, salvar, usuario } from '../frontend/dados/estado.js';
import { novoPerfil } from './ajudantes.js';

// Um localStorage de mentira, que também sabe ficar cheio.
let guardado = new Map();
let cheio = false;
globalThis.localStorage = {
    getItem: (chave) => guardado.get(chave) ?? null,
    removeItem: (chave) => guardado.delete(chave),
    setItem(chave, valor) {
        if (cheio) throw new Error('QuotaExceededError');
        guardado.set(chave, String(valor));
    },
};

beforeEach(() => {
    guardado = new Map();
    cheio = false;
    fecharPerfil();
    aoTentarGravar(() => {});
});

test('nomes que existem em todo objeto não acham um perfil que não há', () => {
    for (const nome of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) assert.equal(lerPerfil(nome), undefined, nome);
    guardarPerfil(novoPerfil({ nome: '__proto__' }));
    guardarPerfil(novoPerfil({ nome: 'constructor' }));
    assert.deepEqual(Object.keys(lerPerfis()), ['__proto__', 'constructor']);
    assert.equal(lerPerfil('__proto__').nome, '__proto__');
});

test('dados ilegíveis são percebidos e nunca gravados por cima', () => {
    for (const estragado of ['{"Ana":{', 'null', '[1]', '7']) {
        guardado.set('esh_users', estragado);
        assert.ok(dadosIlegiveis(), estragado);
        salvar(novoPerfil());
        assert.equal(textoSalvo(), estragado);
    }
});

test('com o aparelho cheio, avisa, segue na memória e o backup leva o que não coube', () => {
    const avisos = [];
    aoTentarGravar((deuCerto) => avisos.push(deuCerto));
    salvar(novoPerfil({ water: 1 }));
    cheio = true;
    salvar({ ...usuario(), water: 2 });
    assert.deepEqual(avisos, [true, false]);
    assert.equal(usuario().water, 2);
    assert.equal(perfisParaBackup().Teste.water, 2);
    assert.equal(recarregar(), null); // não troca a memória pelo que ficou velho no aparelho
    assert.equal(usuario().water, 2);
});

test('o que outra janela gravou é trazido antes da próxima mudança', () => {
    salvar(novoPerfil());
    const aqui = usuario();
    assert.equal(recarregar(), null);
    assert.equal(usuario(), aqui); // sem mudança, os mesmos objetos
    guardarPerfil({ ...lerPerfil('Teste'), water: 0.5 });
    assert.equal(recarregar(), 'mudou');
    salvar({ ...usuario(), water: usuario().water + 1 });
    assert.equal(lerPerfil('Teste').water, 1.5);
    guardado.set('esh_users', '{}');
    assert.equal(recarregar(), 'sumiu');
    assert.equal(usuario(), null);
});

test('antes de trocar de perfil, tenta gravar de novo e diz se algo ainda se perderia', () => {
    assert.equal(faltaGravar(), false); // sem perfil aberto
    salvar(novoPerfil({ water: 1 }));
    assert.equal(faltaGravar(), false);
    cheio = true;
    salvar({ ...usuario(), water: 2 });
    assert.equal(faltaGravar(), true);
    assert.equal(usuario().water, 2); // perguntar não descarta nada
    assert.equal(lerPerfil('Teste').water, 1);
    cheio = false;
    assert.equal(faltaGravar(), false);
    assert.equal(lerPerfil('Teste').water, 2);
});

test('ao fechar o perfil, o aviso de que não deu para salvar some', () => {
    const avisos = [];
    aoTentarGravar((deuCerto) => avisos.push(deuCerto));
    cheio = true;
    salvar(novoPerfil());
    fecharPerfil();
    assert.deepEqual(avisos, [false, true]);
});
