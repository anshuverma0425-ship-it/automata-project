/**
 * Finds all reachable states in a DFA starting from q0 using BFS traversal.
 * Also generates a step-by-step discovery trace and returns the cleaned DFA.
 * 
 * @param {Object} dfa - Valid DFA object
 * @returns {{
 *   reachableStates: string[],
 *   unreachableStates: string[],
 *   cleanedDFA: Object,
 *   trace: Array<{ state: string, symbol: string, target: string, newlyDiscovered: boolean }>
 * }}
 */
export function findReachableStates(dfa) {
  const { states, alphabet, transitions, startState, finalStates } = dfa;

  const reachableSet = new Set([startState]);
  const queue = [startState];
  const trace = [];

  while (queue.length > 0) {
    const current = queue.shift();
    const stateTransitions = transitions[current] || {};

    for (const symbol of alphabet) {
      const nextState = stateTransitions[symbol];
      if (nextState !== undefined) {
        const isNew = !reachableSet.has(nextState);
        trace.push({
          state: current,
          symbol,
          target: nextState,
          newlyDiscovered: isNew,
        });

        if (isNew) {
          reachableSet.add(nextState);
          queue.push(nextState);
        }
      }
    }
  }

  const reachableStates = states.filter((s) => reachableSet.has(s));
  const unreachableStates = states.filter((s) => !reachableSet.has(s));

  // Construct cleaned DFA without unreachable states
  const cleanedTransitions = {};
  reachableStates.forEach((s) => {
    cleanedTransitions[s] = {};
    alphabet.forEach((sym) => {
      cleanedTransitions[s][sym] = transitions[s][sym];
    });
  });

  const cleanedFinalStates = finalStates.filter((s) => reachableSet.has(s));

  const cleanedDFA = {
    states: reachableStates,
    alphabet: [...alphabet],
    transitions: cleanedTransitions,
    startState,
    finalStates: cleanedFinalStates,
  };

  return {
    reachableStates,
    unreachableStates,
    cleanedDFA,
    trace,
  };
}
