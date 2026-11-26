import { describe, it, expect } from 'vitest';
import { validateDFA } from '../algorithms/validateDFA.js';
import { findReachableStates } from '../algorithms/findReachableStates.js';
import { minimizeByTableFilling } from '../algorithms/tableFilling.js';
import { minimizeByPartitionRefinement } from '../algorithms/partitionRefinement.js';
import { simulateDFA } from '../algorithms/simulateDFA.js';
import { verifyEquivalence } from '../algorithms/verifyEquivalence.js';
import { SAMPLE_DFAS } from '../data/sampleDFAs.js';

describe('DFA Validation (validateDFA)', () => {
  it('validates a correct complete DFA', () => {
    const validDFA = SAMPLE_DFAS[0].dfa;
    const res = validateDFA(validDFA);
    expect(res.isValid).toBe(true);
    expect(res.errors).toHaveLength(0);
  });

  it('rejects DFA with missing start state', () => {
    const dfa = {
      states: ['A', 'B'],
      alphabet: ['0'],
      transitions: { A: { '0': 'B' }, B: { '0': 'A' } },
      startState: 'Z',
      finalStates: ['B'],
    };
    const res = validateDFA(dfa);
    expect(res.isValid).toBe(false);
    expect(res.errors.some(e => e.includes('Initial start state'))).toBe(true);
  });

  it('rejects DFA with duplicate state names', () => {
    const dfa = {
      states: ['A', 'B', 'A'],
      alphabet: ['0'],
      transitions: { A: { '0': 'B' }, B: { '0': 'A' } },
      startState: 'A',
      finalStates: ['B'],
    };
    const res = validateDFA(dfa);
    expect(res.isValid).toBe(false);
    expect(res.errors.some(e => e.includes('Duplicate state name'))).toBe(true);
  });

  it('rejects DFA with incomplete transitions', () => {
    const dfa = {
      states: ['A', 'B'],
      alphabet: ['0', '1'],
      transitions: {
        A: { '0': 'B' }, // missing transition on '1'
        B: { '0': 'A', '1': 'B' },
      },
      startState: 'A',
      finalStates: ['B'],
    };
    const res = validateDFA(dfa);
    expect(res.isValid).toBe(false);
    expect(res.errors.some(e => e.includes('Missing transition'))).toBe(true);
  });

  it('rejects transition pointing to non-existent state', () => {
    const dfa = {
      states: ['A', 'B'],
      alphabet: ['0'],
      transitions: {
        A: { '0': 'GHOST' },
        B: { '0': 'A' },
      },
      startState: 'A',
      finalStates: ['B'],
    };
    const res = validateDFA(dfa);
    expect(res.isValid).toBe(false);
    expect(res.errors.some(e => e.includes('Invalid transition destination'))).toBe(true);
  });
});

describe('Reachability Detection (findReachableStates)', () => {
  it('correctly identifies and removes unreachable states', () => {
    const unreachableSample = SAMPLE_DFAS.find(s => s.id === 'unreachable-states');
    const res = findReachableStates(unreachableSample.dfa);

    expect(res.unreachableStates).toEqual(expect.arrayContaining(['G', 'H']));
    expect(res.reachableStates).toEqual(expect.arrayContaining(['A', 'B', 'C', 'D']));
    expect(res.cleanedDFA.states).not.toContain('G');
    expect(res.cleanedDFA.states).not.toContain('H');
  });

  it('handles DFAs where all states are reachable', () => {
    const minimalSample = SAMPLE_DFAS.find(s => s.id === 'already-minimal');
    const res = findReachableStates(minimalSample.dfa);
    expect(res.unreachableStates).toHaveLength(0);
    expect(res.reachableStates).toHaveLength(minimalSample.dfa.states.length);
  });
});

describe('Table-Filling Minimization (minimizeByTableFilling)', () => {
  it('minimizes textbook DFA with equivalent classes {A,B}, {C,D}, {E,F}', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'textbook-classic');
    const res = minimizeByTableFilling(sample.dfa);

    expect(res.minimizedDFA.states.length).toBe(sample.expectedMinStates);
    expect(res.unreachableStates).toHaveLength(0);

    // Verify equivalent classes
    const classes = res.equivalenceClasses;
    const cdClass = classes.find(c => c.includes('C') && c.includes('D'));
    const abClass = classes.find(c => c.includes('A') && c.includes('B'));
    const efClass = classes.find(c => c.includes('E') && c.includes('F'));
    expect(cdClass).toBeDefined();
    expect(abClass).toBeDefined();
    expect(efClass).toBeDefined();
  });

  it('leaves already minimal DFA with the same number of states', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'already-minimal');
    const res = minimizeByTableFilling(sample.dfa);
    expect(res.minimizedDFA.states.length).toBe(3);
    expect(res.equivalenceClasses).toHaveLength(3);
  });

  it('handles 1-state DFA edge case', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'single-state');
    const res = minimizeByTableFilling(sample.dfa);
    expect(res.minimizedDFA.states.length).toBe(1);
    expect(res.equivalenceClasses).toHaveLength(1);
  });

  it('handles accepting start state correctly', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'accepting-start-state');
    const res = minimizeByTableFilling(sample.dfa);
    expect(res.minimizedDFA.finalStates).toContain(res.minimizedDFA.startState);
  });
});

describe('Partition Refinement Minimization (minimizeByPartitionRefinement)', () => {
  it('minimizes textbook DFA to the same minimal state count', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'textbook-classic');
    const res = minimizeByPartitionRefinement(sample.dfa);
    expect(res.minimizedDFA.states.length).toBe(sample.expectedMinStates);
  });

  it('produces partitions consistent with equivalence classes', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'multi-group-equivalent');
    const resTable = minimizeByTableFilling(sample.dfa);
    const resPartition = minimizeByPartitionRefinement(sample.dfa);

    expect(resTable.minimizedDFA.states.length).toBe(resPartition.minimizedDFA.states.length);
  });
});

describe('String Simulation (simulateDFA)', () => {
  it('correctly accepts empty string when start state is accepting', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'accepting-start-state');
    const sim = simulateDFA(sample.dfa, '');
    expect(sim.isValidString).toBe(true);
    expect(sim.accepted).toBe(true);
  });

  it('rejects empty string when start state is not accepting', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'already-minimal');
    const sim = simulateDFA(sample.dfa, '');
    expect(sim.isValidString).toBe(true);
    expect(sim.accepted).toBe(false);
  });

  it('reports validation error for invalid alphabet characters', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'already-minimal'); // alphabet is ['0', '1']
    const sim = simulateDFA(sample.dfa, '012');
    expect(sim.isValidString).toBe(false);
    expect(sim.error).toContain('symbol "2"');
  });

  it('correctly tracks state transition path', () => {
    const sample = SAMPLE_DFAS.find(s => s.id === 'already-minimal');
    const sim = simulateDFA(sample.dfa, '01');
    expect(sim.isValidString).toBe(true);
    expect(sim.accepted).toBe(true);
    expect(sim.path).toHaveLength(3); // q0 -> q1 -> q2
    expect(sim.path[1].fromState).toBe('q0');
    expect(sim.path[1].symbol).toBe('0');
    expect(sim.path[1].toState).toBe('q1');
    expect(sim.path[2].fromState).toBe('q1');
    expect(sim.path[2].symbol).toBe('1');
    expect(sim.path[2].toState).toBe('q2');
  });
});

describe('Product Automaton Exact Equivalence Verification (verifyEquivalence)', () => {
  SAMPLE_DFAS.forEach((sample) => {
    it(`proves exact language equivalence for sample "${sample.name}"`, () => {
      const minRes = minimizeByTableFilling(sample.dfa);
      const eqRes = verifyEquivalence(sample.dfa, minRes.minimizedDFA);

      expect(eqRes.isEquivalent).toBe(true);
      expect(eqRes.counterExample).toBeNull();
      // Ensure all test regression strings pass identically
      expect(eqRes.testResults.every(r => r.pass)).toBe(true);
    });
  });

  it('detects inequivalence and produces counterexample string when DFAs disagree', () => {
    const sample = SAMPLE_DFAS[0].dfa;
    const modifiedDFA = JSON.parse(JSON.stringify(sample));
    // Invert accepting states to force inequivalence
    modifiedDFA.finalStates = ['A'];

    const eqRes = verifyEquivalence(sample, modifiedDFA);
    expect(eqRes.isEquivalent).toBe(false);
    expect(eqRes.counterExample).not.toBeNull();
  });
});
