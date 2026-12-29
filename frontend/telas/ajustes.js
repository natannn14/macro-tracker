// Ajustes: backup, instalar no celular e trocar de perfil.
import { lembrarPerfil, lerPerfis, trocarPerfis } from '../dados/armazenamento.js';
import { fecharPerfil } from '../dados/estado.js';
import { lerBackup, montarBackup } from '../regras/backup.js';
import { diaLocal } from '../regras/datas.js';
import { $, avisar, mostrarTela } from './base.js';
import { abrirPerfilSalvo } from './navegacao.js';

$('btn-open-settings').addEventListener('click', () => $('settings-modal').showModal());

// O Chrome avisa quando dá para instalar. O botão fica em Ajustes, sem interromper.
let convite = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    convite = e;
    $('btn-install').hidden = false;
});
$('btn-install').addEventListener('click', () => {
    convite?.prompt();
    convite = null;
    $('btn-install').hidden = true;
    $('settings-modal').close();
});

$('btn-export').addEventListener('click', () => {
    const hoje = diaLocal();
    const arquivo = new Blob([JSON.stringify(montarBackup(lerPerfis(), hoje), null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(arquivo);
    link.download = `shape-hero-backup-${hoje}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    $('settings-modal').close();
    avisar('Backup gerado. Guarde uma cópia fora do celular.');
});

// O mesmo seletor de arquivo serve à tela de entrada e aos ajustes.
$('btn-import').addEventListener('click', () => $('import-file').click());
$('btn-import-login').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async (e) => {
    const [arquivo] = e.target.files;
    if (!arquivo) return;
    const { erro, usuarios, exportadoEm } = lerBackup(await arquivo.text());
    e.target.value = ''; // permite escolher o mesmo arquivo de novo
    $('settings-modal').close();
    if (erro) return avisar(erro);

    const nomes = Object.keys(usuarios);
    const temDados = Object.keys(lerPerfis()).length > 0;
    if (temDados && !confirm(`Restaurar o backup de ${exportadoEm.split('-').reverse().join('/')} (${nomes.join(', ')})?\n\nTudo o que está salvo neste aparelho será substituído.`)) return;

    trocarPerfis(usuarios);
    fecharPerfil();
    if (nomes.length > 1 || !abrirPerfilSalvo(nomes[0])) mostrarTela('login');
    avisar('Backup restaurado!');
});

$('btn-logout').addEventListener('click', () => {
    $('settings-modal').close();
    fecharPerfil();
    lembrarPerfil(null);
    mostrarTela('login');
    avisar('Escolha ou crie um perfil.');
});
