// Catálogo de exercícios: só dados e consultas simples.
// Os desenhos são do Everkinetic (CC BY-SA 4.0): veja desenhos/CREDITOS.md.

/**
 * Famílias: exercícios com o mesmo movimento dividem o passo 2, o passo 3 e o erro comum.
 * `verbo` é o que o segundo quadro do desenho mostra.
 */
const FAMILIAS = {
    supino: ['Desça', 'Desça o peso devagar até a linha do peito, com os cotovelos um pouco fechados.', 'Empurre até esticar os braços, sem tirar o quadril do banco.', 'quicar o peso no peito', 'Se só sobe com o quique, tire carga. Com barra e sem ajuda, use as travas de segurança.'],
    empurrar: ['Empurre', 'Empurre até quase esticar os braços.', 'Volte devagar até sentir o peito alongar.', 'descolar as costas do encosto', 'Se as costas saem, a carga está alta. Diminua e mantenha o peito aberto.'],
    crucifixo: ['Abra', 'Abra os braços devagar, com os cotovelos levemente dobrados.', 'Feche como num abraço, até as mãos quase se encontrarem.', 'descer demais', 'Pare quando os braços chegarem na altura do peito. Passar disso força o ombro.'],
    fechar: ['Feche', 'Feche os braços à frente do peito, como num abraço.', 'Volte devagar, sem deixar o peso te puxar.', 'usar o embalo do corpo', 'Só os braços se mexem. Se precisa balançar, diminua a carga.'],
    flexao: ['Desça', 'Desça com o corpo reto, até o peito quase tocar o chão.', 'Empurre o chão até esticar os braços.', 'deixar o quadril cair', 'Aperte a barriga e o bumbum. Se não conseguir, apoie os joelhos no chão.'],
    paralela: ['Desça', 'Desça devagar até os cotovelos dobrarem perto de 90 graus.', 'Empurre até esticar os braços, sem balançar.', 'descer além do que o ombro aguenta', 'Pare quando sentir o ombro repuxar. A amplitude aumenta com o tempo.'],
    pullover: ['Leve para trás', 'Leve o peso para trás da cabeça, com os cotovelos levemente dobrados.', 'Traga de volta até a linha do peito.', 'arquear demais as costas', 'Mantenha a barriga firme. Se a lombar sai do banco, vá só até onde consegue.'],
    puxada: ['Puxe', 'Puxe a barra até o alto do peito, levando os cotovelos para baixo.', 'Volte devagar até esticar os braços.', 'jogar o corpo para trás', 'Incline só um pouco e deixe o tronco parado. Quem puxa são as costas.'],
    barraFixa: ['Suba', 'Suba até o queixo passar da barra.', 'Desça devagar até esticar os braços.', 'subir no balanço', 'Comece parado a cada repetição. Se for difícil, use elástico ou a puxada na máquina.'],
    remada: ['Puxe', 'Puxe levando os cotovelos para trás, até o peso chegar perto da barriga.', 'Volte devagar, sem arredondar as costas.', 'puxar com o corpo todo', 'O tronco fica parado. Se precisa do tranco, tire carga.'],
    encolher: ['Suba', 'Suba os ombros em direção às orelhas.', 'Segure um segundo e desça devagar.', 'girar os ombros', 'O movimento é só para cima e para baixo.'],
    desenvolvimento: ['Suba', 'Empurre para cima até quase esticar os braços.', 'Desça devagar até a altura das orelhas.', 'arquear a lombar', 'Aperte a barriga. Se as costas curvam, diminua a carga.'],
    elevacao: ['Levante', 'Levante até a altura dos ombros, com os cotovelos levemente dobrados.', 'Desça devagar, controlando o peso.', 'subir no embalo', 'Se o corpo balança, pegue menos peso. Aqui se usa carga leve mesmo.'],
    remadaAlta: ['Puxe', 'Puxe para cima, com os cotovelos guiando o movimento.', 'Pare na altura do peito e desça devagar.', 'subir as mãos acima dos ombros', 'Pare com os cotovelos na altura dos ombros. Acima disso, incomoda a articulação.'],
    abrir: ['Abra', 'Abra os braços para os lados, apertando as costas entre os ombros.', 'Volte devagar, sem deixar o peso cair.', 'usar carga demais', 'É um músculo pequeno. Prefira pouco peso e movimento limpo.'],
    rosca: ['Suba', 'Suba o peso dobrando só os cotovelos.', 'Desça devagar até quase esticar os braços.', 'balançar o corpo para subir', 'Se precisa do embalo, tire carga. Os cotovelos ficam parados.'],
    esticar: ['Estique', 'Estique os braços, mexendo só os antebraços.', 'Volte devagar até dobrar os cotovelos de novo.', 'abrir os cotovelos', 'Mantenha os cotovelos parados e apontando para o mesmo lugar.'],
    testa: ['Dobre', 'Dobre só os cotovelos e desça o peso devagar para perto da cabeça.', 'Estique os braços, sem mexer os ombros.', 'mexer o braço inteiro', 'Do ombro ao cotovelo, fica parado. Só o antebraço se move.'],
    agachamento: ['Desça', 'Desça como quem senta numa cadeira, com os joelhos na direção das pontas dos pés.', 'Suba empurrando o chão com o pé inteiro.', 'tirar o calcanhar do chão', 'Desça só até onde o pé fica inteiro apoiado. A profundidade melhora com o tempo.'],
    legPress: ['Desça', 'Dobre os joelhos e traga a plataforma até perto de 90 graus.', 'Empurre com o pé inteiro, sem travar os joelhos no fim.', 'tirar o quadril do banco', 'Se o bumbum levanta, você desceu demais. Diminua a descida.'],
    afundo: ['Desça', 'Dê um passo e desça até o joelho de trás quase tocar o chão.', 'Empurre o chão com o pé da frente para voltar. Faça as repetições com cada perna.', 'cair para a frente', 'Mantenha o tronco reto e dê um passo maior.'],
    subirBanco: ['Suba', 'Apoie o pé inteiro no banco e suba usando essa perna.', 'Desça devagar e repita. Faça as repetições com cada perna.', 'dar impulso com o pé de baixo', 'Quem trabalha é a perna que está em cima. Use um banco mais baixo se precisar.'],
    extensora: ['Estique', 'Estique os joelhos até as pernas ficarem retas.', 'Desça devagar, sem deixar o peso bater.', 'chutar o peso', 'Suba controlando. Se precisa do chute, tire carga.'],
    flexora: ['Dobre', 'Dobre os joelhos, puxando os calcanhares para perto do bumbum.', 'Volte devagar até quase esticar as pernas.', 'levantar o quadril', 'Mantenha o quadril apoiado. Se ele sobe, diminua a carga.'],
    fecharPernas: ['Feche', 'Aproxime as pernas, apertando a parte de dentro das coxas.', 'Abra devagar, sem deixar o peso te puxar.', 'abrir rápido demais', 'A volta controlada é metade do exercício.'],
    abrirPernas: ['Abra', 'Afaste as pernas, fazendo força com a lateral do bumbum.', 'Volte devagar, sem deixar o peso bater.', 'balançar o tronco', 'Fique com as costas no encosto e mexa só as pernas.'],
    terra: ['Suba', 'Empurre o chão e suba com o peso perto das pernas, até ficar em pé.', 'Desça levando o quadril para trás, com as costas retas.', 'arredondar as costas', 'Peito aberto e barriga firme. Se as costas curvam, pare a série e tire carga.'],
    stiff: ['Desça', 'Leve o quadril para trás e desça o peso rente às pernas, com os joelhos quase retos.', 'Suba apertando o bumbum, até ficar em pé.', 'arredondar as costas', 'Desça só até sentir a parte de trás da coxa alongar.'],
    ponte: ['Suba', 'Suba o quadril apertando o bumbum, até o corpo formar uma linha reta.', 'Segure um segundo e desça devagar.', 'subir com a lombar', 'Se sente nas costas, suba um pouco menos e aperte mais o bumbum.'],
    coice: ['Leve para trás', 'Leve a perna para trás, apertando o bumbum.', 'Volte devagar. Faça as repetições com cada perna.', 'arquear as costas', 'A perna sobe pouco mesmo. O tronco fica parado.'],
    lombar: ['Suba', 'Suba o tronco até ficar alinhado com as pernas.', 'Desça devagar, sem soltar o corpo.', 'subir além da linha do corpo', 'Pare quando o corpo ficar reto. Passar disso aperta a lombar.'],
    panturrilha: ['Suba', 'Suba na ponta dos pés o mais alto que conseguir.', 'Segure um segundo e desça até sentir alongar.', 'fazer rápido e curto', 'Movimento completo e sem pressa vale mais do que muito peso.'],
    abdominal: ['Suba', 'Tire os ombros do chão, soltando o ar e apertando a barriga.', 'Desça devagar, sem relaxar no fim.', 'puxar o pescoço com as mãos', 'As mãos só apoiam a cabeça. Olhe para o teto.'],
    abdominalPolia: ['Dobre', 'Dobre a barriga, levando os cotovelos em direção às coxas.', 'Volte devagar, sem deixar o peso te puxar.', 'puxar com os braços', 'As mãos só seguram a corda. Quem dobra é a barriga.'],
    pulldown: ['Puxe', 'Puxe a barra até as coxas, com os braços quase retos.', 'Volte devagar até a altura da cabeça.', 'dobrar os cotovelos', 'Se dobra, vira tríceps. Diminua a carga e pense em puxar com as costas.'],
    pike: ['Desça', 'Dobre os cotovelos e leve a cabeça em direção ao chão, entre as mãos.', 'Empurre o chão até esticar os braços.', 'baixar o quadril', 'Mantenha o quadril alto. Se cair, vira uma flexão comum.'],
    swing: ['Balance', 'Jogue o quadril para a frente e deixe o peso subir até a altura do peito.', 'Deixe o peso voltar entre as pernas, dobrando o quadril e não as costas.', 'levantar com os braços', 'Os braços só acompanham. A força vem do quadril e do bumbum.'],
    abducaoDeitado: ['Suba', 'Suba a perna de cima, sem girar o quadril.', 'Desça devagar. Faça as repetições com cada perna.', 'virar o corpo para trás', 'Mantenha um quadril em cima do outro. A perna sobe pouco mesmo.'],
    empurrarBaixo: ['Empurre', 'Empurre as alças para baixo até quase esticar os braços.', 'Volte devagar, com os cotovelos perto do corpo.', 'encolher os ombros', 'Mantenha os ombros longe das orelhas. Se sobem, diminua a carga.'],
    remadaInvertida: ['Suba', 'Puxe o peito até a barra, com o corpo reto.', 'Desça devagar até esticar os braços.', 'deixar o quadril cair', 'Aperte a barriga e o bumbum. Dobrar os joelhos deixa mais fácil.'],
    supinoChao: ['Desça', 'Desça a barra até os braços encostarem de leve no chão.', 'Empurre até esticar os braços.', 'bater os cotovelos no chão', 'Desça devagar e pare um instante antes de subir.'],
    abdominalPernas: ['Suba', 'Suba as pernas usando a força da barriga.', 'Desça devagar, sem encostar os pés no chão.', 'tirar a lombar do chão', 'Se as costas levantam, desça menos as pernas.'],
};

// Equipamento que a pessoa precisa ter, a partir do tipo.
const EQUIP_DO_TIPO = { máquina: 'academia', polia: 'academia', smith: 'academia', barra: 'barra', halteres: 'halteres', kettlebell: 'kettlebell', corpo: 'corpo' };

export const TIPOS = {
    barra: 'Barra', halteres: 'Halteres', máquina: 'Máquina', polia: 'Polia', smith: 'Smith', corpo: 'Peso do corpo', kettlebell: 'Kettlebell',
};

// `extra`: `equip` quando o tipo não basta, `nota` quando o desenho é de uma variação, `webp` para desenho sem versão vetorial.
const ex = (nome, grupo, tipo, reps, series, descanso, passo, desenho, familia, preparo, extra = {}) => ({
    nome, grupo, tipo, equip: extra.equip ?? EQUIP_DO_TIPO[tipo], reps, series, descanso, passo, desenho, familia, preparo, nota: extra.nota, imagem: extra.webp ? 'webp' : 'svg',
});
const ACADEMIA = { equip: 'academia' };
const WEBP = { webp: true };

// Em cada grupo, a ordem é a de preferência ao montar treinos: os primeiros são os mais usados.
// `passo` é quanto os botões -/+ mudam a carga (kg).
export const EXERCICIOS = [
    // ---------- Peito ----------
    ex('Supino reto', 'peito', 'barra', 8, 4, 120, 2.5, '0042', 'supino', 'Deite com os olhos embaixo da barra e os pés firmes no chão.', ACADEMIA),
    ex('Supino inclinado com halteres', 'peito', 'halteres', 10, 3, 90, 2, '0061', 'supino', 'Ajuste o banco um pouco inclinado e comece com os braços esticados.'),
    ex('Crucifixo com halteres', 'peito', 'halteres', 12, 3, 60, 2, '0056', 'crucifixo', 'Deite no banco com os halteres acima do peito e as palmas se olhando.'),
    ex('Supino no chão com barra', 'peito', 'barra', 8, 4, 120, 2.5, null, 'supinoChao', 'Deite no chão com os joelhos dobrados e a barra acima do peito.'),
    ex('Flexão de braço', 'peito', 'corpo', 12, 3, 90, 2.5, '0077', 'flexao', 'Mãos no chão, um pouco mais abertas que os ombros.'),
    ex('Flexão com pés elevados', 'peito', 'corpo', 10, 3, 90, 2.5, '0075', 'flexao', 'Apoie os pés num banco e as mãos no chão.'),
    ex('Supino com halteres', 'peito', 'halteres', 10, 3, 90, 2, '0055', 'supino', 'Deite no banco reto com os halteres acima do peito.'),
    ex('Supino inclinado com barra', 'peito', 'barra', 8, 4, 120, 2.5, '0043', 'supino', 'Banco inclinado, barra acima da parte alta do peito.', ACADEMIA),
    ex('Supino declinado com barra', 'peito', 'barra', 8, 3, 120, 2.5, '0051', 'supino', 'Prenda os pés no banco declinado e segure a barra acima do peito.', ACADEMIA),
    ex('Supino declinado com halteres', 'peito', 'halteres', 10, 3, 90, 2, '0052', 'supino', 'Prenda os pés no banco declinado, halteres acima do peito.', ACADEMIA),
    ex('Supino inclinado pegada neutra', 'peito', 'halteres', 10, 3, 90, 2, '0059', 'supino', 'Banco inclinado, halteres com as palmas se olhando.'),
    ex('Supino no Smith', 'peito', 'smith', 10, 3, 90, 5, '0078', 'supino', 'Centralize o banco embaixo da barra e destrave girando os punhos.'),
    ex('Supino inclinado no Smith', 'peito', 'smith', 10, 3, 90, 5, '0081', 'supino', 'Banco inclinado, com a barra descendo na parte alta do peito.'),
    ex('Supino máquina', 'peito', 'máquina', 10, 3, 90, 5, '0066', 'empurrar', 'Ajuste o banco para as mãos ficarem na altura do peito.'),
    ex('Supino inclinado máquina', 'peito', 'máquina', 10, 3, 90, 5, '0084', 'empurrar', 'Costas no encosto e mãos na altura da parte alta do peito.', WEBP),
    ex('Supino declinado máquina', 'peito', 'máquina', 10, 3, 90, 5, '0085', 'empurrar', 'Costas no encosto e mãos na altura da parte baixa do peito.'),
    ex('Voador (peck deck)', 'peito', 'máquina', 12, 3, 60, 5, '0047', 'fechar', 'Costas no encosto e cotovelos na altura do peito.', WEBP),
    ex('Crossover', 'peito', 'polia', 12, 3, 60, 2.5, '0048', 'fechar', 'Entre as polias, dê um passo à frente e incline um pouco o corpo.'),
    ex('Crucifixo inclinado', 'peito', 'halteres', 12, 3, 60, 2, '0062', 'crucifixo', 'Banco inclinado, halteres acima do peito e palmas se olhando.'),
    ex('Crucifixo declinado', 'peito', 'halteres', 12, 3, 60, 2, '0053', 'crucifixo', 'Prenda os pés no banco declinado, halteres acima do peito.', ACADEMIA),
    ex('Crucifixo na polia', 'peito', 'polia', 12, 3, 60, 2.5, '0057', 'crucifixo', 'Deite entre as polias baixas, com uma alça em cada mão.'),
    ex('Paralelas para peito', 'peito', 'corpo', 8, 3, 120, 2.5, '0054', 'paralela', 'Apoie-se nas barras e incline o tronco um pouco à frente.', ACADEMIA),
    ex('Pullover com halter', 'peito', 'halteres', 12, 3, 60, 2, '0046', 'pullover', 'Deitado, segure um halter com as duas mãos acima do peito.'),
    ex('Pullover com barra', 'peito', 'barra', 12, 3, 60, 2.5, '0045', 'pullover', 'Deitado no banco, barra acima do peito.', ACADEMIA),

    // ---------- Costas ----------
    ex('Remada curvada', 'costas', 'barra', 8, 4, 120, 2.5, '0028', 'remada', 'Joelhos levemente dobrados, tronco inclinado e costas retas.'),
    ex('Puxada alta', 'costas', 'polia', 10, 3, 90, 5, '0097', 'puxada', 'Prenda as coxas no apoio e segure a barra aberta.', WEBP),
    ex('Remada baixa', 'costas', 'polia', 10, 3, 90, 5, '0025', 'remada', 'Sentado, joelhos levemente dobrados e costas retas.'),
    ex('Barra fixa', 'costas', 'corpo', 6, 3, 120, 2.5, '0087', 'barraFixa', 'Segure a barra um pouco mais aberto que os ombros.', ACADEMIA),
    ex('Remada unilateral', 'costas', 'halteres', 10, 3, 90, 2, '0024', 'remada', 'Apoie um joelho e uma mão no banco, com as costas retas.'),
    ex('Remada com kettlebell', 'costas', 'kettlebell', 10, 3, 90, 4, '0024', 'remada', 'Apoie uma mão num banco, com as costas retas.', { nota: 'Desenho com halter. O movimento é o mesmo.' }),
    ex('Remada invertida', 'costas', 'corpo', 10, 3, 90, 2.5, '0086', 'remadaInvertida', 'Pendure-se embaixo de uma barra baixa e firme, com o corpo reto.'),
    ex('Puxada pegada invertida', 'costas', 'polia', 10, 3, 90, 5, '0095', 'puxada', 'Segure a barra com as palmas viradas para você.'),
    ex('Puxada com triângulo', 'costas', 'polia', 10, 3, 90, 5, '0096', 'puxada', 'Use o puxador em V e prenda as coxas no apoio.'),
    ex('Barra fixa pegada fechada', 'costas', 'corpo', 6, 3, 120, 2.5, '0089', 'barraFixa', 'Segure a barra com as palmas viradas para você.', { ...ACADEMIA, ...WEBP }),
    ex('Barra fixa pegada neutra', 'costas', 'corpo', 6, 3, 120, 2.5, '0090', 'barraFixa', 'Segure as alças com as palmas se olhando.', ACADEMIA),
    ex('Remada curvada invertida', 'costas', 'barra', 8, 3, 120, 2.5, '0026', 'remada', 'Como a remada curvada, com as palmas para a frente.'),
    ex('Remada cavalinho', 'costas', 'barra', 8, 3, 120, 5, '0029', 'remada', 'Suba na base da barra T, joelhos dobrados e costas retas.', ACADEMIA),
    ex('Remada no Smith', 'costas', 'smith', 10, 3, 90, 5, '0022', 'remada', 'Tronco inclinado, costas retas e barra na frente das coxas.'),
    ex('Pulldown com braços retos', 'costas', 'polia', 12, 3, 60, 2.5, '0092', 'pulldown', 'Em pé, segure a barra da polia alta com os braços quase retos.'),

    // ---------- Ombros ----------
    ex('Desenvolvimento com halteres', 'ombros', 'halteres', 10, 3, 90, 2, '0012', 'desenvolvimento', 'Sentado, halteres na altura das orelhas.', WEBP),
    ex('Elevação lateral', 'ombros', 'halteres', 15, 3, 60, 1, '0018', 'elevacao', 'Em pé, halteres ao lado do corpo.'),
    ex('Desenvolvimento com barra', 'ombros', 'barra', 8, 3, 120, 2.5, '0011', 'desenvolvimento', 'Barra na altura do queixo, mãos um pouco mais abertas que os ombros.', WEBP),
    ex('Desenvolvimento com kettlebell', 'ombros', 'kettlebell', 8, 3, 90, 4, '0038', 'desenvolvimento', 'Em pé, peso na altura do ombro. Faça um braço de cada vez.', { nota: 'Desenho com halter. O movimento é o mesmo.' }),
    ex('Flexão pike', 'ombros', 'corpo', 8, 3, 90, 2.5, null, 'pike', 'Mãos e pés no chão, quadril alto, corpo em V invertido.'),
    ex('Desenvolvimento máquina', 'ombros', 'máquina', 10, 3, 90, 5, '0003', 'desenvolvimento', 'Costas no encosto e mãos na altura das orelhas.', WEBP),
    ex('Desenvolvimento Arnold', 'ombros', 'halteres', 10, 3, 90, 2, '0006', 'desenvolvimento', 'Comece com as palmas viradas para você e gire enquanto sobe.', WEBP),
    ex('Desenvolvimento militar sentado', 'ombros', 'barra', 8, 3, 120, 2.5, '0004', 'desenvolvimento', 'Sentado com apoio nas costas, barra na altura do queixo.', ACADEMIA),
    ex('Desenvolvimento com um braço', 'ombros', 'halteres', 10, 3, 60, 2, '0038', 'desenvolvimento', 'Em pé, barriga firme, um halter na altura do ombro.'),
    ex('Elevação frontal com halteres', 'ombros', 'halteres', 12, 3, 60, 1, '0033', 'elevacao', 'Em pé, halteres na frente das coxas.'),
    ex('Elevação frontal na polia', 'ombros', 'polia', 12, 3, 60, 2.5, '0008', 'elevacao', 'De costas para a polia baixa, uma alça na mão.'),
    ex('Elevação lateral curvada na polia', 'ombros', 'polia', 15, 3, 60, 2.5, '0017', 'abrir', 'Tronco inclinado, segure a alça da polia do lado oposto.'),
    ex('Crucifixo inverso', 'ombros', 'halteres', 15, 3, 60, 1, '0032', 'abrir', 'Tronco inclinado, com a testa apoiada no banco.'),
    ex('Crucifixo inverso deitado', 'ombros', 'halteres', 15, 3, 60, 1, '0023', 'abrir', 'Deite de barriga para baixo no banco, braços pendurados.'),
    ex('Crucifixo inverso na polia', 'ombros', 'polia', 15, 3, 60, 2.5, '0035', 'abrir', 'Sentado e inclinado, com uma alça em cada mão, cruzadas.'),
    ex('Remada alta com barra', 'ombros', 'barra', 12, 3, 60, 2.5, '0014', 'remadaAlta', 'Em pé, barra na frente das coxas.'),
    ex('Remada alta com halteres', 'ombros', 'halteres', 12, 3, 60, 2, '0016', 'remadaAlta', 'Em pé, halteres na frente das coxas.'),
    ex('Remada alta na polia', 'ombros', 'polia', 12, 3, 60, 2.5, '0015', 'remadaAlta', 'Em pé, de frente para a polia baixa.'),
    ex('Remada alta no Smith', 'ombros', 'smith', 12, 3, 60, 5, '0013', 'remadaAlta', 'Em pé, barra do Smith na frente das coxas.'),

    // ---------- Trapézio ----------
    ex('Encolhimento com halteres', 'trapézio', 'halteres', 12, 3, 60, 2, '0005', 'encolher', 'Em pé, halteres ao lado do corpo e braços esticados.'),
    ex('Encolhimento com barra', 'trapézio', 'barra', 12, 3, 60, 5, '0030', 'encolher', 'Em pé, barra na frente das coxas e braços esticados.'),
    ex('Encolhimento no Smith', 'trapézio', 'smith', 12, 3, 60, 5, '0041', 'encolher', 'Em pé, barra do Smith na frente das coxas.'),
    ex('Encolhimento na polia', 'trapézio', 'polia', 12, 3, 60, 5, '0009', 'encolher', 'De frente para a polia baixa, braços esticados.'),

    // ---------- Bíceps ----------
    ex('Rosca direta', 'bíceps', 'barra', 10, 3, 60, 2.5, '0211', 'rosca', 'Em pé, palmas para a frente e cotovelos ao lado do corpo.'),
    ex('Rosca martelo', 'bíceps', 'halteres', 12, 3, 60, 1, '0227', 'rosca', 'Em pé, halteres com as palmas se olhando.'),
    ex('Rosca alternada', 'bíceps', 'halteres', 10, 3, 60, 1, '0223', 'rosca', 'Em pé, faça um braço de cada vez.'),
    ex('Rosca com halteres', 'bíceps', 'halteres', 10, 3, 60, 1, '0224', 'rosca', 'Em pé, palmas para a frente e os dois braços juntos.'),
    ex('Rosca com barra W', 'bíceps', 'barra', 10, 3, 60, 2.5, '0226', 'rosca', 'Segure na parte inclinada da barra W. É mais leve para o punho.'),
    ex('Rosca na polia', 'bíceps', 'polia', 12, 3, 60, 2.5, '0212', 'rosca', 'Em pé, de frente para a polia baixa.'),
    ex('Rosca martelo na corda', 'bíceps', 'polia', 12, 3, 60, 2.5, '0216', 'rosca', 'Corda na polia baixa, palmas se olhando.'),
    ex('Rosca Scott com barra', 'bíceps', 'barra', 10, 3, 60, 2.5, '0239', 'rosca', 'Apoie os braços no banco Scott, com as axilas no topo.', ACADEMIA),
    ex('Rosca Scott com halteres', 'bíceps', 'halteres', 10, 3, 60, 1, '0249', 'rosca', 'Braços apoiados no banco Scott, um halter em cada mão.', ACADEMIA),
    ex('Rosca Scott máquina', 'bíceps', 'máquina', 12, 3, 60, 2.5, '0236', 'rosca', 'Ajuste o banco para os braços ficarem bem apoiados.'),
    ex('Rosca máquina', 'bíceps', 'máquina', 12, 3, 60, 2.5, '0253', 'rosca', 'Costas no encosto e cotovelos alinhados com o eixo da máquina.'),
    ex('Rosca concentrada', 'bíceps', 'halteres', 12, 3, 60, 1, '0220', 'rosca', 'Sentado, apoie o cotovelo na parte de dentro da coxa.'),
    ex('Rosca inclinada', 'bíceps', 'halteres', 10, 3, 60, 1, '0214', 'rosca', 'Deite no banco inclinado, com os braços pendurados.'),
    ex('Rosca sentada', 'bíceps', 'halteres', 10, 3, 60, 1, '0243', 'rosca', 'Sentado no banco, costas retas e braços esticados.'),
    ex('Rosca inversa', 'bíceps', 'halteres', 12, 3, 60, 1, '0257', 'rosca', 'Em pé, palmas viradas para baixo.'),

    // ---------- Tríceps ----------
    ex('Tríceps na polia', 'tríceps', 'polia', 12, 3, 60, 2.5, '0205', 'esticar', 'Em pé, barra na polia alta e cotovelos ao lado do corpo.'),
    ex('Tríceps testa com halteres', 'tríceps', 'halteres', 12, 3, 60, 1, '0184', 'testa', 'Deitado, halteres acima dos ombros e palmas se olhando.'),
    ex('Mergulho no banco', 'tríceps', 'corpo', 12, 3, 60, 2.5, '0162', 'paralela', 'Mãos na beira do banco e pernas esticadas à frente.'),
    ex('Tríceps corda', 'tríceps', 'polia', 12, 3, 60, 2.5, '0206', 'esticar', 'Corda na polia alta. Afaste as pontas no fim do movimento.'),
    ex('Tríceps polia barra V', 'tríceps', 'polia', 12, 3, 60, 2.5, '0207', 'esticar', 'Barra V na polia alta e cotovelos ao lado do corpo.'),
    ex('Tríceps polia pegada invertida', 'tríceps', 'polia', 12, 3, 60, 2.5, '0189', 'esticar', 'Palmas para cima e cotovelos ao lado do corpo.'),
    ex('Tríceps testa com barra', 'tríceps', 'barra', 10, 3, 60, 2.5, '0183', 'testa', 'Deitado no banco, barra acima dos ombros.', ACADEMIA),
    ex('Tríceps francês com halter', 'tríceps', 'halteres', 12, 3, 60, 1, '0198', 'esticar', 'Em pé, um halter atrás da cabeça, seguro com as duas mãos.'),
    ex('Tríceps francês unilateral', 'tríceps', 'halteres', 12, 3, 60, 1, '0200', 'esticar', 'Um halter atrás da cabeça. Faça um braço de cada vez.', WEBP),
    ex('Tríceps francês com barra', 'tríceps', 'barra', 10, 3, 60, 2.5, '0193', 'esticar', 'Sentado, barra atrás da cabeça e cotovelos para cima.'),
    ex('Tríceps coice', 'tríceps', 'halteres', 12, 3, 60, 1, '0204', 'esticar', 'Apoie uma mão no banco e deixe o cotovelo na altura das costas.'),
    ex('Tríceps máquina', 'tríceps', 'máquina', 12, 3, 60, 5, '0210', 'esticar', 'Braços bem apoiados e cotovelos alinhados com o eixo da máquina.'),
    ex('Mergulho máquina', 'tríceps', 'máquina', 10, 3, 60, 5, '0171', 'empurrarBaixo', 'Sentado, costas no encosto e mãos nas alças ao lado do corpo.'),
    ex('Paralelas para tríceps', 'tríceps', 'corpo', 8, 3, 90, 2.5, '0172', 'paralela', 'Apoie-se nas barras com o tronco reto.', ACADEMIA),
    ex('Supino fechado', 'tríceps', 'barra', 8, 3, 90, 2.5, '0049', 'supino', 'Deitado, mãos na largura dos ombros.', ACADEMIA),
    ex('Supino fechado no Smith', 'tríceps', 'smith', 10, 3, 90, 5, '0195', 'supino', 'Mãos na largura dos ombros e cotovelos perto do corpo.'),
    ex('Flexão fechada', 'tríceps', 'corpo', 10, 3, 60, 2.5, '0188', 'flexao', 'Mãos próximas, embaixo do peito.'),

    // ---------- Quadríceps ----------
    ex('Agachamento livre', 'quadríceps', 'barra', 8, 4, 150, 5, '0122', 'agachamento', 'Barra na parte de cima das costas e pés na largura dos ombros.'),
    ex('Leg press', 'quadríceps', 'máquina', 12, 3, 120, 10, '0127', 'legPress', 'Costas e quadril no encosto, pés na largura dos ombros.'),
    ex('Cadeira extensora', 'quadríceps', 'máquina', 12, 3, 60, 5, '0142', 'extensora', 'Costas no encosto e rolo logo acima dos pés.'),
    ex('Agachamento com halteres', 'quadríceps', 'halteres', 12, 3, 90, 2, '0130', 'agachamento', 'Em pé, um halter em cada mão, ao lado do corpo.'),
    ex('Afundo com halteres', 'quadríceps', 'halteres', 10, 3, 90, 2, '0115', 'afundo', 'Em pé, um halter em cada mão.'),
    ex('Agachamento goblet com kettlebell', 'quadríceps', 'kettlebell', 12, 3, 90, 4, '0152', 'agachamento', 'Segure o peso com as duas mãos e deixe os pés afastados.', { nota: 'O desenho mostra o peso mais baixo. No goblet, ele fica junto do peito.' }),
    ex('Agachamento sem peso', 'quadríceps', 'corpo', 20, 3, 60, 2.5, '0130', 'agachamento', 'Em pé, pés na largura dos ombros e braços à frente para equilibrar.', { nota: 'O desenho mostra halteres. Faça sem peso.' }),
    ex('Afundo sem peso', 'quadríceps', 'corpo', 12, 3, 60, 2.5, '0115', 'afundo', 'Em pé, mãos na cintura.', { nota: 'O desenho mostra halteres. Faça sem peso.' }),
    ex('Agachamento goblet com halter', 'quadríceps', 'halteres', 12, 3, 90, 2, '0152', 'agachamento', 'Segure o halter com as duas mãos junto do peito, pés afastados.', { nota: 'O desenho mostra o halter mais baixo. No goblet, ele fica junto do peito.' }),
    ex('Agachamento no Smith', 'quadríceps', 'smith', 10, 3, 120, 5, '0124', 'agachamento', 'Barra do Smith na parte de cima das costas e pés um pouco à frente.'),
    ex('Agachamento frontal', 'quadríceps', 'barra', 8, 3, 150, 5, '0138', 'agachamento', 'Barra apoiada na frente dos ombros e cotovelos altos.'),
    ex('Hack machine', 'quadríceps', 'máquina', 10, 3, 120, 10, '0123', 'agachamento', 'Costas no encosto e ombros embaixo dos apoios.'),
    ex('Agachamento sumô com halter', 'quadríceps', 'halteres', 12, 3, 90, 2, '0152', 'agachamento', 'Pés bem afastados, pontas para fora, halter entre as pernas.'),
    ex('Agachamento aberto com barra', 'quadríceps', 'barra', 10, 3, 120, 5, '0160', 'agachamento', 'Barra nas costas e pés mais afastados que os ombros.'),
    ex('Afundo com barra', 'quadríceps', 'barra', 10, 3, 90, 2.5, '0114', 'afundo', 'Em pé, barra na parte de cima das costas.'),
    ex('Subida no banco com halteres', 'quadríceps', 'halteres', 10, 3, 90, 2, '0137', 'subirBanco', 'De frente para o banco, um halter em cada mão.'),
    ex('Subida no banco com barra', 'quadríceps', 'barra', 10, 3, 90, 2.5, '0134', 'subirBanco', 'De frente para o banco, barra nas costas.', ACADEMIA),

    // ---------- Posterior ----------
    ex('Stiff', 'posterior', 'barra', 10, 3, 120, 5, '0118', 'stiff', 'Em pé, barra na frente das coxas e pés na largura do quadril.'),
    ex('Mesa flexora', 'posterior', 'máquina', 12, 3, 60, 5, '0117', 'flexora', 'Deite de barriga para baixo, com o rolo logo acima dos calcanhares.'),
    ex('Levantamento terra', 'posterior', 'barra', 6, 3, 180, 5, '0099', 'terra', 'Barra encostada nas canelas, costas retas e peito aberto.'),
    ex('Stiff com halteres', 'posterior', 'halteres', 12, 3, 90, 2, '0107', 'stiff', 'Em pé, halteres na frente das coxas.'),
    ex('Swing com kettlebell', 'posterior', 'kettlebell', 15, 3, 60, 4, null, 'swing', 'Pés afastados, kettlebell um pouco à frente. O impulso vem do quadril.'),
    ex('Elevação de quadril', 'posterior', 'corpo', 15, 3, 60, 2.5, '0109', 'ponte', 'Deite de costas, joelhos dobrados e pés no chão.'),
    ex('Elevação de quadril unilateral', 'posterior', 'corpo', 10, 3, 60, 2.5, '0109', 'ponte', 'Como a elevação de quadril, com um pé só no chão.', { nota: 'O desenho mostra os dois pés no chão. Aqui, use um de cada vez.' }),
    ex('Cadeira flexora', 'posterior', 'máquina', 12, 3, 60, 5, '0119', 'flexora', 'Sentado, coxas presas e rolo atrás dos tornozelos.'),
    ex('Flexora em pé', 'posterior', 'máquina', 12, 3, 60, 5, '0120', 'flexora', 'Em pé na máquina. Faça uma perna de cada vez.'),
    ex('Levantamento terra no Smith', 'posterior', 'smith', 8, 3, 120, 5, '0100', 'terra', 'Barra perto das canelas, costas retas.'),
    ex('Bom dia', 'posterior', 'barra', 10, 3, 90, 2.5, '0101', 'stiff', 'Barra nas costas e joelhos levemente dobrados. Comece bem leve.'),
    ex('Extensão lombar', 'posterior', 'máquina', 12, 3, 60, 2.5, '0103', 'lombar', 'Prenda os pés e apoie o quadril na almofada.'),
    ex('Super-homem', 'posterior', 'corpo', 12, 3, 45, 2.5, '0105', 'lombar', 'Deite de barriga para baixo, com os braços à frente.'),

    // ---------- Glúteos ----------
    ex('Elevação pélvica com barra', 'glúteos', 'barra', 10, 3, 90, 5, '0109', 'ponte', 'Deitado, barra apoiada no quadril com uma toalha ou almofada.', { nota: 'O desenho mostra o movimento sem a barra.' }),
    ex('Abdução na máquina', 'glúteos', 'máquina', 15, 3, 60, 5, '0156', 'abrirPernas', 'Costas no encosto e joelhos encostados nas almofadas.'),
    ex('Elevação pélvica com halter', 'glúteos', 'halteres', 12, 3, 90, 2, '0109', 'ponte', 'Deitado, halter apoiado no quadril.', { nota: 'O desenho mostra o movimento sem o halter.' }),
    ex('Elevação pélvica com kettlebell', 'glúteos', 'kettlebell', 12, 3, 90, 4, '0109', 'ponte', 'Deitado, kettlebell apoiado no quadril.', { nota: 'O desenho mostra o movimento sem o peso.' }),
    ex('Coice de glúteo', 'glúteos', 'corpo', 15, 3, 45, 2.5, null, 'coice', 'De quatro no chão, costas retas.'),
    ex('Abdução deitado', 'glúteos', 'corpo', 15, 3, 45, 2.5, null, 'abducaoDeitado', 'Deite de lado, com as pernas esticadas uma sobre a outra.'),
    ex('Glúteo na polia', 'glúteos', 'polia', 12, 3, 60, 2.5, '0112', 'coice', 'Prenda a polia baixa no tornozelo e apoie as mãos.'),
    ex('Extensão de quadril em pé', 'glúteos', 'corpo', 15, 3, 45, 2.5, '0111', 'coice', 'Em pé, mãos na parede para equilibrar.'),

    // ---------- Adutores ----------
    ex('Cadeira adutora', 'adutores', 'máquina', 15, 3, 60, 5, '0157', 'fecharPernas', 'Costas no encosto e almofadas na parte de dentro dos joelhos.'),
    ex('Adução na polia', 'adutores', 'polia', 15, 3, 60, 2.5, '0135', 'fecharPernas', 'Prenda a polia baixa no tornozelo e segure no apoio.'),

    // ---------- Panturrilha ----------
    ex('Panturrilha na máquina', 'panturrilha', 'máquina', 15, 4, 60, 5, '0282', 'panturrilha', 'Ombros embaixo dos apoios e ponta dos pés no degrau.'),
    ex('Panturrilha com halteres', 'panturrilha', 'halteres', 15, 4, 60, 2, '0278', 'panturrilha', 'Em pé, um halter em cada mão.', { nota: 'O desenho mostra uma barra. O movimento é o mesmo.' }),
    ex('Panturrilha sem peso', 'panturrilha', 'corpo', 20, 4, 45, 2.5, '0278', 'panturrilha', 'Em pé, mãos na parede para equilibrar.', { nota: 'O desenho mostra uma barra. Faça sem peso.' }),
    ex('Panturrilha sentado', 'panturrilha', 'máquina', 15, 4, 60, 5, '0279', 'panturrilha', 'Sentado, joelhos embaixo do apoio e ponta dos pés no degrau.'),
    ex('Panturrilha no leg press', 'panturrilha', 'máquina', 15, 4, 60, 10, '0273', 'panturrilha', 'Só a ponta dos pés na plataforma e joelhos quase retos.'),
    ex('Panturrilha em pé com barra', 'panturrilha', 'barra', 15, 4, 60, 5, '0281', 'panturrilha', 'Barra nas costas e ponta dos pés num degrau.'),
    ex('Panturrilha sentado com barra', 'panturrilha', 'barra', 15, 4, 60, 2.5, '0272', 'panturrilha', 'Sentado, barra apoiada nas coxas com uma toalha.'),
    ex('Panturrilha sentado com halter', 'panturrilha', 'halteres', 15, 4, 60, 2, '0276', 'panturrilha', 'Sentado, halter apoiado no joelho. Faça uma perna de cada vez.'),

    // ---------- Abdômen ----------
    ex('Abdominal com pernas elevadas', 'abdômen', 'corpo', 15, 3, 45, 2.5, '0291', 'abdominal', 'Deitado, pernas apoiadas num banco.'),
    ex('Abdominal na polia', 'abdômen', 'polia', 12, 3, 60, 2.5, '0288', 'abdominalPolia', 'Ajoelhado ou agachado, segure a corda perto da cabeça.'),
    ex('Abdominal declinado', 'abdômen', 'corpo', 12, 3, 60, 2.5, '0292', 'abdominal', 'Prenda os pés no banco declinado.', ACADEMIA),
    ex('Abdominal na bola', 'abdômen', 'corpo', 15, 3, 45, 2.5, '0295', 'abdominal', 'Costas apoiadas na bola e pés firmes no chão.', ACADEMIA),
    ex('Abdominal cruzado', 'abdômen', 'corpo', 15, 3, 45, 2.5, '0289', 'abdominal', 'Deitado, leve o cotovelo em direção ao joelho oposto.'),
    ex('Abdominal bicicleta', 'abdômen', 'corpo', 20, 3, 45, 2.5, '0284', 'abdominal', 'Deitado, alterne cotovelo e joelho opostos, como se pedalasse.'),
    ex('Elevação de pernas', 'abdômen', 'corpo', 12, 3, 60, 2.5, '0021', 'abdominalPernas', 'Deitado, pernas esticadas e mãos ao lado do corpo.'),
    ex('Abdominal infra', 'abdômen', 'corpo', 15, 3, 45, 2.5, '0287', 'abdominalPernas', 'Deitado, joelhos dobrados e pés no chão.'),
];

const POR_NOME = new Map(EXERCICIOS.map((e) => [e.nome, e]));

/** Dados do exercício. Um exercício criado por você recebe valores comuns. */
export function dadosDoExercicio(nome) {
    return POR_NOME.get(nome) ?? {
        nome, grupo: 'seu', tipo: null, equip: 'livre', reps: 10, series: 3, descanso: 90, passo: 2.5, desenho: null, familia: null,
    };
}

/** Endereço do desenho. `quadro`: 1 = começo, 2 = o movimento. Null quando não há desenho. */
export function desenhoDoExercicio(nome, quadro = 2) {
    const { desenho, imagem } = dadosDoExercicio(nome);
    return desenho ? `desenhos/${desenho}-${quadro}.${imagem}` : null;
}

/** Tudo o que a ficha "Como fazer" mostra, ou null para exercício criado por você. */
export function fichaDoExercicio(nome) {
    const { grupo, familia, preparo, nota } = dadosDoExercicio(nome);
    if (!familia) return null;
    const [verbo, segundo, terceiro, erro, correcao] = FAMILIAS[familia];
    return { grupo, verbo, passos: [preparo, segundo, terceiro], erro, correcao, nota };
}

export const GRUPOS = [...new Set(EXERCICIOS.map((e) => e.grupo))];

const simples = (texto) => texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
export const mesmoNome = (a, b) => simples(a.trim()) === simples(b.trim());

/** Busca sem acento por nome, músculo ou equipamento. Vale o começo de cada palavra: 'alt' acha 'alternada', não 'halteres'. */
export function buscarExercicios(exercicios, { texto = '', grupo = '', tipo = '' }) {
    const palavras = simples(texto).split(/\s+/).filter(Boolean);
    return exercicios.filter((e) => {
        const alvo = simples(`${e.nome} ${e.grupo} ${TIPOS[e.tipo] ?? ''}`).split(/[\s(),]+/);
        return (!grupo || e.grupo === grupo) && (!tipo || e.tipo === tipo) && palavras.every((p) => alvo.some((a) => a.startsWith(p)));
    });
}
