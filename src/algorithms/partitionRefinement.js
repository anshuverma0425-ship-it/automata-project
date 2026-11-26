import { findReachableStates } from './findReachableStates.js';
import { validateDFA } from './validateDFA.js';

/**
 * Minimizes a DFA using the Partition Refinement (Moore / Hopcroft style) algorithm.
 * 
 * @param {Object} inputDfa
 * @returns {{
 *   originalDFA: Object,
 *   reachableDFA: Object,
 *   unreachableStates: string[],
 *   initialPartition: Array<string[]>,
 *   finalPartition: Array<string[]>,
 *   steps: Array<Object>,
 *   minimizedDFA: Object
 * }}
 */
export function minimizeByPartitionRefinement(inputDfa) {
  const validation = validateDFA(inputDfa);
  if (!validation.isValid) {
    throw new Error(`Invalid DFA: ${validation.errors.join('; ')}`);
  }

  const reachResult = findReachableStates(inputDfa);
  const reachableDFA = reachResult.cleanedDFA;
  const states = reachableDFA.states;
  const alphabet = reachableDFA.alphabet;
  const transitions = reachableDFA.transitions;
  const finalSet = new Set(reachableDFA.finalStates);

  const steps = [];

  // Stage 1: Unreachable states
  steps.push({
    stepIndex: 0,
    type: 'REACHABILITY',
    title: 'Stage A: Reachability Analysis',
    description: reachResult.unreachableStates.length > 0
      ? `Removed ${reachResult.unreachableStates.length} unreachable state(s): [${reachResult.unreachableStates.join(', ')}].`
      : 'All states are reachable.',
    unreachableStates: reachResult.unreachableStates,
    partition: [states],
  });

  if (states.length <= 1) {
    const singlePartition = states.length === 1 ? [[states[0]]] : [];
    const minDFA = {
      states: [...states],
      alphabet: [...alphabet],
      transitions: { ...reachableDFA.transitions },
      startState: reachableDFA.startState,
      finalStates: [...reachableDFA.finalStates],
      stateMapping: states.reduce((acc, s) => ({ ...acc, [s]: s }), {}),
      reductionPercentage: 0,
    };
    return {
      originalDFA: inputDfa,
      reachableDFA,
      unreachableStates: reachResult.unreachableStates,
      initialPartition: singlePartition,
      finalPartition: singlePartition,
      steps,
      minimizedDFA: minDFA,
    };
  }

  // Initial partition: P0 = [F, Q \ F]
  const groupF = states.filter(s => finalSet.has(s));
  const groupNonF = states.filter(s => !finalSet.has(s));

  let currentPartition = [];
  if (groupNonF.length > 0) currentPartition.push(groupNonF);
  if (groupF.length > 0) currentPartition.push(groupF);

  const clonePartition = (p) => p.map(g => [...g]);

  steps.push({
    stepIndex: steps.length,
    type: 'INITIAL_PARTITION',
    title: 'Stage B: Initial 0-Equivalence Partition P\u2080',
    description: `Partitioned states into non-accepting states {${groupNonF.join(', ') || '\u2205'}} and accepting states {${groupF.join(', ') || '\u2205'}}.`,
    partition: clonePartition(currentPartition),
  });

  // Iterative refinement
  let round = 1;
  let partitionChanged = true;

  // Helper to find group index of a state in a partition
  const getGroupIndex = (state, partition) => {
    return partition.findIndex(group => group.includes(state));
  };

  while (partitionChanged) {
    partitionChanged = false;
    const nextPartition = [];

    steps.push({
      stepIndex: steps.length,
      type: 'ROUND_START',
      title: `Round ${round} Refinement`,
      description: `Testing each group in current partition P${round - 1} against all symbols in alphabet [${alphabet.join(', ')}].`,
      partition: clonePartition(currentPartition),
      round,
    });

    for (let gIdx = 0; gIdx < currentPartition.length; gIdx++) {
      const group = currentPartition[gIdx];

      if (group.length <= 1) {
        nextPartition.push(group);
        continue;
      }

      // Find if this group needs to be split
      let splitHappenedForThisGroup = false;

      for (const symbol of alphabet) {
        // Map target group signature for each state in group
        const targetBuckets = new Map();

        group.forEach(state => {
          const dest = transitions[state][symbol];
          const destGroupIdx = getGroupIndex(dest, currentPartition);
          if (!targetBuckets.has(destGroupIdx)) {
            targetBuckets.set(destGroupIdx, []);
          }
          targetBuckets.get(destGroupIdx).push(state);
        });

        if (targetBuckets.size > 1) {
          // Group splits on this symbol!
          splitHappenedForThisGroup = true;
          partitionChanged = true;

          const subgroups = Array.from(targetBuckets.values()).map(sub => sub.sort());
          subgroups.forEach(sub => nextPartition.push(sub));

          steps.push({
            stepIndex: steps.length,
            type: 'GROUP_SPLIT',
            title: `Split Group {${group.join(', ')}} on symbol '${symbol}'`,
            description: `States in {${group.join(', ')}} transition to different groups on input '${symbol}'. Split into ${subgroups.length} sub-partitions: ${subgroups.map(sg => `{${sg.join(', ')}}`).join(' and ')}.`,
            splitGroup: group,
            symbol,
            subgroups,
            partition: clonePartition([...nextPartition, ...currentPartition.slice(gIdx + 1)]),
            round,
          });

          break; // move to next group
        }
      }

      if (!splitHappenedForThisGroup) {
        nextPartition.push(group);
      }
    }

    currentPartition = nextPartition;
    round++;
  }

  // Final stable partition
  const finalPartition = currentPartition.map(g => g.sort()).sort((a, b) => {
    const aHasStart = a.includes(reachableDFA.startState);
    const bHasStart = b.includes(reachableDFA.startState);
    if (aHasStart) return -1;
    if (bHasStart) return 1;
    return a[0].localeCompare(b[0]);
  });

  // Construct Minimized DFA from final partition
  const stateMapping = {};
  const minStates = [];

  finalPartition.forEach(cls => {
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

  finalPartition.forEach(cls => {
    const rep = cls[0];
    const newName = stateMapping[rep];

    if (cls.some(s => finalSet.has(s))) {
      minFinalStatesSet.add(newName);
    }

    alphabet.forEach(symbol => {
      const origDest = transitions[rep][symbol];
      minTransitions[newName][symbol] = stateMapping[origDest];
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

  steps.push({
    stepIndex: steps.length,
    type: 'PARTITION_COMPLETE',
    title: 'Partition Refinement Complete',
    description: `Reached fixed point after ${round - 1} rounds. Stable partition contains ${finalPartition.length} equivalence class(es).`,
    partition: clonePartition(finalPartition),
    finalPartition,
    minimizedDFA,
  });

  return {
    originalDFA: inputDfa,
    reachableDFA,
    unreachableStates: reachResult.unreachableStates,
    initialPartition: [groupNonF, groupF].filter(g => g.length > 0),
    finalPartition,
    steps,
    minimizedDFA,
  };
}
