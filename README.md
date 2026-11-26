# DFA Minimization Simulator — Interactive Automata Theory Learning Platform

An interactive, educational web application designed for students and educators in Automata Theory and Formal Languages. The platform demonstrates how a Deterministic Finite Automaton (DFA) is systematically minimized to its canonical minimal state count without altering the regular language it accepts.

---

## Table of Contents
1. [Project Overview & Objectives](#project-overview--objectives)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [Project Folder Architecture](#project-folder-architecture)
5. [Prerequisites & Installation](#prerequisites--installation)
6. [Running the Application](#running-the-application)
7. [Running Automated Tests](#running-automated-tests)
8. [Building for Production](#building-for-production)
9. [DFA Specification & JSON Format](#dfa-specification--json-format)
10. [Minimization Algorithms Explained](#minimization-algorithms-explained)
    - [Stage A: Reachability Analysis](#stage-a-reachability-analysis)
    - [Stage B & C: Table-Filling (Myhill-Nerode)](#stage-b--c-table-filling-myhill-nerode)
    - [Stage D & E: Equivalence Classes & Construction](#stage-d--e-equivalence-classes--construction)
    - [Advanced Mode: Partition Refinement (Moore / Hopcroft)](#advanced-mode-partition-refinement-moore--hopcroft)
11. [Built-In Sample DFAs](#built-in-sample-dfas)
12. [Verification & Correctness Guarantees](#verification--correctness-guarantees)
13. [Viva Preparation & FAQ](#viva-preparation--faq)
14. [License](#license)

---

## 1. Project Overview & Objectives

In formal language theory, by the **Myhill-Nerode theorem**, every regular language $L$ has a unique (up to state renaming / isomorphism) minimal Deterministic Finite Automaton with the fewest possible states.

This application provides:
- **Mathematical Correctness**: True algorithmic implementation of unreachable state removal, Myhill-Nerode table-filling, Moore partition refinement, and product-automaton BFS equivalence verification. No fake or hardcoded results.
- **Interactive Visualization**: Custom interactive SVG state-transition graphs supporting zoom, pan, node dragging, curved reciprocal edges, self-loops, and animated execution paths.
- **Step-by-Step Educational Animation**: Step controls (Play, Pause, Next, Previous, Scrubber) with natural-language mathematical explanations for every pair marked.
- **Side-by-Side Comparison**: Original DFA vs. Minimized DFA with metrics, reduction percentage, and side-by-side transition tables.
- **Dual String Acceptance Tester**: Step-by-step parallel simulation over test strings, including the empty string $\epsilon$, invalid symbol detection, and path highlighting.

---

## 2. Key Features

- **Form-Based & JSON Editor**: Add/remove states and alphabet symbols, toggle accepting states, choose initial state, edit transition matrix with instant determinism validation.
- **Reachability Analysis (Stage A)**: Traverses states using BFS from $q_0$ and prunes unreachable states (including unreachable final states).
- **Lower Triangular Distinguishability Table**: Shows $(p, q)$ pairs. Clicking any cell reveals the exact round, distinguishing symbol, and witness string.
- **Partition Refinement (Advanced Mode)**: Alternative top-down minimization splitting blocks $[F, Q \setminus F]$ iteratively.
- **String Acceptance & Equivalence Tester**: Step through any string $w \in \Sigma^*$ symbol-by-symbol on both automata simultaneously.
- **Product Automaton Exact Equivalence Proof**: Explores reachable pairs in $M_1 \times M_2$ to mathematically guarantee $L(M_{\text{orig}}) = L(M_{\text{min}})$.
- **10 Built-In Academic Samples**: Covering unreachable states, already minimal DFAs, multiple accepting states, self-loops, accepting start states, single-state DFAs, and single-symbol alphabets.
- **Export & Persistence**: Save/load DFAs in browser `localStorage`, export DFA JSON, export CSV transition tables, download text summary reports, or print clean comparison reports.
- **Responsive Dark/Light UI**: Built with Tailwind CSS and Lucide React icons.

---

## 3. Technology Stack

- **Framework**: React 18
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS 3
- **Icons**: Lucide React
- **Testing**: Vitest 3
- **Graph Visualization**: Custom interactive SVG Automata Engine (supports drag, pan, zoom, curved edges, self-loops, double final circles, start arrows)
- **Local Persistence**: Browser `localStorage` API

---

## 4. Project Folder Architecture

```
dfa-minimisation-project/
├── index.html                  # HTML entry point
├── package.json                # Project dependencies and npm scripts
├── vite.config.js              # Vite & Vitest configuration
├── tailwind.config.js          # Tailwind CSS theme configuration
├── postcss.config.js           # PostCSS configuration
├── PROJECT_REPORT.md           # Formal Academic Project Report & Viva Guide
├── README.md                   # Comprehensive documentation (this file)
└── src/
    ├── main.jsx                # Application DOM root mount
    ├── App.jsx                 # Top-level state and navigation container
    ├── index.css               # Global Tailwind CSS and keyframe animations
    ├── algorithms/
    │   ├── validateDFA.js              # DFA formal 5-tuple validation
    │   ├── findReachableStates.js      # BFS reachability analysis & pruning
    │   ├── tableFilling.js             # Myhill-Nerode table-filling algorithm
    │   ├── partitionRefinement.js      # Moore/Hopcroft partition refinement
    │   ├── simulateDFA.js              # Step-by-step string acceptance simulator
    │   └── verifyEquivalence.js        # Product automaton BFS equivalence proof
    ├── components/
    │   ├── Navbar.jsx                  # Header navigation, theme toggle & presets
    │   ├── DFAGraph.jsx                # Interactive SVG graph renderer
    │   ├── TransitionTable.jsx         # Formatted transition matrix table
    │   ├── DFAEditor.jsx               # Visual form and JSON DFA editor
    │   ├── DistinguishabilityTable.jsx # Triangular table visualizer & inspector
    │   ├── MinimizationSteps.jsx       # Step-by-step playback workspace
    │   ├── ComparisonView.jsx          # Side-by-side comparison & metrics
    │   └── StringTester.jsx            # String simulation & path animation
    ├── data/
    │   └── sampleDFAs.js               # 10 built-in academic sample DFAs
    ├── pages/
    │   ├── Dashboard.jsx               # Project landing and quick overview
    │   ├── LearnPage.jsx               # Automata theory & viva prep guide
    │   └── SavedExamplesPage.jsx       # LocalStorage saved examples manager
    ├── utils/
    │   ├── exportUtils.js              # JSON, CSV, and text report exporters
    │   └── storageUtils.js             # LocalStorage CRUD operations
    └── tests/
        └── algorithms.test.js          # Vitest automated test suite
```

---

## 5. Prerequisites & Installation

### Prerequisites
- **Node.js**: v18.0.0 or higher (tested on v24.20.0)
- **npm**: v9.0.0 or higher

### Installation
Clone or navigate to the project directory and install dependencies:
```bash
npm install
```

---

## 6. Running the Application

To start the local Vite development server:
```bash
npm run dev
```
Open your browser and navigate to the displayed local address (typically `http://localhost:5173`).

---

## 7. Running Automated Tests

Run the complete Vitest test suite:
```bash
npm test
```
To run tests with watch mode:
```bash
npx vitest
```

---

## 8. Building for Production

To create an optimized production build:
```bash
npm run build
```
The compiled assets will be in the `dist/` directory. You can preview the production build locally with:
```bash
npm run preview
```

---

## 9. DFA Specification & JSON Format

A DFA is formally defined as $M = (Q, \Sigma, \delta, q_0, F)$:

```json
{
  "states": ["A", "B", "C", "D", "E", "F"],
  "alphabet": ["0", "1"],
  "startState": "A",
  "finalStates": ["C", "D"],
  "transitions": {
    "A": { "0": "B", "1": "C" },
    "B": { "0": "A", "1": "D" },
    "C": { "0": "E", "1": "F" },
    "D": { "0": "E", "1": "F" },
    "E": { "0": "E", "1": "F" },
    "F": { "0": "F", "1": "F" }
  }
}
```

### Validation Rules Enforced:
1. State names must be unique, non-empty strings.
2. Alphabet symbols must be unique non-empty tokens.
3. Start state $q_0$ must belong to $Q$.
4. All final states $F$ must be a subset of $Q$.
5. The transition function $\delta$ must be complete and deterministic: $\forall q \in Q, \forall a \in \Sigma$, $\delta(q, a)$ is defined and points to a state in $Q$.

---

## 10. Minimization Algorithms Explained

### Stage A: Reachability Analysis
- Executes Breadth-First Search (BFS) starting from $q_0$.
- Any state not visited is flagged as unreachable and removed from $Q$, $\delta$, and $F$.

### Stage B & C: Table-Filling (Myhill-Nerode)
- Initializes an unordered lower-triangular matrix for all pairs $\{p, q\}$ with $p < q$.
- **Base Case (Stage B)**: Marks any pair where $p \in F \iff q \notin F$ as distinguishable by witness string $\epsilon$.
- **Inductive Rounds (Stage C)**: For each unmarked pair $\{p, q\}$ and symbol $a \in \Sigma$, checks whether destination pair $\{\delta(p, a), \delta(q, a)\}$ is already marked. If marked, marks $\{p, q\}$ with distinguishing symbol $a$ and reconstructed witness string $a + \text{distString}(p', q')$.
- Repeats passes until a round completes with zero new pairs marked (fixed point).

### Stage D & E: Equivalence Classes & Construction
- Unmarked pairs define the equivalence relation $p \equiv q$.
- Disjoint-set union computes equivalence classes.
- Merged state names are formatted as $\{A,B\}$.
- The new start state is the class containing $q_0$.
- Any class containing at least one original final state becomes an accepting state.

### Advanced Mode: Partition Refinement (Moore / Hopcroft)
- Starts with initial coarse partition $P_0 = [Q \setminus F, F]$.
- Iteratively tests if states in block $G$ transition into different blocks on any input symbol $a$.
- Splits blocks that disagree until stable.

---

## 11. Built-In Sample DFAs

1. **Classic Textbook DFA**: 6 states, merges into 4 states with equivalent pairs $\{C, D\}$ and $\{B, E\}$.
2. **DFA with Unreachable States**: States $G$ and $H$ pruned in Stage A.
3. **Already Minimal DFA**: Accepts binary strings ending in "01". 3 states remain 3 states.
4. **Multiple Accepting States**: Accepts strings containing "00" or "11".
5. **DFA with Self-Loops**: Pattern matching DFA with self-looping transitions.
6. **Accepting Start State**: Initial state is accepting; accepts empty string $\epsilon$.
7. **Unreachable Accepting State**: Tests that orphan accepting states are correctly pruned.
8. **Single-State DFA**: Boundary case accepting $\Sigma^*$ or $\emptyset$.
9. **Single-Symbol Alphabet**: Modulo-3 counter over unary alphabet $\{a\}$.
10. **Multi-Group Equivalent States**: 8 states merging into 5 states with multiple equivalent classes.

---

## 12. Verification & Correctness Guarantees

Every minimization is verified through an **Exact Product Automaton BFS**:
- Explores reachable pairs $(p_1, p_2)$ in $M_1 \times M_2$ from $(q_{0, \text{orig}}, q_{0, \text{min}})$.
- Verifies that $\forall (p_1, p_2), p_1 \in F_1 \iff p_2 \in F_2$.
- If an equivalence defect existed, this check would output an exact counterexample string.

---

## 13. Viva Preparation & FAQ

See the **Learn Theory** tab in the application or `PROJECT_REPORT.md` for 12 complete viva questions with model answers on complexity, the Myhill-Nerode theorem, and algorithm trade-offs.

---

## 14. License

Academic educational project developed for Automata Theory & Formal Languages coursework. Free for educational and research use.
