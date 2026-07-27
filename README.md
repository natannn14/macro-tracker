# 🚀 Evolua seu Shape (Macro Tracker)

![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/Status-In%20Development-orange?style=for-the-badge)

SaaS de nutrição gamificada com HUD JRPG inspirado na estética Shonen (Solo Leveling) para controle diário de macronutrientes.

> Academic project developed as part of my **Computer Engineering** degree at **IF Goiano**.

---

## 🧠 About the Project / Sobre o Projeto

**Evolua seu Shape** transforma o registro e acompanhamento de rotinas nutricionais em uma jornada de RPG (Hunter JRPG).

* **Gamificação Shonen:** Suba de nível e mude sua **Forma física** (Iniciante, Avançado, Elite, Lendário, Deus) e ganhe **Títulos dinâmicos** (Neófito, Herói do Hábito, Mestre do Shape) conforme mantém o seu streak de disciplina diária.
* **Metas Inteligentes:** Cálculo automático de nutrientes baseados em peso corporal e tipo de classe/objetivo (Cut Radical, Estabilidade, Ganho de Força) em ritmos personalizáveis.
* **Atributos de Combate (HUD):**
  * **ATK:** Meta diária de Proteínas.
  * **HP:** Meta diária de Carboidratos/Calorias.
  * **MP (Mana):** Meta diária de Hidratação.
  * **DEX:** Multiplicador de XP baseado em Streak ativo de consistência.
* **Daily Quests:** Missões diárias dinâmicas para bater macros e registrar hábitos.
* **PWA (Progressive Web App):** Instalável no celular para uso ágil no dia a dia.

---

## 🛠️ Tech Stack & Architecture

* **Frontend (Web App & PWA):**
  * HTML5 Semântico & CSS3 AMOLED minimalista com transições e animações inspiradas no padrão *Emil Kowalski* (`cubic-bezier(0.23, 1, 0.32, 1)`).
  * JavaScript ES6+ puro manipulando o estado via `localStorage`.
  * Service Worker e Manifesto configurados para instalação offline (PWA).
* **Backend (Java OOP - Console/Desktop CLI):**
  * Java JDK 17+ utilizando conceitos ricos de Programação Orientada a Objetos.
  * Persistência em banco de dados SQLite (`macrotracker.db`).
  * Interface interativa via `JOptionPane`.

---

## 📈 Roadmap para Monetização & Lançamento (SaaS Lucrativo)

Para transformar o **Evolua seu Shape** em um produto digital lucrativo e altamente engajador, seguimos as diretrizes de **Revenue Centric Design** e os princípios virais de **Marc Lou**:

### Fase 1: Fundação & Gamificação (Concluído)
- [x] Lógica inicial de cálculo de macros baseado em peso corporal.
- [x] Interface desktop interativa Java Swing e banco de dados SQLite local.
- [x] Transição completa para Frontend Web moderno PWA de suporte offline.
- [x] Animações e microinterações minimalistas no padrão *Emil Kowalski*.
- [x] Portabilidade de Ranks, Formas físicas e Títulos dinâmicos em português.

### Fase 2: Monetização Baseada em Conversão (Próximo Passo)
- [ ] **Tabela de Preços Popcorn (Marc Lou Principle #12):** Estruturação do modelo de cobrança direta:
  * **Rank-E (Gratuito/Demo):** Limite de 3 refeições por dia e apenas metas básicas.
  * **Passe S-Rank (Pagamento Único / Lifetime):** Desbloqueia modais de upgrades visuais, auras customizadas exclusivas, histórico sem limites e metas avançadas.
- [ ] **Hard Paywall e Checkout Integrado (Marc Lou Principle #8):** Integração com Stripe/Pix para desbloqueio imediato do Passe S-Rank.
- [ ] **Landing Page de Alta Conversão:** Criação de uma dobra principal (*Hero Section*) com o lema do produto focado em dados concretos ("Suba o nível do seu shape gastando 2 minutos por dia").
- [ ] **Visualização de Demo Interativa (Try Before Buying):** Permitir que o usuário teste a adição de uma refeição diretamente na Landing Page antes de efetuar o login ou pagamento.

### Fase 3: Conectividade & Recursos Avançados
> ⚠️ **Nota de Segurança / Autenticação:** A versão atual utiliza identificação simples por nome de usuário para priorizar a validação rápida da experiência (MVP). O controle de acesso seguro (com senhas com hash e tokens JWT/sessão) será implementado na Fase 3 e a aplicação não deve ser usada com dados sensíveis até lá.

- [ ] **Backend Unificado em Java REST API:** Substituição do `localStorage` por autenticação em nuvem ligada ao banco de dados SQLite/PostgreSQL.
- [ ] **Social & Virabilidade:**
  * Rodapé com CTA memorável para compartilhamento de status atual (ex: *"Sou Rank-A Hunter. Desafie o meu shape"*).
  * Geração automática de imagem de status (OG Image) personalizada para compartilhamento em redes sociais.

---

## ⚙️ How to Run / Como Rodar o Projeto

### Frontend (Web / PWA)
1. Navegue até a pasta `frontend/`.
2. Abra o arquivo `index.html` em qualquer navegador moderno ou rode utilizando extensões como **Live Server** no VS Code.

### Backend (Java Desktop)
1. Certifique-se de ter o JDK 17+ instalado.
2. Compile e execute a classe `app.ContadorProteina` a partir de sua IDE Java de preferência (IntelliJ, Eclipse, VS Code) ou via Maven/terminal.
