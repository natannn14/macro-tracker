// Ajustes: backup, instalar no celular e trocar de perfil.
import { dadosIlegiveis, lembrarPerfil, lerPerfis, trocarPerfis } from '../dados/armazenamento.js';
import { faltaGravar, fecharPerfil, perfisParaBackup } from '../dados/estado.js';
import { lerBackup, montarBackup } from '../regras/backup.js';
import { diaLocal } from '../regras/datas.js';
import { $, avisar, baixar, mostrarTela } from './base.js';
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
    baixar(`shape-hero-backup-${hoje}.json`, JSON.stringify(montarBackup(perfisParaBackup(), hoje), null, 2), 'application/json');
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
    const temDados = dadosIlegiveis() || Object.keys(lerPerfis()).length > 0;
    if (temDados && !confirm(`Restaurar o backup de ${exportadoEm.split('-').reverse().join('/')} (${nomes.join(', ')})?\n\nTudo o que está salvo neste aparelho será substituído.`)) return;

    try {
        trocarPerfis(usuarios);
    } catch {
        return avisar('Não coube no aparelho. Libere espaço e tente de novo. Nada foi alterado.');
    }
    fecharPerfil();
    if (nomes.length > 1 || !abrirPerfilSalvo(nomes[0])) mostrarTela('login');
    avisar('Backup restaurado!');
});

$('btn-logout').addEventListener('click', () => {
    // Quem cancela continua em Ajustes, ao lado do botão de exportar.
    if (faltaGravar() && !confirm('Seus últimos registros não couberam neste aparelho.\n\nSe trocar de perfil agora, eles se perdem. Para guardar, cancele e exporte um backup.')) return;
    $('settings-modal').close();
    fecharPerfil();
    lembrarPerfil(null);
    mostrarTela('login');
    avisar('Escolha ou crie um perfil.');
});
