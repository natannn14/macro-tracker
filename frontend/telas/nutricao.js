// Aba Nutrição.
import { usuario } from '../dados/estado.js';
import { diaLocal } from '../regras/datas.js';
import { REFEICOES_COM_XP, registrarRefeicao } from '../regras/dia.js';
import { arredondar, formatarNumero } from '../regras/numeros.js';
import { calcularKcal, somarMacro, validarRefeicao } from '../regras/nutricao.js';
import { $, criar, encher } from './base.js';
import { registrar } from './comemoracao.js';
import { dataCurta } from './formatos.js';

const DIAS_NA_LISTA = 14;
const CAMPOS_DE_MACRO = ['meal-prot', 'meal-carb', 'meal-fat'];

const somarKcal = (refeicoes) => refeicoes.reduce((soma, r) => soma + calcularKcal(r), 0);

function linhaDeMacro(nome, total, meta) {
    const passou = arredondar(total) > arredondar(meta);
    const cheia = criar('i');
    const barra = criar('div', { classe: 'barra' }, cheia);
    encher(cheia, total / meta);
    const linha = criar('div', { classe: 'macro' },
        criar('div', { classe: 'lado' },
            criar('span', { texto: nome }),
            criar('span', { classe: 'num' },
                criar('b', { texto: formatarNumero(total) }),
                criar('small', { texto: ` / ${formatarNumero(meta)} g` }),
            ),
        ),
        barra,
    );
    if (passou) {
        // Passar da meta é informação, não alerta.
        const marca = criar('span', { classe: 'marca-meta' });
        marca.style.left = `${(meta / total) * 100}%`;
        barra.append(marca);
        linha.append(criar('small', { texto: `Meta batida, ${formatarNumero(total - meta)} g a mais. Sem problema.` }));
    }
    return linha;
}

export function desenharNutricao() {
    const { refeicoes, metaProteina, metaCarbo, metaGordura } = usuario();
    const kcal = somarKcal(refeicoes);
    const metaKcal = calcularKcal({ prot: metaProteina, carbo: metaCarbo, gordura: metaGordura });
    $('kcal-total').textContent = kcal.toLocaleString('pt-BR');
    $('kcal-meta').textContent = `/ ${metaKcal.toLocaleString('pt-BR')} kcal`;
    $('macros').replaceChildren(
        linhaDeMacro('Proteína', somarMacro(refeicoes, 'prot'), metaProteina),
        linhaDeMacro('Carbo', somarMacro(refeicoes, 'carbo'), metaCarbo),
        linhaDeMacro('Gordura', somarMacro(refeicoes, 'gordura'), metaGordura),
    );
    desenharDiasAnteriores();
    if (!refeicoes.length) {
        $('meals-list').replaceChildren(criar('li', { classe: 'linha', texto: 'Nenhuma refeição registrada hoje.' }));
        return;
    }
    $('meals-list').replaceChildren(...refeicoes.map((r) => criar('li', { classe: 'linha' },
        criar('span', {},
            criar('b', { texto: r.nome }),
            criar('small', { texto: `P ${formatarNumero(r.prot)}  C ${formatarNumero(r.carbo)}  G ${formatarNumero(r.gordura)}` }),
        ),
        criar('span', { classe: 'num', texto: `${calcularKcal(r)} kcal` }),
    )));
}

function desenharDiasAnteriores() {
    const dias = usuario().dias.slice(-DIAS_NA_LISTA).reverse();
    $('dias-bloco').hidden = !dias.length;
    $('dias-lista').replaceChildren(...dias.map(({ dia, refeicoes, water }) => {
        const kcal = somarKcal(refeicoes);
        return criar('li', {}, criar('details', {},
            criar('summary', {},
                criar('span', {}, dataCurta(dia), criar('small', { texto: `Proteína ${formatarNumero(somarMacro(refeicoes, 'prot'))} g, água ${formatarNumero(water)} L` })),
                criar('span', { classe: 'num', texto: `${kcal.toLocaleString('pt-BR')} kcal` }),
            ),
            ...(refeicoes.length ? refeicoes.map((r) => criar('div', { classe: 'feito-linha' },
                criar('b', { texto: r.nome }),
                criar('span', { classe: 'num', texto: `${calcularKcal(r)} kcal` }),
            )) : [criar('p', { texto: 'Só água neste dia.' })]),
        ));
    }));
}

// ---------- Registrar refeição ----------

$('btn-add-meal').addEventListener('click', () => {
    ['meal-name', ...CAMPOS_DE_MACRO].forEach((id) => { $(id).value = ''; });
    $('preview-cal').textContent = '0 kcal';
    mostrarErro('');
    $('meal-modal').showModal();
});

CAMPOS_DE_MACRO.forEach((id) => {
    $(id).addEventListener('input', () => {
        const kcal = calcularKcal({
            prot: Number($('meal-prot').value),
            carbo: Number($('meal-carb').value),
            gordura: Number($('meal-fat').value),
        });
        $('preview-cal').textContent = `${kcal} kcal`;
    });
});

/** Campo vazio vale 0; texto que não é número vira NaN e é recusado na validação. */
function lerMacro(id) {
    const campo = $(id);
    if (campo.validity.badInput) return NaN;
    return campo.value === '' ? 0 : Number(campo.value);
}

$('btn-save-meal').addEventListener('click', () => {
    const { erro, refeicao } = validarRefeicao({
        nome: $('meal-name').value,
        prot: lerMacro('meal-prot'),
        carbo: lerMacro('meal-carb'),
        gordura: lerMacro('meal-fat'),
    });
    if (erro) return mostrarErro(erro);

    const resultado = registrarRefeicao(usuario(), refeicao, diaLocal());
    $('meal-modal').close();
    registrar(resultado, resultado.ganho
        ? `Refeição salva: +${resultado.ganho} XP`
        : `Refeição salva. O XP de refeição vai até a ${REFEICOES_COM_XP}ª do dia.`);
});

// O aviso fica dentro da janela: um aviso comum apareceria atrás dela.
function mostrarErro(mensagem) {
    $('meal-error').textContent = mensagem;
}
