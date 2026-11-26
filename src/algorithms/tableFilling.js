import { findReachableStates } from './findReachableStates.js';
import { validateDFA } from './validateDFA.js';

/**
 * Standardizes an unordered state pair into a canonical key "P1,P2" with P1 < P2.
 */
export function getPairKey(p, q, stateOrder) {
  const idxP = stateOrder ? stateOrder.indexOf(p) : 0;
  const idxQ = stateOrder ? stateOrder.indexOf(q) : 0;
  if (idxP <= idxQ) {
    return `${p},${q}`;
  }
  return `${q},${p}`;
}

export function parsePairKey(key) {
  const parts = key.split(',');
  return [parts[0], parts[1]];
}

/**
 * Executes the Table-Filling (Myhill-Nerode) DFA Minimization Algorithm.
 * Captures an immutable trace of step snapshots for step-by-step visualization.
 * 
 * @param {Object} inputDfa
 * @returns {{
 *   originalDFA: Object,
 *   reachableDFA: Object,
 *   unreachableStates: string[],
 *   pairs: Array<{ p: string, q: string, key: string }>,
 *   snapshots: Array<Object>,
 *   finalTable: Object,
 *   equivalenceClasses: Array<string[]>,
 *   minimizedDFA: Object
 * }}
 */
export function minimizeByTableFilling(inputDfa) {
  const validation = validateDFA(inputDfa);
  if (!validation.isValid) {
    throw new Error(`Invalid DFA: ${validation.errors.join('; ')}`);
  }

  // Stage A: Reachability analysis
  const reachResult = findReachableStates(inputDfa);
  const reachableDFA = reachResult.cleanedDFA;
  const states = reachableDFA.states;
  const alphabet = reachableDFA.alphabet;
  const transitions = reachableDFA.transitions;
  const finalSet = new Set(reachableDFA.finalStates);

  const snapshots = [];

  // Snapshot 1: Unreachable states report
  snapshots.push({
    stepIndex: 0,
    type: 'REACHABILITY',
    title: 'Stage A: Reachability Analysis',
    description: reachResult.unreachableStates.length > 0
      ? `Found ${reachResult.unreachableStates.length} unreachable state(s): [${reachResult.unreachableStates.join(', ')}]. These are pruned because they can never be reached from start state "${inputDfa.startState}".`
      : 'All states are reachable from the initial start state. No states need to be removed in Stage A.',
    unreachableStates: reachResult.unreachableStates,
    activeStates: states,
    tableState: {},
    activePair: null,
    highlightEdge: null,
  });

  // If 0 or 1 state remains
  if (states.length <= 1) {
    const singleClass = states.length === 1 ? [[states[0]]] : [];
    const minDFA = {
      states: [...states],
      alphabet: [...alphabet],
      transitions: { ...reachableDFA.transitions },
      startState: reachableDFA.startState,
      finalStates: [...reachableDFA.finalStates],
      stateMapping: states.reduce((acc, s) => ({ ...acc, [s]: s }), {}),
    };

    snapshots.push({
      stepIndex: 1,
      type: 'COMPLETE',
      title: 'Minimization Complete',
      description: `DFA has ${states.length} state(s), which is already minimal.`,
      tableState: {},
      activePair: null,
      equivalenceClasses: singleClass,
      minimizedDFA: minDFA,
    });

    return {
      originalDFA: inputDfa,
      reachableDFA,
      unreachableStates: reachResult.unreachableStates,
      pairs: [],
      snapshots,
      finalTable: {},
      equivalenceClasses: singleClass,
      minimizedDFA: minDFA,
    };
  }

  // Generate triangular pairs (p, q) with index(p) < index(q)
  const pairs = [];
  const tableState = {};

  for (let i = 0; i < states.length; i++) {
    for (let j = i + 1; j < states.length; j++) {
      const p = states[i];
      const q = states[j];
      const key = `${p},${q}`;
      pairs.push({ p, q, key });
      tableState[key] = {
        p,
        q,
        marked: false,
        reason: null,
        symbol: null,
        distString: null,
        step: null,
        round: 0,
      };
    }
  }

  // Helper to clone table state safely for snapshot immutability
  const cloneTable = (tbl) => {
    const copy = {};
    for (const k in tbl) {
      copy[k] = { ...tbl[k] };
    }
    return copy;
  };

  // Stage B: Initialize distinguishability table (0-length distinguishing string epsilon)
  // Pair is distinguishable if exactly one state is final
  let initMarkedCount = 0;
  pairs.forEach(({ p, q, key }) => {
    const pFinal = finalSet.has(p);
    const qFinal = finalSet.has(q);

    if (pFinal !== qFinal) {
      tableState[key] = {
        ...tableState[key],
        marked: true,
        reason: `\u03B5 (Length 0): "${pFinal ? p : q}" is accepting, but "${pFinal ? q : p}" is non-accepting.`,
        symbol: '\u03B5',
        distString: '\u03B5',
        round: 0,
        step: 'init',
      };
      initMarkedCount++;
    }
  });

  snapshots.push({
    stepIndex: snapshots.length,
    type: 'TABLE_INIT',
    title: 'Stage B: Initialize Distinguishability Table (Base Case)',
    description: `Examined all pairs for base distinguishability: marked ${initMarkedCount} pair(s) where one state is accepting and the other is non-accepting. An empty string (\u03B5) distinguishes them.`,
    tableState: cloneTable(tableState),
    activePair: null,
    highlightPairs: pairs.filter(pr => tableState[pr.key].marked).map(pr => pr.key),
  });

  // Stage C: Iterative Pair Marking
  let round = 1;
  let newMarksInRound = 0;
  let hasChanges = true;

  while (hasChanges) {
    hasChanges = false;
    newMarksInRound = 0;

    const roundSnapshot = {
      stepIndex: snapshots.length,
      type: 'ROUND_START',
      title: `Stage C: Iteration Round ${round}`,
      description: `Starting pass ${round} over unmarked pairs to check if transitions lead to already distinguishable pairs.`,
      tableState: cloneTable(tableState),
      round,
    };
    snapshots.push(roundSnapshot);

    for (const { p, q, key } of pairs) {
      if (tableState[key].marked) continue;

      // Check each alphabet symbol
      for (const symbol of alphabet) {
        const destP = transitions[p][symbol];
        const destQ = transitions[q][symbol];

        if (destP === destQ) {
          // Both transition to the same state on this symbol -> cannot distinguish via this symbol
          continue;
        }

        const destKey = getPairKey(destP, destQ, states);
        const destEntry = tableState[destKey];

        if (destEntry && destEntry.marked) {
          // Dest pair is distinguishable! Mark (p, q)
          const childDistString = (destEntry.distString === '\u03B5' || !destEntry.distString) ? '' : destEntry.distString;
          const fullDistString = symbol + childDistString;

          tableState[key] = {
            ...tableState[key],
            marked: true,
            reason: `On symbol '${symbol}', \u03B4(${p}, ${symbol})=${destP} and \u03B4(${q}, ${symbol})=${destQ}. The destination pair {${destP}, ${destQ}} is already distinguishable.`,
            symbol,
            destKey,
            distString: fullDistString,
            round,
            step: `round-${round}`,
          };

          hasChanges = true;
          newMarksInRound++;

          snapshots.push({
            stepIndex: snapshots.length,
            type: 'PAIR_MARKED',
            title: `Marked Pair {${p}, ${q}} in Round ${round}`,
            description: `Pair {${p}, ${q}} is distinguishable on symbol '${symbol}' \u2192 destinations are {${destP}, ${destQ}}, which were marked in Round ${destEntry.round}. Distinguishing string: "${fullDistString}".`,
            tableState: cloneTable(tableState),
            activePair: key,
            destPair: destKey,
            symbol,
            round,
            p,
            q,
            destP,
            destQ,
          });

          break; // Stop checking other symbols for this pair once marked
        }
      }
    }

    snapshots.push({
      stepIndex: snapshots.length,
      type: 'ROUND_SUMMARY',
      title: `Round ${round} Complete`,
      description: newMarksInRound > 0
        ? `Round ${round} finished: marked ${newMarksInRound} new pair(s). Algorithm will continue to next round.`
        : `Round ${round} finished: no new pairs were marked. Fixed point reached; algorithm terminates.`,
      tableState: cloneTable(tableState),
      round,
      newMarksInRound,
    });

    round++;
  }

  // Stage D: Group Equivalent States (Disjoint Set Union / Transitive Closure)
  const parent = {};
  states.forEach(s => { parent[s] = s; });

  const find = (i) => {
    if (parent[i] === i) return i;
    parent[i] = find(parent[i]);
    return parent[i];
  };

  const union = (i, j) => {
    const rootI = find(i);
    const rootJ = find(j);
    if (rootI !== rootJ) {
      // Pick alphabetically smaller as canonical root
      if (rootI < rootJ) {
        parent[rootJ] = rootI;
      } else {
        parent[rootI] = rootJ;
      }
    }
  };

  // Merge unmarked pairs
  const equivalentPairs = [];
  pairs.forEach(({ p, q, key }) => {
    if (!tableState[key].marked) {
      union(p, q);
      equivalentPairs.push({ p, q, key });
    }
  });

  const classMap = new Map();
  states.forEach(s => {
    const root = find(s);
    if (!classMap.has(root)) {
      classMap.set(root, []);
    }
    classMap.get(root).push(s);
  });

  const equivalenceClasses = Array.from(classMap.values()).map(cls => cls.sort());

  // Sort classes so that the class containing startState comes first, followed by alphabetical
  equivalenceClasses.sort((a, b) => {
    const aHasStart = a.includes(reachableDFA.startState);
    const bHasStart = b.includes(reachableDFA.startState);
    if (aHasStart) return -1;
    if (bHasStart) return 1;
    return a[0].localeCompare(b[0]);
  });

  // Stage E: Construct Minimized DFA
  // Create readable names: if class size is 1, keep original name; if > 1, use '{A,B}'
  const stateMapping = {}; // originalState -> newMinState
  const minStates = [];

  equivalenceClasses.forEach(cls => {
    const newName = cls.length === 1 ? cls[0] : `{${cls.join(',')}}`;
    minStates.push(newName);
    cls.forEach(orig => {
      stateMapping[orig] = newName;
    });
  });

  const minStartState = stateMapping[reachableDFA.startState];
  const minFinalStatesSet = new Set();
  const minTransitions = {};

  minStates.forEach(s => {
    minTransitions[s] = {};
  });

  equivalenceClasses.forEach(cls => {
    const rep = cls[0];
    const newName = stateMapping[rep];

    // Final state check: if any member is accepting, the merged state is accepting
    if (cls.some(s => finalSet.has(s))) {
      minFinalStatesSet.add(newName);
    }

    // Transitions
    alphabet.forEach(symbol => {
      const origDest = transitions[rep][symbol];
      const newDest = stateMapping[origDest];
      minTransitions[newName][symbol] = newDest;
    });
  });

  const minimizedDFA = {
    states: minStates,
    alphabet: [...alphabet],
    transitions: minTransitions,
    startState: minStartState,
    finalStates: Array.from(minFinalStatesSet),
    stateMapping,
    originalStateCount: inputDfa.states.length,
    reachableStateCount: reachableDFA.states.length,
    unreachableRemovedCount: reachResult.unreachableStates.length,
    minimizedStateCount: minStates.length,
    reductionPercentage: inputDfa.states.length > 0
      ? Math.round(((inputDfa.states.length - minStates.length) / inputDfa.states.length) * 10000) / 100
      : 0,
  };

  snapshots.push({
    stepIndex: snapshots.length,
    type: 'EQUIVALENCE_CLASSES',
    title: 'Stage D: Identify Equivalence Classes',
    description: equivalentPairs.length > 0
      ? `Found ${equivalentPairs.length} equivalent pair(s) remaining unmarked: [${equivalentPairs.map(e => `{${e.p}, ${e.q}}`).join(', ')}]. States partitioned into ${equivalenceClasses.length} equivalence class(es): ${equivalenceClasses.map(c => `{${c.join(', ')}}`).join(', ')}.`
      : `No unmarked pairs remain. Every state is distinguishable from every other state. All ${states.length} states remain separate.`,
    tableState: cloneTable(tableState),
    equivalenceClasses,
    equivalentPairs,
  });

  snapshots.push({
    stepIndex: snapshots.length,
    type: 'MINIMIZATION_COMPLETE',
    title: 'Stage E: Minimized DFA Constructed',
    description: `Constructed minimal DFA with ${minStates.length} states (reduced from ${inputDfa.states.length} original states, ${minimizedDFA.reductionPercentage}% reduction).`,
    tableState: cloneTable(tableState),
    equivalenceClasses,
    minimizedDFA,
  });

  return {
    originalDFA: inputDfa,
    reachableDFA,
    unreachableStates: reachResult.unreachableStates,
    pairs,
    snapshots,
    finalTable: tableState,
    equivalenceClasses,
    minimizedDFA,
  };
}
