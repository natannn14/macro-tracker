# Shape Hero

App gamificado de treino, comida e água. O `README.md` explica como rodar, a organização do código e as próximas fases.

## Regras do produto

Vêm de reclamações reais de quem usa apps de treino, dieta e hidratação. **Valem mais que qualquer skill, modelo pronto ou opinião de IA.** Se um pedido bater de frente com uma delas, avise antes de fazer.

1. **Registrar é rápido.** Série em até 2 toques, água em 1. Carga e repetições já vêm preenchidas, e o descanso começa sozinho.
2. **Nada interrompe um registro.** Sem anúncio, oferta ou janela entre séries, na água ou na comida.
3. **Comida sem julgamento.** Sem "bom" ou "ruim", sem alerta por passar da meta, sem "compense amanhã". Valor aproximado aparece como aproximado.
4. **O progresso não se perde.** Nível, XP, rank e recordes nunca caem. Só o porte do herói diminui, devagar, em pausa de mais de 3 semanas, e a tela incentiva sem cobrar. Falta gasta um escudo ou, sem escudo, corta a sequência pela metade. Descanso planejado conta.
5. **A versão mínima vale de verdade.** Missão mínima é missão cumprida, com a mesma aparência.
6. **Toda sugestão diz o motivo** em uma frase e deixa manter como estava.
7. **Os dados são da pessoa.** Ficam no aparelho, e exportar ou restaurar é sempre grátis.
8. **Aviso só no horário que a pessoa escolher.** Sem servidor, lembrete com o app fechado não é confiável: não prometa.
9. **Limitação ou dor só filtra exercícios.** O app não trata lesão.
10. **Metas com proteção.** Nunca menos de 1.500 kcal nem mais de 220 g de proteína, e o cadastro é para maiores de 18.

## Dinheiro

Pode haver uma cobrança pequena no futuro, sem pressionar ninguém.

- **Grátis para sempre:** registrar, buscar alimentos, treinos, missões, histórico, gráficos e backup. O que já foi grátis nunca passa a ser pago.
- **Pode ser pago:** visual extra do herói e o que tiver custo por uso, como IA ou nuvem.
- A oferta fica em Ajustes. Nunca na entrada, em janela que se abre sozinha ou durante um registro.

## Como trabalhar

- Uma fase por vez, em branch com PR. O merge é do dono do projeto.
- Antes de uma fase, separe o que você está **supondo** do que precisa **perguntar**. Regra de jogo, de comida ou de treino é pergunta.
- Mudança visual grande começa por um protótipo aprovado.
- Só diga que terminou com `npm test` passando. Não apague nem afrouxe teste para ele passar.
- Regra nova ou corrigida leva teste em `tests/`.
- Perfis e backups já salvos precisam continuar abrindo: mudança no formato passa por `migrarPerfil` e por `regras/backup.js`.
- HTML, CSS e JavaScript puros, sem dependências. Texto da pessoa entra com `criar()`, nunca com `innerHTML`.
- Cores vêm das variáveis de `style.css`. Contraste de 4,5:1 ou mais, botões de 48px ou mais, e só `transform` e `opacity` animam.
- A tela de treino é calma: sem animação nem enfeite.
