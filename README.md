# 🚀 Shape Hero (Macro Tracker)

![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Status](https://img.shields.io/badge/Status-In%20Development-orange?style=for-the-badge)

App pessoal gamificado de treino, nutrição e água, com cara de RPG shounen e herói original.

> Academic project developed as part of my **Computer Engineering** degree at **IF Goiano**.

---

## 🧠 About the Project / Sobre o Projeto

**Shape Hero** transforma o registro e acompanhamento de rotinas nutricionais em uma jornada de herói.

* **Gamificação Shonen:** Suba de nível e mude sua **Forma física** (Iniciante, Avançado, Elite, Lendário, Deus) e ganhe **Títulos dinâmicos** (Neófito, Herói do Hábito, Mestre do Shape) conforme mantém o seu streak de disciplina diária.
* **Metas Inteligentes:** Cálculo automático de nutrientes baseados em peso corporal e tipo de classe/objetivo (Cut Radical, Estabilidade, Ganho de Força) em ritmos personalizáveis.
* **Treino:** você escolhe os dias, o app sugere a divisão e os exercícios conforme seu equipamento, e você registra cada série.
* **Abas:** Início (treino do dia, semana e missões), Nutrição, Água e Evolução.
* **Três missões por dia:** Treinar, Comer e Hidratar, com versão mínima para dias de cansaço. Descanso planejado conta.
* **Herói que esquenta:** na Evolução, cada músculo fica mais vermelho conforme as séries da semana.
* **PWA (Progressive Web App):** Instalável no celular para uso ágil no dia a dia.

---

## 🛠️ Tech Stack & Architecture

* **Frontend (Web App & PWA):**
  * HTML5 e CSS3 sem frameworks. Fontes Archivo e Space Mono (licença OFL) hospedadas no próprio app.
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
- [x] **Fase 3:** identidade visual e abas Início, Nutrição e Água.
- [x] **Fase 4:** treino: dias e divisão da semana, próximo treino sugerido e registro de séries (carga, repetições e RIR).
- [x] **Fase 5:** histórico de treinos e de comida, evolução por exercício e recordes.
- [x] **Fase 6:** equilíbrio do XP e do rank entre treino e alimentação.
- [x] **Fase 7, parte 1:** foco no músculo escolhido e modo iniciante: explicação dos termos, primeira carga e hora de aumentar o peso.
- [x] **Fase 7, parte 2:** catálogo de 150 exercícios com desenho, passos e erro comum; trocar exercício e editar treinos.
- [x] **Fase 8:** visual de RPG, herói com mapa de músculos e três missões do dia.
- [ ] **Fase 9:** comida sem julgamento (meta em faixa, favoritos, "comi fora") e água mais flexível.
- [ ] **Fase 10:** limitações no cadastro, motivo em toda sugestão e escudo da sequência.
- [ ] **Fase 11:** modo avançado: superset, drop-set, RIR opcional, desligar sugestões e importar treino.
- [ ] **Fase 12:** medidas do corpo e porte do herói.

**Depois, se o app for lançado:** teste com pessoas que não treinam, revisão por um profissional de educação física e IA para tirar dúvidas. A IA precisa de um pequeno servidor, porque a chave de acesso não pode ficar no app.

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

---

## Créditos

Desenhos dos exercícios: [Everkinetic](https://github.com/everkinetic/data), licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br), com alterações descritas em [`frontend/desenhos/CREDITOS.md`](frontend/desenhos/CREDITOS.md).
