import { simulateDFA } from './simulateDFA.js';

/**
 * Exact equivalence verification between two DFAs (Original vs Minimized)
 * using Product Automaton Reachability Analysis (BFS).
 * 
 * In a product automaton M1 x M2 over common alphabet Sigma:
 * States are pairs (p, q) where p in Q1, q in Q2.
 * Initial pair is (q0_1, q0_2).
 * Transitions: delta((p, q), a) = (delta1(p, a), delta2(q, a)).
 * 
 * If any reachable pair (p, q) has (p in F1 != q in F2), then the DFAs are NOT equivalent!
 * The path leading to (p, q) provides an exact counterexample string.
 * If all reachable pairs have matching acceptance status, the DFAs are mathematically equivalent.
 * 
 * @param {Object} dfa1 - Original DFA
 * @param {Object} dfa2 - Minimized DFA
 * @param {Object} [options]
 * @returns {{
 *   isEquivalent: boolean,
 *   counterExample: string | null,
 *   exploredPairsCount: number,
 *   exploredPairs: Array<{ p: string, q: string, path: string }>,
 *   testResults: Array<{ string: string, dfa1Accepted: boolean, dfa2Accepted: boolean, pass: boolean }>
 * }}
 */
export function verifyEquivalence(dfa1, dfa2, options = {}) {
  const { maxTestStringLength = 4 } = options;

  const f1Set = new Set(dfa1.finalStates);
  const f2Set = new Set(dfa2.finalStates);
  const alphabet = dfa1.alphabet;

  // 1. Exact Product Automaton BFS
  const visited = new Set();
  const queue = [{ p: dfa1.startState, q: dfa2.startState, path: '' }];
  visited.add(`${dfa1.startState}|#|${dfa2.startState}`);

  let isEquivalent = true;
  let counterExample = null;
  const exploredPairs = [];

  while (queue.length > 0) {
    const current = queue.shift();
    const { p, q, path } = current;

    exploredPairs.push({ p, q, path });

    const pAcc = f1Set.has(p);
    const qAcc = f2Set.has(q);

    // Mismatch check
    if (pAcc !== qAcc) {
      isEquivalent = false;
      counterExample = path === '' ? '\u03B5' : path;
      break;
    }

    // Expand on alphabet
    for (const a of alphabet) {
      const nextP = dfa1.transitions[p] ? dfa1.transitions[p][a] : undefined;
      const nextQ = dfa2.transitions[q] ? dfa2.transitions[q][a] : undefined;

      if (nextP === undefined || nextQ === undefined) {
        isEquivalent = false;
        counterExample = path + a;
        break;
      }

      const pairKey = `${nextP}|#|${nextQ}`;
      if (!visited.has(pairKey)) {
        visited.add(pairKey);
        queue.push({
          p: nextP,
          q: nextQ,
          path: path + a,
        });
      }
    }

    if (!isEquivalent) break;
  }

  // 2. Empirical Regression String Suite
  // Generate all strings up to maxTestStringLength over alphabet
  const testStrings = ['']; // empty string epsilon first
  let currentLevel = [''];

  for (let len = 1; len <= maxTestStringLength; len++) {
    const nextLevel = [];
    for (const prefix of currentLevel) {
      for (const sym of alphabet) {
        const s = prefix + sym;
        nextLevel.push(s);
        testStrings.push(s);
      }
    }
    currentLevel = nextLevel;
    // Cap test strings if alphabet is large
    if (testStrings.length > 40) break;
  }

  const testResults = testStrings.slice(0, 32).map(str => {
    const sim1 = simulateDFA(dfa1, str);
    const sim2 = simulateDFA(dfa2, str);
    return {
      string: str === '' ? '\u03B5 (empty string)' : str,
      rawString: str,
      dfa1Accepted: sim1.accepted,
      dfa2Accepted: sim2.accepted,
      pass: sim1.accepted === sim2.accepted,
    };
  });

  return {
    isEquivalent,
    counterExample,
    exploredPairsCount: exploredPairs.length,
    exploredPairs,
    testResults,
  };
}
