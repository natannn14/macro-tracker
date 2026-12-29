// Perfis e treinos de exemplo para os testes.
import { criarPerfil } from '../frontend/regras/perfil.js';

export const HOJE = '2026-12-10'; // quinta-feira
export const LANCHE = { nome: 'Lanche', prot: 10, carbo: 10, gordura: 5 };
export const PLANO = { dias: [0, 1, 3, 4], divisao: 'superior_inferior' }; // segunda, terça, quinta e sexta

/** Perfil recém-criado, de 75 kg (meta de 3 L de água), com o que o teste quiser mudar. */
export function novoPerfil(mudancas = {}) {
    const cadastro = { nome: 'Teste', peso: 75, altura: 1.75, goalType: 'manter', duration: 'medium', equipamentos: ['Academia Completa'] };
    return { ...criarPerfil(cadastro, HOJE), ...mudancas };
}

export const treinoSalvo = (nome, dia, exercicios = []) => ({ nome, dia, inicio: 1, fim: 2, exercicios });
