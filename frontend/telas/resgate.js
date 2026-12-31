// Quando os dados salvos não abrem: guardar uma cópia, restaurar um backup ou começar de novo.
import { textoSalvo, trocarPerfis } from '../dados/armazenamento.js';
import { fecharPerfil } from '../dados/estado.js';
import { diaLocal } from '../regras/datas.js';
import { $, avisar, baixar, mostrarTela } from './base.js';

export function mostrarResgate() {
    fecharPerfil();
    mostrarTela('resgate');
}

$('btn-resgate-copia').addEventListener('click', () => {
    baixar(`shape-hero-dados-${diaLocal()}.txt`, textoSalvo(), 'text/plain');
    avisar('Cópia gerada. Guarde antes de apagar qualquer coisa.');
});

$('btn-resgate-restaurar').addEventListener('click', () => $('import-file').click());

$('btn-resgate-apagar').addEventListener('click', () => {
    if (!confirm('Apagar tudo o que está salvo neste aparelho?\n\nSem uma cópia, não dá para recuperar.')) return;
    try {
        trocarPerfis({});
    } catch {
        return avisar('Não consegui apagar. Libere espaço no celular e tente de novo.');
    }
    mostrarTela('login');
});
