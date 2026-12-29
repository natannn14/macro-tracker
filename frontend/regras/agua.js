// Água: registrar, corrigir, tirar e ajustar a meta.
import { pagarMissoes, virarDia } from './dia.js';

/** Limites de um registro e da meta, em litros. O passo é o de cada toque em − e +. */
export const GOLE = { min: 0.05, max: 1.5, passo: 0.05 };
export const META_DE_AGUA = { min: 1, max: 6, passo: 0.25 };

// Duas casas: 0,25 L não pode virar 0,3.
const arredondarLitros = (litros) => Math.round(litros * 100) / 100;

/** Põe o valor num passo válido: 0.33 -> 0.35 para um gole. */
export function encaixar(litros, { min, max, passo }) {
    return arredondarLitros(Math.max(min, Math.min(max, Math.round(litros / passo) * passo)));
}

export function registrarAgua(usuario, litros, hoje, hora = '') {
    const doDia = virarDia(usuario, hoje);
    return pagarMissoes({
        ...doDia,
        water: arredondarLitros(doDia.water + litros),
        goles: [...doDia.goles, { hora, litros }],
    });
}

/** Muda a quantidade de um registro de hoje. Se a correção chega perto da meta, a missão é paga. */
export function corrigirGole(usuario, gole, litros) {
    if (!usuario.goles.includes(gole)) return { usuario, concluidas: [] };
    return pagarMissoes({
        ...usuario,
        water: Math.max(0, arredondarLitros(usuario.water - gole.litros + litros)),
        goles: usuario.goles.map((g) => (g === gole ? { ...g, litros } : g)),
    });
}

/** Tira um registro de hoje. O XP já ganho fica, e a missão não paga de novo no mesmo dia. */
export function tirarGole(usuario, gole) {
    if (!usuario.goles.includes(gole)) return usuario;
    return {
        ...usuario,
        water: Math.max(0, arredondarLitros(usuario.water - gole.litros)),
        goles: usuario.goles.filter((g) => g !== gole),
    };
}

export function mudarMetaDeAgua(usuario, litros) {
    return pagarMissoes({ ...usuario, metaAgua: encaixar(litros, META_DE_AGUA) });
}
