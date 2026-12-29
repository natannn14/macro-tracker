# 🚀 Shape Hero (Macro Tracker)

![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/Status-In%20Development-orange?style=for-the-badge)

App pessoal de nutrição gamificada com HUD JRPG inspirado na estética Shonen (Solo Leveling) para controle diário de macronutrientes.

> Academic project developed as part of my **Computer Engineering** degree at **IF Goiano**.

---

## 🧠 About the Project / Sobre o Projeto

**Shape Hero** transforma o registro e acompanhamento de rotinas nutricionais em uma jornada de RPG (Hunter JRPG).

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

## 📈 Roadmap

App de uso próprio: sem backend, login com senha ou monetização. Os dados ficam no aparelho.

- [x] **Fase 1:** streak, XP e virada do dia corrigidos, com testes automáticos.
- [x] **Fase 2:** nome Shape Hero, layout para celular, backup e publicação.
- [ ] **Fase 3:** registro de treino (exercícios, séries, carga, repetições e RIR).
- [ ] **Fase 4:** histórico e evolução por exercício.
- [ ] **Fase 5:** XP, rank e streak ligados a treino e alimentação.

---

## ⚙️ How to Run / Como Rodar o Projeto

### Frontend (Web / PWA)
O app usa módulos JavaScript, então precisa de um servidor local (abrir o `index.html` com dois cliques não funciona). Use a extensão **Live Server** do VS Code ou, com Python instalado:

```bash
python3 -m http.server 8000 --directory frontend
```

Depois abra `http://localhost:8000`.

### No celular

A cada merge na `main`, o GitHub Actions roda os testes e, se passarem, publica a pasta `frontend/` no GitHub Pages. No Android, abra o endereço no Chrome e use o menu **⋮ > Adicionar à tela inicial > Instalar**.

Os dados ficam só no aparelho. Em **Ajustes (⚙️) > Exportar backup** você gera um arquivo para guardar fora dele.

### Testes das regras (XP, streak e virada do dia)

Precisa do Node.js 22 ou mais novo. Não há dependências para instalar.

```bash
npm test
```

### Backend (Java Desktop)
1. Certifique-se de ter o JDK 17+ instalado.
2. Compile e execute a classe `app.ContadorProteina` a partir de sua IDE Java de preferência (IntelliJ, Eclipse, VS Code) ou via Maven/terminal.
