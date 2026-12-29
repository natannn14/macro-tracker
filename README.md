# Shape Hero

App gamificado de treino, nutrição e água, com cara de RPG shounen. Funciona no navegador do celular, pode ser instalado e abre sem internet.

**Abrir o app:** https://natannn14.github.io/macro-tracker/

## O que ele faz

- **Treino:** você escolhe os dias, o app sugere a divisão e os exercícios conforme seu equipamento, foco e experiência. Você registra carga, repetições e RIR de cada série.
- **Catálogo:** 150 exercícios com desenho, passos e erro comum.
- **Evolução:** recordes, gráfico por exercício e um herói cujos músculos ficam mais vermelhos conforme as séries feitas.
- **Nutrição:** busca com 600 alimentos e medidas caseiras ("2 colheres de arroz"), pratos de fora, meta em faixa e refeições de sempre em 1 toque.
- **Água:** meta pelo peso, registro do dia e histórico.
- **Três missões por dia:** Treinar, Comer e Hidratar, com versão mínima para dias de cansaço. Descanso planejado conta.
- **Progresso que não se perde:** nível, XP e rank nunca caem. Uma falta corta a sequência pela metade, sem zerar.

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
- Arquivo novo entra na lista `ASSETS` de `frontend/service-worker.js`, para o app abrir sem internet. Um teste avisa se faltar.
- A cada merge na `main`, o GitHub Actions roda os testes e, se passarem, publica a pasta `frontend/`.

## Próximas fases

- [ ] **Fase 9, parte 2:** água mais flexível: mais tamanhos, editar registros e meta ajustável.
- [ ] **Fase 10:** limitações no cadastro, motivo em toda sugestão e escudo da sequência.
- [ ] **Fase 11:** modo avançado: superset, drop-set, RIR opcional, desligar sugestões e importar treino.
- [ ] **Fase 12:** medidas do corpo e porte do herói.

**Se o app for lançado:** teste com pessoas que não treinam, revisão por um profissional de educação física e IA para tirar dúvidas. A IA precisa de um pequeno servidor, porque a chave de acesso não pode ficar no app.

## Créditos

- Desenhos dos exercícios: [Everkinetic](https://github.com/everkinetic/data), licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br), com alterações descritas em [`frontend/desenhos/CREDITOS.md`](frontend/desenhos/CREDITOS.md).
- Nutrientes: TACO, Tabela Brasileira de Composição de Alimentos, 4ª edição (NEPA/UNICAMP, 2011). Os 10 alimentos que faltavam nela vêm do [USDA FoodData Central](https://fdc.nal.usda.gov/) (SR Legacy, domínio público).
- Medidas caseiras: IBGE, POF 2008-2009, Tabela de Medidas Referidas para os Alimentos Consumidos no Brasil. A ligação entre as duas tabelas é do projeto [taco-br-mcp](https://www.npmjs.com/package/taco-br-mcp) (licença MIT).
- Fontes Archivo e Space Mono, licença OFL, em `frontend/fonts/`.

A primeira versão do projeto era um programa em Java, feito para a graduação em Engenharia de Computação. Ela saiu do repositório e pode ser vista no [commit `6ee0200`](https://github.com/natannn14/macro-tracker/tree/6ee02008f7f4ec66c1c4371236a033a0144b0bf4/src).
