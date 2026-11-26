/**
 * Comprehensive collection of built-in sample DFAs covering all academic and edge cases:
 * 1. Classic textbook DFA with mergeable equivalent states
 * 2. DFA with unreachable states
 * 3. Already minimal DFA
 * 4. DFA with multiple accepting states
 * 5. DFA with self-loops
 * 6. DFA with accepting start state (accepts empty string)
 * 7. DFA with an unreachable accepting state
 * 8. Single-state DFA
 * 9. Single-symbol alphabet DFA
 * 10. Multi-group equivalent states DFA
 */

export const SAMPLE_DFAS = [
  {
    id: 'textbook-classic',
    name: 'Classic Textbook DFA (6 States -> 3 States)',
    description: 'A 6-state DFA where {A,B}, {C,D}, and {E,F} form 3 equivalence classes. Demonstrates multi-round table filling and dead state merging.',
    dfa: {
      states: ['A', 'B', 'C', 'D', 'E', 'F'],
      alphabet: ['0', '1'],
      startState: 'A',
      finalStates: ['C', 'D'],
      transitions: {
        A: { '0': 'B', '1': 'C' },
        B: { '0': 'A', '1': 'D' },
        C: { '0': 'E', '1': 'F' },
        D: { '0': 'E', '1': 'F' },
        E: { '0': 'E', '1': 'F' },
        F: { '0': 'F', '1': 'F' },
      },
    },
    expectedMinStates: 3,
  },
  {
    id: 'unreachable-states',
    name: 'DFA with Unreachable States',
    description: 'Contains states G and H that cannot be reached from start state A. They are detected and pruned in Stage A.',
    dfa: {
      states: ['A', 'B', 'C', 'D', 'G', 'H'],
      alphabet: ['0', '1'],
      startState: 'A',
      finalStates: ['D', 'H'],
      transitions: {
        A: { '0': 'B', '1': 'C' },
        B: { '0': 'A', '1': 'D' },
        C: { '0': 'D', '1': 'A' },
        D: { '0': 'D', '1': 'D' },
        G: { '0': 'H', '1': 'B' },
        H: { '0': 'G', '1': 'D' },
      },
    },
    expectedMinStates: 4,
  },
  {
    id: 'already-minimal',
    name: 'Already Minimal DFA',
    description: 'Accepts binary strings ending with "01". Every state has unique language distinction; no states can be merged.',
    dfa: {
      states: ['q0', 'q1', 'q2'],
      alphabet: ['0', '1'],
      startState: 'q0',
      finalStates: ['q2'],
      transitions: {
        q0: { '0': 'q1', '1': 'q0' },
        q1: { '0': 'q1', '1': 'q2' },
        q2: { '0': 'q1', '1': 'q0' },
      },
    },
    expectedMinStates: 3,
  },
  {
    id: 'multiple-accepting',
    name: 'Multiple Accepting States',
    description: 'Accepts strings containing either "00" or "11". Contains multiple accepting states that can be merged.',
    dfa: {
      states: ['q0', 'q1', 'q2', 'q3', 'q4'],
      alphabet: ['0', '1'],
      startState: 'q0',
      finalStates: ['q3', 'q4'],
      transitions: {
        q0: { '0': 'q1', '1': 'q2' },
        q1: { '0': 'q3', '1': 'q2' },
        q2: { '0': 'q1', '1': 'q4' },
        q3: { '0': 'q3', '1': 'q3' },
        q4: { '0': 'q4', '1': 'q4' },
      },
    },
    expectedMinStates: 4,
  },
  {
    id: 'self-loops',
    name: 'DFA with Self-Loops',
    description: 'Models a pattern-matching DFA where states loop on themselves until the triggering symbol is encountered.',
    dfa: {
      states: ['S0', 'S1', 'S2', 'S3'],
      alphabet: ['a', 'b'],
      startState: 'S0',
      finalStates: ['S2'],
      transitions: {
        S0: { a: 'S1', b: 'S0' },
        S1: { a: 'S1', b: 'S2' },
        S2: { a: 'S2', b: 'S3' },
        S3: { a: 'S3', b: 'S3' },
      },
    },
    expectedMinStates: 4,
  },
  {
    id: 'accepting-start-state',
    name: 'Accepting Start State (Accepts \u03B5)',
    description: 'Initial state is accepting, meaning the empty string \u03B5 is in the language (even length strings or 0s only).',
    dfa: {
      states: ['Even', 'Odd', 'Unused'],
      alphabet: ['0', '1'],
      startState: 'Even',
      finalStates: ['Even'],
      transitions: {
        Even: { '0': 'Odd', '1': 'Odd' },
        Odd: { '0': 'Even', '1': 'Even' },
        Unused: { '0': 'Even', '1': 'Odd' },
      },
    },
    expectedMinStates: 2,
  },
  {
    id: 'unreachable-accepting',
    name: 'Unreachable Accepting State',
    description: 'Contains an unreachable state that is accepting (F_orphan). Demonstrates that unreachable final states are pruned.',
    dfa: {
      states: ['q0', 'q1', 'q_trap', 'F_orphan'],
      alphabet: ['0', '1'],
      startState: 'q0',
      finalStates: ['q1', 'F_orphan'],
      transitions: {
        q0: { '0': 'q1', '1': 'q_trap' },
        q1: { '0': 'q1', '1': 'q_trap' },
        q_trap: { '0': 'q_trap', '1': 'q_trap' },
        F_orphan: { '0': 'q0', '1': 'q1' },
      },
    },
    expectedMinStates: 3,
  },
  {
    id: 'single-state',
    name: 'Single-State DFA (Edge Case)',
    description: 'A 1-state DFA accepting all strings Sigma* or no strings. Tests extreme minimal boundary conditions.',
    dfa: {
      states: ['q_all'],
      alphabet: ['0', '1'],
      startState: 'q_all',
      finalStates: ['q_all'],
      transitions: {
        q_all: { '0': 'q_all', '1': 'q_all' },
      },
    },
    expectedMinStates: 1,
  },
  {
    id: 'single-symbol-alphabet',
    name: 'Single-Symbol Alphabet (\u03A3 = {a})',
    description: 'Modulo-3 counting DFA over a unary alphabet {a}. Tests single-symbol alphabet handling.',
    dfa: {
      states: ['rem0', 'rem1', 'rem2', 'rem0_dup'],
      alphabet: ['a'],
      startState: 'rem0',
      finalStates: ['rem0', 'rem0_dup'],
      transitions: {
        rem0: { a: 'rem1' },
        rem1: { a: 'rem2' },
        rem2: { a: 'rem0_dup' },
        rem0_dup: { a: 'rem1' },
      },
    },
    expectedMinStates: 3,
  },
  {
    id: 'multi-group-equivalent',
    name: 'Multiple Equivalent-State Groups (8 States)',
    description: 'A larger 8-state DFA with multiple sets of equivalent states: {A,C}, {B,D}, and {E,G} merge into 5 states.',
    dfa: {
      states: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      alphabet: ['0', '1'],
      startState: 'A',
      finalStates: ['F'],
      transitions: {
        A: { '0': 'B', '1': 'F' },
        B: { '0': 'A', '1': 'E' },
        C: { '0': 'D', '1': 'F' },
        D: { '0': 'C', '1': 'G' },
        E: { '0': 'H', '1': 'B' },
        F: { '0': 'F', '1': 'F' },
        G: { '0': 'H', '1': 'D' },
        H: { '0': 'H', '1': 'H' },
      },
    },
    expectedMinStates: 5,
  },
];
