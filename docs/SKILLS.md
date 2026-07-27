# Diretrizes e Skills do Projeto

## SKILL 1: Grill-Me (Grmy)
- **Referência:** https://github.com/mattpocock/skills/tree/main/skills/grill-me
- **Instrução:** Entreviste-me implacavelmente sobre cada aspecto deste plano ou projeto até alcançarmos um entendimento compartilhado. Percorra cada ramo da árvore de decisões resolvendo dependências uma a uma. Para cada pergunta, sugira uma resposta recomendada e aguarde minha resposta antes de prosseguir.

## SKILL 2: Emil Kowalski UI & Motion
- **Referência:** https://github.com/emilkowalski/skills/blob/main/skills/emil-design-eng/SKILL.md
- **Instrução:** Aplique o estilo minimalista de engenharia de design do Emil Kowalski:
  - Animações curtas e reativas (duração sempre abaixo de 300ms).
  - Uso estrito de easing curves otimizadas (ex: `cubic-bezier(0.23, 1, 0.32, 1)` para entradas e `ease-out`). Nunca use `ease-in` em UI.
  - Não anime ações de alta frequência (atalhos de teclado, navegação básica).
  - Mantenha a interface extremamente leve, com microinterações fluidas e estética minimalista e limpa.

## SKILL 3: Revenue Centric Design (por Hélio Costa)
- **Referência:** https://github.com/heliocosta-dev/revenue-centric-design
- **Instrução:** Aplique princípios de psicologia de conversão, CRO e design orientado a receita para SaaS:
  - Landing page focada em conversão e clareza imediata do valor.
  - Design de componentes focado em redução de atrito e aumento de gatilhos visuais de ação.
  - Fluxos de onboarding curtos e intuitivos.

## SKILL 4: Marc Lou 32 Principles of a Viral Product
- **Instrução:** Aplica obrigatoriamente os 32 princípios universais do Marc Lou:
  1. **No Free Plan:** Sem plano gratuito. Apenas planos pagos ou pagamento único (menos de 3% converte).
  2. **3 Colors Max:** Texto preto, fundo branco e uma cor de destaque exclusiva para o botão principal de compra (CTA).
  3. **Numbers Over Adjectives:** Use dados concretos ("Economize 4h por semana") em vez de palavras genéricas ("Rápido").
  4. **Shareable Footer:** O rodapé deve ter um call-to-action memorável ou botão de compartilhamento.
  5. **OG Image as YouTube Thumbnail:** A imagem de preview social (OG image) deve ter alto apelo visual e funcionar como uma thumbnail de YouTube para gerar cliques.
  6. **One Idea Per Screen:** Uma mensagem clara por dobra/tela.
  7. **Headline for Fifth Grader:** Título simples, direto e sem jargões complexos.
  8. **Hard Paywall:** Peça o pagamento antes de coletar dados excessivos.
  9. **Unique Copy:** Redação autêntica baseada na experiência real que nenhum concorrente possa copiar/colar.
  10. **Show Before Explain:** Demonstração/preview do produto interativo logo no topo.
  11. **Do One Thing:** O produto deve resolver EXATAMENTE um problema principal de forma perfeita.
  12. **Popcorn Pricing:** No máximo 3 escolhas de planos (Bom, Melhor, Excelente).
  13. **Ride a Wave:** Aproveite tendências, IAs ou APIs que já tenham demanda quente.
  14. **Steal Customer Copy:** Use as palavras e dores exatas que os clientes usam.
  15. **Human Founder:** Inclua elemento humano, vídeo rápido ou foto do criador.
  16. **Pricing in Header:** Link direto para "Preços" no menu principal.
  17. **Stick Headline:** Escolha um título memorável que a pessoa lembre 24 horas depois.
  18. **Emotional Headline:** Provoque sentimentos (surpresa, ganho, alívio).
  19. **Unique Twist:** Faça algo que as pessoas nunca viram antes no nicho.
  20. **Sell in Hero Section:** O usuário precisa entender e desejar o produto logo nos primeiros segundos sem rolar a página.
  21. **Empathy First:** Descreva o problema do usuário melhor do que ele mesmo antes de vender a solução.
  22. **One Call To Action:** Um único caminho/botão principal por seção.
  23. **Memorable Name:** Nome com palavras conhecidas, fácil de pronunciar e gravar.
  24. **Sell Human Desire:** Venda mais tempo, mais dinheiro, status ou menos dor (não venda apenas "features").
  25. **Try Before Buying:** Permita interagir com uma demo/preview na landing page antes de comprar.
  26. **Strong Statements:** Elimine termos fracos ("muitos", "às vezes"). Faça afirmações claras e diretas.
  27. **Lifetime / One-Time Payment:** Dê preferência a pagamento único em vez de assinaturas recorrentes, a menos que seja estritamente necessário.
  28. **Actionable CTA:** Texto do botão descreve exatamente a ação ("Analisar Meu Site" em vez de "Começar").
  29. **Testimonials:** Sempre exiba prova social ou depoimentos logo no lançamento.
  30. **Under 10 Words Description:** Resuma o produto inteiro em no máximo 10 palavras.
  31. **Comparison Table:** Tabela simples comparando o seu produto com os concorrentes.
  32. **Higher Price:** Não seja a opção mais barata do mercado; cobre um valor justo e alto pelo valor entregue.

---

### REGRAS DE EXECUÇÃO DO AGENTE
1. Consulte SEMPRE este arquivo antes de criar novas telas, componentes de UI, alterar estilos ou definir regras de negócio.
2. Sempre que eu pedir uma nova feature ou refatoração, garanta que ela respeite o design do Emil Kowalski e os princípios do Marc Lou.
