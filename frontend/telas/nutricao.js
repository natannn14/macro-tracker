// Aba Nutrição: o dia, as refeições de sempre e os dias anteriores. Buscar e registrar fica em comida.js.
import { usuario } from '../dados/estado.js';
import { textoDaPorcao } from '../regras/alimentos.js';
import { formatarNumero } from '../regras/numeros.js';
import { REFEICOES, aproximar, calcularKcal, faixaDaMeta, faixaDeKcal, refeicaoDaHora, refeicoesDeSempre, somarKcal, somarMacro } from '../regras/nutricao.js';
import { $, criar, encher } from './base.js';
import { abrirRegistro, comer, imagemDoAlimento } from './comida.js';
import { dataCurta } from './formatos.js';

const DIAS_NA_LISTA = 14;
const ESPACO_DEPOIS_DA_META = 1.25; // a barra continua depois da meta: passar dela não é o fim

const kcalAproximada = (registros) => `${aproximar(somarKcal(registros)).toLocaleString('pt-BR')} kcal`;

export function desenharNutricao() {
    const { refeicoes, metaProteina, metaCarbo, metaGordura } = usuario();
    const [min, max] = faixaDeKcal(calcularKcal({ prot: metaProteina, carbo: metaCarbo, gordura: metaGordura }));
    $('kcal-total').textContent = aproximar(somarKcal(refeicoes)).toLocaleString('pt-BR');
    $('kcal-meta').textContent = `kcal, de ${min.toLocaleString('pt-BR')} a ${max.toLocaleString('pt-BR')}`;
    $('macros').replaceChildren(
        linhaDeMacro('Proteína', somarMacro(refeicoes, 'prot'), metaProteina),
        linhaDeMacro('Carbo', somarMacro(refeicoes, 'carbo'), metaCarbo),
        linhaDeMacro('Gordura', somarMacro(refeicoes, 'gordura'), metaGordura),
    );
    desenharDeSempre();
    desenharHoje(refeicoes);
    desenharDiasAnteriores();
}

function linhaDeMacro(nome, total, meta) {
    const [min, max] = faixaDaMeta(meta);
    const fim = Math.max(meta * ESPACO_DEPOIS_DA_META, total);
    const faixa = criar('span', { classe: 'meta' });
    faixa.style.left = `${(min / fim) * 100}%`;
    faixa.style.width = `${((max - min) / fim) * 100}%`;
    const cheia = criar('i');
    encher(cheia, total / fim);
    return criar('div', { classe: 'macro' },
        criar('div', { classe: 'lado' },
            criar('span', { texto: nome }),
            criar('span', { classe: 'num' }, criar('b', { texto: Math.round(total) }), criar('small', { texto: ` de ${min} a ${max} g` })),
        ),
        criar('div', { classe: 'barra' }, cheia, faixa),
    );
}

// ---------- De sempre ----------

function desenharDeSempre() {
    const refeicao = refeicaoDaHora(new Date().getHours());
    const grupos = refeicoesDeSempre(usuario(), refeicao);
    $('sempre-bloco').hidden = !grupos.length;
    $('sempre-text').textContent = `O que você costuma comer: ${REFEICOES[refeicao].nome.toLowerCase()}. Um toque e está registrado.`;
    $('sempre-lista').replaceChildren(...grupos.map((registros) => {
        const nomes = registros.map((r) => r.nome).join(', ');
        const botao = criar('button', { rotulo: `Registrar ${nomes}` },
            imagemDoAlimento(registros.length > 2 ? 'prato' : registros[0].icone),
            criar('span', {}, nomes, criar('small', { texto: kcalAproximada(registros) })),
            criar('span', { classe: 'num', texto: '+' }),
        );
        botao.addEventListener('click', () => comer(registros, refeicao, registros.length > 1 ? 'Refeição registrada' : `${nomes} registrado`));
        return botao;
    }));
}

// ---------- Hoje ----------

const detalhe = (r) => (r.medida ? textoDaPorcao(r) : `P ${formatarNumero(r.prot)}  C ${formatarNumero(r.carbo)}  G ${formatarNumero(r.gordura)}`);

function desenharHoje(refeicoes) {
    if (!refeicoes.length) {
        $('refeicoes-hoje').replaceChildren(criar('p', { texto: 'Nada registrado ainda.' }));
        return;
    }
    // Registro antigo não diz a refeição: fica num grupo próprio.
    const grupos = [...Object.entries(REFEICOES).map(([chave, { nome }]) => [nome, refeicoes.filter((r) => r.refeicao === chave)]),
        ['Outros', refeicoes.filter((r) => !r.refeicao)]].filter(([, registros]) => registros.length);
    $('refeicoes-hoje').replaceChildren(...grupos.map(([nome, registros]) => criar('div', { classe: 'refeicao' },
        criar('div', { classe: 'lado' }, criar('h3', { texto: nome }), criar('span', { classe: 'num', texto: kcalAproximada(registros) })),
        criar('ul', { classe: 'lista' }, ...registros.map((r) => {
            const botao = criar('button', { classe: 'linha-botao' },
                imagemDoAlimento(r.icone),
                criar('span', {}, criar('b', { texto: r.nome }), criar('small', { texto: detalhe(r) })),
                criar('span', { classe: 'num', texto: kcalAproximada([r]) }),
            );
            botao.addEventListener('click', () => abrirRegistro(r));
            return criar('li', {}, botao);
        })),
    )));
}

// ---------- Dias anteriores ----------

function desenharDiasAnteriores() {
    const dias = usuario().dias.slice(-DIAS_NA_LISTA).reverse();
    $('dias-bloco').hidden = !dias.length;
    $('dias-lista').replaceChildren(...dias.map(({ dia, refeicoes, water }) => criar('li', {}, criar('details', {},
        criar('summary', {},
            criar('span', {}, dataCurta(dia), criar('small', { texto: `Proteína ${Math.round(somarMacro(refeicoes, 'prot'))} g, água ${formatarNumero(water)} L` })),
            criar('span', { classe: 'num', texto: kcalAproximada(refeicoes) }),
        ),
        ...(refeicoes.length ? refeicoes.map((r) => criar('div', { classe: 'feito-linha' },
            criar('b', { texto: r.nome }),
            criar('span', { classe: 'num', texto: r.medida ? `${textoDaPorcao(r)}, ${kcalAproximada([r])}` : kcalAproximada([r]) }),
        )) : [criar('p', { texto: 'Só água neste dia.' })]),
    ))));
}
