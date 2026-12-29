// Aba Água.
import { conferirDia, salvar, usuario } from '../dados/estado.js';
import { diaLocal } from '../regras/datas.js';
import { desfazerAgua, registrarAgua } from '../regras/dia.js';
import { formatarNumero } from '../regras/numeros.js';
import { bateuMeta } from '../regras/nutricao.js';
import { $, criar } from './base.js';
import { registrar } from './comemoracao.js';

export function desenharAgua() {
    const { water, metaAgua, goles } = usuario();
    $('agua-total').textContent = `${formatarNumero(water)} L`;
    $('agua-meta').textContent = `de ${formatarNumero(metaAgua)} L`;
    $('agua-falta').textContent = bateuMeta(water, metaAgua) ? 'Meta de hoje batida.' : `Faltam ${formatarNumero(metaAgua - water)} L para a meta.`;
    $('agua-nivel').style.transform = `scaleY(${Math.min(water / metaAgua, 1)})`;
    $('btn-undo-water').hidden = !goles.length;
    $('goles').replaceChildren(...(goles.length
        ? goles.toReversed().map((g) => criar('li', { classe: 'linha' },
            criar('span', { classe: 'num', texto: g.hora }),
            criar('b', { classe: 'num', texto: `${g.litros * 1000} ml` }),
        ))
        : [criar('li', { classe: 'linha', texto: 'Nada registrado ainda.' })]));
}

$('aba-agua').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-litros]');
    if (!botao) return;
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    registrar(registrarAgua(usuario(), Number(botao.dataset.litros), diaLocal(), hora));
});

$('btn-undo-water').addEventListener('click', () => {
    conferirDia();
    salvar(desfazerAgua(usuario()));
});
