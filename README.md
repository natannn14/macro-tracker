# Shape Hero

Treino, nutrição e hidratação num lugar só, pra quem quer entrar em forma e não sabe por onde começar. Funciona no navegador do celular, pode ser instalado e abre sem internet.

**Abrir o app:** https://natannn14.github.io/macro-tracker/

Treino, nutrição e hidratação num lugar só, pra quem quer entrar em forma e não sabe por onde começar.

## A dor real

Quem começa a treinar desiste por atrito, não por falta de vontade. É um app pra treino, outro pra dieta, outro pra água, e nenhum conversa com o outro. Entre uma série e outra, ninguém quer abrir três telas e digitar carga, repetições e refeição na mão.

Eu construí o Shape Hero pra resolver isso pra mim primeiro: registrar rápido, enxergar o dia inteiro numa tela e não pensar em ferramenta quando devia estar treinando.

## O que eu escolhi NÃO fazer

- Sem rede social, ranking ou feed. Comparação com os outros desmotiva quem está começando.
- Sem cadastro pesado pra começar a usar. Primeiro a pessoa sente valor, depois a gente conversa sobre conta.
- Sem coletar dado que não muda a experiência. O mínimo necessário, e o resto fica no aparelho.
- Sem feature que só existe pra parecer completo. Se não ajuda a treinar, comer ou beber água melhor, não entra.

Cortar escopo foi a decisão mais importante do projeto. App rápido e usável ganha de app cheio de tela que ninguém abre.

## Decisões de UX

- Registro de série em 1 toque, com a carga anterior pré-preenchida. Na academia, com a mão suada e o descanso contando, digitar é o que faz a pessoa abandonar o registro.
- O dia inteiro numa visão só: treino, comida e água juntos, porque é assim que o resultado acontece de verdade.
- Linguagem de jornada, não de planilha. Quem está começando precisa de progresso visível, não de gráfico que só personal entende.

## Segurança desde a base

- Coleta mínima de dados por desenho, não por promessa.
- Erro claro pro usuário, sem vazar detalhe interno.
- Sem servidor nem login com senha: os dados ficam só no aparelho, com exportação de backup pelo próprio usuário.

## Iterações baseadas em uso

| Feedback recebido | O que mudei | Por quê |
|---|---|---|
| (em validação com usuários reais) | | |


## Estado atual

Em uso próprio diário e validação com usuários reais. Testes automatizados rodando a cada mudança.

## O que ele faz

- **Treino:** você escolhe os dias, o app sugere a divisão e os exercícios conforme seu equipamento, foco, experiência e limitações, e diz o motivo. Você registra carga, repetições e RIR de cada série.
- **Modo avançado:** superset, drop-set, RIR opcional, sugestões desligáveis e treino colado como texto.
- **Catálogo:** 150 exercícios com desenho, passos e erro comum.
- **Evolução:** recordes, gráfico por exercício e um herói cujos músculos ficam mais vermelhos conforme as séries da semana.
- **Porte e constância:** o herói cresce devagar com o que você treina e só perde um pouco em pausa de mais de 3 semanas. 1 ou 2 treinos por semana bastam para manter.
- **Medidas do corpo:** opcionais, fechadas até você abrir, com gráfico.
- **Nutrição:** busca com 600 alimentos e medidas caseiras ("2 colheres de arroz"), pratos de fora, meta em faixa e refeições de sempre em 1 toque.
- **Água:** 1 toque para registrar, correção de cada registro e meta ajustável. Leite, suco e café da Nutrição podem contar.
- **Três missões por dia:** Treinar, Comer e Hidratar, com versão mínima para dias de cansaço. Descanso planejado conta.
- **Progresso que não se perde:** nível, XP e rank nunca caem. Cada 7 dias seguidos rendem um escudo, que segura a sequência numa falta; sem escudo, ela cai pela metade, sem zerar.

Não há servidor nem login com senha: os dados ficam só no aparelho. Em **Ajustes > Exportar backup** você gera um arquivo para guardar fora dele.

## Instalar no Android

Abra o endereço no Chrome e use o menu **⋮ > Adicionar à tela inicial > Instalar**.

## Rodar no computador

O app usa módulos JavaScript, então precisa de um servidor local (abrir o `index.html` com dois cliques não funciona):

```bash
python3 -m http.server 8000 --directory frontend
```

Depois abra `http://localhost:8000`.

Os testes precisam do Node.js 22 ou mais novo, sem dependências para instalar:

```bash
npm test
```

## Como o código está organizado

HTML, CSS e JavaScript puros, sem etapa de build.

| Pasta | O que tem | Pode importar |
| --- | --- | --- |
| `frontend/regras/` | Regras do jogo, do treino e da comida. Funções puras, sem tela, cobertas pelos testes. | só `regras/` |
| `frontend/dados/` | O perfil aberto e o que fica salvo no aparelho. | `regras/` |
| `frontend/telas/` | Uma tela ou janela por arquivo: desenha e escuta o toque. | `dados/` e `regras/` |
| `frontend/app.js` | Liga as telas e abre o último perfil. | tudo |

- Toda mudança segue o mesmo caminho: a tela chama uma regra, que devolve um perfil novo, e `salvar()` (ou `registrar()`, quando rende XP) grava e redesenha.
- Arquivo novo entra na lista `ASSETS` de `frontend/service-worker.js`, para o app abrir sem internet. Um teste avisa se faltar. Cada publicação vira um pacote fechado no celular, que entra na abertura seguinte do app.
- A cada merge na `main`, o GitHub Actions roda os testes e, se passarem, publica a pasta `frontend/`.

## Antes de lançar

teste com pessoas que não treinam e revisão por um profissional de educação física (limitações, porte e constância). Depois, IA para tirar dúvidas: ela precisa de um pequeno servidor, porque a chave de acesso não pode ficar no app.

## Créditos

- Desenhos dos exercícios: [Everkinetic](https://github.com/everkinetic/data), licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br), com alterações descritas em [`frontend/desenhos/CREDITOS.md`](frontend/desenhos/CREDITOS.md).
- Nutrientes: TACO, Tabela Brasileira de Composição de Alimentos, 4ª edição (NEPA/UNICAMP, 2011). Os 10 alimentos que faltavam nela vêm do [USDA FoodData Central](https://fdc.nal.usda.gov/) (SR Legacy, domínio público).
- Medidas caseiras: IBGE, POF 2008-2009, Tabela de Medidas Referidas para os Alimentos Consumidos no Brasil. A ligação entre as duas tabelas é do projeto [taco-br-mcp](https://www.npmjs.com/package/taco-br-mcp) (licença MIT).
- Fontes Archivo e Space Mono, licença OFL, em `frontend/fonts/`.

A primeira versão do projeto era um programa em Java, feito para a graduação em Engenharia de Computação. Ela saiu do repositório e pode ser vista no [commit `6ee0200`](https://github.com/natannn14/macro-tracker/tree/6ee02008f7f4ec66c1c4371236a033a0144b0bf4/src).
