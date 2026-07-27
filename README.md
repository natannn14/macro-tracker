# 🚀 Evolua seu Shape (Macro Tracker)

![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/Status-Complete-green?style=for-the-badge)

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
* **Backend (Java OOP - Console/Desktop Desktop CLI):**
  * Java JDK 17+ utilizando conceitos ricos de Programação Orientada a Objetos.
  * Persistência em banco de dados SQLite (`macrotracker.db`).
  * Interface interativa via `JOptionPane`.

---

## 📈 Evolution (Roadmap)
- [x] Initial Protein Counter logic.
- [x] Full Macro & Calorie integration.
- [x] Service layer refactoring in Java.
- [x] Data Persistence in SQLite (Java Desktop).
- [x] Modern Web Frontend with JRPG HUD, PWA, and animations.
- [x] Dynamic Portuguese Gamification system ported from Java to Web.
- [ ] Integration of Java REST API to unify Web and SQLite database.

---

## ⚙️ How to Run / Como Rodar o Projeto

### Frontend (Web / PWA)
1. Navegue até a pasta `frontend/`.
2. Abra o arquivo `index.html` em qualquer navegador moderno ou rode utilizando extensões como **Live Server** no VS Code.

### Backend (Java Desktop)
1. Certifique-se de ter o JDK 17+ instalado.
2. Compile e execute a classe `app.ContadorProteina` a partir de sua IDE Java de preferência (IntelliJ, Eclipse, VS Code) ou via Maven/terminal.
