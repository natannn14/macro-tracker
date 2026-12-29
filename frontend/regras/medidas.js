// Medidas do corpo: opcionais, com data. Não mexem no herói, no XP nem, sozinhas, nas metas.

export const MEDIDAS_DO_CORPO = {
    peso: { nome: 'Peso', unidade: 'kg', passo: 0.1, min: 30, max: 300, comeco: 70, dica: 'Medir sempre no mesmo horário ajuda a comparar.' },
    braco: { nome: 'Braço', unidade: 'cm', passo: 0.5, min: 15, max: 80, comeco: 32, dica: 'Braço relaxado, na parte mais grossa.' },
    peito: { nome: 'Peito', unidade: 'cm', passo: 0.5, min: 50, max: 200, comeco: 95, dica: 'Fita na linha dos mamilos, sem prender o ar.' },
    cintura: { nome: 'Cintura', unidade: 'cm', passo: 0.5, min: 40, max: 220, comeco: 85, dica: 'Fita na altura do umbigo, sem apertar.' },
    coxa: { nome: 'Coxa', unidade: 'cm', passo: 0.5, min: 25, max: 120, comeco: 55, dica: 'No meio da coxa, em pé.' },
    panturrilha: { nome: 'Panturrilha', unidade: 'cm', passo: 0.5, min: 15, max: 80, comeco: 36, dica: 'Na parte mais grossa, em pé.' },
};

export const registrosDe = ({ medidas }, chave) => medidas[chave] ?? [];

/** Põe o valor nos limites, com uma casa decimal. */
export function acertarMedida(chave, valor) {
    const { min, max } = MEDIDAS_DO_CORPO[chave];
    return Math.round(Math.max(min, Math.min(max, valor)) * 10) / 10;
}

/** Guarda a medida do dia. Registrar de novo no mesmo dia corrige. */
export function registrarMedida(usuario, chave, valor, dia) {
    const outros = registrosDe(usuario, chave).filter((r) => r.dia !== dia);
    const registros = [...outros, { dia, valor: acertarMedida(chave, valor) }].sort((a, b) => a.dia.localeCompare(b.dia));
    return { ...usuario, medidas: { ...usuario.medidas, [chave]: registros } };
}

export function tirarMedida(usuario, chave, dia) {
    return { ...usuario, medidas: { ...usuario.medidas, [chave]: registrosDe(usuario, chave).filter((r) => r.dia !== dia) } };
}
