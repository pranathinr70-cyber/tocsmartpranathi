# TOC Smart Lab ⚙️

**Interactive Theory of Computation Learning & Practice Platform**

A fully working React + Vite web application for engineering students to learn and practice DFA, NFA, ε-NFA, DFA Minimization, conversions, and Regular Expressions — with interactive simulators, visual SVG diagrams, quiz challenges, and localStorage-backed progress tracking.

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- npm (comes with Node.js)

### Setup

```bash
# 1. Open this folder in your terminal
cd "TOC - Smart lab"

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Then open **http://localhost:5173** in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
TOC - Smart lab/
├── index.html              # HTML entry point
├── vite.config.js          # Vite configuration
├── package.json
└── src/
    ├── main.jsx            # React entry point
    ├── App.jsx             # Root component + navigation
    ├── styles/
    │   └── global.css      # All styles (design tokens, layout, components)
    ├── components/
    │   ├── Navbar.jsx      # Responsive navbar with hamburger menu
    │   └── AutomataSVG.jsx # Reusable SVG automata diagram renderer
    ├── hooks/
    │   └── useProgress.js  # localStorage progress tracking hook
    ├── data/
    │   └── tocData.js      # All static data (topics, quizzes, challenges)
    └── pages/
        ├── Home.jsx              # Dashboard
        ├── AutomataSolver.jsx    # DFA/NFA/ε-NFA simulator
        ├── DiagramChallenge.jsx  # Read diagrams → answer questions
        ├── QuizArena.jsx         # Topic-wise MCQ quizzes
        ├── ReverseAutomataLab.jsx # Language → pick correct automaton
        └── ProgressDashboard.jsx  # Stats, history, mastery bars
```

---

## 🧩 Features

| Module | Description |
|---|---|
| **Automata Solver** | Simulate DFA, NFA, ε-NFA step-by-step with transition table & 5-tuple |
| **Diagram Challenge** | SVG diagram shown → fill in table, answer MCQs |
| **Quiz Arena** | Timed/untimed MCQs with instant feedback and grade summary |
| **Reverse Automata Lab** | Given language, identify the correct automaton |
| **Progress Dashboard** | Per-topic mastery bars, quiz history, solver log |

## 📚 Topics Covered

- DFA · NFA · ε-NFA
- DFA Minimization
- DFA ↔ NFA conversions
- ε-NFA → DFA, ε-NFA → NFA
- Regular Expressions
- Diagram → Transition Table & 5-Tuple

## 🎨 Design

- **Colors**: Navy blue, Royal blue, White, Light blue, Light green, Light red, Light purple
- **Fonts**: Inter (UI), JetBrains Mono (code/states)
- **Fully responsive**: laptop & mobile with hamburger menu

---

## 🔧 Extending the Project

- **Add more quizzes**: Edit `src/data/tocData.js` → `QUIZ_QUESTIONS`
- **Add more diagram challenges**: Edit `DIAGRAM_CHALLENGES` array
- **Add more reverse puzzles**: Edit `REVERSE_PUZZLES` array
- **Add more automaton examples**: Edit `SOLVER_EXAMPLES`
- **Add a new page**: Create `src/pages/NewPage.jsx`, add to `App.jsx` `PAGES` map and `Navbar.jsx`

---

## 🛠 Tech Stack

- **React 18** + **Vite 5** — fast dev experience
- **Pure CSS** — no CSS framework dependency
- **SVG** — automata diagrams, no canvas library needed
- **localStorage** — zero-backend progress persistence
